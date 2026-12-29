// =========================================================================
// === LES PLANS D'ÉTUDE PERSONNELS (« étudier ce livre en un an ») : règles ===
// =========================================================================
// Pur, sans DOM : testé dans tests/planCore.test.js. Un plan découpe un texte de `total` unités (paragraphes d'un livre, michnayot d'un traité, chapitres
// d'un livre du Tanakh, amoudim d'un traité du Talmud) en parts égales sur les jours d'étude choisis, entre `start` et `end` (jours fixes, inclus).
// Tout reste sur l'appareil (localStorage, js/app/plans.js) ; rien n'est envoyé.
//
// Un plan : { id, src: { kind, id, by (« chapter » : le texte est compté en chapitres) }, pace (rythme choisi : unités par jour d'étude ; 0 = plan par durée), skip (unités déjà étudiées avant le plan : il commence après elles), title, total, start, end, days: [7 booléens, dimanche d'abord], yomTov (vrai : on étudie aussi les jours de
//   Yom Tov), noShorten (vrai : « non merci » à la suggestion d'avancer la date de fin), mode ('catchup' : la part prévue reste la même et le retard s'ajoute ; 'spread' : le reste est réparti sur les jours qui restent),
//   inCalendar (vrai : ajouté au calendrier du téléphone), read (unités étudiées), log: [{ d, from, to }] (ce qui a été marqué « étudié », jour par jour) }.
// `isOff(fixed)` : vrai si ce jour est un Yom Tov (donné par l'écran, qui a le calendrier) ; ignoré quand plan.yomTov est vrai.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PlanCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Le jour de la semaine d'un jour fixe (R.D. 1 = lundi 1er janvier de l'an 1) : 0 = dimanche … 6 = samedi.
    function weekday(fixed) { return ((fixed % 7) + 7) % 7; }

    var DEFAULT_DAYS = [true, true, true, true, true, true, false];   // tous les jours sauf Chabbat

    function normalize(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var p = {
            id: String(raw.id || ''),
            src: raw.src && typeof raw.src === 'object' ? { kind: String(raw.src.kind || ''), id: String(raw.src.id || '') } : null,
            title: String(raw.title || ''),
            total: Math.max(0, Math.floor(Number(raw.total) || 0)),
            start: Math.floor(Number(raw.start) || 0),
            end: Math.floor(Number(raw.end) || 0),
            days: Array.isArray(raw.days) && raw.days.length === 7 ? raw.days.map(Boolean) : DEFAULT_DAYS.slice(),
            yomTov: raw.yomTov === true,
            mode: raw.mode === 'spread' ? 'spread' : 'catchup',
            noShorten: raw.noShorten === true,
            inCalendar: raw.inCalendar === true,
            read: 0,
            log: []
        };
        if (p.src && raw.src.by === 'chapter') p.src.by = 'chapter';
        // Des traités étudiés dans le désordre : ceux qui sont cochés, et où l'on en est dans le traité en cours.
        if (p.src && Array.isArray(raw.src.done)) {
            p.src.done = raw.src.done.map(String);
            p.src.part = [0, 1, 2].map(function (i) { return Math.max(0, Math.floor(Number(raw.src.part && raw.src.part[i]) || 0)); });
        }
        var pace = Math.floor(Number(raw.pace) || 0);
        if (pace > 0) p.pace = pace;
        var skip = Math.min(p.total - 1, Math.floor(Number(raw.skip) || 0));
        if (skip > 0) p.skip = skip;
        if (!p.id || !p.src || !p.src.kind || !p.src.id || !p.total || !p.start || p.end < p.start) return null;
        if (!p.days.some(Boolean)) p.days = DEFAULT_DAYS.slice();
        p.log = (Array.isArray(raw.log) ? raw.log : []).filter(function (e) {
            return e && Number.isInteger(e.d) && Number.isInteger(e.from) && Number.isInteger(e.to) && e.from >= 0 && e.to > e.from && e.to <= p.total;
        }).map(function (e) { return { d: e.d, from: e.from, to: e.to }; });
        p.read = Math.min(p.total, Math.max(p.skip || 0, Math.floor(Number(raw.read) || 0)));
        return p;
    }

    function isStudyDay(plan, fixed, isOff) {
        if (!plan.days[weekday(fixed)]) return false;
        return plan.yomTov || !isOff || !isOff(fixed);
    }

    // Le nombre de jours d'étude entre `from` et `to` (inclus).
    function countDays(plan, from, to, isOff) {
        var n = 0;
        for (var d = Math.max(from, plan.start); d <= Math.min(to, plan.end); d++) if (isStudyDay(plan, d, isOff)) n++;
        return n;
    }

    // Ce qui devrait être étudié après `k` jours d'étude sur `all` : au rythme choisi, ou en parts égales.
    function due(plan, k, all) {
        var skip = plan.skip || 0, left = plan.total - skip;
        return skip + (plan.pace ? Math.min(left, plan.pace * k) : Math.round(left * k / all));
    }

    // La date de fin d'un plan au rythme : le jour d'étude où la dernière unité est atteinte.
    function endForPace(plan, total, pace, isOff) {
        var need = Math.max(1, Math.ceil(total / Math.max(1, pace)));
        var d = plan.start;
        for (var i = 0; i < 40000; i++, d++) if (isStudyDay(plan, d, isOff) && --need === 0) return d;
        return d;
    }

    // Les unités qui devraient être étudiées à la fin du jour `fixed` (tout, après la fin du plan).
    function target(plan, fixed, isOff) {
        var all = countDays(plan, plan.start, plan.end, isOff);
        if (!all) return plan.total;
        if (fixed < plan.start) return plan.skip || 0;
        if (fixed >= plan.end) return plan.total;
        return due(plan, countDays(plan, plan.start, fixed, isOff), all);
    }

    // La part moyenne d'un jour d'étude, et ses bornes (la part d'un jour varie d'une unité selon les arrondis) : { avg, min, max, days }.
    function perDay(plan, isOff) {
        var all = countDays(plan, plan.start, plan.end, isOff);
        var left = plan.total - (plan.skip || 0);
        if (!all) return { avg: left, min: left, max: left, days: 0 };
        var avg = left / all;
        return { avg: avg, min: Math.max(Math.floor(avg), left ? 1 : 0), max: Math.ceil(avg), days: all };
    }

    // Le dernier jour d'étude du plan (le jour du siyoum prévu), ou `end` s'il n'y en a pas.
    function siyoum(plan, isOff) {
        for (var d = plan.end; d >= plan.start; d--) if (isStudyDay(plan, d, isOff)) return d;
        return plan.end;
    }

    // Ce qui est à étudier le jour `fixed` : { from, to, study (jour d'étude), done (déjà marqué aujourd'hui), behind (unités de retard),
    // behindDays (jours d'étude de retard), finished (tout est étudié), late (la date de fin est passée) }. [from, to[ peut être vide (jour de repos,
    // ou en avance en mode « rattraper »). Plus : ahead (unités d'avance sur le calendrier du plan) et aheadDays (jours d'étude à venir déjà couverts).
    function today(plan, fixed, isOff) {
        var mark = null;
        plan.log.forEach(function (e) { if (e.d === fixed) mark = mark ? { d: fixed, from: Math.min(mark.from, e.from), to: Math.max(mark.to, e.to) } : e; });
        var before = mark ? mark.from : plan.read;
        var study = fixed >= plan.start && fixed <= plan.end && isStudyDay(plan, fixed, isOff);
        var expectedBefore = target(plan, fixed - 1, isOff);
        var behind = Math.max(0, expectedBefore - before);
        // Les jours de retard : les jours d'étude passés dont la part n'est pas encore faite.
        var behindDays = 0;
        // (Les jours sont comptés au fil de l'eau : un plan de la Michna entière dure des années.)
        if (behind > 0) {
            var all = countDays(plan, plan.start, plan.end, isOff);
            for (var d = plan.start, k = 0; d < Math.min(fixed, plan.end + 1); d++) if (isStudyDay(plan, d, isOff) && due(plan, ++k, all) > before) behindDays++;
        }
        var out = { from: before, to: before, study: study, done: !!mark, behind: behind, behindDays: behindDays,
            finished: plan.read >= plan.total, late: fixed > plan.end && plan.read < plan.total, ahead: 0, aheadDays: 0 };
        // L'avance : ce qui est étudié au-delà de ce que le calendrier prévoit à la fin du jour (aujourd'hui si la part est marquée, hier sinon),
        // et le nombre de jours d'étude à venir (avant le siyoum prévu) que cela couvre déjà.
        if (plan.read < plan.total) {
            var ref = mark ? fixed : fixed - 1;
            out.ahead = Math.max(0, plan.read - target(plan, ref, isOff));
            if (out.ahead > 0) {
                var n = countDays(plan, plan.start, plan.end, isOff), j = countDays(plan, plan.start, ref, isOff);
                for (var a = Math.max(ref + 1, plan.start); a < plan.end; a++) if (isStudyDay(plan, a, isOff) && due(plan, ++j, n) <= plan.read) out.aheadDays++;
            }
        }
        if (mark) { out.to = mark.to; out.behind = 0; out.behindDays = 0; return out; }
        if (out.finished) return out;
        if (out.late) { out.to = plan.total; return out; }
        if (!study) return out;
        if (plan.mode === 'spread') {
            var left = countDays(plan, fixed, plan.end, isOff);
            // Arrondi au plus proche : quand il y a moins d'une unité par jour, certains jours n'ont rien (le dernier jour prend tout ce qui reste).
            out.to = Math.min(plan.total, before + Math.round((plan.total - before) / Math.max(1, left)));
            out.behind = 0;
            out.behindDays = 0;
        } else {
            // La part du jour, plus le retard ; en avance, la part prévue d'un jour (on ne s'arrête pas pour autant).
            var share = target(plan, fixed, isOff) - expectedBefore;
            out.to = Math.min(plan.total, Math.max(target(plan, fixed, isOff), before + share));
        }
        return out;
    }

    // Le programme à venir, jour par jour, à partir de ce qui est étudié aujourd'hui : [{ d, from, to }]. C'est ce que `today` proposerait chaque jour si
    // chaque part est faite (aujourd'hui compris, sauf s'il est déjà marqué). S'il reste quelque chose sans jour d'étude, tout va au premier jour après la fin.
    function schedule(plan, fixed, isOff) {
        var p = normalize(plan);
        var first = Math.max(p.start, p.log.some(function (e) { return e.d === fixed; }) ? fixed + 1 : fixed);
        var read = p.read, out = [], days = [];
        for (var d = p.start; d <= p.end; d++) if (isStudyDay(p, d, isOff)) days.push(d);
        days.forEach(function (day, i) {
            if (day < first || read >= p.total) return;
            var before = due(p, i, days.length), after = due(p, i + 1, days.length);
            var to = p.mode === 'spread' ? read + Math.round((p.total - read) / (days.length - i)) : Math.max(after, read + after - before);
            to = Math.min(p.total, to);
            if (to > read) out.push({ d: day, from: read, to: to });
            read = to;
        });
        if (read < p.total) out.push({ d: Math.max(first, p.end + 1), from: read, to: p.total });
        return out;
    }

    // Marque « étudié » la part [from, to[ le jour `fixed` : renvoie un nouveau plan (read avance jusqu'à `to`).
    function markDone(plan, fixed, from, to) {
        var p = normalize(plan);
        var a = Math.max(0, Math.min(from, p.total));
        var b = Math.max(a, Math.min(to, p.total));
        if (b <= a) return p;
        p.log = p.log.filter(function (e) { return e.d !== fixed; });
        p.log.push({ d: fixed, from: a, to: b });
        p.read = Math.max(p.read, b);
        return p;
    }

    // La part « de plus » à étudier quand on veut continuer au-delà de la part du jour : la suite de ce qui est étudié, de la taille d'une part
    // d'un jour d'étude (au moins une unité). Vide quand tout est étudié.
    function morePortion(plan, isOff) {
        var p = normalize(plan);
        if (p.read >= p.total) return { from: p.total, to: p.total };
        var n = Math.max(1, perDay(p, isOff).max);
        return { from: p.read, to: Math.min(p.total, p.read + n) };
    }

    // Ajoute à la marque du jour `fixed` la part [from, to[ (la suite de ce qui est étudié) : la marque du jour couvre alors l'ensemble.
    function addMore(plan, fixed, from, to) {
        var p = normalize(plan);
        var mark = null;
        p.log.forEach(function (e) { if (e.d === fixed) mark = mark ? { d: fixed, from: Math.min(mark.from, e.from), to: Math.max(mark.to, e.to) } : e; });
        return markDone(p, fixed, mark ? mark.from : Math.min(from, p.read), to);
    }

    // Retire du jour `fixed` ce qui a été ajouté à partir de `from` (la part du jour, avant, reste marquée).
    function undoMore(plan, fixed, from) {
        var p = normalize(plan);
        var mark = null;
        p.log.forEach(function (e) { if (e.d === fixed) mark = mark ? { d: fixed, from: Math.min(mark.from, e.from), to: Math.max(mark.to, e.to) } : e; });
        if (!mark || from >= mark.to) return p;
        if (from <= mark.from) return unmark(p, fixed);
        p.log = p.log.filter(function (e) { return e.d !== fixed; });
        p.log.push({ d: fixed, from: mark.from, to: from });
        if (p.read === mark.to) p.read = from;
        return p;
    }

    // Le jour où l'on finirait au rythme réel depuis le début du plan (les unités étudiées sur les jours d'étude écoulés). Ce rythme est celui que le plan
    // aura une fois resserré : la projection est donc stable (la proposer à nouveau après l'avoir acceptée donne la même date). Il faut au moins
    // MIN_HISTORY jours d'étude écoulés pour que ce rythme veuille dire quelque chose. Null sinon, ou quand tout est étudié.
    var MIN_HISTORY = 7;
    function projectedEnd(plan, fixed, isOff) {
        var p = normalize(plan);
        var studied = p.read - (p.skip || 0);   // le rythme réel : ce qui a été étudié avec le plan
        if (studied <= 0 || p.read >= p.total) return null;
        var done = false;
        p.log.forEach(function (e) { if (e.d === fixed) done = true; });
        var ref = done ? fixed : fixed - 1;
        var elapsed = countDays(p, p.start, ref, isOff);
        if (elapsed < MIN_HISTORY) return null;
        var need = Math.max(1, Math.ceil((p.total - p.read) * elapsed / studied - 1e-9));
        for (var d = Math.max(ref + 1, p.start); d <= p.end; d++) {
            if (isStudyDay(p, d, isOff) && --need === 0) return d;
        }
        return null;
    }

    // Une date de fin plus proche à proposer quand on est assez en avance : le jour projeté, s'il tombe au moins `minDays` jours avant la date de fin
    // du plan ; sinon null. (Le plan est alors resserré : voir shortenEnd.)
    function suggestEnd(plan, fixed, isOff, minDays) {
        var p = normalize(plan);
        if (p.noShorten || p.pace) return null;   // au rythme choisi, la date suit le rythme
        var day = projectedEnd(p, fixed, isOff);
        if (day === null || day < fixed) return null;
        return p.end - day >= (minDays || 7) ? day : null;
    }

    // « Non merci » : on ne propose plus d'avancer la date de fin de ce plan.
    function declineShorten(plan) {
        var p = normalize(plan);
        p.noShorten = true;
        return p;
    }

    // Avance la date de fin à `end` (jamais avant aujourd'hui ni avant le début, jamais après l'ancienne date) : le plan est resserré, l'avance acquise est gardée.
    function shortenEnd(plan, end, fixed) {
        var p = normalize(plan);
        var e = Math.floor(Number(end) || 0);
        if (e >= p.end || e < Math.max(p.start, fixed)) return p;
        p.end = e;
        return p;
    }

    // Annule la marque du jour `fixed` : read revient au début de cette part (si c'était la dernière).
    function unmark(plan, fixed) {
        var p = normalize(plan);
        var mark = null;
        p.log = p.log.filter(function (e) { if (e.d === fixed) { mark = e; return false; } return true; });
        if (mark && p.read === mark.to) p.read = mark.from;
        return p;
    }

    // La progression, de 0 à 1.
    function progress(plan) { return plan.total ? plan.read / plan.total : 0; }

    // La date de fin d'une durée en mois (1, 3, 6, 12, 24, 60) depuis `start` : le même jour du mois, `months` mois plus tard, moins un jour.
    // `cal` : { toGregorian(fixed) → { year, month, day }, toFixed(year, month, day) } (le jour est ramené au dernier jour du mois s'il n'existe pas).
    function endAfter(start, months, cal) {
        var g = cal.toGregorian(start);
        var m = g.month - 1 + months;
        var y = g.year + Math.floor(m / 12);
        m = (m % 12) + 1;
        var last = cal.toFixed(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - cal.toFixed(y, m, 1);
        return cal.toFixed(y, m, Math.min(g.day, last)) - 1;
    }

    return { weekday: weekday, normalize: normalize, isStudyDay: isStudyDay, countDays: countDays, target: target, perDay: perDay, siyoum: siyoum,
        today: today, schedule: schedule, markDone: markDone, unmark: unmark, morePortion: morePortion, projectedEnd: projectedEnd, suggestEnd: suggestEnd, shortenEnd: shortenEnd, declineShorten: declineShorten, addMore: addMore, undoMore: undoMore, progress: progress, endAfter: endAfter, endForPace: endForPace, DEFAULT_DAYS: DEFAULT_DAYS };
}));
