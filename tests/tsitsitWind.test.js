// La suite du guide 3D des tsitsit (js/tsitsitWindCore.js) : pour chaque usage de nouage, le bon nombre de tours, et aucun brin qui en traverse un autre.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../js/tsitsitKnotCore.js');
const W = require('../js/tsitsitWindCore.js');
const C = require('../js/tsitsitCore.js');
const DATA = require('../js/tsitsitKnotData.js');

const frames = K.decode(DATA), LAST = DATA.frames - 1;
// Les trois usages, puis les deux premiers avec l'arête en spirale.
const guides = C.CUSTOMS.concat(C.CUSTOMS.filter(c => !c.groups).map(c => C.withRidge(c, true))).map(c => [c, W.create(frames, c)]);
const name = c => c.id + (c.ridge ? ' à arête' : '');

// La plus petite distance entre deux brins (ou entre deux parties éloignées du même), en rangeant les segments par cases d'un centimètre.
function closest(strands) {
    const cells = new Map(), key = (x, y, z) => (x + 500) * 4e6 + (y + 500) * 2000 + z + 500, seg = [];
    strands.forEach((s, a) => {
        let run = 0;
        for (let i = 0; i < s.points.length - 1; i++) {
            const p = s.points[i], q = s.points[i + 1], l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
            assert.ok(Number.isFinite(l), 'brin ' + a + ', point ' + i);
            assert.ok(p[1] > K.R * 0.5, 'brin ' + a + ' sous la table');
            if (l > 1e-6) seg.push([a, run, p, q]);
            run += l;
        }
    });
    seg.forEach((q, n) => { const k = key(...q[2].map(Math.floor)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(n); });
    let min = 9, where = '';
    seg.forEach((q, n) => {
        const c = q[2].map(Math.floor);
        for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) (cells.get(key(c[0] + x, c[1] + y, c[2] + z)) || []).forEach(m => {
            if (m <= n) return;
            const r = seg[m];
            if (r[0] === q[0] && Math.abs(r[1] - q[1]) < 1.6) return;
            if (Math.abs(r[0] - q[0]) === 4 && r[1] + q[1] < 2) return;      // le même fil, de part et d'autre du trou
            const d = K.gap(q[2], q[3], r[2], r[3]);
            if (d < min) { min = d; where = 'brins ' + q[0] + ' et ' + r[0] + ' vers ' + q[2].map(v => v.toFixed(1)).join(' '); }
        });
    });
    return { min, where };
}
// Le même seuil que pour le premier nœud : les fils peuvent s'écraser d'un quart, jamais davantage.
const free = (strands, what) => { const c = closest(strands); assert.ok(c.min > 2 * K.R * 0.75, what + ', ' + c.where + ' : ' + c.min.toFixed(3) + ' cm'); };

// Les boucles de l'arête : le chamach déroulé à plat (angle, z), on relève où il croise le tour d'avant, par-dessus ou par-dessous.
function hooks(points) {
    let a = 0;
    const flat = points.map((q, k) => { const b = Math.atan2(q[1] - W.AXIS, q[0]); if (k) { const o = points[k - 1], p = Math.atan2(o[1] - W.AXIS, o[0]); a -= Math.atan2(Math.sin(b - p), Math.cos(b - p)); } return [a, q[2], Math.hypot(q[0], q[1] - W.AXIS)]; });
    const found = [], turn = 2 * Math.PI;
    for (let i = 1; i < flat.length; i++) for (let j = 1; j < i; j++) {
        const p = flat[i - 1], q = flat[i], r = flat[j - 1].slice(), s = flat[j].slice();
        r[0] += turn; s[0] += turn;
        if (Math.abs(p[0] - r[0]) > 0.6 || Math.abs(p[1] - r[1]) > 0.6) continue;
        const den = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
        const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / den, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / den;
        if (t >= 0 && t < 1 && u >= 0 && u < 1) found.push([i + t, p[2] + (q[2] - p[2]) * t > r[2] + (s[2] - r[2]) * u ? 'dessus' : 'dessous']);
    }
    found.sort((x, y) => x[0] - y[0]);
    return Array.from({ length: Math.ceil(found.length / 2) }, (_, k) => found.slice(2 * k, 2 * k + 2).map(x => x[1]).join());
}

guides.forEach(([c, g]) => {
    test('usage ' + name(c) + ' : le chamach fait exactement le nombre de tours annoncé', () => {
        c.windings.forEach((n, i) => {
            const turns = points => { let sum = 0; for (let k = 1; k < points.length; k++) { const a = Math.atan2(points[k - 1][1] - W.AXIS, points[k - 1][0]), b = Math.atan2(points[k][1] - W.AXIS, points[k][0]); sum += Math.atan2(Math.sin(b - a), Math.cos(b - a)); } return -sum / (2 * Math.PI); };
            const p = g.parts[i], done = g.segment(i)[1].points.filter(q => q[2] > p.w0 - 0.6 && q[2] < p.w1 + 0.6);
            if (c.ridge) { assert.deepEqual(hooks(done), Array(n).fill('dessus,dessous'), 'intervalle ' + (i + 1)); return; }
            assert.ok(Math.abs(turns(done) - n) < 0.05, 'intervalle ' + (i + 1) + ' : ' + turns(done).toFixed(2) + ' tours au lieu de ' + n);
        });
    });
    test('usage ' + name(c) + ' : aucun brin n\'en traverse un autre, des tours au nœud suivant', () => {
        g.parts.forEach((p, i) => {
            for (let k = 0; k <= 1; k += 0.1) { free(g.winding(i, k, 0, 0), 'rassembler ' + i + ' à ' + k.toFixed(1)); free(g.winding(i, 1, p.n, k), 'reposer ' + i + ' à ' + k.toFixed(1)); }
            for (let w = 0; w <= p.n; w += i ? 0.61 : 0.23) free(g.winding(i, 1, w, 0), 'intervalle ' + i + ', tour ' + w.toFixed(2));
            const before = g.segment(i);
            for (let t = 0; t <= LAST; t += i ? 24 : 6) { const knot = g.tying(i + 1, t); free(before.map((s, j) => ({ points: s.points.concat(knot[j].points) })), 'nœud ' + (i + 2) + ', image ' + t); }
        });
    });
    test('usage ' + name(c) + ' : les morceaux se suivent, et le nombre de points ne change pas pendant une étape', () => {
        g.parts.forEach((p, i) => {
            const end = g.segment(i), next = g.tying(i + 1, 0);
            end.forEach((s, j) => { const a = s.points[s.points.length - 1], b = next[j].points[0]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.05, 'brin ' + j); });
            const count = s => s.map(q => q.points.length).join();
            const wanted = count(g.winding(i, 0, 0, 0));
            [[0, 0, 0, { k: 1, from: 17, to: 22 }], [0.5, 0, 0], [1, 0.4, 0], [1, p.n, 0], [1, p.n, 0.5], [1, p.n, 1]].forEach(a => assert.equal(count(g.winding(i, ...a)), wanted));
        });
    });
});
test('les bouts du tsitsit terminé : huit brins de la même longueur, séparés', () => {
    const g = guides[0][1], end = g.last + 24;
    [0, 0.5, 1].forEach(k => { const s = g.tying(4, LAST, { k, from: 17, to: 22 }, end); assert.equal(s.length, 8); s.forEach(q => assert.ok(Math.abs(q.points[q.points.length - 1][2] - end) < 1e-6)); free(s, 'étalés à ' + k); });
});
test('les étapes : l\'intention, le premier nœud en détail, puis quatre fois les tours et un double nœud, et la fin', () => {
    guides.forEach(([c]) => {
        const s = C.guide(c);
        assert.equal(s[0].kind, 'intent');
        assert.equal(s.length, C.KNOT_STEPS.length + 10);
        assert.deepEqual(s.filter(x => x.kind === 'wind').map(x => x.n), c.windings);
        assert.deepEqual(s.filter(x => x.kind === 'knot').map(x => x.i), [1, 2, 3, 4]);
        s.forEach(x => assert.ok(x.title && x.text, x.id));
        if (c.groups) c.groups.forEach((q, i) => assert.equal(q.reduce((a, b) => a + b), c.windings[i]));
    });
});
