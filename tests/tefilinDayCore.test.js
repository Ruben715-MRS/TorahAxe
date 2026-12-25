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
    assert.equal(T.isTefilinDay(fixed(2026, 12, 24), false, 'no'), true);   // jeudi
    assert.equal(T.isTefilinDay(fixed(2026, 12, 26), false, 'no'), false);  // Chabbat
    assert.equal(T.isTefilinDay(hebrew('Nisan', 15), false, 'no'), false);  // Pessah
    assert.equal(T.isTefilinDay(hebrew('Nisan', 16), false, 'yes'), false);  // 2e jour, diaspora : Yom Tov
});

test('téfilines : à \'Hol haMoed, par défaut on ne les met pas', () => {
    const ch = hebrew('Nisan', 18);
    assert.equal(T.defaults().chol, 'no');
    assert.equal(T.normalize({ chol: 'auto' }).chol, 'no');
    assert.equal(T.isTefilinDay(ch, false, T.defaults().chol), false);
    assert.equal(T.isTefilinDay(ch, false, 'yes'), true);
    assert.equal(T.defaults().on, false);                            // le suivi est coupé tant qu'on ne l'active pas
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
    const view = h => T.view(on, paris, {}, at(h), false);
    assert.equal(view('05:00').phase, 'early');
    assert.equal(view('12:00').phase, 'open');
    assert.equal(view('22:00').phase, 'over');
    const end = view('12:00').end;                                   // à la chkia même, c'est fini
    assert.equal(T.view(on, paris, {}, end, false).phase, 'over');
    assert.equal(T.view(on, paris, {}, Date.parse('2026-12-26T12:00:00+01:00'), false), null);
    assert.equal(T.view(on, null, {}, at('12:00'), false).phase, 'unknown');
});

test('téfilines : rappel avant la chkia, sauf les jours cochés et le Chabbat', () => {
    const from = Date.parse('2026-12-24T08:00:00+01:00');
    const days = s => T.plan(s, paris, {}, from, 3, false).map(x => Z.civilDateOf(paris.tz, x.at).day);
    assert.deepEqual(days(on), [24, 25, 27]);                       // le 26 est Chabbat
    assert.deepEqual(days(T.toggle(on, '2026-12-24')), [25, 27]);
    assert.deepEqual(days({ on: false, before: 60 }), []);
    assert.deepEqual(days({ on: true, before: 0 }), []);
    const first = T.plan(on, paris, {}, from, 0, false)[0];
    assert.equal(first.time - first.at, 3600000);
});

test('téfilines : le choix \'Hol haMoed n\'existe que pour ashkénaze et \'Habad', () => {
    assert.equal(T.allowsChol('ashkenaze'), true);
    assert.equal(T.allowsChol('habad'), true);
    assert.equal(T.allowsChol('sefarade'), false);
    assert.equal(T.allowsChol(undefined), false);
});

test('téfilines : le séfarade ne met jamais à \'Hol haMoed, même si un choix « oui » était gardé', () => {
    const ch = hebrew('Nisan', 18);
    const raw = { on: true, before: 60, chol: 'yes', done: [] };
    assert.equal(T.forRite(raw, 'sefarade').chol, 'no');
    // 25 avril 2027 : 18 Nisan, 'Hol haMoed. Le séfarade n'a pas de téfilines ce jour-là ; l'ashkénaze, oui.
    const noon = Date.UTC(2027, 3, 25, 10);
    assert.equal(T.view(T.forRite(raw, 'sefarade'), paris, {}, noon, false), null);
    assert.notEqual(T.view(T.forRite(raw, 'ashkenaze'), paris, {}, noon, false), null);
    assert.equal(T.forRite(raw, 'ashkenaze').chol, 'yes');
    assert.equal(T.forRite(raw, 'habad').chol, 'yes');
    assert.equal(T.isTefilinDay(ch, false, T.forRite(raw, 'sefarade').chol), false);
    assert.equal(T.plan(T.forRite(raw, 'sefarade'), paris, {}, Date.UTC(2027, 3, 24, 6), 3, false).some(x => x.at >= Date.UTC(2027, 3, 25) && x.at < Date.UTC(2027, 3, 26)), false);
    assert.equal(T.plan(T.forRite(raw, 'ashkenaze'), paris, {}, Date.UTC(2027, 3, 24, 6), 3, false).some(x => x.at >= Date.UTC(2027, 3, 25) && x.at < Date.UTC(2027, 3, 26)), true);
});
