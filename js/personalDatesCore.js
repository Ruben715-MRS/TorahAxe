// =========================================================================
// === TORAHAXE — DATES PERSONNELLES : HAZKARA (YAHRZEIT), ANNIVERSAIRES HÉBRAÏQUES, BAR ET BAT-MITSVA (pur, sans DOM, testé) ===
// =========================================================================
// Une date personnelle est une date du calendrier hébraïque qui revient chaque année : le jour d'un décès (la Hazkara, que les ashkénazes appellent Yahrzeit), un anniversaire de
// naissance, un autre anniversaire (mariage…). Ce fichier dit quel jour civil elle tombe chaque année, calcule la bar ou la bat-mitsva, et prépare les rappels. Tout est local.
//
// LES RÈGLES. Elles suivent Hebcal (qui applique l'algorithme de Reingold et Dershowitz, « Calendrical Calculations », conforme à l'usage ashkénaze) et la page de Chabad sur le yahrtzeit ;
// les deux disent elles-mêmes que certaines communautés ont d'autres coutumes (« consult your rabbi »). Ce qui suit est donc une règle par défaut, jamais un avis de halakha, et ce
// fichier est à faire relire par une personne compétente. Cas par cas :
//  - Le jour hébraïque commence à la tombée de la nuit : un décès ou une naissance après la nuit tombante compte pour le jour hébraïque suivant (`hebrewOfCivil`).
//  - Règle générale : le même quantième du même mois. La Hazkara commence le soir précédent ; la première est celle de l'année hébraïque qui suit celle du décès.
//  - HAZKARA d'un décès un 30 'Hechvan ou un 30 Kislev, une année où ce mois n'a que 29 jours : si la première Hazkara (un an après) n'avait pas ce 30, c'est le 29 du mois ; si elle l'avait, c'est le
//    1er du mois suivant (1er Kislev, 1er Tevet) — Chabad le dit pour 'Hechvan et ajoute que « la même règle s'applique au 30 Kislev » ; Hebcal ne précise que le premier cas. Certains font les deux jours
//    (option `bothDays`).
//  - HAZKARA d'un décès en Adar d'une année simple, une année embolismique : Adar I pour la coutume ashkénaze et 'Habad (Rema, Yoreh Déa 402:12 ; Chabad : « the common custom ») ; Adar II pour les
//    Espagnols et Portugais, qui « n'observent jamais en Adar I la date d'une année simple » (Hebcal), selon le Choulhan Aroukh (Orah 'Haïm 568:7). C'est la seule règle qui dépend du rite, et elle
//    se règle pour chaque date (`adar`: 'rite' | 'adar1' | 'adar2' | 'both').
//  - HAZKARA d'un décès en Adar I d'une année embolismique : Adar I dans une année embolismique, l'Adar unique dans une année simple ; le 30 Adar I, le 30 Chevat dans une année simple.
//  - HAZKARA d'un décès en Adar II : Adar II dans une année embolismique, l'Adar unique dans une année simple.
//  - ANNIVERSAIRE de naissance ou de mariage (et bar ou bat-mitsva, qui suit la même règle) : né en Adar d'une année simple, c'est Adar II dans une année embolismique (« toujours le dernier mois ») ; né en
//    Adar I, Adar I dans une année embolismique et l'Adar unique dans une année simple ; né un 30 'Hechvan, 30 Kislev ou 30 Adar I, le 1er du mois suivant les années où ce jour n'existe pas.
// Le nombre de jours de 'Hechvan et de Kislev (29 ou 30) vient de js/hebrewCalendarCore.js ; la paracha d'un Chabbat, de js/sedraCore.js (toute date de 1583 à 2400, diaspora et Israël).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'), require('./zmanimCore.js'), require('./torahCore.js'));
    else root.PersonalDatesCore = factory(root.HebrewCalendarCore, root.CalendarYearCore, root.ZmanimCore, root.TorahCore);
}(typeof self !== 'undefined' ? self : this, function (HC, CY, Z, Torah) {
    'use strict';

    var TYPES = ['hazkara', 'birthday', 'other'];
    var RITES = ['sefarade', 'ashkenaze'];
    var ADAR_CHOICES = ['rite', 'adar1', 'adar2', 'both'];
    var MIN = 60000, DAY = 86400000;
    var MAX_ITEMS = 60;

    // --- Les dates -------------------------------------------------------------------------------------------------------------------------
    function fixedOfCivil(c) { return CY.gregorianToFixed(c.year, c.month, c.day); }
    function civilOfFixed(f) { return CY.fixedToGregorian(f); }

    // La date hébraïque { day, month (identifiant : 'Kislev', 'Adar', 'AdarII'…), year } d'une date civile. Après la tombée de la nuit, c'est déjà le jour hébraïque suivant.
    function hebrewOfCivil(civil, afterNightfall) {
        var h = HC.hebrewFromFixed(fixedOfCivil(civil) + (afterNightfall ? 1 : 0));
        return { day: h.day, month: h.month, year: h.year };
    }

    function monthDays(year, id) {
        var m = HC.monthsOf(year).filter(function (x) { return x.id === id; })[0];
        return m ? m.days : 0;
    }

    function isValidHebrew(h) {
        return !!h && Number.isInteger(h.year) && h.year >= HC.HEBREW_MIN && h.year <= HC.HEBREW_MAX && Number.isInteger(h.day) && h.day >= 1 && h.day <= monthDays(h.year, h.month);
    }

    function nextMonthId(year, id) {
        var months = HC.monthsOf(year), i = months.map(function (m) { return m.id; }).indexOf(id);
        return months[i + 1] ? months[i + 1].id : 'Tishri';
    }

    // --- Les règles : quel jour une date hébraïque tombe-t-elle une année donnée ? -------------------------------------------------------------------
    // kind : 'hazkara' ou 'event' (anniversaire de naissance, de mariage, bar et bat-mitsva). o : { rite, adar, bothDays }. Renvoie la liste des jours fixes (un, ou deux avec « les deux »).
    function resolve(kind, ev, year, o) {
        var opts = o || {};
        var leapOrig = HC.leap(ev.year), leapNow = HC.leap(year);
        var m = ev.month, d = ev.day;
        var months = [m];
        var days = [d];
        var nextMonth = null;

        if (m === 'Adar' || m === 'AdarII') {
            if (!leapOrig) {
                // L'Adar d'une année simple.
                if (!leapNow) months = ['Adar'];
                else if (kind === 'event') months = ['AdarII'];
                else {
                    var choice = opts.adar && opts.adar !== 'rite' ? opts.adar : (opts.rite === 'sefarade' ? 'adar2' : 'adar1');
                    months = choice === 'both' ? ['Adar', 'AdarII'] : choice === 'adar2' ? ['AdarII'] : ['Adar'];     // dans une année embolismique, « Adar » est Adar I
                }
            } else if (m === 'Adar') {
                // Adar I d'une année embolismique.
                if (leapNow) months = ['Adar'];
                else if (d === 30) { if (kind === 'event') { months = ['Nisan']; days = [1]; } else { months = ['Shevat']; days = [30]; } }
                else months = ['Adar'];
            } else {
                // Adar II.
                months = [leapNow ? 'AdarII' : 'Adar'];
            }
        } else if (d === 30 && (m === 'Heshvan' || m === 'Kislev') && monthDays(year, m) < 30) {
            // Un 30 'Hechvan ou 30 Kislev, une année où ce mois n'a que 29 jours.
            var next = nextMonthId(year, m);
            if (kind === 'event') { months = [next]; days = [1]; }
            else {
                var firstHad30 = monthDays(ev.year + 1, m) === 30;
                if (opts.bothDays) { months = [m, next]; days = [29, 1]; }
                else if (firstHad30) { months = [next]; days = [1]; }
                else days = [29];
            }
        }
        var out = [];
        months.forEach(function (month, i) {
            var day = days.length > 1 ? days[i] : days[0];
            if (month === 'Adar' && day > monthDays(year, 'Adar')) day = monthDays(year, 'Adar');
            out.push(CY.hebrewToFixed(year, month, day));
        });
        return out.filter(function (f, i, a) { return a.indexOf(f) === i; }).sort(function (a, b) { return a - b; });
    }

    // Les réglages d'une date, tels que `resolve` les attend.
    function optsOf(item, rite) { return { rite: rite, adar: item.adar, bothDays: !!item.bothDays }; }

    // Les jours (fixes) où une date tombe l'année hébraïque `year`.
    function daysIn(item, year, rite) { return resolve(item.type === 'hazkara' ? 'hazkara' : 'event', item.hebrew, year, optsOf(item, rite)); }

    // --- Les occurrences ----------------------------------------------------------------------------------------------------------------------
    // Les occurrences d'une date entre deux jours fixes (inclus) : [{ fixed, year, years, hebrew }] triées. `years` : le nombre d'années (la Hazkara commence un an après le décès).
    function occurrences(item, fromFixed, toFixed, rite) {
        var out = [];
        var y0 = HC.hebrewFromFixed(fromFixed).year - 1, y1 = HC.hebrewFromFixed(toFixed).year + 1;
        for (var y = Math.max(y0, item.hebrew.year + 1); y <= y1; y++) {
            daysIn(item, y, rite).forEach(function (f) {
                if (f >= fromFixed && f <= toFixed) out.push({ fixed: f, year: y, years: y - item.hebrew.year, hebrew: HC.hebrewFromFixed(f) });
            });
        }
        return out.sort(function (a, b) { return a.fixed - b.fixed; });
    }

    // La prochaine occurrence à partir d'un jour fixe (aujourd'hui compris), ou null.
    function next(item, fromFixed, rite) {
        var found = occurrences(item, fromFixed, fromFixed + 800, rite);
        return found.length ? found[0] : null;
    }

    // Toutes les dates à venir dans les `days` jours : [{ item, fixed, year, years, hebrew, inDays }] triées par jour.
    function upcoming(items, fromFixed, days, rite) {
        var out = [];
        items.forEach(function (item) {
            occurrences(item, fromFixed, fromFixed + days, rite).forEach(function (o) { out.push({ item: item, fixed: o.fixed, year: o.year, years: o.years, hebrew: o.hebrew, inDays: o.fixed - fromFixed }); });
        });
        return out.sort(function (a, b) { return a.fixed - b.fixed || (a.item.name < b.item.name ? -1 : 1); });
    }

    // --- Les étapes du deuil et le cimetière (usage séfarade) ------------------------------------------------------------------------------------
    // À FAIRE RELIRE PAR UN RAV. Sources consultées (décembre 2026) :
    //  - Les sept jours (Chiv'a), les trente jours (Chloshim) et les douze mois se comptent depuis le jour de l'ENTERREMENT ; le jour de l'enterrement est le premier jour (Peninei Halakha,
    //    Kaddich 6, note 6). La Chiv'a s'achève le septième jour, le matin, après la prière et la « levée » des endeuillés ('Hazon Ovadia, Avélout) ; de même le trentième jour.
    //  - La Azkara (l'anniversaire) suit la date du DÉCÈS, même la première année (Yalkout Yossef, Avélout 7, 22:3 ; Pné Baroukh 39:35) : c'est `occurrences`.
    //  - Le kaddich, chez les séfarades : onze mois, puis on s'arrête la première semaine du douzième mois, et on le reprend jusqu'à la Azkara (Birké Yossef ; Rav Ovadia Yossef ;
    //    Peninei Halakha). Les ashkénazes s'arrêtent après onze mois (Rema, Yoré Dé'a 376:4). Ici, les onze mois se comptent depuis l'enterrement comme le deuil (certains comptent depuis le décès).
    //  - Le cimetière : on y va le septième jour, après la levée (on y dit des Tehilim, et le kaddich s'il y a dix hommes), le trentième jour, et à la Azkara ; certains y vont à la fin des
    //    onze mois, le jour où le kaddich s'arrête (Univers Torah ; Dayan haEmet ; 'Hazon Ovadia) ; beaucoup de séfarades y vont chaque mois la première année, souvent la veille de
    //    Roch 'Hodech (Dayan haEmet).
    //  - Jours où l'on ne va pas au cimetière : Chabbat, fêtes, 'Hol Hamoed ; on évite aussi Roch 'Hodech, 'Hanouka et Pourim. Le septième jour tombe Chabbat : on y va le dimanche, pas le
    //    vendredi ; il tombe Roch 'Hodech, 'Hanouka ou Pourim : on y va plus tard ('Hazon Ovadia). Pour la Azkara, Yalkout Yossef (Avélout p. 628-632) permet Roch 'Hodech, 'Hanouka,
    //    Pourim et Nissan si l'on ne pleure pas ; sinon on y va avant. Le mois de Nissan : certains l'évitent, Rav Ovadia le permet (la Azkara, les 7e et 30e jours).
    //  - Une fête pendant le deuil (Choulhan Aroukh, Yoré Dé'a 399:1-2) : Roch Hachana, Kippour, Souccot, Chemini Atséret, Pessa'h et Chavou'ot qui commencent après l'enterrement, avant la fin
    //    des sept jours, ANNULENT la Chiv'a : elle s'achève la veille de la fête (on se lève et l'on va au cimetière avant la fête) et les jours de la fête comptent pour les Chlochim, qui gardent
    //    leur date. Si la Chiv'a était déjà finie, Souccot, Chemini Atséret, Pessa'h et Chavou'ot ANNULENT les Chlochim, qui s'achèvent la veille de la fête. Roch Hachana et Kippour pour les
    //    Chlochim, et toute autre combinaison de fêtes, ne sont pas calculés : l'application avertit (`moed`). À FAIRE RELIRE PAR UN RAV.
    //  - Le kaddich de onze mois se compte, au choix, depuis l'enterrement (par défaut) ou depuis le décès (`kaddishFrom`). La pose de la pierre tombale : la date est choisie par la personne
    //    (l'usage varie, souvent entre onze mois et un an) ; l'application ne fait que dire si le jour est un jour de cimetière.
    var KADDISH_DAYS = 14;       // le rappel quotidien du kaddich est programmé sur deux semaines
    var MOED_IDS = ['rosh', 'kippour', 'souccot', 'chemini', 'pessah', 'chavouot'];

    // La date d'un jour fixe, n mois hébraïques plus tard (le même quantième ; le dernier jour du mois s'il n'existe pas). Les années embolismiques comptent leurs treize mois.
    function addHebrewMonths(fixed, n) {
        var h = HC.hebrewFromFixed(fixed);
        var year = h.year, months = HC.monthsOf(year), i = months.map(function (m) { return m.id; }).indexOf(h.month);
        for (var k = 0; k < n; k++) {
            i++;
            if (i >= months.length) { year++; months = HC.monthsOf(year); i = 0; }
        }
        // Le mois d'Elloul est le dernier de l'année : Tichri ouvre la suivante (monthsOf commence par Tichri).
        var day = Math.min(h.day, months[i].days);
        return CY.hebrewToFixed(year, months[i].id, day);
    }

    // Pourquoi on ne va pas (ou on évite d'aller) au cimetière un jour donné : 'shabbat', 'yomtov', 'cholhamoed' (on n'y va pas), 'roshchodesh', 'hanouka', 'pourim' (on évite),
    // 'nisan' (certains évitent), ou null.
    function cemeteryAvoid(fixed, israel) {
        var info = HC.dayInfo(fixed, !!israel, false);
        var ids = info.feasts.map(function (f) { return f.id; });
        if (HC.cholHamoedOf(fixed, !!israel)) return 'cholhamoed';
        if (ids.some(function (id) { return MOED_IDS.indexOf(id) >= 0; })) return 'yomtov';
        if (HC.weekdayOf(fixed) === 6) return 'shabbat';
        if (info.roshChodesh) return 'roshchodesh';
        if (ids.indexOf('hanouka') >= 0) return 'hanouka';
        if (ids.indexOf('pourim') >= 0 || ids.indexOf('chouchan') >= 0) return 'pourim';
        if (info.hebrew.month === 'Nisan') return 'nisan';
        return null;
    }
    var FORBIDDEN = ['shabbat', 'yomtov', 'cholhamoed'];
    var AVOIDED = ['shabbat', 'yomtov', 'cholhamoed', 'roshchodesh', 'hanouka', 'pourim'];

    // Le premier jour, à partir de `fixed`, où l'on peut aller au cimetière (Nissan n'est pas écarté).
    function nextCemeteryDay(fixed, israel) {
        var f = fixed;
        while (AVOIDED.indexOf(cemeteryAvoid(f, israel)) >= 0 && f < fixed + 40) f++;
        return f;
    }

    // Les étapes du deuil d'une Hazkara : null si ce n'est pas une Hazkara. o : { rite, israel }.
    // { from: 'burial' | 'death' (l'enterrement n'est pas indiqué : on compte depuis le décès), burial (fixe), steps: [{ id, fixed, end?, cemetery?: { fixed, reason, shifted } , note? }], moed: [ids de fêtes dans les 30 jours] }
    // Étapes : 'burial' (l'enterrement), 'chiva' (le 7e jour), 'chloshim' (le 30e jour), 'kaddish11' (le dernier jour des onze mois de kaddich, pour un parent), 'pause' (la semaine sans
    // kaddich, séfarades, pour un parent), 'year12' (le dernier jour des douze mois de deuil, pour un parent), 'azkara' (la première Azkara, date du décès).
    function mourning(item, o) {
        if (!item || item.type !== 'hazkara') return null;
        var opts = o || {};
        var rite = opts.rite === 'ashkenaze' ? 'ashkenaze' : 'sefarade';
        var deathFixed = CY.hebrewToFixed(item.hebrew.year, item.hebrew.month, item.hebrew.day);
        var burial = item.burial ? fixedOfCivil(item.burial) : deathFixed;
        if (burial < deathFixed - 1 || burial > deathFixed + 60) burial = deathFixed;   // un enterrement avant le décès, ou plus de deux mois après : ignoré
        var from = burial !== deathFixed || item.burial ? 'burial' : 'death';
        var steps = [];
        function visit(fixed, laterOnly) {
            var reason = cemeteryAvoid(fixed, opts.israel);
            if (!reason || reason === 'nisan') return { fixed: fixed, reason: reason, shifted: false };
            if (laterOnly) { var g = nextCemeteryDay(fixed, opts.israel); return { fixed: g, reason: reason, shifted: g !== fixed }; }
            return { fixed: fixed, reason: reason, shifted: false };
        }
        steps.push({ id: 'burial', fixed: burial });
        // Les fêtes qui annulent la Chiv'a ou les Chlochim.
        var by = HC.hebrewFromFixed(burial).year, feastList = HC.feastsOf(by, !!opts.israel, false).concat(HC.feastsOf(by + 1, !!opts.israel, false)).filter(function (f) { return MOED_IDS.indexOf(f.id) >= 0; }).sort(function (a, b) { return a.fixed - b.fixed; });
        var chiva = burial + 6, chloshim = burial + 29, chivaBy = null, chloshimBy = null, used = {};
        var cutChiva = feastList.filter(function (f) { return f.fixed > burial && f.fixed <= burial + 6; })[0];
        if (cutChiva) { chiva = cutChiva.fixed - 1; chivaBy = cutChiva; used[cutChiva.id] = true; }
        else {
            var cutChloshim = feastList.filter(function (f) { return f.id !== 'rosh' && f.id !== 'kippour' && f.fixed > burial + 6 && f.fixed <= burial + 29; })[0];
            if (cutChloshim) { chloshim = cutChloshim.fixed - 1; chloshimBy = cutChloshim; used[cutChloshim.id] = true; }
        }
        // La visite d'une étape annulée : le dernier jour possible avant la fête (la veille, sinon plus tôt), à défaut le premier jour possible après.
        function visitBefore(feast) {
            var f = feast.fixed - 1;
            while (AVOIDED.indexOf(cemeteryAvoid(f, opts.israel)) >= 0 && f > burial) f--;
            if (AVOIDED.indexOf(cemeteryAvoid(f, opts.israel)) >= 0) { var g = nextCemeteryDay(feast.last + 1, opts.israel); return { fixed: g, reason: 'moed', shifted: true }; }
            return { fixed: f, reason: f !== feast.fixed - 1 ? cemeteryAvoid(feast.fixed - 1, opts.israel) : null, shifted: f !== feast.fixed - 1 };
        }
        var chivaStep = { id: 'chiva', fixed: chiva, cemetery: chivaBy ? visitBefore(chivaBy) : visit(chiva, true) };
        if (chivaBy) chivaStep.cancelledBy = chivaBy.id;
        var chloshimStep = { id: 'chloshim', fixed: chloshim, cemetery: chloshimBy ? visitBefore(chloshimBy) : visit(chloshim, true) };
        if (chloshimBy) chloshimStep.cancelledBy = chloshimBy.id;
        steps.push(chivaStep, chloshimStep);
        if (item.stone) { var sf = fixedOfCivil(item.stone); steps.push({ id: 'stone', fixed: sf, cemetery: visit(sf, true) }); }
        if (item.parent) {
            var m11 = addHebrewMonths(item.kaddishFrom === 'death' ? deathFixed : burial, 11) - 1;
            steps.push({ id: 'kaddish11', fixed: m11, cemetery: visit(m11, true) });
            if (rite === 'sefarade') steps.push({ id: 'pause', fixed: m11 + 1, end: m11 + 7 });
            steps.push({ id: 'year12', fixed: addHebrewMonths(burial, 12) - 1 });
        }
        var first = next(item, deathFixed + 1, rite);
        if (first) steps.push({ id: 'azkara', fixed: first.fixed, years: first.years, cemetery: visit(first.fixed, false) });
        steps.sort(function (a, b) { return a.fixed - b.fixed; });
        var moed = [];
        feastList.forEach(function (f) {
            if (!used[f.id] && f.last >= burial && f.fixed <= burial + 29 && moed.indexOf(f.id) < 0) moed.push(f.id);
        });
        return { from: from, burial: burial, rite: rite, kaddishFrom: item.kaddishFrom === 'death' ? 'death' : 'burial', steps: steps, moed: moed };
    }

    // Les étapes du deuil à venir dans les `days` jours, pour toutes les Hazkarot : [{ item, step, fixed (le jour de l'étape, ou du cimetière s'il est déplacé), inDays }].
    function upcomingSteps(items, fromFixed, days, o) {
        var out = [];
        items.forEach(function (item) {
            var m = mourning(item, o);
            if (!m) return;
            m.steps.forEach(function (st) {
                if (st.id === 'burial' || st.id === 'azkara') return;          // l'enterrement est passé ; la Azkara est déjà dans `upcoming`
                var f = st.cemetery ? st.cemetery.fixed : st.fixed;
                if (f >= fromFixed && f <= fromFixed + days) out.push({ item: item, step: st, fixed: f, inDays: f - fromFixed });
            });
        });
        return out.sort(function (a, b) { return a.fixed - b.fixed; });
    }

    // --- Le kaddich en cours ------------------------------------------------------------------------------------------------------------------
    // Où en est le kaddich d'un père ou d'une mère au jour fixe `today` : null (pas de kaddich : autre lien, avant l'enterrement, période finie), ou
    //   { phase: 'kaddish', month (1 à 11), months: 11, end (dernier jour des onze mois), daysLeft }
    //   { phase: 'pause', resume (jour de la reprise) }          la semaine sans kaddich (séfarades)
    //   { phase: 'resume', end (la première Azkara), daysLeft }  la reprise jusqu'à la Azkara (séfarades)
    // Le mois se compte comme la fin des onze mois : depuis l'enterrement, ou depuis le décès (`kaddishFrom`). Le kaddich ne commence jamais avant l'enterrement.
    function kaddishStatus(item, today, o) {
        if (!item || !item.parent) return null;
        var m = mourning(item, o);
        if (!m || today < m.burial) return null;
        var step = {};
        m.steps.forEach(function (s) { step[s.id] = s; });
        if (!step.kaddish11) return null;
        var end = step.kaddish11.fixed;
        if (today <= end) {
            var start = m.kaddishFrom === 'death' ? CY.hebrewToFixed(item.hebrew.year, item.hebrew.month, item.hebrew.day) : m.burial;
            var month = 1;
            while (month < 11 && addHebrewMonths(start, month) <= today) month++;
            return { phase: 'kaddish', month: month, months: 11, end: end, daysLeft: end - today };
        }
        if (!step.pause || !step.azkara) return null;
        if (today <= step.pause.end) return { phase: 'pause', resume: step.pause.end + 1 };
        if (today <= step.azkara.fixed) return { phase: 'resume', end: step.azkara.fixed, daysLeft: step.azkara.fixed - today };
        return null;
    }

    // L'instant du rappel quotidien du kaddich le jour civil `c`, à l'heure choisie (« HH:MM », heure du lieu) ; null s'il n'y en a pas ce jour-là. Jamais pendant Chabbat ni un jour de fête ;
    // le vendredi et la veille d'une fête, une heure tombée après l'allumage est avancée à une heure avant le coucher du soleil. { at, fixed (le jour hébraïque du rappel) }.
    function kaddishInstant(place, c, hhmm, zmanimOpts, israel) {
        var hm = hhmm.split(':');
        var at = Z.localToUtc(place.tz, c.year, c.month, c.day, Number(hm[0])) + Number(hm[1]) * 60000;
        var fixed = fixedOfCivil(c);
        var holy = function (f) { var r = cemeteryAvoid(f, israel); return r === 'shabbat' || r === 'yomtov'; };
        var z = Z.zmanim(place, c.year, c.month, c.day, zmanimOpts);
        var shkia = Z.rounded(z, 'shkia'), tzeit = Z.rounded(z, 'tzeit');
        if (holy(fixed)) {
            if (holy(fixed + 1) || tzeit === null || at < tzeit) return null;
        } else if (holy(fixed + 1) && shkia !== null && at >= shkia - 30 * 60000) {
            at = shkia - 60 * 60000;
        }
        return { at: at, fixed: shkia !== null && at >= shkia ? fixed + 1 : fixed };
    }

    // --- Bar et bat-mitsva ---------------------------------------------------------------------------------------------------------------------
    // La bar-mitsva (13 ans) ou la bat-mitsva (12 ans) d'une naissance hébraïque `birth` : { age, year, fixed, civil, weekday, shabbat (le premier Chabbat à partir de ce jour, sans compter le jour si ce n'est pas un Chabbat) }.
    // `sex` : 'm' ou 'f'. Les mêmes règles que l'anniversaire de naissance (Adar, 30 'Hechvan, 30 Kislev).
    function barBatMitsva(birth, sex, rite) {
        var age = sex === 'f' ? 12 : 13, year = birth.year + age;
        var fixed = resolve('event', birth, year, { rite: rite })[0];
        var weekday = HC.weekdayOf(fixed);
        var shabbat = fixed + ((6 - weekday + 7) % 7);
        return { age: age, year: year, fixed: fixed, hebrew: HC.hebrewFromFixed(fixed), civil: civilOfFixed(fixed), weekday: weekday, shabbat: shabbat, shabbatCivil: civilOfFixed(shabbat) };
    }

    // La paracha lue à un Chabbat (jour fixe) : les indices dans parashot.json (deux si deux parachiot réunies), ou null (Chabbat de fête, ou date hors du calendrier de l'application, 1583 à 2400).
    // `israel` : le calendrier d'Israël (la paracha diffère parfois de la diaspora) ; faux par défaut.
    function parashaOfShabbat(fixedShabbat, israel) {
        var c = civilOfFixed(fixedShabbat);
        var idx = Torah.parashaForDate(null, new Date(c.year, c.month - 1, c.day), !!israel);
        return idx && idx.length ? idx : null;
    }

    // --- Le registre ----------------------------------------------------------------------------------------------------------------------------
    // { v: 1, items: [{ id, type, name, hebrew: { day, month, year }, civil?: { year, month, day, after }, sex?, adar?, bothDays?, burial?: { year, month, day } (date civile de l'enterrement, Hazkara),
    //   parent? (un père ou une mère : kaddich et deuil de douze mois), kaddishFrom? ('death' : les onze mois de kaddich comptés depuis le décès ; sinon depuis l'enterrement),
    //   stone? (date civile prévue pour la pose de la pierre tombale), kaddishAt? (« HH:MM » : le rappel quotidien du kaddich, pour un père ou une mère), remind: { eve, morning }, note? }], eveAt: 'shkia' | 'tzeit' }
    function emptyStore() { return { v: 1, items: [], eveAt: 'shkia' }; }

    function cleanItem(raw, i) {
        if (!raw || typeof raw !== 'object' || TYPES.indexOf(raw.type) < 0 || typeof raw.name !== 'string' || !raw.name.trim() || !isValidHebrew(raw.hebrew)) return null;
        var h = raw.hebrew;
        var item = {
            id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 40) : 'd' + i,
            type: raw.type, name: raw.name.trim().slice(0, 80), hebrew: { day: h.day, month: h.month, year: h.year },
            remind: { eve: raw.remind ? raw.remind.eve === true : raw.type === 'hazkara', morning: raw.remind ? raw.remind.morning === true : raw.type !== 'hazkara' }
        };
        if (raw.sex === 'm' || raw.sex === 'f') item.sex = raw.sex;
        if (ADAR_CHOICES.indexOf(raw.adar) > 0) item.adar = raw.adar;
        if (raw.bothDays === true) item.bothDays = true;
        if (raw.type === 'hazkara') {
            var b = raw.burial;
            if (b && Number.isInteger(b.year) && Number.isInteger(b.month) && Number.isInteger(b.day) && HC.isSupportedGregorian(b.year, b.month, b.day)) item.burial = { year: b.year, month: b.month, day: b.day };
            if (raw.parent === true) {
                item.parent = true;
                if (raw.kaddishFrom === 'death') item.kaddishFrom = 'death';
                if (typeof raw.kaddishAt === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.kaddishAt)) item.kaddishAt = raw.kaddishAt;
            }
            var st = raw.stone;
            if (st && Number.isInteger(st.year) && Number.isInteger(st.month) && Number.isInteger(st.day) && HC.isSupportedGregorian(st.year, st.month, st.day)) item.stone = { year: st.year, month: st.month, day: st.day };
        }
        if (typeof raw.note === 'string' && raw.note.trim()) item.note = raw.note.trim().slice(0, 300);
        var c = raw.civil;
        if (c && Number.isInteger(c.year) && Number.isInteger(c.month) && Number.isInteger(c.day)) item.civil = { year: c.year, month: c.month, day: c.day, after: c.after === true };
        return item;
    }

    // Un registre lu du stockage : tout ce qui est abîmé est écarté.
    function normalizeStore(raw) {
        var out = emptyStore();
        if (!raw || typeof raw !== 'object') return out;
        if (raw.eveAt === 'tzeit') out.eveAt = 'tzeit';
        if (Array.isArray(raw.items)) {
            var seen = {};
            raw.items.slice(0, MAX_ITEMS).forEach(function (r, i) {
                var item = cleanItem(r, i);
                if (item && !seen[item.id]) { seen[item.id] = true; out.items.push(item); }
            });
        }
        return out;
    }

    function addItem(store, raw) {
        var s = normalizeStore(store);
        var used = {};
        s.items.forEach(function (x) { used[x.id] = true; });
        var n = s.items.length + 1;
        while (used['d' + n]) n++;
        var item = cleanItem(Object.assign({}, raw, { id: raw && raw.id && !used[raw.id] ? raw.id : 'd' + n }), 0);
        if (item && s.items.length < MAX_ITEMS) s.items.push(item);
        return s;
    }
    function updateItem(store, id, raw) {
        var s = normalizeStore(store);
        var item = cleanItem(Object.assign({}, raw, { id: id }), 0);
        if (item) s.items = s.items.map(function (x) { return x.id === id ? item : x; });
        return s;
    }
    function removeItem(store, id) {
        var s = normalizeStore(store);
        s.items = s.items.filter(function (x) { return x.id !== id; });
        return s;
    }

    // --- Les rappels ------------------------------------------------------------------------------------------------------------------------------
    function addDays(date, n) {
        var d = new Date(Date.UTC(date.year, date.month - 1, date.day) + n * DAY);
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    }

    // Les rappels des `days` prochains jours civils du lieu : [{ at, kind: 'personal', id, type, name, when: 'eve' | 'morning', years, time }] triés. « La veille au soir » : au coucher du soleil
    // ou à la sortie des étoiles (`eveAt`), le soir qui commence le jour de la date (la Hazkara commence à la tombée de la nuit) ; « le matin » : au lever du soleil, le jour même.
    function plan(store, place, zmanimOpts, fromMs, days, rite, israel) {
        var s = normalizeStore(store);
        if (!place || !s.items.length) return [];
        var today = Z.civilDateOf(place.tz, fromMs);
        var fromFixed = fixedOfCivil(today);
        var horizon = days === undefined ? 7 : days;
        var out = [];
        s.items.forEach(function (item) {
            if (!item.remind.eve && !item.remind.morning) return;
            occurrences(item, fromFixed, fromFixed + horizon + 1, rite).forEach(function (o) {
                if (item.remind.morning && o.fixed - fromFixed <= horizon) {
                    var d = civilOfFixed(o.fixed);
                    var netz = Z.rounded(Z.zmanim(place, d.year, d.month, d.day, zmanimOpts), 'netz');
                    if (netz !== null && netz > fromMs) out.push({ at: netz, kind: 'personal', id: item.id, type: item.type, name: item.name, when: 'morning', day: o.fixed, years: o.years, time: netz });
                }
                if (item.remind.eve) {
                    var e = civilOfFixed(o.fixed - 1);
                    var t = Z.rounded(Z.zmanim(place, e.year, e.month, e.day, zmanimOpts), s.eveAt);
                    if (t !== null && t > fromMs && o.fixed - 1 - fromFixed <= horizon) out.push({ at: t, kind: 'personal', id: item.id, type: item.type, name: item.name, when: 'eve', day: o.fixed, years: o.years, time: t });
                }
            });
        });
        // Les étapes du deuil (le 7e jour, le 30e, la fin des onze mois) : un rappel la veille au soir du jour où l'on va au cimetière, si la date a un rappel.
        s.items.forEach(function (item) {
            if (item.type !== 'hazkara' || (!item.remind.eve && !item.remind.morning)) return;
            upcomingSteps([item], fromFixed, horizon + 1, { rite: rite, israel: israel === undefined ? !!(Z.inIsrael && Z.inIsrael(place)) : !!israel }).forEach(function (u) {
                if (u.step.id === 'year12' || u.step.id === 'pause') return;
                var e = civilOfFixed(u.fixed - 1);
                var t = Z.rounded(Z.zmanim(place, e.year, e.month, e.day, zmanimOpts), s.eveAt);
                if (t !== null && t > fromMs) out.push({ at: t, kind: 'personal', id: item.id, type: item.type, name: item.name, when: 'step', day: u.fixed, step: u.step.id, years: 0, time: t });
            });
        });
        // Le rappel quotidien du kaddich, à l'heure choisie pour chaque père ou mère, sur 14 jours : un endeuillé qui n'ouvre pas l'application une semaine le reçoit encore.
        var inIsrael = israel === undefined ? !!(Z.inIsrael && Z.inIsrael(place)) : !!israel;
        s.items.forEach(function (item) {
            if (!item.kaddishAt) return;
            for (var n = 0; n <= KADDISH_DAYS; n++) {
                var c = addDays(today, n);
                var k = kaddishInstant(place, c, item.kaddishAt, zmanimOpts, inIsrael);
                if (!k || k.at <= fromMs) continue;
                var st = kaddishStatus(item, k.fixed, { rite: rite, israel: inIsrael });
                if (!st || st.phase === 'pause') continue;
                out.push({ at: k.at, kind: 'personal', id: item.id, type: item.type, name: item.name, when: 'kaddish', phase: st.phase, month: st.month, years: 0, time: k.at });
            }
        });
        return out.sort(function (a, b) { return a.at - b.at; });
    }

    // { title, body } d'un rappel. `tr(clé, params)` : la traduction (ui/fr.json, dates.rem_*) ; `term` : « Hazkara » ou « Yahrzeit » (le rite choisi).
    function describe(item, tr, term) {
        if (item.when === 'kaddish') return { title: tr('dates.rem_kaddish_title', { name: item.name }), body: tr('dates.rem_kaddish_body_' + item.phase, { name: item.name, month: item.month, term: term }) };
        // Avancé avant Chabbat ou la fête (js/holyQuietCore.js) : la date elle-même tombe pendant.
        if (item.early) {
            var early = item.when === 'step' ? 'dates.rem_step_early' : 'dates.rem_' + item.type + '_early';
            return { title: tr(early + '_title', { name: item.name, term: term }), body: tr(early + '_body', { name: item.name, years: item.years, term: term }) };
        }
        if (item.when === 'step') return { title: tr('dates.rem_step_' + item.step + '_title', { name: item.name }), body: tr('dates.rem_step_' + item.step + '_body', { name: item.name }) };
        var key = 'dates.rem_' + item.type + '_' + item.when;
        return { title: tr(key + '_title', { name: item.name, term: term }), body: tr(key + '_body', { name: item.name, years: item.years, term: term }) };
    }

    // Le message d'une date à partager (WhatsApp) : l'intitulé, le jour civil et hébraïque, la veille au soir. Ni la note ni l'âge : ils restent sur l'appareil.
    // `occ` : une occurrence ; `civilText(fixed)` et `hebrewText(h)` : les dates écrites, fournies par l'écran.
    function shareMessage(item, occ, tr, term, civilText, hebrewText) {
        return tr('dates.share_message', {
            title: tr('dates.share_' + item.type, { name: item.name, term: term }),
            civil: civilText(occ.fixed), hebrew: hebrewText(occ.hebrew), eve: civilText(occ.fixed - 1)
        });
    }

    return {
        TYPES: TYPES, RITES: RITES, ADAR_CHOICES: ADAR_CHOICES, MAX_ITEMS: MAX_ITEMS,
        hebrewOfCivil: hebrewOfCivil, monthDays: monthDays, isValidHebrew: isValidHebrew, resolve: resolve, daysIn: daysIn, occurrences: occurrences, next: next, upcoming: upcoming,
        barBatMitsva: barBatMitsva, parashaOfShabbat: parashaOfShabbat, emptyStore: emptyStore, normalizeStore: normalizeStore, addItem: addItem, updateItem: updateItem, removeItem: removeItem,
        plan: plan, describe: describe, shareMessage: shareMessage,
        addHebrewMonths: addHebrewMonths, cemeteryAvoid: cemeteryAvoid, nextCemeteryDay: nextCemeteryDay, mourning: mourning, upcomingSteps: upcomingSteps, kaddishStatus: kaddishStatus
    };
}));
