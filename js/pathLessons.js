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
                        'Les explications données à Moché au Sinaï avec la Torah écrite, transmises de maître à élève',
                        'Les livres des Prophètes',
                        'Les prières composées après la destruction du Temple',
                        'Les commentaires de Rachi'
                    ],
                    explain: 'La Torah écrite renvoie souvent à une explication qu’elle ne donne pas. Elle ordonne par exemple d’abattre les animaux « comme Je te l’ai ordonné », sans dire comment : la manière de faire vient de la Torah orale.',
                    src: 'Devarim 12:21 ; ’Houlin 28a',
                    review: true
                },
                {
                    id: 'f-torah-4',
                    q: 'Pourquoi la Torah orale a-t-elle fini par être mise par écrit ?',
                    choices: [
                        'Pour qu’elle ne soit pas oubliée, à cause des persécutions et de la dispersion',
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
                        'La discussion des Sages, les Amoraïm, sur la Michna',
                        'La traduction araméenne de la Torah',
                        'Un recueil de prières',
                        'Le code de lois du Rambam'
                    ],
                    explain: 'Michna et Guémara forment ensemble le Talmud. Le Talmud de Babylone est clos vers l’an 500 ; la tradition en attribue la mise en forme à Rav Achi et Ravina.',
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
                        'Prendre son temps pour juger, former beaucoup d’élèves, faire une haie autour de la Torah',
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
                    choices: ['Le Rama, Rabbi Moché Isserlès', 'Le Gaon de Vilna', 'Rachi', 'Le Baal Chem Tov'],
                    explain: 'Le Rama, rabbin de Cracovie, contemporain de Rabbi Yossef Karo. Les séfarades suivent en général Maran, les ashkénazes en général le Rama.',
                    src: 'Bibliothèque de TorahAxe',
                    review: true,
                    doubt: 'La règle générale « séfarades : Maran ; ashkénazes : le Rama » : formulation à valider.'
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
                        'Le commentaire du ’Hafets ’Haïm sur Ora’h ’Haïm, de référence chez les ashkénazes',
                        'Un résumé de la Michna pour les enfants',
                        'Le code de lois de Rabbi Yossef Karo',
                        'Un recueil de prières séfarade'
                    ],
                    explain: 'Rabbi Israël Méir Kagan, le ’Hafets ’Haïm, l’écrit à la fin du XIXe siècle. Il y explique chaque loi d’Ora’h ’Haïm et donne la pratique.',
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
                        'Une coutume reçue par une communauté, qu’elle doit continuer de suivre',
                        'Une loi écrite dans la Torah',
                        'Un jour de jeûne',
                        'Une prière du soir'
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
                        'Avec force, comme un lion, pour servir son Créateur',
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
                    choices: ['Oui : la phrase ne contient pas le Nom de D.ieu', 'Non, jamais', 'Seulement le Chabbat', 'Seulement si l’on a dormi moins de six heures'],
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
                        'Se lever avant l’aube, pour commencer la journée par le service de D.ieu',
                        'Ouvrir les volets au lever du soleil',
                        'Réveiller toute la maisonnée',
                        'Prier à voix haute dès le réveil'
                    ],
                    explain: 'C’est un idéal de zèle, que l’on applique selon ses forces. Le roi David disait : « je réveillerai l’aurore » (Téhilim 57:9).',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 1:1 ; Téhilim 57:9',
                    review: true,
                    doubt: 'Présenter « se lever avant l’aube » comme un idéal (midat ’hassidout) et non une obligation : à valider.'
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
                        'Pour se préparer à servir D.ieu, comme le Cohen avant son service, et retirer l’impureté de la nuit',
                        'Seulement par hygiène',
                        'Parce que l’on va prendre le petit déjeuner',
                        'Parce que l’on a touché le sol'
                    ],
                    explain: 'Chaque matin, on est comme une créature nouvelle : on se sanctifie pour servir D.ieu, comme le Cohen lavait ses mains au bassin du Temple. Les mains, qui ont pu toucher pendant la nuit des endroits couverts, doivent aussi être lavées.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:1 ; Michna Beroura 4:1',
                    review: true
                },
                {
                    id: 'r-netila-2',
                    q: 'Avec quoi se lave-t-on les mains le matin ?',
                    choices: ['Avec un récipient, en versant l’eau', 'Directement sous le robinet', 'Avec une lingette humide', 'En trempant les doigts dans un bol'],
                    explain: 'On verse l’eau avec un récipient (kéli), comme pour l’ablution avant le pain. Beaucoup préparent ce récipient près du lit le soir.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Kitsour Choulhan Aroukh 2',
                    review: true,
                    doubt: 'Le récipient est-il exigé a priori pour l’ablution du matin selon Maran ? Que faire si l’on n’en a pas ?'
                },
                {
                    id: 'r-netila-3',
                    q: 'Combien de fois verse-t-on l’eau sur chaque main ?',
                    choices: ['Trois fois, en alternant la droite et la gauche', 'Une seule fois', 'Sept fois', 'Deux fois'],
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
                    explain: 'La bénédiction se dit après l’ablution, avant de s’essuyer, les mains levées : c’est ce qu’indique le siddour séfarade.',
                    src: 'Kitsour Choulhan Aroukh 2:2 ; Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true,
                    rite: 'sefarade',
                    doubt: 'Moment de la bénédiction (avant de s’essuyer, ou plus tard à la synagogue avec les autres bénédictions) : usage séfarade à confirmer.'
                },
                {
                    id: 'r-netila-6',
                    q: 'Avant de s’être lavé les mains le matin, il faut éviter…',
                    choices: [
                        'De toucher la bouche, le nez, les yeux, les oreilles, et la nourriture',
                        'De parler',
                        'De marcher dans la chambre',
                        'D’allumer la lumière'
                    ],
                    explain: 'Tant que l’ablution n’est pas faite, on ne touche pas les ouvertures du corps ni les aliments. C’est une raison de plus de garder l’eau près du lit.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Michna Beroura 4',
                    review: true,
                    doubt: 'La liste exacte (ouvertures du corps, aliments) et l’usage de ne pas marcher quatre coudées avant l’ablution : à préciser selon l’usage séfarade.'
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
                        'Il se lave les mains comme d’habitude, mais sans dire la bénédiction',
                        'Il se lave les mains et dit la bénédiction',
                        'Il ne se lave pas les mains',
                        'Il attend midi pour se laver les mains'
                    ],
                    explain: 'Il y a un doute : l’ablution est-elle liée au sommeil, ou au nouveau jour ? On se lave donc les mains, sans la bénédiction.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4:13 ; Siddour Edot haMizra’h',
                    review: true,
                    rite: 'sefarade',
                    doubt: 'Les ashkénazes conseillent d’aller aux toilettes avant l’ablution pour pouvoir dire la bénédiction : faut-il le mentionner ?'
                },
                {
                    id: 'r-netila-9',
                    q: 'Que fait-on de l’eau de l’ablution du matin ?',
                    choices: [
                        'On ne s’en sert pas : on la jette dans un endroit où l’on ne passe pas',
                        'On peut la boire',
                        'On arrose les plantes avec',
                        'On la garde pour le lendemain'
                    ],
                    explain: 'Cette eau a retiré l’impureté de la nuit : on ne l’utilise pour rien d’autre.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 ; Kitsour Choulhan Aroukh 2',
                    review: true,
                    doubt: 'Référence exacte et formulation (« endroit où l’on ne passe pas », évier).'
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
                        'Pour les merveilles du corps humain, qui fonctionne grâce à ses ouvertures',
                        'Pour la nourriture',
                        'Pour le don de la Torah',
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
                    explain: 'Ce n’est pas l’ablution du matin : pas besoin de récipient ni de trois versements. On s’essuie, puis on dit Acher yatsar.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 4 et 7 ; Michna Beroura 4',
                    review: true,
                    doubt: 'Un seul versement par main suffit-il selon l’usage séfarade ? Certains versent trois fois.'
                },
                {
                    id: 'r-ablutions-4',
                    q: 'Avant de manger du pain, comment se lave-t-on les mains ?',
                    choices: [
                        'Avec un récipient, et l’on dit « al nétilat yadaïm »',
                        'Au robinet, sans bénédiction',
                        'Ce n’est pas nécessaire',
                        'Avec un récipient, et l’on dit « acher yatsar »'
                    ],
                    explain: 'On verse l’eau avec un récipient sur toute la main, et l’on dit la même bénédiction que le matin. Beaucoup versent deux fois sur chaque main.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 158 à 162',
                    review: true,
                    doubt: 'Nombre de versements avant le pain (une fois suffit, deux fois selon d’autres) : quel usage présenter ?'
                },
                {
                    id: 'r-ablutions-5',
                    q: 'Entre l’ablution pour le pain et la bénédiction Hamotsi, il faut éviter…',
                    choices: ['De parler ou de s’interrompre', 'De s’asseoir', 'De s’essuyer les mains', 'De découper le pain'],
                    explain: 'On s’essuie les mains et on se met à table pour dire Hamotsi aussitôt, sans conversation entre les deux.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 166',
                    review: true
                },
                {
                    id: 'r-ablutions-6',
                    q: 'Quelqu’un va manger un tout petit morceau de pain, moins que le volume d’un œuf (kabeitsa). Que fait-il ?',
                    choices: [
                        'Il se lave les mains sans dire la bénédiction de l’ablution',
                        'Il se lave les mains avec la bénédiction',
                        'Il ne se lave pas les mains',
                        'Il dit seulement Acher yatsar'
                    ],
                    explain: 'Pour moins qu’un kabeitsa, on fait l’ablution sans sa bénédiction. Hamotsi se dit, lui, sur n’importe quelle quantité de pain.',
                    src: 'Choulhan Aroukh, Ora’h ’Haïm 158:2',
                    review: true,
                    doubt: 'Valeur du kabeitsa en grammes (environ 55 à 58 g selon les avis séfarades) : le chiffre n’est volontairement pas donné, à décider.'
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
                    review: true,
                    doubt: 'L’usage de ne pas s’essuyer après le cimetière : à garder ou à retirer de l’explication ?'
                },
                {
                    id: 'r-ablutions-9',
                    q: 'Où vaut-il mieux éviter de faire l’ablution du matin ?',
                    choices: ['Dans les toilettes ou une salle de bains avec toilettes', 'Dans la cuisine', 'Près du lit', 'Sur le balcon'],
                    explain: 'Si l’on n’a pas d’autre endroit, on se lave les mains là, mais on dit la bénédiction après être sorti.',
                    src: 'Michna Beroura 4 ; Yalkout Yossef',
                    review: true,
                    doubt: 'Le cas des salles de bains modernes : avis de Rav Ovadia Yossef à vérifier pour la formulation.'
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
                    choices: ['Ouvrir les yeux et voir', 'S’habiller', 'Se lever du lit', 'Mettre ses chaussures'],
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
                    choices: ['Se redresser, se lever', 'Ouvrir les yeux', 'Mettre ses chaussures', 'Se laver les mains'],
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
                    choices: ['Le 9 Av et Kippour', 'Le Chabbat', 'Roch ’Hodech', 'Pourim'],
                    explain: 'Ces jours-là, on ne porte pas de chaussures de cuir. Le siddour note que ceux qui la disent quand même ont sur quoi s’appuyer.',
                    src: 'Siddour Edot haMizra’h (Birkhot ha-Cha’har)',
                    review: true,
                    rite: 'sefarade'
                },
                {
                    id: 'r-birkhot-7',
                    q: 'Que faut-il faire avant d’étudier la Torah le matin ?',
                    choices: ['Dire les bénédictions de la Torah', 'Manger quelque chose', 'Mettre les téfilines', 'Attendre la prière de Cha’harit'],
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
                    review: true,
                    doubt: 'Le cas d’un sommeil fixe dans la journée : faut-il le mentionner ?'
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
                'Pour moins qu’un kabeitsa de pain : ablution sans bénédiction.',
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
