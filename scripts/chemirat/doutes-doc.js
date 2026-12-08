// Génère docs/chemirat-doutes.md à partir de scripts/chemirat/doutes.json (doutes de traduction, du plus grave au plus léger).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const DJ = JSON.parse(fs.readFileSync(path.join(__dirname, 'doutes.json'), 'utf8'));
const D = DJ.doutes;
const plan = JSON.parse(fs.readFileSync(path.join(root, 'data/chemirat/plan.json'), 'utf8'));
const dayOf = (klal, seif) => {
  const n = parseInt(seif, 10);
  const j = plan.jours.find(x => x.klal === klal && n >= x.seifim[0] && n <= x.seifim[1]);
  return j ? j.n : null;
};
const label = k => (k.startsWith('lh') ? 'Partie 1' : 'Partie 2') + ', règle ' + k.replace(/\D/g, '');
const order = k => (k.startsWith('lh') ? 0 : 100) + parseInt(k.replace(/\D/g, ''), 10);
const titres = { 1: 'Gravité 1 — à faire relire en priorité', 2: 'Gravité 2 — points à vérifier', 3: 'Gravité 3 — choix de rédaction' };
const intro = {
  1: 'Permissions, interdits et conditions pratiques rendus littéralement, passages très délicats, ou sens douteux qui change le sens de la loi.',
  2: 'Pronoms ambigus, expressions obscures, renvois devinés : le sens général est sûr, le détail est à confirmer.',
  3: 'Choix de vocabulaire, idiomes, citations et renvois repris tels quels : sans conséquence sur la loi.'
};
let out = '# Séfer \'Hafets \'Haïm — doutes de traduction\n\n';
out += 'Document généré à partir de `scripts/chemirat/doutes.json`. Les traductions sont de TorahAxe (de l\'hébreu), sans emprunt à une traduction publiée, et **n\'ont pas été relues par un rav**. Une revue externe a été appliquée : chaque doute porte son verdict (« Corrigé », « Gardé », « À vérifier dans l\'imprimé », « Source ajoutée (à contrôler) », « Pour le rav »). Les références ajoutées d\'après la revue sont à contrôler dans les textes avant publication.\n\n';
const cnt = g => D.filter(x => x.gravite === g).length;
out += `Total : **${D.length}** doutes — gravité 1 : ${cnt(1)} ; gravité 2 : ${cnt(2)} ; gravité 3 : ${cnt(3)}.\n\n`;
for (const g of [1, 2, 3]) {
  out += `## ${titres[g]} (${cnt(g)})\n\n_${intro[g]}_\n\n`;
  const items = D.filter(x => x.gravite === g).sort((a, b) => order(a.klal) - order(b.klal) || parseInt(a.seif, 10) - parseInt(b.seif, 10));
  let cur = '';
  for (const x of items) {
    if (x.klal !== cur) { cur = x.klal; out += (cur && out.endsWith('\n\n') ? '' : '\n') + `### ${label(x.klal)}\n\n`; }
    const j = dayOf(x.klal, x.seif);
    out += `- **${x.sujet}** (seif ${x.seif}${j ? ', jour ' + j : ''}) : ${x.doute}${x.revue ? ' — **Revue :** ' + x.revue : ''}\n`;
  }
  out += '\n';
}
if (DJ.rav && DJ.rav.length) {
  out += '## Ce qui reste pour le rav\n\nUne fois les corrections de la revue appliquées, ces points demandent encore un jugement halakhique que la traduction ne peut pas trancher.\n\n';
  for (const q of DJ.rav) out += `- [ ] ${q}\n`;
  out += '\n';
}
fs.writeFileSync(path.join(root, 'docs/chemirat-doutes.md'), out);
console.log(D.length + ' doutes écrits');
