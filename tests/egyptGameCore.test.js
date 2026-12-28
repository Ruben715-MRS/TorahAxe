// « L'Égypte » : le pays, le récit, la marche et les textes (js/egyptGameCore.js, js/egyptGameScene.js, js/app/egypt-game.js).
const { test } = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { E, X, C, world } = require('./egyptGameWorld.js')(), read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), step = id => E.STEPS[E.rank(id)];
// Vit toute une étape, et rend ce que l'écran a reçu.
function live(g) { const s = E.current(g), out = []; assert.ok(E.atStart(g, ...s.at)); assert.ok(E.begin(g)); for (let k = 0; g.live && k < 30; k++) { const q = E.open(g)[0], r = E.reach(g, q[1], q[2]); assert.strictEqual(r.id, q[0]); out.push(r); } return out; }

test('le récit suit la Torah : l\'esclavage, Moché, la paille, les dix plaies dans l\'ordre, la sortie', () => {
    assert.deepStrictEqual(E.STEPS.map(s => s.id), ['bricks', 'moshe', 'straw', 'dam', 'tsfardea', 'kinim', 'arov', 'dever', 'shehin', 'barad', 'arbeh', 'hoshekh', 'bekhorot', 'exodus']);
    assert.strictEqual(E.PLAGUES.length, 10); const g = E.fresh(); assert.strictEqual(E.reach(g, ...step('bricks').goals[0].slice(1, 3)), null, 'rien avant d\'avoir commencé');
    E.STEPS.forEach((s, k) => { assert.strictEqual(g.step, k); const r = live(g), last = r[r.length - 1]; assert.strictEqual(r.length, s.goals.length); assert.ok(last.full && r.slice(0, -1).every(q => !q.full)); assert.strictEqual(E.current(last.was), s, 'la dernière carte montre encore son étape'); assert.ok(last.was.live && last.was.got.length === s.goals.length); });
    assert.ok(g.over); assert.strictEqual(g.done.length, 14); assert.strictEqual(E.target(g, 0, 0), null); assert.strictEqual(E.begin(g), false);
    E.goTo(g, E.rank('barad')); assert.ok(!g.over && !g.live); assert.strictEqual(E.current(g).id, 'barad');
});
test('ce qui est gardé sur l\'appareil se relit, même abîmé', () => {
    assert.deepStrictEqual(E.load(null), E.fresh()); assert.deepStrictEqual(E.load({ step: 99, done: 'x', over: true }), E.fresh()); assert.deepStrictEqual(E.load({ step: 4, done: ['dam', 'rien'], over: true }), { step: 4, live: false, got: [], done: ['dam'], over: false });
});
test('chaque plaie a son décor, et ce qu\'elle a détruit reste détruit', () => {
    const g = E.fresh(), only = { dam: 'blood', tsfardea: 'frogs', kinim: 'lice', arov: 'beasts', shehin: 'boils', barad: 'hail', arbeh: 'locusts', hoshekh: 'dark', bekhorot: 'night' };
    E.STEPS.forEach((s, k) => { E.goTo(g, k); E.begin(g); const v = E.scene(g); Object.keys(only).forEach(id => assert.strictEqual(v[only[id]], id === s.id, s.id + ' / ' + only[id])); assert.strictEqual(v.cattle, k < E.rank('dever') ? 'up' : s.id === 'dever' ? 'down' : 'none'); assert.strictEqual(v.flax, k < E.rank('barad')); assert.strictEqual(v.wheat, k < E.rank('arbeh'), 'le blé résiste à la grêle'); assert.strictEqual(v.work, k < E.rank('shehin')); assert.strictEqual(E.groups(g).includes('work'), v.work); });
    E.goTo(g, E.rank('bekhorot')); E.begin(g); assert.ok(!E.groups(g).includes('egypt') && !E.groups(g).includes('court'), 'la dernière nuit, aucun Égyptien n\'est dehors'); assert.deepStrictEqual(E.guides(g), []);
});
test('Gochen est épargné : la limite passe entre les deux pays', () => {
    [[E.WELL, 1], [[E.HOME.x, E.HOME.z], 1], [[E.FOLD[0], E.FOLD[1]], 1], [[E.PALACE.x, E.PALACE.throne], 0], [E.OVEN, 0], [[E.PASTURE[0], E.PASTURE[1]], 0], [[E.SITE.x - 20, E.SITE.z], 0]].forEach(q => assert.strictEqual(E.spared(...q[0]), q[1], q[0].join()));
    E.HUTS.forEach(h => assert.strictEqual(E.spared(h.x, h.z), 1)); E.VILLAGE.forEach(h => assert.strictEqual(E.spared(h.x, h.z), 0)); E.BEASTS.forEach(b => { for (let t = 0; t < 90; t += 0.5) { const p = E.beastAt(b, t); assert.ok(E.spared(p.x, p.z) < 0.5, b[0]); } });
    ['well', 'border', 'flock', 'calm', 'light'].forEach(id => { const q = E.STEPS.flatMap(s => s.goals).find(p => p[0] === id); assert.ok(E.inGoshen(q[1], q[2]), id); });
});
test('à pied, on atteint tous les départs et tous les buts, et rien ne les bouche', () => {
    const key = (x, z) => Math.round(x) + ',' + Math.round(z), me = E.entry(), seen = new Set([key(me.x, me.z)]), todo = [[Math.round(me.x), Math.round(me.z), 0]];
    while (todo.length) { const [x, z, y] = todo.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const a = x + d[0], b = z + d[1], k = key(a, b); if (seen.has(k)) return; const h = world.floorAt(a, b, y); if (h - y > 1.05 || world.heightAt(a, b) > 50 || world.touching(a, b, h)) return; seen.add(k); todo.push([a, b, h]); }); }
    E.STEPS.forEach(s => [['départ', ...s.at]].concat(s.goals).forEach(q => assert.ok(seen.has(key(q[1], q[2])), s.id + ' / ' + q[0])));
});
test('personne ne marche dans un mur', () => {
    Object.keys(E.FOLK).forEach(id => E.FOLK[id].forEach(f => { for (let t = 0; t < (f[1] === 'at' || f[1] === 'low' ? 1 : 80); t++) { const p = E.folkAt(f, t), h = world.heightAt(p.x, p.z); assert.ok(h < 50 && !world.touching(p.x, p.z, h), id + ' ' + f[0] + ' ' + p.x.toFixed(0) + ' ' + p.z.toFixed(0)); } }));
});
test('en courant et en sautant n\'importe où, on ne reste coincé nulle part et l\'on ne sort pas du pays', () => {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, B = E.EDGE;
    E.STEPS.forEach((s, n) => { const w = C.walker(s.at[0], s.at[1], n); let a = n, bad = 0; w.y = world.floorAt(w.x, w.z, 1); for (let k = 0; k < 900; k++) { if (k % 45 === 0) a = rnd() * 6.28; world.step(w, [Math.cos(a), Math.sin(a)], 1 / 30, rnd() < 0.03); assert.ok(Number.isFinite(w.x + w.y + w.z) && w.x > B.x0 - 1 && w.x < B.x1 + 1 && w.z > B.z0 - 1 && w.z < B.z1 + 1 && w.y > -6, s.id); if (world.touching(w.x, w.z, w.y)) bad++; } assert.ok(bad < 12, s.id + ' : ' + bad); });
});
test('toutes les formes sont saines, et les programmes portent bien les plaies', () => {
    const sound = (n, m) => { assert.ok(m.i.length > 0 && m.v.every(Number.isFinite) && m.i.every(i => i < m.n), n); return m.i.length / 3; };
    X.LANDS.forEach((f, k) => sound('sol ' + k, f())); ['PLACES', 'PEOPLE', 'ANIMALS', 'THINGS'].forEach(k => Object.keys(X[k]).forEach(id => assert.ok(sound(id, X[k][id]()) < (k === 'PLACES' ? 40000 : 10000), id)));
    Object.values(E.FOLK).flat().forEach(f => assert.ok(X.PEOPLE[f[0]], f[0])); E.HERD.concat(E.FLOCK, E.BEASTS).forEach(b => assert.ok(X.ANIMALS[b[0]], b[0]));
    ['vMat==50', 'vMat==51', 'uniform vec4 uBlood', 'uMode<1.5', 'uniform float uFade', 'uFade-1.'].forEach(s => assert.ok(X.shaders.sceneFs.includes(s), s));
    const all = X.puffs(3, { me: [0, 0, 60], eye: [0, 7, 74], beam: [40, 0], candles: [[1, 1, 1, 0.4]], lamps: [[1, 2, 3, 1]], lice: 1, hail: 1, soot: 1, sootAt: E.KILN, splash: 1, splashAt: [-45, 22] }); assert.ok(all.length <= 700, String(all.length)); assert.ok(all.every(p => p.every(Number.isFinite)));
    assert.ok(X.puffs(3, { me: [E.WELL[0], 0, E.WELL[1] + 40], lice: 1, hail: 1 }).filter(p => p[4] === 4 || p[8] === 1).every(p => p[7] === undefined || p[7] < 0.05 || p[0] < 140), 'ni grêle ni vermine en Gochen');
});
test('tous les textes existent, en français et en anglais, et chaque source est citée', () => {
    const fr = JSON.parse(read('ui/fr.json')), box = { window: {} }; vm.runInNewContext(read('ui/en.js').replace(/^\s*(const|let) /m, 'var '), box); const en = JSON.stringify(box).includes('"egyptgame"') ? read('ui/en.js') : '', T = fr.egyptgame, many = ['drink', 'straw', 'frog', 'door'], need = [];
    E.STEPS.forEach(s => { need.push('name_' + s.id, 'go_' + s.id, 'start_' + s.id, 'act_' + s.id, 'end_' + s.id); if (!(many.includes(s.goals[0][0].replace(/\d+$/, '')) || s.order)) need.push('do_' + s.id); s.goals.forEach(q => { const g = q[0].replace(/\d+$/, ''); need.push(...(many.includes(g) ? ['do_' + g, 'got_' + g, 'all_' + g] : ['goal_' + g, 'see_' + g].concat(s.order || s.last ? ['do_' + g] : []))); }); if (s.he) assert.match(T['start_' + s.id], /Chemot|Rachi/, s.id); });
    ['egypt', 'goshen', 'palace', 'site', 'west'].forEach(p => need.push('at_' + p)); const used = [...read('js/app/egypt-game.js').matchAll(/\bT\('([a-z_]+)'(?=[,)])/g)].map(q => q[1]);
    new Set(need.concat(used)).forEach(k => { assert.ok(T[k], 'fr ' + k); assert.ok(en.slice(en.indexOf('"egyptgame"'), en.indexOf('"yearwheel"')).includes('"' + k + '"'), 'en ' + k); });
    ['at_egypt', 'text_egypt', 'enter_egypt'].forEach(k => assert.ok(fr.yearwheel[k]));
});
test('la porte de Pessah, au pied de la tour, s\'ouvre et mène en Égypte ; le jeu reste hors du menu', () => {
    const js = read('js/app/year-wheel.js'), html = read('index.html'); assert.match(js, /IN_3D = \['openEgyptGame'/); assert.match(js, /visit\('openEgyptGame'\)/); assert.match(html, /id="screen-egyptgame" class="mg hidden"/);
    ['js/egyptGameCore.js', 'js/egyptGameScene.js', 'js/app/egypt-game.js'].reduce((at, f) => { const k = html.indexOf('src="' + f + '"'); assert.ok(k > at, f); return k; }, html.indexOf('js/app/year-wheel.js"')); assert.ok(!/onclick="openEgyptGame/.test(html));
    // Les deux battants fermés se touchent au milieu et ne dépassent pas de l'encadrement.
    const S = globalThis.YearWheelScene; [-1, 1].forEach(c => { const m = S.leaf(c), xs = m.v.filter((v, k) => k % 14 === 0); assert.ok(Math.max(...xs.map(x => -c * x)) <= 7.01 && Math.min(...xs.map(x => -c * x)) >= -0.2); });
});
