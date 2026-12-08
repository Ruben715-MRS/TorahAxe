#!/usr/bin/env node
'use strict';
// Fabrique les lots de mots hébreux à traduire (docs/dictionnaires/hebreu/lot-NNN.txt, 100 mots par lot) :
// tous les mots du texte biblique qui ne sont pas encore dans js/lexiconData.js, du plus utile au moins utile.
//   node scripts/dictionaries/hebrew-worklist.js [--par 100] [--dossier docs/dictionnaires/hebreu]
// Une ligne par mot : H####|mot|catégorie détectée|occurrences (Bible)|occurrences (Torah)|première référence|définition de Strong|traductions de la King James|dérivation
const fs = require('fs');
const path = require('path');
const S = require('./lib/sources');
const F = require('./lib/format');
const ROOT = path.join(__dirname, '..', '..');

const args = process.argv.slice(2);
const opt = function (name, def) { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const PER = Number(opt('par', 100));
const OUT = path.resolve(ROOT, opt('dossier', 'docs/dictionnaires/hebreu'));

S.fetchSources();
const oshb = S.parseOshb().out;
const strongs = S.loadStrongs();
const have = new Set(require(path.join(ROOT, 'js/lexiconData.js')).ENTRIES.map(function (e) { return e[7]; }));
const clean = function (s) { return String(s || '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim(); };

const rows = Object.keys(oshb).filter(function (k) { return !have.has(k) && oshb[k].occ > 0 && strongs[k]; }).map(function (k) {
    const o = oshb[k], s = strongs[k], pos = S.mainPos(o);
    return { k: k, occ: o.occ, torah: o.torah, pos: pos, name: pos === 'Np' || pos === 'Ng', first: o.first, lemma: s.lemma, def: clean(s.strongs_def), kjv: clean(s.kjv_def), der: clean(s.derivation) };
});
// Ordre : 1. mots communs de la Torah ou assez fréquents (≥ 10) ; 2. noms propres de la Torah ; 3. autres mots communs ; 4. autres noms propres. Dans chaque groupe, du plus fréquent au moins fréquent.
const group = function (r) { return !r.name ? (r.torah > 0 || r.occ >= 10 ? 1 : 3) : (r.torah > 0 ? 2 : 4); };
rows.sort(function (a, b) { return group(a) - group(b) || b.occ - a.occ || b.torah - a.torah || (a.k < b.k ? -1 : 1); });

fs.mkdirSync(OUT, { recursive: true });
fs.readdirSync(OUT).filter(function (f) { return /^lot-\d+\.txt$/.test(f); }).forEach(function (f) { fs.unlinkSync(path.join(OUT, f)); });
let n = 0;
for (let i = 0; i < rows.length; i += PER) {
    n++;
    const lines = rows.slice(i, i + PER).map(function (r) {
        return [r.k, r.lemma, F.POS[r.pos] || r.pos, r.occ, r.torah, r.first, r.def, r.kjv, r.der].join('|');
    });
    fs.writeFileSync(path.join(OUT, 'lot-' + String(n).padStart(3, '0') + '.txt'), lines.join('\n') + '\n');
}
console.log(rows.length + ' mots à traduire, en ' + n + ' lots de ' + PER + ' (' + path.relative(ROOT, OUT) + ').');
[1, 2, 3, 4].forEach(function (g) { console.log('  groupe ' + g + ' : ' + rows.filter(function (r) { return group(r) === g; }).length); });
