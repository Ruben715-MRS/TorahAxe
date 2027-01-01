// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA TABLE DE TOU BICHVAT ===
// =========================================================================
// Une longue table garnie dès l'arrivée : des plats de fruits de toutes les couleurs, tous des fruits de l'arbre (la phrase de la fin parle de la bénédiction « haets »).
// Au milieu, sept plateaux vides : chaque espèce trouvée vient s'y poser (js/app/year-wheel.js), puis y reste (`AFTER.Shevat`, js/yearWheelMonths.js).
// À RELIRE PAR UN RAV : que tous les fruits de la table (kiwi, litchi, kaki, mangue…) reçoivent bien la bénédiction des fruits de l'arbre.
(function (root) {
    'use strict';
    const S = root.YearWheelScene, C = root.YearWheelCore, Q = root.YearWheelQuests, K = S.KIT, lin = root.AliyaGameScene.lin, { MAT, COL, put, goblet } = K, { sin, cos, PI, sqrt } = Math, TAU = PI * 2, mix = (a, b, k) => a + (b - a) * k;
    // `long`, `deep`, `high` : les mesures ; `top` : le dessus de la nappe ; `size` : la taille des corbeilles des sept espèces.
    const TABLE = { u: 240, long: 17.5, deep: 6.9, high: 2.3, top: 2.37, size: 0.68 }, LEAF = lin('#3f7a34'), STEM = lin('#5a3d24');
    TABLE.spots = Q.QUESTS.Shevat.items.map((q, k) => [q.id, (k - 3) * 1.55]);   // [espèce, v]

    // --- Les fruits : chacun posé en (0, 0, 0), de rayon 1 à peu près ----------------------------------------------------------------------------------
    const round = (m, color, squash, dip) => m.style(color, MAT.fruit).lathe(0, 0, [[0, -squash], [0.6, -0.8 * squash], [0.97, -0.22 * squash], [0.93, 0.36 * squash], [0.52, 0.85 * squash], [0, (1 - (dip || 0)) * squash]], 10);
    const small = (m, color, squash) => m.style(color, MAT.fruit).lathe(0, 0, [[0, -squash], [0.82, -0.55 * squash], [0.95, 0.2 * squash], [0.55, 0.84 * squash], [0, 0.92 * squash]], 7);   // un petit fruit d'un tas
    const stem = (m, y, h) => m.style(STEM, MAT.wood).tube([[0, y - 0.1, 0], [0.05, y + h * 0.5, 0], [0.16, y + h, 0]], 0.06, 3);
    const leaf = (m, y, a, l) => m.style(LEAF, MAT.cloth).sheet((u, v) => { const w = (v - 0.5) * 0.75 * l * sin(PI * (0.06 + 0.9 * u)), r = u * l; return [cos(a) * r - sin(a) * w, y + 0.28 * sin(u * 2.4) * l, sin(a) * r + cos(a) * w]; }, 4, 2);
    const long = (m, color, points, sides) => m.style(color, MAT.fruit).lathe(0, 0, points, sides || 10);
    const FRUIT = {
        orange: (m, k) => { round(m, lin(k % 3 ? '#f08a1d' : '#f59a2c'), 0.95, 0.04); if (k % 3 === 0) { stem(m, 0.9, 0.2); leaf(m, 0.95, k, 1); } },
        lemon: (m, k) => long(m, lin(k % 2 ? '#f2d22e' : '#eec51f'), [[0, -1.3], [0.16, -1.2], [0.3, -1], [0.78, -0.55], [0.86, 0], [0.74, 0.6], [0.28, 1.02], [0.14, 1.2], [0, 1.25]]),
        redApple: (m, k) => { round(m, lin(k % 3 ? '#c21f26' : '#a8161f'), 0.92, 0.3); stem(m, 0.68, 0.55); if (k % 4 === 0) leaf(m, 0.95, k * 2, 0.9); },
        greenApple: (m, k) => { round(m, lin(k % 3 ? '#8fc23a' : '#a6cf4c'), 0.92, 0.3); stem(m, 0.68, 0.55); if (k % 4 === 1) leaf(m, 0.95, k * 2, 0.9); },
        pear: (m, k) => { long(m, lin(k % 2 ? '#c8c43c' : '#b4b835'), [[0, -1], [0.6, -0.86], [0.95, -0.3], [0.84, 0.25], [0.5, 0.85], [0.36, 1.3], [0.2, 1.55], [0, 1.58]]); stem(m, 1.56, 0.45); },
        plum: (m, k) => round(m, lin(k % 3 ? '#4a1f63' : '#5f2a78'), 1.05, 0.12),
        apricot: (m, k) => round(m, lin(k % 3 ? '#f2a03c' : '#f0873a'), 0.95, 0.14),
        peach: (m, k) => { round(m, lin(k % 2 ? '#f08a68' : '#e8705c'), 0.95, 0.16); if (k % 3 === 0) leaf(m, 0.8, k, 1.1); },
        mango: (m, k) => long(m, lin(['#e2602c', '#d9a32c', '#c9443a'][k % 3]), [[0, -1.25], [0.5, -1.08], [0.86, -0.45], [0.88, 0.25], [0.6, 0.95], [0, 1.28]]),
        kaki: (m, k) => { round(m, lin(k % 3 ? '#ee6a1c' : '#f47c2a'), 0.78, 0.1); [0, 1, 2, 3].forEach(q => leaf(m, 0.66, q * PI / 2 + k, 0.55)); },
        pomelo: (m, k) => { round(m, lin(k % 2 ? '#d9d455' : '#e4dc6c'), 1.05, 0); if (k % 2 === 0) leaf(m, 1.02, k, 0.7); },
        // Une moitié de kiwi, la tranche vers le haut : la peau, la chair verte, le cœur clair et la ronde des graines.
        kiwi: m => { m.style(lin('#7a5a34'), MAT.fruit).lathe(0, 0, [[0, -0.85], [0.6, -0.66], [0.95, -0.1], [1, 0.3]], 12).style(lin('#7fb52c'), MAT.fruit).lathe(0, 0, [[1, 0.3], [0.94, 0.34], [0.34, 0.35]], 12).style(lin('#e6ecc0'), MAT.fruit).lathe(0, 0, [[0.34, 0.35], [0, 0.36]], 10).style(lin('#1d1a12'), MAT.plain); for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; m.lathe(cos(a) * 0.5, sin(a) * 0.5, [[0.07, 0.35], [0, 0.42]], 4); } },
        cherry: (m, k) => { small(m, lin(k % 3 ? '#8e0f1f' : '#b0182a'), 0.98); if (k % 2) m.style(lin('#6f8f3e'), MAT.wood).tube([[0, 0.8, 0], [0.3, 1.7, 0.1], [0.9, 2.3, 0.2]], 0.07, 3); },
        lychee: (m, k) => small(m, lin(['#d84a6c', '#e2627c', '#c93a5c'][k % 3]), 1.05),
        almond: (m, k) => long(m, lin(k % 2 ? '#a8693a' : '#94582e'), [[0, -1.1], [0.62, -0.5], [0.6, 0.3], [0, 1.25]], 6),
        walnut: (m, k) => m.style(lin(k % 2 ? '#b98a54' : '#a87843'), MAT.plaster).sheet((u, v) => { const a = u * TAU, b = v * PI, r = 1 + 0.07 * sin(a * 7 + b * 5) + (Math.abs(sin(a)) < 0.2 ? 0.07 : 0); return [cos(a) * sin(b) * r, -cos(b) * r * 1.08, sin(a) * sin(b) * r]; }, 10, 5)
    };
    // De gros fruits en pyramide : une ronde de six et un au milieu, trois dans les creux, un au sommet.
    function pyramid(r, tall) { const t = tall || 1, out = [[0, r * t, 0]]; for (let k = 0; k < 6; k++) out.push([cos(k * PI / 3) * 2 * r, r * t, sin(k * PI / 3) * 2 * r]); for (let k = 0; k < 3; k++) { const a = PI / 6 + k * TAU / 3; out.push([cos(a) * 1.155 * r, r * t * 2.6, sin(a) * 1.155 * r]); } return out.concat([[0, r * t * 4.2, 0]]); }
    // De petits fruits en tas bombé, sur un fond de la même couleur : on ne voit jamais le plat au travers.
    function mound(n, wide, high) { return Array.from({ length: n }, (_, k) => { const q = sqrt((k + 0.4) / n), a = k * 2.39996; return [cos(a) * q * wide, 0.06 + high * (1 - q * q), sin(a) * q * wide]; }); }
    // Un plat de fruits. `foot` : la hauteur de son pied (0 : un plat posé sur la nappe) ; `lay` : couchés.
    const DISHES = {
        orange: { r: 0.34 }, lemon: { r: 0.3, lay: true }, redApple: { r: 0.34 }, greenApple: { r: 0.34 }, pear: { r: 0.32, flat: true }, plum: { r: 0.27 }, apricot: { r: 0.27 }, peach: { r: 0.33 }, mango: { r: 0.34, lay: true }, kaki: { r: 0.33, tall: 0.8 }, pomelo: { r: 0.41, few: true },
        kiwi: { r: 0.33, flat: true }, cherry: { r: 0.135, n: 42 }, lychee: { r: 0.15, n: 38 }, almond: { r: 0.145, n: 46, lay: true }, walnut: { r: 0.17, n: 30 }
    };
    const BASE = { cherry: '#5a0a14', lychee: '#7d2438', almond: '#6b4022', walnut: '#7a5730' };
    const broad = kind => { const d = DISHES[kind]; return d.n ? 0.98 : d.few ? 0.88 : 3 * d.r + 0.06; };
    TABLE.rim = kind => broad(kind) + 0.09;   // le rayon d'un plat, bord compris
    function dish(m, kind, x, z, foot) {
        const d = DISHES[kind], y = TABLE.top + foot, wide = broad(kind), metal = foot ? COL.brass : COL.silver;
        m.style(metal, MAT.gold).lathe(x, z, (foot ? [[0, TABLE.top], [0.55, TABLE.top], [0.5, TABLE.top + 0.07], [0.12, TABLE.top + 0.18], [0.12, y - 0.1]] : [[0, TABLE.top], [wide * 0.6, TABLE.top]]).concat([[wide * 0.6, y + 0.01], [wide + 0.05, y + 0.1], [wide + 0.09, y + 0.2], [wide + 0.02, y + 0.2], [wide * 0.8, y + 0.07], [0, y + 0.05]]), 16);
        let spots; if (d.n) { m.style(lin(BASE[kind]), MAT.fruit).lathe(x, z, [0, 0.25, 0.5, 0.75, 1].map(q => [0.9 * (1 - q), y + 0.06 + 0.42 * (1 - (1 - q) * (1 - q))]), 14); spots = mound(d.n, 0.86, 0.46).map(p => [p[0], p[1] + d.r * 1.05 - 0.08, p[2]]); }
        else if (d.few) spots = [0, 1, 2].map(k => [cos(k * TAU / 3) * 1.155 * d.r, d.r, sin(k * TAU / 3) * 1.155 * d.r]).concat([[0, d.r * 2.63, 0]]);
        else spots = pyramid(d.r, d.tall).slice(0, d.flat ? 7 : 11);
        spots.forEach((p, k) => { if (!d.n && !d.few && !d.flat && !k) return; put(   // celui du milieu, en bas de la pyramide, est tout à fait caché
            m, s => FRUIT[kind](s, k), [x + p[0], y + 0.06 + p[1], z + p[2]], { size: d.r, yaw: k * 1.9 + x, tilt: d.lay ? PI / 2 - 0.15 : 0 }); });
    }
    // Les plats, de gauche à droite : ceux du bord de la place, puis ceux du bord du chemin.
    const FRONT = ['orange', 'plum', 'greenApple', 'cherry', 'lemon', 'redApple', 'lychee', 'mango'], BACK = ['pear', 'kaki', 'almond', 'peach', 'kiwi', 'walnut', 'apricot', 'redApple'];
    TABLE.dishes = FRONT.map((id, k) => [id, (k - 3.5) * 2.12, 2.18, k % 2 ? 0.5 : 0]).concat(BACK.map((id, k) => [id, (k - 3.5) * 2.12, -2.18, k % 2 ? 0 : 0.5]), [['pomelo', -7.35, 0, 0], ['pomelo', 7.35, 0, 0]]);
    function spread(m) {
        const w = TABLE.long / 2 + 0.1, d = TABLE.deep / 2 + 0.08, h = TABLE.high;
        // La nappe retombe aussi aux deux bouts.
        m.style(COL.linen, MAT.cloth); [-1, 1].forEach(s => m.sheet((u, v) => [s * (w + 0.02 + 0.08 * v * sin(u * 16)), h + 0.05 - v * 1.3, mix(-d - 0.02, d + 0.02, u)], 16, 2));
        TABLE.dishes.forEach(q => dish(m, q[0], q[1], q[2], q[3])); [-5.85, 5.85].forEach((x, k) => goblet(m, x, TABLE.top, 0, 0.42, k ? COL.brass : undefined));
        // Les sept plateaux des sept espèces.
        TABLE.spots.forEach(q => m.style(COL.brass, MAT.gold).lathe(q[1], 0, [[0, TABLE.top], [0.62, TABLE.top], [0.72, TABLE.top + 0.07], [0.66, TABLE.top + 0.07], [0.58, TABLE.top + 0.03], [0, TABLE.top + 0.03]], 16));
        return m;
    }
    // Où se pose la corbeille d'une espèce : [x, y, z] dans le mois, dessiné au nord.
    TABLE.place = id => { const q = TABLE.spots.find(p => p[0] === id); return [-q[1], C.monthGround(10, TABLE.u, 0) - 0.05 + TABLE.top + 0.03, -TABLE.u]; };
    Object.assign(S, { FRUIT, TABLE, spread });
}(typeof self !== 'undefined' ? self : this));
