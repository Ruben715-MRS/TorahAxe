const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/hilloulotCore.js');

test('nom court : surnom connu, sinon le nom sans parenthèse', () => {
    assert.strictEqual(H.shortName('Rabbi Moché ben Maïmon (Rambam, Maïmonide)'), 'Rambam');
    assert.strictEqual(H.shortName("Rabbi Israël Abou'hatsira (le Baba Salé)"), 'Baba Salé');
    assert.strictEqual(H.shortName('Rabbénou Tam (Yaakov ben Méïr)'), 'Rabbénou Tam');
    assert.strictEqual(H.shortName('Rabbi Yossef Dov Soloveitchik (le Rav)'), 'Rabbi Yossef Dov Soloveitchik');
});

test('bandeau : des noms entiers puis « +n »', () => {
    const list = [{ fr: 'A' }, { fr: 'B' }, { fr: 'C' }];
    assert.strictEqual(H.bannerNames(list, 3), 'A, B, C');
    assert.strictEqual(H.bannerNames(list, 1), 'A +2');
});

test('bandeau : le jour, ce soir à défaut, la nuit après le coucher, rien sinon', () => {
    const a = [{ fr: 'A' }], b = [{ fr: 'B' }];
    assert.strictEqual(H.banner(a, b, false).when, 'today');
    assert.strictEqual(H.banner([], b, false).when, 'tonight');
    assert.strictEqual(H.banner(a, b, true).entries, b);
    assert.strictEqual(H.banner(a, [], true), null);
    assert.strictEqual(H.banner([], [], false), null);
});

test('bandeau : après la sortie des étoiles, la nuit en cours et jamais le lendemain soir', () => {
    const a = [{ fr: 'A' }], b = [{ fr: 'B' }];
    assert.strictEqual(H.banner([], b, false, true), null);
    assert.deepStrictEqual(H.banner(a, b, false, true), { when: 'evening', entries: a });
});

test('fiche des tombeaux et réglage', () => {
    const kev = [{ id: 'x', hilId: 'rashi' }, { id: 'y', hilId: null }];
    assert.strictEqual(H.kevarimId({ id: 'rashi' }, kev), 'x');
    assert.strictEqual(H.kevarimId({ id: 'kev-y' }, kev), 'y');
    assert.strictEqual(H.kevarimId({ id: 'z' }, kev), '');
    assert.strictEqual(H.place(null), 'top');
    assert.strictEqual(H.place('hidden'), 'hidden');
});
