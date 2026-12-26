// =========================================================================
// === SIDDOUR : NOTES DE HALAKHA SÉFARADE (Brit Mila, Chéva Brakhot, Téfilat Haderekh, Pidyon haBen, Éliyahou Hanavi) ===
// =========================================================================
// Textes fournis par Ruben (usage séfarade : Choul'han Aroukh, Ben Ich 'Haï, Kaf Ha'Haïm, Rav Ovadia Yossef / Yalkout Yossef), mis en forme pour l'application.
// Affichés en dépliant sous le titre du texte, seulement pour le rite séfarade, sauf RITE_NOTES, pour les trois rites (js/app/siddur.js : sdHalakhaCard).
// Structure d'une entrée : { summary, intro?, blocks: [ { h, items: [ [libellé, texte] | texte ], table?: { head: [...], rows: [[...]] } } ], source }.
// À RELIRE PAR UN RAV : la note « zem-eliyahou-hanavi » a été rédigée sans texte fourni (marqueur pour le développeur : jamais affiché dans l'application).
// Outil d'étude, pas une décision de halakha. Testé dans tests/siddurHalakhaData.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiddurHalakhaData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SECTIONS = {};

    SECTIONS['brit-mila'] = {
        summary: 'Halakha : Brit Mila (circoncision)',
        intro: 'Les lois séfarades de la Brit Mila reposent principalement sur le Choul\'han Aroukh de Rabbi Yossef Karo (Yoré Déa, chapitres 260 à 266), éclairé par le Ben Ich \'Haï et les décisions du Rav Ovadia Yossef (Yalkout Yossef).',
        blocks: [
            { h: '1. Obligation et moment de la Brit Mila', items: [
                ['Incombance de la mitsva', 'L\'obligation fondamentale de circoncire son fils incombe au père. Comme la plupart des pères ne maîtrisent pas l\'acte chirurgical, le père désigne explicitement un Mohel qualifié et pieux comme son mandataire (Chalia\'h). La mère n\'est pas tenue d\'accomplir l\'acte elle-même, mais veille à ce que la mitsva soit réalisée en temps voulu.'],
                ['Calcul du huitième jour', 'La Brit Mila a lieu le huitième jour à compter de la naissance, en comptant le jour même de la naissance comme le premier jour. Dans le calendrier hébraïque, la journée débute au coucher du soleil (Chékia). Un enfant né après la tombée de la nuit est donc circoncis huit jours plus tard (par exemple, une naissance un mardi soir après la nuit entraîne une Brit le mercredi de la semaine suivante).'],
                ['Naissance au crépuscule (Bein hachémachot)', 'Si l\'enfant naît entre le coucher du soleil et la sortie des étoiles, la halakha considère le moment comme incertain ; on repousse alors la Brit au neuvième jour pour éviter tout risque de profanation de Chabbat ou de Yom Tov.'],
                ['Horaire dans la journée', 'La circoncision s\'accomplit exclusivement de jour, entre le lever du soleil (Néts ha\'hama) et le coucher du soleil. La coutume séfarade privilégie le matin, juste après l\'office de Chaharit, en vertu du principe selon lequel les personnes zélées s\'empressent d\'accomplir les commandements.'],
                ['Quorum (Minyan)', 'La présence de dix hommes est vivement souhaitable pour la sainteté de l\'assemblée, mais son absence ne permet jamais de repousser une Brit qui tombe le huitième jour.']
            ] },
            { h: '2. Reports médicaux et règles liées à Chabbat', intro: 'La préservation de la vie et de la santé (Pikoua\'h Néfech) prime sur toute considération rituelle.', items: [
                ['Jaunisse (ictère néonatal)', 'Si le nourrisson présente une jaunisse physiologique marquée, la Brit est différée jusqu\'à la baisse du taux de bilirubine et l\'accord conjoint du médecin et du Mohel. Dès que la jaunisse disparaît, on procède à la Brit sans attendre sept jours supplémentaires.'],
                ['Fièvre ou maladie générale', 'Si l\'enfant souffre de fièvre, d\'une infection ou d\'une faiblesse généralisée nécessitant un traitement médical, la halakha impose d\'attendre sept jours complets (sept périodes de vingt-quatre heures) à compter de sa guérison totale avant d\'effectuer la Brit.'],
                ['Brit repoussée et Chabbat', 'Seule une Brit célébrée exactement au huitième jour d\'un accouchement par voie basse repousse Chabbat et Yom Tov. Une Brit différée pour raison médicale, ainsi que celle d\'un enfant né par césarienne, ne repousse ni Chabbat ni Yom Tov.'],
                ['Règle du jeudi et du vendredi', 'Lorsqu\'une Brit a été repoussée pour raison médicale et que le bébé guérit en fin de semaine, les décisionnaires séfarades statuent qu\'on ne la célèbre ni le jeudi ni le vendredi, mais qu\'on la reporte au dimanche suivant, afin d\'éviter que les soins post-opératoires (notamment le bain chaud du troisième jour après l\'intervention) n\'entraînent une profanation du Chabbat.'],
                ['Prévention de la profanation de Chabbat', 'Selon le Rav Ovadia Yossef, si une Brit tombe un Chabbat mais qu\'il existe une quasi-certitude que des membres proches de la famille viendront en voiture en profanant publiquement le Chabbat, un Rav compétent peut autoriser le report au dimanche.']
            ] },
            { h: '3. Préparation et coutumes séfarades de la veille', items: [
                ['La Brit Yits\'hak (ou Bilada)', 'La veille au soir de la Brit Mila, les communautés séfarades organisent une veillée d\'étude dans la maison des parents. On réunit idéalement dix hommes pour lire des passages spécifiques du Zohar (notamment sur la paracha Lekh Lékha) et des psaumes de protection autour du bébé. Il est d\'usage d\'inviter également des jeunes enfants à réciter le Chéma Israël près du berceau. Une collation légère ou un repas est servi.'],
                ['Précautions matérielles le matin même', 'Ne jamais appliquer de pommade anesthésiante ou de crème sur la zone génitale sans l\'accord préalable du Mohel, car cela modifie la texture des tissus et peut gêner la précision de l\'acte. Terminer d\'allaiter ou de nourrir le bébé environ une heure avant la cérémonie afin d\'éviter les régurgitations pendant l\'intervention.'],
                ['À préparer', 'Le grand Talit du père, un verre de vin casher pour le Kiddouch, des plantes odoriférantes (traditionnellement des branches de myrte, hadass), un coussin ferme, des langes propres et deux sièges côte à côte.']
            ] },
            { h: '4. Acteurs et honneurs (Kiboudim)', intro: 'Dans la tradition séfarade, les rôles sont répartis selon un ordre protocolaire précis :', table: {
                head: ['Rôle', 'Fonction rituelle', 'Usage et préséance séfarade'],
                rows: [
                    ['Le Mohel', 'Accomplit l\'acte chirurgical et les bénédictions rituelles.', 'Doit être un homme juif pratiquant, expérimenté et reconnu pour sa crainte du Ciel.'],
                    ['Le Sandak', 'Tient le bébé immobile sur ses genoux pendant toute l\'intervention.', 'Honneur suprême comparé à l\'offrande d\'encens au Temple. Attribué en priorité au grand-père paternel pour le premier garçon, puis au grand-père maternel pour le second. On évite d\'honorer le même Sandak pour deux frères.'],
                    ['Le Kissé chel Eliyahou', 'Siège réservé au prophète Élie, « l\'Ange de l\'Alliance ».', 'Un proche est honoré pour déposer le bébé sur ce siège quelques instants avant de le remettre au Sandak.'],
                    ['Les porteurs (Maguichim)', 'Apportent l\'enfant depuis les bras de la mère jusqu\'à la salle de cérémonie.', 'Souvent confié à un couple en attente d\'enfants comme bénédiction (Ségoula) de fertilité.']
                ] } },
            { h: '5. Déroulement de la cérémonie et ordre des bénédictions', intro: 'Sur le plan strictement halakhique, l\'acte accompli par le Mohel comprend trois étapes indissociables : l\'incision et le retrait du prépuce (Mila), la péria et la metsitsa. Sans la péria, la circoncision n\'est pas valide. L\'ordre liturgique suivi par les communautés séfarades (Siddour Edot HaMizra\'h) se déroule ainsi :', items: [
                ['1. Accueil de l\'enfant', 'À l\'entrée du bébé, l\'assemblée se lève et proclame : « Baroukh haba béchem Hachem » (Béni soit celui qui vient au nom de l\'Éternel).'],
                ['2. Désignation et bénédiction du père', 'Le père, revêtu de son Talit, prend l\'enfant dans ses bras, déclare nommer le Mohel comme son mandataire, puis récite debout : « Baroukh ata Hachem… acher kidéchanou bémitsvotav vétsivanou léhaknisso bivrito chel Avraham Avinou » (qui nous a ordonné de le faire entrer dans l\'Alliance d\'Abraham notre père). L\'assemblée répond : « Kéchem chéhikhnasto labrit, kakh tizké léhaknisso laTora, la\'houpa oulémaassim tovim ».'],
                ['3. Siège d\'Élie', 'Le bébé est posé sur le Kissé chel Eliyahou pendant que l\'on proclame que ce siège est celui du prophète Élie.'],
                ['4. Bénédiction du Mohel et acte', 'Le bébé est placé sur les genoux du Sandak. Juste avant d\'inciser, le Mohel récite : « Baroukh ata Hachem… acher kidéchanou bémitsvotav vétsivanou al hamila ».'],
                ['5. Chéhé\'héyanou', 'Immédiatement après l\'acte, conformément à la décision explicite du Choul\'han Aroukh (Yoré Déa 265, 7), le père récite la bénédiction « Chéhé\'héyanou vékiyémanou véhigui\'anou lazman hazé ».'],
                ['6. Coupe de vin, senteurs et nomination', 'Le Mohel (ou un autre honoré) prend une coupe de vin et récite Boré péri haguéfen, puis bénit les plantes odoriférantes (Boré atsé véssamim pour le myrte). Il récite ensuite la longue bénédiction Acher kidech yédid mibéten… Baroukh ata H\', koret habrit, suivie de la prière Elohénou vélohé avoténou au cours de laquelle le prénom hébraïque de l\'enfant est officiellement proclamé pour la première fois. À deux reprises, lors du verset « Bédamayikh \'hayi » (Par ton sang, vis !), le Mohel trempe son doigt dans le vin et dépose une goutte sur les lèvres du nouveau-né.']
            ] },
            { h: '6. Particularités de Chabbat, jours de jeûne et repas (Séoudat Mitsva)', items: [
                ['Actes autorisés le Chabbat', 'Lorsque la Brit a lieu le huitième jour un Chabbat, les gestes directement nécessaires à la circoncision (Mila, Péria, Metsitsa et application d\'un pansement hémostatique pour arrêter le saignement) sont autorisés. En revanche, il est interdit de transporter le scalpel dans un domaine public dépourvu d\'érouv : le Mohel doit le déposer sur place avant l\'entrée du Chabbat.'],
                ['Jours de jeûne', 'Si la Brit tombe un jour de jeûne public (17 Tamouz, Jeûne de Guedalia, 10 Tévet, Jeûne d\'Esther — à l\'exception de Yom Kippour et du 9 Av où les règles sont plus strictes), les Baalé Brit (le père, la mère, le Sandak et le Mohel) sont dispensés du jeûne dans la tradition séfarade et peuvent rompre le jeûne après la cérémonie pour participer au repas.'],
                ['Le repas de mitsva (Séoudat Mitsva)', 'La célébration de la Brit Mila s\'accompagne d\'une obligation halakhique d\'organiser un repas festif comportant du pain (Hamotsi). À l\'issue du repas, le Birkat Hamazone est enrichi des bénédictions spéciales Harahaman appelant la bénédiction divine sur le nouveau-né, ses parents, le Sandak et le Mohel.']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Yoré Déa 260-266 ; Ben Ich \'Haï ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    SECTIONS['cheva-berakhot'] = {
        summary: 'Halakha : Chéva Brakhot (les sept bénédictions)',
        intro: 'Les lois séfarades des Chéva Brakhot (les sept bénédictions nuptiales) sont codifiées dans le Choul\'han Aroukh (Even Haézer, chapitre 62) et précisées par le Ben Ich \'Haï (Chana Richona, Parachat Choftim) ainsi que par le Rav Ovadia Yossef (Yalkout Yossef).',
        blocks: [
            { h: '1. Nature, durée et décompte des sept jours', items: [
                ['Fondement halakhique', 'Instituées par les Sages (Talmud, Ketoubot 7b-8a), les Chéva Brakhot sont récitées sous le dais nuptial (\'Houpa) lors du mariage, puis à l\'issue des repas festifs durant les sept jours de réjouissance qui suivent l\'union (Chivat Yemé Hamichté).'],
                ['Calcul des sept jours', 'Le décompte débute le jour de la \'Houpa et s\'étend sur sept jours complets selon le calendrier hébraïque, chaque journée commençant au coucher du soleil (Chékia). Exemple : si la \'Houpa a lieu un mardi avant le coucher du soleil, ce mardi constitue le premier jour et la semaine de Chéva Brakhot s\'achève le lundi suivant au coucher du soleil. Si la \'Houpa a lieu le mardi soir après la tombée de la nuit, le mercredi compte comme le premier jour et les célébrations se poursuivent jusqu\'au mardi suivant au coucher du soleil.'],
                ['Mariage d\'un veuf ou d\'un divorcé', 'Lorsque deux personnes veuves ou divorcées se remarient ensemble, on ne récite les Chéva Brakhot que le jour même du mariage (un seul jour, et uniquement lors du premier repas). En revanche, si l\'un des deux époux se marie pour la première fois (par exemple un célibataire épousant une veuve ou un veuf épousant une jeune fille), on célèbre les sept jours complets.']
            ] },
            { h: '2. Les quatre conditions requises après le repas', intro: 'Pour réciter l\'intégralité des sept bénédictions à l\'issue du Birkat Hamazone, quatre conditions cumulatives doivent être réunies selon les décisionnaires séfarades :', items: [
                ['1. Présence des deux mariés', 'Le \'Hatan et la Kala doivent tous deux participer au repas. Si l\'un des époux est absent, aucune bénédiction nuptiale n\'est récitée.'],
                ['2. Repas avec du pain (Séouda)', 'Les bénédictions ne se prononcent qu\'après un repas comprenant du pain (au moins un Kazaït, soit environ 27 à 30 grammes). Une simple collation composée de pâtisseries (Mézonot) ou de fruits ne permet pas de réciter les Chéva Brakhot.'],
                ['3. Un Minyan (dix hommes adultes)', 'Dix hommes ayant atteint l\'âge de la Bar Mitsva doivent être présents à table, le \'Hatan étant inclus dans ce décompte. A priori, tous les dix doivent avoir mangé du pain ; en cas de nécessité, il suffit que sept d\'entre eux aient mangé du pain et que les trois autres aient consommé des Mézonot ou bu une boisson importante (comme du vin).'],
                ['4. Présence de Panim \'Hadachot', 'À l\'exception du jour même du mariage, du Chabbat et de Yom Tov, la présence d\'au moins un Panim \'Hadachot est indispensable. Selon la majorité des décisionnaires séfarades (notamment le Yalkout Yossef), ce nouveau convive doit être un homme adulte (une femme ou un enfant ne suffit pas à constituer Panim \'Hadachot). Il doit prendre part au repas en mangeant du pain, ou être un invité de marque pour lequel on ajoute un mets supplémentaire en son honneur.'],
                ['Cas où une condition manque', 'Si le repas réunit au moins trois hommes (pour le Zimoun) mais qu\'il manque soit le Minyan de dix hommes, soit les Panim \'Hadachot en semaine, on récite le Birkat Hamazone suivi uniquement de la dernière bénédiction (Acher bara sasson véssim\'ha… Méssaméa\'h \'Hatan im haKala), sans bénédiction sur le vin.']
            ] },
            { h: '3. Ordre des sept bénédictions', intro: 'Sous la \'Houpa, la bénédiction sur le vin est récitée en premier ; à la fin du repas, elle est reportée en dernier.', table: {
                head: ['N°', 'Contenu de la bénédiction', 'Formule de clôture (\'Hatima)'],
                rows: [
                    ['1', 'Bénédiction sur le vin (première sous la \'Houpa, septième au repas)', 'Boré péri haguéfen'],
                    ['2', 'Louange à Dieu qui a tout créé pour Sa gloire', 'Chéhakol bara likhvodo'],
                    ['3', 'Création de l\'être humain', 'Yotser haadam'],
                    ['4', 'Création de l\'homme et de la femme à Son image', 'Yotser haadam (bénédiction développée)'],
                    ['5', 'Joie de Sion par le rassemblement de ses enfants', 'Méssaméa\'h Tsion bévanéha'],
                    ['6', 'Réjouissance des mariés comme au jardin d\'Éden', 'Méssaméa\'h \'Hatan véKala'],
                    ['7', 'Bénédiction de joie, d\'allégresse, d\'amour, de fraternité et de paix', 'Méssaméa\'h \'Hatan im haKala']
                ] } },
            { h: '4. Le rituel des deux coupes de vin', intro: 'La coutume séfarade (Ben Ich \'Haï, Kaf Ha\'Haïm, Yalkout Yossef) prescrit d\'utiliser deux coupes de vin (Chété Kossot) lors du Birkat Hamazone des Chéva Brakhot :', items: [
                ['1. La coupe du Birkat Hamazone', 'Celui qui dirige les grâces (Mézamén) tient une première coupe remplie de vin pendant tout le Birkat Hamazone. À la fin des grâces, il pose cette coupe sans réciter immédiatement Boré péri haguéfen.'],
                ['2. La coupe des Chéva Brakhot', 'Une seconde coupe de vin est prise pour la récitation des six bénédictions nuptiales, généralement réparties entre plusieurs convives honorés.'],
                ['3. Réunion des deux coupes', 'Une fois les six bénédictions prononcées, on verse un peu de vin de la première coupe dans la seconde afin d\'unir les bénédictions. Celui qui a dirigé le Birkat Hamazone reprend alors la première coupe, récite Boré péri haguéfen, en boit la quantité requise (Melo lougmav, environ 45 millilitres), puis fait boire le \'Hatan et la Kala (et l\'on fait également goûter le vin de la seconde coupe).'],
                ['Une seule coupe', 'Si l\'on ne dispose que d\'une seule coupe de vin, on récite le Birkat Hamazone dessus, puis les six bénédictions, et enfin Boré péri haguéfen.']
            ] },
            { h: '5. Règles liées au Zimoun, au Chabbat et au statut des mariés', items: [
                ['Formule spéciale du Zimoun', 'Durant les sept jours de fête, celui qui dirige le Zimoun introduit les grâces par les versets « Dévaï hasser végam \'haron… » et prononce la formule « Névarekh Elohénou chéhassim\'ha bimono chéakhalnou michélo » (lorsque dix hommes sont présents).'],
                ['Le Chabbat \'Hatan', 'Le Chabbat qui suit le mariage dispense de la présence de Panim \'Hadachot lors des trois repas sabbatiques (vendredi soir, Chabbat midi et Séouda Chlichit), car la sainteté du Chabbat tient lieu de nouveauté. Lors de la Séouda Chlichit, il faut impérativement entamer le Birkat Hamazone avant le coucher du soleil (Chékia) pour pouvoir réciter les Chéva Brakhot.'],
                ['Lieu de célébration', 'Selon le Rav Ovadia Yossef, les Chéva Brakhot ne sont pas limitées au domicile des jeunes mariés ; elles peuvent être célébrées chez des proches ou des amis, dès lors que les quatre conditions halakhiques sont réunies.'],
                ['Statut royal des mariés', 'Pendant les sept jours, le \'Hatan est comparé à un roi (\'Hatan domeh lamélekh). Il lui est interdit de travailler, et il ne doit pas sortir seul dans la rue sans être accompagné (notamment la nuit). De plus, le \'Hatan et toute l\'assemblée de la synagogue où il prie sont dispensés de la récitation du Ta\'hanoun (supplications) durant ces sept jours.']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Even Haézer 62 ; Ben Ich \'Haï ; Kaf Ha\'Haïm ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    SECTIONS['tefilat-haderekh'] = {
        summary: 'Halakha : Téfilat Haderekh (la prière du voyageur)',
        intro: 'Les lois séfarades de Téfilat Haderekh sont codifiées dans le Choul\'han Aroukh (Ora\'h \'Haïm, chapitre 110) et précisées par le Ben Ich \'Haï (Chana Richona, Parachat Massé), le Kaf Ha\'Haïm et le Rav Ovadia Yossef (Yalkout Yossef).',
        blocks: [
            { h: '1. Obligation, distance minimale et limites urbaines', items: [
                ['Seuil de la Parsa', 'L\'obligation de réciter Téfilat Haderekh avec le Nom divin et la Royauté (Chém ouMalkhout) s\'applique dès lors que l\'on entreprend un trajet d\'au moins une Parsa (soit quatre Mil, environ 3,84 km à 4,6 km selon les mesures séfarades) au-delà des limites de la ville.'],
                ['Sortie de ville (Ibour haïr)', 'La distance d\'une Parsa se mesure à partir de la limite halakhique de l\'agglomération, fixée à 70 coudées et deux tiers (environ 35 à 40 mètres) après les dernières habitations continues de la ville.'],
                ['Trajets urbains', 'À l\'intérieur d\'une même ville (même dans une très grande métropole où le trajet dépasse 4 km), on ne récite jamais Téfilat Haderekh.'],
                ['Trajets courts hors de la ville', 'Pour un trajet hors agglomération inférieur à une Parsa, on récite la prière sans Chém ouMalkhout en concluant simplement par « Baroukh choméa téfila » (sans prononcer « Ata Hachem »), sauf si la route présente un danger particulier avéré.'],
                ['Statut des femmes', 'Selon le Rav Ovadia Yossef, les femmes sont pleinement astreintes à Téfilat Haderekh lorsqu\'elles voyagent sur la distance requise et la récitent avec Chém ouMalkhout.']
            ] },
            { h: '2. Moment idéal et règles de juxtaposition (Sémikhout)', items: [
                ['Quand réciter la prière', 'A priori (Lekhat\'hila), on récite Téfilat Haderekh une fois sorti des limites de la ville (Ibour haïr), idéalement au cours de la première Parsa du voyage. Il ne faut pas la réciter chez soi avant de partir.'],
                ['En cas d\'oubli (Bédiavad)', 'Si l\'on a oublié de la dire au début du trajet, on peut la réciter à tout moment tant qu\'il reste encore au moins une Parsa à parcourir avant l\'arrivée. S\'il reste moins d\'une Parsa, on la dit sans Chém ouMalkhout.'],
                ['Voyage en avion ou en bateau', 'L\'aéroport ou le port étant généralement situés hors de la ville, on récite la prière sur la route menant à l\'aéroport (si la distance dépasse une Parsa), ou dans l\'avion juste après le décollage (ou en salle d\'embarquement une fois les contrôles passés).'],
                ['Juxtaposition à une autre bénédiction', 'Comme Téfilat Haderekh commence par « Yéhi ratson » sans ouverture par « Baroukh ata Hachem » tout en se concluant par une bénédiction complète, le Choul\'han Aroukh recommande de l\'accoler immédiatement à une autre bénédiction (par exemple après Acher Yatsar, Birkot HaCha\'har, ou après avoir mangé un fruit ou bu de l\'eau et récité Boré Néfachot). Toutefois, le Ben Ich \'Haï et le Yalkout Yossef tranchent que si l\'on n\'a aucune bénédiction à réciter, on prononce Téfilat Haderekh seule avec Chém ouMalkhout.']
            ] },
            { h: '3. Posture, moyen de transport et formulation', items: [
                ['Arrêt et position debout', 'Celui qui marche à pied ou conduit lui-même un véhicule doit impérativement s\'arrêter (et se tenir debout s\'il est à pied) pour réciter Téfilat Haderekh, afin de garantir sa concentration (Kavana). Si le conducteur ne peut pas stationner en sécurité, il attend un feu rouge ou la récite en roulant sans Chém ouMalkhout.'],
                ['Passagers', 'Un passager voyageant en voiture, en train, en bus ou en avion reste assis et n\'a pas besoin de demander l\'arrêt du véhicule.'],
                ['Formulation au pluriel', 'La prière se récite toujours au pluriel (« Chétolikhenou léchalom… »), même lorsque l\'on voyage seul, afin d\'associer sa demande au mérite de la collectivité (Téfilat harabbim).'],
                ['Adaptation au mode de transport', 'Dans l\'usage séfarade, on ajoute une précision selon le voyage : « véchétatissénou léchalom » pour un vol en avion, et « véchétachiténou léchalom » pour une traversée en mer.']
            ] },
            { h: '4. Cas particuliers : aller-retour, voyages de plusieurs jours et Chabbat', table: {
                head: ['Situation du voyage', 'Règle halakhique séfarade'],
                rows: [
                    ['Aller-retour dans la même journée', 'On ne récite Téfilat Haderekh qu\'une seule fois (à l\'aller), même si l\'on marque une pause de quelques heures, tant que l\'on n\'a pas l\'intention de passer la nuit sur place.'],
                    ['Voyage de plusieurs jours avec étapes', 'Chaque matin, après avoir dormi dans une ville étape et repris la route sur au moins une Parsa, on récite à nouveau Téfilat Haderekh avec Chém ouMalkhout.'],
                    ['Voyage continu de nuit (avion, train, bateau)', 'On récite la prière avec Chém ouMalkhout le premier jour. Le lendemain matin, pendant le trajet, on la répète sans Chém ouMalkhout (idéalement juste après Birkot HaCha\'har).'],
                    ['Voyage à pied le Chabbat ou Yom Tov', 'Si l\'on sort exceptionnellement du Té\'houm Chabbat (par exemple avec un Érouv Té\'houmin) sur une distance d\'une Parsa, on la récite sans Chém ouMalkhout.']
                ] } },
            { h: '5. Coutumes séfarades de protection avant le départ', items: [
                ['Donner la Tsédaka', 'Avant de quitter son domicile, il est d\'usage de donner trois pièces de monnaie à la Tsédaka en s\'appuyant sur le verset « Tsédek léfanav yéhalekh » (La justice marchera devant lui).'],
                ['Baiser la Mézouza', 'En sortant de chez soi, on pose la main droite sur la Mézouza (puis on l\'embrasse) en récitant le verset : « Hachem yichmor tséti ouvoï méata véad olam » (Que l\'Éternel protège mon départ et mon retour, dès maintenant et à jamais).'],
                ['Versets et psaumes de protection', 'Les décisionnaires séfarades (notamment le Ben Ich \'Haï et le \'Hida) recommandent de réciter au début du voyage : le verset « Vayaakov halakh lédarko vayifguéou bo malakhé Elohim… » (Genèse 32, 2-3) à trois reprises ; le verset « Lichouatkha kiviti Hachem » (Genèse 49, 18) à trois reprises (en inversant l\'ordre des mots selon la Kabbale) ; la bénédiction sacerdotale (Birkat Kohanim), le Psaume 91 (Yochev béséter Elyon) et le Psaume 121 (Essa énaï el héharim).'],
                ['Prendre congé et choisir le jour', 'Il convient de demander la bénédiction de ses parents ou de son Rav (Birkhat haderekh) avant un long voyage. Par ailleurs, on évite d\'entreprendre un long déplacement le vendredi après-midi (ou la veille de Yom Tov) afin d\'écarter tout risque de profanation du Chabbat en cas d\'imprévu.']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 110 ; Ben Ich \'Haï ; Kaf Ha\'Haïm ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    SECTIONS['zem-eliyahou-hanavi'] = {
        summary: 'Halakha : Éliyahou Hanavi à la Brit Mila',
        blocks: [
            { h: 'Pourquoi chante-t-on Éliyahou à la Brit ?', items: [
                ['L\'Ange de l\'Alliance', 'Le prophète Élie est appelé « l\'Ange de l\'Alliance » (Malachie 3, 1) : selon la tradition (Pirké de-Rabbi Éliézer, Zohar), il assiste à chaque Brit Mila. C\'est pourquoi on lui réserve un siège, le Kissé chel Eliyahou, que le Mohel désigne par les mots « Zé hakissé chel Eliyahou hanavi, zakhour latov » (voir l\'ordre de la Brit Mila).'],
                ['Un usage, non une obligation', 'Chanter « Éliyahou Hanavi » à la Brit est une coutume (Minhag), pas une obligation ni une bénédiction : sa place dans la cérémonie, et même son usage, varient selon les communautés. Suivez celui de votre communauté ou de votre Mohel.'],
                ['Le chant', 'Le texte (« Éliyahou hanavi, Éliyahou hatichbi, Éliyahou haguiladi… bimhéra yavo élénou im Machiah ben David ») demande qu\'Élie vienne bientôt annoncer la délivrance. Le même chant se dit à la sortie de Chabbat, quand on espère la venue du Machiah.']
            ] }
        ],
        source: 'Sources : Rema sur le Choul\'han Aroukh, Yoré Déa 265:11 (le siège d\'Élie) ; Pirké de-Rabbi Éliézer 29 ; Zohar. En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    SECTIONS['pidyon-haben'] = {
        summary: 'Halakha : Pidyon haBen (rachat du premier-né)',
        intro: 'Les lois séfarades du Pidyon HaBen reposent principalement sur le Choul\'han Aroukh de Rabbi Yossef Karo (Yoré Déa, chapitre 305), éclairé par le Ben Ich \'Haï (Chana Chéniya, Parachat Kora\'h) et les décisions du Rav Ovadia Yossef (Yalkout Yossef).',
        blocks: [
            { h: '1. Conditions d\'éligibilité de l\'enfant', intro: 'Pour qu\'un garçon soit astreint au Pidyon HaBen, quatre conditions cumulatives doivent être réunies :', items: [
                ['Premier-né de la mère (Péter ré\'hem)', 'L\'enfant doit être le tout premier à ouvrir la matrice de sa mère. Si le père a déjà eu des enfants d\'un précédent mariage mais qu\'il s\'agit du premier enfant de la mère, le rachat est obligatoire. À l\'inverse, si la mère a déjà eu une fille auparavant, le garçon né ensuite n\'est pas racheté.'],
                ['Accouchement par voie basse', 'Un enfant né par césarienne (Yotsé dofen) est exempté du rachat, car il n\'a pas ouvert la matrice par les voies naturelles. De plus, tout garçon né ultérieurement par voie basse après une première césarienne est également exempté, puisqu\'il n\'est pas le premier enfant de sa mère.'],
                ['Absence de fausse couche préalable', 'Si la mère a subi une fausse couche après quarante jours de grossesse (stade où l\'embryon est considéré comme formé selon la halakha), le garçon né par la suite est exempté. Si la fausse couche a eu lieu avant le quarantième jour, l\'enfant suivant est pleinement astreint au rachat avec bénédiction. En cas de doute sur l\'âge gestationnel lors d\'une fausse couche antérieure (autour du quarantième jour), on procède au rachat sans réciter les bénédictions, en vertu du principe séfarade Safek brakhot léhakel (dans le doute concernant une bénédiction, on s\'abstient).'],
                ['Ascendance Israël des deux parents', 'Ni le père ni la mère (par l\'intermédiaire de son propre père) ne doivent appartenir à la lignée des Kohanim ou des Léviim. Le fils d\'une fille de Kohén (Bat Kohén) ou d\'une fille de Lévi (Bat Lévi) est exempté du rachat, même si le père est un simple Israël.'],
                ['Cas de la conversion', 'Si la mère s\'est convertie au judaïsme avant la conception de l\'enfant, le fils est pleinement astreint au rachat avec bénédiction. S\'il a été conçu avant la conversion mais est né après, il est racheté sans bénédiction.']
            ] },
            { h: '2. Moment du rachat : calcul du trente et unième jour', items: [
                ['Règle des trente jours complets', 'Le Pidyon HaBen s\'accomplit dès l\'entrée dans le 31e jour de vie de l\'enfant, en comptant le jour même de la naissance comme le premier jour selon le calendrier hébraïque (où chaque journée commence au coucher du soleil, Chékia).'],
                ['Exemple pratique', 'Si un garçon naît un mardi avant le coucher du soleil, ce mardi compte comme le premier jour ; le 31e jour tombe le jeudi quatre semaines et deux jours plus tard. S\'il naît le mardi soir après la tombée de la nuit, le mercredi constitue le premier jour et le rachat a lieu le vendredi quatre semaines et deux jours plus tard.'],
                ['Précision horaire des vingt-neuf jours et demi', 'Le Choul\'han Aroukh (Yoré Déa 305, 11) et le Yalkout Yossef exigent qu\'au moment de la cérémonie le 31e jour, au moins vingt-neuf jours et douze heures (durée d\'une lunaison moyenne) se soient écoulés depuis l\'heure exacte de la naissance. En pratique, si le bébé est né en journée, on célèbre le rachat le matin du 31e jour ; s\'il est né après le coucher du soleil, on attend l\'après-midi du 31e jour.'],
                ['Chabbat et Yom Tov', 'Il est strictement interdit de célébrer un Pidyon HaBen le Chabbat ou un jour de Yom Tov, car l\'acte de rachat s\'apparente à une transaction d\'acquisition. Si le 31e jour tombe un Chabbat ou un Yom Tov, la cérémonie est repoussée au lendemain (dimanche ou Isrou \'Hag).'],
                ['\'Hol HaMoèd et jours de jeûne', 'Si le 31e jour coïncide avec \'Hol HaMoèd ou un jour de jeûne public (17 Tamouz, Jeûne de Guedalia, 10 Tévet, Jeûne d\'Esther — à l\'exception de Yom Kippour et du 9 Av), on accomplit le rachat le jour même sans le différer (pour un jeûne, la cérémonie se tient en fin de journée et le repas suit la sortie du jeûne).']
            ] },
            { h: '3. Montant et validité des cinq sicles d\'argent (\'Haméch Sélaïm)', table: {
                head: ['Critère halakhique', 'Règle selon la tradition séfarade'],
                rows: [
                    ['Poids d\'argent pur', 'Équivalent de cinq Sélaïm, soit 96,15 grammes d\'argent pur selon le Rav Ovadia Yossef (couramment arrondi à 100 grammes par précaution).'],
                    ['Support du paiement', 'Pièces d\'argent pur (comme des pièces de collection en argent fin à 999 ‰) ou objet en argent massif évalué uniquement selon sa valeur marchande au poids du métal brut (sans tenir compte de la valeur artistique ou de la main-d\'œuvre). Les billets de banque et les chèques ne sont pas valides a priori.'],
                    ['Propriété absolue', 'L\'argent remis au Kohén doit constituer un don définitif (Matana gémoura). Il est interdit de convenir à l\'avance avec le Kohén qu\'il restituera les pièces (Pidyon al ménat léha\'hazir). Si le Kohén décide librement, après la cérémonie, de rendre l\'argent en cadeau à l\'enfant, le rachat demeure valide, bien qu\'il soit préférable que le Kohén le conserve.']
                ] } },
            { h: '4. Acteurs et déroulement de la cérémonie', items: [
                ['Responsabilité de la mitsva', 'L\'obligation incombe exclusivement au père, et non à la mère. Si le père est éloigné géographiquement, il peut désigner un mandataire (Chalia\'h) devant témoins pour racheter l\'enfant en son nom. Si un premier-né n\'a pas été racheté par son père durant son enfance, l\'obligation repose sur lui-même dès sa Bar Mitsva (treize ans et un jour) ; il doit alors se racheter lui-même auprès d\'un Kohén en récitant la bénédiction « …al pidyon haben » (selon la décision explicite du Choul\'han Aroukh, Yoré Déa 305, 15).'],
                ['Le Kohén', 'Il doit s\'agir d\'un Kohén reconnu dans la communauté pour son ascendance et son observance religieuse (Kohén méyou\'hass).'],
                'L\'ordre liturgique suivi par les communautés séfarades se déroule ainsi :',
                ['1. Présentation de l\'enfant', 'Le père présente son fils au Kohén (souvent allongé sur un plateau d\'argent) en présence d\'un Minyan (dix hommes adultes).'],
                ['2. Dialogue rituel', 'Le père déclare en hébreu que cet enfant est le premier-né de sa mère israélite et que la Torah lui ordonne de le racheter. Le Kohén demande alors au père ce qu\'il préfère : garder son fils premier-né ou conserver les cinq sicles d\'argent destinés au rachat. Le père répond qu\'il préfère racheter son fils et tend l\'argent.'],
                ['3. Bénédictions du père', 'Juste avant de remettre les pièces dans la main du Kohén, le père récite debout deux bénédictions : « Baroukh ata Hachem… acher kidéchanou bémitsvotav vétsivanou al pidyon haben » (qui nous a ordonné le rachat du fils), puis « Baroukh ata Hachem… Chéhé\'héyanou vékiyémanou véhigui\'anou lazman hazé ».'],
                ['4. Remise des pièces et bénédictions du Kohén', 'Le père dépose les cinq sicles dans la main du Kohén. Celui-ci les élève au-dessus de la tête de l\'enfant en proclamant trois fois que l\'enfant est racheté, puis récite la bénédiction sur une coupe de vin (Boré péri haguéfen) suivie de la bénédiction sacerdotale (Birkat Kohanim) sur le nouveau-né.']
            ] },
            { h: '5. Coutumes séfarades et repas de mitsva (Séoudat Mitsva)', items: [
                ['Le repas festif', 'La tradition accorde une importance considérable au repas de Pidyon HaBen comportant du pain (Hamotsi), au point que les Sages assimilent la participation à cette Séouda à quatre-vingt-quatre jours de jeûne. Ce repas a la priorité sur d\'autres réjouissances ordinaires et repousse le Ta\'hanoun (supplications) pour tous les participants présents.'],
                ['Le plateau de sucre et d\'ail', 'Dans les communautés séfarades d\'Afrique du Nord et du Moyen-Orient (Ben Ich \'Haï, Kaf Ha\'Haïm), on dispose autour de l\'enfant sur le plateau des morceaux de sucre et des gousses d\'ail (parfois accompagnés de clous de girofle et de bijoux prêtés par les femmes de l\'assemblée). À l\'issue de la cérémonie, on distribue ces morceaux de sucre et ces gousses d\'ail aux convives afin que chacun emporte une part de la mitsva chez soi comme signe de bénédiction, d\'abondance et de protection contre le mauvais œil (Ayin Hara).']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Yoré Déa 305 ; Ben Ich \'Haï (Chana Chéniya, Kora\'h) ; Kaf Ha\'Haïm ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    // La Amida : la même note au début de chaque Amida (jours de semaine, Chabbat, fêtes, Moussaf).
    var AMIDA = {
        summary: 'Halakha : la Amida',
        blocks: [
            { h: 'Les règles essentielles', items: [
                ['Concentration indispensable dans la première bénédiction', 'Selon le Choul\'han Aroukh (Ora\'h \'Haïm 101, 1), la concentration sur le sens des mots est obligatoire dans la première bénédiction (Avot). C\'est pourquoi vous trouverez ci-dessous une traduction mot à mot de celle-ci. Toutefois, les décisionnaires séfarades contemporains (notamment le Yalkout Yossef) recommandent de ne pas recommencer la Amida en cas d\'inattention, par crainte de manquer à nouveau de concentration lors de la reprise.'],
                ['Volume de la voix', 'La Amida se récite à voix basse : le fidèle doit prononcer chaque mot distinctement du bout des lèvres de manière à s\'entendre lui-même, sans que son voisin puisse l\'entendre.'],
                ['Interdiction d\'interruption', 'Il est formellement interdit de parler, de faire un signe des yeux ou des mains, ou de s\'interrompre pendant la Amida, même pour répondre au Kaddich, à la Kedoucha ou à Amen (on s\'arrête simplement en silence pour écouter attentivement l\'officiant). Seul un danger vital (Pikoua\'h Néfech) justifie une interruption.'],
                ['Besoin corporel urgent', 'Si un besoin pressant survient pendant la Amida, il faut se retenir jusqu\'à la fin de la prière ; si cela est impossible, on s\'interrompt, on se rend aux toilettes, on se lave les mains et l\'on reprend la prière depuis le début (si l\'interruption a duré le temps de réciter toute la Amida) ou à l\'endroit où l\'on s\'était arrêté.']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 101 et 108 ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };
    ['arvit-amida', 'chacharit-amida', 'minha-amida', 'chabbat-ch-amida', 'chabbat-mi-amida', 'chabbat-mo-amida', 'regalim-amida', 'regalim-moussaf', 'hm-moussaf', 'rh-moussaf'].forEach(function (id) { SECTIONS[id] = AMIDA; });

    // Le Chéma (Arvit, Chaharit, Chabbat) : remplace la consigne d'intention du siddour ; affiché à sa place, avant « Chéma Israël » (js/app/siddur.js : chemaAt).
    var CHEMA = {
        summary: 'Halakha : lire le Chéma',
        blocks: [
            { h: 'Comment le lire', items: [
                ['Concentrez-vous surtout sur le premier paragraphe', 'Le Chéma est d\'abord le premier verset (« Chéma Israël… »), puis tout le premier paragraphe (« Véahavta… ») : c\'est là que l\'on met toute sa concentration.'],
                ['Accomplir le commandement d\'aimer Hachem', 'En prononçant « Véahavta et Hachem Elokékha… » (Tu aimeras l\'Éternel ton Dieu), ayez l\'intention d\'accomplir, par cette récitation même, le commandement d\'aimer Hachem : dites ces mots avec amour.'],
                ['Dans quel état d\'esprit', 'On dit le Chéma avec crainte, révérence, tremblement et frémissement. On a l\'intention d\'accomplir le commandement de la Torah de lire le Chéma (du soir ou du matin, selon l\'office), d\'accepter la divinité du Béni et de croire en l\'unité du Nom. On articule soigneusement et on veille à ne pas relier les mots les uns aux autres.'],
                ['Le sens de « Chéma Israël »', '« Écoute, Israël » : comprends, Israël ; « l\'Éternel » : Maître de tout, Il fut, Il est et Il sera ; « notre Dieu » : notre Dieu, puissant, maître de toutes les forces ; « l\'Éternel » : comme ci-dessus ; « un » : unique et seul, qui règne sur les sept firmaments et sur la terre et gouverne les quatre vents du monde. On a aussi l\'intention d\'être prêt à mourir pour la sanctification du Nom.']
            ] },
            { h: 'Ce qui est obligatoire', items: [
                ['Obligation de la Torah (de-Oraïta)', 'Selon Maran, le Choul\'han Aroukh (Ora\'h \'Haïm 60, 1 ; 63, 4), l\'obligation biblique porte strictement sur le premier verset (« Chéma Israël… »). Selon le Rambam (Hilkhot Kriat Chéma 1, 2), elle porte sur toute la première paracha (« Véahavta »).'],
                ['Obligation des Sages (de-Rabbanan)', 'Les trois paragraphes (« Chéma », « Véhaya im chamoa » et « Vayomer ») sont obligatoires de par les Sages.'],
                ['La sortie d\'Égypte', 'Le troisième paragraphe contient en outre l\'obligation, de la Torah, de mentionner la sortie d\'Égypte (Zekhirat Yetsiat Mitsraïm), le jour et la nuit (Ora\'h \'Haïm 67, 1).']
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 60, 63 et 67 ; Rambam, Hilkhot Kriat Chéma 1, 2. En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    // Le profil femme : la note placée tout au début du siddour (Modé Ani), sur les lois de la prière des femmes (js/app/siddur.js : WOMEN).
    var WOMEN = {
        summary: 'Halakha : les femmes et la prière',
        blocks: [
            { h: 'Les offices du matin', items: [
                ['Ce dont les femmes sont dispensées', 'Les femmes ne sont pas tenues de dire le Chéma. Elles peuvent donc commencer la prière de Chaharit au Chéma et à la Amida, sans les Pessoukei dezimra ni les bénédictions du Chéma. Si elles souhaitent être plus strictes, elles peuvent les dire, mais sans prononcer le Nom de D. dans les bénédictions (Baroukh chéamar, Yichtabach, Yotsér, Ahavat \'olam, Émet veyatsiv). Les femmes d\'origine achkénaze ont cependant l\'habitude de réciter ces bénédictions en mentionnant le Nom, et elles ont certaines justifications à cela.'],
                ['La Amida, une obligation', 'Les femmes sont tenues de réciter la Amida au moins une fois par jour. Il est souhaitable qu\'elles fassent la prière du matin avec les bénédictions du matin, les Birkot hatora, le Chéma et la Amida. Mais si, prises par leurs occupations, le milieu du jour (\'Hatsot) arrive avant qu\'elles aient pu se libérer, elles peuvent dire la Amida de Min\'ha ou celle de \'Arvit et acquièrent un mérite particulier. Les femmes achkénazes ont l\'habitude de faire ces trois prières chaque jour.']
            ] },
            { h: 'Après la Amida et les autres offices', items: [
                ['Vidouï, Achré et fin de la prière', 'Les femmes ne sont pas tenues de dire le Vidouï, ni Achré, ni les autres prières que l\'on dit après la Amida. Mais lorsque c\'est possible, il est bon qu\'elles disent aussi le Vidouï par piété, ainsi que toute la fin de la prière. Elles ne disent toutefois pas Vaya\'avor si elles prient seules chez elles (ou le chantent avec ses voyelles, si elles les connaissent). Il convient qu\'elles disent Alénou léchabéa\'h à la fin de la prière.'],
                ['Min\'ha et \'Arvit', 'Selon la halakha, une femme qui a fait la prière de Cha\'harit est dispensée de celle de Min\'ha, mais il est bon, par piété, qu\'elle la fasse ; de même pour \'Arvit. Elle n\'a pas besoin de dire Lamnatséa\'h et les textes du même ordre : il lui suffit de réciter la Amida. Les femmes sont aussi tenues de prier le Chabbat et à Yom Tov.'],
                ['\'Arvit', 'À \'Arvit, les femmes n\'ont pas besoin de dire les bénédictions du Chéma (Émet véémouna, Hachkivénou) ; la Amida leur suffit. Si, par piété, une femme désire dire aussi ces bénédictions, elle ne mentionne pas le Nom de D. dans « Hama\'ariv \'aravim », « Ohev et amo Israël », « Gaal Israël » et « Chomer et \'amo Israël ».']
            ] },
            { h: 'Roch \'Hodech, fêtes et Moussaf', items: [
                ['Hallel', 'À Roch \'Hodech et les jours de fête, les femmes sont dispensées de réciter le Hallel (sauf la première nuit de Pessa\'h, où elles le disent avec bénédiction). Si elles le désirent, elles peuvent le réciter à Roch \'Hodech et à Yom Tov, mais sans dire la bénédiction (d\'après le rite séfarade).'],
                ['Amida de Moussaf', 'Les femmes sont dispensées de la Amida de Moussaf à Roch \'Hodech, le Chabbat et Yom Tov : cette Amida n\'est pas une prière de supplication, elle est destinée à remplacer le sacrifice (qorban) de Moussaf. Il s\'agit d\'une mitsva liée à un temps précis dont les femmes sont dispensées. Il n\'y a pas lieu d\'empêcher celles qui récitent de le faire. Certains décisionnaires pensent d\'ailleurs qu\'elles sont tenues de réciter la Amida de Moussaf à Roch hachana et à Yom Kippour, parce qu\'on y implore la miséricorde divine ; de même, à Yom Kippour, elles sont tenues de dire la Amida de Neïla, où l\'on récite de nombreux textes de supplications.']
            ] }
        ],
        source: 'En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };

    // « Chéma Kolénou » (Choméa Téfila) : la prière personnelle. Pour le rite séfarade, l'endroit est marqué d'un astérisque dans le texte (js/app/siddur.js : sdAddPersoStar),
    // après « Ki El choméa téfilot vétaḥanounim Ata » et avant « Oumilfanékha malkénou » (emplacement donné par plusieurs siddourim séfarades).
    // PERSO_INTRO : l'introduction des autres rites (avant la conclusion « Ki Ata choméa »). PERSO_PARNASSA : bloc séfarade de Chaharit, Min'ha et 'Arvit.
    // À RELIRE PAR UN RAV : le texte de PERSO_PARNASSA a été recopié d'une photo de siddour, voyelles comprises (marqueur pour le développeur : jamais affiché dans l'application).
    var PERSO_INTRO = 'Cette bénédiction est le moment privilégié pour ajouter votre prière personnelle : une demande pour vous ou pour vos proches (santé, subsistance, mariage, réussite, retour vers Hachem…). On la dit à voix basse, avant la phrase « Car Tu entends la prière de toute bouche » qui conclut la bénédiction, en hébreu ou dans la langue que vous maîtrisez.';
    var PERSO = {
        summary: '* Halakha : ajouter sa prière personnelle',
        intro: 'Cette bénédiction est le moment privilégié pour ajouter votre prière personnelle : une demande pour vous ou pour vos proches (santé, subsistance, mariage, réussite, retour vers Hachem…). Dans les siddourim séfarades, l\'endroit est marqué d\'un astérisque (*) dans le texte : après « Ki El choméa téfilot vétaḥanounim Ata » et avant « Oumilfanékha malkénou, rékam al tachivénou ». On la dit à voix basse, en hébreu ou dans la langue que vous maîtrisez.',
        blocks: [
            { h: 'Ce que dit la halakha séfarade', items: [
                'Selon la halakha séfarade établie par Maran Rabbi Yossef Karo (Choul\'han Aroukh, Ora\'h \'Haïm 119, 1) et les décisionnaires ultérieurs (Kaf Ha\'Haïm, Rav Ovadia Yossef dans Yalkout Yossef), la bénédiction « Chéma Kolénou » (Choméa Téfila, « l\'écoute de la prière ») est l\'endroit par excellence de la Amida pour adresser à Hachem toute demande personnelle, quel qu\'en soit le domaine (santé, subsistance, mariage, réussite, téchouva, etc.). Par piété (midat \'hassidout), il est même recommandé de réserver toutes ses requêtes personnelles pour cette bénédiction plutôt que de les insérer dans les précédentes.'
            ] },
            { h: 'À quel moment exact', items: [
                'On dit le texte jusqu\'à « Ki El choméa téfilot vétaḥanounim Ata », là où se trouve l\'astérisque, puis on formule sa prière personnelle. On poursuit ensuite : « Oumilfanékha malkénou, rékam al tachivénou. \'Honénou va\'anénou ouchéma téfilaténou », puis « Ki Ata choméa téfilat kol pé… Baroukh Ata… choméa téfila ».',
                ['Jour de jeûne public', 'On dit « \'Anénou » à sa place habituelle, après « ouchéma téfilaténou » et avant « Ki Ata choméa téfilat kol pé » ; la prière personnelle, elle, garde sa place à l\'astérisque.']
            ] },
            { h: 'Sous quelles conditions', items: [
                ['La langue (Choul\'han Aroukh 101, 4 ; Yalkout Yossef, siman 119)', 'A priori (lekhat\'hila), lorsqu\'on prie seul, on formule ses demandes personnelles en hébreu. Mais si l\'on ne maîtrise pas assez l\'hébreu pour dire avec précision ce que l\'on souhaite, il est permis de les formuler dans la langue que l\'on maîtrise, par exemple en français.'],
                ['Au singulier ou au pluriel (Choul\'han Aroukh 119, 1)', 'On peut prier dans « Chéma Kolénou » au singulier (pour soi-même, ou pour un proche en précisant son prénom et celui de sa mère) comme au pluriel (pour tout le peuple d\'Israël).'],
                ['Voix et durée', 'La demande se dit à voix basse, comme le reste de la Amida (on doit seulement s\'entendre soi-même), et reste assez brève pour ne pas prendre de retard sur l\'assemblée quand on prie avec le minyan.'],
                ['Quels jours', 'On peut ajouter des demandes personnelles tous les jours de semaine, y compris pendant \'Hanouka, \'Hol HaMoèd ou Pourim. C\'est interdit le Chabbat et les jours de Yom Tov, où « Chéma Kolénou » n\'est d\'ailleurs pas récitée.']
            ] },
            { h: 'Pour prier plus longuement en français', items: [
                'Si l\'on a dépassé l\'astérisque, ou si l\'on veut s\'épancher plus longuement en français sans aucune restriction, Maran (Ora\'h \'Haïm 122, 2) et le Rav Ovadia Yossef recommandent d\'ajouter ses prières personnelles à la toute fin de la Amida, dans le passage « Élohaï nétsor », juste avant le second verset « Yihyou lératson… » (avant de reculer de trois pas). À cet endroit, la prière personnelle dans sa propre langue est permise a priori selon tous les avis.'
            ] }
        ],
        source: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 101, 119 et 122 ; Kaf Ha\'Haïm ; Yalkout Yossef (Rav Ovadia Yossef). En cas de doute, demandez à votre rav : les usages varient selon les communautés.'
    };
    // Cha'harit, Min'ha et 'Arvit (séfarade) : dans plusieurs siddourim, on confesse ses fautes et on intercale ici une prière pour la subsistance.
    var PERSO_PARNASSA = {
        h: 'Une prière pour la subsistance',
        intro: 'Dans plusieurs siddourim séfarades, on lit ici : « Il convient, ici, de confesser ses fautes et d\'intercaler une prière pour la prospérité matérielle ». Les jours sans supplications, on commence à « Vihi ratson ».',
        he: [
            'רִבּוֹנוֹ שֶׁל עוֹלָם, חָטָאתִי עָוִיתִי וּפָשַׁעְתִּי לְפָנֶיךָ, יְהִי רָצוֹן מִלְּפָנֶיךָ שֶׁתִּמְחֹל וְתִסְלַח וּתְכַפֵּר לִי עַל כָּל מַה שֶּׁחָטָאתִי וְשֶׁעָוִיתִי וְשֶׁפָּשַׁעְתִּי לְפָנֶיךָ מִיּוֹם שֶׁנִּבְרֵאתִי עַד הַיּוֹם הַזֶּה.',
            'וִיהִי רָצוֹן מִלְּפָנֶיךָ ה\' אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁתַּזְמִין פַּרְנָסָתֵנוּ וּמְזוֹנוֹתֵינוּ, לִי וּלְכָל אַנְשֵׁי בֵיתִי, הַיּוֹם וּבְכָל יוֹם וָיוֹם, בְּרֶוַח וְלֹא בְצִמְצוּם, בְּכָבוֹד וְלֹא בְּבִזּוּי, בְּנַחַת וְלֹא בְצַעַר, וְלֹא אֶצְטָרֵךְ לְמַתְּנוֹת בָּשָׂר וָדָם וְלֹא לִידֵי הַלְוָאָתָם, אֶלָּא מִיָּדְךָ הָרְחָבָה, הַפְּתוּחָה וְהַמְּלֵאָה, בִּזְכוּת שִׁמְךָ הַגָּדוֹל (דִּיקְרְנוֹסָא גִּימַטְרִיָּא חַתְ"ךְ) הַמְמֻנֶּה עַל הַפַּרְנָסָה.'
        ],
        items: [
            ['Traduction', 'Maître du monde, j\'ai fauté, j\'ai commis des torts et des transgressions devant Toi ; qu\'il soit de Ta volonté de me pardonner, de m\'absoudre et de m\'accorder l\'expiation pour tout ce que j\'ai fauté, tout tort et toute transgression commis devant Toi depuis le jour où j\'ai été créé jusqu\'à ce jour. Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, de nous préparer notre subsistance et nos moyens de vivre, à moi et à tous les membres de ma maison, aujourd\'hui et chaque jour : dans l\'aisance et non dans la gêne, dans l\'honneur et non dans le mépris, dans la quiétude et non dans la peine ; que je n\'aie pas besoin des dons de chair et de sang, ni de leurs prêts, mais que tout vienne de Ta main large, ouverte et pleine, par le mérite de Ton grand Nom, qui est préposé à la subsistance.']
        ]
    };

    // Les notes des trois rites (Omer, lune, Havdala, Gomel, Birkat haMazon, bougies, puis Méeïn chalosh, bénédictions de la Torah, deuil, Amida manquée). Un texte qui change selon le rite est une table { sefarade, ashkenaze, habad } ;
    // un rite absent de la table n'a pas la ligne. forSection(id, rite) rend la note du rite, prête à afficher.
    // À RELIRE PAR UN RAV : rédigées pour l'application d'après le Choul'han Aroukh, le Rema et la Michna Beroura (lus sur Sefaria) et des résumés des avis du Rav Ovadia Yossef
    // (Hidabroot, Kikar haChabbat) ; les ouvrages du Rav Ovadia n'ont pas été lus directement, et l'usage 'Habad est à confirmer (marqueur pour le développeur : jamais affiché).
    var RITE_NOTES = {};
    var BIRKAT_HAMAZON = {
        summary: 'Halakha : quand dire Birkat haMazon',
        blocks: [
            { h: 'Quand elle est obligatoire', items: [
                ['La quantité', 'Dès un kazaït de pain, une trentaine de grammes (184, 6).'],
                ['Jusqu\'à quand', 'Tant qu\'on n\'a pas de nouveau faim. Après un petit repas qui n\'a pas rassasié, on compte 72 minutes au plus (184, 5 ; Michna Beroura).'],
                ['Où', 'À l\'endroit où l\'on a mangé, et assis. Si l\'on est parti en oubliant, il est préférable de revenir ; si l\'on a encore du pain, on peut en manger un peu là où l\'on est et y bénir (184, 1-2).']
            ] },
            { h: 'Doutes et oublis', items: [
                ['On ne sait plus si on l\'a dite', 'Si l\'on a mangé à sa faim, on la redit, car elle est une obligation de la Torah (184, 4).'],
                ['« Retsé » oublié le Chabbat', { sefarade: 'Tant qu\'on n\'a pas commencé « Hatov véhamétiv », on dit la formule indiquée dans le texte. Si on l\'a déjà commencée, on reprend Birkat haMazon au début aux deux premiers repas ; au troisième repas, on ne reprend pas (188, 6-8).' }],
                ['« Yaalé véyavo » oublié à Roch \'Hodech ou à \'Hol haMoed', { sefarade: 'Si l\'on a déjà commencé « Hatov véhamétiv », on ne reprend pas (188, 7).' }]
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 183, 184 et 188 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 183 et 184 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 183 et 184 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['omer'] = {
        summary: 'Halakha : compter l\'Omer, et si l\'on oublie',
        blocks: [
            { h: 'Si l\'on a oublié', items: [
                ['Un soir, mais on s\'en souvient dans la journée', 'On compte de jour, sans bénédiction. Le soir même, on reprend avec la bénédiction (489, 7).'],
                ['Toute une journée, du soir jusqu\'au coucher du soleil', 'On continue de compter chaque soir jusqu\'à la fin, mais sans bénédiction (489, 8). On peut écouter la bénédiction d\'une personne qui compte, en ayant l\'intention de s\'acquitter.'],
                ['On ne sait plus si l\'on a compté un jour', 'Un simple doute ne fait pas perdre la bénédiction : on continue avec elle les soirs suivants (489, 8).']
            ] },
            { h: 'Comment compter', items: [
                ['Quand', 'À la sortie des étoiles, et toute la nuit si l\'on a tardé (489, 1-2).'],
                ['De quelle façon', 'Debout, la bénédiction d\'abord, puis les jours et les semaines. Il faut savoir quel jour on va compter avant de commencer la bénédiction.'],
                ['Le piège à éviter', 'Si l\'on vous demande le compte du soir avant que vous ayez compté, répondez « hier, c\'était tant ». Dire « aujourd\'hui, c\'est tant » compte déjà, et l\'on ne pourrait plus bénir (489, 4).'],
                ['Les femmes', { sefarade: 'Elles n\'y sont pas tenues. Celles qui le veulent comptent sans bénédiction (Rav Ovadia Yossef).', ashkenaze: 'Elles n\'y sont pas tenues. Beaucoup comptent ; pour la bénédiction, chacune suit l\'usage de sa famille.', habad: 'Elles n\'y sont pas tenues. Beaucoup comptent ; pour la bénédiction, chacune suit l\'usage de sa famille.' }]
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 489 ; Rav Ovadia Yossef. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 489 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Source : Choul\'han Aroukh, Ora\'h \'Haïm 489. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['birkat-halevana'] = {
        summary: 'Halakha : quand et comment bénir la lune',
        blocks: [
            { h: 'Le bon moment', items: [
                ['À partir de quand', { sefarade: 'Sept jours complets après le molad (la nouvelle lune). Là où l\'hiver est très nuageux, si l\'on craint de manquer la bénédiction, on peut la dire dès trois jours.', ashkenaze: 'Trois jours complets après le molad (la nouvelle lune) ; certains attendent sept jours (Michna Beroura 426, 20).', habad: 'Sept jours complets après le molad (la nouvelle lune).' }],
                ['Jusqu\'à quand', { sefarade: 'Jusqu\'à la fin de la nuit du 15 du mois. Passé ce moment, on ne dit plus la bénédiction.', ashkenaze: 'Jusqu\'à la moitié du mois lunaire, environ quatorze jours et dix-huit heures après le molad (Rema 426, 3). Passé ce moment, on ne dit plus la bénédiction.', habad: 'Jusqu\'au milieu du mois lunaire. Passé ce moment, on ne dit plus la bénédiction.' }],
                ['Le meilleur soir', 'La sortie de Chabbat, en beaux habits, si l\'on ne risque pas de manquer la date. On évite le soir de Chabbat et de fête, sauf si c\'est la dernière occasion.'],
                ['En Av et en Tichri', 'En Av, on attend la sortie du 9 Av. En Tichri, beaucoup attendent la sortie de Kippour ; d\'autres la disent avant.']
            ] },
            { h: 'Les conditions', items: [
                ['Voir la lune', 'De nuit, quand elle éclaire vraiment. Un nuage fin ne gêne pas ; un nuage épais empêche de bénir. Si elle se couvre après le début de la bénédiction, on termine.'],
                ['Où', 'Dehors, à ciel ouvert. Si l\'on ne peut pas sortir, on bénit d\'une fenêtre d\'où l\'on voit la lune.'],
                ['Avec qui', 'De préférence à plusieurs, mais on peut la dire seul : il ne faut pas laisser passer la date faute de minyan.'],
                ['Les femmes', { sefarade: 'L\'usage est qu\'elles ne la disent pas. Il est bon qu\'elles l\'écoutent de quelqu\'un qui bénit (Kaf Ha\'Haïm).', ashkenaze: 'L\'usage est qu\'elles ne la disent pas.', habad: 'L\'usage est qu\'elles ne la disent pas.' }]
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 426 ; Rav Ovadia Yossef ; Kaf Ha\'Haïm. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 426 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 426 ; usage \'Habad. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['chabbat-havdala'] = {
        summary: 'Halakha : la Havdala, et si on l\'a oubliée',
        blocks: [
            { h: 'Avant la Havdala', items: [
                ['Ne pas manger ni boire', 'Dès la nuit, on ne mange ni ne boit rien avant la Havdala, sauf de l\'eau. Si l\'on était déjà en plein repas avant la nuit, on peut le finir (299, 1).'],
                ['Si l\'on a mangé par erreur', 'On fait quand même la Havdala le soir même (299, 5).'],
                ['Reprendre les travaux', 'Avant tout travail interdit le Chabbat, il faut avoir dit Ata \'honantanou dans la Amida d\'Arvit, ou simplement « Baroukh hamavdil bein kodech lé\'hol » (299, 10).'],
                ['L\'heure de Rabénou Tam', { sefarade: 'Il est bon d\'attendre l\'heure de Rabénou Tam pour les travaux interdits par la Torah : 72 minutes en heures variables après le coucher du soleil. L\'écran Zmanim donne l\'heure.' }]
            ] },
            { h: 'Selon le soir', items: [
                ['Sortie de Chabbat', 'La Havdala complète : vin, aromates, flamme et séparation. De même quand on passe à \'Hol haMoed.'],
                ['Sortie de fête', 'Vin et séparation seulement, sans aromates ni flamme, vers la semaine comme vers \'Hol haMoed (491, 1).'],
                ['Sortie de Kippour', 'Vin, flamme et séparation, sans aromates, même si Kippour tombe un Chabbat (624, 3). La flamme doit avoir été allumée avant Kippour (ou, pendant Kippour, de façon permise, comme pour un malade), ou à partir d\'une telle flamme (624, 4-5).'],
                ['Fête après Chabbat', 'La séparation se dit dans le Kiddouch de la fête, avec la flamme et sans aromates : vin, Kiddouch, flamme, Havdala, Chéhé\'héyanou (473, 1).'],
                ['Quand il n\'y en a pas', 'De la fête au Chabbat, du premier au second jour de fête, et de \'Hol haMoed à la semaine.'],
                ['Autour du 9 Av', 'S\'il commence à la sortie de Chabbat, on dit seulement la bénédiction de la flamme ; le lendemain soir, après le jeûne, le vin et la séparation (556, 1).']
            ] },
            { h: 'Si l\'on a oublié le samedi soir', items: [
                ['Jusqu\'à quand', { sefarade: 'Le Choul\'han Aroukh permet jusqu\'à la fin du mardi et cite un avis qui s\'arrête au dimanche (299, 6). Le Rav Ovadia Yossef retient le plus strict : jusqu\'au dimanche avant le coucher du soleil, et seulement si l\'on n\'a encore rien mangé (\'Hazon Ovadia, Chabbat). Il faut donc la faire dès qu\'on s\'en souvient, avant de manger.', ashkenaze: 'Jusqu\'au mardi avant le coucher du soleil, même si l\'on a déjà mangé (Rema 299, 6). Mais on la fait dès qu\'on s\'en souvient, avant de manger.', habad: 'Jusqu\'au mardi avant le coucher du soleil (299, 6). Mais on la fait dès qu\'on s\'en souvient, avant de manger.' }],
                ['Ce que l\'on dit', 'Seulement la bénédiction du vin et celle de la séparation (Hamavdil). Les aromates et la flamme ne se disent que le samedi soir.']
            ] },
            { h: 'La boisson et les personnes', items: [
                ['Sur quoi', 'Du vin, dans une coupe pleine. À défaut, une boisson appréciée dans le pays (la bière, par exemple), mais ni eau ni pain (296, 2).'],
                ['Ce qui ne convient pas', { sefarade: 'Une boisson qui n\'enivre pas : bière noire sucrée, lait, café, thé ou jus de fruits.' }],
                ['Les femmes', { sefarade: 'Elles y sont tenues comme au Kiddouch (296, 8). Le mieux est de l\'écouter ; une femme seule la fait elle-même.', ashkenaze: 'Elles l\'écoutent d\'un homme (Rema 296, 8). Une femme qui n\'a personne pour la faire peut la dire elle-même.', habad: 'Elles l\'écoutent en général d\'un homme. Une femme qui n\'a personne pour la faire peut la dire elle-même.' }]
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 296-299 ; Rav Ovadia Yossef, \'Hazon Ovadia. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 296-299 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Source : Choul\'han Aroukh, Ora\'h \'Haïm 296-299. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['chabbat-ch-gomel'] = {
        summary: 'Halakha : qui dit Birkat haGomel, et quand',
        blocks: [
            { h: 'Qui doit la dire', items: [
                ['Les quatre cas', 'Celui qui a traversé la mer, celui qui a traversé un désert, celui qui a guéri d\'une maladie et celui qui sort de prison (219, 1). S\'y ajoute celui qui a été sauvé d\'un danger de mort (219, 9).'],
                ['Après une maladie', { sefarade: 'Le Choul\'han Aroukh la demande dès qu\'on a dû s\'aliter (219, 8). Pour une maladie sans gravité, l\'usage varie : demandez à votre rav.', ashkenaze: 'Seulement après une maladie dangereuse (Rema 219, 8).', habad: 'Seulement après une maladie dangereuse (219, 8).' }],
                ['Après un trajet', { sefarade: 'Un trajet entre deux villes d\'au moins 72 minutes (219, 7 ; Rav Ovadia Yossef). Qui voyage chaque jour la dit une fois par semaine, le Chabbat.', ashkenaze: 'On ne la dit pas pour un simple trajet d\'une ville à l\'autre (219, 7).', habad: 'On ne la dit pas pour un simple trajet d\'une ville à l\'autre (219, 7).' }],
                ['Après un vol', { sefarade: 'Beaucoup la disent. Les avis diffèrent pour un vol qui ne passe pas au-dessus de la mer.', ashkenaze: 'Beaucoup la disent, surtout après avoir traversé une mer. Les avis diffèrent : suivez votre communauté.', habad: 'Beaucoup la disent, surtout après avoir traversé une mer. Les avis diffèrent : suivez votre communauté.' }],
                ['Après un accouchement', { sefarade: 'Au moins sept jours après la naissance, devant dix hommes, pas forcément à la synagogue (Rav Ovadia Yossef).', ashkenaze: 'L\'usage varie : elle la dit devant dix hommes, ou répond « Amen » à son mari qui bénit pour elle.', habad: 'L\'usage varie : elle la dit devant dix hommes, ou répond « Amen » à son mari qui bénit pour elle.' }]
            ] },
            { h: 'Quand et devant qui', items: [
                ['Le délai', 'De préférence dans les trois jours. Si l\'on a tardé, on peut encore la dire (219, 6).'],
                ['Le minyan', 'Devant dix hommes, en général après la lecture de la Torah (219, 3). Il n\'est pas nécessaire d\'être appelé à la Torah.'],
                ['Plusieurs raisons à la fois', 'Une seule bénédiction suffit.']
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 219 ; Rav Ovadia Yossef, \'Hazon Ovadia et Yé\'havé Daat 4, 15. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 219 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Source : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 219. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['birkat-hamazon'] = BIRKAT_HAMAZON;
    RITE_NOTES['birkat-hamazon-ashkenaze'] = BIRKAT_HAMAZON;
    RITE_NOTES['birkat-hamazon-habad'] = BIRKAT_HAMAZON;
    RITE_NOTES['chabbat-bougies'] = {
        summary: 'Halakha : allumer les bougies de Chabbat',
        blocks: [
            { h: 'L\'heure', items: [
                ['La limite', 'Avant le coucher du soleil. Après, il est interdit d\'allumer, même avec quelques minutes de retard : mieux vaut ne pas avoir de bougies que profaner le Chabbat.'],
                ['L\'heure habituelle', '18 minutes avant le coucher du soleil dans la plupart des villes ; 20 en Israël, 30 à \'Haïfa, 40 à Jérusalem. L\'écran Zmanim donne l\'heure de votre ville.'],
                ['Pas trop tôt', 'Pas avant le plag haMin\'ha, et en recevant alors le Chabbat aussitôt (263, 4).']
            ] },
            { h: 'Bénir et allumer', items: [
                ['L\'ordre', { sefarade: 'On bénit d\'abord, puis on allume aussitôt, l\'allumette déjà en main (Rav Ovadia Yossef). On ne parle pas entre les deux.', ashkenaze: 'On allume d\'abord, on cache la flamme avec les mains (ou l\'on se couvre les yeux), on bénit, puis on regarde les bougies (Rema 263, 5).', habad: 'On allume d\'abord, on cache la flamme avec les mains (ou l\'on se couvre les yeux), on bénit, puis on regarde les bougies (Rema 263, 5).' }],
                ['Le début du Chabbat', { sefarade: 'Selon le Choul\'han Aroukh tel que le lit le Rav Ovadia Yossef, allumer ne fait pas à soi seul entrer le Chabbat. L\'usage de beaucoup est pourtant de cesser tout travail aussitôt ; sinon, il est bon de préciser avant, en pensée, qu\'on ne reçoit pas encore le Chabbat (263, 10).', ashkenaze: 'En allumant, la femme reçoit le Chabbat et cesse tout travail. En cas de besoin, elle précise avant, même en pensée, qu\'elle ne le reçoit pas encore (Rema 263, 10).', habad: 'En allumant, la femme reçoit le Chabbat et cesse tout travail. En cas de besoin, elle précise avant, même en pensée, qu\'elle ne le reçoit pas encore (Rema 263, 10).' }]
            ] },
            { h: 'Qui, où, combien', items: [
                ['Qui', 'Hommes et femmes y sont tenus. La maîtresse de maison a la priorité et acquitte tout le foyer ; un homme seul allume et bénit lui-même (263, 2-6).'],
                ['Combien', 'L\'usage est d\'au moins deux bougies ; une seule suffit si l\'on n\'a pas plus (263, 1).'],
                ['Où', 'Là où l\'on mange. Elles doivent brûler jusqu\'à la nuit et servir au repas (263, 9).'],
                ['Chez des hôtes', { sefarade: 'Si la maîtresse de maison allume et que l\'on n\'a pas de chambre à soi, on n\'ajoute pas de bénédiction : elle acquitte tout le monde (263, 7-8).', ashkenaze: 'Chacune peut allumer et bénir, même sur la même table (Rema 263, 8).', habad: 'Chacune peut allumer et bénir, même sur la même table (Rema 263, 8).' }]
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 261 et 263 ; Rav Ovadia Yossef. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 261 et 263 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 261 et 263. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    // Méeïn chalosh, bénédictions de la Torah, deuil et Amida manquée. `rites` : la note ne vaut que pour ces rites (la page existe aussi dans un autre, sous une autre note).
    // À RELIRE PAR UN RAV : mêmes sources que ci-dessus ; à confirmer surtout : les mesures, le kaddich séfarade (semaine d'arrêt), la nuit blanche et le deuil chez 'Habad (jamais affiché).
    var MIHYA = {
        summary: 'Halakha : quand dire cette bénédiction',
        blocks: [
            { h: 'Quand la dire', items: [
                ['Après quoi', 'Après un plat ou un gâteau à base de blé, d\'orge, d\'épeautre, de seigle ou d\'avoine ; après le vin et le jus de raisin ; après le raisin, la figue, la grenade, l\'olive et la datte (208, 1-2).'],
                ['La quantité à manger', { sefarade: 'Un kazaït (environ 30 g), mangé en 7 minutes et demie environ. En dessous, aucune bénédiction finale (210, 1).', ashkenaze: 'Un kazaït (une trentaine de grammes), mangé en peu de temps. En dessous, aucune bénédiction finale (210, 1).', habad: 'Un kazaït (une trentaine de grammes), mangé en six minutes environ. En dessous, aucune bénédiction finale (210, 1).' }],
                ['La quantité à boire', { sefarade: 'Une revi\'it de vin (environ 86 ml), bue d\'un trait ou presque. Mieux vaut boire nettement moins ou au moins cette mesure, pour éviter le doute (210, 1).', ashkenaze: 'Une revi\'it de vin (au moins 86 ml), bue d\'un trait ou presque. Mieux vaut boire nettement moins ou au moins cette mesure, pour éviter le doute (210, 1).', habad: 'Une revi\'it de vin (environ 86 ml), bue d\'un trait ou presque. Mieux vaut boire nettement moins ou au moins cette mesure, pour éviter le doute (210, 1).' }],
                ['Un gâteau en guise de repas', 'Si l\'on en mange autant qu\'à un vrai repas, on le traite comme du pain : Hamotsi avant, Birkat haMazon après (168, 6).']
            ] },
            { h: 'Quand dire plutôt « Boré néfachot »', items: [
                ['Après tout le reste', 'Les autres fruits, les légumes, la viande, le poisson, les œufs, le lait, les boissons autres que le vin (207, 1).'],
                ['Le riz', 'Mézonot avant, mais « Boré néfachot » après (208, 7).'],
                ['Les grains entiers', 'Du blé cuit dont les grains sont restés entiers : « Boré néfachot » (208, 4).']
            ] },
            { h: 'Quand on a mangé plusieurs choses', items: [
                ['Gâteau, vin et fruits des sept espèces', 'Une seule bénédiction, dans cet ordre : la nourriture, la vigne, l\'arbre (208, 12).'],
                ['Raisin et pommes', 'La bénédiction dite pour le raisin couvre aussi les pommes, fruits de l\'arbre elles aussi (208, 13).'],
                ['Vin et autres boissons', 'La bénédiction du vin couvre aussi l\'eau et les autres boissons (208, 16).'],
                ['Gâteau et viande, ou vin et pommes', 'Deux bénédictions : celle-ci, puis « Boré néfachot » (208, 13).']
            ] },
            { h: 'Oublis', items: [
                ['On ne sait plus si on l\'a dite', 'On ne la redit pas (209, 3).'],
                ['La mention du jour', 'On ajoute le Chabbat, la fête ou Roch \'Hodech, mais pas \'Hanouka ni Pourim (208, 12). Si on l\'a oubliée, on ne recommence pas (Michna Beroura).']
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 168, 207, 208, 209 et 210 ; Michna Beroura. Les mesures en grammes varient selon les avis. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 168, 207, 208, 209 et 210 ; Michna Beroura. Les mesures en grammes varient selon les avis. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 168, 207, 208, 209 et 210 ; guide du Beth Loubavitch pour les mesures. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['al-hamihya'] = MIHYA;
    RITE_NOTES['al-hamihya-ashkenaze'] = MIHYA;
    var TORAH = {
        summary: 'Halakha : les bénédictions de la Torah',
        blocks: [
            { h: 'Avant d\'étudier', items: [
                ['La règle', 'On ne lit, ne dit et n\'enseigne rien de la Torah avant ces bénédictions, que ce soit la Bible, la Michna, le Talmud ou le Midrach (47, 1-2).'],
                ['Penser sans parler', { sefarade: 'Réfléchir à des paroles de Torah, sans les prononcer, est permis (47, 4).', ashkenaze: 'Réfléchir sans prononcer est permis (47, 4) ; le Gaon de Vilna le déconseille.', habad: 'Réfléchir à des paroles de Torah, sans les prononcer, est permis (47, 4).' }],
                ['Les versets des prières', { sefarade: 'Mieux vaut ne pas dire de versets avant, même comme une prière (46, 9).', ashkenaze: 'L\'usage permet d\'en dire avant, comme prière ou supplication, par exemple aux Séli\'hot (Rema 46, 9).', habad: 'L\'usage permet d\'en dire avant, comme prière ou supplication, par exemple aux Séli\'hot (Rema 46, 9).' }],
                ['Juste après', 'On enchaîne avec les versets de la bénédiction des Cohanim, pour étudier aussitôt (47, 9).'],
                ['Les femmes', 'Elles les disent aussi (47, 14).']
            ] },
            { h: 'Une fois par jour', items: [
                ['Après une interruption', 'Le travail, le bain ou les toilettes n\'obligent pas à les redire (47, 10).'],
                ['Après une sieste', { sefarade: 'L\'usage est de ne pas les redire (47, 11).', ashkenaze: 'L\'usage est de ne pas les redire (47, 11) ; qui les redit après un vrai sommeil au lit a sur qui s\'appuyer (Michna Beroura).', habad: 'L\'usage est de ne pas les redire (47, 11).' }],
                ['Levé avant l\'aube', 'On les dit dès le lever si l\'on veut étudier, et on ne les répète pas à la synagogue (47, 13).']
            ] },
            { h: 'Une nuit blanche', items: [
                ['Pendant la nuit', 'Tant qu\'on n\'a pas dormi, celles de la veille suffisent (47, 12). Si l\'on s\'est endormi au lit, même peu de temps, on les redit avant d\'étudier.'],
                ['Au matin', { sefarade: 'Dès l\'aube, chacun les dit lui-même (Rav Ovadia Yossef).', ashkenaze: 'On les écoute de quelqu\'un qui a dormi, en pensant à s\'acquitter, et on répond « Amen ». Si l\'on avait vraiment dormi la veille dans la journée, on les dit soi-même (Michna Beroura).', habad: 'Dès l\'aube, on les écoute de quelqu\'un d\'autre si c\'est possible ; sinon, on les dit soi-même (Choul\'han Aroukh HaRav 47, 7).' }]
            ] },
            { h: 'Oubli', items: [
                ['On s\'en aperçoit après la prière', 'La bénédiction qui précède le Chéma en tient lieu, si l\'on étudie un peu aussitôt après la prière (47, 7).']
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 46 et 47 ; Rav Ovadia Yossef. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 46 et 47 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 46 et 47 ; Choul\'han Aroukh HaRav. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    RITE_NOTES['birkhot-hatorah'] = TORAH;
    RITE_NOTES['reveil-debut'] = TORAH;
    RITE_NOTES['birkhot-hachahar'] = Object.assign({ rites: ['habad'] }, TORAH);      // la page séfarade du même nom n'a pas ces bénédictions
    RITE_NOTES['deuil'] = {
        summary: 'Halakha : le deuil',
        blocks: [
            { h: 'Avant l\'enterrement', items: [
                ['Pour qui l\'on prend le deuil', 'Le père et la mère, le fils et la fille, le frère et la sœur, le mari et la femme (374, 4).'],
                ['Jusqu\'à l\'enterrement', 'On se consacre au défunt. On est dispensé des prières et des bénédictions, et on ne prend ni viande ni vin. Le Chabbat, on prie et on mange comme d\'habitude (341, 1).'],
                ['Déchirer son vêtement', 'Debout, devant, au col, sur une longueur d\'environ 8 cm (340, 1-3). Pour un père ou une mère, on déchire plus : jusqu\'à découvrir la place du cœur (340, 9). Une femme le fait en gardant sa pudeur (340, 11). Celui qui conduit l\'enterrement vous guide.'],
                ['Recoudre ensuite', 'Après trente jours. Pour un père ou une mère, jamais tout à fait : seulement à gros points (340, 15).']
            ] },
            { h: 'Les sept jours (chiva)', items: [
                ['Quand ils commencent et finissent', { sefarade: 'Dès l\'enterrement, qui compte comme premier jour (375, 1). Ils finissent le septième jour au matin, quand les visiteurs se retirent (395, 1).', ashkenaze: 'Dès l\'enterrement, qui compte comme premier jour (375, 1). Ils finissent le septième jour, après l\'office du matin (Rema, Yoré Déa 395, 1).', habad: 'Dès l\'enterrement, qui compte comme premier jour (375, 1). Ils finissent le septième jour, après l\'office du matin (Rema, Yoré Déa 395, 1).' }],
                ['Ce dont on s\'abstient', 'Travailler, se laver pour le plaisir, porter des chaussures de cuir, avoir des relations conjugales, étudier la Torah, saluer (380, 1). On peut lire Job, les Lamentations et les lois du deuil (384, 4).'],
                ['S\'il faut travailler', 'Après les trois premiers jours, celui qui n\'a pas de quoi vivre peut travailler discrètement chez lui (380, 2). Pour une perte importante, interrogez un rav.'],
                ['Les téfilines', { sefarade: 'On ne les met pas le premier jour (380, 1).', ashkenaze: 'On ne les met pas le premier jour (380, 1).', habad: 'L\'usage du premier jour est particulier : demandez à votre rav.' }],
                ['Le Chabbat', 'Il compte dans les sept jours, mais on ne montre pas son deuil : on remet ses chaussures et un vêtement non déchiré (400, 1).']
            ] },
            { h: 'Rendre visite', items: [
                ['Que dire', 'On laisse l\'endeuillé parler le premier. S\'il fait comprendre qu\'il veut être seul, on se retire (376, 1). Une présence silencieuse console aussi.']
            ] },
            { h: 'Les trente jours (chelochim)', items: [
                ['Ce qui reste interdit', { sefarade: 'Se couper les cheveux, se raser, aller aux fêtes et aux mariages (390, 1 ; 391, 2). Ils finissent le trentième jour au matin (395, 1).', ashkenaze: 'Se couper les cheveux, se raser, porter des vêtements neufs, aller aux fêtes et aux mariages (390, 1 ; 391, 2). Ils finissent le trentième jour au matin (395, 1).', habad: 'Se couper les cheveux, se raser, porter des vêtements neufs, aller aux fêtes et aux mariages (390, 1 ; 391, 2). Ils finissent le trentième jour au matin (395, 1).' }],
                ['Si une fête arrive', 'Elle met fin aux sept jours si le deuil a commencé avant elle ; s\'ils sont déjà finis, elle met fin aux trente jours (399, 1 et 3). Le calcul dépend de la fête : demandez à votre rav.']
            ] },
            { h: 'L\'année, pour un père ou une mère', items: [
                ['Durée', 'Douze mois, même si l\'année en a treize. On ne va pas aux repas de fête ni aux mariages (391, 2).'],
                ['Les cheveux', { sefarade: 'Après trente jours, dès que l\'entourage trouve qu\'ils sont trop longs (390, 4).', ashkenaze: 'Après trente jours, quand l\'entourage trouve qu\'ils sont trop longs ; l\'usage est d\'attendre trois mois, et certains attendent l\'année (Rema, Yoré Déa 390, 4).', habad: 'Après trente jours, quand l\'entourage trouve qu\'ils sont trop longs ; certains attendent davantage (Rema, Yoré Déa 390, 4).' }],
                ['Le Kaddich', { sefarade: 'Onze mois, puis une semaine d\'arrêt au début du douzième, puis on reprend jusqu\'à la fin de l\'année (Rav Ovadia Yossef).', ashkenaze: 'Onze mois, puis on s\'arrête.', habad: 'Onze mois, puis on s\'arrête.' }],
                ['Les autres proches', 'Pour un enfant, un frère, une sœur ou un conjoint, le deuil s\'arrête après trente jours.'],
                ['Les dates', 'L\'écran « Dates personnelles » calcule ces étapes et l\'anniversaire du décès.']
            ] },
            { h: 'La nouvelle apprise plus tard', items: [
                ['Dans les trente jours', 'On garde les sept jours et les trente jours à partir de la nouvelle (402, 1).'],
                ['Après trente jours', 'Une heure de deuil suffit. Pour un père ou une mère, on garde aussi l\'année, comptée depuis le décès (402, 1).']
            ] }
        ],
        source: { sefarade: 'Sources : Choul\'han Aroukh, Yoré Déa 340, 341, 374 à 402 ; Rav Ovadia Yossef, \'Hazon Ovadia. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Yoré Déa 340, 341, 374 à 402. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Sources : Choul\'han Aroukh et Rema, Yoré Déa 340, 341, 374 à 402. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    // La Amida manquée : un bloc de plus dans la note séfarade de la Amida ; chez les autres, qui n'ont pas cette note, une note à elle seule.
    var MISSED = {
        summary: 'Halakha : la Amida manquée',
        rites: ['ashkenaze', 'habad'],
        blocks: [
            { h: 'Une Amida manquée', items: [
                ['Oubli ou empêchement', 'À la prière suivante, on dit la Amida deux fois : la première pour la prière du moment, la seconde pour celle qu\'on a manquée. Dans l\'ordre inverse, la seconde est à refaire (108, 1).'],
                ['Laquelle compense laquelle', 'Arvit manquée : deux fois à Cha\'harit. Cha\'harit : deux fois à Min\'ha. Min\'ha : deux fois à Arvit. On ne rattrape que la prière juste avant, pas les plus anciennes (108, 4).'],
                ['Entre les deux', 'On enchaîne sans se laisser distraire. Le matin, on finit le Ta\'hanoun, on dit Achré, puis la seconde Amida (108, 2).'],
                ['On croyait avoir le temps', 'Pris par une affaire ou un travail, on a laissé passer l\'heure : c\'est un empêchement, on rattrape (108, 8).'],
                ['Manquée exprès', 'Il n\'y a pas de rattrapage (108, 7).'],
                ['Moussaf', 'Il ne se rattrape pas, une fois la journée passée (108, 6).']
            ] },
            { h: 'Autour de Chabbat et de Roch \'Hodech', items: [
                ['Min\'ha manquée le vendredi', 'Le soir, on dit deux fois la Amida de Chabbat (108, 9).'],
                ['Min\'ha manquée le Chabbat', 'À la sortie, on dit deux fois la Amida de semaine, avec « Ata \'honantanou » dans la première seulement (108, 10).'],
                ['Min\'ha manquée la veille de Roch \'Hodech', 'Le soir, on dit « Yaalé véyavo » dans les deux (Rema 108, 9).']
            ] }
        ],
        source: { ashkenaze: 'Sources : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 108 ; Michna Beroura. En cas de doute, demandez à votre rav : les usages varient selon les communautés.', habad: 'Source : Choul\'han Aroukh et Rema, Ora\'h \'Haïm 108. En cas de doute, demandez à votre rav : les usages varient selon les communautés.' }
    };
    AMIDA.blocks = AMIDA.blocks.concat(MISSED.blocks);
    ['chacharit-amida', 'minha-amida', 'arvit-amida', 'chabbat-ch-amida', 'chabbat-mi-amida', 'chabbat-mo-amida', 'regalim-amida'].forEach(function (id) { RITE_NOTES[id] = MISSED; });

    function pick(v, rite) { return v && typeof v === 'object' ? v[rite] : v; }
    function forRite(n, rite) {
        return {
            summary: n.summary,
            blocks: n.blocks.map(function (b) {
                return { h: b.h, items: b.items.map(function (it) { return [it[0], pick(it[1], rite)]; }).filter(function (it) { return it[1]; }) };
            }).filter(function (b) { return b.items.length; }),
            source: pick(n.source, rite)
        };
    }
    var has = function (o, id) { return Object.prototype.hasOwnProperty.call(o, id); };
    // La note d'un texte pour un rite (séfarade par défaut) : celles de SECTIONS sont séfarades seulement.
    function forSection(id, rite) {
        var r = rite || 'sefarade';
        var n = has(RITE_NOTES, id) ? RITE_NOTES[id] : null;
        if (n && (!n.rites || n.rites.indexOf(r) >= 0)) return forRite(n, r);
        return r === 'sefarade' && has(SECTIONS, id) ? SECTIONS[id] : null;
    }

    return { SECTIONS: SECTIONS, RITE_NOTES: RITE_NOTES, CHEMA: CHEMA, WOMEN: WOMEN, PERSO: PERSO, PERSO_INTRO: PERSO_INTRO, PERSO_PARNASSA: PERSO_PARNASSA, forSection: forSection };
}));
