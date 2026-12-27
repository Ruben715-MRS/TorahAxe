// Le premier double nœud des tsitsit, en 3D (outil Tsitsit, onglet « Nouer ») : la géométrie des fils et le texte des étapes. Pur : testable sous `npm test`.
// Le mouvement est calculé une fois pour toutes par scripts/build_tsitsit_knot.js (js/tsitsitKnotData.js) ; ici, on relit ces positions et on en tire les huit brins.
// Le dessin est dans js/tsitsitKnotScene.js, l'écran dans js/app/tsitsit-knot.js.
//
// Repère, en centimètres : x vers la droite, y vers le haut (la table est à 0), z vers la personne. Le bord du tissu est à z = 0, le trou à z = -HOLE.
// Les fils sont dessinés bien plus gros qu'en vrai, et les couleurs ne servent qu'à les suivre.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TsitsitKnotCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var R = 0.16;                       // le rayon d'un brin
    var STEP = 0.25;                    // l'écart entre deux points enregistrés d'un faisceau
    var HOLE = 4;                       // du trou au bord
    var CLOTH_LOW = 0.32, CLOTH_TOP = 0.46;
    var TURN = (CLOTH_TOP - CLOTH_LOW) / 2 + R;      // le pli dans le trou
    var FIXED = 4.5;                    // jusque-là (depuis le trou), les fils ne bougent pas
    var LENGTH = 24, SHAMASH = 28;      // la longueur des brins, et celle du chamach
    var NA = SHAMASH / STEP, NB = LENGTH / STEP;
    var BUNDLE = R * (1 + Math.SQRT2);  // quatre brins serrés en carré
    var BEND = 0.5, GAP = 0.02;

    function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    // À quel point les quatre brins, côte à côte dans le trou, sont rassemblés en faisceau : c'est fait avant le bord.
    function gathered(s) { return smooth(1.4, 3.9, s); }
    // Le rayon du faisceau à la distance s du trou. Au-delà de LENGTH, il ne reste que le chamach.
    function bundleRadius(s) {
        var g = R + (BUNDLE - R) * gathered(s);
        return s > LENGTH ? g + (R - g) * smooth(LENGTH, LENGTH + 0.75, s) : g;
    }
    // Au bord, les deux faisceaux sortent côte à côte : A à gauche sur le tissu, B à droite dessous. B soulève le tissu : de combien, au point (x, z).
    var APART = 0.5;
    function clothLift(x, z) { var d = x - APART; return 2 * (BUNDLE - R) * gathered(z + HOLE + 0.36) * (1 - (d < 0 ? smooth(0.4, 1.5, -d) : smooth(0.4, 2.6, d))); }
    // Le passage dans le trou : s > 0 au-dessus du tissu, s < 0 en dessous.
    function basePoint(s) {
        var mid = (CLOTH_LOW + CLOTH_TOP) / 2, a = Math.abs(s), q = TURN * Math.PI / 2, side = s < 0 ? -1 : 1;
        if (a < q) { var t = a / TURN; return [0, mid + side * Math.sin(t) * TURN, -HOLE - Math.cos(t) * TURN]; }
        var z = -HOLE + a - q, x = -side * APART * gathered(a);
        return [x, (s < 0 ? 0 : CLOTH_TOP + clothLift(x, z)) + bundleRadius(a), z];
    }

    // --- Courbes --------------------------------------------------------------------------------------------------------------------------------
    // Catmull-Rom : le point t (0 à n - 1) d'une suite de points.
    function spline(p, t) {
        var n = p.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), f = t - i;
        var a = p[i > 0 ? i - 1 : 0], b = p[i], c = p[i + 1], d = p[i + 2 < n ? i + 2 : n - 1], o = [0, 0, 0];
        for (var k = 0; k < 3; k++) o[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
        return o;
    }

    // --- Le fichier des positions -----------------------------------------------------------------------------------------------------------------
    // En cinquantièmes de centimètre ; la première image en entier (16 bits), puis les déplacements d'une image à l'autre (8 bits). La partie fixe n'est pas gardée.
    var UNIT = 0.02, FREE = [];
    (function () { for (var i = 0; i <= NA + NB; i++) if (Math.abs(i - NB) * STEP > FIXED + 1e-6) FREE.push(i); }());
    function bytesToText(bytes) {
        if (typeof Buffer !== 'undefined') return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
        var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s);
    }
    function textToBytes(text) {
        if (typeof atob !== 'function') return new Uint8Array(Buffer.from(text, 'base64'));
        var s = atob(text), o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o;
    }
    function encode(frames) {
        var m = FREE.length * 3, cur = new Int16Array(m), moves = new Int8Array(m * (frames.length - 1)), first;
        frames.forEach(function (P, f) {
            FREE.forEach(function (i, q) {
                for (var k = 0; k < 3; k++) {
                    var v = Math.round(P[i][k] / UNIT), d = v - cur[q * 3 + k];
                    if (f) { if (d > 127 || d < -127) throw new Error('Mouvement trop rapide : image ' + f + ', point ' + i); moves[(f - 1) * m + q * 3 + k] = d; }
                    cur[q * 3 + k] = v;
                }
            });
            if (!f) first = cur.slice();
        });
        return { first: bytesToText(new Uint8Array(first.buffer)), moves: bytesToText(new Uint8Array(moves.buffer)) };
    }
    function decode(data) {
        var first = new Int16Array(textToBytes(data.first).buffer), moves = new Int8Array(textToBytes(data.moves).buffer), m = first.length, cur = Int32Array.from(first), out = [];
        for (var f = 0; f < data.frames; f++) {
            if (f) for (var j = 0; j < m; j++) cur[j] += moves[(f - 1) * m + j];
            var P = [];
            for (var i = 0; i <= NA + NB; i++) P.push(basePoint((i - NB) * STEP));
            FREE.forEach(function (i, q) { P[i] = [cur[q * 3] * UNIT, cur[q * 3 + 1] * UNIT, cur[q * 3 + 2] * UNIT]; });
            out.push(P);
        }
        return out;
    }
    // Les positions entre deux images (t : 0 à frames.length - 1).
    function pose(frames, t) {
        var i = Math.max(0, Math.min(frames.length - 1, Math.floor(t))), f = t - i, a = frames[i], b = frames[Math.min(frames.length - 1, i + 1)];
        if (f <= 0 || a === b) return a;
        return a.map(function (p, k) { var q = b[k]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]; });
    }

    // --- Les huit brins ---------------------------------------------------------------------------------------------------------------------------
    // La place de chacun des quatre brins autour du milieu : en rang dans le trou, en carré ensuite.
    var ROW = [-1.5, -0.5, 0.5, 1.5], SQUARE = [[-0.5, -0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0.5]], SHAMASH_AT = 1;
    function offsets(s) {
        var g = gathered(s), o = ROW.map(function (x, k) { return [x + (SQUARE[k][0] - x) * g, SQUARE[k][1] * g]; }), min = 9;
        for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) min = Math.min(min, Math.hypot(o[i][0] - o[j][0], o[i][1] - o[j][1]));
        var k = 2 * R / min; return o.map(function (q) { return [q[0] * k, q[1] * k]; });
    }
    var cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

    // Renvoie huit brins { group: 'A' | 'B', shamash, points } ; les repères tournent le long du faisceau sans se tordre.
    // `fan` ({ k, from, to }) : les bouts étalés à plat sur la table, pour qu'on puisse compter les brins ; k : à quel point (0 à 1), entre les distances from et to.
    var SPREAD = 0.55;
    function strands(P, fan) {
        var out = [];
        ['A', 'B'].forEach(function (group) {
            var sign = group === 'A' ? 1 : -1, n = group === 'A' ? NA : NB, line = [], s;
            var nodes = []; for (var i = 0; i <= n; i++) nodes.push(P[NB + sign * i]);
            for (s = 0; s < FIXED - 0.2; s += s < 0.4 ? 0.06 : 0.3) line.push([s, basePoint(sign * s)]);
            for (i = FIXED / STEP; i <= n; i += 0.5) line.push([i * STEP, spline(nodes, i)]);
            var set = [0, 1, 2, 3].map(function (k) { return { group: group, shamash: group === 'A' && k === SHAMASH_AT, points: [] }; });
            var side = [1, 0, 0], tangent = null, rank = null;
            line.forEach(function (q, j) {
                var a = line[Math.max(0, j - 1)][1], b = line[Math.min(line.length - 1, j + 1)][1];
                var t = j ? unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) : [0, sign, 0];
                if (tangent) {      // le plus petit pivot qui mène d'une direction à la suivante
                    var ax = cross(tangent, t), c = dot(tangent, t), h = 1 / (1 + Math.max(-0.999, c)), x = cross(ax, side), y = cross(ax, x);
                    side = [side[0] + x[0] + y[0] * h, side[1] + x[1] + y[1] * h, side[2] + x[2] + y[2] * h];
                    var d = dot(side, t); side = unit([side[0] - t[0] * d, side[1] - t[1] * d, side[2] - t[2] * d]);
                }
                tangent = t;
                var up = cross(t, side), o = offsets(q[0]), alone = smooth(LENGTH, LENGTH + 0.75, q[0]);
                var open = fan && fan.k > 0 ? fan.k * smooth(fan.from, fan.to, q[0]) : 0, flat = open ? unit(cross([0, 1, 0], t)) : null;
                // L'ordre des brins sur la table : celui où ils sortent du faisceau, pour qu'ils ne se croisent pas en s'étalant.
                if (open && !rank) {
                    var across = o.map(function (w) { return dot(side, flat) * w[0] + dot(up, flat) * w[1]; });
                    rank = across.map(function (v, k) { return across.filter(function (w, m) { return w < v - 1e-6 || (Math.abs(w - v) <= 1e-6 && m < k); }).length; });
                }
                set.forEach(function (st, k) {
                    if (q[0] > LENGTH + 1e-6 && !st.shamash) return;
                    var u = o[k][0] * (1 - alone), v = o[k][1] * (1 - alone);
                    var p = [q[1][0] + side[0] * u + up[0] * v, q[1][1] + side[1] * u + up[1] * v, q[1][2] + side[2] * u + up[2] * v];
                    if (open) { var w = (rank[k] - 1.5) * SPREAD; p = [p[0] + (q[1][0] + flat[0] * w - p[0]) * open, p[1] + (Math.max(R, q[1][1] - BUNDLE + R) - p[1]) * open, p[2] + (q[1][2] + flat[2] * w - p[2]) * open]; }
                    st.points.push(p);
                });
            });
            out.push.apply(out, set);
        });
        return out;
    }

    // --- Vérifier que rien ne se traverse -------------------------------------------------------------------------------------------------------------
    // La distance entre deux segments.
    function gap(p1, q1, p2, q2) {
        var d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]], d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]], r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
        var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b;
        var s = den > 1e-9 ? cl((b * f - c * e) / den) : 0, t = (b * s + f) / e;
        if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); }
        return Math.hypot(r[0] + d1[0] * s - d2[0] * t, r[1] + d1[1] * s - d2[1] * t, r[2] + d1[2] * s - d2[2] * t);
    }
    // L'écart le plus petit entre les surfaces des deux faisceaux (négatif : ils s'enfoncent l'un dans l'autre).
    function clearance(frames) {
        var best = { min: 9, frame: -1 };
        frames.forEach(function (P, f) {
            for (var i = 0; i < P.length - 1; i++) for (var j = i + 7; j < P.length - 1; j++) {
                if (Math.abs(i - NB) * STEP < FIXED && Math.abs(j - NB) * STEP < FIXED) continue;
                if (Math.abs(P[i][0] - P[j][0]) > 1.5 || Math.abs(P[i][1] - P[j][1]) > 1.5 || Math.abs(P[i][2] - P[j][2]) > 1.5) continue;
                var d = gap(P[i], P[i + 1], P[j], P[j + 1]) - bundleRadius(Math.abs(i - NB) * STEP) - bundleRadius(Math.abs(j - NB) * STEP);
                if (d < best.min) best = { min: d, frame: f, i: i, j: j };
            }
        });
        return best;
    }

    return { R: R, STEP: STEP, HOLE: HOLE, CLOTH_LOW: CLOTH_LOW, CLOTH_TOP: CLOTH_TOP, FIXED: FIXED, LENGTH: LENGTH, SHAMASH: SHAMASH, NA: NA, NB: NB, BUNDLE: BUNDLE, BEND: BEND, GAP: GAP,
        bundleRadius: bundleRadius, clothLift: clothLift, basePoint: basePoint, spline: spline, encode: encode, decode: decode, pose: pose, strands: strands, gap: gap, clearance: clearance, smooth: smooth };
}));
