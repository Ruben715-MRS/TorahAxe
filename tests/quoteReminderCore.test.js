const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/quoteReminderCore.js');
const Q = require('../js/quoteOfDayCore.js');
const CY = require('../js/calendarYearCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const all = require('../data/citations.json').citations;

const NOW = new Date(2026, 10, 19, 10, 0).getTime();   // 19 novembre 2026, 10 h (heure de l'appareil)
const ON = times => ({ on: true, times });
const fixedOf = ms => { const d = new Date(ms); return CY.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate()); };

test('normalize : défauts sûrs, heures valides, sans doublon, triées, 3 au plus', () => {
    assert.deepStrictEqual(R.normalize(null), { on: false, times: ['08:30'] });
    assert.deepStrictEqual(R.normalize({ on: 'oui', times: ['25:00', 'x'] }), { on: false, times: ['08:30'] });
    assert.deepStrictEqual(R.normalize({ on: true, times: ['20:15', '08:00', '08:00', '12:00', '13:00'] }), { on: true, times: ['08:00', '12:00', '13:00'] });
});

test('plan : rien si le rappel est coupé ou sans citations', () => {
    assert.deepStrictEqual(R.plan({ on: false, times: ['08:30'] }, all, NOW), []);
    assert.deepStrictEqual(R.plan(ON(['08:30']), [], NOW), []);
    assert.deepStrictEqual(R.plan(ON(['08:30']), null, NOW), []);
    assert.deepStrictEqual(R.plan(ON(['08:30']), all, NaN), []);
});

test('plan : une heure par jour, sur 7 jours, la première citation est celle du jour', () => {
    const p = R.plan(ON(['20:00']), all, NOW);
    assert.strictEqual(p.length, 7);   // 20 h aujourd'hui est encore à venir
    p.forEach((x, i) => {
        const d = new Date(x.at);
        assert.strictEqual(d.getHours(), 20);
        assert.strictEqual(d.getMinutes(), 0);
        const fixed = fixedOf(x.at);
        assert.strictEqual(x.id, Q.pick(fixed, all, HC.hebrewFromFixed(fixed)).id);
        assert.ok(x.at > NOW);
        if (i) assert.ok(p[i - 1].at < x.at);
    });
});

test('plan : une heure déjà passée aujourd\'hui est sautée', () => {
    const p = R.plan(ON(['08:30']), all, NOW);
    assert.strictEqual(p.length, 6);
    assert.strictEqual(fixedOf(p[0].at), fixedOf(NOW) + 1);
});

test('plan : plusieurs heures → des citations différentes le même jour, 21 au plus', () => {
    const p = R.plan(ON(['08:00', '12:30', '20:00']), all, NOW);
    assert.ok(p.length <= R.MAX_PENDING && p.length >= 18);
    const today = p.filter(x => fixedOf(x.at) === fixedOf(NOW) + 1);
    assert.strictEqual(today.length, 3);
    assert.strictEqual(new Set(today.map(x => x.id)).size, 3);
    assert.deepStrictEqual(today.map(x => x.k), [0, 1, 2]);
    for (let i = 1; i < p.length; i++) assert.ok(p[i - 1].at <= p[i].at);
});

test('plan : le même jour redonne les mêmes citations (le rappel n\'est pas aléatoire d\'une ouverture à l\'autre)', () => {
    const a = R.plan(ON(['08:00', '20:00']), all, NOW).map(x => x.id);
    const b = R.plan(ON(['08:00', '20:00']), all, NOW + 3600000).map(x => x.id);
    assert.deepStrictEqual(a.slice(-6), b.slice(-6));
});

test('describe', () => {
    const d = R.describe({ fr: 'Une parole', auteur: 'Hillel' }, k => 'T:' + k);
    assert.deepStrictEqual(d, { title: 'T:quote.rem_title', body: '« Une parole » — Hillel' });
    assert.strictEqual(R.describe({ fr: 'A saying', auteur: 'Hillel' }, k => k, s => '“' + s + '”').body, '“A saying” — Hillel');
});
