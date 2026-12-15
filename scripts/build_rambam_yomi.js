// Génère js/rambamYomiTable.js : le Rambam du jour (Michné Torah, un chapitre par jour, 1 017 jours), jour après jour.
// Programme à 1 chapitre : le « Daily Rambam » de @hebcal/learning (installer avant : npm install --no-save @hebcal/learning@5), croisé avec data/sefarim/ (le livre « rambam ») :
// les 88 parties doivent se suivre dans le même ordre, et chaque chapitre cité doit exister dans nos données. Le script REFUSE d'écrire sinon, sauf un écart connu,
// signalé à l'écran et plafonné (le programme compte un chapitre de moins pour « L'ordre des prières » : 4 contre 5). « Le 'hamets et la matsa » a 9 chapitres chez nous aussi depuis
// l'ajout de la Haggada (MT_EXTRA_CHAPTERS, scripts/build_sefarim.js). Programme à 3 chapitres : data/sefarim/rambam/daily3.json (scripts/build_rambam_daily.js : le programme de 3 chapitres de Hebcal, vérifié sur Sefaria),
// qui n'est PAS fait de trois jours du programme à 1 chapitre (ils divergent dès le 36ᵉ jour : « L'ordre des prières » y a 5 chapitres, comme chez nous). Les deux programmes
// commencent le même jour (3 février 2026) : le script vérifie que le cycle de 1 017 jours recommence bien.
// Une entrée : [partie (rang dans PARTS), de, à] : des numéros de chapitre (plafonnés à ceux de nos données), ou de paragraphe pour les listes d'une partie sans chapitres
// (la transmission de la Loi orale, les commandements positifs et négatifs) ; « 1:1-4:8 » (le contenu de l'ouvrage) devient les chapitres 1 à 4.
const fs = require('fs'), path = require('path');
const learning = require('@hebcal/learning');
const { HDate } = require('@hebcal/hdate');
const root = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'data/sefarim/index.json'), 'utf8'));
const parts = index.books.find(b => b.id === 'rambam').parts;

const START = new Date(2026, 1, 3, 12);   // le 3 février 2026 : le 46e cycle de 3 chapitres, le 16e cycle de 1 chapitre
const at = k => learning.dailyRambam1(new HDate(new Date(START.getTime() + k * 86400000)));
const KNOWN = { 'The Order of Prayer': 4 };   // nombre de chapitres du programme, quand il diffère de nos données
const names = [], notes = [];
const days = [];
for (let k = 0; k < 1017; k++) {
    const r = at(k);
    let pi = names.indexOf(r.name);
    if (pi < 0) { names.push(r.name); pi = names.length - 1; }
    if (pi >= parts.length) throw new Error('partie inconnue : ' + r.name);
    const n = parts[pi].chapters.length;
    let from, to;
    const cross = typeof r.perek === 'string' && /^(\d+):(\d+)-(\d+):(\d+)$/.exec(r.perek);
    if (cross) { from = +cross[1]; to = +cross[3]; }
    else if (typeof r.perek === 'string') {
        [from, to] = r.perek.split('-').map(Number);
        if (n !== 1 || to < from || to > Math.max(parts[pi].chapters[0], 365)) throw new Error('liste incohérente : ' + r.name + ' ' + r.perek);
        // Les commandements négatifs : la liste du programme s'arrête à la 365e ; nos données ont cinq paragraphes de conclusion de plus, lus le même jour.
        if (to < parts[pi].chapters[0] && at(k + 1).name !== r.name) to = parts[pi].chapters[0];
    } else {
        from = to = r.perek;
    }
    if (!(from >= 1 && to >= from)) throw new Error('numéro invalide : ' + r.name + ' ' + r.perek);
    if (!(typeof r.perek === 'string' && n === 1) && to > n) {
        if (KNOWN[r.name] === undefined || to > KNOWN[r.name] || to !== n + 1) throw new Error('chapitre inconnu de nos données : ' + parts[pi].fr + ' ' + r.perek + ' (' + n + ' chapitres)');
        notes.push('jour ' + (k + 1) + ' : ' + parts[pi].fr + ', chapitre ' + to + ' → chapitre ' + n);
        from = Math.min(from, n); to = n;
    }
    days.push([pi, from, to]);
}
// Un chapitre de nos données que le programme ne nomme pas, à la fin d'une partie, est lu le dernier jour de cette partie (« L'ordre des prières » : un 5e chapitre de 7 paragraphes chez nous) ;
// partout ailleurs, chaque chapitre doit être lu un jour, sinon le script refuse d'écrire.
parts.forEach((p, i) => {
    if (p.chapters.length === 1) return;
    let last = -1;
    days.forEach((d, k) => { if (d[0] === i) last = k; });
    if (days[last][2] < p.chapters.length) {
        if (p.chapters.length - days[last][2] > 1) throw new Error('chapitres jamais lus : ' + p.fr);
        notes.push('jour ' + (last + 1) + ' : ' + p.fr + ', chapitres ' + days[last][1] + ' à ' + p.chapters.length + ' (le dernier n\'est pas dans le programme)');
        days[last][2] = p.chapters.length;
    }
    const read = new Set();
    days.filter(d => d[0] === i).forEach(d => { for (let c = d[1]; c <= d[2]; c++) read.add(c); });
    for (let c = 1; c <= p.chapters.length; c++) if (!read.has(c)) throw new Error('chapitre jamais lu : ' + p.fr + ' ' + c);
});
if (names.length !== parts.length) throw new Error('nombre de parties différent : ' + names.length + ' / ' + parts.length);
const next = at(1017);
if (next.name !== names[0] || next.perek !== '1-21') throw new Error('le cycle ne recommence pas au bout de 1 017 jours');

// Le programme à 3 chapitres : daily3.json, jour 1 … 339 ; [partie] = la partie entière ; sinon [partie, de, à]. Les numéros sont ramenés à nos chapitres (le 9ᵉ de « Hamets et matsa » : la Haggada, absente de nos données).
const daily3 = JSON.parse(fs.readFileSync(path.join(root, 'data/sefarim/rambam/daily3.json'), 'utf8'));
if (daily3.start !== '2026-02-03' || daily3.days.length !== 339) throw new Error('daily3.json : début ou nombre de jours inattendu');
const days3 = daily3.days.map((segs, i) => segs.map(sg => {
    const pi = sg[0], p = parts[pi];
    if (!p) throw new Error('daily3 jour ' + (i + 1) + ' : partie inconnue ' + pi);
    const whole = p.chapters.length === 1 ? p.chapters[0] : p.chapters.length;
    if (sg.length === 1) return [pi, 1, whole];
    let to = sg[2];
    if (p.chapters.length > 1 && to > p.chapters.length) { notes.push('3 chapitres, jour ' + (i + 1) + ' : ' + p.fr + ', chapitre ' + to + ' → chapitre ' + p.chapters.length); to = p.chapters.length; }
    if (!(sg[1] >= 1 && sg[1] <= to) || (p.chapters.length === 1 && to > whole)) throw new Error('daily3 jour ' + (i + 1) + ' : ' + p.fr + ' ' + sg.join('-'));
    return [pi, Math.min(sg[1], p.chapters.length > 1 ? p.chapters.length : sg[1]), to];
}));
// Chaque chapitre de nos données est lu un jour ou l'autre par le programme à 3 chapitres aussi.
parts.forEach((p, i) => {
    if (p.chapters.length === 1) return;
    const read = new Set();
    days3.forEach(segs => segs.filter(sg => sg[0] === i).forEach(sg => { for (let c = sg[1]; c <= sg[2]; c++) read.add(c); }));
    for (let c = 1; c <= p.chapters.length; c++) if (!read.has(c)) throw new Error('3 chapitres : chapitre jamais lu : ' + p.fr + ' ' + c);
});
const out = '// GÉNÉRÉ par scripts/build_rambam_yomi.js à partir de @hebcal/learning, croisé avec data/sefarim/ (rambam). Ne pas éditer à la main.\n' +
    '// Le Rambam du jour. DAYS[k], pour le jour k (de 0 à 1 016) du cycle de 1 chapitre = [partie (rang dans PARTS), de, à] ; DAYS3[k], pour le jour k (de 0 à 338) du cycle de 3 chapitres = une liste de [partie, de, à] ; « de » et « à » : des numéros de chapitre, ou de paragraphe pour la transmission\n' +
    '// de la Loi orale et les listes des commandements (parties d\'un seul chapitre). PARTS : [identifiant, nom français, nom hébreu, taille : le nombre de paragraphes d\'une liste, ou de chapitres].\n' +
    '(function (root, factory) {\n    if (typeof module === \'object\' && module.exports) module.exports = factory();\n    else root.RambamYomiTable = factory();\n}(typeof self !== \'undefined\' ? self : this, function () {\n    \'use strict\';\n' +
    '    return {\n        PARTS: ' + JSON.stringify(parts.map(p => [p.id, p.fr, p.he, p.chapters.length === 1 ? p.chapters[0] : p.chapters.length])) + ',\n        DAYS: ' + JSON.stringify(days) + ',\n        DAYS3: ' + JSON.stringify(days3) + '\n    };\n}));\n';
fs.writeFileSync(path.join(root, 'js/rambamYomiTable.js'), out);
notes.forEach(a => console.log('  ! ' + a));
console.log('js/rambamYomiTable.js : ' + days.length + ' jours, ' + parts.length + ' parties');
