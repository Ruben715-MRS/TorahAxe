// =========================================================================
// === TORAHAXE — LE CHEMIN : LES QUESTIONS RÉDIGÉES ET LES FICHES DE FIN DE NIVEAU (pur, sans DOM, testé) ===
// =========================================================================
// Les niveaux du Chemin (js/pathCore.js) puisent leurs questions dans les SÉRIES ci-dessous, et chaque niveau gagné ajoute sa FICHE à
// « Mon aide-mémoire ». Le programme suit l'ordre de la vie juive (la journée, Chabbat, l'année, la maison) : voir docs/le-chemin.md.
//
// RÉDACTION. Tout est écrit pour l'application, avec nos mots, à partir des sources citées (Choulhan Aroukh, Michna Beroura, Kitsour Choulhan
// Aroukh, Yalkout Yossef, le siddour séfarade de l'application…). Un livret de halakha sert de programme (la liste des sujets à couvrir) ; on n'en
// recopie aucune phrase. Usage par défaut : SÉFARADE (Maran, Rabbi Yossef Karo). Outil d'étude, pas une décision de halakha.
//
// Format d'une question à choix : { id, q, choices, explain, src, review, doubt?, rite? }
//  - `choices` : de 2 à 4 réponses ; la PREMIÈRE est la bonne (l'ordre est mélangé à l'affichage) ;
//  - `explain` : affichée après la réponse, juste ou fausse ; `src` : la source, affichée sous l'explication ;
//  - `review` : vrai tant qu'un rav n'a pas relu la question (jamais affiché ; voir scripts/path_review.js, qui en tire docs/le-chemin-relecture.md).
//    Une question relue passe à `false` (ne pas supprimer le champ : le test en exige un) ;
//  - `doubt` : ce sur quoi la relecture doit porter en priorité (jamais affiché) ;
//  - `rite: 'sefarade'` : la réponse est celle de l'usage séfarade et peut différer ailleurs (l'écran le signale).
// Format d'une question « dans l'ordre » : { id, type: 'ordre', q, steps, explain, src, review, doubt?, rite? } — `steps` dans le bon ordre (de 3 à 6).

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PathLessons = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SETS = {
        // =====================================================================================================================================
        // MONDE 0 · LES FONDATIONS
        // =====================================================================================================================================
        'f-torah': {
            title: 'Torah écrite, Torah orale',
            questions: [
                {
                    id: 'f-torah-1',
                    q: 'Combien de livres compte la Torah écrite (le ’Houmach) ?',
                    choices: ['Cinq', 'Vingt-quatre', 'Six', 'Dix'],
                    explain: 'Berechit, Chemot, Vayikra, Bamidbar et Devarim : les cinq livres de Moché, que l’on lit en entier au fil des Chabbatot de l’année.',
                    src: 'Baba Batra 14b',
                    review: true
                },
                {
                    id: 'f-torah-2',
                    q: 'Le Tanakh compte traditionnellement combien de livres ?',
                    choices: ['Vingt-quatre', 'Trente-neuf', 'Cinq', 'Soixante-trois'],
                    explain: 'Cinq livres de la Torah, huit livres de Prophètes (les Douze petits prophètes ne forment qu’un livre) et onze Écrits. Le mot Tanakh réunit leurs initiales : Torah, Nevi’im, Ketouvim.',
                    src: 'Baba Batra 14b',
                    review: true
                },
                {
                    id: 'f-torah-3',
                    q: 'Que désigne la « Torah orale » ?',
                    choices: [
                        'L’explication de la Torah écrite, reçue au Sinaï',
                        'Les livres des Prophètes et des Écrits',
                        'Les prières composées après la destruction du Temple',
                        'Les commentaires de Rachi sur le ’Houmach'
                    ],
                    explain: 'La Torah écrite renvoie souvent à une explication qu’elle ne donne pas. Elle ordonne par exemple d’abattre les animaux « comme Je te l’ai ordonné », sans dire comment : la manière de faire vient de la Torah orale.',
                    src: 'Devarim 12:21 ; ’Houlin 28a',
                    review: true
                },
                {
                    id: 'f-torah-4',
                    q: 'Pourquoi la Torah orale a-t-elle fini par être mise par écrit ?',
                    choices: [
                        'Pour qu’elle ne soit pas oubliée',
                        'Parce que Moché l’avait demandé avant sa mort',
                        'Pour pouvoir la traduire en grec',
                        'Pour remplacer la Torah écrite'
                    ],
                    explain: 'Les élèves se faisaient moins nombreux et les malheurs se succédaient : Rabbi Yehouda haNassi a rassemblé l’enseignement oral dans la Michna pour qu’il ne se perde pas.',
                    src: 'Rambam, introduction au Michné Torah',
                    review: true
                },
                {
                    id: 'f-torah-5',
                    q: 'Qui a mis en forme la Michna ?',
                    choices: ['Rabbi Yehouda haNassi', 'Rabbi Akiva', 'Rav Achi', 'Hillel l’Ancien'],
                    explain: 'Rabbi Yehouda haNassi, que l’on appelle simplement « Rabbi », achève la Michna en Terre d’Israël vers l’an 200 de l’ère commune.',
                    src: 'Rambam, introduction au Michné Torah',
                    review: true
                },
                {
                    id: 'f-torah-6',
                    q: 'Combien d’ordres (sedarim) compte la Michna ?',
                    choices: ['Six', 'Quatre', 'Douze', 'Soixante-trois'],
                    explain: 'Zeraïm, Mo’èd, Nachim, Nezikin, Kodachim et Taharot. D’où le nom de « Chass », les initiales de « Chicha Sedarim », les six ordres. Ils regroupent 63 traités.',
                    src: 'Chabbat 31a',
                    review: true
                },
                {
                    id: 'f-torah-7',
                    q: 'Qu’est-ce que la Guémara ?',
                    choices: [
                        'La discussion des Sages sur la Michna',
                        'La traduction araméenne de la Torah écrite',
                        'Un recueil de prières de l’époque du Temple',
                        'Le code de lois du Rambam'
                    ],
                    explain: 'Les Amoraïm y discutent la Michna. Michna et Guémara forment ensemble le Talmud. Le Talmud de Babylone est clos vers l’an 500 ; la tradition en attribue la mise en forme à Rav Achi et Ravina.',
                    src: 'Baba Metsia 86a',
                    review: true
                },
                {
                    id: 'f-torah-8',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre, du plus ancien au plus récent.',
                    steps: ['Le don de la Torah au Sinaï', 'La Michna', 'Le Talmud de Babylone', 'Le Michné Torah du Rambam', 'Le Choulhan Aroukh'],
                    explain: 'Le Sinaï ; la Michna vers 200 ; le Talmud de Babylone vers 500 ; le Michné Torah vers 1180 ; le Choulhan Aroukh en 1565.',
                    src: 'Bibliothèque de TorahAxe',
                    review: true
                }
            ]
        },

        'f-chaine': {
            title: 'La chaîne de la transmission',
            questions: [
                {
                    id: 'f-chaine-1',
                    type: 'ordre',
                    q: 'Le premier enseignement de Pirké Avot décrit la transmission de la Torah. Remettez-la dans l’ordre.',
                    steps: ['Moché', 'Yehochoua', 'Les Anciens', 'Les Prophètes', 'Les hommes de la Grande Assemblée'],
                    explain: 'Moché reçoit la Torah au Sinaï et la transmet à Yehochoua, Yehochoua aux Anciens, les Anciens aux Prophètes, et les Prophètes aux hommes de la Grande Assemblée.',
                    src: 'Pirké Avot 1:1',
                    review: true
                },
                {
                    id: 'f-chaine-2',
                    q: 'À qui Moché a-t-il transmis la Torah ?',
                    choices: ['Yehochoua', 'Aharon', 'Pin’has', 'Calev'],
                    explain: 'Yehochoua bin Noun, son élève, qui fait entrer le peuple en Terre d’Israël.',
                    src: 'Pirké Avot 1:1',
                    review: true
                },
                {
                    id: 'f-chaine-3',
                    q: 'Quels trois conseils donnent les hommes de la Grande Assemblée ?',
                    choices: [
                        'Juger avec patience, former des élèves, faire une haie à la Torah',
                        'Prier trois fois par jour, donner la dîme, respecter le Chabbat',
                        'Aimer la paix, poursuivre la paix, aimer les créatures',
                        'Parler peu, agir beaucoup, accueillir chacun avec bienveillance'
                    ],
                    explain: 'La « haie » (seyag), ce sont les mesures de prudence des Sages, qui éloignent d’une faute. « Aimer la paix… » est un enseignement d’Hillel, et « parler peu… », un enseignement de Chamaï.',
                    src: 'Pirké Avot 1:1, 1:12 et 1:15',
                    review: true
                },
                {
                    id: 'f-chaine-4',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre les époques des Sages.',
                    steps: ['Les Tannaïm', 'Les Amoraïm', 'Les Guéonim', 'Les Richonim', 'Les A’haronim'],
                    explain: 'Les Tannaïm enseignent la Michna, les Amoraïm la Guémara ; les Guéonim dirigent les académies de Babylone après le Talmud ; les Richonim (« premiers ») vont jusqu’au Choulhan Aroukh, et les A’haronim (« derniers ») viennent après.',
                    src: 'Bibliothèque de TorahAxe (les époques)',
                    review: true
                },
                {
                    id: 'f-chaine-5',
                    q: 'Comment appelle-t-on les Sages de la Michna ?',
                    choices: ['Les Tannaïm', 'Les Amoraïm', 'Les Guéonim', 'Les Richonim'],
                    explain: 'Le mot vient de l’araméen tena, « répéter, enseigner » : on apprenait la Michna en la répétant.',
                    src: 'Bibliothèque de TorahAxe (les époques)',
                    review: true
                },
                {
                    id: 'f-chaine-6',
                    q: 'Rachi, le Rambam, le Ramban : à quelle époque appartiennent-ils ?',
                    choices: ['Aux Richonim', 'Aux Tannaïm', 'Aux Amoraïm', 'Aux A’haronim'],
                    explain: 'Les Richonim vivent à peu près de l’an 1000 à la parution du Choulhan Aroukh, au XVIe siècle.',
                    src: 'Bibliothèque de TorahAxe (les époques)',
                    review: true
                }
            ]
        },

        'f-livres': {
            title: 'Les grands livres de la halakha',
            questions: [
                {
                    id: 'f-livres-1',
                    q: 'Que signifie « Choulhan Aroukh » ?',
                    choices: ['La table dressée', 'Le livre des lois', 'Le chemin des justes', 'La lumière de la vie'],
                    explain: 'Comme une table servie, où tout est prêt : la loi y est présentée de façon claire, prête à être appliquée. Les gloses ashkénazes du Rama, qui la recouvrent, s’appellent la Mappa, « la nappe ».',
                    src: 'Rachi sur Chemot 21:1',
                    review: true
                },
                {
                    id: 'f-livres-2',
                    q: 'Qui a écrit le Choulhan Aroukh ?',
                    choices: ['Rabbi Yossef Karo', 'Le Rambam', 'Rabbi Moché Isserlès', 'Le ’Hafets ’Haïm'],
                    explain: 'Rabbi Yossef Karo, que l’on appelle Maran (« notre maître »), le publie en 1565. Il vit à Safed, en Terre d’Israël.',
                    src: 'Bibliothèque de TorahAxe',
                    review: true
                },
                {
                    id: 'f-livres-3',
                    q: 'Sur quels trois maîtres Rabbi Yossef Karo fonde-t-il en général ses décisions ?',
                    choices: ['Le Rif, le Rambam et le Roch', 'Rachi, Tossafot et le Ramban', 'Hillel, Chamaï et Rabbi Akiva', 'Le Rachba, le Ran et le Ritva'],
                    explain: 'Il retient en général l’avis de la majorité de ces trois « piliers de la décision ». Il l’explique dans l’introduction de son Beth Yossef.',
                    src: 'Introduction au Beth Yossef',
                    review: true
                },
                {
                    id: 'f-livres-4',
                    q: 'Qui a ajouté au Choulhan Aroukh les usages des communautés ashkénazes ?',
                    choices: [
                        'Le Rama, Rabbi Moché Isserlès',
                        'Le Gaon de Vilna, Rabbi Eliyahou',
                        'Rachi, Rabbi Chlomo Its’haki',
                        'Le Baal Chem Tov, Rabbi Israël'
                    ],
                    explain: 'Le Rama, rabbin de Cracovie, contemporain de Rabbi Yossef Karo. Les séfarades suivent en général Maran, les ashkénazes en général le Rama.',
                    src: 'Bibliothèque de TorahAxe',
                    review: false
                },
                {
                    id: 'f-livres-5',
                    q: 'Le Choulhan Aroukh a quatre parties. Laquelle traite de la vie de tous les jours : prière, bénédictions, Chabbat, fêtes ?',
                    choices: ['Ora’h ’Haïm', 'Yoré Dé’a', 'Even Ha’ezer', '’Hochen Michpat'],
                    explain: 'Ora’h ’Haïm, « le chemin de la vie ». Yoré Dé’a traite surtout de la cacheroute, du deuil et de la tsédaka ; Even Ha’ezer, du mariage ; ’Hochen Michpat, du droit et des affaires. Ce plan vient des Arba’a Tourim de Rabbi Ya’akov ben Acher.',
                    src: 'Arba’a Tourim ; Choulhan Aroukh',
                    review: true
                },
                {
                    id: 'f-livres-6',
                    q: 'Dans quelle partie du Choulhan Aroukh trouve-t-on les lois de la cacheroute ?',
                    choices: ['Yoré Dé’a', 'Ora’h ’Haïm', 'Even Ha’ezer', '’Hochen Michpat'],
                    explain: 'Yoré Dé’a : l’abattage rituel, le lait et la viande, mais aussi le deuil, la mézouza, la tsédaka.',
                    src: 'Choulhan Aroukh, Yoré Dé’a',
                    review: true
                },
                {
                    id: 'f-livres-7',
                    q: 'Qu’est-ce que la Michna Beroura ?',
                    choices: [
                        'Le commentaire du ’Hafets ’Haïm sur Ora’h ’Haïm',
                        'Un résumé de la Michna écrit pour les enfants',
                        'Le code de lois de Rabbi Yossef Karo, en abrégé',
                        'Un recueil de prières selon le rite séfarade'
                    ],
                    explain: 'Elle fait référence chez les ashkénazes. Rabbi Israël Méir Kagan, le ’Hafets ’Haïm, l’écrit à la fin du XIXe siècle. Il y explique chaque loi d’Ora’h ’Haïm et donne la pratique.',
                    src: 'Bibliothèque de TorahAxe',
                    review: true
                },
                {
                    id: 'f-livres-8',
                    q: 'Quel livre de halakha, rangé selon les parachiot de la semaine, est très suivi dans les communautés séfarades ?',
                    choices: ['Le Ben Ich ’Haï', 'La Michna Beroura', 'Le Kitsour Choulhan Aroukh', 'L’Arokh haChoulhan'],
                    explain: 'Rabbi Yossef ’Haïm de Bagdad (XIXe siècle) y présente, pour chaque paracha, des lois et des explications. Le Kaf Ha’haïm et le Yalkout Yossef sont d’autres références séfarades.',
                    src: 'Bibliothèque de TorahAxe',
                    review: true
                },
                {
                    id: 'f-livres-9',
                    q: 'Le Yalkout Yossef présente les décisions de…',
                    choices: ['Rav Ovadia Yossef', 'Rabbi Yossef Karo', 'Rav Moché Feinstein', 'Rabbi Yossef ’Haïm de Bagdad'],
                    explain: 'Son fils, Rav Its’hak Yossef, y rassemble les décisions de Rav Ovadia Yossef, qui suit Maran.',
                    src: 'Yalkout Yossef',
                    review: true
                }
            ]
        },

        'f-halakha': {
            title: 'Qu’est-ce qu’une halakha ?',
            questions: [
                {
                    id: 'f-halakha-1',
                    q: 'De quel mot hébreu vient « halakha » ?',
                    choices: ['Halakh, « marcher »', '’Hok, « décret »', 'Lekah, « enseignement »', 'Kahal, « assemblée »'],
                    explain: 'La halakha est le chemin dans lequel on marche. Yitro conseille à Moché : « fais-leur connaître le chemin dans lequel ils marcheront ».',
                    src: 'Chemot 18:20',
                    review: true
                },
                {
                    id: 'f-halakha-2',
                    q: 'Combien de commandements compte la Torah ?',
                    choices: ['613', '248', '365', '10'],
                    explain: '248 commandements positifs (« fais ») et 365 négatifs (« ne fais pas »).',
                    src: 'Makot 23b',
                    review: true
                },
                {
                    id: 'f-halakha-3',
                    q: 'Que signifie qu’une loi est « dé-Oraïta » ?',
                    choices: [
                        'Elle vient de la Torah elle-même',
                        'Elle a été instituée par les Sages',
                        'C’est une coutume locale',
                        'Elle ne concerne que les Cohanim'
                    ],
                    explain: 'Dé-Oraïta : « de la Torah ». Une loi « dé-Rabbanan » a été instituée par les Sages.',
                    src: 'Vocabulaire du Talmud',
                    review: true
                },
                {
                    id: 'f-halakha-4',
                    q: 'Laquelle de ces mitsvot a été instituée par les Sages (dé-Rabbanan) ?',
                    choices: ['Allumer les bougies de ’Hanouka', 'Manger de la matsa le soir du Séder', 'Mettre les téfilines', 'Lire le Chéma'],
                    explain: 'On dit pourtant « qui nous a ordonné d’allumer » : la Torah ordonne d’écouter les Sages (« tu ne t’écarteras pas de ce qu’ils te diront »).',
                    src: 'Chabbat 23a ; Devarim 17:11',
                    review: true
                },
                {
                    id: 'f-halakha-5',
                    q: 'Quand on a un doute sur une loi de la Torah, comment tranche-t-on ?',
                    choices: ['Avec rigueur', 'Avec souplesse', 'Selon ce que fait la majorité des gens', 'On fait comme on préfère'],
                    explain: 'Un doute sur une loi de la Torah se tranche avec rigueur ; un doute sur une loi des Sages, avec souplesse.',
                    src: 'Beitsa 3b',
                    review: true
                },
                {
                    id: 'f-halakha-6',
                    q: 'Qu’est-ce qu’un minhag ?',
                    choices: [
                        'Une coutume reçue par une communauté',
                        'Une loi écrite explicitement dans la Torah',
                        'Un jour de jeûne fixé par les Sages',
                        'Une prière que l’on dit le soir'
                    ],
                    explain: 'Les Sages demandent de garder l’usage de ses pères. C’est pourquoi séfarades et ashkénazes ont parfois des pratiques différentes.',
                    src: 'Beitsa 4b',
                    review: true
                },
                {
                    id: 'f-halakha-7',
                    q: 'Selon Pirké Avot, que faut-il faire pour savoir comment agir ?',
                    choices: ['Se donner un maître, un Rav', 'Faire ce que l’on pense être juste', 'Suivre la majorité', 'Chercher dans un seul livre'],
                    explain: '« Fais-toi un maître. » Ce jeu aide à étudier, mais il ne remplace pas un Rav : pour une question pratique, on lui pose la question.',
                    src: 'Pirké Avot 1:6 et 1:16',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // MONDE 1 · LE RÉVEIL (arc « Ma journée »)
        // =====================================================================================================================================
        'r-lever': {
            title: 'Se lever comme un lion',
            questions: [
                {
                    id: 'r-lever-1',
                    q: 'Comment la toute première loi du Choulhan Aroukh demande-t-elle de se lever le matin ?',
                    choices: [
                        'Avec force, comme un lion',
                        'Lentement, en prenant le temps de se réveiller',
                        'Seulement après le lever du soleil',
                        'Après avoir récité tout le Chéma au lit'
                    ],
                    explain: '« On se renforce comme un lion pour se lever le matin au service de son Créateur. » Le Choulhan Aroukh ajoute qu’idéalement, on « réveille l’aurore » : on se lève avant elle.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 1:1',
                    review: true
                },
                {
                    id: 'r-lever-2',
                    q: 'L’image du lion vient de Pirké Avot. Qui y dit : « sois fort comme le léopard, léger comme l’aigle, rapide comme le cerf et vaillant comme le lion » ?',
                    choices: ['Yehouda ben Téma', 'Hillel', 'Rabbi Akiva', 'Chamaï'],
                    explain: 'Il ajoute : « pour faire la volonté de ton Père qui est aux cieux ».',
                    src: 'Pirké Avot 5:20',
                    review: true
                },
                {
                    id: 'r-lever-3',
                    q: 'Quelle phrase dit-on dès que l’on ouvre les yeux ?',
                    choices: ['Modé ani', 'Chéma Israël', 'Acher yatsar', 'Elohaï nechama'],
                    explain: '« Je reconnais devant Toi, Roi vivant et éternel, que Tu m’as rendu mon âme avec bonté ; grande est Ta fidélité. »',
                    src: 'Michna Beroura 1:8',
                    review: true
                },
                {
                    id: 'r-lever-4',
                    q: 'Peut-on dire Modé ani avant de s’être lavé les mains ?',
                    choices: [
                        'Oui, dès le réveil',
                        'Non, jamais avant l’ablution',
                        'Seulement le Chabbat',
                        'Seulement si l’on a dormi moins de six heures'
                    ],
                    explain: 'Les mains n’ont pas encore été lavées, mais Modé ani ne contient aucun Nom divin : on peut le dire tout de suite.',
                    src: 'Michna Beroura 1:8',
                    review: true
                },
                {
                    id: 'r-lever-5',
                    q: 'Pour quoi remercie-t-on dans Modé ani ?',
                    choices: ['De nous avoir rendu notre âme', 'Pour la nourriture', 'Pour le don de la Torah', 'Pour la pluie'],
                    explain: 'Le Talmud appelle le sommeil « un soixantième de la mort ». Au réveil, on remercie D.ieu de nous avoir rendu la vie, avec confiance pour la journée.',
                    src: 'Berakhot 57b',
                    review: true
                },
                {
                    id: 'r-lever-6',
                    q: 'Que veut dire « réveiller l’aurore » ?',
                    choices: [
                        'Se lever avant l’aube',
                        'Ouvrir les volets au lever du soleil',
                        'Réveiller toute la maisonnée pour la prière',
                        'Prier à voix haute dès le réveil'
                    ],
                    explain: 'Se lever avant l’aube, pour commencer la journée par le service de D.ieu. C’est un idéal de zèle, que l’on applique selon ses forces. Le roi David disait : « je réveillerai l’aurore » (Téhilim 57:9).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 1:1 ; Téhilim 57:9',
                    review: false
                }
            ]
        },

        'r-netila': {
            title: 'L’ablution du matin',
            questions: [
                {
                    id: 'r-netila-1',
                    q: 'Pourquoi se lave-t-on les mains au réveil ?',
                    choices: [
                        'Pour se sanctifier, comme le Cohen avant son service',
                        'Seulement par hygiène, comme avant un repas',
                        'Parce que l’on va prendre le petit déjeuner',
                        'Parce que l’on a marché pieds nus sur le sol'
                    ],
                    explain: 'Chaque matin, on est comme une créature nouvelle : on se sanctifie pour servir D.ieu, comme le Cohen lavait ses mains au bassin du Temple. Les mains, qui ont pu toucher pendant la nuit des endroits couverts, doivent aussi être lavées.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:1 ; Michna Beroura 4:1',
                    review: true
                },
                {
                    id: 'r-netila-2',
                    q: 'Avec quoi se lave-t-on les mains le matin ?',
                    choices: ['Avec un récipient', 'Directement sous le robinet', 'Avec une lingette humide', 'En trempant les doigts dans un bol'],
                    explain: 'On verse l’eau avec un récipient (kéli), comme pour l’ablution avant le pain ; beaucoup le préparent près du lit le soir. Sans récipient, on se lave sous le robinet, trois fois sur chaque main, et l’on refait l’ablution avec un récipient dès que possible.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Kitsour Choulhan Aroukh 2',
                    review: false
                },
                {
                    id: 'r-netila-3',
                    q: 'Combien de fois verse-t-on l’eau sur chaque main ?',
                    choices: [
                        'Trois fois, en alternant',
                        'Une seule fois sur chaque main',
                        'Sept fois sur la main droite',
                        'Deux fois, en commençant par la gauche'
                    ],
                    explain: 'Trois fois sur chaque main, en alternant : droite, gauche, droite, gauche, droite, gauche. C’est ce qui retire l’impureté de la nuit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:2 ; Michna Beroura 4:10',
                    review: true
                },
                {
                    id: 'r-netila-4',
                    q: 'Par quelle main commence-t-on ?',
                    choices: ['Par la droite', 'Par la gauche', 'Peu importe', 'Par les deux en même temps'],
                    explain: 'On prend le récipient de la main droite, on le passe dans la main gauche, et l’on verse d’abord sur la droite.',
                    src: 'Kitsour Choulhan Aroukh 2:2 ; Michna Beroura 4:10',
                    review: true
                },
                {
                    id: 'r-netila-5',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre l’ablution du matin.',
                    steps: [
                        'Prendre le récipient de la main droite',
                        'Le passer dans la main gauche',
                        'Verser sur la main droite, puis sur la gauche',
                        'Recommencer jusqu’à trois fois sur chaque main',
                        'Lever les mains et dire la bénédiction',
                        'S’essuyer les mains'
                    ],
                    explain: 'La bénédiction se dit après l’ablution, avant de s’essuyer, les mains levées : c’est ce qu’indique le siddour séfarade, et c’est l’usage le plus répandu. Certains la disent plus tard, avec les autres bénédictions du matin.',
                    src: 'Kitsour Choulhan Aroukh 2:2 ; Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'r-netila-6',
                    q: 'Avant de s’être lavé les mains le matin, il faut éviter…',
                    choices: [
                        'De toucher ses yeux ou la nourriture',
                        'De regarder dehors par la fenêtre',
                        'De marcher pieds nus dans la chambre',
                        'D’allumer la lumière de la chambre'
                    ],
                    explain: 'Tant que l’ablution n’est pas faite, on ne touche pas les ouvertures du corps ni les aliments. Beaucoup ont aussi l’usage pieux, venu de la Kabbale, de ne pas marcher quatre coudées avant l’ablution : ce n’est pas une obligation, mais une raison de plus de garder l’eau près du lit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Michna Beroura 4',
                    review: false
                },
                {
                    id: 'r-netila-7',
                    q: 'Quelle bénédiction dit-on sur l’ablution du matin ?',
                    choices: ['« … al nétilat yadaïm »', '« … acher yatsar »', '« … hamotsi le’hem min haarets »', '« … chéhakol nihya bidvaro »'],
                    explain: '« Béni sois-Tu… qui nous as sanctifiés par Tes commandements et nous as ordonné l’ablution des mains. »',
                    src: 'Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true
                },
                {
                    id: 'r-netila-8',
                    q: 'Quelqu’un est resté éveillé toute la nuit. Que fait-il le matin ?',
                    choices: [
                        'Il se lave les mains, sans bénédiction',
                        'Il se lave les mains et dit la bénédiction',
                        'Il ne se lave pas les mains ce matin-là',
                        'Il attend midi pour se laver les mains'
                    ],
                    explain: 'Il y a un doute : l’ablution est-elle liée au sommeil, ou au nouveau jour ? On se lave donc les mains, sans la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:13 ; Siddour Edot haMizra’h',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'r-netila-9',
                    q: 'Que fait-on de l’eau de l’ablution du matin ?',
                    choices: [
                        'On la jette, sans s’en servir',
                        'On peut la boire si elle est propre',
                        'On arrose les plantes avec',
                        'On la garde pour le lendemain matin'
                    ],
                    explain: 'Cette eau a retiré l’impureté de la nuit : on ne l’utilise pour rien d’autre. Aujourd’hui, on la verse simplement dans l’évier ou le lavabo.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Kitsour Choulhan Aroukh 2',
                    review: false
                }
            ]
        },

        'r-ablutions': {
            title: 'Les autres ablutions',
            questions: [
                {
                    id: 'r-ablutions-1',
                    q: 'Après être allé aux toilettes, quelle bénédiction dit-on ?',
                    choices: ['Acher yatsar', 'Al nétilat yadaïm', 'Modé ani', 'Elohaï nechama'],
                    explain: 'Chaque fois que l’on sort des toilettes, on se lave les mains et l’on dit Acher yatsar.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 7:1',
                    review: true
                },
                {
                    id: 'r-ablutions-2',
                    q: 'Pour quoi remercie-t-on dans Acher yatsar ?',
                    choices: [
                        'Pour le bon fonctionnement du corps',
                        'Pour la nourriture qu’on va manger',
                        'Pour le don de la Torah au Sinaï',
                        'Pour le jour qui se lève'
                    ],
                    explain: 'Si une seule de ces ouvertures se bouchait, ou s’ouvrait quand elle doit rester fermée, on ne pourrait pas vivre, même une heure. La bénédiction se termine par « qui guérit toute chair et agit de façon merveilleuse ».',
                    src: 'Berakhot 60b',
                    review: true
                },
                {
                    id: 'r-ablutions-3',
                    q: 'Au cours de la journée, comment se lave-t-on les mains après les toilettes ?',
                    choices: [
                        'Le robinet suffit, une fois sur chaque main',
                        'Avec un récipient, trois fois sur chaque main',
                        'Avec un récipient et la bénédiction « al nétilat yadaïm »',
                        'On ne se lave pas les mains'
                    ],
                    explain: 'Ce n’est pas l’ablution du matin : pas besoin de récipient ni de trois versements. On s’essuie, puis on dit Acher yatsar. Beaucoup versent tout de même trois fois, par embellissement (hidour).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 et 7 ; Michna Beroura 4',
                    review: false
                },
                {
                    id: 'r-ablutions-4',
                    q: 'Avant de manger du pain, comment se lave-t-on les mains ?',
                    choices: [
                        'Avec un récipient, et « al nétilat yadaïm »',
                        'Au robinet, sans aucune bénédiction particulière',
                        'Ce n’est pas nécessaire avant le pain',
                        'Avec un récipient, et « acher yatsar »'
                    ],
                    explain: 'On verse l’eau avec un récipient sur toute la main, et l’on dit la même bénédiction que le matin. Selon Maran, une fois suffit si toute la main est couverte ; l’usage répandu est de verser deux fois sur chaque main.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 158 à 162',
                    review: false
                },
                {
                    id: 'r-ablutions-5',
                    q: 'Entre l’ablution pour le pain et la bénédiction Hamotsi, il faut éviter…',
                    choices: ['De parler', 'De s’asseoir', 'De s’essuyer les mains', 'De découper le pain'],
                    explain: 'On s’essuie les mains et on se met à table pour dire Hamotsi aussitôt, sans conversation entre les deux.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 166',
                    review: true
                },
                {
                    id: 'r-ablutions-6',
                    q: 'Quelqu’un va manger un tout petit morceau de pain, moins que le volume d’un œuf (kabeitsa). Que fait-il ?',
                    choices: [
                        'Il se lave les mains sans bénédiction',
                        'Il se lave les mains avec la bénédiction',
                        'Il ne se lave pas les mains',
                        'Il dit seulement Acher yatsar'
                    ],
                    explain: 'Pour moins qu’un kabeitsa (environ 55 g de pain selon les avis séfarades courants), on fait l’ablution sans sa bénédiction. Hamotsi se dit, lui, sur n’importe quelle quantité de pain.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 158:2',
                    review: false
                },
                {
                    id: 'r-ablutions-7',
                    q: 'Dans laquelle de ces situations se lave-t-on les mains (sans bénédiction) ?',
                    choices: ['Après s’être coupé les ongles', 'Après avoir bu un verre d’eau', 'Après avoir lu un livre', 'Après avoir allumé la lumière'],
                    explain: 'Le Choulhan Aroukh énumère les cas : en sortant des toilettes, après s’être coupé les ongles ou les cheveux, après avoir touché ses pieds ou un endroit du corps habituellement couvert, en sortant d’un cimetière…',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:18',
                    review: true
                },
                {
                    id: 'r-ablutions-8',
                    q: 'Et dans laquelle de celles-ci ?',
                    choices: ['En sortant d’un cimetière', 'Après avoir mangé un fruit', 'En rentrant à la maison', 'Après avoir prié'],
                    explain: 'On se lave les mains en sortant d’un cimetière ou d’un enterrement. Beaucoup ont l’usage de ne pas s’essuyer les mains dans ce cas.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:18',
                    review: false
                },
                {
                    id: 'r-ablutions-9',
                    q: 'Où vaut-il mieux éviter de faire l’ablution du matin ?',
                    choices: ['Dans les toilettes', 'Dans la cuisine, près de l’évier', 'Près du lit, dans la chambre', 'Sur le balcon, à l’air libre'],
                    explain: 'On évite les toilettes, et une salle de bains qui a des toilettes. Si l’on n’a pas d’autre endroit, on se lave les mains là, mais on dit la bénédiction après être sorti.',
                    src: 'Michna Beroura 4 ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        'r-birkhot': {
            title: 'Les bénédictions du matin',
            questions: [
                {
                    id: 'r-birkhot-1',
                    type: 'ordre',
                    q: 'Dans le siddour séfarade, remettez dans l’ordre les premières bénédictions du matin.',
                    steps: ['Al nétilat yadaïm', 'Acher yatsar', 'Elohaï nechama', 'Hanoten lasékhvi bina', 'Pokéa’h ivrim'],
                    explain: 'Après l’ablution et Acher yatsar viennent Elohaï nechama (« l’âme que Tu as mise en moi est pure »), puis les bénédictions sur le nouveau jour.',
                    src: 'Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'r-birkhot-2',
                    q: '« Pokéa’h ivrim » (qui ouvre les yeux des aveugles) : à quel moment du réveil correspond cette bénédiction ?',
                    choices: ['Ouvrir les yeux', 'S’habiller', 'Se lever du lit', 'Mettre ses chaussures'],
                    explain: 'Le Talmud associe chaque bénédiction du matin à un geste du réveil, pour remercier de tout ce que l’on retrouve.',
                    src: 'Berakhot 60b',
                    review: true
                },
                {
                    id: 'r-birkhot-3',
                    q: '« Malbich aroumim » (qui habille ceux qui sont nus) correspond à…',
                    choices: ['S’habiller', 'Se laver', 'Manger', 'Marcher'],
                    explain: 'On remercie D.ieu pour les vêtements que l’on met.',
                    src: 'Berakhot 60b',
                    review: true
                },
                {
                    id: 'r-birkhot-4',
                    q: '« Zokef kéfoufim » (qui redresse ceux qui sont courbés) correspond à…',
                    choices: ['Se redresser', 'Ouvrir les yeux', 'Mettre ses chaussures', 'Se laver les mains'],
                    explain: 'Après la nuit allongé, on retrouve la force de se tenir droit.',
                    src: 'Berakhot 60b',
                    review: true
                },
                {
                    id: 'r-birkhot-5',
                    q: '« Ché’assa li kol tsorkhi » (qui a pourvu à tous mes besoins) correspond à…',
                    choices: ['Mettre ses chaussures', 'Prendre son petit déjeuner', 'Partir au travail', 'Compter son argent'],
                    explain: 'Une fois chaussé, on peut aller où l’on a besoin d’aller.',
                    src: 'Berakhot 60b',
                    review: true
                },
                {
                    id: 'r-birkhot-6',
                    q: 'Selon le siddour séfarade, quels jours ne dit-on pas « ché’assa li kol tsorkhi » ?',
                    choices: ['Le 9 Av et Kippour', 'Le Chabbat et les fêtes', 'Roch ’Hodech et ’Hanouka', 'Pourim et Chouchan Pourim'],
                    explain: 'Ces jours-là, on ne porte pas de chaussures de cuir. Le siddour note que ceux qui la disent quand même ont sur quoi s’appuyer.',
                    src: 'Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'r-birkhot-7',
                    q: 'Que faut-il faire avant d’étudier la Torah le matin ?',
                    choices: [
                        'Dire les bénédictions de la Torah',
                        'Manger quelque chose de léger',
                        'Mettre les téfilines et le talith',
                        'Attendre la prière de Cha’harit'
                    ],
                    explain: 'Même lire un verset ou enseigner une loi demande d’avoir dit d’abord les bénédictions de la Torah.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 47',
                    review: true
                },
                {
                    id: 'r-birkhot-8',
                    q: 'Les bénédictions de la Torah dites le matin valent…',
                    choices: ['Pour toute la journée', 'Pour une heure', 'Jusqu’à midi', 'Pour une seule séance d’étude'],
                    explain: 'Elles couvrent toute l’étude de la journée, même si l’on s’interrompt pour travailler.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 47',
                    review: false
                },
                {
                    id: 'r-birkhot-9',
                    q: 'Les femmes disent-elles les bénédictions de la Torah ?',
                    choices: ['Oui', 'Non', 'Seulement le Chabbat', 'Seulement si elles étudient le Talmud'],
                    explain: 'Elles étudient les lois qui les concernent et disent elles aussi ces bénédictions.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 47:14',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // POURIM (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 686 à 697
        // =====================================================================================================================================
        'p-jeune': {
            title: 'Le jeûne d’Esther et Zakhor',
            questions: [
                {
                    id: 'p-jeune-1',
                    q: 'Quel jour tombe le jeûne d’Esther, d’habitude ?',
                    choices: ['Le 13 Adar', 'Le 14 Adar', 'Le 10 Tévet, en hiver', 'Le 1er Adar, à Roch ’Hodech'],
                    explain: 'Le 13 Adar, le jour où les Juifs devaient affronter leurs ennemis. Une année de deux mois d’Adar, Pourim et le jeûne tombent en Adar II.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 686:2',
                    review: true
                },
                {
                    id: 'p-jeune-2',
                    q: 'Le 13 Adar tombe un Chabbat. Quand jeûne-t-on ?',
                    choices: ['Le jeudi qui précède', 'Le vendredi', 'Le dimanche suivant', 'Le Chabbat même'],
                    explain: 'On ne jeûne pas le Chabbat, et le vendredi on prépare Chabbat : le jeûne est avancé au jeudi.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 686:2',
                    review: true
                },
                {
                    id: 'p-jeune-3',
                    q: 'En souvenir de quoi jeûne-t-on le 13 Adar ?',
                    choices: [
                        'Du jeûne des Juifs avant la bataille',
                        'De la destruction du premier Temple',
                        'De la mort de Moché le 7 Adar',
                        'Du siège de Jérusalem par Babylone'
                    ],
                    explain: 'Les Juifs jeûnaient et priaient le jour de la bataille, comme Esther avait jeûné trois jours avant d’aller voir le roi. On rappelle ainsi que D.ieu écoute ceux qui se tournent vers Lui dans la détresse.',
                    src: 'Michna Beroura 686:2 ; Esther 4:16',
                    review: true
                },
                {
                    id: 'p-jeune-4',
                    q: 'De quand à quand dure le jeûne d’Esther ?',
                    choices: ['De l’aube à la sortie des étoiles', 'Du coucher du soleil la veille à la sortie des étoiles', 'Du lever au coucher du soleil', 'De minuit à midi'],
                    explain: 'Comme les autres petits jeûnes (sauf Kippour et le 9 Av), il commence à l’aube (’alot ha-cha’har) et finit à la sortie des étoiles.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 562 et 686',
                    review: true
                },
                {
                    id: 'p-jeune-5',
                    q: 'Qui est dispensé du jeûne d’Esther ?',
                    choices: [
                        'Les femmes enceintes, et les malades',
                        'Personne, même pas les malades',
                        'Seulement les enfants de moins de 5 ans',
                        'Ceux qui travaillent ce jour-là'
                    ],
                    explain: 'Le jeûne d’Esther est plus léger que les autres jeûnes : les femmes enceintes ou qui allaitent, celles qui viennent d’accoucher, et les malades, même légèrement (fièvre, migraine…), n’ont pas à jeûner.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 686:2 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'p-jeune-6',
                    q: 'Avant Pourim, on donne de l’argent « en souvenir du demi-sicle ». Pourquoi ?',
                    choices: [
                        'On donnait un demi-sicle au Temple en Adar',
                        'C’était le prix d’une Méguila à l’époque',
                        'C’était l’amende imposée par Haman',
                        'C’est le cadeau donné à Esther par le roi'
                    ],
                    explain: 'Le demi-sicle était collecté en Adar pour les sacrifices du Temple. Les Sages disent que ce don a devancé et annulé les sicles d’argent que Haman offrait au roi pour détruire les Juifs. Beaucoup de séfarades donnent la valeur d’environ 9 g d’argent pur, d’autres trois demi-pièces de la monnaie locale, de préférence avant Min’ha du jeûne d’Esther.',
                    src: 'Chemot 30:13 ; Méguila 13b ; Rama, Ora’h ’Haïm 694:1 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'p-jeune-7',
                    q: 'Le Chabbat qui précède Pourim, on lit en plus la section « Zakhor ». Que demande-t-elle ?',
                    choices: [
                        'De se souvenir d’Amalek',
                        'De se souvenir de la sortie d’Égypte',
                        'De se souvenir du jour du Chabbat',
                        'De se souvenir de ce que Myriam a dit'
                    ],
                    explain: '« Souviens-toi de ce que t’a fait Amalek. » Haman descendait d’Agag, roi d’Amalek : on lit ce passage juste avant Pourim. L’entendre est une obligation de la Torah selon beaucoup de décisionnaires.',
                    src: 'Devarim 25:17-19 ; Choulhan Aroukh, Ora’h ’Haïm 685:7',
                    review: true
                }
            ]
        },

        'p-meguila': {
            title: 'La lecture de la Méguila',
            questions: [
                {
                    id: 'p-meguila-1',
                    q: 'Combien de fois lit-on la Méguila à Pourim ?',
                    choices: ['Deux fois : soir et jour', 'Une fois, le matin seulement', 'Une fois, le soir seulement', 'Trois fois, à chaque prière'],
                    explain: 'On l’entend le soir, puis on l’entend de nouveau le jour.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 687:1',
                    review: true
                },
                {
                    id: 'p-meguila-2',
                    q: 'Les femmes sont-elles obligées d’entendre la Méguila ?',
                    choices: ['Oui, comme les hommes', 'Non', 'Seulement la lecture du soir', 'Seulement si elles sont mariées'],
                    explain: 'Les femmes étaient concernées par le décret et ont eu part au miracle, qui est même venu par une femme, Esther.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 689:1 ; Méguila 4a',
                    review: true
                },
                {
                    id: 'p-meguila-3',
                    q: 'Quelqu’un a manqué un mot pendant la lecture. Qu’en est-il ?',
                    choices: [
                        'Il doit rattraper le mot manqué',
                        'Ce n’est pas grave : il est quitte',
                        'Il devra attendre l’année prochaine',
                        'Il dit seulement la bénédiction finale'
                    ],
                    explain: 'Il faut entendre toute la Méguila, mot après mot. Celui qui a manqué un mot le lit aussitôt lui-même, même dans un livre imprimé, et rattrape le lecteur.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 690 ; Michna Beroura 690',
                    review: true
                },
                {
                    id: 'p-meguila-4',
                    q: 'Sur quoi est écrite la Méguila que l’on lit ?',
                    choices: [
                        'Sur un rouleau de parchemin',
                        'Sur du papier imprimé, en livre',
                        'Sur des tablettes de pierre gravées',
                        'Sur n’importe quel support lisible'
                    ],
                    explain: 'Une Méguila valable est écrite à la main, à l’encre, sur parchemin. Le lecteur la déploie entièrement, « comme une lettre », car le livre d’Esther est appelé une lettre (iguéret).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 690:17 et 691:1',
                    review: true
                },
                {
                    id: 'p-meguila-5',
                    q: 'Selon l’usage séfarade, dit-on la bénédiction Chéhé’héyanou avant la lecture du jour ?',
                    choices: ['Non, seulement le soir', 'Oui, le soir et le jour', 'Seulement le jour', 'Jamais'],
                    explain: 'Le soir, on dit trois bénédictions : « al mikra Méguila », « ché’assa nissim » et « Chéhé’héyanou ». Le jour, Maran ne fait pas répéter Chéhé’héyanou ; les ashkénazes, eux, la redisent le jour.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 692:1 et le Rama',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'p-meguila-6',
                    q: 'Comment lit-on les noms des dix fils de Haman ?',
                    choices: ['D’un seul souffle', 'Lentement, un par un, en s’arrêtant', 'En chantant', 'On ne les lit pas'],
                    explain: 'Ils ont été pendus ensemble : on lit leurs noms d’une seule respiration.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 690:15 ; Méguila 16b',
                    review: true
                },
                {
                    id: 'p-meguila-7',
                    q: 'Pourquoi Jérusalem fête-t-elle Pourim le 15 Adar (Chouchan Pourim) ?',
                    choices: [
                        'Elle était entourée d’une muraille',
                        'Parce que la Méguila y a été écrite',
                        'Parce que le roi David y a fêté Pourim',
                        'Pour ne pas fêter en même temps que la diaspora'
                    ],
                    explain: 'À Chouchan, la capitale, les Juifs se sont battus aussi le 14 et se sont reposés le 15. Pour honorer la Terre d’Israël, les Sages ont lié la date aux villes fortifiées depuis l’époque de Yehochoua : Jérusalem en est une.',
                    src: 'Esther 9:18 ; Choulhan Aroukh, Ora’h ’Haïm 688:1 ; Méguila 2b',
                    review: true
                }
            ]
        },

        'p-festin': {
            title: 'La joie et le festin',
            questions: [
                {
                    id: 'p-festin-1',
                    q: 'Quelles sont les quatre mitsvot de Pourim ?',
                    choices: [
                        'Méguila, festin, colis, dons aux pauvres',
                        'Méguila, jeûne, bougies et Hallel complet',
                        'Festin, déguisements, Hallel et soucca',
                        'Méguila, bougies, matsa et chofar'
                    ],
                    explain: 'Le livre d’Esther demande d’en faire des « jours de festin et de joie, d’envoi de portions l’un à l’autre et de dons aux pauvres » ; s’y ajoute la lecture de la Méguila. On ne dit pas le Hallel à Pourim : la lecture de la Méguila en tient lieu.',
                    src: 'Esther 9:22 ; Méguila 14a ; Choulhan Aroukh, Ora’h ’Haïm 687 à 695',
                    review: true
                },
                {
                    id: 'p-festin-2',
                    q: 'Quand prend-on le festin de Pourim (la séouda) ?',
                    choices: ['Le jour de Pourim', 'Le soir de Pourim', 'La veille au soir, après le jeûne', 'Le lendemain'],
                    explain: 'Le festin se fait de jour. Un repas pris le soir de Pourim est une joie, mais il ne remplit pas l’obligation. Beaucoup le commencent après Min’ha, en veillant à en faire l’essentiel avant le coucher du soleil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 695:1-2',
                    review: true
                },
                {
                    id: 'p-festin-3',
                    q: 'Que demande le Talmud à propos du vin à Pourim, et comment l’applique-t-on ?',
                    choices: [
                        'Boire un peu plus que d’habitude, avec mesure',
                        'S’enivrer jusqu’à ne plus tenir debout, c’est obligatoire',
                        'Ne pas boire de vin du tout ce jour-là',
                        'Boire seulement de l’eau pendant le festin'
                    ],
                    explain: 'Le Talmud parle de boire « jusqu’à ne plus distinguer entre maudit soit Haman et béni soit Mordekhaï ». Les décisionnaires l’appliquent avec mesure : boire un peu plus que d’habitude, ou boire puis dormir. Celui qui risque de mal se conduire, de ne pas prier ou de se mettre en danger ne boit pas plus que d’habitude. Et l’on ne prend jamais le volant.',
                    src: 'Méguila 7b ; Choulhan Aroukh, Ora’h ’Haïm 695:2 et le Rama',
                    review: false
                },
                {
                    id: 'p-festin-4',
                    q: 'On a oublié « Al hanissim » dans la Amida de Pourim. Que fait-on ?',
                    choices: ['On ne recommence pas la Amida', 'On recommence toute la Amida', 'On recommence depuis le début de la prière', 'On le dit après Alénou'],
                    explain: 'Al hanissim rappelle le miracle ; celui qui l’a oublié et a terminé la bénédiction ne revient pas en arrière. Même chose dans le Birkat haMazon.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 693:2 et 695:3',
                    review: true
                },
                {
                    id: 'p-festin-5',
                    q: 'Peut-on travailler le jour de Pourim ?',
                    choices: [
                        'On évite de travailler',
                        'Non, comme le Chabbat',
                        'Oui, sans aucune réserve ni retenue',
                        'Seulement le matin, avant la Méguila'
                    ],
                    explain: 'Pourim n’est pas un Yom Tov. Mais les Sages disent que celui qui travaille à Pourim n’en voit pas de bénédiction : on se consacre à la fête. Un travail pour la fête elle-même, ou pour éviter une perte, reste permis.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 696:1',
                    review: true
                },
                {
                    id: 'p-festin-6',
                    q: 'Une année de deux mois d’Adar, que fait-on le 14 Adar I (Pourim Katan) ?',
                    choices: [
                        'Pas de Méguila, mais pas de Ta’hanoun',
                        'On fait tout comme à Pourim, Méguila comprise',
                        'On jeûne comme le 13 Adar',
                        'Rien ne change par rapport aux autres jours'
                    ],
                    explain: 'Pourim se fête en Adar II, le mois le plus proche de Nissan, mois de la délivrance. Le 14 Adar I garde un peu de la fête : pas de Ta’hanoun, et il est bien de faire un repas un peu plus riche.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 697:1 ; Méguila 6b',
                    review: true
                }
            ]
        },

        'p-dons': {
            title: 'Les colis et les dons aux pauvres',
            questions: [
                {
                    id: 'p-dons-1',
                    q: 'Que faut-il envoyer au minimum pour les « michloa’h manot » ?',
                    choices: [
                        'Deux mets à une personne',
                        'Un mets à deux personnes différentes',
                        'Une somme d’argent à un ami',
                        'Un cadeau à chacun de ses voisins'
                    ],
                    explain: '« Envoyer des portions l’un à l’autre » : deux portions (au pluriel) à une personne (« l’un à l’autre ») suffisent. Il est beau d’en envoyer davantage.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 695:4 ; Méguila 7a',
                    review: true
                },
                {
                    id: 'p-dons-2',
                    q: 'Que met-on dans les michloa’h manot ?',
                    choices: [
                        'De la nourriture prête à manger',
                        'Des vêtements neufs pour la fête',
                        'De l’argent pour acheter le festin',
                        'Des livres de Torah'
                    ],
                    explain: 'Ce sont des « portions » : des mets que le destinataire peut servir à son festin. Des vêtements ou de l’argent ne conviennent pas pour cette mitsva.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 695:4 ; Michna Beroura 695',
                    review: true
                },
                {
                    id: 'p-dons-3',
                    q: 'Combien de pauvres faut-il aider au minimum (« matanot laévionim ») ?',
                    choices: ['Deux pauvres, un don à chacun', 'Un seul pauvre', 'Dix pauvres', 'Autant que de membres de la famille'],
                    explain: '« Des dons aux pauvres » : au moins un don à chacun de deux pauvres, de quoi leur permettre de faire la fête.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 694:1',
                    review: true
                },
                {
                    id: 'p-dons-4',
                    q: 'À Pourim, faut-il vérifier que celui qui tend la main est vraiment pauvre ?',
                    choices: [
                        'Non : on donne à tous',
                        'Oui, il faut toujours vérifier',
                        'Seulement si on le connaît déjà',
                        'On ne donne qu’aux institutions reconnues'
                    ],
                    explain: 'Ce jour-là, on ne fait pas d’enquête : on donne à tous ceux qui demandent.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 694:3',
                    review: true
                },
                {
                    id: 'p-dons-5',
                    q: 'S’il faut choisir, à quoi vaut-il mieux consacrer son argent à Pourim ?',
                    choices: ['Aux dons aux pauvres', 'Au festin', 'Aux michloa’h manot', 'Aux déguisements'],
                    explain: 'Le Rambam enseigne qu’il n’est pas de plus grande joie que de réjouir le cœur des pauvres, des orphelins, des veuves et des convertis : mieux vaut donner davantage aux pauvres que d’enrichir son festin ou ses colis.',
                    src: 'Rambam, lois de la Méguila 2:17',
                    review: true
                },
                {
                    id: 'p-dons-6',
                    q: 'Quand donne-t-on les michloa’h manot et les dons aux pauvres ?',
                    choices: ['Le jour de Pourim', 'Le soir de Pourim', 'Pendant le jeûne d’Esther', 'N’importe quand dans le mois d’Adar'],
                    explain: 'Ces mitsvot se font le jour de Pourim, comme le festin. Donner de l’argent aux pauvres avant Pourim est bien, à condition qu’il leur parvienne le jour même.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 694 et 695',
                    review: true
                },
                {
                    id: 'p-dons-7',
                    q: 'Les femmes ont-elles aussi l’obligation des michloa’h manot et des dons aux pauvres ?',
                    choices: ['Oui', 'Non', 'Seulement les dons aux pauvres', 'Seulement si leur mari ne le fait pas'],
                    explain: 'Elles ont eu part au miracle : elles ont les mêmes obligations. Une femme mariée peut s’acquitter avec son mari, mais il est bien qu’elle envoie elle-même ses colis.',
                    src: 'Rama, Ora’h ’Haïm 695:4 ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LA MÉGUILA D’ESTHER (rattachée à Pourim)
        // =====================================================================================================================================
        'e-histoire': {
            title: 'L’histoire d’Esther',
            questions: [
                {
                    id: 'e-histoire-1',
                    q: 'Quel roi règne au début de la Méguila ?',
                    choices: ['A’hachvéroch (Assuérus)', 'Nabuchodonosor (Nevoukhadnetsar)', 'Cyrus (Korech)', 'Darius (Daryavech)'],
                    explain: 'A’hachvéroch règne sur cent vingt-sept provinces, « de l’Inde à l’Éthiopie », depuis sa capitale, Chouchan.',
                    src: 'Esther 1:1-2',
                    review: true
                },
                {
                    id: 'e-histoire-2',
                    q: 'Pourquoi la reine Vachti est-elle répudiée ?',
                    choices: [
                        'Elle refuse de venir au festin',
                        'Elle a comploté contre la vie du roi',
                        'Elle a refusé de se convertir',
                        'Elle a quitté le palais sans permission'
                    ],
                    explain: 'Le roi la fait appeler au septième jour du festin ; elle refuse de venir. Ses conseillers lui recommandent de choisir une autre reine.',
                    src: 'Esther 1:10-19',
                    review: true
                },
                {
                    id: 'e-histoire-3',
                    q: 'Quel est le nom hébreu d’Esther ?',
                    choices: ['Hadassa', 'Myriam', 'Tamar', 'Noémi'],
                    explain: 'Hadassa, « le myrte ». Orpheline, elle est élevée par son cousin Mordekhaï.',
                    src: 'Esther 2:7',
                    review: true
                },
                {
                    id: 'e-histoire-4',
                    q: 'De quelle tribu est Mordekhaï ?',
                    choices: ['Binyamin', 'Yehouda', 'Lévi', 'Efraïm'],
                    explain: '« Un homme juif, Mordekhaï, fils de Yaïr, fils de Chim’i, fils de Kich, de la tribu de Binyamin. »',
                    src: 'Esther 2:5',
                    review: true
                },
                {
                    id: 'e-histoire-5',
                    q: 'Quel complot Mordekhaï déjoue-t-il ?',
                    choices: [
                        'Celui de Bigtan et Térech',
                        'Celui de Haman contre la reine Esther',
                        'Celui de Vachti contre le roi',
                        'Celui des Perses contre les Mèdes'
                    ],
                    explain: 'Mordekhaï l’apprend, Esther prévient le roi au nom de Mordekhaï, et l’affaire est inscrite dans les chroniques du roi.',
                    src: 'Esther 2:21-23',
                    review: true
                },
                {
                    id: 'e-histoire-6',
                    type: 'ordre',
                    q: 'Remettez l’histoire dans l’ordre.',
                    steps: [
                        'Vachti est répudiée',
                        'Esther devient reine',
                        'Mordekhaï déjoue le complot contre le roi',
                        'Haman obtient un décret contre les Juifs',
                        'Esther invite le roi et Haman à un festin',
                        'Haman est pendu'
                    ],
                    explain: 'Chaque étape prépare la suivante, et la délivrance est en place avant même que le danger apparaisse.',
                    src: 'Esther 1 à 7',
                    review: true
                }
            ]
        },

        'e-sens': {
            title: 'Le sens de Pourim',
            questions: [
                {
                    id: 'e-sens-1',
                    q: 'Pourquoi Mordekhaï refuse-t-il de se prosterner devant Haman ?',
                    choices: [
                        'Il ne se prosterne que devant D.ieu',
                        'Parce qu’il ne le connaît pas encore',
                        'Parce que le roi l’a interdit aux Juifs',
                        'Parce qu’il est malade ce jour-là'
                    ],
                    explain: 'Aux serviteurs du roi qui lui demandent pourquoi, Mordekhaï répond qu’il est juif. Furieux, Haman décide de s’en prendre à tout le peuple.',
                    src: 'Esther 3:2-6',
                    review: true
                },
                {
                    id: 'e-sens-2',
                    q: 'D’où vient le nom « Pourim » ?',
                    choices: ['Du sort tiré par Haman', 'Du mot français « pur »', 'Du nom d’une ville perse de l’époque', 'Du nom de la mère d’Esther'],
                    explain: 'Haman tire au sort le jour où il frappera les Juifs : le sort tombe sur le 13 Adar. La fête garde le nom de ce sort (« pour », au pluriel « pourim »).',
                    src: 'Esther 3:7 et 9:24-26',
                    review: true
                },
                {
                    id: 'e-sens-3',
                    q: 'De quel peuple Haman descend-il ?',
                    choices: ['D’Amalek, par Agag', 'De Moav, par Balak', 'D’Égypte, par Pharaon', 'De Babylone, par Nimrod'],
                    explain: 'Haman est appelé « l’Agaguite » : il descend d’Agag, roi d’Amalek. D’où la lecture de Zakhor juste avant Pourim.',
                    src: 'Esther 3:1 ; Chemouel I 15',
                    review: true
                },
                {
                    id: 'e-sens-4',
                    q: 'Que dit Esther avant d’aller voir le roi sans y être appelée ?',
                    choices: [
                        '« Si je dois périr, je périrai »',
                        '« Le roi m’aime, je n’ai rien à craindre »',
                        '« Mordekhaï ira à ma place »',
                        '« Attendons que le roi m’appelle »'
                    ],
                    explain: 'Entrer chez le roi sans être appelé était passible de mort. Esther demande à tous les Juifs de Chouchan de jeûner pour elle, puis elle y va.',
                    src: 'Esther 4:16',
                    review: true
                },
                {
                    id: 'e-sens-5',
                    q: 'Que fait le roi, la nuit où il ne trouve pas le sommeil ?',
                    choices: [
                        'Il se fait lire les chroniques',
                        'Il se promène seul dans le jardin',
                        'Il convoque Haman en pleine nuit',
                        'Il écrit une lettre à Esther'
                    ],
                    explain: 'Il y découvre que Mordekhaï lui a sauvé la vie sans être récompensé ; au matin, Haman doit lui-même honorer Mordekhaï.',
                    src: 'Esther 6:1-11',
                    review: true
                },
                {
                    id: 'e-sens-6',
                    q: 'Quel nom n’apparaît jamais dans la Méguila ?',
                    choices: ['Le Nom de D.ieu', 'Le nom de Haman', 'Le nom de Mordekhaï', 'Le nom de Chouchan'],
                    explain: 'D.ieu agit de façon cachée, à travers des événements qui semblent naturels. Le Talmud rapproche le nom d’Esther du verset « je cacherai (astir) Ma face ».',
                    src: '’Houlin 139b ; Devarim 31:18',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ’HANOUKA (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 670 à 684 ; le 10 Tévet : 549 et 550
        // =====================================================================================================================================
        'h-miracle': {
            title: 'Le miracle et la fête',
            questions: [
                {
                    id: 'h-miracle-1',
                    q: 'Quand commence ’Hanouka, et combien de jours dure la fête ?',
                    choices: ['Le 25 Kislev, huit jours', 'Le 25 Kislev, sept jours', 'Le 15 Kislev, huit jours', 'Le 1er Tévet, huit jours'],
                    explain: 'Huit jours à partir du 25 Kislev : on allume le premier soir à la veille du 25, et la fête se termine le 2 ou le 3 Tévet selon la longueur de Kislev.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 670:1 ; Chabbat 21b',
                    review: true
                },
                {
                    id: 'h-miracle-2',
                    q: 'Selon le Talmud, quel miracle explique les huit jours ?',
                    choices: [
                        'Une fiole d’huile pure a brûlé huit jours',
                        'Le soleil s’est arrêté pendant huit jours',
                        'L’armée grecque a fui pendant huit jours',
                        'La manne est tombée huit jours de suite'
                    ],
                    explain: 'En entrant dans le Temple, les Hasmonéens ne trouvèrent qu’une fiole d’huile encore scellée du sceau du Cohen Gadol, de quoi allumer la ménora un jour. Elle brûla huit jours, le temps de préparer de l’huile pure.',
                    src: 'Chabbat 21b',
                    review: true
                },
                {
                    id: 'h-miracle-3',
                    q: 'Que voulait le pouvoir grec contre lequel les Hasmonéens se sont levés ?',
                    choices: [
                        'Faire oublier la Torah au peuple',
                        'Seulement lever un lourd impôt sur la Judée',
                        'Construire un nouveau Temple à Athènes',
                        'Faire sortir les Juifs de la Terre d’Israël'
                    ],
                    explain: 'Al hanissim le dit : « pour leur faire oublier Ta Torah et les détourner des lois de Ta volonté ». Le danger visait l’âme plus que le corps : d’où une fête de louange et de lumière, plutôt que de festin.',
                    src: 'Al hanissim ; Rambam, lois de ’Hanouka 3:1',
                    review: true
                },
                {
                    id: 'h-miracle-4',
                    q: 'Que dit-on chaque matin de ’Hanouka, après la Amida ?',
                    choices: ['Le Hallel complet', 'Le demi-Hallel', 'Les Seli’hot', 'Rien de particulier'],
                    explain: 'Les huit jours, on dit le Hallel complet, pour louer D.ieu du miracle. On ne dit pas Ta’hanoun.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 683:1',
                    review: true
                },
                {
                    id: 'h-miracle-5',
                    q: 'On a oublié « Al hanissim » dans la Amida de ’Hanouka et terminé la bénédiction. Que fait-on ?',
                    choices: ['On ne recommence pas', 'On recommence toute la Amida', 'On le dit à la fin de la prière, avec bénédiction', 'On jeûne le lendemain'],
                    explain: 'Comme à Pourim : Al hanissim est un ajout de louange ; celui qui l’a oublié ne revient pas en arrière, ni dans la Amida ni dans le Birkat haMazon.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 682:1',
                    review: true
                },
                {
                    id: 'h-miracle-6',
                    q: 'Le travail est-il interdit pendant ’Hanouka ?',
                    choices: [
                        'Non, mais les femmes s’en abstiennent un moment',
                        'Oui, comme le Chabbat, pendant les huit jours',
                        'Oui, le premier et le dernier jour',
                        'Seulement le travail agricole'
                    ],
                    explain: '’Hanouka n’est pas un Yom Tov. Les femmes ont pris l’usage de s’abstenir de travaux pendant la demi-heure où les lumières brûlent, car le miracle est venu aussi par une femme.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 670:1 ; Michna Beroura 670',
                    review: true
                },
                {
                    id: 'h-miracle-7',
                    q: 'Pourquoi a-t-on l’usage de manger des beignets ou des mets frits à ’Hanouka ?',
                    choices: ['En souvenir du miracle de l’huile', 'Parce que le blé est récolté en Kislev', 'Pour remplacer le jeûne', 'C’est une loi de la Torah'],
                    explain: 'C’est une coutume, pas une obligation : on rappelle le miracle par des mets cuits dans l’huile (beignets, sfenj…).',
                    src: 'Usage cité par les décisionnaires (Rama, Ora’h ’Haïm 670:2 ; Michna Beroura 670)',
                    review: true
                }
            ]
        },

        'h-allumage': {
            title: 'Où et quand allumer',
            questions: [
                {
                    id: 'h-allumage-1',
                    q: 'Combien de lumières allume-t-on, selon l’usage de tout Israël aujourd’hui ?',
                    choices: [
                        'Une de plus chaque soir',
                        'Huit chaque soir',
                        'Huit le premier soir, une de moins ensuite',
                        'Une seule chaque soir, pendant huit jours'
                    ],
                    explain: 'Le strict minimum est une lumière par maison chaque soir. L’usage, de la façon la plus belle (méhadrin min ha-méhadrin), est d’ajouter une lumière chaque soir : le miracle grandit de jour en jour.',
                    src: 'Chabbat 21b ; Choulhan Aroukh, Ora’h ’Haïm 671:2',
                    review: true
                },
                {
                    id: 'h-allumage-2',
                    q: 'Selon l’usage séfarade, qui allume dans une famille ?',
                    choices: [
                        'Le chef de famille, pour toute la maison',
                        'Chaque membre de la famille, sa propre ’hanoukia',
                        'Seulement les enfants',
                        'Chacun à tour de rôle, un soir sur deux'
                    ],
                    explain: 'Selon Maran, une ’hanoukia par maison : le chef de famille allume pour tous, et l’on ajoute une lumière chaque soir. Les ashkénazes, suivant le Rama, ont l’usage que chacun allume la sienne.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 671:2 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'h-allumage-3',
                    q: 'À quel moment allume-t-on, selon l’usage séfarade ?',
                    choices: [
                        'Juste après la sortie des étoiles',
                        'Une heure avant le coucher du soleil',
                        'Juste avant d’aller dormir, quelle que soit l’heure',
                        'Au lever du soleil, le lendemain'
                    ],
                    explain: 'Maran fixe l’allumage « à la fin du coucher du soleil », c’est-à-dire à la sortie des étoiles, comme la plupart des A’haronim (Ben Ich ’Haï, Kaf Ha’haïm). Le Yalkout Yossef retient la sortie des étoiles des Guéonim : en Terre d’Israël, environ 15 minutes après le coucher du soleil ; ailleurs, on l’adapte selon la durée des heures du jour (l’écran Zmanim la donne). On n’allume pas avant le coucher du soleil. Celui qui a manqué l’heure peut encore allumer avec la bénédiction tant que des gens de la maison sont réveillés.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 672:1-2 ; Yalkout Yossef 672:1 ; Ben Ich ’Haï, Vayéchev 7 ; Kaf Ha’haïm 672:2',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'h-allumage-4',
                    q: 'Combien de temps les lumières doivent-elles pouvoir brûler ?',
                    choices: [
                        'Une demi-heure après la nuit',
                        'Cinq minutes, le temps de la bénédiction',
                        'Toute la nuit, jusqu’à l’aube',
                        'Jusqu’à minuit exactement'
                    ],
                    explain: 'On met assez d’huile, ou des bougies assez longues, pour une demi-heure au moins après la sortie des étoiles : le temps où les passants voient la lumière.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 672:2 ; Michna Beroura 672',
                    review: true
                },
                {
                    id: 'h-allumage-5',
                    q: 'Où place-t-on la ’hanoukia, idéalement ?',
                    choices: [
                        'À l’entrée, à gauche de la porte',
                        'Dans la chambre à coucher, près du lit',
                        'Au-dessus de la porte, le plus haut possible',
                        'Dans un placard fermé, à l’abri du vent'
                    ],
                    explain: 'Le but est de faire connaître le miracle (pirsoumé nissa) : à l’entrée, côté gauche, pour être « entouré de mitsvot », la mézouza à droite et ’Hanouka à gauche. En appartement, on privilégie une fenêtre visible depuis la rue ; sinon, la porte de l’appartement.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 671:5-7 ; Chabbat 21b-22a',
                    review: false
                },
                {
                    id: 'h-allumage-6',
                    q: 'Peut-on lire ou travailler à la lumière des bougies de ’Hanouka ?',
                    choices: [
                        'Non : on les regarde seulement',
                        'Oui, c’est même recommandé pour étudier',
                        'Seulement pour lire la Torah',
                        'Oui, après la première heure'
                    ],
                    explain: '« Ces lumières sont saintes, nous n’avons pas le droit de nous en servir, seulement de les regarder. » Le chamach, placé à part, éclaire si l’on a besoin de lumière.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 673:1 ; texte de Hanérot halalou',
                    review: true
                },
                {
                    id: 'h-allumage-7',
                    q: 'Quel combustible est le meilleur pour la ’hanoukia ?',
                    choices: ['L’huile d’olive', 'La paraffine', 'L’électricité', 'Le gaz'],
                    explain: 'Toutes les huiles et les mèches conviennent, mais l’huile d’olive est la meilleure : elle rappelle le miracle et donne une flamme claire. Sur une ampoule électrique, on ne dit pas la bénédiction ; en cas de nécessité (un malade à l’hôpital, par exemple), on peut l’allumer sans bénédiction, pour rappeler le miracle.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 673:1 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'h-allumage-8',
                    q: 'Vendredi soir de ’Hanouka : que fait-on ?',
                    choices: [
                        'On allume ’Hanouka d’abord, avant Chabbat',
                        'On n’allume pas ’Hanouka ce soir-là',
                        'On allume ’Hanouka après la sortie de Chabbat seulement',
                        'On allume les bougies de Chabbat d’abord'
                    ],
                    explain: 'Une fois Chabbat accueilli, on ne peut plus allumer. On allume donc ’Hanouka juste avant les bougies de Chabbat, avec plus d’huile ou de plus grandes bougies, pour qu’elles brûlent jusqu’à une demi-heure après la sortie des étoiles.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 679:1 ; Michna Beroura 679',
                    review: true
                },
                {
                    id: 'h-allumage-9',
                    q: 'Les femmes ont-elles l’obligation des lumières de ’Hanouka ?',
                    choices: ['Oui, car elles aussi ont été sauvées par ce miracle', 'Non', 'Seulement si elles vivent seules, et sans bénédiction', 'Seulement le dernier soir'],
                    explain: 'Elles ont part au miracle, et le miracle est venu aussi par une femme. Une femme mariée est acquittée par l’allumage de son mari ; une femme qui vit seule allume elle-même, avec les bénédictions.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 675:3 ; Chabbat 23a',
                    review: true
                }
            ]
        },

        'h-berakhot': {
            title: 'Les bénédictions',
            questions: [
                {
                    id: 'h-berakhot-1',
                    q: 'Combien de bénédictions dit-on le premier soir ?',
                    choices: ['Trois', 'Deux', 'Une', 'Quatre'],
                    explain: '« Léhadlik ner ’Hanouka », « ché’assa nissim » et « Chéhé’héyanou ». Les autres soirs, seulement les deux premières.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 676:1 ; Siddour Edot haMizra’h',
                    review: true
                },
                {
                    id: 'h-berakhot-2',
                    q: 'Comment se termine la première bénédiction, dans le siddour séfarade ?',
                    choices: ['« … léhadlik ner ’Hanouka »', '« … léhadlik ner chel ’Hanouka »', '« … léhadlik ner chel Chabbat »', '« … al nétilat yadaïm »'],
                    explain: 'Les séfarades disent « léhadlik ner ’Hanouka » ; beaucoup d’ashkénazes disent « ner chel ’Hanouka ».',
                    src: 'Siddour Edot haMizra’h (allumage de ’Hanouka)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'h-berakhot-3',
                    q: 'Que remercie-t-on dans « ché’assa nissim » ?',
                    choices: [
                        'D.ieu, pour les miracles faits à nos pères',
                        'D.ieu, qui nous a fait vivre jusqu’à ce moment',
                        'D.ieu, qui crée les lumières du feu',
                        'D.ieu, qui a donné la Torah au Sinaï'
                    ],
                    explain: 'La deuxième bénédiction rappelle le miracle ; c’est « Chéhé’héyanou » qui remercie d’être arrivé jusqu’à ce moment, et « boré méoré haèch » se dit à la Havdala.',
                    src: 'Siddour Edot haMizra’h ; Choulhan Aroukh, Ora’h ’Haïm 676:1',
                    review: true
                },
                {
                    id: 'h-berakhot-4',
                    type: 'ordre',
                    q: 'Le premier soir, selon le siddour séfarade : remettez dans l’ordre.',
                    steps: ['Dire « léhadlik ner ’Hanouka »', 'Dire « ché’assa nissim »', 'Dire « Chéhé’héyanou »', 'Allumer la lumière', 'Dire « Hanérot halalou »'],
                    explain: 'Les bénédictions se disent avant d’allumer. Le siddour séfarade place « Hanérot halalou » après avoir allumé la première lumière ; les soirs suivants, on la dit en allumant les autres.',
                    src: 'Siddour Edot haMizra’h ; Choulhan Aroukh, Ora’h ’Haïm 676:4',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'h-berakhot-5',
                    q: 'Quelqu’un n’a pas allumé le premier soir. Le deuxième soir, dit-il Chéhé’héyanou ?',
                    choices: ['Oui : il la dit le premier soir où il allume', 'Non : il l’a perdue', 'Seulement s’il allume deux lumières', 'Il la dit le dernier soir'],
                    explain: 'Chéhé’héyanou se dit la première fois que l’on allume pendant la fête, quel que soit le soir.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 676:1',
                    review: true
                },
                {
                    id: 'h-berakhot-6',
                    q: 'Pourquoi allume-t-on aussi à la synagogue ?',
                    choices: [
                        'Pour faire connaître le miracle en public',
                        'Parce que ceux qui y allument sont quittes à la maison',
                        'Pour éclairer la lecture de la Torah',
                        'Parce que c’est le seul endroit où l’on dit le Hallel'
                    ],
                    explain: 'On allume à la synagogue, avec les bénédictions, entre Min’ha et Arvit, pour publier le miracle. Celui qui y a allumé doit quand même allumer chez lui.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 671:7',
                    review: true
                },
                {
                    id: 'h-berakhot-7',
                    q: 'Comment place-t-on et allume-t-on les lumières ?',
                    choices: [
                        'On les place de droite à gauche et l’on commence par la plus récente, à gauche',
                        'On les place de gauche à droite et l’on commence par la plus ancienne',
                        'On allume toujours de droite à gauche',
                        'L’ordre n’a aucune importance'
                    ],
                    explain: 'Le premier soir, la lumière est à l’extrême droite ; chaque soir on en ajoute une à sa gauche, et l’on allume de gauche à droite en commençant par celle du jour, qui rappelle que le miracle a grandi. Maran et le Rama s’accordent sur ce point.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 676:5 et le Rama',
                    review: false
                }
            ]
        },

        'h-tevet': {
            title: 'Le 10 Tévet',
            questions: [
                {
                    id: 'h-tevet-1',
                    q: 'Quel événement rappelle le jeûne du 10 Tévet ?',
                    choices: [
                        'Le début du siège de Jérusalem',
                        'La destruction du premier Temple par Babylone',
                        'Le décret de Haman contre les Juifs',
                        'La mort de Moché dans le désert'
                    ],
                    explain: 'Le 10 Tévet, le roi de Babylone commença le siège de Jérusalem : le début de la chute, qui mena à la destruction du Temple.',
                    src: 'Melakhim II 25:1 ; Yé’hezkel 24:1-2',
                    review: true
                },
                {
                    id: 'h-tevet-2',
                    q: 'De quand à quand jeûne-t-on le 10 Tévet ?',
                    choices: ['De l’aube à la sortie des étoiles', 'Du coucher du soleil la veille à la sortie des étoiles', 'Du lever au coucher du soleil', 'De minuit à midi'],
                    explain: 'C’est un des petits jeûnes : il commence à l’aube et finit à la sortie des étoiles.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 550:2',
                    review: true
                },
                {
                    id: 'h-tevet-3',
                    q: 'Le 10 Tévet tombe un vendredi. Que fait-on ?',
                    choices: [
                        'On jeûne le vendredi, jusqu’à la nuit',
                        'On avance le jeûne au jeudi, comme d’habitude',
                        'On le repousse au dimanche suivant',
                        'On ne jeûne pas cette année-là'
                    ],
                    explain: 'Les autres petits jeûnes sont déplacés s’ils tombent un Chabbat ; le 10 Tévet, lui, n’est ni avancé ni repoussé. S’il tombe un vendredi, on jeûne jusqu’à la sortie des étoiles et l’on rompt le jeûne avec le Kiddouch du vendredi soir. Il ne tombe jamais un Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 550:3 ; Michna Beroura 550:3',
                    review: false
                },
                {
                    id: 'h-tevet-4',
                    q: 'Qui est dispensé du jeûne du 10 Tévet ?',
                    choices: [
                        'Les femmes enceintes ou qui allaitent',
                        'Personne, pas même les malades',
                        'Les hommes de plus de 60 ans',
                        'Ceux qui travaillent ce jour-là'
                    ],
                    explain: 'La dispense est particulièrement claire pour la femme qui allaite. La femme enceinte est aussi dispensée selon l’usage séfarade, surtout en cas de malaise ; le malade l’est si le jeûne risque de lui nuire. En cas de doute, on demande à un rabbin. Ceux qui ne jeûnent pas mangent avec discrétion.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 550:1 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'h-tevet-5',
                    q: 'Qu’ajoute-t-on dans la prière d’un jour de jeûne public ?',
                    choices: ['« Anénou »', 'Le Hallel complet', 'Al hanissim', 'Ya’alé véyavo'],
                    explain: '« Réponds-nous (anénou) au jour de notre jeûne » s’ajoute à la Amida. À Min’ha, on lit à la Torah le passage où Moché implore D.ieu après la faute du veau d’or.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 565 et 566',
                    review: true
                },
                {
                    id: 'h-tevet-6',
                    q: 'En Israël, quel souvenir le grand rabbinat a-t-il fixé au 10 Tévet ?',
                    choices: [
                        'Le Kaddich général pour la Shoah',
                        'La fête de l’indépendance de l’État',
                        'La fin de la guerre des Six Jours',
                        'La naissance de Rachi à Troyes'
                    ],
                    explain: 'Depuis 1949, c’est le « Yom haKaddich haKelali » : on dit le Kaddich et l’on étudie pour ceux dont on ignore le jour de la mort.',
                    src: 'Grand rabbinat d’Israël (1949)',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LES HASMONÉENS (rattachée à ’Hanouka)
        // =====================================================================================================================================
        'hs-revolte': {
            title: 'La révolte',
            questions: [
                {
                    id: 'hs-revolte-1',
                    q: 'Quel roi grec a persécuté les Juifs à l’époque de ’Hanouka ?',
                    choices: ['Antiochos IV', 'Alexandre le Grand', 'Ptolémée Ier', 'Cyrus'],
                    explain: 'Antiochos IV, roi séleucide de Syrie, profane le Temple et interdit la pratique juive vers 167 avant l’ère commune.',
                    src: 'Maccabées I, 1 ; Méguilat Antiochos',
                    review: true
                },
                {
                    id: 'hs-revolte-2',
                    q: 'Quels commandements les décrets grecs ont-ils interdits ?',
                    choices: ['Le Chabbat, la circoncision et Roch ’Hodech', 'La tsédaka et la prière', 'Les sacrifices seulement', 'Aucun : ils voulaient seulement un impôt'],
                    explain: 'Ils visaient ce qui rythme et distingue la vie juive : le Chabbat, la brit mila et la sanctification du mois, et ils interdisaient l’étude de la Torah.',
                    src: 'Méguilat Antiochos ; Rambam, lois de ’Hanouka 3:1',
                    review: true
                },
                {
                    id: 'hs-revolte-3',
                    q: 'Qui a déclenché la révolte ?',
                    choices: [
                        'Matityahou, le Cohen, et ses fils',
                        'Le roi David et ses vaillants guerriers',
                        'Ezra le scribe et les exilés de Babylone',
                        'Rabbi Akiva et ses élèves'
                    ],
                    explain: 'Al hanissim le nomme : « Matityahou, fils de Yo’hanan, Cohen Gadol, l’Hasmonéen, et ses fils ».',
                    src: 'Al hanissim ; Maccabées I, 2',
                    review: true
                },
                {
                    id: 'hs-revolte-4',
                    q: 'Dans quelle ville la révolte a-t-elle commencé ?',
                    choices: ['Modiïn', 'Jérusalem', 'Tibériade', 'Hébron'],
                    explain: 'À Modiïn, Matityahou refuse d’offrir un sacrifice idolâtre et appelle : « Qui est pour D.ieu, à moi ! »',
                    src: 'Maccabées I, 2',
                    review: true
                },
                {
                    id: 'hs-revolte-5',
                    q: 'Quel fils de Matityahou a pris la tête des combattants ?',
                    choices: ['Yehouda, le Maccabi', 'Chimon, appelé Thassi', 'Yo’hanan, appelé Gaddi', 'Eléazar, appelé Avaran'],
                    explain: 'Yehouda haMaccabi mène la guerre après la mort de son père. On explique « Maccabi » par « marteau », ou par les initiales de « Mi kamokha baélim Hachem » (« qui est comme Toi parmi les puissants, ô D.ieu »).',
                    src: 'Maccabées I, 3',
                    review: true
                },
                {
                    id: 'hs-revolte-6',
                    type: 'ordre',
                    q: 'Remettez l’histoire de ’Hanouka dans l’ordre.',
                    steps: [
                        'Antiochos interdit la pratique juive',
                        'Matityahou se soulève à Modiïn',
                        'Yehouda haMaccabi remporte ses victoires',
                        'Le Temple est purifié',
                        'La fiole d’huile brûle huit jours'
                    ],
                    explain: 'La victoire militaire permet de reprendre et purifier le Temple, le 25 Kislev ; c’est en rallumant la ménora que se produit le miracle de l’huile.',
                    src: 'Maccabées I, 1 à 4 ; Chabbat 21b',
                    review: true
                }
            ]
        },

        'hs-sens': {
            title: 'Le sens de ’Hanouka',
            questions: [
                {
                    id: 'hs-sens-1',
                    q: 'Que signifie le mot « ’Hanouka » ?',
                    choices: ['Inauguration', 'Lumière', 'Victoire', 'Huile'],
                    explain: 'L’inauguration, ou nouvelle dédicace, du Temple et de son autel. On lit aussi ’Hanou-Kah : « ils se sont reposés le 25 » (kaf-hé vaut 25).',
                    src: 'Tour, Ora’h ’Haïm 670 ; Maccabées I, 4',
                    review: true
                },
                {
                    id: 'hs-sens-2',
                    q: 'Comment Al hanissim décrit-il la victoire ?',
                    choices: [
                        'Les forts livrés aux faibles, les nombreux aux peu nombreux',
                        'Une victoire facile, sans combat',
                        'Une victoire obtenue grâce à une alliance avec Rome',
                        'Une victoire due au nombre des combattants'
                    ],
                    explain: '« Tu as livré les forts aux mains des faibles, les nombreux aux mains des peu nombreux, les impurs aux mains des purs… » : la victoire elle-même était un miracle.',
                    src: 'Al hanissim',
                    review: true
                },
                {
                    id: 'hs-sens-3',
                    q: 'Combien de fils avait Matityahou ?',
                    choices: ['Cinq', 'Trois', 'Sept', 'Douze'],
                    explain: 'Yo’hanan, Chimon, Yehouda, Eléazar et Yonathan.',
                    src: 'Maccabées I, 2:2-5',
                    review: true
                },
                {
                    id: 'hs-sens-4',
                    q: 'Selon le Rambam, que retrouva Israël après la victoire des Hasmonéens ?',
                    choices: ['Sa royauté perdue', 'L’arche d’alliance', 'Les dix tribus perdues', 'Le don de prophétie'],
                    explain: 'Les Hasmonéens rétablissent un royaume juif, jusqu’à la destruction du second Temple, plus de deux siècles plus tard.',
                    src: 'Rambam, lois de ’Hanouka 3:1',
                    review: true
                },
                {
                    id: 'hs-sens-5',
                    q: 'Quelle héroïne est associée à ’Hanouka, et à l’usage de manger des laitages ?',
                    choices: ['Yehoudit', 'Esther', 'Devora', 'Ruth'],
                    explain: 'La tradition raconte que Yehoudit fit manger du fromage au chef ennemi, puis le tua quand il s’endormit. D’où l’usage de certains de manger des laitages à ’Hanouka.',
                    src: 'Rama, Ora’h ’Haïm 670:2 ; Kol Bo',
                    review: true
                },
                {
                    id: 'hs-sens-6',
                    q: 'Pourquoi a-t-on cherché une fiole d’huile encore scellée ?',
                    choices: [
                        'Les Grecs avaient rendu les autres impures',
                        'Il n’y avait plus d’oliviers en Judée après la guerre',
                        'Les autres fioles avaient été volées par les soldats',
                        'L’huile scellée était plus parfumée'
                    ],
                    explain: 'En entrant dans le Temple, les Grecs avaient rendu impures les huiles : seule une fiole scellée par le Cohen Gadol était sûre.',
                    src: 'Chabbat 21b',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // PESSAH (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 429 à 494
        // =====================================================================================================================================
        'ps-hamets': {
            title: 'Le ’hamets',
            questions: [
                {
                    id: 'ps-hamets-1',
                    q: 'Qu’est-ce que le ’hamets ?',
                    choices: [
                        'Une des cinq céréales, mêlée d’eau, qui a levé',
                        'Toute nourriture qui contient du sucre',
                        'Le pain seulement, pas les gâteaux',
                        'Tout aliment acheté dans un magasin non cacher'
                    ],
                    explain: 'Blé, orge, épeautre, seigle ou avoine : une pâte de ces céréales et d’eau, laissée sans être travaillée environ 18 minutes, fermente et devient ’hamets.',
                    src: 'Pessa’him 35a ; Choulhan Aroukh, Ora’h ’Haïm 453 et 459:2',
                    review: true
                },
                {
                    id: 'ps-hamets-2',
                    q: 'Quels sont les deux interdits de la Torah sur le ’hamets pendant Pessah ?',
                    choices: [
                        'En manger et en posséder',
                        'En manger et en parler',
                        'En toucher et en acheter pour d’autres',
                        'En sentir l’odeur et en voir dans la rue'
                    ],
                    explain: '« Il ne sera pas mangé de ’hamets » et « il ne sera vu chez toi ni ’hamets ni levain » (bal yéraé ou bal yimatsé). D’où la recherche, la destruction et la vente du ’hamets.',
                    src: 'Chemot 12:19-20 et 13:3-7',
                    review: true
                },
                {
                    id: 'ps-hamets-3',
                    q: 'Jusqu’à quand peut-on manger du ’hamets la veille de Pessah ?',
                    choices: [
                        'Jusqu’à la fin de la 4e heure du jour',
                        'Jusqu’au coucher du soleil la veille',
                        'Jusqu’à midi pile, quelle que soit la saison',
                        'Jusqu’au début du Séder'
                    ],
                    explain: 'Les heures se comptent en douzièmes de la journée (heures proportionnelles) : on cesse de manger du ’hamets à la fin de la quatrième, et on le brûle avant la fin de la cinquième. Les horaires du jour sont dans l’écran Zmanim.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 443:1',
                    review: true
                },
                {
                    id: 'ps-hamets-4',
                    q: 'Selon l’usage de la plupart des séfarades, peut-on manger des kitniyot (riz, légumineuses) à Pessah ?',
                    choices: [
                        'Oui, après les avoir bien vérifiés',
                        'Non, jamais',
                        'Seulement le dernier jour',
                        'Seulement s’ils ont été cuits avant Pessah'
                    ],
                    explain: 'Les kitniyot ne sont pas du ’hamets, et le Choulhan Aroukh ne les interdit pas ; s’en abstenir est un usage ashkénaze, rapporté par le Rama. La majorité des séfarades les mangent, après avoir bien vérifié le riz et les légumineuses pour en retirer tout grain de céréale (une vérification suffit, inutile de la refaire à chaque utilisation). Certaines familles ou communautés séfarades, dont certaines d’origine marocaine, s’abstiennent du riz, et parfois des kitniyot sèches : on suit alors l’usage de sa famille.',
                    src: 'Rama, Ora’h ’Haïm 453:1 ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'ps-hamets-5',
                    q: 'Du ’hamets qu’un Juif a gardé chez lui pendant Pessah, sans le vendre : peut-on en profiter après la fête ?',
                    choices: [
                        'Non : il reste interdit pour toujours',
                        'Oui, dès la sortie de la fête',
                        'Oui, après une semaine',
                        'Seulement pour le donner à un animal'
                    ],
                    explain: 'Les Sages ont interdit le « ’hamets sur lequel Pessah est passé », pour que personne ne soit tenté de garder son ’hamets. D’où l’attention, après la fête, à n’acheter que dans des magasins qui ont vendu leur ’hamets.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 448:3',
                    review: true
                },
                {
                    id: 'ps-hamets-6',
                    q: 'Comment rend-on cachères pour Pessah des casseroles en métal utilisées toute l’année ?',
                    choices: [
                        'Par la hag’ala, dans l’eau bouillante',
                        'En les lavant soigneusement au savon',
                        'En les laissant 24 heures au soleil',
                        'Il n’existe aucun moyen'
                    ],
                    explain: 'Un ustensile rend ce qu’il a absorbé de la même façon qu’il l’a absorbé : ce qui a servi dans l’eau bouillante se cachérise à l’eau bouillante (hag’ala), ce qui a servi directement sur le feu, comme une grille, au feu (liboun).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 451',
                    review: true
                },
                {
                    id: 'ps-hamets-7',
                    q: 'Selon Maran, que faut-il faire à la vaisselle en verre utilisée avec du ’hamets ?',
                    choices: [
                        'La laver soigneusement : le verre n’absorbe pas',
                        'La jeter',
                        'La plonger dans l’eau bouillante trois fois',
                        'La passer au feu'
                    ],
                    explain: 'Pour Maran, le verre lisse n’absorbe rien : un bon lavage suffit. Les ashkénazes, suivant le Rama, ne cachérisent pas le verre pour Pessah et en gardent un à part.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 451:26 et le Rama',
                    review: true,
                    rite: 'sefarade'
                }
            ]
        },

        'ps-veille': {
            title: 'La recherche, la vente et la veille',
            questions: [
                {
                    id: 'ps-veille-1',
                    q: 'Quand fait-on la recherche du ’hamets (bedikat ’hamets) ?',
                    choices: [
                        'Le soir du 14 Nissan',
                        'Le matin du 14 Nissan, avant de brûler',
                        'Le premier soir de Pessah, avant le Séder',
                        'Un mois avant Pessah'
                    ],
                    explain: 'Au début de la nuit du 14 Nissan, quand on est chez soi et que la lumière d’une bougie permet de bien chercher dans les coins.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 431:1 et 433:1',
                    review: true
                },
                {
                    id: 'ps-veille-2',
                    q: 'Quelle bénédiction dit-on avant la recherche ?',
                    choices: ['« … al bi’our ’hamets »', '« … al bedikat ’hamets »', '« … Chéhé’héyanou »', 'Aucune'],
                    explain: 'On dit « sur la destruction du ’hamets » : la recherche en est la première étape, et la bénédiction couvre aussi ce qu’on brûlera le lendemain.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 432:1',
                    review: true
                },
                {
                    id: 'ps-veille-3',
                    q: 'Après la recherche, que dit-on ?',
                    choices: [
                        '« Kol ’hamira », l’annulation du ’hamets',
                        'Le Hallel complet, comme au soir du Séder',
                        'Les dix commandements',
                        'Rien jusqu’au lendemain matin'
                    ],
                    explain: 'On déclare que tout ’hamets qu’on n’aurait pas trouvé est sans valeur, « comme la poussière de la terre ». Il faut comprendre ce que l’on dit : on peut le dire en français. Le matin, après avoir brûlé le ’hamets, on fait une seconde annulation.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 434:2',
                    review: true
                },
                {
                    id: 'ps-veille-4',
                    q: 'Cette année, la veille de Pessah tombe un Chabbat. Quand fait-on la recherche ?',
                    choices: ['Le jeudi soir', 'Le vendredi soir', 'Le Chabbat soir', 'On ne la fait pas'],
                    explain: 'On ne peut pas chercher à la bougie le vendredi soir, déjà Chabbat : on avance la recherche au jeudi soir.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 444:1',
                    review: true
                },
                {
                    id: 'ps-veille-5',
                    q: 'Que fait-on du ’hamets qu’on ne peut pas détruire, comme une réserve d’alcool ou de pâtes ?',
                    choices: [
                        'On le vend à un non-Juif',
                        'On le cache au fond d’un placard fermé à clé',
                        'On le prête à un voisin juif pour la fête',
                        'On le mange le premier soir'
                    ],
                    explain: 'La vente du ’hamets est une vraie vente : le ’hamets n’appartient plus au Juif pendant la fête. On le range dans un endroit fermé, et le rav le rachète après Pessah.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 448:3',
                    review: true
                },
                {
                    id: 'ps-veille-6',
                    q: 'Qui a l’usage de jeûner la veille de Pessah ?',
                    choices: ['Les premiers-nés', 'Tout le monde', 'Les Cohanim, avant le sacrifice', 'Les enfants avant leur bar-mitsva'],
                    explain: 'Les premiers-nés d’Israël ont été épargnés lors de la dixième plaie. L’usage est d’assister le matin à la fin de l’étude d’un traité (siyoum) : le repas de fête qui suit dispense du jeûne.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 470:1',
                    review: true
                },
                {
                    id: 'ps-veille-7',
                    q: 'Peut-on manger de la matsa le jour de la veille de Pessah ?',
                    choices: ['Non, on la garde pour le Séder', 'Oui', 'Seulement de la matsa faite à la main', 'Seulement le matin, avant 10 heures'],
                    explain: 'Les Sages comparent celui qui mange de la matsa la veille de Pessah à un fiancé qui ne peut attendre le mariage.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 471:2 ; Talmud de Jérusalem, Pessa’him 10:1',
                    review: true
                }
            ]
        },

        'ps-seder': {
            title: 'Le Séder',
            questions: [
                {
                    id: 'ps-seder-1',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre le début du Séder.',
                    steps: ['Kadech', 'Our’hats', 'Karpas', 'Ya’hats', 'Maguid', 'Ra’htsa'],
                    explain: 'Le Kiddouch, l’ablution sans bénédiction, le légume trempé, la matsa du milieu partagée en deux, le récit de la sortie d’Égypte, puis l’ablution avec bénédiction avant de manger la matsa.',
                    src: 'Haggada de Pessah (les quinze étapes du Séder)',
                    review: true
                },
                {
                    id: 'ps-seder-2',
                    type: 'ordre',
                    q: 'Et la suite du Séder ?',
                    steps: ['Maror', 'Korekh', 'Choul’han orekh', 'Tsafoun', 'Barekh', 'Hallel'],
                    explain: 'Les herbes amères, le sandwich de Hillel, le repas, l’afikoman, le Birkat haMazon, puis le Hallel et Nirtsa.',
                    src: 'Haggada de Pessah (les quinze étapes du Séder)',
                    review: true
                },
                {
                    id: 'ps-seder-3',
                    q: 'Combien de coupes de vin boit-on au Séder ?',
                    choices: ['Quatre', 'Deux', 'Trois', 'Sept'],
                    explain: 'Elles rappellent les quatre expressions de la délivrance : « Je vous ferai sortir, Je vous sauverai, Je vous délivrerai, Je vous prendrai ». Les femmes aussi boivent les quatre coupes.',
                    src: 'Chemot 6:6-7 ; Choulhan Aroukh, Ora’h ’Haïm 472:8 et 472:14',
                    review: true
                },
                {
                    id: 'ps-seder-4',
                    q: 'Comment boit-on les coupes et mange-t-on la matsa ?',
                    choices: [
                        'Accoudé sur le côté gauche',
                        'Debout, la ceinture serrée, prêt à partir',
                        'Accoudé sur le côté droit',
                        'Assis bien droit, comme à la synagogue'
                    ],
                    explain: 'L’accoudement (hessev) est la posture des hommes libres. Sur la gauche, pour que la main droite reste libre et pour ne pas risquer de s’étouffer.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 472:3',
                    review: true
                },
                {
                    id: 'ps-seder-5',
                    q: 'Quel légume est préférable pour le maror ?',
                    choices: ['La laitue', 'La carotte', 'La pomme de terre', 'Le céleri'],
                    explain: 'La laitue (’hassa) vient en premier : douce au début, amère ensuite, comme l’esclavage en Égypte. On la vérifie avec soin pour qu’il n’y reste aucun insecte.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 473:5 ; Pessa’him 39a',
                    review: true
                },
                {
                    id: 'ps-seder-6',
                    q: 'Selon Rabban Gamliel, quelles trois choses faut-il absolument expliquer au Séder ?',
                    choices: ['Pessah, la matsa et le maror', 'Les quatre coupes, le karpas et le Hallel', 'Les dix plaies, la mer et le Sinaï', 'Moché, Aharon et Myriam'],
                    explain: '« Celui qui n’a pas dit ces trois choses n’a pas rempli son obligation » : le sacrifice de Pessah, la matsa et le maror, et pourquoi on les mange.',
                    src: 'Michna Pessa’him 10:5 ; Haggada de Pessah',
                    review: true
                },
                {
                    id: 'ps-seder-7',
                    q: 'Avant quand faut-il manger l’afikoman ?',
                    choices: ['Avant ’hatsot', 'Avant l’aube', 'Avant le Kiddouch du soir', 'À n’importe quelle heure'],
                    explain: 'L’afikoman rappelle le sacrifice de Pessah, qui se mangeait jusqu’au milieu de la nuit. L’heure de ’hatsot est dans l’écran Zmanim.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 477:1',
                    review: true
                },
                {
                    id: 'ps-seder-8',
                    q: 'Que fait Hillel au moment de « Korekh » ?',
                    choices: [
                        'Il mange la matsa et le maror ensemble',
                        'Il boit une cinquième coupe de vin',
                        'Il cache l’afikoman pour les enfants',
                        'Il pose les quatre questions'
                    ],
                    explain: '« Avec des matsot et des herbes amères ils le mangeront » : Hillel réunissait le tout. On le fait en souvenir, en disant « zékher lamikdach kéHillel ».',
                    src: 'Bamidbar 9:11 ; Pessa’him 115a ; Choulhan Aroukh, Ora’h ’Haïm 475:1',
                    review: true
                }
            ]
        },

        'ps-moed': {
            title: '’Hol hamo’èd et la fin de la fête',
            questions: [
                {
                    id: 'ps-moed-1',
                    q: 'Selon l’usage séfarade, met-on les téfilines à ’Hol hamo’èd ?',
                    choices: ['Non', 'Oui', 'Oui, sans bénédiction', 'Seulement le premier jour de ’Hol hamo’èd'],
                    explain: 'Les jours de ’Hol hamo’èd sont eux-mêmes un « signe », comme les téfilines : les séfarades ne les mettent pas, selon le Zohar et Maran.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 31:2',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ps-moed-2',
                    q: 'Quel Hallel dit-on à ’Hol hamo’èd Pessah et le dernier jour ?',
                    choices: [
                        'Le demi-Hallel, sans bénédiction',
                        'Le Hallel complet avec bénédiction',
                        'Aucun Hallel, à cause des Égyptiens',
                        'Le Hallel complet sans bénédiction'
                    ],
                    explain: 'Le Talmud l’explique par les sacrifices de Pessah, les mêmes chaque jour, à la différence de Souccot ; un midrach ajoute : « Mes créatures se noient dans la mer, et vous chanteriez ? ». On dit donc un Hallel partiel, et selon Maran on ne dit pas de bénédiction sur un Hallel partiel.',
                    src: 'Arakhin 10b ; Choulhan Aroukh, Ora’h ’Haïm 490:4 et 422:2 ; Beth Yossef 490',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ps-moed-3',
                    q: 'Quel travail est permis à ’Hol hamo’èd ?',
                    choices: [
                        'Ce dont la fête a besoin',
                        'Tout travail, sans aucune restriction',
                        'Aucun travail, exactement comme le Chabbat',
                        'Seulement le travail de bureau'
                    ],
                    explain: 'Ce qui sert à la fête, ce qui évite une perte, ou un besoin pressant. ’Hol hamo’èd n’est ni un jour ordinaire ni un Yom Tov : les travaux sont limités à ce que la fête demande. Pour un cas précis, on demande à un rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 530',
                    review: true
                },
                {
                    id: 'ps-moed-4',
                    q: 'À partir de quand commence-t-on à compter l’Omer ?',
                    choices: ['Le deuxième soir de Pessah', 'Le premier soir de Pessah', 'À la fin de Pessah', 'À Roch ’Hodech Iyar'],
                    explain: 'Le soir du 16 Nissan, « au lendemain du jour de fête » : on compte quarante-neuf jours jusqu’à Chavouot.',
                    src: 'Vayikra 23:15 ; Choulhan Aroukh, Ora’h ’Haïm 489:1',
                    review: true
                },
                {
                    id: 'ps-moed-5',
                    q: 'Quel changement fait-on dans la Amida à partir du premier jour de Pessah ?',
                    choices: [
                        'On dit « morid hatal »',
                        'On commence à demander la pluie',
                        'On ajoute Al hanissim dans la Amida',
                        'On retire Ya’alé véyavo de la Amida'
                    ],
                    explain: 'L’hiver se termine en Terre d’Israël : à partir de Moussaf du premier jour de Pessah (ni la veille au soir, ni le matin), les séfarades disent « morid hatal », « qui fait descendre la rosée », dans la deuxième bénédiction de la Amida. Ya’alé véyavo, lui, se dit pendant toute la fête, et Al hanissim ne s’ajoute pas à Pessah.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 114:1-3 ; Magen Avraham 114:3 ; Ta’anit 2a-b',
                    review: false
                },
                {
                    id: 'ps-moed-6',
                    q: 'Quelle lecture de la Torah fait-on le septième jour de Pessah ?',
                    choices: [
                        'Le passage de la mer Rouge',
                        'Les dix commandements au Sinaï',
                        'La création du monde en six jours',
                        'Le livre de Ruth et la moisson'
                    ],
                    explain: 'La traversée de la mer a eu lieu le septième jour après la sortie d’Égypte : on lit la Chirat haYam.',
                    src: 'Chemot 13:17 à 15:26 ; Meguila 31a',
                    review: true
                },
                {
                    id: 'ps-moed-7',
                    q: 'Quelle bénédiction dit-on, une fois par an au mois de Nissan, en voyant des arbres fruitiers en fleurs ?',
                    choices: ['Birkat haIlanot', 'Chéhé’héyanou, sur les fruits nouveaux', 'Boré péri ha’èts', 'Ha’tov véhamétiv'],
                    explain: '« … qui n’a rien laissé manquer à Son monde, et y a créé de belles créatures et de beaux arbres pour en faire jouir les hommes. »',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 226:1 ; Berakhot 43b',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LA SORTIE D’ÉGYPTE (rattachée à Pessah)
        // =====================================================================================================================================
        'eg-plaies': {
            title: 'De l’esclavage aux plaies',
            questions: [
                {
                    id: 'eg-plaies-1',
                    q: 'Qui a élevé Moché, sauvé des eaux du Nil ?',
                    choices: ['La fille de Pharaon', 'Myriam', 'Yokhévèd seule, en cachette', 'Yitro'],
                    explain: 'La fille de Pharaon le trouve dans une corbeille sur le fleuve ; Myriam propose une nourrice, qui n’est autre que Yokhévèd, sa mère. La tradition appelle la fille de Pharaon Bitya.',
                    src: 'Chemot 2:5-10 ; Méguila 13a',
                    review: true
                },
                {
                    id: 'eg-plaies-2',
                    q: 'Où D.ieu se révèle-t-il à Moché pour l’envoyer en Égypte ?',
                    choices: ['Dans un buisson qui brûle sans se consumer', 'Au sommet du mont Sinaï, dans le tonnerre', 'Dans un rêve, au palais de Pharaon', 'Au bord de la mer Rouge'],
                    explain: 'Au mont ’Horev, Moché fait paître le troupeau de Yitro et voit le buisson ardent : « Ôte tes chaussures, car le lieu où tu te tiens est une terre sainte. »',
                    src: 'Chemot 3:1-10',
                    review: true
                },
                {
                    id: 'eg-plaies-3',
                    q: 'Qui accompagne Moché pour parler à Pharaon ?',
                    choices: ['Son frère Aharon', 'Yehochoua', 'Calev', 'Son beau-père Yitro'],
                    explain: 'Moché se dit « lourd de bouche » : Aharon, son aîné, sera son porte-parole.',
                    src: 'Chemot 4:10-16',
                    review: true
                },
                {
                    id: 'eg-plaies-4',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre les six premières plaies.',
                    steps: ['Le sang', 'Les grenouilles', 'La vermine', 'Les bêtes sauvages', 'La peste du bétail', 'Les ulcères'],
                    explain: 'Dam, Tsefardéa, Kinim, ’Arov, Dèver, Che’hin. Rabbi Yehouda les résumait par des initiales : DeTsa’KH, ’ADa’CH, BeA’HaV.',
                    src: 'Chemot 7 à 9 ; Haggada de Pessah',
                    review: true
                },
                {
                    id: 'eg-plaies-5',
                    type: 'ordre',
                    q: 'Et les quatre dernières ?',
                    steps: ['La grêle', 'Les sauterelles', 'Les ténèbres', 'La mort des premiers-nés'],
                    explain: 'Barad, Arbé, ’Hochekh, Makat bekhorot.',
                    src: 'Chemot 9 à 12',
                    review: true
                },
                {
                    id: 'eg-plaies-6',
                    q: 'Pourquoi les Hébreux mettent-ils du sang sur les montants de leurs portes ?',
                    choices: [
                        'Pour que leurs maisons soient épargnées',
                        'Pour effrayer les Égyptiens qui passaient',
                        'Pour marquer les maisons des Lévites',
                        'Pour fêter la fin des plaies'
                    ],
                    explain: 'Le sang de l’agneau pascal, sur les montants et le linteau : « Je verrai le sang, et Je passerai par-dessus vous (pessa’hti) ». D’où le nom de Pessah.',
                    src: 'Chemot 12:7 et 12:13',
                    review: true
                }
            ]
        },

        'eg-sortie': {
            title: 'La sortie et la mer',
            questions: [
                {
                    id: 'eg-sortie-1',
                    q: 'Pourquoi mange-t-on de la matsa à Pessah, selon la Torah ?',
                    choices: [
                        'La pâte n’a pas eu le temps de lever',
                        'Parce que le blé manquait en Égypte',
                        'Parce que Pharaon interdisait le pain levé aux esclaves',
                        'Pour rappeler la manne du désert'
                    ],
                    explain: '« Ils cuisirent la pâte qu’ils avaient sortie d’Égypte en galettes azymes, car elle n’avait pas levé : ils avaient été chassés d’Égypte. »',
                    src: 'Chemot 12:39',
                    review: true
                },
                {
                    id: 'eg-sortie-2',
                    q: 'Combien d’hommes adultes sortent d’Égypte, selon la Torah ?',
                    choices: ['Environ six cent mille', 'Soixante-dix', 'Douze mille', 'Un million et demi'],
                    explain: '« Environ six cent mille hommes à pied, sans compter les enfants. » Soixante-dix personnes étaient descendues en Égypte avec Ya’akov.',
                    src: 'Chemot 12:37 ; Béréchit 46:27',
                    review: true
                },
                {
                    id: 'eg-sortie-3',
                    q: 'Quel mois la Torah appelle-t-elle « le premier des mois » ?',
                    choices: ['Nissan', 'Tichri, le mois de Roch Hachana', 'Elloul', 'Adar, le mois de Pourim'],
                    explain: '« Ce mois-ci sera pour vous le premier des mois » : les mois se comptent à partir de Nissan, même si l’année change à Roch Hachana, en Tichri.',
                    src: 'Chemot 12:2',
                    review: true
                },
                {
                    id: 'eg-sortie-4',
                    q: 'Selon le Midrach, qui entre le premier dans la mer, avant qu’elle ne s’ouvre ?',
                    choices: ['Na’hchon, fils d’Aminadav', 'Moché, le bâton levé', 'Aharon, le Cohen Gadol', 'Yehochoua, le disciple de Moché'],
                    explain: 'Le Talmud raconte que Na’hchon s’avança dans l’eau jusqu’au cou, avec confiance ; la mer s’ouvrit alors.',
                    src: 'Sota 37a',
                    review: true
                },
                {
                    id: 'eg-sortie-5',
                    q: 'Qui entraîne les femmes à chanter avec des tambourins après la traversée ?',
                    choices: ['Myriam', 'Tsipora', 'Yokhévèd, la mère de Moché', 'Elichéva, la femme d’Aharon'],
                    explain: '« Myriam la prophétesse, sœur d’Aharon, prit le tambourin, et toutes les femmes sortirent derrière elle. »',
                    src: 'Chemot 15:20-21',
                    review: true
                },
                {
                    id: 'eg-sortie-6',
                    q: 'Quels sont les quatre fils de la Haggada ?',
                    choices: [
                        'Le sage, le méchant, le simple, celui qui ne sait pas',
                        'L’aîné, le cadet, le benjamin et l’orphelin de la famille',
                        'Le Cohen, le Lévi, l’Israël et le converti',
                        'Le riche, le pauvre, le savant et l’ignorant'
                    ],
                    explain: 'Le sage, le méchant, le simple, et celui qui ne sait pas poser de question. La Torah parle quatre fois de raconter la sortie d’Égypte à son fils : la Haggada y voit quatre enfants, et une réponse adaptée à chacun.',
                    src: 'Haggada de Pessah ; Mekhilta, Bo 18',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // L’OMER ET CHAVOUOT (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 489 à 494
        // =====================================================================================================================================
        'o-compte': {
            title: 'Compter l’Omer',
            questions: [
                {
                    id: 'o-compte-1',
                    q: 'Combien de jours compte-t-on, de Pessah à Chavouot ?',
                    choices: ['Quarante-neuf', 'Cinquante', 'Quarante', 'Trente-trois'],
                    explain: '« Vous compterez sept semaines complètes… jusqu’au lendemain de la septième semaine : cinquante jours. » On compte quarante-neuf jours ; le cinquantième, c’est Chavouot.',
                    src: 'Vayikra 23:15-16 ; Choulhan Aroukh, Ora’h ’Haïm 489:1',
                    review: true
                },
                {
                    id: 'o-compte-2',
                    q: 'D’où vient le nom « Omer » ?',
                    choices: [
                        'D’une mesure d’orge offerte au Temple',
                        'Du nom d’un Sage de la Michna',
                        'D’un mot araméen qui veut dire « semaine »',
                        'Du nom de la montagne où campait le peuple'
                    ],
                    explain: 'L’omer est une mesure : au deuxième jour de Pessah, on offrait au Temple un omer de la nouvelle récolte d’orge. On compte les jours à partir de cette offrande.',
                    src: 'Vayikra 23:10-15 ; Mena’hot 65b-66a',
                    review: true
                },
                {
                    id: 'o-compte-3',
                    q: 'Comment compte-t-on ?',
                    choices: [
                        'Debout, le soir, avec la bénédiction',
                        'Assis, le matin, sans bénédiction',
                        'Seulement les semaines, chaque Chabbat',
                        'En silence, sans rien dire à voix haute'
                    ],
                    explain: 'On compte la nuit, à partir de la sortie des étoiles, debout. On dit les jours et les semaines : « Aujourd’hui, dix jours, qui font une semaine et trois jours, du Omer. »',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 489:1',
                    review: true
                },
                {
                    id: 'o-compte-4',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre le compte de l’Omer, selon le siddour séfarade.',
                    steps: ['La bénédiction « al séfirat ha’omer »', 'Le compte du jour', '« Hara’haman, qu’Il rétablisse le service du Temple »', 'Le psaume « Lamnatséa’h »', '« Ana békoa’h »'],
                    explain: 'Après le compte, on prie pour le retour du Temple, où l’offrande de l’omer avait lieu, puis on dit le psaume 67 : sept versets et, sans le titre, 49 mots, comme les sept semaines et les 49 jours. Enfin, Ana békoa’h.',
                    src: 'Siddour Edot haMizra’h (Séfirat ha’Omer)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'o-compte-5',
                    q: 'On a oublié de compter le soir, et l’on s’en souvient le lendemain dans la journée. Que fait-on ?',
                    choices: [
                        'On compte le jour, sans bénédiction',
                        'On ne peut plus compter du tout cette année',
                        'On compte deux jours d’un coup le soir suivant',
                        'On compte avec bénédiction, comme si de rien n’était'
                    ],
                    explain: 'Compté le jour même, le compte n’est pas interrompu : on continue avec la bénédiction. Celui qui a laissé passer un jour entier, nuit et jour, continue de compter, mais sans bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 489:7-8',
                    review: true
                },
                {
                    id: 'o-compte-6',
                    q: 'Le soir, avant d’avoir compté, quelqu’un vous demande « on est à combien ? ». Que répondre ?',
                    choices: [
                        '« Hier, c’était tel jour »',
                        'Le chiffre de ce soir',
                        'Rien : il est interdit de répondre',
                        'Le chiffre de demain'
                    ],
                    explain: 'En disant le chiffre de ce soir, on accomplirait déjà la mitsva, sans bénédiction. On répond donc avec le chiffre d’hier, puis on compte avec la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 489:4',
                    review: true
                },
                {
                    id: 'o-compte-7',
                    q: 'Selon l’usage séfarade, les femmes comptent-elles l’Omer avec la bénédiction ?',
                    choices: [
                        'Non : elles en sont dispensées',
                        'Oui, avec bénédiction, comme les hommes',
                        'Seulement le premier soir, avec bénédiction',
                        'Seulement à partir de Lag baOmer'
                    ],
                    explain: 'C’est une mitsva positive liée au temps, dont les femmes sont dispensées. Celle qui le souhaite peut compter : selon l’usage séfarade, elle le fait sans bénédiction.',
                    src: 'Kaf Ha’haïm 489 ; Choulhan Aroukh, Ora’h ’Haïm 489:8 ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                }
            ]
        },

        'o-deuil': {
            title: 'Le deuil de l’Omer et Lag baOmer',
            questions: [
                {
                    id: 'o-deuil-1',
                    q: 'Pourquoi observe-t-on des usages de deuil pendant l’Omer ?',
                    choices: [
                        'En souvenir des élèves de Rabbi Akiva',
                        'En souvenir de la destruction du second Temple',
                        'Parce que les Hébreux ont erré dans le désert',
                        'Parce que c’est la saison des récoltes'
                    ],
                    explain: 'Le Talmud raconte qu’ils moururent entre Pessah et Chavouot, parce qu’ils ne se traitaient pas les uns les autres avec respect. On en tire une leçon d’amour du prochain pour cette période.',
                    src: 'Yevamot 62b ; Choulhan Aroukh, Ora’h ’Haïm 493:1',
                    review: true
                },
                {
                    id: 'o-deuil-2',
                    q: 'Selon l’usage séfarade, jusqu’à quand ne se coupe-t-on pas les cheveux ?',
                    choices: ['Jusqu’au matin du 34e jour', 'Jusqu’au soir de Lag baOmer, le 33e jour', 'Jusqu’à Roch ’Hodech Iyar', 'Jusqu’à Chavouot'],
                    explain: 'Maran fixe la fin du deuil au matin du 34e jour ; les ashkénazes, suivant le Rama, se coupent les cheveux dès Lag baOmer. Selon l’usage séfarade, les femmes peuvent se couper les cheveux pendant cette période.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 493:2 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'o-deuil-3',
                    q: 'Peut-on célébrer un mariage pendant l’Omer ?',
                    choices: ['Non, mais des fiançailles oui', 'Oui', 'Seulement le Chabbat après Min’ha', 'Seulement pendant les jours de Pessah'],
                    explain: 'Non ; mais on peut célébrer des fiançailles, sans musique. On ne célèbre pas de mariage pendant la période de deuil ; des fiançailles restent permises, sans danse ni musique.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 493:1 ; Michna Beroura 493',
                    review: true
                },
                {
                    id: 'o-deuil-4',
                    q: 'Quel usage de deuil concerne la musique pendant l’Omer ?',
                    choices: [
                        'Pas de musique avec instruments',
                        'On ne chante pas du tout, même à la synagogue',
                        'On n’écoute de la musique que le Chabbat',
                        'Aucun : la musique est toujours permise'
                    ],
                    explain: 'L’usage est de s’abstenir de musique instrumentale ; les chants a cappella, eux, restent permis.',
                    src: 'Michna Beroura 493 ; Yalkout Yossef',
                    review: true
                },
                {
                    id: 'o-deuil-5',
                    q: 'Quel jour de l’Omer est Lag baOmer ?',
                    choices: ['Le 33e', 'Le 34e', 'Le 18e', 'Le 49e'],
                    explain: 'Lag (ל״ג) vaut 33 : c’est le 18 Iyar. On y fait une fête : selon la tradition, les élèves de Rabbi Akiva cessèrent alors de mourir.',
                    src: 'Rama, Ora’h ’Haïm 493:2 ; Méïri, Yevamot 62b',
                    review: true
                },
                {
                    id: 'o-deuil-6',
                    q: 'Quel Sage est-il associé à Lag baOmer, dont on célèbre la hilloula à Méron ?',
                    choices: ['Rabbi Chimon bar Yo’haï', 'Rabbi Akiva', 'Hillel', 'Rabbi Méïr Baal Haness'],
                    explain: 'Élève de Rabbi Akiva, maître du Zohar, il est enterré à Méron, en Galilée, où l’on se rend en foule ce jour-là. La liste des hilloulot de l’application le rappelle.',
                    src: 'Usage cité par le Kaf Ha’haïm 493 ; Pri ’Ets ’Haïm',
                    review: true
                },
                {
                    id: 'o-deuil-7',
                    q: 'Dit-on Ta’hanoun à Lag baOmer ?',
                    choices: ['Non', 'Oui', 'Seulement à Min’ha', 'Seulement en Israël'],
                    explain: 'Lag baOmer est un jour de joie : on ne dit pas Ta’hanoun. Selon l’usage séfarade, on l’omet déjà à Min’ha de la veille, le 17 Iyar.',
                    src: 'Kaf Ha’haïm, Ora’h ’Haïm 493:26 ; Yalkout Yossef 493:9 ; Rama 493:2',
                    review: false
                }
            ]
        },

        'c-fete': {
            title: 'Chavouot, le don de la Torah',
            questions: [
                {
                    id: 'c-fete-1',
                    q: 'Quel jour tombe Chavouot ?',
                    choices: ['Le 6 Sivan', 'Le 15 Sivan, à la pleine lune', 'Le 1er Sivan, à Roch ’Hodech', 'Le 6 Iyar'],
                    explain: 'Le cinquantième jour après le début du compte de l’Omer, le 6 Sivan. En diaspora, on fête un deuxième jour.',
                    src: 'Vayikra 23:16 ; Chabbat 86b',
                    review: true
                },
                {
                    id: 'c-fete-2',
                    q: 'Quel événement célèbre-t-on à Chavouot ?',
                    choices: ['Le don de la Torah au Sinaï', 'La sortie d’Égypte', 'L’entrée en Terre d’Israël', 'La construction du Temple'],
                    explain: 'La prière l’appelle « zeman matan Toraténou », le temps du don de notre Torah.',
                    src: 'Chabbat 86b ; Amida de Chavouot',
                    review: true
                },
                {
                    id: 'c-fete-3',
                    q: 'Quel autre nom la Torah donne-t-elle à Chavouot ?',
                    choices: ['La fête des prémices', 'La fête des cabanes (Souccot)', 'La fête des lumières', 'La fête des sorts (Pourim)'],
                    explain: 'Chavouot est aussi « ’Hag ha-Bikourim », la fête des prémices, et « ’Hag ha-Katsir », la fête de la moisson. On commençait à apporter les premiers fruits au Temple.',
                    src: 'Bamidbar 28:26 ; Chemot 23:16',
                    review: true
                },
                {
                    id: 'c-fete-4',
                    q: 'Pourquoi attend-on la sortie des étoiles pour faire le Kiddouch du premier soir de Chavouot ?',
                    choices: [
                        'Pour compléter les sept semaines',
                        'Parce que la Torah a été donnée la nuit',
                        'Parce qu’on revient tard de la synagogue',
                        'Pour finir l’étude de la journée'
                    ],
                    explain: 'La Torah parle de « sept semaines complètes » : on ne commence pas la fête avant la fin du 49e jour.',
                    src: 'Michna Beroura 494:1 ; Kaf Ha’haïm 494',
                    review: true
                },
                {
                    id: 'c-fete-5',
                    q: 'Quel passage de la Torah lit-on le premier jour de Chavouot ?',
                    choices: [
                        'Les dix commandements',
                        'Le passage de la mer Rouge',
                        'La création du monde en six jours',
                        'La bénédiction de Ya’akov à ses fils'
                    ],
                    explain: 'On lit la paracha de Yitro, où le peuple reçoit les dix commandements au Sinaï.',
                    src: 'Méguila 31a ; Chemot 19-20',
                    review: true
                },
                {
                    id: 'c-fete-6',
                    q: 'Quel Hallel dit-on à Chavouot ?',
                    choices: ['Le Hallel complet', 'Le demi-Hallel', 'Aucun', 'Seulement le dernier psaume'],
                    explain: 'Chavouot est un Yom Tov : on dit le Hallel complet, avec bénédiction.',
                    src: 'Arakhin 10b ; Choulhan Aroukh, Ora’h ’Haïm 494',
                    review: true
                }
            ]
        },

        'c-usages': {
            title: 'Les usages de Chavouot',
            questions: [
                {
                    id: 'c-usages-1',
                    q: 'Que fait-on, selon un usage répandu, la nuit de Chavouot ?',
                    choices: [
                        'On veille pour étudier la Torah',
                        'On jeûne jusqu’au lever du soleil',
                        'On allume des feux sur les collines',
                        'On récite les Seli’hot jusqu’à l’aube'
                    ],
                    explain: 'Le Midrach raconte que les Hébreux dormaient le matin du don de la Torah ; on répare cela en restant éveillés pour étudier. Les séfarades lisent le Tikkoun : des extraits de toute la Torah écrite et orale.',
                    src: 'Zohar, Émor 98a ; Michna Beroura 494:1 ; Chir haChirim Rabba 1:12',
                    review: true
                },
                {
                    id: 'c-usages-2',
                    q: 'Quel aliment a-t-on l’usage de manger à Chavouot ?',
                    choices: ['Des laitages', 'Des beignets à l’huile', 'Des herbes amères', 'Du pain azyme'],
                    explain: 'Beaucoup donnent comme raison que la Torah reçue, avec les lois de l’abattage, on ne pouvait plus cuisiner tout de suite de la viande dans les ustensiles. On veille à séparer correctement repas lactés et carnés.',
                    src: 'Rama, Ora’h ’Haïm 494:3 ; Michna Beroura 494',
                    review: true
                },
                {
                    id: 'c-usages-3',
                    q: 'Quel livre est lié à Chavouot ?',
                    choices: ['Ruth', 'Esther', 'Les Lamentations', 'Kohelet'],
                    explain: 'L’histoire se passe au temps de la moisson ; Ruth accepte la Torah en rejoignant le peuple ; et son descendant le roi David, selon la tradition, est né et mort à Chavouot.',
                    src: 'Talmud de Jérusalem, ’Haguiga 2:3 ; Ruth Rabba',
                    review: true
                },
                {
                    id: 'c-usages-4',
                    q: 'Dans beaucoup de communautés séfarades, quel texte lit-on avant de sortir le séfer Torah à Chavouot ?',
                    choices: ['La « Ketouba »', 'Le livre d’Esther, en entier', 'Les Seli’hot du matin', 'Le Kol Nidré'],
                    explain: 'On la lit le premier jour, avant la sortie du séfer Torah, lorsque l’arche est ouverte. Ce poème, le plus souvent celui de Rabbi Israël Najara (XVIe siècle), décrit le Sinaï comme les noces de D.ieu et de Son peuple, avec la Torah pour contrat. Certaines communautés ont un usage local différent.',
                    src: 'Usage séfarade (Ketoubat Chavouot de Rabbi Israël Najara)',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'c-usages-5',
                    q: 'Quelle offrande nouvelle apportait-on au Temple à Chavouot ?',
                    choices: [
                        'Deux pains de blé nouveau',
                        'Un omer d’orge de la nouvelle récolte',
                        'L’agneau pascal, rôti au feu',
                        'Les quatre espèces de Souccot'
                    ],
                    explain: 'À Pessah, l’omer d’orge ; à Chavouot, deux pains levés de la nouvelle récolte de blé : le compte de l’Omer relie les deux offrandes.',
                    src: 'Vayikra 23:17',
                    review: true
                },
                {
                    id: 'c-usages-6',
                    q: 'Chavouot et Pessah tombent-ils le même jour de la semaine ?',
                    choices: [
                        'Oui, comme le 2e jour de Pessah',
                        'Non, jamais le même jour',
                        'Seulement les années embolismiques',
                        'Oui, comme le premier jour de Pessah'
                    ],
                    explain: 'Sept semaines complètes séparent le deuxième jour de Pessah, début du compte, de Chavouot : le jour de la semaine est le même.',
                    src: 'Vayikra 23:15-16 ; calcul du calendrier',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LE SINAÏ ET RUTH (rattachée à l’Omer et Chavouot)
        // =====================================================================================================================================
        'si-sinai': {
            title: 'Au pied du Sinaï',
            questions: [
                {
                    id: 'si-sinai-1',
                    q: 'Quand les Hébreux arrivent-ils au désert du Sinaï ?',
                    choices: ['Au troisième mois', 'Une semaine après', 'Un an après la sortie, jour pour jour', 'Quarante ans après, à la fin du désert'],
                    explain: '« Au troisième mois de la sortie des enfants d’Israël du pays d’Égypte, ce jour-là, ils arrivèrent au désert du Sinaï » : le 1er Sivan, selon la tradition.',
                    src: 'Chemot 19:1 ; Chabbat 86b',
                    review: true
                },
                {
                    id: 'si-sinai-2',
                    q: 'Comment le peuple campe-t-il face à la montagne, selon Rachi ?',
                    choices: [
                        '« Comme un seul homme, d’un seul cœur »',
                        'Divisé en tribus rivales, chacune à part',
                        'En silence et dans la peur du lendemain',
                        'Dispersé dans le désert'
                    ],
                    explain: 'Le verset dit « Israël campa » au singulier : Rachi y lit l’unité du peuple, condition pour recevoir la Torah.',
                    src: 'Chemot 19:2 et Rachi',
                    review: true
                },
                {
                    id: 'si-sinai-3',
                    q: 'Que répond le peuple quand Moché lui lit le livre de l’alliance ?',
                    choices: [
                        '« Na’assé véNichma »',
                        '« Nous allons réfléchir avant de répondre »',
                        '« Que Moché parle pour nous »',
                        '« Retournons en Égypte »'
                    ],
                    explain: '« Nous ferons et nous comprendrons. » Le peuple s’engage à faire avant même de comprendre : le Talmud y voit un secret des anges.',
                    src: 'Chemot 24:7 ; Chabbat 88a',
                    review: true
                },
                {
                    id: 'si-sinai-4',
                    q: 'Comment commence le premier des dix commandements ?',
                    choices: [
                        '« Je suis l’Éternel ton D.ieu… »',
                        '« Tu ne tueras pas, tu ne voleras pas »',
                        '« Souviens-toi du jour du Chabbat »',
                        '« Honore ton père et ta mère »'
                    ],
                    explain: '« Je suis l’Éternel ton D.ieu, qui t’ai fait sortir du pays d’Égypte. » D.ieu Se présente comme Celui qui a libéré Son peuple : le lien entre Pessah et Chavouot.',
                    src: 'Chemot 20:2',
                    review: true
                },
                {
                    id: 'si-sinai-5',
                    q: 'Combien de temps Moché reste-t-il sur la montagne pour recevoir les tables ?',
                    choices: [
                        'Quarante jours et quarante nuits',
                        'Sept jours, comme la Création',
                        'Trois jours, comme la préparation',
                        'Une année entière'
                    ],
                    explain: '« Moché fut sur la montagne quarante jours et quarante nuits. »',
                    src: 'Chemot 24:18',
                    review: true
                },
                {
                    id: 'si-sinai-6',
                    q: 'Qu’entend-on au moment du don de la Torah ?',
                    choices: [
                        'Des tonnerres et un chofar',
                        'Un silence total sur la montagne',
                        'Le chant des Lévites et des harpes',
                        'Le bruit de la mer qui se retire'
                    ],
                    explain: 'La montagne fume, tonnerres et éclairs, et « la voix du chofar allait en se renforçant beaucoup ».',
                    src: 'Chemot 19:16-19',
                    review: true
                }
            ]
        },

        'si-ruth': {
            title: 'Le livre de Ruth',
            questions: [
                {
                    id: 'si-ruth-1',
                    q: 'De quel peuple Ruth est-elle issue ?',
                    choices: ['De Moav', 'D’Égypte', 'De Babylone', 'D’Edom'],
                    explain: 'Ruth est moabite ; elle épouse un fils de Noémi, dont la famille avait quitté Bethléem pendant une famine.',
                    src: 'Ruth 1:1-4',
                    review: true
                },
                {
                    id: 'si-ruth-2',
                    q: 'Que dit Ruth à Noémi pour ne pas la quitter ?',
                    choices: [
                        '« Ton peuple sera mon peuple »',
                        '« Je reviendrai te voir chaque année »',
                        '« Je retourne chez ma mère, à Moav »',
                        '« Que D.ieu te garde, adieu »'
                    ],
                    explain: '« Ton peuple sera mon peuple, et ton D.ieu sera mon D.ieu. » Orpa, l’autre belle-fille, retourne chez les siens ; Ruth s’attache à Noémi et à son peuple.',
                    src: 'Ruth 1:16',
                    review: true
                },
                {
                    id: 'si-ruth-3',
                    q: 'Comment Ruth nourrit-elle Noémi à Bethléem ?',
                    choices: [
                        'Elle glane les épis oubliés',
                        'Elle vend les bijoux de sa famille',
                        'Elle tisse des vêtements pour le marché',
                        'Elle reçoit la manne chaque matin'
                    ],
                    explain: 'La Torah ordonne de laisser aux pauvres les épis tombés (léket) et le coin du champ (péa) : Ruth glane dans le champ de Boaz.',
                    src: 'Ruth 2 ; Vayikra 19:9-10',
                    review: true
                },
                {
                    id: 'si-ruth-4',
                    q: 'Qui Ruth épouse-t-elle ?',
                    choices: ['Boaz', 'Elimélekh', 'Ichaï', 'Oved'],
                    explain: 'Boaz, parent de la famille de Noémi, rachète le champ et épouse Ruth.',
                    src: 'Ruth 4:9-13',
                    review: true
                },
                {
                    id: 'si-ruth-5',
                    q: 'Quel roi descend de Ruth ?',
                    choices: ['David, son arrière-petit-fils', 'Chaoul', 'Chlomo, son petit-fils', 'Ichaï, son fils'],
                    explain: 'Ruth et Boaz ont Oved, père d’Ichaï, père de David : le livre se termine sur cette généalogie.',
                    src: 'Ruth 4:17-22',
                    review: true
                },
                {
                    id: 'si-ruth-6',
                    type: 'ordre',
                    q: 'Remettez l’histoire de Ruth dans l’ordre.',
                    steps: [
                        'La famine pousse la famille de Noémi à Moav',
                        'Ruth suit Noémi à Bethléem',
                        'Ruth glane dans le champ de Boaz',
                        'Boaz épouse Ruth',
                        'Naissance d’Oved, grand-père de David'
                    ],
                    explain: 'De la famine à la royauté : la bonté (’héssed) de Ruth envers Noémi mène jusqu’au roi David.',
                    src: 'Ruth 1 à 4',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // TALITH ET TÉFILINES (arc « Ma journée ») · Choulhan Aroukh, Ora’h ’Haïm 8 à 45
        // =====================================================================================================================================
        't-tsitsit': {
            title: 'Les tsitsit',
            questions: [
                {
                    id: 't-tsitsit-1',
                    q: 'Où la Torah ordonne-t-elle de porter des tsitsit ?',
                    choices: ['Dans le Chéma', 'Dans le Décalogue', 'Dans le récit de la Création', 'Dans le livre d’Esther'],
                    explain: 'Dans le troisième paragraphe du Chéma, que l’on dit matin et soir. « Ils se feront des franges aux coins de leurs vêtements… vous les verrez, et vous vous souviendrez de tous les commandements de l’Éternel. »',
                    src: 'Bamidbar 15:37-41',
                    review: true
                },
                {
                    id: 't-tsitsit-2',
                    q: 'Quel vêtement doit porter des tsitsit ?',
                    choices: ['Un vêtement à quatre coins', 'Toute chemise', 'Tout vêtement de laine', 'Seulement le manteau du Chabbat'],
                    explain: '« Aux quatre coins de ton vêtement » : un vêtement à quatre coins (ou plus) porte des tsitsit à ses quatre coins. Comme nos habits n’en ont plus, on porte exprès un talith katan pour accomplir la mitsva.',
                    src: 'Devarim 22:12 ; Choulhan Aroukh, Ora’h ’Haïm 10:1 et 24:1',
                    review: true
                },
                {
                    id: 't-tsitsit-3',
                    q: 'Combien de fils pendent à chaque coin, et combien de nœuds doubles y fait-on ?',
                    choices: ['Huit fils, cinq nœuds doubles', 'Quatre fils, trois nœuds', 'Douze fils, sept nœuds', 'Deux fils, un nœud'],
                    explain: 'Quatre fils passés dans le trou et repliés font huit fils qui pendent ; on y fait cinq nœuds doubles, séparés par des enroulements.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 11:12-14',
                    review: true
                },
                {
                    id: 't-tsitsit-4',
                    q: 'Selon Rachi, comment les tsitsit rappellent-ils les 613 commandements ?',
                    choices: [
                        'Par la valeur du mot, des fils et des nœuds',
                        'Ils ont exactement 613 fils, tressés ensemble',
                        'On les noue 613 fois au total',
                        'On les embrasse 613 fois par an'
                    ],
                    explain: 'Le mot « tsitsit » vaut 600 ; avec huit fils et cinq nœuds, 613. La valeur numérique de « tsitsit » (ציצית) est 600 ; avec les huit fils et les cinq nœuds, on arrive à 613 : « vous vous souviendrez de tous les commandements ».',
                    src: 'Rachi sur Bamidbar 15:39',
                    review: true
                },
                {
                    id: 't-tsitsit-5',
                    q: 'Les femmes ont-elles l’obligation des tsitsit ?',
                    choices: ['Non, elles en sont dispensées', 'Oui', 'Seulement le Chabbat et les fêtes', 'Seulement après leur mariage'],
                    explain: 'Non : c’est une mitsva liée au temps. La Torah dit « vous les verrez » : la mitsva s’applique le jour, et les femmes sont dispensées des mitsvot positives liées au temps.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 17:2 ; Mena’hot 43a',
                    review: true
                },
                {
                    id: 't-tsitsit-6',
                    q: 'Que fait-on avant de réciter la bénédiction sur les tsitsit ?',
                    choices: ['On vérifie les fils', 'On les lave à l’eau froide', 'On les compte à voix haute', 'Rien de particulier'],
                    explain: 'Un fil arraché peut rendre le talith non valable : on vérifie rapidement les franges avant la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 8:9',
                    review: true
                },
                {
                    id: 't-tsitsit-7',
                    q: 'Selon l’usage séfarade, quelle bénédiction dit sur son talith katan celui qui va aussi mettre un talith gadol ?',
                    choices: ['Aucune bénédiction', '« Al mitsvat tsitsit »', '« Léhit’atef bétsitsit », deux fois', 'Chéhé’héyanou'],
                    explain: 'Aucune : la bénédiction du talith gadol couvre aussi le talith katan. Celui qui ne porte qu’un talith katan dit « al mitsvat tsitsit » ; celui qui mettra le talith gadol, comme à la prière du matin, l’en couvre en pensant au talith katan.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 8 ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                }
            ]
        },

        't-talith': {
            title: 'Le talith',
            questions: [
                {
                    id: 't-talith-1',
                    q: 'Quelle bénédiction dit-on avant de s’envelopper du talith, selon le siddour séfarade ?',
                    choices: ['« … léhit’atef bétsitsit »', '« … al mitsvat tsitsit »', '« … léhaniah téfilin »', '« … Chéhé’héyanou »'],
                    explain: '« Béni sois-Tu… qui nous as ordonné de nous envelopper de tsitsit. »',
                    src: 'Siddour Edot haMizra’h (’atifat tsitsit) ; Choulhan Aroukh, Ora’h ’Haïm 8',
                    review: true
                },
                {
                    id: 't-talith-2',
                    q: 'Comment s’enveloppe-t-on du talith ?',
                    choices: [
                        'Debout, en s’en couvrant la tête un instant',
                        'Assis, en le posant sur les genoux',
                        'En le portant plié sur le bras gauche',
                        'En le nouant autour de la taille'
                    ],
                    explain: 'La mitsva est de « s’envelopper » : on s’en couvre la tête, comme les gens d’Orient, le temps de quelques pas, puis on le laisse sur les épaules.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 8:1-2',
                    review: true
                },
                {
                    id: 't-talith-3',
                    q: 'Que met-on d’abord le matin : le talith ou les téfilines ?',
                    choices: [
                        'Le talith, parce que c’est la mitsva la plus fréquente',
                        'Les téfilines, parce que leur mitsva est plus grande',
                        'Les deux en même temps',
                        'Peu importe'
                    ],
                    explain: 'Le talith se porte aussi le Chabbat et les fêtes, les téfilines non : « la mitsva la plus fréquente passe d’abord » (tadir).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 25:1 ; Zeva’him 89a',
                    review: true
                },
                {
                    id: 't-talith-4',
                    q: 'Selon l’usage séfarade le plus répandu, à partir de quand un garçon porte-t-il le talith gadol à la prière ?',
                    choices: [
                        'Dès sa bar-mitsva, sans attendre le mariage',
                        'Seulement après son mariage',
                        'Dès l’âge de trois ans, à la synagogue',
                        'À partir de vingt ans'
                    ],
                    explain: 'Chez la plupart des séfarades, on met le talith dès la bar-mitsva, et certaines communautés (marocaines, yéménites…) dès l’enfance ; dans beaucoup de communautés ashkénazes, on attend le mariage.',
                    src: 'Yalkout Yossef ; Kaf Ha’haïm 17',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 't-talith-5',
                    q: 'Que fait-on des tsitsit en récitant le Chéma ?',
                    choices: [
                        'On les tient et on les embrasse',
                        'On les cache sous la chemise',
                        'On les dénoue, puis on les renoue',
                        'Rien de particulier'
                    ],
                    explain: 'On rassemble les quatre franges avant le Chéma. On rassemble les quatre franges à « véhavi’énou léchalom » et on les tient pendant le Chéma ; on les embrasse chaque fois que le mot « tsitsit » est dit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 24:2-4',
                    review: true
                },
                {
                    id: 't-talith-6',
                    q: 'Le talith se porte-t-il à la prière du soir ?',
                    choices: [
                        'Non, sauf à Kol Nidré',
                        'Oui, à toutes les prières de la journée',
                        'Seulement le vendredi soir',
                        'Seulement à Roch Hachana'
                    ],
                    explain: 'Non : la mitsva est de jour. « Vous les verrez » : la mitsva est liée au jour. À Kippour, on s’enveloppe du talith avant le coucher du soleil, pour Kol Nidré.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 18:1 et 619:1',
                    review: true
                }
            ]
        },

        't-contenu': {
            title: 'Ce que contiennent les téfilines',
            questions: [
                {
                    id: 't-contenu-1',
                    q: 'Combien de paragraphes de la Torah sont écrits dans les téfilines ?',
                    choices: ['Quatre', 'Deux', 'Dix', 'Un seul'],
                    explain: 'Kadech et Véhaya ki yéviakha (Chemot 13), Chéma et Véhaya im chamo’a (Devarim 6 et 11) : chacun parle des téfilines.',
                    src: 'Mena’hot 34b ; Choulhan Aroukh, Ora’h ’Haïm 32',
                    review: true
                },
                {
                    id: 't-contenu-2',
                    q: 'Quelle différence entre la téfila de la tête et celle du bras ?',
                    choices: [
                        'Celle de la tête a quatre compartiments',
                        'Celle du bras est deux fois plus grande',
                        'Celle de la tête ne contient que le Chéma',
                        'Aucune : elles sont identiques'
                    ],
                    explain: 'Celle de la tête a quatre compartiments, celle du bras un seul. Dans la téfila de la tête, les quatre paragraphes sont sur quatre parchemins séparés ; dans celle du bras, ils sont écrits sur un seul.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 32:1-2 ; Mena’hot 34b',
                    review: true
                },
                {
                    id: 't-contenu-3',
                    q: 'Quelle lettre est gravée sur les côtés de la téfila de la tête ?',
                    choices: ['Un chin', 'Un alef', 'Un youd, pour « Yisraël »', 'Un hé, pour « Hachem »'],
                    explain: 'Un chin, à trois branches d’un côté et à quatre de l’autre. Avec le nœud de la tête (dalet) et celui du bras (youd), il forme le Nom « Chaddaï ».',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 32:42 ; Mena’hot 35b',
                    review: true
                },
                {
                    id: 't-contenu-4',
                    q: 'De quelle couleur doivent être les boîtiers et les lanières ?',
                    choices: ['Noirs', 'Blancs', 'Bleus', 'Couleur naturelle du cuir'],
                    explain: 'Les lanières noires sont une loi transmise à Moché au Sinaï ; on noircit aussi les boîtiers.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 32:40 et 33:3 ; Mena’hot 35a',
                    review: true
                },
                {
                    id: 't-contenu-5',
                    q: 'Qui peut écrire les parchemins des téfilines ?',
                    choices: ['Un sofer, à la main', 'Un imprimeur', 'Seulement un Cohen de la famille d’Aharon', 'Le père de l’enfant de bar-mitsva'],
                    explain: 'Un sofer, scribe qualifié, à la main, sur parchemin. Chaque lettre doit être écrite à la main, à l’encre, dans l’ordre, avec l’intention de la mitsva. D’où l’importance d’acheter des téfilines chez un sofer de confiance.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 32 ; Mena’hot 34a',
                    review: true
                },
                {
                    id: 't-contenu-6',
                    q: 'Rachi et Rabbénou Tam ne sont pas d’accord sur…',
                    choices: [
                        'L’ordre des paragraphes',
                        'Le nombre de paragraphes à l’intérieur',
                        'La couleur des lanières et des boîtiers',
                        'Le bras sur lequel on les met'
                    ],
                    explain: 'Les téfilines courantes suivent l’ordre de Rachi. Beaucoup de séfarades, suivant le Ben Ich ’Haï et Rav Ovadia Yossef, mettent aussi des téfilines de Rabbénou Tam après la prière ; Rav Ovadia le recommande vivement à qui le peut, surtout une fois marié. Pour la pratique, on demande à son Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 34:1-2 ; Mena’hot 34b et Tossafot',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 't-contenu-7',
                    q: 'Faut-il faire vérifier ses téfilines ?',
                    choices: [
                        'Oui, de temps en temps',
                        'Non, jamais, une fois achetées',
                        'Chaque semaine, avant Chabbat',
                        'Seulement le jour de la bar-mitsva'
                    ],
                    explain: 'Selon le strict din, des téfilines portées régulièrement et achetées chez un sofer fiable n’ont pas à être ouvertes. L’usage répandu est pourtant de les faire vérifier environ deux fois en sept ans (beaucoup le font chaque année en Elloul), et sans attendre en cas de doute : eau, choc, boîtier fendu.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 39:10 ; Michna Beroura 39',
                    review: false
                }
            ]
        },

        't-mettre': {
            title: 'Mettre les téfilines',
            questions: [
                {
                    id: 't-mettre-1',
                    q: 'À partir de quand un garçon met-il les téfilines ?',
                    choices: ['À 13 ans', 'À 3 ans', 'À 18 ans, à sa majorité', 'Après son mariage'],
                    explain: 'L’obligation commence à la bar-mitsva. Beaucoup commencent à s’entraîner un peu avant.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 37:3',
                    review: true
                },
                {
                    id: 't-mettre-2',
                    q: 'Quels jours ne met-on pas les téfilines ?',
                    choices: ['Le Chabbat et les fêtes', 'Le dimanche et le lundi', 'Les jours de jeûne public', 'Roch ’Hodech et Pourim'],
                    explain: 'Le Chabbat et les fêtes sont eux-mêmes un « signe » entre D.ieu et Israël, comme les téfilines. Les séfarades ne les mettent pas non plus à ’Hol hamo’èd.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 31:1-2 ; Mena’hot 36b',
                    review: true
                },
                {
                    id: 't-mettre-3',
                    q: 'Sur quel bras met-on la téfila ?',
                    choices: [
                        'Sur le bras le plus faible',
                        'Toujours sur le bras droit',
                        'Sur les deux bras, un après l’autre',
                        'Sur le bras le plus fort'
                    ],
                    explain: 'Sur le bras le plus faible : le gauche pour un droitier. On lit « yadkha » (ta main) comme « yad kéha », la main faible. Un gaucher la met sur le bras droit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 27:1 et 27:6 ; Mena’hot 36b-37a',
                    review: true
                },
                {
                    id: 't-mettre-4',
                    q: 'Selon l’usage séfarade, combien de bénédictions dit-on sur les téfilines ?',
                    choices: ['Une seule', 'Deux', 'Aucune, ce n’est pas nécessaire', 'Trois, dont Chéhé’héyanou'],
                    explain: 'Une seule, « léhaniah téfilin », sur la téfila du bras. Le siddour séfarade : avant de serrer la téfila du bras, on dit la bénédiction en pensant aussi à celle de la tête. Les ashkénazes, suivant le Rama, ajoutent « al mitsvat téfilin » sur celle de la tête.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 25:5 et le Rama ; Siddour Edot haMizra’h',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 't-mettre-5',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre, le matin.',
                    steps: [
                        'S’envelopper du talith',
                        'Poser la téfila sur le bras et dire la bénédiction',
                        'Serrer et enrouler la lanière sept fois autour de l’avant-bras',
                        'Poser la téfila de la tête',
                        'Enrouler la lanière autour du majeur et de la main'
                    ],
                    explain: 'Talith d’abord (mitsva plus fréquente), puis le bras, puis la tête, sans parler entre les deux ; on termine en enroulant la lanière sur la main et le majeur. Beaucoup de séfarades s’assoient pour mettre la téfila du bras, selon la Kabbale.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 25 ; Siddour Edot haMizra’h',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 't-mettre-6',
                    q: 'Peut-on parler entre la téfila du bras et celle de la tête ?',
                    choices: ['Non : on ne s’interrompt pas', 'Oui, librement', 'Seulement pour dire bonjour', 'Seulement en hébreu'],
                    explain: 'La bénédiction du bras couvre aussi la tête : on ne s’interrompt pas entre les deux, même pour répondre amen si possible.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 25:9-10',
                    review: true
                },
                {
                    id: 't-mettre-7',
                    q: 'Où place-t-on la téfila de la tête ?',
                    choices: [
                        'Au-dessus de la racine des cheveux',
                        'Sur le front, entre les sourcils',
                        'Au sommet du crâne, vers l’arrière',
                        'Sur la tempe gauche, près du cœur'
                    ],
                    explain: '« Entre tes yeux » désigne l’endroit, au-dessus du front, où les cheveux commencent, dans l’axe du nez.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 27:9 ; Mena’hot 37a',
                    review: true
                },
                {
                    id: 't-mettre-8',
                    q: 'On a oublié de mettre les téfilines le matin. Que fait-on ?',
                    choices: [
                        'On les met plus tard, avant la nuit',
                        'On attend le lendemain matin',
                        'On les met le soir, avant de dormir',
                        'On les met deux fois le lendemain'
                    ],
                    explain: 'La mitsva vaut toute la journée : celui qui les a oubliées les met dès qu’il s’en souvient, avant le coucher du soleil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 30:1-2',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // LA PRIÈRE (arc « Ma journée ») · Choulhan Aroukh, Ora’h ’Haïm 46 à 132 et 233 à 237
        // =====================================================================================================================================
        'pr-trois': {
            title: 'Les trois prières',
            questions: [
                {
                    id: 'pr-trois-1',
                    q: 'Quelles sont les trois prières de chaque jour ?',
                    choices: ['Cha’harit, Min’ha, Arvit', 'Cha’harit, Moussaf, Né’ila', 'Min’ha, Arvit, Seli’hot', 'Hallel, Chéma, Amida'],
                    explain: 'Le matin, l’après-midi et le soir. Le Chabbat, les fêtes et Roch ’Hodech, on ajoute Moussaf ; à Kippour, Né’ila.',
                    src: 'Berakhot 26b ; Choulhan Aroukh, Ora’h ’Haïm 89, 232 et 235',
                    review: true
                },
                {
                    id: 'pr-trois-2',
                    q: 'Selon le Talmud, qui a institué chacune des trois prières ?',
                    choices: [
                        'Avraham le matin, Its’hak l’après-midi, Ya’akov le soir',
                        'Moché les trois',
                        'David le matin, Chlomo l’après-midi, Ezra le soir',
                        'Les hommes de la Grande Assemblée, sans lien avec les Patriarches'
                    ],
                    explain: 'Le Talmud donne aussi une autre raison : les prières correspondent aux sacrifices quotidiens du Temple. Les deux explications se complètent.',
                    src: 'Berakhot 26b',
                    review: true
                },
                {
                    id: 'pr-trois-3',
                    q: 'Jusqu’à quand peut-on dire la Amida de Cha’harit ?',
                    choices: [
                        'Jusqu’à la fin de la 4e heure',
                        'Jusqu’à midi pile, en toute saison',
                        'Jusqu’au coucher du soleil',
                        'Jusqu’au lever du soleil seulement'
                    ],
                    explain: 'L’idéal est de prier au lever du soleil (vatikin). La limite est la fin de la quatrième heure ; l’écran Zmanim donne l’heure du jour. Après, et jusqu’à midi, on peut encore prier, sans avoir le mérite de la prière en son temps.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 89:1',
                    review: true
                },
                {
                    id: 'pr-trois-4',
                    q: 'Jusqu’à quand peut-on prier Min’ha, selon l’usage séfarade ?',
                    choices: ['Jusqu’au coucher du soleil', 'Jusqu’à minuit', 'Jusqu’à midi', 'Jusqu’à la sortie des étoiles, sans limite'],
                    explain: 'Min’ha commence une demi-heure après midi (Min’ha guedola). L’idéal, selon Maran et l’usage séfarade, est de la prier avant le coucher du soleil ; a posteriori, selon le Yalkout Yossef, on peut encore la dire jusqu’à environ 13 minutes et demie après le coucher du soleil, mais pas au-delà. Le plus sûr est de commencer avant le coucher du soleil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 233:1 ; Yalkout Yossef 233:3',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'pr-trois-5',
                    q: 'Combien d’hommes faut-il pour un minyan ?',
                    choices: ['Dix', 'Sept', 'Trois', 'Douze, comme les tribus'],
                    explain: 'Dix hommes de plus de treize ans. Le Kaddich, la Kedoucha, Barekhou et la lecture de la Torah demandent un minyan. Il faut s’efforcer de prier avec la communauté.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 55:1 et 90:9 ; Méguila 23b',
                    review: true
                },
                {
                    id: 'pr-trois-6',
                    q: 'Vers où se tourne-t-on pour la Amida ?',
                    choices: ['Vers Jérusalem et le lieu du Temple', 'Vers l’est, où que l’on soit', 'Vers la fenêtre la plus proche', 'Vers l’arche, sans considération de direction'],
                    explain: 'Hors d’Israël, vers la Terre d’Israël ; en Israël, vers Jérusalem ; à Jérusalem, vers le Temple. La boussole Kotel de l’application donne la direction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 94:1 ; Berakhot 30a',
                    review: true
                },
                {
                    id: 'pr-trois-7',
                    q: 'On a manqué une Amida par erreur ou empêchement. Que fait-on ?',
                    choices: [
                        'On dit deux fois la Amida suivante',
                        'On ne peut plus la rattraper',
                        'On jeûne le lendemain pour la compenser',
                        'On la rattrape le Chabbat suivant'
                    ],
                    explain: 'On la « compense » à la prière suivante : la première Amida pour la prière du moment, la seconde pour celle manquée. Cela ne vaut pas pour celui qui l’a manquée volontairement.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 108:1',
                    review: true
                }
            ]
        },

        'pr-chema': {
            title: 'Le Chéma',
            questions: [
                {
                    id: 'pr-chema-1',
                    q: 'Combien de fois par jour lit-on le Chéma ?',
                    choices: ['Deux fois : le soir et le matin', 'Une fois', 'Trois fois, à chaque prière', 'Seulement le Chabbat'],
                    explain: '« Quand tu te couches et quand tu te lèves » : le soir et le matin. On le redit aussi au coucher, pour se protéger la nuit.',
                    src: 'Devarim 6:7 ; Berakhot 2a',
                    review: true
                },
                {
                    id: 'pr-chema-2',
                    q: 'Quels sont les trois paragraphes du Chéma ?',
                    choices: [
                        'Chéma, Véhaya im chamo’a, Vayomer (les tsitsit)',
                        'Chéma, Kadech, Véhaya ki yéviakha',
                        'Chéma, les dix commandements, le Hallel',
                        'Chéma, Achré, Alénou'
                    ],
                    explain: 'L’acceptation du joug du Ciel, celle des mitsvot, et le souvenir de la sortie d’Égypte avec les tsitsit.',
                    src: 'Devarim 6:4-9 et 11:13-21 ; Bamidbar 15:37-41 ; Berakhot 13a',
                    review: true
                },
                {
                    id: 'pr-chema-3',
                    q: 'Jusqu’à quand peut-on lire le Chéma du matin ?',
                    choices: [
                        'Jusqu’à la fin de la 3e heure',
                        'Jusqu’à midi pile, en toute saison',
                        'Jusqu’au coucher du soleil',
                        'Jusqu’à la fin de la 4e heure'
                    ],
                    explain: '« Quand tu te lèves » : le temps où les gens se lèvent, les trois premières heures. L’écran Zmanim donne l’heure du jour.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 58:1 ; Berakhot 10b',
                    review: true
                },
                {
                    id: 'pr-chema-4',
                    q: 'Que fait-on en disant le premier verset, « Chéma Israël » ?',
                    choices: [
                        'On se couvre les yeux',
                        'On se lève et on lève les mains',
                        'On s’incline jusqu’à terre',
                        'On se tourne vers la porte de la synagogue'
                    ],
                    explain: 'On se couvre les yeux de la main droite. On se couvre les yeux pour ne penser qu’à ce que l’on dit : D.ieu est notre D.ieu, D.ieu est Un.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 61:5 ; Berakhot 13b',
                    review: true
                },
                {
                    id: 'pr-chema-5',
                    q: 'Comment dit-on « Baroukh chem kevod malkhouto lé’olam va’èd », après le premier verset ?',
                    choices: [
                        'À voix basse, sauf à Kippour',
                        'À voix haute, tous les jours de l’année',
                        'On ne le dit jamais',
                        'En chantant, avec l’assemblée'
                    ],
                    explain: 'Cette louange vient des anges ; Ya’akov la dit à ses fils. On la murmure toute l’année et on la proclame à Kippour, quand on est comme des anges.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 61:13 ; Pessa’him 56a ; Devarim Rabba 2:36',
                    review: true
                },
                {
                    id: 'pr-chema-6',
                    q: 'On a dit le premier verset du Chéma sans y penser. Qu’en est-il ?',
                    choices: [
                        'On le redit avec intention : le premier verset demande l’attention',
                        'Ce n’est pas grave',
                        'On recommence tout le Chéma depuis le début de la prière',
                        'On le dira le soir'
                    ],
                    explain: 'Pour tout le Chéma, l’intention est souhaitée ; pour le premier verset, elle est indispensable. Celui qui ne s’est pas concentré le redit à voix basse.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 60:5 et 63:4',
                    review: true
                }
            ]
        },

        'pr-amida': {
            title: 'La Amida',
            questions: [
                {
                    id: 'pr-amida-1',
                    q: 'Combien de bénédictions compte la Amida de semaine ?',
                    choices: ['Dix-neuf', 'Dix-huit', 'Sept', 'Treize'],
                    explain: 'On l’appelle Chemoné Essré, « dix-huit » ; une dix-neuvième, contre les délateurs (Vélamalchinim), a été ajoutée à Yavné du temps de Rabban Gamliel.',
                    src: 'Berakhot 28b',
                    review: true
                },
                {
                    id: 'pr-amida-2',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre le début de la Amida.',
                    steps: ['Les Patriarches (Magen Avraham)', 'Les puissances (Mé’hayé hamétim)', 'La sainteté (Ha-El hakadoch)', 'L’intelligence (’Honen hadaat)', 'Le retour (Harotsé bitchouva)', 'Le pardon (Hamarbé lisloa’h)'],
                    explain: 'Trois bénédictions de louange, puis les demandes, qui commencent par l’intelligence, le retour vers D.ieu et le pardon.',
                    src: 'Siddour Edot haMizra’h (Amida) ; Méguila 17b',
                    review: true
                },
                {
                    id: 'pr-amida-3',
                    q: 'Comment la Amida est-elle construite ?',
                    choices: [
                        'Trois louanges, treize demandes, trois remerciements',
                        'Dix-neuf demandes',
                        'Une louange, dix-sept demandes, une conclusion',
                        'Neuf louanges et dix demandes'
                    ],
                    explain: 'Comme un serviteur devant son roi : il le loue d’abord, présente ses demandes, puis prend congé en remerciant.',
                    src: 'Berakhot 34a',
                    review: true
                },
                {
                    id: 'pr-amida-4',
                    q: 'Comment se tient-on pour la Amida ?',
                    choices: [
                        'Debout, les pieds joints',
                        'Assis, les yeux fermés',
                        'Debout, les bras levés vers le ciel',
                        'À genoux, le front contre terre'
                    ],
                    explain: 'Les anges sont décrits avec « une jambe droite », comme un seul pied. On prie à voix basse, en articulant les mots, sans que les voisins entendent, comme ’Hanna.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 95:1 et 101:2 ; Berakhot 10b et 31a',
                    review: true
                },
                {
                    id: 'pr-amida-5',
                    q: 'Combien de fois s’incline-t-on pendant la Amida ?',
                    choices: ['Quatre fois', 'Une fois', 'À chaque bénédiction, dix-neuf fois', 'Jamais pendant la Amida'],
                    explain: 'Quatre fois. On s’incline à « Baroukh » et on se redresse au Nom de D.ieu, au début et à la fin des Patriarches et de Modim. On ne multiplie pas les inclinaisons ailleurs.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 113:1',
                    review: true
                },
                {
                    id: 'pr-amida-6',
                    q: 'Que fait-on à la fin de la Amida ?',
                    choices: [
                        'On recule de trois pas',
                        'On se retourne aussitôt vers l’assemblée',
                        'On s’assoit tout de suite',
                        'On frappe trois fois dans les mains'
                    ],
                    explain: 'En disant « ’Ossé chalom bimromav », on recule de trois pas en s’inclinant à gauche, à droite et devant.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 123:1 ; Yoma 53b',
                    review: true
                },
                {
                    id: 'pr-amida-7',
                    q: 'Peut-on passer devant quelqu’un qui dit la Amida ?',
                    choices: ['Non, s’il est tout proche', 'Oui, sans problème, à tout moment', 'Seulement le Chabbat', 'Seulement derrière l’officiant'],
                    explain: 'Non, à moins de quatre coudées devant lui. On ne passe pas devant lui, à moins de quatre coudées (environ deux mètres), pour ne pas déranger sa concentration.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 102:4',
                    review: true
                },
                {
                    id: 'pr-amida-8',
                    q: 'Dans le siddour séfarade, quelle bénédiction dit-on en hiver pour demander la pluie ?',
                    choices: ['« Barekh ’alénou »', '« Barkhénou »', '« Machiv haroua’h »', '« Ya’alé véyavo »'],
                    explain: 'Les séfarades disent « Barkhénou » en été et « Barekh ’alénou… véten tal oumatar livrakha » en hiver. En Israël, on commence le 7 ’Hechvan ; en diaspora, soixante jours après l’équinoxe d’automne, vers le 4 ou 5 décembre. Celui qui a dit « Barkhénou » en hiver recommence « Barekh ’alénou » depuis son début ; s’il a déjà conclu la bénédiction, il demande la pluie avant « Chéma kolénou », et au-delà il demande à son Rav s’il doit reprendre la Amida.',
                    src: 'Siddour Edot haMizra’h (Amida) ; Choulhan Aroukh, Ora’h ’Haïm 117:1 et 117:5',
                    review: false,
                    rite: 'sefarade'
                }
            ]
        },

        'pr-amen': {
            title: 'Amen, Kaddich, Kedoucha',
            questions: [
                {
                    id: 'pr-amen-1',
                    q: 'Que signifie « Amen » ?',
                    choices: ['« C’est vrai »', '« Merci »', '« Fin de la prière »', '« Que la paix soit sur vous »'],
                    explain: 'Répondre amen, c’est faire sienne la bénédiction. Le Talmud en fait un grand mérite.',
                    src: 'Chevouot 36a ; Choulhan Aroukh, Ora’h ’Haïm 124:6',
                    review: true
                },
                {
                    id: 'pr-amen-2',
                    q: 'Répond-on amen à une bénédiction qu’on n’a pas entendue ?',
                    choices: ['Non', 'Oui', 'Seulement si tout le monde répond', 'Seulement le Chabbat'],
                    explain: 'Non : on ne répond pas un « amen orphelin ». On répond amen à une bénédiction que l’on a entendue et comprise, ni trop tôt ni en avalant le mot.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 124:8 ; Berakhot 47a',
                    review: true
                },
                {
                    id: 'pr-amen-3',
                    q: 'Quelle est la réponse la plus importante du Kaddich ?',
                    choices: [
                        '« Yehé chemé rabba mévarakh… »',
                        '« Baroukh hou »',
                        '« Kadoch kadoch kadoch »',
                        '« Barekhou »'
                    ],
                    explain: '« Que Son grand Nom soit béni à jamais » : le Talmud dit que celui qui répond de toutes ses forces voit ses fautes effacées. On la répond avec attention.',
                    src: 'Chabbat 119b ; Choulhan Aroukh, Ora’h ’Haïm 56:1',
                    review: true
                },
                {
                    id: 'pr-amen-4',
                    q: 'En quelle langue est le Kaddich ?',
                    choices: ['En araméen', 'En hébreu biblique', 'En grec', 'En ladino'],
                    explain: 'L’araméen était la langue parlée en Babylone et en Terre d’Israël à l’époque du Talmud : chacun pouvait comprendre.',
                    src: 'Tossafot, Berakhot 3a',
                    review: true
                },
                {
                    id: 'pr-amen-5',
                    q: 'D’où vient la Kedoucha, « Kadoch, kadoch, kadoch » ?',
                    choices: ['De la vision d’Isaïe', 'Des dix commandements au Sinaï', 'Du cantique de la mer Rouge', 'Du livre de Ruth'],
                    explain: 'De la vision d’Isaïe, où les anges louent D.ieu. « Saint, saint, saint est l’Éternel des armées, toute la terre est pleine de Sa gloire. » On la dit pieds joints, en se haussant sur la pointe des pieds.',
                    src: 'Yecha’ya 6:3 ; Choulhan Aroukh, Ora’h ’Haïm 125:1-2',
                    review: true
                },
                {
                    id: 'pr-amen-6',
                    q: 'Que répond-on à « Barekhou et Hachem hamévorakh » ?',
                    choices: ['« Baroukh Hachem hamévorakh… »', '« Amen »', '« Yehé chemé rabba mévarakh… »', '« Kadoch, kadoch, kadoch »'],
                    explain: 'L’officiant invite l’assemblée à bénir ; elle répond, et lui-même répète la réponse.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 57:1 ; Berakhot 50a',
                    review: true
                },
                {
                    id: 'pr-amen-7',
                    q: 'Pendant combien de temps un fils dit-il le Kaddich pour un parent décédé ?',
                    choices: ['Onze mois', 'Douze mois', 'Trente jours', 'Sept jours'],
                    explain: 'On s’arrête un mois avant l’année, pour ne pas laisser penser que le parent aurait besoin de toute l’année de purification. Ensuite, on le dit chaque année au jour du décès (hazkara).',
                    src: 'Rama, Yoré Dé’a 376:4 ; Kaf Ha’haïm',
                    review: true
                }
            ]
        },

        'pr-femmes': {
            title: 'La prière des femmes',
            questions: [
                {
                    id: 'pr-femmes-1',
                    q: 'Les femmes ont-elles l’obligation de prier ?',
                    choices: ['Oui, elles aussi', 'Non', 'Seulement le Chabbat et les fêtes', 'Seulement avant leur mariage'],
                    explain: 'Le Talmud l’explique ainsi : la prière n’est pas liée au temps comme une mitsva ordinaire, elle est une demande de miséricorde.',
                    src: 'Berakhot 20b ; Choulhan Aroukh, Ora’h ’Haïm 106:1',
                    review: true
                },
                {
                    id: 'pr-femmes-2',
                    q: 'Selon l’usage séfarade, quelles Amidot une femme dit-elle chaque jour ?',
                    choices: ['Cha’harit et Min’ha', 'Les trois, comme les hommes', 'Seulement Arvit, le soir', 'Aucune, seulement des Psaumes'],
                    explain: 'Cha’harit et Min’ha ; Arvit n’est pas une obligation pour elle. Selon Rav Ovadia Yossef, la femme dit Cha’harit et Min’ha ; Arvit n’est pas une obligation pour elle. Une femme très occupée dit au minimum les bénédictions du matin, les bénédictions de la Torah et la Amida, et il est recommandé d’ajouter le Chéma.',
                    src: 'Michna Beroura 106:4 ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'pr-femmes-3',
                    q: 'Les femmes lisent-elles le Chéma ?',
                    choices: [
                        'Au moins le premier verset',
                        'Oui, comme une obligation de la Torah',
                        'Non, cela leur est interdit',
                        'Seulement le Chéma du soir'
                    ],
                    explain: 'Elles en sont dispensées. C’est une mitsva liée au temps ; mais on leur enseigne à dire le premier verset, pour accepter le joug du Ciel.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 70:1 ; Berakhot 20a-b',
                    review: true
                },
                {
                    id: 'pr-femmes-4',
                    q: 'Quelle femme de la Bible a appris aux Sages comment dire la Amida ?',
                    choices: ['’Hanna', 'Sarah', 'Myriam, la sœur de Moché', 'Esther, la reine'],
                    explain: '’Hanna, la mère de Chemouel. « Seules ses lèvres remuaient, et sa voix ne s’entendait pas » : d’où l’on apprend à prier en articulant, à voix basse, avec le cœur.',
                    src: 'Chemouel I 1:13 ; Berakhot 31a',
                    review: true
                },
                {
                    id: 'pr-femmes-5',
                    q: 'Selon le siddour séfarade, comment une femme dit-elle la bénédiction « ché’assani kirtsono » ?',
                    choices: [
                        'Sans le Nom de D.ieu ni la mention de la royauté',
                        'Avec le Nom de D.ieu, comme les autres bénédictions',
                        'Elle ne la dit pas',
                        'Seulement le Chabbat'
                    ],
                    explain: 'Le siddour séfarade indique que la femme dit « Baroukh ché’assani kirtsono » sans « Ata Hachem Elohénou Mélekh ha’olam ».',
                    src: 'Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true,
                    rite: 'sefarade'
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LES PATRIARCHES ET LA PRIÈRE (rattachée à La prière)
        // =====================================================================================================================================
        'pa-patriarches': {
            title: 'Les Patriarches en prière',
            questions: [
                {
                    id: 'pa-patriarches-1',
                    q: 'D’où le Talmud apprend-il qu’Avraham a institué la prière du matin ?',
                    choices: [
                        '« Avraham se leva de bon matin… »',
                        '« Avraham planta un tamaris à Beer-Chéva »',
                        '« Avraham reçut les anges sous l’arbre »',
                        '« Avraham partit de Haran »'
                    ],
                    explain: '« Avraham se leva de bon matin vers le lieu où il s’était tenu devant l’Éternel. » Après la destruction de Sodome, Avraham revient le matin à l’endroit où il avait prié : « se tenir » désigne la prière.',
                    src: 'Béréchit 19:27 ; Berakhot 26b',
                    review: true
                },
                {
                    id: 'pa-patriarches-2',
                    q: 'Que fait Its’hak lorsqu’il voit arriver Rivka ?',
                    choices: [
                        'Il est sorti « méditer » dans les champs',
                        'Il prépare un grand festin pour l’accueillir',
                        'Il creuse un puits avec ses serviteurs',
                        'Il dort sous un arbre'
                    ],
                    explain: '« Its’hak sortit pour s’entretenir (lassoua’h) dans les champs, à l’approche du soir » : le Talmud y voit la prière.',
                    src: 'Béréchit 24:63 ; Berakhot 26b',
                    review: true
                },
                {
                    id: 'pa-patriarches-3',
                    q: 'Quel verset rattache la prière du soir à Ya’akov ?',
                    choices: [
                        '« Il rencontra l’endroit… »',
                        '« Ya’akov fit un plat de lentilles »',
                        '« Ya’akov embrassa Ra’hel »',
                        '« Ya’akov lutta avec l’ange »'
                    ],
                    explain: '« Il rencontra (vayifga) l’endroit et y passa la nuit. » « Rencontrer » (pegia) désigne la prière. C’est cette nuit-là que Ya’akov voit l’échelle qui monte jusqu’au ciel.',
                    src: 'Béréchit 28:11-12 ; Berakhot 26b',
                    review: true
                },
                {
                    id: 'pa-patriarches-4',
                    q: 'Pour qui Avraham prie-t-il avec insistance ?',
                    choices: ['Pour les habitants de Sodome', 'Pour Pharaon seulement', 'Pour Yichma’ël seulement', 'Pour les Égyptiens'],
                    explain: '« Le Juge de toute la terre ne ferait-il pas justice ? » Avraham plaide pour la ville s’il s’y trouve cinquante, puis jusqu’à dix justes.',
                    src: 'Béréchit 18:23-32',
                    review: true
                },
                {
                    id: 'pa-patriarches-5',
                    type: 'ordre',
                    q: 'Remettez ces grandes prières dans l’ordre de la Bible.',
                    steps: ['Avraham pour Sodome', 'Its’hak dans les champs', 'Ya’akov à Béthel', 'Moché pour Myriam', '’Hanna à Chilo', 'Daniel à Babylone'],
                    explain: 'Des Patriarches à l’exil : la prière accompagne toute l’histoire d’Israël.',
                    src: 'Béréchit 18, 24, 28 ; Bamidbar 12 ; Chemouel I 1 ; Daniel 6',
                    review: true
                }
            ]
        },

        'pa-modeles': {
            title: 'Les grandes prières de la Bible',
            questions: [
                {
                    id: 'pa-modeles-1',
                    q: 'Quelle est la prière de Moché pour la guérison de Myriam ?',
                    choices: ['« El na, refa na la »', '« Chéma Israël, Hachem Elohénou »', '« Kadoch, kadoch, kadoch »', '« Modé ani léfanékha »'],
                    explain: '« D.ieu, de grâce, guéris-la. » Cinq mots seulement : une prière peut être très courte, quand elle vient du cœur.',
                    src: 'Bamidbar 12:13 ; Berakhot 34a',
                    review: true
                },
                {
                    id: 'pa-modeles-2',
                    q: 'Selon le Midrach, combien de prières Moché a-t-il dites pour entrer en Terre d’Israël ?',
                    choices: ['515', '40, comme les jours du Sinaï', '613, comme les commandements', '7'],
                    explain: '515, la valeur du mot « Vaét’hanan ». « Vaét’hanan », « j’implorai », vaut 515 : autant de prières, selon le Midrach. D.ieu lui permet seulement de voir le pays.',
                    src: 'Devarim 3:23-27 ; Devarim Rabba 11:10',
                    review: true
                },
                {
                    id: 'pa-modeles-3',
                    q: 'Comment Daniel prie-t-il à Babylone, malgré l’interdiction du roi ?',
                    choices: [
                        'Trois fois par jour, vers Jérusalem',
                        'Une fois par semaine, en cachette',
                        'Seulement dans la fosse aux lions',
                        'Il cesse de prier pendant trente jours'
                    ],
                    explain: 'Daniel continue comme avant, ce qui le fait jeter dans la fosse aux lions, d’où il sort sain et sauf.',
                    src: 'Daniel 6:11',
                    review: true
                },
                {
                    id: 'pa-modeles-4',
                    q: 'Pourquoi ’Hanna prie-t-elle au sanctuaire de Chilo ?',
                    choices: ['Elle demande un fils', 'Elle demande la pluie', 'Elle demande la victoire', 'Elle remercie pour une récolte'],
                    explain: 'Exaucée, elle donne naissance à Chemouel et le consacre au service de D.ieu. Son cantique se lit à Roch Hachana.',
                    src: 'Chemouel I 1 et 2',
                    review: true
                },
                {
                    id: 'pa-modeles-5',
                    q: 'Comment les Sages appellent-ils la prière ?',
                    choices: ['« Le service du cœur »', '« Le service des mains »', '« Le pain du ciel »', '« La lumière des yeux »'],
                    explain: '« Le servir de tout votre cœur » : quel service se fait dans le cœur ? C’est la prière.',
                    src: 'Devarim 11:13 ; Ta’anit 2a',
                    review: true
                },
                {
                    id: 'pa-modeles-6',
                    q: 'Que fait le roi ’Hizkiyahou, malade, pour prier ?',
                    choices: ['Il se tourne vers le mur', 'Il monte sur le toit du palais', 'Il jeûne quarante jours', 'Il part prier au désert'],
                    explain: '« ’Hizkiyahou tourna son visage vers le mur et pria » : D.ieu lui ajoute quinze années de vie.',
                    src: 'Yecha’ya 38:2-5',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // À TABLE (arc « Ma journée ») · Choulhan Aroukh, Ora’h ’Haïm 158 à 216
        // =====================================================================================================================================
        'ta-six': {
            title: 'Les six bénédictions',
            questions: [
                {
                    id: 'ta-six-1',
                    q: 'Pourquoi dit-on une bénédiction avant de manger ?',
                    choices: [
                        'Pour reconnaître que tout vient de D.ieu',
                        'Pour que la nourriture devienne cachère',
                        'Pour avoir plus d’appétit',
                        'Seulement par politesse envers l’hôte'
                    ],
                    explain: 'Il est interdit de profiter de ce monde sans bénir D.ieu. « À l’Éternel la terre et tout ce qu’elle contient » : en bénissant, on reconnaît que tout vient de D.ieu, et l’on reçoit la permission d’en profiter.',
                    src: 'Berakhot 35a ; Téhilim 24:1',
                    review: true
                },
                {
                    id: 'ta-six-2',
                    q: 'Qu’est-ce qui distingue un fruit « de l’arbre » (Haets) d’un fruit « de la terre » (Haadama) ?',
                    choices: [
                        'L’arbre garde son tronc d’année en année',
                        'La taille de la plante, au-dessus d’un mètre',
                        'La couleur du fruit',
                        'Le prix du fruit au marché'
                    ],
                    explain: 'Une plante dont les branches restent et refleurissent chaque année est un arbre ; une plante qui repart de la racine est « de la terre ». C’est pourquoi la fraise est Haadama.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 203:2',
                    review: true
                },
                {
                    id: 'ta-six-3',
                    q: 'Quelle bénédiction dit-on sur un verre d’eau, quand on a soif ?',
                    choices: ['Chéhakol', 'Haadama', 'Aucune', 'Haguefen'],
                    explain: 'Chéhakol, comme sur toute boisson autre que le vin. Celui qui boit de l’eau sans soif, pour avaler un médicament par exemple, ne dit pas de bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 204:7',
                    review: true
                },
                {
                    id: 'ta-six-4',
                    q: 'Un plat mélange un aliment principal et un accompagnement. Sur quoi dit-on la bénédiction ?',
                    choices: [
                        'Sur l’aliment principal',
                        'Sur chaque ingrédient séparément',
                        'Sur l’ingrédient le plus cher du plat',
                        'Sur l’ingrédient le plus petit'
                    ],
                    explain: 'C’est la règle de l’essentiel et de l’accessoire (ikar et tafel) : la bénédiction de l’essentiel couvre ce qui l’accompagne.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 212:1',
                    review: true
                },
                {
                    id: 'ta-six-5',
                    q: 'Quelqu’un a dit Chéhakol sur une pomme, par erreur. Est-il quitte ?',
                    choices: [
                        'Oui, a posteriori : Chéhakol couvre tout',
                        'Non, il doit redire Haets',
                        'Seulement si la pomme était cuite',
                        'Non, il ne peut plus manger de pomme ce jour-là'
                    ],
                    explain: 'Chéhakol, « tout existe par Sa parole », vaut a posteriori pour tout aliment. De même, Haadama dit sur un fruit de l’arbre est valable, mais pas l’inverse.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 206:1',
                    review: true
                },
                {
                    id: 'ta-six-6',
                    q: 'Peut-on parler entre la bénédiction et la première bouchée ?',
                    choices: ['Non : on mange aussitôt', 'Oui, sans problème', 'Seulement pour souhaiter bon appétit', 'Seulement en hébreu'],
                    explain: 'La bénédiction se rapporte à ce que l’on va manger : on ne s’interrompt pas avant d’avoir goûté. On tient l’aliment en main en disant la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 206:3-4',
                    review: true
                }
            ]
        },

        'ta-ordre': {
            title: 'Qui passe en premier ?',
            questions: [
                {
                    id: 'ta-ordre-1',
                    type: 'ordre',
                    q: 'Plusieurs aliments sont sur la table. Remettez les bénédictions dans leur ordre de priorité.',
                    steps: ['Hamotsi', 'Mezonot', 'Haguefen', 'Haets', 'Haadama', 'Chéhakol'],
                    explain: 'Du plus précis au plus général : le pain, les céréales, le vin, les fruits de l’arbre, ceux de la terre, puis le reste. S’il y a du pain, on fait Hamotsi et il couvre le repas. Mais entre un fruit de l’arbre (Haets) et un produit de la terre (Haadama), c’est l’aliment que l’on préfère qui passe en premier.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 211 ; Yalkout Yossef 211:5',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'ta-ordre-2',
                    q: 'Quelles sont les sept espèces dont la Terre d’Israël est louée ?',
                    choices: [
                        'Blé, orge, raisin, figue, grenade, olive, datte',
                        'Blé, riz, maïs, pomme, poire, orange, citron',
                        'Orge, avoine, seigle, épeautre, blé, millet, sorgho',
                        'Raisin, olive, amande, noix, pistache, pomme, datte'
                    ],
                    explain: '« Un pays de blé et d’orge, de vigne, de figuier et de grenadier, un pays d’olivier à huile et de miel » (le miel des dattes).',
                    src: 'Devarim 8:8',
                    review: true
                },
                {
                    id: 'ta-ordre-3',
                    q: 'Deux fruits de même bénédiction, une datte et une pomme : sur lequel dit-on Haets ?',
                    choices: ['Sur la datte', 'Sur la pomme', 'Sur le plus gros des deux fruits', 'On dit deux fois Haets'],
                    explain: 'La datte est l’une des sept espèces. À bénédiction égale, un fruit des sept espèces passe d’abord ; une seule bénédiction couvre ensuite les deux.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 211:1',
                    review: true
                },
                {
                    id: 'ta-ordre-4',
                    q: 'Entre une datte et une figue, laquelle a la priorité ?',
                    choices: ['La datte', 'La figue', 'Celle qu’on préfère', 'Aucune différence entre les deux'],
                    explain: 'La datte : elle est plus proche du mot « pays ». Le verset dit deux fois « pays » : ce qui en est le plus proche passe d’abord. Olive et datte suivent le second « pays », la figue vient loin après le premier.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 211:4 ; Berakhot 41b',
                    review: true
                },
                {
                    id: 'ta-ordre-5',
                    q: 'Pendant un repas avec du pain, dit-on une bénédiction sur la viande ou les légumes ?',
                    choices: ['Non, Hamotsi les couvre', 'Oui', 'Seulement sur la viande et le poisson', 'Seulement sur les légumes'],
                    explain: 'Non : Hamotsi couvre tout ce qui fait partie du repas. Le pain est l’essentiel du repas. Le vin et les fruits du dessert, qui ne font pas partie du repas, demandent en revanche leur propre bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 174:1 et 177:1',
                    review: true
                }
            ]
        },

        'ta-finales': {
            title: 'Les bénédictions finales',
            questions: [
                {
                    id: 'ta-finales-1',
                    q: 'D’où vient l’obligation de bénir après avoir mangé du pain ?',
                    choices: ['De la Torah', 'Des Sages', 'D’une coutume des communautés de Babylone', 'Du livre des Psaumes'],
                    explain: 'De la Torah : « tu mangeras, tu te rassasieras, et tu béniras ». Le Birkat haMazon est une mitsva de la Torah quand on est rassasié ; les Sages l’ont étendue dès un kazayit de pain.',
                    src: 'Devarim 8:10 ; Berakhot 20b',
                    review: true
                },
                {
                    id: 'ta-finales-2',
                    q: 'Quelle bénédiction finale dit-on après un gâteau (Mezonot) ?',
                    choices: ['Al hami’hya', 'Boré néfachot', 'Le Birkat haMazon', 'Aucune'],
                    explain: 'Al hami’hya est une bénédiction « résumé » des trois premières du Birkat haMazon ; on la dit aussi, avec ses variantes, après le vin (al haguéfen) et les fruits des sept espèces (al ha’èts).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 208',
                    review: true
                },
                {
                    id: 'ta-finales-3',
                    q: 'Quelle bénédiction finale dit-on après une pomme ou un morceau de fromage ?',
                    choices: ['Boré néfachot', 'Al ha’èts', 'Al hami’hya', 'Le Birkat haMazon'],
                    explain: 'Après les aliments qui ne sont ni du pain, ni des sept espèces, ni des céréales, on dit Boré néfachot.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 207:1',
                    review: true
                },
                {
                    id: 'ta-finales-4',
                    q: 'Quelle quantité faut-il manger pour dire une bénédiction finale ?',
                    choices: ['Un kazayit', 'N’importe quelle quantité, même une miette', 'Un repas complet', 'Au moins un kilo'],
                    explain: 'Un kazayit, le volume d’une olive. Pour un aliment, un kazayit mangé dans le temps de manger un petit morceau de pain ; pour une boisson, un révi’it. Les équivalences en grammes varient selon les avis : on demande à son Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 210:1',
                    review: true
                },
                {
                    id: 'ta-finales-5',
                    q: 'Où dit-on le Birkat haMazon ?',
                    choices: ['À l’endroit où l’on a mangé', 'N’importe où, plus tard dans la journée', 'Seulement à la synagogue', 'Dehors'],
                    explain: 'On bénit là où l’on a mangé, assis. Celui qui est parti sans bénir revient à sa place, s’il le peut.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 183:9 et 184:1',
                    review: true
                },
                {
                    id: 'ta-finales-6',
                    q: 'Jusqu’à quand peut-on encore dire la bénédiction finale ?',
                    choices: [
                        'Tant qu’on n’a pas de nouveau faim',
                        'Jusqu’au lendemain matin',
                        'Pendant cinq minutes seulement',
                        'Jusqu’à la prière suivante de la journée'
                    ],
                    explain: 'La règle est la faim : tant qu’on ne l’a pas retrouvée, on peut bénir ; dès qu’on a de nouveau faim, même avant 72 minutes, c’est trop tard. Les 72 minutes sont une estimation pratique, surtout après un petit repas ; selon le Yalkout Yossef, celui qui est encore rassasié après 72 minutes peut encore bénir. Mieux vaut bénir sans attendre.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 184:5 ; Yalkout Yossef 184:5',
                    review: false
                }
            ]
        },

        'ta-pain': {
            title: 'Le pain et le Birkat haMazon',
            questions: [
                {
                    id: 'ta-pain-1',
                    q: 'Avant de manger le pain après Hamotsi, on a l’usage de…',
                    choices: ['Le tremper dans le sel', 'Le tremper dans le vin', 'Le couper en sept', 'Le saupoudrer de sucre'],
                    explain: 'La table est comparée à l’autel du Temple, où toute offrande était salée.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 167:5 ; Vayikra 2:13',
                    review: true
                },
                {
                    id: 'ta-pain-2',
                    q: 'Combien de bénédictions compte le Birkat haMazon ?',
                    choices: ['Quatre', 'Trois', 'Sept', 'Dix-huit'],
                    explain: 'Trois viennent de la Torah (la nourriture, la terre, Jérusalem) ; la quatrième, « Hatov véhamétiv », a été ajoutée après la tragédie de Bétar.',
                    src: 'Berakhot 48b',
                    review: true
                },
                {
                    id: 'ta-pain-3',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre la fin du repas, selon le siddour séfarade.',
                    steps: ['Mayim a’haronim', 'Le zimoun (à trois ou plus)', 'Hazan èt hakol', 'Al haarets véal hamazon', 'Boné Yerouchalayim', 'Hatov véhamétiv'],
                    explain: 'On se lave le bout des doigts, on s’invite à bénir si l’on est trois, puis les quatre bénédictions : la nourriture, la terre, Jérusalem, la bonté de D.ieu.',
                    src: 'Siddour Edot haMizra’h (Birkat haMazon) ; Berakhot 48b',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ta-pain-4',
                    q: 'Selon l’usage séfarade, les mayim a’haronim (eau de la fin du repas) sont-ils obligatoires ?',
                    choices: ['Oui, strictement', 'Non', 'Seulement le Chabbat et les fêtes', 'Seulement pour les Cohanim'],
                    explain: 'Oui, selon le Choulhan Aroukh et la Kabbale. Maran les présente comme une obligation ; les séfarades y sont très attentifs. Beaucoup d’ashkénazes s’en montrent moins stricts aujourd’hui.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 181:1 ; ’Houlin 105a',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ta-pain-5',
                    q: 'À partir de combien d’hommes fait-on le zimoun, l’invitation à bénir ?',
                    choices: ['Trois', 'Deux, s’ils ont mangé du pain', 'Dix seulement, comme un minyan', 'Sept'],
                    explain: 'Trois ; à dix, on ajoute « Elohénou ». Trois hommes qui ont mangé ensemble s’invitent à bénir ; à dix, on mentionne le Nom de D.ieu : « Bénissons notre D.ieu dont nous avons mangé ».',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 192:1 ; Berakhot 45a',
                    review: true
                },
                {
                    id: 'ta-pain-6',
                    q: 'Des gâteaux (Mezonot) mangés en grande quantité, comme un vrai repas : quelle bénédiction ?',
                    choices: [
                        'Hamotsi et le Birkat haMazon, comme pour du pain',
                        'Mezonot et Al hami’hya, quelle que soit la quantité',
                        'Chéhakol',
                        'Aucune'
                    ],
                    explain: 'Celui qui en fait la base d’un repas (kéviat séouda) les traite comme du pain : ablution, Hamotsi et Birkat haMazon. La quantité exacte se demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 168:6',
                    review: true
                },
                {
                    id: 'ta-pain-7',
                    q: 'Comment répond-on après sa propre bénédiction « Boné Yerouchalayim » ?',
                    choices: ['On dit « amen » à voix basse', 'On ne dit rien', 'On dit « Baroukh hou »', 'On chante Hatikva'],
                    explain: 'C’est la seule bénédiction après laquelle on répond amen à sa propre bénédiction : elle clôt la partie qui vient de la Torah. Le siddour séfarade le note.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 188:1 ; Berakhot 45b ; Siddour Edot haMizra’h',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // L’ÉTUDE ET LE SOIR (arc « Ma journée ») · Choulhan Aroukh, Yoré Dé’a 245, 246 et 282 ; Ora’h ’Haïm 235, 239 et 285
        // =====================================================================================================================================
        'et-etude': {
            title: 'L’obligation d’étudier',
            questions: [
                {
                    id: 'et-etude-1',
                    q: 'D’où vient l’obligation d’étudier la Torah ?',
                    choices: ['Du Chéma', 'Des Prophètes', 'D’une coutume récente des communautés', 'D’une loi réservée aux rabbins'],
                    explain: 'Du Chéma : « tu les enseigneras à tes enfants et tu en parleras ». Chacun doit étudier lui-même et enseigner à ses enfants. La Michna conclut : « l’étude de la Torah équivaut à toutes les autres mitsvot », car elle mène à les accomplir.',
                    src: 'Devarim 6:7 ; Michna Péa 1:1 ; Choulhan Aroukh, Yoré Dé’a 246:1',
                    review: true
                },
                {
                    id: 'et-etude-2',
                    q: 'Celui qui travaille toute la journée est-il dispensé d’étudier ?',
                    choices: [
                        'Non : il fixe des moments d’étude',
                        'Oui, complètement, toute la semaine',
                        'Oui, sauf le Chabbat',
                        'Seulement s’il est riche'
                    ],
                    explain: 'Chacun, riche ou pauvre, jeune ou âgé, fixe des temps d’étude. Le Talmud dit qu’au jugement on demande : « As-tu fixé des moments pour la Torah ? »',
                    src: 'Choulhan Aroukh, Yoré Dé’a 246:1 ; Chabbat 31a',
                    review: true
                },
                {
                    id: 'et-etude-3',
                    q: 'Qui a l’obligation d’enseigner la Torah à un enfant ?',
                    choices: ['Son père, en premier lieu', 'Seulement l’école', 'Seulement le rabbin de la ville', 'Personne avant la bar-mitsva'],
                    explain: 'Le père doit enseigner à son fils, ou lui payer un maître. Tout Israël porte aussi la responsabilité d’ouvrir des écoles.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 245:1 ; Kiddouchin 29a',
                    review: true
                },
                {
                    id: 'et-etude-4',
                    q: 'Les femmes étudient-elles la Torah ?',
                    choices: [
                        'Elles étudient les lois qu’elles pratiquent',
                        'Non, jamais, d’aucune façon',
                        'Seulement le Chabbat, à la synagogue',
                        'Exactement comme les hommes, avec la même obligation'
                    ],
                    explain: 'Elles ne sont pas soumises à l’obligation générale d’étude, mais doivent connaître les lois qui les concernent ; et elles ont un grand mérite à aider à l’étude de leur mari et de leurs enfants.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 246:6 et le Rama ; Berakhot 17a',
                    review: true
                },
                {
                    id: 'et-etude-5',
                    q: 'Que fait-on chaque semaine avec la paracha (« chnayim mikra véé’had targoum ») ?',
                    choices: [
                        'On la lit deux fois, et une fois traduite',
                        'On l’écoute une fois à la synagogue, c’est tout',
                        'On l’apprend par cœur',
                        'On la recopie à la main'
                    ],
                    explain: 'Chacun lit la paracha de la semaine, deux fois le texte et une fois le Targoum Onkelos ; Rachi peut remplacer le Targoum. On termine de préférence avant le repas du Chabbat midi.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 285:1-2 ; Berakhot 8a',
                    review: true
                },
                {
                    id: 'et-etude-6',
                    q: 'Que conseille Pirké Avot pour bien étudier ?',
                    choices: [
                        '« Acquiers-toi un compagnon »',
                        '« Étudie seul, en silence »',
                        '« N’étudie que le jour du Chabbat »',
                        '« Étudie seulement ce qui est facile »'
                    ],
                    explain: '« Fais-toi un maître, acquiers-toi un compagnon. » En étudiant à deux, on se pose des questions et l’on comprend mieux.',
                    src: 'Pirké Avot 1:6 ; Ta’anit 7a',
                    review: true
                },
                {
                    id: 'et-etude-7',
                    q: 'Celui qui n’a lu que le Chéma le matin et le soir a-t-il étudié la Torah ?',
                    choices: [
                        'Il a rempli le minimum',
                        'Non, cela ne compte pas du tout',
                        'Oui, il n’a plus rien à faire',
                        'Seulement s’il l’a dit en araméen'
                    ],
                    explain: 'Il a rempli le minimum, mais chacun doit faire plus selon ses forces. Le Talmud dit que même le Chéma du matin et du soir accomplit « que ce livre ne quitte pas ta bouche » ; mais il ajoute qu’il ne faut pas l’enseigner aux ignorants, pour qu’ils ne s’en contentent pas.',
                    src: 'Mena’hot 99b ; Yehochoua 1:8',
                    review: true
                }
            ]
        },

        'et-livres': {
            title: 'Respecter les livres saints',
            questions: [
                {
                    id: 'et-livres-1',
                    q: 'Comment pose-t-on un livre saint ?',
                    choices: [
                        'À l’endroit, jamais à l’envers ni par terre',
                        'N’importe comment, tant qu’il est fermé',
                        'Toujours ouvert',
                        'Sous un oreiller'
                    ],
                    explain: 'Un livre de Torah se traite avec honneur : on ne le retourne pas, on ne le pose pas par terre ni sur un banc où l’on s’assoit.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 282 ; Kitsour Choulhan Aroukh 28',
                    review: true
                },
                {
                    id: 'et-livres-2',
                    q: 'Quand on empile des livres, lequel met-on au-dessus ?',
                    choices: ['Le ’Houmach', 'Le Talmud', 'Le plus gros, sans autre règle', 'Le livre le plus récent'],
                    explain: 'Le ’Houmach (Torah) au-dessus des Prophètes et des Écrits, puis du Talmud. Ce qui est plus saint est placé plus haut : la Torah écrite au-dessus du reste du Tanakh, celui-ci au-dessus des livres de la Torah orale.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 282:19 ; Méguila 27a',
                    review: true
                },
                {
                    id: 'et-livres-3',
                    q: 'Un livre saint est tombé par terre. Que fait-on, selon l’usage ?',
                    choices: ['On le ramasse et on l’embrasse', 'On le laisse', 'On le jette', 'On jeûne toute la journée'],
                    explain: 'On le ramasse et on l’embrasse, par respect. Pour un séfer Torah tombé, il existe un usage de jeûner, y compris pour ceux qui ont vu la chute ; ce n’est pas une obligation uniforme (Rav Ovadia Yossef conseille de donner de la tsédaka si le jeûne est difficile) : on demande à son Rav.',
                    src: 'Kitsour Choulhan Aroukh 28:9 et 28:12 ; ’Aroukh haChoulhan, Yoré Dé’a 282:8',
                    review: false
                },
                {
                    id: 'et-livres-4',
                    q: 'Que fait-on d’un livre saint trop abîmé pour servir ?',
                    choices: ['On le dépose dans une guéniza', 'On le jette à la poubelle', 'On le brûle avec respect', 'On le recycle avec le papier'],
                    explain: 'Les textes qui contiennent des paroles de Torah ou le Nom divin ne se détruisent pas : on les dépose dans une guéniza, puis ils sont enterrés.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 282 ; Méguila 26b',
                    review: true
                },
                {
                    id: 'et-livres-5',
                    q: 'Que fait-on quand on porte un séfer Torah devant nous ?',
                    choices: ['On se lève', 'On reste assis', 'On sort de la synagogue', 'On applaudit'],
                    explain: 'On se lève devant un séfer Torah, comme devant un sage, jusqu’à ce qu’il soit posé ou qu’il ait disparu à nos yeux.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 282:2 ; Kiddouchin 33b',
                    review: true
                },
                {
                    id: 'et-livres-6',
                    q: 'Peut-on réfléchir à des paroles de Torah dans les toilettes ?',
                    choices: ['Non : on n’y pense pas à la Torah', 'Oui, c’est même recommandé', 'Seulement en lisant un livre', 'Seulement le Chabbat'],
                    explain: 'Dans les toilettes et la salle de bains, on évite toute parole et toute pensée de Torah, et l’on n’y entre pas avec un livre saint découvert.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 85:2 ; Chabbat 150a',
                    review: true
                }
            ]
        },

        'et-coucher': {
            title: 'Arvit et le Chéma du coucher',
            questions: [
                {
                    id: 'et-coucher-1',
                    q: 'Jusqu’à quand dit-on, idéalement, le Chéma d’Arvit ?',
                    choices: [
                        'Avant le milieu de la nuit (’hatsot)',
                        'Avant le coucher du soleil',
                        'Avant l’aube, sans préférence',
                        'Avant 20 heures'
                    ],
                    explain: 'Le Chéma du soir se dit après la sortie des étoiles. La Torah permet toute la nuit, mais les Sages ont fixé la limite à ’hatsot, pour qu’on ne remette pas à plus tard. A posteriori, on peut le dire jusqu’à l’aube.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 235:3 ; Berakhot 2a et 4b',
                    review: true
                },
                {
                    id: 'et-coucher-2',
                    q: 'Pourquoi lit-on encore le Chéma au moment de se coucher ?',
                    choices: [
                        'Pour être protégé la nuit',
                        'Parce que le Chéma d’Arvit ne compte pas',
                        'Pour s’endormir plus vite',
                        'Seulement pour les enfants'
                    ],
                    explain: 'Même celui qui a déjà dit le Chéma d’Arvit le redit au lit : le Talmud le décrit comme une protection, « comme une épée à double tranchant ».',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 239:1 ; Berakhot 5a',
                    review: true
                },
                {
                    id: 'et-coucher-3',
                    q: 'Que dit-on avant le Chéma du coucher, dans le siddour séfarade ?',
                    choices: [
                        '« Ribono chel ’olam, haréni mo’hel »',
                        'Le Hallel complet, à voix basse',
                        'Les dix commandements du Sinaï',
                        'Le Kaddich des endeuillés'
                    ],
                    explain: 'On pardonne à tous ceux qui nous ont fait du tort. Avant de dormir, on pardonne de tout cœur, en paroles comme en actes. Le Talmud promet de longs jours à celui qui ne se couche pas avec de la rancune.',
                    src: 'Siddour Edot haMizra’h (Chéma du coucher) ; Méguila 28a',
                    review: true
                },
                {
                    id: 'et-coucher-4',
                    q: 'Quelle bénédiction dit-on sur le sommeil ?',
                    choices: ['« Hamapil »', '« Modé ani »', '« Hachkivénou » seulement', '« Chéhé’héyanou »'],
                    explain: '« … qui fait tomber les liens du sommeil sur mes yeux, et l’assoupissement sur mes paupières ». Après Hamapil, on évite de parler jusqu’à s’endormir ; s’il le faut vraiment, on peut boire, ou dire Acher yatsar.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 239:1 ; Berakhot 60b ; Siddour Edot haMizra’h',
                    review: true
                },
                {
                    id: 'et-coucher-5',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre le Chéma du coucher, selon le siddour séfarade.',
                    steps: ['« Ribono chel ’olam, haréni mo’hel »', 'La bénédiction Hamapil', 'Le Chéma', '« Yochev béssèter ’elyon » (psaume 91)', '« Béyadkha afkid rou’hi »'],
                    explain: 'Les séfarades disent Hamapil au début, avant le Chéma ; beaucoup d’ashkénazes la disent à la fin, juste avant de s’endormir.',
                    src: 'Siddour Edot haMizra’h (Chéma du coucher) ; Choulhan Aroukh, Ora’h ’Haïm 239:1',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'et-coucher-6',
                    q: 'Selon le siddour séfarade, que fait celui qui se couche après le milieu de la nuit ?',
                    choices: [
                        'Il dit Hamapil sans le Nom divin',
                        'Il ne dit plus le Chéma du coucher',
                        'Il dit deux fois Hamapil',
                        'Il attend le matin'
                    ],
                    explain: 'Le siddour indique de dire Hamapil « sans le Nom et sans la royauté » après ’hatsot, et de s’efforcer de dire le Chéma du coucher avant.',
                    src: 'Siddour Edot haMizra’h (Chéma du coucher) ; Rav Pé’alim',
                    review: true,
                    rite: 'sefarade'
                }
            ]
        },

        // =====================================================================================================================================
        // ACCUEILLIR CHABBAT (arc « Chabbat ») · Choulhan Aroukh, Ora’h ’Haïm 242 à 300
        // =====================================================================================================================================
        'cha-prepa': {
            title: 'Préparer Chabbat',
            questions: [
                {
                    id: 'cha-prepa-1',
                    q: 'Quels sont les deux mots de la Torah pour le Chabbat, dans les deux versions des dix commandements ?',
                    choices: ['« Souviens-toi » et « garde »', '« Repose-toi » et « mange »', '« Prie » et « étudie »', '« Allume » et « éteins »'],
                    explain: '« Souviens-toi » (zakhor) et « garde » (chamor). « Souviens-toi du jour du Chabbat » (Chemot) et « Garde le jour du Chabbat » (Devarim) : les mitsvot à faire et les interdits à respecter. Les Sages disent qu’ils ont été prononcés en une seule parole.',
                    src: 'Chemot 20:8 ; Devarim 5:12 ; Chevouot 20b',
                    review: true
                },
                {
                    id: 'cha-prepa-2',
                    q: 'Celui qui a des gens pour l’aider doit-il lui-même préparer quelque chose pour Chabbat ?',
                    choices: ['Oui, c’est un honneur', 'Non', 'Seulement s’il est rabbin', 'Seulement pour les fêtes'],
                    explain: 'Oui : c’est un honneur de préparer Chabbat de ses propres mains. Le Talmud raconte que de grands Sages coupaient eux-mêmes le bois ou salaient le poisson pour Chabbat. Chacun fait au moins une chose de ses mains.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 250:1 ; Kiddouchin 41a ; Chabbat 119a',
                    review: true
                },
                {
                    id: 'cha-prepa-3',
                    q: 'Que fait-on, selon l’usage, le vendredi en l’honneur de Chabbat ?',
                    choices: [
                        'On se lave et l’on se prépare',
                        'On jeûne jusqu’au soir',
                        'On reste à la synagogue toute la journée',
                        'Rien de particulier'
                    ],
                    explain: 'On se lave, on se coupe les ongles et l’on met des habits de Chabbat. On se lave à l’eau chaude, on se coupe les ongles et les cheveux si besoin, et l’on garde des vêtements propres et beaux pour Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 260:1 et 262:2',
                    review: true
                },
                {
                    id: 'cha-prepa-4',
                    q: 'Quand commence Chabbat ?',
                    choices: ['Le vendredi au coucher du soleil', 'Le samedi matin, à l’aube', 'Le vendredi à minuit', 'Le vendredi à midi'],
                    explain: 'Chabbat commence au coucher du soleil ; on l’accueille un peu plus tôt (tossefet Chabbat). L’heure de l’allumage, pour le lieu choisi, est dans l’écran Zmanim.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 261:2 ; Yoma 81b',
                    review: true
                },
                {
                    id: 'cha-prepa-5',
                    q: 'Qui a composé le chant « Lekha dodi », qui accueille Chabbat comme une fiancée ?',
                    choices: ['Rabbi Chlomo Alkabets', 'Le roi David, dans les Psaumes', 'Rabbi Yehouda haLévi, en Espagne', 'Le Baal Chem Tov'],
                    explain: 'Rabbi Chlomo Alkabets, à Safed. Les kabbalistes de Safed, au XVIe siècle, sortaient dans les champs pour accueillir Chabbat ; « Lekha dodi » est né là. Ses initiales forment le nom de l’auteur.',
                    src: 'Chabbat 119a ; siddour (Kabbalat Chabbat)',
                    review: true
                },
                {
                    id: 'cha-prepa-6',
                    q: 'Comment bénit-on ses fils le vendredi soir, selon l’usage ?',
                    choices: [
                        '« Comme Éfraïm et Ménaché »',
                        '« Comme Avraham et Its’hak, nos pères »',
                        '« Sois fort comme un lion »',
                        'On ne bénit pas les enfants'
                    ],
                    explain: '« Que D.ieu te rende comme Éfraïm et Ménaché », puis la bénédiction des Cohanim. C’est la bénédiction de Ya’akov à ses petits-fils ; pour les filles : « comme Sarah, Rivka, Ra’hel et Léa ».',
                    src: 'Béréchit 48:20 ; Siddour Edot haMizra’h (Birkat habanim)',
                    review: true
                }
            ]
        },

        'cha-bougies': {
            title: 'Les bougies',
            questions: [
                {
                    id: 'cha-bougies-1',
                    q: 'À qui revient en premier la mitsva d’allumer les bougies de Chabbat ?',
                    choices: ['À la femme de la maison', 'Au plus jeune enfant', 'Au rabbin', 'Au voisin'],
                    explain: 'La femme, qui veille sur la maison, allume pour toute la famille. Un homme qui vit seul allume lui-même.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 263:2-3 ; Chabbat 31b',
                    review: true
                },
                {
                    id: 'cha-bougies-2',
                    q: 'Pourquoi allume-t-on des lumières le vendredi soir ?',
                    choices: [
                        'Pour la paix de la maison',
                        'Pour se réchauffer pendant la nuit',
                        'Pour lire la Torah toute la nuit',
                        'En souvenir de ’Hanouka'
                    ],
                    explain: 'La lumière évite de trébucher et de se disputer dans l’obscurité : le Talmud y voit la paix du foyer (chalom bayit) et l’honneur du repas de Chabbat.',
                    src: 'Chabbat 23b et 25b ; Choulhan Aroukh, Ora’h ’Haïm 263:1',
                    review: true
                },
                {
                    id: 'cha-bougies-3',
                    q: 'Selon l’usage séfarade, quand dit-on la bénédiction sur les bougies ?',
                    choices: [
                        'Avant d’allumer',
                        'Après avoir allumé, en se couvrant les yeux',
                        'Le lendemain matin',
                        'Pendant le Kiddouch'
                    ],
                    explain: 'Comme pour toute mitsva, les séfarades bénissent avant d’agir : le siddour séfarade place la bénédiction avant l’allumage. Les ashkénazes allument d’abord, puis bénissent en se couvrant les yeux.',
                    src: 'Siddour Edot haMizra’h (allumage des bougies) ; Choulhan Aroukh, Ora’h ’Haïm 263:5 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'cha-bougies-4',
                    q: 'Comment se termine la bénédiction des bougies de Chabbat, dans le siddour séfarade ?',
                    choices: ['« … léhadlik ner chel Chabbat »', '« … léhadlik ner ’Hanouka »', '« … chéhé’héyanou »', '« … bessamim »'],
                    explain: '« Béni sois-Tu… qui nous as ordonné d’allumer la lumière de Chabbat. » Pour ’Hanouka, au contraire, le siddour séfarade dit « ner ’Hanouka », sans « chel ».',
                    src: 'Siddour Edot haMizra’h (allumage des bougies)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'cha-bougies-5',
                    q: 'Combien de bougies allume-t-on au minimum ?',
                    choices: ['Deux, pour « souviens-toi » et « garde »', 'Une seule', 'Sept', 'Autant que de personnes à table, obligatoirement'],
                    explain: 'L’usage est d’en allumer au moins deux. Beaucoup en ajoutent, par exemple une pour chaque enfant.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 263:1 et le Rama',
                    review: true
                },
                {
                    id: 'cha-bougies-6',
                    q: 'Après avoir allumé les bougies, la femme peut-elle encore faire un travail interdit le Chabbat ?',
                    choices: ['Non, sauf condition préalable', 'Oui', 'Oui, jusqu’au Kiddouch du soir', 'Oui, jusqu’à minuit'],
                    explain: 'En principe, en allumant, elle accueille Chabbat. Si elle a fait une condition avant l’allumage, elle peut encore faire un travail interdit (par exemple conduire à la synagogue) ; l’idéal reste d’accueillir Chabbat à l’allumage. Les autres membres de la famille peuvent terminer jusqu’au coucher du soleil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 263:10 ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        'cha-kiddouch': {
            title: 'Le Kiddouch',
            questions: [
                {
                    id: 'cha-kiddouch-1',
                    q: 'D’où vient la mitsva du Kiddouch ?',
                    choices: [
                        'De « Souviens-toi du jour du Chabbat »',
                        'D’une coutume des kabbalistes de Safed',
                        'Du livre d’Esther',
                        'Des lois du Temple seulement'
                    ],
                    explain: 'On « se souvient » de Chabbat en le sanctifiant par la parole, à son entrée ; les Sages ont institué de le faire sur une coupe de vin.',
                    src: 'Chemot 20:8 ; Pessa’him 106a',
                    review: true
                },
                {
                    id: 'cha-kiddouch-2',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre le Kiddouch du vendredi soir, selon le siddour séfarade.',
                    steps: ['« Vayekhoulou »', '« Savri maranan »', 'Boré péri haguéfen', 'Mekadech haChabbat', 'S’asseoir et boire'],
                    explain: 'On témoigne que D.ieu a créé le monde et s’est reposé le septième jour, puis on bénit le vin et le jour, et l’on boit assis.',
                    src: 'Siddour Edot haMizra’h (Kiddouch du soir) ; Béréchit 2:1-3',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'cha-kiddouch-3',
                    q: 'Les femmes ont-elles l’obligation du Kiddouch ?',
                    choices: ['Oui, comme les hommes', 'Non', 'Seulement si elles vivent seules', 'Seulement le Kiddouch du samedi midi'],
                    explain: 'Oui : qui doit « garder » Chabbat doit aussi s’en « souvenir ». Les femmes sont tenues aux interdits de Chabbat (« garde ») ; les Sages en déduisent qu’elles sont aussi tenues au Kiddouch (« souviens-toi »).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 271:2 ; Berakhot 20b',
                    review: true
                },
                {
                    id: 'cha-kiddouch-4',
                    q: 'Pourquoi couvre-t-on les pains pendant le Kiddouch ?',
                    choices: [
                        'En souvenir de la manne',
                        'Pour qu’ils restent chauds jusqu’au repas',
                        'Pour les protéger des mouches',
                        'Parce qu’on ne doit pas les voir le Chabbat'
                    ],
                    explain: 'En souvenir de la manne, couverte de rosée, et pour ne pas « faire honte » au pain. Le pain, qui d’habitude passe avant le vin, attend son tour ; et la manne était entre deux couches de rosée.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 271:9 ; Tour 271',
                    review: true
                },
                {
                    id: 'cha-kiddouch-5',
                    q: 'Où doit avoir lieu le Kiddouch ?',
                    choices: [
                        'Là où l’on prend le repas',
                        'N’importe où dans la maison',
                        'À la synagogue seulement',
                        'Dehors, devant la porte'
                    ],
                    explain: '« Pas de Kiddouch sans repas » : on fait le Kiddouch là où l’on va manger, pour le relier à la séouda.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 273:1 ; Pessa’him 101a',
                    review: true
                },
                {
                    id: 'cha-kiddouch-6',
                    q: 'Peut-on manger ou boire avant le Kiddouch du vendredi soir ?',
                    choices: ['Non', 'Oui', 'Seulement des fruits', 'Seulement du café'],
                    explain: 'Une fois Chabbat commencé, on ne mange ni ne boit avant d’avoir fait le Kiddouch.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 271:4',
                    review: true
                },
                {
                    id: 'cha-kiddouch-7',
                    q: 'On n’a pas de vin le vendredi soir. Sur quoi fait-on le Kiddouch ?',
                    choices: ['Sur le pain (les deux pains)', 'Sur l’eau', 'On ne fait pas de Kiddouch', 'Sur un fruit'],
                    explain: 'Le soir, sans vin ni jus de raisin, on fait le Kiddouch sur le pain : on dit Hamotsi à la place de Boré péri haguéfen.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 272:9',
                    review: true
                }
            ]
        },

        'cha-repas': {
            title: 'Les repas',
            questions: [
                {
                    id: 'cha-repas-1',
                    q: 'Combien de repas prend-on le Chabbat ?',
                    choices: ['Trois', 'Deux', 'Un', 'Quatre, obligatoirement'],
                    explain: 'Le vendredi soir, le samedi midi, et la séouda chlichit l’après-midi. La Torah dit trois fois « aujourd’hui » à propos de la manne de Chabbat.',
                    src: 'Chemot 16:25 ; Chabbat 117b ; Choulhan Aroukh, Ora’h ’Haïm 291:1',
                    review: true
                },
                {
                    id: 'cha-repas-2',
                    q: 'Pourquoi met-on deux pains entiers (le’hem michné) sur la table ?',
                    choices: [
                        'En souvenir de la double part de manne tombée le vendredi',
                        'Parce qu’il y a deux repas',
                        'Pour en donner un aux invités',
                        'Pour les deux tables de la Loi, sans autre raison'
                    ],
                    explain: 'La veille de Chabbat, la manne tombait en double, et il n’en tombait pas le Chabbat.',
                    src: 'Chemot 16:22-26 ; Choulhan Aroukh, Ora’h ’Haïm 274:1',
                    review: true
                },
                {
                    id: 'cha-repas-3',
                    q: 'À partir de quand peut-on prendre la séouda chlichit ?',
                    choices: [
                        'L’après-midi, après midi et demi',
                        'Dès le matin, après la prière',
                        'Seulement après la sortie de Chabbat',
                        'Seulement avant midi'
                    ],
                    explain: 'Le troisième repas se prend l’après-midi ; l’usage est de le faire après la prière de Min’ha. Selon Maran, on le fait de préférence avec du pain.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 291:2 et 291:5',
                    review: true
                },
                {
                    id: 'cha-repas-4',
                    q: 'Comment le prophète Isaïe appelle-t-il le Chabbat ?',
                    choices: ['« Un délice » (oneg)', '« Un fardeau »', '« Un jeûne »', '« Une fête des lumières »'],
                    explain: '« Si tu appelles le Chabbat un délice… » : bons plats, viande et vin selon ses moyens, repos et joie font partie de la mitsva.',
                    src: 'Yecha’ya 58:13 ; Choulhan Aroukh, Ora’h ’Haïm 242:1',
                    review: true
                },
                {
                    id: 'cha-repas-5',
                    q: 'Que recommande Pirké Avot pour un repas ?',
                    choices: [
                        'D’y dire des paroles de Torah',
                        'De manger en silence',
                        'De manger debout',
                        'De ne pas avoir d’invités'
                    ],
                    explain: '« Trois qui ont mangé à une même table et y ont dit des paroles de Torah, c’est comme s’ils avaient mangé à la table de D.ieu. » Le Chabbat s’y prête particulièrement, avec les chants (zemirot).',
                    src: 'Pirké Avot 3:3',
                    review: true
                },
                {
                    id: 'cha-repas-6',
                    q: 'Peut-on jeûner le Chabbat ?',
                    choices: ['Non, c’est un délice', 'Oui, librement', 'Seulement le matin', 'Seulement l’été, quand il fait chaud'],
                    explain: 'Non : c’est un jour de délice. On ne jeûne pas le Chabbat ; seul Kippour, quand il tombe un Chabbat, se jeûne quand même. Un jeûne public qui tombe un Chabbat est repoussé.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 288:1',
                    review: true
                }
            ]
        },

        'cha-jour': {
            title: 'Un jour à part',
            questions: [
                {
                    id: 'cha-jour-1',
                    q: 'Peut-on parler de ses affaires le Chabbat ?',
                    choices: ['On évite d’en parler', 'Oui, sans aucune restriction', 'Seulement par écrit, sur un papier', 'Seulement en hébreu'],
                    explain: '« … en t’abstenant de faire tes affaires et de tenir des propos ordinaires » : on ne prépare pas la semaine, on ne parle pas de ce qu’on achètera.',
                    src: 'Yecha’ya 58:13 ; Choulhan Aroukh, Ora’h ’Haïm 307:1',
                    review: true
                },
                {
                    id: 'cha-jour-2',
                    q: 'Comment marche-t-on le Chabbat ?',
                    choices: [
                        'Tranquillement, sans courir',
                        'En courant, pour gagner du temps',
                        'Seulement en voiture, pour les longs trajets',
                        'On ne sort pas de chez soi'
                    ],
                    explain: 'Le pas du Chabbat n’est pas celui de la semaine ; on peut courir pour aller à la synagogue ou faire une mitsva.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 301:1 ; Chabbat 113a',
                    review: true
                },
                {
                    id: 'cha-jour-3',
                    q: 'Combien de personnes monte-t-on à la Torah le Chabbat matin ?',
                    choices: ['Sept, au moins', 'Trois', 'Quatre', 'Une seule'],
                    explain: 'Trois les jours de semaine, quatre à Roch ’Hodech, cinq aux fêtes, six à Kippour, sept le Chabbat ; on ajoute le maftir.',
                    src: 'Méguila 21a ; Choulhan Aroukh, Ora’h ’Haïm 282:1',
                    review: true
                },
                {
                    id: 'cha-jour-4',
                    q: 'Jusqu’où peut-on marcher le Chabbat hors de la ville ?',
                    choices: ['2 000 coudées', 'Sans limite, si l’on reste à pied', '100 mètres', 'Jusqu’à la ville voisine'],
                    explain: '2 000 coudées, environ un kilomètre. « Que personne ne sorte de son lieu le septième jour » : au-delà de la ville, on ne marche pas plus de 2 000 coudées (le téhoum).',
                    src: 'Chemot 16:29 ; Choulhan Aroukh, Ora’h ’Haïm 396:1',
                    review: true
                },
                {
                    id: 'cha-jour-5',
                    q: 'Quelle prière s’ajoute le Chabbat matin, après la lecture de la Torah ?',
                    choices: ['Moussaf', 'Né’ila', 'Les Seli’hot', 'Le Hallel'],
                    explain: 'Moussaf, « l’ajout », rappelle le sacrifice supplémentaire offert au Temple le Chabbat.',
                    src: 'Bamidbar 28:9-10 ; Choulhan Aroukh, Ora’h ’Haïm 286',
                    review: true
                },
                {
                    id: 'cha-jour-6',
                    q: 'Comment la Torah appelle-t-elle le Chabbat entre D.ieu et Israël ?',
                    choices: ['« Un signe, une alliance éternelle »', '« Un jour de deuil »', '« Un jour comme les autres »', '« Une fête de la moisson »'],
                    explain: '« Les enfants d’Israël garderont le Chabbat… une alliance éternelle ; entre Moi et les enfants d’Israël, c’est un signe pour toujours. »',
                    src: 'Chemot 31:16-17',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LA CRÉATION ET LE CHABBAT (rattachée à Accueillir Chabbat)
        // =====================================================================================================================================
        'cr-jours': {
            title: 'Les six jours',
            questions: [
                {
                    id: 'cr-jours-1',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre les six jours de la Création.',
                    steps: ['La lumière', 'Le firmament', 'La terre sèche et les plantes', 'Le soleil, la lune et les étoiles', 'Les poissons et les oiseaux', 'Les animaux et l’homme'],
                    explain: 'Les trois premiers jours préparent les espaces, les trois suivants les peuplent ; au septième, D.ieu cesse.',
                    src: 'Béréchit 1',
                    review: true
                },
                {
                    id: 'cr-jours-2',
                    q: 'Quel jour l’homme est-il créé ?',
                    choices: ['Le sixième', 'Le premier', 'Le quatrième', 'Le septième'],
                    explain: 'L’homme est créé en dernier, le sixième jour, quand tout est prêt pour lui.',
                    src: 'Béréchit 1:26-31 ; Sanhédrin 38a',
                    review: true
                },
                {
                    id: 'cr-jours-3',
                    q: 'Que fait D.ieu le septième jour, selon « Vayekhoulou » ?',
                    choices: ['Il cesse Son œuvre et le sanctifie', 'Il crée l’homme à Son image', 'Il crée la lumière', 'Il donne la Torah'],
                    explain: 'C’est ce passage que l’on dit au Kiddouch : en gardant Chabbat, on témoigne que D.ieu a créé le monde.',
                    src: 'Béréchit 2:1-3',
                    review: true
                },
                {
                    id: 'cr-jours-4',
                    q: 'Pourquoi la journée juive commence-t-elle le soir ?',
                    choices: [
                        'Parce que le soir vient d’abord',
                        'Parce que le Temple ouvrait le soir',
                        'Par simple commodité',
                        'Parce que la lune est créée avant le soleil'
                    ],
                    explain: '« Il y eut un soir, il y eut un matin » : le soir vient d’abord. Chaque jour de la Création se termine par « il y eut un soir, il y eut un matin » : c’est pourquoi Chabbat et les fêtes commencent la veille au soir.',
                    src: 'Béréchit 1:5 ; Berakhot 2a',
                    review: true
                },
                {
                    id: 'cr-jours-5',
                    q: 'Comment le Talmud décrit-il le Chabbat ?',
                    choices: ['Un soixantième du monde futur', 'Un jour de tristesse et de jeûne', 'Un jour ordinaire, sans plus', 'Une simple coutume'],
                    explain: 'Le Chabbat donne un avant-goût du monde à venir, « le jour qui sera tout entier Chabbat ».',
                    src: 'Berakhot 57b',
                    review: true
                }
            ]
        },

        'cr-torah': {
            title: 'Le Chabbat dans la Torah',
            questions: [
                {
                    id: 'cr-torah-1',
                    q: 'Comment la manne apprend-elle le Chabbat aux Hébreux dans le désert ?',
                    choices: [
                        'Elle tombe en double le vendredi',
                        'Elle tombe sept fois le jour du Chabbat',
                        'Elle devient amère le Chabbat',
                        'Elle ne tombe que le Chabbat'
                    ],
                    explain: 'Le vendredi elle tombe en double, et le Chabbat il n’en tombe pas. Avant même le Sinaï, le peuple apprend à préparer Chabbat la veille et à ne pas sortir ramasser le septième jour.',
                    src: 'Chemot 16:22-30',
                    review: true
                },
                {
                    id: 'cr-torah-2',
                    q: 'D’où viennent les 39 travaux interdits le Chabbat ?',
                    choices: [
                        'Des travaux nécessaires à la construction du Michkan',
                        'D’une liste écrite dans les dix commandements',
                        'Des travaux des esclaves en Égypte',
                        'Des lois du roi David'
                    ],
                    explain: 'La Torah place l’ordre de garder Chabbat juste avant la construction du Michkan : les Sages en déduisent que les travaux du Michkan sont ceux qu’on ne fait pas le Chabbat.',
                    src: 'Chemot 35:1-3 ; Chabbat 49b ; Michna Chabbat 7:2',
                    review: true
                },
                {
                    id: 'cr-torah-3',
                    q: 'Quelle raison du Chabbat donnent les dix commandements dans le livre de Devarim ?',
                    choices: ['La sortie d’Égypte', 'La Création du monde en six jours', 'Le don de la manne dans le désert', 'La construction du Temple'],
                    explain: 'Dans Chemot, la Création ; dans Devarim, la sortie d’Égypte : un esclave ne choisit pas son repos, un homme libre le peut. Le Kiddouch mentionne les deux.',
                    src: 'Chemot 20:11 ; Devarim 5:15',
                    review: true
                },
                {
                    id: 'cr-torah-4',
                    q: 'Quel interdit la Torah mentionne-t-elle explicitement pour le Chabbat, à propos du feu ?',
                    choices: [
                        '« Vous n’allumerez pas de feu »',
                        '« Vous n’éteindrez pas le soleil »',
                        '« Vous ne mangerez pas de pain levé »',
                        '« Vous ne chanterez pas »'
                    ],
                    explain: '« Vous n’allumerez pas de feu dans toutes vos demeures le jour du Chabbat. » C’est l’un des rares travaux nommés dans la Torah ; d’où l’usage de préparer à l’avance la lumière et les plats chauds.',
                    src: 'Chemot 35:3',
                    review: true
                },
                {
                    id: 'cr-torah-5',
                    q: 'Quel prophète a reproché au peuple de porter des fardeaux et de faire commerce le Chabbat ?',
                    choices: ['Yirmeyahou et Né’hémia', 'Yona', 'Élie', 'Ezé’hiel seulement'],
                    explain: 'Yirmeyahou appelle à ne pas porter de fardeau par les portes de Jérusalem le Chabbat ; Né’hémia ferme les portes de la ville aux marchands.',
                    src: 'Yirmeyahou 17:21-22 ; Né’hémia 13:15-22',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // LES TRAVAUX INTERDITS (arc « Chabbat ») · Michna Chabbat 7:2 ; Choulhan Aroukh, Ora’h ’Haïm 252 à 340
        // =====================================================================================================================================
        'tr-39': {
            title: 'Les 39 travaux',
            questions: [
                {
                    id: 'tr-39-1',
                    q: 'Combien de travaux principaux (avot mélakhot) sont interdits le Chabbat ?',
                    choices: ['39', '613', '10', '18'],
                    explain: 'La Michna énumère « quarante moins un » travaux : semer, labourer, moissonner… écrire, effacer, construire, allumer, éteindre, porter.',
                    src: 'Michna Chabbat 7:2',
                    review: true
                },
                {
                    id: 'tr-39-2',
                    q: 'Qu’est-ce qu’une « tolda » ?',
                    choices: [
                        'Un travail dérivé d’un des 39',
                        'Un travail permis le Chabbat',
                        'Une prière de Chabbat dite le matin',
                        'Un repas de Chabbat'
                    ],
                    explain: 'Chaque travail principal a des « descendants » (toldot), interdits comme lui par la Torah : arroser une plante, par exemple, relève de « semer ».',
                    src: 'Chabbat 73b ; Bava Kama 2a',
                    review: true
                },
                {
                    id: 'tr-39-3',
                    q: 'Lequel de ces gestes fait partie des 39 travaux ?',
                    choices: ['Écrire', 'Lire un livre', 'Marcher dans la maison', 'Chanter'],
                    explain: 'Écrire et effacer sont deux des 39 travaux (ils servaient à marquer les planches du Michkan). Lire, marcher ou chanter ne sont pas des travaux.',
                    src: 'Michna Chabbat 7:2 et 12:3',
                    review: true
                },
                {
                    id: 'tr-39-4',
                    q: 'Arroser une plante le Chabbat, c’est…',
                    choices: ['Interdit : c’est une forme de « semer »', 'Permis, ce n’est pas un travail', 'Permis seulement à l’intérieur', 'Permis seulement l’été'],
                    explain: 'Tout ce qui fait pousser une plante relève de « semer ». On évite aussi de laisser couler de l’eau sur l’herbe, par exemple en se lavant les mains dehors.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 336:3 ; Chabbat 73b',
                    review: true
                },
                {
                    id: 'tr-39-5',
                    q: 'Peut-on demander à un non-Juif de faire pour nous un travail interdit le Chabbat ?',
                    choices: ['Non, en règle générale', 'Oui, toujours, il n’est pas concerné', 'Oui, si on le paie correctement', 'Seulement par écrit'],
                    explain: 'Les Sages ont interdit de faire faire un travail par un non-Juif (amira lénokhri), même en le lui demandant avant Chabbat. Dans certains cas (une vraie maladie, une grande perte, le besoin d’une mitsva), cela peut être permis selon des conditions précises : on demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 307:2 et 307:5',
                    review: false
                },
                {
                    id: 'tr-39-6',
                    q: 'Faire un nœud permanent est-il permis le Chabbat ?',
                    choices: [
                        'Non, mais un nœud de lacets est permis',
                        'Oui, tous les nœuds',
                        'Non, aucun nœud, même pour les chaussures',
                        'Seulement avec une corde neuve'
                    ],
                    explain: 'Un nœud qu’on défait chaque jour, comme celui des chaussures, est permis. Nouer (kochère) est l’un des 39 travaux quand le nœud est fait pour durer. Une boucle ou un nœud défait le jour même, comme les lacets, est permis.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 317:1',
                    review: true
                }
            ]
        },

        'tr-feu': {
            title: 'Le feu et l’électricité',
            questions: [
                {
                    id: 'tr-feu-1',
                    q: 'Peut-on allumer ou éteindre une flamme le Chabbat ?',
                    choices: ['Non, ni l’un ni l’autre', 'On peut allumer, pas éteindre', 'On peut éteindre, pas allumer', 'Oui, si c’est petit'],
                    explain: 'Allumer (mav’ir) et éteindre (mekhabé) sont deux des 39 travaux. Celui qui fume, par exemple, ne fume pas le Chabbat.',
                    src: 'Chemot 35:3 ; Michna Chabbat 7:2',
                    review: true
                },
                {
                    id: 'tr-feu-2',
                    q: 'Peut-on allumer ou éteindre la lumière électrique le Chabbat ?',
                    choices: ['Non, ni l’un ni l’autre', 'Oui', 'Seulement pour lire un livre saint', 'Seulement dans la chambre'],
                    explain: 'On n’allume ni n’éteint l’électricité le Chabbat. Le statut dépend de l’appareil et de l’action : parfois une interdiction des Sages, parfois de la Torah. Une minuterie réglée avant Chabbat est permise selon Rav Ovadia Yossef (lumières, climatisation, plata) ; pendant Chabbat, on peut prolonger son état actuel, mais pas la faire changer d’état plus tôt.',
                    src: 'Yalkout Yossef, Chabbat ; Yabia Omer',
                    review: false
                },
                {
                    id: 'tr-feu-3',
                    q: 'Que fait-on de la lampe du réfrigérateur avant Chabbat ?',
                    choices: [
                        'On la neutralise avant Chabbat',
                        'Rien, ce n’est pas grave',
                        'On n’ouvre pas le réfrigérateur de tout Chabbat',
                        'On le laisse ouvert'
                    ],
                    explain: 'On la débranche ou on retire l’ampoule. Ouvrir la porte allumerait la lampe : on la neutralise avant Chabbat. Pour les réfrigérateurs modernes (capteurs, écrans), on se renseigne sur le « mode Chabbat ».',
                    src: 'Usage courant ; Yalkout Yossef, Chabbat',
                    review: true
                },
                {
                    id: 'tr-feu-4',
                    q: 'Peut-on profiter des bougies de Chabbat, allumées avant Chabbat ?',
                    choices: ['Oui, de leur lumière', 'Non, il faut les cacher', 'Seulement après minuit', 'Seulement pour cuisiner'],
                    explain: 'Elles ont été allumées pour éclairer la maison de Chabbat ; on ne les déplace pas (elles sont mouktsé), et l’on n’en rapproche pas l’huile ou la mèche.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 263 et 277',
                    review: true
                },
                {
                    id: 'tr-feu-5',
                    q: 'Peut-on régler la flamme d’une gazinière le Chabbat ?',
                    choices: ['Non', 'Oui', 'Oui, seulement la baisser', 'Oui, seulement l’augmenter'],
                    explain: 'Non : ni l’augmenter ni la baisser. Augmenter une flamme, c’est allumer ; la baisser, c’est éteindre. On ne touche pas aux boutons du gaz.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 277:1 et 334',
                    review: true
                },
                {
                    id: 'tr-feu-6',
                    q: 'Peut-on utiliser son téléphone le Chabbat ?',
                    choices: [
                        'Non, sauf pour sauver une vie',
                        'Oui, pour envoyer des messages',
                        'Seulement pour regarder l’heure',
                        'Oui, s’il est en silencieux'
                    ],
                    explain: 'Allumer l’écran, écrire et faire fonctionner l’appareil sont interdits ; le téléphone est aussi mouktsé. Pour une urgence vitale, on appelle les secours sans hésiter.',
                    src: 'Yalkout Yossef, Chabbat ; Choulhan Aroukh, Ora’h ’Haïm 328:2',
                    review: true
                }
            ]
        },

        'tr-cuisine': {
            title: 'Cuisiner et réchauffer',
            questions: [
                {
                    id: 'tr-cuisine-1',
                    q: 'Comment a-t-on des plats chauds le Chabbat sans cuisiner ?',
                    choices: [
                        'On les cuit avant et on les garde au chaud',
                        'On les cuit le Chabbat matin',
                        'On ne mange jamais chaud le Chabbat',
                        'On demande à un voisin juif de les cuire'
                    ],
                    explain: 'La cuisson est interdite ; mais un plat entièrement cuit avant Chabbat peut rester sur un feu couvert ou une plaque. C’est ainsi qu’on mange chaud la dafina (’hamin) du samedi midi.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 253:1 et 257',
                    review: true
                },
                {
                    id: 'tr-cuisine-2',
                    q: 'Quel est le plat chaud traditionnel du Chabbat midi, cuit toute la nuit ?',
                    choices: ['La dafina, ou ’hamin (tfina, skhina…)', 'Les beignets', 'La matsa', 'Le couscous du vendredi seulement'],
                    explain: 'Préparée avant Chabbat et laissée toute la nuit sur le feu, elle honore le Chabbat. Les Guéonim y voyaient aussi une réponse à ceux qui refusaient la Torah orale et mangeaient froid.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 257:8 ; Baal haMaor sur Chabbat 3',
                    review: true
                },
                {
                    id: 'tr-cuisine-3',
                    q: 'Peut-on réchauffer le Chabbat un aliment sec déjà cuit (un gâteau, une viande sans sauce) ?',
                    choices: [
                        'Oui, d’une façon permise',
                        'Non, jamais rien de chaud',
                        'Oui, directement sur le feu, sans restriction',
                        'Seulement s’il est encore cru'
                    ],
                    explain: 'Selon Maran, un aliment sec entièrement cuit ne « recuit » pas, même refroidi. On le réchauffe donc d’une façon permise, par exemple sur une plata couverte ou réglée de façon qu’on ne puisse pas ajuster le feu, mais pas directement sur le feu.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 318:4 et 253 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'tr-cuisine-4',
                    q: 'Et un aliment liquide (une soupe) cuit puis refroidi ?',
                    choices: [
                        'Non, selon Maran',
                        'Oui, comme un aliment sec',
                        'Oui, s’il est encore tiède, sans condition',
                        'Oui, mais seulement au four'
                    ],
                    explain: 'Selon Maran, un liquide refroidi en dessous de « yad soledet bo » (la chaleur dont on retire la main) ne se réchauffe pas : ce serait une nouvelle cuisson. S’il est encore à « yad soledet bo », on peut le remettre sur la plata selon les règles de la ’hazara. On garde donc les soupes au chaud depuis l’entrée de Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 318:4',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'tr-cuisine-5',
                    q: 'Peut-on remettre sur la plata une casserole qu’on vient d’en retirer pour servir ?',
                    choices: ['Oui, à certaines conditions', 'Non, jamais', 'Oui, sans aucune condition', 'Seulement le vendredi soir'],
                    explain: 'Oui, si l’aliment est entièrement cuit, qu’on a gardé la casserole en main (ou l’intention de la remettre), et que le feu est couvert ; pour un liquide, il faut en plus qu’il soit encore à « yad soledet bo ». C’est la règle de la ’hazara : elle évite de donner l’impression qu’on cuisine. Pour les cas particuliers, on demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 253:2',
                    review: false
                },
                {
                    id: 'tr-cuisine-6',
                    q: 'Peut-on couper une salade en tout petits morceaux le Chabbat ?',
                    choices: [
                        'Oui, au couteau, juste avant le repas',
                        'Non, jamais',
                        'Oui, avec un robot électrique',
                        'Oui, la veille au soir pour le lendemain'
                    ],
                    explain: 'Oui, juste avant le repas, avec un couteau, mais pas avec une râpe ou un hachoir. Réduire en miettes un produit de la terre relève de « moudre » (to’hen). Couper finement au couteau juste avant de manger reste permis ; on évite les ustensiles faits pour hacher ou râper.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 321:12',
                    review: false
                }
            ]
        },

        'tr-trier': {
            title: 'Trier',
            questions: [
                {
                    id: 'tr-trier-1',
                    q: 'Quelles sont les trois conditions pour pouvoir trier le Chabbat ?',
                    choices: [
                        'Le bon, à la main, pour tout de suite',
                        'Vite, avec un outil, pour plus tard',
                        'Seulement des fruits, jamais autre chose',
                        'Seulement à la cuisine'
                    ],
                    explain: 'Prendre le bon parmi le mauvais, à la main, pour l’utiliser tout de suite. Trier (borère) est l’un des 39 travaux. On peut prendre ce que l’on veut (et non retirer ce qu’on ne veut pas), à la main, pour un usage immédiat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 319:1-2 ; Chabbat 74a',
                    review: true
                },
                {
                    id: 'tr-trier-2',
                    q: 'On mange un poisson avec des arêtes. Que fait-on ?',
                    choices: [
                        'On prend la chair et on laisse les arêtes',
                        'On retire toutes les arêtes avant de manger',
                        'On ne mange pas de poisson le Chabbat',
                        'On utilise une pince à arêtes'
                    ],
                    explain: 'Prendre le bon (la chair) parmi le mauvais est permis en mangeant ; retirer le mauvais (les arêtes) serait trier. Pendant qu’on mange, on peut retirer une arête de sa bouche ; si les arêtes sont déjà dans l’assiette, on ne les retire pas, on les pousse sur le côté.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 319:4 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'tr-trier-3',
                    q: 'Peut-on éplucher un fruit le Chabbat ?',
                    choices: ['Oui, juste avant de le manger', 'Non, jamais', 'Seulement la veille au soir', 'Seulement avec un éplucheur'],
                    explain: 'Oui, juste avant de le manger, à la main ou au couteau. On épluche pour manger tout de suite ; éplucher à l’avance pour plus tard serait trier. On évite l’éplucheur, outil fait pour cela.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 321:19 ; Michna Beroura 321',
                    review: false
                },
                {
                    id: 'tr-trier-4',
                    q: 'Peut-on utiliser une passoire le Chabbat, pour égoutter des pâtes ?',
                    choices: ['Non, c’est trier', 'Oui', 'Seulement avec une passoire en plastique', 'Seulement pour le riz'],
                    explain: 'Utiliser une passoire pour séparer le liquide des aliments, c’est trier avec un outil. On peut verser le liquide en retenant les aliments avec le couvercle, selon des conditions précises qu’on apprend avec un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 319:1 et 319:10',
                    review: false
                },
                {
                    id: 'tr-trier-5',
                    q: 'Après le repas, peut-on ranger les couverts en séparant fourchettes et cuillères ?',
                    choices: ['Oui, pour un usage proche', 'Oui, toujours, pour toute la semaine', 'Non, jamais', 'Seulement le samedi soir'],
                    explain: 'Oui, si on les range pour les utiliser bientôt le Chabbat ; sinon, on les range sans trier. Trier des ustensiles pour plus tard est aussi du tri. Pour un usage proche, au repas suivant, c’est permis selon beaucoup de décisionnaires.',
                    src: 'Michna Beroura 319 ; Yalkout Yossef, Chabbat',
                    review: false
                }
            ]
        },

        'tr-autres': {
            title: 'Couper, laver, écrire',
            questions: [
                {
                    id: 'tr-autres-1',
                    q: 'Peut-on faire la vaisselle le Chabbat ?',
                    choices: [
                        'Oui, pour les besoins de Chabbat',
                        'Non, jamais',
                        'Oui, toute la vaisselle, pour la semaine',
                        'Seulement au lave-vaisselle'
                    ],
                    explain: 'Préparer le Chabbat pour la semaine est interdit (hakhana). On lave ce qui servira encore pendant Chabbat, sans presser d’éponge (on en extrairait du liquide) ; le produit vaisselle s’utilise selon les conditions habituelles.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 323:6',
                    review: false
                },
                {
                    id: 'tr-autres-2',
                    q: 'Peut-on laver une tache sur un vêtement le Chabbat ?',
                    choices: ['Non', 'Oui', 'Oui, avec un peu d’eau froide', 'Seulement si la tache est petite'],
                    explain: 'Non : c’est « blanchir », l’un des 39 travaux. Mouiller un tissu pour le nettoyer relève de « blanchir » (mélaben) ; on ne frotte pas non plus une tache.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 302:9 et 319 ; Zeva’him 94b',
                    review: true
                },
                {
                    id: 'tr-autres-3',
                    q: 'Peut-on déchirer du papier toilette le Chabbat ?',
                    choices: [
                        'On le détache avant Chabbat',
                        'Oui, en suivant les pointillés',
                        'Oui, avec des ciseaux',
                        'Il n’y a aucune règle particulière'
                    ],
                    explain: 'Couper à la mesure ou déchirer relève de travaux interdits : on prépare du papier détaché, ou des mouchoirs en papier. Si l’on n’a pas préparé, on peut parfois déchirer de façon inhabituelle, en solution de secours, selon les conditions et avec l’accord d’un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 340:13 ; Yalkout Yossef, Chabbat',
                    review: false
                },
                {
                    id: 'tr-autres-4',
                    q: 'Peut-on ouvrir un paquet de biscuits le Chabbat ?',
                    choices: ['Oui, avec précaution', 'Non, jamais', 'Seulement avec des ciseaux', 'Seulement s’il est déjà ouvert'],
                    explain: 'Oui, pour manger, en évitant de déchirer à travers les lettres et de créer un emballage fait pour durer ; le plus simple est d’ouvrir avant Chabbat. Les bouteilles et les boîtes ont des règles différentes.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 314:8 et 340:4 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'tr-autres-5',
                    q: 'Peut-on écrire ou dessiner le Chabbat ?',
                    choices: ['Non', 'Oui', 'Oui, au crayon à papier', 'Seulement des chiffres'],
                    explain: 'Écrire et effacer sont des travaux. Les enfants aussi apprennent à ne pas dessiner ; on joue à des jeux qui ne demandent pas d’écrire.',
                    src: 'Michna Chabbat 7:2 et 12:3',
                    review: true
                },
                {
                    id: 'tr-autres-6',
                    q: 'Peut-on se peigner le Chabbat ?',
                    choices: ['Avec une brosse douce', 'Oui, avec n’importe quel peigne', 'Non, jamais', 'Seulement les enfants'],
                    explain: 'Avec une brosse douce, éventuellement réservée au Chabbat, sans arracher de cheveux ; pas avec un peigne serré. Arracher des cheveux relève de « tondre » (gozez).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 303:27 ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // PORTER, MOUKTSÉ, HAVDALA (arc « Chabbat ») · Choulhan Aroukh, Ora’h ’Haïm 293 à 300, 301 à 312, 328 à 330, 345 à 349
        // =====================================================================================================================================
        'pm-porter': {
            title: 'Porter et l’érouv',
            questions: [
                {
                    id: 'pm-porter-1',
                    q: 'Qu’interdit le travail de « porter » (hotsaa) ?',
                    choices: [
                        'Sortir un objet dans la rue',
                        'Porter un objet dans sa propre maison',
                        'Porter ses vêtements sur soi',
                        'Porter un enfant dans ses bras à la maison'
                    ],
                    explain: 'Faire passer un objet d’un domaine privé à un domaine public, ou l’y porter sur quatre coudées. On peut porter librement chez soi. Ce qui est interdit, c’est de faire sortir un objet vers la rue (ou l’inverse) et de le porter dans la rue.',
                    src: 'Michna Chabbat 1:1 ; Choulhan Aroukh, Ora’h ’Haïm 345 et 346',
                    review: true
                },
                {
                    id: 'pm-porter-2',
                    q: 'Qu’est-ce qu’un érouv ?',
                    choices: ['Une enceinte où l’on peut porter', 'Un repas de Chabbat', 'Une prière du soir', 'Un livre de lois sur le Chabbat'],
                    explain: 'Une enceinte qui fait d’un quartier ou d’une ville un seul domaine. Un érouv (fils, murs, poteaux) entoure un espace ; on peut y porter, s’il est valable et vérifié. On se renseigne sur celui de sa ville avant Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 363 et 366',
                    review: true
                },
                {
                    id: 'pm-porter-3',
                    q: 'Sans érouv, peut-on sortir avec ses lunettes ?',
                    choices: ['Oui : on les porte comme un vêtement', 'Non, jamais', 'Seulement dans la poche', 'Seulement des lunettes de soleil'],
                    explain: 'Ce qu’on porte sur soi comme vêtement n’est pas « porter ». Les lunettes de vue en font partie, et les lunettes de soleil aussi si on les porte habituellement. Celles qu’on ne met que pour lire sont plus délicates : on demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 301 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'pm-porter-4',
                    q: 'Sans érouv, peut-on pousser une poussette dans la rue ?',
                    choices: ['Non', 'Oui', 'Seulement si l’enfant dort', 'Seulement sur le trottoir'],
                    explain: 'Pousser un objet dans la rue revient à le porter. Là où il n’y a pas d’érouv, on ne sort ni poussette ni sac.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 349 ; Michna Beroura',
                    review: true
                },
                {
                    id: 'pm-porter-5',
                    q: 'Qui a « institué » les érouvin, selon le Talmud ?',
                    choices: ['Le roi Chlomo', 'Moché', 'Ezra', 'Rabbi Akiva'],
                    explain: 'Une voix céleste approuva Chlomo quand il institua les érouvin et l’ablution des mains.',
                    src: 'Chabbat 14b ; ’Erouvin 21b',
                    review: true
                }
            ]
        },

        'pm-mouktse': {
            title: 'Le mouktsé',
            questions: [
                {
                    id: 'pm-mouktse-1',
                    q: 'Qu’est-ce qu’un objet « mouktsé » ?',
                    choices: [
                        'Un objet qu’on ne déplace pas',
                        'Un objet trop lourd pour être porté',
                        'Un objet cassé',
                        'Un objet qui appartient à un non-Juif'
                    ],
                    explain: 'Les Sages ont interdit de déplacer ce qui ne sert pas au Chabbat (argent, stylo, téléphone, pierres…), pour que le Chabbat ne ressemble pas à un jour de semaine.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 308:1 ; Rambam, lois du Chabbat 24:12-13',
                    review: true
                },
                {
                    id: 'pm-mouktse-2',
                    q: 'Lequel de ces objets est mouktsé ?',
                    choices: ['L’argent', 'Une assiette', 'Un livre de prière', 'Une chaise'],
                    explain: 'L’argent n’a aucun usage permis le Chabbat. L’assiette, le livre et la chaise servent pendant Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 310:7 ; Michna Beroura 308',
                    review: true
                },
                {
                    id: 'pm-mouktse-3',
                    q: 'Un marteau (outil pour un travail interdit) peut-il être déplacé le Chabbat ?',
                    choices: ['Oui, pour un usage permis', 'Jamais, sous aucun prétexte', 'Oui, pour planter un clou', 'Oui, seulement pour le ranger'],
                    explain: 'Oui, pour s’en servir d’une façon permise (casser une noix) ou pour libérer sa place. Un « outil dont l’usage est interdit » se déplace pour un usage permis ou pour avoir besoin de sa place, mais pas pour le protéger.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 308:3',
                    review: true
                },
                {
                    id: 'pm-mouktse-4',
                    q: 'Les chandeliers allumés pour Chabbat sont posés sur un plateau. Peut-on déplacer le plateau ?',
                    choices: [
                        'Non : il sert de base à un objet mouktsé',
                        'Oui, librement',
                        'Seulement pour débarrasser la table',
                        'Seulement après minuit'
                    ],
                    explain: 'Ce qui sert de support à un objet mouktsé à l’entrée de Chabbat (bassis) devient lui-même mouktsé.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 309:4 et 310:7',
                    review: true
                },
                {
                    id: 'pm-mouktse-5',
                    q: 'Peut-on déplacer un objet mouktsé autrement qu’avec les mains ?',
                    choices: [
                        'Oui, avec le corps, pour un besoin permis',
                        'Non, d’aucune façon',
                        'Oui, avec un bâton, pour le ranger',
                        'Seulement avec des gants'
                    ],
                    explain: 'Oui, avec le corps ou indirectement (le pousser du pied), pour un besoin permis. Le déplacement « inhabituel » (avec le corps, le pied, le coude), pour un besoin permis comme passer, est plus léger que le déplacement à la main.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 311:8 ; Michna Beroura 308',
                    review: true
                }
            ]
        },

        'pm-sante': {
            title: 'La santé et le danger',
            questions: [
                {
                    id: 'pm-sante-1',
                    q: 'Une vie est en danger le Chabbat. Que fait-on ?',
                    choices: [
                        'On fait tout ce qu’il faut, aussitôt : la vie passe avant le Chabbat',
                        'On attend la fin du Chabbat',
                        'On demande à un non-Juif uniquement',
                        'On demande d’abord l’avis d’un rabbin, même si c’est long'
                    ],
                    explain: '« Vous vivrez par elles » : sauver une vie (pikoua’h néfech) passe avant le Chabbat. Celui qui s’empresse est loué ; celui qui demande s’il le peut perd un temps précieux.',
                    src: 'Vayikra 18:5 ; Yoma 85b ; Choulhan Aroukh, Ora’h ’Haïm 328:2',
                    review: true
                },
                {
                    id: 'pm-sante-2',
                    q: 'Qui doit agir pour sauver une vie le Chabbat ?',
                    choices: ['Chacun, même un grand Sage', 'Seulement un non-Juif', 'Seulement un enfant', 'Seulement un médecin'],
                    explain: 'On ne confie pas cela à un non-Juif ou à un enfant pour « éviter » de profaner le Chabbat : cela montre que la Torah donne la vie.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 328:12',
                    review: true
                },
                {
                    id: 'pm-sante-3',
                    q: 'Une femme va accoucher le Chabbat. Peut-on l’emmener à l’hôpital ?',
                    choices: ['Oui, sans attendre', 'Non', 'Seulement à pied', 'Seulement avec un non-Juif'],
                    explain: 'Oui : c’est un cas de danger, on fait ce qu’il faut. Une femme en travail est considérée comme en danger : on fait pour elle tout ce qui est nécessaire.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 330:1',
                    review: true
                },
                {
                    id: 'pm-sante-4',
                    q: 'Peut-on prendre un médicament pour un petit mal de tête le Chabbat ?',
                    choices: ['Non, pour un mal léger', 'Oui, toujours, sans restriction', 'Non, jamais, même pour un malade', 'Seulement en sirop'],
                    explain: 'Non pour un simple inconfort : les Sages ont interdit les remèdes dans ce cas, de peur qu’on en vienne à les préparer. Pour un malade, une douleur importante ou un traitement régulier, il y a des permissions, que Rav Ovadia Yossef distingue clairement : on demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 328:1 et 328:37 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'pm-sante-5',
                    q: 'Peut-on appeler les secours le Chabbat pour une urgence ?',
                    choices: ['Oui, sans hésiter', 'Non', 'Seulement après la prière', 'Seulement avec le téléphone d’un voisin'],
                    explain: 'Devant un danger, on appelle aussitôt les secours, et l’on fait ce qu’ils demandent.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 328:2',
                    review: true
                }
            ]
        },

        'pm-havdala': {
            title: 'La sortie de Chabbat',
            questions: [
                {
                    id: 'pm-havdala-1',
                    q: 'Quand se termine Chabbat ?',
                    choices: ['À la sortie des étoiles', 'Au coucher du soleil du samedi', 'À minuit', 'Le dimanche matin'],
                    explain: 'Chabbat se termine à la sortie des étoiles. Selon l’usage séfarade, on suit en général l’heure des Guéonim, et certains ajoutent du temps par rigueur, jusqu’à l’heure de Rabbénou Tam. L’écran Zmanim donne la fin de Chabbat pour le lieu choisi.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 293:2 ; Chabbat 35b ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'pm-havdala-2',
                    q: 'Peut-on faire un travail le samedi soir avant la Havdala ?',
                    choices: ['Après une parole de séparation', 'Oui, dès le coucher du soleil', 'Non, jusqu’au dimanche matin', 'Oui, sans rien dire'],
                    explain: 'Il faut d’abord dire Ata ’honantanou dans la prière, ou « Baroukh hamavdil bein kodech lé’hol » : on marque ainsi la sortie de Chabbat. On ne mange pas avant la Havdala sur le vin.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 294:1 et 299:1 et 299:10',
                    review: true
                },
                {
                    id: 'pm-havdala-3',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre les bénédictions de la Havdala, selon le siddour séfarade.',
                    steps: ['Boré péri haguéfen (le vin)', 'Les aromates (bessamim)', 'Boré méoré haèch (la flamme)', 'Hamavdil bein kodech lé’hol'],
                    explain: 'Le vin, puis l’odeur qui console de la fin de Chabbat, puis la lumière du feu, et enfin la séparation entre le sacré et le profane.',
                    src: 'Siddour Edot haMizra’h (Havdala) ; Berakhot 52b',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'pm-havdala-4',
                    q: 'Pourquoi respire-t-on des aromates à la Havdala ?',
                    choices: [
                        'Pour consoler l’âme supplémentaire',
                        'Pour se réveiller après Chabbat',
                        'Pour masquer l’odeur du vin',
                        'Parce que les aromates sont mouktsé'
                    ],
                    explain: 'Pour consoler l’âme supplémentaire qui part à la fin de Chabbat. Le Talmud dit que l’on reçoit le Chabbat une « âme supplémentaire » (néchama yetéra) ; la bonne odeur réconforte quand elle s’en va.',
                    src: 'Beitsa 16a ; Choulhan Aroukh, Ora’h ’Haïm 297:1',
                    review: true
                },
                {
                    id: 'pm-havdala-5',
                    q: 'Que regarde-t-on en bénissant la flamme de la Havdala ?',
                    choices: ['Ses ongles', 'Le ciel, pour voir les étoiles', 'Le vin dans la coupe', 'Ses chaussures'],
                    explain: 'On profite de la lumière en regardant ses ongles, les doigts repliés dans la paume, comme l’indique le siddour séfarade.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 298:3 ; Siddour Edot haMizra’h',
                    review: true
                },
                {
                    id: 'pm-havdala-6',
                    q: 'Qu’est-ce que la « mélavé malka » ?',
                    choices: ['Le repas du samedi soir', 'La prière du vendredi soir', 'Un jeûne à la sortie de Chabbat', 'Le chant du samedi matin'],
                    explain: 'Le repas du samedi soir, qui « raccompagne la reine » Chabbat. On raccompagne Chabbat comme on accompagne un roi qui part : par un repas, même modeste. Le siddour séfarade l’appelle quatrième repas.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 300:1 ; Chabbat 119b',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // YOM TOV (arc « Chabbat ») · Choulhan Aroukh, Ora’h ’Haïm 495 à 529
        // =====================================================================================================================================
        'yt-diff': {
            title: 'Ce qui change par rapport à Chabbat',
            questions: [
                {
                    id: 'yt-diff-1',
                    q: 'Quel travail la Torah permet-elle le jour de fête, contrairement au Chabbat ?',
                    choices: ['Préparer la nourriture du jour', 'Tout travail, sans exception', 'Écrire et coudre', 'Aucun, comme le Chabbat'],
                    explain: 'Préparer la nourriture du jour : cuire, porter, transférer le feu. « Aucun travail ne sera fait, seulement ce qui se mange pour chacun » : l’ « okhel néfech » est permis.',
                    src: 'Chemot 12:16 ; Choulhan Aroukh, Ora’h ’Haïm 495:1',
                    review: true
                },
                {
                    id: 'yt-diff-2',
                    q: 'Peut-on allumer une allumette neuve le jour de fête ?',
                    choices: ['Non', 'Oui', 'Oui, si c’est pour cuisiner', 'Seulement le soir'],
                    explain: 'Non : on peut seulement transférer une flamme déjà allumée. Créer un feu nouveau est interdit ; on garde donc une bougie allumée tout le jour de fête pour en reprendre la flamme. On n’éteint pas non plus.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 502:1 et 514:1',
                    review: true
                },
                {
                    id: 'yt-diff-3',
                    q: 'Peut-on porter dans la rue le jour de fête, sans érouv ?',
                    choices: [
                        'Oui, pour un besoin de la fête',
                        'Non, comme le Chabbat',
                        'Seulement de la nourriture',
                        'Seulement pendant la journée'
                    ],
                    explain: 'Le transport est permis le Yom Tov quand il sert au jour de fête (un livre, des clés, un enfant). Le mouktsé s’applique en revanche comme le Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 518:1 et 495:4',
                    review: true
                },
                {
                    id: 'yt-diff-4',
                    q: 'Le premier soir de fête est un samedi soir (fin de Chabbat). Que fait-on au Kiddouch ?',
                    choices: [
                        'On y joint la Havdala, avec la flamme mais sans aromates',
                        'On ne fait pas de Kiddouch',
                        'On fait la Havdala complète, puis le lendemain le Kiddouch',
                        'On fait deux Kiddouch'
                    ],
                    explain: 'On passe d’une sainteté à une autre : on fait le Kiddouch de la fête avec la Havdala, sans les aromates (la joie de la fête suffit à consoler).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 473:1 ; Pessa’him 102b ; Siddour Edot haMizra’h',
                    review: true
                },
                {
                    id: 'yt-diff-5',
                    q: 'Peut-on préparer le premier jour de fête ce qui servira le deuxième ?',
                    choices: ['Non', 'Oui', 'Seulement le dîner', 'Seulement les bougies, dès midi'],
                    explain: 'Non : chaque jour se prépare pour lui-même. On ne prépare pas d’un jour de fête pour l’autre (ni pour Chabbat, sauf avec un érouv tavchilin). Les bougies du second soir s’allument après la sortie des étoiles, d’une flamme existante.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 503:1',
                    review: true
                }
            ]
        },

        'yt-cuisine': {
            title: 'Cuisiner le jour de fête',
            questions: [
                {
                    id: 'yt-cuisine-1',
                    q: 'La fête tombe un vendredi. Comment peut-on cuisiner pour Chabbat ?',
                    choices: ['Grâce à l’érouv tavchilin', 'On ne peut pas, on mange froid', 'On cuisine le samedi', 'On demande à un voisin'],
                    explain: 'Grâce à l’érouv tavchilin, préparé la veille de la fête. La veille de la fête, on met de côté un pain (ou une matsa) et un plat cuit, avec la bénédiction « al mitsvat érouv ». On commence ainsi les préparatifs de Chabbat avant la fête.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 527:1-2 ; Beitsa 15b',
                    review: true
                },
                {
                    id: 'yt-cuisine-2',
                    q: 'Celui qui a oublié de faire l’érouv tavchilin peut-il quand même cuisiner pour Chabbat ?',
                    choices: [
                        'Il demande à un Rav',
                        'Oui, sans aucun problème',
                        'Non, il mange froid tout Chabbat, sans exception',
                        'Il fait l’érouv le jour de fête'
                    ],
                    explain: 'Le rabbin de la ville l’inclut souvent dans le sien ; on demande à un Rav. Beaucoup de rabbins font l’érouv tavchilin pour toute leur communauté ; mais on ne compte pas sur lui de propos délibéré.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 527:7',
                    review: true
                },
                {
                    id: 'yt-cuisine-3',
                    q: 'Peut-on cuisiner le jour de fête pour le lendemain, jour ordinaire ?',
                    choices: ['Non : seulement pour le jour même', 'Oui', 'Seulement le dessert', 'Seulement pour les invités'],
                    explain: 'La permission de cuisiner vaut pour la nourriture du jour de fête lui-même.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 503:1',
                    review: true
                },
                {
                    id: 'yt-cuisine-4',
                    q: 'Peut-on cuisiner le jour de fête pour un non-Juif ?',
                    choices: ['Non', 'Oui', 'Seulement s’il est voisin', 'Seulement du pain'],
                    explain: 'Non : la permission vaut pour les Juifs qui fêtent. La Torah dit « pour vous » : la permission concerne ceux qui célèbrent la fête. On n’invite donc pas un non-Juif pour qui l’on cuisinerait exprès.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 512:1 ; Beitsa 21b',
                    review: true
                },
                {
                    id: 'yt-cuisine-5',
                    q: 'Peut-on faire la vaisselle le jour de fête ?',
                    choices: ['Oui, pour le jour même', 'Non, jamais', 'Oui, pour toute la semaine', 'Seulement au lave-vaisselle'],
                    explain: 'Comme le Chabbat : on lave ce qui servira encore pendant la fête, pas pour après.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 323:6 et 503',
                    review: true
                }
            ]
        },

        'yt-joie': {
            title: 'La joie de la fête',
            questions: [
                {
                    id: 'yt-joie-1',
                    q: 'Quelle mitsva propre aux fêtes la Torah ordonne-t-elle ?',
                    choices: ['« Tu te réjouiras en ta fête »', '« Tu jeûneras »', '« Tu resteras silencieux »', '« Tu travailleras »'],
                    explain: 'La joie (sim’ha) est une mitsva de la Torah pendant les fêtes : on la vit avec sa famille et en associant les plus démunis.',
                    src: 'Devarim 16:14 ; Choulhan Aroukh, Ora’h ’Haïm 529:2',
                    review: true
                },
                {
                    id: 'yt-joie-2',
                    q: 'Comment le Talmud conseille-t-il de réjouir chacun ?',
                    choices: [
                        'Chacun selon ce qui le réjouit',
                        'Tout le monde par le jeûne et la prière',
                        'Seulement les enfants, avec des friandises',
                        'Seulement par la prière'
                    ],
                    explain: 'Les hommes par la viande et le vin, les femmes par des vêtements ou des bijoux, les enfants par des friandises. Chacun selon ce qui le réjouit vraiment : on prépare des cadeaux avant la fête.',
                    src: 'Pessa’him 109a ; Choulhan Aroukh, Ora’h ’Haïm 529:2',
                    review: true
                },
                {
                    id: 'yt-joie-3',
                    q: 'Qui faut-il associer à la joie de la fête ?',
                    choices: ['Le Lévi, l’orphelin, la veuve', 'Seulement sa famille proche', 'Seulement les riches de la ville', 'Personne'],
                    explain: 'Le Rambam dit sévèrement que celui qui se réjouit seul avec sa famille sans nourrir les pauvres ne fait qu’une joie de son ventre.',
                    src: 'Devarim 16:14 ; Rambam, lois du Yom Tov 6:18',
                    review: true
                },
                {
                    id: 'yt-joie-4',
                    q: 'Comment partager le jour de fête, selon le Talmud ?',
                    choices: [
                        'Moitié pour D.ieu, moitié pour soi',
                        'Tout le jour à la synagogue',
                        'Tout le jour à table, sans prière',
                        'Dormir la moitié du jour'
                    ],
                    explain: 'Une moitié pour D.ieu (prière, étude), une moitié pour soi (repas, joie). « La moitié pour vous, la moitié pour D.ieu » : la fête est à la fois sainte et joyeuse.',
                    src: 'Pessa’him 68b ; Beitsa 15b',
                    review: true
                },
                {
                    id: 'yt-joie-5',
                    q: 'Quelles sont les trois fêtes de pèlerinage (chaloch régalim) ?',
                    choices: ['Pessah, Chavouot et Souccot', 'Roch Hachana, Kippour et Souccot', '’Hanouka, Pourim et Pessah', 'Chabbat, Roch ’Hodech et Pessah'],
                    explain: '« Trois fois par an, tout homme se présentera devant l’Éternel » : au temps du Temple, on montait à Jérusalem pour ces fêtes.',
                    src: 'Devarim 16:16',
                    review: true
                }
            ]
        },

        'yt-diaspora': {
            title: 'Le deuxième jour en diaspora',
            questions: [
                {
                    id: 'yt-diaspora-1',
                    q: 'Pourquoi fête-t-on deux jours en diaspora ?',
                    choices: ['Par l’usage des pères', 'Par la Torah', 'Pour avoir plus de jours de repos', 'Pour compenser l’absence de Temple'],
                    explain: 'Autrefois on ne savait pas à temps quel jour le mois avait commencé. Les messagers du tribunal de Jérusalem n’arrivaient pas à temps dans les communautés lointaines. Même avec un calendrier fixé, les Sages ont demandé de garder l’usage des pères.',
                    src: 'Beitsa 4b',
                    review: true
                },
                {
                    id: 'yt-diaspora-2',
                    q: 'Quelle fête dure deux jours même en Terre d’Israël ?',
                    choices: ['Roch Hachana', 'Pessah', 'Chavouot', 'Souccot'],
                    explain: 'Roch Hachana tombe le premier jour du mois : même à Jérusalem, on ne pouvait pas toujours savoir à temps. Ses deux jours forment « un seul long jour ».',
                    src: 'Beitsa 5a ; Choulhan Aroukh, Ora’h ’Haïm 600',
                    review: true
                },
                {
                    id: 'yt-diaspora-3',
                    q: 'Un Israélien de passage en diaspora pendant la fête : que fait-il le deuxième jour ?',
                    choices: ['Il garde un jour', 'Il garde deux jours complets', 'Il travaille normalement, même en public', 'Il rentre en Israël'],
                    explain: 'Il garde un jour, mais ne fait pas de travail en public le deuxième jour. Pour la prière et les téfilines, il suit en général son propre usage, sans se distinguer publiquement de la communauté qui l’accueille.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 496:3 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'yt-diaspora-4',
                    q: 'Et un habitant de la diaspora qui passe la fête en Israël, selon Maran ?',
                    choices: ['Il garde deux jours', 'Il garde un seul jour, comme les Israéliens', 'Il ne fête pas du tout', 'Il garde trois jours'],
                    explain: 'Il garde deux jours, selon l’usage de son lieu de résidence : Rav Ovadia Yossef l’enseigne même pour celui qui compte rentrer. Certains décisionnaires sont plus souples : on demande à son Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 496:3 ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'yt-diaspora-5',
                    q: 'Dit-on Chéhé’héyanou le deuxième soir de la fête ?',
                    choices: ['Oui, au Kiddouch', 'Non, seulement le premier soir', 'Seulement en Israël', 'Seulement à Pessah'],
                    explain: 'Le deuxième jour de diaspora est traité comme un jour de fête à part entière : on redit Chéhé’héyanou au Kiddouch. Selon l’usage séfarade, la femme ne le dit pas à l’allumage des bougies, et répond amen au Kiddouch.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 600:2 et 661:1',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // LES JEÛNES ET LES TROIS SEMAINES (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 549 à 561
        // =====================================================================================================================================
        'j-tamouz': {
            title: 'Le 17 Tamouz',
            questions: [
                {
                    id: 'j-tamouz-1',
                    q: 'Quel malheur du 17 Tamouz est lié à Moché ?',
                    choices: ['Les tables de la Loi brisées', 'La mort d’Aharon dans le désert', 'Le veau d’or fondu par Aharon', 'Le départ des explorateurs'],
                    explain: 'La Michna compte cinq malheurs ce jour-là : Moché brise les tables, le sacrifice quotidien cesse, la muraille de Jérusalem est percée, Apostomos brûle la Torah et une idole est placée dans le Temple.',
                    src: 'Michna Ta’anit 4:6 ; Ta’anit 28b',
                    review: true
                },
                {
                    id: 'j-tamouz-2',
                    q: 'Que commémore surtout le jeûne du 17 Tamouz, pour le second Temple ?',
                    choices: ['La brèche dans les murs', 'La pose de la première pierre', 'L’arrivée des pèlerins', 'Le couronnement d’Hérode'],
                    explain: 'Les murailles de Jérusalem furent percées le 17 Tamouz ; trois semaines plus tard, le 9 Av, le Temple brûlait.',
                    src: 'Michna Ta’anit 4:6 ; Choulhan Aroukh, Ora’h ’Haïm 549:2',
                    review: true
                },
                {
                    id: 'j-tamouz-3',
                    q: 'De quand à quand jeûne-t-on le 17 Tamouz ?',
                    choices: ['De l’aube à la nuit', 'Du coucher du soleil la veille à la nuit', 'Du lever du soleil à midi', 'Du matin jusqu’à Min’ha'],
                    explain: 'C’est un petit jeûne : il commence à l’aube (’alot ha-cha’har) et finit à la sortie des étoiles.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 550:2',
                    review: true
                },
                {
                    id: 'j-tamouz-4',
                    q: 'Le 17 Tamouz tombe un Chabbat. Quand jeûne-t-on ?',
                    choices: ['Le dimanche', 'Le vendredi', 'Le jeudi', 'Le Chabbat même'],
                    explain: 'On ne jeûne pas le Chabbat (sauf Kippour) : le jeûne est repoussé au dimanche.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 550:3',
                    review: true
                },
                {
                    id: 'j-tamouz-5',
                    q: 'Comment s’appellent les trois semaines du 17 Tamouz au 9 Av ?',
                    choices: ['Bein haMetsarim', 'Les jours redoutables', 'Les jours de l’Omer', 'Les jours de Seli’hot'],
                    explain: '« Entre les détresses », d’après le verset des Lamentations : « ses poursuivants l’ont rattrapée entre les détresses ».',
                    src: 'Eikha 1:3 ; Eikha Rabba 1:29',
                    review: true
                },
                {
                    id: 'j-tamouz-6',
                    q: 'Selon le Talmud, quel sort attend celui qui porte le deuil de Jérusalem ?',
                    choices: ['Il verra sa joie', 'Il sera exempté de jeûne', 'Il deviendra prophète', 'Il recevra un double salaire'],
                    explain: '« Quiconque porte le deuil de Jérusalem mérite de voir sa joie » : le deuil est tourné vers la reconstruction.',
                    src: 'Ta’anit 30b',
                    review: true
                }
            ]
        },

        'j-semaines': {
            title: 'Les trois semaines',
            questions: [
                {
                    id: 'j-semaines-1',
                    q: 'Écoute-t-on de la musique pendant les trois semaines ?',
                    choices: ['Non, on s’en abstient', 'Oui, sans restriction', 'Seulement le soir', 'Seulement la musique classique'],
                    explain: 'L’usage est de s’abstenir de musique instrumentale et de danse pendant les trois semaines ; on peut chanter sans instrument.',
                    src: 'Michna Beroura 551 ; Yalkout Yossef',
                    review: true
                },
                {
                    id: 'j-semaines-2',
                    q: 'Selon l’usage séfarade, jusqu’à quand peut-on célébrer un mariage ?',
                    choices: ['Jusqu’à Roch ’Hodech Av', 'Jusqu’au 17 Tamouz', 'Jusqu’au 9 Av', 'Toute l’année'],
                    explain: 'Les séfarades, suivant Maran, permettent les mariages jusqu’à Roch ’Hodech Av ; les ashkénazes s’en abstiennent dès le 17 Tamouz.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:2 et le Rama ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'j-semaines-3',
                    q: 'Dit-on Chéhé’héyanou sur un fruit nouveau pendant les trois semaines ?',
                    choices: ['On l’évite', 'Oui, plus que jamais', 'Seulement le 9 Av', 'Seulement en Israël'],
                    explain: 'On évite de dire « qui nous a fait vivre jusqu’à ce moment » pendant une période de deuil ; le Chabbat, c’est permis selon beaucoup.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:17',
                    review: true
                },
                {
                    id: 'j-semaines-4',
                    q: 'Quelles haftarot lit-on les trois Chabbatot avant le 9 Av ?',
                    choices: ['Trois haftarot de reproche', 'Trois haftarot de consolation', 'Les haftarot des fêtes', 'Aucune haftara'],
                    explain: 'Trois « haftarot de malheur » avant le 9 Av, puis sept « de consolation » jusqu’à Roch Hachana. Le Chabbat avant le 9 Av est le Chabbat ’Hazon.',
                    src: 'Tossafot, Méguila 31b ; Pessikta de-Rav Kahana',
                    review: true
                },
                {
                    id: 'j-semaines-5',
                    q: 'Comment s’appelle le Chabbat qui suit le 9 Av ?',
                    choices: ['Chabbat Na’hamou', 'Chabbat ’Hazon', 'Chabbat Zakhor', 'Chabbat Chouva'],
                    explain: '« Consolez, consolez Mon peuple » (Yecha’ya 40) : la première haftara de consolation.',
                    src: 'Yecha’ya 40:1',
                    review: true
                },
                {
                    id: 'j-semaines-6',
                    q: 'Que fait-on, toute l’année, en souvenir de la destruction ?',
                    choices: ['On laisse un coin de mur nu', 'On jeûne chaque lundi', 'On ne mange plus de viande', 'On n’allume plus de bougies'],
                    explain: 'On laisse un carré de mur non peint face à l’entrée, et l’on brise un verre au mariage : même dans la joie, on se souvient de Jérusalem.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 560:1-2 ; Bava Batra 60b',
                    review: true
                }
            ]
        },

        'j-neufjours': {
            title: 'Les neuf jours',
            questions: [
                {
                    id: 'j-neufjours-1',
                    q: 'À partir de quand diminue-t-on la joie, selon la Michna ?',
                    choices: ['Dès Roch ’Hodech Av', 'Dès le 17 Tamouz', 'Dès le 1er Elloul', 'Seulement le 9 Av'],
                    explain: '« Quand Av commence, on diminue la joie. »',
                    src: 'Michna Ta’anit 4:6 ; Choulhan Aroukh, Ora’h ’Haïm 551:1',
                    review: true
                },
                {
                    id: 'j-neufjours-2',
                    q: 'Mange-t-on de la viande pendant les neuf jours ?',
                    choices: ['Non, sauf le Chabbat', 'Oui, sans restriction', 'Seulement de la volaille', 'Seulement le 9 Av'],
                    explain: 'Selon l’usage séfarade dominant, celui de Maran, on ne mange ni viande ni vin à partir de Roch ’Hodech Av, sauf le Chabbat et certains repas de mitsva (comme un siyoum). Certaines familles ont des usages plus souples.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:9-10',
                    review: false
                },
                {
                    id: 'j-neufjours-3',
                    q: 'Selon l’usage séfarade, quand évite-t-on de se couper les cheveux ?',
                    choices: ['La semaine du 9 Av', 'Dès le 17 Tamouz', 'Dès Roch ’Hodech Av', 'Le jour du 9 Av seulement'],
                    explain: 'Maran interdit la coupe de cheveux la semaine où tombe le 9 Av ; les ashkénazes s’en abstiennent dès le 17 Tamouz.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:3 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'j-neufjours-4',
                    q: 'Selon l’usage séfarade, quand évite-t-on de faire la lessive ?',
                    choices: ['La semaine du 9 Av', 'Pendant les trois semaines', 'Dès Roch ’Hodech Av', 'Jamais'],
                    explain: 'Maran l’interdit la semaine du 9 Av (sauf pour les vêtements des petits enfants) ; les ashkénazes, dès Roch ’Hodech Av.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:3 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'j-neufjours-5',
                    q: 'Peut-on acheter des vêtements neufs pendant les neuf jours ?',
                    choices: ['Mieux vaut s’en abstenir', 'Oui, c’est même conseillé', 'Seulement des chaussures', 'Seulement pour Chabbat ’Hazon'],
                    explain: 'On évite les achats qui réjouissent, et l’on attend après le 9 Av pour porter un vêtement neuf (sauf pour Chabbat).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551 ; Michna Beroura 551',
                    review: true
                },
                {
                    id: 'j-neufjours-6',
                    q: 'Un siyoum (fin d’un traité) pendant les neuf jours permet…',
                    choices: ['De manger de la viande au repas', 'De se couper les cheveux', 'D’écouter de la musique', 'De ne pas jeûner le 9 Av'],
                    explain: 'Le repas qui célèbre la fin d’un traité est un repas de mitsva : on peut y servir viande et vin.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 551:10 ; Michna Beroura 551',
                    review: true
                }
            ]
        },

        'j-9av': {
            title: 'Le 9 Av',
            questions: [
                {
                    id: 'j-9av-1',
                    q: 'Quel est le plus ancien malheur du 9 Av ?',
                    choices: [
                        'Le décret contre la génération du désert',
                        'La destruction du second Temple par Rome',
                        'La prise de Bétar, dernière place forte',
                        'L’expulsion des Juifs d’Espagne'
                    ],
                    explain: 'Après le rapport des explorateurs, le peuple pleura cette nuit-là : il fut décidé qu’il n’entrerait pas en Israël. Puis les deux Temples furent détruits, Bétar tomba, et Jérusalem fut labourée.',
                    src: 'Michna Ta’anit 4:6 ; Ta’anit 29a',
                    review: true
                },
                {
                    id: 'j-9av-2',
                    q: 'Quand commence le jeûne du 9 Av ?',
                    choices: ['La veille, au coucher du soleil', 'Le 9 Av, à l’aube', 'Le 9 Av, à minuit', 'Le 9 Av, au lever du soleil'],
                    explain: 'Comme Kippour, il dure de la veille au coucher du soleil jusqu’à la sortie des étoiles du lendemain.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 553:2',
                    review: true
                },
                {
                    id: 'j-9av-3',
                    q: 'Combien d’interdits observe-t-on le 9 Av ?',
                    choices: ['Cinq', 'Trois', 'Sept', 'Un seul'],
                    explain: 'Manger et boire, se laver, s’oindre, porter des chaussures de cuir, et les relations conjugales.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 554:1 ; Ta’anit 30a',
                    review: true
                },
                {
                    id: 'j-9av-4',
                    q: 'Peut-on étudier la Torah le 9 Av ?',
                    choices: ['Seulement les textes tristes', 'Oui, comme les autres jours', 'Non, rien du tout', 'Seulement le Talmud'],
                    explain: '« Les préceptes de l’Éternel sont droits, ils réjouissent le cœur » : l’étude réjouit, on la limite donc à Iyov, aux Lamentations, aux passages de Jérémie et aux lois du deuil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 554:1-2 ; Téhilim 19:9',
                    review: true
                },
                {
                    id: 'j-9av-5',
                    q: 'Comment s’assoit-on le soir et le matin du 9 Av ?',
                    choices: ['Par terre, jusqu’à midi', 'Sur une chaise haute', 'Debout tout le jour', 'Comme d’habitude'],
                    explain: 'On s’assoit à même le sol (ou sur un siège très bas) jusqu’à ’hatsot, comme un endeuillé, pour lire Eikha et les Kinot.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 559:3',
                    review: true
                },
                {
                    id: 'j-9av-6',
                    q: 'Quand met-on les téfilines le 9 Av ?',
                    choices: ['À Min’ha', 'À Cha’harit', 'Le soir', 'On ne les met pas'],
                    explain: 'Les téfilines sont appelées « parure » : le matin, en plein deuil, on ne les met pas ; on les met pour Min’ha.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 555:1',
                    review: true
                },
                {
                    id: 'j-9av-7',
                    q: 'Le 9 Av tombe un Chabbat. Que fait-on ?',
                    choices: ['On jeûne le dimanche', 'On jeûne le Chabbat', 'On jeûne le vendredi', 'On ne jeûne pas'],
                    explain: 'Le jeûne est « repoussé » (nid’hé) au dimanche ; le Chabbat, on mange même de la viande, sans signe de deuil.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 552:10 et 556',
                    review: true
                },
                {
                    id: 'j-9av-8',
                    q: 'Les femmes enceintes ou qui allaitent jeûnent-elles le 9 Av ?',
                    choices: ['Oui, sauf difficulté', 'Non, jamais', 'Seulement jusqu’à midi', 'Seulement en Israël'],
                    explain: 'Le 9 Av est un jeûne strict : les femmes enceintes ou qui allaitent jeûnent, sauf malaise ou risque ; une malade ne jeûne pas. Rav Ovadia Yossef tient compte de la faiblesse, d’une grossesse difficile et de l’allaitement. Après l’accouchement, cela dépend de l’état de la femme et du délai : on demande à un Rav.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 554:5-6 ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LES DEUX TEMPLES (rattachée aux jeûnes et aux trois semaines)
        // =====================================================================================================================================
        'tp-premier': {
            title: 'Le premier Temple',
            questions: [
                {
                    id: 'tp-premier-1',
                    q: 'Quel roi a construit le premier Temple ?',
                    choices: ['Chlomo', 'David', 'Chaoul', '’Hizkiyahou'],
                    explain: 'David avait préparé la construction et acheté le terrain ; c’est son fils Chlomo qui bâtit le Temple à Jérusalem.',
                    src: 'Melakhim I 6 ; Chemouel II 24:24',
                    review: true
                },
                {
                    id: 'tp-premier-2',
                    q: 'Qui a détruit le premier Temple ?',
                    choices: ['Les Babyloniens', 'Les Romains', 'Les Grecs', 'Les Perses'],
                    explain: 'Nabuchodonosor, roi de Babylone, prend Jérusalem et brûle le Temple ; le peuple part en exil.',
                    src: 'Melakhim II 25:8-9',
                    review: true
                },
                {
                    id: 'tp-premier-3',
                    q: 'Selon le Talmud, pour quelles fautes le premier Temple a-t-il été détruit ?',
                    choices: [
                        'Idolâtrie, immoralité, meurtre',
                        'La haine gratuite entre Juifs',
                        'L’oubli du Chabbat et des fêtes',
                        'Le refus de la manne'
                    ],
                    explain: 'Les trois fautes les plus graves régnaient alors.',
                    src: 'Yoma 9b',
                    review: true
                },
                {
                    id: 'tp-premier-4',
                    q: 'Quel prophète a annoncé la destruction et écrit les Lamentations ?',
                    choices: ['Yirmeyahou', 'Yecha’ya', 'Yona', 'Éliyahou'],
                    explain: 'Yirmeyahou (Jérémie) avertit longtemps avant la chute de Jérusalem, puis pleura la ville dans Eikha, lue le 9 Av.',
                    src: 'Bava Batra 15a ; Eikha 1',
                    review: true
                },
                {
                    id: 'tp-premier-5',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre l’histoire des deux Temples.',
                    steps: ['Chlomo bâtit le Temple', 'Babylone détruit le Temple', 'Cyrus permet le retour', 'Le second Temple est bâti', 'Rome détruit le Temple'],
                    explain: 'Le premier Temple dure environ 410 ans ; après l’exil de Babylone, le second dure environ 420 ans.',
                    src: 'Melakhim ; ’Ezra 1 et 6 ; Yoma 9a',
                    review: true
                }
            ]
        },

        'tp-second': {
            title: 'Le second Temple',
            questions: [
                {
                    id: 'tp-second-1',
                    q: 'Quel roi perse permet aux Juifs de rentrer bâtir le Temple ?',
                    choices: ['Cyrus', 'A’hachvéroch', 'Darius', 'Nabuchodonosor'],
                    explain: 'Le décret de Cyrus ouvre le retour de Babylone ; ’Ezra et Né’hémia mènent plus tard la reconstruction de la ville et du peuple.',
                    src: '’Ezra 1:1-4',
                    review: true
                },
                {
                    id: 'tp-second-2',
                    q: 'Selon le Talmud, pourquoi le second Temple a-t-il été détruit ?',
                    choices: ['La haine gratuite', 'L’idolâtrie', 'Le meurtre', 'L’oubli de Pessah'],
                    explain: 'On étudiait la Torah et l’on faisait des mitsvot, mais la haine gratuite (sinat ’hinam) a pesé autant que les trois fautes du premier Temple.',
                    src: 'Yoma 9b',
                    review: true
                },
                {
                    id: 'tp-second-3',
                    q: 'Quelle histoire du Talmud illustre cette haine gratuite ?',
                    choices: ['Kamtsa et Bar Kamtsa', 'Hillel et Chamaï', 'Rabbi Akiva et Rachel', 'Honi le traceur de cercles'],
                    explain: 'Un invité humilié publiquement, sans que les Sages présents ne protestent, se venge en dénonçant les Juifs à Rome.',
                    src: 'Guittin 55b-56a',
                    review: true
                },
                {
                    id: 'tp-second-4',
                    q: 'Qui a détruit le second Temple ?',
                    choices: ['Les Romains', 'Les Babyloniens', 'Les Grecs', 'Les Perses'],
                    explain: 'Titus, général romain, prend Jérusalem et brûle le Temple, en l’an 70 de l’ère commune.',
                    src: 'Guittin 56b ; Flavius Josèphe, Guerre des Juifs 6',
                    review: true
                },
                {
                    id: 'tp-second-5',
                    q: 'Que demande Rabban Yo’hanan ben Zakkaï à Vespasien ?',
                    choices: ['Yavné et ses Sages', 'Les trésors du Temple', 'La vie de l’empereur', 'Une armée pour se défendre'],
                    explain: 'Sorti de Jérusalem assiégée, il obtient Yavné et ses Sages : l’étude de la Torah survit à la destruction.',
                    src: 'Guittin 56b',
                    review: true
                },
                {
                    id: 'tp-second-6',
                    q: 'Que reste-t-il aujourd’hui de l’enceinte du Temple ?',
                    choices: ['Le Mur occidental', 'L’autel des sacrifices', 'La porte de Nicanor', 'Le Saint des saints'],
                    explain: 'Le Kotel, mur de soutènement occidental de l’esplanade : selon le Midrach, la Présence divine ne s’en est jamais retirée. La boussole Kotel de l’application en donne la direction.',
                    src: 'Chemot Rabba 2:2 ; Bamidbar Rabba 11:2',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // ROCH HACHANA ET KIPPOUR (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 581 à 624
        // =====================================================================================================================================
        'ti-elloul': {
            title: 'Elloul et les Seli’hot',
            questions: [
                {
                    id: 'ti-elloul-1',
                    q: 'Quel verset les Sages lisent-ils dans les initiales du mot « Elloul » ?',
                    choices: ['« Je suis à mon bien-aimé… »', '« Écoute, Israël… »', '« Au commencement… »', '« Souviens-toi d’Amalek »'],
                    explain: '« Ani lédodi védodi li » : « je suis à mon bien-aimé et mon bien-aimé est à moi » (Chir haChirim 6:2). Elloul est le mois où l’on se rapproche de D.ieu avant le jugement.',
                    src: 'Chir haChirim 6:3 ; Avoudraham',
                    review: true
                },
                {
                    id: 'ti-elloul-2',
                    q: 'Selon l’usage séfarade, quand commence-t-on à dire les Seli’hot ?',
                    choices: ['Le 2 Elloul', 'Le dimanche avant Roch Hachana', 'Le 1er Tichri', 'Après Kippour'],
                    explain: 'Les séfarades disent les Seli’hot tout le mois d’Elloul, à partir du 2 ; les ashkénazes commencent quelques jours avant Roch Hachana.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 581:1 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ti-elloul-3',
                    q: 'Que fait Moché pendant les quarante jours d’Elloul à Kippour ?',
                    choices: [
                        'Il remonte chercher les secondes tables',
                        'Il guide le peuple vers le pays de Canaan',
                        'Il construit le Michkan avec Betsalel',
                        'Il combat Amalek'
                    ],
                    explain: 'Après le veau d’or, Moché remonte le 1er Elloul et redescend à Kippour avec les secondes tables : un jour de pardon pour toujours.',
                    src: 'Rachi sur Devarim 9:18 ; Pirké de-Rabbi Eliézer 46',
                    review: true
                },
                {
                    id: 'ti-elloul-4',
                    q: 'Quelle prière est au cœur des Seli’hot ?',
                    choices: ['Les treize attributs', 'Le Hallel complet', 'Les dix commandements', 'La Amida de Moussaf'],
                    explain: 'Les treize attributs de miséricorde. « Hachem, Hachem, D.ieu miséricordieux et clément… » : le Talmud enseigne que D.ieu a promis de répondre à ceux qui les disent. On ne les dit, comme des paroles saintes, qu’avec un minyan.',
                    src: 'Chemot 34:6-7 ; Roch Hachana 17b ; Choulhan Aroukh, Ora’h ’Haïm 565:5',
                    review: true
                },
                {
                    id: 'ti-elloul-5',
                    q: 'Que fait-on, selon l’usage, la veille de Roch Hachana ?',
                    choices: ['L’annulation des vœux', 'Le jeûne des premiers-nés', 'La recherche du ’hamets', 'La lecture de la Méguila'],
                    explain: 'Devant trois personnes formant un tribunal, on annule les vœux faits dans l’année (hatarat nedarim), pour entrer purifié dans le jour du jugement.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 581 ; Michna Beroura 581',
                    review: true
                },
                {
                    id: 'ti-elloul-6',
                    q: 'Comment appelle-t-on Roch Hachana dans la Torah ?',
                    choices: ['Le jour de la sonnerie', 'Le jour du grand pardon', 'La fête des cabanes', 'Le jour du don de la Torah'],
                    explain: '« Un jour de terou’a (sonnerie) ce sera pour vous » : la Torah ne nomme pas le Nouvel An, elle en donne le chofar.',
                    src: 'Bamidbar 29:1 ; Vayikra 23:24',
                    review: true
                }
            ]
        },

        'ti-rosh': {
            title: 'Roch Hachana',
            questions: [
                {
                    id: 'ti-rosh-1',
                    q: 'Combien de jours dure Roch Hachana en Terre d’Israël ?',
                    choices: ['Deux', 'Un', 'Trois', 'Sept'],
                    explain: 'Même en Israël, Roch Hachana dure deux jours, qui forment « un seul long jour ».',
                    src: 'Beitsa 5a ; Choulhan Aroukh, Ora’h ’Haïm 600',
                    review: true
                },
                {
                    id: 'ti-rosh-2',
                    q: 'De quel animal le chofar est-il de préférence ?',
                    choices: ['D’un bélier', 'D’une vache', 'D’un taureau', 'D’un cheval'],
                    explain: 'Le chofar de bélier rappelle le bélier offert à la place d’Its’hak lors de la Akéda. Une corne de vache est exclue, à cause du veau d’or.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 586:1 ; Roch Hachana 16a et 26a',
                    review: true
                },
                {
                    id: 'ti-rosh-3',
                    q: 'Quels sont les trois sons du chofar ?',
                    choices: ['Teki’a, chevarim, terou’a', 'Kadech, our’hats, karpas', 'Barekh, barou’h, amen', 'Alef, bet, guimel'],
                    explain: 'Un son long (teki’a), trois sons brisés (chevarim), des sons courts et saccadés (terou’a). L’usage est d’en sonner cent, et beaucoup de séfarades cent un.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 590 ; Tossafot, Roch Hachana 33b',
                    review: true
                },
                {
                    id: 'ti-rosh-4',
                    q: 'Roch Hachana tombe un Chabbat. Que fait-on du chofar ?',
                    choices: ['On ne le sonne pas', 'On le sonne deux fois plus', 'On le sonne le soir', 'On le sonne à la maison'],
                    explain: 'Les Sages ont craint qu’on le porte dans la rue pour apprendre à sonner : on ne sonne pas le chofar le Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 588:5 ; Roch Hachana 29b',
                    review: true
                },
                {
                    id: 'ti-rosh-5',
                    q: 'Que sont les « simanim » du soir de Roch Hachana ?',
                    choices: ['Des aliments de bon augure', 'Des sonneries de chofar', 'Des bougies spéciales', 'Des versets de Psaumes'],
                    explain: 'Dattes, haricots, poireau, blette, courge, grenade, tête : chacun avec un « Yehi ratson », souvent un jeu de mots sur son nom.',
                    src: 'Keritot 6a ; Choulhan Aroukh, Ora’h ’Haïm 583:1',
                    review: true
                },
                {
                    id: 'ti-rosh-6',
                    q: 'Quelles trois parties s’ajoutent à la Amida de Moussaf ?',
                    choices: ['Royautés, souvenirs, chofars', 'Pardon, guérison, pluie', 'Paix, Torah, vie', 'Lumière, eau, pain'],
                    explain: 'Malkhouyot, Zikhronot et Chofarot : on proclame D.ieu roi, on Lui demande de Se souvenir de nous, et l’on évoque le chofar du Sinaï et de la délivrance.',
                    src: 'Roch Hachana 16a et 32a ; Choulhan Aroukh, Ora’h ’Haïm 591',
                    review: true
                },
                {
                    id: 'ti-rosh-7',
                    q: 'Selon le Talmud, quels livres sont ouverts à Roch Hachana ?',
                    choices: ['Justes, méchants et moyens', 'Ceux des riches et des pauvres', 'Les cinq livres de la Torah', 'Les registres des tribus'],
                    explain: 'Trois livres : ceux des justes, des méchants et des moyens. Les justes sont inscrits pour la vie, les méchants jugés ; ceux du milieu ont jusqu’à Kippour pour faire téchouva.',
                    src: 'Roch Hachana 16b',
                    review: true
                },
                {
                    id: 'ti-rosh-8',
                    q: 'Qu’est-ce que Tachlikh ?',
                    choices: ['Une prière près d’une eau vive', 'Le repas du deuxième soir', 'La sonnerie finale', 'Le jeûne du 3 Tichri'],
                    explain: 'On dit des versets près d’une eau, si possible avec des poissons : « Tu jetteras au fond de la mer tous leurs péchés ». C’est un usage, répandu aussi chez les séfarades.',
                    src: 'Mikha 7:19 ; Rama, Ora’h ’Haïm 583:2',
                    review: true
                }
            ]
        },

        'ti-dix': {
            title: 'Les dix jours de téchouva',
            questions: [
                {
                    id: 'ti-dix-1',
                    q: 'Que rappelle le jeûne du 3 Tichri ?',
                    choices: ['L’assassinat de Guedalia', 'La destruction du Temple', 'Le décret de Haman', 'La mort de Moché'],
                    explain: 'Après la destruction, Guedalia ben A’hikam, gouverneur des Juifs restés en Judée, fut assassiné : la dernière autonomie disparut. Petit jeûne, de l’aube à la nuit.',
                    src: 'Yirmeyahou 41 ; Zekharia 8:19 ; Choulhan Aroukh, Ora’h ’Haïm 549:1',
                    review: true
                },
                {
                    id: 'ti-dix-2',
                    q: 'Quel changement fait-on dans la Amida pendant les dix jours ?',
                    choices: ['« Hamélekh hakadoch »', '« Morid hatal »', '« Al hanissim »', '« Anénou »'],
                    explain: 'On conclut la troisième bénédiction par « le Roi saint » au lieu de « le D.ieu saint » ; celui qui s’est trompé recommence la Amida.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 582:1 ; Berakhot 12b',
                    review: true
                },
                {
                    id: 'ti-dix-3',
                    q: 'Selon le Rambam, quelles sont les étapes de la téchouva ?',
                    choices: ['Regretter, abandonner, avouer, s’engager', 'Jeûner, donner, prier, partir', 'Pleurer, crier, se taire, oublier', 'Payer, voyager, dormir, attendre'],
                    explain: 'Regretter la faute, l’abandonner, la confesser devant D.ieu, et prendre la résolution de ne pas recommencer.',
                    src: 'Rambam, lois de la téchouva 2:2',
                    review: true
                },
                {
                    id: 'ti-dix-4',
                    q: 'Kippour efface-t-il une faute commise envers son prochain ?',
                    choices: ['Pas avant de l’avoir apaisé', 'Oui, toujours', 'Seulement si elle est petite', 'Non, jamais'],
                    explain: 'Kippour pardonne les fautes envers D.ieu ; pour une faute envers autrui, il faut d’abord réparer et demander pardon. D’où l’usage de se demander pardon la veille de Kippour.',
                    src: 'Michna Yoma 8:9 ; Choulhan Aroukh, Ora’h ’Haïm 606:1',
                    review: true
                },
                {
                    id: 'ti-dix-5',
                    q: 'Que demande-t-on de faire la veille de Kippour ?',
                    choices: ['Manger et boire', 'Jeûner déjà', 'Dormir toute la journée', 'Ne rien manger de chaud'],
                    explain: '« Celui qui mange et boit le 9 est considéré comme s’il avait jeûné le 9 et le 10. » On fait un repas avant le jeûne (séouda mafséket).',
                    src: 'Yoma 81b ; Choulhan Aroukh, Ora’h ’Haïm 604:1',
                    review: true
                },
                {
                    id: 'ti-dix-6',
                    q: 'Comment s’appelle le Chabbat entre Roch Hachana et Kippour ?',
                    choices: ['Chabbat Chouva', 'Chabbat ’Hazon', 'Chabbat Zakhor', 'Chabbat haGadol'],
                    explain: 'D’après la haftara : « Reviens (chouva), Israël, jusqu’à l’Éternel ton D.ieu ».',
                    src: 'Hochéa 14:2',
                    review: true
                }
            ]
        },

        'ti-kippour': {
            title: 'Kippour',
            questions: [
                {
                    id: 'ti-kippour-1',
                    q: 'Combien d’interdits observe-t-on à Kippour ?',
                    choices: ['Cinq', 'Trois', 'Sept', 'Dix'],
                    explain: 'Manger et boire, se laver, s’oindre, porter des chaussures de cuir, et les relations conjugales ; et les travaux interdits comme le Chabbat.',
                    src: 'Vayikra 16:29 ; Choulhan Aroukh, Ora’h ’Haïm 611:1',
                    review: true
                },
                {
                    id: 'ti-kippour-2',
                    q: 'Combien de prières dit-on le jour de Kippour ?',
                    choices: ['Cinq', 'Trois', 'Quatre', 'Sept'],
                    explain: 'Arvit (avec Kol Nidré), Cha’harit, Moussaf, Min’ha et Né’ila, la prière de la « fermeture des portes ».',
                    src: 'Yoma 87b ; Choulhan Aroukh, Ora’h ’Haïm 623',
                    review: true
                },
                {
                    id: 'ti-kippour-3',
                    q: 'Que fait-on au moment de Kol Nidré ?',
                    choices: ['On annule les vœux', 'On sonne le chofar', 'On lit le livre de Yona', 'On rompt le jeûne'],
                    explain: 'Avant la nuit, en talith, on déclare nuls les vœux et serments, pour ne pas entrer dans le jour du jugement avec un engagement non tenu.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 619:1',
                    review: true
                },
                {
                    id: 'ti-kippour-4',
                    q: 'Quel livre lit-on à Min’ha de Kippour ?',
                    choices: ['Le livre de Yona', 'Le livre de Ruth', 'Le livre d’Esther', 'Le livre de Kohelet'],
                    explain: 'L’histoire de Ninive montre que la téchouva sincère annule même un décret sévère.',
                    src: 'Méguila 31a',
                    review: true
                },
                {
                    id: 'ti-kippour-5',
                    q: 'Comment se termine la prière de Né’ila ?',
                    choices: ['Par le Chéma et le chofar', 'Par le Hallel', 'Par le Kiddouch', 'Par la Havdala seulement'],
                    explain: 'On proclame une fois le Chéma, trois fois « Baroukh chem », sept fois « Hachem hou haElohim », puis une sonnerie de chofar.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 623:6',
                    review: true
                },
                {
                    id: 'ti-kippour-6',
                    q: 'Un malade doit manger à Kippour. Que fait-on ?',
                    choices: ['On suit l’avis du médecin', 'Il jeûne quand même', 'Il mange en cachette, sans demander', 'Il attend Né’ila'],
                    explain: 'La vie passe avant tout : on suit le médecin et le Rav. Si cela suffit médicalement, on mange ou l’on boit de petites quantités espacées (selon Rav Ovadia Yossef, moins de 30 g de nourriture toutes les 9 minutes environ, moins de 30 ml de boisson toutes les 5 minutes) ; si le médecin exige davantage, on mange selon son besoin.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 618 ; Yoma 82a-83a ; Yalkout Yossef',
                    review: false
                },
                {
                    id: 'ti-kippour-7',
                    q: 'À partir de quel âge habitue-t-on les enfants à jeûner quelques heures ?',
                    choices: ['Vers neuf ans', 'Dès deux ans', 'À seize ans', 'Seulement après la bar-mitsva'],
                    explain: 'Vers neuf ans pour un enfant en bonne santé, vers dix ans s’il est fragile, garçons comme filles : on retarde le petit-déjeuner d’une heure ou deux, puis davantage selon ses forces. Avant neuf ans, on ne le fait pas jeûner, même s’il le veut.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 616:2 ; Yoma 82a ; Yalkout Yossef',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LA AKÉDA ET YONA (rattachée à Roch Hachana et Kippour)
        // =====================================================================================================================================
        'ak-akeda': {
            title: 'La Akéda',
            questions: [
                {
                    id: 'ak-akeda-1',
                    q: 'Quel jour lit-on l’histoire de la Akéda ?',
                    choices: ['Le 2e jour de Roch Hachana', 'Le jour de Kippour', 'Le 1er jour de Pessah', 'Le Chabbat Chouva'],
                    explain: 'Le premier jour, on lit la naissance d’Its’hak et la prière de ’Hanna ; le second, la Akéda, pour rappeler le mérite d’Avraham.',
                    src: 'Méguila 31a ; Béréchit 22',
                    review: true
                },
                {
                    id: 'ak-akeda-2',
                    q: 'Que répond Avraham quand D.ieu l’appelle ?',
                    choices: ['« Hinéni » : me voici', '« Pourquoi moi ? »', '« Attends demain »', '« Je ne comprends pas »'],
                    explain: 'Avraham répond aussitôt, prêt à faire la volonté de D.ieu ; il se lève tôt le lendemain.',
                    src: 'Béréchit 22:1-3',
                    review: true
                },
                {
                    id: 'ak-akeda-3',
                    q: 'Sur quelle montagne a lieu la Akéda ?',
                    choices: ['Le mont Moriya', 'Le mont Sinaï', 'Le mont Carmel', 'Le mont des Oliviers'],
                    explain: 'Le Temple de Chlomo sera bâti sur le mont Moriya, à Jérusalem.',
                    src: 'Béréchit 22:2 ; Divré haYamim II 3:1',
                    review: true
                },
                {
                    id: 'ak-akeda-4',
                    q: 'Qu’est-ce qui est offert à la place d’Its’hak ?',
                    choices: ['Un bélier', 'Un agneau sans défaut', 'Une colombe blanche', 'Un jeune veau'],
                    explain: 'Un bélier pris par ses cornes dans un buisson. D’où le chofar de bélier : on demande à D.ieu de Se souvenir de la Akéda.',
                    src: 'Béréchit 22:13 ; Roch Hachana 16a',
                    review: true
                },
                {
                    id: 'ak-akeda-5',
                    q: 'Combien d’épreuves Avraham a-t-il traversées, selon Pirké Avot ?',
                    choices: ['Dix', 'Sept', 'Trois', 'Quarante'],
                    explain: '« Avraham fut éprouvé par dix épreuves et les surmonta toutes. » La Akéda est la plus grande.',
                    src: 'Pirké Avot 5:3',
                    review: true
                }
            ]
        },

        'ak-yona': {
            title: 'Le livre de Yona',
            questions: [
                {
                    id: 'ak-yona-1',
                    q: 'Vers quelle ville D.ieu envoie-t-Il Yona ?',
                    choices: ['Ninive', 'Babylone', 'Tarchich', 'Jérusalem'],
                    explain: 'Ninive, la grande ville d’Assyrie, devait entendre l’annonce de sa destruction.',
                    src: 'Yona 1:2',
                    review: true
                },
                {
                    id: 'ak-yona-2',
                    q: 'Que fait d’abord Yona ?',
                    choices: ['Il fuit en bateau', 'Il part aussitôt à Ninive', 'Il prie trois jours', 'Il écrit une lettre'],
                    explain: 'Il s’embarque pour Tarchich, « loin de la face de l’Éternel » ; une tempête s’abat sur le navire.',
                    src: 'Yona 1:3-4',
                    review: true
                },
                {
                    id: 'ak-yona-3',
                    q: 'Combien de temps Yona reste-t-il dans le poisson ?',
                    choices: ['Trois jours', 'Une heure', 'Quarante jours', 'Sept jours'],
                    explain: 'Trois jours et trois nuits. Du ventre du poisson, il prie D.ieu, qui le fait rejeter sur la terre ferme.',
                    src: 'Yona 2:1-11',
                    review: true
                },
                {
                    id: 'ak-yona-4',
                    q: 'Comment réagissent les habitants de Ninive ?',
                    choices: ['Ils changent de conduite', 'Ils chassent Yona de la ville', 'Ils se moquent de lui', 'Ils fuient la ville en masse'],
                    explain: 'Le roi lui-même s’assoit dans la cendre, et chacun « revient de sa mauvaise voie » : D.ieu renonce au malheur. Le Talmud souligne que ce sont leurs actes, pas leur jeûne, qui ont compté.',
                    src: 'Yona 3:5-10 ; Ta’anit 16a',
                    review: true
                },
                {
                    id: 'ak-yona-5',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre l’histoire de Yona.',
                    steps: ['D.ieu envoie Yona à Ninive', 'Yona fuit en bateau', 'La tempête et le poisson', 'Yona prêche à Ninive', 'Le ricin (kikayon) qui sèche'],
                    explain: 'Le livre se termine sur une question de D.ieu : comment ne pas avoir pitié d’une grande ville et de ses habitants ?',
                    src: 'Yona 1 à 4',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // SOUCCOT (arc « L’année ») · Choulhan Aroukh, Ora’h ’Haïm 625 à 669
        // =====================================================================================================================================
        'so-soucca': {
            title: 'La soucca',
            questions: [
                {
                    id: 'so-soucca-1',
                    q: 'Pourquoi habite-t-on dans une soucca ?',
                    choices: ['En souvenir de la sortie d’Égypte', 'Pour fêter les vendanges', 'Pour s’habituer à l’exil', 'Parce que le Temple est détruit'],
                    explain: '« Afin que vos générations sachent que J’ai fait habiter les enfants d’Israël dans des cabanes, quand Je les ai fait sortir d’Égypte. »',
                    src: 'Vayikra 23:42-43',
                    review: true
                },
                {
                    id: 'so-soucca-2',
                    q: 'Avec quoi fait-on le toit (le skhakh) ?',
                    choices: ['Des végétaux coupés', 'Des planches clouées', 'Une bâche en plastique', 'Des branches encore fixées à l’arbre'],
                    explain: 'Il faut un végétal qui a poussé de la terre, détaché du sol, qui n’est ni un aliment ni un ustensile : branches, bambous, palmes.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 629:1',
                    review: true
                },
                {
                    id: 'so-soucca-3',
                    q: 'Quelle part d’ombre doit donner le skhakh ?',
                    choices: ['Plus d’ombre que de soleil', 'Autant de soleil que d’ombre', 'Une ombre totale, sans jour', 'Aucune, c’est symbolique'],
                    explain: 'La soucca doit être plus ombragée qu’ensoleillée ; idéalement, on voit les étoiles à travers le toit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 631:1-3',
                    review: true
                },
                {
                    id: 'so-soucca-4',
                    q: 'Peut-on construire sa soucca sous un arbre ?',
                    choices: ['Non, sous le ciel', 'Oui, c’est même mieux', 'Seulement un arbre fruitier', 'Seulement si l’arbre est petit'],
                    explain: 'Le skhakh doit être directement sous le ciel ; un arbre ou un balcon au-dessus rend la soucca non valable à cet endroit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 626:1',
                    review: true
                },
                {
                    id: 'so-soucca-5',
                    q: 'Combien de murs faut-il au minimum ?',
                    choices: ['Deux et demi', 'Un seul', 'Quatre complets', 'Trois, en pierre'],
                    explain: 'Deux murs complets et un troisième d’au moins un téfa’h suffisent selon la loi ; on fait de préférence trois ou quatre murs solides.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 630:2 ; Soucca 6b',
                    review: true
                },
                {
                    id: 'so-soucca-6',
                    q: 'Quand commence-t-on à construire la soucca, selon l’usage ?',
                    choices: ['Dès la sortie de Kippour', 'Le jour de Souccot', 'Un mois avant', 'Après Sim’hat Torah'],
                    explain: 'On passe ainsi d’une mitsva à une autre : on plante le premier piquet le soir même de Kippour.',
                    src: 'Rama, Ora’h ’Haïm 624:5 et 625:1',
                    review: true
                }
            ]
        },

        'so-habiter': {
            title: 'Habiter la soucca',
            questions: [
                {
                    id: 'so-habiter-1',
                    q: 'Qu’est-il obligatoire de manger dans la soucca ?',
                    choices: ['Un repas de pain', 'Les fruits du dessert', 'L’eau et les boissons', 'Rien du tout'],
                    explain: 'Un repas de pain ou de gâteaux (plus qu’un kabeitsa) se prend dans la soucca ; fruits et boissons peuvent se prendre dehors, mais beaucoup sont plus stricts.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 639:2',
                    review: true
                },
                {
                    id: 'so-habiter-2',
                    q: 'Quelle bénédiction dit-on en mangeant dans la soucca ?',
                    choices: ['« Léychev bassoucca »', '« Al nétilat loulav »', '« Hamotsi » seulement', '« Chéhé’héyanou » chaque jour'],
                    explain: '« … qui nous as ordonné de résider dans la soucca » : on la dit sur un repas de pain ou de gâteaux, selon l’usage séfarade.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 639:8 ; Yalkout Yossef',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'so-habiter-3',
                    q: 'Il pleut fort pendant le repas. Que fait-on ?',
                    choices: ['On peut rentrer manger', 'On reste sous la pluie', 'On jeûne', 'On couvre la soucca d’un toit'],
                    explain: 'Quand la pluie gâterait le plat, on est dispensé : « on habite la soucca comme sa maison ». Celui qui reste malgré tout n’a pas de mérite.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 639:5',
                    review: true
                },
                {
                    id: 'so-habiter-4',
                    q: 'Les femmes ont-elles l’obligation de la soucca ?',
                    choices: ['Non, elles en sont dispensées', 'Oui, comme les hommes', 'Seulement le premier soir', 'Seulement avec leur mari'],
                    explain: 'C’est une mitsva liée au temps. Celle qui mange dans la soucca accomplit une mitsva ; selon l’usage séfarade, elle ne dit pas la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 640:1 ; Yalkout Yossef',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'so-habiter-5',
                    q: 'Qui sont les « ouchpizin » ?',
                    choices: ['Des invités célestes', 'Les voisins de la soucca', 'Les quatre espèces', 'Les pauvres de la ville'],
                    explain: 'Selon le Zohar, Avraham, Its’hak, Ya’akov, Moché, Aharon, Yossef et David viennent chaque soir dans la soucca ; on les invite, et l’on accueille aussi les pauvres.',
                    src: 'Zohar, Émor 103b',
                    review: true
                },
                {
                    id: 'so-habiter-6',
                    q: 'Selon Maran, dort-on dans la soucca ?',
                    choices: ['Oui, comme dans sa maison', 'Non, jamais', 'Seulement le dernier soir', 'Seulement les enfants'],
                    explain: 'Selon Maran, la soucca remplace la maison : on y mange et on y dort. Celui qui souffre du froid, de la pluie, d’un danger ou pour une raison médicale en est dispensé.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 639:1-2',
                    review: false
                }
            ]
        },

        'so-especes': {
            title: 'Les quatre espèces',
            questions: [
                {
                    id: 'so-especes-1',
                    q: 'Quelles sont les quatre espèces ?',
                    choices: ['Loulav, étrog, myrte, saule', 'Blé, orge, vigne, figue', 'Datte, olive, grenade, raisin', 'Cèdre, hysope, laine, bois'],
                    explain: 'Une branche de palmier (loulav), un cédrat (étrog), trois branches de myrte (hadassim) et deux de saule (aravot).',
                    src: 'Vayikra 23:40 ; Choulhan Aroukh, Ora’h ’Haïm 651:1',
                    review: true
                },
                {
                    id: 'so-especes-2',
                    q: 'Selon le Midrach, que représentent les quatre espèces ?',
                    choices: ['Quatre sortes de Juifs', 'Les quatre saisons', 'Les quatre Matriarches', 'Les quatre points cardinaux'],
                    explain: 'L’étrog a goût et parfum (Torah et bonnes actions), le saule ni l’un ni l’autre : on les tient ensemble, comme un seul peuple.',
                    src: 'Vayikra Rabba 30:12',
                    review: true
                },
                {
                    id: 'so-especes-3',
                    q: 'Quelle bénédiction dit-on sur les quatre espèces ?',
                    choices: ['« Al nétilat loulav »', '« Léychev bassoucca »', '« Boré péri ha’èts »', '« Al bi’our ’hamets »'],
                    explain: 'On bénit en tenant le loulav dans la main droite et l’étrog dans la gauche ; le premier jour, on ajoute Chéhé’héyanou.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 651:5 et 662:1',
                    review: true
                },
                {
                    id: 'so-especes-4',
                    q: 'Prend-on les quatre espèces le Chabbat ?',
                    choices: ['Non', 'Oui', 'Seulement à la synagogue', 'Seulement l’étrog'],
                    explain: 'Les Sages ont craint qu’on les porte dans la rue pour apprendre à les agiter : on ne les prend pas le Chabbat.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 658:1 ; Soucca 43a',
                    review: true
                },
                {
                    id: 'so-especes-5',
                    q: 'Quand agite-t-on les quatre espèces à la synagogue ?',
                    choices: ['Pendant le Hallel', 'Pendant la lecture de la Torah', 'Pendant le Kaddich', 'Pendant la Amida'],
                    explain: 'Aux passages « Hodou » et « Ana Hachem hochi’a na » du Hallel, on agite les espèces dans les six directions.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 651:9',
                    review: true
                },
                {
                    id: 'so-especes-6',
                    q: 'Le premier jour, à qui doivent appartenir les quatre espèces ?',
                    choices: ['À celui qui les prend', 'À la synagogue', 'Au rabbin', 'À n’importe qui'],
                    explain: '« Vous prendrez pour vous » : le premier jour, il faut qu’elles soient à soi. On peut les recevoir en cadeau, à condition de les rendre en cadeau.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 658:3-4 ; Soucca 41b',
                    review: true
                },
                {
                    id: 'so-especes-7',
                    q: 'Dans quel ordre les séfarades agitent-ils les quatre espèces ?',
                    choices: ['Sud, nord, est, haut, bas, ouest', 'Est, ouest, nord, sud, haut, bas', 'Haut, bas, puis les quatre côtés', 'Au hasard'],
                    explain: 'Les séfarades suivent l’ordre de l’Arizal : droite (sud), gauche (nord), devant (est), haut, bas, puis derrière (ouest).',
                    src: 'Kaf Ha’haïm 651 ; Cha’ar haKavanot',
                    review: false,
                    rite: 'sefarade'
                }
            ]
        },

        'so-fin': {
            title: 'Hochaana Rabba et Sim’hat Torah',
            questions: [
                {
                    id: 'so-fin-1',
                    q: 'Que fait-on le septième jour, Hochaana Rabba ?',
                    choices: ['Sept tours et les saules', 'Le jeûne et le chofar', 'Le Séder et la matsa', 'La lecture d’Esther'],
                    explain: 'On fait sept fois le tour de l’estrade avec les espèces, puis l’on frappe un bouquet de saules : c’est la clôture du jugement commencé à Roch Hachana.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 664:1 et 664:4 ; Soucca 43b',
                    review: true
                },
                {
                    id: 'so-fin-2',
                    q: 'Qu’est-ce que Chemini Atséret ?',
                    choices: ['Une fête à part, le 8e jour', 'Le 7e jour de Souccot', 'Un jeûne après Souccot', 'Le jour du chofar'],
                    explain: 'Le huitième jour est une fête à part : D.ieu retient Ses enfants un jour de plus, « Ton départ M’est difficile ».',
                    src: 'Bamidbar 29:35 ; Rachi sur Vayikra 23:36',
                    review: true
                },
                {
                    id: 'so-fin-3',
                    q: 'Que célèbre-t-on à Sim’hat Torah ?',
                    choices: ['La fin et le début de la Torah', 'Le don de la Torah au Sinaï', 'La construction du Temple', 'La victoire des Hasmonéens'],
                    explain: 'On termine la lecture de Devarim et l’on reprend Béréchit aussitôt, avec des danses (hakafot). En Israël, Sim’hat Torah tombe le jour de Chemini Atséret.',
                    src: 'Méguila 31a ; Rama, Ora’h ’Haïm 669:1',
                    review: true
                },
                {
                    id: 'so-fin-4',
                    q: 'Quand recommence-t-on à mentionner la pluie dans la Amida ?',
                    choices: ['À Chemini Atséret', 'À Roch Hachana', 'Le 1er ’Hechvan', 'À ’Hanouka'],
                    explain: 'On dit « machiv haroua’h oumorid haguéchem » à partir de Moussaf de Chemini Atséret ; on ne demande la pluie (Barekh ’alénou) que plus tard.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 114:1 ; Ta’anit 2b',
                    review: true
                },
                {
                    id: 'so-fin-5',
                    q: 'Qui est le « ’hatan Torah » ?',
                    choices: ['Celui qui finit la Torah', 'Un jeune marié', 'Le Cohen du jour', 'Celui qui sonne le chofar'],
                    explain: 'Le ’hatan Torah monte pour la fin de Devarim, le ’hatan Béréchit pour le début : deux honneurs de Sim’hat Torah.',
                    src: 'Rama, Ora’h ’Haïm 669:1',
                    review: true
                },
                {
                    id: 'so-fin-6',
                    q: 'En diaspora, mange-t-on dans la soucca à Chemini Atséret ?',
                    choices: ['Oui, sans bénédiction', 'Oui, avec bénédiction', 'Non, jamais', 'Seulement les fruits'],
                    explain: 'En diaspora, le huitième jour pourrait être le septième de Souccot selon l’ancien calendrier : on mange dans la soucca, le soir et le jour, mais sans dire « léychev bassoucca ». En Israël, cette pratique n’existe pas.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 668:1',
                    review: false
                }
            ]
        },

        // =====================================================================================================================================
        // ÎLE · LE DÉSERT ET LES NUÉES (rattachée à Souccot)
        // =====================================================================================================================================
        'de-desert': {
            title: 'Quarante ans au désert',
            questions: [
                {
                    id: 'de-desert-1',
                    q: 'Selon Rabbi Eliézer, que rappellent les souccot ?',
                    choices: ['Les nuées de gloire', 'Les tentes des bergers', 'Les maisons d’Égypte', 'Les cabanes des vendanges'],
                    explain: 'Pour Rabbi Eliézer, les « cabanes » de la Torah sont les nuées qui entouraient le peuple ; pour Rabbi Akiva, de vraies cabanes.',
                    src: 'Soucca 11b',
                    review: true
                },
                {
                    id: 'de-desert-2',
                    q: 'Par le mérite de qui le peuple avait-il le puits dans le désert ?',
                    choices: ['Myriam', 'Moché', 'Aharon', 'Yehochoua'],
                    explain: 'Trois dons : le puits par le mérite de Myriam, les nuées par celui d’Aharon, la manne par celui de Moché.',
                    src: 'Ta’anit 9a',
                    review: true
                },
                {
                    id: 'de-desert-3',
                    q: 'Pourquoi le peuple reste-t-il quarante ans dans le désert ?',
                    choices: ['À cause des explorateurs', 'À cause du veau d’or', 'Parce que la route était longue', 'Pour construire le Temple'],
                    explain: 'Les explorateurs ont parlé mal du pays pendant quarante jours : une année pour chaque jour.',
                    src: 'Bamidbar 14:34',
                    review: true
                },
                {
                    id: 'de-desert-4',
                    q: 'Quels invités le Zohar compte-t-il parmi les ouchpizin ?',
                    choices: [
                        'Les Patriarches, Moché, Aharon, Yossef, David',
                        'Les douze fils de Ya’akov et leur père',
                        'Les prophètes Élie, Élisée et Samuel',
                        'Les rois de Juda'
                    ],
                    explain: 'Sept invités, un par soir : Avraham, Its’hak, Ya’akov, Moché, Aharon, Yossef et David.',
                    src: 'Zohar, Émor 103b',
                    review: true
                },
                {
                    id: 'de-desert-5',
                    q: 'Comment la Torah appelle-t-elle aussi Souccot ?',
                    choices: ['La fête de la récolte', 'La fête des prémices', 'La fête des lumières', 'La fête des sorts'],
                    explain: '« La fête de la récolte (assif), à la fin de l’année, quand tu rentres ton travail des champs. »',
                    src: 'Chemot 23:16',
                    review: true
                }
            ]
        },

        'de-temple': {
            title: 'La joie de Souccot',
            questions: [
                {
                    id: 'de-temple-1',
                    q: 'Quelle fête du Temple était la plus joyeuse ?',
                    choices: ['Sim’hat beit ha-choéva', 'La fête des prémices', 'Le jour de Kippour', 'La Hanoukat ha-bayit'],
                    explain: '« Celui qui n’a pas vu la joie de la fête du puisage de l’eau n’a jamais vu de joie de sa vie. »',
                    src: 'Michna Soucca 5:1 ; Soucca 51a',
                    review: true
                },
                {
                    id: 'de-temple-2',
                    q: 'Que versait-on sur l’autel à Souccot ?',
                    choices: ['De l’eau', 'De l’huile', 'Du lait', 'Du miel'],
                    explain: 'À Souccot, on était jugé sur l’eau de l’année : on versait de l’eau sur l’autel (nissoukh ha-mayim) en plus du vin.',
                    src: 'Roch Hachana 16a ; Michna Soucca 4:9',
                    review: true
                },
                {
                    id: 'de-temple-3',
                    q: 'Pour qui offrait-on soixante-dix taureaux pendant Souccot ?',
                    choices: ['Pour les soixante-dix nations', 'Pour les soixante-dix Anciens', 'Pour les tribus', 'Pour les Cohanim'],
                    explain: 'Les taureaux de Souccot, de treize à sept par jour, font soixante-dix : le Talmud y voit une prière pour les nations du monde.',
                    src: 'Bamidbar 29 ; Soucca 55b',
                    review: true
                },
                {
                    id: 'de-temple-4',
                    q: 'Qu’est-ce que le « Hakhel » ?',
                    choices: ['Le grand rassemblement', 'La prière du soir de Souccot', 'Le repas de la soucca', 'Le dernier jour de Souccot'],
                    explain: 'Le rassemblement du peuple tous les sept ans : après l’année sabbatique, à Souccot, le roi lisait la Torah devant tout le peuple : hommes, femmes et enfants.',
                    src: 'Devarim 31:10-13',
                    review: true
                },
                {
                    id: 'de-temple-5',
                    q: 'Quel roi a inauguré le premier Temple pendant Souccot ?',
                    choices: ['Chlomo', 'David', 'Yochiyahou', '’Hizkiyahou'],
                    explain: 'Chlomo réunit le peuple au septième mois, à la fête, pour inaugurer le Temple.',
                    src: 'Melakhim I 8:2',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // LA CACHEROUTE (arc « Ma maison et les autres ») · Choulhan Aroukh, Yoré Dé’a 13 à 124 ; 294 à 298
        // =====================================================================================================================================
        'ca-animaux': {
            title: 'Les animaux permis',
            questions: [
                {
                    id: 'ca-animaux-1',
                    q: 'Quels signes doit avoir un quadrupède pour être permis ?',
                    choices: ['Ruminer et avoir le sabot fendu', 'Avoir des cornes et une queue', 'Manger de l’herbe seulement', 'Ruminer ou avoir le sabot fendu'],
                    explain: 'Les deux signes sont exigés ensemble : le chameau rumine sans sabot fendu, le porc a le sabot fendu sans ruminer ; tous deux sont interdits.',
                    src: 'Vayikra 11:3-8',
                    review: true
                },
                {
                    id: 'ca-animaux-2',
                    q: 'Quels signes doit avoir un poisson pour être permis ?',
                    choices: ['Des nageoires et des écailles', 'Des écailles seulement', 'Une nageoire sur le dos', 'Une chair blanche et ferme'],
                    explain: '« Tout ce qui a des nageoires et des écailles dans l’eau, vous le mangerez. » Tout poisson à écailles a aussi des nageoires.',
                    src: 'Vayikra 11:9 ; ’Houlin 66b',
                    review: true
                },
                {
                    id: 'ca-animaux-3',
                    q: 'Comment sait-on aujourd’hui qu’un oiseau est permis ?',
                    choices: ['Par une tradition reçue', 'Par la forme de son bec', 'Par la couleur de ses plumes', 'Par son chant'],
                    explain: 'La Torah énumère les oiseaux interdits sans donner de signes ; on ne mange que ceux dont la permission est connue par tradition (poule, dinde, canard, oie, pigeon…).',
                    src: 'Vayikra 11:13-19 ; Choulhan Aroukh, Yoré Dé’a 82:2',
                    review: true
                },
                {
                    id: 'ca-animaux-4',
                    q: 'Quel animal permis faut-il abattre rituellement (che’hita) ?',
                    choices: ['Le bœuf et la volaille', 'Le poisson aussi', 'Seulement le mouton', 'Aucun, s’il est permis'],
                    explain: 'Quadrupèdes et oiseaux permis demandent la che’hita par un cho’het ; les poissons n’en ont pas besoin.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 13:1 ; ’Houlin 27b',
                    review: true
                },
                {
                    id: 'ca-animaux-5',
                    q: 'Pourquoi la viande est-elle salée (cachérisée) après l’abattage ?',
                    choices: ['Pour en retirer le sang', 'Pour la conserver plus longtemps', 'Pour lui donner du goût', 'Pour la rendre plus tendre'],
                    explain: 'La Torah interdit de consommer le sang : on trempe et l’on sale la viande pour l’extraire. La viande vendue cachère l’est en général déjà.',
                    src: 'Vayikra 7:26 ; Choulhan Aroukh, Yoré Dé’a 69',
                    review: true
                },
                {
                    id: 'ca-animaux-6',
                    q: 'Que vérifie-t-on en cassant un œuf ?',
                    choices: ['Qu’il n’a pas de tache de sang', 'Qu’il est bien blanc', 'Qu’il a deux jaunes', 'Qu’il ne flotte pas dans l’eau'],
                    explain: 'Un œuf avec une tache de sang est écarté ; on casse donc les œufs un par un dans un verre avant de les ajouter.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 66:3',
                    review: true
                }
            ]
        },

        'ca-lait': {
            title: 'Le lait et la viande',
            questions: [
                {
                    id: 'ca-lait-1',
                    q: 'Combien de fois la Torah dit-elle « tu ne feras pas cuire le chevreau dans le lait de sa mère » ?',
                    choices: ['Trois fois', 'Une fois', 'Deux fois', 'Quatre fois'],
                    explain: 'Trois fois, d’où trois interdits : cuire ensemble, manger, et en tirer profit.',
                    src: 'Chemot 23:19 et 34:26 ; Devarim 14:21 ; ’Houlin 115b',
                    review: true
                },
                {
                    id: 'ca-lait-2',
                    q: 'La volaille avec du lait est-elle interdite ?',
                    choices: ['Oui, par les Sages', 'Non, c’est permis', 'Seulement le poulet', 'Seulement le Chabbat'],
                    explain: 'La Torah parle du « chevreau » ; les Sages ont étendu l’interdit à la volaille, qu’on confondrait facilement avec la viande.',
                    src: '’Houlin 113a et 116a ; Choulhan Aroukh, Yoré Dé’a 87:3',
                    review: true
                },
                {
                    id: 'ca-lait-3',
                    q: 'Selon l’usage séfarade, combien de temps attend-on après la viande avant le lait ?',
                    choices: ['Six heures', 'Une heure', 'Trois heures', 'Vingt minutes'],
                    explain: 'Maran suit six heures. D’autres communautés ont l’usage d’attendre une ou trois heures : on garde l’usage de sa famille.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 89:1 ; ’Houlin 105a',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'ca-lait-4',
                    q: 'Et après un produit laitier, avant la viande ?',
                    choices: ['Rincer la bouche, laver les mains', 'Attendre six heures', 'Attendre jusqu’au lendemain', 'Rien du tout'],
                    explain: 'On mange un aliment neutre, on se rince la bouche et l’on se lave les mains. Pour un fromage dur et affiné, l’usage séfarade dominant ne demande pas six heures (Rav Ovadia Yossef), mais certaines familles attendent une heure, voire six heures : on suit l’usage de sa famille.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 89:2 ; Yalkout Yossef ; Ben Ich ’Haï',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'ca-lait-5',
                    q: 'Peut-on manger du poisson avec de la viande ?',
                    choices: ['Non, pas ensemble', 'Oui, sans restriction', 'Seulement du saumon', 'Seulement le Chabbat'],
                    explain: 'Les Sages l’interdisent par prudence pour la santé : on les mange séparément, en se rinçant la bouche entre les deux.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 116:2 ; Pessa’him 76b',
                    review: true
                },
                {
                    id: 'ca-lait-6',
                    q: 'Deux personnes mangent à la même table, l’une de la viande, l’autre du fromage. Que faut-il ?',
                    choices: ['Un signe qui sépare', 'Rien de particulier', 'Deux pièces différentes', 'Manger en silence'],
                    explain: 'Une nappe différente ou un objet posé entre eux rappelle de ne pas mélanger.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 88:2',
                    review: true
                }
            ]
        },

        'ca-vaisselle': {
            title: 'La vaisselle',
            questions: [
                {
                    id: 'ca-vaisselle-1',
                    q: 'Pourquoi a-t-on de la vaisselle séparée pour la viande et le lait ?',
                    choices: ['Les ustensiles absorbent le goût', 'Pour l’ordre de la cuisine', 'Par coutume, sans raison', 'Pour la propreté des plats'],
                    explain: 'Un ustensile chaud absorbe le goût de ce qu’on y cuit et le rend ensuite : d’où deux séries, viande et lait.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 93 et 94',
                    review: true
                },
                {
                    id: 'ca-vaisselle-2',
                    q: 'Que fait-on d’une casserole neuve en métal achetée chez un non-Juif ?',
                    choices: ['On l’immerge au mikvé', 'On la passe au four', 'On la lave au savon', 'On la laisse un jour au soleil'],
                    explain: 'Les ustensiles de métal et de verre achetés chez un non-Juif s’immergent dans un mikvé avant usage (tevilat kélim), avec une bénédiction.',
                    src: 'Bamidbar 31:23 ; Choulhan Aroukh, Yoré Dé’a 120:1',
                    review: true
                },
                {
                    id: 'ca-vaisselle-3',
                    q: 'Quelle bénédiction dit-on en immergeant un ustensile ?',
                    choices: ['« Al tevilat kéli »', '« Al nétilat yadaïm »', '« Chéhé’héyanou »', '« Hamotsi »'],
                    explain: '« … qui nous as ordonné l’immersion d’un ustensile » ; pour plusieurs, « al tevilat kélim ».',
                    src: 'Choulhan Aroukh, Yoré Dé’a 120:3',
                    review: true
                },
                {
                    id: 'ca-vaisselle-4',
                    q: 'Une cuillère de lait tombe dans une marmite de viande chaude. Que faire ?',
                    choices: ['Demander à un Rav', 'Jeter tout sans réfléchir', 'Manger, ce n’est rien', 'Rajouter de l’eau'],
                    explain: 'Tout dépend des proportions (souvent un soixantième), de la chaleur et de l’usage récent de la cuillère : on ne décide pas seul.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 94 et 98',
                    review: true
                },
                {
                    id: 'ca-vaisselle-5',
                    q: 'Un ustensile de viande a touché froid un aliment laitier froid. Que faire ?',
                    choices: ['Le laver suffit', 'Le jeter', 'Le cachériser au feu', 'L’immerger au mikvé'],
                    explain: 'À froid et sans aliment piquant, rien n’est absorbé : un bon rinçage suffit.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 91:1',
                    review: true
                }
            ]
        },

        'ca-pain': {
            title: 'Pain, vin et fromage',
            questions: [
                {
                    id: 'ca-pain-1',
                    q: 'Selon l’usage séfarade, que doit faire un Juif pour qu’un plat cuisiné par un non-Juif soit permis ?',
                    choices: ['Poser le plat sur le feu', 'Seulement allumer le feu', 'Goûter le plat', 'Rien de particulier'],
                    explain: 'C’est la règle du « bichoul akoum ». Selon Maran et le Yalkout Yossef, le Juif pose lui-même le plat sur le feu ; allumer le feu ne suffit pas (les ashkénazes, avec le Rama, s’en contentent). Exceptions : un aliment qui se mange cru, et un mets qui n’est pas servi à la table des rois.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 113:1 et 113:7, et le Rama ; Yalkout Yossef',
                    review: false,
                    rite: 'sefarade'
                },
                {
                    id: 'ca-pain-2',
                    q: 'Pourquoi le vin demande-t-il une surveillance particulière ?',
                    choices: ['À cause des libations idolâtres', 'Parce qu’il enivre trop vite', 'Parce qu’il est très cher', 'À cause de sa couleur rouge'],
                    explain: 'Le vin servait aux cultes idolâtres : les Sages ont interdit le vin fait par des non-Juifs. Un vin cachère cuit (mévouchal) reste permis même si un non-Juif le touche.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 123 et 124 ; ’Avoda Zara 29b',
                    review: true
                },
                {
                    id: 'ca-pain-3',
                    q: 'Le fromage demande-t-il une surveillance cachère ?',
                    choices: ['Oui, toujours', 'Non, c’est du lait', 'Seulement le fromage frais', 'Seulement en Israël'],
                    explain: 'La présure peut venir d’un animal non cachère, et les Sages ont décrété que le fromage doit être fait sous surveillance juive.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 115:2 ; ’Avoda Zara 35a',
                    review: true
                },
                {
                    id: 'ca-pain-4',
                    q: 'Qu’est-ce que « prélever la ’hala » ?',
                    choices: ['Retirer un morceau de pâte', 'Bénir le pain du Chabbat', 'Partager le pain avec un pauvre', 'Saler le pain'],
                    explain: 'Quand on pétrit une quantité suffisante de farine, on prélève un morceau de pâte, souvenir de la part donnée au Cohen, et on le brûle. L’outil de la ’hala, dans l’application, donne les quantités et la bénédiction.',
                    src: 'Bamidbar 15:19-21 ; Choulhan Aroukh, Yoré Dé’a 322',
                    review: true
                },
                {
                    id: 'ca-pain-5',
                    q: 'Qui a en premier lieu la mitsva de prélever la ’hala ?',
                    choices: ['La femme de la maison', 'Le boulanger non juif', 'Le rabbin de la ville', 'Le plus jeune enfant'],
                    explain: 'Elle fait partie des mitsvot confiées en particulier aux femmes, comme l’allumage des bougies de Chabbat ; un homme qui pétrit la prélève aussi.',
                    src: 'Michna Chabbat 2:6 ; Choulhan Aroukh, Yoré Dé’a 328',
                    review: true
                }
            ]
        },

        'ca-fruits': {
            title: 'Fruits et légumes',
            questions: [
                {
                    id: 'ca-fruits-1',
                    q: 'Pourquoi vérifie-t-on la salade et les herbes ?',
                    choices: ['À cause des petits insectes', 'Pour enlever la terre', 'Pour voir si elles sont fraîches', 'Par coutume seulement'],
                    explain: 'La Torah interdit les insectes, même minuscules, s’ils sont visibles à l’œil nu : on lave et l’on vérifie feuille par feuille.',
                    src: 'Vayikra 11:41-43 ; Choulhan Aroukh, Yoré Dé’a 84',
                    review: true
                },
                {
                    id: 'ca-fruits-2',
                    q: 'Que sont les fruits de « ’orla » ?',
                    choices: ['Ceux des trois premières années', 'Ceux tombés de l’arbre', 'Ceux qui ne sont pas mûrs', 'Ceux de l’année sabbatique'],
                    explain: 'Les fruits d’un arbre pendant ses trois premières années sont interdits, en Israël comme hors d’Israël.',
                    src: 'Vayikra 19:23 ; Choulhan Aroukh, Yoré Dé’a 294:1 et 294:8',
                    review: true
                },
                {
                    id: 'ca-fruits-3',
                    q: 'Peut-on greffer un pommier sur un poirier ?',
                    choices: ['Non', 'Oui', 'Seulement en Israël', 'Seulement en hiver'],
                    explain: 'Greffer deux espèces différentes est interdit (kil’ayim), partout ; manger le fruit d’une telle greffe reste permis.',
                    src: 'Vayikra 19:19 ; Choulhan Aroukh, Yoré Dé’a 295:1',
                    review: true
                },
                {
                    id: 'ca-fruits-4',
                    q: 'Que faut-il faire avec des fruits et légumes cultivés en Israël ?',
                    choices: ['Prélever les dîmes', 'Les laver trois fois', 'Les bénir deux fois', 'Les garder un an'],
                    explain: 'Les produits de la Terre d’Israël demandent le prélèvement des térouma et ma’asserot ; une bonne cachérout s’en charge, sinon on les prélève soi-même.',
                    src: 'Bamidbar 18 ; Choulhan Aroukh, Yoré Dé’a 331',
                    review: true
                },
                {
                    id: 'ca-fruits-5',
                    q: 'Qu’est-ce que la chemita ?',
                    choices: ['L’année de repos de la terre', 'Un fruit qu’on mange à Pessah', 'Une dîme pour les pauvres', 'Un jeûne d’été'],
                    explain: 'Tous les sept ans, la terre d’Israël se repose ; ses produits ont une sainteté particulière et des lois propres.',
                    src: 'Vayikra 25:1-7',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // MÉZOUZA ET CHAATNEZ · Choulhan Aroukh, Yoré Dé’a 285 à 291 ; 298 à 304
        // =====================================================================================================================================
        'mz-mezouza': {
            title: 'La mézouza',
            questions: [
                {
                    id: 'mz-mezouza-1',
                    q: 'Quels passages sont écrits dans la mézouza ?',
                    choices: ['Les deux premiers du Chéma', 'Les dix commandements', 'Le psaume 91', 'La bénédiction des Cohanim'],
                    explain: '« Chéma Israël » et « Véhaya im chamo’a », qui ordonnent : « tu les écriras sur les montants de ta maison ».',
                    src: 'Devarim 6:9 et 11:20 ; Choulhan Aroukh, Yoré Dé’a 288:1',
                    review: true
                },
                {
                    id: 'mz-mezouza-2',
                    q: 'Qui écrit le parchemin de la mézouza ?',
                    choices: ['Un sofer', 'Une imprimerie', 'N’importe quel adulte', 'Le propriétaire'],
                    explain: 'Comme les téfilines, à la main, à l’encre, sur parchemin : un texte imprimé ne vaut pas.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 288',
                    review: true
                },
                {
                    id: 'mz-mezouza-3',
                    q: 'Quel Nom est écrit au dos du parchemin ?',
                    choices: ['Chaddaï', 'Elohim', 'Adonaï', 'Tsevaot'],
                    explain: 'On l’explique comme les initiales de « Gardien des portes d’Israël » (Chomer Delatot Israël).',
                    src: 'Rama, Yoré Dé’a 288:15',
                    review: true
                },
                {
                    id: 'mz-mezouza-4',
                    q: 'Selon le Rambam, quel est le but de la mézouza ?',
                    choices: ['Se souvenir de D.ieu en passant', 'Décorer l’entrée de la maison', 'Porter chance seulement', 'Marquer un bien juif'],
                    explain: 'En entrant et en sortant, on rencontre l’unité de D.ieu et l’on se réveille de la routine ; ce n’est pas une amulette.',
                    src: 'Rambam, lois de la mézouza 6:13',
                    review: true
                },
                {
                    id: 'mz-mezouza-5',
                    q: 'Tous les combien fait-on vérifier les mézouzot d’une maison ?',
                    choices: ['Deux fois en sept ans', 'Chaque année à Roch Hachana', 'Jamais', 'Chaque mois'],
                    explain: 'Le parchemin peut s’abîmer avec le temps, l’humidité ou le soleil : on le fait vérifier par un sofer.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 291:1 ; Yoma 11a',
                    review: true
                }
            ]
        },

        'mz-fixer': {
            title: 'Où et comment la fixer',
            questions: [
                {
                    id: 'mz-fixer-1',
                    q: 'Sur quel montant de la porte fixe-t-on la mézouza ?',
                    choices: ['À droite en entrant', 'À gauche en entrant', 'Au-dessus de la porte', 'Au milieu de la porte'],
                    explain: 'On la place sur le montant droit, en entrant dans la pièce.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 289:2 ; Mena’hot 34a',
                    review: true
                },
                {
                    id: 'mz-fixer-2',
                    q: 'À quelle hauteur ?',
                    choices: ['Au début du tiers supérieur', 'Tout en bas du montant', 'Au milieu exact', 'Tout en haut'],
                    explain: 'Au début du tiers supérieur du montant, à environ un téfa’h du haut au moins.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 289:2',
                    review: true
                },
                {
                    id: 'mz-fixer-3',
                    q: 'Selon l’usage séfarade, comment pose-t-on la mézouza ?',
                    choices: ['Verticale', 'Inclinée vers l’intérieur', 'Horizontale', 'À l’envers'],
                    explain: 'Les séfarades la posent droite, selon Maran ; les ashkénazes l’inclinent, pour concilier Rachi et Rabbénou Tam.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 289:6 et le Rama',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'mz-fixer-4',
                    q: 'Quelle pièce ne reçoit pas de mézouza ?',
                    choices: ['Les toilettes', 'La cuisine', 'La chambre', 'Le salon'],
                    explain: 'Les pièces d’habitation ont une mézouza ; pas les toilettes ni la salle de bains.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 286:2',
                    review: true
                },
                {
                    id: 'mz-fixer-5',
                    q: 'Un locataire hors d’Israël : dans quel délai pose-t-il la mézouza ?',
                    choices: ['Dans les trente jours', 'Le jour même', 'Après un an', 'Jamais, il n’est pas propriétaire'],
                    explain: 'Hors d’Israël, le locataire a trente jours ; en Israël, on la pose aussitôt.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 286:22 ; Mena’hot 44a',
                    review: true
                },
                {
                    id: 'mz-fixer-6',
                    q: 'Quelle bénédiction dit-on en fixant la mézouza ?',
                    choices: ['« Likboa mézouza »', '« Al nétilat yadaïm »', '« Chéhé’héyanou » seulement', 'Aucune bénédiction'],
                    explain: '« … qui nous as ordonné de fixer la mézouza » ; une seule bénédiction couvre toutes les portes posées à la suite.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 289:1',
                    review: true
                }
            ]
        },

        'mz-chaatnez': {
            title: 'Le chaatnez',
            questions: [
                {
                    id: 'mz-chaatnez-1',
                    q: 'Qu’est-ce que le chaatnez ?',
                    choices: ['Laine et lin mêlés', 'Coton et soie mêlés', 'Cuir et laine mêlés', 'Tout tissu synthétique'],
                    explain: '« Tu ne porteras pas de chaatnez, laine et lin ensemble. »',
                    src: 'Devarim 22:11 ; Vayikra 19:19',
                    review: true
                },
                {
                    id: 'mz-chaatnez-2',
                    q: 'Quelle laine est concernée par l’interdit ?',
                    choices: ['La laine de mouton', 'Toute laine animale', 'La laine de chèvre', 'La laine de chameau'],
                    explain: 'Seules la laine de mouton (ou de bélier) et le lin forment le chaatnez.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 298:1',
                    review: true
                },
                {
                    id: 'mz-chaatnez-3',
                    q: 'Comment éviter le chaatnez dans un costume ?',
                    choices: ['Le faire vérifier', 'Lire l’étiquette suffit', 'Le laver à chaud', 'Le porter retourné'],
                    explain: 'Du lin peut se cacher dans les doublures et les renforts du col : on le fait contrôler dans un laboratoire de chaatnez.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 302',
                    review: true
                },
                {
                    id: 'mz-chaatnez-4',
                    q: 'Le chaatnez fait partie de quelle famille d’interdits ?',
                    choices: ['Les kil’ayim, les mélanges', 'Les interdits de Chabbat', 'Les lois de pureté', 'Les lois des vœux'],
                    explain: 'La Torah interdit aussi de semer deux espèces ensemble, de greffer et d’accoupler deux espèces animales.',
                    src: 'Vayikra 19:19 ; Devarim 22:9-11',
                    review: true
                },
                {
                    id: 'mz-chaatnez-5',
                    q: 'Pourquoi ces mélanges sont-ils interdits ?',
                    choices: ['C’est un ’hok, sans raison donnée', 'Pour des raisons d’hygiène', 'Parce que c’est inconfortable', 'Pour soutenir le commerce juif'],
                    explain: 'Le chaatnez est un des « ’houkim », des décrets dont la Torah ne donne pas la raison : on l’accomplit par fidélité.',
                    src: 'Rachi sur Vayikra 19:19 ; Yoma 67b',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // LA TSÉDAKA · Choulhan Aroukh, Yoré Dé’a 247 à 259
        // =====================================================================================================================================
        'ts-donner': {
            title: 'Donner',
            questions: [
                {
                    id: 'ts-donner-1',
                    q: 'D’où vient le mot « tsédaka » ?',
                    choices: ['De tsédek, la justice', 'De ’hessed, la bonté', 'De tsadik, le juste', 'De tsar, la détresse'],
                    explain: 'Donner au pauvre n’est pas seulement de la générosité : c’est rendre justice, car ce que l’on possède est confié par D.ieu.',
                    src: 'Devarim 15:7-8 ; Choulhan Aroukh, Yoré Dé’a 247:1',
                    review: true
                },
                {
                    id: 'ts-donner-2',
                    q: 'Un pauvre qui reçoit la tsédaka doit-il aussi en donner ?',
                    choices: ['Oui, même un peu', 'Non, jamais', 'Seulement à Pourim', 'Seulement s’il le veut'],
                    explain: 'Même celui qui vit de la tsédaka donne selon ses moyens.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 248:1 ; Guittin 7b',
                    review: true
                },
                {
                    id: 'ts-donner-3',
                    q: 'À qui donne-t-on d’abord ?',
                    choices: ['À sa famille proche', 'Au plus lointain d’abord', 'Aux plus riches', 'Au hasard'],
                    explain: 'Les pauvres de sa famille d’abord, puis ceux de sa ville, puis ceux d’Israël ; les pauvres de Terre d’Israël ont aussi une priorité.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 251:3 ; Bava Metsia 71a',
                    review: true
                },
                {
                    id: 'ts-donner-4',
                    q: 'Comment donne-t-on ?',
                    choices: ['Avec un visage aimable', 'En faisant la leçon', 'En public, pour l’exemple', 'Avec impatience'],
                    explain: 'Celui qui donne de mauvaise grâce perd son mérite, même s’il donne beaucoup ; une parole bienveillante compte aussi.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 249:3',
                    review: true
                },
                {
                    id: 'ts-donner-5',
                    q: 'Peut-on donner plus d’un cinquième de ses biens ?',
                    choices: ['En général, non', 'Oui, c’est même conseillé', 'Oui, la moitié', 'Seulement à la synagogue'],
                    explain: 'Les Sages limitent les dons à un cinquième, pour ne pas devenir soi-même dépendant des autres.',
                    src: 'Ketoubot 50a ; Choulhan Aroukh, Yoré Dé’a 249:1',
                    review: true
                },
                {
                    id: 'ts-donner-6',
                    q: 'Que dit le livre des Proverbes de la tsédaka ?',
                    choices: ['« Elle sauve de la mort »', '« Elle rend riche »', '« Elle est facultative »', '« Elle vient après la prière »'],
                    explain: '« La tsédaka sauve de la mort » : on la joint à la prière et à la téchouva, notamment pendant les jours redoutables.',
                    src: 'Michlé 10:2 ; Bava Batra 10a',
                    review: true
                }
            ]
        },

        'ts-maasser': {
            title: 'Le maasser',
            questions: [
                {
                    id: 'ts-maasser-1',
                    q: 'Qu’est-ce que le maasser kessafim ?',
                    choices: ['Un dixième de ses gains', 'Un impôt de l’État', 'La dîme des récoltes seulement', 'Une offrande au Temple'],
                    explain: 'On donne un dixième de ses bénéfices nets à la tsédaka ; certains vont jusqu’à un cinquième.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 249:1 ; Ta’anit 9a',
                    review: true
                },
                {
                    id: 'ts-maasser-2',
                    q: 'Sur quoi calcule-t-on le maasser ?',
                    choices: ['Sur le gain net', 'Sur toute la fortune', 'Sur les dépenses', 'Sur le salaire brut seulement'],
                    explain: 'Sur le gain net : on déduit les frais directement liés au revenu (déplacements, matériel, dépenses de l’activité), pas les dépenses personnelles du foyer. Pour les impôts, les pertes ou les revenus irréguliers, on demande à un Rav.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 249 ; Ahavat ’Hessed',
                    review: false
                },
                {
                    id: 'ts-maasser-3',
                    q: 'Peut-on « mettre D.ieu à l’épreuve » par le maasser ?',
                    choices: ['Oui, c’est même permis', 'Non, c’est interdit', 'Seulement les Cohanim', 'Seulement en Israël'],
                    explain: '« Mettez-Moi à l’épreuve en cela… si Je ne vous ouvre les fenêtres du ciel » : c’est le seul domaine où c’est permis. Le Talmud lit « asser té’asser » : donne la dîme pour t’enrichir.',
                    src: 'Malakhi 3:10 ; Ta’anit 9a',
                    review: true
                },
                {
                    id: 'ts-maasser-4',
                    q: 'Peut-on payer avec l’argent du maasser une mitsva qu’on doit faire soi-même ?',
                    choices: ['Non, en règle générale', 'Oui, toujours', 'Oui, pour ses téfilines', 'Oui, pour son étrog'],
                    explain: 'Le maasser est pour les pauvres et les œuvres de tsédaka, pas pour s’acquitter de ses propres obligations ; certains cas se discutent avec un Rav.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 249:1 et le Rama',
                    review: true
                },
                {
                    id: 'ts-maasser-5',
                    q: 'Qui a donné le premier une dîme, dans la Torah ?',
                    choices: ['Avraham', 'Moché', 'Noa’h', 'Adam'],
                    explain: 'Avraham donne la dîme de tout à Malki-Tsédek ; Ya’akov promet ensuite de donner le dixième de ce qu’il recevra.',
                    src: 'Béréchit 14:20 et 28:22',
                    review: true
                }
            ]
        },

        'ts-degres': {
            title: 'Les degrés de la tsédaka',
            questions: [
                {
                    id: 'ts-degres-1',
                    q: 'Selon le Rambam, quel est le plus haut degré de la tsédaka ?',
                    choices: ['Aider à devenir autonome', 'Donner en public', 'Donner beaucoup d’argent', 'Donner sans y penser'],
                    explain: 'Donner un prêt, un emploi ou une association, pour que l’autre n’ait plus besoin de personne.',
                    src: 'Rambam, lois des dons aux pauvres 10:7',
                    review: true
                },
                {
                    id: 'ts-degres-2',
                    type: 'ordre',
                    q: 'Remettez dans l’ordre, du plus haut au plus bas, ces degrés du Rambam.',
                    steps: ['Rendre le pauvre autonome', 'Donner sans que l’un connaisse l’autre', 'Le donneur connaît le pauvre, pas l’inverse', 'Le pauvre connaît le donneur, pas l’inverse', 'Donner avant qu’on demande', 'Donner après qu’on a demandé'],
                    explain: 'Plus le pauvre est préservé de la honte et de la dépendance, plus la tsédaka est grande. Viennent ensuite donner moins que ce qu’il faut avec bonne grâce, puis donner de mauvaise grâce.',
                    src: 'Rambam, lois des dons aux pauvres 10:7-14',
                    review: true
                },
                {
                    id: 'ts-degres-3',
                    q: 'Quel est le plus bas des huit degrés ?',
                    choices: ['Donner de mauvaise grâce', 'Donner peu', 'Donner en secret', 'Donner devant tout le monde'],
                    explain: 'Même ainsi, c’est encore de la tsédaka ; mais l’attitude compte autant que le don.',
                    src: 'Rambam, lois des dons aux pauvres 10:14',
                    review: true
                },
                {
                    id: 'ts-degres-4',
                    q: 'Que dit le Talmud de celui qui donne une pièce au pauvre et de celui qui l’apaise par des paroles ?',
                    choices: ['L’apaiser vaut plus encore', 'Seule la pièce compte', 'Les paroles ne comptent pas', 'Il vaut mieux ne rien dire'],
                    explain: 'Celui qui donne une pièce reçoit six bénédictions, celui qui l’apaise par des paroles, onze.',
                    src: 'Bava Batra 9b',
                    review: true
                },
                {
                    id: 'ts-degres-5',
                    q: 'Qu’est-ce que le ’hessed, à côté de la tsédaka ?',
                    choices: ['La bonté, de son argent et de soi', 'Un impôt pour la synagogue', 'Une dîme sur les récoltes', 'Une prière du soir'],
                    explain: 'La tsédaka se donne par l’argent ; le ’hessed (visiter un malade, accueillir, accompagner) se fait aussi de sa personne, pour pauvres et riches, vivants et morts.',
                    src: 'Soucca 49b',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // LA PAROLE · Rambam, lois des comportements 6 et 7 ; ’Hafets ’Haïm
        // =====================================================================================================================================
        'pa-medisance': {
            title: 'La médisance',
            questions: [
                {
                    id: 'pa-medisance-1',
                    q: 'Qu’est-ce que le « lachon hara » ?',
                    choices: ['Dire du mal vrai sur quelqu’un', 'Dire un mensonge sur quelqu’un', 'Crier sur quelqu’un', 'Parler trop fort'],
                    explain: 'Même vrai, un propos qui rabaisse quelqu’un ou peut lui nuire est interdit. Si c’est faux, c’est plus grave encore : « motsi chem ra », la calomnie.',
                    src: 'Vayikra 19:16 ; ’Hafets ’Haïm 1:1 ; ’Arakhin 15b',
                    review: true
                },
                {
                    id: 'pa-medisance-2',
                    q: 'Écouter du lachon hara est-il permis ?',
                    choices: ['Non, c’est interdit aussi', 'Oui, seul celui qui parle faute', 'Oui, si on n’y croit pas', 'Seulement entre amis'],
                    explain: 'Écouter et croire la médisance est interdit ; on évite d’entendre, ou l’on change de sujet.',
                    src: '’Hafets ’Haïm 6 ; Pessa’him 118a',
                    review: true
                },
                {
                    id: 'pa-medisance-3',
                    q: 'Quel personnage biblique a été puni pour avoir mal parlé de Moché ?',
                    choices: ['Myriam', 'Aharon', 'Kora’h', 'Yitro'],
                    explain: 'Myriam fut frappée de tsaraat ; la Torah demande de « se souvenir de ce que D.ieu a fait à Myriam ».',
                    src: 'Bamidbar 12 ; Devarim 24:9',
                    review: true
                },
                {
                    id: 'pa-medisance-4',
                    q: 'Qui a écrit le grand livre des lois de la parole ?',
                    choices: ['Le ’Hafets ’Haïm', 'Le Rambam', 'Rachi', 'Le Ben Ich ’Haï'],
                    explain: 'Rabbi Israël Méïr Kagan a pris le nom de son livre, « ’Hafets ’Haïm » (« qui désire la vie »), d’après le verset : « garde ta langue du mal ».',
                    src: 'Téhilim 34:13-14',
                    review: true
                },
                {
                    id: 'pa-medisance-5',
                    q: 'Peut-on avertir quelqu’un d’un danger réel, même en parlant d’un autre ?',
                    choices: ['Oui, sous conditions', 'Non, jamais', 'Oui, en exagérant un peu', 'Seulement par écrit'],
                    explain: 'Pour protéger quelqu’un (to’elet), on peut parler, à condition d’être sûr des faits, de ne pas exagérer, et d’avoir une intention utile ; les détails se demandent à un Rav.',
                    src: '’Hafets ’Haïm, Lachon hara 10',
                    review: true
                }
            ]
        },

        'pa-colportage': {
            title: 'Le colportage',
            questions: [
                {
                    id: 'pa-colportage-1',
                    q: 'Qu’est-ce que la « rekhilout » ?',
                    choices: ['Rapporter ce qu’on a dit de lui', 'Faire un petit mensonge', 'Insulter quelqu’un', 'Révéler un secret de famille'],
                    explain: 'Dire à quelqu’un « untel a dit ceci de toi » sème la discorde, même si c’est vrai.',
                    src: 'Vayikra 19:16 ; Rambam, lois des comportements 7:2',
                    review: true
                },
                {
                    id: 'pa-colportage-2',
                    q: 'Qu’est-ce que la « poussière de lachon hara » ?',
                    choices: ['Une allusion qui fait médire', 'Un vieux livre abîmé', 'Un mensonge vite oublié', 'Une parole de Torah'],
                    explain: 'Une remarque comme « ne parlons pas d’untel » ou un éloge exagéré en public peut suffire à provoquer la médisance.',
                    src: 'Bava Batra 165a ; ’Arakhin 15b',
                    review: true
                },
                {
                    id: 'pa-colportage-3',
                    q: 'Selon le Talmud, combien de personnes le lachon hara blesse-t-il ?',
                    choices: ['Trois', 'Une', 'Deux', 'Quatre'],
                    explain: 'Celui qui parle, celui qui écoute et celui dont on parle.',
                    src: '’Arakhin 15b',
                    review: true
                },
                {
                    id: 'pa-colportage-4',
                    q: 'Que faire si l’on est pris dans une conversation de médisance ?',
                    choices: ['Changer de sujet ou partir', 'Écouter sans rien dire', 'Ajouter ce qu’on sait', 'Rire avec les autres'],
                    explain: 'On essaie de détourner la conversation, de défendre la personne, ou de partir ; on ne croit pas ce qu’on a entendu.',
                    src: '’Hafets ’Haïm 6',
                    review: true
                },
                {
                    id: 'pa-colportage-5',
                    q: 'Peut-on dire du mal de quelqu’un « pour rire » ?',
                    choices: ['Non, c’est aussi interdit', 'Oui, si tout le monde rit', 'Oui, entre amis proches', 'Oui, s’il n’est pas là'],
                    explain: 'Même sans haine et sur le ton de la plaisanterie, la parole rabaisse : c’est encore de la médisance.',
                    src: 'Rambam, lois des comportements 7:4 ; ’Hafets ’Haïm, Lachon hara 3:3',
                    review: true
                }
            ]
        },

        'pa-blesser': {
            title: 'Blesser par la parole',
            questions: [
                {
                    id: 'pa-blesser-1',
                    q: 'Qu’est-ce que « ona’at dévarim » ?',
                    choices: ['Blesser par des paroles', 'Tromper sur le prix', 'Promettre en vain', 'Parler pendant la prière'],
                    explain: '« Vous ne vous blesserez pas l’un l’autre » : le Talmud dit que c’est plus grave que tromper sur l’argent.',
                    src: 'Vayikra 25:17 ; Bava Metsia 58b',
                    review: true
                },
                {
                    id: 'pa-blesser-2',
                    q: 'À quoi le Talmud compare-t-il le fait d’humilier quelqu’un en public ?',
                    choices: ['À verser son sang', 'À le voler', 'À lui mentir', 'À l’oublier'],
                    explain: 'Le visage rougit puis blanchit : c’est comme verser son sang.',
                    src: 'Bava Metsia 58b',
                    review: true
                },
                {
                    id: 'pa-blesser-3',
                    q: 'Peut-on rappeler à quelqu’un qui a fait téchouva son passé ?',
                    choices: ['Non', 'Oui', 'Seulement en riant', 'Seulement s’il l’a déjà raconté'],
                    explain: 'On ne dit pas à un baal téchouva « souviens-toi de tes actes d’avant », ni à un converti « souviens-toi de tes ancêtres ».',
                    src: 'Bava Metsia 58b ; Choulhan Aroukh, ’Hochen Michpat 228:4',
                    review: true
                },
                {
                    id: 'pa-blesser-4',
                    q: 'Comment faire un reproche (tokha’ha) ?',
                    choices: ['En privé, avec douceur', 'En public, pour l’exemple', 'Par écrit, sans signer', 'En criant, pour être entendu'],
                    explain: '« Tu reprendras ton prochain, et tu ne porteras pas de faute à cause de lui » : sans l’humilier, en privé, avec douceur.',
                    src: 'Vayikra 19:17 ; Rambam, lois des comportements 6:7-8',
                    review: true
                },
                {
                    id: 'pa-blesser-5',
                    q: 'Peut-on donner un surnom moqueur à quelqu’un ?',
                    choices: ['Non, c’est interdit', 'Oui, entre amis', 'Oui, s’il est drôle', 'Seulement aux enfants'],
                    explain: 'Le Talmud compte celui qui affuble son prochain d’un sobriquet humiliant parmi ceux qui « descendent au Guéhinam et n’en remontent pas ».',
                    src: 'Bava Metsia 58b-59a',
                    review: true
                }
            ]
        },

        'pa-verite': {
            title: 'La vérité',
            questions: [
                {
                    id: 'pa-verite-1',
                    q: 'Que dit la Torah sur le mensonge ?',
                    choices: ['« Éloigne-toi du mensonge »', '« Mens rarement »', '« Ne mens qu’aux étrangers »', 'Rien de particulier'],
                    explain: '« Midvar chéker tir’hak » : on ne dit pas seulement « ne mens pas », mais « éloigne-toi » de ce qui est faux.',
                    src: 'Chemot 23:7',
                    review: true
                },
                {
                    id: 'pa-verite-2',
                    q: 'Peut-on modifier un peu la vérité pour la paix ?',
                    choices: ['Oui, pour la paix', 'Non, jamais', 'Oui, pour gagner de l’argent', 'Oui, pour se vanter'],
                    explain: 'D.ieu Lui-même a modifié les paroles de Sarah pour ne pas blesser Avraham : pour la paix, on peut arrondir la vérité.',
                    src: 'Yevamot 65b ; Béréchit 18:12-13',
                    review: true
                },
                {
                    id: 'pa-verite-3',
                    q: 'Qu’est-ce que la « gnévat da’at » ?',
                    choices: ['Tromper sur ses intentions', 'Voler un livre', 'Oublier sa leçon', 'Copier le devoir d’un ami'],
                    explain: '« Voler l’esprit » de quelqu’un, lui faire croire qu’on lui fait une faveur qu’on ne fait pas, est interdit, même envers un non-Juif.',
                    src: '’Houlin 94a ; Choulhan Aroukh, ’Hochen Michpat 228:6',
                    review: true
                },
                {
                    id: 'pa-verite-4',
                    q: 'Quel est le « sceau » de D.ieu, selon le Talmud ?',
                    choices: ['La vérité (émet)', 'La lumière', 'La paix (chalom)', 'La force'],
                    explain: 'Émet s’écrit avec la première, la lettre du milieu et la dernière de l’alphabet : la vérité tient du début à la fin.',
                    src: 'Chabbat 55a',
                    review: true
                },
                {
                    id: 'pa-verite-5',
                    q: 'Pourquoi beaucoup ajoutent-ils « bli néder » à une promesse ?',
                    choices: ['Pour ne pas en faire un vœu', 'Par simple politesse', 'Pour porter chance', 'Pour la rendre plus forte'],
                    explain: 'Un engagement de mitsva peut devenir un vœu ; « sans vœu » évite de s’y lier, car manquer à un vœu est grave.',
                    src: 'Kohelet 5:4 ; Choulhan Aroukh, Yoré Dé’a 203:4',
                    review: true
                }
            ]
        },

        // =====================================================================================================================================
        // PARENTS, MAÎTRES ET ENFANTS · Choulhan Aroukh, Yoré Dé’a 240 à 245
        // =====================================================================================================================================
        'fa-parents': {
            title: 'Honorer ses parents',
            questions: [
                {
                    id: 'fa-parents-1',
                    q: 'Quelles sont les deux mitsvot envers les parents ?',
                    choices: ['Les honorer et les craindre', 'Les nourrir et les loger', 'Les écouter et les imiter', 'Les visiter et les appeler'],
                    explain: '« Honore ton père et ta mère » et « chacun craindra sa mère et son père ».',
                    src: 'Chemot 20:12 ; Vayikra 19:3 ; Kiddouchin 31b',
                    review: true
                },
                {
                    id: 'fa-parents-2',
                    q: 'Que comprend l’« honneur » (kavod) dû aux parents ?',
                    choices: ['Les servir et les aider', 'Ne jamais leur parler', 'Leur obéir en tout', 'Leur donner tout son argent'],
                    explain: 'Les nourrir, les habiller, les accompagner, de bon cœur.',
                    src: 'Kiddouchin 31b ; Choulhan Aroukh, Yoré Dé’a 240:4',
                    review: true
                },
                {
                    id: 'fa-parents-3',
                    q: 'Que comprend la « crainte » (mora) des parents ?',
                    choices: ['Ne pas les contredire', 'Avoir peur d’eux', 'Ne pas leur parler', 'Partir loin de la maison'],
                    explain: 'Ne pas s’asseoir à leur place, ne pas les contredire, ne pas les appeler par leur prénom.',
                    src: 'Kiddouchin 31b ; Choulhan Aroukh, Yoré Dé’a 240:2',
                    review: true
                },
                {
                    id: 'fa-parents-4',
                    q: 'Quelle récompense la Torah promet-elle pour l’honneur des parents ?',
                    choices: ['Une longue vie', 'La richesse', 'La sagesse', 'La royauté d’Israël'],
                    explain: '« Afin que tes jours se prolongent sur la terre que l’Éternel ton D.ieu te donne. »',
                    src: 'Chemot 20:12',
                    review: true
                },
                {
                    id: 'fa-parents-5',
                    q: 'Un père demande à son fils de transgresser une mitsva. Que fait le fils ?',
                    choices: ['Il ne lui obéit pas', 'Il lui obéit', 'Il en fait la moitié', 'Il attend un an'],
                    explain: '« Chacun craindra sa mère et son père, et Mes Chabbatot vous les garderez » : parents et enfants sont tous tenus d’honorer D.ieu.',
                    src: 'Vayikra 19:3 ; Choulhan Aroukh, Yoré Dé’a 240:15',
                    review: true
                },
                {
                    id: 'fa-parents-6',
                    q: 'Quel non-Juif le Talmud cite-t-il en exemple d’honneur envers son père ?',
                    choices: ['Dama ben Netina', 'Yitro', 'L’empereur Antonin', 'Onkelos'],
                    explain: 'Il refusa une grosse affaire plutôt que de réveiller son père endormi sur la clé du coffre.',
                    src: 'Kiddouchin 31a',
                    review: true
                }
            ]
        },

        'fa-sages': {
            title: 'Respecter les Sages',
            questions: [
                {
                    id: 'fa-sages-1',
                    q: 'Devant qui se lève-t-on, selon la Torah ?',
                    choices: ['Un vieillard et un Sage', 'Un homme riche', 'Un inconnu de passage', 'Un enfant'],
                    explain: '« Devant les cheveux blancs tu te lèveras, et tu honoreras la face du vieillard. »',
                    src: 'Vayikra 19:32 ; Choulhan Aroukh, Yoré Dé’a 244:1',
                    review: true
                },
                {
                    id: 'fa-sages-2',
                    q: 'À partir de quelle distance se lève-t-on devant un Sage ?',
                    choices: ['Quatre coudées', 'Cent mètres', 'Dès qu’on le voit', 'Quand il parle'],
                    explain: 'On se lève quand il arrive à quatre coudées, et l’on reste debout jusqu’à ce qu’il soit passé.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 244:2 ; Kiddouchin 33a',
                    review: true
                },
                {
                    id: 'fa-sages-3',
                    q: 'Quel âge faut-il pour mériter qu’on se lève devant soi, selon le Choulhan Aroukh ?',
                    choices: ['Soixante-dix ans', 'Quarante ans', 'Cinquante ans', 'Quatre-vingts ans'],
                    explain: 'Devant toute personne de soixante-dix ans, même sans savoir, on se lève.',
                    src: 'Choulhan Aroukh, Yoré Dé’a 244:1',
                    review: true
                },
                {
                    id: 'fa-sages-4',
                    q: 'Pourquoi le maître qui enseigne la Torah mérite-t-il un grand honneur ?',
                    choices: ['Il mène au monde futur', 'Il est plus âgé', 'Il est plus riche', 'Il dirige la communauté'],
                    explain: 'Le père fait entrer dans ce monde, le maître dans le monde à venir : c’est pourquoi le maître a parfois la priorité.',
                    src: 'Bava Metsia 33a ; Choulhan Aroukh, Yoré Dé’a 242:1',
                    review: true
                },
                {
                    id: 'fa-sages-5',
                    q: 'Comment honore-t-on un Cohen, selon l’usage ?',
                    choices: ['Il passe en premier', 'Il paie moins cher', 'Il porte des habits blancs', 'Il n’étudie pas'],
                    explain: '« Tu le sanctifieras » : il monte le premier à la Torah, et l’on lui donne la priorité, par exemple pour le zimoun.',
                    src: 'Vayikra 21:8 ; Guittin 59b',
                    review: true
                }
            ]
        },

        'fa-enfants': {
            title: 'Éduquer ses enfants',
            questions: [
                {
                    id: 'fa-enfants-1',
                    q: 'Qu’un père doit-il apprendre à son fils, selon le Talmud ?',
                    choices: ['La Torah, un métier, nager', 'La musique et la danse', 'Le commerce seulement', 'Les langues étrangères'],
                    explain: 'La Torah, un métier pour gagner sa vie, et même à nager, pour sauver sa vie.',
                    src: 'Kiddouchin 29a et 30b',
                    review: true
                },
                {
                    id: 'fa-enfants-2',
                    q: 'Que conseille le livre des Proverbes pour l’éducation ?',
                    choices: ['« Selon sa voie »', '« Avec sévérité »', '« Le plus tard possible »', '« Seulement à l’école »'],
                    explain: '« Éduque le jeune selon sa voie ; même quand il vieillira, il ne s’en écartera pas » : à chacun sa manière.',
                    src: 'Michlé 22:6',
                    review: true
                },
                {
                    id: 'fa-enfants-3',
                    q: 'À quel âge un garçon est-il tenu des mitsvot ?',
                    choices: ['Treize ans', 'Douze ans', 'Dix ans', 'Dix-huit ans'],
                    explain: 'Un garçon à treize ans (bar-mitsva), une fille à douze ans (bat-mitsva) ; avant, on les éduque peu à peu (’hinoukh).',
                    src: 'Pirké Avot 5:21 ; Nidda 45b',
                    review: true
                },
                {
                    id: 'fa-enfants-4',
                    q: 'Quelle leçon le Talmud tire-t-il de la tunique de Yossef ?',
                    choices: ['Ne pas préférer un enfant', 'Bien habiller ses enfants', 'Offrir des cadeaux chers', 'Envoyer ses enfants loin'],
                    explain: 'Pour un peu de laine de plus, ses frères le jalousèrent, et nos ancêtres descendirent en Égypte : on ne distingue pas un enfant des autres.',
                    src: 'Chabbat 10b ; Béréchit 37:3-4',
                    review: true
                },
                {
                    id: 'fa-enfants-5',
                    q: 'Quand commence-t-on à apprendre la Torah à un enfant ?',
                    choices: ['Dès qu’il sait parler', 'À sa bar-mitsva', 'À dix-huit ans', 'Après le service militaire'],
                    explain: 'Dès qu’il parle, on lui apprend « Torah tsiva lanou Moché » et le premier verset du Chéma.',
                    src: 'Soucca 42a ; Choulhan Aroukh, Yoré Dé’a 245:5',
                    review: true
                }
            ]
        }
    };

    // Les fiches de fin de niveau (« Mon aide-mémoire ») : ce qu’il faut retenir, en quelques lignes. Clé : l’identifiant du niveau (js/pathCore.js).
    var FICHES = {
        'fondations-1': {
            points: [
                'La Torah écrite : cinq livres ; le Tanakh en compte vingt-quatre.',
                'La Torah orale explique la Torah écrite. Elle a été donnée au Sinaï et transmise de maître à élève.',
                'Rabbi Yehouda haNassi la met par écrit dans la Michna (vers 200) : six ordres, 63 traités.',
                'La Guémara discute la Michna ; ensemble, elles forment le Talmud.'
            ],
            src: 'Rambam, introduction au Michné Torah ; Baba Batra 14b'
        },
        'fondations-2': {
            points: [
                'Moché, Yehochoua, les Anciens, les Prophètes, les hommes de la Grande Assemblée.',
                'Puis viennent les époques : Tannaïm, Amoraïm, Guéonim, Richonim, A’haronim.',
                'La Grande Assemblée : prendre son temps pour juger, former beaucoup d’élèves, faire une haie autour de la Torah.'
            ],
            src: 'Pirké Avot 1:1'
        },
        'fondations-3': {
            points: [
                'Choulhan Aroukh : « la table dressée », de Rabbi Yossef Karo (Maran), en 1565.',
                'Il s’appuie sur le Rif, le Rambam et le Roch. Le Rama y ajoute les usages ashkénazes.',
                'Quatre parties : Ora’h ’Haïm (la vie quotidienne), Yoré Dé’a (cacheroute, deuil), Even Ha’ezer (mariage), ’Hochen Michpat (droit).',
                'Références séfarades : Ben Ich ’Haï, Kaf Ha’haïm, Yalkout Yossef. Référence ashkénaze : Michna Beroura.'
            ],
            src: 'Introduction au Beth Yossef ; Arba’a Tourim'
        },
        'fondations-4': {
            points: [
                'Halakha vient de halakh, « marcher » : c’est le chemin à suivre.',
                '613 commandements : 248 positifs, 365 négatifs.',
                'Une loi dé-Oraïta vient de la Torah, une loi dé-Rabbanan des Sages ; en cas de doute, rigueur pour la première, souplesse pour la seconde.',
                'Chaque communauté garde ses usages (minhag). Pour une question pratique, on interroge son Rav.'
            ],
            src: 'Makot 23b ; Beitsa 3b-4b ; Pirké Avot 1:6'
        },
        'reveil-1': {
            points: [
                'Se lever avec force, « comme un lion », pour servir D.ieu.',
                'Dès le réveil, dire Modé ani, même avant l’ablution (la phrase ne contient pas le Nom divin).',
                'On remercie D.ieu de nous avoir rendu notre âme.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 1:1 ; Michna Beroura 1:8'
        },
        'reveil-2': {
            points: [
                'Avec un récipient, trois fois sur chaque main en alternant, en commençant par la droite.',
                'Avant l’ablution, ne pas toucher les ouvertures du corps ni la nourriture.',
                'Bénédiction : « al nétilat yadaïm », les mains levées, avant de s’essuyer.',
                'Éveillé toute la nuit : ablution sans bénédiction. L’eau de l’ablution ne sert à rien d’autre.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Kitsour Choulhan Aroukh 2'
        },
        'reveil-3': {
            points: [
                'Après les toilettes : se laver les mains (le robinet suffit), s’essuyer, dire Acher yatsar.',
                'Avant le pain : ablution avec récipient et bénédiction, puis Hamotsi sans interruption.',
                'Pour moins qu’un kabeitsa de pain (environ 55 g) : ablution sans bénédiction.',
                'Aussi sans bénédiction : après s’être coupé les ongles ou les cheveux, en sortant d’un cimetière…'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 4:18, 7, 158 et 166'
        },
        'reveil-4': {
            points: [
                'Chaque bénédiction du matin remercie pour un geste du réveil : voir, se lever, s’habiller, marcher…',
                'Pas de « ché’assa li kol tsorkhi » le 9 Av ni à Kippour (usage séfarade).',
                'Avant toute étude : les bénédictions de la Torah, valables pour toute la journée. Les femmes les disent aussi.'
            ],
            src: 'Berakhot 60b ; Choulhan Aroukh, Ora’h ’Haïm 46 et 47'
        },
        'pourim-1': {
            points: [
                'Le jeûne d’Esther : le 13 Adar, de l’aube à la sortie des étoiles ; avancé au jeudi si le 13 tombe un Chabbat.',
                'Il rappelle le jeûne des Juifs le jour de la bataille. Femmes enceintes, qui allaitent ou qui viennent d’accoucher, et malades (même légers) en sont dispensés.',
                'Avant Min’ha du jeûne, un don en souvenir du demi-sicle (environ 9 g d’argent, ou trois demi-pièces) ; le Chabbat d’avant, la lecture de Zakhor.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 685 et 686'
        },
        'pourim-2': {
            points: [
                'Entendre la Méguila deux fois, le soir et le jour ; hommes et femmes.',
                'Entendre chaque mot, lu dans un rouleau de parchemin écrit à la main.',
                'Le soir : trois bénédictions ; le jour, les séfarades ne répètent pas Chéhé’héyanou.',
                'Jérusalem, ville fortifiée depuis Yehochoua, fête Pourim le 15 Adar.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 687 à 692'
        },
        'pourim-3': {
            points: [
                'Quatre mitsvot : la Méguila, le festin, les michloa’h manot, les dons aux pauvres.',
                'Le festin se fait de jour. Le vin avec mesure : jamais au point de négliger une mitsva ou de se mettre en danger.',
                'Al hanissim oublié : on ne recommence pas. On évite de travailler à Pourim.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 693 à 696'
        },
        'pourim-4': {
            points: [
                'Michloa’h manot : au moins deux mets, prêts à manger, à une personne.',
                'Dons aux pauvres : au moins un don à chacun de deux pauvres, le jour de Pourim ; on donne à quiconque tend la main.',
                'Mieux vaut donner davantage aux pauvres qu’enrichir son festin. Les femmes ont les mêmes obligations.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 694 et 695 ; Rambam, lois de la Méguila 2:17'
        },
        'ile-esther-1': {
            points: [
                'A’hachvéroch règne depuis Chouchan ; Vachti refuse de paraître et est répudiée.',
                'Esther (Hadassa), élevée par son cousin Mordekhaï, de la tribu de Binyamin, devient reine.',
                'Mordekhaï déjoue le complot de Bigtan et Térech, inscrit dans les chroniques du roi.'
            ],
            src: 'Esther 1 et 2'
        },
        'ile-esther-2': {
            points: [
                'Haman l’Agaguite descend d’Amalek ; il tire au sort (« pour ») la date du 13 Adar.',
                'Esther jeûne et va voir le roi : « si je dois périr, je périrai ».',
                'Le Nom de D.ieu n’apparaît pas dans la Méguila : le miracle est caché dans la nature.'
            ],
            src: 'Esther 3 à 7 ; ’Houlin 139b'
        },
        'hanouka-1': {
            points: [
                'Huit jours à partir du 25 Kislev, pour le miracle de la fiole d’huile pure qui brûla huit jours.',
                'Les Grecs voulaient faire oublier la Torah : la fête est de louange et de lumière.',
                'Hallel complet chaque matin, Al hanissim (oublié : on ne recommence pas), pas de Ta’hanoun.',
                'Le travail n’est pas interdit ; les femmes s’abstiennent tant que les lumières brûlent. Beignets frits, en souvenir de l’huile.'
            ],
            src: 'Chabbat 21b ; Choulhan Aroukh, Ora’h ’Haïm 670 à 683'
        },
        'hanouka-2': {
            points: [
                'Une lumière de plus chaque soir ; chez les séfarades, le chef de famille allume pour toute la maison.',
                'Juste après la sortie des étoiles (en Israël, environ 15 minutes après le coucher du soleil), avec de quoi brûler une demi-heure.',
                'À l’entrée, à gauche, face à la mézouza ; en appartement, à une fenêtre visible de la rue. Huile d’olive de préférence ; une ampoule, sans bénédiction et seulement par nécessité.',
                'On ne se sert pas des lumières (d’où le chamach). Vendredi : ’Hanouka avant les bougies de Chabbat.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 671 à 679'
        },
        'hanouka-3': {
            points: [
                'Le premier soir : « léhadlik ner ’Hanouka », « ché’assa nissim », « Chéhé’héyanou » ; ensuite, les deux premières.',
                'Les bénédictions avant d’allumer, puis « Hanérot halalou ».',
                'Chéhé’héyanou se dit le premier soir où l’on allume. On allume aussi à la synagogue, sans être quitte pour la maison.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 671 et 676 ; Siddour Edot haMizra’h'
        },
        'hanouka-4': {
            points: [
                'Le 10 Tévet rappelle le début du siège de Jérusalem par Nabuchodonosor.',
                'Jeûne de l’aube à la sortie des étoiles ; s’il tombe un vendredi, on jeûne jusqu’au Kiddouch du soir.',
                'Anénou dans la Amida, lecture de Vaye’hal ; en Israël, Kaddich général pour les victimes de la Shoah.'
            ],
            src: 'Melakhim II 25:1 ; Choulhan Aroukh, Ora’h ’Haïm 549 et 550'
        },
        'ile-hasmoneens-1': {
            points: [
                'Antiochos IV interdit le Chabbat, la circoncision, Roch ’Hodech et l’étude de la Torah.',
                'Matityahou, le Cohen, se soulève à Modiïn ; son fils Yehouda haMaccabi mène la guerre.',
                'Le Temple est purifié le 25 Kislev, et la fiole d’huile brûle huit jours.'
            ],
            src: 'Maccabées I, 1 à 4 ; Al hanissim ; Chabbat 21b'
        },
        'ile-hasmoneens-2': {
            points: [
                '’Hanouka : l’inauguration du Temple ; ’Hanou-Kah, « ils se sont reposés le 25 ».',
                '« Les forts livrés aux faibles, les nombreux aux peu nombreux » : la victoire aussi est un miracle.',
                'Les Hasmonéens rendent à Israël sa royauté pour plus de deux siècles.'
            ],
            src: 'Al hanissim ; Rambam, lois de ’Hanouka 3:1'
        },
        'pessah-1': {
            points: [
                '’Hamets : une des cinq céréales, mêlée d’eau, qui a levé. Interdit d’en manger et d’en posséder.',
                'La veille : on en mange jusqu’à la fin de la 4e heure, on le brûle avant la fin de la 5e.',
                'Kitniyot : permis chez la majorité des séfarades, après vérification ; certaines familles s’abstiennent du riz : on suit l’usage de sa famille.',
                'Ustensiles : hag’ala (eau bouillante) ou liboun (feu) ; le verre se lave simplement selon Maran.'
            ],
            src: 'Chemot 12-13 ; Choulhan Aroukh, Ora’h ’Haïm 443, 448, 451 et 453'
        },
        'pessah-2': {
            points: [
                'Recherche le soir du 14 Nissan, à la bougie, avec la bénédiction « al bi’our ’hamets », puis « kol ’hamira ».',
                'Si la veille tombe un Chabbat, recherche le jeudi soir.',
                'Le ’hamets qu’on garde est vendu à un non-Juif par un rav ; celui qui est resté chez un Juif reste interdit.',
                'Jeûne des premiers-nés (siyoum) ; pas de matsa le jour de la veille.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 431 à 471'
        },
        'pessah-3': {
            points: [
                'Kadech, Our’hats, Karpas, Ya’hats, Maguid, Ra’htsa, Motsi Matsa, Maror, Korekh, Choul’han orekh, Tsafoun, Barekh, Hallel, Nirtsa.',
                'Quatre coupes, accoudé à gauche ; les femmes aussi.',
                'Expliquer Pessah, la matsa et le maror ; maror de laitue de préférence ; afikoman avant ’hatsot.'
            ],
            src: 'Haggada ; Choulhan Aroukh, Ora’h ’Haïm 472 à 477'
        },
        'pessah-4': {
            points: [
                '’Hol hamo’èd : pas de téfilines (usage séfarade), travaux limités aux besoins de la fête.',
                'Demi-Hallel, sans bénédiction selon Maran. « Morid hatal » à partir de Moussaf du premier jour.',
                'L’Omer se compte dès le deuxième soir ; le septième jour, la lecture de la mer Rouge.',
                'En Nissan, la bénédiction des arbres en fleurs.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 31, 114, 226, 489, 490 et 530'
        },
        'ile-egypte-1': {
            points: [
                'Moché, sauvé des eaux par la fille de Pharaon, reçoit sa mission au buisson ardent ; Aharon parle pour lui.',
                'Les dix plaies : sang, grenouilles, vermine, bêtes sauvages, peste, ulcères, grêle, sauterelles, ténèbres, premiers-nés.',
                'Le sang sur les portes : D.ieu « passe par-dessus » (pessa’h) les maisons d’Israël.'
            ],
            src: 'Chemot 2 à 12'
        },
        'ile-egypte-2': {
            points: [
                'La matsa : la pâte n’a pas eu le temps de lever. Environ six cent mille hommes sortent.',
                'Nissan, « premier des mois ». Na’hchon entre dans la mer ; Myriam mène le chant des femmes.',
                'La Haggada répond à quatre fils : le sage, le méchant, le simple, celui qui ne sait pas demander.'
            ],
            src: 'Chemot 12 à 15 ; Sota 37a ; Haggada'
        },
        'chavouot-1': {
            points: [
                'Quarante-neuf jours, de l’offrande de l’omer d’orge (16 Nissan) à Chavouot.',
                'Le soir, debout, avec la bénédiction, en disant jours et semaines ; puis Hara’haman, Lamnatséa’h, Ana békoa’h.',
                'Oubli le soir : on compte le jour sans bénédiction et l’on continue avec ; un jour entier oublié : on continue sans bénédiction.',
                'Avant d’avoir compté, répondre « hier, c’était… ».'
            ],
            src: 'Vayikra 23:15-16 ; Choulhan Aroukh, Ora’h ’Haïm 489'
        },
        'chavouot-2': {
            points: [
                'Deuil en souvenir des 24 000 élèves de Rabbi Akiva, morts faute de respect mutuel.',
                'Séfarades : pas de coupe de cheveux jusqu’au matin du 34e jour ; pas de mariage ; fiançailles sans musique.',
                'Pas de musique instrumentale ; les chants sans instruments sont permis.',
                'Lag baOmer, le 33e jour : jour de joie, hilloula de Rabbi Chimon bar Yo’haï, pas de Ta’hanoun (ni à Min’ha de la veille, chez les séfarades).'
            ],
            src: 'Yevamot 62b ; Choulhan Aroukh, Ora’h ’Haïm 493'
        },
        'chavouot-3': {
            points: [
                'Le 6 Sivan (et le 7 en diaspora) : le temps du don de notre Torah.',
                'Aussi fête des prémices et de la moisson.',
                'Kiddouch après la sortie des étoiles, pour des semaines complètes ; lecture des dix commandements ; Hallel complet.'
            ],
            src: 'Vayikra 23 ; Chabbat 86b ; Michna Beroura 494'
        },
        'chavouot-4': {
            points: [
                'Veiller la nuit pour étudier : le Tikkoun leil Chavouot.',
                'Usage des laitages ; lecture du livre de Ruth ; chez beaucoup de séfarades, la Ketouba de Chavouot, lue arche ouverte avant la sortie du séfer Torah.',
                'Au Temple, les deux pains de blé nouveau. Chavouot tombe le même jour de la semaine que le 2e jour de Pessah.'
            ],
            src: 'Rama, Ora’h ’Haïm 494:3 ; Vayikra 23:17'
        },
        'ile-sinai-1': {
            points: [
                'Arrivée au Sinaï au troisième mois, « comme un seul homme, d’un seul cœur ».',
                '« Na’assé véNichma » : faire avant de comprendre.',
                'Tonnerres, chofar ; « Je suis l’Éternel ton D.ieu… » ; Moché quarante jours sur la montagne.'
            ],
            src: 'Chemot 19, 20 et 24'
        },
        'ile-sinai-2': {
            points: [
                'Ruth la Moabite s’attache à Noémi : « ton peuple sera mon peuple, ton D.ieu sera mon D.ieu ».',
                'Elle glane dans le champ de Boaz, qu’elle épouse.',
                'Leur fils Oved est le grand-père du roi David.'
            ],
            src: 'Ruth 1 à 4'
        },
        'talith-1': {
            points: [
                'Des franges aux quatre coins du vêtement, « pour vous souvenir de tous les commandements » ; d’où le talith katan.',
                'Huit fils et cinq nœuds doubles ; ציצית (600) + 8 + 5 = 613.',
                'Mitsva du jour : les femmes en sont dispensées. On vérifie les fils avant la bénédiction.',
                'Séfarades : pas de bénédiction sur le talith katan si l’on met ensuite le talith gadol (on pense à le couvrir).'
            ],
            src: 'Bamidbar 15:37-41 ; Choulhan Aroukh, Ora’h ’Haïm 8 à 24'
        },
        'talith-2': {
            points: [
                '« Léhit’atef bétsitsit », debout ; on s’en couvre un instant la tête, puis on le laisse sur les épaules.',
                'Le talith avant les téfilines : la mitsva la plus fréquente passe d’abord.',
                'Pendant le Chéma, on tient les franges et on les embrasse ; pas de talith la nuit, sauf à Kol Nidré.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 8, 18, 24 et 25'
        },
        'talith-3': {
            points: [
                'Quatre paragraphes : Kadech, Véhaya ki yéviakha, Chéma, Véhaya im chamo’a.',
                'Tête : quatre parchemins dans quatre compartiments ; bras : un seul parchemin.',
                'Boîtiers et lanières noirs ; un chin sur la tête ; écrits à la main par un sofer.',
                'Rachi et Rabbénou Tam divergent sur l’ordre des paragraphes. Faire vérifier ses téfilines de temps en temps.'
            ],
            src: 'Mena’hot 34-35 ; Choulhan Aroukh, Ora’h ’Haïm 32 à 39'
        },
        'talith-4': {
            points: [
                'Dès la bar-mitsva, chaque jour de semaine ; pas le Chabbat ni les fêtes (ni ’Hol hamo’èd chez les séfarades).',
                'Bras faible d’abord, avec une seule bénédiction chez les séfarades, puis la tête, sans interruption.',
                'La téfila de la tête au-dessus de la racine des cheveux, dans l’axe du nez.',
                'Oubliées le matin : on les met dans la journée, jusqu’au coucher du soleil.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 25 à 37'
        },
        'priere-1': {
            points: [
                'Cha’harit, Min’ha, Arvit : instituées par Avraham, Its’hak et Ya’akov, à la place des sacrifices quotidiens.',
                'Cha’harit jusqu’à la fin de la 4e heure ; Min’ha avant le coucher du soleil (a posteriori, jusqu’à environ 13 min 30 après).',
                'Prier avec un minyan, tourné vers Jérusalem. Une Amida manquée se compense à la suivante.'
            ],
            src: 'Berakhot 26b ; Choulhan Aroukh, Ora’h ’Haïm 89 à 108 et 233'
        },
        'priere-2': {
            points: [
                'Le Chéma, soir et matin : Chéma, Véhaya im chamo’a, Vayomer.',
                'Le matin, jusqu’à la fin de la 3e heure.',
                'Premier verset les yeux couverts, avec intention ; « Baroukh chem » à voix basse, sauf à Kippour.'
            ],
            src: 'Devarim 6:7 ; Choulhan Aroukh, Ora’h ’Haïm 58 à 63'
        },
        'priere-3': {
            points: [
                'Dix-neuf bénédictions : trois louanges, treize demandes, trois remerciements.',
                'Debout, pieds joints, à voix basse ; quatre inclinaisons ; trois pas en arrière à la fin.',
                'Ne pas passer devant quelqu’un qui prie. En hiver, « Barekh ’alénou » chez les séfarades.'
            ],
            src: 'Berakhot 28b et 34a ; Choulhan Aroukh, Ora’h ’Haïm 95 à 123'
        },
        'priere-4': {
            points: [
                'Amen : « c’est vrai » ; jamais d’amen sur une bénédiction qu’on n’a pas entendue.',
                'Kaddich en araméen ; « Yehé chemé rabba » de toutes ses forces. Minyan nécessaire.',
                'Kedoucha d’Isaïe, pieds joints ; Barekhou et sa réponse ; Kaddich du deuil pendant onze mois.'
            ],
            src: 'Chabbat 119b ; Choulhan Aroukh, Ora’h ’Haïm 55 à 57 et 124 à 125'
        },
        'priere-5': {
            points: [
                'Les femmes doivent prier : la prière est une demande de miséricorde.',
                'Usage séfarade : Cha’harit et Min’ha ; au minimum, bénédictions du matin, de la Torah et la Amida ; le premier verset du Chéma.',
                '’Hanna, modèle de la prière à voix basse ; « ché’assani kirtsono » sans le Nom divin.'
            ],
            src: 'Berakhot 20b et 31a ; Choulhan Aroukh, Ora’h ’Haïm 70 et 106'
        },
        'ile-patriarches-1': {
            points: [
                'Avraham « se leva de bon matin » (Cha’harit), Its’hak « médita dans les champs » (Min’ha), Ya’akov « rencontra l’endroit » (Arvit).',
                'Avraham plaide pour Sodome jusqu’à dix justes.'
            ],
            src: 'Béréchit 18, 19, 24 et 28 ; Berakhot 26b'
        },
        'ile-patriarches-2': {
            points: [
                '« El na, refa na la » : cinq mots de Moché pour Myriam ; 515 prières pour entrer en Israël.',
                '’Hanna demande un fils ; Daniel prie trois fois par jour vers Jérusalem ; ’Hizkiyahou se tourne vers le mur.',
                'La prière est « le service du cœur ».'
            ],
            src: 'Bamidbar 12:13 ; Devarim Rabba 11:10 ; Daniel 6:11 ; Ta’anit 2a'
        },
        'table-1': {
            points: [
                'On ne profite pas de ce monde sans bénir : Hamotsi, Mezonot, Haguefen, Haets, Haadama, Chéhakol.',
                'L’arbre garde son tronc d’année en année ; sinon, Haadama.',
                'Sur un plat composé, la bénédiction de l’essentiel ; Chéhakol vaut a posteriori pour tout.',
                'Pas d’interruption entre la bénédiction et la première bouchée.'
            ],
            src: 'Berakhot 35a ; Choulhan Aroukh, Ora’h ’Haïm 203 à 212'
        },
        'table-2': {
            points: [
                'Priorité : Hamotsi, Mezonot, Haguefen, Haets, Haadama, Chéhakol ; mais entre Haets et Haadama, l’aliment préféré passe en premier.',
                'À bénédiction égale, les sept espèces d’abord, et parmi elles les plus proches du mot « pays ».',
                'Dans un repas avec du pain, Hamotsi couvre les plats ; pas le vin ni le dessert.'
            ],
            src: 'Devarim 8:8 ; Choulhan Aroukh, Ora’h ’Haïm 174, 177 et 211'
        },
        'table-3': {
            points: [
                'Après le pain, le Birkat haMazon (de la Torah) ; après céréales, vin et sept espèces, Al hami’hya et ses variantes ; sinon, Boré néfachot.',
                'Il faut avoir mangé un kazayit, ou bu un révi’it, en peu de temps.',
                'On bénit sur place, tant qu’on n’a pas de nouveau faim (72 minutes : une estimation, pas une limite automatique).'
            ],
            src: 'Devarim 8:10 ; Choulhan Aroukh, Ora’h ’Haïm 183 à 210'
        },
        'table-4': {
            points: [
                'Le pain trempé dans le sel ; des gâteaux qui forment un repas se traitent comme du pain.',
                'Mayim a’haronim (strictement chez les séfarades), zimoun à trois, « Elohénou » à dix.',
                'Quatre bénédictions : la nourriture, la terre, Jérusalem (« amen » à voix basse), Hatov véhamétiv.'
            ],
            src: 'Berakhot 45-48 ; Choulhan Aroukh, Ora’h ’Haïm 167 à 192'
        },
        'etude-1': {
            points: [
                '« Tu les enseigneras à tes enfants » : étudier et enseigner ; l’étude équivaut à toutes les mitsvot.',
                'Chacun fixe des moments d’étude, le jour et la nuit, avec un compagnon si possible.',
                'Le père enseigne à son fils ; les femmes étudient les lois qu’elles pratiquent.',
                'Chaque semaine : la paracha deux fois, et une fois avec le Targoum ou Rachi.'
            ],
            src: 'Devarim 6:7 ; Choulhan Aroukh, Yoré Dé’a 245 et 246 ; Ora’h ’Haïm 285'
        },
        'etude-2': {
            points: [
                'Les livres saints à l’endroit, jamais par terre ; la Torah au-dessus des autres livres.',
                'Un livre tombé se ramasse et s’embrasse ; un livre usé va à la guéniza.',
                'On se lève devant un séfer Torah ; pas de pensée de Torah dans les toilettes.'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 282 ; Ora’h ’Haïm 85'
        },
        'etude-3': {
            points: [
                'Le Chéma d’Arvit, idéalement avant ’hatsot.',
                'Au coucher : pardonner à tous, Hamapil (au début, chez les séfarades), le Chéma, le psaume 91, « Béyadkha afkid rou’hi ».',
                'Après Hamapil, ne plus parler ; après ’hatsot, Hamapil sans le Nom divin (usage séfarade).'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 235 et 239 ; Siddour Edot haMizra’h'
        },
        'chabbat-accueil-1': {
            points: [
                '« Souviens-toi » et « garde » : les mitsvot et les interdits de Chabbat.',
                'Préparer de ses mains ; se laver, se couper les ongles, beaux habits.',
                'Chabbat commence au coucher du soleil, accueilli un peu avant ; « Lekha dodi » ; bénir ses enfants.'
            ],
            src: 'Chemot 20:8 ; Devarim 5:12 ; Choulhan Aroukh, Ora’h ’Haïm 250 à 262'
        },
        'chabbat-accueil-2': {
            points: [
                'La femme allume, pour la paix du foyer et l’honneur de Chabbat ; au moins deux bougies.',
                'Séfarades : la bénédiction « léhadlik ner chel Chabbat » avant d’allumer.',
                'Après l’allumage, la femme a accueilli Chabbat (sauf condition faite avant l’allumage).'
            ],
            src: 'Chabbat 23b et 25b ; Choulhan Aroukh, Ora’h ’Haïm 263'
        },
        'chabbat-accueil-3': {
            points: [
                '« Souviens-toi… pour le sanctifier » : le Kiddouch, hommes et femmes.',
                'Vayekhoulou, Boré péri haguéfen, Mekadech haChabbat ; on boit assis.',
                'Pains couverts ; Kiddouch là où l’on mange ; rien avant ; sans vin, sur le pain.'
            ],
            src: 'Pessa’him 106a ; Choulhan Aroukh, Ora’h ’Haïm 271 à 273'
        },
        'chabbat-accueil-4': {
            points: [
                'Trois repas, avec deux pains entiers en souvenir de la manne.',
                'Séouda chlichit l’après-midi ; Chabbat est un « délice » : on ne jeûne pas.',
                'Paroles de Torah et chants à table.'
            ],
            src: 'Chemot 16 ; Yecha’ya 58:13 ; Choulhan Aroukh, Ora’h ’Haïm 274 à 291'
        },
        'chabbat-accueil-5': {
            points: [
                'Pas de conversations d’affaires ; un pas tranquille.',
                'Sept montées à la Torah et Moussaf.',
                '2 000 coudées hors de la ville ; Chabbat, signe d’alliance éternelle.'
            ],
            src: 'Yecha’ya 58:13 ; Chemot 31:16-17 ; Choulhan Aroukh, Ora’h ’Haïm 301 à 307 et 396'
        },
        'ile-creation-1': {
            points: [
                'Six jours de Création, puis D.ieu cesse, bénit et sanctifie le septième jour.',
                'Le jour commence le soir : « il y eut un soir, il y eut un matin ».',
                'Le Chabbat, un soixantième du monde à venir.'
            ],
            src: 'Béréchit 1 et 2 ; Berakhot 57b'
        },
        'ile-creation-2': {
            points: [
                'La manne tombe en double le vendredi.',
                'Les 39 travaux viennent de la construction du Michkan.',
                'Création (Chemot) et sortie d’Égypte (Devarim) : les deux raisons du Chabbat.'
            ],
            src: 'Chemot 16, 20 et 35 ; Devarim 5'
        },
        'chabbat-travaux-1': {
            points: [
                '39 travaux principaux et leurs dérivés (toldot), venus du Michkan.',
                'Écrire, arroser, nouer pour durer sont interdits ; un nœud de lacets est permis.',
                'Pas de travail par un non-Juif, sauf exceptions à voir avec un Rav.'
            ],
            src: 'Michna Chabbat 7:2 ; Choulhan Aroukh, Ora’h ’Haïm 307 et 317'
        },
        'chabbat-travaux-2': {
            points: [
                'Ni allumer ni éteindre : ni flamme, ni gaz, ni électricité.',
                'Lumières préparées avant Chabbat ; minuterie réglée à l’avance ; lampe du réfrigérateur neutralisée.',
                'Le téléphone seulement pour sauver une vie.'
            ],
            src: 'Chemot 35:3 ; Yalkout Yossef, Chabbat'
        },
        'chabbat-travaux-3': {
            points: [
                'Pas de cuisson ; plats cuits avant Chabbat gardés au chaud (dafina, ’hamin).',
                'Sec déjà cuit : pas de recuisson ; liquide refroidi sous « yad soledet bo » : on ne le réchauffe pas (Maran).',
                'Remettre sur la plata sous conditions ; salade coupée finement juste avant le repas.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 253, 257, 318 et 321'
        },
        'chabbat-travaux-4': {
            points: [
                'Trier : le bon parmi le mauvais, à la main, pour tout de suite.',
                'Poisson : prendre la chair, laisser les arêtes ; éplucher juste avant de manger.',
                'Pas de passoire ; ranger les couverts pour bientôt seulement.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 319 et 321'
        },
        'chabbat-travaux-5': {
            points: [
                'Vaisselle seulement pour Chabbat ; pas de lessive ni de tache frottée.',
                'Papier toilette détaché à l’avance ; emballages : ouvrir avec précaution, ou avant Chabbat.',
                'Pas d’écriture ni de dessin ; brosse douce sans arracher de cheveux.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 302 à 340'
        },
        'chabbat-fin-1': {
            points: [
                'Interdit : faire passer un objet d’un domaine à l’autre, ou le porter dans la rue.',
                'Un érouv valable permet de porter ; se renseigner avant Chabbat.',
                'Sans érouv : lunettes portées oui, poussette non.'
            ],
            src: 'Michna Chabbat 1:1 ; Choulhan Aroukh, Ora’h ’Haïm 301 et 345 à 366'
        },
        'chabbat-fin-2': {
            points: [
                'Mouktsé : ce qui ne sert pas au Chabbat (argent, stylo, téléphone) ne se déplace pas.',
                'Un outil pour travail interdit se déplace pour un usage permis ou pour sa place.',
                'Le support d’un objet mouktsé l’est aussi ; déplacement avec le corps pour un besoin permis.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 308 à 311'
        },
        'chabbat-fin-3': {
            points: [
                'Sauver une vie passe avant le Chabbat, sans attendre, et par soi-même.',
                'Une femme qui accouche : on fait le nécessaire ; on appelle les secours.',
                'Médicaments pour un mal léger : interdits par les Sages ; un malade : demander à un Rav.'
            ],
            src: 'Yoma 85b ; Choulhan Aroukh, Ora’h ’Haïm 328 à 330'
        },
        'chabbat-fin-4': {
            points: [
                'Fin de Chabbat à la sortie des étoiles ; Ata ’honantanou ou « Baroukh hamavdil » avant tout travail.',
                'Havdala : le vin, les aromates, la flamme (regarder ses ongles), Hamavdil.',
                'Mélavé malka : raccompagner la reine.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 293 à 300'
        },
        'yom-tov-1': {
            points: [
                'Le jour de fête, on peut cuisiner, porter et transférer une flamme pour les besoins du jour.',
                'Pas de feu nouveau ni d’extinction ; le mouktsé s’applique.',
                'Fête un samedi soir : Kiddouch avec Havdala, sans aromates ; rien d’un jour pour l’autre.'
            ],
            src: 'Chemot 12:16 ; Choulhan Aroukh, Ora’h ’Haïm 495 à 518'
        },
        'yom-tov-2': {
            points: [
                'Fête un vendredi : l’érouv tavchilin permet de cuisiner pour Chabbat.',
                'On cuisine pour le jour même, pour ceux qui fêtent.',
                'Vaisselle pour le jour même.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 503, 512 et 527'
        },
        'yom-tov-3': {
            points: [
                '« Tu te réjouiras en ta fête » : chacun selon ce qui le réjouit, et les pauvres avec soi.',
                'La moitié du jour pour D.ieu, la moitié pour soi.',
                'Pessah, Chavouot, Souccot : les fêtes de pèlerinage.'
            ],
            src: 'Devarim 16 ; Pessa’him 68b et 109a ; Rambam, lois du Yom Tov 6:18'
        },
        'yom-tov-4': {
            points: [
                'Deux jours en diaspora : usage des pères ; Roch Hachana deux jours partout.',
                'Israélien en diaspora : un jour, sans travail en public le second.',
                'Chéhé’héyanou aussi le deuxième soir, au Kiddouch.'
            ],
            src: 'Beitsa 4b-5a ; Choulhan Aroukh, Ora’h ’Haïm 496 et 600'
        },
        'jeunes-1': {
            points: [
                'Le 17 Tamouz : les tables brisées, le sacrifice quotidien arrêté, la muraille percée, la Torah brûlée, une idole dans le Temple.',
                'Jeûne de l’aube à la nuit ; repoussé au dimanche s’il tombe un Chabbat.',
                'Bein haMetsarim : « qui porte le deuil de Jérusalem verra sa joie ».'
            ],
            src: 'Michna Ta’anit 4:6 ; Ta’anit 30b ; Choulhan Aroukh, Ora’h ’Haïm 549 et 550'
        },
        'jeunes-2': {
            points: [
                'Pendant les trois semaines : pas de musique ; on évite Chéhé’héyanou.',
                'Mariages permis jusqu’à Roch ’Hodech Av chez les séfarades.',
                'Trois haftarot de reproche, Chabbat ’Hazon, puis Na’hamou. Toute l’année : un coin de mur nu, le verre brisé au mariage.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 551 et 560'
        },
        'jeunes-3': {
            points: [
                'Dès Roch ’Hodech Av, on diminue la joie : ni viande ni vin, sauf Chabbat et repas de mitsva.',
                'Séfarades : cheveux et lessive interdits la semaine du 9 Av.',
                'On évite les achats qui réjouissent et les vêtements neufs.'
            ],
            src: 'Michna Ta’anit 4:6 ; Choulhan Aroukh, Ora’h ’Haïm 551'
        },
        'jeunes-4': {
            points: [
                'Le 9 Av : les explorateurs, les deux Temples, Bétar, Jérusalem labourée.',
                'De la veille au soir à la nuit suivante ; cinq interdits.',
                'Étude limitée aux textes tristes ; assis par terre jusqu’à ’hatsot ; téfilines à Min’ha.',
                'Un 9 Av qui tombe un Chabbat est repoussé au dimanche.'
            ],
            src: 'Michna Ta’anit 4:6 ; Choulhan Aroukh, Ora’h ’Haïm 552 à 559'
        },
        'ile-temples-1': {
            points: [
                'Chlomo bâtit le premier Temple ; Babylone le détruit.',
                'Ses fautes : idolâtrie, immoralité, meurtre.',
                'Yirmeyahou l’annonce et le pleure dans Eikha.'
            ],
            src: 'Melakhim ; Yoma 9b ; Bava Batra 15a'
        },
        'ile-temples-2': {
            points: [
                'Cyrus permet le retour ; le second Temple est bâti.',
                'Détruit par Rome à cause de la haine gratuite (Kamtsa et Bar Kamtsa).',
                'Rabban Yo’hanan ben Zakkaï sauve Yavné ; il reste le Mur occidental.'
            ],
            src: '’Ezra 1 ; Yoma 9b ; Guittin 55b-56b'
        },
        'tichri-1': {
            points: [
                'Elloul : « je suis à mon bien-aimé » ; les séfarades disent les Seli’hot dès le 2 Elloul.',
                'Les quarante jours de Moché, d’Elloul à Kippour ; les treize attributs, avec un minyan.',
                'La veille de Roch Hachana, l’annulation des vœux.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 581 ; Roch Hachana 17b'
        },
        'tichri-2': {
            points: [
                'Deux jours, même en Israël ; le chofar de bélier : teki’a, chevarim, terou’a ; pas de chofar le Chabbat.',
                'Les simanim du soir ; Malkhouyot, Zikhronot, Chofarot à Moussaf.',
                'Trois livres ouverts ; Tachlikh près d’une eau vive.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 583 à 600 ; Roch Hachana 16'
        },
        'tichri-3': {
            points: [
                'Le jeûne de Guedalia, le 3 Tichri ; « Hamélekh hakadoch » dans la Amida.',
                'La téchouva : regretter, abandonner, avouer, s’engager.',
                'Apaiser son prochain avant Kippour ; manger la veille ; Chabbat Chouva.'
            ],
            src: 'Rambam, lois de la téchouva 2 ; Choulhan Aroukh, Ora’h ’Haïm 582 à 606'
        },
        'tichri-4': {
            points: [
                'Cinq interdits et cinq prières, de Kol Nidré à Né’ila.',
                'Yona à Min’ha ; Né’ila finit par le Chéma et le chofar.',
                'Un malade suit son médecin et son Rav (petites quantités espacées si possible) ; les enfants s’habituent vers neuf ans.'
            ],
            src: 'Vayikra 16 ; Choulhan Aroukh, Ora’h ’Haïm 611 à 623'
        },
        'ile-akeda-1': {
            points: [
                'La Akéda se lit le deuxième jour de Roch Hachana.',
                '« Hinéni » ; le mont Moriya ; le bélier pris par ses cornes, rappelé par le chofar.',
                'La dixième épreuve d’Avraham.'
            ],
            src: 'Béréchit 22 ; Pirké Avot 5:3'
        },
        'ile-akeda-2': {
            points: [
                'Yona fuit Ninive, est avalé par le poisson, puis prêche.',
                'Ninive se repent par ses actes ; D.ieu renonce au malheur.',
                'On lit Yona à Min’ha de Kippour.'
            ],
            src: 'Yona 1 à 4 ; Ta’anit 16a'
        },
        'souccot-1': {
            points: [
                'La soucca rappelle la sortie d’Égypte.',
                'Le skhakh : des végétaux coupés, plus d’ombre que de soleil, sous le ciel.',
                'Deux murs et un petit troisième ; on commence à construire dès la sortie de Kippour.'
            ],
            src: 'Vayikra 23:42-43 ; Choulhan Aroukh, Ora’h ’Haïm 625 à 631'
        },
        'souccot-2': {
            points: [
                'Le repas de pain ou de gâteaux dans la soucca, avec « léychev bassoucca ».',
                'La pluie dispense ; les femmes, dispensées, ne disent pas la bénédiction (usage séfarade).',
                'Les ouchpizin ; selon Maran, on dort aussi dans la soucca.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 639 et 640 ; Zohar'
        },
        'souccot-3': {
            points: [
                'Loulav, étrog, trois myrtes, deux saules : quatre sortes de Juifs réunies.',
                '« Al nétilat loulav » ; on les agite pendant le Hallel ; pas le Chabbat.',
                'Le premier jour, elles doivent être à soi.'
            ],
            src: 'Vayikra 23:40 ; Choulhan Aroukh, Ora’h ’Haïm 651 à 658'
        },
        'souccot-4': {
            points: [
                'Hochaana Rabba : sept tours et les saules frappés.',
                'Chemini Atséret, fête à part ; Sim’hat Torah : on finit et l’on recommence la Torah.',
                '« Machiv haroua’h » dès Moussaf de Chemini Atséret.'
            ],
            src: 'Choulhan Aroukh, Ora’h ’Haïm 664 à 669'
        },
        'ile-desert-1': {
            points: [
                'Les nuées de gloire (Rabbi Eliézer) ou de vraies cabanes (Rabbi Akiva).',
                'Le puits de Myriam, les nuées d’Aharon, la manne de Moché.',
                'Quarante ans au désert à cause des explorateurs ; les sept ouchpizin.'
            ],
            src: 'Soucca 11b ; Ta’anit 9a ; Bamidbar 14'
        },
        'ile-desert-2': {
            points: [
                'Sim’hat beit ha-choéva, la plus grande joie du Temple ; l’eau versée sur l’autel.',
                'Soixante-dix taureaux pour les nations ; le Hakhel tous les sept ans.',
                'Chlomo inaugure le Temple à Souccot.'
            ],
            src: 'Soucca 51a et 55b ; Devarim 31 ; Melakhim I 8'
        },
        'cacheroute-1': {
            points: [
                'Quadrupède : ruminer et avoir le sabot fendu ; poisson : nageoires et écailles ; oiseau : par tradition.',
                'Bœuf et volaille demandent la che’hita ; le poisson, non.',
                'On trempe et l’on sale la viande pour en retirer le sang ; on écarte l’œuf taché de sang.'
            ],
            src: 'Vayikra 11 ; Choulhan Aroukh, Yoré Dé’a 13, 66, 69 et 82'
        },
        'cacheroute-2': {
            points: [
                'Trois fois dans la Torah : ne pas cuire, ne pas manger, ne pas tirer profit du lait avec la viande.',
                'La volaille avec le lait : interdite par les Sages.',
                'Après la viande, six heures selon Maran ; après un laitage, même un fromage dur, on se rince la bouche et l’on se lave les mains (certaines familles attendent).',
                'Pas de poisson avec la viande ; un signe sur la table quand l’un mange lait, l’autre viande.'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 87 à 89 et 116'
        },
        'cacheroute-3': {
            points: [
                'Deux séries de vaisselle : l’ustensile chaud absorbe le goût et le rend.',
                'Métal et verre achetés à un non-Juif : immersion au mikvé, « al tevilat kéli ».',
                'À froid, un rinçage suffit ; un mélange à chaud se demande à un Rav.'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 91 à 98 et 120'
        },
        'cacheroute-4': {
            points: [
                'Bichoul akoum : selon Maran, le Juif pose lui-même le plat sur le feu (sauf aliment qui se mange cru ou mets non royal).',
                'Le vin et le fromage demandent une surveillance juive.',
                'On prélève la ’hala d’une pâte assez grande, en général par la femme de la maison.'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 113, 115, 123 et 322'
        },
        'cacheroute-5': {
            points: [
                'On lave et l’on vérifie la salade et les herbes : les insectes visibles sont interdits.',
                '’Orla : les fruits des trois premières années, même hors d’Israël ; pas de greffe entre espèces.',
                'Produits d’Israël : prélever les dîmes, respecter la chemita.'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 84, 294, 295 et 331'
        },
        'mezouza-1': {
            points: [
                'La mézouza contient « Chéma Israël » et « Véhaya im chamo’a », écrits à la main par un sofer.',
                'Au dos : Chaddaï, « Gardien des portes d’Israël ».',
                'Elle rappelle D.ieu en entrant et en sortant ; on la fait vérifier deux fois en sept ans.'
            ],
            src: 'Devarim 6:9 ; Choulhan Aroukh, Yoré Dé’a 288 et 291 ; Rambam, mézouza 6:13'
        },
        'mezouza-2': {
            points: [
                'Montant droit en entrant, au début du tiers supérieur.',
                'Verticale selon Maran ; inclinée chez les ashkénazes.',
                'Pas aux toilettes ni à la salle de bains ; un locataire hors d’Israël a trente jours.',
                'Bénédiction : « likboa mézouza ».'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 286 et 289'
        },
        'mezouza-3': {
            points: [
                'Chaatnez : laine de mouton et lin, dans un même vêtement.',
                'On fait vérifier costumes et manteaux dans un laboratoire.',
                'C’est un ’hok, comme les autres kil’ayim (semences, greffes, animaux).'
            ],
            src: 'Devarim 22:9-11 ; Choulhan Aroukh, Yoré Dé’a 298 et 302'
        },
        'tsedaka-1': {
            points: [
                'Tsédaka vient de tsédek, la justice ; même le pauvre donne.',
                'Sa famille d’abord, puis sa ville, puis les autres.',
                'Avec un visage aimable ; pas plus d’un cinquième de ses biens.',
                '« La tsédaka sauve de la mort. »'
            ],
            src: 'Choulhan Aroukh, Yoré Dé’a 247 à 251 ; Michlé 10:2'
        },
        'tsedaka-2': {
            points: [
                'Le maasser : un dixième du gain net (après les frais liés au revenu, pas les dépenses du foyer).',
                'Le seul domaine où l’on peut « mettre D.ieu à l’épreuve ».',
                'On ne paie pas ses propres mitsvot avec ; Avraham et Ya’akov donnent déjà la dîme.'
            ],
            src: 'Malakhi 3:10 ; Ta’anit 9a ; Choulhan Aroukh, Yoré Dé’a 249'
        },
        'tsedaka-3': {
            points: [
                'Le plus haut degré : rendre le pauvre autonome ; puis donner sans que l’un connaisse l’autre.',
                'Le plus bas : donner de mauvaise grâce.',
                'Apaiser le pauvre par des paroles vaut plus encore que la pièce.'
            ],
            src: 'Rambam, dons aux pauvres 10:7-14 ; Bava Batra 9b'
        },
        'parole-1': {
            points: [
                'Lachon hara : dire du mal, même vrai ; si c’est faux, c’est de la calomnie.',
                'Écouter et croire la médisance est interdit aussi.',
                'Myriam punie pour avoir parlé de Moché ; le ’Hafets ’Haïm a rassemblé ces lois.',
                'Pour protéger quelqu’un, on peut parler, sous conditions.'
            ],
            src: 'Vayikra 19:16 ; Bamidbar 12 ; ’Hafets ’Haïm'
        },
        'parole-2': {
            points: [
                'Rekhilout : rapporter « untel a dit ceci de toi ».',
                'La « poussière » de lachon hara : allusions et éloges qui font médire.',
                'La médisance blesse trois personnes ; on change de sujet ou l’on part.'
            ],
            src: '’Arakhin 15b ; Bava Batra 165a ; Rambam, comportements 7:2'
        },
        'parole-3': {
            points: [
                'Ona’at dévarim : blesser par des paroles, plus grave que tromper sur l’argent.',
                'Humilier en public, c’est comme verser le sang.',
                'Ni rappeler son passé à un baal téchouva, ni donner de surnom moqueur.',
                'Le reproche se fait en privé, avec douceur.'
            ],
            src: 'Vayikra 19:17 et 25:17 ; Bava Metsia 58b'
        },
        'parole-4': {
            points: [
                '« Éloigne-toi du mensonge » ; la vérité est le sceau de D.ieu.',
                'Pour la paix, on peut arrondir la vérité.',
                'Pas de gnévat da’at ; « bli néder » pour ne pas faire de vœu.'
            ],
            src: 'Chemot 23:7 ; Chabbat 55a ; Yevamot 65b ; ’Houlin 94a'
        },
        'famille-1': {
            points: [
                'Honorer ses parents (les servir) et les craindre (ne pas les contredire, ne pas prendre leur place).',
                'La récompense : une longue vie.',
                'On ne leur obéit pas pour transgresser ; Dama ben Netina, l’exemple du Talmud.'
            ],
            src: 'Chemot 20:12 ; Vayikra 19:3 ; Kiddouchin 31 ; Choulhan Aroukh, Yoré Dé’a 240'
        },
        'famille-2': {
            points: [
                'On se lève devant un Sage et devant une personne de soixante-dix ans, dès quatre coudées.',
                'Le maître de Torah mène au monde à venir.',
                'On donne la priorité au Cohen.'
            ],
            src: 'Vayikra 19:32 ; Choulhan Aroukh, Yoré Dé’a 242 et 244 ; Guittin 59b'
        },
        'famille-3': {
            points: [
                'Apprendre à son enfant la Torah, un métier, et à nager.',
                '« Selon sa voie » ; dès qu’il parle, « Torah tsiva lanou Moché ».',
                'Bar-mitsva à treize ans, bat-mitsva à douze ; ne pas préférer un enfant.'
            ],
            src: 'Kiddouchin 29a ; Michlé 22:6 ; Chabbat 10b ; Soucca 42a'
        }
    };

    function set(id) { return SETS[id] || null; }
    function fiche(levelId) { return FICHES[levelId] || null; }

    // Toutes les questions, à plat, avec leur série : [{ set, question }].
    function allQuestions() {
        var out = [];
        Object.keys(SETS).forEach(function (id) { SETS[id].questions.forEach(function (q) { out.push({ set: id, question: q }); }); });
        return out;
    }

    // Les questions qu’un rav n’a pas encore relues, celles qui ont un doute en premier.
    function reviewList() {
        var all = allQuestions().filter(function (x) { return x.question.review; });
        return all.filter(function (x) { return x.question.doubt; }).concat(all.filter(function (x) { return !x.question.doubt; }));
    }

    return { SETS: SETS, FICHES: FICHES, set: set, fiche: fiche, allQuestions: allQuestions, reviewList: reviewList };
}));
