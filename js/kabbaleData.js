// =========================================================================
// === LA KABBALE (MYSTIQUE JUIVE) — DONNÉES ===
// =========================================================================
// Contenu rédigé pour l'application à partir des sources citées (Talmud, Zohar, Étz Haïm, Pardès Rimonim, Tanya, Tomer Dévora, ouvrages de référence). L'écran est dans
// js/app/kabbale.js, ce qui se calcule dans js/kabbaleCore.js (testé dans tests/kabbaleCore.test.js). Comme pour le Machiah (js/messiahData.js), chaque élément porte un `level` :
//  - 'consensus' : ce que toute la tradition classique, ou un usage quasi universel, admet ;
//  - 'opinion'   : une position d'un maître ou d'une école (kabbale de l'Arizal, de la Hassidout, d'un décisionnaire…) ; d'autres peuvent différer ;
//  - 'tradition' : une attribution ou un récit transmis (qui a écrit quoi, aggada, correspondances symboliques) que la recherche historique discute ou ne confirme pas.
// Outil d'étude, pas une décision de halakha ni un cours de Kabbale : la tradition demande un maître.
// À RELIRE PAR UN RAV avant publication : la rigueur des formulations sur Ein Sof et les séfirot, l'âge et les conditions d'étude (§ STUDY), les correspondances (corps, patriarches),
// l'attribution du Zohar (§ ZOHAR.authorship) et les coutumes (§ PRACTICES). Cette note est pour le développeur : elle ne s'affiche pas dans l'application.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.KabbaleData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var LEVELS = ['consensus', 'opinion', 'tradition'];

    // 1. Ce que c'est.
    var DEFINITION = {
        he: 'קַבָּלָה',
        fr: 'La Kabbale (« réception », « tradition reçue ») est l’enseignement mystique du judaïsme : ce que la Torah laisse entendre de Dieu, de la création, de l’âme et du sens intérieur des mitsvot. On l’appelle aussi « Torat haSod » (la Torah du secret) ou « Pnimiyout haTorah » (le côté intérieur de la Torah).',
        principle: 'Elle ne remplace ni le Talmud ni la halakha : elle cherche ce qu’il y a derrière les mots et les gestes, sans rien retirer à ce qui est écrit ni à ce qui est dû. Les maîtres de la Kabbale étaient d’abord des maîtres du Talmud.',
        ref: 'Mishna Haguiga 2:1 ; Haguiga 11b-14b'
    };

    // Les quatre niveaux de lecture de la Torah (PaRDeS). Le mot est tiré de « Pardès » (Haguiga 14b : « les quatre qui sont entrés au Pardès »), les quatre sens sont explicités par les kabbalistes du XIIIe siècle.
    var PARDES = [
        { id: 'pchat', he: 'פְּשָׁט', fr: 'Pchat', meaning: 'Le sens simple', level: 'consensus', text: 'Ce que dit le texte, lu dans son contexte : le sens littéral, que Rachi cherche en premier.' },
        { id: 'remez', he: 'רֶמֶז', fr: 'Rémez', meaning: 'L’allusion', level: 'consensus', text: 'Ce que le texte suggère par un mot, une lettre ou un nombre : la guématria et les « signes » en font partie.' },
        { id: 'drach', he: 'דְּרַשׁ', fr: 'Drach', meaning: 'L’interprétation', level: 'consensus', text: 'Ce que les Sages en tirent : le midrach, l’aggada et la halakha, par les règles d’interprétation de la Torah.' },
        { id: 'sod', he: 'סוֹד', fr: 'Sod', meaning: 'Le secret', level: 'consensus', text: 'Le sens caché, qui touche à Dieu, aux mondes et à l’âme : c’est le domaine propre de la Kabbale.' }
    ];
    var PARDES_REF = 'Haguiga 14b (les quatre qui sont entrés au Pardès) ; Rabbénou Bé’hayé et le Zohar (les quatre niveaux, XIIIe siècle)';

    // Ce que la Kabbale n’est pas : les malentendus les plus courants.
    var NOT = [
        { id: 'magic', fr: 'Ni magie ni porte-bonheur', text: 'Les amulettes, objets « kabbalistiques » ou formules vendus pour attirer la chance ne sont pas l’enseignement de la tradition : ses maîtres exigent d’abord la Torah, les mitsvot et le travail sur soi.' },
        { id: 'halakha', fr: 'Pas une autre loi', text: 'La Kabbale n’abroge aucune mitsva et ne crée pas d’autre religion. Quand un usage kabbalistique s’oppose à une halakha claire du Talmud, c’est en général le Talmud qui l’emporte ; certains usages (surtout séfarades et ’hassidiques) sont toutefois entrés dans la pratique.' },
        { id: 'divide', fr: 'Pas un Dieu divisé', text: 'Les séfirot ne sont ni des dieux, ni des morceaux de Dieu. Le Rambam (2e et 3e principes de foi) exclut tout corps et toute division en Dieu, et les kabbalistes s’y rattachent : les images du corps ou du couple sont des métaphores.' },
        { id: 'quick', fr: 'Pas un savoir de vitrine', text: 'La tradition met en garde contre l’étude seule, sans maître et sans bases (voir « Qui peut l’étudier ? »). Le cours en une heure ou le livre de développement personnel ne remplace pas les sources.' }
    ];

    // Qui peut l'étudier. Les conditions varient : les afficher comme des opinions, non comme une règle.
    var STUDY = [
        { id: 'mishna', fr: 'Une étude réservée, dès la Michna', level: 'consensus', text: 'On n’enseigne pas Maassé Béréchit à deux, ni Maassé Mérkava à un seul, à moins qu’il ne soit sage et ne comprenne de lui-même.', ref: 'Mishna Haguiga 2:1' },
        { id: 'belly', fr: 'D’abord le Talmud et la halakha', level: 'opinion', text: 'Les décisionnaires (Rema et Chakh sur Yoré Déa 246) réservent l’étude de la Kabbale à celui qui s’est d’abord rempli de Talmud et de halakha ; on cite souvent l’âge de 40 ans et d’être marié. L’âge et les conditions diffèrent selon les maîtres.', ref: 'Choulhan Aroukh, Yoré Déa 246 (Rema, Chakh)' },
        { id: 'open', fr: 'Une porte ouverte à tous', level: 'opinion', text: 'Selon la tradition de l’Arizal, transmise par Rabbi Haïm Vital, l’époque est venue où l’on peut étudier la Kabbale plus largement. La ’Hassidout (Baal Chem Tov, Tanya) en a diffusé le cœur, traduit en travail intérieur ; d’autres communautés restent plus réservées.', ref: 'Rabbi Haïm Vital, introduction au Chaar HaHakdamot ; Tanya' },
        { id: 'advice', fr: 'Un maître, des textes sûrs', level: 'consensus', text: 'Quel que soit l’âge, la règle est de ne pas étudier seul sans guide et de demander à son rabbin. Pour commencer, on prend des textes qui relient la Kabbale à la vie : le Tomer Dévora du Ramak, le Tanya, la Messilat Yecharim.', ref: '' }
    ];

    // 2. Histoire : de la Michna à nos jours. `people` : identifiants de maîtres de la chaîne de transmission (js/transmissionMedievalData.js).
    var ERAS = [
        { id: 'merkava', n: 1, he: 'מַעֲשֵׂה מֶרְכָּבָה', fr: 'Maassé Mérkava et Maassé Béréchit', when: 'Époque de la Michna et du Talmud', level: 'consensus',
          text: 'Le Talmud parle déjà d’un enseignement caché : le « char » (la vision d’Ézéchiel) et la création. Il raconte l’histoire des quatre sages entrés au Pardès, dont seul Rabbi Akiva est sorti en paix.',
          refs: 'Haguiga 11b-16a ; Ézéchiel 1', people: [] },
        { id: 'heikhalot', n: 2, he: 'סִפְרוּת הַהֵיכָלוֹת', fr: 'Les livres des Hékhalot', when: 'Vers les IIIe–VIIIe siècles', level: 'tradition',
          text: 'Des textes d’ascension spirituelle à travers les « palais » célestes, attribués par la tradition à Rabbi Yichmaël et Rabbi Akiva. Leur date et leur milieu font débat entre historiens.',
          refs: 'Hékhalot Rabbati, Hékhalot Zoutarti', people: [] },
        { id: 'yetsira', n: 3, he: 'סֵפֶר יְצִירָה', fr: 'Le Séfer Yétsira', when: 'Entre le IIe et le VIe siècle', level: 'tradition',
          text: 'Le « Livre de la Formation » décrit la création par les 22 lettres et les dix séfirot. La tradition l’attribue à Avraham ; il est cité dans le Talmud (Sanhédrin 65b, 67b). Saadia Gaon en a écrit un commentaire au Xe siècle.',
          refs: 'Sanhédrin 65b ; Séfer Yétsira 1:1-4', people: [] },
        { id: 'bahir', n: 4, he: 'סֵפֶר הַבָּהִיר', fr: 'Le Bahir', when: 'Provence, vers 1170-1200', level: 'tradition',
          text: 'L’un des plus anciens livres de la Kabbale, qui parle des séfirot (les « paroles » ou « attributs ») et de la réincarnation. La tradition l’attribue à Rabbi Nehounya ben HaKana (Ier siècle).',
          refs: 'Séfer HaBahir', people: [] },
        { id: 'provence', n: 5, he: 'פְּרוֹבַנְס וְגִירוֹנָה', fr: 'Provence et Gérone', when: 'XIIe–XIVe siècles', level: 'consensus',
          text: 'La Kabbale s’organise en écoles : Rabbi Yitzhak l’Aveugle en Provence, puis Gérone (Rabbi Ezra, Rabbi Azriel, le Ramban), Rabbénou Bé’hayé à Saragosse et, en Italie, Rabbi Mena’hem Recanati. Le Ramban en nourrit son commentaire de la Torah, par allusions.',
          refs: 'Ramban sur la Torah ; Rabbénou Bé’hayé ; Recanati', people: ['yitzhak_aveugle', 'ramban', 'bahya_acher'] },
        { id: 'zohar', n: 6, he: 'סֵפֶר הַזֹּהַר', fr: 'Le Zohar', when: 'Castille, fin du XIIIe siècle', level: 'opinion',
          text: 'Le « Livre de la Splendeur » paraît en Espagne autour de Rabbi Moché de Léon. La tradition l’attribue à Rabbi Chimon bar Yo’haï (IIe siècle). Voir l’onglet « Le Zohar ».',
          refs: 'Zohar', people: ['moche_leon'] },
        { id: 'tsfat', n: 7, he: 'צְפַת', fr: 'Tsfat (Safed)', when: 'XVIe siècle, après l’expulsion d’Espagne', level: 'consensus',
          text: 'Les exilés d’Espagne font de Safed la capitale de la Kabbale : Rabbi Moché Cordovero (le Ramak, Pardès Rimonim), Rabbi Yossef Karo (le Maran, qui est aussi l’auteur du Choulhan Aroukh), Rabbi Chlomo Alkabets (Lékha Dodi). L’accueil de Chabbat en chantant dans les champs y naît.',
          refs: 'Pardès Rimonim ; Maguid Méicharim ; Lékha Dodi', people: ['ramak', 'karo', 'alkabetz'] },
        { id: 'ari', n: 8, he: 'הָאֲרִ״י הַקָּדוֹשׁ', fr: 'L’Arizal', when: 'Safed, 1570-1572', level: 'consensus',
          text: 'Rabbi Yitzhak Louria renouvelle la Kabbale en deux ans à peine : tsimtsoum, bris des vases, réparation. Il n’a presque rien écrit ; son disciple Rabbi Haïm Vital met ses enseignements par écrit (Étz Haïm). Voir l’onglet « L’Arizal ».',
          refs: 'Étz Haïm ; Chaaré Kédoucha', people: ['ari', 'haim_vital'] },
        { id: 'ramhal', n: 9, he: 'הָרַמְחָ״ל', fr: 'Le Ramhal et la crise sabbatéenne', when: 'XVIIe–XVIIIe siècles', level: 'consensus',
          text: 'L’échec du faux messie Chabtaï Tsvi (XVIIe siècle) pousse de nombreux rabbins à restreindre l’étude de la Kabbale. Le Ramhal (Rabbi Moché ’Haïm Luzzatto) écrit pourtant une Kabbale claire et ordonnée, sur le modèle de l’Arizal.',
          refs: 'Dérekh Hachem ; Kalach Pit’hé ’Hokhma', people: ['ramhal'] },
        { id: 'hassidout', n: 10, he: 'חֲסִידוּת', fr: 'La ’Hassidout et le Gaon de Vilna', when: 'XVIIIe siècle', level: 'consensus',
          text: 'Le Baal Chem Tov et ses disciples font descendre la Kabbale dans la vie quotidienne, la prière et la joie (le Tanya de Rabbi Chnéour Zalman, en 1796, en est le grand traité). Le Gaon de Vilna (1720-1797), kabbaliste lui aussi, s’oppose au mouvement ; son disciple Rabbi ’Haïm de Volozhin expose cette pensée dans le Néfech Ha’Haïm.',
          refs: 'Tanya ; Néfech Ha’Haïm', people: ['gra'] },
        { id: 'sefarade', n: 11, he: 'מְקוּבָּלִים סְפָרַדִּים', fr: 'Les kabbalistes séfarades', when: 'XVIIIe–XXe siècles', level: 'consensus',
          text: 'Le Rachach (Rabbi Chalom Chrabi, Jérusalem, Yéchiva Beit-El), le Ben Ich Haï (Rabbi Yossef ’Haïm, Bagdad), le Baba Salé (Rabbi Israël Abouhatsira) : la Kabbale de l’Arizal imprègne la prière et la vie des communautés séfarades.',
          refs: 'Néhar Chalom ; Ben Ich Haï', people: ['ben_ish_hai'] },
        { id: 'modern', n: 12, he: 'בַּדּוֹרוֹת הָאַחֲרוֹנִים', fr: 'Le XXe siècle', when: 'XXe siècle', level: 'consensus',
          text: 'Rav Kook (Rabbi Avraham Yitzhak HaCohen Kook, Jérusalem) lit la Kabbale en lien avec la renaissance d’Israël. Rabbi Yéhouda Achlag compose le Soulam (l’« échelle »), le commentaire du Zohar dont l’édition est celle de la Bibliothèque de l’application.',
          refs: 'Orot ; Soulam sur le Zohar', people: ['kook'] }
    ];

    // 3. Les séfirot. `x`, `y` : la place sur l'arbre (viewBox 300 × 400) ; `column` : 'right', 'left' ou 'center' ; `group` : 'keter', 'mohin', 'midot' ou 'malkhout' ;
    // `counted` : faux pour Daat, qui ne s'ajoute pas aux dix (Séfer Yétsira 1:4 : « dix et non neuf, dix et non onze ») ; `omerWeek` : la semaine du compte de l'Omer qui lui correspond.
    var SEFIROT = [
        { id: 'keter', he: 'כֶּתֶר', fr: 'Kéter', meaning: 'La Couronne', column: 'center', group: 'keter', x: 150, y: 28, counted: true, midda: 'La Volonté',
          text: 'La Volonté divine qui précède la pensée : au-dessus de l’intelligence, elle « couronne » les autres séfirot. C’est le plus caché des dix.', person: '', body: 'Au-dessus de la tête', omerWeek: 0 },
        { id: 'hokhma', he: 'חָכְמָה', fr: '’Hokhma', meaning: 'La Sagesse', column: 'right', group: 'mohin', x: 232, y: 88, counted: true, midda: 'L’éclair de l’idée',
          text: 'Le premier éclair de l’intelligence, avant qu’une idée prenne forme : le point de départ. Elle correspond au « père » (Aba) et à la lettre Yod du Nom de quatre lettres.', person: '', body: 'Le cerveau (côté droit)', omerWeek: 0 },
        { id: 'bina', he: 'בִּינָה', fr: 'Bina', meaning: 'La Compréhension', column: 'left', group: 'mohin', x: 68, y: 88, counted: true, midda: 'L’idée développée',
          text: 'L’idée analysée et développée : la « mère » (Ima), qui porte et fait naître les attributs du cœur. Elle correspond au premier He du Nom de quatre lettres.', person: '', body: 'Le cerveau (côté gauche)', omerWeek: 0 },
        { id: 'daat', he: 'דַּעַת', fr: 'Daat', meaning: 'La Connaissance', column: 'center', group: 'mohin', x: 150, y: 128, counted: false, midda: 'Le lien',
          text: 'Connaître, c’est s’attacher (Genèse 4:1 : « Adam connut Ève »). Daat relie l’intelligence au cœur. Elle ne s’ajoute pas à Kéter : selon le contexte, on compte l’une ou l’autre dans les dix. Dans le Tanya, ’Hokhma, Bina et Daat forment « ’HaBaD ».', person: '', body: '', omerWeek: 0 },
        { id: 'hessed', he: 'חֶסֶד', fr: '’Hessed', meaning: 'La Bonté (ou Guédoula, la Grandeur)', column: 'right', group: 'midot', x: 232, y: 172, counted: true, midda: 'L’amour qui donne',
          text: 'Le don sans condition, l’amour qui s’étend. Dans le verset de 1 Chroniques 29:11, c’est « la grandeur » (Guédoula).', person: 'Avraham', body: 'Le bras droit', omerWeek: 1 },
        { id: 'gevoura', he: 'גְּבוּרָה', fr: 'Guévoura', meaning: 'La Force (ou Din, la Rigueur)', column: 'left', group: 'midot', x: 68, y: 172, counted: true, midda: 'La limite et la crainte',
          text: 'La discipline, la limite, le jugement : ce qui retient et structure. Sans elle, l’amour déborde ; sans amour, elle est dure.', person: 'Its’hak', body: 'Le bras gauche', omerWeek: 2 },
        { id: 'tiferet', he: 'תִּפְאֶרֶת', fr: 'Tiféret', meaning: 'La Beauté', column: 'center', group: 'midot', x: 150, y: 218, counted: true, midda: 'La compassion, l’harmonie',
          text: 'L’équilibre entre ’Hessed et Guévoura : la compassion (Ra’hamim). Elle est le cœur de l’arbre, que le Zohar associe à la Torah écrite.', person: 'Yaakov', body: 'Le tronc', omerWeek: 3 },
        { id: 'netsah', he: 'נֶצַח', fr: 'Nétsa’h', meaning: 'La Victoire, l’Éternité', column: 'right', group: 'midot', x: 232, y: 282, counted: true, midda: 'La persévérance',
          text: 'La constance qui vient à bout des obstacles ; l’ambition d’aller de l’avant. Sa source est la prophétie.', person: 'Moché', body: 'La jambe droite', omerWeek: 4 },
        { id: 'hod', he: 'הוֹד', fr: 'Hod', meaning: 'La Splendeur, la Majesté', column: 'left', group: 'midot', x: 68, y: 282, counted: true, midda: 'L’humilité et la reconnaissance',
          text: 'Savoir reconnaître : se soumettre, remercier. Son nom évoque « hodaa » (la reconnaissance, l’aveu).', person: 'Aharon', body: 'La jambe gauche', omerWeek: 5 },
        { id: 'yessod', he: 'יְסוֹד', fr: 'Yessod', meaning: 'Le Fondement', column: 'center', group: 'midot', x: 150, y: 322, counted: true, midda: 'Le lien et le canal',
          text: 'Le canal qui transmet l’abondance des séfirot supérieures à Malkhout. Lié à l’alliance et à la sainteté (« Le juste est le fondement du monde », Proverbes 10:25).', person: 'Yossef', body: 'L’alliance', omerWeek: 6 },
        { id: 'malkhout', he: 'מַלְכוּת', fr: 'Malkhout', meaning: 'La Royauté', column: 'center', group: 'malkhout', x: 150, y: 376, counted: true, midda: 'La réceptivité et la parole',
          text: 'Le dernier degré, où la lumière devient présence : la royauté de Dieu dans le monde, la Chékhina, la Torah orale et la communauté d’Israël. Elle reçoit de toutes les autres.', person: 'David', body: 'La bouche', omerWeek: 7 }
    ];

    // Les 22 « sentiers » de l'arbre (les liens entre les séfirot, sans Daat).
    var PATHS = [
        ['keter', 'hokhma'], ['keter', 'bina'], ['keter', 'tiferet'], ['hokhma', 'bina'], ['hokhma', 'tiferet'], ['hokhma', 'hessed'], ['bina', 'tiferet'], ['bina', 'gevoura'],
        ['hessed', 'gevoura'], ['hessed', 'tiferet'], ['gevoura', 'tiferet'], ['hessed', 'netsah'], ['gevoura', 'hod'], ['tiferet', 'netsah'], ['tiferet', 'hod'], ['tiferet', 'yessod'],
        ['netsah', 'hod'], ['netsah', 'yessod'], ['hod', 'yessod'], ['yessod', 'malkhout'], ['netsah', 'malkhout'], ['hod', 'malkhout']
    ];

    // Les trois colonnes de l'arbre (`id` = SEFIROT[].column).
    var COLUMNS = [
        { id: 'right', he: 'יָמִין', fr: 'Colonne de droite', text: 'La colonne de la bonté et de l’expansion : ’Hokhma, ’Hessed, Nétsa’h.', level: 'consensus' },
        { id: 'left', he: 'שְׂמֹאל', fr: 'Colonne de gauche', text: 'La colonne de la limite et du jugement : Bina, Guévoura, Hod.', level: 'consensus' },
        { id: 'center', he: 'אֶמְצָעִי', fr: 'Colonne du milieu', text: 'La colonne de l’équilibre : Kéter, Tiféret, Yessod, Malkhout.', level: 'consensus' }
    ];

    var SEFIROT_REF = '1 Chroniques 29:11 (« À toi, Éternel, la grandeur, la force, la splendeur, la victoire et la majesté, car tout dans le ciel et sur la terre… ») ; Séfer Yétsira 1:4 ; Tikounei Zohar 17a (Patah Éliyahou)';
    var SEFIROT_NOTE = 'Ces noms viennent de la Bible : on les retrouve dans le verset de 1 Chroniques 29:11. Les correspondances avec les patriarches, le corps et la semaine de l’Omer viennent du Zohar et de l’Arizal : des symboles, non des définitions.';

    // Ein Sof : Dieu au-delà de toute forme. Les maîtres insistent sur son unité.
    var EIN_SOF = [
        { id: 'one', he: 'אֵין סוֹף', fr: 'Éin Sof (l’Infini)', level: 'consensus',
          text: 'Éin Sof (« sans fin ») est le nom que donne la Kabbale à Dieu en Lui-même : sans limite, sans nom, sans forme, au-delà de tout ce que l’on peut penser. Les séfirot ne sont pas Éin Sof : ce sont les manières dont Il se révèle au monde.', ref: 'Pardès Rimonim ; Tanya, Chaar HaYi’houd VéHaÉmouna' },
        { id: 'vessels', he: 'כֵּלִים', fr: 'Des « vases », pas des divinités', level: 'consensus',
          text: 'Les séfirot sont décrites comme des « vases » (kélim) ou des « lumières » : la lumière est une, seuls ses recevoirs diffèrent. On ne prie pas une séfira comme on prierait un autre dieu. Le Rambam rappelle que Dieu est un, sans corps ni image (2e et 3e principes de foi).', ref: 'Rambam, Hilkhot Yessodé HaTorah 1:7-8 ; Pardès Rimonim' },
        { id: 'prayer', he: 'תְּפִלָּה', fr: 'À qui s’adresse la prière ?', level: 'opinion',
          text: 'Pour le Ramak, la prière monte vers Éin Sof à travers les séfirot, comme la lumière à travers un verre coloré. D’autres kabbalistes précisent que l’on s’adresse à la Cause de toutes les causes, jamais aux séfirot elles-mêmes.', ref: 'Pardès Rimonim ; Élima Rabbati ; Étz Haïm' }
    ];

    // Les quatre mondes. Le verset d'Isaïe 43:7 : « tout ce qui est appelé de Mon nom, que J'ai créé (barativ), formé (yetsartiv), fait (assitiv) pour Ma gloire ».
    var WORLDS = [
        { id: 'atsilout', he: 'אֲצִילוּת', fr: 'Atsilout', meaning: 'L’Émanation', letter: 'Yod (’Hokhma)', text: 'Le monde le plus proche de la source : la lumière y est encore unie à Éin Sof. On y place les séfirot dans leur forme la plus pure.' },
        { id: 'beria', he: 'בְּרִיאָה', fr: 'Bria', meaning: 'La Création', letter: 'He (Bina)', text: 'Le monde de la première existence séparée : on y place le Trône (Kissé) de gloire et l’âme appelée « Néchama ».' },
        { id: 'yetsira', he: 'יְצִירָה', fr: 'Yétsira', meaning: 'La Formation', letter: 'Vav (les six attributs)', text: 'Le monde où les êtres prennent forme : on y place les anges et le niveau de l’âme appelé « Rouah ».' },
        { id: 'assia', he: 'עֲשִׂיָּה', fr: 'Assia', meaning: 'L’Action', letter: 'He final (Malkhout)', text: 'Le monde de l’action : celui où nous vivons, où l’on agit par les mitsvot. C’est là que la lumière est la plus voilée, et que le travail de l’homme compte.' }
    ];
    var WORLDS_REF = 'Isaïe 43:7 ; Étz Haïm ; Pardès Rimonim';
    var WORLDS_NOTE = 'Cette présentation en quatre mondes est celle de la Kabbale de l’Arizal, reprise par la ’Hassidout : une classification, pas une carte du ciel. Les anciens kabbalistes (Bahir, Zohar) l’organisent autrement.';

    // Les cinq niveaux de l'âme (Béréchit Rabba 14:9).
    var SOUL = [
        { id: 'nefesh', he: 'נֶפֶשׁ', fr: 'Néfech', text: 'L’âme vitale, liée au corps et au sang.' },
        { id: 'ruach', he: 'רוּחַ', fr: 'Rouah', text: 'L’esprit : les émotions et les attributs du cœur.' },
        { id: 'neshama', he: 'נְשָׁמָה', fr: 'Néchama', text: 'L’intelligence et la conscience de Dieu : le souffle divin insufflé à Adam.' },
        { id: 'chaya', he: 'חַיָּה', fr: '’Haya', text: 'Le degré de la vie divine qui dépasse l’intellect.' },
        { id: 'yechida', he: 'יְחִידָה', fr: 'Yé’hida', text: 'L’unique : le point de l’âme qui reste attaché à sa source.' }
    ];
    var SOUL_REF = 'Béréchit Rabba 14:9';

    // 5. L'Arizal : les grandes idées de la Kabbale lourianique. Rabbi Haïm Vital et ses condisciples les ont consignées d'après les enseignements de leur maître.
    var ARIZAL = {
        life: { he: 'הָאֲרִ״י', fr: 'Rabbi Yitzhak Louria (1534-1572)', level: 'consensus',
          text: 'Né à Jérusalem, élevé en Égypte, il arrive à Safed vers 1570 et y meurt deux ans plus tard, à 38 ans. Son disciple le plus célèbre, Rabbi Haïm Vital, met ses leçons par écrit (Étz Haïm, Chémona Chéaarim). Son nom d’usage, l’Ari, est un sigle (« HaÉlohi Rabbi Yitzhak »).', ref: 'Chaar HaHakdamot ; Étz Haïm', person: 'ari' },
        ideas: [
            { id: 'tsimtsoum', n: 1, he: 'צִמְצוּם', fr: 'Le tsimtsoum', meaning: 'La contraction', level: 'opinion',
              text: 'Avant la création, Éin Sof remplit tout. Pour que le monde existe, Il « se contracte » : Il laisse un espace vide (« ’halal panouï ») où un rayon de lumière (« kav ») fera ensuite descendre la création.',
              note: 'Faut-il le prendre à la lettre ? Les maîtres divergent : le Tanya et plusieurs autres le lisent comme une manière de parler, non comme un retrait réel de Dieu ; d’autres l’entendent plus littéralement.', ref: 'Étz Haïm, Chaar 1 ; Tanya, Chaar HaYi’houd VéHaÉmouna' },
            { id: 'shevira', n: 2, he: 'שְׁבִירַת הַכֵּלִים', fr: 'Le bris des vases', meaning: 'Chevirat haKélim', level: 'opinion',
              text: 'Les premiers vases ne purent contenir la lumière qui les remplissait : ils se brisèrent, et des étincelles tombèrent dans le monde matériel. Ce récit explique pourquoi le monde est mêlé de bien et de mal, de lumière et de voile.',
              note: 'C’est une explication symbolique de la présence du mal et du manque, propre à la Kabbale de l’Arizal ; elle n’est pas dans le Talmud.', ref: 'Étz Haïm, Chaar HaChevira' },
            { id: 'tikoun', n: 3, he: 'תִּקּוּן', fr: 'La réparation', meaning: 'Tikoun', level: 'opinion',
              text: 'L’homme répare par ses actes : en accomplissant une mitsva avec intention, il élève les étincelles tombées (« birour nitsotsot »). Chaque geste a une portée au-delà de lui-même.',
              note: 'Ne pas confondre avec le « tikoun olam » de la Michna (Guittin 4:2-3), qui désigne des mesures prises pour le bon ordre de la société.', ref: 'Étz Haïm ; Chaar HaGuilgoulim' },
            { id: 'partsoufim', n: 4, he: 'פַּרְצוּפִים', fr: 'Les « visages »', meaning: 'Partsoufim', level: 'opinion',
              text: 'Dans l’ordre créé après le bris, les séfirot s’organisent en cinq « visages » (partsoufim) : Arikh Anpin, Aba, Ima, Zéïr Anpin et Noukva. Ce langage est celui du Zohar (Idra Rabba), systématisé par l’Arizal.',
              note: 'Un système d’images pour lire le Zohar, qui demande un maître ; on n’y voit jamais des corps réels.', ref: 'Zohar III 127b-145a (Idra Rabba) ; Étz Haïm' },
            { id: 'kavanot', n: 5, he: 'כַּוָּנוֹת', fr: 'Les intentions de la prière', meaning: 'Kavanot', level: 'opinion',
              text: 'L’Arizal et ses disciples associent à chaque mot de la prière une intention (kavana) qui vise un degré des séfirot. L’usage séfarade et ’hassidique s’en inspire (« nousa’h Ari »).',
              note: 'L’usage varie selon les communautés ; la kavana simple (« je prie Dieu ») suffit au sens de la halakha.', ref: 'Chaar HaKavanot ; Siddour de l’Arizal' }
        ]
    };

    // 6. Le Zohar.
    var ZOHAR = {
        he: 'סֵפֶר הַזֹּהַר',
        intro: 'Le « Livre de la Splendeur » est le texte central de la Kabbale. Écrit en araméen, c’est un commentaire de la Torah parachat par parachat, mené en conversations : Rabbi Chimon bar Yo’haï et ses compagnons (les « ’Havraya ») marchent en Galilée, étudient, rencontrent des personnages (un vieillard, un enfant, un âne qui parle) et dévoilent le sens caché du verset. Sa langue est difficile, imagée et souvent poétique.',
        authorship: [
            { id: 'tradition', fr: 'La tradition', level: 'tradition',
              text: 'Rabbi Chimon bar Yo’haï, disciple de Rabbi Akiva (IIe siècle), a enseigné ces secrets avec ses disciples après avoir passé douze ans caché dans une grotte. Le livre aurait été gardé caché, puis révélé au XIIIe siècle.', ref: 'Chabbat 33b-34a' },
            { id: 'moche', fr: 'La recherche historique', level: 'opinion',
              text: 'Les historiens (Gershom Scholem, Isaiah Tishby, Yéhouda Liebes…) le situent dans la Castille de la fin du XIIIe siècle, autour de Rabbi Moché de Léon, qui l’a fait connaître vers 1280-1300, et discutent de la part de chacun. La tradition ne retient pas cette thèse.', ref: 'Rabbi Moché de Léon' },
            { id: 'emden', fr: 'Une position intermédiaire', level: 'opinion',
              text: 'Rabbi Yaakov Emden défend l’ancienneté du fond du Zohar, tout en pensant que des ajouts plus tardifs s’y sont glissés. Le Choulhan Aroukh et de nombreux décisionnaires le citent avec respect.', ref: 'Mitpa’hat Sfarim' }
        ],
        // Les parties du Zohar imprimé. `inApp` : présent dans le livre de la Bibliothèque (Pensée et Hassidout).
        parts: [
            { id: 'torah', he: 'זֹהַר עַל הַתּוֹרָה', fr: 'Le Zohar sur la Torah', text: 'Le corps du livre : les parachiot de la Genèse à Haazinou, en trois volumes de l’édition de Vilna (Zohar I, II, III), avec une introduction.', inApp: true },
            { id: 'idrot', he: 'אִדְרָא רַבָּא וְאִדְרָא זוּטָא', fr: 'Idra Rabba et Idra Zouta', text: 'Les deux « Assemblées » : Rabbi Chimon réunit ses compagnons pour dévoiler les secrets de la création et de l’« Arikh Anpin » (Zohar III 127b-145a), puis, le jour de sa mort, il leur révèle ses derniers enseignements (III 287b-296b).', inApp: true },
            { id: 'sifra', he: 'סִפְרָא דִצְנִיעוּתָא', fr: 'Sifra Ditsniouta', text: 'Le « Livre du secret » : un texte très bref et très dense, que l’Idra Rabba commente (Zohar II 176b-179a).', inApp: true },
            { id: 'raya', he: 'רַעְיָא מְהֵימְנָא', fr: 'Raya Mehemna', text: 'Le « Berger fidèle » : Moché parle avec Rabbi Chimon, surtout des mitsvot et de leurs secrets. Il est inséré dans le Zohar sur certaines parachiot.', inApp: false },
            { id: 'tikounim', he: 'תִּקּוּנֵי זֹהַר', fr: 'Tikounei Zohar', text: 'Soixante-dix « réparations » (tikounim) sur le premier mot de la Torah, « Béréchit ». Il commence par le Pata’h Éliyahou, qui énumère les séfirot.', inApp: false },
            { id: 'hadash', he: 'זֹהַר חָדָשׁ', fr: 'Zohar ’Hadach', text: 'Des textes zohariques imprimés à part, dont le Midrach HaNéélam : ils complètent le Zohar de Vilna.', inApp: false },
            { id: 'tossafot', he: 'תּוֹסָפוֹת', fr: 'Les ajouts (Tossafot)', text: 'Dans l’édition de la Bibliothèque, trois volumes de compléments suivent le livre : passages du Zohar absents du texte principal.', inApp: true }
        ],
        // Quelques passages célèbres, résumés pour l'application (le texte, en araméen, est dans la Bibliothèque). `he` : les premiers mots (araméen).
        passages: [
            { id: 'bereshit', he: 'בְּרֵישׁ הוּרְמְנוּתָא דְמַלְכָּא', fr: 'L’ouverture de la création', ref: 'Zohar I 15a', level: 'tradition',
              text: 'Au « début de la décision du Roi », une étincelle sombre jaillit du plus secret d’Éin Sof et grave des formes dans la lumière supérieure : la création commence par un acte intérieur, non par un décor.' },
            { id: 'torah', he: 'וַוי לְהַהוּא בַּר נַשׁ דְּאָמַר', fr: 'La Torah n’est pas qu’un récit', ref: 'Zohar III 152a', level: 'tradition',
              text: 'La Torah est comme un être : le récit en est le vêtement, la loi le corps, le sens caché l’âme. Malheur à qui n’y voit que des histoires banales : le Zohar enseigne à regarder au-delà du vêtement, sans jamais le jeter.' },
            { id: 'ushpizin', he: 'אֻשְׁפִּיזִין', fr: 'Les sept invités de la soucca', ref: 'Zohar III 103b (Émor)', level: 'tradition',
              text: 'À Souccot, sept hôtes viennent dans la soucca : Avraham, Its’hak, Yaakov, Moché, Aharon, Yossef et David (dans l’ordre des séfirot, selon l’Arizal). Ils correspondent aux sept séfirot du cœur, de ’Hessed à Malkhout. C’est l’origine de l’usage des « ouchpizin ».' },
            { id: 'idra-rabba', he: 'אִדְרָא רַבָּא', fr: 'La Grande Assemblée', ref: 'Zohar III 127b-145a (Nasso)', level: 'tradition',
              text: 'Rabbi Chimon réunit ses compagnons « sous la voûte » pour dévoiler les secrets de l’Arikh Anpin et du Zéïr Anpin. Le récit dit que plusieurs des compagnons y moururent, tant la révélation était forte.' },
            { id: 'idra-zuta', he: 'אִדְרָא זוּטָא', fr: 'Le jour du départ de Rabbi Chimon', ref: 'Zohar III 287b-296b (Haazinou)', level: 'tradition',
              text: 'Le jour de sa mort, Rabbi Chimon rassemble ses disciples et leur confie les derniers secrets. La tradition y voit la source de la fête de Lag BaOmer, jour de sa « hilloula ».' }
        ],
        // L'autorité du Zohar et la façon de le lire.
        use: [
            { id: 'halakha', fr: 'En halakha', level: 'opinion', text: 'Les décisionnaires citent le Zohar, notamment en matière de coutumes (par exemple les téfilines à ’Hol HaMoèd, que le Zohar déconseille). Quand il s’oppose à un texte clair du Talmud, c’est en général le Talmud qui tranche.', ref: 'Choulhan Aroukh, Ora’h ’Haïm 31:2' },
            { id: 'reading', fr: 'Lire sans tout comprendre', level: 'tradition', text: 'Une tradition répandue enseigne que la seule lecture du Zohar, même sans en saisir le sens, porte une lumière. Beaucoup en lisent un passage chaque jour ; d’autres l’étudient avec un commentaire (le Soulam).', ref: '' },
            { id: 'when', fr: 'Quand ?', level: 'opinion', text: 'Beaucoup lisent le Zohar de la paracha, pendant le Tikoun Leil Chavouot, et à Lag BaOmer, où l’on se rend sur la tombe de Rabbi Chimon à Méron.', ref: '' }
        ]
    };

    // 7. Là où la Kabbale touche la pratique. Une coutume n'est pas une décision de halakha ; `level` dit à quel point elle est répandue.
    var PRACTICES = [
        { id: 'kabalat-shabbat', he: 'קַבָּלַת שַׁבָּת', fr: 'Kabbalat Chabbat et Lékha Dodi', level: 'consensus',
          text: 'Les kabbalistes de Safed sortaient aux champs, le vendredi au coucher du soleil, pour accueillir Chabbat comme une reine ou une fiancée. Rabbi Chlomo Alkabets en tira « Lékha Dodi ». Cet office est aujourd’hui universel.', ref: 'Chabbat 119a ; Rabbi Chlomo Alkabets', people: ['alkabetz'] },
        { id: 'tikoun-chavouot', he: 'תִּקּוּן לֵיל שָׁבוּעוֹת', fr: 'Le Tikoun Leil Chavouot', level: 'consensus',
          text: 'La nuit de Chavouot, on veille et on lit des extraits de la Torah, des Prophètes, des Écrits, de la Michna et du Zohar. Il est mis en avant par les kabbalistes de Safed, autour de Rabbi Yossef Karo et de Rabbi Chlomo Alkabets, et il est devenu très répandu.', ref: 'Zohar III 98a ; Michna Beroura 494:1' },
        { id: 'ushpizin', he: 'אֻשְׁפִּיזִין', fr: 'Les ouchpizin à Souccot', level: 'consensus',
          text: 'Chaque soir de Souccot, on invite un des sept hôtes (Avraham, Its’hak, Yaakov, Moché, Aharon, Yossef et David) dans la soucca, et on invite aussi les pauvres. L’usage vient du Zohar.', ref: 'Zohar III 103b' },
        { id: 'omer', he: 'סְפִירַת הָעוֹמֶר', fr: 'Les sept attributs de l’Omer', level: 'tradition',
          text: 'Chaque semaine du compte de l’Omer correspond à une séfira (la semaine de ’Hessed, de Guévoura, de Tiféret…), chaque jour à une autre de la semaine : le premier soir est « ’Hessed chébé’Hessed ». C’est l’occasion d’un travail sur ses qualités (middot).', ref: 'Étz Haïm ; Rabbi Moché Cordovero' },
        { id: 'lag-baomer', he: 'ל״ג בְּעוֹמֶר', fr: 'Lag BaOmer à Méron', level: 'tradition',
          text: 'Le 18 Iyar, jour de la « hilloula » de Rabbi Chimon bar Yo’haï, des centaines de milliers de personnes se rendent à Méron, en Galilée, allument des feux et chantent. On y pratique aussi la première coupe de cheveux (« ’halaka ») des petits garçons de trois ans.', ref: 'Pri Étz ’Haïm (Chaar Sefirat HaOmer) ; Zohar III, Idra Zouta' },
        { id: 'hatsot', he: 'תִּקּוּן חֲצוֹת', fr: 'Le Tikoun ’Hatsot', level: 'opinion',
          text: 'Certains se lèvent à minuit pour réciter des psaumes et des lamentations sur la destruction du Temple (le Tikoun ’Hatsot). Les séfarades et beaucoup de ’hassidim le gardent ; la pratique varie beaucoup d’une communauté à l’autre.', ref: 'Choulhan Aroukh, Ora’h ’Haïm 1:3 ; Zohar' },
        { id: 'tu-bishvat', he: 'ט״ו בִּשְׁבָט', fr: 'Le séder de Tou Bichvat', level: 'tradition',
          text: 'Les kabbalistes ont créé un repas de fruits avec quatre coupes de vin, un peu comme le séder de Pessah : on y mange des fruits qui correspondent aux quatre mondes. Il est né à Safed et s’est diffusé.', ref: 'Pri Étz Hadar (1728)' },
        { id: 'kavanot', he: 'כַּוָּנוֹת הָאֲרִ״י', fr: 'La prière selon l’Arizal', level: 'opinion',
          text: 'Beaucoup de séfarades, et les ’hassidim qui suivent le nousa’h Ari, prient avec les intentions de l’Arizal. Les ashkénazes non ’hassidiques suivent plutôt la prière simple. Chaque communauté garde sa tradition.', ref: 'Chaar HaKavanot' }
    ];

    return { LEVELS: LEVELS, DEFINITION: DEFINITION, PARDES: PARDES, PARDES_REF: PARDES_REF, NOT: NOT, STUDY: STUDY, ERAS: ERAS, SEFIROT: SEFIROT, PATHS: PATHS, COLUMNS: COLUMNS,
        SEFIROT_REF: SEFIROT_REF, SEFIROT_NOTE: SEFIROT_NOTE, EIN_SOF: EIN_SOF, WORLDS: WORLDS, WORLDS_REF: WORLDS_REF, WORLDS_NOTE: WORLDS_NOTE, SOUL: SOUL, SOUL_REF: SOUL_REF,
        ARIZAL: ARIZAL, ZOHAR: ZOHAR, PRACTICES: PRACTICES };
}));
