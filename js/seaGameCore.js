// =========================================================================
// === « LA MER S'OUVRE » : LES RÈGLES ET LES TEXTES (jeu en 3D) ===
// =========================================================================
// Bechala’h, du campement devant la mer jusqu’au chant sur l’autre rive (Exode 14:9 à 15:21), en trois moments : les pas de Nahchon, l’ouverture de la mer, la traversée et la Chira.
// Sans écran ici : les étapes, leurs textes, leurs sources, les versets découpés en mots, la course (les chemins, les mots, les réussites) et les petites règles des gestes.
// Les formes : js/seaGameScene.js ; l’écran : js/app/sea-game.js. Le repli sans 3D, et la même scène en 2D : js/app/exodus-game.js.
//
// Les partis pris : le Nom divin n’est jamais un mot à ramasser (`name: true` : il se pose tout seul, écrit ה׳) ; la mer se referme sur l’armée d’Égypte (14:23-28), à la demande de Ruben : on le voit de loin,
// l’eau recouvre les chars, sans victimes à l’écran, et les mots à ramasser n’en parlent pas ; dans la Torah, la Chira est chantée sur l’autre rive : pendant la traversée, l’enfant en ramasse les mots, il ne la chante qu’à la fin.
// Le texte hébreu est celui de data/tanakh/exode.json ; les traductions, la Bible du Rabbinat (1899) en français et la JPS (1917) en anglais : tests/seaGameCore.test.js les compare.
//
// À RELIRE PAR UN RAV (notes pour le développeur, jamais affichées) :
//  - Nahchon entré le premier : Rabbi Yéhouda, Sota 37a ; Rabbi Méir y dit que ce fut la tribu de Benjamin (le jeu cite les deux avis) ;
//  - l’eau jusqu’au cou : la Guemara cite le psaume 69:2 (« les eaux sont venues jusqu’à l’âme ») ; les chevilles, les genoux et la taille sont une mise en scène du jeu ;
//  - les douze chemins et l’eau dure comme du verre : Tan’houma, Bechala’h 10 ; le jeu ne montre qu’un seul chemin, le nôtre ;
//  - les heures : on arrive de jour (« ils levèrent les yeux », 14:10), la mer s’ouvre et l’on traverse de nuit (14:20-22 ; « à la dernière veille », 14:24), on en sort à l’aube
//    (« aux approches du matin », 14:27 ; « en ce jour », 14:30) ; la colonne de feu qui éclaire la nuit et va devant Israël : Rachi sur 14:20 ;
//  - la nuée qui éclaire d’un côté et obscurcit de l’autre : Exode 14:20 et Rachi ; les bébés qui chantent : Sota 30b ; les tambourins emportés d’Égypte : Rachi sur 15:20 ;
//  - le campement : Pi-ha’Hirot, « deux rochers élevés et dressés » avec une vallée entre eux, et Baal-Tsefon, la seule idole restée debout, pour tromper les Égyptiens (Rachi sur 14:2) ;
//    Pharaon s’avance devant son armée (Rachi sur 14:10) ; six cents chars d’élite (14:7). L’aspect de la statue, sa taille, la tour (« Migdol » veut dire tour), l’allure des soldats et la place de
//    chacun sont des choix de dessin ; la statue reste volontairement sans visage. La colonne est devant le camp le jour et ne passe derrière qu’à la nuit (14:19) ;
//  - la mer se referme : les Égyptiens entrent dans la mer à la suite d’Israël (14:23), la colonne pèse sur eux et leurs chars n’avancent plus (14:24-25), ils veulent fuir (14:25) et
//    courent au-devant de l’eau (14:27), Moché étend la main et la mer revient aux approches du matin (14:26-28). Pharaon est montré en tête, comme en 14:10 ; les avis sur son propre sort sont
//    partagés, et le texte du jeu n’en dit rien. L’eau qui se referme d’ouest en est est un choix de dessin ;
//  - les rochers à sauter et les vies sont une règle du jeu, sans source : le verset dit « à pied sec » (14:29), et le Midrach décrit un fond uni ;
//  - le lieu, la profondeur de la mer, les rochers, les poissons et les habits sont des choix de dessin, sans source ; Moché est montré de dos ou de loin, comme dans « Sortie d’Égypte ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SeaGameCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les étapes. `time` : l'heure du récit ('day' le jour de l'arrivée, 'night' la nuit, 'morning' le matin d'après). `type` : 'tell' on lit ; 'watch' on regarde, puis on lit ; 'ask' une question (la bonne réponse d'abord) puis on lit ; 'wade' les pas dans l'eau ; 'split' la mer s'ouvre ; 'run' la course et ses
    // versets ; 'shut' la mer se referme ; 'song' le tambourin. `view` : la vue (js/app/sea-game.js).
    var CHAPTERS = [
        { id: 'shore', name: 'Les pas de Nahchon', he: 'נַחְשׁוֹן', text: 'La mer devant, l’armée derrière : qui osera avancer ?', steps: [
            { id: 'camp', time: 'day', type: 'tell', view: 'camp', title: 'Devant la mer', he: 'עַל הַיָּם', ref: 'Exode 14:2-3 ; Rachi', act: 'Regarder au loin', text: 'Tu es sorti d’Égypte. Le peuple campe au bord de la mer, en face de la statue de Baal-Tsefon. De toutes les idoles d’Égypte, elle seule est restée debout : Pharaon va croire qu’elle est la plus forte !' },
            { id: 'army', time: 'day', type: 'watch', view: 'army', title: 'Les Égyptiens arrivent', he: 'וּפַרְעֹה הִקְרִיב', ref: 'Exode 14:6-10', act: 'Que faire ?', text: 'Pharaon avance en tête, avec six cents chars d’élite et toute son armée. Devant toi, la mer ; derrière, les chars ! Tout le monde a peur et crie vers Hachem.' },
            { id: 'cloud', time: 'night', type: 'ask', view: 'cloud', title: 'La colonne de nuée', he: 'עַמּוּד הֶעָנָן', ref: 'Exode 14:19-20', ask: 'La colonne de nuée passe derrière le camp. Que fait-elle pendant la nuit ?', choices: ['Elle éclaire Israël et cache les Égyptiens dans le noir', 'Elle fait tomber la pluie', 'Elle ramène le peuple en Égypte'], hint: 'Elle est placée juste entre les deux camps.', text: 'D’un côté, la lumière ; de l’autre, l’obscurité. De toute la nuit, les deux camps ne se sont pas approchés l’un de l’autre.' },
            { id: 'go', time: 'night', type: 'ask', view: 'edge', title: '« Qu’ils avancent ! »', he: 'וְיִסָּעוּ', ref: 'Exode 14:15', ask: 'La mer est encore fermée. Que dit Hachem à Moché ?', choices: ['« Dis aux enfants d’Israël d’avancer »', '« Construisez des bateaux »', '« Faites demi-tour »'], hint: 'Il leur demande d’avoir confiance.', text: 'Avancer… dans l’eau ? Chaque tribu disait : « Ce n’est pas moi qui entrerai le premier ! » Alors un homme de la tribu de Yéhouda s’est élancé : Nahchon ben Aminadav.' },
            { id: 'wade', time: 'night', type: 'wade', view: 'wade', title: 'Jusqu’au cou', he: 'קָפַץ נַחְשׁוֹן', ref: 'Sota 37a', text: 'Pendant ce temps, Moché priait longuement. Hachem lui dit : « Mes bien-aimés sont en danger dans la mer, et toi, tu prolonges ta prière ? Lève ton bâton ! » Ainsi raconte Rabbi Yéhouda ; pour Rabbi Méir, c’est la tribu de Benjamin qui est entrée la première.' }
        ] },
        { id: 'split', name: 'La mer s’ouvre', he: 'קְרִיעַת יַם סוּף', text: 'Toute une nuit de vent, puis un chemin au milieu de l’eau.', steps: [
            { id: 'wind', time: 'night', type: 'ask', view: 'rock', title: 'Le vent de la nuit', he: 'רוּחַ קָדִים', ref: 'Exode 14:21', ask: 'Moché étend la main sur la mer. Que fait souffler Hachem toute la nuit ?', choices: ['Un très fort vent d’est', 'Une petite brise du soir', 'Une tempête de sable'], hint: 'Il vient du côté où le soleil se lève.', text: 'Un vent d’est, le plus fort des vents, souffle toute la nuit. Regarde bien la mer !' },
            { id: 'open', time: 'night', type: 'split', view: 'rock', title: 'L’eau comme une muraille', he: 'חוֹמָה', ref: 'Exode 14:22', text: 'En pleine nuit, les enfants d’Israël entrent dans la mer à pied sec. La colonne de feu les éclaire, et l’eau se dresse comme une muraille à leur droite et à leur gauche. Le Midrach raconte qu’il y avait douze chemins, un par tribu, et que l’eau était devenue dure comme du verre (Tan’houma, Bechala’h 10).' }
        ] },
        { id: 'song', name: 'La traversée et le chant', he: 'שִׁירַת הַיָּם', text: 'Cours, saute par-dessus les rochers, ramasse les mots de la Chira, puis chante !', steps: [
            { id: 'run', time: 'night', type: 'run', view: 'run', title: 'À pied sec', he: 'בַּיַּבָּשָׁה', ref: 'Exode 14:29', act: 'Se retourner', text: 'Tu as traversé la mer et tu as trouvé tous les mots ! Mais derrière toi, le sol gronde… Les Égyptiens sont entrés dans la mer, eux aussi.' },
            { id: 'shut', time: 'morning', type: 'shut', view: 'back', title: 'La mer se referme', he: 'וַיָּשָׁב הַיָּם', ref: 'Exode 14:23-28', text: 'Aux approches du matin, Moché étend la main, et la mer reprend sa place. Elle recouvre les chars et toute l’armée de Pharaon : plus personne ne te poursuit. Le peuple a vu la grande main de Hachem. « Ils eurent foi en Hachem et en Moché, son serviteur. » (Exode 14:31)' },
            { id: 'drums', time: 'morning', type: 'ask', view: 'miriam', title: 'Myriam la prophétesse', he: 'מִרְיָם הַנְּבִיאָה', ref: 'Exode 15:20 ; Rachi', ask: 'Myriam et les femmes prennent des tambourins. Pourquoi en avaient-elles emporté d’Égypte ?', choices: ['Elles étaient sûres que Hachem ferait des miracles', 'Pour les vendre dans le désert', 'Pour faire peur aux animaux'], hint: 'Elles les ont pris avant même de voir la mer s’ouvrir.', text: 'Avant de partir, elles savaient déjà qu’il y aurait des miracles, et qu’il faudrait chanter. Quelle confiance !' },
            { id: 'sing', time: 'morning', type: 'song', view: 'dance', title: 'Chantez pour Hachem !', he: 'שִׁירוּ', ref: 'Exode 15:21', text: 'Moché a chanté avec les hommes, Myriam avec les femmes. Le Talmud raconte que même les bébés ont levé la tête pour chanter : « Voilà mon Dieu, je Lui rends hommage ! » (Sota 30b)' }
        ] }
    ];

    // Les versets, dans l'ordre de la Chira. `words` : ce que l'on ramasse, dans l'ordre ; `name` : le Nom, posé tout seul avec le mot d'avant (ou au départ du verset).
    var VERSES = [
        { ref: 'Exode 15:1', part: true, words: ['אָשִׁירָה', { name: 'לַה׳' }, 'כִּי', 'גָאֹה', 'גָּאָה'], text: 'Chantons l’Éternel, il est souverainement grand.', en: 'I will sing unto the LORD, for He is highly exalted.', note: 'Quand Moché a vu le miracle, son cœur lui a dit de chanter (Rachi).' },
        { ref: 'Exode 15:8', words: ['וּבְרוּחַ', 'אַפֶּיךָ', 'נֶעֶרְמוּ מַיִם', 'נִצְּבוּ', 'כְמוֹ נֵד', 'נֹזְלִים', 'קָפְאוּ', 'תְהֹמֹת', 'בְּלֶב יָם'], text: 'Au souffle de ta face les eaux s’amoncellent, les ondes se dressent comme une digue, les flots se figent au sein de la mer.', en: 'And with the blast of Thy nostrils the waters were piled up— The floods stood upright as a heap; The deeps were congealed in the heart of the sea.', note: 'Regarde à droite et à gauche : ce sont ces murs d’eau !' },
        { ref: 'Exode 15:11', words: ['מִי כָמֹכָה', 'בָּאֵלִם', { name: 'ה׳' }, 'מִי כָּמֹכָה', 'נֶאְדָּר', 'בַּקֹּדֶשׁ', 'נוֹרָא', 'תְהִלֹּת', 'עֹשֵׂה פֶלֶא'], text: 'Qui t’égale parmi les forts, Éternel ? Qui est, comme toi, paré de sainteté ; inaccessible à la louange, fécond en merveilles ?', en: 'Who is like unto Thee, O LORD, among the mighty? Who is like unto Thee, glorious in holiness, Fearful in praises, doing wonders?', note: 'On dit ce verset chaque matin et chaque soir, dans la prière, après le Chema.' },
        { ref: 'Exode 15:13', words: ['נָחִיתָ', 'בְחַסְדְּךָ', 'עַם זוּ', 'גָּאָלְתָּ', 'נֵהַלְתָּ', 'בְעָזְּךָ', 'אֶל נְוֵה', 'קָדְשֶׁךָ'], text: 'Tu guides, par ta grâce, ce peuple que tu viens d’affranchir ; tu le diriges, par ta puissance, vers ta sainte demeure.', en: 'Thou in Thy love hast led the people that Thou hast redeemed; Thou hast guided them in Thy strength to Thy holy habitation.', note: '« Affranchir », c’est rendre libre. Tu n’es plus esclave !' },
        { ref: 'Exode 15:18', words: [{ name: 'ה׳' }, 'יִמְלֹךְ', 'לְעֹלָם', 'וָעֶד'], text: 'L’Éternel régnera à tout jamais !', en: 'The LORD shall reign for ever and ever.', note: 'Dans la prière du matin, on répète ce verset à la fin de la Chira.' }
    ];
    var TOTAL = VERSES.reduce(function (n, v) { return n + v.words.filter(function (w) { return typeof w === 'string'; }).length; }, 0);

    // Le refrain de Myriam, au tambourin : un coup par mot (le Nom suit le premier). Deux fois.
    var REFRAIN = { words: ['שִׁירוּ לַה׳', 'כִּי', 'גָאֹה', 'גָּאָה'], times: 2, beat: 0.9, text: 'Chantez l’Éternel, il est souverainement grand !', en: 'Sing ye to the LORD, for He is highly exalted.' };

    // Les pas dans l'eau : la profondeur (en coudées) après chaque pas.
    var WADE = [{ depth: 0.35, name: 'Les chevilles' }, { depth: 0.95, name: 'Les genoux' }, { depth: 1.65, name: 'La taille' }, { depth: 2.2, name: 'Les épaules' }, { depth: 2.62, name: 'Le cou !' }];

    var bare = function (s) { return s.replace(/[\u0591-\u05c7]/g, ''); };
    var same = function (a, b) { return bare(a) === bare(b); };      // « גאה » et « גאה », « מי כמכה » deux fois : l'un vaut l'autre
    var isName = function (w) { return typeof w !== 'string'; };

    function create(chapter, options) { return { chapter: chapter, i: 0, phase: 'do', wrong: false, results: [], hard: !!(options && options.hard) }; }
    function step(g) { return CHAPTERS[g.chapter].steps[g.i]; }
    function finish(g, right) { g.results.push({ id: step(g).id, right: right }); g.phase = 'show'; }
    // Une réponse : juste (et du premier coup ou non), ou à refaire.
    function answer(g, n) { if (g.phase !== 'do') return null; if (n !== 0) { g.wrong = true; return false; } finish(g, !g.wrong); return true; }
    function next(g) { g.i++; g.wrong = false; g.phase = g.i >= CHAPTERS[g.chapter].steps.length ? 'done' : 'do'; return g.phase; }

    // --- La course ------------------------------------------------------------------------------------------------------------------------------------------------
    // Trois chemins : -1, 0, 1. Une rangée de mots à la fois ; `at` : à quelle distance du départ. Le bon mot manqué ou un mauvais mot attrapé : le bon revient à la rangée suivante.
    var GAP = 46, FIRST = 58;
    // Les rochers, entre les rangées de mots. `low` : bas, on le saute (ou on l'évite) ; `tall` : trop haut, on change de chemin. Une barre de trois rochers bas : il faut sauter. Jamais trois hauts : il y a toujours un passage.
    // Trois vies : un rocher heurté en coûte une ; à zéro, on reprend le verset au début. Un verset terminé en rend une.
    var LIVES = 3, CLEAR = 1, JUMP = { time: 0.72, high: 3 };
    // La hauteur des pieds, `t` secondes après le début du saut.
    function height(t) { var u = t / JUMP.time; return u > 0 && u < 1 ? 4 * JUMP.high * u * (1 - u) : 0; }
    function pattern(r, level) {
        var x = r.random(), a = r.random() < 0.55 ? r.last : Math.floor(r.random() * 3) - 1, others = [-1, 0, 1].filter(function (l) { return l !== a; }), b = others[Math.floor(r.random() * 2)], c = others[0] === b ? others[1] : others[0];
        var low = function (l) { return { lane: l, kind: 'low' }; }, tall = function (l) { return { lane: l, kind: 'tall' }; }, bar = [low(-1), low(0), low(1)];
        if (level < 1) return x < 0.65 ? [low(a)] : [low(a), low(b)];
        if (level < 2) return x < 0.35 ? bar : x < 0.7 ? [tall(a)] : [low(a), low(b)];
        if (level < 3) return x < 0.3 ? bar : x < 0.65 ? [tall(a), low(b)] : [tall(a), tall(b)];
        return x < 0.25 ? bar : x < 0.6 ? [tall(a), tall(b), low(c)] : x < 0.8 ? [tall(a), tall(b)] : [tall(a), low(b), low(c)];
    }
    function scatter(r, at) {
        // `prev` : le chemin où l'enfant vient de passer.
        var level = r.verse + (r.hard ? 1 : 0), put = function (z, list) { list.forEach(function (k) { r.rocks.push({ at: z, lane: k.lane, kind: k.kind, hit: false }); }); };
        r.rocks = r.rocks.filter(function (k) { return k.at > r.dist - 30; });
        if (level < 1) put(at - 21, pattern(r, level)); else { put(at - 30, pattern(r, level)); if (level > 1 || r.random() < 0.6) put(at - 15, pattern(r, level)); }
    }
    // À appeler après `advance` : les rochers franchis pendant ce pas. `x` : où l'on est, en chemins (-1 à 1, entre deux compris) ; `up` : la hauteur des pieds. Rend null, ou { kind, lives, down }.
    function bump(r, d, x, up) {
        if (r.phase !== 'run') return null;
        var hit = r.rocks.filter(function (k) { return k.at > r.dist - d && k.at <= r.dist && Math.abs(k.lane - x) < 0.42 && !(k.kind === 'low' && up >= CLEAR); })[0];
        if (!hit || r.dist < r.safe) return null;
        hit.hit = true; r.lives--; r.bumps++; r.safe = r.dist + 22;
        if (r.lives <= 0) { r.phase = 'down'; r.row = null; r.rocks = []; }
        return { kind: hit.kind, lives: r.lives, down: r.lives <= 0 };
    }
    // Reprendre le verset au début, avec toutes ses vies.
    function retry(r) { if (r.phase !== 'down') return; r.k = 0; r.found = r.start; r.clean = true; r.lives = LIVES; r.safe = r.dist; r.phase = 'run'; settle(r); row(r, FIRST); }
    function run(hard, random) { var r = { hard: !!hard, random: random || Math.random, verse: 0, k: 0, dist: 0, row: null, found: 0, missed: 0, clean: true, phase: 'run', last: 0, rocks: [], lives: LIVES, bumps: 0, safe: 0, start: 0 }; settle(r); row(r, FIRST); return r; }
    function settle(r) { while (r.k < VERSES[r.verse].words.length && isName(VERSES[r.verse].words[r.k])) r.k++; }
    function wanted(r) { var v = VERSES[r.verse]; return v && r.k < v.words.length ? v.words[r.k] : null; }
    function row(r, ahead) {
        var good = wanted(r), pool = [], add = function (w) { if (!isName(w) && !same(w, good) && !pool.some(function (p) { return same(p, w); })) pool.push(w); };
        // D'abord les mots qui viendront ensuite dans le verset, puis ceux des autres versets.
        VERSES[r.verse].words.slice(r.k + 1).forEach(add);
        VERSES.forEach(function (v, n) { if (n !== r.verse) v.words.forEach(add); });
        var lanes = [-1, 0, 1], out = [], take = function () { return lanes.splice(Math.floor(r.random() * lanes.length), 1)[0]; };
        // Jamais trois fois de suite le même chemin : on a toujours une raison de bouger.
        var lane = take(); if (lane === r.last && r.random() < 0.7) { var other = take(); lanes.push(lane); lane = other; }
        scatter(r, r.dist + ahead); r.last = lane;      // les rochers d'abord : `last` est encore le chemin d'avant
        out.push({ word: good, lane: lane, right: true });
        for (var n = 0; n < (r.hard ? 2 : 1); n++) out.push({ word: pool[Math.min(pool.length - 1, Math.floor(r.random() * Math.min(4, pool.length - n)) + n)], lane: take(), right: false });
        if (out[2] && same(out[1].word, out[2].word)) out.pop();
        r.row = { at: r.dist + ahead, words: out };
    }
    // Avance de `d` ; si une rangée est atteinte, ce que l'enfant attrape sur son chemin. Rend null, ou { type: 'good' | 'bad' | 'miss', word, verse (verset fini), end }.
    function advance(r, d, lane) {
        if (r.phase !== 'run') { r.dist += d; return null; }
        r.dist += d;
        if (!r.row || r.dist < r.row.at) return null;
        var hit = r.row.words.filter(function (w) { return w.lane === lane; })[0], v = VERSES[r.verse], event;
        if (hit && hit.right) {
            if (r.clean) r.found++;
            r.clean = true; r.k++; settle(r);
            event = { type: 'good', word: hit.word };
            if (r.k >= v.words.length) { event.verse = r.verse; event.end = r.verse === VERSES.length - 1; r.phase = event.end ? 'end' : 'verse'; r.row = null; r.lives = Math.min(LIVES, r.lives + 1); } else row(r, GAP);
        } else { r.clean = false; r.missed++; event = { type: hit ? 'bad' : 'miss', word: hit ? hit.word : null }; row(r, GAP); }
        return event;
    }
    function nextVerse(r) { if (r.phase !== 'verse') return; r.verse++; r.k = 0; r.start = r.found; r.phase = 'run'; settle(r); row(r, FIRST); }
    // Plus vite de verset en verset.
    function speed(r) { return (r.hard ? 15.5 : 12.5) + r.verse * 0.9; }

    // --- Les pas dans l'eau ------------------------------------------------------------------------------------------------------------------------------------------
    // La vague monte et descend ; on ne peut faire un pas que quand elle est basse. `wave(t)` : de 0 (basse) à 1 (haute).
    var WAVE = { period: 3.2, low: 0.38 };
    function wave(t) { return 0.5 - 0.5 * Math.cos(t / WAVE.period * Math.PI * 2); }
    function wade() { return { k: 0, wrong: 0 }; }
    function wadeStep(w, t) { if (w.k >= WADE.length) return null; if (wave(t) > WAVE.low) { w.wrong++; return false; } w.k++; return true; }

    // --- Le tambourin ---------------------------------------------------------------------------------------------------------------------------------------------------
    // Un coup est bon s'il tombe assez près du battement (`t` depuis le début du chant). Un même battement ne compte qu'une fois.
    function song() { return { k: 0, beat: -1 }; }
    function strike(s, t) { var n = Math.round(t / REFRAIN.beat), off = Math.abs(t / REFRAIN.beat - n) * REFRAIN.beat; if (songDone(s) || n === s.beat) return null; if (off > 0.24) return false; s.beat = n; s.k++; return true; }
    function songDone(s) { return s.k >= REFRAIN.words.length * REFRAIN.times; }

    return { CHAPTERS: CHAPTERS, VERSES: VERSES, TOTAL: TOTAL, REFRAIN: REFRAIN, WADE: WADE, WAVE: WAVE, bare: bare, same: same, isName: isName, create: create, step: step, finish: finish, answer: answer, next: next, LIVES: LIVES, JUMP: JUMP, CLEAR: CLEAR, height: height, bump: bump, retry: retry, run: run, wanted: wanted, advance: advance, nextVerse: nextVerse, speed: speed, wave: wave, wade: wade, wadeStep: wadeStep, song: song, strike: strike, songDone: songDone };
}));
