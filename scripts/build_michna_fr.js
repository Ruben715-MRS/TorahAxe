// Produit data/michna/fr-<traité>.json : la Michna en français, dans la traduction de Moïse Schwab (Le Talmud de Jérusalem, 1871-1890, domaine public).
// Source : Sefaria, version « Le Talmud de Jérusalem, traduit par Moise Schwab, 1878-1890 [fr] » (licence « Public Domain ») de chaque « Mishnah <traité> » :
// Schwab traduit la Michna en entier en tête de chaque passage du Talmud de Jérusalem. Sefaria la range chapitre → michna, comme la Michna hébraïque.
// Seconde source, pour les seuls traités que Schwab ne couvre pas : Avot, « Maximes des Pères », traduit par le rabbin Rivon Krygier (2023), licence CC-BY-NC
// (usage non commercial, comme le Bartenura de l'application ; l'auteur est cité à l'écran). Une source n'est prise que si sa licence est celle attendue ci-dessous.
// Couverture au dernier relevé : 40 traités sur 63, soit 2 474 michnayot sur 4 192 (voir le résumé que ce script affiche). Les traités qu'aucune des deux sources ne couvre
// (Édouyot, presque tout Kodachim et Taharot) n'ont pas de fichier ; l'écran de la Michna l'indique. Ne jamais ajouter une traduction sans en vérifier la licence.
// Seul le texte de la michna est gardé : les notes de bas de page de Schwab (renvois à ses pages) sont retirées (MichnaCore.cleanFrench).
// Usage : NODE_USE_ENV_PROXY=1 node scripts/build_michna_fr.js   (derrière un proxy ; sinon sans la variable)
// Fichiers : data/michna/fr-<traité>.json = { v, id, by: 'schwab' | 'rivon' (la source), chapters: [ chapitre → [ traduction de chaque michna, '' si Schwab ne la donne pas ] ] }.
// Idempotent : relancer réécrit les mêmes fichiers et retire ceux d'un traité qui n'a plus de traduction.

const fs = require('fs');
const path = require('path');
const MichnaCore = require('../js/michnaCore.js');
const { SEDARIM } = require('./build_michna.js');

const DIR = path.resolve(__dirname, '..', 'data', 'michna');
// Les sources, par ordre de préférence : la première qui a un texte pour le traité est retenue. `by` : sa clé dans le fichier et dans l'écran (js/app/michna.js).
const SOURCES = [
    { by: 'schwab', version: 'Le Talmud de Jérusalem, traduit par Moise Schwab, 1878-1890 [fr]', license: 'Public Domain' },
    { by: 'rivon', version: 'Maximes des Pères, trans. by Rabbi Rivon Krygier, 2023 [fr]', license: 'CC-BY-NC' }
];
const API = 'https://www.sefaria.org/api/v3/texts/';

// Sefaria limite le débit (HTTP 429) : on réessaie en attendant de plus en plus longtemps.
async function getJson(url) {
    let last;
    for (let i = 0; i < 8; i++) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return await res.json();
        } catch (e) { last = e; await new Promise(r => setTimeout(r, 2000 * (i + 1))); }
    }
    throw new Error(url + ' : ' + last.message);
}

async function frenchOf(tr, source) {
    const title = (tr.sefaria === 'Pirkei Avot' ? 'Mishnah Avot' : 'Mishnah ' + tr.sefaria).replace(/ /g, '_');
    const d = await getJson(API + encodeURIComponent(title) + '?version=' + encodeURIComponent('french|' + source.version));
    const v = (d.versions || []).find(x => x.versionTitle === source.version);
    if (!v || !Array.isArray(v.text) || !v.text.some(ch => Array.isArray(ch) && ch.some(x => x))) return null;
    if (v.license !== source.license) throw new Error(tr.id + ' : la licence est « ' + v.license + ' », plus « ' + source.license + ' » : à vérifier avant de publier.');
    return v.text;
}

async function main() {
    const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
    const meta = {};
    index.sedarim.forEach(s => s.tractates.forEach(t => { meta[t.id] = t; }));
    const flat = [];
    SEDARIM.forEach(s => s.tractates.forEach(t => flat.push({ id: t[0], sefaria: t[1] })));

    let covered = 0, total = 0, books = 0;
    let next = 0;
    const lines = [];
    async function worker() {
        while (next < flat.length) {
            const tr = flat[next++];
            const m = meta[tr.id];
            const file = path.join(DIR, 'fr-' + tr.id + '.json');
            let raw = null, by = '';
            for (const source of SOURCES) {
                raw = await frenchOf(tr, source);
                if (raw) { by = source.by; break; }
            }
            total += m.mishnayot;
            if (!raw) {
                if (fs.existsSync(file)) fs.unlinkSync(file);
                lines[flat.indexOf(tr)] = tr.id.padEnd(15) + ' aucune traduction';
                continue;
            }
            const chapters = [];
            for (let c = 0; c < m.chapters; c++) {
                const ch = Array.isArray(raw[c]) ? raw[c] : [];
                chapters.push(ch.map(MichnaCore.cleanFrench));
            }
            if (raw.length > m.chapters) console.warn(tr.id + ' : Sefaria a plus de chapitres (' + raw.length + ') que la Michna hébraïque (' + m.chapters + ') ; les derniers sont ignorés.');
            const got = chapters.reduce((n, ch) => n + ch.filter(Boolean).length, 0);
            covered += got;
            books++;
            fs.writeFileSync(file, JSON.stringify({ v: 1, id: tr.id, by, chapters }));
            lines[flat.indexOf(tr)] = tr.id.padEnd(15) + by.padEnd(7) + String(got).padStart(3) + ' / ' + m.mishnayot;
        }
    }
    await Promise.all(Array.from({ length: 2 }, worker));
    console.log(lines.join('\n'));
    console.log('Terminé : ' + books + ' traités traduits, ' + covered + ' michnayot sur ' + total + '.');
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
