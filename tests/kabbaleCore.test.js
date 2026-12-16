const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Data = require('../js/kabbaleData.js');
const C = require('../js/kabbaleCore.js');

const IDS = ['keter', 'hokhma', 'bina', 'daat', 'hessed', 'gevoura', 'tiferet', 'netsah', 'hod', 'yessod', 'malkhout'];

test('les séfirot : dix, plus Daat qui ne s’ajoute pas ; chaque séfira a son hébreu, son sens et sa place', () => {
    assert.deepStrictEqual(Data.SEFIROT.map(s => s.id), IDS);
    assert.strictEqual(C.counted().length, 10);
    assert.ok(!C.counted().some(s => s.id === 'daat'));
    Data.SEFIROT.forEach(s => {
        assert.ok(/[א-ת]/.test(s.he), s.id + ' : hébreu');
        assert.ok(s.fr && s.meaning && s.midda && s.text, s.id + ' : textes');
        assert.ok(['right', 'left', 'center'].includes(s.column), s.id + ' : colonne');
        assert.ok(['keter', 'mohin', 'midot', 'malkhout'].includes(s.group), s.id + ' : groupe');
        assert.ok(s.x > 0 && s.x < 300 && s.y > 0 && s.y < 400, s.id + ' : place sur l’arbre');
    });
    assert.strictEqual(C.sefiraById('tiferet').person, 'Yaakov');
    assert.strictEqual(C.sefiraById('nope'), null);
});

test('l’arbre : trois colonnes, 22 sentiers entre séfirot connues, aucune place en double', () => {
    assert.strictEqual(Data.PATHS.length, 22);
    Data.PATHS.forEach(p => p.forEach(id => assert.ok(C.sefiraById(id) && id !== 'daat', 'sentier ' + p.join('-'))));
    assert.deepStrictEqual(C.inColumn('right').map(s => s.id), ['hokhma', 'hessed', 'netsah']);
    assert.deepStrictEqual(C.inColumn('left').map(s => s.id), ['bina', 'gevoura', 'hod']);
    assert.deepStrictEqual(C.inColumn('center').map(s => s.id), ['keter', 'daat', 'tiferet', 'yessod', 'malkhout']);
    assert.deepStrictEqual(Data.COLUMNS.map(c => c.id), ['right', 'left', 'center']);
    const places = Data.SEFIROT.map(s => s.x + ',' + s.y);
    assert.strictEqual(new Set(places).size, places.length);
    assert.deepStrictEqual(C.neighbours('malkhout').sort(), ['hod', 'netsah', 'yessod']);
    assert.strictEqual(C.neighbours('tiferet').length, 8);
});

test('Omer : le premier soir est ’Hessed chébé’Hessed, le 49e Malkhout chébé-Malkhout', () => {
    const first = C.omerSefira(1);
    assert.strictEqual(first.weekSefira.id, 'hessed');
    assert.strictEqual(first.daySefira.id, 'hessed');
    const last = C.omerSefira(49);
    assert.strictEqual(last.weekSefira.id, 'malkhout');
    assert.strictEqual(last.daySefira.id, 'malkhout');
    const d10 = C.omerSefira(10);   // 2e semaine (Guévoura), 3e jour (Tiféret)
    assert.strictEqual(d10.week, 2);
    assert.strictEqual(d10.weekSefira.id, 'gevoura');
    assert.strictEqual(d10.daySefira.id, 'tiferet');
    assert.strictEqual(C.omerSefira(0), null);
    assert.strictEqual(C.omerSefira(50), null);
    assert.strictEqual(C.omerSefira(1.5), null);
    assert.deepStrictEqual(C.omerOrder().map(s => s.id), ['hessed', 'gevoura', 'tiferet', 'netsah', 'hod', 'yessod', 'malkhout']);
});

test('histoire et coutumes : niveaux valides, filtre par niveau', () => {
    Data.ERAS.forEach((e, i) => {
        assert.strictEqual(e.n, i + 1);
        assert.ok(Data.LEVELS.includes(e.level), e.id);
        assert.ok(e.he && e.fr && e.when && e.text, e.id);
    });
    Data.PRACTICES.forEach(p => { assert.ok(Data.LEVELS.includes(p.level), p.id); assert.ok(p.he && p.fr && p.text, p.id); });
    assert.strictEqual(C.erasByLevel().length, Data.ERAS.length);
    assert.strictEqual(C.erasByLevel('all').length, Data.ERAS.length);
    C.erasByLevel('opinion').forEach(e => assert.strictEqual(e.level, 'opinion'));
    assert.deepStrictEqual(C.practicesByLevel('inconnu'), []);
    assert.ok(C.practicesByLevel('consensus').length > 0);
    assert.strictEqual(C.eraById('ari').n, 8);
    assert.strictEqual(C.practiceById('omer').level, 'tradition');
});

test('tous les éléments portent un niveau valide, et les textes ne contiennent pas de notes de relecture', () => {
    const levelled = [].concat(Data.PARDES, Data.STUDY, Data.EIN_SOF, Data.COLUMNS, Data.ZOHAR.authorship, Data.ZOHAR.passages, Data.ZOHAR.use, Data.ARIZAL.ideas, [Data.ARIZAL.life]);
    levelled.forEach(x => assert.ok(Data.LEVELS.includes(x.level), x.id));
    // « À RELIRE PAR UN RAV » reste dans le commentaire d'en-tête du fichier, jamais dans une donnée affichée.
    assert.ok(!/relire|relu/i.test(JSON.stringify(Data)), 'une note de relecture est dans les données');
});

test('les identifiants des maîtres renvoient à la chaîne de transmission', () => {
    const T = require('../js/transmissionCore.js');
    const ids = [].concat(...Data.ERAS.map(e => e.people), ...Data.PRACTICES.map(p => p.people || []), [Data.ARIZAL.life.person]);
    assert.ok(ids.length >= 10);
    ids.forEach(id => assert.ok(T.byId(id), id + ' : absent de la chaîne de transmission'));
});

test('le Zohar : ses parties, ses passages, et les éléments « dans la Bibliothèque » existent dans le livre', () => {
    const S = require('../js/sefarimCore.js');
    const index = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'sefarim', 'index.json'), 'utf8'));
    const book = S.find(index, 'zohar');
    assert.ok(book, 'le Zohar est dans la Bibliothèque');
    ['Idra Rabba', 'Idra Zouta', 'Sifra Ditsniouta'].forEach(name => assert.ok(book.parts.some(p => p.fr === name), name));
    assert.ok(book.groups.some(g => /Ajouts/.test(g.fr)));
    assert.strictEqual(Data.ZOHAR.passages.length, 5);
    Data.ZOHAR.passages.forEach(p => assert.ok(/[א-ת]/.test(p.he) && /^Zohar [I]{1,3} \d+[ab]/.test(p.ref), p.id));
    assert.ok(Data.ZOHAR.parts.some(p => p.inApp) && Data.ZOHAR.parts.some(p => !p.inApp));
    assert.strictEqual(Data.ZOHAR.authorship.length, 3);
});

test('les quatre mondes et les cinq niveaux de l’âme, dans l’ordre', () => {
    assert.deepStrictEqual(Data.WORLDS.map(w => w.id), ['atsilout', 'beria', 'yetsira', 'assia']);
    assert.deepStrictEqual(Data.SOUL.map(w => w.id), ['nefesh', 'ruach', 'neshama', 'chaya', 'yechida']);
    Data.WORLDS.concat(Data.SOUL).forEach(w => assert.ok(/[א-ת]/.test(w.he) && w.text, w.id));
    assert.deepStrictEqual(Data.ARIZAL.ideas.map(i => i.n), [1, 2, 3, 4, 5]);
    assert.strictEqual(Data.PARDES.length, 4);
});
