// Couleur de l'app : les fonds (css/style.css) suivent la teinte choisie, dans les deux thèmes, et restent lisibles.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ACCENTS } = require('../js/appearanceCore.js');

const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
const LIGHT = ['--accent-fill', '--surface-2', '--bg-color'];
const DARK = ['--bg-color', '--surface', '--card-bg', '--surface-2', '--border-soft', '--btn-secondary-bg', '--locked-bg', '--paper', '--rule',
    '--axis', '--hand-bg', '--field-bg', '--field-border', '--recit-paper', '--recit-rule', '--recit-box'];

function tokens(selector) {
    const at = css.indexOf('\n' + selector + ' {');
    assert.ok(at >= 0, 'bloc absent : ' + selector);
    const out = {};
    for (const m of css.slice(at, css.indexOf('}', at)).matchAll(/(--[\w-]+): (#[0-9a-f]{6});/gi)) out[m[1]] = m[2];
    return out;
}
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const lum = hex => rgb(hex).map(c => c / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [lo, hi] = [lum(a), lum(b)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
const isBlue = hex => { const [r, g, b] = rgb(hex); return b > r && b > g; };

for (const accent of ACCENTS.filter(a => a !== 'blue')) {
    test('couleur « ' + accent + ' » : aucun fond ne reste bleu', () => {
        const light = tokens(':root[data-accent="' + accent + '"]');
        const dark = tokens(':root[data-theme="dark"][data-accent="' + accent + '"]');
        LIGHT.forEach(k => assert.ok(light[k] && !isBlue(light[k]), 'clair ' + k + ' : ' + light[k]));
        DARK.forEach(k => assert.ok(dark[k] && !isBlue(dark[k]), 'sombre ' + k + ' : ' + dark[k]));
    });
    test('couleur « ' + accent + ' » : les textes restent lisibles (4,5:1)', () => {
        const light = tokens(':root[data-accent="' + accent + '"]');
        const dark = tokens(':root[data-theme="dark"][data-accent="' + accent + '"]');
        assert.ok(contrast('#ffffff', light['--accent-fill']) >= 4.5);
        ['--surface-2', '--bg-color'].forEach(k => assert.ok(contrast('#646464', light[k]) >= 4.5, k));
        ['--surface', '--surface-2', '--bg-color'].forEach(k => assert.ok(contrast('#9BA3B0', dark[k]) >= 4.5, k));
    });
}
