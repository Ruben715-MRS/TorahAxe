// Les pièces et billets de « Ma boîte » (js/tsedakaCoins.js) : une liste complète par monnaie, et un dessin valable pour chacun.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/tsedakaCoins.js');
const T = require('../js/tsedakaCore.js');

test('chaque monnaie proposée a ses huit pièces et billets, par valeur croissante', () => {
    assert.deepEqual(T.CURRENCIES.map(c => c[0]).sort(), Object.keys(C.SETS).sort());
    T.CURRENCIES.forEach(([code, , name]) => {
        const list = T.coins(code), values = list.map(c => c.value);
        assert.ok(name, code);
        assert.equal(list.length, 8, code);
        assert.deepEqual(values, [...new Set(values)].sort((a, b) => a - b), code);
        list.forEach(c => { assert.ok(c.name && c.label, code); assert.ok(c.width >= 45 && c.width <= 76, code + ' ' + c.value); });
        assert.deepEqual(T.quickCoins(code).map(c => c.value), C.quick(code), code + ' : la feuille du Siddour');
        assert.equal(C.quick(code).length, 5, code);
    });
    assert.deepEqual(T.coins('MAD').map(c => c.label), ['10 c', '20 c', '½ DH', '1 DH', '5 DH', '10 DH', '20 DH', '50 DH'].map(s => s.replace(' ', '\u00a0')));
});

test('chaque dessin est complet : motif connu, nombres valables, valeur écrite', () => {
    Object.keys(C.SETS).forEach(code => C.list(code).forEach(c => {
        const where = code + ' ' + c.value, art = C.draw(c);
        assert.ok(c.motif === 'stars' || C.MOTIFS[c.motif], where + ' : ' + c.motif);
        assert.doesNotMatch(JSON.stringify(art), /NaN|null|undefined/, where);
        assert.deepEqual(art.nodes.filter(n => n[0] === 'text').map(n => n[2]), [c.label], where);
        if (c.note) assert.match(c.color, /^#[0-9a-f]{6}$/, where);
    }));
    assert.ok(C.draw({ metal: 'silver', label: '' }).nodes.length, 'une pièce inconnue se dessine quand même');
});
