// Téfilines : la pose pas à pas et les halakhot, selon le rite (séfarade, ashkénaze, 'Habad), et la géométrie du miroir (caméra selfie).
// Pur : testable sous `npm test`. L'écran est js/app/tefilin.js.
// Sources des consignes par rite : les textes de TorahAxe eux-mêmes (data/siddur/chacharit-tefilin.json, data/siddur/ashkenaz/chacharit-talit-tefilin.json,
// data/siddur/habad/chacharit-tefilin.json) : une bénédiction pour les deux téfilines chez les séfarades et en 'Habad (« ויכוין לפטור גם את של ראש »,
// la seconde seulement si l'on a parlé entre les deux), deux bénédictions et « Baroukh chem » chez les ashkénazes ; les trois tours du majeur d'après le
// siddour 'Habad. Le reste : Choulhan Aroukh, Ora'h 'Haïm 25 à 45, et Kitsour Choulhan Aroukh 10.
// Les halakhot séfarades et les précisions séfarades de la pose viennent du texte fourni par Ruben (décembre 2026). Sens d'enroulement : vers l'extérieur
// chez les séfarades (texte de Ruben) et en 'Habad, vers l'intérieur chez les ashkénazes.
// À RELIRE PAR UN RAV : tout ce qui porte `review: true` (champ caché, jamais affiché), en particulier les rites ashkénaze et 'Habad.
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
        var sef = r === 'sefarade';
        var oneBlessing = r !== 'ashkenaze';
        var list = [];
        list.push({
            id: 'prepare', art: 'bag', title: 'Avant de commencer',
            items: [
                'On met d\'abord le talit, puis les téfilines (ce qui est plus fréquent passe avant).',
                'Rien ne doit séparer les téfilines de la peau ou des cheveux : retirez montre et bracelet du bras, relevez la manche.',
                'Rangez-les dans l\'étui de sorte que la téfila du bras sorte la première : on ne passe pas devant une mitsva pour en prendre une autre.',
                sef
                    ? 'Selon Maran, on met la téfila du bras assis, et on se lève pour celle de la tête. Le Ben Ich \'Haï, selon la Kabbale, les met toutes deux debout ; Rav Ovadia Yossef garde la règle de Maran, tout en validant l\'usage de ceux qui suivent le Ben Ich \'Haï.'
                    : 'On met les deux téfilines debout.',
                'On pense en les mettant que l\'Éternel nous a ordonné de porter ces quatre passages de la Torah, qui parlent de Son unité et de la sortie d\'Égypte.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:1-2, 25:11 et 27:4', review: true
        });
        list.push({
            id: 'arm', art: 'arm', title: 'La téfila du bras (chel yad)',
            items: [
                sef
                    ? 'Sur le bras gauche pour un droitier. C\'est la main qui écrit qui compte : celui qui écrit de la main gauche la met sur le bras droit.'
                    : 'Un droitier la met sur le bras gauche ; un gaucher, sur le bras droit (le bras le plus faible).',
                'Le boîtier se pose sur le muscle (le biceps), dans la moitié du bas du haut du bras, au moins deux doigts au-dessus du pli du coude : ni sur le coude, ni dans la moitié du haut.',
                'Il est légèrement incliné vers le corps, pour être face au cœur quand le bras est baissé.',
                'Le nœud en forme de yod (י) touche le boîtier, du côté du corps.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:1-2 et 27:6', review: true
        });
        list.push({
            id: 'bless-arm', art: null, title: 'La bénédiction, puis serrer',
            items: [
                'Le boîtier en place, juste avant de serrer la lanière, on dit la bénédiction.',
                oneBlessing
                    ? 'On pense en la disant à la téfila de la tête aussi : cette bénédiction vaut pour les deux.'
                    : 'Elle porte sur la téfila du bras ; celle de la tête aura sa propre bénédiction.',
                'Puis on serre la lanière, sans déplacer le nœud du boîtier.',
                sef
                    ? 'Dès la bénédiction, on ne parle pas, et on ne fait même pas de signe, jusqu\'à ce que la téfila de la tête soit en place.'
                    : 'Dès la bénédiction, on ne parle plus jusqu\'à ce que la téfila de la tête soit en place.'
            ],
            bless: ['haniah'],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:8-10', review: true
        });
        list.push({
            id: 'wrap', art: 'wrap', title: 'Les sept tours de l\'avant-bras',
            items: [
                'On enroule la lanière sept fois autour de l\'avant-bras, entre le coude et le poignet.',
                r === 'ashkenaze'
                    ? 'Usage ashkénaze : on enroule vers l\'intérieur, en ramenant la lanière vers le corps.'
                    : sef
                        ? 'Selon la Kabbale et l\'usage séfarade, on enroule vers l\'extérieur ; certains usages d\'Afrique du Nord enroulent vers l\'intérieur. Suivez celui de votre famille.'
                        : 'En \'Habad, on enroule vers l\'extérieur, en éloignant la lanière du corps.',
                'On garde le reste de la lanière autour de la paume, pour la main plus tard.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:8 ; usages des communautés', review: true
        });
        var headItems = [
            'Le boîtier se pose au-dessus de la racine des cheveux : aucune partie du boîtier ni de sa base ne descend sur le front. Si l\'on a perdu ses cheveux, on se repère à leur racine d\'origine.',
            'Pas plus haut que l\'endroit où le crâne d\'un nourrisson est encore mou (la fontanelle).',
            'Le boîtier est centré, dans l\'axe du nez, entre les yeux.',
            'Derrière, le nœud (en forme de dalèt, ד) se place sur l\'os du crâne, à sa base, juste au-dessus du creux de la nuque, centré entre les oreilles : pas sur le cou.',
            sef
                ? 'Les deux lanières passent devant les épaules et descendent jusqu\'au nombril ou à la ceinture, face noire vers l\'extérieur sur toute leur longueur.'
                : 'Les deux lanières retombent devant, sur les épaules, face noire vers l\'extérieur.'
        ];
        if (r === 'ashkenaze') headItems.splice(4, 0, 'Une fois le boîtier posé, avant de serrer, on dit la bénédiction sur la téfila de la tête ; une fois serré, « Baroukh chem ».');
        else if (sef) headItems.splice(4, 0, 'Pas de nouvelle bénédiction : la première valait pour les deux, et en dire une seconde sans interruption serait une bénédiction en vain. Si l\'on a parlé entre les deux, voir l\'onglet Halakhot.');
        else headItems.splice(4, 0, 'Pas de nouvelle bénédiction : la première valait pour les deux. Si l\'on a parlé entre les deux, on dit sur la tête « al mitsvat téfilin » (demandez à votre rabbin).');
        list.push({
            id: 'head', art: 'head', title: 'La téfila de la tête (chel roch)',
            items: headItems,
            bless: r === 'ashkenaze' ? ['mitsvat', 'chem'] : [],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:9, 27:9-11', review: true
        });
        list.push({ id: 'back', art: 'back', title: 'Vérifier le nœud derrière', items: [
            'Le nœud est au centre, juste au-dessus du creux de la nuque, sur l\'os du crâne.',
            'La lanière fait le tour de la tête sans glisser : bien serrée, sans écart avec la tête.',
            'Pour le voir, demandez à quelqu\'un de regarder, ou utilisez la caméra arrière dans l\'onglet Miroir.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:10', review: true });
        list.push({
            id: 'hand', art: 'hand', title: 'La main',
            items: sef ? [
                'On défait les tours de la paume, puis on enroule la lanière autour de la paume et du majeur : trois tours sur le majeur.',
                'Les tours de la main forment les lettres du nom Chaddaï, selon la coutume de sa famille.'
            ] : [
                'On enroule la lanière trois fois autour du majeur : un tour sur la phalange du milieu, deux sur celle du bas.',
                'Le reste de la lanière s\'enroule autour de la paume, et on l\'attache.'
            ].concat(r === 'ashkenaze' ? ['On dit en même temps les versets « Véérastikh li ».'] : []),
            bless: r === 'ashkenaze' ? ['erastikh'] : [],
            src: r === 'habad' ? 'Siddour \'Habad (Tehilat Hachem)' : 'Choulhan Aroukh, Ora\'h \'Haïm 27:8 ; usages des communautés', review: true
        });
        list.push({
            id: 'after', art: 'siddur', title: 'Ensuite, et pour les retirer',
            items: [
                'Une fois les téfilines en place, on lit les passages « Kadech » et « Véhaya ki yéviakha » (dans le Siddour).',
                'Pendant le Chéma, on touche la téfila du bras à « oukchartam léot al yadékha », puis celle de la tête à « véhayou létotafot ben énékha », et on embrasse ses doigts.',
                sef
                    ? 'À la fin de la prière, on les retire debout : d\'abord les tours de la main, puis la téfila de la tête (de la main gauche), enfin celle du bras. Le jour de Roch \'Hodech, avant Moussaf. On les range dans leur pochette avant de plier le talit.'
                    : 'À la fin de la prière, on les retire dans l\'ordre inverse : les tours de la main, puis la tête, puis le bras. Le jour de Roch \'Hodech, avant Moussaf.',
                r === 'habad'
                    ? 'En \'Habad, on met ensuite les téfilines de Rabbénou Tam, sans bénédiction.'
                    : sef
                        ? 'Rabbénou Tam : voir l\'onglet Halakhot.'
                        : 'Certains mettent aussi les téfilines de Rabbénou Tam : demandez à votre rabbin.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:13, 28:1-2, 34:2', review: true
        });
        return list;
    }

    // Les halakhot : des questions courtes, une réponse par ligne. Séfarade : le texte fourni par Ruben (décembre 2026), d'après Maran (Choulhan Aroukh,
    // Ora'h 'Haïm 25 à 45), Rav Ovadia Yossef (Yabia Omer, Yé'havé Da'at, Halikhot Olam), le Ben Ich 'Haï, le Kaf Ha'Haïm et l'Or Létsion.
    var HALAKHOT_SEFARADE = [
        { id: 'who', title: 'À partir de quand ?', items: [
            'L\'obligation commence le jour de la bar mitsva (treize ans et un jour). C\'est une mitsva de la Torah, chaque jour de semaine.',
            'Certains habituent l\'enfant un à deux mois avant (coutume kabbalistique rapportée par le Ben Ich \'Haï). Rav Ovadia Yossef tranche qu\'il vaut mieux attendre le jour même de la bar mitsva, ou seulement quelques jours avant, pour éviter une bénédiction en vain ou un manque de concentration.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 37:3 ; Yé\'havé Da\'at II, 4', review: true },
        { id: 'when', title: 'À quelle heure ?', zmanim: true, items: [
            'Dès Michéyakir (quand on reconnaît une personne familière à quatre coudées, environ 45 à 55 minutes avant le lever du soleil : l\'heure « Talit & Téfilines » des Horaires), et jusqu\'au coucher du soleil.',
            'En cas de force majeure, après le coucher du soleil, on peut encore les mettre pendant le crépuscule (bein hachmachot), sans bénédiction.',
            'La nuit, il est interdit de les porter.',
            'On met d\'abord le talit gadol, puis les téfilines : ce qui est plus fréquent passe avant.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:1, 30:1-2', review: true },
        { id: 'not', title: 'Les jours où on ne les met pas', items: [
            'Chabbat et Yom Tov : il est strictement interdit de les porter.',
            '\'Hol Hamoed : selon Maran et le Zohar, il est interdit de les mettre, même sans bénédiction (Rav Ovadia Yossef, pour toutes les communautés séfarades). Une communauté marocaine qui a un ancien usage établi de les mettre sans bénédiction suit la coutume de ses pères.',
            'Le 9 Av : on ne les met pas à Cha\'harit ; on les met avec bénédiction à Min\'ha.',
            'L\'endeuillé (avel) ne les met pas le premier jour de son deuil.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 31:1-2, 38:5, 555:1', review: true },
        { id: 'blessing', title: 'Une seule bénédiction', items: [
            'Selon Maran et l\'Ari zal, on dit une seule bénédiction, « léhaniah téfilin », juste avant de serrer la téfila du bras. Elle vaut pour les deux téfilines.',
            'Contrairement à l\'usage ashkénaze (Rema), un séfarade ne dit jamais la seconde bénédiction (« al mitsvat téfilin ») s\'il n\'y a pas eu d\'interruption : ce serait une bénédiction en vain. On ne répond pas Amen quand on l\'entend d\'un officiant ashkénaze.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5', review: true },
        { id: 'interrupt', title: 'Entre le bras et la tête', items: [
            'Il est interdit de parler, et même de faire un signe, entre la pose du bras et celle de la tête.',
            'Selon Maran et Rav Ovadia Yossef, on ne s\'interrompt pas même pour répondre au Kaddich ou à la Kédoucha, sauf pour « Amen, yehé chémé rabba » et les versets principaux de la Kédoucha si l\'on risque de les manquer. Dans ce cas, on dit « al mitsvat téfilin » avant de poser la téfila de la tête.',
            'Si l\'on a parlé volontairement d\'un sujet profane, on dit « al mitsvat téfilin » avant de poser la téfila de la tête. Selon le Ben Ich \'Haï, on déplace aussi légèrement la téfila du bras et on redit « léhaniah téfilin ».'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:9-10', review: true },
        { id: 'posture', title: 'Assis ou debout ?', items: [
            'Maran : on met la téfila du bras assis, et on se lève pour mettre celle de la tête.',
            'Le Ben Ich \'Haï, selon la Kabbale, les met toutes deux debout. Rav Ovadia Yossef garde la règle de Maran, tout en validant l\'usage de ceux qui suivent le Ben Ich \'Haï.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:11', review: true },
        { id: 'place', title: 'Les bonnes places', items: [
            'Bras : sur le biceps du bras gauche pour un droitier, au moins deux doigts au-dessus du pli du coude, le boîtier légèrement incliné vers le cœur.',
            'Enroulement : après le nœud, sept tours complets sur l\'avant-bras (vers l\'extérieur selon la Kabbale et l\'usage séfarade, vers l\'intérieur selon certains usages d\'Afrique du Nord), puis autour de la paume et du majeur, avec trois tours sur le majeur qui forment les lettres du nom Chaddaï, selon la coutume familiale.',
            'Tête : strictement au-dessus de la racine des cheveux, là où le crâne d\'un nourrisson est mou, centré dans l\'axe du nez, entre les yeux. Aucune partie du boîtier ni de sa base (titoura) ne descend sur le front ; en cas de calvitie, on se repère à la racine d\'origine des cheveux.',
            'Nœud de la tête : sur l\'os occipital, à la base du crâne, juste au-dessus du creux de la nuque, centré entre les oreilles.',
            'Lanières : devant les épaules, jusqu\'au nombril ou à la ceinture, face noircie vers l\'extérieur sur toute leur longueur.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:1-11', review: true },
        { id: 'nothing', title: 'Rien entre la peau et les téfilines', items: [
            'Rien ne doit s\'interposer entre la peau et les boîtiers du bras et de la tête, ni sous les lanières qui serrent le biceps et la tête.',
            'Une kippa fine sous la lanière de la tête n\'est tolérée qu\'en cas de nécessité.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:4', review: true },
        { id: 'respect', title: 'Pendant qu\'on les porte', items: [
            'On garde le corps propre (gouf naki) et on évite toute distraction (hessa\'h hada\'at).',
            'Pendant le Chéma, quand la mitsva est mentionnée, on touche la téfila du bras puis celle de la tête, et on embrasse ses doigts.',
            'Il est formellement interdit d\'entrer aux toilettes en portant les téfilines, ou en les tenant à la main hors de leur étui fermé.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:1, 37:2, 43:1', review: true },
        { id: 'remove', title: 'Pour les retirer', items: [
            'On les retire debout : d\'abord les tours de la main, puis la téfila de la tête (de la main gauche, pour montrer son attachement à la mitsva), enfin celle du bras.',
            'On range les téfilines dans leur pochette avant de plier le talit gadol.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:2', review: true },
        { id: 'lefty', title: 'Gauchers', items: [
            'Celui qui écrit et fait ses tâches courantes de la main gauche met la téfila du bras sur le bras droit.',
            'Pour un ambidextre, ou celui qui écrit de la main droite mais se sert de la gauche pour la force, Maran tranche que la main qui écrit compte : on met toujours les téfilines sur le bras opposé à la main qui écrit.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:6', review: true },
        { id: 'bandage', title: 'Plâtre ou pansement', items: [
            'Si un pansement qu\'on ne peut pas retirer couvre une partie du biceps, on pose le boîtier sur une partie découverte du biceps (même un peu plus haut), avec bénédiction.',
            'Si tout le biceps est couvert, on pose la téfila du bras par-dessus le pansement, sans bénédiction, et on dit « al mitsvat téfilin » avant de poser celle de la tête.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:4 ; Yabia Omer II, 2', review: true },
        { id: 'rabbenou-tam', title: 'Les téfilines de Rabbénou Tam', items: [
            'Maran écrit que tout homme qui craint le Ciel devrait les porter après la prière, en lisant avec elles le Chéma et les passages « Kadech » et « Véhaya ki yéviakha ».',
            'Rav Ovadia Yossef encourage vivement cette pratique pour celui qui prie chaque jour avec régularité : on les met sans bénédiction, en veillant à bien distinguer les deux paires.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 34:2', review: true },
        { id: 'check', title: 'Les faire vérifier', items: [
            'Achetez-les chez un sofer ou un vendeur de confiance : des téfilines bon marché sont souvent inaptes.',
            'Faites-les vérifier par un sofer régulièrement (beaucoup le font deux fois tous les sept ans), et aussi après une chute ou s\'ils ont été mouillés.',
            'Les boîtiers doivent rester bien carrés et noirs, comme la face noire des lanières.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:2, 33:1-3, 39:8', review: true }
    ];

    function halakhot(rite) {
        var r = normRite(rite);
        if (r === 'sefarade') return HALAKHOT_SEFARADE;
        var holHamoed = r === 'ashkenaze'
            ? 'À Hol Hamoed, l\'usage varie : beaucoup ne les mettent pas (surtout en Israël), d\'autres les mettent, parfois sans bénédiction. Suivez l\'usage de votre communauté.'
            : 'En \'Habad, on ne les met pas à Hol Hamoed.';
        return [
            { id: 'who', title: 'Qui les met ?', items: [
                'Les hommes, chaque jour de semaine, à partir de la bar mitsva (13 ans).',
                'Beaucoup de garçons commencent un peu avant pour s\'entraîner, selon l\'usage de leur famille.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 37:3', review: true },
            { id: 'when', title: 'Quand ?', zmanim: true, items: [
                'Le matin, à partir de Michéyakir (l\'heure « Talit & Téfilines » des Horaires).',
                'Idéalement, on les porte pendant le Chéma et l\'Amida de Chaharit.',
                'Si on ne les a pas mis le matin, on peut encore les mettre jusqu\'au coucher du soleil, et dire le Chéma avec. La nuit, on ne les porte pas.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:4, 30:1-2', review: true },
            { id: 'not', title: 'Quand ne les met-on pas ?', items: [
                'Ni le Chabbat, ni les jours de fête.',
                holHamoed,
                'Le 9 Av, on ne les met pas le matin : on les met à Minha.',
                'L\'endeuillé (avel) ne les met pas le premier jour de son deuil.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 31:1-2, 38:5, 555:1', review: true },
            { id: 'order', title: 'Dans quel ordre ?', items: [
                'On met le bras d\'abord, la tête ensuite ; on les retire dans l\'ordre inverse.',
                'On ne parle pas entre les deux. En cas de doute après une interruption, demandez à votre rabbin s\'il faut une bénédiction de plus.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:9, 28:2', review: true },
            { id: 'place', title: 'Les bonnes places, en bref', items: [
                'Bras : sur le biceps du bras faible, moitié du bas, au moins deux doigts au-dessus du pli du coude, incliné vers le cœur.',
                'Tête : tout le boîtier au-dessus de la racine des cheveux d\'origine, centré entre les yeux.',
                'Nœud de la tête : au centre, sur la base du crâne, pas sur le cou.',
                'Lanières : face noire vers l\'extérieur, bien serrées.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27', review: true },
            { id: 'nothing', title: 'Rien entre la peau et les téfilines', items: [
                'Ni manche, ni montre, ni pansement sous le boîtier ou sous la lanière qui l\'attache.',
                'Pour la tête, les cheveux eux-mêmes ne gênent pas ; la kippa ne passe jamais sous le boîtier.'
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
    // `lift` : avec le suivi du visage, la racine des cheveux d'origine par rapport au haut du front que voit la caméra (en hauteur de visage ; + = plus haut).
    // Par défaut un peu au-dessus du point 10 du maillage, qui tombe souvent sur le haut du front plutôt que sur la racine des cheveux.
    var MIRROR_DEFAULT = { axis: 0.5, hair: 0.3, lift: 0.08 };
    var LIFT_MIN = -0.15, LIFT_MAX = 0.3;
    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function normMirror(p) {
        p = p || {};
        var axis = typeof p.axis === 'number' && isFinite(p.axis) ? p.axis : MIRROR_DEFAULT.axis;
        var hair = typeof p.hair === 'number' && isFinite(p.hair) ? p.hair : MIRROR_DEFAULT.hair;
        var lift = typeof p.lift === 'number' && isFinite(p.lift) ? p.lift : MIRROR_DEFAULT.lift;
        return { axis: clamp(axis, 0.15, 0.85), hair: clamp(hair, 0.12, 0.75), lift: clamp(lift, LIFT_MIN, LIFT_MAX) };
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

    // --- Le suivi du visage (MediaPipe Face Landmarker, 468 points) -----------------------------------------------------------------------------
    // Les points utiles du maillage : le haut du front (10), le menton (152), les bords du visage (234 et 454), les coins extérieurs des yeux (33 et 263)
    // et l'arête du nez entre les yeux (168).
    var LANDMARKS = { top: 10, chin: 152, right: 234, left: 454, eyeR: 33, eyeL: 263, between: 168 };
    function pickLandmarks(list) {
        if (!list || list.length < 455) return null;
        var out = {};
        for (var k in LANDMARKS) {
            var q = list[LANDMARKS[k]];
            if (!q || !isFinite(q.x) || !isFinite(q.y)) return null;
            out[k] = { x: q.x, y: q.y };
        }
        return out;
    }

    // De l'image de la caméra (vw × vh, points de 0 à 1) à la scène (W × H) où la vidéo est affichée « object-fit: cover » ; `mirrored` : selfie retourné.
    function coverMap(vw, vh, W, H, mirrored) {
        var s = Math.max(W / vw, H / vh);
        var ox = (W - vw * s) / 2, oy = (H - vh * s) / 2;
        return function (q) {
            var x = ox + q.x * vw * s;
            return { x: mirrored ? W - x : x, y: oy + q.y * vh * s };
        };
    }

    // Le calque suivi, en pixels de la scène, depuis les points du visage déjà placés sur la scène (`pts` : top, chin, left, right, eyeL, eyeR, between).
    // `lift` : la racine des cheveux réglée par l'utilisateur. Le boîtier est un carré posé sur cette ligne, dans l'axe du visage, tourné avec la tête.
    function faceGuide(pts, lift) {
        var l = clamp(typeof lift === 'number' && isFinite(lift) ? lift : 0, LIFT_MIN, LIFT_MAX);
        var ux = pts.top.x - pts.chin.x, uy = pts.top.y - pts.chin.y;
        var faceH = Math.sqrt(ux * ux + uy * uy);
        if (!(faceH > 1)) return null;
        ux /= faceH; uy /= faceH;                                   // vers le haut du visage
        var px = -uy, py = ux;                                       // perpendiculaire (le long de la ligne des cheveux)
        var faceW = Math.sqrt(Math.pow(pts.left.x - pts.right.x, 2) + Math.pow(pts.left.y - pts.right.y, 2));
        var size = faceW * 0.24;
        var hair = { x: pts.top.x + ux * l * faceH, y: pts.top.y + uy * l * faceH };
        var gap = Math.max(2, faceH * 0.01);
        var center = { x: hair.x + ux * (gap + size / 2), y: hair.y + uy * (gap + size / 2) };
        var half = faceW * 0.62;
        // L'inclinaison de la tête : l'angle de la ligne des yeux (0 = droite).
        var roll = Math.atan2(pts.eyeL.y - pts.eyeR.y, pts.eyeL.x - pts.eyeR.x) * 180 / Math.PI;
        if (roll > 90) roll -= 180; else if (roll < -90) roll += 180;
        return {
            axis: { x1: center.x + ux * size * 1.4, y1: center.y + uy * size * 1.4, x2: pts.chin.x - ux * faceH * 0.08, y2: pts.chin.y - uy * faceH * 0.08 },
            hair: { x1: hair.x - px * half, y1: hair.y - py * half, x2: hair.x + px * half, y2: hair.y + py * half, x: hair.x, y: hair.y },
            box: { cx: center.x, cy: center.y, size: size, angle: Math.atan2(ux, -uy) * 180 / Math.PI },
            faceH: faceH, faceW: faceW, roll: roll
        };
    }
    // Un pas de glissement vertical (en pixels de la scène) en réglage de `lift` : vers le haut de l'écran = racine plus haute.
    function liftAfterDrag(lift, dyPixels, faceH) {
        if (!(faceH > 1)) return clamp(lift, LIFT_MIN, LIFT_MAX);
        return clamp(lift - dyPixels / faceH, LIFT_MIN, LIFT_MAX);
    }
    // Lissage des points d'une image à l'autre (le calque ne tremble pas) : `a` = la part du nouveau.
    function smoothPoints(prev, next, a) {
        if (!prev) return next;
        var out = {};
        for (var k in next) out[k] = { x: prev[k].x + (next[k].x - prev[k].x) * a, y: prev[k].y + (next[k].y - prev[k].y) * a };
        return out;
    }

    return {
        RITES: RITES, SIDDUR_SECTION: SIDDUR_SECTION, SIDDUR_SECTIONS: SIDDUR_SECTIONS, BLESSINGS: BLESSINGS, MIRROR_DEFAULT: MIRROR_DEFAULT,
        normRite: normRite, steps: steps, halakhot: halakhot, normMirror: normMirror, mirrorGuide: mirrorGuide,
        LANDMARKS: LANDMARKS, pickLandmarks: pickLandmarks, coverMap: coverMap, faceGuide: faceGuide, liftAfterDrag: liftAfterDrag, smoothPoints: smoothPoints,
        siddurSection: function (rite) { return SIDDUR_SECTION[normRite(rite)]; }
    };
}));
