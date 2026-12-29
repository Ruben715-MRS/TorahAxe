// Les dessins de « Sortie d'Égypte » : le garçon et la fille (debout, deux pas de course, inquiet, en prière, en chantant), les treize médaillons et les chars. Des SVG écrits ici, aucune image à charger.
// La tenue a été validée par Ruben : kippa, péot et tsitsit pour le garçon ; robe jusqu'aux chevilles et manches longues pour la fille (tsniout).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ExodusGameArt = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SKIN = '#f2c49a', HAIR = '#5a3620', SHOE = '#6b4428';
    // Le cadre commun à tous les personnages : les pieds sont en (0, 0).
    var BOX = { x: -94, y: -216, w: 196, h: 228 };

    var P = function (d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more || '') + '/>'; };
    var L = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    var C = function (x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (more || '') + '/>'; };
    var E = function (x, y, rx, ry, fill, more) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (more || '') + '/>'; };
    var R = function (x, y, w, h, fill, rx, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (more || '') + '/>'; };
    var turn = function (deg, x, y) { return ' transform="rotate(' + deg + ' ' + x + ' ' + y + ')"'; };

    // Le baluchon : des matsot qui dépassent d'un linge noué.
    function bundle(x, y) {
        var s = '<g transform="translate(' + x + ' ' + y + ')"><g transform="rotate(-12)">' + R(-17, -38, 32, 30, '#e9c789', 3, ' stroke="#c49a55" stroke-width="2"');
        [-9, 0, 9].forEach(function (i) { [-31, -23].forEach(function (j) { s += C(i - 1, j, 1.6, '#a9763a'); }); });
        s += '</g>' + P('M-24 -4 Q-30 26 0 28 Q30 26 24 -6 Q0 -18 -24 -4 Z', '#d9534a') + P('M-6 -12 L-14 -24 L0 -16 L12 -25 L8 -11 Z', '#b93d36');
        [[-10, 4], [6, 12], [12, -1], [-4, 18]].forEach(function (p) { s += C(p[0], p[1], 3, '#f6dcb8'); });
        return s + '</g>';
    }
    // `mood` : 'worried' (devant la mer), 'pray', 'sing' ; sinon, content.
    function face(mood) {
        var cheeks = E(-20, -147, 6, 4, '#ee9d8f') + E(20, -147, 6, 4, '#ee9d8f');
        if (mood === 'pray') return L('M-17 -157 q5 5 10 0', '#2a1c14', 3) + L('M7 -157 q5 5 10 0', '#2a1c14', 3) + cheeks + L('M-6 -142 Q0 -139 6 -142', '#8a3f30', 3);
        if (mood === 'sing') return L('M-17 -155 q5 -7 10 0', '#2a1c14', 3) + L('M7 -155 q5 -7 10 0', '#2a1c14', 3) + cheeks + P('M-10 -146 Q0 -127 10 -146 Q0 -142 -10 -146 Z', '#8a3f30');
        if (mood === 'worried') return C(-12, -157, 6, '#fff') + C(12, -157, 6, '#fff') + C(-12, -156, 3.6, '#2a1c14') + C(12, -156, 3.6, '#2a1c14')
            + L('M-19 -166 L-7 -171', '#3a2416', 3) + L('M19 -166 L7 -171', '#3a2416', 3) + E(0, -141, 4.5, 5.5, '#8a3f30');
        return C(-12, -157, 4.2, '#2a1c14') + C(12, -157, 4.2, '#2a1c14') + C(-10.6, -158.4, 1.4, '#fff') + C(13.4, -158.4, 1.4, '#fff') + cheeks + L('M-10 -144 Q0 -134 10 -144', '#8a3f30', 3);
    }
    function peah(x, y) { return L('M' + x + ' ' + y + ' q-9 6 0 12 q9 6 0 12 q-9 6 0 12 q8 5 0 11', HAIR, 6.5); }
    // Un bras plié : le trait sombre dessous fait le contour de la manche.
    function sleeve(d, c, edge) { return L(d, edge, 18) + L(d, c, 14); }

    // La tenue du garçon, la même que dans les jeux en 3D : tunique bleu-vert, talit katan blanc à rayures bleues par-dessus.
    var ROBE = '#1f8a92', ROBE_EDGE = '#14636a', ROBE_FAR = '#197780';
    function talit(d, stripes) { return P(d, '#f8f6ee', ' stroke="#c9c3b0" stroke-width="2"') + stripes.map(function (q) { return L(q, '#24407e', 2.6); }).join(''); }
    // Les tsitsit, qui dépassent du vêtement du garçon : les nœuds, puis les fils. `deg` : ils flottent vers l'arrière quand il court.
    function tsitsit(x, y, deg) {
        var thread = 'M0 0v14M0 14l-6 19M0 14l-2 21M0 14l2 21M0 14l6 19';
        var s = '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')">' + L(thread, '#8f8a78', 4.4) + L(thread, '#ffffff', 2.4);
        [3, 8, 13].forEach(function (k) { s += C(0, k, 3, '#ffffff', ' stroke="#8f8a78" stroke-width="1"'); });
        return s + '</g>';
    }

    // Les deux bras levés, coudes vers le bas : les mains ouvertes à hauteur d'épaule (la prière) ou au-dessus (le chant).
    function raised(mood, c, edge) {
        var pray = mood === 'pray';
        return [-1, 1].map(function (side) {
            var x = function (v) { return side * v; };
            var d = pray ? 'M' + x(27) + ' -115 L' + x(48) + ' -92 L' + x(44) + ' -118' : 'M' + x(27) + ' -115 L' + x(52) + ' -108 L' + x(58) + ' -135';
            return sleeve(d, c, edge) + C(x(pray ? 43 : 59), pray ? -126 : -143, 8.5, SKIN);
        }).join('');
    }
    // Le tambourin de Myriam : la peau tendue et ses cymbalettes.
    function tambourine(x, y) {
        var s = C(x, y, 21, '#f7e3b5', ' stroke="#a9763a" stroke-width="5"');
        [[-21, 0], [-11, -18], [11, -18], [21, 0], [11, 18], [-11, 18]].forEach(function (p) { s += C(x + p[0], y + p[1], 4.4, '#e0ac2b', ' stroke="#a9763a" stroke-width="1.5"'); });
        return s;
    }

    function boyFront(mood) {
        var hands = mood === 'pray' || mood === 'sing';
        var s = hands ? bundle(70, -30) : L('M28 -96 L62 -156', '#8a5a2c', 6) + bundle(66, -164);
        s += R(-24, -66, 20, 58, '#34466b', 6) + R(4, -66, 20, 58, '#34466b', 6) + E(-15, -6, 17, 8, SHOE) + E(15, -6, 17, 8, SHOE);
        s += P('M-31 -122 Q0 -134 31 -122 L38 -54 Q0 -45 -38 -54 Z', ROBE, ' stroke="' + ROBE_EDGE + '" stroke-width="2"') + R(-35, -82, 70, 9, '#f2c14e', 3)
            + talit('M-24 -125 L-11 -129 Q0 -112 11 -129 L24 -125 L27 -63 Q0 -56 -27 -63 Z', ['M-20 -124 L-23 -62', 'M-15 -125 L-17 -61', 'M20 -124 L23 -62', 'M15 -125 L17 -61']) + tsitsit(-24, -62, 5) + tsitsit(24, -62, -5);
        if (hands) s += raised(mood, ROBE, ROBE_EDGE);
        else s += L('M-28 -116 L-46 -72', ROBE_FAR, 18) + C(-49, -63, 8.5, SKIN) + L('M28 -116 L47 -92 L33 -96', ROBE_FAR, 17) + C(29, -97, 8.5, SKIN);
        s += R(-9, -134, 18, 14, SKIN) + C(-33, -154, 7, SKIN) + C(33, -154, 7, SKIN) + C(0, -158, 33, SKIN);
        s += P('M-34 -158 Q-37 -196 0 -194 Q37 -196 34 -158 Q27 -178 12 -180 Q0 -171 -12 -180 Q-27 -178 -34 -158 Z', HAIR);
        s += P('M-24 -183 Q0 -214 24 -183 Q0 -193 -24 -183 Z', '#f3eee2', ' stroke="#c9c3b0" stroke-width="3"') + L('M-12 -196 Q0 -201 12 -196', '#c9c3b0', 2);
        return s + face(mood) + peah(-31, -164) + peah(31, -164);
    }

    function girlFront(mood) {
        var hands = mood === 'pray' || mood === 'sing';
        var s = (hands ? bundle(70, -30) : L('M28 -96 L62 -156', '#8a5a2c', 6) + bundle(66, -164)) + E(0, -152, 40, 43, HAIR) + E(-15, -4, 15, 7, SHOE) + E(15, -4, 15, 7, SHOE);
        s += P('M-29 -122 Q0 -134 29 -122 L33 -90 L54 -11 Q0 3 -54 -11 L-33 -90 Z', '#8d3f8e') + L('M-48 -24 Q0 -10 48 -24', '#f2b134', 4) + R(-33, -95, 66, 8, '#f2b134', 3);
        if (!hands) s += L('M-27 -115 L-46 -72', '#a14da2', 17) + C(-49, -63, 8, SKIN) + L('M27 -115 L47 -92 L33 -96', '#a14da2', 16) + C(29, -97, 8, SKIN);
        s += R(-9, -134, 18, 13, SKIN) + L('M-14 -125 Q0 -114 14 -125', '#fff6e8', 5) + C(0, -158, 33, SKIN);
        s += P('M-34 -156 Q-37 -197 0 -194 Q37 -197 34 -156 Q22 -184 -4 -180 Q-22 -176 -34 -156 Z', HAIR) + L('M-31 -176 Q0 -200 31 -176', '#f2b134', 5);
        [-1, 1].forEach(function (side) {
            [[36, -142], [39, -129], [40, -116]].forEach(function (p, k) { s += E(side * p[0], p[1], 8.5 - k * 0.6, 9, HAIR); });
            s += E(side * 40, -105, 8, 4, '#f2b134') + L('M' + (side * 40) + ' -102 l' + (side * 3) + ' 10', HAIR, 7);
        });
        // Les mains après les tresses et le visage, pour passer devant ; le tambourin sous la main qui le tient.
        if (hands) s += (mood === 'sing' ? tambourine(-64, -163) : '') + raised(mood, '#a14da2', '#6d2e6e');
        return s + face(mood);
    }

    // De profil, vers la droite. La patte de cheveux descend devant l'oreille : la péa en part.
    function profileHead(girl) {
        var s = '';
        if (girl) {
            [[-22, -146], [-33, -137], [-44, -130], [-55, -126]].forEach(function (p, k) { s += E(p[0], p[1], 10 - k, 8.5 - k * 0.6, HAIR); });
            s += E(-59, -125, 4, 6, '#f2b134') + L('M-62 -125 l-10 3', HAIR, 6);
        }
        s += C(8, -157, 32, SKIN) + C(39, -152, 6, SKIN);
        if (girl) {
            s += P('M39 -170 Q30 -197 2 -191 Q-30 -184 -26 -148 Q-20 -128 -4 -130 Q-6 -160 10 -172 Q24 -166 39 -170 Z', HAIR) + L('M-12 -154 Q-15 -185 13 -191', '#f2b134', 5);   // de profil, le serre-tête monte de derrière l'oreille au sommet du crâne
        } else {
            s += P('M38 -172 Q28 -196 2 -190 Q-28 -184 -25 -150 Q-20 -132 -6 -134 Q-6 -158 4 -170 L8 -159 Q13 -154 18 -160 L19 -172 Q29 -169 38 -172 Z', HAIR);
            s += P('M-17 -180 Q-4 -209 27 -188 Q4 -192 -17 -180 Z', '#f3eee2', ' stroke="#c9c3b0" stroke-width="3"');
            s += C(-2, -153, 7, SKIN) + peah(13, -163);
        }
        return s + C(25, -159, 4.2, '#2a1c14') + C(26.4, -160.4, 1.4, '#fff') + E(23, -146, 6, 4, '#ee9d8f') + L('M25 -141 Q32 -136 37 -142', '#8a3f30', 3);
    }

    // Les bras d'un coureur : le coude pointe vers l'arrière, l'avant-bras revient vers l'avant ; la main de devant tient le bâton posé sur l'épaule.
    function farArm(step, c, edge) {
        return step ? sleeve('M-4 -113 L-13 -91 L3 -78', c, edge) + C(7, -75, 7.5, SKIN) : sleeve('M-6 -113 L-36 -99 L-40 -79', c, edge) + C(-41, -73, 7.5, SKIN);
    }
    function nearArm(c, edge) { return L('M23 -96 L-50 -160', '#8a5a2c', 6) + sleeve('M-2 -113 L1 -89 L20 -95', c, edge) + C(25, -97, 8, SKIN); }

    function boyRun(step) {
        var s = bundle(-54, -164) + farArm(step, ROBE_FAR, ROBE_EDGE);
        if (step) {
            s += L('M0 -66 L13 -43 L-9 -29', '#2a3a5a', 18) + E(-13, -27, 9, 15, SHOE, turn(50, -13, -27));
            s += L('M2 -66 L3 -39 L1 -14', '#34466b', 18) + E(7, -8, 16, 8, SHOE);
        } else {
            s += L('M-8 -66 L-30 -40 L-52 -30', '#2a3a5a', 18) + E(-58, -29, 9, 15, SHOE, turn(25, -58, -29));
            s += L('M6 -66 L32 -44 L30 -14', '#34466b', 18) + E(36, -8, 16, 8, SHOE);
        }
        s += P('M-18 -124 Q4 -137 22 -122 L20 -60 Q-2 -52 -24 -62 Z', ROBE, ' stroke="' + ROBE_EDGE + '" stroke-width="2"') + R(-23, -82, 45, 9, '#f2c14e', 3)
            + talit('M-12 -126 Q3 -133 16 -125 L15 -68 Q-2 -62 -18 -69 Z', ['M-8 -127 L-13 -67', 'M-3 -128 L-8 -66', 'M12 -126 L11 -67', 'M7 -128 L6 -66']) + tsitsit(-15, -67, step ? 18 : 38) + tsitsit(12, -66, step ? 8 : 24);
        return s + nearArm(ROBE, ROBE_EDGE) + profileHead(false);
    }

    function girlRun(step) {
        var s = bundle(-52, -162) + farArm(step, '#7c357d', '#642a65');
        s += step ? E(15, -6, 15, 7, SHOE) + E(-20, -12, 13, 7, SHOE, turn(20, -20, -12)) : E(34, -8, 15, 7, SHOE) + E(-50, -18, 13, 7, SHOE, turn(25, -50, -18));
        if (step) s += P('M-17 -124 Q4 -136 21 -122 L23 -90 Q33 -52 34 -13 Q0 2 -40 -17 Q-28 -56 -21 -90 Z', '#8d3f8e') + L('M-34 -26 Q0 -9 32 -23', '#f2b134', 4);
        else s += P('M-17 -124 Q4 -136 21 -122 L23 -90 Q40 -52 44 -14 Q4 4 -60 -22 Q-30 -54 -21 -90 Z', '#8d3f8e') + L('M-52 -30 Q0 -8 41 -24', '#f2b134', 4);
        s += R(-21, -95, 44, 8, '#f2b134', 3);
        return s + nearArm('#a14da2', '#6d2e6e') + profileHead(true);
    }

    var HEROES = {
        boy: { front: boyFront(), run1: boyRun(0), run2: boyRun(1), worried: boyFront('worried'), pray: boyFront('pray'), sing: boyFront('sing') },
        girl: { front: girlFront(), run1: girlRun(0), run2: girlRun(1), worried: girlFront('worried'), pray: girlFront('pray'), sing: girlFront('sing') }
    };

    // Les treize médaillons, sur une case de 64.
    var ICONS = {
        blood: P('M32 6Q52 33 52 44a20 18 0 0 1-40 0Q12 33 32 6Z', '#c0392b') + L('M22 44q0 9 8 11', '#f0a79e', 4),
        frogs: E(32, 40, 20, 15, '#5fb441') + E(32, 46, 11, 7, '#d9ecb0') + C(22, 22, 9, '#5fb441') + C(42, 22, 9, '#5fb441') + C(22, 22, 5, '#fff') + C(42, 22, 5, '#fff') + C(23, 23, 2.6, '#1c1c1c') + C(43, 23, 2.6, '#1c1c1c') + L('M21 34q11 8 22 0', '#2f6a22', 2.4),
        lice: [[20, 20], [43, 29], [23, 45]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + L('M-11-6l6 4M-12 1h7M-11 8l6-4M11-6l-6 4M12 1h-7M11 8l-6-4', '#3a2a20', 2) + E(0, 1, 6, 8, '#7a4a28') + C(0, -8, 3.5, '#3a2a20') + '</g>'; }).join(''),
        beasts: C(32, 34, 25, '#a8601f') + C(32, 35, 17, '#f3c56b') + C(19, 17, 6, '#a8601f') + C(45, 17, 6, '#a8601f') + C(26, 31, 2.8, '#222') + C(38, 31, 2.8, '#222') + P('M27 38h10l-5 6z', '#5a3418') + L('M32 44v3q-4 4-8 1M32 47q4 4 8 1', '#5a3418', 2),
        pestilence: L('M13 18q-6-8 0-13M51 18q6-8 0-13', '#c9a46a', 4) + E(12, 24, 8, 4, '#f1ebdd') + E(52, 24, 8, 4, '#f1ebdd') + E(32, 30, 18, 20, '#f1ebdd') + P('M17 22q8-9 14-1q-4 9-14 1z', '#6b584c') + E(32, 46, 14, 10, '#d9b0a8') + L('M22 31q4 4 8 0M36 31q4 4 8 0', '#3a2a20', 2.4) + C(27, 46, 2, '#7a4a48') + C(37, 46, 2, '#7a4a48'),
        boils: P('M18 58V36l-8-10q-1-6 6-5l6 7V10q3-6 7 0v17V7q4-6 8 0v20V9q4-6 8 0v20v-13q4-5 7 0v26q0 14-9 16z', '#f2c49a') + [[24, 40], [37, 36], [43, 47], [30, 50], [34, 15], [25, 16]].map(function (p) { return C(p[0], p[1], 3.2, '#d9443a'); }).join(''),
        hail: E(22, 22, 14, 11, '#8a9bb5') + E(38, 17, 15, 13, '#8a9bb5') + E(33, 26, 23, 10, '#8a9bb5') + [[18, 45], [32, 53], [46, 43]].map(function (p) { return C(p[0], p[1], 5, '#fff', ' stroke="#6f8cb4" stroke-width="2.4"'); }).join(''),
        locusts: L('M24 40l-10 16M34 42l-2 14M42 40l8 14M22 34l-14-16l18 12', '#3f7a2c', 3.5) + E(31, 36, 19, 9, '#6fae3c') + P('M18 32q14-18 30-2q-14 2-30 2z', '#a6cf6a') + C(48, 30, 9, '#6fae3c') + C(50, 28, 2.6, '#1c1c1c') + L('M50 22q2-12 10-14M53 23q6-8 10-6', '#3f7a2c', 2),
        darkness: C(32, 32, 27, '#1b2036', ' stroke="#7a84ad" stroke-width="2.5"') + C(24, 24, 1.6, '#4a5378') + C(44, 40, 1.6, '#4a5378') + C(20, 42, 1.2, '#4a5378') + C(42, 20, 1.2, '#4a5378') + P('M38 20a14 14 0 1 0 6 20a11 11 0 0 1-6-20z', '#2f3760'),
        firstborn: R(10, 8, 44, 50, '#c9a46a', 3) + R(19, 18, 26, 40, '#5a3a24', 2) + R(10, 8, 44, 8, '#b23b32', 2) + R(12, 16, 5, 30, '#b23b32', 2) + R(47, 16, 5, 30, '#b23b32', 2) + C(39, 39, 2, '#e0ac2b'),
        chariot: L('M26 45L48 38', '#6b4428', 3) + C(17, 47, 11, 'none', ' stroke="#6b4428" stroke-width="4"') + L('M17 36v22M6 47h22', '#6b4428', 2.4) + P('M6 42V27q13-6 24 6v9Z', '#8a5a2c') + C(17, 16, 6, '#6b4428') + L('M17 22v10M17 25l12 5', '#6b4428', 5) + E(45, 37, 13, 8, '#7a5230') + L('M52 35L57 22', '#7a5230', 8) + E(59, 21, 6, 4, '#7a5230') + L('M38 42l-5 14M43 43l1 14M50 42l8 11M55 40l8 5M32 33q-6 0-6 9', '#7a5230', 3.5),
        exodus: R(10, 12, 44, 40, '#e9c789', 5, ' stroke="#c49a55" stroke-width="3"') + [20, 32, 44].map(function (x) { return [22, 32, 42].map(function (y) { return C(x, y, 2.4, '#a9763a'); }).join(''); }).join(''),
        sea: P('M4 56V18q10-12 18 0q6 10 2 38z', '#2f7fc4') + P('M60 56V18q-10-12-18 0q-6 10-2 38z', '#2f7fc4') + P('M27 30h10l7 26H20z', '#e9c98a') + L('M7 20q8-8 14 2M57 20q-8-8-14 2', '#e9f6ff', 3),
        sinai: P('M4 56L26 24q6-7 12 0l22 32z', '#97745a') + E(24, 24, 11, 6, '#fbfbfd') + E(35, 18, 13, 8, '#fbfbfd') + E(45, 25, 10, 6, '#fbfbfd') + L('M32 8V3M18 12l-4-4M46 12l4-4', '#e0ac2b', 3)
    };

    function url(markup) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup); }
    function hero(kind, pose) {
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + BOX.x + ' ' + BOX.y + ' ' + BOX.w + ' ' + BOX.h + '" width="' + (BOX.w * 2) + '" height="' + (BOX.h * 2) + '">' + HEROES[kind][pose] + '</svg>';
    }
    function icon(id) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">' + ICONS[id] + '</svg>'; }

    return {
        BOX: BOX, KINDS: ['boy', 'girl'], POSES: ['front', 'run1', 'run2', 'worried', 'pray', 'sing'], hero: hero, icon: icon,
        heroSrc: function (kind, pose) { return url(hero(kind, pose)); },
        iconSrc: function (id) { return url(icon(id)); },
        // La vignette de l'onglet « Jouer » (cadre 120 × 70) : les deux enfants courent devant une pyramide.
        card: function () {
            return '<path d="M20 66L58 14l38 52z" fill="#d9ae66"/><path d="M58 14l38 52H68z" fill="#b98a45"/><circle cx="100" cy="14" r="8" fill="#ffd25a"/>'
                + '<g transform="translate(36 68) scale(.29)">' + HEROES.boy.run1 + '</g><g transform="translate(86 68) scale(.29)">' + HEROES.girl.run1 + '</g>';
        }
    };
}));
