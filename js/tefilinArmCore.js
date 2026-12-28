// Le téfilin du bras en 3D (outil Téfilines, onglet « Pose », rite séfarade) : la forme du bras gauche et de la main, le chemin de la lanière et le texte des étapes.
// Pur : testable sous `npm test`. Le dessin est dans js/tefilinArmScene.js, l'écran dans js/app/tefilin-arm.js.
//
// Repère, en centimètres, vu par celui qui met les téfilines, le bras gauche devant lui, paume vers le haut : x vers la droite (le côté du corps), y vers le haut,
// z vers soi (l'épaule). Le long du bras, s va de la manche (0) au pli du coude (ELBOW), au poignet (WRIST), puis à la main. Autour du bras, l'angle a, en degrés :
// 0 du côté du corps, 90 dessus, 180 vers l'extérieur, 270 dessous. La lanière avance donc avec a croissant : dessus, elle s'éloigne du corps (« vers l'extérieur »).
//
// Sources : les textes de js/tefilinCore.js (étapes « arm », « bless-arm », « wrap ») ; sept tours complets, sans compter les demi-tours (sheilot.com, d'après l'usage séfarade) ;
// la lanière séfarade s'éloigne du corps (myjewishlearning.com, « How to Put on Tefillin »). Yalkout Yossef, Ora'h 'Haïm 25 : § 77, enroulement vers l'extérieur, sept tours
// complets sans compter le premier passage ; § 78, certains passent la lanière sur la base pour serrer le nœud contre le boîtier (dessiné ici), d'autres descendent tout de suite sous le
// coude ; § 79, après le téfilin de la tête, un tour sur la phalange du milieu du majeur, puis deux sur celle d'en bas, puis entre le majeur et l'index, sur le dos de la main et autour de
// la paume (d'autres ne passent qu'une fois entre les doigts). Un tour au milieu et deux en bas : aussi Kaf Ha'Haïm 27, 34, d'après le Ari ; l'ordre inverse : Michna Beroura 27, 30.
// Le trajet complet (le nœud, le coude, la main) suit les photos du bras de Ruben et les planches « séder hana'hat téfilin » du siddour Ich Matslia'h (28 décembre 2026) : sept tours « sans compter
// le premier demi-tour » ; trois tours sur le majeur, un sur la phalange du milieu et deux sur celle d'en bas. À RELIRE PAR UN RAV : le trajet dans la main varie selon les familles.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TefilinArmCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var RAD = Math.PI / 180;
    var ELBOW = 17, WRIST = 42, END = 56;           // le pli du coude, le poignet, la fin de la ligne du milieu (dans les doigts)
    var WIDTH = 1.4, THICK = 0.14;                  // la lanière
    var BOX = 10.4, TILT = 66;                      // le milieu du boîtier le long du bras, et son angle : un peu tourné vers le corps
    var BASE = 2.1, BASE_H = 0.75, HOUSE = 1.5, HOUSE_H = 3;      // la base (demi-côté), son épaisseur, le boîtier (demi-côté, hauteur)
    // Du côté de l'épaule, la base continue : d'abord une place plate où la lanière repasse contre le cube, puis la ma'abarta, plus haute, que la boucle traverse. [début, fin], depuis le milieu du cube.
    var NECK = [3.05, 4.45], NECK_H = 1.0;
    var RING = BOX - (NECK[0] + NECK[1]) / 2, CROSS = BOX - (HOUSE + 0.06 + WIDTH / 2);
    var KNOT = -96, TURNS = 7, FINGER_TURNS = 3, FIRST = ELBOW + 3, PITCH = 2.6;
    var STEP = 4;                                   // un point de la lanière tous les 4 degrés

    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    // Une courbe douce par des points [t, valeur], sans dépasser les valeurs voisines.
    function curve(keys) {
        var n = keys.length, m = keys.map(function (k, i) {
            if (!i || i === n - 1) return 0;
            var d0 = (k[1] - keys[i - 1][1]) / (k[0] - keys[i - 1][0]), d1 = (keys[i + 1][1] - k[1]) / (keys[i + 1][0] - k[0]);
            return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1);
        });
        m[0] = (keys[1][1] - keys[0][1]) / (keys[1][0] - keys[0][0]); m[n - 1] = (keys[n - 1][1] - keys[n - 2][1]) / (keys[n - 1][0] - keys[n - 2][0]);
        return function (t) {
            if (t <= keys[0][0]) return keys[0][1];
            if (t >= keys[n - 1][0]) return keys[n - 1][1];
            var i = 0; while (t > keys[i + 1][0]) i++;
            var h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
            return keys[i][1] * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + keys[i + 1][1] * (3 * u2 - 2 * u3) + m[i + 1] * h * (u3 - u2);
        };
    }

    // --- La ligne du milieu du bras : l'épaule un peu plus haute que le coude, l'avant-bras qui remonte -----------------------------------------------------------
    var FROM = -60, DS = 0.25, LINE = [];
    function heading(s) { var k = smooth(ELBOW - 5, ELBOW + 5, s), a = -0.2 + 0.62 * k, g = -0.13 * k; return [Math.sin(g) * Math.cos(a), Math.sin(a), -Math.cos(g) * Math.cos(a)]; }
    (function () { var p = [0, 0, 0]; for (var s = FROM; s <= END + 10; s += DS) { LINE.push(p); p = add(p, heading(s + DS / 2), DS); } }());
    (function () { var o = LINE[Math.round((ELBOW - FROM) / DS)]; LINE = LINE.map(function (p) { return sub(p, o); }); }());      // le pli du coude est au milieu du monde
    // Le repère du bras à la distance s : le milieu, vers le corps (x), vers le haut (n), vers la main (t).
    function frame(s) {
        var q = clamp((s - FROM) / DS, 0, LINE.length - 1.001), i = Math.floor(q), a = LINE[i], t = heading(s), x = unit(cross(t, [0, 1, 0]));
        return { at: add(a, sub(LINE[i + 1], a), q - i), x: x, n: cross(x, t), t: t };
    }
    // Un point autour du bras : à la distance s, à l'angle a (degrés), à r du milieu.
    function place(s, a, r) { var f = frame(s), c = Math.cos(a * RAD) * r, h = Math.sin(a * RAD) * r; return [f.at[0] + f.x[0] * c + f.n[0] * h, f.at[1] + f.x[1] * c + f.n[1] * h, f.at[2] + f.x[2] * c + f.n[2] * h]; }

    // --- Le bras : quatre demi-largeurs à chaque distance (vers le corps, vers l'extérieur, dessus, dessous) ------------------------------------------------------------------
    var INNER = curve([[-14, 5.2], [0, 4.9], [9, 4.6], [14, 4.35], [17, 4.5], [20.5, 4.55], [25, 4.3], [31, 3.6], [37, 2.95], [42, 2.8], [46, 3.1]]);
    var OUTER = curve([[-14, 5.2], [0, 4.9], [9, 4.6], [14, 4.4], [17, 4.65], [21, 4.85], [25, 4.55], [31, 3.7], [37, 3.0], [42, 2.85], [46, 3.1]]);
    var OVER = curve([[-14, 5.2], [0, 5.0], [6, 5.45], [10, 5.5], [14, 4.6], [17, 3.85], [20, 4.05], [25, 3.9], [31, 3.1], [37, 2.25], [42, 1.85], [46, 1.8]]);
    var BELOW = curve([[-14, 5.4], [0, 5.2], [9, 4.8], [14, 4.4], [17, 4.65], [20, 4.2], [25, 3.9], [31, 3.2], [37, 2.45], [42, 2.0], [46, 1.7]]);
    function armRadius(s, a) {
        var c = Math.cos(a * RAD), h = Math.sin(a * RAD), w = c > 0 ? INNER(s) : OUTER(s), v = h > 0 ? OVER(s) : BELOW(s);
        return 1 / Math.sqrt(c * c / (w * w) + h * h / (v * v));
    }

    // --- La main : des os arrondis fondus ensemble, dans le repère du poignet (x vers le corps, y vers la paume, d vers les doigts) ----------------------------------------
    var HAND = frame(WRIST);
    function toHand(p) { var q = sub(p, HAND.at); return [dot(q, HAND.x), dot(q, HAND.n), dot(q, HAND.t)]; }
    function fromHand(q) { return add(add(add(HAND.at, HAND.x, q[0]), HAND.n, q[1]), HAND.t, q[2]); }
    function blend(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
    // La distance à un os : de A (rayon r0) à B (rayon r1).
    function bone(p, b) {
        var x = p[0] - b[0], y = p[1] - b[1], z = p[2] - b[2], t = clamp((x * b[8] + y * b[9] + z * b[10]) * b[11], 0, 1);
        x -= b[8] * t; y -= b[9] * t; z -= b[10] * t;
        return Math.sqrt(x * x + y * y + z * z) - b[6] - (b[7] - b[6]) * t;
    }
    function make(A, B, r0, r1) { var d = sub(B, A); return [A[0], A[1], A[2], B[0], B[1], B[2], r0, r1, d[0], d[1], d[2], 1 / dot(d, d)]; }
    var PALM = [
        make([-1.3, -0.1, 0], [-2.95, -0.2, 9.1], 1.25, 1.0), make([-0.45, -0.15, 0], [-0.95, -0.3, 9.5], 1.3, 1.02),
        make([0.45, -0.15, 0], [1.05, -0.25, 9.1], 1.3, 1.0), make([1.3, -0.1, 0], [2.95, -0.05, 8.2], 1.25, 0.92),
        make([-1.7, 0.35, 1.4], [-3.5, 0.55, 4.9], 1.35, 1.25), make([1.9, 0.3, 1.4], [2.95, 0.2, 5.8], 1.2, 1.05)
    ];
    var THUMB = [make([-3.5, 0.5, 4.8], [-5.7, 1.0, 7.3], 1.2, 0.98), make([-5.7, 1.0, 7.3], [-7.2, 1.7, 9.6], 0.96, 0.74)];
    // Chaque doigt : d'où il part, la longueur de ses trois phalanges, son écart vers le côté, sa grosseur et sa courbure (doigts détendus).
    var FINGERS = [[-2.95, -0.2, 9.1, [4.3, 2.6, 2.0], -0.3, 1, 0.9], [-0.95, -0.3, 9.5, [4.8, 3.0, 2.1], -0.02, 1.02, 1], [1.05, -0.25, 9.1, [4.4, 2.8, 2.1], 0.2, 0.97, 1.12], [2.95, -0.05, 8.2, [3.4, 2.1, 1.9], 0.4, 0.84, 1.25]].map(function (f) {
        var p = [f[0], f[1], f[2]], bend = 0, r = [0.98, 0.88, 0.8, 0.66];
        return [0.24, 0.42, 0.26].map(function (turn, k) {
            bend += turn * f[6];
            var q = add(p, [Math.sin(f[4]) * Math.cos(bend), Math.sin(bend), Math.cos(f[4]) * Math.cos(bend)], f[3][k]), b = make(p, q, r[k] * f[5], r[k + 1] * f[5]);
            p = q; return b;
        });
    });
    // La distance (approchée) à la peau, près du poignet et dans la main. `strapOnly` : sans le pouce ni les doigts, que la lanière contourne.
    function handField(q, strapOnly) {
        var s = WRIST + q[2], v = 9, i, k;
        if (q[2] < 3.5) { var f = armRadius(Math.min(s, WRIST + 1), Math.atan2(q[1], q[0]) / RAD); v = Math.hypot(q[0], q[1]) - f; v += 2.4 * smooth(-0.3, 3.2, q[2]); }      // le poignet s'efface peu à peu dans la paume
        var palm = 9;
        for (i = 0; i < PALM.length; i++) palm = blend(palm, bone(q, PALM[i]), 0.9);
        v = blend(v, palm, 1.4 * smooth(-4, 0, q[2]) + 1e-3);
        if (strapOnly || q[2] < 2) return v;
        var th = blend(bone(q, THUMB[0]), bone(q, THUMB[1]), 0.35);
        v = blend(v, th, 1.1);
        var fingers = 9;
        for (i = 0; i < 4; i++) { var d = 9; for (k = 0; k < 3; k++) d = blend(d, bone(q, FINGERS[i][k]), 0.18); fingers = Math.min(fingers, d); }
        return blend(v, fingers, 0.7);
    }
    // Du milieu à la peau, à la distance s et à l'angle a.
    var JOIN = WRIST - 5;
    function radius(s, a) {
        if (s <= JOIN) return armRadius(s, a);
        var c = Math.cos(a * RAD), h = Math.sin(a * RAD), r = 7, d;
        for (var k = 0; k < 40; k++) { d = handField([c * r, h * r, s - WRIST], true); if (Math.abs(d) < 0.002) break; r = Math.max(0.3, r - d * 0.8); }
        return r;
    }
    // La distance à la peau d'un point quelconque du bras ou de la paume (négative dedans), pour les essais.
    function skinGap(p, s) { var f = frame(s), q = sub(p, f.at), z = dot(q, f.t); f = frame(s + z); q = sub(p, f.at); var x = dot(q, f.x), y = dot(q, f.n); return Math.hypot(x, y) - radius(s + z, Math.atan2(y, x) / RAD); }

    // --- La peau : le bras tourné autour de sa ligne, la main par petits cubes ------------------------------------------------------------------------------------------------------------
    // Renvoie { points, normals, uv, quads } ; uv : [s, angle] pour le bras, [s, x] pour la main.
    function armSkin() {
        var out = { points: [], normals: [], uv: [], quads: [] }, ss = [], n = 72, i, k;
        for (var s = -14; s <= WRIST - 0.5; s += 0.5) ss.push(s);
        var at = function (q, a) { return place(q, a, radius(q, a)); };
        ss.forEach(function (q) {
            for (k = 0; k <= n; k++) {
                var a = k / n * 360, d1 = sub(at(q, a + 1), at(q, a - 1)), d2 = sub(at(q + 0.1, a), at(q - 0.1, a));
                out.points.push(at(q, a)); out.normals.push(unit(cross(d2, d1))); out.uv.push([q, a]);
            }
        });
        for (i = 0; i < ss.length - 1; i++) for (k = 0; k < n; k++) { var o = i * (n + 1) + k; out.quads.push([o, o + 1, o + n + 2, o + n + 1]); }
        return out;
    }
    function handSkin() {
        var H = 0.3, lo = [-9.4, -2.7, -1.2], size = [56, 42, 70], out = { points: [], normals: [], uv: [], quads: [] };
        var nx = size[0], ny = size[1], nz = size[2], id = function (x, y, z) { return x + nx * (y + ny * z); }, F = new Float32Array(nx * ny * nz), cell = new Int32Array(nx * ny * nz).fill(-1), x, y, z, k;
        for (z = 0; z < nz; z++) for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) F[id(x, y, z)] = handField([lo[0] + x * H, lo[1] + y * H, lo[2] + z * H]);
        var slope = function (q) { var e = 0.05; return unit([0, 1, 2].map(function (i) { var a = q.slice(), b = q.slice(); a[i] += e; b[i] -= e; return handField(a) - handField(b); })); };
        for (z = 0; z < nz - 1; z++) for (y = 0; y < ny - 1; y++) for (x = 0; x < nx - 1; x++) {
            var sum = [0, 0, 0], hits = 0, inside = 0;
            for (k = 0; k < 8; k++) if (F[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))] < 0) inside++;
            if (!inside || inside === 8) continue;
            for (k = 0; k < 8; k++) for (var ax = 0; ax < 3; ax++) {
                if (k >> ax & 1) continue;
                var c0 = [k & 1, k >> 1 & 1, k >> 2], c1 = c0.slice(); c1[ax] = 1;
                var f0 = F[id(x + c0[0], y + c0[1], z + c0[2])], f1 = F[id(x + c1[0], y + c1[1], z + c1[2])];
                if (f0 < 0 === f1 < 0) continue;
                var t = f0 / (f0 - f1); c0[ax] = t; sum = add(sum, c0, 1); hits++;
            }
            var q = [lo[0] + (x + sum[0] / hits) * H, lo[1] + (y + sum[1] / hits) * H, lo[2] + (z + sum[2] / hits) * H], g = slope(q);
            q = add(q, g, -clamp(handField(q), -0.1, 0.1)); g = slope(q);
            cell[id(x, y, z)] = out.points.length;
            out.points.push(fromHand(q)); out.uv.push([WRIST + q[2], q[0]]);
            out.normals.push(unit(add(add(add([0, 0, 0], HAND.x, g[0]), HAND.n, g[1]), HAND.t, g[2])));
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

    // Les plis des doigts : [le milieu de la jointure, la direction du doigt], dans le monde.
    function joints() {
        var out = [], way = function (b) { return unit(add(add(add([0, 0, 0], HAND.x, b[8]), HAND.n, b[9]), HAND.t, b[10])); };
        var put = function (b, along, before) { var d = unit([b[8], b[9], b[10]]); out.push([fromHand(add([b[0], b[1], b[2]], d, along)), unit(add(way(b), before ? way(before) : way(b), 1))]); };
        FINGERS.forEach(function (f, i) { put(f[0], i === 3 ? 1.15 : 1.3); put(f[1], 0, f[0]); put(f[2], 0, f[1]); });
        put(THUMB[1], 0, THUMB[0]);
        return out;
    }
    // Les ongles : une petite plaque bombée au bout de chaque doigt, du côté du dos. Même forme de réponse que armSkin.
    function nails() {
        var out = { points: [], normals: [], uv: [], quads: [] }, n = 10;
        FINGERS.map(function (f) { return f[2]; }).concat([THUMB[1]]).forEach(function (b, i) {
            var d = unit([b[8], b[9], b[10]]), l = Math.sqrt(1 / b[11]), first = out.points.length, thumb = i === 4;
            var y = thumb ? unit([-0.5, -1, 0]) : [0, -1, 0]; y = unit(add(y, d, -dot(y, d)));
            var x = cross(d, y), size = b[7], at = function (u, v) {      // u : d'un bord à l'autre, v : de la racine au bout, de -1 à 1
                var a = u * 0.86 * Math.sqrt(1 - 0.28 * Math.pow(Math.abs(v), 6)) * (1 - 0.1 * v * v), q = add(add(add([b[0], b[1], b[2]], d, l - size * 0.08 + v * size * 0.86 - 0.16 * size * u * u * (v > 0 ? v : -v * 0.8)), y, Math.cos(a) * size), x, Math.sin(a) * size);
                for (var k = 0; k < 4; k++) q = add(q, slopeOf(handField, q), 0.035 - 0.03 * Math.pow(Math.max(Math.abs(u), v < 0 ? -v : 0), 4) - handField(q));
                return q;
            };
            for (var a = 0; a <= n; a++) for (var c = 0; c <= n; c++) {
                var q = at(a / n * 2 - 1, c / n * 2 - 1), g = slopeOf(handField, q);
                out.points.push(fromHand(q)); out.normals.push(unit(add(add(add([0, 0, 0], HAND.x, g[0]), HAND.n, g[1]), HAND.t, g[2]))); out.uv.push([a / n * 2 - 1, c / n * 2 - 1]);
            }
            for (a = 0; a < n; a++) for (c = 0; c < n; c++) { var o = first + a * (n + 1) + c; out.quads.push([o, o + 1, o + n + 2, o + n + 1]); }
        });
        return out;
    }

    // --- Le boîtier ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Son repère quand il est à `off` centimètres de sa place (vers la main) : l'origine sous le milieu de la base, x vers le corps, y vers le haut, z vers l'épaule.
    function boxFrame(off) {
        var s = BOX + (off || 0), f = frame(s), c = Math.cos(TILT * RAD), h = Math.sin(TILT * RAD), r = radius(s, TILT) - 0.3;
        var y = add([f.n[0] * h, f.n[1] * h, f.n[2] * h], f.x, c), x = add([f.x[0] * h, f.x[1] * h, f.x[2] * h], f.n, -c);
        return { at: add(f.at, y, r), x: x, y: y, z: [-f.t[0], -f.t[1], -f.t[2]], r: r };
    }

    // Le nœud en yod, dans le repère du boîtier : posé sur le rebord de la base, contre le cube, du côté du corps (x positif). [coin bas, coin haut]. Il ne quitte pas le boîtier.
    // Choul'han Aroukh, Ora'h 'Haïm 27, 2 : le yod du côté du cœur, et veiller à ce qu'il ne s'écarte pas du téfilin ; Michna Beroura 27, 9 à 11 : à côté du boîtier et non dessous,
    // serré contre le bayit, quitte à entailler le dessus de la titoura. La plupart des décisionnaires demandent qu'il touche le cube (la ketsitsa) ; quelques-uns se contentent de la base.
    var YOD = [[HOUSE - 0.04, BASE_H - 0.12, -0.6], [HOUSE + 1.0, BASE_H + 0.82, 0.8]];

    // --- Le chemin de la lanière : une seule ligne, du nœud à la paume -----------------------------------------------------------------------------------------------------------------------------------
    // Les angles : la boucle, qui part de sous le bras et traverse la ma'abarta (KNOT → OPEN), puis sur la base, contre le cube, et sous le bras (→ 720), en travers du pli du coude (→ 1080), les sept tours
    // (→ 3600), et le reste autour de la paume, entre le pouce et l'index.
    var OPEN = 384, BODY = 720, COUNT = 1080, LAST = COUNT + 360 * TURNS, STOP = LAST + 360 * 3;
    var HANG = 540;                                 // au début, la lanière pend de là, vers l'extérieur
    var S_AT = curve([[KNOT, RING], [OPEN - 60, RING], [OPEN + 24, CROSS], [OPEN + 160, CROSS + 0.05], [BODY - 60, BOX + BASE + 0.4], [BODY + 20, BOX + BASE + 1.15], [BODY + 105, ELBOW - 1.1], [COUNT - 90, ELBOW + 1.7], [COUNT, FIRST]]);
    var S_HAND = curve([[LAST, FIRST + PITCH * TURNS], [LAST + 60, WRIST + 0.6], [LAST + 190, WRIST + 6.9], [LAST + 260, WRIST + 7], [STOP, WRIST + 6.75]]);
    function along(a) { return a <= COUNT ? S_AT(a) : a <= LAST ? FIRST + PITCH * (a - COUNT) / 360 : S_HAND(a); }
    var ANGLES = []; for (var q0 = KNOT; q0 <= STOP + 1e-6; q0 += STEP) ANGLES.push(q0);
    var COUNT_POINTS = ANGLES.length;
    function indexOf(a) { return (a - KNOT) / STEP; }
    // Le plus près du bras que la lanière puisse passer au point i : la peau, la base du boîtier qu'elle traverse ou recouvre, et ce qui est déjà enroulé.
    function floor(a, s, off, base) {
        var r = Math.max(radius(s, a), radius(s - WIDTH * 0.45, a) - 0.05, radius(s + WIDTH * 0.45, a) - 0.05) + THICK / 2 + 0.03, d = a - TILT;
        d = d - 360 * Math.round(d / 360);
        if (a < OPEN + 200 && Math.abs(d) < 60) {
            var top = base.r + (a < OPEN ? BASE_H * 0.5 : BASE_H + THICK / 2 + 0.02), h = top / Math.cos(d * RAD);
            if (Math.abs(top * Math.tan(d * RAD)) <= BASE - 0.2) r = Math.max(r, h);
        }
        return r;
    }
    // La lanière tendue : entre deux appuis, elle file tout droit au lieu de suivre les creux.
    function taut(low) {
        var r = low.slice(), n = r.length, c = 2 * Math.cos(STEP * RAD), pass, i, worst;
        for (pass = 0; pass < 400; pass++) {
            worst = 0;
            for (i = 1; i < n - 1; i++) { var chord = c / (1 / r[i - 1] + 1 / r[i + 1]) , v = Math.max(low[i], chord * 0.99999); if (v - r[i] > worst) worst = v - r[i]; r[i] = Math.max(r[i], v); }
            if (worst < 1e-4) break;
        }
        return r;
    }
    // Les points de la lanière de l'angle `from` à l'angle `to` : { p, n (face noire), w (largeur) }. `off` : le boîtier n'est pas encore à sa place ; `slack` : la boucle est encore lâche (cm).
    function lay(from, to, off, slack) {
        off = off || 0; slack = slack || 0;
        var i0 = Math.round(indexOf(from)), i1 = Math.round(indexOf(to)), base = boxFrame(off), s = [], low = [], i;
        for (i = i0; i <= i1; i++) {
            var a = ANGLES[i], q = along(a), over = 0;
            if (a < COUNT) q += off * (1 - smooth(BODY - 60, COUNT, a));
            s.push(q);
            // Par-dessus un tour déjà fait au même endroit : une épaisseur de plus par tour.
            for (var j = i - 360 / STEP; j >= i0; j -= 360 / STEP) if (Math.abs(s[j - i0] - q) < WIDTH * 1.02) over++;
            var hang = slack * (1 - Math.sin(a * RAD)) / 2;
            low.push(floor(a, q, off, base) + over * THICK * 1.15 + hang);
        }
        var r = taut(low), P = r.map(function (v, k) { return place(s[k], ANGLES[i0 + k], v); });
        var N = P.map(function (p, k) {
            var a = ANGLES[i0 + k], q = s[k], t = sub(P[Math.min(P.length - 1, k + 1)], P[Math.max(0, k - 1)]), e = 0.35;
            var up = sub(place(q - e, a, radius(q - e, a)), place(q + e, a, radius(q + e, a))), d = a - TILT;
            d = Math.abs(d - 360 * Math.round(d / 360));
            if (a < OPEN + 200) { var k2 = 1 - smooth(35, 70, d); up = add(up, sub(add([0, 0, 0], base.z, 2 * e), up), k2); }      // à plat sur la base
            return unit(cross(t, up));
        });
        var soft = N.map(function (n, k) { var o = [0, 0, 0]; var m = Math.round(3 + 6 * smooth(LAST - 20, LAST + 40, ANGLES[i0 + k]) * (1 - smooth(LAST + 95, LAST + 125, ANGLES[i0 + k]))); for (var j = Math.max(0, k - m); j <= Math.min(N.length - 1, k + m); j++) o = add(o, N[j], 1); return unit(o); });
        return P.map(function (p, k) {
            var t = unit(sub(P[Math.min(P.length - 1, k + 1)], P[Math.max(0, k - 1)])), n = soft[k];
            n = unit(add(n, t, -dot(n, t)));
            return { p: p, n: n, t: t, w: cross(n, t), s: s[k], a: ANGLES[i0 + k] };
        });
    }
    // --- Le majeur et la main ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Le majeur seul, et ce qui le porte : la lanière passe entre les doigts voisins.
    var MIDDLE = FINGERS[1], BONES = [4.8, 3.0, 2.1];
    function hold(q) { var d = 9; for (var k = 0; k < 3; k++) d = blend(d, bone(q, MIDDLE[k]), 0.18); return blend(handField(q, true), d, 0.7); }
    function slopeOf(field, q) { var e = 0.04; return unit([0, 1, 2].map(function (i) { var a = q.slice(), b = q.slice(); a[i] += e; b[i] -= e; return field(a) - field(b); })); }
    function knuckle(t) { var k = 0; while (k < 2 && t > BONES[k]) { t -= BONES[k]; k++; } var b = MIDDLE[k]; return add([b[0], b[1], b[2]], [b[8], b[9], b[10]], t / BONES[k]); }
    // Un point autour du majeur, à t centimètres de sa base ; mêmes angles qu'autour du bras (90 : du côté de la paume, 180 : vers l'index).
    function aroundFinger(t, a, r) {
        var d = unit(sub(knuckle(t + 0.6), knuckle(t - 0.6))), x = unit(add([1, 0, 0], d, -d[0])), y = cross(d, x);
        return add(add(knuckle(t), x, Math.cos(a * RAD) * r), y, Math.sin(a * RAD) * r);
    }
    function aroundPalm(d, a) { return [Math.cos(a * RAD) * radius(WRIST + d, a), Math.sin(a * RAD) * radius(WRIST + d, a), d]; }
    // La suite de la lanière après le septième tour, d'après les photos du bras de Ruben et le schéma du siddour Ich Matslia'h (« séder hana'hat téfilin », étape 4), 28 décembre 2026 :
    // par le poignet, côté pouce, et le dos de la main ; entre le majeur et l'annulaire ; un tour sur la phalange du milieu, deux sur celle d'en bas ; retour entre l'index et le majeur, à côté
    // du premier brin, jusqu'au poignet côté pouce ; sous le poignet ; puis en travers du dos de la main, par-dessus les deux brins, et le reste autour de la paume.
    // `path` : la lanière du bras (jusqu'à LAST). Renvoie { path, marks } ; marks : les rangs des points où commence et finit chaque geste.
    var UP = curve([[325, 0.4], [345, 1.6], [362, 3.4], [388, 5.3], [450, 6.0], [630, 5.95], [720, 5.4], [810, 4.35], [990, 3.85], [1080, 3.3], [1170, 2.6], [1350, 2.2], [1440, 1.75], [1530, 1.15], [1610, 0.7]]);
    var FINGER = 325, OUT = 1610;                    // les angles autour du majeur : l'arrivée du côté de l'annulaire, la sortie du côté de l'index
    function hand(path) {
        var raw = [], from = indexOf(LAST), a, i, k, SPACE = 0.24;
        var put = function (q, mark) { raw.push({ q: q, mark: mark }); };
        put(toHand(path[from].p), 'last');
        // Le premier brin : sous le poignet, le côté du pouce, puis le dos de la main.
        [[25, -3.5], [55, -3.1], [90, -2.6], [125, -2.0], [155, -1.4], [180, -0.7], [202, 0.2], [218, 1.3], [230, 2.6]].forEach(function (q) { put(aroundPalm(q[1], q[0])); });
        put([-1.55, -1.6, 4.4]); put([-0.8, -1.7, 6.4]); put([-0.2, -1.6, 8.2]);
        // Le majeur.
        for (a = FINGER; a <= OUT; a += a < 390 ? 12 : 16) { put(aroundFinger(UP(a), a, 0.98), a === FINGER ? 'finger' : 'top' + Math.round((a - 270) / 360)); if (Math.abs(a - 270 - 360 * Math.round((a - 270) / 360)) > 8 || a < 400) raw[raw.length - 1].mark = a === FINGER ? 'finger' : ''; }
        put(aroundFinger(0.15, 590, 1.1), 'out');
        // Le deuxième brin : à côté du premier, vers le pouce.
        put([-2.0, -1.5, 8.0]); put([-2.35, -1.55, 6.2]); put([-2.75, -1.4, 4.4]);
        [[212, 2.6], [198, 1.5], [180, 0.7], [155, 0.0], [125, -0.55], [90, -0.8], [55, -0.6], [25, 0.0], [0, 0.8]].forEach(function (q, n) { put(aroundPalm(q[1], q[0]), n === 8 ? 'under' : ''); });
        // En travers du dos de la main, du petit doigt vers le creux du pouce, par-dessus les deux brins.
        [[-25, 1.6], [-50, 2.5], [-75, 3.3], [-100, 4.1], [-125, 4.9], [-150, 5.7], [-172, 6.4]].forEach(function (q) { put(aroundPalm(q[1], q[0])); });
        // Le reste autour de la paume, entre le pouce et l'index : deux tours, puis un dernier brin un peu plus près des doigts.
        for (a = -190; a >= -892; a -= 18) put(aroundPalm(6.6 - 0.35 * smooth(-230, -330, a) + 0.1 * smooth(-420, -520, a) - 0.25 * smooth(-600, -700, a) + 2.15 * smooth(-770, -880, a), a), a === -190 ? 'palm' : '');
        // Le bout (photo de la main de Ruben, 28 décembre 2026) : au creux de la paume, il tourne vers le poignet, passe sous les tours et ressort de l'autre côté.
        [[162, 8.3], [143, 8.4], [124, 8.3], [108, 7.6], [98, 6.4], [92, 5.1], [88, 3.9], [85, 2.7], [80, 1.5], [73, 0.4]].forEach(function (q, j) { put(aroundPalm(q[1], q[0]), ['tuck', '', '', 'into'][j] || ''); });
        // Des points réguliers le long de cette ligne.
        var fine = [], run = 0, next = 0, marks = {};
        for (i = 0; i < raw.length - 1; i++) {
            var p0 = raw[Math.max(0, i - 1)].q, p1 = raw[i].q, p2 = raw[i + 1].q, p3 = raw[Math.min(raw.length - 1, i + 2)].q, before = p1;
            if (raw[i].mark) marks[raw[i].mark] = fine.length;
            for (k = 1; k <= 40; k++) {
                var u = k / 40, q = [0, 1, 2].map(function (c) { return 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u * u * u); });
                run += Math.hypot(q[0] - before[0], q[1] - before[1], q[2] - before[2]); before = q;
                if (run >= next) { fine.push({ q: q }); next += SPACE; }
            }
        }
        // Tendre la ligne sans la laisser entrer dans la main, puis recommencer en montant sur ce qui est déjà enroulé dessous.
        var n = fine.length, layer = fine.map(function () { return 0; }), pass;
        var stretch = function (times) {
            for (pass = 0; pass < times; pass++) {
                var old = fine.map(function (f) { return f.q; });
                for (i = 2; i < n; i++) {
                    var m = i < n - 1 ? add(old[i], add(add(old[i - 1], old[i + 1], 1), old[i], -2), 0.3) : old[i], away = THICK / 2 + 0.035 + layer[i] * THICK * 1.15;
                    for (k = 0; k < 2; k++) { var gap = hold(m) - away; if (gap < 0) m = add(m, slopeOf(hold, m), -gap); }
                    fine[i].q = m;
                }
            }
        };
        stretch(45);
        var NEAR = Math.pow(WIDTH * 0.92, 2), SELF = Math.round(2.6 / SPACE), under = layer.slice();
        // Du plus bas au plus haut : le bout passe sous les tours de la paume, qui se posent donc sur lui.
        var order = [], push = function (a, b) { for (var j = a; j < b; j++) order.push(j); };
        push(0, marks.palm); push(marks.into, n); push(marks.palm, marks.into);
        order.forEach(function (i, rank) {
            for (var r = 0; r < rank; r++) { var k = order[r], e = sub(fine[i].q, fine[k].q), over = k >= marks.into && i < marks.into, up = under[k] + (over ? 1.6 : 1); if (Math.abs(i - k) >= SELF && dot(e, e) < (over ? NEAR * 1.7 : NEAR) && up > under[i]) under[i] = up; }
            under[i] = Math.min(under[i], 4);
        });
        layer = under.map(function (v, j) { var o = 0; for (var w = -3; w <= 3; w++) o += under[clamp(j + w, 0, n - 1)]; return o / 7 + 2.5 * smooth(n - 12, n - 1, j); });      // le bout se relève un peu
        stretch(25);
        var world = function (v) { return unit(add(add(add([0, 0, 0], HAND.x, v[0]), HAND.n, v[1]), HAND.t, v[2])); };
        var P = fine.map(function (f) { return fromHand(f.q); }), N = fine.map(function (f) { return world(slopeOf(hold, f.q)); });
        for (pass = 0; pass < 4; pass++) N = N.map(function (v, j) { return unit(add(add(v, N[Math.max(0, j - 1)], 1), N[Math.min(n - 1, j + 1)], 1)); });
        N[0] = path[from].n;
        // Entre les doigts, la lanière se plie : elle y est plus étroite.
        var pinch = function (at, before, after) { return function (j) { return smooth(at - before - 5, at - before, j) * (1 - smooth(at + after, at + after + 7, j)); }; };
        var narrow = fine.map(function (f, j) { return 1 - 0.5 * Math.max(pinch(marks.finger, 1, 15)(j), pinch(marks.out, 4, 3)(j)); });
        var out = path.slice(0, from).concat(P.map(function (p, j) {
            var t = unit(sub(P[Math.min(n - 1, j + 1)], P[Math.max(0, j - 1)])), v = unit(add(N[j], t, -dot(N[j], t)));
            return { p: p, n: v, t: t, w: cross(v, t), s: WRIST + fine[j].q[2], q: fine[j].q, k: narrow[j] };
        }));
        Object.keys(marks).forEach(function (name) { marks[name] += from; });
        marks.end = out.length - 1;
        return { path: out, marks: marks };
    }
    // Le bout qu'on range, au moment k (0 à 1) : d'abord libre, sa pointe vient devant les tours, passe dessous, et la boucle restée au-dessus se resserre. Sa longueur ne change pas.
    function tuck(whole, k) {
        var P = whole.path, M = whole.marks, i0 = M.tuck, a = P[i0], n = P.length, s = [0], j;
        for (j = i0 + 1; j < n; j++) s.push(s[s.length - 1] + Math.hypot.apply(null, sub(P[j].p, P[j - 1].p)));
        var total = s[s.length - 1], into = s[M.into - i0], left = (total - into) * (1 - smooth(0.3, 0.95, k)), free = 1 - smooth(0, 0.3, k);
        var route = function (d) { var i = 0; while (i < s.length - 2 && s[i + 1] < d) i++; var f = clamp((d - s[i]) / (s[i + 1] - s[i]), 0, 1), u = P[i0 + i], v = P[i0 + i + 1]; return { p: add(u.p, sub(v.p, u.p), f), n: unit(add(u.n, sub(v.n, u.n), f)), w: unit(add(u.w, sub(v.w, u.w), f)) }; };
        // La boucle au-dessus de la paume, assez haute pour contenir ce qui n'est pas encore passé.
        var line, far, arch = function (h) { line = []; far = [0]; for (var i = 0; i <= 80; i++) { var q = route(into * i / 80), b = Math.sin(Math.PI * i / 80); q.p = add(q.p, q.n, h * b * b); line.push(q); if (i) far.push(far[i - 1] + Math.hypot.apply(null, sub(q.p, line[i - 1].p))); } return far[80]; };
        var lo = 0, hi = 12; for (j = 0; j < 24; j++) { var mid = (lo + hi) / 2; if (arch(mid) < into + left) lo = mid; else hi = mid; }
        arch(left > 1e-4 ? hi : 0);
        var Q = s.map(function (d) {
            var q; if (d >= far[80]) q = route(d - far[80] + into); else { var i = 0; while (far[i + 1] < d) i++; var f = (d - far[i]) / (far[i + 1] - far[i]); q = { p: add(line[i].p, sub(line[i + 1].p, line[i].p), f), w: line[i].w }; }
            var loose = add(add(a.p, a.t, d), a.n, 0.012 * d * d); loose[1] -= 0.004 * d * d;
            return { p: add(q.p, sub(loose, q.p), free), w: unit(add(q.w, sub(a.w, q.w), free)) };
        });
        return P.slice(0, i0).map(function (q) { return { p: q.p, n: q.n, w: q.w, k: q.k || 1, end: 0 }; }).concat(Q.map(function (q, i) {
            var t = unit(sub(Q[Math.min(Q.length - 1, i + 1)].p, Q[Math.max(0, i - 1)].p)), w = unit(add(q.w, t, -dot(q.w, t)));
            return { p: q.p, n: cross(t, w), w: w, k: 1, end: 0 };
        }));
    }
    // La longueur du bout qui reste à ranger.
    function rest(whole) { var l = 0; for (var i = whole.marks.tuck + 1; i < whole.path.length; i++) l += Math.hypot.apply(null, sub(whole.path[i].p, whole.path[i - 1].p)); return l; }
    // L'écart entre un point (repère de la main) et les autres doigts, pour les essais.
    function fingerGap(q) { return Math.min.apply(null, [0, 2, 3].map(function (i) { return Math.min.apply(null, FINGERS[i].map(function (b) { return bone(q, b); })); })); }

    // La lanière à un moment : `path` posé jusqu'au point u (à virgule), puis le reste, tendu dans le prolongement, sur `free` centimètres. Toujours autant de points.
    // `drop` : de combien le bout libre retombe. Chaque point : { p, n, w, end } ; end : 0 sur le bras, puis de 0 à 1 le long du bout libre.
    function strap(path, u, free, drop, total) {
        var n = total || path.length, out = [], i = clamp(Math.floor(u), 0, path.length - 2), f = clamp(u - i, 0, 1), a = path[i], b = path[i + 1], GAP = 0.31;
        var mix = function (k) { return add(a[k], sub(b[k], a[k]), f); }, at = mix('p'), t = unit(mix('t')), nor = unit(mix('n')), wide = cross(nor, t);
        for (var k = 0; k < n; k++) {
            if (k <= i) { out.push({ p: path[k].p, n: path[k].n, w: path[k].w, k: path[k].k || 1, end: 0 }); continue; }
            var l = Math.min(free, (k - i - f) * GAP), g = drop * l * l, dir = unit(add(t, [0, 1, 0], -2 * drop * l)), m = unit(add(nor, dir, -dot(nor, dir)));
            var q = add(add(at, t, l), nor, 0.012 * l * l);
            out.push({ p: [q[0], q[1] - g, q[2]], n: m, w: wide, end: free ? l / free : 0 });
        }
        return out;
    }

    // --- Les étapes (rite séfarade) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // `from` et `to` : les angles entre lesquels la lanière s'enroule pendant l'étape ; `marks` : dans la main, les repères de `hand` entre lesquels elle avance ; `arrow` : la part du geste que montre la flèche.
    var STEPS = [
        { id: 'place', title: 'Posez le boîtier', text: 'Bras gauche si vous écrivez de la main droite. Montez le boîtier sur le bas du biceps, au moins deux doigts au-dessus du pli du coude, un peu tourné vers le cœur. Du côté du corps, le nœud touche le cube lui-même, pas seulement sa base.' },
        { id: 'bless', title: 'Dites la bénédiction', text: 'Le boîtier est en place, la lanière n\'est pas encore serrée. Pensez aussi au téfilin de la tête : la bénédiction vaut pour les deux.', bless: 'haniah' },
        { id: 'tighten', title: 'Serrez', text: 'Tirez la lanière et passez-la sur la base, entre le cube et la partie que traverse la boucle : elle tient le nœud contre le boîtier. Ne parlez plus jusqu\'à ce que le téfilin de la tête soit en place.' },
        { id: 'elbow', title: 'Descendez vers l\'avant-bras', text: 'Passez sous le bras, puis en travers du pli du coude. Ce premier demi-tour ne compte pas dans les sept.', from: HANG, to: COUNT },
        { id: 'wrap', title: 'Les sept tours', text: 'Sur le dessus, la lanière s\'éloigne du corps. Serrez sans vous faire mal, la face noire toujours vers l\'extérieur.', from: COUNT, to: LAST },
        { id: 'palm', title: 'Gardez le reste dans la main', text: 'Enroulez le reste autour de la paume, entre le pouce et l\'index. Vous le déferez après avoir mis le téfilin de la tête, pour les tours du majeur.', from: LAST, to: STOP },
        { id: 'undo', title: 'Après le téfilin de la tête', text: 'Le téfilin de la tête en place, levez-vous et défaites seulement le reste enroulé autour de la paume. Les sept tours ne bougent pas.', from: STOP, to: LAST },
        { id: 'up', title: 'Montez jusqu\'au majeur', text: 'Tournez la main. Passez par le poignet, du côté du pouce, puis sur le dos de la main, et entrez entre le majeur et l\'annulaire.', marks: ['last', 'finger'], arrow: [0.45, 0.95] },
        { id: 'finger', title: 'Les trois tours du majeur', text: 'Un tour sur la phalange du milieu, puis deux sur la phalange près de la main.', marks: ['finger', 'out'], arrow: [0.3, 0.52] },
        { id: 'back', title: 'Redescendez vers le poignet', text: 'Sortez entre l\'index et le majeur. Redescendez à côté du premier brin, jusqu\'au poignet, puis passez dessous, du pouce vers le petit doigt.', marks: ['out', 'under'], arrow: [0.05, 0.5] },
        { id: 'cross', title: 'Croisez sur le dos de la main', text: 'Du côté du petit doigt, remontez en travers du dos de la main, par-dessus les deux brins, jusqu\'au creux entre le pouce et l\'index.', marks: ['under', 'palm'], arrow: [0.1, 0.95] },
        { id: 'close', title: 'Finissez autour de la paume', text: 'Enroulez ce qui reste autour de la paume, entre le pouce et l\'index. Gardez un petit bout libre.', marks: ['palm', 'tuck'] },
        { id: 'tuck', title: 'Rangez le bout qui dépasse', text: 'Au creux de la paume, glissez-le sous les tours, des doigts vers le poignet, puis tirez. Il est coincé et les tours ne se défont plus.', marks: ['tuck', 'end'], arrow: [0.42, 0.98] },
        { id: 'done', title: 'Vérifiez', text: 'Le nœud touche le boîtier. Sept tours sur l\'avant-bras, trois sur le majeur, la face noire visible, et le bout coincé sous les tours de la paume.', marks: ['end', 'end'] }
    ];

    return { ELBOW: ELBOW, WRIST: WRIST, WIDTH: WIDTH, THICK: THICK, BOX: BOX, TILT: TILT, BASE: BASE, BASE_H: BASE_H, NECK: NECK, NECK_H: NECK_H, CROSS: CROSS, HOUSE: HOUSE, HOUSE_H: HOUSE_H, RING: RING, YOD: YOD, KNOT: KNOT, TURNS: TURNS, FINGER_TURNS: FINGER_TURNS, COUNT: COUNT, LAST: LAST, STOP: STOP, HANG: HANG, OPEN: OPEN, STEP: STEP, POINTS: COUNT_POINTS, STEPS: STEPS,
        clamp: clamp, smooth: smooth, frame: frame, place: place, radius: radius, skinGap: skinGap, armSkin: armSkin, handSkin: handSkin, joints: joints, nails: nails, boxFrame: boxFrame, indexOf: indexOf, lay: lay, strap: strap, hand: hand, tuck: tuck, rest: rest, hold: hold, fingerGap: fingerGap, toHand: toHand, HAND: HAND,
        tools: { add: add, sub: sub, dot: dot, cross: cross, unit: unit, curve: curve, blend: blend, bone: bone, make: make } };
}));
