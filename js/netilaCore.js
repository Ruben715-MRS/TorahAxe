// Nétilat Yadaïm : l'ablution du réveil, geste par geste. Pur : testable sous `npm test`. L'écran est js/app/netila.js.
// Contenu : les mêmes règles et sources que les leçons « L'ablution du matin » (js/pathLessons.js, r-netila-*).
// Pour l'instant, seul le réveil (essai) ; avant le pain et après les toilettes viendront ensuite.
// À RELIRE PAR UN RAV : l'ordre des gestes, le moment de la bénédiction et les « à savoir ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.NetilaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // pose : 'take' (la droite prend le kéli), 'pass' (il passe à gauche), 'pour' (on verse sur `on`), 'raise' (bénédiction), 'dry' (on essuie).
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
    STEPS.push({ pose: 'raise', title: 'Lever les mains et dire la bénédiction', text: 'C\'est l\'usage le plus répandu. Certains la disent plus tard, avec les autres bénédictions du matin.' });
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

    return { STEPS: STEPS, BLESSING: BLESSING, KNOW: KNOW };
}));
