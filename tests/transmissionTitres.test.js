'use strict';
const test = require('node:test');
const assert = require('node:assert');
const TC = require('../js/transmissionCore.js');

test('fullName : les personnes de la Hassidout reçoivent « Rabbi » / « רבי » dans la fiche', () => {
    const n = TC.fullName(TC.byId('nahman'));
    assert.strictEqual(n.fr, 'Rabbi Nahman de Breslev (Bratslav)');
    assert.strictEqual(n.he, 'רבי נחמן מברסלב');
});

test('fullName : les exceptions gardent leur forme exacte', () => {
    assert.strictEqual(TC.fullName(TC.byId('moche')).fr, 'Moché Rabbénou');
    assert.strictEqual(TC.fullName(TC.byId('menahem_mendel_schneerson')).fr.indexOf('Rabbi Menahem'), -1);
});

test('fullName : un sage dont le nom porte déjà son titre n’est pas doublé', () => {
    TC.SAGES.filter(p => !p.hass).forEach(p => {
        const n = TC.fullName(p);
        if (p.id !== 'moche') { assert.strictEqual(n.fr, p.fr); assert.strictEqual(n.he, p.he); }
    });
    TC.SAGES.filter(p => p.hass).forEach(p => assert.ok(!/^Rabbi Rabbi/.test(TC.fullName(p).fr)));
});
