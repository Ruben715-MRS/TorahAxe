'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Lex = require('../js/lexiconCore.js');
const fs = require('node:fs');
const path = require('node:path');

test('verseTarget : livres simples, en parties et références illisibles', () => {
    assert.deepStrictEqual(Lex.verseTarget('Genèse 48:16'), { book: 'genesis', chapter: 47, verse: 15 });
    assert.deepStrictEqual(Lex.verseTarget('2 Samuel 5:7'), { book: 'samuel', chapter: 31 + 4, verse: 6 });
    assert.deepStrictEqual(Lex.verseTarget('Néhémie 1:1'), { book: 'esdras', chapter: 10, verse: 0 });
    assert.deepStrictEqual(Lex.verseTarget('Esdras 2:62'), { book: 'esdras', chapter: 1, verse: 61 });
    assert.deepStrictEqual(Lex.verseTarget('Aggée 1:1'), { book: 'douze', chapter: 48, verse: 0 });
    assert.strictEqual(Lex.verseTarget('Inconnu 1:1'), null);
    assert.strictEqual(Lex.verseTarget(''), null);
    assert.strictEqual(Lex.verseTarget('toString 1:1'), null);
});

test('verseTarget : chaque première occurrence du dictionnaire pointe un verset existant du Tanakh', () => {
    const cache = {};
    const load = id => cache[id] || (cache[id] = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tanakh', id + '.json'), 'utf8')));
    Lex.ENTRIES.forEach(e => {
        const ref = e.ref;
        const t = Lex.verseTarget(ref);
        assert.ok(t, 'référence illisible : ' + ref);
        const chapter = load(t.book).chapters[t.chapter];
        assert.ok(chapter, 'chapitre introuvable : ' + ref);
        // Seules exceptions connues : le dictionnaire numérote Exode 20:24-26 à la chrétienne (le chapitre hébreu n'a que 23 versets) ; le lien ouvre alors le chapitre.
        if (!/^Exode 20:2[4-6]$/.test(ref)) assert.ok(t.verse < chapter.length, 'verset introuvable : ' + ref);
    });
});

test('BOOK_PLACES suit les décalages `first` des livres en parties', () => {
    Object.keys(Lex.BOOK_PLACES).forEach(name => {
        const [id, first] = Lex.BOOK_PLACES[name];
        const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tanakh', id + '.json'), 'utf8'));
        if (first) assert.ok((d.parts || []).some(p => p.first === first), name);
    });
});
