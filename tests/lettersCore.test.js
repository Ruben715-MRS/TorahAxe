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

// Le niveau de leçon de chaque signe d'un mot pointé (les points du daguesh et du chin sont connus dès la leçon 4).
const MARK_LESSON = { '\u05B7': 6, '\u05B8': 6, '\u05B6': 6, '\u05B5': 6, '\u05B4': 6, '\u05B9': 7, '\u05BB': 7, '\u05B0': 8, '\u05BC': 4, '\u05C1': 1, '\u05C2': 4 };

test('mots : seulement des lettres et des voyelles déjà vues ; le tav final a sa lecture ashkénaze', () => {
    L.WORDS.forEach(w => {
        Array.from(w.he).filter(c => /[\u05B0-\u05C2]/.test(c)).forEach(m => {
            assert.ok(MARK_LESSON[m] !== undefined, w.he + ' : signe ' + m.charCodeAt(0).toString(16) + ' inconnu');
            assert.ok(MARK_LESSON[m] <= w.lesson, w.he + ' : voyelle de la leçon ' + MARK_LESSON[m] + ' dans un mot de la leçon ' + w.lesson);
        });
        if (w.lesson >= 6) assert.ok(/[\u05B0-\u05BC]/.test(w.he), w.he + ' : un mot de voyelles sans voyelle');
        else assert.ok(!/[\u05B0-\u05BB]/.test(w.he), w.he + ' : un mot sans voyelles avec une voyelle');
        const chars = Array.from(w.he.replace(/[\u05B0-\u05C7]/g, ''));
        chars.forEach(c => {
            const letter = L.byChar(c === 'ש' ? 'ש\u05C1' : c);   // les mots sont écrits sans points
            assert.ok(letter, w.he + ' : lettre ' + c + ' inconnue');
            assert.ok(letter.lesson <= w.lesson, w.he + ' : « ' + c + ' » (leçon ' + letter.lesson + ') dans un mot de la leçon ' + w.lesson);
        });
        if (chars[chars.length - 1] === 'ת') assert.ok(w.trAsh, w.he + ' : finit par un tav, sans lecture ashkénaze');
        assert.ok(w.tr && w.fr);
        assert.strictEqual(L.wordTr(w, 'sefarade'), w.tr);
        assert.strictEqual(L.wordTr(w, 'ashkenaze'), w.trAsh || w.tr);
    });
    for (let n = 1; n <= 9; n++) assert.ok(L.wordsOf(n).length >= 4, 'leçon ' + n + ' : trop peu de mots');
    assert.strictEqual(L.LESSONS.length, 18);
    assert.strictEqual(L.CHAPTERS, 9);
});

test('leçons : chaque lettre est présentée une fois ; les cartes ont leur contenu', () => {
    const seen = {};
    for (let n = 1; n <= 5; n++) {
        ['sefarade', 'ashkenaze'].forEach(rite => {
            const cards = L.lessonCards(n, rite, seeded(n));
            assert.strictEqual(cards[0].kind, 'intro');
            const fiches = cards.filter(c => c.kind === 'letter').map(c => c.ch);
            assert.deepStrictEqual(fiches, L.lettersOf(n).map(l => l.ch));
            if (rite === 'sefarade') fiches.forEach(c => { assert.ok(!seen[c], c + ' vue deux fois'); seen[c] = true; });
            cards.forEach(c => {
                if (c.kind === 'find') { assert.strictEqual(c.options.length, 4); assert.ok(c.options.includes(c.target)); assert.strictEqual(new Set(c.options).size, 4); assert.ok(c.by === 'name' ? c.name : c.tr); }
                if (c.kind === 'sound') { assert.strictEqual(c.options.length, 4); assert.ok(c.options.includes(c.answer)); assert.strictEqual(new Set(c.options).size, 4); }
                if (c.kind === 'odd') { assert.strictEqual(c.cells.length, 6); assert.strictEqual(c.cells.filter(x => x === c.odd).length, 1); assert.strictEqual(c.cells[c.index], c.odd); assert.notStrictEqual(c.base, c.odd); }
                if (c.kind === 'pairs') { assert.strictEqual(c.items.length, L.PAIRS_SIZE); assert.strictEqual(new Set(c.items.map(i => i.id)).size, L.PAIRS_SIZE); }
                if (c.kind === 'compare') c.items.forEach(i => assert.ok(i.he && i.name && i.tip));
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
        if (['syllabes', 'rachi', 'manuscrit', 'ecritures', 'mots'].includes(mode)) return;
        const pool = L.poolOf(level).map(l => l.ch);
        g.questions.forEach(q => {
            if (['syllabes', 'rachi', 'manuscrit', 'ecritures', 'mots'].includes(mode)) return;   // jouées à part, plus bas
            if (q.type === 'hunt') {
                assert.ok(pool.includes(q.target));
                q.cells.forEach(c => assert.ok(pool.includes(c)));
                return;
            }
            if (q.type === 'odd') {
                assert.strictEqual(q.cells.length, L.ODD_SIZE);
                assert.strictEqual(q.cells.filter(c => c === q.intruder).length, 1);
                assert.strictEqual(q.cells[q.answer], q.intruder);
                assert.ok(pool.includes(q.base) && pool.includes(q.intruder), 'lettre hors niveau');
                const group = L.GROUPS.filter(x => x.id === q.group)[0];
                assert.ok(group.letters.includes(q.base) && group.letters.includes(q.intruder));
            } else {
                assert.strictEqual(q.items.length, L.PAIRS_SIZE);
                q.items.forEach(i => assert.ok(pool.includes(i.he)));
            }
        });
    }));
    const only = L.createGame({ mode: 'intrus', level: 'debut', rng: seeded(3) });
    assert.strictEqual(only.questions.length, 10);
    assert.ok(only.questions.every(q => q.type === 'odd'));
    assert.ok(!L.poolOf('debut').some(l => l.lesson > 3));
    const rite = L.createGame({ mode: 'paires', level: 'toutes', rite: 'ashkenaze', rng: seeded(9) });
    rite.questions.forEach(q => q.items.forEach(i => assert.strictEqual(i.label, L.nameOf(L.byChar(i.he), 'ashkenaze'))));
});

test('jeu : le score, 100 points par manche, jusqu\'à deux erreurs aux paires', () => {
    const g = L.createGame({ mode: 'all', level: 'toutes', rng: seeded(11) });
    const results = [];
    g.questions.forEach(() => {
        const q = L.question(g);
        const choice = q.type === 'odd' ? q.answer : q.type === 'pairs' ? 2 : q.type === 'hunt' ? 1 : 0;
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
    const tiles = L.pairTiles(['ת', 'ו', 'ל', 'מ'].map(ch => ({ id: ch, he: ch, label: L.nameOf(L.byChar(ch), 'ashkenaze') })), seeded(2));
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
    assert.ok(app.includes('letgame-modes'));
    L.LEVELS.forEach(l => assert.ok(ui.letgame['level_' + l]));
    ['odd', 'pairs'].forEach(k => assert.ok(ui.letgame['ask_' + k]));
});

// --- Les voyelles et les syllabes ----------------------------------------------------------------------------------------------------------------
test('voyelles : chaque voyelle a sa leçon, sa forme et sa lecture ; le Kamats se lit « o » chez les ashkénazes', () => {
    L.VOWELS.forEach(v => {
        assert.ok(v.lesson >= 6 && v.lesson <= 8, v.id);
        assert.ok(v.fmt.includes('{c}') && v.note.length > 10 && v.name && v.tr, v.id);
    });
    assert.strictEqual(new Set(L.VOWELS.map(v => v.id)).size, L.VOWELS.length);
    assert.strictEqual(L.vowelSound(L.vowel('kamats'), 'sefarade'), 'a');
    assert.strictEqual(L.vowelSound(L.vowel('kamats'), 'ashkenaze'), 'o');
    assert.strictEqual(L.vowelSound(L.vowel('patah'), 'ashkenaze'), 'a');
    assert.strictEqual(L.syllable('מ', 'kamats', 'ashkenaze').tr, 'mo');
    assert.strictEqual(L.syllable('מ', 'kamats', 'sefarade').tr, 'ma');
    assert.strictEqual(L.syllable('מ', 'shuruk', 'sefarade').he, 'מוּ');
    assert.strictEqual(L.syllable('מ', 'hirikm', 'sefarade').he, 'מִי');
    assert.ok(!L.vowelsUpTo(9).some(v => v.silent), 'le Chéva n\'entre pas dans les syllabes à lire');
    L.VOWEL_GROUPS.forEach(g => g.forms.forEach(id => { assert.ok(L.vowel(id)); assert.ok(g.tips[id]); }));
});

test('leçons de voyelles : fiches, exercices bien formés, lectures distinctes dans les propositions', () => {
    for (let n = 6; n <= 9; n++) {
        ['sefarade', 'ashkenaze'].forEach(rite => {
            for (let seed = 1; seed <= 15; seed++) {
                const cards = L.lessonCards(n, rite, seeded(seed * 31 + n));
                assert.strictEqual(cards[0].kind, 'intro');
                assert.deepStrictEqual(cards.filter(c => c.kind === 'vowel').map(c => c.id), L.vowelsOf(n).map(v => v.id));
                cards.forEach(c => {
                    if (c.kind === 'find') { assert.strictEqual(new Set(c.options).size, c.options.length); assert.ok(c.options.length >= 3); assert.ok(c.options.includes(c.target)); }
                    if (c.kind === 'sound') { assert.ok(c.options.includes(c.answer)); assert.strictEqual(new Set(c.options).size, c.options.length); }
                    if (c.kind === 'odd') { assert.strictEqual(c.cells[c.index], c.odd); assert.strictEqual(c.cells.filter(x => x === c.odd).length, 1); }
                    if (c.kind === 'pairs') { assert.strictEqual(new Set(c.items.map(i => i.label)).size, L.PAIRS_SIZE, 'deux syllabes se lisent pareil'); }
                    if (c.kind === 'compose') {
                        assert.ok(c.consonants.includes(c.ch));
                        assert.ok(c.vowels.some(v => v.tr === c.vtr), 'aucune voyelle ne donne la bonne lecture');
                        assert.strictEqual(c.vowels.filter(v => v.tr === c.vtr).length, 1);
                        assert.strictEqual(new Set(c.consonants).size, c.consonants.length);
                    }
                    if (c.kind === 'read') assert.strictEqual(c.word.lesson, n);
                });
                // Seules des voyelles déjà vues dans les exercices.
                cards.filter(c => c.kind === 'compose').forEach(c => c.vowels.forEach(v => assert.ok(L.vowel(v.id).lesson <= n)));
            }
        });
    }
});

test('jeu des syllabes : l\'intrus change la voyelle d\'une même consonne ; les paires associent syllabe et lecture', () => {
    ['sefarade', 'ashkenaze'].forEach(rite => {
        const g = L.createGame({ mode: 'syllabes', rite, rng: seeded(4) });
        assert.ok(g.questions.length >= 6);
        g.questions.forEach(q => {
            if (q.type === 'odd') {
                assert.ok(q.syl);
                assert.strictEqual(q.cells.length, L.ODD_SIZE);
                assert.strictEqual(q.cells.filter(c => c === q.intruder).length, 1);
                assert.strictEqual(q.cells[q.answer], q.intruder);
                // La même consonne, deux voyelles qui se ressemblent.
                const strip = x => x.replace(/[\u05B0-\u05C7]/g, '');
                assert.strictEqual(strip(q.base)[0], strip(q.intruder)[0]);
                assert.ok(L.VOWEL_GROUPS.some(x => x.id === q.group));
            } else {
                assert.strictEqual(q.items.length, L.PAIRS_SIZE);
                assert.strictEqual(new Set(q.items.map(i => i.label)).size, L.PAIRS_SIZE);
                q.items.forEach(i => assert.ok(/[\u05B0-\u05BC]/.test(i.he)));
            }
        });
        const asked = L.createGame({ mode: 'syllabes', rite, rng: seeded(4) });
        asked.questions.forEach(q => { const r = L.answer(asked, q.type === 'odd' ? q.answer : 0); assert.deepStrictEqual(r, ['right']); L.next(asked); });
        assert.strictEqual(asked.score, asked.questions.length * 100);
    });
    const ash = L.syllable('מ', 'kamats', 'ashkenaze');
    const g = L.createGame({ mode: 'syllabes', rite: 'ashkenaze', rng: seeded(12) });
    g.questions.filter(q => q.type === 'pairs').forEach(q => q.items.forEach(i => { if (/\u05B8/.test(i.he) && !/\u05D4/.test(i.he)) assert.ok(i.label.endsWith('o'), i.he + ' ' + i.label); }));
    assert.strictEqual(ash.tr, 'mo');
});

// --- L'écriture Rachi ----------------------------------------------------------------------------------------------------------------------------
test('Rachi : les 22 lettres et les 5 finales, chacune dans une seule leçon, et chacune avec sa lettre carrée', () => {
    assert.strictEqual(L.RASHI.length, 27);
    assert.strictEqual(new Set(L.RASHI.map(r => r.ch)).size, 27);
    L.RASHI.forEach(r => {
        assert.ok(r.lesson >= 10 && r.lesson <= 13, r.ch);
        const sq = L.squareOf(r.ch);
        assert.ok(sq, r.ch + ' : pas de lettre carrée');
        assert.strictEqual(sq.ch.charAt(0), r.ch);
    });
    // Toutes les lettres du cours (hors le Sin, qui a le dessin du Chin) ont une forme Rachi.
    L.LETTERS.filter(l => l.ch !== 'ש\u05C2').forEach(l => assert.ok(L.RASHI.some(r => L.squareOf(r.ch) === l), l.ch + ' sans forme Rachi'));
    L.RASHI_GROUPS.forEach(g => g.letters.forEach(c => { assert.ok(L.RASHI.some(r => r.ch === c)); assert.ok(g.tips[c] && g.tips[c].length > 5, c); }));
});

test('Rachi : mots seulement avec des lettres déjà vues en Rachi ; les phrases sont à la leçon 14', () => {
    L.RASHI_WORDS.forEach(w => {
        Array.from(w.he).filter(c => c !== ' ').forEach(c => {
            const r = L.RASHI.filter(x => x.ch === c)[0];
            assert.ok(r, w.he + ' : lettre ' + c + ' absente du Rachi');
            if (w.lesson < 14) assert.ok(r.lesson <= w.lesson, w.he + ' : « ' + c + ' » (leçon ' + r.lesson + ') dans un mot de la leçon ' + w.lesson);
        });
        assert.ok(!/[\u05B0-\u05C7]/.test(w.he), w.he + ' : le Rachi n\'a pas de voyelles');
        assert.ok(w.tr && w.fr);
        if (/ת(\s|$)/.test(w.he)) assert.ok(w.trAsh, w.he + ' : tav final sans lecture ashkénaze');
        assert.strictEqual(L.wordTr(w, 'ashkenaze'), w.trAsh || w.tr);
    });
    for (let n = 10; n <= 14; n++) assert.ok(L.rashiWordsOf(n).length >= 4, 'leçon ' + n);
});

test('leçons Rachi : fiches de chaque lettre, exercices bien formés dans les deux sens', () => {
    const seen = {};
    for (let n = 10; n <= 14; n++) {
        for (let seed = 1; seed <= 12; seed++) {
            const cards = L.lessonCards(n, 'sefarade', seeded(seed * 17 + n));
            assert.strictEqual(cards[0].kind, 'intro');
            assert.deepStrictEqual(cards.filter(c => c.kind === 'rletter').map(c => c.ch), L.rashiOf(n).map(r => r.ch));
            if (seed === 1) cards.filter(c => c.kind === 'rletter').forEach(c => { assert.ok(!seen[c.ch]); seen[c.ch] = true; assert.ok(c.name); });
            cards.forEach(c => {
                if (c.kind === 'rpick') {
                    assert.ok(['toSquare', 'toRashi'].includes(c.dir));
                    assert.strictEqual(c.options.length, 4);
                    assert.strictEqual(new Set(c.options).size, 4);
                    assert.ok(c.options.includes(c.answer));
                    c.options.forEach(o => assert.ok(L.RASHI.some(r => r.ch === o && r.lesson <= Math.min(n, 13))));
                }
                if (c.kind === 'odd') { assert.ok(c.rashi); assert.strictEqual(c.cells[c.index], c.odd); assert.strictEqual(c.cells.filter(x => x === c.odd).length, 1); assert.notStrictEqual(c.base, c.odd); }
                if (c.kind === 'pairs') { assert.ok(c.rashi); assert.strictEqual(new Set(c.items.map(i => i.id)).size, L.PAIRS_SIZE); c.items.forEach(i => assert.ok(i.labelHe && i.rashi && i.he === i.label)); }
                if (c.kind === 'read') { assert.ok(c.rashi); assert.strictEqual(c.word.lesson, n); }
                if (c.kind === 'compare') { assert.ok(c.rashi); c.items.forEach(i => assert.ok(i.tip)); }
            });
        }
    }
    assert.strictEqual(Object.keys(seen).length, 27);
});

// --- L'écriture manuscrite (chapitre bonus, leçons 15 à 18) -----------------------------------------------------------------------------------
test('manuscrite : les 22 lettres et les 5 finales, chacune dans une seule leçon (15 à 17), avec sa lettre carrée', () => {
    assert.strictEqual(L.CURSIVE.length, 27);
    assert.strictEqual(new Set(L.CURSIVE.map(r => r.ch)).size, 27);
    L.CURSIVE.forEach(r => {
        assert.ok(r.lesson >= 15 && r.lesson <= 17, r.ch);
        const sq = L.squareOf(r.ch);
        assert.ok(sq, r.ch + ' : pas de lettre carrée');
        assert.strictEqual(sq.ch.charAt(0), r.ch);
    });
    for (let n = 15; n <= 17; n++) assert.strictEqual(L.cursiveOf(n).length, 9, 'leçon ' + n);
    L.CURSIVE_GROUPS.forEach(g => g.letters.forEach(c => { assert.ok(L.CURSIVE.some(r => r.ch === c)); assert.ok(g.tips[c] && g.tips[c].length > 5, c); }));
    // Les leçons 15 à 18 existent, dans les deux derniers chapitres.
    for (let n = 15; n <= 18; n++) { const l = L.lesson(n); assert.ok(l && l.title && l.intro.length > 40, 'leçon ' + n); assert.ok(l.chapter >= 8 && l.chapter <= L.CHAPTERS); }
});

test('manuscrite : mots sans voyelles, seulement avec des lettres déjà vues ; les formules sont à la leçon 18', () => {
    L.CURSIVE_WORDS.forEach(w => {
        Array.from(w.he).filter(c => c !== ' ').forEach(c => {
            const r = L.CURSIVE.filter(x => x.ch === c)[0];
            assert.ok(r, w.he + ' : lettre ' + c + ' absente de la manuscrite');
            if (w.lesson < 18) assert.ok(r.lesson <= w.lesson, w.he + ' : « ' + c + ' » (leçon ' + r.lesson + ') dans un mot de la leçon ' + w.lesson);
        });
        assert.ok(!/[\u05B0-\u05C7]/.test(w.he), w.he + ' : pas de voyelles en manuscrit');
        assert.ok(w.tr && w.fr);
        if (w.lesson < 18) assert.ok(w.he.indexOf(' ') < 0, w.he + ' : une formule avant la leçon 18');
        if (/ת(\s|$)/.test(w.he)) assert.ok(w.trAsh, w.he + ' : tav final sans lecture ashkénaze');
        assert.strictEqual(L.wordTr(w, 'ashkenaze'), w.trAsh || w.tr);
    });
    for (let n = 15; n <= 18; n++) assert.ok(L.cursiveWordsOf(n).length >= 6, 'leçon ' + n);
});

test('leçons manuscrites : fiches de chaque lettre, carte « chaque main écrit à sa façon » en 15, exercices bien formés', () => {
    const seen = {};
    for (let n = 15; n <= 18; n++) {
        for (let seed = 1; seed <= 12; seed++) {
            const cards = L.lessonCards(n, 'sefarade', seeded(seed * 23 + n));
            assert.strictEqual(cards[0].kind, 'intro');
            assert.strictEqual(cards.filter(c => c.kind === 'styles').length, n === 15 ? 1 : 0);
            assert.deepStrictEqual(cards.filter(c => c.kind === 'rletter').map(c => c.ch), L.cursiveOf(n).map(r => r.ch));
            if (seed === 1) cards.filter(c => c.kind === 'rletter').forEach(c => { assert.ok(c.cursive && !seen[c.ch]); seen[c.ch] = true; assert.ok(c.name); });
            cards.filter(c => c.kind !== 'intro' && c.kind !== 'styles').forEach(c => assert.ok(c.cursive, c.kind + ' : pas marquée manuscrite'));
            cards.forEach(c => {
                if (c.kind === 'rpick') {
                    assert.strictEqual(c.options.length, 4);
                    assert.strictEqual(new Set(c.options).size, 4);
                    assert.ok(c.options.includes(c.answer));
                    c.options.forEach(o => assert.ok(L.CURSIVE.some(r => r.ch === o && r.lesson <= Math.min(n, 17))));
                }
                if (c.kind === 'odd') { assert.strictEqual(c.cells[c.index], c.odd); assert.strictEqual(c.cells.filter(x => x === c.odd).length, 1); assert.notStrictEqual(c.base, c.odd); }
                if (c.kind === 'pairs') { assert.strictEqual(new Set(c.items.map(i => i.id)).size, L.PAIRS_SIZE); c.items.forEach(i => assert.ok(i.labelHe && i.rashi && i.cursive && i.he === i.label)); }
                if (c.kind === 'read') assert.strictEqual(c.word.lesson, n);
                if (c.kind === 'compare') c.items.forEach(i => assert.ok(i.tip));
            });
        }
    }
    assert.strictEqual(Object.keys(seen).length, 27);
});

test('leçons Rachi : aucune carte n\'est marquée manuscrite', () => {
    for (let n = 10; n <= 14; n++) L.lessonCards(n, 'sefarade', seeded(n)).forEach(c => assert.ok(!c.cursive && !(c.items || []).some(i => i.cursive), 'leçon ' + n + ' : ' + c.kind));
});

test('police manuscrite : Gveret Levin par défaut, Playpen au choix, le reste est ignoré', () => {
    assert.deepStrictEqual(L.CURSIVE_FONTS, ['gveret', 'playpen']);
    assert.strictEqual(L.normalizeCursiveFont('playpen'), 'playpen');
    assert.strictEqual(L.normalizeCursiveFont('gveret'), 'gveret');
    [undefined, null, '', 'arial', 42].forEach(v => assert.strictEqual(L.normalizeCursiveFont(v), 'gveret'));
});

test('polices manuscrites : fichiers, licences et réglage présents dans le CSS et l\'écran', () => {
    const root = path.join(__dirname, '..');
    ['assets/fonts/torah/gveret-levin-400.woff2', 'assets/fonts/torah/playpen-sans-hebrew-400.woff2', 'assets/fonts/torah/LICENSE-gveret-levin.txt', 'assets/fonts/torah/LICENSE-playpen-sans-hebrew.txt']
        .forEach(f => assert.ok(fs.existsSync(path.join(root, f)), f));
    assert.match(fs.readFileSync(path.join(root, 'assets/fonts/torah/LICENSE-playpen-sans-hebrew.txt'), 'utf8'), /SIL OPEN FONT LICENSE/);
    const fonts = fs.readFileSync(path.join(root, 'css/fonts.css'), 'utf8');
    assert.match(fonts, /font-family: 'HX Gveret'/);
    assert.match(fonts, /font-family: 'HX Playpen'/);
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    assert.match(css, /:root\[data-cursive-font="playpen"\] \{ --cursive-font: 'HX Playpen'/);
    assert.match(css, /\.let-word\.is-cursive \{/);
    const app = fs.readFileSync(path.join(root, 'js/app/letters.js'), 'utf8');
    assert.match(app, /data-cursive-font/);
    assert.match(app, /lettersCursiveFontSet\(id\)/);
});

test('jeu Rachi : intrus parmi des formes voisines, paires forme Rachi / lettre carrée', () => {
    const g = L.createGame({ mode: 'rachi', rng: seeded(21) });
    assert.ok(g.questions.length >= 6);
    g.questions.forEach(q => {
        assert.ok(q.rashi);
        if (q.type === 'odd') {
            assert.strictEqual(q.cells.length, L.ODD_SIZE);
            assert.strictEqual(q.cells.filter(c => c === q.intruder).length, 1);
            assert.strictEqual(q.cells[q.answer], q.intruder);
            const grp = L.RASHI_GROUPS.filter(x => x.id === q.group)[0];
            assert.ok(grp.letters.includes(q.base) && grp.letters.includes(q.intruder));
        } else {
            assert.strictEqual(q.items.length, L.PAIRS_SIZE);
            assert.strictEqual(new Set(q.items.map(i => i.id)).size, L.PAIRS_SIZE);
        }
    });
    g.questions.forEach(q => { assert.deepStrictEqual(L.answer(g, q.type === 'odd' ? q.answer : 1), ['right']); L.next(g); });
    assert.strictEqual(g.score, g.questions.length * 100);
});

test('jeu « La chasse » : un mode à part, rien que des chasses à la lettre, à chaque niveau', () => {
    assert.ok(L.MODES.includes('chasse'));
    L.LEVELS.forEach(level => {
        const g = L.createGame({ mode: 'chasse', level, rng: seeded(11) });
        assert.ok(g.questions.length >= 5, level);
        const pool = L.poolOf(level).map(l => l.ch);
        g.questions.forEach(q => {
            assert.strictEqual(q.type, 'hunt');
            assert.strictEqual(q.targets.length, L.HUNT_TARGETS);
            assert.ok(pool.includes(q.target));
        });
        assert.strictEqual(new Set(g.questions.map(q => q.id)).size, g.questions.length);
    });
});

test('jeu manuscrit : intrus parmi des formes voisines, paires forme manuscrite / lettre carrée', () => {
    for (let seed = 1; seed <= 10; seed++) {
        const g = L.createGame({ mode: 'manuscrit', rng: seeded(seed * 5) });
        assert.ok(g.questions.length >= 6);
        g.questions.forEach(q => {
            assert.ok(q.rashi && q.cursive);
            if (q.type === 'odd') {
                assert.strictEqual(q.cells.length, L.ODD_SIZE);
                assert.strictEqual(q.cells.filter(c => c === q.intruder).length, 1);
                assert.strictEqual(q.cells[q.answer], q.intruder);
                const grp = L.CURSIVE_GROUPS.filter(x => x.id === q.group)[0];
                assert.ok(grp.letters.includes(q.base) && grp.letters.includes(q.intruder));
            } else {
                assert.strictEqual(q.items.length, L.PAIRS_SIZE);
                assert.strictEqual(new Set(q.items.map(i => i.id)).size, L.PAIRS_SIZE);
                q.items.forEach(i => assert.ok(i.cursive && L.CURSIVE.some(r => r.ch === i.he)));
            }
        });
        g.questions.forEach(q => { assert.deepStrictEqual(L.answer(g, q.type === 'odd' ? q.answer : 1), ['right']); L.next(g); });
        assert.strictEqual(g.score, g.questions.length * 100);
    }
    // Le jeu Rachi, lui, n'a aucune carte manuscrite.
    L.createGame({ mode: 'rachi', rng: seeded(3) }).questions.forEach(q => assert.ok(!q.cursive && !(q.items || []).some(i => i.cursive)));
});

test('jeu « Les écritures » : quatre manches Rachi et quatre manuscrites ; les anciens modes restent jouables', () => {
    assert.ok(L.MODES.includes('ecritures'));
    assert.ok(!L.MODES.includes('rachi') && !L.MODES.includes('manuscrit'));
    for (let seed = 1; seed <= 10; seed++) {
        const g = L.createGame({ mode: 'ecritures', rng: seeded(seed * 3) });
        assert.strictEqual(g.mode, 'ecritures');
        assert.strictEqual(g.questions.length, 8);
        assert.ok(g.questions.every(q => q.rashi));
        assert.strictEqual(g.questions.filter(q => q.cursive).length, 4);
        assert.strictEqual(new Set(g.questions.map(q => q.id)).size, g.questions.length);
    }
    assert.strictEqual(L.createGame({ mode: 'rachi', rng: seeded(1) }).mode, 'rachi');
    assert.strictEqual(L.createGame({ mode: 'constructor', rng: seeded(1) }).mode, 'all');
});

test('Rachi : les deux polices sont dans le dépôt avec leur licence ; l\'imprimée est celle par défaut, Noto est un réglage', () => {
    const root = path.join(__dirname, '..');
    const dir = path.join(root, 'assets/fonts/torah');
    ['rashi-imprime-400.woff2', 'noto-rashi-hebrew-400.woff2'].forEach(f => {
        assert.ok(fs.existsSync(path.join(dir, f)), f);
        assert.ok(fs.statSync(path.join(dir, f)).size < 20000, f + ' : police trop lourde');
        assert.strictEqual(fs.readFileSync(path.join(dir, f)).slice(0, 4).toString(), 'wOF2', f + ' : pas un woff2');
    });
    assert.match(fs.readFileSync(path.join(dir, 'LICENSE-noto-rashi-hebrew.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
    assert.match(fs.readFileSync(path.join(dir, 'LICENSE-rashi-imprime.txt'), 'utf8'), /Schmiedel/);
    const fonts = fs.readFileSync(path.join(root, 'css/fonts.css'), 'utf8');
    assert.match(fonts, /font-family: 'HX Rashi';[\s\S]*?rashi-imprime-400\.woff2/);
    assert.match(fonts, /font-family: 'HX Rashi Noto';[\s\S]*?noto-rashi-hebrew-400\.woff2/);
    const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
    assert.match(css, /:root \{ --rashi-font: 'HX Rashi',/);
    assert.match(css, /:root\[data-rashi-font="noto"\] \{ --rashi-font: 'HX Rashi Noto'/);
    // Le script de conversion est dans le dépôt : la police d'origine n'a pas de lettres Unicode hébraïques.
    assert.ok(fs.existsSync(path.join(root, 'scripts/rashi_font_convert.py')));
});

// --- Les formats de manche : chasse, écrire, assembler, lecture éclair -------------------------------------------------------------------------------
test('mots syllabés : les morceaux redonnent un mot du cours, avec sa lecture, dans les deux rites', () => {
    assert.ok(L.SYLLABLE_WORDS.length >= 12);
    L.SYLLABLE_WORDS.forEach(w => {
        const word = L.wordOfHe(w.he);
        assert.ok(word, w.he + ' : absent des mots du cours (WORDS)');
        assert.strictEqual(L.syllableWordTr(w, 'sefarade'), word.tr, w.he + ' : lecture séfarade');
        assert.strictEqual(L.syllableWordTr(w, 'ashkenaze'), word.trAsh || word.tr, w.he + ' : lecture ashkénaze');
        assert.ok(w.parts.length >= 2 && w.parts.length <= 3);
        w.parts.forEach(p => assert.ok(/[\u05B0-\u05BC]/.test(p.he), p.he + ' : syllabe sans voyelle'));
    });
});

test('chasse à la lettre : quatre cases de la lettre, les autres sont ses voisines', () => {
    for (let seed = 1; seed <= 30; seed++) {
        ['debut', 'toutes'].forEach(level => {
            const pool = L.poolOf(level);
            const q = L.qHunt(pool, {}, 'sefarade', seeded(seed));
            assert.strictEqual(q.cells.length, L.ODD_SIZE);
            assert.strictEqual(q.targets.length, L.HUNT_TARGETS);
            assert.strictEqual(new Set(q.targets).size, L.HUNT_TARGETS);
            q.cells.forEach((c, i) => assert.strictEqual(c === q.target, q.targets.includes(i)));
            const group = L.GROUPS.filter(x => x.id === q.group)[0];
            q.cells.forEach(c => assert.ok(group.letters.includes(c)));
            assert.ok(q.cells.some(c => c !== q.target), 'rien à écarter');
        });
    }
    const g = L.createGame({ mode: 'all', level: 'debut', rng: seeded(5) });
    assert.ok(g.questions.some(q => q.type === 'hunt'));
    const h = L.createGame({ questions: [L.qHunt(L.poolOf('debut'), {}, 'sefarade', seeded(8))], mode: 'all' });
    assert.deepStrictEqual(L.answer(h, 1), ['right']);   // une erreur permise
    const h2 = L.createGame({ questions: [L.qHunt(L.poolOf('debut'), {}, 'sefarade', seeded(8))], mode: 'all' });
    assert.deepStrictEqual(L.answer(h2, 2), ['wrong']);
});

test('jeu « Les mots » : écrire, recopier le Rachi ou le manuscrit, assembler, lecture éclair', () => {
    ['sefarade', 'ashkenaze'].forEach(rite => {
        for (let seed = 1; seed <= 12; seed++) {
            const g = L.createGame({ mode: 'mots', rite, rng: seeded(seed) });
            assert.strictEqual(g.questions.length, 10);
            const types = g.questions.map(q => q.type);
            assert.ok(types.includes('type') && types.includes('build') && types.includes('flash'));
            // Deux mots Rachi et deux mots manuscrits, tirés de leurs propres listes.
            assert.strictEqual(g.questions.filter(q => q.type === 'type' && q.rashi && !q.cursive).length, 2);
            const cursiveQs = g.questions.filter(q => q.type === 'type' && q.cursive);
            assert.strictEqual(cursiveQs.length, 2);
            cursiveQs.forEach(q => assert.ok(q.rashi && L.CURSIVE_WORDS.some(w => w.he === q.he), q.he));
            g.questions.filter(q => q.type === 'type' && q.rashi && !q.cursive).forEach(q => assert.ok(L.RASHI_WORDS.some(w => w.he === q.he), q.he));
            g.questions.forEach(q => {
                if (q.type === 'type') {
                    assert.ok(q.he.length >= 2 && q.he.length <= 5 && !q.he.includes(' '));
                    Array.from(q.he).forEach(c => assert.ok(L.KEYBOARD.includes(c), q.he + ' : « ' + c + ' » absent du clavier'));
                    assert.ok(L.checkTyped(q, q.he));
                    assert.ok(!L.checkTyped(q, q.he.slice(1)));
                    assert.ok(!L.checkTyped(q, q.he + q.he.charAt(0)));
                    assert.ok(q.tr && q.fr);
                }
                if (q.type === 'build') {
                    assert.ok(q.parts.length >= 2);
                    assert.ok(q.parts.some((p, i) => p.at !== i), 'syllabes déjà dans l\'ordre');
                    const right = q.parts.slice().sort((a, b) => a.at - b.at).map(p => p.at);
                    assert.ok(L.checkBuilt(q, right));
                    assert.ok(!L.checkBuilt(q, q.parts.map(p => p.at)));
                    assert.ok(!L.checkBuilt(q, right.slice(1)));
                    assert.strictEqual(q.parts.slice().sort((a, b) => a.at - b.at).map(p => p.tr).join(''), q.tr);
                }
                if (q.type === 'flash') assert.ok(q.he && q.tr && q.fr);
            });
            // Pas deux fois le même mot dans une partie.
            const ids = g.questions.map(q => q.id);
            assert.strictEqual(new Set(ids).size, ids.length);
        }
    });
    // Les mots Rachi à recopier : un seul mot, lettres carrées identiques.
    const rt = L.createGame({ mode: 'mots', rng: seeded(3) }).questions.filter(q => q.rashi);
    assert.ok(rt.length >= 1);
    rt.forEach(q => assert.ok((q.cursive ? L.CURSIVE_WORDS : L.RASHI_WORDS).some(w => w.he === q.he)));
    // Le score : 100 points par manche, quel que soit le format.
    const g = L.createGame({ mode: 'mots', rng: seeded(9) });
    g.questions.forEach(() => { assert.deepStrictEqual(L.answer(g, 0), ['right']); L.next(g); });
    assert.strictEqual(g.score, 1000);
    const w = L.createGame({ mode: 'mots', rng: seeded(9) });
    assert.deepStrictEqual(L.answer(w, 1), ['wrong']);
});

test('écran : les plateaux et les chaînes du jeu « Les mots » existent', () => {
    const root = path.join(__dirname, '..');
    const ui = JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8'));
    const app = fs.readFileSync(path.join(root, 'js/app/letters.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/app/letters-game.js'), 'utf8');
    ['typeBoard', 'buildBoard', 'flashBoard', 'huntBoard'].forEach(f => assert.match(app, new RegExp('function ' + f + '\\(')));
    ['section_mots', 'ask_type', 'ask_type_rashi', 'type_prompt', 'ask_build', 'build_prompt', 'build_hint', 'ask_hunt', 'key_back', 'key_ok', 'flash_show', 'flash_known', 'flash_unknown',
        'line_type_right', 'line_type_wrong', 'line_build', 'line_flash', 'line_hunt_clean', 'line_hunt_errors'].forEach(k => assert.strictEqual(typeof ui.letgame[k], 'string', k));
    L.MODES.forEach(m => assert.ok(ui.letgame['section_' + m], m));
});
