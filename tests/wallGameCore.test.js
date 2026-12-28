const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/wallGameCore.js');
const parashot = require('../data/torah/parashot.json');

const seeded = (n = 104729) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const tanakh = require('../data/tanakh/index.json');
const data = { parashot, tanakh };
const sons = () => K.listFor('fils').items;
const game = () => K.createGame({ items: sons(), rng: seeded() });
const good = g => K.choose(g, g.items[g.n].id);

test('muraille : les listes, dans l’ordre', () => {
    assert.deepStrictEqual(sons().slice(0, 2).map(x => x.label), ['Ruben', 'Siméon']);
    assert.strictEqual(sons().length, 12);
    const generations = K.listFor('generations').items;
    assert.deepStrictEqual([generations.length, generations[0].label], [10, 'Adam']);
    assert.strictEqual(K.listFor('parachiot', data, 1).items[0].label, 'Béréchit');
    assert.strictEqual([1, 2, 3, 4, 5].reduce((n, b) => n + K.listFor('parachiot', data, b).items.length, 0), 54);
});

test('muraille : trois noms différents, dont le bon ; une erreur coûte une vie et retire le nom', () => {
    const g = game();
    assert.strictEqual(new Set(g.choices.map(c => c.id)).size, 3);
    assert.ok(g.choices.some(c => c.id === g.items[0].id));
    const bad = g.choices.find(c => c.id !== g.items[0].id);
    assert.deepStrictEqual(K.drop(g, 0.2), []);
    assert.deepStrictEqual(K.choose(g, bad.id), ['wrong']);
    assert.deepStrictEqual([g.lives, g.choices.length, g.phase], [2, 2, 'pick']);
    good(g);
    K.drop(g, g.stones[0].x + 0.1);
    assert.deepStrictEqual([g.n, g.found, g.score], [1, 0, 0]);
});

test('muraille : la pierre est coupée, reste entière si bien posée, ou tombe à côté', () => {
    const g = game();
    good(g);
    assert.deepStrictEqual(K.drop(g, g.stones[0].x), ['perfect']);
    assert.deepStrictEqual([K.width(g), g.score], [K.BASE, K.POINTS + K.BONUS]);
    good(g);
    assert.deepStrictEqual(K.drop(g, g.stones[1].x + 0.2), ['placed']);
    assert.ok(Math.abs(K.width(g) - (K.BASE - 0.2)) < 1e-9);
    good(g);
    const top = g.stones[g.stones.length - 1];
    assert.deepStrictEqual(K.drop(g, top.x + top.w), ['fall']);
    assert.deepStrictEqual([g.lives, g.phase, g.n], [2, 'drop', 2]);
});

test('muraille : la largeur ne descend pas sous le minimum, la pierre reste dans la zone', () => {
    const g = game();
    while (!g.over) {
        good(g);
        const top = g.stones[g.stones.length - 1];
        K.drop(g, top.x + top.w - 0.06);
        const s = g.stones[g.stones.length - 1];
        assert.ok(s.w >= K.MIN - 1e-9 && s.x >= 0 && s.x + s.w <= 1 + 1e-9);
    }
    assert.ok(g.won);
    assert.strictEqual(g.found, 12);
});

test('muraille : trois vies, puis fin ; la liste finale dit ce qui a été atteint', () => {
    const g = game();
    good(g);
    K.drop(g, g.stones[0].x);
    for (let i = 0; i < 3 && !g.over; i++) {
        good(g);
        if (g.phase === 'drop') { K.drop(g, 1); K.drop(g, 1); K.drop(g, 1); }
    }
    assert.ok(g.over && !g.won);
    assert.deepStrictEqual(K.recap(g).slice(0, 3).map(r => r.state), ['right', 'unseen', 'unseen']);
});

test('muraille : la pierre va et vient sur toute la largeur libre', () => {
    const g = game();
    assert.strictEqual(K.slideX(g, 0), 0);
    assert.ok(Math.abs(K.slideX(g, K.periodMs(g) / 2) - (1 - K.width(g))) < 1e-9);
});

test('muraille : les livres du Tanakh, Prophètes puis Hagiographes', () => {
    const nevi = K.listFor('tanakh', data, 'nevi');
    assert.deepStrictEqual([nevi.items.length, nevi.items[0].label, nevi.sampled], [8, 'Josué', false]);
    const ketouvim = K.listFor('tanakh', data, 'ketouvim').items;
    assert.deepStrictEqual([ketouvim.length, ketouvim[0].label], [11, 'Psaumes']);
});

test('muraille : « Tout » tire douze éléments, gardés dans leur ordre', () => {
    [['parachiot', K.listFor('parachiot', data, 1).items.concat(...[2, 3, 4, 5].map(b => K.listFor('parachiot', data, b).items))],
        ['tanakh', tanakh.books.map(b => ({ id: 't:' + b.id }))]].forEach(([list, whole]) => {
        const rank = whole.map(x => x.id);
        for (let n = 1; n < 20; n++) {
            const got = K.listFor(list, data, 'all', seeded(n * 104729));
            const places = got.items.map(x => rank.indexOf(x.id));
            assert.ok(got.sampled);
            assert.strictEqual(places.length, K.SAMPLE);
            assert.ok(places.every((p, i) => p >= 0 && (!i || p > places[i - 1])), list);
        }
    });
});

test('muraille : d’Adam à Abraham, vingt générations', () => {
    const list = K.listFor('generations', data, 'abraham').items;
    assert.deepStrictEqual([list.length, list[0].label, list[9].label, list[19].label], [20, 'Adam', 'Noé', 'Abraham']);
});

test('muraille : les étapes du désert, celles de la carte', () => {
    const desert = require('../js/biblicalMapsCore.js').mapById('desert');
    const get = part => K.listFor('desert', { desert }, part, seeded()).items;
    assert.deepStrictEqual([get('first').length, get('first')[0].label], [14, 'Ramsès']);
    assert.deepStrictEqual([get('last').length, get('last')[7].label], [8, 'Plaines de Moab']);
    assert.strictEqual(get('all').length, K.SAMPLE);
    const places = get('all').map(x => Number(x.id.slice(2)));
    assert.ok(places.every((n, i) => !i || n > places[i - 1]));
    assert.strictEqual(desert.sections.reduce((n, s) => n + s.items.length, 0), 42);
});

test('muraille : les Dix Paroles, dans l’ordre', () => {
    const list = K.listFor('decalogue');
    assert.deepStrictEqual([list.items.length, list.items[0].he, list.items[3].he, list.items[9].id, list.sampled], [10, 'אנכי', 'זכור', 'c:10', false]);
});

test('muraille : les fils de Jacob triés par leur mère', () => {
    const list = K.listFor('fils', data, 'mother', seeded()).items;
    const g = K.createGame({ items: list, rng: seeded() });
    assert.deepStrictEqual(g.choices.map(c => c.label), ['Léa', 'Rachel', 'Bilha', 'Zilpa']);
    assert.deepStrictEqual(K.choose(g, g.items[0].id), ['wrong']);
    while (!g.over) {
        assert.deepStrictEqual(K.choose(g, K.answer(g)), ['good']);
        K.drop(g, g.stones[g.stones.length - 1].x);
    }
    assert.ok(g.won);
    assert.deepStrictEqual(K.byMother(g).map(m => m.rows.map(r => r.item.label)), [
        ['Ruben', 'Siméon', 'Lévi', 'Juda', 'Issakhar', 'Zébulon'], ['Joseph', 'Benjamin'], ['Dan', 'Naphtali'], ['Gad', 'Acher']]);
});
