'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/mishkanGameCore.js');
const M = require('../js/mishkanCore.js');

const rng = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

test('les étapes suivent l\'ordre d\'Exode 40:18-33', () => {
    const verses = G.STEPS.map(s => Number(/^Exode 40:(\d+)/.exec(s.ref)[1]));
    assert.deepStrictEqual(verses, [...verses].sort((a, b) => a - b));
    assert.deepStrictEqual(G.STEPS.map(s => s.id), ['sockets', 'planks', 'bars', 'pillars', 'tent', 'ark', 'parokhet', 'table', 'menorah', 'goldAltar', 'massakh', 'altar', 'laver', 'court']);
    G.STEPS.forEach(s => ['he', 'name', 'hint', 'text'].forEach(k => assert.ok(s[k], s.id + ' : ' + k)));
    G.STEPS.filter(s => s.spots).forEach(s => { assert.ok(s.ask && s.where, s.id); assert.strictEqual(s.spots[0].id, s.id); });
});

test('les places : table au nord, ménorah au sud, à 2 coudées et demie des parois ; autel d\'or au milieu, tiré vers l\'est (Rachi, Exode 26:35)', () => {
    const p = G.PLACES, tab = M.planItem('tabernacle');
    assert.strictEqual(p.table.z - p.table.d / 2 - tab.y, 2.5);
    assert.strictEqual(tab.y + tab.h - p.menorah.z, 2.5);
    assert.strictEqual(p.goldAltar.z, tab.y + tab.h / 2);
    assert.ok(p.goldAltar.x > p.table.x && p.goldAltar.x > p.menorah.x);
    ['table', 'menorah', 'goldAltar'].forEach(id => assert.ok(p[id].x > 30 && p[id].x < 40, id + ' : moitié intérieure du Saint'));
    assert.ok(p.ark.d > p.ark.w, 'l\'arche est en travers');
    assert.ok(p.laver.x > 50 && p.laver.x < p.altar.x && p.laver.z - p.laver.d / 2 > 30, 'la cuve : entre la Tente et l\'autel, vers le sud');
    assert.ok(p.ramp.z > p.altar.z, 'la rampe est au sud');
});

test('une partie sans faute, puis une partie avec des erreurs', () => {
    const g = G.createGame({ rng: rng() });
    G.STEPS.forEach(s => {
        assert.strictEqual(new Set(g.choices).size, 3);
        assert.ok(g.choices.includes(s.id));
        assert.strictEqual(G.choose(g, s.id), s.spots ? 'place' : 'built');
        if (s.spots) assert.strictEqual(G.place(g, s.id), 'built');
        assert.ok(G.next(g));
    });
    assert.strictEqual(g.phase, 'done');
    assert.strictEqual(G.found(g), G.STEPS.length);

    const h = G.createGame({ rng: rng() });
    assert.strictEqual(G.choose(h, h.choices.find(c => c !== 'sockets')), 'wrong');
    assert.strictEqual(h.choices.length, 2);
    assert.strictEqual(G.next(h), false);
    assert.strictEqual(G.choose(h, 'sockets'), 'built');
    assert.strictEqual(G.choose(h, 'sockets'), '');
    assert.strictEqual(G.found(h), 0);
});

test('la visite : on entre par la porte de l\'est, on s\'arrête à la parokhet, on ne traverse rien', () => {
    let p = { x: 110, z: 25 };
    p = G.walk(p, -30, 0);
    assert.ok(p.x < 81, 'la porte de la cour laisse passer');
    p = G.walk(p, -40, 0);
    assert.ok(p.x > 65, 'l\'autel arrête');
    p = G.walk({ x: 58, z: 25 }, -16, 0);
    assert.ok(Math.abs(p.x - 42) < 0.01, 'l\'entrée du Michkan laisse passer');
    p = G.walk({ x: 40, z: 25.9 }, 0, 0);
    p = G.walk({ x: 32.5, z: 25 }, -20, 0);
    assert.ok(p.veil && p.x > G.VEIL_X);
    p = G.walk({ x: 10, z: 25 }, 30, 0);
    assert.ok(p.x < 19, 'le mur de l\'ouest arrête');
    p = G.walk({ x: 90, z: 10 }, 40, 0);
    assert.ok(p.x < 100, 'les toiles de la cour arrêtent');
    // On peut contourner l'autel d'or pour voir la table et la ménorah.
    [[34, 25], [37, 26.6], [37, 23.4]].forEach(q => assert.ok(!G.blocked(q[0], q[1]), q.join()));
});

test('la visite : ce qu\'on lit en s\'approchant', () => {
    assert.strictEqual(G.near({ x: 35, z: 26 }), 'menorah');
    assert.strictEqual(G.near({ x: 35, z: 24.4 }), 'table');
    assert.strictEqual(G.near({ x: 68.5, z: 25 }), 'altar');
    assert.strictEqual(G.near({ x: 80, z: 45 }), null);
});

test('le Saint des saints : on ne franchit la parokhet qu\'en le demandant, et on ne touche jamais l\'arche', () => {
    assert.ok(G.atVeil(G.walk({ x: 40, z: 23.9 }, -20, 0)) || G.atVeil(G.walk({ x: 33, z: 25 }, -20, 0)));
    assert.ok(!G.atVeil({ x: 40, z: 25 }) && !G.atVeil({ x: 110, z: 25 }));
    const I = G.INNER, ark = G.PLACES.ark;
    let p = G.walkInner(I.enter, -20, 5);
    assert.ok(!p.out && p.x >= ark.x + ark.w / 2 + 2, 'l\'arche reste devant');
    assert.ok(p.x > I.pan.x, 'la pelle aussi');
    [I.z0, I.z1].forEach(z => assert.ok(Math.abs(z - ark.z) < ark.d / 2 + 0.17 - 0.6, 'entre les deux barres'));
    assert.ok(G.walkInner(I.enter, 5, 0).out, 'en reculant, on ressort');
    assert.ok(!G.blocked(I.out.x, I.out.z) && I.out.x > G.VEIL_X + 0.7);
});

test('la visite : on monte sur la rampe de l’autel jusqu’au bord du feu, et pas par le côté', () => {
    let p = { x: 62.5, z: 44 };
    assert.strictEqual(G.near(p), 'ramp');
    p = G.walk(p, 0, -40);
    assert.ok(p.z < 28.6 && p.z > 28);
    assert.ok(G.rampY(p.x, p.z) > 2.7);
    assert.strictEqual(G.near(p), 'ramp');
    p = G.walk(p, 0, 40);
    assert.ok(p.z > 45 && G.rampY(p.x, p.z) === 0);
    const side = G.walk({ x: 70, z: 34 }, -20, 0);
    assert.ok(side.x > 64.3 && G.rampY(side.x, side.z) === 0);
});
