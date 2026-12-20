'use strict';
// Les liens vers le Michné Torah (CommandmentsCore.rambamPartOf) visent des parties qui existent dans data/sefarim/index.json, avec le bon nom.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/commandmentsCore.js');
const book = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/sefarim/index.json'), 'utf8')).books.find(b => b.id === 'rambam');

test('Michné Torah : les noms de lois mènent à la bonne partie', () => {
    const at = label => book.parts[C.rambamPartOf(label)].fr;
    assert.strictEqual(at('Rambam, Hilkhot Melakhim'), 'Les rois et les guerres');
    assert.strictEqual(at('Rambam, lois de ’Hanouka'), 'La Méguila et ’Hanouka');
    assert.strictEqual(at('Maïmonide, Lois des jeûnes'), 'Les jeûnes');
    assert.strictEqual(at('Rambam, Téchouva'), 'Le repentir (Techouva)');
    assert.strictEqual(at('Rambam, Mishné Torah, Hilkhot Yessodé ha-Torah'), 'Les fondements de la Torah');
    assert.strictEqual(at('Lois du vol'), 'Le vol');
});
