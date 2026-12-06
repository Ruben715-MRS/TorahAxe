// Les raccourcis épinglés proposés par défaut sur l'accueil du siddour.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const src = fs.readFileSync(__dirname + '/../js/app/siddur.js', 'utf8');
const rayons = new Function(/const SD_RAYONS = \[[\s\S]*?\n\];/.exec(src)[0] + '; return SD_RAYONS;')();
const defaults = new Function(/const SD_DEFAULT_PINS = \[[^\]]*\];/.exec(src)[0] + '; return SD_DEFAULT_PINS;')();

test('raccourcis par défaut : Birkat haMazon puis Chéma du coucher', () => {
    assert.deepStrictEqual(defaults, ['s:birkat-hamazon', 's:chema-coucher']);
});

test('chaque raccourci par défaut est une ligne qui existe dans un rayon', () => {
    const keys = new Set();
    rayons.forEach(r => (r.rows || []).forEach(row => keys.add(row.key)));
    defaults.forEach(k => assert.ok(keys.has(k), k));
});
