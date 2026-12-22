// Les intentions des Téhilim (js/tehilimIntentionsData.js) : 150 psaumes, sept listes.
const test = require('node:test');
const assert = require('node:assert');
const I = require('../js/tehilimIntentionsData.js');
const UI = require('../ui/fr.json');

test('chaque psaume a au moins une intention, sans doublon ni ligne vide', () => {
    assert.strictEqual(I.COUNT, 150);
    for (let n = 1; n <= 150; n++) {
        const l = I.of(n);
        assert.ok(l.length && l.every(x => x && x === x.trim()), 'psaume ' + n);
        assert.strictEqual(new Set(l).size, l.length, 'psaume ' + n);
    }
    assert.deepStrictEqual(I.of(151), []);
});

test('la liste n’est pas décalée : repères sûrs', () => {
    [[17, /route/], [31, /mauvais œil/], [49, /fièvre/], [58, /chien/], [83, /guerre/], [100, /ennemi/], [121, /guérison/], [128, /enceinte/], [134, /étude/], [147, /serpent/], [150, /Louer/]]
        .forEach(([n, re]) => assert.match(I.of(n).join(' '), re, 'psaume ' + n));
});

test('les listes par intention : des psaumes valides, un libellé pour chacune', () => {
    I.LISTS.forEach(l => {
        assert.ok(l.psalms.every(n => n >= 1 && n <= 150) && new Set(l.psalms).size === l.psalms.length, l.id);
        assert.ok(UI.tehilim['for_' + l.id], l.id);
        assert.strictEqual(I.list(l.id), l);
    });
    assert.strictEqual(I.list('inconnue'), null);
});
