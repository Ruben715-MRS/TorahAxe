'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../js/seaGameCore.js');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const HE = read('data/tanakh/exode.json'), EN = read('data/en/tanakh/exode.json');
const letters = s => s.normalize('NFC').replace(/<[^>]+>/g, '').replace(/[\u0591-\u05af\u05bd]/g, '').replace(/\u05be/g, ' ').replace(/[^\u05b0-\u05ea ]/g, '').replace(/[\u05c0\u05c3]/g, '').replace(/\s+/g, ' ').trim();
const full = s => s.replace('לַה׳', 'לַיהוָה').replace('ה׳', 'יְהוָה');
const plain = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();

test('les versets sont ceux de la Torah, mot pour mot, avec leur traduction', () => {
    C.VERSES.forEach(v => {
        const n = +v.ref.split(':')[1] - 1, verse = letters(HE.chapters[14][n]);
        const ours = letters(v.words.map(w => (C.isName(w) ? full(w.name) : w)).join(' '));
        if (v.part) assert.ok(verse.includes(ours), v.ref); else assert.strictEqual(ours, verse, v.ref);
        const end = s => plain(s).replace(/[.;!?"”]+$/, '').trim();
        assert.ok(plain(HE.french[14][n]).includes(end(v.text)), v.ref + ' (français)');
        assert.ok(plain(EN.chapters[14][n]).includes(end(v.en)), v.ref + ' (anglais)');
    });
    const refrain = letters(full(C.REFRAIN.words.join(' ')));
    assert.ok(letters(HE.chapters[14][20]).includes(refrain));
});

test('le Nom n’est jamais un mot à ramasser, et n’est jamais écrit en entier', () => {
    const NAMES = /יהוה|^יה$|אלהי|^אלי$|אדני/;
    C.VERSES.forEach(v => v.words.forEach(w => { if (C.isName(w)) assert.match(w.name, /ה׳$/); else w.split(' ').forEach(x => { assert.doesNotMatch(C.bare(x), NAMES); assert.ok(!x.includes('׳'), x); }); }));
    for (let seed = 1; seed < 40; seed++) {
        let s = seed * 7919; const r = C.run(seed % 2, () => { s = s * 16807 % 2147483647; return s / 2147483647; });
        for (let k = 0; k < 400 && r.phase !== 'end'; k++) { if (r.phase === 'verse') C.nextVerse(r); r.row.words.forEach(w => assert.strictEqual(typeof w.word, 'string')); C.advance(r, 60, r.row.words.find(w => w.right).lane); }
        assert.strictEqual(r.phase, 'end');
        assert.strictEqual(r.found, C.TOTAL);
    }
});

test('la mer se referme sobrement : l’eau recouvre l’armée, sans mots de noyade, et les mots à ramasser n’en parlent pas', () => {
    assert.doesNotMatch(JSON.stringify([C.CHAPTERS, C.VERSES, C.REFRAIN]), /noy|englouti|drown|coursier|horse|טבע/i);
});

test('une rangée : un seul bon mot, des chemins différents, des mots différents', () => {
    [false, true].forEach(hard => {
        const r = C.run(hard), lanes = new Set();
        for (let k = 0; k < 300; k++) {
            const row = r.row.words, good = row.filter(w => w.right);
            assert.strictEqual(good.length, 1);
            assert.strictEqual(new Set(row.map(w => w.lane)).size, row.length);
            assert.strictEqual(new Set(row.map(w => C.bare(w.word))).size, row.length);
            assert.ok(row.length >= 2 && row.length <= (hard ? 3 : 2));
            lanes.add(good[0].lane);
            C.advance(r, 60, 5);      // hors des chemins : tout est manqué, le même mot revient
        }
        assert.strictEqual(lanes.size, 3);
        assert.strictEqual(r.verse, 0); assert.strictEqual(r.k, 0); assert.strictEqual(r.missed, 300);
    });
});

test('un mauvais mot ne fait pas avancer le verset, et ne compte plus comme trouvé du premier coup', () => {
    const r = C.run(true), bad = r.row.words.find(w => !w.right);
    assert.strictEqual(C.advance(r, 60, bad.lane).type, 'bad');
    assert.strictEqual(C.wanted(r), 'אָשִׁירָה');
    assert.strictEqual(C.advance(r, 60, r.row.words.find(w => w.right).lane).type, 'good');
    assert.strictEqual(r.found, 0);
    assert.strictEqual(C.wanted(r), 'כִּי', 'le Nom s’est posé tout seul');
});

test('les étapes : une question par bonne réponse, trois moments', () => {
    assert.deepStrictEqual(C.CHAPTERS.map(c => c.id), ['shore', 'split', 'song']);
    C.CHAPTERS.forEach((c, n) => {
        const g = C.create(n);
        while (g.phase !== 'done') {
            const s = C.step(g);
            assert.ok(s.title && s.he && s.text && s.ref && s.view, s.id);
            if (s.type === 'ask') { assert.strictEqual(s.choices.length, 3); assert.strictEqual(C.answer(g, 1), false); assert.strictEqual(C.answer(g, 0), true); assert.strictEqual(g.results[g.results.length - 1].right, false); } else C.finish(g, true);
            C.next(g);
        }
        assert.strictEqual(g.results.length, c.steps.length);
    });
});

test('la vague : on n’avance que quand elle est basse ; le tambourin : un coup par battement', () => {
    const w = C.wade();
    assert.strictEqual(C.wadeStep(w, C.WAVE.period / 2), false);
    C.WADE.forEach((_, k) => assert.strictEqual(C.wadeStep(w, C.WAVE.period * k), true));
    assert.strictEqual(C.wadeStep(w, 0), null);
    const s = C.song(), b = C.REFRAIN.beat;
    assert.strictEqual(C.strike(s, b * 1.5), false);
    assert.strictEqual(C.strike(s, b * 2 + 0.1), true);
    assert.strictEqual(C.strike(s, b * 2 + 0.15), null);
    for (let k = 3; !C.songDone(s); k++) assert.strictEqual(C.strike(s, b * k - 0.1), true);
    assert.strictEqual(s.k, C.REFRAIN.words.length * C.REFRAIN.times);
});

test('La mer s’ouvre : rien, à l’écran, ne trahit le bon mot ; le vent ne fait pas bouger les coiffures', () => {
    const read = f => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8');
    const words = read('js/app/sea-game.js').split('\n').filter(l => /sg-word|puffs\.push/.test(l)).join('\n');
    assert.ok(/sg-word/.test(words));
    assert.ok(!/is-gold|w\.right \?|w\.right &&/.test(words));
    const wind = read('js/seaGameScene.js').split('\n').find(l => /vMat==7&&aUv/.test(l));
    assert.ok(/aUv\.y<=1\./.test(wind) && /smoothstep\(1\.4,\.3,aPos\.y\)/.test(wind));
});

test('La mer s’ouvre : on arrive de jour, la mer s’ouvre et l’on traverse de nuit, on chante au matin (Exode 14:10, 14:20-22, 14:27-30)', () => {
    const time = id => C.CHAPTERS.flatMap(c => c.steps).find(s => s.id === id).time;
    ['camp', 'army'].forEach(id => assert.strictEqual(time(id), 'day', id));
    ['cloud', 'go', 'wade', 'wind', 'open', 'run'].forEach(id => assert.strictEqual(time(id), 'night', id));
    ['shut', 'drums', 'sing'].forEach(id => assert.strictEqual(time(id), 'morning', id));
    const code = fs.readFileSync(path.join(__dirname, '..', 'js/app/sea-game.js'), 'utf8');
    assert.match(code, /if \(place === 'run'\) \{[^}]*\}; hour = 1; \}/);
});

test('La mer s’ouvre : au bord de la mer, les gens et la colonne bougent ; l’armée arrive après le campement (Exode 14:2-10)', () => {
    assert.deepStrictEqual(C.CHAPTERS[0].steps.map(s => s.id), ['camp', 'army', 'cloud', 'go', 'wade']);
    const code = fs.readFileSync(path.join(__dirname, '..', 'js/app/sea-game.js'), 'utf8');
    assert.strictEqual((code.match(/S\.pillar\(/g) || []).length, (code.match(/, (?:8|5|3\.4|mix\(8, 12, smooth\(70, GATE, post\[2\]\)\)), clock\)/g) || []).length, 'une colonne sans le temps serait immobile');
    assert.match(code, /living\(k, form/);
});

test('La mer s’ouvre : après la traversée on se retourne, l’armée est dans la mer et l’eau revient, puis vient le chant (Exode 14:23-31, 15:1)', () => {
    assert.deepStrictEqual(C.CHAPTERS[2].steps.map(s => s.id), ['run', 'shut', 'drums', 'sing']);
    const scene = fs.readFileSync(path.join(__dirname, '..', 'js/seaGameScene.js'), 'utf8');
    assert.strictEqual((scene.match(/\*shut\(z\);\}/g) || []).length, 2, 'les deux moitiés du rendu referment la mer au même endroit');
    assert.match(fs.readFileSync(path.join(__dirname, '..', 'js/app/sea-game.js'), 'utf8'), /uShut: sea\.shut/);
});

test('« Sortie d’Égypte » : la traversée reste de nuit, et le jour ne se lève qu’à la sortie de l’eau (Exode 14:20-27)', () => {
    const line = fs.readFileSync(path.join(__dirname, '..', 'js/app/exodus-game.js'), 'utf8').split('\n').find(l => /const night = scene/.test(l));
    assert.match(line, /scene === 'wade' \|\| scene === 'split' \|\| scene === 'cross' \? 1 : scene === 'climb'/);
});

test('les rochers : toujours un passage, jamais collés aux mots ni les uns aux autres', () => {
    [false, true].forEach(hard => {
        for (let n = 0; n < 60; n++) {
            const r = C.run(hard), kinds = new Set();
            while (r.phase !== 'end') {
                if (r.phase === 'verse') C.nextVerse(r);
                const at = {}; r.rocks.filter(k => k.at > r.dist).forEach(k => { (at[k.at] = at[k.at] || []).push(k); kinds.add(k.kind); });
                const spots = Object.keys(at).map(Number).sort((a, b) => a - b);
                assert.ok(spots.length >= 1);
                spots.forEach((z, k) => {
                    assert.strictEqual(new Set(at[z].map(q => q.lane)).size, at[z].length);
                    assert.ok(at[z].filter(q => q.kind === 'tall').length < 3, 'il reste un chemin sans rocher trop haut');
                    assert.ok(r.row.at - z >= 14 && z - r.dist >= 14);
                    if (k) assert.ok(z - spots[k - 1] >= C.speed(r) * 0.7, 'le temps de retomber');
                });
                C.advance(r, 60, r.row.words.find(w => w.right).lane);
            }
            assert.ok(kinds.has('low') && kinds.has('tall'));
        }
    });
});

test('un rocher bas se saute, un rocher haut s’évite, un choc coûte une vie', () => {
    const only = kind => { const r = C.run(false); r.rocks = [{ at: 20, lane: 0, kind }]; r.dist = 21; return r; };
    assert.strictEqual(C.bump(only('low'), 2, 0, C.JUMP.high), null);
    assert.strictEqual(C.bump(only('low'), 2, 1, 0), null);
    assert.strictEqual(C.bump(only('tall'), 2, -1, 0), null);
    assert.deepStrictEqual(C.bump(only('tall'), 2, 0, C.JUMP.high), { kind: 'tall', lives: 2, down: false });
    const r = only('low');
    assert.strictEqual(C.bump(r, 2, 0, 0).lives, 2);
    r.rocks.push({ at: 22, lane: 0, kind: 'low' }); r.dist = 23;
    assert.strictEqual(C.bump(r, 2, 0, 0), null, 'un répit après chaque choc');
    assert.strictEqual(C.height(0), 0); assert.strictEqual(C.height(C.JUMP.time), 0); assert.ok(C.height(C.JUMP.time / 2) > C.CLEAR);
});

test('sans vie, on reprend le verset au début ; un verset terminé rend une vie', () => {
    const r = C.run(false);
    while (r.phase === 'run') C.advance(r, 60, r.row.words.find(w => w.right).lane);
    const before = r.found; r.lives = 1; C.nextVerse(r);
    C.advance(r, 60, r.row.words.find(w => w.right).lane);
    assert.ok(r.found > before);
    r.rocks = [{ at: r.dist, lane: 0, kind: 'low' }];
    assert.strictEqual(C.bump(r, 1, 0, 0).down, true);
    assert.strictEqual(r.phase, 'down'); assert.strictEqual(C.advance(r, 60, 0), null);
    C.retry(r);
    assert.deepStrictEqual([r.phase, r.lives, r.verse, r.k, r.found], ['run', C.LIVES, 1, 0, before]);
    r.lives = 1;
    while (r.phase === 'run') C.advance(r, 60, r.row.words.find(w => w.right).lane);
    assert.strictEqual(r.lives, 2);
});
