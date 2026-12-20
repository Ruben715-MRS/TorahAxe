'use strict';
// Construit js/zoharDafData.js : pour chaque parasha du Zohar (data/sefarim/zohar), la page (daf) de l'édition classique où commence chaque demi-feuillet, ramenée au chapitre
// (section) de notre texte. Source : la structure « Daf » de l'index du Zohar de Sefaria (texte de l'édition Soulam, qui garde la pagination classique).
// Usage : curl -s https://www.sefaria.org/api/v2/raw/index/Zohar -o zohar-index.json && node scripts/build_zohar_daf.js zohar-index.json
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const book = JSON.parse(fs.readFileSync(path.join(root, 'data/sefarim/index.json'), 'utf8')).books.find(b => b.id === 'zohar');
// Les parties du livre dans l'ordre de Sefaria (Introduction, Béréchit… Idra Zouta) : le rang d'une clé du schéma est celui de la partie.
const partOfKey = {};
index.schema.nodes.forEach((n, i) => { partOfKey[n.key] = i; });
const addr = s => 2 * parseInt(s, 10) + (/b$/.test(s) ? 1 : 0);
const out = {};
const VOLUMES = ['Volume I', 'Volume II', 'Volume III'];
index.alt_structs.Daf.nodes.forEach(vol => {
    const v = VOLUMES.indexOf((vol.titles.find(t => t.lang === 'en') || {}).text) + 1;
    (vol.nodes || []).forEach(par => {
        (par.nodes || [par]).forEach(leaf => {
            // Le texte principal : la feuille sans titre propre, ou l'unique feuille de la parasha (les autres sont Ra'ya Mehemna, Tosefta, Sitrei Torah…, qui se mêlent aux mêmes pages).
            const alone = !par.nodes || par.nodes.length === 1;   // une seule feuille (Chofetim et Ki Tétsé : tout est Ra'ya Mehemna)
            if (!leaf.refs || (!alone && leaf.titles && leaf.titles.length) || !leaf.startingAddress) return;
            const m = /^Zohar, (.+?) (\d+):\d+/.exec(leaf.wholeRef);
            const part = m ? partOfKey[m[1]] : undefined;
            if (part === undefined || !v) return;
            const skip = leaf.skipped_addresses || [];
            const refs = leaf.refs.map(r => { const x = /(\d+):(\d+)/.exec(r); return [parseInt(x[1], 10), parseInt(x[2], 10)]; });
            const chapters = book.parts[part].chapters.length;
            if (refs.some(r => r[0] < 1 || r[0] > chapters)) throw new Error('chapitre hors partie : ' + leaf.wholeRef);
            out[part] = { v: v, s: addr(leaf.startingAddress), skip: skip, r: refs };
        });
    });
});
const text = '// Généré par scripts/build_zohar_daf.js : ne pas modifier à la main.\n' +
    '// Par rang de partie du Zohar : v = tome (1 à 3), s = adresse du premier demi-feuillet (2 × numéro du daf, +1 pour la face b), skip = adresses sautées, r = [chapitre, paragraphe] où commence chaque demi-feuillet.\n' +
    "(function (root, factory) {\n    if (typeof module === 'object' && module.exports) module.exports = factory(); else root.ZoharDafData = factory();\n}(typeof self !== 'undefined' ? self : this, function () {\n    return " + JSON.stringify(out) + ';\n}));\n';
fs.writeFileSync(path.join(root, 'js/zoharDafData.js'), text);
console.log(Object.keys(out).length + ' parties');
