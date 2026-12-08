'use strict';
// Les conventions du dictionnaire hébreu, partagées par la liste de travail et l'importation.

// Catégorie (OSHB) → libellé affiché.
const POS = { Nm: 'nom m.', Nf: 'nom f.', Nb: 'nom m. ou f.', V: 'verbe', A: 'adjectif', D: 'adverbe', R: 'préposition', C: 'conjonction', P: 'pronom', T: 'particule', Ng: 'nom (peuple)', Np: 'nom propre (personne)', N: 'nom', S: 'nom' };

// Codes de « nature » que la personne qui traduit peut donner pour corriger la catégorie détectée automatiquement.
const KINDS = {
    m: 'nom m.', f: 'nom f.', mf: 'nom m. ou f.', pl: 'nom m. pl.', adj: 'adjectif', adv: 'adverbe', prep: 'préposition', interj: 'interjection', num: 'numéral', expr: 'expression',
    P: 'nom propre (personne)', L: 'nom propre (lieu)', G: 'nom (peuple)', PL: 'nom propre (personne ; pays)', D: 'nom propre (divinité)', T: 'nom propre (titre)', NP: 'nom propre',
    pron: 'pronom'   // « pronom démonstratif » quand la première traduction est « ceci », « celui-ci », « ceux-ci »…
};

function posLabel(autoPos, kind, firstGloss) {
    if (kind === 'pron') return /ceci|celui|ceux|ces\b/.test(firstGloss) ? 'pronom démonstratif' : 'pronom';
    if (kind) return KINDS[kind];
    return POS[autoPos];
}

const cons = function (w) { return w.replace(/[^א-ת]/g, ''); };
module.exports = { POS, KINDS, posLabel, cons };
