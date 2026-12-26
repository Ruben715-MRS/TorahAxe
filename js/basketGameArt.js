// =========================================================================
// === TORAHAXE — LES DESSINS DES ALIMENTS DU JEU « LES PANIERS » (SVG écrit par le code, sans DOM) ===
// =========================================================================
// Un dessin par aliment de js/blessGameCore.js (ASKED), dans un carré de 120 sur 120, au même trait. Aucune image ni police : quelques centaines
// d'octets par aliment, les mêmes sur tous les appareils. Les quadrupèdes (agneau, bœuf, veau) ont tous le dessin de la viande, sans os.
// Aucun dessin ne mêle viande et laitage. tests/basketGameArt.test.js vérifie qu'aucun aliment n'est oublié.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.BasketGameArt = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var K = '#3b2a20';
    var S = ' stroke="' + K + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';

    // --- Les briques : forme pleine, rond, ellipse, rectangle (avec contour) ; trait, points (sans contour).
    function P(d, fill) { return '<path d="' + d + '" fill="' + fill + '"' + S + '/>'; }
    function C(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + S + '/>'; }
    function E(x, y, rx, ry, fill, turn) {
        return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + S + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : '') + '/>';
    }
    function R(x, y, w, h, r, fill, turn) {
        return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + fill + '"' + S + (turn ? ' transform="rotate(' + turn + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')"' : '') + '/>';
    }
    function L(d, color, width) { return '<path d="' + d + '" fill="none" stroke="' + (color || K) + '" stroke-width="' + (width || 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function F(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
    function D(points, r, fill) { return points.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + fill + '"/>'; }).join(''); }
    function shine(x, y) { return '<path d="M' + x + ' ' + (y + 14) + ' C' + (x + 2) + ' ' + (y + 6) + ' ' + (x + 7) + ' ' + (y + 2) + ' ' + (x + 14) + ' ' + y + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/>'; }
    function leaf(x, y) { return P('M' + x + ' ' + y + ' c6 -12 22 -12 26 -8 c-4 12 -18 14 -26 8z', '#5aa84a'); }

    // --- Les familles de formes.
    function round(color, r) { r = r || 40; return C(60, 66, r, color) + L('M60 ' + (66 - r) + ' c0 -8 2 -13 7 -17') + leaf(65, 66 - r - 6) + shine(60 - r * 0.65, 66 - r * 0.65); }
    function appleShape(color) {
        return P('M60 34 C48 24 18 26 18 58 C18 88 38 108 50 106 C55 105 57 103 60 103 C63 103 65 105 70 106 C82 108 102 88 102 58 C102 26 72 24 60 34Z', color)
            + L('M60 34 C60 24 62 17 68 12') + leaf(66, 22) + shine(32, 40);
    }
    function citrus(color, r) { return round(color, r) + D([[48, 82], [68, 90], [80, 70], [62, 66], [76, 52]], 1.6, '#b96a10'); }
    function cut(skin, flesh, center) {   // un fruit coupé en deux, le noyau au milieu
        return E(60, 64, 38, 44, skin) + F('M60 28 C38 28 30 48 30 66 C30 88 44 100 60 100 C76 100 90 88 90 66 C90 48 82 28 60 28Z', flesh) + center;
    }
    function shell(color, lines) { return E(60, 62, 34, 42, color) + L('M60 22 C52 44 68 72 60 102', K, 2.5) + L(lines || 'M42 40 C50 50 40 62 46 76 M78 40 C70 52 82 66 74 84', K, 2); }
    function sticks(color, list) { return list.map(function (s) { return R(s[0], s[1], s[2], s[3], s[2] / 2, color, s[4]); }).join(''); }
    function bowl(content, color) { return content + P('M16 66 H104 C102 90 86 104 60 104 C34 104 18 90 16 66Z', color || '#4f86c6') + L('M30 80 C36 90 44 95 52 97', '#fff', 4); }
    function mound(color, dots, dot) { return bowl(P('M22 68 C24 44 44 34 60 34 C78 34 96 46 98 68Z', color) + (dots ? D(dots, 2.6, dot) : '')); }
    function plate(content) { return E(60, 84, 50, 18, '#e9eef5') + content; }
    var GRAINS = [[40, 56], [52, 46], [66, 44], [78, 54], [58, 60], [70, 62], [46, 64], [84, 63], [62, 52], [34, 63]];
    function fish(body, belly, extra) {
        return P('M14 60 C30 30 70 28 90 56 L108 40 L104 60 L108 80 L90 64 C70 92 30 90 14 60Z', body) + F('M20 64 C36 80 66 82 84 64 C62 72 38 72 20 64Z', belly)
            + C(32, 54, 4, '#fff') + D([[32, 54]], 2, K) + L('M46 44 C54 54 54 66 46 76', K, 2.5) + (extra || '');
    }
    function steak() {
        return P('M20 52 C26 28 56 20 80 28 C104 36 112 60 100 78 C90 94 70 90 56 96 C38 104 14 94 14 76 C14 66 17 62 20 52Z', '#f4d9c6')
            + F('M29 56 C34 39 56 32 76 37 C95 43 100 60 91 73 C83 84 67 80 53 86 C39 93 24 86 24 75 C24 68 27 63 29 56Z', '#c23a3f')
            + L('M40 66 C48 62 52 70 62 66 M58 46 C66 50 70 44 80 49 M44 79 C50 76 54 79 58 77 M70 66 C74 63 79 68 84 65', '#f3b9ae', 3.5);
    }
    function drumstick(color) {
        return R(72, 76, 34, 13, 6, '#fff6e8', 42) + C(101, 94, 7, '#fff6e8') + C(94, 101, 7, '#fff6e8')
            + P('M22 36 C34 14 72 16 84 42 C94 64 86 82 76 86 C62 92 26 80 20 62 C18 54 18 44 22 36Z', color) + shine(32, 32);
    }
    function glass(liquid, extra) { return P('M32 22 H88 L80 104 H40Z', '#eef6fb') + F('M37 44 H83 L77 101 H43Z', liquid) + (extra || '') + shine(44, 52); }
    function bottle(body, cap, label, inside) {
        return R(50, 10, 20, 16, 4, cap) + P('M52 24 H68 V40 C68 48 84 50 84 62 V102 C84 107 80 110 75 110 H45 C40 110 36 107 36 102 V62 C36 50 52 48 52 40Z', body)
            + R(42, 66, 36, 26, 4, label || '#fff6e8') + (inside || '') + shine(42, 46);
    }
    function loaf(crust, inside, extra) {
        return P('M14 62 C12 38 34 26 60 26 C86 26 108 38 106 62 C106 70 101 73 98 74 L98 92 C98 97 94 100 89 100 L31 100 C26 100 22 97 22 92 L22 74 C19 73 14 70 14 62Z', crust)
            + F('M30 92 L30 70 C26 68 22 66 22 60 C23 45 40 35 60 35 C80 35 97 45 98 60 C98 66 94 68 90 70 L90 92Z', inside) + (extra || '');
    }
    function sandwich(filling) {
        return P('M14 88 L60 24 L106 88 Z', '#f6d597') + L('M14 88 L60 24 L106 88', '#d99441', 6) + P('M12 88 H108 L106 96 H14Z', '#5aa84a') + filling + R(14, 98, 92, 10, 4, '#f6d597');
    }
    function slice(sponge, icing, extra) {   // une part de gâteau
        return P('M16 54 L78 30 L104 52 L104 92 L16 92Z', sponge) + P('M16 54 L78 30 L104 52 L42 54Z', icing) + L('M17 72 H103', icing, 7) + (extra || '');
    }
    function ring(dough, icing) {
        return C(60, 62, 42, dough) + (icing ? F('M60 26 C84 26 98 42 96 62 C94 70 86 66 82 74 C76 86 66 76 58 86 C48 96 40 82 34 80 C24 74 24 62 24 58 C28 38 42 26 60 26Z', icing) : '') + C(60, 62, 13, '#fff');
    }

    var ART = {
        // --- Haets.
        'Abricot': function () { return round('#f59a32') + L('M60 28 C46 46 46 84 60 104', '#c96f14', 3); },
        'Amande': function () { return P('M60 14 C92 38 96 80 60 106 C24 80 28 38 60 14Z', '#c98a4b') + D([[50, 48], [68, 54], [56, 66], [70, 74], [48, 76], [60, 88], [62, 38]], 2.2, '#8a5a2b'); },
        'Cerise': function () { return L('M38 74 C44 40 56 22 76 12 M82 70 C76 44 72 26 76 12', '#4c7a34', 4) + leaf(76, 14) + C(38, 84, 22, '#c4213b') + C(82, 80, 22, '#c4213b') + shine(25, 70) + shine(69, 66); },
        'Clémentine': function () { return citrus('#f7941d', 32); },
        'Datte': function () { return E(60, 62, 24, 46, '#8a4b22', 28) + L('M48 48 C58 56 56 72 66 84 M62 36 C70 48 66 54 76 62', '#c98a4b', 3) + C(82, 22, 6, '#d9b36a'); },
        'Figue': function () { return P('M60 18 C62 32 96 48 96 76 C96 96 80 106 60 106 C40 106 24 96 24 76 C24 48 58 32 60 18Z', '#6f3b6e') + L('M60 34 C48 54 42 78 48 100 M62 34 C74 54 80 78 72 100', '#a96aa6', 3); },
        'Grenade': function () {
            return P('M46 30 L40 10 L52 18 L60 8 L68 18 L80 10 L74 30Z', '#b32c3c') + C(60, 66, 42, '#c5313f') + P('M60 66 L96 48 C104 62 102 84 88 96Z', '#f7dcc0')
                + D([[84, 64], [92, 72], [83, 76], [90, 83], [93, 61]], 4.6, '#d81f4a') + shine(32, 36);
        },
        'Mandarine': function () { return citrus('#f57c14', 36) + L('M46 40 C54 34 66 34 74 40', '#c96f14', 2.5); },
        'Mangue': function () { return P('M30 40 C48 14 98 26 100 60 C102 92 66 112 40 98 C16 86 16 60 30 40Z', '#f4a62a') + F('M36 40 C50 24 80 24 90 40 C72 36 52 40 36 40Z', '#d8442f') + leaf(60, 24) + shine(32, 50); },
        'Nashi': function () { return round('#e8c873') + D([[44, 60], [58, 80], [74, 58], [82, 78], [66, 44], [50, 92], [70, 94], [40, 78]], 1.8, '#9c7a35'); },
        'Noisette': function () { return P('M28 58 C28 34 44 22 60 14 C76 22 92 34 92 58 C92 80 76 92 60 94 C44 92 28 80 28 58Z', '#b06a2c') + P('M24 70 L34 76 L42 68 L51 80 L60 70 L69 80 L78 68 L86 76 L96 70 C96 96 80 110 60 110 C40 110 24 96 24 70Z', '#8fae4a') + shine(40, 36); },
        'Noix': function () { return C(60, 62, 42, '#c48a4e') + L('M60 20 V104', K, 3) + L('M50 32 C34 38 50 48 36 54 C28 62 46 66 36 74 C34 86 48 84 50 94 M70 32 C86 38 70 48 84 54 C92 62 74 66 84 74 C86 86 72 84 70 94', '#8a5a2b', 3); },
        'Noix de cajou': function () { return P('M40 18 C78 10 104 40 100 70 C96 100 62 114 36 98 C22 88 26 74 40 74 C54 76 66 74 68 60 C70 48 56 46 44 44 C26 40 24 22 40 18Z', '#e9c48a') + shine(52, 20); },
        'Noix de coco': function () { return C(60, 62, 44, '#7a4a25') + C(60, 62, 33, '#fff8ee') + C(60, 62, 21, '#e9dcc6') + L('M22 40 l-7 -4 M98 40 l7 -4 M22 86 l-7 4 M98 86 l7 4', '#7a4a25', 3); },
        'Noix de pécan': function () { return E(60, 62, 28, 46, '#a35a24', 24) + L('M76 24 C58 46 62 74 44 100', K, 3) + L('M62 32 C48 46 56 56 42 68 M80 50 C66 64 74 76 60 90', '#6e3a14', 3); },
        'Olives mûres ou préparées': function () { return L('M20 34 C50 14 80 22 104 40', '#4c7a34', 4) + leaf(48, 24) + E(40, 74, 20, 27, '#4a3a52', 14) + E(82, 72, 20, 27, '#7d8f35', -12) + shine(30, 56) + shine(72, 54); },
        'Orange': function () { return citrus('#f7941d', 42); },
        'Pamplemousse': function () {
            return C(60, 64, 46, '#f6c544') + C(60, 64, 37, '#fbe3c8') + C(60, 64, 32, '#f26b6b')
                + L('M60 32 V96 M28 64 H92 M37 41 L83 87 M83 41 L37 87', '#fbe3c8', 3) + C(60, 64, 5, '#fbe3c8');
        },
        'Pêche': function () { return round('#f58a5b') + L('M60 28 C76 44 76 84 60 104', '#c4503a', 3) + F('M80 48 C94 60 92 86 76 96 C86 80 88 64 80 48Z', '#d9434a'); },
        'Pistache': function () { return E(60, 64, 30, 42, '#e8d3a6') + P('M60 26 C46 44 46 84 60 102 C74 84 74 44 60 26Z', '#9fbf4a') + L('M54 50 C58 58 56 70 58 82', '#7a4a6e', 3); },
        'Poire': function () { return P('M60 26 C76 26 74 48 82 58 C96 74 98 108 60 108 C22 108 24 74 38 58 C46 48 44 26 60 26Z', '#c3d149') + L('M60 26 C60 18 62 14 68 8') + leaf(64, 18) + shine(36, 72); },
        'Pomme': function () { return appleShape('#e0393e'); },
        'Prune': function () { return round('#6b4aa0') + L('M60 28 C48 48 48 84 60 104', '#3f2b68', 3); },
        'Pruneau': function () { return E(60, 64, 32, 44, '#4a2545', 18) + L('M46 38 C58 48 50 58 62 66 M70 44 C76 56 66 62 74 76 M46 74 C56 78 52 88 62 94', '#8c5a86', 3); },
        'Raisin sec': function () {
            var r = function (x, y, a) { return E(x, y, 13, 19, '#7a3f24', a) + L('M' + (x - 4) + ' ' + (y - 9) + ' c8 5 -6 10 3 17', '#b9795a', 2.5); };
            return r(38, 46, -35) + r(78, 40, 30) + r(60, 72, 10) + r(32, 88, 60) + r(90, 82, -50);
        },

        // --- Haadama.
        'Ananas': function () {
            return P('M46 44 L34 14 L52 26 L60 6 L68 26 L86 14 L74 44Z', '#4c9a3f') + E(60, 76, 30, 36, '#f2b52b')
                + L('M36 60 L76 108 M46 46 L88 94 M84 60 L44 108 M74 46 L32 94', '#b97a10', 2.5);
        },
        'Artichaut': function () {
            return R(52, 92, 16, 20, 4, '#8aa84a') + P('M24 56 C24 92 44 100 60 100 C76 100 96 92 96 56 C96 34 76 14 60 10 C44 14 24 34 24 56Z', '#7d9a45')
                + L('M24 62 C36 66 44 78 46 92 M96 62 C84 66 76 78 74 92 M36 40 C48 44 58 58 60 78 C62 58 72 44 84 40 M60 12 C52 22 50 30 52 40 M60 12 C68 22 70 30 68 40', '#46601f', 3);
        },
        'Asperge': function () {
            var one = function (x, a) { return R(x, 30, 13, 82, 6, '#8fbb4d', a) + P('M' + x + ' 36 C' + (x - 1) + ' 20 ' + (x + 6) + ' 10 ' + (x + 7) + ' 8 C' + (x + 8) + ' 10 ' + (x + 15) + ' 20 ' + (x + 13) + ' 36Z', '#6a8f3a'); };
            return one(34, -6) + one(72, 6) + one(53, 0) + R(30, 74, 60, 11, 4, '#d9b36a');
        },
        'Aubergine': function () { return P('M76 32 C96 46 96 82 74 100 C52 116 20 104 22 82 C24 62 44 66 56 52 C62 44 64 32 76 32Z', '#5b2d73') + P('M62 36 C66 22 78 22 80 24 L84 10 L94 16 L86 28 C94 32 94 42 92 48 C84 36 74 40 62 36Z', '#5aa84a') + shine(30, 74); },
        'Betterave': function () { return L('M60 42 C52 26 38 22 34 10 M60 42 C62 24 70 18 82 12', '#a3284e', 5) + leaf(22, 14) + leaf(72, 14) + P('M60 40 C90 40 100 60 92 78 C84 94 68 96 62 112 C56 96 36 94 28 78 C20 60 30 40 60 40Z', '#8e1f4e') + shine(36, 56); },
        'Brocolis': function () { return P('M48 66 H72 L76 108 H44Z', '#a8c96a') + C(34, 54, 20, '#3f8a3a') + C(86, 54, 20, '#3f8a3a') + C(48, 36, 22, '#4c9a43') + C(74, 36, 22, '#4c9a43') + C(60, 58, 21, '#57a84c') + D([[30, 50], [48, 30], [72, 40], [86, 56], [58, 60]], 2.5, '#2c6328'); },
        'Cacahuète': function () { return P('M42 16 C62 8 78 22 74 40 C72 50 76 56 86 64 C102 78 92 106 68 108 C46 110 34 90 42 74 C46 66 44 60 36 52 C22 40 26 22 42 16Z', '#d9a860') + L('M40 30 l8 8 M58 24 l-6 8 M62 76 l8 8 M80 82 l-8 10 M54 90 l8 6', '#9c6f2e', 3); },
        'Cantaloup': function () { return C(60, 62, 44, '#d8c58e') + L('M60 18 C38 34 38 90 60 106 M60 18 C82 34 82 90 60 106 M22 42 C44 54 76 54 98 42 M22 84 C44 72 76 72 98 84', '#f6eccb', 3) + P('M60 62 L96 88 C86 102 74 108 58 106Z', '#f7a14a'); },
        'Carotte cuite': function () {
            var disc = function (x, y) { return E(x, y, 23, 18, '#f28a1e') + E(x, y, 10, 7.5, '#f8ab4f'); };
            return L('M44 30 c-6 -8 6 -10 0 -18 M74 26 c-6 -8 6 -10 0 -18', '#9aa7b5', 4) + plate(disc(38, 72) + disc(82, 74) + disc(60, 54));
        },
        'Céleri': function () { return sticks('#b7d77a', [[36, 36, 15, 76, -10], [70, 36, 15, 76, 10], [53, 34, 15, 80, 0]]) + C(32, 32, 14, '#4c9a43') + C(90, 32, 14, '#4c9a43') + C(60, 24, 17, '#57a84c'); },
        'Chips': function () { var c = function (x, y, a) { return E(x, y, 30, 22, '#f4c64f', a) + D([[x - 10, y - 4], [x + 8, y + 6], [x + 6, y - 8], [x - 4, y + 9]], 2, '#c98f1d'); }; return c(42, 46, -28) + c(78, 58, 22) + c(52, 86, 8); },
        'Chou fleur': function () { return P('M16 62 C18 92 40 108 60 108 C80 108 102 92 104 62 C88 70 80 82 60 82 C40 82 32 70 16 62Z', '#6fa84c') + C(36, 56, 19, '#fbf3dc') + C(84, 56, 19, '#fbf3dc') + C(48, 40, 20, '#fdf7e6') + C(74, 40, 20, '#fdf7e6') + C(60, 62, 21, '#fbf3dc'); },
        'Chou rouge': function () { return C(60, 62, 44, '#7d3f86') + L('M60 106 C58 80 60 50 60 26 M60 72 C46 62 40 48 40 34 M60 84 C78 74 86 58 84 42 M60 94 C40 90 28 76 24 62', '#d9b3df', 3.5); },
        'Concombre': function () { return R(12, 32, 92, 30, 15, '#3f8a3a', -16) + D([[36, 56], [56, 46], [76, 40], [88, 46]], 2.2, '#a8d08a') + C(70, 84, 24, '#3f8a3a') + C(70, 84, 17, '#dff0c4') + D([[70, 76], [63, 87], [77, 87]], 2.8, '#a8c96a'); },
        'Courgette': function () { return P('M20 92 C14 82 22 74 38 64 C58 50 72 30 90 26 C104 24 106 40 96 52 C80 72 64 80 46 94 C36 102 24 100 20 92Z', '#6fae43') + L('M32 86 C54 72 72 56 90 38 M42 92 C62 80 80 64 94 46', '#c6e39a', 3) + R(92, 12, 14, 18, 4, '#b7975a', 40); },
        'Epinard': function () { var f = function (d) { return P(d, '#3d8b3d'); }; return f('M58 100 C20 92 12 56 24 30 C50 34 66 64 58 100Z') + f('M62 100 C100 92 108 56 96 30 C70 34 54 64 62 100Z') + P('M60 100 C34 72 40 34 60 12 C80 34 86 72 60 100Z', '#4fa347') + L('M60 112 V40 M60 62 L50 48 M60 76 L72 60 M54 90 L34 52 M66 90 L86 52', '#cde8a8', 3); },
        'Fenouil': function () { return sticks('#c9e29a', [[34, 14, 12, 52, -22], [74, 14, 12, 52, 22], [54, 8, 12, 56, 0]]) + L('M34 18 l-12 -8 M36 24 l-16 0 M86 18 l12 -8 M84 24 l16 0 M60 10 l-8 -6 M60 10 l8 -6', '#57a84c', 3) + E(60, 80, 38, 30, '#f4f6e2') + L('M60 52 V110 M40 60 C32 80 38 96 46 106 M80 60 C88 80 82 96 74 106', '#a8b86a', 3); },
        'Fraise': function () { return P('M60 108 C30 90 16 62 22 46 C30 28 50 32 60 38 C70 32 90 28 98 46 C104 62 90 90 60 108Z', '#e22e3c') + P('M32 34 L52 30 L60 14 L68 30 L88 34 L68 40 L60 50 L52 40Z', '#4c9a3f') + D([[40, 56], [60, 62], [80, 56], [48, 74], [72, 74], [60, 88], [34, 66], [86, 66]], 2.4, '#ffe08a'); },
        'Frite': function () { return sticks('#f7cc4a', [[30, 24, 11, 60, -14], [46, 14, 11, 66, -4], [62, 18, 11, 62, 6], [78, 26, 11, 58, 16]]) + P('M28 62 C44 72 76 72 92 62 L84 108 H36Z', '#d8343c') + L('M48 84 C56 90 64 90 72 84', '#fff', 4); },
        'Haricot vert': function () { var h = function (y) { return L('M18 ' + (y + 22) + ' C40 ' + (y + 28) + ' 76 ' + (y + 4) + ' 100 ' + (y - 14), K, 15) + L('M18 ' + (y + 22) + ' C40 ' + (y + 28) + ' 76 ' + (y + 4) + ' 100 ' + (y - 14), '#5fa53f', 9); }; return h(30) + h(52) + h(74); },
        'Laitue': function () { return P('M60 108 C24 106 8 80 18 62 C6 46 24 26 40 34 C38 14 62 8 68 24 C82 10 104 26 96 44 C114 52 108 82 94 86 C94 102 76 110 60 108Z', '#8fcf58') + L('M60 108 C60 80 58 52 62 30 M60 82 C46 72 34 62 30 46 M60 90 C76 80 86 66 90 50', '#e4f5c8', 4); },
        'Lentille': function () { return mound('#a5622d', GRAINS, '#d9a36a'); },
        'Melon': function () { return P('M8 40 C16 112 104 112 112 40Z', '#e8c93a') + F('M17 43 C26 101 94 101 103 43Z', '#eaf3c4') + F('M24 43 C33 92 87 92 96 43Z', '#f9a94b') + D([[44, 52], [54, 58], [66, 58], [76, 52], [60, 50]], 3, '#fbe3a8'); },
        'Navet': function () { return L('M58 40 C50 24 40 20 36 8 M62 40 C68 24 76 18 86 14', '#4c9a3f', 5) + leaf(70, 16) + P('M60 38 C90 38 100 56 94 72 C86 90 66 94 62 112 C56 94 34 90 26 72 C20 56 30 38 60 38Z', '#fbf5ea') + F('M30 56 C32 42 46 40 60 40 C76 40 90 44 90 58 C70 66 50 66 30 56Z', '#a95aa0'); },
        'Pastèque': function () { return P('M8 40 C16 112 104 112 112 40Z', '#3f8a3a') + F('M17 43 C26 101 94 101 103 43Z', '#dff0c4') + F('M24 43 C33 92 87 92 96 43Z', '#e8404a') + D([[42, 56], [60, 60], [78, 56], [50, 72], [70, 72]], 3, K); },
        'Patate douce': function () { return P('M14 80 C20 66 40 66 52 50 C66 32 94 24 104 36 C112 48 98 70 78 84 C58 98 26 100 14 80Z', '#c4603a') + P('M104 36 C94 30 80 44 82 56 C94 58 110 46 104 36Z', '#f7a14a') + L('M40 80 l6 3 M58 64 l6 4 M62 84 l7 1', '#8a3a20', 3); },
        'Petit pois': function () { return P('M10 50 C36 98 92 98 112 40 C84 66 36 70 10 50Z', '#4c9a3f') + C(36, 60, 13, '#8fcf58') + C(60, 66, 14, '#8fcf58') + C(85, 58, 13, '#8fcf58') + L('M112 40 l6 -10', '#4c9a3f', 4); },
        'Poireau': function () { return P('M46 50 C30 32 24 20 12 14 C34 14 52 28 58 50Z', '#3f8a3a') + P('M62 50 C68 28 86 14 108 14 C96 22 88 34 74 52Z', '#3f8a3a') + P('M52 54 C50 30 56 16 60 6 C66 18 72 30 68 54Z', '#57a84c') + R(46, 46, 28, 60, 12, '#f4f6e2') + F('M48 50 H72 V64 H48Z', '#a8cf6a') + L('M52 106 l-4 8 M60 106 v9 M68 106 l4 8', '#b7975a', 3); },
        'Pois chiche': function () { var p = function (x, y) { return C(x, y, 16, '#e2b868') + L('M' + (x - 2) + ' ' + (y - 14) + ' c-6 6 -4 10 2 11', '#9c7a35', 2.5); }; return p(38, 50) + p(72, 42) + p(90, 70) + p(56, 74) + p(32, 88) + p(74, 98); },
        'Poivron rouge': function () { return P('M60 36 C78 24 100 34 100 60 C100 86 88 108 74 104 C68 102 64 98 60 104 C56 98 52 102 46 104 C32 108 20 86 20 60 C20 34 42 24 60 36Z', '#d8292f') + L('M60 36 C58 52 60 80 60 100', '#9c1a20', 3) + L('M60 34 C58 22 62 16 70 12', '#4c9a3f', 7) + shine(30, 46); },
        'Purée de pommes de terre': function () { return plate(P('M20 82 C18 66 34 62 40 52 C46 34 56 42 64 30 C70 44 86 40 86 56 C100 62 104 72 100 82 C84 94 36 94 20 82Z', '#fbe9a4') + L('M46 66 C56 58 72 60 76 70', '#e2c25e', 3.5)); },
        'Radis': function () { return leaf(62, 26) + L('M60 46 C56 30 46 24 40 12 M60 46 C62 30 68 22 78 16', '#4c9a3f', 5) + P('M60 44 C86 44 94 62 86 76 C78 90 64 90 60 112 C56 90 42 90 34 76 C26 62 34 44 60 44Z', '#e0336a') + F('M48 80 C52 88 58 92 60 106 C62 92 68 88 72 80 C64 86 56 86 48 80Z', '#fbf5ea') + shine(40, 56); },
        'Tomate': function () { return E(60, 68, 46, 40, '#e8392f') + P('M38 32 L54 36 L60 20 L66 36 L82 32 L70 44 L76 54 L60 46 L44 54 L50 44Z', '#4c9a3f') + shine(28, 50); },
        'Tomate cerise': function () { var t = function (x, y) { return C(x, y, 19, '#e8392f') + P('M' + (x - 9) + ' ' + (y - 17) + ' L' + x + ' ' + (y - 14) + ' L' + (x + 9) + ' ' + (y - 17) + ' L' + (x + 3) + ' ' + (y - 9) + ' H' + (x - 3) + 'Z', '#4c9a3f') + shine(x - 13, y - 9); }; return L('M12 30 C44 12 80 20 108 26 M36 24 v22 M70 21 v43 M96 25 v24', '#4c7a34', 4) + t(36, 62) + t(96, 66) + t(68, 80); },

        // --- Chéhakol.
        'Agneau': steak,
        'Bière': function () { return P('M84 46 H96 C108 46 108 84 96 84 H84', 'none') + R(28, 36, 58, 70, 8, '#f2ae2e') + L('M42 52 V92 M56 52 V92 M70 52 V92', '#fbd77e', 5) + P('M24 40 C16 28 30 16 42 24 C46 10 68 10 72 22 C86 14 98 30 88 40 C76 48 66 36 58 44 C48 52 34 36 24 40Z', '#fff'); },
        'Bœuf': steak,
        'Barbe à papa': function () { return P('M46 70 L74 70 L60 114Z', '#f6d597') + C(38, 56, 22, '#f9a8cc') + C(82, 56, 22, '#f9a8cc') + C(48, 34, 22, '#fbbcd8') + C(74, 34, 22, '#fbbcd8') + C(60, 54, 25, '#f9a8cc') + L('M48 48 c6 -8 18 -6 20 2 M40 62 c6 6 14 4 18 0', '#fff', 3.5); },
        'Beurre': function () { return plate(P('M24 52 L44 36 H100 L80 52Z', '#fbe58a') + P('M80 52 L100 36 V66 L80 84Z', '#e8c33e') + R(24, 52, 56, 32, 3, '#f7d85a')); },
        'Canard': function () { return drumstick('#9c4f1e') + L('M34 56 l12 -12 M44 66 l20 -20 M60 72 l14 -14', '#c9813f', 4); },
        'Caramel': function () { var c = function (x, y, a) { return R(x, y, 44, 30, 6, '#c67a24', a) + L('M' + (x + 8) + ' ' + (y + 8) + ' h16', '#f2c078', 4); }; return c(16, 66, -8) + c(62, 68, 10) + c(38, 34, -4); },
        'Champignon': function () { return P('M46 62 C48 80 40 96 46 104 C54 110 66 110 74 104 C80 96 72 80 74 62Z', '#f6ead6') + P('M14 62 C14 34 36 16 60 16 C84 16 106 34 106 62 C106 70 14 70 14 62Z', '#c9a07a') + D([[40, 40], [68, 32], [84, 50], [56, 52]], 5, '#e9d3bc'); },
        'Dinde': function () { return drumstick('#c7782c') + L('M36 40 C46 30 62 32 72 46', '#e6a95a', 5); },
        'Eau gazeuse': function () { return glass('#bfe3f7', D([[52, 90], [66, 80], [56, 70], [70, 58], [50, 54], [62, 96]], 3.5, '#fff') + L('M37 44 H83', '#6fb6e0', 3)); },
        'Fromage': function () { return P('M14 62 L82 28 C98 34 106 48 106 62Z', '#fbe08a') + P('M14 62 H106 V94 H14Z', '#f5c63d') + E(40, 78, 8, 7, '#d99d1a') + E(72, 74, 6, 5.5, '#d99d1a') + E(90, 84, 5, 4.5, '#d99d1a') + D([[64, 48], [86, 52]], 4, '#e8b533'); },
        'Fromage blanc': function () { return bowl(P('M22 68 C24 50 40 52 46 44 C52 32 70 34 72 46 C86 44 96 54 98 68Z', '#fff'), '#7fb38a') + L('M50 56 C58 48 68 52 72 58', '#cfd8e3', 3); },
        'Hareng': function () { return fish('#8fa3b8', '#e4ebf2', L('M56 46 C68 44 78 50 86 58', '#4a5d73', 4)); },
        'Lait': function () { return P('M34 38 L44 16 H76 L86 38Z', '#d8e8f7') + R(34, 38, 52, 72, 4, '#fff') + R(34, 58, 52, 30, 0, '#4f86c6') + P('M60 64 C66 72 68 74 68 78 C68 88 52 88 52 78 C52 74 54 72 60 64Z', '#fff'); },
        'Limonade': function () { return L('M70 46 L88 8', '#d8343c', 6) + glass('#f9e27a', C(82, 30, 16, '#f7d22e') + L('M82 18 V42 M70 30 H94', '#fff3b0', 3) + R(46, 56, 18, 18, 3, '#fff8d0', 14) + R(58, 76, 16, 16, 3, '#fff8d0', -12)); },
        'Marshmallow': function () { var m = function (x, y, c) { return P('M' + x + ' ' + y + ' v26 c0 12 40 12 40 0 v-26z', c) + E(x + 20, y, 20, 8, '#fff'); }; return m(14, 58, '#fbbcd8') + m(66, 64, '#fdf3e2') + m(40, 26, '#fde4ef'); },
        'Miel': function () { return R(36, 20, 48, 16, 4, '#c98a2b') + P('M30 36 H90 C100 46 100 98 86 106 H34 C20 98 20 46 30 36Z', '#f5ad1c') + R(34, 58, 52, 30, 6, '#fff6e8') + P('M60 62 L72 68 V80 L60 86 L48 80 V68Z', '#f7cc4a') + shine(30, 44); },
        'Mousse au chocolat': function () { return P('M30 56 C24 36 46 36 46 30 C50 12 74 18 72 30 C90 30 98 44 90 56Z', '#7a4326') + L('M46 42 C58 34 70 38 74 46', '#a96a45', 4) + P('M24 56 H96 L76 90 H44Z', '#dcebf5') + R(54, 90, 12, 14, 2, '#dcebf5') + R(36, 102, 48, 8, 4, '#dcebf5') + C(62, 17, 7, '#d8343c'); },
        'Nougat': function () { var n = function (x, y, a) { return R(x, y, 76, 32, 5, '#fdf6e4', a) + D([[x + 14, y + 12], [x + 40, y + 20], [x + 62, y + 11]], 5.5, '#9fbf4a') + D([[x + 26, y + 22], [x + 52, y + 9]], 5, '#c98a4b'); }; return n(18, 70, 4) + n(26, 30, -12); },
        'Poisson': function () { return fish('#4f9fc6', '#cdeaf5'); },
        'Poulet': function () { return drumstick('#e39a3b'); },
        'Rhum': function () { return bottle('#a85a1e', '#3b2a20', '#f7e3b5', L('M60 70 V88 M60 72 c-10 -6 -14 2 -14 4 M60 72 c10 -6 14 2 14 4 M60 70 c-4 -8 -12 -4 -12 -4 M60 70 c4 -8 12 -4 12 -4', '#4c7a34', 3)); },
        'Salami': function () { var s = function (x, y, r) { return C(x, y, r, '#a8343a') + D([[x - 9, y - 7], [x + 8, y - 4], [x - 3, y + 10], [x + 11, y + 10], [x + 2, y - 14]], 3.2, '#f6ddd2'); }; return R(18, 16, 58, 30, 15, '#8e2b30', -24) + s(78, 64, 28) + s(46, 80, 28); },
        'Sardine': function () { var s = function (y) { return P('M24 ' + y + ' C36 ' + (y - 12) + ' 74 ' + (y - 12) + ' 86 ' + y + ' L98 ' + (y - 9) + ' V' + (y + 9) + ' L86 ' + y + ' C74 ' + (y + 12) + ' 36 ' + (y + 12) + ' 24 ' + y + 'Z', '#a9bccd') + D([[35, y - 2]], 2.4, K); }; return R(10, 30, 100, 64, 14, '#e2b83c') + s(50) + s(74); },
        'Saumon': function () { return P('M14 72 C22 40 62 24 96 36 C110 44 108 62 96 70 C72 88 40 96 14 72Z', '#f58a63') + L('M32 72 C38 58 44 50 54 44 M48 78 C54 64 62 52 74 42 M66 76 C72 64 80 54 92 48', '#fdd5c2', 4) + L('M14 72 C40 96 72 88 96 70', '#8fa3b8', 7); },
        'Sorbet': function () { return P('M34 62 L86 62 L60 114Z', '#e9b968') + L('M44 72 L68 96 M76 72 L52 96', '#b9822e', 2.5) + C(44, 50, 21, '#f27aa0') + C(76, 50, 21, '#f8b13c') + C(60, 30, 21, '#b4d957') + shine(48, 18); },
        'Sucette': function () { return L('M60 80 V114', '#c9cfd8', 8) + C(60, 46, 38, '#fbd3e2') + L('M60 46 c0 -8 12 -8 12 2 c0 12 -24 14 -24 -2 c0 -20 36 -22 36 2 c0 26 -48 30 -48 -2 c0 -30 46 -36 54 -12', '#e0336a', 6); },
        'Sucre': function () { var s = function (x, y) { return R(x, y, 34, 34, 4, '#fff') + D([[x + 9, y + 10], [x + 22, y + 8], [x + 15, y + 22], [x + 26, y + 25]], 2, '#c5d0dd'); }; return s(22, 70) + s(62, 72) + s(43, 34); },
        'Thé': function () { return L('M46 34 c-7 -9 7 -11 0 -22 M68 34 c-7 -9 7 -11 0 -22', '#9aa7b5', 4) + P('M84 56 H96 C108 56 108 82 86 84', 'none') + P('M24 46 H88 C88 88 76 98 56 98 C36 98 24 88 24 46Z', '#4f86c6') + E(56, 46, 32, 9, '#b9691f') + E(58, 106, 46, 7, '#e9eef5'); },
        'Thon': function () { return E(60, 80, 44, 22, '#8d99a8') + R(16, 46, 88, 34, 0, '#c9d1dc') + R(16, 52, 88, 22, 0, '#2f6fb0') + E(60, 46, 44, 18, '#e4e9f0') + L('M38 63 C48 54 66 54 74 63 L84 57 V69 L74 63 C66 72 48 72 38 63Z', '#fff', 3.5); },
        'Truite': function () { return fish('#8a9a5a', '#f0ead2', L('M50 58 C66 54 76 56 88 60', '#e0607a', 6) + D([[52, 46], [64, 42], [74, 48], [60, 50], [68, 68]], 2.2, K)); },
        'Veau': steak,
        'Viande': steak,
        'Vodka': function () { return bottle('#dcf0fb', '#c9cfd8', '#4f86c6', L('M60 72 V88 M60 76 l-7 -5 M60 76 l7 -5 M60 83 l-7 -5 M60 83 l7 -5', '#fff6e8', 3)); },
        'Whisky': function () { return P('M24 34 H96 L88 100 H32Z', '#eef6fb') + F('M29 62 H91 L85 97 H35Z', '#cf7f1f') + R(38, 50, 24, 24, 4, '#e8f6ff', 14) + R(62, 58, 22, 22, 4, '#e8f6ff', -12) + shine(34, 40); },
        'Yaourt': function () { return L('M76 42 L96 10', '#c9cfd8', 7) + P('M30 44 H90 L80 106 H40Z', '#fff') + F('M34 62 H86 L82 88 H38Z', '#f48fb1') + E(60, 44, 32, 8, '#fdf3e2') + C(60, 75, 8, '#e22e3c'); },

        // --- Hamotsi.
        'Bagel': function () { return ring('#d99441') + D([[42, 40], [60, 30], [80, 42], [90, 62], [80, 84], [60, 94], [40, 84], [30, 62], [50, 36], [72, 90]], 2.4, '#fff3d0'); },
        'Baguette': function () { return R(4, 46, 112, 30, 15, '#d99441', -28) + L('M32 80 l2 -15 M50 71 l2 -16 M68 61 l2 -16 M86 51 l2 -15', '#f6d597', 6); },
        'Pain à base d\'une des cinq céréales': function () { return loaf('#d99441', '#f6d597', D([[44, 58], [68, 52], [76, 76], [50, 80], [61, 67]], 3.4, '#e3b56a')); },
        'Pain à l\'oignon': function () { var o = function (x, y) { return L('M' + (x - 8) + ' ' + y + ' c2 -9 14 -9 16 0', '#a95aa0', 4); }; return loaf('#c97f2e', '#f6d597', o(44, 60) + o(70, 54) + o(76, 80) + o(48, 82) + o(61, 70)); },
        'Pain complet': function () { return loaf('#8a5424', '#c99a5e', D([[40, 56], [54, 48], [70, 56], [80, 70], [50, 68], [64, 74], [42, 82], [72, 84], [58, 60]], 2.4, '#7a4a20')); },
        'Pain de seigle': function () { return loaf('#5e3418', '#a9794a', L('M42 58 l6 -3 M66 52 l5 3 M74 76 l6 -2 M50 78 l5 4 M58 66 l6 1 M38 72 l5 -2', '#3b2210', 3)); },
        'Pain italien': function () { return E(60, 66, 52, 34, '#e0a04c') + L('M32 52 C40 62 42 76 36 88 M56 44 C66 58 68 78 60 96 M80 46 C90 58 92 72 86 86', '#f9e0ac', 7); },
        'Sandwich au fromage': function () { return sandwich(P('M16 80 H104 L92 90 L82 82 L70 92 L58 82 L28 86Z', '#f7c93a')); },
        'Sandwich aux œufs': function () { var o = function (x) { return E(x, 82, 15, 9, '#fff') + D([[x, 82]], 5, '#f7b71d'); }; return sandwich(o(36) + o(66) + o(92)); },
        'Sandwich de poulet': function () { return sandwich(P('M16 86 C22 72 40 74 48 80 C58 70 76 72 80 80 C92 72 104 80 104 86Z', '#f0d3a4') + L('M30 80 l8 4 M60 78 l8 5 M86 79 l8 4', '#b9822e', 3)); },

        // --- Mezonot.
        'Beignet aux fruits': function () { return C(60, 66, 42, '#d98e36') + E(60, 50, 30, 17, '#fbe9c4') + P('M42 48 C44 36 74 36 78 48 C80 60 70 56 66 62 C58 66 56 56 50 58 C44 58 40 56 42 48Z', '#d8294a') + D([[36, 76], [52, 90], [74, 88], [86, 72]], 2.2, '#fff'); },
        'Biscuit au gingembre': function () { return P('M60 10 C74 10 80 26 72 36 C80 42 96 40 100 50 C104 62 86 62 78 62 C78 76 96 90 86 102 C76 112 68 90 60 86 C52 90 44 112 34 102 C24 90 42 76 42 62 C34 62 16 62 20 50 C24 40 40 42 48 36 C40 26 46 10 60 10Z', '#b5702e') + D([[54, 24], [66, 24]], 2.6, K) + L('M54 32 C58 36 62 36 66 32 M26 54 l6 2 M94 54 l-6 2 M38 96 l6 4 M82 96 l-6 4', '#fff', 3) + D([[60, 50], [60, 64]], 4, '#fff'); },
        'Cake': function () { return P('M16 66 C16 36 40 28 60 28 C80 28 104 36 104 66 L104 96 H16Z', '#d99441') + F('M24 68 C26 46 42 40 60 40 C78 40 94 46 96 68 V88 H24Z', '#f8d583') + D([[42, 60], [70, 56], [82, 76]], 4.5, '#d8343c') + D([[56, 74], [36, 78], [68, 82]], 4.5, '#7d8f35'); },
        'Couscous': function () { return mound('#f7d46a', GRAINS.concat([[46, 50], [74, 48], [40, 66], [64, 66], [78, 66], [54, 54]]), '#fbeaa8'); },
        'Crêpe nature': function () { return plate(P('M20 82 L60 22 C90 30 104 56 100 82 C74 94 42 94 20 82Z', '#f4c96a') + L('M36 74 C54 66 70 66 90 76 M58 36 C62 52 74 60 92 62', '#c98a2b', 3) + D([[52, 52], [68, 76], [80, 48], [44, 80]], 3, '#d99a3a')); },
        'Donut': function () { return ring('#e2a052', '#f48fb1') + L('M44 42 l6 3 M68 38 l2 7 M82 56 l-7 2 M40 62 l5 -5 M60 82 l7 -2', '#fff', 3.5); },
        'Flocon d\'avoine': function () { var f = function (x, y, a) { return E(x, y, 11, 7, '#e8c98a', a); }; return mound('#f3dfae') + f(42, 56, -20) + f(62, 46, 15) + f(78, 58, 40) + f(58, 62, -5) + L('M96 66 C100 40 104 26 112 14', '#b9822e', 3) + E(101, 34, 5, 9, '#e2b868', 30) + E(112, 18, 5, 9, '#e2b868', 30); },
        'Gaufre': function () { return R(20, 22, 80, 80, 12, '#eaa63c', -8) + L('M28 54 L96 45 M31 76 L98 66 M44 28 L54 100 M70 24 L80 96', '#a96a1c', 6); },
        'Gâteau': function () { return slice('#f8d583', '#fdf0d0'); },
        'Gâteau au chocolat': function () { return slice('#8a4b2a', '#4d2616', C(66, 34, 6, '#d8343c')); },
        'Gâteau au fromage': function () { return P('M16 54 L78 30 L104 52 L104 90 L16 90Z', '#fdefb8') + P('M16 54 L78 30 L104 52 L42 54Z', '#e6a53c') + P('M16 82 H104 V96 H16Z', '#b9782e'); },
        'Gâteau au miel': function () { return slice('#c67a24', '#8e4f12', P('M70 32 c0 10 12 12 8 22 c-8 4 -10 -8 -8 -22z', '#f5ad1c')); },
        'Gâteau aux fruits': function () { return slice('#f8d583', '#fdf0d0', C(44, 42, 9, '#e22e3c') + C(64, 37, 9, '#6b4aa0') + C(82, 44, 9, '#8fcf58') + D([[34, 82], [60, 84], [84, 80]], 4.5, '#d8343c')); },
        'Lasagnes': function () { var l = function (y) { return R(18, y, 84, 12, 4, '#f7d46a') + R(20, y + 12, 80, 9, 3, '#f28a3c'); }; return plate(l(34) + l(55) + P('M16 34 C24 18 44 26 60 20 C76 26 98 18 104 34 C92 42 86 34 78 44 C70 34 52 42 46 34 C36 44 28 32 16 34Z', '#fbe08a') + leaf(48, 28)); },
        'Macaroni': function () { var m = function (x, y, a) { var d = 'M' + x + ' ' + (y + 22) + ' C' + x + ' ' + (y - 10) + ' ' + (x + 36) + ' ' + (y - 10) + ' ' + (x + 36) + ' ' + (y + 22); return '<g transform="rotate(' + a + ' ' + (x + 18) + ' ' + (y + 8) + ')">' + L(d, K, 19) + L(d, '#f5c63d', 12) + '</g>'; }; return m(16, 34, -14) + m(66, 30, 20) + m(40, 72, 6); },
        'Millefeuilles': function () { var l = function (y) { return R(18, y, 84, 13, 3, '#e2a052') + R(22, y + 13, 76, 10, 3, '#fdf0d0'); }; return l(48) + l(71) + R(18, 94, 84, 13, 3, '#e2a052') + R(18, 30, 84, 18, 4, '#fff') + L('M26 36 l10 8 l12 -8 l12 8 l12 -8 l12 8 l10 -7', '#7a4326', 3.5); },
        'Muffin': function () { return P('M24 62 C10 58 16 36 34 38 C36 20 60 14 68 28 C82 20 100 34 94 46 C110 50 104 66 92 62Z', '#c97f2e') + P('M28 62 H92 L82 108 H38Z', '#8fc7e8') + L('M44 66 L48 104 M60 66 V104 M76 66 L72 104', '#4f86c6', 3) + D([[42, 46], [60, 34], [76, 46], [58, 52], [88, 54]], 4.2, '#4d2616'); },
        'Nouille': function () { return L('M70 12 L96 62 M88 8 L104 58', '#a96a1c', 6) + bowl(P('M22 68 C22 48 42 44 60 44 C80 44 98 50 98 68Z', '#fbe08a') + L('M28 64 C36 46 44 68 52 52 C60 38 66 66 74 50 C80 40 88 60 94 62', '#d9a21c', 3.5), '#c4603a'); },
        'Pancake': function () { var p = function (y) { return E(60, y + 7, 42, 13, '#c97f2e') + E(60, y, 42, 13, '#f0b552'); }; return plate(p(76) + p(60) + p(44)) + P('M42 40 C50 32 74 32 80 42 C82 50 76 48 74 58 C68 62 68 50 64 50 C58 56 52 50 46 48 C40 46 40 42 42 40Z', '#8e4f12') + R(52, 32, 18, 11, 2, '#fbe58a'); },
        'Pâtes': function () { var b = function (x, y, a) { return '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + P('M' + (x - 22) + ' ' + (y - 13) + ' L' + x + ' ' + (y - 4) + ' L' + (x + 22) + ' ' + (y - 13) + ' V' + (y + 13) + ' L' + x + ' ' + (y + 4) + ' L' + (x - 22) + ' ' + (y + 13) + 'Z', '#f5c63d') + R(x - 5, y - 8, 10, 16, 3, '#e8b12a') + '</g>'; }; return b(38, 36, -18) + b(82, 58, 24) + b(44, 88, 8); },
        'Ravioli cuit': function () { var r = function (x, y) { return R(x, y, 40, 36, 5, '#f7d46a') + E(x + 20, y + 18, 11, 9, '#eab83a') + D([[x + 6, y + 6], [x + 20, y + 5], [x + 34, y + 6], [x + 6, y + 30], [x + 20, y + 31], [x + 34, y + 30], [x + 6, y + 18], [x + 34, y + 18]], 1.8, '#c99a20'); }; return r(16, 24) + r(66, 34) + r(32, 72); },
        'Semoule': function () { return L('M82 58 L108 20', '#c9cfd8', 8) + mound('#fbeaa8', GRAINS, '#e2c25e') + E(82, 56, 12, 8, '#c9cfd8', -55); },
        'Spaghetti': function () { return plate(P('M24 80 C22 52 42 44 60 44 C78 44 100 54 96 80 C80 92 40 92 24 80Z', '#f7d46a') + L('M30 76 C40 54 66 50 80 62 C90 74 66 84 50 78 C36 70 52 56 68 62 M36 82 C56 90 82 86 90 72', '#d9a21c', 3) + P('M46 52 C52 38 74 42 76 54 C72 66 50 66 46 52Z', '#d8442f') + leaf(54, 46)); },
        'Strudel aux pommes': function () { return R(16, 42, 88, 44, 22, '#d99441', -14) + L('M38 46 l10 34 M56 42 l10 34 M74 37 l10 34', '#f8d583', 4) + E(96, 54, 13, 21, '#f6e0a0', -14) + D([[96, 46], [92, 60], [100, 58]], 4, '#c98a2b') + D([[34, 54], [50, 66], [68, 52], [80, 62], [46, 48]], 2.2, '#fff'); },

        // --- Haguafen.
        'Champagne': function () { return bottle('#2f6b3f', '#e2b83c', '#fdf0d0', D([[60, 79]], 6, '#e2b83c')) + D([[88, 20], [98, 34], [30, 24], [22, 40], [92, 50]], 4, '#f7cc4a'); },
        'Jus de raisin': function () { var g = [[76, 70], [90, 70], [104, 70], [83, 83], [97, 83], [90, 96]]; return P('M14 22 H66 L60 104 H20Z', '#eef6fb') + F('M19 42 H61 L57 101 H23Z', '#7b2d77') + shine(24, 50) + L('M90 62 V48', '#4c7a34', 4) + leaf(90, 54) + g.map(function (p) { return C(p[0], p[1], 8.5, '#8d3f8a'); }).join(''); },
        'Vin de raisin frais ou de raisin sec': function () { return P('M32 16 H88 C90 50 80 68 60 68 C40 68 30 50 32 16Z', '#eef6fb') + F('M35 34 H85 C84 54 76 64 60 64 C44 64 36 54 35 34Z', '#8e1f3e') + L('M60 70 V100', K, 6) + E(60, 104, 26, 7, '#eef6fb') + shine(40, 22); }
    };

    // --- Deuxième série de dessins.
    function pair(color) { return C(42, 72, 28, color) + C(82, 68, 28, color) + L('M42 44 C46 24 58 16 70 14 M82 40 C80 26 74 18 70 14', '#4c7a34', 4) + leaf(70, 14) + shine(24, 56) + shine(64, 52); }
    function beans(color, mark) { var b = function (x, y, a) { return E(x, y, 20, 13, color, a) + L('M' + (x - 8) + ' ' + y + ' q8 4 16 0', mark, 3); }; return b(36, 42, -30) + b(80, 40, 35) + b(58, 68, 10) + b(32, 90, 40) + b(86, 88, -25); }
    function pepper(color) { return P('M60 36 C78 24 100 34 100 60 C100 86 88 108 74 104 C68 102 64 98 60 104 C56 98 52 102 46 104 C32 108 20 86 20 60 C20 34 42 24 60 36Z', color) + L('M60 34 C58 22 62 16 70 12', '#4c9a3f', 7) + shine(30, 46); }
    function leaves(dark, light) { return P('M58 104 C20 96 12 60 22 30 C50 36 68 66 58 104Z', dark) + P('M62 104 C100 96 110 60 98 30 C70 36 54 66 62 104Z', dark) + P('M60 106 C36 76 40 36 60 10 C80 36 86 76 60 106Z', light) + L('M60 110 V36', '#eaf6d2', 3); }
    function root(color, top) { return L('M54 38 C44 20 32 20 24 10 M60 36 V8 M66 38 C76 20 88 20 96 10', '#4c9a3f', 6) + P('M36 38 C48 30 72 30 84 38 C82 66 70 92 60 112 C50 92 38 66 36 38Z', color) + L('M46 54 l12 3 M74 68 l-12 3 M54 84 l9 2', top, 3); }
    function mug(drink, foam) { return P('M84 52 H96 C110 52 110 86 82 90', 'none') + P('M26 40 H86 L82 100 C82 106 76 108 70 108 H42 C36 108 30 106 30 100Z', '#e9eef5') + E(56, 40, 30, 9, drink) + (foam || '') + L('M46 26 c-6 -8 6 -10 0 -18 M66 26 c-6 -8 6 -10 0 -18', '#9aa7b5', 4); }
    function carton(band, mark) { return P('M34 38 L44 16 H76 L86 38Z', '#e9eef5') + R(34, 38, 52, 72, 4, '#fff') + R(34, 56, 52, 36, 0, band) + mark; }
    function can(color, mark) { return R(34, 20, 52, 90, 12, color) + E(60, 22, 24, 6, '#c9cfd8') + mark + shine(40, 34); }
    function jar(content, lid, mark) { return R(34, 16, 52, 16, 4, lid) + R(28, 30, 64, 78, 14, '#eef6fb') + F('M32 50 H88 V92 C88 100 82 104 74 104 H46 C38 104 32 100 32 92Z', content) + (mark || '') + shine(36, 40); }
    function wheelCheese(rind, paste) { return E(60, 74, 46, 26, rind) + R(14, 50, 92, 24, 0, rind) + E(60, 50, 46, 26, paste) + P('M60 50 L104 42 C106 52 104 60 98 64Z', '#fff'); }
    function brandy(liquid) { return P('M30 30 H90 C98 58 84 80 60 80 C36 80 22 58 30 30Z', '#eef6fb') + F('M31 52 H89 C86 68 76 76 60 76 C44 76 34 68 31 52Z', liquid) + L('M60 82 V100', K, 6) + E(60, 104, 26, 7, '#eef6fb') + shine(34, 36); }
    function flat(body, fin) { return P('M10 66 C24 28 70 26 92 54 L110 42 V92 L92 78 C70 108 24 104 10 66Z', body) + L('M24 46 C44 34 68 36 82 50 M24 86 C44 98 68 96 82 82', fin, 3) + C(30, 58, 4, '#fff') + D([[30, 58], [52, 62], [68, 72], [62, 52]], 2.2, K); }

    Object.assign(ART, {
        // --- Haets.
        'Abricot sec': function () { var a = function (x, y, t) { return E(x, y, 27, 22, '#e8821e', t) + L('M' + (x - 14) + ' ' + y + ' c8 -8 14 8 28 0', '#a9560c', 3); }; return a(42, 46, -18) + a(80, 62, 24) + a(48, 86, 8); },
        'Brugnon': function () { return round('#e2503f') + L('M60 28 C44 48 46 86 60 104', '#a82a22', 3) + F('M80 46 C94 60 92 86 76 96 C86 78 88 62 80 46Z', '#f6b23c'); },
        'Châtaigne grillée': function () { return P('M60 18 C78 34 104 46 102 70 C100 92 80 102 60 102 C40 102 20 92 18 70 C16 46 42 34 60 18Z', '#8a4a1e') + F('M24 80 C40 96 80 96 96 80 C86 100 34 100 24 80Z', '#e2c08a') + L('M44 56 L60 72 L78 52', '#f7d99a', 6); },
        'Coing': function () { return P('M60 28 C84 20 102 40 96 62 C106 86 86 110 60 104 C34 110 14 86 24 62 C18 40 36 20 60 28Z', '#e9cf3a') + L('M60 28 V14', '#7a4a20', 6) + leaf(62, 20) + D([[42, 60], [70, 80], [78, 50]], 2, '#a98f1a') + shine(34, 44); },
        'Kaki': function () { return E(60, 70, 44, 38, '#f2741b') + P('M60 36 L46 24 L60 18 L74 24Z', '#5aa84a') + P('M60 36 C46 30 32 34 28 46 C42 48 52 44 60 36 C68 44 78 48 92 46 C88 34 74 30 60 36Z', '#4c9a3f') + shine(28, 56); },
        'Kumquat': function () { var k = function (x, y, t) { return E(x, y, 18, 26, '#f7941d', t) + shine(x - 12, y - 16); }; return L('M24 26 C50 10 80 16 100 30', '#4c7a34', 4) + leaf(52, 20) + k(36, 62, 22) + k(84, 66, -20) + k(60, 80, 4); },
        'Litchi': function () { var l = function (x, y) { return C(x, y, 24, '#d8435a') + D([[x - 10, y - 8], [x + 6, y - 12], [x + 12, y + 2], [x - 2, y + 2], [x - 12, y + 10], [x + 4, y + 14]], 2.8, '#f28a98'); }; return L('M40 40 C50 20 66 16 76 14 M84 36 L76 14', '#7a4a20', 4) + leaf(76, 16) + l(40, 62) + l(82, 58) + l(62, 90); },
        'Marron': function () { return P('M60 26 C84 30 106 50 100 74 C94 98 76 104 60 104 C44 104 26 98 20 74 C14 50 36 30 60 26Z', '#6e2f16') + E(60, 92, 26, 9, '#e2c08a') + L('M60 26 l4 -10', K, 4) + shine(32, 46); },
        'Mirabelle': function () { return pair('#f2c31d'); },
        'Noix de macadamia': function () { return C(44, 56, 30, '#8a5a2b') + P('M70 62 a26 26 0 1 0 0.1 0Z', '#f4e2b8') + C(70, 88, 12, '#fbeecb') + shine(28, 40); },
        'Noix du Brésil': function () { return P('M26 24 C62 18 100 56 98 100 C62 108 30 82 26 24Z', '#7a5034') + L('M34 34 C58 52 76 72 90 94', '#b9906a', 4) + D([[52, 68], [62, 84], [66, 54], [78, 72]], 2, '#4a2e1c'); },
        'Pomelo': function () { return C(60, 66, 46, '#c9dc5a') + L('M60 20 v-8', '#4c7a34', 5) + leaf(62, 16) + D([[40, 54], [56, 84], [78, 66], [70, 42], [46, 92], [86, 86], [34, 74]], 1.8, '#8a9c2a') + shine(30, 40); },
        'Quetsche': function () { var q = function (x, y, t) { return E(x, y, 23, 32, '#4a3a7a', t) + L('M' + x + ' ' + (y - 30) + ' c-10 18 -10 40 0 58', '#2c2150', 3) + shine(x - 14, y - 20); }; return leaf(52, 22) + q(40, 68, 22) + q(82, 68, -18); },
        'Reine-claude': function () { return pair('#a8c845'); },

        // --- Haadama.
        'Chou de Bruxelles': function () { var c = function (x, y) { return C(x, y, 23, '#7fb043') + L('M' + x + ' ' + (y + 20) + ' C' + (x - 18) + ' ' + (y + 6) + ' ' + (x - 12) + ' ' + (y - 16) + ' ' + x + ' ' + (y - 18) + ' C' + (x + 12) + ' ' + (y - 16) + ' ' + (x + 18) + ' ' + (y + 6) + ' ' + x + ' ' + (y + 20), '#cfe89a', 3); }; return c(38, 46) + c(84, 52) + c(56, 88); },
        'Cornichon': function () { var c = function (x, y, t) { return R(x, y, 26, 82, 13, '#6f9a2e', t) + D([[x + 8, y + 18], [x + 17, y + 34], [x + 9, y + 50], [x + 18, y + 64]], 2.6, '#b8d568'); }; return c(28, 20, -22) + c(68, 22, 20); },
        'Courge': function () { return E(60, 72, 48, 34, '#f28a1e') + L('M60 40 C46 56 46 90 60 104 M60 40 C74 56 74 90 60 104 M32 50 C20 68 22 84 34 96 M88 50 C100 68 98 84 86 96', '#c4620c', 3.5) + L('M60 40 C58 28 64 22 74 18', '#4c7a34', 9); },
        'Endive': function () { return P('M60 8 C88 36 92 84 74 108 H46 C28 84 32 36 60 8Z', '#fbf5d8') + F('M60 8 C70 18 76 30 79 42 C72 30 66 28 60 40 C54 28 48 30 41 42 C44 30 50 18 60 8Z', '#cbe05a') + L('M46 108 C44 80 48 58 60 40 C72 58 76 80 74 108', '#c9c48a', 3); },
        'Fève': function () { return P('M14 92 C20 60 62 18 106 14 C108 52 70 102 24 106Z', '#6fae43') + E(40, 82, 15, 12, '#c6e08a', -40) + E(63, 60, 15, 12, '#c6e08a', -45) + E(86, 36, 15, 12, '#c6e08a', -50); },
        'Flageolet': function () { return beans('#cbe3a0', '#8fae5a'); },
        'Haricot blanc': function () { return beans('#fbf5e4', '#c9b98a'); },
        'Haricot rouge': function () { return beans('#9c2f2a', '#e59a8a'); },
        'Maïs en épi': function () { return E(60, 56, 22, 48, '#f7cc3a') + L('M60 10 V100 M48 20 V90 M72 20 V90 M40 32 H80 M38 46 H82 M38 60 H82 M40 74 H80', '#c99a12', 2.5) + P('M60 112 C30 104 24 70 32 46 C44 66 54 82 60 112Z', '#6fae43') + P('M60 112 C90 104 96 70 88 46 C76 66 66 82 60 112Z', '#6fae43'); },
        'Poivron jaune': function () { return pepper('#f7c81e'); },
        'Poivron vert': function () { return pepper('#4c9a3f'); },
        'Céleri-rave': function () { return L('M50 40 L40 10 M60 38 V8 M70 40 L82 12', '#8fbb4d', 9) + P('M60 34 C90 32 102 54 98 74 C94 94 78 100 60 100 C42 100 24 94 22 74 C18 52 34 36 60 34Z', '#d9c99a') + L('M36 96 l-8 12 M52 100 l-2 12 M72 100 l4 12 M88 92 l8 10', '#a8915a', 4) + D([[42, 56], [70, 66], [54, 82], [82, 54]], 3, '#b7a268'); },
        'Chou frisé': function () { return R(52, 76, 16, 36, 6, '#a8c96a') + P('M60 88 C40 92 24 80 28 68 C12 64 12 44 28 42 C22 26 42 14 52 26 C56 8 80 10 80 28 C98 20 112 40 96 52 C112 62 100 82 86 76 C86 90 70 94 60 88Z', '#2f7a44') + L('M60 100 V34 M60 72 L36 50 M60 62 L84 40 M60 82 L84 66', '#bfe0a8', 3.5); },
        'Chou chinois': function () { return P('M42 108 C24 76 24 40 40 16 C48 28 56 20 60 10 C66 22 74 28 82 18 C96 44 94 80 78 108Z', '#b9dc6a') + P('M48 108 C40 82 44 56 60 36 C76 56 80 82 72 108Z', '#fbf8e6') + L('M60 100 V50 M54 100 C52 84 48 72 42 62 M66 100 C68 84 72 72 78 62', '#c9c99a', 3); },
        'Roquette': function () { var f = function (x, t) { return '<g transform="rotate(' + t + ' 60 108)">' + P('M' + x + ' 108 L' + (x - 4) + ' 78 L' + (x - 18) + ' 72 L' + (x - 5) + ' 62 L' + (x - 16) + ' 46 L' + (x - 4) + ' 42 L' + x + ' 14 L' + (x + 6) + ' 42 L' + (x + 17) + ' 48 L' + (x + 6) + ' 62 L' + (x + 16) + ' 74 L' + (x + 4) + ' 78Z', '#4c9a3f') + '</g>'; }; return f(60, -32) + f(60, 32) + f(60, 0); },
        'Mâche': function () { var f = function (t) { return '<g transform="rotate(' + t + ' 60 70)">' + P('M60 70 C40 56 40 22 60 16 C80 22 80 56 60 70Z', '#5aa84a') + L('M60 66 V32', '#cde8a8', 3) + '</g>'; }; return f(0) + f(72) + f(144) + f(216) + f(288) + C(60, 70, 8, '#cde8a8'); },
        'Cresson': function () { var f = function (x, y) { return C(x, y, 13, '#3f8f3f'); }; return L('M58 112 C56 80 48 60 34 44 M60 112 V30 M62 112 C66 82 76 62 90 50', '#8fbb4d', 5) + f(32, 40) + f(20, 62) + f(48, 58) + f(60, 24) + f(44, 28) + f(76, 34) + f(90, 48) + f(100, 70) + f(74, 64); },
        'Scarole': function () { return leaves('#8fc24a', '#c9e47a') + L('M60 70 L44 52 M60 82 L80 60', '#eaf6d2', 3); },
        'Panais': function () { return root('#f2e3b4', '#c9b06a'); },
        'Salsifis': function () { var s = function (x, t) { return R(x, 30, 16, 82, 8, '#6e4a2a', t) + L('M' + (x + 4) + ' 56 l8 3 M' + (x + 3) + ' 80 l9 3', '#b9906a', 3); }; return leaf(40, 22) + leaf(68, 22) + s(30, -10) + s(74, 10) + s(52, 0); },
        'Topinambour': function () { return P('M28 62 C18 44 36 30 50 38 C52 20 76 18 78 38 C96 30 108 52 94 64 C106 82 88 100 72 90 C64 108 38 104 40 86 C22 90 14 70 28 62Z', '#d9a06a') + L('M46 52 q8 6 16 2 M62 76 q8 6 16 0', '#9c6a3a', 3) + D([[40, 68], [72, 50], [86, 74]], 2.6, '#9c6a3a'); },

        // --- Chéhakol : les boissons.
        'Chocolat chaud': function () { return mug('#7a4326', R(46, 36, 12, 10, 3, '#fff', 12) + R(62, 37, 11, 9, 3, '#fbbcd8', -10)); },
        'Expresso': function () { return L('M50 46 c-6 -8 6 -10 0 -18 M66 46 c-6 -8 6 -10 0 -18', '#9aa7b5', 4) + P('M76 66 H86 C96 66 96 84 72 86', 'none') + P('M38 58 H80 C80 88 72 96 59 96 C46 96 38 88 38 58Z', '#fff') + E(59, 58, 21, 6, '#4a2412') + E(60, 102, 40, 7, '#e9eef5'); },
        'Cappuccino': function () { return mug('#f4e2c4', P('M48 40 C52 34 58 36 60 40 C62 36 68 34 72 40 C68 46 62 46 60 48 C58 46 52 46 48 40Z', '#b9783a')); },
        'Café glacé': function () { return L('M72 40 L90 8', '#3f8a3a', 6) + glass('#a96a3a', F('M38 44 H82 L81 56 H39Z', '#f4e2c4') + R(46, 62, 17, 17, 3, '#e8d0b0', 14) + R(62, 76, 15, 15, 3, '#e8d0b0', -12)); },
        'Thé vert': function () { return L('M48 40 c-7 -9 7 -11 0 -22 M70 40 c-7 -9 7 -11 0 -22', '#9aa7b5', 4) + P('M26 54 H94 C92 90 78 102 60 102 C42 102 28 90 26 54Z', '#5f9a7a') + E(60, 54, 34, 9, '#b9d65a') + leaf(48, 56); },
        'Thé glacé': function () { return L('M70 46 L88 8', '#1f6f9a', 6) + glass('#d9822b', C(82, 30, 15, '#f7d22e') + leaf(34, 24) + R(46, 56, 18, 18, 3, '#f4c890', 14) + R(58, 76, 16, 16, 3, '#f4c890', -12)); },
        'Lait chocolaté': function () { return carton('#8a4b2a', C(60, 74, 12, '#f4d9b0') + D([[56, 71], [64, 77]], 2.5, '#8a4b2a')); },
        'Lait d\'amande': function () { return carton('#c98a4b', P('M60 60 C74 68 74 84 60 90 C46 84 46 68 60 60Z', '#f4d9b0')); },
        'Lait d\'avoine': function () { return carton('#d9b36a', L('M60 90 V62', '#6e4a1a', 3) + E(52, 68, 4, 8, '#fbe9b8', -35) + E(68, 68, 4, 8, '#fbe9b8', 35) + E(52, 82, 4, 8, '#fbe9b8', -35) + E(68, 82, 4, 8, '#fbe9b8', 35)); },
        'Lait de coco': function () { return carton('#2f8a66', C(60, 74, 14, '#7a4a25') + C(60, 74, 8, '#fff8ee')); },
        'Lait de soja': function () { return carton('#7fa84c', C(48, 74, 8, '#f4e2a8') + C(62, 68, 8, '#f4e2a8') + C(70, 82, 8, '#f4e2a8')); },
        'Lait frappé': function () { return L('M66 40 L84 6', '#d8343c', 7) + glass('#f9b8cc', E(60, 30, 30, 10, '#fff') + E(60, 22, 18, 9, '#fff')); },
        'Milk-shake': function () { return L('M68 34 L90 6', '#4f86c6', 7) + P('M34 46 H86 L76 108 H44Z', '#c99a6a') + P('M32 46 C28 30 44 26 50 32 C52 16 74 16 74 32 C86 28 96 40 88 46Z', '#fff') + C(62, 18, 7, '#d8343c'); },
        'Citronnade': function () { return glass('#f4f08a', C(84, 28, 16, '#f7e23a') + L('M84 16 V40 M72 28 H96', '#fffbd0', 3) + D([[52, 62], [68, 78], [58, 90]], 4, '#fff') + leaf(40, 46)); },
        'Cola': function () { return can('#c4222c', L('M40 74 C52 58 68 90 80 68', '#fff', 7)); },
        'Soda gazeux': function () { return can('#2f9a52', D([[52, 58], [66, 72], [54, 88], [70, 50]], 5, '#fff')); },
        'Cidre': function () { return bottle('#c98a1e', '#c9cfd8', '#e9f4d8', C(60, 80, 8, '#d8343c') + leaf(60, 72)); },
        'Cognac': function () { return brandy('#b8651a'); },
        'Brandy': function () { return brandy('#9c3f1c'); },
        'Gin': function () { return bottle('#bfe6d8', '#2f6b3f', '#2f6b3f', D([[54, 76], [66, 80], [60, 70]], 4, '#cfe0ff')); },
        'Tequila': function () { return bottle('#f4e6a0', '#8a5424', '#fff6e8', P('M60 90 C52 80 52 74 48 68 C56 72 58 74 60 68 C62 74 64 72 72 68 C68 74 68 80 60 90Z', '#4c9a3f')) ; },
        'Liqueur': function () { return bottle('#b0305a', '#e2b83c', '#fbe0ea', E(60, 79, 8, 10, '#b0305a')); },
        'Sirop': function () { return bottle('#d8343c', '#fff', '#fff6e8', C(54, 80, 6, '#d8343c') + C(66, 80, 6, '#d8343c') + L('M54 74 L60 68 L66 74', '#4c7a34', 3)); },
        'Kéfir': function () { return jar('#fbf8ee', '#4f86c6', D([[50, 66], [66, 76], [56, 88], [74, 62]], 3, '#dfe6ee')); },

        // --- Chéhakol : laitages et desserts.
        'Camembert': function () { return wheelCheese('#f4ecd8', '#fdf8e8'); },
        'Emmental': function () { return P('M14 50 L94 26 L108 46 V92 L14 92Z', '#f7d24a') + L('M14 50 L108 46', '#c99a12', 3) + C(36, 68, 10, '#d9a81a') + C(66, 80, 8, '#d9a81a') + C(86, 62, 9, '#d9a81a') + C(58, 44, 5, '#d9a81a'); },
        'Mozzarella': function () { return plate(C(46, 62, 27, '#fffdf6') + C(82, 70, 21, '#fffdf6') + leaf(52, 36) + shine(28, 46)); },
        'Parmesan': function () { return P('M12 80 L78 26 L108 58 L104 92 L12 96Z', '#f2d886') + P('M12 80 L78 26 L108 58 L42 82Z', '#fbeaac') + L('M12 96 L12 80 M42 82 L42 95', '#a9761c', 4) + D([[52, 62], [76, 50], [66, 66], [86, 60]], 2.4, '#c9a54a'); },
        'Cottage cheese': function () { var g = function (x, y) { return C(x, y, 10, '#fff'); }; return bowl(g(38, 62) + g(54, 54) + g(70, 58) + g(84, 64) + g(46, 70) + g(62, 68) + g(76, 72) + g(62, 44), '#d9a21c'); },
        'Crème fraîche': function () { return jar('#fdf6e0', '#d8343c', L('M46 70 c10 -12 24 2 14 8 c-8 4 -10 -8 2 -8 c12 0 14 10 14 10', '#e2cf9a', 3.5)); },
        'Crème chantilly': function () { return bowl(P('M28 68 C22 52 40 50 40 50 C30 36 52 34 54 36 C48 22 66 20 62 8 C78 18 78 30 72 36 C86 32 94 46 80 50 C96 50 100 64 92 68Z', '#fff'), '#b0305a') + C(62, 10, 7, '#d8343c'); },
        'Flan': function () { return plate(P('M32 46 H88 L100 86 C80 96 40 96 20 86Z', '#fbe08a') + P('M32 46 C40 34 80 34 88 46 C90 58 82 50 76 60 C70 66 68 50 60 52 C52 62 48 50 42 50 C36 58 30 54 32 46Z', '#a9601c')); },
        'Crème caramel': function () { return P('M24 52 H96 L88 100 C76 108 44 108 32 100Z', '#fdf3e2') + E(60, 52, 36, 10, '#f7d06a') + P('M36 50 C46 42 74 42 84 50 C76 58 70 54 62 58 C52 60 42 58 36 50Z', '#a9601c') + L('M36 74 C44 92 50 96 60 98', '#fff', 5); },
        'Bonbons gélifiés': function () { var b = function (x, y, c) { return P('M' + (x - 18) + ' ' + (y + 16) + ' C' + (x - 20) + ' ' + (y - 24) + ' ' + (x + 20) + ' ' + (y - 24) + ' ' + (x + 18) + ' ' + (y + 16) + 'Z', c) + D([[x - 6, y - 4], [x + 7, y + 4], [x - 2, y + 9]], 1.8, '#fff'); }; return b(36, 48, '#e0336a') + b(84, 50, '#4c9a3f') + b(60, 88, '#f7941d'); },

        // --- Chéhakol : poissons.
        'Anchois': function () { var a = function (y, x) { return P('M' + x + ' ' + y + ' C' + (x + 18) + ' ' + (y - 14) + ' ' + (x + 56) + ' ' + (y - 8) + ' ' + (x + 70) + ' ' + y + ' L' + (x + 86) + ' ' + (y - 10) + ' V' + (y + 10) + ' L' + (x + 70) + ' ' + y + ' C' + (x + 56) + ' ' + (y + 8) + ' ' + (x + 18) + ' ' + (y + 14) + ' ' + x + ' ' + y + 'Z', '#7f93a8') + D([[x + 14, y - 2]], 2.4, K); }; return a(32, 14) + a(62, 22) + a(92, 12); },
        'Bar': function () { return fish('#9aa9b8', '#eef2f6', L('M50 52 L92 58', '#5f6f80', 3)); },
        'Brochet': function () { return P('M6 66 C20 56 34 48 70 46 C84 46 92 54 96 58 L112 46 V86 L96 74 C84 86 60 90 34 82 L8 74 L26 70Z', '#6f8a3a') + D([[48, 58], [62, 64], [76, 60], [56, 74], [72, 76], [86, 66]], 3.2, '#d9e48a') + C(32, 62, 4, '#fff') + D([[32, 62]], 2, K); },
        'Carpe': function () { return fish('#c9802a', '#f7dc9a', L('M58 48 q8 6 0 12 M70 52 q8 6 0 12 M64 66 q8 6 0 12 M80 58 q6 5 0 10', '#8a5210', 2.5) + L('M16 64 q-4 8 2 12', K, 3)); },
        'Dorade': function () { return flat('#c9d4de', '#e2b83c') + L('M38 40 q10 -6 22 -2', '#e2b83c', 5); },
        'Sole': function () { return flat('#b9905a', '#f2dcb0'); },
        'Tilapia': function () { return flat('#8a8f9a', '#e8a0a0') + L('M50 40 V88 M66 40 V88', '#5f646f', 3); },
        'Maquereau': function () { return fish('#3f7f9a', '#e4eef4', L('M46 44 q4 8 0 14 M58 42 q4 9 0 16 M70 44 q4 9 0 16 M82 52 q3 6 0 10', '#123a4a', 4)); },
        'Saumon fumé': function () { var t = function (y) { return P('M14 ' + y + ' C36 ' + (y - 20) + ' 80 ' + (y - 18) + ' 106 ' + (y - 2) + ' C84 ' + (y + 14) + ' 38 ' + (y + 16) + ' 14 ' + y + 'Z', '#f27a4a') + L('M36 ' + (y - 8) + ' l8 12 M56 ' + (y - 10) + ' l8 14 M78 ' + (y - 9) + ' l8 12', '#fdd5c2', 3.5); }; return plate(t(38) + t(58) + t(76)); },

        // --- Chéhakol : viandes.
        'Steak': steak,
        'Escalope': function () { return plate(P('M20 68 C18 46 44 36 62 42 C86 36 108 56 96 72 C86 90 52 80 38 86 C24 88 20 80 20 68Z', '#d99a4a') + L('M38 56 l14 14 M58 50 l18 18 M80 54 l8 10', '#9c5f1e', 4)) + leaf(80, 40); },
        'Viande hachée': function () { return plate(P('M20 80 C18 56 38 40 60 40 C82 40 102 56 100 80 C78 94 42 94 20 80Z', '#c4404a')) + L('M32 66 q10 -8 16 2 t16 0 t16 2 M40 78 q10 -8 16 2 t16 0 M46 52 q10 -6 16 2 t14 0', '#f2a9a4', 4); },
        'Saucisse': function () { var s = function (x, y) { return R(x, y, 92, 24, 12, '#c96a3a', -18) + L('M' + (x + 24) + ' ' + (y + 6) + ' l6 10 M' + (x + 46) + ' ' + (y + 1) + ' l6 10 M' + (x + 68) + ' ' + (y - 5) + ' l6 10', '#8a3a14', 3.5); }; return s(10, 38) + s(18, 74); },
        'Merguez': function () { var m = function (y) { var d = 'M16 ' + (y + 22) + ' C36 ' + (y - 2) + ' 66 ' + (y + 26) + ' 104 ' + (y - 6); return L(d, K, 20) + L(d, '#b8321e', 13); }; return m(26) + m(56) + m(84); },
        'Saucisson': function () { return R(12, 30, 82, 34, 17, '#b9785a', -18) + L('M10 58 l-6 8', '#e2c08a', 4) + C(78, 84, 25, '#9c2f3a') + D([[70, 76], [86, 80], [74, 94], [88, 94], [80, 68]], 3.4, '#f6ddd2'); },

        // --- Hamotsi.
        'Hamburger dans un pain': function () { return P('M16 54 C18 14 102 14 104 54Z', '#d99441') + D([[40, 34], [60, 28], [80, 36], [52, 44], [72, 46]], 2.6, '#fff3d0') + P('M14 62 C24 54 34 68 46 60 C58 68 70 54 82 62 C92 56 102 60 106 64 L104 70 H16Z', '#5aa84a') + R(16, 68, 88, 17, 8, '#6e3a22') + P('M18 88 H102 C102 110 18 110 18 88Z', '#d99441'); },
        'Kebab en pain pita': function () { return P('M22 44 C34 12 86 12 98 44Z', '#a8472e') + C(42, 36, 9, '#e8392f') + leaf(54, 28) + C(80, 38, 9, '#5aa84a') + P('M12 44 H108 C104 88 86 108 60 108 C34 108 16 88 12 44Z', '#eec274') + D([[36, 66], [70, 80], [84, 62], [52, 92]], 3, '#c9913a'); },
        'Sandwich de galantine': function () { return sandwich(P('M16 80 C34 72 50 90 68 80 C84 72 96 82 106 86 L104 90 H16Z', '#e8959a') + D([[36, 83], [62, 84], [86, 84]], 2.5, '#7d8f35')); },
        'Sandwich de saucisson': function () { var s = function (x) { return E(x, 82, 15, 9, '#9c2f3a') + D([[x - 5, 80], [x + 5, 84]], 2.2, '#f6ddd2'); }; return sandwich(s(34) + s(62) + s(90)); },

        // --- Mezonot.
        'Churros': function () { var c = function (x, t) { return R(x, 14, 18, 78, 9, '#d98e36', t) + L('M' + (x + 6) + ' 24 V80 M' + (x + 12) + ' 24 V80', '#f4c26a', 2.5) + D([[x + 5, 36], [x + 13, 52], [x + 6, 68]], 2, '#fff'); }; return c(28, -18) + c(74, 18) + c(51, 0) + P('M30 76 H90 L82 110 H38Z', '#4f86c6'); },
        'Gâteau aux raisins secs': function () { return slice('#f8d583', '#fdf0d0', D([[34, 82], [52, 86], [70, 81], [90, 85], [44, 63], [80, 62], [60, 62]], 5, '#6e2f22')); },
        'Crêpe au fromage': function () { return plate(P('M14 80 L60 24 C92 32 106 58 100 80 C76 92 40 92 14 80Z', '#f4c96a') + P('M22 80 C36 68 58 74 66 70 C78 66 90 72 96 80 C74 88 42 88 22 80Z', '#fbe58a') + L('M60 40 C64 54 76 60 90 62', '#c98a2b', 3)); },
        'Tarte aux citrons meringuée': function () { return P('M12 66 H108 L96 100 H24Z', '#d99441') + F('M16 68 H104 L102 76 H18Z', '#f7dd3a') + P('M14 66 C10 48 30 50 32 44 C32 28 50 36 52 30 C58 14 70 30 70 34 C82 22 92 40 90 46 C106 44 112 58 106 66Z', '#fff8e8') + L('M34 56 q6 -8 14 -4 M62 46 q8 -6 14 2 M84 58 q6 -4 12 0', '#d9a24a', 4); }
    });

    function has(name) { return Object.prototype.hasOwnProperty.call(ART, name); }

    // Le dessin SVG d'un aliment (nom exact du guide), ou '' s'il n'y en a pas.
    function svg(name) { return has(name) ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">' + ART[name]() + '</svg>' : ''; }

    return { names: Object.keys(ART), has: has, svg: svg };
}));
