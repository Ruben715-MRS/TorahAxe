// =========================================================================
// === « LE DON DE LA TORAH » : LES RÈGLES ET LES TEXTES (jeu en 3D) ===
// =========================================================================
// De la sortie de la mer au mont Sinaï (Exode 15:22 à 20:18, puis 24:18), en quatre moments : la route, le camp face à la montagne, le grand matin, les Dix Paroles. La suite de « La mer s’ouvre ».
// Sans écran ici : les étapes, leurs textes, leurs sources, la longue scène du don de la Torah découpée dans le temps, les Dix Paroles et leur ordre, la manne qui fond.
// Les formes : js/sinaiGameScene.js ; l’écran : js/app/sinai-game.js.
//
// Les partis pris : rien n’est montré de Hachem, ni forme ni voix jouée (« vous ne perceviez aucune image, rien qu’une voix », Deutéronome 4:12) ; aucun ange n’est dessiné ; le Nom n’est jamais écrit en hébreu.
// Les textes sont écrits pour le jeu, d’après la Torah, Rachi et le Talmud. Ce que raconte le Talmud ou le Midrach est toujours annoncé comme tel. Le veau d’or n’est pas dans ce jeu.
// Les versets cités : la Bible du Rabbinat (1899) en français, la JPS (1917) en anglais (ui/en-jeux.js) ; tests/sinaiGameCore.test.js les compare aux données.
//
// À RELIRE PAR UN RAV (notes pour le développeur, jamais affichées) :
//  - Mara : les mitsvot reçues, Rachi sur 15:25 (Chabbat, vache rousse, jugements) ; Sanhédrin 56b (jugements, Chabbat, honneur des parents). Élim : Rachi sur 15:27 d’après la Mekhilta ;
//  - la manne : 16:14-21 ; le goût, 16:31. Dans le jeu, l’enfant touche huit endroits pour un omer : c’est une mise en scène ;
//  - « comme un seul homme, d’un seul cœur » : Rachi sur 19:2, qui dit aussi que le camp était à l’est de la montagne : ici l’ouest est au fond, et le soleil du matin se lève dans le dos du peuple ;
//  - l’humilité du Sinaï : Sota 5a ; Meguila 29a pour les autres montagnes. Le buisson ardent au même endroit : Exode 3:1-12. Un peu de verdure au bas de la montagne : usage de Chavouot (Rema, Ora’h ’Haïm 494:3) ;
//  - la date : un Chabbat, « tout le monde est d’accord » (Chabbat 86b) ; le 6 sivan selon les Sages, le 7 selon Rabbi Yossi, d’après qui Moché a ajouté un jour (86b-88a). L’arrivée est à Roch ’Hodech sivan pour les deux avis. Pirkei deRabbi Eliézer 41 et 46 rapportent un avis selon lequel c’était un vendredi.
//    Deux jours de séparation selon les Sages, trois selon Rabbi Yossi : le titre reprend donc le verset, « prêts pour le troisième jour » (19:11). « Demain, ce sera le grand jour », après le 5 sivan, suit les Sages et la date de Chavouot (voir Maguen Avraham, Ora’h ’Haïm 494) ;
//  - « Naassé venichma » et l’autel aux douze pierres : le 5 sivan, avant le don de la Torah, selon Rachi sur 24:1-4 ; après, selon le Ramban. Le jeu suit Rachi. Les pierres sont dressées par Moché (24:4) :
//    l’enfant l’aide, c’est une mise en scène. Les tribus sont dans l’ordre des naissances ;
//  - les deux couronnes : Chabbat 88a. Elles sont montrées comme deux cercles de lumière ;
//  - le réveil du camp par Moché : Pirkei deRabbi Eliézer 41 ; Chir haChirim Rabba 1:12 ; raison de la veillée de Chavouot : Maguen Avraham, Ora’h ’Haïm 494 (les trois textes ont été vérifiés sur Sefaria) ;
//  - la montagne soulevée : Chabbat 88a ; Rachi sur 19:17 donne d’abord le sens simple (« au pied de la montagne »). Le jeu ne dit pas la menace : il dit que le monde a besoin de la Torah (même page). « Par amour » : Rachi sur place ;
//  - le silence du monde : Chemot Rabba 29:9 ; les Dix Paroles dites d’un coup : Rachi sur 20:1 (Mekhilta) ; « voir les voix » : Rachi sur 20:15. Les lettres de feu dans le ciel sont une image du jeu ;
//  - ce que le peuple a entendu directement : les deux premières paroles, Rachi sur 19:19 et Makot 24a ; le Ramban et le Rambam l’expliquent autrement ;
//  - les douze mils et la rosée : Chabbat 88b. Le jeu ne dit pas que les âmes s’envolaient ;
//  - la place des Paroles sur les Tables (cinq et cinq) : Mekhilta ; d’autres avis au Yerouchalmi, Chekalim 6:1. Des Tables carrées : Bava Batra 14a. « Ne vole pas » vise, selon Rachi sur 20:13, celui qui vole une personne ;
//  - Moché et les anges : Chabbat 88b-89a ; le sentier dans la nuée : Yoma 4b et Rachi sur 24:18 ;
//  - l’aspect et la taille de la montagne, les habits, le camp et la place de chacun sont des choix de dessin ; Moché est montré de dos ou de loin.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SinaiGameCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // `type` : 'tell' on lit ; 'ask' une question (la bonne réponse d'abord) puis on lit ; 'gather' ramasser la manne ; 'place' toucher des endroits (`count`), puis on lit ; 'watch' on regarde (`last` secondes), puis on lit ;
    // 'walk' marcher jusqu'à la montagne ; 'gift' la longue scène ; 'ten' les Dix Paroles dans l'ordre. `view` : la vue ; `sky` : l'heure et le temps qu'il fait (js/app/sinai-game.js, js/sinaiGameScene.js).
    var CHAPTERS = [
        { id: 'road', name: 'En route', he: 'בַּמִּדְבָּר', text: 'L’eau amère, les palmiers et la manne', steps: [
            { id: 'mara', type: 'ask', view: 'mara', sky: 'day', title: 'L’eau de Mara', he: 'מָרָה', ref: 'Exode 15:23-25 ; Rachi', ask: 'Trois jours sans trouver d’eau ! Et ici, elle est amère. Que Hachem montre-t-Il à Moché ?', choices: ['Un morceau de bois à jeter dans l’eau', 'Un puits caché sous un rocher', 'Une rivière derrière la colline'], hint: 'Cela vient d’un arbre.', text: 'L’eau amère devient douce, et tout le monde boit. C’est aussi à Mara que le peuple a reçu ses premières mitsvot à étudier, comme le Chabbat.' },
            { id: 'elim', type: 'ask', view: 'elim', sky: 'day', title: 'Les sources d’Élim', he: 'אֵילִם', ref: 'Exode 15:27 ; Rachi', ask: 'À Élim, il y a douze sources et soixante-dix palmiers. À quoi correspondent ces nombres ?', choices: ['Aux douze tribus et aux soixante-dix anciens', 'Aux douze mois et aux soixante-dix semaines', 'À douze chameaux et à soixante-dix moutons'], hint: 'Pense aux familles d’Israël et à ceux qui les guident.', text: 'Une source pour chaque tribu, un palmier pour chacun des anciens : l’endroit semblait les attendre !' },
            { id: 'manna', type: 'gather', view: 'manna', sky: 'dawn', title: 'La manne', he: 'מָן', ref: 'Exode 16:14-31', text: 'Fine comme du givre, avec un goût de beignet au miel ! Certains en ont ramassé beaucoup, d’autres peu ; mais en la mesurant, chacun avait un omer, juste ce qu’il lui fallait. Et le vendredi, il y en avait le double, pour le Chabbat.' }
        ] },
        { id: 'camp', name: 'Face à la montagne', he: 'נֶגֶד הָהָר', text: 'Un seul cœur, et une grande promesse', steps: [
            { id: 'arrive', type: 'tell', view: 'arrive', sky: 'day', title: 'Le mont Sinaï', he: 'הַר סִינַי', ref: 'Exode 19:1-2 ; Rachi', act: 'Regarder la montagne', text: 'C’est le premier jour du mois de sivan. Israël campe face à la montagne, « comme un seul homme, d’un seul cœur » : cette fois, personne ne se dispute.' },
            { id: 'humble', type: 'ask', view: 'peaks', sky: 'day', title: 'La plus humble des montagnes', he: 'סִינַי', ref: 'Sota 5a ; Exode 3:1-12', ask: 'Autour, il y a des montagnes bien plus hautes. Pourquoi la Torah est-elle donnée sur le Sinaï ?', choices: ['Parce qu’il est petit et humble', 'Parce qu’il touche les étoiles', 'Parce qu’il est couvert d’or'], hint: 'Hachem aime ceux qui ne se vantent pas.', text: 'Hachem a laissé toutes les hautes montagnes et a choisi le Sinaï. C’est déjà là que Moché avait vu le buisson qui brûlait sans se consumer.' },
            { id: 'bounds', type: 'place', count: 7, view: 'bounds', sky: 'day', title: 'Prêts pour le troisième jour', he: 'וְהִגְבַּלְתָּ', ref: 'Exode 19:10-15', text: 'Personne ne doit monter sur la montagne, ni même la toucher. Dans le camp, chacun lave ses vêtements et se prépare, comme avant une très grande fête.' },
            { id: 'altar', type: 'place', count: 12, view: 'altar', sky: 'day', title: 'Douze pierres', he: 'שְׁתֵּים עֶשְׂרֵה מַצֵּבָה', ref: 'Exode 24:4', text: 'Moché s’est levé tôt. Il a construit un autel au pied de la montagne et a dressé douze pierres, une par tribu : aucune ne manque.' },
            { id: 'naasse', type: 'ask', view: 'crowns', sky: 'gold', title: '« Naassé venichma »', he: 'נַעֲשֶׂה וְנִשְׁמָע', ref: 'Exode 24:7 ; Chabbat 88a', ask: 'Moché lit le livre de l’Alliance devant tout le peuple. Que répondent-ils ?', choices: ['« Nous ferons et nous écouterons ! »', '« Explique d’abord, nous verrons ensuite »', '« Reviens nous voir demain »'], hint: 'Ils ont tellement confiance qu’ils disent oui tout de suite.', text: 'D’abord « nous ferons », et seulement après « nous écouterons » : quelle confiance ! Le Talmud raconte que chacun a reçu deux couronnes, une pour chaque mot.' }
        ] },
        { id: 'morning', name: 'Le grand matin', he: 'מַעֲמַד הַר סִינַי', text: 'Le tonnerre, le feu, puis le silence', steps: [
            { id: 'wake', type: 'place', count: 6, view: 'wake', sky: 'night', title: 'Debout !', he: 'קוּמוּ', ref: 'Midrach, Pirkei deRabbi Eliézer 41', text: 'Le Midrach raconte que le peuple dormait encore, et que Moché est passé dans le camp pour le réveiller. C’est pour cela que beaucoup étudient la Torah toute la nuit de Chavouot.' },
            { id: 'storm', type: 'watch', last: 17, view: 'storm', sky: 'storm', title: 'La montagne tremble', he: 'קֹלֹת וּבְרָקִים', ref: 'Exode 19:16-19', act: 'Suivre Moché', text: 'Le tonnerre, les éclairs, une nuée épaisse, et le son d’un chofar. D’habitude, un son qui dure faiblit ; celui-ci devient de plus en plus fort !' },
            { id: 'walk', type: 'walk', view: 'walk', sky: 'storm', title: 'Hors du camp', he: 'וַיּוֹצֵא מֹשֶׁה', ref: 'Exode 19:17 ; Rachi', text: 'Tout le peuple est là : les hommes, les femmes et les enfants. Rachi dit que la Présence de Hachem venait à leur rencontre, comme un fiancé va vers sa fiancée.' },
            { id: 'lift', type: 'watch', last: 15, view: 'lift', sky: 'storm', title: 'Sous la montagne', he: 'הַר כְּגִיגִית', ref: 'Chabbat 88a', act: 'Écouter', text: 'Le Talmud raconte que la montagne s’est soulevée au-dessus du peuple, comme une grande cuve retournée : sans la Torah, le monde ne peut pas tenir. Bien plus tard, au temps d’Esther, le peuple l’a acceptée de nouveau, cette fois par amour.' },
            { id: 'gift', type: 'gift', view: 'gift', sky: 'fire', title: 'Le don de la Torah', he: 'מַתַּן תּוֹרָה', ref: 'Exode 20:1-15 ; Chabbat 86b', text: 'Ce jour-là, on a entendu des paroles, mais on n’a vu aucune image : « rien qu’une voix » (Deutéronome 4:12). C’était un Chabbat : le 6 sivan, ou le 7 selon Rabbi Yossi.' },
            { id: 'far', type: 'ask', view: 'far', sky: 'fire', title: 'Trop fort pour nous', he: 'וַיַּעַמְדוּ מֵרָחֹק', ref: 'Exode 20:15-17 ; Chabbat 88b', ask: 'Le peuple a tellement tremblé qu’il a reculé très loin. Que demande-t-il à Moché ?', choices: ['« Parle-nous, toi, et nous écouterons »', '« Ramène-nous en Égypte »', '« Fais taire la montagne »'], hint: 'Le peuple veut entendre la Torah, mais plus doucement.', text: '« Soyez sans crainte ! » répond Moché. Le Talmud raconte qu’une rosée a redonné des forces à tout le monde. Les deux premières paroles, le peuple les a entendues directement ; Moché a transmis les autres (Makot 24a).' }
        ] },
        { id: 'words', name: 'Les Dix Paroles', he: 'עֲשֶׂרֶת הַדִּבְּרוֹת', text: 'Les deux Tables, et Moché dans la nuée', steps: [
            { id: 'ten', type: 'ten', view: 'ten', sky: 'after', title: 'Les deux Tables', he: 'שְׁנֵי לֻחֹת', ref: 'Exode 20:2-14', text: 'La première Table parle surtout de ce qui nous lie à Hachem ; la seconde, de ce qui nous lie aux autres. « Souviens-toi » et « garde » le Chabbat ont été dits en une seule parole, ce qu’aucune bouche humaine ne peut faire (Chevouot 20b).' },
            { id: 'cloud', type: 'watch', last: 11, view: 'path', sky: 'after', title: 'Moché entre dans la nuée', he: 'בְּתוֹךְ הֶעָנָן', ref: 'Exode 24:18 ; Yoma 4b', act: 'Et au ciel ?', text: 'Hachem lui ouvre un sentier au milieu de la nuée. Moché reste sur la montagne quarante jours et quarante nuits, pour apprendre toute la Torah.' },
            { id: 'angels', type: 'ask', view: 'heaven', sky: 'heaven', title: 'La réponse de Moché', he: 'תּוֹרָה מִן הַשָּׁמַיִם', ref: 'Chabbat 88b-89a', ask: 'Les anges voudraient garder la Torah au ciel. Que leur répond Moché ?', choices: ['« Avez-vous un père et une mère à honorer ? »', '« Je cours plus vite que vous ! »', '« Je vous la rendrai demain »'], hint: 'Pense à une des Dix Paroles qui n’a pas de sens pour un ange.', text: 'Les anges n’ont pas de parents, ne travaillent pas et ne sont pas jaloux : la Torah est faite pour nous, sur la terre. Les anges sont d’accord, et deviennent les amis de Moché.' },
            { id: 'today', type: 'tell', view: 'today', sky: 'dawn', title: 'Et toi aussi', he: 'וְאֵת אֲשֶׁר אֵינֶנּוּ פֹּה', ref: 'Deutéronome 29:13-14 ; Rachi', act: 'Terminer', text: 'L’Alliance n’est pas seulement pour ceux qui étaient là : elle est aussi pour ceux qui n’étaient pas encore nés. Chaque matin, en disant la bénédiction de la Torah, pense au Sinaï : c’est à toi qu’elle est donnée.' }
        ] }
    ];

    // Les douze tribus, dans l'ordre des naissances.
    var TRIBES = [
        { name: 'Ruben', he: 'רְאוּבֵן' }, { name: 'Siméon', he: 'שִׁמְעוֹן' }, { name: 'Lévi', he: 'לֵוִי' }, { name: 'Yéhouda', he: 'יְהוּדָה' }, { name: 'Dan', he: 'דָּן' }, { name: 'Nephtali', he: 'נַפְתָּלִי' },
        { name: 'Gad', he: 'גָּד' }, { name: 'Acher', he: 'אָשֵׁר' }, { name: 'Issakhar', he: 'יִשָּׂשכָר' }, { name: 'Zabulon', he: 'זְבוּלֻן' }, { name: 'Joseph', he: 'יוֹסֵף' }, { name: 'Benjamin', he: 'בִּנְיָמִין' }
    ];

    // La longue scène du don de la Torah, en secondes depuis son début. `kind` : ce que l'on voit ('fire' le feu monte ; 'hush' tout se tait ; 'all' les paroles ensemble ; 'word' des lettres de feu ; 'voices' les voix que l'on voit).
    var GIFT = [
        { at: 0, kind: 'fire', text: 'Toute la montagne est en feu, et le feu monte jusqu’au cœur du ciel.', ref: 'Deutéronome 4:11' },
        { at: 8, kind: 'hush', text: 'Et soudain, tout se tait. Aucun oiseau ne chante, aucun bœuf ne mugit, le monde entier fait silence.', ref: 'Midrach, Chemot Rabba 29:9' },
        { at: 17, kind: 'all', text: 'Les Dix Paroles sont dites toutes ensemble, en un instant. Aucune bouche ne peut parler ainsi !', ref: 'Exode 20:1 ; Rachi' },
        { at: 26, kind: 'word', word: 'אנכי', text: '« Je suis l’Éternel, ton Dieu, qui t’ai fait sortir du pays d’Égypte. »', ref: 'Exode 20:2' },
        { at: 36, kind: 'word', word: 'לא יהיה', text: '« Tu n’auras point d’autre dieu que moi. »', ref: 'Exode 20:3' },
        { at: 45, kind: 'voices', text: 'Et tout le peuple voit les voix.', ref: 'Exode 20:15 ; Rachi' }
    ];
    var GIFT_END = 54;
    function giftAt(t) { for (var k = GIFT.length - 1; k > 0; k--) if (t >= GIFT[k].at) return k; return 0; }

    // Les Dix Paroles : les premiers mots de chacune, en hébreu, et ce qu'elles demandent, avec des mots d'enfant. `hint` : si l'on se trompe.
    var TEN = [
        { he: 'אָנֹכִי', name: 'Je suis Hachem, ton Dieu', hint: 'Tout commence par Celui qui nous a fait sortir d’Égypte.' },
        { he: 'לֹא יִהְיֶה', name: 'Pas d’autres dieux', hint: 'Après « Je suis Hachem », il n’y a de place pour personne d’autre.' },
        { he: 'לֹא תִשָּׂא', name: 'Ne dis pas Son Nom pour rien', hint: 'Il s’agit de ce que l’on dit avec la bouche.' },
        { he: 'זָכוֹר', name: 'Souviens-toi du Chabbat', hint: 'C’est un jour de la semaine.' },
        { he: 'כַּבֵּד', name: 'Honore ton père et ta mère', hint: 'La dernière de la première Table se passe à la maison.' },
        { he: 'לֹא תִּרְצָח', name: 'Ne tue pas', hint: 'La seconde Table commence par ce qu’il y a de plus précieux : la vie.' },
        { he: 'לֹא תִּנְאָף', name: 'Sois fidèle dans le mariage', hint: 'Il s’agit d’un mari et de sa femme.' },
        { he: 'לֹא תִּגְנֹב', name: 'Ne vole pas', hint: 'Ce qui est à l’autre reste à l’autre.' },
        { he: 'לֹא תַעֲנֶה', name: 'Pas de faux témoignage', hint: 'Il faut dire la vérité au tribunal.' },
        { he: 'לֹא תַחְמֹד', name: 'N’envie pas ce qui est aux autres', hint: 'La dernière se passe dans le cœur.' }
    ];
    // Les cartes proposées pour la parole `k` : la bonne et deux autres, d'abord parmi celles qui restent à poser, mélangées.
    function tenCards(k, random) {
        var r = random || Math.random, later = [], before = [], n;
        for (n = 0; n < TEN.length; n++) if (n !== k) (n > k ? later : before).push(n);
        var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
        return shuffle([k].concat(shuffle(later).concat(shuffle(before)).slice(0, 2)));
    }
    function ten() { return { k: 0, clean: true, right: 0 }; }
    // Rend true (posée), false (à refaire), null (fini).
    function tenPick(g, n) { if (g.k >= TEN.length) return null; if (n !== g.k) { g.clean = false; return false; } if (g.clean) g.right++; g.clean = true; g.k++; return true; }

    // La manne : `need` endroits à toucher, parmi `spots`, avant que le soleil ne la fasse fondre (Exode 16:21).
    var MANNA = { need: 8, spots: 11, time: 26 };

    function create(chapter) { return { chapter: chapter, i: 0, phase: 'do', wrong: false, results: [] }; }
    function step(g) { return CHAPTERS[g.chapter].steps[g.i]; }
    // Ce que l'étape rapporte : une question ou la manne, 1 ; les Dix Paroles, 10 ; le reste ne compte pas.
    function worth(s) { return s.type === 'ask' || s.type === 'gather' ? 1 : s.type === 'ten' ? TEN.length : 0; }
    function total(chapter) { return CHAPTERS[chapter].steps.reduce(function (n, s) { return n + worth(s); }, 0); }
    function finish(g, points) { var s = step(g), full = worth(s), got = full ? Math.min(full, Number(points)) : 0; g.results.push({ id: s.id, right: got === full, points: got }); g.phase = 'show'; }
    function answer(g, n) { if (g.phase !== 'do') return null; if (n !== 0) { g.wrong = true; return false; } finish(g, g.wrong ? 0 : 1); return true; }
    function next(g) { g.i++; g.wrong = false; g.phase = g.i >= CHAPTERS[g.chapter].steps.length ? 'done' : 'do'; return g.phase; }
    function score(g) { return g.results.reduce(function (n, r) { return n + r.points; }, 0); }

    return { CHAPTERS: CHAPTERS, TRIBES: TRIBES, GIFT: GIFT, GIFT_END: GIFT_END, giftAt: giftAt, TEN: TEN, tenCards: tenCards, ten: ten, tenPick: tenPick, MANNA: MANNA, create: create, step: step, worth: worth, total: total, finish: finish, answer: answer, next: next, score: score };
}));
