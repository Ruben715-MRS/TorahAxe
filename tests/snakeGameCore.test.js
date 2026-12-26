const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/snakeGameCore.js');

// Un tirage reproductible.
const seeded = (n = 1) => () => (n = (n * 16807) % 2147483647) / 2147483647;

// Pose la lettre voulue juste devant la tête, seule sur la grille.
function ahead(g, letter) {
    const [x, y] = g.snake[0];
    g.items = [{ x: x, y: y - 1, letter: letter }];
    g.dir = 'up';
    g.queue = [];
}

test('serpent : la bonne lettre est toujours posée, sur une case libre et loin de la tête', () => {
    for (let n = 1; n < 40; n++) {
        const g = S.createGame({ mode: n % 2 ? 'abc' : 'words', rng: seeded(n) });
        assert.ok(g.items.some(i => i.letter === S.target(g)));
        const cells = g.items.map(i => i.x + ',' + i.y);
        assert.strictEqual(new Set(cells).size, cells.length);
        g.items.forEach(i => assert.ok(Math.abs(i.x - g.snake[0][0]) + Math.abs(i.y - g.snake[0][1]) >= 3));
        assert.strictEqual(g.items.filter(i => i.letter === S.target(g)).length, 1);
    }
});

test('serpent : l\'alef-beth complet, dans l\'ordre, gagne la partie', () => {
    const g = S.createGame({ mode: 'abc', rng: seeded(3) });
    let events = [];
    S.ALPHABET.forEach((letter, i) => {
        assert.strictEqual(S.target(g), letter);
        g.snake = [[4, 8], [4, 9], [4, 10]];
        ahead(g, letter);
        events = S.step(g);
        assert.ok(events.includes('good'), 'lettre ' + i);
    });
    assert.ok(events.includes('won'));
    assert.ok(g.over && g.won);
    assert.strictEqual(g.score, 22 * S.POINTS);
    assert.strictEqual(g.found, S.total(g));
});

test('serpent : les mots se lisent lettre à lettre, sans les voyelles', () => {
    assert.deepStrictEqual(S.letters('תַּפּוּחַ'), ['ת', 'פ', 'ו', 'ח']);
    const g = S.createGame({ mode: 'words', rng: seeded(5) });
    assert.strictEqual(g.words.length, S.WORDS_PER_GAME);
    const first = S.letters(g.words[0][0]);
    let events = [];
    first.forEach(l => { g.snake = [[4, 8], [4, 9], [4, 10]]; ahead(g, l); events = S.step(g); });
    assert.ok(events.includes('word'));
    assert.strictEqual(g.word, 1);
});

test('serpent : une mauvaise lettre coûte une vie, trois erreurs finissent la partie', () => {
    const g = S.createGame({ mode: 'abc', rng: seeded(7) });
    for (let n = 1; n <= S.LIVES; n++) {
        g.snake = [[4, 8], [4, 9], [4, 10]];
        ahead(g, 'ת');
        const events = S.step(g);
        assert.ok(events.includes('bad'));
        assert.strictEqual(g.lives, S.LIVES - n);
    }
    assert.ok(g.over && !g.won);
    assert.deepStrictEqual(S.step(g), []);
});

test('serpent : les bords se traversent en tranquille et arrêtent en rapide', () => {
    ['calm', 'fast'].forEach(speed => {
        const g = S.createGame({ speed: speed, rng: seeded(9) });
        g.items = [];
        g.snake = [[4, 0], [4, 1], [4, 2]];
        const events = S.step(g);
        if (speed === 'calm') assert.deepStrictEqual(g.snake[0], [4, S.ROWS - 1]);
        else { assert.ok(events.includes('crash')); assert.strictEqual(g.lives, S.LIVES - 1); }
    });
});

test('serpent : pas de demi-tour, deux virages au plus en attente', () => {
    const g = S.createGame({ rng: seeded(11) });
    assert.strictEqual(S.turn(g, 'down'), false);
    assert.strictEqual(S.turn(g, 'left'), true);
    assert.strictEqual(S.turn(g, 'down'), true);
    assert.strictEqual(S.turn(g, 'right'), false);
});

test('serpent : aucun mot qui désigne Dieu', () => {
    const bare = S.WORDS.map(w => S.letters(w[0]).join(''));
    ['שלום', 'אמת', 'אל', 'יה', 'שדי', 'אלהים'].forEach(n => assert.ok(!bare.includes(n), n));
});
