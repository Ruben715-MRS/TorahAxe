// Les données du Choul'han Aroukh et de la Michna Broura (data/choulhan/, scripts/build_choulhan.js) : complètes, cohérentes, sans balise.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'data', 'choulhan');
const read = (name) => JSON.parse(fs.readFileSync(path.join(DIR, name + '.json'), 'utf8'));
const index = read('index');
const SIMANIM = { 'orah-haim': 697, 'yoreh-deah': 403, 'even-haezer': 178, 'hochen-michpat': 427 };

function simanim(part, mb) {
    const out = [];
    for (let k = 0; k * index.chunk < part.seifim.length; k++) {
        const f = read((mb ? 'mb' : part.id) + '-' + k);
        assert.strictEqual(f.from, k * index.chunk + 1);
        f.simanim.forEach((s, i) => out.push({ siman: f.from + i, seifim: s, map: mb ? f.map[i] : null }));
    }
    return out;
}

test('les quatre parties, au complet', () => {
    assert.deepStrictEqual(index.parts.map(p => p.id), Object.keys(SIMANIM));
    index.parts.forEach(p => assert.strictEqual(p.seifim.length, SIMANIM[p.id], p.id));
    assert.deepStrictEqual(index.parts.map(p => !!p.mb), [true, false, false, false]);   // la Michna Broura n'existe que pour Ora'h 'Haïm
});

test('chaque se\'if est une liste de morceaux de texte, sans balise ; le Rema est présent', () => {
    index.parts.forEach(part => {
        let remas = 0;
        simanim(part, false).forEach(({ siman, seifim }) => {
            assert.strictEqual(seifim.length, part.seifim[siman - 1], part.id + ' ' + siman + ' : nombre de se\'ifim');
            seifim.forEach((seif, i) => {
                assert.ok(Array.isArray(seif) && seif.length >= 1, part.id + ' ' + siman + ':' + (i + 1));
                seif.forEach(piece => { assert.strictEqual(typeof piece, 'string'); assert.ok(!/[<>]/.test(piece), part.id + ' ' + siman + ':' + (i + 1) + ' : balise'); });
                assert.ok(seif.some(Boolean), part.id + ' ' + siman + ':' + (i + 1) + ' : se\'if vide');
                if (seif.length > 1) { remas++; assert.ok(seif[1].length > 0); }
            });
        });
        assert.ok(remas > 350, part.id + ' : le Rema manque (' + remas + ')');
    });
});

test('la Michna Broura : tous les simanim 1 à 697, chacun relié à un se\'if du siman', () => {
    const oh = index.parts[0];
    const all = simanim(oh, true);
    assert.strictEqual(all.length, 697);
    const empty = [];
    let katan = 0;
    all.forEach(({ siman, seifim, map }) => {
        if (!seifim.length) empty.push(siman);
        assert.strictEqual(map.length, seifim.length, 'siman ' + siman + ' : une liaison par se\'if katan');
        seifim.forEach((text, k) => {
            katan++;
            assert.strictEqual(typeof text, 'string');
            assert.ok(!/[<>]/.test(text), 'siman ' + siman + ' : balise');
            assert.ok(map[k] >= 0 && map[k] < oh.seifim[siman - 1], 'siman ' + siman + ' : se\'if katan ' + (k + 1) + ' relié hors du siman');
        });
    });
    assert.ok(katan > 15000, 'se\'ifim ketanim : ' + katan);
    assert.deepStrictEqual(empty, [], 'simanim sans Michna Broura');
});

test('les sources et leurs licences sont notées', () => {
    index.parts.forEach(p => assert.ok(index.sources[p.id] && index.sources[p.id].license, p.id));
    assert.ok(index.sources.mb && index.sources.mb.name);
});
