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
            title: 'Bénédiction sur le téfilin du bras',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהָנִיחַ תְּפִלִּין.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou léhaniah téfilin.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné de mettre les téfilines.'
        },
        mitsvat: {
            title: 'Bénédiction sur le téfilin de la tête',
            he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל מִצְוַת תְּפִלִּין.',
            tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou al mitsvat téfilin.',
            fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as donné le commandement des téfilines.'
        },
        chem: {
            title: 'Une fois le téfilin de la tête serré',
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
            id: 'parts', art: 'parts', title: 'Reconnaître les deux téfilines',
            items: [
                'Le téfilin du bras (chel yad) : un boîtier lisse, d\'un seul compartiment, qui renferme un seul parchemin portant les quatre passages.',
                'Le téfilin de la tête (chel roch) : quatre compartiments, un passage dans chacun, marqués par trois traits creusés sur le dessus. La lettre chin (ש) est en relief sur les deux côtés : à trois branches à droite, à quatre branches à gauche (pour celui qui les porte). Le détail est dans l\'onglet Halakhot.',
                'Chaque boîtier (bayit) repose sur une base carrée (titoura). À l\'arrière, la lanière passe dans un prolongement de la base (ma\'abarta), puis forme un nœud : en forme de yod (י) pour le bras, de dalèt (ד) pour la tête.',
                'Les lanières sont noires sur une face : cette face reste toujours tournée vers l\'extérieur.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:39-52 et 33:3', review: true
        });
        list.push({
            id: 'prepare', art: 'bag', title: 'Avant de commencer',
            items: [
                'On met d\'abord le talit, puis les téfilines (ce qui est plus fréquent passe avant).',
                'Rien ne doit séparer les téfilines de la peau ou des cheveux : retirez montre et bracelet du bras, relevez la manche.',
                'Rangez-les dans l\'étui de sorte que le téfilin du bras sorte le premier : on ne passe pas devant une mitsva pour en prendre une autre.',
                sef
                    ? 'Selon Maran, on met le téfilin du bras assis, et on se lève pour celui de la tête. Le Ben Ich \'Haï, selon la Kabbale, les met tous deux debout ; Rav Ovadia Yossef garde la règle de Maran, tout en validant l\'usage de ceux qui suivent le Ben Ich \'Haï.'
                    : 'On met les deux téfilines debout.',
                'On pense en les mettant que l\'Éternel nous a ordonné de porter ces quatre passages de la Torah, qui parlent de Son unité et de la sortie d\'Égypte.'
            ],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:1-2, 25:11 et 27:4', review: true
        });
        list.push({
            id: 'arm', art: 'arm', title: 'Le téfilin du bras (chel yad)',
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
            id: 'bless-arm', art: 'tighten', title: 'La bénédiction, puis serrer',
            items: [
                'Le boîtier en place, juste avant de serrer la lanière, on dit la bénédiction.',
                oneBlessing
                    ? 'On pense en la disant au téfilin de la tête aussi : cette bénédiction vaut pour les deux.'
                    : 'Elle porte sur le téfilin du bras ; celui de la tête aura sa propre bénédiction.',
                sef
                    ? 'Puis on serre la lanière et on la passe sur la base, entre le cube et la partie que traverse la boucle (la ma\'abarta) : elle garde le nœud contre le boîtier.'
                    : 'Puis on serre la lanière, sans déplacer le nœud du boîtier.',
                sef
                    ? 'Dès la bénédiction, on ne parle pas, et on ne fait même pas de signe, jusqu\'à ce que le téfilin de la tête soit en place.'
                    : 'Dès la bénédiction, on ne parle plus jusqu\'à ce que le téfilin de la tête soit en place.'
            ],
            bless: ['haniah'],
            src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5, 25:8-10', review: true
        });
        list.push({
            id: 'wrap', art: 'wrap', title: 'Les sept tours de l\'avant-bras',
            items: [
                'On enroule la lanière sept fois autour de l\'avant-bras, entre le coude et le poignet.',
                'Attention en comptant : le passage de la lanière qui descend du haut du bras et franchit le coude (en pointillé sur le schéma) ne compte pas parmi les sept tours, ni les tours éventuels autour du haut du bras. On compte à partir du premier tour complet sous le coude.',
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
        if (r === 'ashkenaze') headItems.splice(4, 0, 'Une fois le boîtier posé, avant de serrer, on dit la bénédiction sur le téfilin de la tête ; une fois serré, « Baroukh chem ».');
        else if (sef) headItems.splice(4, 0, 'Pas de nouvelle bénédiction : la première valait pour les deux, et en dire une seconde sans interruption serait une bénédiction en vain. Si l\'on a parlé entre les deux, voir l\'onglet Halakhot.');
        else headItems.splice(4, 0, 'Pas de nouvelle bénédiction : la première valait pour les deux. Si l\'on a parlé entre les deux, on dit sur la tête « al mitsvat téfilin » (demandez à votre rabbin).');
        list.push({
            id: 'head', art: 'head', title: 'Le téfilin de la tête (chel roch)',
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
            id: 'hand', art: sef ? 'handSef' : 'hand', title: 'La main',
            items: r === 'ashkenaze' ? [
                'On défait les tours provisoires laissés autour de la paume.',
                'Trois tours autour du majeur : un sur la phalange du milieu, puis deux sur la phalange près de la main. On dit en même temps les versets « Véérastikh li ».',
                'Le reste de la lanière fait le tour de la paume, et on en coince le bout sous les tours.'
            ] : r === 'habad' ? [
                'On défait les tours provisoires laissés autour de la paume.',
                'Trois tours autour du majeur : le premier sur la phalange près de la main, le second sur la phalange du milieu, le troisième de nouveau près de la main.',
                'Le reste de la lanière s\'enroule autour de la paume, et on en coince le bout sous les tours.'
            ] : [
                'On défait les tours provisoires laissés autour de la paume.',
                'La lanière passe par le poignet, du côté du pouce, puis par le dos de la main, et s\'engage entre le majeur et l\'annulaire.',
                'Trois tours autour du majeur : un sur la phalange du milieu, puis deux sur la phalange près de la main.',
                'Elle ressort entre l\'index et le majeur, redescend à côté du premier brin, fait le tour du poignet, puis croise les deux brins sur le dos de la main.',
                'Le reste de la lanière fait le tour de la paume. Le bout qui dépasse se glisse sous ces tours, des doigts vers le poignet, et on tire pour le coincer.',
                'Les tours de la main forment les lettres du nom Chaddaï, et la façon de les tracer varie selon les familles : la première fois, faites-vous montrer.'
            ],
            bless: r === 'ashkenaze' ? ['erastikh'] : [],
            src: r === 'habad' ? 'Siddour \'Habad (Tehilat Hachem)' : sef ? 'Siddour Ich Matslia\'h ; Choulhan Aroukh, Ora\'h \'Haïm 27:8' : 'Choulhan Aroukh, Ora\'h \'Haïm 27:8 ; usages des communautés', review: true
        });
        list.push({
            id: 'after', art: 'siddur', title: 'Ensuite, et pour les retirer',
            items: [
                'Une fois les téfilines en place, on lit les passages « Kadech Li » et « Véhaya ki yéviakha » (dans le Siddour).',
                'Pendant le Chéma, on touche le téfilin du bras à « oukchartam léot al yadékha », puis celui de la tête à « véhayou létotafot ben énékha », et on embrasse ses doigts.',
                sef
                    ? 'À la fin de la prière, on les retire debout : d\'abord les tours de la main, puis le téfilin de la tête (de la main gauche), enfin celui du bras. Le jour de Roch \'Hodech, avant Moussaf. On les range dans leur pochette avant de plier le talit.'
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

    // Les premiers versets de Kadech Li (Exode 13:1-2), en illustration du livre : le texte de data/tanakh/exode.json sans les te'amim (vérifié par tests/tefilin.test.js).
    var KADECH = [
        'וַיְדַבֵּר יְהוָה אֶל־מֹשֶׁה לֵּאמֹר׃',
        'קַדֶּשׁ־לִי כָל־בְּכוֹר פֶּטֶר כָּל־רֶחֶם בִּבְנֵי יִשְׂרָאֵל בָּאָדָם וּבַבְּהֵמָה לִי הוּא׃'
    ];
    // Le début de Véhaya ki yéviakha (Exode 13:11), sur l'autre page du livre.
    var VEHAYA = 'וְהָיָה כִּי־יְבִאֲךָ יְהוָה אֶל־אֶרֶץ הַכְּנַעֲנִי כַּאֲשֶׁר נִשְׁבַּע לְךָ וְלַאֲבֹתֶיךָ וּנְתָנָהּ לָךְ׃';

    // Les halakhot : des questions courtes, une réponse par ligne. Séfarade : le texte fourni par Ruben (décembre 2026), d'après Maran (Choulhan Aroukh,
    // Ora'h 'Haïm 25 à 45), Rav Ovadia Yossef (Yabia Omer, Yé'havé Da'at, Halikhot Olam), le Ben Ich 'Haï, le Kaf Ha'Haïm et l'Or Létsion.
    // Les boîtiers (texte fourni par Ruben, d'après le Choulhan Aroukh, Ora'h 'Haïm 32:40-42 et le Beit Yossef) : communs à tous les rites.
    var BATIM = [
        { id: 'grooves', title: 'Les trois traits de la tête', items: [
            'Le boîtier du bras n\'a qu\'un seul compartiment, avec un seul parchemin. Celui de la tête est divisé en quatre compartiments, chacun avec l\'un des quatre passages : « Kadech li », « Véhaya ki yéviakha », le « Chéma » et « Véhaya im chamoa ».',
            'Trois traits creusés sur le dessus du boîtier de la tête marquent ces quatre compartiments. C\'est une loi transmise à Moché au Sinaï (halakha lé-Moché mi-Sinaï).',
            'Les traits doivent être nets et descendre le long des parois jusqu\'à la base (titoura), pour qu\'on distingue bien les quatre parties.',
            'Si les parois se décollent, ou si les traits s\'effacent au point que le boîtier paraît d\'un seul bloc, le téfilin de la tête n\'est plus valable (passoul) jusqu\'à sa remise en état par un artisan (sofer ou fabricant de batim).'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:39-41', review: true },
        { id: 'shin', title: 'Les deux lettres chin', items: [
            'Le boîtier de la tête porte une lettre chin (ש) en relief sur chacun de ses deux côtés, formée dans le cuir lui-même (ni peinte, ni collée) : c\'est aussi une loi transmise à Moché au Sinaï.',
            'À droite de celui qui les porte, un chin ordinaire à trois branches ; à gauche, un chin à quatre branches.',
            'Le chin, le nœud en dalèt (ד) derrière la tête et le nœud en yod (י) contre le boîtier du bras forment le nom divin Chaddaï (שדי).',
            'Selon le Midrach et la Kabbale, les trois branches rappellent les trois Patriarches, et les quatre branches les quatre Matriarches, ainsi que les quatre compartiments. Le Beit Yossef rapporte aussi qu\'elles rappellent les lettres gravées de part en part dans les Tables de la Loi.',
            'Pour être valable, la pointe du bas du chin descend jusqu\'à la base du boîtier, et ses branches restent bien séparées les unes des autres.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:42 ; Beit Yossef', review: true }
    ];
    // Les fiches des boîtiers se placent juste avant « Les faire vérifier ».
    function withBatim(list) {
        var out = [];
        for (var i = 0; i < list.length; i++) {
            if (list[i].id === 'check') out = out.concat(BATIM);
            out.push(list[i]);
        }
        return out;
    }

    var HALAKHOT_SEFARADE = [
        { id: 'who', title: 'À partir de quand ?', items: [
            'L\'obligation commence le jour de la bar mitsva (treize ans et un jour). C\'est une mitsva de la Torah, chaque jour de semaine.',
            'Certains habituent l\'enfant un à deux mois avant (coutume kabbalistique rapportée par le Ben Ich \'Haï). Rav Ovadia Yossef tranche qu\'il vaut mieux attendre le jour même de la bar mitsva, ou seulement quelques jours avant, pour éviter une bénédiction en vain ou un manque de concentration.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 37:3 ; Yé\'havé Da\'at II, 4', review: true },
        { id: 'when', title: 'À quelle heure ?', zmanim: true, items: [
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
            'Selon Maran et l\'Ari zal, on dit une seule bénédiction, « léhaniah téfilin », juste avant de serrer le téfilin du bras. Elle vaut pour les deux téfilines.',
            'Contrairement à l\'usage ashkénaze (Rema), un séfarade ne dit jamais la seconde bénédiction (« al mitsvat téfilin ») s\'il n\'y a pas eu d\'interruption : ce serait une bénédiction en vain. On ne répond pas Amen quand on l\'entend d\'un officiant ashkénaze.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:5', review: true },
        { id: 'interrupt', title: 'Entre le bras et la tête', items: [
            'Il est interdit de parler, et même de faire un signe, entre la pose du bras et celle de la tête.',
            'Selon Maran et Rav Ovadia Yossef, on ne s\'interrompt pas même pour répondre au Kaddich ou à la Kédoucha, sauf pour « Amen, yehé chémé rabba » et les versets principaux de la Kédoucha si l\'on risque de les manquer. Dans ce cas, on dit « al mitsvat téfilin » avant de poser le téfilin de la tête.',
            'Si l\'on a parlé volontairement d\'un sujet profane, on dit « al mitsvat téfilin » avant de poser le téfilin de la tête. Selon le Ben Ich \'Haï, on déplace aussi légèrement le téfilin du bras et on redit « léhaniah téfilin ».'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:9-10', review: true },
        { id: 'posture', title: 'Assis ou debout ?', items: [
            'Maran : on met le téfilin du bras assis, et on se lève pour mettre celui de la tête.',
            'Le Ben Ich \'Haï, selon la Kabbale, les met tous deux debout. Rav Ovadia Yossef garde la règle de Maran, tout en validant l\'usage de ceux qui suivent le Ben Ich \'Haï.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:11', review: true },
        { id: 'place', title: 'Les bonnes places', items: [
            'Bras : sur le biceps du bras gauche pour un droitier, au moins deux doigts au-dessus du pli du coude, le boîtier légèrement incliné vers le cœur.',
            'Enroulement : après le nœud, sept tours complets sur l\'avant-bras (vers l\'extérieur selon la Kabbale et l\'usage séfarade, vers l\'intérieur selon certains usages d\'Afrique du Nord), puis autour de la paume et du majeur, avec trois tours sur le majeur qui forment les lettres du nom Chaddaï, selon la coutume familiale.',
            'Tête : strictement au-dessus de la racine des cheveux, là où le crâne d\'un nourrisson est mou, centré dans l\'axe du nez, entre les yeux. Aucune partie du boîtier ni de sa base (titoura) ne descend sur le front ; en cas de calvitie, on se repère à la racine d\'origine des cheveux.',
            'Nœud de la tête : sur l\'os occipital, à la base du crâne, juste au-dessus du creux de la nuque, centré entre les oreilles.',
            'Lanières : devant les épaules, jusqu\'au nombril ou à la ceinture, face noircie vers l\'extérieur sur toute leur longueur.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:1-11', review: true },
        // D'après les planches du siddour Ich Matslia'h photographiées par Ruben (28 décembre 2026).
        { id: 'cover', title: 'Sous le talit ou à découvert ?', items: [
            'Le téfilin du bras reste couvert. Selon la Kabbale, on couvre déjà son bras du talit au moment de le mettre.',
            'Le téfilin de la tête : selon Maran, il est bon qu\'il reste découvert ; selon l\'Ari zal, on le couvre du talit. Suivez l\'usage de votre communauté.'
        ], src: 'Siddour Ich Matslia\'h ; Ben Ich \'Haï, première année, Vayéra 15 ; Kaf Ha\'Haïm 27:56', review: true },
        { id: 'nothing', title: 'Rien entre la peau et les téfilines', items: [
            'Rien ne doit s\'interposer entre la peau et les boîtiers du bras et de la tête, ni sous les lanières qui serrent le biceps et la tête.',
            'Une kippa fine sous la lanière de la tête n\'est tolérée qu\'en cas de nécessité.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:4', review: true },
        { id: 'respect', title: 'Pendant qu\'on les porte', items: [
            'On garde le corps propre (gouf naki) et on évite toute distraction (hessa\'h hada\'at).',
            'Pendant le Chéma, quand la mitsva est mentionnée, on touche le téfilin du bras puis celui de la tête, et on embrasse ses doigts.',
            'Il est formellement interdit d\'entrer aux toilettes en portant les téfilines, ou en les tenant à la main hors de leur étui fermé.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:1, 37:2, 43:1', review: true },
        { id: 'remove', title: 'Pour les retirer', items: [
            'On les retire debout : d\'abord les tours de la main, puis le téfilin de la tête (de la main gauche, pour montrer son attachement à la mitsva), enfin celui du bras.',
            'On range les téfilines dans leur pochette avant de plier le talit gadol.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:2', review: true },
        { id: 'lefty', title: 'Gauchers', items: [
            'Celui qui écrit et fait ses tâches courantes de la main gauche met le téfilin du bras sur le bras droit.',
            'Pour un ambidextre, ou celui qui écrit de la main droite mais se sert de la gauche pour la force, Maran tranche que la main qui écrit compte : on met toujours les téfilines sur le bras opposé à la main qui écrit.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:6', review: true },
        { id: 'bandage', title: 'Plâtre ou pansement', items: [
            'Si un pansement qu\'on ne peut pas retirer couvre une partie du biceps, on pose le boîtier sur une partie découverte du biceps (même un peu plus haut), avec bénédiction.',
            'Si tout le biceps est couvert, on pose le téfilin du bras par-dessus le pansement, sans bénédiction, et on dit « al mitsvat téfilin » avant de poser celui de la tête.'
        ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 27:4 ; Yabia Omer II, 2', review: true },
        { id: 'rabbenou-tam', title: 'Les téfilines de Rabbénou Tam', items: [
            'Maran écrit que tout homme qui craint le Ciel devrait les porter après la prière, en lisant avec elles le Chéma et les passages « Kadech Li » et « Véhaya ki yéviakha ».',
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
        if (r === 'sefarade') return withBatim(HALAKHOT_SEFARADE);
        var holHamoed = r === 'ashkenaze'
            ? 'À Hol Hamoed, l\'usage varie : beaucoup ne les mettent pas (surtout en Israël), d\'autres les mettent, parfois sans bénédiction. Suivez l\'usage de votre communauté.'
            : 'En \'Habad, on ne les met pas à Hol Hamoed.';
        return withBatim([
            { id: 'who', title: 'Qui les met ?', items: [
                'Les hommes, chaque jour de semaine, à partir de la bar mitsva (13 ans).',
                'Beaucoup de garçons commencent un peu avant pour s\'entraîner, selon l\'usage de leur famille.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 37:3', review: true },
            { id: 'when', title: 'Quand ?', zmanim: true, items: [
                'Le matin, à partir de Michéyakir (l\'heure « Talit & Téfilines » des Horaires).',
                'Idéalement, on les porte pendant le Chéma et l\'Amida de Chaharit.',
                'Si on ne les a pas mis le matin, on peut encore les mettre jusqu\'au coucher du soleil, et dire le Chéma avec. La nuit, on ne les porte pas.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 25:4, 30:1-2', review: true },
            { id: 'not', title: 'Quand ne les met-on pas ?', items: [
                'Ni le Chabbat, ni les jours de fête.',
                holHamoed,
                'Le 9 Av, on ne les met pas le matin : on les met à Minha.',
                'L\'endeuillé (avel) ne les met pas le premier jour de son deuil.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 31:1-2, 38:5, 555:1', review: true },
            { id: 'order', title: 'Dans quel ordre ?', items: [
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
                'Si un téfilin tombe par terre sans son étui, demandez à votre rabbin ce qu\'il convient de faire.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 28:1, 40:1, 43:1, 44:1', review: true },
            { id: 'check', title: 'Les faire vérifier', items: [
                'Achetez-les chez un sofer ou un vendeur de confiance : des téfilines bon marché sont souvent inaptes.',
                'Faites-les vérifier par un sofer régulièrement (beaucoup le font deux fois tous les sept ans), et aussi après une chute ou s\'ils ont été mouillés.',
                'Les boîtiers doivent rester bien carrés et noirs, comme la face noire des lanières.'
            ], src: 'Choulhan Aroukh, Ora\'h \'Haïm 32:2, 33:1-3, 39:8 ; Michna Beroura 39', review: true }
        ]);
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
    // centrée sur l'axe, d'environ un quart de la largeur du visage : un téfilin fait 3 à 4 cm, un visage 14 à 16 cm).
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
        RITES: RITES, SIDDUR_SECTION: SIDDUR_SECTION, SIDDUR_SECTIONS: SIDDUR_SECTIONS, KADECH: KADECH, VEHAYA: VEHAYA, BLESSINGS: BLESSINGS, MIRROR_DEFAULT: MIRROR_DEFAULT,
        normRite: normRite, steps: steps, halakhot: halakhot, normMirror: normMirror, mirrorGuide: mirrorGuide,
        siddurSection: function (rite) { return SIDDUR_SECTION[normRite(rite)]; }
    };
}));
