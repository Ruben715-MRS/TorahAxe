// =========================================================================
// === SOUCCOT, CHEMINI ATSÉRET ET SIM'HAT TORAH : LA VEILLE ET LES JOURS DE LA FÊTE ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Souccot (js/app/souccot.js). Pur : testable sous `npm test`.
//  - 'eve' : la veille (14 Tichri), la fête commence ce soir ;
//  - 'day' : du 15 Tichri à Sim'hat Torah (22 Tichri en Israël, où il se confond avec Chemini Atséret ; 23 Tichri en diaspora).
// Souccot dure SEPT jours ; Chemini Atséret (un jour en Israël, deux avec Sim'hat Torah en diaspora) est une autre fête. `ringDay` / `ringTotal` sont la jauge de la
// fête en cours : jour N / 7 pendant Souccot, puis 1 / 1 (Israël) ou N / 2 pour Chemini Atséret. `last` : le dernier jour (fixe) de la fête en cours ou qui vient.
// `day` va de 1 à 8 (Israël) ou 9 (diaspora), compté depuis le 15 Tichri ; `kind` dit ce qu'est le jour :
//  'yt' (jour de fête de Souccot : le 15, et le 16 en diaspora), 'hm' ('Hol haMoed), 'hr' (Hocha'ana Rabba, le 21), 'chemini' (le 22), 'simhat' (le 23, diaspora).
// En Israël, le 22 est 'chemini' avec `simhat` vrai. `loulav` : on prend les quatre espèces (du 1er au 7e jour, sauf Chabbat).
// `oushpiz` : l'invité du jour (0 = Avraham … 6 = David), du 1er au 7e jour. `eruv` : l'Érouv tavchilin se fait ce jour-là (veille d'un jour de fête suivi
// d'un Chabbat). `tonight` : ce qui commence ce soir ('second' : le 2e soir de fête, 'chemini', 'simhat'), ou null.
// Le 15 Tichri tombe le même jour de la semaine que Roch Hachana : jamais un dimanche, un mercredi ni un vendredi.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'));
    else root.SouccotCore = factory(root.HebrewCalendarCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (C, CY) {
    'use strict';

    // Faut-il un Érouv tavchilin la veille de ce bloc de jours de fête ? Oui si l'un d'eux est un vendredi (le Chabbat suit la fête).
    function needsEruv(start, n) {
        for (var i = 0; i < n; i++) if (C.weekdayOf(start + i) === 5) return true;
        return false;
    }

    // o : { fixed (jour civil), israel } → null, ou { phase, first (15 Tichri), year, total, day?, kind?, simhat, shabbat, shabbatFirst, loulav, oushpiz, eruv, tonight }.
    function state(o) {
        var year = C.hebrewFromFixed(o.fixed).year;
        var first = CY.hebrewToFixed(year, 'Tishri', 15);
        var n = o.israel ? 1 : 2;
        var end = 7 + n;
        var out = { first: first, year: year, ringDay: 0, ringTotal: 7, last: first + 6, shabbat: C.weekdayOf(o.fixed) === 6, shabbatFirst: C.weekdayOf(first) === 6,
            simhat: false, loulav: false, oushpiz: null, eruv: false, tonight: null };
        if (o.fixed === first - 1) {
            out.phase = 'eve';
            out.eruv = needsEruv(first, n);
            return out;
        }
        if (o.fixed < first || o.fixed >= first + end) return null;
        var day = o.fixed - first + 1;
        out.phase = 'day';
        out.day = day;
        out.ringDay = day <= 7 ? day : day - 7;
        out.ringTotal = day <= 7 ? 7 : n;
        out.last = day <= 7 ? first + 6 : first + end - 1;
        out.kind = day <= n ? 'yt' : day < 7 ? 'hm' : day === 7 ? 'hr' : day === 8 ? 'chemini' : 'simhat';
        out.simhat = day === 9 || (o.israel && day === 8);
        out.loulav = day <= 7 && !out.shabbat;
        out.oushpiz = day <= 7 ? day - 1 : null;
        out.eruv = day === 7 && needsEruv(first + 7, n);
        out.tonight = !o.israel && day === 1 ? 'second' : day === 7 ? 'chemini' : !o.israel && day === 8 ? 'simhat' : null;
        return out;
    }

    return { state: state };
}));
