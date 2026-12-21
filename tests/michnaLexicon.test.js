'use strict';
// Le dictionnaire au toucher de la Michna (js/michnaLexiconCore.js) : le dictionnaire biblique d'abord, puis celui de la Guémara et le glossaire du Siddour.
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/michnaLexiconCore.js');
const L = require('../js/lexiconCore.js');

const first = word => { const r = M.lookup(word); return r && r.direct.length ? r.direct[0] : null; };

test('Michna : חַיָּבִין (écriture défective de la Michna) est connu', () => {
    const e = first('חַיָּבִין');
    assert.ok(e, 'le mot doit avoir une fiche');
    assert.ok(e.fr.indexOf('tenu') >= 0, e.fr.join(', '));
    assert.strictEqual(e.gemara, true);
    for (const w of ['חַיָּב', 'חַיָּבִים', 'וְחַיָּבִין', 'שֶׁחַיָּב']) assert.ok(first(w), w);
});

test('Michna : un mot que le dictionnaire biblique connaît garde sa fiche biblique', () => {
    ['אֶת', 'עַד', 'אָמַר', 'בָּנָיו'].forEach(w => {
        const bib = L.lookup(w);
        assert.ok(bib.direct.length, w);
        assert.deepStrictEqual(M.lookup(w).direct.map(e => e.he), bib.direct.map(e => e.he), w);
    });
});

test('Michna : les entrées de la Guémara ont la forme d\'une fiche (he, tr, fr, cat)', () => {
    ['חַיָּבִין', 'פָּטוּר', 'פְּטוּרִין'].forEach(w => {
        const e = first(w);
        if (!e) return;
        assert.ok(e.he && e.tr && e.fr.length, w);
        if (e.gemara) assert.ok(e.cat, w);
    });
});

test('Michna : un mot inconnu partout garde la réponse du dictionnaire biblique (jamais de plantage)', () => {
    assert.doesNotThrow(() => M.lookup('אבגדהוזחטי'));
    assert.strictEqual(M.lookup(''), null);
});

test('Michna : le squelette ne sert que pour un mot d\'au moins trois lettres', () => {
    assert.strictEqual(M.skeleton('חיבינ'), 'חבנ');
    assert.deepStrictEqual(M.own('בו'), []);
});
