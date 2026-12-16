// =========================================================================
// === TORAHAXE — TORAH ET MÉTIER : LES FICHES (données) ===
// =========================================================================
// Le contenu de l'écran « Torah et métier » (Explorer, section « Maîtres et lignées ») : de quoi vivaient nos maîtres et nos figures, hommes et femmes, de la Bible à nos jours.
// Une fiche = un personnage, son métier, sa source précise (et le type de cette source), une anecdote courte et ce que le métier éclaire de l'enseignement.
// La recherche et les contrôles sont dans js/metiersCore.js (testé dans tests/metiersCore.test.js), l'écran dans js/app/metiers.js.
//
// Types de source (le badge de la fiche) :
//   verset     : le texte biblique le dit explicitement ;
//   talmud     : un passage du Talmud ou de la Michna ;
//   histoire   : un fait historique documenté ;
//   tradition  : transmis par la tradition, sans preuve directe : la fiche le dit en toutes lettres.
//
// Champs d'une fiche : id ; fr, he (sans voyelles) ; f: true pour une femme ; cat (voir CATEGORIES) ; job (le métier, tel qu'il s'affiche dans la pastille) ; era (voir ERAS) ;
//   when (lieu et époque) ; type ; src (la référence précise, en texte) ; open (de quoi rendre la source cliquable : { k: 'tanakh', file, fc } où `file` est le fichier de data/tanakh/
//   et `fc` le rang du chapitre dans ce fichier, depuis 0 ; ou { k: 'talmud', id, label } : traité de data/talmud/ et amoud, « 35b ») ; story (l'histoire, deux ou trois phrases) ;
//   lesson (ce que son métier éclaire) ; gen (identifiant dans js/genealogyCore.js, pour « Dans l'arbre ») ; tr (identifiant dans js/transmissionCore.js, pour « Dans la chaîne »).
// Les fiches sont rangées dans l'ordre où elles s'affichent dans chaque époque. Une fiche de plus = un objet ici (le test vérifie les identifiants, les sources cliquables et les liens).
//
// Contenu écrit à la main d'après le texte biblique, le Talmud (passages relus dans data/talmud/) et les notices historiques usuelles. À RELIRE PAR UN RAV : les anecdotes
// et les « leçons » (surtout celles qui tirent un enseignement du métier), les dates de vie et les noms de lieux. Une note de relecture ne doit jamais s'afficher dans l'écran.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MetiersData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les six familles de métiers (le filtre « Par métier » et la couleur de la pastille).
    var CATEGORIES = [
        { id: 'terre', fr: 'La terre et les troupeaux' },
        { id: 'metier', fr: 'Artisans et ouvriers' },
        { id: 'commerce', fr: 'Commerce et finances' },
        { id: 'soin', fr: 'Médecine et soins' },
        { id: 'ecrit', fr: 'Écriture et enseignement' },
        { id: 'cour', fr: 'Pouvoir et justice' }
    ];

    var ERAS = [
        { id: 'bible', fr: 'Dans la Bible' },
        { id: 'talmud', fr: 'Sages du Talmud' },
        { id: 'moyenage', fr: 'Moyen Âge' },
        { id: 'moderne', fr: 'Époque moderne' }
    ];

    var TYPES = [
        { id: 'verset', fr: 'Verset' },
        { id: 'talmud', fr: 'Talmud' },
        { id: 'histoire', fr: 'Histoire' },
        { id: 'tradition', fr: 'Tradition' }
    ];

    var FICHES = [
        // ---- Dans la Bible -------------------------------------------------------------------------------------------------------------
        {
            id: 'yaakov', fr: 'Yaakov (Jacob)', he: 'יעקב', cat: 'terre', job: 'Berger', era: 'bible', when: 'Haran, chez Lavan', type: 'verset',
            src: 'Genèse 31:38-41', open: { k: 'tanakh', file: 'genesis', fc: 30 },
            story: "Pendant vingt ans chez Lavan, Yaakov garde ses troupeaux. Il le rappelle à son beau-père : le jour la chaleur le dévorait, la nuit le gel, et le sommeil fuyait ses yeux. Il répondait de chaque bête perdue ou déchirée.",
            lesson: "Le berger qui compte chaque bête et ne ferme pas l’œil pour son troupeau s’exerce à ce que sera son rôle : veiller sur Israël. Il bénira ses fils en homme qui a tout gagné par son travail.",
            gen: 'jacob'
        },
        {
            id: 'yossef', fr: 'Yossef (Joseph)', he: 'יוסף', cat: 'cour', also: ['commerce'], job: 'Administrateur, vice-roi d’Égypte', era: 'bible', when: 'Égypte', type: 'verset',
            src: 'Genèse 41:37-57', open: { k: 'tanakh', file: 'genesis', fc: 40 },
            story: "Pharaon le place à la tête de sa maison et de toute l’Égypte. Pendant sept années d’abondance, Yossef fait stocker le blé dans les villes ; quand vient la famine, il ouvre les greniers et vend du grain à l’Égypte et aux pays voisins.",
            lesson: "La sagesse de Yossef n’est pas seulement d’interpréter les rêves : c’est de les transformer en plan. Prévoir, stocker, distribuer : le métier d’administrateur est un service du peuple.",
            gen: 'joseph'
        },
        {
            id: 'moche', fr: 'Moché (Moïse)', he: 'משה', cat: 'terre', also: ['cour', 'ecrit'], job: 'Berger', era: 'bible', when: 'Midian, chez Yitro', type: 'verset',
            src: 'Exode 3:1', open: { k: 'tanakh', file: 'exode', fc: 2 },
            story: "« Moïse faisait paître le troupeau de Yitro, son beau-père » : c’est en le menant au-delà du désert qu’il arrive à la montagne de Dieu et voit le buisson ardent. Selon le Midrach (Chemot Rabba 2:2), Dieu le choisit après l’avoir vu porter sur ses épaules un agneau épuisé qui s’était enfui.",
            lesson: "Le berger qui court après une bête égarée et la porte quand elle n’en peut plus apprend la patience et la compassion, ce dont aura besoin celui qui conduira un peuple dans le désert.",
            gen: 'moise', tr: 'moche'
        },
        {
            id: 'betsalel', fr: 'Bétsalel', he: 'בצלאל', cat: 'metier', job: 'Artisan en chef du Michkan', era: 'bible', when: 'Désert du Sinaï', type: 'verset',
            src: 'Exode 31:1-5', open: { k: 'tanakh', file: 'exode', fc: 30 },
            story: "Dieu le nomme lui-même et le remplit « de sagesse, d’intelligence et de savoir » pour concevoir les ouvrages d’art, travailler l’or, l’argent et le bronze, tailler les pierres et le bois du Tabernacle. Selon la tradition, il était très jeune : treize ans.",
            lesson: "La Torah appelle « sagesse » le travail de l’artisan : construire le Michkan est un acte d’étude autant que de main.",
            gen: 'betsalel'
        },
        {
            id: 'david', fr: 'David', he: 'דוד', cat: 'terre', also: ['cour', 'ecrit'], job: 'Berger et musicien', era: 'bible', when: 'Bethléem, puis Jérusalem', type: 'verset',
            src: '1 Samuel 16:11-13, 16:23', open: { k: 'tanakh', file: 'samuel', fc: 15 },
            story: "Le plus jeune fils de Yichaï est resté auprès du troupeau quand Samuel vient oindre un roi : on va le chercher, et c’est lui. Plus tard, quand Saül est tourmenté, David joue de la lyre et l’apaise.",
            lesson: "Le berger-musicien devient le roi des Psaumes : le pâturage et la lyre ont préparé le palais, et les Téhilim portent la trace des deux métiers.",
            gen: 'david'
        },
        {
            id: 'elicha', fr: 'Élicha (Élisée)', he: 'אלישע', cat: 'terre', also: ['cour'], job: 'Laboureur', era: 'bible', when: 'Abel-Mehola', type: 'verset',
            src: '1 Rois 19:19-21', open: { k: 'tanakh', file: 'rois', fc: 18 },
            story: "Élie le trouve en train de labourer, avec douze paires de bœufs devant lui. Élisée embrasse ses parents, immole une paire de bœufs, en fait cuire la chair avec le bois de la charrue pour la donner au peuple, puis suit Élie.",
            lesson: "Le prophète commence au sillon : son premier geste de disciple est un repas partagé, préparé avec son propre outil de travail.",
            gen: 'elisha'
        },
        {
            id: 'amos', fr: 'Amos', he: 'עמוס', cat: 'terre', also: ['cour', 'ecrit'], job: 'Berger et cultivateur de sycomores', era: 'bible', when: 'Tekoa, puis Béthel', type: 'verset',
            src: 'Amos 7:14-15', open: { k: 'tanakh', file: 'douze', fc: 24 },
            story: "Amatsia, prêtre de Béthel, lui ordonne de retourner en Juda gagner son pain. Amos répond : « Je ne suis ni prophète ni fils de prophète : je suis pâtre et je cultive des sycomores. Dieu m’a pris derrière le troupeau. »",
            lesson: "Le prophète de la justice sociale parle en homme de la terre : il connaît l’épha trop petit, les balances faussées et les pauvres écrasés (Amos 8:4-6).",
            gen: 'amos'
        },
        {
            id: 'nehemie', fr: 'Néhémie', he: 'נחמיה', cat: 'cour', also: ['metier'], job: 'Échanson du roi', era: 'bible', when: 'Suse, puis Jérusalem', type: 'verset',
            src: 'Néhémie 1:11 ; 2:1-8 ; 6:15', open: { k: 'tanakh', file: 'esdras', fc: 10 },
            story: "Échanson du roi Artaxerxès, il lui sert le vin. Voyant son visage triste, le roi lui accorde d’aller rebâtir Jérusalem. Les murailles sont achevées en cinquante-deux jours, pendant que la moitié des hommes travaille et l’autre veille.",
            lesson: "Un homme de cour devient bâtisseur : son métier lui a appris l’organisation, les autorisations et le service qui se relaie sans relâche.",
            gen: 'nehemiah'
        },
        {
            id: 'ezra', fr: 'Ezra (Esdras)', he: 'עזרא', cat: 'ecrit', also: ['cour'], job: 'Scribe', era: 'bible', when: 'Babylone, puis Jérusalem', type: 'verset',
            src: 'Esdras 7:6, 7:10 ; Néhémie 8:1-8', open: { k: 'tanakh', file: 'esdras', fc: 6 },
            story: "« Scribe expert dans la Torah de Moïse », il monte de Babylone avec la loi de Dieu. Il la lit publiquement devant le peuple rassemblé, tandis que les Lévites l’expliquent, « et l’on comprenait ce qu’on lisait ».",
            lesson: "Le scribe ne se contente pas de copier : il rend le texte accessible, avec explication. C’est l’ancêtre de l’étude publique.",
            gen: 'ezra'
        },

        {
            id: 'daniel', fr: 'Daniel', he: 'דניאל', cat: 'cour', job: 'Gouverneur et chef des sages de Babylone', era: 'bible', when: 'Babylone, sous Nabuchodonosor puis Darius', type: 'verset',
            src: 'Daniel 2:48 ; 6:2-5', open: { k: 'tanakh', file: 'daniel', fc: 1 },
            story: "Après avoir interprété le rêve du roi, il est établi gouverneur de toute la province de Babylone et chef de tous ses sages (2:48). Sous Darius, il est l’un des trois ministres chargés de surveiller les satrapes, et il les surpasse tous (6:2-4).",
            lesson: "Haut fonctionnaire en terre étrangère, il sert le roi avec une telle loyauté que ses accusateurs ne trouvent rien contre lui, « à moins que ce ne soit dans la loi de son Dieu » (6:5-6)."
        },
        {
            id: 'baroukh', fr: 'Baroukh ben Nériya', he: 'ברוך בן נריה', cat: 'ecrit', job: 'Scribe de Jérémie', era: 'bible', when: 'Jérusalem', type: 'verset',
            src: 'Jérémie 36:4, 36:27-32', open: { k: 'tanakh', file: 'jeremie', fc: 35 },
            story: "Jérémie lui dicte toutes les paroles de Dieu, qu’il écrit dans un rouleau et lit au peuple dans le Temple. Quand le roi Yehoyaqim brûle le rouleau, Baroukh en écrit un autre, « avec bien d’autres paroles semblables » (36:32).",
            lesson: "Le scribe sauve la parole : brûlée, elle est écrite de nouveau, et c’est le métier de copiste qui la conserve."
        },

        {
            id: 'avraham', fr: 'Avraham', he: 'אברהם', cat: 'terre', job: 'Éleveur', era: 'bible', when: 'Canaan, Beer-Chéva', type: 'verset',
            src: 'Genèse 13:2 ; 21:25-31', open: { k: 'tanakh', file: 'genesis', fc: 12 },
            story: "Avraham est « très riche en troupeau, en argent et en or » (13:2). À Beer-Chéva, il règle avec Avimélekh une dispute au sujet d’un puits, et scelle l’accord par le don de brebis et de bœufs (21:25-31).",
            lesson: "Le père des croyants est un éleveur : sa richesse se compte en bétail, et il défend l’eau de ses puits comme un travailleur défend son outil.",
            gen: 'abraham'
        },
        {
            id: 'yitzhak', fr: 'Yitzhak (Isaac)', he: 'יצחק', cat: 'terre', job: 'Cultivateur', era: 'bible', when: 'Guerar', type: 'verset',
            src: 'Genèse 26:12, 26:18', open: { k: 'tanakh', file: 'genesis', fc: 25 },
            story: "Yitzhak sème dans le pays de Guerar et récolte cette année-là « cent pour un » (26:12). Il rouvre ensuite les puits creusés du temps de son père, que les Philistins avaient comblés, et leur redonne leurs noms (26:18).",
            lesson: "Seul des trois patriarches à semer la terre : il prolonge le travail de son père en faisant renaître ses puits.",
            gen: 'isaac'
        },
        {
            id: 'noe', fr: 'Noé', he: 'נח', cat: 'metier', also: ['terre'], job: 'Constructeur de l’arche, puis vigneron', era: 'bible', when: 'Avant et après le Déluge', type: 'verset',
            src: 'Genèse 6:14-22 ; 9:20', open: { k: 'tanakh', file: 'genesis', fc: 5 },
            story: "Dieu lui donne les plans de l’arche : matériaux, dimensions, étages, ouverture. Noé fait « tout ce que Dieu lui avait ordonné » (6:22). Après le Déluge, il « commença à cultiver la terre » et planta une vigne (9:20).",
            lesson: "Sauver le monde commence par un chantier : charpentier selon un plan précis, puis cultivateur pour tout recommencer."
        },
        {
            id: 'guidon', fr: 'Guidon (Gédéon)', he: 'גדעון', cat: 'terre', also: ['cour'], job: 'Batteur de blé', era: 'bible', when: 'Ofra', type: 'verset',
            src: 'Juges 6:11', open: { k: 'tanakh', file: 'juges', fc: 5 },
            story: "L’ange de Dieu vient s’asseoir sous le térébinthe d’Ofra, où Guidon, fils de Yoach, « battait le blé au pressoir, pour le mettre à l’abri de Madian ». C’est là qu’il l’appelle : « Dieu est avec toi, vaillant guerrier. »",
            lesson: "Le futur libérateur est découvert au travail, en train de cacher sa récolte : l’appel vient au milieu du labeur ordinaire.",
            gen: 'gideon'
        },
        {
            id: 'chlomo', fr: 'Chlomo (Salomon)', he: 'שלמה', cat: 'cour', also: ['metier', 'ecrit'], job: 'Roi et bâtisseur du Temple', era: 'bible', when: 'Jérusalem', type: 'verset',
            src: '1 Rois 5:15-26 ; 6:1-2', open: { k: 'tanakh', file: 'rois', fc: 5 },
            story: "Chlomo conclut avec Hiram, roi de Tyr, un accord pour obtenir les cèdres du Liban, et lève des ouvriers pour le chantier. Il bâtit le Temple, qui lui prend sept ans (6:38), et Hiram de Tyr fournit aussi un artisan du bronze (7:13-14).",
            lesson: "Le roi le plus sage est aussi un maître d’œuvre : commandes, contrats et équipes de métier au service d’un seul édifice."
        },
        {
            id: 'mordekhai', fr: 'Mordekhaï', he: 'מרדכי', cat: 'cour', job: 'Siégeant à la porte du roi', era: 'bible', when: 'Suse', type: 'verset',
            src: 'Esther 2:19-23 ; 10:3', open: { k: 'tanakh', file: 'esther', fc: 1 },
            story: "Mordekhaï siège « à la porte du roi » : c’est là qu’il apprend le complot des deux eunuques, le fait savoir à Esther, et que son nom est consigné dans les chroniques. À la fin du livre, il est le second après le roi Assuérus (10:3).",
            lesson: "Un poste à la porte, c’est être au courant : l’attention d’un homme à son poste sauve le roi, puis tout un peuple.",
            gen: 'mordechai'
        },

        // ---- Dans la Bible : les femmes ------------------------------------------------------------------------------------------------
        {
            id: 'rahel', fr: 'Rahel (Rachel)', he: 'רחל', f: true, cat: 'terre', job: 'Bergère', era: 'bible', when: 'Haran, chez Lavan', type: 'verset',
            src: 'Genèse 29:6-12', open: { k: 'tanakh', file: 'genesis', fc: 28 },
            story: "Rachel arrive au puits avec le troupeau de son père, « car elle était bergère ». Yaakov roule la pierre qui couvre le puits, abreuve le troupeau de Lavan, l’embrasse et pleure.",
            lesson: "Avant d’être l’une des matriarches, Rachel est une travailleuse : l’histoire d’Israël se noue autour d’un puits et d’un troupeau.",
            gen: 'rachel'
        },
        {
            id: 'chifra-pouah', fr: 'Chifra et Pouah', he: 'שפרה ופועה', f: true, cat: 'soin', job: 'Sages-femmes des Hébreues', era: 'bible', when: 'Égypte', type: 'verset',
            src: 'Exode 1:15-21 ; Sota 11b', open: { k: 'tanakh', file: 'exode', fc: 0 },
            story: "Pharaon leur ordonne de faire mourir les garçons à la naissance. Elles « craignent Dieu » et laissent vivre les enfants ; interrogées, elles répondent que les Hébreues accouchent avant l’arrivée de la sage-femme. Selon le Talmud (Sota 11b), Chifra serait Yokhéved et Pouah, Myriam.",
            lesson: "Leur métier est de faire naître : c’est en l’exerçant fidèlement qu’elles désobéissent au roi, et Dieu « leur fait des maisons » (1:21)."
        },
        {
            id: 'devora', fr: 'Devora (Déborah)', he: 'דבורה', f: true, cat: 'cour', job: 'Juge et prophétesse', era: 'bible', when: 'Entre Rama et Béthel', type: 'verset',
            src: 'Juges 4:4-5', open: { k: 'tanakh', file: 'juges', fc: 3 },
            story: "Elle siège sous le palmier qui porte son nom, entre Rama et Béthel, et les enfants d’Israël montent vers elle pour être jugés. Elle fait appeler Baraq pour conduire la guerre contre Sisera, puis chante la victoire (chapitre 5).",
            lesson: "Son métier est d’écouter et de trancher : la sagesse du juge lui donne l’autorité de conduire le peuple à la victoire.",
            gen: 'deborah'
        },
        {
            id: 'rout', fr: 'Rout (Ruth)', he: 'רות', f: true, cat: 'terre', job: 'Glaneuse', era: 'bible', when: 'Bethléem', type: 'verset',
            src: 'Ruth 2:2-3, 2:17', open: { k: 'tanakh', file: 'ruth', fc: 1 },
            story: "Veuve, moabite et pauvre, elle part glaner derrière les moissonneurs dans le champ de Boaz. Elle glane jusqu’au soir, bat ce qu’elle a ramassé et rapporte à Noémi environ un épha d’orge.",
            lesson: "Le glanage, que la Torah réserve au pauvre et à l’étranger (Lévitique 19:9-10), lui donne de quoi vivre sans tendre la main. De ce champ naît la lignée de David.",
            gen: 'ruth'
        },
        {
            id: 'echet-hayil', fr: 'La femme vaillante (Échet Hayil)', he: 'אשת חיל', f: true, cat: 'metier', also: ['commerce'], job: 'Tisserande et marchande', era: 'bible', when: 'Un portrait des Proverbes', type: 'verset',
            src: 'Proverbes 31:13-24', open: { k: 'tanakh', file: 'proverbes', fc: 30 },
            story: "Elle cherche la laine et le lin et travaille de ses mains. Elle fait des tuniques qu’elle vend et livre des ceintures au marchand ; elle considère un champ, l’achète, et du fruit de ses mains plante une vigne.",
            lesson: "Le poème que l’on chante le vendredi soir ne loue pas une inactive : il loue une femme qui travaille, achète, vend et plante. Chez elle, le travail est une vertu."
        },

        {
            id: 'rivka', fr: 'Rivka (Rebecca)', he: 'רבקה', f: true, cat: 'terre', job: 'Porteuse d’eau', era: 'bible', when: 'Aram-Naharayim, au puits', type: 'verset',
            src: 'Genèse 24:15-20', open: { k: 'tanakh', file: 'genesis', fc: 23 },
            story: "Rivka sort avec sa cruche sur l’épaule, descend à la source, la remplit et remonte. Au serviteur d’Avraham qui lui demande à boire, elle répond : « Je puiserai aussi pour tes chameaux. » Elle court de nouveau au puits, jusqu’à ce que tous aient bu.",
            lesson: "Son travail quotidien est sa carte de visite : la bonté de Rivka se reconnaît à sa manière de puiser, sans qu’on le lui demande.",
            gen: 'rebecca'
        },
        {
            id: 'yokheved', fr: 'Yokhéved', he: 'יוכבד', f: true, cat: 'soin', job: 'Nourrice de son propre fils', era: 'bible', when: 'Égypte', type: 'verset',
            src: 'Exode 2:7-9', open: { k: 'tanakh', file: 'exode', fc: 1 },
            story: "Quand la fille de Pharaon trouve l’enfant dans le Nil, Myriam propose d’appeler une nourrice hébreue. La princesse dit à la mère : « Emmène cet enfant et allaite-le pour moi, je te donnerai ton salaire. » La mère prit l’enfant et le nourrit.",
            lesson: "Une femme est payée pour élever son propre fils sous la protection du palais : Moché est nourri par un salaire, avant d’être un maître.",
        },
        {
            id: 'femmes-michkan', fr: 'Les femmes artisanes du Michkan', he: 'נשים חכמות לב', f: true, cat: 'metier', job: 'Fileuses et tisseuses', era: 'bible', when: 'Désert du Sinaï', type: 'verset',
            src: 'Exode 35:25-26 ; 38:8', open: { k: 'tanakh', file: 'exode', fc: 34 },
            story: "« Toutes les femmes au cœur sage filèrent de leurs mains » le fil bleu, pourpre, écarlate et le lin, et celles dont le cœur les portait « avec sagesse » filèrent aussi le poil de chèvre (35:25-26). Le bassin de bronze fut fait avec les miroirs des femmes qui servaient à l’entrée de la Tente (38:8).",
            lesson: "Le sanctuaire se construit avec des mains de femmes : leur savoir-faire et leurs propres objets entrent dans l’ouvrage sacré."
        },
        {
            id: 'esther', fr: 'Esther', he: 'אסתר', f: true, cat: 'cour', job: 'Reine de Perse', era: 'bible', when: 'Suse', type: 'verset',
            src: 'Esther 2:17 ; 4:11-16 ; 7:3-4', open: { k: 'tanakh', file: 'esther', fc: 1 },
            story: "Le roi aime Esther plus que toutes les femmes et la fait reine. Quand Haman décrète la destruction des Juifs, elle accepte d’aller chez le roi sans y être appelée — « si je dois périr, je périrai » — puis plaide pour son peuple au banquet.",
            lesson: "Une fonction à la cour est une responsabilité : la reine met sa place au service de son peuple, au péril de sa vie.",
            gen: 'esther'
        },

        // ---- Sages du Talmud -----------------------------------------------------------------------------------------------------------
        {
            id: 'hillel', fr: 'Hillel', he: 'הלל', cat: 'metier', job: 'Journalier', era: 'talmud', when: 'Babylone, puis Jérusalem (Ier siècle avant l’ère courante)', type: 'talmud',
            src: 'Yoma 35b', open: { k: 'talmud', id: 'yoma', label: '35b' },
            story: "Chaque jour il gagnait un tropaïk : la moitié pour le gardien de la maison d’étude, l’autre pour faire vivre les siens. Un jour sans travail, le gardien ne le laissa pas entrer : il monta sur le toit et s’assit contre la lucarne pour entendre les maîtres. Il y fut recouvert de neige.",
            lesson: "Le Talmud conclut qu’Hillel « condamne les pauvres » : plus personne ne peut dire qu’il est trop pauvre pour étudier.",
            tr: 'hillel'
        },
        {
            id: 'akiva', fr: 'Rabbi Akiva', he: 'רבי עקיבא', cat: 'terre', job: 'Berger', era: 'talmud', when: 'Terre d’Israël', type: 'talmud',
            src: 'Ketoubot 62b-63a ; Yévamot 62b', open: { k: 'talmud', id: 'ketubot', label: '62b' },
            story: "Berger de Kalba Savoua, il épouse en secret la fille de son employeur ; Rachel l’envoie étudier, contre la volonté de son père. Selon Avot de-Rabbi Nathan (6), il commence à quarante ans, après avoir vu l’eau creuser la pierre goutte à goutte.",
            lesson: "Le berger sans instruction devient le maître de douze mille paires de disciples (Yévamot 62b) : la patience du pâturage devient une méthode d’étude, lettre après lettre.",
            tr: 'akiva'
        },
        {
            id: 'yohanan-sandlar', fr: 'Rabbi Yohanan haSandlar', he: 'רבי יוחנן הסנדלר', cat: 'metier', job: 'Savetier (sandalier)', era: 'talmud', when: 'Terre d’Israël, IIe siècle', type: 'tradition',
            src: 'Pirké Avot, chapitre 4', open: null,
            story: "Son surnom, « le sandalier », est traditionnellement compris comme son métier. Dans la Michna, il enseigne : « Toute assemblée qui est pour le Ciel finira par durer. »",
            lesson: "Un artisan parle de ce qui dure : comme une sandale bien faite, une assemblée tient quand elle est faite pour le Ciel.",
            tr: 'yohanan_sandlar'
        },
        {
            id: 'yehoshoua', fr: 'Rabbi Yehoshoua ben Hananya', he: 'רבי יהושע בן חנניה', cat: 'metier', job: 'Charbonnier', era: 'talmud', when: 'Terre d’Israël, époque de Yavné', type: 'talmud',
            src: 'Berakhot 28a', open: { k: 'talmud', id: 'berakhot', label: '28a' },
            story: "Rabban Gamliel, qui l’avait humilié, vient l’apaiser chez lui. Voyant les murs noircis de suie, il s’exclame : « À tes murs on voit que tu es charbonnier ! » Rabbi Yehoshoua répond : « Malheur à la génération dont tu es le chef : tu ne connais pas la peine des sages, ni comment ils vivent ! »",
            lesson: "Le même Rabbi Yehoshoua répond à la voix céleste : « Elle n’est pas dans le ciel » (Bava Metsia 59b). Le travail des mains n’enlève rien à la liberté du jugement.",
            tr: 'yehoshoua_hananya'
        },
        {
            id: 'meir', fr: 'Rabbi Méïr', he: 'רבי מאיר', cat: 'ecrit', job: 'Scribe (copiste)', era: 'talmud', when: 'Terre d’Israël, IIe siècle', type: 'talmud',
            src: 'Éroubin 13a-13b', open: { k: 'talmud', id: 'eruvin', label: '13a' },
            story: "Rabbi Yichmaël lui demande quel est son métier. « Copiste », répond-il. « Mon fils, sois prudent dans ton travail, car c’est un travail du Ciel : si tu omets ou ajoutes une seule lettre, tu détruis le monde entier. » Ses collègues disaient ne pas pouvoir sonder le fond de sa pensée.",
            lesson: "Copier lettre après lettre lui a donné le sens du détail : la précision du scribe nourrit la précision du sage.",
            tr: 'meir'
        },
        {
            id: 'abba-oumna', fr: 'Abba Oumna', he: 'אבא אומנא', cat: 'soin', job: 'Saigneur (chirurgien)', era: 'talmud', when: 'Babylonie', type: 'talmud',
            src: 'Taanit 21b-22a', open: { k: 'talmud', id: 'taanit', label: '21b' },
            story: "L’académie céleste le saluait chaque jour ; Abaye la recevait chaque veille de Chabbat, Rava chaque veille de Kippour. Il soignait avec pudeur, déposait la caisse à l’entrée pour que les pauvres ne soient pas humiliés devant lui, et soignait gratuitement les sages en leur donnant de quoi manger.",
            lesson: "Le Talmud place la délicatesse au travail au-dessus du savoir seul : un artisan du corps reçoit plus d’honneur céleste que de grands maîtres."
        },
        {
            id: 'chmouel', fr: 'Chmouel (Mar Chmouel)', he: 'שמואל', cat: 'soin', job: 'Médecin et astronome', era: 'talmud', when: 'Neharde’a, Babylonie', type: 'talmud',
            src: 'Bava Metsia 85b ; Berakhot 58b', open: { k: 'talmud', id: 'berakhot', label: '58b' },
            story: "Surnommé « Yarhina’a », il soigne l’œil de Rabbi Yehouda haNassi, qui refuse son collyre ; il pose alors le remède sous son chevet. Et il déclare : « Je connais les sentiers du ciel comme les rues de Neharde’a, sauf la comète. »",
            lesson: "Soigner un œil ou lire le ciel demande la même précision : Chmouel unit la médecine, l’astronomie et la Torah sans les opposer.",
            tr: 'chmouel'
        },
        {
            id: 'rav-papa', fr: 'Rav Papa', he: 'רב פפא', cat: 'commerce', also: ['metier'], job: 'Brasseur de bière de dattes', era: 'talmud', when: 'Babylonie', type: 'talmud',
            src: 'Pessahim 113a ; Bava Metsia 65a', open: { k: 'talmud', id: 'pesachim', label: '113a' },
            story: "« Si je n’avais pas brassé de la bière, je ne serais pas devenu riche », dit-il (selon une autre version, c’est Rav Hisda qui le dit). Ailleurs, le Talmud le montre s’interrogeant sur le prix de sa bière vendue à crédit.",
            lesson: "Le brasseur devient l’expert des lois du commerce : son métier lui donne les questions, la Torah lui donne les réponses.",
            tr: 'rav_papa'
        },

        {
            id: 'chammai', fr: 'Chammaï', he: 'שמאי', cat: 'metier', job: 'Bâtisseur', era: 'talmud', when: 'Jérusalem, Ier siècle avant l’ère courante', type: 'tradition',
            src: 'Chabbat 31a (la coudée du bâtisseur à la main)', open: { k: 'talmud', id: 'shabbat', label: '31a' },
            story: "Un homme lui demande de le convertir à condition qu’il lui enseigne toute la Torah pendant qu’il se tient sur un pied. Chammaï le repousse avec la coudée du bâtisseur qu’il tient à la main ; Hillel, lui, l’accueille. Que Chammaï ait été bâtisseur est la tradition ; le texte montre l’outil.",
            lesson: "L’outil du bâtisseur mesure et ne plie pas : on y a vu la rigueur de Chammaï, face à la patience de Hillel.",
            tr: 'chammai'
        },
        {
            id: 'chimon-pakouli', fr: 'Chimon haPakouli', he: 'שמעון הפקולי', cat: 'metier', job: 'Cotonnier (selon la tradition)', era: 'talmud', when: 'Yavné, fin du Ier siècle', type: 'tradition',
            src: 'Berakhot 28b', open: { k: 'talmud', id: 'berakhot', label: '28b' },
            story: "À la demande de Rabban Gamliel, à Yavné, il met en ordre les dix-huit bénédictions de la prière. Son surnom, « le cotonnier », est traditionnellement compris comme son métier.",
            lesson: "Celui qui travaillait le coton ordonne les bénédictions de la prière que tout Israël récite encore chaque jour."
        },
        {
            id: 'yossi-halafta', fr: 'Rabbi Yossé ben Halafta', he: 'רבי יוסי בן חלפתא', cat: 'metier', job: 'Tanneur (selon la tradition)', era: 'talmud', when: 'Sepphoris, IIe siècle', type: 'tradition',
            src: 'Tradition ; Pessahim 65a (sur le métier de tanneur)', open: null,
            story: "La tradition fait de ce maître de Sepphoris un tanneur, travailleur du cuir et des peaux. Le Talmud ne cache pas la dureté de ce métier : « Heureux celui dont le métier est la parfumerie, malheur à celui dont le métier est le tannage » (Pessahim 65a).",
            lesson: "Un métier pénible n’a pas empêché ce maître de devenir l’un des grands tannaïm, auteur, selon la tradition, du Séder Olam.",
            tr: 'yossi_halafta'
        },
        {
            id: 'onkelos', fr: 'Onkelos', he: 'אונקלוס', cat: 'ecrit', job: 'Traducteur de la Torah en araméen', era: 'talmud', when: 'Terre d’Israël, IIe siècle', type: 'talmud',
            src: 'Meguila 3a', open: { k: 'talmud', id: 'megillah', label: '3a' },
            story: "« Le Targoum de la Torah, c’est Onkelos le converti qui l’a dit, de la bouche de Rabbi Éliézer et de Rabbi Yehoshoua. » Sa traduction araméenne accompagne encore la lecture de la paracha.",
            lesson: "Comme Ezra qui expliquait le texte au peuple, le traducteur rend la Torah compréhensible à ceux qui ne lisent pas l’hébreu."
        },
        {
            id: 'elazar-azarya', fr: 'Rabbi Éléazar ben Azaria', he: 'רבי אלעזר בן עזריה', cat: 'terre', job: 'Grand éleveur de bétail', era: 'talmud', when: 'Terre d’Israël, époque de Yavné', type: 'talmud',
            src: 'Chabbat 54b', open: { k: 'talmud', id: 'shabbat', label: '54b' },
            story: "Il prélevait chaque année la dîme de son troupeau : « douze mille veaux », dit le Talmud. Sa vache sortait le jour du Chabbat avec une lanière entre les cornes, contre l’avis des sages.",
            lesson: "Un maître riche de ses troupeaux ne fut pas écarté de l’étude : ses pairs l’ont mis à la tête de l’académie de Yavné (Berakhot 27b).",
            tr: 'elazar_azarya'
        },
        {
            id: 'rav-houna', fr: 'Rav Houna', he: 'רב הונא', cat: 'terre', job: 'Cultivateur (il portait lui-même sa bêche)', era: 'talmud', when: 'Babylonie, IIIe siècle', type: 'talmud',
            src: 'Meguila 28a', open: { k: 'talmud', id: 'megillah', label: '28a' },
            story: "Il portait sa bêche sur l’épaule. Rav Hana bar Hanilaï voulut la lui prendre ; Rav Houna répondit : si tu as l’habitude de porter, prends-la, sinon je ne veux pas m’honorer de l’humiliation de mon prochain.",
            lesson: "Le travail ne déshonore pas : et l’honneur ne se prend jamais aux dépens d’autrui.",
            tr: 'rav_houna'
        },

        // ---- Moyen Âge -----------------------------------------------------------------------------------------------------------------
        {
            id: 'saadia', fr: 'Rav Saadia Gaon', he: 'רב סעדיה גאון', cat: 'ecrit', also: ['cour'], job: 'Gaon de Soura, traducteur et grammairien', era: 'moyenage', when: 'Égypte et Babylonie, 882-942', type: 'histoire',
            src: 'Notices historiques ; sa traduction arabe de la Torah, son dictionnaire et ses ouvrages', open: null,
            story: "Né en Égypte, il devient en 928 gaon de Soura, en Babylonie. Il traduit la Torah en arabe, compose le premier dictionnaire hébreu connu (l’Agron) et un livre de pensée, Émounot véDéot, pour répondre aux doutes de son temps.",
            lesson: "Le maître écrit dans la langue de son public pour que la Torah reste accessible, comme Onkelos en araméen.",
            tr: 'saadia_gaon'
        },
        {
            id: 'chmouel-hanaguid', fr: 'Chmouel haNaguid (Samuel ibn Nagrela)', he: 'שמואל הנגיד', cat: 'cour', also: ['ecrit'], job: 'Vizir de Grenade, poète et talmudiste', era: 'moyenage', when: 'Cordoue, puis Grenade, 993-1056', type: 'histoire',
            src: 'Notices historiques ; ses poèmes et son introduction au Talmud', open: null,
            story: "Réfugié à Malaga, il tient d’abord une boutique d’épices, puis sa belle écriture et sa culture le mènent au service du vizir de Grenade, dont il devient lui-même le vizir. Il conduit les armées du royaume et est reconnu comme chef (naguid) des Juifs.",
            lesson: "Le vizir qui commande des armées écrit aussi des poèmes et une introduction au Talmud : un métier de pouvoir n’a pas fait taire l’étude."
        },
        {
            id: 'dulcie', fr: 'Dulcie de Worms', he: 'דולצא', f: true, cat: 'commerce', also: ['ecrit'], job: 'Femme d’affaires et enseignante des femmes', era: 'moyenage', when: 'Worms, mort en 1196', type: 'histoire',
            src: 'Élégie de son mari, Éléazar de Worms', open: null,
            story: "Épouse d’Éléazar de Worms, elle gagne la vie du foyer par le commerce et les prêts, tandis que son mari étudie. L’élégie qu’il lui consacre dit aussi qu’elle enseignait aux femmes et dirigeait leurs chants à la synagogue. Elle est tuée en 1196 lors d’une attaque contre leur maison, avec leurs deux filles.",
            lesson: "Au Moyen Âge, des femmes font vivre la maison par le commerce, et enseignent : la Torah d’un mari peut reposer sur le travail de son épouse."
        },
        {
            id: 'david-maimon', fr: 'David ben Maïmon', he: 'דוד בן מימון', cat: 'commerce', job: 'Marchand de pierres précieuses', era: 'moyenage', when: 'Égypte, mort vers 1170', type: 'histoire',
            src: 'Lettres du Rambam (Guéniza du Caire)', open: null,
            story: "Frère cadet du Rambam, il commerce les pierres précieuses vers l’Inde et subvient aux besoins de la famille pendant que son frère étudie. Il meurt en mer, avec sa fortune, vers 1170. Le Rambam, accablé, tombe malade, puis devient médecin pour gagner sa vie.",
            lesson: "Derrière le Guide des égarés, il y a un frère négociant : la Torah du Rambam a d’abord reposé sur le travail d’un autre."
        },

        {
            id: 'rachi', fr: 'Rachi', he: 'רש״י', cat: 'terre', also: ['ecrit'], job: 'Viticulteur (selon la tradition)', era: 'moyenage', when: 'Troyes, 1040-1105', type: 'tradition',
            src: 'Tradition juive de Troyes ; ses commentaires et ses réponses', open: null,
            story: "La tradition juive en fait un viticulteur de Troyes, en Champagne. Ses commentaires et ses réponses décrivent avec précision la vigne, la vendange, le pressoir et le vin.",
            lesson: "Ses commentaires sont pleins de la vie des champs, de la vigne, de la moisson, des outils : ceux d’un homme qui connaissait ce travail de près, qu’il l’ait exercé ou qu’il ait vécu parmi les vignerons de Champagne.",
            tr: 'rachi'
        },
        {
            id: 'rambam', fr: 'Rambam (Maïmonide)', he: 'רמב״ם', cat: 'soin', also: ['ecrit', 'cour'], job: 'Médecin', era: 'moyenage', when: 'Cordoue, Fès, puis Fostat (Le Caire), 1138-1204', type: 'histoire',
            src: 'Lettre à Samuel ibn Tibbon ; Hilkhot Déot 4:1', open: null,
            story: "Médecin à la cour du vizir al-Fadil et de la famille du sultan, il raconte ses journées épuisantes : de retour à Fostat à la tombée du jour, harassé, il trouve les malades qui l’attendent, et il ne lui reste que la nuit pour écrire et répondre aux lettres du monde juif.",
            lesson: "Le codificateur de la halakha soignait les corps le jour : pour lui, veiller à la santé du corps fait partie des voies de Dieu (Hilkhot Déot 4:1).",
            tr: 'rambam'
        },
        {
            id: 'yehouda-halevi', fr: 'Rabbi Yehouda haLévi', he: 'רבי יהודה הלוי', cat: 'soin', also: ['ecrit'], job: 'Médecin et poète', era: 'moyenage', when: 'Espagne, vers 1075-1141', type: 'histoire',
            src: 'Notices historiques ; le Kouzari et ses poèmes', open: null,
            story: "Il exerce la médecine en Espagne et compose des poèmes profanes et liturgiques, puis le Kouzari. Vers la fin de sa vie, il part vers la terre d’Israël ; selon la tradition, il serait mort près de Jérusalem en chantant son ode à Sion.",
            lesson: "Le médecin-poète soigne les corps et compose les chants : son Kouzari défend le judaïsme avec la rigueur d’un diagnostic.",
            tr: 'yehouda_halevi'
        },
        {
            id: 'ibn-ezra', fr: 'Rabbi Avraham ibn Ezra', he: 'רבי אברהם אבן עזרא', cat: 'ecrit', also: ['soin'], job: 'Poète, grammairien et astronome itinérant', era: 'moyenage', when: 'Espagne, Italie, France, Angleterre, vers 1089-1167', type: 'histoire',
            src: 'Notices historiques ; ses commentaires et ses poèmes', open: null,
            story: "Pauvre, il voyage de communauté en communauté et écrit ses commentaires au gré de ses protecteurs. On lui prête cette plaisanterie sur sa malchance : « Si je vendais des linceuls, plus personne ne mourrait. »",
            lesson: "Sans poste fixe, il dit ce qu’il pense du texte avec une liberté que peu de commentateurs ont prise.",
            tr: 'ibn_ezra'
        },
        {
            id: 'hasdai', fr: 'Hasdaï ibn Chaprout', he: 'חסדאי אבן שפרוט', cat: 'soin', also: ['cour', 'ecrit'], job: 'Médecin et diplomate', era: 'moyenage', when: 'Cordoue, Xe siècle', type: 'histoire',
            src: 'Notices historiques ; sa lettre au roi des Khazars', open: null,
            story: "Médecin et conseiller du calife Abd al-Rahman III, il prépare pour lui la thériaque et dirige sa diplomatie. Vers 960, il écrit au roi des Khazars pour vérifier qu’un royaume juif indépendant existe.",
            lesson: "Son métier ouvre les portes du palais : le médecin de cour devient le protecteur des Juifs d’Espagne et le mécène de leurs poètes et grammairiens."
        },
        {
            id: 'ramban', fr: 'Ramban (Nahmanide)', he: 'רמב״ן', cat: 'soin', also: ['ecrit'], job: 'Médecin', era: 'moyenage', when: 'Gérone, 1194-1270', type: 'histoire',
            src: 'Notices historiques ; la dispute de Barcelone (1263)', open: null,
            story: "Médecin à Gérone, il débat publiquement à Barcelone, en 1263, devant le roi d’Aragon. Sur la fin de sa vie, il part pour la terre d’Israël ; selon la tradition, il y relance la vie juive de Jérusalem.",
            lesson: "Le médecin soigne le corps, et le commentateur cherche dans la Torah ce qui s’y cache : deux lectures d’un même monde.",
            tr: 'ramban'
        },
        {
            id: 'abravanel', fr: 'Don Yitzhak Abravanel', he: 'דון יצחק אברבנאל', cat: 'cour', also: ['commerce', 'ecrit'], job: 'Trésorier et ministre des finances', era: 'moyenage', when: 'Lisbonne, Tolède, Naples, 1437-1508', type: 'histoire',
            src: 'Notices historiques ; ses commentaires sur les Rois', open: null,
            story: "Trésorier du roi Alphonse V de Portugal, il sert ensuite Ferdinand et Isabelle comme financier. En 1492, il plaide en vain contre l’expulsion des Juifs d’Espagne, et part avec son peuple.",
            lesson: "Il commente les livres des Rois en homme qui a servi des rois : son métier lui a appris ce que coûte le pouvoir.",
            tr: 'abarbanel'
        },

        // ---- Époque moderne ------------------------------------------------------------------------------------------------------------
        {
            id: 'gracia', fr: 'Doña Gracia Nasi', he: 'דונה גרציה נשיא', f: true, cat: 'commerce', also: ['cour'], job: 'Banquière et mécène', era: 'moderne', when: 'Lisbonne, Anvers, Venise, Constantinople, 1510-1569', type: 'histoire',
            src: 'Notices historiques', open: null,
            story: "Veuve du banquier Francisco Mendes, elle dirige la grande maison de banque de la famille. Elle aide des nouveaux-chrétiens à fuir l’Inquisition, soutient des écoles et des éditions (la Bible de Ferrare, 1553, lui est dédiée) et un projet de refuge à Tibériade.",
            lesson: "Une femme d’affaires met sa fortune au service du sauvetage des siens : l’argent devient un moyen de sauver des familles et de faire vivre la Torah."
        },
        {
            id: 'gluckel', fr: 'Glückel de Hameln', he: 'גליקל מהמלין', f: true, cat: 'commerce', also: ['ecrit'], job: 'Marchande', era: 'moderne', when: 'Hambourg, 1646-1724', type: 'histoire',
            src: 'Ses Mémoires, écrits en yiddish', open: null,
            story: "Veuve en 1689, elle poursuit le commerce de son mari : bijoux, perles et marchandises, qu’elle négocie dans les foires. Elle élève et marie ses enfants et écrit ses Mémoires, en yiddish, pour eux.",
            lesson: "Le commerce lui a appris à compter, à négocier et à tenir une famille : ses Mémoires sont un témoignage de première main sur la vie juive de son temps."
        },
        {
            id: 'baal-chem-tov', fr: 'Baal Chem Tov (Israël ben Éliézer)', he: 'הבעל שם טוב', cat: 'ecrit', also: ['commerce'], job: 'Aide-instituteur, puis aubergiste (selon la tradition)', era: 'moderne', when: 'Podolie et Carpates, vers 1698-1760', type: 'tradition',
            src: 'Récits hassidiques (Chivhé haBaal Chem Tov)', open: null,
            story: "Les récits hassidiques en font un aide-instituteur, qui conduit les petits enfants à l’école, puis un aubergiste qui accueille les voyageurs, avant qu’il ne soit connu comme maître.",
            lesson: "Le fondateur du hassidisme a exercé des métiers très humbles : celui qui mène les enfants à l’étude, puis celui qui reçoit l’étranger.",
            tr: 'bst'
        },
        {
            id: 'montefiore', fr: 'Moïse Montefiore', he: 'משה מונטיפיורי', cat: 'commerce', also: ['cour'], job: 'Agent de change, puis philanthrope', era: 'moderne', when: 'Londres, 1784-1885', type: 'histoire',
            src: 'Biographies de Sir Moses Montefiore', open: null,
            story: "Il fait fortune comme agent de change à Londres, puis se retire des affaires pour se consacrer à l’aide aux communautés juives. Il intervient auprès de souverains pour défendre des Juifs persécutés et fait construire à Jérusalem le quartier de Mishkenot Sha’ananim (1860). Il vit plus de cent ans.",
            lesson: "La réussite financière est un moyen : Montefiore l’emploie à défendre ses frères et à bâtir hors des murs de Jérusalem."
        },
        {
            id: 'henrietta-szold', fr: 'Henrietta Szold', he: 'הנריאטה סולד', f: true, cat: 'ecrit', also: ['cour'], job: 'Éditrice et fondatrice de Hadassah', era: 'moderne', when: 'Baltimore puis Jérusalem, 1860-1945', type: 'histoire',
            src: 'Biographies de Henrietta Szold', open: null,
            story: "Fille d’un rabbin de Baltimore, elle travaille comme éditrice et traductrice pour la Jewish Publication Society. Elle fonde Hadassah en 1912, s’installe en Eretz Israël, et dirige à partir de 1933 l’Alyat HaNoar, qui sauve des milliers d’enfants d’Europe.",
            lesson: "Son métier d’éditrice a nourri la Torah ; son métier de bâtisseuse a sauvé des enfants : elle n’a pas séparé l’étude de l’action."
        },
        {
            id: 'golda-meir', fr: 'Golda Meir', he: 'גולדה מאיר', f: true, cat: 'cour', also: ['metier'], job: 'Institutrice, puis Première ministre', era: 'moderne', when: 'Milwaukee puis Israël, 1898-1978', type: 'histoire',
            src: 'Biographies de Golda Meir', open: null,
            story: "Élevée à Milwaukee, elle enseigne à l’école yiddish de la ville avant de s’installer en Eretz Israël en 1921. Elle devient ministre du Travail, puis des Affaires étrangères, et exerce de 1969 à 1974 la fonction de Première ministre d’Israël.",
            lesson: "Une institutrice devenue chef de gouvernement : le chemin de Golda Meir montre ce qu’une femme peut faire de son métier d’éducatrice."
        },

        {
            id: 'hafets-haim', fr: 'Hafets Haïm (Rabbi Israël Méïr Kagan)', he: 'החפץ חיים', cat: 'commerce', also: ['ecrit'], job: 'Épicier', era: 'moderne', when: 'Radin, 1838-1933', type: 'histoire',
            src: 'Notices biographiques ; récits de ses élèves', open: null,
            story: "La famille vivait d’une petite épicerie, surtout tenue par sa femme ; il tenait les comptes, pesait toujours en faveur du client et limitait les heures d’ouverture pour ne pas prendre la clientèle des autres commerçants. On raconte qu’un client non juif avait reçu moins de hareng qu’il n’en avait payé, sans qu’on sache qui c’était : il offrit alors un hareng gratuit à chaque client non juif, jusqu’à être sûr d’avoir rendu ce qu’il devait.",
            lesson: "L’homme qui écrivit les lois de la médisance et la Michna Beroura a d’abord appliqué la Torah au comptoir : des poids justes, des prix honnêtes, et la boutique fermée dès que le gain du jour suffit.",
            tr: 'chafetz_haim'
        },
        {
            id: 'sarah-schenirer', fr: 'Sarah Schenirer', he: 'שרה שנירר', f: true, cat: 'ecrit', also: ['metier'], job: 'Couturière, puis éducatrice', era: 'moderne', when: 'Cracovie, 1883-1935', type: 'histoire',
            src: 'Notices historiques', open: null,
            story: "Couturière de métier, elle fonde à Cracovie, en 1917, la première école Beit Yaakov, pour donner aux jeunes filles une instruction juive qui leur manquait. Le réseau compte bientôt des centaines d’écoles.",
            lesson: "Celle qui cousait des vêtements a tissé la transmission : par elle, des générations de filles ont appris la Torah."
        },
        {
            id: 'ben-yehouda', fr: 'Éliézer Ben-Yehouda', he: 'אליעזר בן יהודה', cat: 'ecrit', job: 'Lexicographe', era: 'moderne', when: 'Jérusalem, 1858-1922', type: 'histoire',
            src: 'Notices historiques ; son Dictionnaire complet de l’hébreu ancien et moderne', open: null,
            story: "Auteur du grand dictionnaire de l’hébreu ancien et moderne (premier volume en 1908, achevé après sa mort), il fonde en 1890 le Comité de la langue hébraïque. Il impose l’hébreu comme langue parlée à la maison : son fils Itamar est le premier enfant à grandir en hébreu moderne.",
            lesson: "Le maître de la langue rend l’hébreu au quotidien : des mots d’aujourd’hui, comme ofanayim (le vélo), naissent dans son atelier."
        },
        {
            id: 'leibowitz', fr: 'Nehama Leibowitz', he: 'נחמה ליבוביץ', f: true, cat: 'ecrit', job: 'Professeure de Bible', era: 'moderne', when: 'Jérusalem, 1905-1997', type: 'histoire',
            src: 'Notices historiques ; ses feuillets sur la paracha de la semaine (depuis 1942)', open: null,
            story: "Elle enseigne la Bible à l’université et envoie chaque semaine, par courrier, un feuillet d’étude sur la paracha. Elle lit un verset avec Rachi, les autres commentateurs et le Midrach, et pose une question avant de donner la réponse.",
            lesson: "Son métier d’enseignante est une méthode : lire lentement, comparer les commentaires et laisser l’élève chercher avant de lui répondre."
        },
        {
            id: 'steinsaltz', fr: 'Rabbi Adin Steinsaltz', he: 'הרב עדין שטיינזלץ', cat: 'ecrit', job: 'Traducteur et commentateur du Talmud', era: 'moderne', when: 'Jérusalem, 1937-2020', type: 'histoire',
            src: 'Notices historiques ; son édition du Talmud', open: null,
            story: "Il commence en 1965 sa traduction du Talmud en hébreu moderne, avec ponctuation et explications, et l’achève en 2010. Elle est ensuite traduite en anglais et en d’autres langues.",
            lesson: "Le traducteur est le scribe d’aujourd’hui : comme Rabbi Méïr copiait les rouleaux lettre par lettre, il rend le texte accessible à toute une génération."
        }
    ];

    return { CATEGORIES: CATEGORIES, ERAS: ERAS, TYPES: TYPES, FICHES: FICHES };
}));
