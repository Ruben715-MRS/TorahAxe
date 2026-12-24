// La cacherout : les rubriques des principes, la viande et le lait, et leurs renvois vers les onglets (js/foodLawsData.js, js/app/foodlaws.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../js/foodLawsData.js');

const screen = fs.readFileSync(path.join(__dirname, '..', 'js/app/foodlaws.js'), 'utf8');
const TABS = ['principes', 'animaux', 'melanges'];
const unique = (list, what) => assert.strictEqual(new Set(list.map(x => x.id)).size, list.length, what);

test('principes : trois familles, des rubriques complètes, des renvois vers un onglet qui existe', () => {
    assert.deepStrictEqual(D.BASICS.map(b => b.id), ['viande', 'lait', 'parve']);
    unique(D.PRINCIPLES, 'rubriques');
    D.PRINCIPLES.forEach(p => {
        assert.ok(p.title && p.hint && p.items.length, p.id);
        p.items.forEach(item => assert.ok(item.text && typeof item.ref === 'string', p.id));
        if (p.go) assert.ok(TABS.includes(p.go.tab) && p.go.label, p.id);
    });
});

test('viande et lait : chaque règle a un titre, un texte et une source', () => {
    unique(D.MEAT_MILK, 'règles');
    D.MEAT_MILK.forEach(r => assert.ok(r.title && r.text && r.ref, r.id));
});

test('chaque carte de signes demandée par l\'écran existe', () => {
    const asked = [...screen.matchAll(/foodSignCard\('([a-z]+)'\)/g)].map(m => m[1]);
    assert.ok(asked.length >= 5);
    asked.forEach(id => assert.ok(D.SIGN_CARDS.some(c => c.id === id), id));
});

test('les textes de l\'écran sont tous dans ui/fr.json', () => {
    const tools = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ui/fr.json'), 'utf8')).tools;
    const keys = [...screen.matchAll(/'tools\.(food_[a-z_]+)'/g)].map(m => m[1]).filter(k => !k.endsWith('_'))
        .concat(TABS.map(id => 'food_tab_' + id), ['quadrupedes', 'poissons', 'oiseaux', 'insectes'].map(id => 'food_fam_' + id));
    keys.forEach(k => assert.ok(tools[k], k));
});
