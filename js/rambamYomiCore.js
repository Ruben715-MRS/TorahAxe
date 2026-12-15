// =========================================================================
// === LE RAMBAM DU JOUR (calcul pur) : le Michné Torah, 1 chapitre ou 3 chapitres par jour ===
// =========================================================================
// Le cycle de 1 chapitre dure 1 017 jours (js/rambamYomiTable.js, généré par scripts/build_rambam_yomi.js d'après @hebcal/learning et vérifié contre nos données :
// data/sefarim/, le livre « rambam »). Celui de 3 chapitres dure 339 jours : c'est le tableau de data/sefarim/rambam/daily3.json (Hebcal, vérifié sur Sefaria), repris dans le même fichier.
// Ce n'est pas trois jours du programme à 1 chapitre : ils divergent (« L'ordre des prières » n'y a que 4 chapitres au lieu de 5). Les deux programmes commencent le même
// jour, le 3 février 2026, et recommencent ensemble tous les trois ans (js/cyclesCore.js : mêmes ancre et durées).
// Un « chapitre » du programme est, pour la transmission de la Loi orale et les listes des commandements, un tiers de la liste (des paragraphes : « 1 à 83 »).
// Testé dans tests/rambamYomiCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./rambamYomiTable.js'));
    else root.RambamYomiCore = factory(root.CalendarYearCore, root.RambamYomiTable);
}(typeof self !== 'undefined' ? self : this, function (CY, TABLE) {
    'use strict';

    var DAYS = TABLE.DAYS, DAYS3 = TABLE.DAYS3, PARTS = TABLE.PARTS;
    var LENGTH = DAYS.length;                      // 1 017
    var START = CY.gregorianToFixed(2026, 2, 3);   // le jour 1 des deux programmes

    function mod(a, n) { return ((a % n) + n) % n; }

    function make(d) { return { part: d[0], id: PARTS[d[0]][0], fr: PARTS[d[0]][1], he: PARTS[d[0]][2], from: d[1], to: d[2] }; }

    // La lecture n° k (0…1 016) du programme à 1 chapitre : { part (rang dans le livre), id, fr, he, from, to }.
    function reading(k) { return make(DAYS[mod(k, LENGTH)]); }

    // Les lectures du jour fixe `fixed` : une (programme à 1 chapitre) ou une par partie touchée (programme à 3 chapitres : une à trois parties).
    function forFixed(fixed, track) {
        if (!Number.isInteger(fixed)) return [];
        var n = fixed - START;
        if (track === 3) return DAYS3[mod(n, DAYS3.length)].map(make);
        return [reading(mod(n, LENGTH))];
    }

    // Les lectures d'une même partie qui se suivent sont réunies : trois chapitres de « Le Chabbat » donnent un seul groupe, de 1 à 3.
    function groups(readings) {
        var out = [];
        readings.forEach(function (r) {
            var last = out[out.length - 1];
            if (last && last.part === r.part) last.to = r.to;
            else out.push({ part: r.part, id: r.id, fr: r.fr, he: r.he, from: r.from, to: r.to });
        });
        return out;
    }

    // Le texte du jour, en français : « Le Chabbat 1 à 3 », « Les serments 4 » ; deux parties : « Les vœux 13 · Le naziréat 1 à 2 ».
    // Les listes (transmission de la Loi orale, commandements) comptent des paragraphes : « Les commandements positifs (1 à 83) ».
    function label(readings, lists) {
        return groups(readings).map(function (g) {
            var isList = lists && lists.indexOf(g.id) >= 0;
            var range = g.from === g.to ? String(g.from) : g.from + ' à ' + g.to;
            return g.fr + (isList ? ' (' + range + ')' : ' ' + range);
        }).join(' · ');
    }

    // Les parties d'un seul chapitre, dont les numéros sont ceux de paragraphes (listes).
    var LISTS = ['p1', 'p2', 'p3'];

    // Où ouvrir le livre : { part, chapter (rang depuis 0) } du premier chapitre du jour ; pour une liste, le chapitre unique.
    function openAt(readings) {
        var r = readings[0];
        return r ? { part: r.part, chapter: LISTS.indexOf(r.id) >= 0 ? 0 : r.from - 1 } : null;
    }

    return { reading: reading, forFixed: forFixed, groups: groups, label: function (readings) { return label(readings, LISTS); }, openAt: openAt, START: START, LENGTH: LENGTH, LENGTH3: DAYS3.length, LISTS: LISTS };
}));
