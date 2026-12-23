'use strict';
// Les quatre mondes de Cha'harit : chaque titre doit rester devant le bon passage du livre, même si les données sont régénérées.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurCore.js');

const bare = h => S.stripNiqqud(S.plain(S.parse(h))).replace(/\s+/g, ' ').trim();
const PLACES = {
    'chacharit-debut': /^אלהינו ואלהי אבותינו ?, זכרנו/,
    'chacharit-pessoukei': /^ברוך שאמר והיה העולם/,
    'chacharit-chema': /^ברוך אתה יהוה.*יוצר אור/,
    'chacharit-amida': /^אדני ?, שפתי תפתח/,
    'chacharit-achre': /^יהי חסדך/,
    'chacharit-beit-yaakov': /^בימים שאין אומרים תחנון/,
    'chacharit-qave': /^קוה אל יהוה/
};

test('les quatre mondes : sept titres, chacun devant son passage', () => {
    assert.deepStrictEqual(Object.keys(S.WORLDS), Object.keys(PLACES));
    Object.keys(PLACES).forEach(id => {
        const segments = require('../data/siddur/' + id + '.json').segments;
        assert.match(bare(segments[S.WORLDS[id].at]), PLACES[id], id);
    });
});

test('les quatre mondes : titres en majuscules', () => {
    Object.values(S.WORLDS).forEach(w => assert.strictEqual(w.title, w.title.toUpperCase()));
});
