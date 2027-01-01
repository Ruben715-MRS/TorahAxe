// Nétilat Yadaïm : l'ablution au réveil, avant le pain et après les toilettes, geste par geste. Pur : testable sous `npm test`. L'écran est js/app/netila.js.
// Contenu : les mêmes règles et sources que les leçons « L'ablution du matin » et « Les autres ablutions » (js/pathLessons.js, r-netila-*, r-ablutions-*).
// Acher yatsar : le texte des siddourim de l'appli (data/siddur), selon le rite.
// À RELIRE PAR UN RAV : l'ordre des gestes, le moment des bénédictions, le tableau et les « à savoir ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.NetilaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // pose : 'take' (le kéli est dans la droite), 'pass' (il est dans la gauche), 'pour' (on verse sur `on`), 'tap' (au robinet, main `on`), 'raise' (bénédiction,
    // `bless` dit laquelle), 'dry' (on essuie), 'bread' (Hamotsi).
    var STEPS = [
        { pose: 'take', title: 'Prendre le kéli de la main droite', text: 'Le récipient est rempli d\'eau. Beaucoup le préparent près du lit la veille.' },
        { pose: 'pass', title: 'Le passer dans la main gauche', text: 'La gauche va verser d\'abord sur la droite.' }
    ];
    var NTH = ['1re', '2e', '3e'];
    for (var i = 0; i < 6; i++) {
        var on = i % 2 ? 'left' : 'right';
        STEPS.push({
            pose: 'pour', on: on, round: Math.floor(i / 2) + 1,
            title: 'Main ' + (on === 'right' ? 'droite' : 'gauche') + ', ' + NTH[Math.floor(i / 2)] + ' fois',
            text: i === 0 ? 'On commence par la droite, puis on alterne.' : i === 1 ? 'On change le kéli de main à chaque fois.' : i === 5 ? 'Trois fois sur chaque main, en alternant.' : 'Droite, gauche, en alternant.'
        });
    }
    STEPS.push({ pose: 'raise', bless: 'netila', title: 'Lever les mains et dire la bénédiction', text: 'C\'est l\'usage le plus répandu. Certains la disent plus tard, avec les autres bénédictions du matin.' });
    STEPS.push({ pose: 'dry', title: 'S\'essuyer les mains', text: 'L\'eau de cette ablution ne sert à rien d\'autre : on la jette.' });

    var BLESSING = {
        he: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל נְטִילַת יָדָיִם.',
        tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr kidéchanou bémitsvotav vétsivanou al nétilat yadaïm.',
        fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné l\'ablution des mains.'
    };

    var KNOW = [
        { title: 'Pourquoi ?', text: 'Chaque matin, on est comme une créature nouvelle : on se sanctifie pour servir Dieu, comme le Cohen lavait ses mains au bassin du Temple.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 4:1 ; Michna Beroura 4:1' },
        { title: 'Avant de se laver', text: 'On évite de toucher ses yeux, sa bouche, ses oreilles ou la nourriture.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 4' },
        { title: 'Sans kéli', text: 'On se lave sous le robinet, trois fois sur chaque main, et l\'on refait l\'ablution avec un récipient dès que possible.', src: 'Kitsour Choulhan Aroukh 2' }
    ];


    var PAIN = [
        { pose: 'take', title: 'Remplir le kéli et le prendre', text: 'Les mains sont propres et l\'on retire ses bagues : rien ne doit séparer l\'eau de la peau.' },
        { pose: 'pass', title: 'Le passer dans la main gauche', text: 'La gauche va verser sur la droite.' },
        { pose: 'pour', on: 'right', title: 'Main droite, 1re fois', text: 'L\'eau doit couvrir toute la main.' },
        { pose: 'pour', on: 'right', title: 'Main droite, 2e fois', text: 'On verse de suite sur la même main, sans alterner.' },
        { pose: 'pour', on: 'right', title: 'Main droite, 3e fois', text: 'Trois fois de suite sur la main droite.' },
        { pose: 'take', title: 'Passer le kéli dans la main droite', text: 'C\'est maintenant au tour de la gauche.' },
        { pose: 'pour', on: 'left', title: 'Main gauche, 1re fois', text: 'L\'eau doit couvrir toute la main.' },
        { pose: 'pour', on: 'left', title: 'Main gauche, 2e fois', text: 'Encore sur la même main.' },
        { pose: 'pour', on: 'left', title: 'Main gauche, 3e fois', text: 'Trois fois de suite sur la main gauche.' },
        { pose: 'raise', bless: 'netila', title: 'Frotter les mains et dire la bénédiction', text: 'On la dit avant de s\'essuyer.' },
        { pose: 'dry', title: 'Bien s\'essuyer les mains', text: 'À partir de maintenant, on ne parle plus jusqu\'à Hamotsi.' },
        { pose: 'bread', title: 'Dire Hamotsi et manger le pain', text: 'On se met à table et l\'on dit Hamotsi sans attendre.' }
    ];

    var TOILETTES = [
        { pose: 'tap', on: 'right', title: 'Se laver la main droite', text: 'Le robinet suffit : ni kéli ni trois versements.' },
        { pose: 'tap', on: 'left', title: 'Se laver la main gauche', text: 'Une fois suffit. Beaucoup versent tout de même trois fois, par embellissement (hidour).' },
        { pose: 'dry', title: 'S\'essuyer les mains', text: 'On s\'essuie avant de dire la bénédiction.' },
        { pose: 'raise', bless: 'acherYatsar', title: 'Dire Acher yatsar', text: 'On la dit à chaque fois que l\'on sort des toilettes. On ne dit pas «\u00a0al nétilat yadaïm\u00a0».' }
    ];

    var ACHER = {
        sefarade: 'בָּרוּךְ אַתָּה יְהוָֹה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר יָצַר אֶת הָאָדָם בְּחָכְמָה, וּבָרָא בוֹ נְקָבִים נְקָבִים, חֲלוּלִים חֲלוּלִים. גָּלוּי וְיָדוּעַ לִפְנֵי כִסֵּא כְבוֹדֶךָ, שֶׁאִם יִסָּתֵם אֶחָד מֵהֶם, אוֹ אִם יִפָּתֵח אֶחָד מֵהֶם, אִי אֶפְשַׁר לְהִתְקַיֵּם אַפִלּוּ שָׁעָה אֶחָת. בָּרוּךְ אַתָּה יְהֹוָה, רוֹפֵא כָל בָּשָׂר וּמַפְלִיא לַעֲשׂוֹת:',
        ashkenaze: 'בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵֽינוּ מֶֽלֶךְ הָעוֹלָם אֲשֶׁר יָצַר אֶת־הָאָדָם בְּחָכְמָה וּבָֽרָא בוֹ נְקָבִים נְקָבִים חֲלוּלִים חֲלוּלִים גָּלוּי וְיָדֽוּעַ לִפְנֵי כִסֵּא כְבוֹדֶֽךָ שֶׁאִם יִפָּתֵֽחַ אֶחָד מֵהֶם אוֹ יִסָּתֵם אֶחָד מֵהֶם אִי אֶפְשַׁר לְהִתְקַיֵּם וְלַעֲמֹד לְפָנֶֽיךָ אֲפִילוּ שָׁעָה אֶחָת. בָּרוּךְ אַתָּה יְהֹוָה רוֹפֵא כָל־בָּשָׂר וּמַפְלִיא לַעֲשׂוֹת:',
        habad: 'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵֽינוּ מֶֽלֶךְ הָעוֹלָם, אֲשֶׁר יָצַר אֶת הָאָדָם בְּחָכְמָה, וּבָֽרָא בוֹ נְקָבִים נְקָבִים, חֲלוּלִים חֲלוּלִים, גָּלוּי וְיָדֽוּעַ לִפְנֵי כִסֵּא כְבוֹדֶֽךָ, שֶׁאִם יִסָּתֵם אֶחָד מֵהֶם, אוֹ אִם יִפָּתֵֽחַ אֶחָד מֵהֶם, אִי אֶפְשַׁר לְהִתְקַיֵּם אֲפִילוּ שָׁעָה אֶחָת. בָּרוּךְ אַתָּה יְיָ רוֹפֵא כָל בָּשָׂר וּמַפְלִיא לַעֲשׂוֹת:',
        tr: 'Baroukh ata Adonaï, Élohénou mélekh haolam, achèr yatsar èt haadam bé\'hokhma, ouvara vo nékavim nékavim, \'haloulim \'haloulim. Galouï véyadoua lifné khissé khevodékha, chéim yipatéa\'h é\'had méhem o yissatèm é\'had méhem, i efchar léhitkayèm vélaamod léfanékha afilou chaa é\'hat. Baroukh ata Adonaï, rofé khol bassar oumafli laassot.',
        fr: 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui as formé l\'homme avec sagesse et as créé en lui de nombreux orifices et de nombreuses cavités. Il est révélé et connu devant le trône de Ta gloire que si l\'un d\'eux s\'ouvrait ou se bouchait, il serait impossible de subsister et de se tenir devant Toi, fût-ce une heure. Béni sois-Tu, Éternel, qui guéris toute chair et agis de façon merveilleuse.'
    };

    // La bénédiction d'un geste, selon le rite ('sefarade', 'ashkenaze', 'habad').
    function blessing(id, rite) {
        if (id !== 'acherYatsar') return BLESSING;
        return { he: ACHER[rite] || ACHER.sefarade, tr: ACHER.tr, fr: ACHER.fr };
    }

    var CASES = [
        { id: 'reveil', label: 'Réveil', steps: STEPS, know: KNOW },
        { id: 'pain', label: 'Avant le pain', steps: PAIN, know: [
            { title: 'Combien d\'eau ?', text: 'On verse avec un récipient sur toute la main. Selon Maran, une fois suffit si toute la main est couverte ; l\'usage est de verser trois fois sur chaque main.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 158 à 162' },
            { title: 'Ne pas s\'interrompre', text: 'Entre l\'ablution et Hamotsi, on évite de parler.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 166' },
            { title: 'Un tout petit morceau', text: 'Pour moins qu\'un kabeitsa de pain (le volume d\'un œuf), on se lave sans bénédiction. Hamotsi se dit, lui, sur n\'importe quelle quantité.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 158:2' }
        ] },
        { id: 'toilettes', label: 'Toilettes', steps: TOILETTES, know: [
            { title: 'Pourquoi Acher yatsar ?', text: 'On remercie pour le bon fonctionnement du corps : si une seule ouverture se bouchait, ou s\'ouvrait quand elle doit rester fermée, on ne pourrait pas vivre.', src: 'Berakhot 60b' },
            { title: 'Dans une salle de bains avec toilettes', text: 'Si l\'on n\'a pas d\'autre endroit, on se lave les mains là, mais on dit la bénédiction après être sorti.', src: 'Choulhan Aroukh, Ora\'h \'Haïm 4 et 7' }
        ] }
    ];

    var COMPARE = {
        head: ['', 'Réveil', 'Avant le pain', 'Toilettes'],
        rows: [
            ['Kéli', 'Oui', 'Oui', 'Non'],
            ['Par main', '3 fois', '3 fois', '1 fois suffit'],
            ['Ordre', 'En alternant', 'La droite, puis la gauche', 'Les deux mains'],
            ['On dit', 'Al nétilat yadaïm', 'Al nétilat yadaïm', 'Acher yatsar'],
            ['Ensuite', 'On s\'essuie', 'Ne pas parler jusqu\'à Hamotsi', 'Rien d\'autre']
        ]
    };

    return { CASES: CASES, COMPARE: COMPARE, BLESSING: BLESSING, ACHER: ACHER, blessing: blessing };
}));
