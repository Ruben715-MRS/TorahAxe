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
        (book.sources || [book.source]).forEach(s => assert.ok(LICENSES.indexOf(s.license) >= 0, book.id + ' : licence ' + s.license));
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
