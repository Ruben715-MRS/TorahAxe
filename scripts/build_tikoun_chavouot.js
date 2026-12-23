// Le Tikoun leil Chavouot (l'étude de la nuit de Chavouot) dans le Siddour, composé à partir des textes de l'application :
//  - Torah : pour chaque paracha, ses trois premiers et ses trois derniers versets ; en entier, la Création (Genèse 1:1-2:3),
//    le don de la Torah (Exode 19-20) et les Dix Commandements avec le Chema (Deutéronome 5:1-6:9) ;
//  - Prophètes et Écrits : les trois premiers et les trois derniers versets de chaque livre (chacun des Douze à part) ;
//  - Michna : la première et la dernière michna de chaque traité.
// C'est le principe du « Kriat Moèd » (le Chla) ; les éditions imprimées ajoutent d'autres passages (Sefer Yetsira, Zohar, les 613 commandements).
// À RELIRE : les passages lus en entier varient selon les éditions ; à comparer avec un Tikoun imprimé (note pour le développeur).
// Sources : data/tanakh/*.json (Tanach with Ta'amei Hamikra) et data/michna/*.json (Torat Emet 357), via Sefaria (Tanakh : domaine public ; Michna : CC-BY-NC).
// Écrit data/siddur/tikoun-*.json et le groupe `tikoun-chavouot` de data/siddur/index.json ; relancer ensuite scripts/merge_siddur_fallback.js.
// Usage : node scripts/build_tikoun_chavouot.js
const fs = require('fs');
const path = require('path');
const DATA = path.resolve(__dirname, '..', 'data');
const SIDDUR = path.join(DATA, 'siddur');
const read = (p) => JSON.parse(fs.readFileSync(path.join(DATA, p), 'utf8'));

const TORAH = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'];
const TORAH_FR = ['Béréchit (Genèse)', 'Chemot (Exode)', 'Vayikra (Lévitique)', 'Bamidbar (Nombres)', 'Devarim (Deutéronome)'];
// Les passages lus en entier : [livre, chapitre, verset] du début et de la fin (inclus).
const FULL = [
    ['genesis', [1, 1], [2, 3]],
    ['exode', [19, 1], [20, 99]],
    ['deuteronome', [5, 1], [6, 9]],
];
const GAP = '<small>…</small>';

// Un livre en une liste de versets [{ c, v, text }].
function versesOf(book, fromCh, toCh) {
    const chapters = read('tanakh/' + book + '.json').chapters;
    const out = [];
    chapters.slice(fromCh || 0, toCh === undefined ? chapters.length : toCh).forEach((ch, i) => ch.forEach((text, j) => out.push({ c: (fromCh || 0) + i + 1, v: j + 1, text: text })));
    return out;
}
const cmp = (a, b) => a.c - b.c || a.v - b.v;

// Les versets choisis (indices), dans l'ordre, avec « … » entre deux passages qui ne se suivent pas.
function pick(verses, keep) {
    const idx = [...new Set(keep)].filter(i => i >= 0 && i < verses.length).sort((a, b) => a - b);
    const segs = [];
    idx.forEach((i, k) => {
        if (k && i !== idx[k - 1] + 1) segs.push(GAP);
        segs.push(verses[i].text);
    });
    return segs;
}
const ends = (n) => [0, 1, 2, n - 3, n - 2, n - 1];

const sections = [];
function section(id, he, fr, segments) {
    const doc = { v: 1, id: id, he: he, fr: fr, ref: "Tikoun leil Chavouot, composé d'après le Tanakh (domaine public) et la Michna de Sefaria (Torat Emet, CC-BY-NC)", segments: segments };
    fs.writeFileSync(path.join(SIDDUR, id + '.json'), JSON.stringify(doc));
    sections.push({ id: id, he: he, fr: fr, segments: segments.length });
}

// --- Torah : paracha par paracha ---
const par = read('torah/parashot.json').parashot;
TORAH.forEach((book, b) => {
    const verses = versesOf(book);
    const list = par.filter(p => p.book === b + 1);
    const segs = [];
    list.forEach((p, k) => {
        const start = verses.findIndex(x => x.c === p.c && x.v === p.v);
        const next = list[k + 1];
        const end = next ? verses.findIndex(x => x.c === next.c && x.v === next.v) - 1 : verses.length - 1;
        const keep = [start, start + 1, start + 2, end - 2, end - 1, end];
        FULL.filter(f => f[0] === book).forEach(f => {
            verses.forEach((x, i) => { if (i >= start && i <= end && cmp(x, { c: f[1][0], v: f[1][1] }) >= 0 && cmp(x, { c: f[2][0], v: f[2][1] }) <= 0) keep.push(i); });
        });
        segs.push('<b>פרשת ' + p.he + '</b>');
        pick(verses.slice(start, end + 1), keep.map(i => i - start)).forEach(s => segs.push(s));
    });
    section('tikoun-torah-' + book, 'תיקון ליל שבועות › תורה › ' + read('tanakh/' + book + '.json').he, 'Tikoun : ' + TORAH_FR[b], segs);
});

// --- Prophètes et Écrits : le début et la fin de chaque livre ---
const index = read('tanakh/index.json').books;
function booksOf(group) {
    const out = [];
    index.filter(x => x.group === group).forEach(x => {
        const data = read('tanakh/' + x.id + '.json');
        if (x.id === 'douze') {
            data.parts.forEach((p, k) => {
                const next = data.parts[k + 1];
                out.push({ he: p.he, verses: versesOf('douze', p.first, next ? next.first : undefined) });
            });
        } else out.push({ he: data.he, verses: versesOf(x.id) });
    });
    return out;
}
[['nevi', 'neviim', 'נביאים', 'Les Prophètes'], ['ketouvim', 'ketouvim', 'כתובים', 'Les Écrits']].forEach(([group, id, he, fr]) => {
    const segs = [];
    booksOf(group).forEach(bk => {
        segs.push('<b>' + bk.he + '</b>');
        pick(bk.verses, ends(bk.verses.length)).forEach(s => segs.push(s));
    });
    section('tikoun-' + id, 'תיקון ליל שבועות › ' + he, 'Tikoun : ' + fr, segs);
});

// --- Michna : la première et la dernière michna de chaque traité, ordre par ordre ---
read('michna/index.json').sedarim.forEach(seder => {
    const segs = [];
    seder.tractates.forEach(tr => {
        const ch = read('michna/' + tr.id + '.json').chapters;
        const last = ch[ch.length - 1];
        segs.push('<b>מסכת ' + tr.he + '</b>');
        segs.push(ch[0][0]);
        if (ch.length > 1 || ch[0].length > 1) { segs.push(GAP); segs.push(last[last.length - 1]); }
    });
    section('tikoun-michna-' + seder.id, 'תיקון ליל שבועות › משנה › ' + seder.he, 'Tikoun : Michna, ordre ' + seder.fr, segs);
});

const idxPath = path.join(SIDDUR, 'index.json');
const sid = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
sid.groups = sid.groups.filter(g => g.id !== 'tikoun-chavouot');
sid.groups.push({ id: 'tikoun-chavouot', fr: 'Tikoun leil Chavouot', sections: sections });
fs.writeFileSync(idxPath, JSON.stringify(sid));
console.log('tikoun-chavouot :', sections.map(s => s.id.replace('tikoun-', '') + ' ' + s.segments).join(', '));
