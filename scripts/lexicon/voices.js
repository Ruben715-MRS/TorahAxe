#!/usr/bin/env node
'use strict';
// Génère docs/lexique/verbes-a-relire.md : les formes verbales dont le français est déduit de la forme principale du verbe (passif, « faire » + verbe, « rendre » + adjectif, réfléchi)
// ou choisi à la main dans la table VOICES de js/lexiconMorphCore.js, avec le nombre d'emplois de la forme dans le Tanakh. Note pour le développeur : pas affichée dans l'application.
//   node scripts/lexicon/voices.js
const fs = require('fs');
const path = require('path');
const M = require('../../js/lexiconMorphCore.js');
const D = path.join(__dirname, '../../data/lexicon');
const BIN = { q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael', Q: 'Qal passif', o: 'Polel', O: 'Polal', r: 'Hitpolel', m: 'Poel', M: 'Poal', k: 'Palel', K: 'Pulal', l: 'Pilpel', L: 'Polpal', f: 'Hitpalpel', D: 'Nitpael', u: 'Hothpael' };
const TITLE = { table: 'Choisis à la main (table VOICES)', causatif: 'Causatif : « faire » + verbe', passif: 'Passif : « être » + participe', factitif: 'Factitif : « rendre » + adjectif', 'réfléchi': 'Réfléchi : « se » + verbe' };
const by = {};
fs.readdirSync(D).filter(f => /^morph-.+\.json$/.test(f)).forEach(f => {
    const d = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
    Object.keys(d.forms).forEach(k => d.forms[k].split(' ').forEach(an => {
        const m = /(\d+):V(.)/.exec(an);
        if (!m) return;
        const r = M.describe(an, k, d);
        if (!r || !r.voice) return;
        const key = m[1] + m[2];
        const o = by[key] || (by[key] = { strong: m[1], stem: m[2], voice: r.voice, ex: null, pref: false, entry: r.entry, stems: d.stems[m[1]] });
        const good = /3e pers. masc. sing/.test(r.label);
        if (!o.ex || (good && !o.pref)) { o.ex = [k, r.fr]; o.pref = good; }
    }));
});
const rows = Object.values(by).map(o => {
    const c = {};
    String(o.stems).replace(/([A-Za-z])(\d+)/g, (a, l, n) => { c[l] = +n; return a; });
    return Object.assign(o, { n: c[o.stem] || 0 });
}).sort((a, b) => b.n - a.n);
const groups = {};
rows.forEach(r => (groups[r.voice] = groups[r.voice] || []).push(r));
let md = '# Verbes dont la voix est déduite (à faire relire)\n\nNote pour le développeur : ces fiches ne s\u2019affichent pas dans l\u2019application. Pour chaque verbe, le mot français du dictionnaire est celui de la forme principale ; la forme listée ici en est déduite, ou son rendu a été choisi à la main (table `VOICES` de `js/lexiconMorphCore.js` : la corriger là). À vérifier : le français rend-il bien le sens de cette forme dans la Bible ? Trié par nombre d\u2019emplois de la forme dans le Tanakh. « N310q2 » = 310 fois au nifal, 2 au qal. Régénéré par `node scripts/lexicon/voices.js`.\n\n';
md += 'Total : ' + rows.length + ' couples verbe + forme (' + Object.keys(groups).map(k => k + ' ' + groups[k].length).join(', ') + ').\n';
['table', 'causatif', 'passif', 'factitif', 'réfléchi'].filter(v => groups[v]).forEach(v => {
    md += '\n## ' + TITLE[v] + ' (' + groups[v].length + ')\n\n| Emplois | Verbe (Strong) | Dictionnaire | Forme | Exemple | Rendu français | Formes de ce verbe |\n|---|---|---|---|---|---|---|\n';
    groups[v].forEach(r => { md += '| ' + r.n + ' | ' + (r.entry ? r.entry.he : '') + ' (H' + r.strong + ') | ' + (r.entry ? r.entry.fr.slice(0, 3).join(' / ') : '') + ' | ' + BIN[r.stem] + ' | ' + r.ex[0] + ' | ' + r.ex[1] + ' | ' + r.stems + ' |\n'; });
});
md = md.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
const dest = path.join(__dirname, '../../docs/lexique/verbes-a-relire.md');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, md);
console.log(rows.length, 'couples :', Object.keys(groups).map(k => k + ' ' + groups[k].length).join(', '));
