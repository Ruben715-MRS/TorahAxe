// Téfilines : la pose pas à pas et les halakhot, selon le rite (séfarade, ashkénaze, 'Habad), et la géométrie du miroir (caméra selfie).
// Pur : testable sous `npm test`. L'écran est js/app/tefilin.js.
// Sources des consignes par rite : les textes de TorahAxe eux-mêmes (data/siddur/chacharit-tefilin.json, data/siddur/ashkenaz/chacharit-talit-tefilin.json,
// data/siddur/habad/chacharit-tefilin.json) : une bénédiction pour les deux téfilines chez les séfarades et en 'Habad (« ויכוין לפטור גם את של ראש »,
// la seconde seulement si l'on a parlé entre les deux), deux bénédictions et « Baroukh chem » chez les ashkénazes ; les trois tours du majeur d'après le
// siddour 'Habad. Le reste : Choulhan Aroukh, Ora'h 'Haïm 25 à 45, et Kitsour Choulhan Aroukh 10.
// À RELIRE PAR UN RAV : tout ce qui porte `review: true` (champ caché, jamais affiché). Ruben fournira ses propres halakhot : elles remplaceront HALAKHOT.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TefilinCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    var RITES = ['sefarade', 'ashkenaze', 'habad'];
    function normRite(r) { return RITES.indexOf(r) >= 0 ? r : 'sefarade'; }

    // La section du Siddour où se trouvent la mise des téfilines et ses bénédictions, dans chaque rite.
    var SIDDUR_SECTION = { sefarade: 'chacharit-tefilin', ashkenaze: 'chacharit-talit-tefilin', habad: 'chacharit-tefilin' };
    var SIDDUR_SECTIONS = ['chacharit-tefilin', 'chacharit-talit-tefilin'];

    var BLESSINGS = {
        haniah: {
            title: 'Bénédiction sur la téfila du bras',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהָנִיחַ תְּפִלִּין.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou léhaniah téfilin.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné de mettre les téfilines.'
        },
        mitsvat: {
            title: 'Bénédiction sur la téfila de la tête',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל מִצְוַת תְּפִלִּין.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou al mitsvat téfilin.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as donné le commandement des téfilines.'
        },
        chem: {
            title: 'Une fois la téfila de la tête serrée',
            he: 'בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד.',
            tr: 'Baroukh chem kévod malkhouto léolam vaèd.',
            fr: 'Béni soit le nom de la gloire de Son règne à tout jamais.'
        },
        erastikh: {
            title: 'En enroulant le majeur',
            he: 'וְאֵרַשְׂתִּיךְ לִי לְעוֹלָם, וְאֵרַשְׂתִּיךְ לִי בְּצֶדֶק וּבְמִשְׁפָּט וּבְחֶסֶד וּבְרַחֲמִים. וְאֵרַשְׂתִּיךְ לִי בֶּאֱמוּנָה, וְיָדַעַתְּ אֶת יְהֹוָה.',
            tr: 'Véérastikh li léolam, véérastikh li bétsédek ouvmichpat ouv\'héssed ouvra\'hamim. Véérastikh li béémouna, véyada\'at èt Adonaï.',
            fr: 'Je te fiancerai à Moi pour toujours, Je te fiancerai à Moi par la justice et le droit, par la bonté et la miséricorde. Je te fiancerai à Moi par la fidélité, et tu connaîtras l\'Éternel (Hochéa 2, 21-22).'
        }
    };

    // Les étapes de la pose. `art` : le schéma dessiné par l'écran ; `bless` : les bénédictions de l'étape (clés de BLESSINGS) ; `src` : la source affichée.
    function steps(rite) {
        var r = normRite(rite);
        var oneBlessing = r !== 'ashkenaze';
        var list = [];
        list.push({
            id: 'prepare', art: 'bag', title: 'Avant de commencer',
            items: [
                'On met d\'abord le talit, puis les téfilines.',
                'Rien ne doit séparer les téfilines de la peau ou des cheveux : retirez montre et bracelet du bras, relevez la manche.',
                'Rangez-les dans l\'étui de sorte que la téfila du bras sorte la première : on ne passe pas devant une mitsva pour en prendre une autre.',
                r === 'sefarade'
                    ? 'On met la téfila du bras assis, et celle de la tête debout (usage tiré du Zohar).'
                    : 'On met les deux téfilines debout.',
                'On pense en les mettant que l\'Éternel nous a ordonné de porter ces quatre passages de la Torah, qui parlent de Son unité et de la sortie d\'Égypte.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:1-2, 25:11 et 27:4', review: true
        });
        list.push({
            id: 'arm', art: 'arm', title: 'La téfila du bras (chel yad)',
            items: [
                'Un droitier la met sur le bras gauche ; un gaucher, sur le bras droit (le bras le plus faible).',
                'Le boîtier se pose sur le muscle (le biceps), dans la moitié du bas du haut du bras : ni sur le coude, ni dans la moitié du haut.',
                'Il est légèrement incliné vers le corps, pour être face au cœur quand le bras est baissé.',
                'Le nœud en forme de yod (י) touche le boîtier, du côté du corps.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:1-2 et 27:6', review: true
        });
        list.push({
            id: 'bless-arm', art: null, title: 'La bénédiction, puis serrer',
            items: [
                'Le boîtier en place, avant de serrer la lanière, on dit la bénédiction.',
                oneBlessing
                    ? 'On pense en la disant à la téfila de la tête aussi : cette bénédiction vaut pour les deux.'
                    : 'Elle porte sur la téfila du bras ; celle de la tête aura sa propre bénédiction.',
                'Puis on serre la lanière, sans déplacer le nœud du boîtier.',
                'Dès la bénédiction, on ne parle plus jusqu\'à ce que la téfila de la tête soit en place.'
            ],
            bless: ['haniah'],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:8-9', review: true
        });
        list.push({
            id: 'wrap', art: 'wrap', title: 'Les sept tours de l\'avant-bras',
            items: [
                'On enroule la lanière sept fois autour de l\'avant-bras, entre le coude et le poignet.',
                r === 'ashkenaze'
                    ? 'Usage ashkénaze : on enroule vers l\'extérieur, en éloignant la lanière du corps.'
                    : 'On enroule vers l\'intérieur, en ramenant la lanière vers le corps.',
                'On garde le reste de la lanière autour de la paume, pour la main plus tard.'
            ],
            src: 'Rema, Ora\'h \'Haïm 27:8 ; usages des communautés', review: true
        });
        var headItems = [
            'Le bas du boîtier se pose au-dessus de la racine des cheveux, jamais sur le front. Si l\'on a perdu ses cheveux, on se repère à leur racine d\'origine.',
            'Pas plus haut que l\'endroit où le crâne d\'un nourrisson est encore mou (la fontanelle).',
            'Le boîtier est centré, dans l\'axe du nez, entre les yeux.',
            'Derrière, le nœud (en forme de dalèt, ד) se place au milieu, en haut de la nuque, sur la base du crâne : pas sur le cou.',
            'Les deux lanières retombent devant, sur les épaules, face noire vers l\'extérieur.'
        ];
        if (r === 'ashkenaze') headItems.splice(4, 0, 'Une fois le boîtier posé, avant de serrer, on dit la bénédiction sur la téfila de la tête ; une fois serré, « Baroukh chem ».');
        else headItems.splice(4, 0, 'Pas de nouvelle bénédiction : la première valait pour les deux. Si l\'on a parlé entre les deux, on dit sur la tête « al mitsvat téfilin » (demandez à votre rabbin).');
        list.push({
            id: 'head', art: 'head', title: 'La téfila de la tête (chel roch)',
            items: headItems,
            bless: r === 'ashkenaze' ? ['mitsvat', 'chem'] : [],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:9, 27:9-11', review: true
        });
        list.push({ id: 'back', art: 'back', title: 'Vérifier le nœud derrière', items: [
            'Le nœud est au centre, juste au-dessus de la nuque, sur l\'os du crâne.',
            'La lanière fait le tour de la tête sans glisser : bien serrée, sans écart avec la tête.',
            'Pour le voir, demandez à quelqu\'un de regarder, ou utilisez la caméra arrière dans l\'onglet Miroir.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:10', review: true });
        list.push({
            id: 'hand', art: 'hand', title: 'La main',
            items: r === 'sefarade' ? [
                'On défait les tours de la paume, puis on enroule la lanière trois fois autour du majeur, et le reste autour de la main.',
                'Le détail des tours de la main varie selon les communautés : suivez l\'usage de la vôtre.'
            ] : [
                'On enroule la lanière trois fois autour du majeur : un tour sur la phalange du milieu, deux sur celle du bas.',
                'Le reste de la lanière s\'enroule autour de la paume, et on l\'attache.'
            ].concat(r === 'ashkenaze' ? ['On dit en même temps les versets « Véérastikh li ».'] : []),
            bless: r === 'ashkenaze' ? ['erastikh'] : [],
            src: r === 'habad' ? 'Siddour \'Habad (Tehilat Hachem)' : 'Usages des communautés', review: true
        });
        list.push({
            id: 'after', art: 'siddur', title: 'Ensuite, et pour les retirer',
            items: [
                'Une fois les téfilines en place, on lit les passages « Kadech » et « Véhaya ki yéviakha » (dans le Siddour).',
                'Pendant le Chéma, on touche la téfila du bras à « oukchartam léot al yadékha », puis celle de la tête à « véhayou létotafot ben énékha », et on embrasse ses doigts.',
                'À la fin de la prière, on les retire dans l\'ordre inverse : les tours de la main, puis la tête, puis le bras. Le jour de Roch \'Hodech, avant Moussaf.',
                r === 'habad'
                    ? 'En \'Habad, on met ensuite les téfilines de Rabbénou Tam, sans bénédiction.'
                    : 'Certains mettent aussi les téfilines de Rabbénou Tam : demandez à votre rabbin.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:13, 28:1-2, 34:2', review: true
        });
        return list;
    }

    // Les halakhot : des questions courtes, une réponse par ligne.
    function halakhot(rite) {
        var r = normRite(rite);
        var holHamoed = r === 'ashkenaze'
            ? 'À Hol Hamoed, l\'usage varie : beaucoup ne les mettent pas (surtout en Israël), d\'autres les mettent, parfois sans bénédiction. Suivez l\'usage de votre communauté.'
            : r === 'habad' ? 'En \'Habad, on ne les met pas à Hol Hamoed.' : 'Usage séfarade : on ne les met pas à Hol Hamoed.';
        return [
            { id: 'who', title: 'Qui les met ?', items: [
                'Les hommes, chaque jour de semaine, à partir de la bar mitsva (13 ans).',
                'Beaucoup de garçons commencent un peu avant pour s\'entraîner, selon l\'usage de leur famille.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 37:3', review: true },
            { id: 'when', title: 'Quand ?', zmanim: true, items: [
                'Le matin, à partir de Michéyakir (l\'heure « Talit & Téfilines » des Horaires).',
                'Idéalement, on les porte pendant le Chéma et l\'Amida de Chaharit.',
                'Si on ne les a pas mis le matin, on peut encore les mettre jusqu\'au coucher du soleil, et dire le Chéma avec.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:4, 30:1-2', review: true },
            { id: 'not', title: 'Quand ne les met-on pas ?', items: [
                'Ni le Chabbat, ni les jours de fête.',
                holHamoed,
                'Le 9 Av, on ne les met pas le matin : on les met à Minha.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 31:1-2, 555:1', review: true },
            { id: 'order', title: 'Dans quel ordre ?', items: [
                'On met le bras d\'abord, la tête ensuite ; on les retire dans l\'ordre inverse.',
                'On ne parle pas entre les deux. En cas de doute après une interruption, demandez à votre rabbin s\'il faut une bénédiction de plus.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:9, 28:2', review: true },
            { id: 'place', title: 'Les bonnes places, en bref', items: [
                'Bras : sur le biceps du bras faible, moitié du bas, incliné vers le cœur.',
                'Tête : tout le boîtier au-dessus de la racine des cheveux d\'origine, centré entre les yeux.',
                'Nœud de la tête : au centre, sur la base du crâne, pas sur le cou.',
                'Lanières : face noire vers l\'extérieur, bien serrées.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27', review: true },
            { id: 'nothing', title: 'Rien entre la peau et les téfilines', items: [
                'Ni manche, ni montre, ni pansement sous le boîtier ou sous la lanière qui l\'attache.',
                'Pour la tête, les cheveux eux-mêmes ne gênent pas ; la kippa se met derrière le boîtier, jamais dessous.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:4', review: true },
            { id: 'respect', title: 'Pendant qu\'on les porte', items: [
                'On garde l\'esprit sur elles : pas de plaisanterie ni de conversation futile.',
                'On ne dort pas avec, on ne prend pas de repas avec, et on les retire avant d\'aller aux toilettes.',
                'Si une téfila tombe par terre sans son étui, demandez à votre rabbin ce qu\'il convient de faire.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:1, 40:1, 43:1, 44:1', review: true },
            { id: 'check', title: 'Les faire vérifier', items: [
                'Achetez-les chez un sofer ou un vendeur de confiance : des téfilines bon marché sont souvent inaptes.',
                'Faites-les vérifier par un sofer régulièrement (beaucoup le font deux fois tous les sept ans), et aussi après une chute ou s\'ils ont été mouillés.',
                'Les boîtiers doivent rester bien carrés et noirs, comme la face noire des lanières.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:2, 33:1-3, 39:8 ; Michna Beroura 39', review: true }
        ];
    }

    // --- Le miroir (caméra selfie) -----------------------------------------------------------------------------------------------------------------
    // Deux repères réglables, en fraction de l'image (0 à 1) : `axis`, la ligne verticale entre les yeux ; `hair`, la racine des cheveux d'origine.
    // La caméra ne peut pas trouver seule la racine D'ORIGINE (un front dégarni la tromperait) : c'est l'utilisateur qui pose la ligne.
    var MIRROR_DEFAULT = { axis: 0.5, hair: 0.3 };
    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function normMirror(p) {
        p = p || {};
        var axis = typeof p.axis === 'number' && isFinite(p.axis) ? p.axis : MIRROR_DEFAULT.axis;
        var hair = typeof p.hair === 'number' && isFinite(p.hair) ? p.hair : MIRROR_DEFAULT.hair;
        return { axis: clamp(axis, 0.15, 0.85), hair: clamp(hair, 0.12, 0.75) };
    }
    // Les formes du calque pour une image de `w` × `h` pixels : l'ovale du visage, l'axe, la ligne des cheveux et la zone du boîtier (posée sur la ligne,
    // centrée sur l'axe, d'environ un quart de la largeur du visage : une téfila fait 3 à 4 cm, un visage 14 à 16 cm).
    function mirrorGuide(w, h, prefs) {
        var p = normMirror(prefs);
        var faceW = Math.min(w * 0.62, h * 0.46);
        var faceH = faceW * 1.32;
        var axisX = w * p.axis;
        var hairY = h * p.hair;
        var box = faceW * 0.24;
        return {
            axisX: axisX,
            hairY: hairY,
            oval: { cx: w / 2, cy: h * 0.5, rx: faceW / 2, ry: faceH / 2 },
            box: { x: axisX - box / 2, y: hairY - box - Math.max(2, h * 0.006), w: box, h: box },
            prefs: p
        };
    }

    return {
        RITES: RITES, SIDDUR_SECTION: SIDDUR_SECTION, SIDDUR_SECTIONS: SIDDUR_SECTIONS, BLESSINGS: BLESSINGS, MIRROR_DEFAULT: MIRROR_DEFAULT,
        normRite: normRite, steps: steps, halakhot: halakhot, normMirror: normMirror, mirrorGuide: mirrorGuide,
        siddurSection: function (rite) { return SIDDUR_SECTION[normRite(rite)]; }
    };
}));
