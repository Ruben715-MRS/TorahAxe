// Le Séfer Ha'Ittour de Rabbi Yits'hak ben Abba Mari de Marseille (XIIe siècle) : un livre de data/sefarim/, appelé par scripts/build_sefarim.js.
// Sefaria ne l'a pas : le texte vient de la bibliothèque de Dicta (édition de Lemberg, 1860 ; numérisation automatique, CC BY-SA 4.0), un fichier par page imprimée,
// sans paragraphes ni titres à part. Les parties et les chapitres sont donc repérés par les premiers mots de chacun (PARTS ci-dessous), dans l'ordre du livre ;
// le script s'arrête si l'un d'eux ne se retrouve pas. Les mots ne sont pas retouchés : on retire les appels de note de l'éditeur, « (א) », « (יז) »
// (les notes elles-mêmes ne sont pas dans le texte de Dicta), et on coupe en paragraphes à la ponctuation. La postface de l'éditeur de 1860 n'est pas reprise.
// Le texte n'a pas été comparé à l'imprimé. ITTUR_DIR=<dossier> (avec v1/ et v2/ déjà extraits) évite le téléchargement (unzip est nécessaire sinon).

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = 'https://files.dicta.org.il/library-1-0/';
const SOURCE = { name: 'Dicta, ספר העיטור (Lemberg, 1860), numérisation automatique découpée en chapitres pour l’application', license: 'CC-BY-SA', url: 'https://library.dicta.org.il' };

const GROUPS = [
    ['Les dix traités des actes', 'עשרה מאמרות'],
    ['Lettre Tav (ת) : conditions et échanges', 'אות ת'], ['Lettre Chin (ש) : quittance, association, location', 'אות ש'], ['Lettre Qof (ק) : validation des actes et témoins', 'אות ק'],
    ['Lettre Pé (פ) : gages, dépôts, tutelle', 'אות פ'], ['Lettre Beth (ב) : vente aux enchères, annulation', 'אות ב'], ['Lettre Guimel (ג) : le guet', 'אות ג'],
    ['Lettres Zayin (ז) et Ayin (ע)', 'אותיות ז ע'], ['Lettre ’Heth (ח) : dettes et partages', 'אות ח'], ['Lettre Kaf (כ) : la kétouba', 'אות כ'],
    ['Lettre Mem (מ) : donations et ventes', 'אות מ'], ['Lettre Hé (ה) : aveux et procurations', 'אות ה'], ['Les kiddouchin', 'קידושין'],
    ['La cacherout et la che’hita', 'שחיטה'], ['La mila', 'מילה'], ['Les téfilines', 'תפילין'], ['La bénédiction des mariés', 'ברכת חתנים'], ['Les tsitsit', 'ציצית'],
    ['Les fêtes (Assérèt HaDibrot)', 'עשרת הדברות']
];

// [rang du groupe (-1 : aucun), français, hébreu, unité, [premiers mots de chaque chapitre]] ; `v` : le volume dont la suite commence.
const PARTS = [
    { v: 1 },
    [-1, 'Introduction de l’auteur', 'הקדמה', '', ['הקדמה בשם אל אדיר']],
    [0, 'Les dix traités', 'מאמרות', 'maamar', ['שער הראשון במאמרות ושטרות', 'מאמר שני קנין', 'מאמר שלישי אגב', 'מאמר רביעי אחריות', 'מאמר חמישי נאמנות',
        'מאמר ששי בשמות', 'מאמר שביעי כתיבת', 'מאמר שמיני', 'מאמר תשיעי על המצרנין', 'מאמר עשירי שטרות היוצאין']],
    [1, 'Les conditions', 'תנאין', '', ['תנאי ממון בששי בשבת']],
    [1, 'L’échange', 'תמורה', '', ['תמורה כגון שהחליף']],
    [2, 'La quittance', 'שובר', '', ['אות ש"ין ש\'וב\'ר']],
    [2, 'L’association', 'שיתוף', '', ['אות שני שיתוף']],
    [2, 'Le tiers dépositaire : l’argent', 'שלישות ממון', '', ['אות שי"ן שלישות ממון']],
    [2, 'Le tiers dépositaire : le guet', 'שלישות גט', '', ['שלישות גט שנעשה']],
    [2, 'L’usage', 'שימוש', '', ['אות שין שימוש']],
    [2, 'La location', 'שכירות', '', ['אות שי"ן שכירות']],
    [2, 'L’ouverture et la saisie', 'פתיחא ואדרכתא', '', ['פתיחא ואדרכתא ואכרזתא']],
    [2, 'L’évaluation', 'שומא', '', ['שומא במותב תלתא']],
    [3, 'La validation des actes', 'קיום', '', ['אות קוף קיום']],
    [3, 'La réception des témoignages', 'קבלת העדות', '', ['אות קוף קבלת העדות']],
    [3, 'La caution (kablanout)', 'קבלנות', '', ['אות קוף והוא על שליש קבלנות']],
    [4, 'L’hypothèque', 'אפותיקי', '', ['אות פה פותיקי']],
    [4, 'La décision', 'פסיקתא', '', ['אות פ פסיקתא']],
    [4, 'Le dépôt', 'פקדון', '', ['אות פה פקדון']],
    [4, 'La transaction', 'פשרה', '', ['אות פ פשרה']],
    [4, 'Le prouzboul', 'פרוזבול', '', ['אות פ פרוזבול']],
    [4, 'Le tuteur', 'אפיטרופוס', '', ['אות פא אפיטרופוס']],
    [4, 'Le jugement', 'פסק דין', '', ['אות פא פסק דין']],
    [5, 'L’expertise et l’annonce', 'ביקורת', '', ['אות ב ביקורת']],
    [5, 'L’annulation préalable', 'ביטול מודעי', '', ['אות ב ביטול מודעי']],
    [6, 'Le guet', 'גט', '', ['אות ג גט והלכות']],
    [6, 'La ’halitsa', 'גט חליצה', '', ['אות ג גט חליצה']],
    [6, 'L’affranchissement', 'גט חירות', '', ['אות ג גט חירות']],
    [7, 'L’acquisition pour autrui', 'זיכוי', '', ['אות ז זיכוי']],
    [7, 'Le garant', 'ערב וערב קבלן', '', ['אות ע ערב']],
    [8, 'La dette', 'חוב', 'chapitre', ['אות חית חוב', 'חלק השני מלוה על פה', 'חלק השלישי מלוה על המשכון']],
    [8, 'Le partage des terrains', 'חלוקת קרקעות', '', ['אות ח חלוקת קרקעות']],
    [8, 'Le partage entre associés', 'חלוקת שותפין', '', ['אות ח חלוקת שותפין']],
    [9, 'La kétouba', 'כתובה', '', ['אות כ כתובה']],
    [9, 'La bourse commune', 'כיס', '', ['אות כ כיס']],
    [10, 'La protestation préalable', 'מודעא', '', ['אות מם מודעא']],
    [10, 'La contestation et la présomption de propriété', 'מחאה וחזקה', '', ['מחאה לפי שהחזק']],
    [10, 'La renonciation', 'מחילה', '', ['אות מ מחילה']],
    [10, 'La donation', 'מתנה', '', ['אות מ מתנה']],
    [10, 'La vente de terrains et d’actes', 'מכירת קרקעות ושטרות', '', ['אות מם מכירת קרקעות']],
    [10, 'La femme rebelle', 'מרד', '', ['אות מ מרד']],
    [11, 'L’aveu', 'הודאה', '', ['אות ה הודאה']],
    [11, 'La cession de créance', 'המחאה', '', ['אות ה המחאה']],
    [11, 'La procuration', 'הרשאה', '', ['אות ה הרשאה']],
    [11, 'Le dépôt d’un acte au tribunal', 'הטפסת שטר', '', ['אות הטפסת שטר']],
    [12, 'Les kiddouchin', 'קידושין', '', ['אות קוף קידושין']],
    { v: 2 },
    [13, 'La préparation de la viande', 'הכשר הבשר', '', ['אחל בשמך רחמנא']],
    [13, 'La che’hita', 'הלכות שחיטה', '', ['שער שני הלכות שחיטה']],
    [13, 'Les bêtes taref (téréfot)', 'טריפות', '', ['החלק הרביעית על הטריפות']],
    [13, 'Les signes des animaux permis', 'סימני בהמה חיה ועוף', '', ['החלק החמישי סימני בהמה']],
    [13, 'La couverture du sang', 'כיסוי הדם', '', ['החלק הששי כיסוי הדם']],
    [13, 'Récapitulation des téréfot', 'כלל הטריפות', '', ['כלל הטריפות']],
    [14, 'La mila', 'מילה', 'chapitre', ['השער השלישי: מילה והלכותי', 'חלק שני על המילה', 'חלק השלישי על הנימולין', 'חלק הרביעי על המברך']],
    [15, 'Les téfilines', 'תפילין', 'chapitre', ['החלק הראשון על הקלף', 'חלק הכתיבה', 'חלק הנחתן', 'חלק מקום הנחתן', 'חלק זמן הנחתן', 'חלק הפטור והחיוב', 'חלק השמיני הברכה', 'חלק התשיעי על שיוריהן']],
    [16, 'La bénédiction des mariés', 'ברכת חתנים', 'chapitre', ['שער חמישי: ברכת חתנים', 'שער השני כניסתה לחופה', 'שער שלישי כתובה', 'שער הרביעי שבע ברכות']],
    [17, 'Les tsitsit', 'ציצית', 'chapitre', ['שער ציצית ועליו נשאלתי', 'החלק השני עשייתו', 'חלק שלישי מקום הנחתו']],
    [17, 'Le talit', 'טלית', 'chapitre', ['שער טלית לשלשה חלקים', 'חלק שני התחייבת', 'חלק שלישי על עטיפתה']],
    [17, 'Qui est tenu aux tsitsit', 'אדם', 'chapitre', ['שער שלישי שער אדם', 'חלק שני בברכות', 'החלק השלישי מתן שכר']],
    [18, 'Introduction aux fêtes', 'הקדמת המחבר', '', ['הקדמת המחבר פקודי']],
    [18, 'La soucca', 'סוכה', '', ['הראשון מצות סוכה ברכותיה']],
    [18, 'Le loulav', 'לולב', '', ['שישית הלכות לולב']],
    [18, 'Le chofar et Roch Hachana', 'שופר', '', ['מצות שופר ארבעה חלקים']],
    [18, 'Yom Kippour', 'יום הכפורים', '', ['בעזרת שוכן מעונה. וזהו סדר']],
    [18, 'La Méguila', 'מגלה', '', ['הלכות מגלה רבועית']],
    [18, '’Hanouka', 'חנוכה', '', ['הלכות חנוכה בס"ד פרק']],
    [18, 'Pessa’h', 'הפסח', '', ['הלכות הפסח בסייעתא']],
    [18, 'Les jours de fête (Yom Tov)', 'יום טוב', '', ['הלכות יום טוב בס"ד תנא']],
];
const END_V2 = 'סוף דבר אמר שלמה בחכמתו';   // la postface de l'éditeur

// Les appels de note de l'éditeur de 1860 ; « (שם) » et les autres parenthèses du texte restent.
function clean(text) {
    return text.replace(/\((?:טו|טז|[יכלמ][א-ט]?|[א-ט])\)/g, ' ').replace(/עשרת הדברות\s*$/, '').replace(/\s+/g, ' ').trim();
}

// Coupe en paragraphes d'environ 600 signes, à un « : » ou un « . » ; sans ponctuation, le paragraphe reste long.
function paragraphs(text) {
    const out = [];
    let start = 0;
    const re = /[.:]+ /g;
    let m;
    while ((m = re.exec(text))) {
        const end = m.index + m[0].length;
        const size = end - start;
        const opening = /^(גרסינ|גרסי'|ירושלמי |תשובה |ת"ר )/.test(text.slice(end, end + 8));
        if (size >= 900 || (size >= 450 && m[0][0] === ':') || (size >= 250 && opening)) { out.push(text.slice(start, end).trim()); start = end; }
    }
    const rest = text.slice(start).trim();
    if (rest) { if (out.length && rest.length < 120) out[out.length - 1] += ' ' + rest; else out.push(rest); }
    return out;
}

function download(dir) {
    [1, 2].forEach(n => {
        const to = path.join(dir, 'v' + n);
        const zip = path.join(dir, 'v' + n + '.zip');
        fs.mkdirSync(to, { recursive: true });
        execFileSync('curl', ['-sfL', BASE + 'seferhaittur' + n + '/seferhaittur' + n + '__text_files.zip', '-o', zip]);
        execFileSync('unzip', ['-q', '-o', zip, '-d', to]);
    });
}

function volume(dir, n) {
    const d = path.join(dir, 'v' + n);
    const files = fs.readdirSync(d).filter(f => f.endsWith('.txt')).sort();
    if (files.length < 100) throw new Error('ittur : volume ' + n + ' incomplet (' + files.length + ' pages).');
    return files.map(f => fs.readFileSync(path.join(d, f), 'utf8').trim()).join(' ').replace(/\s+/g, ' ');
}

// Le texte de chaque chapitre : d'un repère au suivant (le dernier de chaque volume va jusqu'à sa fin).
function split(volumes) {
    const marks = [];
    let v = 0, from = 0;
    PARTS.forEach(p => {
        if (p.v) { v = p.v; from = 0; return; }
        p[4].forEach((words, c) => {
            const at = volumes[v].indexOf(words, from);
            if (at < 0) throw new Error('ittur : repère introuvable (volume ' + v + ') : ' + words);
            marks.push({ v: v, at: at, part: p, c: c });
            from = at + words.length;
        });
    });
    const end = volumes[2].indexOf(END_V2);
    if (end < 0) throw new Error('ittur : postface introuvable.');
    return marks.map((m, i) => {
        const next = marks[i + 1];
        const stop = next && next.v === m.v ? next.at : m.v === 2 ? end : volumes[m.v].length;
        return Object.assign({ text: volumes[m.v].slice(m.at, stop) }, m);
    });
}

async function buildIttur(book, { DIR }) {
    let dir = process.env.ITTUR_DIR;
    if (!dir) { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ittur-')); download(dir); }
    const chunks = split({ 1: volume(dir, 1), 2: volume(dir, 2) });
    const out = path.join(DIR, book.id);
    fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    const parts = PARTS.filter(p => !p.v).map((p, k) => {
        const chapters = chunks.filter(x => x.part === p).map(x => paragraphs(clean(x.text)));
        const id = 'p' + (k + 1);
        fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ v: 1, book: book.id, part: id, chapters: chapters }));
        return { id: id, fr: p[1], he: p[2], group: p[0], unit: p[3], chapters: chapters.map(c => c.length) };
    });
    // Les espaces insécables de la ponctuation française, comme dans les autres textes de l'application.
    const fr = s => s.replace(/ ([:;?!])/g, '\u00a0$1');
    parts.forEach(p => { p.fr = fr(p.fr); });
    return { id: book.id, fr: book.fr, he: book.he, author: book.author, desc: fr(book.desc), source: SOURCE, credit: 'dicta', groups: GROUPS.map(g => ({ fr: fr(g[0]), he: g[1] })), parts: parts };
}

module.exports = { buildIttur, split, paragraphs, clean, PARTS };
