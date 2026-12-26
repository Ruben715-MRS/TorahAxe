const test = require('node:test');
const assert = require('node:assert');
const Art = require('../js/basketGameArt.js');
const Bless = require('../js/blessGameCore.js');

const asked = Bless.ORDER.flatMap(b => Bless.ASKED[b]);

test('dessins : chaque aliment posé a le sien, et aucun dessin n\'est orphelin', () => {
    assert.deepStrictEqual(asked.filter(n => !Art.has(n)), []);
    assert.deepStrictEqual(Art.names.filter(n => !asked.includes(n)), []);
});

test('dessins : des SVG bien formés, légers', () => {
    let total = 0;
    asked.forEach(name => {
        const svg = Art.svg(name);
        assert.ok(svg.startsWith('<svg xmlns=') && svg.endsWith('</svg>'), name);
        assert.ok(!/NaN|undefined|script|href=/.test(svg), name);
        total += svg.length;
    });
    assert.ok(total < 200000, String(total));
    assert.strictEqual(Art.svg('inconnu'), '');
});

test('dessins : les quadrupèdes ont le dessin de la viande', () => {
    ['Agneau', 'Bœuf', 'Veau'].forEach(n => assert.strictEqual(Art.svg(n), Art.svg('Viande'), n));
});
