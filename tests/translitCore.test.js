const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/translitCore.js');
const a = require('../data/siddur/hanouka-allumage.json');
const plain = h => h.replace(/<[^>]*>/g, '');

test('phonétique : les bénédictions de l\'allumage', () => {
    assert.strictEqual(T.transliterate(a.segments[3]), "Baroukh ata Adonaï, élohénou mélékh haolam, achér kidéchanou bémitsvotav, vétsivanou léhadlik nér 'hanouka:");
    assert.ok(/^Baroukh ata Adonaï, élohénou mélékh haolam, chéassa nissim laavoténou/.test(T.transliterate(a.segments[4])));
    assert.ok(/chéhé'héyanou vékiyémanou véhiguianou lazéman hazé/.test(T.transliterate(a.segments[6])));
});

test('phonétique : le Nom divin se lit Adonaï, le « s » entre voyelles se double, pas de balises ni de voyelles oubliées', () => {
    assert.strictEqual(T.transliterate('לַיהוָה'), 'La-Adonaï');
    assert.strictEqual(T.transliterate('נִסִּים'), 'Nissim');
    for (let i = 3; i <= 9; i += 1) {
        const out = T.transliterate(a.segments[i]);
        assert.ok(out.length > 20 && !/[<>א-ת]/.test(out), 'segment ' + i);
    }
    assert.strictEqual(T.transliterate(''), '');
    assert.ok(plain(a.segments[9]).length > 100);
});
