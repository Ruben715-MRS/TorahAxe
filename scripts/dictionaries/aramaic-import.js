#!/usr/bin/env node
'use strict';
// Ajoute des mots au dictionnaire araméen / Guémara (js/gemaraData.js, tableau ENTRIES), en fin de liste.
//   node scripts/dictionaries/aramaic-import.js [--verifier] [--ignorer-erreurs] [--cible js] fichier_ou_dossier…
// Une ligne = un mot, dix champs séparés par « | » (voir docs/dictionnaires/PROMPT-FRERE.md) :
//   mot vocalisé | transcription | catégorie | traductions séparées par " / " | racine | origine (a, h ou c) | remarque | formes écrites | équivalent hébreu | palier (1 à 3)
// Un mot ne peut figurer qu'une fois : ses consonnes (lettres finales ramenées aux ordinaires, sans espaces) servent d'identifiant de fiche et de carte de jeu.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');

const args = process.argv.slice(2);
const flag = function (n) { const i = args.indexOf('--' + n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const check = flag('verifier'), skipErrors = flag('ignorer-erreurs');
let target = path.join(ROOT, 'js');
const ti = args.indexOf('--cible'); if (ti >= 0) { target = path.resolve(args[ti + 1]); args.splice(ti, 2); }

const files = [];
args.forEach(function (a) {
    if (fs.statSync(a).isDirectory()) fs.readdirSync(a).sort().forEach(function (f) { if (/\.txt$/.test(f)) files.push(path.join(a, f)); });
    else files.push(a);
});
if (!files.length) { console.error('Aucun fichier. Usage : node scripts/dictionaries/aramaic-import.js [--verifier] fichier_ou_dossier…'); process.exit(2); }

const dataPath = path.join(target, 'gemaraData.js');
const Data = require(dataPath);
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const keyOf = function (he) { return he.replace(/[^א-ת]/g, '').split('').map(function (c) { return FINALS[c] || c; }).join(''); };
const keys = new Map();
Data.ENTRIES.forEach(function (e) { keys.set(keyOf(e[0]), e[0]); });
const ORIGINS = { a: 'araméen', h: 'hébreu', c: 'commun' };
// Apostrophe typographique, et espace insécable (U+00A0) contre les guillemets français (tests/guillemetsInsecables.test.js).
const fix = function (s) { return s.replace(/'/g, '’').replace(/«[ \u202f]*/g, '«\u00a0').replace(/[ \u202f]*»/g, '\u00a0»'); };

const errors = [], added = [];
files.forEach(function (f) {
    fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/).forEach(function (raw, i) {
        const line = raw.trim().replace(/^[-*•]\s+/, '');
        if (!line || line[0] === '#' || line.indexOf('```') === 0) return;
        const where = path.basename(f) + ':' + (i + 1) + ' ';
        const p = line.split('|').map(function (x) { x = x.trim(); return /^(null|none|—|-)$/i.test(x) ? '' : x; });
        if (p.length !== 10) return errors.push(where + p.length + ' champs au lieu de 10 : « ' + line.slice(0, 50) + ' »');
        const he = p[0], cat = p[2], origin = ORIGINS[p[5]] || (Object.keys(ORIGINS).map(function (k) { return ORIGINS[k]; }).indexOf(p[5]) >= 0 ? p[5] : null);
        const trs = p[3].split(' / ').map(function (s) { return fix(s.trim()); }).filter(Boolean);
        if (!/[א-ת]/.test(he)) return errors.push(where + 'mot hébreu/araméen attendu en premier champ');
        if (!/[ְ-ׇ]/.test(he)) return errors.push(where + he + ' : le mot doit être vocalisé');
        if (!p[1]) return errors.push(where + he + ' : transcription manquante');
        if (Data.CATEGORIES.indexOf(cat) < 0) return errors.push(where + he + ' : catégorie inconnue « ' + cat + ' »');
        if (!trs.length) return errors.push(where + he + ' : aucune traduction');
        if (!origin) return errors.push(where + he + ' : origine inconnue « ' + p[5] + ' » (a, h ou c)');
        if (p[4] && !/^[א-ת]{2,4}$/.test(p[4])) return errors.push(where + he + ' : racine « ' + p[4] + ' » (2 à 4 lettres sans voyelles, ou vide)');
        if (p[7] && !/^[א-ת\s"״׳']+$/.test(p[7])) return errors.push(where + he + ' : formes écrites : consonnes seules, séparées par des espaces');
        if (p[8] && !/^[א-ת\s]+$/.test(p[8])) return errors.push(where + he + ' : équivalent hébreu : consonnes seules');
        if (!/^[123]$/.test(p[9])) return errors.push(where + he + ' : palier 1, 2 ou 3');
        if (/(à relire|à faire relire|à vérifier sur|relu par)/i.test(p[6])) return errors.push(where + he + ' : la remarque ne doit pas contenir de note de relecture');
        const k = keyOf(he);
        if (keys.has(k)) return errors.push(where + he + ' : existe déjà (' + keys.get(k) + ')');
        keys.set(k, he);
        added.push([he, fix(p[1]), cat, trs, p[4] || null, origin, p[6] ? fix(p[6]) : null, p[7], origin === 'hébreu' || !p[8] ? null : p[8], Number(p[9])]);
    });
});

console.log(added.length + ' mots valides, ' + errors.length + ' erreur(s).');
errors.slice(0, 60).forEach(function (m) { console.log('  ! ' + m); });
if (errors.length > 60) console.log('  … et ' + (errors.length - 60) + ' autres');
if (check || !added.length) process.exit(errors.length ? 1 : 0);
if (errors.length && !skipErrors) { console.log('Rien n\'est écrit (corriger, ou utiliser --ignorer-erreurs).'); process.exit(1); }

const text = fs.readFileSync(dataPath, 'utf8');
const marker = '\n    ];\n\n    var ABBREVIATIONS';
const at = text.indexOf(marker);
if (at < 0) { console.error('Format inattendu de gemaraData.js.'); process.exit(1); }
const q = JSON.stringify;
const ser = function (e) { return '        [' + e.map(function (x) { return Array.isArray(x) ? '[' + x.map(q).join(', ') + ']' : q(x); }).join(', ') + ']'; };
fs.writeFileSync(dataPath, text.slice(0, at).replace(/,\s*$/, '') + ',\n' + added.map(ser).join(',\n') + text.slice(at));
delete require.cache[require.resolve(dataPath)];
console.log('Dictionnaire araméen : ' + require(dataPath).ENTRIES.length + ' mots.');
