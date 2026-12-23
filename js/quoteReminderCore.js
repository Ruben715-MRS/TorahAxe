// =========================================================================
// === TORAHAXE — RAPPEL « CITATION AU BON MOMENT » : QUOI ENVOYER, ET QUAND (calculs purs, sans DOM) ===
// =========================================================================
// L'utilisateur choisit une à trois heures par jour (réglages : « Rappel de citation »). À chacune, une notification locale de l'iPhone porte une
// citation : la première heure, la citation du jour (celle de la carte, du widget et de tête du fil) ; les suivantes, les citations suivantes du fil du jour
// (js/quoteFeedCore.js). Rien ne dépend du lieu ni des Zmanim : l'heure est celle de l'appareil.
// Les notifications sont programmées sur 7 jours au plus (iOS en garde 64 en attente, partagées avec les rappels des Zmanim : js/notifications.js) et renouvelées
// à chaque ouverture de l'app. Testé dans tests/quoteReminderCore.test.js.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory(require('./calendarYearCore.js'), require('./hebrewCalendarCore.js'), require('./quoteFeedCore.js'));
    } else {
        root.QuoteReminderCore = factory(root.CalendarYearCore, root.HebrewCalendarCore, root.QuoteFeedCore);
    }
}(typeof self !== 'undefined' ? self : this, function (CY, HC, Feed) {
    'use strict';

    var MAX_TIMES = 3;
    var HORIZON_DAYS = 7;
    var MAX_PENDING = 21;           // 7 jours × 3 heures ; avec les 40 des Zmanim, on reste sous les 64 d'iOS
    var DEFAULT_TIME = '08:30';

    function defaults() { return { on: false, times: [DEFAULT_TIME] }; }

    function validTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

    // Des réglages sûrs, quoi qu'on ait enregistré : heures valides, sans doublon, triées, 1 à 3.
    function normalize(raw) {
        var out = defaults();
        if (!raw || typeof raw !== 'object') return out;
        out.on = raw.on === true;
        var times = Array.isArray(raw.times) ? raw.times.filter(validTime) : [];
        times = times.filter(function (t, i) { return times.indexOf(t) === i; }).sort().slice(0, MAX_TIMES);
        if (times.length) out.times = times;
        return out;
    }

    // Les notifications à programmer : [{ at, id, k, fr, auteur }], de la plus proche à la plus lointaine, au plus MAX_PENDING.
    // `nowMs` : maintenant ; `citations` : la liste de data/citations.json. Les jours et les heures sont ceux de l'appareil.
    function plan(settingsRaw, citations, nowMs, days) {
        var s = normalize(settingsRaw);
        if (!s.on || !Array.isArray(citations) || !citations.length || !isFinite(nowMs)) return [];
        var out = [];
        var span = days > 0 ? days : HORIZON_DAYS;
        var base = new Date(nowMs);
        for (var d = 0; d < span; d++) {
            var day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d);
            var fixed = CY.gregorianToFixed(day.getFullYear(), day.getMonth() + 1, day.getDate());
            var feed = Feed.feed(fixed, citations, HC.hebrewFromFixed(fixed), { size: s.times.length });
            s.times.forEach(function (time, k) {
                var c = feed[k];
                if (!c) return;
                var at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), parseInt(time.slice(0, 2), 10), parseInt(time.slice(3), 10)).getTime();
                if (at > nowMs) out.push({ at: at, id: c.id, k: k, fr: c.fr, auteur: c.auteur });
            });
        }
        out.sort(function (a, b) { return a.at - b.at; });
        return out.slice(0, MAX_PENDING);
    }

    // Le texte de la notification : `tr` traduit et `quoted` met entre guillemets dans une autre langue (injectés, pour rester testable).
    function describe(item, tr, quoted) {
        if (quoted) return { title: tr('quote.rem_title'), body: quoted(item.fr) + ' — ' + item.auteur };
        return { title: tr('quote.rem_title'), body: '«\u00A0' + item.fr.replace(/«\s*/g, '\u201C').replace(/\s*»/g, '\u201D') + '\u00A0» — ' + item.auteur };
    }

    return { MAX_TIMES: MAX_TIMES, MAX_PENDING: MAX_PENDING, HORIZON_DAYS: HORIZON_DAYS, DEFAULT_TIME: DEFAULT_TIME, defaults: defaults, normalize: normalize, validTime: validTime, plan: plan, describe: describe };
}));
