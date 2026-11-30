const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/torahReadingCore.js');
const Sedra = require('../js/sedraCore.js');
const CY = require('../js/calendarYearCore.js');
const data = require('../data/torah/weekday.json');
const F = (y, m, d) => CY.gregorianToFixed(y, m, d);

test('les données : 54 parachiot de trois montées, et les jours particuliers', () => {
    assert.strictEqual(data.parashot.length, 54);
    data.parashot.forEach(p => assert.strictEqual(p.a.length, 3));
    assert.deepStrictEqual(data.parashot[0].a[0], [1, 1, 1, 5]);       // Béréchit : 1, 1-5
    assert.strictEqual(data.special.rc.a.length, 4);
    assert.deepStrictEqual(data.special.fast.a[0], [32, 11, 32, 14]);
});

test('lundi et jeudi : le début de la paracha du Chabbat qui vient', () => {
    const thu = R.readingFor(F(2026, 11, 19), false);
    assert.strictEqual(thu.kind, 'parasha');
    assert.strictEqual(thu.parasha, Sedra.parashaOfShabbat(F(2026, 11, 21), false)[0]);
    assert.strictEqual(R.readingFor(F(2026, 11, 18), false).kind, 'none');            // mercredi
    assert.strictEqual(R.nextReading(F(2026, 11, 18), false).fixed, F(2026, 11, 19));
    assert.strictEqual(R.aliyot(thu, data).length, 3);
});

test('les jours particuliers remplacent la lecture de la paracha', () => {
    assert.strictEqual(R.readingFor(F(2026, 11, 11), false).kind, 'rc');               // 1er Kislev 5787
    assert.strictEqual(R.readingFor(F(2026, 12, 7), false).kind, 'hanukkah');
    assert.strictEqual(R.readingFor(F(2026, 12, 20), false).kind, 'fast');             // 10 Tevet
    assert.strictEqual(R.readingFor(F(2027, 3, 23), false).kind, 'purim');
    assert.strictEqual(R.aliyot({ kind: 'hanukkah', day: 2 }, data), null);   // sans les lectures spéciales : rien
});

test('Hanouka : le jour (1 à 8) et les Nessiim de chaque jour, d\'après special-readings.json', () => {
    const special = require('../data/torah/special-readings.json');
    assert.strictEqual(R.readingFor(F(2026, 12, 5), false).kind, 'none');   // 25 Kislev 5787, 1er jour, un samedi : pas de lecture de semaine
    const d2 = R.readingFor(F(2026, 12, 6), false);                         // dimanche 26 Kislev : 2e jour
    assert.deepStrictEqual([d2.kind, d2.day, d2.rc], ['hanukkah', 2, false]);
    const a2 = R.aliyot(d2, data, special);
    assert.strictEqual(a2.length, 3);
    assert.deepStrictEqual(a2[0], { book: 4, c1: 7, v1: 18, c2: 7, v2: 20 });
    assert.strictEqual(R.readingFor(F(2026, 12, 12), false).kind, 'none');  // le 8e jour tombe un samedi
    assert.deepStrictEqual(R.aliyot({ kind: 'hanukkah', day: 8, rc: false }, data, special)[2], { book: 4, c1: 7, v1: 60, c2: 8, v2: 4 });   // le 8e jour va jusqu'en Nombres 8:4
});

test('Hanouka et Roch \'Hodech : trois montées de Roch \'Hodech, puis les Nessiim du jour dans le second Séfer Torah', () => {
    const special = require('../data/torah/special-readings.json');
    const d6 = R.readingFor(F(2026, 12, 10), false);                        // 30 Kislev 5787 : 6e jour, Roch 'Hodech
    assert.strictEqual(d6.day, 6);
    const a = R.aliyot(d6, data, special);
    assert.strictEqual(a.length, 4);
    assert.strictEqual(a[0].c1, 28);                                        // les sacrifices de Roch 'Hodech
    assert.deepStrictEqual(a[3], { book: 4, c1: 7, v1: 42, c2: 7, v2: 47 });
    for (let n = 1; n <= 8; n++) assert.ok(special.items.some(it => it.id === R.hanukkahItemId({ day: n, rc: false })), 'jour ' + n);
    // Kislev de 30 jours (5787) : le 7e jour est le 1er Tévet, Roch 'Hodech aussi.
    const d7 = R.readingFor(F(2026, 12, 11), false);
    assert.deepStrictEqual([d7.day, d7.rc], [7, true]);
    assert.strictEqual(R.hanukkahItemId(d7), 'hanouca-7-rh');
    assert.strictEqual(R.aliyot(d7, data, special).length, 4);
    assert.strictEqual(R.hanukkahItemId({ day: 7, rc: false }), 'hanouca-7');
});
