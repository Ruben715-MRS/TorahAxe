// =========================================================================
// === TORAHAXE — « QUIZ DES MÉTIERS » : LES RÈGLES DU JEU SUR « TORAH ET MÉTIER » (pur, sans DOM, testé) ===
// =========================================================================
// Dix questions à quatre propositions, 100 points chacune, tirées des fiches de « Torah et métier » (js/metiersData.js, js/metiersCore.js) :
//  - « job »    : quel était le métier de tel personnage ? (trois questions) ;
//  - « who »    : qui était berger, médecin, scribe… ? (trois) ;
//  - « source » : où lit-on que tel personnage exerçait ce métier ? (verset ou page du Talmud ; seulement pour les fiches dont la source est précise et cliquable) ;
//  - « when »   : où et quand vivait-il ? (pour les fiches sans passage précis ; ensemble avec « source », deux questions) ;
//  - « kind »   : comment le sait-on : verset, Talmud, histoire documentée ou tradition ? (deux questions, seulement quand la réponse est sans discussion).
// Cinq séries : toutes les fiches, la Bible, les sages du Talmud, le Moyen Âge et l'époque moderne, les femmes. La série ne limite que les personnages sur lesquels on interroge : les fausses
// pistes viennent de toutes les fiches.
//
// SEULES DES QUESTIONS SANS AMBIGUÏTÉ. Une fausse piste n'est jamais un métier que le personnage a aussi exercé : on écarte toute fiche de la même famille de métiers, et celles que le champ
// `also` de la fiche déclare voisines (un prophète était aussi un chef, un rabbin un enseignant, Rambam un auteur…), dans les deux sens. Les fausses pistes sont du même genre que la bonne
// réponse (des noms et des métiers de femmes pour une femme), pour qu'on ne devine pas au féminin. Les étiquettes d'une question sont toutes différentes.
// La mécanique de partie (questions, score, suite, jeu à plusieurs) est celle de js/quizCore.js.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'), require('./metiersCore.js'));
    else root.MetiersGameCore = factory(root.QuizCore, root.MetiersCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz, Metiers) {
    'use strict';

    var ROUNDS = Quiz.ROUNDS;
    var SECTIONS = ['all', 'bible', 'talmud', 'later', 'femmes'];
    var TYPES_PLAN = ['job', 'job', 'job', 'who', 'who', 'who', 'place', 'place', 'kind', 'kind'];
    var KINDS = ['verset', 'talmud', 'histoire', 'tradition'];
    // Une fiche « histoire » dont le récit s'appuie sur « on raconte », « selon la tradition »… n'est pas posée en « kind » : tradition et histoire s'y mêlent.
    var MIXED = /tradition|on raconte|on lui prête|selon|it is told|attributed to him|according to/i;

    function random(rng) { return (rng || Math.random)(); }

    // Les personnages sur lesquels on interroge dans une série.
    function subjectsOf(section) {
        var all = Metiers.FICHES;
        if (section === 'bible') return all.filter(function (f) { return f.era === 'bible'; });
        if (section === 'talmud') return all.filter(function (f) { return f.era === 'talmud'; });
        if (section === 'later') return all.filter(function (f) { return f.era === 'moyenage' || f.era === 'moderne'; });
        if (section === 'femmes') return all.filter(function (f) { return f.f === true; });
        return all.slice();
    }

    // Deux fiches sont-elles « voisines » : même famille de métiers, ou l'une relève aussi de la famille de l'autre ? Alors l'une ne peut pas être la fausse piste de l'autre.
    function conflict(a, b) {
        if (a.id === b.id || a.cat === b.cat) return true;
        return (a.also || []).indexOf(b.cat) >= 0 || (b.also || []).indexOf(a.cat) >= 0;
    }

    // Peut-on interroger sur le « type de source » de cette fiche, avec une seule bonne réponse ?
    function kindAsked(f) { return KINDS.indexOf(f.type) >= 0 && (f.type !== 'histoire' || !MIXED.test(f.story)); }

    // Les fausses pistes : `n` fiches tirées au hasard parmi celles qui ne sont pas voisines de la bonne, du même genre si possible, avec une étiquette (`labelOf`) qui n'est pas déjà prise.
    // `prefer(f)` (facultatif) : ce qui rend une fiche meilleure (plus éloignée), sans l'exiger.
    function distractors(correct, n, rng, labelOf, prefer) {
        var taken = [labelOf(correct)];
        var pool = Metiers.FICHES.filter(function (f) { return !conflict(correct, f) && labelOf(f); });
        var sameGender = pool.filter(function (f) { return !!f.f === !!correct.f; });
        var tiers = [sameGender, pool];
        var picked = [];
        tiers.forEach(function (tier) {
            var good = prefer ? tier.filter(prefer) : tier;
            [good, tier].forEach(function (list) {
                Quiz.shuffle(list, rng).forEach(function (f) {
                    if (picked.length >= n) return;
                    var label = labelOf(f);
                    if (taken.indexOf(label) >= 0) return;
                    taken.push(label);
                    picked.push(f);
                });
            });
        });
        return picked.length === n ? picked : null;
    }

    // Une question : la bonne réponse et trois fausses pistes, mélangées. `labelOf(f)` : l'étiquette d'une proposition.
    function build(type, f, labelOf, rng, prefer, extra) {
        var bad = distractors(f, Quiz.CHOICES - 1, rng, labelOf, prefer);
        if (!bad) return null;
        var options = Quiz.shuffle([f].concat(bad), rng).map(function (x) { return { id: x.id, label: labelOf(x), he: type === 'who' ? x.he : '' }; });
        var q = { id: f.id + ':' + type, type: type, subject: f, options: options, answer: options.map(function (o) { return o.id; }).indexOf(f.id) };
        Object.keys(extra || {}).forEach(function (k) { q[k] = extra[k]; });
        return q;
    }

    // Une question « kind » : les quatre types de source, dans le désordre.
    function buildKind(f, rng) {
        var options = Quiz.shuffle(KINDS, rng).map(function (k) { return { id: k, label: '' }; });
        return { id: f.id + ':kind', type: 'kind', subject: f, options: options, answer: KINDS.indexOf(f.type) < 0 ? -1 : options.map(function (o) { return o.id; }).indexOf(f.type) };
    }

    // Une question d'un type donné sur une fiche (null si ce n'est pas possible).
    function make(type, f, rng) {
        if (type === 'job') return build('job', f, function (x) { return x.job; }, rng);
        if (type === 'who') return build('who', f, function (x) { return x.fr; }, rng);
        if (type === 'kind') return kindAsked(f) ? buildKind(f, rng) : null;
        if (type === 'source') {
            if (!f.open) return null;
            var own = f.open.file || f.open.id;
            return build('source', f, function (x) { return x.open ? x.src : ''; }, rng, function (x) { return (x.open.file || x.open.id) !== own; });
        }
        if (type === 'when') return build('when', f, function (x) { return x.when; }, rng, function (x) { return x.era !== f.era; });
        return null;
    }

    // Les questions d'une partie : dans l'ordre mélangé du plan, chaque personnage au plus une fois (deux fois si la série est trop courte).
    function pick(section, rng, rounds) {
        var sec = SECTIONS.indexOf(section) >= 0 ? section : 'all';
        var total = rounds || ROUNDS;
        var plan = Quiz.shuffle(TYPES_PLAN.slice(0, TYPES_PLAN.length), rng);
        while (plan.length < total) plan.push(TYPES_PLAN[plan.length % TYPES_PLAN.length]);
        plan = plan.slice(0, total);
        var subjects = subjectsOf(sec);
        var cap = subjects.length >= total ? 1 : 2;
        var used = {};
        var asked = {};
        var out = [];
        plan.forEach(function (type) {
            var candidates = Quiz.shuffle(subjects, rng).filter(function (f) { return (used[f.id] || 0) < cap; });
            for (var i = 0; i < candidates.length; i++) {
                var f = candidates[i];
                var t = type === 'place' ? (f.open ? 'source' : 'when') : type;
                if (asked[f.id + ':' + t]) continue;     // jamais deux fois la même question sur la même fiche
                var q = make(t, f, rng);
                if (!q) continue;
                asked[f.id + ':' + t] = true;
                used[f.id] = (used[f.id] || 0) + 1;
                out.push(q);
                return;
            }
        });
        return out;
    }

    function createGame(options) {
        var o = options || {};
        var section = SECTIONS.indexOf(o.section) >= 0 ? o.section : 'all';
        var questions = o.questions || pick(section, o.rng, o.rounds || ROUNDS);
        return Quiz.createState(questions, { section: section });
    }

    function question(state) { return Quiz.question(state); }
    function answer(state, choice) { return Quiz.answer(state, choice, function (q, right) { return { id: q.id, right: right, type: q.type }; }); }
    function next(state) { return Quiz.next(state); }

    return {
        ROUNDS: ROUNDS, POINTS: Quiz.POINTS, SECTIONS: SECTIONS, KINDS: KINDS,
        subjectsOf: subjectsOf, conflict: conflict, kindAsked: kindAsked, make: make, pick: pick, createGame: createGame, question: question, answer: answer, next: next
    };
}));
