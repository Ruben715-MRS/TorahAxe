// Le mot à mot de la Amida : sdJuxta(p, big) ne doit jamais recevoir l'index d'un forEach comme « big »
// (la conclusion « מלך עוזר ומושיע ומגן… » passait sur une seule ligne, plus large que l'écran).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const src = fs.readFileSync(__dirname + '/../js/app/siddur.js', 'utf8');

test('sdJuxta n\'est pas passé directement à forEach', () => {
    assert.ok(!/forEach\(\s*sdJuxta\s*\)/.test(src));
});

test('chaque mot en gras est rendu en bloc (espace justifié après le gras)', () => {
    assert.ok(/function sdBoldWords/.test(src) && /' sd-b1'/.test(src));
    const css = fs.readFileSync(__dirname + '/../css/style.css', 'utf8');
    assert.ok(/\.sd-seg strong\.sd-b1\s*\{\s*display:\s*inline-block/.test(css));
});
