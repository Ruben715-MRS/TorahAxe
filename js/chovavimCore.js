// =========================================================================
// === CHOVAVIM : LES SEMAINES DE CHEMOT À MICHPATIM (OU TETSAVÉ) ===
// =========================================================================
// Pour la ligne de l'accueil et sa fiche (js/app/chovavim.js). Pur : testable sous `npm test`.
// Les initiales de Chemot, Vaéra, Bo, Béchala'h, Yitro, Michpatim ; les années embolismiques, on ajoute Térouma et Tetsavé.
// La période est celle des semaines dont le Chabbat lit l'une de ces parachiot (du dimanche au Chabbat).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ChovavimCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SHEMOT = 12, MISHPATIM = 17, TETZAVEH = 19;   // rang de la paracha (0 = Berechit)

    // o : { parasha (rang de la paracha du Chabbat qui vient), leap (année embolismique), fixed (jour civil), weekday (0 = dimanche) }
    // → null, ou { parasha, last (rang de la dernière paracha), end (le jour fixe du dernier Chabbat) }.
    function state(o) {
        var last = o.leap ? TETZAVEH : MISHPATIM;
        if (!(o.parasha >= SHEMOT && o.parasha <= last)) return null;
        return { parasha: o.parasha, last: last, end: o.fixed + (6 - o.weekday) + 7 * (last - o.parasha) };
    }

    return { state: state };
}));
