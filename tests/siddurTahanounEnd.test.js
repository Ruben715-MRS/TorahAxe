const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siddurCore.js');

// Un jour sans Tahanoun, le Vidouï et le Tahanoun (jusqu'au Kaddich qui suit) ne se disent pas : on les saute, le Kaddich reste.
const bares = file => require('../data/siddur/' + file).segments.map(h => S.stripNiqqud(S.plain(S.parse(h))).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ').trim());

const CASES = [
    // [fichier, indice du Kaddich, début attendu de ce segment, début du segment précédent (la fin du Tahanoun)]
    ['minha-vidoui.json', 10, /^ואומר החזן קדיש/, /^זכר רחמיך/],
    ['ashkenaz/minha-vidoui.json', 74, /^קדיש שלם/, /^ואנחנו לא נדע/],
    ['habad/minha-vidoui.json', 12, /^הש.?ץ אומר קדיש שלם/, /^ואנחנו לא נדע/],
    ['chacharit-vidoui.json', 11, /^יתגדל ויתקדש/, /^בימים שני וחמישי אין אומרים/],
    ['ashkenaz/chacharit-vidoui.json', 96, /^חצי קדיש$/, /^ואנחנו לא נדע/],
    ['habad/chacharit-vidoui.json', 34, /^הש.?ץ אומר חצי קדיש/, /^ואנחנו לא נדע/]
];

CASES.forEach(([file, at, kaddich, before]) => {
    test('Vidouï et Tahanoun : ' + file + ' s\'arrête au Kaddich (segment ' + at + ')', () => {
        const b = bares(file);
        assert.strictEqual(S.tahanounEnd(b), at);
        assert.match(b[at], kaddich);
        assert.match(b[at - 1], before);
    });
});

test('Vidouï et Tahanoun : pas de Kaddich reconnu, pas de coupure', () => {
    assert.strictEqual(S.tahanounEnd(['אשרי יושבי ביתך', 'הללויה']), -1);
    assert.strictEqual(S.tahanounEnd([]), -1);
});
