const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/siyoumCore.js');
const D = require('../js/siyoumData.js');

const plan = (over) => Object.assign({
    id: 'p1', src: { kind: 'michna', id: 'avot' }, title: 'Michna Avot', total: 10, start: 1000, end: 1040, read: 10,
    log: [{ d: 1001, from: 0, to: 4 }, { d: 1010, from: 4, to: 10 }]
}, over || {});

test('fromPlan : seulement un plan achevé ; le jour du siyoum est celui de la dernière part', () => {
    assert.strictEqual(S.fromPlan(plan({ read: 9 }), 1012), null);
    const e = S.fromPlan(plan(), 1012, { unit: 'mishna', name: 'Avot', he: 'אבות', planned: 1039 });
    assert.strictEqual(e.done, 1010);
    assert.strictEqual(e.start, 1000);
    assert.strictEqual(e.planned, 1039);
    assert.strictEqual(e.name, 'Avot');
    assert.strictEqual(e.he, 'אבות');
    assert.strictEqual(S.days(e), 11);
    // Sans marque qui atteint la fin (un plan importé), c'est aujourd'hui.
    assert.strictEqual(S.fromPlan(plan({ log: [] }), 1012).done, 1012);
});

test('add : un siyoum par plan, jamais deux ; normalize écarte les entrées abîmées', () => {
    let s = S.emptyStore();
    const e = S.fromPlan(plan(), 1012);
    s = S.add(s, e);
    s = S.add(s, Object.assign({}, e, { id: 'autre', done: 1020 }));
    assert.strictEqual(s.list.length, 1);
    assert.strictEqual(S.has(s, 'p1'), true);
    assert.strictEqual(S.find(s, e.id).title, 'Michna Avot');
    const bad = S.normalize({ list: [null, { id: 'x' }, { id: 'y', planId: 'q', src: { kind: 'inconnu', id: 'a' }, title: 'T', done: 5 }, e] });
    assert.deepStrictEqual(bad.list.map(x => x.planId), ['p1']);
    assert.deepStrictEqual(S.normalize('n’importe quoi'), S.emptyStore());
});

test('undoIfSameDay : retire seulement le siyoum du jour même', () => {
    const s = S.add(S.emptyStore(), S.fromPlan(plan(), 1012));
    assert.strictEqual(S.undoIfSameDay(s, 'p1', 1011).list.length, 1);
    assert.strictEqual(S.undoIfSameDay(s, 'p1', 1010).list.length, 0);
});

test('sorted : du plus récent au plus ancien', () => {
    let s = S.emptyStore();
    s = S.add(s, S.fromPlan(plan({ id: 'a', title: 'A' }), 1));
    s = S.add(s, S.fromPlan(plan({ id: 'b', title: 'B', log: [{ d: 1030, from: 0, to: 10 }] }), 1));
    assert.deepStrictEqual(S.sorted(s).map(e => e.planId), ['b', 'a']);
});

test('le Hadran : Michna et Talmud seulement, le nom du traité inséré trois fois', () => {
    assert.strictEqual(S.hasHadran({ src: { kind: 'talmud', id: 'x' } }), true);
    assert.strictEqual(S.hasHadran({ src: { kind: 'tanakh', id: 'x' } }), false);
    const h = D.hadran({ he: 'אבות', fr: 'Avot' });
    assert.strictEqual(h.he.split('מַסֶּכֶת אבות').length - 1, 3);
    assert.strictEqual(h.fr.split('traité Avot').length - 1, 3);
    assert.ok(!/\{name\}/.test(h.he + h.fr + h.translit));
});

test('le Kaddich du siyoum : Guémara seulement ; quatre parties en phrases, réponses et lignes particulières', () => {
    assert.strictEqual(S.hasKaddich({ src: { kind: 'talmud', id: 'x' } }), true);
    assert.strictEqual(S.hasKaddich({ src: { kind: 'michna', id: 'x' } }), false);
    assert.deepStrictEqual(D.KADDICH.map(p => p.id), ['ouverture', 'suite', 'al-israel', 'conclusion']);
    D.KADDICH.forEach(p => p.lines.forEach(l => { assert.ok(l.he && l.tr, p.id); assert.ok(!/[\[\]]/.test(l.he + l.tr)); }));
    assert.ok(/לְאִתְחַדָּתָא/.test(D.KADDICH[0].lines[1].he));
    assert.deepStrictEqual(D.KADDICH[0].lines[0].resp, { he: 'אָמֵן', tr: 'Amène' });
    assert.strictEqual(D.KADDICH[0].lines.filter(l => l.optional).length, 1);
    assert.strictEqual(D.KADDICH[1].lines[0].all, true);
    // Chaque partie se termine par « véïmrou amène » (sauf la deuxième ligne de la conclusion, qui en a une aussi).
    D.KADDICH.forEach(p => assert.ok(/וְאִמְרוּ אָמֵן\.$/.test(p.lines[p.lines.length - 1].he), p.id));
});

test('le Hadran en lignes : quatre membres, l\'hébreu et la phonétique alignés', () => {
    const lines = D.hadranLines(D.hadran({ he: 'אבות', fr: 'Avot' }));
    assert.strictEqual(lines.length, 4);
    lines.forEach(l => assert.ok(l.he && l.tr));
    assert.ok(/^Hadran/.test(lines[0].tr));
});
