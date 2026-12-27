// La suite du guide 3D des tsitsit (outil Tsitsit, onglet « Nouer ») : les tours du chamach et les quatre autres doubles nœuds. Pur : testable sous `npm test`.
// Les tours sont une hélice calculée ici, selon l'usage choisi (js/tsitsitCore.js, CUSTOMS) ; les doubles nœuds 2 à 5 rejouent les gestes du premier (js/tsitsitKnotData.js), plus bas.
// Même repère que js/tsitsitKnotCore.js. Un « morceau » i (0 à 3) : le nœud i + 1 serré, puis ses tours, jusqu'au départ du nœud suivant. Brins 0 à 3 : groupe A (le 1 est le chamach) ; 4 à 7 : groupe B.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./tsitsitKnotCore.js'));
    else root.TsitsitWindCore = factory(root.TsitsitKnotCore);
}(typeof self !== 'undefined' ? self : this, function (K) {
    'use strict';

    var R = K.R, smooth = K.smooth, SH = 1;
    var AXIS = 0.82;                    // la hauteur du milieu des sept brins, posés sur la table avec leurs tours
    var RW = 3 * R + R + 0.01;          // le rayon des tours, autour des sept brins serrés (un au milieu, six autour)
    var PITCH = 2 * R + 0.015, GROUP = 0.4;     // l'écart entre deux tours, et ce qu'on ajoute entre deux groupes ('Habad)
    var CUT = 3.7;                      // après le nœud serré, à cette distance du bord, les brins ne font plus que descendre
    var GATHER = 1.8, EASE = 0.5, SPLIT = 1.2;   // la place pour rassembler les brins, pour amorcer le premier tour, puis pour séparer les deux groupes
    var LIFT = 1.3;                     // pendant qu'on enroule, on soulève le tsitsit de la table
    // La place de chaque brin autour du milieu (0 : au milieu ; 1 à 6 : autour), choisie pour qu'aucun ne se croise en se rassemblant ni en se séparant ; et l'angle du premier.
    var SLOTS = [4, -1, 5, 3, 6, 0, 1, 2], ANGLE = Math.PI / 18;
    // Les tours à arête (usage séfarade) : chaque tour finit par une boucle, par-dessus le début du tour puis dessous. Des points de passage [angle en radians, descente et écart au rayon en R],
    // trouvés par une recherche qui éloigne les fils les uns des autres. HOOK : autour du milieu de la boucle. RISE : le début du tour, soulevé, autour de l'endroit où la boucle suivante passera dessous.
    // La boucle prend un peu de place : la suivante se forme donc un peu plus loin, et l'arête tourne autour du tsitsit.
    var HOOK = [[-0.446, 0.173, 1.402], [-0.392, -1.071, 2.013], [-0.235, -2.393, 1.727], [0.049, -2.473, 0.706], [0.207, -1.393, -0.084], [0.358, 0.124, -0.1]];
    var RISE = [[-0.117, 1.545, 0.837], [0.071, 1.423, 1.731], [0.285, 0.28, 1.998], [0.466, -0.139, 1.398]];
    var WIDE = [[0, 0, 0], [0, -0.35, 0.9], [0.05, -1.5, 2.6], [0.05, -1.5, 1.5], [0, -0.15, 0.1], [0, 0, 0]];     // la même boucle encore ouverte, en cm : ce qui s'ajoute avant de serrer
    var RIDGE_LIFT = 2, FIRST = 0.8, OPEN = 1, TAU = 2 * Math.PI, REACH = 0.5;     // plus de place dessous, de combien on soulève en plus le tour pour y passer, et la part du temps où l'on tourne avant la boucle

    function mix(a, b, t) { return a.map(function (v, k) { return v + (b[k] - v) * t; }); }
    function slot(j) { var q = SLOTS[j]; if (!q) return [0, AXIS]; var a = ANGLE + (q - 1) * Math.PI / 3; return [Math.cos(a) * 2 * R, AXIS + Math.sin(a) * 2 * R]; }
    // n points à intervalles réguliers le long d'une ligne.
    function resample(line, n) {
        var run = [0], out = [], k = 0;
        for (var i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]));
        for (i = 0; i < n; i++) {
            var d = run[run.length - 1] * i / (n - 1);
            while (k < line.length - 2 && run[k + 1] < d) k++;
            out.push(mix(line[k], line[k + 1], Math.min(1, (d - run[k]) / (run[k + 1] - run[k] || 1))));
        }
        return out;
    }
    // Une ligne qui ne fait que descendre, lue à la distance z : [x, y].
    function reader(points) {
        return function (z) {
            var a = 0, b = points.length - 1;
            if (z <= points[0][2]) return points[0]; if (z >= points[b][2]) return points[b];
            while (b - a > 1) { var m = (a + b) >> 1; if (points[m][2] <= z) a = m; else b = m; }
            return mix(points[a], points[b], (z - points[a][2]) / (points[b][2] - points[a][2] || 1));
        };
    }

    // frames : les images du premier nœud ; done : la dernière. custom : { windings, groups }.
    function create(frames, custom) {
        var start = K.strands(frames[0]), from = 0;
        while (start[0].points[from][2] < -0.45 || from < 8) from++;
        var base = start[0].points[from][2], common = start[0].points.length;      // au-delà, il ne reste que le chamach : on l'arrête avec les autres
        var tails = start.map(function (s) { return reader(s.points.slice(from, common)); }), ends = start.map(function (s) { return s.points[s.points.length - 1][2]; });
        // Où finit le nœud sur chaque brin : le même point, que les bouts soient étalés ou non.
        var cuts = K.strands(frames[frames.length - 1]).map(function (s) { var cut = s.points.length - 1; while (s.points[cut][2] > CUT) cut--; return cut; });
        function tied(fan) {
            return K.strands(frames[frames.length - 1], fan).map(function (s, j) {
                var cut = cuts[j];
                return { head: s.points.slice(0, cut + 1), tail: reader(s.points.slice(cut, common)) };
            });
        }
        var knot = tied(), parts = [], z = 0, raise = custom.ridge ? RIDGE_LIFT : LIFT;
        custom.windings.forEach(function (n, i) {
            var gaps = [], c = 0;
            ((custom.groups && custom.groups[i]) || [n]).forEach(function (g, k, all) { c += g; if (k < all.length - 1) gaps.push(c); });
            var p = { n: n, gaps: gaps, z: z };
            // Avec l'arête, les boucles avancent de `drift` à chaque tour : une ou deux fois autour du tsitsit, pour que le chamach finisse à gauche.
            if (custom.ridge) { p.round = Math.ceil((41 / 360 * (n - 1) * TAU + FIRST + 0.4) / TAU); p.drift = (TAU * p.round - FIRST - 0.4) / (n - 1); }
            p.w0 = z + CUT + GATHER + EASE; p.w1 = p.w0 + (n + (p.round || 0)) * PITCH + gaps.length * GROUP;
            p.next = p.w1 + EASE + SPLIT - base; parts.push(p); z = p.next;
        });

        // La descente du fil au tour t : il arrive et repart en pente douce.
        function drop(p, t) {
            var a = Math.max(0, 1 - t / 0.35), b = Math.max(0, (t - p.n + 0.35) / 0.35);
            return p.w0 + t * PITCH - EASE * a * a + EASE * b * b + p.gaps.reduce(function (s, g) { return s + GROUP * smooth(g - 0.22, g + 0.22, t); }, 0);
        }
        // Les brins rassemblés sur la longueur des tours, puis séparés en deux groupes pour le nœud suivant. Le chamach, lui, longe la gauche.
        function gathered(p, K1, j, z) {
            var at = j === SH ? [-RW, AXIS] : slot(j), a = p.z + CUT, b = a + GATHER, c = p.w1 + EASE, d = p.next + base;
            if (z < b) return apart(K1[j].tail(z - p.z), at, smooth(a, b, z), [0.2, 0.9], j);
            return z > c ? apart(at, tails[j](z - p.next), smooth(c, d, z), [0, 0.75], j) : at;
        }
        // Entre deux places, les brins s'écartent un peu les uns des autres ; le chamach passe plus à gauche.
        function apart(a, b, t, mid, j) {
            var h = Math.sin(Math.PI * t), first = mid[0] > 0, k = 1 + (first || j > SH ? 0.45 : 0.2) * h, q = mix(a, b, t);
            return [mid[0] + (q[0] - mid[0]) * k - (j === SH && first ? 0.15 * h : 0), Math.max(R, mid[1] + (q[1] - mid[1]) * k)];
        }
        // Avec l'arête, le tsitsit repose sur elle : le milieu est un peu plus haut (set : 0 à 1).
        function rested(p, set, q) { return custom.ridge ? [q[0], q[1] + (2 * R - 0.02) * set * smooth(p.z + 2.2, p.w0 - 0.6, q[2]) * (1 - smooth(p.w1 - 0.4, p.w1 + 1.7, q[2])), q[2]] : q; }
        function lifted(p, k, q) { return [q[0], q[1] + raise * k * smooth(p.z + 0.4, p.w0 - 0.6, q[2]) * (1 - smooth(p.w1 + 1.7, p.w1 + (custom.ridge ? 9 : 7), q[2])), q[2]]; }
        function down(p, fn, a, b, step) { var n = Math.max(2, Math.ceil((b - a) / step)), o = []; for (var i = 0; i <= n; i++) { var z = a + (b - a) * i / n, q = fn(z); o.push([q[0], q[1], z]); } return o; }

        // Le chamach enroulé de w tours, et son bout : à gauche avant le premier tour et après le dernier, sinon il tourne autour des autres.
        function helix(p, K1, w, k, leave, last) {
            var line = down(p, function (z) { return gathered(p, K1, SH, z); }, p.z + CUT + 0.08, p.w0 - EASE - 0.05, 0.12), t, a;
            var turn = function (t, r) { a = Math.PI * (1 - 2 * t); return [Math.cos(a) * r, Math.sin(a) * r]; };
            for (var i = 0, n = Math.ceil(w * 30); i <= n; i++) { t = n ? w * i / n : 0; a = turn(t, RW); line.push([a[0], AXIS + a[1], drop(p, t)]); }
            var busy = smooth(0, 0.7, w) * smooth(0, 0.7, p.n - w), lead = 0.13 + 0.42 * busy, far = 5 - 2.5 * busy, room = Math.max(0.01, LIFT * k - 0.05), z = drop(p, w);
            for (i = 1; i <= 50; i++) {
                var u = i / 50; a = turn(w + lead * u, RW + (far - RW) * Math.pow(u, 1.5));
                var y = a[1] < -RW ? -RW - room * (1 - Math.exp((a[1] + RW) / room)) : a[1];
                line.push([a[0], AXIS + y, z + 0.5 * u]);
            }
            if (leave > 0) {      // les tours restent en place : seul le bout rejoint son groupe
                var first = line.length - 51, put = resample(down(p, function (z) { return gathered(p, K1, SH, z); }, p.w1 + EASE, last, 0.12), 51);
                for (i = 0; i <= 50; i++) { line[first + i] = mix(line[first + i], put[i], leave); line[first + i][0] -= 0.6 * Math.sin(Math.PI * leave) * smooth(0, 6, i); }
            }
            return line;
        }
        // --- Les tours à arête -------------------------------------------------------------------------------------------------------------------------
        // En coordonnées [angle depuis la gauche, rayon, z] : le milieu de la boucle m (1 à n), la descente régulière, et un point de passage.
        function centre(p, m) { return FIRST - p.drift + m * (TAU + p.drift); }
        function slope(p, f) { var a = Math.max(0, 1 - f / 0.4); return p.w0 + PITCH * f / TAU - EASE * a * a; }
        function via(p, f, h, lift) { return [f + h[0], RW + R * h[2] * lift, slope(p, f + h[0]) + R * h[1] * Math.min(1, lift)]; }
        function flat(q) { return [Math.cos(Math.PI - q[0]) * q[1], AXIS + Math.sin(Math.PI - q[0]) * q[1], q[2]]; }
        // L'inverse de flat, le long d'une ligne : en passant d'une forme à l'autre dans ces coordonnées, le fil reste hors des tours.
        function polar(line) {
            var f = 0;
            return line.map(function (q, i) { var a = Math.PI - Math.atan2(q[1] - AXIS, q[0]); if (!i) f = a; else f += Math.atan2(Math.sin(a - f), Math.cos(a - f)); return [f, Math.hypot(q[0], q[1] - AXIS), q[2]]; });
        }
        function curve(points, step) { var o = []; if (points.length < 2) return points; for (var i = 0, n = (points.length - 1) * step; i <= n; i++) o.push(K.spline(points, i / step)); return o; }
        function length(line) { for (var i = 1, d = 0; i < line.length; i++) d += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]); return d; }
        // Le début d'une ligne, sur la longueur voulue, en n points réguliers.
        function begin(line, size, n) {
            for (var i = 1, d = 0; i < line.length; i++) {
                var l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]);
                if (d + l >= size) return resample(line.slice(0, i).concat([mix(line[i - 1], line[i], (size - d) / (l || 1))]), n);
                d += l;
            }
            return resample(line, n);
        }
        // Les points de passage du chamach serré, du départ jusqu'à l'angle `front`. now : la boucle en cours ; open : de combien est soulevé le tour sous lequel elle passera.
        function track(p, now, open, front) {
            var o = [0, 0.12, 0.25, 0.4].map(function (f) { return [f, RW, slope(p, f)]; });
            for (var m = 0; m <= p.n; m++) {
                var c = centre(p, m), next = centre(p, m + 1), f;
                if (m) HOOK.forEach(function (h) { o.push(via(p, c, h, 1)); });
                if (m === p.n) break;
                var up = m + 1 < now ? 1 : m + 1 === now ? open : 0, spot = c + p.drift;
                for (f = c + HOOK[5][0] + 0.25; m && f < spot + RISE[0][0] - 0.2; f += 0.25) o.push([f, RW, slope(p, f)]);
                RISE.forEach(function (h) { o.push(via(p, spot, h, up)); });
                for (f = spot + RISE[3][0] + 0.3; f < next + HOOK[0][0] - 0.2; f += 0.4) o.push([f, RW, slope(p, f)]);
            }
            for (var k = 0; k < o.length && o[k][0] < front - 0.12; ) k++;
            // Dans une boucle l'angle revient un peu en arrière : on coupe après la dernière boucle faite.
            return o.slice(0, k).concat([[front, RW, slope(p, front)]]);
        }
        // Le bout libre du chamach, au départ de l'angle f, quand w tours sont faits.
        function free(p, f, w) {
            var busy = smooth(0, 0.5, w) * smooth(0, 0.25, p.n - w), lead = 0.13 + 0.3 * busy, far = 5 - 1.7 * busy, o = [], z = slope(p, f);
            for (var i = 0; i <= 50; i++) { var u = i / 50; o.push(flat([f + TAU * lead * u, RW + (far - RW) * Math.pow(u, 1.5), z + 0.5 * u])); }
            return o;
        }
        // Rien ne passe sous la table.
        function calm(q, room) { var y = q[1] - AXIS; return y < -RW - 2 * R ? [q[0], AXIS - RW - 2 * R - room * (1 - Math.exp((y + RW + 2 * R) / room)), q[2]] : q; }
        function ridge(p, K1, w, k, leave, last) {
            var line = down(p, function (z) { return gathered(p, K1, SH, z); }, p.z + CUT + 0.08, p.w0 - EASE - 0.05, 0.12), room = Math.max(0.01, raise * k - 0.05);
            var m = Math.min(p.n, Math.floor(w + 1e-9)), u = Math.max(0, w - m), out = m ? centre(p, m) + HOOK[5][0] : 0, c = centre(p, m + 1), tail, front = out, open = 0;
            if (m === p.n || u === 0) tail = free(p, front, w);
            else {
                var a = Math.min(1, u / REACH), b = Math.max(0, (u - REACH) / (1 - REACH)), shut = smooth(0.1, 1, b), into = c + HOOK[0][0] - 0.25;
                front = out + (into - out) * a;
                // La boucle, ouverte puis de plus en plus serrée, et le bout qui la suit : il passe dessous quand elle devient plus courte que lui.
                var turned = function (q) { return [q[0] + front - into, q[1], q[2] + slope(p, front) - slope(p, into)]; };      // tant qu'on tourne, la boucle à venir suit
                var hook = curve([[into, RW, slope(p, into)]].concat(HOOK.map(function (h, i) { var q = via(p, c, h, 1), g = WIDE[i], x = 1 - shut; return [q[0] + g[0] * x, q[1] + g[2] * x, q[2] + g[1] * x * (m ? 1 : 0.3)]; })), 12).map(turned).map(flat);
                var rest = free(p, c + HOOK[5][0] + front - into, w), size = length(rest), tight = curve([[into, RW, slope(p, into)]].concat(HOOK.map(function (h) { return via(p, c, h, 1); })), 12).map(flat);
                open = b > 0 ? smooth(0, 0.3, b) * (1 + OPEN * (1 - smooth(0.5, 1, b))) : 0;
                tail = begin(hook.concat(rest.slice(1)), size + length(tight) * shut, 51);
                if (a < 1) { var swing = free(p, front, w), t = smooth(0.35, 1, a); var away = polar(swing), loop = polar(tail); tail = away.map(function (q, i) { return flat(mix(q, loop[i], t)); }); }
            }
            tail = tail.map(function (q) { return calm(q, room); });
            line = line.concat(curve(track(p, m + 1, open, front), 8).map(flat));
            if (leave > 0) {
                var put = resample(down(p, function (z) { return gathered(p, K1, SH, z); }, p.w1 + EASE, last, 0.12), 51);
                tail = tail.map(function (q, i) { var o = mix(q, put[i], leave); o[0] -= 0.6 * Math.sin(Math.PI * leave) * smooth(0, 6, i); return o; });
            }
            return line.concat(tail.slice(1));
        }
        // Le chamach une fois les tours faits, rangé avec son groupe.
        function wound(p, K1, tail) {
            var line = down(p, function (z) { return gathered(p, K1, SH, z); }, p.z + CUT + 0.08, p.w0 - EASE - 0.05, 0.12), n = p.n * 30;
            if (custom.ridge) line = line.concat(curve(track(p, p.n + 1, 0, centre(p, p.n) + HOOK[5][0]), 8).map(flat));
            else for (var i = 0; i <= n; i++) { var t = i / 30, a = Math.PI * (1 - 2 * t); line.push([Math.cos(a) * RW, AXIS + Math.sin(a) * RW, drop(p, t)]); }
            return line.concat(down(p, function (z) { return gathered(p, K1, SH, z); }, p.w1 + EASE + 0.1, tail, 0.12));
        }
        function place(p, list) { return list.map(function (q) { return [q[0], q[1], q[2] + p.z]; }); }
        function strand(j, points) { return { group: j < 4 ? 'A' : 'B', shamash: j === SH, points: points }; }
        function head(i, K1, j) { return place(parts[i], i ? K1[j].head.slice(from) : K1[j].head); }

        // Le geste des tours du morceau i. gather : 0 à 1, on rassemble les sept brins ; w : le nombre de tours faits ; leave : 0 à 1, on repose le chamach avec son groupe.
        // fan : l'étalement des bouts au départ (premier nœud). Toujours le même nombre de points, pour redessiner sans tout refaire.
        function winding(i, gather, w, leave, fan) {
            var p = parts[i], K1 = fan && fan.k > 0 ? tied(fan) : knot, k = gather * (1 - leave), a = p.z + CUT + 0.08;
            return K1.map(function (s, j) {
                var h = head(i, K1, j), last = p.next + ends[j], loose = function (z) { return s.tail(z - p.z); }, body;
                if (j !== SH) {
                    var late = gather * gather;
                    body = down(p, function (z) { return gather < 1 ? mix(loose(z), gathered(p, K1, j, z), late) : gathered(p, K1, j, z); }, a, last, (last - a) / 170);
                } else {
                    var n = custom.ridge ? Math.ceil((p.n * 6 + 24) / 0.1) : Math.ceil((p.n * 4.1 + 20) / 0.15);
                    body = resample((custom.ridge ? ridge : helix)(p, K1, w, k, leave, last), n);
                    if (gather < 1) { var rest = resample(down(p, loose, a, last, 0.12), n); var wide = 0.4 * Math.sin(Math.PI * Math.sqrt(gather)); body = body.map(function (q, m) { q = mix(rest[m], q, gather); q[0] -= wide * smooth(0, 6, m); return q; }); }
                }
                return strand(j, h.concat(body).map(function (q) { return rested(p, gather, lifted(p, k, q)); }));
            });
        }
        // Le morceau i terminé, sans les bouts : le nœud, ses tours, jusqu'au départ du nœud suivant.
        function segment(i) {
            var p = parts[i], stop = p.next + base;
            return knot.map(function (s, j) {
                return more(j, head(i, knot, j).concat(j === SH ? wound(p, knot, stop) : down(p, function (z) { return gathered(p, knot, j, z); }, p.z + CUT + 0.08, stop, 0.14)).map(function (q) { return rested(p, 1, q); }));
            });
        }
        // Un brin qui continue dans le morceau suivant : le dessin ne l'amincit pas au bout.
        function more(j, points) { var s = strand(j, points); s.more = true; return s; }
        // Le nœud i (0 à 4) à l'image t. until : les bouts prolongés jusque-là, tous à la même longueur.
        function tying(i, t, fan, until) {
            var z = i ? parts[i - 1].next : 0;
            return K.strands(K.pose(frames, t), fan).map(function (s, j) { var o = s.points.slice(i ? from : 0, until ? common : undefined).map(function (q) { return [q[0], q[1], q[2] + z]; }), e = o[o.length - 1];
                for (var k = 1; until && k <= 20; k++) o.push([e[0], e[1], e[2] + (until - e[2]) * k / 20]);
                return strand(j, o);
            });
        }
        return { parts: parts, last: z, winding: winding, segment: segment, tying: tying };
    }
    return { create: create, AXIS: AXIS, RW: RW, SLOTS: SLOTS };
}));
