// Produit data/michna/mots-<traité>.json : le sens de chaque mot de la Michna à sa place dans la phrase (lu par le dictionnaire au toucher, MichnaLexicon.placed).
// Source : scripts/sources/michna-mots/<traité>.txt, écrite à partir du contexte et de la traduction de la michna. À RELIRE PAR UN RAV : rien de tel ne s'affiche.
// Format : une ligne « # chapitre.michna », puis une ligne par segment (le texte coupé à chaque ponctuation), un sens par mot, séparés par « | » ;
// un sens « ^ » réunit le mot au précédent en une expression.
// La forme de base et la nature ne sont reprises du dictionnaire que s'il donne le même sens ; sinon la fiche montre le mot lui-même (jamais une fiche à contresens).
// Usage : node scripts/build_michna_mots.js <traité>              écrit le fichier
//         node scripts/build_michna_mots.js <traité> --dump <ch>  affiche les segments d'un chapitre, avec sa traduction
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../js/michnaLexiconCore.js');

const DIR = path.resolve(__dirname, '..', 'data', 'michna');
const SRC = path.resolve(__dirname, 'sources', 'michna-mots');

function segments(text) {
    const tokens = M.wordTokens(text), out = [];
    tokens.forEach((t, i) => {
        if (!i || /[.,:;?!]/.test(text.slice(tokens[i - 1].end, t.start))) out.push([]);
        out[out.length - 1].push(t);
    });
    return out;
}

const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stems = s => (fold(s).match(/[a-z]{4,}/g) || []).filter(w => !['avec', 'dans', 'pour', 'leur', 'elle', 'cette', 'sont'].includes(w)).map(w => w.slice(0, 5));
function baseOf(word, gloss) {
    const want = stems(gloss);
    // Un nom (« le Chema ») ne renvoie pas à un verbe, ni un verbe conjugué (« il a dispensé ») à un adjectif.
    const noun = /^«? ?(le|la|les|un|une|des) |^«? ?l’/.test(gloss), verb = /^(il|elle|on) /.test(gloss);
    const hit = (M.lookup(word) || { direct: [] }).direct.find(e => !(noun && /^verbe/.test(e.pos || '')) && !(verb && /^adjectif/.test(e.pos || '')) && stems(e.fr.join(' ')).some(s => want.includes(s)));
    return hit ? [hit.he || '', hit.pos || ''] : ['', ''];
}

// Ponctuation française : apostrophe courbe, espaces insécables avant : ; ? ! et contre les guillemets.
const typography = s => s.replace(/'/g, '’').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

function read(id) {
    const out = new Map();
    let ref = null;
    fs.readFileSync(path.join(SRC, id + '.txt'), 'utf8').split('\n').forEach(line => {
        if (!line.trim()) return;
        if (line.startsWith('# ')) {
            ref = line.slice(2).trim();
            if (out.has(ref)) throw new Error(id + ' : michna ' + ref + ' en double');
            out.set(ref, []);
        } else out.get(ref).push(line.split('|').map(x => x.trim()));
    });
    return out;
}

// Une expression réunie à un endroit doit l'être partout (le test le vérifie aussi) : liste toutes les michnayot à corriger d'un coup.
function splitPhrases(chapters) {
    const bare = key => key.replace(/^ו/, ''), phrases = new Set(), found = [];
    const all = Object.entries(chapters).flatMap(([c, ms]) => ms.map((rows, i) => [(Number(c) + 1) + '.' + (i + 1), rows]));
    all.forEach(([, rows]) => rows.forEach(r => { if (r[0].includes(' ')) phrases.add(bare(r[0])); }));
    all.forEach(([ref, rows]) => {
        const words = [], starts = new Map();
        rows.forEach(r => { const keys = r[0].split(' '); starts.set(words.length, keys.length); words.push(...keys); });
        phrases.forEach(p => {
            const len = p.split(' ').length;
            for (let at = 0; at + len <= words.length; at++) {
                if (bare(words.slice(at, at + len).join(' ')) === p && ![...starts].some(([from, n]) => from <= at && from + n >= at + len)) found.push(ref + ' : « ' + p + ' » découpé autrement ailleurs');
            }
        });
    });
    return found;
}

function build(id) {
    const he = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8')).chapters;
    const src = read(id), chapters = {}, errors = [];
    src.forEach((lines, ref) => {
        const [c, i] = ref.split('.').map(n => Number(n) - 1);
        const segs = segments(he[c][i]);
        if (segs.length !== lines.length) { errors.push(ref + ' : ' + lines.length + ' lignes pour ' + segs.length + ' segments'); return; }
        const rows = [];
        segs.forEach((seg, s) => {
            if (seg.length !== lines[s].length) { errors.push(ref + ' segment ' + (s + 1) + ' : ' + lines[s].length + ' sens pour ' + seg.length + ' mots (' + seg.map(t => t.text).join(' ') + ')'); return; }
            seg.forEach((t, w) => {
                const gloss = lines[s][w];
                if (gloss === '^' && w) { const last = rows[rows.length - 1]; last[0] += ' ' + t.key; last[2] = last[3] = ''; return; }
                if (!gloss || gloss === '^') errors.push(ref + ' segment ' + (s + 1) + ' : sens vide');
                rows.push([t.key, typography(gloss)].concat(baseOf(t.text, gloss)));
            });
        });
        (chapters[c] = chapters[c] || [])[i] = rows;
    });
    errors.push(...splitPhrases(chapters));
    Object.keys(chapters).forEach(c => { if (chapters[c].length !== he[c].length || chapters[c].includes(undefined)) errors.push('chapitre ' + (Number(c) + 1) + ' incomplet'); });
    if (errors.length) throw new Error(errors.join('\n'));
    const body = Object.keys(chapters).map(c => JSON.stringify(c) + ':[\n' + chapters[c].map(rows => '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]').join(',\n') + '\n]').join(',\n');
    fs.writeFileSync(path.join(DIR, 'mots-' + id + '.json'), '{"v":1,"id":' + JSON.stringify(id) + ',"chapters":{\n' + body + '\n}}\n');
    console.log(id + ' : ' + src.size + ' michnayot');
}

function dump(id, chapter) {
    const he = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8')).chapters[chapter - 1];
    const fr = JSON.parse(fs.readFileSync(path.join(DIR, 'fr-' + id + '.json'), 'utf8')).chapters[chapter - 1];
    he.forEach((text, i) => {
        console.log('# ' + chapter + '.' + (i + 1) + '\nFR: ' + fr[i]);
        segments(text).forEach(seg => console.log(seg.length + '> ' + seg.map(t => t.text).join(' ')));
    });
}

module.exports = { segments, build };
if (require.main === module) {
    const [id, flag, ch] = process.argv.slice(2);
    if (flag === '--dump') dump(id, Number(ch));
    else build(id);
}
