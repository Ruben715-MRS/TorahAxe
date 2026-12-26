const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/arkGameCore.js');
const Art = require('../js/arkGameArt.js');
const fr = require('../ui/fr.json');

const seeded = (n = 104729) => () => (n = (n * 16807) % 2147483647) / 2147483647;

test('arche : chaque animal a son dessin, son nom et sa raison', () => {
    K.ANIMALS.forEach(a => {
        assert.ok(Art.svg(a.id).startsWith('<svg'), a.id);
        assert.ok(fr.arkgame['name_' + a.id], a.id);
        assert.ok(fr.arkgame['sign_' + a.sign], a.sign);
    });
});

test('arche : une centaine d\'animaux, purs et impurs, sans doublon', () => {
    assert.ok(K.ANIMALS.length >= 100);
    assert.strictEqual(new Set(K.ANIMALS.map(a => a.id)).size, K.ANIMALS.length);
    assert.ok(K.ANIMALS.filter(a => a.pure).length >= 30);
});

test('arche : douze animaux, autant de purs que d\'impurs', () => {
    const g = K.createGame({ rng: seeded() });
    assert.strictEqual(new Set(g.queue).size, 12);
    assert.strictEqual(g.queue.filter(id => K.animal(id).pure).length, 6);
});

test('arche : une erreur renvoie l\'animal à la fin, sans points ensuite', () => {
    const g = K.createGame({ rng: seeded() });
    const first = K.current(g);
    assert.deepStrictEqual(K.answer(g, !first.pure), ['wrong']);
    assert.strictEqual(g.queue[g.queue.length - 1], first.id);
    while (!g.over) K.answer(g, K.current(g).pure);
    assert.deepStrictEqual([g.aboard.length, g.found, g.score], [12, 11, 1100]);
});

test('arche : en difficile, trois erreurs terminent la partie', () => {
    const g = K.createGame({ rng: seeded(), level: 'hard' });
    for (let i = 0; i < 3; i++) K.answer(g, !K.current(g).pure);
    assert.deepStrictEqual([g.over, g.lives], [true, 0]);
});
