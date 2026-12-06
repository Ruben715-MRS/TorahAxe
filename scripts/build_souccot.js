// Le groupe `souccot` du Siddour (la soucca, Léchev bassoucca, le loulav, les Hocha'anot), pour les trois rites.
//  - Les textes viennent du Siddour ashkénaze de Daat (domaine public, via Sefaria : data/siddur/ashkenaz/souccot-*.json, scripts/build_siddur_ashkenaz.js)
//    et, pour le loulav de 'Habad, de Tehilat Hachem (data/siddur/habad/hm-loulav.json).
//  - Les bénédictions (Léchev bassoucca, Al netilat loulav, Chehé'héyanou) et l'invitation des Ouchpizin sont les mêmes dans tous les rites :
//    le rite séfarade et 'Habad reprennent donc la soucca et le loulav ashkénazes (le loulav de 'Habad garde ses consignes du Rabbi).
//  - Les Hocha'anot diffèrent d'un rite à l'autre : seul le rite ashkénaze les a (pas de source libre trouvée pour les rites séfarade et 'Habad).
//  - « Léchev bassoucca » est composé ici (la bénédiction seule, Choul'han Aroukh, Ora'h 'Haïm 643).
// Usage : node scripts/build_souccot.js, puis node scripts/merge_siddur_fallback.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'data', 'siddur');
const read = (dir, id) => JSON.parse(fs.readFileSync(path.join(ROOT, dir, id + '.json'), 'utf8'));
const write = (dir, doc) => fs.writeFileSync(path.join(ROOT, dir, doc.id + '.json'), JSON.stringify(doc));

const soucca = read('ashkenaz', 'souccot-soucca');
const loulav = read('ashkenaz', 'souccot-loulav');
const hochaanot = read('ashkenaz', 'souccot-hochaanot');
const loulavHabad = read('habad', 'hm-loulav');

const lechev = (name) => ({
    v: 1, id: 'souccot-lechev', he: 'לישב בסוכה', fr: 'Léchev bassoucca',
    ref: 'Choul’han Aroukh, Ora’h ’Haïm 643 (bénédiction)',
    segments: [
        '<big><b>ברכת לישב בסוכה</b></big>',
        '<small>כשאוכלים פת בסוכה, אחר ברכת המוציא, מברכים:</small>',
        'בָּרוּךְ אַתָּה ' + name + ' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לֵישֵׁב בַּסֻּכָּה:'
    ]
});

const RITES = {
    '': { name: 'יְהֹוָה', sections: [soucca, null, loulav] },
    ashkenaz: { name: 'יְהֹוָה', sections: [soucca, null, loulav, hochaanot] },
    habad: { name: 'יְיָ', sections: [soucca, null, Object.assign({}, loulavHabad, { id: 'souccot-loulav', fr: 'Bénédiction du loulav' })] }
};

for (const dir of Object.keys(RITES)) {
    const r = RITES[dir];
    const docs = r.sections.map(d => d || lechev(r.name));
    docs.forEach(d => { if (!(dir === 'ashkenaz' && d.id !== 'souccot-lechev')) write(dir, d); });
    const ip = path.join(ROOT, dir, 'index.json');
    const index = JSON.parse(fs.readFileSync(ip, 'utf8'));
    index.groups = index.groups.filter(g => g.id !== 'souccot');
    index.groups.push({ id: 'souccot', fr: 'Souccot : la soucca et le loulav', sections: docs.map(d => ({ id: d.id, he: d.he, fr: d.fr, segments: d.segments.length })) });
    fs.writeFileSync(ip, JSON.stringify(index));
    console.log(dir || 'sefarade', docs.map(d => d.id).join(', '));
}
