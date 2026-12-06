const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/pourimCore.js');
const CY = require('../js/calendarYearCore.js');
const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);

test('Pourim 5787 (23 mars 2027) : la veille, le jour, rien après', () => {
    assert.deepStrictEqual(P.state({ fixed: fx(2027, 3, 22), israel: false }), { phase: 'eve', fixed: fx(2027, 3, 23), year: 5787 });
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 23), israel: false }).phase, 'day');
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 24), israel: false }), null);
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 20), israel: false }), null);
});

test('Pourim 5788 (dimanche 12 mars 2028) : la veille est le Chabbat, le jeûne d’Esther avancé au jeudi', () => {
    assert.strictEqual(P.state({ fixed: fx(2028, 3, 11), israel: false }).phase, 'eve');
    assert.strictEqual(P.state({ fixed: fx(2028, 3, 9), israel: false }), null);
});

test('les coches : seulement celles de l’année, et la progression', () => {
    const saved = { year: 5787, done: { meguila_soir: true, michloah: true, inconnu: true } };
    assert.deepStrictEqual(P.doneOf(saved, 5787), { meguila_soir: true, michloah: true });
    assert.deepStrictEqual(P.doneOf(saved, 5788), {});
    assert.deepStrictEqual(P.progress(P.doneOf(saved, 5787)), { n: 2, total: 5, ratio: 0.4 });
});
