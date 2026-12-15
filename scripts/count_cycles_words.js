// Compte les mots hébreux (ou araméens) du texte de chaque cycle d'étude, dans nos propres données : la hauteur des reliures de l'étagère « Mes livres » (js/cyclesCore.js, VOLUME)
// en est tirée. Seul le texte du livre est compté, sans commentaire ni traduction. Usage : node scripts/count_cycles_words.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

// Les mots d'une valeur JSON : les chaînes à n'importe quelle profondeur, sans balises ; un mot a au moins une lettre hébraïque (le maqaf sépare deux mots).
function words(v) {
    if (typeof v === 'string') return v.replace(/<[^>]*>/g, ' ').split(/[\s־]+/).filter(w => /[א-ת]/.test(w)).length;
    if (Array.isArray(v)) return v.reduce((n, x) => n + words(x), 0);
    if (v && typeof v === 'object') return Object.keys(v).reduce((n, k) => n + words(v[k]), 0);
    return 0;
}
const sum = (files, key) => files.reduce((n, f) => n + words(read(f)[key]), 0);

const michnaIds = [], talmudIds = [];
read('data/michna/index.json').sedarim.forEach(s => s.tractates.forEach(t => michnaIds.push(t.id)));
read('data/talmud/index.json').sedarim.forEach(s => s.tractates.forEach(t => talmudIds.push(t.id)));
const parts = dir => fs.readdirSync(path.join(root, dir)).filter(f => /^p\d+\.json$/.test(f)).map(f => dir + '/' + f);

const out = {
    houmach: sum(['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'].map(b => 'data/tanakh/' + b + '.json'), 'chapters'),
    tehilim: sum(['data/tanakh/psaumes.json'], 'chapters'),
    mishna: sum(michnaIds.map(id => 'data/michna/' + id + '.json'), 'chapters'),
    daf: sum(talmudIds.map(id => 'data/talmud/' + id + '.json'), 'pages'),
    rambam: sum(parts('data/sefarim/rambam'), 'chapters'),
    tanya: sum(parts('data/sefarim/tanya'), 'chapters')
};
console.log(JSON.stringify(out, null, 2));
console.log('tractés : ' + michnaIds.length + ' (Michna), ' + talmudIds.length + ' (Talmud)');
