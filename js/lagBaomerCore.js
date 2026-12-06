// =========================================================================
// === LAG BAOMER : LA VEILLE ET LE JOUR ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Lag BaOmer (js/app/lag-baomer.js). Pur : testable sous `npm test`.
//  - la veille (jour civil du 17 Iyar) : la fête commence ce soir (feux, Hilloula de Rabbi Chimon bar Yo'haï ; pas de Tahanoun à Minha) ;
//  - le jour (18 Iyar, le 33e jour du Omer).
// `friday` : Lag BaOmer tombe un vendredi (les séfarades peuvent alors se couper les cheveux ce jour-là, en l'honneur du Chabbat).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'));
    else root.LagBaomerCore = factory(root.HebrewCalendarCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    // o : { fixed (jour civil), israel } → null, ou { phase: 'eve' | 'day', fixed (le 18 Iyar), year, friday }.
    function state(o) {
        var h = C.hebrewFromFixed(o.fixed + 1);
        var all = C.feastsOf(h.year, o.israel), f = null;
        for (var i = 0; i < all.length; i++) if (all[i].id === 'lagbaomer') f = all[i];
        if (!f) return null;
        var out = { fixed: f.fixed, year: h.year, friday: C.weekdayOf(f.fixed) === 5 };
        if (o.fixed === f.fixed) out.phase = 'day';
        else if (o.fixed === f.fixed - 1) out.phase = 'eve';
        else return null;
        return out;
    }

    return { state: state };
}));
