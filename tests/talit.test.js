// Le guide 3D du grand talit (js/talitCore.js, data/talit/etoffe.json) : les cinq étapes du siddour, le visage découvert, les coins au bon endroit, une étoffe qui ne s'étire pas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/talitCore.js'), H = require('../js/tefilinHeadCore.js');

const root = path.join(__dirname, '..'), film = C.decode(JSON.parse(fs.readFileSync(path.join(root, 'data/talit/etoffe.json'), 'utf8')));
const at = t => C.cloth(film, t), point = (c, n) => [c[3 * n], c[3 * n + 1], c[3 * n + 2]];
// Les quatre tsitsit au départ du trou : [droite en haut, droite en bas, gauche en haut, gauche en bas].
const corners = t => { const c = at(t); return C.CORNERS.map(([i, j]) => point(c, C.id(i, j))); };
const end = id => C.STEPS.find(s => s.id === id).to;

test('les cinq étapes se suivent, et le film les couvre toutes', () => {
    assert.deepEqual(C.STEPS.map(s => s.id), ['hold', 'head', 'right', 'left', 'down']);
    C.STEPS.forEach((s, k) => { assert.equal(s.from, k ? C.STEPS[k - 1].to : 0); assert.ok(s.title && s.text.length < 150 && !/relire|vérifier/i.test(s.text), s.id); });
    assert.equal(film.times[0], 0);
    assert.ok(Math.abs(film.times[film.times.length - 1] - end('down')) < 0.01);
    film.times.forEach((t, k) => assert.ok(!k || t > film.times[k - 1]));
});
test('une fois la tête enveloppée, le visage reste découvert jusqu\'au bout', () => {
    for (let t = 8; t <= end('down'); t += 0.2) {
        const c = at(t);
        for (let n = 0; n < C.COUNT; n++) { const p = point(c, n); assert.ok(!(Math.abs(p[0]) < 4.2 && p[1] > -6.8 && p[1] < 4.5 && p[2] > 7), 'devant le visage à ' + t.toFixed(1) + ' s : ' + p.map(v => v.toFixed(1))); }
    }
});
test('la tête est couverte aux étapes 2 à 5', () => {
    ['head', 'right', 'left', 'down'].forEach(id => { const c = at(end(id)); let best = 99; for (let n = 0; n < C.COUNT; n++) { const p = point(c, n); best = Math.min(best, Math.hypot(p[0], p[1] - 10.5, p[2] + 2)); } assert.ok(best < 4, id + ' : ' + best.toFixed(1)); });
});
test('les coins de droite passent derrière l\'épaule gauche, puis ceux de gauche', () => {
    // Ce que la main a lâché sur l'épaule gauche : le milieu de la colonne tenue.
    const held = (t, col) => { const c = at(t), m = [0, 0, 0]; for (let j = 0; j <= C.NV; j++) point(c, C.id(col, j)).forEach((v, k) => { m[k] += v / (C.NV + 1); }); return m; };
    const onLeft = (p, name) => assert.ok(p[0] > 10 && p[2] < -5, name + ' : ' + p.map(v => v.toFixed(0)));
    const [r0, r1, l0, l1] = corners(end('right'));
    onLeft(held(end('right'), C.HOLD), 'la droite');
    [r0, r1].forEach(p => assert.ok(p[2] < 0, 'droite : ' + p.map(v => v.toFixed(0))));
    [l0, l1].forEach(p => assert.ok(p[2] > 5, 'la gauche est encore devant : ' + p.map(v => v.toFixed(0))));
    onLeft(held(end('left'), C.HOLD), 'la droite, encore'); onLeft(held(end('left'), C.NU - C.HOLD), 'la gauche');
    corners(end('left')).forEach(p => assert.ok(p[2] < 0, 'derrière : ' + p.map(v => v.toFixed(0))));
});
test('à la fin, deux tsitsit devant et deux derrière, un de chaque côté', () => {
    const list = corners(end('down')), front = list.filter(p => p[2] > 10), back = list.filter(p => p[2] < -5);
    assert.equal(front.length, 2); assert.equal(back.length, 2);
    front.forEach(p => assert.ok(Math.abs(p[0]) < 20 && p[1] < -56, 'un pan de devant est accroché : ' + p.map(v => v.toFixed(0))));
    [front, back].forEach(two => assert.ok(two[0][0] * two[1][0] < 0));
});
test('l\'étoffe ne s\'étire pas et n\'entre pas dans le corps', () => {
    for (let t = 0; t <= end('down'); t += 0.5) {
        const c = at(t), long = [];
        for (let i = 0; i < C.NU; i++) for (let j = 0; j <= C.NV; j++) { const a = point(c, C.id(i, j)), b = point(c, C.id(i + 1, j)); long.push(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
        long.sort((a, b) => a - b);
        assert.ok(long[Math.floor(long.length * 0.99)] < C.CELL * 1.25, 'étirée à ' + t + ' s : ' + long[Math.floor(long.length * 0.99)].toFixed(2));
        let deep = 0; for (let n = 0; n < C.COUNT; n += 3) { const p = point(c, n); if (p[1] > -55 && H.around(p) < -0.6) deep++; }
        assert.ok(deep < 12, deep + ' points dans le corps à ' + t + ' s');
    }
});
test('chaque main arrive où elle doit, au bout d\'un bras de longueur fixe', () => {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let t = 0; t <= end('down'); t += 0.1) ['R', 'L'].forEach(s => {
        const a = C.arm(s, t), h = C.hand(s, t);
        assert.ok(d(a.fist, h) < 1, s + ' à ' + t.toFixed(1) + ' s : ' + d(a.fist, h).toFixed(1));
        assert.ok(Math.abs(d(a.elbow, a.wrist) - 25) < 1e-6 && Math.abs(d(a.shoulder, a.elbow) - 28) < 1e-6);
    });
});
test('le branchement : l\'écran, les scripts et le bouton de l\'onglet « Porter »', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.match(html, /id="screen-talit" class="mg tk hidden"/);
    const order = ['js/tefilinHeadScene.js', 'js/talitCore.js', 'js/talitScene.js', 'js/app/tefilin-player.js', 'js/app/talit.js'].map(f => html.indexOf('src="' + f));
    order.forEach((v, k) => assert.ok(v > 0 && (!k || v > order[k - 1]), 'ordre ' + k));
    assert.match(fs.readFileSync(path.join(root, 'js/app/tsitsit.js'), 'utf8'), /onclick = openTalit/);
});
