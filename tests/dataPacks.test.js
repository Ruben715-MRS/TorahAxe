const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const P = require('../scripts/dataPacks.js');
const C = require('../js/dataPacksCore.js');

const DATA = path.join(__dirname, '..', 'data');

test('packOf : Talmud, Michna et commentaires sortent du noyau', () => {
    assert.strictEqual(P.packOf('talmud/shabbat.json'), 'talmud');
    assert.strictEqual(P.packOf('talmud/rashi-chullin.json'), 'talmud');
    assert.strictEqual(P.packOf('michna/avot.json'), 'michna');
    assert.strictEqual(P.packOf('michna/bartenura-avot.json'), 'michna');
    assert.strictEqual(P.packOf('tanakh/malbim-levitique.json'), 'commentaires');
    assert.strictEqual(P.packOf('tanakh/abarbanel-genesis.json'), 'commentaires');
});

test('packOf : le noyau reste embarqué (texte de base, Rachi, Onkelos, index, résumés, compteurs, siddour)', () => {
    ['tanakh/genesis.json', 'tanakh/psaumes.json', 'tanakh/rashi-genesis.json', 'tanakh/onkelos-exode.json', 'tanakh/index.json', 'tanakh/resume-genesis.json',
        'tanakh/counts-genesis.json', 'talmud/index.json', 'talmud/resume.json', 'talmud/michna-ref.json', 'talmud/sugyot.json', 'talmud/counts-shabbat.json', 'michna/index.json',
        'michna/counts-avot.json', 'torah/torah.json', 'siddur/index.json', 'chronologie.json', 'packs.json'].forEach(rel => assert.strictEqual(P.packOf(rel), null, rel));
});

test('packOf : la Bibliothèque et le Choul’han Aroukh sortent du noyau, pas le Tanya ni les index', () => {
    ['sefarim/rambam/p1.json', 'sefarim/yerouchalmi/p1.json', 'sefarim/yerouchalmi/fr-p39.json', 'sefarim/rabba/p13.json', 'sefarim/tanhouma-buber/p59.json', 'sefarim/iggeret-haramban/p1.json', 'choulhan/orah-haim-12.json',
        'choulhan/mb-34.json', 'choulhan/hochen-michpat-0.json'].forEach(rel => assert.strictEqual(P.packOf(rel), 'bibliotheque', rel));
    ['sefarim/index.json', 'sefarim/tanya/p1.json', 'sefarim/tanya/daily.json', 'sefarim/rambam/daily3.json', 'choulhan/index.json'].forEach(rel => assert.strictEqual(P.packOf(rel), null, rel));
});

test('le manifeste couvre tous les fichiers des packs, et seulement eux', () => {
    const m = P.buildManifest(DATA);
    assert.strictEqual(m.format, C.FORMAT);
    assert.ok(C.valid(m));
    let n = 0;
    Object.keys(m.packs).forEach(id => Object.keys(m.packs[id].files).forEach(rel => {
        n++;
        assert.strictEqual(P.packOf(rel), id);
        assert.strictEqual(C.packOf(m, rel), id);
        assert.ok(fs.existsSync(path.join(DATA, rel)), rel);
    }));
    assert.ok(n > 500);
});

test('dataPath : chemin relatif à data/, avec ou sans paramètres', () => {
    const base = 'capacitor://localhost/index.html';
    assert.strictEqual(C.dataPath('data/talmud/shabbat.json', base), 'talmud/shabbat.json');
    assert.strictEqual(C.dataPath('data/talmud/shabbat.json?v=2', base), 'talmud/shabbat.json');
    assert.strictEqual(C.dataPath('capacitor://localhost/data/michna/avot.json', base), 'michna/avot.json');
    assert.strictEqual(C.dataPath('js/app/home.js', base), null);
    assert.strictEqual(C.dataPath('https://autre.example/data/talmud/shabbat.json', base), null);
    assert.strictEqual(C.dataPath('data/../js/app/home.js', base), null);
});

test('remoteUrl et localPath', () => {
    const m = { format: 1, base: 'https://torahaxe.vercel.app', packs: {} };
    assert.strictEqual(C.remoteUrl(m, 'talmud/shabbat.json'), 'https://torahaxe.vercel.app/data/talmud/shabbat.json');
    assert.strictEqual(C.localPath('talmud/shabbat.json'), 'packs/talmud/shabbat.json');
});

test('progress : ce qui manque et sa taille', () => {
    const m = { format: 1, base: 'https://x/', packs: { talmud: { label: 'T', bytes: 30, files: { 'talmud/a.json': 10, 'talmud/b.json': 20 } } } };
    const st = C.progress(m, 'talmud', new Set(['talmud/a.json']));
    assert.deepStrictEqual([st.total, st.have, st.missing, st.missingBytes, st.complete], [2, 1, ['talmud/b.json'], 20, false]);
    assert.strictEqual(C.progress(m, 'talmud', new Set(['talmud/a.json', 'talmud/b.json'])).complete, true);
    assert.strictEqual(C.progress(m, 'inconnu', new Set()), null);
});

test('formatBytes', () => {
    assert.strictEqual(C.formatBytes(74 * 1048576), '74 Mo');
    assert.strictEqual(C.formatBytes(2048), '2 Ko');
});

test('stagePacks : ne copie que les fichiers des packs, avec la même arborescence', () => {
    const os = require('os');
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'));
    try {
        const m = P.stagePacks(DATA, out);
        assert.ok(fs.existsSync(path.join(out, 'data', 'talmud', 'shabbat.json')));
        assert.ok(!fs.existsSync(path.join(out, 'data', 'talmud', 'index.json')));
        assert.ok(!fs.existsSync(path.join(out, 'data', 'siddur')));
        assert.strictEqual(fs.statSync(path.join(out, 'data', 'talmud', 'shabbat.json')).size, m.packs.talmud.files['talmud/shabbat.json']);
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('l\'adresse de base se termine par « / » et se règle par TORAHAXE_PACKS_URL', () => {
    assert.ok(/\/$/.test(P.PACK_BASE_URL));
    const { execFileSync } = require('child_process');
    const base = execFileSync(process.execPath, ['-e', "console.log(require('./scripts/dataPacks').PACK_BASE_URL)"], { cwd: path.join(__dirname, '..'), env: Object.assign({}, process.env, { TORAHAXE_PACKS_URL: 'https://packs.example.org' }) }).toString().trim();
    assert.strictEqual(base, 'https://packs.example.org/');
});

test('le build natif par défaut embarque tout data/ ; seul --slim retire les packs', () => {
    const os = require('os');
    const { execFileSync } = require('child_process');
    const root = path.join(__dirname, '..');
    const had = fs.existsSync(path.join(root, 'www'));
    const www = path.join(root, 'www');
    const run = args => execFileSync(process.execPath, ['scripts/build.js'].concat(args), { cwd: root, stdio: 'ignore' });
    try {
        // Un fichier retiré du dépôt ne doit pas survivre dans www/ d'une compilation à la suivante.
        const stale = path.join(www, 'assets', 'retire', 'ancien.bin');
        fs.mkdirSync(path.dirname(stale), { recursive: true });
        fs.writeFileSync(stale, 'x');
        run(['--native']);
        assert.ok(!fs.existsSync(stale));
        assert.ok(fs.existsSync(path.join(www, 'data', 'talmud', 'shabbat.json')));
        assert.ok(!fs.existsSync(path.join(www, 'data', 'packs.json')));
        run(['--native', '--slim']);
        assert.ok(!fs.existsSync(path.join(www, 'data', 'talmud', 'shabbat.json')));
        assert.ok(fs.existsSync(path.join(www, 'data', 'packs.json')));
        run(['--native']);
        assert.ok(fs.existsSync(path.join(www, 'data', 'talmud', 'shabbat.json')));
        assert.ok(!fs.existsSync(path.join(www, 'data', 'packs.json')));
    } finally { if (!had) fs.rmSync(www, { recursive: true, force: true }); fs.rmSync(path.join(root, 'sw-version.js'), { force: true }); }
});

test('state : full / partial / none selon ce qui est déjà sur l\'appareil', () => {
    const m = { format: 1, base: 'https://x/', packs: { t: { label: 'T', bytes: 30, files: { 'a.json': 10, 'b.json': 20 } } } };
    assert.strictEqual(C.state(C.progress(m, 't', new Set())), 'none');
    assert.strictEqual(C.state(C.progress(m, 't', new Set(['a.json']))), 'partial');
    assert.strictEqual(C.state(C.progress(m, 't', new Set(['a.json', 'b.json']))), 'full');
    assert.strictEqual(C.state(null), 'none');
});

test('le message « texte à télécharger » existe et nomme le pack', () => {
    const fr = require('../ui/fr.json');
    assert.match(fr.tools.pack_missing, /\{label\}/);
    assert.match(fr.tools.pack_missing, /Réglages/);
});

test('empreintes : le manifeste en donne une par fichier de pack', () => {
    const m = P.buildManifest(DATA);
    Object.keys(m.packs).forEach(id => assert.deepStrictEqual(Object.keys(m.packs[id].hashes).sort(), Object.keys(m.packs[id].files).sort(), id));
    assert.match(m.packs.talmud.hashes['talmud/shabbat.json'], /^[0-9a-f]{10}$/);
});

test('isCurrent / progress / state : un texte corrigé est « à mettre à jour »', () => {
    const m = { format: 1, base: 'https://x/', packs: { t: { label: 'T', bytes: 30, files: { 'a.json': 10, 'b.json': 20 }, hashes: { 'a.json': 'h1', 'b.json': 'h2' } } } };
    assert.strictEqual(C.isCurrent(m, 'a.json', 'h1'), true);
    assert.strictEqual(C.isCurrent(m, 'a.json', 'ancien'), false);
    assert.strictEqual(C.isCurrent(m, 'a.json', undefined), false, 'empreinte inconnue = périmé');
    assert.strictEqual(C.isCurrent(m, 'hors-pack.json', undefined), true);
    const have = new Set(['b.json']), stale = new Set(['a.json']);
    const prog = C.progress(m, 't', have, stale);
    assert.strictEqual(prog.stale, 1);
    assert.deepStrictEqual(prog.missing, ['a.json']);
    assert.strictEqual(C.state(prog), 'outdated');
    const old = { format: 1, base: 'https://x/', packs: { t: { label: 'T', bytes: 10, files: { 'a.json': 10 } } } };
    assert.strictEqual(C.isCurrent(old, 'a.json', undefined), true, 'manifeste sans empreintes : tout fichier présent est bon');
});

test('percent : borné entre 0 et 100, sûr si le total est nul', () => {
    assert.strictEqual(C.percent(0, 0), 0);
    assert.strictEqual(C.percent(1, 4), 25);
    assert.strictEqual(C.percent(5, 4), 100);
    assert.strictEqual(C.percent(-1, 4), 0);
});
