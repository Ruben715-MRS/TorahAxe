// Les livres d'étude (js/sefarimCore.js et data/sefarim/) : l'index, les fichiers, les rangs et la leçon de Tanya du jour.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/sefarimCore.js');
const H = require('../js/hebrewCalendarCore.js');

const dir = path.join(__dirname, '..', 'data', 'sefarim');
const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
const LICENSES = ['Public Domain', 'CC0', 'CC-BY', 'CC-BY-SA', 'CC-BY-NC'];

test('chaque livre : une source et une licence admise, ses fichiers, et le bon nombre de paragraphes', () => {
    assert.ok(index.books.length >= 10);
    const ids = new Set();
    index.books.forEach(book => {
        assert.ok(!ids.has(book.id), book.id + ' en double');
        ids.add(book.id);
        assert.ok(book.fr && book.he && book.author && book.desc, book.id + ' : titre, auteur, description');
        // Le Zohar (édition Sulam, 1945) : Sefaria ne précise pas la licence de cette version ; Ruben a choisi de l'inclure (voir scripts/build_sefarim.js). Aucun autre livre n'a cette exception.
        (book.sources || [book.source]).forEach(s => assert.ok(LICENSES.indexOf(s.license) >= 0 || (book.id === 'zohar' && s.license === 'unknown'), book.id + ' : licence ' + s.license));
        book.parts.forEach(part => {
            assert.ok(part.fr, book.id + '/' + part.id + ' : nom français');
            assert.ok(part.group === -1 || book.groups[part.group], book.id + '/' + part.id + ' : groupe');
            const file = JSON.parse(fs.readFileSync(path.join(dir, book.id, part.id + '.json'), 'utf8'));
            assert.deepStrictEqual(file.chapters.map(c => c.length), part.chapters, book.id + '/' + part.id + ' : nombre de paragraphes');
            file.chapters.forEach(ch => ch.forEach(p => assert.ok(!/<[a-z\/]/i.test(p), book.id + '/' + part.id + ' : balise restée dans le texte')));
        });
        assert.ok(S.total(book) > 0);
    });
});

test('rangs et positions se répondent ; les morceaux couvrent exactement la part demandée', () => {
    const book = S.find(index, 'tanya');
    const n = S.total(book);
    [0, 1, 57, Math.floor(n / 2), n - 1].forEach(r => assert.strictEqual(S.rankOf(book, S.posOf(book, r)), r));
    assert.ok(S.posOf(book, n).end);
    const slices = S.slices(book, 40, 400);
    assert.strictEqual(slices.reduce((a, s) => a + s.to - s.from, 0), 360);
    assert.strictEqual(S.rankOf(book, { part: slices[0].part, chapter: slices[0].chapter, para: slices[0].from }), 40);
});

test('chapitre suivant et précédent, d\'une partie à l\'autre', () => {
    const book = S.find(index, 'tanya');
    const last = book.parts[0].chapters.length - 1;
    assert.deepStrictEqual(S.step(book, 0, last, 1), { part: 1, chapter: 0 });
    assert.deepStrictEqual(S.step(book, 1, 0, -1), { part: 0, chapter: last });
    assert.strictEqual(S.step(book, 0, 0, -1), null);
});

test('chiffres hébreux', () => {
    assert.strictEqual(S.hebrewNumber(15), 'טו');
    assert.strictEqual(S.hebrewNumber(16), 'טז');
    assert.strictEqual(S.hebrewNumber(221), 'רכא');
});

test('Tanya : une leçon chaque jour de l\'année, dans l\'ordre du texte, sans trou', () => {
    const book = S.find(index, 'tanya');
    const daily = JSON.parse(fs.readFileSync(path.join(dir, 'tanya', 'daily.json'), 'utf8'));
    assert.strictEqual(Object.keys(daily.regular).length, 355);
    assert.strictEqual(Object.keys(daily.leap).length, 385);
    // Sept cycles (années ordinaires et embolismiques, courtes, régulières et pleines) : chaque jour a sa leçon, non vide ; d'un 19 Kislev au suivant, le livre est lu en entier.
    [5784, 5785, 5786, 5787, 5788, 5789, 5790].forEach(year => {
        const start = H.hebrewToGregorian(year, 'Kislev', 19).fixed;
        const next = H.hebrewToGregorian(year + 1, 'Kislev', 19).fixed;
        let expected = 0;
        for (let f = start; f < next; f++) {
            const h = H.hebrewFromFixed(f);
            const days = H.monthsOf(h.year).find(m => m.id === h.month).days;
            const lesson = S.tanyaLesson(daily, { month: h.month, day: h.day, leap: H.leap(year), monthDays: days });
            if (h.day === 30 && !lesson) continue;
            assert.ok(lesson, year + ' : pas de leçon le ' + h.day + ' ' + h.month);
            const from = S.rankOf(book, lesson.from);
            const to = lesson.to ? S.rankOf(book, lesson.to) : S.total(book);
            assert.ok(to > from, year + ' : leçon vide le ' + h.day + ' ' + h.month);
            if (f === start) assert.strictEqual(from, 0, 'le 19 Kislev commence au début du livre');
            assert.strictEqual(from, expected, year + ' : trou ou reprise le ' + h.day + ' ' + h.month);
            expected = to;
        }
        assert.strictEqual(expected, S.total(book), year + ' : le livre n\'est pas fini le 18 Kislev');
    });
});

test('Bibliothèque : chaque livre de l\'index est rangé dans un rayon, une seule fois', () => {
    const seen = {};
    S.SHELVES.forEach(sh => sh.items.forEach(id => {
        assert.ok(!seen[id], id + ' : dans deux rayons');
        seen[id] = sh.id;
        assert.ok(S.LINKS.indexOf(id) >= 0 || S.find(index, id), id + ' : ni un livre de l\'index ni un texte de l\'application');
        assert.strictEqual(S.shelfOf(id), sh.id);
    }));
    index.books.forEach(b => assert.ok(seen[b.id], b.id + ' : sans rayon (il irait dans « Autres livres »)'));
    assert.ok(!S.shelves(index).some(sh => sh.id === 'autres'));
    // Les noms des rayons sont dans ui/fr.json.
    const fr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ui', 'fr.json'), 'utf8')).sefarim;
    S.SHELVES.map(sh => sh.id).concat('all', 'autres').forEach(id => assert.ok(fr['shelf_' + id], 'sefarim.shelf_' + id));
    S.SHELVES.forEach(sh => assert.ok(/[\u05d0-\u05ea]/.test(sh.he), sh.id + ' : nom hébreu'));
});

test('Bibliothèque : un livre ajouté sans rayon va dans « Autres livres » ; un livre absent de l\'index n\'est pas affiché', () => {
    const extra = { books: index.books.filter(b => b.id !== 'tomer').concat({ id: 'nouveau', parts: [] }) };
    const shelves = S.shelves(extra);
    assert.deepStrictEqual(shelves[shelves.length - 1], { id: 'autres', he: 'ספרים', items: ['nouveau'] });
    assert.ok(!shelves.find(sh => sh.id === 'moussar').items.includes('tomer'));
    assert.deepStrictEqual(shelves[0].items, ['@tanakh', '@michna', '@talmud', 'yerouchalmi']);   // le Tikkoun n'est pas un livre de l'étagère
});

test('Bibliothèque : la recherche ignore accents, apostrophes, majuscules et voyelles hébraïques', () => {
    assert.ok(S.matches(['’Hovot Halevavot', 'חובות הלבבות'], 'hovot'));
    assert.ok(S.matches(['Néfech Ha’Haïm'], 'nefech hahaim'));
    assert.ok(S.matches(['Messilat Yecharim', 'Ram’hal'], 'ramhal'));
    assert.ok(S.matches(['תַּנְיָא'], 'תניא'));
    assert.ok(S.matches(['Kitsour Choul’han Aroukh'], 'choulhan'));
    assert.ok(S.matches(['Tanya'], '  '));
    assert.ok(!S.matches(['Tanya', 'Admour Hazaken'], 'kouzari'));
});

test('chaque niveau « chapitre » des livres a son nom français (sefarim.unit_*)', () => {
    const fr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ui', 'fr.json'), 'utf8')).sefarim;
    index.books.forEach(b => b.parts.forEach(p => { if (p.unit) assert.ok(fr['unit_' + p.unit], b.id + ' : sefarim.unit_' + p.unit); }));
});

test('Likouté Moharan : les deux parties entières (286 et 125 enseignements), dans « Pensée et Hassidout »', () => {
    const book = S.find(index, 'moharan');
    assert.ok(book);
    const unit = book.parts.filter(p => p.unit === 'torah').map(p => p.chapters.length);
    assert.deepStrictEqual(unit, [286, 125]);
    assert.strictEqual(S.shelfOf('moharan'), 'pensee');
    (book.sources || [book.source]).forEach(s => assert.strictEqual(s.license, 'Public Domain'));
});

test('Le Zohar : toutes les parties (introduction, parachiot, Idra, ajouts), en araméen, dans « Pensée et Hassidout »', () => {
    const book = S.find(index, 'zohar');
    assert.ok(book);
    assert.strictEqual(S.shelfOf('zohar'), 'pensee');
    assert.strictEqual(S.total(book), 16852);
    ['Introduction', 'Béréchit', 'Idra Rabba', 'Idra Zouta'].forEach(name => assert.ok(book.parts.some(p => p.fr === name), name));
    assert.strictEqual(book.parts.length, 55);
    assert.ok(book.parts.every(p => /[א-ת]/.test(p.he)), 'titres hébreux');
});

test('’Hafets ’Haïm : le livre entier dans « Halakha », les notes de l\'auteur rangées sous leur passage', () => {
    const book = S.find(index, 'hafets-haim');
    assert.ok(book);
    assert.strictEqual(S.shelfOf('hafets-haim'), 'halakha');
    // Les clés des klalim sont celles du découpage du jour (data/chemirat), avec autant de seifim.
    const plan = require('../data/chemirat/plan.json');
    assert.deepStrictEqual(book.parts.filter(p => p.key).map(p => p.key).sort(), Object.keys(plan.klalim).sort());
    Object.keys(plan.klalim).forEach(key => assert.strictEqual(book.parts.find(p => p.key === key).chapters.length, plan.klalim[key].seifim, key));
    let count = 0;
    book.parts.filter(p => p.notes).forEach(p => {
        const notes = require(path.join(dir, book.id, 'notes-' + p.id + '.json'));
        assert.deepStrictEqual(notes.chapters.map(c => c.length), p.chapters, p.fr + ' : un jeu de notes par paragraphe');
        count += notes.chapters.flat(2).length;
    });
    assert.strictEqual(count, 479);   // toutes les notes de Sefaria
    // Les gloses de l'auteur sont gardées, entre crochets.
    assert.ok(book.parts.some(p => JSON.stringify(require(path.join(dir, book.id, p.id + '.json'))).includes('[הגה')));
});

test('Séfer Ha’Ittour (texte de Dicta) : au rayon Halakha, sa propre mention, et les appels de note retirés au découpage', () => {
    const book = S.find(index, 'ittur');
    assert.strictEqual(S.shelfOf('ittur'), 'halakha');
    assert.strictEqual(book.credit, 'dicta');
    assert.strictEqual(book.source.license, 'CC-BY-SA');
    const { clean, paragraphs } = require('../scripts/itturBook.js');
    assert.strictEqual(clean('אמר (יז) רבא (שם) טרפה (א) ע"כ'), 'אמר רבא (שם) טרפה ע"כ');
    const long = 'אמר רבא הלכה: '.repeat(200).trim();
    assert.strictEqual(paragraphs(long).join(' '), long);
    assert.ok(paragraphs(long).every(p => p.length < 1000));
});
