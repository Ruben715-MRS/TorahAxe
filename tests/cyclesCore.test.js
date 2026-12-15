const test = require('node:test');
const assert = require('node:assert');
const CY = require('../js/calendarYearCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const ZM = require('../js/zmanimCore.js');
const MY = require('../js/mishnaYomiCore.js');
const C = require('../js/cyclesCore.js');

const fixed = (y, m, d) => CY.gregorianToFixed(y, m, d);
const civil = (f) => { const g = CY.fixedToGregorian(f); return g.year + '-' + String(g.month).padStart(2, '0') + '-' + String(g.day).padStart(2, '0'); };
const hebrew = (f) => { const h = HC.hebrewFromFixed(f); return h.day + ' ' + h.month + ' ' + h.year; };

// Le mardi 15 décembre 2026 (5 Tévet 5787) : ce que montre l'application concurrente, le même jour, pour les mêmes cycles.
const TODAY = fixed(2026, 12, 15);
const at = (id, f, opts) => C.state(id, f === undefined ? TODAY : f, opts);

test('Rambam, 3 chapitres : le 46e cycle va du 3 février 2026 au 7 janvier 2027 (339 jours)', () => {
    const s = at('rambam3');
    assert.strictEqual(s.cycle, 46);
    assert.strictEqual(civil(s.first), '2026-02-03');
    assert.strictEqual(hebrew(s.first), '16 Shevat 5786');
    assert.strictEqual(civil(s.end), '2027-01-07');
    assert.strictEqual(s.length, 339);
    assert.strictEqual(s.day, 316);
    assert.strictEqual(s.daysLeft, 23);
    assert.strictEqual(s.pct, 93);
    // Les cycles s'enchaînent sans pause : le 47e commence le lendemain du siyoum.
    const next = at('rambam3', s.end + 1);
    assert.strictEqual(next.cycle, 47);
    assert.strictEqual(civil(next.first), '2027-01-08');
    assert.strictEqual(next.day, 1);
    // Le 40e a commencé en juillet 2020 (le 39e s'est achevé en juillet 2020).
    assert.strictEqual(civil(at('rambam3', fixed(2020, 7, 10)).first), '2020-07-10');
    assert.strictEqual(at('rambam3', fixed(2020, 7, 10)).cycle, 40);
});

test('Rambam, 1 chapitre : trois cycles de trois chapitres, du 3 février 2026 au 15 novembre 2028', () => {
    const s = at('rambam1');
    assert.strictEqual(s.cycle, 16);
    assert.strictEqual(s.length, 1017);
    assert.strictEqual(s.length, 3 * at('rambam3').length);
    assert.strictEqual(civil(s.first), '2026-02-03');
    assert.strictEqual(civil(s.end), '2028-11-15');
    assert.strictEqual(s.day, 316);
    // Les deux parcours recommencent le même jour tous les trois ans.
    assert.strictEqual(at('rambam3', s.end + 1).day, 1);
    assert.strictEqual(at('rambam1', s.end + 1).day, 1);
    assert.strictEqual(at('rambam3', s.end).daysLeft, 0);
});

test('Téhilim : le mois hébraïque, du 1er au dernier jour', () => {
    const s = at('tehilim');
    assert.strictEqual(hebrew(s.first), '1 Tevet 5787');
    assert.strictEqual(hebrew(s.end), '29 Tevet 5787');
    assert.strictEqual(s.length, 29);
    assert.strictEqual(s.day, 5);
    assert.strictEqual(s.daysLeft, 24);
    assert.strictEqual(s.pct, 17);
    assert.strictEqual(s.cycle, null);
    // Un mois de 30 jours (Kislev 5787) : le 30 est le dernier jour ; le lendemain, un nouveau mois.
    const kislev30 = CY.hebrewToFixed(5787, 'Kislev', 30);
    assert.strictEqual(at('tehilim', kislev30).length, 30);
    assert.strictEqual(at('tehilim', kislev30).daysLeft, 0);
    assert.strictEqual(at('tehilim', kislev30 + 1).day, 1);
});

test('Houmach : de Sim\'hat Torah à Sim\'hat Torah, le jour du siyoum compris', () => {
    const s = at('houmach');
    assert.strictEqual(civil(s.first), '2026-10-04');
    assert.strictEqual(civil(s.end), '2027-10-24');
    assert.strictEqual(hebrew(s.end), '23 Tishri 5788');
    assert.strictEqual(s.daysLeft, 313);
    assert.strictEqual(s.pct, 19);
    // La paracha de la semaine : Vayigach (indice 10), et il en reste 43 après elle.
    assert.deepStrictEqual(s.extra, { parasha: [10], left: 43 });
    // En Israël, Sim'hat Torah tombe le 22 Tichri : un jour plus tôt.
    assert.strictEqual(civil(at('houmach', TODAY, { israel: true }).end), '2027-10-23');
    // Le jour de Sim'hat Torah, c'est le siyoum du cycle qui s'achève (0 jour restant, 100 %) ; le lendemain, un nouveau cycle.
    const siyoum = at('houmach', s.end);
    assert.strictEqual(siyoum.daysLeft, 0);
    assert.strictEqual(siyoum.pct, 100);
    assert.deepStrictEqual(siyoum.extra, { parasha: null, left: 0 });
    const after = at('houmach', s.end + 1);
    assert.strictEqual(after.first, s.end);
    assert.ok(after.daysLeft > 300);
});

test('Tanya : du 19 Kislev au 18 Kislev suivant', () => {
    const s = at('tanya');
    assert.strictEqual(hebrew(s.first), '19 Kislev 5787');
    assert.strictEqual(civil(s.end), '2027-12-18');
    assert.strictEqual(hebrew(s.end), '18 Kislev 5788');
    assert.strictEqual(s.daysLeft, 368);
    assert.strictEqual(s.day, 17);
    assert.strictEqual(s.pct, 4);
    assert.strictEqual(s.startYear, 5787);
    // La veille du 19 Kislev : encore le cycle précédent, à son dernier jour.
    const before = at('tanya', s.first - 1);
    assert.strictEqual(before.daysLeft, 0);
    assert.strictEqual(before.startYear, 5786);
    assert.strictEqual(before.pct, 100);
});

test('Daf Yomi : le 14e cycle commence le 5 janvier 2020 et dure 2 711 jours, en accord avec ZmanimCore.dafYomi', () => {
    const s = at('daf');
    assert.strictEqual(s.cycle, 14);
    assert.strictEqual(s.length, ZM.DAF_CYCLE_LENGTH);
    assert.strictEqual(s.length, 2711);
    assert.strictEqual(civil(s.first), '2020-01-05');
    assert.strictEqual(civil(s.end), '2027-06-07');
    assert.strictEqual(ZM.dafYomi(s.first).daf, 2);
    assert.strictEqual(ZM.dafYomi(s.first).masechet, 'Berakhot');
    assert.strictEqual(ZM.dafYomi(s.end).cycle, 14);
    assert.strictEqual(ZM.dafYomi(s.end + 1).cycle, 15);
    assert.strictEqual(at('daf', s.end + 1).cycle, 15);
    assert.strictEqual(ZM.dafYomi(TODAY).cycle, s.cycle);
});

test('Michna Yomit : le cycle suit MishnaYomiCore (numéro, jour, jours restants)', () => {
    const m = MY.forFixed(TODAY);
    const s = at('mishna');
    assert.strictEqual(s.cycle, m.cycle);
    assert.strictEqual(s.day, m.day);
    assert.strictEqual(s.daysLeft, m.daysLeft);
    assert.strictEqual(s.length, MY.DAYS);
    assert.strictEqual(at('mishna', s.end + 1).cycle, s.cycle + 1);
});

test('Chaque jour appartient à un seul cycle de chaque sorte : le jour avance de 1, puis le cycle recommence', () => {
    const start = fixed(2026, 6, 1);
    C.ids.forEach(id => {
        for (const israel of [false, true]) {
            let prev = null;
            for (let f = start; f < start + 800; f++) {
                const s = C.state(id, f, { israel });
                assert.ok(s, id + ' ' + f);
                assert.ok(s.first <= f && f <= s.end, id + ' : le jour est dans le cycle');
                assert.strictEqual(s.day, f - s.first + 1);
                assert.strictEqual(s.daysLeft, s.end - f);
                assert.ok(s.pct >= 0 && s.pct <= 100);
                assert.strictEqual(s.pct === 100, s.daysLeft === 0, id + ' : 100 % seulement le jour du siyoum');
                if (prev && prev.end !== s.end) {
                    // Un nouveau cycle : le précédent s'est achevé la veille (ou, à Sim'hat Torah, le jour même du siyoum, premier jour du suivant).
                    assert.strictEqual(prev.daysLeft, 0, id + ' : le cycle ne change qu\'après son dernier jour');
                    assert.strictEqual(s.day, id === 'houmach' ? 2 : 1, id + ' : le nouveau cycle commence');
                }
                prev = s;
            }
        }
    });
});

test('upcoming : tous les cycles, du siyoum le plus proche au plus lointain', () => {
    const list = C.upcoming(TODAY);
    // Rambam 23 j, Téhilim 24 j, Houmach 313 j et Tanya 368 j : les mêmes échéances que l'application concurrente, le même jour.
    assert.deepStrictEqual(list.map(s => [s.id, s.daysLeft]), [
        ['rambam3', 23], ['tehilim', 24], ['daf', 174], ['mishna', 279], ['houmach', 313], ['tanya', 368], ['rambam1', 701]
    ]);
    assert.deepStrictEqual(list.map(s => s.id).sort(), C.ids.slice().sort());
});

test('L\'ordre d\'affichage est fixe : celui de la Bibliothèque, les deux Rambam côte à côte', () => {
    assert.deepStrictEqual(C.ids, ['houmach', 'tehilim', 'mishna', 'daf', 'rambam1', 'rambam3', 'tanya']);
    assert.deepStrictEqual(C.all(TODAY).map(s => s.id), C.ids);
    // Il ne change pas d'un jour à l'autre (seul `upcoming` est classé par date).
    assert.deepStrictEqual(C.all(TODAY + 200).map(s => s.id), C.ids);
});

test('arrange : l\'ordre de la Bibliothèque, ou le prochain siyoum d\'abord (à égalité : l\'ordre de la Bibliothèque)', () => {
    const states = C.all(TODAY);
    assert.deepStrictEqual(C.arrange(states, 'library').map(s => s.id), C.ids);
    assert.deepStrictEqual(C.arrange(states, undefined).map(s => s.id), C.ids);
    const bySiyoum = C.arrange(states, 'siyoum');
    assert.deepStrictEqual(bySiyoum.map(s => s.id), ['rambam3', 'tehilim', 'daf', 'mishna', 'houmach', 'tanya', 'rambam1']);
    assert.deepStrictEqual(bySiyoum.map(s => s.id), C.upcoming(TODAY).map(s => s.id));
    // Deux siyoumim le même jour : l'ordre de la Bibliothèque départage (ici deux états de même échéance).
    const tie = [Object.assign({}, states[4], { daysLeft: 5 }), Object.assign({}, states[0], { daysLeft: 5 })];
    assert.deepStrictEqual(C.arrange(tie, 'siyoum').map(s => s.id), ['houmach', 'rambam1']);
    // La liste d'origine n'est pas modifiée.
    assert.deepStrictEqual(states.map(s => s.id), C.ids);
});

test('La hauteur des reliures suit le volume du texte : le Talmud au-dessus de la Michna, les deux Rambam à la même hauteur', () => {
    const h = id => C.heightFraction(id);
    assert.ok(h('daf') > h('mishna'));
    assert.ok(h('daf') > h('rambam1'));
    assert.ok(h('rambam1') > h('mishna'));
    assert.ok(h('mishna') > h('houmach'));
    assert.ok(h('houmach') > h('tehilim'));
    assert.strictEqual(h('rambam1'), h('rambam3'));
    assert.strictEqual(h('daf'), 1);
    assert.strictEqual(h('tehilim'), 0);
    C.ids.forEach(id => assert.ok(h(id) >= 0 && h(id) <= 1, id));
    assert.strictEqual(h('inconnu'), 0);
});

test('Entrées invalides : null, jamais d\'exception', () => {
    assert.strictEqual(C.state('inconnu', TODAY), null);
    assert.strictEqual(C.state('rambam3', 'demain'), null);
    assert.strictEqual(C.state('rambam3', undefined), null);
    assert.deepStrictEqual(C.all(NaN), []);
});
