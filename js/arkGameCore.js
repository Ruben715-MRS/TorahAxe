// =========================================================================
// === TORAHAXE — « L'ARCHE DE NOA'H » : LES ANIMAUX ET LES RÈGLES (pur, sans DOM, testé) ===
// =========================================================================
// Genèse 7, 2-3 : des animaux purs, sept couples ; des animaux impurs, deux couples ; des oiseaux du ciel, sept (Rachi : les oiseaux purs). Les signes des
// bêtes : sabots fendus ET rumination (Lévitique 11, 3). Pour les oiseaux, la Torah donne la liste des interdits (Lévitique 11, 13-19) ; on mange ceux que la
// tradition permet ; ce qui rampe est interdit (Lévitique 11, 41-42). Pas de poissons : ils ne sont pas montés dans l'arche.
// À RELIRE PAR UN RAV.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'));
    else root.ArkGameCore = factory(root.QuizCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz) {
    'use strict';

    var ROUNDS = 12;
    var LIVES = 3;
    var POINTS = 100;
    var LEVELS = ['easy', 'hard'];   // easy : les signes sont montrés ; hard : l'enfant les connaît, trois vies

    // `sign` : la clé de la phrase qui donne la raison (arkgame.sign_<clé> dans ui/).
    var ANIMALS = [
        ['cow', true, 'both'], ['sheep', true, 'both'], ['goat', true, 'both'], ['giraffe', true, 'both'], ['deer', true, 'both'],
        ['dove', true, 'bird_ok'], ['hen', true, 'bird_ok'],
        ['camel', false, 'cud'], ['rabbit', false, 'nohoof'], ['pig', false, 'hoof'],
        ['horse', false, 'none'], ['donkey', false, 'none'], ['lion', false, 'none'], ['bear', false, 'none'], ['elephant', false, 'none'], ['dog', false, 'none'],
        ['eagle', false, 'bird_no'], ['raven', false, 'bird_no'],
        ['bull', true, 'both'], ['ram', true, 'both'], ['ibex', true, 'both'], ['gazelle', true, 'both'], ['roe', true, 'both'],
        ['fallow', true, 'both'], ['moose', true, 'both'], ['reindeer', true, 'both'], ['buffalo', true, 'both'], ['bison', true, 'both'],
        ['yak', true, 'both'], ['zebu', true, 'both'], ['oryx', true, 'both'], ['mouflon', true, 'both'], ['chamois', true, 'both'],
        ['gnu', true, 'both'], ['impala', true, 'both'], ['kudu', true, 'both'], ['okapi', true, 'both'], ['rooster', true, 'bird_ok'],
        ['goose', true, 'bird_ok'], ['duck', true, 'bird_ok'], ['quail', true, 'bird_ok'], ['pigeon', true, 'bird_ok'], ['turtledove', true, 'bird_ok'],
        ['sparrow', true, 'bird_ok'], ['partridge', true, 'bird_ok'], ['dromedary', false, 'cud'], ['llama', false, 'cud'], ['alpaca', false, 'cud'],
        ['hare', false, 'cud'], ['hyrax', false, 'cud'], ['boar', false, 'hoof'], ['warthog', false, 'hoof'], ['hippo', false, 'none'],
        ['zebra', false, 'none'], ['rhino', false, 'none'], ['tiger', false, 'none'], ['leopard', false, 'none'], ['cheetah', false, 'none'],
        ['lynx', false, 'none'], ['cat', false, 'none'], ['wolf', false, 'none'], ['fox', false, 'none'], ['jackal', false, 'none'],
        ['hyena', false, 'none'], ['panda', false, 'none'], ['monkey', false, 'none'], ['gorilla', false, 'none'], ['kangaroo', false, 'none'],
        ['koala', false, 'none'], ['squirrel', false, 'none'], ['mouse', false, 'none'], ['hedgehog', false, 'none'], ['porcupine', false, 'none'],
        ['beaver', false, 'none'], ['otter', false, 'none'], ['badger', false, 'none'], ['raccoon', false, 'none'], ['sloth', false, 'none'],
        ['anteater', false, 'none'], ['vulture', false, 'bird_no'], ['owl', false, 'bird_no'], ['falcon', false, 'bird_no'], ['kite', false, 'bird_no'],
        ['stork', false, 'bird_no'], ['heron', false, 'bird_no'], ['hoopoe', false, 'bird_no'], ['ostrich', false, 'bird_no'], ['pelican', false, 'bird_no'],
        ['bat', false, 'bird_no'], ['parrot', false, 'bird_other'], ['penguin', false, 'bird_other'], ['swan', false, 'bird_other'], ['flamingo', false, 'bird_other'],
        ['snake', false, 'crawl'], ['lizard', false, 'crawl'], ['crocodile', false, 'crawl'], ['turtle', false, 'crawl'], ['frog', false, 'crawl'],
        ['chameleon', false, 'crawl'], ['scorpion', false, 'crawl'], ['snail', false, 'crawl']
    ].map(function (a) { return { id: a[0], pure: a[1], sign: a[2] }; });

    var byId = function (id) { return ANIMALS.filter(function (a) { return a.id === id; })[0]; };

    // Une partie : autant d'animaux purs que d'impurs, mêlés.
    function animals(rng, rounds) {
        var half = Math.floor(rounds / 2);
        var pick = function (pure, n) { return Quiz.shuffle(ANIMALS.filter(function (a) { return a.pure === pure; }), rng).slice(0, n); };
        return Quiz.shuffle(pick(true, half).concat(pick(false, rounds - half)), rng).map(function (a) { return a.id; });
    }

    function createGame(options) {
        var o = options || {};
        var queue = animals(o.rng, o.rounds || ROUNDS);
        var level = LEVELS.indexOf(o.level) >= 0 ? o.level : 'easy';
        return { level: level, lives: level === 'hard' ? LIVES : 0, queue: queue, total: queue.length, aboard: [], missed: {}, results: [], score: 0, found: 0, over: false };
    }

    function current(g) { return g.over ? null : byId(g.queue[0]); }

    // L'enfant choisit la porte. Juste : l'animal monte. Faux : il revient à la fin de la file.
    function answer(g, pure) {
        var a = current(g);
        if (!a) return [];
        var right = a.pure === !!pure;
        g.queue.shift();
        if (right) {
            g.aboard.push(a.id);
            if (!g.missed[a.id]) { g.score += POINTS; g.found += 1; g.results.push({ id: a.id, right: true }); }
        } else {
            if (!g.missed[a.id]) g.results.push({ id: a.id, right: false });
            g.missed[a.id] = true;
            g.queue.push(a.id);
            if (g.level === 'hard') g.lives -= 1;
        }
        g.over = !g.queue.length || (g.level === 'hard' && g.lives <= 0);
        return [right ? 'right' : 'wrong'].concat(g.over ? ['over'] : []);
    }

    return { ROUNDS: ROUNDS, LIVES: LIVES, LEVELS: LEVELS, ANIMALS: ANIMALS, animal: byId, createGame: createGame, current: current, answer: answer };
}));
