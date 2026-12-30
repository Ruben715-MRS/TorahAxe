// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LE TRAIN DES PARACHIOT ===
// =========================================================================
// Une voie fait tout le tour de la roue, sur le dessus du bord. Le train la suit dans le sens de l'année, de droite à gauche vu du centre : une locomotive et cinq wagons, un par livre de la Torah.
// Chaque arrêt porte le nom d'une paracha, de la couleur de son livre. Les noms, les mois, les couleurs et la marche du train sont dans js/yearWheelCore.js (PARACHOT, BOOKS, TRAIN, ride).
(function (root) {
    'use strict';
    const M = root.Gl3d.Mesh, S = root.YearWheelScene, C = root.YearWheelCore, K = S.KIT, lin = root.AliyaGameScene.lin, { put, COL, MAT } = K, { sin, cos, PI, min } = Math;
    const mix = (a, b, k) => a + (b - a) * k, T = C.TRAIN, HALF = C.SECTOR / 2, at = (a, r, y) => [sin(a) * r, y, -cos(a) * r];
    const PAINT = C.BOOKS.map(b => lin(b.color)), IRON = lin('#2a2d33'), NAVY = lin('#173a63'), TIE = lin('#6b4526'), CREAM = lin('#efe2c2');

    // Le nom d'une paracha, sur l'image en couleur (js/app/year-wheel.js, `photo`) : largeur w, face vers +z.
    const name = (m, n, w, x, y, z) => { const q = C.parachaCell(n), h = w * C.CELL_NAME.h / C.CELL_NAME.w; return m.style([1, 1, 1], MAT.photo).sheet((a, b) => [x + mix(-w / 2, w / 2, a), y + mix(-h / 2, h / 2, b), z], 1, 1, (a, b) => [mix(q[0], q[2], a), mix(q[3], q[1], b)]); };
    // La voie d'un mois, dessinée au nord : les traverses et les deux rails.
    function rails() {
        const m = new M(), n = Math.round(C.SECTOR * T.r / 3.3);
        for (let k = 0; k < n; k++) put(m, s => s.style(TIE, MAT.wood).box(-0.55, 0, -2.3, 0.55, 0.26, 2.3), at(mix(-HALF, HALF, (k + 0.5) / n), T.r, C.RIM_TOP), { yaw: mix(-HALF, HALF, (k + 0.5) / n) });
        [-T.gauge, T.gauge].forEach(d => { const p = []; for (let k = 0; k <= 40; k++) p.push(at(mix(-HALF, HALF, k / 40), T.r + d, T.y - 0.16)); m.style(IRON, MAT.gold).tube(p, 0.17, 6); });
        return m;
    }
    // Les arrêts d'un mois : un quai de pierre, deux poteaux de laiton et le nom de la paracha, assez haut pour que le train passe devant sans le cacher.
    function stops(i) {
        const m = new M();
        C.stopsOf(i).forEach(q => {
            const w = q.w, h = w * C.CELL_NAME.h / C.CELL_NAME.w, y = C.RIM_TOP + 7.4 + h / 2, c = PAINT[C.PARACHOT[q.n].book];
            put(m, s => {
                s.style(COL.pale, MAT.stone).box(-w / 2 - 1, -0.1, -2, w / 2 + 1, 0.7, 2, 0.12).style(c, MAT.plain).box(-w / 2 - 1.05, 0.38, 2, w / 2 + 1.05, 0.62, 2.06);
                s.style(COL.brass, MAT.gold); [-1, 1].forEach(e => s.lathe(e * w * 0.36, 0, [[0.75, 0.7], [0.75, 1.1], [0.3, 1.5], [0.3, y - C.RIM_TOP - h / 2 + 0.2]], 10));
                s.box(-w / 2 - 0.45, y - C.RIM_TOP - h / 2 - 0.45, -0.32, w / 2 + 0.45, y - C.RIM_TOP + h / 2 + 0.45, 0.32, 0.12); [-1, 1].forEach(e => s.ball(e * (w / 2 + 0.1), y - C.RIM_TOP + h / 2 + 0.8, 0, 0.6, 10));
                name(s, q.n, w, 0, y - C.RIM_TOP, 0.36);
            }, at(q.v, 441.4, C.RIM_TOP), { yaw: q.v });
            put(m, s => name(s, q.n, w, 0, y, 0.36), at(q.v, 441.4, 0), { yaw: q.v + PI });   // et au dos, pour qui regarde la roue du dehors
        });
        return m;
    }

    // Les voitures roulent vers +x ; +z est le côté du centre de la roue ; y = 0 est le dessus des rails.
    const wheels = (m, xs, r) => { xs.forEach(x => [-1, 1].forEach(s => { m.style(IRON, MAT.plain).rod([x, r, s * 1.12], [x, r, s * 1.5], r, 16); m.style(COL.brass, MAT.gold).rod([x, r, s * 1.4], [x, r, s * 1.62], r * 0.34, 10); })); return m.style(IRON, MAT.plain); };
    function engine() {
        const m = wheels(new M(), [-3.9, -1.6, 0.7], 1.05); wheels(m, [3, 4.4], 0.62);
        m.box(-5.4, 1.2, -1.5, 5.2, 1.75, 1.5, 0.08).style(NAVY, MAT.plain).rod([-1.6, 3.35, 0], [4.7, 3.35, 0], 1.55, 22).style(IRON, MAT.plain).rod([4.5, 3.35, 0], [5.15, 3.35, 0], 1.62, 22);
        m.style(COL.brass, MAT.gold); [-0.4, 1.4, 3.2].forEach(x => m.rod([x - 0.13, 3.35, 0], [x + 0.13, 3.35, 0], 1.61, 22)); m.rod([5.1, 3.35, 0], [5.3, 3.35, 0], 0.62, 14);
        m.lathe(0.5, 0, [[0.75, 4.6], [0.75, 5.3], [0.45, 5.8], [0, 5.95]], 14).box(-5.3, 1.7, -1.85, -1.5, 1.95, 1.85, 0.04);
        // La cabine, ouverte sur les côtés.
        m.style(NAVY, MAT.plain).box(-5.3, 1.95, -1.8, -1.6, 3.7, 1.8, 0.08); [[-5.3, -1.8], [-5.3, 1.45], [-1.95, -1.8], [-1.95, 1.45]].forEach(p => m.box(p[0], 3.6, p[1], p[0] + 0.35, 6, p[1] + 0.35)); m.style(PAINT[1], MAT.plain).box(-5.8, 6, -2.2, -1.2, 6.35, 2.2, 0.14);
        m.style(IRON, MAT.plain).lathe(3.6, 0, [[0.5, 4.7], [0.5, 6], [0.95, 6.9], [0.95, 7.2], [0.6, 7.2], [0.5, 6.6]], 16).style(COL.brass, MAT.gold).lathe(3.6, 0, [[0.96, 6.85], [1.05, 7], [0.96, 7.2]], 16);
        m.style([1.6, 1.25, 0.6], MAT.glow).ball(5.05, 5.35, 0, 0.45, 12); m.style(COL.brass, MAT.gold).lathe(4.95, 0, [[0.2, 4.7], [0.3, 5]], 10);
        // Le chasse-pierres.
        m.style(PAINT[1], MAT.plain); for (let k = -3; k <= 3; k++) m.rod([5, 1.5, k * 0.42], [6.1 - Math.abs(k) * 0.16, 0.25, k * 0.45], 0.13, 6);
        return m;
    }
    // Un wagon découvert, de la couleur de son livre, avec le nom du livre des deux côtés : c'est aussi celui de sa première paracha.
    const FIRST = C.BOOKS.map((b, k) => C.PARACHOT.findIndex(p => p.book === k));
    function wagon(k) {
        const m = wheels(new M(), [-2.7, 2.7], 0.8), L = T.wagon / 2 - 0.45, c = PAINT[k];
        m.box(-L - 0.5, 0.95, -0.3, L + 0.5, 1.25, 0.3).style(COL.wood, MAT.wood).box(-L, 1.2, -1.75, L, 1.55, 1.75, 0.05);
        m.style(c, MAT.plain).box(-L, 1.5, 1.6, L, 4, 1.8, 0.05).box(-L, 1.5, -1.8, L, 4, -1.6, 0.05).box(-L, 1.5, -1.7, -L + 0.2, 4.3, 1.7, 0.05).box(L - 0.2, 1.5, -1.7, L, 4.3, 1.7, 0.05);
        m.style(COL.brass, MAT.gold); [-1.7, 1.7].forEach(z => m.rod([-L, 4.05, z], [L, 4.05, z], 0.15, 8)); [-L + 0.1, L - 0.1].forEach(x => { m.rod([x, 4.35, -1.7], [x, 4.35, 1.7], 0.15, 8); [-1.7, 1.7].forEach(z => { m.rod([x, 1.3, z], [x, 4.35, z], 0.15, 8); m.ball(x, 4.38, z, 0.22, 10); }); });   // un montant et sa boule à chaque coin : les quatre barres s'y rejoignent
        // Le plancher, puis les deux bancs et leurs dossiers : assis, un enfant dépasse du bord des épaules et de la tête.
        m.style(COL.wood, MAT.wood).box(-L + 0.2, 1.5, -1.6, L - 0.2, C.SEAT.floor, 1.6); [C.SEAT.back, C.SEAT.front].forEach(x => m.style(CREAM, MAT.wood).box(x - 0.45, C.SEAT.floor - 0.05, -1.5, x + 0.4, C.SEAT.bench, 1.5, 0.05).box(x - 0.62, C.SEAT.floor - 0.05, -1.5, x - 0.44, C.SEAT.bench + 0.6, 1.5, 0.05));
        name(m, FIRST[k], min(2 * L - 0.8, 7), 0, 2.72, 1.84); put(m, s => name(s, FIRST[k], min(2 * L - 0.8, 7), 0, 2.72, 1.84), [0, 0, 0], { yaw: PI });
        return m;
    }
    // Une personne assise : les cuisses partent vers l'avant à la hauteur des hanches, les jambes pendent à partir du genou. Le bas de la tunique, derrière et sur les côtés, se pose sur le banc ; une robe (`dress`) suit les jambes.
    function sit(m, dress) {
        const out = new M(), v = out.v = m.v.slice(), hip = 1.42, knee = 0.8, smooth = C.smooth; out.i = m.i.slice(); out.n = m.n;
        for (let k = 0; k < v.length; k += 14) {
            const y = v[k + 1], z = v[k + 2], leg = v[k + 11] > 1 && v[k + 11] < 1.7; if (!leg || y > hip) continue;
            v[k + 10] = v[k + 11] = 0;
            if (z > 0.24 || (!dress && Math.abs(v[k]) > 0.4)) { v[k + 1] = Math.max(y, 1.27); continue; }
            // `bend` : 0 debout, 1 couché vers l'avant ; au genou, il revient à 0. L'épaisseur de la jambe, z, tourne avec elle.
            const bend = smooth(hip, hip - 0.2, y) * smooth(knee - 0.2, knee, y), a = bend * PI / 2, down = hip - y, along = min(down, hip - knee), drop = Math.max(0, down - along);
            const on = smooth(0, 0.2, down), ny = v[k + 4], nz = v[k + 5];
            v[k + 1] = hip - drop - (1 - on) * along - z * sin(a); v[k + 2] = -along * on + z * cos(a);
            v[k + 4] = ny * cos(a) - nz * sin(a); v[k + 5] = nz * cos(a) + ny * sin(a);
        }
        return out;
    }
    Object.assign(S, { TRAIN: { rails, stops, engine, wagon, sit } });
}(typeof self !== 'undefined' ? self : this));
