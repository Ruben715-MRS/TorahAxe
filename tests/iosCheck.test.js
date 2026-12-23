const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { checkSlim } = require('../scripts/ios');

function make(files) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ios-'));
    Object.keys(files).forEach(f => {
        const p = path.join(d, f);
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, files[f]);
    });
    return d;
}
const manifest = JSON.stringify({ format: 1, base: 'https://x/', packs: { michna: { bytes: 5, files: 1, hashes: {} } } });

test('app allégée : ok', () => {
    const d = make({ 'index.html': 'x', 'data/packs.json': manifest, 'data/index.json': '{}' });
    const r = checkSlim(d);
    assert.strictEqual(r.ok, true, r.problems.join(';'));
});
test('build complet : sans packs.json, refusé', () => {
    const d = make({ 'index.html': 'x', 'data/index.json': '{}' });
    const r = checkSlim(d);
    assert.strictEqual(r.ok, false);
    assert.match(r.problems[0], /packs\.json/);
});
test('fichier de pack dans l\'app, refusé', () => {
    const DataPacks = require('../scripts/dataPacks');
    const d = make({ 'data/packs.json': manifest });
    // un fichier du pack michna : on le cherche dans les données réelles
    const real = 'data/michna/' + fs.readdirSync(path.join(__dirname, '..', 'data', 'michna')).filter(f => DataPacks.packOf('michna/' + f)).sort()[0];
    assert.ok(DataPacks.packOf(real.replace(/^data\//, '')), real);
    fs.mkdirSync(path.dirname(path.join(d, real)), { recursive: true });
    fs.writeFileSync(path.join(d, real), '{}');
    const r = checkSlim(d);
    assert.strictEqual(r.ok, false);
});
test('dossier absent, refusé', () => {
    assert.strictEqual(checkSlim('/nonexistent-xyz').ok, false);
});
