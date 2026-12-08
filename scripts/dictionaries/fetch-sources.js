#!/usr/bin/env node
'use strict';
// Télécharge (une fois) les sources du dictionnaire hébreu : texte de la Bible (OSHB) et lexique de Strong.
const S = require('./lib/sources');
console.log('Téléchargement dans', S.DIR);
S.fetchSources();
const r = S.parseOshb();
console.log('Mots du texte :', r.total, '; numéros de Strong :', Object.keys(r.out).length);
