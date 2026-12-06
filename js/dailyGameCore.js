// =========================================================================
// === TORAHAXE — « DÉFI DU JOUR » : CINQ QUESTIONS DE HALAKHA TIRÉES DU CHEMIN (pur, sans DOM, testé) ===
// =========================================================================
// Chaque jour, le même défi pour tout le monde : cinq questions à quatre réponses, tirées de l'ensemble des questions rédigées du Chemin (js/pathLessons.js :
// les fondations, la journée, Chabbat, l'année, la maison, et les îles du Tanakh et de l'histoire). Pour que le défi balaie la vie juive plutôt que de s'attarder
// sur un seul sujet, les cinq questions viennent de cinq mondes différents du Chemin (js/pathCore.js, dont une île au plus), tirés au sort, puis rangées dans l'ordre du Chemin
// (de la journée à la maison) ; dans chaque monde, une question à choix est tirée au sort. Les questions « remets dans l'ordre » du Chemin ne sont pas reprises :
// l'écran du défi ne propose que des réponses à choisir. 100 points par bonne réponse, 500 au plus ; la mécanique de partie est celle de js/quizCore.js.
//
// Le défi est le même pour tous parce que tout vient de la date : le choix des mondes, des questions et l'ordre des propositions sont mêlés par un générateur
// pseudo-aléatoire dont la graine est la date (« 2026-11-16 »). Les questions sont celles du Chemin, sans rien recopier : une réponse, son explication et sa
// source sont les mêmes ici et dans le niveau d'où elle vient. Outil d'étude, pas une décision de halakha ; l'usage par défaut est séfarade (`rite`).
//
// Pas de défi le Chabbat ni les jours de fête (Yom Tov) : l'application ne propose rien ces jours-là (`isRestDay`). Le jour civil sert de repère ; la veille, après l'entrée de Chabbat,
// reste au choix de chacun. La série de jours de la progression devra, elle, ne jamais pénaliser ces jours-là.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'), require('./calendarYearCore.js'), require('./siddurCore.js'), require('./pathLessons.js'), require('./pathCore.js'));
    else root.DailyGameCore = factory(root.QuizCore, root.CalendarYearCore, root.SiddurCore, root.PathLessons, root.PathCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz, CY, Siddur, Lessons, Path) {
    'use strict';

    var QUESTIONS = 5;
    var MAX_ISLANDS = 1;   // questions « île » (Tanakh, histoire) au plus dans un défi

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

    // --- Les questions du Chemin ------------------------------------------------------------------------------------------------------------
    // Une question à choix jouable ici : quatre réponses différentes (la première est la bonne, dans js/pathLessons.js).
    function usable(raw) {
        return raw && raw.type !== 'ordre' && Array.isArray(raw.choices) && raw.choices.length === Quiz.CHOICES && new Set(raw.choices).size === Quiz.CHOICES;
    }

    // Les mondes du Chemin (principaux et îles, dans l'ordre du Chemin) avec leurs questions à choix : [{ world, questions: [brutes] }]. Un monde sans question jouable est écarté.
    var POOL = null;
    function pool() {
        if (!POOL) {
            POOL = [];
            Path.worldsWithIslands().filter(Path.isPlayable).forEach(function (world) {
                var seen = {}, questions = [];
                Path.levelsOf(world).forEach(function (level) {
                    level.stages.forEach(function (stage) {
                        (stage.sets || []).forEach(function (id) {
                            var set = Lessons.set(id);
                            if (set) set.questions.forEach(function (q) { if (!seen[q.id] && usable(q)) { seen[q.id] = true; questions.push(q); } });
                        });
                    });
                });
                if (questions.length) POOL.push({ world: world, questions: questions });
            });
        }
        return POOL;
    }

    // Les cinq questions du jour : cinq mondes distincts tirés au sort (rangés dans l'ordre du Chemin), une question tirée dans chacun. Le résultat ne dépend que de la date.
    function questionsFor(ctx) {
        var rng = seededRng('torahaxe-defi-halakha-' + dateKey(ctx.civil));
        var all = pool();
        var order = all.map(function (w, i) { return i; });
        // Au plus une île (Tanakh, histoire) par jour : le défi reste surtout de la halakha.
        var picked = [], islands = 0;
        Quiz.shuffle(order, rng).forEach(function (i) {
            var island = !!all[i].world.parent;
            if (picked.length >= QUESTIONS || (island && islands >= MAX_ISLANDS)) return;
            if (island) islands++;
            picked.push(i);
        });
        picked.sort(function (a, b) { return a - b; });
        return picked.map(function (i) {
            var entry = all[i], raw = entry.questions[Math.floor(rng() * entry.questions.length)];
            var q = Path.fromLesson(raw, rng);
            return {
                type: 'halakha', id: 'daily:' + raw.id, ask: raw.q, explain: raw.explain, src: raw.src || '', rite: !!raw.rite, world: entry.world.id,
                options: q.options.map(function (o) { return { label: o.label, he: '', id: raw.id + ':' + o.label }; }), answer: q.answer
            };
        });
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
        QUESTIONS: QUESTIONS, POINTS: Quiz.POINTS,
        dateKey: dateKey, isRestDay: isRestDay, seededRng: seededRng, pool: pool, questionsFor: questionsFor,
        createGame: createGame, question: question, answer: answer, next: next, emptyStore: emptyStore, normalizeStore: normalizeStore, record: record, resultOf: resultOf
    };
}));
