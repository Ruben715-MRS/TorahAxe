const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/dailyGameCore.js');
const Path = require('../js/pathCore.js');
const Lessons = require('../js/pathLessons.js');

const ctx = (y, m, d) => ({ civil: { year: y, month: m, day: d }, israel: false });
const day = k => { const x = new Date(Date.UTC(2026, 0, 1 + k)); return ctx(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()); };

test('dateKey : « 2026-11-16 », avec les zéros', () => {
    assert.strictEqual(D.dateKey({ year: 2026, month: 11, day: 16 }), '2026-11-16');
    assert.strictEqual(D.dateKey({ year: 2027, month: 3, day: 5 }), '2027-03-05');
});

test('isRestDay : Chabbat et Yom Tov, pas un jour ordinaire ni un jour de Hol HaMoed ni Hanouka ; Israël compte un jour de fête de moins', () => {
    assert.strictEqual(D.isRestDay({ year: 2026, month: 11, day: 21 }), true);      // samedi 21 novembre 2026
    assert.strictEqual(D.isRestDay({ year: 2026, month: 11, day: 16 }), false);     // lundi
    assert.strictEqual(D.isRestDay({ year: 2026, month: 9, day: 12 }), true);       // Roch Hachana 5787 (samedi 12 septembre 2026)
    assert.strictEqual(D.isRestDay({ year: 2026, month: 9, day: 21 }), true);       // Kippour 5787
    assert.strictEqual(D.isRestDay({ year: 2026, month: 12, day: 8 }), false);      // Hanouka (du 5 au 12 décembre 2026) n'est pas un jour de repos
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 22 }, false), true);  // 1er jour de Pessah (jeudi 22 avril 2027)
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 22 }, true), true);
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 23 }, false), true);  // 2ᵉ jour : Yom Tov en diaspora…
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 23 }, true), false);  // …'Hol HaMoed en Israël
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 25 }, true), false);  // 'Hol HaMoed
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 28 }, true), true);   // 7ᵉ jour
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 29 }, false), true);  // 8ᵉ jour en diaspora
    assert.strictEqual(D.isRestDay({ year: 2027, month: 4, day: 29 }, true), false);
});

test('seededRng : la même graine donne la même suite, une autre graine une autre, toujours dans [0, 1[', () => {
    const a = D.seededRng('x'), b = D.seededRng('x'), c = D.seededRng('y');
    const sa = [a(), a(), a()], sb = [b(), b(), b()], sc = [c(), c(), c()];
    assert.deepStrictEqual(sa, sb);
    assert.notDeepStrictEqual(sa, sc);
    const r = D.seededRng('2026-11-16');
    for (let i = 0; i < 1000; i++) { const v = r(); assert.ok(v >= 0 && v < 1); }
});

test('une partie : 100 points par bonne réponse, 500 pour un défi parfait', () => {
    const g = D.createGame(ctx(2026, 11, 16));
    assert.strictEqual(g.key, '2026-11-16');
    while (!g.over) { D.answer(g, D.question(g).answer); D.next(g); }
    assert.strictEqual(g.score, 500);
    assert.strictEqual(g.found, 5);
});

test('le registre : le premier défi du jour compte, un défi rejoué non ; les entrées abîmées sont écartées', () => {
    const g = D.createGame(ctx(2026, 11, 16));
    while (!g.over) { D.answer(g, D.question(g).answer); D.next(g); }
    let store = D.record(D.emptyStore(), g);
    assert.deepStrictEqual(D.resultOf(store, '2026-11-16'), { score: 500, found: 5, total: 5 });
    const g2 = D.createGame(ctx(2026, 11, 16));
    while (!g2.over) { D.answer(g2, (D.question(g2).answer + 1) % 4); D.next(g2); }
    store = D.record(store, g2);
    assert.strictEqual(D.resultOf(store, '2026-11-16').score, 500);
    const unfinished = D.createGame(ctx(2026, 11, 17));
    assert.strictEqual(D.resultOf(D.record(store, unfinished), '2026-11-17'), null);
    assert.deepStrictEqual(D.normalizeStore('abîmé'), D.emptyStore());
    assert.deepStrictEqual(Object.keys(D.normalizeStore({ days: { 'xx': { score: 1, total: 5 }, '2026-11-16': { score: 100, found: 1, total: 5 }, '2026-11-17': { score: -4, total: 5 } } }).days), ['2026-11-16']);
});

test('le défi : cinq questions de halakha, quatre réponses distinctes, la bonne dans les options, une explication', () => {
    const qs = D.questionsFor(ctx(2026, 11, 16));
    assert.strictEqual(qs.length, 5);
    qs.forEach(q => {
        assert.strictEqual(q.type, 'halakha');
        assert.strictEqual(q.options.length, 4);
        assert.strictEqual(new Set(q.options.map(o => o.label)).size, 4);
        assert.ok(q.options[q.answer], q.id);
        assert.ok(q.ask.length > 10 && q.explain.length > 10, q.id);
    });
});

test('chaque question du défi est celle du Chemin : même énoncé, même bonne réponse, même source', () => {
    const byId = {};
    Lessons.allQuestions().forEach(x => { byId[x.question.id] = x.question; });
    for (let k = 0; k < 60; k++) {
        D.questionsFor(day(k)).forEach(q => {
            const raw = byId[q.id.replace('daily:', '')];
            assert.ok(raw, q.id);
            assert.notStrictEqual(raw.type, 'ordre');
            assert.strictEqual(q.ask, raw.q);
            assert.strictEqual(q.options[q.answer].label, raw.choices[0]);
            assert.deepStrictEqual(q.options.map(o => o.label).sort(), raw.choices.slice().sort());
            assert.strictEqual(q.src, raw.src || '');
            assert.strictEqual(q.rite, !!raw.rite);
        });
    }
});

test('cinq mondes différents par jour, dans l\'ordre du Chemin, avec une île au plus', () => {
    const order = Path.worldsWithIslands().map(w => w.id);
    for (let k = 0; k < 400; k++) {
        const qs = D.questionsFor(day(k));
        const worlds = qs.map(q => q.world);
        assert.strictEqual(new Set(worlds).size, 5, 'jour ' + k);
        assert.deepStrictEqual(worlds.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)), worlds, 'jour ' + k);
        assert.ok(worlds.filter(w => Path.findWorld(w).parent).length <= 1, 'jour ' + k);
        assert.strictEqual(new Set(qs.map(q => q.id)).size, 5);
    }
});

test('le même jour donne le même défi, deux jours différents des défis différents', () => {
    const a = JSON.stringify(D.questionsFor(ctx(2026, 11, 16))), b = JSON.stringify(D.questionsFor(ctx(2026, 11, 16))), c = JSON.stringify(D.questionsFor(ctx(2026, 11, 17)));
    assert.strictEqual(a, b);
    assert.notStrictEqual(a, c);
});

test('sur une année, on pioche dans tout le Chemin : presque tous les mondes et beaucoup de questions différentes', () => {
    const worlds = new Set(), ids = new Set();
    for (let k = 0; k < 365; k++) D.questionsFor(day(k)).forEach(q => { worlds.add(q.world); ids.add(q.id); });
    assert.strictEqual(worlds.size, D.pool().length);
    assert.ok(ids.size > 400, 'questions vues : ' + ids.size);
});

test('la réserve : les questions « dans l\'ordre » sont écartées, et tout monde jouable a au moins une question à choix', () => {
    const playable = Path.worldsWithIslands().filter(Path.isPlayable);
    assert.strictEqual(D.pool().length, playable.length);
    D.pool().forEach(w => w.questions.forEach(q => assert.notStrictEqual(q.type, 'ordre')));
});

