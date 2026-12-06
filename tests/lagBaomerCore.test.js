'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/lagBaomerCore.js');
const CY = require('../js/calendarYearCore.js');
const C = require('../js/hebrewCalendarCore.js');

test('Lag BaOmer 2027 : le 18 Iyar, la veille le 17', () => {
    const lag = CY.hebrewToFixed(5787, 'Iyar', 18);
    assert.strictEqual(L.state({ fixed: lag, israel: false }).phase, 'day');
    assert.strictEqual(L.state({ fixed: lag - 1, israel: true }).phase, 'eve');
    assert.strictEqual(L.state({ fixed: lag - 2, israel: false }), null);
    assert.strictEqual(L.state({ fixed: lag + 1, israel: false }), null);
});

test('Lag BaOmer ne tombe jamais un Chabbat ; le vendredi est signalé', () => {
    let fridays = 0;
    for (let y = 5780; y < 5800; y++) {
        const lag = CY.hebrewToFixed(y, 'Iyar', 18);
        assert.notStrictEqual(C.weekdayOf(lag), 6);
        const s = L.state({ fixed: lag, israel: false });
        assert.strictEqual(s.friday, C.weekdayOf(lag) === 5);
        if (s.friday) fridays++;
    }
    assert.ok(fridays > 0);
});
