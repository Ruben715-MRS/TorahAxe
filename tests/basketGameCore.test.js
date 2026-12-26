const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/basketGameCore.js');

const seeded = (n = 1) => () => (n = (n * 16807) % 2147483647) / 2147483647;

test('paniers : quinze aliments différents, tous les paniers du niveau servis à parts égales', () => {
    Object.keys(K.LEVELS).forEach(level => {
        for (let n = 1; n < 30; n++) {
            const g = K.createGame({ level, rng: seeded(n) });
            assert.strictEqual(g.total, K.ROUNDS);
            assert.strictEqual(new Set(g.queue.map(f => f.id)).size, K.ROUNDS);
            const count = {};
            g.queue.forEach(f => { count[f.b] = (count[f.b] || 0) + 1; });
            assert.deepStrictEqual(Object.keys(count).sort(), K.LEVELS[level].baskets.slice().sort());
            const values = Object.values(count);
            assert.ok(Math.max(...values) - Math.min(...values) <= 1, level + ' ' + JSON.stringify(count));
        }
    });
});

test('paniers : tout ranger gagne la partie, cent points par aliment', () => {
    const g = K.createGame({ level: 'all', rng: seeded(3) });
    let events = [];
    while (!g.over) events = K.drop(g, K.current(g).b);
    assert.ok(events.includes('won'));
    assert.strictEqual(g.score, K.ROUNDS * K.POINTS);
    assert.strictEqual(g.found, g.total);
});

test('paniers : un aliment mal rangé revient, sans points la deuxième fois', () => {
    const g = K.createGame({ level: 'easy', rng: seeded(5) });
    const food = K.current(g);
    assert.deepStrictEqual(K.drop(g, 'hamotsi'), ['bad']);
    assert.strictEqual(g.lives, null);
    assert.strictEqual(g.queue[2], food);
    while (!g.over) K.drop(g, K.current(g).b);
    assert.ok(g.won);
    assert.strictEqual(g.placed, g.total);
    assert.strictEqual(g.found, g.total - 1);
});

test('paniers : trois erreurs ou aliments arrivés en bas finissent la partie à six paniers', () => {
    const g = K.createGame({ level: 'all', rng: seeded(7) });
    K.drop(g, null);
    K.drop(g, null);
    assert.ok(K.drop(g, null).includes('over'));
    assert.ok(g.over && !g.won);
    assert.deepStrictEqual(K.drop(g, 'haets'), []);
});

test('paniers : rien ne descend en petit ; la descente accélère sans passer sous le minimum', () => {
    assert.strictEqual(K.fallMs(K.createGame({ level: 'easy' })), 0);
    const g = K.createGame({ level: 'all' });
    const start = K.fallMs(g);
    g.placed = 5;
    assert.ok(K.fallMs(g) < start);
    g.placed = 999;
    assert.ok(K.fallMs(g) >= 4000);
});
