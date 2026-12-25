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
    e.i18n.uiStrings = { nav: { back: 'Retour', essai: 'Activer' } };
    assert.strictEqual(e.tx('Réessayer ({size})', { size: '3 MB' }), 'Try again (3 MB)');
    assert.strictEqual(e.tx('Texte sans traduction'), 'Texte sans traduction');
    assert.strictEqual(e.t('nav.back'), 'Back');
    assert.strictEqual(e.t('nav.essai'), 'Activer');
    assert.strictEqual(e.uiLocale(), 'en-US');
});

// Les textes du Siddour sont traduits par `sdT` à l'affichage : ils sont écrits dans js/app/siddur.js et js/siddur*.js, ou dans les fichiers de data/siddur (titres, notes).
function siddurTexts() {
    const code = ['js/app/siddur.js', ...fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^siddur.*\.js$/.test(f)).map(f => 'js/' + f)].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')
        .replace(/\\u([0-9a-fA-F]{4})/g, (all, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\n/g, '\n').replace(/\\(['"])/g, '$1'));
    const data = [], walk = v => { if (typeof v === 'string') data.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    const files = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => { const f = path.join(dir, e.name); if (e.isDirectory()) files(f); else if (e.name.endsWith('.json')) walk(JSON.parse(fs.readFileSync(f, 'utf8'))); });
    files(path.join(ROOT, 'data/siddur'));
    ['siddurHalakhaData', 'siddurHalakhaMore'].forEach(m => walk(require('../js/' + m + '.js')));      // leurs titres et leurs sources sont assemblés à la lecture
    data.push('Pendant les dix jours de pénitence, selon l\'usage');      // assemblé dans js/app/siddur.js
    return code.concat(data).join('\n');
}

// Les noms des périodes (js/periodsData.js) : l'écran les passe à `tx` (carte de l'accueil « Bientôt · Chabbat · Demain »).
function periodNames() {
    const { PERIODS } = require('../js/periodsData.js');
    return PERIODS.flatMap(p => [p.fr, p.sum, ...(p.phases || []).map(x => x.fr), ...(typeof p.until === 'string' ? [p.until] : Object.values(p.until || {}))]).filter(Boolean);
}

test('en : la carte des périodes de l\'accueil est entièrement traduite', () => {
    const pack = I.loadPack('en');
    periodNames().forEach(n => assert.ok(pack.phrases[n], n));
    Object.keys(require('../ui/fr.json').tools).filter(k => k.startsWith('per_')).forEach(k => assert.ok(pack.strings.tools[k], k));
});

test('ui/<langue>.js : chaque clé et chaque phrase existe en français, avec les mêmes paramètres', () => {
    const base = I.baseStrings(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), known = new Set([...I.phrases(), ...I.practice(), ...periodNames()]), siddur = siddurTexts();
    const holes = s => [...s.matchAll(/\{(\w+)(?::ord)?\}/g)].map(m => m[1]).sort();
    L.LANGUAGES.filter(l => l.id !== L.BASE).forEach(l => {
        const pack = I.loadPack(l.id), strings = I.flatten(pack.strings, '', {});
        Object.keys(strings).forEach(k => { assert.ok(k in base, l.id + ' : clé inconnue ' + k); assert.deepStrictEqual([...new Set(holes(strings[k]))], [...new Set(holes(base[k]))], k); });
        Object.keys(pack.phrases).forEach(p => { assert.ok(known.has(p) || html.includes(p) || siddur.includes(p.replace(/^Halakha\s:\s/, '')), l.id + ' : phrase disparue du code « ' + p + ' »'); assert.deepStrictEqual([...new Set(holes(pack.phrases[p]))], [...new Set(holes(p))], p); });
    });
});

test('nombres ordinaux : {n:ord}', () => {
    assert.deepStrictEqual([1, 2, 3, 4, 11, 12, 13, 21, 33, 111].map(n => L.format('{n:ord}', { n })), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '33rd', '111th']);
    assert.strictEqual(L.format('{n:ord}', { n: 'IV' }), 'IV');
});

test('names : tous les livres, traités et parachiot des index ont un nom dans chaque langue ; une haftara garde sa référence', () => {
    const fr = new Set(), read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
    const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (k === 'fr' && typeof v[k] === 'string') fr.add(v[k]); else walk(v[k]); }); };
    ['tanakh/index.json', 'michna/index.json', 'talmud/index.json', 'torah/parashot.json'].forEach(f => walk(read(f)));
    ['samuel', 'rois', 'douze', 'esdras', 'chroniques'].forEach(id => walk(read('tanakh/' + id + '.json').parts));
    const H = require('../js/haftarotCore.js'), refs = Object.values(read('torah/haftarot.json')).flatMap(function find(v) { return Array.isArray(v) && typeof v[1] === 'string' && /^\d+:\d+$/.test(v[1]) ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(find) : []; });
    assert.ok(refs.length > 50);
    L.LANGUAGES.filter(l => l.id !== L.BASE).forEach(l => {
        const names = I.loadPack(l.id).names;
        assert.deepStrictEqual([...fr].filter(n => !names[n]), [], l.id);
        const before = refs.map(r => H.parseRef(r));
        H.translate(names, '; ');
        try {
            refs.forEach((r, i) => { const p = H.parseRef(r); assert.strictEqual(p.part, before[i].part); assert.strictEqual(p.fr, before[i].fr); assert.ok(names[p.fr], p.fr); assert.ok(H.refsLabel([r]).startsWith(names[p.fr] + ' ')); });
        } finally { H.translate(); }
        assert.ok(H.refsLabel([refs[0]]).startsWith(before[0].fr + ' '));
    });
});

test('packs : les traductions sont embarquées, sauf le Talmud, joint au pack Talmud dans sa langue', () => {
    const C = require('../js/dataPacksCore.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'));
    try {
        ['talmud/shabbat.json', 'michna/avot.json', 'en/talmud/shabbat.json', 'en/talmud/resume.json', 'en/michna/avot.json', 'en/tanakh/genesis.json'].forEach(f => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), '{}'); });
        ['en/talmud/resume.json', 'en/talmud/sugyot.json', 'en/michna/avot.json', 'en/tanakh/genesis.json', 'en/torah/quiz/noa-h.json', 'en/siddur/x.json'].forEach(f => assert.strictEqual(P.packOf(f), null, f));
        assert.strictEqual(P.packOf('en/talmud/shabbat.json'), 'talmud');
        const m = P.buildManifest(dir), files = lang => Object.keys(C.forLang(m, lang).packs.talmud.files);
        assert.deepStrictEqual(Object.keys(m.packs), ['talmud', 'michna', 'bibliotheque', 'commentaires'], 'quatre packs, dans toutes les langues');
        assert.deepStrictEqual(files('fr'), ['talmud/shabbat.json']);
        assert.deepStrictEqual(files('en'), ['talmud/shabbat.json', 'en/talmud/shabbat.json']);
        const fr = C.forLang(m, 'fr'), en = C.forLang(m, 'en');
        assert.deepStrictEqual([fr.packs.talmud.bytes, en.packs.talmud.bytes], [2, 4]);
        assert.deepStrictEqual([fr.packs.talmud.others, en.packs.talmud.others], [['en/talmud/shabbat.json'], []], 'retirer le pack retire aussi les traductions des autres langues');
        assert.ok(C.hashOf(en, 'en/talmud/shabbat.json') && !C.packOf(fr, 'en/talmud/shabbat.json'));
        assert.strictEqual(C.state(C.progress(en, 'talmud', new Set(['talmud/shabbat.json']))), 'partial', 'passé en anglais, le pack se complète');
        P.stagePacks(dir, path.join(dir, 'out'));
        assert.ok(fs.existsSync(path.join(dir, 'out/data/en/talmud/shabbat.json')) && !fs.existsSync(path.join(dir, 'out/data/en/michna')));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    assert.strictEqual(L.textPath('fr', 'talmud/shabbat.json'), 'data/talmud/shabbat.json');
    assert.strictEqual(L.textPath('en', 'talmud/shabbat.json'), 'data/en/talmud/shabbat.json');
});

test('hors-ligne : un fichier de langue se range à la première lecture, pas chez tout le monde', () => {
    const files = require('../scripts/swManifest.js').buildManifest(ROOT).files;
    assert.ok(files.includes('ui/fr.json') && !files.some(f => /^ui\/en/.test(f)));
    ['ui/en.js', 'ui/en-jeux.js'].forEach(f => assert.strictEqual(O.classify('https://x/' + f, 'https://x/', new Set(files)), 'data', f));
});

test('office du soir : « Maariv » remplace « Arvit » dans les valeurs anglaises seulement', () => {
    const pack = { phrases: { 'Arvit': 'Arvit', 'Arvit du vendredi soir': 'Arvit for Friday Night' }, games: [['Shacharit, Mincha, Arvit']] };
    assert.strictEqual(L.eveningName(null), 'Maariv');
    assert.strictEqual(L.eveningName('nimporte'), 'Maariv');
    assert.strictEqual(L.eveningName('Arvit'), 'Arvit');
    assert.deepStrictEqual(L.renameEvening(pack, L.eveningName('Maariv')),
        { phrases: { 'Arvit': 'Maariv', 'Arvit du vendredi soir': 'Maariv for Friday Night' }, games: [['Shacharit, Mincha, Maariv']] });
});

test('heure : AM/PM par défaut en anglais, « 24 » garde les 24 h', () => {
    const Z = require('../js/zmanimCore.js'), at = Date.UTC(2026, 11, 24, 16, 47, 5);
    assert.strictEqual(L.hourFormat(null), '12');
    assert.strictEqual(L.hourFormat('24'), '24');
    assert.strictEqual(Z.formatTime(at, 'Europe/Paris', 'en'), '17:47');
    Z.setHour12(true);
    try {
        assert.strictEqual(Z.formatTime(at, 'Europe/Paris', 'fr').replace(/\s/g, ' '), '5:47 PM');
        assert.strictEqual(Z.formatClock('00:05'), '12:05 AM');
        assert.strictEqual(Z.formatClock('12:30'), '12:30 PM');
    } finally { Z.setHour12(false); }
});

test('sans choix dans les Réglages, la langue suit celle du téléphone', () => {
    assert.strictEqual(L.choose(null, '', false, ['en-US']), 'en');
    assert.strictEqual(L.choose(null, '', false, ['he-IL', 'fr-FR']), 'en', 'la langue du téléphone est la première');
    assert.strictEqual(L.choose(null, '', false, ['fr-FR', 'en-US']), 'fr');
    assert.strictEqual(L.choose(null, '', false, ['he-IL']), 'en');
    assert.strictEqual(L.choose(null, '', false, ['fr-CA']), 'fr');
    assert.strictEqual(L.choose(null, '', false, []), 'fr');
    assert.strictEqual(L.choose('fr', '', false, ['en-US']), 'fr', 'le choix l\'emporte');
    assert.strictEqual(L.choose('en', '', false, ['fr-FR']), 'en');
});
