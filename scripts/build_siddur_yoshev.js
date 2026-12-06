// Ajoute au siddour la section « Vihi Noam et Yoshev besséter » (usage séfarade de Hanouka : sept fois, après l'allumage) :
// data/siddur/hanouka-yoshev-besseter.json, sa traduction (data/siddur/fr/hanouka-yoshev-besseter.json) et ses entrées dans
// data/siddur/index.json (juste après Maoz Tsour), fr/index.json, et les index 'Habad et ashkénaze (section reprise du séfarade).
// Texte hébreu et français : data/tanakh/psaumes.json (Ps 90, 17 puis Ps 91 ; sans les accents de cantillation, comme le siddour).
// Idempotent. Usage : node scripts/build_siddur_yoshev.js
const fs = require('fs');
const path = require('path');
const SiddurCore = require('../js/siddurCore.js');
const DIR = path.resolve(__dirname, '..', 'data', 'siddur');
const ID = 'hanouka-yoshev-besseter';
const HE = 'ויהי נועם ויושב בסתר › חנוכה';
const FR = 'Vihi Noam et Yoshev besséter (Hanouka)';

const ps = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'tanakh', 'psaumes.json'), 'utf8'));
const clean = s => s.replace(/[֑-֯׀]/g, '').replace(/\s+/g, ' ').trim();
const vihi = ps.chapters[89][16], vihiFr = ps.french[89][16];
const verses = ps.chapters[90].map(clean), versesFr = ps.french[90];

const segments = ['<b><big><b>וִיהִי נֹעַם וְיֹשֵׁב בְּסֵתֶר</b></big></b>', '<b>' + clean(vihi) + '</b>'].concat(verses);
const t = {};
const put = (i, fr) => { t[i] = [SiddurCore.fingerprint(segments[i]), fr]; };
put(1, vihiFr);
versesFr.forEach((fr, k) => put(k + 2, fr));

const about = {
    contexte: 'Usage séfarade : après l\'allumage, on récite sept fois « Vihi noam » (Ps 90, 17), puis le Psaume 91 en entier, chaque soir de Hanouka. Il est rapporté par le Ben Ish \'Haï (Vayéchev, 1re année, § 23), le Kaf haHa\'haïm (Ora\'h \'Haïm 670, 6) et Rabbi \'Haïm Palaggi (Moèd lékhol \'haï 27, 13).',
    sens: 'Une ségoula de protection (chémira) pour toute l\'année ; le Tachbets (§ 258) rapporte que les Hasmonéens récitaient sept fois ce psaume avant le combat. C\'est une bonne pratique (minhag), pas une obligation : celui qui ne la récite pas a pleinement accompli la mitsva de l\'allumage.'
};
fs.writeFileSync(path.join(DIR, ID + '.json'), JSON.stringify({ v: 1, id: ID, he: HE, fr: FR, ref: 'Psaumes 90, 17 et 91 (texte de data/tanakh/psaumes.json)', about: about, segments: segments }) + '\n');
fs.mkdirSync(path.join(DIR, 'fr'), { recursive: true });
fs.writeFileSync(path.join(DIR, 'fr', ID + '.json'), JSON.stringify({ v: 1, id: ID, t: t }) + '\n');

const entry = { id: ID, he: HE, fr: FR, segments: segments.length };
function patchIndex(file, extra) {
    const idx = JSON.parse(fs.readFileSync(file, 'utf8'));
    const g = idx.groups.filter(x => x.id === 'temps')[0];
    const e = Object.assign({}, entry, extra || {});
    const same = g.sections.findIndex(s => s.id === ID);
    if (same !== -1) g.sections[same] = e;
    else g.sections.splice(g.sections.findIndex(s => s.id === 'hanouka-maoz-tsour') + 1, 0, e);
    fs.writeFileSync(file, JSON.stringify(idx));
}
patchIndex(path.join(DIR, 'index.json'));
patchIndex(path.join(DIR, 'habad', 'index.json'), { from: 'sefarade' });
patchIndex(path.join(DIR, 'ashkenaz', 'index.json'), { from: 'sefarade' });
const frFile = path.join(DIR, 'fr', 'index.json');
const frIdx = JSON.parse(fs.readFileSync(frFile, 'utf8'));
const ordered = {};
Object.keys(frIdx.sections).forEach(k => { if (k === ID) return; ordered[k] = frIdx.sections[k]; if (k === 'hanouka-maoz-tsour') ordered[ID] = Object.keys(t).length; });
if (!(ID in ordered)) ordered[ID] = Object.keys(t).length;
frIdx.sections = ordered;
fs.writeFileSync(frFile, JSON.stringify(frIdx));
console.log(ID + ' : ' + segments.length + ' segments, ' + Object.keys(t).length + ' traductions');
