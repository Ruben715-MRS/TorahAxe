// Les notes de halakha ajoutées aux rites qui n'en avaient pas (js/siddurHalakhaMore.js) : bien formées, sur une page qui existe dans le rite, sans double.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/siddurHalakhaMore.js');
const H = require('../js/halakhaCore.js');
const root = path.join(__dirname, '..');
const DIR = { sefarade: '', ashkenaze: 'ashkenaz/', habad: 'habad/' };
const RITES = Object.keys(DIR);
const ids = {};
RITES.forEach(r => { ids[r] = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/siddur', DIR[r], 'index.json'), 'utf8')).groups.flatMap(g => g.sections.map(s => s.id))); });

test('chaque note : une page du rite, des lignes complètes, une source, aucune trace de relecture', () => {
    Object.keys(M.NOTES).forEach(id => Object.keys(M.NOTES[id].at).forEach(rite => {
        const where = id + ' / ' + rite, at = M.NOTES[id].at[rite], n = M.note(id, rite);
        assert.ok(RITES.includes(rite), where);
        if (at) assert.ok(ids[rite].has(at), where + ' : page ' + at);
        assert.ok(n.blocks.length >= 2 && /^Sources : Choul'han Aroukh.*rav/.test(n.source), where);
        n.blocks.forEach(b => b.items.forEach(it => assert.ok(typeof it[1] === 'string' && it[1].length > 8, where + ' : ' + it[0])));
        assert.doesNotMatch(JSON.stringify(n), /undefined|\[object|relire par un rav|à vérifier/i, where);
    }));
    // un texte par rite ne cite que des rites de sa note
    Object.values(M.NOTES).forEach(n => n.blocks.forEach(b => b.items.forEach(it => { if (typeof it[1] === 'object') Object.keys(it[1]).forEach(r => assert.ok(r in n.at, n.summary + ' : ' + it[0])); })));
});

test('une page n\'a pas deux notes du même titre, et chaque note est au catalogue de son rite', () => {
    RITES.forEach(rite => {
        const have = new Set(H.notes(rite).map(n => n.section + '|' + H.key(n.heading)));
        ids[rite].forEach(id => {
            const heads = M.all(id, rite).map(n => H.key(n.summary));
            assert.strictEqual(new Set(heads).size, heads.length, rite + ' / ' + id);
            heads.forEach(h => assert.ok(have.has(id + '|' + h) || H.notes(rite).some(n => H.key(n.heading) === h), rite + ' / ' + id + ' : « ' + h + ' »'));
        });
    });
    ['femmes', 'kaparot'].forEach(id => ['ashkenaze', id === 'femmes' ? 'habad' : 'sefarade'].forEach(r => assert.strictEqual(H.note(id, r).made, id)));
});

test('ce qui diffère entre les rites', () => {
    const line = (id, rite, label) => M.note(id, rite).blocks.flatMap(b => b.items).find(it => it[0] === label)[1];
    assert.match(line('tefilin', 'sefarade', 'La bénédiction'), /^Une seule/);
    assert.match(line('tefilin', 'ashkenaze', 'La bénédiction'), /^Deux/);
    assert.match(line('hanouka', 'sefarade', 'Qui'), /^Une seule/);
    assert.match(line('hanouka', 'ashkenaze', 'Qui'), /^Chacun/);
    assert.match(line('hallel', 'sefarade', 'La bénédiction du demi-Hallel'), /^On n'en dit pas/);
    assert.match(line('hallel', 'ashkenaze', 'La bénédiction du demi-Hallel'), /^On la dit/);
    assert.match(line('voyage', 'habad', 'Un voyage de plusieurs jours'), /sans le Nom/);
    assert.strictEqual(M.note('brit', 'sefarade'), null);
});

test('les pages « Bougies » et « Deuil » du siddour ashkénaze : à lui, traduites, et l\'on allume avant de bénir', () => {
    const S = require('../js/siddurCore.js');
    ['chabbat-bougies', 'deuil'].forEach(id => {
        const d = JSON.parse(fs.readFileSync(path.join(root, 'data/siddur/ashkenaz', id + '.json'), 'utf8')), f = JSON.parse(fs.readFileSync(path.join(root, 'data/siddur/ashkenaz/fr', id + '.json'), 'utf8')).t;
        d.segments.slice(1).forEach((s, i) => assert.strictEqual(f[i + 1][0], S.fingerprint(s)));
        assert.ok(M.all(id, 'ashkenaze').length === 1);
    });
    assert.match(JSON.parse(fs.readFileSync(path.join(root, 'data/siddur/ashkenaz/fr/chabbat-bougies.json'), 'utf8')).t[1][1], /^On allume.*puis on dit/);
});
