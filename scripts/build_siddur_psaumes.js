// Ajoute au siddour (data/siddur/) deux sections faites de psaumes, prises sur le Tanakh de l'application (data/tanakh/psaumes.json) :
//  - « Tikoun Haklali » : les dix psaumes 16, 32, 41, 42, 59, 77, 90, 105, 137 et 150 ;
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
const SOURCE = 'Psaumes (Tanakh de l\'application : tanach.us, domaine public), traduction française Bible du Rabbinat 1899';

// Les psaumes du Tikoun Haklali, avec leur numéro en lettres hébraïques.
const TIKOUN = [[16, 'טז'], [32, 'לב'], [41, 'מא'], [42, 'מב'], [59, 'נט'], [77, 'עז'], [90, 'צ'], [105, 'קה'], [137, 'קלז'], [150, 'קנ']];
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
    out.push(section('tikoun-haklali', 'תיקון הכללי', 'Tikoun Haklali (les dix psaumes)', 'תיקון הכללי', [].concat(
        [{ html: '<small>עשרה מזמורים: ' + TIKOUN.map(p => p[1]).join(', ') + '</small>',
            fr: 'Les dix psaumes du Tikoun Haklali, transmis par Rabbi Na’hman de Breslev : ' + TIKOUN.map(p => p[0]).join(', ').replace(/, (\d+)$/, ' et $1') + '.' }],
        TIKOUN.map(p => ({ html: '<small><b>מִזְמוֹר ' + p[1] + '</b></small><br>' + verses(p[0]).join(' '), fr: 'Psaume ' + p[0] + '. ' + versesFr(p[0]).join(' ') }))
    )));
    const v119 = verses(119), f119 = versesFr(119);
    out.push(section('hashkaba', 'השכבה', 'Hashkaba (psaume 119)', 'השכבה', [].concat(
        [{ html: '<small>תהלים קיט : לפי אותיות שם הנפטר ואחר כך אותיות נשמה</small>',
            fr: 'Psaume 119, une strophe par lettre de l’alphabet. On lit d’ordinaire les strophes des lettres du nom du défunt, puis celles du mot « נשמה » (l’âme) : suivez l’usage de votre communauté.' }],
        LETTRES.map((l, i) => ({ html: '<small><b>' + l + '</b></small><br>' + v119.slice(i * 8, i * 8 + 8).join(' '), fr: 'Strophe ' + (i + 1) + ' (' + l.normalize('NFD').replace(/[֑-ׇ]/g, '') + '). ' + f119.slice(i * 8, i * 8 + 8).join(' ') }))
    )));
    return out;
}

const sections = build();
fs.mkdirSync(path.join(DIR, 'fr'), { recursive: true });
sections.forEach(s => {
    fs.writeFileSync(path.join(DIR, s.file.id + '.json'), JSON.stringify(s.file) + '\n');
    fs.writeFileSync(path.join(DIR, 'fr', s.file.id + '.json'), JSON.stringify({ v: 1, id: s.file.id, t: s.t }) + '\n');
});

// index.json : un groupe « psaumes-prieres » (retiré puis remis, pour rester idempotent) ; fr/index.json : le nombre de segments traduits.
const idxPath = path.join(DIR, 'index.json');
const index = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
index.groups = index.groups.filter(g => g.id !== 'psaumes-prieres');
index.groups.push({ id: 'psaumes-prieres', fr: 'Psaumes de prière (Tikoun Haklali, Hashkaba)', sections: sections.map(s => s.entry) });
fs.writeFileSync(idxPath, JSON.stringify(index));
const frIdxPath = path.join(DIR, 'fr', 'index.json');
const frIdx = JSON.parse(fs.readFileSync(frIdxPath, 'utf8'));
sections.forEach(s => { frIdx.sections[s.file.id] = Object.keys(s.t).length; });
fs.writeFileSync(frIdxPath, JSON.stringify(frIdx) + '\n');
console.log(sections.map(s => s.file.id + ' : ' + s.file.segments.length + ' segments').join('\n'));
