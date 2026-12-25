const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/hebrewCalendarCore.js');
const Y = require('../js/calendarYearCore.js');
const S = require('../js/souccotCore.js');

test('Souccot 5787 en diaspora : veille, jours, Chemini Atséret, Sim\'hat Torah', () => {
    const first = Y.hebrewToFixed(5787, 'Tishri', 15);
    assert.strictEqual(S.state({ fixed: first - 2 }), null);
    assert.strictEqual(S.state({ fixed: first - 1 }).phase, 'eve');
    const kinds = [];
    for (let i = 0; i < 9; i++) kinds.push(S.state({ fixed: first + i }).kind);
    assert.deepStrictEqual(kinds, ['yt', 'yt', 'hm', 'hm', 'hm', 'hm', 'hr', 'chemini', 'simhat']);
    assert.strictEqual(S.state({ fixed: first + 9 }), null);
    assert.strictEqual(S.state({ fixed: first }).tonight, 'second');
    assert.strictEqual(S.state({ fixed: first + 6 }).tonight, 'chemini');
    assert.strictEqual(S.state({ fixed: first + 7 }).tonight, 'simhat');
    assert.strictEqual(S.state({ fixed: first + 8 }).simhat, true);
    assert.strictEqual(S.state({ fixed: first + 3 }).oushpiz, 3);
});

test('En Israël : un seul jour de fête, Chemini Atséret est Sim\'hat Torah', () => {
    const first = Y.hebrewToFixed(5787, 'Tishri', 15);
    assert.strictEqual(S.state({ fixed: first + 1, israel: true }).kind, 'hm');
    const ch = S.state({ fixed: first + 7, israel: true });
    assert.strictEqual(ch.kind, 'chemini');
    assert.strictEqual(ch.simhat, true);
    assert.strictEqual(S.state({ fixed: first + 8, israel: true }), null);
    assert.strictEqual(S.state({ fixed: first, israel: true }).tonight, null);
});

test('Pas de loulav le Chabbat ; Érouv tavchilin quand la fête précède un Chabbat', () => {
    for (let year = 5780; year < 5800; year++) {
        const first = Y.hebrewToFixed(year, 'Tishri', 15);
        assert.ok([1, 2, 4, 6].includes(C.weekdayOf(first)), 'année ' + year);
        for (let i = 0; i < 7; i++) {
            const s = S.state({ fixed: first + i });
            assert.strictEqual(s.loulav, C.weekdayOf(first + i) !== 6);
        }
        // diaspora : 15 un jeudi → 16 vendredi → érouv la veille ; idem pour Chemini Atséret (même jour de la semaine), érouv à Hocha'ana Rabba
        const thu = C.weekdayOf(first) === 4;
        assert.strictEqual(S.state({ fixed: first - 1 }).eruv, thu);
        assert.strictEqual(S.state({ fixed: first + 6 }).eruv, thu);
        assert.strictEqual(S.state({ fixed: first - 1, israel: true }).eruv, false);
    }
});

test('Souccot dure sept jours ; Chemini Atséret a sa propre jauge', () => {
    const first = Y.hebrewToFixed(5787, 'Tishri', 15);
    const hm = S.state({ fixed: first + 2 });
    assert.deepStrictEqual([hm.ringDay, hm.ringTotal, hm.last], [3, 7, first + 6]);
    assert.deepStrictEqual([S.state({ fixed: first + 7 }).ringDay, S.state({ fixed: first + 7 }).ringTotal], [1, 2]);
    assert.deepStrictEqual([S.state({ fixed: first + 8 }).ringDay, S.state({ fixed: first + 8 }).last], [2, first + 8]);
    assert.strictEqual(S.state({ fixed: first + 7, israel: true }).ringTotal, 1);
    assert.strictEqual(S.state({ fixed: first - 1 }).last, first + 6);
});
