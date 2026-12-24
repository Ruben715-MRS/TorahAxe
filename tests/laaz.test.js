const test = require('node:test');
const assert = require('node:assert');
const LaazCore = require('../js/laazCore.js');
const laaz = require('../data/tanakh/laaz-genesis.json');
const rashi = require('../data/tanakh/rashi-genesis.json');

test("chaque la'az se retrouve, une seule fois, dans son commentaire de Rachi", () => {
    for (const e of laaz.entries) {
        assert.ok(e.mot && e.ancien && e.sens, String(e.n));
        if (!e.a) continue;
        const text = rashi.chapters[e.c - 1][e.v - 1][e.k];
        assert.strictEqual(text.split(e.a).length, 2, e.n + ' ' + e.c + ':' + e.v);
    }
    assert.strictEqual(laaz.entries.filter(e => !e.a).length, 1);
});

test('le découpage rend le texte entier et isole chaque mot', () => {
    for (const e of laaz.entries.filter(x => x.a)) {
        const text = rashi.chapters[e.c - 1][e.v - 1][e.k];
        const here = LaazCore.forComment(laaz, e.c, e.v, e.k);
        const parts = LaazCore.split(text, here);
        assert.strictEqual(parts.map(p => p.text).join(''), text);
        assert.strictEqual(parts.filter(p => p.entry).length, here.length, String(e.n));
    }
});
