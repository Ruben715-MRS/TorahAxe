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

test('les quatre mondes du Chabbat et des fêtes : chacun devant son passage', () => {
    const places = {
        'birkhot-hachahar': /^לפי הרב עובדיה יוסף/,
        'chabbat-ch-pessoukei': /^ברוך שאמר והיה העולם/,
        'chabbat-ch-chema': /^ברוך אתה יהוה.*יוצר אור/,
        'chabbat-ch-amida': /^אדני ?, שפתי תפתח/,
        'regalim-amida': /^אדני ?, שפתי תפתח/
    };
    assert.deepStrictEqual(Object.keys(S.SHABBAT_WORLDS).sort(), Object.keys(places).sort());
    Object.keys(places).forEach(id => {
        const segments = require('../data/siddur/' + id + '.json').segments;
        assert.match(bare(segments[S.SHABBAT_WORLDS[id].at]), places[id], id);
    });
});

test('les quatre mondes : ni les bénédictions du matin ni l\'Amida des fêtes hors d\'un Chaharit de Chabbat ou de fête', () => {
    ['birkhot-hachahar', 'regalim-amida'].forEach(id => {
        assert.strictEqual(S.worldFor(id, ['modeh-ani', id, 'chacharit-debut']), null);
        assert.strictEqual(S.worldFor(id, ['chabbat-arvit-chema', id]), null);
        assert.ok(S.worldFor(id, ['chabbat-ch-psaumes', id]));
    });
});
