'use strict';
const test = require('node:test');
const assert = require('node:assert');
const ClockCore = require('../js/clockCore.js');
const JERUSALEM = { name: 'Jérusalem', lat: 31.7683, lon: 35.2137, elevation: 754, tz: 'Asia/Jerusalem' };
const Z = require('../js/zmanimCore.js');
const H = require('../js/hebrewCalendarCore.js');
const S = require('../js/siddurCore.js');
const CY = require('../js/calendarYearCore.js');

function fakeStorage() {
    const m = {};
    return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, raw: m };
}
function fakeReal(start) {
    let t = start;
    const f = () => t;
    f.advance = ms => { t += ms; };
    return f;
}

test('sans simulation : l\'heure réelle', () => {
    const real = fakeReal(1000);
    const c = ClockCore.create({ real, storage: fakeStorage() });
    assert.strictEqual(c.isOn(), false);
    assert.strictEqual(c.now(), 1000);
    real.advance(500);
    assert.strictEqual(c.now(), 1500);
    assert.strictEqual(c.date().getTime(), 1500);
});

test('simulation : l\'heure est FIGÉE par défaut', () => {
    const real = fakeReal(1000);
    const c = ClockCore.create({ real, storage: fakeStorage() });
    assert.ok(c.start({ at: 5000000 }));
    assert.strictEqual(c.isOn(), true);
    assert.strictEqual(c.isRunning(), false);
    assert.strictEqual(c.now(), 5000000);
    real.advance(60000);
    assert.strictEqual(c.now(), 5000000);
    assert.strictEqual(c.realNow(), 61000);
});

test('simulation : l\'heure peut s\'écouler (option), puis se figer sans bouger l\'instant', () => {
    const real = fakeReal(1000);
    const c = ClockCore.create({ real, storage: fakeStorage() });
    c.start({ at: 5000000, running: true });
    real.advance(60000);
    assert.strictEqual(c.now(), 5060000);
    c.setRunning(false);
    real.advance(60000);
    assert.strictEqual(c.now(), 5060000);
    c.setRunning(true);
    real.advance(1000);
    assert.strictEqual(c.now(), 5061000);
});

test('shift avance ou recule l\'instant simulé ; stop revient au présent', () => {
    const real = fakeReal(1000);
    const c = ClockCore.create({ real, storage: fakeStorage() });
    c.start({ at: 5000000 });
    c.shift(3600000);
    assert.strictEqual(c.now(), 8600000);
    c.shift(-86400000);
    assert.strictEqual(c.now(), 8600000 - 86400000);
    c.stop();
    assert.strictEqual(c.isOn(), false);
    assert.strictEqual(c.now(), 1000);
    c.shift(5000);   // sans simulation : rien
    assert.strictEqual(c.now(), 1000);
});

test('start refuse un instant invalide', () => {
    const c = ClockCore.create({ real: fakeReal(1), storage: fakeStorage() });
    assert.strictEqual(c.start({ at: 'abc' }), false);
    assert.strictEqual(c.start(null), false);
    assert.strictEqual(c.isOn(), false);
});

test('la simulation survit à un rechargement (même stockage), y compris l\'heure qui s\'écoule', () => {
    const store = fakeStorage();
    const real = fakeReal(1000);
    const a = ClockCore.create({ real, storage: store });
    a.start({ at: 5000000, running: true, place: JERUSALEM });
    real.advance(30000);
    const b = ClockCore.create({ real, storage: store });   // « après rechargement »
    assert.strictEqual(b.isOn(), true);
    assert.strictEqual(b.now(), 5030000);
    assert.strictEqual(b.place().name, 'Jérusalem');
    b.stop();
    assert.strictEqual(ClockCore.create({ real, storage: store }).isOn(), false);
});

test('un stockage abîmé ou absent ne casse rien', () => {
    const bad = fakeStorage();
    bad.setItem(ClockCore.KEY, '{pas du json');
    assert.strictEqual(ClockCore.create({ real: fakeReal(7), storage: bad }).isOn(), false);
    bad.setItem(ClockCore.KEY, JSON.stringify({ base: 'x', anchor: 1 }));
    assert.strictEqual(ClockCore.create({ real: fakeReal(7), storage: bad }).isOn(), false);
    const throwing = { getItem() { throw new Error('non'); }, setItem() { throw new Error('non'); }, removeItem() { throw new Error('non'); } };
    const c = ClockCore.create({ real: fakeReal(7), storage: throwing });
    assert.ok(c.start({ at: 99 }));
    assert.strictEqual(c.now(), 99);
    const noStore = ClockCore.create({ real: fakeReal(7) });
    assert.ok(noStore.start({ at: 99 }));
    assert.strictEqual(noStore.now(), 99);
});

test('les abonnés sont prévenus à chaque changement', () => {
    const c = ClockCore.create({ real: fakeReal(1), storage: fakeStorage() });
    let n = 0;
    c.subscribe(() => { n++; });
    c.start({ at: 10 });
    c.shift(5);
    c.setRunning(true);
    c.stop();
    assert.strictEqual(n, 4);
});

test('lieu simulé : valide et Israël / diaspora déduit du lieu ; un lieu abîmé est refusé', () => {
    const jer = ClockCore.cleanPlace(JERUSALEM);
    assert.ok(jer);
    assert.strictEqual(Z.inIsrael(jer), true);
    assert.strictEqual(Z.inIsrael(ClockCore.cleanPlace({ name: 'Lyon', lat: 45.764, lon: 4.8357, elevation: 173, tz: 'Europe/Paris' })), false);
    assert.strictEqual(ClockCore.cleanPlace({ lat: 999, lon: 0, tz: 'Europe/Paris' }), null);
    assert.strictEqual(ClockCore.cleanPlace({ lat: 1, lon: 1, tz: 'Pas/UnFuseau' }), null);
    assert.strictEqual(ClockCore.cleanPlace(null), null);
});

test('date et heure du mur <-> instant, dans un fuseau', () => {
    // Dimanche 6 décembre 2026, 9h00 à Jérusalem (UTC+2 en hiver) = 07h00 UTC.
    const ms = ClockCore.wallToInstant('Asia/Jerusalem', { year: 2026, month: 12, day: 6, hour: 9, minute: 0 });
    assert.strictEqual(new Date(ms).toISOString(), '2026-12-06T07:00:00.000Z');
    assert.deepStrictEqual(ClockCore.instantToWall('Asia/Jerusalem', ms), { year: 2026, month: 12, day: 6, hour: 9, minute: 0 });
    // New York, heure d'été : 9h30 le 14 juillet 2026 = 13h30 UTC.
    const ny = ClockCore.wallToInstant('America/New_York', { year: 2026, month: 7, day: 14, hour: 9, minute: 30 });
    assert.strictEqual(new Date(ny).toISOString(), '2026-07-14T13:30:00.000Z');
    assert.deepStrictEqual(ClockCore.instantToWall('America/New_York', ny), { year: 2026, month: 7, day: 14, hour: 9, minute: 30 });
    // Fuseau de l'appareil.
    const dev = ClockCore.wallToInstant(null, { year: 2026, month: 12, day: 6, hour: 9, minute: 15 });
    assert.deepStrictEqual(ClockCore.instantToWall(null, dev), { year: 2026, month: 12, day: 6, hour: 9, minute: 15 });
});

test('cas de référence : dimanche 6 décembre 2026, 9h, Jérusalem = Hanouka (2e jour, 26 Kislev), matin', () => {
    const place = ClockCore.cleanPlace(JERUSALEM);
    const c = ClockCore.create({ real: fakeReal(0), storage: fakeStorage() });
    c.start({ at: ClockCore.wallToInstant(place.tz, { year: 2026, month: 12, day: 6, hour: 9, minute: 0 }), place });
    const d = Z.civilDateOf(place.tz, c.now());
    assert.deepStrictEqual(d, { year: 2026, month: 12, day: 6 });
    const fixed = CY.gregorianToFixed(d.year, d.month, d.day);
    const info = H.dayInfo(fixed, true);
    assert.ok(info.feasts.some(f => /han/i.test(f.id)), 'Hanouka attendue : ' + JSON.stringify(info.feasts.map(f => f.id)));
    // Le matin (9h) : on est après l'aube et avant Minha Guedola, donc Chaharit.
    const z = Z.zmanim(place, d.year, d.month, d.day, {});
    assert.ok(c.now() > Z.rounded(z, 'alot'));
    assert.ok(c.now() < Z.rounded(z, 'minchaGedola'));
    assert.ok(S.contextFor(fixed, true));
});
