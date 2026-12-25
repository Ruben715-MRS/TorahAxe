// =========================================================================
// === TORAHAXE — LES DONNÉES DES WIDGETS DE L'IPHONE (calculs purs, sans DOM) ===
// =========================================================================
// Un widget iOS (écran d'accueil, écran verrouillé) est un petit programme Swift qui ne sait pas exécuter le JavaScript de l'app. L'app
// calcule donc ici, à chaque ouverture et à chaque changement de lieu ou d'opinion, les jours qui viennent (30 par défaut), et les dépose
// dans un fichier partagé avec le widget (js/app/widgets.js, plugin natif WidgetBridge). Le widget n'invente rien : il choisit seulement,
// selon l'heure, la période et les horaires à afficher. Si l'app n'est pas ouverte pendant un mois, le widget le dit (« Ouvrez TorahAxe »).
//
// Le contenu est celui de l'écran d'accueil (js/app/home.js) et de l'écran Zmanim (js/app/zmanim.js). Un seul fichier sert tous les widgets :
//  - les PÉRIODES : une par jour hébraïque. Comme pour le Siddour (SiddurCore.hebrewDayFixed), le jour hébraïque change à la sortie des
//    étoiles. Chaque période a sa date hébraïque, la paracha de la semaine (celle du Chabbat qui vient), Tahanoun, et la prochaine fête.
//    Sans lieu choisi, le jour hébraïque suit le jour civil de l'appareil (diaspora), comme l'écran d'accueil.
//  - les HORAIRES : la liste à plat des zmanim, triés, arrondis à la minute comme dans l'app, avec l'heure déjà écrite dans le fuseau du lieu,
//    et le jour civil (`day`, « 2026-11-19 ») dont ils font partie : le widget des Zmanim (T2) montre ceux du jour.
//  - les JOURS CIVILS (`days`) : leur nom et l'étude du jour (T4) — Daf Yomi, Téhilim du mois, Michna Yomit, Mitsva du jour —, comme les
//    cartes de l'accueil (le jour civil, de minuit à minuit, pas le jour hébraïque).
//  - les CHABBATS ET FÊTES (`holy`, T3) : de l'allumage des bougies à la havdala, avec la paracha et la haftara. Il faut un lieu.
//  - l'OMER (T5) : le jour du compte de chaque période (`omer`, `omerText`) et, hors de la période, quand il commence (`omerStart`).
//  - les DATES PERSONNELLES (`dates`, T6) : les prochaines Hazkarot et anniversaires hébraïques du registre de l'app (js/personalDatesCore.js).
//  - les HILLOULOT (T7) : celles de chaque période (`hilloulot`) et les prochaines (`hilloulotNext`), d'après data/hilloulot/hilloulot.json.
//  - À VENIR (T9) : les prochaines fêtes et les jeûnes (`feasts`), et la fenêtre de Birkat haLévana (`levana`, il faut un lieu).
//  - la CITATION DU JOUR (`quote`, dans chaque jour civil) : la parole, l'auteur et la source, choisies par l'appelant (`input.quoteOf`, js/quoteOfDayCore.js).
//  - la FIN DE LA TÉFILA (`tefilot`, T10) : les fenêtres de Chaharit, Minha et Arvit (début, fin, et délai d'après-coup). Il faut un lieu.
// Les textes (noms des mois, des fêtes…) sont fournis par l'appelant (i18n) ; à défaut, les libellés français ci-dessous.
// Testé dans tests/widgetDataCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory(require('./calendarYearCore.js'), require('./hebrewCalendarCore.js'), require('./zmanimCore.js'), require('./sedraCore.js'),
            require('./siddurCore.js'), require('./personalDatesCore.js'), require('./fastCore.js'));
    } else {
        root.WidgetDataCore = factory(root.CalendarYearCore, root.HebrewCalendarCore, root.ZmanimCore, root.SedraCore, root.SiddurCore, root.PersonalDatesCore, root.FastCore);
    }
}(typeof self !== 'undefined' ? self : this, function (CY, HC, Z, Sedra, S, PD, Fast) {
    'use strict';

    var VERSION = 3;
    var DAY_MS = 86400000;
    var DEFAULT_DAYS = 30;

    // Les horaires du widget, dans l'ordre de la journée. `label` : le nom de l'écran d'accueil ; `short` : six lettres au plus, pour le
    // petit rond de l'écran verrouillé.
    var ZMANIM = [
        { key: 'alot', label: 'Aube', short: 'Aube' },
        { key: 'misheyakir', label: 'Talit & Téfilines', short: 'Talit' },   // début de l'heure où l'on met le talit et les téfilines
        { key: 'netz', label: 'Lever', short: 'Lever' },
        { key: 'shemaGra', label: 'Fin du Chéma', short: 'Chéma' },
        { key: 'tefilaGra', label: 'Fin de la Téfila', short: 'Téfila' },
        { key: 'chatzot', label: 'Midi solaire', short: 'Midi' },
        { key: 'minchaGedola', label: 'Minha Guédola', short: 'Minha' },
        { key: 'plag', label: 'Plag haMinha', short: 'Plag' },
        { key: 'shkia', label: 'Coucher', short: 'Couch.' },
        { key: 'fastEnd', label: 'Fin du jeûne', short: 'Jeûne', fastOnly: true },   // seulement les jours de jeûne
        { key: 'tzeit', label: 'Sortie des étoiles', short: 'Étoil.' },
        { key: 'chatzotLayla', label: 'Minuit', short: 'Minuit' }
    ];

    var FR_MONTHS = {
        Nisan: 'Nissan', Iyar: 'Iyar', Sivan: 'Sivan', Tamuz: 'Tamouz', Av: 'Av', Elul: 'Elloul', Tishri: 'Tichri', Heshvan: '\'Hechvan',
        Kislev: 'Kislev', Tevet: 'Tévet', Shevat: 'Chevat', Adar: 'Adar', AdarI: 'Adar I', AdarII: 'Adar II'
    };
    var TACHANUN = { yes: 'Avec Tahanoun', morning: 'Tahanoun le matin', no: 'Sans Tahanoun' };

    // Les textes par défaut (français), remplacés champ par champ par ceux de l'appelant. `tr` traduit un libellé écrit dans ce fichier, `ref` une référence (« Exode 23:1 »,
    // « Temoura 4 »), `locale` écrit les dates : dans une autre langue que le français, l'appelant les donne (js/app/widgets.js).
    function defaultText() {
        return {
            locale: 'fr-FR', tr: function (s) { return s; }, ref: function (s) { return s; },
            month: function (year, id) { return FR_MONTHS[HC.monthLabelId(year, id)] || FR_MONTHS[id] || id; },
            feast: function (id) { return id; },
            roshChodesh: "Roch ‘Hodech",
            tachanun: TACHANUN,
            today: 'Aujourd\'hui', tomorrow: 'Demain', inDays: 'Dans {n} jours',
            shabbat: 'Chabbat',
            dafSiyum: function (n) { return n === 0 ? 'Dernier jour du traité : siyoum !' : 'Jours restants dans le traité : ' + n; },
            tehilimWeekday: function (wd) { return ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'][wd] + ' · cycle de la semaine'; },
            tehilimDay: function (n) { return 'Jour ' + n + ' du mois hébraïque'; },
            omerCount: function (n) { return n + (n === 1 ? ' jour' : ' jours') + ' du Omer'; },
            dateShort: function (type) { return type === 'hazkara' ? 'Hazkara' : 'Anniversaire'; },
            dateYears: function (item, n) { return item.type === 'hazkara' ? n + ' ans depuis le décès' : n + ' ans'; }
        };
    }

    function civilOfFixed(fixed) {
        var d = new Date((fixed - 719163) * DAY_MS);
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    }

    // La prochaine fête (fête de la Torah ou fête rabbinique) vue du jour hébraïque `fixed` — la règle de homeNextFeast (js/app/home.js).
    function nextFeast(fixed, israel) {
        var h = HC.hebrewFromFixed(fixed);
        var list = [];
        [h.year, h.year + 1].forEach(function (year) {
            HC.feastsOf(year, israel).forEach(function (f) {
                if ((f.kind === 'moed' || f.kind === 'minor') && f.last >= fixed) list.push(f);
            });
        });
        list.sort(function (a, b) { return a.fixed - b.fixed; });
        if (!list.length) return null;
        var f = list[0];
        var ongoing = f.fixed <= fixed;
        return { id: ongoing ? HC.feastNameId(f.id, fixed, israel) : f.id, ongoing: ongoing, days: ongoing ? 0 : f.fixed - fixed };
    }

    // La fête ou le jeûne en cours, sinon le prochain, à montrer dans l'onglet « Fêtes » du calendrier : { id, year } (celui de feastsOf).
    function nextInCalendar(fixed, israel) {
        var h = HC.hebrewFromFixed(fixed);
        for (var year = h.year; year <= h.year + 1; year++) {
            var f = HC.feastsOf(year, israel).filter(function (x) {
                return x.last >= fixed && ['moed', 'minor', 'fast'].indexOf(x.kind) !== -1;
            }).sort(function (a, b) { return a.fixed - b.fixed; })[0];
            if (f) return { id: f.id, year: year };
        }
        return null;
    }

    function whenLabel(feast, text) {
        if (feast.ongoing) return text.today;
        if (feast.days === 1) return text.tomorrow;
        return text.inDays.replace('{n}', feast.days);
    }

    // Deux événements au plus pour le rectangle de l'écran verrouillé. Le jour hébraïque (et non minuit civil) détermine J−n.
    function lockEventsOf(fixed, israel, text) {
        var h = HC.hebrewFromFixed(fixed);
        var events = [];
        [h.year, h.year + 1].forEach(function (year) {
            HC.feastsOf(year, israel).forEach(function (f) {
                if (f.last < fixed || ['moed', 'minor', 'fast'].indexOf(f.kind) === -1) return;
                var days = Math.max(0, f.fixed - fixed);
                var id = days ? f.id : HC.feastNameId(f.id, fixed, israel);
                events.push({ id: id, name: text.feast(id), days: days, day: days ? 0 : fixed - f.fixed + 1, total: f.days });
            });
        });
        for (var n = 0; n <= 7; n++) {
            if (!HC.dayInfo(fixed + n, israel).roshChodesh) continue;
            var rcDay = HC.hebrewFromFixed(fixed + n).day;
            var total = rcDay === 30 || HC.dayInfo(fixed + n - 1, israel).roshChodesh ? 2 : 1;
            events.push({ id: 'roch-hodech', name: text.roshChodesh, days: n, day: n ? 0 : (total === 2 && rcDay === 1 ? 2 : 1), total: total });
            break;
        }
        events.sort(function (a, b) {
            var aMoon = a.id === 'roch-hodech' && a.days === 0;
            var bMoon = b.id === 'roch-hodech' && b.days === 0;
            return a.days - b.days || Number(bMoon) - Number(aMoon);
        });
        return events.slice(0, 2).filter(function (e, i) { return i === 0 || e.days <= 14; });
    }

    // Les jeûnes suivent leur journée civile et leur fin réelle, même si le jour hébraïque change avant celle-ci.
    function lockFastOf(fixed, israel, tz, text, zmanimOf) {
        if (!Fast.fastOn(fixed, israel)) return null;
        var civil = civilOfFixed(fixed), next = civilOfFixed(fixed + 1);
        var dayStart = Z.localToUtc(tz, civil.year, civil.month, civil.day, 0);
        var dayEnd = Z.localToUtc(tz, next.year, next.month, next.day, 0);
        var fast = Fast.state({ fixed: fixed, israel: israel, now: dayStart, zmanimOf: zmanimOf });
        return { id: fast.id, name: text.feast(fast.id), dayStart: dayStart, dayEnd: dayEnd,
            start: fast.start, end: fast.end, endTime: fast.end === null ? null : Z.formatTime(fast.end, tz, 'fr') };
    }

    // La paracha de la semaine du jour hébraïque `fixed` (celle du Chabbat qui vient), en français et en hébreu ; null pour un Chabbat de fête
    // ou si les noms ne sont pas fournis.
    function parashaOf(fixed, israel, parashot) {
        if (!parashot || !parashot.length) return null;
        var indices = Sedra.parashaOfDate(civilOfFixed(fixed), israel);
        if (!indices || !indices.length) return null;
        var names = indices.map(function (k) { return parashot[k]; });
        if (names.some(function (p) { return !p; })) return null;
        return {
            fr: names.map(function (p) { return p.fr; }).join(' – '),
            he: names.map(function (p) { return p.he; }).join('-')
        };
    }

    // La période d'un jour hébraïque : tout ce que le widget en affiche.
    function periodOf(fixed, start, end, israel, input, text) {
        var h = HC.hebrewFromFixed(fixed);
        var month = text.month(h.year, h.month);
        var feast = nextFeast(fixed, israel);
        var tachanun = Z.tachanunStatus(fixed, israel);
        var par = parashaOf(fixed, israel, input.parashot);
        var omer = S.contextFor(fixed, israel).omer || 0;
        var hil = Array.isArray(input.hilloulot) ? Z.hilloulotFor(input.hilloulot, h) : [];
        return {
            omer: omer >= 1 && omer <= 49 ? omer : 0,
            omerText: omer >= 1 && omer <= 49 ? text.omerCount(omer) : null,
            hilloulot: hil.map(function (e) { return { fr: e.fr, he: e.he, bio: e.bio || '' }; }),
            start: start,
            end: end,
            weekday: HC.weekdayOf(fixed),             // 0 = dimanche … 6 = Chabbat
            hebrew: h.day + ' ' + month + ' ' + h.year,
            hebrewShort: h.day + ' ' + month,
            hebrewLetters: HC.hebrewNumeral(h.day) + ' ' + HC.monthHebrew(h.year, h.month),
            parasha: par ? par.fr : null,
            parashaHe: par ? par.he : null,
            tachanun: tachanun,
            tachanunLabel: text.tachanun[tachanun] || '',
            lockEvents: lockEventsOf(fixed, israel, text),
            feast: feast ? { name: text.feast(feast.id), when: whenLabel(feast, text), ongoing: feast.ongoing, days: feast.days } : null
        };
    }

    function dayKeyOf(civil) {
        return civil.year + '-' + String(civil.month).padStart(2, '0') + '-' + String(civil.day).padStart(2, '0');
    }

    // « vendredi 20 novembre »
    function civilLabel(civil, text) {
        return new Intl.DateTimeFormat(text ? text.locale : 'fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
            .format(new Date(Date.UTC(civil.year, civil.month - 1, civil.day, 12)));
    }

    // L'apparence demandée pour les widgets (Réglages › Apparence des widgets) : « auto » (le mode du système), « light » ou « dark ».
    function appearanceOf(v) {
        return v === 'light' || v === 'dark' ? v : 'auto';
    }

    // L'étude d'un jour civil, comme les cartes de l'accueil. Le Daf Yomi et les Téhilim se calculent ici ; la Michna Yomit et la Mitsva du jour
    // viennent de l'appelant (input.mishnaOf, input.mitsvaOf : (fixed) → { text, sub } ou null), qui a leurs textes.
    function studyOf(fixed, input, text) {
        var out = {};
        var daf = Z.dafYomi(fixed);
        if (daf) out.daf = { text: (text.ref || String)(daf.masechet + ' ' + daf.daf), he: daf.he + ' ' + HC.hebrewNumeral(daf.daf), sub: text.dafSiyum(daf.daysLeft) };
        var h = HC.hebrewFromFixed(fixed);
        var week = input.tehilimPlan === 'week';   // le découpage choisi dans l'écran Téhilim : par mois (défaut) ou par semaine
        var r = Z.tehilimPart(h, week ? 'week' : 'month');
        if (r) out.tehilim = { text: r.length === 3 ? r[0] + ' (' + r[1] + '–' + r[2] + ')' : r[0] + '–' + r[1], sub: week ? text.tehilimWeekday(HC.weekdayOf(fixed)) : text.tehilimDay(h.day) };
        var mishna = input.mishnaOf ? input.mishnaOf(fixed) : null;
        if (mishna) out.mishna = mishna;
        var mitsva = input.mitsvaOf ? input.mitsvaOf(fixed) : null;
        if (mitsva) out.mitsva = mitsva;
        // Les autres études quotidiennes (Rambam, Tanya, Houmach, 'Hafets 'Haïm) : { text, sub } chacune, fournies par l'appelant qui a leurs textes.
        var more = input.cyclesOf ? input.cyclesOf(fixed) : null;
        if (more) ['rambam', 'tanya', 'houmach', 'chemirat'].forEach(function (k) { if (more[k] && more[k].text) out[k] = more[k]; });
        return out;
    }

    // Ce que le widget « Citation du jour » montre d'une citation de data/citations.json : { fr, auteur, ref, resume }.
    // `ref` : la première source, sans le nom de l'auteur quand elle commence par lui (« Rabbi X, Titre » : l'auteur est déjà écrit).
    // Les guillemets de la parole sont ajoutés par le widget : ceux qu'elle contient déjà passent d'un cran (“ ” en français, ‘ ’ quand `locale` est une autre langue).
    function quoteItem(c, locale) {
        if (!c || typeof c.fr !== 'string' || !c.fr) return null;
        var ref = c.sources && c.sources[0] && typeof c.sources[0].ref === 'string' ? c.sources[0].ref : '';
        if (c.auteur && ref.indexOf(c.auteur + ', ') === 0) ref = ref.slice(c.auteur.length + 2);
        var fr = locale && locale !== 'fr-FR' ? c.fr.replace(/\u201C/g, '\u2018').replace(/\u201D/g, '\u2019') : c.fr.replace(/«\s*/g, '\u201C').replace(/\s*»/g, '\u201D');
        return { fr: fr, auteur: c.auteur || '', ref: ref, resume: c.fidelite === 'resume' };
    }

    // Le nom d'un jour saint : la fête en cours, ou « Chabbat » et sa paracha.
    function holyNames(fixed, ctx, israel, input, text) {
        var names = [];
        if (ctx.flags.yomTov) {
            var f = nextFeast(fixed, israel);
            if (f && f.ongoing) names.push(text.feast(f.id));
        }
        if (ctx.flags.shabbat) {
            var par = parashaOf(fixed, israel, input.parashot);
            names.push(par ? text.shabbat + ' ' + par.fr : text.shabbat);
        }
        return names;
    }

    // Les Chabbats et fêtes qui commencent ou durent dans les jours préparés : de l'allumage à la havdala. `zOf(i)` : les horaires du jour civil
    // firstFixed + i. Un Chabbat qui suit une fête (ou l'inverse) forme une seule période ; le deuxième soir d'une fête n'a pas d'allumage
    // propre ici (la flamme se prend d'une flamme existante, comme dans les rappels).
    function holyPeriods(firstFixed, days, israel, zOf, tz, input, text) {
        var out = [];
        var current = null;
        for (var i = 0; i <= days; i++) {
            var fixed = firstFixed + i;
            var today = S.contextFor(fixed, israel), next = S.contextFor(fixed + 1, israel);
            var holyToday = today.flags.shabbat || today.flags.yomTov, holyNext = next.flags.shabbat || next.flags.yomTov;
            if (holyNext && !holyToday) {
                var candles = Z.rounded(zOf(i), 'candles');
                current = { start: candles, startTime: candles === null ? null : Z.formatTime(candles, tz, 'fr'), startDay: civilLabel(civilOfFixed(fixed), text),
                    names: [], parasha: null, haftara: null, shabbat: false, yomTov: false };
            }
            if (holyToday && current) {
                holyNames(fixed, today, israel, input, text).forEach(function (n) { if (current.names.indexOf(n) === -1) current.names.push(n); });
                if (today.flags.shabbat) {
                    current.shabbat = true;
                    var par = parashaOf(fixed, israel, input.parashot);
                    if (par) current.parasha = par.fr;
                    if (input.haftaraOf) current.haftara = input.haftaraOf(civilOfFixed(fixed), israel) || null;
                }
                if (today.flags.yomTov) current.yomTov = true;
            }
            if (holyToday && !holyNext && current) {
                var havdalah = Z.rounded(zOf(i), 'havdalah');
                out.push({
                    name: current.names.join(' · '), kind: current.yomTov ? (current.shabbat ? 'both' : 'yomtov') : 'shabbat',
                    start: current.start, startTime: current.startTime, startDay: current.startDay,
                    end: havdalah, endTime: havdalah === null ? null : Z.formatTime(havdalah, tz, 'fr'), endDay: civilLabel(civilOfFixed(fixed), text),
                    parasha: current.parasha, haftara: current.haftara
                });
                current = null;
            }
        }
        return out;
    }

    // La carte Chabbat et fêtes de l'accueil : ce qu'on allume le jour civil `fixed`, si demain est un Chabbat ou une fête. `zOf(i)` : les horaires du
    // jour fixed + i ; `now` : l'instant présent. Rend null s'il n'y a rien à allumer (ou que c'est passé), sinon :
    // { at, after, end, days, shabbat, feast } : `after` = à partir d'une flamme existante, après la nuit (deuxième soir d'une fête, fête à la sortie
    // de Chabbat) ; `end` = la sortie du dernier jour saint qui s'enchaîne, `days` jours après `fixed`.
    function lightingOn(fixed, israel, now, zOf) {
        var holy = function (ctx) { return ctx.flags.shabbat || ctx.flags.yomTov; };
        var today = S.contextFor(fixed, israel), next = S.contextFor(fixed + 1, israel);
        if (!holy(next)) return null;
        var after = holy(today) && !next.flags.shabbat;
        var at = Z.rounded(zOf(0), after ? 'havdalah' : 'candles');
        if (at === null || at <= now) return null;
        var days = 1;
        while (days < 4 && holy(S.contextFor(fixed + days + 1, israel))) days++;
        var feast = null;
        if (next.flags.yomTov) {
            if (next.flags.roshHashana) feast = 'roshhachana';
            else if (next.hebrew.month === 'Tishri' && next.hebrew.day === 10) feast = 'kippour';
            else {
                feast = S.yomTovFestival(next);
                if (feast === 'chemini' && next.hebrew.day === 23) feast = 'simhat';
            }
        }
        return { at: at, after: after, end: Z.rounded(zOf(days), 'havdalah'), days: days, shabbat: next.flags.shabbat, feast: feast };
    }

    // --- La fin de la téfila ----------------------------------------------------------------------------------------------------------------
    // Les fenêtres de prière du widget « Fin de la téfila » : [{ key, name, start, startTime, end, endLabel, endTime, late }], triées par début.
    //  - Chaharit : de l'aube à la fin de la Téfila (4 heures zmaniot, Gra) ; après-coup (`late`) jusqu'à midi solaire ;
    //  - Minha : de Minha Guédola au coucher du soleil ;
    //  - Arvit : de la sortie des étoiles à 'Hatsot laïla ; après-coup jusqu'à l'aube suivante.
    // Les heures sont celles de l'écran Zmanim (arrondies, avec les opinions choisies). `zOf(i)` : les horaires du jour civil firstFixed + i ;
    // on part de i = 0 (la veille) : l'Arvit d'hier soir peut durer jusqu'à ce matin.
    function tefilotOf(zOf, days, tz, text) {
        var out = [];
        var tr = (text || defaultText()).tr;
        function point(ms, label) { return ms === null || ms === undefined ? null : { at: ms, label: tr(label), time: Z.formatTime(ms, tz, 'fr') }; }
        function add(key, name, start, end, endLabel, late) {
            if (start === null || start === undefined || end === null || end === undefined || end <= start) return;
            out.push({
                key: key, name: tr(name), start: start, startTime: Z.formatTime(start, tz, 'fr'), end: end, endLabel: tr(endLabel), endTime: Z.formatTime(end, tz, 'fr'),
                late: late ? { end: late.at, label: late.label, time: late.time } : null
            });
        }
        for (var i = 0; i <= days; i++) {
            var z = zOf(i), next = zOf(i + 1);
            add('shacharit', 'Chaharit', Z.rounded(z, 'alot'), Z.rounded(z, 'tefilaGra'), 'Fin de la Téfila', point(Z.rounded(z, 'chatzot'), 'Midi solaire'));
            // Réglage « Fin de Minha » : après le coucher, un délai d'après-coup jusqu'à 13,5 min. zmaniyot (Bein hachémachot).
            add('mincha', 'Minha', Z.rounded(z, 'minchaGedola'), Z.rounded(z, 'shkia'), 'Coucher du soleil', point(Z.rounded(z, 'minchaLate'), 'Bein hachémachot'));
            add('arvit', 'Arvit', Z.rounded(z, 'tzeit'), Z.rounded(z, 'chatzotLayla'), 'Hatsot laïla', point(Z.rounded(next, 'alot'), 'Aube'));
        }
        return out.sort(function (a, b) { return a.start - b.start; });
    }

    // --- Lot 3 ----------------------------------------------------------------------------------------------------------------------------
    // L'Omer : le soir où l'on compte le premier jour (la veille du 16 Nissan), vu du jour `todayFixed`. Pendant le compte, le prochain.
    function omerStart(todayFixed, text) {
        var h = HC.hebrewFromFixed(todayFixed);
        var first = HC.hebrewToGregorian(h.year, 'Nisan', 16).fixed;
        if (first + 48 < todayFixed) first = HC.hebrewToGregorian(h.year + 1, 'Nisan', 16).fixed;
        var eve = civilOfFixed(first - 1);
        return { day: dayKeyOf(eve), label: civilLabel(eve, text) };
    }

    // Les prochaines fêtes (de la Torah et rabbiniques) et les jeûnes, à partir du jour `todayFixed` : [{ name, kind, day, label, ongoing }].
    function upcomingFeasts(todayFixed, israel, text, count) {
        var h = HC.hebrewFromFixed(todayFixed);
        var list = [];
        [h.year, h.year + 1].forEach(function (year) {
            HC.feastsOf(year, israel).forEach(function (f) {
                if ((f.kind === 'moed' || f.kind === 'minor' || f.kind === 'fast') && f.last >= todayFixed) list.push(f);
            });
        });
        list.sort(function (a, b) { return a.fixed - b.fixed; });
        return list.slice(0, count || 5).map(function (f) {
            var ongoing = f.fixed <= todayFixed;
            var c = civilOfFixed(f.fixed);
            return { name: text.feast(ongoing ? HC.feastNameId(f.id, todayFixed, israel) : f.id), kind: f.kind, day: dayKeyOf(c), label: civilLabel(c, text), ongoing: ongoing };
        });
    }

    // La fenêtre de Birkat haLévana du mois (ou du suivant si elle est passée), comme l'écran Zmanim (zmLevanaInfo) : du premier au dernier
    // soir, avec les instants où elle s'ouvre (sortie des étoiles du premier soir) et se ferme (fin de la fenêtre). null sans lieu.
    function levanaOf(place, todayFixed, opts, text) {
        if (!place) return null;
        var h = HC.hebrewFromFixed(todayFixed);
        var months = HC.monthsOf(h.year);
        var index = -1;
        for (var i = 0; i < months.length; i++) if (months[i].id === h.month) index = i;
        if (index < 0) return null;
        var candidates = [[h.year, months[index].id], index + 1 < months.length ? [h.year, months[index + 1].id] : [h.year + 1, 'Tishri']];
        for (var k = 0; k < candidates.length; k++) {
            var win = Z.levanaWindow(candidates[k][0], candidates[k][1], (opts && opts.levanaWait) || 7);
            var ev = Z.levanaEvenings(place, win, opts || {});
            if (!ev) continue;
            var lastFixed = CY.gregorianToFixed(ev.last.year, ev.last.month, ev.last.day);
            if (lastFixed < todayFixed) continue;
            var z = Z.zmanim(place, ev.first.year, ev.first.month, ev.first.day, opts || {});
            var open = Z.rounded(z, 'tzeit');
            return {
                firstDay: dayKeyOf(ev.first), firstLabel: civilLabel(ev.first, text),
                lastDay: dayKeyOf(ev.last), lastLabel: civilLabel(ev.last, text),
                start: open === null ? win.start : Math.max(open, win.start), end: win.end
            };
        }
        return null;
    }

    // Les prochaines hilloulot, à partir du jour hébraïque `todayFixed` (aujourd'hui compris) : [{ fr, he, bio, hebrew, day, label }].
    function upcomingHilloulot(entries, todayFixed, text, count) {
        if (!Array.isArray(entries) || !entries.length) return [];
        var out = [];
        for (var f = todayFixed; f < todayFixed + 400 && out.length < (count || 6); f++) {
            var h = HC.hebrewFromFixed(f);
            Z.hilloulotFor(entries, h).forEach(function (e) {
                var c = civilOfFixed(f);
                out.push({ fr: e.fr, he: e.he, bio: e.bio || '', hebrew: h.day + ' ' + text.month(h.year, h.month), day: dayKeyOf(c), label: civilLabel(c, text) });
            });
        }
        return out.slice(0, count || 6);
    }

    // Les prochaines dates personnelles (registre de l'app), dans l'année qui vient : [{ name, type, kind, years, hebrew, day, label }].
    // `day` est le jour civil de la date ; une Hazkara commence la veille au soir (le widget le dit).
    function upcomingDates(items, todayFixed, rite, text, count) {
        if (!Array.isArray(items) || !items.length) return [];
        return PD.upcoming(items, todayFixed, 400, rite).slice(0, count || 8).map(function (o) {
            var c = civilOfFixed(o.fixed);
            return {
                name: o.item.name, type: o.item.type, kind: text.dateShort(o.item.type), years: text.dateYears(o.item, o.years),
                hebrew: o.hebrew.day + ' ' + text.month(o.hebrew.year, o.hebrew.month), day: dayKeyOf(c), label: civilLabel(c, text)
            };
        });
    }

    // Les données des widgets. `input` :
    //   place    : le lieu de l'écran Zmanim (ZmanimCore.normalizePlace), ou null ;
    //   opts     : les opinions choisies (zmStoredOpts) ;
    //   nowMs    : l'instant présent ;
    //   days     : le nombre de jours à préparer (30 par défaut) ;
    //   deviceTz : le fuseau de l'appareil, pour les jours sans lieu ;
    //   parashot : la liste des parachiot de data/torah/parashot.json ({ fr, he }) ;
    //   text     : { month(year, id), feast(id), tachanun: { yes, morning, no }, today, tomorrow, inDays, locale, tr, ref… }, chaque champ facultatif (defaultText) ;
    //   zmanimLabels : { clé: libellé } facultatif ;
    //   mishnaOf, mitsvaOf : (fixed) → { text, sub } ou null, pour l'étude du jour ;
    //   haftaraOf : (civil, israel) → texte de la haftara du Chabbat (civil : { year, month, day }), facultatif ;
    //   hilloulot : les entrées de data/hilloulot/hilloulot.json ; dates : les dates personnelles (store.items) ; rite : celui des Réglages.
    function build(input) {
        input = input || {};
        var text = Object.assign(defaultText(), input.text || {});
        var nowMs = typeof input.nowMs === 'number' ? input.nowMs : Date.now();
        var days = Math.max(1, Math.min(60, input.days || DEFAULT_DAYS));
        var place = input.place || null;
        var tz = place ? place.tz : (input.deviceTz || 'UTC');
        var israel = typeof input.israel === 'boolean' ? input.israel : (place ? Z.inIsrael(place) : false);   // input.israel : le domicile, quand il est choisi
        var labels = input.zmanimLabels || {};

        // On part de la veille : la période en cours peut avoir commencé hier soir.
        var today = Z.civilDateOf(tz, nowMs);
        var firstFixed = CY.gregorianToFixed(today.year, today.month, today.day) - 1;

        var periods = [];
        var zmanim = [];
        var civilDays = [];
        var lockFasts = [];
        var bounds = [];     // l'instant où commence le jour hébraïque de chaque jour civil + 1
        var zCache = {};
        var zOf = function (i) {
            if (!zCache[i]) { var c = civilOfFixed(firstFixed + i); zCache[i] = Z.zmanim(place, c.year, c.month, c.day, input.opts || {}); }
            return zCache[i];
        };
        var fastZmanimOf = function (fixed) {
            if (!place) return null;
            var z = zOf(fixed - firstFixed);
            return { alot: Z.rounded(z, 'alot'), shkia: Z.rounded(z, 'shkia'), fastEnd: Z.rounded(z, 'fastEnd'),
                candles: Z.rounded(z, 'candles'), havdalah: Z.rounded(z, 'havdalah') };
        };
        for (var i = 0; i <= days + 1; i++) {
            var civil = civilOfFixed(firstFixed + i);
            var midnight = Z.localToUtc(tz, civil.year, civil.month, civil.day, 0);
            var lockFast = lockFastOf(firstFixed + i, israel, tz, text, fastZmanimOf);
            if (lockFast) lockFasts.push(lockFast);
            if (i >= 1 && i <= days) {
                var nextCivil = civilOfFixed(firstFixed + i + 1);
                civilDays.push({ day: dayKeyOf(civil), start: midnight, end: Z.localToUtc(tz, nextCivil.year, nextCivil.month, nextCivil.day, 0),
                    label: civilLabel(civil, text), study: studyOf(firstFixed + i, input, text),
                    quote: input.quoteOf ? quoteItem(input.quoteOf(firstFixed + i, HC.hebrewFromFixed(firstFixed + i)), text.locale) : null });
            }
            if (!place) { bounds.push({ fixed: firstFixed + i, start: midnight }); continue; }
            var z = zOf(i);
            // Le jour hébraïque suivant commence à la sortie des étoiles ; sans sortie des étoiles (été polaire), au coucher, sinon à minuit.
            var night = Z.rounded(z, 'tzeit');
            if (night === null) night = Z.rounded(z, 'shkia');
            if (night === null) night = midnight + DAY_MS;
            bounds.push({ fixed: firstFixed + i + 1, start: night });
            if (i === 0 || i > days) continue;   // la veille et le lendemain du dernier jour ne servent qu'aux bornes
            var dayFeasts = HC.dayInfo(firstFixed + i, israel).feasts;
            var fastDay = dayFeasts.some(function (f) { return f.kind === 'fast'; });
            var tishaBav = dayFeasts.some(function (f) { return f.id === 'tichabav'; });   // 9 Av : pas le réglage des jeûnes mineurs
            ZMANIM.forEach(function (item) {
                if (item.fastOnly && !fastDay) return;
                var ms = Z.rounded(z, item.key === 'fastEnd' && tishaBav ? 'fastEndAv' : item.key);
                if (ms === null || ms === undefined) return;
                zmanim.push({ key: item.key, label: labels[item.key] || text.tr(item.label), short: text.tr(item.short), at: ms, time: Z.formatTime(ms, tz, 'fr'), day: dayKeyOf(civil) });
            });
        }
        for (var j = 0; j + 1 < bounds.length; j++) {
            var b = bounds[j], next = bounds[j + 1];
            if (next.start <= nowMs) continue;   // une période déjà finie
            periods.push(periodOf(b.fixed, b.start, next.start, israel, input, text));
            if (periods.length >= days) break;
        }
        zmanim.sort(function (a, b) { return a.at - b.at; });

        return {
            v: VERSION,
            generatedAt: nowMs,
            place: place ? { name: place.name || '', tz: place.tz, israel: israel } : null,
            tz: tz,
            periods: periods,
            lockFasts: lockFasts,
            zmanim: zmanim.filter(function (e) { return e.at > nowMs - DAY_MS; }),
            days: civilDays,
            tefilot: place ? tefilotOf(zOf, days, tz, text).filter(function (t) { return (t.late ? t.late.end : t.end) > nowMs; }) : [],
            holy: place ? holyPeriods(firstFixed, days, israel, zOf, tz, input, text).filter(function (h) { return h.end === null || h.end > nowMs; }) : [],
            omerStart: omerStart(firstFixed + 1, text),
            feasts: upcomingFeasts(firstFixed + 1, israel, text, 6),
            levana: levanaOf(place, firstFixed + 1, input.opts, text),
            hilloulotNext: upcomingHilloulot(input.hilloulot, firstFixed + 1, text, 6),
            dates: upcomingDates(input.dates, firstFixed + 1, input.rite, text, 8)
        };
    }

    return {
        VERSION: VERSION, ZMANIM: ZMANIM, build: build, nextFeast: nextFeast, nextInCalendar: nextInCalendar, parashaOf: parashaOf, lightingOn: lightingOn, studyOf: studyOf, quoteItem: quoteItem, appearanceOf: appearanceOf, tefilotOf: tefilotOf,
        omerStart: omerStart, upcomingFeasts: upcomingFeasts, levanaOf: levanaOf, upcomingHilloulot: upcomingHilloulot, upcomingDates: upcomingDates
    };
}));
