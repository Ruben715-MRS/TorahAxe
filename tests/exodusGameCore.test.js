const test = require('node:test');
const assert = require('node:assert');
const K = require('../js/exodusGameCore.js');
const Art = require('../js/exodusGameArt.js');
const fr = require('../ui/fr.json');

const seeded = (n = 104729) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const DT = 1 / 60;
// Une partie jouée : `wants` dit s'il faut sauter pour l'objet qui arrive.
function play(g, wants, seconds = 240) {
    const all = [];
    for (let i = 0; i < seconds / DT && !g.over; i++) {
        const next = g.objects.find(o => o.x > K.HERO_X - 10);
        if (next && next.x - K.HERO_X < K.SPEEDS[g.level] * 0.3 && wants(g, next)) K.jump(g);
        all.push(...K.tick(g, DT));
    }
    return all;
}
const careful = (g, o) => o.kind === 'rock' || o.id === K.current(g).id;

test('sortie : les treize étapes ont leur dessin, leur nom et leur légende', () => {
    assert.strictEqual(K.STEPS.length, 13);
    K.STEPS.forEach(s => {
        assert.ok(Art.icon(s.id).includes('<svg') && !Art.icon(s.id).includes('undefined'), s.id);
        assert.ok(fr.exodusgame['name_' + s.id] && fr.exodusgame['label_' + s.id], s.id);
    });
});

test('sortie : les deux enfants ont leurs trois poses', () => {
    Art.KINDS.forEach(kind => Art.POSES.forEach(pose => assert.ok(!/undefined|NaN/.test(Art.hero(kind, pose)), kind + pose)));
});

test('sortie : en sautant à bon escient, on arrive au Sinaï sans rien perdre, aux deux niveaux', () => {
    for (const level of K.LEVELS) {
        for (const seed of [104729, 209458, 314187]) {
            const g = K.createGame({ level, rng: seeded(seed) });
            const events = play(g, careful);
            assert.ok(g.won, level + ' ' + seed);
            assert.deepStrictEqual([g.lives, g.found, g.score], [K.LIVES, 13, 1300], level + ' ' + seed);
            assert.deepStrictEqual(events.filter(e => e.type === 'got').map(e => e.id), K.STEPS.map(s => s.id));
        }
    }
});

test('sortie : attraper tout ce qui passe fait perdre les vies', () => {
    const g = K.createGame({ rng: seeded() });
    play(g, () => true);
    assert.deepStrictEqual([g.over, g.won, g.lives], [true, false, 0]);
});

test('sortie : sans sauter, rien n\'est pris ; les rochers ne coûtent une vie que « de mémoire »', () => {
    const easy = K.createGame({ rng: seeded() });
    const e = play(easy, () => false, 30);
    assert.ok(e.some(x => x.type === 'trip'));
    assert.deepStrictEqual([easy.step, easy.lives, easy.over], [0, K.LIVES, false]);
    const hard = K.createGame({ level: 'hard', rng: seeded() });
    play(hard, () => false, 120);
    assert.deepStrictEqual([hard.step, hard.lives, hard.over], [0, 0, true]);
});
