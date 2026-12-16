'use strict';
// Le dictionnaire au toucher du Tanakh et de la Michna : ce que LexiconCore.lookup répond pour un mot tel qu'il s'écrit dans le texte.
const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/lexiconCore.js');

const first = word => L.lookup(word).direct.map(e => e.fr[0]);

test('lookup : un mot avec ses voyelles, ses accents et son préfixe', () => {
    assert.strictEqual(first('הַמֶּלֶךְ')[0], 'roi');                 // préfixe ה
    assert.strictEqual(first('הָאָרֶץ')[0], 'terre');
    assert.strictEqual(first('בְּרֵאשִׁ֖ית')[0], 'commencement');    // préfixe ב et cantillation
});

test('lookup : un verbe conjugué mène à son verbe', () => {
    assert.strictEqual(first('וַיֹּאמֶר')[0], 'dire');
});

test('lookup : une racine connue donne l\'écriture exacte d\'abord, puis la famille (au plus 4 fiches)', () => {
    const r = L.lookup('מֶלֶךְ');
    assert.strictEqual(r.direct[0].fr[0], 'roi');
    assert.ok(r.direct.length <= 4);
    // La famille, plus les homographes qui s'écrivent exactement comme le mot tapé sans en faire partie (le nom propre Mélekh, H4429).
    const family = L.family('מלך');
    const homographs = L.ENTRIES.filter(e => e.key === 'מלכ' && family.indexOf(e) < 0);
    assert.strictEqual(r.direct.length + r.moreDirect, family.length + homographs.length);
});

test('lookup : un mot inconnu ne donne rien de direct, et rien du tout sans lettre hébraïque', () => {
    const r = L.lookup('אאאא');
    assert.deepStrictEqual(r.direct, []);
    assert.strictEqual(L.lookup('abc'), null);
    assert.strictEqual(L.lookup(''), null);
});

test('lookup : un préfixe ne coupe pas un mot qui s\'écrit ainsi (שבת n\'est pas ש + בת)', () => {
    assert.strictEqual(L.lookup('שַׁבָּת').direct[0].key, 'שבת');
});
