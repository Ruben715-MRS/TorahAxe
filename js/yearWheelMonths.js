// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LE DÉCOR DES ONZE MOIS, D'IYAR À ADAR ===
// =========================================================================
// Les quêtes et leurs positions sont dans js/yearWheelQuests.js ; les grands objets que l'on voit de loin, dans js/yearWheelScene.js (`month`). Ici, ce que l'on regarde de près :
//  - NEAR[mois]() : le détail du mois, fabriqué à l'approche ; tout y est solide, sauf ce qui est déclaré souple (`soft`).
//  - ITEMS[nom]() : un objet à ramasser, ou ce qui s'allume.  - AFTER[mois]() : ce qui apparaît quand le mois est accompli (on passe au travers).
// Chaque mois est dessiné au nord : x = v, z = -u ; +z regarde vers la place.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, C = root.YearWheelCore, Q = root.YearWheelQuests, S = root.YearWheelScene, A = root.AliyaGameScene, K = S.KIT, lin = A.lin;
    const { put, plate, scroll, goblet, candle, tablets, crown, sheaf, matsa, soft, COL, MAT } = K, { sin, cos, PI, abs, min, max, hypot } = Math, TAU = PI * 2, noise = C.noise, smooth = C.smooth;
    const mix = (a, b, k) => a + (b - a) * k, COLS = { bark: A.COL.bark, wool: lin('#c9b79c'), blue: lin('#2f5f9e'), grass: lin('#7f9a45'), earth: lin('#6b4a2e'), night: [0.02, 0.013, 0.01] };
    const rank = id => C.MONTHS.findIndex(m => m.id === id.split(':')[0]), random = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

    // --- Des objets qui servent partout ----------------------------------------------------------------------------------------------------------------------------------
    // Une stèle : la dalle, son nom gravé, quelques lignes, et une coupe en haut pour la lumière.
    const TOP = { stele: 6.5, lantern: 5.35 };
    function stele(m, name) {
        m.style(COL.pale, MAT.plaster).box(-2.7, -1, -1.3, 2.7, 0.9, 1.3, 0.2).box(-2.05, 0.8, -0.5, 2.05, 5.6, 0.5, 0.25);
        put(m, s => plate(s, name, 3.5), [0, 4.55, 0.58], {});
        m.style(lin('#6d604c'), MAT.plain); [3.3, 2.8, 2.3, 1.8].forEach((y, k) => m.box(-1.45, y, 0.48, k === 3 ? 0.5 : 1.45, y + 0.16, 0.54));
        return m.style(COL.brass, MAT.gold).lathe(0, 0, [[0.5, 5.5], [0.3, 5.8], [0.9, 6.2], [1, 6.5], [0.8, 6.45], [0, 6.2]], 14);
    }
    function lantern(m) {
        m.style(COL.dark, MAT.wood).lathe(0, 0, [[0.9, 0], [0.8, 0.5], [0.28, 0.8], [0.24, 4.6], [0, 4.7]], 10).style(COL.brass, MAT.gold).lathe(0, 0, [[0, 4.6], [0.95, 4.7], [0.95, 4.95], [0.7, 5]], 12).lathe(0, 0, [[0.8, 6.9], [1.05, 7], [0.5, 7.7], [0.15, 8.1], [0, 8.2]], 12);
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; m.rod([cos(a) * 0.8, 4.9, sin(a) * 0.8], [cos(a) * 0.8, 7, sin(a) * 0.8], 0.07, 5); }
        return m;
    }
    // Le panneau du 3 Tamouz : la photo du Rabbi de Loubavitch et sa légende (l'image vient de l'écran, js/app/year-wheel.js), dans un cadre doré, sur un socle de pierre.
    const portrait = m => panel(m, C.HILOULA);
    function panel(m, H) {
        const w = H.w / 2, y = H.low, top = y + H.h, e = 0.4;
        m.style(COL.pale, MAT.stone).box(-w - 1.4, -1, -1.5, w + 1.4, 0.7, 1.5, 0.15).box(-w - 0.8, 0.7, -1, w + 0.8, y - e, 1, 0.12);
        m.style(COL.wood, MAT.wood).box(-w - e, y - e, -0.45, w + e, top + e, 0, 0.08);
        m.style(COL.brass, MAT.gold).box(-w - e, y - e, -0.05, w + e, y, 0.35, 0.08).box(-w - e, top, -0.05, w + e, top + e, 0.35, 0.08).box(-w - e, y, -0.05, -w, top, 0.35, 0.08).box(w, y, -0.05, w + e, top, 0.35, 0.08);
        return m.style([1, 1, 1], MAT.photo).sheet((a, b) => [mix(-w, w, a), mix(y, top, b), 0.1], 1, 1, (a, b) => [mix(H.uv[0] + 0.002, H.uv[2] - 0.002, a), mix(H.uv[3] - 0.002, H.uv[1] + 0.002, b)]);
    }
    // La grande lampe où se fait le geste final des mois de jeûne.
    function greatLamp(m) {
        m.style(COL.pale, MAT.paving).lathe(0, 0, [[0, 0.35], [7.5, 0.35], [7.7, 0]].reverse(), 26); m.style(COL.pale, MAT.stone).lathe(0, 0, [[2.6, 0], [2.6, 1], [1.2, 1.5], [1, 3.6], [1.9, 4.2], [1.9, 4.7], [0, 4.8]], 18);
        return m.style(COL.brass, MAT.gold).lathe(0, 0, [[0.9, 4.7], [0.6, 5.1], [2.2, 5.8], [2.7, 6.5], [2.4, 6.5], [1.8, 6], [0, 5.8]], 22);
    }
    function table(m, w, d, h, cloth) {
        m.style(COL.wood, MAT.wood); [-1, 1].forEach(a => [-1, 1].forEach(b => m.box(a * (w / 2 - 0.5) - 0.25, 0, b * (d / 2 - 0.5) - 0.25, a * (w / 2 - 0.5) + 0.25, h, b * (d / 2 - 0.5) + 0.25, 0.05))); m.box(-w / 2, h - 0.3, -d / 2, w / 2, h, d / 2, 0.08);
        if (cloth) { m.style(cloth, MAT.cloth).box(-w / 2 - 0.08, h - 0.02, -d / 2 - 0.08, w / 2 + 0.08, h + 0.07, d / 2 + 0.08, 0.04); [-1, 1].forEach(b => m.sheet((u, v) => [mix(-w / 2 - 0.1, w / 2 + 0.1, u), h + 0.05 - v * 1.3, b * (d / 2 + 0.1 + 0.08 * v * sin(u * 26))], 24, 2)); }
        return m;
    }
    function tuft(m, x, y, z, h, color, seed) { m.style(color, MAT.straw); for (let q = 0; q < 4; q++) { const a = q * 1.7 + seed; m.sheet((u, v) => { const w = (v - 0.5) * 0.24 * (1 - u * 0.9), r = 0.08 + u * u * 0.5; return [x + cos(a) * r - sin(a) * w, y - 0.1 + u * h, z + sin(a) * r + cos(a) * w]; }, 2, 1); } }
    // Une fleur, une perle : très peu de triangles, il y en a des centaines.
    const bead = (m, x, y, z, r, tall) => { const h = r * (tall || 1); return m.lathe(x, z, [[0, y - h], [r * 0.9, y - h * 0.45], [r * 0.9, y + h * 0.45], [0, y + h]], 6); };
    const daisy = (m, x, y, z, color, s) => { const h = y + 0.75 * s; m.style(COLS.grass, MAT.straw).tube([[x, y - 0.1, z], [x + 0.05, h, z]], 0.05, 3); m.style(color, MAT.cloth); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; m.sheet((u, v) => { const w = (v - 0.5) * 0.26 * s, q = u * 0.34 * s; return [x + cos(a) * q - sin(a) * w, h + u * 0.1 * s, z + sin(a) * q + cos(a) * w]; }, 1, 1); } bead(m.style(lin('#e0b030'), MAT.fruit), x, h + 0.04, z, 0.1 * s); };
    // De l'herbe, des fleurs et des cailloux partout où il n'y a rien.
    function wild(m, i, n, leaf, flowers, keep) {
        soft(m, () => {
            const rnd = random(31 + i * 977);
            for (let k = 0; k < n; k++) {
                const u = 176 + rnd() * 240, v = (rnd() - 0.5) * u * 0.49, y = C.monthGround(i, u, v), q = rnd(); if (abs(u - 300) < 11 || (keep && !keep(u, v))) continue;
                if (q < 0.62) tuft(m, v, y, -u, 0.7 + rnd() * 0.8, leaf[k % leaf.length], k); else if (q < 0.86 && flowers.length) daisy(m, v, y, -u, flowers[k % flowers.length], 0.9 + rnd() * 0.5); else m.style(lin('#a39580'), MAT.plaster).ball(v, y + 0.05, -u, 0.25 + rnd() * 0.4, 7, 0.6);
            }
        });
    }
    // Une coupole sur quatre murs, comme sur le tombeau de Ra'hel.
    function dome(m, w, h) {
        m.style(COL.linen, MAT.plaster).box(-w / 2, -1, -w / 2, w / 2, h, w / 2, 0.3).box(-w / 2 - 0.5, h - 0.4, -w / 2 - 0.5, w / 2 + 0.5, h + 0.5, w / 2 + 0.5, 0.2); const p = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * PI / 2; p.push([cos(a) * w * 0.43, h + 0.5 + sin(a) * w * 0.4]); } m.lathe(0, 0, p, 26);
        m.style(COLS.night, MAT.plain).box(-1.7, 0, w / 2, 1.7, 5, w / 2 + 0.1).style(COL.pale, MAT.stone).box(-2.4, 0, w / 2 - 0.1, -1.7, 5, w / 2 + 0.5, 0.1).box(1.7, 0, w / 2 - 0.1, 2.4, 5, w / 2 + 0.5, 0.1).box(-2.6, 5, w / 2 - 0.1, 2.6, 5.9, w / 2 + 0.6, 0.1);
        return m;
    }
    // Un arbre rond, avec ses fruits.
    function roundTree(m, x, y, z, leaf, seed, fruit, n) {
        m.style(COLS.bark, MAT.wood); A.trunk(m, x, y, z, 2.8, 0.38, 0.3, seed); m.style(leaf, MAT.leaf); const first = m.i.length; for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; A.blob(m, x + cos(a) * 1.7, y + 4.4 + (k % 3) * 0.8, z + sin(a) * 1.7, 1.75, k * 0.37 + seed); }
        if (fruit) laden(m, first, n || 34, fruit);
    }
    // Les fruits d'un arbre : dans toutes les directions autour du feuillage, chacun là où l'on touche vraiment les feuilles (la plus lointaine que rencontre une ligne partie du cœur de l'arbre),
    // à moitié enfoncé dedans. `first` : le premier indice du feuillage dans la forme.
    function laden(m, first, n, fruit) {
        const v = m.v, at = k => { const o = m.i[k] * 14; return [v[o], v[o + 1], v[o + 2]]; }, faces = [], c = [0, 0, 0], end = m.i.length, spots = [];
        for (let k = first; k < end; k += 3) { const f = [at(k), at(k + 1), at(k + 2)]; faces.push(f); f.forEach(p => p.forEach((q, j) => { c[j] += q / (end - first); })); }
        for (let k = 0; k < n; k++) {
            const h = mix(0.8, -0.62, (k + 0.5) / n), a = k * 2.399 + 0.5 * noise(k, 7), w = Math.sqrt(1 - h * h), d = [cos(a) * w, h, sin(a) * w]; let far = 0;
            faces.forEach(f => {
                const e = G.V.sub(f[1], f[0]), g = G.V.sub(f[2], f[0]), p = G.V.cross(d, g), det = G.V.dot(e, p); if (abs(det) < 1e-9) return;
                const t = G.V.sub(c, f[0]), q = G.V.cross(t, e), u = G.V.dot(t, p) / det, z = G.V.dot(d, q) / det, r = G.V.dot(g, q) / det; if (u >= 0 && z >= 0 && u + z <= 1 && r > far) far = r;
            });
            if (far) spots.push(d.map((q, j) => c[j] + q * (far - 0.02)));
        }
        spots.forEach((p, k) => fruit(p[0], p[1] - 0.12, p[2], k));
        return spots;
    }
    const FRUITS = {
        grape: (m, x, y, z, s) => { m.style(lin('#4b1f4a'), MAT.fruit); for (let k = 0; k < 22; k++) { const q = k / 22, a = k * 2.399; bead(m, x + cos(a) * 0.3 * s * (1 - q * 0.8), y - q * 1.05 * s, z + sin(a) * 0.3 * s * (1 - q * 0.8), 0.15 * s); } },
        fig: (m, x, y, z, s) => m.style(lin('#5a2b52'), MAT.fruit).lathe(x, z, [[0, y - 0.3 * s], [0.2 * s, y - 0.24 * s], [0.27 * s, y - 0.06 * s], [0.21 * s, y + 0.12 * s], [0.1 * s, y + 0.27 * s], [0.05 * s, y + 0.36 * s], [0, y + 0.37 * s]], 9),
        pomegranate: (m, x, y, z, s) => m.style(lin('#c22a1e'), MAT.fruit).ball(x, y, z, 0.36 * s, 8).lathe(x, z, [[0.12 * s, y + 0.32 * s], [0.09 * s, y + 0.39 * s], [0.14 * s, y + 0.48 * s], [0, y + 0.41 * s]], 7),
        olive: (m, x, y, z, s) => bead(m.style(lin('#5b6b2a'), MAT.fruit), x, y, z, 0.16 * s, 1.35), date: (m, x, y, z, s) => bead(m.style(lin('#8a4216'), MAT.fruit), x, y, z, 0.17 * s, 1.6)
    };
    function ears(m, cx, cz, i, color, beard, spread, n) {
        const rnd = random(7 + cx * 3 + n); for (let k = 0; k < n; k++) { const a = k * 2.399, r = spread * Math.sqrt(k / n), x = cx + cos(a) * r, z = cz + sin(a) * r, y = C.monthGround(i, -z, x), h = 2.1 + rnd() * 0.6, lx = (rnd() - 0.5) * 0.5, lz = (rnd() - 0.5) * 0.5;
            m.style(color, MAT.straw).tube([[x, y - 0.1, z], [x + lx * 0.4, y + h * 0.6, z + lz * 0.4], [x + lx, y + h, z + lz]], 0.04, 3).tube([[x + lx, y + h, z + lz], [x + lx * 1.2, y + h + 0.3, z + lz * 1.2], [x + lx * 1.5, y + h + 0.6, z + lz * 1.5]], t => 0.11 * sin(PI * min(0.98, 0.15 + t * 0.85)), 4); if (beard) for (let q = -1; q < 2; q += 2) m.tube([[x + lx * 1.1, y + h + 0.3, z + lz * 1.1], [x + lx * 1.7 + q * 0.16, y + h + 1.1, z + lz * 1.7]], 0.015, 3); }
    }
    function wicker(m, r, h) { m.style(lin('#c08a4a'), MAT.wicker).sheet((u, v) => { const a = u * TAU, q = v < 0.5 ? v * 2 : 2 - v * 2, rr = mix(r * 0.7, r, q) - (v > 0.5 ? 0.12 : 0); return [cos(a) * rr, q * h, sin(a) * rr]; }, 26, 8, (u, v) => [u * 22, v * 8]).lathe(0, 0, [[0, 0.1], [r * 0.4, 0.1], [r * 0.72, 0.1]], 26); return m; }
    // Le premier indice du feuillage : là où commence la matière des feuilles.
    const leaves = m => { let k = 0; while (k < m.i.length && m.v[m.i[k] * 14 + 9] !== MAT.leaf) k += 3; return k; };
    // Une olive, une datte, un grain de raisin : rond, et couché dans la direction `a`, plus ou moins redressé (`up`).
    function nut(m, x, y, z, r, long, a, up) {
        const d = [cos(a) * cos(up), sin(up), sin(a) * cos(up)], e = [-sin(a), 0, cos(a)], g = G.V.cross(d, e), first = m.n, H = 4, A = 7;
        for (let h = 0; h <= H; h++) for (let k = 0; k <= A; k++) { const t = h / H * PI, q = k / A * TAU, i = -cos(t), j = sin(t) * cos(q), l = sin(t) * sin(q), at = f => [0, 1, 2].map(n => d[n] * i * f + e[n] * j + g[n] * l), o = at(long); m.vertex([x + o[0] * r, y + o[1] * r, z + o[2] * r], G.V.norm(at(1 / long)), 0, 0); }
        for (let h = 0; h < H; h++) for (let k = 0; k < A; k++) { const q = first + h * (A + 1) + k; m.quad(q, q + 1, q + A + 2, q + A + 1); }
        return m;
    }
    const BERRY = { olive: ['#5b6b2a', '#707f35', '#33283a'].map(lin), date: ['#8a4216', '#6e3212', '#a5601f'].map(lin), grape: ['#4b1f4a', '#5d2a58', '#3a1838'].map(lin) };
    // `less` : moins de fruits, un peu plus gros, pour les paniers posés sur une table.
    // Un panier plein : l'osier et son fond, puis les fruits, tassés jusqu'au bord et bombés au milieu. Sous eux, le reste du tas ; on ne voit jamais à travers. Renvoie la place de chaque fruit.
    const FILL = { olive: [0.135, 54, 0.3], date: [0.135, 44, 0.32], grape: [0.15, 72, 0.38], fig: [0.27, 15, 0.36], pomegranate: [0.36, 10, 0.36], hamantash: [0.36, 15, 0.42] };
    function basket(m, kind, r, h, less) {
        wicker(m, r, h); const f = FILL[kind].slice(); if (less) { f[1] = Math.round(f[1] * less); f[0] /= Math.sqrt(less); } const wide = r - 0.14 - f[0] * 0.75, top = q => h - f[0] * 0.35 + f[2] * (1 - q * q), under = [], at = [], tone = { fig: lin('#3a1b36'), pomegranate: lin('#6d1610'), hamantash: lin('#9a6a34') }[kind] || BERRY[kind][0].map(q => q * 0.55);
        for (let k = 0; k <= 6; k++) under.push([k / 6 * (r - 0.15), top(k / 6) - f[0] * 0.7]); m.style(tone, MAT.fruit).lathe(0, 0, under, 22).lathe(0, 0, [[r * 0.72, 0.14], [r - 0.15, h - f[0] * 0.9]], 22);
        for (let k = 0; k < f[1]; k++) {
            const a = k * 2.399, q = Math.sqrt((k + 0.4) / f[1]), x = cos(a) * q * wide, y = top(q), z = sin(a) * q * wide; at.push([x, y, z]);
            if (BERRY[kind]) nut(m.style(BERRY[kind][(k * 7 + (k >> 2)) % 3], MAT.fruit), x, y, z, f[0], { olive: 1.35, date: 1.8, grape: 1.05 }[kind], k * 1.9, 0.25 * sin(k * 2.2));
            else if (kind === 'fig') put(m, s => FRUITS.fig(s, 0, 0, 0, 1.12), [x, y, z], { yaw: k * 2, tilt: 0.25 + 0.5 * noise(k, 3) });
            else if (kind === 'pomegranate') put(m, s => FRUITS.pomegranate(s, 0, 0, 0, 1), [x, y, z], { yaw: k * 2.3, tilt: 0.9 * q });
            else put(m, s => hamantash(s, 0, 0, 0, k), [x, y - 0.12, z], { yaw: k * 2.1, tilt: 0.35 * q });
        }
        return at;
    }

    // Une treille : trois poteaux, le cep, les feuilles et cinq grappes.
    function vine(s) { s.style(COL.wood, MAT.wood); [-4, 0, 4].forEach(d => s.rod([d, -0.4, 0], [d, 5.6, 0], 0.2, 6)); s.rod([-4.8, 5.4, 0], [4.8, 5.4, 0], 0.16, 6); s.style(COLS.bark, MAT.wood).tube([[-3.4, 0, -0.3], [-3.2, 2.4, 0], [-2, 5, 0], [3.8, 5.6, 0]], 0.2, 6); s.style(lin('#5e8f34'), MAT.leaf); for (let k = 0; k < 9; k++) A.blob(s, -4.2 + k * 1.05, 5.7 + sin(k * 2) * 0.25, cos(k * 3) * 0.4, 1, k * 0.71); [-3, -1.6, 0, 1.5, 3].forEach((d, k) => FRUITS.grape(s, d, 4.8, 0.7 * (k % 2 ? 1 : -1), 1.1)); }

    // --- 'Hanouka ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // La toupie, sans son socle, pointe en bas : l'écran la fait tourner. `spun` : la place qu'elle occupe en tournant, pour que l'on ne passe pas au travers.
    function sevivon() { const s = new M(); s.style(COL.wood, MAT.wood).box(-2.6, 5, -2.6, 2.6, 10.2, 2.6, 0.35); taper(s, 0.2, 1.56, 2.27, 5.03); s.lathe(0, 0, [[0.55, 10.2], [0.5, 13], [0, 13.1]], 12); ['נ', 'ג', 'ה', 'ש'].forEach((l, k) => { const a = k * PI / 2; put(s, q => plate(q, l, 4.9), [sin(a) * 2.7, 7.6, cos(a) * 2.7], { yaw: -a }); }); s.style(COL.brass, MAT.gold).ball(0, 1.5, 0, 0.27, 12); return s; }
    // La pointe : quatre pans droits dans le prolongement des quatre faces du cube, de la demi-largeur `r0` (en bas) à `r1` (en haut).
    function taper(m, r0, y0, r1, y1) {
        for (let k = 0; k < 4; k++) { const a = k * PI / 2, d = [cos(a), sin(a)], n = G.V.norm([d[0] * (y1 - y0), r0 - r1, d[1] * (y1 - y0)]), q = m.n; [[r0, y0, -1], [r1, y1, -1], [r1, y1, 1], [r0, y0, 1]].forEach(p => m.vertex([d[0] * p[0] - d[1] * p[0] * p[2], p[1], d[1] * p[0] + d[0] * p[0] * p[2]], n, p[0] * p[2] * 0.3, p[1] * 0.3)); m.quad(q, q + 1, q + 2, q + 3); }
    }
    // Son socle, et la coupelle de laiton où le bout arrondi est calé.
    function topStand(m) { K.stand(m, 5, 1.2); m.style(COL.brass, MAT.gold).lathe(0, 0, [[1.15, 1.18], [1.08, 1.44], [0.92, 1.5], [0.74, 1.44], [0.42, 1.26], [0, 1.23]], 28); }
    const spun = () => new M().style(COL.wood, MAT.wood).lathe(0, 0, [[0, 1.2], [0.35, 1.7], [3.8, 5.1], [3.8, 10.2], [0.6, 10.2], [0.6, 13], [0, 13.1]], 16);
    // Un beignet : la pâte dorée, sa ceinture plus claire, le sucre glace et la confiture.
    function donut(m, r, k) {
        const e = r * 0.66; m.style(lin(['#b5682a', '#a85c22', '#c07434'][k % 3]), MAT.fruit).lathe(0, 0, [[0, -e], [r * 0.6, -e * 0.86], [r * 0.93, -e * 0.42], [r, -e * 0.16]], 18).lathe(0, 0, [[r, e * 0.16], [r * 0.93, e * 0.42], [r * 0.6, e * 0.86], [0, e]], 18);
        m.style(lin('#ecc98c'), MAT.fruit).lathe(0, 0, [[r, -e * 0.16], [r * 1.015, 0], [r, e * 0.16]], 18);
        m.style([0.9, 0.89, 0.87], MAT.plaster).sheet((u, v) => { const a = u * TAU, q = v * (0.72 + 0.09 * sin(a * 5 + k) + 0.05 * sin(a * 9 + k * 2)), y = e * Math.sqrt(max(0, 1 - q * q * 0.94)); return [cos(a) * r * q, y + 0.05, sin(a) * r * q]; }, 30, 5);
        return m.style(lin('#b3122a'), MAT.gem).ball(0, e + 0.02, 0, r * 0.25, 12, 0.6);
    }
    // Le panier géant : l'osier, son anse, un linge blanc qui déborde, et les beignets en pile. Chaque étage repose sur celui d'en dessous.
    function donuts(m) {
        const r = 5.4, h = 4.4; wicker(m, r, h); m.style(lin('#b07a3c'), MAT.wicker); const arch = [], rim = [];
        for (let k = 0; k <= 24; k++) { const a = k / 24 * PI; arch.push([cos(a) * (r - 0.1), h - 0.6 + sin(a) * 7.6, 0]); } for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU; rim.push([cos(a) * r, h, sin(a) * r]); } m.tube(arch, 0.3, 8).tube(rim, 0.26, 7);
        soft(m, () => m.style(COL.linen, MAT.cloth).sheet((u, v) => { const a = u * TAU, tip = 1.5 + 0.7 * abs(sin(a * 4)), q = v * 3; return q < 1 ? [cos(a) * mix(r - 1.3, r - 0.1, q), mix(h - 0.5, h + 0.34, q), sin(a) * mix(r - 1.3, r - 0.1, q)] : [cos(a) * (r + 0.36 * min(1, (q - 1) * 3) + 0.1 * sin(a * 16) * (q - 1)), h + 0.34 - (q - 1) / 2 * tip, sin(a) * (r + 0.36 * min(1, (q - 1) * 3) + 0.1 * sin(a * 16) * (q - 1))]; }, 96, 9));
        m.style(lin('#7a4218'), MAT.fruit).lathe(0, 0, [[0, h + 1.6], [2, h + 1.2], [3.6, h + 0.2], [r - 0.4, h - 0.4]].reverse(), 24);
        [[9, 3.85, 0.55, 0.3, 0], [6, 2.35, 1.75, 0.22, 0.4], [3, 1.1, 2.95, 0.14, 0.2], [1, 0, 4.05, 0, 0]].forEach((q, j) => { for (let k = 0; k < q[0]; k++) { const a = k / q[0] * TAU + q[4]; put(m, s => donut(s, 1.36, k + j), [sin(a) * q[1], h + q[2], cos(a) * q[1]], { yaw: -a, tilt: q[3] }); } });
    }

    // --- Dans la soucca ----------------------------------------------------------------------------------------------------------------------------------------------------------
    // Une guirlande de papier : des anneaux de couleur passés l'un dans l'autre, tendue de `a` à `b`, qui retombe de `sag`.
    const PAPER = ['#c8322b', '#e6b32e', '#2f6fb0', '#4c9a48', '#d9742a', '#7b3f8c'].map(lin);
    function chain(m, a, b, sag) {
        const long = hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(long / 0.62), yaw = Math.atan2(b[2] - a[2], b[0] - a[0]);
        for (let k = 0; k <= n; k++) { const t = k / n; put(m, s => s.style(PAPER[k % 6], MAT.cloth).sheet((u, v) => [cos(u * TAU) * 0.43, sin(u * TAU) * 0.34, (v - 0.5) * 0.3], 10, 1), [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)], { yaw, tilt: k % 2 ? PI / 2 : 0 }); }
    }
    // Une tenture au mur, face vers +z : l'étoffe, son galon doré, et un fruit brodé (une grappe ou une grenade).
    function hanging(m, color, fruit) {
        const disc = (x, y, r, c) => put(m, s => s.style(c, MAT.cloth).ball(0, 0, 0, r, 12, 0.12), [x, y, 0.2], { tilt: PI / 2 });
        m.style(COL.brass, MAT.gold).rod([-2.9, 0, 0.25], [2.9, 0, 0.25], 0.14, 7).ball(-3, 0, 0.25, 0.26, 9).ball(3, 0, 0.25, 0.26, 9);
        m.style(lin(color), MAT.cloth).box(-2.5, -7.6, 0, 2.5, 0, 0.16, 0.03); m.style(lin('#d6a92c'), MAT.cloth); [-2.15, 2.15].forEach(x => m.box(x - 0.1, -7.2, 0.12, x + 0.1, -0.5, 0.2)); [-7.2, -0.6].forEach(y => m.box(-2.25, y - 0.1, 0.12, 2.25, y + 0.1, 0.2));
        for (let k = 0; k < 16; k++) m.rod([-2.4 + k * 0.32, -7.55, 0.08], [-2.4 + k * 0.32, -8.2, 0.08], 0.06, 4);
        const green = lin('#5f9a3c');
        if (fruit === 'grape') { [4, 3, 2, 1].forEach((n, r) => { for (let k = 0; k < n; k++) disc((k - (n - 1) / 2) * 0.76, -3 - r * 0.68, 0.42, lin(k % 2 ? '#a77bc4' : '#c49bdb')); }); disc(-0.6, -2.1, 0.55, green); disc(0.6, -2.1, 0.55, green); }
        else { disc(0, -4.2, 1.4, lin('#e2553f')); [-0.4, 0, 0.4].forEach(x => disc(x, -2.75, 0.26, lin('#e6b32e'))); disc(-1.1, -2.6, 0.45, green); disc(1.1, -2.6, 0.45, green); }
        return m;
    }
    // Le milieu du sol de la soucca est à l'origine, l'entrée vers +z. Un tapis, la table du repas de fête (les quatre espèces viennent au milieu, AFTER.Tishri), des tentures, des guirlandes et des fruits suspendus.
    function insideSoucca(m) {
        [['#7e1f1c', 9, 6.2, 0.1], ['#d2a63a', 8.3, 5.5, 0.13], ['#23456f', 7.9, 5.1, 0.16]].forEach(q => m.style(lin(q[0]), MAT.cloth).box(-q[1], 0, -q[2] - 0.6, q[1], q[3], q[2] - 0.6));
        put(m, s => {
            table(s, 10, 3.4, 2.4, COL.linen); const top = 2.47;
            put(s, q => { q.style(COL.wood, MAT.wood).box(-1.3, 0, -0.9, 1.3, 0.12, 0.9, 0.05); [-0.42, 0.42].forEach(z => put(q, h => loaf(h, 2.2), [0, 0.1, z])); }, [-3.5, top, 0.2]);
            goblet(s, -1.8, top, 1.1, 0.3); [2, 2.7].forEach(x => { s.style(COL.brass, MAT.gold).lathe(x, -1, [[0.32, top], [0.26, top + 0.1], [0.1, top + 0.22], [0.1, top + 0.7], [0.2, top + 0.8], [0, top + 0.8]], 12); candle(s, x, top + 0.78, -1, 0.2, true); });
            put(s, q => basket(q, 'pomegranate', 0.95, 0.6), [3.8, top, 0.15]);
        }, [0, 0, -2]);
        m.style(COL.wood, MAT.wood).box(-4.2, 1.25, -6.2, 4.2, 1.55, -5, 0.06); [-3.7, 3.7].forEach(x => m.box(x - 0.2, 0, -6, x + 0.2, 1.3, -5.2)); m.style(lin('#8f1f1a'), MAT.cloth).box(-4, 1.52, -6.1, 4, 1.72, -5.1, 0.07);
        // Au fond et sur les côtés.
        put(m, s => plate(s, 'סוכות', 8), [0, 11.6, -9.6]); put(m, s => hanging(s, '#7e1f1c', 'grape'), [-8, 12.4, -9.95]); put(m, s => hanging(s, '#23456f', 'pomegranate'), [8, 12.4, -9.95]);
        put(m, s => hanging(s, '#2f6a4a', 'pomegranate'), [-12.95, 12.4, 0], { yaw: -PI / 2 }); put(m, s => hanging(s, '#6a2f63', 'grape'), [12.95, 12.4, 0], { yaw: PI / 2 });
        [-1, 1].forEach(c => { sheaf(m, c * 10.6, 0, -7.7, 0.85, c); }); put(m, s => basket(s, 'grape', 1.5, 1.2), [-7.4, 0, -8]); put(m, s => basket(s, 'fig', 1.5, 1.2), [7.4, 0, -8]);
        soft(m, () => {
            [[[-12.6, 15.4, -9.5], [0, 15.4, -9.5]], [[0, 15.4, -9.5], [12.6, 15.4, -9.5]], [[-12.5, 15.4, 9], [-12.5, 15.4, -9.4]], [[12.5, 15.4, 9], [12.5, 15.4, -9.4]], [[-12.4, 17.4, 9.6], [0, 17.4, 9.6]], [[0, 17.4, 9.6], [12.4, 17.4, 9.6]], [[-12.4, 17.2, -9], [12.4, 17.2, 9]], [[-12.4, 17.2, 9], [12.4, 17.2, -9]]].forEach((q, k) => chain(m, q[0], q[1], k < 6 ? 1.5 : 2.2));
            // Les fruits de la terre d'Israël et des courges, au bout d'un fil.
            [[-9.5, -4], [-5, -6.5], [-3.5, 5.5], [3.2, -6.5], [9.4, -4], [8.8, 5.2], [-9.4, 5.4], [2.6, 5.8], [-4.4, -1.5], [9.8, 0.8]].forEach((p, k) => {
                const y = 13.6 + (k % 3) * 0.8; m.style(COL.linen, MAT.plain).rod([p[0], 18.2, p[1]], [p[0], y, p[1]], 0.05, 4);
                if (k % 3 === 0) { FRUITS.grape(m, p[0], y, p[1], 1.9); m.style(lin('#5f9a3c'), MAT.leaf).ball(p[0], y + 0.1, p[1], 0.5, 8, 0.3); } else if (k % 3 === 1) FRUITS.pomegranate(m, p[0], y - 0.5, p[1], 1.9);
                else m.style(lin('#d9822b'), MAT.fruit).lathe(p[0], p[1], [[0, y - 2.2], [0.6, y - 2], [0.75, y - 1.5], [0.4, y - 0.9], [0.3, y - 0.4], [0.1, y], [0, y]], 12);
            });
            // Deux lanternes.
            [-6.4, 6.4].forEach(x => { m.style(COL.brass, MAT.gold).rod([x, 18.2, -1], [x, 13.4, -1], 0.06, 5).lathe(x, -1, [[0, 13.6], [0.95, 12.7], [0.95, 12.5], [0, 12.5]], 8).lathe(x, -1, [[0, 10.5], [0.8, 10.5], [0.8, 10.8], [0, 10.8]], 8); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; m.rod([x + cos(a) * 0.76, 10.7, -1 + sin(a) * 0.76], [x + cos(a) * 0.76, 12.6, -1 + sin(a) * 0.76], 0.05, 4); } m.style([1.9, 1.15, 0.42], MAT.glow).lathe(x, -1, [[0, 10.8], [0.62, 10.9], [0.62, 12.4], [0, 12.5]], 12); });
        });
    }

    // --- Le banquet de Pourim ----------------------------------------------------------------------------------------------------------------------------------------------------
    const bottle = (m, color) => m.style(lin(color), MAT.gem).lathe(0, 0, [[0, 0], [0.3, 0], [0.3, 1.05], [0.11, 1.4], [0.11, 1.75], [0, 1.75]], 12).style(COL.linen, MAT.cloth).lathe(0, 0, [[0.305, 0.3], [0.305, 0.85]], 12);
    const dish = (m, r, tall) => m.style(COL.silver, MAT.gold).lathe(0, 0, tall ? [[0, 0.02], [r * 0.5, 0.02], [0.12, 0.14], [0.12, tall], [r, tall + 0.06], [r * 1.04, tall + 0.14], [0, tall + 0.1]] : [[0, 0.03], [r * 0.8, 0.03], [r, 0.12], [r * 0.96, 0.14], [0, 0.07]], 20);
    // Une 'halla : trois brins qui se croisent, plus fins aux deux bouts.
    const loaf = (m, l) => { for (let b = 0; b < 3; b++) { const p = []; for (let k = 0; k <= 22; k++) { const t = k / 22, w = 0.2 + 0.8 * Math.pow(sin(PI * t), 0.6), a = t * 15 + b * TAU / 3; p.push([(t - 0.5) * l, 0.26 + 0.1 * sin(a * 2) * w, sin(a) * 0.24 * w]); } m.style(lin(['#b8702e', '#c27a34', '#a9632a'][b]), MAT.fruit).tube(p, t => 0.07 + 0.2 * Math.pow(max(0, sin(PI * t)), 0.6), 7); } return m; };
    const SPREAD = [
        m => { dish(m, 1.15, 0.5); [[0.75, 8, 0], [0.42, 5, 0.28], [0, 1, 0.56]].forEach(q => { for (let k = 0; k < q[1]; k++) { const a = k / q[1] * TAU + q[2] * 2; hamantash(m, cos(a) * q[0], 0.62 + q[2], sin(a) * q[0], a); } }); },
        m => { m.style(COL.wood, MAT.wood).box(-1.5, 0, -0.95, 1.5, 0.12, 0.95, 0.05); [-0.45, 0.45].forEach(z => put(m, s => loaf(s, 2.6), [0, 0.1, z])); },
        m => basket(m, 'grape', 0.95, 0.6, 0.6),
        m => { ['#4a1230', '#1f4a2c', '#4a1230'].forEach((c, k) => put(m, s => bottle(s, c), [(k - 1) * 0.75, 0, k === 1 ? 0.35 : -0.2])); },
        m => { dish(m, 1.3); m.style(lin('#a5602a'), MAT.fruit).ball(0, 0.62, 0, 0.78, 16, 0.72); [-1, 1].forEach(c => m.tube([[0.5, 0.45, c * 0.5], [0.95, 0.62, c * 0.42], [1.2, 0.8, c * 0.34]], t => 0.24 - 0.16 * t, 8)); m.style(COL.linen, MAT.cloth); [-1, 1].forEach(c => m.ball(1.24, 0.83, c * 0.33, 0.1, 7)); m.style(lin('#4f8f3a'), MAT.leaf); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; m.ball(cos(a) * 1.05, 0.16, sin(a) * 1.05, 0.22, 6, 0.5); } },
        m => basket(m, 'pomegranate', 1, 0.6),
        m => { m.style(COL.brass, MAT.gold).lathe(0, 0, [[0.6, 0], [0.5, 0.1], [0.12, 0.25], [0.1, 1.5], [0, 1.5]], 14).tube([[-0.8, 1.45, 0], [-0.4, 1.1, 0], [0, 1, 0], [0.4, 1.1, 0], [0.8, 1.45, 0]], 0.07, 6); [-0.8, 0, 0.8].forEach(x => candle(m, x, 1.45, 0, 0.2, true)); },
        m => { dish(m, 1.1, 0.3); [[0.9, 0.42, '#f1e3c8'], [0.66, 0.84, '#e8a0b8'], [0.4, 1.24, '#f1e3c8']].forEach(q => { m.style(lin(q[2]), MAT.plaster).lathe(0, 0, [[q[0], q[1]], [q[0], q[1] + 0.4], [q[0] - 0.05, q[1] + 0.44], [0, q[1] + 0.44]], 20); m.style(lin('#c22a1e'), MAT.fruit); const n = Math.round(q[0] * 11); for (let k = 0; k < n; k++) { const a = k / n * TAU; nut(m, cos(a) * (q[0] - 0.1), q[1] + 0.5, sin(a) * (q[0] - 0.1), 0.09, 1, a, 0); } }); },
        m => basket(m, 'date', 0.95, 0.6, 0.7)
    ];
    // La table immense, sa nappe à galon d'or, tout ce qu'il y a dessus, un couvert devant chaque convive, et les bancs (souples : on y est assis).
    function banquet(m) {
        const L = Q.FEAST.long, D = Q.FEAST.deep, H = 1.4;
        m.style(COL.wood, MAT.wood).box(-L, H - 0.25, -D, L, H, D, 0.08); for (let k = 0; k <= 8; k++) { const x = mix(-L + 1, L - 1, k / 8); [-1, 1].forEach(c => m.box(x - 0.2, 0, c * 1.7 - 0.2, x + 0.2, H - 0.2, c * 1.7 + 0.2, 0.04)); }
        m.style(COL.linen, MAT.cloth).box(-L - 0.1, H - 0.02, -D - 0.1, L + 0.1, H + 0.06, D + 0.1, 0.04); [-1, 1].forEach(c => m.sheet((u, v) => [mix(-L - 0.1, L + 0.1, u), H + 0.04 - v * 0.95, c * (D + 0.12 + 0.07 * v * sin(u * 95))], 80, 2).style(COL.brass, MAT.gold).box(-L, H - 0.86, c * (D + 0.17) - 0.03, L, H - 0.76, c * (D + 0.17) + 0.03, 0.02).style(COL.linen, MAT.cloth));
        // Un chemin de table pourpre.
        m.style(lin('#7b2f6b'), MAT.cloth).box(-L - 0.12, H + 0.05, -0.75, L + 0.12, H + 0.08, 0.75, 0.01);
        for (let k = 0; k < 20; k++) put(m, s => SPREAD[(k * 4 + (k > 8 ? 1 : 0)) % SPREAD.length](s), [mix(-L + 1.8, L - 1.8, k / 19), H + 0.07, 0.12 * sin(k * 2)], { yaw: (k % 3 - 1) * 0.12 });
        Q.FOLK.Adar.filter(f => f[1] === 'seat').forEach((f, k) => { const c = f[2] > Q.FEAST.u ? -1 : 1, z = c * (D - 0.62), at = [f[3], H + 0.06, z]; put(m, s => { dish(s, 0.5); if (k % 3 === 0) hamantash(s, 0.05, 0.08, 0, k); else if (k % 3 === 1) nut(s.style(BERRY.date[1], MAT.fruit), 0, 0.2, 0, 0.13, 1.6, k, 0).style(lin('#c27a34'), MAT.fruit).ball(-0.2, 0.18, 0.1, 0.16, 8, 0.7); else s.style(lin('#5f9a3c'), MAT.leaf).ball(0.1, 0.14, 0, 0.24, 8, 0.45).style(lin('#c9702a'), MAT.fruit).ball(-0.17, 0.16, 0.05, 0.15, 8, 0.8); }, at); goblet(m, f[3] + 0.85, H + 0.06, z - c * 0.2, 0.19, k % 2 ? COL.brass : COL.silver); });
        soft(m, () => { m.style(COL.wood, MAT.wood); [-1, 1].forEach(c => { const z = c * (Q.FEAST.seat + 0.15); m.box(-L + 1, 0.72, z - 0.5, L - 1, 0.9, z + 0.5, 0.05); for (let k = 0; k <= 8; k++) { const x = mix(-L + 2, L - 2, k / 8); m.box(x - 0.15, 0, z - 0.35, x + 0.15, 0.74, z + 0.35, 0.03); } }); });
    }

    // --- Le détail de chaque mois ------------------------------------------------------------------------------------------------------------------------------------------
    // --- Le livre des Seli'hot, en Éloul ---
    // « Adon HaSeli'hot », le texte du Siddour de l'application (data/siddur/selihot-generales.json), mot pour mot : cinq strophes, et le refrain après chacune. On s'arrête avant la ligne où est écrit le Nom.
    const VERSES = [
        ['אֲדוֹן הַסְּלִיחוֹת', 'בּוֹחֵן לְבָבוֹת', 'גּוֹלֶה עֲמוּקוֹת', 'דּוֹבֵר צְדָקוֹת'],
        ['הָדוּר בְּנִפְלָאוֹת', 'וָתִיק בְּנֶחָמוֹת', 'זוֹכֵר בְּרִית אָבוֹת', 'חוֹקֵר כְּלָיוֹת'],
        ['טוֹב וּמֵטִיב לַבְּרִיּוֹת', 'יוֹדֵעַ כָּל נִסְתָּרוֹת', 'כּוֹבֵשׁ עֲוֹנוֹת', 'לוֹבֵשׁ צְדָקוֹת'],
        ['מָלֵא זַכִּיּוּת', 'נוֹרָא תְהִלּוֹת', 'סוֹלֵחַ עֲוֹנוֹת', 'עוֹנֶה בְּעֵת צָרוֹת'],
        ['פּוֹעֵל יְשׁוּעוֹת', 'צוֹפֶה עֲתִידוֹת', 'קוֹרֵא הַדּוֹרוֹת', 'רוֹכֵב עֲרָבוֹת', 'שׁוֹמֵעַ תְּפִלּוֹת', 'תְּמִים דֵּעוֹת']
    ], REFRAIN = 'חָטָאנוּ לְפָנֶיךָ רַחֵם עָלֵינוּ', TITLE = 'סְלִיחוֹת';
    // Les lignes d'une page : deux demi-vers, ou le refrain. Un livre en hébreu commence par la page de droite : deux strophes et le titre ; à gauche, les trois autres.
    const verses = list => list.map(v => v.reduce((o, q, k) => (k % 2 ? (o[o.length - 1] += ' · ' + q) : o.push(q), o), []).concat(REFRAIN)), PAGES = { right: verses(VERSES.slice(0, 2)), left: verses(VERSES.slice(2)) };
    // Où va chaque ligne d'une page haute de SHEET.h : { text, y, high, red }. Le titre et les refrains sont en rouge.
    const SHEET = { w: 850, h: 1200 };
    function lines(side) {
        const v = PAGES[side], first = side === 'right' ? 335 : 60, gap = 0.45, pitch = (SHEET.h - 70 - first) / (v.reduce((n, q) => n + q.length, 0) + gap * (v.length - 1)), out = side === 'right' ? [{ text: TITLE, y: 60, high: first - 60, red: true, title: true }] : []; let y = first;
        v.forEach(q => { q.forEach((text, k) => { out.push({ text, y, high: pitch, red: k === q.length - 1 }); y += pitch; }); y += gap * pitch; }); return out;
    }
    // Dessine les deux pages côte à côte sous les noms gravés, à partir de la hauteur `top` : blanc sur noir. La carte graphique fait le papier et les encres (MAT.print).
    function drawPrayer(g, top, w, h) {
        const W = SHEET.w, H = SHEET.h, all = { left: lines('left'), right: lines('right') }, font = px => { g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; };
        g.save(); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'rtl'; font(100);
        const px = Math.min(64, 100 * (W - 150) / max(...all.left.concat(all.right).filter(l => !l.title).map(l => g.measureText(l.text).width)));
        ['left', 'right'].forEach((side, at) => {
            g.save(); g.translate(at * w / 2, top); g.scale(w / 2 / W, h / H); g.lineWidth = 7; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2.5; g.strokeRect(48, 48, W - 96, H - 96);
            all[side].forEach(l => {
                if (!l.title) { font(px); g.fillText(l.text, W / 2, l.y + l.high * 0.68); return; }
                font(150); g.fillText(l.text, W / 2, 225); g.fillRect(W / 2 - 200, 292, 400, 4); g.save(); g.translate(W / 2, 294); g.rotate(PI / 4); g.fillRect(-15, -15, 30, 30); g.restore();
            });
            g.restore();
        });
        g.restore();
    }
    // Le livre, ouvert à plat, les pages vers le haut, le bas du livre vers +z : une reliure de cuir et de laiton, deux blocs de feuilles dont on voit la tranche, et dessus les deux pages imprimées, un peu gondolées.
    const BOOK = { w: 8.8, z: 6, base: 0.32 };
    function openBook(m) {
        const { w, z, base } = BOOK, high = t => 0.4 + 1.5 * (1 - Math.exp(-7 * t)) - 0.4 * t * t, leather = lin('#5a1420');
        m.style(leather, MAT.fruit).box(-0.5, -0.12, -z - 0.6, 0.5, 0.2, z + 0.6, 0.1);
        [-1, 1].forEach(c => {
            const X = w + 1.05, Z = z + 0.6; m.style(leather, MAT.fruit).box(min(c * 0.4, c * X), 0, -Z, max(c * 0.4, c * X), base, Z, 0.1);
            m.style(COL.brass, MAT.gold).tube([[c * 0.5, base, -Z + 0.2], [c * (X - 0.2), base, -Z + 0.2], [c * (X - 0.2), base, Z - 0.2], [c * 0.5, base, Z - 0.2]], 0.07, 6);
            [-1, 1].forEach(d => m.box(min(c * (X - 1.3), c * (X + 0.08)), -0.06, min(d * (Z - 1.3), d * (Z + 0.08)), max(c * (X - 1.3), c * (X + 0.08)), base + 0.08, max(d * (Z - 1.3), d * (Z + 0.08)), 0.06));
            // La tranche : seize liasses, tour à tour claires et foncées, un peu décalées. En bas, les feuilles dépassent davantage.
            const L = 16, at = (t, q, out) => [c * (0.12 + (w + 0.4 * (1 - q)) * t), base + q * high(t), 0, out];
            for (let k = 0; k < L; k++) {
                const out = k % 2 ? 0.05 : 0, q0 = k / L, q1 = (k + 1) / L; m.style([[0.8, 0.7, 0.5], [0.62, 0.51, 0.33]][k % 2], MAT.print);
                [-1, 1].forEach(d => m.sheet((u, v) => { const p = at(u, mix(q0, q1, c * d > 0 ? v : 1 - v)); return [p[0], p[1], d * (z + out)]; }, 18, 1, () => [-1, 0]));
                m.sheet((u, v) => { const p = at(1, mix(q0, q1, c > 0 ? 1 - v : v)); return [p[0] + c * out, p[1], mix(-z, z, u)]; }, 1, 1, () => [-1, 0]);
            }
            // Deux feuilles : celle de dessous, vierge, et la page que l'on lit, dont le coin du bas se relève.
            const page = (up, curl) => (u, v) => { const t = u, d = c > 0 ? 1 - v : v; return [c * (0.12 + w * t - curl * 0.25 * Math.pow(t, 8) * d), base + high(t) + up + curl * Math.pow(t, 6) * (0.25 + 0.75 * d * d), mix(-z, z, d)]; };
            m.style([0.86, 0.78, 0.6], MAT.print).sheet(page(0.01, 0), 22, 2, () => [-1, 0]);
const text = page(0.06, c > 0 ? 0.55 : 0.8), bands = []; let done = 0; m.style([0.93, 0.87, 0.72], MAT.print);
            lines(c > 0 ? 'right' : 'left').filter(l => l.red).forEach(l => { bands.push([done, l.y / SHEET.h, 0], [l.y / SHEET.h, (l.y + l.high) / SHEET.h, 2]); done = (l.y + l.high) / SHEET.h; }); bands.push([done, 1, 0]);
            // Une bande par encre : `d` va du haut de la page (0) au bas (1).
            bands.forEach(([d0, d1, ink]) => { const deep = v => mix(d0, d1, c > 0 ? 1 - v : v); m.sheet((u, v) => text(u, c > 0 ? 1 - deep(v) : deep(v)), 30, max(1, Math.round((d1 - d0) * 14)), (u, v) => [ink + 0.5 + c * 0.498 * u, mix(S.ATLAS.book, 1, mix(0.004, 0.996, deep(v)))]); });
        });
        // Le signet de soie rouge, couché dans le pli.
        m.style(lin('#a3121c'), MAT.cloth).sheet((u, v) => { const d = mix(-z - 0.3, z + 0.9, u); return [(v - 0.5) * 0.36 + 0.07 * sin(d * 0.7), base + 0.62 + 0.03 * cos(d * 2), d]; }, 24, 1);
        return m;
    }
    // Le pupitre de la synagogue. Le lecteur est du côté de +z, vers la place centrale : c'est par là que l'on arrive. On ne monte pas sur un livre de prières : js/yearWheelCore.js (DESK) garde le marcheur autour.
    S.book = function (m) { return put(m, desk, [0, 0, 0], { size: C.DESK.size }); };
    function desk(m) {
        const { tilt, y, w, z } = C.DESK, under = d => y - d * Math.tan(tilt) - 0.95 / cos(tilt), X = w - 1, Z = 4.4, wood = () => m.style(COL.wood, MAT.wood), panel = (x0, y0, x1, y1, c) => m.box(x0, y0, min(c * Z, c * (Z + 0.22)), x1, y1, max(c * Z, c * (Z + 0.22)), 0.1);
        wood().box(-X - 0.8, -0.6, -Z - 0.8, X + 0.8, 0.45, Z + 0.8, 0.12).box(-X - 0.4, 0.45, -Z - 0.4, X + 0.4, 0.9, Z + 0.4, 0.12);
        // Le corps, coupé en biais sous la tablette, et ses panneaux.
        [-1, 1].forEach(c => { m.sheet((a, b) => { const d = mix(-Z, Z, c > 0 ? 1 - a : a); return [c * X, mix(0.9, under(d), b), d]; }, 1, 6); m.sheet((a, b) => [mix(-X, X, c > 0 ? a : 1 - a), mix(0.9, under(c * Z), b), c * Z], 4, 6); });
        [-1, 1].forEach(c => { panel(c * 6.7 - 2.7, 1.55, c * 6.7 + 2.7, under(Z) - 0.35, 1); panel(c * 6.7 - 2.7, 2, c * 6.7 + 2.7, 10.4, -1); }); panel(-3.3, 2, 3.3, 10.4, -1);
        m.style(COL.brass, MAT.gold).box(-X - 0.12, 0.9, -Z - 0.12, X + 0.12, 1.2, Z + 0.12, 0.05);
        put(m, s => plate(s, 'סליחות', 5.6), [0, 2.35, Z + 0.2]); put(m, s => plate(s, 'סליחות', 5.6), [0, 7, -Z - 0.42], { yaw: PI });
        put(m, s => {
            s.style(COL.wood, MAT.wood).box(-w, -0.9, -z, w, -0.15, z, 0.15).box(-w, -0.9, z, w, 1.1, z + 0.7, 0.18);
            s.style(COL.brass, MAT.gold).tube([[-w + 0.35, -0.13, z - 0.1], [-w + 0.35, -0.13, -z + 0.35], [w - 0.35, -0.13, -z + 0.35], [w - 0.35, -0.13, z - 0.1]], 0.09, 6); [-1, 1].forEach(c => s.ball(c * w, 1.2, z + 0.35, 0.45, 12).ball(c * w, -0.5, -z, 0.6, 12));
            put(s, openBook, [0, 0, 0]);
        }, [0, y, 0], { tilt });
        // Le bout du signet passe par-dessus le rebord et pend un peu, sans cacher la plaque.
        const e = [0, y + (BOOK.base + 0.62) * cos(tilt) - (BOOK.z + 0.9) * sin(tilt), (BOOK.base + 0.62) * sin(tilt) + (BOOK.z + 0.9) * cos(tilt)], lip = [0, y + 1.15 * cos(tilt) - (z + 0.75) * sin(tilt), 1.15 * sin(tilt) + (z + 0.75) * cos(tilt)];
        soft(m, () => m.style(lin('#a3121c'), MAT.cloth).sheet((u, v) => { const x = (v - 0.5) * 0.36 - 0.05; if (u < 0.5) { const k = u / 0.5; return [x, mix(e[1], lip[1] + 0.06, k), mix(e[2], lip[2], k)]; } const k = (u - 0.5) / 0.5; return [x + 0.06 * sin(k * 3), lip[1] + 0.06 - k * 0.9, lip[2] + 0.08 + 0.04 * sin(k * 3)]; }, 20, 1));
        // Deux bougies, pour les Seli'hot dites avant l'aube.
        [-1, 1].forEach(c => { const x = c * C.DESK.candle; m.style(COL.brass, MAT.gold).lathe(x, 0.5, [[2, -0.4], [2, 0.3], [1.1, 0.7], [0.42, 1.2], [0.36, 4], [0.62, 4.3], [0.36, 4.6], [0.34, 8], [0.7, 8.5], [1.3, 9.1], [1.3, 9.35], [0, 9.3]], 20); candle(m, x, 9.3, 0.5, 0.95, true); });
        return m;
    }
    S.PRAYER = { verses: VERSES, refrain: REFRAIN, lines, draw: drawPrayer };

    // Les dix jours de techouva : dix dalles, de la couronne de Roch Hachana à la balance de Kippour, avec la lettre de chaque jour. Elles passent du rouge au blanc :
    // « même rouges comme l'écarlate, vos fautes deviendront blanches comme la neige » (Yechaya 1:18). De chaque côté, une lampe qui s'allume quand on passe (js/app/year-wheel.js).
    function tenDays(m) {
        const D = C.DAY;
        soft(m, () => m.style(COL.pale, MAT.paving).sheet((a, b) => { const p = C.dayLine(a * 1.12 - 0.06), w = 1.7 * (b * 2 - 1); return [p.v + w * cos(p.yaw), 0.08, -p.u + w * sin(p.yaw)]; }, 60, 1));
        C.DAYS.forEach((d, k) => put(m, s => dayTile(s, k, D), [d.v, 0, -d.u], { yaw: d.yaw }));
    }
    // La case du jour k + 1, et ses deux lampes. `D` : ses mesures (C.DAY, ou C.CLIMB sur la tour).
    function dayTile(s, k, D) {
        const red = lin('#8c2420'), white = [0.9, 0.88, 0.84], w = D.wide, l = D.deep, h = D.high, tone = [0, 1, 2].map(q => red[q] + (white[q] - red[q]) * Math.pow(k / 9, 1.3));
        s.style(tone, MAT.stone).box(-w, -0.6, -l, w, h, l, 0.12);
        s.style(COL.brass, MAT.gold); [-1, 1].forEach(c => s.box(c * (w - 0.55) - 0.09, h - 0.1, -l + 0.46, c * (w - 0.55) + 0.09, h + 0.05, l - 0.46, 0.02).box(-w + 0.46, h - 0.1, c * (l - 0.55) - 0.09, w - 0.46, h + 0.05, c * (l - 0.55) + 0.09, 0.02));
        put(s, q => q.style(lin('#1d2c5e'), MAT.stitched).sheet((a, b) => [(a - 0.5) * 5.4, (b - 0.5) * 5.4, 0], 1, 1, (a, b) => K.spot(C.DAY_NAMES[k], 0.375 + a * 0.25, 0.11 + b * 0.78)), [0, h + 0.03, 0], { tilt: -PI / 2 });
        [-1, 1].forEach(c => s.style(COL.brass, MAT.gold).lathe(c * D.lamp, 0, [[0.62, -0.4], [0.62, 0.2], [0.2, 0.45], [0.16, 2], [0.3, 2.15], [0.62, 2.5], [0.56, 2.52], [0, 2.3]], 14));
    }
    const NEAR = {
        Iyar(m, on) {
            on(s => { s.style(COL.pale, MAT.stone); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; s.ball(cos(a) * 8.6, 0.3, sin(a) * 8.6, 0.95 + 0.3 * noise(k, 3), 8, 0.7); } }, 240, 0);
            on(s => { table(s, 6, 3.4, 2.3, COL.linen); put(s, q => matsa(q, 1.25, 3), [-1.4, 2.35, 0]); goblet(s, 1.6, 2.35, 0, 0.42); put(s, q => { q.style(COL.pale, MAT.stone).box(-2.6, -1, -0.4, 2.6, 6.4, 0.4, 0.2); plate(q, 'פסח שני', 4.6); }, [0, 0, -3.4]); put(s, q => plate(q, 'פסח שני', 4.6), [0, 5.2, -2.9]); }, C.SECOND.u, C.SECOND.v);
            on(s => { s.style(COL.wood, MAT.wood).box(-0.35, 0, -0.35, 0.35, 7, 0.35, 0.05); put(s, q => plate(q, 'ל״ג בעומר', 7), [0, 6, 0.5]); }, 252, -13);
            on(s => put(s, q => plate(q, 'יום העצמאות', 6.4), [0, 1.35, 5.3], { tilt: -0.35 }), C.FLAG.u, C.FLAG.v);
            on(s => tent(s, lin('#b99b78')), 206, 12, 0.4); on(s => tent(s, lin('#a08263')), 210, -8, -0.3);
            wild(m, 1, 230, [lin('#9a9a45'), lin('#8fa24e')], [lin('#c33b32'), lin('#e0b030')], (u, v) => hypot(u - 240, v) > 10);
        },
        Sivan(m, on) {
            Q.QUESTS.Sivan.items.forEach((q, k) => on(s => stele(s, ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳'][k]), q.u, q.v, Math.atan2(q.v, 374 - q.u) * 0.7));
            soft(m, () => ears(m, -45, -204, 2, lin('#d59f3e'), false, 8, 150)); [[-33, -196], [-30, -210], [-36, -222]].forEach((p, k) => sheaf(m, p[0], C.monthGround(2, -p[1], p[0]), p[1], 0.85, k)); on(s => { s.style(COL.wood, MAT.wood).box(-0.3, 0, -0.3, 0.3, 5, 0.3, 0.05); put(s, q => plate(q, 'רות', 4), [0, 4.6, 0.45]); }, 213, -30);
            on(s => { table(s, 8, 4, 2.3, COL.linen); [[-2.5, 'grape'], [0, 'fig'], [2.5, 'pomegranate']].forEach(q => put(s, b => { basket(b, q[1], 1.05, 0.9); }, [q[0], 2.35, 0])); put(s, q => { q.style(COL.wood, MAT.wood).box(-0.3, 0, -0.3, 0.3, 6.4, 0.3, 0.05); plate(q, 'ביכורים', 5); }, [0, 0, -2.9]); put(s, q => plate(q, 'ביכורים', 5), [0, 5.7, -2.5]); }, 208, 34);
            [[332, 74], [336, -76], [206, 6], [258, -58], [256, 60]].forEach((p, k) => on(s => roundTree(s, 0, 0, 0, lin(k % 2 ? '#5d8a3a' : '#4f8037'), k), p[0], p[1]));
            wild(m, 2, 380, [lin('#6f9a40'), lin('#8aa84c')], [lin('#e8d9c4'), lin('#c86a9a'), lin('#e0b030')], (u, v) => hypot(u - 374, v) > 45 && hypot(u - 204, v + 45) > 9);
        },
        Tamuz(m, on) {
            Q.QUESTS.Tamuz.items.forEach((q, k) => on(s => stele(s, ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳'][k]), q.u, q.v)); on(greatLamp, 240, 0); on(s => { s.style(COL.pale, MAT.stone).box(-3.4, -1, -0.6, 3.4, 3.2, 0.6, 0.2); put(s, q => plate(q, 'י״ז בתמוז', 6), [0, 2, 0.72]); }, 254, -9);
            on(portrait, C.HILOULA.u, C.HILOULA.v, C.HILOULA.yaw);
            // Derrière la brèche, des maisons de Jérusalem.
            [[398, -46, 0.2], [402, 40, -0.2], [404, -10, 0.05], [396, 78, -0.3], [398, -80, 0.3]].forEach(p => on(s => home(s, 11, 9, 8 + noise(p[1], 2) * 4), p[0], p[1], p[2]));
            [[206, -30], [210, 34], [262, -54], [258, 56]].forEach((p, k) => on(s => A.oliveTree(s, 0, 0, 0, 1.4, random(k + 3)), p[0], p[1])); wild(m, 3, 170, [lin('#a08f4a'), lin('#8a7a3c')], []);
        },
        Av(m, on) {
            // Tou BéAv, à l'écart du Temple en feu : une clairière au milieu des vignes, où les jeunes filles dansent (Michna Taanit 4:8). Les rangs laissent passer.
            const T = Q.VINES; [[17, -12], [17, 0], [17, 12], [23.5, -12], [23.5, 0], [23.5, 12]].forEach((p, k) => on(vine, T.u + p[0], T.v + p[1], PI * (k % 2))); [[-4, 14], [8, 15]].forEach(p => on(vine, T.u + p[0], T.v + p[1], PI / 2)); on(vine, T.u + 6, T.v - 15, PI / 2);
            // Deux pancartes : l'une pour qui vient de la place, l'autre pour qui vient du chemin.
            const board = s => { s.style(COL.wood, MAT.wood).box(-0.35, 0, -0.35, 0.35, 5.4, 0.35, 0.05); put(s, q => plate(q, 'ט״ו באב', 6), [0, 4.8, 0.5]); }; on(board, T.u - 11, T.v - 9, PI); on(board, T.u + 30, T.v - 6);
            [[-9, 8], [11.5, -6], [11.5, 6.5]].forEach(p => on(s => { const b = ITEMS.grape(); put(s, q => { q.v = b.v.slice(); q.i = b.i.slice(); q.n = b.n; }, [0, 0, 0], { size: 1.3 }); }, T.u + p[0], T.v + p[1]));
            Q.QUESTS.Av.items.forEach((q, k) => on(s => stele(s, ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳'][k]), q.u, q.v)); on(greatLamp, 240, 0); on(s => { s.style(COL.pale, MAT.stone).box(-3.4, -1, -0.6, 3.4, 3.2, 0.6, 0.2); put(s, q => plate(q, 'ט׳ באב', 6), [0, 2, 0.72]); }, 254, 9);
            // Des pierres tombées autour de l'esplanade ; dans la grande entrée, des pierres et des poutres de cèdre brûlées, couchées (dressées, elles se croiseraient) : on n'entre pas dans le feu.
            const rnd = random(5); for (let k = 0; k < 46; k++) { const v = (k % 2 ? 1 : -1) * (32 + rnd() * 24), u = 340 + rnd() * 72, t = 0.7 + rnd() * 1.4; on(s => s.style(COL.pale, MAT.stone).box(-t * 1.3, -0.4, -t, t * 1.3, t * 1.1, t, 0.15), u, v, rnd() * 3); }
            put(m, s => {
                // Un mur de gros blocs tombés, serrés et tous de travers, puis d'autres qui ont roulé devant.
                [-4.4, -2.2, 0, 2.2, 4.4].forEach((x, k) => [0, 1, 2].forEach(r => { const w = 1.5 + 0.35 * noise(k * 3, r), h = 1.05 + 0.3 * noise(r * 5, k); put(s, b => b.style(COL.pale, MAT.scorched).box(-w, -h, -1.1, w, h, 1.1, 0.16), [x + (r % 2 ? 1 : 0) * 0.9 - 0.4, 0.8 + r * 1.95, -0.3 + 0.9 * noise(k, r * 7)], { yaw: (noise(k, r + 3) - 0.5) * 1.1, roll: (noise(k + 9, r) - 0.5) * 0.7, tilt: (noise(k, r + 20) - 0.5) * 0.5 }); }));
                for (let k = 0; k < 8; k++) { const w = 0.5 + 0.5 * noise(k, 4); put(s, b => b.style(COL.pale, MAT.scorched).box(-w * 1.3, -w * 0.7, -w, w * 1.3, w * 0.7, w, 0.12), [-5.4 + k * 1.5, 0.25 + 0.2 * noise(k, 8), 1.7 + 1.2 * noise(k, 2)], { yaw: k * 1.3, roll: (noise(k, 6) - 0.5) * 0.9 }); }
                [[-5.6, 4.4, 1.4, 1.6, 7.1, 0.3], [-1.8, 5.1, 0.8, 5.2, 7.9, -0.4], [-4.9, 0.7, 3.4, 0.6, 1.3, 3.1]].forEach(q => s.style(lin('#2a1a12'), MAT.wood).rod([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0.5, 8));
            }, (p => [p[2], p[1], -p[0]])(C.templeAt(-94, 144, -317.5)));
            [[206, 32], [208, -34], [284, 62], [260, 54]].forEach((p, k) => on(s => cypress(s, k), p[0], p[1])); wild(m, 4, 130, [lin('#8d7d52'), lin('#75683f')], [], (u, v) => hypot(u - T.u, v - T.v) > 11);
        },
        Elul(m, on) {
            Q.QUESTS.Elul.items.forEach(q => on(lantern, q.u, q.v));
            // La synagogue : trois fenêtres éclairées, la porte ouverte.
            on(s => { s.style(COL.pale, MAT.stone).box(-13, -1, -9, 13, 14, 9, 0.2).style(COL.brick, MAT.stone).box(-13.8, 13.4, -9.8, 13.8, 14.8, 9.8, 0.2); const p = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * PI / 2; p.push([cos(a) * 7, 14.6 + sin(a) * 6]); } s.style(lin('#b98f60'), MAT.plaster).lathe(0, 0, p, 28); s.style([2.4, 1.5, 0.6], MAT.glow); [-8.5, 8.5].forEach(x => s.box(x - 1.5, 5, 9, x + 1.5, 9.4, 9.08).lathe(x, 9.02, [[1.5, 9.4], [0, 9.41]], 16)); s.box(-2.2, 0, 9, 2.2, 7, 9.08); s.style(COL.wood, MAT.wood).box(-3, 0, 8.9, -2.2, 7.6, 9.6, 0.1).box(2.2, 0, 8.9, 3, 7.6, 9.6, 0.1).box(-3.2, 7, 8.9, 3.2, 7.9, 9.7, 0.1); put(s, q => plate(q, 'סליחות', 9), [0, 10.6, 9.2]); s.style(COL.pale, MAT.paving).box(-5, -1, 9, 5, 0.3, 13, 0.1); }, 374, -62, 0.12);
            [[206, -32], [210, 36], [262, 56], [398, 62], [330, 70], [398, 18]].forEach((p, k) => on(s => A.oliveTree(s, 0, 0, 0, 1.4 + (k % 2) * 0.3, random(k + 11)), p[0], p[1])); wild(m, 5, 230, [lin('#a3843f'), lin('#8f8a45')], [lin('#e8d9c4')], (u, v) => hypot(u - 366, v) > 16 && hypot(u - 236, v) > 12);
        },
        Tishri(m, on) {
            // Le cédrat, le palmier, le myrte et le saule, là où l'on trouve chaque espèce.
            on(s => roundTree(s, 0, 0, 0, lin('#3f7a34'), 2, (x, y, z) => s.style(lin('#e6cf3a'), MAT.fruit).ball(x, y, z, 0.3, 9, 1.35), 20), 206, -40.5); on(s => { const p = S.palm(1)(); s.v = p.v.slice(); s.i = p.i.slice(); s.n = p.n; }, 208, 42);
            on(s => { s.style(lin('#3c6b2f'), MAT.leaf); [0, 1, 2, 3, 4].forEach(k => A.blob(s, cos(k * 1.3) * 1.5, 1.4 + (k % 2) * 0.8, sin(k * 1.3) * 1.3, 1.5, k * 0.3)); }, 338, 9);
            on(s => { s.style(COLS.bark, MAT.wood); A.trunk(s, 0, 0, 0, 5.5, 0.5, 0.4, 2); soft(s, () => { s.style(lin('#7f9a55'), MAT.straw); for (let k = 0; k < 46; k++) { const a = k * 2.399, r = 1.2 + (k % 5) * 0.5; s.tube([[0.4, 5.6, 0], [cos(a) * r, 7.2, sin(a) * r], [cos(a) * r * 1.5, 5, sin(a) * r * 1.5], [cos(a) * r * 1.6, 1.6 + (k % 4) * 0.5, sin(a) * r * 1.6]], 0.13, 4); } }); }, 406, 80); on(s => s.style([0.06, 0.2, 0.24], MAT.gem).lathe(0, 0, [[0, 0.16], [6, 0.16]], 26, 1.4), 402, 86);
            on(insideSoucca, C.SOUCCA.u, C.SOUCCA.v); on(s => panel(s, C.SPECIES), C.SPECIES.u, C.SPECIES.v, C.SPECIES.yaw); on(s => { s.style(COL.wood, MAT.wood).box(-0.35, 0, -0.35, 0.35, 5, 0.35, 0.05); put(s, q => plate(q, 'כיפור', 6), [0, 5.4, 0.4]); }, 360, 52);
            on(s => { s.style(COL.wood, MAT.wood).lathe(0, 0, [[4.2, 0], [4, 0.8], [1.2, 1.4], [1, 3.4], [2.8, 4], [0, 4.1]], 18); put(s, q => scroll(q, 0.95), [0, 7.6, 0]); put(s, q => plate(q, 'שמחת תורה', 7), [0, 2.4, 4.1], { tilt: -0.25 }); }, 406, 0);
            wild(m, 6, 250, [lin('#8f9a45'), lin('#7d8a3a')], [lin('#e0b030'), lin('#c9702a')], (u, v) => hypot(u - C.SOUCCA.u, v - C.SOUCCA.v) > 17 && hypot(u - 236, v) > 14 && hypot(u - 406, v) > 10 && !C.DAYS.some(d => hypot(u - d.u, v - d.v) < 8));
            tenDays(m);
        },
        Heshvan(m, on) {
            on(s => { dome(s, 11, 8); put(s, q => plate(q, 'רחל', 5), [0, 7, 5.75]); }, 205, 36, -0.1); on(s => A.oliveTree(s, 0, 0, 0, 1.7, random(4)), 214, 50); on(s => A.oliveTree(s, 0, 0, 0, 1.4, random(6)), 204, 20);
            on(ark, 264, -50, -0.25);
            on(s => { s.style(COL.pale, MAT.stone).lathe(0, 0, [[5, -0.5], [5, 2.4], [3.9, 2.5], [3.8, 0.8]], 26).style([0.05, 0.22, 0.28], MAT.gem).lathe(0, 0, [[0, 1.4], [3.9, 1.4]], 24); s.style(COL.wood, MAT.wood); [-1, 1].forEach(a => s.box(a * 4.4 - 0.3, 2.2, -0.3, a * 4.4 + 0.3, 8, 0.3, 0.05)); s.rod([-4.8, 7.6, 0], [4.8, 7.6, 0], 0.35, 8).rod([0, 7.4, 0], [0, 4.2, 0], 0.07, 5); s.style(lin('#a8713f'), MAT.wood).lathe(0, 0, [[0.6, 3], [0.8, 4.2], [0.7, 4.2], [0.55, 3.1]], 12); }, 240, 0);
            wild(m, 7, 170, [lin('#7c6a3c'), lin('#8a7a48')], [], (u, v) => u < 328);
            // Le bord des champs : l'herbe que la charrue a laissée. Dans les champs, des mottes et quelques pierres remontées.
            soft(m, () => {
                const rnd = random(77), F = C.FIELD, set = (u, v, h) => C.monthGround(7, u, v) + h;
                for (let k = 0; k < 330; k++) { const p = F.plots[k % 2], s = rnd(), side = k % 5, u = side < 3 ? mix(F.u0 - 1, F.u1 + 1, s) : side === 3 ? F.u0 - 0.6 - rnd() : F.u1 + 0.6 + rnd(), v = side < 3 ? (side === 0 ? (p[0] < -10 ? p[0] - 1.5 * rnd() : p[1] + 1.5 * rnd()) : -2 + 3 * (rnd() - 0.5)) : mix(p[0], p[1], s); if (C.tilth(u, v) < 0) tuft(m, v, set(u, v, 0), -u, 0.6 + rnd() * 0.8, lin(['#8a7a48', '#7f8a45', '#9a8850'][k % 3]), k); }
                for (let k = 0; k < 260; k++) { const u = mix(F.u0 + 1, F.u1 - 1, rnd()), v = -71 + rnd() * 142, h = C.tilth(u, v), r = 0.1 + rnd() * 0.17; if (h > 0.1) bead(m.style(lin(k % 9 ? ['#5d3c24', '#7a5231', '#6b4529'][k % 3] : '#a39580'), MAT.plaster), v, set(u, v, h + r * 0.25), -u, r, 0.7); }
            });
        },
        Kislev(m, on) {
            on(s => { K.stand(s, 5.4, 1.6); put(s, q => jug(q, true), [0, 1.6, 0], { size: 4.2 }); }, 238, 0);
            on(topStand, C.SEVIVON.u, C.SEVIVON.v); on(donuts, C.DONUTS.u, C.DONUTS.v);
            // Des maisons aux fenêtres éclairées, un peu de neige sur les toits.
            [[208, 14, -0.2], [206, -18, 0.2], [262, -34, 0.4], [330, -52, 0.5], [404, -74, 0.4], [404, 74, -0.4]].forEach(p => on(s => { home(s, 10, 8, 8); s.style([2.2, 1.3, 0.45], MAT.glow).box(1.8, 3.4, 4, 3.6, 5.6, 4.1); s.style(lin('#eef2f6'), MAT.plaster).box(-5.3, 8.3, -4.3, 5.3, 8.9, 4.3, 0.25); }, p[0], p[1], p[2]));
            [[258, -8], [336, -34], [330, 30], [212, -56], [398, -20]].forEach((p, k) => on(s => cypress(s, k + 4), p[0], p[1])); wild(m, 8, 150, [lin('#6f8296'), lin('#8496a6')], [lin('#dfe8f0')], (u, v) => abs(v - C.HOUSE770.v) > 19 || u < 327 || u > 358);
        },
        Tevet(m, on) {
            Q.QUESTS.Tevet.items.forEach((q, k) => on(s => stele(s, ['ח׳ בטבת', 'ט׳ בטבת', 'י׳ בטבת'][k]), q.u, q.v)); on(greatLamp, 240, 0);
            on(s => { s.style(COL.brass, MAT.gold).box(-6.4, 0, -1.4, 6.4, 0.8, 1.4, 0.15).lathe(0, 0, [[0.4, 0.8], [0.35, 5.4], [0.6, 5.6], [0, 5.7]], 12); [1, 2, 3, 4].forEach(k => { const r = k * 1.35, p = []; for (let q = 0; q <= 14; q++) { const a = PI * q / 14; p.push([-cos(a) * r, 5 - sin(a) * r * 0.62, 0]); } s.style(COL.brass, MAT.gold).tube(p, 0.2, 7); [-1, 1].forEach(c => candle(s, c * r, 5, 0, 0.42, true)); }); candle(s, 0, 5.6, 0, 0.46, true); }, 206, 32);
            // Le palais où l'on conduit Esther : quatre colonnes, un voile, un trône.
            on(s => { s.style(COL.linen, MAT.paving).box(-9, -1, -6, 9, 0.7, 6, 0.1); [-7.6, -3, 3, 7.6].forEach(x => { s.style(COL.linen, MAT.plaster).lathe(x, 4.6, [[1, 0.7], [0.75, 1.3], [0.7, 9], [1.1, 9.8]], 14); }); s.style(COL.brass, MAT.gold).box(-9, 9.8, -6, 9, 11, 6, 0.2); s.style(lin('#7b2f6b'), MAT.cloth).sheet((u, v) => [mix(-8.6, 8.6, u), 9.8 - v * 9, -5.4 + 0.4 * sin(u * 40)], 60, 3); s.style(COL.brass, MAT.gold).box(-1.6, 0.7, -3.6, 1.6, 2.5, -0.8, 0.15).box(-1.6, 0.7, -4.2, 1.6, 6.4, -3.6, 0.15); s.style(COL.red, MAT.cloth).box(-1.3, 2.5, -3.6, 1.3, 2.8, -1, 0.1); put(s, q => plate(q, 'אסתר', 6), [0, 10.4, 6.1]); }, 210, -34);
            // Le camp : des feux éteints, des boucliers et des lances.
            on(s => { s.style(COL.dark, MAT.wood); for (let k = 0; k < 5; k++) { const a = k * 1.25; s.rod([cos(a) * 1.8, 0, sin(a) * 1.8], [-cos(a) * 0.5, 8, -sin(a) * 0.5], 0.14, 6); } s.style(lin('#8a5a34'), MAT.copper); [-1, 1].forEach(c => s.ball(c * 2.4, 1.4, 1.2, 1.4, 14, 1)); }, 328, 18); on(s => { s.style(COL.dark, MAT.wood); for (let k = 0; k < 5; k++) { const a = k * 1.25; s.rod([cos(a) * 1.8, 0, sin(a) * 1.8], [-cos(a) * 0.5, 8, -sin(a) * 0.5], 0.14, 6); } }, 328, -20);
            wild(m, 9, 130, [lin('#8c989e'), lin('#a3aeb4')], []);
        },
        Shevat(m, on) {
            const e = [lin('#d59f3e'), lin('#d8bd72')]; soft(m, () => { ears(m, 44, -200, 10, e[0], false, 7.5, 170); ears(m, -46, -200, 10, e[1], true, 7.5, 150); });
            on(vine, 263, 52, -0.2);
            on(s => roundTree(s, 0, 0, 0, lin('#4f8037'), 4, (x, y, z) => FRUITS.fig(s, x, y, z, 1.3)), 264, -58); on(s => roundTree(s, 0, 0, 0, lin('#5d8a3a'), 6, (x, y, z, k) => { put(s, q => FRUITS.pomegranate(q, 0, 0, 0, 1.1), [x, y, z], { yaw: k, tilt: PI - 0.25 }); }), 336, 66);
            on(s => { A.oliveTree(s, 0, 0, 0, 1.75, random(8)); laden(s, leaves(s), 80, (x, y, z, k) => nut(s.style(BERRY.olive[k % 3], MAT.fruit), x, y, z, 0.19, 1.35, k, 0.9)); }, 337, -66); on(s => { const p = S.palm(2)(); s.v = p.v.slice(); s.i = p.i.slice(); s.n = p.n; }, 398, -70);
            on(s => { table(s, 11, 5, 2.3, COL.linen); goblet(s, -4.4, 2.35, 0, 0.5); goblet(s, 4.4, 2.35, 0, 0.5, COL.brass); }, 240, 0); on(s => { s.style(COL.wood, MAT.wood).box(-0.35, 0, -0.35, 0.35, 7, 0.35, 0.05); put(s, q => plate(q, 'ט״ו בשבט', 7), [0, 6, 0.5]); }, 246, -12);
            [[206, 0], [398, 60], [400, -26]].forEach((p, k) => on(s => blossom(s, 0.62, k + 2), p[0], p[1])); wild(m, 10, 340, [lin('#8fb05a'), lin('#a3bd68')], [lin('#f1cdd6'), lin('#e8e2f0'), lin('#c33b32')]);
        },
        // Le banquet est une forme à part : quand on lui tourne le dos, on ne le dessine pas.
        'Adar:banquet'(m, on) { on(banquet, Q.FEAST.u, 0); },
        Adar(m, on) {
            Q.QUESTS.Adar.items.forEach(q => on(lantern, q.u, q.v));
            // La lecture de la Méguila : une large table habillée de velours, le parchemin au milieu, tourné vers le lecteur, et deux bougies.
            on(s => { table(s, 9, 5, 1.9, lin('#3a2f7b')); s.style(COL.brass, MAT.gold); [-2.62, 2.62].forEach(z => s.box(-4.6, 1.55, z - 0.04, 4.6, 1.72, z + 0.04, 0.02)); put(s, q => scroll(q, 0.4), [0, 2.95, 0.1], { tilt: -1.05 }); [-3.6, 3.6].forEach(x => { s.style(COL.silver, MAT.gold).lathe(x, -1.4, [[0.45, 1.97], [0.4, 2.05], [0.1, 2.15], [0.1, 2.75], [0.28, 2.9], [0, 2.9]], 14); candle(s, x, 2.88, -1.4, 0.2, true); }); }, Q.READING.u, Q.READING.v, PI);
            // Michloa'h manot : un panier d'oreilles d'Aman ; un autre de fruits, avec une bouteille.
            on(s => { table(s, 7, 3.6, 2.3, COL.linen); put(s, b => basket(b, 'hamantash', 1.2, 0.8), [-1.8, 2.35, 0]); put(s, b => basket(b, 'pomegranate', 1.2, 0.8), [1.3, 2.35, 0]); put(s, b => bottle(b, '#4a1230'), [3, 2.35, 0.5]); }, 336, -46);
            on(s => { s.style(COL.pale, MAT.stone).box(-2, -1, -2, 2, 2.4, 2, 0.2).style(COL.brass, MAT.gold).lathe(0, 0, [[1.3, 2.4], [1.5, 2.8], [1.5, 4.8], [1.1, 5.4], [0, 5.5]], 20); s.style(COLS.night, MAT.plain).box(-0.6, 5.42, -0.12, 0.6, 5.54, 0.12); s.style(COL.brass, MAT.gold); for (let k = 0; k < 9; k++) s.lathe(cos(k * 2.4) * 1.7, sin(k * 2.4) * 1.7, [[0, 2.42], [0.32, 2.42], [0.32, 2.52], [0, 2.52]], 10); }, 334, 46);
            Q.CANNONS.forEach(p => on(K.cannon, p[0], p[1]));
            on(s => { K.stand(s, 5, 1.4); put(s, q => tablets(q, 0.8), [0, 1.4, 0]); s.style(COL.wood, MAT.wood).box(4.6, 0, -0.3, 5.2, 5, 0.3, 0.05); put(s, q => plate(q, 'ז׳ באדר', 5), [4.9, 4.8, 0.45]); }, 262, 52);
            // Les guirlandes de fanions et les ballons, derrière le banquet, et au-dessus du chemin rond, des deux côtés du mois : on passe dessous en arrivant.
            const garland = POSTS => s => {
                const gay = ['#c33b32', '#e0b030', '#2f7f9e', '#7b2f6b', '#4f8f3a'].map(lin); s.style(COL.wood, MAT.wood); POSTS.forEach(x => s.box(x - 0.4, 0, -0.4, x + 0.4, 12.5, 0.4, 0.1));
                soft(s, () => {
                    for (let g = 0; g < POSTS.length - 1; g++) { const line = x => [mix(POSTS[g], POSTS[g + 1], x), 12.2 - 3 * sin(PI * x), 0], pts = []; for (let k = 0; k <= 12; k++) pts.push(line(k / 12)); s.style(COL.linen, MAT.cloth).tube(pts, 0.06, 4); for (let k = 0; k < 11; k++) { const p = line((k + 0.5) / 11); s.style(gay[(k + g) % 5], MAT.cloth).sheet((u, v) => [p[0] + (u - 0.5) * 1.7 * (1 - v), p[1] - v * 2, 0.1 * sin(u * 5 + k)], 2, 2); } }
                    POSTS.forEach((x, n) => { for (let k = 0; k < 4; k++) { const a = k * 1.7 + n, b = [x + cos(a) * 1.1, 14.6 + (k % 2) * 1.5, sin(a) * 0.9]; s.style(COL.linen, MAT.plain).tube([[x, 12.4, 0], [(x + b[0]) / 2, 13.2, b[2] * 0.7], [b[0], b[1] - 1.1, b[2]]], 0.03, 3).style(gay[(k + n) % 5], MAT.fruit).ball(b[0], b[1], b[2], 0.95, 14, 1.18); } });
                });
            };
            on(garland([-34.5, -11.5, 11.5, 34.5]), 345, 0); [-38, 38].forEach(v => on(garland([-13, 13]), 301, v, PI / 2));
            on(s => { s.style(COL.wood, MAT.wood).box(-0.35, 0, -0.35, 0.35, 7, 0.35, 0.05); put(s, q => plate(q, 'פורים', 7), [0, 6, 0.5]); }, 281, 14);
            wild(m, 11, 260, [lin('#8fa850'), lin('#9a8f52')], [lin('#c86a9a'), lin('#e0b030'), lin('#c33b32'), lin('#7a6ac0')], (u, v) => !(abs(u - Q.FEAST.u) < 9 && abs(v) < 36) && hypot(u - 256, v - Q.READING.v) > 14);
        }
    };
    function cypress(m, k) { m.style(COLS.bark, MAT.wood); A.trunk(m, 0, 0, 0, 2.4, 0.3, 0, k); m.style(lin(k % 2 ? '#35572f' : '#2f4f2c'), MAT.leaf); A.blob(m, 0, 5, 0, 1.7, k * 0.37, 2.2); A.blob(m, 0, 7.6, 0, 1.05, k * 0.53 + 1, 2.8); return m; }
    function tent(m, color) { m.style(color, MAT.cloth); const W = 5, H = 6, D = 5; [-1, 1].forEach(c => m.sheet((u, v) => [c * W * v, H * (1 - v) - 0.3 * sin(v * PI), mix(-D, D, u) + 0], 8, 6)); m.sheet((u, v) => [mix(-W, W, u) * (1 - v), H * v, -D], 6, 4); return m.style(COL.dark, MAT.wood).rod([0, 0, D - 0.2], [0, H + 0.5, D - 0.2], 0.16, 6).rod([0, H, -D], [0, H, D], 0.12, 6); }
    function home(m, w, d, h) { m.style(COL.pale, MAT.stone).box(-w / 2, -1, -d / 2, w / 2, h, d / 2, 0.2).style(COL.brick, MAT.plaster).box(-w / 2 - 0.3, h - 0.2, -d / 2 - 0.3, w / 2 + 0.3, h + 0.6, d / 2 + 0.3, 0.15); return m.style(COL.dark, MAT.wood).box(-2.6, 0, d / 2, 0, 5.4, d / 2 + 0.15, 0.03).style(COLS.night, MAT.plain).box(w / 2 - 3.6, 3.2, d / 2, w / 2 - 1.8, 5.4, d / 2 + 0.05); }
    // L'arche : une grande caisse de bois, avec sa fenêtre en haut (Béréchit 6:14-16).
    function ark(m) { m.style(lin('#8a5a30'), MAT.wood); for (let k = 0; k < 7; k++) m.box(-13 - 0.12 * (k % 2), k * 1.35 - 0.4, -5.5 - 0.12 * (k % 2), 13 + 0.12 * (k % 2), k * 1.35 + 0.9, 5.5 + 0.12 * (k % 2), 0.12); m.style(COL.dark, MAT.wood).box(-13.8, 9, -6.3, 13.8, 9.8, 6.3, 0.15).box(-8, 9.8, -3.2, 8, 12.4, 3.2, 0.2).box(-8.8, 12.4, -4, 8.8, 13, 4, 0.15).box(2, 0, 5.5, 7, 6.4, 5.8, 0.1); m.style([1.8, 1.1, 0.4], MAT.glow).box(-1.2, 10.6, 3.2, 1.2, 11.9, 3.28); put(m, s => plate(s, 'נח', 5), [-5.5, 6, 5.75]); return m; }
    function jug(m, seal) { m.style(lin('#b06a40'), MAT.plaster).lathe(0, 0, [[0, 0], [0.32, 0.02], [0.62, 0.45], [0.66, 0.8], [0.42, 1.22], [0.2, 1.4], [0.2, 1.62], [0.32, 1.74], [0.24, 1.74], [0, 1.6]], 20); m.tube([[0.2, 1.56, 0], [0.62, 1.5, 0], [0.62, 1.05, 0]], 0.07, 7); if (seal) m.style(COL.red, MAT.plain).ball(0, 1.74, 0, 0.25, 12, 0.35); return m; }
    function hamantash(m, x, y, z, turn) { m.style(lin('#d9a85c'), MAT.fruit); const p = k => [x + cos(turn + k * TAU / 3) * 0.4, z + sin(turn + k * TAU / 3) * 0.4]; m.lathe(x, z, [[0, y], [0.34, y], [0.3, y + 0.16], [0, y + 0.14]], 9); for (let k = 0; k < 3; k++) { const a = p(k), b = p(k + 1); m.tube([[a[0], y + 0.14, a[1]], [(a[0] + b[0]) / 2, y + 0.2, (a[1] + b[1]) / 2], [b[0], y + 0.14, b[1]]], 0.1, 5); } m.style(lin('#3a2030'), MAT.fruit).lathe(x, z, [[0.17, y + 0.14], [0.11, y + 0.23], [0, y + 0.26]], 7); return m; }
    function blossom(m, s, seed) { m.style(COLS.bark, MAT.wood).tube([[0, -0.5, 0], [0.6 * s, 4 * s, 0], [-0.4 * s, 8 * s, 0.4 * s]], t => (1 - 0.5 * t) * s, 8); m.style(lin('#f1cdd6'), MAT.leaf); for (let k = 0; k < 7; k++) { const a = k * 2.399 + seed; A.blob(m, cos(a) * 2.6 * s, (8.4 + (k % 3) * 1.3) * s, sin(a) * 2.6 * s, 2.5 * s, k * 0.4 + seed); } return m; }

    // On arrive par le chemin rond : ce qui est entre lui et la place se tourne vers lui.
    const R0 = C.R.path;
    function near(id) { const m = new M(), i = rank(id); NEAR[id](m, (draw, u, v, yaw) => { const from = m.i.length, sub = new M(); draw(sub); put(m, s => { s.v = sub.v; s.i = sub.i; s.n = sub.n; s.flames = sub.flames; }, [v, C.monthGround(i, u, v) - 0.05, -u], { yaw: (yaw || 0) + (u < R0 ? PI : 0) }); (sub.soft || []).forEach(q => { (m.soft = m.soft || []).push([from + q[0], from + q[1]]); }); }); return m; }

    // --- Ce que l'on ramasse, ce qui s'allume ---------------------------------------------------------------------------------------------------------------------------------
    const heap = kind => () => { const m = new M(); m.heap = basket(m, kind, 1.05, 0.85); return m; };
    const spikes = (color, beard) => () => { const m = wicker(new M(), 1, 0.85); for (let k = 0; k < 14; k++) { const a = k * 2.399, r = 0.6 * Math.sqrt(k / 14), x = cos(a) * r, z = sin(a) * r; m.style(color, MAT.straw).tube([[x * 0.6, 0.3, z * 0.6], [x * 1.2, 1.6, z * 1.2]], 0.04, 4).tube([[x * 1.2, 1.6, z * 1.2], [x * 1.4, 1.95, z * 1.4], [x * 1.6, 2.3, z * 1.6]], t => 0.11 * sin(PI * min(0.98, 0.15 + t * 0.85)), 5); if (beard) m.tube([[x * 1.4, 2, z * 1.4], [x * 2, 2.8, z * 2]], 0.02, 3); } return m; };
    const twig = (color, w, l, n, h) => () => { const m = new M(); for (let q = 0; q < 3; q++) { const o = (q - 1) * 0.24; m.style(COLS.bark, MAT.wood).tube([[o * 0.4, 0, 0], [o, h * 0.5, 0], [o * 1.8, h, 0]], 0.045, 5); m.style(color, MAT.straw); for (let k = 0; k < n; k++) { const t = 0.16 + k / n * 0.84, a = k * 2.1, x = o * (0.4 + 1.4 * t), y = h * t; m.sheet((u, v) => { const z = (v - 0.5) * w * sin(PI * min(1, u + 0.08)); return [x + cos(a) * u * l - sin(a) * z, y + u * l * 0.7, sin(a) * u * l + cos(a) * z]; }, 3, 1); } } return m; };
    const ITEMS = {
        wood: () => { const m = new M(); for (let k = 0; k < 7; k++) { const a = k / 6 * TAU, r = k === 6 ? 0 : 0.42; m.style(k % 2 ? COL.wood : COL.dark, MAT.wood).rod([-1.7 + 0.2 * (k % 3), 0.62 + sin(a) * r, cos(a) * r], [1.7 - 0.15 * (k % 2), 0.62 + sin(a) * r, cos(a) * r], 0.23, 7); } m.style(lin('#d9b46c'), MAT.straw); [-0.8, 0.8].forEach(x => { const p = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU; p.push([x, 0.62 + sin(a) * 0.72, cos(a) * 0.72]); } m.tube(p, 0.08, 5); }); return m; },
        jug: () => jug(new M(), true),
        etrog: () => new M().style(lin('#e6cf3a'), MAT.fruit).lathe(0, 0, [[0, 0.1], [0.3, 0.16], [0.62, 0.6], [0.66, 1.05], [0.42, 1.55], [0.16, 1.8], [0.13, 2], [0.2, 2.1], [0, 2.14]], 18),
        loulav: () => { const m = new M().style(lin('#8fa24a'), MAT.straw); for (let k = 0; k < 7; k++) { const a = k * 0.9; m.tube([[cos(a) * 0.12, 0, sin(a) * 0.12], [cos(a) * 0.13, 2.2, sin(a) * 0.13], [cos(a) * 0.04, 3.9 - (k % 3) * 0.2, sin(a) * 0.04]], t => 0.12 - 0.09 * t, 5); } return m; },
        hadass: twig(lin('#3f7034'), 0.24, 0.42, 26, 2.4), arava: twig(lin('#86a65a'), 0.16, 0.85, 16, 2.5),
        wheat: spikes(lin('#d59f3e')), barley: spikes(lin('#d8bd72'), true), grape: heap('grape'), fig: heap('fig'), pomegranate: heap('pomegranate'), olive: heap('olive'), date: heap('date'),
        sprout: () => { const m = new M().style(COLS.earth, MAT.plaster).ball(0, 0, 0, 1.3, 10, 0.3); m.style(lin('#6fa53a'), MAT.straw); for (let k = 0; k < 9; k++) { const a = k * 2.399, r = 0.25 + (k % 3) * 0.3; m.sheet((u, v) => { const w = (v - 0.5) * 0.36 * sin(PI * min(1, u + 0.12)), q = r + u * 0.7; return [cos(a) * q - sin(a) * w, 0.25 + sin(u * 2.2) * 1.5, sin(a) * q + cos(a) * w]; }, 5, 1); } return m; }
    };

    // --- Quand le mois est accompli --------------------------------------------------------------------------------------------------------------------------------------------
    const AFTER = {
        // Le mont Sinaï reverdit : de l'herbe et des fleurs sur ses pentes.
        Sivan: () => { const m = new M(), rnd = random(77), c = [lin('#e8d9c4'), lin('#c86a9a'), lin('#e0b030'), lin('#c33b32'), lin('#8a7ad0')]; for (let k = 0; k < 480; k++) { const a = rnd() * TAU, r = 12 + Math.sqrt(rnd()) * 33, u = 374 - cos(a) * r, v = sin(a) * r, y = C.monthGround(2, u, v); if (k % 5 < 2) A.blob(m.style([lin('#5f9a3c'), lin('#4d8a34'), lin('#79a845')][k % 3], MAT.leaf), v, y + 0.2, -u, 1.8 + rnd() * 1.7, k * 0.13, 0.6); else daisy(m, v, y + 0.4, -u, c[k % 5], 2 + rnd()); } return m; },
        // La brèche se remplit de verdure et de fleurs.
        Tamuz: () => { const m = new M(), rnd = random(9); for (let k = 0; k < 230; k++) { const u = 350 + rnd() * 30, v = (rnd() - 0.5) * 38, y = C.monthGround(3, u, v); daisy(m, v, y, -u, [lin('#e8d9c4'), lin('#e0b030'), lin('#c86a9a')][k % 3], 1.3 + rnd()); } return m; },
        // Le Temple que l'on espère : un dessin de lumière au-dessus de l'esplanade.
        Av: () => {   // un dessin de lumière sur les arêtes du Temple : l'espoir de le voir reconstruit
            const m = new M().style([2.6, 1.8, 0.75], MAT.glow), at = (x, y, z) => { const p = C.templeAt(x, y, -317.5 + z); return [p[2], p[1], -p[0]]; }, line = (a, b, r) => m.rod(at(...a), at(...b), r || 0.24, 6);
            const block = (x0, x1, y0, y1, z) => { [y0, y1].forEach(y => { [x0, x1].forEach(x => line([x, y, -z], [x, y, z])); [-z, z].forEach(d => line([x0, y, d], [x1, y, d])); }); [x0, x1].forEach(x => [-z, z].forEach(d => line([x, y0, d], [x, y1, d], 0.32))); };
            block(-117, -91, 144.6, 246, 53); block(-196, -117, 139, 191, 38); block(-192, -117, 191, 243, 24); [-11.6, 11.6].forEach(z => line([-91.4, 144, z], [-91.4, 184, z], 0.32)); line([-91.4, 184, -11.6], [-91.4, 184, 11.6], 0.32); return m;
        },
        // Les quatre espèces, posées sur la table de la soucca.
        Tishri: () => { const m = new M(), y = C.monthGround(6, 374, C.SOUCCA.v) + 2.45; ['loulav', 'hadass', 'arava'].forEach((id, k) => put(m, s => { const q = ITEMS[id](); s.v = q.v; s.i = q.i; s.n = q.n; }, [C.SOUCCA.v - 1.4 + (k ? (k - 1.5) * 0.5 : 0), y, -374], { size: 0.85 })); put(m, s => { const q = ITEMS.etrog(); s.v = q.v; s.i = q.i; s.n = q.n; }, [C.SOUCCA.v + 1.4, y, -374], { size: 0.7 }); return m; },
        // La pluie est venue : le blé lève dans tous les sillons.
        Heshvan: () => { const m = new M(), rnd = random(3), F = C.FIELD; for (let k = 0; k < 1000; k++) { const u = F.first + F.step * (k % 25 + 0.5) + (rnd() - 0.5) * 0.7, v = -71 + rnd() * 142, h = C.tilth(u, v); if (h > 0.2) tuft(m, v, C.monthGround(7, u, v) + h, -u, 0.9 + rnd() * 0.9, lin(k % 2 ? '#6fa53a' : '#88b84a'), k); } return m; },
        // La date écrite, comme Ye'hezkel l'a reçu : « écris la date de ce jour ».
        Tevet: () => { const m = new M(), y = C.monthGround(9, 258, 0); put(m, s => { [0, PI].forEach(a => put(s, q => plate(q, 'י׳ בטבת', 15), [0, 11, a ? -0.5 : 0.5], { yaw: a })); s.style(COL.wood, MAT.wood); [-9, 9].forEach(x => s.box(x - 0.45, -1, -0.45, x + 0.45, 16, 0.45, 0.1)); s.box(-10, 15.4, -0.6, 10, 16.4, 0.6, 0.1); s.style(COL.brass, MAT.gold); [-6.6, 6.6].forEach(x => s.rod([x, 13, 0], [x, 15.6, 0], 0.14, 6)); }, [0, y, -258]); return m; },
        // La table est servie : les sept espèces.
        Shevat: () => { const m = new M(), y = C.monthGround(10, 240, 0) + 2.3; Q.QUESTS.Shevat.items.forEach((q, k) => put(m, s => { const f = ITEMS[q.id](); s.v = f.v; s.i = f.i; s.n = f.n; }, [-3.3 + k * 1.1, y, -240 + (k % 2 ? 1.2 : -1)], { size: 0.62 })); return m; }
    };

    Object.assign(S, { dayTile, TREATS: { table, basket, bottle, hamantash }, sevivon, spun, NEAR, near, ITEMS, AFTER, FLAME_AT: { Sivan: TOP.stele, Tamuz: TOP.stele, Av: TOP.stele, Tevet: TOP.stele, Elul: TOP.lantern - 0.3, Adar: TOP.lantern - 0.3 } });
}(self));
