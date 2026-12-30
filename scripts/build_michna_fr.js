// Produit data/michna/fr-<traité>.json : la Michna en français, dans la traduction de Moïse Schwab (Le Talmud de Jérusalem, 1871-1890, domaine public).
// Source : Sefaria, version « Le Talmud de Jérusalem, traduit par Moise Schwab, 1878-1890 [fr] » (licence « Public Domain ») de chaque « Mishnah <traité> » :
// Schwab traduit la Michna en entier en tête de chaque passage du Talmud de Jérusalem. Sefaria la range chapitre → michna, comme la Michna hébraïque.
// Seconde source, pour les seuls traités que Schwab ne couvre pas : Avot, « Maximes des Pères », traduit par le rabbin Rivon Krygier (2023), licence CC-BY-NC
// (usage non commercial, comme le Bartenura de l'application ; l'auteur est cité à l'écran). Une source n'est prise que si sa licence est celle attendue ci-dessous.
// Couverture : ces deux sources traduisent 40 traités sur 63, soit 2 474 michnayot sur 4 192. Tout le reste (Édouyot, presque tout Kodachim et Taharot, et les michnayot
// que Schwab saute) vient des traductions de TorahAxe, scripts/sources/michna-fr/<traité>.txt (voir LISEZMOI.md) : elles ne remplacent jamais une traduction publiée.
// Ne jamais ajouter une autre source sans en vérifier la licence.
// Seul le texte de la michna est gardé : les notes de bas de page de Schwab (renvois à ses pages) sont retirées (MichnaCore.cleanFrench).
// Usage : NODE_USE_ENV_PROXY=1 node scripts/build_michna_fr.js   (derrière un proxy ; sinon sans la variable)
//         node scripts/build_michna_fr.js --app                  (sans réseau : range les traductions de TorahAxe dans les fichiers déjà produits)
// Fichiers : data/michna/fr-<traité>.json = { v, id, by, chapters: [ chapitre → [ traduction de chaque michna ] ], own }.
//   by : 'schwab' | 'rivon' (la source publiée) ou 'torahaxe' (tout le traité est traduit par TorahAxe).
//   own : avec une source publiée, les références « chapitre.michna » qui sont de TorahAxe (absent s'il n'y en a pas) : l'écran le dit.
// Idempotent : relancer réécrit les mêmes fichiers et retire ceux d'un traité qui n'a plus de traduction.

const fs = require('fs');
const path = require('path');
const MichnaCore = require('../js/michnaCore.js');
const { SEDARIM } = require('./build_michna.js');

const DIR = path.resolve(__dirname, '..', 'data', 'michna');
const OWN_DIR = path.resolve(__dirname, 'sources', 'michna-fr');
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

// Les traductions de TorahAxe d'un traité : Map « chapitre.michna » → texte, vide s'il n'y a pas de fichier. Une ligne mal formée ou en double arrête le script.
function ownOf(id) {
    const file = path.join(OWN_DIR, id + '.txt');
    const own = new Map();
    if (!fs.existsSync(file)) return own;
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        if (!line.trim()) return;
        const m = /^(\d+\.\d+) (\S.*)$/.exec(line.trim());
        if (!m || own.has(m[1])) throw new Error(id + '.txt ligne ' + (i + 1) + ' : ligne mal formée ou référence en double.');
        own.set(m[1], MichnaCore.frenchTypography(m[2]));
    });
    return own;
}

// Le contenu de fr-<traité>.json : la source publiée (`chapters` et `by`, ou null) complétée par les traductions de TorahAxe là où elle n'a rien ; null si ni l'une ni l'autre.
function compose(id, chapters, by) {
    const own = ownOf(id);
    if (!chapters && !own.size) return null;
    const he = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8')).chapters;
    const out = he.map((ch, c) => (chapters ? (chapters[c] || []).slice() : ch.map(() => '')));
    const used = [];
    own.forEach((text, ref) => {
        const [c, i] = ref.split('.').map(n => Number(n) - 1);
        if (!he[c] || he[c][i] === undefined) throw new Error(id + '.txt : la michna ' + ref + ' n\'existe pas.');
        if (out[c][i]) return;   // la source publiée la traduit : on garde la sienne
        while (out[c].length < i) out[c].push('');
        out[c][i] = text;
        used.push([c, i]);
    });
    const data = { v: 1, id, by: chapters ? by : 'torahaxe', chapters: out };
    if (chapters && used.length) data.own = used.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([c, i]) => (c + 1) + '.' + (i + 1));
    return data;
}

// Sans réseau (--app) : reprend la source publiée des fichiers déjà produits, sans les ajouts précédents, puis y range les traductions de TorahAxe.
function app() {
    let files = 0, added = 0;
    SEDARIM.forEach(s => s.tractates.forEach(([id]) => {
        const file = path.join(DIR, 'fr-' + id + '.json');
        const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
        const published = old && old.by !== 'torahaxe' ? old : null;
        if (published) (published.own || []).forEach(ref => { const [c, i] = ref.split('.').map(n => Number(n) - 1); published.chapters[c][i] = ''; });
        const data = compose(id, published && published.chapters, published && published.by);
        if (!data) return;
        fs.writeFileSync(file, JSON.stringify(data));
        files++;
        added += data.by === 'torahaxe' ? data.chapters.reduce((n, ch) => n + ch.filter(Boolean).length, 0) : (data.own || []).length;
    }));
    console.log('Terminé : ' + files + ' traités avec une traduction, dont ' + added + ' michnayot traduites par TorahAxe.');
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
            let chapters = null;
            if (raw) {
                chapters = [];
                for (let c = 0; c < m.chapters; c++) {
                    const ch = Array.isArray(raw[c]) ? raw[c] : [];
                    chapters.push(ch.map(MichnaCore.cleanFrench));
                }
                if (raw.length > m.chapters) console.warn(tr.id + ' : Sefaria a plus de chapitres (' + raw.length + ') que la Michna hébraïque (' + m.chapters + ') ; les derniers sont ignorés.');
            }
            const data = compose(tr.id, chapters, by);
            if (!data) {
                if (fs.existsSync(file)) fs.unlinkSync(file);
                lines[flat.indexOf(tr)] = tr.id.padEnd(15) + ' aucune traduction';
                continue;
            }
            const got = data.chapters.reduce((n, ch) => n + ch.filter(Boolean).length, 0);
            covered += got;
            books++;
            fs.writeFileSync(file, JSON.stringify(data));
            lines[flat.indexOf(tr)] = tr.id.padEnd(15) + data.by.padEnd(9) + String(got).padStart(3) + ' / ' + m.mishnayot;
        }
    }
    await Promise.all(Array.from({ length: 2 }, worker));
    console.log(lines.join('\n'));
    console.log('Terminé : ' + books + ' traités traduits, ' + covered + ' michnayot sur ' + total + '.');
}

module.exports = { ownOf, compose };

if (require.main === module) {
    if (process.argv.includes('--app')) app();
    else main().catch(e => { console.error(e); process.exit(1); });
}
