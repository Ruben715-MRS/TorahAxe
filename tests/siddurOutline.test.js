// Le sommaire des Séli'hot séfarades (js/siddurOutlineData.js) : les repères tombent sur les bons passages.
const test = require('node:test');
const assert = require('node:assert');
const O = require('../js/siddurOutlineData.js');
const segments = require('../data/siddur/selihot-generales.json').segments;
const bare = s => s.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '');
const parts = O.of('selihot-generales', segments);

test('les parties se suivent, du premier segment à la fin, sans nom en double', () => {
    assert.strictEqual(parts[0].at, 0);
    parts.forEach((p, i) => { if (i) assert.ok(p.at > parts[i - 1].at, p.fr); });
    assert.ok(parts[parts.length - 1].at < segments.length);
    assert.strictEqual(new Set(parts.map(p => p.fr)).size, parts.length);
});

test('chaque nom français correspond aux premiers mots hébreux', () => {
    const at = fr => bare(parts.find(p => p.fr === fr).he);
    const expected = {
        'Achré': 'אשרי יושבי', 'Chévet Yéhouda': 'שבט יהודה', 'El mélekh yochev': 'אל מלך יושב', 'Vidouï': 'אנא', 'Chéma Israël': 'שמע ישראל',
        'Anénou': 'עננו אבינו', 'Adon hasséli\'hot': 'אדון הסליחות', 'Lédavid élékha': 'לדוד אליך', 'Avinou malkénou': 'אבינו מלכנו',
        'Chomer Israël': 'שומר ישראל', 'Kaddich': 'יתגדל ויתקדש', 'Chir hamaalot mimaamakim': 'שיר המעלות ממעמקים'
    };
    Object.keys(expected).forEach(fr => assert.strictEqual(at(fr), expected[fr]));
    parts.forEach(p => assert.ok(p.he && !/יהוה/.test(bare(p.he)), p.fr));
});

test('« dix jours » : dit dans le sommaire si et seulement si le texte le dit au même endroit', () => {
    parts.forEach(p => assert.strictEqual(/dix jours/.test(p.note), /^\(?בעשרת ימי תשובה/.test(bare(segments[p.at].replace(/<[^>]+>/g, ''))), p.fr));
});

test('texte modifié ou section sans sommaire : rien', () => {
    assert.deepStrictEqual(O.of('selihot-generales', segments.slice(1)), []);
    assert.deepStrictEqual(O.of('deuil', []), []);
});
