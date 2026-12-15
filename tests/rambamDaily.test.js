const test = require('node:test');
const assert = require('node:assert');
const CY = require('../js/calendarYearCore.js');
const Cycles = require('../js/cyclesCore.js');
const daily = require('../data/sefarim/rambam/daily3.json');
const index = require('../data/sefarim/index.json');
const book = index.books.find(b => b.id === 'rambam');
const parts = book.parts;
// « Hamets et matsa » a 9 chapitres : le 9ᵉ (la Haggada, de Wikisource) est dans notre texte, comme dans le calendrier.
const chapters = k => parts[k].chapters.length;

test('le Rambam du jour : 339 jours, chaque jour dans un livre existant', () => {
    assert.strictEqual(daily.v, 1);
    assert.strictEqual(daily.days.length, 339);
    daily.days.forEach((segs, i) => {
        assert.ok(segs.length >= 1 && segs.length <= 3, 'jour ' + (i + 1));
        segs.forEach(s => assert.ok(parts[s[0]], 'jour ' + (i + 1) + ' : livre ' + s[0]));
    });
});

test('le Rambam du jour : les chapitres se suivent sans trou ni reprise, du jour 5 au jour 339', () => {
    let expected = null;
    daily.days.slice(4).forEach((segs, i) => segs.forEach(([k, from, to]) => {
        assert.ok(from >= 1 && to >= from && to <= chapters(k), 'jour ' + (i + 5));
        const here = k * 10000 + from;
        if (expected !== null) assert.strictEqual(here, expected, 'jour ' + (i + 5));
        expected = to === chapters(k) ? (k + 1) * 10000 + 1 : k * 10000 + to + 1;
    }));
    // Le dernier chapitre est le dernier du dernier livre.
    const last = daily.days[338][0];
    assert.deepStrictEqual(last, [parts.length - 1, 10, 12]);
});

test('Hamets et matsa : le 9ᵉ chapitre (la Haggada) est dans le texte', () => {
    assert.strictEqual(parts[20].he, 'הלכות חמץ ומצה');
    assert.strictEqual(parts[20].chapters.length, 9);
    const text = require('../data/sefarim/rambam/p21.json');
    assert.strictEqual(text.chapters.length, 9);
    assert.strictEqual(text.chapters[8].length, parts[20].chapters[8]);
    assert.ok(text.chapters[8][0].startsWith('נוסח ההגדה'));
    const day = daily.days.find(segs => segs.some(s => s[0] === 20 && s[2] === 9));   // le jour « 8-9 » du calendrier
    assert.ok(day);
});

test('le Rambam du jour : jours repères (Sefaria et Hebcal, cycle de Chabad)', () => {
    const name = k => parts[k].he;
    assert.deepStrictEqual(daily.days[0], [[0]]);                       // la transmission de la Loi orale
    assert.strictEqual(daily.days.length, Cycles.state('rambam3', CY.gregorianToFixed(2026, 2, 3)).length);
    assert.deepStrictEqual(daily.days[4], [[4, 1, 3]]);                 // fondements de la Torah 1-3
    assert.deepStrictEqual(daily.days[7], [[4, 10, 10], [5, 1, 2]]);    // un jour à cheval sur deux livres
    // Le 15 décembre 2026 : « Sanhédrin 10-12 », au jour 316 du cycle.
    const s = Cycles.state('rambam3', CY.gregorianToFixed(2026, 12, 15));
    assert.strictEqual(s.day, 316);
    const seg = daily.days[s.day - 1][0];
    assert.strictEqual(name(seg[0]), 'הלכות סנהדרין והעונשין המסורין להם');
    assert.deepStrictEqual(seg.slice(1), [10, 12]);
});
