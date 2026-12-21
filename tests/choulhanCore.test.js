// Le Choul'han Aroukh (js/choulhanCore.js) : parties, simanim, Rema, Michna Broura rangée par se'if.
const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/choulhanCore.js');

const index = { chunk: 20, parts: [{ id: 'orah-haim', fr: 'Ora’h ’Haïm', he: 'אורח חיים', seifim: new Array(45).fill(3), mb: true }, { id: 'even-haezer', fr: 'Even HaEzer', he: 'אבן העזר', seifim: [2, 2], mb: false }] };

test('une partie, son nombre de simanim, un siman valide', () => {
    const p = C.part(index, 'orah-haim');
    assert.strictEqual(C.simanCount(p), 45);
    assert.strictEqual(C.part(index, 'inconnue'), null);
    assert.strictEqual(C.clampSiman(p, 12), 12);
    assert.strictEqual(C.clampSiman(p, 0), 1);
    assert.strictEqual(C.clampSiman(p, 46), 1);
    assert.strictEqual(C.clampSiman(p, 'x'), 1);
});

test('les paquets de fichiers : 20 simanim chacun', () => {
    assert.strictEqual(C.fileOf(index, 'orah-haim', 1, false), 'orah-haim-0');
    assert.strictEqual(C.fileOf(index, 'orah-haim', 20, false), 'orah-haim-0');
    assert.strictEqual(C.fileOf(index, 'orah-haim', 21, false), 'orah-haim-1');
    assert.strictEqual(C.fileOf(index, 'orah-haim', 45, true), 'mb-2');
});

test('les simanim voisins et les groupes du sommaire', () => {
    const p = C.part(index, 'orah-haim');
    assert.strictEqual(C.step(p, 1, -1), null);
    assert.strictEqual(C.step(p, 45, 1), null);
    assert.strictEqual(C.step(p, 10, 1), 11);
    assert.deepStrictEqual(C.groups(p), [{ from: 1, to: 45 }]);
    assert.deepStrictEqual(C.groups({ seifim: new Array(250).fill(1) }).map(g => [g.from, g.to]), [[1, 100], [101, 200], [201, 250]]);
});

test('le Rema : les morceaux de rang impair', () => {
    const seif = ['Le Mehaber.', 'הגה : le Rema.', 'Encore le Mehaber.'];
    assert.deepStrictEqual(C.remaOf(seif), ['הגה : le Rema.']);
    assert.strictEqual(C.hasRema(seif), true);
    assert.strictEqual(C.hasRema(['Seul.']), false);
    assert.strictEqual(C.hasRema(['', 'Rema seul']), true);
    assert.strictEqual(C.plain(['a', '', 'b']), 'a b');
});

test('la Michna Broura rangée par se\'if, sans jamais sortir du siman', () => {
    const out = C.mbBySeif(['(א) un', '(ב) deux', '(ג) trois', '(ד) quatre'], [0, 0, 1, 9], 2);
    assert.strictEqual(out.length, 2);
    assert.deepStrictEqual(out[0].map(x => x.n), [1, 2]);
    assert.deepStrictEqual(out[1].map(x => x.n), [3, 4]);   // 9 > dernier se'if : rattaché au dernier
    assert.deepStrictEqual(C.mbBySeif([], [], 3), [[], [], []]);
});

test('les chiffres hébreux des simanim', () => {
    assert.strictEqual(C.hebrewNumber(1), 'א');
    assert.strictEqual(C.hebrewNumber(15), 'טו');
    assert.strictEqual(C.hebrewNumber(16), 'טז');
    assert.strictEqual(C.hebrewNumber(250), 'רנ');
    assert.strictEqual(C.hebrewNumber(697), 'תרצז');
});
