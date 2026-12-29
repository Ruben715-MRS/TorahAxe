// L'écran de 'Hanouka lisait ses textes sans l'index du Siddour : en rite ashkénaze ou 'Habad, les sections reprises du rite
// séfarade étaient cherchées dans le dossier du rite, et l'écran affichait « Le texte n'a pas pu être chargé ».
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test("l'écran de 'Hanouka charge l'index du Siddour avant les textes", () => {
    const code = fs.readFileSync(path.join(__dirname, '..', 'js/app/hanouka.js'), 'utf8');
    assert.match(code, /sdLoadIndex\(\)\.then\(\(\) => Promise\.all\(\[sdLoadSection\('hanouka-allumage'\)/);
});
