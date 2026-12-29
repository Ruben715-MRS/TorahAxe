// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA TOUR DES FÊTES, DU PIED AU SOMMET ===
// =========================================================================
// Ses mesures, ses rampes et ses garde-corps sont dans js/yearWheelCore.js (TOWER) ; ici, ses formes :
//  - `base` : les trois étages, leurs rampes, les terrasses et le sol du sommet (rien n'y arrête le marcheur : YearWheelCore s'en charge) ;
//  - `signs`, `omer` : la porte de Pessah, les plaques, les tables de Chavouot et les 49 gerbes ;  - `tishri` : ce que l'on traverse le long de la deuxième rampe ;
//  - `third` : les huit soirs de 'Hanouka, puis Pourim et sa Méguila, le long de la troisième rampe (js/app/year-wheel.js y pose les flammes) ;
//  - `feast` : la table de Chabbat géante, ses chaises et son escalier ;
//  - `sefer` : le Séfer Torah ouvert, qui tourne au-dessus de la table (l'écran le pose et le fait tourner). `PAGE` : son texte, `drawPage` le dessine sous les noms gravés.
//
// Le Séfer Torah est ouvert à son début, de « Béréchit » à la fin de « Vayekhoulou », le premier Chabbat (Béréchit 1:1-2:3) : le début est à droite, d'où le rouleau de droite presque vide.
// Les lignes sont celles de data/torah/torah.json (le Tikkoun de l'application), sans voyelles ni téamim. « Feu noir sur feu blanc » : Yérouchalmi, Chekalim 6:1.
// Il reste au-dessus de tout, et l'on ne peut pas l'atteindre.
// À RELIRE PAR UN RAV : les trois colonnes de 21 lignes (une vraie colonne en a le plus souvent 42), les phrases des jours de Tichri et du sommet (ui/fr.json et ui/en.js, `yearwheel`).
(function (root) {
    'use strict';
    const M = root.Gl3d.Mesh, C = root.YearWheelCore, S = root.YearWheelScene, W = root.YearWheelWonders, K = S.KIT, lin = root.AliyaGameScene.lin, T = C.TOWER;
    const plate = (m, name, w) => K.plate(m, name, w, 'night');
    const { put, spot, around, stand, shofar, goblet, candle, tablets, sheaf, soft, COL, MAT } = K, { sin, cos, PI, abs, min, max } = Math, TAU = PI * 2, noise = C.noise, smooth = C.smooth;
    const mix = (a, b, k) => a + (b - a) * k, end = T.start + T.span, front = C.axisOf(0), ramp = a => C.rampY(a - T.start), ramp2 = a => C.rampY2(a - T.start), ramp3 = a => C.rampY3(a - T.start);
    const at = (a, r, y) => [sin(a) * r, y, -cos(a) * r], VELVET = lin('#7a1420'), NIGHT = lin('#1d2c5e');

    // --- Les trois étages --------------------------------------------------------------------------------------------------------------------------------------
    // La hauteur d'un rang de pierres, étage par étage : de grands blocs en bas, de plus petits en haut.
    const ROWS = [5, 4.1, 3.4];
    function base() {
        const m = new M();
        // `row` : la hauteur d'un rang de pierres ; sans elle, un seul rang de longues pierres qui suit la pente (les garde-corps). Un nombre entier de blocs par tour : ceux des rampes tombent en face.
        const wall = (r, a0, a1, low, high, n, row) => { const all = Math.round(TAU * r / (row ? 2 * row : 5)); m.style(COL.stone, MAT.ashlar); around(m, a0, a1, (a, t) => [r, mix(low(a), high(a), t)], n, row ? 6 : 1, (q, t) => { const a = mix(a0, a1, q); return [(a - end) / TAU * all, row ? mix(low(a), high(a), t) / row : t * 0.998 + 0.001]; }); };
        const ring = (r, y, thick, n) => { const p = []; for (let k = 0; k <= n; k++) p.push(at(k / n * TAU, r, y)); m.style(COL.brass, MAT.gold).tube(p, thick, 8); };
        // Un garde-corps ouvert là où la rampe arrive : un muret épais, fermé aux deux bouts. Un pilier d'angle, à chaque bout, le relie au muret qui ferme la rampe ; au sommet, ce sont les piliers de la porte de Chabbat.
        const guard = (r, y, flat, posts) => {
            const a0 = end, a1 = end + TAU - flat, p = []; wall(r, a0, a1, () => y - 0.05, () => y + 2.2, 110); wall(r - 0.8, a0, a1, () => y, () => y + 2.2, 110);
            for (let k = 0; k <= 120; k++) p.push(at(mix(a0, a1, k / 120), r - 0.4, y + 2.4)); m.style(COL.brass, MAT.gold).tube(p, 0.7, 8);
            [a0, a1].forEach(a => {
                const q = at(a, r - 0.4, 0), g = posts; m.style(COL.stone, MAT.ashlar).sheet((u, v) => at(a, r - 0.8 * u, y + 2.2 * v), 1, 1, (u, v) => [0.2 + 0.1 * u, 0.1 + 0.8 * v]); m.style(COL.brass, MAT.gold).ball(q[0], y + 2.4, q[2], 0.7, 8);
                if (g) m.style(COL.pale, MAT.stone).lathe(q[0], q[2], [[0, y - 2.6], [C.CORNER * g, y - 1.4], [C.CORNER * g, y + 3.4], [C.CORNER * g + 0.35, y + 3.7], [C.CORNER * g + 0.35, y + 4.2], [0, y + 4.3]], 14).style(COL.gem, MAT.gem).ball(q[0], y + 5.1, q[2], 0.95 * g, 12);
            });
        };
        // Une rampe, son parement, ses garde-corps et ses bornes. `low` : le sol d'où elle part.
        const slope = (r0, r1, y, low, post, row) => {
            m.style(COL.pale, MAT.paving); around(m, T.start, end, (a, t) => [mix(r0, r1, t), y(a)], 150, 3, (q, t) => [q * T.span * (r0 + r1) / 2, mix(r0, r1, t)]);
            wall(r1, T.start, end, () => low - 1, y, 150, row);
            wall(r1 + 0.7, T.start, end, a => y(a) - 1.6, a => y(a) + 2, 150); wall(r1 - 0.7, T.start, end, a => y(a) - 0.2, a => y(a) + 2, 150);
            [[2.1, 0.55], [-1.7, 0.45]].forEach(q => { const pts = []; for (let k = 0; k <= 180; k++) { const a = mix(T.start, end, k / 180); pts.push(at(a, r1, y(a) + q[0])); } m.style(COL.brass, MAT.gold).tube(pts, q[0] > 0 ? 0.95 : 0.6, 8); });
            [T.start, end].forEach((a, k) => {
                const s = sin(a), c = -cos(a), h = y(a), g = post;
                m.style(COL.stone, MAT.ashlar).sheet((u, v) => { const r = mix(r0, r1, u); return [s * r, mix(low - 1, h, v), c * r]; }, 2, 2, (u, v) => [mix(0, r1 - r0, u) / row / 2, mix(low - 1, h, v) / row]);
                m.style(COL.pale, MAT.stone).lathe(s * r1, c * r1, [[0, h - 1.5 - 1.6 * g], [2.2 * g, h - 1.5], [2.2 * g, h + 3.6 * g], [2.7 * g, h + 4 * g], [2.7 * g, h + 4.6 * g], [0, h + 4.7 * g]], 14).style(COL.gem, MAT.gem).ball(s * r1, h + 6 * g, c * r1, 1.6 * g, 12);
                // Le bout de la rampe : le même muret, à la même hauteur que le garde-corps de l'étage, et son laiton.
                if (k) { const off = d => (u, v) => { const q = mix(r0 - 0.4, r1, u); return [s * q - cos(a) * d, h - 0.05 + 2.25 * v, c * q - sin(a) * d]; }, stones = (u, v) => [mix(r0, r1, u) / 5, v * 0.998 + 0.001]; [0, 0.8].forEach(d => m.style(COL.stone, MAT.ashlar).sheet(off(d), 4, 1, stones)); m.style(COL.brass, MAT.gold).tube([off(0.4)(0, 1.09), off(0.4)(1, 1.09)], 0.7, 8); }
            });
        };
        slope(T.r0, T.r1, ramp, 0, 1, ROWS[0]); slope(T.mid, T.r2, ramp2, T.top, 0.8, ROWS[1]); slope(T.inner, T.r3, ramp3, T.high, 0.76, ROWS[2]);
        // La même façade du pied au sommet : la pierre dorée de Jérusalem, des ceintures de laiton, des pierres vertes.
        wall(T.r0, end, end + TAU, () => -1, () => T.top - 0.05, 120, ROWS[0]); wall(T.mid, end, end + TAU, () => T.top - 1, () => T.high - 0.05, 110, ROWS[1]); wall(T.inner, end, end + TAU, () => T.high - 1, () => T.peak - 0.05, 96, ROWS[2]);
        [0.4, T.top - 22.4, T.top - 11.2, T.top - 1.4].forEach(y => ring(T.r0, y, 0.8, 140)); [T.top + 1, T.high - 30, T.high - 8, T.high - 1.4].forEach(y => ring(T.mid, y, 0.75, 120)); [T.high + 1, T.peak - 8, T.peak - 1.4].forEach(y => ring(T.inner, y, 0.75, 96));
        m.style(COL.gem, MAT.gem); for (let k = 0; k < 32; k++) { const p = at(k / 32 * TAU, T.r0, T.top - 6.4); m.ball(p[0], p[1], p[2], 1.5, 10); } for (let k = 0; k < 26; k++) { const p = at(k / 26 * TAU, T.mid, T.high - 4.7); m.ball(p[0], p[1], p[2], 1.3, 10); }
        // Le sol des deux terrasses, puis celui du sommet : la pierre, deux cercles de laiton, et un tapis bleu nuit semé d'étoiles sous la table.
        m.style(COL.pale, MAT.paving); around(m, 0, TAU, (a, t) => [mix(T.mid - 1, T.r0, t), T.top], 110, 3, (q, t) => [q * 520, mix(T.mid, T.r0, t)]); around(m, 0, TAU, (a, t) => [mix(T.inner - 1, T.mid, t), T.high], 90, 3, (q, t) => [q * 340, mix(T.inner, T.mid, t)]);
        const disc = (r0, r1, y, mat, color) => { m.style(color, mat); around(m, 0, TAU, (a, t) => [mix(r0, r1, t), T.peak + y], 72, 3, (q, t) => [q * 200, mix(r0, r1, t)]); };
        disc(0.01, T.inner, 0, MAT.paving, COL.pale); disc(33.6, 34.4, 0.05, MAT.gold, COL.brass); disc(0.01, 31, 0.05, MAT.cloth, NIGHT); disc(30, 31, 0.09, MAT.gold, COL.brass);
        m.style(COL.brass, MAT.gold); for (let k = 0; k < 46; k++) { const a = k * 2.399, r = 30 * Math.sqrt((k + 0.5) / 46) * 0.95, q = 0.4 + 0.35 * noise(k, 3); m.sheet((u, v) => { const b = u * TAU, d = v * q * (1 + 0.55 * cos(b * 6)); return [sin(a) * r + sin(b) * d, T.peak + 0.1, -cos(a) * r + cos(b) * d]; }, 36, 1); }
        guard(T.r0, T.top, T.flat, 1); guard(T.mid, T.high, T.flat2, 0.85); guard(T.inner, T.peak, T.flat3, 0);
        return m;
    }
    function signs() {
        const m = new M(), on = (r, a, y, w, name) => put(m, s => plate(s, name, w), at(a, r, y), { yaw: a + PI });
        on(T.r0 + 1, front, 27, 34, 'פסח');
        // La porte de Pessah, au pied : l'encadrement de pierre, et derrière, l'Égypte que l'on aperçoit. Les deux battants (`leaf`) sont posés par l'écran, qui les ouvre quand on s'approche.
        put(m, s => {
            s.style(COL.pale, MAT.stone).box(-9.4, 0, -1, -7, 18.6, 1.6, 0.2).box(7, 0, -1, 9.4, 18.6, 1.6, 0.2).box(-10, 17, -1, 10, 20, 1.9, 0.2);
            const paint = (c, z, pts) => { s.style(c, MAT.glow); const f = s.n; pts.forEach(p => { if (p[2]) s.color = p[2]; s.vertex([p[0], p[1], z], [0, 0, 1], 0, 0); }); for (let k = 1; k < pts.length - 1; k++) s.i.push(f, f + k, f + k + 1); };
            const sky = q => [mix(1.7, 0.2, q), mix(1.02, 0.42, q), mix(0.42, 0.95, q)]; for (let k = 0; k < 8; k++) { const y0 = 5 + k * 1.5, a = sky(k / 8), b = sky((k + 1) / 8); paint(a, 0.3, [[-7, y0, a], [7, y0, a], [7, y0 + 1.5, b], [-7, y0 + 1.5, b]]); }
            paint([2.6, 2.1, 1.2], 0.34, Array.from({ length: 16 }, (q, k) => [3.6 + 1.1 * cos(k / 16 * TAU), 12.4 + 1.1 * sin(k / 16 * TAU)]));
            [[-2.6, 4.4, 5.4], [3, 3.1, 3.9]].forEach((p, k) => { paint([1.25, 0.78, 0.36], 0.38 + k * 0.03, [[p[0] - p[1], 5], [p[0] + p[1] * 0.25, 5], [p[0], 5 + p[2]]]); paint([0.62, 0.35, 0.17], 0.38 + k * 0.03, [[p[0] + p[1] * 0.25, 5], [p[0] + p[1], 5], [p[0], 5 + p[2]]]); });
            paint([1.15, 0.78, 0.4], 0.46, [[-7, 0], [7, 0], [7, 5.2], [-7, 5.2]]); paint([1.5, 1.1, 0.6], 0.5, [[-3.4, 0], [3.4, 0], [0.8, 5.2], [-0.2, 5.2]]);
        }, at(front, T.r0 + 0.6, 0), { yaw: front + PI });
        [0.36, 0.6, 0.84].forEach(k => on(T.r1 + 1.6, T.start + T.span * k, ramp(T.start + T.span * k) * 0.5, 30, 'ספירת העומר'));
        // Face à Nissan, au premier étage : Chavouot, ses tables, et, tout en haut, sous le sommet, le nom de Chabbat.
        on(T.mid + 1, front, T.top + 20, 24, 'שבועות'); on(T.inner + 1, front, T.peak - 16, 24, 'שבת');
        put(m, s => { stand(s, 4.6, 1); put(s, q => tablets(q, 1.05), [0, 1, 0]); }, at(front - 0.1, T.mid + 6.5, T.top), { yaw: front - 0.15 + PI });
        // Autour, sur le parement de la deuxième rampe.
        [[0.34, 'ראש השנה'], [0.5, 'כיפור'], [0.7, 'סוכות'], [0.88, 'שמחת תורה']].forEach(q => { const a = T.start + T.span * q[0]; on(T.r2 + 1.6, a, mix(T.top, ramp2(a), 0.52), 13 + 14 * q[0], q[1]); });
        [0.12, 0.2, 0.42, 0.6, 0.79].forEach((k, n) => { const a = T.start + T.span * k; [-1, 1].forEach(s => sheaf(m, ...[at(a + s * 0.03, T.r2 + 3.4, 0)].flatMap(p => [p[0], T.top, p[2]]), 1, n * 2 + s)); });
        return m;
    }
    // Au départ de chaque rampe, un portique où sont gravés les mois qu'elle couvre, dans l'ordre de l'année : le premier à droite, une flèche, le dernier à gauche. [bord intérieur, bord extérieur, hauteur, premier mois, dernier mois]
    const MONTHS_AT = [[T.r0, T.r1, ramp, 0, 2], [T.mid, T.r2, ramp2, 6, 6], [T.inner, T.r3, ramp3, 8, 11]];
    function months() {
        const m = new M(); MONTHS_AT.forEach(q => {
            const r = (q[0] + q[1]) / 2, a = T.start + 4.5 / r, half = (q[1] - q[0]) / 2, x = half - 1, two = q[3] !== q[4], w = two ? half * 0.8 : 9, high = 11.5, tall = w * 0.3125 + 1.6;
            put(m, s => {
                [-x, x].forEach(c => s.style(COL.pale, MAT.stone).box(c - 0.8, -2, -0.8, c + 0.8, high, 0.8, 0.15).style(COL.brass, MAT.gold).box(c - 1, high - 0.7, -1, c + 1, high, 1, 0.1));
                s.style(COL.pale, MAT.stone).box(-half, high, -1.1, half, high + tall, 1.1, 0.2); const y = high + tall / 2, sign = (i, c) => put(s, p => plate(p, C.MONTHS[i].he, w), [c, y, 1.25]);
                if (!two) return sign(q[3], 0);
                sign(q[3], half - 0.3 - w / 2); sign(q[4], 0.3 + w / 2 - half); const g = half - 0.6 - w; s.style(COL.brass, MAT.gold).rod([g, y, 1.4], [-g * 0.4, y, 1.4], 0.16, 8); [-1, 1].forEach(c => s.rod([-g, y, 1.4], [-g * 0.1, y + c * g * 0.75, 1.4], 0.16, 8)); s.rod([-g * 0.4, y, 1.4], [-g, y, 1.4], 0.16, 8);
            }, at(a, r, q[2](a)), { yaw: a + PI / 2 });
        });
        return m;
    }
    // Un battant, son gond en x = 0 ; `c` : -1, celui de gauche ; 1, celui de droite.
    function leaf(c) {
        const s = new M(), x = (a, b) => [min(-c * a, -c * b), max(-c * a, -c * b)], q = x(0, 6.95); s.style(COL.dark, MAT.wood).box(q[0], 0.1, -0.3, q[1], 16.9, 0.3, 0.1); s.style(COL.brass, MAT.gold);
        [3, 8.5, 14].forEach(y => { const e = x(0.4, 6.6); s.box(e[0], y - 0.35, 0.3, e[1], y + 0.35, 0.55, 0.1); }); const e = x(6.6, 6.95); s.box(e[0], 0.2, 0.28, e[1], 16.8, 0.52, 0.05); return s.ball(-c * 5.8, 8.5, 0.85, 0.6, 9);
    }
    function omer() { const m = new M(); for (let n = 1; n <= 49; n++) { const a = T.start + C.sheafAngle(n), p = at(a, T.r1 - 3.4, ramp(a)); sheaf(m, p[0], p[1], p[2], n % 7 ? 0.82 : 1.15, n); } return m; }

    // --- La montée de Tichri ------------------------------------------------------------------------------------------------------------------------------------
    // Un point de la deuxième rampe : `day` de 0 à 22. Le repère d'un portique : +x vers le mur, +z vers celui qui monte.
    const dayAngle = day => T.start + (T.span - T.flat2) * day / 22, middle = (T.mid + T.r2) / 2;
    const over = (m, day, draw) => { const a = dayAngle(day); return put(m, draw, at(a, middle, ramp2(a)), { yaw: a + PI / 2 }); };
    function tishri() {
        const m = new M(), posts = (s, h, w, mat, color) => [-6, 6].forEach(x => s.style(color, mat).box(x - w, -2, -w, x + w, h, w, 0.15).style(COL.brass, MAT.gold).box(x - w - 0.2, h - 0.7, -w - 0.2, x + w + 0.2, h, w + 0.2, 0.1));
        // Roch Hachana : on passe sous le chofar.
        over(m, 1.5, s => { posts(s, 10.4, 0.75, MAT.stone, COL.pale); s.style(COL.wood, MAT.wood).box(-7, 10.4, -1.1, 7, 13.6, 1.1, 0.2); put(s, q => plate(q, 'ראש השנה', 9.4), [0, 12, 1.25]); W.cradle(s, 0.6, 15.2, 13.6); put(s, q => shofar(q, 0.6), [0, 15.2, 0]); });
        // Entre les deux, les dix cases des dix jours de techouva, celles du mois de Tichri, couchées sur la pente.
        for (let k = 0; k < 10; k++) { const a = C.climbAngle(k + 1), e = 0.01; put(m, s => S.dayTile(s, k, C.CLIMB), at(a, C.CLIMB.r, ramp2(a)), { yaw: a + PI / 2, tilt: Math.atan((ramp2(a + e) - ramp2(a - e)) / (2 * e * C.CLIMB.r)) }); }
        // Kippour : tout est blanc, et la porte est encore ouverte.
        over(m, 9.5, s => {
            posts(s, 11, 0.7, MAT.stone, [0.93, 0.92, 0.88]); s.style([0.93, 0.92, 0.88], MAT.stone).box(-7, 11, -1, 7, 14, 1, 0.2); put(s, q => plate(q, 'כיפור', 9), [0, 12.5, 1.15]);
            [-1, 1].forEach(c => { s.style([0.9, 0.88, 0.83], MAT.wood).box(c * 5.15 - 0.2, -1.6, -6, c * 5.15 + 0.2, 10.2, -0.7, 0.08).style(COL.brass, MAT.gold); [2.5, 5.5, 8.5].forEach(y => s.box(c * 5.15 - 0.3, y - 0.2, -5.8, c * 5.15 + 0.3, y + 0.2, -0.9, 0.05)); });
        });
        soft(m, () => over(m, 9.5, s => [-1, 1].forEach(c => s.style([0.95, 0.94, 0.9], MAT.cloth).sheet((u, v) => { const w = 5.6 - 4.4 * u * (0.45 + 0.55 * Math.pow(abs(v - 0.35) / 0.65, 1.4)); return [c * w, 11 - v * 10.4 * (1 - 0.72 * u * u), 0.9 + 0.3 * sin(u * 26) * (0.4 + v)]; }, 30, 8))));
        // Souccot : on traverse la soucca. Son toit suit la pente ; il est fait de branches, et l'on voit le ciel au travers.
        const { from, to } = C.HUT, high = 12.6, spans = 6, a0 = dayAngle(from), a1 = dayAngle(to), roof = (a, r, up) => at(a, r, ramp2(a) + high + (up || 0));
        for (let k = 0; k <= spans; k++) {
            const a = mix(a0, a1, k / spans); [T.mid + 0.9, T.r2 - 0.7].forEach(r => m.style(COL.wood, MAT.wood).rod(at(a, r, ramp2(a) - 2), roof(a, r), 0.55, 9)); m.rod(roof(a, T.mid + 0.3), roof(a, T.r2 + 0.5), 0.5, 8);
            if (k < spans) { const b = mix(a0, a1, (k + 1) / spans); [T.mid + 0.9, T.r2 - 0.7].forEach(r => m.rod(roof(a, r), roof(b, r), 0.45, 8)); }
        }
        for (let k = 0; k <= 50; k++) { const a = mix(a0 - 0.02, a1 + 0.02, k / 50); m.style(COL.wood, MAT.wood).rod(roof(a, T.mid + 0.2, 0.6), roof(a, T.r2 + 1, 0.6), 0.16, 5); }
        over(m, from, s => put(s, q => plate(q, 'סוכות', 7.4), [0, high - 1.7, 0.7]));
        soft(m, () => {
            for (let k = 0; k < 150; k++) {
                const a = mix(a0, a1, noise(k, 1.3) * 1.1 - 0.05), r = mix(T.mid + 0.6, T.r2 - 1.6, noise(k, 5.1)), b = noise(k, 9.7) * TAU, p = roof(a, r, 0.9 + 0.35 * noise(k, 4));
                m.style(lin(k % 3 ? '#5f8a3c' : '#47702f'), MAT.straw).sheet((u, v) => { const q = (u - 0.5) * 7, w = (v - 0.5) * 1.7 * sin(PI * min(1, u + 0.1)); return [p[0] + cos(b) * q - sin(b) * w, p[1] + 0.7 * sin(u * 3), p[2] + sin(b) * q + cos(b) * w]; }, 5, 1);
            }
            // Les fruits suspendus.
            for (let k = 0; k < 30; k++) { const a = mix(a0, a1, (k + 0.7) / 30.5), r = middle + (k % 3 - 1) * 3.1, p = roof(a, r), y = p[1] - 1.9 - (k % 2) * 0.8; m.style(COL.linen, MAT.plain).rod(p, [p[0], y, p[2]], 0.05, 4); m.style(lin(['#a52422', '#d6a92c', '#5a2b52', '#c9702a'][k % 4]), MAT.fruit).ball(p[0], y - 0.5, p[2], 0.62, 10, k % 4 === 2 ? 1.3 : 1); }
            // Une étoffe blanche tendue du côté du vide.
            m.style(COL.linen, MAT.cloth).sheet((u, v) => { const a = mix(a0, a1, u), y = ramp2(a); return at(a, T.r2 - 0.3 + 0.18 * sin(u * 60), mix(y + 2.6, y + high - 0.4 - 1.1 * abs(sin(u * PI * spans)), v)); }, 96, 3);
        });
        // La porte de Chabbat, en haut de la rampe.
        const gate = end - T.flat3 / 2; put(m, s => { [-7.1, 7.1].forEach(x => s.style(COL.pale, MAT.stone).box(x - 0.9, -1, -0.9, x + 0.9, 11, 0.9, 0.15).style(COL.brass, MAT.gold).box(x - 1.15, 10.4, -1.15, x + 1.15, 11.4, 1.15, 0.1).ball(x, 16.2, 0, 1, 12)); s.style(COL.wood, MAT.wood).box(-8.2, 11.4, -1, 8.2, 15.2, 1, 0.2); put(s, q => plate(q, 'שבת', 11), [0, 13.3, 1.15]); put(s, q => plate(q, 'שבת', 11), [0, 13.3, -1.15], { yaw: PI }); }, at(gate, T.inner, T.peak), { yaw: gate + PI });
        return m;
    }

    // --- 'Hanouka et Pourim -----------------------------------------------------------------------------------------------------------------------------------
    // Le même repère que `over`, sur la troisième rampe : `f`, la part de la montée ; `r`, la distance au centre.
    const lane = (T.inner + T.r3) / 2, along = (m, f, r, draw, turn) => { const a = C.third(f); return put(m, draw, at(a, r, ramp3(a)), { yaw: a + PI / 2 + (turn || 0) }); }, BLUE = lin('#24508f');
    const GAY = ['#c33b32', '#e0b030', '#2f7f9e', '#7b2f6b', '#4f8f3a'].map(lin);
    // Une partie de l'image des photos, sur un panneau de largeur w et de hauteur h centré en y.
    const printed = (s, P, y, z) => s.style([1, 1, 1], MAT.photo).sheet((u, v) => [mix(-P.w / 2, P.w / 2, u), mix(y - P.h / 2, y + P.h / 2, v), z], 2, 1, (u, v) => [mix(P.uv[0] + 0.002, P.uv[2] - 0.002, u), mix(P.uv[3] - 0.002, P.uv[1] + 0.002, v)]);
    // La 'hanoukia du soir n, sur son socle de pierre : huit coupelles sur une même ligne, et le chamach au milieu, plus haut.
    function hanoukia(s, n) {
        s.style(COL.pale, MAT.stone).box(-2.4, -1.4, -1, 2.4, 2.1, 1, 0.12).style(COL.brass, MAT.gold).box(-2.5, 2.1, -1.1, 2.5, 2.3, 1.1, 0.06); put(s, q => plate(q, ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳'][n - 1], 3), [0, 1.25, 1.12]);
        s.style(COL.silver, MAT.gold).lathe(0, 0, [[0.8, 2.3], [0.7, 2.45], [0.2, 2.62], [0.13, 3], [0.13, 4.6], [0.26, 4.72], [0.26, 4.86], [0, 4.86]], 14);
        C.CUPS.slice(0, 4).forEach(x => { const pts = []; for (let k = 0; k <= 16; k++) { const a = PI * k / 16; pts.push([-cos(a) * x, 3.86 - sin(a) * x * 0.58, 0]); } s.tube(pts, 0.075, 7); });
        C.CUPS.forEach(x => s.lathe(x, 0, [[0.07, 3.8], [0.19, 3.96], [0.19, 4.08], [0, 4.06]], 10));
    }
    // La crécelle : un manche, une roue dentée, et le cadre dont la languette claque sur les dents.
    function rattle(s) {
        stand(s, 1.5, 0.7); s.style(COL.wood, MAT.wood).rod([0, 0.6, 0], [0, 4.7, 0], 0.17, 10).lathe(0, 0, [[0.28, 0.7], [0.34, 1.3], [0.2, 2], [0.32, 2.5], [0.17, 2.9]], 12); s.style(COL.brass, MAT.gold); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; s.rod([0, 3.9, 0], [cos(a) * 0.62, 3.9, sin(a) * 0.62], 0.13, 6); }
        s.style(GAY[0], MAT.wood).box(-0.75, 4.35, -0.55, 2.9, 4.6, 0.55, 0.06).box(-0.75, 3.2, -0.55, 2.9, 3.45, 0.55, 0.06).box(2.65, 3.4, -0.55, 2.9, 4.4, 0.55, 0.05); s.style(GAY[1], MAT.wood).box(0.6, 3.72, -0.09, 2.7, 4.08, 0.09, 0.03);
    }
    function third() {
        const m = new M(), posts = (s, mat, c1, c2) => [-6, 6].forEach((x, k) => s.style(k ? c2 : c1, mat).box(x - 0.7, -2, -0.7, x + 0.7, 11, 0.7, 0.12).style(COL.brass, MAT.gold).box(x - 0.9, 10.4, -0.9, x + 0.9, 11, 0.9, 0.1));
        // 'Hanouka : le portique, puis une 'hanoukia par soir. Entre elles, des étoffes bleues sur le mur.
        along(m, 0.085, lane, s => { posts(s, MAT.stone, COL.pale, COL.pale); s.style(COL.pale, MAT.stone).box(-7, 11, -1, 7, 14.6, 1, 0.2).style(COL.brass, MAT.gold).box(-4.8, 11.25, 0.95, 4.8, 14.35, 1.1, 0.05); printed(s, C.HANOUKA, 12.8, 1.13); });
        for (let n = 1; n <= 8; n++) along(m, C.NIGHTS.first + C.NIGHTS.step * (n - 1), C.NIGHTS.r, s => hanoukia(s, n));
        soft(m, () => { for (let n = 0; n < 8; n++) {
            const a0 = C.third(C.NIGHTS.first + C.NIGHTS.step * (n + 0.32)), a1 = C.third(C.NIGHTS.first + C.NIGHTS.step * (n + 0.68)), foot = u => 3.4 - 1.5 * (1 - abs(2 * u - 1)), hem = [], a = u => mix(a0, a1, u), out = u => T.inner + 0.95 + 0.1 * sin(u * 22);
            m.style(BLUE, MAT.cloth).sheet((u, v) => at(a(u), out(u), ramp3(a(u)) + mix(foot(u), 10, v)), 20, 3); for (let k = 0; k <= 20; k++) hem.push(at(a(k / 20), out(k / 20) + 0.05, ramp3(a(k / 20)) + foot(k / 20))); m.style(COL.brass, MAT.gold).tube(hem, 0.12, 5).rod(at(a0 - 0.01, T.inner + 0.98, ramp3(a0) + 10), at(a1 + 0.01, T.inner + 0.98, ramp3(a1) + 10), 0.16, 6);
        } });
        // Pourim : le portique de toutes les couleurs, et la couronne.
        along(m, C.POURIM.from, lane, s => { posts(s, MAT.wood, GAY[3], GAY[2]); s.style(GAY[0], MAT.wood).box(-7, 11, -1, 7, 14.4, 1, 0.2); put(s, q => plate(q, 'פורים', 8.6), [0, 12.7, 1.15]); s.style(GAY[3], MAT.cloth).box(-2.2, 14.4, -0.95, 2.2, 14.9, 0.95, 0.2); put(s, q => K.crown(q, 0.36), [0, 14.88, 0]); });
        // Elle passe devant les ceintures de laiton du mur (`ring`, dans `base`), qui dépassent de 0,75.
        // La Méguila, déroulée le long du mur : elle se lit de droite à gauche, dans le sens où l'on monte. Un bâton de bois à chaque bout.
        const P = C.MEGUILA, R = T.inner + 1.3, b0 = C.third(C.POURIM.scroll), b1 = b0 + P.w / R, low = 2.6, page = (u, v, r) => { const a = mix(b1, b0, u); return at(a, r + 0.06 * sin(u * 30), ramp3(a) + low + v * P.h); };
        // Derrière elle, un velours sombre bordé de laiton : le parchemin se détache de la pierre.
        { const e = 1.1 / R, y0 = low - 1.9, y1 = low + P.h + 1.9, back = (u, y, r) => { const a = mix(b1 + e, b0 - e, u); return at(a, r, ramp3(a) + y); }; m.style(VELVET, MAT.cloth).sheet((u, v) => back(u, mix(y0, y1, v), T.inner + 1.02), 72, 3); m.style(COL.brass, MAT.gold); [y0, y1].forEach(y => m.tube(Array.from({ length: 41 }, (q, k) => back(k / 40, y, T.inner + 1.04)), 0.14, 6)); [0, 1].forEach(u => m.rod(back(u, y0, T.inner + 1.04), back(u, y1, T.inner + 1.04), 0.14, 6)); }
        m.style([1, 1, 1], MAT.photo).sheet((u, v) => page(u, v, R), 72, 2, (u, v) => [mix(P.uv[0] + 0.001, P.uv[2] - 0.001, u), mix(P.uv[3] - 0.002, P.uv[1] + 0.002, v)]);
        [[b0, -0.35], [b1, 0.35]].forEach(q => { const a = q[0] + q[1] / R, y = ramp3(q[0]) + low; m.style(COL.parchment, MAT.wood).rod(at(a, R + 0.1, y), at(a, R + 0.1, y + P.h), 0.5, 14); m.style(COL.wood, MAT.wood).rod(at(a, R + 0.1, y - 1.3), at(a, R + 0.1, y + P.h + 1.3), 0.2, 10); [y - 0.05, y + P.h + 0.05].forEach(h => { const c = at(a, R + 0.1, h); m.style(COL.silver, MAT.gold).rod([c[0], h - 0.12, c[2]], [c[0], h + 0.12, c[2]], 0.72, 16); }); [y - 1.4, y + P.h + 1.4].forEach(h => m.ball(...at(a, R + 0.1, h), 0.32, 10)); });
        // Du côté du vide : la crécelle, puis une table de Michloa'h manot.
        along(m, 0.895, 50.2, rattle, 0.5);
        along(m, 0.83, 50.3, s => { const F = S.TREATS; F.table(s, 5.4, 2.4, 2.1, COL.linen); put(s, q => F.basket(q, 'hamantash', 1.05, 0.7), [-1.35, 2.17, 0]); put(s, q => F.basket(q, 'pomegranate', 0.85, 0.7), [0.95, 2.17, 0]); put(s, q => F.bottle(q, '#4a1230'), [2.2, 2.17, 0.1]); }, PI / 2);
        // Des mâts, avant et après la Méguila (rien de haut ne la cache quand on la lit du bord), et au-dessus de la rampe des guirlandes de fanions et des ballons.
        const masts = [0.712, 0.878, 0.912]; masts.forEach(f => { const a = C.third(f), y = ramp3(a); m.style(COL.wood, MAT.wood).rod(at(a, T.r3 - 1.5, y - 1), at(a, T.r3 - 1.5, y + 12.6), 0.3, 9); });
        soft(m, () => masts.forEach((f, n) => {
            const a = C.third(f), y = ramp3(a), line = q => at(a, mix(T.inner + 0.2, T.r3 - 1.5, q), y + 12.4 - 1.1 * sin(PI * q)), rope = []; for (let k = 0; k <= 12; k++) rope.push(line(k / 12)); m.style(COL.linen, MAT.cloth).tube(rope, 0.06, 4);
            for (let k = 0; k < 8; k++) { const q = (k + 0.5) / 8; m.style(GAY[(k + n) % 5], MAT.cloth).sheet((u, v) => { const p = line(q + (u - 0.5) * 0.1 * (1 - v)); return [p[0], p[1] - v * 1.4, p[2]]; }, 2, 2); }
            for (let k = 0; k < 3; k++) { const b = a + (k - 1) * 0.022, top = at(b, T.r3 - 1.5 + (k % 2) * 0.7, y + 14.6 + (k % 2) * 1.2); m.style(COL.linen, MAT.plain).rod(at(a, T.r3 - 1.5, y + 12.5), [top[0], top[1] - 0.9, top[2]], 0.03, 3).style(GAY[(k + n * 2) % 5], MAT.fruit).ball(top[0], top[1], top[2], 0.85, 14, 1.18); }
        }));
        return m;
    }
    // Le début du rouleau d'Esther (1:1-8), lettre pour lettre celui de data/tanakh/esther.json, sans voyelles ni téamim.
    const ESTHER = `ויהי בימי אחשורוש הוא אחשורוש המלך מהדו ועד כוש שבע ועשרים ומאה מדינה
בימים ההם כשבת המלך אחשורוש על כסא מלכותו אשר בשושן הבירה
בשנת שלוש למלכו עשה משתה לכל שריו ועבדיו חיל פרס ומדי הפרתמים ושרי המדינות לפניו
בהראתו את עשר כבוד מלכותו ואת יקר תפארת גדולתו ימים רבים שמונים ומאת יום
ובמלואת הימים האלה עשה המלך לכל העם הנמצאים בשושן הבירה למגדול ועד קטן משתה שבעת ימים בחצר גנת ביתן המלך
חור כרפס ותכלת אחוז בחבלי בוץ וארגמן על גלילי כסף ועמודי שש מטות זהב וכסף על רצפת בהט ושש ודר וסחרת
והשקות בכלי זהב וכלים מכלים שונים ויין מלכות רב כיד המלך
והשתיה כדת אין אנס כי כן יסד המלך על כל רב ביתו לעשות כרצון איש ואיש`.split('\n');
    // La Méguila, sur l'image des photos : quatre colonnes de sept lignes, de droite à gauche, à l'encre noire sur le parchemin. Les lignes sont aussi larges que la colonne, comme chez le sofer.
    function drawMeguila(g, top, w, h) {
        const cols = 4, rows = 7, side = 26, gap = 34, wide = (w - 2 * side - (cols - 1) * gap) / cols, pitch = (h - 34) / rows, words = ESTHER.join(' ').split(' ');
        g.save(); g.fillStyle = '#ead9b0'; g.fillRect(0, top, w, h); g.fillStyle = 'rgba(120,80,30,.28)'; for (let k = 1; k < cols; k++) g.fillRect(w - side - k * (wide + gap) + gap / 2 - 1, top, 2, h);
        g.fillStyle = '#1c120a'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.direction = 'rtl'; g.font = '400 100px "' + FONT + '", "Frank Ruhl Libre", serif';
        // La plus petite largeur de ligne qui tient en vingt-huit lignes : les lignes sont alors presque égales.
        const size = words.map(q => g.measureText(q).width), cut = most => { const out = [[]]; let sum = 0; words.forEach((q, n) => { if (sum && sum + 26 + size[n] > most) { out.push([]); sum = 0; } out[out.length - 1].push(n); sum += size[n] + (sum ? 26 : 0); }); return out; };
        let most = max(...size); while (cut(most).length > cols * rows) most += 4; const px = min(pitch * 0.86, 100 * wide / most), k0 = px / 100; g.font = '400 ' + px + 'px "' + FONT + '", "Frank Ruhl Libre", serif';
        cut(most).forEach((line, k, all) => { const sum = line.reduce((a, n) => a + size[n] * k0, 0), space = k === all.length - 1 ? 26 * k0 : (wide - sum) / max(1, line.length - 1), y = top + 17 + (k % rows + 0.76) * pitch; let x = w - side - Math.floor(k / rows) * (wide + gap); line.forEach(n => { g.fillText(words[n], x, y); x -= size[n] * k0 + space; }); });
        g.restore();
    }

    // --- La table de Chabbat -----------------------------------------------------------------------------------------------------------------------------------
    // Dessinée autour de 0, +z vers Nissan ; ses mesures sont dans YearWheelCore.TABLE : l'écran sait ainsi quand on est dessus.
    const B = C.TABLE;
    // Une tresse : trois brins qui passent l'un sur l'autre, plus fins aux deux bouts.
    function halla(m, long, thick) {
        const fat = t => Math.pow(max(0, sin(PI * mix(0.05, 0.95, t))), 0.55);
        [0, 1, 2].forEach(k => {
            const pts = []; for (let j = 0; j <= 54; j++) { const t = j / 54, q = t * TAU * 2.6 + k * TAU / 3; pts.push([(t - 0.5) * long, thick * (0.95 + 0.42 * cos(q * 2)) * mix(0.55, 1, fat(t)), thick * 1.02 * sin(q) * fat(t)]); }
            m.style(lin(['#b8702e', '#c07a35', '#ad6627'][k]), MAT.fruit).tube(pts, t => thick * 0.72 * fat(t), 12);
        });
        m.style(lin('#efdcae'), MAT.plaster); for (let k = 0; k < 60; k++) { const t = noise(k, 2.3) * 0.86 + 0.07, z = (noise(k, 7.7) - 0.5) * 1.7 * fat(t); m.ball((t - 0.5) * long, thick * (2.02 - 0.5 * z * z) * mix(0.55, 1, fat(t)), z * thick, 0.11, 5, 0.6); }
        return m;
    }
    function chair(m) {
        const w = 3.4; m.style(COL.wood, MAT.wood); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => m.box(q[0] * w - 0.45, 0, q[1] * w - 0.45, q[0] * w + 0.45, q[1] < 0 ? 14 : 3.4, q[1] * w + 0.45, 0.12));
        m.box(-w - 0.5, 3.2, -w - 0.5, w + 0.5, 3.9, w + 0.5, 0.15); [6.4, 9.4, 12.4].forEach(y => m.box(-w, y - 0.6, -w - 0.25, w, y + 0.6, -w + 0.25, 0.12)); m.style(COL.brass, MAT.gold); [-1, 1].forEach(x => m.ball(x * w, 14.6, -w, 0.75, 10));
        return m.style(VELVET, MAT.cloth).box(-w + 0.1, 3.8, -w + 0.6, w - 0.1, 4.4, w + 0.1, 0.28);
    }
    // Le bord arrondi de la table : [x, z] pour un tour de 0 à 1.
    function edge(t, grow) {
        const X = B.x + grow, Z = B.z + grow, r = 0.5 + grow, sides = [2 * (X - r), PI * r / 2, 2 * (Z - r), PI * r / 2], all = 2 * (sides[0] + sides[1] + sides[2] + sides[3]); let d = ((t % 1) + 1) % 1 * all, s = 1; if (d > all / 2) { d -= all / 2; s = -1; }
        if (d < sides[0]) return [s * (d - X + r), s * Z]; d -= sides[0]; if (d < sides[1]) { const a = d / r; return [s * (X - r + r * sin(a)), s * (Z - r + r * cos(a))]; } d -= sides[1]; if (d < sides[2]) return [s * X, s * (Z - r - d)]; d -= sides[2]; const a = d / r; return [s * (X - r + r * cos(a)), s * (-Z + r - r * sin(a))];
    }
    // Le linge des 'hallot : du velours bleu nuit, brodé d'or ; il est un peu tiré, pour que l'on voie les tresses. `cover(u, v)` : un point de l'étoffe.
    const cover = (function () {
        const H = B.high, lift = z => 3.72 * smooth(-9.7, -8.9, z) * smooth(1.25, 0.5, z) * (1 - 0.13 * Math.exp(-Math.pow((z + 4.4) / 0.9, 2))), x0 = -7.9, x1 = 2.3;
        return (u, v) => { const x = mix(x0, x1, u), z = mix(-9.8, 1.5, v), low = smooth(-7.8, -6.7, x); return [x, H + 0.55 + lift(z) * low * (0.94 + 0.06 * sin(x * 2.3)) + 0.05 * sin(x * 5 + z * 3), z]; };
    })();
    function feast() {
        const m = new M(), H = B.high, place = { yaw: front + PI }, lay = draw => put(m, draw, [0, T.peak, 0], place);
        lay(s => {
            s.style(COL.wood, MAT.wood).box(-B.x, H - 0.9, -B.z, B.x, H, B.z, 0.2).box(-B.x + 1.4, H - 2.1, -B.z + 1.4, B.x - 1.4, H - 0.9, B.z - 1.4, 0.1);
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => s.style(COL.wood, MAT.wood).lathe(q[0] * (B.x - 2.4), q[1] * (B.z - 2.4), [[1.2, 0], [1.3, 0.5], [0.7, 1], [0.9, 2.4], [1.25, 3.4], [0.8, 4.6], [1.2, 5.6], [1.2, H - 1]], 14));
            // L'escalier : des marches basses, que l'on monte sans sauter.
            for (let k = 1; k <= B.steps; k++) { const z = B.z + (B.steps - k) * B.step, y = H * k / B.steps; s.style(lin('#a8713f'), MAT.wood).box(-B.wide, 0, z, B.wide, y, z + B.step, 0.06).style(COL.brass, MAT.gold).box(-B.wide - 0.05, y - 0.16, z + B.step - 0.12, B.wide + 0.05, y - 0.02, z + B.step + 0.06, 0.03); }
            // Les deux lumières.
            [-15, 15].forEach(x => { s.style(COL.silver, MAT.gold).lathe(x, -4, [[2.4, H], [2.3, H + 0.35], [1, H + 0.8], [0.45, H + 1.3], [0.85, H + 2], [0.4, H + 2.6], [0.5, H + 3.1], [1.35, H + 3.6], [1.35, H + 3.9], [0, H + 4]], 20); candle(s, x, H + 3.9, -4, 1.05, true); });
            // Les deux 'hallot, sur leur planche.
            s.style(COL.dark, MAT.wood).box(-7.4, H, -9, 7.4, H + 0.45, 0.7, 0.18); put(s, q => halla(q, 13, 1.5), [0, H + 0.42, -6.5]); put(s, q => halla(q, 13, 1.5), [0, H + 0.42, -2.3]);
            // La coupe du Kiddouch sur sa soucoupe, le vin, le sel, et deux assiettes.
            s.style(COL.silver, MAT.gold).lathe(10.2, -1, [[0, H + 0.1], [2, H + 0.1], [2.5, H + 0.5], [2.4, H + 0.5], [1.9, H + 0.25], [0, H + 0.25]], 26); goblet(s, 10.2, H + 0.25, -1, 1.45);
            s.style([0.012, 0.05, 0.022], MAT.fruit).lathe(-10.6, -4.6, [[0, H], [1.35, H], [1.4, H + 0.3], [1.4, H + 4.2], [1.1, H + 5], [0.48, H + 5.7], [0.46, H + 7.1], [0.58, H + 7.15], [0.58, H + 7.5], [0, H + 7.55]], 20).style(COL.parchment, MAT.plain).lathe(-10.6, -4.6, [[1.42, H + 1.3], [1.42, H + 3.5]], 20);
            s.style(COL.silver, MAT.gold).lathe(-9.4, 1.6, [[0.6, H], [0.8, H + 0.25], [1.15, H + 0.9], [1.05, H + 0.9], [0.7, H + 0.4]], 18).style([0.95, 0.95, 0.96], MAT.plaster).lathe(-9.4, 1.6, [[0, H + 0.85], [0.95, H + 0.72]], 14);
            [-16.5, 16.5].forEach(x => { s.style([0.05, 0.1, 0.3], MAT.fruit).lathe(x, 4.6, [[2.35, H + 0.17], [2.95, H + 0.42]], 34).style([0.93, 0.93, 0.95], MAT.fruit).lathe(x, 4.6, [[0, H + 0.12], [2.3, H + 0.12], [3.3, H + 0.5], [3.35, H + 0.44], [2.4, H + 0.02]], 34).style(COL.brass, MAT.gold).lathe(x, 4.6, [[3.05, H + 0.42], [3.35, H + 0.53], [3.4, H + 0.46]], 34); });
            // Les chaises : aux deux bouts, et deux derrière.
            [[-B.x - 5.2, 0, -PI / 2], [B.x + 5.2, 0, PI / 2], [-9.5, -B.z - 5, 0], [9.5, -B.z - 5, 0]].forEach(q => put(s, chair, [q[0], 0, q[1]], { yaw: q[2] }));
        });
        // Le linge est solide, lui : on marche dessus, et non dans les 'hallot.
        lay(s => {
            s.style(NIGHT, MAT.cloth).sheet(cover, 34, 66); [[0, 0, 1, 0], [0, 1, 1, 1], [0, 0, 0, 1], [1, 0, 1, 1]].forEach(q => { const line = []; for (let k = 0; k <= 40; k++) { const p = cover(mix(q[0], q[2], k / 40), mix(q[1], q[3], k / 40)); line.push([p[0], p[1] + 0.03, p[2]]); } s.style(COL.brass, MAT.gold).tube(line, 0.13, 6); });
            [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { const p = cover(...q); s.style(COL.brass, MAT.gold).ball(p[0], p[1] + 0.05, p[2], 0.32, 12); });
        });
        soft(m, () => lay(s => {
            // La nappe blanche et son galon d'or ; un chemin de table bleu nuit ; le tapis des marches.
            const drop = 3.3, fold = t => 0.28 * sin(t * TAU * 34) + 0.12 * sin(t * TAU * 55 + 1);
            s.style([0.93, 0.91, 0.86], MAT.cloth).sheet((u, v) => { if (v < 0.6) { const p = edge(u, 0.08), k = v / 0.6; return [p[0] * k, H + 0.05, p[1] * k]; } const k = (v - 0.6) / 0.4, p = edge(u, 0.12 + (0.35 + fold(u)) * k); return [p[0], H + 0.05 - drop * k, p[1]]; }, 300, 10);
            const hem = []; for (let k = 0; k <= 300; k++) { const p = edge(k / 300, 0.5 + fold(k / 300)); hem.push([p[0], H + 0.05 - drop, p[1]]); } s.style(COL.brass, MAT.gold).tube(hem, 0.16, 5);
            [-1, 1].forEach(c => s.style(NIGHT, MAT.cloth).box(c * 20.6 - 0.7, H + 0.04, -B.z + 0.5, c * 20.6 + 0.7, H + 0.08, B.z - 0.5).style(COL.brass, MAT.gold).box(c * 19.7 - 0.12, H + 0.04, -B.z + 0.5, c * 19.7 + 0.12, H + 0.09, B.z - 0.5));
            for (let k = 1; k <= B.steps; k++) { const z = B.z + (B.steps - k) * B.step, y = H * k / B.steps; s.style(VELVET, MAT.cloth).box(-2.2, y, z, 2.2, y + 0.04, z + B.step + 0.02).box(-2.2, y - H / B.steps, z + B.step, 2.2, y + 0.04, z + B.step + 0.05); }
            // Le mot « Chabbat », brodé sur le devant, à lire du côté de l'escalier.
            s.style(NIGHT, MAT.stitched).sheet((u, v) => { const p = cover(mix(0.2, 0.93, u), (mix(1.06, 0.66, v) + 9.8) / 11.3); return [p[0], p[1] + 0.03, p[2] + 0.09]; }, 16, 16, (u, v) => spot('שבת קודש', u, v));
        }));
        return m;
    }

    // --- Le Séfer Torah -----------------------------------------------------------------------------------------------------------------------------------------
    // Une ligne par ligne du Tikkoun ; un point à la fin : la paracha se termine là, le reste de la ligne est vide.
    const PAGE = `בראשית ברא אלהים את השמים ואת הארץ
והארץ היתה תהו ובהו וחשך על פני תהום ורוח
אלהים מרחפת על פני המים ויאמר אלהים יהי
אור ויהי אור וירא אלהים את האור כי טוב
ויבדל אלהים בין האור ובין החשך ויקרא
אלהים לאור יום ולחשך קרא לילה ויהי ערב
ויהי בקר יום אחד.
ויאמר אלהים יהי רקיע בתוך המים ויהי מבדיל
בין מים למים ויעש אלהים את הרקיע ויבדל
בין המים אשר מתחת לרקיע ובין המים אשר
מעל לרקיע ויהי כן ויקרא אלהים לרקיע שמים
ויהי ערב ויהי בקר יום שני.
ויאמר אלהים יקוו המים מתחת השמים אל
מקום אחד ותראה היבשה ויהי כן ויקרא אלהים
ליבשה ארץ ולמקוה המים קרא ימים וירא
אלהים כי טוב ויאמר אלהים תדשא הארץ
דשא עשב מזריע זרע עץ פרי עשה פרי למינו
אשר זרעו בו על הארץ ויהי כן ותוצא הארץ
דשא עשב מזריע זרע למינהו ועץ עשה פרי
אשר זרעו בו למינהו וירא אלהים כי טוב ויהי
ערב ויהי בקר יום שלישי.
ויאמר אלהים יהי מארת ברקיע השמים להבדיל
בין היום ובין הלילה והיו לאתת ולמועדים ולימים
ושנים והיו למאורת ברקיע השמים להאיר על
הארץ ויהי כן ויעש אלהים את שני המארת
הגדלים את המאור הגדל לממשלת היום ואת
המאור הקטן לממשלת הלילה ואת הכוכבים
ויתן אתם אלהים ברקיע השמים להאיר על
הארץ ולמשל ביום ובלילה ולהבדיל בין האור
ובין החשך וירא אלהים כי טוב ויהי ערב ויהי
בקר יום רביעי.
ויאמר אלהים ישרצו המים שרץ נפש חיה
ועוף יעופף על הארץ על פני רקיע השמים
ויברא אלהים את התנינם הגדלים ואת כל נפש
החיה הרמשת אשר שרצו המים למינהם ואת
כל עוף כנף למינהו וירא אלהים כי טוב ויברך
אתם אלהים לאמר פרו ורבו ומלאו את המים
בימים והעוף ירב בארץ ויהי ערב ויהי בקר
יום חמישי.
ויאמר אלהים תוצא הארץ נפש חיה למינה
בהמה ורמש וחיתו ארץ למינה ויהי כן ויעש
אלהים את חית הארץ למינה ואת הבהמה למינה
ואת כל רמש האדמה למינהו וירא אלהים כי טוב
ויאמר אלהים נעשה אדם בצלמנו כדמותנו וירדו
בדגת הים ובעוף השמים ובבהמה ובכל הארץ
ובכל הרמש הרמש על הארץ ויברא אלהים את
האדם בצלמו בצלם אלהים ברא אתו זכר ונקבה
ברא אתם ויברך אתם אלהים ויאמר להם אלהים
פרו ורבו ומלאו את הארץ וכבשה ורדו בדגת
הים ובעוף השמים ובכל חיה הרמשת על הארץ
ויאמר אלהים הנה נתתי לכם את כל עשב זרע
זרע אשר על פני כל הארץ ואת כל העץ אשר
בו פרי עץ זרע זרע לכם יהיה לאכלה ולכל חית
הארץ ולכל עוף השמים ולכל רומש על הארץ
אשר בו נפש חיה את כל ירק עשב לאכלה ויהי
כן וירא אלהים את כל אשר עשה והנה טוב מאד
ויהי ערב ויהי בקר יום הששי.
ויכלו השמים והארץ וכל צבאם ויכל אלהים ביום
השביעי מלאכתו אשר עשה וישבת ביום השביעי
מכל מלאכתו אשר עשה ויברך אלהים את יום
השביעי ויקדש אתו כי בו שבת מכל מלאכתו
אשר ברא אלהים לעשות.`.split('\n');
    const COLUMN = 21, FONT = 'ShlomosemiStam';
    // Dessine les trois colonnes, de droite à gauche, sur l'image des noms (js/app/year-wheel.js), à partir de la hauteur `top` ; blanc sur noir, comme les noms.
    function drawPage(g, top, w, h) {
        const side = 74, gap = 84, wide = (w - 2 * side - 2 * gap) / 3, pitch = (h - 110) / COLUMN, font = px => { g.font = '400 ' + px + 'px "' + FONT + '", "Frank Ruhl Libre", serif'; };
        g.save(); g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.direction = 'rtl'; font(100);
        // La taille : que la plupart des lignes tiennent ; les plus longues se resserrent un peu, comme le fait le sofer.
        const full = PAGE.filter(l => !l.endsWith('.')).map(l => l.split(' ').reduce((s, q) => s + g.measureText(q).width + 26, -26)).sort((a, b) => a - b), px = Math.min(pitch * 0.86, 100 * wide / full[Math.floor(full.length * 0.7)]); font(px);
        PAGE.forEach((line, k) => {
            const last = line.endsWith('.'), words = line.replace('.', '').split(' '), size = words.map(q => g.measureText(q).width), sum = size.reduce((a, b) => a + b, 0), right = w - side - Math.floor(k / COLUMN) * (wide + gap), y = top + 55 + (k % COLUMN + 0.76) * pitch;
            const thin = px * 0.24, squeeze = min(1, (wide - thin * (words.length - 1)) / sum), space = last ? px * 0.32 : (wide - sum * squeeze) / (words.length - 1); let x = right;
            words.forEach((q, n) => { g.save(); g.translate(x, y); g.scale(squeeze, 1); g.fillText(q, 0, 0); g.restore(); x -= size[n] * squeeze + space; });
        });
        g.restore();
    }
    // Le parchemin, tendu entre ses deux rouleaux, face vers +z ; son milieu est en 0. Un rouleau de bois (« ets 'haïm ») de chaque côté, avec ses disques et ses poignées.
    const SEFER = { w: 46, h: 22 };
    function sefer() {
        const m = new M(), X = SEFER.w / 2, Y = SEFER.h / 2, A = S.ATLAS, wave = u => 0.8 * cos(u * TAU) - 0.8;
        m.style([1, 1, 1], MAT.letters).sheet((u, v) => [mix(-X, X, u), mix(-Y, Y, v), 0.15 + wave(u)], 40, 2, (u, v) => [mix(0.001, 0.999, u), mix(A.book, A.names, v)]);
        m.sheet((u, v) => [mix(X, -X, u), mix(-Y, Y, v), -0.15 + wave(1 - u)], 40, 2, () => [-1, 0]);
        // Le parchemin s'enroule le texte vers l'intérieur : les deux rouleaux sont donc devant la page, du côté du lecteur, et la page les rejoint par-derrière. Au début de la Torah, celui de droite est le plus mince.
        [[-1, 3.5], [1, 1.35]].forEach(q => {
            const c = q[0], r = q[1], x = c * (X + r * 0.85), z = r - 0.15, reach = max(r, 2) + 0.75;
            [0.15, -0.15].forEach(d => m.style([1, 1, 1], MAT.letters).sheet((u, v) => [d > 0 ? mix(min(c * X, x), max(c * X, x), u) : mix(max(c * X, x), min(c * X, x), u), mix(-Y, Y, v), d], 2, 1, () => [-1, 0]));
            m.style([1, 1, 1], MAT.letters).sheet((u, v) => { const a = u * TAU; return [x + cos(a) * r, mix(-Y, Y, v), z + sin(a) * r]; }, 34, 1, () => [-1, 0]);
            [-1, 1].forEach(s => {
                // La tranche du parchemin enroulé, puis le disque, son cercle d'argent, et la poignée tournée.
                m.style(COL.parchment, MAT.wood).lathe(x, z, [[r, s * Y], [0, s * Y]], 30);
                const turn = pts => pts.map(p => [p[0], s * (Y + p[1])]);
                m.style(lin('#7c4a22'), MAT.wood).lathe(x, z, turn([[0, 0.05], [reach, 0.05], [reach + 0.15, 0.45], [reach, 0.85], [0, 0.9]]), 34).lathe(x, z, turn([[0.75, 0.9], [0.55, 1.4], [0.8, 2.3], [0.95, 3.3], [0.6, 4.3], [0.5, 4.8], [0, 5]]), 18);
                m.style(COL.silver, MAT.gold).lathe(x, z, turn([[reach + 0.12, 0.25], [reach + 0.32, 0.45], [reach + 0.12, 0.65]]), 34).lathe(x, z, turn([[1.3, 0.88], [1.2, 1.12], [0.7, 1.3]]), 18).lathe(x, z, turn([[0.52, 4.5], [0.8, 4.9], [0.75, 5.5], [0, 5.9]]), 16);
            });
        });
        return m;
    }

    S.TOWER = { base, signs, months, omer, tishri, third, feast };
    S.MEGUILA = { lines: ESTHER, draw: drawMeguila };
    S.leaf = leaf; S.sefer = sefer; S.PAGE = { lines: PAGE, column: COLUMN, font: FONT, draw: drawPage };
}(self));
