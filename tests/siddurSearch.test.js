// La recherche d'une prière par son nom, dans l'index du siddour.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const S = require('../js/siddurCore.js');
const SC = require('../js/searchCore.js');

const INDEX = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/index.json', 'utf8'));
const ids = (q) => S.searchSections(INDEX.groups, q).map(h => h.id);

test('searchKey : sans accents, sans majuscules, sans voyelles hébraïques', () => {
    assert.strictEqual(S.searchKey('  Fiançailles  Et-Mariage '), 'fiancailles et mariage');
    assert.strictEqual(S.searchKey('שְׁמַע'), 'שמע');
    assert.strictEqual(S.searchKey('Tefilat haDérékh (la prière)'), 'tefilat hadérékh la prière'.normalize('NFD').replace(/[̀-ͯ]/g, ''));
});

test('une requête vide ne renvoie rien', () => {
    assert.deepStrictEqual(S.searchSections(INDEX.groups, ''), []);
    assert.deepStrictEqual(S.searchSections(INDEX.groups, '  ?! '), []);
});

test('on trouve une prière par son nom français, sans accents ni majuscules', () => {
    assert.ok(ids('fiancailles').includes('fiancailles'));
    assert.ok(ids('CHEVA').includes('cheva-berakhot'));
    assert.ok(ids('mezouza').includes('mezouza'));
});

test('on la trouve aussi par son nom hébreu, avec ou sans voyelles', () => {
    assert.ok(ids('ארוסין').includes('fiancailles'));
    assert.ok(ids('מזוזה').includes('mezouza'));
});

test('tous les mots doivent correspondre, dans n\'importe quel ordre', () => {
    assert.ok(ids('mariage fiancailles').includes('fiancailles'));
    assert.deepStrictEqual(ids('fiancailles zzzzz'), []);
    assert.deepStrictEqual(ids('xqzxqz'), []);
});

test('le titre qui commence par la requête passe avant les correspondances par le nom du groupe', () => {
    const hits = S.searchSections(INDEX.groups, 'brit');
    assert.ok(hits.length > 0);
    assert.strictEqual(hits[0].rank, Math.min.apply(null, hits.map(h => h.rank)));
    assert.ok(hits.every((h, i) => i === 0 || hits[i - 1].rank <= h.rank));
});

test('la limite coupe la liste', () => {
    assert.ok(S.searchSections(INDEX.groups, 'a').length > 3);
    assert.strictEqual(S.searchSections(INDEX.groups, 'a', 3).length, 3);
});

test('avec les graphies voisines, « Chanukah » et « Hanukkah » trouvent les prières de Hanouka', () => {
    const find = (q) => SC.searchAll(q, x => S.searchSections(INDEX.groups, x), h => h.id).map(h => h.id);
    const ref = find('hanouka');
    assert.ok(ref.length > 0);
    assert.deepStrictEqual(find('chanukah').filter(id => ref.includes(id)).sort(), ref.slice().sort());
    assert.ok(find('Hanukkah').includes(ref[0]));
});
