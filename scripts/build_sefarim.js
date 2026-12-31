// Produit data/sefarim/ : les livres d'étude (Tanya, Michné Torah, 'Hovot Halevavot, Messilat Yecharim…) en hébreu, depuis Sefaria.
// Chaque livre n'est pris que dans la version hébraïque dont la licence est celle attendue ci-dessous (domaine public, CC0, CC-BY, CC-BY-SA ou
// CC-BY-NC, comme le Bartenura et le Talmud de l'application) : si Sefaria change la licence, le script s'arrête. Le crédit est affiché sous l'écran.
// Usage : NODE_USE_ENV_PROXY=1 node scripts/build_sefarim.js [id…]   (derrière un proxy ; sinon sans la variable ; sans id : tous les livres)
// Fichiers :
//   data/sefarim/index.json = { v, books: [{ id, fr, he, author, desc, source: { name, license, url }, groups: [{ fr, he }],
//     parts: [{ id, fr, he, group (rang dans groups, ou -1), unit (nom du niveau « chapitre » : chapitre, siman, mitsva…), chapters: [nombre de paragraphes],
//     src (les livres faits de plusieurs versions : le rang de la sienne dans `sources`) }] }] } ;
//   data/sefarim/<livre>/<partie>.json = { v, book, part, chapters: [ chapitre → [ paragraphe ] ] } (texte seul, sans balise ; « \n » pour un saut de ligne) ;
//   data/sefarim/tanya/daily.json : la leçon de Tanya du jour (cycle annuel du 19 Kislev, d'après les repères de l'édition Kehot) :
//     { v, regular: { « Kislev-19 » : [partie, chapitre, paragraphe] … }, leap: { … } } (rangs comptés depuis 0 ; année ordinaire, année embolismique).
// Le texte n'est pas retouché : on retire les balises et les espaces en trop. Idempotent : relancer réécrit les mêmes fichiers.

const fs = require('fs');
const path = require('path');
const DIR = path.resolve(__dirname, '..', 'data', 'sefarim');
const API = 'https://www.sefaria.org';

// Les noms français du niveau « chapitre », d'après les sectionNames de Sefaria.
const UNITS = { Chapter: 'chapitre', Siman: 'siman', Mitzvah: 'mitsva', Gate: 'porte', Essay: 'maamar', Paragraph: 'texte', Halakhah: 'chapitre', Torah: 'torah' };

// Les 87 parties du Michné Torah : [titre Sefaria (après « Mishneh Torah, »), français].
const MT_GROUPS = [
    ['Introduction', 'Introduction'], ['Sefer Madda', 'Livre de la Connaissance'], ['Sefer Ahavah', 'Livre de l’Amour'], ['Sefer Zemanim', 'Livre des Temps'],
    ['Sefer Nashim', 'Livre des Femmes'], ['Sefer Kedushah', 'Livre de la Sainteté'], ['Sefer Haflaah', 'Livre de la Séparation'], ['Sefer Zeraim', 'Livre des Semences'],
    ['Sefer Avodah', 'Livre du Service'], ['Sefer Korbanot', 'Livre des Sacrifices'], ['Sefer Taharah', 'Livre de la Pureté'], ['Sefer Nezikim', 'Livre des Dommages'],
    ['Sefer Kinyan', 'Livre de l’Acquisition'], ['Sefer Mishpatim', 'Livre des Jugements'], ['Sefer Shoftim', 'Livre des Juges']
];
// Les versions hébraïques admises pour le Michné Torah, par ordre de préférence (toutes les parties ne sont pas chez Torat Emet).
// Des chapitres que l'édition préférée n'a pas et que le calendrier du Rambam du jour lit : le 9ᵉ de « Hamets et matsa » (le texte de la Haggada selon l'usage d'Israël, une annexe de
// Wikisource) manque à Torat Emet. Il est repris de Wikisource (CC-BY-SA, déjà citée dans les sources du livre) ; les chapitres 1 à 8 restent ceux de Torat Emet (même découpage).
const MT_EXTRA_CHAPTERS = { 'Leavened and Unleavened Bread': { from: 'Wikisource Mishneh Torah', license: 'CC-BY-SA' } };
const MT_VERSIONS = [{ prefix: 'Torat Emet', license: 'CC-BY-NC' }, { prefix: 'Wikisource Mishneh Torah', license: 'CC-BY-SA' }];
const MT_PARTS = [
    [0, 'Transmission of the Oral Law', 'La transmission de la Loi orale'], [0, 'Positive Mitzvot', 'Les commandements positifs'],
    [0, 'Negative Mitzvot', 'Les commandements négatifs'], [0, 'Overview of Mishneh Torah Contents', 'Le contenu de l’ouvrage'],
    [1, 'Foundations of the Torah', 'Les fondements de la Torah'], [1, 'Human Dispositions', 'Les traits de caractère (Déot)'], [1, 'Torah Study', 'L’étude de la Torah'],
    [1, 'Foreign Worship and Customs of the Nations', 'L’idolâtrie et les coutumes des nations'], [1, 'Repentance', 'Le repentir (Techouva)'],
    [2, 'Reading the Shema', 'La lecture du Chema'], [2, 'Prayer and the Priestly Blessing', 'La prière et la bénédiction des Cohanim'],
    [2, 'Tefillin, Mezuzah and the Torah Scroll', 'Les téfilines, la mezouza et le séfer Torah'], [2, 'Fringes', 'Les tsitsit'], [2, 'Blessings', 'Les bénédictions'],
    [2, 'Circumcision', 'La circoncision'], [2, 'The Order of Prayer', 'L’ordre des prières'],
    [3, 'Sabbath', 'Le Chabbat'], [3, 'Eruvin', 'Les érouvin'], [3, 'Rest on the Tenth of Tishrei', 'Le repos du dix Tichri (Kippour)'], [3, 'Rest on a Holiday', 'Le repos des jours de fête'],
    [3, 'Leavened and Unleavened Bread', 'Le ’hamets et la matsa'], [3, 'Shofar, Sukkah and Lulav', 'Le chofar, la souccah et le loulav'], [3, 'Sheqel Dues', 'Les sicles'],
    [3, 'Sanctification of the New Month', 'La sanctification du mois'], [3, 'Fasts', 'Les jeûnes'], [3, 'Scroll of Esther and Hanukkah', 'La Méguila et ’Hanouka'],
    [4, 'Marriage', 'Le mariage'], [4, 'Divorce', 'Le divorce'], [4, 'Levirate Marriage and Release', 'Le lévirat et la ’halitsa'], [4, 'Virgin Maiden', 'La jeune fille'],
    [4, 'Woman Suspected of Infidelity', 'La femme soupçonnée (Sota)'],
    [5, 'Forbidden Intercourse', 'Les unions interdites'], [5, 'Forbidden Foods', 'Les aliments interdits'], [5, 'Ritual Slaughter', 'L’abattage rituel'],
    [6, 'Oaths', 'Les serments'], [6, 'Vows', 'Les vœux'], [6, 'Nazariteship', 'Le naziréat'], [6, 'Appraisals and Devoted Property', 'Les estimations et les biens voués'],
    [7, 'Diverse Species', 'Les mélanges (Kilayim)'], [7, 'Gifts to the Poor', 'Les dons aux pauvres'], [7, 'Heave Offerings', 'Les prélèvements (Téroumot)'],
    [7, 'Tithes', 'Les dîmes'], [7, 'Second Tithes and Fourth Year\'s Fruit', 'La seconde dîme et les fruits de la quatrième année'],
    [7, 'First Fruits and other Gifts to Priests Outside the Sanctuary', 'Les prémices et les autres dons aux Cohanim'], [7, 'Sabbatical Year and the Jubilee', 'La Chemita et le Jubilé'],
    [8, 'The Chosen Temple', 'Le Temple'], [8, 'Vessels of the Sanctuary and Those Who Serve Therein', 'Les ustensiles du Temple et ceux qui y servent'],
    [8, 'Admission into the Sanctuary', 'L’entrée dans le Temple'], [8, 'Things Forbidden on the Altar', 'Ce qui est interdit sur l’autel'],
    [8, 'Sacrificial Procedure', 'La pratique des sacrifices'], [8, 'Daily Offerings and Additional Offerings', 'Les sacrifices perpétuels et additionnels'],
    [8, 'Sacrifices Rendered Unfit', 'Les sacrifices invalidés'], [8, 'Service on the Day of Atonement', 'Le service de Yom Kippour'], [8, 'Trespass', 'Le détournement des choses saintes'],
    [9, 'Paschal Offering', 'Le sacrifice de Pessa’h'], [9, 'Festival Offering', 'Le sacrifice de fête (’Haguiga)'], [9, 'Firstlings', 'Les premiers-nés'],
    [9, 'Offerings for Unintentional Transgressions', 'Les fautes involontaires'], [9, 'Offerings for Those with Incomplete Atonement', 'Ceux dont l’expiation est incomplète'],
    [9, 'Substitution', 'La substitution (Témoura)'],
    [10, 'Defilement by a Corpse', 'L’impureté du mort'], [10, 'Red Heifer', 'La vache rousse'], [10, 'Defilement by Leprosy', 'L’impureté de la tsaraat'],
    [10, 'Those Who Defile Bed or Seat', 'Ceux qui rendent impurs couche et siège'], [10, 'Other Sources of Defilement', 'Les autres sources d’impureté'],
    [10, 'Defilement of Foods', 'L’impureté des aliments'], [10, 'Vessels', 'Les ustensiles'], [10, 'Immersion Pools', 'Les mikvaot'],
    [11, 'Damages to Property', 'Les dommages aux biens'], [11, 'Theft', 'Le vol'], [11, 'Robbery and Lost Property', 'Le brigandage et les objets perdus'],
    [11, 'One Who Injures a Person or Property', 'Les blessures et les dégâts'], [11, 'Murderer and the Preservation of Life', 'Le meurtre et la protection de la vie'],
    [12, 'Sales', 'La vente'], [12, 'Ownerless Property and Gifts', 'Les biens sans maître et les dons'], [12, 'Neighbors', 'Les voisins'],
    [12, 'Agents and Partners', 'Les mandataires et les associés'], [12, 'Slaves', 'Les esclaves'],
    [13, 'Hiring', 'La location et le salariat'], [13, 'Borrowing and Deposit', 'Le prêt d’objet et le dépôt'], [13, 'Creditor and Debtor', 'Le prêteur et l’emprunteur'],
    [13, 'Plaintiff and Defendant', 'Le demandeur et le défendeur'], [13, 'Inheritances', 'Les héritages'],
    [14, 'The Sanhedrin and the Penalties within Their Jurisdiction', 'Le Sanhédrin et ses peines'], [14, 'Testimony', 'Le témoignage'], [14, 'Rebels', 'Les rebelles (Mamrim)'],
    [14, 'Mourning', 'Le deuil'], [14, 'Kings and Wars', 'Les rois et les guerres']
];

// Les livres. `title` : le titre Sefaria ; `version` et `license` : la version hébraïque attendue ; `names` : le français de chaque nœud du schéma
// (clé : son titre anglais, ou sa clé quand il n'en a pas ; « default » : le corps du livre, sans titre).
// `versions` (facultatif) : une autre version pour certaines parties de premier niveau (même clé que `names`), quand aucune version de Sefaria
// n'a tout le livre ; `skip` : les parties de premier niveau laissées de côté.
// Les noms français des parties du Tan'houma (clé : le titre anglais de Sefaria).
const TANHOUMA_NAMES = Object.assign({ Bereshit: 'Béréchit', Noach: 'Noa’h', 'Lech Lecha': 'Lekh Lékha', Vayera: 'Vayéra', 'Chayei Sara': '’Hayé Sara', Toldot: 'Toldot', Vayetzei: 'Vayétsé', Vayishlach: 'Vayichla’h',
          Vayeshev: 'Vayéchev', Miketz: 'Mikets', Vayigash: 'Vayigach', Vayechi: 'Vaye’hi', Shemot: 'Chémot', Vaera: 'Vaéra', Bo: 'Bo', Beshalach: 'Bechala’h', Yitro: 'Yitro',
          Mishpatim: 'Michpatim', Terumah: 'Téroumah', Tetzaveh: 'Tétsavé', 'Ki Tisa': 'Ki Tissa', Vayakhel: 'Vayak’hel', Pekudei: 'Pékoudé', Vayikra: 'Vayikra', Tzav: 'Tsav',
          Shmini: 'Chémini', Tazria: 'Tazria', Metzora: 'Metsora', 'Achrei Mot': 'A’haré Mot', Kedoshim: 'Kédochim', Emor: 'Émor', Behar: 'Béhar', Bechukotai: 'Be’houkotaï',
          Bamidbar: 'Bamidbar', Nasso: 'Nasso', "Beha'alotcha": 'Behaalotékha', "Sh'lach": 'Chela’h', Korach: 'Kora’h', Chukat: '’Houkat', Balak: 'Balak', Pinchas: 'Pin’has',
          Matot: 'Matot', Vaetchanan: 'Vaét’hanan', Eikev: 'Ékev', Shoftim: 'Chofetim', 'Ki Teitzei': 'Ki Tétsé', 'Ki Tavo': 'Ki Tavo', Nitzavim: 'Nitsavim', Vayeilech: 'Vayélekh',
          "Ha'Azinu": 'Haazinou', "V'Zot HaBerachah": 'Vézot HaBéra’kha', Masei: 'Massé', Mattot: 'Matot', "Re'eh": 'Réé', Devarim: 'Devarim', Tavo: 'Ki Tavo' }, {
    'Appendix to Sh\'lach': 'Ajout à Chela’h', 'Appendix to Korach': 'Ajout à Kora’h', 'Appendix to Chukat': 'Ajout à ’Houkat', 'Appendix to Devarim': 'Ajout à Devarim',
    'Appendix to Vaetchanan': 'Ajout à Vaét’hanan', 'Appendix to Re\'eh': 'Ajout à Réé' });

const buildYerushalmi = require('./yerushalmiBook.js');
const { buildIttur } = require('./itturBook.js');
const buildHafets = require('./hafetsBook.js');
const BOOKS = [
    // Le Talmud de Jérusalem, hébreu et français (scripts/yerushalmiBook.js).
    { id: 'yerouchalmi', yerushalmi: true, fr: 'Talmud de Jérusalem', he: 'תלמוד ירושלמי', author: 'Les amoraïm de Terre d’Israël, IVe siècle',
      desc: 'Le Talmud Yerouchalmi : la Guémara de Terre d’Israël, sur 39 traités de la Michna, plus concise que celle de Babylone, avec la traduction française de Moïse Schwab (XIXe siècle).' },
    // Le Séfer Ha'Ittour, absent de Sefaria : le texte de Dicta (scripts/itturBook.js).
    { id: 'ittur', ittur: true, fr: 'Séfer Ha’Ittour', he: 'ספר העיטור', author: 'Rabbi Yits’hak ben Abba Mari de Marseille (le Baal HaIttour), XIIe siècle',
      desc: 'Un grand code de Provence : les actes et les contrats, le mariage et le divorce, la cacherout, la mila, les téfilines, les tsitsit et les fêtes. Hébreu et araméen, pour lecteurs avancés ; texte numérisé automatiquement, qui peut contenir des erreurs de lecture.' },
    { id: 'tanya', title: 'Tanya', version: 'Kehot Publication Society', license: 'CC-BY-NC', fr: 'Tanya', he: 'תניא',
      author: 'Rabbi Chnéour Zalman de Liadi (l’Admour Hazaken), 1796', desc: 'Le livre fondateur de la ’Hassidout ’Habad : l’âme, le service de Dieu par l’intelligence et le cœur.',
      names: { 'Part I; Likkutei Amarim': 'Likoutei Amarim', 'Part II; Shaar HaYichud VehaEmunah': 'Chaar HaY’houd vehaEmouna', 'Part III; Iggeret HaTeshuvah': 'Iguéret HaTechouva',
          'Part IV; Iggeret HaKodesh': 'Iguéret HaKodech', 'Part V; Kuntres Acharon': 'Kountress A’haron', 'Title Page': 'Page de titre', 'Approbation': 'Approbations',
          'Compiler\'s Foreword': 'Préface de l’auteur', 'Education of the Child': 'Introduction (’Hinoukh Katan)', default: 'Chapitres' } },
    // Aucune version de Sefaria n'a tout le livre : chaque partie vient de la sienne (toutes du domaine public). Les ajouts tirés des manuscrits
    // (« Additions from Manuscript », CC-BY, transcriptions de manuscrits) ne sont pas repris.
    { id: 'moharan', title: 'Likutei Moharan', version: 'Likutei Moharan - rabenubook.com', license: 'Public Domain', fr: 'Likouté Moharan', he: 'ליקוטי מוהר״ן',
      author: 'Rabbi Na’hman de Breslev, publié par Rabbi Nathan (1808, et 1811 pour la seconde partie)',
      desc: 'Les enseignements de Rabbi Na’hman, fondement de la ’Hassidout de Breslev : la joie, la foi, la prière personnelle (hitbodedout), la techouva.',
      versions: { Introduction: { version: 'Likutei Moharan -- Wikisource', license: 'Public Domain' },
          'A Pleasant Song': { version: 'Likutei Moharan - Or HaGanuz', license: 'Public Domain' }, 'Go See': { version: 'Likutei Moharan - Or HaGanuz', license: 'Public Domain' },
          'Part II': { version: 'Likutei Moharan Tinyana - rabenubook.com', license: 'Public Domain' } },
      skip: ['Additions from Manuscript'],
      names: { Introduction: 'Introduction (non vocalisée)', 'A Pleasant Song': 'Chir Naïm (poème)', 'Go See': 'Lekhou ’Hazou', default: 'Première partie', 'Part II': 'Seconde partie (Tinyana)' } },
    { id: 'rambam', title: 'Mishneh Torah', mt: true, version: 'Torat Emet 363', license: 'CC-BY-NC', fr: 'Michné Torah (Rambam)', he: 'משנה תורה',
      author: 'Rabbi Moché ben Maïmon (Maïmonide), vers 1180', desc: 'Le code de toute la loi juive, en quatorze livres.' },
    { id: 'hovot', title: 'Duties of the Heart', version: 'Sefaria Vocalized Edition', license: 'CC0', fr: '’Hovot Halevavot', he: 'חובות הלבבות',
      author: 'Rabbénou Ba’hya ibn Paqouda, vers 1080 (trad. hébraïque de Juda ibn Tibbon)', desc: 'Les devoirs des cœurs : la foi, la confiance en Dieu, l’humilité, le repentir, l’amour de Dieu.',
      names: { 'Introduction of the Author': 'Introduction de l’auteur', 'First Treatise on Unity': 'Porte 1 : l’unité de Dieu', 'Second Treatise on Examination': 'Porte 2 : la contemplation',
          'Third Treatise on Service of God': 'Porte 3 : le service de Dieu', 'Fourth Treatise on Trust': 'Porte 4 : la confiance (Bita’hon)', 'Fifth Treatise on Devotion': 'Porte 5 : la pureté de l’intention',
          'Sixth Treatise on Submission': 'Porte 6 : l’humilité', 'Seventh Treatise on Repentance': 'Porte 7 : le repentir', 'Eighth Treatise on Examining the Soul': 'Porte 8 : l’examen de conscience',
          'Ninth Treatise on Abstinence': 'Porte 9 : la tempérance', 'Tenth Treatise on Devotion to God': 'Porte 10 : l’amour de Dieu', 'Addenda': 'Ajouts',
          'Introduction': 'Introduction', default: 'Chapitres', 'Ten Sections (Poem)': 'Les dix strophes (poème)', 'Admonition': 'Remontrance', 'Prayer': 'Supplication' } },
    { id: 'messilat', title: 'Mesillat Yesharim', version: 'Sefaria Vocalized Edition', license: 'CC0', fr: 'Messilat Yecharim', he: 'מסילת ישרים',
      author: 'Rabbi Moché ’Haïm Luzzatto (Ram’hal), 1740', desc: 'Le sentier des justes : les degrés du perfectionnement, de la vigilance à la sainteté.',
      names: { Introduction: 'Introduction', default: 'Chapitres' } },
    { id: 'chaare-techouva', title: 'Sha\'arei Teshuvah', version: 'Sefaria Vocalized Edition', license: 'CC0', fr: 'Chaaré Techouva', he: 'שערי תשובה',
      author: 'Rabbénou Yona de Gérone, XIIIe siècle', desc: 'Les portes du repentir : les étapes de la techouva et la gravité des fautes.', names: {} },
    { id: 'orhot', title: 'Orchot Tzadikim', version: 'Orchot Tzadikim -- Vocalized', license: 'CC-BY-SA', fr: 'Or’hot Tsadikim', he: 'אורחות צדיקים',
      author: 'Anonyme, Allemagne, XVe siècle', desc: 'Les voies des justes : les traits de caractère, porte par porte (l’orgueil, l’humilité, la honte…).',
      names: { intro: 'Introduction', default: 'Portes', 'Simanei Sefer HaMiddot': 'Table des traits de caractère' } },
    { id: 'hinoukh', title: 'Sefer HaChinukh', version: 'Sefaria Vocalized Edition', license: 'CC0', fr: 'Séfer Ha’Hinoukh', he: 'ספר החינוך',
      author: 'Attribué à Rabbi Aharon HaLévi de Barcelone, XIIIe siècle', desc: 'Les 613 commandements dans l’ordre des parachiot : leur source, leur raison, leurs lois.',
      names: { 'Author\'s Introduction': 'Introduction de l’auteur', 'Opening Letter by the Author': 'Lettre de l’auteur', default: 'Les commandements' } },
    // Le 'Hafets 'Haïm intégral, avec les notes de l'auteur (scripts/hafetsBook.js). Le découpage du jour (data/chemirat/) reste à part.
    { id: 'hafets-haim', hafets: true, fr: '’Hafets ’Haïm', he: 'חפץ חיים', author: 'Rabbi Israël Méïr HaCohen de Radin (le ’Hafets ’Haïm), 1873',
      desc: 'Les lois de la médisance (lachon hara) et du colportage (rekhilout), le livre entier avec les notes de l’auteur, le Beér Mayim ’Haïm.' },
    { id: 'kitsour', title: 'Kitzur Shulchan Arukh', version: 'Torat Emet 357', license: 'CC-BY-NC', fr: 'Kitsour Choul’han Aroukh', he: 'קיצור שלחן ערוך',
      author: 'Rabbi Chlomo Ganzfried, 1864', desc: 'L’abrégé de la loi juive de tous les jours, en 221 simanim.', names: {} },
    { id: 'kouzari', title: 'Kuzari', version: 'Sefer haKuzari - Project Ben-Yehuda', license: 'CC-BY-SA', fr: 'Le Kouzari', he: 'הכוזרי',
      author: 'Rabbi Yehouda HaLévi, vers 1140 (trad. hébraïque de Juda ibn Tibbon)', desc: 'Le dialogue entre le roi des Khazars et un sage juif : la défense de la foi d’Israël.', names: {} },
    { id: 'nefesh', title: 'Nefesh HaChayim', version: 'Vilna, 1874', license: 'Public Domain', fr: 'Néfech Ha’Haïm', he: 'נפש החיים',
      author: 'Rabbi ’Haïm de Volozhin, 1824', desc: 'L’homme, les mondes et la Torah : la pensée du disciple du Gaon de Vilna (texte non vocalisé).',
      names: { 'An Introduction by the Author\'s Son': 'Introduction du fils de l’auteur', 'Gate I': 'Porte 1', 'Reb Itzele\'s Long Annotation': 'Longue note de Rabbi Itzele',
          'Gate II': 'Porte 2', 'Gate III': 'Porte 3', Chapters: 'Chapitres entre les portes 3 et 4', 'Gate IV': 'Porte 4' } },
    { id: 'tomer', title: 'Tomer Devorah', version: 'Torat Emet', license: 'CC-BY-NC', fr: 'Tomer Dévora', he: 'תומר דבורה',
      author: 'Rabbi Moché Cordovero (Ramak), Safed, 1588', desc: 'Imiter les attributs de Dieu : les treize attributs de miséricorde dans la conduite de l’homme.', names: {} },
    { id: 'chemona-perakim', title: 'Eight Chapters', version: 'Wikisource', license: 'Public Domain', fr: 'Chemona Perakim', he: 'שמונה פרקים',
      author: 'Rambam, introduction à Pirké Avot (trad. hébraïque de Samuel ibn Tibbon)', desc: 'Les huit chapitres : l’âme, ses maladies et la voie du juste milieu.',
      names: { Introduction: 'Introduction', default: 'Chapitres' } },
    // Le Zohar en araméen, tel que l'imprime l'édition Sulam (Jérusalem, 1945), sans voyelles ; les pages de Vilna sont celles où l'on cite le Zohar. Sefaria ne précise pas la licence de
    // cette version (« unknown ») : le texte est celui d'un ouvrage du XIIIe siècle, mais l'édition est de 1945. L'indiquer dans le crédit (sefLicense, js/app/sefarim.js) ; à vérifier avant de publier.
    { id: 'zohar', title: 'Zohar', version: 'Sulam Edition, Jerusalem 1945', license: 'unknown', fr: 'Le Zohar', he: 'ספר הזהר',
      author: 'Rabbi Chimon bar Yo’haï et son école, selon la tradition ; diffusé en Espagne par Rabbi Moché de Léon, XIIIe siècle',
      desc: 'Le « Livre de la Splendeur » : l’œuvre centrale de la Kabbale, un commentaire mystique de la Torah, en araméen, parachat après parachat.',
      names: { Introduction: 'Introduction', Bereshit: 'Béréchit', Noach: 'Noa’h', 'Lech Lecha': 'Lekh Lékha', Vayera: 'Vayéra', 'Chayei Sara': '’Hayé Sara', Toldot: 'Toldot',
          Vayetzei: 'Vayétsé', Vayishlach: 'Vayichla’h', Vayeshev: 'Vayéchev', Miketz: 'Mikets', Vayigash: 'Vayigach', Vayechi: 'Vaye’hi', Shemot: 'Chémot', Vaera: 'Vaéra', Bo: 'Bo',
          Beshalach: 'Bechala’h', Yitro: 'Yitro', Mishpatim: 'Michpatim', Terumah: 'Téroumah', 'Sifra DiTzniuta': 'Sifra Ditsniouta', Tetzaveh: 'Tétsavé', 'Ki Tisa': 'Ki Tissa',
          Vayakhel: 'Vayak’hel', Pekudei: 'Pékoudé', Vayikra: 'Vayikra', Tzav: 'Tsav', Shmini: 'Chémini', Tazria: 'Tazria', Metzora: 'Metsora', 'Achrei Mot': 'A’haré Mot',
          Kedoshim: 'Kédochim', Emor: 'Émor', Behar: 'Béhar', Bechukotai: 'Be’houkotaï', Bamidbar: 'Bamidbar', Nasso: 'Nasso', 'Idra Rabba': 'Idra Rabba', 'Beha\'alotcha': 'Behaalotékha',
          'Sh\'lach': 'Chela’h', Korach: 'Kora’h', Chukat: '’Houkat', Balak: 'Balak', Pinchas: 'Pin’has', Matot: 'Matot', Vaetchanan: 'Vaét’hanan', Eikev: 'Ékev', Shoftim: 'Chofetim',
          'Ki Teitzei': 'Ki Tétsé', Vayeilech: 'Vayélekh', 'Ha\'Azinu': 'Haazinou', 'Idra Zuta': 'Idra Zouta', Addenda: 'Ajouts (Tossafot)', 'Volume I': 'Tome 1', 'Volume II': 'Tome 2',
          'Volume III': 'Tome 3' } },
    // Le Midrach Rabba : dix livres de Sefaria (un par livre de la Torah et des cinq Méguilot) réunis en un seul, une partie par livre (les Méguilot ont une ouverture, « Pétichta », en plus de leurs chapitres).
    { id: 'rabba', version: 'Midrash Rabbah -- TE', license: 'CC-BY-NC', fr: 'Midrach Rabba', he: 'מדרש רבה',
      author: 'Anonymes, écoles de Terre d’Israël, du Ve au XIIe siècle selon les livres',
      desc: 'Le grand midrach sur la Torah et les cinq Méguilot, les versets expliqués par les récits et les enseignements des Sages. Béréchit Rabba et Vayikra Rabba sont les plus anciens, Chémot, Bamidbar et Devarim Rabba plus tardifs.',
      groups: [{ fr: 'La Torah', he: 'תורה' }, { fr: 'Les cinq Méguilot', he: 'חמש מגילות' }],
      names: { Petichta: 'Pétichta (ouverture)' },
      series: [
          { title: 'Bereshit Rabbah', fr: 'Béréchit Rabba', group: 0 }, { title: 'Shemot Rabbah', fr: 'Chémot Rabba', group: 0 }, { title: 'Vayikra Rabbah', fr: 'Vayikra Rabba', group: 0 },
          { title: 'Bamidbar Rabbah', fr: 'Bamidbar Rabba', group: 0 }, { title: 'Devarim Rabbah', fr: 'Devarim Rabba', group: 0 },
          { title: 'Shir HaShirim Rabbah', fr: 'Chir HaChirim Rabba', group: 1 }, { title: 'Ruth Rabbah', fr: 'Routh Rabba', group: 1 }, { title: 'Eikhah Rabbah', fr: 'Eikha Rabba', group: 1 },
          { title: 'Kohelet Rabbah', fr: 'Kohélet Rabba', group: 1 }, { title: 'Esther Rabbah', fr: 'Esther Rabba', group: 1 }] },
    // Le Midrach Tan'houma, édition courante (Torat Emet, domaine public) : une partie par paracha, rangées par livre de la Torah.
    { id: 'tanhouma', title: 'Midrash Tanchuma', version: 'Midrash Tanchuma -- Torat Emet', license: 'Public Domain', fr: 'Tan’houma (édition courante)', he: 'מדרש תנחומא',
      author: 'École de Rabbi Tan’houma bar Aba, Terre d’Israël, entre le Ve et le IXe siècle',
      desc: 'Le midrach sur la Torah, paracha après paracha, en sermons (simanim), la leçon de chaque portion hebdomadaire, ouverte par une question de loi ou un verset.',
      sections: [{ fr: 'Béréchit', he: 'בראשית', n: 12 }, { fr: 'Chémot', he: 'שמות', n: 11 }, { fr: 'Vayikra', he: 'ויקרא', n: 10 }, { fr: 'Bamidbar', he: 'במדבר', n: 10 }, { fr: 'Devarim', he: 'דברים', n: 11 }],
      names: TANHOUMA_NAMES },
    // Le Tan'houma de Buber (1885, domaine public) : une partie par paracha, avec les « ajouts » (Hossafa) qui suivent certaines parachiot ; rangées par livre de la Torah.
    { id: 'tanhouma-buber', title: 'Midrash Tanchuma Buber', version: 'Midrash Tanhuma haKadum veHaYashan, S. Buber, 1885', license: 'Public Domain', fr: 'Tan’houma (édition Buber)', he: 'מדרש תנחומא (בובר)',
      author: 'École de Rabbi Tan’houma bar Aba, Terre d’Israël, entre le Ve et le IXe siècle, édition critique de Salomon Buber, Vilna, 1885',
      desc: 'L’édition savante du Tan’houma, d’après d’anciens manuscrits, plus ancienne et plus courte que l’édition courante, avec ses ajouts (Hossafa) après certaines portions.',
      sections: [{ fr: 'Béréchit', he: 'בראשית', n: 12 }, { fr: 'Chémot', he: 'שמות', n: 11 }, { fr: 'Vayikra', he: 'ויקרא', n: 10 }, { fr: 'Bamidbar', he: 'במדבר', n: 13 }, { fr: 'Devarim', he: 'דברים', n: 13 }],
      names: TANHOUMA_NAMES },
    { id: 'iggeret-haramban', title: 'Iggeret HaRamban', version: 'HeWiki', license: 'CC-BY-SA', fr: 'Iguéret HaRamban', he: 'אגרת הרמב״ן',
      author: 'Rabbi Moché ben Na’hman (Nahmanide), XIIIe siècle', desc: 'La lettre du Ramban à son fils : parler avec douceur, fuir la colère, cultiver l’humilité.', names: {} }
];

async function getJson(url) {
    for (let attempt = 1; ; attempt++) {
        await new Promise(r => setTimeout(r, 400));   // Sefaria limite le nombre de requêtes
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(res.status + ' ' + url);
            return await res.json();
        } catch (e) {
            if (attempt >= 6) throw e;
            await new Promise(r => setTimeout(r, 5000 * attempt));
        }
    }
}

function enTitle(node) {
    const t = (node.titles || []).find(x => x.lang === 'en' && x.primary);
    return t ? t.text : '';
}
function heTitle(node) {
    const t = (node.titles || []).find(x => x.lang === 'he' && x.primary);
    return t ? t.text.replace(/"/g, '״').replace(/'/g, '׳') : '';
}

// Le texte d'un paragraphe : sans balise ni espace en trop ; « <br> » devient un saut de ligne.
function clean(html) {
    return String(html || '')
        .replace(/<sup[^>]*class="footnote-marker"[^>]*>[\s\S]*?<\/sup>/g, '')
        .replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/g, '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
}

// Un tableau de 1, 2 ou 3 niveaux → [ chapitre → [ paragraphe ] ] (3 niveaux : le troisième est mis bout à bout dans le paragraphe).
function toChapters(arr, depth) {
    if (!Array.isArray(arr)) arr = [];
    if (depth === 1) return [arr.map(p => (Array.isArray(p) ? p.join(' ') : p))];
    return arr.map(ch => (Array.isArray(ch) ? ch : [ch]).map(p => (Array.isArray(p) ? p.flat(Infinity).join(' ') : p)));
}

// Les feuilles (JaggedArrayNode) d'un schéma, dans l'ordre, avec leur chemin de titres anglais (clé du texte téléchargé).
// `ranks` : le rang de chaque nœud parmi ses frères (quand le texte téléchargé ne porte pas le titre attendu, on le prend à son rang).
function leaves(node, trail, groupNode, out, ranks) {
    ranks = ranks || [];
    if (node.nodes) {
        node.nodes.forEach((child, r) => leaves(child, trail.concat(child.default ? '' : enTitle(child) || child.key), trail.length === 0 && child.nodes ? child : groupNode, out, ranks.concat(r)));
        return out;
    }
    out.push({ node: node, trail: trail, ranks: ranks, group: groupNode });
    return out;
}

function pick(text, trail, ranks) {
    let cur = text;
    for (let i = 0; i < trail.length; i++) {
        if (!cur || typeof cur !== 'object' || Array.isArray(cur)) return undefined;
        cur = trail[i] in cur ? cur[trail[i]] : Object.values(cur)[ranks[i]];
    }
    return cur;
}

function nameOf(book, node) {
    const names = book.names || {};
    if (node.default) return names.default || 'Texte';
    return names[enTitle(node)] || names[node.key] || enTitle(node) || node.key;
}

// Le jour hébreu « כד » → 24.
function hebNum(s) {
    const V = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30 };
    return [...s.replace(/[^א-ת]/g, '')].reduce((n, c) => n + (V[c] || 0), 0);
}
const HE_MONTHS = { 'תשרי': 'Tishri', 'חשון': 'Heshvan', 'כסלו': 'Kislev', 'טבת': 'Tevet', 'שבט': 'Shevat', 'אדר': 'Adar', 'אדר-א\'': 'Adar', 'אדר-ב\'': 'AdarII',
    'ניסן': 'Nisan', 'אייר': 'Iyar', 'סיון': 'Sivan', 'תמוז': 'Tamuz', 'אב': 'Av', 'מנחם אב': 'Av', 'אלול': 'Elul' };

// Une version hébraïque d'un livre, avec la licence attendue (sinon le script s'arrête).
async function loadVersion(book, want) {
    const data = await getJson(API + '/download/version/' + encodeURIComponent(book.title + ' - he - ' + want.version) + '.json');
    if (data.license !== want.license) throw new Error(book.id + ' : la licence de « ' + want.version + ' » est « ' + data.license + ' », plus « ' + want.license + ' » : à vérifier avant de publier.');
    return data;
}

async function buildBook(book) {
    const index = await getJson(API + '/api/v2/raw/index/' + encodeURIComponent(book.title));
    const list = leaves(index.schema, [], null, []).filter(leaf => (book.skip || []).indexOf(leaf.trail[0]) < 0);
    // La version de chaque partie (`versions`, sinon celle du livre), téléchargée une seule fois ; les sources, dans l'ordre où elles servent.
    const loaded = {};
    const sources = [];
    const versionOf = async (leaf) => {
        const want = (book.versions && book.versions[leaf.trail[0]]) || { version: book.version, license: book.license };
        if (!loaded[want.version]) loaded[want.version] = await loadVersion(book, want);
        const data = loaded[want.version];
        const name = 'Sefaria\u00a0: ' + data.versionTitle;
        let src = sources.findIndex(x => x.name === name);
        if (src < 0) { sources.push({ name: name, license: data.license, url: data.versionSource || '' }); src = sources.length - 1; }
        return { data: data, src: src };
    };
    const texts = [];
    for (const leaf of list) texts.push(await versionOf(leaf));
    const groups = [];
    const parts = [];
    const daily = { regular: {}, leap: {} };
    const dir = path.join(DIR, book.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    list.forEach((leaf, k) => {
        let g = -1;
        if (book.sections) {
            let upto = 0;
            g = book.sections.findIndex(x => k < (upto += x.n));
            if (g < 0) throw new Error(book.id + ' : plus de parties que de sections.');
        } else if (leaf.group) {
            g = groups.findIndex(x => x.node === leaf.group);
            if (g < 0) { groups.push({ node: leaf.group, fr: nameOf(book, leaf.group), he: heTitle(leaf.group) }); g = groups.length - 1; }
        }
        const raw = pick(texts[k].data.text, leaf.trail, leaf.ranks);
        if (raw === undefined) throw new Error(book.id + ' : pas de texte pour « ' + leaf.trail.join(' › ') + ' ».');
        const chapters = toChapters(raw, leaf.node.depth).map((ch, c) => ch.map((p, i) => {
            String(p || '').replace(/data-value="\[([מפ]): ([^\]]+)\]"/g, (m, kind, date) => {
                const bits = date.trim().split(' ');
                const day = hebNum(bits[0]);
                const month = HE_MONTHS[bits.slice(1).join(' ')];
                if (!month || !day) throw new Error('Repère de Tanya illisible : ' + date);
                daily[kind === 'מ' ? 'leap' : 'regular'][month + '-' + day] = [k, c, i];
                return m;
            });
            return clean(p);
        }));
        const id = 'p' + (k + 1);
        const section = (leaf.node.sectionNames || [])[0];
        // Le corps d'un groupe (le nœud sans titre) prend le nom du groupe : « Likoutei Amarim · chapitre 4 ».
        const ownName = leaf.node.default && leaf.group ? nameOf(book, leaf.group) : nameOf(book, leaf.node);
        parts.push({ id: id, fr: list.length === 1 ? book.fr : ownName, he: list.length === 1 ? book.he : (heTitle(leaf.node) || (leaf.group ? heTitle(leaf.group) : book.he)), group: g,
            unit: leaf.node.depth === 1 ? '' : (UNITS[section] || 'chapitre'), chapters: chapters.map(ch => ch.length) });
        if (book.versions) parts[parts.length - 1].src = texts[k].src;
        fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters }));
    });
    if (Object.keys(daily.regular).length) fs.writeFileSync(path.join(dir, 'daily.json'), JSON.stringify(Object.assign({ v: 1 }, daily)));
    const out = { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: book.desc, source: sources[0] };
    if (sources.length > 1) out.sources = sources;
    return Object.assign(out, { groups: book.sections ? book.sections.map(x => ({ fr: x.fr, he: x.he })) : groups.map(x => ({ fr: x.fr, he: x.he })), parts: parts });
}

// Un livre fait de plusieurs livres de Sefaria (le Midrach Rabba) : une partie par feuille de chacun, rangée dans le groupe de son livre.
async function buildSeries(book) {
    const dir = path.join(DIR, book.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const parts = [];
    const sources = [];
    for (const entry of book.series) {
        const sub = { id: book.id, title: entry.title, version: book.version, license: book.license };
        const data = await loadVersion(sub, sub);
        const index = await getJson(API + '/api/v2/raw/index/' + encodeURIComponent(entry.title));
        const name = 'Sefaria\u00a0: ' + data.versionTitle;
        let src = sources.findIndex(x => x.name === name);
        if (src < 0) { sources.push({ name: name, license: data.license, url: data.versionSource || '' }); src = sources.length - 1; }
        leaves(index.schema, [], null, []).forEach(leaf => {
            const raw = pick(data.text, leaf.trail, leaf.ranks);
            if (raw === undefined) throw new Error(entry.title + ' : pas de texte pour « ' + leaf.trail.join(' › ') + ' ».');
            const chapters = toChapters(raw, leaf.node.depth).map(ch => ch.map(clean));
            const id = 'p' + (parts.length + 1);
            const heBook = (index.heTitle || heTitle(index.schema));
            const own = leaf.trail.length && !leaf.node.default ? nameOf(book, leaf.node) : '';
            parts.push({ id: id, fr: own ? entry.fr + ' · ' + own : entry.fr, he: own ? heBook + ' · ' + heTitle(leaf.node) : heBook, group: entry.group,
                unit: leaf.node.depth === 1 ? '' : (UNITS[(leaf.node.sectionNames || [])[0]] || 'chapitre'), chapters: chapters.map(ch => ch.length) });
            fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters }));
        });
        process.stdout.write('.');
    }
    process.stdout.write('\n');
    return { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: book.desc, source: sources[0], sources: sources, groups: book.groups, parts: parts };
}

// Le Michné Torah : un livre par partie sur Sefaria, réunies ici en un seul, rangé en quinze groupes.
async function buildMishnehTorah(book) {
    const dir = path.join(DIR, book.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const parts = [];
    const sources = [];
    for (let k = 0; k < MT_PARTS.length; k++) {
        const [g, en, fr] = MT_PARTS[k];
        const title = 'Mishneh Torah, ' + en;
        // La version Torat Emet (vocalisée), sinon celle de Wikisource : la première qui existe pour cette partie, avec la licence attendue.
        const versions = (await getJson(API + '/api/texts/versions/' + encodeURIComponent(title))).filter(v => v.language === 'he');
        const chosen = MT_VERSIONS.map(want => versions.find(v => v.versionTitle.indexOf(want.prefix) === 0 && v.license === want.license)).find(Boolean);
        if (!chosen) throw new Error(title + ' : aucune version hébraïque attendue (' + versions.map(v => v.versionTitle + ' ' + v.license).join(', ') + ').');
        const data = await getJson(API + '/download/version/' + encodeURIComponent(title + ' - he - ' + chosen.versionTitle) + '.json');
        if (data.license !== chosen.license) throw new Error(title + ' : la licence est « ' + data.license + ' », plus « ' + chosen.license + ' ».');
        const index = await getJson(API + '/api/v2/raw/index/' + encodeURIComponent(title));
        const chapters = toChapters(data.text, index.schema.depth || 2).map(ch => ch.map(clean));
        const name = 'Sefaria : Mishneh Torah, ' + data.versionTitle;
        let src = sources.findIndex(x => x.name === name);
        if (src < 0) { sources.push({ name: name, license: data.license, url: data.versionSource || '' }); src = sources.length - 1; }
        const extra = MT_EXTRA_CHAPTERS[en];
        if (extra && data.versionTitle.indexOf(extra.from) !== 0) {
            const alt = await getJson(API + '/download/version/' + encodeURIComponent(title + ' - he - ' + extra.from) + '.json');
            if (alt.license !== extra.license) throw new Error(title + ' : la licence est « ' + alt.license + ' », plus « ' + extra.license + ' ».');
            const more = toChapters(alt.text, index.schema.depth || 2).map(ch => ch.map(clean));
            // Même découpage pour les chapitres communs (sinon l'ajout serait de travers), puis les chapitres en plus.
            chapters.forEach((ch, c) => { if (!more[c] || more[c].length !== ch.length) throw new Error(title + ' : le chapitre ' + (c + 1) + ' n’a pas le même découpage chez ' + extra.from + '.'); });
            more.slice(chapters.length).forEach(ch => chapters.push(ch));
            const altName = 'Sefaria : Mishneh Torah, ' + alt.versionTitle;
            if (sources.findIndex(x => x.name === altName) < 0) sources.push({ name: altName, license: alt.license, url: alt.versionSource || '' });
        }
        const id = 'p' + (k + 1);
        parts.push({ id: id, fr: fr, he: (index.heTitle || heTitle(index.schema)).replace(/^משנה תורה, /, ''), group: g, unit: 'chapitre', chapters: chapters.map(ch => ch.length), src: src });
        fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters }));
        process.stdout.write('.');
    }
    process.stdout.write('\n');
    const heGroups = ['הקדמה', 'ספר המדע', 'ספר אהבה', 'ספר זמנים', 'ספר נשים', 'ספר קדושה', 'ספר הפלאה', 'ספר זרעים', 'ספר עבודה', 'ספר קרבנות', 'ספר טהרה', 'ספר נזיקין', 'ספר קנין', 'ספר משפטים', 'ספר שופטים'];
    return { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: book.desc, source: sources[0], sources: sources,
        groups: MT_GROUPS.map((x, i) => ({ fr: x[1], he: heGroups[i] })), parts: parts };
}

async function main() {
    const only = process.argv.slice(2);
    const file = path.join(DIR, 'index.json');
    const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).books : [];
    const out = [];
    for (const book of BOOKS) {
        if (only.length && only.indexOf(book.id) < 0) {
            const keep = old.find(b => b.id === book.id);
            if (keep) out.push(keep);
            continue;
        }
        process.stdout.write(book.id + ' ');
        const built = book.ittur ? await buildIttur(book, { DIR }) : book.hafets ? await buildHafets(book, { DIR, API, getJson }) : book.yerushalmi ? await buildYerushalmi(book, { DIR, API, getJson }) : book.mt ? await buildMishnehTorah(book) : book.series ? await buildSeries(book) : await buildBook(book);
        const n = built.parts.reduce((s, p) => s + p.chapters.reduce((a, b) => a + b, 0), 0);
        console.log(built.parts.length + ' parties, ' + n + ' paragraphes');
        out.push(built);
    }
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ v: 1, books: out }, null, 1));
}

main().catch(e => { console.error(e.message || e); process.exit(1); });
