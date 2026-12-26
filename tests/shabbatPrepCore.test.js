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
