// « Quiz des métiers » (js/metiersGameCore.js) : dix questions à quatre propositions, une seule bonne réponse, aucune fausse piste qui soit aussi une bonne réponse.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../js/metiersGameCore.js');
const M = require('../js/metiersCore.js');
const C = require('../js/gamesCatalog.js');

// Un générateur déterministe (graine fixe) : les parties du test sont rejouables.
function seeded(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const all = (fn) => G.SECTIONS.forEach(section => { for (let i = 1; i <= 150; i++) fn(section, G.pick(section, seeded(i * 7919 + section.length)), i); });

test('chaque série donne dix questions à quatre propositions, une seule bonne, toutes différentes', () => {
    all((section, questions) => {
        assert.strictEqual(questions.length, 10, section);
        questions.forEach(q => {
            assert.strictEqual(q.options.length, 4, q.id);
            assert.ok(q.answer >= 0 && q.answer < 4, q.id + ' : bonne réponse');
            assert.strictEqual(q.options[q.answer].id, q.type === 'kind' ? q.subject.type : q.subject.id, q.id);
            assert.strictEqual(new Set(q.options.map(o => o.id)).size, 4, q.id + ' : propositions identiques');
            if (q.type !== 'kind') assert.strictEqual(new Set(q.options.map(o => o.label)).size, 4, q.id + ' : étiquettes identiques');
        });
    });
});

test('le plan : trois « métier », trois « qui », deux « où » (source ou lieu), deux « type de source »', () => {
    const count = (qs, types) => qs.filter(q => types.includes(q.type)).length;
    all((section, qs) => {
        assert.strictEqual(count(qs, ['job']), 3, section);
        assert.strictEqual(count(qs, ['who']), 3, section);
        assert.strictEqual(count(qs, ['source', 'when']), 2, section);
        assert.strictEqual(count(qs, ['kind']), 2, section);
    });
});

test('aucune fausse piste n\'est aussi une bonne réponse : ni même famille de métiers, ni famille voisine (dans les deux sens)', () => {
    all((section, qs) => qs.filter(q => q.type !== 'kind' && q.type !== 'when').forEach(q => {
        q.options.forEach((o, i) => {
            if (i === q.answer) return;
            const other = M.get(o.id);
            assert.ok(!G.conflict(q.subject, other), q.id + ' : « ' + other.id + ' » est une fausse piste voisine');
            // Le genre ne se devine que d'un métier ou d'un nom (« Bergère »), pas d'une référence ni d'un lieu.
            if (q.type === 'job' || q.type === 'who') assert.strictEqual(!!other.f, !!q.subject.f, q.id + ' : le genre de « ' + other.id + ' » trahit la réponse');
        });
    }));
});

test('« où et quand » : les fausses pistes sont d\'autres lieux, jamais le même', () => {
    all((section, qs) => qs.filter(q => q.type === 'when').forEach(q => {
        assert.ok(!q.subject.open, q.id + ' : posé seulement sans passage précis');
        assert.strictEqual(q.options[q.answer].label, q.subject.when);
    }));
});

test('« source » : seulement une fiche dont la source est précise et cliquable, avec des sources différentes', () => {
    all((section, qs) => qs.filter(q => q.type === 'source').forEach(q => {
        assert.ok(q.subject.open, q.id);
        assert.strictEqual(q.options[q.answer].label, q.subject.src);
        q.options.forEach(o => assert.ok(M.get(o.id).open, q.id + ' : source imprécise en fausse piste'));
    }));
});

test('« type de source » : seulement quand la réponse est sans discussion (pas d\'histoire mêlée de tradition)', () => {
    all((section, qs) => qs.filter(q => q.type === 'kind').forEach(q => assert.ok(G.kindAsked(q.subject), q.id)));
    assert.strictEqual(G.kindAsked(M.get('rachi')), true);       // tradition : posée
    assert.strictEqual(G.kindAsked(M.get('hafets-haim')), false);   // histoire et récit traditionnel mêlés
    assert.strictEqual(G.kindAsked(M.get('ramban')), false);
    assert.strictEqual(G.kindAsked(M.get('rambam')), true);
});

test('les séries ne limitent que les personnages interrogés', () => {
    const era = { bible: ['bible'], talmud: ['talmud'], later: ['moyenage', 'moderne'] };
    all((section, qs) => {
        if (section === 'femmes') qs.forEach(q => assert.ok(q.subject.f, q.id + ' : une femme'));
        if (era[section]) qs.forEach(q => assert.ok(era[section].includes(q.subject.era), q.id + ' : époque'));
    });
    assert.strictEqual(G.subjectsOf('all').length, M.FICHES.length);
    assert.strictEqual(G.subjectsOf('femmes').length, M.FICHES.filter(f => f.f).length);
    assert.ok(G.subjectsOf('talmud').length >= 8);
    // la série des femmes : des fausses pistes de femmes pour « qui était… ? »
    const who = G.pick('femmes', seeded(3)).filter(q => q.type === 'who');
    who.forEach(q => q.options.forEach(o => assert.ok(M.get(o.id).f, o.id)));
});

test('chaque personnage au plus une fois par partie quand la série est assez longue', () => {
    ['all', 'bible', 'later'].forEach(section => {
        for (let i = 1; i <= 50; i++) {
            const ids = G.pick(section, seeded(i)).map(q => q.subject.id);
            assert.strictEqual(new Set(ids).size, ids.length, section);
        }
    });
    // la série la plus courte (huit sages du Talmud) : au plus deux fois
    for (let i = 1; i <= 50; i++) {
        const counts = {};
        G.pick('talmud', seeded(i)).forEach(q => { counts[q.subject.id] = (counts[q.subject.id] || 0) + 1; });
        Object.keys(counts).forEach(id => assert.ok(counts[id] <= 2, id));
    }
});

test('jamais deux fois la même question sur la même fiche', () => {
    all((section, qs) => assert.strictEqual(new Set(qs.map(q => q.id)).size, qs.length, section));
});

test('une partie : 100 points la bonne réponse, la suite, la fin', () => {
    const g = G.createGame({ section: 'all', rng: seeded(11) });
    assert.strictEqual(g.questions.length, 10);
    let points = 0;
    for (let i = 0; i < 10; i++) {
        const q = G.question(g);
        const right = i % 2 === 0;
        const choice = right ? q.answer : (q.answer + 1) % 4;
        assert.deepStrictEqual(G.answer(g, choice), [right ? 'right' : 'wrong']);
        assert.deepStrictEqual(G.answer(g, q.answer), [], 'une seule réponse par question');
        if (right) points += 100;
        const res = G.next(g);
        assert.strictEqual(res.includes('done'), i === 9);
    }
    assert.strictEqual(g.score, points);
    assert.strictEqual(g.found, 5);
    assert.strictEqual(g.section, 'all');
    assert.strictEqual(G.createGame({ section: 'inconnue' }).section, 'all');
});

test('déterminisme : la même graine, les mêmes questions', () => {
    const a = G.pick('all', seeded(42)).map(q => q.id + q.options.map(o => o.id).join());
    const b = G.pick('all', seeded(42)).map(q => q.id + q.options.map(o => o.id).join());
    assert.deepStrictEqual(a, b);
});

test('le jeu est au catalogue, dans le rayon des sages, à plusieurs, avec un exemple valide', () => {
    const game = C.byId('metgame');
    assert.ok(game);
    assert.strictEqual(game.section, 'sages');
    assert.strictEqual(game.domain, 'sages');
    assert.strictEqual(game.multi, true);
    assert.ok(C.inSection('sages').some(g => g.id === 'metgame'));
    assert.deepStrictEqual(C.exampleProblems(game.ex || undefined), C.exampleProblems(game.ex || undefined));
});

test('les textes du jeu : une question et un nom pour chaque série et chaque type de source', () => {
    const ui = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ui', 'fr.json'), 'utf8')).metgame;
    ['job', 'who', 'source', 'when', 'kind'].forEach(t => assert.ok(ui['ask_' + t], 'ask_' + t));
    G.SECTIONS.forEach(s => assert.ok(ui['section_' + s], 'section_' + s));
    G.KINDS.forEach(k => assert.ok(ui['kind_' + k], 'kind_' + k));
    ['line_job', 'line_who', 'line_source', 'line_when', 'line_kind', 'extra', 'see_fiche'].forEach(k => assert.ok(ui[k], k));
});
