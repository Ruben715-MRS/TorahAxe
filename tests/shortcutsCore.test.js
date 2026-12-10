// Mes raccourcis : la liste enregistrée, l'ajout, le retrait et l'ordre (js/shortcutsCore.js).
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/shortcutsCore.js');

const known = id => ['torahReader', 'tanakh', 'dailygame', 'hebrewCalendar'].includes(id);

test('lecture : liste absente, abîmée ou d\'un autre type -> vide', () => {
    assert.deepStrictEqual(S.parse(null, known), []);
    assert.deepStrictEqual(S.parse('{oups', known), []);
    assert.deepStrictEqual(S.parse('{"a":1}', known), []);
    assert.deepStrictEqual(S.parse('"tanakh"', known), []);
});

test('lecture : rubriques inconnues, doublons et valeurs étranges ignorés, ordre gardé', () => {
    assert.deepStrictEqual(S.parse(JSON.stringify(['tanakh', 'disparu', 3, '', 'tanakh', 'torahReader']), known), ['tanakh', 'torahReader']);
});

test('au plus MAX raccourcis', () => {
    const many = Array.from({ length: S.MAX + 5 }, (_, i) => 'r' + i);
    assert.strictEqual(S.normalize(many).length, S.MAX);
    const full = S.toggle(S.normalize(many), 'nouveau');
    assert.strictEqual(full.full, true);
    assert.strictEqual(full.list.length, S.MAX);
    assert.ok(!full.list.includes('nouveau'));
});

test('ajouter à la fin, puis retirer', () => {
    const a = S.toggle(['tanakh'], 'torahReader');
    assert.deepStrictEqual(a, { list: ['tanakh', 'torahReader'], added: true, full: false });
    const b = S.toggle(a.list, 'tanakh');
    assert.deepStrictEqual(b, { list: ['torahReader'], added: false, full: false });
    assert.ok(S.has(b.list, 'torahReader') && !S.has(b.list, 'tanakh'));
});

test('déplacer d\'un rang, sans sortir des bords', () => {
    const l = ['a', 'b', 'c'];
    assert.deepStrictEqual(S.move(l, 'b', -1), ['b', 'a', 'c']);
    assert.deepStrictEqual(S.move(l, 'b', 1), ['a', 'c', 'b']);
    assert.deepStrictEqual(S.move(l, 'a', -1), l);
    assert.deepStrictEqual(S.move(l, 'c', 1), l);
    assert.deepStrictEqual(S.move(l, 'z', 1), l);
    assert.deepStrictEqual(l, ['a', 'b', 'c']);   // la liste d'origine n'est pas modifiée
});
