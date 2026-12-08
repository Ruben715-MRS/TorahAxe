// Génère data/chemirat/he/*.json (le texte hébreu nettoyé, une règle par fichier) et data/chemirat/plan.json (le découpage en jours) :
//   node scripts/chemirat/build.js [budget]
// Entrées : scripts/chemirat/source-he.json (Séfer 'Hafets 'Haïm, Sefaria/Wikisource, CC-BY-SA : voir son champ _credits)
//           data/chemirat/fr/<id>.json (les traductions de TorahAxe, écrites à la main : { intro, seifim: [texte…], jours: { "<n° du premier seif du jour>": { titre, retenir } } })
// Le découpage est celui de TorahAxe : on ne coupe jamais un seif, ni entre deux règles ; un jour s'arrête dès que le suivant ferait dépasser le budget de signes.
// Un jour est « traduit » quand sa règle a un fichier fr/ qui couvre tous ses seifim ; seuls ces jours-là donnent une carte sur l'accueil.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const out = path.join(root, 'data', 'chemirat');
const BUDGET = Number(process.argv[2]) || 1500;

const src = JSON.parse(fs.readFileSync(path.join(__dirname, 'source-he.json'), 'utf8'));

// Renvois aux notes de l'auteur « (א) », « (יב) », « (טו) » : sans les notes, ils ne renvoient à rien. « (שם) » et les références ne sont pas touchés.
const MARK = /\((?:[א-ט]|[י-נ][א-ט]?|טו|טז)\)\s?/g;
const clean = s => s.replace(MARK, '').replace(/\s{2,}/g, ' ').trim();

fs.mkdirSync(path.join(out, 'he'), { recursive: true });
fs.mkdirSync(path.join(out, 'fr'), { recursive: true });

const plan = { v: 1, length: 0, budget: BUDGET, cycles: [{ id: 1, depart: { mois: 'Tishri', jour: 1 } }, { id: 2, depart: { mois: 'Nisan', jour: 1 } }], klalim: {}, jours: [] };
let n = 0;
src.klalim.forEach(k => {
    const seifim = k.seifim.map(par => par.map(clean).filter(Boolean));
    fs.writeFileSync(path.join(out, 'he', k.id + '.json'), JSON.stringify({ id: k.id, partie: k.partie, klal: k.klal, intro: k.intro.map(clean), seifim: seifim }) + '\n');
    const frFile = path.join(out, 'fr', k.id + '.json');
    const fr = fs.existsSync(frFile) ? JSON.parse(fs.readFileSync(frFile, 'utf8')) : null;
    plan.klalim[k.id] = { partie: k.partie, klal: k.klal, seifim: seifim.length };
    let first = 1, acc = 0;
    const flush = last => {
        n++;
        const j = { n: n, klal: k.id, seifim: [first, last] };
        const meta = fr && fr.jours && fr.jours[String(first)];
        const covered = fr && Array.isArray(fr.seifim) && fr.seifim.slice(first - 1, last).filter(Boolean).length === last - first + 1;
        if (meta && covered) { j.titre = meta.titre; j.traduit = true; }
        plan.jours.push(j);
    };
    seifim.forEach((par, i) => {
        const len = par.join(' ').length;
        if (i + 1 > first && acc + len > BUDGET) { flush(i); first = i + 1; acc = 0; }
        acc += len;
    });
    flush(seifim.length);
});
plan.length = n;
fs.writeFileSync(path.join(out, 'plan.json'), JSON.stringify(plan, null, 1) + '\n');
console.log(n + ' jours (budget ' + BUDGET + '), ' + plan.jours.filter(j => j.traduit).length + ' traduits');
