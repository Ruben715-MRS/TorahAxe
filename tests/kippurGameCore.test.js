// « Le service de Kippour » (js/kippurGameCore.js) : l'ordre du jour, les comptes de la Michna, des parties entières, et des chemins que l'on peut suivre jusqu'au bout.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/kippurGameCore.js');
const A = require('../js/aliyaGameCore.js');
const rng = seed => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const letters = s => s.replace(/[^א-ת]/g, '');
const mishna = (c, m) => letters(JSON.parse(fs.readFileSync(path.join(__dirname, '../data/michna/yoma.json'), 'utf8')).chapters[c - 1][m - 1]);
const all = C.CHAPTERS.flatMap(c => c.steps), by = id => all.find(s => s.id === id);

test('cinq immersions et dix ablutions (Yoma 3:3), et les habits qui alternent', () => {
    const last = C.CHAPTERS.length - 1;
    assert.deepStrictEqual(C.counts(last, 99, 0), { dips: 5, washes: 10 });
    assert.deepStrictEqual(all.filter(s => s.type === 'change').map(s => s.to), ['gold', 'white', 'gold', 'white', 'gold', 'own']);   // 3:4, 3:6, 7:3, 7:4
    assert.deepStrictEqual(all.filter(s => s.dip).map(s => s.dip), [1, 2, 3, 4, 5]);
    // Il entre toujours en blanc dans le Saint des saints (Lévitique 16:4), et brûle l'encens du soir en or.
    C.CHAPTERS.forEach((c, n) => c.steps.forEach((s, i) => { if (s.type === 'path' || s.view === 'inner') assert.strictEqual(C.wear(n, i, 0), 'white', s.id); if (s.id === 'lamps' || s.id === 'corners') assert.strictEqual(C.wear(n, i, 0), 'gold', s.id); }));
    const total = C.CHAPTERS[last].steps.findIndex(s => s.id === 'total');
    assert.deepStrictEqual(C.counts(last, total, 0), { dips: 5, washes: 9 });
});

test('l\'ordre du service', () => {
    const order = ['oath', 'night', 'change1', 'corners', 'five', 'change2', 'vidui1', 'lots', 'ribbon', 'vidui2', 'coals', 'handful', 'between', 'smoke', 'prayer', 'count1', 'count2', 'count3', 'horns', 'vidui3', 'flags', 'scroll', 'change3', 'rams', 'change4', 'take', 'change5', 'lamps', 'change6'];
    const at = order.map(id => all.findIndex(s => s.id === id));
    at.forEach((k, i) => assert.ok(k >= 0 && (!i || k > at[i - 1]), order[i]));
    assert.strictEqual(new Set(all.map(s => s.id)).size, all.length);
});

test('les mots hébreux viennent de la Michna', () => {
    // Le compte (5:3), les coins de l'autel d'or (5:5), la réponse du peuple (6:2).
    C.COUNT.forEach(c => assert.ok(mishna(5, 3).includes(letters(c.he)), c.he));
    assert.ok(mishna(5, 5).includes('מזרחיתצפוניתצפוניתמערביתמערביתדרומיתדרומיתמזרחית'));
    assert.deepStrictEqual(by('horns').spots.map(s => s.name), ['Nord-Est', 'Nord-Ouest', 'Sud-Ouest', 'Sud-Est']);
    by('horns').spots.forEach(s => assert.ok((s.x > 0) === /Est$/.test(s.name) && (s.z < 0) === /^Nord/.test(s.name), s.name));
    by('corners').spots.forEach(s => assert.ok((s.x === A.ALTAR.x1) === /Est$/.test(s.name) && (s.z === A.ALTAR.z0) === /^Nord/.test(s.name), s.name));
    assert.ok(mishna(6, 2).includes(letters(by('bow').hes[0])));
});

test('chaque chapitre se joue jusqu\'au bout, sans faute puis avec des fautes', () => {
    C.CHAPTERS.forEach((c, n) => [false, true].forEach(bad => {
        const g = C.createGame(n, rng(5 + n));
        for (let k = 0; g.phase !== 'done'; k++) {
            assert.ok(k < 400, c.id);
            const s = C.step(g);
            if (g.phase === 'show') { assert.ok(C.next(g)); continue; }
            const want = C.wanted(g), real = ['ask', 'seq', 'change'].includes(s.type) || s.game === 'parade' || s.learn;
            if (real) { assert.ok(g.choices.includes(want), s.id); assert.strictEqual(new Set(g.choices).size, g.choices.length); }
            if (bad && C.scored(s)) { const other = g.choices.find(x => x !== want); if (other !== undefined) assert.strictEqual(C.answer(g, other), 'wrong', s.id); else C.miss(g); }
            assert.match(C.answer(g, want), /^(more|right)$/, s.id);
        }
        assert.strictEqual(g.results.length, C.total(n));
        assert.strictEqual(C.found(g), bad ? 0 : C.total(n));
    }));
});

test('en se laissant guider, on arrive au bout de chaque chemin', () => {
    all.filter(s => s.type === 'walk').forEach(s => {
        let p = { x: s.from[0], z: s.from[1], up: true, kohen: true }, leg = 0, k = 0;
        assert.ok(!A.blocked(p, p.x, p.z), s.id + ' : départ');
        for (; k < 3000 && !C.arrived(p, s.way); k++) { leg = C.guide(p, s.way, leg); const t = s.way[leg], d = Math.hypot(t[0] - p.x, t[1] - p.z) || 1, v = Math.min(0.2, d); p = A.walk(p, (t[0] - p.x) / d * v, (t[1] - p.z) / d * v); }
        assert.ok(C.arrived(p, s.way), s.id + ' ' + JSON.stringify(p));
    });
});

test('les gestes : la nuit, la poignée d\'encens', () => {
    const run = every => { let n = C.night(), t = 0; while (n.left > 0) { t += 0.05; n = C.awake(n, 0.05, every && Math.floor(t / every) !== Math.floor((t - 0.05) / every)); } return n; };
    assert.strictEqual(run(0.9).dozed, 0);
    assert.ok(run(0).dozed > 0);
    assert.deepStrictEqual([0.3, 0.77, 0.95].map(C.handful), ['low', 'good', 'high']);
});

test('des réponses courtes, une source partout, et rien à faire relire dans les textes', () => {
    all.forEach(s => {
        (s.choices || s.items || []).forEach(c => assert.ok(c.length <= 48, c));
        if (s.type === 'walk') return;
        assert.ok(s.title && s.he && s.text && s.ref, s.id);
        assert.ok(s.text.length <= 250, s.id + ' : ' + s.text.length);
        assert.doesNotMatch(JSON.stringify(s), /relire|rav\b|יהוה/i);
    });
});
