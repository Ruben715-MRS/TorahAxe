// Le guide 3D de la téfila du bras (js/tefilinArmCore.js) : sept tours complets, dans le bon sens, la face noire dehors, sans entrer dans la peau.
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
