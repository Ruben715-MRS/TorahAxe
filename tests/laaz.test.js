const test = require('node:test');
const assert = require('node:assert');
const LaazCore = require('../js/laazCore.js');

const BOOKS = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'].map(id => ({
    id, laaz: require('../data/tanakh/laaz-' + id + '.json'), rashi: require('../data/tanakh/rashi-' + id + '.json'),
}));

test("chaque la'az rattaché se retrouve, une seule fois, dans son commentaire de Rachi", () => {
    for (const { id, laaz, rashi } of BOOKS) {
        for (const e of laaz.entries) {
            const where = id + ' ' + e.n;
            assert.ok(e.mot && e.ancien && e.sens, where);
            if (!e.a) continue;
            assert.ok(!e.a.includes('<'), where);
            assert.strictEqual(rashi.chapters[e.c - 1][e.v - 1][e.k].split(e.a).length, 2, where);
        }
    }
});

test('le découpage rend le texte entier et isole chaque mot', () => {
    for (const { id, laaz, rashi } of BOOKS) {
        for (const e of laaz.entries.filter(x => x.a)) {
            const text = rashi.chapters[e.c - 1][e.v - 1][e.k];
            const here = LaazCore.forComment(laaz, e.c, e.v, e.k);
            const parts = LaazCore.split(text, here);
            assert.strictEqual(parts.map(p => p.text).join(''), text);
            assert.strictEqual(parts.filter(p => p.entry).length, here.length, id + ' ' + e.n);
        }
    }
});
