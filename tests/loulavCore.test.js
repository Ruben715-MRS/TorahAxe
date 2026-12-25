const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/loulavCore.js');
const Siddur = require('../js/siddurCore.js');

const compass = dirs => dirs.map(d => L.bearing(d, 90) === null ? d : { 0: 'N', 90: 'E', 180: 'S', 270: 'O' }[L.bearing(d, 90)]);

test('Face à l’est : l’ordre ashkénaze et celui de l’Arizal (séfarade, \'Habad)', () => {
    assert.deepStrictEqual(compass(L.order('ashkenaze')), ['E', 'S', 'O', 'N', 'up', 'down']);
    assert.deepStrictEqual(compass(L.order('sefarade')), ['S', 'N', 'E', 'up', 'down', 'O']);
    assert.deepStrictEqual(L.order('habad'), L.order('sefarade'));
});

test('Hodou : un mot, une direction ; Ana : deux directions par mot', () => {
    for (const rite of ['ashkenaze', 'sefarade', 'habad']) {
        const hodu = L.steps('hodu', rite), ana = L.steps('ana', rite);
        assert.strictEqual(hodu.length, 6);
        assert.deepStrictEqual(hodu.flatMap(s => s.dirs), L.order(rite));
        assert.strictEqual(ana.length, 3);
        assert.ok(ana.every(s => s.dirs.length === 2));
        assert.deepStrictEqual(ana.flatMap(s => s.dirs), L.order(rite));
    }
});

test('Les versets reconnus dans les trois Siddourim', () => {
    const fs = require('fs'), path = require('path');
    // comme sdBare (js/app/siddur.js) : les voyelles ET le trait d'union tombent
    const bare = s => Siddur.stripNiqqud(s.replace(/<[^>]+>/g, '')).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ');
    for (const file of ['hm-hallel.json', 'habad/hm-hallel.json', 'ashkenaz/rh-hallel.json']) {
        const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'siddur', file), 'utf8'));
        const found = d.segments.flatMap(s => L.versesIn(bare(s)));
        assert.deepStrictEqual([...new Set(found)].sort(), ['ana', 'hodu'], file);
        // « Hodou » au début et à la fin du Hallel (un seul bloc au début et à la fin pour le livre ashkénaze)
        if (!file.startsWith('ashkenaz')) assert.ok(found.filter(v => v === 'hodu').length >= 2, file);
    }
    assert.deepStrictEqual(L.versesIn('יאמר נא ישראל כי לעולם חסדו'), []);
});

test('Verset guidé : six gestes, et le Nom ne porte aucun mouvement', () => {
    for (const rite of ['ashkenaze', 'sefarade', 'habad']) {
        for (const verse of ['hodu', 'ana']) {
            assert.deepStrictEqual(L.moves(verse, rite).map(m => m.dir), L.order(rite), verse);
            const tokens = L.verseTokens(verse, rite);
            assert.strictEqual(tokens.filter(t => t.word === null).length, 1);
            assert.deepStrictEqual(tokens.filter(t => t.word !== null).map(t => t.he), L.steps(verse, rite).map(s => s.he));
        }
    }
});
