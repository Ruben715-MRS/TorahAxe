const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/savedTextsCore.js');

const D1 = '2026-12-01T10:00:00.000Z';
const D2 = '2026-12-02T10:00:00.000Z';
const D3 = '2026-12-03T10:00:00.000Z';

test('makeRef et parseRef : « livre:a:b », à partir de 1, et rien d\'abîmé ne passe', () => {
    assert.strictEqual(S.makeRef('genesis', 41, 54), 'genesis:41:54');
    assert.deepStrictEqual(S.parseRef('berakhot:2:3'), { book: 'berakhot', a: 2, b: 3 });
    assert.strictEqual(S.makeRef('genesis', 0, 1), null);
    assert.strictEqual(S.makeRef('genesis', 1.5, 1), null);
    assert.strictEqual(S.makeRef('gen esis', 1, 1), null);
    assert.strictEqual(S.makeRef('', 1, 1), null);
    ['', null, undefined, 'genesis', 'genesis:1', 'genesis:0:1', 'genesis:a:1', 'genesis:1:2:3', 42].forEach(x => assert.strictEqual(S.parseRef(x), null, String(x)));
});

test('add, has, remove, toggle : sans doublon, sans effet sur une référence ou une source inconnues', () => {
    let s = S.emptyStore();
    s = S.add(s, 'tanakh', 'genesis:41:54', D1);
    assert.ok(S.has(s, 'tanakh', 'genesis:41:54'));
    assert.strictEqual(S.add(s, 'tanakh', 'genesis:41:54', D2), s, 'déjà là : rien ne change');
    assert.strictEqual(S.add(s, 'inconnu', 'genesis:1:1', D1), s);
    assert.strictEqual(S.add(s, 'tanakh', 'abîmé', D1), s);
    assert.ok(!S.has(s, 'michna', 'genesis:41:54'), 'la source compte');
    s = S.toggle(s, 'michna', 'berakhot:1:1', D2);
    assert.strictEqual(s.items.length, 2);
    s = S.toggle(s, 'michna', 'berakhot:1:1', D3);
    assert.strictEqual(s.items.length, 1);
    s = S.remove(s, 'tanakh', 'genesis:41:54');
    assert.strictEqual(s.items.length, 0);
    assert.strictEqual(S.remove(s, 'tanakh', 'genesis:41:54'), s);
});

test('add ne modifie jamais le registre reçu', () => {
    const s = S.emptyStore();
    S.add(s, 'tanakh', 'genesis:1:1', D1);
    assert.strictEqual(s.items.length, 0);
});

test('setNote : nettoyée, bornée, effaçable ; sans effet sur un passage absent', () => {
    let s = S.add(S.emptyStore(), 'tanakh', 'genesis:1:1', D1);
    s = S.setNote(s, 'tanakh', 'genesis:1:1', '  À   relire\nle soir  ');
    assert.strictEqual(S.get(s, 'tanakh', 'genesis:1:1').note, 'À relire le soir');
    s = S.setNote(s, 'tanakh', 'genesis:1:1', 'x'.repeat(900));
    assert.strictEqual(S.get(s, 'tanakh', 'genesis:1:1').note.length, S.MAX_NOTE);
    s = S.setNote(s, 'tanakh', 'genesis:1:1', '');
    assert.strictEqual(S.get(s, 'tanakh', 'genesis:1:1').note, '');
    assert.strictEqual(S.setNote(s, 'tanakh', 'exodus:1:1', 'a'), s);
    assert.strictEqual(S.setNote(s, 'tanakh', 'genesis:1:1', 42).items[0].note, '');
});

test('list : du plus récent au plus ancien, filtrable par source ; à date égale, le dernier ajouté d\'abord', () => {
    let s = S.emptyStore();
    s = S.add(s, 'tanakh', 'genesis:1:1', D1);
    s = S.add(s, 'michna', 'berakhot:1:1', D3);
    s = S.add(s, 'talmud', 'berakhot:2:1', D2);
    s = S.add(s, 'tanakh', 'genesis:1:2', D2);
    assert.deepStrictEqual(S.list(s).map(x => x.ref), ['berakhot:1:1', 'genesis:1:2', 'berakhot:2:1', 'genesis:1:1']);
    assert.deepStrictEqual(S.list(s, 'tanakh').map(x => x.ref), ['genesis:1:2', 'genesis:1:1']);
    assert.deepStrictEqual(S.list(s, 'inconnu'), []);
    assert.deepStrictEqual(S.counts(s), { total: 4, tanakh: 2, michna: 1, talmud: 1 });
});

test('normalize : écarte l\'abîmé et les doublons, garde le reste ; un registre illisible devient vide', () => {
    const s = S.normalize({
        v: 1, items: [
            { source: 'tanakh', ref: 'genesis:1:1', date: D1, note: 'a' },
            { source: 'tanakh', ref: 'genesis:1:1', date: D2, note: 'doublon' },
            { source: 'inconnu', ref: 'genesis:1:2', date: D1 },
            { source: 'tanakh', ref: 'cassé' },
            null, 7, 'x',
            { source: 'michna', ref: 'berakhot:1:1', date: 'pas une date', note: 5 }
        ]
    });
    assert.deepStrictEqual(s.items, [
        { source: 'tanakh', ref: 'genesis:1:1', date: D1, note: 'a' },
        { source: 'michna', ref: 'berakhot:1:1', date: '', note: '' }
    ]);
    [null, undefined, 'x', 3, [], {}, { items: 'non' }].forEach(raw => assert.deepStrictEqual(S.normalize(raw), S.emptyStore()));
});

test('le registre est borné', () => {
    const items = [];
    for (let i = 1; i <= S.MAX_ITEMS + 50; i++) items.push({ source: 'tanakh', ref: 'genesis:1:' + i, date: D1 });
    const s = S.normalize({ items });
    assert.strictEqual(s.items.length, S.MAX_ITEMS);
    assert.strictEqual(S.add(s, 'tanakh', 'exodus:1:1', D1), s, 'plein : l\'ajout est refusé');
});

test('marque-pages : un seul par livre, remplacé, effaçable, par source', () => {
    let m = S.emptyMarks();
    m = S.setMark(m, 'tanakh', 'genesis', 41, 54, D1);
    assert.deepStrictEqual(S.getMark(m, 'tanakh', 'genesis'), { a: 41, b: 54, date: D1 });
    m = S.setMark(m, 'tanakh', 'genesis', 3, 7, D2);
    assert.deepStrictEqual(S.getMark(m, 'tanakh', 'genesis'), { a: 3, b: 7, date: D2 });
    m = S.setMark(m, 'michna', 'genesis', 1, 1, D2);
    assert.ok(S.getMark(m, 'michna', 'genesis'), 'même nom, autre source : autre marque-page');
    assert.strictEqual(Object.keys(m.marks).length, 2);
    assert.strictEqual(S.setMark(m, 'tanakh', 'genesis', 0, 1, D1), m);
    assert.strictEqual(S.setMark(m, 'inconnu', 'genesis', 1, 1, D1), m);
    const before = JSON.stringify(m);
    m = S.clearMark(m, 'tanakh', 'genesis');
    assert.strictEqual(S.getMark(m, 'tanakh', 'genesis'), null);
    assert.ok(S.getMark(m, 'michna', 'genesis'));
    assert.strictEqual(S.clearMark(m, 'tanakh', 'genesis'), m);
    assert.notStrictEqual(JSON.stringify(m), before);
});

test('normalizeMarks : écarte l\'abîmé', () => {
    const m = S.normalizeMarks({ marks: { 'tanakh|genesis': { a: 2, b: 3, date: D1 }, 'inconnu|x': { a: 1, b: 1 }, 'tanakh|exodus': { a: 0, b: 1 }, 'cassé': { a: 1, b: 1 }, 'talmud|berakhot': 'x' } });
    assert.deepStrictEqual(Object.keys(m.marks), ['tanakh|genesis']);
    [null, 'x', [], { marks: 3 }].forEach(raw => assert.deepStrictEqual(S.normalizeMarks(raw), S.emptyMarks()));
});

test('export puis import : tout revient, sur un appareil vide', () => {
    let s = S.add(S.emptyStore(), 'tanakh', 'genesis:41:54', D1);
    s = S.setNote(s, 'tanakh', 'genesis:41:54', 'la famine');
    s = S.add(s, 'talmud', 'berakhot:12:4', D2);
    const m = S.setMark(S.emptyMarks(), 'tanakh', 'genesis', 41, 54, D3);
    const out = S.importJson(S.exportJson(s, m), S.emptyStore(), S.emptyMarks());
    assert.strictEqual(out.added, 2);
    assert.strictEqual(out.skipped, 0);
    assert.deepStrictEqual(out.store, s);
    assert.deepStrictEqual(out.marks, m);
});

test('import : fusionne sans rien effacer, garde les notes déjà là et le marque-page le plus récent', () => {
    let have = S.add(S.emptyStore(), 'tanakh', 'genesis:1:1', D1);
    have = S.setNote(have, 'tanakh', 'genesis:1:1', 'ma note');
    const haveMarks = S.setMark(S.emptyMarks(), 'tanakh', 'genesis', 10, 1, D3);
    let other = S.add(S.add(S.emptyStore(), 'tanakh', 'genesis:1:1', D2), 'michna', 'berakhot:1:1', D2);
    other = S.setNote(other, 'tanakh', 'genesis:1:1', 'note du fichier');
    const otherMarks = S.setMark(S.setMark(S.emptyMarks(), 'tanakh', 'genesis', 2, 2, D1), 'michna', 'berakhot', 1, 1, D2);
    const out = S.importJson(S.exportJson(other, otherMarks), have, haveMarks);
    assert.strictEqual(out.added, 1);
    assert.strictEqual(out.skipped, 1);
    assert.strictEqual(out.store.items.length, 2);
    assert.strictEqual(S.get(out.store, 'tanakh', 'genesis:1:1').note, 'ma note');
    assert.deepStrictEqual(S.getMark(out.marks, 'tanakh', 'genesis'), { a: 10, b: 1, date: D3 }, 'le plus récent gagne');
    assert.deepStrictEqual(S.getMark(out.marks, 'michna', 'berakhot'), { a: 1, b: 1, date: D2 });
});

test('import : un fichier qui n\'est pas le nôtre est refusé, sans rien changer', () => {
    const s = S.add(S.emptyStore(), 'tanakh', 'genesis:1:1', D1);
    const m = S.emptyMarks();
    assert.strictEqual(S.importJson('', s, m).error, 'empty');
    assert.strictEqual(S.importJson('   ', s, m).error, 'empty');
    assert.strictEqual(S.importJson(null, s, m).error, 'empty');
    assert.strictEqual(S.importJson('pas du json', s, m).error, 'not-json');
    assert.strictEqual(S.importJson('{"kind":"autre","items":[]}', s, m).error, 'not-ours');
    assert.strictEqual(S.importJson('{"kind":"saved-texts"}', s, m).error, 'not-ours');
    assert.strictEqual(S.importJson('[]', s, m).error, 'not-ours');
    assert.strictEqual(S.importJson('x'.repeat(3 * 1024 * 1024), s, m).error, 'too-big');
});

test('import : les éléments abîmés d\'un fichier sont comptés comme ignorés, le reste est pris', () => {
    const file = JSON.stringify({ kind: 'saved-texts', v: 1, items: [{ source: 'tanakh', ref: 'genesis:2:2', date: D1 }, { source: 'x', ref: 'genesis:1:1' }, 'cassé', null], bookmarks: { 'tanakh|genesis': { a: 0, b: 0 } } });
    const out = S.importJson(file, S.emptyStore(), S.emptyMarks());
    assert.strictEqual(out.added, 1);
    assert.strictEqual(out.skipped, 3);
    assert.deepStrictEqual(out.marks, S.emptyMarks());
});
