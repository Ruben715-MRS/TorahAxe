'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/chavouotCore.js');
const CY = require('../js/calendarYearCore.js');
const C = require('../js/hebrewCalendarCore.js');

test('Chavouot 2027 : veille, deux jours en diaspora, un en Israël', () => {
    const first = CY.hebrewToFixed(5787, 'Sivan', 6);
    assert.strictEqual(S.state({ fixed: first - 1, israel: false }).phase, 'eve');
    const d1 = S.state({ fixed: first, israel: false });
    assert.deepStrictEqual([d1.phase, d1.day, d1.total, d1.secondNight], ['day', 1, 2, true]);
    assert.strictEqual(S.state({ fixed: first + 1, israel: false }).day, 2);
    assert.strictEqual(S.state({ fixed: first + 1, israel: true }), null);
    assert.strictEqual(S.state({ fixed: first, israel: true }).secondNight, false);
    assert.strictEqual(S.state({ fixed: first - 2, israel: false }), null);
});

test('Érouv tavchilin quand la fête commence un vendredi ; jamais un mardi, jeudi ou Chabbat', () => {
    let eruv = 0;
    for (let y = 5780; y < 5820; y++) {
        const first = CY.hebrewToFixed(y, 'Sivan', 6);
        assert.ok(![2, 4, 6].includes(C.weekdayOf(first)));
        const s = S.state({ fixed: first, israel: false });
        assert.strictEqual(s.eruv, C.weekdayOf(first) === 5);
        assert.strictEqual(s.shabbatEve, C.weekdayOf(first) === 0);
        if (s.eruv) eruv++;
    }
    assert.ok(eruv > 0);
});
