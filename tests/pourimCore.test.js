const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/pourimCore.js');
const CY = require('../js/calendarYearCore.js');
const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);

test('Pourim 5787 (23 mars 2027) : la veille, le jour, rien après', () => {
    assert.deepStrictEqual(P.state({ fixed: fx(2027, 3, 22), israel: false }), { phase: 'eve', fixed: fx(2027, 3, 23), year: 5787, jerusalem: false, meshoulash: false });
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 23), israel: false }).phase, 'day');
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 24), israel: false }), null);
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 20), israel: false }), null);
});

test('Pourim 5788 (dimanche 12 mars 2028) : la veille est le Chabbat, le jeûne d’Esther avancé au jeudi', () => {
    assert.strictEqual(P.state({ fixed: fx(2028, 3, 11), israel: false }).phase, 'eve');
    assert.strictEqual(P.state({ fixed: fx(2028, 3, 9), israel: false }), null);
});

test('les coches : seulement celles de l’année, et la progression', () => {
    const saved = { year: 5787, done: { meguila_soir: true, michloah: true, inconnu: true } };
    assert.deepStrictEqual(P.doneOf(saved, 5787), { meguila_soir: true, michloah: true });
    assert.deepStrictEqual(P.doneOf(saved, 5788), {});
    assert.deepStrictEqual(P.progress(P.doneOf(saved, 5787)), { n: 2, total: 5, ratio: 0.4 });
});

test('Jérusalem : Chouchan Pourim, le 15 Adar (24 mars 2027)', () => {
    assert.strictEqual(P.state({ fixed: fx(2027, 3, 23), israel: true, jerusalem: true }).phase, 'eve');
    const s = P.state({ fixed: fx(2027, 3, 24), israel: true, jerusalem: true });
    assert.deepStrictEqual([s.phase, s.jerusalem, s.meshoulash], ['day', true, false]);
});

test('Jérusalem, Pourim méchoulach (15 Adar 5785 = samedi 15 mars 2025) : du vendredi au dimanche', () => {
    assert.strictEqual(P.state({ fixed: fx(2025, 3, 13), israel: true, jerusalem: true }).phase, 'eve');
    ['14', '15', '16'].forEach(d => {
        const s = P.state({ fixed: fx(2025, 3, +d), israel: true, jerusalem: true });
        assert.deepStrictEqual([s.phase, s.meshoulash], ['day', true], d);
    });
    assert.strictEqual(P.state({ fixed: fx(2025, 3, 17), israel: true, jerusalem: true }), null);
});

test('Siddour et lecture de la Torah : à Jérusalem, Pourim (Al hanissim, Vayavo Amalek) le 15 Adar', () => {
    const S = require('../js/siddurCore.js');
    const R = require('../js/torahReadingCore.js');
    const d14 = fx(2027, 3, 23), d15 = fx(2027, 3, 24);
    assert.strictEqual(S.contextFor(d14, true).flags.purim, true);
    assert.strictEqual(S.contextFor(d15, true).flags.purim, false);
    assert.strictEqual(S.contextFor(d14, true, { jerusalem: true }).flags.purim, false);
    assert.strictEqual(S.contextFor(d15, true, { jerusalem: true }).flags.purim, true);
    // Le réglage ne compte qu'en Israël.
    assert.strictEqual(S.contextFor(d14, false, { jerusalem: true }).flags.purim, true);
    assert.strictEqual(R.readingFor(d15, true, { jerusalem: true }).kind, 'purim');
    assert.notStrictEqual(R.readingFor(d14, true, { jerusalem: true }).kind, 'purim');
});
