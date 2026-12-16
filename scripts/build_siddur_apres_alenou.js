// Construit la section « Après Alénou » du Chaharit de semaine (rite séfarade) : data/siddur/chacharit-apres-alenou.json et sa traduction fr/.
// Les passages facultatifs, dans l'ordre où le Maguen Avot les donne :
//   1. les versets « Vayomer im chamoa' tichma' » (Chemot 15:26, Michlé 3:18, 3:17, 18:10, 9:11) ;
//   2. le psaume 27 (« LéDavid Adonaï ori »), dit surtout de Roch 'Hodech Eloul à Hocha'ana Raba ;
//   3. le Kaddich Yé Chélama (le Kaddich du Qavé sans le paragraphe « 'Al Israël » ; texte et traduction repris tels quels), que l'on dit si l'on a dit les versets ;
//   4. les Téhilim pour les 'Hayalim : psaumes 130, 121 et 20, puis la prière « A'hénou kol bét Israël ».
// L'écran (js/app/siddur.js, SD_DAY_RULES) replie chacun de ces passages sous son nom ; les consignes en tête (<small>) servent de repère et ne s'affichent pas.
// Les versets et les psaumes viennent de data/tanakh/ (exode, proverbes, psaumes) : jamais retapés. On en retire seulement les accents, le maqaf, le paseq et les
// notes de paragraphe, et l'on écrit « : » à la fin des versets, comme dans le reste du siddour. Les traductions françaises des psaumes sont celles du Rabbinat (1899).
// Idempotent : relancer réécrit les mêmes fichiers (puis : node scripts/siddur_fr_tool.js reindex).
const fs = require('fs'), path = require('path');
const S = require('../js/siddurCore.js');
const ROOT = path.join(__dirname, '..', 'data');
const SID = path.join(ROOT, 'siddur');
const ID = 'chacharit-apres-alenou';
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const book = n => json(path.join(ROOT, 'tanakh', n + '.json'));
const ex = book('exode'), pr = book('proverbes'), ps = book('psaumes');
const qave = json(path.join(SID, 'chacharit-qave.json'));
const qaveFr = json(path.join(SID, 'fr', 'chacharit-qave.json')).t;

// Un verset du Tanakh, tel que le siddour l'écrit : sans accents (ni meteg, ni paseq), sans maqaf, « : » en fin de verset, le Nom écrit « יְהֹוָה ».
function clean(he) {
    return he
        .replace(/\((?:ס|פ)\)|\{(?:ס|פ)\}/g, '')
        .replace(/[\u0591-\u05AF\u05BD\u05C0\u05C4\u05C5\u200C\u200D\u034F]/g, '')
        .replace(/\u05BA/g, '\u05B9')                   // holam haser (מִצְוֺתָיו) -> holam
        .replace(/\u05BE/g, ' ')                         // maqaf
        .replace(/\u05C3/g, ':')                         // sof pasouq
        .replace(/(י[\u05B0-\u05BC]*ה)(ו\u05B8ה)/g, '$1\u05B9$2')   // le Nom, avec ou sans préfixe : יְהוָה, לַיהוָה -> יְהֹוָה, לַיהֹוָה (graphie du siddour)
        .replace(/\s+/g, ' ').replace(/\s+:/g, ':').trim();
}
const verse = (b, c, v) => clean(b.chapters[c - 1][v - 1]);
const verseFr = (b, c, v) => b.french[c - 1][v - 1];
// Les premiers mots (le titre du psaume : « Chir hamaalot »…) en gras, comme dans les autres psaumes du siddour.
const psalm = (n, titleWordCount) => {
    const words = ps.chapters[n - 1].map(clean).join(' ').split(' ');
    return '<b>' + words.slice(0, titleWordCount).join(' ') + '</b> ' + words.slice(titleWordCount).join(' ');
};
const psalmFr = n => ps.french[n - 1].join(' ').replace(/"([^"]*)"/g, '« $1 »').replace(/\s+/g, ' ').trim();
const ref = s => ' <small>(' + s + ')</small>';

const KADDICH = [13, 15];                // Yitgadal… puis Yé chélama… du Qavé ; le segment 14 (« 'Al Israël ve'al rabanan ») n'est pas dit dans le Kaddich Yé Chélama
const ACHENOU = 'אַחֵינוּ כָּל בֵּית יִשְׂרָאֵל, הַנְּתוּנִים בַּצָּרָה וּבַשִּׁבְיָה, הָעוֹמְדִים בֵּין בַּיָּם וּבֵין בַּיַּבָּשָׁה. הַמָּקוֹם יְרַחֵם עֲלֵיהֶם, וְיוֹצִיאֵם מִצָּרָה לִרְוָחָה, וּמֵאֲפֵלָה לְאוֹרָה, וּמִשִּׁעְבּוּד לִגְאֻלָּה, הַשְׁתָּא בַּעֲגָלָא וּבִזְמַן קָרִיב, וְאִמְרוּ אָמֵן.';

// [segment, traduction française]
const rows = [
    ['<big><b>אחר עלינו</b></big>', null],
    // 1. Versets
    ['<small>יש נוהגים לומר פסוקים אלו אחר התפילה, ואחריהם את המזמורים הבאים:</small>', 'Certains ont l’habitude de réciter ces versets après la prière, puis les psaumes qui suivent :'],
    [verse(ex, 15, 26), 'Il dit : « Si tu écoutes attentivement la voix de l’Éternel, ton Dieu, si tu fais ce qui est droit à Ses yeux, si tu prêtes l’oreille à Ses commandements et observes toutes Ses lois, aucune des maladies que J’ai infligées à l’Égypte, je ne te les infligerai, car Moi, l’Éternel, je suis ton guérisseur. »'],
    [verse(pr, 3, 18) + ref('משלי ג, יח') + ' ' + verse(pr, 3, 17) + ref('שם יז'), 'Elle est un arbre de vie pour ceux qui la saisissent, et ceux qui s’y attachent sont heureux. (Proverbes 3, 18) Ses voies sont des voies de douceur, et tous ses sentiers sont paix. (Proverbes 3, 17)'],
    [verse(pr, 18, 10) + ref('שם יח, י') + ' ' + verse(pr, 9, 11) + ref('שם ט, יא'), 'Le nom de l’Éternel est une tour fortifiée : le juste s’y réfugie et est hors d’atteinte. (Proverbes 18, 10) Car c’est par moi que se multiplieront tes jours, et que des années de vie te seront ajoutées. (Proverbes 9, 11)'],
    // 2. Psaume 27
    ['<small>יש האומרים מזמור זה רק מראש חודש אלול עד הושענא רבה:</small>', 'Certains ne récitent ce psaume qu’entre Roch ’Hodech Eloul et Hocha’ana Raba :'],
    [psalm(27, 1), psalmFr(27)],
    // 3. Kaddich Yé Chélama
    ['<small>קדיש יהא שלמא, למי שאמר את הפסוקים (ואת המזמור) שלמעלה:</small>', 'Kaddich Yé Chélama : on le dit si l’on a récité les versets qui précèdent (et, selon la période, le psaume).'],
    ...KADDICH.map(k => [qave.segments[k], qaveFr[k][1]]),
    // 4. Téhilim pour les 'Hayalim
    ['<small>מזמורים לשמירת חיילי ישראל, הנהוג בקהילות אחר התפילה:</small>', 'Téhilim pour les ’Hayalim (les soldats d’Israël), lus chaque jour dans certaines communautés après Cha’harit :'],
    [psalm(130, 2), psalmFr(130)],
    [psalm(121, 2), psalmFr(121)],
    [psalm(20, 3), psalmFr(20)],
    ['<b>אַחֵינוּ</b>' + ACHENOU.slice('אַחֵינוּ'.length), 'Nos frères, toute la maison d’Israël, qui sont dans la détresse et la captivité, qui se trouvent sur la mer comme sur la terre ferme : que le Tout-Présent ait pitié d’eux, qu’Il les fasse sortir de la détresse vers la délivrance, des ténèbres vers la lumière, de l’asservissement vers la rédemption, maintenant, promptement et dans un temps proche ; et dites : Amen.']
];

const segments = rows.map(r => r[0]);
const t = {};
rows.forEach((r, i) => {
    if (i === 0) return;
    const fr = r[1];
    t[i] = [S.fingerprint(r[0]), fr];
});

const section = { v: 1, id: ID, he: 'שחרית לימי החול › אחר עלינו', fr: 'Après Alénou', ref: 'Versets et psaumes facultatifs après Alénou (Maguen Avot) ; Téhilim pour les ’Hayalim', segments };
fs.writeFileSync(path.join(SID, ID + '.json'), JSON.stringify(section) + '\n');
fs.writeFileSync(path.join(SID, 'fr', ID + '.json'), JSON.stringify({ v: 1, id: ID, t }) + '\n');

// index.json : la section suit Alénou dans le Chaharit de semaine (avant les treize principes). Idempotent.
const idxPath = path.join(SID, 'index.json');
const idx = json(idxPath);
const group = idx.groups.find(g => g.id === 'chacharit');
const entry = { id: ID, he: section.he, fr: section.fr, segments: segments.length };
const have = group.sections.findIndex(s => s.id === ID);
if (have >= 0) group.sections[have] = entry;
else group.sections.splice(group.sections.findIndex(s => s.id === 'chacharit-alenou') + 1, 0, entry);
fs.writeFileSync(idxPath, JSON.stringify(idx) + '\n');
console.log(ID, segments.length, 'segments,', Object.keys(t).length, 'traductions');
