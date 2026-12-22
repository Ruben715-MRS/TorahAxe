const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const M = require('../js/motJusteCore.js');
const G = require('../js/glossaryCore.js');
const tools = JSON.parse(fs.readFileSync(__dirname + '/../ui/fr.json', 'utf8')).tools;

test('Mot juste : chaque entrée est complète, sa fiche du glossaire existe', () => {
    const seen = new Set();
    M.ENTRIES.forEach(e => {
        const name = e.fr[0] + ' (' + e.cat + ')';
        assert.ok(e.fr.length, 'mot français : ' + e.he);
        assert.ok(e.he && /[א-ת]/.test(e.he), 'hébreu : ' + name);
        assert.ok(e.tr, 'transcription : ' + name);
        assert.ok(M.CATEGORIES.indexOf(e.cat) >= 0, 'catégorie : ' + name);
        assert.ok(!seen.has(name), 'doublon : ' + name);
        seen.add(name);
        if (e.gloss) assert.ok(G.get(e.gloss), name + ' → fiche inconnue ' + e.gloss);
    });
    assert.ok(M.ENTRIES.length >= 200);
    M.CATEGORIES.forEach(c => {
        assert.ok(M.list(c).length >= 5, c);
        assert.ok(tools['glossary_fr_cat_' + c], 'libellé de ' + c);
    });
});

test('Mot juste : les exemples demandés, dans les deux sens', () => {
    const first = q => (M.search(q)[0] || {}).tr;
    const pairs = { 'Deutéronome': 'Devarim', 'décalogue': 'Assérèt haDibrot', 'dix commandements': 'Assérèt haDibrot', 'prêtre': 'Cohen', 'lévirat': 'Yiboum', 'phinees': "Pin'has", 'Phinéas': "Pin'has", 'officiant': 'Chaliah tsibour', 'mosaïque': 'Moché', 'souverain pontife': 'Cohen gadol' };
    Object.keys(pairs).forEach(q => assert.strictEqual(first(q), pairs[q], q));
    const back = { devarim: 'Deutéronome', yiboum: 'Lévirat', pinhas: 'Phinéas', 'ייבום': 'Lévirat' };
    Object.keys(back).forEach(q => assert.strictEqual(M.search(q)[0].fr[0], back[q], q));
    assert.ok(M.search('moïse').some(e => e.fr[0] === 'Mosaïque'), 'trouvé par la précision');
    assert.ok(!M.search('moïse', 'all', { namesOnly: true }).some(e => e.fr[0] === 'Mosaïque'));
    assert.deepStrictEqual(M.search('zzzzqq'), []);
});

test('Mot juste : ordre des listes et mots français des fiches', () => {
    assert.deepStrictEqual(M.list('livres').slice(1, 6).map(e => e.fr[0]), ['Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome']);
    const keys = M.list('all').map(e => e.sortKey);
    assert.deepStrictEqual(keys, keys.slice().sort());
    assert.deepStrictEqual(M.wordsFor('cohen'), ['Prêtre', 'sacrificateur']);
    assert.deepStrictEqual(M.wordsFor('chabbat'), ['Sabbat']);
});
