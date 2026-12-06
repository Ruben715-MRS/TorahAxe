// =========================================================================
// === CHAVOUOT : LA VEILLE ET LES JOURS DE LA FÊTE ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Chavouot (js/app/chavouot.js). Pur : testable sous `npm test`.
//  - 'eve' : la veille (5 Sivan), la fête commence ce soir ;
//  - 'day' : le 6 Sivan (et le 7 en diaspora), avec `day` et `total`.
// `eruv` : la fête commence un vendredi, le Chabbat la suit : on fait l'Érouv tavchilin la veille (jeudi).
// `shabbatEve` : la veille est un Chabbat : les bougies s'allument après sa sortie.
// Chavouot ne tombe jamais un mardi, un jeudi ni un Chabbat (il suit Pessah d'un jour de semaine).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'));
    else root.ChavouotCore = factory(root.HebrewCalendarCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (C, CY) {
    'use strict';

    // o : { fixed (jour civil), israel } → null, ou { phase, first (le 6 Sivan), year, total, day?, eruv, shabbatEve, secondNight }.
    function state(o) {
        var year = C.hebrewFromFixed(o.fixed + 2).year;
        var first = CY.hebrewToFixed(year, 'Sivan', 6);
        var total = o.israel ? 1 : 2;
        var out = { first: first, year: year, total: total, eruv: C.weekdayOf(first) === 5, shabbatEve: C.weekdayOf(first - 1) === 6, secondNight: false };
        if (o.fixed === first - 1) out.phase = 'eve';
        else if (o.fixed >= first && o.fixed < first + total) {
            out.phase = 'day';
            out.day = o.fixed - first + 1;
            out.secondNight = !o.israel && out.day === 1;   // ce soir, le second jour (diaspora)
        } else return null;
        return out;
    }

    return { state: state };
}));
