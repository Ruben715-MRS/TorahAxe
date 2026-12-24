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

test('graphies voisines : un mot tapé fait chercher les autres écritures (jamais l\'inverse du sens)', () => {
    assert.ok(S.aliasesOf('hanukkah').includes('hanouka'));
    assert.ok(S.aliasesOf('chanukah').includes('hanouka'));
    assert.ok(S.aliasesOf('chan').includes('hanouka'));               // on tape encore : le début d'une graphie suffit
    assert.deepStrictEqual(S.aliasesOf('zzzz'), []);
    assert.deepStrictEqual(S.aliasesOf('ha'), []);                    // trop court : pas de début de mot
});

test('variants : la saisie d\'abord, puis un mot remplacé à la fois', () => {
    const v = S.variants('Yom Kipur');
    assert.strictEqual(v[0], 'Yom Kipur');
    assert.ok(v.includes('youm kipur') && v.includes('yom kippour'));
    assert.ok(!v.includes('youm kippour'));                           // pas de produit des graphies
    assert.deepStrictEqual(S.variants('  '), []);
    assert.deepStrictEqual(S.variants('zzzz'), ['zzzz']);
});

test('matchEntries trouve un outil par une autre graphie', () => {
    const E = { hanouka: { he: 'חנוכה', fr: 'Hanouka', desc: 'Les bougies', kw: '' }, kotel: { he: 'כותל', fr: 'Kotel', desc: '', kw: '' } };
    assert.deepStrictEqual(S.matchEntries(E, 'chanukah').map(e => e.id), ['hanouka']);
    assert.deepStrictEqual(S.matchEntries(E, 'hanukkah bougies').map(e => e.id), ['hanouka']);
    assert.deepStrictEqual(S.matchEntries(E, 'purim'), []);
});

test('highlight surligne aussi la graphie du texte qui correspond', () => {
    const p = S.highlight('Fête de Hanouka et Pourim', 'chanukah');
    assert.deepStrictEqual(p.filter(x => x.hit).map(x => x.text), ['Hanouka']);
});

test('searchAll : réunit les graphies sans doublon, la saisie d\'abord, puis classe par rang si les résultats en ont', () => {
    const base = { hanouka: [{ id: 'a', rank: 2 }], chanukah: [{ id: 'b', rank: 0 }, { id: 'a', rank: 2 }] };
    const out = S.searchAll('hanouka', q => base[q] || [], r => r.id);
    assert.deepStrictEqual(out.map(r => r.id), ['b', 'a']);
    const plain = S.searchAll('hanouka', q => base[q] ? base[q].map(r => ({ id: r.id })) : [], r => r.id);
    assert.deepStrictEqual(plain.map(r => r.id), ['a', 'b']);
});

test('normalize : le texte entier donne le même résultat que lettre par lettre, et « œ » vaut « oe »', () => {
    assert.strictEqual(S.normalize('Mauvais Œil'), 'mauvais oeil');
    assert.deepStrictEqual(S.highlight('Le mauvais œil', 'oeil').filter(x => x.hit).map(x => x.text), ['œil']);
});

test('matchTitles : tous les mots, au début d\'un mot du titre ; les mots qui se suivent d\'abord', () => {
    const list = ['La trêve et le pacte', 'Les rêves : un songe non interprété', 'L\'œil jaloux, puis un mauvais présage', 'Le mauvais œil et la descendance de Joseph', 'Un objet trouvé dans la rue']
        .map(title => ({ title, key: S.titleKey(title) }));
    const find = q => S.matchTitles(list, q).map(e => list.indexOf(e));
    assert.deepStrictEqual(find('rêve'), [1], 'pas « trêve »');
    assert.deepStrictEqual(find('mauvais oeil'), [3, 2]);
    assert.deepStrictEqual(find('objets trouvés'), [4], 'le pluriel trouve le singulier');
    assert.deepStrictEqual(find('le mauvais oeil'), [3, 2], 'les petits mots ne comptent pas');
    assert.deepStrictEqual(find('kotel'), []);
    assert.deepStrictEqual(find('  '), []);
});

test('matchTitles : un mot entier suffit à écarter les débuts de mot, qui ne servent que pendant la frappe', () => {
    const list = ['Le bon rêve et son réveil', 'Le réveil de David', 'Kamtza et Bar Kamtza'].map(title => ({ title, key: S.titleKey(title) }));
    const find = q => S.matchTitles(list, q).map(e => list.indexOf(e));
    assert.deepStrictEqual(find('reve'), [0]);
    assert.deepStrictEqual(find('réve'), [0]);
    assert.deepStrictEqual(find('révei'), [0, 1]);
    assert.deepStrictEqual(find('bar kamtsa'), [2]);
});
