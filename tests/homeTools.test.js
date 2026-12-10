// Onglets « Étude » et « Explorer » de l'accueil (js/app/home.js) : chaque outil a son aperçu, son dessin ou son pictogramme,
// et le bandeau d'Explorer ne pointe que vers des éléments qui existent dans la frise.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../js/gamesCatalog.js');

const root = path.join(__dirname, '..');
const home = fs.readFileSync(path.join(root, 'js', 'app', 'home.js'), 'utf8');
const constant = (name) => vm.runInNewContext(home.match(new RegExp('const ' + name + ' = \\{[\\s\\S]*?\\n\\};'))[0] + '; ' + name);
const ART = constant('HOME_ART');
const PICTOS = constant('HOME_PICTOS');
const SEASON = constant('HOME_SEASON');

// Les sections d'Étude et d'Explorer : [{ as, ids }].
const layout = home.slice(home.indexOf('const HOME_LAYOUT = {'), home.indexOf('    jouer: ['));
const sections = [...layout.matchAll(/as: '(\w+)', ids: (\[[^\]]*\])/g)].map(m => ({ as: m[1], ids: vm.runInNewContext(m[2]) }));
const entryLine = (id) => home.split('\n').find(l => new RegExp('^\\s*' + id + ': \\{').test(l));

test('Étude et Explorer : les sections attendues', () => {
    assert.deepStrictEqual(sections.map(s => s.as), ['texts', 'texts', 'games', 'games', 'games', 'games', 'games', 'mini']);   // les quatre textes, la Bibliothèque (ses rayons), « Mon étude », puis les rayons d'Étude et d'Explorer
    const all = sections.flatMap(s => s.ids);
    assert.strictEqual(new Set(all).size, all.length, 'un outil en double');
    all.forEach(id => assert.ok(entryLine(id), id + ' : absent de HOME_ENTRIES'));
});

test('chaque outil en carte a un aperçu valide', () => {
    sections.filter(s => s.as === 'games').flatMap(s => s.ids).forEach(id => {
        const m = entryLine(id).match(/\bex: (\{.*?\})(?:, \w+:|\s*\})/);
        assert.ok(m, id + ' : pas d\'aperçu');
        const ex = vm.runInNewContext('(' + m[1] + ')');
        assert.deepStrictEqual(C.exampleProblems(ex), [], id + ' : aperçu');
        if (ex.kind === 'art') assert.ok(ART[ex.art], id + ' : dessin « ' + ex.art + ' » inconnu');
    });
});

test('les quatre textes ont leur dessin et leur couleur ; les lois, leur pictogramme', () => {
    sections.filter(s => s.as === 'texts').flatMap(s => s.ids).filter(id => !/\bshelf: '/.test(entryLine(id))).forEach(id => {
        const line = entryLine(id);
        const art = (line.match(/\bart: '(\w+)'/) || [])[1];
        assert.ok(ART[art], id + ' : dessin');
        assert.match(line, /\bsec: '(tanakh|sages|hebreu|halakha|geographie|histoire|ordre|daily)'/, id + ' : couleur');
        assert.match(line, /\bstat: '[^']+'/, id + ' : ligne de chiffres');
    });
    sections.find(s => s.as === 'mini').ids.forEach(id => {
        const line = entryLine(id);
        const ico = (line.match(/\bico: '(\w+)'/) || [])[1];
        assert.ok(PICTOS[ico], id + ' : pictogramme');
        assert.match(line, /\bshort: '[^']+'/, id + ' : ligne courte');
    });
});

test('bandeau d\'Explorer : des fêtes du calendrier, des éléments de la frise', () => {
    const chrono = JSON.parse(fs.readFileSync(path.join(root, 'data', 'chronologie.json'), 'utf8'));
    const items = new Set(chrono.items.map(x => x.id));
    const cal = fs.readFileSync(path.join(root, 'js', 'hebrewCalendarCore.js'), 'utf8');
    Object.entries(SEASON).forEach(([feast, s]) => {
        assert.ok(new RegExp("\\{ id: '" + feast + "'").test(cal), feast + ' : fête inconnue du calendrier');
        assert.ok(items.has(s.item), feast + ' : « ' + s.item + ' » absent de la frise');
        assert.ok(/[֐-׿]/.test(s.he), feast + ' : nom hébreu');
    });
    // Hors fête : un sage à découvrir, choisi parmi les sages de la frise qui ont une fiche de maître (son nom hébreu vient de la fiche, faute de mieux).
    const T = require('../js/transmissionCore.js');
    const named = chrono.items.filter(x => x.voie === 'sages' && x.sage && (x.he || (typeof x.sage === 'string' && T.byId(x.sage) && T.byId(x.sage).he)));
    assert.ok(named.length >= 10, named.length + ' sages seulement');
});

test('« Reprendre » : les quatre lecteurs et la Bibliothèque notent ce qu\'on lit', () => {
    ['michna', 'talmud', 'tanakh', 'torah-reader', 'sefarim'].forEach(f => {
        const src = fs.readFileSync(path.join(root, 'js', 'app', f + '.js'), 'utf8');
        assert.match(src, /homeStudyMark\(\{ tool: '\w+'/, f + ' : pas de homeStudyMark');
    });
});

test('Étude : la Bibliothèque (ses rayons) et « Mon étude », entre les quatre textes et la langue des textes', () => {
    const etude = layout.slice(0, layout.indexOf('    explorer: ['));
    const order = [...etude.matchAll(/title: '([^']+)'/g)].map(m => m[1]);
    assert.deepStrictEqual(order, ['Reprendre', 'Les quatre textes', 'Bibliothèque', 'Mon étude', 'Langue des textes', 'Repères']);
    assert.match(etude, /title: 'Bibliothèque', as: 'texts', ids: \['shelfHalakha', 'shelfMoussar', 'shelfPensee', 'sefarim'\]/);
    assert.match(etude, /title: 'Mon étude', as: 'games', ids: \['plans', 'chemirat', 'tanyaToday', 'saved'\]/);
});

test('les cartes des rayons mènent aux rayons de la Bibliothèque, avec leur couleur et leur ligne', () => {
    const S = require('../js/sefarimCore.js');
    const shelves = new Set(S.SHELVES.map(s => s.id).concat('all'));
    ['shelfHalakha', 'shelfMoussar', 'shelfPensee', 'sefarim'].forEach(id => {
        const line = entryLine(id);
        const shelf = (line.match(/\bshelf: '(\w+)'/) || [])[1];
        assert.ok(shelves.has(shelf), id + ' : rayon « ' + shelf + ' » inconnu');
        assert.match(line, new RegExp("sefOpenShelf\\('" + shelf + "'"), id + ' : ouvre son rayon');
        assert.match(line, /\bsec: '(tanakh|sages|hebreu|halakha|geographie|histoire|ordre|daily)'/, id + ' : couleur');
        assert.match(line, /\bstat: '[^']+'/, id + ' : ligne');
    });
    // L'ancienne « Bibliothèque » (qui a écrit quoi) s'appelle désormais « Auteurs et œuvres » : un seul écran porte ce nom.
    assert.match(entryLine('library'), /fr: 'Auteurs et œuvres'/);
});

test('la carte du \'Hafets \'Haïm : légende du jour, et placée sous la mitsva dans Aujourd\'hui, pas dans le volet', () => {
    assert.match(entryLine('chemirat'), /exLive: \(\) =>/);
    assert.match(home, /if \(chemCard\) \{\s*study\.appendChild\(chemCard\);/);
    assert.ok(!/secondRow\.push\(chemCard\)/.test(home), 'la carte ne doit plus être rangée dans « Les autres études du jour »');
});
