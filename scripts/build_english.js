// Produit data/en/ : les textes anglais du Tanakh, de Rachi sur la Torah, de la Michna et du Talmud, depuis Sefaria (docs/langues.md).
//   data/en/tanakh/<livre>.json        = { v, id, by, chapters: [ chapitre → [ verset ] ] }                         JPS 1917, domaine public
//   data/en/tanakh/rashi-<livre>.json  = { v, id, by, chapters: [ chapitre → [ verset → [ commentaire ] ] ] }       Rosenbaum et Silbermann 1929-1934, domaine public
//   data/en/michna/<traité>.json       = { v, id, by, chapters: [ chapitre → [ michna ] ] }                         J. Kulp, CC-BY ; ce qui manque : Sefaria Community, CC0
//   data/en/talmud/<traité>.json       = { v, id, by, pages: [ amoud → [ segment ] ] }                              William Davidson (Koren), CC-BY-NC : usage non commercial
// Mêmes découpages que data/tanakh, data/michna et data/talmud : l'indice d'un verset, d'une michna ou d'un segment est celui de l'hébreu. Le script s'arrête si une
// licence a changé, ou si un texte compte plus d'éléments que l'hébreu (les traductions seraient décalées) ; ce qui manque reste vide, et le résumé le dit.
// Le texte n'est pas retouché : on retire les notes, les liens et les images ; restent <b>, <i> et <small>.
// Usage : NODE_USE_ENV_PROXY=1 node scripts/build_english.js [tanakh] [rashi] [michna] [talmud] [--check]   (sans nom : tout ; --check : n'écrit rien)
//   SEFARIA_CACHE=<dossier> garde les réponses de Sefaria d'un lancement à l'autre. Idempotent.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), DATA = path.join(ROOT, 'data'), OUT = path.join(DATA, 'en');
const CACHE = process.env.SEFARIA_CACHE || '';
const CHECK = process.argv.includes('--check');

const VERSIONS = {
    jps: { title: 'The Holy Scriptures: A New Translation (JPS 1917)', license: 'Public Domain' },
    rosenbaum: { title: 'Pentateuch with Rashi\'s commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934', license: 'Public Domain' },
    kulp: { title: 'Mishnah Yomit by Dr. Joshua Kulp', license: 'CC-BY' },
    community: { title: 'Sefaria Community Translation', license: 'CC0' },
    davidson: { title: 'William Davidson Edition - English', license: 'CC-BY-NC' }
};
const TORAH = { genesis: 'Genesis', exode: 'Exodus', levitique: 'Leviticus', nombres: 'Numbers', deuteronome: 'Deuteronomy' };
const TANAKH = Object.assign({}, Object.fromEntries(Object.entries(TORAH).map(([k, v]) => [k, [v]])), {
    josue: ['Joshua'], juges: ['Judges'], samuel: ['I Samuel', 'II Samuel'], rois: ['I Kings', 'II Kings'], isaie: ['Isaiah'], jeremie: ['Jeremiah'], ezechiel: ['Ezekiel'],
    douze: ['Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi'],
    psaumes: ['Psalms'], proverbes: ['Proverbs'], job: ['Job'], cantique: ['Song of Songs'], ruth: ['Ruth'], lamentations: ['Lamentations'], qohelet: ['Ecclesiastes'],
    esther: ['Esther'], daniel: ['Daniel'], esdras: ['Ezra', 'Nehemiah'], chroniques: ['I Chronicles', 'II Chronicles']
});

// Sefaria limite le débit (HTTP 429) : peu de lectures à la fois, et on réessaie en attendant de plus en plus longtemps.
async function get(url, tries) {
    const file = CACHE && path.join(CACHE, encodeURIComponent(url).slice(-180) + '.json');
    if (file && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
    let last;
    for (let i = 0; i < (tries || 8); i++) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const text = await res.text(), json = JSON.parse(text);
            if (file) { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(file, text); }
            return json;
        } catch (e) { last = e; await new Promise(r => setTimeout(r, 4000 * (i + 1))); }
    }
    throw new Error(url + ' : ' + last.message);
}
// Le texte d'une version, sa licence vérifiée ; null si le livre n'a pas cette version.
async function source(book, by) {
    const v = VERSIONS[by], list = await get('https://www.sefaria.org/api/texts/versions/' + encodeURIComponent(book));
    const found = list.find(x => x.versionTitle === v.title && x.language === 'en');
    if (!found) return null;
    if (found.license !== v.license) throw new Error(book + ' : la licence est « ' + found.license + ' », plus « ' + v.license + ' » : à vérifier avant de publier.');
    try {
        return (await get('https://www.sefaria.org/download/version/' + encodeURIComponent(book + ' - en - ' + v.title + '.json'), 3)).text;
    } catch (e) {   // quelques fichiers entiers renvoient une page d'erreur (Taanit) : la même version, par l'autre interface de Sefaria
        const d = await get('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(book.replace(/ /g, '_')) + '?version=' + encodeURIComponent('english|' + v.title));
        const x = (d.versions || []).find(y => y.versionTitle === v.title);
        if (!x || !Array.isArray(x.text)) throw e;
        return x.text;
    }
}

// Retire les notes (l'appel <sup> et la <i class="footnote"> qui le suit, avec ce qu'elle contient), les images et les liens ; <strong> devient <b>, <em> devient <i>.
function clean(raw) {
    let out = '', skip = 0;
    const open = [];
    String(raw || '').split(/(<[^>]*>)/).forEach(part => {
        const m = /^<(\/?)([a-z0-9]+)([^>]*)>$/i.exec(part);
        if (!m) { if (!skip) out += part; return; }
        const name = ({ strong: 'b', em: 'i' })[m[2].toLowerCase()] || m[2].toLowerCase();
        if (/^(br|img|hr)$/.test(name)) { if (name === 'br' && !skip) out += ' '; return; }
        if (m[1]) {
            const k = open.map(x => x.name).lastIndexOf(name);
            if (k < 0) return;
            open.splice(k).reverse().forEach(x => { if (x.note) skip--; else if (x.keep && !skip) out += '</' + x.name + '>'; });
            return;
        }
        const note = name === 'sup' || /class="[^"]*footnote/.test(m[3]);
        const keep = !note && !skip && /^(b|i|small)$/.test(name);
        open.push({ name, note, keep });
        if (note) skip++; else if (keep) out += '<' + name + '>';
    });
    while (open.length) { const x = open.pop(); if (x.note) skip--; else if (x.keep) out += '</' + x.name + '>'; }
    let prev;
    out = out.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '‹').replace(/&gt;/g, '›').replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&amp;/g, '&').replace(/[\u200e\u200f\ufeff]/g, '');
    do { prev = out; out = out.replace(/<(b|i|small)>(\s*)<\/\1>/g, '$2').replace(/<\/(b|i|small)>(\s*)<\1>/g, '$2'); } while (out !== prev);
    return out.replace(/\s+/g, ' ').trim();
}
const plain = s => clean(s).replace(/<[^>]*>/g, '');
const read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const arr = x => (Array.isArray(x) ? x : x ? [x] : []);

// Pose `got` sur la forme de l'hébreu (`shape` : le nombre d'éléments de chaque chapitre ou amoud). Un élément non vide de trop : erreur de découpage, signalée dans `extra`.
function fit(shape, got, label, extra) {
    const rows = shape.map((n, c) => {
        const row = arr(got[c]);
        const over = row.slice(n).filter(x => arr(x).some(Boolean)).length;
        if (over) extra.push(label + ' ' + (c + 1) + ' : ' + over + ' de trop (hébreu ' + n + ', anglais ' + row.length + ')');
        return Array.from({ length: n }, (_, i) => row[i] || '');
    });
    if (got.length > shape.length && got.slice(shape.length).some(r => arr(r).some(x => arr(x).some(Boolean)))) extra.push(label + ' : ' + (got.length - shape.length) + ' chapitres ou amoudim de trop');
    return rows;
}
// Rachi : l'anglais commence par le mot commenté, en hébreu. Sa forme réduite (consonnes, sans vav ni youd, qui varient d'une graphie à l'autre) dit de quel commentaire il s'agit.
const skeleton = s => String(s || '').replace(/<[^>]*>/g, '').replace(/[\u0591-\u05c7]/g, '').replace(/^[^\u05d0-\u05ea]+/, '').split(/[^\u05d0-\u05ea]+/).slice(0, 2).join('').replace(/[וי]/g, '');
const sameHead = (a, b) => { const x = skeleton(a), y = skeleton(b), n = Math.min(3, x.length, y.length); return n > 0 && x.slice(0, n) === y.slice(0, n); };
// Les commentaires anglais d'un verset, mis en face des hébreux. Même nombre, sans vide : l'ordre de la source. Sinon, chacun va au premier commentaire qui a le même mot.
function alignRashi(he, en) {
    if (en.length === he.length && en.every(Boolean)) return { row: en, lost: 0 };
    const row = he.map(() => ''), list = en.filter(Boolean);
    let from = 0, lost = 0;
    list.forEach(x => {
        let k = he.findIndex((h, i) => i >= from && sameHead(h, x));
        if (k < 0 && en.indexOf(x) >= from && en.indexOf(x) < he.length) k = en.indexOf(x);
        if (k < 0) { lost++; return; }
        row[k] = x; from = k + 1;
    });
    return { row, lost };
}
function write(rel, obj) {
    if (CHECK) return;
    const f = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(obj) + '\n');
}
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); })); }

const JOBS = {
    async tanakh(rep) {
        await pool(Object.keys(TANAKH), 4, async id => {
            const he = read('tanakh/' + id + '.json');
            let text = [];
            for (const b of TANAKH[id]) { const x = await source(b, 'jps'); if (!x) throw new Error('pas de JPS 1917 pour ' + b); text = text.concat(x.map(c => arr(c).map(plain))); }
            const chapters = fit(he.chapters.map(c => c.length), text, id, rep.extra);
            chapters.forEach((c, i) => c.forEach((v, k) => rep.count(id, v, (i + 1) + ':' + (k + 1))));
            write('tanakh/' + id + '.json', { v: 1, id, by: 'jps', chapters });
        });
    },
    async rashi(rep) {
        let pairs = 0;
        const odd = [];
        await pool(Object.keys(TORAH), 3, async id => {
            const he = read('tanakh/rashi-' + id + '.json'), x = await source('Rashi on ' + TORAH[id], 'rosenbaum');
            const chapters = he.chapters.map((c, i) => c.map((v, k) => {
                const { row, lost } = alignRashi(v, arr(arr(x[i])[k]).map(clean)), at = (i + 1) + ':' + (k + 1);
                if (lost) rep.note.push(id + ' ' + at + ' : ' + lost + ' commentaire sans pendant hébreu, laissé de côté');
                row.forEach((r, n) => { rep.count(id, r, at + ':' + (n + 1)); if (r && skeleton(r)) { pairs++; if (!sameHead(v[n], r)) odd.push(id + ' ' + at + ':' + (n + 1)); } });
                return row;
            }));
            write('tanakh/rashi-' + id + '.json', { v: 1, id, by: 'rosenbaum', chapters });
        });
        rep.note.push('mot commenté identique : ' + (pairs - odd.length) + ' sur ' + pairs + ' (différents : ' + odd.slice(0, 40).join(', ') + ')');
    },
    async michna(rep) {
        const list = require('./build_michna.js').SEDARIM.flatMap(s => s.tractates.map(t => ({ id: t[0], title: t[1] === 'Pirkei Avot' ? 'Pirkei Avot' : 'Mishnah ' + t[1] })));
        await pool(list, 2, async tr => {
            const he = read('michna/' + tr.id + '.json'), shape = he.chapters.map(c => c.length);
            const main = await source(tr.title, 'kulp'), other = await source(tr.title, 'community');
            const chapters = main ? fit(shape, main.map(c => arr(c).map(plain)), tr.id, rep.extra) : shape.map(n => Array(n).fill(''));
            const second = other ? fit(shape, other.map(c => arr(c).map(plain)), tr.id + ' (community)', rep.note) : null;
            let filled = 0;
            chapters.forEach((c, i) => c.forEach((v, k) => { if (!v && second && second[i][k]) { c[k] = second[i][k]; filled++; } rep.count(tr.id, c[k], (i + 1) + ':' + (k + 1)); }));
            if (filled) rep.note.push(tr.id + ' : ' + filled + ' michnayot prises de Sefaria Community');
            write('michna/' + tr.id + '.json', Object.assign({ v: 1, id: tr.id, by: 'kulp' }, filled ? { also: 'community' } : {}, { chapters }));
        });
    },
    async talmud(rep) {
        const list = require('./build_talmud.js').SEDARIM.flatMap(s => s.tractates.map(t => ({ id: t[0], title: t[1] })));
        await pool(list, 2, async tr => {
            const he = read('talmud/' + tr.id + '.json'), x = await source(tr.title, 'davidson');
            const first = parseInt(he.start, 10) * 2 + (/b$/.test(he.start) ? 1 : 0) - 2;   // Sefaria compte les amoudim depuis 1a
            if (x.slice(0, first).some(p => arr(p).some(Boolean))) rep.extra.push(tr.id + ' : du texte avant ' + he.start);
            const pages = fit(he.pages.map(p => p.length), x.slice(first).map(p => arr(p).map(clean)), tr.id, rep.extra);
            pages.forEach((p, i) => p.forEach((s, k) => rep.count(tr.id, s, 'amoud ' + i + ' segment ' + (k + 1))));
            write('talmud/' + tr.id + '.json', { v: 1, id: tr.id, by: 'davidson', pages });
        });
    }
};

async function main() {
    const names = process.argv.slice(2).filter(a => !a.startsWith('--'));
    let bad = false;
    for (const name of names.length ? names : Object.keys(JOBS)) {
        const rep = { total: 0, have: 0, miss: {}, extra: [], note: [], count(id, v, at) { this.total++; if (v) this.have++; else (this.miss[id] = this.miss[id] || []).push(at); } };
        await JOBS[name](rep);
        console.log((CHECK ? '· ' : '✓ ') + name + ' : ' + rep.have + ' textes sur ' + rep.total);
        Object.entries(rep.miss).forEach(([id, l]) => console.log('    manque ' + id + ' (' + l.length + ') : ' + l.slice(0, 6).join(', ') + (l.length > 6 ? '…' : '')));
        rep.note.forEach(x => console.log('    ' + x));
        if (rep.extra.length) { bad = true; console.error('  DÉCALAGE : ' + rep.extra.slice(0, 25).join(' ; ') + (rep.extra.length > 25 ? ' … (' + rep.extra.length + ')' : '')); }
    }
    if (bad) process.exitCode = 1;
}
module.exports = { clean, fit, alignRashi, VERSIONS, TANAKH, TORAH };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
