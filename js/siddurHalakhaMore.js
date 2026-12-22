// =========================================================================
// === SIDDOUR : NOTES DE HALAKHA AJOUTÉES AUX RITES QUI N'EN AVAIENT PAS ===
// =========================================================================
// Une note existait dans un rite et pas dans un autre (les bougies, la Brit Mila, le 'Hallel…) : voici le texte propre à chaque rite qui en manquait.
// Même forme que js/siddurHalakhaData.js, à lire avec lui ; un texte { s, a, h } change selon le rite (séfarade, ashkénaze, 'Habad), et un rite absent n'a pas cette ligne.
// at : la page du Siddour où la note s'affiche, par rite. Sans page (Kaparot, femmes), la note n'est que dans « Halakha pratique » (js/halakhaCore.js, `made`).
// Références sans nom de livre : Ora'h 'Haïm. Elles ont été relues dans le Choul'han Aroukh, le Rema et la Michna Beroura de l'application (data/choulhan).
// À RELIRE PAR UN RAV (jamais affiché) : toutes ces notes ; surtout les usages sans référence de siman (ordre des quatre espèces selon le Ari, cent sonneries, secouer le talit à Tachlikh,
// Afikoman du second soir chez 'Habad, Mizmor létoda séfarade les veilles de fête, Avinou Malkénou séfarade le Chabbat, cent grammes d'argent du Pidyon).
// Outil d'étude, pas une décision de halakha. Testé dans tests/siddurHalakhaMore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./siddurHalakhaData.js'));
    else root.SiddurHalakhaMore = factory(root.SiddurHalakhaData);
}(typeof self !== 'undefined' ? self : this, function (Data) {
    'use strict';
    const RITE = { s: 'sefarade', a: 'ashkenaze', h: 'habad' };
    const wide = v => { if (!v || typeof v !== 'object') return v; const o = {}; Object.keys(v).forEach(k => { o[RITE[k]] = v[k]; }); return o; };
    const ah = t => ({ a: t, h: t }), sa = t => ({ s: t, a: t }), sh = t => ({ s: t, h: t });
    const END = ' En cas de doute, demandez à votre rav : les usages varient selon les communautés.';
    const NOTES = {};
    // src : la fin de « Sources : Choul'han Aroukh et Rema, … ».
    function add(id, at, title, blocks, src) {
        const source = {};
        Object.keys(at).forEach(k => { source[RITE[k]] = 'Sources : Choul\'han Aroukh' + (k === 's' ? ', ' : ' et Rema, ') + (src[k] || src) + '.' + END; });
        NOTES[id] = {
            at: wide(at), summary: 'Halakha : ' + title, source: source,
            blocks: blocks.map(b => ({ h: b[0], items: b[1].map(it => [it[0], wide(it[1])]) }))
        };
    }

    // --- La prière ---
    add('reveil', { s: 'modeh-ani', a: 'reveil-debut' }, 'au réveil, les mains et les bénédictions', [
        ['Les mains', [
            ['Modé ani d\'abord', 'On le dit dès le réveil, avant même de se laver les mains : il ne contient pas le Nom.'],
            ['Trois fois chaque main', 'Avec un récipient, en commençant par la droite, puis la gauche, et ainsi trois fois de suite, au-dessus d\'une cuvette ou d\'un évier (4, 2 et 10).'],
            ['Avant de les laver', 'On ne touche ni sa bouche, ni son nez, ni ses oreilles, ni ses yeux (4, 3).'],
            ['Après une nuit blanche', { s: 'On les lave trois fois, sans bénédiction, par doute (4, 13).', a: 'On les lave sans bénédiction (Rema 4, 13). L\'usage de beaucoup est de passer d\'abord aux toilettes, puis de bénir.' }]
        ]],
        ['Les bénédictions', [
            ['Acher yatsar', 'Chaque fois que l\'on est allé aux toilettes, après s\'être lavé les mains (6, 1).'],
            ['Toutes, même sans en avoir profité', { s: 'Le Choul\'han Aroukh fait dire sans le Nom celle dont on n\'a pas profité (46, 8). L\'usage répandu aujourd\'hui est de les dire toutes.', a: 'On les dit toutes, même celle dont on n\'a pas profité : on remercie pour le monde entier (Rema 46, 8).' }],
            ['Pour une femme', { s: 'Elle dit « chéassani kirtsono » à la place de « chélo assani icha » (46, 4) ; beaucoup la disent sans le Nom.', a: 'Elle dit « chéassani kirtsono » à la place de « chélo assani icha » (46, 4).' }]
        ]]
    ], { s: 'Ora\'h \'Haïm 4, 6 et 46', a: 'Ora\'h \'Haïm 4, 6 et 46 ; Michna Beroura' });

    add('talit', { s: 'chacharit-talit', a: 'chacharit-talit-tefilin' }, 'le talit et les tsitsit', [
        ['Mettre le grand talit', [
            ['La bénédiction', 'Debout, le talit en main, avant de s\'en envelopper : « Léhit\'atef batsitsit » (8, 1 et 5).'],
            ['S\'envelopper', 'On couvre d\'abord sa tête et l\'on s\'enveloppe, puis on laisse retomber deux tsitsit devant et deux derrière (8, 2 et 4).'],
            ['À partir de quelle heure', 'Dès qu\'on distingue le bleu du blanc (18, 3). Si on le met plus tôt, on ne bénit pas ; le jour venu, on touche les tsitsit et l\'on bénit.'],
            ['On l\'a ôté un moment', { a: 'Si l\'on pensait le remettre, et que l\'on a gardé le petit talit, on ne bénit pas de nouveau (Rema 8, 14).' }]
        ]],
        ['Le petit talit', [
            ['Sa bénédiction', { s: 'L\'usage est de dire « Al mitsvat tsitsit ». Le Choul\'han Aroukh admet aussi « Léhit\'atef » (8, 6).', a: '« Al mitsvat tsitsit » (Rema 8, 6).' }],
            ['Si l\'on met ensuite le grand', 'Une seule bénédiction, sur le grand, en pensant aussi au petit (8, 10).'],
            ['La nuit', 'Ce n\'est pas le temps de la mitsva : on ne bénit pas (18, 1).']
        ]]
    ], { s: 'Ora\'h \'Haïm 8 et 18', a: 'Ora\'h \'Haïm 8 et 18' });

    add('tefilin', { s: 'chacharit-tefilin', a: 'chacharit-talit-tefilin' }, 'mettre les téfilines', [
        ['Les placer', [
            ['L\'ordre', 'Le talit, puis le bras, puis la tête (25, 1 et 5). On les ôte dans l\'ordre inverse.'],
            ['Le bras', 'Sur le muscle, légèrement tourné vers le corps, pour être face au cœur (27, 1). Le bras gauche ; un gaucher, le droit. Si vous écrivez d\'une main et faites le reste de l\'autre, demandez à votre rav (27, 6).'],
            ['La tête', 'Au milieu, pas plus bas que la racine des cheveux ; le nœud au milieu de la nuque (27, 9 et 10).'],
            ['Rien entre les deux', 'Aucun tissu ni objet entre le boîtier et la peau (27, 4).']
        ]],
        ['Bénir', [
            ['La bénédiction', { s: 'Une seule pour les deux : « Léhania\'h téfilin », le boîtier posé sur le bras, avant de serrer (25, 5 et 8).', a: 'Deux : « Léhania\'h téfilin » sur le bras, avant de serrer, puis « Al mitsvat téfilin » sur la tête (Rema 25, 5). Une fois celui de la tête bien en place, on dit « Baroukh chem kévod ».' }],
            ['On ne parle pas entre les deux', { s: 'Si l\'on a parlé, on bénit sur celui de la tête : « Al mitsvat téfilin » (25, 9).', a: 'Si l\'on a parlé, on redit « Léhania\'h » puis « Al mitsvat » sur celui de la tête (Rema 25, 9).' }],
            ['On entend un Kaddich', 'Entre les deux, on se tait et l\'on écoute, sans répondre (25, 10).']
        ]],
        ['Quand', [
            ['Les ôter', 'Pas avant « Ouva lé-Tsion » (25, 13).'],
            ['Les jours sans téfilines', { s: 'Le Chabbat, les fêtes et \'Hol haMoed (31, 1 et 2).', a: 'Le Chabbat et les fêtes (31, 1). À \'Hol haMoed, le Rema les fait mettre (31, 2) ; beaucoup de communautés, surtout en Israël, ne les mettent pas.' }]
        ]]
    ], { s: 'Ora\'h \'Haïm 25, 27 et 31', a: 'Ora\'h \'Haïm 25, 27 et 31 ; Michna Beroura' });

    add('pessoukei', { s: 'chacharit-pessoukei', h: 'chacharit-pessoukei' }, 'les Psaumes du matin', [
        ['Les dire', [
            ['Ne pas parler', 'De « Baroukh chéamar » jusqu\'à la fin de la Amida, même pour une mitsva (51, 4).'],
            ['Sans se presser', 'On les dit posément (51, 8).'],
            ['« Potéa\'h ète yadékha »', 'Ce verset de « Téhila léDavid » demande de l\'attention. Si l\'on n\'y a pas pensé, on le redit (51, 7).'],
            ['« Mizmor létoda »', { s: 'On le dit en chantant (51, 9). Beaucoup le disent aussi la veille de Pessa\'h et de Kippour.', h: 'On le dit en chantant. On l\'omet le Chabbat, les fêtes, à Pessa\'h et la veille, et la veille de Kippour (Rema 51, 9).' }]
        ]],
        ['On arrive en retard', [
            ['L\'essentiel', '« Baroukh chéamar », « Téhila léDavid » (Achré), les Psaumes 148 et 150, « Yichtaba\'h » : puis on prie la Amida avec l\'assemblée (52, 1).'],
            ['Encore plus tard', 'On commence avec l\'assemblée, et l\'on dit après l\'office les Psaumes sautés, sans leurs bénédictions (52, 1).']
        ]]
    ], 'Ora\'h \'Haïm 51 et 52');

    add('chema', { a: 'chacharit-chema' }, 'lire le Chéma', [
        ['L\'heure', [
            ['Le matin', 'Jusqu\'à la fin de la troisième heure du jour (58, 1). L\'écran Zmanim donne l\'heure de votre ville.'],
            ['Plus tard', 'Avec ses bénédictions jusqu\'à la fin de la quatrième heure ; ensuite, sans elles, toute la journée (58, 6).'],
            ['Le soir', 'Dès la sortie des étoiles, avant minuit ; si l\'on a tardé, jusqu\'à l\'aube (235, 1 et 3).']
        ]],
        ['Comment', [
            ['Le premier verset', 'Il faut penser à ce que l\'on dit. Sans attention, on ne s\'est pas acquitté et on le relit (63, 4).'],
            ['À voix haute, la main sur les yeux', 'C\'est l\'usage, pour ne pas se laisser distraire (61, 4 et 5).'],
            ['Assis ou debout', 'Comme on se trouve : qui est assis reste assis (63, 1 et 2).'],
            ['Seul', 'On ajoute avant « El mélekh nééman » (Rema 61, 3).'],
            ['Sans faire de signe', 'Ni des yeux ni des doigts pendant le premier paragraphe (63, 6).']
        ]],
        ['Qui', [
            ['Les femmes', 'Elles en sont dispensées, mais disent au moins le premier verset (Rema 70, 1).']
        ]]
    ], 'Ora\'h \'Haïm 58, 61, 63, 70 et 235');

    add('amida-regles', { h: 'chacharit-amida' }, 'se concentrer pendant la Amida', [
        ['Se tenir', [
            ['Les pieds', 'Joints, l\'un contre l\'autre (95, 1).'],
            ['La voix', 'On prononce chaque mot assez bas pour que le voisin n\'entende pas (101, 2).'],
            ['La fin', 'On s\'incline et l\'on recule de trois pas, puis on dit « Ossé chalom » vers la gauche, vers la droite, et devant soi (123, 1).']
        ]],
        ['Se concentrer', [
            ['La première bénédiction', 'Au moins celle-là demande toute l\'attention. Si l\'on a été distrait, on ne recommence pourtant pas (Rema 101, 1).'],
            ['Ne pas s\'interrompre', 'Pour personne (104, 1). Si l\'assemblée dit le Kaddich ou la Qédoucha, on se tait et l\'on écoute (104, 7).'],
            ['Passer devant quelqu\'un qui prie', 'Pas à moins de deux mètres environ, devant lui. À côté, c\'est permis (102, 4).']
        ]]
    ], 'Ora\'h \'Haïm 95, 101, 102, 104 et 123');

    add('kedoucha', { a: 'chacharit-amida' }, 'la Qédoucha et la répétition de l\'officiant', [
        ['La Qédoucha', [
            ['Les pieds et les yeux', 'Pieds joints ; à « Kadoch », on se hausse et l\'on lève les yeux (125, 2 et Rema).'],
            ['Sans parler', 'Pas un mot au milieu (Rema 125, 2).'],
            ['On prie encore', 'Au milieu de sa propre Amida, on ne répond pas : on se tait et l\'on écoute (104, 7).'],
            ['On arrive en retard', 'On ne commence sa Amida que si l\'on peut la finir avant la Qédoucha (109, 1).']
        ]],
        ['La répétition', [
            ['Écouter', 'On suit chaque bénédiction de l\'officiant comme si l\'on était seul à l\'écouter (124, 4).'],
            ['Répondre', '« Baroukh hou ouvaroukh chémo » au Nom, puis « Amen » à la fin de chaque bénédiction (124, 5 et 6).'],
            ['Pas de conversation', 'Le Choul\'han Aroukh en parle comme d\'une faute grave (124, 7).']
        ]]
    ], 'Ora\'h \'Haïm 104, 109, 124 et 125');

    const RAIN = [
        ['Demander la pluie, en hiver', '« Tal oumatar » oublié : on le dit dans « Choméa téfila ». Après, on revient à la bénédiction des années ; si la Amida est finie, on la refait (117, 5).'],
        ['Demander la pluie, en été', 'Dite par erreur : on revient à la bénédiction des années, ou l\'on refait la Amida si elle est finie (117, 3).'],
        ['« Morid haguéchem » en été', 'On reprend au début de la bénédiction ; si elle est finie, au début de la Amida (114, 4).']
    ];
    const LATER = [
        ['« Ata \'honantanou », le samedi soir', 'On continue : la Havdala sur la coupe suffit. Mais si l\'on a mangé avant la Havdala, on refait la Amida (294, 1).'],
        ['« Anénou », un jour de jeûne', 'On ne refait pas la Amida (119, 4).'],
        ['« Na\'hem », le 9 Av', 'On ne refait pas la Amida (557, 1).']
    ];
    add('oublis-autres', { a: 'chacharit-amida' }, 'oublier la pluie, « Ata \'honantanou » ou « Anénou »', [
        ['La pluie', RAIN], ['Le samedi soir et les jeûnes', LATER]
    ], 'Ora\'h \'Haïm 114, 117, 119, 294 et 557');
    add('oublis', { h: 'chacharit-amida' }, 'un ajout oublié, ou dit par erreur', [
        ['La pluie et la rosée', [
            ['« Machiv haroua\'h » en hiver', 'Avant d\'avoir commencé « Ata kadoch », on le dit là où l\'on est. Après, on reprend au début (114, 6), sauf si l\'on a dit « Morid hatal » (114, 5).']
        ].concat([RAIN[2], RAIN[0], RAIN[1]])],
        ['Les dix jours de pénitence', [
            ['« Zokhrénou », « Mi kamokha », « Oukhtov », « Béséfer \'haïm »', 'On ne recommence pas (582, 5).'],
            ['« Hamélekh hakadoch »', 'On le corrige aussitôt, dans les deux secondes environ. Sinon, on reprend au début (582, 1 et 2).'],
            ['« Hamélekh hamichpat »', 'On ne recommence pas : on dit déjà « mélekh » toute l\'année (Rema 118, 1).']
        ]],
        ['Roch \'Hodech et fêtes', [
            ['« Yaalé véyavo »', 'Avant « Modim », on le dit là où l\'on est ; après, on revient à « Retsé » ; la Amida finie, on la refait (422, 1).'],
            ['Le soir de Roch \'Hodech', 'On ne recommence pas (422, 1). À \'Hol haMoed, si (490, 2).'],
            ['« Al hanissim »', 'On ne recommence pas (682, 1).']
        ]],
        ['Le samedi soir et les jeûnes', LATER]
    ], 'Ora\'h \'Haïm 114, 117 à 119, 294, 422, 490, 557, 582 et 682');

    add('tahanoun', { a: 'chacharit-vidoui', h: 'chacharit-vidoui' }, 'le Tahanoun, seul ou avec un minyan', [
        ['Comment', [
            ['Juste après la Amida', 'On ne parle pas entre les deux (131, 1).'],
            ['La posture', 'Assis, la tête posée sur le bras : le droit le matin, à cause des téfilines ; le gauche à Min\'ha (Rema 131, 1 et 2).'],
            ['Sans Séfer Torah dans la pièce', 'On le dit sans poser la tête (Rema 131, 2).']
        ]],
        ['Seul', [
            ['Les treize attributs', { a: 'On ne les dit pas comme une prière (Rema 565, 5). On peut les lire avec la mélodie de la Torah.', h: 'On les saute : à partir de « Vayaavor » (Rema 565, 5).' }],
            ['Le reste', 'On dit tout le reste comme avec l\'assemblée.']
        ]],
        ['Quand on ne le dit pas', [
            ['La nuit', 'Jamais à Arvit (131, 3).'],
            ['Chez un endeuillé, avec un marié ou à une Brit', 'L\'assemblée ne le dit pas (131, 4).'],
            ['Certains jours', { a: 'Roch \'Hodech, \'Hanouka, Pourim, tout Nissan, et d\'autres (131, 6 et 7). Le Siddour les retire de lui-même.', h: 'Roch \'Hodech, \'Hanouka, Pourim, tout Nissan, et d\'autres (131, 6 et 7), ainsi que les fêtes \'hassidiques de \'Habad.' }]
        ]]
    ], { a: 'Ora\'h \'Haïm 131 et 565 ; Michna Beroura', h: 'Ora\'h \'Haïm 131 et 565' });

    add('avinou', { s: 'rch-avinou-malkenou', h: 'rch-avinou-malkenou' }, 'quand dire Avinou Malkénou', [
        ['Les jours', [
            ['Les dix jours de pénitence', 'De Roch Hachana à Kippour, matin et après-midi.'],
            ['Un matin de Brit Mila', { h: 'On le dit, même sans Tahanoun (Rema 602, 1).' }],
            ['Les jeûnes publics', { s: 'L\'usage varie selon les communautés.', h: 'On le dit aussi, dans le Tahanoun.' }]
        ]],
        ['Le Chabbat', [
            ['Si Roch Hachana tombe un Chabbat', { s: 'L\'usage varie : beaucoup le disent, sans les phrases qui parlent de faute. Suivez votre communauté.', h: 'On ne le dit pas (Rema 584, 1).' }]
        ]]
    ], { s: 'Ora\'h \'Haïm 584 et 602, et usages des communautés', h: 'Ora\'h \'Haïm 584 et 602' });

    add('hagbaha', { s: 'chacharit-tora', h: 'chacharit-tora' }, 'l\'élévation du Séfer Torah', [
        ['Celui qui l\'élève', [
            ['Quand', { s: 'Avant la lecture.', h: 'Après la lecture (Rema 134, 2).' }],
            ['Comment', 'Il montre l\'écriture à droite, à gauche, devant et derrière, pour que tous la voient (134, 2).']
        ]],
        ['L\'assemblée', [
            ['Regarder', 'Hommes et femmes cherchent à voir l\'écriture et s\'inclinent (134, 2).'],
            ['Dire', '« Vézot haTorah… » en voyant le texte (134, 2).']
        ]]
    ], 'Ora\'h \'Haïm 134');

    add('arvit', { s: 'arvit-chema', h: 'arvit' }, 'l\'heure d\'Arvit et du Chéma du soir', [
        ['Le Chéma du soir', [
            ['À partir de quand', 'Dès la sortie des étoiles, et de préférence sans attendre (235, 1 et 3).'],
            ['Jusqu\'à quand', 'Avant le milieu de la nuit. Si l\'on a tardé, jusqu\'à l\'aube (235, 3).'],
            ['L\'office était avant la nuit', 'On relit le Chéma une fois la nuit tombée, sans les bénédictions (235, 1).']
        ]],
        ['L\'office', [
            ['Prier tôt', 'Possible dès le plag haMin\'ha, si l\'on prie toujours Min\'ha avant cette heure (233, 1). L\'écran Zmanim donne l\'heure.'],
            ['Arvit manquée', 'On dit deux fois la Amida le lendemain matin (108, 1 et 4).']
        ]]
    ], 'Ora\'h \'Haïm 108, 233 et 235');

    add('coucher', { a: 'chema-coucher', h: 'chema-coucher' }, 'le Chéma du coucher', [
        ['Que dire', [
            ['L\'essentiel', 'Le premier paragraphe du Chéma et la bénédiction « Hamapil » (239, 1). Malade ou épuisé, cela suffit.'],
            ['Si l\'on a prié Arvit avant la nuit', 'On lit les trois paragraphes, pour s\'acquitter du Chéma du soir.'],
            ['Une sieste', 'On ne dit pas « Hamapil » le jour.']
        ]],
        ['Ensuite, dormir', [
            ['Ni manger, ni boire, ni parler', 'Après le Chéma, on s\'endort (Rema 239, 1).'],
            ['S\'il le faut vraiment', { a: 'On peut boire ou dire un mot, puis on relit le premier paragraphe. Mais après « Hamapil », on évite (Michna Beroura 239, 4).', h: 'On relit ensuite le premier paragraphe. Mieux vaut l\'éviter après « Hamapil ».' }],
            ['Le sommeil ne vient pas', 'On relit le Chéma ou des versets jusqu\'à s\'endormir (Rema 239, 1).']
        ]]
    ], { a: 'Ora\'h \'Haïm 239 ; Michna Beroura', h: 'Ora\'h \'Haïm 239' });

    add('femmes', { a: '', h: '' }, 'les femmes et la prière', [
        ['Les offices', [
            ['La Amida', { a: 'Elles y sont tenues (106, 2). La Michna Beroura demande Cha\'harit et Min\'ha ; Arvit n\'est pas exigée. Beaucoup s\'appuient sur l\'avis qu\'une prière par jour suffit.', h: 'Elles sont tenues de prier (106, 2). L\'usage est de dire au moins une Amida par jour quand on le peut.' }],
            ['Le Chéma', 'Elles en sont dispensées, mais disent au moins le premier verset (Rema 70, 1).'],
            ['Les bénédictions du matin et de la Torah', 'Elles les disent (46, 4 ; 47, 14).']
        ]],
        ['À table et le Chabbat', [
            ['Birkat haMazon', 'Elles y sont tenues (186, 1), et répondent au Zimoun quand elles mangent avec trois hommes (199, 7).'],
            ['Le Kiddouch', 'Elles y sont tenues comme les hommes, et peuvent le dire pour eux (271, 2).'],
            ['La Havdala', 'Elles l\'écoutent de préférence d\'un homme (Rema 296, 8). Seule, une femme peut la dire elle-même.']
        ]],
        ['Les fêtes', [
            ['Chofar, loulav, soucca', 'Elles en sont dispensées. Si elles les accomplissent, elles disent la bénédiction (Rema 17, 2 et 589, 6).'],
            ['\'Hanouka, la Méguila et le Séder', 'Elles y sont tenues (675, 3 ; 689, 1 ; 472, 14).']
        ]]
    ], { a: 'Ora\'h \'Haïm 17, 70, 106, 186, 199, 271, 296 et 589 ; Michna Beroura', h: 'Ora\'h \'Haïm 17, 70, 106, 186, 199, 271, 296 et 589' });

    // --- Chabbat ---
    add('mein-cheva', { s: 'chabbat-arvit-magen-avot', h: 'chabbat-arvit-magen-avot' }, 'la bénédiction « Méïn chéva »', [
        ['Qui la dit', [
            ['L\'officiant', 'Il la dit à voix haute, après « Vaykhoulou ». Celui qui prie seul ne la dit pas (268, 8).'],
            ['L\'assemblée', 'Debout, elle écoute et répond « Amen ». Beaucoup disent avec lui « Magen avot » jusqu\'à « zékher lémaassé Béréchit ».']
        ]],
        ['Quand on l\'omet', [
            ['Un minyan à la maison', 'Chez des mariés ou des endeuillés, on ne la dit pas (268, 10).'],
            ['Le premier soir de Pessa\'h', 'S\'il tombe un Chabbat, on ne la dit pas (487, 1).']
        ]]
    ], 'Ora\'h \'Haïm 268 et 487');

    add('kiddouch', { a: 'chabbat-kiddouch-soir' }, 'le Kiddouch, le soir et le matin', [
        ['La coupe', [
            ['Combien boire', 'Une coupe pleine d\'au moins un réviit (86 ml, ou plus selon d\'autres mesures) ; on en boit la plus grande partie (271, 13). Il est bon que chacun en goûte (271, 14).'],
            ['Debout ou assis', 'Les deux sont permis. Le Rema préfère assis, en se levant pour les premiers mots (271, 10).'],
            ['Sans vin', 'Le soir, sur le pain. Le matin, plutôt sur une autre boisson importante (Rema 272, 9).']
        ]],
        ['Autour', [
            ['Avant', 'Le soir, on ne goûte rien, pas même de l\'eau (271, 4). Le matin, l\'eau est permise avant la prière (289, 1).'],
            ['Où', 'Là où l\'on mange, et le repas suit (273, 1).'],
            ['Qui', 'Les femmes y sont tenues comme les hommes (271, 2).'],
            ['On a commencé par le pain', 'Si l\'on s\'en souvient après « Hamotsi », avant de manger, on fait le Kiddouch sur le pain (Rema 271, 5).'],
            ['Le matin', '« Boré péri haguéfen » suffit (289, 1).']
        ]]
    ], 'Ora\'h \'Haïm 271 à 273 et 289');

    add('sortie', { a: 'chabbat-veyiten-lekha' }, 'la sortie de Chabbat et le quatrième repas', [
        ['Avant la Havdala', [
            ['Attendre', 'Aucun travail avant trois petites étoiles rapprochées (293, 2). L\'écran Zmanim donne l\'heure.'],
            ['Travailler avant la Havdala', 'Il faut avoir dit « Ata \'honantanou » dans la Amida, ou « Baroukh hamavdil ben kodech lé\'hol » (299, 10).'],
            ['Manger', 'On ne mange et ne boit rien avant la Havdala, sauf de l\'eau (299, 1).']
        ]],
        ['Mélavé Malka', [
            ['Le repas', 'On dresse la table en l\'honneur du Chabbat qui s\'en va, même pour manger peu (300, 1). Du pain si l\'on peut ; sinon, un gâteau ou des fruits.'],
            ['L\'heure', 'Assez tôt dans la soirée, avant minuit.']
        ]]
    ], 'Ora\'h \'Haïm 293, 294, 299 et 300 ; Michna Beroura');

    // --- Fêtes et mois ---
    add('roch-hodech', { a: 'chabbat-ch-priere-communaute' }, 'annoncer Roch \'Hodech', [
        ['L\'annonce', [
            ['Quand', 'Le Chabbat qui précède Roch \'Hodech, sauf pour Tichri (Michna Beroura 417, 1).'],
            ['Pourquoi', 'Ce n\'est pas une sanctification du mois : on fait savoir quel jour il tombe.'],
            ['Debout', 'C\'est l\'usage, en souvenir du tribunal qui fixait le mois (Michna Beroura 417, 1).']
        ]],
        ['Le jour même', [
            ['Le travail', 'Il est permis. Les femmes qui ont l\'usage de s\'en abstenir suivent un bon usage (417, 1).']
        ]]
    ], 'Ora\'h \'Haïm 417 ; Michna Beroura');

    add('hallel', { s: 'rh-hallel', a: 'rh-hallel' }, 'Hallel complet ou demi-Hallel', [
        ['Quels jours', [
            ['Le Hallel complet', 'Le premier jour de Pessa\'h (les deux premiers hors d\'Israël), Chavouot, tous les jours de Souccot jusqu\'à Sim\'hat Torah, et les huit jours de \'Hanouka.'],
            ['Le demi-Hallel', 'Roch \'Hodech et les autres jours de Pessa\'h.'],
            ['Le soir de Pessa\'h', { s: 'On le dit aussi en entier à la synagogue, avec sa bénédiction (487, 4).', a: 'On ne le dit pas à la synagogue (Rema 487, 4) : il est dans la Haggada.' }],
            ['Ni l\'un ni l\'autre', 'À Roch Hachana et à Kippour (584, 1).']
        ]],
        ['Comment', [
            ['La bénédiction du demi-Hallel', { s: 'On n\'en dit pas, ni avant ni après (422, 2). Quelques communautés suivent un autre usage.', a: 'On la dit, même seul ; mieux vaut le dire avec l\'assemblée (Rema 422, 2).' }],
            ['Debout', 'Toujours (422, 7), sauf au Séder.'],
            ['Dans l\'ordre', 'Lu à l\'envers, il ne compte pas. Si l\'on s\'est trompé, on reprend à l\'erreur (422, 6).'],
            ['S\'interrompre', 'Le moins possible : dans le Hallel complet, comme dans le Chéma (488, 1).']
        ]]
    ], 'Ora\'h \'Haïm 422, 487, 488, 584 et 644');

    add('cohanim', { s: 'regalim-moussaf', h: 'regalim-moussaf' }, 'la bénédiction des Cohanim', [
        ['L\'assemblée', [
            ['Se tenir', 'Face aux Cohanim, jamais derrière eux (128, 24), sans les regarder (128, 23).'],
            ['Se taire', 'On écoute sans dire de versets (128, 26), et l\'on répond « Amen » à la fin de chacun des trois (128, 13).']
        ]],
        ['Les Cohanim', [
            ['Avant de monter', 'Ils ôtent leurs chaussures (128, 5) et se lavent les mains jusqu\'au poignet, aidés d\'un Lévi (128, 6).'],
            ['Monter', 'Un Cohen que l\'on appelle doit monter, sauf empêchement (128, 2). Il faut un minyan ; les Cohanim en font partie (128, 1).']
        ]],
        ['Quand', [
            ['Les jours', { s: 'En Israël, chaque matin. Ailleurs, l\'usage varie : chaque jour, le Chabbat, ou les fêtes.', h: 'Hors d\'Israël, seulement les jours de fête (Rema 128, 44), à Moussaf. En Israël, chaque matin dans la plupart des villes.' }]
        ]]
    ], 'Ora\'h \'Haïm 128');

    add('voeux', { a: 'rch-hatarat-nedarim' }, 'annuler ses vœux', [
        ['Comment', [
            ['Devant qui', 'Trois hommes qui connaissent ces règles (Yoré Déa 228, 1). Ils peuvent être de la famille (Yoré Déa 228, 3).'],
            ['La formule', 'On dit que l\'on regrette. Ils répondent trois fois : « Tout est délié pour toi » (Yoré Déa 228, 3).'],
            ['Un vœu dont on se souvient', 'Il faut le raconter, à l\'un des trois au moins. Sinon, il n\'est pas annulé (Yoré Déa 228, 14).']
        ]],
        ['Pour l\'année qui vient', [
            ['La déclaration', 'On annonce que les vœux à venir ne comptent pas (Yoré Déa 211, 1). On ne s\'y fie pas seul : si l\'on a fait un vœu, on interroge un rav (Rema, Yoré Déa 211, 1).'],
            ['Un bon usage que l\'on commence', 'Le garder régulièrement peut avoir force de vœu (Yoré Déa 214, 1). On dit donc d\'avance « bli néder » (sans vœu).']
        ]]
    ], 'Yoré Déa 211, 214 et 228');

    add('chofar', { a: 'rch-chofar', h: 'rch-chofar' }, 'écouter le chofar', [
        ['Écouter', [
            ['Combien de sons', 'Neuf au moins, selon la Torah (590, 1). Par doute sur la forme de la téroua, on en sonne trente, et l\'usage est d\'aller jusqu\'à cent.'],
            ['L\'intention', 'Celui qui sonne et celui qui écoute pensent tous deux à la mitsva. Sinon, on ne s\'est pas acquitté (589, 8).'],
            ['Se taire', 'De la bénédiction jusqu\'à la dernière sonnerie (592, 3).']
        ]],
        ['Sonner', [
            ['Debout', 'Celui qui sonne se tient debout (585, 1). Il dit « Lichmoa kol chofar » et « Chéhé\'héyanou » (585, 2).'],
            ['Pour une femme', 'Elle n\'y est pas tenue (589, 3), mais l\'usage est d\'y venir. Si l\'on sonne pour elle seule, c\'est elle qui bénit (Rema 589, 6).'],
            ['Le Chabbat', 'On ne sonne pas (588, 5) ; on sonne le second jour.']
        ]]
    ], 'Ora\'h \'Haïm 585, 588 à 590 et 592');

    add('tachlikh', { a: 'rch-tachlikh', h: 'rch-tachlikh' }, 'Tachlikh', [
        ['Quand et où', [
            ['Le moment', 'Le premier jour de Roch Hachana, après Min\'ha, avant le coucher du soleil. Si c\'est un Chabbat, beaucoup y vont le second jour.'],
            ['Le lieu', 'Au bord d\'une rivière ou de la mer (Rema 583, 2), de préférence avec des poissons. À défaut, un puits ou un bassin.'],
            ['On l\'a manqué', 'On peut encore le dire dans les jours qui suivent, jusqu\'à Kippour, ou même Hochana Rabba.']
        ]],
        ['Le sens', [
            ['Le verset', '« Tu jetteras au fond de la mer tous leurs péchés » (Michée 7, 19). C\'est un geste de repentir : l\'eau n\'efface rien toute seule.'],
            ['Le vêtement', 'Certains secouent les coins de leur vêtement ou du petit talit.']
        ]]
    ], { a: 'Ora\'h \'Haïm 583 ; Michna Beroura', h: 'Ora\'h \'Haïm 583' });

    add('kaparot', { s: '', a: '' }, 'l\'usage des Kaparot', [
        ['Faut-il les faire', [
            ['L\'usage', { s: 'Le Choul\'han Aroukh demande d\'y renoncer (605, 1). Beaucoup de communautés séfarades les font pourtant, d\'après les kabbalistes.', a: 'Le Rema y voit un usage ancien, à ne pas changer (605, 1).' }],
            ['Avec de l\'argent', 'On peut remplacer la volaille par une somme donnée aux pauvres : c\'est aujourd\'hui l\'usage de beaucoup.']
        ]],
        ['Comment', [
            ['Quand', 'La veille de Kippour, ou l\'un des jours qui précèdent.'],
            ['Avec une volaille', 'Un coq pour un homme, une poule pour une femme. On la donne aux pauvres, ou l\'on donne sa valeur.'],
            ['L\'essentiel', 'Le repentir et le don. Rien ne se transfère tout seul.']
        ]]
    ], 'Ora\'h \'Haïm 605');

    add('loulav', { s: 'souccot-loulav', a: 'souccot-loulav' }, 'préparer et balancer le loulav', [
        ['Préparer', [
            ['Les quatre espèces', 'Un loulav, trois branches de myrte (hadass), deux de saule (arava), et un étrog (651, 1).'],
            ['Dans quelle main', { s: 'Le loulav dans la droite, l\'étrog dans la gauche, même pour un gaucher (651, 2 et 3).', a: 'Le loulav dans la droite, l\'étrog dans la gauche (651, 2). Un gaucher fait l\'inverse (Rema 651, 3).' }],
            ['Le premier jour', 'Il faut qu\'ils soient à soi. On peut les recevoir en cadeau, puis les rendre en cadeau (658, 3 et 4).']
        ]],
        ['Bénir et balancer', [
            ['La bénédiction', { s: 'Avant de prendre l\'étrog, ou en le tenant à l\'envers ; puis on le retourne (651, 5). Le premier jour, on ajoute « Chéhé\'héyanou ».', a: 'Debout, avant de prendre l\'étrog, ou en le tenant à l\'envers ; puis on le retourne (651, 5 et Rema). Le premier jour, on ajoute « Chéhé\'héyanou ».' }],
            ['Les directions', { s: 'Trois fois vers chaque côté. L\'ordre du Ari, très suivi : sud, nord, est, haut, bas, ouest. Le Choul\'han Aroukh : est, sud, ouest, nord, haut, bas (651, 9 et 10).', a: 'Trois fois vers chaque côté : est, sud, ouest, nord, haut, bas (651, 9 et 10).' }],
            ['Ensemble', 'On garde l\'étrog collé au loulav (651, 11).']
        ]],
        ['Quand', [
            ['Le jour', 'Toute la journée, de préférence le matin, au moment du Hallel ; jamais la nuit (652, 1).'],
            ['Le Chabbat', 'On ne le prend pas (658, 2).'],
            ['Les femmes', { s: 'Elles en sont dispensées. Si elles le prennent, elles ne bénissent pas.', a: 'Elles en sont dispensées. Si elles le prennent, elles bénissent (Rema 17, 2).' }]
        ]]
    ], 'Ora\'h \'Haïm 651, 652 et 658');

    add('hanouka', { s: 'hanouka-allumage', a: 'hanouka-allumage' }, 'allumer les lumières de \'Hanouka', [
        ['Quand', [
            ['L\'heure', { s: 'À la sortie des étoiles. Les lumières brûlent au moins une demi-heure (672, 1 et 2).', a: 'Au coucher du soleil ou à la sortie des étoiles, selon l\'usage. Les lumières brûlent au moins une demi-heure (672, 1 et 2).' }],
            ['Plus tard', 'Dans la soirée, tant que quelqu\'un est éveillé à la maison.'],
            ['Le vendredi', 'Avant les bougies de Chabbat (679, 1), avec assez d\'huile pour durer une demi-heure après la nuit.']
        ]],
        ['Comment', [
            ['Qui', { s: 'Une seule \'hanoukia pour tout le foyer (671, 2).', a: 'Chacun allume la sienne, les enfants aussi (Rema 671, 2 et 675, 3).' }],
            ['Les bénédictions', 'Avant d\'allumer. Le premier soir, trois ; les autres soirs, deux, sans « Chéhé\'héyanou » (676, 1 et 2).'],
            ['L\'ordre', 'On ajoute une lumière chaque soir, en partant de la droite. On allume d\'abord la nouvelle, puis on va vers la droite (676, 5).'],
            ['Le chamach', 'On ne se sert pas de ces lumières. On en garde donc une à part (671, 5).']
        ]],
        ['Où', [
            ['L\'endroit', 'À la porte, en face de la mézouza, ou à une fenêtre sur la rue (671, 5 et 7).'],
            ['Chez des hôtes', 'On participe à l\'huile de son hôte, ou l\'on allume soi-même (677, 1).'],
            ['Les femmes', 'Elles y sont tenues (675, 3). L\'usage est qu\'elles ne travaillent pas tant que les lumières brûlent (670, 1).']
        ]]
    ], 'Ora\'h \'Haïm 670 à 679');

    add('coupes', { a: 'haggada-kadech', h: 'haggada-kadech' }, 'les quatre coupes du Séder', [
        ['Boire', [
            ['Combien', 'Une coupe d\'au moins un réviit (86 ml, ou plus selon d\'autres mesures). On la boit entière, ou au moins la plus grande partie, sans s\'arrêter (472, 9).'],
            ['Accoudé', 'Sur le côté gauche (472, 3). Le Rema témoigne que les femmes n\'en ont pas l\'usage (472, 4).'],
            ['Chacune à sa place', 'On suit l\'ordre de la Haggada. Bues à la suite, elles ne comptent pas (472, 8).'],
            ['Le vin est difficile', 'On fait un effort (472, 10) ; un vin léger ou du jus de raisin aide. Malade, demandez à votre rav.']
        ]],
        ['Qui et quand', [
            ['Les femmes et les enfants', 'Les femmes y sont tenues (472, 14). On donne une coupe aux enfants en âge de comprendre (472, 15).'],
            ['Entre la troisième et la quatrième', 'On ne boit pas de vin (479, 1).'],
            ['Après la quatrième', 'Plus rien, sauf de l\'eau (481, 1).']
        ]]
    ], 'Ora\'h \'Haïm 472, 479 et 481');

    add('afikoman', { a: 'haggada-tsafoun', h: 'haggada-tsafoun' }, 'manger l\'Afikoman', [
        ['Le manger', [
            ['Combien', 'Au moins un kazayit (environ 27 g), mieux deux, accoudé (477, 1).'],
            ['Jusqu\'à quand', { a: 'Avant le milieu de la nuit (477, 1).', h: 'Avant le milieu de la nuit (477, 1), surtout le premier soir.' }],
            ['Où', 'À un seul endroit (Rema 478, 1).']
        ]],
        ['Après', [
            ['Plus rien', 'On ne mange plus (478, 1). On boit encore les deux dernières coupes, puis de l\'eau (481, 1).'],
            ['On l\'a oublié', 'Avant Birkat haMazon, on le mange. Après, mais avant la troisième coupe, on se lave les mains, on dit « Hamotsi », on le mange et l\'on redit Birkat haMazon (477, 2).'],
            ['On s\'en souvient plus tard encore', 'On s\'appuie sur la matsa gardée mangée pendant le repas (477, 2).']
        ]]
    ], 'Ora\'h \'Haïm 477, 478 et 481');

    // --- Étapes de la vie ---
    add('brit', { a: 'brit-mila', h: 'brit-mila' }, 'la Brit Mila', [
        ['Le jour', [
            ['Le huitième jour', 'Le jour de la naissance compte. Né un mardi dans la journée : le mardi suivant. On circoncit de jour, plutôt le matin (Yoré Déa 262, 1).'],
            ['Né entre le coucher du soleil et la nuit', 'Le neuvième jour, par doute (Yoré Déa 262, 4). Une fête ou un Chabbat peuvent encore repousser : demandez au mohel.'],
            ['Un enfant malade ou jaune', 'On attend, sans aucune exception. Après une fièvre ou une maladie de tout le corps, sept jours pleins depuis la guérison (Yoré Déa 262, 2 ; 263, 1). Le médecin et le mohel décident.'],
            ['Le Chabbat', 'Seulement si c\'est le huitième jour. Une Brit retardée, ou après une césarienne, ne se fait ni le Chabbat ni un jour de fête (Yoré Déa 266, 2 et 10).']
        ]],
        ['La cérémonie', [
            ['Le père', 'La mitsva lui revient (Yoré Déa 260, 1) ; il en charge le mohel. Il dit « Léhakhnisso bivrito chel Avraham avinou » (Yoré Déa 265, 1).'],
            ['Chéhé\'héyanou', { a: 'Hors d\'Israël, on ne le dit pas (Rema, Yoré Déa 265, 7). En Israël, le père le dit.', h: 'Hors d\'Israël, on ne le dit pas (Rema, Yoré Déa 265, 7).' }],
            ['Le sandak', 'Il tient l\'enfant : un très grand honneur. L\'usage est de ne pas choisir deux fois le même pour deux frères (Rema, Yoré Déa 265, 11).'],
            ['La chaise d\'Élie', 'On prépare un siège pour Éliyahou, et on le dit à voix haute (Yoré Déa 265, 11).'],
            ['Un minyan', 'Si possible. Sinon, on fait la Brit sans attendre (Yoré Déa 265, 6).']
        ]],
        ['Autour', [
            ['Le vendredi soir', 'On vient chez les parents goûter quelque chose : le « chalom zakhar » (Rema, Yoré Déa 265, 12).'],
            ['Le repas', 'Un repas de mitsva suit la Brit (Yoré Déa 265, 12).'],
            ['Le Tahanoun', 'La synagogue où a lieu la Brit ne le dit pas ce matin-là (131, 4).']
        ]]
    ], 'Yoré Déa 260 à 266 ; Ora\'h \'Haïm 131');

    add('cheva', { a: 'cheva-berakhot', h: 'cheva-berakhot' }, 'les Chéva Brakhot du mariage', [
        ['Combien de jours', [
            ['Sept jours', 'À partir de la \'houppa, qui compte comme premier jour (Even haEzer 62, 6).'],
            ['Un second mariage', 'Si les deux époux ont déjà été mariés, un seul jour. Si l\'un des deux se marie pour la première fois, sept jours (Even haEzer 62, 6).']
        ]],
        ['Ce qu\'il faut', [
            ['Dix hommes', 'Le marié compte parmi eux (Even haEzer 62, 4).'],
            ['Un visage nouveau', 'Quelqu\'un qui n\'était pas encore venu, et que l\'on est heureux de recevoir (Even haEzer 62, 7 et 8). Pas besoin le Chabbat, même au troisième repas (Rema, Even haEzer 62, 8).'],
            ['S\'il manque l\'un des deux', 'Avec trois hommes au moins et des invités, on dit seulement la dernière bénédiction, « Acher bara » (Even haEzer 62, 4 et 7).'],
            ['Deux coupes', 'Une pour Birkat haMazon, une pour les bénédictions. C\'est l\'usage (Even haEzer 62, 9).'],
            ['Le Zimoun', 'On ajoute « chéhassim\'ha bimono » (Even haEzer 62, 13).']
        ]],
        ['Les mariés', [
            ['Pas de travail', 'Le marié ne travaille pas et se réjouit avec son épouse ; il ne sort pas seul (Rema, Even haEzer 64, 1).'],
            ['Le Tahanoun', 'On ne le dit pas quand on prie avec le marié (131, 4).']
        ]]
    ], 'Even haEzer 62 et 64 ; Ora\'h \'Haïm 131');

    add('pidyon', { a: 'pidyon-haben' }, 'le rachat du premier-né (Pidyon haBen)', [
        ['Qui', [
            ['Le premier-né de la mère', 'Un garçon, son tout premier enfant, né par voie naturelle (Yoré Déa 305, 17). Après une césarienne, ni lui ni le suivant (Yoré Déa 305, 24).'],
            ['Après une fausse couche', 'Au-delà de quarante jours de grossesse, il peut être dispensé : interrogez un rav (Yoré Déa 305, 23).'],
            ['Cohen ou Lévi', 'Si le père est Cohen ou Lévi, ou si la mère est fille de Cohen ou de Lévi, on ne rachète pas (Yoré Déa 305, 18).'],
            ['Un adulte jamais racheté', 'Il se rachète lui-même (Yoré Déa 305, 15).']
        ]],
        ['Quand et combien', [
            ['Le trente et unième jour', 'Dès que trente jours sont passés, sans attendre (Yoré Déa 305, 11).'],
            ['Un Chabbat ou une fête', 'On repousse au lendemain. À \'Hol haMoed, on peut (Yoré Déa 305, 11).'],
            ['Cinq pièces d\'argent', 'Environ 100 g d\'argent pur, ou un objet de cette valeur. Ni billets ni chèques (Yoré Déa 305, 1 et 3).'],
            ['Les bénédictions', 'Le père dit « Al pidyon haben » et « Chéhé\'héyanou », puis remet l\'argent au Cohen (Yoré Déa 305, 10).']
        ]]
    ], 'Yoré Déa 305');

    // --- Maison et voyage ---
    add('voyage', { a: 'tefilat-haderekh', h: 'tefilat-haderekh' }, 'la prière du voyageur (Téfilat Haderekh)', [
        ['Quand', [
            ['La distance', 'Un trajet d\'au moins une parsa hors de la ville, environ 4 km. Pour moins, on la dit sans le Nom à la fin (Rema 110, 7).'],
            ['Le moment', 'Une fois sorti de la ville, sur la route, de préférence dans les premiers kilomètres (110, 7).'],
            ['On l\'a oubliée', 'On peut encore la dire, tant qu\'il reste au moins une parsa avant l\'arrivée. Ensuite, sans le Nom (110, 7).'],
            ['En avion ou en train', 'Une fois en route : après le décollage, ou hors de la ville.']
        ]],
        ['Combien de fois', [
            ['Une fois par jour', 'Même si l\'on s\'arrête en chemin (110, 5).'],
            ['Un voyage de plusieurs jours', { a: 'Chaque matin où l\'on reprend la route.', h: 'Chaque matin jusqu\'au retour, même à l\'hôtel. À partir du deuxième jour, on finit sans le Nom : « Baroukh ata choméa téfila ».' }]
        ]],
        ['Comment', [
            ['Debout si possible', 'À pied, on s\'arrête. En voiture ou en avion, on reste assis (110, 4). Le conducteur s\'arrête, ou laisse un passager la dire pour lui.'],
            ['Au pluriel', 'On demande pour tous, même seul (110, 4).'],
            ['Après une autre bénédiction', 'Il est bon de la dire juste après, par exemple après avoir bu (110, 6). Ce n\'est pas indispensable.']
        ]]
    ], { a: 'Ora\'h \'Haïm 110 ; Michna Beroura', h: 'Ora\'h \'Haïm 110 ; Siddour Tehilat Hachem' });

    add('vetement', { a: 'birkhot-hanehenin' }, 'bénédiction sur un vêtement neuf', [
        ['Quoi dire', [
            ['Un habit important', '« Chéhé\'héyanou », à l\'achat ou la première fois qu\'on le porte (223, 3 et 4).'],
            ['Un petit vêtement', 'Une chemise simple ou des chaussures : pas de bénédiction (Rema 223, 6).'],
            ['Un achat pour toute la famille', '« Hatov véhamétiv », par exemple pour des meubles ou de la vaisselle que tous utilisent (223, 5).']
        ]],
        ['Que souhaiter', [
            ['À celui qui le porte', '« Tévalé out\'hadech » : use-le et remplace-le. On ne le dit pas pour des chaussures ou un habit de cuir (Rema 223, 6).']
        ]]
    ], 'Ora\'h \'Haïm 223');

    const pick = (v, rite) => (v && typeof v === 'object' ? v[rite] : v);
    // Une note dans un rite : { summary, blocks, source } comme dans js/siddurHalakhaData.js ; null si ce rite ne l'a pas ici.
    function note(id, rite) {
        const n = Object.prototype.hasOwnProperty.call(NOTES, id) ? NOTES[id] : null;
        if (!n || n.at[rite] === undefined) return null;
        return {
            summary: n.summary, source: pick(n.source, rite),
            blocks: n.blocks.map(b => ({ h: b.h, items: b.items.map(it => [it[0], pick(it[1], rite)]).filter(it => it[1]) })).filter(b => b.items.length)
        };
    }
    // Les notes d'une page du Siddour dans un rite, dans l'ordre du fichier.
    function forSection(section, rite) {
        const r = rite || 'sefarade';
        return section ? Object.keys(NOTES).filter(id => NOTES[id].at[r] === section).map(id => note(id, r)) : [];
    }
    // Toutes les notes d'une page : celle de js/siddurHalakhaData.js d'abord, puis celles d'ici.
    function all(section, rite) { const own = Data.forSection(section, rite); return (own ? [own] : []).concat(forSection(section, rite)); }

    return { NOTES: NOTES, note: note, forSection: forSection, all: all };
}));
