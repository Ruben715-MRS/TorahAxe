'use strict';
// Les mentions « à relire par un rav » (et leurs variantes) sont des notes pour le développeur : elles restent dans les commentaires du code et dans les données cachées, jamais dans un texte
// que l'application affiche. Ce test échoue si l'une d'elles réapparaît dans ui/fr.json, index.html ou le code d'un écran.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

// « à relire », « à faire relire », « relu(e)(s) par », « pas été relu » : une relecture en attente. Ne comptent pas : « relire son explication » (relire une réponse) et « à lire et à relire » (des récits).
const FLAG = /à (?:faire )?relire(?! son explication| l'explication)|(?<!lire et )à relire|n'(?:a|ont) pas (?:encore )?été relue?s?|relue?s? par (?:un|une) (?:rav|rabbin|spécialiste|personne)/i;     // sans tenir compte de la casse (« À faire relire… »)
const ALLOWED = [/à lire et à relire/, /relire (?:son|l')explication/];
const clean = text => ALLOWED.reduce((t, re) => t.replace(new RegExp(re.source, 'g'), ''), text);

function strings(o, out) {
    if (typeof o === 'string') out.push(o);
    else if (o && typeof o === 'object') Object.keys(o).forEach(k => strings(o[k], out));
    return out;
}
// Le code sans ses commentaires (// … et /* … */) : ce qui reste peut s'afficher.
function withoutComments(src) { return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1'); }

test('ui/fr.json : aucune relecture en attente n\'est affichée', () => {
    const bad = strings(JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8')), []).filter(s => FLAG.test(clean(s)));
    assert.deepStrictEqual(bad.map(s => s.slice(0, 120)), []);
});

test('index.html : aucune relecture en attente n\'est affichée', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    assert.ok(!FLAG.test(clean(html)), 'index.html');
});

test('le code des écrans et des données : aucune relecture en attente dans un texte affiché', () => {
    const files = [];
    ['js', 'js/app'].forEach(dir => fs.readdirSync(path.join(root, dir)).forEach(f => { if (/\.js$/.test(f)) files.push(path.join(dir, f)); }));
    const bad = files.filter(f => FLAG.test(clean(withoutComments(fs.readFileSync(path.join(root, f), 'utf8')))));
    assert.deepStrictEqual(bad, []);
});

test('les données affichées par un écran : pas de relecture en attente (les notes internes ont leur champ caché)', () => {
    const chrono = JSON.parse(fs.readFileSync(path.join(root, 'data/chronologie.json'), 'utf8'));
    assert.ok(!FLAG.test(clean(chrono.sources)));
    assert.ok(typeof chrono.relire === 'string' && chrono.relire.length > 0, 'la note du développeur reste dans les données');
});
