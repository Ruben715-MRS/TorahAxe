// Le Tikoun 'Hatsot : ce qui se dit selon la nuit, et l'heure (js/hatsotCore.js).
const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/hatsotCore.js');
const S = require('../js/siddurCore.js');
const CY = require('../js/calendarYearCore.js');
const Z = require('../js/zmanimCore.js');
const PARIS = Z.normalizePlace({ name: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', elevation: 35 });
const JERUSALEM = Z.normalizePlace({ name: 'Jérusalem', lat: 31.778, lon: 35.235, tz: 'Asia/Jerusalem', elevation: 750 });

const said = (year, month, day, o) => {
    o = o || {};
    const p = H.plan({ ctx: S.contextFor(CY.hebrewToFixed(year, month, day), !!o.israel, {}), at: o.at, personal: o.personal });
    return (p.rahel ? 'R' : '') + (p.lea ? 'L' : '') + ':' + p.why;
};

test('les nuits de l’année 5787', () => {
    const cases = [
        ['Tevet', 13, 'RL:usual'], ['Tamuz', 18, 'RL:usual'], ['Av', 8, 'RL:usual'],
        ['Av', 9, 'R:av9'],
        ['Tevet', 16, ':shabbat'],
        ['Tishri', 1, ':shabbat'], ['Tishri', 2, ':yomtov'], ['Tishri', 5, 'L:aseret'], ['Tishri', 9, 'L:aseret'], ['Tishri', 10, ':yomtov'], ['Tishri', 12, 'L:tichri'],
        ['Tishri', 18, 'L:souccot'], ['Tishri', 27, 'L:tichri'],
        ['Kislev', 26, 'L:tahanoun'], ['Nisan', 5, 'L:tahanoun'], ['Nisan', 14, 'L:tahanoun'], ['Nisan', 18, ':pessah'],
        ['Iyar', 5, 'L:omer'], ['Sivan', 3, 'L:omer'], ['Sivan', 9, 'L:tahanoun'], ['Sivan', 15, 'RL:usual'], ['Av', 15, 'L:tahanoun']
    ];
    cases.forEach(([m, d, want]) => assert.strictEqual(said(5787, m, d), want, d + ' ' + m));
});

test('9 Av un Chabbat : rien cette nuit-là, Ra’hel la nuit du jeûne reporté', () => {
    const y = [5785, 5786, 5787, 5788, 5789, 5790, 5791, 5792].find(k => S.contextFor(CY.hebrewToFixed(k, 'Av', 9), false, {}).flags.shabbat);
    assert.ok(y);
    assert.strictEqual(said(y, 'Av', 9), ':shabbat');
    assert.strictEqual(said(y, 'Av', 10), 'R:av9');
});

test('la chemita : en Israël seulement ; le deuil et les fêtes privées ôtent Ra’hel', () => {
    assert.ok(H.isShemita(5782) && H.isShemita(5789) && !H.isShemita(5787));
    assert.strictEqual(said(5789, 'Tamuz', 18, { israel: true }).split(':')[0], 'L');
    assert.strictEqual(said(5789, 'Tamuz', 18), 'RL:usual');
    assert.strictEqual(said(5787, 'Tevet', 13, { personal: true }), 'L:personal');
    assert.strictEqual(said(5787, 'Av', 9, { personal: true }), 'R:av9');
});

test('après le molad du mois qui vient : Léa seul, avec le passage d’Eloul à Tichri et d’Adar à Adar II', () => {
    const molad = Z.moladOf(5787, 'Shevat');
    assert.strictEqual(H.nextMolad({ year: 5787, month: 'Tevet', day: 29 }), molad);
    assert.strictEqual(said(5787, 'Tevet', 28, { at: molad - 1 }), 'RL:usual');
    assert.strictEqual(said(5787, 'Tevet', 28, { at: molad }), 'L:molad');
    assert.strictEqual(H.nextMolad({ year: 5786, month: 'Elul', day: 29 }), Z.moladOf(5787, 'Tishri'));
    const leap = 5787;      // 5787 est embolismique
    assert.strictEqual(H.nextMolad({ year: leap, month: 'Adar', day: 29 }), Z.moladOf(leap, 'AdarII'));
});

test('la nuit : le même jour hébraïque avant et après minuit, l’heure de ’Hatsot à l’aube', () => {
    const want = CY.gregorianToFixed(2026, 12, 23);
    const evening = H.night(PARIS, Date.UTC(2026, 11, 22, 20, 0), {});      // 21 h
    const middle = H.night(PARIS, Date.UTC(2026, 11, 23, 1, 0), {});        // 2 h
    const noon = H.night(PARIS, Date.UTC(2026, 11, 22, 12, 0), {});         // 13 h : la nuit qui vient
    [evening, middle, noon].forEach(n => { assert.strictEqual(n.fixed, want); assert.strictEqual(n.start, evening.start); assert.strictEqual(n.end, evening.end); });
    assert.strictEqual(evening.now, false);
    assert.strictEqual(middle.now, true);
    assert.ok(evening.start < evening.end);
    assert.strictEqual(H.night(PARIS, evening.end, {}).now, false);
    // À Jérusalem, l'hiver, 'Hatsot laïla tombe avant minuit : c'est déjà l'heure à 23 h 50.
    const j = H.night(JERUSALEM, Date.UTC(2026, 10, 10, 21, 50), {});
    assert.ok(j.now);
    assert.strictEqual(j.fixed, CY.gregorianToFixed(2026, 11, 11));
});

test('sans lieu : le jour hébraïque de la nuit, sans heures ; sans aube (été, très au nord) : pas proposé', () => {
    const f = h => H.night(null, 0, {}, { year: 2026, month: 12, day: 22, hour: h });
    assert.deepStrictEqual(f(2), { fixed: CY.gregorianToFixed(2026, 12, 22), start: null, end: null, now: false });
    assert.strictEqual(f(21).fixed, CY.gregorianToFixed(2026, 12, 23));
    const oslo = Z.normalizePlace({ name: 'Oslo', lat: 59.91, lon: 10.75, tz: 'Europe/Oslo', elevation: 10 });
    const n = H.night(oslo, Date.UTC(2027, 5, 21, 0, 0), {});
    assert.strictEqual(n.fixed, CY.gregorianToFixed(2027, 6, 21));
    assert.strictEqual(n.end, null);
    assert.strictEqual(n.now, false);
});

test('l’après-midi des Trois Semaines : du 18 Tamouz au 8 Av, entre midi et le coucher', () => {
    const at = (month, day, hourUtc) => {
        const fixed = CY.hebrewToFixed(5787, month, day);
        const ms = (fixed - CY.gregorianToFixed(1970, 1, 1)) * 86400000 + hourUtc * 3600000, x = new Date(ms);
        return H.afternoon(S.contextFor(fixed, false, {}), Z.zmanim(PARIS, x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), {}), ms);
    };
    assert.strictEqual(at('Tamuz', 20, 13), true);
    assert.strictEqual(at('Tamuz', 20, 9), false);
    assert.strictEqual(at('Tamuz', 20, 21), false);
    assert.strictEqual(at('Tamuz', 10, 13), false);
    assert.strictEqual(at('Av', 1, 13), false);
    assert.strictEqual(at('Av', 9, 13), false);
});
