#!/usr/bin/env node
'use strict';
// Ajoute des mots au dictionnaire hébreu (js/lexiconData.js et js/lexiconForms.js) à partir de fichiers de traductions.
//   node scripts/dictionaries/hebrew-import.js [--verifier] [--ignorer-erreurs] [--cible js] fichier_ou_dossier…
//   --verifier         : contrôle les fichiers, n'écrit rien ;
//   --ignorer-erreurs  : écrit les lignes valides et signale les autres (sinon, une seule erreur arrête tout) ;
//   --cible            : dossier des fichiers js à modifier (par défaut : js/ du dépôt).
// Une ligne = un mot :  H####|traductions séparées par " / "|nature|racine|remarque|?   (voir docs/dictionnaires/PROMPT-FRERE.md)
// Tout le reste (mot vocalisé, transcription, occurrences, première référence, formes écrites) est calculé ici, à partir du texte biblique.
const fs = require('fs');
const path = require('path');
const S = require('./lib/sources');
const F = require('./lib/format');
const { translit } = require('./lib/translit');
const ROOT = path.join(__dirname, '..', '..');

const args = process.argv.slice(2);
const flag = function (n) { const i = args.indexOf('--' + n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const check = flag('verifier'), skipErrors = flag('ignorer-erreurs');
let target = path.join(ROOT, 'js');
const ti = args.indexOf('--cible'); if (ti >= 0) { target = path.resolve(args[ti + 1]); args.splice(ti, 2); }

// 1. Lecture des fichiers
const files = [];
args.forEach(function (a) {
    if (fs.statSync(a).isDirectory()) fs.readdirSync(a).sort().forEach(function (f) { if (/\.txt$/.test(f)) files.push(path.join(a, f)); });
    else files.push(a);
});
if (!files.length) { console.error('Aucun fichier. Usage : node scripts/dictionaries/hebrew-import.js [--verifier] fichier_ou_dossier…'); process.exit(2); }

S.fetchSources();
const oshb = S.parseOshb().out;
const strongs = S.loadStrongs();
const dataPath = path.join(target, 'lexiconData.js'), formsPath = path.join(target, 'lexiconForms.js');
const existing = require(dataPath).ENTRIES;
const have = new Set(existing.map(function (e) { return e[7]; }));

const errors = [];
const err = function (f, n, msg) { errors.push(path.basename(f) + ':' + n + ' ' + msg); };
const added = [], seen = new Set();
files.forEach(function (f) {
    fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/).forEach(function (raw, i) {
        const line = raw.trim().replace(/^[-*•]\s+/, '');
        if (!line || line[0] === '#' || line.indexOf('```') === 0) return;
        const p = line.split('|').map(function (x) { return x.trim(); });
        const k = p[0];
        if (!/^H\d+$/.test(k)) return err(f, i + 1, 'numéro de Strong attendu (H1234) : « ' + line.slice(0, 40) + ' »');
        if (!oshb[k] || oshb[k].occ < 1 || !strongs[k]) return err(f, i + 1, k + ' : mot inconnu du texte biblique');
        if (have.has(k)) return err(f, i + 1, k + ' : déjà dans le dictionnaire');
        if (seen.has(k)) return err(f, i + 1, k + ' : donné deux fois');
        const trs = (p[1] || '').split(' / ').map(function (s) { return s.trim(); }).filter(Boolean);
        if (!trs.length) return err(f, i + 1, k + ' : aucune traduction');
        if (trs.some(function (t) { return /[א-ת]/.test(t) && t.length < 1; })) return err(f, i + 1, k + ' : traduction vide');
        if (trs.length > 6) return err(f, i + 1, k + ' : plus de 6 traductions');
        // Les champs 3 à 6 se reconnaissent à leur forme : nature (code), racine (lettres hébraïques, « = » ou « - »), « ? » (doute), le reste est la remarque.
        const g = { kind: '', root: '', note: '', doubt: false };
        let bad = null;
        p.slice(2).forEach(function (x) {
            if (!x) return;
            if (F.KINDS[x] && !g.kind) g.kind = x;
            else if (x === '?') g.doubt = true;
            else if (x === '-' || x === '=' || /^[א-ת]{2,4}$/.test(x)) g.root = x;
            else if (/^[A-Za-z]{1,5}$/.test(x)) bad = 'code de nature inconnu « ' + x + ' »';
            else g.note = g.note ? g.note + ' ' + x : x;
        });
        if (bad) return err(f, i + 1, k + ' : ' + bad);
        if (/(à relire|à faire relire|à vérifier sur|relu par)/i.test(g.note)) return err(f, i + 1, k + ' : la remarque ne doit pas contenir de note de relecture (utiliser « ? »)');
        const o = oshb[k], lemma = strongs[k].lemma, pos = S.mainPos(o);
        const label = F.posLabel(pos, g.kind, trs[0]);
        if (!label) return err(f, i + 1, k + ' : catégorie inconnue (« ' + pos + ' »), donner une nature');
        let root = null;
        if (g.root === '=') root = F.cons(lemma);
        else if (g.root && g.root !== '-') root = g.root;
        else if (!g.root && label === 'verbe') { const c = F.cons(lemma); root = c.length === 3 ? c : null; }
        const e = [lemma, translit(lemma), label, trs, root, o.first, g.note || null, k, o.occ, o.torah];
        if (g.doubt) e.push(true);
        seen.add(k); added.push(e);
    });
});

console.log(added.length + ' mots valides, ' + errors.length + ' erreur(s).');
errors.slice(0, 60).forEach(function (m) { console.log('  ! ' + m); });
if (errors.length > 60) console.log('  … et ' + (errors.length - 60) + ' autres');
if (check || !added.length) process.exit(errors.length ? 1 : 0);
if (errors.length && !skipErrors) { console.log('Rien n\'est écrit (corriger, ou utiliser --ignorer-erreurs).'); process.exit(1); }

// 2. Fusion dans js/lexiconData.js : à son rang de fréquence (après la dernière entrée au moins aussi fréquente).
const text = fs.readFileSync(dataPath, 'utf8');
const START = '    var ENTRIES = [\n';
const a = text.indexOf(START) + START.length, b = text.indexOf('\n    ];\n', a);
const lines = text.slice(a, b).split('\n').map(function (l) { return l.replace(/,$/, ''); });
if (lines.length !== existing.length) { console.error('Format inattendu de lexiconData.js (une entrée par ligne).'); process.exit(1); }
const q = JSON.stringify;
const ser = function (e) { return '        [' + e.map(function (x) { return Array.isArray(x) ? '[' + x.map(q).join(', ') + ']' : q(x); }).join(', ') + ']'; };
const res = existing.map(function (e, i) { return { occ: e[8], line: lines[i] }; });
added.sort(function (x, y) { return y[8] - x[8] || (x[7] < y[7] ? -1 : 1); }).forEach(function (e) {
    let pos = 0;
    for (let i = 0; i < res.length; i++) if (res[i].occ >= e[8]) pos = i + 1;
    res.splice(pos, 0, { occ: e[8], line: ser(e) });
});
fs.writeFileSync(dataPath, text.slice(0, a) + res.map(function (r) { return r.line; }).join(',\n') + text.slice(b));

// 3. Index des formes (js/lexiconForms.js) : une ligne par mot qui a d'autres formes que lui-même ; statistiques de l'en-tête mises à jour.
let ft = fs.readFileSync(formsPath, 'utf8');
const fb = ft.indexOf('\n    };\n', ft.indexOf('    var FORMS = {\n'));
const fl = [];
added.forEach(function (e) {
    const forms = S.formsOf(oshb[e[7]], e[0]);
    if (forms.length) fl.push('        ' + q(e[7]) + ': ' + q(forms.join(' ')));
});
ft = ft.slice(0, fb) + (fl.length ? ',\n' + fl.join(',\n') : '') + ft.slice(fb);
const m = /(\d+) mots du texte examinés ; (\d+) \(([\d.]+) %\)/.exec(ft);
if (m) {
    const total = Number(m[1]), linked = Number(m[2]) + added.reduce(function (n, e) { return n + e[8]; }, 0);
    ft = ft.replace(m[0], total + ' mots du texte examinés ; ' + linked + ' (' + (100 * linked / total).toFixed(1) + ' %)');
}
fs.writeFileSync(formsPath, ft);

// 4. Bilan : les nombres à reporter dans l'en-tête de js/lexiconCore.js (niveaux de fréquence).
delete require.cache[require.resolve(dataPath)];
const all = require(dataPath).ENTRIES;
const lv = [0, 0, 0, 0];
all.forEach(function (e) { const t = e[9] || 0; lv[t >= 100 ? 3 : t >= 20 ? 2 : t >= 1 ? 1 : 0]++; });
console.log('Dictionnaire : ' + all.length + ' mots. Niveaux (Torah) : ' + lv[3] + ' au niveau 3, ' + lv[2] + ' au niveau 2, ' + lv[1] + ' au niveau 1, ' + lv[0] + ' absents de la Torah.');
console.log('À faire à la main : mettre à jour ces nombres dans l\'en-tête de js/lexiconCore.js et le « 3 000 mots » de ui/fr.json (lexicon_desc, lexicon_none), js/app/home.js et js/lexiconData.js.');
