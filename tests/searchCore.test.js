const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/searchCore.js');

test('normalize : sans accents ni majuscules, trait d\'union et apostrophe deviennent des espaces', () => {
    assert.strictEqual(S.normalize('Chéma Israël'), 'chema israel');
    assert.strictEqual(S.normalize("Roch 'Hodech-Tévet"), 'roch  hodech tevet');
    assert.deepStrictEqual(S.words("  Roch 'Hodech "), ['roch', 'hodech']);
    assert.deepStrictEqual(S.words(''), []);
});

const ENTRIES = {
    siddur: { he: 'סידור', fr: 'Siddour', desc: 'Chaharit, Minha, Arvit', kw: 'prière priere' },
    kotel: { he: 'כותל', fr: 'Kotel', desc: 'La boussole', kw: 'jérusalem' }
};
test('matchEntries : tous les mots doivent correspondre (nom, description, mots-clés, hébreu)', () => {
    assert.deepStrictEqual(S.matchEntries(ENTRIES, 'PRIERE').map(e => e.id), ['siddur']);
    assert.deepStrictEqual(S.matchEntries(ENTRIES, 'jerusalem boussole').map(e => e.id), ['kotel']);
    assert.deepStrictEqual(S.matchEntries(ENTRIES, 'כותל').map(e => e.id), ['kotel']);
    assert.deepStrictEqual(S.matchEntries(ENTRIES, 'kotel siddour'), []);
    assert.deepStrictEqual(S.matchEntries(ENTRIES, '  '), []);
});

test('highlight : surligne sans tenir compte des accents, et le texte reste intact', () => {
    const p = S.highlight('Fiançailles et mariage', 'FIANCAI mari');
    assert.strictEqual(p.map(x => x.text).join(''), 'Fiançailles et mariage');
    assert.deepStrictEqual(p.filter(x => x.hit).map(x => x.text), ['Fiançai', 'mari']);
    assert.deepStrictEqual(S.highlight('Hanouka', 'zzz'), [{ text: 'Hanouka', hit: false }]);
    assert.deepStrictEqual(S.highlight('Hanouka', ''), [{ text: 'Hanouka', hit: false }]);
});

test('highlight : une lettre accentuée écrite en deux signes ne décale rien', () => {
    const text = 'Chevá berakhot';                       // « é » décomposé
    const p = S.highlight(text, 'berakhot');
    assert.strictEqual(p.map(x => x.text).join(''), text);
    assert.deepStrictEqual(p.filter(x => x.hit).map(x => x.text), ['berakhot']);
});

test('groups : écarte les types vides et coupe chaque liste', () => {
    const g = S.groups([{ id: 'a', title: 'A', items: [1, 2, 3, 4] }, { id: 'b', title: 'B', items: [] }, { id: 'c', title: 'C', items: [9] }], 3);
    assert.deepStrictEqual(g.map(x => x.id), ['a', 'c']);
    assert.deepStrictEqual(g[0].items, [1, 2, 3]);
    assert.strictEqual(g[0].more, 1);
    assert.strictEqual(g[1].more, 0);
});
