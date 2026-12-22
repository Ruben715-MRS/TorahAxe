// Les pièces et billets de « Ma boîte » (js/app/tsedaka.js) : leurs valeurs, leurs mesures et leur dessin, monnaie par monnaie.
// Pur : `draw` rend une liste de formes SVG ([balise, attributs, texte]) que l'écran pose telles quelles ; testé dans tests/tsedakaCoins.test.js.
// Des dessins simplifiés, faits pour l'application : la forme, les métaux et les tailles relatives sont celles des vraies pièces (diamètre en mm : Banque du Maroc,
// Royal Mint, Numista…), les motifs évoquent les leurs sans les copier, et les billets n'ont que leur couleur.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TsedakaCoins = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // [valeur en centimes, matière, diamètre en mm, forme, motif, libellé s'il n'est pas « 10 c » ou « 1 € »]
    // Matières : copper, gold, silver ; bi : anneau doré et cœur argenté ; ib : l'inverse. Un billet : [valeur, 'note', couleur, motif].
    // `quick` : les cinq de la feuille du Siddour.
    var SETS = {
        EUR: { minor: 'c', name: 'centimes', symbol: '€', quick: [10, 20, 50, 100, 200], list: [
            [5, 'copper', 21.25, 'round', 'stars'], [10, 'gold', 19.75, 'round', 'stars'], [20, 'gold', 22.25, 'flower', 'stars'], [50, 'gold', 24.25, 'round', 'stars'],
            [100, 'bi', 23.25, 'round', 'stars'], [200, 'ib', 25.75, 'round', 'stars'], [500, 'note', '#b9c4bd', 'arch'], [1000, 'note', '#e3a396', 'arch']] },
        ILS: { minor: 'ag', name: 'agorot', symbol: '₪', quick: [50, 100, 200, 500, 1000], list: [
            [10, 'gold', 22, 'round', 'menorah'], [50, 'gold', 26, 'round', 'lyre', '½ ₪'], [100, 'silver', 18, 'round', 'lily'], [200, 'silver', 21.6, 'round', 'pomegranate'],
            [500, 'silver', 24, 'twelve', 'column'], [1000, 'ib', 23, 'round', 'palm'], [2000, 'note', '#e59a94', 'lily'], [5000, 'note', '#9dc7a4', 'column']] },
        USD: { minor: '¢', name: 'cents', symbol: '$', quick: [10, 25, 100, 500, 1000], list: [
            [1, 'copper', 19.05, 'round', 'shield'], [5, 'silver', 21.2, 'round', 'temple'], [10, 'silver', 17.9, 'round', 'torch'], [25, 'silver', 24.3, 'round', 'star'],
            [100, 'note', '#c2cdb6', 'star'], [500, 'note', '#c9c3cf', 'temple'], [1000, 'note', '#dccaa4', 'torch'], [2000, 'note', '#b5cbb9', 'shield']] },
        CAD: { minor: '¢', name: 'cents', symbol: '$', quick: [25, 100, 200, 500, 1000], list: [
            [5, 'silver', 21.2, 'round', 'maple'], [10, 'silver', 18.03, 'round', 'ship'], [25, 'silver', 23.88, 'round', 'maple'], [100, 'gold', 26.5, 'eleven', 'loon'],
            [200, 'ib', 28, 'round', 'bear'], [500, 'note', '#9dbbe0', 'maple'], [1000, 'note', '#bfa6d6', 'maple'], [2000, 'note', '#9fcba5', 'maple']] },
        GBP: { minor: 'p', name: 'pence', symbol: '£', quick: [20, 50, 100, 200, 500], list: [
            [5, 'silver', 18, 'round', 'crown'], [10, 'silver', 24.5, 'round', 'crown'], [20, 'silver', 21.4, 'seven', 'rose'], [50, 'silver', 27.3, 'seven', 'crown'],
            [100, 'bi', 23.43, 'twelve', 'rose'], [200, 'bi', 28.4, 'round', 'crown'], [500, 'note', '#98cfcd', 'crown'], [1000, 'note', '#e8b98a', 'rose']] },
        MAD: { minor: 'c', name: 'centimes', symbol: 'DH', quick: [50, 100, 500, 1000, 2000], list: [
            [10, 'gold', 20, 'round', 'khatam'], [20, 'gold', 23, 'round', 'khatam'], [50, 'silver', 21, 'round', 'seal', '½ DH'], [100, 'silver', 24, 'round', 'seal'],
            [500, 'ib', 25, 'round', 'seal'], [1000, 'bi', 26.8, 'round', 'seal'], [2000, 'note', '#c3a9d2', 'khatam'], [5000, 'note', '#a3cba0', 'khatam']] },
        CHF: { minor: 'ct', name: 'centimes', symbol: 'Fr', quick: [50, 100, 200, 500, 1000], list: [
            [5, 'gold', 17.15, 'round', 'cross'], [10, 'silver', 19.15, 'round', 'cross'], [20, 'silver', 21.05, 'round', 'cross'], [50, 'silver', 18.2, 'round', 'cross', '½ Fr'],
            [100, 'silver', 23.2, 'round', 'cross'], [200, 'silver', 27.4, 'round', 'cross'], [500, 'silver', 31.45, 'round', 'cross'], [1000, 'note', '#ecd06f', 'cross']] }
    };
    var METALS = {   // le fond, le bord et l'encre
        copper: ['#cf8f66', '#8f5330', '#41200c'], gold: ['#e6c25f', '#a67d1f', '#463202'], silver: ['#d6dade', '#8b939c', '#262b31']
    };

    // --- Les motifs, dans une case de 24 × 24 : [tracé, 'trait' s'il se dessine au trait] --------------------------------------------------------------
    function f(n) { return String(Math.round(n * 100) / 100); }
    function star(cx, cy, R, r, n) {
        var d = '';
        for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + f(cx + q * Math.cos(a)) + ' ' + f(cy + q * Math.sin(a)); }
        return d + 'Z';
    }
    // L'étoile à cinq branches entrelacées : d'une pointe à la deuxième suivante.
    function pentagram() {
        var d = '';
        for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 4 * Math.PI / 5; d += (i ? 'L' : 'M') + f(12 + 11 * Math.cos(a)) + ' ' + f(12.6 + 11 * Math.sin(a)); }
        return d + 'Z';
    }
    var MOTIFS = {
        star: [star(12, 12.5, 11, 4.6, 5)],
        seal: [pentagram(), 'line'],
        khatam: ['M12 1.5L15.1 4.5H19.5V8.9L22.5 12L19.5 15.1V19.5H15.1L12 22.5L8.9 19.5H4.5V15.1L1.5 12L4.5 8.9V4.5H8.9ZM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z'],
        cross: ['M9 2.5H15V9H21.5V15H15V21.5H9V15H2.5V9H9Z'],
        maple: ['M12 1L14 5.2L17 3.8L16.2 9.2L19 6.8L19.8 8.8L23 8.4L21.8 11.6L23 12.8L17.4 17L18 19L12.7 18.2V23H11.3V18.2L6 19L6.6 17L1 12.8L2.2 11.6L1 8.4L4.2 8.8L5 6.8L7.8 9.2L7 3.8L10 5.2Z'],
        crown: ['M3 21V18H21V21ZM3.4 16.5L1.5 7L7 11L12 3.5L17 11L22.5 7L20.6 16.5ZM12 .6a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2ZM1.8 4a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3ZM22.2 4a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z'],
        rose: [[0, 1, 2, 3, 4].map(function (i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = 12 + 6.6 * Math.cos(a), y = 12 + 6.6 * Math.sin(a); return 'M' + f(x - 4.2) + ' ' + f(y) + 'a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0Z'; }).join('') + 'M9.2 12a2.8 2.8 0 1 1 5.6 0a2.8 2.8 0 1 1-5.6 0Z'],
        shield: ['M3 3Q7.5 4.5 12 2Q16.5 4.5 21 3V8H3ZM3 9.5H5.6V18Q3 15 3 11ZM7.2 9.5H9.8V21L7.2 19.4ZM11 9.5H13V22.5L12 23L11 22.5ZM14.2 9.5H16.8V19.4L14.2 21ZM18.4 9.5H21V11Q21 15 18.4 18Z'],
        temple: ['M12 2L22 8.5V10H2V8.5ZM4 11.5H6.6V18H4ZM8.6 11.5H11V18H8.6ZM13 11.5H15.4V18H13ZM17.4 11.5H20V18H17.4ZM2 19.5H22V22H2Z'],
        torch: ['M12 .8Q17.2 5 14.6 9H9.4Q7.4 5.6 10.8 4.6Q12.4 3.6 12 .8ZM8 10H16L14.6 13H9.4ZM10 14H14L12.9 23.2H11.1Z'],
        ship: ['M11.2 1.5V15H3.5Q9.5 10 11.2 1.5ZM12.8 3.5Q19.5 9 20 15H12.8ZM2 16.8H22Q20.5 21.5 17.5 21.5H6.5Q3.5 21.5 2 16.8Z'],
        loon: ['M1.5 8.2L5.6 6.6Q6.2 3.8 9 3.8Q12.2 3.8 12 7.6Q11.8 11 13.5 11.4Q19 11 23 14.4Q20.5 18 14.5 18H9Q4.6 18 5.2 13.6Q5.6 10.8 7.4 9.2Q5.4 8.8 1.5 8.2ZM2 20H22V21.6H2Z'],
        bear: ['M1 11.2L3.4 9L4.4 7.2L6 8Q8.6 8 10.6 8.8Q15.6 6.4 20 8.6Q23 10.4 22.6 15L23 20H19.4L18.8 16.4L16.6 15.8L17 20H13.6L13 15.6H10.6L10.4 20H7L6.8 14.4L5 12.8L2 12.8Z'],
        arch: ['M2 22V9A10 8 0 0 1 22 9V22H17.5V11A5.5 5 0 0 0 6.5 11V22Z'],
        menorah: ['M12 4V20M8.5 4V7.5Q8.5 11 12 11Q15.5 11 15.5 7.5V4M5 4V7.5Q5 14 12 14Q19 14 19 7.5V4M1.8 4V7.5Q1.8 17 12 17Q22.2 17 22.2 7.5V4M7 21.5H17', 'line'],
        lyre: ['M7 21H17M12 17.5V21M6 2.5Q9 6 6 10.5Q4 17 12 17.5Q20 17 18 10.5Q15 6 18 2.5M5.6 6H18.4M9.8 6V16.6M12 6V17M14.2 6V16.6', 'line'],
        lily: ['M12 1Q17 7 13.4 14H10.6Q7 7 12 1ZM9.4 14.5Q8 7.5 1.5 8Q2 11 4.6 11.4Q3.4 13.6 5 14.5ZM14.6 14.5Q16 7.5 22.5 8Q22 11 19.4 11.4Q20.6 13.6 19 14.5ZM6 16H18V18.2H6ZM10.8 19.2H13.2V23H10.8Z'],
        pomegranate: ['M8.8 1.5L10.6 3.2L12 1L13.4 3.2L15.2 1.5L14.6 6.2Q21 7.8 21 14.2Q21 22.5 12 22.5Q3 22.5 3 14.2Q3 7.8 9.4 6.2ZM12 10.4L8.4 14.4L12 18.6L15.6 14.4Z'],
        column: ['M3 2H21V4.6H3ZM3 6Q3 11.6 8 11.4H16Q21 11.6 21 6H17.6Q17.6 8.4 15.4 8.4H8.6Q6.4 8.4 6.4 6ZM7.6 12.8H9.6V20H7.6ZM11 12.8H13V20H11ZM14.4 12.8H16.4V20H14.4ZM5 21H19V23H5Z'],
        palm: ['M11 9.5H13L13.8 22.5H10.2ZM12 9.2Q9.5 2.6 3.4 4.6Q8 5.4 10.6 8.4Q4 6.8 1.4 12.4Q6.4 9.4 10.6 9.8Q6.6 11.4 6.4 16.4Q9 11.8 12 10.2Q15 11.8 17.6 16.4Q17.4 11.4 13.4 9.8Q17.6 9.4 22.6 12.4Q20 6.8 13.4 8.4Q16 5.4 20.6 4.6Q14.5 2.6 12 9.2Z']
    };

    // --- Les formes, dans une case de 60 × 60 ---------------------------------------------------------------------------------------------------------
    // Côtés courbes (7 ou 11) : chaque côté est un arc centré sur le sommet d'en face, comme sur les vraies pièces.
    function polygon(n, R, curved) {
        var d = '', arc = f(2 * R * Math.cos(Math.PI / (2 * n)));
        for (var i = 0; i <= n; i++) {
            var a = -Math.PI / 2 + i * 2 * Math.PI / n, p = f(30 + R * Math.cos(a)) + ' ' + f(30 + R * Math.sin(a));
            d += !i ? 'M' + p : curved ? 'A' + arc + ' ' + arc + ' 0 0 1 ' + p : 'L' + p;
        }
        return d + 'Z';
    }
    // La « fleur espagnole » des 20 centimes d'euro : un rond à sept encoches.
    function flower(R) {
        var d = '';
        for (var i = 0; i < 168; i++) {
            var a = -Math.PI / 2 + i * 2 * Math.PI / 168, off = Math.min(i % 24, 24 - i % 24), r = R - 2.2 * Math.exp(-off * off / 3);
            d += (i ? 'L' : 'M') + f(30 + r * Math.cos(a)) + ' ' + f(30 + r * Math.sin(a));
        }
        return d + 'Z';
    }
    function round(R) { return 'M' + f(30 - R) + ' 30a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 ' + -2 * R + ' 0Z'; }
    function outline(shape, R) {
        return shape === 'seven' ? polygon(7, R, true) : shape === 'eleven' ? polygon(11, R, true) : shape === 'twelve' ? polygon(12, R, false) : shape === 'flower' ? flower(R) : round(R);
    }
    function motif(id, x, y, size, ink, opacity) {
        var m = MOTIFS[id], at = { d: m[0], transform: 'translate(' + f(x - size / 2) + ' ' + f(y - size / 2) + ') scale(' + f(size / 24) + ')', opacity: opacity };
        if (m[1]) { at.fill = 'none'; at.stroke = ink; at['stroke-width'] = 2; at['stroke-linecap'] = 'round'; at['stroke-linejoin'] = 'round'; }
        else { at.fill = ink; at['fill-rule'] = 'evenodd'; }
        return ['path', at];
    }
    function value(x, y, size, ink, text) { return ['text', { x: x, y: y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, fill: ink }, text]; }

    // Le dessin d'une pièce ou d'un billet : { box: [largeur, hauteur], nodes: [[balise, attributs, texte]] }.
    function draw(coin) {
        var wide = coin.label.length;
        if (coin.note) {
            return { box: [76, 46], nodes: [
                ['rect', { x: 1, y: 1, width: 74, height: 44, rx: 5, fill: coin.color, stroke: '#4a544e', 'stroke-width': 1 }],
                ['rect', { x: 4.5, y: 4.5, width: 67, height: 37, rx: 2.5, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.7, 'stroke-width': 1.2 }],
                ['circle', { cx: 19, cy: 23, r: 12, fill: '#fff', 'fill-opacity': 0.4 }],
                motif(coin.motif, 19, 23, 16, '#26302b', 0.75),
                value(51.5, wide > 4 ? 27.8 : 28.5, wide > 4 ? 13 : 15.5, '#1c2420', coin.label)
            ] };
        }
        var two = coin.metal === 'bi' || coin.metal === 'ib';
        var ring = METALS[coin.metal === 'bi' ? 'gold' : coin.metal === 'ib' ? 'silver' : coin.metal];
        var core = coin.metal === 'bi' ? METALS.silver : coin.metal === 'ib' ? METALS.gold : ring;
        var nodes = [
            ['path', { d: outline(coin.shape, 28.6), fill: ring[0], stroke: ring[1], 'stroke-width': 1.4, 'stroke-linejoin': 'round' }],
            ['path', { d: outline(coin.shape, two ? 27 : 25.6), fill: 'none', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }]
        ];
        if (two) nodes.push(['circle', { cx: 30, cy: 30, r: 20.5, fill: core[0], stroke: core[1], 'stroke-width': 0.9 }]);
        if (coin.motif === 'stars') {
            // Les douze étoiles de l'Europe, tout autour.
            for (var i = 0, d = ''; i < 12; i++) { var a = i * Math.PI / 6; d += star(30 + 23.4 * Math.sin(a), 30 - 23.4 * Math.cos(a), 2.3, 1, 5); }
            nodes.push(['path', { d: d, fill: ring[2], opacity: 0.7 }], value(30, 36, 16.5, core[2], coin.label));
        } else if (coin.motif) nodes.push(motif(coin.motif, 30, 20.5, 17, core[2], 0.72), value(30, two ? 42.5 : 44, two ? (wide > 4 ? 11 : wide > 3 ? 12.5 : 15) : wide > 4 ? 13 : 15, core[2], coin.label));
        return { box: [60, 60], nodes: nodes };
    }

    function set(code) { return SETS[code] || SETS.EUR; }
    // Les pièces d'une monnaie, des plus petites aux plus grandes : { value, metal, note, label, width (à l'écran, en px), … }.
    function list(code) {
        var s = set(code);
        return s.list.map(function (c) {
            var label = c[5] || (c[0] >= 100 ? c[0] / 100 + ' ' + s.symbol : c[0] + ' ' + s.minor);
            var out = { value: c[0], metal: c[1], note: c[1] === 'note', label: label.replace(' ', '\u00a0'), minorName: s.name };
            if (out.note) { out.color = c[2]; out.motif = c[3]; out.width = 76; }
            else { out.shape = c[3]; out.motif = c[4]; out.width = Math.round(45 + (c[2] - 17) * 1.15); }   // de 45 px (5 centimes suisses) à 62 px (5 francs)
            return out;
        });
    }
    return { SETS: SETS, MOTIFS: MOTIFS, list: list, quick: function (code) { return set(code).quick; }, draw: draw };
}));
