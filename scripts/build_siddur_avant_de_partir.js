// Construit la section « Avant de partir » du Chaharit de semaine (rite séfarade) : data/siddur/chacharit-avant-de-partir.json et sa traduction fr/.
// C'est le petit moment d'étude qui clôt l'office du matin, après les dix souvenirs, avant de quitter la synagogue : « quelques paroles de Torah écrite et orale ».
// Les passages, dans l'ordre :
//   1. « Moché kibel Tora miSinaï » (Avot 1, 1-2) ;
//   2. une michna sur Chabbat (Chabbat 1, 1 : « Yétsiot haChabbat ») et une sur Yom Tov (Beïtsa 1, 1) ;
//   3. « Tana dévé Eliyahou » : celui qui étudie les lois chaque jour (Nidda 73a ; versets : Habaquq 3, 6 et Isaïe 54, 13) ;
//   4. Rabbi 'Hanania ben 'Akachya (Makkot 3, 16 ; verset : Isaïe 42, 21).
// L'écran (js/app/siddur.js, SD_DAY_RULES) replie chaque passage sous son nom ; les consignes en tête (<small>) servent de repère et ne s'affichent pas.
// Les textes hébreux sont ceux de data/michna et data/tanakh, aux signes près du siddour (sans accents, « : » en fin de verset, le Nom écrit « יְהֹוָה »).
// Idempotent : relancer réécrit les mêmes fichiers (puis : node scripts/siddur_fr_tool.js reindex).
const fs = require('fs'), path = require('path');
const S = require('../js/siddurCore.js');
const SID = path.join(__dirname, '..', 'data', 'siddur');
const ID = 'chacharit-avant-de-partir';

// [segment hébreu, traduction française]
const rows = [
    ['<big><b>לפני היציאה</b></big>', null],
    // 1. Avot
    ['<small>משה קבל תורה מסיני (אבות א, א-ב):</small>', 'Quelques paroles de Torah écrite et de Torah orale, à étudier avant de quitter la synagogue.'],
    ['<small>א</small> ' + 'מֹשֶׁה קִבֵּל תּוֹרָה מִסִּינַי, וּמְסָרָהּ לִיהוֹשֻׁעַ, וִיהוֹשֻׁעַ לִזְקֵנִים, וּזְקֵנִים לִנְבִיאִים, וּנְבִיאִים מְסָרוּהָ לְאַנְשֵׁי כְּנֶסֶת הַגְּדוֹלָה. הֵם אָמְרוּ שְׁלשָׁה דְבָרִים: הֱווּ מְתוּנִים בַּדִּין, וְהַעֲמִידוּ תַלְמִידִים הַרְבֵּה, וַעֲשׂוּ סְיָג לַתּוֹרָה:',
        'Moïse reçut la Torah du Sinaï et la transmit à Josué ; Josué aux Anciens, les Anciens aux prophètes, et les prophètes la transmirent aux hommes de la Grande Assemblée. Ceux-ci dirent trois choses : soyez mesurés dans le jugement, formez de nombreux disciples, et faites une haie autour de la Torah. (Avot 1, 1)'],
    ['<small>ב</small> ' + 'שִׁמְעוֹן הַצַּדִּיק הָיָה מִשְּׁיָרֵי כְּנֶסֶת הַגְּדוֹלָה. הוּא הָיָה אוֹמֵר: עַל שְׁלשָׁה דְבָרִים הָעוֹלָם עוֹמֵד, עַל הַתּוֹרָה וְעַל הָעֲבוֹדָה וְעַל גְּמִילוּת חֲסָדִים:',
        'Chimon le Juste était l’un des derniers membres de la Grande Assemblée. Il disait : le monde repose sur trois choses : sur la Torah, sur le service (divin) et sur les actes de bonté. (Avot 1, 2)'],
    // 2. Chabbat et Yom Tov
    ['<small>משניות לשבת וליום טוב (שבת א, א; ביצה א, א):</small>', 'Deux michnayot : l’une pour Chabbat, l’autre pour Yom Tov.'],
    ['<b>שַׁבָּת:</b> יְצִיאוֹת הַשַּׁבָּת. שְׁתַּיִם שֶׁהֵן אַרְבַּע בִּפְנִים. וּשְׁתַּיִם שֶׁהֵן אַרְבַּע בַּחוּץ:',
        'Chabbat : Les « sorties » (transports) du Chabbat sont deux, qui font quatre à l’intérieur, et deux, qui font quatre à l’extérieur. (Chabbat 1, 1)'],
    ['<b>יוֹם טוֹב:</b> בֵּיצָה שֶׁנּוֹלְדָה בְיוֹם טוֹב. בֵּית שַׁמַּאי אוֹמְרִים תֵּאָכֵל. וּבֵית הִלֵּל אוֹמְרִים לֹא תֵאָכֵל:',
        'Yom Tov : Un œuf pondu un jour de fête : Beit Chammaï disent qu’on peut le manger, et Beit Hillel disent qu’on ne le mange pas. (Beïtsa 1, 1)'],
    // 3. Tana dévé Eliyahou
    ['<small>תנא דבי אליהו (נדה עג.):</small>', 'Une parole de l’école d’Élie, sur l’étude des lois (halakhot).'],
    ['תָּנָא דְבֵי אֵלִיָּהוּ. כָּל הַשּׁוֹנֶה הֲלָכוֹת בְּכָל יוֹם, מֻבְטָח לוֹ שֶׁהוּא בֶן הָעוֹלָם הַבָּא. שֶׁנֶּאֱמַר: הֲלִיכוֹת עוֹלָם לוֹ. אַל תִּקְרֵי הֲלִיכוֹת, אֶלָּא הֲלָכוֹת:',
        'On a enseigné à l’école d’Élie : celui qui étudie les lois chaque jour a l’assurance d’être du monde à venir, car il est dit : « Les voies (halikhot) du monde sont à Lui » (Habaquq 3, 6) ; ne lis pas halikhot, mais halakhot. (Nidda 73a)'],
    ['אָמַר רַבִּי אֶלְעָזָר אָמַר רַבִּי חֲנִינָא: תַּלְמִידֵי חֲכָמִים מַרְבִּים שָׁלוֹם בָּעוֹלָם, שֶׁנֶּאֱמַר: וְכָל בָּנַיִךְ לִמּוּדֵי יְהֹוָה, וְרַב שְׁלוֹם בָּנָיִךְ. אַל תִּקְרֵי בָּנַיִךְ, אֶלָּא בּוֹנָיִךְ:',
        'Rabbi Éléazar a dit au nom de Rabbi ’Hanina : les disciples des sages augmentent la paix dans le monde, car il est dit : « Tous tes enfants seront disciples de l’Éternel, et grande sera la paix de tes enfants » (Isaïe 54, 13) ; ne lis pas banaïkh (tes enfants), mais bonaïkh (tes bâtisseurs). (Berakhot 64a)'],
    // 4. Rabbi 'Hanania ben 'Akachya
    ['<small>רבי חנניא בן עקשיא (מכות ג, טז):</small>', 'Pour conclure : la parole de Rabbi ’Hanania ben ’Akachya, qui clôt le traité Makkot.'],
    ['רַבִּי חֲנַנְיָא בֶן עֲקַשְׁיָא אוֹמֵר: רָצָה הַקָּדוֹשׁ בָּרוּךְ הוּא לְזַכּוֹת אֶת יִשְׂרָאֵל, לְפִיכָךְ הִרְבָּה לָהֶם תּוֹרָה וּמִצְוֹת, שֶׁנֶּאֱמַר: <small>(ישעיה מב, כא)</small> יְהֹוָה חָפֵץ לְמַעַן צִדְקוֹ, יַגְדִּיל תּוֹרָה וְיַאְדִּיר:',
        'Rabbi ’Hanania ben ’Akachya dit : le Saint, béni soit-Il, a voulu donner du mérite à Israël ; c’est pourquoi Il leur a multiplié la Torah et les commandements, ainsi qu’il est dit : « L’Éternel s’est complu, pour le triomphe de Sa justice, à rendre la Torah grande et glorieuse » (Isaïe 42, 21). (Makkot 3, 16)']
];

// Typographie française : insécable avant « : » et à l'intérieur des guillemets, fine insécable avant « ; ».
const typo = s => s.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ :/g, '\u00a0:').replace(/ ;/g, '\u202f;');
rows.forEach(r => { if (r[1]) r[1] = typo(r[1]); });
const segments = rows.map(r => r[0]);
const t = {};
rows.forEach((r, i) => { if (i > 0) t[i] = [S.fingerprint(r[0]), r[1]]; });

const section = { v: 1, id: ID, he: 'תוספות לשחרית › לפני היציאה', fr: 'Avant de partir', ref: typo('Étude à la fin de l’office du matin : Avot 1, 1-2 ; Chabbat 1, 1 ; Beïtsa 1, 1 ; Nidda 73a ; Makkot 3, 16'), segments };
fs.writeFileSync(path.join(SID, ID + '.json'), JSON.stringify(section) + '\n');
fs.writeFileSync(path.join(SID, 'fr', ID + '.json'), JSON.stringify({ v: 1, id: ID, t }) + '\n');

// index.json : la section clôt le Chaharit de semaine, après les dix souvenirs. Idempotent.
const idxPath = path.join(SID, 'index.json');
const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
const group = idx.groups.find(g => g.id === 'chacharit');
const entry = { id: ID, he: section.he, fr: section.fr, segments: segments.length };
const have = group.sections.findIndex(s => s.id === ID);
if (have >= 0) group.sections[have] = entry;
else group.sections.splice(group.sections.findIndex(s => s.id === 'chacharit-dix-souvenirs') + 1, 0, entry);
fs.writeFileSync(idxPath, JSON.stringify(idx) + '\n');
console.log(ID, segments.length, 'segments,', Object.keys(t).length, 'traductions');
