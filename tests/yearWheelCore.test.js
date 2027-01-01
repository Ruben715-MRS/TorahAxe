// « La roue de l'année » (prototype) : la géographie, la marche, la tour et la recherche du 'hamets.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const C = require('../js/yearWheelCore.js'), H = require('../js/hebrewCalendarCore.js');
const { world: solid, S, Q } = require('./yearWheelWorld.js')();   // le monde avec ses objets, tirés des formes dessinées
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('douze mois, dans l’ordre de la Torah, avec les noms du calendrier de l’application', () => {
    assert.deepStrictEqual(C.MONTHS.map(m => m.id), ['Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul', 'Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar']);
    C.MONTHS.forEach(m => assert.strictEqual(m.he, H.monthHebrew(5786, m.id)));
});
test('un point d’un mois revient au même endroit, et dans le bon mois', () => {
    for (let i = 0; i < 12; i++) [[200, 10], [300, -60], [400, 80]].forEach(p => {
        const w = C.toWorld(i, p[0], p[1]), q = C.toLocal(i, w[0], w[1]);
        assert.ok(Math.abs(q[0] - p[0]) < 1e-9 && Math.abs(q[1] - p[1]) < 1e-9);
        assert.strictEqual(C.monthAt(w[0], w[1]), i);
    });
});
test('aujourd’hui : chaque mois a sa place, et Adar II a la sienne', () => {
    assert.strictEqual(C.placeOfDate({ month: 'Nisan' }), 0);
    assert.strictEqual(C.placeOfDate(H.gregorianToHebrew(2026, 12, 28)), 9);      // Tevet 5787
    assert.strictEqual(C.placeOfDate(H.gregorianToHebrew(2027, 3, 23)), 'adar2');  // Pourim 5787
});

// Marcher tout droit vers une suite de points, comme un joueur.
function walk(world, w, points, limit) {
    for (const p of points) {
        let left = (limit || 60) * 30;
        while (Math.hypot(p[0] - w.x, p[1] - w.z) > 1.5) {
            if (left-- <= 0) return false;
            const d = Math.hypot(p[0] - w.x, p[1] - w.z);
            world.step(w, [(p[0] - w.x) / d, (p[1] - w.z) / d], 1 / 30);
        }
    }
    return true;
}
test('on fait le tour de l’année en courant : entre deux minutes et demie et cinq minutes', () => {
    const world = C.world(true), w = C.entry(0), pts = [];
    for (let k = 1; k <= 72; k++) { const a = C.angleAt(w.x, w.z) + k / 72 * C.TAU; pts.push([Math.sin(a) * C.R.path, -Math.cos(a) * C.R.path]); }
    assert.ok(walk(world, w, pts));
    const seconds = w.walked / C.RUN;
    assert.ok(seconds > 140 && seconds < 300, seconds + ' s');
});
test('la rampe de l’Omer : 49 gerbes à la suite, puis la terrasse, sans jamais tomber', () => {
    const world = C.world(true), T = C.TOWER, a0 = T.start, pts = [], seen = new Set(), r = (T.r0 + T.r1) / 2 - 1, r2 = (T.r0 + T.r2) / 2;
    const w = C.walker(Math.sin(a0 - 0.1) * r, -Math.cos(a0 - 0.1) * r, 0);
    for (let k = 1; k <= 60; k++) { const a = a0 + (T.span - 0.1) * k / 60; pts.push([Math.sin(a) * r, -Math.cos(a) * r]); }
    for (const p of pts) { assert.ok(walk(world, w, [p])); }
    assert.ok(Math.abs(w.y - T.top) < 0.5, 'en haut : ' + w.y);
    const a = a0 + T.span - 0.1;
    assert.ok(walk(world, w, [[Math.sin(a) * r2, -Math.cos(a) * r2]]));
    assert.strictEqual(C.omerAt(w), 50);
    for (let k = 0; k <= 2000; k++) { const q = a0 + (T.span - T.flat) * k / 2000; seen.add(C.omerAt({ x: Math.sin(q) * r, z: -Math.cos(q) * r, y: Math.max(0.6, C.rampY(q - a0)) })); }
    for (let n = 1; n <= 49; n++) assert.ok(seen.has(n), 'jour ' + n);
    // Du haut de la terrasse et de la rampe, on ne tombe pas, même en courant vers le bord.
    for (let k = 0; k < 24; k++) { const v = Object.assign(C.walker(w.x, w.z, 0, T.top)), dir = [Math.sin(k / 24 * C.TAU), -Math.cos(k / 24 * C.TAU)]; for (let n = 0; n < 200; n++) world.step(v, dir, 1 / 30, n % 40 === 0); assert.ok(v.y > 20 || Math.hypot(v.x, v.z) < T.r1, 'tombé : ' + v.y); }
});
// Des points de la tour : `a`, l'angle depuis le départ des rampes ; `r`, la distance au centre. Et, au sommet, dans le repère de la table (x de côté, z vers Nissan).
const onTower = (a, r) => { const q = C.TOWER.start + a; return [Math.sin(q) * r, -Math.cos(q) * r]; }, onPeak = (x, z) => C.toWorld(0, z, x);
test('du pied de la tour jusque sur la table de Chabbat, en marchant, sans un saut', () => {
    const T = C.TOWER, B = C.TABLE, e = C.entry('tower'), w = C.walker(e.x, e.z, 0), days = new Set(), nights = [], go = p => assert.ok(walk(solid, w, [p]), 'bloqué à ' + [w.x, w.y, w.z].map(v => v.toFixed(1)).join() + ' vers ' + p.map(v => v.toFixed(1)).join());
    go(onTower(-0.3, T.r1 + 14)); go(onTower(-0.12, 109)); for (let k = 0; k <= 60; k++) go(onTower((T.span - T.flat / 2) * k / 60, 107));
    assert.ok(Math.abs(w.y - T.top) < 0.3); go(onTower(T.span - T.flat / 2, 91)); go(onTower(T.span + 0.3, 90)); go(onTower(-0.08, 80));
    for (let k = 0; k <= 80; k++) { go(onTower((T.span - T.flat2 / 2) * k / 80, 77)); days.add(C.tishriAt(w)); assert.ok(!C.onThird(w)); }
    // La haute terrasse, puis la troisième rampe.
    assert.ok(Math.abs(w.y - T.high) < 0.3, 'haute terrasse : ' + w.y); go(onTower(T.span - T.flat2 / 2, 62)); go(onTower(T.span + 0.3, 62)); go(onTower(-0.1, 50));
    for (let k = 0; k <= 80; k++) { go(onTower((T.span - T.flat3 / 2) * k / 80, 47)); assert.ok(C.onThird(w) && !C.omerAt(w) && !C.tishriAt(w)); nights.push(C.thirdAt(w)); }
    assert.deepStrictEqual([...new Set(nights)], [0, 1, 2, 3, 4, 5, 6, 7, 8, 'pourim']); assert.strictEqual(nights[nights.length - 1], 0, 'sur la terrasse, Pourim est passé');
    for (let n = 1; n <= 22; n++) assert.ok(days.has(n), n + ' Tichri');
    assert.ok(Math.abs(w.y - T.peak) < 0.3, 'au sommet : ' + w.y); go(onTower(T.span - T.flat3 / 2, 33)); assert.strictEqual(C.summitAt(w), 'peak');
    go(onPeak(0, B.z + B.steps * B.step + 3)); go(onPeak(0, B.z + 1)); go(onPeak(0, 5)); assert.strictEqual(C.summitAt(w), 'table'); assert.ok(Math.abs(w.y - T.peak - B.high) < 0.15, 'sur la table : ' + w.y);
    // On va d'un bout à l'autre de la table, devant les assiettes et les 'hallot (derrière, le linge descend jusqu'au bord).
    [[12, 6], [19, 2], [19, -8], [19, 2], [12, 6], [-12, 6], [-19, 2], [-19, -8], [-19, 2], [-12, 6]].forEach(p => go(onPeak(...p))); assert.strictEqual(C.summitAt(w), 'table');
});
test('au départ de chaque rampe : les mois qu’elle couvre, dans l’ordre de l’année, et l’on passe dessous', () => {
    const T = C.TOWER, m = S.TOWER.months(), seen = {}; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.sign) { const r = Math.hypot(m.v[k], m.v[k + 2]), n = r > T.r0 - 1 ? 0 : r > T.mid - 1 ? 1 : 2; (seen[n] = seen[n] || []).push([r, m.v[k + 1]]); }
    assert.deepStrictEqual(Object.keys(seen), ['0', '1', '2']); [0, T.top, T.high].forEach((y, n) => seen[n].forEach(p => assert.ok(p[1] > y + 11 && p[1] < y + 17, n + ' : ' + p)));
    [[T.r0, T.r1, 0], [T.mid, T.r2, T.top], [T.inner, T.r3, T.high]].forEach(q => { const r = (q[0] + q[1]) / 2, p = onTower(-0.1, r), w = C.walker(p[0], p[1], 0, q[2]); assert.ok(walk(solid, w, [onTower(0.05, r), onTower(0.15, r)]), 'sous le portique'); });
});
test('’Hanouka sur la tour : une lumière de plus chaque soir, la nouvelle à gauche et allumée en premier, le chamach plus haut', () => {
    const T = C.TOWER; for (let n = 1; n <= 8; n++) {
        const f = C.nightFlames(n), y = C.rampY3(C.nightAngle(n) - T.start), far = f.map(p => Math.hypot(p[0], p[2])); assert.strictEqual(f.length, n + 1); assert.ok(f.slice(0, n).every(p => Math.abs(p[1] - f[0][1]) < 1e-9), 'sur une même ligne'); assert.ok(f[n][1] > f[0][1] + 0.5);
        // Celui qui monte a le mur à sa droite : la première lumière est la plus proche du mur, la nouvelle la plus éloignée.
        assert.ok(far.slice(0, n).every((r, k) => !k || r < far[k - 1])); assert.ok(f[0][1] > y + 3.5);
    }
    assert.ok(read('js/app/year-wheel.js').includes('climbLamps(out); nightLamps(out);'), 'les flammes sont posées à chaque image');
    const fr = JSON.parse(read('ui/fr.json')).yearwheel, en = read('ui/en.js'); ['night_1', 'night_n', 'at_pourim3', 'text_pourim3'].concat([1, 2, 3, 4, 5, 6, 7, 8].map(n => 'text_night_' + n)).forEach(k => { assert.ok(fr[k], k); assert.ok(en.includes('"' + k + '":'), k); });
});
test('la tour : dix cases entre Roch Hachana et Kippour, dans l’ordre, posées sur la pente', () => {
    const T = C.TOWER, D = C.CLIMB, got = [], feasts = []; let w = null;
    for (let k = 0; k <= 400; k++) { const a = (T.span - T.flat2) * (0.9 + k / 400 * 9.4) / 22, p = onTower(a, D.r); if (!w) { w = C.walker(p[0], p[1], 0); w.y = solid.floorAt(p[0], p[1], C.rampY2(a) + 0.6); } else assert.ok(walk(solid, w, [p]), 'bloqué au jour ' + (0.9 + k / 400 * 9.4)); const n = C.climbAt(w); if (got[got.length - 1] !== n) got.push(n); feasts.push(n || C.feastOf(C.tishriAt(w))); }
    assert.deepStrictEqual(got, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]); assert.strictEqual(feasts[0], 'rosh'); assert.ok(feasts.includes('kippur'));
    for (let n = 1; n <= 10; n++) { const a = C.climbAngle(n); [-0.045, 0, 0.045].forEach(e => [-3.5, 0, 3.5].forEach(x => { const r = D.r + x, y = C.rampY2(a + e - T.start), f = solid.floorAt(Math.sin(a + e) * r, -Math.cos(a + e) * r, y + 0.5) - y; assert.ok(f > 0.15 && f < 0.5, 'case ' + n + ' : ' + f); })); C.climbLamps(n).forEach(p => assert.ok(Math.hypot(p[0], p[2]) < T.r2 - 1.7)); }
});
test('le garçon : pas de sac, mais un talit katan par-dessus sa tunique, avec des tsitsit aux quatre coins', () => {
    assert.strictEqual(S.PEOPLE.boy, globalThis.SeaGameScene.FORMS.boy, 'le même dans tous les jeux'); assert.ok(read('js/app/game-hero.js').includes("id === 'boy' ? F.boy("));
    ['hold', 'shoulder'].forEach(arms => assert.ok(globalThis.SeaGameScene.FORMS.boy({ arms }).n > 500));
    const m = S.PEOPLE.boy(), K = S.KIT.MAT, corners = new Set(), back = []; for (let k = 0; k < m.v.length; k += 14) { const x = m.v[k], y = m.v[k + 1], z = m.v[k + 2]; if (m.v[k + 9] === K.plain && m.v[k + 6] > 0.9 && y < 1.25 && y > 0.7) corners.add([Math.sign(x), Math.sign(z)].join()); if (y > 1.4 && y < 2.6 && Math.abs(x) < 0.3) back.push(z); }
    assert.strictEqual(corners.size, 4); assert.ok(Math.max(...back) < 0.55, 'plus rien dans le dos');
});
test('la Méguila de la tour : le texte d’Esther, lettre pour lettre, à lire de droite à gauche en montant', () => {
    const plain = q => q.normalize('NFD').replace(/[\u05be\u05c0]/g, ' ').replace(/[^\u05d0-\u05ea ]/g, '').replace(/ +/g, ' ').trim(), book = JSON.parse(read('data/tanakh/esther.json'));
    assert.deepStrictEqual(S.MEGUILA.lines, book.chapters[0].slice(0, 8).map(plain));
    const T = C.TOWER, P = C.MEGUILA, m = S.TOWER.third(), out = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.photo && m.v[k + 13] > P.uv[1]) out.push([C.rampAngle(m.v[k], m.v[k + 2]), m.v[k + 12], m.v[k + 1] - C.rampY3(C.rampAngle(m.v[k], m.v[k + 2])), m.v[k + 13]]);
    assert.ok(out.length > 100); const a = out.slice().sort((p, q) => p[0] - q[0]), y = out.slice().sort((p, q) => p[2] - q[2]); assert.ok(a[0][1] > 0.99 && a[a.length - 1][1] < 0.01, 'le début est en bas de la montée'); assert.ok(y[0][3] > y[y.length - 1][3]); assert.ok(a[a.length - 1][0] < T.span - T.flat3 && y[0][2] > 2);
    S.TOWER.third().v.forEach((q, k, v) => { if (k % 14) return; const g = C.rampAngle(v[k], v[k + 2]); if (Math.hypot(v[k], v[k + 2]) > 44 && g > a[0][0] + 0.03 && g < a[a.length - 1][0] - 0.03) assert.ok(v[k + 1] - C.rampY3(g) < 4.6, 'rien de haut devant'); });
    // Rien du mur ne la traverse : les ceintures de laiton et les pierres restent derrière.
    const near = Math.min(...Array.from({ length: m.v.length / 14 }, (q, k) => k * 14).filter(k => m.v[k + 9] === S.KIT.MAT.photo && m.v[k + 13] > P.uv[1]).map(k => Math.hypot(m.v[k], m.v[k + 2]))), belt = S.TOWER.base(), in3 = []; for (let k = 0; k < belt.v.length; k += 14) { const r = Math.hypot(belt.v[k], belt.v[k + 2]), q = C.rampAngle(belt.v[k], belt.v[k + 2]), h = belt.v[k + 1] - C.rampY3(q); if (r > T.inner - 1 && r < T.inner + 3 && q > a[0][0] && q < a[a.length - 1][0] && h > 2.6 && h < 8.6) in3.push(r); }
    assert.ok(in3.length > 50 && Math.max(...in3) < near - 0.1, Math.max(...in3) + ' / ' + near);
    assert.ok(Math.abs(P.w / P.h - C.PHOTO.w / (C.PHOTO.h * (P.uv[3] - P.uv[1]))) < 0.01);
});
test('au sommet : on peut sauter de la table, mais pas tomber de la tour', () => {
    const T = C.TOWER, top = C.entry('peak'); assert.strictEqual(C.summitAt(top), 'peak'); assert.strictEqual(solid.touching(top.x, top.z, T.peak), 0);
    let down = 0; for (let k = 0; k < 48; k++) {
        const p = onPeak(0, 4), on = k % 2, w = on ? C.walker(p[0], p[1], 0, T.peak + C.TABLE.high) : C.walker(top.x, top.z, 0, T.peak), a = k / 48 * C.TAU;
        for (let n = 0; n < 400; n++) solid.step(w, [Math.sin(a), -Math.cos(a)], 1 / 30, n % 25 === 0);
        assert.ok(w.y > T.high - 0.5, 'tombé : ' + [w.x, w.y, w.z].join()); if (on && Math.abs(w.y - T.peak) < 0.2) down++;
    }
    assert.ok(down > 6, 'descendus de la table : ' + down);
});
test('les jours de Tichri : chacun a son nom et sa phrase', () => {
    for (let n = 1; n <= 22; n++) assert.ok(C.feastOf(n), n); assert.strictEqual(C.feastOf(0), ''); assert.strictEqual(C.feastOf(10), 'kippur'); assert.strictEqual(C.feastOf(15), 'sukkot');
    const fr = JSON.parse(read('ui/fr.json')).yearwheel, en = read('ui/en.js'); C.TISHRI.flatMap(f => ['tishri_' + f[0], 'text_' + f[0]]).concat('at_third', 'text_third', 'at_peak', 'text_peak', 'at_table', 'text_table', 'peak', 'peak_small').forEach(k => { assert.ok(fr[k], k); assert.ok(en.includes('"' + k + '":'), 'anglais : ' + k); });
});
test('le Séfer Torah : le texte du Tikkoun, de Béréchit au premier Chabbat, lettre pour lettre', () => {
    const plain = q => q.normalize('NFD').replace(/\u05be/g, ' ').replace(/[^\u05d0-\u05ea ]/g, '').replace(/ +/g, ' ').trim(), book = JSON.parse(read('data/torah/torah.json')), P = S.PAGE;
    assert.deepStrictEqual(P.lines.map(l => l.replace('.', '')), book.t.split('\n').slice(0, 62).map(plain)); assert.strictEqual(P.lines[61], 'אשר ברא אלהים לעשות.'); assert.strictEqual(Math.ceil(62 / P.column), 3);
    // Les parachiot ouvertes : la ligne s'arrête là où le Tikkoun va à la ligne.
    assert.deepStrictEqual(P.lines.map((l, k) => (l.endsWith('.') ? k : -1)).filter(k => k >= 0).slice(0, 6), book.p.slice(0, 6));
});
test('le Séfer Torah est en lévitation : rien ne le touche, et l’on ne peut pas l’atteindre', () => {
    const T = C.TOWER, m = S.sefer(); let low = 99, wide = 0; for (let k = 0; k < m.v.length; k += 14) { low = Math.min(low, m.v[k + 1]); wide = Math.max(wide, Math.hypot(m.v[k], m.v[k + 2])); }
    assert.ok(T.scroll + low - 1.1 > T.peak + C.TABLE.high + 4.6 + 2.8, 'au-dessus d’un saut : ' + low); assert.ok(wide < T.inner - 8, 'large : ' + wide);
    let high = 0; const f = S.TOWER.feast(); for (let k = 1; k < f.v.length; k += 14) high = Math.max(high, f.v[k]); assert.ok(high < T.scroll - 11 - 1.1, 'les bougies : ' + high);
    assert.ok(S.ATLAS.high <= 4096);
});
test('le compte de l’Omer : semaines et jours', () => {
    assert.deepStrictEqual(C.omerParts(6), { weeks: 0, days: 6 });
    assert.deepStrictEqual(C.omerParts(7), { weeks: 1, days: 0 });
    assert.deepStrictEqual(C.omerParts(33), { weeks: 4, days: 5 });
    assert.deepStrictEqual(C.omerParts(49), { weeks: 7, days: 0 });
});

// Tout ce que l'on atteint à pied dans Nissan, sans sauter, depuis l'entrée du mois.
function reach() {
    const world = solid, e = C.entry(0), s = 1.5, key = (a, b) => a + ',' + b, seen = new Map(), start = [Math.round(e.x / s), Math.round(e.z / s)], todo = [start];
    seen.set(key(...start), true);
    while (todo.length) {
        const [a, b] = todo.pop(), h = world.heightAt(a * s, b * s);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
            const p = [a + d[0], b + d[1]], x = p[0] * s, z = p[1] * s;
            if (seen.has(key(...p)) || Math.hypot(x, z) > C.R.edge || Math.hypot(x, z) < 150 || C.monthAt(x, z) !== 0 || Math.abs(world.heightAt(x, z) - h) > 1 || world.touching(x, z, world.heightAt(x, z))) return;
            seen.set(key(...p), true); todo.push(p);
        });
    }
    return (u, v) => { const p = C.toWorld(0, u, v), a = Math.round(p[0] / s), b = Math.round(p[1] / s); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(d => seen.has(key(a + d[0], b + d[1]))); };
}
test('Nissan : les dix morceaux et la porte de la mer s’atteignent à pied', () => {
    const ok = reach();
    assert.strictEqual(C.HAMETS.length, 10);
    C.HAMETS.forEach(h => assert.ok(ok(h.u, h.v), 'morceau ' + h.id));
    assert.ok(ok(C.NISAN.door.u, 0), 'la porte');
    C.HAMETS.forEach((a, i) => C.HAMETS.forEach((b, k) => { if (k > i) assert.ok(Math.hypot(a.u - b.u, a.v - b.v) > 8, i + ' et ' + k + ' trop proches'); }));
});
test('la recherche : on ramasse chaque morceau une fois, puis on brûle', () => {
    const s = C.search();
    C.HAMETS.forEach(h => { const p = C.toWorld(0, h.u, h.v), w = C.walker(p[0], p[1]); assert.strictEqual(C.complete(s), false); assert.strictEqual(C.pick(s, w).id, h.id); assert.strictEqual(C.pick(s, w), null); });
    assert.strictEqual(C.complete(s), true);
    assert.strictEqual(C.nearest(s, C.entry(0)), null);
});
test('les murs arrêtent, et l’on ne monte pas sur le mont Sinaï, même en sautant', () => {
    const world = solid;
    [[374, 0, 2], [372, -38, 3], [372, 0, 9]].forEach(([u, v, i]) => {
        const top = C.toWorld(i, u, v), from = C.toWorld(i, 306, v * 0.9), w = C.walker(from[0], from[1]);
        for (let n = 0; n < 900; n++) { const d = Math.hypot(top[0] - w.x, top[1] - w.z) || 1; world.step(w, [(top[0] - w.x) / d, (top[1] - w.z) / d], 1 / 30, n % 30 === 0); }
        assert.ok(w.y < 16, C.MONTHS[i].id + ' : ' + w.y);
    });
});
test('on saute sur la table du Séder, on n’y monte pas en marchant', () => {
    const world = solid, t = C.NISAN.table, go = jump => { const c = C.toWorld(0, t.u, t.v), p = C.toWorld(0, t.u + 24, t.v), w = C.walker(p[0], p[1]); let top = 0; for (let n = 0; n < 60; n++) { const d = Math.hypot(c[0] - w.x, c[1] - w.z) || 1; world.step(w, [(c[0] - w.x) / d, (c[1] - w.z) / d], 1 / 30, jump && n % 10 === 0); if (w.landed) top = Math.max(top, w.y); } return top; };
    assert.ok(go(false) < 1.5); { const y = go(true); assert.ok(y > t.top - 0.1, 'sur la table : ' + y); }
});
// Des promeneurs au hasard, partout, en sautant ou non : personne n'entre dans un objet, personne ne reste coincé.
test('tout ce que l’on voit est solide : cent trente promeneurs, aucun dans un objet', () => {
    let seed = 7, inside = 0, steps = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 130; k++) {
        const w = C.entry(k % 13 === 12 ? 'tower' : k % 13), x0 = w.x, z0 = w.z; let a = rnd() * C.TAU, far = 0, still = 0;
        for (let n = 0; n < 900; n++) {
            if (n % 40 === 0) a += (rnd() - 0.5) * 3;
            solid.step(w, [Math.sin(a), -Math.cos(a)], 1 / 30, k % 2 === 1 && n % 45 === 0);
            if (w.moved) still = 0; else { a += 1; still++; }
            assert.ok(still < 25, 'coincé : ' + [k, w.x, w.z, w.y]);
            steps++; if (solid.inside(w)) { inside++; assert.ok(k % 2, 'sans sauter : ' + [k, w.x, w.z, w.y]); }
            far = Math.max(far, Math.hypot(w.x - x0, w.z - z0));
        }
        assert.ok(far > 20, 'enfermé : ' + k);
    }
    assert.ok(inside / steps < 0.0015, inside + ' pas dans un objet sur ' + steps);
});
test('Adar II : le balcon ne s’ouvre que les années de treize mois', () => {
    assert.ok(C.world(true).heightAt(0, -C.BALCONY.u) < 1);
    assert.ok(C.world(false).heightAt(0, -C.BALCONY.u) > 50);
});
test('au menu : la roue est dans les « Aventures en 3D », et s’ouvre aussi par #roue', () => {
    assert.strictEqual(require('../js/gamesCatalog.js').byId('yearwheel').open, 'openYearWheel');
    assert.match(read('js/app/home.js'), /'#roue'/);
});
test('les textes existent en français et en anglais, pour chaque mois et chaque lieu', () => {
    const fr = JSON.parse(read('ui/fr.json')).yearwheel, en = read('ui/en.js');
    const block = en.slice(en.indexOf('"yearwheel": {'));
    C.MONTHS.map(m => m.id).concat('AdarII').forEach(id => { assert.ok(fr['name_' + id] && fr['month_' + id], id); });
    C.PLACES.forEach(p => assert.ok(fr['at_' + p[0]] && fr['text_' + p[0]], p[0]));
    Object.keys(fr).forEach(k => assert.ok(block.includes('"' + k + '":'), 'anglais : ' + k));
});

// --- Les quêtes des onze autres mois (js/yearWheelQuests.js) ---
const rank = id => C.MONTHS.findIndex(m => m.id === id), ids = Object.keys(Q.QUESTS);
// Où l'on va à pied, sans sauter, depuis l'entrée d'un mois, dans le décor tel qu'il est dessiné.
function onFoot(i) {
    const s = 1.2, e = C.entry(i), key = (a, b) => a + ',' + b, start = [Math.round(e.x / s), Math.round(e.z / s)], ys = new Map([[key(...start), 0]]), todo = [start], at = [];
    while (todo.length) {
        const [a, b] = todo.pop(), y = ys.get(key(a, b)); at.push([a * s, b * s]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
            const p = [a + d[0], b + d[1]], x = p[0] * s, z = p[1] * s, r = Math.hypot(x, z); if (ys.has(key(...p)) || r > C.R.wall - 0.8 || r < C.R.plaza + 2 || C.monthAt(x, z) !== i) return;
            const f = solid.floorAt(x, z, y); if (Math.abs(f - y) > 1.05 || solid.touching(x, z, f)) return; ys.set(key(...p), f); todo.push(p);
        });
    }
    return (u, v, r) => { const p = C.toWorld(i, u, v); return at.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < r); };
}
test('chaque mois a sa quête, et tout s’y atteint à pied', () => {
    assert.deepStrictEqual(ids, C.MONTHS.slice(1).map(m => m.id));
    ids.forEach(id => {
        const q = Q.QUESTS[id], ok = onFoot(rank(id));
        q.items.forEach(t => assert.ok(ok(t.u, t.v, (q.reach || 2.8) * 0.8), id + ' : objet ' + t.id));
        q.places.forEach(p => assert.ok(ok(p[1], p[2], p[3] * 0.9), id + ' : lieu ' + p[0]));
        assert.ok(ok(q.end[0], q.end[1], q.end[2] * 0.9), id + ' : la fin');
    });
});
test('les gens des mois ne sont pas dans les objets', () => {
    ids.forEach(id => Q.FOLK[id].forEach((f, n) => [0, 3, 7, 11].forEach(t => { const p = Q.folkAt(rank(id), f, t, t); assert.strictEqual(solid.touching(p[0], p[1], C.ground(p[0], p[1])), 0, id + ' ' + n + ' à ' + t + ' s'); })));
});
test('une quête : on prend chaque chose une fois, et les Dix Paroles se suivent dans l’ordre', () => {
    ids.forEach(id => {
        const q = Q.QUESTS[id], s = Q.fresh();
        q.items.forEach(t => { assert.strictEqual(Q.ready(id, s), false); const n = Q.touch(id, s, [t.u, t.v]); assert.deepStrictEqual([n.item.id, n.state], [t.id, 'new'], id); Q.take(Q.take(s, t), t); });
        assert.strictEqual(Q.ready(id, s), true); assert.strictEqual(s.got.length, q.items.length);
    });
    const w = Q.QUESTS.Sivan.items, s = Q.fresh(); assert.strictEqual(w.length, 10);
    assert.strictEqual(Q.touch('Sivan', s, [w[4].u, w[4].v]).state, 'wait'); assert.ok(w[0].v > 0 && w[9].v < 0, 'de droite à gauche');
});
test('l’indice mène à ce qui manque, puis au geste final ; les années de treize mois, Pourim est au balcon', () => {
    ids.forEach(id => {
        const s = Q.fresh(), me = C.entry(rank(id)); let n = 0;
        while (!Q.ready(id, s)) { const g = Q.goal(id, s, me, false), p = C.toLocal(rank(id), g[0], g[1]); Q.take(s, Q.touch(id, s, p).item); assert.ok(++n <= 10); }
        const g = Q.goal(id, s, me, false); assert.ok(Q.atEnd(id, { x: g[0], z: g[1] }, false));
    });
    const b = C.entry('adar2'); assert.ok(Q.atEnd('Adar', b, true)); assert.ok(!Q.atEnd('Adar', b, false));
});
test('ce qui est gardé sur l’appareil est relu sans confiance', () => {
    [null, 3, 'x', { Iyar: 4 }, { Iyar: { got: 'a' } }].forEach(v => assert.deepStrictEqual(Q.load(v).Iyar, { got: [], done: false }));
    assert.deepStrictEqual(Q.load({ Iyar: { got: ['2', '2', 'zz'], done: true } }).Iyar, { got: ['2'], done: false });
    assert.deepStrictEqual(Q.load({ Sivan: { got: ['1', '2', '5'] } }).Sivan.got, ['1', '2']);
    assert.strictEqual(Q.load({ Tevet: { got: ['8', '9', '10'], done: true } }).Tevet.done, true);
});
test('chaque quête a ses textes, ses formes, et ses écrans existent', () => {
    const fr = JSON.parse(read('ui/fr.json')).yearwheel, has = k => assert.ok(fr[k], k), apps = fs.readdirSync(path.join(__dirname, '../js/app')).map(f => read('js/app/' + f)).join('\n');
    ids.forEach(id => {
        const q = Q.QUESTS[id]; ['count_', 'all_', 'end_', 'wait_', 'ready_', 'act_', 'done_', 'month_'].forEach(k => has(k + id)); if (!q.told) has('found_' + id); if (q.ordered) has('order_' + id); if (q.open) { has('to_end_' + id); assert.match(apps, new RegExp('function ' + q.open + '\\b')); }
        q.items.forEach(t => { if (q.told) { has('item_' + id + '_' + t.id); has('says_' + id + '_' + t.id); } if (q.kind === 'gather') assert.ok(S.ITEMS[q.form === 'fruit' || !q.form ? t.id : q.form], id + ' ' + t.id); else if (!q.form) assert.ok(S.FLAME_AT[id], id); });
        q.places.forEach(p => { has('at_' + p[0]); has('text_' + p[0]); if (p[4]) { has('to_' + p[0]); assert.match(apps, new RegExp('function ' + p[4] + '\\b')); } });
        Q.FOLK[id].forEach(f => assert.ok(S.PEOPLE[f[0]], f[0]));
    });
});
test('un tube ne se pince pas quand sa courbe devient verticale', () => {
    const m = new globalThis.Gl3d.Mesh(), pts = [], n = 24; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n; pts.push([-Math.cos(a) * 8, -Math.sin(a) * 5, 0]); }
    m.tube(pts, 1, 8);
    // D'un anneau au suivant, chaque point reste près de la ligne tirée depuis le précédent.
    for (let k = 1; k < n; k++) for (let s = 0; s < 8; s++) { const p = j => { const o = (j * 9 + s) * 14; return [0, 1, 2].map(q => m.v[o + q] - pts[j][q]); }, a = p(k), b = p(k + 1); assert.ok(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.9, 'anneau ' + k); }
});

// --- Le saut, la pluie et le Sinaï ---
// Un saut lancé à la course : { sol, air } en coudées par pas, et le marcheur. `hold` : combien de pas on tient encore la manette après le saut ; `rest` : combien de pas on l'a lâchée avant.
function leap(w, dir, hold, rest) {
    const go = (n, f) => { const x = w.x, z = w.z; let k = 0; while (k < n && (!f || !f())) { solid.step(w, k < hold || !f ? dir() : [0, 0], 1 / 60, !!f && k === 0); k++; } return Math.hypot(w.x - x, w.z - z) / k; };
    const sol = go(30); for (let k = 0; k < rest; k++) solid.step(w, [0, 0], 1 / 60, false);
    solid.step(w, hold ? dir() : [0, 0], 1 / 60, true); const x = w.x, z = w.z; let k = 0; while (!w.landed && k < 200) { solid.step(w, k < hold ? dir() : [0, 0], 1 / 60, false); k++; }
    return { sol, air: Math.hypot(w.x - x, w.z - z) / k };
}
test('en sautant, on continue d’avancer : sur le chemin, et sur la rampe de la tour', () => {
    const T = C.TOWER, r = (T.r0 + T.r1) / 2;
    [1, -1].forEach(way => [0.25, 0.5, 0.75].forEach(f => {
        const a = T.start + T.span * f, w = C.walker(Math.sin(a) * r, -Math.cos(a) * r, 0); w.y = solid.floorAt(w.x, w.z, 60);
        const q = leap(w, () => { const b = Math.atan2(w.x, -w.z); return [Math.cos(b) * way, Math.sin(b) * way]; }, 999, 0); assert.ok(q.air > 0.9 * q.sol, 'rampe ' + f + ' ' + way + ' : ' + q.air + ' / ' + q.sol);
    }));
    [1, 5, 7, 9].forEach(i => { const e = C.entry(i), a = C.axisOf(i) + Math.PI / 2, w = C.walker(e.x, e.z, 0), q = leap(w, () => [Math.sin(a), -Math.cos(a)], 999, 0); assert.ok(q.air > 0.9 * q.sol, 'mois ' + i); });
});
test('l’élan : on saute vers l’avant juste après avoir lâché la manette, et sur place si l’on était arrêté', () => {
    const jump = (hold, rest) => { const e = C.entry(1), a = C.axisOf(1) + Math.PI / 2; return leap(C.walker(e.x, e.z, 0), () => [Math.sin(a), -Math.cos(a)], hold, rest); };
    [[0, 0], [5, 0], [0, 40]].forEach(q => { const g = jump(...q); assert.ok(g.air > 0.9 * g.sol, q.join()); });
    assert.strictEqual(jump(0, 100).air, 0);
});
test('le mont Sinaï : au-dessus de la limite partout, et les Dix Paroles restent dehors', () => {
    const P = C.SINAI; for (let k = 0; k < 90; k++) { const a = k / 90 * C.TAU, at = r => C.sinaiRise(P.u + Math.cos(a) * r, P.v + Math.sin(a) * r); assert.ok(P.edge(a) > 42 && P.edge(a) < 50, 'pied ' + k); assert.strictEqual(at(50), 0); assert.ok(at(20) > 15, 'pente ' + k); }
    Q.QUESTS.Sivan.items.forEach(t => assert.strictEqual(C.sinaiRise(t.u, t.v), 0));
});
test('la pluie et le Sinaï bougent, sans dépasser ce que le moteur dessine', () => {
    const near = { burn: 1, cloud: 1, column: 1, wave: 0.4, much: 1, bolt: { age: 0.02, seed: 7 } }, a = S.puffs(3, { sinai: near }), b = S.puffs(3.05, { sinai: near });
    assert.ok(a.length < 600, 'bouffées : ' + a.length); assert.notDeepStrictEqual(a, b); a.forEach(p => { assert.strictEqual(p.length, 10); p.forEach(v => assert.ok(Number.isFinite(v))); });
    assert.ok(S.puffs(3, { sinai: Object.assign({}, near, { much: 0, column: 0, wave: 0, bolt: null }) }).length < 150);
    assert.match(S.shaders.sceneVs, /vMat==42\)\{[^}]*uTime/); const d = S.drops(50); assert.strictEqual(d.i.length, 300);
});
test('la couronne et le chofar : des formes entières, posées sur leur socle, assez légères', () => {
    const W = globalThis.YearWheelWonders, M = globalThis.Gl3d.Mesh;
    [['crown', 26000, -0.4], ['shofar', 12000, -1.6]].forEach(q => { const m = new M(); W[q[0]](m, 1); assert.ok(m.i.length / 3 < q[1], q[0] + ' : ' + m.i.length / 3); let low = 9; m.v.forEach((v, k) => { assert.ok(Number.isFinite(v)); if (k % 14 === 1) low = Math.min(low, v); }); assert.ok(low > q[2] && low < 0.3, q[0] + ' : ' + low); });
});

// --- Les flammes ---
test('les bougies allumées gardent la place de leur flamme, une fois posées dans le décor', () => {
    const of = m => m.flames || [], kislev = of(S.month(8)), tevet = of(S.near('Tevet'));
    assert.strictEqual(kislev.length, 1, 'au départ, le chamach seul'); assert.ok(Math.abs(kislev[0][0]) < 0.01 && Math.abs(kislev[0][2] + 368) < 0.01 && kislev[0][1] > 41 && kislev[0][1] < 43, kislev[0].join());
    assert.strictEqual(tevet.length, 9, 'la petite hanoukia de Tévet'); tevet.forEach(f => assert.ok(Math.hypot(f[0] - 32, f[2] + 206) < 7, f.join()));
    assert.strictEqual(of(S.TOWER.feast()).length, 2, 'la table de Chabbat'); S.TOWER.feast().flames.forEach(f => assert.ok(f[1] > C.TOWER.peak + 14 && f[1] < C.TOWER.peak + 19, f.join()));
});
test('une flamme : un feu dessiné et sa lueur, qui vacille ; rien pour une bougie éteinte', () => {
    const at = t => S.puffs(t, { candles: [[1, 2, 3, 1.5], [9, 2, 3, 0]] }).slice(S.puffs(t, {}).length), a = at(1), b = at(1.1);
    assert.strictEqual(a.length, 2); assert.strictEqual(a[0][8], 1.3); a.forEach(p => { assert.strictEqual(p.length, 10); p.forEach(v => assert.ok(Number.isFinite(v))); }); assert.notStrictEqual(a[1][7], b[1][7]);
    for (let t = 0; t < 30; t += 0.05) { const f = globalThis.YearWheelWonders.flicker(t, 0.4); assert.ok(f > 0.7 && f < 1.3); }
    assert.match(S.shaders.puffFs, /vK\.x>1\.2&&vK\.x<1\.5/); assert.match(S.shaders.puffFs, /uTime\*4\.4/);
});
test('en Av, le Beth Hamikdach brûle : on va jusqu’à sa façade, pas dans le feu', () => {
    const i = C.MONTHS.findIndex(m => m.id === 'Av'), P = C.TEMPLE, ok = onFoot(i), W = globalThis.YearWheelWonders;
    // L'esplanade et les marches se montent sans sauter ; la grande entrée est fermée par les décombres, le Sanctuaire aussi.
    assert.ok(ok(P.front + 3, 20, 3), 'esplanade'); assert.ok(ok(P.foot + 6, 0, 3), 'les marches');
    const inside = C.templeAt(-105, 144, -317.5); assert.ok(!ok(inside[0], inside[2], 2), 'le vestibule');
    // La façade a cent coudées de haut et de large (Middot 4:6-7), et le tout tient sur la roue.
    const lo = C.templeAt(-94, 144, -267.5), hi = C.templeAt(-94, 244, -367.5); assert.strictEqual((hi[1] - lo[1]) / P.size, 100); assert.strictEqual((hi[2] - lo[2]) / P.size, 100); assert.ok(C.templeAt(-194, 138, -317.5)[0] <= C.R.edge);
    // En plein feu, beaucoup de bouffées, mais la carte graphique n'en prend que 700 en tout ; éteint, plus rien.
    const full = W.blaze(12, { burn: 1, smoke: 1, much: 1 }), far = W.blaze(12, { burn: 1, smoke: 1, much: 0 }); assert.ok(full.length > 100 && full.length < 180, full.length); assert.ok(far.length < 80, far.length);
    full.forEach(p => assert.ok(p.length === 10 && p.every(Number.isFinite))); assert.deepStrictEqual(W.blaze(12, { burn: 0, smoke: 0, much: 1 }), []);
});
test('le Séfer Torah s’enroule le texte à l’intérieur, et le rouleau de droite est le plus mince', () => {
    // Le lecteur est du côté +z : la page est derrière les deux rouleaux, qui sont tout entiers de son côté.
    const m = S.sefer(), page = [], rolls = { left: [], right: [] }; for (let k = 0; k < m.v.length; k += 14) { if (m.v[k + 9] !== S.KIT.MAT.letters) continue; const x = m.v[k], z = m.v[k + 2]; if (m.v[k + 12] > 0 || m.v[k + 13] > 0) page.push([x, z]); else if (z > 0.3) (x < 0 ? rolls.left : rolls.right).push([x, z]); }
    assert.ok(page.length > 80); page.forEach(p => assert.ok(p[1] <= 0.151, 'page : ' + p)); const deep = r => Math.max(...r.map(p => p[1])); assert.ok(deep(rolls.left) > 6 && deep(rolls.right) > 2 && deep(rolls.right) < 3);
});
test('les matsot de la corbeille ne se traversent pas', () => {
    const tris = S.MATSOT.map(draw => { const m = new globalThis.Gl3d.Mesh(); draw(m); const p = k => m.v.slice(m.i[k] * 14, m.i[k] * 14 + 3), out = []; for (let k = 0; k < m.i.length; k += 3) { const t = [p(k), p(k + 1), p(k + 2)]; out.push({ t, lo: [0, 1, 2].map(a => Math.min(t[0][a], t[1][a], t[2][a])), hi: [0, 1, 2].map(a => Math.max(t[0][a], t[1][a], t[2][a])) }); } return out; });
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // Un côté [p, q] perce-t-il le triangle t ?
    const pierce = (p, q, t) => { const d = sub(q, p), e1 = sub(t[1], t[0]), e2 = sub(t[2], t[0]), h = cross(d, e2), a = dot(e1, h); if (Math.abs(a) < 1e-9) return false; const s = sub(p, t[0]), u = dot(s, h) / a, c = cross(s, e1), v = dot(d, c) / a, w = dot(e2, c) / a; return u >= 0 && v >= 0 && u + v <= 1 && w >= 0 && w <= 1; };
    const hit = (a, b) => a.lo.every((l, k) => l <= b.hi[k] && b.lo[k] <= a.hi[k]) && [0, 1, 2].some(k => pierce(a.t[k], a.t[(k + 1) % 3], b.t) || pierce(b.t[k], b.t[(k + 1) % 3], a.t));
    assert.strictEqual(tris.length, 8); for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) assert.ok(!tris[a].some(x => tris[b].some(y => hit(x, y))), 'matsot ' + a + ' et ' + b);
});
test('en Iyar, le drapeau d’Israël : aux mesures officielles, plus haut que les têtes', () => {
    const m = S.month(1), pts = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.flag) pts.push([m.v[k], m.v[k + 1]]);
    const span = a => Math.max(...pts.map(p => p[a])) - Math.min(...pts.map(p => p[a])); assert.ok(Math.abs(span(0) / span(1) - 220 / 160) < 1e-6); assert.ok(Math.min(...pts.map(p => p[1])) > 15);
});
test('en Av, Tou BéAv : les jeunes filles dansent en blanc, sans attendre, au milieu des vignes et loin du feu', () => {
    const girls = Q.FOLK.Av.filter(f => f[1] === 'dance'), at = (f, t) => Q.folkAt(rank('Av'), f, t, 0);
    assert.ok(girls.length >= 6);
    girls.forEach(f => { assert.match(f[0], /^white/); assert.ok(at(f, 5)[3] > at(f, 2)[3], 'elle avance'); });
    const place = Q.QUESTS.Av.places.find(p => p[0] === 'toubeav');
    assert.ok(Math.hypot(place[1] - C.TEMPLE.front, place[2]) > 60);
    assert.strictEqual(Q.placeAt('Av', [Q.VINES.u, Q.VINES.v])[0], 'toubeav');
});
test('« Voir Pessah » et les autres : hors saison, chaque écran décrit la fête, il ne dit pas seulement que ce n’est pas le jour', () => {
    const app = f => read('js/app/' + f), files = fs.readdirSync(path.join(__dirname, '../js/app')), P = require('../js/periodsData.js').PERIODS, HC = require('../js/hebrewCalendarCore.js');
    const opened = C.MONTHS.map(m => m.open).concat(...ids.map(id => [Q.QUESTS[id].open].concat(Q.QUESTS[id].places.map(p => p[4]))), 'openPessah', 'openPourim', 'openChavouot').filter(Boolean), feasts = HC.feastsOf(5787, false).map(f => f.id);
    new Set(opened).forEach(name => {
        const src = app(files.find(f => app(f).includes('function ' + name + '('))); if (/Game$/.test(name) || name === 'sefOpenTanya' || name === 'openLoulav') return;   // un jeu, un livre, un guide pas à pas
        const direct = src.match(new RegExp('function ' + name + "\\(from\\) \\{ openPeriod\\('(\\w+)'")), ahead = src.match(/feastAhead\(body, \{([^\n]*)\}\);/);
        assert.ok(direct || ahead, name + ' : pas de descriptif');
        const id = direct ? direct[1] : ahead[1].match(/period: '(\w+)'/)[1], feast = !direct && ahead[1].match(/feast: '(\w+)'/);
        assert.ok(P.find(p => p.id === id).lead.length > 60, name); if (feast) assert.ok(feasts.includes(feast[1]), name);
    });
});

// --- Les fruits, les paniers, et la fête d'Adar ---
// Les morceaux d'une forme dont la matière est `mat`, dans un rayon autour d'un point : [x, y, z] de chaque sommet.
const points = (m, mat, x, z, r) => { const out = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === mat && Math.hypot(m.v[k] - x, m.v[k + 2] - z) < r) out.push([m.v[k], m.v[k + 1], m.v[k + 2]]); return out; };
test('les fruits d’un arbre sont sur son feuillage, et tout autour', () => {
    const MAT = S.KIT.MAT, tishri = S.near('Tishri');
    [[tishri, 206, -40.5]].forEach(([m, u, v]) => {
        const leaf = points(m, MAT.leaf, v, -u, 7), fruit = points(m, MAT.fruit, v, -u, 7).filter(p => p[1] > 2.5), c = [0, 1, 2].map(q => leaf.reduce((s, p) => s + p[q], 0) / leaf.length), name = u + ' ' + v;
        assert.ok(fruit.length > 300, name + ' : des fruits');
        // Aucun fruit en l'air : il y a toujours des feuilles à côté.
        fruit.forEach(p => assert.ok(leaf.some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1.75), name + ' : un fruit en l’air ' + p.map(q => q.toFixed(1)).join()));
        // Des fruits de tous les côtés, en haut comme en bas.
        const parts = new Set(fruit.map(p => Math.floor((Math.atan2(p[2] - c[2], p[0] - c[0]) + Math.PI) / (Math.PI / 4) * 0.9999) + (p[1] > c[1] ? 'h' : 'b'))); assert.strictEqual(parts.size, 16, name + ' : ' + parts.size + ' côtés sur 16');
    });
});
test('les paniers ont un fond, et les fruits sont dedans', () => {
    const MAT = S.KIT.MAT;
    ['grape', 'fig', 'pomegranate', 'olive', 'date'].forEach(id => {
        const m = S.ITEMS[id](), osier = points(m, MAT.wicker, 0, 0, 9); assert.ok(osier.some(p => Math.hypot(p[0], p[2]) < 0.01 && p[1] < 0.2), id + ' : le fond');
        assert.ok(m.heap.length >= 10, id); m.heap.forEach(p => assert.ok(Math.hypot(p[0], p[2]) < 1.05 - 0.1 && p[1] < 0.85 + 0.42 && p[1] > 0.4, id + ' : ' + p.join()));
        // Au bord du panier, les fruits touchent l'osier : leur milieu est plus bas que le rebord.
        assert.ok(m.heap.filter(p => Math.hypot(p[0], p[2]) > 0.55).some(p => p[1] < 0.86), id + ' : au bord');
    });
    ['wheat', 'barley'].forEach(id => assert.ok(points(S.ITEMS[id](), MAT.wicker, 0, 0, 0.01).length > 0, id + ' : le fond'));
});
test('Adar : une table immense pleine de convives, et dix personnes au moins devant la Méguila', () => {
    const F = Q.FOLK.Adar, i = rank('Adar'), seats = F.filter(f => f[1] === 'seat'), R = Q.READING;
    assert.ok(Q.FEAST.long * 2 >= 60); assert.ok(seats.length >= 20); [1, -1].forEach(s => assert.ok(seats.filter(f => (f[2] - Q.FEAST.u) * s > 0).length >= 8));
    assert.ok(F.filter(f => f[1] === 'dance').length >= 8 && F.filter(f => f[1] === 'cheer').length >= 8, 'on danse sans attendre la fin de la quête');
    // Chacun regarde la table de lecture, sans être collé à elle ni à son voisin.
    const crowd = F.filter(f => f[1] === 'at' && f[0] !== 'reader'); assert.ok(crowd.length >= 10, crowd.length + ' personnes');
    crowd.forEach((f, n) => { const du = R.u - f[2], dv = R.v - f[3], d = Math.hypot(du, dv); assert.ok(d > 8 && d < 20); assert.ok((Math.cos(f[4]) * du + Math.sin(f[4]) * dv) / d > 0.99, f.join()); crowd.slice(n + 1).forEach(g => assert.ok(Math.hypot(f[2] - g[2], f[3] - g[3]) > 2.4)); });
    const reader = F.find(f => f[0] === 'reader'); assert.ok(reader[2] < R.u && Math.cos(reader[4]) > 0.99, 'le lecteur, derrière la table, face à eux');
    // On marche entre la lecture et le reste : rien d'autre à moins de neuf coudées de la table.
    assert.ok(Q.QUESTS.Adar.items.every(t => Math.hypot(t.u - R.u, t.v - R.v) > 9));
    // Assis : le corps descend ; les années de treize mois, seuls ceux de la ronde finale vont au balcon.
    assert.ok(Q.folkAt(i, seats.find(f => f[0] === 'manA'), 2, 0)[5] < -0.3); assert.strictEqual(F.filter(f => f[1] === 'ring').length, 6); assert.match(read('js/app/year-wheel.js'), /f\[1\] === 'ring' && world\.leap/);
    // De loin, chacun est dessiné en bien plus léger.
    Object.keys(S.PEOPLE).forEach(id => { const m = S.PEOPLE[id](), t = S.thin(m, 0.12); assert.ok(t.i.length < m.i.length * 0.5 && t.i.length > 1500, id + ' : ' + t.i.length / 3); assert.ok(t.v.every(Number.isFinite) && t.i.every(k => k < t.n), id); });
});
test('les confettis partent d’un canon, montent, redescendent, et tiennent dans ce que le moteur dessine', () => {
    const none = S.puffs(3, {}).length, at = age => S.puffs(3, { bursts: [{ x: 0, y: 3, z: 0, age, seed: 4, much: 1 }] }).slice(none).filter(p => p[8] === 4), high = age => { const l = at(age); return l.reduce((s, p) => s + p[1], 0) / l.length; };
    assert.ok(at(0.5).length > 80); assert.ok(high(1.2) > high(0.1) + 4 && high(4) < high(1.2) - 2); at(2).forEach(p => assert.ok(p.length === 10 && p.every(Number.isFinite)));
    assert.ok(at(S.BURST).every(p => p[7] === 0), 'ils s’effacent'); const all = [0.1, 2.9, 5.7].map(age => ({ x: 0, y: 3, z: 0, age, seed: 2, much: 1 })); assert.ok(S.puffs(3, { bursts: all, party: { x: 0, z: 0, much: 1 } }).length < 520);
    assert.match(S.shaders.puffFs, /vK\.x>3\.5&&vK\.x<4\.5/); assert.strictEqual(Q.CANNONS.length, 4);
});
test('la musique d’Adar : seize mesures pleines, l’air de « Michénikhnas Adar », et le réglage du son est respecté', () => {
    const box = {}; require('node:vm').runInNewContext(read('js/audio.js') + ';this.song = ADAR_SONG; this.band = playAdarBand; this.state = () => WHEEL_BANDS.adar.on; this.appSettings = appSettings;', Object.assign(box, { appSettings: { sound: false }, console, setTimeout }));
    assert.strictEqual(box.song.length, 16); box.song.forEach((b, n) => assert.strictEqual(b[0].reduce((s, q) => s + q[1], 0), 8, 'mesure ' + n));
    // Sol mi do do do do do do… sol mi ré do ré do mi (ici en ré).
    assert.deepStrictEqual(JSON.parse(JSON.stringify(box.song[0][0].map(q => q[0]))), [-5, 4, 0, 0, 0, 0, 0, 0]); assert.deepStrictEqual(JSON.parse(JSON.stringify(box.song[2][0].map(q => q[0]))), [7, 4, 2, 0, 2, 0]);
    box.band(1); assert.strictEqual(box.state(), null, 'son coupé : rien');
});

// --- Éloul, le linge des 'hallot, et les dix jours de Tichri ---
test('la musique d’Éloul : « Adon HaSeli’hot », note pour note, et le réglage du son est respecté', () => {
    const box = {}; require('node:vm').runInNewContext(read('js/audio.js') + ';this.song = ELUL_SONG; this.band = playElulBand; this.state = () => WHEEL_BANDS.elul.on;', Object.assign(box, { appSettings: { sound: false }, console, setTimeout }));
    assert.strictEqual(box.song.length, 16); box.song.forEach((b, n) => assert.strictEqual(b[0].reduce((s, q) => s + q[1], 0), 8, 'mesure ' + n));
    const notes = n => box.song[n][0].map(q => 'mi fa fa# sol sol# la la# si do do# ré ré#'.split(' ')[(q[0] + 12) % 12]).join(' ');
    assert.strictEqual([0, 1, 2, 3].map(notes).join(' | '), 'mi fa# mi si | mi fa# fa# | fa# mi fa# sol la sol fa# mi | fa# sol fa# mi'); assert.strictEqual([8, 9].map(notes).join(' | '), 'si sol# la sol# | la sol# si sol# fa# fa#');
    [4, 5, 6, 7].forEach(n => assert.strictEqual(notes(n), notes(n - 4))); [10, 11, 14, 15].forEach(n => assert.strictEqual(notes(n), notes(n % 4)));
    box.band(1); assert.strictEqual(box.state(), null, 'son coupé : rien'); assert.match(read('js/app/year-wheel.js'), /inMonth\(ELUL\)/);
});
test('les airs des fêtes : mesures pleines, premières notes de chacun, une seule levée, et le réglage du son', () => {
    const box = {}; require('node:vm').runInNewContext(read('js/audio.js') + ';this.songs = FEAST_SONGS; this.bands = WHEEL_BANDS; this.play = playWheelBand;', Object.assign(box, { appSettings: { sound: false }, console, setTimeout }));
    const names = 'do do# ré mib mi fa fa# sol lab la sib si'.split(' '), keys = { soucca: 4, days: 2, kislev: 5, nissan: 2, iyar: 9, simha: 2, hatikva: 2 }, long = { soucca: 16, days: 32, kislev: 20, nissan: 20, iyar: 16, simha: 32, hatikva: 20 };
    const start = { soucca: 'mi si do si | mi si do si', days: 'fa# fa# fa# | sol fa# mib', kislev: 'fa do fa sib | la sol fa do', nissan: 'fa ré ré ré ré | fa ré ré ré la', iyar: 'do ré do la | ré ré ré si do - si la', simha: 'ré fa fa la sol fa | sol fa', hatikva: 'ré mi fa sol la la | sib la sib ré la' };
    Object.keys(keys).forEach(id => {
        const F = box.songs[id], full = (F.count || 4) * 2, sum = b => b.reduce((s, q) => s + q[1], 0); assert.strictEqual(F.song.length, long[id], id); assert.ok(Math.abs(Math.log2(F.top / 261.63) * 12 - keys[id]) % 12 < 0.05, id);
        assert.strictEqual(F.song.reduce((s, b) => s + sum(b[0]), 0), full * F.song.length + (id === 'days' ? 24 : 0), id);
        F.song.forEach((b, n) => { if (id !== 'days') assert.strictEqual(sum(b[0]), full, id + ', mesure ' + n); assert.ok(b[1] && b[2]); }); if (F.lead) assert.strictEqual(sum(F.lead), full, id);
        assert.strictEqual([0, 1].map(n => F.song[n][0].map(q => q[0] === null ? '-' : names[(q[0] + keys[id] + 12) % 12]).join(' ')).join(' | '), start[id]);
        box.play(id, 1); assert.strictEqual(box.bands[id].on, null, id + ' : son coupé, rien'); assert.ok(read('js/audio.js').includes('function play' + id[0].toUpperCase() + id.slice(1) + "Band(level) { ") && read('js/audio.js').includes("playWheelBand('" + id + "', level); }"));
    });
    const app = read('js/app/year-wheel.js'); Object.keys(box.bands).forEach(id => { const n = id[0].toUpperCase() + id.slice(1); assert.ok(app.includes("play" + n + "Band") && app.match(/function pause\(\).*/)[0].includes("'" + n + "'"), id); });
});
test('le linge des ’hallot : on marche dessus, sans s’y enfoncer', () => {
    const T = C.TOWER, m = S.TOWER.feast(), cloth = []; let seen = 0, deep = 0;
    // Les points de l'étoffe bleue, dans le repère de la table.
    for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.cloth && m.v[k + 8] > m.v[k + 6] * 3 && m.v[k + 1] > T.peak + C.TABLE.high + 0.5) { const p = C.toLocal(0, m.v[k], m.v[k + 2]); if (p[1] > -2.4 && p[1] < 8) cloth.push([m.v[k], m.v[k + 1], m.v[k + 2]]); }
    assert.ok(cloth.length > 2000, cloth.length + ' points');
    cloth.forEach(p => { const y = solid.floorAt(p[0], p[2], T.peak + C.TABLE.high + 5); seen++; if (y < p[1] - 0.12) deep++; }); assert.strictEqual(deep, 0, deep + ' sur ' + seen);
    // En retombant d'un saut au milieu du linge, puis en y marchant.
    const at = C.toWorld(0, -6.5, 3), w = C.walker(at[0], at[1], 0, T.peak + C.TABLE.high + 7); w.landed = false; for (let n = 0; n < 60; n++) solid.step(w, [0, 0], 1 / 30); assert.ok(w.landed && w.y > T.peak + C.TABLE.high + 3.9, 'debout sur le linge : ' + (w.y - T.peak - C.TABLE.high));
});
test('Tichri : les fêtes sont dans l’ordre de l’année, Kippour du côté d’Éloul, Souccot du côté de ’Hechvan', () => {
    const P = Q.QUESTS.Tishri.places, scales = P.find(p => p[0] === 'kippour'), hut = Q.QUESTS.Tishri.end, i = rank('Tishri'), near = (p, id) => { const w = C.toWorld(i, p[0], p[1]), a = C.axisOf(rank(id)) - C.angleAt(w[0], w[1]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    assert.ok(near([scales[1], scales[2]], 'Elul') < near([scales[1], scales[2]], 'Heshvan')); assert.ok(near(hut, 'Heshvan') < near(hut, 'Elul'));
    // La balance et la soucca sont bien dessinées là où le jeu les attend.
    const m = S.month(i), wide = (mat, u, v) => points(m, mat, v, -u, 15).length; assert.ok(wide(S.KIT.MAT.gold, 372, 40) > 200 && wide(S.KIT.MAT.fruit, 372, -44) > 100); assert.strictEqual(wide(S.KIT.MAT.fruit, 372, 44), 0);
});
test('Sim’hat Torah : les rabbins tournent autour de la Torah sans se lâcher la main', () => {
    const i = rank('Tishri'), ring = Q.FOLK.Tishri.filter(f => f[1] === 'hora'), skin = S.KIT.MAT.skin; assert.ok(ring.length >= 10);
    const hands = (f, t) => { const p = Q.folkAt(i, f, t, 0), m = S.PEOPLE[f[0]]();
        return [-1, 1].map(s => { let best = null; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === skin && (!best || s * m.v[k] > s * best[0])) best = [m.v[k], m.v[k + 1], m.v[k + 2]]; assert.ok(best[1] > 2); best[0] -= s * 0.1; const c = Math.cos(p[2]), n = Math.sin(p[2]); return [p[0] + best[0] * c - best[2] * n, best[1] + p[5], p[1] + best[0] * n + best[2] * c]; }); };
    [0, 1.3, 7.7].forEach(t => { const all = ring.map(f => hands(f, t)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); all.forEach((h, k) => { const n = all[(k + 1) % all.length]; assert.ok(Math.min(far(h[0], n[1]), far(h[1], n[0])) < 0.16, 'les mains à ' + Math.min(far(h[0], n[1]), far(h[1], n[0]))); }); });
    const a = Q.folkAt(i, ring[0], 1, 0), b = Q.folkAt(i, ring[0], 2, 0); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1, 'ils tournent');
});
test('les plaques des mois : entières au-dessus du bord, presque droites', () => {
    const g = S.SIGN, half = g.w * 160 / 512 / 2 * 1.12; assert.ok(g.y - half * Math.cos(g.tilt) > 7, 'le bas de la plaque'); assert.ok(g.tilt < 0.5);
    C.MONTHS.forEach((q, i) => { const m = S.rimPart(i); let low = 99; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.sign) low = Math.min(low, m.v[k + 1]); assert.ok(low > 7.2, q.id + ' : ' + low);
        // Rien ne passe devant les lettres, ni sur la face, ni au dos.
        const c = Math.cos(g.tilt), n = Math.sin(g.tilt), out = []; for (let k = 0; k < m.v.length; k += 14) { const y = m.v[k + 1] - g.y, z = m.v[k + 2] + g.r, up = y * c - z * n; if (m.v[k + 1] > 8.6 && Math.abs(m.v[k]) < 40 && Math.abs(up) < 12) out.push([y * n + z * c, m.v[k + 9] === S.KIT.MAT.sign]); }
        const face = Math.max(...out.map(o => o[0])), back = Math.min(...out.map(o => o[0])); assert.ok(out.length && face <= 1.2, q.id + ' : devant ' + face); assert.ok(back > -3.3, q.id + ' : derrière ' + back);
        const side = out.filter(o => o[1]).map(o => o[0]); assert.ok(Math.max(...side) > face - 1.2 && Math.min(...side) < back + 1.2, q.id + ' : les lettres au fond');
    });
});
test('la soucca de la tour : la musique de Souccot dedans, qui s’éloigne ensuite, et nulle part ailleurs', () => {
    const T = C.TOWER, on = (day, y) => { const a = T.start + (T.span - T.flat2) * day / 22, w = { x: Math.sin(a) * 77, z: -Math.cos(a) * 77 }; w.y = y === undefined ? C.rampY2(a - T.start) : y; return C.hutAt(w); };
    [C.HUT.from, 17, C.HUT.to].forEach(d => assert.strictEqual(on(d), 1)); assert.ok(on(14.6) > on(14.2) && on(14.2) > 0 && on(20.2) > 0); [2, 9.5, 13, 21.5].forEach(d => assert.strictEqual(on(d), 0)); assert.strictEqual(on(17, 0), 0);
    assert.match(read('js/app/year-wheel.js'), /inHut = on && C\.hutAt\(me\)/); assert.ok(S.NAMES.includes('שבת קודש') && read('js/yearWheelTower.js').includes("spot('שבת קודש'"));
});
test('la neige tombe en Tévet, et nulle part ailleurs', () => {
    assert.match(S.shaders.sceneVs, /vMat==54\)\{[^}]*uTime/); const d = S.flakes(50); assert.strictEqual(d.i.length, 300);
    const app = read('js/app/year-wheel.js'); assert.strictEqual(app.split('out.snows.push').length - 1, 2); assert.match(app, /if \(id === 'Tevet' && [^\n]*\n[^\n]*out\.snows\.push/);
});
test('Kislev : le 770, à l’entrée du mois, entier et assez léger', () => {
    const m = new globalThis.Gl3d.Mesh(), H = C.HOUSE770; S.house770(m); let lo = [99, 99, 99], hi = [-99, -99, -99]; m.v.forEach((v, k) => { assert.ok(Number.isFinite(v)); const q = k % 14; if (q < 3) { lo[q] = Math.min(lo[q], v); hi[q] = Math.max(hi[q], v); } });
    assert.ok(m.i.length / 3 < 24000, 'triangles : ' + m.i.length / 3); assert.ok(hi[1] > 25 && hi[1] < 36, 'moins haut que la ’hanoukia'); assert.ok(H.v > 0, 'le 19 vient avant le 25');
    // Aucune fiole dans le bâtiment, et l'on ne passe pas à travers la façade.
    Q.QUESTS.Kislev.items.forEach(t => assert.ok(t.v < H.v + lo[0] - 1 || t.v > H.v + hi[0] + 1 || t.u < H.u - hi[2] - 1 || t.u > H.u - lo[2] + 1, 'fiole ' + t.id));
    const from = C.toWorld(rank('Kislev'), H.u - 5, H.v + 10), to = C.toWorld(rank('Kislev'), H.u + 8, H.v + 10), w = C.walker(from[0], from[1]); for (let n = 0; n < 120; n++) { const d = Math.hypot(to[0] - w.x, to[1] - w.z) || 1; solid.step(w, [(to[0] - w.x) / d, (to[1] - w.z) / d], 1 / 30); }
    assert.ok(C.toLocal(rank('Kislev'), w.x, w.z)[0] < H.u, 'la façade arrête');
});
test('Tamouz : le panneau du 3, au tout début du mois, avec sa photo entière', () => {
    const i = rank('Tamuz'), H = C.HILOULA, p = Q.QUESTS.Tamuz.places.find(q => q[0] === 'hiloula'), at = C.toWorld(i, H.u, H.v), PHOTO = S.KIT.MAT.photo;
    assert.strictEqual(C.monthAt(at[0], at[1]), i); Q.QUESTS.Tamuz.items.forEach(t => assert.ok(t.v < H.v, 'avant la stèle ' + t.id)); assert.ok(p && p[2] > 0);
    const m = S.near('Tamuz'), out = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === PHOTO) out.push([m.v[k + 1], m.v[k + 5], m.v[k + 3]]);
    assert.strictEqual(out.length, 4); assert.ok(Math.min(...out.map(o => o[0])) > 2 && Math.abs(Math.max(...out.map(o => o[0])) - Math.min(...out.map(o => o[0])) - H.h) < 0.01); assert.ok(out.every(o => o[1] > 0.8 && o[2] > 0.3), 'tourné vers le chemin et vers la porte de Sivan');
    [H, C.SPECIES].forEach(p => assert.ok(Math.abs(p.w / p.h - (p.uv[2] - p.uv[0]) * 1280 / ((p.uv[3] - p.uv[1]) * C.PHOTO.h)) < 0.01, 'sans déformer la photo')); assert.ok(S.shaders.sceneFs.includes('vMat==' + PHOTO));
    assert.ok(fs.statSync(path.join(__dirname, '..', 'assets/portraits/rabbi_loubavitch.jpg')).size > 20000); assert.ok(read('js/app/year-wheel.js').includes('assets/portraits/rabbi_loubavitch.jpg'));
});
test('l’accueil : les mois passent au premier plan dans l’ordre de l’année', () => {
    const got = read('js/app/year-wheel.js').match(/const a = (-?clock \* [\d.]+ [-+] [\d.]+), k = tall/); assert.ok(got);
    const front = clock => { const a = new Function('clock', 'return ' + got[1])(clock); return C.monthAt(Math.sin(a) * 640, Math.cos(a) * 640); };
    let last = front(0); const seen = [last]; for (let t = 0; t < 140; t += 0.5) { const m = front(t); if (m !== last) { assert.strictEqual(m, (last + 1) % 12); seen.push(last = m); } } assert.ok(seen.length >= 12, 'un tour entier');
});
test('Tichri : le panneau des quatre espèces, à côté de la soucca, et la musique tout autour', () => {
    const i = rank('Tishri'), P = C.SPECIES, H = C.SOUCCA, m = S.near('Tishri'), out = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.photo) out.push([m.v[k], -m.v[k + 2], m.v[k + 5]]);
    assert.strictEqual(out.length, 4); out.forEach(p => { assert.ok(p[0] < H.v - H.wide - 3, 'hors de la soucca'); assert.ok(p[2] > 0.8, 'tourné vers le chemin'); }); const at = C.toWorld(i, P.u, P.v); assert.strictEqual(C.monthAt(at[0], at[1]), i);
    assert.ok(fs.statSync(path.join(__dirname, '..', 'assets/images/quatre_especes.jpg')).size > 20000); assert.ok(read('js/app/year-wheel.js').includes('assets/images/quatre_especes.jpg'));
    // On l'entend avant d'entrer, de plus en plus fort, et pas dans tout le mois.
    const near = d => C.nearSoucca([H.u - H.deep - d, H.v]); assert.strictEqual(near(-5), 1); assert.strictEqual(near(4), 1); assert.ok(near(8) > near(14) && near(14) > 0.2); assert.strictEqual(near(23), 0);
});
test('Tichri : dans la soucca, on entre et l’on fait le tour de la table', () => {
    const i = rank('Tishri'), H = C.SOUCCA, to = (x, z) => C.toWorld(i, H.u - z, H.v + x), from = to(0, 16), w = C.walker(from[0], from[1]);
    [[0, 6], [8, 5], [8, -3], [6.4, -4.6]].forEach(p => assert.ok(walk(solid, w, [to(p[0], p[1])]), 'bloqué avant ' + p)); assert.ok(w.y < 0.4);
});
test('les pieds ne s’enfoncent pas : on marche sur le sol dessiné, dans chaque mois', () => {
    C.MONTHS.forEach((q, i) => {
        const m = S.month(i), G = S.KIT.MAT.ground, at = k => [0, 1, 2].map(c => m.v[k * 14 + c]); let n = 0;
        for (let f = 0; f < m.hard; f += 3) {   // le sol du mois ; les champs de ’Hechvan, posés dessus, ont leur propre test
            const t = [m.i[f], m.i[f + 1], m.i[f + 2]]; if (t.some(k => m.v[k * 14 + 9] !== G)) continue; const p = t.map(at);
            [[1 / 3, 1 / 3, 1 / 3], [0.45, 0.45, 0.1], [0.1, 0.45, 0.45], [0.45, 0.1, 0.45]].forEach(w => { const c = [0, 1, 2].map(k => p[0][k] * w[0] + p[1][k] * w[1] + p[2][k] * w[2]); if (i === 2 && C.sinaiRise(-c[2], c[0])) return; const gap = c[1] - C.monthGround(i, -c[2], c[0]); if (i !== 2) assert.ok(Math.abs(gap) < 0.02, q.id + ' : ' + gap); else assert.ok(gap < 0.02, q.id + ' : ' + gap); n++; });
        }
        assert.ok(n > 4000, q.id + ' : ' + n);
    });
});
test('le joint entre deux mois : les pieds se posent dessus, sans s’y enfoncer, et on le traverse sans s’arrêter', () => {
    C.MONTHS.forEach((q, i) => {
        const m = S.month(i), K = S.KIT.MAT, yaw = C.axisOf(i), at = k => [0, 1, 2].map(c => m.v[k * 14 + c]); let n = 0;
        for (let f = 0; f < m.hard; f += 3) {
            const t = [m.i[f], m.i[f + 1], m.i[f + 2]]; if (t.some(k => m.v[k * 14 + 9] !== K.gold)) continue; const p = t.map(at), c = [0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k]) / 3), r = Math.hypot(c[0], c[2]); if (r > C.R.edge - 1 || r < C.R.plaza + 1 || c[1] < 0.02) continue;
            const w = C.toWorld(i, -c[2], c[0]); assert.ok(Math.abs(solid.heightAt(w[0], w[1]) - c[1]) < 0.02, q.id + ' : ' + solid.heightAt(w[0], w[1]) + ' / ' + c[1]); assert.ok(m.v[t[0] * 14 + 4] > 0, 'tourné vers le haut'); n++;
        }
        assert.ok(n > 100, q.id + ' : ' + n);
        const a = yaw + C.SECTOR / 2, r = 190, on = (x, d) => [Math.sin(a) * x + Math.cos(a) * d, -Math.cos(a) * x + Math.sin(a) * d], s = on(r, -5), w = C.walker(s[0], s[1]); assert.ok(walk(solid, w, [on(r, 5)]), q.id);
    });
});
test('Iyar : dans l’ordre des jours, le drapeau du 5 près de Nissan, puis Pessah Chéni au milieu du mois', () => {
    const i = rank('Iyar'), half = C.FLAG.u * Math.tan(C.SECTOR / 2), at = id => Q.QUESTS.Iyar.places.find(p => p[0] === id);
    assert.ok(C.FLAG.v > half / 2 && C.FLAG.v < half - 20, 'au début du mois'); assert.ok(C.SECOND.v < C.FLAG.v - 25 && Math.abs(C.SECOND.v) < half / 8, 'au milieu');
    assert.deepStrictEqual([at('atsmaout')[2], at('second')[2]], [C.FLAG.v, C.SECOND.v]);
    // Le mât est bien dessiné là où le jeu l'attend.
    const m = S.month(i), x = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.flag) x.push(m.v[k]); assert.ok(Math.abs(Math.min(...x) - C.FLAG.v - 0.85) < 0.1);
});
test('Kislev : la toupie tourne sur sa pointe, et l’on ne passe pas au travers', () => {
    const m = S.sevivon(), hull = S.spun(), far = q => { let r = 0; for (let k = 0; k < q.v.length; k += 14) r = Math.max(r, Math.hypot(q.v[k], q.v[k + 2])); return r; }, low = q => Math.min(...Array.from({ length: q.v.length / 14 }, (_, k) => q.v[k * 14 + 1]));
    assert.ok(Math.abs(far(m) - far(hull)) < 0.25, far(m) + ' / ' + far(hull)); assert.ok(Math.abs(low(m) - 1.23) < 0.01, 'le bout au fond de la coupelle');
    // La pointe prolonge le cube : aucun de ses coins ne dépasse des faces.
    for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 1] < 5.04) assert.ok(Math.max(Math.abs(m.v[k]), Math.abs(m.v[k + 2])) < 2.6, 'un coin dépasse');
    const cup = points(S.near('Kislev'), S.KIT.MAT.gold, C.SEVIVON.v, -C.SEVIVON.u, 1.2), y = cup.map(p => p[1]); assert.ok(Math.max(...y) - Math.min(...y) > 0.25, 'la coupelle retient le bout');
    let n = 0; for (let k = 9; k < m.v.length; k += 14) if (m.v[k] === S.KIT.MAT.sign) n++; assert.strictEqual(n, 16, 'quatre lettres');
    assert.match(read('js/app/year-wheel.js'), /forms\.sevivon\.mesh[^\n]*clock \* 2\.6/);
});
test('Kislev : le panier de beignets, plus haut que l’enfant, et rien autour ne le touche', () => {
    const m = S.near('Kislev'), D = C.DONUTS, MAT = S.KIT.MAT, dough = points(m, MAT.fruit, D.v, -D.u, 7), y0 = C.monthGround(rank('Kislev'), D.u, D.v); assert.ok(dough.length > 1500);
    assert.ok(Math.max(...dough.map(p => p[1])) - y0 > 8); assert.ok(dough.every(p => Math.hypot(p[0] - D.v, p[2] + D.u) < 5.6), 'rien ne dépasse du panier');
    Q.QUESTS.Kislev.items.forEach(t => assert.ok(Math.hypot(t.u - D.u, t.v - D.v) > 12, 'fiole ' + t.id)); assert.ok(m.i.length / 3 < 90000, 'triangles : ' + m.i.length / 3);
});
test('une croix réduit chaque panneau à son titre, et il le reste quand on repasse devant', () => {
    const css = read('css/mishkan-game.css'), js = ['year-wheel', 'egypt-game'].map(n => read('js/app/' + n + '.js'));
    js.forEach(s => assert.match(s, /classList\.contains\('is-card'\)\) cross\(\);/)); assert.match(js[0], /ui\.note\.append\(x\); fold\(folded\.has\(noteKey\)\);/);
    assert.match(js[1], /fold\(!act && folded\.has\(noteKey\)\);/, 'en Égypte, une scène sans marche s’ouvre en entier');
    assert.match(css, /\.is-title > :not\(b\):not\(\.yw-fold\) \{ display: none; \}/);
    const T = JSON.parse(read('ui/fr.json')); [T.yearwheel, T.egyptgame].forEach(q => assert.ok(q.note_less && q.note_more));
});
test('’Hechvan : des champs labourés d’un seul tenant, partout au-dessus du sol, et chaque graine au fond d’un sillon', () => {
    const F = C.FIELD, i = rank('Heshvan'); let in2 = 0;
    for (let u = F.u0 + 3; u < F.u1 - 3; u += 0.7) F.plots.forEach(p => { for (let v = p[0] + 3; v < p[1] - 3; v += 1.9) { in2++; const h = C.tilth(u, v); assert.ok(h > 0.08 && h < 0.6, u + ',' + v + ' : ' + h); } }); assert.ok(in2 > 4000);
    [[F.u0 - 2, -30], [F.u1 + 2, 30], [360, -2], [360, 75]].forEach(p => assert.ok(C.tilth(p[0], p[1]) < 0, 'hors des champs : ' + p));
    Q.QUESTS.Heshvan.items.forEach(t => { const h = C.tilth(t.u, t.v); assert.ok(h > 0.08 && h < 0.2, 'graine ' + t.id + ' : ' + h); });
    // La terre dessinée ne laisse jamais passer le sol du mois : au milieu de chaque triangle, elle est au-dessus.
    const m = S.month(i); let low = 9; for (let k = m.hard; k < m.i.length; k += 3) { const p = [0, 1, 2].map(n => m.i[k + n] * 14); if (p.some(q => m.v[q + 9] !== S.KIT.MAT.ground)) continue; const c = [0, 1, 2].map(a => (m.v[p[0] + a] + m.v[p[1] + a] + m.v[p[2] + a]) / 3); if (F.plots.some(q => c[0] > q[0] + 3 && c[0] < q[1] - 3) && -c[2] > F.u0 + 3 && -c[2] < F.u1 - 3) low = Math.min(low, c[1] - C.monthGround(i, -c[2], c[0])); } assert.ok(low > 0.03 && low < 1, 'le plus bas : ' + low);
    // Et les pieds se posent sur la terre retournée, sans s'y enfoncer ni flotter.
    for (let u = 340; u < 392; u += 0.37) [-50, -20, 20, 50].forEach(v => { const w = C.toWorld(i, u, v), y = solid.floorAt(w[0], w[1], 1.5) - C.monthGround(i, u, v) - C.tilth(u, v); assert.ok(y > -0.06 && y < 0.35, 'pieds à ' + u + ',' + v + ' : ' + y); });
});
test('la carte : les mois à partir de Nissan ou de Tichri, au choix, et le choix est gardé', () => {
    const js = read('js/app/year-wheel.js'), css = read('css/mishkan-game.css'); assert.match(js, /savePrefs\(PREFS_KEY, \{ hero, order,/); assert.match(js, /order = p\.order === 'Tishri' \? 'Tishri' : 'Nisan'/); assert.match(css, /\.yw-order \{/);
    const year = C.MONTHS.map((m, i) => i).concat('adar2'), from = year.indexOf(rank('Tishri')); assert.deepStrictEqual(year.slice(from).concat(year.slice(0, from)), [6, 7, 8, 9, 10, 11, 'adar2', 0, 1, 2, 3, 4, 5]);
});
test('Nissan : la banderole « Pessah cacher vésaméa’h » se lit dans le bon sens, depuis la cour', () => {
    const B = C.BANNER, m = S.NISAN.houses(), out = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.photo) out.push([m.v[k], m.v[k + 1], m.v[k + 12], m.v[k + 13]]);
    assert.ok(out.length > 200, 'dessinée : ' + out.length); assert.ok(out.every(p => p[2] > B.uv[0] && p[2] < B.uv[2] && p[3] > B.uv[1] && p[3] < B.uv[3]), 'rien que sa place dans l’image');
    // Le lecteur regarde vers le centre : sa droite est du côté des x négatifs, et le haut de l'image est en haut.
    const by = a => out.slice().sort((p, q) => p[a] - q[a]), x = by(0), y = by(1); assert.ok(x[0][2] > x[x.length - 1][2] + 0.5); assert.ok(y[0][3] > y[y.length - 1][3]);
    assert.ok(Math.abs(B.w / B.h - (B.uv[2] - B.uv[0]) * 1280 / ((B.uv[3] - B.uv[1]) * C.PHOTO.h)) < 0.1, 'lettres non déformées'); assert.ok(B.uv[1] > C.SPECIES.uv[3]); assert.ok(read('js/app/year-wheel.js').includes("'פסח כשר ושמח'"));
});
test('les paniers de raisin : pas un grain ne dépasse', () => {
    const MAT = S.KIT.MAT, m = S.ITEMS.grape(); const far = mat => Math.max(...points(m, mat, 0, 0, 9).map(p => Math.hypot(p[0], p[2]))); assert.ok(far(MAT.fruit) < far(MAT.wicker) - 0.05, far(MAT.fruit) + ' / ' + far(MAT.wicker));
});
test('Tichri : dix cases de la couronne à la balance, dans l’ordre, sans rien au milieu', () => {
    const i = rank('Tishri'), D = C.DAYS, P = Q.QUESTS.Tishri.places, crown = P.find(p => p[0] === 'crown'), scales = P.find(p => p[0] === 'kippour'), fr = JSON.parse(read('ui/fr.json')).yearwheel, en = read('ui/en.js');
    assert.strictEqual(D.length, 10); D.forEach((d, k) => { assert.strictEqual(C.dayAt([d.u, d.v]), k + 1); if (k) { const l = Math.hypot(d.u - D[k - 1].u, d.v - D[k - 1].v); assert.ok(l > 10.5 && l < 13, 'écart ' + l); assert.strictEqual(C.dayAt([(d.u + D[k - 1].u) / 2, (d.v + D[k - 1].v) / 2]), 0); } });
    assert.ok(Math.hypot(D[0].u - crown[1], D[0].v - crown[2]) < 21 && Math.hypot(D[9].u - scales[1], D[9].v - scales[2]) < 15);
    D.forEach((d, k) => { assert.ok(S.NAMES.includes(C.DAY_NAMES[k])); ['ten_' + (k + 1), 'ten_text_' + (k + 1)].forEach(t => { assert.ok(fr[t] && fr[t].length < 125, t); assert.ok(en.includes('"' + t + '":'), t); }); }); assert.ok(fr.ten_all && fr.at_crown && fr.text_crown && fr.to_crown);
    // On les suit toutes, tout droit ; les pieds sont sur la dalle.
    const at = C.toWorld(i, D[0].u, D[0].v), w = C.walker(at[0], at[1], 0, 0.3), got = []; D.forEach(d => { assert.ok(walk(solid, w, [C.toWorld(i, d.u, d.v)]), 'bloqué avant ' + d.u); got.push(C.dayAt(C.toLocal(i, w.x, w.z))); assert.ok(Math.abs(w.y - C.DAY.high) < 0.12, 'hauteur ' + w.y); });
    assert.deepStrictEqual(got, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    // Du premier au dernier pas, la largeur d'une case reste libre.
    for (let t = 0; t <= 1; t += 0.01) { const d = C.dayLine(t); [-3, 0, 3].forEach(o => { const q = C.toWorld(i, d.u - o * Math.sin(d.yaw), d.v + o * Math.cos(d.yaw)); assert.strictEqual(solid.touching(q[0], q[1], 0.3), 0, 'un objet à ' + d.u); }); }
});

// --- Éloul : le livre des Seli'hot ---
const letters = t => t.replace(/<[^>]*>/g, '').replace(/[\u0591-\u05c7]/g, ''), PRINT = S.KIT.MAT.print;
test('le livre des Seli’hot : le texte du Siddour, mot pour mot, sans le Nom', () => {
    const P = S.PRAYER, book = JSON.stringify(JSON.parse(read('data/siddur/selihot-generales.json'))).replace(/<[^>]*>/g, ''), plain = t => t.replace(/[.:·]/g, ' ').replace(/\s+/g, ' ').trim();
    const from = book.indexOf(P.verses[0][0]), text = plain(P.verses.map(v => v.concat(P.refrain).join(' ')).join(' ')); assert.ok(from > 0);
    assert.strictEqual(plain(book.slice(from, from + 1200)).slice(0, text.length), text); assert.ok(!/יהוה|אלהים|אלוה|אדני/.test(letters(text)));
    // La page de droite d'abord ; aucune ligne oubliée, et chacune dans le cadre.
    const all = ['right', 'left'].map(side => S.PRAYER.lines(side)); assert.strictEqual(letters(all[0][0].text), 'סליחות'); assert.strictEqual(plain(all[0].slice(1).concat(all[1]).map(l => l.text).join(' ')), text);
    all.forEach(list => list.forEach((l, k) => { assert.ok(l.y >= 60 && l.y + l.high <= 1150, l.text); if (k) assert.ok(l.y >= list[k - 1].y + list[k - 1].high - 1e-6, l.text); }));
    assert.ok(Math.abs(S.ATLAS.book * S.ATLAS.high + S.ATLAS.prayer - S.ATLAS.high) < 1e-6 && S.ATLAS.names < S.ATLAS.book);
});
test('le livre des Seli’hot : relié, plein, et les pages ne dépassent pas de la couverture', () => {
    const m = S.book(new globalThis.Gl3d.Mesh()), D = C.DESK, k = D.size; let ink = 0, high = -9, cover = 0, page = 0;
    assert.ok(!m.v.some(q => !Number.isFinite(q)));
    // Chaque point, ramené dans le repère du livre à plat.
    for (let n = 0; n < m.v.length; n += 14) {
        if (m.v[n + 9] !== PRINT) continue;
        const x = m.v[n] / k, y = m.v[n + 1] / k - D.y, z = m.v[n + 2] / k, up = y * Math.cos(D.tilt) + z * Math.sin(D.tilt), down = z * Math.cos(D.tilt) - y * Math.sin(D.tilt);
        page = Math.max(page, Math.abs(x)); cover = Math.max(cover, Math.abs(down)); high = Math.max(high, up); assert.ok(up > 0.25, 'une feuille traverse la reliure'); if (m.v[n + 12] >= 0) ink++;
    }
    assert.ok(ink > 500 && page < 9.8 && cover < 6.6 && high < 3.2, [ink, page, cover, high].join(' / '));
    // Dans le mois, les pages sont tournées vers la place centrale, d'où l'on arrive.
    const e = S.month(rank('Elul')); let from = 0, all = 0; for (let n = 0; n < e.v.length; n += 14) if (e.v[n + 9] === PRINT && e.v[n + 12] >= 0) { all++; if (e.v[n + 5] > 0.2) from++; } assert.ok(all > 500 && from > all * 0.95, from + ' / ' + all);
    // La page de droite, pour le lecteur, est bien la première : le lecteur est en +z, sa droite est en +x.
    for (let n = 0; n < m.v.length; n += 14) if (m.v[n + 9] === PRINT && m.v[n + 12] >= 0) { const u = m.v[n + 12] % 2; assert.ok(m.v[n] > 0 ? u >= 0.5 : u <= 0.5); }
});
test('le livre des Seli’hot : on en fait le tour, sans entrer dedans ni monter dessus', () => {
    const i = rank('Elul'), D = C.DESK; let near = 99;
    for (let a = 0; a < 48; a++) for (let b = -2; b <= 2; b++) {
        const p = C.toWorld(i, D.u + Math.cos(a / 48 * Math.PI * 2) * 24, Math.sin(a / 48 * Math.PI * 2) * 24), w = C.walker(p[0], p[1], 0, 0);
        for (let n = 0; n < 240; n++) { const t = C.toWorld(i, D.u, b * 6), q = [t[0] - w.x, t[1] - w.z], l = Math.hypot(q[0], q[1]) || 1; solid.step(w, [q[0] / l, q[1] / l], 1 / 30, n % (29 + a % 5) === 0); const at = C.toLocal(i, w.x, w.z); if (w.landed) assert.ok(w.y < 2, 'monté à ' + w.y + ' en ' + at); near = Math.min(near, Math.abs(at[1]) < 8 ? Math.abs(at[0] - D.u) : 99); }
    }
    assert.ok(near > 5 && near < 6.5, 'on s’en approche à ' + near);
    // Le tour complet, à pied.
    const ring = []; for (let a = 0; a <= 16; a++) ring.push(C.toWorld(i, D.u + 13 * Math.cos(a / 16 * Math.PI * 2), 17 * Math.sin(a / 16 * Math.PI * 2))); assert.ok(walk(solid, C.walker(ring[0][0], ring[0][1], 0, 0), ring.slice(1)));
});

test('du 770 au Tanya, puis retour : un seul appui ramène au jeu ; venu d’ailleurs, on remonte par le sommaire', () => {
    const src = read('js/app/sefarim.js'), cut = src.slice(src.indexOf('function sefFromWheel'), src.indexOf('function sefRender')), run = (from, view, readIt) => new Function('toolReturns', 'sefState', 'toolBack', 'sefGo', cut + '; sefBack();')({ sefarim: from }, { view, read: readIt }, () => seen.push('sortie'), v => seen.push(v)), seen = [];
    run('screen-yearwheel', 'read', { direct: true }); run('screen-yearwheel', 'book', null); run('screen-yearwheel', 'read', {}); run('screen-main', 'read', { direct: false }); run('screen-main', 'book', null);
    assert.deepStrictEqual(seen, ['sortie', 'sortie', 'book', 'book', 'shelf']);
});

test('le train des parachiot : 54 noms, chacun dans son mois de lecture, et des arrêts qui ne se gênent pas', () => {
    const P = JSON.parse(read('data/torah/parashot.json')).parashot, cal = JSON.parse(read('data/torah/calendar.json')).sabbaths, seen = P.map(() => ({}));
    assert.deepStrictEqual(C.PARACHOT.map(p => [p.he, p.book + 1]), P.map(p => [p.he, p.book]));
    Object.keys(cal).forEach(day => { const d = day.split('-').map(Number), h = H.gregorianToHebrew(d[0], d[1], d[2]), id = h.month === 'AdarII' ? 'Adar' : h.month; cal[day].forEach(n => { if (seen[n]) seen[n][id] = (seen[n][id] || 0) + 1; }); });
    C.PARACHOT.forEach((p, n) => { const s = seen[n]; if (n === 53) return assert.strictEqual(p.month, 6); assert.strictEqual(s[C.MONTHS[p.month].id], Math.max(...Object.values(s)), p.he); });
    for (let i = 0; i < 12; i++) { const s = C.stopsOf(i); s.forEach((q, k) => { assert.ok(Math.abs(q.v * 440) - q.w / 2 > S.SIGN.w / 2 + 3, 'la plaque du mois reste libre'); assert.ok(q.w > 14); if (k) assert.ok((s[k - 1].v - q.v) * 440 > q.w + 2); }); }
    // Tout autour de la roue, les parachiot se suivent dans l’ordre de la Torah, et Béréchit vient après Vézot Haberakha.
    assert.strictEqual(C.STOPS.length, 54); C.STOPS.forEach((s, k) => { const next = C.STOPS[(k + 1) % 54]; assert.strictEqual(next.n, (s.n + 1) % 54); assert.ok((s.a - next.a + C.TAU) % C.TAU < 0.4); });
    // En Nissan et en Sivan, les panneaux sont à côté de la mer et du mont Sinaï, pas derrière.
    C.stopsOf(0).concat(C.stopsOf(2)).forEach(q => assert.ok(Math.abs(q.v * 440) - q.w / 2 > C.SEA.wide));
    // Le passage d’Adar II reste libre, et chaque mois a son premier arrêt.
    C.STOPS.forEach(s => assert.ok(Math.abs(Math.sin(s.a) * 441) > 24 || Math.cos(s.a) < 0)); for (let i = 0; i < 12; i++) assert.strictEqual(C.STOPS[C.firstStop(i)].n, C.stopsOf(i)[0].n);
    assert.deepStrictEqual(C.stopsOf(6).map(q => q.n), [52, 53, 0]); assert.deepStrictEqual(C.stopsOf(7).map(q => q.n), [1, 2, 3, 4]);
});
test('le train roule dans le sens de l’année, s’arrête à chaque arrêt et fait le tour', () => {
    const t = C.train(0), seen = []; let time = 0, last = t.a, turn = 0, resting = true;
    while (turn < C.TAU && time < 1500) { C.ride(t, 1 / 30); time += 1 / 30; const d = (last - t.a + C.TAU) % C.TAU; assert.ok(d * C.TRAIN.r <= C.TRAIN.fast / 30 + 0.1); turn += d; last = t.a; if (t.rest > 0 && !resting) seen.push(C.STOPS.findIndex(s => s.a === t.a)); resting = t.rest > 0; }
    assert.deepStrictEqual(seen, C.STOPS.map((s, k) => (k + 1) % 54)); assert.ok(time > 400 && time < 720, time + ' s');
});
test('l’année va de droite à gauche, comme l’hébreu : les mois, les portes, et les jours dans chaque mois', () => {
    // Du centre, en regardant un mois, le suivant est à gauche.
    for (let i = 0; i < 12; i++) { const at = v => { const p = C.toWorld(i, 300, v); return C.monthAt(p[0], p[1]); }; assert.strictEqual(at(-100), (i + 1) % 12); assert.strictEqual(at(100), (i + 11) % 12); }
    // On arrive par la droite de chaque mois, tourné vers la suite.
    for (let i = 0; i < 12; i++) { const e = C.entry(i), p = C.toLocal(i, e.x, e.z), q = C.toLocal(i, e.x + Math.sin(e.yaw), e.z - Math.cos(e.yaw)); assert.ok(p[1] > 50 && q[1] < p[1] - 0.9); }
    // Une porte annonce le mois où l’on entre : la face tournée vers la droite porte le nom du mois i, l’autre celui du mois d’avant.
    for (let i = 0; i < 12; i++) { const m = S.gate(i), face = s => { const u = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.sign && m.v[k + 3] * s > 0.9) u.push(m.v[k + 12], m.v[k + 13]); return u; }, spot = n => { const o = []; [[0, 0], [1, 1]].forEach(q => o.push(...S.KIT.spot(C.MONTHS[n].he, q[0], q[1]).slice(0, 2))); return o; }, same = (u, w) => assert.ok(u.length === 8 && w.every((x, k) => u.some((y, j) => j % 2 === k % 2 && Math.abs(x - y) < 1e-6)), 'porte ' + i); same(face(1), spot(i)); same(face(-1), spot((i + 11) % 12)); }
    // Les jours datés d’un même mois : du premier, à droite, au dernier, à gauche.
    const v = (id, n) => { const q = Q.QUESTS[id], p = q.places.find(t => t[0] === n), o = q.items.find(t => t.id === n); return p ? p[2] : o ? o.v : q.end[1]; };
    [['Iyar', 'atsmaout', 'second', 'end'], ['Tamuz', 'hiloula', 'breach'], ['Av', 'temple', 'toubeav'], ['Tishri', 'kippour', 'end'], ['Heshvan', 'rahel', 'ark'], ['Kislev', 'habad', 'end'], ['Tevet', 'last', '10'], ['Tevet', '8', '9', '10'], ['Adar', 'seven', 'end']].forEach(([id, ...days]) => days.forEach((d, k) => { if (k) assert.ok(v(id, d) < v(id, days[k - 1]), id + ' : ' + d); }));
    ['Tamuz', 'Av'].forEach(id => Q.QUESTS[id].items.forEach((t, k, all) => { if (k) assert.ok(t.v < all[k - 1].v, id + ' ' + t.id); }));
});
test('entre Adar et Nissan, le bord s’ouvre du bon côté sur le passage d’Adar II', () => {
    const span = i => { const m = S.rimPart(i), a = []; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === S.KIT.MAT.ashlar) a.push(Math.atan2(m.v[k], -m.v[k + 2])); return [Math.min(...a), Math.max(...a)]; }, half = C.SECTOR / 2;
    assert.ok(span(0)[1] < half - 0.02 && span(0)[0] < -half + 0.001); assert.ok(span(11)[0] > -half + 0.02 && span(11)[1] > half - 0.001);
});
test('sur le balcon d’Adar II, on n’entre pas dans les murs : ni en courant, ni en sautant', () => {
    const e = C.entry('adar2'), B = C.BALCONY, inside = w => { const r = Math.hypot(w.x, w.z); return r > C.R.wall && r < C.R.out + 0.3 && Math.abs(w.x) > 9.9; }, off = w => Math.hypot(w.x, w.z) > C.R.out && Math.hypot(w.x, w.z + B.u) > B.r;
    // De partout sur le balcon et dans le passage, dans toutes les directions.
    let far = 0; [[0, -B.u], [22, -B.u - 2], [-22, -B.u - 2], [12, -B.u - 20], [0, -442], [e.x, e.z]].forEach((p, n) => { for (let k = 0; k < 36; k++) for (const jump of [false, true]) {
        const w = C.walker(p[0], p[1], 0), a = k / 36 * C.TAU; for (let t = 0; t < 150; t++) { solid.step(w, [Math.sin(a), -Math.cos(a)], 1 / 30, jump && t % 24 === 5); assert.ok(!inside(w) && !off(w), 'depuis ' + n + ', cap ' + k + ' : ' + [w.x, w.y, w.z].map(v => v.toFixed(1)).join()); }
        far = Math.max(far, Math.hypot(w.x, w.z + B.u));
    } }); assert.ok(far > 28, 'on va jusqu’au garde-corps');
    // Et l’on passe toujours d’Adar au balcon, puis retour.
    const w = C.walker(0, -410, 0); assert.ok(walk(solid, w, [[0, -430], [0, -450], [0, -B.u - 5], [0, -450], [0, -430], [0, -410]]));
});
test('on monte dans le train à chaque arrêt, et l’on en descend partout, à pied sec', () => {
    assert.deepStrictEqual(C.PARACHA_NAMES, JSON.parse(read('data/torah/parashot.json')).parashot.map(p => p.fr).concat(C.PARACHA_NAMES.length > 53 && JSON.parse(read('data/torah/parashot.json')).parashot.length === 53 ? ['Vézot Ha-Bérakha'] : []));
    const feet = C.MONTHS.map((m, i) => onFoot(i)), reach = w => { const i = C.monthAt(w.x, w.z), p = C.toLocal(i, w.x, w.z); return feet[i](p[0], p[1], 1.8); };
    // Au pied de chaque panneau, on peut se tenir devant l’arrêt, en venant à pied de l’entrée du mois.
    C.STOPS.forEach((s, k) => { let ok = false; for (let r = 390; r < 424 && !ok; r += 3) for (let d = -12; d <= 12 && !ok; d += 3) { const a = s.a + d / 436, w = C.walker(Math.sin(a) * r, -Math.cos(a) * r); ok = C.stopNear(w) === k && !solid.touching(w.x, w.z, 0) && reach(w); } assert.ok(ok, 'arrêt ' + C.PARACHOT[s.n].he); assert.strictEqual(C.nearestStop(s.a), k); });
    // Où que soit le train, on descend dans le mois devant lequel il passe, tout près, et l’on rejoint l’entrée.
    for (let k = 0; k < 360; k++) { const a = (k + 0.5) / 360 * C.TAU, w = C.landing(solid, a), at = 'angle ' + k; assert.strictEqual(C.monthAt(w.x, w.z), C.monthAt(Math.sin(a) * 400, -Math.cos(a) * 400), at); assert.ok(!solid.inside(w) && w.y < 3, at); assert.ok(Math.hypot(w.x - Math.sin(a) * 420, w.z + Math.cos(a) * 420) < 75, at + ' : ' + Math.hypot(w.x - Math.sin(a) * 420, w.z + Math.cos(a) * 420)); assert.ok(reach(w), at + ' : on ne rejoint pas l’entrée'); }
});
test('dans le train, les enfants sont assis : les jambes devant, les pieds sur le plancher, la tête au-dessus du bord', () => {
    ['boy', 'girl', 'kid'].forEach(id => {
        const s = id === 'kid' ? 0.8 : C.SEAT.s, m = S.TRAIN.sit(S.PEOPLE[id](), id === 'girl'), y0 = C.seatY(s) - C.TRAIN.y; let low = 9, high = -9, ahead = 9;
        for (let k = 0; k < m.v.length; k += 14) { low = Math.min(low, y0 + m.v[k + 1] * s); high = Math.max(high, y0 + m.v[k + 1] * s); ahead = Math.min(ahead, m.v[k + 2] * s); }
        assert.ok(low > C.SEAT.floor - 0.05 && low < C.SEAT.floor + 0.35, id + ' pieds ' + low); assert.ok(high > 4.7, id + ' tête ' + high); assert.ok(ahead < -0.6 && ahead > -1.2, id + ' genoux ' + ahead);
    });
});
test('la ligne expresse ne s’arrête qu’au début de chaque livre, et l’on revient aux arrêts ordinaires sans à-coup', () => {
    const at = t => C.STOPS.find(s => s.a === t.a), t = C.train(C.STOPS.findIndex(s => s.n === 0)), seen = [], times = []; C.express(t, true); let time = 0, since = 0, resting = false, v = 0;
    while (seen.length < 5 && time < 400) { C.ride(t, 1 / 30); time += 1 / 30; since += 1 / 30; assert.ok(Math.abs(t.v - v) < 0.7 || t.v === 0 && v < 1.5, 'à-coup : ' + v + ' puis ' + t.v); v = t.v; if (t.rest > 0 && !resting && t.v === 0 && time > 2) { seen.push(at(t).n); assert.deepStrictEqual(C.announce(t), { stop: true, n: at(t).n }); times.push(since); since = 0; } resting = t.rest > 0; }
    assert.deepStrictEqual(seen, [12, 23, 33, 43, 0]); assert.ok(Math.max(...times) < 40 && Math.min(...times) > 8, times.join());
    // Depuis n’importe quel arrêt, l’express mène au livre suivant.
    C.STOPS.forEach((s, k) => { const e = C.express(C.train(k), true), n = C.STOPS[e.next].n; assert.strictEqual(C.PARACHOT[n].book, (C.PARACHOT[s.n].book + 1) % 5); });
    // On quitte l’express à tout moment : pas d’arrêt brusque, et le train s’arrête à une paracha.
    for (let k = 0; k < 40; k++) { const e = C.express(C.train(0), true); for (let i = 0; i < k * 20; i++) C.ride(e, 1 / 30); C.express(e, false); let u = e.v, stopped = false; for (let i = 0; i < 1200 && !stopped; i++) { const moving = u; C.ride(e, 1 / 30); assert.ok(moving - e.v < 0.7 || e.v === 0 && moving < 1.5, 'après ' + k * 20 + ' : ' + moving + ' puis ' + e.v); u = e.v; stopped = moving > 0 && u === 0; } assert.ok(stopped || k === 0 && at(e)); }
});
test('on marche jusqu’au mur qui porte le train, sans y entrer, et l’on peut y monter tout du long', () => {
    // La face dessinée du mur est bien à `wall`.
    const m = S.rimPart(3); let face = 999; for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 1] > -2 && m.v[k + 1] < 5.5) face = Math.min(face, Math.hypot(m.v[k], m.v[k + 2])); assert.ok(Math.abs(face - C.R.wall) < 0.3, 'face ' + face);
    let close = 0, tries = 0; for (let k = 0; k < 240; k++) {
        const a = (k + 0.5) / 240 * C.TAU, w = C.landing(solid, a), b = C.angleAt(w.x, w.z), dir = [Math.sin(b), -Math.cos(b)]; if (Math.abs(Math.sin(b) * 430) < 24 && Math.cos(b) > 0) continue;
        for (let t = 0; t < 120; t++) solid.step(w, dir, 1 / 30, t % 30 === 7); const r = Math.hypot(w.x, w.z); tries++; assert.ok(r <= C.R.wall, 'dans le mur, ' + k + ' : ' + r); if (r > C.R.wall - 1.3) { close++; assert.ok(C.byTrack(w)); }
    }
    assert.ok(close > tries * 0.93, close + ' sur ' + tries);
});
test('l’amandier géant : des branches qui se touchent, des fleurs sur les rameaux, un tronc où l’on n’entre pas', () => {
    const MAT = S.KIT.MAT, m = S.giantAlmond(new globalThis.Gl3d.Mesh()), bark = points(m, MAT.bark, 0, 0, 99), bloom = points(m, MAT.bloom, 0, 0, 99), cells = new Set(bark.map(p => p.map(v => Math.round(v / 2)).join()));
    assert.ok(m.v.every(Number.isFinite)); assert.ok(m.i.length / 3 < 45000, 'assez léger pour un téléphone : ' + m.i.length / 3);
    const top = Math.max(...bloom.map(p => p[1])), low = Math.min(...bloom.map(p => p[1])); assert.ok(top > 35 && top < 50 && low > 8, low + ' à ' + top);
    // Chaque bouquet est près d’un rameau.
    for (let k = 0; k < bloom.length; k += 4) { const c = [0, 1, 2].map(q => (bloom[k][q] + bloom[k + 2][q]) / 2), r = c.map(v => Math.round(v / 2)); let ok = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) ok = ok || cells.has([r[0] + a, r[1] + b, r[2] + d].join()); assert.ok(ok, 'bouquet en l’air ' + c); }
    // Des fleurs de tous les côtés.
    assert.strictEqual(new Set(bloom.map(p => Math.floor((Math.atan2(p[2], p[0]) + Math.PI) / (Math.PI / 4) * 0.9999))).size, 8);
    const t = C.toWorld(10, 366, 0); for (let k = 0; k < 24; k++) for (const jump of [false, true]) { const a = k / 24 * C.TAU, w = C.walker(t[0] + Math.sin(a) * 12, t[1] - Math.cos(a) * 12); for (let n = 0; n < 150; n++) { const d = [t[0] - w.x, t[1] - w.z], l = Math.hypot(...d) || 1; solid.step(w, [d[0] / l, d[1] / l], 1 / 30, jump && n % 25 === 5); const b = S.giantAxis(Math.max(0, w.y)), p = C.toLocal(10, w.x, w.z); assert.ok(w.y > 10 || Math.hypot(p[1] - b[0], 366 - p[0] - b[2]) > 1.9, 'dans le tronc, cap ' + k + ', à ' + w.y); } }
});
test('le verger de Chevat : les sept espèces en rangées, et chaque fruit touche ses feuilles', () => {
    const MAT = S.KIT.MAT, kinds = S.ORCHARD.reduce((n, t) => { n[t.kind] = (n[t.kind] || 0) + 1; return n; }, {});
    ['fig', 'pomegranate', 'olive', 'palm', 'vine'].forEach(k => assert.ok(kinds[k] >= 6, k + ' : ' + kinds[k]));
    ['fig', 'pomegranate', 'olive'].forEach(k => [1, 2, 3].forEach(seed => {
        let s = seed * 99; const m = new globalThis.Gl3d.Mesh(); S.TREES[k](m, () => (s = s * 16807 % 2147483647) / 2147483647, true);
        const leaf = points(m, MAT.leaves, 0, 0, 20), fruit = points(m, MAT.fruit, 0, 0, 20); assert.ok(fruit.length > 250, k + ' : des fruits');
        fruit.forEach(p => assert.ok(leaf.some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1.75), k + ' : un fruit en l’air'));
        assert.strictEqual(new Set(fruit.map(p => Math.floor((Math.atan2(p[2], p[0]) + Math.PI) / (Math.PI / 4) * 0.9999))).size, 8, k + ' : des fruits de tous les côtés');
    }));
});
test('la forêt de Chevat : cinq espèces, un sentier dégagé jusqu’à l’amandier, et des troncs où l’on n’entre pas', () => {
    const kinds = S.FOREST.reduce((n, t) => { n[t.kind] = (n[t.kind] || 0) + 1; return n; }, {}), T = S.TRAIL; assert.deepStrictEqual(Object.keys(kinds).sort(), ['acacia', 'cedar', 'cypress', 'myrtle', 'olive']); assert.ok(S.FOREST.length > 90, 'une vraie forêt : ' + S.FOREST.length);
    // Tout reste dans le mois, loin du bord, du chemin rond et du train.
    S.FOREST.concat(S.ORCHARD).forEach(t => assert.ok(Math.abs(t.u - C.R.path) > 13 && t.u < 413 && Math.abs(t.v) < t.u * Math.tan(C.SECTOR / 2) - 6, t.kind + ' ' + [t.u, t.v]));
    // On suit le sentier d'un bout à l'autre, dans les deux sens, sans être arrêté.
    [T.path, T.path.slice().reverse()].forEach(path => { const p0 = C.toWorld(10, ...path[0]), w = C.walker(...p0); path.slice(1).forEach(q => { const t = C.toWorld(10, ...q); let n = 0; while (Math.hypot(t[0] - w.x, t[1] - w.z) > 0.9 && n++ < 60) { const d = [t[0] - w.x, t[1] - w.z], l = Math.hypot(...d); solid.step(w, [d[0] / l, d[1] / l], 1 / 30, false); } assert.ok(n < 60, 'arrêté sur le sentier en ' + q); }); });
    // Chaque écriteau est près du sentier, son arbre derrière, et son panneau s'ouvre depuis le sentier.
    T.named.forEach(q => { assert.strictEqual(Q.placeAt('Shevat', q.path)[0], q.id); assert.ok(S.NAMES.includes(q.he)); assert.ok(S.FOREST.some(t => t.kind === q.id && Math.hypot(t.u - q.sign[0], t.v - q.sign[1]) < 7)); });
    // On court et l'on saute contre chaque arbre, de quatre côtés : on ne se retrouve jamais dans le bois.
    S.FOREST.concat(S.ORCHARD.filter(t => t.kind !== 'vine')).forEach(t => { const c = C.toWorld(10, t.u, t.v); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, w = C.walker(c[0] + Math.sin(a) * 4.5, c[1] + Math.cos(a) * 4.5); if (solid.touching(w.x, w.z, C.ground(w.x, w.z))) continue; for (let n = 0; n < 60; n++) { const d = [c[0] - w.x, c[1] - w.z], l = Math.hypot(...d) || 1; solid.step(w, [d[0] / l, d[1] / l], 1 / 30, n % 25 === 5); } assert.ok(Math.hypot(w.x - c[0], w.z - c[1]) > 0.35 || w.y > 2, t.kind + ' : dans le tronc'); } });
    // De loin, les vignes sont dans le même sens que de près : en rangées, le long du chemin.
    const wide = m => { const p = points(m, MAT0, 40, -249, 5.2); return Math.max(...p.map(q => q[2])) - Math.min(...p.map(q => q[2])); }, MAT0 = S.KIT.MAT.leaf; assert.ok(wide(S.FAR['Shevat:garden']()) < 2, 'vignes de travers');
    // Assez léger : de près comme de loin.
    const of = m => m.i.length / 3; assert.ok(of(S.near('Shevat:forest')) < 52000 && of(S.near('Shevat:orchard')) < 62000, of(S.near('Shevat:forest')) + ' ' + of(S.near('Shevat:orchard'))); Object.keys(S.FAR).forEach(id => assert.ok(S.NEAR[id] && of(S.FAR[id]()) < 6000, id));
});
test('Chevat : le sentier traverse toute la zone, du chemin rond au chemin rond, et ses deux bouts s’y fondent', () => {
    const p = S.TRAIL.path, a = p[0], b = p[p.length - 1]; [a, b].forEach(q => assert.ok(Math.abs(q[0] - C.R.path) < 6, 'un bout loin du chemin rond : ' + q)); assert.ok(a[1] > 40 && b[1] < -40);
    // Aucun angle brusque.
    for (let k = 2; k < p.length; k++) { const d = Math.abs(Math.atan2(p[k][1] - p[k - 1][1], p[k][0] - p[k - 1][0]) - Math.atan2(p[k - 1][1] - p[k - 2][1], p[k - 1][0] - p[k - 2][0])); assert.ok(Math.min(d, C.TAU - d) < 0.35, 'un angle en ' + p[k]); }
    S.FOREST.concat(S.ORCHARD).forEach(t => assert.ok(S.TRAIL.off(t.u, t.v) > 3.4, t.kind + ' sur le sentier'));
});
test('Chevat : le ruisseau est à plat entre ses berges, sans arbre dedans, et le pont le passe au sec', () => {
    const B = C.BROOK, near = (u, v) => Math.hypot(u - S.BRIDGE.at[0], v - S.BRIDGE.at[1]);
    for (let u = 316; u < 416; u += 1.5) for (let v = -10; v < 92; v += 1.5) if (C.brook(u, v)[0] < 1.5) assert.ok(Math.abs(C.monthGround(B.i, u, v)) < 0.03, 'le sol penche en ' + [u, v]);
    S.FOREST.concat(S.ORCHARD).forEach(t => assert.ok(C.brook(t.u, t.v)[0] > 2.5, t.kind + ' dans l’eau')); assert.ok(C.brook(...B.pond)[0] < -5);
    // Sur le sentier, on traverse l’eau sans jamais y mettre les pieds, et l’on monte bien sur le pont.
    const path = S.TRAIL.path.filter(q => near(...q) < 12); [path, path.slice().reverse()].forEach(way => { const w = C.walker(...C.toWorld(10, ...way[0])); let top = 0; way.slice(1).forEach(q => { const t = C.toWorld(10, ...q); for (let n = 0; n < 60 && Math.hypot(t[0] - w.x, t[1] - w.z) > 0.6; n++) { const d = [t[0] - w.x, t[1] - w.z], l = Math.hypot(...d); solid.step(w, [d[0] / l, d[1] / l], 1 / 30, false); const at = C.toLocal(10, w.x, w.z); top = Math.max(top, w.y); if (C.brook(...at)[0] < 0) assert.ok(w.y > 0.5, 'les pieds dans l’eau en ' + at); } }); assert.ok(top > 1.2, 'le pont : ' + top); });
    // Les garde-corps arrêtent : depuis le milieu du pont, on ne tombe pas sur les côtés.
    [-1, 1].forEach(s => { const w = C.walker(...C.toWorld(10, ...S.BRIDGE.at)); w.y = solid.floorAt(w.x, w.z, 3); const t = C.toWorld(10, S.BRIDGE.at[0] - S.BRIDGE.dir[1] * 9 * s, S.BRIDGE.at[1] + S.BRIDGE.dir[0] * 9 * s); for (let n = 0; n < 60; n++) { const d = [t[0] - w.x, t[1] - w.z], l = Math.hypot(...d); solid.step(w, [d[0] / l, d[1] / l], 1 / 30, false); } assert.ok(w.y > 0.5, 'tombé du pont'); });
    // Et l’on peut entrer dans le ruisseau et en ressortir à pied, tout du long, dans les deux sens.
    let count = 0; for (let k = 1; k < B.bends.length - 1; k++) for (const f of [0.2, 0.5, 0.8]) for (const s of [-1, 1]) {
        const a = B.bends[k], b = B.bends[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], n = [-(b[1] - a[1]) / l * s * 5, (b[0] - a[0]) / l * s * 5], p = C.toWorld(10, c[0] - n[0], c[1] - n[1]), t = C.toWorld(10, c[0] + n[0], c[1] + n[1]), w = C.walker(...p); if (solid.touching(p[0], p[1], 0) || solid.touching(t[0], t[1], 0)) continue;   // un arbre ou le pont
        for (let q = 0; q < 80; q++) { const d = [t[0] - w.x, t[1] - w.z], L = Math.hypot(...d); if (L < 1) break; solid.step(w, [d[0] / L, d[1] / L], 1 / 30, false); } assert.ok(Math.hypot(t[0] - w.x, t[1] - w.z) < 1.2, 'coincé dans le ruisseau en ' + c); count++;
    }
    assert.ok(count > 20, count + ' traversées');
});
test('Chevat : la face des écriteaux et le pont sont dans le bon sens', () => {
    const turn = yaw => { const m = new globalThis.Gl3d.Mesh(); S.KIT.put(m, s => s.vertex([0, 0, 1], [0, 1, 0]), [0, 0, 0], { yaw }); return [-m.v[2], m.v[0]]; };   // où va la face (+z), en [u, v]
    S.TRAIL.named.forEach(q => { const f = turn(q.yaw), k = S.TRAIL.path.indexOf(q.path) - 4, d = [S.TRAIL.path[k][0] - q.sign[0], S.TRAIL.path[k][1] - q.sign[1]]; assert.ok((f[0] * d[0] + f[1] * d[1]) / Math.hypot(...d) > 0.99, q.id); });
    const f = turn(S.facing(S.BRIDGE.dir, [0, 0])); assert.ok(Math.abs(f[0] * S.BRIDGE.dir[0] + f[1] * S.BRIDGE.dir[1]) > 0.99);
});
test('Chevat : ’Honi, l’homme qui plante, le vieux caroubier et le jeune', () => {
    const h = S.HONI, who = Q.FOLK.Shevat.filter(f => f[1] === 'at'); assert.strictEqual(who.length, 2); who.forEach(f => assert.ok(Math.hypot(f[2] - h.young[0], f[3] - h.young[1]) < 5)); assert.strictEqual(S.ORCHARD.filter(t => t.kind === 'carob').length, 1);
    // Ils regardent le jeune plant.
    who.forEach(f => { const a = Math.atan2(h.young[1] - f[3], h.young[0] - f[2]); assert.ok(Math.cos(a - f[4]) > 0.85, f[0]); }); assert.ok(S.TRAIL.path.some(p => Q.placeAt('Shevat', p) && Q.placeAt('Shevat', p)[0] === 'honi'));
});
test('Tou Bichvat : la table est garnie dès l’arrivée, et garde un plateau libre pour chacune des sept espèces', () => {
    const T = S.TABLE, MAT = S.KIT.MAT, m = S.spread(new globalThis.Gl3d.Mesh()); assert.ok(new Set(T.dishes.map(d => d[0])).size >= 14, 'des fruits variés'); assert.ok(m.i.length / 3 < 32000, 'assez léger : ' + m.i.length / 3); assert.ok(m.v.every(Number.isFinite));
    // Tout tient sur la nappe, et rien ne s’y enfonce.
    for (let k = 0; k < m.v.length; k += 14) if (m.v[k + 9] === MAT.fruit || m.v[k + 9] === MAT.gold) { assert.ok(Math.abs(m.v[k]) < T.long / 2 && Math.abs(m.v[k + 2]) < T.deep / 2, 'dépasse de la table'); assert.ok(m.v[k + 1] > T.top - 0.01, 'dans la table'); }
    // Les plats ne se touchent pas, et laissent libres les sept plateaux.
    T.dishes.forEach((a, k) => { T.dishes.slice(k + 1).forEach(b => assert.ok(Math.hypot(a[1] - b[1], a[2] - b[2]) > (a[3] === b[3] ? T.rim(a[0]) + T.rim(b[0]) : 2.05), a[0] + ' et ' + b[0])); T.spots.forEach(p => assert.ok(Math.hypot(a[1] - p[1], a[2]) > 1.75, a[0] + ' sur le plateau ' + p[0])); });
    assert.deepStrictEqual(T.spots.map(p => p[0]).sort(), Q.QUESTS.Shevat.items.map(q => q.id).sort());
    Q.QUESTS.Shevat.items.forEach(q => { const f = S.ITEMS[q.id](); let low = 9; for (let k = 0; k < f.v.length; k += 14) low = Math.min(low, f.v[k + 1]); const y = T.place(q.id)[1] + low * T.size - C.monthGround(10, T.u, 0) + 0.05 - T.top; assert.ok(y > -0.02 && y < 0.12, q.id + ' : posée à ' + y); });
    // Le sol est plat sous les quatre pieds.
    [-1, 1].forEach(a => [-1, 1].forEach(b => assert.ok(Math.abs(C.monthGround(10, T.u + a * 3, b * 8) - C.monthGround(10, T.u, 0)) < 0.05, 'un pied en l’air')));
});
test('l’accueil : un ciel bleu, sans ligne à l’horizon', () => {
    const L = S.light(0, 0, true); assert.ok(L.hor[2] > L.hor[0] * 2.5 && L.zen[2] > L.zen[0] * 10, 'bleu, pas gris'); assert.strictEqual(S.light(0, 0).hor[0], 0.62, 'les mois gardent leur lumière');
    // La mer de nuages et le ciel suivent la même formule à l'horizon.
    assert.ok(S.shaders.skyFs.includes('.5*(d.y+sqrt(d.y*d.y+.0016))')); assert.ok(S.shaders.sceneFs.includes('.5*(up+sqrt(up*up+.0016))'));
    assert.match(read('js/app/year-wheel.js'), /S\.light\(gloom, ember, over\)/); assert.match(read('js/app/year-wheel.js'), /st\.halo \* \(over \? 0 :/);
});
