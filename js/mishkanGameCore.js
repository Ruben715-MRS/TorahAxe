// =========================================================================
// === TORAHAXE — « BÂTIS LE MICHKAN » : LES ÉTAPES, LES PLACES ET LES RÈGLES (pur, sans DOM, testé) ===
// =========================================================================
// Jeu en 3D (onglet « Jouer »). L'enfant dresse le Michkan dans l'ordre où Moché le fait (Exode 40:17-33) : il choisit ce qui
// vient ensuite, puis, pour les ustensiles, l'endroit où il va. À la fin, la nuée couvre la Tente (40:34) et l'on visite.
//
// Repère, en coudées : x vers l'est, z vers le sud, y vers le haut ; l'origine est l'angle nord-ouest de la cour (comme PLAN de js/mishkanCore.js). Les places suivent Rachi :
//  - la table au nord et la ménorah au sud, à 2 coudées et demie des parois ; l'autel d'or au milieu, tiré un peu vers l'est ; tous dans la moitié intérieure du Saint
//    (Rachi sur Exode 26:35 ; Yoma 33b) ;
//  - l'arche en travers, du nord au sud, ses barres d'est en ouest ; les autres ustensiles dans la longueur, d'est en ouest (Mena'hot 98a ; pour la ménorah, 98b rapporte aussi
//    l'avis du nord au sud) ;
//  - l'autel de cuivre à dix coudées de la Tente (Baraïta de Melekhet haMichkan 5) ;
//  - la cuve entre la Tente et l'autel, tirée vers le sud pour ne pas s'interposer (Rachi sur Exode 30:18 ; Zevahim 59a) ;
//  - les branches de la ménorah montent droit, en diagonale (Rachi sur Exode 25:32) ; d'autres les disent arrondies.
// À RELIRE PAR UN RAV : tous les textes et toutes les places de ce fichier.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./mishkanCore.js'));
    else root.MishkanGameCore = factory(root.MishkanCore);
}(typeof self !== 'undefined' ? self : this, function (D) {
    'use strict';

    // Les emplacements au sol : le milieu (x, z) et l'emprise (w d'est en ouest, d du nord au sud).
    var PLACES = {
        ark: { x: 25, z: 25, w: 1.5, d: 2.5 },
        table: { x: 34, z: 23, w: 2, d: 1 },
        menorah: { x: 34, z: 27.5, w: 1.8, d: 0.6 },
        goldAltar: { x: 37, z: 25, w: 1, d: 1 },
        altar: { x: 62.5, z: 25, w: 5, d: 5 },
        ramp: { x: 62.5, z: 34.5, w: 3.6, d: 14 },
        laver: { x: 55.3, z: 32, w: 2.6, d: 2.6 }
    };

    // Les étapes, dans l'ordre d'Exode 40. `spots` : les endroits proposés, le premier est le bon. `hint` : l'aide après une erreur de choix ; `where` : après une erreur de place.
    var STEPS = [
        { id: 'sockets', he: 'אֲדָנִים', name: 'Les socles d’argent', ref: 'Exode 40:18 ; 26:19-25', hint: 'On commence par ce qui touche le sol et porte tout le reste.',
            short: 'Ils portent tout le Michkan.', text: 'Deux socles d’argent sous chaque planche : 96 socles en tout. C’est la fondation du Michkan.' },
        { id: 'planks', he: 'קְרָשִׁים', name: 'Les planches dorées', ref: 'Exode 40:18 ; 26:15-25', hint: 'Les socles attendent les murs.',
            short: 'Ce sont les murs, couverts d’or.', text: '48 planches d’acacia couvertes d’or : 20 au sud, 20 au nord et 8 à l’ouest. Elles sont hautes de 10 coudées, environ 5 mètres !' },
        { id: 'bars', he: 'בְּרִיחִים', name: 'Les barres', ref: 'Exode 40:18 ; 26:26-29', hint: 'Il faut quelque chose pour tenir les planches ensemble.',
            short: 'Elles tiennent les planches ensemble.', text: 'Cinq barres de chaque côté tiennent les planches. Celle du milieu traverse tout le mur, d’un bout à l’autre.' },
        { id: 'pillars', he: 'עַמּוּדִים', name: 'Les piliers', ref: 'Exode 40:18 ; 26:32, 37', hint: 'Avant la tente, on dresse ce qui portera les rideaux.',
            short: 'Ils porteront les rideaux.', text: 'Quatre piliers au fond pour la parokhet, et cinq à l’entrée pour le rideau de la porte.' },
        { id: 'tent', he: 'אֹהֶל', name: 'La tente et ses couvertures', ref: 'Exode 40:19 ; 26:1-14', hint: 'Les murs sont prêts : il manque le toit.',
            short: 'C’est le toit, en plusieurs couches.', text: 'D’abord les tentures de lin, bleues, pourpres et écarlates. Puis celles en poil de chèvre, et par-dessus les peaux.' },
        { id: 'ark', he: 'אֲרוֹן הָעֵדוּת', name: 'L’arche', ref: 'Exode 40:20-21 ; 25:10-22', hint: 'Le premier objet qui entre est le plus saint.', ask: 'Où va l’arche ?', where: 'L’arche va tout au fond, dans le Saint des saints, à l’ouest.',
            short: 'Moché y place les Tables.', text: 'Moché y place les Tables, met les barres, puis pose le couvercle d’or avec ses deux kerouvim.',
            spots: [{ id: 'ark', label: 'Au fond' }, { id: 'arkDoor', label: 'À l’entrée', x: 45, z: 25 }] },
        { id: 'parokhet', he: 'פָּרֹכֶת', name: 'La parokhet', ref: 'Exode 40:21 ; 26:31-33', hint: 'L’arche doit maintenant être cachée.',
            short: 'Ce rideau cache l’arche.', text: 'Ce rideau sépare le Saint du Saint des saints. Derrière lui, on ne voit plus l’arche.' },
        { id: 'table', he: 'שֻׁלְחָן', name: 'La table des pains', ref: 'Exode 40:22-23 ; 25:23-30', hint: 'Vient l’ustensile qui porte douze pains.', ask: 'De quel côté va la table ?', where: 'La table va au nord. Quand on entre, le nord est à droite.',
            short: 'Elle porte douze pains, un par tribu.', text: 'Elle est au nord. Elle porte douze pains, un par tribu, en deux rangées de six. On les change chaque Chabbat.',
            spots: [{ id: 'table', label: 'Nord' }, { id: 'tableS', label: 'Sud', x: 34, z: 27.5 }] },
        { id: 'menorah', he: 'מְנוֹרָה', name: 'La ménorah', ref: 'Exode 40:24-25 ; 25:31-40', hint: 'En face de la table, il faut de la lumière.', ask: 'Où va la ménorah ?', where: 'La ménorah va au sud, en face de la table.',
            short: 'Sept lampes, dans un seul bloc d’or.', text: 'Elle est au sud, en face de la table. Elle est faite d’un seul bloc d’or, avec sept lampes. Moché les allume !',
            spots: [{ id: 'menorah', label: 'Sud' }, { id: 'menorahC', label: 'Au milieu', x: 43, z: 25 }, { id: 'menorahN', label: 'Nord', x: 41, z: 22.5 }] },
        { id: 'goldAltar', he: 'מִזְבַּח הַזָּהָב', name: 'L’autel d’or', ref: 'Exode 40:26-27 ; 30:1-8', hint: 'Il reste un ustensile d’or, pour l’encens.', ask: 'Où va l’autel d’or ?', where: 'L’autel d’or va au milieu, devant la parokhet.',
            short: 'On y brûle l’encens, matin et soir.', text: 'Il est au milieu, devant la parokhet. On y brûle l’encens, la ketoret, chaque matin et chaque soir.',
            spots: [{ id: 'goldAltar', label: 'Au milieu' }, { id: 'goldAltarN', label: 'Au nord', x: 45, z: 22 }, { id: 'goldAltarS', label: 'Au sud', x: 45, z: 28 }] },
        { id: 'massakh', he: 'מָסַךְ הַפֶּתַח', name: 'Le rideau de l’entrée', ref: 'Exode 40:28 ; 26:36-37', hint: 'L’intérieur est fini : on ferme la porte.',
            short: 'Ce rideau ferme l’entrée, à l’est.', text: 'Un rideau brodé ferme l’entrée, à l’est, du côté où le soleil se lève.' },
        { id: 'altar', he: 'מִזְבַּח הָעֹלָה', name: 'L’autel de cuivre', ref: 'Exode 40:29 ; 27:1-8', hint: 'Dehors, devant l’entrée, brûle un feu.', ask: 'Où va le grand autel ?', where: 'Le grand autel va devant l’entrée du Michkan, dans la cour.',
            short: 'Les cohanim y montent par une rampe.', text: 'Il est dans la cour, devant l’entrée. On y monte par une rampe, au sud, car la Torah interdit les marches.',
            spots: [{ id: 'altar', label: 'Devant l’entrée' }, { id: 'altarN', label: 'Sur le côté', x: 40, z: 10 }] },
        { id: 'laver', he: 'כִּיּוֹר', name: 'La cuve', ref: 'Exode 40:30-32 ; 30:17-21', hint: 'Avant de servir, les cohanim se lavent les mains et les pieds.', ask: 'Où va la cuve ?', where: 'La cuve va entre la Tente et l’autel, un peu vers le sud.',
            short: 'Les cohanim s’y lavent les mains et les pieds.', text: 'Elle est entre la Tente et l’autel. Les cohanim s’y lavent les mains et les pieds avant de servir.',
            spots: [{ id: 'laver', label: 'Entre la Tente et l’autel' }, { id: 'laverE', label: 'Près de la porte', x: 88, z: 25 }] },
        { id: 'court', he: 'חָצֵר', name: 'La cour et sa porte', ref: 'Exode 40:33 ; 27:9-19', hint: 'Il ne reste qu’à entourer le tout.',
            short: 'Des toiles de lin blanc entourent le tout.', text: 'Des toiles de lin blanc autour de 100 coudées sur 50, et un rideau de couleurs pour la porte. Moché a fini l’ouvrage !' }
    ];
    var END = { he: 'וַיְכַס הֶעָנָן אֶת אֹהֶל מוֹעֵד וּכְבוֹד ה׳ מָלֵא אֶת הַמִּשְׁכָּן', ref: 'Exode 40:34', text: 'Alors la nuée enveloppa la Tente d’assignation et la majesté du Seigneur remplit le Tabernacle.' };   // Bible du Rabbinat (data/tanakh/exode.json)

    // Pendant la visite : ce qu'on lit en s'approchant. `r` : à quelle distance du milieu. Les ustensiles reprennent le texte de leur étape.
    var VISIT = [
        { id: 'court', x: 97, z: 25, r: 9 }, { id: 'altar', x: 62.5, z: 25, r: 8 }, { id: 'ramp', x: 62.5, z: 43, r: 4 }, { id: 'laver', x: 55.3, z: 32, r: 5 }, { id: 'table', x: 34, z: 23, r: 3.6 },
        { id: 'menorah', x: 34, z: 27.5, r: 3.6 }, { id: 'goldAltar', x: 37, z: 25, r: 2.6 }, { id: 'massakh', x: 51, z: 25, r: 4.5 }
    ];
    // La rampe (Exode 20:23, avec Rachi : une pente, et le respect dû aux pierres de l'autel ; Lévitique 6:6 : le feu ne s'éteint pas).
    var RAMP = { he: 'כֶּבֶשׁ', name: 'La rampe', ref: 'Exode 20:23 ; Lévitique 6:6', text: 'Les cohanim montent par ici pour servir. La Torah interdit les marches, par respect. En haut, le feu brûle sans jamais s’éteindre.' };
    var NOTES = {
        holy: 'Te voici dans le Saint. Seuls les cohanim y entraient pour servir.',
        parokhet: 'Derrière la parokhet, c’est le Saint des saints. Seul le cohen gadol y entrait, le jour de Yom Kippour.',
        // Lévitique 16:4 (les habits de lin ; Rachi : pas d'or à l'intérieur), 16:17 (personne d'autre dans la Tente).
        inner: 'Tu portes les habits de lin blanc, sans or. Personne d’autre n’est dans la Tente. Devant toi, l’arche et ses deux keroubim.',
        // Lévitique 16:12-13 ; Michna Yoma 4:4 (une pelle d'or ce jour-là) et 5:1 (entre les deux barres, la maison se remplit de fumée).
        incense: 'Tu as posé la pelle de braises entre les deux barres, puis l’encens dessus. Sa fumée remplit tout.',
        // Rachi sur Nombres 2:2 : à deux mille coudées, pour pouvoir venir le Chabbat.
        sky: 'Touche un campement pour t’y rendre. En vrai, les tribus étaient plus loin : à deux mille coudées, environ un kilomètre, pour pouvoir venir le Chabbat.',
        // Baba Batra 60a, sur Nombres 24:5.
        // Nombres 32:1.
        flock: 'Cette tribu a de grands troupeaux.',
        // Nombres 3:38.
        moise: 'Moché, Aharon et ses fils campent à l’est, devant l’entrée. Ils gardent le sanctuaire.',
        tents: 'Regarde les tentes : aucune porte n’est en face d’une autre. Chaque famille est tranquille chez elle.'
    };

    function step(id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return STEPS[i]; return null; }
    function spot(s) { return s.x === undefined ? { id: s.id, label: s.label, x: PLACES[s.id].x, z: PLACES[s.id].z } : s; }

    function shuffle(list, rng) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
        return a;
    }

    // --- La partie. `phase` : 'choose' (que place-t-on ?), 'place' (à quel endroit ?), 'show' (c'est posé, on lit), 'done'.
    function createGame(options) {
        var g = { rng: (options && options.rng) || Math.random, i: 0, phase: 'choose', clean: true, results: [], choices: [], spots: [] };
        deal(g);
        return g;
    }
    function current(g) { return STEPS[g.i] || null; }

    // Trois cartes : la bonne, et deux étapes à venir (à la fin, quand il n'en reste plus assez, on complète avec des étapes déjà faites).
    function deal(g) {
        var later = shuffle(STEPS.slice(g.i + 1, g.i + 7), g.rng).slice(0, 2);
        if (later.length < 2) later = later.concat(shuffle(STEPS.slice(0, g.i), g.rng).slice(0, 2 - later.length));
        g.choices = shuffle([STEPS[g.i]].concat(later), g.rng).map(function (s) { return s.id; });
    }

    // Renvoie 'wrong', 'place' (il reste à trouver l'endroit), 'built', ou '' si ce n'est pas le moment.
    function choose(g, id) {
        if (g.phase !== 'choose' || g.choices.indexOf(id) < 0) return '';
        var s = current(g);
        if (id !== s.id) { g.clean = false; g.choices = g.choices.filter(function (c) { return c !== id; }); return 'wrong'; }
        if (s.spots) { g.phase = 'place'; g.spots = shuffle(s.spots.map(spot), g.rng); return 'place'; }
        return built(g);
    }
    function place(g, spotId) {
        if (g.phase !== 'place' || !g.spots.some(function (s) { return s.id === spotId; })) return '';
        if (spotId !== current(g).spots[0].id) { g.clean = false; g.spots = g.spots.filter(function (s) { return s.id !== spotId; }); return 'wrong'; }
        return built(g);
    }
    // Une pièce choisie trop tôt : 'fall' (rien ne la porte encore, elle tombe), 'back' (elle tiendrait, mais ce n'est pas son tour : elle repart), 'there' (déjà posée).
    var NEEDS = { planks: 'sockets', bars: 'planks', tent: 'planks', parokhet: 'pillars', massakh: 'pillars' };
    function trial(g, id) {
        var done = function (x) { return g.results.some(function (r) { return r.id === x; }); };
        return done(id) ? 'there' : NEEDS[id] && !done(NEEDS[id]) ? 'fall' : 'back';
    }
    function built(g) { g.phase = 'show'; g.spots = []; g.results.push({ id: current(g).id, right: g.clean }); return 'built'; }
    function next(g) {
        if (g.phase !== 'show') return false;
        g.i += 1;
        g.clean = true;
        if (g.i >= STEPS.length) { g.phase = 'done'; g.choices = []; return true; }
        g.phase = 'choose';
        deal(g);
        return true;
    }
    function found(g) { return g.results.filter(function (r) { return r.right; }).length; }

    // --- La visite : on marche dans la cour et dans le Saint. Les obstacles sont des rectangles [x0, z0, x1, z1].
    var R = 0.7;
    var WALLS = [[-1, -1, 101, 0], [-1, 50, 101, 51], [-1, -1, 0, 51], [100, -1, 101, 15], [100, 35, 101, 51], [19, 19, 50.4, 20], [19, 30, 50.4, 31], [19, 19, 20, 31]]
        .concat(['table', 'menorah', 'goldAltar', 'altar', 'ramp', 'laver'].map(function (id) { var p = PLACES[id]; return [p.x - p.w / 2, p.z - p.d / 2, p.x + p.w / 2, p.z + p.d / 2]; }));
    // Les piliers des deux entrées (celle de la cour, celle du Michkan) : on les contourne sans s'arrêter.
    var POSTS = [17.5, 22.5, 27.5, 32.5].map(function (z) { return { x: 100, z: z }; }).concat([21, 23, 25, 27, 29].map(function (z) { return { x: 50.1, z: z }; }));
    var VEIL_X = 31.2;       // la parokhet : on s'arrête devant
    // Le Saint des saints, où l'on n'entre qu'en cohen gadol le jour de Kippour : entre les deux barres de l'arche, là où il pose la pelle (Michna Yoma 5:1).
    // `pan` : la pelle ; `out` : où l'on se retrouve en ressortant.
    var INNER = { x0: 28.2, x1: 29.2, z0: 24.3, z1: 25.7, enter: { x: 28.7, z: 25 }, pan: { x: 27.2, z: 25 }, out: { x: 32.4, z: 25 } };
    var LIMIT = { x0: -240, x1: 334, z0: -205, z1: 255 };

    // --- Le camp (Nombres 2 et 3), que l'on visite aussi : douze tribus, trois par côté, et les Lévites plus près. Les distances sont resserrées : les tribus campaient à deux
    // mille coudées (Rachi sur Nombres 2:2). Chaque campement a son repère : `u` en largeur, `d` en s'éloignant du Michkan ; `out` : la direction de `d`.
    // Choix de dessin : le nombre de tentes, l'allée, la place et son feu. Toutes les tentes s'ouvrent du même côté : aucune porte n'est en face d'une autre (Baba Batra 60a, sur Nombres 24:5).
    var OUT = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
    var FRONT = { east: 228, west: -125, south: 150, north: -100 };
    var PRINCES = {   // Nombres 2:3-29
        juda: 'Na’hchon, fils d’Aminadav', issakhar: 'Netanel, fils de Tsouar', zabulon: 'Éliav, fils de ’Hélon', ruben: 'Élitsour, fils de Chedéour', simeon: 'Cheloumiel, fils de Tsourichaddaï', gad: 'Élyassaf, fils de Deouel',
        ephraim: 'Élichama, fils d’Ammihoud', manasse: 'Gamliel, fils de Pedahtsour', benjamin: 'Avidan, fils de Guidoni', dan: 'A’hiézer, fils d’Ammichaddaï', acher: 'Paguiel, fils d’Okhran', naphtali: 'A’hira, fils d’Énan'
    };
    function dice(seed) { var n = seed * 7919 + 13; return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
    function campOf(c, seed) {
        var rnd = dice(seed), o = OUT[c.side];
        c.at = function (u, d) { return o[0] ? { x: c.x + o[0] * d, z: c.z + u } : { x: c.x + u, z: c.z + o[1] * d }; };
        c.local = function (p) { return o[0] ? { u: p.z - c.z, d: (p.x - c.x) * o[0] } : { u: p.x - c.x, d: (p.z - c.z) * o[1] }; };
        c.tents = [];
        c.solids = [];     // ce que l'on contourne : { x, z, r }
        c.tent = function (u, d, w, deep, kind) { var q = c.at(u, d); c.tents.push({ u: u, d: d, x: q.x, z: q.z, w: w, deep: deep, kind: kind || 'tent', seed: rnd() }); };
        c.solid = function (u, d, r) { var q = c.at(u, d); c.solids.push({ x: q.x, z: q.z, r: r }); };
        c.rnd = rnd;
        return c;
    }
    function tribeCamp(t, k) {
        var side = t.side, along = side === 'east' || side === 'west' ? 25 + (t.pos - 1) * 120 : 50 + (t.pos - 1) * 110;
        var c = campOf(side === 'east' || side === 'west' ? { id: t.id, side: side, x: FRONT[side], z: along, half: 54, deep: 98 } : { id: t.id, side: side, x: along, z: FRONT[side], half: 54, deep: 98 }, k + 1);
        [10, 27, 44, 61, 78].forEach(function (d, row) {
            [-46, -30.5, -15, 15, 30.5, 46].forEach(function (u) {
                if (row === 2 && Math.abs(u) < 20) return;                                              // la place
                c.tent(u + (c.rnd() - 0.5) * 1.6, d + (c.rnd() - 0.5) * 2.4, 9.6 + c.rnd() * 1.8, 7 + c.rnd() * 1.4);
            });
        });
        c.tent(0, 91, 15, 9, 'prince');
        c.flag = c.at(8.6, 0); c.fire = c.at(0, 44);
        c.solid(8.6, 0, 0.5); c.solid(0, 44, 1.7);
        c.head = D.CAMP_SIDES[side].head === t.id;
        c.prince = PRINCES[t.id];
        c.tribe = t;
        // Les habitants : [u, d, le point qu'ils regardent (u, d), qui].
        c.people = [[-3.6, 41.6, 0, 44, 'man'], [3.4, 41.4, 0, 44, 'woman'], [-4.2, 46, 0, 44, 'elder'], [4.4, 46.4, 0, 44, 'girl'], [2.6, 48.2, 0, 44, 'boy'], [-5.4, 13, -3.9, 12.4, 'woman'], [-3.9, 12.4, -5.4, 13, 'girl'], [5.4, 25.5, 2, -20, 'man'], [-6, 63, -4.8, 64.6, 'boy'], [-4.8, 64.6, -6, 63, 'boy'], [5.6, 75, 0, 60, 'elder'], [2.6, 83.5, 0, 40, 'prince']];
        c.people.forEach(function (q) { c.solid(q[0], q[1], 0.35); });
        // Ruben et Gad avaient de grands troupeaux (Nombres 32:1) ; les autres, quelques bêtes.
        var flock = t.id === 'ruben' || t.id === 'gad' ? 13 : 4;
        c.sheep = [];
        for (var n = 0; n < flock; n++) { var a = n * 2.399, far = 1.5 * Math.sqrt(n), s = [-22 + Math.cos(a) * far * 1.15, -9 + Math.sin(a) * far * 0.75, c.rnd() * 6.28, c.rnd()]; c.sheep.push(s); c.solid(s[0], s[1], 0.55); }
        return c;
    }
    // Les Lévites « autour du Michkan » (Nombres 3:23, 29, 35, 38).
    var LEVI = { kehat: { x: 50, z: 72, half: 54, deep: 40 }, guerchon: { x: -26, z: 25, half: 38, deep: 40 }, merari: { x: 50, z: -22, half: 54, deep: 40 }, moise: { x: 124, z: 25, half: 42, deep: 32 } };
    function leviCamp(l, k) {
        var q = LEVI[l.id], c = campOf({ id: l.id, side: l.side, x: q.x, z: q.z, half: q.half, deep: q.deep }, k + 31);
        c.levite = l;
        c.name = l.id === 'moise' ? 'Moché et Aharon' : '';
        c.people = l.id === 'moise' ? [[-19, 7, 0, 30, 'levi'], [20, 7, 0, 30, 'levi']] : [[-4.6, 9, -3, 8.6, 'levi'], [-3, 8.6, -4.6, 9, 'levi'], [5, 24, 6.2, 25, 'levi'], [6.2, 25, 5, 24, 'boy']];
        c.people.forEach(function (p) { c.solid(p[0], p[1], 0.35); });
        c.sheep = [];
        // Devant l'entrée, le chemin reste ouvert jusqu'à Juda, Issakhar et Zabulon.
        if (l.id === 'moise') { [-36, -24, 24, 36].forEach(function (u) { c.tent(u, 14, 10, 7.6); }); return c; }
        var us = l.id === 'guerchon' ? [-30.5, -15, 15, 30.5] : [-46, -30.5, -15, 15, 30.5, 46];
        [12, 29].forEach(function (d) { us.forEach(function (u) { c.tent(u + (c.rnd() - 0.5) * 1.6, d + (c.rnd() - 0.5) * 2, 9.6 + c.rnd() * 1.6, 7 + c.rnd() * 1.2); }); });
        return c;
    }
    var CAMPS = D.TRIBES.map(tribeCamp).concat(D.LEVITES.map(leviCamp));
    function camp(id) { for (var i = 0; i < CAMPS.length; i++) if (CAMPS[i].id === id) return CAMPS[i]; return null; }
    // Le campement où l'on se trouve, ou null. Devant les tentes, dans un angle du camp, deux tribus se touchent : on est chez celle dont l'allée est la plus proche.
    function campAt(p) {
        var best = null, bestU = Infinity;
        CAMPS.forEach(function (c) {
            var q = c.local(p), u = Math.abs(q.u);
            if (u > c.half + 3 || q.d < (c.tribe ? -31 : -6) || q.d > c.deep + 3) return;
            if (q.d > 2) u -= 1000;      // parmi ses tentes : pas de doute
            if (u < bestU) { best = c; bestU = u; }
        });
        return best;
    }
    // Où l'on arrive quand on choisit un campement sur la vue du ciel : devant, au milieu de l'allée, tourné vers lui (`yaw`, le regard de la visite).
    function campDoor(id) {
        if (id === 'michkan') return { x: 114, z: 25, yaw: 0 };
        if (id === 'moise') return { x: 120, z: 25, yaw: Math.atan2(24, -18) };      // tourné vers leurs tentes, à côté du chemin
        var c = camp(id), o = OUT[c.side], q = c.at(0, c.tribe ? -29 : -3);
        return { x: q.x, z: q.z, yaw: Math.atan2(-o[1], -o[0]) };
    }
    function inCamp(x, z) {
        for (var i = 0; i < CAMPS.length; i++) {
            var c = CAMPS[i], q = c.local({ x: x, z: z });
            if (Math.abs(q.u) > c.half + 6 || q.d < -16 || q.d > c.deep + 4) continue;
            if (c.tents.some(function (t) { return Math.abs(q.u - t.u) < t.w / 2 + R && Math.abs(q.d - t.d) < t.deep / 2 + R + 0.5; })) return true;
            if (c.solids.some(function (s) { return (x - s.x) * (x - s.x) + (z - s.z) * (z - s.z) < (s.r + R) * (s.r + R); })) return true;
        }
        return false;
    }

    function inHoly(p) { return p.x > 19 && p.x < 50 && p.z > 19 && p.z < 31; }
    // La rampe de l'autel : `rampY`, la hauteur du sol ; `onRamp`, là où l'on marche (sans aller jusqu'à ses bords), jusqu'au bord du feu.
    var HIGH = 2.92;
    function rampY(x, z) { var r = PLACES.ramp, end = r.z + r.d / 2; return Math.abs(x - r.x) < r.w / 2 && z < end && z > r.z - r.d / 2 - 1 ? Math.min(HIGH, HIGH * (end - z) / r.d) : 0; }
    function onRamp(x, z) { var r = PLACES.ramp; return Math.abs(x - r.x) < r.w / 2 - 0.5 && z >= r.z - r.d / 2 + 0.7 && z <= r.z + r.d / 2 + R; }
    function blocked(x, z) {
        if (x < LIMIT.x0 || x > LIMIT.x1 || z < LIMIT.z0 || z > LIMIT.z1) return true;
        if (onRamp(x, z)) return false;
        return WALLS.some(function (w) { return x > w[0] - R && x < w[2] + R && z > w[1] - R && z < w[3] + R; }) || inCamp(x, z);
    }
    // La caméra qui suit le personnage peut-elle se placer en (x, z) quand il est en `p` ? Ni dans une tente, ni de l'autre côté des rideaux de la cour ; les habitants et les bêtes ne la gênent pas.
    // Dans le Saint, elle reste dans la pièce : entre la parokhet et le rideau de l'entrée.
    function clear(p, x, z) {
        if (inHoly(p)) return x > 30.6 && x < 49.4 && z > 20.5 && z < 29.5;
        var yard = p.x > 0 && p.x < 100.2 && p.z > 0 && p.z < 50;
        if (yard !== (x > 0 && x < 100.2 && z > 0 && z < 50)) return false;
        if (x > 18 && x < 51.4 && z > 18 && z < 32) return false;
        if (yard) { var a = PLACES.altar; return !(rampY(p.x, p.z) === 0 && Math.abs(x - a.x) < a.w / 2 + 0.6 && Math.abs(z - a.z) < a.d / 2 + 0.6); }
        return !CAMPS.some(function (c) { var q = c.local({ x: x, z: z }); return Math.abs(q.u) < c.half + 6 && q.d > -2 && q.d < c.deep + 4 && c.tents.some(function (t) { return Math.abs(q.u - t.u) < t.w / 2 + 0.5 && Math.abs(q.d - t.d) < t.deep / 2 + 0.8; }); });
    }
    // Ce au-dessus de quoi la caméra doit rester : la rampe de l'autel et, dans le Saint, la table, la ménorah et l'autel d'or.
    var TALL = { table: 1.8, menorah: 3.2, goldAltar: 2.1 };
    function top(x, z) {
        return Object.keys(TALL).reduce(function (h, id) { var p = PLACES[id]; return Math.abs(x - p.x) < p.w / 2 + 0.3 && Math.abs(z - p.z) < p.d / 2 + 0.3 ? TALL[id] : h; }, rampY(x, z));
    }
    // Avance de (dx, dz) en glissant le long des obstacles. `veil` : on vient de buter sur la parokhet.
    function walk(p, dx, dz) {
        var out = { x: p.x, z: p.z, veil: false };
        var steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3));
        for (var i = 0; i < steps; i++) {
            var nx = out.x + dx / steps, nz = out.z + dz / steps;
            if (inHoly(out) && nx < VEIL_X + R) { out.veil = true; nx = out.x; }
            if (!blocked(nx, out.z)) out.x = nx;
            if (!blocked(out.x, nz)) out.z = nz;
            POSTS.forEach(function (q) {
                var ex = out.x - q.x, ez = out.z - q.z, d = Math.sqrt(ex * ex + ez * ez);
                if (d >= 0.75) return;
                if (Math.abs(ez) < 0.05) ez = 0.05;
                var side = q.z + (ez > 0 ? 1 : -1) * Math.sqrt(0.5626 - ex * ex);   // on glisse sur le côté du pilier
                if (!blocked(out.x, side)) out.z = side;
            });
        }
        return out;
    }
    // Devant la parokhet, assez près pour qu'on propose d'entrer.
    function atVeil(p) { return inHoly(p) && p.x < VEIL_X + R + 0.8; }
    // Dans le Saint des saints : quelques pas entre les barres. `out` : on a reculé jusqu'à la parokhet, on ressort.
    function walkInner(p, dx, dz) {
        var x = p.x + dx, z = p.z + dz;
        return { x: Math.min(INNER.x1, Math.max(INNER.x0, x)), z: Math.min(INNER.z1, Math.max(INNER.z0, z)), out: x > INNER.x1 };
    }
    // Ce dont on est le plus près, parmi VISIT.
    function near(p) {
        var best = null, bestD = 1;
        if (rampY(p.x, p.z) > 0) return 'ramp';
        VISIT.forEach(function (v) {
            var d = Math.sqrt((p.x - v.x) * (p.x - v.x) + (p.z - v.z) * (p.z - v.z)) / v.r;
            if (d < bestD && (inHoly(p) === (['table', 'menorah', 'goldAltar'].indexOf(v.id) >= 0))) { bestD = d; best = v.id; }
        });
        return best;
    }

    return { PLACES: PLACES, STEPS: STEPS, END: END, VISIT: VISIT, NOTES: NOTES, RAMP: RAMP, rampY: rampY, top: top, WALLS: WALLS, POSTS: POSTS, VEIL_X: VEIL_X, INNER: INNER, step: step, spot: spot, createGame: createGame, trial: trial, current: current, choose: choose, place: place,
        next: next, found: found, walk: walk, atVeil: atVeil, walkInner: walkInner, near: near, inHoly: inHoly, blocked: blocked, clear: clear, OUT: OUT, CAMPS: CAMPS, PRINCES: PRINCES, camp: camp, campAt: campAt, campDoor: campDoor };
}));
