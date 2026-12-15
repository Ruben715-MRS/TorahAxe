// Construit data/sefarim/rambam/daily3.json : le Rambam du jour, 3 chapitres par jour (cycle de 339 jours de Chabad), jour par jour.
//
// Le cycle est le même à chaque tour : le jour 1 est « Transmission de la Loi orale », le jour 339 est « Rois et guerres 10-12 ». Le tableau est celui de Hebcal
// (cycle dailyRambam3), qui continue d'un livre au suivant le même jour (ex. « Fondements de la Torah 10, Traits de caractère 1-2 »). Sefaria (API des calendriers)
// n'affiche que le premier livre de ces jours : 52 jours sur 339. Les deux sources sont identiques sur tous les autres jours (vérifié sur les 339 jours, ainsi que sur
// 16 jours du cycle précédent et du suivant : le tableau se répète à l'identique).
//
// Utilisation (le fichier de Hebcal d'abord, puis le script) :
//   curl -s "https://www.hebcal.com/hebcal?v=1&cfg=json&start=2026-02-03&end=2027-01-07&dr3=on" -o /tmp/hebcal_r3.json
//   node scripts/build_rambam_daily.js /tmp/hebcal_r3.json
// Le début (2026-02-03) est le jour 1 du 46ᵉ cycle, comme l'ancre de js/cyclesCore.js. Les chapitres sont rangés avec les parties de data/sefarim/index.json (livre « rambam »).
//
// Forme : { v: 1, start, days: [ jour 1 … jour 339 → [ [partie, du chapitre, au chapitre] … ] ] } ; la partie est un rang dans `parts` du livre « rambam » ; les chapitres
// commencent à 1. Les quatre premiers jours (la transmission, les mitsvot positives et négatives, le contenu de l'ouvrage) valent la partie entière : [partie].

const fs = require('fs');
const path = require('path');

const input = process.argv[2];
if (!input) { console.error('Usage : node scripts/build_rambam_daily.js <hebcal.json>'); process.exit(1); }
const root = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'data/sefarim/index.json'), 'utf8'));
const book = index.books.find(b => b.id === 'rambam');
const parts = book.parts;
// Les chapitres du calendrier qui dépassent notre texte : « Hamets et matsa » en compte 9 dans le calendrier (Sefaria et Hebcal), dont le 9ᵉ est le texte de la Haggada
// selon l'usage d'Israël (une annexe de Wikisource) ; notre édition (Torat Emet) s'arrête au chapitre 8. Le calendrier est gardé tel quel : l'ouverture du texte (js/app/widgets.js)
// s'arrête au dernier chapitre que nous avons.
const CALENDAR_CHAPTERS = { 20: 9 };
const chaptersOf = k => CALENDAR_CHAPTERS[k] || parts[k].chapters.length;
const byName = {};
parts.forEach((p, k) => { byName[p.he] = k; });

// Les chapitres de Hebcal : « 10-12 », « 10 », ou en lettres (« י »).
function gematria(s) {
    const v = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50, ס: 60, ע: 70, פ: 80, צ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };
    let n = 0;
    for (const c of s) { if (!(c in v)) return NaN; n += v[c]; }
    return n;
}
function num(s) { return /^[0-9]+$/.test(s) ? Number(s) : gematria(s); }

const items = JSON.parse(fs.readFileSync(input, 'utf8')).items.filter(i => i.category === 'dailyRambam3');
if (items.length !== 339) throw new Error('339 jours attendus, ' + items.length + ' reçus');
items.sort((a, b) => a.date.localeCompare(b.date));

const days = items.map((item, i) => {
    const out = [];
    item.hebrew.split(', ').forEach(seg => {
        const m = seg.match(/^(.*?) פרק (.*)$/);
        const name = m ? m[1] : seg;
        const k = byName[name] !== undefined ? byName[name] : byName['הלכות ' + name];
        if (k === undefined) throw new Error('jour ' + (i + 1) + ' : livre inconnu « ' + name + ' »');
        if (i < 4) { out.push([k]); return; }   // les quatre jours d'introduction : la partie entière
        const r = m[2].split('-');
        const from = num(r[0]);
        const to = r.length > 1 ? num(r[1]) : from;
        if (!(from >= 1 && to >= from && to <= chaptersOf(k))) throw new Error('jour ' + (i + 1) + ' : chapitres « ' + m[2] + ' » hors de « ' + name + ' »');
        out.push([k, from, to]);
    });
    return out;
});

// Contrôle : chaque chapitre de chaque livre du cycle est lu une fois, dans l'ordre, sans trou (les quatre jours d'introduction exceptés).
let expected = null, covered = 0;
days.slice(4).forEach((day, i) => day.forEach(([k, from, to]) => {
    const here = k * 10000 + from;
    if (expected !== null && here !== expected) throw new Error('jour ' + (i + 5) + ' : trou ou reprise (attendu ' + expected + ', reçu ' + here + ')');
    covered += to - from + 1;
    expected = to === chaptersOf(k) ? (k + 1) * 10000 + 1 : k * 10000 + to + 1;
}));

const start = items[0].date;
fs.writeFileSync(path.join(root, 'data/sefarim/rambam/daily3.json'), JSON.stringify({ v: 1, start: start, days: days }) + '\n');
console.log('daily3.json : ' + days.length + ' jours à partir du ' + start + ', ' + covered + ' chapitres lus, fin « ' + items[items.length - 1].title + ' ».');
