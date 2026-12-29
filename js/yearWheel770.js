// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LE 770, EN KISLEV ===
// =========================================================================
// 770 Eastern Parkway, à Brooklyn : la maison du Rabbi de Loubavitch et le siège mondial de 'Habad, pour le 19 Kislev, « Roch Hachana de la 'Hassidout ».
// Dessinée d'après les photos de la façade publiées sur Wikimedia Commons (« 770Lubavitch.JPG », « 770 Eastern Parkway entrance.jpg ») : trois pignons de brique bordés de pierre, celui du milieu
// plus étroit et en retrait ; à droite et à gauche, trois étages de fenêtres (quatre jours avec une traverse, puis trois, puis trois) ; au milieu, la porte de bois, et au-dessus l'oriel.
// La porte est en bas du pignon du milieu ; +z est la rue. Les proportions sont prises à l'œil sur ces photos ; ce ne sont pas les mesures du bâtiment.
// Les sources du 19 Kislev et la note de relecture sont dans js/yearWheelQuests.js. Placé par js/yearWheelScene.js (Kislev) ; la place, dans js/yearWheelCore.js (HOUSE770).
(function (root) {
    'use strict';
    const M = root.Gl3d.Mesh, S = root.YearWheelScene, K = S.KIT, A = root.AliyaGameScene, lin = A.lin, { put, plate, COL, MAT } = K, { PI, abs } = Math;
    const mix = (a, b, k) => a + (b - a) * k;
    const BRICK = lin('#74443a'), TRIM = lin('#cdbb98'), SLATE = lin('#5f7682'), FRAME = lin('#24282c'), LEAD = lin('#3c4448'), SNOW = [0.86, 0.9, 0.95], PANE = lin('#4d626b'), LIT = [1.5, 0.86, 0.3];
    // Le toit d'un pignon monte à `top` ; les murs, à EAVE. `W` : la moitié de la largeur ; `BAY` : où commencent les deux grands pignons ; `BACK` : le fond ; `IN` : le retrait du milieu.
    const EAVE = 20, TOP = 27, MID = 23.8, W = 16.8, BAY = 4.3, BACK = -15, IN = -2;

    // Une surface plate à quatre coins, dans l'ordre : en bas à gauche, en bas à droite, en haut à droite, en haut à gauche, vue du dehors.
    const quad = (m, a, b, c, d) => m.sheet((u, v) => [0, 1, 2].map(i => mix(mix(a[i], b[i], u), mix(d[i], c[i], u), v)), 1, 1);
    // Une fenêtre à meneaux : le cadre de pierre, ses dents dans la brique, les vitres sombres ou éclairées, et le plomb. `n` : le nombre de jours ; `bar` : une traverse.
    function pane(m, x, y, z, w, h, n, bar, lit) {
        const e = 0.38, l = x - w / 2, r = x + w / 2;
        m.style(lit ? LIT : PANE, lit ? MAT.glow : MAT.gem).box(l, y, z - 0.1, r, y + h, z + 0.06);
        m.style(TRIM, MAT.plaster).box(l - e, y - e * 1.2, z - 0.1, r + e, y, z + 0.36, 0.04).box(l - e, y + h, z - 0.1, r + e, y + h + e, z + 0.3, 0.04).box(l - e, y, z - 0.1, l, y + h, z + 0.26).box(r, y, z - 0.1, r + e, y + h, z + 0.26);
        for (let k = 0; k * 0.9 < h; k += 2) [l - e - 0.36, r + e].forEach(q => m.box(q, y + k * 0.9 * 0.9, z - 0.1, q + 0.36, y + k * 0.9 * 0.9 + 0.75, z + 0.08));
        for (let k = 1; k < n; k++) { const q = l + w * k / n; m.box(q - 0.11, y, z, q + 0.11, y + h, z + 0.22); }
        if (bar) m.box(l, y + h * 0.62, z, r, y + h * 0.62 + 0.2, z + 0.22);
        m.style(LEAD, MAT.plain); for (let k = 0; k < n; k++) { const a = l + w * (k + 0.5) / n; m.box(a - 0.03, y, z, a + 0.03, y + h, z + 0.1); } for (let q = 0.7; q < h; q += 0.7) m.box(l, y + q - 0.03, z, r, y + q + 0.03, z + 0.1);
        m.style(SNOW, MAT.plaster).box(l - e, y - 0.02, z + 0.1, r + e, y + 0.12, z + 0.34, 0.04);
    }
    // Un pignon entre x0 et x1, sa façade en z, jusqu'à la hauteur `top` : la brique, le toit d'ardoise derrière, la bordure de pierre qui dépasse, et la pointe.
    function gable(m, x0, x1, z, top, end) {
        const c = (x0 + x1) / 2;
        m.style(BRICK, MAT.brick); [[x0, c], [c, x1]].forEach((q, k) => m.sheet((u, v) => [mix(q[0], q[1], u), EAVE - 0.05 + v * Math.max(0.02, (top - EAVE) * (k ? 1 - u : u)), z], 1, 1));
        m.style(SLATE, MAT.stone); quad(m, [x0, EAVE, z - 0.2], [c, top, z - 0.2], [c, top, end], [x0, EAVE, end]); quad(m, [c, top, z - 0.2], [x1, EAVE, z - 0.2], [x1, EAVE, end], [c, top, end]);
        m.style(TRIM, MAT.plaster); const long = Math.hypot(c - x0, top - EAVE), up = Math.atan2(top - EAVE, c - x0);
        put(m, q => q.box(-0.1, -0.12, -0.5, long + 0.1, 0.42, 0.34, 0.06), [x0, EAVE, z], { roll: up }); put(m, q => q.box(-long - 0.1, -0.12, -0.5, 0.1, 0.42, 0.34, 0.06), [x1, EAVE, z], { roll: -up });
        return m.box(c - 0.32, top - 0.1, z - 0.4, c + 0.32, top + 0.75, z + 0.3, 0.06).lathe(c, z - 0.05, [[0.24, top + 0.7], [0.34, top + 0.95], [0.12, top + 1.3], [0, top + 1.9]], 10);
    }
    function wreath(m, x, y, z) { m.style(TRIM, MAT.plaster).box(x - 0.62, y - 0.62, z - 0.1, x + 0.62, y + 0.62, z + 0.14, 0.04); m.style(TRIM.map(q => q * 0.55), MAT.plaster); [[0, 0.24], [0, -0.24], [0.24, 0], [-0.24, 0]].forEach(p => m.ball(x + p[0], y + p[1], z + 0.13, 0.2, 8, 1)); }
    // L'oriel : une petite avancée à trois pans, posée sur une console de pierre, sous un toit d'ardoise.
    const ORIEL = [[-2.45, 0], [-1.45, 1.35], [1.45, 1.35], [2.45, 0]];
    function oriel(m, z) {
        const at = (k, y, s) => [ORIEL[k][0] * s, y, z + ORIEL[k][1] * s], ring = (y0, s0, y1, s1) => { for (let k = 0; k < 3; k++) quad(m, at(k, y0, s0), at(k + 1, y0, s0), at(k + 1, y1, s1), at(k, y1, s1)); };
        m.style(TRIM, MAT.plaster); ring(7.05, 0.2, 7.35, 0.5); ring(7.35, 0.5, 7.9, 0.98); ring(7.9, 1.1, 8.5, 1.12); quad(m, at(0, 8.5, 1.12), at(1, 8.5, 1.12), at(2, 8.5, 1.12), at(3, 8.5, 1.12)); quad(m, at(3, 7.9, 1.1), at(2, 7.9, 1.1), at(1, 7.9, 1.1), at(0, 7.9, 1.1));
        m.style(FRAME, MAT.wood); ring(8.5, 1, 9.3, 1); ring(13.1, 1, 13.9, 1.04);
        m.style(LIT, MAT.glow); ring(9.3, 0.96, 13.1, 0.96); m.style(FRAME, MAT.wood);
        for (let k = 0; k < 4; k++) m.rod(at(k, 8.5, 0.99), at(k, 13.9, 0.99), 0.17, 6);
        for (let k = 0; k < 3; k++) { const n = k === 1 ? 3 : 2, mid = (y, t) => { const a = at(k, y, 0.98), b = at(k + 1, y, 0.98); return [mix(a[0], b[0], t), y, mix(a[2], b[2], t)]; }; for (let j = 1; j < n; j++) m.rod(mid(9.2, j / n), mid(13.2, j / n), 0.09, 5); m.rod(mid(11.9, 0), mid(11.9, 1), 0.09, 5); m.style(LEAD, MAT.plain); for (let y = 9.9; y < 13; y += 0.65) m.rod(mid(y, 0), mid(y, 1), 0.03, 4); m.style(FRAME, MAT.wood); }
        m.style(SLATE, MAT.stone); ring(13.8, 1.14, 15.4, 0.12); m.style(SNOW, MAT.plaster); ring(13.86, 1.16, 14.15, 0.94);
    }
    function doorway(m, z) {
        // Le perron, la pierre autour de la porte, la porte de chêne et ses panneaux, les deux petites fenêtres grillagées.
        m.style(lin('#8f6a58'), MAT.paving).box(-3.7, -1, z, 3.7, 0.9, z + 2.6, 0.05); m.style(TRIM, MAT.stone); [0.6, 0.3].forEach((y, k) => m.box(-3.2, -1, z + 2.6, 3.2, y, z + 3.2 + k * 0.7, 0.04));
        m.style(TRIM, MAT.plaster).box(-2.3, 0.9, z - 0.1, -1.25, 6.6, z + 0.42, 0.08).box(1.25, 0.9, z - 0.1, 2.3, 6.6, z + 0.42, 0.08).box(-2.3, 5.35, z - 0.1, 2.3, 7.2, z + 0.42, 0.08).box(-2.6, 7.1, z - 0.1, 2.6, 7.35, z + 0.55, 0.05);
        const oak = lin('#8a4a22'); m.style(oak, MAT.wood).box(-1.25, 0.9, z - 0.1, 1.25, 5.35, z + 0.14); m.style(oak.map(q => q * 1.35), MAT.wood);
        [-0.72, 0, 0.72].forEach(x => { m.box(x - 0.26, 3.1, z + 0.1, x + 0.26, 4.3, z + 0.24, 0.05).box(x - 0.26, 1.2, z + 0.1, x + 0.26, 2.3, z + 0.24, 0.05); }); m.box(-1, 2.52, z + 0.1, 1, 2.88, z + 0.24, 0.05); m.style(LIT, MAT.glow); [-0.72, 0, 0.72].forEach(x => m.box(x - 0.24, 4.5, z + 0.1, x + 0.24, 5.05, z + 0.2)); m.style(COL.brass, MAT.gold).rod([-1.02, 2.5, z + 0.3], [-1.02, 3.3, z + 0.3], 0.06, 6);
        // Le numéro, en relief sur la pierre.
        m.style(FRAME, MAT.gold); const zero = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * PI * 2; zero.push([1 + Math.cos(a) * 0.32, 6.2 + Math.sin(a) * 0.46, z + 0.44]); }
        [-1, 0].forEach(x => m.tube([[x - 0.32, 6.66, z + 0.44], [x + 0.3, 6.66, z + 0.44], [x + 0.28, 6.57, z + 0.44], [x - 0.12, 5.74, z + 0.44]], 0.075, 7)); m.tube(zero, 0.075, 7);
        [-1, 1].forEach(c => { m.style(LIT, MAT.glow).box(c * 3.35 - 0.42, 3, z - 0.1, c * 3.35 + 0.42, 5.4, z + 0.06); m.style(TRIM, MAT.plaster).box(c * 3.35 - 0.8, 2.5, z - 0.1, c * 3.35 + 0.8, 3, z + 0.24, 0.04).box(c * 3.35 - 0.8, 5.4, z - 0.1, c * 3.35 + 0.8, 5.9, z + 0.24, 0.04); m.style(FRAME, MAT.plain); [-0.28, 0, 0.28].forEach(q => m.rod([c * 3.35 + q, 2.9, z + 0.3], [c * 3.35 + q, 5.6, z + 0.3], 0.05, 5)); [3.4, 4.2, 5].forEach(y => m.rod([c * 3.35 - 0.42, y, z + 0.3], [c * 3.35 + 0.42, y, z + 0.3], 0.05, 5)); });
    }
    function house770(m) {
        m.style(BRICK, MAT.brick).box(-W, -1.5, BACK, -BAY, EAVE, 0).box(BAY, -1.5, BACK, W, EAVE, 0).box(-BAY, -1.5, BACK, BAY, EAVE, IN);
        // Le grand toit, puis les trois pignons qui s'y enfoncent.
        const mid = (BACK + IN) / 2, X = W + 0.1; m.style(SLATE, MAT.stone); quad(m, [-X, EAVE, IN], [X, EAVE, IN], [X, TOP - 0.2, mid], [-X, TOP - 0.2, mid]); quad(m, [X, EAVE, BACK - 0.3], [-X, EAVE, BACK - 0.3], [-X, TOP - 0.2, mid], [X, TOP - 0.2, mid]);
        m.style(BRICK, MAT.brick); [-W, W].forEach(x => m.sheet((u, v) => [x, EAVE - 0.05 + v * Math.max(0.02, (TOP - 0.3 - EAVE) * (1 - abs(u * 2 - 1))), mix(BACK, IN, u)], 2, 1));
        gable(m, -W, -BAY, 0, TOP, mid); gable(m, BAY, W, 0, TOP, mid); gable(m, -BAY + 0.5, BAY - 0.5, IN, MID, mid);
        // La neige tient sur la crête, et sur le bord des toits.
        m.style(SNOW, MAT.plaster).box(-W, TOP - 0.35, mid - 0.45, W, TOP + 0.05, mid + 0.45, 0.15);
        [-1, 1].forEach(c => {
            const x = c * 10.55; pane(m, x, 1.5, 0, 6.2, 5.3, 4, true, c > 0); pane(m, x, 9.4, 0, 4.6, 3.8, 3, false, c < 0); pane(m, x, 15.7, 0, 4.4, 3.1, 3, false, false); wreath(m, x, 22.2, 0);
            m.style(TRIM, MAT.plaster).box(x - 6.2, 14.95, -0.1, x + 6.2, 15.25, 0.16).box(x - 6.25, -1.5, -0.1, x + 6.25, 0.6, 0.22, 0.05);
            // Les deux bornes de pierre et les descentes d'eau, de part et d'autre du milieu.
            m.lathe(c * (BAY + 0.05), IN + 1.2, [[0.55, 18.6], [0.62, 19.2], [0.42, 19.5], [0.42, 21.6], [0.6, 21.9], [0.5, 22.3], [0, 22.5]], 10); m.style(lin('#aab4b8'), MAT.gold).rod([c * (BAY - 0.28), 0.9, IN + 0.3], [c * (BAY - 0.28), 18.8, IN + 0.3], 0.17, 7);
            // Les cheminées, aux deux bouts du toit.
            m.style(BRICK, MAT.brick).box(c * 15.6 - 0.9, 20, mid - 1.4, c * 15.6 + 0.9, 28.2, mid + 1.4); m.style(TRIM, MAT.plaster).box(c * 15.6 - 1.1, 28.2, mid - 1.6, c * 15.6 + 1.1, 28.7, mid + 1.6, 0.05).lathe(c * 15.6, mid - 0.7, [[0.42, 28.7], [0.34, 30.2], [0, 30.2]], 9).lathe(c * 15.6, mid + 0.7, [[0.42, 28.7], [0.34, 30.2], [0, 30.2]], 9);
            // Les côtés.
            put(m, s => [-3.6, 3.6].forEach((q, j) => { pane(s, q, 2, 0, 3, 4, 2, false, j === 0); pane(s, q, 9.4, 0, 3, 3.6, 2, false, j === 1); pane(s, q, 15.4, 0, 3, 3, 2, false, false); }), [c * W, 0, BACK / 2], { yaw: -c * PI / 2 });
            // Devant : le muret de brique et sa pierre, la neige dessus, et un conifère de chaque côté de la porte.
            m.style(BRICK, MAT.brick).box(c * 10.4 - 6.6, -1.5, 5.4, c * 10.4 + 6.6, 1.5, 6.4); m.style(TRIM, MAT.plaster).box(c * 10.4 - 6.8, 1.5, 5.2, c * 10.4 + 6.8, 1.8, 6.6, 0.05).box(c * 4.1 - 0.7, -1.5, 5.1, c * 4.1 + 0.7, 2.5, 6.7, 0.08); m.style(SNOW, MAT.plaster).box(c * 11 - 6, 1.75, 5.35, c * 11 + 6, 2.02, 6.45, 0.12);
            m.style(lin('#26402a'), MAT.leaf).lathe(c * 5.9, 1.9, [[0.9, 0], [1.25, 1.2], [1.05, 3.4], [0.5, 5.6], [0, 6.8]], 14).lathe(c * 15, 2.2, [[1, 0], [1.4, 1], [1.1, 2.3], [0, 3.1]], 14);
        });
        pane(m, 0, 15.9, IN, 2.9, 2.9, 3, false, false); wreath(m, 0, 20.9, IN); oriel(m, IN); doorway(m, IN);
        // La plaque du jour, sur son poteau, au bord de l'allée.
        put(m, s => { s.style(COL.wood, MAT.wood).box(-0.35, -1, -0.35, 0.35, 4, 0.35, 0.05); put(s, q => plate(q, 'י״ט בכסלו', 7.4), [0, 4.4, 0.45]); }, [-8.6, 0, 9.4], { yaw: 0.15 });
        return m;
    }
    Object.assign(S, { house770 });
}(self));
