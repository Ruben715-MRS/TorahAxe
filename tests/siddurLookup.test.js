'use strict';
// Le dictionnaire au toucher du Siddour : le mot touché dans un texte affiché sans voyelles est cherché avec ses voyelles (SiddurCore.niqqudSlice).
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurCore.js');

test('niqqudSlice : retrouve le mot vocalisé sous le texte sans voyelles', () => {
    const orig = 'בָּרוּךְ אַתָּה יְהֹוָה';
    const shown = S.stripNiqqud(orig);
    const a = shown.indexOf('אתה');
    assert.strictEqual(S.niqqudSlice(orig, a, a + 3), 'אַתָּה');
    assert.strictEqual(S.niqqudSlice(orig, 0, 4), 'בָּרוּךְ');
    const c = shown.indexOf('יהוה');
    assert.strictEqual(S.niqqudSlice(orig, c, c + 4), 'יְהֹוָה');
});

test('niqqudSlice : un texte sans voyelles reste tel quel', () => {
    assert.strictEqual(S.niqqudSlice('שלום עולם', 5, 9), 'עולם');
});
