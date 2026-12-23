// Les versions « Torat Emet » de la Michna, du siddour séfarade et d'Onkelos sont sous licence CC-BY-NC (usage non commercial) selon Sefaria
// (vérifié le 23/12/2026) : ni les données ni les crédits affichés ne doivent les dire « domaine public ».
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('Onkelos et le siddour séfarade sont déclarés CC-BY-NC', () => {
    ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'].forEach(id => {
        assert.strictEqual(JSON.parse(read('data/tanakh/onkelos-' + id + '.json')).license, 'CC-BY-NC', id);
    });
    assert.strictEqual(JSON.parse(read('data/siddur/index.json')).license, 'CC-BY-NC');
});

test('les crédits affichés ne disent pas « domaine public » pour les textes de Torat Emet', () => {
    const tools = JSON.parse(read('ui/fr.json')).tools;
    ['sd_source', 'sd_source_ashkenaze', 'sd_source_habad', 'michna_source', 'tanakh_onkelos_source'].forEach(key => {
        assert.ok(tools[key].indexOf('CC-BY-NC') >= 0, key);
        assert.ok(!/Torat Emet( 357)? \(domaine public|Torat Emet( 357)?, domaine public/.test(tools[key]), key);
    });
    assert.ok(!/Onkelos.{1}: Sefaria \(domaine public\)/.test(read('js/app/settings.js')));
});
