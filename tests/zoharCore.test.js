'use strict';
// Le Zohar : d'une page classique (« Zohar III 103b ») au chapitre du lecteur. Les données (js/zoharDafData.js) viennent de scripts/build_zohar_daf.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Z = require('../js/zoharCore.js');
const DAF = require('../js/zoharDafData.js');
const book = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/sefarim/index.json'), 'utf8')).books.find(b => b.id === 'zohar');

test('Zohar : les noms de parties suivent l\'ordre du livre', () => {
    const name = ref => book.parts[Z.refOf(ref).part].fr;
    assert.strictEqual(name('Zohar, Émor 103b'), 'Émor');
    assert.strictEqual(name('Zohar III 98a'), 'Émor');
    assert.strictEqual(name('Zohar, parachat Vayaqhel, p. 207b'), 'Vayak’hel');
    assert.strictEqual(name('Zohar, paracha Bo, p. 40b'), 'Bo');
    assert.strictEqual(name('Zohar sur l’honneur du Chabbat – Yitro 88a'), 'Yitro');
    assert.strictEqual(name('Zohar III 127b-145a'), 'Idra Rabba');   // Idra Rabba commence à l'intérieur de Nasso : on prend la parasha qui commence le plus tard
    assert.strictEqual(name('Zohar II 176b-179a'), 'Sifra Ditsniouta');
    assert.strictEqual(Z.NAMES.length, 52);
});

test('Zohar : sans tome ni parasha, ou hors des pages de la parasha, pas de lien', () => {
    assert.strictEqual(Z.refOf('Zohar 17a'), null);
    assert.strictEqual(Z.refOf('Zohar, Émor 5a'), null);
    assert.strictEqual(Z.refOf('Zohar, Guide 3a'), null);
});

test('Zohar : chaque parasha a des pages, dans des chapitres qui existent', () => {
    book.parts.slice(0, 52).forEach((part, i) => {
        const d = DAF[i];
        assert.ok(d, part.fr);
        assert.strictEqual(Z.pagesOf(i).length, d.r.length, part.fr);
        d.r.forEach(r => assert.ok(r[0] >= 1 && r[0] <= part.chapters.length, part.fr + ' chapitre ' + r[0]));
    });
});

test('Zohar : le rang du paragraphe où commence la page', () => {
    const at = ref => { const r = Z.refOf(ref); return [r.chapter, r.para]; };
    assert.deepStrictEqual(at('Zohar, Émor 88a'), [1, 0]);   // la première page commence au premier paragraphe
    assert.deepStrictEqual(at('Zohar III 127b'), [1, 0]);     // Idra Rabba
    // Chaque page tombe dans un paragraphe qui existe (l'ordre n'est pas toujours croissant : dans Pin'has, la structure de Sefaria revient en arrière).
    book.parts.slice(0, 52).forEach((part, i) => DAF[i].r.forEach(r => assert.ok(r[1] >= 0 && r[1] < part.chapters[r[0] - 1], part.fr)));
});
