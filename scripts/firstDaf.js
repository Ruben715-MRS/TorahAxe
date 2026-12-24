// « Ma première page de Guémara » (js/firstDafCore.js, js/app/first-daf.js) : les deux premières pages de Berakhot (2a, 2b) avec Rachi, Tossafot et leur plan,
// réunies dans un petit fichier qui reste dans l'application : l'initiation s'ouvre sans télécharger tout le Talmud.
// À relancer si data/talmud/berakhot.json, ses commentaires ou les plans 2a et 2b changent (tests/firstDaf.test.js le signale) : node scripts/firstDaf.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'data/premiere-page.json');

function build() {
    const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/talmud', f), 'utf8'));
    const G = read('berakhot.json'), R = read('rashi-berakhot.json'), T = read('tosafot-berakhot.json');
    return JSON.stringify({ v: 1, pages: ['2a', '2b'].map((label, i) => ({ label: label, layout: read('daf/berakhot/' + label + '.json'), G: G.pages[i], R: R.pages[i], T: T.pages[i] })) }) + '\n';
}

module.exports = { build, OUT };
if (require.main === module) { fs.writeFileSync(OUT, build()); console.log(path.relative(ROOT, OUT)); }
