// Les onglets d'une section lue seule suivent le rayon d'où l'on vient (« Vie » : 4 textes), pas tout son groupe du livre (17 textes).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const S = require('../js/siddurCore.js');

const src = fs.readFileSync(__dirname + '/../js/app/siddur.js', 'utf8');
const m = /const SD_RAYONS = \[[\s\S]*?\n\];/.exec(src);
assert.ok(m, 'SD_RAYONS introuvable dans js/app/siddur.js');
const RAYONS = new Function(m[0] + '; return SD_RAYONS;')();
const INDEX = JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/index.json', 'utf8'));
const sections = {};
INDEX.groups.forEach(g => g.sections.forEach(s => { sections[s.id] = { group: g, section: s }; }));
const lookup = id => sections[id] ? { fr: sections[id].section.fr, he: sections[id].section.he } : null;
const rayon = id => RAYONS.find(r => r.id === id);

test('rayon « Vie » : quatre onglets, alors que leur groupe du livre en compte 17', () => {
    const ids = S.rayonSiblings(rayon('vie').rows);
    assert.deepStrictEqual(ids, ['fiancailles', 'cheva-berakhot', 'brit-mila', 'pidyon-haben']);
    const found = sections['fiancailles'];
    assert.strictEqual(found.group.id, 'divers');
    assert.strictEqual(found.group.sections.length, 17);
    const parts = S.partsFor('fiancailles', ids, found.group.sections, lookup);
    assert.deepStrictEqual(parts.map(p => p.id), ids);
    assert.ok(parts.every(p => p.fr && p.he));
});

test('sans rayon (ouverture depuis un autre écran), les parties sont celles du groupe du livre', () => {
    const g = sections['fiancailles'].group.sections;
    assert.strictEqual(S.partsFor('fiancailles', null, g, lookup).length, 17);
    // un rayon qui ne contient pas la section ouverte est ignoré
    assert.strictEqual(S.partsFor('mezouza', ['fiancailles', 'brit-mila'], g, lookup).length, 17);
});

test('un rayon qui contient des prières entières ou des suites de textes garde les parties du livre', () => {
    assert.strictEqual(S.rayonSiblings(rayon('semaine').rows), null);
    assert.strictEqual(S.rayonSiblings([]), null);
    assert.strictEqual(S.rayonSiblings([{ ids: ['a'] }]), null);                    // un seul texte : pas d'onglets
    assert.strictEqual(S.rayonSiblings([{ ids: ['a'] }, { ids: ['b', 'c'] }]), null);
});

test('chaque ligne du rayon « Vie » existe dans le livre', () => {
    rayon('vie').rows.forEach(r => assert.ok(sections[r.ids[0]], r.ids[0]));
});
