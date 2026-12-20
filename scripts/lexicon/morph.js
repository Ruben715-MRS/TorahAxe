#!/usr/bin/env node
'use strict';
// Génère data/lexicon/morph-torah.json : pour chaque mot écrit de la Torah, ses analyses grammaticales (Open Scriptures Hebrew Bible, morphhb, CC BY 4.0),
// la plus fréquente d'abord ; et, pour les mots que cette liste laisse ambigus, la lecture notée à chaque place (verset, rang du mot). Format et lecture :
// js/lexiconMorphCore.js. Les sources sont téléchargées une fois (scripts/dictionaries/lib/sources.js : DICO_SOURCES).
//   node scripts/lexicon/morph.js
const fs = require('fs');
const path = require('path');
const S = require('../dictionaries/lib/sources');
const M = require('../../js/lexiconMorphCore.js');
const TorahCore = require('../../js/torahCore.js');

const TORAH = S.BOOKS.slice(0, 5);
const IDS = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'];
const MAX_ANALYSES = 3;

S.fetchSources(TORAH.length);

// Un verset d'OSHB lu comme l'écran le lit : le qere à la place du ketiv.
function verseWords(xml) {
    const flat = xml
        .replace(/<w type="x-ketiv"[^>]*>[^<]*<\/w>/g, '')
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, function (note) { return /x-qere/.test(note) ? (note.match(/<w [^>]*>[^<]*<\/w>/g) || []).join('') : ''; });
    const out = [];
    const re = /<w ([^>]*)>([^<]*)<\/w>/g;
    let m;
    while ((m = re.exec(flat))) {
        const lem = /lemma="([^"]*)"/.exec(m[1]);
        const morph = /morph="([^"]*)"/.exec(m[1]);
        if (!lem || !morph || morph[1].charAt(0) !== 'H') { out.push(null); continue; }
        const codes = morph[1].slice(1).split('/');
        const texts = m[2].split('/');
        const lemmas = lem[1].split('/');
        if (codes.length !== texts.length) { out.push(null); continue; }
        // Les segments du suffixe (S…) n'ont pas de lemme : les autres en consomment un chacun, dans l'ordre.
        let li = 0, ok = true;
        const segs = codes.map(function (code) {
            if (code.charAt(0) === 'S') return ':' + code;
            const l = lemmas[li++];
            if (l === undefined) { ok = false; return ''; }
            const strong = /^(\d+)/.exec(l);
            return (strong ? strong[1] : l) + ':' + code;
        });
        out.push(ok ? { key: M.formKey(texts.join('')), an: segs.join('/') } : null);
    }
    return out;
}

const verses = {};   // 'genesis.0.0' → [{ key, an } | null]
const forms = {};
let words = 0, skipped = 0;
TORAH.forEach(function (b, bi) {
    const xml = fs.readFileSync(path.join(S.DIR, b[0] + '.xml'), 'utf8');
    const re = /<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g;
    let vm;
    while ((vm = re.exec(xml))) {
        const o = vm[1].split('.');
        const list = verseWords(vm[2]);
        verses[IDS[bi] + '.' + (Number(o[1]) - 1) + '.' + (Number(o[2]) - 1)] = list;
        list.forEach(function (w) {
            if (!w) { skipped++; return; }
            words++;
            const f = forms[w.key] || (forms[w.key] = {});
            f[w.an] = (f[w.an] || 0) + 1;
        });
    }
});
const out = {};
Object.keys(forms).sort().forEach(function (k) {
    out[k] = Object.keys(forms[k]).sort(function (a, b) { return forms[k][b] - forms[k][a] || (a < b ? -1 : 1); }).slice(0, MAX_ANALYSES).join(' ');
});
const data = { v: 2, source: 'Open Scriptures Hebrew Bible (morphhb), CC BY 4.0', forms: out, verses: {} };

// Les places : le texte de l'écran (data/tanakh/<livre>.json) est découpé comme à l'écran ; un verset dont le nombre de mots ne correspond pas à celui d'OSHB est laissé de côté.
// On note un mot quand l'écran lui donnerait une autre lecture que la bonne : plusieurs sens affichés, ou une analyse qui n'est pas la première.
let noted = 0, aligned = 0, misaligned = 0, mismatchWords = 0;
IDS.forEach(function (id) {
    const book = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/tanakh/' + id + '.json'), 'utf8'));
    book.chapters.forEach(function (chapter, c) {
        chapter.forEach(function (verse, v) {
            const osh = verses[id + '.' + c + '.' + v];
            if (!osh) return;
            const tokens = M.tokenize(TorahCore.ketivText(verse).replace(/[{}]/g, ''));
            if (tokens.length !== osh.length) { misaligned++; return; }
            aligned++;
            const items = [];
            tokens.forEach(function (tok, pos) {
                const last = tok.split('־').pop();
                const key = M.formKey(last);
                const w = osh[pos];
                if (!w || w.key !== key) { mismatchWords++; return; }
                const list = (out[key] || '').split(' ');
                const idx = list.indexOf(w.an);
                if (idx < 0) return;
                const shown = M.analyze(key, data);
                if (idx !== 0 || (shown && shown.length > 1)) items.push(pos + '.' + M.hash(key) + '.' + idx);
            });
            if (items.length) { data.verses[id + '.' + c + '.' + v] = items.join(' '); noted += items.length; }
        });
    });
});
const dest = path.join(__dirname, '../../data/lexicon/morph-torah.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(data));
console.log('Mots analysés :', words, '; ignorés :', skipped, '; formes distinctes :', Object.keys(out).length);
console.log('Versets alignés :', aligned, '; non alignés :', misaligned, '; mots différents dans un verset aligné :', mismatchWords, '; lectures notées :', noted);
console.log('Fichier :', (fs.statSync(dest).size / 1024).toFixed(0), 'Ko');
