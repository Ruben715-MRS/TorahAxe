'use strict';
const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/rochHachanaCore.js');
const CY = require('../js/calendarYearCore.js');
const C = require('../js/hebrewCalendarCore.js');

test('Roch Hachana 5788 : la veille, deux jours', () => {
    const first = CY.hebrewToFixed(5788, 'Tishri', 1);
    const eve = R.state({ fixed: first - 1 });
    assert.deepStrictEqual([eve.phase, eve.year], ['eve', 5788]);
    assert.strictEqual(R.state({ fixed: first }).day, 1);
    assert.strictEqual(R.state({ fixed: first + 1 }).day, 2);
    assert.strictEqual(R.state({ fixed: first + 2 }), null);
    assert.strictEqual(R.state({ fixed: first - 2 }), null);
});

test('Jamais un dimanche, mercredi ou vendredi ; Chabbat et Érouv tavchilin', () => {
    let sh = 0, er = 0;
    for (let y = 5780; y < 5830; y++) {
        const first = CY.hebrewToFixed(y, 'Tishri', 1);
        assert.ok(![0, 3, 5].includes(C.weekdayOf(first)));
        const s = R.state({ fixed: first });
        assert.strictEqual(s.shabbatFirst, C.weekdayOf(first) === 6);
        assert.strictEqual(s.eruv, C.weekdayOf(first) === 4);
        if (s.shabbatFirst) sh++;
        if (s.eruv) er++;
    }
    assert.ok(sh > 0 && er > 0);
});

test('Les dix jours : du 3 au 9 Tichri, avec le Chabbat Chouva', () => {
    for (let y = 5785; y < 5800; y++) {
        const first = CY.hebrewToFixed(y, 'Tishri', 1);
        assert.strictEqual(R.tenDays({ fixed: first + 1 }), null);
        assert.strictEqual(R.tenDays({ fixed: first + 9 }), null);
        const d = R.tenDays({ fixed: first + 3 });
        assert.strictEqual(d.day, 4);
        assert.strictEqual(d.kippour, first + 9);
        assert.ok(d.chouva >= first + 2 && d.chouva <= first + 8);
        assert.strictEqual(C.weekdayOf(d.chouva), 6);
    }
});
