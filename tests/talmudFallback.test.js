'use strict';
// Le secours du dictionnaire au toucher du Talmud (js/talmudFallbackCore.js).
const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/talmudFallbackCore.js');

const first = w => { const r = F.lookup(w); return r && (r.entries[0] ? r.entries[0].fr[0] : r.abbr[0].fr[0]); };

test('chaque ligne est complète et chaque écriture mène à sa fiche', () => {
    F.ENTRIES.forEach(e => {
        assert.ok(e.he && e.pos && e.fr.length && e.fr.every(Boolean), e.he);
        e.forms.forEach(f => assert.ok(F.lookup(f).entries.includes(e), f));
    });
});

test('les mots signalés comme non traduits ont une fiche', () => {
    assert.match(first('לקרותה'), /réciter/);
    assert.match(first('ירושלמי'), /Jérusalem/);
    assert.match(first("בבריי'"), /baraïta/);
});

test('un préfixe collé est retiré, devant un mot comme devant une abréviation', () => {
    assert.match(first('ובירושלמי'), /Jérusalem/);
    assert.match(F.lookup('ובירושלמי').prefix, /^ו .* ב /);
    assert.match(first('ואע"ג'), /bien que/);
    assert.match(first('ואע״ג'), /bien que/);
    assert.match(first("לר'"), /Rabbi/);
});

test('des lettres en forme de nombre, et rien pour une suite inconnue', () => {
    assert.strictEqual(first('קיג'), '113');
    assert.strictEqual(F.numberOf('טו'), 15);
    assert.strictEqual(F.numberOf('גב'), 0);
    assert.strictEqual(F.lookup('גגגגג'), null);
});

test('un traité cité par son nom est reconnu d’après les mots voisins, et seulement alors', () => {
    assert.strictEqual(F.tractateOf('בברכות', ['בבריי\''], ['ירושלמי.']).yerushalmi, true);
    assert.strictEqual(F.tractateOf('דשבת', ['בפ"ק'], []).fr, 'Chabbat');
    assert.strictEqual(F.tractateOf('ברכות', [], ['דף', 'ה.']).yerushalmi, false);
    assert.strictEqual(F.tractateOf('בברכות', ['כדאמרינן'], []).fr, 'Berakhot');
    assert.strictEqual(F.tractateOf('ברכות', ['שתי'], ['לפניה']), null);
    assert.strictEqual(F.tractateOf('בשבת', ['דאמרינן'], []), null);
});

test('une forme de la Bible est annoncée comme telle', () => {
    const r = F.lookup('לשונו');
    assert.ok(r.bible);
});
