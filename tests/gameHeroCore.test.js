const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/gameHeroCore.js');
const M = require('../js/mishkanGameCore.js');
const A = require('../js/aliyaGameCore.js');

test('Le personnage se tourne vers là où il va et s’arrête de marcher', () => {
    const b = H.body(0);
    for (let k = 0; k < 60; k++) H.step(b, 0.2, 0, 0.02, k * 0.02);
    assert.ok(Math.abs(b.yaw - Math.PI / 2) < 0.01, 'tourné vers l’est');
    assert.ok(b.legs > 0.15 && b.phase > 5);
    for (let k = 0; k < 60; k++) H.step(b, 0, 0, 0.02, 9);
    assert.ok(b.legs < 0.01);
});

test('La caméra recule jusqu’au premier mur, et reste au-dessus du sol', () => {
    const flat = () => 0;
    assert.ok(H.room([0, 3.4, 0], [0, 0, -1], 8, () => true, flat) > 7.9);
    assert.ok(H.room([0, 3.4, 0], [0, 0, -1], 8, (x, z) => z < 4, flat) < 4);
    const up = H.room([0, 3.4, 0], [0, 0.6, -0.8], 8, () => true, flat);
    assert.ok(up > 3 && 3.4 - up * 0.6 >= 0.8);
    const b = H.body(0);
    assert.strictEqual(H.follow(b, 8, 0.02), 8, 'placée d’un coup en arrivant');
    assert.ok(H.follow(b, 2, 0.02) > 2 && b.dist < 8);
});

test('Michkan : la caméra ne passe ni les rideaux de la cour ni les tentes', () => {
    assert.ok(M.clear({ x: 114, z: 25 }, 122, 25));
    assert.ok(!M.clear({ x: 97, z: 25 }, 104, 25), 'dans la cour, elle y reste');
    assert.ok(!M.clear({ x: 54, z: 25 }, 45, 25), 'pas dans la Tente quand on est dehors');
    const holy = { x: 40, z: 27 };
    assert.ok(M.clear(holy, 48, 27) && !M.clear(holy, 50.6, 27) && !M.clear(holy, 30, 27) && !M.clear(holy, 40, 30), 'dans le Saint, ni les rideaux ni les planches');
    assert.ok(M.top(34, 27.5) > 3 && M.top(45, 25) === 0, 'au-dessus de la ménorah');
    const c = M.camp('juda'), n = c.tents[0];
    assert.ok(!M.clear({ x: n.x, z: n.z + 9 }, n.x, n.z));
    M.CAMPS.forEach(q => { const d = M.campDoor(q.id); assert.ok(M.clear(d, d.x + Math.cos(d.yaw) * 6, d.z + Math.sin(d.yaw) * 6), q.id + ' : de la place derrière soi en arrivant'); });
});

test('Montée : la caméra a de la place tout le long de la route', () => {
    for (let z = 780; z > 40; z -= 10) { const r = A.roadAt(z), h = A.heading(z); assert.ok(A.clear({ x: r.x, z, up: false }, r.x - Math.sin(h) * 6, z + Math.cos(h) * 6), 'z ' + z); }
    assert.ok(!A.clear({ x: 0, z: -61, up: true }, 0, -40), 'pas dans le mur du mont');
});

test('Quand un enfant accompagne son père, c’est le père qui lit', () => {
    ['read', 'wave', 'place'].forEach(id => assert.match(A.HALTS.find(h => h.id === id).kidText, /père/));
});
