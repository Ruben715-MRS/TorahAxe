// =========================================================================
// === LES TROIS SEMAINES (BEN HAMÉTSARIM) : OÙ EN EST-ON ? ===
// =========================================================================
// Du lendemain du 17 Tamouz à la veille du 9 Av : le jour des trois semaines (1 → 21 jusqu'au 9 Av), la sous-période des règles de deuil
// (mêmes bornes que js/periodsCore.js : p1 du 17 Tamouz à Roch 'Hodech Av, p2 jusqu'à la semaine du 9 Av, p3 cette semaine), les Neuf Jours,
// et le Chabbat qui vient avec sa haftara (les trois haftarot de remontrance : Divré Yirmeyahou, Chim'ou, 'Hazon).
// Pur : testable sous `npm test`. Le jeûne lui-même (17 Tamouz, 9 Av, et leurs veilles) a sa propre carte (js/fastCore.js).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'));
    else root.ThreeWeeksCore = factory(root.HebrewCalendarCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (C, Y) {
    'use strict';

    var HAFTAROT = ['divre', 'chimou', 'hazon'];

    // o : { fixed, israel } → null hors des trois semaines, ou
    //  { day (1 = 18 Tamouz … 21 = 9 Av), total: 21, year, start (17 Tamouz), av1, av9 (9 Av du calendrier), weekStart (début de p3), fast (jour du jeûne, reporté au dimanche si le 9 Av est un Chabbat),
    //    phase 'p1' | 'p2' | 'p3', nine (Neuf Jours : depuis Roch 'Hodech Av), shabbat (aujourd'hui est Chabbat),
    //    nextShabbat (fixed du prochain Chabbat, aujourd'hui compris), haftara ('divre' | 'chimou' | 'hazon' : celle de ce Chabbat) }.
    function state(o) {
        var h = C.hebrewFromFixed(o.fixed);
        var start = Y.hebrewToFixed(h.year, 'Tamuz', 17);
        var av1 = Y.hebrewToFixed(h.year, 'Av', 1), av9 = Y.hebrewToFixed(h.year, 'Av', 9);
        if (start === null || av9 === null || o.fixed <= start || o.fixed > av9) return null;
        var tb = C.feastsOf(h.year, !!o.israel).filter(function (f) { return f.id === 'tichabav'; })[0];
        var weekStart = av9 - C.weekdayOf(av9);   // dimanche = 0
        var hazon = av9 - ((C.weekdayOf(av9) + 1) % 7);   // le Chabbat du 9 Av ou celui qui le précède
        var next = o.fixed + ((6 - C.weekdayOf(o.fixed) + 7) % 7);
        var idx = 2 - Math.round((hazon - next) / 7);
        return {
            day: o.fixed - start, total: 21, year: h.year, start: start, av1: av1, av9: av9, weekStart: weekStart, fast: tb ? tb.fixed : av9,
            phase: o.fixed < av1 ? 'p1' : o.fixed < weekStart ? 'p2' : 'p3', nine: o.fixed >= av1,
            shabbat: C.weekdayOf(o.fixed) === 6, nextShabbat: next, haftara: idx >= 0 && idx <= 2 ? HAFTAROT[idx] : null
        };
    }

    return { state: state, HAFTAROT: HAFTAROT };
}));
