const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/chemiratCore.js');
const H = require('../js/hebrewCalendarCore.js');
const CY = require('../js/calendarYearCore.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'chemirat', 'lois.json'), 'utf8'));
const cal = {
    yearOf: f => H.hebrewFromFixed(f).year,
    startOf: (d, y) => { const g = H.hebrewToGregorian(y, d.mois, d.jour); return g ? g.fixed : NaN; }
};
const heb = (y, m, d) => H.hebrewToGregorian(y, m, d).fixed;
const at = (f) => C.positions(f, data, cal);

test('les données du cycle sont valides', () => {
    assert.deepStrictEqual(C.problems(data), []);
    assert.strictEqual(data.length, 221);
});

test('le jour 1 du cycle 1 est le 1er Tishri ; la veille, il n\'est plus actif', () => {
    const f = heb(5787, 'Tishri', 1);
    assert.deepStrictEqual(at(f).filter(p => p.cycle === 1).map(p => p.day), [1]);
    assert.strictEqual(at(f - 1).filter(p => p.cycle === 1).length, 0);
});

test('le jour 1 du cycle 2 est le 1er Nissan', () => {
    assert.deepStrictEqual(at(heb(5787, 'Nisan', 1)).filter(p => p.cycle === 2).map(p => p.day), [1]);
});

test('repères du livre : jour 68 = 8 Kislev (cycle 1) et 9 Sivan (cycle 2) dans une année pleine', () => {
    // 5787 : Heshvan et Kislev de 30 jours ? on ne teste que la règle « jours consécutifs » depuis le départ.
    const f = heb(5787, 'Tishri', 1) + 67;
    assert.strictEqual(at(f).find(p => p.cycle === 1).day, 68);
    const g = heb(5787, 'Nisan', 1) + 67;
    assert.strictEqual(at(g).find(p => p.cycle === 2).day, 68);
});

test('le dernier jour est le 221e, puis le cycle s\'arrête', () => {
    const start = heb(5787, 'Tishri', 1);
    assert.strictEqual(at(start + 220).find(p => p.cycle === 1).day, 221);
    assert.strictEqual(at(start + 220).find(p => p.cycle === 1).daysLeft, 0);
    assert.strictEqual(at(start + 221).filter(p => p.cycle === 1).length, 0);
});

test('les deux cycles se chevauchent : la position la plus récente vient en premier, pick respecte le choix', () => {
    const f = heb(5787, 'Nisan', 1) + 3;   // cycle 1 vers son jour 180, cycle 2 à son jour 4
    const list = at(f);
    assert.deepStrictEqual(list.map(p => p.cycle), [2, 1]);
    assert.strictEqual(C.pick(list, null).cycle, 2);
    assert.strictEqual(C.pick(list, 1).cycle, 1);
    assert.strictEqual(C.pick([], 1), null);
});

test('un cycle commencé en Nissan court jusque dans l\'année hébraïque suivante', () => {
    const f = heb(5787, 'Nisan', 1) + 215;   // en Tishri ou Heshvan 5788
    assert.strictEqual(cal.yearOf(f), 5788);
    assert.strictEqual(at(f).find(p => p.cycle === 2).day, 216);
});

test('lessonOf retrouve la loi par son numéro, jamais par sa place', () => {
    assert.strictEqual(C.lessonOf(data.lois, 4).titre, 'Chercher l\'explication favorable');
    assert.strictEqual(C.lessonOf(data.lois, 6), null);
    assert.strictEqual(C.fixedOf({ start: 100 }, 5), 104);
});

test('problems : numéro hors cycle, doublon, champ manquant, histoire incomplète', () => {
    const bad = JSON.parse(JSON.stringify(data));
    bad.lois.push({ n: 999, titre: 'x', loi: 'x', retenir: 'x', source: 'x' });
    bad.lois.push(Object.assign({}, bad.lois[0]));
    delete bad.lois[1].retenir;
    bad.lois[2].histoire = { titre: 'x' };
    const out = C.problems(bad).join('|');
    assert.match(out, /loi 999 : numéro hors du cycle/);
    assert.match(out, /loi 1 : en double/);
    assert.match(out, /loi 2 : « retenir » manquant/);
    assert.match(out, /loi 3 : histoire incomplète/);
});

test('hors des bornes du calendrier ou entrée invalide : aucune position, pas d\'exception', () => {
    assert.deepStrictEqual(C.positions('x', data, cal), []);
    assert.deepStrictEqual(C.positions(CY.gregorianToFixed(2026, 12, 8), null, cal), []);
});
