const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/hebrewCalendarCore.js');
const Y = require('../js/calendarYearCore.js');
const T = require('../js/threeWeeksCore.js');

test('Trois Semaines 5786 : bornes, sous-périodes et Neuf Jours', () => {
    const start = Y.hebrewToFixed(5786, 'Tamuz', 17), av1 = Y.hebrewToFixed(5786, 'Av', 1), av9 = Y.hebrewToFixed(5786, 'Av', 9);
    assert.strictEqual(T.state({ fixed: start }), null);
    assert.strictEqual(T.state({ fixed: av9 + 1 }), null);
    const a = T.state({ fixed: start + 1 });
    assert.strictEqual(a.day, 1);
    assert.strictEqual(a.phase, 'p1');
    assert.strictEqual(a.nine, false);
    const b = T.state({ fixed: av1 });
    assert.strictEqual(b.day, 13);
    assert.strictEqual(b.nine, true);
    assert.notStrictEqual(b.phase, 'p1');
    assert.strictEqual(T.state({ fixed: av9 }).day, 21);
    assert.strictEqual(T.state({ fixed: av9 }).phase, 'p3');
});

test('Les trois haftarot de remontrance, dans l\'ordre', () => {
    for (const year of [5785, 5786, 5787, 5788]) {
        const start = Y.hebrewToFixed(year, 'Tamuz', 17), av9 = Y.hebrewToFixed(year, 'Av', 9);
        const seen = [];
        for (let f = start + 1; f <= av9; f++) if (C.weekdayOf(f) === 6) seen.push(T.state({ fixed: f }).haftara);
        assert.deepStrictEqual(seen, ['divre', 'chimou', 'hazon'], 'année ' + year);
    }
});

test('9 Av un Chabbat : le jeûne est reporté au dimanche', () => {
    let year = 5780;
    while (C.weekdayOf(Y.hebrewToFixed(year, 'Av', 9)) !== 6) year++;
    const av9 = Y.hebrewToFixed(year, 'Av', 9);
    const s = T.state({ fixed: av9 });
    assert.strictEqual(s.fast, av9 + 1);
    assert.strictEqual(s.haftara, 'hazon');
});
