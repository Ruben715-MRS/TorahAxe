// Un guillemet français ne doit jamais être séparé de son mot par un retour à la ligne : l'espace qui le touche est insécable (U+00A0).
// Vaut pour tout ce que l'app affiche : textes de l'interface, pages, données et écrans.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['node_modules', '.git', 'docs', 'scripts', 'tests', 'ios', 'android', 'dist', 'build']);

function files(dir, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        if (SKIP.has(e.name)) return;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) files(p, out);
        else if (/\.(json|js|html)$/.test(e.name) && !/^package(-lock)?\.json$/.test(e.name)) out.push(p);
    });
    return out;
}

test('« » : aucune espace ordinaire ne touche un guillemet français (espace insécable à la place)', () => {
    const bad = [];
    files(ROOT, []).forEach(f => {
        let s;
        try { s = fs.readFileSync(f, 'utf8'); } catch (e) { return; }   // un autre test peut créer puis effacer un fichier
        const m = s.match(/«[  ]|[  ]»/);
        if (m) bad.push(path.relative(ROOT, f) + ' : …' + s.slice(Math.max(0, m.index - 20), m.index + 24).replace(/\n/g, ' ') + '…');
    });
    assert.deepStrictEqual(bad, []);
});
