// « Ma bar mitsva » : les calculs purs de la page des raccourcis (js/app/bar-mitsva.js). Testés par tests/barMitsvaCore.test.js.
// La fiche gardée sur l'appareil : { v: 1, name ('' : « Ma bar mitsva »), hebrew (la naissance hébraïque), israel (le calendrier), done ({ étape: true }) }.
// Le maftir du Chabbat : celui d'un Chabbat particulier (Chékalim, Zakhor, Para, HaHodech, Hanouka, Roch 'Hodech), sinon le maftir ordinaire de la paracha
// (le début de la huitième « montée » de data/torah/aliyot.json, jusqu'à la fin de la paracha).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.BarMitsvaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les étapes de la préparation, dans l'ordre de la page.
    var STEPS = ['tora', 'maftir', 'haftara', 'brakhot', 'sens'];
    var TORAH_BOOKS = ['Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome'];
    var HEBREW_MONTHS = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'AdarII', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];

    function validHebrew(h) {
        return !!h && Number.isInteger(h.day) && h.day >= 1 && h.day <= 30 && HEBREW_MONTHS.indexOf(h.month) >= 0 && Number.isInteger(h.year) && h.year > 3000 && h.year < 7000;
    }

    // Une fiche lue du stockage, ou null si elle est abîmée.
    function normalize(raw) {
        if (!raw || typeof raw !== 'object' || !validHebrew(raw.hebrew)) return null;
        var done = {};
        if (raw.done && typeof raw.done === 'object') STEPS.forEach(function (s) { if (raw.done[s] === true) done[s] = true; });
        return {
            v: 1,
            name: typeof raw.name === 'string' ? raw.name.trim().slice(0, 80) : '',
            hebrew: { day: raw.hebrew.day, month: raw.hebrew.month, year: raw.hebrew.year },
            israel: raw.israel === true,
            done: done
        };
    }

    function sameHebrew(a, b) { return !!a && !!b && a.day === b.day && a.month === b.month && a.year === b.year; }

    // Une nouvelle fiche ; les coches de l'ancienne sont gardées si la date de naissance est la même.
    function make(prev, opts) {
        var p = normalize(prev);
        var keep = p && sameHebrew(p.hebrew, opts.hebrew);
        return normalize({ name: opts.name || '', hebrew: opts.hebrew, israel: opts.israel === undefined ? (p ? p.israel : false) : !!opts.israel, done: keep ? p.done : {} });
    }

    function toggleDone(rec, step) {
        var r = normalize(rec);
        if (!r || STEPS.indexOf(step) < 0) return r;
        if (r.done[step]) delete r.done[step];
        else r.done[step] = true;
        return r;
    }

    function doneCount(rec) {
        var r = normalize(rec);
        return r ? STEPS.filter(function (s) { return r.done[s]; }).length : 0;
    }

    // Le jour de Hanouka (1 à 8) d'un jour fixe, connaissant le 25 Kislev de son année ; 0 hors de Hanouka.
    function hanukkaDay(fixed, kislev25) {
        var d = fixed - kislev25 + 1;
        return d >= 1 && d <= 8 ? d : 0;
    }

    // Le Chabbat particulier qui change le maftir : 'chekalim', 'zakhor', 'para', 'hahodech', 'hanouca', 'rh', ou null (maftir ordinaire).
    // `why` : le motif brut de data/torah/haftarot.json (en anglais, '' s'il n'y en a pas) ; `hebrewDay` : le jour du mois hébraïque du Chabbat (1 ou 30 : Roch 'Hodech) ;
    // `hDay` : le jour de Hanouka (0 hors de Hanouka). Les quatre parachiot l'emportent sur Roch 'Hodech (Chékalim ou HaHodech un Chabbat Roch 'Hodech), Hanouka aussi.
    function specialKind(why, hebrewDay, hDay) {
        var w = why || '';
        if (/Shekalim/.test(w)) return 'chekalim';
        if (/Zachor/.test(w)) return 'zakhor';
        if (/Parah/.test(w)) return 'para';
        if (/HaChodesh/.test(w)) return 'hahodech';
        if (hDay) return 'hanouca';
        if (hebrewDay === 1 || hebrewDay === 30 || /Rosh Chodesh/.test(w)) return 'rh';
        return null;
    }

    var SPECIAL_IDS = { chekalim: 'chekalim', zakhor: 'zakhor', para: 'para', hahodech: 'hahodech', rh: 'chabbat-rh' };

    // Le maftir : { kind (null : ordinaire), r: [livre (1 à 5), c1, v1, c2, v2] (c2 et v2 absents : jusqu'à la fin de la paracha) }, ou null si on ne le trouve pas.
    // `special` : data/torah/special-readings.json ; `aliyot` : data/torah/aliyot.json ; `indices` : les parachiot du Chabbat ; `parashot` : data/torah/parashot.json.
    function maftir(kind, hDay, special, aliyot, parashot, indices) {
        var items = (special && special.items) || [];
        var find = function (id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; };
        var pick = null;
        if (kind === 'hanouca') {
            var it = find(hDay === 8 ? 'chabbat-hanouca-2' : 'chabbat-hanouca-1');
            pick = it && it.maftir ? (hDay === 8 ? it.maftir[0] : it.maftir[hDay - 1]) : null;
        } else if (kind) {
            var item = find(SPECIAL_IDS[kind]);
            pick = item && item.maftir ? item.maftir[0] : null;
        }
        if (pick && Array.isArray(pick.r) && pick.r.length === 5) return { kind: kind, r: pick.r.slice() };
        if (kind) return null;
        // Le maftir ordinaire : celui de la dernière paracha (deux parachiot réunies : la seconde).
        if (!indices || !indices.length) return null;
        var k = indices[indices.length - 1];
        var starts = aliyot && aliyot.parashot && aliyot.parashot[k];
        var p = parashot && parashot.parashot && parashot.parashot[k];
        // Pas de repère de maftir (Ékev, Nitsavim) : le maftir reprend toute la septième montée, il commence donc avec elle.
        var start = starts && (starts[7] || starts[6]);
        if (!start || !p) return null;
        return { kind: null, r: [p.book, start[0], start[1]] };
    }

    // « Exode 30:11–16 », « Nombres 7:54–8:4 » ; sans fin : « Exode 38:18 ».
    function refLabel(r) {
        var book = TORAH_BOOKS[r[0] - 1] || '';
        if (r.length < 5) return book + ' ' + r[1] + ':' + r[2];
        if (r[1] === r[3]) return book + ' ' + r[1] + ':' + r[2] + (r[4] === r[2] ? '' : '–' + r[4]);
        return book + ' ' + r[1] + ':' + r[2] + '–' + r[3] + ':' + r[4];
    }

    // Le compte à rebours : { days, shabbatot (les Chabbatot d'ici là, sans compter celui de la bar mitsva), past (la date est passée), today }.
    function countdown(days) {
        return { days: days, shabbatot: days > 0 ? Math.floor((days - 1) / 7) : 0, past: days < 0, today: days === 0 };
    }

    return { STEPS: STEPS, TORAH_BOOKS: TORAH_BOOKS, normalize: normalize, make: make, sameHebrew: sameHebrew, toggleDone: toggleDone, doneCount: doneCount, hanukkaDay: hanukkaDay, specialKind: specialKind, maftir: maftir, refLabel: refLabel, countdown: countdown };
}));
