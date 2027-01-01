// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LES ARBRES DE CHEVAT ===
// =========================================================================
// L'amandier en fleur : un tronc noueux, des branches qui se divisent jusqu'aux rameaux, et des bouquets de fleurs à cinq pétales le long des rameaux.
// Un bouquet est un petit carré : c'est la carte graphique qui y découpe neuf fleurs (js/yearWheelScene.js, matière `bloom`). L'arbre reste donc léger.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, V = G.V, S = root.YearWheelScene, C = root.YearWheelCore, K = S.KIT, lin = root.AliyaGameScene.lin, { MAT } = K, { sin, cos, PI, min, max, hypot, sqrt } = Math, TAU = PI * 2;
    const mix = (a, b, k) => a + (b - a) * k, random = seed => { let s = seed * 7919 % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
    const BARK = lin('#8d7462'), TWIG = lin('#75594b'), PETALS = ['#fdf3f4', '#fbe6ea', '#f8d5de', '#f3c0cf'].map(lin);

    // Un bouquet, ou des pétales tombés : le carré (centre, deux axes) et sa clarté (`nor`, tournée vers le dehors de l'arbre). vUv : de -1,5 à 1,5, avec un numéro qui change le dessin.
    function spray(m, at, a, b, nor, n) { const first = m.n; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => m.vertex(V.add(at, V.add(V.mul(a, q[0]), V.mul(b, q[1]))), nor, n * 8 + q[0] * 1.5, q[1] * 1.5)); m.quad(first, first + 1, first + 2, first + 3); }

    // Le milieu du tronc à la hauteur h : il penche et se tord un peu.
    const axis = o => { const s = o.size, lean = h => [1.5 * s * sin(h / s * 0.17 + o.seed), 1.1 * s * sin(h / s * 0.23 + 1 + o.seed)], foot = lean(0); return h => { const q = lean(h); return [q[0] - foot[0], h, q[1] - foot[1]]; }; };
    // `o` : { size : la taille ; limbs : les maîtresses branches ; levels : combien de fois elles se divisent ; seed ; dense : bouquets par unité de rameau ; spray : la demi-largeur d'un bouquet }.
    function almond(m, o) {
        const s = o.size, rnd = random(o.seed), fork = 11 * s, at = axis(o);
        // Le tronc : des côtes qui tournent, des bosses, et le pied qui s'élargit en racines.
        m.style(BARK, MAT.bark).sheet((u, v) => {
            const a = u * TAU, h = mix(-1.2 * s, fork + 1.2 * s, v), c = at(h), foot = Math.exp(-max(0, h) / (1.25 * s)), ribs = 0.2 * sin(a * 5 + h / s * 0.3) + 0.1 * sin(a * 11 - h / s * 0.5), r = s * (2.15 + ribs + 0.25 * sin(h / s * 0.9 + a) + foot * (1.7 + 1.1 * cos(a * 5 + o.seed)) + 0.5 * smooth(0.75, 1, v)) * (v > 0.96 ? sqrt(max(0, 1 - (v - 0.96) / 0.04)) : 1);
            return [c[0] + cos(a) * r, h, c[2] + sin(a) * r];
        }, o.levels > 3 ? 40 : 15, o.levels > 3 ? 26 : 8);
        // Le cœur du bois, que l'on ne voit pas : sans lui, en sautant sur une racine, on entrerait dans le tronc creux.
        if (o.levels > 3) [1.75, 1.15, 0.5].forEach(r => m.tube([0, 1, 2, 3, 4, 5, 6].map(k => at(fork * k / 6)), r * s, 8));
        const twigs = [];
        // Une branche : elle ondule, cherche la lumière, puis se divise. `r` : sa grosseur au départ.
        function grow(p, dir, len, r, level) {
            const pts = [p], n = level < 2 ? 5 : level < o.levels ? 3 : 2, kids = []; let d = dir, q = p;
            for (let k = 0; k < n; k++) { const wild = 0.2 + level * 0.05; d = V.norm([d[0] + (rnd() - 0.5) * wild * 2, d[1] + (rnd() - 0.42) * wild + 0.05, d[2] + (rnd() - 0.5) * wild * 2]); q = V.add(q, V.mul(d, len / n)); pts.push(q); if (k > 0 && k < n - 1) kids.push([q, d, k]); }
            const thin = level >= o.levels ? 0.35 : 0.62; m.style(level < 2 ? BARK : TWIG, MAT.bark).tube(pts, t => r * mix(1, thin, t), (o.levels > 3 ? [10, 8, 5, 3, 3] : [6, 4, 3, 3])[level]);
            if (level < 2) m.ball(q[0], q[1], q[2], r * 0.64, 7);   // un nœud, d'où partent les branches suivantes
            if (level >= o.levels - 2) twigs.push([pts, level]);
            if (level >= o.levels) return;
            // Au bout, deux ou trois branches ; en chemin, une plus petite.
            const ends = level < 1 ? 3 : 2, turn = rnd() * TAU; for (let k = 0; k < ends; k++) split(q, d, turn + k / ends * TAU, 0.42 + rnd() * 0.3, len * (0.7 + rnd() * 0.14), r * (k ? 0.52 : 0.62), level + 1);
            kids.filter((x, k) => k % 2 === 0).forEach(x => split(x[0], x[1], rnd() * TAU, 0.75 + rnd() * 0.3, len * 0.6, r * 0.42, level + 1));
        }
        function split(p, d, turn, open, len, r, level) { const e = V.norm(V.cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), f = V.cross(d, e), w = V.add(V.mul(e, cos(turn)), V.mul(f, sin(turn))); let g = V.norm(V.add(V.mul(d, cos(open)), V.mul(w, sin(open)))); if (g[1] < -0.12) g = V.norm([g[0], -0.12, g[2]]); grow(p, g, len, r, level); }
        for (let k = 0; k < o.limbs; k++) { const a = k / o.limbs * TAU + o.seed, up = k % 2 ? 0.95 : 0.62, h = fork - (k % 3) * 0.9 * s; grow(at(h), V.norm([cos(a), up, sin(a)]), 10.5 * s, 1.35 * s, 0); }
        grow(at(fork), V.norm([0.15, 1, -0.1]), 10 * s, 1.4 * s, 0);
        // Les fleurs, serrées le long des rameaux, un peu plus roses vers le cœur de l'arbre.
        const heart = V.add(at(fork), [0, 9 * s, 0]); let n = 0;
        twigs.forEach(t => { const pts = t[0]; for (let k = 0; k < pts.length - 1; k++) {
            const a = pts[k], b = pts[k + 1], count = V.len(V.sub(b, a)) * o.dense * (t[1] === o.levels ? 1 : t[1] === o.levels - 1 ? 0.7 : 0.3);
            for (let j = rnd() < count % 1 ? -1 : 0; j < Math.floor(count); j++) {
                const c = V.add(V.mix(a, b, rnd()), V.mul([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], o.spray * 1.3)), out = V.norm(V.sub(c, heart)), q = V.norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), e = V.norm(V.cross(q, V.add(out, [0.01, 0.02, 0.03]))), f = V.cross(q, e), w = o.spray * (0.75 + rnd() * 0.5), far = V.len(V.sub(c, heart)) / (22 * s);
                m.style(PETALS[max(0, min(3, Math.floor(3.4 - far * 2.6 + rnd() * 1.2)))], MAT.bloom); spray(m, c, V.mul(e, w), V.mul(f, w), V.norm([out[0], out[1] + 0.45, out[2]]), n++ % 500);
            }
        } });
        return m;
    }
    // Les pétales tombés, à plat sous un arbre planté en (u, v) du mois i : serrés au pied, rares plus loin.
    function fallen(m, i, u, v, reach, n, seed) {
        const rnd = random(seed); for (let k = 0; k < n; k++) { const a = rnd() * TAU, r = reach * (0.16 + 0.84 * Math.pow(rnd(), 0.75)), x = v + cos(a) * r, z = -u + sin(a) * r, y = h => C.monthGround(i, -h[1], h[0]), t = rnd() * TAU, w = 0.34 + rnd() * 0.26, e = [cos(t) * w, 0, sin(t) * w], f = [-sin(t) * w, 0, cos(t) * w];
            const lift = q => V.add([x, y([x, z]) + 0.05, z], [q[0], y([x + q[0], z + q[2]]) - y([x, z]), q[2]]), first = m.n; m.style(PETALS[k % 4], MAT.bloom); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => m.vertex(lift(V.add(V.mul(e, q[0]), V.mul(f, q[1]))), [0, 1, 0], (k % 500) * 8 + q[0] * 1.5, q[1] * 1.5)); m.quad(first, first + 1, first + 2, first + 3); }
        return m;
    }
    const smooth = C.smooth, GIANT = { size: 1, limbs: 5, levels: 4, seed: 3, dense: 1.15, spray: 1.15 }, SMALL = { size: 0.36, limbs: 4, levels: 3, dense: 1.7, spray: 0.66 };
    // L'arbre géant du 15 Chevat, et les jeunes amandiers.
    Object.assign(S, { almond, fallen, giantAxis: h => axis(GIANT)(h), giantAlmond: m => almond(m, GIANT), youngAlmond: (m, seed) => almond(m, Object.assign({ seed }, SMALL)) });
}(typeof self !== 'undefined' ? self : this));
