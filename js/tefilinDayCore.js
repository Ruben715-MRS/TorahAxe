// =========================================================================
// === TÉFILINES DU JOUR : SUIVI, COMPTEUR ET RAPPEL AVANT LE COUCHER DU SOLEIL (calculs purs, sans DOM) ===
// =========================================================================
// Pour qui s'engage à les mettre chaque jour : la carte de l'accueil dit s'il reste à le faire et jusqu'à quand, « C'est fait » le coche, et un
// rappel part avant la chkia SEULEMENT si ce n'est pas coché. Rien le Chabbat ni à Yom Tov ; à 'Hol haMoed, selon l'usage.
// Le compteur additionne les jours cochés (mois hébraïque et total) : pas de « série » qu'un oubli remettrait à zéro.
// À 'Hol haMoed, par défaut on ne les met pas ; qui a cet usage le choisit dans « Suivi ».
// Testé dans tests/tefilinDayCore.test.js. Écrans : js/app/tefilin-day.js ; rappels : js/notifications.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./hebrewCalendarCore.js'), require('./zmanimCore.js'), require('./siddurCore.js'));
    else root.TefilinDayCore = factory(root.CalendarYearCore, root.HebrewCalendarCore, root.ZmanimCore, root.SiddurCore);
}(typeof self !== 'undefined' ? self : this, function (CY, HC, Z, S) {
    'use strict';

    var MIN = 60000, DAY = 86400000;
    var BEFORE = [0, 30, 60, 120, 180];       // minutes avant la chkia ; 0 : pas de rappel
    var CHOL = ['no', 'yes'];                 // les met-on à 'Hol haMoed ?

    function defaults() { return { on: false, before: 60, chol: 'no', done: [] }; }

    function normalize(raw) {
        var out = defaults();
        if (!raw || typeof raw !== 'object') return out;
        out.on = raw.on === true;
        if (BEFORE.indexOf(raw.before) !== -1) out.before = raw.before;
        if (CHOL.indexOf(raw.chol) !== -1) out.chol = raw.chol;
        if (Array.isArray(raw.done)) {
            out.done = raw.done.filter(function (d, i, a) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && a.indexOf(d) === i; }).sort();
        }
        return out;
    }

    // Seuls les rites ashkénaze et 'Habad peuvent choisir de mettre les téfilines à 'Hol haMoed.
    // Le séfarade ne les met jamais à 'Hol haMoed : le choix n'existe pas pour lui.
    function allowsChol(rite) { return rite === 'ashkenaze' || rite === 'habad'; }

    // L'état tel qu'il s'applique au rite choisi : pour le séfarade, « Hol haMoed » est forcé à « non ».
    function forRite(raw, rite) {
        var s = normalize(raw);
        if (!allowsChol(rite)) s.chol = 'no';
        return s;
    }

    function iso(date) {
        return date.year + '-' + (date.month < 10 ? '0' : '') + date.month + '-' + (date.day < 10 ? '0' : '') + date.day;
    }
    function fixedOf(date) { return CY.gregorianToFixed(date.year, date.month, date.day); }

    // Met-on les téfilines ce jour-là ? (`fixed` : numéro du jour, voir CalendarYearCore)
    function isTefilinDay(fixed, israel, chol) {
        var f = S.contextFor(fixed, israel).flags;
        if (f.shabbat || f.yomTov) return false;
        return !f.ch || chol === 'yes';
    }

    function toggle(stateRaw, key) {
        var s = normalize(stateRaw);
        var i = s.done.indexOf(key);
        if (i === -1) s.done.push(key); else s.done.splice(i, 1);
        s.done.sort();
        return s;
    }

    // Les jours cochés : ce mois hébraïque, et en tout.
    function counts(stateRaw, date) {
        var s = normalize(stateRaw);
        var now = HC.hebrewFromFixed(fixedOf(date));
        var month = s.done.filter(function (key) {
            var p = key.split('-');
            var h = HC.hebrewFromFixed(CY.gregorianToFixed(+p[0], +p[1], +p[2]));
            return h.year === now.year && h.month === now.month;
        }).length;
        return { month: month, total: s.done.length };
    }

    function israelFor(place, israelOpt) { return typeof israelOpt === 'boolean' ? israelOpt : !!place && Z.inIsrael(place); }

    // La journée en cours : null si l'on ne met pas les téfilines aujourd'hui.
    //  phase : 'early' (avant l'heure) | 'open' | 'over' (après la chkia) | 'unknown' (pas de lieu, ou pas de coucher du soleil).
    function view(stateRaw, place, zmanimOpts, now, israelOpt) {
        var s = normalize(stateRaw);
        var date;
        if (place) date = Z.civilDateOf(place.tz, now);
        else { var d = new Date(now); date = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
        var israel = israelFor(place, israelOpt);
        var fixed = fixedOf(date);
        if (!isTefilinDay(fixed, israel, s.chol)) return null;
        var z = place ? Z.zmanim(place, date.year, date.month, date.day, zmanimOpts) : null;
        var start = z ? Z.rounded(z, 'misheyakir') : null;
        var end = z ? Z.rounded(z, 'shkia') : null;
        var phase = !Number.isFinite(end) ? 'unknown' : now >= end ? 'over' : Number.isFinite(start) && now < start ? 'early' : 'open';
        var flags = S.contextFor(fixed, israel).flags;
        return { key: iso(date), date: date, start: start, end: end, phase: phase, done: s.done.indexOf(iso(date)) !== -1, tishaBav: !!flags.tishaBav };
    }

    // Les rappels des prochains jours : [{ at, kind: 'tefilin', time }] (`time` : la chkia). Rien pour un jour déjà coché.
    function plan(stateRaw, place, zmanimOpts, fromMs, days, israelOpt) {
        var s = normalize(stateRaw);
        if (!s.on || !s.before || !place) return [];
        var israel = israelFor(place, israelOpt);
        var today = Z.civilDateOf(place.tz, fromMs);
        var out = [];
        for (var i = 0; i <= days; i++) {
            var u = new Date(Date.UTC(today.year, today.month - 1, today.day) + i * DAY);
            var date = { year: u.getUTCFullYear(), month: u.getUTCMonth() + 1, day: u.getUTCDate() };
            if (s.done.indexOf(iso(date)) !== -1 || !isTefilinDay(fixedOf(date), israel, s.chol)) continue;
            var end = Z.rounded(Z.zmanim(place, date.year, date.month, date.day, zmanimOpts), 'shkia');
            if (!Number.isFinite(end)) continue;
            var at = end - s.before * MIN;
            if (at > fromMs) out.push({ at: at, kind: 'tefilin', time: end });
        }
        return out;
    }

    function describe(item, tr, place, locale) {
        return { title: tr('tools.tfd_title'), body: tr('tools.tfd_notif_body', { time: Z.formatTime(item.time, place.tz, locale) }) };
    }

    return { BEFORE: BEFORE, CHOL: CHOL, defaults: defaults, normalize: normalize, allowsChol: allowsChol, forRite: forRite, iso: iso, isTefilinDay: isTefilinDay, toggle: toggle, counts: counts, view: view, plan: plan, describe: describe };
}));
