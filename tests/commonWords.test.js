'use strict';
// Les mots courants du Talmud et de la Michna, reconnus par leurs voyelles (js/commonWordsCore.js) : un homographe ne prend plus la place du mot touché.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../js/commonWordsCore.js');
const T = require('../js/talmudCore.js');
const G = require('../js/gemaraCore.js');
const L = require('../js/lexiconCore.js');
const M = require('../js/michnaLexiconCore.js');

const guemara = w => T.lookup(G, L.normalizeHebrew, w, C).direct.map(e => e.fr[0]);

test('chaque ligne est complète, et chaque écriture mène à une seule fiche', () => {
    C.ENTRIES.forEach(e => {
        assert.ok(e.he && e.tr && e.pos && e.fr.length && e.fr.every(Boolean), e.he);
        e.forms.forEach(f => assert.deepStrictEqual(C.whole(f), [e], f));
    });
});

test('les homographes sont séparés par leurs voyelles', () => {
    const want = {
        'אֶת': /complément/, 'אַתְּ': /toi/, 'עַל': /^sur/, 'עַד': /jusqu/, 'עֵד': /témoin/, 'אֵין': /il n’y a pas/, 'אִין': /oui/, 'שֵׁם': /^nom/, 'שָׁם': /^là/,
        'אִם': /^si/, 'אֵם': /mère/, 'עִם': /avec/, 'עַם': /peuple/, 'רָבָא': /Rava/, 'שִׁמְעוֹן': /Chimon/, 'הוּנָא': /Houna/, 'לוֹמַר': /dire/, 'אַחֵר': /autre/
    };
    Object.keys(want).forEach(w => {
        assert.match(guemara(w)[0], want[w], w);
        assert.match(M.lookup(w).direct[0].fr[0], want[w], 'Michna ' + w);
    });
    assert.ok(!guemara('אֶת').some(x => /toi/.test(x)));
});

test('un préfixe collé est retiré seulement si sa voyelle est celle d\'un préfixe', () => {
    assert.match(guemara('וְאֶת')[0], /complément/);
    assert.match(guemara('שֶׁאֵין')[0], /il n’y a pas/);
    assert.match(guemara('וְעַל')[0], /^sur/);
    assert.strictEqual(guemara('וְהָכִי')[0], 'ainsi');   // וְ + הָכִי, pas וְהָ + כִּי
    assert.deepStrictEqual(C.peeled('שִׁמְעוֹן'), []);
    assert.ok(!guemara('שְׁלֹשָׁה').includes('agneau'));
    assert.ok(!guemara('זָכָר').includes('souvenir'));
});

test('sans voyelles : la lecture la plus fréquente d\'abord, les autres ensuite', () => {
    const r = guemara('את');
    assert.match(r[0], /complément/);
    assert.ok(r.some(x => /toi/.test(x)));
    assert.match(guemara('על')[0], /^sur/);
    assert.ok(T.lookup(G, L.normalizeHebrew, 'מ״ט', C).abbr.length);   // un sigle reste un sigle
});

test('la page de Vilna, affichée sans voyelles, retrouve le mot vocalisé', () => {
    const page = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/talmud/berakhot.json'), 'utf8')).pages[0];
    const tok = T.dafTokens(page)[2];
    assert.strictEqual(tok.t, 'את');
    assert.match(guemara(T.vocalWord('את', tok.v, 0))[0], /complément/);
    assert.strictEqual(T.vocalWord('עד', 'עֵד אֶחָד <b>עַד</b> כָּאן', 2), 'עַד');
    assert.strictEqual(T.vocalWord('עד', 'עֵד אֶחָד עַד כָּאן', 0), 'עֵד');
    assert.strictEqual(T.vocalWord('זר', 'עֵד', 0), 'זר');
    assert.strictEqual(T.countWords('עֵד אֶחָד, עַד'), 3);
});

test('dictionnaire hébreu : à rang égal, les voyelles du mot touché décident', () => {
    assert.match(L.lookup('אַל').direct[0].fr[0], /ne… pas/);
    assert.strictEqual(L.lookup('אֵל').direct[0].fr[0], 'Dieu');
    assert.strictEqual(L.lookup('הָאֵל').direct[0].fr[0], 'Dieu');
    assert.strictEqual(L.lookup('אֶל').direct[0].fr[0], 'vers');
    assert.match(L.lookup('עִם').direct[0].fr[0], /avec/);
    assert.match(L.lookup('עַם').direct[0].fr[0], /peuple/);
});
