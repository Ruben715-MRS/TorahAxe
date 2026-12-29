// =========================================================================
// === TORAHAXE — « LA MONTÉE À JÉRUSALEM » : LES RÈGLES, LES TEXTES ET LE CHEMIN ===
// =========================================================================
// Jeu en 3D (onglet « Jouer »). On apporte les bikourim, les prémices des sept espèces : on les repère au champ, on garnit la corbeille, on monte avec le convoi, on entre au Temple.
// Tout suit la Michna Bikourim, chapitre 3, avec Bartenoura, et le Rambam, Hilkhot Bikourim 3-4 :
//  - les sept espèces seulement (Deutéronome 8:8, Michna 1:3) ; un jonc noué autour du premier fruit (3:1) ;
//  - la corbeille : orge, blé, olives, dattes, grenades, figues, une séparation entre les espèces, des grappes autour (Rambam 3:7) ;
//  - la nuit sur la place, l'appel du matin (3:2) ; le bœuf aux cornes dorées, la flûte, les fruits parés, les chefs et les artisans (3:3) ; la corbeille à l'épaule, même pour le roi (3:4) ;
//  - les versets de chaque étape : Yerouchalmi Bikourim 3:2, cité par Bartenoura sur 3:2 ; Rambam 4:16-17 ;
//  - la lecture, le balancement avec le cohen, la corbeille posée au coin sud-ouest de l'autel, du côté sud (3:6 et Bartenoura ; Rambam 3:12).
// Le Temple suit la Michna Middot : mont de 500 coudées avec le plus d'espace au sud (2:1), soreg et 'hel (2:3), cour des femmes et ses quinze marches en demi-cercle (2:5), autel (3:1-4),
// oulam (3:6-8), façade de 100 coudées (4:6-7), longueurs de la cour (5:1-2).
// Choix de dessin, sans source : la forme des collines et des rues, les distances (très resserrées), le portique du mont, les visages. Les fruits ne mûrissent pas tous à la même date : le jeu
// les réunit dans un seul champ. On choisit une seule corbeille, permise a posteriori ; l'idéal est une corbeille par espèce (Rambam 3:7). À RELIRE PAR UN RAV.
// Le repère est en coudées : x vers l'est, z vers le sud, y vers le haut ; le mur sud du mont est à z = 0. Un cap de 0 regarde vers le nord.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.AliyaGameCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Du fond de la corbeille jusqu'en haut (Rambam, Bikourim 3:7). `x`, `z` : où pousse la plante, dans le champ.
    var SPECIES = [
        { id: 'barley', he: 'שְׂעוֹרָה', name: 'L’orge', x: -30, z: 916, text: 'C’est la première céréale mûre, dès Pessa’h.', hint: 'Au fond, on met la céréale qui mûrit la première.' },
        { id: 'wheat', he: 'חִטָּה', name: 'Le blé', x: -34, z: 888, text: 'On le moissonne vers Chavouot.', hint: 'Il reste une céréale : elle va juste au-dessus de l’orge.' },
        { id: 'olive', he: 'זַיִת', name: 'Les olives', x: -20, z: 864, text: 'La Torah parle de l’olivier « à huile » : on choisit des olives riches en huile.', hint: 'Au-dessus des céréales, on met le fruit qui donne l’huile.' },
        { id: 'date', he: 'תָּמָר', name: 'Les dattes', x: 32, z: 912, text: 'Le « miel » du verset, c’est celui des dattes. Les meilleures poussent dans les vallées.', hint: 'Au-dessus des olives, on met le fruit au goût de miel.' },
        { id: 'pomegranate', he: 'רִמּוֹן', name: 'Les grenades', x: 36, z: 884, text: 'Elles portent une petite couronne et sont pleines de graines rouges.', hint: 'Vient le fruit qui porte une couronne.' },
        { id: 'fig', he: 'תְּאֵנָה', name: 'Les figues', x: 20, z: 862, text: 'Elles mûrissent l’une après l’autre : on guette la toute première.', hint: 'Tout en haut, on met un fruit tendre, facile à écraser.' },
        { id: 'grape', he: 'גֶּפֶן', name: 'Les raisins', x: 6, z: 928, text: 'On choisit la première grappe mûre.', hint: 'Il ne reste que les grappes : elles entourent les figues.' }
    ];
    // Deux arbres qui ne font pas partie des sept espèces.
    var DECOYS = [
        { id: 'apple', he: 'תַּפּוּחַ', name: 'Les pommes', x: -44, z: 866, text: 'La pomme est bonne, mais elle ne fait pas partie des sept espèces : on n’en apporte pas en bikourim.' },
        { id: 'almond', he: 'שָׁקֵד', name: 'Les amandes', x: 46, z: 862, text: 'L’amandier fleurit le premier, mais l’amande ne fait pas partie des sept espèces.' }
    ];
    var PLANTS = SPECIES.concat(DECOYS);
    var FIELD = { ref: 'Deutéronome 8:8 ; Michna Bikourim 3:1', tied: 'Tu noues un jonc autour du premier fruit et tu dis : « Voici les bikourim ! »' };
    var BASKET = { ref: 'Rambam, Bikourim 3:7' };

    // Les trois versets du chemin (Yerouchalmi Bikourim 3:2 ; Rambam 4:16-17). Traduction : Bible du Rabbinat (data/tanakh/psaumes.json).
    var V1 = { id: 'road', he: 'שָׂמַחְתִּי בְּאֹמְרִים לִי בֵּית ה׳ נֵלֵךְ', name: 'Je suis dans la joie quand on me dit : « Nous irons dans la maison de l’Éternel. »' };
    var V2 = { id: 'gates', he: 'עֹמְדוֹת הָיוּ רַגְלֵינוּ בִּשְׁעָרַיִךְ יְרוּשָׁלָיִם', name: 'Nos pieds s’arrêtent dans tes portiques, ô Jérusalem' };
    var V3 = { id: 'mount', he: 'הַלְלוּ יָהּ הַלְלוּ אֵל בְּקָדְשׁוֹ', name: 'Alléluia ! Louez Dieu en son sanctuaire' };

    // Les étapes du chemin. La première réponse est la bonne. `at` : jusqu'où l'on marche avant la question ; `here` : la question suit la précédente au même endroit.
    // `act` : pas de question, on agit. `spots` : la réponse se choisit sur la scène.
    var HALTS = [
        { id: 'night', at: [24, 772], go: 'Rejoins la place de la ville.', title: 'La nuit sur la place', ask: 'Tout le district se réunit dans une ville. Où passe-t-on la nuit ?', ref: 'Michna Bikourim 3:2',
            choices: [{ id: 'square', name: 'Dehors, sur la place' }, { id: 'house', name: 'Dans les maisons' }, { id: 'walk', name: 'En marchant' }],
            hint: 'On marche seulement le jour, et on veut arriver pur au Temple : sous un toit, on risque de devenir impur.', he: 'קוּמוּ וְנַעֲלֶה צִיּוֹן אֶל בֵּית ה׳ אֱלֹהֵינוּ',
            text: 'Tout le monde dort sur la place. Au petit matin, le responsable appelle : « Debout ! Montons à Sion, vers la maison de l’Éternel, notre Dieu ! »' },
        { id: 'ox', here: true, title: 'Le bœuf du convoi', ask: 'Quel animal marche en tête du convoi ?', ref: 'Michna Bikourim 3:3',
            choices: [{ id: 'ox', name: 'Un bœuf' }, { id: 'horse', name: 'Un cheval' }, { id: 'camel', name: 'Un chameau' }], hint: 'C’est un animal qu’on peut offrir au Temple.',
            text: 'Ses cornes sont recouvertes d’or et il porte une couronne d’olivier. Il sera offert à Jérusalem. Une flûte joue devant le convoi.' },
        { id: 'song', at: [-14, 706], go: 'Suis le convoi.', title: 'Le chant de la route', ask: 'Quel verset chante-t-on sur la route ?', verse: true, ref: 'Psaumes 122:1 ; Yerouchalmi Bikourim 3:2', choices: [V1, V2, V3],
            hint: 'Nous ne sommes pas encore arrivés. Cherche le verset qui dit où l’on va.', text: 'On le chante tout le long du chemin. On ne marche que les deux tiers du jour, sans se presser.' },
        { id: 'adorn', at: [14, 414], go: 'Monte en haut de la colline.', title: 'Jérusalem !', ask: 'Voilà Jérusalem ! Que fait-on avant d’entrer ?', ref: 'Michna Bikourim 3:3',
            choices: [{ id: 'adorn', name: 'On embellit les corbeilles' }, { id: 'taste', name: 'On goûte les fruits' }, { id: 'sell', name: 'On vend les plus beaux' }], hint: 'Ces fruits sont réservés pour le Temple : on veut les offrir le plus joliment possible.',
            text: 'On envoie des messagers prévenir la ville. Puis on pare les corbeilles, avec les plus beaux fruits bien en vue.' },
        { id: 'gates', at: [0, 276], go: 'Descends jusqu’à la porte de la ville.', title: 'Aux portes de la ville', ask: 'Tu arrives aux portes. Quel verset dit-on ?', verse: true, ref: 'Psaumes 122:2 ; Yerouchalmi Bikourim 3:2', choices: [V2, V1, V3],
            hint: 'Tes pieds sont dans la porte : quel verset en parle ?', text: 'Les chefs des cohanim et les trésoriers du Temple sortent à ta rencontre. Plus le convoi est grand, plus ils sont nombreux.' },
        { id: 'greet', at: [0, 160], go: 'Monte la rue avec le convoi.', title: 'Les artisans', ask: 'Les artisans te voient passer. Que font-ils ?', ref: 'Michna Bikourim 3:3 ; Bartenoura',
            choices: [{ id: 'stand', name: 'Ils se lèvent et te saluent' }, { id: 'work', name: 'Ils continuent leur travail' }, { id: 'leave', name: 'Ils rentrent chez eux' }], hint: 'La mitsva que tu fais est très précieuse : on t’honore.', he: 'אַחֵינוּ, בָּאתֶם לְשָׁלוֹם',
            text: '« Nos frères, soyez les bienvenus ! » Au travail, un artisan n’est pas obligé de se lever, même devant un sage. Mais pour les bikourim, il se lève.' },
        { id: 'shoulder', at: [0, 26], go: 'Avance jusqu’aux grandes marches.', title: 'La corbeille à l’épaule', ask: 'Voici le mont du Temple. Qui porte ta corbeille ?', ref: 'Michna Bikourim 3:4',
            choices: [{ id: 'me', name: 'Moi, sur mon épaule' }, { id: 'servant', name: 'Un serviteur' }, { id: 'ox', name: 'Le bœuf' }], hint: 'Ici, même un roi fait comme tout le monde.',
            text: 'Même le roi Agrippa prenait la corbeille sur son épaule, jusqu’à la cour du Temple.' },
        { id: 'mount', at: [0, -64], pass: true, title: 'Sur le mont du Temple', ask: 'Tu es sur le mont du Temple. Quel verset dit-on ?', verse: true, ref: 'Psaumes 150:1 ; Yerouchalmi Bikourim 3:2', choices: [V3, V1, V2],
            hint: 'Tu es arrivé au sanctuaire : quel verset en parle ?', text: 'Tu es entré par les portes de ’Houlda, au sud. On entre du côté droit et on fait le tour par la droite.' },
        { id: 'levites', at: [-23, -317.5], go: 'Entre par l’est, jusqu’à la cour devant l’autel.', title: 'Le chant des Lévites', ask: 'Tu entres dans la cour. Comment les Lévites t’accueillent-ils ?', ref: 'Psaumes 30:2 ; Michna Bikourim 3:4',
            choices: [{ id: 'sing', name: 'Ils chantent un psaume' }, { id: 'silent', name: 'Ils se taisent' }, { id: 'shofar', name: 'Ils sonnent du chofar' }], hint: 'Les Lévites sont les musiciens du Temple. Ils utilisent leur voix.', he: 'אֲרוֹמִמְךָ ה׳ כִּי דִלִּיתָנִי',
            text: '« Je t’exalterai, Seigneur, car tu m’as relevé. »' },
        { id: 'read', here: true, title: 'Le remerciement', ask: 'Tu lis un passage de la Torah en hébreu. Que raconte-t-il ?', ref: 'Deutéronome 26:3-10 ; Michna Bikourim 3:6-7',
            choices: [{ id: 'exodus', name: 'La sortie d’Égypte et le pays reçu' }, { id: 'creation', name: 'La création du monde' }, { id: 'noah', name: 'Le déluge' }], hint: 'On remercie pour la terre qui a donné ces fruits. Comment y est-on arrivé ?', he: 'הִגַּדְתִּי הַיּוֹם לַה׳ אֱלֹהֶיךָ',
            kidAsk: 'Ton père lit un passage de la Torah en hébreu. Que raconte-t-il ?', kidText: 'La corbeille est maintenant sur l’épaule de ton père. On lit pour chacun, mot à mot : ainsi, celui qui ne sait pas lire n’a pas honte.',
            text: 'Ta corbeille est encore sur ton épaule. On lit pour chacun, mot à mot : ainsi, celui qui ne sait pas lire n’a pas honte.' },
        { id: 'wave', here: true, act: 'Balancer la corbeille', title: 'Avec le cohen', ref: 'Michna Bikourim 3:6 ; Rambam, Bikourim 3:12', he: 'וְעַתָּה הִנֵּה הֵבֵאתִי אֶת רֵאשִׁית פְּרִי הָאֲדָמָה',
            kidText: 'Ton père descend la corbeille et la tient par le bord. Le cohen met ses mains dessous et ils la balancent ensemble. Puis ton père finit la lecture : « Maintenant j’apporte les premiers fruits de cette terre. »',
            text: 'Tu descends la corbeille et tu la tiens par le bord. Le cohen met ses mains dessous et vous la balancez ensemble. Puis tu finis la lecture : « Maintenant j’apporte les premiers fruits de cette terre. »' },
        { id: 'place', here: true, title: 'Près de l’autel', ask: 'À quel coin de l’autel pose-t-on la corbeille ?', ref: 'Michna Bikourim 3:6 ; Bartenoura',
            spots: [{ id: 'sw', name: 'Sud-ouest', x: -70.6, z: -303.6 }, { id: 'se', name: 'Sud-est', x: -41.4, z: -303.6 }, { id: 'ne', name: 'Nord-est', x: -38.4, z: -335.6 }], hint: 'C’est du côté de la rampe, au sud, et le plus près du Sanctuaire, à l’ouest.',
            kidText: 'Ton père la pose au pied de l’autel, au coin sud-ouest. Il se prosterne, puis vous ressortez. Les fruits sont pour les cohanim. Ce soir, vous dormirez à Jérusalem.',
            text: 'Tu la poses au pied de l’autel, au coin sud-ouest. Tu te prosternes, puis tu ressors. Les fruits sont pour les cohanim. Ce soir, tu dormiras à Jérusalem.' }
    ];
    var END = { he: 'וְשָׂמַחְתָּ בְכָל הַטּוֹב אֲשֶׁר נָתַן לְךָ ה׳ אֱלֹהֶיךָ וּלְבֵיתֶךָ', ref: 'Deutéronome 26:11', text: 'Et tu te réjouiras pour tous les biens que l’Éternel, ton Dieu, aura donnés à toi et à ta famille.' };

    // Pendant la visite libre : ce qu'on lit en s'approchant.
    var VISIT = [
        { id: 'crest', x: 14, z: 414, r: 40, he: 'יְרוּשָׁלַיִם', name: 'Jérusalem', text: 'Trois fois par an, à Pessa’h, Chavouot et Souccot, tout le peuple montait au Temple.', ref: 'Deutéronome 16:16' },
        { id: 'gate', x: 0, z: 258, r: 24, he: 'שַׁעַר הָעִיר', name: 'La porte de la ville', text: 'Les chefs des cohanim sortaient jusqu’ici accueillir le convoi.', ref: 'Michna Bikourim 3:3' },
        { id: 'hulda', x: 0, z: 14, r: 26, he: 'שַׁעֲרֵי חֻלְדָּה', name: 'Les portes de ’Houlda', text: 'Au sud, deux portes servaient à entrer et à sortir. On a retrouvé leurs grandes marches.', ref: 'Michna Middot 1:3' },
        { id: 'mount', x: 0, z: -70, r: 30, he: 'הַר הַבַּיִת', name: 'Le mont du Temple', text: 'Il mesurait 500 coudées de côté. C’est au sud qu’il y avait le plus d’espace.', ref: 'Michna Middot 2:1' },
        { id: 'soreg', x: 141, z: -317.5, r: 16, he: 'סוֹרֵג', name: 'Le soreg', text: 'Une barrière basse, haute de dix paumes, entourait la partie la plus sainte.', ref: 'Michna Middot 2:3' },
        { id: 'women', x: 60, z: -317.5, r: 34, he: 'עֶזְרַת נָשִׁים', name: 'La cour des femmes', text: 'Elle est carrée, avec une salle à ciel ouvert dans chaque coin. Les Lévites y chantaient à Souccot, sur les quinze marches en demi-cercle.', ref: 'Michna Middot 2:5 ; Soucca 5:4' },
        { id: 'nicanor', x: -4, z: -317.5, r: 13, he: 'שַׁעַר נִקָּנוֹר', name: 'La porte de Nicanor', text: 'Toutes les portes ont été recouvertes d’or, sauf celle-ci : elle est restée en cuivre, qui brillait comme l’or.', ref: 'Michna Middot 2:3' },
        { id: 'altar', x: -23, z: -304, r: 12, he: 'מִזְבֵּחַ', name: 'L’autel', text: 'Il est fait de pierres entières, blanchies à la chaux, que le fer n’a jamais touchées. On y monte par une rampe, au sud.', ref: 'Michna Middot 3:1-4' },
        // La rampe et le haut de l'autel, avec les cohanim : Middot 3:1 et 3:3 (une coudée pour leurs pas), Yoma 4:5 (on monte à l'est, on descend à l'ouest), Zevachim 6:3 (on tourne par la droite).
        { id: 'ramp', x: -56, z: -270, r: 7, he: 'כֶּבֶשׁ', name: 'La rampe', text: 'Elle n’a pas de marches. Chaque jour, les cohanim montent du côté est et redescendent du côté ouest. À Kippour, le cohen gadol monte au milieu.', ref: 'Michna Middot 3:3 ; Yoma 4:5' },
        { id: 'altarTop', x: -56, z: -321, r: 0, he: 'רֹאשׁ הַמִּזְבֵּחַ', name: 'En haut de l’autel', text: 'Un chemin d’une coudée fait le tour du feu, pour les pas des cohanim. Ils montent, tournent par la droite, puis redescendent.', ref: 'Michna Middot 3:1 ; Zevachim 6:3' },
        { id: 'heikhal', x: -23, z: -328, r: 14, he: 'הֵיכָל', name: 'Le Sanctuaire', text: 'Sa façade mesure cent coudées de haut, environ cinquante mètres. Une vigne d’or pendait au-dessus de l’entrée.', ref: 'Michna Middot 3:8 ; 4:6' },
        // Avec les cohanim : la cour de l'autel, l'oulam, puis le Saint (`room`). Places du Saint : la table au nord, la ménorah au sud (Exode 26:35), l'autel d'or au milieu, un peu vers l'entrée (Rambam, Beit HaBe'hira 3:17).
        { id: 'laver', x: -84, z: -298, r: 9, he: 'כִּיּוֹר', name: 'La cuve', text: 'Les cohanim s’y lavent les mains et les pieds avant d’entrer. Ben Katin lui a fait douze robinets.', ref: 'Michna Middot 3:6 ; Yoma 3:10' },
        { id: 'ulam', x: -101, z: -317.5, r: 13, he: 'אוּלָם', name: 'L’oulam', text: 'C’est le vestibule. Près de la porte, une table de marbre et une table d’or pour les pains. En haut, la vigne d’or et la lampe d’or de la reine Hélène.', ref: 'Michna Ménahot 11:7 ; Middot 3:8 ; Yoma 3:10' },
        { id: 'holy', room: true, x: -123, z: -317.5, r: 9, he: 'הַקֹּדֶשׁ', name: 'Le Saint', text: 'Il mesure 40 coudées sur 20, et 40 de haut. Tout est couvert d’or. Seuls les cohanim y entrent, pour servir.', ref: 'Michna Middot 4:1 ; 4:6-7 ; Kélim 1:9' },
        { id: 'table', room: true, x: -144, z: -324.5, r: 4.6, he: 'שֻׁלְחָן', name: 'La table', text: 'Elle est au nord. Ses douze pains y restent tout le temps : quand on enlève les anciens, on glisse les nouveaux.', ref: 'Michna Ménahot 11:7' },
        { id: 'menorah', room: true, x: -144, z: -310.5, r: 4.6, he: 'מְנוֹרָה', name: 'La ménorah', text: 'Elle est au sud. Le cohen monte sur une pierre à trois marches pour s’occuper de ses sept lampes.', ref: 'Michna Tamid 3:9' },
        { id: 'goldAltar', room: true, x: -139, z: -317.5, r: 3.4, he: 'מִזְבַּח הַזָּהָב', name: 'L’autel d’or', text: 'Il est au milieu. On y brûle l’encens chaque matin et chaque soir.', ref: 'Exode 30:7-8' }
    ];
    // Ce qu'on lit en passant d'un lieu à l'autre.
    var NOTES = {
        // Kélim 1:8-9 ; Yoma 4:3 (on se lave les mains et les pieds avant de servir).
        line: { he: 'עֶזְרַת כֹּהֲנִים', name: 'La cour des cohanim', text: 'Plus loin, les cohanim servent Dieu. Pour entrer dans le Sanctuaire, ils se lavent d’abord les mains et les pieds.', ref: 'Michna Kélim 1:8-9' },
        // Yoma 5:1, avec Bartenoura : la première parokhet est repliée au sud, la seconde au nord. Rabbi Yossé n'en compte qu'une ; Rambam (Beit HaBe'hira 4:2) en compte deux.
        parokhet: { he: 'שְׁתֵּי הַפָּרוֹכוֹת', name: 'Les deux parokhot', text: 'Deux grands rideaux, à une coudée l’un de l’autre. Derrière, c’est le Saint des saints. Seul le cohen gadol y entrait, le jour de Yom Kippour.', ref: 'Michna Yoma 5:1 ; Kélim 1:9' },
        // Yoma 5:1 (la pelle à droite, la cuillère à gauche) ; Lévitique 16:4 et 16:17.
        between: { he: 'בֵּין הַפָּרוֹכוֹת', name: 'Entre les deux parokhot', text: 'Tu portes les habits de lin blanc. À droite, la pelle de braises ; à gauche, la cuillère d’encens. Tu entres par le sud et tu ressors au nord.', ref: 'Michna Yoma 5:1' },
        // Yoma 5:2 et Rambam, Beit HaBe'hira 4:1.
        inner: { he: 'קֹדֶשׁ הַקֳּדָשִׁים', name: 'Le Saint des saints', text: 'Dans le second Temple, l’arche n’est plus là. Il reste une pierre, haute de trois doigts : on l’appelle « chetiya », la fondation.', ref: 'Michna Yoma 5:2' },
        incense: { he: 'קְטֹרֶת', name: 'L’encens', text: 'Tu as posé la pelle sur la pierre et versé l’encens sur les braises. Toute la maison se remplit de fumée.', ref: 'Michna Yoma 5:1-2' },
        // Yoma 5:1, avec Bartenoura (« que l'année soit pluvieuse »).
        prayer: { he: 'תְּפִלָּה קְצָרָה', name: 'Une courte prière', text: 'De retour dans le Saint, tu pries pour une année de pluie. Mais pas longtemps : dehors, le peuple t’attend et s’inquiète.', ref: 'Michna Yoma 5:1' }
    };

    // --- Le chemin : pour chaque z, la position x et la hauteur y de la route ------------------------------------------------------------------------------
    var ROAD = [[980, -6, 0], [900, 0, 0], [840, 10, 1.5], [772, 24, 8], [700, -20, 20], [620, -58, 34], [540, -20, 49], [470, 34, 66], [412, 14, 76], [340, -14, 63], [275, 0, 57], [200, 0, 64], [100, 0, 76], [30, 0, 84], [0, 0, 91]];
    function roadAt(z) {
        var i = 0, n = ROAD.length;
        if (z >= ROAD[0][0]) return { x: ROAD[0][1], y: ROAD[0][2] };
        if (z <= ROAD[n - 1][0]) return { x: ROAD[n - 1][1], y: ROAD[n - 1][2] };
        while (z < ROAD[i + 1][0]) i++;
        var a = ROAD[i], b = ROAD[i + 1], t = (a[0] - z) / (a[0] - b[0]), h = a[0] - b[0];
        // Une courbe lisse qui passe par chaque point ; à plat aux sommets et aux creux.
        function slope(k, c) { if (k <= 0 || k >= n - 1) return 0; var p = (ROAD[k][c] - ROAD[k - 1][c]) / (ROAD[k - 1][0] - ROAD[k][0]), q = (ROAD[k + 1][c] - ROAD[k][c]) / (ROAD[k][0] - ROAD[k + 1][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }
        function curve(c) { var u = t * t, w = u * t; return a[c] * (2 * w - 3 * u + 1) + slope(i, c) * h * (w - 2 * u + t) + b[c] * (3 * u - 2 * w) + slope(i + 1, c) * h * (w - u); }
        return { x: curve(1), y: curve(2) };
    }
    // Le cap de la route vers Jérusalem (0 : plein nord).
    function heading(z) { var a = roadAt(z + 2), b = roadAt(z - 2); return Math.atan2(b.x - a.x, 4); }

    // --- Le Temple : les places et les hauteurs -------------------------------------------------------------------------------------------------------------------
    var AXIS = -317.5, MOUNT = 122;
    var LEVEL = { mount: MOUNT, women: MOUNT + 6, israel: MOUNT + 13.5, priests: MOUNT + 16, ulam: MOUNT + 22 };
    var ALTAR = { x0: -72, x1: -40, z0: -337, z1: -305, ramp: { x0: -64, x1: -48, z1: -275 } };
    var LINE = -28;          // la limite de la cour des cohanim : on ne la passe que pour l'offrande
    // Le Sanctuaire, d'est en ouest (Middot 4:7) : mur de l'oulam 5, oulam 11, mur 6, le Saint 40, une coudée entre les deux parokhot, le Saint des saints 20, mur 6, puis les cellules.
    // `half` : la demi-largeur du dedans ; `high` : sa hauteur (4:6) ; `door`, `gate` : les demi-largeurs des deux entrées (4:1 ; 3:7).
    // `inner` : la seconde parokhet. Une coudée les sépare (Yoma 5:1), mais on en dessine 2,4, prises sur le Saint des saints : sinon la pelle et la cuillère, tenues à la main, traversent les rideaux (demande de Ruben).
    var HOUSE = { front: -94, ulam: -99, wall: -110, holy: -116, veil: -156, inner: -158.4, back: -177, end: -194, half: 10, high: 40, door: 5, gate: 10, side: 50, ulamSide: 45, body: 35 };
    var THINGS = { table: [-144, AXIS - 7], menorah: [-144, AXIS + 7], step: [-141.9, AXIS + 7], goldAltar: [-139, AXIS], marbleTable: [-105, AXIS - 12], goldTable: [-105, AXIS + 12], laver: [-84, -298], stone: [-168, AXIS] };
    // Le chemin du cohen gadol, le jour de Kippour : par le sud, entre les parokhot, jusqu'au nord, puis le long du rideau jusqu'au milieu, face à la pierre (Yoma 5:1, Bartenoura).
    var KIPPUR = [[-154.2, AXIS + 9], [-157.2, AXIS + 9], [-157.2, AXIS - 9], [-160.4, AXIS - 9], [-160.4, AXIS], [-163.5, AXIS]];
    // À quelle distance devant soi tenir la pelle (à droite) et la cuillère (à gauche), pour qu'elles ne touchent pas les parokhot : `yaw`, le cap du regard.
    // La première parokhet s'ouvre au sud, la seconde au nord.
    var HOLD = { far: 1.35, near: 0.57, side: 0.5, r: 0.45 };
    function holdAt(p, yaw) {
        var s = Math.sin(yaw), c = Math.cos(yaw);
        function hits(f) {
            return [-1, 1].some(function (k) {
                var x = p.x + s * f + c * k * HOLD.side, z = p.z - c * f + s * k * HOLD.side - AXIS;
                return [[HOUSE.veil, 1], [HOUSE.inner, -1]].some(function (q) { return z * q[1] < 7.3 && (p.x > q[0] ? x - q[0] : q[0] - x) < HOLD.r; });
            });
        }
        for (var f = HOLD.far; f > HOLD.near; f -= 0.01) if (!hits(f)) return f;
        return HOLD.near;
    }
    var OUT = [-150.5, AXIS + 2.8];
    // « Au Temple » : en haut des quinze marches, devant la porte de Nicanor, l'entrée de la cour. De là, on va où l'on veut.
    var ENTRY = [-13, AXIS];
    function stairs(d, count) { return Math.max(0, Math.min(count, Math.ceil(d / 0.5))) * 0.5; }
    // L'autel, où l'on monte par la rampe : une pente sans marches, puis le chemin des cohanim autour du feu (Middot 3:1 et 3:3).
    // `mid` : le milieu ; `top` : la demi-largeur du haut ; `high` : sa hauteur ; `walk` et `fire` : on marche entre les deux.
    var RISE = { x: (ALTAR.x0 + ALTAR.x1) / 2, z: (ALTAR.z0 + ALTAR.z1) / 2, top: 14, high: 9, walk: 12.6, fire: 9.8, edge: 0.8 };
    // De combien le sol monte ici, au-dessus de la cour.
    function altarY(x, z) {
        var r = ALTAR.ramp, head = RISE.z + RISE.top;
        if (Math.abs(x - RISE.x) <= RISE.top && Math.abs(z - RISE.z) <= RISE.top) return RISE.high;
        return x > r.x0 && x < r.x1 && z > head && z < r.z1 ? RISE.high * (r.z1 - z) / (r.z1 - head) : 0;
    }
    // Là où l'on marche : la rampe, sans aller jusqu'à ses bords, puis le tour du feu.
    function onAltar(x, z) {
        var r = ALTAR.ramp, d = Math.max(Math.abs(x - RISE.x), Math.abs(z - RISE.z));
        return d <= RISE.walk && d >= RISE.fire || x > r.x0 + RISE.edge && x < r.x1 - RISE.edge && z >= RISE.z + RISE.fire && z <= r.z1 + R;
    }
    // La hauteur du sol sur le mont, marches comprises.
    function mountY(x, z) {
        if (z > -250 || z < -385 || x > 127 || x < -205) return LEVEL.mount;
        if (x > 117) return LEVEL.mount + stairs(127 - x, 12);
        if (x > -18) { var r = Math.sqrt((x + 18) * (x + 18) + (z - AXIS) * (z - AXIS)); return LEVEL.women + stairs(12 - r, 15); }
        if (x < -76 && Math.abs(z - AXIS) < 50) return LEVEL.priests + stairs((-76 - x) / 2.9 + 1e-6, 12);
        return x > -29 ? LEVEL.israel : LEVEL.priests + altarY(x, z);
    }
    // Les murs où l'on bute, sur le mont : [x0, z0, x1, z1].
    var DOOR = 5;
    var WALLS = [[117, -385, 122, AXIS - DOOR], [117, AXIS + DOOR, 122, -250], [-23, -385, -18, AXIS - DOOR], [-23, AXIS + DOOR, -18, -250], [-205, -255, 122, -250], [-205, -385, 122, -380],
        [77, -290, 117, -250], [77, -385, 117, -345], [-18, -290, 22, -250], [-18, -385, 22, -345],
        [140.4, -402, 141.6, AXIS - 7], [140.4, AXIS + 7, 141.6, -233], [-216, -234, 141, -233], [-216, -402, 141, -401], [-217, -402, -216, -233], [-250, -48, 250, 0]];
    // Ce qui arrête un cohen au-delà de LINE.
    var around = function (p, w, d) { return [p[0] - w / 2, p[1] - d / 2, p[0] + w / 2, p[1] + d / 2]; };
    var H = HOUSE, INSIDE = [[ALTAR.x0, ALTAR.z0, ALTAR.x1, ALTAR.z1], [ALTAR.ramp.x0, ALTAR.z1, ALTAR.ramp.x1, ALTAR.ramp.z1], around(THINGS.laver, 6, 6),
        [H.ulam, AXIS - H.side, H.front, AXIS - H.gate], [H.ulam, AXIS + H.gate, H.front, AXIS + H.side], [H.holy, AXIS - H.side, H.front, AXIS - H.ulamSide], [H.holy, AXIS + H.ulamSide, H.front, AXIS + H.side],
        [H.end, AXIS - H.side, H.wall, AXIS - H.door], [H.end, AXIS + H.door, H.wall, AXIS + H.side], [H.end, AXIS - H.body, H.holy, AXIS - H.half], [H.end, AXIS + H.half, H.holy, AXIS + H.body], [H.end, AXIS - H.half, H.veil, AXIS + H.half],
        around(THINGS.table, 2, 1), around(THINGS.menorah, 1, 2), around(THINGS.step, 1.6, 1.6), around(THINGS.goldAltar, 1, 1), around(THINGS.marbleTable, 2, 3), around(THINGS.goldTable, 2, 3)];
    // Les murs est du Saint n'occupent que leurs six coudées : dedans, on va d'un mur à l'autre.
    INSIDE[7][0] = INSIDE[8][0] = H.holy;
    function inHoly(p) { return !!p.up && p.x < H.holy && p.x > H.veil && Math.abs(p.z - AXIS) < H.half; }
    function atLine(p) { return !!p.up && !p.kohen && p.x < LINE + 3 && p.x > LINE && p.z < -250 && p.z > -385; }
    function atVeil(p) { return inHoly(p) && p.x < H.veil + 5; }
    var R = 1;
    var LIMIT = { x0: -240, x1: 240, z0: -490, z1: -50 };
    // La demi-largeur où l'on peut marcher avant le mont.
    function halfWidth(z) { return z > 850 ? 56 : z > 836 ? 8 + (z - 836) * 3.4 : Math.abs(z - 772) < 24 ? 22 : z < 28 ? 26 : 7; }
    // `p.up` : on est sur le mont. `stop` : la limite nord de l'étape en cours, avant le mont.
    function blocked(p, x, z, stop) {
        if (!p.up) {
            var road = roadAt(z), lim = z < 3 ? 0 : z;
            if (lim < (stop === undefined ? 3 : stop) || z > 946 || Math.abs(x - road.x) > halfWidth(z)) return true;
            return PLANTS.some(function (t) { return (x - t.x) * (x - t.x) + (z - t.z) * (z - t.z) < 5; }) || (x - TABLE.x) * (x - TABLE.x) + (z - TABLE.z) * (z - TABLE.z) < 9;
        }
        if (x < LIMIT.x0 || x > LIMIT.x1 || z < LIMIT.z0 || z > LIMIT.z1) return true;
        if (x < LINE + 1 && x > -205 && z < -250 && z > -385) {
            if (!p.kohen) return true;
            if (!onAltar(x, z) && INSIDE.some(function (w) { return x > w[0] - R && x < w[2] + R && z > w[1] - R && z < w[3] + R; })) return true;
        }
        return WALLS.some(function (w) { return x > w[0] - R && x < w[2] + R && z > w[1] - R && z < w[3] + R; });
    }
    // La caméra qui suit le personnage peut-elle se placer en (x, z) quand il est en `p` ? Ni dans un mur, ni dans une maison de la rue, ni dans une plante.
    function clear(p, x, z) {
        // Chez les cohanim aussi : ni dans l'autel (sauf quand on est dessus), ni dans les murs et les objets du Sanctuaire.
        if (p.up) {
            var hits = function (w) { return x > w[0] - 0.5 && x < w[2] + 0.5 && z > w[1] - 0.5 && z < w[3] + 0.5; };
            return !(x < LIMIT.x0 || x > LIMIT.x1 || z < LIMIT.z0 || z > LIMIT.z1) && !WALLS.some(hits) && !(altarY(p.x, p.z) > 0 ? INSIDE.slice(2) : INSIDE).some(hits);
        }
        if (p.z < 275 && z > 28 && Math.abs(x - roadAt(z).x) > 7.5) return false;
        return !PLANTS.some(function (t) { return (x - t.x) * (x - t.x) + (z - t.z) * (z - t.z) < 6; });
    }
    function walk(p, dx, dz, stop) {
        var out = { x: p.x, z: p.z, up: p.up, kohen: p.kohen }, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.4));
        for (var i = 0; i < n; i++) {
            var nx = out.x + dx / n, nz = out.z + dz / n;
            if (!blocked(out, nx, nz, stop)) { out.x = nx; out.z = nz; }
            else if (!blocked(out, nx, out.z, stop)) out.x = nx;
            else if (!blocked(out, out.x, nz, stop)) out.z = nz;
            else if (!out.up) { var c = roadAt(nz).x, side = c > out.x ? 1 : -1; if (Math.abs(nz - out.z) > 1e-4 && !blocked(out, out.x + side * 0.3, nz, stop)) { out.x += side * 0.3; out.z = nz; } }   // le chemin tourne : on suit son bord
        }
        return out;
    }
    // Pour qui se laisse guider : le prochain point à viser. Avant le mont, la route ; sur le mont, le tour par la droite.
    var TOUR = [[0, -66], [70, -130], [128, -225], [158, -290], [150, AXIS], [110, AXIS], [30, AXIS], [-26.5, AXIS]];
    // Avec les cohanim : l'autel contourné par le nord, l'oulam, puis le Saint jusqu'aux parokhot.
    var WAY = [[-34, AXIS], [-35, -343], [-75, -343], [-88, AXIS], [-104, AXIS], [-122, AXIS], [-134, AXIS + 2.8], [-153, AXIS + 2.8]];
    function guide(p, to) {
        if (!p.up) { if (p.z - to[1] < 9) return to; var z = Math.max(to[1], p.z - 8); return [z > 845 ? to[0] : roadAt(z).x, z]; }
        // Sur l'autel : on en redescend d'abord, par le tour du feu puis par la rampe.
        if (p.kohen && altarY(p.x, p.z) > 0) {
            var ax = p.x - RISE.x, az = p.z - RISE.z, mid = (RISE.walk + RISE.fire) / 2;
            if (az > mid - 1) return Math.abs(ax) < 6 ? [RISE.x, ALTAR.ramp.z1 + 3] : [RISE.x, RISE.z + mid];
            return Math.abs(ax) > mid - 1 ? [RISE.x + (ax < 0 ? -mid : mid), RISE.z + mid] : [RISE.x + (ax < 0 ? -mid : mid), p.z];
        }
        // Au pied de la rampe : on s'écarte vers l'est, sinon l'on remonterait.
        if (p.kohen && Math.abs(p.x - RISE.x) < 10 && p.z >= ALTAR.ramp.z1 && p.z < ALTAR.ramp.z1 + 12) return [RISE.x + 15, ALTAR.ramp.z1 + 7];
        var best = 0, bd = 1e9, tour = p.kohen ? TOUR.concat(WAY) : TOUR;
        tour.forEach(function (t, k) { var d = Math.hypot(t[0] - p.x, t[1] - p.z); if (d < bd) { bd = d; best = k; } });
        var a = tour[best], b = tour[Math.min(tour.length - 1, best + 1)];
        // Déjà passé ce point : on vise le suivant.
        if (bd < (p.x < H.front ? 1.5 : 6) || (b[0] - a[0]) * (p.x - a[0]) + (b[1] - a[1]) * (p.z - a[1]) > 0) return b;
        return a;
    }
    var TABLE = { x: 0, z: 846 };

    // --- La partie. `phase` : 'field' (repérer les fruits), 'basket' (garnir), 'walk' (avancer), 'ask', 'show' (on lit), 'done' ----------------------------------
    function shuffle(list, rng) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function createGame(options) { return { rng: (options && options.rng) || Math.random, phase: 'field', tied: [], stack: [], i: 0, clean: true, results: [], choices: [] }; }
    function plant(id) { return PLANTS.filter(function (p) { return p.id === id; })[0] || null; }
    // Nouer le jonc : 'tied', 'full' (les sept y sont), 'wrong' (pas une des sept espèces), ''.
    function tie(g, id) {
        if (g.phase !== 'field' || !plant(id) || g.tied.indexOf(id) >= 0) return '';
        if (!SPECIES.some(function (s) { return s.id === id; })) return 'wrong';
        g.tied.push(id);
        if (g.tied.length < SPECIES.length) return 'tied';
        g.phase = 'basket';
        dealBasket(g);
        return 'full';
    }
    function dealBasket(g) {
        var left = SPECIES.slice(g.stack.length);
        g.choices = shuffle([left[0]].concat(shuffle(left.slice(1), g.rng).slice(0, 2)), g.rng).map(function (s) { return s.id; });
    }
    // Mettre une espèce dans la corbeille. La dernière n'est pas une question : elle n'est pas comptée.
    function put(g, id) {
        var k = g.stack.length;
        if (g.phase !== 'basket' || g.choices.indexOf(id) < 0) return '';
        if (id !== SPECIES[k].id) { g.clean = false; g.choices = g.choices.filter(function (c) { return c !== id; }); return 'wrong'; }
        if (g.choices.length > 1 || !g.clean) g.results.push({ id: id, right: g.clean });
        g.clean = true;
        g.stack.push(id);
        if (g.stack.length === SPECIES.length) { g.phase = 'walk'; g.choices = []; return 'full'; }
        dealBasket(g);
        return 'put';
    }
    function halt(g) { return HALTS[g.i] || null; }
    // On est arrivé à l'étape : la question se pose.
    function arrive(g) {
        var h = halt(g);
        if (g.phase !== 'walk' || !h) return false;
        g.clean = true;
        g.phase = 'ask';
        g.choices = h.act ? [] : shuffle((h.spots || h.choices).map(function (c) { return c.id; }), g.rng);
        return true;
    }
    function reached(g, p) { var h = halt(g); return g.phase === 'walk' && !!h && (h.here || (h.pass ? !p.up && p.z < 5 : !p.up ? p.z <= h.at[1] + 1 && h.at[1] > 0 : Math.hypot(p.x - h.at[0], p.z - h.at[1]) < 4)); }
    function answer(g, id) {
        var h = halt(g);
        if (g.phase !== 'ask') return '';
        if (h.act) { g.phase = 'show'; return 'right'; }
        if (g.choices.indexOf(id) < 0) return '';
        if (id !== (h.spots || h.choices)[0].id) { g.clean = false; g.choices = g.choices.filter(function (c) { return c !== id; }); return 'wrong'; }
        g.results.push({ id: h.id, right: g.clean });
        g.phase = 'show';
        return 'right';
    }
    function next(g) { if (g.phase !== 'show') return false; g.i += 1; g.phase = g.i >= HALTS.length ? 'done' : 'walk'; return true; }
    function found(g) { return g.results.filter(function (r) { return r.right; }).length; }
    var TOTAL = SPECIES.length - 1 + HALTS.filter(function (h) { return !h.act; }).length;

    function near(p) {
        var best = null, bd = 1, rise = p.up ? altarY(p.x, p.z) : 0;
        if (rise > 0) return VISIT.filter(function (v) { return v.id === (rise < RISE.high ? 'ramp' : 'altarTop'); })[0];
        VISIT.forEach(function (v) { if ((v.z < 0) !== !!p.up || !!v.room !== inHoly(p) || (v.id === 'ulam') !== (!inHoly(p) && !!p.up && p.x < H.front + 1)) return; var d = Math.hypot(p.x - v.x, p.z - v.z) / v.r; if (d < bd) { bd = d; best = v; } });
        return best;
    }
    function nearPlant(p) {
        var best = null, bd = 7;
        PLANTS.forEach(function (t) { var d = Math.hypot(p.x - t.x, p.z - t.z); if (d < bd) { bd = d; best = t; } });
        return p.up ? null : best;
    }

    return { SPECIES: SPECIES, DECOYS: DECOYS, PLANTS: PLANTS, FIELD: FIELD, BASKET: BASKET, HALTS: HALTS, END: END, VISIT: VISIT, ROAD: ROAD, AXIS: AXIS, LEVEL: LEVEL, ALTAR: ALTAR, RISE: RISE, altarY: altarY, onAltar: onAltar, LINE: LINE, HOUSE: HOUSE, THINGS: THINGS, KIPPUR: KIPPUR, HOLD: HOLD, holdAt: holdAt, OUT: OUT, ENTRY: ENTRY, NOTES: NOTES, inHoly: inHoly, atLine: atLine, atVeil: atVeil, WALLS: WALLS, TOUR: TOUR, TABLE: TABLE, TOTAL: TOTAL,
        roadAt: roadAt, heading: heading, halfWidth: halfWidth, mountY: mountY, blocked: blocked, clear: clear, walk: walk, guide: guide, createGame: createGame, plant: plant, tie: tie, put: put, halt: halt, arrive: arrive, reached: reached,
        answer: answer, next: next, found: found, near: near, nearPlant: nearPlant };
}));
