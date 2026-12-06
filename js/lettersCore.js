// =========================================================================
// === TORAHAXE — LIRE L'HÉBREU : LES LETTRES, LES LEÇONS ET LES JEUX DE RECONNAISSANCE (pur, sans DOM, testé) ===
// =========================================================================
// Pour qui ne lit pas encore l'alphabet hébraïque. Deux usages, une seule source de données :
//  - l'écran d'apprentissage « Lire l'hébreu » (Étude, « Autour des textes ») : cinq leçons, qui font passer des six premières lettres aux 22 lettres, puis aux lettres à deux sons et aux
//    cinq lettres finales. Chaque leçon est une suite de cartes variées (fiche de lettre, lettres qui se ressemblent, trouver la lettre, associer le son, trouver l'intrus,
//    associer les paires, lire un mot) : `lessonCards` les construit ;
//  - le jeu « Lettres et lecture » (Jouer, « Hébreu et araméen ») : deux formats qui ne sont pas des questions à choix multiples, les paires (lettre ↔ nom) et l'intrus (la lettre
//    qui ressemble à toutes les autres sans en être une, parmi douze).
// La TRANSCRIPTION est celle du français (« ch » pour ש, « kh » pour כ sans point, « ts » pour צ). Elle suit le rite des réglages là où il change la lecture d'une LETTRE ISOLÉE : le tav
// sans point se lit « t » chez les séfarades et « s » chez les ashkénazes (Tav, Sav), le vav s'appelle Vav ou Vov, le 'het et le ayin se disent de la gorge ou plus doucement. Les noms des
// autres lettres varient un peu d'une communauté à l'autre (Bet, Beis…) : un seul nom est donné, le plus répandu en français.
// Pas de DOM, pas de localStorage. Contenu de grammaire et de prononciation écrit à la main : **à relire par une personne compétente**.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'));
    else root.LettersCore = factory(root.QuizCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz) {
    'use strict';

    // --- Les lettres ---------------------------------------------------------------------------------------------------------------------------
    // ch : la lettre ; name : son nom ; tr : la transcription ('' : pas de son propre) ; trAsh, nameAsh : la variante ashkénaze, quand elle diffère ; lesson : la leçon où elle est
    // présentée ; note : ce qu'il faut savoir d'elle (une phrase) ; dagesh : { tr, trNo } pour les lettres à deux sons ; final : la lettre ordinaire dont c'est la forme de fin de mot.
    var LETTERS = [
        // Leçon 1 : six lettres de forme bien distincte, au son qui ne change pas.
        { ch: 'ל', name: 'Lamed', tr: 'l', lesson: 1, note: 'La plus haute de toutes : elle dépasse au-dessus de la ligne.' },
        { ch: 'מ', name: 'Mem', tr: 'm', lesson: 1, note: 'Une forme fermée en bas : à l\'intérieur d\'un mot. En fin de mot, elle change de forme (leçon 5).' },
        { ch: 'ש\u05C1', name: 'Chin', tr: 'ch', lesson: 1, note: 'Trois branches. Le point sur la branche de droite (שׁ) : « ch ». Dans un texte sans points, on devine le son d\'après le mot.' },
        { ch: 'י', name: 'Yod', tr: 'y', lesson: 1, note: 'La plus petite de toutes, comme une virgule en haut. Au début d\'une syllabe elle se lit « y » ; ailleurs, c\'est souvent un « i » (חי : « haï »).' },
        { ch: 'ס', name: 'Samekh', tr: 's', lesson: 1, note: 'Un cercle fermé, comme un « o » carré.' },
        { ch: 'ק', name: 'Kof', tr: 'k', lesson: 1, note: 'Une jambe qui descend sous la ligne. Même son que le Kaf à point : « k ».' },
        // Leçon 2
        { ch: 'ר', name: 'Rech', tr: 'r', lesson: 2, note: 'Arrondie en haut à droite. À ne pas confondre avec le Dalet, qui a un angle droit.' },
        { ch: 'ד', name: 'Dalet', tr: 'd', lesson: 2, note: 'Un angle droit en haut à droite, avec une petite pointe qui dépasse.' },
        { ch: 'ו', name: 'Vav', nameAsh: 'Vov', tr: 'v', lesson: 2, note: 'Un simple trait vertical, avec un crochet en haut. Au milieu d\'un mot, elle est souvent une voyelle (« o » ou « ou ») : אוֹר se lit « or ».' },
        { ch: 'ז', name: 'Zayin', tr: 'z', lesson: 2, note: 'Un trait vertical surmonté d\'un petit trait horizontal : comme un T un peu penché.' },
        { ch: 'א', name: 'Alef', tr: '', lesson: 2, note: 'Alef ne fait pas de son par elle-même : elle porte la voyelle qu\'on lui met (a, é, o…).' },
        { ch: 'ה', name: 'Hé', tr: 'h', lesson: 2, note: 'Un « h » soufflé. À la fin d\'un mot, elle est souvent muette et sert de voyelle (« a » ou « é » : שָׁרָה : « Sara »).' },
        // Leçon 3
        { ch: 'ג', name: 'Guimel', tr: 'g', lesson: 3, note: 'Toujours dur, comme dans « gare ». Un pied à gauche, qui se courbe.' },
        { ch: 'נ', name: 'Noun', tr: 'n', lesson: 3, note: 'Un pied qui part vers la gauche, plus bas que celui du Guimel. En fin de mot, elle change de forme (leçon 5).' },
        { ch: 'ח', name: '\'Het', tr: '\'h', lesson: 3, note: 'Un « h » rauque, de la gorge (comme le « j » espagnol de jota). Une arche fermée, avec deux jambes.' },
        { ch: 'ת', name: 'Tav', nameAsh: 'Sav', tr: 't', trAsh: 's', lesson: 3, note: 'Comme le \'Het, mais avec un petit pied à gauche. Au début d\'un mot, elle se lit « t » partout. Ailleurs, sans point, les séfarades disent « t » et les ashkénazes « s ».' },
        { ch: 'ט', name: 'Tet', tr: 't', lesson: 3, note: 'Une forme ronde, ouverte en haut, avec un creux qui rentre à l\'intérieur. Même son que le Tav séfarade : « t ».' },
        { ch: 'ע', name: 'Ayin', tr: '', lesson: 3, note: 'Une lettre de gorge. Les séfarades la prononcent du fond de la gorge ; les ashkénazes n\'entendent que la voyelle qu\'elle porte.' },
        // Leçon 4 : les lettres à deux sons (avec ou sans point) et le tsadi.
        { ch: 'ב', name: 'Bet', tr: 'v', lesson: 4, dagesh: { tr: 'b' }, note: 'Avec un point au milieu (בּ) : « b ». Sans point : « v ».' },
        { ch: 'כ', name: 'Kaf', tr: 'kh', lesson: 4, dagesh: { tr: 'k' }, note: 'Avec un point au milieu (כּ) : « k ». Sans point : « kh », comme le « j » espagnol de jota.' },
        { ch: 'פ', name: 'Pé', tr: 'f', lesson: 4, dagesh: { tr: 'p' }, note: 'Avec un point au milieu (פּ) : « p ». Sans point : « f ».' },
        { ch: 'ש\u05C2', name: 'Sin', tr: 's', lesson: 4, note: 'Le même dessin que le Chin, mais avec le point sur la branche de gauche (שׂ) : « s ».' },
        { ch: 'צ', name: 'Tsadi', tr: 'ts', lesson: 4, note: 'Un « ts », comme dans « tsar ». Une forme à deux têtes, qui ressemble au Ayin.' },
        // Leçon 5 : les cinq lettres finales.
        { ch: 'ך', name: 'Kaf final', tr: 'kh', lesson: 5, final: 'כ', note: 'La forme du Kaf en fin de mot : un long trait qui descend sous la ligne.' },
        { ch: 'ם', name: 'Mem final', tr: 'm', lesson: 5, final: 'מ', note: 'La forme du Mem en fin de mot : une forme entièrement fermée.' },
        { ch: 'ן', name: 'Noun final', tr: 'n', lesson: 5, final: 'נ', note: 'La forme du Noun en fin de mot : un long trait qui descend sous la ligne.' },
        { ch: 'ף', name: 'Pé final', tr: 'f', lesson: 5, final: 'פ', note: 'La forme du Pé en fin de mot : elle descend sous la ligne. Elle se lit « f », sans point.' },
        { ch: 'ץ', name: 'Tsadi final', tr: 'ts', lesson: 5, final: 'צ', note: 'La forme du Tsadi en fin de mot : elle descend sous la ligne.' }
    ];

    var BY_CH = {};
    LETTERS.forEach(function (l) { BY_CH[l.ch] = l; });
    function byChar(ch) { return BY_CH[ch] || null; }

    // 'sefarade' ou 'ashkenaze' (tout autre rite : séfarade).
    function riteOf(rite) { return rite === 'ashkenaze' ? 'ashkenaze' : 'sefarade'; }
    function nameOf(letter, rite) { return riteOf(rite) === 'ashkenaze' && letter.nameAsh ? letter.nameAsh : letter.name; }
    function soundOf(letter, rite) { return riteOf(rite) === 'ashkenaze' && letter.trAsh !== undefined ? letter.trAsh : letter.tr; }

    // --- Les lettres qui se ressemblent --------------------------------------------------------------------------------------------------------
    // Chaque groupe : les lettres (la leçon où le groupe est complet est celle de sa dernière lettre), puis ce qui les distingue, lettre par lettre.
    var GROUPS = [
        { id: 'chs', letters: ['ש\u05C1', 'ש\u05C2'], tips: { 'ש\u05C1': 'le point est sur la branche de droite : « ch »', 'ש\u05C2': 'le point est sur la branche de gauche : « s »' } },
        { id: 'dr', letters: ['ד', 'ר'], tips: { 'ד': 'un angle droit en haut à droite, avec une petite pointe qui dépasse', 'ר': 'arrondie en haut à droite, sans pointe' } },
        { id: 'vz', letters: ['ו', 'ז'], tips: { 'ו': 'un trait vertical seul', 'ז': 'un trait horizontal en haut, qui forme un T' } },
        { id: 'gn', letters: ['ג', 'נ'], tips: { 'ג': 'un pied court, tourné vers la gauche', 'נ': 'une base plus large : le pied part loin vers la gauche' } },
        { id: 'hht', letters: ['ה', 'ח', 'ת'], tips: { 'ה': 'la jambe de gauche est détachée du toit : il y a un espace', 'ח': 'le toit et les deux jambes sont soudés', 'ת': 'soudée comme le \'Het, mais avec un petit pied à gauche' } },
        { id: 'bk', letters: ['ב', 'כ'], tips: { 'ב': 'des angles droits, la base dépasse un peu', 'כ': 'toute en rondeur, sans angle en bas' } },
        { id: 'ts', letters: ['ע', 'צ'], tips: { 'ע': 'une branche qui descend, deux têtes en V', 'צ': 'comme le Ayin, avec une tête qui se recourbe vers la droite' } },
        { id: 'ms', letters: ['ם', 'ס'], tips: { 'ם': 'un carré : angles droits, une base plate', 'ס': 'un rond, sans angle' } },
        { id: 'nv', letters: ['ן', 'ו'], tips: { 'ן': 'un trait qui descend sous la ligne', 'ו': 'un trait qui reste sur la ligne' } },
        { id: 'kd', letters: ['ך', 'ד'], tips: { 'ך': 'un long trait qui descend sous la ligne', 'ד': 'reste sur la ligne, avec une petite pointe' } }
    ];

    function groupLesson(g) { return Math.max.apply(null, g.letters.map(function (c) { return BY_CH[c].lesson; })); }

    // --- Les mots à lire -----------------------------------------------------------------------------------------------------------------------
    // Aux leçons 1 à 5 : des mots écrits sans voyelles, avec les seules lettres déjà vues ; aux leçons 6 à 9 : des mots avec leurs voyelles, et seulement celles déjà vues. La transcription dit comment le mot se lit. `how` : pourquoi une lettre ne se lit pas
    // comme on l'attend (les voyelles s'apprennent à l'étape suivante). Aucun mot ne finit par un tav : sa lecture dépend du rite.
    var WORDS = [
        { he: 'מי', tr: 'mi', fr: 'qui', lesson: 1, how: 'Le Yod porte le son « i ».' },
        { he: 'לי', tr: 'li', fr: 'à moi', lesson: 1, how: 'Le Yod porte le son « i ».' },
        { he: 'יש', tr: 'yèch', fr: 'il y a', lesson: 1 },
        { he: 'שי', tr: 'chaï', fr: 'cadeau', lesson: 1, how: 'Le Yod porte le son « i ».' },
        { he: 'סל', tr: 'sal', fr: 'panier', lesson: 1 },
        { he: 'קל', tr: 'kal', fr: 'léger', lesson: 1 },
        { he: 'מה', tr: 'ma', fr: 'quoi', lesson: 2, how: 'Le Hé final est muet : il porte la voyelle.' },
        { he: 'זה', tr: 'zé', fr: 'ceci', lesson: 2, how: 'Le Hé final est muet : il porte la voyelle.' },
        { he: 'לא', tr: 'lo', fr: 'non', lesson: 2, how: 'Alef est muette ; la voyelle « o » se lit sur le Lamed.' },
        { he: 'אור', tr: 'or', fr: 'lumière', lesson: 2, how: 'Le Vav est ici une voyelle (« o »), l\'Alef est muette.' },
        { he: 'הוד', tr: 'hod', fr: 'splendeur', lesson: 2, how: 'Le Vav est ici une voyelle (« o »).' },
        { he: 'שרה', tr: 'Sara', fr: 'Sarah', lesson: 2, how: 'Le Hé final est muet : il porte le « a » final.' },
        { he: 'ארז', tr: 'érèz', fr: 'cèdre', lesson: 2 },
        { he: 'חג', tr: '\'hag', fr: 'fête', lesson: 3 },
        { he: 'טל', tr: 'tal', fr: 'rosée', lesson: 3 },
        { he: 'נר', tr: 'nèr', fr: 'bougie', lesson: 3 },
        { he: 'נח', tr: 'No\'ha', fr: 'Noé', lesson: 3, how: 'Le \'Het final se lit « \'ha » : on entend un petit « a » après lui.' },
        { he: 'גר', tr: 'guèr', fr: 'converti', lesson: 3 },
        { he: 'חי', tr: '\'haï', fr: 'vivant', lesson: 3, how: 'Le Yod porte le son « i ».' },
        { he: 'שנה', tr: 'chana', fr: 'année', lesson: 3, how: 'Le Hé final est muet : il porte le « a » final.' },
        { he: 'תורה', tr: 'tora', fr: 'Torah', lesson: 3, how: 'Le Vav est ici une voyelle (« o »), le Hé final est muet.' },
        { he: 'אחד', tr: 'é\'had', fr: 'un', lesson: 3 },
        { he: 'הלל', tr: 'hallèl', fr: 'louange', lesson: 3 },
        { he: 'אב', tr: 'av', fr: 'père', lesson: 4, how: 'Le Bet sans point se lit « v ».' },
        { he: 'כל', tr: 'kol', fr: 'tout', lesson: 4, how: 'Le Kaf prend ici un point : « k ».' },
        { he: 'לב', tr: 'lèv', fr: 'cœur', lesson: 4, how: 'Le Bet sans point se lit « v ».' },
        { he: 'פה', tr: 'pé', fr: 'bouche', lesson: 4, how: 'Le Pé prend ici un point : « p ».' },
        { he: 'דבר', tr: 'davar', fr: 'parole', lesson: 4, how: 'Le Bet sans point se lit « v ».' },
        { he: 'ברכה', tr: 'bérakha', fr: 'bénédiction', lesson: 4, how: 'Le Bet prend un point (« b »), le Kaf n\'en prend pas (« kh »).' },
        { he: 'סוכה', tr: 'soukka', fr: 'cabane de Souccot', lesson: 4, how: 'Le Vav est ici une voyelle (« ou »), le Kaf prend un point (« k »).' },
        { he: 'צדק', tr: 'tsèdèk', fr: 'justice', lesson: 4 },
        { he: 'שלום', tr: 'chalom', fr: 'paix, bonjour', lesson: 5, how: 'Le Vav est ici une voyelle (« o »). Le Mem est final.' },
        { he: 'מלך', tr: 'mélèkh', fr: 'roi', lesson: 5, how: 'Le Kaf final, sans point, se lit « kh ».' },
        { he: 'בן', tr: 'bèn', fr: 'fils', lesson: 5 },
        { he: 'ים', tr: 'yam', fr: 'mer', lesson: 5 },
        { he: 'שם', tr: 'chèm', fr: 'nom', lesson: 5 },
        { he: 'מים', tr: 'maïm', fr: 'eau', lesson: 5 },
        { he: 'יין', tr: 'yaïn', fr: 'vin', lesson: 5 },
        { he: 'עץ', tr: 'ets', fr: 'arbre', lesson: 5 },
        { he: 'ארץ', tr: 'érèts', fr: 'terre', lesson: 5 },
        { he: 'אדם', tr: 'adam', fr: 'homme', lesson: 5 },
        { he: 'לחם', tr: 'lé\'hèm', fr: 'pain', lesson: 5 },
        { he: 'דרך', tr: 'dérèkh', fr: 'chemin', lesson: 5, how: 'Le Kaf final, sans point, se lit « kh ».' },
        { he: 'אָב', tr: 'av', trAsh: 'ov', fr: 'père', lesson: 6 },
        { he: 'יָד', tr: 'yad', trAsh: 'yod', fr: 'main', lesson: 6 },
        { he: 'דָּג', tr: 'dag', trAsh: 'dog', fr: 'poisson', lesson: 6 },
        { he: 'לֵב', tr: 'lév', fr: 'cœur', lesson: 6 },
        { he: 'סֵפֶר', tr: 'séfèr', fr: 'livre', lesson: 6 },
        { he: 'אֶרֶץ', tr: 'érèts', fr: 'terre', lesson: 6 },
        { he: 'בֵּן', tr: 'bén', fr: 'fils', lesson: 6 },
        { he: 'גַּן', tr: 'gan', fr: 'jardin', lesson: 6 },
        { he: 'הַר', tr: 'har', fr: 'montagne', lesson: 6 },
        { he: 'נֵר', tr: 'nér', fr: 'bougie', lesson: 6 },
        { he: 'אוֹר', tr: 'or', fr: 'lumière', lesson: 7, how: 'Le Vav porte le point : le Holam « o » est écrit avec lui. L\'Alef est muette.' },
        { he: 'טוֹב', tr: 'tov', fr: 'bon', lesson: 7 },
        { he: 'יוֹם', tr: 'yom', fr: 'jour', lesson: 7 },
        { he: 'קוֹל', tr: 'kol', fr: 'voix', lesson: 7 },
        { he: 'סוּס', tr: 'sous', fr: 'cheval', lesson: 7, how: 'Un Vav avec un point au milieu se lit « ou » : c\'est le Chourouk.' },
        { he: 'גּוּף', tr: 'gouf', fr: 'corps', lesson: 7 },
        { he: 'קוּם', tr: 'koum', fr: 'lève-toi', lesson: 7 },
        { he: 'סוֹף', tr: 'sof', fr: 'fin', lesson: 7 },
        { he: 'דּוֹד', tr: 'dod', fr: 'oncle', lesson: 7 },
        { he: 'עוֹלָם', tr: 'olam', trAsh: 'olom', fr: 'monde', lesson: 7 },
        { he: 'שׁוֹר', tr: 'chor', fr: 'taureau', lesson: 7 },
        { he: 'מִי', tr: 'mi', fr: 'qui', lesson: 8, how: 'Le Yod après le Hirik ne se lit pas : il allonge le « i ».' },
        { he: 'שִׁיר', tr: 'chir', fr: 'chant', lesson: 8 },
        { he: 'אִישׁ', tr: 'ich', fr: 'homme', lesson: 8 },
        { he: 'עִיר', tr: 'ir', fr: 'ville', lesson: 8 },
        { he: 'מָה', tr: 'ma', trAsh: 'mo', fr: 'quoi', lesson: 8, how: 'Le Hé final est muet : il porte la voyelle.' },
        { he: 'שָׁנָה', tr: 'chana', trAsh: 'chono', fr: 'année', lesson: 8 },
        { he: 'שָׂרָה', tr: 'Sara', trAsh: 'Soro', fr: 'Sarah', lesson: 8 },
        { he: 'שְׁמַע', tr: 'chéma', fr: 'écoute', lesson: 8, how: 'Le Chéva, au début du mot, se lit « é » très bref.' },
        { he: 'זְמַן', tr: 'zéman', fr: 'temps', lesson: 8, how: 'Le Chéva, au début du mot, se lit « é » très bref.' },
        { he: 'בְּרָכָה', tr: 'bérakha', trAsh: 'bérokho', fr: 'bénédiction', lesson: 8, how: 'Le Chéva, au début du mot, se lit « é » très bref. Le point dans le Bet : « b ».' },
        { he: 'שָׁלוֹם', tr: 'chalom', trAsh: 'cholom', fr: 'paix, bonjour', lesson: 9 },
        { he: 'שַׁבָּת', tr: 'Chabbat', trAsh: 'Chabbos', fr: 'le Chabbat', lesson: 9, how: 'Le point dans le Bet le double : « bb ». Le Tav final, sans point, se lit « t » (séfarade) ou « s » (ashkénaze).' },
        { he: 'בְּרֵאשִׁית', tr: 'béréchit', trAsh: 'béréchis', fr: 'au commencement', lesson: 9 },
        { he: 'יִשְׂרָאֵל', tr: 'Yisraël', trAsh: 'Yisroël', fr: 'Israël', lesson: 9, how: 'Le Chéva, à la fin de la syllabe « yis », ne se lit pas.' },
        { he: 'אַבְרָהָם', tr: 'Avraham', trAsh: 'Avrohom', fr: 'Abraham', lesson: 9 },
        { he: 'מֹשֶׁה', tr: 'Moché', fr: 'Moïse', lesson: 9 },
        { he: 'תּוֹרָה', tr: 'tora', trAsh: 'toro', fr: 'Torah', lesson: 9 },
        { he: 'דָּוִד', tr: 'David', trAsh: 'Dovid', fr: 'David', lesson: 9 }
    ];

    // La lecture d'un mot selon le rite (les ashkénazes lisent le kamats « o » et le tav sans point « s » : ces mots ont `trAsh`).
    function wordTr(word, rite) { return riteOf(rite) === 'ashkenaze' && word.trAsh ? word.trAsh : word.tr; }

    // --- Les leçons ------------------------------------------------------------------------------------------------------------------------------
    // `chapter` regroupe les leçons à l'écran. Les textes d'introduction sont ici : ce sont des données de cours, comme les mots.
    var LESSONS = [
        { n: 1, chapter: 1, title: 'Les premières lettres', intro: 'L\'hébreu se lit de droite à gauche : le premier mot d\'une ligne est à droite, et on avance vers la gauche. Il n\'y a pas de majuscules. Six lettres pour commencer, de forme bien distincte.' },
        { n: 2, chapter: 2, title: 'Dalet et Rech, Vav et Zayin…', intro: 'Six lettres de plus, dont deux paires qui se ressemblent : on apprend à les distinguer au premier coup d\'œil.' },
        { n: 3, chapter: 2, title: 'Les lettres qui se ressemblent', intro: 'Six lettres de plus. Le Hé, le \'Het et le Tav ne se distinguent que par un détail de forme : c\'est ce détail qu\'il faut regarder.' },
        { n: 4, chapter: 3, title: 'Un point, deux sons', intro: 'Quatre lettres encore. Trois d\'entre elles (Bet, Kaf, Pé) se lisent de deux façons : un point au milieu de la lettre change le son. Le Chin lui aussi change de son selon le point qu\'il porte.' },
        { n: 5, chapter: 3, title: 'Les lettres finales', intro: 'Cinq lettres changent de forme à la fin d\'un mot : Kaf, Mem, Noun, Pé et Tsadi. Elles gardent le même son ; seule la forme change, souvent avec un trait qui descend sous la ligne.' },
        { n: 6, chapter: 4, title: 'Les voyelles : a, é, i', intro: 'Les voyelles sont de petits signes posés sous (ou sur) la consonne : on lit d\'abord la consonne, puis la voyelle qui lui est attachée. Cinq voyelles pour commencer, toutes sous la lettre : deux se lisent « a » (on les distingue à leur forme), les autres « è », « é » et « i ».' },
        { n: 7, chapter: 4, title: 'Les voyelles : o et ou', intro: 'Pour « o » et « ou », la voyelle peut être un simple point, ou le Vav lui-même : un Vav avec un point au-dessus se lit « o », un Vav avec un point au milieu se lit « ou ».' },
        { n: 8, chapter: 4, title: 'Chéva, Yod et Hé muets', intro: 'Deux petits points l\'un au-dessus de l\'autre sous une lettre : le Chéva, un « é » très bref (ou rien du tout). Et quelques lettres, le Yod et le Hé, qui ne se lisent pas : elles allongent seulement la voyelle qui les précède.' },
        { n: 9, chapter: 5, title: 'Syllabes et premiers mots', intro: 'Vous connaissez les lettres et les voyelles : on assemble. Une consonne plus une voyelle font une syllabe ; plusieurs syllabes font un mot. Lisez de droite à gauche, syllabe après syllabe.' },
        { n: 10, chapter: 6, title: 'Découvrir l\'écriture Rachi', intro: 'Dans un Houmach ou un Talmud imprimé, le texte est en lettres carrées, et le commentaire de Rachi dans une autre écriture : l\'écriture Rachi. Rachi ne l\'a pas écrite lui-même : elle porte son nom parce que son commentaire est imprimé ainsi depuis les premières éditions, à la fin du XVe siècle. Ce sont les mêmes lettres, avec les mêmes sons, mais dessinées autrement, et sans voyelles. Huit lettres pour commencer, parmi les plus proches des lettres carrées.' },
        { n: 11, chapter: 6, title: 'Traits et lettres finales', intro: 'Beaucoup de lettres, en Rachi, sont de simples traits : Vav, Zayin, Yod, et les finales qui descendent sous la ligne. Elles se ressemblent : on apprend à les distinguer.' },
        { n: 12, chapter: 6, title: 'Des lettres qui changent beaucoup', intro: 'Cinq lettres dont la forme Rachi est très éloignée de la forme carrée : on ne peut pas les deviner, il faut les reconnaître. Regardez-les bien.' },
        { n: 13, chapter: 6, title: 'Rondeurs et dernières lettres', intro: 'Les dernières lettres : les formes rondes (Samekh, Mem final), le Mem, le Kaf, le Pé, le Tsadi, et le Chin, très différent de la lettre carrée.' },
        { n: 14, chapter: 7, title: 'Lire du Rachi', intro: 'On lit ! Des mots, puis des morceaux du tout début du commentaire de Rachi sur la Torah (Béréchit 1:1). Chaque mot est en écriture Rachi, sa lecture et sa traduction apparaissent ensuite, avec les lettres carrées pour vérifier.' },
        { n: 15, chapter: 8, title: 'Découvrir l\'écriture manuscrite', intro: 'Pour lire un mot écrit à la main (un message, une liste de courses, un cahier d\'école), on utilise l\'écriture cursive : les mêmes lettres, mais penchées et dessinées d\'un trait. Ce sont les mêmes sons, et il n\'y a pas de voyelles. Contrairement à l\'imprimé, chaque main écrit un peu à sa façon : l\'important est de reconnaître la forme générale de chaque lettre. Neuf lettres pour commencer, faciles à repérer : des traits et des boucles.' },
        { n: 16, chapter: 8, title: 'Courbes et crochets', intro: 'Neuf lettres de plus, aux formes courbes. Plusieurs se ressemblent au premier regard : regardez bien chacune, puis retrouvez-la dans les exercices.' },
        { n: 17, chapter: 8, title: 'Des lettres qui changent beaucoup', intro: 'Les neuf dernières lettres, avec les finales Pé et Tsadi. Plusieurs sont très éloignées de la forme carrée : on ne peut pas les deviner, il faut les reconnaître.' },
        { n: 18, chapter: 9, title: 'Lire en écriture manuscrite', intro: 'On lit ! Des mots, puis des formules de la vie de tous les jours : « Chabbat chalom », « Chana tova »… Chaque mot est en écriture manuscrite ; sa lecture et sa traduction apparaissent ensuite, avec les lettres carrées pour vérifier.' }
    ];
    var CHAPTERS = 9;

    function lesson(n) { return LESSONS[n - 1] || null; }
    function lettersOf(n) { return LETTERS.filter(function (l) { return l.lesson === n; }); }
    // Toutes les lettres vues jusqu'à la leçon n (comprise).
    function lettersUpTo(n) { return LETTERS.filter(function (l) { return l.lesson <= n; }); }
    function wordsOf(n) { return WORDS.filter(function (w) { return w.lesson === n; }); }
    function groupsOf(n) { return GROUPS.filter(function (g) { return groupLesson(g) === n; }); }
    function groupsWithin(chars) { return GROUPS.filter(function (g) { return g.letters.every(function (c) { return chars.indexOf(c) >= 0; }); }); }

    // --- Les voyelles ------------------------------------------------------------------------------------------------------------------------------
    // fmt : la voyelle posée sur une consonne `{c}` (certaines s'écrivent avec une lettre : le Vav du Holam, du Chourouk ; le Yod du Hirik plein ; le Hé final du Kamats). tr : la lecture
    // (trAsh : chez les ashkénazes, le Kamats se lit « o »). Les autres voyelles ne changent pas dans cette transcription simplifiée : les ashkénazes en ont d'autres (Tséré « éï »,
    // Holam « oï »…) selon les communautés, que ce cours ne détaille pas.
    var VOWELS = [
        { id: 'patah', name: 'Patah', fmt: '{c}ַ', tr: 'a', lesson: 6, note: 'Un petit trait sous la lettre. Se lit « a ».' },
        { id: 'kamats', name: 'Kamats', fmt: '{c}ָ', tr: 'a', trAsh: 'o', lesson: 6, note: 'Un trait avec une petite jambe en dessous, comme un T, sous la lettre. Les séfarades le lisent « a », les ashkénazes « o ».' },
        { id: 'segol', name: 'Ségol', fmt: '{c}ֶ', tr: 'è', lesson: 6, note: 'Trois points en triangle sous la lettre. Se lit « è », comme dans « père ».' },
        { id: 'tsere', name: 'Tséré', fmt: '{c}ֵ', tr: 'é', lesson: 6, note: 'Deux points côte à côte sous la lettre. Se lit « é ».' },
        { id: 'hirik', name: 'Hirik', fmt: '{c}ִ', tr: 'i', lesson: 6, note: 'Un seul point sous la lettre. Se lit « i ».' },
        { id: 'holam', name: 'Holam', fmt: '{c}ֹ', tr: 'o', lesson: 7, note: 'Un point au-dessus de la lettre, à gauche. Se lit « o ».' },
        { id: 'holamv', name: 'Holam plein', fmt: '{c}וֹ', tr: 'o', lesson: 7, note: 'Le même « o », écrit avec un Vav : le point est au-dessus du Vav, qui ne se lit pas comme « v ».' },
        { id: 'qubuts', name: 'Koubouts', fmt: '{c}ֻ', tr: 'ou', lesson: 7, note: 'Trois points en diagonale sous la lettre. Se lit « ou ».' },
        { id: 'shuruk', name: 'Chourouk', fmt: '{c}וּ', tr: 'ou', lesson: 7, note: 'Un Vav avec un point au milieu : « ou ».' },
        { id: 'sheva', name: 'Chéva', fmt: '{c}ְ', tr: 'é', lesson: 8, silent: true, note: 'Deux points l\'un au-dessus de l\'autre sous la lettre. Au début d\'un mot : un « é » très bref (בְּרָכָה : « bé-ra-kha »). À la fin d\'une syllabe : on ne l\'entend pas (יִשְׂרָאֵל : « Yis-ra-èl »).' },
        { id: 'hirikm', name: 'Hirik plein', fmt: '{c}ִי', tr: 'i', lesson: 8, note: 'Le Yod après le Hirik ne se lit pas : il allonge le « i » (מִי : « mi »).' },
        { id: 'tseremi', name: 'Tséré plein', fmt: '{c}ֵי', tr: 'é', lesson: 8, note: 'Le Yod après le Tséré ne se lit pas : il allonge le « é ».' },
        { id: 'kamatsh', name: 'Kamats et Hé', fmt: '{c}ָה', tr: 'a', trAsh: 'o', lesson: 8, note: 'Un Hé en fin de mot, après un Kamats, ne se lit pas : il porte la voyelle (מָה : « ma »).' }
    ];
    var BY_VOWEL = {};
    VOWELS.forEach(function (v) { BY_VOWEL[v.id] = v; });
    function vowel(id) { return BY_VOWEL[id] || null; }
    function vowelSound(v, rite) { return riteOf(rite) === 'ashkenaze' && v.trAsh ? v.trAsh : v.tr; }
    function vowelsOf(n) { return VOWELS.filter(function (v) { return v.lesson === n; }); }
    // Les voyelles qui se lisent (le Chéva, qui se lit parfois « é » et parfois pas du tout, n'entre pas dans les syllabes à lire).
    function vowelsUpTo(n) { return VOWELS.filter(function (v) { return v.lesson <= n && !v.silent; }); }

    // Les voyelles qui se ressemblent : à reconnaître au premier coup d'œil. Les consonnes d'entraînement sont celles dont le son ne change pas.
    var VOWEL_GROUPS = [
        { id: 'pk', forms: ['patah', 'kamats'], tips: { patah: 'un simple trait sous la lettre', kamats: 'un trait avec une petite jambe en dessous, comme un T' } },
        { id: 'st', forms: ['segol', 'tsere'], tips: { segol: 'trois points, en triangle', tsere: 'deux points, côte à côte' } },
        { id: 'qs', forms: ['qubuts', 'segol'], tips: { qubuts: 'trois points, en diagonale', segol: 'trois points, en triangle' } },
        { id: 'ou', forms: ['holamv', 'shuruk'], tips: { holamv: 'le point est au-dessus du Vav', shuruk: 'le point est dans le Vav' } }
    ];
    var SYL_CONSONANTS = ['ל', 'מ', 'נ', 'ר', 'ס', 'ז', 'ק', 'ט'];

    function vgroupLesson(g) { return Math.max.apply(null, g.forms.map(function (id) { return BY_VOWEL[id].lesson; })); }

    // Une syllabe : la consonne et sa voyelle. { he, tr, ch, vowel }.
    function syllable(ch, vowelId, rite) {
        var v = BY_VOWEL[vowelId];
        return { he: v.fmt.replace('{c}', ch), tr: soundOf(BY_CH[ch], rite) + vowelSound(v, rite), ch: ch, vowel: vowelId };
    }

    // `n` syllabes de lecture distincte (aucune transcription en double), pour des propositions sans ambiguïté. `mustHave` : une syllabe à y garder.
    function distinctSyllables(vowelPool, rite, n, rng, mustHave) {
        var out = mustHave ? [mustHave] : [];
        var seen = {};
        if (mustHave) seen[mustHave.tr] = true;
        var combos = [];
        SYL_CONSONANTS.forEach(function (c) { vowelPool.forEach(function (v) { combos.push([c, v.id]); }); });
        Quiz.shuffle(combos, rng).forEach(function (cv) {
            if (out.length >= n) return;
            var sy = syllable(cv[0], cv[1], rite);
            if (seen[sy.tr]) return;
            seen[sy.tr] = true;
            out.push(sy);
        });
        return out;
    }

    // Une consonne, quatre voyelles de lecture distincte : lesquelles se lisent différemment.
    function sameConsonantSyllables(ch, vowelPool, rite, rng, mustHave) {
        var out = mustHave ? [mustHave] : [];
        var seen = {};
        if (mustHave) seen[mustHave.tr] = true;
        Quiz.shuffle(vowelPool, rng).forEach(function (v) {
            if (out.length >= 4) return;
            var sy = syllable(ch, v.id, rite);
            if (seen[sy.tr]) return;
            seen[sy.tr] = true;
            out.push(sy);
        });
        return out;
    }

    // --- L'écriture Rachi --------------------------------------------------------------------------------------------------------------------------
    // Ce sont les mêmes lettres, dans une autre écriture (la police « HX Rashi », Noto Rashi Hebrew) : aucune lettre nouvelle, donc aucun son nouveau. Chaque lettre est donnée par sa forme
    // CARRÉE (ch) ; le Chin est ici sans point, comme dans un texte non vocalisé (la lettre carrée du cours est, elle, avec son point). `note` : ce qu'on voit sur la forme Rachi,
    // seulement quand c'est sûr (relevé sur le dessin de la police) ; les autres lettres sont à reconnaître sans description.
    var RASHI = [
        { ch: 'ל', lesson: 10, note: 'La plus haute des lettres, comme en écriture carrée.' },
        { ch: 'ק', lesson: 10, note: 'Une longue jambe descend sous la ligne.' },
        { ch: 'ח', lesson: 10, note: 'Une arche posée sur deux jambes.' },
        { ch: 'ת', lesson: 10, note: 'Comme le \'Het, avec un pied qui dépasse à gauche.' },
        { ch: 'ט', lesson: 10 }, { ch: 'ע', lesson: 10 }, { ch: 'ג', lesson: 10 }, { ch: 'נ', lesson: 10 },
        { ch: 'י', lesson: 11, note: 'Une petite virgule en haut de la ligne.' },
        { ch: 'ו', lesson: 11, note: 'Un simple trait courbé.' },
        { ch: 'ז', lesson: 11, note: 'Un trait droit, avec une petite barre en haut.' },
        { ch: 'ן', lesson: 11, note: 'Un long trait droit, qui descend sous la ligne.' },
        { ch: 'ך', lesson: 11, note: 'Un long trait qui descend sous la ligne, avec une barre en haut.' },
        { ch: 'ף', lesson: 11 }, { ch: 'ץ', lesson: 11 },
        { ch: 'א', lesson: 12 }, { ch: 'ב', lesson: 12 }, { ch: 'ד', lesson: 12 }, { ch: 'ה', lesson: 12 }, { ch: 'ר', lesson: 12 },
        { ch: 'ס', lesson: 13, note: 'Un ovale avec une petite pointe en bas à gauche.' },
        { ch: 'ם', lesson: 13, note: 'Un ovale fermé, sans pointe.' },
        { ch: 'ש', lesson: 13, note: 'Très éloignée du Chin carré : une forme anguleuse. Sans point, on devine « ch » ou « s » d\'après le mot.' },
        { ch: 'כ', lesson: 13 }, { ch: 'מ', lesson: 13 }, { ch: 'פ', lesson: 13 }, { ch: 'צ', lesson: 13 }
    ];
    var BY_RASHI = {};
    RASHI.forEach(function (r) { BY_RASHI[r.ch] = r; });
    // La lettre du cours (forme carrée, avec ses sons et son nom) qui correspond à une forme Rachi.
    function squareOf(ch) { return BY_CH[ch === 'ש' ? 'ש\u05C1' : ch]; }
    function rashiOf(n) { return RASHI.filter(function (r) { return r.lesson === n; }); }
    function rashiUpTo(n) { return RASHI.filter(function (r) { return r.lesson <= n; }); }

    // Les lettres dont la forme Rachi se ressemble (celles dont on sait dire la différence).
    var RASHI_GROUPS = [
        { id: 'ht', letters: ['ח', 'ת'], tips: { 'ח': 'une arche posée sur deux jambes', 'ת': 'une arche, avec un pied qui dépasse à gauche' } },
        { id: 'vzn', letters: ['ו', 'ז', 'ן'], tips: { 'ו': 'un trait courbé', 'ז': 'un trait droit avec une petite barre en haut', 'ן': 'un long trait droit qui descend sous la ligne' } },
        { id: 'sm', letters: ['ס', 'ם'], tips: { 'ס': 'un ovale avec une petite pointe en bas à gauche', 'ם': 'un ovale fermé, sans pointe' } }
    ];
    function rgroupLesson(g) { return Math.max.apply(null, g.letters.map(function (c) { return BY_RASHI[c].lesson; })); }

    // Des mots en écriture Rachi (sans voyelles) : `lesson` est la leçon Rachi où ils apparaissent (leurs lettres sont déjà vues). Aux leçons 10 à 13 : des mots courts ; à la leçon 14 : des
    // morceaux du commentaire de Rachi sur Béréchit 1:1 (« Bereshit bara. Amar Rabbi Yits'hak… »). trAsh : kamats lu « o », tav sans point lu « s ».
    var RASHI_WORDS = [
        { he: 'חג', tr: '\'hag', fr: 'fête', lesson: 10 }, { he: 'טל', tr: 'tal', fr: 'rosée', lesson: 10 }, { he: 'גל', tr: 'gal', fr: 'vague', lesson: 10 },
        { he: 'קל', tr: 'kal', fr: 'léger', lesson: 10 }, { he: 'נח', tr: 'No\'ha', fr: 'Noé', lesson: 10 }, { he: 'לח', tr: 'la\'h', fr: 'humide', lesson: 10 },
        { he: 'גן', tr: 'gan', fr: 'jardin', lesson: 11 }, { he: 'עץ', tr: 'ets', fr: 'arbre', lesson: 11 }, { he: 'קץ', tr: 'kets', fr: 'fin', lesson: 11 },
        { he: 'זוג', tr: 'zoug', fr: 'couple', lesson: 11 }, { he: 'קול', tr: 'kol', fr: 'voix', lesson: 11 }, { he: 'חוג', tr: '\'houg', fr: 'cercle', lesson: 11 },
        { he: 'אב', tr: 'av', fr: 'père', lesson: 12 }, { he: 'דג', tr: 'dag', fr: 'poisson', lesson: 12 }, { he: 'הר', tr: 'har', fr: 'montagne', lesson: 12 },
        { he: 'אור', tr: 'or', fr: 'lumière', lesson: 12 }, { he: 'ארץ', tr: 'érèts', fr: 'terre', lesson: 12 }, { he: 'דרך', tr: 'dérèkh', fr: 'chemin', lesson: 12 },
        { he: 'שלום', tr: 'chalom', fr: 'paix, bonjour', lesson: 13 }, { he: 'מלך', tr: 'mélèkh', fr: 'roi', lesson: 13 }, { he: 'ספר', tr: 'séfèr', fr: 'livre', lesson: 13 },
        { he: 'פסח', tr: 'Péssa\'h', fr: 'Pessah', lesson: 13 }, { he: 'צום', tr: 'tsom', fr: 'jeûne', lesson: 13 }, { he: 'משה', tr: 'Moché', fr: 'Moïse', lesson: 13 },
        { he: 'בראשית ברא', tr: 'béréchit bara', trAsh: 'béréchis boro', fr: 'au commencement il créa : le mot-titre du premier commentaire', lesson: 14 },
        { he: 'אמר רבי יצחק', tr: 'amar rabbi Yits\'hak', trAsh: 'omar rabbi Yits\'hak', fr: 'a dit Rabbi Yits\'hak', lesson: 14 },
        { he: 'לא היה צריך', tr: 'lo haya tsarikh', trAsh: 'lo hoyo tsorikh', fr: 'il n\'était pas nécessaire', lesson: 14 },
        { he: 'מצוה ראשונה', tr: 'mitsva richona', trAsh: 'mitsvo richono', fr: 'première mitsva', lesson: 14 },
        { he: 'דיבור המתחיל', tr: 'dibbour hamat\'hil', trAsh: 'dibbour hamas\'hil', fr: 'le mot qui commence : le mot-titre de chaque commentaire de Rachi', lesson: 14 },
        { he: 'ישראל', tr: 'Yisraël', trAsh: 'Yisroël', fr: 'Israël', lesson: 14 }
    ];
    function rashiWordsOf(n) { return RASHI_WORDS.filter(function (w) { return w.lesson === n; }); }

    // --- L'écriture manuscrite (cursive) -----------------------------------------------------------------------------------------------------------
    // Chapitre bonus, après Rachi (leçons 15 à 18) : les mêmes lettres, écrites à la main (l'écriture cursive israélienne). Même principe que l'écriture Rachi : chaque lettre est donnée par sa
    // forme CARRÉE (ch), sans voyelles ; `note` : ce qu'on voit sur la forme, seulement quand c'est sûr (relevé sur le dessin des deux polices proposées, Gveret Levin et Playpen Sans Hebrew).
    var CURSIVE = [
        { ch: 'ו', lesson: 15, note: 'Un petit trait.' },
        { ch: 'ז', lesson: 15, note: 'Une petite forme courbe, plus large que le Vav.' },
        { ch: 'י', lesson: 15, note: 'Une petite virgule en haut de la ligne.' },
        { ch: 'ן', lesson: 15, note: 'Un long trait, qui descend sous la ligne.' },
        { ch: 'ך', lesson: 15, note: 'Un trait courbe, qui descend sous la ligne.' },
        { ch: 'ל', lesson: 15, note: 'Une longue courbe : la plus haute des lettres.' },
        { ch: 'ק', lesson: 15, note: 'Une jambe descend sous la ligne.' },
        { ch: 'ס', lesson: 15, note: 'Un rond fermé.' },
        { ch: 'ם', lesson: 15, note: 'Une boucle fermée, avec une petite queue.' },
        { ch: 'ב', lesson: 16 }, { ch: 'ג', lesson: 16 }, { ch: 'ד', lesson: 16 }, { ch: 'ה', lesson: 16 }, { ch: 'ח', lesson: 16 },
        { ch: 'ט', lesson: 16 }, { ch: 'נ', lesson: 16 }, { ch: 'ר', lesson: 16 }, { ch: 'ת', lesson: 16 },
        { ch: 'א', lesson: 17 }, { ch: 'כ', lesson: 17 }, { ch: 'מ', lesson: 17 }, { ch: 'ע', lesson: 17 }, { ch: 'פ', lesson: 17 },
        { ch: 'ף', lesson: 17, note: 'Elle descend sous la ligne.' }, { ch: 'צ', lesson: 17 },
        { ch: 'ץ', lesson: 17, note: 'Elle descend sous la ligne.' }, { ch: 'ש', lesson: 17 }
    ];
    var BY_CURSIVE = {};
    CURSIVE.forEach(function (r) { BY_CURSIVE[r.ch] = r; });
    function cursiveOf(n) { return CURSIVE.filter(function (r) { return r.lesson === n; }); }
    function cursiveUpTo(n) { return CURSIVE.filter(function (r) { return r.lesson <= n; }); }

    var CURSIVE_GROUPS = [
        { id: 'vzn', letters: ['ו', 'ז', 'ן'], tips: { 'ו': 'un petit trait', 'ז': 'une petite forme courbe, plus large que le Vav', 'ן': 'un long trait, qui descend sous la ligne' } },
        { id: 'sm', letters: ['ס', 'ם'], tips: { 'ס': 'un rond fermé', 'ם': 'une boucle fermée, avec une petite queue' } },
        { id: 'ht', letters: ['ח', 'ת'], tips: { 'ח': 'une arche', 'ת': 'une arche, avec un pied qui part vers la gauche' } }
    ];

    // Des mots en écriture manuscrite (sans voyelles) : `lesson` est la première leçon où toutes leurs lettres sont connues. À la leçon 18 : des formules de tous les jours.
    var CURSIVE_WORDS = [
        { he: 'קל', tr: 'kal', fr: 'léger', lesson: 15 }, { he: 'קול', tr: 'kol', fr: 'voix', lesson: 15 }, { he: 'סוס', tr: 'sous', fr: 'cheval', lesson: 15 },
        { he: 'ים', tr: 'yam', fr: 'mer', lesson: 15 }, { he: 'יום', tr: 'yom', fr: 'jour', lesson: 15 }, { he: 'סיום', tr: 'siyoum', fr: 'fin, achèvement (d\'un livre étudié)', lesson: 15 },
        { he: 'דג', tr: 'dag', fr: 'poisson', lesson: 16 }, { he: 'הר', tr: 'har', fr: 'montagne', lesson: 16 }, { he: 'בית', tr: 'bayit', trAsh: 'bayis', fr: 'maison', lesson: 16 },
        { he: 'טוב', tr: 'tov', fr: 'bon', lesson: 16 }, { he: 'נר', tr: 'ner', fr: 'bougie', lesson: 16 }, { he: 'חג', tr: '\'hag', fr: 'fête', lesson: 16 },
        { he: 'תורה', tr: 'tora', trAsh: 'toro', fr: 'Torah', lesson: 16 }, { he: 'דרך', tr: 'dérèkh', fr: 'chemin', lesson: 16 }, { he: 'גדול', tr: 'gadol', trAsh: 'godol', fr: 'grand', lesson: 16 },
        { he: 'ילד', tr: 'yéled', fr: 'enfant', lesson: 16 },
        { he: 'אב', tr: 'av', fr: 'père', lesson: 17 }, { he: 'אור', tr: 'or', fr: 'lumière', lesson: 17 }, { he: 'ארץ', tr: 'érèts', fr: 'terre', lesson: 17 },
        { he: 'עץ', tr: 'ets', fr: 'arbre', lesson: 17 }, { he: 'כסף', tr: 'késef', fr: 'argent', lesson: 17 }, { he: 'ספר', tr: 'séfèr', fr: 'livre', lesson: 17 },
        { he: 'פסח', tr: 'Péssa\'h', fr: 'Pessah', lesson: 17 }, { he: 'מלך', tr: 'mélèkh', fr: 'roi', lesson: 17 }, { he: 'שלום', tr: 'chalom', trAsh: 'cholom', fr: 'paix, bonjour', lesson: 17 },
        { he: 'שבת', tr: 'Chabbat', trAsh: 'Chabbos', fr: 'le Chabbat', lesson: 17 }, { he: 'משה', tr: 'Moché', fr: 'Moïse', lesson: 17 }, { he: 'צום', tr: 'tsom', fr: 'jeûne', lesson: 17 },
        { he: 'שבת שלום', tr: 'Chabbat chalom', trAsh: 'Chabbos cholom', fr: 'bon Chabbat', lesson: 18 },
        { he: 'שנה טובה', tr: 'chana tova', trAsh: 'chono tovo', fr: 'bonne année', lesson: 18 },
        { he: 'חג שמח', tr: '\'hag saméa\'h', trAsh: '\'hag soméa\'h', fr: 'bonne fête', lesson: 18 },
        { he: 'תודה רבה', tr: 'toda raba', trAsh: 'todo robo', fr: 'merci beaucoup', lesson: 18 },
        { he: 'בוקר טוב', tr: 'boker tov', fr: 'bonjour (le matin)', lesson: 18 },
        { he: 'ערב טוב', tr: 'érev tov', fr: 'bonsoir', lesson: 18 },
        { he: 'מזל טוב', tr: 'mazal tov', trAsh: 'mazel tov', fr: 'félicitations', lesson: 18 },
        { he: 'בבקשה', tr: 'bévakacha', fr: 's\'il vous plaît', lesson: 18 },
        { he: 'ירושלים', tr: 'Yérouchalaïm', fr: 'Jérusalem', lesson: 18 },
        { he: 'ישראל', tr: 'Yisraël', trAsh: 'Yisroël', fr: 'Israël', lesson: 18 }
    ];
    function cursiveWordsOf(n) { return CURSIVE_WORDS.filter(function (w) { return w.lesson === n; }); }

    // Les deux écritures « à lettres différentes » du cours, décrites pour générer leurs cartes : Rachi (leçons 10 à 14) et la cursive (leçons 15 à 18).
    var SCRIPT_RASHI = { id: 'rashi', letters: RASHI, by: BY_RASHI, groups: RASHI_GROUPS, words: RASHI_WORDS, lastLetterLesson: 13, readingLesson: 14 };
    var SCRIPT_CURSIVE = { id: 'cursive', letters: CURSIVE, by: BY_CURSIVE, groups: CURSIVE_GROUPS, words: CURSIVE_WORDS, lastLetterLesson: 17, readingLesson: 18 };
    function scriptOf(n) { return n >= 15 ? SCRIPT_CURSIVE : SCRIPT_RASHI; }

    // La police de l'écriture manuscrite (réglage de l'écran « Lire l'hébreu ») : Gveret Levin par défaut, ou Playpen Sans Hebrew.
    var CURSIVE_FONTS = ['gveret', 'playpen'];
    function normalizeCursiveFont(value) { return CURSIVE_FONTS.indexOf(value) >= 0 ? value : 'gveret'; }

    // --- Les cartes d'une leçon ------------------------------------------------------------------------------------------------------------------
    // Une carte : { kind, … }. Les cartes à réponse ont `options` (les lettres ou les sons proposés), `answer` (la bonne) ; elles se refont jusqu'à la bonne réponse.
    //   intro   { text }
    //   letter  { ch }                        la fiche d'une lettre
    //   vowel   { id, shown, tr }             la fiche d'une voyelle, posée sur un Mem (shown : la syllabe, tr : sa lecture)
    //   (`syl: true` sur les cartes des leçons de voyelles : la consigne parle de syllabes ou de voyelles, pas de lettres)
//   compare { items: [{ he, name, tip }] } les lettres (ou les voyelles) d'un groupe côte à côte
    //   find    { by: 'name' | 'sound', target, name | tr, options }   « Touche le Lamed » / « Touche la lettre (la syllabe) qui se lit « m » »
    //   sound   { shown, options, answer }    « Comment se lit cela ? » (options : des transcriptions ; `shown` : la lettre avec son point, ou la syllabe)
    //   odd     { cells, index, base, odd }   la lettre (la syllabe) différente, dans une rangée de six (index : sa place)
    //   pairs   { items: [{ id, he, label }] } associer quatre lettres à leur nom, ou quatre syllabes à leur lecture
    //   compose { tr, ch, vtr, consonants, vowels: [{ id, label, tr }] }   écrire une syllabe en choisissant sa consonne et sa voyelle
    //   rletter { ch, name, tr, note }        la fiche d'une lettre en écriture Rachi (leçons 10 à 13)
    //   rpick   { dir, shown, answer, options } d'une forme Rachi à la lettre carrée (dir 'toSquare'), ou l'inverse ('toRashi')
    //   (`rashi: true` sur compare, odd, pairs et read : les formes sont en écriture Rachi)
    //   read    { word }                      lire un mot, puis voir sa lecture
    function pickDistinct(pool, target, n, rng) {
        return Quiz.shuffle(pool.filter(function (l) { return l.ch !== target.ch; }), rng).slice(0, n);
    }

    function findCard(pool, target, rite, rng) {
        var others = pickDistinct(pool, target, 3, rng);
        var s = soundOf(target, rite);
        // Par le son quand il est propre à cette lettre parmi les quatre ; sinon par le nom.
        var bySound = !!s && !others.some(function (l) { return soundOf(l, rite) === s; });
        return { kind: 'find', by: bySound ? 'sound' : 'name', target: target.ch, name: nameOf(target, rite), tr: s, options: Quiz.shuffle(others.concat(target), rng).map(function (l) { return l.ch; }) };
    }

    function soundCard(pool, target, rite, rng) {
        var s = soundOf(target, rite);
        if (!s) return null;
        // Une lettre à deux sons se montre une fois sur deux avec son point.
        var shown = target.ch;
        if (target.dagesh && (rng || Math.random)() < 0.5) { shown = target.ch + 'ּ'; s = target.dagesh.tr; }
        var wrong = [];
        Quiz.shuffle(pool, rng).forEach(function (l) {
            var ls = soundOf(l, rite);
            if (ls && ls !== s && wrong.indexOf(ls) < 0 && wrong.length < 3) wrong.push(ls);
        });
        if (wrong.length < 3) return null;
        return { kind: 'sound', ch: target.ch, shown: shown, answer: s, options: Quiz.shuffle(wrong.concat(s), rng) };
    }

    // `size` cases : `base` partout sauf une, `odd`. Renvoie { cells, index } (index de l'intrus).
    function oddCells(base, odd, size, rng) {
        var index = Math.floor((rng || Math.random)() * size);
        var cells = [];
        for (var i = 0; i < size; i++) cells.push(i === index ? odd : base);
        return { cells: cells, index: index };
    }

    // Une rangée de six : cinq fois une lettre, une fois l'autre d'un groupe.
    function oddCard(group, rng) {
        var pair = Quiz.shuffle(group.letters, rng);
        var grid = oddCells(pair[0], pair[1], 6, rng);
        return { kind: 'odd', base: pair[0], odd: pair[1], cells: grid.cells, index: grid.index, group: group.id };
    }

    // Les paires de lettres et de leurs noms.
    function letterItems(chars, rite) {
        return chars.map(function (ch) { return { id: ch, he: ch, label: nameOf(BY_CH[ch], rite) }; });
    }

    function lessonCards(n, rite, rng) {
        var l = lesson(n);
        if (!l) return [];
        if (n >= 10) return rashiCards(n, rite, rng);
        if (n >= 6) return vowelCards(n, rite, rng);
        var cards = [{ kind: 'intro', text: l.intro }];
        var mine = lettersOf(n);
        var pool = lettersUpTo(n);
        mine.forEach(function (c) { cards.push({ kind: 'letter', ch: c.ch }); });
        groupsOf(n).forEach(function (g) {
            cards.push({ kind: 'compare', items: g.letters.map(function (ch) { return { he: ch, name: nameOf(BY_CH[ch], rite), tip: g.tips[ch] }; }) });
        });
        // Les lettres de la leçon à trouver, puis à lire. On ne mélange que ce qui est déjà vu.
        Quiz.shuffle(mine, rng).slice(0, 3).forEach(function (c) { cards.push(findCard(pool, c, rite, rng)); });
        Quiz.shuffle(mine, rng).forEach(function (c) {
            if (cards.filter(function (x) { return x.kind === 'sound'; }).length >= 2) return;
            var card = soundCard(pool, c, rite, rng);
            if (card) cards.push(card);
        });
        var groups = GROUPS.filter(function (g) { return groupLesson(g) <= n && g.letters.some(function (c) { return BY_CH[c].lesson === n; }); });
        Quiz.shuffle(groups, rng).slice(0, 2).forEach(function (g) {
            cards.push(oddCard(g, rng));
        });
        cards.push({ kind: 'pairs', items: letterItems(Quiz.shuffle(mine.length >= PAIRS_SIZE ? mine : pool, rng).slice(0, PAIRS_SIZE).map(function (c) { return c.ch; }), rite) });
        Quiz.shuffle(wordsOf(n), rng).slice(0, 4).forEach(function (w) { cards.push({ kind: 'read', word: w }); });
        return cards;
    }

    // Les leçons de voyelles (6 à 9) : fiches, voyelles qui se ressemblent, puis les mêmes exercices que pour les lettres, avec des syllabes.
    function vowelCards(n, rite, rng) {
        var cards = [{ kind: 'intro', text: lesson(n).intro }];
        var mine = vowelsOf(n);
        var pool = vowelsUpTo(n);
        var heard = pool.filter(function (v) { return v.lesson === n; });
        // Les fiches : chaque voyelle sur un Mem, qui ne change jamais de son.
        mine.forEach(function (v) { var sy = syllable('מ', v.id, rite); cards.push({ kind: 'vowel', id: v.id, name: v.name, shown: sy.he, tr: sy.tr, silent: !!v.silent, note: v.note }); });
        VOWEL_GROUPS.filter(function (g) { return vgroupLesson(g) === n; }).forEach(function (g) {
            cards.push({ kind: 'compare', syl: true, items: g.forms.map(function (id) { return { he: syllable('מ', id, rite).he, name: BY_VOWEL[id].name, tip: g.tips[id] }; }) });
        });
        // « Touchez la syllabe qui se lit « mé » » : même consonne, voyelles différentes.
        Quiz.shuffle(heard.length ? heard : pool, rng).slice(0, 3).forEach(function (v) {
            var ch = Quiz.shuffle(SYL_CONSONANTS, rng)[0];
            var target = syllable(ch, v.id, rite);
            var options = sameConsonantSyllables(ch, pool, rite, rng, target);
            if (options.length < 3) return;
            cards.push({ kind: 'find', syl: true, by: 'sound', target: target.he, tr: target.tr, options: Quiz.shuffle(options, rng).map(function (x) { return x.he; }) });
        });
        // « Comment se lit cette syllabe ? »
        Quiz.shuffle(heard.length ? heard : pool, rng).slice(0, 2).forEach(function (v) {
            var target = syllable(Quiz.shuffle(SYL_CONSONANTS, rng)[0], v.id, rite);
            var options = distinctSyllables(pool, rite, 4, rng, target);
            cards.push({ kind: 'sound', syl: true, shown: target.he, answer: target.tr, options: Quiz.shuffle(options.map(function (x) { return x.tr; }), rng) });
        });
        // L'intrus : même consonne, voyelle qui lui ressemble.
        var groups = VOWEL_GROUPS.filter(function (g) { return vgroupLesson(g) <= n && (n >= 8 || g.forms.some(function (id) { return BY_VOWEL[id].lesson === n; })); });
        Quiz.shuffle(groups, rng).slice(0, 2).forEach(function (g) {
            var q = qSylOdd([g], {}, rite, rng, 6);
            if (q) cards.push({ kind: 'odd', syl: true, base: q.base, odd: q.intruder, cells: q.cells, index: q.answer, group: g.id });
        });
        // Composer une syllabe.
        Quiz.shuffle(heard.length ? heard : pool, rng).slice(0, 2).forEach(function (v) {
            var c = composeCard(Quiz.shuffle(SYL_CONSONANTS, rng)[0], v, pool, rite, rng);
            if (c) cards.push(c);
        });
        cards.push({ kind: 'pairs', syl: true, items: syllableItems(pool, rite, rng) });
        Quiz.shuffle(wordsOf(n), rng).slice(0, n === 9 ? 6 : 4).forEach(function (w) { cards.push({ kind: 'read', word: w }); });
        return cards;
    }

    // Les leçons d'une autre écriture (Rachi : 10 à 14 ; manuscrite : 15 à 18) : une fiche par lettre (la forme en grand, la forme carrée à côté), les formes qui se ressemblent, puis des
    // exercices dans les deux sens (reconnaître la lettre carrée d'une forme, et l'inverse), l'intrus, les paires, et la lecture de mots. Toutes ces cartes portent `rashi: true` (« autre
    // écriture ») ; celles de l'écriture manuscrite portent en plus `cursive: true`.
    function rashiCards(n, rite, rng) {
        var S = scriptOf(n);
        var cursive = S === SCRIPT_CURSIVE;
        var cards = [{ kind: 'intro', text: lesson(n).intro }];
        var first = S.letters[0].lesson;
        var mine = S.letters.filter(function (r) { return r.lesson === n; });
        var pool = S.letters.filter(function (r) { return r.lesson <= Math.min(n, S.lastLetterLesson); });
        var reading = n === S.readingLesson;
        function mark(card) { card.rashi = true; if (cursive) card.cursive = true; return card; }
        // La première leçon de l'écriture manuscrite montre d'abord que chaque main écrit à sa façon : le même mot dans les deux polices proposées.
        if (cursive && n === first) cards.push({ kind: 'styles', word: 'שלום' });
        mine.forEach(function (r) {
            var sq = squareOf(r.ch);
            cards.push({ kind: 'rletter', cursive: cursive, ch: r.ch, name: nameOf(sq, rite), tr: soundOf(sq, rite), note: r.note || '' });
        });
        S.groups.filter(function (g) { return rgroupOf(S, g) === n; }).forEach(function (g) {
            cards.push(mark({ kind: 'compare', items: g.letters.map(function (ch) { return { he: ch, name: nameOf(squareOf(ch), rite), tip: g.tips[ch] }; }) }));
        });
        var targets = Quiz.shuffle(mine.length ? mine : pool, rng);
        // Deux sens : d'une forme vers la lettre carrée, puis de la lettre carrée vers la forme. Les propositions sont de préférence des formes qui se ressemblent.
        targets.slice(0, 3).forEach(function (r, i) { cards.push(rpickCard(S, pool, r.ch, i % 2 === 0 ? 'toSquare' : 'toRashi', rng)); });
        targets.slice(3, 5).forEach(function (r, i) { cards.push(rpickCard(S, pool, r.ch, i % 2 === 0 ? 'toRashi' : 'toSquare', rng)); });
        var groups = S.groups.filter(function (g) { return rgroupOf(S, g) <= n && (n >= S.lastLetterLesson || g.letters.some(function (c) { return S.by[c].lesson === n; })); });
        Quiz.shuffle(groups, rng).slice(0, 2).forEach(function (g) {
            var pair = Quiz.shuffle(g.letters, rng);
            var grid = oddCells(pair[0], pair[1], 6, rng);
            cards.push(mark({ kind: 'odd', base: pair[0], odd: pair[1], cells: grid.cells, index: grid.index, group: g.id }));
        });
        var pairSource = reading ? S.letters : (mine.length >= PAIRS_SIZE ? mine : pool);
        cards.push(mark({ kind: 'pairs', items: rashiItems(Quiz.shuffle(pairSource, rng).slice(0, PAIRS_SIZE).map(function (r) { return r.ch; }), cursive) }));
        Quiz.shuffle(S.words.filter(function (w) { return w.lesson === n; }), rng).slice(0, reading ? 6 : 4).forEach(function (w) { cards.push(mark({ kind: 'read', word: w })); });
        return cards;
    }
    // La leçon où un groupe de formes est entièrement vu.
    function rgroupOf(S, g) { return Math.max.apply(null, g.letters.map(function (c) { return S.by[c].lesson; })); }

    // « Quelle est cette forme en lettre carrée ? » (dir 'toSquare') ou l'inverse (dir 'toRashi') : quatre propositions, dont des formes voisines (celles du groupe, s'il y en a un).
    function rpickCard(S, pool, ch, dir, rng) {
        var mates = [];
        S.groups.forEach(function (g) { if (g.letters.indexOf(ch) >= 0) g.letters.forEach(function (c) { if (c !== ch && mates.indexOf(c) < 0 && S.by[c] && pool.some(function (p) { return p.ch === c; })) mates.push(c); }); });
        var others = Quiz.shuffle(pool.map(function (r) { return r.ch; }).filter(function (c) { return c !== ch && mates.indexOf(c) < 0; }), rng);
        var wrong = Quiz.shuffle(mates, rng).concat(others).slice(0, 3);
        var card = { kind: 'rpick', dir: dir, shown: ch, answer: ch, options: Quiz.shuffle(wrong.concat(ch), rng) };
        if (S === SCRIPT_CURSIVE) card.cursive = true;
        return card;
    }

    // Les paires de la forme (Rachi ou manuscrite) et de la forme carrée.
    function rashiItems(chars, cursive) {
        return chars.map(function (ch) { var it = { id: ch, he: ch, label: ch, rashi: true, labelHe: true }; if (cursive) it.cursive = true; return it; });
    }

    // Écrire une syllabe : choisir sa consonne parmi quatre, sa voyelle parmi quatre. Bonne réponse : la bonne consonne, et une voyelle qui se lit pareil (Patah et Kamats se lisent
    // tous deux « a » chez les séfarades).
    function composeCard(ch, v, pool, rite, rng) {
        var target = syllable(ch, v.id, rite);
        var consonants = Quiz.shuffle(SYL_CONSONANTS.filter(function (c) { return c !== ch; }), rng).slice(0, 3).concat(ch);
        var seen = {};
        seen[vowelSound(v, rite)] = true;
        var tiles = [{ id: v.id, label: v.fmt.replace('{c}', '◌'), tr: vowelSound(v, rite) }];
        Quiz.shuffle(pool, rng).forEach(function (w) {
            var t = vowelSound(w, rite);
            if (tiles.length >= 4 || seen[t]) return;
            seen[t] = true;
            tiles.push({ id: w.id, label: w.fmt.replace('{c}', '◌'), tr: t });
        });
        if (tiles.length < 3) return null;
        return { kind: 'compose', tr: target.tr, ch: ch, vtr: vowelSound(v, rite), consonants: Quiz.shuffle(consonants, rng), vowels: Quiz.shuffle(tiles, rng) };
    }

    // Quatre syllabes (consonnes et voyelles variées, lectures distinctes) à associer à leur lecture.
    function syllableItems(pool, rite, rng) {
        return distinctSyllables(pool, rite, PAIRS_SIZE, rng).map(function (sy) { return { id: sy.he, he: sy.he, label: sy.tr }; });
    }

    // Une grille d'intrus de syllabes : la même consonne, onze fois avec une voyelle, une fois avec la voyelle qui lui ressemble. `groups` : les groupes de voyelles permis.
    function qSylOdd(groups, used, rite, rng, size) {
        var couples = [];
        groups.forEach(function (g) { g.forms.forEach(function (a) { g.forms.forEach(function (b) { if (a !== b) couples.push({ a: a, b: b, group: g }); }); }); });
        if (!couples.length) return null;
        var fresh = couples.filter(function (c) { return !used[c.a + c.b]; });
        var c = Quiz.shuffle(fresh.length ? fresh : couples, rng)[0];
        used[c.a + c.b] = true;
        var ch = Quiz.shuffle(SYL_CONSONANTS, rng)[0];
        var base = syllable(ch, c.a, rite);
        var odd = syllable(ch, c.b, rite);
        var grid = oddCells(base.he, odd.he, size || ODD_SIZE, rng);
        return { type: 'odd', id: 'so' + base.he + odd.he + grid.index, syl: true, base: base.he, intruder: odd.he, baseTr: base.tr, intruderTr: odd.tr, baseName: BY_VOWEL[c.a].name, intruderName: BY_VOWEL[c.b].name,
            group: c.group.id, tips: { base: c.group.tips[c.a], intruder: c.group.tips[c.b] }, cells: grid.cells, options: grid.cells, answer: grid.index };
    }

    // --- Les jeux --------------------------------------------------------------------------------------------------------------------------------
    // Deux niveaux de lettres : les 18 premières (leçons 1 à 3) ou toutes (22 lettres et les 5 finales). Les modes « syllabes », « ecritures » et « mots » ont leur propre matière et n'ont pas de niveau.
    // « ecritures » mêle les manches en Rachi et en écriture manuscrite ; les modes « rachi » et « manuscrit », qui ne jouent que l'une des deux, restent acceptés par createGame
    // (anciens réglages, tests) mais ne sont plus proposés à l'écran (MODES).
    // Sept formats de manche : l'intrus (odd), les paires (pairs), la chasse à la lettre (hunt), écrire un mot au clavier (type, rtype : d'après un mot Rachi, ctype : d'après un mot manuscrit), assembler un mot syllabe par
    // syllabe (build) et la lecture éclair (flash).
    var LEVELS = ['debut', 'toutes'];
    var MODES = ['all', 'paires', 'intrus', 'chasse', 'syllabes', 'ecritures', 'mots'];
    var PAIRS_SIZE = 4;            // paires associées par manche
    var PAIRS_MAX_ERRORS = 2;      // au plus deux erreurs pour que la manche compte
    var ODD_SIZE = 12;             // cases d'une grille d'intrus
    var HUNT_TARGETS = 4;          // occurrences à trouver dans une chasse à la lettre
    var HUNT_MAX_ERRORS = 1;       // au plus une erreur pour que la manche compte
    var PLANS = {
        all: ['odd', 'pairs', 'hunt', 'odd', 'pairs', 'hunt', 'odd', 'pairs'],
        paires: ['pairs', 'pairs', 'pairs', 'pairs', 'pairs'],
        intrus: ['odd', 'odd', 'odd', 'odd', 'odd', 'odd', 'odd', 'odd', 'odd', 'odd'],
        chasse: ['hunt', 'hunt', 'hunt', 'hunt', 'hunt', 'hunt'],
        syllabes: ['odd', 'pairs', 'odd', 'odd', 'pairs', 'odd', 'pairs', 'odd'],
        rachi: ['odd', 'pairs', 'odd', 'odd', 'pairs', 'odd', 'pairs', 'odd'],
        manuscrit: ['odd', 'pairs', 'odd', 'odd', 'pairs', 'odd', 'pairs', 'odd'],
        // r : Rachi, c : manuscrite ; quatre manches de chaque.
        ecritures: ['rodd', 'rpairs', 'rodd', 'rpairs', 'codd', 'cpairs', 'codd', 'cpairs'],
        mots: ['type', 'build', 'flash', 'type', 'build', 'rtype', 'flash', 'rtype', 'ctype', 'ctype']
    };

    function poolOf(level) { return level === 'toutes' ? LETTERS.slice() : lettersUpTo(3); }

    // Une grille d'intrus : une lettre répétée onze fois, et la lettre qui lui ressemble, une fois. `used` : les groupes déjà posés dans cette partie.
    function qOdd(pool, used, rng) {
        var chars = pool.map(function (l) { return l.ch; });
        var groups = groupsWithin(chars);
        // Les couples possibles : (lettre répétée, intrus), dans les deux sens, du même groupe.
        var couples = [];
        groups.forEach(function (g) {
            g.letters.forEach(function (a) { g.letters.forEach(function (b) { if (a !== b) couples.push({ base: a, odd: b, group: g }); }); });
        });
        if (!couples.length) return null;
        var fresh = couples.filter(function (c) { return !used[c.base + c.odd]; });
        var c = Quiz.shuffle(fresh.length ? fresh : couples, rng)[0];
        used[c.base + c.odd] = true;
        var grid = oddCells(c.base, c.odd, ODD_SIZE, rng);
        return { type: 'odd', id: 'o' + c.base + c.odd + grid.index, base: c.base, intruder: c.odd, group: c.group.id, cells: grid.cells, options: grid.cells, answer: grid.index };
    }

    // Une manche de paires : quatre lettres, à associer à leur nom. `used` : les lettres déjà posées, qu'on évite tant qu'il en reste d'autres.
    function qPairs(pool, used, rite, rng) {
        var fresh = pool.filter(function (l) { return !used[l.ch]; });
        var source = fresh.length >= PAIRS_SIZE ? fresh : pool;
        var letters = Quiz.shuffle(source, rng).slice(0, PAIRS_SIZE).map(function (l) { return l.ch; });
        if (letters.length < PAIRS_SIZE) return null;
        letters.forEach(function (c) { used[c] = true; });
        // `options` : les deux issues possibles de la manche (réussie / ratée), pour passer par le moteur commun.
        return { type: 'pairs', id: 'p' + letters.join(''), items: letterItems(letters, rite), options: [0, 1], answer: 0 };
    }

    // Une manche de paires de syllabes : quatre syllabes à associer à leur lecture.
    function qSylPairs(rite, rng) {
        var items = syllableItems(vowelsUpTo(9), rite, rng);
        return { type: 'pairs', id: 'sp' + items.map(function (i) { return i.he; }).join(''), syl: true, items: items, options: [0, 1], answer: 0 };
    }

    // Une grille d'intrus en écriture Rachi (ou manuscrite, avec S = SCRIPT_CURSIVE) : une forme répétée onze fois, la forme voisine une fois.
    function qRashiOdd(used, rng, S) {
        S = S || SCRIPT_RASHI;
        var couples = [];
        S.groups.forEach(function (g) { g.letters.forEach(function (a) { g.letters.forEach(function (b) { if (a !== b) couples.push({ base: a, odd: b, group: g }); }); }); });
        var fresh = couples.filter(function (c) { return !used[c.base + c.odd]; });
        var c = Quiz.shuffle(fresh.length ? fresh : couples, rng)[0];
        used[c.base + c.odd] = true;
        var grid = oddCells(c.base, c.odd, ODD_SIZE, rng);
        var q = { type: 'odd', rashi: true, id: (S === SCRIPT_CURSIVE ? 'co' : 'ro') + c.base + c.odd + grid.index, base: c.base, intruder: c.odd, group: c.group.id, cells: grid.cells, options: grid.cells, answer: grid.index };
        if (S === SCRIPT_CURSIVE) q.cursive = true;
        return q;
    }

    // Une manche de paires en écriture Rachi (ou manuscrite) : quatre formes à associer à leur lettre carrée.
    function qRashiPairs(used, rng, S) {
        S = S || SCRIPT_RASHI;
        var cursive = S === SCRIPT_CURSIVE;
        var fresh = S.letters.filter(function (r) { return !used[r.ch]; });
        var source = fresh.length >= PAIRS_SIZE ? fresh : S.letters;
        var chars = Quiz.shuffle(source, rng).slice(0, PAIRS_SIZE).map(function (r) { return r.ch; });
        chars.forEach(function (c) { used[c] = true; });
        var q = { type: 'pairs', rashi: true, id: (cursive ? 'cp' : 'rp') + chars.join(''), items: rashiItems(chars, cursive), options: [0, 1], answer: 0 };
        if (cursive) q.cursive = true;
        return q;
    }


    // --- Les mots : écrire, assembler, lire --------------------------------------------------------------------------------------------------------
    // Le clavier hébreu à l'écran : les 22 lettres et les 5 finales, dans l'ordre de l'alphabet (chaque finale à côté de sa lettre).
    var KEYBOARD = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ך', 'ל', 'מ', 'ם', 'נ', 'ן', 'ס', 'ע', 'פ', 'ף', 'צ', 'ץ', 'ק', 'ר', 'ש', 'ת'];

    // Des mots coupés en syllabes (avec leur voyelle) : à remettre dans l'ordre. Chaque syllabe a sa lecture ; mis bout à bout, les morceaux redonnent le mot et sa lecture (WORDS, leçons 6 à 9).
    var SYLLABLE_WORDS = [
        { parts: [{ he: 'סֵ', tr: 'sé' }, { he: 'פֶר', tr: 'fèr' }] },
        { parts: [{ he: 'אֶ', tr: 'é' }, { he: 'רֶץ', tr: 'rèts' }] },
        { parts: [{ he: 'עוֹ', tr: 'o' }, { he: 'לָם', tr: 'lam', trAsh: 'lom' }] },
        { parts: [{ he: 'שָׁ', tr: 'cha', trAsh: 'cho' }, { he: 'נָה', tr: 'na', trAsh: 'no' }] },
        { parts: [{ he: 'שָׂ', tr: 'Sa', trAsh: 'So' }, { he: 'רָה', tr: 'ra', trAsh: 'ro' }] },
        { parts: [{ he: 'שְׁ', tr: 'ché' }, { he: 'מַע', tr: 'ma' }] },
        { parts: [{ he: 'זְ', tr: 'zé' }, { he: 'מַן', tr: 'man' }] },
        { parts: [{ he: 'בְּ', tr: 'bé' }, { he: 'רָ', tr: 'ra', trAsh: 'ro' }, { he: 'כָה', tr: 'kha', trAsh: 'kho' }] },
        { parts: [{ he: 'שָׁ', tr: 'cha', trAsh: 'cho' }, { he: 'לוֹם', tr: 'lom' }] },
        { parts: [{ he: 'שַׁ', tr: 'Cha' }, { he: 'בָּת', tr: 'bbat', trAsh: 'bbos' }] },
        { parts: [{ he: 'בְּ', tr: 'bé' }, { he: 'רֵא', tr: 'ré' }, { he: 'שִׁית', tr: 'chit', trAsh: 'chis' }] },
        { parts: [{ he: 'יִשְׂ', tr: 'Yis' }, { he: 'רָ', tr: 'ra', trAsh: 'ro' }, { he: 'אֵל', tr: 'ël' }] },
        { parts: [{ he: 'אַבְ', tr: 'Av' }, { he: 'רָ', tr: 'ra', trAsh: 'ro' }, { he: 'הָם', tr: 'ham', trAsh: 'hom' }] },
        { parts: [{ he: 'מֹ', tr: 'Mo' }, { he: 'שֶׁה', tr: 'ché' }] },
        { parts: [{ he: 'תּוֹ', tr: 'to' }, { he: 'רָה', tr: 'ra', trAsh: 'ro' }] },
        { parts: [{ he: 'דָּ', tr: 'Da', trAsh: 'Do' }, { he: 'וִד', tr: 'vid' }] }
    ];
    SYLLABLE_WORDS.forEach(function (w) { w.he = w.parts.map(function (p) { return p.he; }).join(''); });

    // La lecture d'un mot d'après ses syllabes, selon le rite.
    function partTr(part, rite) { return riteOf(rite) === 'ashkenaze' && part.trAsh ? part.trAsh : part.tr; }
    function syllableWordTr(w, rite) { return w.parts.map(function (p) { return partTr(p, rite); }).join(''); }
    // Le mot du cours (WORDS) qui a ces mêmes lettres : sa traduction.
    function wordOfHe(he) {
        var key = he.normalize('NFC');
        return WORDS.filter(function (w) { return w.he.normalize('NFC') === key; })[0] || null;
    }

    // Une chasse à la lettre : une lettre à trouver quatre fois parmi des lettres qui lui ressemblent. `used` : les lettres déjà posées.
    function qHunt(pool, used, rite, rng) {
        var chars = pool.map(function (l) { return l.ch; });
        var groups = groupsWithin(chars);
        if (!groups.length) return null;
        var couples = [];
        groups.forEach(function (g) { g.letters.forEach(function (a) { couples.push({ target: a, mates: g.letters.filter(function (b) { return b !== a; }), group: g }); }); });
        var fresh = couples.filter(function (c) { return !used[c.target]; });
        var c = Quiz.shuffle(fresh.length ? fresh : couples, rng)[0];
        used[c.target] = true;
        var index = Quiz.shuffle(Array.apply(null, Array(ODD_SIZE)).map(function (x, i) { return i; }), rng).slice(0, HUNT_TARGETS).sort(function (a, b) { return a - b; });
        var cells = [];
        for (var i = 0; i < ODD_SIZE; i++) cells.push(index.indexOf(i) >= 0 ? c.target : Quiz.shuffle(c.mates, rng)[0]);
        return { type: 'hunt', id: 'h' + c.target + index.join(''), target: c.target, name: nameOf(BY_CH[c.target], rite), group: c.group.id, cells: cells, targets: index, options: [0, 1], answer: 0 };
    }

    // Écrire un mot en lettres hébraïques, d'après sa lecture et sa traduction (leçons 1 à 5 : des mots sans voyelles).
    function qType(used, rite, rng) {
        var pool = WORDS.filter(function (w) { return w.lesson <= 5 && w.he.indexOf(' ') < 0 && w.he.length >= 2 && w.he.length <= 5 && !used[w.he]; });
        var w = Quiz.shuffle(pool, rng)[0];
        if (!w) return null;
        used[w.he] = true;
        return { type: 'type', id: 't' + w.he, he: w.he, tr: wordTr(w, rite), fr: w.fr, keys: KEYBOARD, options: [0, 1], answer: 0 };
    }

    // Recopier en lettres carrées un mot écrit en Rachi (un seul mot : ceux des leçons 10 à 13, et « Israël »), ou en écriture manuscrite (S = SCRIPT_CURSIVE : les mots des leçons 15 à 18).
    function qRashiType(used, rite, rng, S) {
        S = S || SCRIPT_RASHI;
        var cursive = S === SCRIPT_CURSIVE;
        var pool = S.words.filter(function (w) { return w.he.indexOf(' ') < 0 && w.he.length >= 2 && w.he.length <= 5 && !used[w.he]; });
        var w = Quiz.shuffle(pool, rng)[0];
        if (!w) return null;
        used[w.he] = true;
        var q = { type: 'type', rashi: true, id: (cursive ? 'ct' : 'rt') + w.he, he: w.he, tr: wordTr(w, rite), fr: w.fr, keys: KEYBOARD, options: [0, 1], answer: 0 };
        if (cursive) q.cursive = true;
        return q;
    }

    // Remettre dans l'ordre les syllabes d'un mot, d'après sa lecture. `parts` est déjà mélangé (jamais dans l'ordre) ; `order` : la place de chaque morceau dans le mot.
    function qBuild(used, rite, rng) {
        var pool = SYLLABLE_WORDS.filter(function (w) { return !used[w.he]; });
        var w = Quiz.shuffle(pool, rng)[0];
        if (!w) return null;
        used[w.he] = true;
        var order = w.parts.map(function (p, i) { return i; });
        var shuffled = order;
        for (var tries = 0; tries < 20; tries++) {
            shuffled = Quiz.shuffle(order, rng);
            if (shuffled.some(function (x, i) { return x !== i; })) break;
        }
        var known = wordOfHe(w.he);
        return { type: 'build', id: 'b' + w.he, he: w.he, tr: syllableWordTr(w, rite), fr: known ? known.fr : '', parts: shuffled.map(function (i) { return { he: w.parts[i].he, tr: partTr(w.parts[i], rite), at: i }; }), options: [0, 1], answer: 0 };
    }

    // Lecture éclair : un mot à lire, puis sa lecture à vérifier ; on dit soi-même si on l'avait lue juste.
    function qFlash(used, rite, rng) {
        var pool = WORDS.filter(function (w) { return w.he.indexOf(' ') < 0 && w.he.length >= 2 && !used[w.he]; });
        var w = Quiz.shuffle(pool, rng)[0];
        if (!w) return null;
        used[w.he] = true;
        return { type: 'flash', id: 'f' + w.he, he: w.he, tr: wordTr(w, rite), fr: w.fr, how: w.how || '', options: [0, 1], answer: 0 };
    }

    // Ce que l'on a écrit est-il le mot ? (les lettres, dans l'ordre ; rien de plus)
    function checkTyped(q, typed) { return String(typed) === q.he; }
    // Les syllabes posées (la liste des `at` dans l'ordre où on les a placées) forment-elles le mot ?
    function checkBuilt(q, placed) {
        return placed.length === q.parts.length && placed.every(function (at, i) { return at === i; });
    }

    function pick(mode, level, rng, rite) {
        var pool = poolOf(level);
        var usedOdd = {};
        var usedPairs = {};
        var usedCursive = { odd: {}, pairs: {} };   // « ecritures » : les manches manuscrites ont leurs propres tirages
        var usedWords = { type: {}, rtype: {}, ctype: {}, build: {}, flash: {}, hunt: {} };
        var out = [];
        Quiz.shuffle(PLANS[mode] || PLANS.all, rng).forEach(function (type) {
            var q;
            if (mode === 'syllabes') q = type === 'odd' ? qSylOdd(VOWEL_GROUPS, usedOdd, rite, rng) : qSylPairs(rite, rng);
            else if (mode === 'rachi') q = type === 'odd' ? qRashiOdd(usedOdd, rng) : qRashiPairs(usedPairs, rng);
            else if (mode === 'manuscrit') q = type === 'odd' ? qRashiOdd(usedOdd, rng, SCRIPT_CURSIVE) : qRashiPairs(usedPairs, rng, SCRIPT_CURSIVE);
            else if (mode === 'ecritures') q = type === 'rodd' ? qRashiOdd(usedOdd, rng) : type === 'rpairs' ? qRashiPairs(usedPairs, rng) : type === 'codd' ? qRashiOdd(usedCursive.odd, rng, SCRIPT_CURSIVE) : qRashiPairs(usedCursive.pairs, rng, SCRIPT_CURSIVE);
            else if (type === 'hunt') q = qHunt(pool, usedWords.hunt, rite, rng);
            else if (mode === 'mots') q = type === 'type' ? qType(usedWords.type, rite, rng) : type === 'rtype' ? qRashiType(usedWords.rtype, rite, rng) : type === 'ctype' ? qRashiType(usedWords.ctype, rite, rng, SCRIPT_CURSIVE) : type === 'build' ? qBuild(usedWords.build, rite, rng) : qFlash(usedWords.flash, rite, rng);
            else q = type === 'odd' ? qOdd(pool, usedOdd, rng) : qPairs(pool, usedPairs, rite, rng);
            if (q) out.push(q);
        });
        return out;
    }

    // options : { mode, level, rite, rng, questions } ; `questions` fixe les manches (tests). Le rite règle les noms et les lectures.
    function createGame(options) {
        var o = options || {};
        var mode = Object.prototype.hasOwnProperty.call(PLANS, o.mode) ? o.mode : 'all';
        var level = LEVELS.indexOf(o.level) >= 0 ? o.level : 'debut';
        return Quiz.createState(o.questions || pick(mode, level, o.rng, riteOf(o.rite)), { mode: mode, level: level });
    }

    function question(state) { return Quiz.question(state); }
    // Manche d'intrus : `choice` est la case touchée. Manche de paires : `choice` est le nombre d'erreurs faites ; la manche compte jusqu'à PAIRS_MAX_ERRORS erreurs.
    function answer(state, choice) {
        var q = Quiz.question(state);
        if (!q) return [];
        // Paires et chasse : `choice` est le nombre d'erreurs ; écrire, assembler, lire : 0 (réussi) ou 1 (raté) ; intrus : la case touchée.
        var c = q.type === 'pairs' ? (choice <= PAIRS_MAX_ERRORS ? 0 : 1) : q.type === 'hunt' ? (choice <= HUNT_MAX_ERRORS ? 0 : 1) : choice;
        return Quiz.answer(state, c, function (qq, right) { return { id: qq.id, right: right, type: qq.type }; });
    }
    function next(state) { return Quiz.next(state); }

    // Les paires d'une manche, à l'écran : les tuiles mélangées (le texte hébreu et son nom ou sa lecture).
    function pairTiles(items, rng) {
        var tiles = [];
        items.forEach(function (it) {
            tiles.push({ id: it.id, side: 'letter', text: it.he, rashi: !!it.rashi, cursive: !!it.cursive });
            tiles.push({ id: it.id, side: 'name', text: it.label, hebrew: !!it.labelHe });
        });
        return Quiz.shuffle(tiles, rng);
    }

    return {
        LETTERS: LETTERS, GROUPS: GROUPS, WORDS: WORDS, LESSONS: LESSONS, CHAPTERS: CHAPTERS, LEVELS: LEVELS, MODES: MODES, ROUNDS: Quiz.ROUNDS, POINTS: Quiz.POINTS,
        VOWELS: VOWELS, VOWEL_GROUPS: VOWEL_GROUPS, SYL_CONSONANTS: SYL_CONSONANTS, RASHI: RASHI, RASHI_GROUPS: RASHI_GROUPS, RASHI_WORDS: RASHI_WORDS, CURSIVE: CURSIVE, CURSIVE_GROUPS: CURSIVE_GROUPS, CURSIVE_WORDS: CURSIVE_WORDS, cursiveOf: cursiveOf, cursiveUpTo: cursiveUpTo, cursiveWordsOf: cursiveWordsOf, CURSIVE_FONTS: CURSIVE_FONTS, normalizeCursiveFont: normalizeCursiveFont,
        PAIRS_SIZE: PAIRS_SIZE, PAIRS_MAX_ERRORS: PAIRS_MAX_ERRORS, ODD_SIZE: ODD_SIZE, HUNT_TARGETS: HUNT_TARGETS, HUNT_MAX_ERRORS: HUNT_MAX_ERRORS, KEYBOARD: KEYBOARD, SYLLABLE_WORDS: SYLLABLE_WORDS,
        byChar: byChar, nameOf: nameOf, soundOf: soundOf, wordTr: wordTr, vowel: vowel, vowelSound: vowelSound, syllable: syllable, lesson: lesson, lettersOf: lettersOf, lettersUpTo: lettersUpTo, wordsOf: wordsOf,
        groupsOf: groupsOf, groupsWithin: groupsWithin, vowelsOf: vowelsOf, vowelsUpTo: vowelsUpTo, rashiOf: rashiOf, rashiUpTo: rashiUpTo, squareOf: squareOf, rashiWordsOf: rashiWordsOf,
        lessonCards: lessonCards, oddCells: oddCells, pairTiles: pairTiles, poolOf: poolOf, qOdd: qOdd, qPairs: qPairs, qSylOdd: qSylOdd, qSylPairs: qSylPairs, qHunt: qHunt, qType: qType, qRashiType: qRashiType, qBuild: qBuild, qFlash: qFlash, checkTyped: checkTyped, checkBuilt: checkBuilt, syllableWordTr: syllableWordTr, wordOfHe: wordOfHe, pick: pick, createGame: createGame, question: question, answer: answer, next: next
    };
}));
