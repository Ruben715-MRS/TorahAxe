// =========================================================================
// === POURIM : LA VEILLE, LE JOUR, LES MITSVOT DU JOUR ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Pourim (js/app/pourim.js). Pur : testable sous `npm test`.
//  - la veille (jour civil du 13 Adar, ou du 13 Adar II) : la Méguila se lit ce soir ;
//  - le jour (14 Adar) : les quatre mitsvot du jour.
// À Jérusalem (ville fortifiée, réglage du profil) : Chouchan Pourim, le 15 Adar. Quand le 15 tombe un Chabbat, c'est « Pourim méchoulach » :
// la Méguila et les dons aux pauvres le vendredi, Al hanissim le Chabbat, le festin et les cadeaux le dimanche ; la carte reste du vendredi au dimanche.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'));
    else root.PourimCore = factory(root.HebrewCalendarCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    // Les mitsvot à cocher, dans l'ordre du jour : la Méguila du soir, celle du jour, les cadeaux, les dons, le repas.
    var MITSVOT = ['meguila_soir', 'meguila_jour', 'michloah', 'matanot', 'seouda'];

    function feastOf(fixed, israel, id) {
        var h = C.hebrewFromFixed(fixed);
        var all = C.feastsOf(h.year, israel);
        for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
        return null;
    }

    // o : { fixed (jour civil), israel, jerusalem } → null, ou { phase: 'eve' | 'day', fixed (le jour de Pourim), year, jerusalem, meshoulash }.
    function state(o) {
        var p = feastOf(o.fixed, o.israel, o.jerusalem ? 'chouchan' : 'pourim');
        if (!p) return null;
        var year = C.hebrewFromFixed(p.fixed).year;
        var meshoulash = !!o.jerusalem && C.weekdayOf(p.fixed) === 6;
        var first = meshoulash ? p.fixed - 1 : p.fixed, last = meshoulash ? p.fixed + 1 : p.fixed;
        var out = { fixed: p.fixed, year: year, jerusalem: !!o.jerusalem, meshoulash: meshoulash };
        if (o.fixed >= first && o.fixed <= last) out.phase = 'day';
        else if (o.fixed === first - 1) out.phase = 'eve';
        else return null;
        return out;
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
