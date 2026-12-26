// Unités américaines (js/usUnitsCore.js) : les textes anglais métriques, convertis.
const test = require('node:test'), assert = require('node:assert');
const U = require('../js/usUnitsCore.js');

test('longueurs, intervalles et dimensions', () => {
    assert.strictEqual(U.toUS('less than 22 cm'), 'less than 8.7 in');
    assert.strictEqual(U.toUS('At least 70 × 70 cm inside'), 'At least 27.6 × 27.6 in inside');
    assert.strictEqual(U.toUS('between 1 m and 9 m'), 'between 3.3 ft and 29.5 ft');
    assert.strictEqual(U.toUS('about 3.84 km to 4.6 km'), 'about 2.4 mi to 2.9 mi');
    assert.strictEqual(U.toUS('8 to 10 cm'), '3.1 to 3.9 in');
});

test('poids et volumes', () => {
    assert.strictEqual(U.toUS('A kezayit (about 30 g)'), 'A kezayit (about 1 oz)');
    assert.strictEqual(U.toUS('flour of 1560 g, then 2250 g'), 'flour of 3.44 lb, then 4.96 lb');
    assert.strictEqual(U.toUS('a revi’it (86 ml)'), 'a revi’it (2.9 fl oz)');
    assert.strictEqual(U.toUS('about thirty grams'), 'about 1 oz');
});

test('ce qui n’est pas une mesure ne change pas ; les clés et les blocs américains non plus', () => {
    ['5jjp4g', '1cnbj0m', 'about 7.5 minutes', 'Arabic meter', 'the 9 kabin', '{km} km'].forEach(s => assert.strictEqual(U.toUS(s), s));
    const pack = { a: { '8 cm': '8 cm' }, us: { b: '48 cm' } };
    U.deep(pack, ['us']);
    assert.deepStrictEqual(pack, { a: { '8 cm': '3.1 in' }, us: { b: '48 cm' } });
});
