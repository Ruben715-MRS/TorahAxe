// Ajoute au siddour (data/siddur/) deux sections faites de psaumes, prises sur le Tanakh de l'application (data/tanakh/psaumes.json) :
//  - « Tikoun Haklali » : les dix psaumes 16, 32, 41, 42, 59, 77, 90, 105, 137 et 150 ;
//  - « Iggeret HaRamban » : la lettre du Ramban à son fils sur l'humilité (hébreu vocalisé : Sefaria, Torat Emet 357 ; traduction française de l'application, scripts/sources/iggeret-haramban.json) ;
//  - « Hashkaba » : le psaume 119, une strophe (8 versets) par lettre de l'alphabet, pour lire les lettres du nom du défunt puis celles de « נשמה ».
// Le texte hébreu est celui de tanach.us (domaine public) sans les signes de cantillation, comme le reste du siddour ; la traduction française est
// celle de la Bible du Rabbinat 1899, déjà dans data/tanakh/psaumes.json (domaine public). Pour une lecture (qeré / ketiv), on garde le mot lu (qeré).
// Contenu halakhique **à relire par une personne compétente** (choix des psaumes et des strophes, usage selon les communautés).
// Usage : node scripts/build_siddur_psaumes.js     puis : node scripts/merge_siddur_fallback.js   (reprend le nouveau groupe dans les siddourim 'Habad et ashkénaze)
// Idempotent : relancer réécrit les mêmes fichiers et ne duplique rien dans index.json.

const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'data', 'siddur');
const PSALMS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'tanakh', 'psaumes.json'), 'utf8'));
const RAMBAN = JSON.parse(fs.readFileSync(path.join(__dirname, 'sources', 'iggeret-haramban.json'), 'utf8'));
const SOURCE = 'Psaumes (Tanakh de l\'application : tanach.us, domaine public), traduction française Bible du Rabbinat 1899';

// Les psaumes du Tikoun Haklali, avec leur numéro en lettres hébraïques.
const TIKOUN = [[16, 'טז'], [32, 'לב'], [41, 'מא'], [42, 'מב'], [59, 'נט'], [77, 'עז'], [90, 'צ'], [105, 'קה'], [137, 'קלז'], [150, 'קנ']];
// Textes d'introduction et de conclusion du Tikoun Haklali (Wikisource hébreu, « תיקון הכללי », domaine public ; usage breslev courant).
// Le texte de la prière finale n'est pas vocalisé dans la source ; on le garde tel quel plutôt que d'inventer des voyelles.
// Contenu liturgique **à relire par une personne compétente** (nikoud, usage selon les communautés) : note pour le développeur, jamais affichée dans l'application.
const YEHI_RATSON = 'יְהִי רָצוֹן מִלְּפָנֶיךָ יְהוָה אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ הַבּוֹחֵר בְּדָוִד עַבְדּוֹ וּבְזַרְעוֹ אַחֲרָיו וְהַבּוֹחֵר בְּשִׁירוֹת וְתִשְׁבָּחוֹת, שֶׁתֵּפֶן בְּרַחֲמִים אֶל קְרִיאַת מִזְמוֹרֵי תְּהִלִּים שֶׁאֶקְרָא כְּאִלּוּ אֲמָרָם דָּוִד הַמֶּלֶךְ עָלָיו הַשָּׁלוֹם בְּעַצְמוֹ וּזְכוּתוֹ יָגֵן עָלֵינוּ. וְיַעֲמֹד לָנוּ זְכוּת פְּסוּקֵי תְּהִלִּים וּזְכוּת תֵּבוֹתֵיהֶם וְאוֹתִיּוֹתֵיהֶם וּנְקֻדּוֹתֵיהֶם וְטַעֲמֵיהֶם וְהַשֵּׁמוֹת הַיּוֹצְאִים מֵהֶם מֵרָאשֵׁי תֵּבוֹת וּמִסּוֹפֵי תֵּבוֹת, לְכַפֵּר פְּשָׁעֵינוּ וַעֲוֹנוֹתֵינוּ וְחַטֹּאתֵינוּ, וּלְזַמֵּר עָרִיצִים וּלְהַכְרִית כָּל הַחוֹחִים וְהַקּוֹצִים הַסּוֹבְבִים אֶת הַשּׁוֹשַׁנָּה הָעֶלְיוֹנָה, וּלְחַבֵּר אֵשֶׁת נְעוּרִים עִם דּוֹדָהּ בְּאַהֲבָה וְאַחֲוָה וְרֵעוּת, וּמִשָּׁם יִמָּשֵׁךְ לָנוּ שֶׁפַע לְנֶפֶשׁ רוּחַ וּנְשָׁמָה לְטַהֲרֵנוּ מֵעֲוֹנוֹתֵינוּ וְלִסְלֹחַ חַטֹּאתֵינוּ וּלְכַפֵּר פְּשָׁעֵינוּ, כְּמוֹ שֶׁסָּלַחְתָּ לְדָוִד שֶׁאָמַר מִזְמוֹרִים אֵלּוּ לְפָנֶיךָ, כְּמוֹ שֶׁנֶּאֱמַר: גַּם יְהוָה הֶעֱבִיר חַטָּאתְךָ לֹא תָמוּת. וְאַל תִּקָּחֵנוּ מֵהָעוֹלָם הַזֶּה קֹדֶם זְמַנֵּנוּ עַד מְלֹאת שְׁנוֹתֵינוּ בָּהֶם שִׁבְעִים שָׁנָה, בְּאֹפֶן שֶׁנּוּכַל לְתַקֵּן אֵת אֲשֶׁר שִׁחַתְנוּ. וּזְכוּת דָּוִד הַמֶּלֶךְ עָלָיו הַשָּׁלוֹם יָגֵן עָלֵינוּ וּבְעַדֵנוּ שֶׁתַּאֲרִיךְ אַפְּךָ עַד שׁוּבֵנוּ אֵלֶיךָ בִּתְשׁוּבָה שְׁלֵמָה לְפָנֶיךָ. וּמֵאוֹצַר מַתְּנַת חִנָּם חָנֵּנוּ, כְּדִכְתִיב: וְחַנֹּתִי אֶת אֲשֶׁר אָחֹן וְרִחַמְתִּי אֶת אֲשֶׁר אֲרַחֵם. וּכְשֵׁם שֶׁאָנוּ אוֹמְרִים לְפָנֶיךָ שִׁירָה בָּעוֹלָם הַזֶּה, כָּךְ נִזְכֶּה לוֹמַר לְפָנֶיךָ יְהוָה אֱלֹהֵינוּ שִׁיר וּשְׁבָחָה לָעוֹלָם הַבָּא. וְעַל יְדֵי אֲמִירַת תְּהִלִּים תִּתְעוֹרֵר חֲבַצֶּלֶת הַשָּׁרוֹן וְלָשִׁיר בְּקוֹל נָעִים בְּגִילַת וְרַנֵּן, כְּבוֹד הַלְּבָנוֹן נִתַּן לָהּ, הוֹד וְהָדָר בְּבֵית אֱלֹהֵינוּ בִּמְהֵרָה בְּיָמֵינוּ, אָמֵן סֶלָה:';
const HAREINI = 'הֲרֵינִי מְקַשֵּׁר עַצְמִי בַּאֲמִירַת הָעֲשָׂרָה מִזְמוֹרִים אֵלּוּ לְכָל הַצַּדִּיקִים הָאֲמִתִּיִּים שֶׁבְּדוֹרֵנוּ, וּלְכָל הַצַּדִּיקִים הָאֲמִתִּיִּים שׁוֹכְנֵי עָפָר, קְדוֹשִׁים אֲשֶׁר בָּאָרֶץ הֵמָּה, וּבִפְרָט לְרַבֵּנוּ הַקָּדוֹשׁ, צַדִּיק יְסוֹד עוֹלָם, נַחַל נוֹבֵעַ מְקוֹר חָכְמָה, רַבֵּנוּ נַחְמָן בֶּן פֵּיגָא, שֶׁגִּלָּה תִּקּוּן זֶה. זְכוּתָם יָגֵן עָלֵינוּ וְעַל כָּל יִשְׂרָאֵל, אָמֵן:';
const TEFILA_FINALE = 'רבונו של עולם, עלת העלות וסבת כל הסבות אנת לעלא. לעלא מן כלא. ולית לעלא מנך. דלית מחשבה תפיסא בך כלל, ולך דומיה תהלה. ומרומם על כל ברכה ותהלה. אותך אדרש, אותך אבקש, שתחתר חתירה דרך כבושה מאתך, דרך כל העולמות, עד ההשתלשלות שלי, במקום שאני עומד, כפי אשר נגלה לך, יודע תעלומות. ובדרך ונתיב הזה תאיר עלי אורך, להחזירני בתשובה שלמה לפניך באמת כפי רצונך באמת, כפי רצון מבחר הבריאות, לבלי לחשב במחשבתי שום מחשבת חוץ ושום מחשבה ובלבול, שהוא נגד רצונך, רק לדבק במחשבות זכות צחות וקדושות בעבודתך באמת בהשגתך ובתורתך. הט לבי אל עדותיך, ותן לי לב טהור לעבדך באמת. וממצולות ים תוציאני לאור גדול חיש קל מהרה. תשועת יהוה כהרף עין, "לאור באור החיים" כל ימי היותי על פני האדמה; ואזכה לחדש נעורי, הימים שעברו בחשך, להחזירם אל הקדושה, ותהיה יציאתי מן העולם כביאתי, בלא חטא. ואזכה לחזות בנעם יהוה ולבקר בהיכלו, כולו אומר כבוד. אמן נצח סלה ועד:';
// Les 22 strophes du psaume 119 : le nom de chaque lettre, vocalisé.
const LETTRES = ['אָלֶף', 'בֵּית', 'גִּימֶל', 'דָּלֶת', 'הֵא', 'וָו', 'זַיִן', 'חֵית', 'טֵית', 'יוֹד', 'כָּף', 'לָמֶד', 'מֵם', 'נוּן', 'סָמֶךְ', 'עַיִן', 'פֵּא', 'צַדִּי', 'קוֹף', 'רֵישׁ', 'שִׁין', 'תָּו'];

// Nettoie un verset : lecture (qeré) au lieu de l'écriture (ketiv), plus de cantillation, de paseq ni de liant de largeur nulle ; ':' pour la fin du verset.
function cleanVerse(v) {
    return v
        .replace(/[^\s\[\]#]+#\[([^\]]*)\]/g, '$1')
        .replace(/[֑-֯׀ׅׄ‍]/g, '')
        .replace(/׃/g, ':')
        .replace(/\s+/g, ' ')
        .trim();
}
const verses = n => PSALMS.chapters[n - 1].map(cleanVerse);
const versesFr = n => PSALMS.french[n - 1].map(x => x.replace(/\s+/g, ' ').trim());

function section(id, he, fr, indexHe, items) {
    // items : [{ html, fr }] ; le segment 0 est le titre (sans traduction).
    const segments = ['<big><b>' + he + '</b></big>'].concat(items.map(x => x.html));
    const t = {};
    items.forEach((x, i) => { if (x.fr) t[i + 1] = [S.fingerprint(x.html), x.fr]; });
    return { file: { v: 1, id: id, he: he, fr: fr, ref: SOURCE, segments: segments }, t: t, entry: { id: id, he: indexHe, fr: fr, segments: segments.length } };
}

function build() {
    const out = [];
    const titre = (txt, body) => '<small><b>' + txt + '</b></small><br>' + body;
    // Le Tikoun Haklali est un groupe d'onglets : l'intention, chacun des dix psaumes, les versets après la lecture, la prière finale.
    const intention = [].concat(
        [{ html: '<small>עשרה מזמורים: ' + TIKOUN.map(p => p[1]).join(', ') + '</small>',
            fr: 'Les dix psaumes du Tikoun Haklali, transmis par Rabbi Na’hman de Breslev : ' + TIKOUN.map(p => p[0]).join(', ').replace(/, (\d+)$/, ' et $1') + '.' }],
        [{ html: titre('יְהִי רָצוֹן קֹדֶם אֲמִירַת תְּהִלִּים', YEHI_RATSON),
            fr: 'Intention avant les psaumes. Que ta volonté soit, Éternel notre Dieu et Dieu de nos pères, toi qui as choisi David ton serviteur et sa descendance après lui, et qui aimes les chants et les louanges, de porter un regard de miséricorde sur ma lecture des psaumes, comme si le roi David, sur lui la paix, les avait dits lui-même ; que son mérite nous protège. Que nous soient en appui le mérite des versets des Psaumes, de leurs mots, de leurs lettres, de leurs voyelles, de leurs accents et des Noms qui en sortent par les initiales et les finales des mots, pour expier nos fautes, nos iniquités et nos péchés, pour tailler les puissances violentes et retrancher tous les chardons et les épines qui entourent la rose supérieure, et pour unir l’épouse de la jeunesse à son bien-aimé dans l’amour, la fraternité et l’amitié ; et que de là s’écoule sur nous une abondance pour le nefesh, le rou’ah et la néchama, afin de nous purifier de nos iniquités, de pardonner nos péchés et d’expier nos fautes, comme tu as pardonné à David qui a dit ces psaumes devant toi, ainsi qu’il est dit : « L’Éternel a écarté ta faute, tu ne mourras point. » Ne nous retire pas de ce monde avant notre temps, avant que nous ayons accompli nos années, soixante-dix ans, afin que nous puissions réparer ce que nous avons détruit. Que le mérite du roi David, sur lui la paix, nous protège, et que tu patientes jusqu’à notre retour vers toi dans un repentir complet. Dans le trésor des dons gratuits, fais-nous grâce, comme il est écrit : « Je fais grâce à qui je fais grâce et j’ai pitié de qui j’ai pitié. » Et de même que nous disons devant toi un chant dans ce monde-ci, puissions-nous mériter de dire devant toi, Éternel notre Dieu, chant et louange dans le monde à venir. Par la lecture des Psaumes, que se réveille la rose de Saron, pour chanter d’une voix agréable avec joie et allégresse : « La gloire du Liban lui est donnée », la splendeur et la majesté, dans la maison de notre Dieu, bientôt, de nos jours. Amen, sélah.' },
         { html: titre('הֲרֵינִי מְקַשֵּׁר עַצְמִי', HAREINI),
            fr: 'Formule de connexion aux justes. Je me lie, par la récitation de ces dix psaumes, à tous les justes véridiques de notre génération, à tous les justes véridiques qui reposent dans la poussière, « saints qui sont sur la terre », et en particulier à notre saint maître, juste, fondement du monde, source jaillissante, fontaine de sagesse, Rabbi Na’hman fils de Feiga, qui a révélé ce tikoun. Que leur mérite nous protège, nous et tout Israël. Amen.' },
         { html: titre('תהלים צה, א–ג', verses(95).slice(0, 3).join(' ')),
            fr: 'Psaume 95, versets 1 à 3. ' + versesFr(95).slice(0, 3).join(' ') }]
    );
    const psaumes = TIKOUN.map(p => ({ html: verses(p[0]).join(' '), fr: 'Psaume ' + p[0] + '. ' + versesFr(p[0]).join(' ') }));
    const lecture = [{ html: [verses(14)[6], verses(37)[38], verses(37)[39]].join(' '),
            fr: 'Après la lecture. Psaume 14:7 et Psaume 37:39-40. ' + [versesFr(14)[6], versesFr(37)[38], versesFr(37)[39]].join(' ') }];
    const fin = [{ html: TEFILA_FINALE,
            fr: 'Prière finale. Maître du monde, Cause des causes et Origine de toutes les origines, tu es au-dessus, au-dessus de tout, et il n’est rien au-dessus de toi ; aucune pensée ne te saisit en rien, et pour toi le silence est louange ; tu es élevé au-dessus de toute bénédiction et de toute louange. C’est toi que je cherche, toi que je recherche : creuse un passage qui vienne de toi, à travers tous les mondes, jusqu’à mon niveau, là où je me tiens, comme il est dévoilé devant toi, toi qui connais les secrets ; et par ce chemin et ce sentier, fais briller sur moi ta lumière pour me ramener à toi dans un repentir complet, en vérité, selon ta volonté, selon la volonté de l’élite des créatures, afin que je ne pense à aucune pensée extérieure ni à aucune pensée de confusion qui soit contraire à ta volonté, mais que je m’attache seulement à des pensées pures, claires et saintes, dans ton service véritable, dans ta connaissance et dans ta Torah. Incline mon cœur vers tes témoignages, donne-moi un cœur pur pour te servir en vérité. Des profondeurs de la mer, fais-moi sortir vers une grande lumière, vite, promptement : le salut de l’Éternel vient en un clin d’œil, « pour être éclairé de la lumière des vivants » tous les jours de ma vie sur terre ; que je mérite de renouveler ma jeunesse, de ramener à la sainteté les jours passés dans l’obscurité, et que ma sortie de ce monde soit comme mon entrée, sans péché. Que je mérite de contempler la bonté de l’Éternel et de visiter son palais, où tout dit : gloire. Amen, nétsah, sélah, vaèd.' }];
    const groupe = (id, fr, secs) => ({ id: id, fr: fr, sections: secs });
    const tikounSecs = [section('tikoun-haklali-intention', 'כַּוָּנָה', 'Intention avant la prière', 'כַּוָּנָה', intention)]
        .concat(TIKOUN.map((p, i) => section('tikoun-haklali-' + p[0], 'מִזְמוֹר ' + p[1], 'Psaume ' + p[0], 'מזמור ' + p[1], [psaumes[i]])))
        .concat([section('tikoun-haklali-lecture', 'אַחַר הַקְּרִיאָה', 'Après la lecture', 'אחר הקריאה', lecture),
                 section('tikoun-haklali-fin', 'תְּפִלָּה', 'Prière finale', 'תפילה', fin)]);
    out.push(groupe('tikoun-haklali', 'Tikoun Haklali (les dix psaumes)', tikounSecs));
    const v119 = verses(119), f119 = versesFr(119);
    out.push(groupe('hashkaba', 'Hashkaba (psaume 119)', [section('hashkaba', 'השכבה', 'Hashkaba (psaume 119)', 'השכבה', [].concat(
        [{ html: '<small>תהלים קיט : לפי אותיות שם הנפטר ואחר כך אותיות נשמה</small>',
            fr: 'Psaume 119, une strophe par lettre de l’alphabet. On lit d’ordinaire les strophes des lettres du nom du défunt, puis celles du mot « נשמה » (l’âme) : suivez l’usage de votre communauté.' }],
        LETTRES.map((l, i) => ({ html: '<small><b>' + l + '</b></small><br>' + v119.slice(i * 8, i * 8 + 8).join(' '), fr: 'Strophe ' + (i + 1) + ' (' + l.normalize('NFD').replace(/[֑-ׇ]/g, '') + '). ' + f119.slice(i * 8, i * 8 + 8).join(' ') }))
    ))]));
    // La lettre du Ramban : troisième onglet. Texte de Torat Emet 357 (Sefaria) ; la traduction française est celle de l'application.
    // Contenu **à relire par une personne compétente** (note pour le développeur, jamais affichée).
    const ramban = section('iggeret-haramban', 'אגרת הרמב"ן', 'Lettre du Ramban', 'אגרת הרמב"ן', [].concat(
        [{ html: '<small>' + RAMBAN.note + '</small>', fr: RAMBAN.fr_note }],
        RAMBAN.paragraphs.map((x, i) => ({ html: x, fr: RAMBAN.fr[i] }))
    ));
    ramban.file.ref = 'Lettre du Ramban (hébreu : Torat Emet 357, via Sefaria), traduction française de l\'application';
    out.push(groupe('iggeret-haramban', 'Lettre du Ramban', [ramban]));
    return out;
}

const groups = build();
const sections = [].concat(...groups.map(g => g.sections));
fs.mkdirSync(path.join(DIR, 'fr'), { recursive: true });
// Les fichiers de l'ancien découpage (un seul onglet « tikoun-haklali ») sont retirés.
['tikoun-haklali.json', 'fr/tikoun-haklali.json'].forEach(f => fs.rmSync(path.join(DIR, f), { force: true }));
sections.forEach(s => {
    fs.writeFileSync(path.join(DIR, s.file.id + '.json'), JSON.stringify(s.file) + '\n');
    fs.writeFileSync(path.join(DIR, 'fr', s.file.id + '.json'), JSON.stringify({ v: 1, id: s.file.id, t: s.t }) + '\n');
});

// index.json : un groupe par texte (retirés puis remis, pour rester idempotent ; l'ancien groupe « psaumes-prieres » disparaît) ; fr/index.json : le nombre de segments traduits.
const idxPath = path.join(DIR, 'index.json');
const index = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
const mine = new Set(['psaumes-prieres'].concat(groups.map(g => g.id)));
index.groups = index.groups.filter(g => !mine.has(g.id));
groups.forEach(g => index.groups.push({ id: g.id, fr: g.fr, sections: g.sections.map(s => s.entry) }));
fs.writeFileSync(idxPath, JSON.stringify(index));
const frIdxPath = path.join(DIR, 'fr', 'index.json');
const frIdx = JSON.parse(fs.readFileSync(frIdxPath, 'utf8'));
delete frIdx.sections['tikoun-haklali'];
sections.forEach(s => { frIdx.sections[s.file.id] = Object.keys(s.t).length; });
fs.writeFileSync(frIdxPath, JSON.stringify(frIdx) + '\n');
console.log(sections.map(s => s.file.id + ' : ' + s.file.segments.length + ' segments').join('\n'));
