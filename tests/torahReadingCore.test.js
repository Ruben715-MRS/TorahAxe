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
    assert.strictEqual(R.readingFor(F(2026, 12, 5), false).shabbat, true);  // 25 Kislev 5787, 1er jour, un samedi : la lecture de Chabbat Hanouka (test plus bas)
    const d2 = R.readingFor(F(2026, 12, 6), false);                         // dimanche 26 Kislev : 2e jour
    assert.deepStrictEqual([d2.kind, d2.day, d2.rc], ['hanukkah', 2, false]);
    const a2 = R.aliyot(d2, data, { special });
    assert.strictEqual(a2.length, 3);
    assert.deepStrictEqual(a2[0], { book: 4, c1: 7, v1: 18, c2: 7, v2: 20 });
    assert.deepStrictEqual(a2[1], { book: 4, c1: 7, v1: 21, c2: 7, v2: 23 });
    assert.deepStrictEqual(a2[2], { book: 4, c1: 7, v1: 18, c2: 7, v2: 23 });   // la 3e montée reprend les deux premières réunies (pas le passage du 3e jour)
    assert.strictEqual(R.readingFor(F(2026, 12, 12), false).shabbat, true); // le 8e jour tombe un samedi
    assert.deepStrictEqual(R.aliyot({ kind: 'hanukkah', day: 8, rc: false }, data, { special })[2], { book: 4, c1: 7, v1: 60, c2: 8, v2: 4 });   // le 8e jour va jusqu'en Nombres 8:4
});

test('Hanouka et Roch \'Hodech : trois montées de Roch \'Hodech, puis les Nessiim du jour dans le second Séfer Torah', () => {
    const special = require('../data/torah/special-readings.json');
    const d6 = R.readingFor(F(2026, 12, 10), false);                        // 30 Kislev 5787 : 6e jour, Roch 'Hodech
    assert.strictEqual(d6.day, 6);
    const a = R.aliyot(d6, data, { special });
    assert.strictEqual(a.length, 4);
    assert.strictEqual(a[0].c1, 28);                                        // les sacrifices de Roch 'Hodech
    assert.deepStrictEqual(a[3], { book: 4, c1: 7, v1: 42, c2: 7, v2: 47 });
    for (let n = 1; n <= 8; n++) assert.ok(special.items.some(it => it.id === R.hanukkahItemId({ day: n, rc: false })), 'jour ' + n);
    // Kislev de 30 jours (5787) : le 7e jour est le 1er Tévet, Roch 'Hodech aussi.
    const d7 = R.readingFor(F(2026, 12, 11), false);
    assert.deepStrictEqual([d7.day, d7.rc], [7, true]);
    assert.strictEqual(R.hanukkahItemId(d7), 'hanouca-7-rh');
    assert.strictEqual(R.aliyot(d7, data, { special }).length, 4);
    assert.strictEqual(R.hanukkahItemId({ day: 7, rc: false }), 'hanouca-7');
});

test('\'Hol HaMoèd : la lecture selon la fête, le lieu et le jour de la semaine où elle commence (data/torah/chol-hamoed.json)', () => {
    const chm = require('../data/torah/chol-hamoed.json');
    // Souccot 5787 (commence un samedi), diaspora : lundi 17 Tichri = 1er jour de 'Hol HaMoèd, Nombres 29:17-25, la 4e montée reprend le début.
    const d = R.readingFor(F(2026, 9, 28), false);
    assert.deepStrictEqual([d.kind, d.festival, d.day, d.dow15, d.israel], ['cholHamoed', 'sukkot', 17, 6, false]);
    const a = R.aliyot(d, data, { cholHamoed: chm });
    assert.deepStrictEqual(a.map(x => [x.c1, x.v1, x.c2, x.v2]), [[29, 17, 29, 19], [29, 20, 29, 22], [29, 23, 29, 25], [29, 17, 29, 22]]);
    // Même jour en Israël : le 17 Tichri est le 2e jour de 'Hol HaMoèd, Nombres 29:20-28.
    const il = R.aliyot(R.readingFor(F(2026, 9, 28), true), data, { cholHamoed: chm });
    assert.deepStrictEqual([il[0].c1, il[0].v1, il[2].c2, il[2].v2], [29, 20, 29, 28]);
    // Hoch'ana Rabba (vendredi 21 Tichri 5787) : Nombres 29:26-34.
    const hr = R.readingFor(F(2026, 10, 2), false);
    assert.strictEqual(hr.kind, 'cholHamoed');
    assert.deepStrictEqual(R.aliyot(hr, data, { cholHamoed: chm }).slice(0, 3).map(x => [x.c1, x.v1]), [[29, 26], [29, 29], [29, 32]]);
    // Pessah 5787 : dimanche 18 Nissan = 1er jour de 'Hol HaMoèd (diaspora) : Exode 13:1-16, puis dans le second Séfer Torah Nombres 28:19-25 (autre livre).
    const p = R.aliyot(R.readingFor(F(2027, 4, 25), false), data, { cholHamoed: chm });
    assert.deepStrictEqual(p.map(x => x.book), [2, 2, 2, 4]);
    assert.deepStrictEqual([p[0].c1, p[0].v1, p[2].c2, p[2].v2], [13, 1, 13, 16]);
    assert.deepStrictEqual([p[3].c1, p[3].v1, p[3].c2, p[3].v2], [28, 19, 28, 25]);
    // Sans les données : rien.
    assert.strictEqual(R.aliyot(d, data, {}), null);
});

test('\'Hol HaMoèd : chaque jour de \'Hol HaMoèd de 46 ans a sa lecture (3 ou 4 montées ; le Chabbat, 7 et le maftir)', () => {
    const chm = require('../data/torah/chol-hamoed.json');
    const HC = require('../js/hebrewCalendarCore.js');
    let n = 0;
    for (const israel of [false, true]) {
        for (let y = 5785; y <= 5830; y++) {
            const start = CY.hebrewToFixed(y, 'Tishri', 15), pesach = CY.hebrewToFixed(y, 'Nisan', 15);
            for (let d = 0; d < 7; d++) {
                for (const fixed of [start + d, pesach + d]) {
                    const r = R.readingFor(fixed, israel);
                    if (r.kind !== 'cholHamoed') continue;
                    const list = R.aliyot(r, data, { cholHamoed: chm });
                    assert.ok(list && (r.shabbat ? list.length === 8 : list.length >= 3 && list.length <= 4), JSON.stringify(r));
                    n++;
                }
            }
        }
    }
    assert.ok(n > 700, 'jours vérifiés : ' + n);
});

test('Chabbat \'Hol HaMoèd : sept montées d\'Exode 33:12-34:26, puis le maftir du jour (Israël et diaspora)', () => {
    const chm = require('../data/torah/chol-hamoed.json');
    // Pessah 5787 : samedi 17 Nissan (24 avril 2027). Maftir : Nombres 28:19-25.
    const p = R.readingFor(F(2027, 4, 24), false);
    assert.deepStrictEqual([p.kind, p.festival, p.shabbat], ['cholHamoed', 'pesach', true]);
    const a = R.aliyot(p, data, { cholHamoed: chm });
    assert.strictEqual(a.length, 8);
    assert.deepStrictEqual([a[0].c1, a[0].v1, a[6].c2, a[6].v2], [33, 12, 34, 26]);
    assert.deepStrictEqual([a[7].book, a[7].c1, a[7].v1, a[7].c2, a[7].v2], [4, 28, 19, 28, 25]);
    // Souccot 5786 : samedi 19 Tichri (11 octobre 2025). Maftir : diaspora 29:23-28, Israël 29:26-31 (le jour de Souccot n'est pas le même).
    const di = R.aliyot(R.readingFor(F(2025, 10, 11), false), data, { cholHamoed: chm });
    const il = R.aliyot(R.readingFor(F(2025, 10, 11), true), data, { cholHamoed: chm });
    assert.deepStrictEqual([di[7].v1, di[7].v2], [23, 28]);
    assert.deepStrictEqual([il[7].v1, il[7].v2], [26, 31]);
    // Un Chabbat ordinaire n'a toujours pas de lecture de semaine.
    assert.strictEqual(R.readingFor(F(2026, 11, 21), false).kind, 'none');
});

test('Chabbat Hanouka : la paracha en sept montées, puis les Nessiim du jour (data/torah/shabbat-hanouka.json)', () => {
    const sh = require('../data/torah/shabbat-hanouka.json');
    // Samedi 5 décembre 2026 : 25 Kislev, 1er jour, Vayéchev ; Nombres 7:1-17 en maftir.
    const d1 = R.readingFor(F(2026, 12, 5), false);
    assert.deepStrictEqual([d1.kind, d1.shabbat, d1.day, d1.rc], ['hanukkah', true, 1, false]);
    assert.strictEqual(d1.parasha, Sedra.parashaOfShabbat(F(2026, 12, 5), false)[0]);
    const a1 = R.aliyot(d1, data, { shabbatHanukkah: sh });
    assert.strictEqual(a1.length, 8);
    assert.deepStrictEqual([a1[0].book, a1[0].c1, a1[0].v1], [1, 37, 1]);
    assert.deepStrictEqual([a1[7].book, a1[7].c1, a1[7].v1, a1[7].c2, a1[7].v2], [4, 7, 1, 7, 17]);
    // Samedi 12 décembre 2026 : 8e jour, Mikets ; maftir Nombres 7:54-8:4.
    const d8 = R.readingFor(F(2026, 12, 12), false);
    assert.strictEqual(d8.day, 8);
    const a8 = R.aliyot(d8, data, { shabbatHanukkah: sh });
    assert.deepStrictEqual([a8[0].c1, a8[0].v1, a8[6].c2, a8[6].v2], [41, 1, 44, 17]);
    assert.deepStrictEqual([a8[7].c1, a8[7].v1, a8[7].c2, a8[7].v2], [7, 54, 8, 4]);
    // Chabbat Hanouka et Roch 'Hodech (30 Kislev 5800, 17 décembre 2039) : 7e montée = Nombres 28:9-15 (troisième Séfer Torah), puis les Nessiim du 6e jour.
    const rc = R.readingFor(F(2039, 12, 17), false);
    assert.deepStrictEqual([rc.day, rc.rc], [6, true]);
    const ar = R.aliyot(rc, data, { shabbatHanukkah: sh });
    assert.strictEqual(ar.length, 8);
    assert.deepStrictEqual([ar[6].book, ar[6].c1, ar[6].v1, ar[6].v2], [4, 28, 9, 15]);
    assert.deepStrictEqual([ar[7].c1, ar[7].v1, ar[7].c2, ar[7].v2], [7, 42, 7, 47]);
    // Sans les données : rien. Un jour de semaine de Hanouka garde sa lecture des Nessiim.
    assert.strictEqual(R.aliyot(d1, data, {}), null);
    assert.strictEqual(R.readingFor(F(2026, 12, 6), false).shabbat, undefined);
});

test('Chabbat Hanouka : chaque Chabbat de Hanouka de 46 ans a sa lecture (Israël et diaspora), avec la bonne paracha', () => {
    const sh = require('../data/torah/shabbat-hanouka.json');
    let n = 0;
    for (const israel of [false, true]) {
        for (let y = 5785; y <= 5830; y++) {
            const start = CY.hebrewToFixed(y, 'Kislev', 25);
            for (let d = 0; d < 8; d++) {
                const r = R.readingFor(start + d, israel);
                if (!r.shabbat) continue;
                const list = R.aliyot(r, data, { shabbatHanukkah: sh });
                assert.ok(list && list.length === 8, JSON.stringify(r));
                assert.ok(list[0].c1 === 37 || list[0].c1 === 41, 'Vayéchev (37) ou Mikets (41) : ' + list[0].c1);
                assert.strictEqual(r.parasha === Sedra.parashaOfShabbat(start + d, israel)[0], true);
                n++;
            }
        }
    }
    assert.ok(n >= 100, 'Chabbatot vérifiés : ' + n);
});

test('Yom Tov : la lecture de la Torah (Pessah, Chavouot, Souccot, Chémini Atséret, Sim\'hat Torah), Israël et diaspora', () => {
    const yt = require('../data/torah/yom-tov.json');
    const list = (y, m, d, il) => { const rd = R.readingFor(F(y, m, d), il); return [rd, R.aliyot(rd, data, { yomTov: yt })]; };
    // Pessah, jeudi 22 avril 2027 (15 Nissan) : Exode 12:21-51 en cinq montées, maftir Nombres 28:16-25.
    const [rp, p] = list(2027, 4, 22, false);
    assert.deepStrictEqual([rp.kind, rp.shabbat], ['yomTov', false]);
    assert.strictEqual(p.length, 6);
    assert.deepStrictEqual([p[0].c1, p[0].v1, p[4].c2, p[4].v2], [12, 21, 12, 51]);
    assert.deepStrictEqual([p[5].book, p[5].c1, p[5].v1, p[5].c2, p[5].v2, p[5].maftir], [4, 28, 16, 28, 25, true]);
    // 2e jour (diaspora) : Lévitique 22:26-23:44 ; en Israël, ce jour est 'Hol haMoed.
    assert.strictEqual(list(2027, 4, 23, false)[1][0].book, 3);
    assert.strictEqual(R.readingFor(F(2027, 4, 23), true).kind, 'cholHamoed');
    // Chabbat : sept montées et le maftir (Pessah 5786 tombait un jeudi ; Souccot 5787 un samedi).
    const [rs, s] = list(2026, 9, 26, false);
    assert.deepStrictEqual([rs.shabbat, s.length], [true, 8]);
    assert.strictEqual(s[7].maftir, true);
    // Chémini Atséret en diaspora : Deutéronome 14:22 ; Sim'hat Torah : Vézot haBérakha, Béréchit (Hatan Béréchit), maftir ; en Israël, un seul jour : celui de Sim'hat Torah.
    assert.strictEqual(list(2026, 10, 3, false)[1][0].c1, 14);
    const [, st] = list(2026, 10, 4, false);
    assert.deepStrictEqual([st[0].book, st[0].c1, st[6].book, st[6].c1, st[7].maftir], [5, 33, 1, 1, true]);
    const [ri, il] = list(2026, 10, 3, true);
    assert.deepStrictEqual([ri.day, il[0].book, il[0].c1], [22, 5, 33]);
    // Roch Hachana et Yom Kippour : pas de lecture ici. Sans les données : rien.
    assert.strictEqual(R.readingFor(F(2027, 10, 2), false).kind, 'none');
    assert.strictEqual(R.aliyot(rp, data, {}), null);
});

test('Yom Tov : chaque jour de fête de 46 ans (Israël et diaspora) a sa lecture', () => {
    const yt = require('../data/torah/yom-tov.json');
    let n = 0;
    for (const israel of [false, true]) {
        for (let y = 5785; y <= 5830; y++) {
            [[ 'Nisan', [15, 16, 21, 22]], ['Sivan', [6, 7]], ['Tishri', [15, 16, 22, 23]]].forEach(([month, days]) => days.forEach(day => {
                const fixed = CY.hebrewToFixed(y, month, day);
                const rd = R.readingFor(fixed, israel);
                if (rd.kind !== 'yomTov') return;
                const list = R.aliyot(rd, data, { yomTov: yt });
                assert.ok(list && list.length >= 6 && list[list.length - 1].maftir, JSON.stringify(rd));
                n++;
            }));
        }
    }
    assert.ok(n > 500, 'jours vérifiés : ' + n);
});

test('Chabbat de fête : pas de paracha, mais la lecture de la fête ; aucun Chabbat sans carte', () => {
    const Sedra = require('../js/sedraCore.js');
    const data = { cholHamoed: require('../data/torah/chol-hamoed.json'), yomTov: require('../data/torah/yom-tov.json') };
    const R = require('../js/torahReadingCore.js');
    const start = require('../js/calendarYearCore.js').gregorianToFixed(2024, 1, 6);
    for (const israel of [false, true]) {
        for (let sat = start; sat < start + 365 * 30; sat += 7) {
            const f = R.festivalShabbat(sat - 3, israel);
            const parasha = Sedra.parashaOfShabbat(sat, israel);
            if (parasha && parasha.length) { assert.strictEqual(f, null); continue; }
            assert.ok(f, 'Chabbat sans paracha ni fête : ' + sat);
            assert.strictEqual(f.fixed, sat);
            if (f.feast === 'roshhachana' || f.feast === 'kippour') continue;
            const list = R.aliyot(f.reading, null, data);
            assert.ok(list && list.length, f.feast + ' ' + f.reading.kind);
            assert.ok(R.passages(list).length <= 4, JSON.stringify(R.passages(list)));
        }
    }
});
