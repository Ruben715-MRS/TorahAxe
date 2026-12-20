#!/usr/bin/env node
'use strict';
// Génère data/lexicon/morph-<livre>.json (un fichier par livre de l'écran) : pour chaque mot écrit du livre, ses analyses grammaticales (Open Scriptures Hebrew Bible, morphhb, CC BY 4.0),
// la plus fréquente d'abord ; et, pour les mots que cette liste laisse ambigus, la lecture notée à chaque place (verset, rang du mot). Format et lecture :
// js/lexiconMorphCore.js. Les sources sont téléchargées une fois (scripts/dictionaries/lib/sources.js : DICO_SOURCES).
//   node scripts/lexicon/morph.js
const fs = require('fs');
const path = require('path');
const S = require('../dictionaries/lib/sources');
const M = require('../../js/lexiconMorphCore.js');
const TorahCore = require('../../js/torahCore.js');

// Les livres comme l'écran les range (data/tanakh/<livre>.json) et leurs fichiers OSHB : Samuel, Rois, Chroniques, Esdras-Néhémie et les Douze sont en un seul livre à l'écran.
const GROUPS = [
    ['genesis', ['Gen']], ['exode', ['Exod']], ['levitique', ['Lev']], ['nombres', ['Num']], ['deuteronome', ['Deut']],
    ['josue', ['Josh']], ['juges', ['Judg']], ['samuel', ['1Sam', '2Sam']], ['rois', ['1Kgs', '2Kgs']],
    ['isaie', ['Isa']], ['jeremie', ['Jer']], ['ezechiel', ['Ezek']],
    ['douze', ['Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal']],
    ['psaumes', ['Ps']], ['proverbes', ['Prov']], ['job', ['Job']], ['cantique', ['Song']], ['ruth', ['Ruth']], ['lamentations', ['Lam']],
    ['qohelet', ['Eccl']], ['esther', ['Esth']], ['daniel', ['Dan']], ['esdras', ['Ezra', 'Neh']], ['chroniques', ['1Chr', '2Chr']]
];
const MAX_ANALYSES = 3;
const ONLY = process.argv.slice(2);   // pour n'en refaire que quelques-uns : node scripts/lexicon/morph.js genesis psaumes

S.fetchSources(S.BOOKS.length);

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

// Les conjugaisons d'un verbe dépendent des formes (binyanim) où il apparaît dans tout le Tanakh, et de leur fréquence (« N310q2 » : 310 fois au nifal, 2 au qal) : le mot français du
// dictionnaire est celui de la forme principale, les autres s'en déduisent (passif, causatif, réfléchi ; js/lexiconMorphCore.js). On les relève une fois pour tous les livres.
const STEMS = {};
GROUPS.forEach(function (group) {
    group[1].forEach(function (file) {
        const xml = fs.readFileSync(path.join(S.DIR, file + '.xml'), 'utf8');
        const re = /<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g;
        let vm;
        while ((vm = re.exec(xml))) {
            verseWords(vm[2]).forEach(function (w) {
                if (!w) return;
                w.an.split('/').forEach(function (seg) {
                    const m = /^(\d+):V(.)/.exec(seg);
                    if (m) { const st = STEMS[m[1]] = STEMS[m[1]] || {}; st[m[2]] = (st[m[2]] || 0) + 1; }
                });
            });
        }
    });
});

const total = { words: 0, aligned: 0, misaligned: 0, mismatch: 0, noted: 0, kb: 0, verses: 0 };
GROUPS.forEach(function (group) {
    const id = group[0];
    if (ONLY.length && ONLY.indexOf(id) < 0) return;
    const book = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/tanakh/' + id + '.json'), 'utf8'));
    const verses = {};   // 'c.v' (depuis 0, chapitres de l'écran) → [{ key, an } | null]
    const forms = {};
    let words = 0, skipped = 0;
    group[1].forEach(function (file, fi) {
        const first = book.parts ? book.parts[fi].first : 0;
        const xml = fs.readFileSync(path.join(S.DIR, file + '.xml'), 'utf8');
        const re = /<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g;
        let vm;
        while ((vm = re.exec(xml))) {
            const o = vm[1].split('.');
            const list = verseWords(vm[2]);
            verses[(first + Number(o[1]) - 1) + '.' + (Number(o[2]) - 1)] = list;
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
    const stems = {};
    Object.keys(out).forEach(function (k) {
        out[k].split(' ').forEach(function (an) {
            an.split('/').forEach(function (seg) {
                const m = /^(\d+):V/.exec(seg);
                if (m && STEMS[m[1]]) stems[m[1]] = Object.keys(STEMS[m[1]]).sort(function (a, b) { return STEMS[m[1]][b] - STEMS[m[1]][a] || (a < b ? -1 : 1); }).map(function (x) { return x + STEMS[m[1]][x]; }).join('');
            });
        });
    });
    const data = { v: 5, source: 'Open Scriptures Hebrew Bible (morphhb), CC BY 4.0', book: id, forms: out, stems: stems, verses: {} };

    // Les places : le texte de l'écran est découpé comme à l'écran ; un verset dont le nombre de mots ne correspond pas à celui d'OSHB est laissé de côté.
    // On note un mot quand l'écran lui donnerait une autre lecture que la bonne : plusieurs sens affichés, ou une analyse qui n'est pas la première.
    let noted = 0, aligned = 0, misaligned = 0, mismatchWords = 0;
    book.chapters.forEach(function (chapter, c) {
        chapter.forEach(function (verse, v) {
            const osh = verses[c + '.' + v];
            if (!osh) { misaligned++; return; }
            const tokens = M.tokenize(TorahCore.ketivText(verse).replace(/[{}]/g, ''));
            if (tokens.length !== osh.length) { misaligned++; return; }
            aligned++;
            const items = [];
            tokens.forEach(function (tok, pos) {
                const last = tok.split('\u05BE').pop();
                const key = M.formKey(last);
                const w = osh[pos];
                if (!w || w.key !== key) { mismatchWords++; return; }
                const list = (out[key] || '').split(' ');
                const idx = list.indexOf(w.an);
                if (idx < 0) return;
                const shown = M.analyze(key, data);
                if (idx !== 0 || (shown && shown.length > 1)) items.push(pos + '.' + M.hash(key) + '.' + idx);
            });
            if (items.length) { data.verses[c + '.' + v] = items.join(' '); noted += items.length; }
        });
    });
    const dest = path.join(__dirname, '../../data/lexicon/morph-' + id + '.json');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, JSON.stringify(data));
    const kb = fs.statSync(dest).size / 1024;
    console.log(id.padEnd(12), 'mots', String(words).padStart(6), 'formes', String(Object.keys(out).length).padStart(6), 'alignés', String(aligned).padStart(5) + '/' + (aligned + misaligned), 'mots différents', String(mismatchWords).padStart(4), 'notés', String(noted).padStart(5), Math.round(kb) + ' Ko');
    total.words += words; total.aligned += aligned; total.misaligned += misaligned; total.mismatch += mismatchWords; total.noted += noted; total.kb += kb;
});
console.log('Total : mots', total.words, '; versets alignés', total.aligned, '/', total.aligned + total.misaligned, '; mots différents', total.mismatch, '; lectures notées', total.noted, ';', Math.round(total.kb), 'Ko');
