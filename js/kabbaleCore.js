// =========================================================================
// === LA KABBALE — RÈGLES (sans DOM) ===
// =========================================================================
// Les données sont dans js/kabbaleData.js ; l'écran dans js/app/kabbale.js. Ici, ce qui se calcule, testé dans tests/kabbaleCore.test.js :
//  - les séfirot (les dix, sans Daat qui ne s'ajoute pas ; celles d'une colonne ; la recherche par identifiant) ;
//  - la séfira d'un jour du compte de l'Omer (« ’Hessed chébé’Hessed » le premier soir) ;
//  - les étapes de l'histoire et les coutumes, filtrées par niveau (consensus, opinion, tradition).

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./kabbaleData.js'));
    else root.KabbaleCore = factory(root.KabbaleData);
}(typeof self !== 'undefined' ? self : this, function (Data) {
    'use strict';

    function byId(list, id) {
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    }

    function sefiraById(id) { return byId(Data.SEFIROT, id); }
    function eraById(id) { return byId(Data.ERAS, id); }
    function practiceById(id) { return byId(Data.PRACTICES, id); }

    // Les dix séfirot (Daat, qui ne s'ajoute pas aux dix, est exclue).
    function counted() {
        return Data.SEFIROT.filter(function (s) { return s.counted; });
    }

    // Les séfirot d'une colonne ('right', 'left' ou 'center'), de haut en bas.
    function inColumn(column) {
        return Data.SEFIROT.filter(function (s) { return s.column === column; }).sort(function (a, b) { return a.y - b.y; });
    }

    // Les séfirot reliées à l'une d'elles par un sentier de l'arbre.
    function neighbours(id) {
        var out = [];
        Data.PATHS.forEach(function (p) {
            if (p[0] === id) out.push(p[1]);
            if (p[1] === id) out.push(p[0]);
        });
        return out;
    }

    // Les sept attributs du cœur, dans l'ordre du compte de l'Omer (’Hessed … Yessod, puis Malkhout) : ceux qui ont une semaine (omerWeek de 1 à 7).
    function omerOrder() {
        return Data.SEFIROT.filter(function (s) { return s.omerWeek >= 1; }).sort(function (a, b) { return a.omerWeek - b.omerWeek; });
    }

    // Le jour n (1 à 49) du compte de l'Omer : { week, dayInWeek, weekSefira, daySefira }, ou null hors de 1-49.
    function omerSefira(n) {
        if (typeof n !== 'number' || n % 1 !== 0 || n < 1 || n > 49) return null;
        var order = omerOrder();
        var week = Math.ceil(n / 7);
        var dayInWeek = ((n - 1) % 7) + 1;
        return { week: week, dayInWeek: dayInWeek, weekSefira: order[week - 1], daySefira: order[dayInWeek - 1] };
    }

    function byLevel(list, level) {
        if (!level || level === 'all') return list.slice();
        if (Data.LEVELS.indexOf(level) < 0) return [];
        return list.filter(function (x) { return x.level === level; });
    }
    function erasByLevel(level) { return byLevel(Data.ERAS, level); }
    function practicesByLevel(level) { return byLevel(Data.PRACTICES, level); }

    return { sefiraById: sefiraById, eraById: eraById, practiceById: practiceById, counted: counted, inColumn: inColumn, neighbours: neighbours,
        omerOrder: omerOrder, omerSefira: omerSefira, erasByLevel: erasByLevel, practicesByLevel: practicesByLevel };
}));
