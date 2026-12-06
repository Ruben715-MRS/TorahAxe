'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/pessahCore.js');
const CY = require('../js/calendarYearCore.js');

const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);

test("Pessa'h 2027 (veille un mercredi) : bédika mardi soir, veille, 8 jours en diaspora", () => {
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 19), israel: false }), null);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 20), israel: false }).phase, 'bedika');
    const erev = P.state({ fixed: fx(2027, 4, 21), israel: false });
    assert.strictEqual(erev.phase, 'erev');
    assert.strictEqual(erev.seder, 1);
    assert.strictEqual(erev.shabbatEve, false);
    const d1 = P.state({ fixed: fx(2027, 4, 22), israel: false });
    assert.deepStrictEqual([d1.phase, d1.day, d1.total, d1.yomTov, d1.seder], ['day', 1, 8, true, 2]);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 24), israel: false }).yomTov, false);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 29), israel: false }).day, 8);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 30), israel: false }), null);
});

test("En Israël : 7 jours, un seul Séder, le 2e jour est 'Hol hamoèd", () => {
    const d1 = P.state({ fixed: fx(2027, 4, 22), israel: true });
    assert.deepStrictEqual([d1.total, d1.seder, d1.yomTov], [7, 0, true]);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 23), israel: true }).yomTov, false);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 28), israel: true }).yomTov, true);
    assert.strictEqual(P.state({ fixed: fx(2027, 4, 29), israel: true }), null);
});

test("Veille un Chabbat (2025) : bédika jeudi, biour vendredi", () => {
    assert.strictEqual(P.state({ fixed: fx(2025, 4, 10), israel: false }).phase, 'bedika');
    const burn = P.state({ fixed: fx(2025, 4, 11), israel: false });
    assert.strictEqual(burn.phase, 'burn');
    assert.strictEqual(burn.shabbatEve, true);
    assert.strictEqual(P.state({ fixed: fx(2025, 4, 12), israel: false }).phase, 'erev');
    assert.strictEqual(P.state({ fixed: fx(2025, 4, 9), israel: false }), null);
});

test("Usage des heures du 'hamets selon le rite", () => {
    assert.strictEqual(P.hametsUsage('sefarade'), 'ovadia');
    assert.strictEqual(P.hametsUsage('ashkenaze'), 'posen');
    assert.strictEqual(P.hametsUsage('habad'), 'habad');
});

test("Coches : par année, et chaque Séder à part", () => {
    const saved = { year: 5787, hamets: { bedika: true, x: true }, seder: { 1: { kadech: true, karpas: true }, 2: { kadech: true } } };
    assert.deepStrictEqual(P.hametsDone(saved, 5787), { bedika: true });
    assert.deepStrictEqual(P.hametsDone(saved, 5788), {});
    assert.deepStrictEqual(P.sederDone(saved, 5787, 1), { kadech: true, karpas: true });
    assert.deepStrictEqual(P.sederDone(saved, 5787, 2), { kadech: true });
    const p = P.progress(P.sederDone(saved, 5787, 1), P.SEDER);
    assert.deepStrictEqual([p.n, p.total], [2, 15]);
});
