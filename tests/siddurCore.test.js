const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurCore.js');
const CY = require('../js/calendarYearCore.js');
const fs = require('fs');

const flags = (y, m, d) => S.contextFor(CY.gregorianToFixed(y, m, d), false).flags;

test('Chabbat Chouva : le Chabbat des dix jours de pénitence', () => {
    assert.strictEqual(flags(2026, 9, 19).shabbatShuva, true);
    assert.strictEqual(flags(2026, 11, 21).shabbatShuva, false);
});

test('Chabbat Hanouka, Chabbat Roch \'Hodesh, Chabbat qui précède Roch \'Hodesh', () => {
    const hanouka = flags(2026, 12, 5);
    assert.ok(hanouka.shabbatHanukkah && hanouka.shabbatSpecial && hanouka.mevarchim);
    assert.ok(!flags(2026, 11, 21).mevarchim);
    const rc = flags(2027, 1, 9);
    assert.ok(rc.shabbatRc && rc.shabbatSpecial && !rc.notShabbatRc);
    assert.ok(flags(2026, 11, 21).notShabbatRc);
});

test('Chabbat Zakhor : le Chabbat qui précède Pourim', () => {
    assert.strictEqual(flags(2027, 3, 20).shabbatZachor, true);     // Pourim : mardi 23 mars 2027
    assert.strictEqual(flags(2027, 3, 13).shabbatZachor, false);
    assert.strictEqual(flags(2026, 11, 21).shabbatZachor, false);
    assert.deepStrictEqual(S.conditionOf('בשבת זכור, קודם הוצאת ספר תורה').atoms, ['shabbatZachor']);
});

test('une consigne propre à Chabbat remplace les atomes simples (pas « Chabbat OU Roch \'Hodesh »)', () => {
    assert.deepStrictEqual(S.conditionOf('בשבת שובה מוסיפים:').atoms, ['shabbatShuva']);
    assert.deepStrictEqual(S.conditionOf('בשבת ר"ח או חול המועד או חנוכה אומרים כאן הלל').atoms, ['shabbatSpecial']);
    assert.deepStrictEqual(S.conditionOf('ואם חל ראש חודש בשבת יאמר').atoms, ['shabbatRc']);
    assert.deepStrictEqual(S.conditionOf('כשלא חל ראש חודש בשבת יאמר').atoms, ['notShabbatRc']);
    assert.deepStrictEqual(S.conditionOf('בראש חדש:').atoms, ['rc']);   // inchangé
});

test('chaque section du siddour a un fichier, et chaque groupe de l\'index est lisible', () => {
    const index = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/index.json', 'utf8'));
    const seen = new Set();
    index.groups.forEach(g => {
        assert.ok(!seen.has(g.id), 'groupe en double : ' + g.id);
        seen.add(g.id);
        g.sections.forEach(s => {
            const data = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + s.id + '.json', 'utf8'));
            assert.strictEqual(data.id, s.id);
            assert.strictEqual(data.segments.length, s.segments, s.id);
        });
    });
    const temps = index.groups.find(g => g.id === 'temps').sections.map(x => x.id);
    assert.ok(temps.indexOf('pourim-zakhor') !== -1 && temps.indexOf('pourim-zakhor') < temps.indexOf('pourim-meguila'));
    const jeunes = index.groups.find(g => g.id === 'jeunes').sections.map(x => x.id);
    assert.ok(jeunes.indexOf('selihot-generales') !== -1);
    assert.ok(jeunes.indexOf('tichabav-eikha') === -1, 'l\'Eikha est dans le Tanakh, pas recopiée');
    ['hanouka-maoz-tsour', 'hanouka-yoshev-besseter', 'hanouka-zemer-chabbat', 'pourim-chochanat-yaakov', 'pourim-qerovets'].forEach(id => assert.ok(temps.indexOf(id) !== -1, id));
    const zem = index.groups.find(g => g.id === 'zemirot-chabbat').sections.map(x => x.id);
    assert.ok(zem.length >= 30 && zem.every(id => /^zem-/.test(id)));
    const zemSections = index.groups.find(g => g.id === 'zemirot-chabbat').sections;
    const moments = ['soir', 'matin', 'apres-midi', 'motsei'];
    assert.ok(zemSections.every(s => moments.indexOf(s.tab) !== -1), 'chaque chant a son onglet');
    assert.ok(zemSections.every(s => !/\(/.test(s.fr)), 'le moment n\'est plus dans le titre');
    moments.forEach(m => assert.ok(zemSections.some(s => s.tab === m), m));
    ['chabbat-chirei', 'chabbat-chants-motsei'].forEach(id => assert.ok(!index.groups.some(g => g.sections.some(x => x.id === id)), id + ' est dans le recueil'));
    ['chabbat-accueil', 'chabbat-arvit', 'chabbat-soir', 'chabbat-chacharit', 'chabbat-moussaf', 'chabbat-minha', 'motsei-chabbat', 'michnayot-chabbat', 'pirkei-avot', 'regalim'].forEach(id => assert.ok(seen.has(id), id));
});

test('chaque chant du recueil a son paratexte et sa traduction, rattachée au bon segment', () => {
    const index = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/index.json', 'utf8'));
    const frIndex = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/fr/index.json', 'utf8'));
    index.groups.find(g => g.id === 'zemirot-chabbat').sections.forEach(s => {
        const sec = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + s.id + '.json', 'utf8'));
        assert.ok(sec.about && sec.about.auteur && sec.about.contexte && sec.about.sens, s.id + ' : paratexte incomplet');
        const fr = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/fr/' + s.id + '.json', 'utf8'));
        const keys = Object.keys(fr.t);
        assert.ok(keys.length >= 1, s.id + ' : aucune traduction');
        keys.forEach(k => assert.strictEqual(fr.t[k][0], S.fingerprint(sec.segments[k]), s.id + ' segment ' + k));
        assert.strictEqual(frIndex.sections[s.id], keys.length, s.id + ' : index des traductions');
    });
});

test('psaume du jour : celui du jour et ceux des jours particuliers', () => {
    const ctx = (y, m, d) => S.contextFor(CY.gregorianToFixed(y, m, d), false);
    const wed = ctx(2026, 11, 18);                       // mercredi
    assert.strictEqual(S.dayPsalm('מזמור ליום רביעי', wed), 'on');
    assert.strictEqual(S.dayPsalm('מִזְמוֹר לְיוֹם שְׁלִישִׁי', wed), 'off');
    assert.strictEqual(S.dayPsalm('למחרת יום הכיפורים אומרים', wed), 'off');
    assert.strictEqual(S.dayPsalm('בבית האבל אומרים', wed), 'unknown');
    assert.strictEqual(S.dayPsalm('לדוד מזמור ליהוה הארץ', wed), null);
    assert.strictEqual(S.dayPsalm('בחנוכה אומרים', ctx(2026, 12, 7)), 'on');
    assert.strictEqual(S.dayPsalm('למחרת יום הכיפורים אומרים', ctx(2026, 9, 22)), 'on');   // 11 Tichri 5787
    assert.strictEqual(S.dayPsalm('בצום גדליה ובעשרה בטבת אומרים', ctx(2026, 12, 20)), 'on'); // 10 Tevet 5787
});

const OFFICE_IDX = require('../data/siddur/index.json');
const OFFICE_ALL = [].concat(...OFFICE_IDX.groups.map(g => g.sections.map(x => x.id)));
const officeIds = id => OFFICE_IDX.groups.find(g => g.id === id).sections.map(x => x.id);
const ctxOf = o => ({ flags: Object.assign({ rc: false, shabbat: false, yomTov: false, hanukkah: false, purim: false, chPesach: false, chSukkot: false }, o) });

test("occasionsOf : Roch 'Hodech, Hanouka, Pourim, 'Hol haMoed, dans l'ordre ; rien Chabbat ni jour de fête", () => {
    const S2 = require('../js/siddurCore.js');
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({})), []);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ rc: true })), ['rc']);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ rc: true, hanukkah: true })), ['rc', 'hanouka']);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ purim: true })), ['pourim']);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ chPesach: true })), ['chPesach']);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ chSukkot: true })), ['chSukkot']);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ rc: true, shabbat: true })), []);
    assert.deepStrictEqual(S2.occasionsOf(ctxOf({ hanukkah: true, yomTov: true })), []);
    assert.deepStrictEqual(S2.occasionsOf(null), []);
    assert.strictEqual(S2.isRoshChodeshWeekday(ctxOf({ rc: true })), true);
    assert.strictEqual(S2.isRoshChodeshWeekday(ctxOf({ rc: true, shabbat: true })), false);
    assert.strictEqual(S2.isRoshChodeshWeekday(ctxOf({ hanukkah: true })), false);
    assert.strictEqual(S2.OCC_HE.rc, 'ראש חודש');
});

test('officeFor : un jour ordinaire, les sections de la semaine telles quelles', () => {
    const S2 = require('../js/siddurCore.js');
    ['chacharit', 'minha', 'arvit'].forEach(b => assert.deepStrictEqual(S2.officeFor(b, officeIds(b), [], OFFICE_ALL), { ids: officeIds(b), trim: {} }));
});

test("Roch 'Hodech : Chaharit suit l'ordre du livre (Hallel, Torah, Moussaf, Barkhi nafchi…)", () => {
    const S2 = require('../js/siddurCore.js');
    const group = officeIds('chacharit');
    const rc = S2.officeFor('chacharit', group, ['rc'], OFFICE_ALL).ids;
    const cut = rc.indexOf('chacharit-amida');
    assert.deepStrictEqual(rc.slice(0, cut + 1), group.slice(0, group.indexOf('chacharit-amida') + 1));       // la semaine jusqu'à l'Amida
    assert.deepStrictEqual(rc.slice(cut + 1, cut + 1 + S2.RC_SECTIONS.length), S2.RC_SECTIONS);                                         // puis Roch 'Hodech, dans l'ordre
    assert.deepStrictEqual(rc.slice(cut + 1 + S2.RC_SECTIONS.length), ['chacharit-apres-alenou', 'chacharit-treize-principes', 'chacharit-dix-souvenirs', 'chacharit-avant-de-partir']);       // puis la fin habituelle
    ['chacharit-vidoui', 'chacharit-tora', 'chacharit-achre', 'chacharit-ouva-letsion', 'chacharit-chir-chel-yom', 'chacharit-qave', 'chacharit-alenou'].forEach(id => assert.ok(!rc.includes(id), id));
    // « Lecture de la Torah » : un onglet à part, juste après « Hallel », qui commence à « Avant de sortir le rouleau »
    assert.strictEqual(rc[rc.indexOf('rh-hallel') + 1], 'rh-hallel@34-');
    assert.strictEqual(S2.RANGE_NAMES['rh-hallel@34-'].fr, 'Lecture de la Torah');
    assert.deepStrictEqual(S2.officeFor('chacharit', group, ['rc'], OFFICE_ALL).trim, { 'rh-hallel': S2.HALLEL_TAIL_FROM });
    // sans une section du livre : on garde l'office de la semaine
    assert.deepStrictEqual(S2.officeFor('chacharit', group, ['rc'], ['chacharit-amida']).ids, group);
});

test("Hanouka : Hallel (sans la lecture de Roch 'Hodech), Torah, puis la suite ; Roch 'Hodech Tévet y ajoute les sections de Roch 'Hodech", () => {
    const S2 = require('../js/siddurCore.js');
    const group = officeIds('chacharit');
    const han = S2.officeFor('chacharit', group, ['hanouka'], OFFICE_ALL);
    const cut = han.ids.indexOf('chacharit-amida');
    assert.deepStrictEqual(han.ids.slice(cut + 1, cut + 3), ['rh-hallel', 'chacharit-tora']);
    assert.ok(!han.ids.includes('hanouka-chacharit'));          // la lecture du jour est dans la feuille « Lecture de la Torah »
    assert.deepStrictEqual(han.trim, { 'rh-hallel': S2.HALLEL_TAIL_FROM });
    assert.ok(!han.ids.includes('chacharit-vidoui'));
    assert.ok(han.ids.includes('chacharit-achre') && han.ids.includes('chacharit-chir-chel-yom') && han.ids.includes('chacharit-alenou'));
    const both = S2.officeFor('chacharit', group, ['rc', 'hanouka'], OFFICE_ALL).ids;
    assert.ok(!both.includes('hanouka-chacharit'));
    assert.ok(both.includes('rh-moussaf') && both.includes('rh-barkhi-nafchi'));
    // Roch 'Hodech et Hanouka : le psaume du jour, « Mizmor chir 'hanoukat habayit », puis « Hochi'énou », avant le Moussaf
    const at = both.indexOf('rh-chir-chel-yom@0-13');
    assert.deepStrictEqual(both.slice(at, at + 4), ['rh-chir-chel-yom@0-13', 'chacharit-chir-chel-yom@18-20', 'rh-chir-chel-yom@13-', 'rh-moussaf']);
    assert.ok(!both.includes('rh-chir-chel-yom'));
    ['rh-chir-chel-yom@0-13', 'chacharit-chir-chel-yom@18-20', 'rh-chir-chel-yom@13-'].forEach(id => assert.ok(S2.RANGE_NAMES[id], id));
    assert.ok(S2.officeFor('chacharit', group, ['rc'], OFFICE_ALL).ids.includes('rh-chir-chel-yom'));       // Roch 'Hodech seul : le Chir chel yom entier
});

test('Jeûnes publics : Chaharit avec Vidouï, Sélihot du jour, textes communs, demi-Kaddich, puis la Torah ; Arvit sans le jeûne', () => {
    const S2 = require('../js/siddurCore.js');
    const fs2 = require('node:fs');
    const path2 = require('node:path');
    const segs = id => JSON.parse(fs2.readFileSync(path2.join(__dirname, '..', 'data', 'siddur', id + '.json'), 'utf8')).segments;
    const bare = (id, i) => S2.stripNiqqud(S2.plain(S2.parse(segs(id)[i]))).trim();
    assert.deepStrictEqual(S2.occasionsOf({ fast: 'tevet10', flags: {} }), ['tevet10']);
    assert.deepStrictEqual(S2.occasionsOf({ fast: 'tevet10', flags: {} }, 'arvit'), []);
    assert.deepStrictEqual(S2.occasionsOf({ fast: 'tichabav', flags: {} }), []);
    const SEF = { rite: 'sefarade' };
    const group = officeIds('chacharit');
    const tevet = S2.officeFor('chacharit', group, ['tevet10'], OFFICE_ALL, SEF);
    const cut = tevet.ids.indexOf('chacharit-amida');
    assert.deepStrictEqual(tevet.ids.slice(cut + 1, cut + 6), ['chacharit-vidoui@0-10', 'jeune-tevet@2-13', 'jeune-guedalia@6-29', 'chacharit-vidoui@33-', 'chacharit-tora']);
    assert.ok(!tevet.ids.includes('chacharit-vidoui'));
    assert.deepStrictEqual(S2.officeFor('chacharit', group, ['guedalia'], OFFICE_ALL, SEF).ids.slice(cut + 1, cut + 4), ['chacharit-vidoui@0-10', 'jeune-guedalia@3-29', 'chacharit-vidoui@33-']);
    ['esther', 'tamouz17'].forEach(f => assert.ok(S2.officeFor('chacharit', group, [f], OFFICE_ALL, SEF).ids.includes('jeune-guedalia@6-29'), f));
    // les tranches tombent sur les bons segments du livre
    assert.match(bare('chacharit-vidoui', 10), /^בימים שני וחמישי אין אומרים/);
    assert.match(bare('chacharit-vidoui', 33), /^יתגדל/);
    assert.strictEqual(segs('chacharit-vidoui').length, 34);
    assert.match(bare('jeune-guedalia', 6), /^אל מלך/);
    assert.match(bare('jeune-guedalia', 28), /^הפותח/);
    [['jeune-guedalia', 2, 29], ['jeune-tevet', 1, 13], ['jeune-esther', 1, 11], ['jeune-tamouz', 2, 16]].forEach(([id, intro, end]) => {
        assert.match(bare(id, intro), /^אחר החזרה אומרים וידוי/, id);
        assert.strictEqual(segs(id).length, end + 1, id);          // la consigne de fin du livre n'est pas reprise
    });
    Object.values(S2.FAST_SELIHOT).forEach(list => list.forEach(id => assert.ok(S2.RANGE_NAMES[id], id)));
    // un autre rite : ses sections ne suivent pas les indices du livre séfarade, il garde son office de semaine
    assert.deepStrictEqual(S2.officeFor('chacharit', group, ['tevet10'], OFFICE_ALL, { rite: 'ashkenaze' }).ids, group);
    assert.deepStrictEqual(S2.officeFor('minha', officeIds('minha'), ['tevet10'], OFFICE_ALL, { rite: 'habad' }).ids, officeIds('minha'));
    // Minha : Achré, sortie du rouleau, Vayé'hal, haftara (repliée à l'affichage), retour du rouleau et Tikon téfilati, puis l'Amida
    const mi = S2.officeFor('minha', officeIds('minha'), ['tevet10'], OFFICE_ALL, SEF).ids;
    assert.deepStrictEqual(mi, ['minha-qorbanot', 'minha-achre@0-3', 'minha-achre@4-', 'chacharit-tora@1-10', 'tichabav-minha-sefer-torah', 'tichabav-minha-haftara@0-8', 'jeune-dirchou', 'tichabav-minha-haftara@8-', 'minha-amida', 'minha-vidoui', 'minha-alenou']);
    // les quatre jeûnes mineurs : demi-Kaddich après Achré, puis « El érekh apayim » (dans la sortie du rouleau)
    ['guedalia', 'tevet10', 'esther', 'tamouz17'].forEach(f => {
        const ids = S2.officeFor('minha', officeIds('minha'), [f], OFFICE_ALL, SEF).ids;
        const a = ids.indexOf('minha-achre@0-3');
        assert.deepStrictEqual(ids.slice(a, a + 4), ['minha-achre@0-3', 'minha-achre@4-', 'chacharit-tora@1-10', 'tichabav-minha-sefer-torah'], f);
    });
    const es = S2.officeFor('minha', officeIds('minha'), ['esther'], OFFICE_ALL, SEF).ids;
    assert.deepStrictEqual(es.slice(-4), ['minha-vidoui@0-21', 'chacharit-chir-chel-yom@21-22', 'minha-vidoui@21-', 'minha-alenou']);
    assert.match(bare('minha-achre', 3), /^תכון תפלתי/);
    assert.match(bare('jeune-dirchou', 1), /^דרשו יהוה בהמצאו/);
    assert.match(bare('jeune-dirchou', 2), /^כה אמר יהוה שמרו משפט/);
    assert.match(bare('minha-chema-qoli', 0), /^שמע קולי אשר ישמע בקולות/);
    assert.match(bare('chacharit-tora', 7), /^ברוך המקום/);
    assert.match(bare('chacharit-tora', 10), /^ואומר העולה/);
    assert.match(bare('tichabav-minha-haftara', 8), /^יהללו/);
    assert.match(bare('chacharit-chir-chel-yom', 21), /^למנצח על אילת השחר/);
    assert.match(bare('minha-vidoui', 21), /^הציבור אומרים כאן קדיש/);
    S2.MINHA_FAST_TORAH.concat(['minha-vidoui@0-21', 'chacharit-chir-chel-yom@21-22', 'minha-vidoui@21-']).filter(id => id.indexOf('@') > 0).forEach(id => assert.ok(S2.RANGE_NAMES[id], id));
    assert.deepStrictEqual(S2.officeFor('arvit', officeIds('arvit'), S2.occasionsOf({ fast: 'tevet10', flags: {} }, 'arvit'), OFFICE_ALL, SEF).ids, officeIds('arvit'));
});

test("Chéma qoli : avant Minha des jeûnes publics (sauf un vendredi, et Esther la veille de Pourim), à Yom Kippour Katan, le matin de Roch 'Hodech ; jamais un jour ordinaire", () => {
    const S2 = require('../js/siddurCore.js');
    const CY = require('../js/calendarYearCore.js');
    const ctx = (y, m, d) => S2.contextFor(CY.gregorianToFixed(y, m, d), false, {});
    const SEF = { rite: 'sefarade' };
    const minha = officeIds('minha');
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2026, 12, 20)), true);        // 10 Tévet 5787, un dimanche
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2026, 12, 17)), false);       // un jeudi ordinaire
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2026, 12, 18)), false);       // un vendredi ordinaire
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2027, 3, 22)), false);        // jeûne d'Esther 5787, veille de Pourim : pas de Tahanoun à Minha
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2027, 3, 8)), true);          // veille de Roch 'Hodech Adar II (lundi) : Yom Kippour Katan
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2027, 1, 7)), true);          // Roch 'Hodech Chevat un Chabbat : avancé au jeudi
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2027, 1, 8)), false);         // … donc pas le vendredi
    assert.strictEqual(S2.chemaQoliToday('minha', ctx(2026, 9, 11)), false);        // veille de Roch Hachana : non
    assert.strictEqual(S2.chemaQoliToday('chacharit', ctx(2026, 12, 11)), true);    // Roch 'Hodech Tévet (un vendredi), au matin
    assert.deepStrictEqual(S2.withChemaQoli('minha', minha, ctx(2026, 12, 20), SEF)[0], 'minha-chema-qoli');
    assert.deepStrictEqual(S2.withChemaQoli('minha', minha, ctx(2026, 12, 20), { rite: 'ashkenaze' }), minha);
    assert.deepStrictEqual(S2.withChemaQoli('minha', minha, ctx(2026, 12, 17), SEF), minha);
    const ch = S2.withChemaQoli('chacharit', officeIds('chacharit'), ctx(2026, 12, 11), SEF);
    assert.strictEqual(ch[ch.indexOf('minha-chema-qoli') + 1], 'chacharit-petihat-eliyahou');
    assert.ok(!minha.includes('minha-chema-qoli'));
});

test('Pourim : la Méguila après Achré, Chochanat Ya\'akov ; Arvit : la Méguila après l\'Amida', () => {
    const S2 = require('../js/siddurCore.js');
    const ch = S2.officeFor('chacharit', officeIds('chacharit'), ['pourim'], OFFICE_ALL).ids;
    const cut = ch.indexOf('chacharit-amida');
    assert.deepStrictEqual(ch.slice(cut + 1, cut + 6), ['pourim-jour', 'chacharit-tora', 'chacharit-achre', 'pourim-meguila', 'pourim-chochanat-yaakov']);
    assert.ok(ch.includes('chacharit-ouva-letsion') && !ch.includes('chacharit-vidoui'));
    const ar = S2.officeFor('arvit', officeIds('arvit'), ['pourim'], OFFICE_ALL).ids;
    assert.deepStrictEqual(ar, ['arvit-barekhou', 'arvit-chema', 'arvit-amida', 'pourim-meguila', 'pourim-chochanat-yaakov', 'arvit-alenou']);
});

test("'Hol haMoed : Hallel, Moussaf et le mizmor de la fête (Pessah ou Souccot)", () => {
    const S2 = require('../js/siddurCore.js');
    const group = officeIds('chacharit');
    const p = S2.officeFor('chacharit', group, ['chPesach'], OFFICE_ALL);
    const s3 = S2.officeFor('chacharit', group, ['chSukkot'], OFFICE_ALL);
    assert.ok(p.ids.includes('regalim-mizmor-pessah') && !p.ids.includes('regalim-mizmor-souccot'));
    assert.ok(s3.ids.includes('regalim-mizmor-souccot') && !s3.ids.includes('regalim-mizmor-pessah'));
    [p, s3].forEach(o => {
        assert.strictEqual(o.ids[o.ids.indexOf('chacharit-amida') + 1], 'hm-hallel');
        assert.ok(o.ids.indexOf('hm-moussaf') > o.ids.indexOf('chacharit-ouva-letsion'));
        assert.deepStrictEqual(o.trim, { 'hm-hallel': S2.HALLEL_TAIL_FROM });
        assert.ok(!o.ids.includes('chacharit-chir-chel-yom'));
    });
});

test('Arvit de Hanouka : l\'allumage et Maoz Tsour après la prière ; Minha : inchangée', () => {
    const S2 = require('../js/siddurCore.js');
    assert.deepStrictEqual(S2.officeFor('arvit', officeIds('arvit'), ['hanouka'], OFFICE_ALL).ids, officeIds('arvit').concat(['hanouka-allumage', 'hanouka-maoz-tsour']));
    ['rc', 'hanouka', 'pourim', 'chPesach'].forEach(o => assert.deepStrictEqual(S2.officeFor('minha', officeIds('minha'), [o], OFFICE_ALL).ids, officeIds('minha')));
});

test("Les Hallel du livre : la lecture de Roch 'Hodech commence bien au segment coupé", () => {
    const S2 = require('../js/siddurCore.js');
    const plainTxt = h => h.replace(/<[^>]*>/g, '');
    ['rh-hallel', 'hm-hallel'].forEach(id => {
        const d = require('../data/siddur/' + id + '.json');
        assert.ok(/קודם הוצאת ספר תורה/.test(plainTxt(d.segments[S2.HALLEL_TAIL_FROM])), id);
    });
});

test("Chabbat d'occasion : shabbatOccasionsOf (Chabbat Roch 'Hodech, Hanouka, 'Hol haMoed ; rien un Chabbat ordinaire ni de fête)", () => {
    const S2 = require('../js/siddurCore.js');
    const sh = o => ctxOf(Object.assign({ shabbat: true }, o));
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({})), []);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ rc: true })), ['rc']);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ hanukkah: true })), ['hanouka']);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ rc: true, hanukkah: true })), ['rc', 'hanouka']);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ chPesach: true })), ['chPesach']);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ chSukkot: true })), ['chSukkot']);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(sh({ hanukkah: true, yomTov: true })), []);
    assert.deepStrictEqual(S2.shabbatOccasionsOf(ctxOf({ hanukkah: true })), []);        // pas un Chabbat
    assert.deepStrictEqual(S2.shabbatOccasionsOf(null), []);
});

test("Chabbat d'occasion : Hallel après l'Amida de Chaharit, lectures de Hanouka après la Torah, mizmor au Moussaf de 'Hol haMoed", () => {
    const S2 = require('../js/siddurCore.js');
    const ch = officeIds('chabbat-chacharit');
    const han = S2.officeFor('chabbat-chacharit', ch, ['hanouka'], OFFICE_ALL);
    assert.strictEqual(han.ids[han.ids.indexOf('chabbat-ch-amida') + 1], 'rh-hallel');
    assert.strictEqual(han.ids[han.ids.indexOf('chabbat-ch-tora') + 1], 'hanouka-chacharit');
    assert.deepStrictEqual(han.trim, { 'rh-hallel': S2.HALLEL_TAIL_FROM });
    assert.strictEqual(han.ids.length, ch.length + 2);                                                   // rien n'est retiré du Chabbat
    const rc = S2.officeFor('chabbat-chacharit', ch, ['rc'], OFFICE_ALL);
    assert.ok(rc.ids.includes('rh-hallel') && !rc.ids.includes('hanouka-chacharit'));
    const mo = officeIds('chabbat-moussaf');
    assert.strictEqual(S2.officeFor('chabbat-moussaf', mo, ['chPesach'], OFFICE_ALL).ids[1], 'regalim-mizmor-pessah');
    assert.strictEqual(S2.officeFor('chabbat-moussaf', mo, ['chSukkot'], OFFICE_ALL).ids[1], 'regalim-mizmor-souccot');
    assert.deepStrictEqual(S2.officeFor('chabbat-moussaf', mo, ['hanouka'], OFFICE_ALL).ids, mo);        // Hanouka : rien à ajouter au Moussaf
    ['chabbat-minha', 'chabbat-arvit'].forEach(g => assert.deepStrictEqual(S2.officeFor(g, officeIds(g), ['hanouka'], OFFICE_ALL).ids, officeIds(g)));
    assert.deepStrictEqual(S2.officeFor('chabbat-chacharit', ch, [], OFFICE_ALL).ids, ch);               // Chabbat ordinaire : inchangé
});

test("Le vendredi de Hanouka : l'allumage après Minha, avant Chabbat ; pas les autres jours", () => {
    const S2 = require('../js/siddurCore.js');
    const mi = officeIds('minha');
    assert.deepStrictEqual(S2.officeFor('minha', mi, ['hanouka'], OFFICE_ALL, { friday: true }).ids, mi.concat(['hanouka-allumage']));
    assert.deepStrictEqual(S2.officeFor('minha', mi, ['hanouka'], OFFICE_ALL, { friday: false }).ids, mi);
    assert.deepStrictEqual(S2.officeFor('minha', mi, ['rc'], OFFICE_ALL, { friday: true }).ids, mi);
});

// --- Birkat haMazon et Mé'en chaloch : rôles du Zimoun et tableaux --------------------------------------------------------------------
const bareOf = (html) => S.stripNiqqud(S.plain(S.parse(html))).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ').trim();
const segsOf = (id) => JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + id + '.json', 'utf8')).segments.map(bareOf);

test('Zimoun : qui parle, dans les trois rites', () => {
    assert.strictEqual(S.zimounRole('ויאמר המזמן'), 'lead');
    assert.strictEqual(S.zimounRole('והמסובים עונים'), 'resp');
    assert.strictEqual(S.zimounRole('המזמן אומר'), 'lead');
    assert.strictEqual(S.zimounRole('וחוזר המזמן'), 'again');
    assert.strictEqual(S.zimounRole('וממשיך'), 'go');
    assert.strictEqual(S.zimounRole('מי שלא אכל עונה'), 'fast');
    assert.strictEqual(S.zimounRole('אם המסובים שלושה או יותר חייבים לזמן ככתוב כאן'), null);
    const roles = (id) => segsOf(id).map(S.zimounRole).filter(Boolean);
    assert.deepStrictEqual(roles('birkat-hamazon'), ['lead', 'resp', 'lead', 'resp', 'resp']);
    assert.deepStrictEqual(roles('birkat-hamazon-ashkenaze'), ['lead', 'resp', 'again', 'go', 'resp', 'fast', 'again']);
    assert.strictEqual(roles('birkat-hamazon-habad').length, 12);
});

test("Mé'en chaloch : chaque rite donne ses tableaux (céréales, vin, sept espèces)", () => {
    assert.deepStrictEqual(S.mcTables(segsOf('al-hamihya')), [{ from: 2, to: 4 }, { from: 14, to: 16 }, { from: 18, to: 20 }]);
    assert.deepStrictEqual(S.mcTables(segsOf('al-hamihya-ashkenaze')), [{ from: 2, to: 4 }, { from: 6, to: 8 }, { from: 10, to: 12 }]);
    assert.deepStrictEqual(S.mcTables(['ברוך אתה', 'אם שתה יין', 'אם אכל מזונות']), []);
});

test('Arvit de semaine : le psaume « Barkhi nafchi » de la nuit de Roch \'Hodech est replié, ouvert seulement ces jours-là', () => {
    const wk = require('../data/siddur/arvit-barekhou.json').segments;
    assert.deepStrictEqual(S.conditionOf('בליל ראש חודש יש הנוהגים לומר מזמור זה קודם ערבית').atoms, ['rc']);
    const groups = S.groups(wk);
    assert.strictEqual(groups.length, 1);
    assert.deepStrictEqual({ header: groups[0].header, from: groups[0].from, to: groups[0].to, atoms: groups[0].atoms }, { header: 1, from: 2, to: 2, atoms: ['rc'] });
    assert.ok(wk[2].replace(/[\u0591-\u05C7]/g, '').includes('ברכי נפשי'));          // le segment 2 est bien le psaume
    // hors Roch 'Hodech : « off » ; la nuit de Roch 'Hodech (30 Hechvan 5787 = 10 nov. 2026, au soir) : « on »
    assert.strictEqual(S.evaluate(groups[0].atoms, S.contextFor(CY.gregorianToFixed(2026, 11, 21), false)), 'off');
    assert.strictEqual(S.evaluate(groups[0].atoms, S.contextFor(CY.gregorianToFixed(2026, 11, 10), false)), 'on');
});

test('Chabbat : la consigne de la nuit de Roch \'Hodech ne fait pas de bloc (le psaume n\'est pas imprimé là)', () => {
    const sh = require('../data/siddur/chabbat-arvit-barekhou.json').segments;
    assert.deepStrictEqual(S.groups(sh), []);
});

test('Jours de Moussaf : Chabbat, fête, Roch \'Hodesh, \'Hol haMoed (Migdol / Magdil)', () => {
    assert.deepStrictEqual(S.conditionOf('בשבת ויו"ט וביום שמתפללים מוסף יאמר: מגדול').atoms.sort(), ['musafDay', 'shabbat', 'yomTov']);
    assert.strictEqual(flags(2026, 11, 21).musafDay, true);          // Chabbat
    assert.strictEqual(flags(2026, 11, 18).musafDay, false);         // mercredi ordinaire
    assert.strictEqual(flags(2027, 1, 9).musafDay, true);            // Chabbat Roch 'Hodesh
    assert.strictEqual(flags(2026, 10, 1).musafDay, true);           // 'Hol haMoed Souccot
    assert.strictEqual(S.evaluate(['yomTov', 'musafDay', 'shabbat'], S.contextFor(CY.gregorianToFixed(2026, 11, 18), false)), 'off');
});

test('Hodou : « יְהֹוָה הוּא הָאֱלֹהִים » (dix jours de pénitence et Hochana Rabba) est un bloc, « pas aujourd\'hui » les autres jours', () => {
    const d = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/chacharit-hodou.json', 'utf8'));
    const g = S.groups(d.segments).filter(x => x.header === 6);
    assert.strictEqual(g.length, 1);
    assert.deepStrictEqual([g[0].from, g[0].to], [7, 7]);              // seule cette phrase : « עומדים ואומרים » (segment 8) suit sans en faire partie
    assert.deepStrictEqual(g[0].atoms, ['aseret', 'hoshanaRabba']);
    const on = (y, m, day) => S.evaluate(g[0].atoms, S.contextFor(CY.gregorianToFixed(y, m, day), false));
    assert.strictEqual(on(2026, 9, 14), 'on');        // 3 Tichri
    assert.strictEqual(on(2026, 9, 21), 'on');        // 10 Tichri (Yom Kippour)
    assert.strictEqual(on(2026, 10, 2), 'on');        // 21 Tichri : Hochana Rabba
    assert.strictEqual(on(2026, 9, 22), 'off');       // 11 Tichri
    assert.strictEqual(on(2026, 10, 1), 'off');       // 20 Tichri
    assert.strictEqual(on(2026, 11, 23), 'off');      // un jour ordinaire
});

test('Na\'hem (9 Av, Arvit) : un passage replié « pas aujourd\'hui », jusqu\'à « וממשיך : את צמח » ; le « Boné Yérouchalayim » ordinaire reste', () => {
    const d = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/arvit-amida.json', 'utf8'));
    const tree = S.analyseSegment(d.segments[23], { n: 1 });
    const marker = tree.c.find(k => k.m && k.m.role === 'marker');
    assert.deepStrictEqual(marker.m.atoms, ['tishaBav']);
    const body = tree.c.filter(k => k.m && k.m.role === 'body' && k.m.id === marker.m.id);
    const bodyText = S.stripNiqqud(S.plain(body));
    assert.ok(/נחם יהוה אלהינו/.test(bodyText));                  // le passage entier
    assert.ok(/מנחם ציון בבנין ירושלים/.test(bodyText));           // jusqu'à sa conclusion
    assert.ok(/וממשיך/.test(bodyText));                            // et la consigne « וממשיך : את צמח »
    assert.ok(!/בונה/.test(bodyText));                             // le « Boné Yérouchalayim » ordinaire est hors du bloc
    // les « <br> » qui entourent le passage ne sont ni dans le corps (vide dans le bloc déplié) ni dans le texte voisin (vide autour du bloc replié)
    assert.ok(!body.some(k => k.t === 'tag' && k.n === 'br'));
    assert.ok(!tree.c.some(k => !k.m && k.t === 'tag' && k.n === 'br'));
    const after = tree.c.filter(k => !k.m || k.m.id !== marker.m.id);
    assert.ok(/בונה ירושלים/.test(S.stripNiqqud(S.plain(after))));
});

test('Na\'hem : la traduction française perd le passage hors 9 Av, et garde le reste', () => {
    const fr = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/fr/arvit-amida.json', 'utf8')).t['23'][1];
    const out = S.frWithoutNahem(fr);
    assert.ok(!/Na'hem|Console, Éternel/.test(out), out.slice(0,300));
    assert.ok(/Demeure au milieu de Jérusalem/.test(out));
    assert.ok(out.endsWith('Béni sois-Tu, Éternel, qui bâtis Jérusalem.'));
});

test('Hallel complet ou demi-Hallel : le drapeau suit les jours de la liste', () => {
    const full = (fixed, israel) => S.contextFor(fixed, !!israel).flags.hallelFull;
    const at = (month, day, y) => CY.hebrewToFixed(y || 5787, month, day);
    // Hanouka : les huit jours, même quand Roch 'Hodech (Tévet) y tombe
    const h1 = CY.gregorianToFixed(2026, 12, 5);                      // 25 Kislev 5787
    for (let k = 0; k < 8; k++) assert.strictEqual(full(h1 + k), true, 'Hanouka, jour ' + (k + 1));
    // Roch 'Hodech ordinaire : le demi-Hallel
    assert.strictEqual(full(at('Kislev', 1)), false);
    // Pessah : le premier jour (et le deuxième en diaspora) ; les six derniers jours, le demi-Hallel
    const p = at('Nisan', 15);
    assert.deepStrictEqual([0, 1, 2, 3, 6, 7].map(k => full(p + k)), [true, true, false, false, false, false]);
    assert.strictEqual(full(p + 1, true), false);                      // en Israël, le deuxième jour est déjà 'Hol haMoed
    // Chavouot, Souccot (les sept jours), Chémini Atséret et Sim'hat Torah
    assert.strictEqual(full(at('Sivan', 6)), true);
    for (let k = 0; k < 9; k++) assert.strictEqual(full(at('Tishri', 15 + k)), true, 'Souccot et Chémini Atséret, jour ' + (k + 1));
    // un jour ordinaire
    assert.strictEqual(full(at('Heshvan', 10)), false);
});

test('Hallel : les passages omis au demi-Hallel sont des blocs « Hallel complet », même quand la consigne est vocalisée', () => {
    for (const f of ['rh-hallel', 'hm-hallel']) {
        const segs = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + f + '.json', 'utf8')).segments;
        const g = S.groups(segs);
        assert.deepStrictEqual(g.map(x => [x.header, x.from, x.to]), [[7, 8, 8], [10, 11, 11], [23, 24, 24]], f);
        g.forEach(x => assert.deepStrictEqual(x.atoms, ['hallelFull']));
        assert.ok(/^לא לנו/.test(S.stripNiqqud(S.plain(S.parse(segs[8]))).trim()), 'le premier passage omis est « Lo lanou »');
        assert.ok(/^אהבתי/.test(S.stripNiqqud(S.plain(S.parse(segs[11]))).trim()), 'le second est « Ahavti »');
    }
    const ctx = (y, m, d) => S.contextFor(CY.gregorianToFixed(y, m, d), false);
    assert.strictEqual(S.evaluate(['hallelFull'], ctx(2026, 12, 6)), 'on');       // Hanouka
    assert.strictEqual(S.evaluate(['hallelFull'], ctx(2026, 11, 11)), 'off');     // Roch 'Hodech Kislev : demi-Hallel
    assert.deepStrictEqual(S.conditionOf('בימים שאֵין גומרים בהם את ההלל אֵין אומרים קטע זה:').atoms, ['hallelFull']);
});

test('Chema de Chabbat : « un jour de fête qui n\'est pas Chabbat, on saute ce passage » est un bloc, malgré le maqaf de « יום־טוב »', () => {
    const segs = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/chabbat-ch-chema.json', 'utf8')).segments;
    const g = S.groups(segs);
    assert.deepStrictEqual(g.map(x => [x.header, x.from, x.to, x.atoms]), [[4, 5, 5, ['notYomTovWeekday']]]);
    const ctx = (y, m, d) => S.contextFor(CY.gregorianToFixed(y, m, d), false);
    assert.strictEqual(S.evaluate(['notYomTovWeekday'], ctx(2026, 12, 5)), 'on');    // un Chabbat ordinaire
    assert.strictEqual(S.evaluate(['notYomTovWeekday'], ctx(2026, 9, 21)), 'off');   // Yom Kippour (lundi) : le passage est omis
});

test('« Atah horeta » : les deux premiers versets sont séparés du reste, en hébreu et en français', () => {
    const d = require('../data/siddur/chabbat-ch-tora.json');
    const fr = require('../data/siddur/fr/chabbat-ch-tora.json').t['2'][1];
    const tree = S.parse(d.segments[2]);
    const r = S.splitAtaHoreta(tree, fr);
    assert.ok(r);
    const first = S.stripNiqqud(S.plain(r.first)).trim(), second = S.stripNiqqud(S.plain(r.second)).trim();
    assert.ok(/^אתה הראת/.test(first) && /ואין כמעשיך:?$/.test(first), first);
    assert.ok(/^יהי יהוה אלהינו עמנו/.test(second), second);
    // Rien ne se perd : les deux moitiés rendent exactement le texte d'origine (aux espaces près).
    const squash = x => x.replace(/\s+/g, '');
    assert.strictEqual(squash(S.plain(r.first) + S.plain(r.second)), squash(S.plain(tree)));
    assert.ok(/œuvres\. »$/.test(r.fr1) && /^« Que l’Éternel notre Dieu/.test(r.fr2), r.fr1 + ' | ' + r.fr2);
    // Sans traduction : la coupure se fait quand même ; un autre segment n'est pas touché.
    assert.strictEqual(S.splitAtaHoreta(tree, null).fr1, null);
    assert.strictEqual(S.splitAtaHoreta(S.parse(d.segments[5]), null), null);
    assert.strictEqual(S.splitAtaHoreta(null, null), null);
});

// --- Yom Tov : l'office du jour ---------------------------------------------------------------------------------------------------------------
const F = (y, m, d) => CY.gregorianToFixed(y, m, d);
const ytIndex = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/index.json', 'utf8'));
const ytSections = {};
ytIndex.groups.forEach(g => g.sections.forEach(x => { ytSections[x.id] = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + x.id + '.json', 'utf8')).segments.length; }));

test('Yom Tov : la fête et son nom, d\'après le jour', () => {
    const name = (y, m, d, il) => { const c = S.contextFor(F(y, m, d), !!il); return [S.yomTovFestival(c), (S.yomTovName(c) || {}).fr]; };
    assert.deepStrictEqual(name(2027, 4, 22), ['pessah', 'Pessah']);
    assert.deepStrictEqual(name(2027, 4, 29), ['pessah', 'Pessah']);              // 8e jour, diaspora
    assert.deepStrictEqual(name(2027, 6, 11), ['chavouot', 'Chavouot']);
    assert.deepStrictEqual(name(2026, 9, 26), ['souccot', 'Souccot']);
    assert.deepStrictEqual(name(2026, 10, 3), ['chemini', 'Chémini Atséret']);
    assert.deepStrictEqual(name(2026, 10, 4), ['chemini', 'Sim\'hat Torah']);
    // Ni un jour ordinaire, ni 'Hol haMoed, ni Roch Hachana, ni Yom Kippour : pas d'office de fête ici.
    assert.strictEqual(S.yomTovFestival(S.contextFor(F(2027, 4, 25), false)), null);   // 'Hol haMoed
    assert.strictEqual(S.yomTovFestival(S.contextFor(F(2027, 10, 2), false)), null);   // Roch Hachana 5788
    assert.strictEqual(S.yomTovFestival(S.contextFor(F(2027, 10, 11), false)), null);  // Yom Kippour
    assert.strictEqual(S.yomTovOffice('chacharit', S.contextFor(F(2027, 10, 2), false)), null);
    assert.strictEqual(S.yomTovFestival(S.contextFor(F(2027, 4, 29), true)), null);    // en Israël, le 8e jour de Pessah n'existe pas
});

test('Yom Tov : chaque office se compose de sections du livre, tranches comprises', () => {
    const days = [[2027, 4, 22, false], [2027, 4, 23, false], [2026, 9, 26, false], [2026, 10, 4, false], [2027, 6, 11, false], [2026, 10, 3, true], [2027, 4, 22, true]];
    days.forEach(([y, m, d, il]) => {
        const c = S.contextFor(F(y, m, d), il);
        ['chacharit', 'moussaf', 'minha', 'arvit'].forEach(base => {
            const o = S.yomTovOffice(base, c);
            assert.ok(o && o.ids.length, [y, m, d, base].join('/'));
            o.ids.forEach(id => {
                const r = S.parseRangeId(id);
                assert.ok(r.base in ytSections, id + ' : section absente du livre');
                if (r.range) {
                    assert.ok(r.from >= 0 && r.from < ytSections[r.base], id + ' : début hors de la section');
                    assert.ok(r.to === null || (r.to > r.from && r.to <= ytSections[r.base]), id + ' : fin hors de la section');
                }
            });
            Object.keys(o.trim).forEach(id => assert.ok(o.ids.indexOf(id) >= 0 && o.trim[id] < ytSections[id], 'trim ' + id));
        });
    });
});

test('Yom Tov : la place du mizmor de la fête et d\'« Éllé moadé », comme le dit le livre', () => {
    const c = S.contextFor(F(2027, 4, 22), false);
    const ch = S.yomTovOffice('chacharit', c);
    // Chaharit : après « Yochev bessèter » (segment 6 des psaumes du Chabbat), donc la consigne (7) puis le mizmor, puis la suite des psaumes.
    assert.deepStrictEqual(ch.ids.slice(0, 3), ['chabbat-ch-psaumes', 'regalim-mizmor-pessah@0-2', 'chabbat-ch-psaumes@8-']);
    assert.strictEqual(ch.trim['chabbat-ch-psaumes'], 8);
    const psaumes = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/chabbat-ch-psaumes.json', 'utf8')).segments;
    assert.ok(/ביו"ט מוסיפים כאן את המזמור/.test(S.plain(S.parse(psaumes[7]))));
    // Arvit : le mizmor avant Arvit ; « Éllé moadé » après Hachkivénou (et Véchamrou), avant le demi-Kaddich.
    const ar = S.yomTovOffice('arvit', c);
    assert.strictEqual(ar.ids[0], 'regalim-mizmor-pessah@0-2');
    assert.deepStrictEqual(ar.ids.slice(2, 5), ['chabbat-arvit-chema', 'regalim-mizmor-chemini@3-4', 'chabbat-arvit-chema@13-']);
    const chema = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/chabbat-arvit-chema.json', 'utf8')).segments;
    assert.ok(/^ושמרו בני ישראל/.test(S.stripNiqqud(S.plain(S.parse(chema[12]))).trim()));
    assert.ok(/ואומר החזן חצי קדיש/.test(S.plain(S.parse(chema[13]))));
    const chemini = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/regalim-mizmor-chemini.json', 'utf8')).segments;
    assert.ok(/^אלה מועדי/.test(S.stripNiqqud(S.plain(S.parse(chemini[3]))).trim()));
    // Minha : de semaine (sans Torah), ou de Chabbat (avec la Torah) quand la fête tombe un Chabbat.
    assert.ok(S.yomTovOffice('minha', c).ids.indexOf('chabbat-mi-ouva-letsion') < 0);
    assert.ok(S.yomTovOffice('minha', S.contextFor(F(2026, 9, 26), false)).ids.indexOf('chabbat-mi-ouva-letsion') >= 0);
    // Le Hallel du livre se termine par la sortie du rouleau de Roch 'Hodech : on ne le montre pas.
    assert.ok(ch.trim['hm-hallel'] > 0);
});

test('Yom Tov : une tranche de section', () => {
    assert.deepStrictEqual(S.parseRangeId('chabbat-ch-psaumes@8-'), { base: 'chabbat-ch-psaumes', from: 8, to: null, range: true });
    assert.deepStrictEqual(S.parseRangeId('regalim-mizmor-chemini@3-4'), { base: 'regalim-mizmor-chemini', from: 3, to: 4, range: true });
    assert.deepStrictEqual(S.parseRangeId('chacharit-amida'), { base: 'chacharit-amida', from: 0, to: null, range: false });
    // Chaque tranche employée par un office a son nom.
    ['chabbat-ch-psaumes@8-', 'chabbat-arvit-chema@13-', 'regalim-mizmor-chemini@3-4'].forEach(id => assert.ok(S.RANGE_NAMES[id].fr && S.RANGE_NAMES[id].he, id));
});

test('« Au réveil » en entier en tête des Chaharit de semaine et de Chabbat, dans chaque rite', () => {
    const load = dir => JSON.parse(fs.readFileSync(`${__dirname}/../data/siddur/${dir}index.json`, 'utf8')).groups;
    ['', 'ashkenaz/', 'habad/'].forEach(dir => {
        const groups = load(dir);
        const reveil = S.reveilIds(groups);
        assert.ok(reveil.length > 0, dir);
        S.addReveilToChaharit(groups);
        const ids = gid => groups.find(g => g.id === gid).sections.map(x => x.id);
        assert.deepStrictEqual(ids('chacharit').slice(0, reveil.length), reveil, dir + ' semaine');
        const ch = ids('chabbat-chacharit');
        if (ch.includes('chabbat-ch-debut')) assert.ok(!reveil.some(id => ch.includes(id)), dir + ' Chabbat (début déjà complet)');
        else assert.deepStrictEqual(ch.slice(0, reveil.length), reveil, dir + ' Chabbat');
        // idempotent
        const before = JSON.stringify(groups);
        S.addReveilToChaharit(groups);
        assert.strictEqual(JSON.stringify(groups), before, dir + ' idempotent');
    });
    const sef = load('');
    S.addReveilToChaharit(sef);
    assert.deepStrictEqual(sef.find(g => g.id === 'chacharit').sections.slice(0, 3).map(x => x.id), ['modeh-ani', 'birkhot-hachahar', 'birkhot-hatorah']);
});

test('Al hanissim : « בפורים אומרים » (sans « : ») est une variante de Pourim, qui disparaît le reste de l\'année (Hanouka compris)', () => {
    const d = require('../data/siddur/chacharit-amida.json');
    const found = [];
    (function walk(n) { if (n.m) found.push(n.m); (n.c || []).forEach(walk); })(S.analyseSegment(d.segments.find(s => /בפורים<\/b> אומרים/.test(s))));
    assert.deepStrictEqual(found.map(m => m.role), ['marker', 'body']);
    assert.deepStrictEqual(found[0].atoms, ['purim']);
});

// Le lecteur (js/app/siddur.js, sdLoadFr) ne demande une traduction que si fr/index.json la liste : un fichier oublié dans l'index ne s'afficherait jamais.
test('chaque dossier de traductions du siddour : fr/index.json liste exactement les fichiers présents', () => {
    ['', 'ashkenaz/', 'habad/'].forEach(rite => {
        const dir = __dirname + '/../data/siddur/' + rite + 'fr/';
        const listed = Object.keys(JSON.parse(fs.readFileSync(dir + 'index.json', 'utf8')).sections).sort();
        const files = fs.readdirSync(dir).filter(f => /\.json$/.test(f) && f !== 'index.json').map(f => f.replace(/\.json$/, '')).sort();
        assert.deepStrictEqual(listed, files, (rite || 'séfarade/') + 'fr');
    });
});

test('Havdala du soir : chaque passage d\'un jour saint à un degré inférieur', () => {
    // La date civile est celle du jour hébraïque qui commence ce soir-là.
    const kind = (y, m, d, israel) => {
        const fixed = CY.gregorianToFixed(y, m, d);
        return S.havdalaKind(S.contextFor(fixed, !!israel), S.contextFor(fixed - 1, !!israel));
    };
    assert.strictEqual(kind(2026, 12, 27), 'chabbat');        // samedi soir ordinaire
    assert.strictEqual(kind(2026, 12, 28), null);             // dimanche soir ordinaire
    assert.strictEqual(kind(2027, 4, 30), 'yomtov');          // Pessah 5787 : sortie du dernier jour (diaspora)
    assert.strictEqual(kind(2027, 4, 24), null);              // du 2e jour au Chabbat : rien
    assert.strictEqual(kind(2027, 4, 23), null);              // du 1er au 2e jour
    assert.strictEqual(kind(2027, 4, 23, true), 'yomtov');    // en Israël, un seul jour
    assert.strictEqual(kind(2027, 6, 13), 'chabbat');         // Chavouot 5787 finit un Chabbat : la Havdala du Chabbat, complète
    assert.strictEqual(kind(2028, 6, 1), null);               // Chavouot 5788 : du 1er au 2e jour (diaspora)
    assert.strictEqual(kind(2028, 6, 2), 'yomtov');           // sortie du 2e jour
    assert.strictEqual(kind(2028, 6, 1, true), 'yomtov');     // en Israël : sortie de Chavouot
    assert.strictEqual(kind(2027, 10, 3), 'kiddouch');        // 2e jour de Roch Hachana après Chabbat
    assert.strictEqual(kind(2027, 10, 4), 'yomtov');          // sortie de Roch Hachana
    assert.strictEqual(kind(2027, 10, 12), 'kippour');        // sortie de Kippour
    assert.strictEqual(kind(2029, 7, 22), 'ner');             // 9 Av repoussé au dimanche : samedi soir, la flamme seule
    assert.strictEqual(kind(2029, 7, 23), 'av');              // dimanche soir : vin et séparation
});

test('Chéma du coucher : « Hachkivénou » de semaine et de Chabbat séparés', () => {
    const d = require('../data/siddur/chema-coucher.json');
    const tree = S.parse(d.segments[5]);
    const squash = x => x.replace(/\s+/g, '');
    ['../data/siddur/fr/chema-coucher.json', '../data/en/siddur/chema-coucher.json'].forEach(file => {
        const fr = require(file).t['5'][1];
        const r = S.splitHashkivenu(tree, fr);
        assert.ok(r);
        assert.ok(/^בלילות שבת וימים טובים אומרים/.test(S.stripNiqqud(S.plain(r.shabbat)).trim()));
        assert.strictEqual(squash(S.plain(r.week) + S.plain(r.shabbat)), squash(S.plain(tree)));
        assert.strictEqual(squash(r.frWeek + r.frShabbat), squash(fr));
        assert.ok(r.frShabbat, file);
    });
    assert.strictEqual(S.splitHashkivenu(S.parse(d.segments[4]), null), null);
});

test('Chéma du coucher : les sept versets de nuit d\'« Ana bekoa’h »', () => {
    const d = require('../data/siddur/chema-coucher.json');
    const verses = d.segments.map(s => S.nightVerse(S.parse(s))).filter(Boolean);
    assert.strictEqual(verses.length, 7);
    assert.ok(/^נא גבור/.test(S.stripNiqqud(verses[2])));
    verses.forEach(v => assert.ok(!v.includes('('), v));
});
