// =========================================================================
// === TIKOUN 'HATSOT : CE QUI SE DIT CETTE NUIT, ET QUAND ===
// =========================================================================
// Pour le guide en tête du Tikoun 'Hatsot (js/app/siddur.js), « En ce moment » et l'accueil. Pur : testable sous `npm test`.
//
// À RELIRE PAR UN RAV. Les règles viennent de deux listes qui concordent (Hidabroot, question 270888, d'après Halakha Beroura 1, 8-9 ;
// Sheilot.com, « Common Laws Regarding the Recitation of Tikkun Chatzot »), consultées le 22 décembre 2026 :
//  - rien : Chabbat, Yom Tov (Roch Hachana et Kippour compris), 'Hol haMoed Pessah ;
//  - Ra'hel seul : la nuit du 9 Av (celle du jeûne, s'il est reporté) ;
//  - Léa seul : les jours sans Tahanoun, tout Tichri, le Omer, l'année de chemita en terre d'Israël, après le molad du mois qui vient,
//    chez un marié ou un endeuillé, et la nuit d'avant une brit mila pour le père, le mohel et le sandak ;
//  - Ra'hel puis Léa : les autres nuits.
// Le temps : de 'Hatsot laïla à l'aube. Après midi, pendant les Trois Semaines : le Tikoun Ra'hel (usage de beaucoup).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'), require('./zmanimCore.js'));
    else root.HatsotCore = factory(root.HebrewCalendarCore, root.CalendarYearCore, root.ZmanimCore);
}(typeof self !== 'undefined' ? self : this, function (HC, CY, Z) {
    'use strict';

    // La chemita : les années hébraïques divisibles par sept (5782, 5789…).
    function isShemita(year) { return year % 7 === 0; }

    // Le molad du mois qui suit celui de `h` (instant UTC).
    function nextMolad(h) {
        var list = HC.monthsOf(h.year);
        var i = list.map(function (m) { return m.id; }).indexOf(h.month);
        return h.month === 'Elul' || i === list.length - 1 ? Z.moladOf(h.year + 1, list[0].id) : Z.moladOf(h.year, list[i + 1].id);
    }

    // o : { ctx (SiddurCore.contextFor du jour hébraïque de la nuit), at (l'instant où l'on dirait le Tikoun), personal (maison en deuil, 'hatan, brit mila) }
    // → { rahel, lea, why } ; `why` : la raison, traduite par l'écran (tools.sd_hz_why_<why>).
    function plan(o) {
        var c = o.ctx, f = c.flags, h = c.hebrew;
        var none = function (why) { return { rahel: false, lea: false, why: why }; };
        var lea = function (why) { return { rahel: false, lea: true, why: why }; };
        if (f.shabbat) return none('shabbat');
        if (f.yomTov) return none('yomtov');
        if (f.chPesach) return none('pessah');
        if (f.tishaBav) return { rahel: true, lea: false, why: 'av9' };
        if (h.month === 'Tishri') return lea(h.day <= 10 ? 'aseret' : f.chSukkot ? 'souccot' : 'tichri');
        if (c.omer > 0) return lea('omer');
        if (Z.noTachanun(c.fixed, c.israel)) return lea('tahanoun');
        if (c.israel && isShemita(h.year)) return lea('chemita');
        if (o.personal) return lea('personal');
        if (o.at !== undefined && o.at !== null && o.at >= nextMolad(h)) return lea('molad');
        return { rahel: true, lea: true, why: 'usual' };
    }

    // La nuit en cours (de la sortie des étoiles à l'aube), sinon celle qui vient : { fixed (son jour hébraïque), start, end, now }.
    // start / end : 'Hatsot laïla et l'aube (null si le lieu manque ou si l'horaire n'existe pas) ; now : le temps du Tikoun est là.
    // Sans lieu (`local` : { year, month, day, hour } de l'appareil) : la nuit d'avant six heures du matin est celle du jour civil.
    function night(place, nowMs, opts, local) {
        var d = place ? Z.civilDateOf(place.tz, nowMs) : local;
        var today = CY.gregorianToFixed(d.year, d.month, d.day);
        if (!place) return { fixed: d.hour < 6 ? today : today + 1, start: null, end: null, now: false };
        var on = function (shift, key) {
            var x = new Date(Date.UTC(d.year, d.month - 1, d.day + shift));
            return Z.rounded(Z.zmanim(place, x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), opts || {}), key);
        };
        var alot = on(0, 'alot');
        // Pas d'aube (très hautes latitudes, l'été) : le lever la remplace pour savoir quelle nuit c'est ; la fin reste inconnue.
        var dawn = alot !== null ? alot : on(0, 'netz');
        var early = dawn !== null && nowMs < dawn;
        var start = on(early ? -1 : 0, 'chatzotLayla'), end = early ? alot : on(1, 'alot');
        return { fixed: early ? today : today + 1, start: start, end: end, now: start !== null && end !== null && nowMs >= start && nowMs < end };
    }

    // Les Trois Semaines, l'après-midi (de 'Hatsot hayom au coucher) : du 18 Tamouz au 8 Av, sauf Chabbat et Roch 'Hodech.
    // `ctx` : le contexte du jour (pas celui de la nuit) ; z : les horaires du jour civil.
    function afternoon(ctx, z, nowMs) {
        var h = ctx.hebrew, f = ctx.flags;
        var inside = (h.month === 'Tamuz' && h.day >= 18) || (h.month === 'Av' && h.day <= 8);
        if (!inside || f.shabbat || f.rc || f.tishaBav || !z) return false;
        var noon = Z.rounded(z, 'chatzot'), shkia = Z.rounded(z, 'shkia');
        return noon !== null && shkia !== null && nowMs >= noon && nowMs < shkia;
    }

    return { isShemita: isShemita, nextMolad: nextMolad, plan: plan, night: night, afternoon: afternoon };
}));
