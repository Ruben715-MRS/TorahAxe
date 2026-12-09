#!/usr/bin/env node
// Phonétique du Siddour : la liste de relecture pour un rav (ou un lecteur sûr de la prononciation séfarade).
//
//   node scripts/phonetics_review.js   → écrit docs/phonetique-siddour-relecture.md
//
// Pour le développeur : ce fichier n'est jamais montré dans l'application. La phonétique est calculée par js/translitCore.js.
// Partie 1 : les mots à risque (qamets suivi d'un chéva, ḥataf-qamets, double chéva), par fréquence dans data/siddur.
// Partie 2 : des extraits des prières principales, hébreu et phonétique côte à côte.

const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/translitCore.js');

const ROOT = path.join(__dirname, '..', 'data', 'siddur');
const OUT = path.join(__dirname, '..', 'docs', 'phonetique-siddour-relecture.md');
const MARKS = /[֑-ֽ֯׀]/g;       // les accents et le méteg ne comptent pas ici
const L = '[\\u05D0-\\u05EA][\\u05BC\\u05C1\\u05C2]*';
const CATEGORIES = [
    ['Qamets suivi d\'une lettre à chéva dans le même mot (qamets qatan ? chéva muet ?)', new RegExp('\\u05B8' + L + '\\u05B0(?!$)'), 60],
    ['Ḥataf-qamets (ֳ)', /ֳ/, 25],
    ['Deux chévas de suite (ou chéva en fin de mot)', new RegExp('\\u05B0' + L + '\\u05B0'), 40],
];

const files = [];
(function walk(d) {
    for (const n of fs.readdirSync(d).sort()) {
        const p = path.join(d, n);
        if (fs.statSync(p).isDirectory()) { if (!/^(fr|zemirot)$/.test(n)) walk(p); } else if (n.endsWith('.json')) files.push(p);
    }
})(ROOT);

const words = new Map();
for (const f of files) {
    let d; try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { continue; }
    for (const s of d.segments || []) {
        if (typeof s !== 'string') continue;
        for (const w of s.replace(/<[^>]*>/g, ' ').replace(MARKS, '').split(/[\s־]+/)) {
            const core = w.replace(/[^א-תְ-ׇ]/g, '');
            if (!/[ְ-ׇ]/.test(core)) continue;
            const e = words.get(core) || { n: 0, file: path.relative(ROOT, f) };
            e.n++; words.set(core, e);
        }
    }
}

const EXTRACTS = [
    ['Chéma (Cha\'harit)', 'chacharit-chema.json', 4], ['Amida de Chabbat (Cha\'harit)', 'chabbat-ch-amida.json', 5],
    ['Birkat Hamazon', 'birkat-hamazon.json', 5], ['Hallel', 'hm-hallel.json', 4], ['Kaddich (Titqabal)', 'tichabav-minha-kaddich-titkabal.json', 5],
    ['Kiddouch du soir de Chabbat', 'chabbat-kiddouch-soir.json', 4], ['Havdala', 'chabbat-havdala.json', 4], ['Alénou', 'chacharit-alenou.json', 4],
];

const md = [];
md.push('# Phonétique du Siddour : liste de relecture');
md.push('');
md.push('> Généré par `node scripts/phonetics_review.js` : ne pas modifier à la main. Document pour le développeur et le relecteur, jamais affiché dans l\'application.');
md.push('');
md.push('La transcription est calculée par `js/translitCore.js` (prononciation séfarade, lecture à la française). Elle n\'a pas été relue par un spécialiste. Le script ne sait pas juger de la prononciation : il repère les mots où la règle est délicate.');
md.push('');
md.push('Pour chaque ligne : la colonne « Actuelle » est-elle juste ? Sinon, écrire la lecture attendue dans « Corrigé ».');
md.push('');
md.push('## 1. Les mots à risque');
md.push('');
md.push('Le moteur lit un chéva après un qamets comme sonore (« é »). Mais un qamets suivi d\'une lettre à chéva est souvent un qamets qatan (lu « o »), et le chéva est alors muet. Le moteur ne traite aujourd\'hui que « kol » et « kodech ». Les lignes ci-dessous sont à trancher par mot : une fois la règle fixée, on corrige le moteur.');
md.push('');
CATEGORIES.forEach(([title, re, max], i) => {
    const list = [...words].filter(([w]) => re.test(w)).sort((a, b) => b[1].n - a[1].n);
    md.push('### 1.' + (i + 1) + ' ' + title + ' : ' + list.length + ' mots distincts');
    md.push('');
    md.push('| Hébreu | Actuelle | Occurrences | Premier texte | Corrigé |');
    md.push('|---|---|---:|---|---|');
    list.slice(0, max).forEach(([w, e]) => md.push('| ' + w + ' | ' + T.word(w) + ' | ' + e.n + ' | `' + e.file + '` | |'));
    md.push('');
});
md.push('## 2. Extraits des prières principales');
md.push('');
md.push('Les premiers paragraphes vocalisés de chaque texte. À lire à voix haute avec le texte hébreu.');
md.push('');
EXTRACTS.forEach(([title, file, n]) => {
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) return;
    const segs = (JSON.parse(fs.readFileSync(p, 'utf8')).segments || []).filter(s => typeof s === 'string' && (s.match(/[ְ-ׇ]/g) || []).length >= 3).slice(0, n);
    md.push('### ' + title + ' (`' + file + '`)');
    md.push('');
    segs.forEach((s, i) => {
        const he = s.replace(/<[^>]*>/g, ' ').replace(MARKS, '').replace(/\s+/g, ' ').trim();
        const ph = T.transliterate(s.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(w => !/[א-ת]/.test(w) || /[ְ-ׇ]/.test(w)).join(' '));
        md.push((i + 1) + '. ' + he.slice(0, 260));
        md.push('   - ' + ph.slice(0, 260));
    });
    md.push('');
});
fs.writeFileSync(OUT, md.join('\n'), 'utf8');
console.log('écrit', path.relative(process.cwd(), OUT), '(' + words.size + ' mots distincts)');
