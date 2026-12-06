const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parashot } = require('../data/torah/parashot.json');
const { buildManifest } = require('../scripts/swManifest.js');

const root = path.join(__dirname, '..');
const home = fs.readFileSync(path.join(root, 'js/app/home.js'), 'utf8');
const mapping = home.match(/const HOME_PARASHA_ART = \[[\s\S]*?\];/)[0];
const slugs = vm.runInNewContext(mapping + '; HOME_PARASHA_ART');
const slugOf = title => title.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-');

test('la carte d’accueil associe les 54 parachiot à leur illustration dans l’ordre du calendrier', () => {
    assert.deepEqual(Array.from(slugs), parashot.map(({ fr }) => slugOf(fr)));
    assert.equal(new Set(slugs).size, 54);
});

test('les 54 illustrations sont vectorielles, transparentes et incluses hors ligne', () => {
    const shell = new Set(buildManifest(root).files);
    for (const slug of slugs) {
        const name = 'assets/home/paracha/' + slug + '.svg';
        const svg = fs.readFileSync(path.join(root, name), 'utf8');
        assert.match(svg, /<svg [^>]+viewBox="0 0 \d+ \d+"/, name);
        assert.match(svg, /<path d="M /, name);
        assert.doesNotMatch(svg, /<(image|rect|script|foreignObject)\b|(?:href|src)\s*=/i, name);
        assert(shell.has(name), name);
    }
});
