const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/chovavimCore.js');
const Sedra = require('../js/sedraCore.js');
const H = require('../js/hebrewCalendarCore.js');

// L'état au jour civil donné, comme le calcule js/app/chovavim.js.
function at(y, m, d) {
    const fixed = H.fixedOfGregorian(y, m, d);
    const indices = Sedra.parashaOfDate({ year: y, month: m, day: d }, false);
    return C.state({ parasha: indices && indices[0], leap: H.hebrewFromFixed(fixed).leap, fixed: fixed, weekday: new Date(y, m - 1, d).getDay() });
}

test('5787, année embolismique : du dimanche de Chemot au Chabbat de Tetsavé', () => {
    assert.strictEqual(at(2026, 12, 26), null);
    assert.strictEqual(at(2026, 12, 27).parasha, 12);
    assert.strictEqual(at(2027, 1, 1).end, H.fixedOfGregorian(2027, 2, 20));
    assert.strictEqual(at(2027, 2, 20).parasha, 19);
    assert.strictEqual(at(2027, 2, 21), null);
});

test('5788, année simple : la période s’arrête à Michpatim', () => {
    const s = at(2028, 1, 20);
    assert.strictEqual(s.last, 17);
    assert.strictEqual(H.hebrewFromFixed(s.end).leap, false);
    const after = new Date(2028, 0, 20);
    after.setDate(after.getDate() + (s.end - H.fixedOfGregorian(2028, 1, 20)) + 1);
    assert.strictEqual(at(after.getFullYear(), after.getMonth() + 1, after.getDate()), null);
});
