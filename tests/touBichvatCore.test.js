const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/touBichvatCore.js');
const CY = require('../js/calendarYearCore.js');
const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);

test('Tou Bichvat 5787 (samedi 23 janvier 2027) : la veille, le jour, rien autour', () => {
    assert.deepStrictEqual(T.state({ fixed: fx(2027, 1, 22), israel: false }), { phase: 'eve', fixed: fx(2027, 1, 23), year: 5787 });
    assert.strictEqual(T.state({ fixed: fx(2027, 1, 23), israel: false }).phase, 'day');
    assert.strictEqual(T.state({ fixed: fx(2027, 1, 21), israel: false }), null);
    assert.strictEqual(T.state({ fixed: fx(2027, 1, 24), israel: false }), null);
});

test('les sept espèces : dans l’ordre du verset, les coches de l’année', () => {
    assert.deepStrictEqual(T.SPECIES.map(s => s.id), ['ble', 'orge', 'vigne', 'figue', 'grenade', 'olive', 'datte']);
    const done = T.doneOf({ year: 5787, done: { olive: true, datte: true, kiwi: true } }, 5787);
    assert.deepStrictEqual(done, { olive: true, datte: true });
    assert.deepStrictEqual(T.progress(done).n, 2);
    assert.deepStrictEqual(T.doneOf({ year: 5786, done: { olive: true } }, 5787), {});
});
