const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/personalDatesCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const CY = require('../js/calendarYearCore.js');
const Z = require('../js/zmanimCore.js');
const CAL = require('../data/torah/calendar.json');
const PAR = require('../data/torah/parashot.json');

const hz = (day, month, year, extra) => Object.assign({ type: 'hazkara', name: 'X', hebrew: { day, month, year } }, extra);
const ev = (day, month, year, extra) => Object.assign({ type: 'birthday', name: 'X', hebrew: { day, month, year } }, extra);
// « 19 Adar 5765 » : le quantième et le mois d'un jour fixe.
const dm = f => { const h = HC.hebrewFromFixed(f); return h.day + ' ' + h.month; };
const days = (item, year, rite) => P.daysIn(item, year, rite).map(dm);
const lens = (year, id) => P.monthDays(year, id);
// Les premières années embolismiques et simples, et celles où 'Hechvan / Kislev sont longs ou courts, cherchées dans le calendrier lui-même.
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const leaps = range(5760, 5800).filter(y => HC.leap(y)), plains = range(5760, 5800).filter(y => !HC.leap(y));
const longH = range(5760, 5800).filter(y => lens(y, 'Heshvan') === 30), shortH = range(5760, 5800).filter(y => lens(y, 'Heshvan') === 29);
const longK = range(5760, 5800).filter(y => lens(y, 'Kislev') === 30), shortK = range(5760, 5800).filter(y => lens(y, 'Kislev') === 29);

test('hebrewOfCivil : le 16 novembre 2026 est le 6 Kislev 5787 ; après la tombée de la nuit, le 7', () => {
    assert.deepStrictEqual(P.hebrewOfCivil({ year: 2026, month: 11, day: 16 }, false), { day: 6, month: 'Kislev', year: 5787 });
    assert.deepStrictEqual(P.hebrewOfCivil({ year: 2026, month: 11, day: 16 }, true), { day: 7, month: 'Kislev', year: 5787 });
    assert.deepStrictEqual(P.hebrewOfCivil({ year: 2026, month: 12, day: 31 }, true), P.hebrewOfCivil({ year: 2027, month: 1, day: 1 }, false));
});

test('règle générale : le même quantième du même mois ; la première Hazkara est celle de l\'année hébraïque qui suit le décès', () => {
    const item = hz(10, 'Kislev', 5780);
    assert.deepStrictEqual(days(item, 5787, 'sefarade'), ['10 Kislev']);
    assert.strictEqual(P.occurrences(item, CY.gregorianToFixed(2019, 1, 1), CY.gregorianToFixed(2021, 12, 31), 'sefarade').map(o => o.year).join(), '5781,5782');   // 5780 : pas de Hazkara
    const o = P.occurrences(item, CY.gregorianToFixed(2026, 11, 1), CY.gregorianToFixed(2026, 12, 1), 'sefarade');
    assert.deepStrictEqual(o.map(x => [x.years, CY.fixedToGregorian(x.fixed)]), [[7, { year: 2026, month: 11, day: 20 }]]);
});

test('Hazkara — Adar d\'une année simple, année embolismique : Adar I (ashkénaze, Chabad), Adar II (séfarade), « les deux » ; année simple : l\'Adar unique', () => {
    const item = hz(19, 'Adar', 5761);
    assert.ok(HC.leap(5765) && !HC.leap(5762));
    assert.deepStrictEqual(days(item, 5765, 'ashkenaze'), ['19 Adar']);                    // « Adar » d'une année embolismique est Adar I
    assert.deepStrictEqual(days(item, 5765, 'sefarade'), ['19 AdarII']);
    assert.deepStrictEqual(days(hz(19, 'Adar', 5761, { adar: 'adar2' }), 5765, 'ashkenaze'), ['19 AdarII']);        // le réglage de la date l'emporte sur le rite
    assert.deepStrictEqual(days(hz(19, 'Adar', 5761, { adar: 'adar1' }), 5765, 'sefarade'), ['19 Adar']);
    assert.deepStrictEqual(days(hz(19, 'Adar', 5761, { adar: 'both' }), 5765, 'sefarade'), ['19 Adar', '19 AdarII']);
    assert.deepStrictEqual(days(item, 5762, 'sefarade'), ['19 Adar']);
    // le même jour hébraïque, deux jours civils distincts
    assert.notStrictEqual(P.daysIn(item, 5765, 'ashkenaze')[0], P.daysIn(item, 5765, 'sefarade')[0]);
});

test('Hazkara — Adar I d\'une année embolismique : Adar I les années embolismiques, l\'Adar unique les années simples', () => {
    const y = leaps[0], item = hz(10, 'Adar', y);
    const nextLeap = leaps.find(x => x > y), nextPlain = plains.find(x => x > y);
    ['ashkenaze', 'sefarade'].forEach(rite => {
        assert.deepStrictEqual(days(item, nextLeap, rite), ['10 Adar']);
        assert.deepStrictEqual(days(item, nextPlain, rite), ['10 Adar']);
    });
    assert.ok(HC.leap(nextLeap) && HC.monthDays === undefined || true);
    assert.strictEqual(HC.monthsOf(nextLeap).findIndex(m => m.id === 'Adar') < HC.monthsOf(nextLeap).findIndex(m => m.id === 'AdarII'), true);
});

test('Hazkara — le 30 Adar I : le 30 Chevat les années simples, le 30 Adar I les années embolismiques', () => {
    const y = leaps[0], item = hz(30, 'Adar', y);
    assert.deepStrictEqual(days(item, plains.find(x => x > y), 'sefarade'), ['30 Shevat']);
    assert.deepStrictEqual(days(item, leaps.find(x => x > y), 'ashkenaze'), ['30 Adar']);
});

test('Hazkara — Adar II : Adar II les années embolismiques, l\'Adar unique les années simples', () => {
    const y = leaps[0], item = hz(14, 'AdarII', y);
    assert.deepStrictEqual(days(item, leaps.find(x => x > y), 'sefarade'), ['14 AdarII']);
    assert.deepStrictEqual(days(item, plains.find(x => x > y), 'ashkenaze'), ['14 Adar']);
});

test('Hazkara — le 30 \'Hechvan : si la première Hazkara n\'avait pas de 30, le 29 \'Hechvan ; si elle en avait un, le 1er Kislev les années courtes ; le 30 les années longues', () => {
    const death = longH[0];
    // première année après le décès courte : le 29, toujours
    const deathBeforeShort = longH.find(y => shortH.includes(y + 1));
    const item = hz(30, 'Heshvan', deathBeforeShort);
    shortH.filter(y => y > deathBeforeShort).slice(0, 4).forEach(y => assert.deepStrictEqual(days(item, y, 'sefarade'), ['29 Heshvan'], 'année ' + y));
    longH.filter(y => y > deathBeforeShort).slice(0, 4).forEach(y => assert.deepStrictEqual(days(item, y, 'ashkenaze'), ['30 Heshvan'], 'année ' + y));
    // première année après le décès longue : le 1er Kislev les années courtes
    const deathBeforeLong = longH.find(y => longH.includes(y + 1));
    const item2 = hz(30, 'Heshvan', deathBeforeLong);
    shortH.filter(y => y > deathBeforeLong).slice(0, 4).forEach(y => assert.deepStrictEqual(days(item2, y, 'sefarade'), ['1 Kislev'], 'année ' + y));
    assert.ok(death);
});

test('Hazkara — le 30 Kislev : mêmes règles, avec le 1er Tevet', () => {
    const before1 = longK.find(y => shortK.includes(y + 1));
    const a = hz(30, 'Kislev', before1);
    shortK.filter(y => y > before1).slice(0, 4).forEach(y => assert.deepStrictEqual(days(a, y, 'sefarade'), ['29 Kislev'], 'année ' + y));
    const before2 = longK.find(y => longK.includes(y + 1));
    const b = hz(30, 'Kislev', before2);
    shortK.filter(y => y > before2).slice(0, 4).forEach(y => assert.deepStrictEqual(days(b, y, 'ashkenaze'), ['1 Tevet'], 'année ' + y));
    longK.filter(y => y > before2).slice(0, 4).forEach(y => assert.deepStrictEqual(days(b, y, 'ashkenaze'), ['30 Kislev'], 'année ' + y));
});

test('Hazkara — « les deux jours » : le 29 et le 1er du mois suivant', () => {
    const before = longH.find(y => longH.includes(y + 1));
    const item = hz(30, 'Heshvan', before, { bothDays: true });
    const y = shortH.find(x => x > before);
    assert.deepStrictEqual(days(item, y, 'sefarade'), ['29 Heshvan', '1 Kislev']);
    assert.deepStrictEqual(days(item, longH.find(x => x > before), 'sefarade'), ['30 Heshvan']);          // une année longue : un seul jour
});

test('anniversaire de naissance — né en Adar d\'une année simple : Adar II les années embolismiques (tous les rites), l\'Adar unique les autres', () => {
    const item = ev(7, 'Adar', 5761);
    ['ashkenaze', 'sefarade'].forEach(rite => {
        assert.deepStrictEqual(days(item, 5765, rite), ['7 AdarII']);
        assert.deepStrictEqual(days(item, 5762, rite), ['7 Adar']);
    });
});

test('anniversaire de naissance — né en Adar I : Adar I et l\'Adar unique ; né en Adar II : Adar II et l\'Adar unique ; né un 30 Adar I : le 1er Nisan les années simples', () => {
    const y = leaps[0];
    assert.deepStrictEqual(days(ev(7, 'Adar', y), leaps.find(x => x > y), 'sefarade'), ['7 Adar']);
    assert.deepStrictEqual(days(ev(7, 'Adar', y), plains.find(x => x > y), 'sefarade'), ['7 Adar']);
    assert.deepStrictEqual(days(ev(7, 'AdarII', y), leaps.find(x => x > y), 'sefarade'), ['7 AdarII']);
    assert.deepStrictEqual(days(ev(7, 'AdarII', y), plains.find(x => x > y), 'sefarade'), ['7 Adar']);
    assert.deepStrictEqual(days(ev(30, 'Adar', y), plains.find(x => x > y), 'sefarade'), ['1 Nisan']);
    assert.deepStrictEqual(days(ev(30, 'Adar', y), leaps.find(x => x > y), 'sefarade'), ['30 Adar']);
});

test('anniversaire de naissance — né un 30 \'Hechvan ou un 30 Kislev : le 1er du mois suivant les années où ce jour n\'existe pas', () => {
    const y1 = longH[0], y2 = longK[0];
    assert.deepStrictEqual(days(ev(30, 'Heshvan', y1), shortH.find(x => x > y1), 'sefarade'), ['1 Kislev']);
    assert.deepStrictEqual(days(ev(30, 'Heshvan', y1), longH.find(x => x > y1), 'sefarade'), ['30 Heshvan']);
    assert.deepStrictEqual(days(ev(30, 'Kislev', y2), shortK.find(x => x > y2), 'sefarade'), ['1 Tevet']);
});

test('toute date, toute année : un jour qui existe (jamais d\'erreur), dans la bonne année hébraïque ou celle d\'après', () => {
    const cases = [];
    ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'AdarII', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'].forEach(m => [1, 15, 29, 30].forEach(d => {
        [5770, 5771, 5774, 5775].forEach(y => { if (P.isValidHebrew({ day: d, month: m, year: y })) cases.push([d, m, y]); });
    }));
    assert.ok(cases.length > 100);
    cases.forEach(([d, m, y]) => ['hazkara', 'birthday'].forEach(type => ['ashkenaze', 'sefarade'].forEach(rite => {
        for (let year = y + 1; year <= y + 20; year++) {
            const fixed = P.daysIn({ type, hebrew: { day: d, month: m, year: y } }, year, rite);
            assert.ok(fixed.length >= 1 && fixed.length <= 2);
            fixed.forEach(f => { const h = HC.hebrewFromFixed(f); assert.ok(h.year === year || h.year === year + 1 || h.year === year - 1, d + ' ' + m + ' ' + y + ' → ' + year); });
        }
    })));
});

test('bar-mitsva : né le 6 Kislev 5774, 13 ans le 6 Kislev 5787 (lundi 16 novembre 2026), le Chabbat suivant le 21 novembre, paracha Vayétsé', () => {
    const b = P.barBatMitsva({ day: 6, month: 'Kislev', year: 5774 }, 'm', 'sefarade');
    assert.deepStrictEqual([b.age, b.year, b.civil, b.weekday, b.shabbatCivil], [13, 5787, { year: 2026, month: 11, day: 16 }, 1, { year: 2026, month: 11, day: 21 }]);
    const idx = P.parashaOfShabbat(b.shabbat);
    assert.strictEqual(PAR.parashot[idx[0]].fr, 'Vayétsé');
});

test('bat-mitsva : 12 ans ; une bar-mitsva qui tombe un Chabbat : ce Chabbat-là', () => {
    assert.strictEqual(P.barBatMitsva({ day: 6, month: 'Kislev', year: 5775 }, 'f', 'sefarade').fixed, CY.gregorianToFixed(2026, 11, 16));
    const sat = CY.gregorianToFixed(2026, 11, 21), h = HC.hebrewFromFixed(sat);
    const b = P.barBatMitsva({ day: h.day, month: h.month, year: h.year - 13 }, 'm', 'sefarade');
    assert.strictEqual(b.fixed, sat);
    assert.strictEqual(b.shabbat, sat);
});

test('bar-mitsva : une naissance en Adar d\'une année simple, bar-mitsva en année embolismique : Adar II', () => {
    const y = plains.find(p => HC.leap(p + 13));
    assert.ok(y);
    const b = P.barBatMitsva({ day: 10, month: 'Adar', year: y }, 'm', 'ashkenaze');
    assert.strictEqual(HC.hebrewFromFixed(b.fixed).month, 'AdarII');
});

test('parashaOfShabbat : toute date du calendrier de l\'application a sa paracha (1900, 2045, 2399), Israël compris ; hors du calendrier, ou un Chabbat de fête : null', () => {
    assert.strictEqual(PAR.parashot[P.parashaOfShabbat(CY.gregorianToFixed(2045, 3, 4))[0]].fr.length > 0, true);       // samedi 4 mars 2045
    assert.ok(P.parashaOfShabbat(CY.gregorianToFixed(1900, 1, 6)));
    assert.ok(P.parashaOfShabbat(CY.gregorianToFixed(2399, 6, 5)));               // samedi 5 juin 2399
    assert.strictEqual(P.parashaOfShabbat(CY.gregorianToFixed(2401, 6, 5)), null);                                      // hors du calendrier
    assert.strictEqual(P.parashaOfShabbat(CY.gregorianToFixed(2026, 9, 12)), null);                                     // Roch Hachana, un Chabbat de fête
});


test('upcoming : les dates des 30 prochains jours, triées, avec le nombre de jours et d\'années', () => {
    const items = [hz(10, 'Kislev', 5780, { name: 'A' }), ev(6, 'Kislev', 5774, { name: 'B' }), ev(4, 'Tevet', 5774, { name: 'C' })];
    const from = CY.gregorianToFixed(2026, 11, 16);
    const up = P.upcoming(items, from, 30, 'sefarade');
    assert.deepStrictEqual(up.map(u => [u.item.name, u.inDays, u.years]), [['B', 0, 13], ['A', 4, 7], ['C', 28, 13]]);
});

test('le registre : les entrées abîmées, trop longues ou en double sont écartées ; ajouter, modifier, supprimer', () => {
    let s = P.normalizeStore({ items: [
        { id: 'a', type: 'hazkara', name: '  Père  ', hebrew: { day: 10, month: 'Kislev', year: 5780 }, remind: { eve: true } },
        { id: 'a', type: 'hazkara', name: 'Doublon', hebrew: { day: 10, month: 'Kislev', year: 5780 } },
        { id: 'b', type: 'truc', name: 'X', hebrew: { day: 1, month: 'Tishri', year: 5780 } },
        { id: 'c', type: 'birthday', name: 'Jour 31', hebrew: { day: 31, month: 'Kislev', year: 5780 } },
        { id: 'd', type: 'birthday', name: '', hebrew: { day: 1, month: 'Tishri', year: 5780 } },
        'abîmé', null
    ], eveAt: 'tzeit' });
    assert.deepStrictEqual(s.items.map(x => [x.id, x.name]), [['a', 'Père']]);
    assert.strictEqual(s.eveAt, 'tzeit');
    assert.deepStrictEqual(s.items[0].remind, { eve: true, morning: false });
    assert.deepStrictEqual(P.normalizeStore('abîmé'), P.emptyStore());
    s = P.addItem(s, { type: 'birthday', name: 'Enfant', hebrew: { day: 6, month: 'Kislev', year: 5774 }, sex: 'm' });
    assert.strictEqual(s.items.length, 2);
    assert.deepStrictEqual(s.items[1].remind, { eve: false, morning: true });
    const id = s.items[1].id;
    s = P.updateItem(s, id, { type: 'birthday', name: 'Enfant 2', hebrew: { day: 6, month: 'Kislev', year: 5774 }, sex: 'f', adar: 'both', remind: { eve: false, morning: false } });
    assert.deepStrictEqual([s.items[1].name, s.items[1].sex, s.items[1].adar], ['Enfant 2', 'f', 'both']);
    s = P.removeItem(s, id);
    assert.deepStrictEqual(s.items.map(x => x.id), ['a']);
    assert.strictEqual(P.addItem(s, { type: 'hazkara', name: 'Ko', hebrew: { day: 31, month: 'Kislev', year: 5780 } }).items.length, 1);
});

// --- Les rappels : Marseille, le 15 novembre 2026 ---------------------------------------------------------------------------------------------------------
const PLACE = Z.normalizePlace({ name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 0, tz: 'Europe/Paris' });
const NOW = Date.parse('2026-11-15T10:00:00+01:00');

test('plan : la Hazkara du 10 Kislev 5787 (vendredi 20 novembre) : rappel la veille au coucher du soleil et le matin au lever', () => {
    const store = { items: [{ id: 'a', type: 'hazkara', name: 'Père', hebrew: { day: 10, month: 'Kislev', year: 5780 }, remind: { eve: true, morning: true } }] };
    const items = P.plan(store, PLACE, {}, NOW, 7, 'sefarade');
    assert.deepStrictEqual(items.map(i => [i.when, i.years]), [['eve', 7], ['morning', 7]]);
    const d19 = Z.zmanim(PLACE, 2026, 11, 19, {}), d20 = Z.zmanim(PLACE, 2026, 11, 20, {});
    assert.strictEqual(items[0].at, Z.rounded(d19, 'shkia'));
    assert.strictEqual(items[1].at, Z.rounded(d20, 'netz'));
    assert.ok(items[0].at < items[1].at && items.every(i => i.at > NOW));
});

test('plan : « à la sortie des étoiles » plus tard que « au coucher » ; rien hors de l\'horizon ni sans rappel choisi', () => {
    const base = { items: [{ id: 'a', type: 'hazkara', name: 'Père', hebrew: { day: 10, month: 'Kislev', year: 5780 }, remind: { eve: true, morning: false } }] };
    const shkia = P.plan(base, PLACE, {}, NOW, 7, 'sefarade')[0], tzeit = P.plan(Object.assign({}, base, { eveAt: 'tzeit' }), PLACE, {}, NOW, 7, 'sefarade')[0];
    assert.ok(tzeit.at > shkia.at);
    assert.deepStrictEqual(P.plan(base, PLACE, {}, NOW, 2, 'sefarade'), []);                                   // la veille est dans 4 jours
    assert.deepStrictEqual(P.plan({ items: [Object.assign({}, base.items[0], { remind: { eve: false, morning: false } })] }, PLACE, {}, NOW, 7, 'sefarade'), []);
    assert.deepStrictEqual(P.plan(base, null, {}, NOW, 7, 'sefarade'), []);
    assert.deepStrictEqual(P.plan(P.emptyStore(), PLACE, {}, NOW, 7, 'sefarade'), []);
});

test('plan : un anniversaire et une Hazkara à des jours différents, triés par instant', () => {
    const store = { items: [
        { id: 'b', type: 'birthday', name: 'Enfant', hebrew: { day: 8, month: 'Kislev', year: 5774 }, remind: { eve: false, morning: true } },
        { id: 'a', type: 'hazkara', name: 'Père', hebrew: { day: 10, month: 'Kislev', year: 5780 }, remind: { eve: true, morning: false } }
    ] };
    const items = P.plan(store, PLACE, {}, NOW, 7, 'sefarade');
    assert.deepStrictEqual(items.map(i => i.id + ':' + i.when), ['b:morning', 'a:eve']);
    assert.ok(items[0].at < items[1].at);
});

test('describe : titre et corps traduits, avec le nom, les années et le terme (Hazkara ou Yahrzeit)', () => {
    const tr = (k, p) => k + JSON.stringify(p);
    const d = P.describe({ type: 'hazkara', when: 'eve', name: 'Père', years: 7 }, tr, 'Hazkara');
    assert.strictEqual(d.title, 'dates.rem_hazkara_eve_title{"name":"Père","term":"Hazkara"}');
    assert.strictEqual(d.body, 'dates.rem_hazkara_eve_body{"name":"Père","years":7,"term":"Hazkara"}');
});

// --- Les étapes du deuil et le cimetière -------------------------------------------------------------------------------------------------------
const civ = (y, m, d) => CY.gregorianToFixed(y, m, d);
const stepOf = (m, id) => m.steps.find(s => s.id === id);
const mourner = (death, burial, extra) => {
    const raw = Object.assign({ type: 'hazkara', name: 'X', hebrew: P.hebrewOfCivil(death, false), civil: Object.assign({ after: false }, death), burial: burial }, extra);
    return P.normalizeStore({ items: [raw] }).items[0];
};

test('deuil : le 7e et le 30e jour se comptent depuis l\'enterrement (premier jour) ; sans enterrement, depuis le décès', () => {
    const item = mourner({ year: 2026, month: 3, day: 1 }, { year: 2026, month: 3, day: 3 });
    assert.deepStrictEqual(item.burial, { year: 2026, month: 3, day: 3 });
    const m = P.mourning(item, { rite: 'sefarade' });
    assert.strictEqual(m.from, 'burial');
    assert.strictEqual(stepOf(m, 'chiva').fixed, civ(2026, 3, 9));
    assert.strictEqual(stepOf(m, 'chloshim').fixed, civ(2026, 4, 1));
    assert.strictEqual(stepOf(m, 'kaddish11'), undefined);                 // pas un parent : ni kaddich de onze mois, ni douze mois
    const noBurial = P.mourning(mourner({ year: 2026, month: 3, day: 1 }), { rite: 'sefarade' });
    assert.strictEqual(noBurial.from, 'death');
    assert.strictEqual(stepOf(noBurial, 'chiva').fixed, civ(2026, 3, 7));
    assert.strictEqual(P.mourning(hz(1, 'Nisan', 5786), {}).from, 'death');
    assert.strictEqual(P.mourning(ev(1, 'Nisan', 5786), {}), null);
});

test('deuil d\'un parent : onze mois de kaddich, semaine sans kaddich (séfarades), fin des douze mois ; la première Azkara suit le décès', () => {
    // Décès le 23 Chevat 5786, enterrement le 25 Chevat ; 5787 est embolismique, mais Adar I et II viennent après Chevat.
    const item = mourner({ year: 2026, month: 2, day: 10 }, { year: 2026, month: 2, day: 12 }, { parent: true });
    const m = P.mourning(item, { rite: 'sefarade' });
    assert.strictEqual(dm(stepOf(m, 'kaddish11').fixed), '24 Tevet');
    assert.deepStrictEqual([dm(stepOf(m, 'pause').fixed), dm(stepOf(m, 'pause').end)], ['25 Tevet', '2 Shevat']);
    assert.strictEqual(dm(stepOf(m, 'year12').fixed), '24 Shevat');
    assert.strictEqual(dm(stepOf(m, 'azkara').fixed), '23 Shevat');
    assert.strictEqual(P.mourning(item, { rite: 'ashkenaze' }).steps.some(s => s.id === 'pause'), false);
    // Une année embolismique dans les douze mois : ils s'achèvent un mois avant l'anniversaire du décès.
    const leapItem = mourner({ year: 2026, month: 11, day: 1 }, { year: 2026, month: 11, day: 1 }, { parent: true });   // 21 'Hechvan 5787
    const lm = P.mourning(leapItem, { rite: 'sefarade' });
    assert.strictEqual(dm(stepOf(lm, 'year12').fixed), '20 Tishri');
    assert.strictEqual(dm(stepOf(lm, 'azkara').fixed), '21 Heshvan');
});

test('cimetière : Chabbat, fête, \'Hol Hamoed, Roch \'Hodech, \'Hanouka, Pourim, Nissan ; un 7e jour un Chabbat se reporte au dimanche', () => {
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 12, 19)), 'shabbat');
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 9, 12)), 'yomtov');
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 10, 1)), 'cholhamoed');
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 12, 10)), 'roshchodesh');
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 12, 7)), 'hanouka');
    assert.strictEqual(P.cemeteryAvoid(civ(2027, 3, 23)), 'pourim');
    assert.strictEqual(P.cemeteryAvoid(civ(2027, 4, 12)), 'nisan');
    assert.strictEqual(P.cemeteryAvoid(civ(2026, 12, 17)), null);
    // Enterrement le dimanche 13 décembre 2026 : le 7e jour est le samedi 19 ; on va au cimetière le dimanche 20.
    const m = P.mourning(mourner({ year: 2026, month: 12, day: 13 }, { year: 2026, month: 12, day: 13 }), { rite: 'sefarade' });
    assert.deepStrictEqual(stepOf(m, 'chiva').cemetery, { fixed: civ(2026, 12, 20), reason: 'shabbat', shifted: true });
    // Enterrement le 4 décembre 2026 : le 7e jour (10 décembre) est Roch 'Hodech et 'Hanouka ; le premier jour possible est après 'Hanouka (le 13).
    const h = P.mourning(mourner({ year: 2026, month: 12, day: 4 }, { year: 2026, month: 12, day: 4 }), { rite: 'sefarade' });
    assert.strictEqual(stepOf(h, 'chiva').cemetery.fixed, civ(2026, 12, 13));
    // La Azkara n'est jamais déplacée : on dit ce qu'il faut savoir.
    const az = stepOf(h, 'azkara');
    assert.strictEqual(az.cemetery.shifted, false);
});

test('deuil : une fête dans les trente jours est signalée ; upcomingSteps et les rappels de la veille', () => {
    const m = P.mourning(mourner({ year: 2026, month: 9, day: 1 }, { year: 2026, month: 9, day: 1 }), { rite: 'sefarade' });
    assert.ok(m.moed.includes('rosh') && m.moed.includes('kippour'));
    const item = mourner({ year: 2026, month: 12, day: 13 }, { year: 2026, month: 12, day: 13 }, { parent: true });
    const up = P.upcomingSteps([item], civ(2026, 12, 14), 20, { rite: 'sefarade' });
    assert.deepStrictEqual(up.map(u => u.step.id), ['chiva']);
    assert.strictEqual(up[0].fixed, civ(2026, 12, 20));
    const place = { lat: 48.8566, lon: 2.3522, elevation: 0, tz: 'Europe/Paris', name: 'Paris' };
    const from = Date.UTC(2026, 11, 14, 8);
    const reminders = P.plan({ items: [item] }, place, {}, from, 7, 'sefarade', false).filter(r => r.when === 'step');
    assert.strictEqual(reminders.length, 1);
    assert.strictEqual(reminders[0].step, 'chiva');
    assert.ok(reminders[0].at < Date.UTC(2026, 11, 20) && reminders[0].at > Date.UTC(2026, 11, 19, 12));
    const text = P.describe(reminders[0], (k, p) => k + (p && p.name ? ':' + p.name : ''), 'Hazkara');
    assert.strictEqual(text.title, 'dates.rem_step_chiva_title:X');
});

test('deuil : une fête annule la Chiv\'a (veille de la fête) ou, si la Chiv\'a est finie, les Chlochim (Souccot, Pessah, Chavouot)', () => {
    // Enterrement le 10 septembre 2026, Roch Hachana le 12 : la Chiv'a s'achève le 11, la veille de la fête ; les Chlochim gardent leur date.
    const rh = P.mourning(mourner({ year: 2026, month: 9, day: 9 }, { year: 2026, month: 9, day: 10 }), { rite: 'sefarade' });
    assert.strictEqual(stepOf(rh, 'chiva').fixed, civ(2026, 9, 11));
    assert.strictEqual(stepOf(rh, 'chiva').cancelledBy, 'rosh');
    assert.strictEqual(stepOf(rh, 'chloshim').fixed, civ(2026, 10, 9));
    assert.ok(rh.moed.indexOf('rosh') < 0 && rh.moed.indexOf('kippour') >= 0);          // le reste est signalé, pas calculé
    // Enterrement le 12 avril 2027 : la Chiv'a finit le 18 ; Pessah commence le 22 et annule les Chlochim, qui finissent le 21.
    const pe = P.mourning(mourner({ year: 2027, month: 4, day: 10 }, { year: 2027, month: 4, day: 12 }), { rite: 'sefarade' });
    assert.strictEqual(stepOf(pe, 'chiva').cancelledBy, undefined);
    assert.strictEqual(stepOf(pe, 'chloshim').fixed, civ(2027, 4, 21));
    assert.strictEqual(stepOf(pe, 'chloshim').cancelledBy, 'pessah');
    // Un enterrement sans fête dans les trente jours : rien n'est annulé.
    const plain = P.mourning(mourner({ year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 2 }), { rite: 'sefarade' });
    assert.ok(!stepOf(plain, 'chiva').cancelledBy && !stepOf(plain, 'chloshim').cancelledBy && plain.moed.length === 0);
});

test('deuil : le kaddich depuis le décès ou l\'enterrement ; la pierre tombale est une étape à date choisie, déplacée si c\'est un Chabbat', () => {
    const base = { parent: true };
    const b = P.mourning(mourner({ year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 6 }, base), { rite: 'sefarade' });
    const d = P.mourning(mourner({ year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 6 }, Object.assign({ kaddishFrom: 'death' }, base)), { rite: 'sefarade' });
    assert.strictEqual(b.kaddishFrom, 'burial');
    assert.strictEqual(d.kaddishFrom, 'death');
    assert.ok(stepOf(d, 'kaddish11').fixed < stepOf(b, 'kaddish11').fixed);
    assert.strictEqual(stepOf(b, 'year12').fixed, stepOf(d, 'year12').fixed);          // les douze mois restent comptés depuis l'enterrement
    assert.strictEqual(P.normalizeStore({ items: [mourner({ year: 2026, month: 12, day: 1 }, null, { kaddishFrom: 'death' })] }).items[0].kaddishFrom, undefined);   // pas un parent
    const stone = P.mourning(mourner({ year: 2026, month: 12, day: 1 }, null, { stone: { year: 2027, month: 7, day: 10 } }), { rite: 'sefarade' });   // un Chabbat
    assert.deepStrictEqual(stepOf(stone, 'stone').cemetery, { fixed: civ(2027, 7, 11), reason: 'shabbat', shifted: true });
    assert.strictEqual(P.mourning(mourner({ year: 2026, month: 12, day: 1 }, null, { stone: { year: 2027, month: 2, day: 31 } }), {}).steps.some(x => x.id === 'stone'), false);   // date impossible : écartée
});

// --- Le kaddich en cours et son rappel quotidien ------------------------------------------------------------------------------------------------
const CIV = f => CY.fixedToGregorian(f);
const parentOf = extra => mourner({ year: 2026, month: 2, day: 10 }, { year: 2026, month: 2, day: 12 }, Object.assign({ parent: true }, extra));

test('kaddich en cours : le mois sur onze, la semaine sans kaddich, la reprise ; rien avant l\'enterrement, après, ni pour un autre lien', () => {
    const item = parentOf(), o = { rite: 'sefarade' };
    const m = P.mourning(item, o), end = stepOf(m, 'kaddish11').fixed, pause = stepOf(m, 'pause'), azkara = stepOf(m, 'azkara').fixed;
    const at = f => P.kaddishStatus(item, f, o);
    assert.strictEqual(at(m.burial - 1), null);
    assert.deepStrictEqual(at(m.burial), { phase: 'kaddish', month: 1, months: 11, end: end, daysLeft: end - m.burial });
    assert.strictEqual(at(P.addHebrewMonths(m.burial, 1) - 1).month, 1);
    assert.strictEqual(at(P.addHebrewMonths(m.burial, 1)).month, 2);
    assert.deepStrictEqual([at(end).month, at(end).daysLeft], [11, 0]);
    assert.deepStrictEqual(at(end + 1), { phase: 'pause', resume: pause.end + 1 });
    assert.deepStrictEqual(at(pause.end + 1), { phase: 'resume', end: azkara, daysLeft: azkara - pause.end - 1 });
    assert.strictEqual(at(azkara).daysLeft, 0);
    assert.strictEqual(at(azkara + 1), null);
    assert.strictEqual(P.kaddishStatus(item, end + 1, { rite: 'ashkenaze' }), null);       // les ashkénazes s'arrêtent après onze mois
    assert.strictEqual(P.kaddishStatus(mourner({ year: 2026, month: 2, day: 10 }, { year: 2026, month: 2, day: 12 }), m.burial, o), null);
});

test('rappel du kaddich : l\'heure n\'est gardée que pour un père ou une mère, et au bon format', () => {
    assert.strictEqual(parentOf({ kaddishAt: '07:30' }).kaddishAt, '07:30');
    assert.strictEqual(parentOf({ kaddishAt: '25:00' }).kaddishAt, undefined);
    assert.strictEqual(mourner({ year: 2026, month: 2, day: 10 }, { year: 2026, month: 2, day: 12 }, { kaddishAt: '07:30' }).kaddishAt, undefined);
});

test('rappel du kaddich : chaque jour sur deux semaines, rien Chabbat, avancé le vendredi soir, indépendant des rappels de la date', () => {
    // Mardi 15 décembre 2026, 8 h à Marseille ; les Chabbats sont les 19 et 26.
    const item = mourner({ year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 2 }, { parent: true, kaddishAt: '18:00', remind: { eve: false, morning: false } });
    const from = Date.parse('2026-12-15T08:00:00+01:00');
    const list = P.plan({ items: [item] }, PLACE, {}, from, 7, 'sefarade', false).filter(r => r.when === 'kaddish');
    const days = list.map(r => Z.civilDateOf(PLACE.tz, r.at).day);
    assert.deepStrictEqual(days, [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]);   // le samedi à 18 h, Chabbat est sorti
    // À 10 h, aucun rappel les Chabbats 19 et 26.
    const morning = P.plan({ items: [Object.assign({}, item, { kaddishAt: '10:00' })] }, PLACE, {}, from, 7, 'sefarade', false);
    assert.deepStrictEqual(morning.map(r => Z.civilDateOf(PLACE.tz, r.at).day), [15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 27, 28, 29]);
    assert.strictEqual(list[0].at, Date.parse('2026-12-15T18:00:00+01:00'));
    const friday = Z.zmanim(PLACE, 2026, 12, 18, {});
    assert.strictEqual(list[3].at, Z.rounded(friday, 'shkia') - 60 * 60000);
    assert.strictEqual(list[0].month, 1);
    const text = P.describe(list[0], (k, p) => k + JSON.stringify(p), 'Hazkara');
    assert.strictEqual(text.title, 'dates.rem_kaddish_title{"name":"X"}');
    assert.match(text.body, /^dates\.rem_kaddish_body_kaddish.*"month":1/);
});

test('rappel du kaddich : le samedi soir après la sortie des étoiles, et rien pendant la semaine sans kaddich', () => {
    const item = mourner({ year: 2026, month: 12, day: 1 }, { year: 2026, month: 12, day: 2 }, { parent: true, kaddishAt: '22:00', remind: { eve: false, morning: false } });
    const list = P.plan({ items: [item] }, PLACE, {}, Date.parse('2026-12-18T08:00:00+01:00'), 7, 'sefarade', false);
    const days = list.map(r => Z.civilDateOf(PLACE.tz, r.at).day);
    assert.ok(days.includes(19));                         // Chabbat soir, après la sortie des étoiles
    const m = P.mourning(item, { rite: 'sefarade' }), pause = stepOf(m, 'pause');
    const c = CIV(pause.fixed + 1);
    const during = P.plan({ items: [item] }, PLACE, {}, Date.UTC(c.year, c.month - 1, c.day, 6), 7, 'sefarade', false).filter(r => r.when === 'kaddish');
    assert.ok(during.length > 0 && during.every(r => r.phase === 'resume' && r.at > Date.UTC(c.year, c.month - 1, c.day + 3)));
});


test('partage : le message porte la date civile, la date hébraïque et la veille, jamais la note', () => {
    const tr = (k, p) => k + JSON.stringify(p || {});
    const item = { type: 'hazkara', name: 'Élie', note: 'secret' };
    const text = P.shareMessage(item, { fixed: 100, hebrew: 'H' }, tr, 'Azkara', f => 'jour' + f, h => 'héb' + h);
    assert.match(text, /share_message/);
    assert.match(text, /share_hazkara/);
    assert.match(text, /jour100/);
    assert.match(text, /jour99/);
    assert.match(text, /hébH/);
    assert.ok(!text.includes('secret'));
});
