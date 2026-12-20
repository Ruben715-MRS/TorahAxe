// Android : les dessins des cartes d'Explorer ont leur propre couche de rendu (css/home.css), sinon le WebView laisse des « tuiles fantômes »
// au défilement. La règle ne vaut que sous html.platform-android, classe posée par le petit script en tête d'index.html.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'home.css'), 'utf8');

// Le script qui pose la classe : le premier <script> en ligne de la page.
const script = html.match(/<script>([^<]*platform-android[^<]*)<\/script>/);

function classesFor(capacitor) {
    const list = new Set();
    const documentElement = { classList: { add: (c) => list.add(c) } };
    vm.runInNewContext(script[1], { window: { Capacitor: capacitor }, document: { documentElement } });
    return [...list];
}

test('le script de plateforme est en tête de page, avant les feuilles de style', () => {
    assert.ok(script, 'script platform-android introuvable dans index.html');
    assert.ok(html.indexOf(script[0]) < html.indexOf('<link rel="stylesheet" href="css/home.css">'));
});

test('la classe platform-android est posée sur Android seulement', () => {
    assert.deepStrictEqual(classesFor({ getPlatform: () => 'android' }), ['platform-android']);
    assert.deepStrictEqual(classesFor({ getPlatform: () => 'ios' }), []);
    assert.deepStrictEqual(classesFor({ getPlatform: () => 'web' }), []);
    assert.deepStrictEqual(classesFor(undefined), []);
});

test('sur Android, les dessins des cartes ont leur propre couche de rendu', () => {
    const rule = css.match(/([^{}]*)\{\s*will-change:\s*transform;\s*\}\s*$/);
    assert.ok(rule, 'règle will-change introuvable à la fin de css/home.css');
    const selectors = rule[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').map(s => s.trim());
    assert.deepStrictEqual(selectors, ['html.platform-android .home-ex svg', 'html.platform-android .home-mini-ico svg']);
});

test('la règle ne touche ni iPhone ni le web : aucun will-change hors de html.platform-android', () => {
    const blocks = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+\{[^{}]*will-change[^{}]*\}/g) || [];
    blocks.forEach(b => b.split('{')[0].split(',').forEach(sel => {
        assert.ok(sel.trim().startsWith('html.platform-android'), 'will-change hors Android : ' + sel.trim());
    }));
});
