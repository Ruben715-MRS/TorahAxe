// =========================================================================
// === « LE DON DE LA TORAH » : LE JEU EN 3D (onglet « Jouer ») ===
// =========================================================================
// Les étapes, les textes et les règles sont dans js/sinaiGameCore.js (avec les sources), les formes et les ciels dans js/sinaiGameScene.js, le rendu dans js/gl3d.js. Ici : les vues, le peuple, les gestes,
// l'orage, la longue scène du don de la Torah et les sons. Monté à l'ouverture (`open`), démonté en sortant (`close`).
// Les textes des boutons : ui/fr.json (sinaigame) ; en anglais, ui/en.js et ui/en-jeux.js (sinaiGame). Sans 3D sur ce téléphone, on propose « Sortie d’Égypte », qui finit au mont Sinaï.
const SinaiGame = (function () {
    'use strict';
    const C = SinaiGameCore, S = SinaiGameScene, V = Gl3d.V;
    const { el, button, hebrew, sound, buzz, wide, turnHint } = MishkanGame.ui, { bottomOf, info, question, clamp, mix, smooth, near } = AliyaGame.ui;
    const PREFS_KEY = 'torahaxe_sinaigame_prefs_v1', MARA = S.PLACES.mara, ELIM = S.PLACES.elim, MANNA = S.PLACES.manna, SKY = 900;
    const T = (key, vars) => t('sinaigame.' + key, vars);
    const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let root, canvas, engine, forms = {}, land = null, ui = {};
    // `clock` : le temps du jeu ; `life` : celui du monde, qui se fige quand tout se tait.
    let mode = 'title', game = null, clock = 0, life = 0, last = 0, running = false, frames = 0;
    let scene = 'title', cam, goal = null, turn = [0, 0], cut = true, dark = 0, passing = null, shift = 0, shiftGoal = 0, vp = null, snap = '', exposure = 0.7, tune = 0;
    let sky = S.SKIES.fire, skyGoal = 'fire', prefs = { done: {} }, act = {}, pins = [], sparks = [], letters = {};
    // La montagne : le feu dans la roche, la nuée, le tremblement, la colonne de feu, la clarté du ciel ; `lift` : soulevée (0 à 1) ; `bolt` : l'éclair en cours.
    let fx = { burn: 1, cloud: 1, shake: 0, column: 0, halo: 0 }, speak = 0, lift = 0, bolt = null, nextBolt = 0;
    let timers = [];
    function later(fn, ms) { timers.push({ at: clock + ms / 1000, fn }); }
    function clearTimers() { timers = []; }
    function ring() { const due = timers.filter(q => q.at <= clock); timers = timers.filter(q => q.at > clock); due.forEach(q => q.fn()); }
    const step = () => (game ? C.step(game) : null), chapter = () => C.CHAPTERS[game.chapter], floor = S.ground, idOf = () => (step() ? step().id : ''), tall = () => canvas.clientHeight > canvas.clientWidth;
    const since = () => clock - (act.at || 0);

    // --- Les vues ---------------------------------------------------------------------------------------------------------------------------------------------------
    const VIEWS = {
        mara: { eye: [12, 8, MARA + 9], target: [-2, 0.6, MARA - 17], fov: 46, lift: 0.18 },
        elim: { eye: [17, 9.5, ELIM + 30], target: [-3, 4.6, ELIM - 14], fov: 48, lift: 0.16 },
        manna: { eye: [5, 8.5, MANNA + 19], target: [-0.5, 0, MANNA - 3], fov: 46, lift: 0.1 },
        arrive: { eye: [11, 15, 92], target: [-3, 26, -130], fov: 50, lift: 0.12 },
        near: { eye: [5, 8.5, 34], target: [-1, 34, -160], fov: 52, lift: 0.1, speed: 0.5 },
        peaks: { eye: [58, 52, 128], target: [-4, 74, -240], fov: 58, lift: 0.14, speed: 0.9 },
        bounds: { eye: [0, 21, 4], target: [0, 5, -74], fov: 52, lift: 0.08 },
        altar: { eye: [0, 11, -22], target: [0, 3.4, -60], fov: 48, lift: 0.1, tall: { eye: [0, 25, -28], target: [0, 0, -64] } },
        crowns: { eye: [5.5, 5, -55], target: [-1.2, 3, -37], fov: 46, lift: 0.16 },
        wake: { eye: [5, 12, 104], target: [-1, 1.5, 68], fov: 50, lift: 0.08 },
        storm: { eye: [6, 6.6, 44], target: [0, 44, -150], fov: 56, lift: 0.06 },
        close: { eye: [9, 8, -8], target: [-2, 62, -170], fov: 60, lift: 0.06, speed: 0.35 },
        lift: { eye: [4.5, 3.6, -22], target: [0, 24, -80], fov: 60, lift: 0.04, speed: 0.6 },
        under: { eye: [4, 3, -24], target: [-1, 27, -66], fov: 70, lift: 0.04, speed: 0.4 },
        gift: { eye: [4.5, 5.4, -14], target: [0, 62, -150], fov: 60, lift: 0.05, speed: 0.4 },
        letters: { eye: [2, 5, -8], target: [0, 68, -140], fov: 62, lift: 0.05, speed: 0.4 },
        faces: { eye: [7, 6.5, -66], target: [-2, 6, -34], fov: 54, lift: 0.04, speed: 1.5 },
        far: { eye: [9, 8.5, 214], target: [-3, 24, 20], fov: 44, lift: 0.18 },
        ten: { eye: [9, 7, 30], target: [2, 52, -170], fov: 54, lift: 0 },
        path: { eye: [13, 11, -56], target: [-1, 17, -100], fov: 54, lift: 0.08 },
        climb: { eye: [10, 30, -66], target: [0, 46, -126], fov: 54, lift: 0.08, speed: 0.35 },
        heaven: { eye: [2.6, SKY + 5.4, 10], target: [0, SKY + 5, -8], fov: 50, lift: 0.12 },
        today: { eye: [4.5, 6, 6], target: [-1, 30, -150], fov: 54, lift: 0.14 }
    };
    const placeOf = id => (id === 'mara' || id === 'elim' || id === 'manna' ? id : id === 'heaven' ? 'heaven' : 'sinai');
    // Où est la montagne : elle s'élève d'abord, puis passe au-dessus du peuple.
    function mountAt() { const s = fx.shake * (calm() ? 0 : 1); return [S.MOUNT[0] + s * 0.28 * Math.sin(life * 37), 34 * smooth(0, 0.6, lift) + s * 0.2 * Math.sin(life * 43 + 1), S.MOUNT[1] + 122 * smooth(0.22, 1, lift) + s * 0.2 * Math.sin(life * 31 + 2)]; }

    // --- Les endroits à toucher ---------------------------------------------------------------------------------------------------------------------------------------
    const near01 = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    const TENTS = [[-15, 74], [12, 70], [-6, 58], [20, 56], [-24, 54], [7, 45]], ALTAR = [0, -60];
    const TALL_TENTS = [[-7.5, 79], [7, 75], [-8, 64], [8, 59], [-6, 49], [5, 44]];
    // Les endroits de l’étape en cours, fixés à son début : ils ne bougent pas si l’on tourne le téléphone.
    const spotsOf = id => (act.spots && idOf() === id ? act.spots : SPOTS[id]());
    const SPOTS = {
        manna: () => Array.from({ length: C.MANNA.spots }, (_, k) => { const w = tall() ? 4.4 : 11, row = Math.floor(k / 4), x = (k % 4 - 1.5 + (row === 1 ? 0.45 : 0)) * w / 1.9 * (1 + row * 0.28) + 1.2 * (near01(k + 3) - 0.5), z = MANNA + 5.5 - row * 7 - 1.5 * near01(k + 9); return [x, z]; }),
        bounds: () => Array.from({ length: 7 }, (_, k) => { const a = (k - 3) * (tall() ? 0.07 : 0.155), r = 134; return [Math.sin(a) * r, S.MOUNT[1] + Math.cos(a) * r]; }),
        // Douze pierres en arc de cercle derrière l'autel ; en portrait, sur deux rangs.
        altar: () => Array.from({ length: 12 }, (_, k) => { if (tall()) { const x = (k % 6 - 2.5) * 4.7; return [x, ALTAR[1] - (k < 6 ? 14 : 5)]; } const a = (k - 5.5) / 5.5; return [a * 25, ALTAR[1] - 11 + 9 * a * a]; }),
        wake: () => (tall() ? TALL_TENTS : TENTS)
    };
    const SPOT_H = { manna: 0.5, bounds: 2.2, altar: 2.4, wake: 3.4 };
    function setPins(list) { pins.forEach(p => p.node.remove()); pins = list; pins.forEach(p => { p.node = button('dt-pin', '', p.fn); p.node.setAttribute('aria-label', p.label); p.node.style.visibility = 'hidden'; ui.pins.append(p.node); }); }
    function dropPin(p) { const at = pins.indexOf(p); if (at < 0) return; pins.splice(at, 1); const focus = document.activeElement === p.node; p.node.remove(); if (focus && pins[0]) pins[0].node.focus({ preventScroll: true }); }

    // --- Le peuple -----------------------------------------------------------------------------------------------------------------------------------------------------
    const PEOPLE = ['manA', 'womanA', 'kid', 'manB', 'womanB', 'manC', 'womanA', 'kid', 'womanB', 'manA'], SIZE = { kid: 0.7, lamb: 0.9, goat: 0.9, boy: 0.8, girl: 0.8 };
    const turnBy = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    // Chacun vit sa vie : il regarde autour de lui, fait quelques pas, s'arrête, revient. Les enfants courent en rond.
    function living(k, form, x, z, yaw) {
        const r = near01(k + 31);
        if (form === 'kid') { const w = (k % 2 ? 1 : -1) * (0.75 + 0.3 * r), a = life * w + k * 2; return [x + Math.cos(a) * 2.1, z + Math.sin(a) * 2.1, w > 0 ? Math.PI - a : -a, [life * 7 + k, 0.55]]; }
        const u = (life / (11 + 7 * r) + r * 7) % 1, reach = 1.6 + 2.2 * near01(k + 62), to = near01(k + 93) * 6.283;
        const go = smooth(0.22, 0.5, u) - smooth(0.72, 1, u), walk = smooth(0.2, 0.25, u) * (1 - smooth(0.46, 0.51, u)) + smooth(0.7, 0.75, u) * (1 - smooth(0.96, 1, u));
        const look = turnBy(yaw + 0.38 * Math.sin(life * (0.45 + 0.3 * r) + k * 2.1), u < 0.6 ? to : to + Math.PI, walk);
        return [x + Math.sin(to) * go * reach, z - Math.cos(to) * go * reach, look, [life * 2.6 + k, 0.07 + 0.3 * walk]];
    }
    const CAMP = [];
    for (let k = 0; k < 74; k++) { const side = k % 2 ? 1 : -1, row = Math.floor(k / 10); CAMP.push([k % 3 ? 'tent1' : 'tent2', side * (23 + 13 * (Math.floor(k / 2) % 5) + 5 * near01(k)), 34 + row * 17 + 6 * near01(k + 40), near01(k + 8) * 0.8 - 0.4, 0.95 + 0.3 * near01(k + 70)]); }
    const SCRUB = [];
    for (let k = 0; k < 60; k++) { const r = near01(k + 200), a = near01(k + 230) * 6.283, d = 24 + 130 * r; SCRUB.push([k % 3 === 0 ? 'bush' : k % 2 ? 'rock1' : 'rock2', Math.cos(a) * d, Math.sin(a) * d, r * 6, k % 3 === 0 ? 1 + r : 0.4 + 1.6 * near01(k) * near01(k)]); }
    // La foule au pied de la montagne, par groupes ; `z0` : le premier rang ; on laisse libre l'endroit de la caméra.
    function multitude(put, z0, rows, eye, walk, columns) {
        const n = columns || 6;
        for (let j = 0; j < rows; j++) for (let i = -n; i <= n; i++) {
            const k = (i + 9) * 13 + j * 7, x = i * 15 + 4 * (near01(k) - 0.5) + (j % 2) * 5, z = z0 + j * 11.5 + 3 * near01(k + 5);
            if (Math.abs(x - eye[0]) < 11 && z > eye[2] - 9 && z < eye[2] + 9 || Math.abs(x) < 9 && j === 0) continue;
            put('crowd' + (1 + k % 3), x, floor(x, z), z, 0.12 * Math.sin(k), 1, [life * 7 + k, walk || 0], 3);
        }
    }
    function cast(put, eye) {
        const id = idOf(), at = since(), hero = prefs.hero === 'girl' ? 'girl' : 'boy', place = placeOf(scene), idle = k => [life * 2 + k, 0.05], glance = 0.3 * Math.sin(life * 0.7);
        const stand = (form, x, z, yaw, gait) => put(form, x, floor(x, z), z, yaw, SIZE[form] || 1, gait || idle(x));
        const folk = (n, spot, yaw) => { for (let k = 0; k < n; k++) { const p = spot(k); if (!p) continue; const form = PEOPLE[k % PEOPLE.length], q = living(k, form, p[0], p[1], yaw(k)); stand(form, q[0], q[1], q[2], q[3]); } };
        const scrub = (x, z) => SCRUB.forEach(q => put(q[0], x + q[1], floor(x + q[1], z + q[2]) - 0.1, z + q[2], q[3], q[4]));
        if (place === 'mara') {
            scrub(0, MARA + 40);
            const thrown = act.thrown === undefined ? 0 : smooth(0.2, 1.4, clock - act.thrown), x = mix(-6.2, -2.5, thrown), z = mix(MARA - 3.4, MARA - 13, thrown);
            put('disc', S.POOL[0], S.WATER, S.POOL[1], 0, 1);
            stand('moshe', -5.8, MARA - 3, 0.35, [life * 1.4, 0.08]);
            if (act.thrown !== undefined) put('branch', x, thrown < 1 ? mix(floor(x, z) + 2.4, S.WATER + 0.1, thrown) + 3 * Math.sin(thrown * Math.PI) : S.WATER + 0.1 + 0.05 * Math.sin(life * 1.6), z, 0.5 + thrown * 2, 1);
            stand(hero, 4.6, MARA - 2.6, 0.2 + glance);
            folk(26, k => { const a = -0.3 + k / 26 * 3.8 + 0.1 * near01(k), d = 1.62 + 0.75 * near01(k + 4); return a > 0.7 && a < 2.45 && k % 2 ? null : [Math.cos(a) * S.POOL[2] * d, S.POOL[1] + Math.sin(a) * S.POOL[3] * d * (Math.sin(a) > 0 ? 1.15 : 1)]; }, k => 1.6 * Math.sin(k));
        } else if (place === 'elim') {
            // Soixante-dix palmiers et douze sources (Exode 15:27) : on peut les compter.
            for (let k = 0; k < 70; k++) { const a = k * 2.399, r = 9 + 5.6 * Math.sqrt(k), x = Math.cos(a) * r * 1.25, z = ELIM - 48 + Math.sin(a) * r * 0.85; put(k % 2 ? 'palm1' : 'palm2', x, floor(x, z), z, k, 0.9 + 0.3 * near01(k)); }
            for (let k = 0; k < 12; k++) { const q = Math.floor(k / 4), x = (k % 4 - 1.5) * (tall() ? 5 : 8.4) + 2 * near01(k), z = ELIM + 9 - q * 8.5 - 2 * near01(k + 7); put('spring', x, floor(x, z), z, k, 0.95); }
            stand(hero, 5.4, ELIM + 14.5, -0.2 + glance);
            folk(24, k => [(k % 2 ? 1 : -1) * (3 + 17 * near01(k + 2)), ELIM + 13 - 30 * near01(k + 19)], k => k * 1.7);
            [['lamb', -4, 4], ['goat', 9, 1], ['lamb', 12, -7]].forEach((q, k) => { const p = living(k + 60, 'lamb', q[1], ELIM + q[2], k); stand(q[0], p[0], p[1], p[2], p[3]); });
        } else if (place === 'manna') {
            for (let k = 0; k < 26; k++) { const x = (k % 2 ? 1 : -1) * (6 + 9 * (Math.floor(k / 2) % 7) + 4 * near01(k)), z = MANNA - 27 - 13 * Math.floor(k / 9) - 5 * near01(k + 4); put(k % 3 ? 'tent1' : 'tent2', x, floor(x, z), z, near01(k) - 0.5, 1); }
            const m = act.gather; if (m) pins.forEach(p => put('manna', p.p[0], floor(p.p[0], p.p[2]), p.p[2], p.k, 0.35 + 0.95 * m.left / C.MANNA.time));
            const h = m && m.hero ? m.hero : [0, MANNA + 9]; stand(hero, h[0], h[1], h[2] || 0, [clock * 7, h[3] || 0.08]);
            folk(22, k => { const x = (k % 2 ? 1 : -1) * (13 + 16 * near01(k + 2)), z = MANNA + 6 - 28 * near01(k + 19); return [x, z]; }, k => k * 1.7);
        } else if (place === 'heaven') {
            put('moshe', -0.2, SKY + 0.6 + 0.15 * Math.sin(life * 0.8), 0, 0.1 * Math.sin(life * 0.5), 1, [life, 0.05]);
        } else {
            const camp = id === 'arrive' || id === 'humble' || id === 'bounds' || id === 'altar' || id === 'wake' || id === 'storm' || id === 'walk' || id === 'far' || id === 'ten';
            if (camp) CAMP.forEach((q, k) => put(q[0], q[1], floor(q[1], q[2]) - 0.1, q[2], q[3], q[4]));
            SCRUB.forEach(q => { const x = q[1] * 1.1, z = q[2] * 0.8 + 62; if (Math.abs(x) > 12) put(q[0], x, floor(x, z) - 0.1, z, q[3], q[4]); });
            const posts = SPOTS.bounds(), set = act.set || {}, bounded = game && (game.chapter > 1 || game.chapter === 1 && game.i > 2), stones = game && (game.chapter > 1 || game.chapter === 1 && game.i > 3), up = lift < 0.05;
            if (id === 'bounds' || bounded || mode === 'title') posts.forEach((p, k) => { const s = id === 'bounds' ? set[k] : -9; if (s !== undefined && up) put('bound', p[0], floor(p[0], p[1]) - 4 * (1 - smooth(0, 0.6, clock - s)), p[1], k, 1); });
            if ((id === 'altar' || stones) && id !== 'gift') { put('altar', ALTAR[0], floor(ALTAR[0], ALTAR[1]) - 0.1, ALTAR[1], 0.0, 1); spotsOf('altar').forEach((p, k) => { const s = id === 'altar' ? set[k] : -9; if (s !== undefined) put(k % 2 ? 'stele1' : 'stele2', p[0], floor(p[0], p[1]) - 5 * (1 - smooth(0, 0.7, clock - s)), p[1], 0.3 * Math.sin(k * 3), 0.92 + 0.16 * near01(k)); }); }
            const facing = k => 0.35 * Math.sin(k * 2.1);
            if (id === 'arrive' || id === 'humble') {
                stand('moshe', -4.5, 13, 0.2 + glance * 0.6, [life * 1.4, 0.08]); stand(hero, 1.8, 21, -0.05 + glance);
                folk(60, k => [(k % 2 ? 1 : -1) * (3.5 + 17 * near01(k + 2)), 6 + 74 * near01(k + 19)], facing);
                [['lamb', 9, 30], ['goat', -10, 36], ['lamb', -12, 24], ['goat', 14, 42]].forEach((q, k) => { const p = living(k + 60, 'lamb', q[1], q[2], k); stand(q[0], p[0], p[1], p[2], p[3]); });
            } else if (id === 'bounds') {
                const done = Object.keys(set), k = done.length ? +done.reduce((a, b) => (set[a] > set[b] ? a : b)) : 3, p = posts[k]; act.hx = act.hx === undefined ? 0 : act.hx + (p[0] - act.hx) * 0.06;
                stand(hero, act.hx, -56.5 - 0.0022 * act.hx * act.hx, 0.6 * clamp((p[0] - act.hx) * 0.2, -1.4, 1.4), [clock * 7, Math.abs(p[0] - act.hx) > 0.6 ? 0.5 : 0.06]);
                stand('moshe', -5, -46, 0.2, [life * 1.4, 0.08]);
                folk(30, q => [(q % 2 ? 1 : -1) * (4 + 34 * near01(q + 2)), -42 + 22 * near01(q + 19)], facing);
            } else if (id === 'altar') {
                stand('moshe', 5.2, ALTAR[1] + 6.5, 0.7, [life * 1.4, 0.09]); stand(hero, -4.4, ALTAR[1] + 8.5, -0.35 + glance);
                folk(14, q => [(q % 2 ? 1 : -1) * (11 + 12 * near01(q + 2)), -47 + 9 * near01(q + 19)], facing);
            } else if (id === 'naasse') {
                // De face : les visages, et les deux couronnes de chacun.
                const drop = act.crowns === undefined ? 0 : clock - act.crowns, row = [];
                row.push([hero, 0.4, -43.5]); for (let k = 0; k < 34; k++) row.push([PEOPLE[k % PEOPLE.length], (k % 9 - 4) * 2.7 + 1.2 * (near01(k) - 0.5) + (Math.floor(k / 9) % 2), -40 + Math.floor(k / 9) * 3.1 + near01(k + 9)]);
                row.forEach(([form, x, z], k) => {
                    if (k && Math.abs(x - 0.4) < 1.2 && z < -38) return;
                    const s = SIZE[form] || 1, y = floor(x, z); put(form, x, y, z, 0.16 * Math.sin(life * 0.8 + k), s, idle(k));
                    if (act.crowns !== undefined) [0, 1].forEach(n => { const q = smooth(0.4 + n * 1.1 + 0.7 * near01(k + n), 2.6 + n * 1.1 + 0.7 * near01(k + n), drop); if (q > 0.01) put('crown', x, y + mix(13, 3.5 + n * 0.46, q) * s + 0.04 * Math.sin(life * 2 + k), z, life * 0.7 + n + k, s); });
                });
                multitude(put, -24, 3, [0, 0, -999], 0, 5);
            } else if (id === 'wake') {
                spotsOf('wake').forEach((p, k) => { put(k % 2 ? 'tent2' : 'tent1', p[0], floor(p[0], p[1]), p[1], 0.25 * Math.sin(k * 2), 1.05); const s = set[k]; if (s === undefined) return; for (let n = 0; n < 5; n++) { const q = smooth(0.2 + n * 0.35, 1.5 + n * 0.35, clock - s), a = 0.9 + n * 0.5, x = p[0] + Math.cos(a) * (1 + 5.5 * q), z = p[1] + 1 + Math.sin(a) * 5.5 * q; if (q > 0.02) stand(PEOPLE[(k * 3 + n) % PEOPLE.length], x, z, q < 1 ? -a - Math.PI / 2 : glance + 0.3 * Math.sin(n), [clock * 7 + n, q < 1 ? 0.4 : 0.08]); } });
                const h = act.hero || [1, 82, 0, 0.08]; stand(hero, h[0], h[1], h[2], [clock * 8, h[3]]); stand('moshe', -3.4, 84, 0.2, [life * 1.4, 0.1]);
            } else if (id === 'far') {
                // Le peuple recule, sans quitter la montagne des yeux.
                const back = 34 * (1 - smooth(0, 5.5, at)), walk = 1 - smooth(4.5, 5.5, at);
                for (let j = 0; j < 4; j++) for (let i = -5; i <= 5; i++) { const k = i * 7 + j * 31 + 90, x = i * 15 + 5 * near01(k), z = 142 + j * 12 - back + 4 * near01(k + 3); if (Math.abs(x) < 9) continue; put('crowd' + (1 + k % 3), x, floor(x, z), z, 0, 1, [life * 7 + k, 0.7 * walk], 3); }
                folk(20, k => [(k % 2 ? 1 : -1) * (3.4 + 13 * near01(k + 2)), 182 - 24 * near01(k + 19) - back], facing);
                stand(hero, 2.6, 190 - back, glance * 0.6, [clock * 6, 0.06 + 0.4 * walk]); stand('moshe', -3.2, 172 - back * 0.7, Math.PI + 0.2, [life * 1.4, 0.09]);
            } else if (id === 'cloud') {
                const [x, z, u] = climber(at); put('moshe', x, S.sinaiY(x, z), z, 0.15 * Math.cos(u * 7), 1, [life * 4.5, u < 1 ? 0.45 : 0.05]);
                multitude(put, -46, 2, eye, 0, 5);
            } else if (id === 'walk') {
                const z = act.walk ? act.walk.z : 62, pace = act.walk ? act.walk.v / 9 : 0;
                stand(hero, 0.6, z, glance * 0.4, [act.walk ? act.walk.step : 0, 0.08 + 0.55 * pace]); stand('moshe', -2.6, Math.max(-57, z - 11), 0.06, [life * 5, z > -44 ? 0.12 + 0.35 * pace : 0.08]);
                for (let k = 0; k < 26; k++) { const x = (k % 2 ? 1 : -1) * (4.5 + 9 * near01(k + 2)), q = z + 9 - 26 * near01(k + 19); stand(PEOPLE[k % PEOPLE.length], x, Math.max(q, -58 + 6 * near01(k)), facing(k) * 0.4, [clock * 6.5 + k, 0.07 + 0.45 * pace]); }
                multitude(put, Math.max(-46, z - 24), 5, eye, 0.7 * pace);
            } else {
                // Au pied de la montagne : l'orage, la montagne soulevée, le don de la Torah, les Tables, aujourd'hui.
                const camped = id === 'storm' && scene === 'storm' || id === 'ten', z0 = camped ? 2 : -46, hz = camped ? 26 : -31;
                stand(hero, camped ? 1.6 : 0.8, hz, glance * 0.7, [life * 2, 0.1]);
                if (id !== 'ten' && id !== 'today') stand('moshe', camped ? -4.4 : -5.5, camped ? 16 : -56, 0.1, [life * 1.4, 0.07]);
                for (let k = 0; k < 24; k++) { const x = (k % 2 ? 1 : -1) * (3 + 12 * near01(k + 2)), z = hz + 4 - 17 * near01(k + 19); if (Math.hypot(x - eye[0], z - eye[2]) < 4) continue; stand(PEOPLE[k % PEOPLE.length], x, z, facing(k) * 0.6, [life * 2 + k, 0.09]); }
                if (id === 'storm' && scene === 'close') multitude(put, -46, 5, eye); else multitude(put, z0, camped ? 3 : 6, eye);
            }
            // Des oiseaux qui tournent ; quand tout se tait, ils restent suspendus.
            if (id === 'gift' && !(act.part > 0) || id === 'arrive' || id === 'today') for (let k = 0; k < 9; k++) { const a = life * (0.28 + 0.1 * near01(k)) + k * 0.8, r = 22 + 20 * near01(k + 3), x = Math.cos(a) * r - 2, z = (id === 'arrive' ? 10 : -74) + Math.sin(a) * r * 0.7; put('bird', x, 26 + 13 * near01(k + 6), z, a + Math.PI, 1.5, [life * 9 + k, 0]); }
        }
    }

    // --- Les sons -------------------------------------------------------------------------------------------------------------------------------------------------------
    const ctxNow = () => (typeof getAudioCtx === 'function' ? getAudioCtx() : null);
    const good = k => { sound('playCorrectSound', 1 + (k || 0) * 0.04); buzz(12); }, bad = () => { sound('playWrongSound'); buzz(40); };
    // Un bruit filtré qui monte et retombe : le vent, le grondement de la montagne, l'eau.
    function whoosh(len, volume, low, high) {
        const ctx = ctxNow(); if (!ctx || typeof getNoiseBuffer !== 'function') return;
        const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(), at = ctx.currentTime;
        src.buffer = getNoiseBuffer(ctx); src.loop = true; filter.type = 'lowpass';
        filter.frequency.setValueAtTime(low, at); filter.frequency.linearRampToValueAtTime(high, at + len * 0.6); filter.frequency.linearRampToValueAtTime(low, at + len);
        gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume, at + len * 0.4); gain.gain.linearRampToValueAtTime(0.0001, at + len);
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start(at); src.stop(at + len + 0.05);
    }
    // Le chofar : une note tenue, au timbre de corne, qui monte à la fin. `volume` grandit d'un son à l'autre (Exode 19:19).
    function chofar(len, volume) {
        const ctx = ctxNow(); if (!ctx) return;
        const at = ctx.currentTime + 0.02, horn = ctx.createBiquadFilter(), gain = ctx.createGain();
        horn.type = 'bandpass'; horn.frequency.value = 880; horn.Q.value = 1;
        gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume * 0.55, at + 0.2); gain.gain.linearRampToValueAtTime(volume, at + len - 0.5); gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
        horn.connect(gain); gain.connect(ctx.destination);
        [1, 1.005, 2.003].forEach((k, n) => { const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = n === 2 ? 0.25 : 1; o.type = 'sawtooth'; o.frequency.setValueAtTime(220 * k, at); o.frequency.linearRampToValueAtTime(233 * k, at + 0.5); o.frequency.setValueAtTime(233 * k, at + len - 0.9); o.frequency.exponentialRampToValueAtTime(349 * k, at + len - 0.6); o.connect(g); g.connect(horn); o.start(at); o.stop(at + len + 0.05); });
    }
    function chord(list, len, volume) { const ctx = ctxNow(); if (ctx && typeof playNote === 'function') list.forEach((f, k) => playNote(ctx, f, ctx.currentTime + 0.02 + k * 0.12, len, { type: 'sine', volume, attack: len * 0.3 })); }
    function strike() {
        const a = near01(Math.floor(clock * 7)) * 6.283, m = mountAt(); bolt = { at: clock, x: m[0] + Math.cos(a) * 70, z: m[2] + 30 + Math.sin(a) * 45, seed: Math.floor(clock * 10) };
        later(() => { if (roaring()) { sound('playThunderSound'); buzz(20); } }, 350 + 500 * near01(bolt.seed));
    }
    const roaring = () => { const id = idOf(); return !passing && mode === 'play' && (id === 'storm' || id === 'walk' || id === 'lift' || id === 'gift' && since() < C.GIFT[1].at - 0.8); };
    function ambience() {
        if (roaring() && clock > nextBolt) { const early = idOf() === 'storm' ? 1 - smooth(0, 9, since()) : 0; nextBolt = clock + 2.1 + 2.4 * near01(Math.floor(clock * 3)) + 1.6 * early; strike(); }
        if (mode !== 'play' || clock < tune) return;
        const id = idOf(), place = placeOf(scene);
        if (id === 'gift' && since() > C.GIFT[1].at - 1) return;      // le silence
        if (roaring()) { const k = id === 'storm' ? smooth(0, 15, since()) : 1; tune = clock + 5.2; chofar(4.6, 0.05 + 0.17 * k); whoosh(5.5, 0.1 + 0.08 * fx.shake, 45, 190); }
        else { tune = clock + 3.6 + near01(Math.floor(clock)) * 2; whoosh(4, place === 'mara' || place === 'elim' ? 0.016 : 0.012, 180, 560); }
    }

    // --- Les panneaux -----------------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.bar = null; }
    function topBar(extra) {
        const top = el('div', 'mg-top'), mid = el('div', 'kg-mid');
        top.append(button('mg-icon mg-quit', mode === 'title' ? T('quit') : T('chapters'), mode === 'title' ? () => leave() : showTitle));
        if (mode === 'play') {
            const n = chapter().steps.length, steps = el('div', 'mg-steps');
            steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', T('step_aria', { n: Math.min(game.i + 1, n), total: n }));
            for (let k = 0; k < n; k++) { const r = game.results[k]; steps.append(el('i', r ? (r.right ? 'is-right' : 'is-late') : k === game.i ? 'is-now' : '')); }
            mid.append(steps);
        }
        top.append(mid); if (extra) top.append(extra);
        return top;
    }
    function status(text, wrong) { const p = el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), text); p.setAttribute('role', 'status'); return p; }

    // --- Le déroulé --------------------------------------------------------------------------------------------------------------------------------------------------------------
    function loadPrefs() { const p = QuizUI.loadPrefs(PREFS_KEY); return Object.assign({ hero: 'boy' }, p, { done: p && p.done && typeof p.done === 'object' ? p.done : {} }); }
    const save = () => QuizUI.savePrefs(PREFS_KEY, prefs);
    function heroToggle() {
        const row = el('div', 'sg-toggle'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', T('hero_aria'));
        ['boy', 'girl'].forEach(id => { const b = button(prefs.hero === id ? 'is-on' : '', T(id), () => { prefs.hero = id; save(); [...row.children].forEach(n => { n.classList.toggle('is-on', n === b); n.setAttribute('aria-pressed', n === b); }); }); b.setAttribute('aria-pressed', prefs.hero === id); row.append(b); });
        return row;
    }
    function showTitle() {
        clearTimers(); setPins([]);
        mode = 'title'; game = null; passing = null; dark = 0; act = { at: clock }; turn = [0, 0]; lift = 0; bolt = null; prefs = loadPrefs(); sky = S.SKIES[skyGoal = 'fire']; see('title'); settle(true);
        const box = el('div', 'mg-title kg-title'), list = el('div', 'kg-chapters dt-chapters'), first = Math.max(0, C.CHAPTERS.findIndex(c => !(c.id in prefs.done))), row = el('div', 'mg-row sg-options');
        box.append(hebrew('מַתַּן תּוֹרָה', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle'))); row.append(heroToggle()); box.append(row);
        C.CHAPTERS.forEach((c, k) => {
            const b = button('kg-chapter' + (k === first ? ' is-next' : ''), '', () => { wide(); start(k); }), n = prefs.done[c.id];
            b.append(el('span', '', (k + 1) + '. ' + c.name), el('small', '', n === undefined ? c.text : T('score', { n: n, total: C.total(k) })));
            if (n !== undefined) b.classList.add('is-done');
            list.append(b);
        });
        layer(topBar(), box, bottomOf(list));
    }
    function start(k) { clearTimers(); setPins([]); mode = 'play'; game = C.create(k); turn = [0, 0]; through(enter); }
    function through(fn) { passing = fn; setPins([]); layer(); }
    function see(id) {
        const was = scene, v = VIEWS[id] && Object.assign({}, VIEWS[id], tall() ? VIEWS[id].tall : null); cut = placeOf(was) !== placeOf(id) || dark > 0.9; scene = id; turn = [0, 0];
        if (!v) { goal = null; shiftGoal = 0; return; }
        goal = { eye: v.eye.slice(), target: v.target.slice(), fov: v.fov, speed: v.speed || 1.6 }; shiftGoal = v.lift;
    }
    // On entre dans une étape : la vue, le ciel, puis ce qu'on y fait.
    function enter() { const s = step(); act = { at: clock }; lift = 0; bolt = null; nextBolt = clock + 1.4; tune = clock + 0.6; skyGoal = s.sky; see(s.view); if (dark > 0.9 || cut) { sky = S.SKIES[s.sky]; settle(true); } GAMES[s.type](s); }
    function done() { const before = step(); C.next(game); if (game.phase === 'done') { finish(); return; } const s = step(); if (before.sky !== s.sky || placeOf(before.view) !== placeOf(s.view) || JUMP[s.id]) through(enter); else enter(); }
    const JUMP = { naasse: 1, altar: 1, walk: 1, lift: 1, cloud: 1 };
    function reveal() { const s = step(); setPins([]); layer(topBar(), info(s, s.act || T('continue'), done)); }
    function placeStep(s, touched, text) {
        act.set = {}; const spots = act.spots = SPOTS[s.id](), note = extra => layer(topBar(), bottomOf(status(extra || T('do_' + s.id))));
        setPins(spots.map((q, k) => { const p = { k, p: [q[0], floor(q[0], q[1]) + SPOT_H[s.id], q[1]], label: T('touch', { n: k + 1, total: spots.length }) }; p.fn = () => { if (act.set[k] !== undefined) return; act.set[k] = clock; dropPin(p); const n = Object.keys(act.set).length; good(n * 0.5); burst(p.p, 9); touched(k, p.p); if (n < spots.length) { note(text && text(n, k)); return; } note(text && text(n, k)); C.finish(game, 1); later(reveal, 1900); }; return p; }));
        note();
    }
    const GAMES = {
        tell: s => { layer(topBar(), info(s, s.act, () => { C.finish(game, 1); done(); })); if (s.id === 'arrive') later(() => { if (step() === s) see('near'); }, 3800); },
        ask: function again(s, wrong) {
            if (!wrong) game.order = [0, 1, 2].sort(() => Math.random() - 0.5);
            layer(topBar(), question(wrong || s.ask, !!wrong, game.order.map(k => ({ id: k, name: s.choices[k] })), k => {
                if (!C.answer(game, k)) { bad(); again(s, T('not_yet', { hint: s.hint })); return; }
                good(1);
                // La réponse se voit : le bois dans l'eau, les couronnes.
                if (s.id === 'mara') { act.thrown = clock; layer(topBar()); later(() => whoosh(1, 0.08, 500, 1600), 1300); later(reveal, 5200); }
                else if (s.id === 'naasse') { act.crowns = clock; layer(topBar()); chord([523.3, 659.3, 784, 1046.5], 2.6, 0.05); later(reveal, 5200); }
                else reveal();
            }));
        },
        gather: s => {
            const begin = text => {
                act.gather = { left: C.MANNA.time, got: 0, hero: [0, MANNA + 9, 0, 0.08], goal: null };
                const spots = SPOTS.manna(), paint = (note, wrong) => { const bar = el('div', 'kg-bar'), fill = el('i'); bar.append(fill); bar.setAttribute('aria-hidden', 'true'); layer(topBar(), bottomOf(status(note, wrong), bar)); ui.bar = fill; };
                setPins(spots.map((q, k) => { const p = { k, p: [q[0], floor(q[0], q[1]) + SPOT_H.manna, q[1]], label: T('pick') }; p.fn = () => { const m = act.gather; if (!m || m.over) return; m.got++; m.goal = [q[0], q[1] + 1.3]; good(m.got * 0.5); burst(p.p, 8, true); dropPin(p); if (m.got < C.MANNA.need) { paint(T('manna_more', { n: m.got, total: C.MANNA.need })); return; } m.over = true; C.finish(game, act.melted ? 0 : 1); layer(topBar(), bottomOf(status(T('manna_done')))); later(reveal, 1700); }; return p; }));
                paint(text, !!act.melted);
            };
            act.again = () => { act.melted = true; bad(); begin(T('manna_melted')); };
            begin(T('do_manna'));
        },
        place: s => {
            if (s.id === 'altar') placeStep(s, () => {}, (n, k) => C.TRIBES[k].name + ' · ' + C.TRIBES[k].he);
            else if (s.id === 'wake') { act.hero = [1, 82, 0, 0.08]; placeStep(s, (k, p) => { act.goal = [p[0] + 2.5, p[2] + 6]; }, n => (n < s.count ? T('wake_more', { n: s.count - n }) : T('wake_done'))); }
            else placeStep(s, () => {}, n => T('bounds_more', { n, total: s.count }));
        },
        watch: s => {
            layer(topBar(button('mg-icon', T('skip'), () => { clearTimers(); act.at = Math.min(act.at, clock - s.last); show(); })));
            const show = () => { if (step() !== s || game.phase !== 'do') return; C.finish(game, 1); reveal(); };
            if (s.id === 'storm') { whoosh(8, 0.09, 120, 700); later(() => see('close'), 8500); }
            if (s.id === 'lift') { whoosh(9, 0.2, 35, 150); later(() => see('under'), 4200); later(() => { whoosh(7, 0.16, 35, 140); buzz(60); }, 5000); }
            if (s.id === 'cloud') later(() => see('climb'), 3000);
            later(show, s.last * 1000);
        },
        // On avance tant que l'on appuie. Un simple « clic » du clavier ou d'un lecteur d'écran fait marcher tout seul.
        walk: () => {
            act.walk = { z: 62, v: 0, on: false, step: 0 };
            const b = button('mg-btn kg-big', T('forward'), e => { if (!e.detail) act.walk.auto = true; }), hold = on => e => { if (e.type === 'pointerdown') b.setPointerCapture(e.pointerId); act.walk.on = on; };
            b.addEventListener('pointerdown', hold(true)); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, hold(false)));
            layer(topBar(), bottomOf(status(T('do_walk')), b)); b.focus({ preventScroll: true });
        },
        // La longue scène, sans rien à faire que regarder et lire ; « Passer » mène à la fin.
        gift: () => { act.part = -1; act.gift = true; giftPart(); },
        ten: () => { act.ten = C.ten(); tenCards(); }
    };
    function giftPart() {
        const k = C.giftAt(since()), g = C.GIFT[k]; if (k === act.part) return; act.part = k; act.partAt = clock;
        const line = el('div', 'dt-caption'), p = el('p', '', g.text); p.setAttribute('role', 'status'); line.append(p, el('small', '', g.ref));
        layer(topBar(button('mg-icon', T('skip'), endGift)), bottomOf(line));
        if (g.kind === 'fire') { whoosh(9, 0.24, 40, 260); chofar(6.2, 0.26); }
        if (g.kind === 'all') { see('letters'); chord([130.8, 196, 261.6, 392], 5, 0.05); }
        if (g.kind === 'word') chord(k === 3 ? [130.8, 196, 329.6] : [146.8, 220, 370], 6, 0.045);
        if (g.kind === 'voices') { see('faces'); chord([261.6, 329.6, 392, 523.3], 6, 0.04); }
    }
    function endGift() { if (!act.gift) return; act.gift = false; act.ended = true; C.finish(game, 1); if (scene !== 'faces') see('faces'); reveal(); }

    // Les deux Tables, carrées (Bava Batra 14a) : la première à droite, comme on lit l'hébreu.
    function tenCards(wrong) {
        const g = act.ten, tables = el('div', 'dt-tables'); tables.dir = 'rtl';
        [0, 5].forEach(first => { const one = el('ol', 'dt-table'); for (let k = first; k < first + 5; k++) { const li = el('li', k === g.k ? 'is-now' : ''); if (k < g.k) { const he = hebrew(C.TEN[k].he); if (k === g.k - 1 && !wrong) he.classList.add('is-new'); li.append(he); } else li.append(document.createTextNode('\u00a0')); one.append(li); } tables.append(one); });
        tables.setAttribute('aria-hidden', 'true');
        if (g.k >= C.TEN.length) { layer(topBar(), tables); return; }
        if (!wrong) g.cards = C.tenCards(g.k);
        const ask = question(wrong || (g.k ? T('ten_next', { n: g.k + 1 }) : T('ten_first')), !!wrong, g.cards.map(k => ({ id: k, he: C.TEN[k].he, name: C.TEN[k].name })), k => {
            if (!C.tenPick(g, k)) { bad(); tenCards(T('not_yet', { hint: C.TEN[g.k].hint })); return; }
            good(g.k * 0.6); tenCards();
            if (g.k >= C.TEN.length) { sound('playVictorySound'); C.finish(game, g.right); later(reveal, 1800); }
        });
        layer(topBar(), tables, ask);
    }

    function finish() {
        const k = game.chapter, n = C.score(game), all = C.total(k), gain = progressRecord('sinaigame', n * 100, all * 100), id = chapter().id, lastOne = k === C.CHAPTERS.length - 1;
        prefs.done[id] = Math.max(n, prefs.done[id] || 0); save(); mode = 'end'; sound('playVictorySound');
        const box = el('div', 'mg-verse'), row = el('div', 'mg-row');
        if (lastOne) box.append(hebrew('תּוֹרָה צִוָּה לָנוּ מֹשֶׁה', 'p'), el('p', '', T('verse')));
        box.append(el('p', '', T('end_' + id)), el('p', '', T(n > 1 ? 'found_many' : 'found_one', { n, total: all })));
        if (gain) box.append(el('p', 'mg-gain', gain));
        row.append(lastOne ? button('mg-btn', T('chapters'), showTitle) : button('mg-btn', T('next', { name: C.CHAPTERS[k + 1].name }), () => start(k + 1)), button('mg-btn is-quiet', T('replay'), () => start(k)));
        box.append(row); layer(topBar(), bottomOf(box));
    }

    // --- Une image ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function burst(p, n, white) { for (let k = 0; k < n; k++) { const a = k * 2.399, u = near01(k + clock); sparks.push({ at: clock, p: p.slice(), white, v: [Math.cos(a) * (1.5 + 2 * u), 2 + 3 * u, Math.sin(a) * (1.5 + 2 * u)] }); } }
    // Ce que la montagne et le ciel doivent montrer maintenant.
    function wanted() {
        const id = idOf(), u = since();
        if (!game) return { burn: 0.95, cloud: 1, shake: 0, column: 0.6, halo: 0.6 };
        if (id === 'storm') return { burn: 0.12 + 0.6 * smooth(6, 16, u), cloud: smooth(0, 6, u), shake: 0.8 * smooth(5, 10, u), column: 0, halo: 0 };
        if (id === 'walk') return { burn: 0.75, cloud: 1, shake: 0.5, column: 0, halo: 0.1 };
        if (id === 'lift') return { burn: 0.85, cloud: 1, shake: 1 - 0.75 * smooth(9, 12, u), column: 0, halo: 0.1 };
        if (id === 'gift') { const kind = act.ended ? 'voices' : C.GIFT[C.giftAt(u)].kind; return { burn: 1, cloud: 1, shake: kind === 'fire' ? 0.8 : 0, column: kind === 'fire' ? smooth(0.5, 6, u) : 0.85, halo: kind === 'fire' ? 0.5 + 0.5 * smooth(2, 7, u) : kind === 'hush' ? 0.8 : 1.25 }; }
        if (id === 'far') return { burn: 1, cloud: 1, shake: 0.3, column: 0.9, halo: 0.8 };
        if (id === 'ten' || id === 'cloud') return { burn: id === 'ten' ? 0.3 : 0, cloud: 1, shake: 0, column: 0, halo: 0.2 };
        if (id === 'angels') return { burn: 0, cloud: 1, shake: 0, column: 0, halo: 1.5 };
        if (id === 'today') return { burn: 0, cloud: 0.35, shake: 0, column: 0, halo: 0.25 };
        return { burn: 0, cloud: 0, shake: 0, column: 0, halo: 0 };
    }
    function settle(now, dt) { const w = wanted(); Object.keys(w).forEach(k => { fx[k] = now ? w[k] : fx[k] + (w[k] - fx[k]) * near(1.6, dt); }); }
    function stepTo(h, goalAt, dt) { if (!goalAt) return; const dx = goalAt[0] - h[0], dz = goalAt[1] - h[1], d = Math.hypot(dx, dz), v = Math.min(d, 13 * dt); if (d < 0.15) { h[2] = turnBy(h[2], 0, near(4, dt)); h[3] = 0.08; return; } h[0] += dx / d * v; h[1] += dz / d * v; h[2] = turnBy(h[2], Math.atan2(dx, -dz), near(12, dt)); h[3] = 0.6; }
    function tick(dt) {
        dark = clamp(dark + (passing ? dt : -dt) / 0.4, 0, 1);
        if (passing && dark === 1) { const go = passing; passing = null; go(); }
        ring();
        const id = idOf(), waiting = ui.turn && !ui.turn.hidden, u = since();
        // Tout se tait : le monde se fige, puis reprend très doucement pendant que les paroles sont dites.
        const pace = id === 'gift' ? (act.ended ? 1 : u < C.GIFT[1].at ? 1 : u < C.GIFT[2].at ? 1 - 0.985 * smooth(8, 9, u) : u < C.GIFT[5].at ? 0.12 : 0.6) : 1;
        life += dt * pace;
        settle(false, dt); sky = S.blend(sky, S.SKIES[skyGoal], near(1.2, dt));
        if (id === 'lift') lift = smooth(1.5, 10, u);
        if (id === 'gift' && act.gift) { if (u >= C.GIFT_END) endGift(); else giftPart(); }
        const m = act.gather;
        if (m) { if (!m.over && !waiting && !passing) { m.left -= dt; if (ui.bar) { ui.bar.style.transform = 'scaleX(' + clamp(m.left / C.MANNA.time, 0, 1).toFixed(3) + ')'; ui.bar.classList.toggle('is-low', m.left < 7); } if (m.left <= 0) act.again(); } stepTo(m.hero, m.goal, dt); }
        if (act.hero) stepTo(act.hero, act.goal, dt);
        const w = act.walk;
        if (w && !w.over) { w.v += ((w.on || w.auto ? 10.5 : 0) - w.v) * near(4, dt); w.z -= w.v * dt; w.step += w.v * dt * 0.75; if (w.z < -48) { w.over = true; w.v = 0; C.finish(game, 1); later(reveal, 700); layer(topBar()); } }
        sparks = sparks.filter(q => clock - q.at < 0.9);
    }
    const climber = at => { const u = smooth(0.6, 13, at); return [3.4 * Math.sin(u * 7) * (1 - u), mix(-74, -136, u), u]; };      // Moché sur la pente
    function camera(dt) {
        const t2 = tall(), aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight); let g = goal, k = cut ? 1 : near(goal ? goal.speed : 3, dt);
        if (scene === 'title') { const a = 0.14 * Math.sin(clock * 0.11); g = { eye: [9 + 30 * a, 7, 2], target: [24 - 30 * a, 58, -160], fov: 56 }; k = 1; }
        else if (scene === 'walk' && act.walk) { const z = act.walk.z, q = smooth(62, -48, z); g = { eye: [3.6, 6.4, z + 12.5], target: [0, mix(20, 34, q), z - 60], fov: 56 }; k = cut ? 1 : near(6, dt); }
        else if (scene === 'climb') { const [x, z] = climber(since()), y = S.sinaiY(x, z); g = { eye: [x * 0.5 + 3, Math.max(y + 7, S.sinaiY(x * 0.5 + 3, z + 17) + 5), z + 17], target: [x * 0.7 - 0.5, y + 5.5, z - 12], fov: 52 }; k = cut ? 1 : near(3, dt); }
        cam.eye = V.mix(cam.eye, g.eye, k); cam.target = V.mix(cam.target, g.target, k); cam.fov += (g.fov - cam.fov) * k; cut = false;
        const eye = cam.eye.slice(), quake = calm() ? 0 : 0.05 * fx.shake * (placeOf(scene) === 'sinai' ? 1 : 0); eye[1] = Math.max(eye[1], placeOf(scene) === 'heaven' ? 0 : floor(eye[0], eye[2]) + 1.4) + quake * Math.sin(life * 29); eye[0] += quake * Math.sin(life * 23 + 2);
        const d = V.sub(cam.target, eye), c = Math.cos(turn[0]), q = Math.sin(turn[0]), target = V.add(eye, [d[0] * c - d[2] * q, d[1] + turn[1] * V.len(d), d[0] * q + d[2] * c]);
        shift += (shiftGoal * (t2 ? 1.25 : 1) - shift) * (k === 1 ? 1 : near(2, dt));
        return { eye, target, fov: 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * clamp(1.35 / aspect, 1, 1.9)), near: 0.25, shift };
    }
    // Les lettres de feu : on dessine le mot sur une image cachée, et on garde des points régulièrement espacés.
    function pointsOf(word) {
        if (letters[word]) return letters[word];
        const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 900; c.height = 260;
        g.font = "700 190px 'Frank Ruhl Libre', 'Times New Roman', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(word, 450, 130);
        const data = g.getImageData(0, 0, 900, 260).data; let gap = 6, out = [];
        const sample = () => { out = []; for (let y = 0; y < 260; y += gap) for (let x = (y / gap) % 2 ? gap / 2 : 0; x < 900; x += gap) if (data[(Math.floor(y) * 900 + Math.floor(x)) * 4 + 3] > 120) out.push([(x - 450) / 190, (130 - y) / 190]); };
        for (sample(); out.length > 400; sample()) gap += 0.5;
        out.gap = gap / 190;
        return document.fonts && document.fonts.check("700 190px 'Frank Ruhl Libre'", word) ? (letters[word] = out) : out;
    }
    const ORIGIN = [0, 91, -100];
    function speech(puffs) {
        const g = C.GIFT[act.part], u = clock - act.partAt; if (!g || act.ended) return;
        const swirl = (k, r, time) => { const a = k * 2.399 + time * (1.1 + near01(k)), h = near01(k + 7) * 2 - 1, q = Math.sqrt(1 - h * h) * r * (0.75 + 0.4 * near01(k + 3)); return [ORIGIN[0] + Math.cos(a) * q * 1.5, ORIGIN[1] + h * r * 0.62, ORIGIN[2] + Math.sin(a) * q]; };
        const add = (p, size, a, k, hot) => puffs.push([p[0], p[1], p[2], size, 2.3, 1.02 + 0.35 * hot, 0.22 + 0.3 * hot, a, 3, k * 0.1]);
        if (g.kind === 'all') { const grow = smooth(0, 1.2, u), fall = smooth(7.2, 9, u); for (let k = 0; k < 340; k++) add(swirl(k, mix(4, 40, grow) * (1 - 0.8 * fall), u), 1.5 + 1.1 * near01(k), 0.85 * grow, k, near01(k + 5)); }
        if (g.kind === 'word') {
            const list = pointsOf(g.word), size = Math.min(33, 100 / Math.max(1, list.reduce((n, p) => Math.max(n, Math.abs(p[0])), 0) * 2) * (tall() ? 0.62 : 1)), end = (C.GIFT[act.part + 1].at - g.at);
            list.forEach((p, k) => {
                const late = 0.9 * near01(k), on = smooth(late, late + 1.5, u), off = smooth(end - 1.9 + 0.7 * near01(k + 2), end - 0.4, u), from = swirl(k, 34, u), to = [ORIGIN[0] + p[0] * size + 0.12 * Math.sin(clock * 3 + k), ORIGIN[1] + p[1] * size + 0.14 * Math.sin(clock * 4.1 + k * 2), ORIGIN[2]];
                const down = [(near01(k + 4) - 0.5) * 110, 5 + 4 * near01(k + 6), -60 + 60 * near01(k + 8)], q = V.mix(V.mix(from, to, on), down, off * off);
                add(q, list.gap * size * 1.5, (0.35 + 0.6 * on) * (1 - 0.5 * off), k, 0.25 + 0.3 * Math.sin(clock * 5 + k));
            });
        }
        // Les voix que l'on voit : des ondes de lumière qui passent au-dessus du peuple.
        if (g.kind === 'voices') for (let n = 0; n < 3; n++) { const a = (u / 5 + n / 3) % 1, r = 20 + a * 130, fade = Math.sin(a * Math.PI) * smooth(0, 1.5, u); for (let k = 0; k < 170; k++) { const b = Math.PI * (k + 0.5) / 170; add([Math.cos(b) * r, 10 + 4 * Math.sin(k * 0.13 + u * 2 + n) + 7 * a + (k % 2 ? 1.6 : 0), -92 + Math.sin(b) * r], 3.2 + 3.6 * a, 0.24 * fade, k, 0.5); } }
    }
    function clouds(puffs, m) {
        const top = [m[0], m[1] + S.HIGH, m[2]], id = idOf(), path = id === 'cloud';
        if (fx.cloud > 0.02) {
            for (let k = 0; k < 84; k++) {
                const a = k * 2.399 + life * 0.035, r = 16 + 78 * Math.sqrt(near01(k + 4)), y = top[1] - 6 - 0.42 * r * near01(k + 8) + 20 * near01(k + 12) * (1 - r / 110), x = top[0] + Math.cos(a) * r;
                if (path && Math.abs(x) < 15 && Math.sin(a) > 0) continue;      // le sentier
                puffs.push([x, y + 1.5 * Math.sin(life * 0.5 + k), top[2] + Math.sin(a) * r, 19 + 15 * near01(k + 16), 1, 1, 1, 0.8 * fx.cloud, 2, k * 0.173]);
            }
            // La nuée est aussi devant lui, et s’écarte à mesure qu’il avance.
            if (path) for (let k = 0; k < 60; k++) {
                const at = climber(since()), x = (near01(k + 71) - 0.5) * 34, z = -80 - 80 * near01(k + 83), ahead = at[1] - z;
                if (ahead < 9) continue;
                puffs.push([x, S.sinaiY(x, z) + 3 + 8 * near01(k + 95), z, 10 + 9 * near01(k + 37), 1, 1, 1, 0.8 * smooth(9, 24, ahead) * smooth(0, 3, since()), 2, k * 0.173]);
            }
            // La nuée descend sur les pentes et ne s’ouvre que devant Moché (Exode 24:15-18 ; Yoma 4b).
            if (path) for (let k = 0; k < 170; k++) {
                const side = k % 2 ? 1 : -1, x = side * (12 + 60 * Math.pow(near01(k + 21), 1.5)) + 3 * Math.sin(life * 0.3 + k), z = 100 - 96 * near01(k + 33), y = S.sinaiY(S.MOUNT[0] + x, S.MOUNT[1] + z);
                if (y < 3) continue;
                puffs.push([m[0] + x, y + 3 + 7 * near01(k + 45), m[2] + z + 4, 11 + 12 * near01(k + 57), 1, 1, 1, 0.75 * smooth(0, 3, since()), 2, k * 0.173]);
            }
            // La fumée « comme celle d'une fournaise » (Exode 19:18).
            if (fx.burn > 0.1) for (let k = 0; k < 34; k++) { const a = (life * (0.05 + 0.03 * near01(k)) + near01(k + 40)) % 1, b = k * 2.399; puffs.push([top[0] + Math.cos(b) * (14 + 40 * a) + 24 * a, top[1] - 10 + 130 * a, top[2] + Math.sin(b) * (14 + 34 * a), 15 + 38 * a, 0.62, 0.42, 0.36, 0.42 * fx.burn * Math.sin(Math.min(1, a * 1.15) * Math.PI), 0, k * 0.23]); }
        }
        if (fx.burn > 0.2) for (let k = 0; k < 46; k++) { const b = k * 2.399, r = 7 + 34 * Math.sqrt(near01(k + 90)), x = Math.cos(b) * r, z = Math.sin(b) * r, h = S.sinaiY(S.MOUNT[0] + x, S.MOUNT[1] + z), s = (9 + 9 * near01(k + 60)) * fx.burn * (1 - 0.75 * speak); puffs.push([m[0] + x, m[1] + h + s * 0.62, m[2] + z, s, 1.5, 1.05, 0.8, 0.8 * fx.burn, 1, k * 0.37]); }
        if (fx.column > 0.02) {
            puffs.push(...S.pillar(top[0], top[1] - 14, top[2], 34, life).map(p => { p[7] *= fx.column * 0.9 * (1 - 0.85 * speak); return p; }));
            for (let k = 0; k < 26; k++) puffs.push([top[0] + 3 * Math.sin(k + life), top[1] + k * 17 * fx.column, top[2], 34 + k * 1.1, 0.75, 0.3, 0.08, 0.5 * fx.column * (1 - 0.8 * speak) * (1 - k / 30), 3, 0]);
        }
    }
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000), word = act.gift && !act.ended && (C.GIFT[act.part] || {}).kind === 'word'; clock += dt; frames++;
        speak += ((word ? 1 : 0) - speak) * near(1.6, dt);      // la nuée s’assombrit derrière les lettres de feu
        tick(dt); ambience();
        const c = camera(dt), fwd = V.norm(V.sub(c.target, c.eye)), place = placeOf(scene), id = idOf(), players = [];
        cast((...p) => players.push(p), c.eye);
        const focus = V.mix(c.eye, c.target, 0), reach = place === 'sinai' ? 24 : 22, flat = V.norm([fwd[0], 0, fwd[2]]), size = scene === 'arrive' || scene === 'bounds' || scene === 'far' || scene === 'peaks' ? 46 : 32, center = [focus[0] + flat[0] * reach, 0, focus[2] + flat[2] * reach].map(v => Math.round(v / 2) * 2);
        if (place === 'heaven') center[1] = SKY;
        const flash = bolt && !calm() ? Math.max(0, 1 - (clock - bolt.at) / 0.4) : 0, sunC = V.add(sky.sunC, V.mul([1.5, 1.6, 2.1], flash * flash));
        exposure += (sky.exp - exposure) * (dark > 0.9 ? 1 : near(3, dt));
        const parts = [], m = mountAt(), back = fwd[2] > 0.3 ? 1 : 0;
        if (place !== 'heaven') parts.push({ mesh: land, t: 9, mode: 1, place: [0, 0, Math.round(c.eye[2] / S.STEP) * S.STEP, back], noShadow: true });
        if (place === 'sinai') { parts.push({ mesh: forms.peaks, t: 9, place: [0, 0, -40, 0], noShadow: true }); if (!back) parts.push({ mesh: forms.sinai, t: 9, place: [m[0], m[1], m[2], 0], noShadow: true }); }
        else if (place !== 'heaven') parts.push({ mesh: forms.hills, t: 9, place: [0, 0, (place === 'mara' ? MARA : place === 'elim' ? ELIM : MANNA) - 10, place === 'mara' ? 0 : 2], noShadow: true });
        players.forEach(([form, x, y, z, yaw, scale, gait, kind]) => {
            const q = V.sub([x, y + 1.5, z], c.eye), d = V.len(q), big = kind === 3 || form[0] === 't' || form === 'bird', shade = Math.hypot(x - center[0], z - center[2]) < size + (big ? 8 : 0);
            if (d > (big ? 340 : 170) || V.dot(q, fwd) < (big ? -9 : -4) && !shade) return;
            parts.push({ mesh: forms[form], t: 9, mode: kind || 0, place: [x, y, z, yaw], gait: [gait ? gait[0] : 0, gait ? gait[1] : 0, scale || 1, 0], noShadow: !shade || d > 95 || form === 'crown' });
        });
        const puffs = [];
        if (place === 'sinai' && !back) clouds(puffs, m);
        if (act.gift) speech(puffs);
        if (bolt && clock - bolt.at < 0.3) { let x = bolt.x + 26, y = 260; for (let k = 0; k < 40; k++) { const q = k / 40, j = near01(bolt.seed + Math.floor(k / 3)) - 0.5; x += (bolt.x - x) * 0.08 + j * 5; y = mix(260, m[1] + 74, q); puffs.push([x, y, bolt.z, 3.2 - q, 1.6, 1.8, 2.6, 1 - (clock - bolt.at) / 0.3, 3, 0]); } }
        // La poussière et les cailloux qui tombent quand la montagne se soulève.
        if (id === 'lift') { const on = smooth(1.5, 3, since()) * (1 - 0.7 * smooth(10, 14, since())); for (let k = 0; k < 46; k++) { const a = (life * (0.25 + 0.15 * near01(k)) + near01(k + 9)) % 1, x = (near01(k + 3) - 0.5) * 130, z = mix(-120, -34, near01(k + 5)); puffs.push([x, mix(m[1] + 6, 1, a), z, 2.5 + 6 * a, 0.75, 0.55, 0.4, 0.3 * on * Math.sin(a * Math.PI), 0, k * 0.29]); } }
        // Le feu de quelques lampes dans le camp endormi ; la rosée du matin ; au ciel, la nuée tout autour.
        if (id === 'wake') spotsOf('wake').forEach((p, k) => { if (act.set && act.set[k] !== undefined) puffs.push([p[0] + 1, floor(p[0], p[1]) + 2.4, p[1] + 3.2, 6, 1, 0.5, 0.16, 0.5 * smooth(0, 1, clock - act.set[k]), 3, 0], [p[0] + 1, floor(p[0], p[1]) + 2.4, p[1] + 3.4, 0.7, 1, 1, 1, 0.9, 1, k]); });
        if (place === 'heaven') for (let k = 0; k < 150; k++) { const a = k * 2.399 + life * 0.02, r = 5 + 60 * Math.sqrt(k / 150), y = SKY - 4.6 + (r > 26 ? 17 * near01(k) * near01(k + 50) * (r - 26) / 34 : 0); if (Math.sin(a) * r > -2 && r > 9) continue; puffs.push([Math.cos(a) * r * 1.3, y + 0.5 * Math.sin(life * 0.4 + k), Math.sin(a) * r - 6, 5 + 6 * near01(k + 5) + r * 0.09, 1, 1, 1, 0.75, 2, k * 0.173]); }
        // Toutes les générations : des lumières qui se joignent au peuple.
        if (id === 'today') for (let k = 0; k < 170; k++) { const a = (life * 0.03 + near01(k)) % 1, x = (near01(k + 11) - 0.5) * 120, z = -72 + 74 * near01(k + 23); puffs.push([x + 2 * Math.sin(life * 0.4 + k), 5 + 26 * near01(k + 31) + 4 * a, z, 0.55 + 0.4 * near01(k + 41), 1.8, 1.35, 0.7, 0.75 * Math.sin(a * Math.PI) * smooth(0, 3, since()), 3, 0]); }
        if (act.crowns !== undefined && scene === 'crowns') for (let k = 0; k < 40; k++) { const a = ((clock - act.crowns) * 0.25 + near01(k)) % 1; puffs.push([(near01(k + 3) - 0.5) * 26, 14 - 10 * a, -44 + 12 * near01(k + 6), 0.35, 1.8, 1.3, 0.6, Math.sin(a * Math.PI) * 0.8, 3, 0]); }
        sparks.forEach(q => { const a = clock - q.at, f = 1 - a / 0.9; puffs.push([q.p[0] + q.v[0] * a, q.p[1] + q.v[1] * a - 5 * a * a, q.p[2] + q.v[2] * a, 0.4 * f + 0.12, q.white ? 1.2 : 1.7, 1.2, q.white ? 1.2 : 0.4, f, 3, 0]); });
        const glory = place === 'heaven' ? [0, 0.16, -1] : V.sub([m[0], m[1] + S.HIGH + 34, m[2]], c.eye), flick = 1 + 0.06 * Math.sin(life * 9) + 0.04 * Math.sin(life * 15.3);
        const green = place === 'elim' ? [0, ELIM - 14, 62, 1] : place === 'sinai' ? [S.MOUNT[0], S.MOUNT[1], 190, 0.8 * (1 - lift)] : [0, 0, 1, 0], camped = id === 'wake';
        vp = engine.frame({
            ms, camera: c, parts, puffs, shadows: center.join() !== snap || frames % 2 === 0, light: { dir: V.norm(sky.sun), center, size, reach: 160 },
            uniforms: {
                uSun: V.norm(sky.sun), uSunC: sunC, uZen: sky.zen, uHor: sky.hor, uGnd: sky.gnd, uTime: life, uNight: sky.night, uStorm: sky.storm, uBlaze: sky.blaze * (1 - 0.88 * speak), uFog: place === 'sinai' ? 0.00125 : 0.0028,
                uHalo: V.norm(glory).concat(fx.halo * (place === 'sinai' && back ? 0 : 1)), uHaloC: place === 'heaven' ? [1.9, 1.35, 0.7] : id === 'today' ? [1.2, 0.85, 0.5] : [2, 0.9, 0.32],
                uFireP: camped ? [-1, 7, 66, 0.004] : [m[0], m[1] + (lift > 0.3 ? 34 : S.HIGH + 6), m[2], lift > 0.3 ? 0.0005 : 0.00006], uFireC: camped ? V.mul([1.9, 0.9, 0.3], Object.keys(act.set || {}).length / 6) : V.mul([4.6, 2, 0.7], (fx.burn * 0.62 + fx.column * 0.6) * (place === 'sinai' ? flick : 0)),
                uBurn: fx.burn * flick, uSweet: act.thrown === undefined ? (place === 'mara' ? 0 : 1) : smooth(1.4, 4.6, clock - act.thrown), uFrost: place === 'manna' ? clamp(act.gather ? act.gather.left / C.MANNA.time : 1, 0, 1) : 0,
                uUnder: [m[0], m[2], 124, 0.82 * smooth(0.1, 0.8, lift)], uGreen: green, uLampP: [0, 0, 0], uLampC: [0, 0, 0], uPillarC: [0, 0, 0], uKippur: 0, uSmoke: 0
            },
            post: { cut: 1.15, uniforms: { uExposure: exposure * (1 - dark), uBloom: 0.13 + 0.05 * sky.blaze, uFlash: 0.1 * flash * flash } }
        });
        snap = center.join();
        const w = canvas.clientWidth, h = canvas.clientHeight;
        pins.forEach(n => { const q = passing ? null : Gl3d.project(vp, n.p), ok = !!q; if (ok) { q[0] = clamp(q[0], 30 / w, 1 - 30 / w); q[1] = clamp(q[1], 0.2, 0.84); } n.node.style.visibility = ok ? '' : 'hidden'; if (ok) n.node.style.transform = 'translate(' + (q[0] * w).toFixed(1) + 'px,' + (q[1] * h).toFixed(1) + 'px) translate(-50%,-50%)'; });
    }
    function loop(now) {
        if (!running) return;
        if (!root.getClientRects().length) { pause(); return; }   // un autre écran a pris la place
        requestAnimationFrame(loop);
        const ms = last ? now - last : 16; last = now;
        if (!engine.lost()) draw(ms);
    }
    function resume() { if (running || !engine || !ui.ready || !root.getClientRects().length) return; running = true; last = 0; requestAnimationFrame(loop); }
    function pause() { running = false; }

    // --- Le montage --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; if (goal) turn = [clamp(turn[0] - dx / canvas.clientHeight * 1.2, -0.9, 0.9), clamp(turn[1] + dy / canvas.clientHeight * 0.8, -0.35, 0.6)]; });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    let leave = () => {}, onLeft = null, wired = false;
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        new MutationObserver(() => root && resume()).observe(root, { attributes: true, attributeFilter: ['class'] });
    }
    function open(node, onLeave) {
        close();
        root = node; onLeft = onLeave; leave = () => { close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true');
        ui = { pins: el('div', 'dt-pins'), layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')), turn: turnHint(T('turn')) };
        root.replaceChildren(canvas, ui.pins, ui.layer, ui.turn, ui.veil);
        if (!wired) { wired = true; wire(); }
        if (document.fonts) document.fonts.load("700 190px 'Frank Ruhl Libre'", 'אנכי לא יהיה').catch(() => {});
        const mine = canvas;
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique.
    function close() {
        if (!root) return;
        pause(); clearTimers(); pins = []; mode = 'title'; game = null; passing = null; act = {}; sparks = []; letters = {};
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = land = null; forms = {};
        if (lose) lose.loseContext();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        root.replaceChildren(); root = null;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) {
            const row = el('div', 'mg-row'); row.append(button('mg-btn', T('flat'), () => { close(); openExodusGame(); }), button('mg-btn is-quiet mg-quit', T('quit'), () => leave()));
            ui.veil.replaceChildren(el('p', '', T('unsupported')), row); ui.veil.classList.add('is-end'); return;
        }
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(root, onLeft); });
        const work = [() => { land = engine.upload(S.land()); }].concat(Object.keys(S.FORMS).map(id => () => { forms[id] = engine.upload(S.FORMS[id]()); }));
        const next = () => {
            if (canvas !== mine) return;
            const job = work.shift(); if (job) { job(); setTimeout(next, 0); return; }
            clock = life = 0; tune = 0; shift = 0; cam = { eye: [0, 0, 0], target: [0, 0, -1], fov: 56 }; ui.ready = true;
            touch(); showTitle(); resume();
            const veil = ui.veil; setTimeout(() => veil.classList.add('is-off'), 200);
        };
        next();
    }

    // `debug` sert aux essais : avancer d'une image à la fois, aller à une étape, regarder l'état.
    // `chofar` et `whoosh` : aussi pour le Sinaï de « La roue de l'année ».
    return { open, close, chofar, whoosh, debug: { draw, start, showTitle, pause, resume, jump: (k, id) => { start(k); passing = null; while (C.step(game).id !== id) { C.finish(game, 1); C.next(game); } dark = 1; enter(); }, info: () => ({ mode, game, scene, act, clock, life, dark, passing: !!passing, pins, fx, lift, sky, cam, quality: engine && engine.quality }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js).
function openSinaiGame(fromScreen) {
    showScreen('screen-sinaigame', 'forward');
    SinaiGame.open(document.getElementById('screen-sinaigame'), () => gamesBackTo(fromScreen || 'screen-main'));
}
