// =========================================================================
// === « LE SERVICE DE KIPPOUR » : LES FORMES EN 3D ===
// =========================================================================
// Le Temple, ses cohanim et ses ustensiles viennent de js/aliyaGameScene.js. Ici, ce que la journée de Kippour ajoute : le Cohen Gadol dans ses deux tenues, les bêtes, l'urne et les sorts,
// le peuple prosterné, et trois lieux posés loin du Temple, montrés seulement à leur étape : la salle (Palhédrin et Avtinas), le bain derrière son drap de lin, la route du désert.
// Les habits d'or suivent l'Exode (28) : tunique, manteau bleu à clochettes et grenades, éphod, pectoral aux douze pierres, plaque d'or au front ; ceux de lin, le Lévitique (16:4).
// Choix de dessin, sans source : l'aspect des trois lieux, les tours, les cabanes, la forme de l'urne (la Michna, Yoma 3:9 et 4:1, dit seulement que les sorts étaient en or). À RELIRE PAR UN RAV.
(function (root) {
    'use strict';
    const G = root.Gl3d, M = G.Mesh, S = root.AliyaGameScene, { COL, MAT, lin } = S;
    const mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // Les coins des trois lieux : [x, sol, z].
    const ROOM = [3000, 100, 0], BATH = [3000, 100, 300], ROAD = [6000, 100, 0];

    // --- Le Cohen Gadol -------------------------------------------------------------------------------------------------------------------------------------
    const WHITE = lin('#f8f5ec'), BLUE = lin('#2b4bb0'), PURPLE = lin('#6d3a86'), RED = lin('#a3222b');
    const STONES = ['#a8202c', '#2f8f4a', '#d6432f', '#1f8f7a', '#2a4bb8', '#dfe6ea', '#c97a2a', '#8a8f94', '#7a3f9a', '#5fa7a0', '#2c2320', '#b7a24a'].map(lin);
    function gold(arms, reach) {
        const m = S.person({ reach: reach, robe: WHITE, head: 'turban', headColor: WHITE, beard: 0.5, hair: lin('#5a4a3c'), arms: arms, barefoot: true });
        const ring = (y0, y1, r0, r1, a0, a1, n) => m.sheet((u, v) => { const a = mix(a0, a1, u); const r = mix(r0, r1, v); return [Math.cos(a) * r, mix(y0, y1, v), Math.sin(a) * r * 0.76]; }, n || 24, 6);
        // Le manteau bleu, d'une pièce, et au bas les clochettes d'or et les grenades.
        m.style(BLUE, MAT.cloth);
        const rings = [[0.5, 0.5], [0.47, 1.0], [0.4, 1.5], [0.39, 1.9], [0.45, 2.33], [0.4, 2.6], [0.17, 2.74]];
        m.sheet((u, v) => { const a = u * Math.PI * 2, q = v * 6, k = Math.min(5, Math.floor(q)), f = q - k, y = mix(rings[k][1], rings[k + 1][1], f), r = mix(rings[k][0], rings[k + 1][0], f) * (1 + 0.05 * Math.sin(a * 7 + 1) * smooth(2, 0.5, y)); return [Math.cos(a) * r, y, Math.sin(a) * r * 0.76]; }, 26, 14);
        for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, x = Math.cos(a) * 0.51, z = Math.sin(a) * 0.51 * 0.76; if (k % 2) m.style(COL.gold, MAT.gold).lathe(x, z, [[0.045, 0.4], [0.035, 0.46], [0, 0.5]], 7); else m.style([RED, PURPLE, BLUE][k / 2 % 3], MAT.fruit).ball(x, 0.45, z, 0.042, 6); }
        // L'éphod, un tablier qui entoure le dos et les côtés, sa ceinture et ses deux bretelles.
        m.style(lin('#c99a3c'), MAT.cloth); ring(0.85, 1.72, 0.52, 0.42, -1.15, Math.PI + 1.15, 26);
        m.style(PURPLE, MAT.cloth); [1.02, 1.3].forEach(y => ring(y, y + 0.05, 0.512, 0.505, -1.15, Math.PI + 1.15)); m.style(RED, MAT.cloth); [0.92, 1.16, 1.44].forEach(y => ring(y, y + 0.045, 0.512, 0.505, -1.15, Math.PI + 1.15));
        m.style(COL.gold, MAT.gold).lathe(0, 0, [[0.42, 1.66], [0.435, 1.7], [0.435, 1.84], [0.42, 1.88]], 20, 1);
        [-1, 1].forEach(s => { m.style(lin('#c99a3c'), MAT.cloth).tube([[s * 0.27, 1.85, -0.33], [s * 0.29, 2.3, -0.35], [s * 0.27, 2.66, -0.12], [s * 0.26, 2.5, 0.27], [s * 0.24, 1.85, 0.32]], 0.05, 6); m.style(COL.gold, MAT.gold).box(s * 0.27 - 0.09, 2.64, -0.17, s * 0.27 + 0.09, 2.7, 0.01, 0.02); m.style(lin('#1d3f36'), MAT.fruit).box(s * 0.27 - 0.065, 2.69, -0.145, s * 0.27 + 0.065, 2.73, -0.015, 0.02); });
        // Le pectoral et ses douze pierres.
        m.style(COL.gold, MAT.gold).box(-0.2, 1.94, -0.42, 0.2, 2.36, -0.36, 0.02);
        STONES.forEach((c, k) => { const x = 0.125 - (k % 3) * 0.125, y = 2.295 - Math.floor(k / 3) * 0.1; m.style(c, MAT.fruit).box(x - 0.045, y - 0.035, -0.445, x + 0.045, y + 0.035, -0.41, 0.012); });
        // La plaque du front, et son fil bleu.
        m.style(BLUE, MAT.cloth).lathe(0, 0.01, [[0.29, 3.11], [0.296, 3.13], [0.29, 3.15]], 16); m.style(COL.gold, MAT.gold).sheet((u, v) => { const a = mix(-0.75, 0.75, u); return [Math.sin(a) * 0.3, 3.09 + v * 0.085, -Math.cos(a) * 0.3 + 0.01]; }, 10, 1);
        return m;
    }
    const white = (arms, reach) => S.person({ reach: reach, robe: WHITE, head: 'turban', headColor: WHITE, beard: 0.5, hair: lin('#5a4a3c'), arms: arms, belt: lin('#efe9da'), barefoot: true });
    const own = () => S.person({ robe: lin('#e9e0cc'), mantle: lin('#3a5a8c'), head: 'turban', headColor: lin('#f3eee2'), beard: 0.5, hair: lin('#5a4a3c'), arms: 'greet', belt: lin('#c79a3a') });

    // --- Le peuple debout, courbé, prosterné : la même forme, penchée en avant ------------------------------------------------------------------------------
    function lean(m, angle, hip) {
        const c = Math.cos(angle), s = Math.sin(angle);
        for (let k = 0; k < m.v.length; k += 14) {
            const y = m.v[k + 1] - hip; if (y > 0) { const z = m.v[k + 2]; m.v[k + 1] = hip + y * c + z * s; m.v[k + 2] = -y * s + z * c; const ny = m.v[k + 4], nz = m.v[k + 5]; m.v[k + 4] = ny * c + nz * s; m.v[k + 5] = -ny * s + nz * c; }
            m.v[k + 10] = 0;
        }
        return m;
    }
    // Étendu sur le sol, face contre terre : couché vers l'avant, et un peu aplati.
    function flat(m) { lean(m, 1.52, -0.01); for (let k = 0; k < m.v.length; k += 14) m.v[k + 1] = Math.max(0.01, m.v[k + 1] * 0.75 + 0.3); return m; }
    const FOLK = {
        kohenA: { robe: WHITE, head: 'turban', headColor: WHITE, beard: 0.4, belt: lin('#2f4f94'), barefoot: true }, kohenB: { robe: lin('#f3eee0'), head: 'turban', headColor: WHITE, beard: 0.3, belt: lin('#8a2c4c'), hair: lin('#8d857a'), barefoot: true },
        folkA: { robe: lin('#efe9da'), mantle: lin('#d9cfb6'), beard: 0.3, headColor: lin('#f3eee2') }, folkB: { robe: lin('#d8c9a4'), mantle: lin('#efe3c8'), beard: 0.45, headColor: lin('#efe3c8'), hair: lin('#b8b2a8') }, folkC: { robe: lin('#c8d2d6'), mantle: lin('#efe9da'), beard: 0.24, headColor: lin('#e4d6b4') }
    };
    const POSES = { stand: m => m, bend: m => lean(m, 0.9, 1.55), flat: flat };
    const sage = (hair, mantle) => S.person({ robe: lin('#efe9da'), mantle: lin(mantle), beard: 0.6, hair: lin(hair), arms: 'greet', headColor: lin('#efe9da') });

    // --- Les bêtes ----------------------------------------------------------------------------------------------------------------------------------------------
    // `o` : { wool, face, horns: 'curl' | 'back' | '', beard, size, ribbon: 'head' | 'neck' }.
    function sheep(o) {
        const m = new M(), z = o.size || 1, g = p => p.map(q => q * z), fleece = o.horns !== 'back';
        m.style(o.wool, fleece ? MAT.plaster : MAT.skin).tube([[0, 1.1, 0.95], [0, 1.18, 0.8], [0, 1.24, 0.3], [0, 1.22, -0.3], [0, 1.26, -0.65], [0, 1.3, -0.8]].map(g), t => z * (fleece ? 1 : 0.84) * [0.1, 0.36, 0.44, 0.43, 0.36, 0.16][Math.round(t * 5)], 14);
        if (fleece) for (let k = 0; k < 90; k++) { const a = k * 2.399, q = (k + 0.5) / 90, x = Math.cos(a) * 0.41, y = 1.24 + Math.sin(a) * 0.4; if (y < 0.86) continue; m.ball(x * z, y * z, mix(0.88, -0.66, q) * z, (0.13 + 0.04 * Math.sin(k * 5)) * z, 6); }
        m.style(fleece ? o.wool : o.wool.map(q => q * 0.95), fleece ? MAT.plaster : MAT.skin).tube([[0, 1.32, -0.6], [0, 1.58, -0.88], [0, 1.8, -1.02]].map(g), t => z * (0.27 - 0.09 * t), 10);
        m.style(o.face, MAT.skin).tube([[0, 1.95, -0.92], [0, 1.9, -1.08], [0, 1.74, -1.32], [0, 1.66, -1.46], [0, 1.65, -1.5]].map(g), t => z * [0.12, 0.185, 0.135, 0.1, 0.04][Math.round(t * 4)], 10);
        [-1, 1].forEach(s => m.tube([[s * 0.15, 1.95, -1.0], [s * 0.3, 1.9, -0.98], [s * 0.4, 1.82, -0.97]].map(g), t => z * 0.065 * Math.sin(0.5 + t * 2.4), 6));
        m.style([0.02, 0.015, 0.01], MAT.plain); [-1, 1].forEach(s => m.ball(s * 0.145 * z, 1.9 * z, -1.17 * z, 0.026 * z, 6)); m.ball(0, 1.69 * z, -1.5 * z, 0.035 * z, 6);
        if (o.horns === 'curl') { m.style(lin('#b79a6a'), MAT.wood); [-1, 1].forEach(s => { const p = []; for (let k = 0; k <= 16; k++) { const a = -1.2 + k * 0.33, r = 0.24 - k * 0.0095; p.push(g([s * (0.14 + k * 0.014), 1.88 + Math.cos(a) * r, -0.92 + Math.sin(a) * r])); } m.tube(p, t => z * 0.075 * (1 - t * 0.8), 8); }); }
        if (o.horns === 'back') { m.style(lin('#6f5c45'), MAT.wood); [-1, 1].forEach(s => m.tube([[s * 0.07, 2.0, -0.98], [s * 0.1, 2.25, -0.9], [s * 0.14, 2.42, -0.7], [s * 0.18, 2.46, -0.48]].map(g), t => z * 0.055 * (1 - t * 0.8), 8)); }
        if (o.beard) m.style(o.wool.map(q => q * 0.8), MAT.straw).tube([[0, 1.62, -1.32], [0, 1.45, -1.34], [0, 1.32, -1.3]].map(g), t => z * 0.06 * (1 - t * 0.8), 6);
        [[-1, -0.55, 1], [1, -0.55, -1], [-1, 0.62, -1], [1, 0.62, 1]].forEach(q => { m.style(o.face.map(k => k * 0.95), MAT.skin, q[2], 1.0 * z).tube([[q[0] * 0.22, 1.05, q[1]], [q[0] * 0.23, 0.6, q[1] + 0.03], [q[0] * 0.23, 0.08, q[1]]].map(g), t => z * (0.12 - 0.06 * t), 8); m.style([0.05, 0.035, 0.025], MAT.plain, q[2], 1.0 * z).lathe(q[0] * 0.23 * z, q[1] * z, [[0, 0], [0.07 * z, 0], [0.055 * z, 0.09 * z], [0, 0.09 * z]], 8); });
        m.style(o.wool, fleece ? MAT.plaster : MAT.skin, 0.3, 1.2 * z).tube([[0, 1.3, 0.92], [0, 1.2, 1.08], [0, fleece ? 0.95 : 1.35, 1.14]].map(g), z * 0.07, 6);
        if (o.ribbon === 'head') { m.style(lin('#c41e24'), MAT.cloth).tube([[-0.13, 2.08, -0.99], [0, 2.12, -1.04], [0.13, 2.08, -0.99]].map(g), z * 0.05, 7).tube([[0.02, 2.1, -1.05], [0.06, 1.98, -1.2], [0.1, 1.86, -1.24]].map(g), z * 0.035, 6).ball(0, 2.12 * z, -1.05 * z, 0.075 * z, 8); }
        if (o.ribbon === 'neck') { m.style(lin('#c41e24'), MAT.cloth); const p = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2; p.push(g([Math.cos(a) * 0.255, 1.55 + Math.sin(a) * 0.17, -0.85 - Math.sin(a) * 0.19])); } m.tube(p, z * 0.045, 7); }
        return m;
    }
    const GOAT = { wool: lin('#cdbda0'), face: lin('#bda98a'), horns: 'back', beard: true };

    // --- Les petits objets ---------------------------------------------------------------------------------------------------------------------------------------
    // L'urne de bois et ses deux sorts d'or (Yoma 3:9, 4:1), sur un trépied.
    function urn() { const m = new M(); m.style(COL.wood, MAT.wood); [0, 2.09, 4.19].forEach(a => m.rod([Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [Math.cos(a) * 0.2, 1.3, Math.sin(a) * 0.2], 0.05, 7)); m.lathe(0, 0, [[0, 1.25], [0.3, 1.25], [0.42, 1.4], [0.45, 1.75], [0.4, 1.95], [0.36, 1.95], [0.4, 1.72], [0.3, 1.42], [0, 1.4]], 22); m.style(COL.gold, MAT.gold).lathe(0, 0, [[0.445, 1.6], [0.462, 1.63], [0.462, 1.69], [0.45, 1.72]], 22).lathe(0, 0, [[0.355, 1.93], [0.38, 1.98], [0.42, 1.93]], 22); return m; }
    function lot() { const m = new M().style(COL.gold, MAT.gold); m.box(-0.12, 0, -0.025, 0.12, 0.17, 0.025, 0.02); m.style([0.2, 0.1, 0.03], MAT.plain); [0.05, 0.085, 0.12].forEach(y => m.box(-0.07, y, -0.03, 0.07, y + 0.012, 0.03)); return m; }
    function bowl() { const m = new M().style(COL.gold, MAT.gold).lathe(0, 0, [[0, 0], [0.05, 0.02], [0.17, 0.12], [0.22, 0.27], [0.235, 0.27], [0.19, 0.1], [0, -0.03]], 24); return m; }
    function stand() { const m = new M().style(COL.gold, MAT.gold).lathe(0, 0, [[0.4, 0], [0.4, 0.12], [0.16, 0.24], [0.12, 1.4], [0.3, 1.6], [0.34, 1.7], [0, 1.7]], 20); return m; }
    // Deux mains en coupe, vues de celui qui les tend ; l'encens monte dedans (`grains`, à agrandir).
    function hands() {
        const m = new M();
        [-1, 1].forEach(s => {
            m.style(COL.skin, MAT.skin).sheet((u, v) => { const a = mix(-0.2, 1.45, u), r = 0.34 * (0.35 + 0.65 * Math.sin(Math.PI * mix(0.24, 0.94, v))); return [s * (0.005 + Math.sin(a) * r), -Math.cos(a) * r * 0.8, mix(0.4, -0.42, v)]; }, 10, 12);
            m.sheet((u, v) => { const a = mix(-0.2, 1.5, u), r = 0.385 * (0.35 + 0.65 * Math.sin(Math.PI * mix(0.24, 0.94, v))); return [s * (0.005 + Math.sin(a) * r), -0.02 - Math.cos(a) * r * 0.86, mix(0.42, -0.43, v)]; }, 10, 12);
            [0, 1, 2, 3].forEach(k => m.tube([[s * (0.05 + k * 0.085), -0.2 + k * k * 0.012, -0.26], [s * (0.04 + k * 0.085), -0.16 + k * k * 0.013, -0.45], [s * (0.03 + k * 0.075), -0.04 + k * 0.02, -0.6 + k * 0.035]], t => 0.05 - 0.014 * t, 8));
            m.tube([[s * 0.35, -0.06, 0.14], [s * 0.34, 0.06, -0.08], [s * 0.24, 0.1, -0.24]], t => 0.055 - 0.014 * t, 8);
            m.tube([[s * 0.17, -0.12, 0.34], [s * 0.3, -0.3, 0.8], [s * 0.45, -0.55, 1.5]], 0.105, 10); m.style(WHITE, MAT.cloth).tube([[s * 0.29, -0.28, 0.74], [s * 0.36, -0.4, 1.05], [s * 0.5, -0.65, 1.7]], t => 0.15 + 0.06 * t, 12);
        });
        return m;
    }
    function grains() { const m = new M().style(lin('#7a4d2b'), MAT.plaster).ball(0, 0, 0, 0.27, 18, 0.62); for (let k = 0; k < 130; k++) { const a = k * 2.399, q = Math.sqrt((k + 0.5) / 130); m.style([lin('#8a5a34'), lin('#b98a4e'), lin('#5c3720'), lin('#c9a56a')][k % 4], MAT.fruit).ball(Math.cos(a) * 0.26 * q, 0.165 * Math.sqrt(1 - q * q * 0.94), Math.sin(a) * 0.26 * q, 0.022 + 0.006 * (k % 3), 5); } return m; }
    function scroll() { const m = new M(); [-1, 1].forEach(s => { m.style(COL.wood, MAT.wood).rod([s * 0.42, -0.1, 0], [s * 0.42, 1.1, 0], 0.035, 8); m.style(lin('#efe0bd'), MAT.plain).lathe(s * 0.42, 0, [[0, 0.1], [0.16, 0.1], [0.16, 0.9], [0, 0.9]], 18); }); m.box(-0.42, 0.1, -0.13, 0.42, 0.9, -0.12); m.style([0.03, 0.02, 0.015], MAT.plain); for (let c = 0; c < 2; c++) for (let k = 0; k < 13; k++) m.box(-0.36 + c * 0.38, 0.8 - k * 0.05, 0 - 0.119, -0.04 + c * 0.38 - (k * 0.37 % 1) * 0.05, 0.815 - k * 0.05, -0.116); return m; }
    function flag() { const m = new M().style(WHITE, MAT.cloth).sheet((u, v) => [u * 2.4, 0.2 + v * 1.4 + 0.12 * Math.sin(u * 5), 0.15 * Math.sin(u * 7)], 14, 6, () => [99, 0]); m.style(COL.wood, MAT.wood).rod([0, -1.2, 0], [0, 1.7, 0], 0.05, 6); return m; }

    // --- La salle : lit, table, rouleaux, lampe ; et, plus loin, l'étage d'Avtinas avec ses mortiers --------------------------------------------------------------
    function room() {
        const m = new M(), [x, y, z] = ROOM, W = 9, D = 7, H = 8;
        m.style(COL.marble, MAT.paving).box(x - W, y - 1, z - D, x + W, y, z + D);
        m.style(COL.plaster, MAT.plaster).box(x - W - 1, y, z + D, x + W + 1, y + H, z + D + 1).box(x - W - 1, y, z - D, x - W, y + H, z + D).box(x + W, y, z - D, x + W + 1, y + H, z + D);
        // Le mur du nord et sa fenêtre à arcs, d'où l'on voit le ciel.
        m.box(x - W, y, z - D - 1, x - 3, y + H, z - D).box(x + 3, y, z - D - 1, x + W, y + H, z - D).box(x - 3, y, z - D - 1, x + 3, y + 2.4, z - D).box(x - 3, y + 6, z - D - 1, x + 3, y + H, z - D);
        m.style(COL.marble, MAT.marble); [-3, 0, 3].forEach(d => m.lathe(x + d, z - D - 0.5, [[0.34, y + 2.4], [0.34, y + 2.65], [0.22, y + 2.8], [0.2, y + 5.6], [0.34, y + 5.8], [0.34, y + 6]], 12)); m.box(x - 3.4, y + 2.25, z - D - 1.2, x + 3.4, y + 2.45, z - D + 0.25, 0.03);
        m.style(COL.wood, MAT.wood); for (let k = -4; k <= 4; k++) m.box(x + k * 2.1 - 0.2, y + H - 0.55, z - D, x + k * 2.1 + 0.2, y + H, z + D); m.box(x - W, y + H, z - D, x + W, y + H + 0.3, z + D);
        // Une frise bleue et rouge, un tapis.
        m.style(BLUE, MAT.plain).box(x - W, y + 6.7, z - D - 0.02, x + W, y + 6.95, z - D + 0.04); m.style(RED, MAT.plain).box(x - W, y + 6.35, z - D - 0.02, x + W, y + 6.45, z - D + 0.04);
        m.style(lin('#7b3040'), MAT.cloth).box(x - 3.4, y, z - 3, x + 3.4, y + 0.05, z + 2.4); m.style(lin('#d3b06a'), MAT.cloth).box(x - 3.1, y + 0.05, z - 2.7, x + 3.1, y + 0.06, z - 2.5).box(x - 3.1, y + 0.05, z + 1.9, x + 3.1, y + 0.06, z + 2.1);
        // Le lit, à l'ouest ; la table et ses rouleaux, à l'est ; l'étagère.
        m.style(COL.wood, MAT.wood).box(x - 8.6, y + 0.5, z - 5.8, x - 5.4, y + 0.85, z + 0.6, 0.05); [[-8.4, -5.6], [-5.6, -5.6], [-8.4, 0.4], [-5.6, 0.4]].forEach(q => m.box(x + q[0] - 0.13, y, z + q[1] - 0.13, x + q[0] + 0.13, y + 0.9, z + q[1] + 0.13)); m.style(WHITE, MAT.cloth).box(x - 8.5, y + 0.85, z - 5.7, x - 5.5, y + 1.2, z + 0.5, 0.14); m.style(lin('#3a5a8c'), MAT.cloth).box(x - 8.55, y + 1.0, z - 3.4, x - 5.45, y + 1.27, z + 0.55, 0.12);
        m.style(COL.wood, MAT.wood).box(x + 4.4, y + 1.5, z - 5.4, x + 7.8, y + 1.7, z - 3.4, 0.04); [[4.6, -5.2], [7.6, -5.2], [4.6, -3.6], [7.6, -3.6]].forEach(q => m.box(x + q[0] - 0.1, y, z + q[1] - 0.1, x + q[0] + 0.1, y + 1.5, z + q[1] + 0.1));
        [0, 1, 2].forEach(k => { m.style(lin('#e6d3a6'), MAT.plaster).tube([[x + 5 + k * 0.1, y + 1.85 + (k === 2 ? 0.25 : 0), z - 4.9 + k * 0.35], [x + 6.3 + k * 0.1, y + 1.85 + (k === 2 ? 0.25 : 0), z - 4.75 + k * 0.35]], 0.14, 10); });
        m.style(COL.copper, MAT.copper).lathe(x + 7.2, z - 4.4, [[0, y + 1.7], [0.24, y + 1.72], [0.08, y + 1.85], [0.07, y + 2.5], [0.24, y + 2.6], [0.27, y + 2.72], [0, y + 2.66]], 14);
        return m;
    }
    function attic() {
        const m = new M(), [x, y] = ROOM, z = ROOM[2] + 60, W = 9, D = 7, H = 7;
        m.style(COL.wood, MAT.wood).box(x - W, y - 0.4, z - D, x + W, y, z + D);
        m.style(COL.pale, MAT.stone).box(x - W - 1, y, z - D - 1, x + W + 1, y + H, z - D).box(x - W - 1, y, z - D, x - W, y + H, z + D).box(x + W, y, z - D, x + W + 1, y + 2.6, z + D).box(x + W, y + 5.4, z - D, x + W + 1, y + H, z + D).box(x + W, y, z - D, x + W + 1, y + H, z - 3).box(x + W, y, z + 3, x + W + 1, y + H, z + D).box(x - W - 1, y, z + D, x + W + 1, y + H, z + D + 1);
        m.style(COL.wood, MAT.wood); for (let k = -4; k <= 4; k++) m.box(x + k * 2.1 - 0.2, y + H - 0.5, z - D, x + k * 2.1 + 0.2, y + H, z + D); m.box(x - W, y + H, z - D, x + W, y + H + 0.3, z + D);
        // Les étagères et leurs jarres d'aromates ; onze aromates composent l'encens (Keritot 6a).
        [1.7, 3.3, 4.9].forEach((h, r) => { m.style(COL.wood, MAT.wood).box(x - 8, y + h - 0.15, z - D, x + 8, y + h, z - D + 1.2); for (let k = 0; k < (r === 1 ? 11 : 9); k++) { const a = x - 7.2 + k * (14.4 / (r === 1 ? 10 : 8)), s = 0.8 + 0.25 * ((k * 0.618 + r * 0.3) % 1); m.style([lin('#a9603a'), lin('#c08a5a'), lin('#8a5a3c'), lin('#d8c3a0')][(k + r) % 4], MAT.plaster).lathe(a, z - D + 0.6, [[0, y + h], [0.2 * s, y + h], [0.36 * s, y + h + 0.4 * s], [0.3 * s, y + h + 0.8 * s], [0.17 * s, y + h + 0.95 * s], [0.22 * s, y + h + 1.05 * s], [0, y + h + 1.02 * s]], 12); } });
        // Le grand mortier, son pilon, un tas d'encens sur une table basse.
        m.style(COL.gold, MAT.gold).lathe(x + 3.4, z - 2.4, [[0, y], [0.6, y], [0.6, y + 0.15], [0.35, y + 0.4], [0.75, y + 1.1], [0.95, y + 1.8], [0.86, y + 1.8], [0.6, y + 1.1], [0, y + 0.8]], 22); m.style(COL.wood, MAT.wood).rod([x + 3.3, y + 1.1, z - 2.4], [x + 4.4, y + 3.2, z - 2.7], 0.12, 9); m.style(lin('#8a5a34'), MAT.plaster).ball(x + 3.4, y + 1.35, z - 2.4, 0.66, 16, 0.4);
        m.style(COL.marble, MAT.marble).box(x - 4.6, y, z - 3.2, x - 1.8, y + 1.4, z - 1.6, 0.06); m.style(lin('#8a5a34'), MAT.plaster).ball(x - 3.2, y + 1.42, z - 2.4, 0.55, 16, 0.5);
        return m;
    }

    // --- Le bain : une cour de marbre, son bassin, le drap de lin tendu ------------------------------------------------------------------------------------------------
    function bath() {
        const m = new M(), [x, y, z] = BATH, W = 13, D = 11, H = 9;
        m.style(COL.marble, MAT.paving).box(x - W, y - 1, z - D, x - 4, y, z + D).box(x + 4, y - 1, z - D, x + W, y, z + D).box(x - 4, y - 1, z - D, x + 4, y, z - 7).box(x - 4, y - 1, z + 0, x + 4, y, z + D);
        m.style(COL.marble, MAT.marble).box(x - W - 1.5, y, z - D - 1.5, x + W + 1.5, y + H, z - D).box(x - W - 1.5, y, z - D, x - W, y + H, z + D).box(x + W, y, z - D, x + W + 1.5, y + H, z + D);
        m.style(COL.gold, MAT.gold).box(x - W, y + H - 1.2, z - D, x + W, y + H - 0.8, z - D + 0.15);
        m.style(COL.marble, MAT.marble); [-10, -5, 5, 10].forEach(d => m.lathe(x + d, z - 9.4, [[0.8, y], [0.8, y + 0.4], [0.55, y + 0.8], [0.5, y + 6.8], [0.8, y + 7.4], [0.8, y + 7.8]], 16)); m.box(x - 11, y + 7.8, z - 10.4, x + 11, y + 8.8, z - 8.4);
        // Le bassin (z de -7 à 0), ses marches, l'eau.
        for (let k = 0; k < 4; k++) m.style(COL.pale, MAT.paving).box(x - 4, y - 5, z - 7 + k * 0.9 - 0, x + 4, y - 0.5 - k * 0.7, z - 7 + (k + 1) * 0.9); m.box(x - 4.4, y - 5, z - 7.4, x + 4.4, y - 4.4, z + 0.4); m.box(x - 4.4, y - 5, z - 7, x - 4, y - 0.02, z).box(x + 4, y - 5, z - 7, x + 4.4, y - 0.02, z).box(x - 4, y - 5, z, x + 4, y - 0.02, z + 0.4);
        m.style([0.03, 0.14, 0.17], MAT.water).sheet((u, v) => [x - 4 + 8 * v, y - 0.45, z - 7 * u], 8, 8);
        // Le bassin d'or pour l'ablution (Yoma 4:5) et le banc des habits.
        m.style(COL.gold, MAT.gold).lathe(x + 7.6, z + 3, [[0, y], [0.7, y], [0.7, y + 0.2], [0.2, y + 0.4], [0.18, y + 1.6], [0.7, y + 1.9], [0.8, y + 2.3], [0.72, y + 2.3], [0.5, y + 1.95], [0, y + 1.9]], 22); m.lathe(x + 7.6, z + 3, [[0, y + 2.2], [0.24, y + 2.2], [0.34, y + 2.6], [0.16, y + 3.0], [0.2, y + 3.2], [0, y + 3.18]], 16);
        m.style(COL.marble, MAT.marble).box(x - 9.6, y, z + 2, x - 6, y + 1.3, z + 3.8, 0.08);
        return m;
    }
    // Le drap : deux mâts et la toile, entre le bassin et nous.
    function sheet() {
        const m = new M(), [x, y, z] = BATH; m.style(COL.wood, MAT.wood); [-6.2, 6.2].forEach(d => m.rod([x + d, y, z + 1.4], [x + d, y + 6.2, z + 1.4], 0.12, 9)); m.rod([x - 6.4, y + 6, z + 1.4], [x + 6.4, y + 6, z + 1.4], 0.09, 8);
        m.style(WHITE, MAT.cloth).sheet((u, v) => [x - 6 + 12 * u, y + 0.3 + 5.7 * v, z + 1.4 + (0.24 * Math.sin(u * 26) + 0.12 * Math.sin(u * 61 + 1)) * (1.15 - 0.5 * v)], 90, 12, (u, v) => [v > 0.8 ? 0 : 99, 0]);
        return m;
    }
    const FOLDED = { gold: lin('#c99a3c'), white: WHITE, own: lin('#3a5a8c') };
    function folded(kind) { const m = new M(), x = BATH[0] - 7.8, y = BATH[1] + 1.3, z = BATH[2] + 2.9; m.style(kind === 'own' ? lin('#e9e0cc') : WHITE, MAT.cloth).box(x - 1, y, z - 0.55, x + 0.9, y + 0.3, z + 0.55, 0.1); m.style(kind === 'gold' ? BLUE : FOLDED[kind], MAT.cloth).box(x - 0.95, y + 0.28, z - 0.5, x + 0.85, y + 0.5, z + 0.5, 0.1); if (kind === 'gold') m.style(COL.gold, MAT.gold).box(x - 0.6, y + 0.48, z - 0.4, x + 0.5, y + 0.62, z + 0.4, 0.05); return m; }

    // --- La route du désert, ses cabanes, ses tours, la falaise ------------------------------------------------------------------------------------------------------------
    // Le Temple est derrière nous, au sud ; le désert, au nord (-z). La route serpente entre les collines.
    const lane = z => 16 * Math.sin(z * 0.021) + 6 * Math.sin(z * 0.053 + 1);
    function dune(x, z) { const d = Math.abs(x - lane(z)); return (9 * Math.sin(x * 0.026 + z * 0.017) + 5 * Math.sin(x * 0.06 - z * 0.045 + 2) + 2 * Math.sin(x * 0.13 + z * 0.09)) * smooth(6, 60, d) + 26 * smooth(50, 190, d) + z * -0.05 + 0.35 * Math.sin(x * 0.4) * Math.sin(z * 0.37) * smooth(4, 12, d); }
    // Écartées les unes des autres vues de Jérusalem, pour que chaque guetteur se touche du doigt.
    const TOWERS = [[30, -40], [-41, -92], [72, -150], [-42, -205], [56, -262], [0, -330]].map(p => { const x = p[0], z = p[1]; return [ROAD[0] + x, ROAD[1] + dune(x, z), ROAD[2] + z]; });
    const TOWER_H = 11;
    function road() {
        const m = new M(), [X, Y, Z] = ROAD;
        m.style([0.62, 0.45, 0.28], MAT.plaster).sheet((u, v) => { const z = mix(60, -520, u), x = mix(-230, 230, v); return [X + x, Y + dune(x, z), Z + z]; }, 150, 110);
        m.style([0.72, 0.58, 0.4], MAT.plaster).sheet((u, v) => { const z = mix(60, -420, u), x = lane(z) + mix(-3, 3, v); return [X + x, Y + dune(x, z) + 0.12, Z + z]; }, 160, 3);
        // Des buissons secs, des pierres.
        const at = k => { const z = 40 - (k * 0.618 % 1) * 420, x = lane(z) + (k % 2 ? 1 : -1) * (6 + (k * 0.382 % 1) * 70); return [x, dune(x, z), z]; };
        for (let k = 0; k < 130; k++) { const p = at(k), s = 0.4 + (k * 0.271 % 1); if (k % 3) m.style(lin('#a98a62'), MAT.plaster).ball(X + p[0], Y + p[1] + s * 0.2, Z + p[2], s, 7, 0.7); else { m.style(lin('#7c7a4c'), MAT.straw); for (let q = 0; q < 7; q++) { const a = q * 0.9; m.tube([[X + p[0], Y + p[1], Z + p[2]], [X + p[0] + Math.cos(a) * s * 0.5, Y + p[1] + s * 0.7, Z + p[2] + Math.sin(a) * s * 0.5], [X + p[0] + Math.cos(a) * s, Y + p[1] + s, Z + p[2] + Math.sin(a) * s]], 0.05, 4); } } }
        TOWERS.forEach(p => { m.style(COL.stone, MAT.stone).lathe(p[0], p[2], [[2.6, p[1] - 6], [2.5, p[1]], [2.05, p[1] + TOWER_H - 1], [2.6, p[1] + TOWER_H - 0.4], [2.6, p[1] + TOWER_H], [0, p[1] + TOWER_H]], 14); for (let k = 0; k < 9; k++) { const a = k * 0.698; m.box(p[0] + Math.cos(a) * 2.35 - 0.35, p[1] + TOWER_H, p[2] + Math.sin(a) * 2.35 - 0.35, p[0] + Math.cos(a) * 2.35 + 0.35, p[1] + TOWER_H + 0.8, p[2] + Math.sin(a) * 2.35 + 0.35, 0.05); } });
        // Trois des dix cabanes : quatre poteaux, des étoffes, un toit de branches.
        [[9, -24], [-9, -120], [9, -232]].forEach(p => { const x = lane(p[1]) + p[0], y = Y + dune(x, p[1]), z = Z + p[1], cx = X + x; m.style(COL.wood, MAT.wood); [[-3, -2.4], [3, -2.4], [-3, 2.4], [3, 2.4]].forEach(q => m.rod([cx + q[0], y - 0.6, z + q[1]], [cx + q[0], y + 4.6, z + q[1]], 0.13, 7)); m.style(lin('#d9c79c'), MAT.cloth).sheet((u, v) => [cx - 3 + 6 * u, y + 0.2 + 4 * v, z - 2.4 + 0.1 * Math.sin(u * 22)], 24, 5).sheet((u, v) => [cx + (p[0] > 0 ? 3 : -3) + 0.1 * Math.sin(u * 20), y + 0.2 + 4 * v, z - 2.4 + 4.8 * u], 20, 5); m.style(lin('#6f7f45'), MAT.straw); for (let k = 0; k < 26; k++) m.tube([[cx - 3.6 + k * 0.29, y + 4.65 + 0.1 * (k % 3), z - 3], [cx - 3.5 + k * 0.29, y + 4.85, z], [cx - 3.6 + k * 0.29, y + 4.6, z + 3.1]], 0.11, 5); m.style(lin('#a9603a'), MAT.plaster).lathe(cx - 1.2, z - 1, [[0, y], [0.3, y], [0.5, y + 0.6], [0.2, y + 1.1], [0.27, y + 1.2]], 12); m.style(COL.wood, MAT.wood).box(cx + 0.2, y + 0.75, z - 1.6, cx + 2, y + 0.9, z - 0.4); });
        // La falaise, au bout.
        m.style(lin('#b0855a'), MAT.rubble); for (let k = 0; k < 16; k++) { const x = -150 + k * 20, h = 50 + 24 * Math.sin(k * 1.7) + (Math.abs(k - 8) < 2 ? -26 : 14); m.box(X + x, Y - 40, Z - 470 - 14 * Math.sin(k * 2.3), X + x + 24, Y + h, Z - 420 - 12 * Math.sin(k * 2.3), 5); }
        return m;
    }

    // --- La lumière ---------------------------------------------------------------------------------------------------------------------------------------------------------
    const NIGHT = { sun: G.V.norm([-0.35, 0.62, 0.5]), sunC: [0.2, 0.26, 0.42], zen: [0.006, 0.01, 0.034], hor: [0.02, 0.028, 0.07], gnd: [0.012, 0.012, 0.018], exp: 1.5 };
    // En automne, le soleil passe au sud : la cour, entre ses hauts murs, est éclairée de la fin de la matinée à l'après-midi.
    const TIMES = { dusk: 1, dawn: 2, morning: 3, day: 3, after: 0 }, SUNS = { morning: [0.3, 0.74, 0.6], day: [0.02, 0.78, 0.62], after: [-0.5, 0.62, 0.6] };
    function light(time) { return time === 'night' ? NIGHT : Object.assign(S.light(TIMES[time]), SUNS[time] && { sun: G.V.norm(SUNS[time]) }); }

    const FORMS = {
        goldDown: () => gold('down'), goldHold: () => gold('hold'), whiteDown: () => white('down'), whiteHold: () => white('hold'), whiteBull: () => white('reach', 2.98), whiteGoat: () => white('reach', 2.02), own: own, sage1: () => sage('#c9c4ba', '#5a2f56'), sage2: () => sage('#e6e2da', '#2f4f5f'),
        bull: () => S.ox(true), ram: () => sheep({ wool: lin('#d9ccb0'), face: lin('#b9a588'), horns: 'curl' }), lamb: () => sheep({ wool: lin('#f1ebdc'), face: lin('#e3d6c0'), horns: '', size: 0.72 }),
        goat: () => sheep(GOAT), goatHead: () => sheep(Object.assign({ ribbon: 'head' }, GOAT)), goatNeck: () => sheep(Object.assign({ ribbon: 'neck' }, GOAT)),
        urn, lot, bowl, stand, hands, grains, scroll, flag, sheet, foldGold: () => folded('gold'), foldWhite: () => folded('white'), foldOwn: () => folded('own')
    };
    Object.keys(FOLK).forEach(id => Object.keys(POSES).forEach(p => { FORMS[id + '_' + p] = () => POSES[p](S.person(FOLK[id])); }));

    root.KippurGameScene = { FORMS, CHUNKS: { room, attic, bath, road }, ROOM, BATH, ROAD, TOWERS, TOWER_H, lane, dune, light };
}(self));
