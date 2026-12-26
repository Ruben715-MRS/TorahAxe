const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/scribeGameCore.js');

const S = K.SIZE;
const seeded = (n = 104729) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const rect = (x0, y0, w, h) => Array.from({ length: S * S }, (_, i) => i % S >= x0 && i % S < x0 + w && Math.floor(i / S) >= y0 && Math.floor(i / S) < y0 + h);
const join = (...masks) => masks[0].map((_, i) => masks.some(m => m[i]));
// Un « resh » : une barre en haut et un montant à droite.
const resh = join(rect(16, 16, 32, 8), rect(40, 16, 8, 36));
const trait = join(rect(16, 18, 32, 3), rect(43, 18, 3, 34));

test('scribe : un trait au milieu de la lettre est réussi', () => {
    const r = K.compare(resh, trait);
    assert.ok(r.passed && r.mark > 90, JSON.stringify(r));
});

test('scribe : rien, la moitié de la lettre ou un gribouillage sont refusés, avec la raison', () => {
    assert.strictEqual(K.compare(resh, new Array(S * S).fill(false)).fault, 'empty');
    assert.strictEqual(K.compare(resh, rect(16, 18, 32, 3)).fault, 'missing');
    assert.strictEqual(K.compare(resh, rect(0, 0, S, S)).fault, 'spill');
});

test('scribe : de mémoire, la place et la taille du dessin ne comptent pas', () => {
    const small = join(rect(2, 2, 16, 2), rect(16, 2, 2, 18));
    assert.ok(!K.compare(resh, small).passed);
    assert.ok(K.compare(resh, small, { fit: true }).passed);
});

test('scribe : huit lettres ; la moitié des points après un essai manqué ; une lettre passée est manquée', () => {
    const pool = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
    const g = K.createGame({ pool, rng: seeded() });
    assert.strictEqual(new Set(g.letters).size, K.ROUNDS);
    assert.deepStrictEqual(K.submit(g, { passed: true, mark: 90 }), ['good']);
    assert.deepStrictEqual(K.submit(g, { passed: true, mark: 90 }), []);
    K.next(g);
    assert.deepStrictEqual(K.submit(g, { passed: false, mark: 30 }), ['again']);
    K.submit(g, { passed: true, mark: 90 });
    K.next(g);
    while (!g.over) K.next(g);
    assert.deepStrictEqual([g.score, g.found, g.results.length], [135, 1, K.ROUNDS]);
});
