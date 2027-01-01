// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA FORÊT ET LE VERGER DE CHEVAT ===
// =========================================================================
// La forêt : les arbres nommés ensemble dans Yéchayahou 41:19 (cèdre, acacia, myrte, olivier, cyprès), le long d'un sentier.
// À RELIRE PAR UN RAV : l'identification des arbres du verset (« béroch » pour le cyprès, « chita » pour l'acacia), et les phrases text_cedar, text_cypress, text_acacia, text_myrtle, text_olive de ui/fr.json.
// Le verger : les sept espèces en rangées (Devarim 8:8), de part et d'autre du chemin rond.
// Le feuillage est fait de petits carrés où la carte graphique découpe des feuilles (js/yearWheelScene.js, matière `leaves`) : on les traverse ; les troncs, eux, arrêtent le marcheur.
// De loin, `far` remplace tout par des formes très simples.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, V = G.V, S = root.YearWheelScene, C = root.YearWheelCore, K = S.KIT, lin = root.AliyaGameScene.lin, { MAT, COL, soft, put, plate } = K, { sin, cos, PI, min, max, hypot, abs, floor, sqrt } = Math, TAU = PI * 2;
    const mix = (a, b, k) => a + (b - a) * k, random = seed => { let s = (seed * 7919 + 13) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
    const RANK = 10, half = u => u * Math.tan(C.SECTOR / 2), pick = (list, r) => list[floor(r * list.length) % list.length];
    // Les découpes : des aiguilles, des feuilles étroites, des feuilles ovales, des feuilles à cinq lobes, un feuillage très fin, des épis, des feuilles ovales et des fleurs blanches.
    const CUT = { needle: 0, narrow: 1, oval: 2, lobed: 3, fine: 4, ears: 5, flower: 6 };
    const hex = list => list.map(lin), TONE = {
        cedar: hex(['#3f6350', '#4b7059', '#35574a', '#567a5c']), cypress: hex(['#3b5136', '#465d3e', '#30452e']), acacia: hex(['#7d9440', '#8ba24a', '#6c8538']), olive: hex(['#72855f', '#84966f', '#5f7350', '#95a582']),
        myrtle: hex(['#3c7a35', '#4b8c3f', '#2f6a2e']), fig: hex(['#4f8a37', '#5f9a40', '#437a30']), pomegranate: hex(['#5b9238', '#6ea544', '#4a7f30']), vine: hex(['#5e9636', '#72a83f', '#4e842f'])
    };
    const BARK = { cedar: lin('#6b5444'), cypress: lin('#7d6350'), acacia: lin('#7a5a40'), olive: lin('#857767'), fruit: lin('#806a58') };

    // --- Ce qui sert à tous les arbres -----------------------------------------------------------------------------------------------------------------------------
    // Un carré de feuilles : son milieu, ses deux axes, sa clarté, son numéro (qui change le dessin) et sa découpe.
    function card(m, at, a, b, nor, n, cut) { const first = m.n, x = n % 400 * 8, y = cut * 8; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => m.vertex(V.add(at, V.add(V.mul(a, q[0]), V.mul(b, q[1]))), nor, x + q[0] * 1.5, y + q[1] * 1.5)); m.quad(first, first + 1, first + 2, first + 3); }
    // `n` carrés sur un œuf de feuillage : `c` son milieu, `r` ses trois rayons. Rend les milieux, pour y accrocher des fruits.
    function crown(m, c, r, n, w, cut, tones, rnd, flat) {
        const out = []; for (let k = 0; k < n; k++) {
            const y = 1 - 2 * (k + 0.5) / n, a = k * 2.39996 + rnd() * 0.5, q = sqrt(1 - y * y), d = [cos(a) * q, y, sin(a) * q], deep = 0.72 + 0.3 * rnd(), p = [c[0] + d[0] * r[0] * deep, c[1] + d[1] * r[1] * deep, c[2] + d[2] * r[2] * deep];
            const nor = V.norm([d[0] / r[0], d[1] / r[1] + 0.25 / r[1], d[2] / r[2]]), lay = flat ? V.norm([d[0] * 0.25 + (rnd() - 0.5) * 0.5, 1, d[2] * 0.25 + (rnd() - 0.5) * 0.5]) : V.norm([d[0] + (rnd() - 0.5) * 1.1, d[1] + (rnd() - 0.5) * 1.1, d[2] + (rnd() - 0.5) * 1.1]);
            const e = V.norm(V.cross(lay, abs(lay[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), f = V.cross(lay, e), s = w * (0.8 + rnd() * 0.45), t = rnd() * TAU, g = V.add(V.mul(e, cos(t)), V.mul(f, sin(t))), h = V.cross(lay, g);
            m.style(pick(tones, rnd()), MAT.leaves); card(m, p, V.mul(g, s), V.mul(h, s), nor, k + floor(rnd() * 300), cut); out.push([p, d]);
        }
        return out;
    }
    const branch = (m, a, b, r0, r1, sides, bow) => m.tube([a, V.add(V.mix(a, b, 0.5), [0, bow || 0, 0]), b], t => mix(r0, r1, t), sides || 5);

    // --- Les arbres de la forêt (taille 1 : en coudées) ----------------------------------------------------------------------------------------------------------------
    const TREES = {
        // Le cèdre du Liban : un grand tronc droit, et des étages de branches presque plates.
        cedar(m, rnd) {
            m.style(BARK.cedar, MAT.bark).tube([[0, -0.6, 0], [0, 0.8, 0], [0.1, 9, 0.1], [0, 19, 0], [0, 24, 0]], t => mix(1.35, 0.12, sqrt(t)) + (t < 0.1 ? 0.35 : 0), 9); const pads = [];
            for (let k = 0; k < 9; k++) { const t = k / 8, h = mix(6.5, 23, t), long = mix(8.2, 1.5, t) * (0.88 + rnd() * 0.2), n = k < 7 ? 5 : 4, turn = k * 0.9 + rnd(); for (let q = 0; q < n; q++) { const a = turn + q / n * TAU, l = long * (0.8 + rnd() * 0.3), tip = [cos(a) * l, h + 0.9 + rnd() * 0.5, sin(a) * l]; branch(m, [0, h - 0.4, 0], tip, mix(0.34, 0.1, t), 0.05, 3, 0.35); [0.45, 0.75, 1].forEach((d, j) => { if (d * l > 1.2 || j === 2) pads.push([V.mix([0, h, 0], tip, d), a, mix(1.75, 0.95, t) * (j === 2 ? 0.85 : 1)]); }); } }
            soft(m, () => pads.forEach((p, k) => { const lay = V.norm([(rnd() - 0.5) * 0.3, 1, (rnd() - 0.5) * 0.3]), e = V.norm(V.cross(lay, [sin(p[1]), 0.01, cos(p[1])])), f = V.cross(lay, e), out = V.norm([p[0][0] * 0.12, 1, p[0][2] * 0.12]); m.style(pick(TONE.cedar, rnd()), MAT.leaves); card(m, V.add(p[0], [0, 0.25, 0]), V.mul(e, p[2]), V.mul(f, p[2] * 1.2), out, k * 3, CUT.needle); if (k % 2) card(m, V.add(p[0], [0, -0.1, 0]), V.mul(V.norm(V.add(e, [0, 0.35, 0])), p[2]), V.mul(V.norm(V.add(f, [0, -0.3, 0])), p[2]), out, k * 3 + 1, CUT.needle); }));
        },
        // Le cyprès : une flamme verte, serrée contre son tronc.
        cypress(m, rnd) {
            const wide = h => 1.75 * Math.pow(sin(PI * min(1, 0.12 + 0.88 * (h - 1) / 17.5)), 0.75) * (1 - 0.25 * (h - 1) / 17.5);
            m.style(BARK.cypress, MAT.bark).tube([[0, -0.6, 0], [0, 2.5, 0]], 0.42, 7); m.style(lin('#1d3820'), MAT.bark).lathe(0, 0, [0, 0.06, 0.16, 0.32, 0.5, 0.68, 0.85, 1].map(t => { const h = mix(1, 18, t); return [t === 0 || t === 1 ? 0 : wide(h) * 0.84, h]; }), 9);
            soft(m, () => { for (let k = 0; k < 118; k++) { const h = mix(1.2, 17.7, (k + rnd() * 0.8) / 118), a = k * 2.39996, d = [cos(a), 0, sin(a)], r = wide(h), side = [-sin(a), 0, cos(a)], tip = (rnd() - 0.5) * 0.9, up = V.norm([d[0] * 0.3 + side[0] * tip, 1, d[2] * 0.3 + side[2] * tip]), s = 0.62 + 0.25 * r / 1.75; m.style(pick(TONE.cypress, rnd()), MAT.leaves); card(m, [d[0] * r * 0.96, h, d[2] * r * 0.96], V.mul(side, s * 1.05), V.mul(up, s * 1.15), V.norm([d[0], 0.25, d[2]]), k, CUT.fine); } });
        },
        // L'acacia : un tronc qui se divise bas, et un parasol très plat.
        acacia(m, rnd) {
            m.style(BARK.acacia, MAT.bark).tube([[0, -0.6, 0], [0.15, 1.5, 0], [0.5, 3.4, 0.2]], t => mix(0.62, 0.42, t), 7); const tops = [];
            for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + rnd() * 0.5, l = 2.7 + rnd() * 1.1, tip = [0.5 + cos(a) * l, 8 + rnd() * 0.7, 0.2 + sin(a) * l]; branch(m, [0.45, 3.2, 0.18], tip, 0.27, 0.08, 4, 0.5); tops.push(tip); for (let q = -1; q < 2; q += 2) branch(m, V.mix([0.45, 3.2, 0.18], tip, 0.62), [0.5 + cos(a + q * 0.45) * (l + 1.3), 8.5, 0.2 + sin(a + q * 0.45) * (l + 1.3)], 0.11, 0.04, 3, 0.2); }
            soft(m, () => { tops.forEach(p => crown(m, V.add(p, [0, 0.6, 0]), [2.9, 0.65, 2.9], 17, 1.05, CUT.fine, TONE.acacia, rnd, true)); crown(m, [0.5, 9.2, 0.2], [3, 0.6, 3], 18, 1.1, CUT.fine, TONE.acacia, rnd, true); });
        },
        // L'olivier : un vieux tronc tordu, un feuillage argenté. `fruit` : des olives, dans le verger.
        olive(m, rnd, fruit) {
            const s0 = rnd() * 6; m.style(BARK.olive, MAT.bark).sheet((u, v) => { const a = u * TAU, h = mix(-0.5, 3.1, v), r = 0.72 + 0.17 * sin(a * 3 + h * 1.5 + s0) + 0.08 * sin(a * 7 - h) + 0.55 * Math.exp(-max(0, h) / 0.45) + 0.18 * v; return [cos(a) * r + 0.25 * sin(h + s0), h, sin(a) * r + 0.2 * cos(h * 1.2 + s0)]; }, 16, 8);
            const foot = [0.25 * sin(3 + s0), 2.9, 0.2 * cos(3.5 + s0)], lobes = []; m.ball(foot[0], foot[1] + 0.1, foot[2], 0.84, 9, 0.6); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + s0, l = k === 4 ? 0.3 : 1.9 + rnd() * 0.5, tip = [cos(a) * l, k === 4 ? 6.6 : 5 + rnd() * 0.8, sin(a) * l]; branch(m, foot, tip, 0.33, 0.1, 5, 0.2); lobes.push(tip); }
            fruited(m, lobes, [1.75, 1.35, 1.75], 24, 0.72, CUT.narrow, TONE.olive, rnd, fruit ? 6 : 0, (x, y, z, k) => grain(m.style(k % 3 ? lin('#5b6b2a') : lin('#3a2a3c'), MAT.fruit), x, y, z, 0.17, 1.35));
        },
        // Le myrte : un buisson serré, aux petites fleurs blanches.
        myrtle(m, rnd) {
            m.style(lin('#234a22'), MAT.bark).lathe(0, 0, [[0, -0.3], [0.75, -0.3], [1.12, 0.7], [0.95, 1.7], [0.45, 2.35], [0, 2.5]], 8);
            soft(m, () => crown(m, [0, 1.25, 0], [1.5, 1.5, 1.5], 46, 0.5, CUT.flower, TONE.myrtle, rnd));
        },
        // Le figuier : de grandes feuilles découpées ; le grenadier : de petites feuilles ovales.
        fig(m, rnd) { orchardTree(m, rnd, 2.2, [[0, 5, 0]], [1.9, 1.5, 1.9], 22, 0.95, CUT.lobed, TONE.fig, 5, (x, y, z) => m.style(lin('#5a2b52'), MAT.fruit).lathe(x, z, [[0, y - 0.36], [0.2, y - 0.31], [0.31, y - 0.14], [0.27, y + 0.04], [0.12, y + 0.24], [0, y + 0.42]], 9)); },
        pomegranate(m, rnd) { orchardTree(m, rnd, 1.9, [[0, 4.9, 0]], [1.7, 1.4, 1.7], 24, 0.72, CUT.oval, TONE.pomegranate, 5, (x, y, z) => m.style(lin('#c22a1e'), MAT.fruit).lathe(x, z, [[0.15, y - 0.56], [0.09, y - 0.38], [0.38, y - 0.1], [0.3, y + 0.24], [0, y + 0.36]], 7)); }
    };
    const grain = (m, x, y, z, r, tall) => m.lathe(x, z, [[0, y - r * tall], [r * 1.05, y], [0, y + r * tall]], 5);
    // Des œufs de feuillage, et des fruits accrochés à leurs feuilles, du côté du dehors.
    function fruited(m, lobes, r, n, w, cut, tones, rnd, fruits, draw) {
        soft(m, () => lobes.forEach((c, q) => { const spots = crown(m, c, r, n, w, cut, tones, rnd); let left = fruits; for (let k = 2; k < spots.length && left > 0; k++) { const p = spots[k][0], d = spots[k][1]; if (d[1] > 0.55 || lobes.some((o, j) => j !== q && hypot((p[0] - o[0]) / r[0], (p[1] - o[1]) / r[1], (p[2] - o[2]) / r[2]) < 0.85)) continue; left--; draw(p[0] + d[0] * 0.18, p[1] - 0.1, p[2] + d[2] * 0.18, k); } }));
    }
    function orchardTree(m, rnd, fork, lobes, r, n, w, cut, tones, fruits, draw) {
        m.style(BARK.fruit, MAT.bark).tube([[0, -0.6, 0], [0.05, 0.3, 0], [0.1, fork, 0]], t => mix(0.55, 0.36, t), 8); const turn = rnd() * 6; for (let k = 0; k < 4; k++) { const a = turn + k / 4 * TAU; lobes.push([cos(a) * 1.75, 3.9 + rnd() * 0.5, sin(a) * 1.75]); } lobes.forEach(p => branch(m, [0.1, fork - 0.15, 0], p, 0.24, 0.07, 5, 0.1));
        fruited(m, lobes, r, n, w, cut, tones, rnd, fruits, draw);
    }
    // Un pied de vigne sur son fil : deux piquets, un cep, des feuilles et des grappes qui pendent.
    function vine(m, rnd) {
        m.style(COL.wood, MAT.wood); [-4.6, 4.6].forEach(x => m.rod([x, -0.4, 0], [x, 4.6, 0], 0.17, 6)); [2.6, 4.3].forEach(y => m.rod([-4.7, y, 0], [4.7, y, 0], 0.05, 4));
        m.style(BARK.fruit, MAT.bark).tube([[0, -0.5, 0.1], [0.15, 1.2, -0.05], [0, 2.5, 0]], t => mix(0.3, 0.2, t), 6); [-1, 1].forEach(s => m.tube([[0, 2.4, 0], [s * 1.6, 2.75, 0.05], [s * 4.4, 2.7, 0]], t => mix(0.16, 0.07, t), 5).tube([[s * 1.4, 2.7, 0], [s * 2, 3.7, 0.1], [s * 3.6, 4.3, 0]], t => mix(0.1, 0.05, t), 4));
        soft(m, () => { for (let k = 0; k < 66; k++) { const x = mix(-4.5, 4.5, (k + 0.5) / 66), y = 2.5 + rnd() * 2.3, s = k % 2 ? 1 : -1, lay = V.norm([(rnd() - 0.5) * 0.9, 0.35 + rnd() * 0.4, s]), e = V.norm(V.cross([0, 1, 0], lay)), f = V.cross(lay, e), w = 0.62 + rnd() * 0.25; m.style(pick(TONE.vine, rnd()), MAT.leaves); card(m, [x, y, s * (0.2 + rnd() * 0.4)], V.mul(e, w), V.mul(f, w), V.norm([0, 0.5, s]), k * 2, CUT.lobed); } });
        [-3.4, -1.9, 1.2, 2.8].forEach((x, q) => { const s = q % 2 ? 1 : -1; m.style(lin('#4b1f4a'), MAT.fruit); for (let k = 0; k < 14; k++) { const t = k / 14, a = k * 2.4, r = 0.3 * (1 - t * 0.8); grain(m, x + cos(a) * r, 2.65 - t * 1.05, s * 0.3 + sin(a) * r, 0.16, 1); } });
    }
    // Un champ d'épis, en rangs serrés : chaque carré debout porte une douzaine de tiges. `hole` : un creux où l'on voit ce qu'il y a à ramasser.
    function field(m, u0, u1, v0, v1, tones, hole, seed) {
        const rnd = random(seed); soft(m, () => { let n = 0; for (let u = u0; u < u1; u += 1.5) for (let v = v0; v < v1; v += 2.1) { const pu = u + rnd() * 0.9, pv = v + rnd() * 0.9; if (hypot(pu - hole[0], pv - hole[1]) < 3.4 || abs(pv) > half(pu) - 6) continue; const a = (rnd() - 0.5) * 1.5, h = 1.35 + rnd() * 0.25, y = C.monthGround(RANK, pu, pv); m.style(pick(tones, rnd()), MAT.leaves); card(m, [pv, y + h - 0.15, -pu], [cos(a) * 1.45, 0, sin(a) * 1.45], [(rnd() - 0.5) * 0.25, h, (rnd() - 0.5) * 0.25], V.norm([0.1, 1, 0.3]), n++, CUT.ears); } });
    }

    // --- Le plan du mois ------------------------------------------------------------------------------------------------------------------------------------------------
    // Le sentier : du chemin rond au pied de l'amandier, en passant sous les arbres. [u, v].
    const BENDS = [[309, 57], [325, 56], [341, 65], [356, 79], [374, 87], [392, 81], [399, 66], [391, 51], [377, 41], [364, 31]], WIDE = 2.3;
    const PATH = []; for (let k = 0; k < BENDS.length - 1; k++) for (let j = 0; j < 8; j++) { const t = j / 8, p = [-1, 0, 1, 2].map(d => BENDS[max(0, min(BENDS.length - 1, k + d))]), f = q => 0.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t * t * t); PATH.push([f(0), f(1)]); } PATH.push(BENDS[BENDS.length - 1]);
    const offPath = (u, v) => PATH.reduce((d, p) => min(d, hypot(p[0] - u, p[1] - v)), 1e9);
    // Les écriteaux : [lieu, nom hébreu, point du sentier, côté]. L'arbre nommé est juste derrière.
    const NAMED = [['cypress', 'ברוש', 9, 1], ['myrtle', 'הדס', 21, -1], ['cedar', 'ארז', 34, 1], ['acacia', 'שיטה', 50, -1], ['olive', 'זית', 64, 1]].map(q => { const a = PATH[q[2] - 1], b = PATH[q[2] + 1], l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * q[3], (b[0] - a[0]) / l * q[3]], p = PATH[q[2]], at = d => [p[0] + n[0] * d, p[1] + n[1] * d]; return { id: q[0], he: q[1], path: p, sign: at(4.2), tree: at(q[0] === 'myrtle' ? 7 : 8.8), yaw: (c => Math.atan2(-(at(4.2)[1] - c[1]), at(4.2)[0] - c[0]))(PATH[q[2] - 4]) }; });
    // Ce que chaque arbre prend de place au sol, et autour de lui.
    const ROOM = { cedar: 5.2, cypress: 3, acacia: 4.4, olive: 4.2, myrtle: 2.1 }, STEM = { cedar: 1.7, cypress: 1.9, acacia: 0.9, olive: 1.5, myrtle: 1.3 };
    const FOREST = (() => {
        const rnd = random(5), out = NAMED.map((q, k) => ({ kind: q.id, u: q.tree[0], v: q.tree[1], size: 1.12, seed: k + 1 }));
        const fits = (kind, u, v) => u > 317 && u < 411 && v > 27 && v < half(u) - 8 && hypot(u - 366, v) > 31 && hypot(u - 402, v - 24) > 9 && offPath(u, v) > WIDE + STEM[kind] + 1.1 && NAMED.every(q => hypot(q.sign[0] - u, q.sign[1] - v) > STEM[kind] + 2.6 && hypot((q.sign[0] + q.path[0]) / 2 - u, (q.sign[1] + q.path[1]) / 2 - v) > STEM[kind] + 2.2) && out.every(t => hypot(t.u - u, t.v - v) > max((ROOM[kind] + ROOM[t.kind]) * (kind === 'myrtle' || t.kind === 'myrtle' ? 0.62 : 0.86), STEM[kind] + STEM[t.kind] + 2.2));
        // L'allée de cyprès, à l'entrée ; puis le reste : les cèdres au fond, les acacias vers la clairière, les myrtes au bord du sentier.
        [3, 6, 12, 15].forEach(k => [-1, 1].forEach(s => { const a = PATH[k - 1], b = PATH[k + 1], l = hypot(b[0] - a[0], b[1] - a[1]), u = PATH[k][0] - (b[1] - a[1]) / l * 6 * s, v = PATH[k][1] + (b[0] - a[0]) / l * 6 * s; if (fits('cypress', u, v)) out.push({ kind: 'cypress', u, v, size: 1 + rnd() * 0.15, seed: 20 + k * 2 + s }); }));
        const want = { cedar: 15, olive: 8, acacia: 11, cypress: 22, myrtle: 46 };
        Object.keys(want).forEach(kind => { for (let k = 0, n = 0; k < 2600 && n < want[kind]; k++) { const u = 314 + rnd() * 98, v = 26 + rnd() * 80, deep = (u - 314) / 98 + v / 105; if ((kind === 'cedar' && deep < 1.05) || (kind === 'acacia' && (v > 62 || u < 345)) || (kind === 'olive' && deep > 1.25) || (kind === 'myrtle' && k < 1500 && offPath(u, v) > 8) || !fits(kind, u, v)) continue; n++; out.push({ kind, u, v, size: 0.82 + rnd() * 0.3, seed: 100 + out.length }); } });
        return out;
    })();
    const rows = (kind, us, vs, room) => [].concat(...us.map((u, a) => vs.map((v, b) => ({ kind, u: u + 0.7 * sin(a * 3 + b * 5), v: v + 0.7 * cos(a * 4 + b * 3), size: 0.95 + 0.12 * abs(sin(a * 2 + b * 7)), seed: 300 + a * 20 + b + kind.length * 100 })))).filter(t => abs(t.v) < half(t.u) - (room || 9));
    const ORCHARD = [].concat(rows('fig', [233, 250], [-27, -39, -51]), rows('pomegranate', [262, 274], [-26, -38, -50, -62]), rows('olive', [322, 336, 350], [-37, -50, -63, -76]), rows('palm', [369, 389, 408], [-47, -64, -81, -98]), [238, 249, 263, 274].reduce((l, u) => l.concat([29, 40, 51].filter(v => v < half(u) - 11).map(v => ({ kind: 'vine', u, v, size: 1, seed: u + v }))), []));

    // --- Ce que l'on voit de près ------------------------------------------------------------------------------------------------------------------------------------------
    const plant = (on, t) => on(s => { if (t.kind === 'palm') { const p = S.palm(1 + t.seed % 2)(); put(s, q => { q.v = p.v.slice(); q.i = p.i.slice(); q.n = p.n; }, [0, 0, 0], { size: t.size }); } else put(s, q => (t.kind === 'vine' ? vine(q, random(t.seed)) : TREES[t.kind](q, random(t.seed), t.fruit)), [0, 0, 0], { size: t.size }); }, t.u, t.v, t.kind === 'vine' ? 0 : t.seed * 1.7);
    function forest(m, on) {
        FOREST.forEach(t => plant(on, t));
        // Le sentier : de la terre battue, posée sur le relief.
        soft(m, () => { m.style([1, 1, 1], MAT.trail); const first = m.n, n = 6; PATH.forEach((p, k) => { const a = PATH[max(0, k - 1)], b = PATH[min(PATH.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), w = WIDE * 1.35; for (let q = 0; q <= n; q++) { const d = (q / n - 0.5) * 2 * w, u = p[0] - (b[1] - a[1]) / l * d, v = p[1] + (b[0] - a[0]) / l * d; m.vertex([v, C.monthGround(RANK, u, v) + 0.06, -u], [0, 1, 0], d / w, k); } }); for (let k = 0; k < PATH.length - 1; k++) for (let q = 0; q < n; q++) { const o = first + k * (n + 1) + q; m.quad(o, o + 1, o + n + 2, o + n + 1); } });
        NAMED.forEach(q => on(s => { s.style(COL.wood, MAT.wood); [-1.5, 1.5].forEach(x => s.box(x - 0.14, -0.3, -0.14, x + 0.14, 2.6, 0.14, 0.04)); put(s, p => plate(p, q.he, 3.4), [0, 2.35, 0.2], {}); put(s, p => plate(p, q.he, 3.4), [0, 2.35, -0.2], { yaw: PI }); }, q.sign[0], q.sign[1], q.yaw));
        // Les feuilles tombées, à plat.
        const rnd = random(77), tones = hex(['#8a6a3a', '#a07c40', '#6f6a35', '#7d5a34']); soft(m, () => { for (let k = 0; k < 420; k++) { const t = FOREST[floor(rnd() * FOREST.length)], a = rnd() * TAU, r = 1.5 + rnd() * 5, u = t.u + cos(a) * r, v = t.v + sin(a) * r, w = 0.45 + rnd() * 0.35, b = rnd() * TAU, e = [cos(b) * w, sin(b) * w], y = (du, dv) => C.monthGround(RANK, u + du, v + dv) + 0.05; m.style(tones[k % 4], MAT.leaves); const first = m.n; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { const du = e[0] * q[0] - e[1] * q[1], dv = e[1] * q[0] + e[0] * q[1]; m.vertex([v + dv, y(du, dv), -(u + du)], [0, 1, 0], k % 400 * 8 + q[0] * 1.5, 16 + q[1] * 1.5); }); m.quad(first, first + 1, first + 2, first + 3); } });
    }
    const INNER = ORCHARD.filter(t => t.u < C.R.path), OUTER = ORCHARD.filter(t => t.u > C.R.path);
    function orchard(m, on) { OUTER.forEach(t => plant(on, t.kind === 'olive' ? Object.assign({ fruit: true }, t) : t)); }
    function garden(m, on) {
        INNER.forEach(t => plant(on, t));
        field(m, 188, 222, 22, 48, hex(['#d59f3e', '#dcae52', '#c9923a']), [203, 34], 3); field(m, 188, 222, -48, -22, hex(['#d8bd72', '#e2cb86', '#cdb066']), [203, -36], 4);
    }

    // --- De loin ------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Les mêmes arbres aux mêmes places, en quelques facettes.
    const SHAPES = {
        cedar: [['cedar', [[0, 5.5], [7.5, 7], [3.6, 11], [5.4, 12], [2.4, 16.5], [3.4, 17.5], [0, 24.5]]]], cypress: [['cypress', [[0, 1], [1.5, 4], [1.8, 9], [1, 15], [0, 18]]]], acacia: [['acacia', [[0, 8], [5, 8.4], [3.5, 9.6], [0, 9.9]]]], olive: [['olive', [[0, 3.6], [3.2, 4.6], [3, 6.2], [0, 8]]]],
        myrtle: [['myrtle', [[0, 0], [1.5, 1], [0, 2.7]]]], fig: [['fig', [[0, 2.4], [3.2, 3.8], [2.3, 5.8], [0, 6.5]]]], pomegranate: [['pomegranate', [[0, 2.4], [3, 3.8], [2.2, 5.6], [0, 6.3]]]], palm: [['cedar', [[0, 8], [3.6, 7.6], [2, 9.8], [0, 10.4]]]]
    };
    function far(list) {
        const m = new M(); list.forEach(t => { const y = C.monthGround(RANK, t.u, t.v); put(m, s => {
            if (t.kind === 'vine') { s.style(TONE.vine[0], MAT.leaf).box(-4.5, 2.4, -0.5, 4.5, 4.7, 0.5); return; }
            if (t.kind !== 'myrtle' && t.kind !== 'cypress') s.style(BARK.fruit, MAT.wood).tube([[0, 0, 0], [0, t.kind === 'cedar' ? 7 : t.kind === 'acacia' || t.kind === 'palm' ? 8.3 : 4, 0]], t.kind === 'cedar' ? 1 : 0.45, 4);
            SHAPES[t.kind].forEach(q => s.style(TONE[q[0]][0], MAT.leaf).lathe(0, 0, q[1], t.kind === 'cedar' ? 7 : 6));
        }, [t.v, y, -t.u], { size: t.size, yaw: t.kind === 'vine' ? 0 : t.seed }); });
        return m;
    }

    Object.assign(S.NEAR, { 'Shevat:forest': forest, 'Shevat:orchard': orchard, 'Shevat:garden': garden });
    // `FAR` : ce qui tient la place d'un morceau de `NEAR` tant qu'il n'est pas là.
    Object.assign(S, { FAR: { 'Shevat:forest': () => far(FOREST), 'Shevat:orchard': () => far(OUTER), 'Shevat:garden': () => far(INNER) }, FOREST, ORCHARD, TRAIL: { path: PATH, wide: WIDE, off: offPath, named: NAMED }, TREES });
}(typeof self !== 'undefined' ? self : this));
