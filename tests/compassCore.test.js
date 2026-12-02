const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/compassCore');

test('Paris : cap et distance vers le Kotel', () => {
    const result = C.toKotel(48.8566, 2.3522, 'great');
    assert.ok(Math.abs(result.bearing - 112.4963) < 0.001);
    assert.ok(Math.abs(result.distanceKm - 3332.5331) < 0.01);
    assert.equal(result.here, false);
    assert.equal(C.toKotel(C.KOTEL.lat, C.KOTEL.lon).bearing, null);
});

test('les deux méthodes conservent la même distance mais des caps distincts à New York', () => {
    const a = C.toKotel(40.7128, -74.006, 'great');
    const b = C.toKotel(40.7128, -74.006, 'rhumb');
    assert.equal(a.distanceKm, b.distanceKm);
    assert.ok(Math.abs(C.signed(a.bearing - b.bearing)) > 30);
});

test('angles : tourner et lisser par le chemin court à la traversée du nord', () => {
    assert.equal(C.turnBy(1, 359), 2);
    assert.equal(C.turnBy(359, 1), -2);
    assert.equal(C.smooth(359, 1, 0.25), 359.5);
    assert.equal(C.trueHeading(358, 4), 2);
});

test('iPhone : le cap est magnétique, corrigible et suit le paysage', () => {
    assert.deepEqual(C.deviceHeading({ webkitCompassHeading: 358 }, 90), { degrees: 88, magnetic: true });
    assert.equal(C.deviceHeading({ webkitCompassHeading: -1 }, 0), null);
    assert.equal(C.deviceHeading({ webkitCompassHeading: 12, webkitCompassAccuracy: -1 }, 0), null);
});

test('Android : accepte uniquement les orientations absolues, sans double correction magnétique', () => {
    assert.deepEqual(C.deviceHeading({ type: 'deviceorientationabsolute', alpha: 248 }, 0), { degrees: 112, magnetic: false });
    assert.deepEqual(C.deviceHeading({ absolute: true, alpha: 248 }, 90), { degrees: 202, magnetic: false });
    assert.equal(C.deviceHeading({ type: 'deviceorientation', absolute: false, alpha: 248 }, 0), null);
    assert.equal(C.deviceHeading({ absolute: true, alpha: NaN }, 0), null);
    assert.equal(C.deviceHeading({ webkitCompassHeading: Infinity }, 0), null);
});
