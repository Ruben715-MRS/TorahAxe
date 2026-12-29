// Le Tikkoun (js/app/torah-reader.js) et les lecteurs 3D (css/tsitsit-knot.css) partagent le préfixe « tk- » : une règle des
// lecteurs 3D sur une classe du Tikkoun casse la mise en page du rouleau (.tk-row en grille : lignes réduites à 38 % de large).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('css/tsitsit-knot.css ne touche à aucune classe du Tikkoun', () => {
    const reader = new Set(read('js/app/torah-reader.js').match(/\btk-[a-z][a-z-]*/g));
    const used = read('css/tsitsit-knot.css').match(/\.tk-[a-z][a-z-]*/g).map(c => c.slice(1));
    assert.deepStrictEqual([...new Set(used)].filter(c => reader.has(c)), []);
});
