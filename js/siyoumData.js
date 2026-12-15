// =========================================================================
// === TORAHAXE — LE HADRAN ET LE KADDICH DU SIYOUM : CE QU'ON DIT À LA FIN D'UN TRAITÉ (données, sans DOM) ===
// =========================================================================
// Affiché par l'écran du diplôme (js/app/siyoum.js) pour un siyoum de Michna ou de Talmud (SiyoumCore.hasHadran). Le nom du traité est inséré à la
// place de {name} (en hébreu : « מַסֶּכֶת ברכות »). Le Hadran se dit trois fois ; suivent le Yéhi ratsone et les dix fils de Rav Papa (non donnés ici :
// l'écran renvoie au siddour), puis, pour un traité de Guémara, le Kaddich du siyoum (KADDICH, plus bas), avec un minyan.
//
// À RELIRE PAR UN RAV : la vocalisation, la traduction et la remarque sur l'usage (dire trois fois, Kaddich avec un minyan) n'ont pas été vérifiées
// sur un siddour. Note pour le développeur seulement : ne jamais l'afficher.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiyoumData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var HADRAN = {
        he: 'הֲדְרָן עֲלָךְ {name} וְהַדְרָךְ עֲלָן, דַּעְתָּן עֲלָךְ {name} וְדַעְתָּךְ עֲלָן, לָא נִתְנְשֵׁי מִינָּךְ {name} וְלָא תִתְנְשֵׁי מִינָּן, לָא בְּעָלְמָא הָדֵין וְלָא בְּעָלְמָא דְּאָתֵי.',
        translit: 'Hadran ’alakh {name} véhadrakh ’alan, da’tan ’alakh {name} véda’takh ’alan, la nitnéché minakh {name} vélo titnéché minan, la bé’alma hadén vélo bé’alma déaté.',
        fr: 'Nous reviendrons à toi, {name}, et tu reviendras à nous ; notre pensée est sur toi, {name}, et ta pensée est sur nous ; nous ne t’oublierons pas, {name}, et tu ne nous oublieras pas, ni dans ce monde-ci, ni dans le monde à venir.'
    };

    // Le texte, le nom du traité inséré : { he, translit, fr }. `names` : { he (« ברכות »), fr (« Berakhot ») }.
    function hadran(names) {
        var heName = 'מַסֶּכֶת ' + (names && names.he ? names.he : '');
        var frName = names && names.fr ? names.fr : '';
        return {
            he: HADRAN.he.split('{name}').join(heName.trim()),
            translit: HADRAN.translit.split('{name}').join(('massékhet ' + frName).trim()),
            fr: HADRAN.fr.split('{name}').join(('traité ' + frName).trim())
        };
    }

    // Le Kaddich du siyoum (Kaddich Déit'hadata), rite séfarade, en quatre parties. Il se dit après un traité complet de Guémara
    // (SiyoumCore.hasKaddich), avec un minyan. Chaque partie est une suite de phrases, une par ligne à l'écran, la phonétique sous l'hébreu :
    //  { he, tr } : ce que dit celui qui récite ; resp: { he, tr } : la réponse de l'assemblée après la phrase (affichée en petit) ;
    //  all: true : une phrase dite par l'assemblée et l'officiant ensemble ; optional: true : des mots qui se disent selon les coutumes.
    // Le texte est celui fourni par Ruben, seulement découpé en phrases : ne pas le modifier sans le faire vérifier.
    //
    // À RELIRE PAR UN RAV : texte et phonétique fournis par Ruben, pas encore vérifiés sur un siddour séfarade (vocalisation, réponses de
    // l'assemblée, coutumes). Note pour le développeur seulement : ne jamais l'afficher.
    var AMEN = { he: 'אָמֵן', tr: 'Amène' };
    var KADDICH = [
        {
            id: 'ouverture',
            lines: [
                { he: 'יִתְגַּדַּל וְיִתְקַדַּשׁ שְׁמֵהּ רַבָּא.', tr: 'Yitgadal véyitkadach chémé raba.', resp: AMEN },
                { he: 'בְּעָלְמָא דְהוּא עָתִיד לְאִתְחַדָּתָא, וּלְאַחֲיָאָה מֵתַיָּא, וּלְאַסָּקָא יָתְהוֹן לְחַיֵּי עָלְמָא,', tr: 'Bé\'alma déhou \'atid léit\'hadata, ouléa\'hayaa métaya, ouléassaka yat\'hone lé\'hayé \'alma,' },
                { he: 'וּלְמִבְנֵי קַרְתָּא דִירוּשְׁלֵם, וּלְשַׁכְלָלָא הֵיכְלֵהּ בְּגַוַּהּ,', tr: 'oulémivné karta dirouchelèm, ouléchakhlala hékhélé bégavah,' },
                { he: 'וּלְמֶעֱקַר פֻּלְחָנָא נֻכְרָאָה מִן אַרְעָא, וּלְאָתָבָא פֻּלְחָנָא דִשְׁמַיָּא לְאַתְרֵהּ,', tr: 'oulémé\'ékar poul\'hana noukhraa mine ar\'a, ouléatava poul\'hana dichemaya léatré,' },
                { he: 'וְיַמְלִיךְ קֻדְשָׁא בְּרִיךְ הוּא בְּמַלְכוּתֵהּ וִיקָרֵהּ,', tr: 'véyamlikh koudcha bérikh hou bémalkhouté vikaré,' },
                { he: 'וְיַצְמַח פֻּרְקָנֵהּ וִיקָרֵב מְשִׁיחֵהּ', tr: 'véyatsma\'h pourkané vikarèv méchi\'hé', optional: true },
                { he: 'בְּחַיֵּיכוֹן וּבְיוֹמֵיכוֹן וּבְחַיֵּי דְכָל בֵּית יִשְׂרָאֵל, בַּעֲגָלָא וּבִזְמַן קָרִיב, וְאִמְרוּ אָמֵן.', tr: 'bé\'hayékhone ouvéyomékhone ouvé\'hayé dékhol beït Yisraël, ba\'agala ouvizmane kariv, véïmrou amène.' }
            ]
        },
        {
            id: 'suite',
            lines: [
                { he: 'אָמֵן, יְהֵא שְׁמֵהּ רַבָּא מְבָרַךְ לְעָלַם וּלְעָלְמֵי עָלְמַיָּא.', tr: 'Amène, yéhé chémé raba mévarakh lé\'alam oulé\'almé \'almaya.', all: true },
                { he: 'יְהֵא שְׁמֵהּ רַבָּא מְבָרַךְ לְעָלַם וּלְעָלְמֵי עָלְמַיָּא.', tr: 'Yéhé chémé raba mévarakh lé\'alam oulé\'almé \'almaya.' },
                { he: 'יִתְבָּרַךְ וְיִשְׁתַּבַּח וְיִתְפָּאַר וְיִתְרוֹמַם וְיִתְנַשֵּׂא וְיִתְהַדָּר וְיִתְעַלֶּה וְיִתְהַלָּל שְׁמֵהּ דְּקֻדְשָׁא בְּרִיךְ הוּא.', tr: 'Yitbarakh véyichtaba\'h véyitpaar véyitromam véyitnassé véyit\'hadar véyit\'alé véyit\'halal chémé dékoudcha bérikh hou.', resp: { he: 'בְּרִיךְ הוּא / אָמֵן', tr: 'Bérikh hou / Amène' } },
                { he: 'לְעֵלָּא מִן כָּל בִּרְכָתָא וְשִׁירָתָא תֻּשְׁבְּחָתָא וְנֶחֱמָתָא דַּאֲמִירָן בְּעָלְמָא, וְאִמְרוּ אָמֵן.', tr: 'Lé\'éla mine kol birkhata véchirata touchbé\'hata véné\'hémata daamirane bé\'alma, véïmrou amène.', resp: AMEN }
            ]
        },
        {
            id: 'al-israel',
            lines: [
                { he: 'עַל יִשְׂרָאֵל וְעַל רַבָּנָן וְעַל תַּלְמִידֵיהוֹן וְעַל כָּל תַּלְמִידֵי תַלְמִידֵיהוֹן,', tr: '\'Al Yisraël vé\'al rabanane vé\'al talmidéhone vé\'al kol talmidé talmidéhone,' },
                { he: 'וְעַל כָּל מָאן דְּעָסְקִין בְּאוֹרַיְתָא, דִּי בְאַתְרָא הָדֵין וְדִי בְכָל אֲתַר וַאֲתַר.', tr: 'vé\'al kol mane dé\'askine béoraïta, di véatra hadène védi vékhol atar vaatar.' },
                { he: 'יְהֵא לְהוֹן וּלְכוֹן שְׁלָמָא רַבָּא, חִנָּא וְחִסְדָּא וְרַחֲמִין, וְחַיִּין אֲרִיכִין, וּמְזוֹנֵי רְוִיחֵי,', tr: 'Yéhé léhone oulékhone chélama raba, \'hina vé\'hisda véra\'hamine, vé\'hayine arikhine, oumézoné révi\'hé,' },
                { he: 'וּפֻרְקָנָא מִן קֳדָם אֲבוּהוֹן דִּבְשְׁמַיָּא וְאַרְעָא, וְאִמְרוּ אָמֵן.', tr: 'oupourkana mine kodam avouhone divchemaya véar\'a, véïmrou amène.', resp: AMEN }
            ]
        },
        {
            id: 'conclusion',
            lines: [
                { he: 'יְהֵא שְׁלָמָא רַבָּא מִן שְׁמַיָּא, חַיִּים וְשָׂבָע וִישׁוּעָה וְנֶחָמָה וְשֵׁיזָבָא', tr: 'Yéhé chélama raba mine chémaya, \'hayim véssava vichoua véné\'hama véchézava' },
                { he: 'וּרְפוּאָה וּגְאֻלָּה וּסְלִיחָה וְכַפָּרָה וְרֶוַח וְהַצָּלָה, לָנוּ וּלְכָל עַמּוֹ יִשְׂרָאֵל, וְאִמְרוּ אָמֵן.', tr: 'ourefoua ougéoula ousséli\'ha vékhapara vérèva\'h véhatsala, lanou oulékhol \'amo Yisraël, véïmrou amène.', resp: AMEN },
                { he: 'עוֹשֶׂה שָׁלוֹם בִּמְרוֹמָיו, הוּא בְּרַחֲמָיו יַעֲשֶׂה שָׁלוֹם עָלֵינוּ, וְעַל כָּל עַמּוֹ יִשְׂרָאֵל, וְאִמְרוּ אָמֵן.', tr: 'Ossé chalom bimromav, hou béra\'hamav ya\'assé chalom \'alénou, vé\'al kol \'amo Yisraël, véïmrou amène.', resp: AMEN }
            ]
        }
    ];

    // Le Hadran en lignes : ses quatre membres de phrase, l'hébreu et la phonétique alignés ([{ he, tr }]). `h` : le résultat de hadran().
    function hadranLines(h) {
        var he = h.he.split(/,\s*/), tr = h.translit.split(/,\s*/);
        return he.map(function (x, i) { return { he: x + (i < he.length - 1 ? ',' : ''), tr: (tr[i] || '') + (i < tr.length - 1 ? ',' : '') }; });
    }

    return { HADRAN: HADRAN, hadran: hadran, hadranLines: hadranLines, KADDICH: KADDICH };
}));
