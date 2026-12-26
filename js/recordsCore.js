// Records de la Torah et du Tanakh : parachiot, livres, versets, mots, personnages, durées. Pur : testable sous `npm test`. L'écran est js/app/records.js.
// Les chiffres de texte sont calculés depuis data/tanakh (le texte que l'application affiche) : tests/recordsCore.test.js les recalcule, ne pas les changer à la main.
// Les âges, familles et règnes sont ceux du verset indiqué ; les durées suivent le compte de la Tradition (Seder Olam, Rachi). Vérifiés le 26 décembre 2026
// (versets dans data/tanakh, Kiddouchin 30a sur sefaria.org, pages de torah-box.com).
// À RELIRE PAR UN RAV : les durées (onglet « Temps ») et la rubrique « Selon le Midrach ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.RecordsCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Un passage : `book` et `c` (chapitre, compté depuis 1 dans le fichier du livre : les livres en deux parties sont numérotés à la suite), `v` le verset.
    function at(book, c, v, ref) { return { book: book, c: c, v: v, ref: ref }; }
    function row(id, label, value, sub, passage) { return { id: id, label: label, value: value, sub: sub, at: passage || null }; }

    var TABS = [
        { id: 'torah', label: 'Torah', groups: [
            { id: 'parasha-long', title: 'La paracha la plus longue', rows: [
                row('nasso', 'Nasso', '176 versets', 'Aussi la première en mots (2 266) et en lettres (8 632).', at('nombres', 4, 21, 'Nombres 4:21'))
            ] },
            { id: 'parasha-short', title: 'Les parachiot les plus courtes', rows: [
                row('vayelekh', 'Vayélekh', '30 versets', 'La plus courte en versets.', at('deuteronome', 31, 1, 'Deutéronome 31:1')),
                row('vezot', 'Vézot Ha-Bérakha', '1\u00a0995 lettres', 'La plus courte en lettres et en mots (513), avec 41 versets.', at('deuteronome', 33, 1, 'Deutéronome 33:1'))
            ] },
            { id: 'torah-book', title: 'Les livres', rows: [
                row('genese', 'Le plus long : Béréchit', '1\u00a0533 versets', '50 chapitres', at('genesis', 1, 1, 'Genèse 1:1')),
                row('levitique', 'Le plus court : Vayikra', '859 versets', '27 chapitres', at('levitique', 1, 1, 'Lévitique 1:1'))
            ] },
            { id: 'torah-verse', title: 'Versets et mots', note: 'Les mots reliés par un trait d\'union (maqaf) sont comptés séparément.', rows: [
                row('t-long-verse', 'Le plus long verset (en mots)', '34 mots', 'Le début de l\'épisode du Veau d\'or.', at('exode', 32, 1, 'Exode 32:1')),
                row('t-short-verse', 'Le plus court verset', '10 lettres', 'Trois mots : « Et les fils de Dan : \'Houchim ».', at('genesis', 46, 23, 'Genèse 46:23')),
                row('t-word', 'Le plus long mot', '10 lettres', 'וּבְמִשְׁאֲרוֹתֶיךָ (« et dans tes pétrins »), pendant la plaie des grenouilles.', at('exode', 7, 28, 'Exode 7:28')),
                row('t-chapter', 'Le plus long chapitre', '89 versets', 'Les offrandes des chefs de tribu.', at('nombres', 7, 1, 'Nombres 7:1'))
            ] },
            { id: 'middle', title: 'Le milieu de la Torah selon le Talmud', note: 'Les Sages étaient appelés « sofrim » (ceux qui comptent) parce qu\'ils comptaient les lettres de la Torah. Le Talmud dit lui-même que nous ne maîtrisons plus les orthographes pleines et défectives (un vav ou un youd en plus ou en moins), ni tout le découpage des versets : les comptes d\'aujourd\'hui ne tombent pas exactement au même endroit.', src: 'Talmud, Kiddouchin 30a', rows: [
                row('mid-letter', 'La lettre du milieu', 'Vav', 'Le grand vav du mot גָּחוֹן (« ventre »).', at('levitique', 11, 42, 'Lévitique 11:42')),
                row('mid-words', 'Les mots du milieu', 'דָּרֹשׁ דָּרַשׁ', '« Il s\'enquit avec insistance » : la moitié des mots est entre ces deux-là.', at('levitique', 10, 16, 'Lévitique 10:16')),
                row('mid-verse', 'Le verset du milieu', 'וְהִתְגַּלָּח', '« Il se rasera ».', at('levitique', 13, 33, 'Lévitique 13:33'))
            ] }
        ] },
        { id: 'tanakh', label: 'Tanakh', groups: [
            { id: 'tanakh-book', title: 'Les livres', rows: [
                row('psalms', 'Le plus long en versets : Téhilim', '2\u00a0527 versets', '150 psaumes', at('psaumes', 1, 1, 'Psaumes 1:1')),
                row('kings', 'Le plus long en mots : Melakhim', '25\u00a0426 mots', 'Les deux livres des Rois, qui n\'en font qu\'un dans le Tanakh.', at('rois', 1, 1, '1 Rois 1:1')),
                row('chronicles', 'Le plus long en lettres : Divré Ha-Yamim', '99\u00a0495 lettres', 'Les deux livres des Chroniques.', at('chroniques', 1, 1, '1 Chroniques 1:1')),
                row('ruth', 'Le plus court : Ruth', '85 versets', 'Aussi le plus court en lettres.', at('ruth', 1, 1, 'Ruth 1:1')),
                row('obadiah', 'Le plus court prophète : Ovadia', '21 versets', 'L\'un des douze petits prophètes, qui ne forment qu\'un livre dans le Tanakh.', at('douze', 28, 1, 'Abdias 1:1'))
            ] },
            { id: 'tanakh-chapter', title: 'Les chapitres', rows: [
                row('ps119', 'Le plus long : Psaume 119', '176 versets', 'Huit versets pour chacune des 22 lettres. Autant de versets que Nasso.', at('psaumes', 119, 1, 'Psaumes 119:1')),
                row('ps117', 'Le plus court : Psaume 117', '2 versets', 'Il fait partie du Hallel.', at('psaumes', 117, 1, 'Psaumes 117:1'))
            ] },
            { id: 'tanakh-verse', title: 'Les versets', note: 'Les mots reliés par un trait d\'union (maqaf) sont comptés séparément.', rows: [
                row('esther89', 'Le plus long', '43 mots', 'Les scribes du roi écrivent l\'ordre de Mordekhaï aux 127 provinces.', at('esther', 8, 9, 'Esther 8:9')),
                row('adam', 'Le plus court', '9 lettres', 'אָדָם שֵׁת אֱנוֹשׁ (« Adam, Chet, Énosh »), ex æquo avec 1 Chroniques 1:25.', at('chroniques', 1, 1, '1 Chroniques 1:1'))
            ] },
            { id: 'tanakh-word', title: 'Les plus longs mots (11 lettres, ex æquo)', note: 'Selon le texte de l\'application. Certaines éditions lisent en Ézéchiel 16:47 וּכְתוֹעֲבוֹתֵיהֶן (« et selon leurs abominations »).', rows: [
                row('ahashdarpenim', 'וְהָאֲחַשְׁדַּרְפְּנִים', 'Esther', '« Et les satrapes ».', at('esther', 9, 3, 'Esther 9:3')),
                row('vekhaalilotekhem', 'וְכַעֲלִילוֹתֵיכֶם', 'Ézéchiel', '« Et selon vos actions ».', at('ezechiel', 20, 44, 'Ézéchiel 20:44')),
                row('ouvetoavoteihen', 'וּבְתוֹעֲבוֹתֵיהֶן', 'Ézéchiel', '« Et dans leurs abominations ».', at('ezechiel', 16, 47, 'Ézéchiel 16:47'))
            ] }
        ] },
        { id: 'people', label: 'Personnages', groups: [
            { id: 'age', title: 'Les vies les plus longues', rows: [
                row('metouchelah', 'Métouchélah', '969 ans', 'La plus longue vie rapportée par la Torah.', at('genesis', 5, 27, 'Genèse 5:27')),
                row('yered', 'Yéred', '962 ans', '', at('genesis', 5, 20, 'Genèse 5:20')),
                row('noah', 'Noa\'h', '950 ans', '', at('genesis', 9, 29, 'Genèse 9:29')),
                row('adam-age', 'Adam', '930 ans', '', at('genesis', 5, 5, 'Genèse 5:5')),
                row('chet', 'Chet', '912 ans', '', at('genesis', 5, 8, 'Genèse 5:8')),
                row('kenan', 'Kénan', '910 ans', '', at('genesis', 5, 14, 'Genèse 5:14')),
                row('enosh', 'Énosh', '905 ans', '', at('genesis', 5, 11, 'Genèse 5:11')),
                row('mahalalel', 'Mahalalel', '895 ans', '', at('genesis', 5, 17, 'Genèse 5:17')),
                row('lemekh', 'Lémekh', '777 ans', '', at('genesis', 5, 31, 'Genèse 5:31')),
                row('chem', 'Chem', '600 ans', 'Cent ans à la naissance d\'Arpakhchad, puis cinq cents.', at('genesis', 11, 11, 'Genèse 11:11'))
            ] },
            { id: 'family', title: 'De très grandes familles', rows: [
                row('rehavam', 'Ré\'havam', '88 enfants', '28 fils et 60 filles.', at('chroniques', 40, 21, '2 Chroniques 11:21')),
                row('gidon', 'Guidon (Gédéon)', '70 fils', '', at('juges', 8, 30, 'Juges 8:30')),
                row('ahav', 'A\'hav (Achab)', '70 fils', '', at('rois', 32, 1, '2 Rois 10:1')),
                row('ibtsan', 'Ivtsan', '60 enfants', '30 fils et 30 filles.', at('juges', 12, 9, 'Juges 12:9')),
                row('avdon', 'Avdon', '40 fils', 'Et 30 petits-fils.', at('juges', 12, 14, 'Juges 12:14'))
            ] },
            { id: 'wives', title: 'Le plus grand nombre de femmes', rows: [
                row('chelomo', 'Le roi Chelomo', '1\u00a0000', '700 épouses et 300 concubines.', at('rois', 11, 3, '1 Rois 11:3'))
            ] },
            { id: 'reign', title: 'Les rois', rows: [
                row('menache', 'Le plus long règne : Ménaché', '55 ans', 'Roi de Juda.', at('rois', 43, 1, '2 Rois 21:1')),
                row('zimri', 'Le plus court règne : Zimri', '7 jours', 'Roi d\'Israël.', at('rois', 16, 15, '1 Rois 16:15')),
                row('yoach', 'Le plus jeune roi : Yoach', '7 ans', 'Son âge en montant sur le trône.', at('rois', 34, 1, '2 Rois 12:1'))
            ] },
            { id: 'size', title: 'Les géants', rows: [
                row('goliath', 'Goliath', '6 coudées et un empan', 'Sa taille.', at('samuel', 17, 4, '1 Samuel 17:4')),
                row('og', 'Og, roi du Bachan', '9 coudées', 'La longueur de son lit de fer.', at('deuteronome', 3, 11, 'Deutéronome 3:11'))
            ] },
            { id: 'midrash', title: 'Selon le Midrach', note: 'La Torah ne donne pas son âge : ceci vient de la tradition orale.', rows: [
                row('serah', 'Séra\'h, fille d\'Acher', 'Des siècles', 'Elle compte parmi ceux qui descendirent en Égypte, et le Midrach la retrouve à l\'époque du roi David.', at('genesis', 46, 17, 'Genèse 46:17'))
            ] }
        ] },
        { id: 'time', label: 'Temps', groups: [
            { id: 'first', title: 'Les deux premières parachiot', src: 'Genèse 5 ; 11:32 (Rachi)', rows: [
                row('bereshit-time', 'Béréchit', '1\u00a0556 ans', 'De la Création jusqu\'aux 500 ans de Noa\'h.', at('genesis', 5, 32, 'Genèse 5:32')),
                row('noah-time', 'Béréchit et Noa\'h', '2\u00a0083 ans', 'Jusqu\'à la mort de Téra\'h, père d\'Avraham : plus du tiers des 6\u00a0000 ans.', at('genesis', 11, 32, 'Genèse 11:32'))
            ] },
            { id: 'books-time', title: 'Le temps que couvre chaque livre', note: 'Années comptées depuis la Création, selon la Tradition.', src: 'Seder Olam ; Exode 40:17 ; Nombres 1:1 ; Deutéronome 1:3', rows: [
                row('time-genesis', 'Béréchit', '2\u00a0309 ans', 'De la Création à la mort de Yossef.', at('genesis', 50, 26, 'Genèse 50:26')),
                row('time-exodus', 'Chemot', 'Environ 140 ans', 'De la mort de Yossef au Michkan dressé, en 2449.', at('exode', 40, 17, 'Exode 40:17')),
                row('time-leviticus', 'Vayikra', '1 mois', 'Le mois de Nissan 2449.', at('nombres', 1, 1, 'Nombres 1:1')),
                row('time-numbers', 'Bamidbar', 'Près de 39 ans', 'D\'Iyar 2449 à la quarantième année dans le désert.', at('nombres', 33, 38, 'Nombres 33:38')),
                row('time-deuteronomy', 'Dévarim', '37 jours', 'Du 1er Chevat au 7 Adar, jour de la disparition de Moché.', at('deuteronome', 1, 3, 'Deutéronome 1:3'))
            ] }
        ] }
    ];

    function tab(id) { return TABS.filter(function (t) { return t.id === id; })[0] || TABS[0]; }

    return { TABS: TABS, tab: tab };
}));
