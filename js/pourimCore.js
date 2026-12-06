// =========================================================================
// === POURIM : LA VEILLE, LE JOUR, LES MITSVOT DU JOUR ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Pourim (js/app/pourim.js). Pur : testable sous `npm test`.
//  - la veille (jour civil du 13 Adar, ou du 13 Adar II) : la Méguila se lit ce soir ;
//  - le jour (14 Adar) : les quatre mitsvot du jour.
// Chouchan Pourim (le 15, dans les villes fortifiées comme Jérusalem) n'est pas encore pris en compte : l'application ne connaît pas la ville.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'));
    else root.PourimCore = factory(root.HebrewCalendarCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    // Les mitsvot à cocher, dans l'ordre du jour : la Méguila du soir, celle du jour, les cadeaux, les dons, le repas.
    var MITSVOT = ['meguila_soir', 'meguila_jour', 'michloah', 'matanot', 'seouda'];

    function pourimOf(fixed, israel) {
        var h = C.hebrewFromFixed(fixed);
        var all = C.feastsOf(h.year, israel);
        for (var i = 0; i < all.length; i++) if (all[i].id === 'pourim') return all[i];
        return null;
    }

    // o : { fixed (jour civil), israel } → null, ou { phase: 'eve' | 'day', fixed (le jour de Pourim), year (année hébraïque) }.
    function state(o) {
        var p = pourimOf(o.fixed, o.israel);
        if (!p) return null;
        var year = C.hebrewFromFixed(p.fixed).year;
        if (o.fixed === p.fixed) return { phase: 'day', fixed: p.fixed, year: year };
        if (o.fixed === p.fixed - 1) return { phase: 'eve', fixed: p.fixed, year: year };
        return null;
    }

    // Les coches gardées sur l'appareil : { year, done: { id: true } }. Celles d'une autre année ne comptent plus.
    function doneOf(saved, year) {
        var out = {};
        if (!saved || saved.year !== year || !saved.done) return out;
        MITSVOT.forEach(function (id) { if (saved.done[id]) out[id] = true; });
        return out;
    }

    function progress(done) {
        var n = MITSVOT.filter(function (id) { return done[id]; }).length;
        return { n: n, total: MITSVOT.length, ratio: n / MITSVOT.length };
    }

    return { MITSVOT: MITSVOT, state: state, doneOf: doneOf, progress: progress };
}));
