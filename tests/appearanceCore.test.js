const test = require('node:test');
const assert = require('node:assert');
const A = require('../js/appearanceCore.js');

test('normalize : valeurs par défaut et rejet des valeurs inconnues', () => {
    assert.deepStrictEqual(A.normalize(null), A.DEFAULTS);
    assert.deepStrictEqual(A.normalize('x'), A.DEFAULTS);
    const p = A.normalize({ theme: 'dark', wallpaper: 'pink', motif: 'meander', intensity: 9 });
    assert.deepStrictEqual(p, { theme: 'dark', accent: 'blue', wallpaper: 'none', motif: 'meander', intensity: 'medium' });
    assert.strictEqual(A.normalize({ accent: 'raspberry' }).accent, 'raspberry');
    assert.strictEqual(A.normalize({ accent: 'jaune' }).accent, 'blue');
});

test('resolveTheme : Auto suit le système', () => {
    assert.strictEqual(A.resolveTheme('auto', true), 'dark');
    assert.strictEqual(A.resolveTheme('auto', false), 'light');
    assert.strictEqual(A.resolveTheme('light', true), 'light');
    assert.strictEqual(A.resolveTheme('dark', false), 'dark');
});

test('apply : pose les cinq attributs', () => {
    const attrs = {};
    A.apply({ setAttribute: (k, v) => { attrs[k] = v; } }, { theme: 'auto', accent: 'green', wallpaper: 'sky', motif: 'grid', intensity: 'high' }, true);
    assert.deepStrictEqual(attrs, { 'data-theme': 'dark', 'data-accent': 'green', 'data-wallpaper': 'sky', 'data-motif': 'grid', 'data-motif-intensity': 'high' });
});

test('systemPrefersDark : la valeur native prime sur la media query', () => {
    assert.strictEqual(A.systemPrefersDark('dark', false), true);
    assert.strictEqual(A.systemPrefersDark('light', true), false);
    assert.strictEqual(A.systemPrefersDark(undefined, true), true);
    assert.strictEqual(A.systemPrefersDark(undefined, false), false);
    assert.strictEqual(A.systemPrefersDark('autre', true), true);
});

// Chaque couleur de l'app a ses jetons dans css/style.css, et le texte blanc reste lisible sur ses cartes pleines (WCAG AA, 4,5:1).
test('couleurs de l\'app : jetons complets et texte blanc lisible', () => {
    const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'css', 'style.css'), 'utf8');
    const lum = hex => {
        const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ratio = hex => 1.05 / (lum(hex) + 0.05);
    for (const a of A.ACCENTS) {
        const m = css.match(new RegExp(':root\\[data-accent="' + a + '"\\] \\{([^}]*)\\}'));
        assert.ok(m, 'jetons manquants pour ' + a);
        for (const tok of ['accent', 'accent-2', 'accent-hi', 'accent-sun', 'accent-dark', 'accent-light', 'accent-soft', 'accent-pale', 'accent-rgb', 'accent-tint', 'accent-tint-dark'])
            assert.match(m[1], new RegExp('--' + tok + ':'), a + ' : --' + tok + ' manquant');
        for (const tok of ['accent', 'accent-2', 'accent-dark']) {
            const hex = m[1].match(new RegExp('--' + tok + ': (#[0-9a-f]{6})', 'i'))[1];
            assert.ok(ratio(hex) >= 4.5, a + ' : texte blanc sur --' + tok + ' (' + hex + ') à ' + ratio(hex).toFixed(2) + ':1');
        }
    }
});
