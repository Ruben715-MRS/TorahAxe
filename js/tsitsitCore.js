// Tsitsit : le grand et le petit talit, la confection et les nœuds, le fil abîmé, les halakhot. Pur : testable sous `npm test`. L'écran est js/app/tsitsit.js.
// Sources vérifiées en ligne (26 décembre 2026) : Choulhan Aroukh et Rema, Ora'h 'Haïm 8 à 18, 21 et 24 ; Kitsour Choulhan Aroukh 9 ; Michna Beroura 16:4 et 17:10
// (textes hébreux sur sefaria.org) ; chabad.org « Some Basic Laws of Tzitzith » (mesures en cm, fils coupés) ; torah-box.com (question 22282) et jewishlink.news (les nouages selon les usages).
// À RELIRE PAR UN RAV : tout ce qui porte `review: true` (champ caché, jamais affiché), en particulier le verdict du fil abîmé et les usages de nouage.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TsitsitCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var BLESSINGS = [
        { id: 'gadol', title: 'Sur le grand talit',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהִתְעַטֵּף בַּצִּיצִית.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou léhitatèf batsitsit.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné de nous envelopper de tsitsit.' },
        { id: 'katan', title: 'Sur le petit talit',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל מִצְוַת צִיצִית.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou al mitsvat tsitsit.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné la mitsva des tsitsit.' }
    ];

    // Les passages de la mitsva (chapitres et versets comptés depuis 1).
    var PASSAGES = [
        { label: 'La paracha des tsitsit', ref: 'Nombres 15:37-41', book: 'nombres', chapter: 15, from: 37, to: 41 },
        { label: 'Aux quatre coins', ref: 'Deutéronome 22:12', book: 'deuteronome', chapter: 22, from: 12, to: 12 }
    ];

    // --- Porter ------------------------------------------------------------------------------------------------------------------------------
    var WEAR = [
        { id: 'katan', art: 'katan', title: 'Le petit talit (talit katan)', items: [
            'Un vêtement à quatre coins, avec un tsitsit à chacun, porté toute la journée pour avoir la mitsva sous les yeux et s\'en souvenir.',
            'Taille : au moins trois quarts d\'ama (environ 36 cm) devant et autant derrière. Il est recommandé d\'avoir une ama (environ 48 cm) devant et une derrière, sans compter l\'encolure.',
            'Les côtés restent ouverts sur plus de la moitié de la longueur.',
            'On met deux tsitsit devant et deux derrière.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 8:4, 10:7, 16:1, 24:1 ; Michna Beroura 16:4', review: true },
        { id: 'gadol', art: 'gadol', title: 'Le grand talit (talit gadol)', items: [
            'Le châle de prière, mis le matin avant les téfilines.',
            'On vérifie les tsitsit, on le tient à deux mains, on dit la bénédiction debout, puis on s\'en couvre la tête et on s\'enveloppe.',
            'On reste ainsi enveloppé le temps de faire quatre amot, puis on laisse retomber deux tsitsit devant et deux derrière.',
            'Dans de nombreuses communautés ashkénazes, on ne le met qu\'à partir du mariage (coutume rapportée par le Maharil, dont la Michna Beroura s\'étonne). Suivez l\'usage de votre communauté.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 8:1-4, 8:9 ; Kitsour 9:8 ; Michna Beroura 17:10', review: true },
        { id: 'when', art: null, title: 'Quand bénir ?', bless: true, items: [
            'Le jour seulement : la nuit n\'est pas le temps de la mitsva. Le matin, on attend de pouvoir distinguer le bleu du blanc (l\'heure « Talit & Téfilines » des Horaires).',
            'Si l\'on met le petit talit puis aussitôt le grand, on ne bénit que sur le grand, en pensant aussi au petit.',
            'Si le petit talit a été mis longtemps avant, chez soi, on bénit de nouveau sur le grand à la synagogue.'
        ], passages: true, src: 'Choulhan Aroukh, Ora\'h \'Haïm 8:13, 18:1, 18:3 ; Kitsour 9:9', review: true }
    ];

    // Le grand talit selon l'usage séfarade : les cinq étapes et les deux erreurs de la planche « séder atifat talit » du siddour Ich Matslia'h, photographiée par Ruben (28 décembre 2026).
    // À RELIRE PAR UN RAV : « par-dessus l'épaule gauche » vient des photos de la planche, qui dit seulement « en arrière ».
    var GADOL_SEFARADE = [
        { id: 'gadol', art: 'atifa', title: 'Le grand talit (talit gadol)', items: [
            'Le châle de prière, mis le matin avant les téfilines. On vérifie d\'abord les tsitsit.',
            '1. Debout, tenez-le à deux mains devant vous et dites la bénédiction.',
            '2. Enveloppez-vous la tête seulement : le visage reste découvert.',
            '3. Rejetez les coins de droite en arrière, par-dessus l\'épaule gauche.',
            '4. Rejetez aussi les coins de gauche en arrière. Restez ainsi le temps de faire quatre amot (environ deux mètres).',
            '5. Laissez-le descendre sur le corps, deux tsitsit devant et deux derrière, et dites « Ma yakar ».'
        ], src: 'Siddour Ich Matslia\'h ; Choulhan Aroukh, Ora\'h \'Haïm 8:1-4', review: true },
        { id: 'gadol-no', art: null, title: 'Deux erreurs à éviter', items: [
            'Se couvrir aussi le visage : on n\'enveloppe que la tête.',
            'Porter le talit seulement autour du cou, les quatre tsitsit devant : on n\'est pas quitte de la mitsva, et la bénédiction est dite en vain.'
        ], src: 'Responsa Ich Matslia\'h, Ora\'h \'Haïm 5 ; Yé\'havé Da\'at V, 1', review: true }
    ];
    function wear(rite) { return rite === 'sefarade' ? WEAR.reduce(function (list, x) { return list.concat(x.id === 'gadol' ? GADOL_SEFARADE : [x]); }, []) : WEAR; }

    // --- Nouer -------------------------------------------------------------------------------------------------------------------------------
    // windings : le nombre de tours dans chacun des quatre intervalles, entre cinq doubles nœuds. groups : le découpage de ces tours (usage 'Habad).
    var CUSTOMS = [
        { id: 'ari', label: '7-8-11-13', windings: [7, 8, 11, 13],
            note: 'L\'usage le plus répandu (Ashkénazes et beaucoup de Séfarades). En tout 39 tours, la valeur de « Hachem é\'had » (l\'Éternel est Un).' },
        { id: 'sefarade', label: '10-5-6-5', windings: [10, 5, 6, 5],
            note: 'Dans des communautés séfarades (Maroc, Tunisie), 26 tours sur le petit talit et 39 sur le grand : les nombres sont les lettres du Nom de Dieu (youd, hé, vav, hé).' },
        { id: 'habad', label: '\'Habad', windings: [7, 8, 11, 13], groups: [[3, 3, 1], [2, 3, 3], [3, 3, 3, 2], [1, 3, 3, 3, 3]],
            note: 'Les mêmes 7-8-11-13 tours, resserrés par groupes de trois (les « houlyot ») tout au long du tsitsit.' }
    ];
    function customFor(rite) { return rite === 'habad' ? 'habad' : 'ari'; }
    // L'arête en spirale (usage séfarade) : à chaque tour, le chamach repasse sous le tour qu'il vient de faire. Avec 7-8-11-13 comme avec 10-5-6-5 (jewishlink.news, article sur les nouages ashkénaze, séfarade, 'Habad et yéménite,
    // et ajudaica.com, lus le 27 décembre 2026) ; 'Habad garde ses groupes. À RELIRE PAR UN RAV : l'arête, et son choix d'office pour le rite séfarade.
    function ridgeFor(rite, c) { return c.id !== 'habad' && (rite === 'sefarade' || c.id === 'sefarade'); }
    function withRidge(c, on) { return on && !c.groups ? Object.assign({}, c, { ridge: true }) : c; }
    var RIDGE_NOTE = 'Usage séfarade : à chaque tour, le chamach repasse sous le tour qu\'il vient de faire. Ces boucles forment une arête qui tourne autour du tsitsit.';
    function custom(id) { return CUSTOMS.filter(function (c) { return c.id === id; })[0] || CUSTOMS[0]; }

    // Couper les fils sans métal : Michna Beroura 11:61 (« avec les dents et non au couteau »), d'après Maguen Avraham 11:18 (Chla, Maté Moché) ; raison du fer : Kaf Ha'haïm ;
    // céramique ou plastique : sheilot.com ; valable après coup : hidabroot.org (lus le 27 décembre 2026). C'est un usage d'emblée, pas une interdiction.
    // À RELIRE PAR UN RAV : l'usage étendu au raccourcissement après les nœuds (certains ne le demandent que pour préparer les fils), et la céramique.
    var MAKE = [
        { id: 'buy', title: 'Ce qu\'il faut', items: [
            'Un vêtement à quatre coins carrés (non arrondis). La laine de mouton est recommandée : la mitsva s\'y applique sans aucun doute.',
            'Des fils filés et retordus exprès pour la mitsva (li\'chma) : achetez-les chez un vendeur de confiance, avec une certification.',
            'Pour chaque coin : quatre fils, dont un plus long (le chamach), qui servira à enrouler.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 9:6, 10:9, 11:1-2, 11:4 ; Kitsour 9:1', review: true },
        { id: 'hole', title: 'Le trou', items: [
            'Près du coin, à environ 4 à 6 cm de chacun des deux bords : plus haut, ce n\'est plus le « coin » ; plus bas, c\'est trop près du bord.',
            'On renforce souvent le coin et le trou par une pièce ou une surpiqûre.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 11:9-10 ; chabad.org', review: true },
        { id: 'tie', title: 'Nouer', items: [
            'Avant de passer les fils dans le trou, dites à voix haute « Léchem mitsvat tsitsit » (pour la mitsva des tsitsit), et gardez cette intention en nouant.',
            'Passez les quatre fils dans le trou et pliez-les : vous avez huit brins. Ils doivent être huit séparés avant de commencer à enrouler.',
            'Faites un double nœud, quatre brins contre quatre.',
            'Enroulez le chamach autour des sept autres (premier nombre de tours), puis refaites un double nœud. Recommencez trois fois : cinq doubles nœuds, quatre intervalles.',
            'La partie nouée fait environ un tiers de la longueur, les fils libres deux tiers. Après les nœuds, le tsitsit mesure au moins 12 largeurs de pouce (environ 24 cm).',
            'Pour raccourcir ou égaliser les fils, évitez d\'emblée les ciseaux et couteaux en métal. Prenez plutôt des ciseaux en céramique, ou coupez avec les dents. Le fer abrège la vie, les tsitsit la prolongent. Des fils coupés au métal restent valables, s\'ils gardent la bonne longueur.'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 11:4, 11:12-14, 14:2 ; Michna Beroura 11:61, 14:8 ; Kitsour 9:5-6', review: true },
        { id: 'tiers', title: 'Qui peut les attacher ?', items: [
            'Un Juif ; des tsitsit attachés par un non-Juif ne sont pas valables.',
            'Une femme peut les attacher selon le Choulhan Aroukh ; le Rema rapporte que certains demandent que ce soit un homme, et qu\'il est bon de le faire d\'emblée.',
            'On les attache sur un vêtement déjà terminé, à quatre coins : on ne prépare pas un tsitsit d\'avance sur un vêtement dispensé.'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 10:5, 14:1 ; Kitsour 9:6', review: true }
    ];

    // À dire avant de commencer. Michna Beroura 14:8 : d'emblée, avant de mettre les fils au vêtement, dire de sa bouche qu'on met tous ces tsitsit "léchem tsitsit".
    // À RELIRE PAR UN RAV : la formule "léchem mitsvat tsitsit", et une seule fois pour les quatre coins ("tous ces tsitsit").
    var INTENT = { id: 'intent', title: 'Dites votre intention', he: 'לְשֵׁם מִצְוַת צִיצִית', tr: 'Léchem mitsvat tsitsit',
        text: 'À dire à voix haute avant de passer les fils dans le trou : « Pour la mitsva des tsitsit ». Dites-le en pensant aux quatre coins.' };

    // Le premier double nœud, pas à pas, en 3D (js/app/tsitsit-knot.js). Chaque étape va d'un repère du mouvement au suivant (js/tsitsitKnotData.js, `marks`).
    // À RELIRE PAR UN RAV : le second nœud simple croisé dans l'autre sens (nœud plat). Le Choulhan Aroukh (11:14) dit de nouer deux fois, sans préciser le sens ;
    // et la répartition « quatre brins de dessus contre quatre de dessous » (Michna Beroura sur 11:13-14, à vérifier), qui laisse un bout de chaque fil de chaque côté.
    var KNOT_STEPS = [
        { id: 'split', title: 'Séparez les brins', text: 'Les quatre fils sont passés dans le trou et pliés : huit brins. Mettez à gauche les quatre qui sortent au-dessus du tissu, à droite les quatre du dessous.' },
        { id: 'cross', title: 'Croisez', text: 'Passez le groupe violet par-dessus le jaune.' },
        { id: 'under', title: 'Passez dessous', text: 'Rabattez le violet sous le jaune, puis faites-le ressortir vers le haut, par la boucle.' },
        { id: 'pull', title: 'Serrez', text: 'Tirez les deux groupes, chacun de son côté, jusqu\'à ce que le nœud arrive au bord du tissu, sans le froncer.' },
        { id: 'cross2', title: 'Croisez dans l\'autre sens', text: 'Le violet est maintenant à droite. Ramenez-le vers la gauche, encore par-dessus le jaune.' },
        { id: 'under2', title: 'Passez dessous', text: 'De nouveau, rabattez le violet sous le jaune et faites-le ressortir par la boucle.' },
        { id: 'pull2', title: 'Serrez', text: 'Tirez les deux groupes : le second nœud vient se poser contre le premier.' },
        { id: 'done', title: 'Le double nœud est fait', text: 'Quatre brins de chaque côté. Le chamach, plus long, est prêt pour les premiers tours.' }
    ];
    // La suite : les tours, puis les doubles nœuds 2 à 5 (js/tsitsitWindCore.js). À RELIRE PAR UN RAV : le sens des tours (par-dessus, puis de gauche à droite),
    // et le chamach remis à chaque fois avec le même groupe de quatre.
    var WIND_TEXTS = {
        wind: { title: 'Enroulez le chamach : {n} tours', text: 'Mettez le chamach à part et rassemblez les sept autres brins. Enroulez-le autour d\'eux, bien serré, puis remettez-le avec son groupe.' },
        groups: { title: 'Enroulez le chamach : {n} tours', text: 'Enroulez le chamach autour des sept autres brins, avec un petit espace entre les groupes de tours, puis remettez-le avec son groupe.' },
        ridge: { title: 'Enroulez le chamach : {n} tours', text: 'Faites un tour avec le chamach, passez son bout sous le début de ce tour, puis serrez. De tour en tour, l\'arête se forme en spirale. À la fin, remettez-le avec son groupe.' },
        knots: ['Deuxième double nœud', 'Troisième double nœud', 'Quatrième double nœud', 'Cinquième double nœud'],
        knot: 'Les mêmes gestes que pour le premier, quatre brins contre quatre, tout contre les tours.',
        end: { title: 'Le tsitsit est terminé', text: 'Cinq doubles nœuds et, entre eux, {a} tours. En vrai, la partie nouée fait environ un tiers de la longueur. Pour égaliser les fils, prenez des ciseaux en céramique, ou vos dents, plutôt qu\'une lame en métal.' }
    };
    // Toutes les étapes, pour un usage de nouage.
    function guide(c) {
        var list = KNOT_STEPS.map(function (s, k) { return { id: s.id, kind: 'first', mark: k, title: s.title, text: s.text }; });
        c.windings.forEach(function (n, i) {
            var w = c.groups ? WIND_TEXTS.groups : c.ridge ? WIND_TEXTS.ridge : WIND_TEXTS.wind;
            list.push({ id: 'wind' + i, kind: 'wind', i: i, n: n, title: w.title, text: w.text });
            list.push({ id: 'knot' + i, kind: 'knot', i: i + 1, title: WIND_TEXTS.knots[i], text: WIND_TEXTS.knot });
        });
        return [Object.assign({ kind: 'intent' }, INTENT)].concat(list, { id: 'end', kind: 'end', title: WIND_TEXTS.end.title, text: WIND_TEXTS.end.text, a: c.windings.join(', ') });
    }

    // --- Fil abîmé ---------------------------------------------------------------------------------------------------------------------------
    // Un tsitsit a huit brins pendants (quatre fils pliés en deux). On demande : une coupure au passage du trou ? combien de brins coupés ? reste-t-il à chacun
    // de quoi faire une boucle (kedé aniva, environ 8 cm) ? sinon, sont-ils sûrement de deux fils différents ?
    // Le verdict est prudent : dans le doute, 'ask' (montrer à un rav). null tant qu'une réponse manque.
    var STUB_CM = 8;
    var VERDICTS = {
        ok: { status: 'ok', title: 'Cachère', text: 'Ce tsitsit reste valable. Quand c\'est possible, il est bien de remplacer un fil coupé.' },
        ask: { status: 'ask', title: 'À montrer à un rav', text: 'Il y a un doute : ne dites pas de bénédiction sur ce vêtement avant d\'avoir demandé, ou remplacez le tsitsit.' },
        no: { status: 'no', title: 'Invalide', text: 'Il faut remplacer ce tsitsit avant de porter le vêtement avec bénédiction. Un seul tsitsit invalide suffit à invalider le vêtement entier.' }
    };
    function verdict(a) {
        a = a || {};
        if (typeof a.atHole !== 'boolean') return null;
        if (a.atHole) return VERDICTS.no;
        if (typeof a.torn !== 'number') return null;
        if (a.torn <= 1) return VERDICTS.ok;
        if (a.torn >= 3) return VERDICTS.ask;
        if (typeof a.stubs !== 'boolean') return null;
        if (a.stubs) return VERDICTS.ok;
        if (typeof a.sure !== 'boolean') return null;
        return a.sure ? VERDICTS.ok : VERDICTS.ask;
    }

    var CHECK_NOTES = [
        { id: 'before', title: 'Avant de bénir', items: [
            'On regarde les quatre tsitsit, les fils dans le trou et les nœuds, et on sépare les fils emmêlés.',
            'Si cette vérification faisait manquer la prière avec l\'assemblée, on n\'est pas obligé de la faire.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 8:7, 8:9 ; Kitsour 9:7', review: true },
        { id: 'untwist', title: 'Un brin détordu', items: [
            'La partie d\'un brin qui s\'est détordue compte comme coupée. Un nœud au bout de chaque brin l\'empêche de se défaire.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 11:3, 11:14 ; Kitsour 9:14', review: true },
        { id: 'cloth', title: 'Le vêtement', items: [
            'Un trou déchiré jusqu\'au bord, un coin détaché : ne recousez pas en gardant le tsitsit attaché. Il faut souvent le défaire et le rattacher : demandez avant.',
            'Si le trou s\'est seulement un peu rapproché du bord après la pose, le tsitsit reste valable.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 15:4-6 ; Kitsour 9:4, 9:6', review: true }
    ];

    // --- Halakhot ----------------------------------------------------------------------------------------------------------------------------
    var HALAKHOT = [
        { id: 'mitsva', title: 'La mitsva', items: [
            '« Vous le verrez et vous vous souviendrez de tous les commandements de l\'Éternel. »',
            'La valeur du mot tsitsit (600), plus les huit fils et les cinq nœuds, fait 613, le nombre des commandements.',
            'La Torah n\'oblige que celui qui porte un vêtement à quatre coins ; il est bon d\'en porter un exprès, toute la journée.'
        ], src: 'Nombres 15:39 ; Choulhan Aroukh, Ora\'h \'Haïm 24:1 ; Kitsour 9:1', review: true },
        { id: 'who', title: 'Qui y est obligé ?', items: [
            'Les hommes. Les femmes en sont dispensées, car la mitsva est liée au temps ; le Rema écrit qu\'elles ne la portent pas.',
            'Un garçon qui sait s\'envelopper (deux tsitsit devant, deux derrière) : son père lui en procure.'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 17:2-3', review: true },
        { id: 'garment', title: 'Quel vêtement ?', items: [
            'Un vêtement de laine de mouton ou de lin y est obligé par la Torah ; pour les autres matières, les avis sont partagés entre la Torah et les Sages.',
            'On ne mélange jamais la laine et le lin entre le vêtement et les fils.',
            'Un vêtement de plus de quatre coins reçoit quatre tsitsit, aux coins les plus éloignés.'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 9:1-2, 10:1', review: true },
        { id: 'colour', title: 'Blanc, et le tekhélet', items: [
            'La Torah demande aussi un fil de tekhélet (bleu). Son identification est débattue : la plupart portent des tsitsit entièrement blancs, certains ajoutent un fil teint.',
            'Sur un talit de couleur, certains Séfarades assortissent les fils ; les Ashkénazes les gardent toujours blancs.'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 9:5 ; chabad.org', review: true },
        { id: 'during', title: 'Pendant la prière', items: [
            'Pendant le Chéma, on tient les tsitsit dans la main gauche, contre le cœur.',
            'Beaucoup les regardent et les embrassent au passage « Vous les verrez ».'
        ], src: 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 24:2-4', review: true },
        { id: 'shabbat', title: 'Chabbat', items: [
            'Des tsitsit valables peuvent être portés dans le domaine public. S\'il en manque un ou que l\'un est invalide, on ne sort pas avec ce vêtement.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 13:1-2', review: true },
        { id: 'respect', title: 'Le respect', items: [
            'On évite que les tsitsit traînent par terre.',
            'On ne jette pas des fils ou un talit usés dans un endroit méprisant ; beaucoup les mettent à la guéniza.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 21:1-4', review: true }
    ];

    return { BLESSINGS: BLESSINGS, PASSAGES: PASSAGES, WEAR: WEAR, GADOL_SEFARADE: GADOL_SEFARADE, wear: wear, CUSTOMS: CUSTOMS, customFor: customFor, custom: custom, ridgeFor: ridgeFor, withRidge: withRidge, RIDGE_NOTE: RIDGE_NOTE, INTENT: INTENT, MAKE: MAKE, KNOT_STEPS: KNOT_STEPS, WIND_TEXTS: WIND_TEXTS, guide: guide, STUB_CM: STUB_CM, VERDICTS: VERDICTS, verdict: verdict, CHECK_NOTES: CHECK_NOTES, HALAKHOT: HALAKHOT };
}));
