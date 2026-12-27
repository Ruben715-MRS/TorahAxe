// =========================================================================
// === « LE SERVICE DE KIPPOUR » : LES RÈGLES ET LES TEXTES (jeu en 3D) ===
// =========================================================================
// La journée du Cohen Gadol à Kippour, au Temple, en six chapitres, de la semaine d'avant jusqu'au soir. Sans écran ici : les étapes, leurs textes, leurs sources, les comptes
// (cinq immersions, dix ablutions) et les petites règles des gestes. Les formes : js/kippurGameScene.js ; l'écran : js/app/kippur-game.js ; le Temple : js/aliyaGameCore.js.
// L'ordre des étapes suit la Michna Yoma et le déroulé d'un siddour de Kippour donné par Ruben (Rav Gabriel Benzaquen, p. 542-573) ; les textes sont écrits pour le jeu.
// Ce qui n'est pas montré : l'abattage et la fin du bouc envoyé au désert sont dits, sans image ; l'aspersion n'est qu'un geste et un compte. Le Nom n'est ni écrit ni prononcé.
//
// À RELIRE PAR UN RAV (notes pour le développeur, jamais affichées) :
//  - cinq lampes, l'encens, puis deux lampes : c'est l'ordre du siddour ; Yoma 14b-15a et 33a discutent de la place de l'encens et du sang du Tamid ;
//  - le bouc et les béliers du Moussaf : la Michna (Yoma 7:3) rapporte Rabbi Éliézer et Rabbi Akiva ; on suit le siddour (le taureau et les sept agneaux le matin, selon Rabbi Akiva) ;
//  - deux supports d'or dans le Saint : c'est l'avis des Sages (Yoma 5:4) ; Rabbi Yéhouda n'en compte qu'un ;
//  - les deux parokhot : avis des Sages (Yoma 5:1) ; Rabbi Yossé n'en compte qu'une ;
//  - l'aspersion des cendres le 3e et le 7e jour : Rabbi Yossé et Rabbi 'Hanina en discutent (Yoma 8a) ; on suit le siddour et le Rambam (Avodat Yom HaKippourim 1:4).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./aliyaGameCore.js'));
    else root.KippurGameCore = factory(root.AliyaGameCore);
}(typeof self !== 'undefined' ? self : this, function (A) {
    'use strict';
    var AX = A.AXIS;

    // Les étapes. `type` :
    //  'tell' on lit, puis un bouton (`act`) ; 'ask' une question (`choices`, la bonne d'abord ; `hes` : leur hébreu), puis on lit ; 'seq' des gestes à remettre dans l'ordre (`items`) ;
    //  'spots' des endroits à toucher dans l'ordre (`spots`) ; 'walk' on marche (`from` : départ, `way` : les points du chemin, `go` : la consigne) ; 'path' on avance tout seul entre les parokhot ;
    //  'change' on change d'habits (`to`, `dip` : avec immersion) ; 'game' un geste (`game`).
    // `view` : la vue (js/app/kippur-game.js) ; `wear` : ce que porte le Cohen Gadol dans le chapitre ; `bow` : le peuple se prosterne après la réponse.
    var CHAPTERS = [
        { id: 'eve', time: 'day', name: 'Les sept jours et la veille', he: 'שִׁבְעַת יָמִים', text: 'Une semaine pour apprendre chaque geste, puis une nuit sans dormir.', end: 'La nuit s’achève et tu as tenu jusqu’au bout. L’aube arrive : la grande journée commence.', steps: [
            { id: 'leave', type: 'tell', view: 'room', title: 'Sept jours avant', he: 'לִשְׁכַּת פַּלְהֶדְרִין', text: 'Tu es le Cohen Gadol. Une semaine avant Kippour, tu quittes ta maison pour une salle du Temple, celle de Palhédrin. Un autre cohen est prêt à te remplacer, au cas où tu ne pourrais pas servir.', ref: 'Yoma 1:1', act: 'M’installer' },
            { id: 'ashes', type: 'ask', view: 'room', title: 'Les cendres de la vache rousse', he: 'מֵי חַטָּאת', ask: 'Par précaution, on t’asperge d’eau mêlée aux cendres de la vache rousse. Quels jours ?', choices: ['Le 3e et le 7e', 'Le 1er et le 2e', 'Le 5e et le 6e'], hint: 'C’est écrit dans la Torah : un jour impair de la semaine, puis le dernier.', text: 'Cette eau rend pur celui qui a touché un mort, même sans le savoir. On ne prend aucun risque : c’est toi qui vas servir pour tout le peuple.', ref: 'Yoma 8a ; Nombres 19:12' },
            { id: 'train', type: 'ask', view: 'court', title: 'Tu t’exerces', he: 'לִהְיוֹת רָגִיל', ask: 'Pendant ces sept jours, à quoi t’exerces-tu ?', choices: ['Au service du Temple', 'Au chant des Lévites', 'À garder les portes'], hint: 'Le jour de Kippour, c’est toi qui feras presque tout.', text: 'Chaque jour, tu fais toi-même les aspersions, l’encens et les lampes. Le jour venu, tes mains sauront.', ref: 'Yoma 1:2' },
            { id: 'sages', type: 'ask', view: 'room', title: 'Les Sages t’enseignent', he: 'קְרָא אַתָּה בְּפִיךָ', ask: 'Des Sages lisent la Torah avec toi. Quel passage ?', choices: ['Le service de Kippour', 'La traversée de la mer', 'La tour de Babel'], hint: 'C’est le service que tu devras suivre pas à pas.', text: 'Ils te disent : « Cohen Gadol, lis toi-même, à haute voix. Peut-être as-tu oublié, ou ne l’as-tu jamais appris. »', ref: 'Yoma 1:3' },
            { id: 'parade', type: 'game', game: 'parade', view: 'gate', title: 'À la porte de l’Est', he: 'שַׁעַר הַמִּזְרָח', ask: 'La veille, au matin, on fait passer les bêtes devant toi. Laquelle est-ce ?', text: 'Des taureaux, des béliers et des agneaux passent, pour que tu les reconnaisses et sois habitué au service.', ref: 'Yoma 1:3' },
            { id: 'goats', type: 'ask', view: 'gate', title: 'Et les boucs ?', he: 'שְׂעִירִים', ask: 'La Michna ne parle pas des boucs. Pourquoi ne pas te les montrer ?', choices: ['Pour ne pas t’attrister', 'Ils sont trop bruyants', 'Ils sont déjà partis'], hint: 'Les boucs sont offerts pour les fautes du peuple : pense à ce que tu ressentirais.', text: 'Les boucs viennent pour les fautes de tout Israël. En les voyant, le Cohen Gadol pourrait se décourager.', ref: 'Yoma 1:3 ; 18a' },
            { id: 'oath', type: 'tell', view: 'attic', time: 'dusk', title: 'La salle d’Avtinas', he: 'בֵּית אַבְטִינָס', text: 'On te mène en haut, là où l’on prépare l’encens, pour t’exercer à le prendre à pleines mains. Les Sages te font jurer : « Ne change rien à ce que nous t’avons dit. » Tu te détournes en pleurant ; eux aussi se détournent et pleurent.', ref: 'Yoma 1:5 ; 19a', act: 'Je suivrai chaque règle' },
            { id: 'night', type: 'game', game: 'awake', view: 'room', time: 'night', title: 'La nuit sans sommeil', he: 'לֵיל כִּפּוּר', ask: 'Tes yeux se ferment… Claque des doigts pour rester éveillé !', text: 'Tu as peu mangé, car un repas lourd endort. On te lit Job, Ezra et les Chroniques. Si tu t’assoupis, de jeunes cohanim claquent des doigts et te font lever, pieds nus sur le marbre froid.', ref: 'Yoma 1:4-7', act: 'Veiller' }
        ] },
        { id: 'gold', time: 'dawn', name: 'L’aube, en or', he: 'בִּגְדֵי זָהָב', text: 'Première immersion, habits d’or, et le service de chaque matin.', end: 'Le service du matin est fait, comme tous les jours. Ce qui vient maintenant n’arrive qu’une fois par an.', steps: [
            { id: 'dawn', type: 'ask', view: 'roof', title: 'L’aube', he: 'בַּרְקַאי', ask: 'Un guetteur monte voir si le jour se lève. Que lui demande-t-on ?', choices: ['Le ciel est-il clair jusqu’à ’Hévron ?', 'Le coq a-t-il chanté ?', 'La lune est-elle couchée ?'], hint: 'On pense à la ville où reposent Avraham, Yits’hak et Yaakov.', text: 'Il répond « Oui ! », et le service peut commencer. Une fois, la clarté de la lune avait trompé tout le monde : depuis, on monte vérifier.', ref: 'Yoma 3:1-2' },
            { id: 'change1', type: 'change', dip: 1, to: 'gold', view: 'bath', title: 'Première immersion', he: 'טְבִילָה רִאשׁוֹנָה', text: 'Un drap de lin est tendu entre le peuple et toi. Tu t’immerges au-dessus de la porte des Eaux : c’est la seule fois, ce jour-là, où tu le fais hors de la partie sainte. Puis tu mets les habits d’or.', ref: 'Yoma 3:3-4 ; 19a' },
            { id: 'clothes', type: 'ask', view: 'gold', title: 'Les habits d’or', he: 'שְׁמוֹנָה בְגָדִים', ask: 'Les autres cohanim portent quatre habits. Et toi, en ce moment ?', choices: ['Huit', 'Quatre', 'Six'], hint: 'Aux quatre habits de tous les cohanim, tu en ajoutes autant.', text: 'La tunique, le pantalon, le turban et la ceinture ; puis le pectoral, l’éphod, le manteau bleu à clochettes et la plaque d’or du front.', ref: 'Yoma 7:5' },
            { id: 'toTamid', type: 'walk', from: [-60, -262, 0], way: [[-36, -262], [-35, -300], [-35, -343], [-54, -345]], go: 'Va au nord de l’autel, où t’attend le premier agneau du jour.' },
            { id: 'corners', type: 'spots', view: 'altarTop', title: 'Le Tamid du matin', he: 'תָּמִיד שֶׁל שַׁחַר', ask: 'Tu commences l’abattage de l’agneau, un autre cohen le termine. À quels coins de l’autel portes-tu le sang ? D’abord au Nord-Est, puis au coin opposé.', spots: [{ name: 'Nord-Est', x: -40, z: -337 }, { name: 'Sud-Ouest', x: -72, z: -305 }, { name: 'Nord-Ouest', x: -72, z: -337 }, { name: 'Sud-Est', x: -40, z: -305 }], count: 2, hint: 'Le soleil se lève à l’Est, du côté de la porte ; le Nord est du côté opposé à la rampe.', text: 'Avec deux coins opposés, on touche les quatre côtés de l’autel. C’est le sacrifice offert chaque matin, tous les jours de l’année.', ref: 'Yoma 3:4 ; Tamid 4:1' },
            { id: 'toLamps', type: 'walk', from: [-56, -345, -1.57], way: [[-74, -343], [-86, AX], [-104, AX], [-122, AX], [-132, AX + 2.8]], go: 'Entre dans le Sanctuaire : les lampes et l’encens t’attendent.' },
            { id: 'five', type: 'ask', view: 'menorah', lit: 5, title: 'Les lampes et l’encens', he: 'חָמֵשׁ נֵרוֹת', ask: 'Tu as arrangé cinq des sept lampes. Que fais-tu avant les deux dernières ?', choices: ['Je brûle l’encens', 'Je change d’habits', 'Je lis la Torah'], hint: 'Regarde le petit autel d’or, au milieu de la salle.', text: 'Cinq lampes, l’encens sur l’autel d’or, puis les deux dernières lampes. On arrange les lampes en deux fois pour que toute la cour reste animée.', ref: 'Yoma 3:4-5 ; 33b' },
            { id: 'wine', type: 'tell', view: 'court', choir: true, title: 'Le vin et les chants', he: 'נִסּוּךְ הַיַּיִן', text: 'Tu montes sur l’autel les parts du Tamid, puis ton offrande de farine, cuite sur une plaque. Quand tu verses le vin, les Lévites se mettent à chanter.', ref: 'Yoma 3:4 ; Tamid 7:3', act: 'Écouter les Lévites' },
            { id: 'moussaf', type: 'ask', time: 'morning', view: 'herd', title: 'Les sacrifices ajoutés', he: 'מוּסָף', ask: 'Kippour a aussi ses sacrifices de fête : un taureau, et combien d’agneaux ?', choices: ['Sept', 'Trois', 'Douze'], hint: 'Autant que de jours dans la semaine.', text: 'Un taureau et sept agneaux sont offerts maintenant, encore en habits d’or.', ref: 'Nombres 29:8 ; Yoma 7:3' }
        ] },
        { id: 'white', time: 'morning', name: 'En blanc', he: 'בִּגְדֵי לָבָן', text: 'Les habits de lin, deux aveux, et le tirage au sort des deux boucs.', end: 'Le sort a parlé, et tu as demandé pardon pour toi et pour les cohanim. Il reste à entrer là où personne n’entre.', steps: [
            { id: 'which', type: 'ask', view: 'gold', title: 'Changer d’habits', he: 'כְּתֹנֶת בַּד', ask: 'Le service propre à Kippour commence, celui du Saint des saints. Que vas-tu porter ?', choices: ['Du lin blanc tout simple', 'Les habits d’or', 'Un manteau de roi'], hint: 'On ne demande pas pardon couvert d’or : l’or rappelle le veau d’or.', text: 'Quatre habits de lin blanc, sans or. À chaque passage de l’or au blanc, ou du blanc à l’or, il faut une immersion et deux ablutions des mains et des pieds.', ref: 'Lévitique 16:4 ; Yoma 3:6 ; Roch Hachana 26a' },
            { id: 'change2', type: 'change', dip: 2, to: 'white', view: 'bath', title: 'Deuxième immersion', he: 'בֵּית הַפַּרְוָה', text: 'Cette fois, tu es dans la partie sainte, à la salle de Parva. Le drap de lin est encore tendu entre le peuple et toi.', ref: 'Yoma 3:6' },
            { id: 'toBull', type: 'walk', from: [-54, -372, 0], way: [[-58, -354], [-69.5, -343]], go: 'Ton taureau t’attend, entre l’oulam et l’autel.' },
            { id: 'vidui1', type: 'ask', view: 'bull', title: 'Le premier vidouï', he: 'וִדּוּי', ask: 'Tu poses tes deux mains sur ton taureau et tu avoues les fautes. Lesquelles ?', choices: ['Les miennes et celles de ma maison', 'Celles des cohanim', 'Celles de tout Israël'], hint: 'On commence par soi-même et par ses proches.', text: 'Ce taureau, tu l’as payé toi-même. Avant de demander pardon pour les autres, on le demande pour soi.', ref: 'Yoma 3:8 ; Lévitique 16:6' },
            { id: 'bow', type: 'ask', view: 'people', bow: true, title: 'Le peuple se prosterne', he: 'בָּרוּךְ שֵׁם', ask: 'Dans ta prière, tu prononces le Nom de Hachem. Que répond le peuple ?', choices: ['Béni soit le Nom de Son règne glorieux, à jamais', 'Amen', 'Halleluya'], hes: ['בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד', 'אָמֵן', 'הַלְלוּיָהּ'], hint: 'C’est la phrase qu’on dit tout bas après le Chéma, et à haute voix à Kippour.', text: 'Cohanim et peuple s’agenouillent et tombent sur leur face. Tu termines le Nom en même temps qu’eux, puis tu leur dis : « Vous serez purs. »', ref: 'Yoma 6:2 ; 3:8' },
            { id: 'toGoats', type: 'walk', from: [-69.5, -344, 1.57], way: [[-56, -346], [-38, -343.5]], go: 'Va à l’est de la cour, au nord de l’autel : deux boucs y attendent.' },
            { id: 'twins', type: 'ask', view: 'goats', title: 'Les deux boucs', he: 'שְׁנֵי שְׂעִירִים', ask: 'Comment choisit-on ces deux boucs ?', choices: ['Pareils, achetés ensemble', 'Un grand et un petit', 'Un noir et un blanc'], hint: 'Rien ne doit les distinguer avant le tirage au sort.', text: 'Même aspect, même taille, même prix, achetés ensemble. À ta droite se tient ton adjoint, le segan ; à ta gauche, le chef de la famille de service.', ref: 'Yoma 6:1 ; 3:9' },
            { id: 'lots', type: 'game', game: 'lots', view: 'urn', title: 'Le tirage au sort', he: 'גּוֹרָלוֹת', ask: 'Deux sorts en or sont dans l’urne. Plonge les deux mains et sors-les d’un coup !', text: 'Tu poses chaque sort sur le bouc qui est de son côté, et tu dis : « Pour Hachem, une offrande pour la faute. » Le peuple répond « Baroukh chem ».', ref: 'Yoma 3:9 ; 4:1', act: 'Plonger les mains' },
            { id: 'ribbon', type: 'ask', view: 'goats', ribbon: true, title: 'Le ruban rouge', he: 'לָשׁוֹן שֶׁל זְהוֹרִית', ask: 'Tu noues un ruban de laine rouge à chaque bouc. Où, pour celui qui partira au désert ?', choices: ['À la tête', 'Au cou', 'À la patte'], hint: 'L’autre bouc le porte au cou : il ne faut pas les confondre.', text: 'Le bouc du désert le porte à la tête, entre les cornes, et on le tourne vers la porte par où il sortira. Celui de Hachem le porte au cou.', ref: 'Yoma 4:2' },
            { id: 'vidui2', type: 'ask', view: 'bull', bow: true, title: 'Le deuxième vidouï', he: 'בְּנֵי אַהֲרֹן', ask: 'Tu reviens poser les mains sur ton taureau. Pour qui demandes-tu pardon, cette fois ?', choices: ['Moi, ma maison et les cohanim', 'Les rois d’Israël', 'Les Lévites'], hint: 'Le cercle s’élargit : après ta maison, ta grande famille, les descendants d’Aharon.', text: 'Une fois pardonné toi-même, tu peux demander pardon pour les autres. Le peuple se prosterne encore : « Baroukh chem kevod malkhouto léolam vaed. »', ref: 'Yoma 4:2 ; 43b' }
        ] },
        { id: 'holy', time: 'morning', name: 'Le Saint des saints', he: 'קֹדֶשׁ הַקֳּדָשִׁים', text: 'Les braises, l’encens, la fumée, et les aspersions à compter sans erreur.', end: 'Tu es entré et ressorti en paix du lieu le plus saint du monde. Dehors, tout le peuple attend.', steps: [
            { id: 'coals', type: 'spots', view: 'coals', title: 'Les braises', he: 'גַּחֲלֵי אֵשׁ', ask: 'On a recueilli le sang de ton taureau, et un cohen le remue pour qu’il ne fige pas. Monte sur l’autel : quelles braises prends-tu ?', spots: [{ name: 'Rouges, sans flamme', x: -53, z: -312.5 }, { name: 'En flammes', x: -56, z: -322 }, { name: 'Déjà noires', x: -64, z: -311 }], count: 1, hint: 'Ni éteintes, ni en feu : la Torah dit « des braises de feu ».', text: 'Tu écartes les charbons et tu prends au cœur du bûcher. Ta pelle d’or rouge est plus légère que d’habitude, avec un long manche : on veut t’éviter la fatigue.', ref: 'Yoma 4:3-4 ; Lévitique 16:12' },
            { id: 'handful', type: 'game', game: 'handful', view: 'incense', title: 'Une double poignée', he: 'מְלֹא חָפְנָיו', ask: 'Garde le doigt appuyé pour remplir tes deux mains d’encens. Ni trop, ni trop peu !', text: 'Des poignées ni rases, ni débordantes, mais pleines. C’est l’un des gestes les plus difficiles du Temple. Ensuite, la pelle dans la main droite, la cuillère dans la gauche.', ref: 'Yoma 5:1 ; 47b-48b' },
            { id: 'toVeil', type: 'walk', hold: 'pan', from: [-73, -345, -1.57], way: [[-75, -343], [-88, AX], [-104, AX], [-122, AX], [-134, AX + 2.8], [-152.5, AX + 2.8]], go: 'Traverse le Sanctuaire jusqu’aux parokhot, avec les braises et l’encens.' },
            { id: 'between', type: 'path', hold: 'pan', title: 'Entre les deux parokhot', he: 'בֵּין הַפָּרֹכוֹת', text: 'Deux grands rideaux, à une coudée l’un de l’autre. Le premier s’ouvre au sud, le second au nord. Personne d’autre que toi n’est dans la maison.', ref: 'Yoma 5:1 ; Lévitique 16:17', act: 'Entrer' },
            { id: 'smoke', type: 'ask', view: 'inner', hold: 'pan', burn: true, title: 'La fumée de l’encens', he: 'עֲנַן הַקְּטֹרֶת', ask: 'Tu poses la pelle sur la pierre et tu reprends l’encens dans tes mains. Comment le mets-tu sur les braises ?', choices: ['En tas, loin de moi', 'En l’éparpillant partout', 'En tas, près de moi'], hint: 'En tas, la fumée monte lentement. Et il faut éviter de se brûler !', text: 'Tu l’entasses vers l’ouest, loin de toi. L’arche n’est plus là depuis le premier Temple : la pelle est posée sur la pierre de fondation. Peu à peu, la maison se remplit de fumée.', ref: 'Yoma 5:1-2 ; 52b' },
            { id: 'back', type: 'ask', view: 'inner', smoke: true, title: 'La sortie', he: 'דֶּרֶךְ כְּנִיסָתוֹ', ask: 'La fumée remplit la maison. Comment ressors-tu ?', choices: ['À reculons', 'En courant', 'Par une autre porte'], hint: 'On ne tourne pas le dos à un lieu si saint.', text: 'Tu refais le même chemin, le visage toujours tourné vers la place de l’arche.', ref: 'Yoma 5:1 ; 52b-53a' },
            { id: 'prayer', type: 'ask', view: 'veil', title: 'Une courte prière', he: 'תְּפִלָּה קְצָרָה', ask: 'Dans le Saint, tu dis une prière. Pourquoi est-elle si courte ?', choices: ['Pour ne pas inquiéter le peuple', 'Parce que tu es fatigué', 'Parce que la nuit tombe'], hint: 'Dehors, on ne sait pas si tu es encore en vie.', text: 'Tu demandes une année de pluie, que chacun ait de quoi vivre sans dépendre des autres, et que la royauté ne quitte pas Yéhouda.', ref: 'Yoma 5:1 ; 53b' },
            { id: 'count1', type: 'game', game: 'count', learn: true, view: 'inner', hold: 'bowl', smoke: true, title: 'Le compte', he: 'אַחַת וְאַחַת', ask: 'Tu reviens avec le sang du taureau : une aspersion vers le haut, sept vers le bas. Compte à haute voix !', text: 'Une vers le haut, sept vers le bas. On redit « une » à chaque fois, pour ne jamais se tromper. Puis tu poses le récipient sur un support d’or, dans le Saint.', ref: 'Yoma 5:3 ; 55a' },
            { id: 'count2', type: 'game', game: 'count', view: 'inner', hold: 'bowl', smoke: true, title: 'Le bouc de Hachem', he: 'שָׂעִיר לַה׳', ask: 'Tu ressors pour le bouc de Hachem, puis tu reviens. Même geste, même compte.', text: 'Le taureau était pour toi et les cohanim. Ce bouc est pour tout le peuple. Tu poses son récipient sur un second support d’or.', ref: 'Yoma 5:4' },
            { id: 'count3', type: 'game', game: 'count', view: 'veil', hold: 'bowl', title: 'Devant la parokhet', he: 'כְּנֶגֶד הָאָרוֹן', ask: 'Maintenant depuis le Saint, face au rideau, là où se tenait l’arche. Une vers le haut, sept vers le bas.', text: 'D’abord avec le sang du taureau, puis avec celui du bouc : à chaque fois, une et sept. Ensuite, tu mélanges les deux.', ref: 'Yoma 5:4' },
            { id: 'horns', type: 'spots', view: 'goldAltar', title: 'L’autel d’or', he: 'מִזְבַּח הַזָּהָב', ask: 'Tu fais le tour de l’autel d’or, coin par coin, en partant du Nord-Est. Tu continues par le Nord-Ouest…', spots: [{ name: 'Nord-Est', x: 0.5, z: -0.5 }, { name: 'Nord-Ouest', x: -0.5, z: -0.5 }, { name: 'Sud-Ouest', x: -0.5, z: 0.5 }, { name: 'Sud-Est', x: 0.5, z: 0.5 }], count: 4, hint: 'Continue le tour dans le même sens, sans traverser.', text: 'Nord-Est, Nord-Ouest, Sud-Ouest, Sud-Est. Puis sept aspersions sur le dessus, là où l’or est dégagé. Le reste est versé au pied de l’autel de la cour, à l’ouest.', ref: 'Yoma 5:5-6' }
        ] },
        { id: 'scapegoat', time: 'day', name: 'Le bouc et la lecture', he: 'שָׂעִיר לַעֲזָאזֵל', text: 'Un aveu pour tout Israël, des signaux de tour en tour, et la lecture de la Torah.', end: 'Le bouc est arrivé au désert et le peuple a entendu la Torah. Il reste à finir la journée.', steps: [
            { id: 'vidui3', type: 'ask', view: 'lastGoat', bow: true, ribbon: true, title: 'Le troisième vidouï', he: 'עַמְּךָ בֵּית יִשְׂרָאֵל', ask: 'Tu poses les deux mains sur le bouc du désert. Pour qui demandes-tu pardon ?', choices: ['Pour tout Israël', 'Pour les cohanim seuls', 'Pour Jérusalem'], hint: 'Le cercle s’est élargi deux fois. Il ne reste plus que tout le monde.', text: '« Hachem, Ton peuple, la maison d’Israël, a commis des fautes devant Toi… Pardonne, je T’en prie ! » Et tout le peuple se prosterne une dernière fois.', ref: 'Yoma 6:2' },
            { id: 'guide', type: 'ask', view: 'road', title: 'Le départ', he: 'אִישׁ עִתִּי', ask: 'Un homme désigné la veille emmène le bouc. Combien de cabanes l’attendent sur la route ?', choices: ['Dix', 'Trois', 'Quarante'], hint: 'Autant que de Paroles au Sinaï.', text: 'À chaque cabane, on lui propose à manger et à boire, au cas où il serait trop faible, et on l’accompagne jusqu’à la suivante. La route est longue de douze milles.', ref: 'Yoma 6:3-5 ; Lévitique 16:21' },
            { id: 'cliff', type: 'tell', view: 'road', title: 'Au bout du désert', he: 'הַמִּדְבָּרָה', text: 'Arrivé seul à la falaise, l’homme partage le ruban rouge : une moitié sur le rocher, une moitié entre les cornes. Le bouc ne reviendra pas : il emporte avec lui les fautes du peuple.', ref: 'Yoma 6:6 ; Lévitique 16:22', act: 'Attendre le signal' },
            { id: 'flags', type: 'game', game: 'flags', view: 'towers', title: 'De tour en tour', he: 'מְנִיפִין בְּסוּדָרִין', ask: 'Le bouc est au désert ! Fais passer la nouvelle : touche chaque guetteur dès qu’il voit le signal.', text: 'Des guetteurs agitent des étoffes, l’un après l’autre, jusqu’au Temple. C’est ainsi que tu sais que tu peux continuer le service.', ref: 'Yoma 6:8' },
            { id: 'wool', type: 'ask', view: 'court', title: 'La laine rouge', he: 'כַּשֶּׁלֶג יַלְבִּינוּ', ask: 'Rabbi Yichmaël connaît un autre signe : une laine rouge, à la porte du Sanctuaire. Que devient-elle ?', choices: ['Elle blanchit', 'Elle brûle', 'Elle devient bleue'], hint: 'Pense à la couleur de la neige, chez Isaïe.', text: '« Si vos fautes sont comme l’écarlate, elles deviendront blanches comme la neige. »', ref: 'Yoma 6:8 ; Isaïe 1:18' },
            { id: 'toRead', type: 'walk', from: [-37.5, AX + 1, 1.57], way: [[-33, AX], [-20, AX], [0, AX], [24, AX]], go: 'Descends dans la cour des femmes : le peuple t’attend pour la lecture.' },
            { id: 'scroll', type: 'seq', view: 'reading', title: 'Le Séfer Torah', he: 'סֵפֶר תּוֹרָה', ask: 'Le rouleau passe de main en main avant d’arriver à toi. Qui le reçoit ?', items: ['Le ’hazan de la synagogue', 'Le chef de la synagogue', 'Le segan, ton adjoint', 'Toi, le Cohen Gadol'], hint: 'Du moins élevé au plus élevé.', text: 'Tu le reçois debout et tu lis debout : le service de Kippour, puis « Mais le dix de ce mois ». Tu peux porter le lin blanc, ou une robe blanche à toi.', ref: 'Yoma 7:1 ; Lévitique 16 ; 23:27' },
            { id: 'heart', type: 'ask', view: 'reading', title: 'Par cœur', he: 'וּבֶעָשׂוֹר', ask: 'Le troisième passage est loin dans le rouleau, dans les Nombres. Tu le récites par cœur. Pourquoi ?', choices: ['Pour ne pas faire attendre le peuple', 'Parce que la page est déchirée', 'Pour montrer que tu sais tout'], hint: 'Rouler un Séfer Torah jusqu’au bon endroit prend du temps.', text: 'Tu refermes le rouleau, tu le serres contre toi et tu dis : « Il y est écrit plus que ce que je vous ai lu. »', ref: 'Yoma 7:1 ; 70a ; Nombres 29:7' },
            { id: 'eight', type: 'ask', view: 'reading', title: 'Les bénédictions', he: 'שְׁמוֹנֶה בְרָכוֹת', ask: 'Combien de bénédictions dis-tu après la lecture ?', choices: ['Huit', 'Deux', 'Dix-huit'], hint: 'Autant que de jours de ’Hanouka.', text: 'Sur la Torah, le service, le remerciement, le pardon, le Sanctuaire, Israël, les cohanim et le reste de la prière.', ref: 'Yoma 7:1' }
        ] },
        { id: 'evening', time: 'after', name: 'La fin du jour', he: 'בְּצֵאתוֹ בְשָׁלוֹם', text: 'Trois changements d’habits, les lampes du soir, et le retour en fête.', end: 'Tu es sorti en paix du Sanctuaire. Tout le peuple t’accompagne jusque chez toi, et tu fais une fête pour tes amis.', verse: { he: 'אֱמֶת מַה נֶּהְדָּר הָיָה כֹּהֵן גָּדוֹל בְּצֵאתוֹ בְשָׁלוֹם מִן הַקֹּדֶשׁ', text: 'Vraiment, qu’il était splendide, le Cohen Gadol, quand il sortait en paix du lieu saint !', source: 'Prière de Moussaf de Kippour' }, steps: [
            { id: 'change3', type: 'change', dip: 3, to: 'gold', view: 'bath', title: 'Troisième immersion', he: 'טְבִילָה שְׁלִישִׁית', text: 'Tu quittes le lin blanc et tu remets les habits d’or, pour les derniers sacrifices.', ref: 'Yoma 7:3' },
            { id: 'rams', type: 'tell', view: 'rams', title: 'Les deux béliers', he: 'אֵילוֹ וְאֵיל הָעָם', text: 'Tu offres ton bélier et celui du peuple, le bouc de la fête, puis le Tamid de l’après-midi. Tout ce qui reste à faire dehors est fait.', ref: 'Yoma 7:3 ; Lévitique 16:24', act: 'Continuer le service' },
            { id: 'again', type: 'ask', view: 'gold', title: 'Encore en blanc', he: 'הַכַּף וְהַמַּחְתָּה', ask: 'Tu dois retourner une dernière fois dans le Saint des saints, en blanc. Qu’y as-tu laissé ?', choices: ['La cuillère et la pelle', 'Le Séfer Torah', 'La couronne d’or'], hint: 'Tu les tenais dans tes mains, le matin, entre les parokhot.', text: 'La pelle est restée sur la pierre, avec l’encens. Il faut les reprendre, et pour entrer là-bas, seul le lin blanc convient.', ref: 'Yoma 7:4' },
            { id: 'change4', type: 'change', dip: 4, to: 'white', view: 'bath', title: 'Quatrième immersion', he: 'טְבִילָה רְבִיעִית', text: 'De l’or au blanc, une dernière fois.', ref: 'Yoma 7:4' },
            { id: 'fetch', type: 'path', title: 'La dernière entrée', he: 'קֹדֶשׁ הַקֳּדָשִׁים', text: 'Tu repasses entre les parokhot. La fumée s’est dissipée, les braises sont éteintes. Après toi, plus personne n’entrera ici avant un an.', ref: 'Yoma 7:4', act: 'Entrer' },
            { id: 'take', type: 'tell', view: 'inner', title: 'La pelle et la cuillère', he: 'הַכַּף וְהַמַּחְתָּה', text: 'Tu les reprends, et tu ressors à reculons, comme le matin.', ref: 'Yoma 7:4', act: 'Les reprendre' },
            { id: 'change5', type: 'change', dip: 5, to: 'gold', view: 'bath', title: 'Cinquième immersion', he: 'טְבִילָה חֲמִישִׁית', text: 'C’est la dernière immersion. Tu remets les habits d’or pour le service du soir.', ref: 'Yoma 7:4' },
            { id: 'toEvening', type: 'walk', lit: 0, from: [-80, AX, -1.57], way: [[-104, AX], [-122, AX], [-132, AX + 2.8]], go: 'Le soir tombe. Entre allumer les lampes.' },
            { id: 'lamps', type: 'game', game: 'lamps', view: 'menorah', title: 'L’encens et les lampes du soir', he: 'קְטֹרֶת וְנֵרוֹת', ask: 'Tu as brûlé l’encens du soir sur l’autel d’or. Allume maintenant les sept lampes.', text: 'Le Sanctuaire brille à nouveau : la journée du service est finie.', ref: 'Yoma 7:4', act: 'Allumer une lampe' },
            { id: 'total', type: 'ask', view: 'court', title: 'Le compte du jour', he: 'חָמֵשׁ וְעֶשֶׂר', ask: 'Tu vas faire ta dernière ablution. Combien d’immersions et d’ablutions en tout ?', choices: ['5 immersions, 10 ablutions', '3 immersions, 6 ablutions', '7 immersions, 7 ablutions'], hint: 'Regarde les compteurs, en haut de l’écran.', text: 'Cinq immersions et dix ablutions des mains et des pieds : chaque changement d’habits compte pour une immersion et deux ablutions.', ref: 'Yoma 3:3 ; 32a' },
            { id: 'change6', type: 'change', to: 'own', view: 'bath', title: 'Tes habits à toi', he: 'בִּגְדֵי עַצְמוֹ', text: 'Une dernière ablution, tu quittes l’or, et on t’apporte tes propres habits.', ref: 'Yoma 7:4' }
        ] }
    ];

    // Changer d'habits. L'ordre : ablution (avec les habits du service d'avant), se déshabiller, s'immerger, s'essuyer, s'habiller, ablution (Yoma 3:4, 3:6, 7:3-4).
    // La première fois, il quitte ses propres habits : pas d'ablution avant. À la fin, il remet ses propres habits : une ablution avant, sans immersion ni ablution après.
    var MOVES = [{ id: 'wash', name: 'L’ablution des mains et des pieds' }, { id: 'off', name: 'Enlever ses habits' }, { id: 'dip', name: 'S’immerger' }, { id: 'dry', name: 'S’essuyer' }, { id: 'on', name: 'Mettre les nouveaux habits' }];
    var MOVE_HINTS = { wash: 'On ne touche pas aux habits du service sans se laver les mains et les pieds.', off: 'Avant l’eau, il faut quitter ses habits.', dip: 'C’est le moment de l’eau.', dry: 'Tu es encore mouillé !', on: 'On t’apporte les nouveaux habits.' };
    function changeMoves(s) { return s.dip === 1 ? ['off', 'dip', 'dry', 'on', 'wash'] : s.dip ? ['wash', 'off', 'dip', 'dry', 'on', 'wash'] : ['wash', 'off', 'on']; }

    // « Une, une et une, une et deux… une et sept » (Yoma 5:3).
    var COUNT = ['Une', 'Une et une', 'Une et deux', 'Une et trois', 'Une et quatre', 'Une et cinq', 'Une et six', 'Une et sept'].map(function (n) { return { name: n }; });
    var COUNT_HE = ['אַחַת', 'אַחַת וְאַחַת', 'אַחַת וּשְׁתַּיִם', 'אַחַת וְשָׁלֹשׁ', 'אַחַת וְאַרְבַּע', 'אַחַת וְחָמֵשׁ', 'אַחַת וָשֵׁשׁ', 'אַחַת וָשֶׁבַע'];
    COUNT.forEach(function (c, k) { c.he = COUNT_HE[k]; });
    var PARADE = [{ id: 'bull', name: 'Un taureau', he: 'פַּר' }, { id: 'ram', name: 'Un bélier', he: 'אַיִל' }, { id: 'lamb', name: 'Un agneau', he: 'כֶּבֶשׂ' }];
    var LOTS = [{ id: 'hachem', name: 'Pour Hachem', he: 'לַה׳' }, { id: 'azazel', name: 'Pour Azazel', he: 'לַעֲזָאזֵל' }];
    var TOWERS = 6;

    // --- La partie ----------------------------------------------------------------------------------------------------------------------------------------
    // `phase` : 'do' (la question, le geste ou la marche), 'show' (on lit), 'done'. `k` : où l'on en est dans une suite de gestes. `clean` : aucune faute à cette étape.
    function shuffle(list, rng) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function scored(s) { return s.type !== 'tell' && s.type !== 'walk' && s.type !== 'path' && s.game !== 'lamps' && !(s.game === 'count' && !s.learn); }
    function createGame(chapter, rng) { var g = { chapter: chapter, i: -1, rng: rng || Math.random, results: [], phase: 'show', k: 0, clean: true, choices: [] }; next(g); return g; }
    function step(g) { return CHAPTERS[g.chapter].steps[g.i] || null; }
    // Les réponses proposées à ce moment de l'étape (des numéros, ou des noms de gestes).
    function deal(g) {
        var s = step(g), some = function (right, others) { return shuffle([right].concat(shuffle(others, g.rng).slice(0, 2)), g.rng); }, ids = function (n) { return Array.from({ length: n }, function (_, k) { return k; }); };
        if (s.type === 'ask') g.choices = shuffle(ids(s.choices.length), g.rng);
        else if (s.type === 'seq') g.choices = g.k ? g.choices.filter(function (c) { return c >= g.k; }) : shuffle(ids(s.items.length), g.rng);
        else if (s.type === 'spots') g.choices = ids(s.spots.length).filter(function (c) { return c >= g.k; });
        else if (s.type === 'change') g.choices = changeMoves(s).indexOf('dip') < 0 ? ['wash', 'off', 'on'] : MOVES.map(function (m) { return m.id; });
        else if (s.game === 'parade') { if (!g.k) g.line = shuffle([0, 1, 2], g.rng); g.choices = [0, 1, 2]; }
        else if (s.game === 'count' && s.learn) g.choices = some(g.k, [g.k - 1, g.k + 1, g.k + 2, g.k - 2].filter(function (c) { return c >= 0 && c < COUNT.length; }));
        else if (s.game === 'lots') g.side = g.rng() < 0.5 ? 'right' : 'left';
        else g.choices = [];
    }
    // Combien de gestes justes pour finir l'étape, et le geste attendu maintenant.
    function length(s) { return s.type === 'seq' ? s.items.length : s.type === 'spots' ? s.count : s.type === 'change' ? changeMoves(s).length : s.game === 'parade' ? 3 : s.game === 'count' ? COUNT.length : s.game === 'flags' ? TOWERS : s.game === 'lamps' ? 7 : 1; }
    function wanted(g) { var s = step(g); return s.type === 'change' ? changeMoves(s)[g.k] : s.game === 'parade' ? g.line[g.k] : s.game === 'lots' ? g.side : s.type === 'ask' ? 0 : g.k; }
    // Une réponse ou un geste : 'wrong', 'more' (juste, il en reste), 'right' (l'étape est finie), ''.
    function answer(g, id) {
        var s = step(g);
        if (!s || g.phase !== 'do') return '';
        if (s.type === 'tell' || s.type === 'walk' || s.type === 'path' || s.game === 'awake' || s.game === 'handful') return finish(g);
        if (id !== wanted(g)) { g.clean = false; if (s.type === 'ask') g.choices = g.choices.filter(function (c) { return c !== id; }); return 'wrong'; }
        g.k += 1;
        if (g.k >= length(s)) return finish(g);
        deal(g);
        return 'more';
    }
    function finish(g) { var s = step(g); if (scored(s)) g.results.push({ id: s.id, right: g.clean }); g.phase = 'show'; return 'right'; }
    function miss(g) { g.clean = false; }
    function next(g) {
        if (g.phase !== 'show') return false;
        g.i += 1; g.k = 0; g.clean = true;
        if (!step(g)) { g.phase = 'done'; return true; }
        g.phase = 'do';
        deal(g);
        return true;
    }
    function found(g) { return g.results.filter(function (r) { return r.right; }).length; }
    function total(chapter) { return CHAPTERS[chapter].steps.filter(scored).length; }

    // Les compteurs de la journée : ce qui est fait avant cette étape, et dans l'étape en cours.
    function counts(chapter, i, k) {
        var out = { dips: 0, washes: 0 };
        CHAPTERS.forEach(function (c, n) { c.steps.forEach(function (s, q) {
            if (s.type !== 'change' || n > chapter || n === chapter && q > i) return;
            var done = changeMoves(s).slice(0, n === chapter && q === i ? k : 9);
            out.dips += done.filter(function (m) { return m === 'dip'; }).length; out.washes += done.filter(function (m) { return m === 'wash'; }).length;
        }); });
        return out;
    }
    // Les habits portés à cette étape. Entre « enlever » et « mettre », on ne voit que le drap de lin.
    function wear(chapter, i, k) {
        var now = 'own';
        CHAPTERS.forEach(function (c, n) { c.steps.forEach(function (s, q) { if (s.type === 'change' && (n < chapter || n === chapter && (q < i || q === i && k >= changeMoves(s).lastIndexOf('on') + 1))) now = s.to; }); });
        return now;
    }

    // La nuit : `level` (1 bien éveillé, 0 endormi) baisse toujours un peu plus vite ; `left` : les secondes qui restent avant l'aube.
    var NIGHT = 24, SNAP = 0.24;
    function night() { return { level: 0.8, left: NIGHT, dozed: 0 }; }
    function awake(n, dt, snap) {
        var speed = 0.13 + 0.1 * (1 - n.left / NIGHT), level = Math.min(1, n.level - speed * dt + (snap ? SNAP : 0)), dozed = level <= 0;
        return { level: dozed ? 0.5 : level, left: Math.max(0, n.left - dt), dozed: n.dozed + (dozed ? 1 : 0) };
    }
    // La poignée d'encens : ni rase, ni débordante, mais pleine (Yoma 48a).
    var FULL = [0.68, 0.86];
    function handful(level) { return level < FULL[0] ? 'low' : level > FULL[1] ? 'high' : 'good'; }

    // Se laisser guider : le prochain point du chemin. `n` : le point visé (il ne revient jamais en arrière).
    function guide(p, way, n) {
        while (n < way.length - 1 && Math.hypot(way[n][0] - p.x, way[n][1] - p.z) < 2) n += 1;
        return n;
    }
    function arrived(p, way) { var e = way[way.length - 1]; return Math.hypot(e[0] - p.x, e[1] - p.z) < 1.6; }

    return { CHAPTERS: CHAPTERS, MOVES: MOVES, MOVE_HINTS: MOVE_HINTS, COUNT: COUNT, PARADE: PARADE, LOTS: LOTS, TOWERS: TOWERS, FULL: FULL, NIGHT: NIGHT,
        changeMoves: changeMoves, createGame: createGame, step: step, length: length, wanted: wanted, answer: answer, miss: miss, next: next, found: found, total: total, scored: scored, counts: counts, wear: wear,
        night: night, awake: awake, handful: handful, guide: guide, arrived: arrived };
}));
