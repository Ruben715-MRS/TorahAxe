#!/usr/bin/env node
'use strict';
// Écrit la liste des mots araméens déjà présents (à joindre aux demandes faites à ChatGPT pour éviter les doublons) et un jeu d'exemples au bon format.
//   node scripts/dictionaries/aramaic-existing.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const Data = require(path.join(ROOT, 'js/gemaraData.js'));
const OUT = path.join(ROOT, 'docs/dictionnaires');
fs.mkdirSync(OUT, { recursive: true });

const ORI = { 'araméen': 'a', 'hébreu': 'h', 'commun': 'c' };
const line = function (e) { return [e[0], e[1], e[2], e[3].join(' / '), e[4] || '', ORI[e[5]], e[6] || '', e[7] || '', e[8] || '', e[9]].join('|'); };

const list = Data.ENTRIES.map(function (e) { return e[0] + ' | ' + e[2] + ' | ' + e[3][0]; });
fs.writeFileSync(path.join(OUT, 'araméen-existants.txt'),
    '# Mots araméens / talmudiques DÉJÀ dans le dictionnaire (' + list.length + ') : ne pas les redonner. Format : mot | catégorie | première traduction.\n# Un mot est le même si ses consonnes (sans voyelles, lettres finales comptées comme ordinaires) sont les mêmes.\n' + list.join('\n') + '\n');

const examples = [];
Data.CATEGORIES.forEach(function (c) {
    const es = Data.ENTRIES.filter(function (e) { return e[2] === c && e[6] && e[3].length < 3; });
    [0, Math.floor(es.length / 2)].forEach(function (i) { if (es[i] && examples.indexOf(es[i]) < 0) examples.push(es[i]); });
});
fs.writeFileSync(path.join(OUT, 'exemples-araméen.txt'),
    '# Exemples (araméen) : des lignes déjà dans le dictionnaire, au format attendu (dix champs séparés par « | »), une ou deux par catégorie.\n# mot vocalisé | transcription | catégorie | traductions (" / ") | racine | origine (a/h/c) | remarque | formes écrites | équivalent hébreu | palier\n' + examples.map(line).join('\n') + '\n');
console.log(list.length + ' mots listés, ' + examples.length + ' exemples.');
