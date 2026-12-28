// Le téfilin de la tête en 3D (outil Téfilines, onglet « Pose », rite séfarade) : la forme de la tête, la lanière et son nœud, le texte des étapes de deux guides :
// « wear » (mettre le téfilin) et « knot » (régler le nœud). Pur : testable sous `npm test`. Le dessin est dans js/tefilinHeadScene.js, l'écran dans js/app/tefilin-head.js.
//
// Repère, en centimètres : x vers la gauche de celui qui porte le téfilin, y vers le haut, z devant lui (le visage). De dos, sa droite est donc à droite de l'image.
//
// Sources de la pose : les textes de js/tefilinCore.js (étapes « head » et « back ») ; Choul'han Aroukh, Ora'h 'Haïm 27, 9-11 ; Yalkout Yossef, Ora'h 'Haïm 25 : § 83, les lanières
// pendent devant, jusqu'au nombril ou un peu plus haut ; Kaf Ha'Haïm 27, 42 : le nœud à la fin du crâne, en haut de la nuque, et la lanière bien serrée tout autour.
// Sources du réglage : affiche « tefilinPoster » d'aishdas.org (dalèt simple : dire « léchem kedouchat téfilin », tirer vers le bas la lanière du côté droit de la tête, reprendre le jeu
// par derrière vers le haut, puis tirer le bout qui pend) ; tefillin.org.il, « קשירת תפילין של ראש » (dalèt des Séfarades : desserrer un peu sans défaire, faire glisser la lanière droite ;
// le boîtier peut toujours être ramené au milieu) ; torahlive.com (la lanière entre, se replie et ressort en « N » ; pour agrandir, les mêmes gestes dans l'autre sens).
// Yalkout Yossef 25, 67 : mesurer et régler le nœud avant la bénédiction du bras ; le faire au moment de mettre le téfilin de la tête n'est pas une interruption.
// À RELIRE PAR UN RAV : le dessin du nœud est simplifié. La lanière droite suit le vrai trajet (elle seule bouge) ; celui de la gauche, à l'intérieur, est simplifié.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./tefilinArmCore.js'));
    else root.TefilinHeadCore = factory(root.TefilinArmCore);
}(typeof self !== 'undefined' ? self : this, function (A) {
    'use strict';
    var T = A.tools, add = T.add, sub = T.sub, dot = T.dot, cross = T.cross, unit = T.unit, blend = T.blend, bone = T.bone, make = T.make, clamp = A.clamp, smooth = A.smooth;
    var WIDTH = 1.1, THICK = A.THICK, BASE = A.BASE, BASE_H = A.BASE_H, SOCKET = 1.25, HOUSE = A.HOUSE, HOUSE_H = A.HOUSE_H;
    var HAIR = 0.45, LEN = 60;                       // l'épaisseur des cheveux, la longueur de chaque lanière sous le nœud
    function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    function lerp(a, b, k) { return a + (b - a) * k; }

    // --- La tête : des volumes fondus ensemble. Une fonction renvoie la distance (approchée) à la peau, négative dedans ---------------------------------------------------------------
    function egg(p, c, r) {
        var x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], a = x / r[0], b = y / r[1], d = z / r[2], k0 = Math.sqrt(a * a + b * b + d * d);
        a /= r[0]; b /= r[1]; d /= r[2];
        return k0 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / Math.sqrt(a * a + b * b + d * d);
    }
    var SKULL = [[0, 1.3, -0.7], [7.5, 8.9, 9.5]], NECK = make([0, -5.5, -2.6], [0, -19, -3.6], 5.3, 5.9);
    function cranium(p) { return egg(p, SKULL[0], SKULL[1]); }
    // Creuser : enlever b de a, en adoucissant le bord.
    function carve(a, b, k) { return -blend(-a, b, k); }
    var NOSE = [make([0, 0.4, 8.35], [0, -3.3, 10.15], 0.62, 0.86), make([0.85, -3.75, 9.15], [0.5, -3.7, 9.5], 0.62, 0.62)];
    var LIPS = [make([1.9, -6.75, 7.95], [0.35, -6.4, 9.0], 0.3, 0.52), make([1.8, -6.95, 7.9], [0, -7.45, 8.85], 0.3, 0.62)];
    var BROW = make([1.3, 1.05, 7.95], [4.6, 0.9, 6.1], 0.95, 0.8);
    function face(p) {
        var q = [Math.abs(p[0]), p[1], p[2]], d = cranium(p);
        d = blend(d, egg(p, [0, -4.2, 2.2], [5.75, 8.1, 6.7]), 2.2);                       // la mâchoire et le bas du visage
        d = blend(d, egg(p, [0, -10.2, 6.2], [2.5, 1.9, 2.3]), 2.4);                       // le menton
        d = blend(d, egg(q, [3.9, -2.9, 5.1], [2.3, 2.1, 2.5]), 2.2);                      // les pommettes
        d = blend(d, bone(q, BROW), 1.3);
        d = carve(d, egg(q, [3.05, -0.75, 9.4], [1.75, 1.05, 1.75]), 1.2);                 // le creux des yeux
        d = blend(d, egg(q, [3.05, -0.85, 6.55], [1.5, 1.2, 1.35]), 0.35);                 // les paupières, fermées
        d = blend(d, bone(q, NOSE[0]), 0.9); d = blend(d, bone(q, NOSE[1]), 0.45);
        d = blend(d, egg(p, [0, -6.6, 6.7], [2.9, 2.2, 2.0]), 1.4);
        d = blend(d, bone(q, LIPS[0]), 0.32); d = blend(d, bone(q, LIPS[1]), 0.32);
        return carve(d, bone(q, make([0, -6.92, 9.65], [2.2, -6.85, 8.45], 0.1, 0.06)), 0.22);
    }
    function ear(p) {
        var x = Math.abs(p[0]) - 7.35, y = p[1] + 1.6, z = p[2] + 0.9, c = Math.cos(0.42), s = Math.sin(0.42), u = c * x + s * z, v = -s * x + c * z;      // l'oreille s'écarte vers l'arrière
        var t = y * 0.16; v += t;
        var d = egg([u, y, v], [0.25, 0, -0.35], [0.62, 3.05, 1.75]);
        return carve(carve(d, egg([u, y, v], [0.92, 0.5, -0.15], [0.68, 2.05, 1.05]), 0.22), egg([u, y, v], [0.6, -0.1, 0.45], [0.55, 0.75, 0.5]), 0.25);
    }
    // La racine des cheveux, vue de côté (z, y) : le front, la tempe, le tour de l'oreille, la nuque. Positif dans les cheveux, en centimètres.
    var LINE = [[14, 5.75], [6.6, 5.7], [5.0, 4.2], [4.3, 1.6], [2.9, 0.4], [2.5, -2.6], [1.3, -2.8], [0.6, 1.0], [-1.6, 1.4], [-2.9, -1.2], [-3.5, -5.6], [-7.5, -7.4], [-16, -7.8]];
    var GRID = null, G0 = [-16, -20], GN = [150, 164], GH = 0.2;
    function lineAt(z, y) {
        var best = 1e9, sign = 1, line = GRID.line;
        for (var k = 0; k < line.length - 1; k++) {
            var a = line[k], b = line[k + 1], dz = b[0] - a[0], dy = b[1] - a[1], t = clamp(((z - a[0]) * dz + (y - a[1]) * dy) / (dz * dz + dy * dy), 0, 1);
            var d = Math.hypot(z - a[0] - dz * t, y - a[1] - dy * t);
            if (d < best) { best = d; sign = dz * (y - a[1]) - dy * (z - a[0]) < 0 ? 1 : -1; }
        }
        return best * sign;
    }
    function hairline(p) {
        if (!GRID) {
            GRID = { line: even(LINE.map(function (q) { return [q[0], q[1], 0]; }), 90), f: new Float32Array(GN[0] * GN[1]) };
            for (var m = 0; m < GN[1]; m++) for (var n = 0; n < GN[0]; n++) GRID.f[n + GN[0] * m] = lineAt(G0[0] + n * GH, G0[1] + m * GH);
        }
        var z = clamp((p[2] - G0[0]) / GH, 0, GN[0] - 1.001), y = clamp((p[1] - G0[1]) / GH, 0, GN[1] - 1.001), i = Math.floor(z), j = Math.floor(y), u = z - i, v = y - j, f = GRID.f, k = i + GN[0] * j;
        return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + GN[0]] * (1 - u) + f[k + GN[0] + 1] * u) * v;
    }
    function hairOf(p) { return HAIR * smooth(-0.15, 1.1, hairline(p)); }
    // Ce qui porte la lanière : le crâne, la nuque et les cheveux (les oreilles et le visage n'y touchent pas).
    function worn(p) { return blend(cranium(p), bone(p, NECK), 2.6) - hairOf(p); }
    function head(p) {
        var d = blend(face(p), bone(p, NECK), 2.0) - hairOf(p);
        return Math.abs(p[0]) > 5 ? blend(d, ear(p), 0.5) : d;
    }
    // Le buste, en chemise : les épaules, la poitrine et le dos, sans les bras, comme un mannequin de tailleur. Le col est à part : une bande fine, ouverte devant.
    var TRUNK = [make([0, -19.6, -3.4], [14.6, -23, -2.4], 4.2, 5.6), make([5.6, -27, 0.6], [5.4, -54, 1.0], 9, 8.6), make([0, -28, 0.6], [0, -56, 1.4], 8.6, 8.4)];
    function shirt(p) {
        var q = [Math.abs(p[0]), p[1], p[2]], d = blend(bone(q, TRUNK[1]), bone(q, TRUNK[2]), 3);
        d = blend(d, bone(q, TRUNK[0]), 6);
        return Math.max(d, -58 - p[1]);
    }
    // Un point du col : a, l'angle autour du cou (0 : devant) ; v, de 0 (le haut) à 1 (le bas) ; out, l'écart vers le dehors.
    function collarAt(a, v, out) {
        var front = Math.exp(-Math.pow(a / 0.42, 2)), r = 6.15 + 0.95 * v + 0.35 * front * v + (out || 0), z = r * Math.cos(a) - 3.5;
        return [r * Math.sin(a), -14.3 - 0.26 * (z + 3.5) - v * (3.1 + 2.3 * front), z];
    }
    function collar(p) {
        var a = Math.atan2(p[0], p[2] + 3.5); if (Math.abs(a) < 0.12) return 9;
        var top = collarAt(a, 0), low = collarAt(a, 1), v = clamp((top[1] - p[1]) / (top[1] - low[1]), 0, 1), q = collarAt(a, v);
        return Math.hypot(Math.hypot(p[0], p[2] + 3.5) - Math.hypot(q[0], q[2] + 3.5), p[1] - q[1]) - 0.2;
    }
    function around(p) { return Math.min(worn(p), shirt(p), collar(p)); }

    function slope(f, p) {
        var e = 0.05, o = [0, 0, 0];
        for (var i = 0; i < 3; i++) { var a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; o[i] = f(a) - f(b); }
        return unit(o);
    }
    function push(f, p, away) { for (var k = 0; k < 3; k++) { var d = f(p) - away; if (d >= -1e-3) break; p = add(p, slope(f, p), -d * 0.9); } return p; }
    // De l'intérieur vers le dehors : le premier point de la surface dans la direction d.
    function cast(f, o, d) { var t = 0; for (var k = 0; k < 40; k++) { var v = f(add(o, d, t)); if (v > -1e-3) break; t += Math.max(0.01, -v * 0.8); } return add(o, d, t); }

    // --- La peau, en petits cubes. Renvoie { points, normals, uv, quads } ; uv.x : la distance à la racine des cheveux ------------------------------------------------------------------
    function nets(f, lo, hi, H, tag) {
        var n = [0, 1, 2].map(function (i) { return Math.ceil((hi[i] - lo[i]) / H) + 1; }), nx = n[0], ny = n[1], nz = n[2], out = { points: [], normals: [], uv: [], quads: [] };
        var id = function (x, y, z) { return x + nx * (y + ny * z); }, F = new Float32Array(nx * ny * nz), cell = new Int32Array(nx * ny * nz).fill(-1), at = function (x, y, z) { return [lo[0] + x * H, lo[1] + y * H, lo[2] + z * H]; };
        var B = 4, x, y, z, k, i, j, l;
        // Loin de la surface, un seul calcul pour tout un bloc.
        for (z = 0; z < nz; z += B) for (y = 0; y < ny; y += B) for (x = 0; x < nx; x += B) {
            var m = f(at(x + 1.5, y + 1.5, z + 1.5)), far = Math.abs(m) > H * B * 1.9;
            for (l = z; l < Math.min(nz, z + B); l++) for (j = y; j < Math.min(ny, y + B); j++) for (i = x; i < Math.min(nx, x + B); i++) F[id(i, j, l)] = far ? m : f(at(i, j, l));
        }
        for (z = 0; z < nz - 1; z++) for (y = 0; y < ny - 1; y++) for (x = 0; x < nx - 1; x++) {
            var inside = 0, sum = [0, 0, 0], hits = 0;
            for (k = 0; k < 8; k++) if (F[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))] < 0) inside++;
            if (!inside || inside === 8) continue;
            for (k = 0; k < 8; k++) for (var ax = 0; ax < 3; ax++) {
                if (k >> ax & 1) continue;
                var c0 = [k & 1, k >> 1 & 1, k >> 2], c1 = c0.slice(); c1[ax] = 1;
                var f0 = F[id(x + c0[0], y + c0[1], z + c0[2])], f1 = F[id(x + c1[0], y + c1[1], z + c1[2])];
                if (f0 < 0 === f1 < 0) continue;
                c0[ax] = f0 / (f0 - f1); sum = add(sum, c0, 1); hits++;
            }
            var q = at(x + sum[0] / hits, y + sum[1] / hits, z + sum[2] / hits), g = slope(f, q);
            q = add(q, g, -clamp(f(q), -0.3 * H, 0.3 * H)); g = slope(f, q);
            cell[id(x, y, z)] = out.points.length;
            out.points.push(q); out.normals.push(g); out.uv.push(tag(q));
        }
        for (z = 1; z < nz - 1; z++) for (y = 1; y < ny - 1; y++) for (x = 1; x < nx - 1; x++) {
            var here = F[id(x, y, z)] < 0;
            [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (d, axis) {
                if (F[id(x + d[0], y + d[1], z + d[2])] < 0 === here) return;
                var u = [0, 0, 0], v = [0, 0, 0]; u[(axis + 1) % 3] = 1; v[(axis + 2) % 3] = 1;
                var ring = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (w) { return cell[id(x - u[0] * w[0] - v[0] * w[1], y - u[1] * w[0] - v[1] * w[1], z - u[2] * w[0] - v[2] * w[1])]; });
                if (ring.every(function (w) { return w >= 0; })) out.quads.push(ring);
            });
        }
        return out;
    }
    function headSkin() { return nets(head, [-9.6, -19, -11.4], [9.6, 11.4, 12.4], 0.3, function (p) { return [Math.min(hairline(p), Math.abs(p[0]) > 6 ? (ear(p) - 0.12) * 4 : 9), p[1]]; }); }
    function shirtSkin() { return nets(shirt, [-22.5, -60, -14], [22.5, -11, 13.5], 0.6, function (p) { return [p[0], p[1]]; }); }

    // --- Le boîtier : au-dessus de la racine des cheveux, au milieu ---------------------------------------------------------------------------------------------------------------------------------------
    // Son repère : l'origine sous le milieu de la base ; x vers la droite de celui qui le porte, y vers le dehors, z vers l'arrière (le passage de la lanière est derrière).
    var MIDDLE = [0, 1.3, -0.7], BOX_AT = 47 * Math.PI / 180;
    var BOX = (function () {
        var p = cast(worn, MIDDLE, [0, Math.sin(BOX_AT), Math.cos(BOX_AT)]), y = slope(worn, p); y = unit([0, y[1], y[2]]);
        var x = [-1, 0, 0], z = cross(x, y);
        return { at: add(p, y, -0.32), x: x, y: y, z: z };
    }());
    // Le chin en relief : [côté dans ce repère, nombre de branches] ; trois à sa droite, quatre à sa gauche.
    var SHIN = [[1, 3], [-1, 4]];
    function inBox(q) { return add(add(add(BOX.at, BOX.x, q[0]), BOX.y, q[1]), BOX.z, q[2]); }
    var FRONT = (function () {
        var lo = 0.2, hi = 1.2, at = function (a) { return cast(worn, MIDDLE, [0, Math.sin(a), Math.cos(a)]); };
        for (var k = 0; k < 24; k++) { var a = (lo + hi) / 2; if (hairline(at(a)) > 0) hi = a; else lo = a; }
        return at(lo);
    }());                                                                                    // la racine des cheveux, au milieu du front
    var RING = inBox([0, BASE_H * 0.42, BASE + SOCKET * 0.5]);                             // le milieu du passage de la lanière

    // --- Le nœud --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Son repère, vu de derrière la tête : X vers la droite, Y vers le haut, Z vers celui qui regarde ; la tête est du côté de Z négatif.
    // `low` et `up` : de combien (cm) ressortent la boucle du bas, devant, et celle du haut, derrière ; `loose` : le nœud desserré (0 à 1).
    // La lanière droite entre par le haut, descend sous la barre du dalèt, se replie vers le haut (boucle du bas), se replie vers le bas (boucle du haut) et ressort en pendant : un « N ».
    // La gauche fait la barre du dalèt, passe derrière, puis revient devant dans la boucle du bas et ressort à gauche.
    var LEG = 0.32, HEM = 0.95;
    function bend(list, x, y, z0, z1, down) {      // un repli dans l'épaisseur, de z0 à z1, vers le bas ou vers le haut
        var c = (z0 + z1) / 2, r = (z0 - z1) / 2;
        for (var k = 0; k <= 8; k++) { var a = Math.PI * k / 8; list.push([x, y - (down ? 1 : -1) * Math.abs(r) * Math.sin(a), c + r * Math.cos(a)]); }
    }
    function knotKeys(low, up, loose) {
        var g = 0.17 * (1 + 1.1 * loose), base = 3 * g - 0.45, R = [], L = [], k, a;
        // La droite.
        [[3.9, 2.5, -0.35], [2.7, 2.35, -0.25], [1.6, 2.1, -0.05], [0.8, 1.7, base * 0.6 + g * 0.6]].forEach(function (q) { R.push(q); });
        R.push([LEG, 1.15, base + g]); R.push([LEG, 0.5, base + g]);
        var rl = g + 0.34 * smooth(0, 1.4, low), ru = g / 2 + 0.34 * smooth(0, 1.4, up), y1 = -1.42 - low, y2 = 1.4 + up;
        for (k = 0; k <= 4; k++) { a = k / 4; R.push([LEG, lerp(0, y1, a), base + lerp(g, 2 * rl - g, smooth(0, 0.8, a))]); }
        bend(R, LEG, y1, base + 2 * rl - g, base - g, true);
        for (k = 1; k <= 7; k++) R.push([LEG, lerp(y1, y2, k / 8), base - g]);
        bend(R, LEG, y2, base - g, base - g - 2 * ru, false);
        for (k = 1; k <= 4; k++) { a = k / 5; R.push([LEG, lerp(y2, 0.5, a), base + lerp(-g - 2 * ru, -2 * g, smooth(0.1, 0.9, a))]); }
        [0.2, -0.6, -1.4, -2.1].forEach(function (y) { R.push([LEG, y, base - 2 * g]); }); R.push([LEG + 0.08, -3.0, base - 2 * g]); R.push([LEG + 0.18, -4.0, base - 2 * g]);
        // La gauche.
        [[-3.9, 2.0, -0.35], [-2.9, 1.55, -0.2], [-2.0, 1.0, 0.05 + base * 0.5], [-1.35, 0.68, base + 1.6 * g], [-0.7, 0.6, base + 2 * g], [0.1, 0.6, base + 2 * g], [HEM - 0.1, 0.6, base + 2 * g]].forEach(function (q) { L.push(q); });
        for (k = 0; k <= 8; k++) { a = Math.PI * k / 8; L.push([HEM + 2.5 * g * Math.sin(a), 0.6, base - 0.5 * g + 2.5 * g * Math.cos(a)]); }
        L.push([0.5, 0.6, base - 3 * g]); L.push([0, 0.6, base - 3 * g]);
        for (k = 0; k <= 8; k++) { a = Math.PI * k / 8; L.push([-0.5 - 0.6 * Math.sin(a), 0.6 * Math.cos(a), base - 3 * g]); }
        L.push([0, -0.6, base - 3 * g]); L.push([0.5, -0.6, base - 3 * g]);
        for (k = 0; k <= 8; k++) { a = Math.PI * k / 8; L.push([HEM + 1.5 * g * Math.sin(a), -0.6, base - 1.5 * g - 1.5 * g * Math.cos(a)]); }
        [[0.3, -0.6, base], [-0.5, -0.6, base], [-1.2, -0.62, base], [-1.75, -0.82, base * 0.8], [-2.12, -1.3, base * 0.5], [-2.25, -2.1, base - 2 * g], [-2.3, -3.0, base - 2 * g], [-2.32, -4.0, base - 2 * g]].forEach(function (q) { L.push(q); });
        return { R: R, L: L };
    }
    // Des points réguliers le long d'une courbe qui passe par `keys`.
    function even(keys, count) {
        var fine = [keys[0]], run = [0], n = keys.length, i, k;
        for (i = 0; i < n - 1; i++) {
            var p1 = keys[i], p2 = keys[i + 1], p0 = keys[i - 1] || p1, p3 = keys[i + 2] || p2, d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
            if (d < 1e-6) continue;
            // Des pentes qui tiennent compte des distances : pas de vague entre deux points proches et un point lointain.
            var m1 = slopeAt(p0, p1, p2), m2 = slopeAt(p1, p2, p3);
            for (k = 1; k <= 10; k++) {
                var u = k / 10, u2 = u * u, u3 = u2 * u, q = [0, 1, 2].map(function (c) { return p1[c] * (2 * u3 - 3 * u2 + 1) + m1[c] * d * (u3 - 2 * u2 + u) + p2[c] * (3 * u2 - 2 * u3) + m2[c] * d * (u3 - u2); }), l = fine[fine.length - 1];
                run.push(run[run.length - 1] + Math.hypot(q[0] - l[0], q[1] - l[1], q[2] - l[2])); fine.push(q);
            }
        }
        var out = [], total = run[run.length - 1]; i = 0;
        for (k = 0; k < count; k++) { var s = total * k / (count - 1); while (i < run.length - 2 && run[i + 1] < s) i++; out.push(mix(fine[i], fine[i + 1], clamp((s - run[i]) / Math.max(1e-9, run[i + 1] - run[i]), 0, 1))); }
        out.length_ = total;
        return out;
    }
    function slopeAt(a, b, c) {
        var u = sub(b, a), v = sub(c, b), lu = Math.hypot(u[0], u[1], u[2]), lv = Math.hypot(v[0], v[1], v[2]);
        if (lu < 1e-6) return unit(v); if (lv < 1e-6) return unit(u);
        return add([u[0] / lu * lv / (lu + lv), u[1] / lu * lv / (lu + lv), u[2] / lu * lv / (lu + lv)], v, lu / lv / (lu + lv));
    }
    // Les points du nœud, dans son repère : { q, n } ; n : le côté noir. Une lanière droite se plie autour de X, une gauche surtout autour de Y : sa largeur donne le côté noir.
    var KNOT_POINTS = 260;
    function knotLines(low, up, loose) {
        var K = knotKeys(low, up, loose), o = {};
        ['R', 'L'].forEach(function (side) {
            var P = even(K[side], KNOT_POINTS), n = P.length;
            var t = P.map(function (p, k) { return unit(sub(P[Math.min(n - 1, k + 1)], P[Math.max(0, k - 1)])); });
            // Une lanière se plie dans son épaisseur : pendant un repli, sa largeur garde sa direction. La droite se replie autour de X ; la gauche, autour de Y, et tourne à plat entre deux replis.
            var part = 0, right = side === 'R';
            o[side] = P.map(function (p, k) {
                var d = t[k];
                if (right) { if (!part && p[1] < 0.95) part = 1; }
                else if (part === 0 && p[0] > 0) part = 1;
                else if (part === 1 && p[0] < 0 && d[0] < 0) part = 2;
                else if (part === 2 && p[0] > 0 && d[0] > 0) part = 3;
                else if (part === 3 && p[0] < 0.3 && d[0] < 0) part = 4;
                var N = right ? part ? cross(d, [1, 0, 0]) : [0, 0, 1] : part === 1 ? cross(d, [0, 1, 0]) : part === 3 ? cross(d, [0, -1, 0]) : [0, 0, part === 2 ? -1 : 1];
                return { q: p, t: d, n: unit(add(N, d, -dot(N, d))) };
            });
        });
        return o;
    }
    // Où est le nœud quand il est à la hauteur y derrière la tête ; `lift` l'en éloigne.
    var FIT = -3.1, HIGH = 1.6, LOW = -8.6, START = 6.2;
    function knotFrame(y, lift) {
        var p = cast(worn, [0, y, -2], [0, 0, -1]), Z = slope(worn, p); Z = unit([0, clamp(Z[1], -0.45, 0.6), Z[2]]);
        var X = [-1, 0, 0];
        return { at: add(add(p, Z, 0.68 + (lift || 0)), [0, 1, 0], (lift || 0) * 0.3), X: X, Y: cross(Z, X), Z: Z };
    }
    function outOf(f, q) { return add(add(add(f.at, f.X, q[0]), f.Y, q[1]), f.Z, q[2]); }
    function turned(f, q) { return add(add(add([0, 0, 0], f.X, q[0]), f.Y, q[1]), f.Z, q[2]); }

    // --- Le tour de tête : du passage dans la base jusqu'au nœud, dans le plan qui les contient -----------------------------------------------------------------------------------------------------------
    var LOOP_POINTS = 130;
    function loop(side, frame, slack) {
        var s = side === 'R' ? -1 : 1, first = knotKeys(0, 0, 0)[side][0], end = outOf(frame, first), K = [], k;
        K.push(RING); K.push(add(RING, BOX.x, -s * 1.2)); K.push(add(add(RING, BOX.x, -s * (BASE - 0.1)), BOX.y, -0.12));
        var back = add(add(frame.at, frame.Y, first[1] - 0.6), frame.Z, -0.6), O = mix(RING, back, 0.5), e = unit(sub(RING, back)), a;
        for (k = 0; k <= 22; k++) {
            a = lerp(0.42, Math.PI - 0.5, k / 22);
            var d = [s * Math.sin(a), e[1] * Math.cos(a), e[2] * Math.cos(a)], p = cast(worn, O, d);
            K.push(add(p, d, THICK / 2 + 0.05 + (slack || 0) * Math.sin(a) * Math.sin(a)));
        }
        K.push(mix(K[K.length - 1], end, 0.55)); K.push(end);
        var P = even(K, LOOP_POINTS), n = P.length;
        for (var pass = 0; pass < 14; pass++) P = P.map(function (q, i) {
            if (i < 9 || i > n - 3) return q;
            return push(worn, mix(q, mix(P[i - 1], P[i + 1], 0.5), 0.6), THICK / 2 + 0.05);
        });
        var N = P.map(function (q, i) {
            var g = slope(worn, q), u = i / (n - 1);
            return unit(mix(mix(BOX.y, g, smooth(0.07, 0.2, u)), frame.Z, smooth(0.86, 1, u)));
        });
        for (pass = 0; pass < 4; pass++) N = N.map(function (v, i) { return unit(add(add(v, N[Math.max(0, i - 1)], 1), N[Math.min(n - 1, i + 1)], 1)); });
        return P.map(function (p, i) { return { p: p, n: N[i] }; });
    }
    // Les deux lanières sous le nœud, sur LEN centimètres. `way` : « back » (elles pendent dans le dos), « front » (ramenées devant), « free » (le téfilin n'est pas sur la tête).
    var TAIL_POINTS = 170;
    function tail(side, frame, way) {
        var s = side === 'R' ? -1 : 1, keys = knotKeys(0, 0, 0)[side], from = outOf(frame, keys[keys.length - 1]), out = [from], step = LEN / (TAIL_POINTS - 1), k, P, N;
        if (way === 'front') {
            P = even([from, [s * 3.6, -11.6, -9.0], [s * 6.0, -14.8, -7.2], [s * 7.7, -16.6, -2.6], [s * 8.0, -18.4, 2.4], [s * 7.5, -24, 8.6], [s * 6.9, -34, 10.6], [s * 6.5, -48, 10.4], [s * 6.4, -62, 10.2]].map(function (p, i) { return i ? push(around, p, 0.16) : p; }), 220);
            for (var pass = 0; pass < 30; pass++) P = P.map(function (q, i) { return i < 2 || i > 217 ? q : push(around, mix(q, mix(P[i - 1], P[i + 1], 0.5), 0.6), THICK / 2 + 0.06); });
            // Coupée à la bonne longueur.
            var run = 0, last = P[0]; k = 1; out = [from];
            for (var i = 1; i < P.length && out.length < TAIL_POINTS; i++) { var d = Math.hypot(P[i][0] - last[0], P[i][1] - last[1], P[i][2] - last[2]); while (run + d >= step && out.length < TAIL_POINTS) { var u = (step - run) / d; last = mix(last, P[i], u); out.push(last); d = Math.hypot(P[i][0] - last[0], P[i][1] - last[1], P[i][2] - last[2]); run = 0; } run += d; last = P[i]; }
            while (out.length < TAIL_POINTS) out.push(add(out[out.length - 1], [0, -1, 0], step));
        } else for (k = 1; k < TAIL_POINTS; k++) { var q = add(out[k - 1], [s * 0.03 * smooth(4, 14, k * step), -1, 0], step); if (way === 'back') { q = push(around, q, THICK / 2 + 0.06); var v = sub(q, out[k - 1]); q = add(out[k - 1], unit(v), step); } out.push(q); }
        N = out.map(function (p, i) { return way === 'free' ? frame.Z : unit(mix(frame.Z, slope(around, p), smooth(0, 26, i) * (way === 'back' ? 0.6 : 1))); });
        for (pass = 0; pass < 8; pass++) N = N.map(function (v2, i) { return i ? unit(add(add(v2, N[i - 1], 1), N[Math.min(N.length - 1, i + 1)], 1)) : v2; });
        return out.map(function (p, i) { return { p: p, n: N[i] }; });
    }

    // Une lanière entière : le tour de tête, le nœud, le bout qui pend. Chaque point : { p, n, t, w, end }.
    var POINTS = LOOP_POINTS + KNOT_POINTS + TAIL_POINTS - 2;
    function whole(loopPart, knotPart, frame, tailPart, onHead) {
        var P = loopPart.map(function (q) { return q.p; }), N = loopPart.map(function (q) { return q.n; }), n;
        knotPart.forEach(function (q, k) { if (k) { P.push(outOf(frame, q.q)); N.push(turned(frame, q.n)); } });
        var twist = N[N.length - 1];
        tailPart.forEach(function (q, k) { if (k) { P.push(q.p); N.push(unit(mix(twist, q.n, smooth(0, 14, k)))); } });
        n = P.length;
        // Le raccord avec le tour de tête : une seule courbe, sans pli.
        var i0 = LOOP_POINTS - 24, i1 = LOOP_POINTS + 34, A0 = P[i0], B0 = P[i1], far = Math.hypot(B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]), ta = unit(sub(P[i0], P[i0 - 2])), tb = unit(sub(P[i1 + 2], P[i1]));
        var arc = even([A0, add(A0, ta, far * 0.18), add(B0, tb, -far * 0.18), B0], i1 - i0 + 1), n0 = N[i0], n1 = N[i1];
        for (var j = i0 + 1; j < i1; j++) { var u = (j - i0) / (i1 - i0); P[j] = onHead ? push(worn, arc[j - i0], THICK / 2 + 0.05) : arc[j - i0]; N[j] = unit(mix(n0, n1, smooth(0, 1, u))); }
        return P.map(function (p, k) {
            var t = unit(sub(P[Math.min(n - 1, k + 1)], P[Math.max(0, k - 1)])), v = unit(add(N[k], t, -dot(N[k], t)));
            return { p: p, n: v, t: t, w: cross(v, t), end: 0 };
        });
    }
    // Le téfilin posé sur la tête, le nœud à la hauteur y ; `lift` : la boucle encore lâche.
    function worn3(y, lift, way) {
        var f = knotFrame(y, lift), K = knotLines(0, 0, 0), o = { frame: f };
        ['R', 'L'].forEach(function (side) { o[side] = whole(loop(side, f, (lift || 0) * 0.55), K[side], f, tail(side, f, way || 'back'), true); });
        return o;
    }
    function between(a, b, k) {
        return a.map(function (q, i) { var r = b[i], t = unit(mix(q.t, r.t, k)), n = unit(mix(q.n, r.n, k)); n = unit(add(n, t, -dot(n, t))); return { p: mix(q.p, r.p, k), n: n, t: t, w: cross(n, t), end: 0 }; });
    }
    // Les lanières passent du dos à la poitrine, une de chaque côté : elles s'écartent des épaules, puis se posent.
    function forward(back, front, side, k) {
        var s = side === 'R' ? -1 : 1, from = LOOP_POINTS + KNOT_POINTS - 1;
        if (k >= 1) return front;
        return between(back, front, 0).map(function (q, i) {
            if (i < from) return q;
            var u = (i - from) / TAIL_POINTS, e = smooth(0, 1, clamp(k * 1.35 - u * 0.35, 0, 1)), arc = Math.sin(e * Math.PI) * smooth(0, 0.3, u), r = front[i];
            var p = add(mix(q.p, r.p, e), [s * 13, 6, 0], arc);
            p = push(around, p, THICK / 2 + 0.06);
            return { p: p, n: unit(mix(q.n, add(r.n, [s, 0, 0], arc * 1.5), e)), end: 0 };
        }).map(function (q, i, all) {
            if (i < from) return q;
            var t = unit(sub(all[Math.min(all.length - 1, i + 1)].p, all[i - 1].p)), n = unit(add(q.n, t, -dot(q.n, t)));
            return { p: q.p, n: n, t: t, w: cross(n, t), end: 0 };
        });
    }

    // --- Le réglage : le téfilin seul, vu du côté du nœud -----------------------------------------------------------------------------------------------------------------------------------------------------------
    var PULL = 1.6, GAP = 0.6;                       // de combien ressort une boucle ; l'écart du tour de tête, de chaque côté, avant le réglage (cm)
    // Où en est chaque chose au moment k de l'étape. `dir` : 'big' (le tour est trop grand) ou 'small' (trop petit).
    function tuning(dir, id, k) {
        var e = smooth(0, 1, k), big = dir === 'big', s = big ? 1 : -1, o = { low: 0, up: 0, loose: 1, R: GAP * s, L: GAP * s, box: 0 };
        if (id === 'say') o.loose = 0;
        if (id === 'loosen') o.loose = e;
        if (id === 'one') { if (big) { o.low = PULL * e; o.R = lerp(GAP, -GAP, e); } else o.up = PULL * e; }
        if (id === 'two') { o.low = PULL * (big ? 1 - e : e); o.up = PULL - o.low; if (big) o.R = -GAP; }
        if (id === 'three') { if (big) { o.up = PULL * (1 - e); o.R = -GAP; } else { o.low = PULL * (1 - e); o.R = lerp(-GAP, GAP, e); } }
        if (id === 'tight' || id === 'center') { o.R = -GAP * s; o.loose = id === 'tight' ? 1 - e : 0; o.box = -s; }
        if (id === 'one' && big) o.box = 0 - e; if (id === 'two' && big || id === 'three' && big) o.box = -1; if (id === 'three' && !big) o.box = e;
        if (id === 'center') { o.R = lerp(-GAP * s, 0, e); o.L = lerp(GAP * s, 0, e); o.box = -s * (1 - e); }
        return o;
    }
    var free = null;
    // Les deux lanières du téfilin seul. o.box : le boîtier décalé (en centimètres, vers la gauche de celui qui le porte).
    function alone(o) {
        if (!free) { var f = knotFrame(FIT, 0); free = { frame: f }; ['R', 'L'].forEach(function (side) { free[side] = { loop: loop(side, f, 0), tail: tail(side, f, 'free') }; }); }
        var K = knotLines(o.low, o.up, o.loose), out = { frame: free.frame };
        ['R', 'L'].forEach(function (side) {
            var part = free[side].loop.map(function (q, i) { var u = i / (LOOP_POINTS - 1), b = Math.sin(Math.PI * clamp((u - 0.06) / 0.94, 0, 1)); return { p: add(add(q.p, q.n, o[side] * b * b), [1, 0, 0], o.box * (1 - smooth(0, 0.45, u))), n: q.n }; });
            var last = outOf(free.frame, K[side][K[side].length - 1].q), move = sub(last, free[side].tail[0].p);
            out[side] = whole(part, K[side], free.frame, free[side].tail.map(function (q) { return { p: add(q.p, move, 1), n: q.n }; }));
        });
        return out;
    }

    // --- Les étapes (rite séfarade) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    var WEAR = [
        { id: 'place', title: 'Posez le boîtier', text: 'Debout, sans parler depuis le téfilin du bras. Posez le boîtier au-dessus de la racine des cheveux, dans l\'axe du nez. Rien entre lui et la tête : la kippa reste derrière.' },
        { id: 'line', title: 'Regardez la racine des cheveux', text: 'Toute la base reste au-dessus de cette ligne, jamais sur le front. Si vos cheveux ont reculé, prenez leur racine d\'origine.' },
        { id: 'back', title: 'Descendez le nœud derrière la tête', text: 'Le nœud, en forme de dalèt (ד), va à la base du crâne : sur l\'os, juste au-dessus du creux de la nuque, bien au milieu.' },
        { id: 'fit', title: 'La lanière serre la tête', text: 'Elle tient sans glisser, la face noire dehors. Pas de nouvelle bénédiction : celle du bras valait pour les deux.' },
        { id: 'front', title: 'Ramenez les deux lanières devant', text: 'Une de chaque côté, par-dessus les épaules, la face noire dehors. Elles descendent à peu près jusqu\'au nombril.' },
        { id: 'end', title: 'Vérifiez', text: 'Le boîtier au milieu, au-dessus de la racine des cheveux. Le nœud à la base du crâne. Reprenez maintenant la lanière du bras, pour les trois tours du majeur.' }
    ];
    var FIRST = {
        big: { id: 'size', title: 'Le tour de tête est-il juste ?', text: 'Trop grand : le nœud descend sur le cou, ou la lanière glisse. Il faut rétrécir la boucle.' },
        small: { id: 'size', title: 'Le tour de tête est-il juste ?', text: 'Trop petit : le nœud reste trop haut, ou le boîtier est tiré en arrière. Il faut agrandir la boucle.' }
    };
    var SAY = { id: 'say', title: 'Dites votre intention', text: '« Pour la sainteté des téfilines ». Faites ce réglage au calme, avant la bénédiction du bras. Si vous le découvrez en mettant le téfilin de la tête, vous pouvez le régler à ce moment-là.' };
    var LOOSEN = { id: 'loosen', title: 'Desserrez le nœud, sans le défaire', text: 'Poussez un peu les lanières vers le nœud pour lui donner du jeu. Repérez celle qui vient du côté droit de la tête, ici en bleu : elle seule va bouger.' };
    var MOVES = {
        big: [
            { id: 'one', title: 'Tirez la lanière droite vers le bas', text: 'Tirez-la dans le nœud, depuis le côté de la tête. Une boucle sort en bas, et le tour de tête rétrécit. Un ou deux centimètres suffisent.' },
            { id: 'two', title: 'Reprenez cette boucle par derrière', text: 'Tirez la même lanière vers le haut, derrière le nœud. La boucle du bas se ferme, une autre se forme en haut.' },
            { id: 'three', title: 'Tirez le bout qui pend', text: 'La boucle du haut se ferme à son tour. Le bout droit s\'est allongé d\'autant.' }
        ],
        small: [
            { id: 'one', title: 'Remontez un peu du bout qui pend', text: 'Poussez le bout droit vers le haut, derrière le nœud. Une boucle se forme en haut. Un ou deux centimètres suffisent.' },
            { id: 'two', title: 'Ramenez cette boucle vers le bas', text: 'Tirez la même lanière vers le bas, devant, sous la barre du dalèt. La boucle du haut se ferme, une autre sort en bas.' },
            { id: 'three', title: 'Tirez du côté de la tête', text: 'La boucle du bas se ferme, et le tour de tête s\'agrandit. Le bout droit s\'est raccourci d\'autant.' }
        ]
    };
    var LAST = [
        { id: 'tight', title: 'Resserrez le nœud', text: 'Tirez les lanières de chaque côté, l\'une après l\'autre. Le dalèt (ד) redevient net, la face noire dehors, sans pli.' },
        { id: 'center', title: 'Recentrez le boîtier', text: 'Un seul côté a bougé : faites glisser le boîtier sur la lanière, jusqu\'à ce que les deux côtés soient égaux.' },
        { id: 'try', title: 'Essayez-le', text: 'Le nœud arrive à la base du crâne et la lanière serre. Sinon, recommencez. Au moindre doute, montrez votre nœud à un sofer ou à votre rabbin.' }
    ];
    function knotSteps(dir) { return [FIRST[dir], SAY, LOOSEN].concat(MOVES[dir], LAST); }

    return { WIDTH: WIDTH, THICK: THICK, BASE: BASE, BASE_H: BASE_H, SOCKET: SOCKET, HOUSE: HOUSE, HOUSE_H: HOUSE_H, HAIR: HAIR, FIT: FIT, HIGH: HIGH, LOW: LOW, START: START, PULL: PULL, POINTS: POINTS, LOOP_POINTS: LOOP_POINTS, KNOT_POINTS: KNOT_POINTS, TAIL_POINTS: TAIL_POINTS, BOX: BOX, SHIN: SHIN, FRONT: FRONT, RING: RING,
        WEAR: WEAR, KNOT_BIG: knotSteps('big'), KNOT_SMALL: knotSteps('small'), INTENTION: { he: 'לְשֵׁם קְדֻשַּׁת תְּפִלִּין', tr: 'Léchem kedouchat téfilin' },
        clamp: clamp, smooth: smooth, worn: worn, head: head, shirt: shirt, around: around, hairline: hairline, slope: slope, cast: cast, collarAt: collarAt, headSkin: headSkin, shirtSkin: shirtSkin, collar: collar, nets: nets, inBox: inBox, knotKeys: knotKeys, knotLines: knotLines, knotFrame: knotFrame, outOf: outOf, turned: turned,
        loop: loop, pose: worn3, between: between, forward: forward, tuning: tuning, alone: alone };
}));
