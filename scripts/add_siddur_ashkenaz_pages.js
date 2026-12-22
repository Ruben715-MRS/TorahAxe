// Ajoute au siddour ashkénaze deux pages que le « Siddur Ashkenaz » de Sefaria n'a pas : l'allumage des bougies de Chabbat et le deuil (bénédiction de la déchirure, formule de
// consolation). Ce sont des formules courtes, les mêmes dans tous les siddourim ashkénazes ; les pages séfarades du même nom ne convenaient pas (elles font bénir AVANT d'allumer,
// et suivent un autre Tsidouk haDin). Écrit data/siddur/ashkenaz/<id>.json, fr/<id>.json, et les deux index.
// À RELIRE PAR UN RAV (jamais affiché) : les consignes de ces deux pages.
// Usage : node scripts/add_siddur_ashkenaz_pages.js, après build_siddur_ashkenaz.js et avant merge_siddur_fallback.js. Idempotent.
const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');
const DIR = path.resolve(__dirname, '..', 'data', 'siddur', 'ashkenaz');
const B = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, ';
const M = B + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לְהַדְלִיק נֵר שֶׁל ';
const FR = 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui nous as sanctifiés par Tes commandements et nous as ordonné d\'allumer la lumière ';
const PAGES = [
    { group: 'chabbat-accueil', first: true, id: 'chabbat-bougies', he: 'הדלקת נרות שבת', fr: 'Allumage des bougies', lines: [
        ['<small>מדליקים את הנרות, מכסים את הפנים בידיים ומברכים:</small>', 'On allume les bougies, on se couvre les yeux avec les mains, puis on dit la bénédiction :'],
        [M + 'שַׁבָּת:', FR + 'du Chabbat.'],
        ['<small>בערב יום טוב מברכים:</small>', 'La veille d\'un jour de fête, on dit la bénédiction :'],
        [M + '(<small>בשבת:</small> שַׁבָּת וְשֶׁל) יוֹם טוֹב:', FR + '(le Chabbat : du Chabbat et) du jour de fête.']
    ] },
    { group: 'jeunes', id: 'deuil', he: 'אבלות', fr: 'Deuil', lines: [
        ['<small>הקורע על מתו קורע מעומד, ולפני הקריעה מברך:</small>', 'Celui qui déchire son vêtement pour un proche le fait debout, et dit avant la bénédiction :'],
        [B + 'דַּיַּן הָאֱמֶת:', 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, Juge de vérité.'],
        ['<small>המנחם אומר לאבלים:</small>', 'Au moment de les quitter, on dit aux endeuillés :'],
        ['הַמָּקוֹם יְנַחֵם אֶתְכֶם בְּתוֹךְ שְׁאָר אֲבֵלֵי צִיּוֹן וִירוּשָׁלָיִם:', 'Que Dieu vous console parmi les autres endeuillés de Sion et de Jérusalem.']
    ] }
];
const file = (...p) => path.join(DIR, ...p);
const index = JSON.parse(fs.readFileSync(file('index.json'), 'utf8'));
const frIndex = JSON.parse(fs.readFileSync(file('fr', 'index.json'), 'utf8'));
PAGES.forEach(p => {
    const segments = ['<big><b>' + p.he + '</b></big>'].concat(p.lines.map(l => l[0]));
    const t = {};
    p.lines.forEach((l, i) => { t[i + 1] = [S.fingerprint(l[0]), l[1].replace(/ :/g, '\u00a0:')]; });
    fs.writeFileSync(file(p.id + '.json'), JSON.stringify({ v: 1, id: p.id, he: p.he, fr: p.fr, ref: 'Formules usuelles du siddour ashkénaze', segments: segments }) + '\n');
    fs.writeFileSync(file('fr', p.id + '.json'), JSON.stringify({ v: 1, id: p.id, t: t }) + '\n');
    frIndex.sections[p.id] = p.lines.length;
    const g = index.groups.find(x => x.id === p.group);
    index.groups.forEach(x => { x.sections = x.sections.filter(s => s.id !== p.id); });
    const entry = { id: p.id, he: p.he, fr: p.fr, segments: segments.length };
    if (p.first) g.sections.unshift(entry); else g.sections.push(entry);
});
fs.writeFileSync(file('index.json'), JSON.stringify(index));
fs.writeFileSync(file('fr', 'index.json'), JSON.stringify(frIndex) + '\n');
console.log(PAGES.length, 'pages ajoutées');
