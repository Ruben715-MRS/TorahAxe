// Reprend d'HistoriAxe le texte des fiches des quatre frises de TorahAxe (data/frises-themes.json).
// Les frises ont été copiées du squelette d'HistoriAxe (data/pack/fr/skeleton.json), qui n'a pas les descriptions : elles sont dans
// data/fr.json d'HistoriAxe. Ce script y retrouve chaque événement (même thème, même identifiant) et lui ajoute `description`
// (et `dateFin` s'il en a une) ; il retire `dl`, la longueur de description du squelette, devenue inutile.
// Un événement dont la date ou le lien Wikipédia diffère n'est pas touché : le script le signale et s'arrête sans rien écrire.
// Un titre différent (corrigé depuis dans HistoriAxe) est repris d'HistoriAxe, avec sa description, et signalé.
// Typographie de TorahAxe : espaces insécables avant « : ; ? ! » et dans les guillemets (MichnaCore.frenchTypography), et entre un nombre et « % ».
//
// Attention : des titres, des dates et des fiches ont été corrigés ici depuis (décembre 2026) ; relancer l'import les remplacerait par ceux d'HistoriAxe.
//
// Usage : node scripts/import_frise_fiches.js <dossier du dépôt HistoriAxe>
'use strict';
const fs = require('fs');
const path = require('path');
const { frenchTypography } = require('../js/michnaCore.js');

const root = path.join(__dirname, '..');
const target = path.join(root, 'data/frises-themes.json');
const source = process.argv[2];
if (!source) { console.error('Usage : node scripts/import_frise_fiches.js <dossier du dépôt HistoriAxe>'); process.exit(1); }

const historiaxe = JSON.parse(fs.readFileSync(path.join(source, 'data/fr.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(target, 'utf8'));
const wanted = new Set(data.themes.map(t => t.id));

// Les thèmes d'HistoriAxe, où qu'ils soient rangés (catégories, sous-catégories).
const found = {};
(function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
        if (wanted.has(o.id) && Array.isArray(o.events)) found[o.id] = o;
        Object.keys(o).forEach(k => walk(o[k]));
    }
}(historiaxe));

const typo = (text) => frenchTypography(text).replace(/(\d) (?=[%‰€])/g, '$1\u00A0');
const same = (a, b) => String(a === undefined ? '' : a).replace(/[\u00A0\u202F]/g, ' ').replace(/’/g, '\'') === String(b === undefined ? '' : b).replace(/[\u00A0\u202F]/g, ' ').replace(/’/g, '\'');
const problems = [];
const renamed = [];
let count = 0;
data.themes.forEach(theme => {
    const ha = found[theme.id];
    if (!ha) { problems.push(theme.id + ' : thème absent d\'HistoriAxe'); return; }
    const byId = new Map(ha.events.map(e => [e.id, e]));
    theme.events = theme.events.map(evt => {
        const src = byId.get(evt.id);
        if (!src) { problems.push(theme.id + '/' + evt.id + ' : absent d\'HistoriAxe'); return evt; }
        if (src.date !== evt.date || !same(src.wikipedia, evt.wikipedia)) { problems.push(theme.id + '/' + evt.id + ' : date ou lien différents'); return evt; }
        if (!src.description) { problems.push(theme.id + '/' + evt.id + ' : pas de description'); return evt; }
        const out = {};
        Object.keys(evt).forEach(k => { if (k !== 'dl') out[k] = evt[k]; });
        if (!same(src.titre, evt.titre)) { renamed.push(evt.id + ' : « ' + evt.titre + ' » → « ' + src.titre + ' »'); out.titre = typo(src.titre); }
        out.description = typo(src.description);
        if (src.dateFin !== undefined) out.dateFin = src.dateFin;
        count++;
        return out;
    });
});

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
fs.writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
console.log(count + ' fiches complétées.');
if (renamed.length) console.log('Titres repris d\'HistoriAxe :\n' + renamed.join('\n'));
