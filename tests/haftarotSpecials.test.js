const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/haftarotCore.js');
const T = require('../js/torahCore.js');
const data = require('../data/torah/haftarot.json');
const of = (d, il) => T.parashaForDate(null, d, il);

test('Miqqets : les deux haftarot de Hanoucca s’ajoutent à l’ordinaire', () => {
    const sp = H.specialsFor(data, 9, of);
    const labels = sp.map(s => s.label + ' ' + H.refsLabel(s.haftara.a));
    assert.ok(labels.includes('Hanoucca Zacharie 2:14–4:7'));
    assert.ok(labels.includes('Hanoucca (8ᵉ jour, 2ᵉ chabbat) 1 Rois 7:40–50'));
});

test('aucune haftara spéciale en double ni identique à l’ordinaire', () => {
    for (let i = 0; i < 54; i++) {
        const sp = H.specialsFor(data, i, of);
        const keys = sp.map(s => JSON.stringify(s.haftara));
        assert.strictEqual(new Set(keys).size, keys.length);
        const reg = H.regular(data, i);
        if (reg) assert.ok(!keys.includes(JSON.stringify({ a: reg.a, s: reg.s })));
    }
});
