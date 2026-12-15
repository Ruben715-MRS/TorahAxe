// =========================================================================
// === LES CYCLES D'ÉTUDE COMMUNS (calcul pur) : où en est le monde, et quand se termine chaque cycle ===
// =========================================================================
// Un cycle commun est le même pour tout le monde : il commence et finit à la même date pour tous (comme le Daf Yomi). Ce n'est donc pas un plan personnel
// (js/planCore.js) : aucun réglage, aucune donnée de l'utilisateur, juste le calendrier. Ne sont repris ici que des cycles dont TorahAxe possède le texte.
//
//   rambam3  Michné Torah, 3 chapitres par jour : 339 jours, cycles enchaînés sans pause. Ancre : le 46ᵉ cycle commence le 16 Chevat 5786 (3 février 2026)
//            (Chabad.org) ; les cycles suivants et précédents s'en déduisent (les 40ᵉ commence le 10 juillet 2020, ce qui recoupe la fin du 39ᵉ en juillet 2020).
//   rambam1  Michné Torah, 1 chapitre par jour : 1 017 jours (trois cycles de trois chapitres), enchaînés. Même ancre : tous les trois ans, les cycles coïncident.
//            Le Séfer ha-Mitsvot a la même durée de 339 jours (js/mitsvaOfDayCore.js) : il n'est pas répété ici.
//   tehilim  Les Téhilim du mois : le livre entier en un mois hébraïque (29 ou 30 jours).
//   houmach  Le cycle annuel de la Torah : de Sim'hat Torah à Sim'hat Torah (23 Tichri dans la diaspora, 22 en Israël). Ce jour-là, les derniers versets et les premiers sont lus.
//   tanya    Le Tanya en un an : du 19 Kislev au 18 Kislev suivant.
//   daf      Le Daf Yomi du Talmud de Babylone : 2 711 jours ; le 14ᵉ cycle commence le 5 janvier 2020 (js/zmanimCore.js).
//   mishna   La Michna Yomit : 2 096 jours ; le 1ᵉʳ cycle commence le 20 mai 1947 (js/mishnaYomiCore.js).
//
// Un jour fixe (Rata Die, comme partout dans l'application) est dans un seul cycle de chaque sorte : le premier dont le dernier jour n'est pas passé. Seule exception :
// Sim'hat Torah, jour du siyoum et premier jour du cycle suivant, compte pour le cycle qui se termine.
// Testé dans tests/cyclesCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./hebrewCalendarCore.js'), require('./zmanimCore.js'), require('./mishnaYomiCore.js'), require('./sedraCore.js'));
    else root.CyclesCore = factory(root.CalendarYearCore, root.HebrewCalendarCore, root.ZmanimCore, root.MishnaYomiCore, root.SedraCore);
}(typeof self !== 'undefined' ? self : this, function (CY, HC, ZM, MY, SEDRA) {
    'use strict';

    // La Torah compte 54 parachiot : 53 dans le livre des Chabbats (data/torah/parashot.json) et Vézot Haberakha, lue à Sim'hat Torah.
    var PARASHOT = 54;

    // Un cycle qui s'enchaîne sans pause, de `length` jours, dont le cycle n° `number` commence le jour fixe `anchor`.
    function chained(anchor, length, number) {
        return function (fixed) {
            var k = Math.floor((fixed - anchor) / length);
            var first = anchor + k * length;
            return { first: first, last: first + length - 1, cycle: number + k };
        };
    }

    var RAMBAM_ANCHOR = CY.gregorianToFixed(2026, 2, 3);

    // Les jours fixes de Sim'hat Torah de l'année hébraïque `year` (22 Tichri en Israël, 23 dans la diaspora).
    function simhatTorah(year, israel) { return CY.hebrewToFixed(year, 'Tishri', israel ? 22 : 23); }

    var DEFS = [
        { id: 'rambam3', period: chained(RAMBAM_ANCHOR, 339, 46) },
        { id: 'tehilim', period: function (fixed) {
            var h = HC.hebrewFromFixed(fixed);
            var days = HC.monthsOf(h.year).filter(function (m) { return m.id === h.month; })[0].days;
            var first = fixed - (h.day - 1);
            return { first: first, last: first + days - 1, cycle: null };
        } },
        { id: 'houmach', period: function (fixed, israel) {
            // Le cycle dont Sim'hat Torah est le dernier jour : le premier dont ce jour n'est pas passé.
            var year = HC.hebrewFromFixed(fixed).year;
            var last = simhatTorah(year, israel);
            if (last < fixed) { year++; last = simhatTorah(year, israel); }
            return { first: simhatTorah(year - 1, israel), last: last, cycle: null };
        }, extra: houmachExtra },
        { id: 'tanya', period: function (fixed) {
            var year = HC.hebrewFromFixed(fixed).year;
            if (CY.hebrewToFixed(year, 'Kislev', 19) > fixed) year--;
            // `cycle` : l'année hébraïque où le cycle a commencé (le Tanya n'a pas de numéro de cycle).
            return { first: CY.hebrewToFixed(year, 'Kislev', 19), last: CY.hebrewToFixed(year + 1, 'Kislev', 19) - 1, cycle: null, startYear: year };
        } },
        { id: 'rambam1', period: chained(RAMBAM_ANCHOR, 1017, 16) },
        { id: 'daf', period: chained(CY.gregorianToFixed(2020, 1, 5), ZM.DAF_CYCLE_LENGTH, 14) },
        { id: 'mishna', period: chained(MY.START, MY.DAYS, 1) }
    ];

    // L'ordre d'affichage (l'étagère, les cartes « par livre ») : toujours le même, pour que chaque livre garde sa place ; c'est celui de la Bibliothèque, du Tanakh au Tanya
    // (Torah, Téhilim, Michna, Talmud, Michné Torah, Tanya), les deux parcours du Rambam côte à côte (le plus lent, 1 chapitre, d'abord). Seuls les prochains siyoumim (`upcoming`) sont classés par date.
    var ORDER = ['houmach', 'tehilim', 'mishna', 'daf', 'rambam1', 'rambam3', 'tanya'];
    DEFS.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });

    // La paracha de la semaine (Chabbat à partir du jour) et ce qu'il reste à lire : { parasha : [indices dans parashot.json] | null, left : nombre de parachiot après celle-ci }.
    function houmachExtra(fixed, period, israel) {
        if (fixed >= period.last) return { parasha: null, left: 0 };
        var shabbat = fixed + ((6 - HC.weekdayOf(fixed) + 7) % 7);
        for (var i = 0; i < 6; i++, shabbat += 7) {
            if (shabbat > period.last) break;
            var p = SEDRA.parashaOfShabbat(shabbat, israel);
            if (p) return { parasha: p, left: Math.max(0, PARASHOT - (p[p.length - 1] + 1)) };
        }
        return { parasha: null, left: null };
    }

    // Le volume du texte de chaque cycle, en mots hébreux ou araméens de nos données, sans commentaire ni traduction (mesuré le 15 décembre 2026 par scripts/count_cycles_words.js).
    // Les deux parcours du Rambam lisent le même texte : un seul chiffre.
    var VOLUME = { houmach: 80673, tehilim: 19591, mishna: 192537, daf: 1855434, rambam: 784236, tanya: 76214 };
    function volume(id) { return VOLUME[id === 'rambam1' || id === 'rambam3' ? 'rambam' : id] || 0; }

    // La hauteur d'une reliure, de 0 (le plus petit texte) à 1 (le plus volumineux) : à l'échelle des logarithmes, car le Talmud est 95 fois plus long que les Téhilim
    // et paraîtrait sinon énorme à côté d'eux. Les deux parcours du Rambam ont la même hauteur.
    function heightFraction(id) {
        var all = Object.keys(VOLUME).map(function (k) { return VOLUME[k]; });
        var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), v = volume(id);
        if (!(v > 0) || hi <= lo) return 0;
        return Math.log(v / lo) / Math.log(hi / lo);
    }

    // Les cycles dans l'ordre demandé : 'library' (l'ordre d'affichage fixe, ORDER) ou 'siyoum' (le prochain à finir d'abord ; à égalité : l'ordre fixe).
    function arrange(states, mode) {
        var rank = function (s) { return ORDER.indexOf(s.id); };
        return states.slice().sort(function (a, b) {
            if (mode === 'siyoum' && a.daysLeft !== b.daysLeft) return a.daysLeft - b.daysLeft;
            return rank(a) - rank(b);
        });
    }

    function find(id) { return DEFS.filter(function (d) { return d.id === id; })[0] || null; }

    // L'avancement, en pour cent entier : jamais 100 avant le dernier jour, ni 0 le jour même du siyoum.
    function percent(day, length) {
        if (day >= length) return 100;
        return Math.max(0, Math.min(99, Math.round(100 * day / length)));
    }

    // Le cycle `id` au jour fixe `fixed` : { id, cycle (numéro, ou null), first, end (jour du siyoum), day (1…length), length, daysLeft, pct, extra }.
    // `opts.israel` : le calendrier d'Israël (Sim'hat Torah le 22 Tichri) ou de la diaspora. Null si `id` est inconnu ou le jour hors du calendrier de l'application.
    function state(id, fixed, opts) {
        var def = find(id);
        if (!def || !Number.isInteger(fixed)) return null;
        var israel = !!(opts && opts.israel);
        var p;
        try { p = def.period(fixed, israel); } catch (e) { return null; }
        if (!p || !Number.isInteger(p.first) || !Number.isInteger(p.last)) return null;
        var length = p.last - p.first + 1;
        var day = fixed - p.first + 1;
        var out = { id: id, cycle: p.cycle, first: p.first, end: p.last, day: day, length: length, daysLeft: p.last - fixed, pct: percent(day, length), extra: def.extra ? def.extra(fixed, p, israel) : null };
        if (p.startYear) out.startYear = p.startYear;
        return out;
    }

    // Tous les cycles, dans l'ordre d'affichage (ORDER).
    function all(fixed, opts) {
        return DEFS.map(function (d) { return state(d.id, fixed, opts); }).filter(Boolean);
    }

    // Les prochains siyoumim : tous les cycles, du plus proche au plus lointain (à égalité : l'ordre d'affichage).
    function upcoming(fixed, opts) {
        return all(fixed, opts).map(function (s, i) { return { s: s, i: i }; })
            .sort(function (a, b) { return a.s.daysLeft - b.s.daysLeft || a.i - b.i; })
            .map(function (x) { return x.s; });
    }

    return { state: state, all: all, upcoming: upcoming, arrange: arrange, volume: volume, heightFraction: heightFraction, VOLUME: VOLUME, ids: DEFS.map(function (d) { return d.id; }), PARASHOT: PARASHOT, RAMBAM_ANCHOR: RAMBAM_ANCHOR };
}));
