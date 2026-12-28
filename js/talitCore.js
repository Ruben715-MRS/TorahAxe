// Le grand talit en 3D (outil Tsitsit, onglet « Porter », rite séfarade) : les cinq étapes, le trajet des mains, les bras et la lecture du mouvement de l'étoffe.
// Pur : testable sous `npm test`. L'étoffe est calculée une fois pour toutes par scripts/talit_etoffe.js (tissu, poids, frottement) et rangée dans data/talit/etoffe.json ; le dessin est dans
// js/talitScene.js, l'écran dans js/app/talit.js.
//
// Repère, en centimètres, celui de js/tefilinHeadCore.js : x vers la gauche de celui qui met le talit, y vers le haut, z devant lui. Le corps est celui du guide du téfilin de la tête.
// Un point de l'étoffe : i, de sa droite (0) à sa gauche (NU) ; j, du bord du col (0, l'atara) au bord du bas (NV).
//
// Source : les planches « séder atifat talit » du siddour Ich Matslia'h, photographiées par Ruben (28 décembre 2026) : 1, tenir le talit à deux mains et bénir ; 2, s'envelopper la tête seulement,
// le visage découvert ; 3, rejeter les coins de droite en arrière ; 4, rejeter aussi ceux de gauche ; 5, le laisser descendre sur le corps et dire « Ma yakar ».
// À RELIRE PAR UN RAV : « par-dessus l'épaule gauche », pour la droite comme pour la gauche, vient des photos ; le texte de la planche dit seulement « en arrière ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./tefilinArmCore.js'));
    else root.TalitCore = factory(root.TefilinArmCore);
}(typeof self !== 'undefined' ? self : this, function (A) {
    'use strict';
    var T = A.tools, add = T.add, sub = T.sub, dot = T.dot, cross = T.cross, unit = T.unit, blend = T.blend, bone = T.bone, make = T.make, clamp = A.clamp, smooth = A.smooth;

    // --- L'étoffe : 177 cm sur 94, un carreau de 2,6 cm --------------------------------------------------------------------------------------------------------------
    var CELL = 2.6, NU = 68, NV = 36, COUNT = (NU + 1) * (NV + 1), WIDE = 17, HOLD = 10;      // la colonne que tient chaque main, comptée depuis le bout : d'abord WIDE, puis HOLD
    var HOLE = 2, STRING = 11, STRING_CELL = 2.3, POINTS = COUNT + 4 * STRING;      // un tsitsit part du trou, à deux carreaux (5 cm) des bords
    function id(i, j) { return i * (NV + 1) + j; }
    var CORNERS = [[HOLE, HOLE], [HOLE, NV - HOLE], [NU - HOLE, HOLE], [NU - HOLE, NV - HOLE]];

    // --- Le temps du mouvement complet, en secondes, et les étapes ----------------------------------------------------------------------------------------------------
    var STEPS = [
        { id: 'hold', from: 0, to: 3, title: 'Tenez-le et bénissez', text: 'Debout, le talit devant vous, à deux mains, le côté du col en haut. Dites la bénédiction avant de vous envelopper.' },
        { id: 'head', from: 3, to: 10.4, title: 'Enveloppez-vous la tête', text: 'Passez-le par-dessus la tête et ramenez les deux côtés devant vous. La tête seulement : le visage reste découvert.' },
        { id: 'right', from: 10.4, to: 15.4, title: 'Les coins de droite en arrière', text: 'De la main droite, passez-les sous le menton et rejetez-les par-dessus l\'épaule gauche.' },
        { id: 'left', from: 15.4, to: 20.2, title: 'Les coins de gauche en arrière', text: 'Rejetez-les à leur tour derrière vous. Restez ainsi enveloppé le temps de faire quatre amot, environ deux mètres.' },
        { id: 'down', from: 20.2, to: 31, title: 'Laissez-le descendre sur le corps', text: 'Ramenez les deux côtés, ouvrez-le sur les épaules : deux tsitsit devant, deux derrière. Dites « Ma yakar ».' }
    ];

    // Les mots de la dernière étape (Psaumes 36:8) ; ceux de la première sont la bénédiction de js/tsitsitCore.js.
    var MA_YAKAR = { he: 'מַה־יָּקָר חַסְדְּךָ אֱלֹהִים', tr: 'Ma yakar \'hasdékha Élohim' };

    // Une courbe douce par des points [temps, valeurs…], sans dépasser les valeurs voisines.
    function path(keys, t) {
        var n = keys.length, k = 0;
        if (t <= keys[0][0]) return keys[0].slice(1);
        if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
        while (keys[k + 1][0] < t) k++;
        var a = keys[k], b = keys[k + 1], h = b[0] - a[0], u = (t - a[0]) / h, out = [];
        for (var c = 1; c < a.length; c++) {
            var slope = function (m) {
                if (m <= 0 || m >= n - 1) return 0;
                var p = (keys[m][c] - keys[m - 1][c]) / (keys[m][0] - keys[m - 1][0]), q = (keys[m + 1][c] - keys[m][c]) / (keys[m + 1][0] - keys[m][0]);
                return p * q <= 0 ? 0 : 2 * p * q / (p + q);
            };
            var u2 = u * u, u3 = u2 * u;
            out.push(a[c] * (2 * u3 - 3 * u2 + 1) + b[c] * (3 * u2 - 2 * u3) + h * (slope(k) * (u3 - 2 * u2 + u) + slope(k + 1) * (u3 - u2)));
        }
        return out;
    }

    // --- Les mains : le milieu du poing fermé, à chaque instant ------------------------------------------------------------------------------------------------------
    var BOTH = [[0, 25, -44, 27], [2.3, 42, -25, 30], [3.1, 42, -25, 30], [3.8, 43, -30, 31], [4.9, 37, 20, 17], [5.5, 36, 17, 12], [6.5, 35, 7, 9], [8.2, 23, -20, 20], [9.6, 10, -40, 18], [10.6, 10, -40, 18]];
    var HANDS = {
        R: BOTH.map(function (q) { return [q[0], -q[1], q[2], q[3]]; }).concat([[11.6, -13, -28, 23], [12.6, 3, -23, 20], [13.3, 16, -15, 13], [13.9, 18, -11, 8], [15.2, -9, -44, 20], [21.4, -9, -44, 20], [22.4, 17, -12, 10], [23.0, 16, -12, 11], [24, 0, -20, 21], [25, -34, -10, 15], [26, -50, -2, -2], [27, -50, -2, -2], [29, -14, -42, 20], [31, -12, -44, 19]]),
        L: BOTH.concat([[15.5, 10, -40, 18], [16.5, 18, -26, 24], [17.4, 24, -12, 14], [18.1, 25, -10, 7], [19.6, 12, -46, 20], [20.4, 12, -46, 20], [21.4, 25, -10, 8], [22, 25, -10, 8], [23, 33, -16, 19], [25, 36, -10, 15], [26, 50, -2, -2], [27, 50, -2, -2], [29, 14, -42, 20], [31, 12, -44, 19]])
    };
    function hand(side, t) { return path(HANDS[side], t); }

    // --- Les bras : l'épaule, le coude et le poignet, pour que le poing arrive où il faut ------------------------------------------------------------------------------
    var SHOULDER = [16.6, -21.6, -2.6], UPPER = 28, FORE = 25, FIST = 7.5;
    function arm(side, t) {
        var s = side === 'R' ? -1 : 1, at = hand(side, t), o = [SHOULDER[0] * s, SHOULDER[1], SHOULDER[2]];
        // L'épaule suit un peu une main haute ou qui passe de l'autre côté.
        o[1] += 2.2 * smooth(-12, 18, at[1]); o[2] += 2 * smooth(6, -14, at[0] * s);
        var d = sub(at, o), l = Math.sqrt(dot(d, d)), reach = UPPER + FORE + FIST - 0.5, low = FORE + FIST;
        if (l > reach) { d = add([0, 0, 0], d, reach / l); l = reach; }
        var e = add([0, 0, 0], d, 1 / l), c = clamp((UPPER * UPPER + l * l - low * low) / (2 * UPPER * l), -1, 1);
        // Le coude pend et s'écarte du corps ; il monte quand la main passe au-dessus de l'épaule d'en face.
        var pole = [s * (0.75 + 0.5 * smooth(-10, 15, at[1])), -1 + 0.9 * smooth(6, -14, at[0] * s), -0.35 + 1.0 * smooth(6, -14, at[0] * s)];
        pole = unit(add(pole, e, -dot(pole, e)));
        var elbow = add(add(o, e, UPPER * c), pole, UPPER * Math.sqrt(1 - c * c)), f = unit(sub(add(o, d, 1), elbow)), wrist = add(elbow, f, FORE);
        // Le poing : l'axe de l'avant-bras, puis le pouce, tourné vers le haut et vers l'autre main.
        var up = [-s * 0.55, 1, 0.1]; up = unit(add(up, f, -dot(up, f)));
        return { shoulder: o, elbow: elbow, wrist: wrist, fist: add(elbow, f, low), f: f, up: up, side: cross(up, f) };
    }
    var ARM_R = { shoulder: 5.4, elbow: 4.3, wrist: 3.2 };

    // --- Le bas du corps : un pantalon et des chaussures, sous la chemise ----------------------------------------------------------------------------------------------
    var FLOOR = -160, LEGS = [make([4.9, -57, 0.6], [7.9, -72, 0.4], 8.9, 9.0), make([8.2, -72, 0.4], [9.2, -112, 0.8], 9.0, 6.4), make([9.2, -112, 0.8], [9.6, -155, -0.8], 6.4, 5.4)];
    function legs(p) {
        var q = [Math.abs(p[0]), p[1], p[2]], d = blend(bone(q, LEGS[0]), bone(q, LEGS[1]), 3);
        return Math.max(blend(d, bone(q, LEGS[2]), 2), p[1] + 51, FLOOR + 5 - p[1]);
    }
    var SHOE = [make([9.7, -156.2, -3], [11.2, -157.4, 14], 4, 3)];
    function shoes(p) { var q = [Math.abs(p[0]), p[1], p[2]]; return Math.max(bone(q, SHOE[0]), FLOOR - p[1]); }

    // --- La main fermée sur l'étoffe : z, l'axe de l'avant-bras ; y, vers le pouce ; x, vers le dos de la main. L'origine est au milieu du poing ---------------------------------
    // Ici, la main droite ; la gauche est son reflet.
    var KNUCKLE = [1.75, 2.75, 1.4], FINGERS = (function () {
        var list = [];
        for (var n = 0; n < 4; n++) {
            var y = 2.7 - n * 1.78, r = 0.9 - 0.035 * n * n * 0.6, k = n === 3 ? 0.86 : 1;
            list.push([make([1.5, y, 1.2 * k], [0.1, y, 3.4 * k], r + 0.06, r), make([0.1, y, 3.4 * k], [-2.1, y, 2.5 * k], r, r - 0.06), make([-2.1, y, 2.5 * k], [-1.9, y - 0.05, 0.6 * k], r - 0.06, r - 0.14)]);
        }
        return list;
    }());
    var PALM = [make([0.9, 2.1, -5.2], [1.35, 2.6, 0.9], 1.45, 1.05), make([0.9, 0.4, -5.4], [1.4, 0.9, 1.0], 1.6, 1.1), make([0.8, -1.2, -5.2], [1.35, -0.9, 0.9], 1.5, 1.05), make([0.7, -2.2, -4.8], [1.2, -2.5, 0.6], 1.3, 0.95)];
    var THUMB = [make([0.2, 2.6, -4.2], [-1.4, 4.1, -1.2], 1.35, 1.12), make([-1.4, 4.1, -1.2], [-2.3, 4.2, 1.6], 1.08, 0.94), make([-2.3, 4.2, 1.6], [-2.5, 3.4, 3.6], 0.94, 0.78)];
    var STUB = make([0.6, 0.1, -9.5], [0.75, 0.1, -5], 2.45, 2.2);
    function fist(p) {
        var d = 9;
        PALM.forEach(function (b) { d = blend(d, bone(p, b), 1.1); });
        d = blend(d, bone(p, STUB), 1.8);
        FINGERS.forEach(function (f) { var e = Math.min(blend(bone(p, f[0]), bone(p, f[1]), 0.35), bone(p, f[2])); d = blend(d, e, 0.28); });
        var t = blend(blend(bone(p, THUMB[0]), bone(p, THUMB[1]), 0.5), bone(p, THUMB[2]), 0.35);
        return blend(d, t, 0.5);
    }

    // --- La lecture du mouvement ------------------------------------------------------------------------------------------------------------------------------------------
    // Le fichier : { times, scale, first, moves } ; `first`, la première image (entiers sur 16 bits) ; `moves`, l'écart d'une image à la suivante, un octet par coordonnée,
    // et -128 pour annoncer un écart sur deux octets. Les deux sont en base 64.
    function bytes(text) {
        if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(text, 'base64'));
        var s = atob(text), o = new Uint8Array(s.length); for (var k = 0; k < s.length; k++) o[k] = s.charCodeAt(k); return o;
    }
    function decode(file) {
        var a = bytes(file.first), m = bytes(file.moves), n = POINTS * 3, now = new Int32Array(n), frames = [], at = 0, k;
        var save = function () { var f = new Float32Array(n); for (var q = 0; q < n; q++) f[q] = now[q] * file.scale; frames.push(f); };
        for (k = 0; k < n; k++) now[k] = (a[2 * k] | a[2 * k + 1] << 8) << 16 >> 16;
        save();
        for (var f = 1; f < file.times.length; f++) {
            for (k = 0; k < n; k++) { var v = m[at++] << 24 >> 24; if (v === -128) { v = (m[at] | m[at + 1] << 8) << 16 >> 16; at += 2; } now[k] += v; }
            save();
        }
        return { times: file.times, frames: frames };
    }
    // L'étoffe à l'instant t : une courbe entre les images voisines.
    function cloth(film, t, out) {
        var time = film.times, n = time.length, k = 0, hi = n - 1, o = out || new Float32Array(POINTS * 3);
        t = clamp(t, time[0], time[n - 1]);
        while (hi - k > 1) { var mid = (k + hi) >> 1; if (time[mid] <= t) k = mid; else hi = mid; }
        var a = film.frames[Math.max(0, k - 1)], b = film.frames[k], c = film.frames[k + 1], d = film.frames[Math.min(n - 1, k + 2)];
        var h = time[k + 1] - time[k], u = (t - time[k]) / h, u2 = u * u, u3 = u2 * u, g0 = h / ((k ? time[k + 1] - time[k - 1] : h)), g1 = h / ((k + 2 < n ? time[k + 2] - time[k] : h));
        var A0 = 2 * u3 - 3 * u2 + 1, B0 = 1 - A0, A1 = (u3 - 2 * u2 + u) * g0, B1 = (u3 - u2) * g1;
        for (var q = 0; q < o.length; q++) o[q] = A0 * b[q] + B0 * c[q] + A1 * (c[q] - a[q]) + B1 * (d[q] - b[q]);
        return o;
    }

    return { CELL: CELL, NU: NU, NV: NV, COUNT: COUNT, WIDE: WIDE, HOLD: HOLD, HOLE: HOLE, STRING: STRING, STRING_CELL: STRING_CELL, POINTS: POINTS, CORNERS: CORNERS, STEPS: STEPS, MA_YAKAR: MA_YAKAR, HANDS: HANDS, FLOOR: FLOOR, ARM_R: ARM_R, KNUCKLE: KNUCKLE,
        id: id, path: path, hand: hand, arm: arm, legs: legs, shoes: shoes, fist: fist, decode: decode, cloth: cloth, tools: { add: add, sub: sub, dot: dot, cross: cross, unit: unit, clamp: clamp, smooth: smooth } };
}));
