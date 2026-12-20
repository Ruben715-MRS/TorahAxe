// =========================================================================
// === JEÛNES : OÙ EN EST-ON ? ===
// =========================================================================
// Le jeûne du jour (ou de demain) et sa phase, pour la carte de l'accueil et l'écran du jeûne (js/app/fast.js). Pur : testable sous `npm test`.
// Jeûnes concernés : ceux de kind 'fast' du calendrier (Guédalia, 10 Tévet, Esther, 17 Tamouz, 9 Av), et Yom Kippour (une fête de la Torah, de kind 'moed').
//  - jeûnes mineurs : de l'aube (alot) à la fin du jeûne (fastEnd) du jour même ;
//  - 9 Av : du coucher du soleil (shkia) la veille à la fin du jeûne (fastEnd) du jour : la même fin que les autres jeûnes publics
//    (Choulhan Aroukh, Ora'h 'Haïm 562:1 ; Yalkout Yossef) ;
//  - Yom Kippour : de l'allumage des bougies (candles) la veille à la fin de la fête (havdalah, comme à la sortie de Chabbat).
// Les horaires viennent de ZmanimCore (fournis par l'appelant : zmanimOf(fixed civil) → { alot, shkia, fastEnd, candles, havdalah } en ms, ou null sans lieu).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'));
    else root.FastCore = factory(root.HebrewCalendarCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    // Le jeûne qui tombe le jour civil `fixed`, ou null.
    function fastOn(fixed, israel) {
        var h = C.hebrewFromFixed(fixed);
        var all = C.feastsOf(h.year, israel);
        for (var i = 0; i < all.length; i++) if ((all[i].kind === 'fast' || all[i].id === 'kippour') && all[i].fixed === fixed) return all[i];
        return null;
    }

    function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

    // o : { fixed (jour civil du lieu), israel, now (ms), zmanimOf: fixed → { alot, shkia, fastEnd } | null }.
    // → null (ni aujourd'hui ni demain), ou { id, fixed, eveStart (9 Av), phase, start, end, progress } :
    //  phase 'eve' (demain ; le 9 Av, la veille avant le coucher), 'before' (aujourd'hui, avant l'aube), 'during', 'after' (fini, jusqu'à minuit).
    //  start, end : ms ou null (sans lieu) ; progress : 0 → 1 pendant le jeûne, null sans horaires.
    function state(o) {
        var zOf = o.zmanimOf || function () { return null; };
        var today = fastOn(o.fixed, o.israel), tomorrow = today ? null : fastOn(o.fixed + 1, o.israel);
        var f = today || tomorrow;
        if (!f) return null;
        var kippour = f.id === 'kippour', eveStart = kippour || f.id === 'tichabav';
        var zDay = zOf(f.fixed) || {}, zEve = eveStart ? (zOf(f.fixed - 1) || {}) : null;
        var start = kippour ? num(zEve.candles) : eveStart ? num(zEve.shkia) : num(zDay.alot);
        var end = kippour ? num(zDay.havdalah) : f.id === 'tichabav' && num(zDay.fastEndAv) !== null ? num(zDay.fastEndAv) : num(zDay.fastEnd);   // 9 Av : pas le réglage des jeûnes mineurs
        var now = o.now, phase;
        if (start === null || end === null) {
            start = end = null;
            phase = today ? 'during' : 'eve';
        } else if (now < start) phase = today ? 'before' : 'eve';
        else if (now < end) phase = 'during';
        else phase = 'after';
        var progress = start === null ? null : phase === 'during' ? (now - start) / (end - start) : phase === 'after' ? 1 : 0;
        return { id: f.id, fixed: f.fixed, eveStart: eveStart, phase: phase, start: start, end: end, progress: progress };
    }

    return { fastOn: fastOn, state: state };
}));
