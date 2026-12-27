// Le guide 3D du premier double nœud (js/tsitsitKnotCore.js, js/tsitsitKnotData.js) : aucun fil n'en traverse un autre, et c'est bien un double nœud à la fin.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../js/tsitsitKnotCore.js');
const DATA = require('../js/tsitsitKnotData.js');

const frames = K.decode(DATA);
const at = name => DATA.marks[name];

test('les positions : une image par déplacement, sans saut, à longueur presque constante', () => {
    assert.equal(frames.length, DATA.frames);
    assert.equal(DATA.marks[0], 0);
    assert.equal(DATA.marks[DATA.marks.length - 1], DATA.frames - 1);
    frames.forEach((P, f) => {
        assert.equal(P.length, K.NA + K.NB + 1);
        // Un petit bout peut s'étirer un instant quand on lâche un fil tendu, et le faisceau s'allonge un peu pendant qu'on serre ; jamais plus.
        let total = 0;
        for (let i = 1; i < P.length; i++) {
            const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
            assert.ok(l > K.STEP * 0.35 && l < K.STEP * 2.05, 'image ' + f + ', point ' + i + ' : ' + l.toFixed(3));
            total += l;
        }
        const wanted = (K.NA + K.NB) * K.STEP;
        assert.ok(Math.abs(total / wanted - 1) < 0.15, 'image ' + f + ' : ' + total.toFixed(1) + ' cm au lieu de ' + wanted);
    });
});

// Tous les couples de segments assez proches, rangés par cases d'un centimètre.
function closest(strands) {
    const cells = new Map(), key = (x, y, z) => x + ',' + y + ',' + z, seg = [];
    strands.forEach((s, a) => { for (let i = 0; i < s.points.length - 1; i++) seg.push([a, i, s.points[i], s.points[i + 1]]); });
    seg.forEach((q, n) => { const k = key(...q[2].map(Math.floor)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(n); });
    let min = 9, where = '';
    seg.forEach((q, n) => {
        const c = q[2].map(Math.floor);
        for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) (cells.get(key(c[0] + x, c[1] + y, c[2] + z)) || []).forEach(m => {
            if (m <= n) return;
            const r = seg[m];
            if (r[0] === q[0] && Math.abs(r[1] - q[1]) < 10) return;
            if (Math.abs(r[0] - q[0]) === 4 && r[1] + q[1] < 10) return;      // le même fil, de part et d'autre du trou
            const d = K.gap(q[2], q[3], r[2], r[3]);
            if (d < min) { min = d; where = 'brins ' + q[0] + ' et ' + r[0]; }
        });
    });
    return { min, where };
}
test('aucun des huit brins n\'en traverse un autre, même entre deux images', () => {
    let worst = { min: 9 };
    for (let t = 0; t <= frames.length - 1; t += 1.5) { const c = closest(K.strands(K.pose(frames, t))); if (c.min < worst.min) worst = Object.assign({ t }, c); }
    // Des fils serrés s'écrasent un peu : on accepte qu'ils se touchent d'un quart de leur épaisseur, jamais que leurs milieux se croisent.
    assert.ok(worst.min > 2 * K.R * 0.75, 'image ' + worst.t + ', ' + worst.where + ' : ' + worst.min.toFixed(3) + ' cm entre les milieux');
});

// Le déterminant du nœud obtenu en rejoignant les deux bouts : 1 si tout se défait en tirant, 3 pour un demi-nœud, 9 pour un double nœud.
function crossings(P, turn) {
    const c = Math.cos(turn), s = Math.sin(turn), up = [Math.sin(0.13), Math.cos(0.13)];
    const Q = P.map(p => { const x = p[0] * c - p[2] * s, z = p[0] * s + p[2] * c; return [x, z * up[1] - p[1] * up[0], z * up[0] + p[1] * up[1]]; });
    // On rejoint les bouts très loin, par-dessous.
    const a = Q[0], b = Q[Q.length - 1], far = q => { const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l * 90, q[1] / l * 90, -50]; };
    const loop = [[a[0], a[1], -50]].concat(Q, [[b[0], b[1], -50], far(b), far(a)]), n = loop.length, list = [];
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const p = loop[i], q = loop[(i + 1) % n], r = loop[j], t = loop[(j + 1) % n];
        const ux = q[0] - p[0], uy = q[1] - p[1], vx = t[0] - r[0], vy = t[1] - r[1], den = ux * vy - uy * vx;
        if (Math.abs(den) < 1e-12) continue;
        const k = ((r[0] - p[0]) * vy - (r[1] - p[1]) * vx) / den, m = ((r[0] - p[0]) * uy - (r[1] - p[1]) * ux) / den;
        if (k < 0 || k >= 1 || m < 0 || m >= 1) continue;
        const over = p[2] + (q[2] - p[2]) * k > r[2] + (t[2] - r[2]) * m;
        list.push({ over: over ? i + k : j + m, under: over ? j + m : i + k, sign: Math.sign(den) * (over ? 1 : -1) });
    }
    return list;
}
function determinant(P, turn) {
    const list = crossings(P, turn), n = list.length;
    if (n < 2) return 1;
    const cuts = list.map(c => c.under).sort((x, y) => x - y), arc = v => { let k = 0; while (k < n && cuts[k] <= v) k++; return k % n; };
    const M = list.map(c => { const row = new Array(n).fill(0); row[arc(c.over)] += 2; const u = cuts.indexOf(c.under); row[u] -= 1; row[(u + 1) % n] -= 1; return row; });
    let det = 1; const m = n - 1;
    for (let k = 0; k < m; k++) {
        let p = k; for (let r = k + 1; r < m; r++) if (Math.abs(M[r][k]) > Math.abs(M[p][k])) p = r;
        if (Math.abs(M[p][k]) < 1e-9) return 0;
        if (p !== k) [M[p], M[k]] = [M[k], M[p]];
        det *= M[k][k];
        for (let r = k + 1; r < m; r++) { const f = M[r][k] / M[k][k]; for (let q = k; q < m; q++) M[r][q] -= f * M[k][q]; }
    }
    return Math.round(Math.abs(det));
}
test('au départ rien n\'est noué, puis un demi-nœud, puis un double nœud', () => {
    [0, 0.7, 1.9].forEach(turn => {
        assert.equal(determinant(frames[at(0)], turn), 1);
        assert.equal(determinant(frames[at(1)], turn), 1, 'un simple croisement ne tient pas');
        [2, 3, 4].forEach(k => assert.equal(determinant(frames[at(k)], turn), 3, 'étape ' + k));
        [5, 6, 7].forEach(k => assert.equal(determinant(frames[at(k)], turn), 9, 'étape ' + k));
    });
});
test('le second demi-nœud est fait dans l\'autre sens : un nœud plat', () => {
    const twist = f => crossings(frames[f], 0).filter(c => (c.over < K.NB) !== (c.under < K.NB)).reduce((s, c) => s + c.sign, 0);
    assert.ok(Math.abs(twist(at(2))) >= 2, 'premier : ' + twist(at(2)));
    assert.ok(Math.abs(twist(at(5))) <= 1, 'les deux : ' + twist(at(5)));
});
test('les bouts étalés sur la table, au départ et à la fin, ne se traversent pas non plus', () => {
    [[at(0), 6, 14], [at(7), 17, 22]].forEach(q => [0.25, 0.5, 0.75, 1].forEach(k => {
        const c = closest(K.strands(frames[q[0]], { k, from: q[1], to: q[2] }));
        assert.ok(c.min > 2 * K.R * 0.75, 'image ' + q[0] + ', étalés à ' + k + ', ' + c.where + ' : ' + c.min.toFixed(3));
    }));
});
