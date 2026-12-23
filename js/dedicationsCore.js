// Dédicaces de l'étude du jour : règles communes à l'application (js/app/dedications.js) et au serveur (server/dedications/).
// Pur : testable sous `node --test`. Tous les noms sont affichés, au même format, dans l'ordre reçu (celui des réservations).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DedicationsCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les intentions, dans l'ordre d'affichage.
    var TYPES = [
        { id: 'nichmat', label: 'Élévation de l’âme de' },
        { id: 'refoua', label: 'Réfoua chéléma de' },
        { id: 'hatslaha', label: 'Réussite de' },
        { id: 'mariage', label: 'Mariage de' }
    ];
    var NAME_MAX = 30;
    // Lettres de toute écriture (avec leurs points), espaces, traits d'union et apostrophes : ni chiffres, ni adresses, ni balises.
    var NAME_RE = /^\p{L}[\p{L}\p{M} '’\-]*$/u;

    function cleanName(value) {
        if (typeof value !== 'string') return null;
        var s = value.replace(/\s+/g, ' ').trim();
        return s && s.length <= NAME_MAX && NAME_RE.test(s) ? s : null;
    }

    function isDate(value) {
        var m = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        if (!m) return false;
        var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
        return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
    }

    function dateKey(civil) {
        function two(n) { return (n < 10 ? '0' : '') + n; }
        return civil.year + '-' + two(civil.month) + '-' + two(civil.day);
    }

    // Une dédicace sûre ({ type, name, link: 'ben' | 'bat', parent }) ou null.
    function clean(d) {
        if (!d || !TYPES.some(function (t) { return t.id === d.type; })) return null;
        var name = cleanName(d.name), parent = cleanName(d.parent);
        if (!name || !parent || (d.link !== 'ben' && d.link !== 'bat')) return null;
        return { type: d.type, name: name, link: d.link, parent: parent };
    }

    // Les dédicaces groupées par intention : [{ type, label, names: ['David ben Sarah', …] }]. Une entrée invalide est ignorée.
    function group(list) {
        var safe = (Array.isArray(list) ? list : []).map(clean).filter(Boolean);
        return TYPES.map(function (t) {
            return {
                type: t.id, label: t.label,
                names: safe.filter(function (d) { return d.type === t.id; }).map(function (d) { return d.name + ' ' + d.link + ' ' + d.parent; })
            };
        }).filter(function (g) { return g.names.length; });
    }

    // --- Réservation -----------------------------------------------------------------------------------------------------------------------
    // Les jours sont des « jours fixes » (HebrewCalendarCore.fixedOfGregorian) : des entiers qu'on peut ajouter.
    var LEAD_DAYS = 2;   // on réserve au moins 24 h à l'avance : à partir d'après-demain

    function civilOfFixed(fixed) {
        var d = new Date((fixed - 719163) * 86400000);
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    }

    // Le mois hébraïque qui contient un jour : { year, month, first, days, lead } (lead : cases vides avant le 1er, dimanche en tête).
    function monthGrid(H, fixed) {
        var h = H.hebrewFromFixed(fixed);
        var first = fixed - (h.day - 1);
        var days = H.monthsOf(h.year).filter(function (m) { return m.id === h.month; })[0].days;
        return { year: h.year, month: h.month, first: first, days: days, lead: H.weekdayOf(first) };
    }

    // La période choisie en touchant un jour : ce jour, ou sa semaine du dimanche au Chabbat. allowed : elle commence assez tard.
    function period(H, mode, fixed, today) {
        var start = mode === 'week' ? fixed - H.weekdayOf(fixed) : fixed;
        var end = mode === 'week' ? start + 6 : start;
        return { start: start, end: end, allowed: start >= today + LEAD_DAYS };
    }

    return { LEAD_DAYS: LEAD_DAYS, civilOfFixed: civilOfFixed, monthGrid: monthGrid, period: period, TYPES: TYPES, NAME_MAX: NAME_MAX, cleanName: cleanName, isDate: isDate, dateKey: dateKey, clean: clean, group: group };
}));
