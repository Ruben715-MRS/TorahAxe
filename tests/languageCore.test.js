// Langues : règles pures (js/languageCore.js), fichiers de langue (ui/<langue>.js), packs de textes par langue (scripts/dataPacks.js).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const L = require('../js/languageCore.js'), P = require('../scripts/dataPacks.js'), I = require('../scripts/i18n_textes.js'), O = require('../js/offlineCore.js');
const ROOT = path.join(__dirname, '..');

test('langue : français par défaut ; une langue en préparation reste fermée au public', () => {
    assert.strictEqual(L.choose(null, '', false), 'fr');
    assert.strictEqual(L.choose('xx', '', false), 'fr');
    L.LANGUAGES.filter(l => !l.ready).forEach(l => {
        assert.strictEqual(L.choose(l.id, '', false), 'fr');
        assert.strictEqual(L.choose(null, '?lang=' + l.id, false), 'fr', 'l\'adresse ne l\'ouvre pas sur le site');
        assert.strictEqual(L.choose(null, '?lang=' + l.id, true), l.id);
    });
});

test('format et phrase : une seule passe, repli sur le français', () => {
    assert.strictEqual(L.format('{a} sur {b}', { a: '{b}', b: '$&' }), '{b} sur $&');
    assert.strictEqual(L.format('{inconnu}', { a: 1 }), '{inconnu}');
    assert.strictEqual(L.phrase(null, 'Fermer'), 'Fermer');
    assert.strictEqual(L.phrase({ phrases: { Fermer: 'Close' } }, 'Fermer'), 'Close');
    assert.strictEqual(L.phrase({ phrases: {} }, 'constructor'), 'constructor');
});

function load(search, hostname, stored) {
    const written = [], w = {};
    const box = { window: w, LanguageCore: L, console, location: { search, hostname }, localStorage: { getItem: () => stored || null }, document: { write: s => { written.push(s); vm.runInContext(fs.readFileSync(path.join(ROOT, 'ui', /ui\/(\w+)\.js/.exec(s)[1] + '.js'), 'utf8'), box); } } };
    vm.createContext(box);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8') + '\nthis.out = { tx, t, i18n, uiLocale };', box);
    return { ...box.out, written };
}
test('i18n.js : en français, aucun fichier de langue n\'est lu et tx rend le texte tel quel', () => {
    const f = load('', 'torahaxe.vercel.app');
    assert.deepStrictEqual(f.written, []);
    assert.strictEqual(f.tx('Réessayer ({size})', { size: '3 Mo' }), 'Réessayer (3 Mo)');
    assert.strictEqual(f.uiLocale(), 'fr-FR');
});
test('i18n.js : en anglais, les textes traduits remplacent le français, les autres restent', () => {
    const e = load('?lang=en', 'localhost');
    e.i18n.uiStrings = { nav: { back: 'Retour', validate: 'Activer' } };
    assert.strictEqual(e.tx('Réessayer ({size})', { size: '3 MB' }), 'Try again (3 MB)');
    assert.strictEqual(e.tx('Texte sans traduction'), 'Texte sans traduction');
    assert.strictEqual(e.t('nav.back'), 'Back');
    assert.strictEqual(e.t('nav.validate'), 'Activer');
    assert.strictEqual(e.uiLocale(), 'en-US');
});

test('ui/<langue>.js : chaque clé et chaque phrase existe en français, avec les mêmes paramètres', () => {
    const base = I.baseStrings(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), known = I.phrases();
    const holes = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
    L.LANGUAGES.filter(l => l.id !== L.BASE).forEach(l => {
        const pack = I.loadPack(l.id), strings = I.flatten(pack.strings, '', {});
        Object.keys(strings).forEach(k => { assert.ok(k in base, l.id + ' : clé inconnue ' + k); assert.deepStrictEqual([...new Set(holes(strings[k]))], [...new Set(holes(base[k]))], k); });
        Object.keys(pack.phrases).forEach(p => { assert.ok(known.has(p) || html.includes(p), l.id + ' : phrase disparue du code « ' + p + ' »'); assert.deepStrictEqual([...new Set(holes(pack.phrases[p]))], [...new Set(holes(p))], p); });
    });
});

test('packs : les textes d\'une langue ont leurs propres packs, hors du français', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'));
    try {
        ['talmud/shabbat.json', 'en/talmud/shabbat.json', 'en/tanakh/index.json', 'en/divers/x.json'].forEach(f => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), '{}'); });
        const m = P.buildManifest(dir), ids = lang => Object.keys(m.packs).filter(id => L.packFor(m.packs[id], lang));
        assert.deepStrictEqual(Object.keys(m.packs.talmud.files), ['talmud/shabbat.json']);
        assert.deepStrictEqual(Object.keys(m.packs['en-talmud'].files), ['en/talmud/shabbat.json']);
        assert.strictEqual(P.packOf('en/tanakh/index.json'), 'en-tanakh', 'même un index anglais reste hors du binaire');
        assert.strictEqual(P.packOf('en/divers/x.json'), 'en-autres');
        assert.ok(!m.packs['en-michna'], 'pas de pack vide');
        assert.ok(ids('fr').every(id => !id.startsWith('en-')));
        assert.ok(ids('en').includes('en-talmud') && ids('en').includes('talmud'));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    assert.strictEqual(L.textPath('fr', 'talmud/shabbat.json'), 'data/talmud/shabbat.json');
    assert.strictEqual(L.textPath('en', 'talmud/shabbat.json'), 'data/en/talmud/shabbat.json');
});

test('hors-ligne : un fichier de langue se range à la première lecture, pas chez tout le monde', () => {
    const files = require('../scripts/swManifest.js').buildManifest(ROOT).files;
    assert.ok(files.includes('ui/fr.json') && !files.includes('ui/en.js'));
    assert.strictEqual(O.classify('https://x/ui/en.js', 'https://x/', new Set(files)), 'data');
});
