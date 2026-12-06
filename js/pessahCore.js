// =========================================================================
// === PESSA'H : DE LA BÉDIKA AU DERNIER JOUR ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Pessa'h (js/app/pessah.js). Pur : testable sous `npm test`.
// Les phases, par jour civil (P = le 15 Nissan, 1er jour de Pessa'h) :
//  - 'bedika' : le jour dont le soir on fait la bédikat 'hamets : P − 2 (le soir du 13, nuit du 14) ; si le 14 tombe un Chabbat, le jeudi P − 3 ;
//  - 'burn'   : si le 14 tombe un Chabbat, le vendredi P − 2 : on brûle le 'hamets le matin (on peut encore en manger le Chabbat matin) ;
//  - 'erev'   : la veille, le 14 : finir de manger le 'hamets, le brûler (sauf le Chabbat), allumer les bougies ; le Séder ce soir ;
//  - 'day'    : les jours de la fête, de P au dernier (7 jours en Israël, 8 en diaspora), avec `day` et `total`, `yomTov` (sinon 'Hol hamoèd),
//               et `seder` : le deuxième Séder ce soir (diaspora, au soir du 1er jour).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'));
    else root.PessahCore = factory(root.HebrewCalendarCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (C, CY) {
    'use strict';

    // Les quinze étapes du Séder (le « Kadech Ourha'ts »).
    // Les étapes du 'hamets, dans l'ordre : la vente, la recherche le soir, la première annulation, le biour (brûler), la seconde annulation.
    var HAMETS = ['mekhira', 'bedika', 'bitoul_soir', 'biour', 'bitoul_matin'];
    var SEDER = ['kadech', 'ourhats', 'karpas', 'yahats', 'maguid', 'rohtsa', 'motsi', 'matsa', 'maror', 'korekh', 'choulhan', 'tsafoun', 'barekh', 'hallel', 'nirtsa'];

    // o : { fixed (jour civil), israel } → null, ou { phase, first (le 15 Nissan), year, day?, total?, yomTov?, seder (1 ou 2 : le Séder de ce soir, sinon 0), shabbatEve (le 14 est un Chabbat) }.
    function state(o) {
        var year = C.hebrewFromFixed(o.fixed + 3).year;
        var first = CY.hebrewToFixed(year, 'Nisan', 15);
        var total = o.israel ? 7 : 8, last = first + total - 1;
        var shabbatEve = C.weekdayOf(first - 1) === 6;
        var base = { first: first, year: year, total: total, shabbatEve: shabbatEve, seder: 0 };
        var f = o.fixed;
        var out = null;
        if (f === first - 1) out = { phase: 'erev', seder: 1 };
        else if (shabbatEve && f === first - 2) out = { phase: 'burn' };
        else if (shabbatEve ? f === first - 3 : f === first - 2) out = { phase: 'bedika' };
        else if (f >= first && f <= last) {
            var day = f - first + 1;
            var yomTov = o.israel ? (day === 1 || day === 7) : (day <= 2 || day >= 7);
            out = { phase: 'day', day: day, yomTov: yomTov, seder: !o.israel && day === 1 ? 2 : 0 };
        }
        if (!out) return null;
        Object.keys(out).forEach(function (k) { base[k] = out[k]; });
        return base;
    }

    // L'usage des heures du 'hamets (ZmanimCore.hametsTimes) selon le rite : séfarade → Rav Ovadia Yossef, 'Habad → 'Habad, ashkénaze → Rav Posen.
    function hametsUsage(rite) { return rite === 'habad' ? 'habad' : rite === 'ashkenaze' ? 'posen' : 'ovadia'; }

    // Les coches gardées sur l'appareil : { year, hamets: { id: true }, seder: { 1: { id: true }, 2: {…} } } ; celles d'une autre année ne comptent plus.
    function pick(map, ids) {
        var out = {};
        if (map) ids.forEach(function (id) { if (map[id]) out[id] = true; });
        return out;
    }
    function hametsDone(saved, year) { return saved && saved.year === year ? pick(saved.hamets, HAMETS) : {}; }
    function sederDone(saved, year, n) { return saved && saved.year === year && saved.seder ? pick(saved.seder[n], SEDER) : {}; }

    function progress(done, ids) {
        var n = ids.filter(function (id) { return done[id]; }).length;
        return { n: n, total: ids.length, ratio: n / ids.length };
    }

    return { HAMETS: HAMETS, SEDER: SEDER, state: state, hametsUsage: hametsUsage, hametsDone: hametsDone, sederDone: sederDone, progress: progress };
}));
