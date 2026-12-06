const test = require('node:test');
const assert = require('node:assert');
const U = require('../js/updateCore.js');

test('compareVersions : numéros de longueurs différentes, comparaison numérique', () => {
    assert.strictEqual(U.compareVersions('2.1', '2.1.0'), 0);
    assert.strictEqual(U.compareVersions('2.1', '2.2'), -1);
    assert.strictEqual(U.compareVersions('2.10', '2.9'), 1);
    assert.strictEqual(U.compareVersions('3', '2.99.9'), 1);
    assert.strictEqual(U.compareVersions(null, '1'), -1);
});

test('storeVersion : lit la réponse iTunes, ignore le reste', () => {
    assert.strictEqual(U.storeVersion({ resultCount: 1, results: [{ version: '2.2' }] }), '2.2');
    assert.strictEqual(U.storeVersion({ resultCount: 0, results: [] }), null);
    assert.strictEqual(U.storeVersion(null), null);
    assert.strictEqual(U.storeVersion({ results: [{ version: '<b>2</b>' }] }), null);
});

test('shouldPrompt : seulement si l\'App Store est en avance, et pas pendant les 3 jours après « Plus tard »', () => {
    const now = Date.parse('2026-12-06T10:00:00Z'), DAY = 86400000;
    assert.strictEqual(U.shouldPrompt('2.1', '2.2', null, now), true);
    assert.strictEqual(U.shouldPrompt('2.1', '2.1', null, now), false);
    assert.strictEqual(U.shouldPrompt('2.2', '2.1', null, now), false);
    assert.strictEqual(U.shouldPrompt(null, '2.2', null, now), false);
    assert.strictEqual(U.shouldPrompt('2.1', '2.2', { version: '2.2', at: now - 2 * DAY }, now), false);
    assert.strictEqual(U.shouldPrompt('2.1', '2.2', { version: '2.2', at: now - 3 * DAY }, now), true);
    assert.strictEqual(U.shouldPrompt('2.1', '2.3', { version: '2.2', at: now - DAY }, now), true);   // version encore plus récente : on redemande
});

test('lien App Store', () => {
    assert.strictEqual(U.STORE_URL, 'https://apps.apple.com/fr/app/torahaxe/id6840771622');
});
