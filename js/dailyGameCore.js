// =========================================================================
// === TORAHAXE — « DÉFI DU JOUR » : CINQ QUESTIONS LIÉES À LA DATE (pur, sans DOM, testé) ===
// =========================================================================
// Chaque jour, le même défi pour tout le monde (même niveau, moyen à difficile) : cinq questions à quatre réponses, dans cet ordre, qui montent en difficulté :
//   1. le CALENDRIER (une seule, parmi : la paracha de la semaine ou la suivante, le mois hébraïque en cours ou suivant, la prochaine fête) ;
//   2. l'ÉTUDE DU JOUR (parmi : le traité du Daf Yomi, les Téhilim du jour, le traité de la Michna Yomit) ;
//   3. un MAÎTRE : celui dont c'est la hilloula aujourd'hui, ou, sinon, la date hébraïque de la hilloula d'un maître ;
//   4. la MONTÉE DU JOUR : une question du quiz de la paracha (niveau moyen ou difficile) sur les versets de la montée du jour (dimanche = 1re montée … vendredi = 6ᵉ) ;
//   5. une question DIFFICILE du quiz de la paracha de la semaine (niveau 3, d'après Rachi).
// Au plus une question « lente » (qui change une fois par semaine ou par mois) : les quatre autres changent chaque jour. Si une source manque (pas de quiz pour cette paracha, pas de
// hilloula, semaine à deux parachiot…), la question est remplacée par une autre d'un type encore inutilisé : il y a toujours cinq questions.
// Les questions 1 et 2 (et la hilloula du jour) se trouvent dans l'onglet « Aujourd'hui » ; les autres demandent de savoir. 100 points par bonne réponse, 500 au plus ;
// la mécanique de partie est celle de js/quizCore.js.
//
// Le défi est le même pour tous parce que tout vient de la date : le tirage des cinq questions, leur ordre et celui des propositions sont mêlés par un générateur
// pseudo-aléatoire dont la graine est la date (« 2026-11-16 »). Les faits viennent des modules de calendrier de l'application, sans rien recopier : js/hebrewCalendarCore.js
// (mois, fêtes), js/zmanimCore.js (Daf Yomi, Téhilim), js/torahCore.js (paracha de la semaine) et js/siddurCore.js (Chabbat et jours de fête).
//
// Pas de défi le Chabbat ni les jours de fête (Yom Tov) : l'application ne propose rien ces jours-là (`isRestDay`). Le jour civil sert de repère ; la veille, après l'entrée de Chabbat,
// reste au choix de chacun. La série de jours de la progression devra, elle, ne jamais pénaliser ces jours-là.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'), require('./hebrewCalendarCore.js'), require('./zmanimCore.js'), require('./calendarYearCore.js'), require('./siddurCore.js'), require('./torahCore.js'), require('./parashaQuizCore.js'), require('./mishnaYomiCore.js'), require('./mishnaYomiTable.js'));
    else root.DailyGameCore = factory(root.QuizCore, root.HebrewCalendarCore, root.ZmanimCore, root.CalendarYearCore, root.SiddurCore, root.TorahCore, root.ParashaQuizCore, root.MishnaYomiCore, root.MISHNA_YOMI_TABLE);
}(typeof self !== 'undefined' ? self : this, function (Quiz, HC, Z, CY, Siddur, Torah, PQ, MishnaYomi, MISHNA_TABLE) {
    'use strict';

    var QUESTIONS = 5;
    var TYPES = ['parasha', 'parasha_next', 'month_next', 'month_now', 'feast', 'daf', 'tehilim', 'mishna', 'hilloula_who', 'hilloula_when', 'aliyah', 'quiz'];
    // Les cinq places du défi, dans l'ordre de la partie ; chacune tire son type parmi ceux de sa liste (les types d'une même place ne se cumulent jamais).
    var SLOTS = [
        ['parasha', 'parasha_next', 'month_next', 'month_now', 'feast'],
        ['daf', 'tehilim', 'mishna'],
        ['hilloula_who', 'hilloula_when'],
        ['aliyah'],
        ['quiz']
    ];
    var FEAST_HE = {
        rosh: 'ראש השנה', guedalia: 'צום גדליה', kippour: 'יום כיפור', souccot: 'סוכות', chemini: 'שמיני עצרת', hanouka: 'חנוכה', tevet10: 'עשרה בטבת', tubichvat: 'ט״ו בשבט',
        pourimkatan: 'פורים קטן', esther: 'תענית אסתר', pourim: 'פורים', chouchan: 'שושן פורים', pessah: 'פסח', omer: 'ספירת העומר', shoah: 'יום השואה', zikaron: 'יום הזיכרון',
        atzmaut: 'יום העצמאות', pessahcheni: 'פסח שני', lagbaomer: 'ל״ג בעומר', yerushalayim: 'יום ירושלים', chavouot: 'שבועות', tamouz17: 'י״ז בתמוז', tichabav: 'תשעה באב', tubeav: 'ט״ו באב'
    };

    // --- La date ---------------------------------------------------------------------------------------------------------------------------
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    // « 2026-11-16 » : la clé du jour (enregistrement du défi, graine du tirage).
    function dateKey(civil) { return civil.year + '-' + pad(civil.month) + '-' + pad(civil.day); }
    function fixedOf(civil) { return CY.gregorianToFixed(civil.year, civil.month, civil.day); }

    // Chabbat ou jour de fête : pas de défi. `israel` : les jours de fête d'Israël (un jour de moins qu'en diaspora).
    function isRestDay(civil, israel) {
        var f = Siddur.contextFor(fixedOf(civil), !!israel).flags;
        return !!(f.shabbat || f.yomTov);
    }

    // Un générateur pseudo-aléatoire (mulberry32) dont la graine est une chaîne : le même texte donne toujours la même suite, sur tous les appareils.
    function seededRng(text) {
        var h = 1779033703 ^ text.length;
        for (var i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
        var a = h >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // --- Les faits du jour --------------------------------------------------------------------------------------------------------------------
    // Les traités du Daf Yomi (nom, nom hébreu) : un tour complet du cycle les donne tous.
    var DAF_NAMES = null;
    function dafNames() {
        if (!DAF_NAMES) {
            var seen = {}, list = [], base = CY.gregorianToFixed(2026, 11, 16);
            for (var i = 0; i < Z.DAF_CYCLE_LENGTH + 10; i++) {
                var d = Z.dafYomi(base + i);
                if (d && !seen[d.masechet]) { seen[d.masechet] = true; list.push({ fr: d.masechet, he: d.he }); }
            }
            DAF_NAMES = list;
        }
        return DAF_NAMES;
    }

    function tehilimText(r) { return r.length === 3 ? r[0] + ' (' + r[1] + '–' + r[2] + ')' : r[0] + '–' + r[1]; }

    // ctx : { civil, israel, parashot (data/torah/parashot.json), names }  (la paracha se calcule : js/sedraCore.js)
    // names : { month(annéeHébraïque, idDuMois) → nom français, feast(idDeFête, jourFixe, israel) → nom français } — les noms sont dans ui/fr.json, que ce module ne lit pas.
    function facts(ctx) {
        var fixed = fixedOf(ctx.civil), israel = !!ctx.israel;
        var h = HC.hebrewFromFixed(fixed);
        var out = { fixed: fixed, hebrew: h, israel: israel };
        out.daf = Z.dafYomi(fixed) || null;
        var months = HC.monthsOf(h.year);
        out.months = months.map(function (m) { return { id: m.id, fr: ctx.names.month(h.year, m.id), he: HC.monthHebrew(h.year, m.id) }; });
        var at = -1;
        months.forEach(function (m, i) { if (m.id === h.month) at = i; });
        out.monthNow = out.months[at];
        out.monthNext = out.months[(at + 1) % months.length];
        var month = months[at];
        out.tehilim = Z.tehilimOfDay(h.day, month ? month.days : 30);
        // La prochaine fête : celles de la tradition (grandes fêtes et fêtes mineures), l'année en cours et la suivante ; « en cours » tant qu'elle dure.
        var feasts = HC.feastsOf(h.year, israel).concat(HC.feastsOf(h.year + 1, israel))
            .filter(function (f) { return (f.kind === 'moed' || f.kind === 'minor'); })
            .sort(function (a, b) { return a.fixed - b.fixed; });
        var upcoming = feasts.filter(function (f) { return f.last >= fixed; });
        out.feasts = feasts;
        out.feast = upcoming.length ? { f: upcoming[0], ongoing: upcoming[0].fixed <= fixed, days: upcoming[0].fixed - fixed } : null;
        // La paracha de la semaine : une seule (les semaines à deux parachiot sont écartées de la question « laquelle ? », pas de la suivante).
        var idx = ctx.parashot ? Torah.parashaForDate(null, new Date(ctx.civil.year, ctx.civil.month - 1, ctx.civil.day), israel) : null;
        out.parashaIdx = idx && idx.length ? idx : null;
        out.weekday = new Date(ctx.civil.year, ctx.civil.month - 1, ctx.civil.day).getDay();   // 0 = dimanche … 5 = vendredi, 6 = Chabbat
        out.mishna = MishnaYomi.forFixed(fixed);
        out.hilloulotToday = Z.hilloulotFor(ctx.hilloulot, h);
        return out;
    }

    // --- Les questions -------------------------------------------------------------------------------------------------------------------------
    // Une proposition : { label, he, id }.
    function opt(label, he, id) { return { label: label, he: he || '', id: id }; }

    // Quatre propositions mêlées (la bonne et trois autres, distinctes par leur nom), et l'indice de la bonne.
    function build(type, ask, explain, right, others, rng) {
        var seen = {}; seen[right.label] = true;
        var wrong = [];
        Quiz.shuffle(others, rng).forEach(function (o) { if (wrong.length < Quiz.CHOICES - 1 && !seen[o.label]) { seen[o.label] = true; wrong.push(o); } });
        if (wrong.length < Quiz.CHOICES - 1) return null;
        var all = Quiz.shuffle([right].concat(wrong), rng);
        return { type: type, id: 'daily:' + type, ask: ask, explain: explain, options: all, answer: all.indexOf(right) };
    }

    function parashaOpt(ctx, i) { var p = ctx.parashot.parashot[i]; return opt(p.fr, p.he, 'p' + i); }

    // Les parachiot d'un même livre que la bonne réponse d'abord (plausibles), puis les autres.
    function parashaDistractors(ctx, right) {
        var book = ctx.parashot.parashot[right].book, near = [], far = [];
        ctx.parashot.parashot.forEach(function (p, i) { if (i !== right) (p.book === book ? near : far).push(parashaOpt(ctx, i)); });
        return near.concat(far);
    }


    // --- Les questions de culture : la Michna Yomit, les hilloulot, le quiz de la paracha ---------------------------------------------------
    function mishnaNames() { return MISHNA_TABLE.map(function (t) { return { fr: t[1], he: t[2], id: t[0] }; }); }

    // Un nom de mois pour une date de hilloula (l'année hébraïque en cours) ; '' si le mois n'a pas de nom.
    function monthName(ctx, f, id) {
        var m = f.months.filter(function (x) { return x.id === id; })[0];
        if (m) return m.fr;
        try { var n = ctx.names.month(f.hebrew.year, id); return n && !/undefined/.test(n) ? n : ''; } catch (e) { return ''; }
    }
    function dateLabel(ctx, f, day, monthId) { var m = monthName(ctx, f, monthId); return m ? day + ' ' + m : ''; }

    // Les maîtres dont la date est sûre (« documentée ») pour demander leur date ; ceux de la tradition seulement s'il n'y a rien d'autre.
    function hilloulaPool(ctx, f) {
        var all = (ctx.hilloulot || []).filter(function (e) { return e && e.fr && e.month && e.day >= 1 && e.day <= 30 && dateLabel(ctx, f, e.day, e.month); });
        var sure = all.filter(function (e) { return e.kind !== 'tradition'; });
        return sure.length >= 4 ? sure : all;
    }

    // Les réponses d'une question du quiz (un texte, ou { t, he }) → quatre propositions mêlées, ou null si deux se ressemblent ; `used` retient les questions déjà posées.
    function fromQuiz(type, raw, ask, rng) {
        var all = Quiz.shuffle([raw.a].concat(raw.w), rng);
        var options = all.map(function (x) { return opt(PQ.textOf(x), PQ.hebrewOf(x), 'q' + PQ.textOf(x)); });
        if (new Set(options.map(function (o) { return o.label; })).size !== 4) return null;
        var right = PQ.textOf(raw.a);
        return { type: type, id: 'daily:' + type, ask: ask, explain: raw.x && raw.x.indexOf(raw.ref) >= 0 ? raw.x : (raw.x || '') + ' (' + raw.ref + ')', options: options, answer: options.map(function (o) { return o.label; }).indexOf(right), source: raw.q };
    }

    var ORDINAL_FR = ['', '1re', '2ᵉ', '3ᵉ', '4ᵉ', '5ᵉ', '6ᵉ', '7ᵉ'];

    // Le quiz de la paracha d'indice `i` (data/torah/quiz/<paracha>.json), ou null.
    function quizOf(ctx, i) { return ctx.quizzes && ctx.quizzes[i] && ctx.quizzes[i].levels ? ctx.quizzes[i] : null; }

    // Les questions des niveaux donnés dont le premier verset est dans [from, to[ (versets notés chapitre × 1000 + verset).
    function inRange(data, levels, from, to) {
        var out = [];
        levels.forEach(function (l) {
            PQ.poolOf(data, l).forEach(function (raw) {
                var r = PQ.parseRef(raw.ref);
                if (!r) return;
                var v = r.from.c * 1000 + r.from.v;
                if (v >= from && v < to) out.push(raw);
            });
        });
        return out;
    }

    // La montée du jour : [début, fin[ de la montée n (1 à 6) de la paracha d'indice i, d'après data/torah/aliyot.json ; la sixième s'arrête au début de la septième.
    function aliyahRange(ctx, i, n) {
        var starts = ctx.aliyot && ctx.aliyot.parashot && ctx.aliyot.parashot[i];
        if (!starts || !starts[n - 1] || !starts[n]) return null;
        return [starts[n - 1][0] * 1000 + starts[n - 1][1], starts[n][0] * 1000 + starts[n][1]];
    }

    var MAKERS = {
        parasha: function (f, ctx, rng) {
            if (!f.parashaIdx || f.parashaIdx.length !== 1) return null;
            var i = f.parashaIdx[0], p = ctx.parashot.parashot[i];
            return build('parasha', 'Quelle est la paracha de cette semaine ?', 'La paracha de cette semaine est ' + p.fr + ' (' + p.he + ').', parashaOpt(ctx, i), Quiz.shuffle(parashaDistractors(ctx, i), rng).slice(0, 12), rng);
        },
        parasha_next: function (f, ctx, rng) {
            if (!f.parashaIdx) return null;
            var last = f.parashaIdx[f.parashaIdx.length - 1], total = ctx.parashot.parashot.length, i = (last + 1) % total;
            var p = ctx.parashot.parashot[i], cur = f.parashaIdx.map(function (k) { return ctx.parashot.parashot[k].fr; }).join(' – ');
            return build('parasha_next', 'Quelle paracha lira-t-on après celle de cette semaine ?', 'Après ' + cur + ', on lit ' + p.fr + ' (' + p.he + ').', parashaOpt(ctx, i), parashaDistractors(ctx, i), rng);
        },
        daf: function (f, ctx, rng) {
            if (!f.daf) return null;
            var names = dafNames(), right = opt(f.daf.masechet, f.daf.he, 'd' + f.daf.masechet);
            var others = names.filter(function (n) { return n.fr !== f.daf.masechet; }).map(function (n) { return opt(n.fr, n.he, 'd' + n.fr); });
            return build('daf', 'Quel traité du Talmud étudie-t-on aujourd’hui au Daf Yomi ?', 'Aujourd’hui, le Daf Yomi est ' + f.daf.masechet + ' ' + f.daf.daf + ' (' + f.daf.he + ').', right, others, rng);
        },
        month_next: function (f, ctx, rng) {
            var right = opt(f.monthNext.fr, f.monthNext.he, 'm' + f.monthNext.id);
            var others = f.months.filter(function (m) { return m.id !== f.monthNext.id && m.id !== f.monthNow.id; }).map(function (m) { return opt(m.fr, m.he, 'm' + m.id); });
            return build('month_next', 'Quel mois hébraïque suit le mois actuel ?', 'Nous sommes le ' + f.hebrew.day + ' ' + f.monthNow.fr + ' ' + f.hebrew.year + ' : le mois suivant est ' + f.monthNext.fr + ' (' + f.monthNext.he + ').', right, others, rng);
        },
        month_now: function (f, ctx, rng) {
            var right = opt(f.monthNow.fr, f.monthNow.he, 'm' + f.monthNow.id);
            var others = f.months.filter(function (m) { return m.id !== f.monthNow.id; }).map(function (m) { return opt(m.fr, m.he, 'm' + m.id); });
            return build('month_now', 'Dans quel mois hébraïque sommes-nous ?', 'Nous sommes le ' + f.hebrew.day + ' ' + f.monthNow.fr + ' ' + f.hebrew.year + ' (' + f.monthNow.he + ').', right, others, rng);
        },
        feast: function (f, ctx, rng) {
            if (!f.feast) return null;
            var nameOf = function (x) { return ctx.names.feast(x.id, x.fixed, f.israel); };
            var he = function (x) { return FEAST_HE[x.id] || ''; };
            var right = opt(nameOf(f.feast.f), he(f.feast.f), 'f' + f.feast.f.id);
            var others = f.feasts.filter(function (x) { return x.id !== f.feast.f.id; }).map(function (x) { return opt(nameOf(x), he(x), 'f' + x.id); });
            var when = f.feast.ongoing ? 'Elle est en cours aujourd’hui.' : f.feast.days === 1 ? 'Elle commence demain.' : 'Elle commence dans ' + f.feast.days + ' jours.';
            return build('feast', f.feast.ongoing ? 'Quelle fête célèbre-t-on en ce moment ?' : 'Quelle est la prochaine fête ?', right.label + ' (' + right.he + ') : ' + when, right, others, rng);
        },
        mishna: function (f, ctx, rng) {
            if (!f.mishna) return null;
            var a = f.mishna.first, right = opt(a.fr, a.he, 'y' + a.id);
            var others = mishnaNames().filter(function (n) { return n.id !== a.id; }).map(function (n) { return opt(n.fr, n.he, 'y' + n.id); });
            return build('mishna', 'Quel traité de la Michna étudie-t-on aujourd’hui à la Michna Yomit ?', 'Aujourd’hui, la Michna Yomit est ' + MishnaYomi.label(f.mishna) + ' (' + a.he + ').', right, others, rng);
        },
        hilloula_who: function (f, ctx, rng) {
            var today = (f.hilloulotToday || []).filter(function (e) { return e.fr; });
            if (!today.length) return null;
            var e = today[Math.floor(rng() * today.length)], when = dateLabel(ctx, f, e.day, e.month) || e.day + ' ' + e.month;
            var right = opt(e.fr, e.he, 'h' + e.id);
            var others = (ctx.hilloulot || []).filter(function (x) { return x.fr && !today.some(function (y) { return y.fr === x.fr; }); }).map(function (x) { return opt(x.fr, x.he, 'h' + x.id); });
            return build('hilloula_who', 'Qui a sa hilloula aujourd’hui (le ' + when + ') ?', 'Le ' + when + ' est la hilloula de ' + e.fr + (e.he ? ' (' + e.he + ')' : '') + (e.bio ? ' : ' + e.bio : '.'), right, others, rng);
        },
        hilloula_when: function (f, ctx, rng) {
            var pool = hilloulaPool(ctx, f);
            if (pool.length < 4) return null;
            var e = pool[Math.floor(rng() * pool.length)], right = opt(dateLabel(ctx, f, e.day, e.month), '', 'w' + e.day + e.month);
            // Des dates voisines : le même mois un autre jour, le même jour un autre mois.
            var others = [], seen = {};
            f.months.forEach(function (m) { if (m.id !== e.month) { var l = dateLabel(ctx, f, e.day, m.id); if (l) others.push(opt(l, '', 'w' + e.day + m.id)); } });
            for (var d = 1; d <= 29; d++) if (d !== e.day) { var l2 = dateLabel(ctx, f, d, e.month); if (l2) others.push(opt(l2, '', 'w' + d + e.month)); }
            return build('hilloula_when', 'À quelle date hébraïque tombe la hilloula de ' + e.fr + ' ?', 'La hilloula de ' + e.fr + (e.he ? ' (' + e.he + ')' : '') + ' est le ' + right.label + (e.bio ? '. ' + e.bio : '.'), right, others, rng);
        },
        // La montée du jour : dimanche = 1re montée … vendredi = 6ᵉ. Les questions du quiz de la paracha dont le verset est dans cette montée (niveaux 2 et 3 d'abord, puis le niveau 1).
        // Sans question dans cette montée, ou une semaine à deux parachiot (la première jusqu'au mardi, la seconde ensuite), une question de niveau 2 de la paracha : l'énoncé ne
        // prétend plus qu'elle porte sur la lecture du jour.
        aliyah: function (f, ctx, rng, used) {
            if (!f.parashaIdx || f.weekday < 0 || f.weekday > 5) return null;
            var single = f.parashaIdx.length === 1, i = single ? f.parashaIdx[0] : f.parashaIdx[f.weekday < 3 ? 0 : 1];
            var n = f.weekday + 1, data = quizOf(ctx, i), range = single ? aliyahRange(ctx, i, n) : null, p = ctx.parashot.parashot[i];
            if (!data) return null;
            var free = function (raw) { return !used[raw.q]; };
            var pool = range ? inRange(data, [2, 3], range[0], range[1]).filter(free) : [];
            if (range && !pool.length) pool = inRange(data, [1], range[0], range[1]).filter(free);
            var inAliyah = pool.length > 0;
            if (!inAliyah) pool = PQ.poolOf(data, 2).filter(free);
            if (!pool.length) return null;
            var raw = pool[Math.floor(rng() * pool.length)];
            return fromQuiz('aliyah', raw, (inAliyah ? 'Dans la lecture du jour (' + ORDINAL_FR[n] + ' montée de ' + p.fr + ') : ' : 'Dans la paracha ' + p.fr + ' : ') + raw.q, rng);
        },
        // La question difficile : niveau 3 (d'après Rachi) de la paracha de la semaine (de l'une des deux, les semaines doubles).
        quiz: function (f, ctx, rng, used) {
            if (!f.parashaIdx) return null;
            var order = Quiz.shuffle(f.parashaIdx, rng);
            for (var k = 0; k < order.length; k++) {
                var data = quizOf(ctx, order[k]);
                var pool = data ? PQ.poolOf(data, 3).filter(function (raw) { return !used[raw.q]; }) : [];
                if (!pool.length) continue;
                var raw = pool[Math.floor(rng() * pool.length)], p = ctx.parashot.parashot[order[k]];
                return fromQuiz('quiz', raw, 'Paracha ' + p.fr + ' : ' + raw.q, rng);
            }
            return null;
        },
        tehilim: function (f, ctx, rng) {
            if (!f.tehilim) return null;
            var right = opt(tehilimText(f.tehilim), '', 't' + tehilimText(f.tehilim));
            var others = [];
            for (var d = 1; d <= 30; d++) { var r = Z.tehilimOfDay(d, 30); if (r) others.push(opt(tehilimText(r), '', 't' + tehilimText(r))); }
            return build('tehilim', 'Quels psaumes lit-on aujourd’hui, selon la répartition du mois ?', 'Le ' + f.hebrew.day + ' du mois hébraïque, on lit les psaumes ' + right.label + '.', right, others, rng);
        }
    };

    // Les cinq questions du jour, une par place (SLOTS). Le tirage des types, l'ordre des propositions et le choix des questions dépendent de la seule date : « 2026-11-16 » donne le même
    // défi à tous. Une place sans question possible (source absente) prend un type qui n'a pas encore servi, parmi tous les autres.
    function questionsFor(ctx) {
        var key = dateKey(ctx.civil);
        var f = facts(ctx);
        var rng = seededRng('torahaxe-defi-' + key);
        var used = {}, tried = {}, made = [];
        function make(type) {
            tried[type] = true;
            var q = MAKERS[type](f, ctx, rng, used);
            if (q) { if (q.source) used[q.source] = true; made.push(q); }
            return q;
        }
        // 1. Chaque place essaie ses types (mêlés, sauf la hilloula du jour qui passe avant la question de date).
        var slots = SLOTS.map(function (types) { return Quiz.shuffle(types, rng); });
        slots[2] = f.hilloulotToday && f.hilloulotToday.length ? ['hilloula_who', 'hilloula_when'] : ['hilloula_when', 'hilloula_who'];
        var byPlace = slots.map(function (types) {
            for (var k = 0; k < types.length; k++) { var q = make(types[k]); if (q) return q; }
            return null;
        });
        // 2. Les places vides sont remplies avec les types encore inutilisés, dans le même esprit : un seul type « calendrier » de plus au plus, les autres d'abord.
        var spare = Quiz.shuffle(TYPES.filter(function (t) { return !tried[t]; }), rng);
        var calendar = SLOTS[0];
        spare.sort(function (a, b) { return (calendar.indexOf(a) >= 0 ? 1 : 0) - (calendar.indexOf(b) >= 0 ? 1 : 0); });
        for (var p = 0; p < byPlace.length; p++) {
            while (!byPlace[p] && spare.length) byPlace[p] = make(spare.shift());
        }
        return byPlace.filter(function (q) { return q; }).slice(0, QUESTIONS);
    }

    // --- La partie -----------------------------------------------------------------------------------------------------------------------------
    function createGame(ctx) {
        var state = Quiz.createState(questionsFor(ctx), { key: dateKey(ctx.civil) });
        return state;
    }
    function question(state) { return Quiz.question(state); }
    function answer(state, choice) { return Quiz.answer(state, choice, function (q, right) { return { id: q.id, right: right, type: q.type }; }); }
    function next(state) { return Quiz.next(state); }

    // --- Le registre des défis faits ---------------------------------------------------------------------------------------------------------
    // { v: 1, days: { 'AAAA-MM-JJ': { score, found, total } } } : seul le premier défi terminé d'un jour compte. Fonctions pures : l'écran lit et écrit le stockage.
    function emptyStore() { return { v: 1, days: {} }; }
    function normalizeStore(raw) {
        var out = emptyStore();
        var days = raw && typeof raw === 'object' && raw.days && typeof raw.days === 'object' ? raw.days : {};
        Object.keys(days).forEach(function (k) {
            var d = days[k];
            if (/^\d{4}-\d{2}-\d{2}$/.test(k) && d && typeof d === 'object' && d.score >= 0 && d.total > 0) out.days[k] = { score: Math.floor(d.score), found: Math.floor(d.found) || 0, total: Math.floor(d.total) };
        });
        return out;
    }
    // Le registre après ce défi terminé (le premier du jour est gardé ; un défi rejoué ne change rien).
    function record(store, state) {
        var next = normalizeStore(store);
        if (state && state.over && state.key && !next.days[state.key]) next.days[state.key] = { score: state.score, found: state.found, total: state.questions.length };
        return next;
    }
    function resultOf(store, key) { return normalizeStore(store).days[key] || null; }

    return {
        QUESTIONS: QUESTIONS, TYPES: TYPES, SLOTS: SLOTS, FEAST_HE: FEAST_HE, POINTS: Quiz.POINTS,
        dateKey: dateKey, isRestDay: isRestDay, seededRng: seededRng, dafNames: dafNames, facts: facts, questionsFor: questionsFor,
        createGame: createGame, question: question, answer: answer, next: next, emptyStore: emptyStore, normalizeStore: normalizeStore, record: record, resultOf: resultOf
    };
}));
