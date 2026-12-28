// Le guide 3D du téfilin du bras (js/tefilinArmCore.js) : sept tours complets, dans le bon sens, la face noire dehors, sans entrer dans la peau.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/tefilinArmCore.js');

const line = C.lay(C.KNOT, C.STOP);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => a.map((v, k) => v - b[k]);
// L'angle vrai d'un point autour du bras, recalculé depuis sa position : 0 du côté du corps, 90 dessus.
const around = q => { const f = C.frame(q.s), d = sub(q.p, f.at); return Math.atan2(dot(d, f.n), dot(d, f.x)) * 180 / Math.PI; };

test('sept tours complets entre le coude et le poignet, régulièrement espacés', () => {
    const arm = line.filter(q => q.a >= C.COUNT && q.a <= C.LAST);
    let turned = 0;
    for (let k = 1; k < arm.length; k++) { let d = around(arm[k]) - around(arm[k - 1]); if (d < -180) d += 360; if (d > 180) d -= 360; turned += d; }
    assert.ok(Math.abs(turned / 360 - 7) < 1e-3, (turned / 360).toFixed(3) + ' tours');
    assert.ok(arm[0].s > C.ELBOW + 1 && arm[arm.length - 1].s < C.WRIST - 1);
    for (let k = 90; k < arm.length; k++) assert.ok(arm[k].s - arm[k - 90].s > C.WIDTH * 1.3, 'deux tours se touchent');
});
test('usage séfarade : sur le dessus du bras gauche, la lanière s\'éloigne du corps', () => {
    line.filter(q => q.a <= C.LAST).forEach(q => { const top = around(q); if (top > 45 && top < 135) assert.ok(q.t[0] < -0.5, 'à ' + q.a + ' degrés'); });
});
test('le boîtier : sur la moitié basse du biceps, au moins deux doigts (4 cm) au-dessus du pli du coude, tourné vers le corps', () => {
    assert.ok(C.ELBOW - (C.BOX + C.BASE) >= 4);
    assert.ok(C.boxFrame(0).y[0] > 0.2 && C.boxFrame(0).y[1] > 0.8);
});
test('le nœud en yod touche le cube, du côté du corps, au-dessus de la base et sans la quitter', () => {
    const [a, b] = C.YOD;
    assert.ok(a[0] <= C.HOUSE && a[0] > C.HOUSE - 0.2, 'contre le cube');
    assert.ok(a[1] <= C.BASE_H && b[1] > C.BASE_H + 0.5 && b[1] < C.BASE_H + C.HOUSE_H, 'sur la base, le long du cube');
    assert.ok(a[2] > -C.HOUSE && b[2] < C.HOUSE);
    const f = C.boxFrame(0), g = C.frame(C.BOX); assert.ok(dot(f.x, g.x) > 0, 'du côté du corps');
});
test('la face noire est partout dehors, et la lanière ne se retourne jamais', () => {
    line.forEach((q, k) => {
        const f = C.frame(q.s), out = sub(q.p, f.at);
        assert.ok(dot(q.n, out) > 0, 'face noire vers la peau à ' + q.a + ' degrés');
        if (k) assert.ok(dot(q.n, line[k - 1].n) > 0.7 && dot(q.w, line[k - 1].w) > 0.7, 'torsion à ' + q.a + ' degrés');
    });
});
test('la lanière repose sur la peau : elle n\'y entre pas, et ne flotte pas dans les sept tours', () => {
    line.forEach(q => {
        assert.ok(C.skinGap(q.p, q.s) > 0, 'dans la peau à ' + q.a + ' degrés');
        if (q.a > C.LAST) return;      // dans la main, les bords épousent le creux du pouce
        [-0.5, 0.5].forEach(e => assert.ok(C.skinGap(q.p.map((v, k) => v + q.w[k] * C.WIDTH * e - q.n[k] * C.THICK / 2), q.s) > -0.08, 'un bord dans la peau à ' + q.a + ' degrés'));
        if (q.a >= C.COUNT) assert.ok(C.skinGap(q.p, q.s) < 0.35, 'la lanière flotte à ' + q.a + ' degrés');
    });
});
test('la lanière passe à côté du boîtier, jamais dedans', () => {
    const f = C.boxFrame(0);
    line.filter(q => q.a > C.OPEN).forEach(q => [-0.5, 0, 0.5].forEach(e => {
        const d = sub(q.p.map((v, k) => v + q.w[k] * C.WIDTH * e), f.at), x = Math.abs(dot(d, f.x)), y = dot(d, f.y), z = dot(d, f.z);
        assert.ok(!(x < C.BASE && Math.abs(z) < C.BASE && y > 0 && y < C.BASE_H), 'dans la base à ' + q.a + ' degrés');
        assert.ok(!(x < C.HOUSE && Math.abs(z) < C.HOUSE && y > 0 && y < C.HOUSE_H), 'dans le boîtier à ' + q.a + ' degrés');
    }));
});
test('à tout moment du geste, le même nombre de points et aucun nombre perdu', () => {
    const lead = (off, slack) => C.lay(C.KNOT, C.HANG + C.STEP * 2, off, slack);
    [C.strap(lead(7.5, 2.2), C.indexOf(C.HANG), 15, 0.002, C.POINTS), C.strap(lead(0, 0), C.indexOf(C.HANG), 20, 0, C.POINTS)].concat([C.HANG, 1500.5, C.LAST, C.STOP - 1].map(a => C.strap(line, C.indexOf(a), 16, 0.004, C.POINTS))).forEach(points => {
        assert.equal(points.length, C.POINTS);
        points.forEach(q => q.p.concat(q.n, q.w).forEach(v => assert.ok(Number.isFinite(v))));
    });
});

// --- Le majeur et la main : la suite du même chemin ---
const whole = C.hand(line), M = whole.marks, after = whole.path.slice(M.last + 1);

test('le majeur : trois tours complets, un sur la phalange du milieu puis deux sur celle de la main', () => {
    const tops = [1, 2, 3].map(n => whole.path[M['top' + n]].q), base = 9.5, middle = base + 4.8;      // la phalange du milieu commence à 4,8 cm de la base du doigt
    assert.equal(C.FINGER_TURNS, 3);
    assert.ok(tops[0][2] > middle - 0.4 && tops[0][2] < middle + 3, 'premier tour : ' + tops[0][2].toFixed(2));
    tops.slice(1).forEach(q => assert.ok(q[2] > base && q[2] < middle - 0.4, 'phalange près de la main : ' + q[2].toFixed(2)));
    assert.ok(tops[1][2] - tops[2][2] > C.WIDTH, 'les deux tours du bas se recouvrent');
    // Trois tours visibles sur le dos du doigt, plus le demi-tour qui mène d'un côté du doigt à l'autre, toujours dans le même sens.
    let bands = 0, on = false;
    whole.path.slice(M.finger, M.out).forEach(q => { const now = dot(q.n, C.HAND.n) < -0.5 && dot(q.t, C.HAND.x) > 0.5; if (now && !on) bands++; on = now; });
    assert.equal(bands, 3);
    [1, 2, 3].forEach(n => assert.ok(dot(whole.path[M['top' + n]].n, C.HAND.n) < -0.5 && dot(whole.path[M['top' + n]].t, C.HAND.x) > 0.5, 'le tour ' + n + ' part dans l\'autre sens'));
});
test('le dos de la main, comme sur les photos : deux brins côte à côte, puis un troisième qui les croise par-dessus', () => {
    const seg = (a, b) => whole.path.slice(M[a], M[b]).filter(q => q.n && dot(q.n, C.HAND.n) < -0.8), cut = (list, z) => list.reduce((best, q) => Math.abs(q.q[2] - z) < Math.abs(best.q[2] - z) ? q : best);
    const up = seg('last', 'finger'), down = seg('out', 'under'), cross = seg('under', 'palm');
    assert.ok(whole.path[M.finger].q[0] > -0.4, 'on entre entre le majeur et l\'annulaire');
    assert.ok(whole.path[M.out].q[0] < -1.8, 'on sort entre l\'index et le majeur');
    [4, 7].forEach(z => assert.ok(cut(up, z).q[0] - cut(down, z).q[0] > 0.8, 'le second brin est du côté du pouce'));
    assert.ok(cross[0].q[0] > 1 && cross[cross.length - 1].q[0] < -2, 'le croisement va du petit doigt au pouce');
    const near = (a, b) => a.reduce((best, p) => { b.forEach(q => { const d = Math.hypot(p.q[0] - q.q[0], p.q[2] - q.q[2]); if (d < best[0]) best = [d, C.hold(q.q) - C.hold(p.q)]; }); return best; }, [9, 0]);
    [up, down].forEach(list => { const [d, above] = near(list, cross); assert.ok(d < 0.3 && above > 0, 'le croisement passe dessous : ' + above.toFixed(2)); });
});
test('la lanière passe sur la base, entre la ma\'abarta et le cube, et tient le nœud', () => {
    assert.ok(C.BOX - C.CROSS - C.WIDTH / 2 >= C.HOUSE, 'sur le cube');
    assert.ok(C.BOX - C.CROSS + C.WIDTH / 2 <= C.NECK[0] + 0.05, 'sur la ma\'abarta');
});
test('la main : les gestes se suivent, et les sept tours du bras ne bougent pas', () => {
    const order = ['last', 'finger', 'top1', 'top2', 'top3', 'out', 'under', 'palm', 'tuck', 'into', 'end'].map(name => M[name]);
    order.forEach((v, k) => assert.ok(Number.isInteger(v) && (!k || v > order[k - 1]), 'repère ' + k));
    assert.deepEqual(whole.path.slice(0, M.last), line.slice(0, M.last));
    C.STEPS.filter(s => s.marks).forEach(s => s.marks.forEach(name => assert.ok(name in M, name)));
});
test('la main : la lanière ne coupe ni la peau ni les doigts voisins, ne flotte pas et ne se retourne pas', () => {
    after.forEach((q, k) => {
        const gap = C.hold(q.q);
        assert.ok(gap > 0 && gap < 0.8, 'écart de ' + gap.toFixed(2) + ' au point ' + k);
        assert.ok(C.fingerGap(q.q) > C.THICK / 2, 'dans un doigt voisin au point ' + k);
        if (k) assert.ok(dot(q.n, after[k - 1].n) > 0.7 && dot(q.w, after[k - 1].w) > 0.7, 'torsion au point ' + k);
    });
});
test('le bout qui dépasse : sous les tours de la paume, des doigts vers le poignet, comme sur la photo', () => {
    const tail = whole.path.slice(M.into), bands = whole.path.slice(M.palm, M.tuck).filter(q => q.q[1] > 0.5), end = tail[tail.length - 1].q;
    assert.ok(tail[0].q[2] > 6.5 && end[2] < 2 && end[1] > 0, 'il part du haut de la paume et finit près du poignet');
    let under = 0;
    tail.forEach(q => bands.forEach(b => { if (Math.hypot(q.q[0] - b.q[0], q.q[2] - b.q[2]) < 0.3) { under++; assert.ok(C.hold(b.q) - C.hold(q.q) > C.THICK * 0.9, 'le bout traverse un tour'); } }));
    assert.ok(under > 3, 'il ne passe sous aucun tour');
    assert.ok(C.rest(whole) > 6 && C.rest(whole) < 12);
});
test('ranger le bout : la lanière garde sa longueur, n\'entre pas dans la main et finit à sa place', () => {
    const size = list => { let l = 0; for (let i = M.tuck + 1; i < list.length; i++) l += Math.hypot(...sub(list[i].p, list[i - 1].p)); return l; };
    [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].forEach(k => {
        const list = C.tuck(whole, k);
        assert.equal(list.length, whole.path.length);
        list.forEach(q => q.p.concat(q.n, q.w).forEach(v => assert.ok(Number.isFinite(v))));
        if (k === 0 || k >= 0.3) assert.ok(Math.abs(size(list) - C.rest(whole)) < 0.4, 'longueur à ' + k + ' : ' + size(list).toFixed(2));
        list.slice(M.tuck).forEach(q => assert.ok(C.hold(C.toHand(q.p)) > 0, 'dans la peau à ' + k));
    });
    C.tuck(whole, 1).forEach((q, i) => assert.ok(Math.hypot(...sub(q.p, whole.path[i].p)) < 0.05));
});
test('la peau de la main est entière : aucun doigt n\'est coupé par le bord du maillage', () => {
    const skin = C.handSkin(), used = new Map();
    skin.quads.forEach(f => f.forEach((a, k) => { const b = f[(k + 1) % 4], id = Math.min(a, b) + '-' + Math.max(a, b); used.set(id, (used.get(id) || 0) + 1); }));
    // Les seuls bords libres sont au poignet, caché dans le bras.
    used.forEach((n, id) => { if (n === 1) assert.ok(C.toHand(skin.points[+id.split('-')[0]])[2] < 0, 'un trou dans la main'); });
});
