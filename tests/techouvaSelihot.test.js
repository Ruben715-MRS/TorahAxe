// Le bouton « Séli'hot » des dix jours de techouva n'apparaît que dans les rites dont le siddour a ce texte (js/app/techouva.js, tdHasSelihot).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

test('Dix jours : le bouton Séli\'hot est affiché si, et seulement si, le siddour du rite a le texte', () => {
    const src = fs.readFileSync(path.join(ROOT, 'js/app/techouva.js'), 'utf8');
    const line = src.split('\n').find(l => l.startsWith('function tdHasSelihot'));
    [['sefarade', ''], ['ashkenaze', 'ashkenaz/'], ['habad', 'habad/']].forEach(([rite, dir]) => {
        const shown = new Function('riteFull', line + ' return tdHasSelihot();')(() => rite);
        const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/siddur', dir, 'index.json'), 'utf8'));
        const has = index.groups.some(g => g.sections.some(s => s.id === 'selihot-generales'));
        assert.strictEqual(shown, has, rite);
    });
});
