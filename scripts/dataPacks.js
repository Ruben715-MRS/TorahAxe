// Découpage de data/ pour l'application native : un NOYAU embarqué dans le binaire, et des PACKS téléchargés à la demande (puis gardés sur l'appareil).
// Le site web (Vercel) n'est pas concerné : il sert tout data/ et le service worker range les textes à la première lecture.
// Les règles ci-dessous disent quels fichiers de data/ sortent du binaire ; `node scripts/build.js --native --slim` (npm run build:native:slim, jamais le build par défaut) les retire de www/ et écrit www/data/packs.json
// (la liste des fichiers de chaque pack et leur taille) que lit js/app/data-packs.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const LanguageCore = require('../js/languageCore');

const PACK_FORMAT = 1;
// Où l'application native va chercher un pack. Le dossier data/ y est publié tel quel (npm run packs:stage ; docs/packs-r2.md).
// TORAHAXE_PACKS_URL, au moment du build natif, remplace l'adresse par défaut (le site Vercel, qui sert aussi data/ : voir vercel.json pour l'en-tête CORS).
const PACK_BASE_URL = (process.env.TORAHAXE_PACKS_URL || 'https://torahaxe.vercel.app/').replace(/\/?$/, '/');

// Commentaires du Tanakh hors Rachi et Onkelos (qui restent dans le noyau avec le texte de base).
const TANAKH_COMMENTATORS = ['abarbanel', 'baalhaturim', 'daatzekenim', 'ibnezra', 'kliyakar', 'malbim', 'netziv', 'orhachaim', 'radak', 'ramban', 'rashbam', 'sforno'];

// Fichiers qui restent TOUJOURS dans le binaire, même dans un dossier de pack : index, résumés et compteurs (petits, lus dès l'ouverture d'un écran), et les titres de sugya
// (0,7 Mo compressé : l'accueil et la recherche globale les lisent, sans avoir téléchargé le Talmud).
const CORE_NAME = /^(index|resume|michna-ref|sugyot)\.json$|^counts-/;

const PACKS = [
    { id: 'talmud', label: 'Talmud', test: rel => /^talmud\/[^/]+\.json$/.test(rel) },
    { id: 'michna', label: 'Michna et commentaires', test: rel => /^michna\/[^/]+\.json$/.test(rel) },
    // Les livres de la Bibliothèque et le Choul'han Aroukh. Le Tanya reste dans le noyau (la carte « Tanya du jour » doit marcher sans réseau), de même que les
    // calendriers du jour (daily.json, daily3.json : lus par les widgets) ; les index restent aussi (CORE_NAME).
    {
        id: 'bibliotheque', label: 'Bibliothèque',
        test: rel => /^sefarim\/(?!tanya\/)[a-z-]+\/(fr-|notes-)?p\d+\.json$/.test(rel) || /^choulhan\/[a-z-]+-\d+\.json$/.test(rel)
    },
    {
        id: 'commentaires', label: 'Commentaires du Tanakh',
        test: rel => {
            const m = /^tanakh\/([a-z]+)-[^/]+\.json$/.exec(rel);
            return !!m && TANAKH_COMMENTATORS.indexOf(m[1]) !== -1;
        }
    }
];

// Les textes traduits d'une langue sont dans data/<langue>/, avec la même arborescence que data/ (js/languageCore.js, docs/langues.md). Chaque langue a ses propres
// packs, « en-talmud », « en-tanakh »… : l'application ne propose et ne télécharge que ceux de la langue choisie. Aucun n'est embarqué dans le binaire allégé.
const LANG_PACKS = [];
LanguageCore.LANGUAGES.filter(l => l.id !== LanguageCore.BASE).forEach(l => {
    [['tanakh', 'Tanakh'], ['michna', 'Michna'], ['talmud', 'Talmud'], ['siddur', 'Siddour'], ['autres', 'Autres textes']].forEach(([dir, name]) => LANG_PACKS.push({
        id: l.id + '-' + dir, lang: l.id, label: name + ' (' + l.name + ')',
        test: rel => rel.startsWith(l.id + '/') && rel.endsWith('.json') && (dir === 'autres' || rel.startsWith(l.id + '/' + dir + '/'))
    }));
});
const ALL_PACKS = PACKS.concat(LANG_PACKS);

// Identifiant du pack d'un fichier de data/ (chemin relatif à data/, avec « / »), ou null s'il reste dans le noyau.
function packOf(rel) {
    const lang = LANG_PACKS.find(p => p.test(rel));
    if (lang) return lang.id;
    if (CORE_NAME.test(rel.slice(rel.lastIndexOf('/') + 1))) return null;
    for (let i = 0; i < PACKS.length; i++) if (PACKS[i].test(rel)) return PACKS[i].id;
    return null;
}

function walk(dir, base, out) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const abs = path.join(dir, e.name);
        const rel = base ? base + '/' + e.name : e.name;
        if (e.isDirectory()) walk(abs, rel, out);
        else out.push({ rel, abs });
    });
}

// Les packs de `dataDir` : { format, packs: { id: { label, bytes, files: { rel: octets } } } }.
function buildManifest(dataDir) {
    const files = [];
    walk(dataDir, '', files);
    const packs = {};
    ALL_PACKS.forEach(p => { packs[p.id] = Object.assign({ label: p.label, bytes: 0, files: {}, hashes: {} }, p.lang ? { lang: p.lang } : {}); });
    files.sort((a, b) => (a.rel < b.rel ? -1 : 1)).forEach(f => {
        const id = packOf(f.rel);
        if (!id) return;
        const size = fs.statSync(f.abs).size;
        packs[id].files[f.rel] = size;
        packs[id].hashes[f.rel] = crypto.createHash('sha1').update(fs.readFileSync(f.abs)).digest('hex').slice(0, 10);   // change dès que le texte change : l'app sait alors qu'elle doit le retélécharger
        packs[id].bytes += size;
    });
    LANG_PACKS.forEach(p => { if (!Object.keys(packs[p.id].files).length) delete packs[p.id]; });   // langue sans textes pour l'instant : pas de pack vide
    return { format: PACK_FORMAT, base: PACK_BASE_URL, packs };
}

// Copie les seuls fichiers des packs dans `outDir`/data/… (même arborescence que sur le site), prêts à envoyer sur le stockage. Renvoie le manifeste.
function stagePacks(dataDir, outDir) {
    const manifest = buildManifest(dataDir);
    fs.rmSync(outDir, { recursive: true, force: true });
    Object.keys(manifest.packs).forEach(id => Object.keys(manifest.packs[id].files).forEach(rel => {
        const dest = path.join(outDir, 'data', rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(path.join(dataDir, rel), dest);
    }));
    return manifest;
}

module.exports = { PACK_FORMAT, PACKS_STAGE_DIR: 'packs-dist', stagePacks, PACK_BASE_URL, PACKS, LANG_PACKS, packOf, buildManifest };
