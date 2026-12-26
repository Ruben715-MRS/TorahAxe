// =========================================================================
// === TORAHAXE — « SERPENT DES LETTRES » : LES RÈGLES DU JEU (sans DOM) ===
// =========================================================================
// Un serpent ramasse des lettres hébraïques sur une grille. Deux jeux : « alef-beth » (les 22 lettres dans l'ordre) et « mots » (les lettres d'un mot,
// dans l'ordre de lecture, pour WORDS_PER_GAME mots). La bonne lettre fait grandir le serpent ; une mauvaise lettre, un mur ou sa propre queue coûtent
// une des LIVES vies. En « tranquille », les bords se traversent et le serpent va lentement ; en « rapide », les murs arrêtent et il va plus vite.
//
// Les mots sont des mots de tous les jours : aucun Nom divin, ni « chalom » ou « émet » (rattachés à Dieu), puisque les lettres disparaissent au passage.
// À relire par une personne compétente : la vocalisation et la traduction des mots.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SnakeGameCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var COLS = 9;
    var ROWS = 12;
    var LIVES = 3;
    var WORDS_PER_GAME = 5;
    var POINTS = 100;                 // par lettre ramassée
    var DECOYS = 3;                   // les autres lettres posées à côté de la bonne
    var MODES = ['abc', 'words'];
    var SPEEDS = { calm: { ms: 420, wrap: true }, fast: { ms: 240, wrap: false } };
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

    var ALPHABET = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת'];
    var NAMES = ['Alef', 'Beth', 'Guimel', 'Daleth', 'Hé', 'Vav', 'Zayin', '’Heth', 'Teth', 'Youd', 'Kaf', 'Lamed', 'Mem', 'Noun', 'Samekh', 'Ayin', 'Pé', 'Tsadi', 'Kouf', 'Rech', 'Chin', 'Tav'];
    var NAMES_EN = ['Aleph', 'Bet', 'Gimel', 'Dalet', 'He', 'Vav', 'Zayin', 'Chet', 'Tet', 'Yud', 'Kaf', 'Lamed', 'Mem', 'Nun', 'Samech', 'Ayin', 'Pe', 'Tsadi', 'Qof', 'Resh', 'Shin', 'Tav'];

    // [mot vocalisé, français, anglais]
    var WORDS = [
        ['אַבָּא', 'papa', 'dad'], ['אִמָּא', 'maman', 'mum'], ['יֶלֶד', 'un enfant', 'a child'], ['בַּיִת', 'une maison', 'a house'],
        ['לֶחֶם', 'du pain', 'bread'], ['מַיִם', 'de l’eau', 'water'], ['חָלָב', 'du lait', 'milk'], ['דְּבַשׁ', 'du miel', 'honey'],
        ['תַּפּוּחַ', 'une pomme', 'an apple'], ['כֶּלֶב', 'un chien', 'a dog'], ['דָּג', 'un poisson', 'a fish'], ['אַרְיֵה', 'un lion', 'a lion'],
        ['גָּמָל', 'un chameau', 'a camel'], ['פֶּרַח', 'une fleur', 'a flower'], ['עֵץ', 'un arbre', 'a tree'], ['יָד', 'une main', 'a hand'],
        ['לֵב', 'un cœur', 'a heart'], ['סֵפֶר', 'un livre', 'a book']
    ];

    function letters(word) { return word.replace(/[\u0591-\u05C7]/g, '').split(''); }

    function shuffle(list, rng) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(rng() * (i + 1)), tmp = a[i];
            a[i] = a[j]; a[j] = tmp;
        }
        return a;
    }

    // La lettre attendue (null quand la partie est gagnée).
    function target(g) {
        if (g.mode === 'abc') return ALPHABET[g.index] || null;
        var w = g.words[g.word];
        return w ? letters(w[0])[g.letter] : null;
    }

    function total(g) {
        if (g.mode === 'abc') return ALPHABET.length;
        return g.words.reduce(function (n, w) { return n + letters(w[0]).length; }, 0);
    }

    // Le serpent repart du bas, au milieu, vers le haut.
    function home(g) {
        var x = Math.floor(COLS / 2);
        g.snake = [[x, ROWS - 3], [x, ROWS - 2], [x, ROWS - 1]];
        g.dir = 'up';
        g.queue = [];
    }

    // Pose la bonne lettre et les leurres sur des cases libres, loin de la tête (au moins 3 cases) pour laisser le temps de réagir.
    function scatter(g) {
        var want = target(g);
        g.items = [];
        if (!want) return;
        var busy = {};
        g.snake.forEach(function (c) { busy[c[0] + ',' + c[1]] = true; });
        var head = g.snake[0], free = [];
        for (var x = 0; x < COLS; x++) {
            for (var y = 0; y < ROWS; y++) {
                if (!busy[x + ',' + y] && Math.abs(x - head[0]) + Math.abs(y - head[1]) >= 3) free.push([x, y]);
            }
        }
        var others = shuffle(ALPHABET.filter(function (l) { return l !== want; }), g.rng).slice(0, DECOYS);
        var cells = shuffle(free, g.rng);
        [want].concat(others).slice(0, cells.length).forEach(function (l, i) { g.items.push({ x: cells[i][0], y: cells[i][1], letter: l }); });
    }

    function createGame(options) {
        var o = options || {};
        var rng = o.rng || Math.random;
        var g = {
            mode: MODES.indexOf(o.mode) >= 0 ? o.mode : 'abc',
            speed: SPEEDS[o.speed] ? o.speed : 'calm',
            rng: rng, lives: LIVES, score: 0, found: 0, index: 0, word: 0, letter: 0, over: false, won: false,
            words: [], snake: [], items: [], dir: 'up', queue: []
        };
        if (g.mode === 'words') g.words = shuffle(WORDS, rng).slice(0, WORDS_PER_GAME);
        home(g);
        scatter(g);
        return g;
    }

    var OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

    // Les virages sont mis en file (deux au plus) : un « haut puis gauche » rapide n'est pas perdu, et le demi-tour sur place est refusé.
    function turn(g, dir) {
        if (!DIRS[dir] || g.over) return false;
        var last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
        if (dir === last || dir === OPPOSITE[last] || g.queue.length >= 2) return false;
        g.queue.push(dir);
        return true;
    }

    function lose(g, reason, events) {
        g.lives -= 1;
        events.push(reason);
        if (g.lives <= 0) { g.over = true; events.push('over'); return; }
        home(g);
        scatter(g);
    }

    // Avance d'une case. Renvoie la liste des événements : 'good', 'word' (mot terminé), 'bad', 'crash', 'won', 'over'.
    function step(g) {
        var events = [];
        if (g.over) return events;
        if (g.queue.length) g.dir = g.queue.shift();
        var d = DIRS[g.dir], x = g.snake[0][0] + d[0], y = g.snake[0][1] + d[1];
        if (SPEEDS[g.speed].wrap) { x = (x + COLS) % COLS; y = (y + ROWS) % ROWS; }
        else if (x < 0 || y < 0 || x >= COLS || y >= ROWS) { lose(g, 'crash', events); return events; }
        var at = -1;
        g.items.forEach(function (it, i) { if (it.x === x && it.y === y) at = i; });
        var want = target(g);
        var grows = at >= 0 && g.items[at].letter === want;
        // Sans grandir, la dernière case se libère : la tête peut la prendre.
        var body = grows ? g.snake : g.snake.slice(0, -1);
        if (body.some(function (c) { return c[0] === x && c[1] === y; })) { lose(g, 'crash', events); return events; }
        if (at >= 0 && !grows) {
            var wrong = g.items.splice(at, 1)[0].letter;
            g.lastWrong = wrong;
            g.lives -= 1;
            events.push('bad');
            if (g.lives <= 0) { g.over = true; events.push('over'); return events; }
        }
        g.snake.unshift([x, y]);
        if (!grows) { g.snake.pop(); return events; }
        g.score += POINTS;
        g.found += 1;
        events.push('good');
        if (g.mode === 'abc') g.index += 1;
        else {
            g.letter += 1;
            if (g.letter >= letters(g.words[g.word][0]).length) { g.word += 1; g.letter = 0; events.push('word'); }
        }
        if (!target(g)) { g.over = true; g.won = true; g.items = []; events.push('won'); return events; }
        scatter(g);
        return events;
    }

    return {
        COLS: COLS, ROWS: ROWS, LIVES: LIVES, WORDS_PER_GAME: WORDS_PER_GAME, POINTS: POINTS, MODES: MODES, SPEEDS: SPEEDS,
        ALPHABET: ALPHABET, NAMES: NAMES, NAMES_EN: NAMES_EN, WORDS: WORDS,
        letters: letters, createGame: createGame, target: target, total: total, turn: turn, step: step
    };
}));
