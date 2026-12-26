// =========================================================================
// === TORAHAXE — « LES PANIERS » : LES RÈGLES DU JEU DE TRI DES BÉNÉDICTIONS (sans DOM) ===
// =========================================================================
// Un aliment descend : on le range dans le panier de sa bénédiction. Deux niveaux : « petit » (trois paniers : Haets, Haadama, Chéhakol ; rien ne descend,
// pas de vies) et « tout » (les six paniers, trois vies, et la descente accélère avec les réussites). Un aliment mal rangé ou arrivé en bas n'est pas perdu :
// il revient un peu plus tard, jusqu'à ce qu'il soit à sa place. Cent points par aliment rangé du premier coup.
//
// Les aliments sont ceux de « Quelle bénédiction ? » (js/blessGameCore.js, liste ASKED : des cas sans discussion, vérifiés contre le guide par ses tests) :
// aucun contenu halakhique n'est ajouté ici.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'), require('./blessGameCore.js'));
    else root.BasketGameCore = factory(root.QuizCore, root.BlessGameCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz, Bless) {
    'use strict';

    var ROUNDS = 15;
    var LIVES = 3;
    var POINTS = 100;
    var LEVELS = {
        easy: { baskets: ['haets', 'haadama', 'chehakol'], falls: false, lives: false },
        all: { baskets: Bless.ORDER, falls: true, lives: true }
    };
    var SLOWEST = 9000, FASTEST = 4000, FASTER_BY = 350;   // la durée de la descente, en millisecondes

    // Autant d'aliments de chaque panier (à un près), sans doublon, mêlés.
    function pick(baskets, rng, rounds) {
        var lists = Quiz.shuffle(baskets, rng).map(function (b) { return Quiz.shuffle(Bless.foodsOf(b), rng); });
        var out = [];
        for (var i = 0; out.length < rounds && lists.some(function (l) { return l.length; }); i++) {
            var list = lists[i % lists.length];
            if (list.length) out.push(list.shift());
        }
        return Quiz.shuffle(out, rng);
    }

    // Trois paniers au choix du joueur ; 'random' : trois tirés au hasard ; rien de valable : ceux des débutants. Toujours dans l'ordre du guide.
    function threeBaskets(chosen, rng) {
        var list = chosen === 'random' ? Quiz.shuffle(Bless.ORDER, rng).slice(0, 3) : Bless.ORDER.filter(function (b) { return Array.isArray(chosen) && chosen.indexOf(b) >= 0; });
        if (list.length !== 3) list = LEVELS.easy.baskets;
        return Bless.ORDER.filter(function (b) { return list.indexOf(b) >= 0; });
    }

    function createGame(options) {
        var o = options || {};
        var level = LEVELS[o.level] ? o.level : 'easy';
        var rng = o.rng || Math.random;
        var baskets = level === 'easy' ? threeBaskets(o.baskets, rng) : LEVELS.all.baskets;
        var queue = pick(baskets, rng, o.rounds || ROUNDS);
        return {
            level: level, baskets: baskets, queue: queue, total: queue.length, placed: 0, found: 0, score: 0, lives: LEVELS[level].lives ? LIVES : null,
            missed: {}, seen: [], over: false, won: false
        };
    }

    function current(g) { return g.over ? null : g.queue[0] || null; }

    function fallMs(g) { return LEVELS[g.level].falls ? Math.max(FASTEST, SLOWEST - g.placed * FASTER_BY) : 0; }

    // `basket` : la bénédiction choisie, ou null (l'aliment est arrivé en bas). Renvoie les événements : 'good' | 'bad', puis 'won' ou 'over'.
    function drop(g, basket) {
        var food = current(g);
        if (!food) return [];
        var events = [];
        g.queue.shift();
        // Le récapitulatif : chaque aliment apparu, une fois, avec le résultat de sa première apparition.
        if (!g.seen.some(function (s) { return s.food.id === food.id; })) g.seen.push({ food: food, right: basket === food.b });
        if (basket === food.b) {
            g.placed += 1;
            var first = !g.missed[food.id];
            if (first) { g.found += 1; g.score += POINTS; }
            events.push('good');
            if (!g.queue.length) { g.over = true; g.won = true; events.push('won'); }
            return events;
        }
        g.missed[food.id] = true;
        // Il revient après deux autres, le temps d'oublier la place du doigt mais pas la règle.
        g.queue.splice(Math.min(2, g.queue.length), 0, food);
        events.push('bad');
        if (g.lives !== null) {
            g.lives -= 1;
            if (g.lives <= 0) { g.over = true; events.push('over'); }
        }
        return events;
    }

    return { ROUNDS: ROUNDS, LIVES: LIVES, POINTS: POINTS, LEVELS: LEVELS, pick: pick, createGame: createGame, threeBaskets: threeBaskets, current: current, fallMs: fallMs, drop: drop };
}));
