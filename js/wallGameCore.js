// =========================================================================
// === TORAHAXE — « LA MURAILLE » : LES RÈGLES DU JEU D'ADRESSE (pur, sans DOM, testé) ===
// =========================================================================
// Une muraille à bâtir, pierre après pierre, dans l'ordre d'une liste : les fils de Jacob, les générations d'Adam à Noé, les parachiot, les livres du Tanakh,
// les étapes du désert, les Dix Paroles.
// Pour chaque pierre : on choisit son nom parmi trois (sans limite de temps), puis on la lâche pendant qu'elle va et vient. Ce qui dépasse de la pierre du
// dessous est coupé ; bien posée, elle reste entière (et regagne un peu de largeur). Une mauvaise réponse ou une pierre tombée à côté coûte une vie.
// Les largeurs et les positions sont des fractions de la largeur de la zone de jeu (0 à 1).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'), require('./orderGameCore.js'), require('./genealogyCore.js'));
    else root.WallGameCore = factory(root.QuizCore, root.OrderGameCore, root.GenealogyCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz, Order, Genealogy) {
    'use strict';

    var LIVES = 3;
    var POINTS = 100;            // nom trouvé du premier coup
    var BONUS = 50;              // pierre parfaitement posée
    var BASE = 0.6;              // largeur des fondations, et largeur maximale d'une pierre
    var MIN = 0.26;              // en dessous, le nom ne se lirait plus
    var PERFECT = 0.025;         // écart toléré pour « parfaitement posée »
    var MISS = 0.05;             // recouvrement en dessous duquel la pierre tombe
    var LISTS = ['fils', 'generations', 'parachiot', 'tanakh', 'desert', 'decalogue'];
    // Les Dix Paroles : leurs premiers mots ; l'intitulé court, dans la langue de l'application, est posé par l'écran (clés wallgame.d1 à d10).
    var DECALOGUE = ['אנכי', 'לא יהיה לך', 'לא תשא', 'זכור', 'כבד', 'לא תרצח', 'לא תנאף', 'לא תגנב', 'לא תענה', 'לא תחמד'];
    var SAMPLE = 12;             // nombre d'éléments tirés au hasard avec « Tout »

    var MOTHERS = ['lea', 'rachel', 'bilha', 'zilpa'];   // l'ordre des réponses et de la liste finale

    function person(id) { var p = Genealogy.byId(id); return { id: 'm:' + id, key: id, label: p.fr, he: p.he }; }
    function mothers() { return MOTHERS.map(person); }

    // Les vingt générations d'Adam à Abraham : la lignée paternelle de l'arbre généalogique.
    function toAbraham() {
        var out = [];
        for (var p = Genealogy.byId('abraham'); p; p = p.father && Genealogy.byId(p.father)) out.unshift({ id: 'g:' + p.id, label: p.fr, he: p.he });
        return out;
    }

    // Les étapes du désert (Nombres 33), telles que la carte les énumère (js/biblicalMapsCore.js) : `part` 'first' (la première année, 1 à 14),
    // 'last' (les huit dernières, la quarantième année) ou 'all' (les quarante-deux).
    function stages(map, part) {
        var sections = (map && map.sections) || [];
        var chosen = part === 'all' ? sections : sections.slice(part === 'last' ? -1 : 0).slice(0, 1);
        var out = [];
        chosen.forEach(function (s) {
            s.items.forEach(function (x) { var m = /^(\d+)\.\s*(.*)$/.exec(x.t); if (m) out.push({ id: 'd:' + m[1], label: m[2].replace(/^Sur les rives/, 'Rives'), he: x.he }); });   // un nom plus court tient dans une pierre
        });
        return out;
    }

    // La liste à bâtir, tirée de celles de « Le bon ordre ». `data` : { parashot (data/torah/parashot.json), tanakh (data/tanakh/index.json) }.
    // `data.desert` : la carte « desert » de js/biblicalMapsCore.js. `part` : pour les générations, 'noe' ou 'abraham' ; pour le désert, 'first', 'last' ou 'all' ;
    // pour les parachiot, un livre (1 à 5) ou 'all' ; pour le Tanakh, 'nevi', 'ketouvim' ou 'all'. Avec 'all', douze éléments tirés au hasard,
    // rendus dans leur ordre : `sampled` le dit, car « celle qui vient après » n'est alors pas la suivante immédiate.
    function listFor(list, data, part, rng) {
        var d = data || {}, empty = { sedarim: [] };
        var all = Order.categories({ parashot: d.parashot || { parashot: [] }, tanakh: d.tanakh || { books: [] }, michna: empty, talmud: empty });
        var id = list === 'parachiot' ? 'parachiot_livre' : LISTS.indexOf(list) >= 0 ? list : 'fils';
        var category = all.filter(function (c) { return c.id === id; })[0];
        var items = category ? category.items : [], sampled = false;   // le désert n'est pas une liste de « Le bon ordre »
        // Les fils de Jacob à trier par leur mère : ils arrivent dans le désordre, chacun avec sa mère ; `rank` garde l'ordre des naissances.
        if (list === 'fils' && part === 'mother') {
            return { sampled: false, items: Quiz.shuffle(items.map(function (x, i) {
                return { id: x.id, label: x.label, he: x.he, rank: i, mother: person(Genealogy.byId(x.id.slice(2)).mother) };
            }), rng) };
        }
        if (list === 'generations' && part === 'abraham') items = toAbraham();
        if (list === 'desert') items = stages(d.desert, part);
        if (list === 'decalogue') items = DECALOGUE.map(function (he, i) { return { id: 'c:' + (i + 1), label: 'd' + (i + 1), he: he }; });
        if (list === 'parachiot' && part !== 'all') items = category.parts[(part || 1) - 1];
        if (list === 'tanakh') {
            var group = part === 'ketouvim' || part === 'all' ? part : 'nevi';
            if (group !== 'all') {
                var ids = d.tanakh.books.filter(function (b) { return b.group === group; }).map(function (b) { return 't:' + b.id; });
                items = items.filter(function (x) { return ids.indexOf(x.id) >= 0; });
            }
        }
        if (part === 'all' && (list === 'parachiot' || list === 'tanakh' || list === 'desert')) {
            var keep = Quiz.shuffle(items, rng).slice(0, SAMPLE);
            items = items.filter(function (x) { return keep.indexOf(x) >= 0; });
            sampled = true;
        }
        return { sampled: sampled, items: items.map(function (x) { return { id: x.id, label: x.label, he: x.he }; }) };
    }

    // La réponse attendue pour la pierre en cours : son nom, ou celui de sa mère quand on trie par mère.
    function answer(g) { var item = g.items[g.n]; return item.mother ? item.mother.id : item.id; }

    // Les trois noms proposés : la bonne pierre et deux autres, de préférence à venir. Par mère : les quatre mères, toujours dans le même ordre.
    function choices(g) {
        if (g.n >= g.items.length) return [];
        if (g.items[g.n].mother) return g.mothers.slice();
        var others = Quiz.shuffle(g.items.slice(g.n + 1), g.rng).concat(Quiz.shuffle(g.items.slice(0, g.n), g.rng)).slice(0, 2);
        return Quiz.shuffle([g.items[g.n]].concat(others), g.rng);
    }

    // options : { items (dans le bon ordre), rng }.
    function createGame(options) {
        var g = {
            items: options.items, rng: options.rng || Math.random, n: 0, lives: LIVES, score: 0, found: 0, phase: 'pick', over: false, won: false,
            stones: [{ x: (1 - BASE) / 2, w: BASE }], missed: {}, choices: [], mothers: mothers()
        };
        g.choices = choices(g);
        return g;
    }

    function width(g) { return g.stones[g.stones.length - 1].w; }

    // La durée d'un aller-retour : de plus en plus courte.
    function periodMs(g) { return Math.max(1500, 3000 - g.n * 120); }

    // La position (bord gauche) de la pierre qui va et vient, `elapsed` ms après son départ.
    function slideX(g, elapsed) {
        var t = (elapsed % periodMs(g)) / periodMs(g);
        return (t < 0.5 ? t * 2 : 2 - t * 2) * (1 - width(g));
    }

    function loseLife(g, events) {
        g.lives -= 1;
        if (g.lives <= 0) { g.over = true; events.push('over'); }
        return events;
    }

    function choose(g, id) {
        if (g.over || g.phase !== 'pick') return [];
        if (id === answer(g)) { g.phase = 'drop'; return ['good']; }
        g.missed[g.n] = true;
        g.choices = g.choices.filter(function (c) { return c.id !== id; });
        return loseLife(g, ['wrong']);
    }

    function drop(g, x) {
        if (g.over || g.phase !== 'drop') return [];
        var top = g.stones[g.stones.length - 1];
        var low = Math.max(x, top.x), high = Math.min(x + top.w, top.x + top.w);
        if (high - low < MISS) return loseLife(g, ['fall']);
        var perfect = Math.abs(x - top.x) <= PERFECT;
        var w = perfect ? Math.min(BASE, top.w + 0.02) : Math.max(MIN, high - low);
        var centre = perfect ? top.x + top.w / 2 : (low + high) / 2;
        g.stones.push({ x: Math.min(1 - w, Math.max(0, centre - w / 2)), w: w, item: g.items[g.n] });
        var first = !g.missed[g.n];
        g.score += (first ? POINTS : 0) + (perfect ? BONUS : 0);
        if (first) g.found += 1;
        g.n += 1;
        g.phase = 'pick';
        g.choices = choices(g);
        var events = [perfect ? 'perfect' : 'placed'];
        if (g.n === g.items.length) { g.over = true; g.won = true; events.push('won'); }
        return events;
    }

    // Trié par mère : [{ mother, rows }], les fils de chacune dans l'ordre des naissances.
    function byMother(g) {
        var rows = recap(g);
        return g.mothers.map(function (mother) {
            return { mother: mother, rows: rows.filter(function (r) { return r.item.mother.id === mother.id; }).sort(function (a, b) { return a.item.rank - b.item.rank; }) };
        });
    }

    // La liste dans l'ordre, pour la fin de partie : 'right' (du premier coup), 'wrong' (après une erreur, ou pierre en cours ratée), 'unseen' (pas atteinte).
    function recap(g) {
        return g.items.map(function (item, i) {
            return { item: item, state: g.missed[i] ? 'wrong' : i < g.n ? 'right' : 'unseen' };
        });
    }

    return {
        LIVES: LIVES, POINTS: POINTS, BONUS: BONUS, BASE: BASE, MIN: MIN, LISTS: LISTS, SAMPLE: SAMPLE,
        listFor: listFor, createGame: createGame, width: width, periodMs: periodMs, slideX: slideX, answer: answer, choose: choose, drop: drop, recap: recap, byMother: byMother
    };
}));
