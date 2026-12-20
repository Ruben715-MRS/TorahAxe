'use strict';
// Les liens vers les ouvrages de la bibliothèque (CommandmentsCore.workRefOf) visent la bonne partie de data/sefarim/index.json.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/commandmentsCore.js');
const books = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/sefarim/index.json'), 'utf8')).books;

test('ouvrages de la bibliothèque : le rang de partie existe et le chapitre cité est dans la partie', () => {
    const cases = ['Tanya (Likoutei Amarim), chapitre 41', 'Séfer ha-‘Hinoukh, mitsva 241', 'Kitsour Choulhan Aroukh 28:9', 'Kuzari, II:36', 'Messilat Yecharim, chapitre 4'];
    cases.forEach(text => {
        const w = C.workRefOf(text);
        const part = books.find(b => b.id === w.book).parts[w.part];
        assert.ok(part, text);
        assert.ok(w.chapter >= 1 && w.chapter <= part.chapters.length, text + ' : chapitre ' + w.chapter + ' sur ' + part.chapters.length);
    });
    assert.strictEqual(books.find(b => b.id === 'tanya').parts[3].fr, 'Likoutei Amarim');
    assert.strictEqual(books.find(b => b.id === 'hinoukh').parts[2].fr, 'Les commandements');
});
