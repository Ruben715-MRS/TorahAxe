// =========================================================================
// === ROCH HACHANA : LA VEILLE ET LES DEUX JOURS ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Roch Hachana (js/app/roch-hachana.js). Pur : testable sous `npm test`.
//  - 'eve' : la veille (29 Elloul) : Hatarat nedarim le matin, la fête commence ce soir ;
//  - 'day' : le 1er ou le 2e Tichri (deux jours, en Israël comme en diaspora), avec `day`.
// `shabbatFirst` : le 1er jour est un Chabbat (on ne sonne pas du Chofar ce jour-là). `eruv` : le 2e jour est un vendredi (Érouv tavchilin la veille).
// Roch Hachana ne tombe jamais un dimanche, un mercredi ni un vendredi (« lo ADOU Roch »).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'));
    else root.RochHachanaCore = factory(root.HebrewCalendarCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (C, CY) {
    'use strict';

    // o : { fixed (jour civil) } → null, ou { phase, first (le 1er Tichri), year (la nouvelle année), day?, shabbatFirst, eruv }.
    function state(o) {
        var year = C.hebrewFromFixed(o.fixed + 1).year;
        var first = CY.hebrewToFixed(year, 'Tishri', 1);
        var out = { first: first, year: year, shabbatFirst: C.weekdayOf(first) === 6, eruv: C.weekdayOf(first + 1) === 5 };
        if (o.fixed === first - 1) out.phase = 'eve';
        else if (o.fixed === first || o.fixed === first + 1) { out.phase = 'day'; out.day = o.fixed - first + 1; }
        else return null;
        return out;
    }

    return { state: state };
}));
