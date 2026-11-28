const test = require('node:test');
const assert = require('node:assert');
const Gem = require('../js/gematriaCore.js');
const Ex = require('../js/gematriaExamples.js');

const total = text => Gem.compute(text, 'standard').total;

test('exemples : identifiants uniques, thèmes connus, champs présents', () => {
    const ids = new Set();
    const themes = new Set(Ex.THEMES.map(t => t.id));
    Ex.LIST.forEach(ex => {
        assert.ok(!ids.has(ex.id), 'doublon : ' + ex.id);
        ids.add(ex.id);
        assert.ok(themes.has(ex.theme), ex.id + ' : thème inconnu');
        assert.ok(['single', 'equal', 'sum'].includes(ex.kind), ex.id + ' : genre inconnu');
        assert.ok(ex.title && ex.note && ex.words.length, ex.id + ' : champ manquant');
        ex.words.forEach(w => assert.ok(w.he && w.tr && w.fr, ex.id + ' : mot incomplet'));
    });
    Ex.THEMES.forEach(th => assert.ok(Ex.LIST.some(ex => ex.theme === th.id), th.id + ' : thème vide'));
});

test('exemples : chaque valeur annoncée est celle du calcul (mispar hekhrakhi)', () => {
    Ex.LIST.forEach(ex => {
        const w = ex.words.map(x => x.he);
        if (ex.kind === 'sum') {
            const left = w.slice(0, -1).reduce((n, h) => n + total(h), 0);
            assert.strictEqual(left, ex.value, ex.id + ' : somme');
            assert.strictEqual(total(w[w.length - 1]), ex.value, ex.id + ' : résultat');
        } else {
            w.forEach(h => assert.strictEqual(total(h), ex.value, ex.id + ' : ' + h));
        }
    });
});

test('exemples : les valeurs célèbres', () => {
    const v = id => Ex.LIST.find(e => e.id === id).value;
    assert.strictEqual(v('chai'), 18);
    assert.strictEqual(v('tetragramme'), 26);
    assert.strictEqual(v('torah-611'), 611);
    assert.strictEqual(v('emet'), 441);
    assert.strictEqual(Math.sqrt(v('emet')), 21);
    assert.strictEqual(v('eliezer'), 318);
    assert.strictEqual(v('nahash-machiah'), 358);
    assert.strictEqual(v('av-em-yeled'), 44);
    assert.strictEqual(total('אחד') + total('אהבה'), total('יהוה'));   // 13 + 13 = 26
});
