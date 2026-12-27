const test = require('node:test');
const assert = require('node:assert');
const shabbat = require('../data/torah/shabbat.json');
const parashot = require('../data/torah/parashot.json').parashot;
const haftarot = require('../data/torah/haftarot.json');

// Le lecteur du Tanakh affiche une double paracha d'après ces données (js/app/tanakh.js, tanakhHere) : elles doivent couvrir les deux parachiot, sans trou.
test('parachiot doubles : sept montées qui se suivent, de la première paracha à la fin de la seconde', () => {
    const firsts = Object.keys(shabbat.doubles).map(Number);
    assert.strictEqual(firsts.length, 7);
    firsts.forEach(gi => {
        const a = parashot[gi], b = parashot[gi + 1], ranges = shabbat.doubles[gi];
        assert.strictEqual(a.book, b.book);
        assert.strictEqual(ranges.length, 8);
        assert.deepStrictEqual(ranges[0].slice(0, 2), [a.c, a.v]);
        for (let i = 1; i < 7; i++) {
            const [, , pc, pv] = ranges[i - 1], [c, v] = ranges[i];
            assert.ok((c === pc && v === pv + 1) || (c === pc + 1 && v === 1), `paracha ${gi}, montée ${i + 1}`);
        }
        const next = parashot[gi + 2];
        if (next && next.book === a.book) {
            const [, , c, v] = ranges[6];
            assert.ok((next.c === c && next.v === v + 1) || (next.c === c + 1 && next.v === 1), `paracha ${gi} : fin`);
        }
        assert.ok(haftarot.combined[gi + '-' + (gi + 1)], `paracha ${gi} : haftara`);
    });
});
