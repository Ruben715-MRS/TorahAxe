// « La roue de l'année » (prototype) : la géographie, la marche, la tour et la recherche du 'hamets.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const C = require('../js/yearWheelCore.js'), H = require('../js/hebrewCalendarCore.js');
const { world: solid } = require('./yearWheelWorld.js')();   // le monde avec ses objets, tirés des formes dessinées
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
    const world = C.world(true), T = C.TOWER, a0 = T.start, pts = [], seen = new Set();
    const w = C.walker(Math.sin(a0 - 0.1) * 66, -Math.cos(a0 - 0.1) * 66, 0);
    for (let k = 1; k <= 60; k++) { const a = a0 + (T.span - 0.1) * k / 60; pts.push([Math.sin(a) * 65, -Math.cos(a) * 65]); }
    for (const p of pts) { assert.ok(walk(world, w, [p])); }
    assert.ok(Math.abs(w.y - T.top) < 0.5, 'en haut : ' + w.y);
    const a = a0 + T.span - 0.1;
    assert.ok(walk(world, w, [[Math.sin(a) * 46, -Math.cos(a) * 46]]));
    assert.strictEqual(C.omerAt(w), 50);
    for (let k = 0; k <= 2000; k++) { const q = a0 + (T.span - 0.22) * k / 2000; seen.add(C.omerAt({ x: Math.sin(q) * 65, z: -Math.cos(q) * 65, y: Math.max(0.6, C.rampY(q - a0)) })); }
    for (let n = 1; n <= 49; n++) assert.ok(seen.has(n), 'jour ' + n);
    // Du haut de la terrasse et de la rampe, on ne tombe pas, même en courant vers le bord.
    for (let k = 0; k < 24; k++) { const v = Object.assign(C.walker(w.x, w.z, 0, T.top)), dir = [Math.sin(k / 24 * C.TAU), -Math.cos(k / 24 * C.TAU)]; for (let n = 0; n < 200; n++) world.step(v, dir, 1 / 30, n % 40 === 0); assert.ok(v.y > 20 || Math.hypot(v.x, v.z) < T.r1, 'tombé : ' + v.y); }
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
    assert.ok(inside / steps < 0.001, inside + ' pas dans un objet sur ' + steps);
});
test('Adar II : le balcon ne s’ouvre que les années de treize mois', () => {
    assert.ok(C.world(true).heightAt(0, -C.BALCONY.u) < 1);
    assert.ok(C.world(false).heightAt(0, -C.BALCONY.u) > 50);
});
test('hors du menu : le prototype n’est pas dans la liste des jeux, il s’ouvre par #roue', () => {
    assert.doesNotMatch(read('js/gamesCatalog.js'), /yearwheel|YearWheel/i);
    assert.match(read('js/app/home.js'), /'#roue'/);
});
test('les textes existent en français et en anglais, pour chaque mois et chaque lieu', () => {
    const fr = JSON.parse(read('ui/fr.json')).yearwheel, en = read('ui/en.js');
    const block = en.slice(en.indexOf('"yearwheel": {'));
    C.MONTHS.map(m => m.id).concat('AdarII').forEach(id => { assert.ok(fr['name_' + id] && fr['month_' + id], id); });
    C.PLACES.forEach(p => assert.ok(fr['at_' + p[0]] && fr['text_' + p[0]], p[0]));
    Object.keys(fr).forEach(k => assert.ok(block.includes('"' + k + '":'), 'anglais : ' + k));
});
