// « La montée à Jérusalem » (js/aliyaGameCore.js) : l'ordre de la corbeille, les étapes, les places du Temple, et un chemin où l'on ne reste jamais coincé.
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

test('l\'intérieur du Temple : mesures, chemin des cohanim, et rien d\'ouvert sans l\'avoir demandé', () => {
    const H = C.HOUSE, k = H.holy;
    assert.deepStrictEqual([H.front - H.ulam, H.ulam - H.wall, H.wall - H.holy, H.holy - H.veil, H.veil - H.back, H.front - H.end], [5, 11, 6, 40, 21, 100]);   // Middot 4:7
    assert.deepStrictEqual([H.half * 2, H.high, H.door * 2, H.gate * 2, H.side * 2, H.body * 2], [20, 40, 10, 20, 100, 70]);                                                          // 4:1, 4:6-7, 3:7
    assert.strictEqual(C.mountY(-100, C.AXIS) - C.mountY(-74, C.AXIS), 6);                                                                                                             // 3:6, douze marches
    assert.strictEqual(C.mountY(-130, C.AXIS), C.LEVEL.ulam);
    // Guidé depuis la cour, un cohen arrive devant les parokhot, sans les franchir.
    let p = { x: -23, z: C.AXIS, up: true, kohen: true }, seen = {};
    for (let i = 0; i < 4000 && !C.atVeil(p); i++) { const t = C.guide(p, [0, 0]), d = Math.hypot(t[0] - p.x, t[1] - p.z) || 1, s = Math.min(0.2, d); p = C.walk(p, (t[0] - p.x) / d * s, (t[1] - p.z) / d * s); const v = C.near(p); if (v) seen[v.id] = 1; }
    assert.ok(C.atVeil(p), JSON.stringify(p));
    ['ulam', 'holy', 'goldAltar'].forEach(id => assert.ok(seen[id], id));
    for (let i = 0; i < 100; i++) p = C.walk(p, -0.4, 0);
    assert.ok(p.x > H.veil && p.kohen);
    // Le cohen gadol passe par le sud, puis par le nord (Yoma 5:1).
    const K = C.KIPPUR;
    assert.ok(K[1][1] > C.AXIS && K[2][1] < C.AXIS && K[1][0] === K[2][0] && K[1][0] < H.veil && K[1][0] > H.inner);
    // Entre les parokhot, la pelle et la cuillère ne touchent aucun rideau, virages compris.
    assert.strictEqual(C.holdAt({ x: K[1][0], z: C.AXIS }, 0), C.HOLD.far, 'en marchant vers le nord, les bras tendus');
    [K[1], K[2]].forEach(q => { for (let a = -Math.PI / 2; a <= 0; a += 0.05) { const f = C.holdAt({ x: q[0], z: q[1] }, a); [-1, 1].forEach(k => { const x = q[0] + Math.sin(a) * f + Math.cos(a) * k * C.HOLD.side, z = q[1] - Math.cos(a) * f + Math.sin(a) * k * C.HOLD.side - C.AXIS; assert.ok(!(z < 7.3 && x > H.veil - 0.43) && !(z > -7.3 && x < H.inner + 0.43), [q, a, f].join()); }); } });
    assert.ok(k > H.veil && C.THINGS.table[1] < C.AXIS && C.THINGS.menorah[1] > C.AXIS && C.THINGS.goldAltar[0] > C.THINGS.table[0]);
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

test('avec les cohanim, on monte sur l’autel par la rampe, on en fait le tour, et l’on redescend ; ailleurs, l’autel arrête', () => {
    const go = (p, list) => list.reduce((q, t) => { for (let k = 0; k < 900 && Math.hypot(t[0] - q.x, t[1] - q.z) > 0.3; k++) { const d = Math.hypot(t[0] - q.x, t[1] - q.z), s = Math.min(0.2, d), y = C.mountY(q.x, q.z); q = C.walk(q, (t[0] - q.x) / d * s, (t[1] - q.z) / d * s); assert.ok(Math.abs(C.mountY(q.x, q.z) - y) < 0.3, 'ni marche ni saut'); } return q; }, p);
    let p = { x: -56, z: -268, up: true, kohen: true };
    assert.strictEqual(C.near(p).id, 'ramp');
    p = go(p, [[-52, -290]]);
    assert.strictEqual(C.near(p).id, 'ramp');
    assert.ok(C.mountY(p.x, p.z) > C.LEVEL.priests + 3);
    // Le tour par la droite : est, nord, ouest, puis la rampe.
    p = go(p, [[-52, -309.8], [-44.8, -309.8], [-44.8, -332.2], [-67.2, -332.2], [-67.2, -309.8]]);
    assert.ok(Math.hypot(p.x + 67.2, p.z + 309.8) < 0.5);
    assert.strictEqual(C.near(p).id, 'altarTop');
    assert.strictEqual(C.mountY(p.x, p.z), C.LEVEL.priests + 9);
    assert.ok(C.blocked(p, -56, -321), 'le feu');
    // Du haut, « Me guider » fait redescendre par la rampe, d'où que l'on parte.
    [[-67.2, -309.8], [-56, -332.4], [-44.8, -321]].forEach(q => {
        let w = { x: q[0], z: q[1], up: true, kohen: true }, n = 0;
        for (; n < 4000 && !(w.x > -36 && w.z < -300); n++) { const t = C.guide(w, C.OUT), d = Math.hypot(t[0] - w.x, t[1] - w.z); assert.ok(d > 0.6, 'on ne s’arrête pas en chemin'); w = C.walk(w, (t[0] - w.x) / d * 0.2, (t[1] - w.z) / d * 0.2); }
        assert.ok(w.x > -36 && w.z < -300, q.join());
    });
    // Ni par le côté de la rampe, ni par-dessus le bord.
    let s = { x: -40, z: -285, up: true, kohen: true };
    for (let k = 0; k < 200; k++) s = C.walk(s, -0.4, 0);
    assert.ok(s.x > -48 && C.mountY(s.x, s.z) === C.LEVEL.priests);
    s = { x: -44, z: -321, up: true, kohen: true };
    for (let k = 0; k < 100; k++) s = C.walk(s, 0.4, 0);
    assert.strictEqual(C.near(s).id, 'altarTop');
    assert.ok(C.blocked({ up: true }, -56, -280), 'sans les cohanim, on ne passe pas');
});

test('« Au Temple » mène à la porte de la cour, et de là on va librement jusqu\'au Sanctuaire ; la caméra suit sans entrer dans l\'autel ni dans les murs', () => {
    let p = { x: C.ENTRY[0], z: C.ENTRY[1], up: true, kohen: true };
    assert.ok(!C.blocked(p, p.x, p.z) && p.x > -18, 'devant la porte, pas dedans');
    assert.strictEqual(C.near(p).id, 'nicanor');
    for (let k = 0; k < 60; k++) p = C.walk(p, -0.4, 0);
    assert.ok(p.x < C.LINE, 'la limite des cohanim n\'arrête pas');
    assert.ok(C.clear(p, p.x + 8, p.z), 'la caméra recule vers la porte');
    assert.ok(!C.clear(p, -56, -321), 'pas dans l\'autel');
    assert.ok(C.clear({ x: -52, z: -309.8, up: true, kohen: true }, -52, -302), 'sauf quand on est dessus');
    const holy = { x: -134, z: C.AXIS + 2.8, up: true, kohen: true };
    assert.ok(C.clear(holy, -126, holy.z) && !C.clear(holy, -126, C.AXIS + C.HOUSE.half + 1), 'dans le Saint, pas dans le mur');
});
