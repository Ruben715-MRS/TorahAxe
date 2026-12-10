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

    // Le Kaddich du siyoum (Kaddich Déit'hadata), rite séfarade : texte araméen et phonétique, en quatre parties. Il se dit après un traité complet
    // de Guémara (SiyoumCore.hasKaddich), avec un minyan. Entre crochets, ce que répond l'assemblée (affiché en petit) ; entre parenthèses, les mots
    // qui se disent selon les coutumes.
    //
    // À RELIRE PAR UN RAV : texte et phonétique fournis par Ruben, pas encore vérifiés sur un siddour séfarade (vocalisation, réponses de
    // l'assemblée, coutumes). Note pour le développeur seulement : ne jamais l'afficher.
    var KADDICH = [
        {
            id: 'ouverture',
            he: 'יִתְגַּדַּל וְיִתְקַדַּשׁ שְׁמֵהּ רַבָּא. [אָמֵן] בְּעָלְמָא דְהוּא עָתִיד לְאִתְחַדָּתָא, וּלְאַחֲיָאָה מֵתַיָּא, וּלְאַסָּקָא יָתְהוֹן לְחַיֵּי עָלְמָא, וּלְמִבְנֵי קַרְתָּא דִירוּשְׁלֵם, וּלְשַׁכְלָלָא הֵיכְלֵהּ בְּגַוַּהּ, וּלְמֶעֱקַר פֻּלְחָנָא נֻכְרָאָה מִן אַרְעָא, וּלְאָתָבָא פֻּלְחָנָא דִשְׁמַיָּא לְאַתְרֵהּ, וְיַמְלִיךְ קֻדְשָׁא בְּרִיךְ הוּא בְּמַלְכוּתֵהּ וִיקָרֵהּ, (וְיַצְמַח פֻּרְקָנֵהּ וִיקָרֵב מְשִׁיחֵהּ) בְּחַיֵּיכוֹן וּבְיוֹמֵיכוֹן וּבְחַיֵּי דְכָל בֵּית יִשְׂרָאֵל, בַּעֲגָלָא וּבִזְמַן קָרִיב, וְאִמְרוּ אָמֵן.',
            translit: 'Yitgadal véyitkadach chémé raba. (Amène) Bé\'alma déhou \'atid léit\'hadata, ouléa\'hayaa métaya, ouléassaka yat\'hone lé\'hayé \'alma, oulémivné karta dirouchelèm, ouléchakhlala hékhélé bégavah, oulémé\'ékar poul\'hana noukhraa mine ar\'a, ouléatava poul\'hana dichemaya léatré, véyamlikh koudcha bérikh hou bémalkhouté vikaré, (véyatsma\'h pourkané vikarèv méchi\'hé) bé\'hayékhone ouvéyomékhone ouvé\'hayé dékhol beït Yisraël, ba\'agala ouvizmane kariv, véïmrou amène.'
        },
        {
            id: 'suite',
            he: '[אָמֵן, יְהֵא שְׁמֵהּ רַבָּא מְבָרַךְ לְעָלַם וּלְעָלְמֵי עָלְמַיָּא.] יְהֵא שְׁמֵהּ רַבָּא מְבָרַךְ לְעָלַם וּלְעָלְמֵי עָלְמַיָּא. יִתְבָּרַךְ וְיִשְׁתַּבַּח וְיִתְפָּאַר וְיִתְרוֹמַם וְיִתְנַשֵּׂא וְיִתְהַדָּר וְיִתְעַלֶּה וְיִתְהַלָּל שְׁמֵהּ דְּקֻדְשָׁא בְּרִיךְ הוּא. [בְּרִיךְ הוּא / אָמֵן] לְעֵלָּא מִן כָּל בִּרְכָתָא וְשִׁירָתָא תֻּשְׁבְּחָתָא וְנֶחֱמָתָא דַּאֲמִירָן בְּעָלְמָא, וְאִמְרוּ אָמֵן. [אָמֵן]',
            translit: '(Amène, yéhé chémé raba mévarakh lé\'alam oulé\'almé \'almaya.) Yéhé chémé raba mévarakh lé\'alam oulé\'almé \'almaya. Yitbarakh véyichtaba\'h véyitpaar véyitromam véyitnassé véyit\'hadar véyit\'alé véyit\'halal chémé dékoudcha bérikh hou. (Bérikh hou / Amène) Lé\'éla mine kol birkhata véchirata touchbé\'hata véné\'hémata daamirane bé\'alma, véïmrou amène. (Amène)'
        },
        {
            id: 'al-israel',
            he: 'עַל יִשְׂרָאֵל וְעַל רַבָּנָן וְעַל תַּלְמִידֵיהוֹן וְעַל כָּל תַּלְמִידֵי תַלְמִידֵיהוֹן, וְעַל כָּל מָאן דְּעָסְקִין בְּאוֹרַיְתָא, דִּי בְאַתְרָא הָדֵין וְדִי בְכָל אֲתַר וַאֲתַר. יְהֵא לְהוֹן וּלְכוֹן שְׁלָמָא רַבָּא, חִנָּא וְחִסְדָּא וְרַחֲמִין, וְחַיִּין אֲרִיכִין, וּמְזוֹנֵי רְוִיחֵי, וּפֻרְקָנָא מִן קֳדָם אֲבוּהוֹן דִּבְשְׁמַיָּא וְאַרְעָא, וְאִמְרוּ אָמֵן. [אָמֵן]',
            translit: '\'Al Yisraël vé\'al rabanane vé\'al talmidéhone vé\'al kol talmidé talmidéhone, vé\'al kol mane dé\'askine béoraïta, di véatra hadène védi vékhol atar vaatar. Yéhé léhone oulékhone chélama raba, \'hina vé\'hisda véra\'hamine, vé\'hayine arikhine, oumézoné révi\'hé, oupourkana mine kodam avouhone divchemaya véar\'a, véïmrou amène. (Amène)'
        },
        {
            id: 'conclusion',
            he: 'יְהֵא שְׁלָמָא רַבָּא מִן שְׁמַיָּא, חַיִּים וְשָׂבָע וִישׁוּעָה וְנֶחָמָה וְשֵׁיזָבָא וּרְפוּאָה וּגְאֻלָּה וּסְלִיחָה וְכַפָּרָה וְרֶוַח וְהַצָּלָה, לָנוּ וּלְכָל עַמּוֹ יִשְׂרָאֵל, וְאִמְרוּ אָמֵן. [אָמֵן] עוֹשֶׂה שָׁלוֹם בִּמְרוֹמָיו, הוּא בְּרַחֲמָיו יַעֲשֶׂה שָׁלוֹם עָלֵינוּ, וְעַל כָּל עַמּוֹ יִשְׂרָאֵל, וְאִמְרוּ אָמֵן. [אָמֵן]',
            translit: 'Yéhé chélama raba mine chémaya, \'hayim véssava vichoua véné\'hama véchézava ourefoua ougéoula ousséli\'ha vékhapara vérèva\'h véhatsala, lanou oulékhol \'amo Yisraël, véïmrou amène. (Amène) Ossé chalom bimromav, hou béra\'hamav ya\'assé chalom \'alénou, vé\'al kol \'amo Yisraël, véïmrou amène. (Amène)'
        }
    ];

    // Un texte hébreu découpé en morceaux : { text, response } (response vrai : une réponse de l'assemblée, entre crochets).
    function pieces(he) {
        var out = [];
        String(he).split(/(\[[^\]]+\])/).forEach(function (p) {
            if (!p) return;
            var m = /^\[([^\]]+)\]$/.exec(p);
            out.push(m ? { text: m[1], response: true } : { text: p, response: false });
        });
        return out;
    }

    return { HADRAN: HADRAN, hadran: hadran, KADDICH: KADDICH, pieces: pieces };
}));
