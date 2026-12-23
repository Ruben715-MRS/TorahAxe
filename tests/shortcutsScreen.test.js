// Mes raccourcis (js/app/shortcuts.js) : l'étoile et la loupe en haut des quatre onglets, la page, ses suggestions, l'appui long sur les cartes.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../js/gamesCatalog.js');

const root = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const home = read('js', 'app', 'home.js');
const sc = read('js', 'app', 'shortcuts.js');
const html = read('index.html');
const fr = JSON.parse(read('ui', 'fr.json'));

// Les rubriques qui ont une carte dans un onglet : Étude et Explorer (HOME_LAYOUT), et les jeux du catalogue (Jouer).
const layout = home.slice(home.indexOf('const HOME_LAYOUT = {'), home.indexOf('    jouer: ['));
const tabIds = new Set([...layout.matchAll(/ids: (\[[^\]]*\])/g)].flatMap(m => vm.runInNewContext(m[1])));
C.GAMES.filter(g => g.home !== false).forEach(g => tabIds.add(g.id));
const entryLine = (id) => home.split('\n').find(l => new RegExp('^\\s*' + id + ': \\{').test(l)) || C.GAMES.some(g => g.id === id);

test('les trois boutons ronds (étoile, loupe, réglages) en haut des quatre onglets', () => {
    const header = home.slice(home.indexOf('function homeHeader('), home.indexOf('function homeTile('));
    const star = header.indexOf("'home-star-btn'"), loupe = header.indexOf("loupe.id = 'home-search-btn'"), gear = header.indexOf("hButton('settings-btn'");
    assert.ok(star > 0 && loupe > star && gear > loupe, 'ordre : étoile, loupe, réglages');
    assert.doesNotMatch(header, /homeTab === 'today' \|\| homeTab === 'jouer'/, 'la loupe ne dépend plus de l\'onglet');
    assert.match(header, /openTool\('shortcuts', 'screen-main'\)/);
    // La recherche des onglets est celle de la loupe : plus de barre dans Étude ni dans Explorer.
    assert.doesNotMatch(home, /home-search-input/);
});

test('la page « Mes raccourcis » : son écran, son script, son ouverture', () => {
    assert.match(html, /<div id="screen-tool-shortcuts" class="list-screen hidden">/);
    assert.match(html, /<div class="reader-sheet" id="sc-edit"/);
    const core = html.indexOf('<script src="js/shortcutsCore.js">'), app = html.indexOf('<script src="js/app/shortcuts.js">');
    assert.ok(core > 0 && app > core, 'shortcutsCore.js avant shortcuts.js');
    const tools = read('js', 'app', 'tools.js');
    assert.match(tools, /shortcuts: 'screen-tool-shortcuts'/);
    assert.match(tools, /shortcuts: toolShortcutsInit/);
});

test('les suggestions de la page vide sont des rubriques qui existent, Tikkoun en tête', () => {
    const sugg = vm.runInNewContext(sc.match(/const SC_SUGGESTIONS = (\[[^\]]*\]);/)[1]);
    assert.strictEqual(sugg[0], 'torahReader');
    sugg.forEach(id => {
        assert.ok(entryLine(id), id + ' : absent de HOME_ENTRIES');
        assert.ok(tabIds.has(id), id + ' : sans carte dans un onglet');
    });
});

test('chaque carte d\'une rubrique porte son identifiant (pour l\'appui long)', () => {
    ['home-game', 'home-text', 'home-mini', 'home-path-banner', 'home-row'].forEach(cls => {
        assert.match(home, new RegExp("hButton\\('" + cls + "'[^\\n]*\\n\\s*homeMarkEntry\\(b, entry\\);"), cls);
    });
});

test('les textes de la page sont dans ui/fr.json', () => {
    const keys = [...sc.matchAll(/t\('shortcuts\.(\w+)'/g)].map(m => m[1]);
    [...sc.matchAll(/'shortcuts\.(\w+)' : 'shortcuts\.(\w+)'/g)].forEach(m => keys.push(m[1], m[2]));
    assert.ok(keys.length > 15);
    keys.forEach(k => assert.ok(typeof fr.shortcuts[k] === 'string' && fr.shortcuts[k], 'shortcuts.' + k));
    [...html.matchAll(/data-i18n="shortcuts\.(\w+)"/g)].forEach(m => assert.ok(fr.shortcuts[m[1]], 'shortcuts.' + m[1]));
});

test('les prières épinglées du Siddour portent le même nom des deux côtés', () => {
    const siddur = read('js', 'app', 'siddur.js');
    assert.match(siddur, /sdSheet\('Prières épinglées', draw\)/);
    assert.match(siddur, /'home-section-title', 'Prières épinglées'/);
    assert.strictEqual(fr.shortcuts.prayers, 'Prières épinglées');
    assert.match(read('js', 'app', 'global-search.js'), /pins: tx\('Prières épinglées'\)/);
});

test('les endroits précis : chaque lecteur propose « ★ Ajouter … » dans sa fenêtre de choix, la Bibliothèque par appui long', () => {
    ['torah-reader-pin', 'tool-tanakh-pin', 'tool-michna-pin', 'tool-talmud-pin'].forEach(id => assert.match(html, new RegExp('id="' + id + '"'), id));
    const files = { 'torah-reader.js': "'torahReader:p:'", 'tanakh.js': "'tanakh:p:'", 'michna.js': "'michna:t:'", 'talmud.js': "'talmud:t:'", 'sefarim.js': "'sefarim:b:'" };
    Object.keys(files).forEach(f => assert.ok(read('js', 'app', f).includes(files[f]), f));
    assert.match(read('js', 'app', 'tanakh.js'), /'tanakh:b:'/);
    ['torahReader:p', 'tanakh:p', 'tanakh:b', 'michna:t', 'talmud:t', 'sefarim:b'].forEach(k => assert.ok(sc.includes("'" + k + "'"), k));
    ['function tanakhOpenBook(', 'function michnaOpenTractate(', 'function talmudOpenTractate(', 'function sefOpenBook('].forEach(f =>
        assert.ok(['tanakh.js', 'michna.js', 'talmud.js', 'sefarim.js'].some(n => read('js', 'app', n).includes(f)), f));
    assert.match(sc, /installOn\('screen-tool-sefarim'\)/);
    assert.ok(fr.shortcuts.pin_add.includes('{name}') && fr.shortcuts.pin_on.includes('{name}'));
});
