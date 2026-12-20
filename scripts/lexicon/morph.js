#!/usr/bin/env node
'use strict';
// Génère data/lexicon/morph-torah.json : pour chaque mot écrit de la Torah, ses analyses grammaticales (Open Scriptures Hebrew Bible, morphhb, CC BY 4.0),
// la plus fréquente d'abord. Format et lecture : js/lexiconMorphCore.js. Les sources sont téléchargées une fois (scripts/dictionaries/lib/sources.js : DICO_SOURCES).
//   node scripts/lexicon/morph.js
const fs = require('fs');
const path = require('path');
const S = require('../dictionaries/lib/sources');
const M = require('../../js/lexiconMorphCore.js');

const TORAH = S.BOOKS.slice(0, 5);
const MAX_ANALYSES = 3;

S.fetchSources(TORAH.length);
const forms = {};
let words = 0, skipped = 0;
TORAH.forEach(function (b) {
    const xml = fs.readFileSync(path.join(S.DIR, b[0] + '.xml'), 'utf8');
    const re = /<w ([^>]*)>([^<]*)<\/w>/g;
    let m;
    while ((m = re.exec(xml))) {
        const lem = /lemma="([^"]*)"/.exec(m[1]);
        const morph = /morph="([^"]*)"/.exec(m[1]);
        if (!lem || !morph || morph[1].charAt(0) !== 'H') { skipped++; continue; }
        const codes = morph[1].slice(1).split('/');
        const texts = m[2].split('/');
        const lemmas = lem[1].split('/');
        if (codes.length !== texts.length) { skipped++; continue; }
        // Les segments du suffixe (S…) n'ont pas de lemme : les autres en consomment un chacun, dans l'ordre.
        let li = 0;
        const segs = [];
        let ok = true;
        codes.forEach(function (code) {
            if (code.charAt(0) === 'S') { segs.push(':' + code); return; }
            const l = lemmas[li++];
            if (l === undefined) { ok = false; return; }
            const strong = /^(\d+)/.exec(l);
            segs.push((strong ? strong[1] : l) + ':' + code);
        });
        if (!ok) { skipped++; continue; }
        words++;
        const key = M.formKey(texts.join(''));
        const an = segs.join('/');
        const o = forms[key] || (forms[key] = {});
        o[an] = (o[an] || 0) + 1;
    }
});
const out = {};
Object.keys(forms).sort().forEach(function (k) {
    out[k] = Object.keys(forms[k]).sort(function (a, b) { return forms[k][b] - forms[k][a] || (a < b ? -1 : 1); }).slice(0, MAX_ANALYSES).join(' ');
});
const dest = path.join(__dirname, '../../data/lexicon/morph-torah.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify({ v: 1, source: 'Open Scriptures Hebrew Bible (morphhb), CC BY 4.0', forms: out }));
console.log('Mots analysés :', words, '; ignorés :', skipped, '; formes distinctes :', Object.keys(out).length, '; fichier :', (fs.statSync(dest).size / 1024).toFixed(0), 'Ko');
