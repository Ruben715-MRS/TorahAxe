const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../js/lettersCore.js');

// Un générateur déterministe, pour des tirages reproductibles.
function seeded(seed) {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

test('lettres : 22 lettres, 5 finales, le Sin ; noms uniques, chaque lettre dans une leçon', () => {
    const base = L.LETTERS.filter(l => !l.final && l.ch !== 'שׂ');
    assert.strictEqual(base.length, 22);
    assert.strictEqual(L.LETTERS.filter(l => l.final).length, 5);
    assert.strictEqual(new Set(L.LETTERS.map(l => l.ch)).size, L.LETTERS.length);
    assert.strictEqual(new Set(L.LETTERS.map(l => l.name)).size, L.LETTERS.length);
    L.LETTERS.forEach(l => {
        assert.ok(l.lesson >= 1 && l.lesson <= L.LESSONS.length, l.ch + ' : leçon');
        assert.ok(l.note && l.note.length > 10, l.ch + ' : note');
        assert.strictEqual(typeof l.tr, 'string');
    });
    L.LETTERS.filter(l => l.final).forEach(l => assert.ok(L.byChar(l.final), l.ch + ' : lettre ordinaire inconnue'));
});

test('rite : le tav se lit « t » ou « s », le vav s\'appelle Vav ou Vov, le reste ne change pas', () => {
    const tav = L.byChar('ת');
    assert.strictEqual(L.soundOf(tav, 'sefarade'), 't');
    assert.strictEqual(L.soundOf(tav, 'ashkenaze'), 's');
    assert.strictEqual(L.nameOf(tav, 'ashkenaze'), 'Sav');
    assert.strictEqual(L.nameOf(L.byChar('ו'), 'ashkenaze'), 'Vov');
    assert.strictEqual(L.nameOf(L.byChar('ו'), 'sefarade'), 'Vav');
    assert.strictEqual(L.soundOf(L.byChar('ל'), 'ashkenaze'), 'l');
    assert.strictEqual(L.nameOf(L.byChar('ל'), 'inconnu'), 'Lamed');
});

test('lettres à deux sons : le point donne b, k, p', () => {
    ['ב', 'כ', 'פ'].forEach(c => assert.ok(L.byChar(c).dagesh, c));
    assert.strictEqual(L.byChar('ב').dagesh.tr, 'b');
    assert.strictEqual(L.byChar('ב').tr, 'v');
});

test('groupes : les lettres existent, et chaque groupe a une indication par lettre', () => {
    L.GROUPS.forEach(g => {
        assert.ok(g.letters.length >= 2, g.id);
        g.letters.forEach(c => { assert.ok(L.byChar(c), g.id + ' : ' + c); assert.ok(g.tips[c] && g.tips[c].length > 5, g.id + ' : ' + c + ' sans indication'); });
    });
    assert.deepStrictEqual(L.groupsOf(1), []);
});

test('mots : seulement des lettres déjà vues, aucun mot en tav final (la lecture dépend du rite)', () => {
    L.WORDS.forEach(w => {
        const chars = Array.from(w.he);
        chars.forEach(c => {
            const letter = L.byChar(c === 'ש' ? 'ש\u05C1' : c);   // les mots sont écrits sans points
            assert.ok(letter, w.he + ' : lettre ' + c + ' inconnue');
            assert.ok(letter.lesson <= w.lesson, w.he + ' : « ' + c + ' » (leçon ' + letter.lesson + ') dans un mot de la leçon ' + w.lesson);
        });
        assert.notStrictEqual(chars[chars.length - 1], 'ת', w.he + ' : finit par un tav');
        assert.ok(w.tr && w.fr);
    });
    for (let n = 1; n <= L.LESSONS.length; n++) assert.ok(L.wordsOf(n).length >= 4, 'leçon ' + n + ' : trop peu de mots');
});

test('leçons : chaque lettre est présentée une fois ; les cartes ont leur contenu', () => {
    const seen = {};
    for (let n = 1; n <= L.LESSONS.length; n++) {
        ['sefarade', 'ashkenaze'].forEach(rite => {
            const cards = L.lessonCards(n, rite, seeded(n));
            assert.strictEqual(cards[0].kind, 'intro');
            const fiches = cards.filter(c => c.kind === 'letter').map(c => c.ch);
            assert.deepStrictEqual(fiches, L.lettersOf(n).map(l => l.ch));
            if (rite === 'sefarade') fiches.forEach(c => { assert.ok(!seen[c], c + ' vue deux fois'); seen[c] = true; });
            cards.forEach(c => {
                if (c.kind === 'find') { assert.strictEqual(c.options.length, 4); assert.ok(c.options.includes(c.target)); assert.strictEqual(new Set(c.options).size, 4); }
                if (c.kind === 'sound') { assert.strictEqual(c.options.length, 4); assert.ok(c.options.includes(c.answer)); assert.strictEqual(new Set(c.options).size, 4); }
                if (c.kind === 'odd') { assert.strictEqual(c.cells.length, 6); assert.strictEqual(c.cells.filter(x => x === c.odd).length, 1); assert.strictEqual(c.cells[c.index], c.odd); assert.notStrictEqual(c.base, c.odd); }
                if (c.kind === 'pairs') { assert.strictEqual(c.letters.length, L.PAIRS_SIZE); assert.strictEqual(new Set(c.letters).size, L.PAIRS_SIZE); }
                if (c.kind === 'read') assert.strictEqual(c.word.lesson, n);
            });
            // Une carte « trouver » ne tombe que sur des lettres déjà vues.
            cards.filter(c => c.kind === 'find').forEach(c => c.options.forEach(o => assert.ok(L.byChar(o).lesson <= n)));
        });
    }
    assert.strictEqual(Object.keys(seen).length, L.LETTERS.length);
});

test('« trouver par le son » : jamais un son que partage une autre proposition', () => {
    for (let i = 1; i <= 40; i++) {
        L.lessonCards(3, 'sefarade', seeded(i)).filter(c => c.kind === 'find' && c.by === 'sound').forEach(c => {
            const s = L.soundOf(L.byChar(c.target), 'sefarade');
            assert.strictEqual(c.options.filter(o => L.soundOf(L.byChar(o), 'sefarade') === s).length, 1);
        });
    }
});

test('jeu : manches d\'intrus (une seule case différente, une lettre qui ressemble) et de paires', () => {
    L.MODES.forEach(mode => L.LEVELS.forEach(level => {
        const g = L.createGame({ mode, level, rng: seeded(7) });
        assert.ok(g.questions.length >= 5, mode + '/' + level);
        const pool = L.poolOf(level).map(l => l.ch);
        g.questions.forEach(q => {
            if (q.type === 'odd') {
                assert.strictEqual(q.cells.length, L.ODD_SIZE);
                assert.strictEqual(q.cells.filter(c => c === q.intruder).length, 1);
                assert.strictEqual(q.cells[q.answer], q.intruder);
                assert.ok(pool.includes(q.base) && pool.includes(q.intruder), 'lettre hors niveau');
                const group = L.GROUPS.filter(x => x.id === q.group)[0];
                assert.ok(group.letters.includes(q.base) && group.letters.includes(q.intruder));
            } else {
                assert.strictEqual(q.letters.length, L.PAIRS_SIZE);
                q.letters.forEach(c => assert.ok(pool.includes(c)));
            }
        });
    }));
    const only = L.createGame({ mode: 'intrus', level: 'debut', rng: seeded(3) });
    assert.strictEqual(only.questions.length, 10);
    assert.ok(only.questions.every(q => q.type === 'odd'));
    assert.ok(!L.poolOf('debut').some(l => l.lesson > 3));
});

test('jeu : le score, 100 points par manche, jusqu\'à deux erreurs aux paires', () => {
    const g = L.createGame({ mode: 'all', level: 'toutes', rng: seeded(11) });
    const results = [];
    g.questions.forEach(() => {
        const q = L.question(g);
        const choice = q.type === 'odd' ? q.answer : 2;
        results.push(L.answer(g, choice)[0]);
        L.next(g);
    });
    assert.ok(results.every(r => r === 'right'));
    assert.strictEqual(g.score, g.questions.length * 100);
    assert.ok(g.over);
    const h = L.createGame({ mode: 'paires', level: 'debut', rng: seeded(5) });
    assert.deepStrictEqual(L.answer(h, 3), ['wrong']);
    assert.strictEqual(h.score, 0);
    assert.deepStrictEqual(L.answer(h, 0), []);   // déjà répondu
    const o = L.createGame({ mode: 'intrus', level: 'debut', rng: seeded(5) });
    const q = L.question(o);
    assert.deepStrictEqual(L.answer(o, (q.answer + 1) % q.cells.length), ['wrong']);
});

test('paires : une tuile de lettre et une tuile de nom par lettre, le nom suit le rite', () => {
    const tiles = L.pairTiles(['ת', 'ו', 'ל', 'מ'], 'ashkenaze', seeded(2));
    assert.strictEqual(tiles.length, 8);
    assert.strictEqual(tiles.filter(t => t.side === 'letter').length, 4);
    assert.ok(tiles.some(t => t.side === 'name' && t.text === 'Sav' && t.id === 'ת'));
    assert.ok(tiles.some(t => t.side === 'name' && t.text === 'Vov'));
});

test('écran : les fonctions et les identifiants que le HTML et le catalogue appellent existent', () => {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const app = fs.readFileSync(path.join(root, 'js/app/letters.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/app/letters-game.js'), 'utf8');
    const ui = JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8'));
    ['lettersBack', 'lettersNext', 'toolLettersInit', 'openLetGame', 'letgameStart', 'letgameContinue', 'letgameBack'].forEach(f => assert.match(app, new RegExp('function ' + f + '\\('), f));
    ['letters-rite', 'letters-menu', 'letters-lesson', 'letters-card', 'letters-next', 'letters-progress', 'letters-bar-fill', 'letters-lesson-title', 'letters-train'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id));
    assert.ok(html.includes('js/lettersCore.js') && html.includes('js/app/letters.js') && html.includes('js/app/letters-game.js'));
    // Toutes les clés `t('letters.…')` et `t('letgame.…')` utilisées existent.
    const used = new Set();
    (app.match(/['"](letters|letgame)\.[a-z_0-9]+['"]/g) || []).forEach(k => used.add(k.slice(1, -1)));
    used.forEach(k => {
        if (k.endsWith('_')) return;   // clé construite (chapter_N, section_mode…) : vérifiée plus bas
        const [a, b] = k.split('.');
        assert.strictEqual(typeof ui[a][b], 'string', k + ' absente de ui/fr.json');
    });
    for (let n = 1; n <= L.CHAPTERS; n++) assert.ok(ui.letters['chapter_' + n]);
    L.MODES.forEach(m => assert.ok(ui.letgame['section_' + m]));
    L.LEVELS.forEach(l => assert.ok(ui.letgame['level_' + l]));
    ['odd', 'pairs'].forEach(k => assert.ok(ui.letgame['ask_' + k]));
});
