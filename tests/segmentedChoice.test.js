// La case choisie d'une bande de choix : la même partout (blanche en clair, couleur de l'app en sombre), par les jetons --seg-on*.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const css = ['style', 'home', 'siddur', 'zmanim', 'simulation'].map(f => fs.readFileSync(path.join(__dirname, '..', 'css', f + '.css'), 'utf8')).join('\n');
const CHOSEN = ['.segmented button.active', '.profile-choices button.active', '.ui-seg-btn[aria-pressed="true"]', '.tool-tab[aria-pressed="true"]', '.ben-rite[aria-pressed="true"]',
    '.gen-lang-btn[aria-pressed="true"]', '.gen-view-btn[aria-pressed="true"]', '.kev-lang-btn[aria-pressed="true"]', '.kev-map-views .kev-map-pill[aria-pressed="true"]',
    '.reader-seg .tool-history-chip[aria-pressed="true"]', '.multi-count-btn[aria-pressed="true"]', '.teh-seg-btn.active', '.teh-tab.active', '.omer-mode.is-on', '.zm-seg-btn.is-on',
    '.sd-han-day[aria-pressed="true"]', '.sim-day.active'];

test('les jetons de la case choisie : blanc en clair, couleur de l’app en sombre', () => {
    assert.match(css, /--seg-on: var\(--surface\);/);
    assert.match(css, /--seg-on: var\(--accent-fill\);/);
});

for (const sel of CHOSEN) {
    test('case choisie uniforme : ' + sel, () => {
        // Toute règle dont le sélecteur finit par cette case, y compris une variante plus précise ou du thème sombre.
        const fonds = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
            .filter(m => m[1].split(',').some(s => s.trim().endsWith(sel)))
            .flatMap(m => [...m[2].matchAll(/(?:^|[;\s])background(?:-color)?:\s*([^;]+);/g)].map(b => b[1].trim()));
        assert.ok(fonds.length, 'aucun fond');
        fonds.forEach(f => assert.strictEqual(f, 'var(--seg-on)'));
    });
}
