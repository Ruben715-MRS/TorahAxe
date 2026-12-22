'use strict';
const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/dictDisplayCore.js');

const KEYS = ['train', 'pos', 'level', 'ref'];

test('par défaut tout est affiché', () => {
    assert.deepStrictEqual(D.parse(null, KEYS), { train: true, pos: true, level: true, ref: true });
    assert.deepStrictEqual(D.parse('', KEYS), D.defaults(KEYS));
    assert.deepStrictEqual(D.hiddenKeys(D.defaults(KEYS), KEYS), []);
});

test('on garde seulement ce qui est caché, et on le relit', () => {
    const state = D.defaults(KEYS);
    state.pos = false;
    state.ref = false;
    const raw = D.serialize(state, KEYS);
    assert.strictEqual(raw, '{"pos":false,"ref":false}');
    assert.deepStrictEqual(D.parse(raw, KEYS), state);
    assert.deepStrictEqual(D.hiddenKeys(D.parse(raw, KEYS), KEYS), ['pos', 'ref']);
});

test('une valeur abîmée ou inattendue revient à l\'affichage complet', () => {
    ['{pas du json', 'null', '[1,2]', '"texte"', '42', '{"pos":"non"}', '{"pos":0}'].forEach(raw => {
        assert.deepStrictEqual(D.parse(raw, KEYS), D.defaults(KEYS), raw);
    });
});

test('affichage compact : seulement quand plus aucun élément de fiche n\'est affiché', () => {
    const cards = ['pos', 'level', 'ref'];
    const state = D.defaults(KEYS);
    assert.strictEqual(D.isCompact(state, cards), false);
    state.pos = false; state.level = false;
    assert.strictEqual(D.isCompact(state, cards), false);
    state.ref = false;
    assert.strictEqual(D.isCompact(state, cards), true);
    state.train = true;   // un réglage d'écran ne compte pas
    assert.strictEqual(D.isCompact(state, cards), true);
    assert.strictEqual(D.isCompact(state, []), false);
});

test('les clés inconnues sont ignorées, et une clé ajoutée plus tard est affichée', () => {
    assert.deepStrictEqual(D.parse('{"disparue":false,"pos":false}', KEYS), { train: true, pos: false, level: true, ref: true });
    assert.deepStrictEqual(D.parse('{"pos":false}', KEYS.concat('nouvelle')), { train: true, pos: false, level: true, ref: true, nouvelle: true });
    assert.strictEqual(D.serialize(D.defaults(KEYS), KEYS), '{}');
});

test('« Tout masquer » : chaque clé est cachée, l\'affichage devient compact et se relit tel quel', () => {
    const keys = ['filters', 'translit', 'pos'];
    const state = D.none(keys);
    assert.deepStrictEqual(D.hiddenKeys(state, keys), keys);
    assert.strictEqual(D.isCompact(state, ['translit', 'pos']), true);
    assert.deepStrictEqual(D.parse(D.serialize(state, keys), keys), state);
});
