// « Tous les Téhilim » (js/app/tehilim.js) et leur place en tête de la recherche (SearchCore.psalmQuery).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/searchCore.js');
const src = fs.readFileSync(path.join(__dirname, '../js/app/tehilim.js'), 'utf8');

test('recherche : dès les premières lettres de Téhilim ou Psaumes', () => {
    ['teh', 'Tehilim', 'Téhilim', 'tehillim', 'psa', 'Psaumes', 'psalms', 'תהילים', 'lire les psaumes'].forEach(q => assert.deepStrictEqual(S.psalmQuery(q), { n: 0 }, q));
    ['', 'te', 'ps', 'tefila', 'chabbat', '121'].forEach(q => assert.strictEqual(S.psalmQuery(q), null, q));
});

test('recherche : un psaume nommé par son numéro', () => {
    assert.deepStrictEqual(S.psalmQuery('psaume 121'), { n: 121 });
    assert.deepStrictEqual(S.psalmQuery('Tehilim 23'), { n: 23 });
    assert.deepStrictEqual(S.psalmQuery('psaume 151'), { n: 0 });
});

test('les cinq livres couvrent les 150 psaumes, sans trou ni doublon', () => {
    const books = JSON.parse(src.match(/const TEHILIM_BOOKS = (\[.*\]);/)[1]);
    const all = books.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
    assert.deepStrictEqual(all, Array.from({ length: 150 }, (_, i) => i + 1));
});

test('le numéro en lettres à côté du titre : géresh ou guershayim', () => {
    const from = src.indexOf('function tehilimHebrewNumber');
    const fn = src.slice(from, src.indexOf('\n}', from) + 2);
    const he = new Function('TorahCore', fn + 'return tehilimHebrewNumber;')(require('../js/torahCore.js'));
    assert.deepStrictEqual([1, 15, 23, 100, 119, 150].map(he), ['א׳', 'ט״ו', 'כ״ג', 'ק׳', 'קי״ט', 'ק״נ']);
});
