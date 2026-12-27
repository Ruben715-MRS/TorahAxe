// « La montée à Jérusalem » (js/aliyaGameCore.js) : l'ordre de la corbeille, les étapes, les places du Temple, et un chemin où l'on ne reste jamais coincé.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/aliyaGameCore.js');
const rng = seed => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const letters = s => s.replace(/[^א-ת]/g, '');
const verse = (book, c, v) => letters(JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tanakh/' + book + '.json'), 'utf8')).chapters[c - 1][v - 1]);

test('les sept espèces, dans l\'ordre de la corbeille (Rambam, Bikourim 3:7)', () => {
    assert.deepStrictEqual(C.SPECIES.map(s => s.id), ['barley', 'wheat', 'olive', 'date', 'pomegranate', 'fig', 'grape']);
    const g = C.createGame({ rng: rng(3) });
    assert.strictEqual(C.tie(g, 'apple'), 'wrong');
    C.SPECIES.forEach((s, k) => assert.strictEqual(C.tie(g, s.id), k < 6 ? 'tied' : 'full'));
    assert.strictEqual(C.tie(g, 'fig'), '');
    assert.strictEqual(g.phase, 'basket');
    C.SPECIES.forEach((s, k) => { assert.ok(g.choices.includes(s.id)); assert.strictEqual(C.put(g, s.id), k < 6 ? 'put' : 'full'); });
    assert.strictEqual(g.results.length, 6);
});

test('une partie entière, sans faute puis avec des fautes', () => {
    [false, true].forEach(bad => {
        const g = C.createGame({ rng: rng(8) });
        C.SPECIES.forEach(s => C.tie(g, s.id));
        C.SPECIES.forEach(s => { if (bad && g.choices.length > 1) assert.strictEqual(C.put(g, g.choices.find(c => c !== s.id)), 'wrong'); C.put(g, s.id); });
        while (g.phase !== 'done') {
            const h = C.halt(g);
            assert.ok(C.arrive(g), h.id);
            if (!h.act) { assert.strictEqual(g.choices.length, 3); if (bad) assert.strictEqual(C.answer(g, (h.spots || h.choices)[1].id), 'wrong'); }
            assert.strictEqual(C.answer(g, h.act ? undefined : (h.spots || h.choices)[0].id), 'right');
            assert.ok(C.next(g));
        }
        assert.strictEqual(g.results.length, C.TOTAL);
        assert.strictEqual(C.found(g), bad ? 0 : C.TOTAL);
    });
});

test('les versets sont ceux du Tanakh', () => {
    const he = id => { const h = C.HALTS.find(x => x.id === id); return letters(h.verse ? h.choices[0].he : h.he); };
    // Le Nom est abrégé dans le jeu.
    const short = s => s.replace(/יהוה/g, 'ה');
    assert.ok(short(verse('psaumes', 122, 1)).endsWith(he('song')));
    assert.ok(verse('psaumes', 122, 2).replace('ירושלם', 'ירושלים').startsWith(he('gates')));
    assert.ok(verse('psaumes', 150, 1).startsWith(he('mount')));
    assert.ok(short(verse('psaumes', 30, 2)).startsWith(he('levites')));
    assert.ok(short(verse('deuteronome', 26, 3)).includes(he('read')));
    assert.ok(verse('deuteronome', 26, 10).startsWith(he('wave')));
    assert.ok(short(verse('deuteronome', 26, 11)).startsWith(letters(C.END.he)));
});

test('en se laissant guider, on arrive à chaque étape', () => {
    const g = C.createGame({ rng: rng(5) });
    let p = { x: -50, z: 930, up: false };
    const go = (to, done) => { for (let k = 0; k < 6000; k++) { if (done()) return true; const t = C.guide(p, to), d = Math.hypot(t[0] - p.x, t[1] - p.z) || 1; const stop = C.halt(g) && C.halt(g).at && C.halt(g).at[1] > 0 ? C.halt(g).at[1] - 2 : undefined; const s = Math.min(0.2, d); p = C.walk(p, (t[0] - p.x) / d * s, (t[1] - p.z) / d * s, stop); } return false; };
    C.PLANTS.forEach(s => { assert.ok(go([s.x, s.z + 3], () => { const n = C.nearPlant(p); return n && n.id === s.id; }), s.id); });
    C.SPECIES.forEach(s => C.tie(g, s.id)); C.SPECIES.forEach(s => C.put(g, s.id));
    while (g.phase !== 'done') {
        const h = C.halt(g);
        assert.ok(go(h.at || [p.x, p.z], () => C.reached(g, p)), h.id + ' ' + JSON.stringify(p));
        if (h.pass) p = { x: 0, z: -62, up: true };
        C.arrive(g); C.answer(g, h.act ? undefined : (h.spots || h.choices)[0].id); C.next(g);
    }
});

test('le Temple suit la Michna Middot', () => {
    const A = C.ALTAR;
    assert.deepStrictEqual([A.x1 - A.x0, A.z1 - A.z0, A.ramp.x1 - A.ramp.x0], [32, 32, 16]);       // 3:1, 3:3
    assert.strictEqual(A.ramp.z1 - A.z0, 62);                                                       // 5:2
    assert.strictEqual(-18 - 11 - 11, A.x1);                                                        // 5:1 : onze coudées pour Israël, onze pour les cohanim
    assert.strictEqual(C.mountY(-20, C.AXIS) - C.mountY(60, C.AXIS), 7.5);                          // les quinze marches
    assert.strictEqual(C.mountY(60, C.AXIS) - C.mountY(200, C.AXIS), 6);                            // les douze marches du 'hel
    const south = 250, east = 250 - 127, north = 500 - 385, west = 250 - 205;
    assert.ok(south > east && east > north && north > west);                                        // 2:1
    const sw = C.HALTS.find(h => h.id === 'place').spots[0];
    assert.ok(sw.z > A.z1 && sw.x < A.ramp.x0);
    let p = { x: -23, z: C.AXIS, up: true };
    for (let k = 0; k < 200; k++) p = C.walk(p, -0.4, 0);
    assert.ok(p.x > C.LINE);
});
