const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/shabbatPrepCore.js');

test('état abîmé ou absent : une liste vide et saine', () => {
    for (const raw of [null, 'x', 3, { checked: 'a', custom: [null, { id: 1 }, { id: 'c1', text: '  ' }] }]) {
        assert.deepStrictEqual(P.normalize(raw), { week: null, checked: [], custom: [], removed: [] });
    }
});

test('les coches repartent chaque semaine, les lignes ajoutées et retirées restent', () => {
    let s = P.forWeek(P.normalize(null), 100);
    s = P.toggle(P.remove(P.add(s, '  Fleurs  '), 'frigo'), 'c1');
    assert.strictEqual(P.forWeek(s, 100), s);
    const next = P.forWeek(s, 107);
    assert.deepStrictEqual(next, { week: 107, checked: [], custom: [{ id: 'c1', text: 'Fleurs' }], removed: ['frigo'] });
});

test('cocher, décocher, compter les seules lignes visibles', () => {
    let s = P.toggle(P.toggle(P.normalize(null), 'vin'), 'ancienne');
    assert.deepStrictEqual(P.count(s, ['vin', 'douche']), { done: 1, total: 2 });
    s = P.toggle(s, 'vin');
    assert.deepStrictEqual(P.count(s, ['vin', 'douche']), { done: 0, total: 2 });
});

test('ajouter et retirer : ids libres, texte borné, rétablir les lignes de départ', () => {
    let s = P.add(P.add(P.normalize(null), 'a'), 'b'.repeat(200));
    assert.strictEqual(s.custom[1].text.length, P.MAX_TEXT);
    s = P.add(P.remove(s, 'c1'), 'c');
    assert.deepStrictEqual(s.custom.map(c => c.id), ['c2', 'c1']);
    assert.deepStrictEqual(s.removed, []);
    assert.strictEqual(P.add(s, '   '), s);
    assert.deepStrictEqual(P.restore(P.remove(s, 'plats')).removed, []);
});

test('les lignes suivent la veille : Chabbat, fêtes, Kippour, Chabbat suivi d\'une fête', () => {
    const has = o => new Set(P.itemsFor(o));
    const chabbat = has({ shabbat: true });
    assert.ok(chabbat.has('hallot') && chabbat.has('paracha') && chabbat.has('poches') && !chabbat.has('flamme'));
    const seder = has({ feast: 'pessah' });
    assert.ok(seder.has('matsot') && seder.has('seder') && seder.has('hamets') && seder.has('flamme'));
    assert.ok(!seder.has('hallot') && !seder.has('paracha') && !seder.has('poches'));
    const last = has({ feast: 'pessah', last: true });
    assert.ok(last.has('matsot') && last.has('yizkor') && !last.has('seder'));
    const kippour = has({ feast: 'kippour' });
    assert.ok(kippour.has('mafseket') && kippour.has('chaussures') && !kippour.has('vin') && !kippour.has('hallot'));
    assert.ok(has({ feast: 'roshhachana', erouv: true }).has('erouv'));
    assert.ok(has({ feast: 'chavouot', shabbat: true }).has('poches'));
    const veille = has({ shabbat: true, then: 'pessah' });
    assert.ok(veille.has('hallot') && veille.has('seder') && veille.has('flamme') && veille.has('paracha'));
});
