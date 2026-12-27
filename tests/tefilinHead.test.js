// Les guides 3D de la téfila de la tête (js/tefilinHeadCore.js) : la place du boîtier et du nœud, les lanières, le trajet du nœud et son réglage.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/tefilinHeadCore.js');

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const long = (list, a, b) => { let l = 0; for (let k = a + 1; k <= b; k++) l += dist(list[k].p, list[k - 1].p); return l; };
const fit = C.pose(C.FIT, 0), front = C.pose(C.FIT, 0, 'front'), SIDES = ['R', 'L'];

test('le boîtier est au milieu, et toute sa base est au-dessus de la racine des cheveux', () => {
    assert.equal(C.BOX.at[0], 0);
    [-1, 0, 1].forEach(x => [-1, 1].forEach(z => assert.ok(C.hairline(C.inBox([x * C.BASE, 0, z * C.BASE])) > 0.5)));
    assert.ok(Math.abs(C.hairline(C.FRONT)) < 0.1);
    assert.ok(C.BOX.y[2] > 0 && C.BOX.z[2] < 0, 'le passage de la lanière est derrière');
});
test('le chin : trois branches à la droite de celui qui porte la téfila, quatre à sa gauche', () => {
    C.SHIN.forEach(([side, arms]) => assert.equal(arms, C.inBox([side * C.HOUSE, 1, 0])[0] < 0 ? 3 : 4));      // x vers sa gauche
    assert.equal(C.SHIN.length, 2);
});
test('le nœud est à la base du crâne, au milieu, sur les cheveux et au-dessus de la nuque', () => {
    const at = fit.frame.at;
    assert.equal(at[0], 0);
    assert.ok(at[2] < -9 && at[1] < 0 && C.hairline(at) > 1.5);
    assert.ok(C.hairline(C.knotFrame(C.LOW, 0).at) < 0, 'trop bas : sous les cheveux, sur le cou');
    assert.ok(C.HIGH > C.FIT + 3);
});
test('le tour de tête est posé sur les cheveux, sans y entrer ni flotter', () => {
    [C.LOW, C.FIT, C.HIGH].forEach(y => { const o = C.pose(y, 0); SIDES.forEach(s => o[s].slice(12, C.LOOP_POINTS - 30).forEach(q => { const g = C.worn(q.p); assert.ok(g > 0.05 && g < 0.6, s + ' ' + y + ' : ' + g.toFixed(2)); })); });
    assert.ok(long(C.pose(C.LOW, 0).R, 0, C.LOOP_POINTS) > long(fit.R, 0, C.LOOP_POINTS) + 1);
    assert.ok(long(C.pose(C.HIGH, 0).R, 0, C.LOOP_POINTS) < long(fit.R, 0, C.LOOP_POINTS) - 1);
});
test('la lanière garde le même nombre de points et ne se vrille nulle part', () => {
    const all = [fit, front, C.pose(C.START, 2.6), C.pose(C.LOW, 0), C.pose(C.HIGH, 0)];
    ['big', 'small'].forEach(d => ['say', 'loosen', 'one', 'two', 'three', 'tight', 'center'].forEach(id => [0, 0.5, 1].forEach(k => all.push(C.alone(C.tuning(d, id, k))))));
    all.forEach((o, n) => SIDES.forEach(s => {
        assert.equal(o[s].length, C.POINTS);
        o[s].forEach((q, k) => { assert.ok(q.p.concat(q.n, q.w).every(Number.isFinite)); if (k) assert.ok(dot(q.w, o[s][k - 1].w) > 0.75, 'forme ' + n + ', ' + s + ', point ' + k); });
    }));
});
test('les deux lanières passent devant, une de chaque côté, face noire dehors, jusque vers le nombril', () => {
    [['R', -1], ['L', 1]].forEach(([s, sign]) => {
        const end = front[s][front[s].length - 1];
        assert.ok(end.p[0] * sign > 4 && end.p[2] > 5 && end.p[1] < -48 && end.p[1] > -58, s + ' ' + end.p);
        front[s].slice(C.LOOP_POINTS + C.KNOT_POINTS + 70).forEach(q => assert.ok(q.n[2] > 0.3, 'la face noire regarde devant'));
        [0, 0.3, 0.6, 1].forEach(k => C.forward(fit[s], front[s], s, k).forEach((q, i) => { if (i > C.LOOP_POINTS + C.KNOT_POINTS + 4) assert.ok(C.around(q.p) > -0.1, 'dans le corps : ' + s + ' ' + k + ' ' + i); }));
    });
});
test('le nœud : la lanière droite se replie en « N », le dalèt est noir devant', () => {
    const turns = list => { let n = 0, way = 0; list.forEach((q, k) => { if (!k || Math.abs(q.q[0] - 0.32) > 0.05) return; const d = q.q[1] - list[k - 1].q[1]; if (Math.abs(d) < 1e-3) return; if (way && d * way < 0) n++; way = d; }); return n; };
    const K = C.knotLines(1, 1, 1);
    assert.equal(turns(K.R), 2);
    // La barre du dalèt : devant tout le reste, horizontale, noire dehors.
    const bar = K.L.filter(q => Math.abs(q.q[1] - 0.6) < 0.05 && q.q[0] > -0.6 && q.q[0] < 0.8 && q.t[0] > 0.9 && q.n[2] > 0.9);
    assert.ok(bar.length > 5);
    const under = K.R.filter(q => Math.abs(q.q[1] - 0.6) < 0.3);
    bar.forEach(b => under.forEach(r => assert.ok(b.q[2] > r.q[2] + C.THICK, 'la barre passe devant')));
    // La lanière gauche ressort dans la boucle du bas : entre le brin de devant et celui qui remonte.
    const out = K.L.filter(q => q.t[0] < -0.9 && Math.abs(q.q[1] + 0.6) < 0.05 && q.q[0] < 0.6 && q.q[0] > 0), pass = K.R.filter(q => Math.abs(q.q[1] + 0.6) < 0.1);
    const zs = pass.map(q => q.q[2]).sort((a, b) => b - a), mid = out[0].q[2];
    assert.ok(zs[0] > mid + C.THICK && zs.some(z => z < mid - C.THICK));
    assert.ok(K.L[C.KNOT_POINTS - 1].n[2] > 0.95 && K.R[C.KNOT_POINTS - 1].n[2] > 0.95, 'les bouts pendent, noir dehors');
});
test('le réglage : chaque étape reprend où la précédente s\'arrête, et seul le côté droit change avant le recentrage', () => {
    ['big', 'small'].forEach(d => {
        const ids = (d === 'big' ? C.KNOT_BIG : C.KNOT_SMALL).map(s => s.id);
        assert.deepEqual(ids, ['size', 'say', 'loosen', 'one', 'two', 'three', 'tight', 'center', 'try']);
        for (let k = 2; k < ids.length - 1; k++) assert.deepEqual(C.tuning(d, ids[k], 0), Object.assign({}, C.tuning(d, ids[k - 1], 1)), d + ' ' + ids[k]);
        const start = C.tuning(d, 'say', 0), done = C.tuning(d, 'tight', 1), end = C.tuning(d, 'center', 1);
        assert.equal(start.L, done.L);
        assert.ok(d === 'big' ? done.R < start.R : done.R > start.R);
        assert.deepEqual([end.R, end.L, end.box, end.low, end.up].map(Math.abs), [0, 0, 0, 0, 0]);
    });
    // Rétrécir : la boucle du bas d'abord, puis celle du haut ; agrandir : l'inverse.
    assert.ok(C.tuning('big', 'one', 1).low > 1 && !C.tuning('big', 'one', 1).up && C.tuning('big', 'two', 1).up > 1);
    assert.ok(C.tuning('small', 'one', 1).up > 1 && !C.tuning('small', 'one', 1).low && C.tuning('small', 'two', 1).low > 1);
    const size = o => long(o.R, 0, C.LOOP_POINTS - 1) + long(o.L, 0, C.LOOP_POINTS - 1);
    assert.ok(size(C.alone(C.tuning('big', 'center', 1))) < size(C.alone(C.tuning('big', 'say', 0))) - 0.8);
    assert.ok(size(C.alone(C.tuning('small', 'center', 1))) > size(C.alone(C.tuning('small', 'say', 0))) + 0.8);
});
test('la tête et la chemise : des surfaces sans trou', () => {
    [C.headSkin(), C.shirtSkin()].forEach(m => {
        const edges = new Map(), low = Math.min(...m.points.map(p => p[1]));
        m.quads.forEach(q => q.forEach((a, k) => { const b = q[(k + 1) % 4], id = a < b ? a + '_' + b : b + '_' + a; edges.set(id, (edges.get(id) || 0) + 1); }));
        edges.forEach((n, id) => { if (n === 1) assert.ok(id.split('_').every(v => m.points[v][1] < low + 1), 'un trou loin du bas, en ' + m.points[id.split('_')[0]]); });
        assert.ok(m.points.every(p => p.every(Number.isFinite)) && m.points.length < 40000);
    });
});
test('les étapes : la pose et le réglage ont chacun leur texte, sans note de relecture', () => {
    assert.deepEqual(C.WEAR.map(s => s.id), ['place', 'line', 'back', 'fit', 'front', 'end']);
    C.WEAR.concat(C.KNOT_BIG, C.KNOT_SMALL).forEach(s => { assert.ok(s.title && s.text.length < 230, s.id); assert.ok(!/relire|vérifier sur/i.test(s.text)); });
});
