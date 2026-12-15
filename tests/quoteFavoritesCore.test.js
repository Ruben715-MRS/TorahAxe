const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/quoteFavoritesCore.js');

const D1 = '2026-12-01T10:00:00.000Z', D2 = '2026-12-05T10:00:00.000Z';
const cits = [
    { id: 'avot-1-14', fr: 'Si ce n’est pas maintenant, quand ?', auteur: 'Hillel l’Ancien', themes: ['responsabilité'] },
    { id: 'kotzk-1', fr: 'Tout ce que l’homme pense', auteur: 'Menahem Mendel de Kotzk', themes: ['parole', 'sincérité'] },
    { id: 'wolbe-1', fr: 'Le vrai progrès', auteur: 'Rav Wolbe', themes: ['étude'] }
];

test('normalize : écarte l’abîmé et les doublons, garde le premier', () => {
    const s = F.normalize({ items: [{ id: 'a-1', date: D1, note: ' x ' }, { id: 'a-1', note: 'doublon' }, { id: 'Bad Id' }, null, 5, { id: 'b-2', date: 'n’importe quoi' }] });
    assert.deepStrictEqual(s.items.map(i => i.id), ['a-1', 'b-2']);
    assert.strictEqual(s.items[0].note, 'x');
    assert.strictEqual(s.items[1].date, '');
    assert.deepStrictEqual(F.normalize(null), F.emptyStore());
    assert.deepStrictEqual(F.normalize('x'), F.emptyStore());
});

test('add / remove / toggle', () => {
    let s = F.emptyStore();
    s = F.add(s, 'a-1', D1);
    assert.ok(F.has(s, 'a-1'));
    assert.strictEqual(F.add(s, 'a-1', D2), s);            // déjà là : sans effet
    assert.strictEqual(F.add(s, 'Bad Id', D2), s);         // identifiant abîmé
    s = F.toggle(s, 'a-1', D2);
    assert.ok(!F.has(s, 'a-1'));
    s = F.toggle(s, 'a-1', D2);
    assert.strictEqual(F.get(s, 'a-1').date, new Date(D2).toISOString());
    assert.strictEqual(F.remove(s, 'zzz'), s);
});

test('setNote : une note met en favori, une note vide ne crée rien, effacer garde le favori', () => {
    let s = F.emptyStore();
    assert.strictEqual(F.setNote(s, 'a-1', '   ', D1), s);
    s = F.setNote(s, 'a-1', 'Ligne 1\r\n\r\n\r\n\r\nLigne 2   ', D1);
    assert.ok(F.has(s, 'a-1'));
    assert.strictEqual(F.noteOf(s, 'a-1'), 'Ligne 1\n\nLigne 2');
    s = F.setNote(s, 'a-1', '', D2);
    assert.ok(F.has(s, 'a-1'));
    assert.strictEqual(F.noteOf(s, 'a-1'), '');
    assert.strictEqual(F.noteOf(s, 'absent'), '');
});

test('setNote : longueur limitée', () => {
    const s = F.setNote(F.emptyStore(), 'a-1', 'x'.repeat(F.MAX_NOTE + 500), D1);
    assert.strictEqual(F.noteOf(s, 'a-1').length, F.MAX_NOTE);
});

test('list : récent d’abord, citation disparue écartée', () => {
    let s = F.emptyStore();
    s = F.add(s, 'avot-1-14', D1);
    s = F.add(s, 'kotzk-1', D2);
    s = F.add(s, 'wolbe-1', D2);
    s = F.add(s, 'disparue-1', D2);
    assert.deepStrictEqual(F.list(s, cits).map(r => r.citation.id), ['wolbe-1', 'kotzk-1', 'avot-1-14']);
    assert.strictEqual(F.count(s), 4);
});

test('list : recherche sans accents, dans la parole, l’auteur, les thèmes et la note', () => {
    let s = F.emptyStore();
    s = F.add(s, 'avot-1-14', D1);
    s = F.setNote(s, 'kotzk-1', 'Pour Chabbat prochain', D2);
    s = F.add(s, 'wolbe-1', D1);
    const ids = q => F.list(s, cits, q).map(r => r.citation.id);
    assert.deepStrictEqual(ids('RESPONSABILITE'), ['avot-1-14']);
    assert.deepStrictEqual(ids('hillel ancien'), ['avot-1-14']);
    assert.deepStrictEqual(ids('chabbat'), ['kotzk-1']);
    assert.deepStrictEqual(ids('sincerite'), ['kotzk-1']);
    assert.deepStrictEqual(ids('vrai  progres'), ['wolbe-1']);
    assert.deepStrictEqual(ids('introuvable'), []);
    assert.strictEqual(ids('').length, 3);
});
