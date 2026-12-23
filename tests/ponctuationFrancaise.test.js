// Typographie française dans les textes affichés : une espace insécable avant « : » (U+00A0) et une fine insécable avant « ; ? ! » (U+202F),
// jamais d'espace ordinaire (le signe resterait seul en début de ligne) ni de signe collé au mot (« Dieu! », « dit: »).
// Pourcentages, monnaies et unités : insécable entre le nombre et le signe (« 12\u00a0% », « 5\u00a0km »).
// Même convention que js/michnaCore.js (frenchTypography). Vaut pour ui/fr.json et les textes français des dossiers data/ (JSON).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const LAT = 'A-Za-zÀ-ÿŒœ';

function jsonFiles(dir, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) jsonFiles(p, out);
        else if (e.name.endsWith('.json')) out.push(p);
    });
    return out;
}

function strings(x, out) {
    if (typeof x === 'string') out.push(x);
    else if (Array.isArray(x)) x.forEach(v => strings(v, out));
    else if (x && typeof x === 'object') Object.keys(x).forEach(k => strings(x[k], out));
    return out;
}

const BAD = [
    ['espace ordinaire avant « : ; ? ! »', new RegExp('[' + LAT + '\\d)»”] [:;?!](?=\\s|$|[»”)])')],
    ['« ? » ou « ! » collé au mot', new RegExp('[' + LAT + '\\d)»”][?!](?=\\s|$|[»”)])')],
    ['espace ordinaire avant « % € » ou avant une unité', /\d (?:[%‰€£]|(?:°C|km\/h|km|cm|mm|kg|mg|ml|cl|min|Mo|Ko|Go|m²|g|h)(?![\wÀ-ÿ’'-]))/],
    ['« % » collé au nombre', /\d%(?![\w%])/],
    ['« ; » ou « : » collé au mot', new RegExp('[' + LAT + '\\d)»”][;:](?=\\s+[' + LAT + '«“"(\\d’])')]
];

test('ponctuation française : insécable avant : ; ? !, jamais collée ni précédée d\'une espace ordinaire', () => {
    const english = path.join(ROOT, 'data', 'en') + path.sep;   // textes anglais : autre typographie
    const files = [path.join(ROOT, 'ui', 'fr.json')].concat(jsonFiles(path.join(ROOT, 'data'), []).filter(f => !f.startsWith(english)));
    const bad = [];
    files.forEach(f => {
        let d;
        try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return; }
        for (const s of strings(d, [])) {
            if (/[\u0590-\u05ff]/.test(s) || /https?:/.test(s)) continue;
            for (const [why, re] of BAD) {
                const m = s.match(re);
                if (m) { bad.push(why + ' — ' + path.relative(ROOT, f) + ' : …' + s.slice(Math.max(0, m.index - 20), m.index + 20) + '…'); break; }
            }
        }
    });
    assert.deepStrictEqual(bad.slice(0, 15), []);
});
