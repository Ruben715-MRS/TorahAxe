// « Ma bar mitsva » : les calculs (js/barMitsvaCore.js) sur les vraies données, et le branchement de l'écran (js/app/bar-mitsva.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('../js/barMitsvaCore.js');
const PD = require('../js/personalDatesCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const CY = require('../js/calendarYearCore.js');
const H = require('../js/haftarotCore.js');

const root = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));
const parashot = json('data', 'torah', 'parashot.json');
const aliyot = json('data', 'torah', 'aliyot.json');
const haftarot = json('data', 'torah', 'haftarot.json');
const special = json('data', 'torah', 'special-readings.json');

// Comme bmInfo (js/app/bar-mitsva.js), sans l'écran : la naissance civile d'un garçon → la paracha, le Chabbat particulier, le maftir, la haftara.
function plan(civil, israel) {
    const birth = PD.hebrewOfCivil(civil, false);
    const bm = PD.barBatMitsva(birth, 'm', 'sefarade');
    const c = bm.shabbatCivil;
    const date = new Date(c.year, c.month - 1, c.day);
    const idx = PD.parashaOfShabbat(bm.shabbat, !!israel);
    const sh = HC.hebrewFromFixed(bm.shabbat);
    const hDay = B.hanukkaDay(bm.shabbat, CY.hebrewToFixed(sh.year, 'Kislev', 25));
    const info = idx ? H.sabbathInfo(idx, haftarot, date) : null;
    const raw = info && info.haftara && haftarot.sabbaths[info.key] ? haftarot.sabbaths[info.key].why : '';
    const kind = idx ? B.specialKind(raw, sh.day, hDay) : null;
    return { c, idx, sh, hDay, info, kind, maftir: idx && info && info.haftara ? B.maftir(kind, hDay, special, aliyot, parashot, idx) : null };
}

test('la fiche : normalisée, les coches gardées pour la même naissance seulement', () => {
    const h = { day: 22, month: 'Adar', year: 5774 };
    assert.strictEqual(B.normalize(null), null);
    assert.strictEqual(B.normalize({ hebrew: { day: 40, month: 'Adar', year: 5774 } }), null);
    assert.strictEqual(B.normalize({ hebrew: { day: 2, month: 'Mars', year: 5774 } }), null);
    const r = B.normalize({ name: '  David ', hebrew: h, israel: 'oui', done: { tora: true, maftir: 'x', autre: true } });
    assert.deepStrictEqual(r, { v: 1, name: 'David', hebrew: h, israel: false, done: { tora: true } });
    const t1 = B.toggleDone(r, 'haftara');
    assert.strictEqual(B.doneCount(t1), 2);
    assert.strictEqual(B.doneCount(B.toggleDone(t1, 'tora')), 1);
    assert.strictEqual(B.doneCount(B.toggleDone(t1, 'inconnue')), 2);
    assert.strictEqual(B.doneCount(B.make(t1, { name: 'David', hebrew: Object.assign({}, h) })), 2, 'même naissance : les coches restent');
    assert.strictEqual(B.doneCount(B.make(t1, { name: '', hebrew: { day: 23, month: 'Adar', year: 5774 } })), 0, 'autre naissance : on repart de zéro');
    assert.strictEqual(B.make(Object.assign({}, t1, { israel: true }), { hebrew: h }).israel, true, 'le calendrier suit l\'ancienne fiche si rien n\'est dit');
    assert.deepStrictEqual(B.STEPS, ['tora', 'maftir', 'haftara', 'brakhot', 'sens']);
});

test('le Chabbat particulier : les quatre parachiot, puis Hanouka, puis Roch \'Hodech', () => {
    assert.strictEqual(B.specialKind('Shabbat Shekalim', 25, 0), 'chekalim');
    assert.strictEqual(B.specialKind('Shabbat Shekalim (on Rosh Chodesh)', 1, 0), 'chekalim');
    assert.strictEqual(B.specialKind('Shabbat Zachor', 9, 0), 'zakhor');
    assert.strictEqual(B.specialKind('Shabbat Parah', 20, 0), 'para');
    assert.strictEqual(B.specialKind('Shabbat HaChodesh (on Rosh Chodesh)', 1, 0), 'hahodech');
    assert.strictEqual(B.specialKind('Shabbat Rosh Chodesh Chanukah', 30, 6), 'hanouca');
    assert.strictEqual(B.specialKind('Chanukah Day 8 (on Shabbat)', 2, 8), 'hanouca');
    assert.strictEqual(B.specialKind('Matot-Masei on Shabbat Rosh Chodesh', 1, 0), 'rh');
    assert.strictEqual(B.specialKind('', 30, 0), 'rh', 'Roch \'Hodech sans haftara particulière (Elul) : le maftir change quand même');
    assert.strictEqual(B.specialKind('Shabbat Machar Chodesh', 29, 0), null);
    assert.strictEqual(B.specialKind('Shabbat HaGadol', 12, 0), null);
    assert.strictEqual(B.specialKind('', 15, 0), null);
    assert.strictEqual(B.hanukkaDay(100, 95), 6);
    assert.strictEqual(B.hanukkaDay(94, 95), 0);
    assert.strictEqual(B.hanukkaDay(103, 95), 0);
});

test('le maftir : particulier (données des lectures spéciales) ou ordinaire (la huitième montée)', () => {
    assert.deepStrictEqual(B.maftir('chekalim', 0, special, aliyot, parashot, [21]), { kind: 'chekalim', r: [2, 30, 11, 30, 16] });
    assert.deepStrictEqual(B.maftir('rh', 0, special, aliyot, parashot, [21]).r, [4, 28, 9, 28, 15]);
    assert.deepStrictEqual(B.maftir('hanouca', 3, special, aliyot, parashot, [9]).r, [4, 7, 24, 7, 29]);
    assert.deepStrictEqual(B.maftir('hanouca', 8, special, aliyot, parashot, [10]).r, [4, 7, 54, 8, 4]);
    assert.deepStrictEqual(B.maftir(null, 0, special, aliyot, parashot, [21]), { kind: null, r: [2, 38, 18] }, 'Vayaqhel : le maftir commence en Exode 38:18');
    assert.deepStrictEqual(B.maftir(null, 0, special, aliyot, parashot, [21, 22]).r, [2, 40, 34], 'deux parachiot : le maftir de la seconde');
    assert.strictEqual(B.maftir(null, 0, special, aliyot, parashot, null), null);
    assert.strictEqual(B.refLabel([2, 30, 11, 30, 16]), 'Exode 30:11–16');
    assert.strictEqual(B.refLabel([4, 7, 54, 8, 4]), 'Nombres 7:54–8:4');
    assert.strictEqual(B.refLabel([2, 38, 18]), 'Exode 38:18');
    assert.deepStrictEqual(B.maftir(null, 0, special, aliyot, parashot, [45]).r, [5, 11, 22], 'Ékev : le maftir est toute la septième montée');
    // Chaque paracha a son maftir.
    parashot.parashot.forEach((p, k) => { if (k < 53) assert.ok(B.maftir(null, 0, special, aliyot, parashot, [k]), p.fr); });
});

test('le compte à rebours', () => {
    assert.deepStrictEqual(B.countdown(86), { days: 86, shabbatot: 12, past: false, today: false });
    assert.strictEqual(B.countdown(7).shabbatot, 0);
    assert.strictEqual(B.countdown(8).shabbatot, 1);
    assert.strictEqual(B.countdown(0).today, true);
    assert.strictEqual(B.countdown(-3).past, true);
});

test('des bar mitsvot réelles : Vayaqhel-Chékalim, Hanouka, Roch \'Hodech, une fête, hors du calendrier', () => {
    const a = plan({ year: 2014, month: 2, day: 22 });
    assert.deepStrictEqual([a.c.year, a.c.month, a.c.day], [2027, 3, 6]);
    assert.deepStrictEqual(a.idx, [21]);
    assert.strictEqual(a.kind, 'chekalim');
    assert.strictEqual(B.refLabel(a.maftir.r), 'Exode 30:11–16');
    assert.strictEqual(a.info.why, 'Chabbat Chékalim');
    assert.strictEqual(H.refsLabel(a.info.haftara.s), '2 Rois 11:17–12:17');

    // Tous les Chabbatot du calendrier des haftarot : un maftir pour chaque Chabbat qui a une paracha, et le bon pour les particuliers.
    let hanouca = 0, rh = 0;
    for (let y = 2025; y <= 2036; y++) {
        for (let d = new Date(y, 0, 1); d.getFullYear() === y; d.setDate(d.getDate() + 1)) {
            if (d.getDay() !== 6) continue;
            const fixed = CY.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate());
            const idx = PD.parashaOfShabbat(fixed, false);
            if (!idx) continue;
            const sh = HC.hebrewFromFixed(fixed);
            const hDay = B.hanukkaDay(fixed, CY.hebrewToFixed(sh.year, 'Kislev', 25));
            const info = H.sabbathInfo(idx, haftarot, d);
            if (!info || !info.haftara) continue;
            const raw = haftarot.sabbaths[info.key] ? haftarot.sabbaths[info.key].why : '';
            const kind = B.specialKind(raw, sh.day, hDay);
            const m = B.maftir(kind, hDay, special, aliyot, parashot, idx);
            assert.ok(m, info.key);
            if (kind === 'hanouca') { hanouca++; assert.strictEqual(m.r[0], 4, 'Hanouka : Nombres 7'); }
            if (kind === 'rh') { rh++; assert.deepStrictEqual(m.r, [4, 28, 9, 28, 15]); }
        }
    }
    assert.ok(hanouca >= 10 && rh >= 10, 'Hanouka ' + hanouca + ', Roch \'Hodech ' + rh);
});

test('l\'écran : la page des raccourcis, Mes dates, le Siddour et les textes', () => {
    const html = read('index.html');
    const ui = read('js', 'app', 'bar-mitsva.js');
    const sc = read('js', 'app', 'shortcuts.js');
    const dates = read('js', 'app', 'personal-dates.js');
    const fr = json('ui', 'fr.json');
    assert.match(html, /id="bm-sheet"/);
    assert.ok(html.indexOf('<script src="js/barMitsvaCore.js">') > 0 && html.indexOf('<script src="js/app/bar-mitsva.js">') > html.indexOf('<script src="js/app/shortcuts.js">'));
    assert.match(sc, /bmDrawBanner\(slot\)/);
    assert.match(sc, /bmAfterShortcutsInit\(back === true\)/);
    assert.match(read('js', 'app', 'tools.js'), /toolShortcutsInit\(true\)/);
    // Les deux entrées : le calculateur (un garçon) et un anniversaire enregistré avec son prénom.
    assert.match(dates, /if \(r\.sex === 'm'\)[\s\S]{0,300}bmStart\(\{ name: '', hebrew: r\.birth \}, 'screen-dates'\)/);
    assert.match(dates, /saved\.type === 'birthday' && saved\.sex === 'm'[\s\S]{0,600}bmStart\(rec, 'screen-dates'\)/);
    // Les cinq étapes mènent au Tikkoun, au Tanakh et au Siddour, et en reviennent.
    ['openTikkounAtParasha(first, BM_FROM)', 'openTikkounAtVerse(', 'tanakhOpenHaftaraFrom(', "openSiddurSections(['chabbat-ch-tora', 'chabbat-ch-haftara']", 'tanakhOpenParasha(first, 0, BM_FROM)'].forEach(s => assert.ok(ui.includes(s), s));
    assert.match(read('js', 'app', 'siddur.js'), /function openSiddurSections\(ids, title, trim, rayon, from\)/);
    ['mine', 'of', 'of_vowel', 'prepare', 'note', 'remove', 'calc_btn', 'form_btn', 'place_israel', 'place_diaspora', 'unknown', 'feast'].forEach(k => assert.ok(fr.barmitsva[k], k));
    // Le conseil reste affiché ; aucune note de relecture.
    assert.match(fr.barmitsva.note, /demandez à votre rabbin/);
    assert.doesNotMatch(JSON.stringify(fr.barmitsva), /relire|à vérifier/i);
});
