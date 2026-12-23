// Fautes déjà corrigées dans le français du Siddour, qui ne doivent pas revenir : articles mal contractés, élisions oubliées, balises ou mots anglais affichés.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'data', 'siddur');
const RITES = ['', 'ashkenaz', 'habad'];
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const jsonIn = dir => fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json').map(f => path.join(dir, f));

const FAUTES = [
    /(?<![\p{L}-])[Ll]e officiant/u, /(?<!\p{L})du officiant/u, /(?<!\p{L})un règle(?!\p{L})/u,
    /à cause de les? /u,
    /(?<!\p{L})[Dd]e [AEIOUÉÈÊÂÎ]\p{Ll}/u,          // « de Isaac »
    /(?<!\p{L})[Ll]orsque [AEIOUÉÈÊÂÎ]\p{Ll}/u      // « lorsque Aaron »
];

test('Le français du Siddour ne contient plus les fautes d\'élision et de contraction corrigées', () => {
    const found = [];
    RITES.forEach(r => jsonIn(path.join(ROOT, r, 'fr')).forEach(f => {
        const t = read(f).t || {};
        Object.keys(t).forEach(k => FAUTES.forEach(re => {
            const m = re.exec(t[k][1]);
            if (m) found.push(path.relative(ROOT, f) + '#' + k + ' : ' + t[k][1].slice(Math.max(0, m.index - 20), m.index + 30));
        }));
    }));
    assert.deepStrictEqual(found, []);
});

test('Le texte hébreu du Siddour n\'a que des balises connues du lecteur, et aucun mot anglais', () => {
    const found = [];
    RITES.forEach(r => jsonIn(path.join(ROOT, r)).forEach(f => {
        (read(f).segments || []).forEach((s, i) => {
            const bad = s.replace(/<\/?(?:b|small|big|br)\s*\/?>/gi, '').match(/<\/?[a-z]+|\b(?:outside|of Israel|the)\b/i);
            if (bad) found.push(path.relative(ROOT, f) + '#' + i + ' : ' + bad[0]);
        });
    }));
    assert.deepStrictEqual(found, []);
});
