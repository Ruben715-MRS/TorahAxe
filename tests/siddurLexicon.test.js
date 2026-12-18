'use strict';
// Le glossaire du Siddour (js/siddurLexiconData.js, js/siddurLexiconCore.js) : format des entrées, homographes voulus, et sens donnés aux mots touchés.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurLexiconCore.js');
const L = require('../js/lexiconCore.js');

const first = word => { const r = S.lookup(word); return r && r.direct.length ? r.direct[0].fr[0] : null; };

test('glossaire : chaque entrée est complète', () => {
    assert.ok(S.ENTRIES.length > 900);
    S.ENTRIES.forEach(e => {
        assert.ok(e.he && e.tr && e.pos && e.fr.length && e.forms.length, JSON.stringify(e));
        e.forms.forEach(f => assert.match(f, /^[א-ת]{2,}$/, e.he + ' : forme « ' + f + ' »'));
        assert.strictEqual(L.normalizeHebrew(e.he).length > 0, true, e.he);
    });
});

test('glossaire : une forme dans deux entrées n\'est permise que pour deux mots différents (homographes)', () => {
    const by = {};
    S.ENTRIES.forEach(e => e.forms.forEach(f => (by[f] = by[f] || []).push(e)));
    Object.keys(by).forEach(f => {
        const hes = by[f].map(e => e.he + ' ' + e.fr[0]);
        assert.strictEqual(new Set(hes).size, hes.length, 'forme ' + f + ' en double : ' + hes.join(' | '));
    });
    const amim = S.lookup('וְעִם').direct.map(e => e.fr[0]);
    assert.deepStrictEqual(amim, ['avec', 'peuple']);
});

test('glossaire : le sens dans la prière, pas un homographe du dictionnaire biblique', () => {
    assert.strictEqual(first('בַּעֲגָלָא'), 'rapidement');                // et non « veau »
    assert.strictEqual(first('שְׁכִינָה'), 'la Présence divine (Chekhina)');
    assert.strictEqual(first('אַתָּה'), 'toi');                           // et non « venir »
    assert.strictEqual(first('בָּרוּךְ'), 'béni');                         // et non le prénom Baroukh
    assert.strictEqual(first('הַשָּׁבוּעוֹת'), 'la fête de Chavouot');
    assert.strictEqual(first('מַעֲרָבִית'), 'occidentale (de l\'ouest)');   // pas « מ » + עַרְבִית
});

test('glossaire : les préfixes sont retirés seulement si le reste est une forme du glossaire', () => {
    assert.strictEqual(first('וּרְפוּאָה'), 'guérison');
    assert.strictEqual(first('וּבְיוֹמֵיכוֹן'), 'vos jours');
    assert.strictEqual(first('דְּקֻדְשָׁא'), 'le Saint (Dieu)');
    assert.deepStrictEqual(S.variants('ובלבב'), ['ובלבב', 'בלבב', 'לבב', 'בב']);
    assert.deepStrictEqual(S.variants('שלום'), ['שלום', 'לום', 'ום']);   // ש puis ל : deux préfixes possibles
    assert.strictEqual(first('מֶלֶךְ'), 'roi');                            // un mot biblique entier ne perd pas son « מ »
    assert.strictEqual(S.own('שִׁירָתָא')[0].fr[0], 'chants');
});

test('glossaire : un mot qu\'il ne connaît pas va au dictionnaire biblique, avec le « ד » araméen retiré au besoin', () => {
    assert.strictEqual(first('מֶלֶךְ'), 'roi');
    assert.strictEqual(first('דְּהוּא'), 'il');                            // דְּ + הוּא (glossaire)
    assert.ok(S.lookup('דְּאַבְרָהָם').direct.some(e => /Abraham/.test(e.fr[0])));
});
