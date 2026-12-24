const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/tefilinDayCore.js');
const CY = require('../js/calendarYearCore.js');
const Z = require('../js/zmanimCore.js');

const paris = Z.normalizePlace({ name: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' });
const fixed = (y, m, d) => CY.gregorianToFixed(y, m, d);
const hebrew = (month, day) => CY.hebrewToFixed(5787, month, day);
const on = { on: true, before: 60 };

test('téfilines : ni Chabbat ni Yom Tov ; les autres jours oui', () => {
    assert.equal(T.isTefilinDay(fixed(2026, 12, 24), false, 'auto', 'sefarade'), true);   // jeudi
    assert.equal(T.isTefilinDay(fixed(2026, 12, 26), false, 'auto', 'sefarade'), false);  // Chabbat
    assert.equal(T.isTefilinDay(hebrew('Nisan', 15), false, 'auto', 'sefarade'), false);  // Pessah
    assert.equal(T.isTefilinDay(hebrew('Nisan', 16), false, 'yes', 'ashkenaze'), false);  // 2e jour, diaspora : Yom Tov
});

test('téfilines : \'Hol haMoed selon le choix, sinon selon le rite et le pays', () => {
    const ch = hebrew('Nisan', 18);
    assert.equal(T.isTefilinDay(ch, false, 'auto', 'sefarade'), false);
    assert.equal(T.isTefilinDay(ch, false, 'auto', 'ashkenaze'), true);
    assert.equal(T.isTefilinDay(ch, true, 'auto', 'ashkenaze'), false);
    assert.equal(T.isTefilinDay(ch, false, 'no', 'ashkenaze'), false);
    assert.equal(T.isTefilinDay(ch, false, 'yes', 'sefarade'), true);
});

test('téfilines : cocher, décocher, compter le mois hébraïque et le total', () => {
    let s = T.toggle(on, '2026-12-24');
    s = T.toggle(s, '2026-12-23');
    s = T.toggle(s, '2026-10-20');                                  // un autre mois hébraïque
    assert.deepEqual(T.counts(s, { year: 2026, month: 12, day: 24 }), { month: 2, total: 3 });
    assert.deepEqual(T.toggle(s, '2026-12-24').done, ['2026-10-20', '2026-12-23']);
    assert.deepEqual(T.normalize({ done: ['x', '2026-12-24', '2026-12-24'], before: 7 }), Object.assign(T.defaults(), { done: ['2026-12-24'] }));
});

test('téfilines : la journée (avant l\'heure, à faire, après le coucher)', () => {
    const at = h => Date.parse('2026-12-24T' + h + ':00+01:00');
    const view = h => T.view(on, paris, {}, at(h), false, 'sefarade');
    assert.equal(view('05:00').phase, 'early');
    assert.equal(view('12:00').phase, 'open');
    assert.equal(view('22:00').phase, 'over');
    assert.equal(T.view(on, paris, {}, Date.parse('2026-12-26T12:00:00+01:00'), false, 'sefarade'), null);
    assert.equal(T.view(on, null, {}, at('12:00'), false, 'sefarade').phase, 'unknown');
});

test('téfilines : rappel avant la chkia, sauf les jours cochés et le Chabbat', () => {
    const from = Date.parse('2026-12-24T08:00:00+01:00');
    const days = s => T.plan(s, paris, {}, from, 3, false, 'sefarade').map(x => Z.civilDateOf(paris.tz, x.at).day);
    assert.deepEqual(days(on), [24, 25, 27]);                       // le 26 est Chabbat
    assert.deepEqual(days(T.toggle(on, '2026-12-24')), [25, 27]);
    assert.deepEqual(days({ on: false, before: 60 }), []);
    assert.deepEqual(days({ on: true, before: 0 }), []);
    const first = T.plan(on, paris, {}, from, 0, false, 'sefarade')[0];
    assert.equal(first.time - first.at, 3600000);
});
