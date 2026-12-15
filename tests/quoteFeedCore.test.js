const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/quoteFeedCore.js');
const Q = require('../js/quoteOfDayCore.js');
const H = require('../js/hebrewCalendarCore.js');

const all = require('../data/citations.json').citations;
const day = (y, m, d) => { const g = H.hebrewToGregorian(y, m, d); return { fixed: g.fixed, h: H.hebrewFromFixed(g.fixed) }; };
const D = day(5787, 'Kislev', 20);

test('le fil : la citation du jour d\'abord, 7 citations, sans doublon', () => {
    const f = F.feed(D.fixed, all, D.h);
    assert.strictEqual(f.length, F.DEFAULT_SIZE);
    assert.strictEqual(f[0].id, Q.pick(D.fixed, all, D.h).id);
    assert.strictEqual(new Set(f.map(c => c.id)).size, f.length);
});

test('le fil ne dépend que du jour : même jour, même fil ; autre jour, autre fil', () => {
    const a = F.feed(D.fixed, all, D.h).map(c => c.id);
    assert.deepStrictEqual(F.feed(D.fixed, all, D.h).map(c => c.id), a);
    const next = day(5787, 'Kislev', 21);
    assert.notDeepStrictEqual(F.feed(next.fixed, all, next.h).map(c => c.id), a);
});

test('la taille se règle ; une taille absurde retombe sur 7', () => {
    assert.strictEqual(F.feed(D.fixed, all, D.h, { size: 3 }).length, 3);
    assert.strictEqual(F.feed(D.fixed, all, D.h, { size: 0 }).length, F.DEFAULT_SIZE);
    assert.strictEqual(F.feed(D.fixed, all, D.h, { size: 100000 }).length <= all.length, true);
});

test('un thème : seulement ses citations ; la citation du jour n\'y est que si elle l\'a', () => {
    const f = F.feed(D.fixed, all, D.h, { theme: 'paix' });
    assert.ok(f.length > 0);
    f.forEach(c => assert.ok(c.themes.includes('paix')));
    const day0 = Q.pick(D.fixed, all, D.h);
    if (!day0.themes.includes('paix')) assert.notStrictEqual(f[0].id, day0.id);
});

test('les citations de saison n\'apparaissent qu\'en saison', () => {
    const seasonal = all.filter(c => c.quand);
    assert.ok(seasonal.length > 0);
    // un jour de plein hiver : aucune citation dont la saison n'est pas arrivée
    const f = F.feed(D.fixed, all, D.h, { size: 1000 });
    f.forEach(c => { if (c.quand) assert.ok(Q.inSeason(c, D.h), c.id); });
});

test('données invalides : fil vide', () => {
    assert.deepStrictEqual(F.feed(NaN, all, D.h), []);
    assert.deepStrictEqual(F.feed(D.fixed, null, D.h), []);
    assert.deepStrictEqual(F.feed(D.fixed, [], D.h), []);
});

test('themes : les plus fournis d\'abord, au moins 5 citations', () => {
    const t = F.themes(all);
    assert.ok(t.length > 0 && t.length <= 8);
    for (let i = 1; i < t.length; i++) assert.ok(t[i - 1].count >= t[i].count);
    t.forEach(x => assert.ok(x.count >= 5));
    assert.deepStrictEqual(F.themes([{ themes: ['a'] }], 1, 8), [{ theme: 'a', count: 1 }]);
});
