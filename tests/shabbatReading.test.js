'use strict';
// La lecture du Chabbat : matin (sept montées et maftir) et Minha (début de la paracha suivante).
const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/torahReadingCore.js');
const S = require('../js/siddurCore.js');
const CY = require('../js/calendarYearCore.js');
const extra = { shabbat: require('../data/torah/shabbat.json'), parashot: require('../data/torah/parashot.json'), special: require('../data/torah/special-readings.json') };
const weekday = require('../data/torah/weekday.json');
const at = (y, m, d) => CY.hebrewToFixed(y, m, d);
const ref = a => [a.book, a.c1, a.v1, a.c2, a.v2];

test('Vayé\'hi 5787 : sept montées, le maftir, puis Chémot à Minha', () => {
    const r = T.shabbatReading(at(5787, 'Tevet', 16), false);
    assert.strictEqual(r.kind, 'shabbat');
    const list = T.aliyot(r, weekday, extra);
    assert.strictEqual(list.length, 8);
    assert.deepStrictEqual(ref(list[0]), [1, 47, 28, 48, 9]);
    assert.deepStrictEqual(ref(list[7]), [1, 50, 23, 50, 26]);
    const m = T.minhaReading(at(5787, 'Tevet', 16), false);
    assert.strictEqual(m.parasha, 12);
    assert.deepStrictEqual(ref(T.aliyot(m, weekday, extra)[0]).slice(0, 3), [2, 1, 1]);
});

test('Chabbat particulier : maftir propre ; Chékalim un Roch \'Hodech : six montées puis Roch \'Hodech', () => {
    const base = { kind: 'shabbat', shabbat: true, parashot: [17] };
    assert.deepStrictEqual(ref(T.aliyot(Object.assign({ special: 'zakhor' }, base), weekday, extra)[7]), [5, 25, 17, 25, 19]);
    const list = T.aliyot(Object.assign({ special: 'chekalim', rc: true }, base), weekday, extra);
    assert.strictEqual(list.length, 8);
    assert.deepStrictEqual(ref(list[6]), [4, 28, 9, 28, 15]);
});

test('entre Haazinou et Sim\'hat Torah, Minha lit Vézot haBérakha', () => {
    const d = [3, 4, 5, 6, 7, 8, 9].map(n => at(5788, 'Tishri', n)).find(f => S.contextFor(f, false).weekday === 6);
    assert.strictEqual(T.minhaReading(d, false).parasha, 53);
});

test('Minha du Chabbat : la lecture de la Torah a sa propre partie', () => {
    assert.deepStrictEqual(S.splitMinhaTorah(['a', 'chabbat-mi-ouva-letsion']), ['a', 'chabbat-mi-ouva-letsion@0-5', 'chabbat-mi-ouva-letsion@5-']);
    const seg = require('../data/siddur/chabbat-mi-ouva-letsion.json').segments[5];
    assert.match(S.stripNiqqud(S.plain(S.parse(seg))), /קודם פתיחת ההיכל/);
});
