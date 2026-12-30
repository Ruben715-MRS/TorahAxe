const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/hilloulotFavCore.js');

test('favoris : identifiants uniques, dix au plus, valeurs absurdes écartées', () => {
    assert.deepStrictEqual(F.normalize(['a', 'a', 'b', 3, null, '']), ['a', 'b']);
    assert.deepStrictEqual(F.normalize('pas une liste'), []);
    const many = Array.from({ length: 15 }, (_, i) => 'm' + i);
    assert.strictEqual(F.normalize(many).length, 10);
});

test('ajouter, retirer, et refuser un onzième maître', () => {
    assert.deepStrictEqual(F.toggle(['a'], 'b').list, ['a', 'b']);
    assert.deepStrictEqual(F.toggle(['a', 'b'], 'a').list, ['b']);
    const full = Array.from({ length: 10 }, (_, i) => 'm' + i);
    const r = F.toggle(full, 'x');
    assert.strictEqual(r.full, true);
    assert.strictEqual(r.list.length, 10);
    assert.strictEqual(r.list.indexOf('x'), -1);
});

// Un calendrier de test : le jour fixe 1000 est le 1er Tévet, et chaque jour suivant est le jour suivant.
const env = (now) => ({
    now: now,
    today: { y: 2026, m: 12, d: 30 },
    fixedToday: 1000,
    hebrewFromFixed: (f) => ({ day: f - 1000 + 1, month: 'Tevet' }),
    hilloulotFor: (entries, h) => entries.filter((e) => e.day === h.day && e.month === h.month),
});

test('rappel la veille de la hilloula, à 20 h', () => {
    const now = new Date(2026, 11, 30, 8, 0).getTime();
    const entries = [{ id: 'rambam', fr: 'Rambam', day: 5, month: 'Tevet' }];
    const items = F.plan(['rambam'], entries, env(now));
    assert.strictEqual(items.length, 1);
    // La hilloula tombe le 5 Tévet = jour d 4 : le rappel part le jour d 3 (3 janvier 2027 minus… ici 30 déc. + 3 jours) à 20 h.
    assert.strictEqual(items[0].at, new Date(2026, 11, 30 + 4 - 1, 20, 0).getTime());
    assert.strictEqual(items[0].id, 'rambam');
});

test('un rappel déjà passé n’est pas programmé, et un non-favori est ignoré', () => {
    const now = new Date(2026, 11, 30, 21, 0).getTime();   // après 20 h le 30 : la hilloula du 1er Tévet (veille = aujourd’hui 20 h) est passée
    const entries = [
        { id: 'a', fr: 'A', day: 1, month: 'Tevet' },
        { id: 'b', fr: 'B', day: 7, month: 'Tevet' },
    ];
    const items = F.plan(['a'], entries, env(now));
    assert.deepStrictEqual(items, []);
    assert.strictEqual(F.plan(['b'], entries, env(now)).length, 1);
});

test('sans favori ou sans liste : rien', () => {
    const now = new Date(2026, 11, 30, 8, 0).getTime();
    assert.deepStrictEqual(F.plan([], [{ id: 'a', day: 5, month: 'Tevet' }], env(now)), []);
    assert.deepStrictEqual(F.plan(['a'], null, env(now)), []);
});

test('plusieurs favoris : triés par date de rappel', () => {
    const now = new Date(2026, 11, 30, 8, 0).getTime();
    const entries = [
        { id: 'late', fr: 'Tard', day: 9, month: 'Tevet' },
        { id: 'early', fr: 'Tôt', day: 3, month: 'Tevet' },
    ];
    const items = F.plan(['late', 'early'], entries, env(now));
    assert.deepStrictEqual(items.map((x) => x.id), ['early', 'late']);
});
