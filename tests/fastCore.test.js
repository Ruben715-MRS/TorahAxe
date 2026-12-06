const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/fastCore.js');
const CY = require('../js/calendarYearCore.js');
const fx = (y, m, d) => CY.gregorianToFixed(y, m, d);

// Des horaires fictifs, relatifs au jour : aube 6 h, coucher 17 h, fin du jeûne 17 h 30 (en heures depuis l'origine du jour `fixed`).
const H = 3600e3;
const base = fixed => fixed * 24 * H;
const zm = fixed => ({ alot: base(fixed) + 6 * H, shkia: base(fixed) + 17 * H, fastEnd: base(fixed) + 17.5 * H, candles: base(fixed) + 16.75 * H, havdalah: base(fixed) + 17.75 * H });
const at = (fixed, hours) => base(fixed) + hours * H;

test('jour ordinaire : pas de jeûne', () => {
    assert.strictEqual(F.state({ fixed: fx(2026, 12, 7), israel: false, now: at(fx(2026, 12, 7), 12), zmanimOf: zm }), null);
});

test('10 Tévet 5787 (20 décembre 2026) : veille, avant l’aube, pendant, après', () => {
    const d = fx(2026, 12, 20);
    const eve = F.state({ fixed: d - 1, israel: false, now: at(d - 1, 20), zmanimOf: zm });
    assert.deepStrictEqual([eve.id, eve.phase, eve.progress], ['tevet10', 'eve', 0]);
    assert.strictEqual(eve.start, at(d, 6));
    assert.strictEqual(F.state({ fixed: d, israel: false, now: at(d, 3), zmanimOf: zm }).phase, 'before');
    const mid = F.state({ fixed: d, israel: false, now: at(d, 11.75), zmanimOf: zm });
    assert.strictEqual(mid.phase, 'during');
    assert.strictEqual(mid.progress, 0.5);
    assert.strictEqual(F.state({ fixed: d, israel: false, now: at(d, 18), zmanimOf: zm }).phase, 'after');
});

test('9 Av 5786 (23 juillet 2026) : commence au coucher du soleil la veille', () => {
    const d = fx(2026, 7, 23);
    const before = F.state({ fixed: d - 1, israel: false, now: at(d - 1, 16), zmanimOf: zm });
    assert.deepStrictEqual([before.id, before.phase, before.eveStart], ['tichabav', 'eve', true]);
    assert.strictEqual(before.start, at(d - 1, 17));
    assert.strictEqual(F.state({ fixed: d - 1, israel: false, now: at(d - 1, 21), zmanimOf: zm }).phase, 'during');
    assert.strictEqual(F.state({ fixed: d, israel: false, now: at(d, 12), zmanimOf: zm }).phase, 'during');
});

test('sans lieu : la phase vient du jour seul, sans horaires', () => {
    const d = fx(2026, 12, 20);
    const s = F.state({ fixed: d, israel: false, now: at(d, 3), zmanimOf: () => null });
    assert.deepStrictEqual([s.phase, s.start, s.end, s.progress], ['during', null, null, null]);
    assert.strictEqual(F.state({ fixed: d - 1, israel: false, now: 0 }).phase, 'eve');
});

test('Yom Kippour 5787 (21 septembre 2026) : de l’allumage des bougies la veille à la havdala', () => {
    const d = fx(2026, 9, 21);
    assert.strictEqual(F.fastOn(d, false).id, 'kippour');
    const eve = F.state({ fixed: d - 1, israel: false, now: at(d - 1, 12), zmanimOf: zm });
    assert.deepStrictEqual([eve.id, eve.phase, eve.eveStart, eve.start, eve.end], ['kippour', 'eve', true, at(d - 1, 16.75), at(d, 17.75)]);
    assert.strictEqual(F.state({ fixed: d - 1, israel: false, now: at(d - 1, 16.8), zmanimOf: zm }).phase, 'during');
    assert.strictEqual(F.state({ fixed: d, israel: false, now: at(d, 17.6), zmanimOf: zm }).phase, 'during');
    assert.strictEqual(F.state({ fixed: d, israel: false, now: at(d, 17.8), zmanimOf: zm }).phase, 'after');
});

test('les autres fêtes de la Torah ne sont pas des jeûnes', () => {
    assert.strictEqual(F.fastOn(fx(2026, 9, 12), false), null);   // 1 Tichri 5787
});
