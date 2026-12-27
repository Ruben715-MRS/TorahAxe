// =========================================================================
// === « LA MER S'OUVRE » : LE JEU EN 3D (onglet « Jouer ») ===
// =========================================================================
// Les étapes, les versets et les règles sont dans js/seaGameCore.js (avec les sources), les formes et la lumière dans js/seaGameScene.js, le rendu dans js/gl3d.js. Ici : les vues, le
// peuple, la course entre les murs d'eau, les gestes et les sons. Monté à l'ouverture (`open`), démonté en sortant (`close`).
// Les textes des boutons : ui/fr.json (seagame) ; en anglais, ui/en.js et ui/en-jeux.js (seaGame). Sans 3D sur ce téléphone, on propose « Sortie d’Égypte », la même scène en 2D.
const SeaGame = (function () {
    'use strict';
    const C = SeaGameCore, S = SeaGameScene, V = Gl3d.V;
    const { el, button, hebrew, sound, buzz, wide, turnHint } = MishkanGame.ui, { bottomOf, info, question, clamp, mix, smooth, near, note } = AliyaGame.ui;
    const PREFS_KEY = 'torahaxe_seagame_prefs_v1', LANE = 6, FAR = -1e5, OPEN = 1e4;
    const T = (key, vars) => t('seagame.' + key, vars);

    let root, canvas, engine, forms = {}, meshes = {}, ui = {};
    let mode = 'title', game = null, race = null, clock = 0, last = 0, running = false, frames = 0;
    let scene = 'title', cam, goal = null, turn = [0, 0], cut = true, dark = 0, passing = null, shift = 0, shiftGoal = 0, vp = null, snap = '', exposure = 0.7, tune = 0, beatAt = 0;
    // La mer : ouverte jusqu'où (`open`), où est l'autre rive (`end`), le vent, le niveau de l'eau ; et l'heure (S.light : -1 l'arrivée, de jour ; 0 la nuit ; 1 la traversée ; 3 l'aube ; 4 le matin).
    let sea = { open: OPEN, end: FAR, wind: 0, level: 0, shut: OPEN }, hour = 1;
    const HOUR = { day: -1, night: 0, morning: 3.9 };
    let me = { x: 0, z: 0, lane: 0, v: 0, step: 0, hop: -9, y: 0, jump: -9, want: -9, hurt: -9 }, crowd = [], words = [], sparks = [], prefs = { done: {} };
    let act = {};              // l'étape en cours : `at` (son début), `wade`, `song`, `landing` (depuis quand l'autre rive est en vue), `hit` (le dernier coup de tambourin)
    // Ce qui doit arriver plus tard suit l'horloge du jeu : quand il est en pause, tout attend.
    let timers = [];
    function later(fn, ms) { timers.push({ at: clock + ms / 1000, fn }); }
    function clearTimers() { timers = []; }
    function ring() { const due = timers.filter(q => q.at <= clock); timers = timers.filter(q => q.at > clock); due.forEach(q => q.fn()); }
    const step = () => (game ? C.step(game) : null), chapter = () => C.CHAPTERS[game.chapter], floor = (x, z) => S.ground(x, z, sea.end);
    const beach = () => sea.end - 46;      // où l'on chante, sur l'autre rive

    // --- Les vues ---------------------------------------------------------------------------------------------------------------------------------------------------
    const SHORE_END = -900;
    const VIEWS = {
        camp: { eye: [13, 11, 52], target: [-3, 2, -8], fov: 46, lift: 0.14 },
        idol: { eye: [17, 8.5, 14], target: [-22, 13, 84], fov: 44, lift: 0.16, speed: 0.55 },
        army: { eye: [6, 8.5, 16], target: [-1, 9, 120], fov: 40, lift: 0.04, speed: 0.9 },
        charge: { eye: [3, 12.5, 55], target: [-1, 6, 118], fov: 25, lift: 0.14, speed: 0.3 },
        cloud: { eye: [7, 6, 2], target: [-2, 13, 80], fov: 52, lift: 0.18 },
        edge: { eye: [8, 5.2, 14], target: [-3, 1.6, -9], fov: 46, lift: 0.2 },
        wade: { eye: [3.4, 4.4, 0], target: [-0.6, 0.9, 0], fov: 46, lift: 0.18 },
        rock: { eye: [-3, 9.5, 27], target: [-0.5, 1.5, -24], fov: 50, lift: 0.16 },
        wall: { eye: [2, 5.5, -34], target: [-9, -6, -84], fov: 60, lift: 0.18 },
        // Sur l'autre rive, tourné vers la mer que l'on vient de traverser.
        back: { eye: [5.5, 11.5, SHORE_END - 33], target: [-0.8, -5, SHORE_END + 62], fov: 48, lift: 0.08, speed: 0.8 },
        chase: { eye: [3, 12, SHORE_END - 8], target: [-0.5, -14, SHORE_END + 112], fov: 27, lift: 0.06, speed: 0.7 },
        miriam: { eye: [3.4, 3.6, -11.5], target: [-0.6, 2.6, 0], fov: 42, lift: 0.2 },
        dance: { eye: [0.8, 4.8, -13.4], target: [0.8, 2.6, 2], fov: 46, lift: 0.1 }
    };
    const onBeach = id => id === 'miriam' || id === 'dance';
    const placeOf = id => (id === 'title' || id === 'run' ? 'run' : onBeach(id) ? 'beach' : id === 'back' || id === 'chase' ? 'back' : 'shore');

    // --- Le peuple -----------------------------------------------------------------------------------------------------------------------------------------------------
    const PEOPLE = ['manA', 'womanA', 'kid', 'manB', 'womanB', 'lamb', 'manC', 'womanA', 'goat', 'womanB', 'manA', 'kid'], SIZE = { kid: 0.7, lamb: 0.9, goat: 0.9, boy: 0.8, girl: 0.8 };
    const near01 = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    // Ceux qui marchent avec nous entre les murs, de chaque côté des trois chemins.
    function gather(z) { crowd = []; for (let k = 0; k < 24; k++) crowd.push({ form: PEOPLE[k % PEOPLE.length], x: (k % 2 ? 1 : -1) * (9 + 3 * near01(k)), z: z + 6 - k * 6.6, v: 3.4 + 1.4 * near01(k + 50), step: k }); }
    // Chacun vit sa vie : il regarde autour de lui, fait quelques pas, s'arrête, revient. Les enfants courent en rond.
    // Les huit secondes d'un aller-retour dépendent de la personne ; `flee` : de combien elle recule vers la mer (de 0 à 1).
    const turnBy = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    function living(k, form, x, z, yaw, flee) {
        const r = near01(k + 31), away = flee ? smooth(2.5 + 4 * r, 7 + 4 * r, flee) : 0, run = flee ? smooth(2.3 + 4 * r, 2.9 + 4 * r, flee) * (1 - smooth(6.4 + 4 * r, 7.2 + 4 * r, flee)) : 0;
        z -= away * Math.min(z - 7, 7 + 9 * near01(k + 12));
        if (form === 'kid' && !flee) { const w = (k % 2 ? 1 : -1) * (0.75 + 0.3 * r), a = clock * w + k * 2; return [x + Math.cos(a) * 2.1, z + Math.sin(a) * 2.1, w > 0 ? Math.PI - a : -a, [clock * 7 + k, 0.55]]; }
        const span = 11 + 7 * r, t = (clock / span + r * 7) % 1, reach = (form === 'lamb' || form === 'goat' ? 1.4 : 1.8) + 2.2 * near01(k + 62), to = near01(k + 93) * 6.283;
        const go = smooth(0.22, 0.5, t) - smooth(0.72, 1, t), walk = smooth(0.2, 0.25, t) * (1 - smooth(0.46, 0.51, t)) + smooth(0.7, 0.75, t) * (1 - smooth(0.96, 1, t));
        let look = yaw + 0.38 * Math.sin(clock * (0.45 + 0.3 * r) + k * 2.1);
        look = turnBy(look, t < 0.6 ? to : to + Math.PI, walk);
        look = turnBy(look, 0, run);
        const nx = x + Math.sin(to) * go * reach, side = x < 0 ? -1 : 1;
        return [side * clamp(side * nx, 2.6, 19.5), z - Math.cos(to) * go * reach, look, [clock * (2.6 + 5 * run) + k, 0.07 + 0.3 * walk + 0.4 * run]];
    }
    // Ce qui entoure le campement (Exode 14:2) : les deux rochers de Pi-ha'Hirot et la vallée d'où viennent les chars, Baal-Tsefon en face, la tour (Migdol), les tentes.
    const LAND = [['crag1', -40, 146, 0.2, 56], ['crag2', 37, 152, -0.2, 50], ['idol', -29, 84, 0.44, 1], ['tower', 42, 106, -0.5, 1]], BIG = { crag1: 1, crag2: 1, idol: 1, tower: 1, chariots1: 1, chariots2: 1, troop: 1, pharaoh: 1 };
    for (let k = 0; k < 14; k++) LAND.push([k % 3 ? 'tent1' : 'tent2', (k % 2 ? 1 : -1) * (25 + 9 * (k % 3) + 3 * near01(k + 5)), 17 + Math.floor(k / 2) * 7.4, near01(k + 8) * 0.8 - 0.4, 0.9 + 0.25 * near01(k)]);
    for (let k = 0; k < 34; k++) { const r = near01(k + 200), z = 9 + near01(k + 230) * 112; LAND.push([k % 3 === 0 ? 'bush' : k % 2 ? 'rock1' : 'rock2', (k % 2 ? 1 : -1) * (z < 68 ? 46 + r * 30 : 20 + r * 44), z, r * 6, k % 3 === 0 ? 1 + r : 0.5 + 1.8 * r * r]); }
    // L'armée : Pharaon devant (Rachi sur 14:10), puis les chars, puis les hommes à pied. Elle vient de loin et ne rejoint jamais le camp.
    function army(put) {
        const t = clock - act.at, front = 102 + 235 * Math.exp(-t / 8.5), v = 235 / 8.5 * Math.exp(-t / 8.5), quick = 0.14 + 0.5 * clamp(v / 12, 0, 1);
        const row = (form, x, z, k, pace) => put(form, x + 0.6 * Math.sin(clock * 0.7 + k * 3), floor(x, z) + Math.abs(Math.sin(clock * pace + k)) * 0.22 * quick, z + 1.6 * Math.sin(clock * 0.5 + k * 1.7), 0, 1, [clock * pace * 1.6 + k, quick]);
        row('pharaoh', -1, front - 15, 0, 6);
        for (let k = 0; k < 16; k++) row(k % 3 ? 'chariots1' : 'chariots2', (k % 2 ? 1 : -1) * 7.8 + (k % 4 > 1 ? 1.6 : -1.2), front + Math.floor(k / 2) * 11.5, k + 1, 6);
        for (let k = 0; k < 16; k++) row('troop', (k % 2 ? 1 : -1) * 7.6, front + 98 + Math.floor(k / 2) * 4.6, k + 20, 4);
        return front;
    }
    // Où est la colonne, au bord de la mer : devant le camp le jour ; à la nuit, elle en fait le tour et se place derrière, dans la vallée entre les deux rochers : elle barre le passage aux Égyptiens (Exode 14:19-20).
    const GATE = 134;
    function pillarAt() {
        const id = step() ? step().id : '', k = id === 'camp' || id === 'army' ? 0 : id === 'cloud' ? smooth(0.4, 7, clock - act.at) : 1, a = -1.41 + (1.41 + Math.PI / 2) * k, x = 5 - 6.5 * k + Math.cos(a) * 68, z = 21 + Math.sin(a) * mix(68, GATE - 21, k);
        return [x, Math.max(5, floor(x, z) + 1), z];
    }
    // La mer se referme (Exode 14:23-28), en secondes depuis le début : les chars arrivent (jusqu'à STALL), ralentissent, font demi-tour (FLEE), et l'eau revient (de SHUT[0] à SHUT[1]).
    const STALL = 8.5, FLEE = 9.5, SHUT = [10.5, 19], shutAt = t => SHORE_END + mix(330, -60, clamp((t - SHUT[0]) / (SHUT[1] - SHUT[0]), 0, 1));
    function pursuit(put) {
        const t = clock - act.at, front = SHORE_END + 96 + 210 * Math.pow(1 - clamp(t / STALL, 0, 1), 1.5), quick = 0.12 + 0.55 * (1 - smooth(STALL - 3, STALL, t)) + 0.6 * smooth(FLEE, FLEE + 2, t);
        const row = (form, x, z, k, pace) => {
            const go = FLEE + 1.6 * near01(k + 5), back = smooth(go, go + 1.5, t), q = z + 13 * Math.max(0, t - go - 1) * back;
            if (q > sea.shut + 30) return;      // l'eau l'a recouvert
            put(form, x + 0.5 * Math.sin(clock * 0.7 + k * 3), floor(x, q) + Math.abs(Math.sin(clock * pace + k)) * 0.22 * quick, q, (k % 2 ? 1 : -1) * Math.PI * back + 0.12 * Math.sin(clock * 1.3 + k * 2) * smooth(STALL - 3, STALL, t), 1, [clock * pace * 1.6 + k, quick]);
        };
        row('pharaoh', -0.5, front - 13, 0, 6);
        for (let k = 0; k < 12; k++) row(k % 3 ? 'chariots1' : 'chariots2', (k % 2 ? 1 : -1) * 6.6, front + Math.floor(k / 2) * 12.5, k + 1, 6);
        for (let k = 0; k < 10; k++) row('troop', (k % 2 ? 1 : -1) * 6.6, front + 78 + Math.floor(k / 2) * 5, k + 20, 4);
    }
    function cast(put) {
        const s = step(), id = s ? s.id : '', idle = k => [clock * 2 + k, 0.05], hero = prefs.hero === 'girl' ? 'girl' : 'boy';
        const stand = (form, x, z, yaw, gait) => put(form, x, floor(x, z), z, yaw, SIZE[form] || 1, gait || idle(x));
        if (placeOf(scene) === 'run') {
            const hop = clock - me.hop, air = C.height(clock - me.jump), up = Math.max(air, hop < 0.45 ? Math.sin(hop / 0.45 * Math.PI) * 1.1 : 0), quick = air > 0.05 ? 0.35 : clamp(me.v / 13, 0, 1.4), hurt = clock - me.hurt, sway = hurt < 0.7 ? 0.35 * Math.sin(hurt * 20) * (1 - hurt / 0.7) : 0;
            put(hero, me.x, me.y + up + Math.abs(Math.sin(me.step)) * 0.22 * quick, me.z, clamp((me.lane * LANE - me.x) * 0.09, -0.5, 0.5) + sway, SIZE[hero], [me.step, 0.08 + 0.75 * Math.min(1, quick)]);
            if (race && mode === 'play') race.rocks.forEach((k, n) => { const x = k.lane * LANE, z = me.base - k.at; if (z < me.z + 14) put((k.kind === 'low' ? 'low' : 'tall') + (1 + Math.floor(Math.abs(k.at * 7 + k.lane * 3)) % 2), x, floor(x, z), z, (k.at * 1.3 + k.lane) % 0.8 - 0.4, 1); });
            crowd.forEach(p => put(p.form, p.x, floor(p.x, p.z), p.z, 0, SIZE[p.form] || 1, [p.step, 0.4]));
        } else if (placeOf(scene) === 'shore') {
            const flee = id === 'camp' || id === 'cloud' || id === 'army', since = clock - act.at;
            LAND.forEach(q => put(q[0], q[1], floor(q[1], q[2]) - (q[0].startsWith('crag') ? 2 : 0.1), q[2], q[3], q[4]));
            if (id === 'army') army(put);
            for (let k = 0; k < (flee ? 46 : 34); k++) { const x = (k % 2 ? 1 : -1) * (3.4 + (k * 0.618 % 1) * 15), z = 13 + Math.floor(k / 2) * 1.9 + near01(k) * 2; if (scene === 'wade' && z < 16 || scene === 'rock' && Math.abs(x) < 9 && z > 17) continue; const form = PEOPLE[k % PEOPLE.length], q = living(k, form, x, z, id === 'army' ? Math.PI + 0.3 * Math.sin(k) : id === 'camp' ? k * 1.9 : flee ? (k % 3 ? Math.PI + 0.6 * Math.sin(k) : 0.5 * Math.sin(k)) : 0.35 * Math.sin(k * 2.1), id === 'army' ? since : 0); stand(form, q[0], q[1], q[2], q[3]); }
            const glance = 0.3 * Math.sin(clock * 0.7);
            if (!flee) {
                const z = act.nz === undefined ? 1.5 : act.nz, moved = id === 'wade' && Math.abs((act.goalZ || 0) - z) > 0.05;
                stand('nahchon', -0.8, id === 'go' ? 3 : id === 'wade' ? z : 4.5, 0, [clock * 6, moved ? 0.4 : 0.05]);
                stand('moshe', -6.5, 5, 0.22 + 0.25 * glance, [clock * 1.4, 0.09]);
                if (id !== 'wade') stand(hero, 2.4, 6.5, -0.1 + glance, [clock * 2, 0.1]);
            } else { stand(hero, id === 'army' ? 1.4 : 4.6, id === 'cloud' ? 14 : id === 'army' ? 30 : 24, (id === 'camp' ? 0.2 : Math.PI) + glance, [clock * 2, 0.1]); }
        } else if (placeOf(scene) === 'back') {
            // Le peuple vient de sortir de l'eau : chacun marche encore vers l'est, s'arrête et se retourne.
            const t = clock - act.at, round = k => { const at = 0.7 + 1.6 * near01(k + 3); return Math.PI * smooth(at, at + 1.2, t) * (k % 2 ? 1 : -1); }, sway = k => 0.12 * Math.sin(clock * 0.8 + k);
            if (t < SHUT[1] + 2) pursuit(put);
            stand(hero, 1.6, SHORE_END - 14, Math.PI * smooth(0.5, 1.9, t) + sway(0), [clock * 3, 0.1 + 0.25 * (1 - smooth(0.5, 2, t))]);
            stand('moshe', -4.6, SHORE_END - 7, Math.PI * smooth(0.2, 1.4, t), [clock * 1.4, 0.06]);
            for (let k = 0; k < 30; k++) { const x = (k % 2 ? 1 : -1) * (7.5 + (k * 0.618 % 1) * 17), z = SHORE_END - 6 - Math.floor(k / 2) * 1.1 - 3 * near01(k); stand(PEOPLE[k % PEOPLE.length], x, z, round(k) + sway(k), [clock * 2 + k, 0.09]); }
        } else {
            const o = beach(), beat = act.song ? Math.max(0, 1 - (clock - act.hit) / 0.3) : 0, sway = k => 0.24 * Math.sin(clock * 3.49 / C.REFRAIN.beat * 0.9 + k), dance = scene === 'dance';
            // Myriam et les femmes d'un côté, Moché et les hommes de l'autre ; tous tournent le dos à la mer refermée.
            put('miriam', -1.4, floor(-1.4, o) + beat * 0.35, o, 0.2 + sway(0), 1, [clock * 3.5, dance ? 0.3 : 0.08]);
            for (let k = 0; k < 9; k++) { const x = -4.4 - (k % 3) * 2.6 - (k > 5 ? 0.9 : 0), z = o + 2 + Math.floor(k / 3) * 2.7; put('dance' + 'ABC'[k % 3], x, floor(x, z) + (dance ? Math.abs(Math.sin(clock * 3.49 + k)) * 0.3 : 0), z, -0.15 + 2 * sway(k), 1, [clock * 3.5 + k, dance ? 0.35 : 0.08]); }
            stand(hero, 1.1, o - 0.6, 0.12 + sway(2));
            put('moshe', 5.4, floor(5.4, o + 1), o + 1, -0.2, 1, idle(1));
            for (let k = 0; k < 9; k++) { const x = 7.6 + (k % 3) * 2.5, z = o + 2 + Math.floor(k / 3) * 2.7; put('sing' + 'AB'[k % 2], x, floor(x, z), z, -0.12 + sway(k) * 0.6, 1, idle(k)); }
            [['kid', 3, 3], ['kid', -2.8, 4.4], ['lamb', 3.6, 6], ['womanB', 0.6, 5.6], ['manA', 2.2, 7.6]].forEach(q => stand(q[0], q[1], o + q[2], 0.2 * Math.sin(q[1])));
        }
    }

    // --- Les sons -------------------------------------------------------------------------------------------------------------------------------------------------------
    const ctxNow = () => (typeof getAudioCtx === 'function' ? getAudioCtx() : null);
    const good = k => { sound('playCorrectSound', 1 + (k || 0) * 0.04); buzz(12); }, bad = () => { sound('playWrongSound'); buzz(40); };
    // Le souffle du vent et de l'eau : un bruit filtré qui monte et retombe.
    function whoosh(len, volume, low, high) {
        const ctx = ctxNow(); if (!ctx || typeof getNoiseBuffer !== 'function') return;
        const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(), at = ctx.currentTime;
        src.buffer = getNoiseBuffer(ctx); src.loop = true; filter.type = 'lowpass';
        filter.frequency.setValueAtTime(low, at); filter.frequency.linearRampToValueAtTime(high, at + len * 0.6); filter.frequency.linearRampToValueAtTime(low, at + len);
        gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume, at + len * 0.4); gain.gain.linearRampToValueAtTime(0.0001, at + len);
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start(at); src.stop(at + len + 0.05);
    }
    function drumSound(strong) { const ctx = ctxNow(); if (!ctx) return; const at = ctx.currentTime; playNote(ctx, strong ? 175 : 130, at, 0.22, { type: 'sine', volume: strong ? 0.26 : 0.09, attack: 0.004, glideTo: 80 }); if (strong) [3100, 4300, 5200].forEach((f, k) => note(ctx, f, at + 0.01 + k * 0.02, 0.07, 0.012, 'square')); }
    // La course : une ritournelle qui avance avec les pas. Les vagues, le reste du temps.
    const TUNE = [0, 2, 3, 4, 3, 2, 0, 4, 5, 4, 3, 2, 3, 2, 1, 0], SCALE = [293.7, 329.6, 349.2, 392, 440, 466.2];
    function music() {
        if (clock < tune) return;
        if (mode === 'play' && scene === 'run' && race && race.phase !== 'verse') {
            const ctx = ctxNow(), k = beatAt++; tune = clock + 0.28;
            if (!ctx) return;
            if (k % 4 === 0) note(ctx, 73.4 * (k % 16 > 7 ? 1.335 : 1), ctx.currentTime + 0.02, 0.5, 0.05, 'triangle');
            if (k % 2 === 0) note(ctx, SCALE[TUNE[(k / 2) % 16]], ctx.currentTime + 0.02, 0.34, 0.026, 'triangle');
        } else { tune = clock + 3.4 + near01(Math.floor(clock)) * 2; whoosh(4, sea.wind > 0.3 ? 0.05 : 0.016, 180, sea.wind > 0.3 ? 900 : 520); }
    }

    // --- Les panneaux -----------------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.bar = ui.verse = ui.ring = null; }
    function topBar(middle) {
        const top = el('div', 'mg-top'), mid = el('div', 'kg-mid');
        top.append(button('mg-icon mg-quit', mode === 'title' ? T('quit') : T('chapters'), mode === 'title' ? () => leave() : showTitle));
        if (middle) mid.append(middle);
        else if (mode === 'play') {
            const n = chapter().steps.length, steps = el('div', 'mg-steps');
            steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', T('step_aria', { n: Math.min(game.i + 1, n), total: n }));
            for (let k = 0; k < n; k++) { const r = game.results[k]; steps.append(el('i', r ? (r.right ? 'is-right' : 'is-late') : k === game.i ? 'is-now' : '')); }
            mid.append(steps);
        }
        top.append(mid);
        return top;
    }
    function status(text, wrong) { const p = el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), text); p.setAttribute('role', 'status'); return p; }

    // --- Le déroulé --------------------------------------------------------------------------------------------------------------------------------------------------------------
    function loadPrefs() { const p = QuizUI.loadPrefs(PREFS_KEY); return Object.assign({ hero: 'boy', hard: false }, p, { done: p && p.done && typeof p.done === 'object' ? p.done : {} }); }
    const save = () => QuizUI.savePrefs(PREFS_KEY, prefs);
    function toggle(key, options) {
        const row = el('div', 'sg-toggle'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', T(key + '_aria'));
        options.forEach(([value, label]) => { const b = button(prefs[key] === value ? 'is-on' : '', T(label), () => { prefs[key] = value; save(); [...row.children].forEach(n => { n.classList.toggle('is-on', n === b); n.setAttribute('aria-pressed', n === b); }); }); b.setAttribute('aria-pressed', prefs[key] === value); row.append(b); });
        return row;
    }
    function showTitle() {
        clearTimers(); clearWords();
        mode = 'title'; game = race = null; passing = null; dark = 0; act = {}; turn = [0, 0]; hour = 1; prefs = loadPrefs();
        sea = { open: OPEN, end: FAR, wind: 0, level: 0 }; me = { x: 0, z: -300, lane: 0, v: 9, step: 0, hop: -9, y: floor(0, -300), jump: -9, want: -9, hurt: -9 }; gather(-300);
        see('title');
        const box = el('div', 'mg-title kg-title'), list = el('div', 'kg-chapters'), first = Math.max(0, C.CHAPTERS.findIndex(c => !(c.id in prefs.done))), row = el('div', 'mg-row sg-options');
        box.append(hebrew('קְרִיעַת יַם סוּף', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle')));
        row.append(toggle('hero', [['boy', 'boy'], ['girl', 'girl']]), toggle('hard', [[false, 'help'], [true, 'heart']])); box.append(row);
        C.CHAPTERS.forEach((c, k) => {
            const b = button('kg-chapter' + (k === first ? ' is-next' : ''), '', () => { wide(); start(k); }), n = prefs.done[c.id];
            b.append(el('span', '', (k + 1) + '. ' + c.name), el('small', '', n === undefined ? c.text : T('score', { n: n, total: total(k) })));
            if (n !== undefined) b.classList.add('is-done');
            list.append(b);
        });
        layer(topBar(), box, bottomOf(list));
    }
    // Ce qui compte : une réussite par étape à jouer, et chaque mot de la Chira.
    const counted = s => s.type !== 'tell' && s.type !== 'watch' && s.type !== 'split' && s.type !== 'shut' && s.type !== 'run';
    const total = k => C.CHAPTERS[k].steps.filter(counted).length + (C.CHAPTERS[k].steps.some(s => s.type === 'run') ? C.TOTAL : 0);
    function start(k) { clearTimers(); clearWords(); mode = 'play'; race = null; game = C.create(k, { hard: prefs.hard }); act = {}; turn = [0, 0]; through(enter); }
    function through(fn) { passing = fn; layer(); }
    function see(id) {
        const was = scene, v = VIEWS[id];
        cut = placeOf(was) !== placeOf(id) || dark > 0.9; scene = id; turn = [0, 0];
        if (!v) { goal = null; shiftGoal = 0; return; }
        const o = onBeach(id) ? beach() : 0, h = o ? floor(0, o) - 1 : 0;
        goal = { eye: [v.eye[0], v.eye[1] + h, v.eye[2] + o], target: [v.target[0], v.target[1] + h, v.target[2] + o], fov: v.fov, speed: v.speed || (id === 'wall' ? 0.55 : 1.8) };
        shiftGoal = v.lift;
    }
    function enter() {
        const s = step(), place = placeOf(s.view);
        act = { at: clock, hit: -9 };
        if (place === 'shore') { sea = { open: 0, end: SHORE_END, wind: 0, level: 0 }; hour = HOUR[s.time] + (s.type === 'wade' ? 0.22 : 0); }
        if (place === 'run') { sea = { open: OPEN, end: FAR, wind: 0, level: 0 }; hour = 1; }
        if (place === 'back') { sea = { open: OPEN, end: SHORE_END, wind: 0, level: 0 }; hour = 2.3; }
        if (place === 'beach') { sea = { open: 0, end: SHORE_END, wind: 0, level: 0 }; hour = HOUR[s.time]; }
        sea.shut = OPEN; see(s.view);
        GAMES[s.type](s);
    }
    function done() { const before = step(); C.next(game); if (game.phase === 'done') { finish(); return; } const a = scene, b = step().view; if (placeOf(a) !== placeOf(b) || b === 'wade' || before.time !== step().time) through(enter); else enter(); }
    function reveal() { layer(topBar(), info(step(), step().act || T('continue'), done)); }
    const GAMES = {
        tell: s => { layer(topBar(), info(s, s.act, () => { C.finish(game, true); done(); })); if (s.id === 'camp') later(() => { if (step() === s) see('idol'); }, 3200); },
        // L'armée arrive : on regarde, puis on lit.
        watch: s => { layer(topBar()); whoosh(12, 0.13, 45, 210); later(() => whoosh(12, 0.12, 60, 240), 7000); later(() => see('charge'), 3000); later(() => { C.finish(game, true); layer(topBar(), info(s, s.act, done)); }, 9500); },
        ask: function again(s, wrong) {
            if (!wrong) game.order = [0, 1, 2].sort(() => Math.random() - 0.5);
            layer(topBar(), question(wrong || s.ask, !!wrong, game.order.map(k => ({ id: k, name: s.choices[k] })), k => {
                if (!C.answer(game, k)) { bad(); again(s, T('not_yet', { hint: s.hint })); return; }
                good(1); reveal();
            }));
        },
        // Un pas à la fois, quand la vague est basse.
        wade: s => {
            act.wade = C.wade(); act.nz = 0.5; act.goalZ = 0.5;
            const paint = (text, wrong) => {
                const bar = el('div', 'kg-bar'), fill = el('i'), zone = el('b'), b = button('mg-btn kg-big', T('forward'), go);
                zone.style.left = 0; zone.style.width = C.WAVE.low * 100 + '%'; bar.append(zone, fill); bar.setAttribute('aria-hidden', 'true');
                layer(topBar(), bottomOf(status(text, wrong), bar, b)); ui.bar = fill; b.focus({ preventScroll: true });
            };
            const go = () => {
                const r = C.wadeStep(act.wade, clock);
                if (r === null) return;
                if (!r) { bad(); act.goalZ = Math.min(0.5, act.nz + 0.8); later(() => { act.goalZ = back(); }, 500); paint(T('wave'), true); return; }
                good(act.wade.k); whoosh(0.7, 0.05, 500, 1500); act.goalZ = back();
                if (act.wade.k < C.WADE.length) { paint(T('deeper', { name: C.WADE[act.wade.k - 1].name })); return; }
                C.finish(game, act.wade.wrong === 0); layer(topBar(), bottomOf(status(C.WADE[act.wade.k - 1].name))); later(reveal, 1800);
            };
            const back = () => (act.wade.k ? -C.WADE[act.wade.k - 1].depth / 0.2 : 0.5);
            paint(T('wade_ask'));
        },
        // La nuit de vent, puis la mer s'ouvre et le jour se lève : on regarde.
        split: () => {
            act.split = clock; whoosh(9, 0.12, 160, 1100); later(() => whoosh(8, 0.1, 220, 1500), 3800);
            layer(topBar()); later(() => { see('wall'); }, 6800); later(() => { C.finish(game, true); reveal(); }, 11500);
        },
        // On se retourne : l'armée est dans le passage, puis la mer revient sur elle. On regarde, puis on lit.
        shut: () => {
            layer(topBar()); whoosh(10, 0.13, 45, 210); later(() => see('chase'), 2.6e3); later(() => see('back'), 8.6e3);
            later(() => { whoosh(9, 0.24, 90, 1300); whoosh(8, 0.16, 40, 180); }, SHUT[0] * 1e3 - 500); later(() => buzz(60), 14e3);
            later(() => { C.finish(game, true); reveal(); }, SHUT[1] * 1e3 + 2500);
        },
        run: () => { race = C.run(game.hard); me = { x: 0, z: 8, lane: 0, v: 0, step: 0, hop: -9, y: floor(0, 8), base: 8, jump: -9, want: -9, hurt: -9 }; gather(8); act.hint = 'swipe'; act.did = {}; verseBar(); setWords(); },
        song: s => {
            act.song = C.song(); act.beat0 = clock + 1.2;
            const drum = button('sg-drum', '', hit), icon = el('span', '', T('drum')); drum.append(el('i'), icon);
            const line = hebrew('', 'p'); line.className = 'mg-he sg-line';
            const base = bottomOf(status(T('song_ask')), drum); base.classList.add('sg-beat'); layer(topBar(line), base); ui.ring = drum; ui.line = line; ui.status = ui.layer.querySelector('.mg-ask'); paintSong();
            drum.focus({ preventScroll: true });
        }
    };
    function hit() {
        const r = C.strike(act.song, clock - act.beat0);
        if (r === null) return;
        if (!r) { ui.status.textContent = T('song_wait'); ui.status.classList.add('is-wrong'); buzz(40); return; }
        act.hit = clock; drumSound(true); buzz(12); ui.status.textContent = T('song_ask'); ui.status.classList.remove('is-wrong'); paintSong();
        burst(-1.4, floor(0, beach()) + 3.6, beach(), 12);
        if (C.songDone(act.song)) { C.finish(game, true); sound('playVictorySound'); later(() => { act.song = null; reveal(); }, 1500); }
    }
    function paintSong() { const w = C.REFRAIN.words, n = act.song.k, lit = n && n % w.length === 0 ? w.length : n % w.length; ui.line.replaceChildren(...w.flatMap((x, k) => [el('span', k < lit ? 'is-got' : '', x), document.createTextNode(' ')])); }

    // --- La course ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // En haut, le verset qui se complète. Avec l'aide, le mot à prendre se lit en entier ; de mémoire, seulement après une erreur.
    function verseBar(flashed) {
        const v = C.VERSES[race.verse], line = hebrew('', 'p'), wanted = C.wanted(race);
        line.className = 'mg-he sg-verse' + (flashed ? ' is-wrong' : '');
        v.words.forEach((w, k) => { const text = C.isName(w) ? w.name : w, got = k < race.k, now = k === race.k; if (got || C.isName(w) || !race.hard && now || race.hard && now && !race.clean) line.append(el('span', got ? 'is-got' : now ? 'is-now' : '', text)); else line.append(el('span', now ? 'is-now is-hidden' : 'is-hidden', '\u2003')); line.append(document.createTextNode(' ')); });
        const nodes = [topBar(line)]; nodes[0].append(hearts()); nodes[0].classList.add('sg-top');
        if (act.hint) { const p = status(T(act.hint)); p.classList.add('sg-hint'); nodes.push(p); }
        layer(...nodes); ui.verse = line;
        line.setAttribute('aria-label', wanted ? T('catch', { name: wanted }) : '');
    }
    // Les vies, en haut à droite.
    function hearts() { const p = el('p', 'sg-lives'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', T('lives', { n: race.lives, total: C.LIVES })); for (let k = 0; k < C.LIVES; k++) p.append(el('i', k < race.lives ? '' : k === race.lives && clock - me.hurt < 0.2 ? 'is-lost is-now' : 'is-lost', '\u2665\uFE0E')); return p; }
    function clearWords() { words.forEach(w => w.node.remove()); words = []; }
    function setWords() {
        clearWords();
        if (!race.row) return;
        // Tous les mots ont la même couleur : c'est en lisant le verset, en haut, qu'on trouve le bon.
        race.row.words.forEach(w => { const node = hebrew(w.word, 'span'); node.className = 'mg-he sg-word'; node.style.visibility = 'hidden'; ui.layer.before(node); words.push({ node, lane: w.lane, z: me.base - race.row.at, right: w.right }); });
    }
    const wordAt = w => { const x = w.lane * LANE; return [x, floor(x, w.z) + (w.lane ? 2.7 : 5), w.z]; };
    function burst(x, y, z, n) { for (let k = 0; k < n; k++) { const a = k * 2.399, u = near01(k + clock); sparks.push({ at: clock, p: [x, y, z], v: [Math.cos(a) * (2 + 3 * u), 2 + 4 * u, Math.sin(a) * (2 + 3 * u) - (scene === 'run' ? me.v * 0.8 : 0)] }); } }
    function turnTo(d) { if (mode === 'play' && scene === 'run' && race && race.phase === 'run' && !passing) { me.lane = clamp(me.lane + d, -1, 1); learnt('side'); } }
    // La consigne du départ s'en va quand les deux gestes ont été faits ; celle du premier rocher trop haut, quand on change de chemin.
    function learnt(what) { act.did[what] = true; if (act.hint === 'swipe' ? act.did.side && act.did.jump : act.hint && what === 'side') { act.hint = false; verseBar(); } }
    // Sauter : si l'on touche juste avant de retomber, le saut suivant part dès l'arrivée au sol.
    function jump() {
        if (mode !== 'play' || scene !== 'run' || !race || race.phase !== 'run' || passing) return;
        if (clock - me.jump < C.JUMP.time) { me.want = clock; return; }
        me.jump = clock; me.want = -9; whoosh(0.4, 0.05, 500, 1700); buzz(8);
        learnt('jump');
    }
    // Un rocher : on trébuche, on perd une vie. Sans vie, on reprend le verset au début.
    function stumble(e) {
        me.hurt = clock; me.v = Math.min(me.v, 4); bad(); drumSound(true); burst(me.x, me.y + 1, me.z - 1, 14); verseBar();
        if (!e.down) return;
        clearWords(); act.hint = false;
        later(() => {
            const again = button('mg-btn', T('retry'), () => { C.retry(race); me.base = me.z + race.dist; me.lane = 0; me.jump = me.hurt = -9; verseBar(); setWords(); });
            layer(topBar(), bottomOf(status(T('down')), again)); again.classList.add('sg-retry'); again.focus({ preventScroll: true });
        }, 700);
    }
    function runOn(dt) {
        const playing = mode === 'play' && !!race, want = !playing ? 9 : act.stop ? 0 : act.landing !== undefined ? 27 : race.phase === 'down' ? 0 : race.phase === 'verse' ? 4 : C.speed(race);
        me.v += (want - me.v) * near(act.stop || race && race.phase === 'down' ? 3 : 1.6, dt);
        const d = me.v * dt; me.z -= d; me.step += d * 0.62;
        me.x += (me.lane * LANE - me.x) * near(8, dt); me.y += (floor(me.x, me.z) - me.y) * near(14, dt);
        crowd.forEach(p => { const v = p.v * (act.stop ? 0.4 : 1); p.z -= v * dt; p.step += v * dt * 1.7; if (p.z > me.z + 13) { p.z -= 158; p.v = 3.4 + 1.4 * near01(p.z); } });
        if (!playing) return;
        if (act.landing !== undefined) {
            const k = smooth(0, 2.5, clock - act.landing); hour = 1 + 1.3 * smooth(0, 10, clock - act.landing);      // le ciel pâlit à la sortie de l'eau ; le matin vient quand la mer se referme (Exode 14:27)
            sea.end = act.shore - 230 * (1 - k);
            if (!act.stop && me.z < act.shore - 30) { act.stop = true; game.words = race.found; C.finish(game, true); later(reveal, 1300); }
            return;
        }
        if (clock - me.jump >= C.JUMP.time && clock - me.want < 0.2) jump();
        const e = C.advance(race, d, me.lane), hurt = C.bump(race, d, me.x / LANE, C.height(clock - me.jump));
        if (hurt) { stumble(hurt); return; }
        if (!act.did.tall && race.rocks.some(k => k.kind === 'tall' && k.at > race.dist && k.at < race.dist + 34)) { act.did.tall = true; act.hint = 'tall'; verseBar(); later(() => { if (act.hint === 'tall') { act.hint = false; if (race && race.phase === 'run') verseBar(); } }, 4000); }
        if (!e) return;
        if (e.type !== 'good') { if (e.type === 'bad') bad(); verseBar(true); setWords(); return; }
        const row = words.find(w => w.right), p = row ? wordAt(row) : [me.x, me.y + 3, me.z];
        me.hop = clock; good(race.k); burst(p[0], p[1], p[2], 22); verseBar(); setWords();
        if (e.verse !== undefined) later(() => verseCard(e), 650);
    }
    function verseCard(e) {
        const v = C.VERSES[e.verse], box = el('div', 'mg-verse sg-card');
        sound('playCardSlideSound');
        const he = hebrew('', 'p'); v.words.forEach((w, k) => { if (k) he.append(' '); he.append(C.isName(w) ? w.name : w); });
        box.append(he, el('p', '', v.text), el('small', '', v.ref + ' · ' + T('edition')), el('p', 'sg-note', v.note));
        const row = el('div', 'mg-row'); row.append(button('mg-btn', T(e.end ? 'to_shore' : 'next_verse'), () => {
            if (e.end) { act.landing = clock; act.shore = me.z - 235; sea.end = act.shore - 230; layer(topBar()); sound('playVictorySound'); } else { C.nextVerse(race); me.base = me.z + race.dist; verseBar(); setWords(); }
        })); box.append(row);
        layer(topBar(), bottomOf(box)); row.firstChild.focus({ preventScroll: true });
    }

    function finish() {
        const k = game.chapter, n = C.CHAPTERS[k].steps.reduce((sum, s, i) => sum + (counted(s) && game.results[i].right ? 1 : 0), game.words || 0), all = total(k), gain = progressRecord('seagame', n * 100, all * 100), id = chapter().id, lastOne = k === C.CHAPTERS.length - 1;
        prefs.done[id] = Math.max(n, prefs.done[id] || 0); save();
        mode = 'end'; sound('playVictorySound');
        const box = el('div', 'mg-verse'), row = el('div', 'mg-row');
        if (lastOne) box.append(hebrew(C.REFRAIN.words.join(' '), 'p'), el('p', '', T('refrain', { text: C.REFRAIN.text, ref: C.CHAPTERS[2].steps.find(s => s.type === 'song').ref })));
        box.append(el('p', '', T('end_' + id)), el('p', '', T(n > 1 ? 'found_many' : 'found_one', { n: n, total: all })));
        if (gain) box.append(el('p', 'mg-gain', gain));
        row.append(lastOne ? button('mg-btn', T('chapters'), showTitle) : button('mg-btn', T('next', { name: C.CHAPTERS[k + 1].name }), () => start(k + 1)), button('mg-btn is-quiet', T('replay'), () => start(k)));
        box.append(row); layer(topBar(), bottomOf(box));
    }

    // --- Une image ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function tick(dt) {
        dark = clamp(dark + (passing ? dt : -dt) / 0.4, 0, 1);
        if (passing && dark === 1) { const go = passing; passing = null; go(); }
        ring();
        // Tant que l'on demande de tourner le téléphone, la course attend.
        const waiting = race && ui.turn && !ui.turn.hidden;
        if (placeOf(scene) === 'run' && !waiting) runOn(dt);
        const s = step();
        if (s && s.type === 'wade' && act.wade) {
            const w = C.wave(clock); sea.level = (w - 0.5) * 0.5; act.nz += (act.goalZ - act.nz) * near(2.4, dt);
            if (ui.bar) { ui.bar.style.transform = 'scaleX(' + (0.04 + 0.96 * w).toFixed(3) + ')'; ui.bar.classList.toggle('is-low', w > C.WAVE.low); }
        }
        if (act.split !== undefined) { const q = clock - act.split; sea.wind = smooth(0, 1.5, q) * (1 - 0.8 * smooth(8, 11, q)); sea.open = Math.pow(clamp((q - 1.8) / 9, 0, 1), 1.5) * 1.6; hour = smooth(1.5, 10.5, q); }
        else if (s && s.type === 'shut' && placeOf(scene) === 'back') { const q = clock - act.at; sea.shut = q < SHUT[0] ? OPEN : shutAt(q); sea.wind = 0.6 * smooth(9, 12, q) * (1 - smooth(18.5, 21.5, q)); sea.level = 0.5 * smooth(17, 19, q) * (1 - smooth(19, 22, q)); hour = 2.3 + 1.3 * smooth(6, 20, q); }
        else if (s && s.id === 'wind') sea.wind = 0.5 * smooth(0, 3, clock - act.at);
        if (act.song && ui.ring) {
            const b = (clock - act.beat0) / C.REFRAIN.beat, f = b - Math.floor(b);
            ui.ring.firstChild.style.transform = 'scale(' + (1.75 - 0.75 * f).toFixed(3) + ')'; ui.ring.firstChild.style.opacity = (b < 0 ? 0 : 0.25 + 0.75 * f).toFixed(2);
            if (Math.floor(b) !== act.pulse) { act.pulse = Math.floor(b); if (b >= 0) drumSound(false); }
        }
        sparks = sparks.filter(q => clock - q.at < 0.9);
    }
    function camera(dt) {
        const s = step(), tall = canvas.clientHeight > canvas.clientWidth, aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
        let g = goal, k = cut ? 1 : near(goal ? goal.speed : 9, dt);
        if (scene === 'title') { const a = 0.25 * Math.sin(clock * 0.13), h = me.y; g = { eye: [me.x - 5 + 2 * a, h + 4.6, me.z + 12.5], target: [me.x - 1 - 6 * a, h + 3.6, me.z - 26], fov: 60 }; k = 1; }
        else if (scene === 'run') {
            const x = me.x * (tall ? 0.95 : 0.72), stop = act.stop ? 1 : 0;
            g = { eye: [x, me.y + (tall ? 7.2 : 6.2), me.z + (tall ? 12.5 : 10.4)], target: [x * 0.96, me.y + 3.9 + stop, me.z - 16], fov: 56 + clamp(me.v - 12, 0, 15) * 0.9 };
            cam.eye[2] = g.eye[2]; cam.target[2] = g.target[2];
        } else if (scene === 'wade') { const z = act.nz === undefined ? 0.5 : act.nz; g = { eye: [3.4, 4.6, z + 9], target: [-0.7, 1.5, z - 1], fov: 46 }; }
        cam.eye = V.mix(cam.eye, g.eye, k); cam.target = V.mix(cam.target, g.target, k); cam.fov += (g.fov - cam.fov) * k; cut = false;
        const eye = cam.eye.slice(); eye[1] = Math.max(eye[1], floor(eye[0], eye[2]) + 1.4);
        const d = V.sub(cam.target, eye), c = Math.cos(turn[0]), q = Math.sin(turn[0]), target = V.add(eye, [d[0] * c - d[2] * q, d[1] + turn[1] * V.len(d), d[0] * q + d[2] * c]);
        const lift = scene === 'run' && (act.stop || s && race && race.phase === 'verse' && ui.layer.querySelector('.sg-card')) ? 0.16 : shiftGoal;
        shift += (lift * (tall ? 1.25 : 1) - shift) * (k === 1 ? 1 : near(2, dt));
        const wideK = clamp((scene === 'run' || scene === 'title' ? 1 : 1.35) / aspect, 1, 1.9);
        return { eye, target, fov: 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * wideK), near: 0.25, shift };
    }
    // Les rochers, les coraux, les coquillages : toujours les mêmes au même endroit, là où la caméra regarde.
    const DECOR = ['rock1', 'coral1', 'shell', 'rock2', 'coral2', 'star', 'rock1', 'coral3', 'shell', 'coral1'];
    function decor(put, z) {
        for (let k = Math.floor((-z - 18) / 5.5); k < (-z + 175) / 5.5; k++) {
            const a = near01(k), b = near01(k + 1000), q = -k * 5.5 + a * 4, form = DECOR[Math.floor(near01(k + 77) * DECOR.length)], small = form === 'shell' || form === 'star';
            if (Math.min(-q, q - sea.end) < 45) continue;
            const x = (k % 2 ? 1 : -1) * (small ? 8 + 4 * b : 12.4 + 2 * b), size = small ? 0.8 + 0.6 * b : form.startsWith('rock') ? 1 + 1.7 * b : 1.3 + 1.3 * b;
            put(form, x, floor(x, q) - 0.1, q, a * 6.28, size);
        }
    }
    let players = [];
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000);
        clock += dt; frames++;
        tick(dt); music();
        const c = camera(dt), light = S.light(hour), fwd = V.norm(V.sub(c.target, c.eye)), place = placeOf(scene);
        players = []; cast((...p) => players.push(p));
        const opened = sea.open * 620 > -c.target[2] - 40;
        if (opened && (place === 'run' || act.split !== undefined)) decor((...p) => players.push(p), c.eye[2]);
        if (place === 'back') decor((...p) => { if (p[3] < sea.shut) players.push(p); }, SHORE_END + 195);
        const focus = place === 'run' ? [0, me.y, me.z - 12] : V.mix(c.eye, c.target, scene === 'dance' || scene === 'camp' ? 0.7 : 0.9), size = place === 'run' ? 30 : 28, grid = 2, center = focus.map(v => Math.round(v / grid) * grid);
        exposure += (light.exp - exposure) * (dark > 0.9 ? 1 : near(3, dt));
        const at = [0, 0, Math.round(c.eye[2] / S.STEP) * S.STEP, 0], ahead = fwd[2] < 0.3;
        // La nappe est serrée devant la caméra ; quand on regarde vers le rivage d'Égypte ou vers la mer refermée, on la retourne en l'avançant.
        if (!ahead) at[2] += 160;
        const parts = [{ mesh: meshes.land, t: 9, mode: 1, place: at, noShadow: true }, { mesh: meshes.left, t: 9, mode: 2, place: at, noShadow: true }, { mesh: meshes.right, t: 9, mode: 2, place: at, noShadow: true }];
        players.forEach(([form, x, y, z, yaw, scale, gait]) => {
            const q = V.sub([x, y + 1.5, z], c.eye), d = V.len(q), shade = Math.hypot(x - center[0], z - center[2]) < size;
            if (d > (BIG[form] ? 480 : 185) || V.dot(q, fwd) < (BIG[form] ? -20 : -4) && !shade) return;
            parts.push({ mesh: forms[form], t: 9, place: [x, y, z, yaw], gait: [gait ? gait[0] : 0, gait ? gait[1] : 0, scale || 1, 0], noShadow: !shade || d > 90 });
        });
        const puffs = [], flick = 1 + 0.06 * Math.sin(clock * 9) + 0.04 * Math.sin(clock * 15.3);
        const post = place === 'shore' ? pillarAt() : null;
        if (post) puffs.push(...S.pillar(post[0], post[1], post[2], mix(8, 12, smooth(70, GATE, post[2])), clock));
        // La poussière que soulèvent les chars.
        if (step() && step().id === 'army' && place === 'shore') { const front = 102 + 235 * Math.exp((act.at - clock) / 8.5); for (let k = 0; k < 44; k++) { const a = (clock * (0.16 + 0.08 * near01(k)) + near01(k + 40)) % 1, x = (near01(k + 60) - 0.5) * 40, z = front + near01(k + 80) * 105 + a * 14; puffs.push([x + 3 * Math.sin(a * 3 + k), floor(x, z) + 1 + a * 9, z, 3.5 + a * 8, 0.95, 0.72, 0.48, 0.34 * Math.sin(a * Math.PI), 0, k * 0.23]); } }
        // Pendant la traversée, la colonne de feu va devant (Rachi sur Exode 14:20).
        if (place === 'run' && light.night > 0.02) puffs.push(...S.pillar(0, floor(0, me.z - 78), me.z - 78, 3.4, clock).map(p => { p[7] *= light.night; return p; }));
        // Les embruns, au bord des murs ; le vent de sable et d'eau pendant la nuit.
        if (opened && place !== 'beach' && place !== 'back') for (let k = 0; k < 30; k++) { const a = (clock * 0.22 + k * 0.37) % 1, s = k % 2 ? 1 : -1, z = c.eye[2] - 14 - k * 6 - (k * 3.7 % 5); if (Math.min(-z, z - sea.end) < 60) continue; puffs.push([s * (15 - a * 3.5), 1.5 - a * 9, z, 1.6 + a * 2.6, 0.95, 1, 1, 0.13 * Math.sin(a * Math.PI), 0, k * 0.31]); }
        if (place === 'back') {
            const t = clock - act.at, z0 = SHORE_END + 330, on = 1 - smooth(11, 14, t);
            // La colonne de feu et de nuée pèse sur l'armée (Exode 14:24).
            if (on > 0) puffs.push(...S.pillar(0, -20, z0, 8, clock).map(p => { p[7] *= on; return p; }));
            // La poussière des chars, puis l'écume là où les deux murs se rejoignent.
            const front = SHORE_END + 96 + 210 * Math.pow(1 - clamp(t / STALL, 0, 1), 1.5), dust = 1 - smooth(11, 14, t);
            if (dust > 0) for (let k = 0; k < 26; k++) { const a = (clock * (0.2 + 0.1 * near01(k)) + near01(k + 40)) % 1, x = (near01(k + 60) - 0.5) * 24, z = front + near01(k + 80) * 90 + a * 12; puffs.push([x, floor(x, z) + 1 + a * 6, z, 2.5 + a * 5, 0.85, 0.72, 0.55, 0.22 * dust * Math.sin(a * Math.PI), 0, k * 0.23]); }
            const foam = smooth(SHUT[0], SHUT[0] + 1, t) * (1 - smooth(SHUT[1] - 2, SHUT[1], t));
            if (foam > 0) for (let k = 0; k < 90; k++) { const a = (clock * (0.55 + 0.35 * near01(k)) + near01(k + 9)) % 1, u = near01(k + 21) * 2 - 1, z = sea.shut - 34 + 60 * near01(k + 33), half = 15 * (1 - smooth(-45, 45, z - sea.shut)); puffs.push([u * (half + 5), -4 + 7 * near01(k + 50) + 30 * a * (1 - a), z - 8 * a, 1.6 + 4 * a, 0.95, 1, 1, 0.55 * foam * Math.sin(a * Math.PI), 0, k * 0.31]); }
        }
        if (sea.wind > 0.05 && place === 'shore') for (let k = 0; k < 34; k++) { const a = (clock * (0.35 + 0.2 * near01(k)) + near01(k + 9)) % 1; puffs.push([(near01(k + 3) - 0.5) * 70, 1 + near01(k + 5) * 12, -110 + a * 150, 3 + 4 * a, 0.8, 0.9, 1, 0.1 * sea.wind * Math.sin(a * Math.PI), 0, k * 0.29]); }
        words.forEach((w, k) => { if (passing || w.z > me.z + 2) return; const p = wordAt(w); puffs.push([p[0], p[1], p[2], 3.4 + 0.3 * Math.sin(clock * 4 + k), 0.45, 0.8, 1.1, 0.5, 3, 0]); });
        const soft = 1 - 0.72 * light.night;      // la nuit, l'œil est plus sensible : l'éclat est plus doux
        sparks.forEach(q => { const a = clock - q.at, f = 1 - a / 0.9; puffs.push([q.p[0] + q.v[0] * a, q.p[1] + q.v[1] * a - 5 * a * a, q.p[2] + q.v[2] * a, 0.5 * f + 0.15, 2.4 * soft, 1.6 * soft, 0.5 * soft, f, 3, 0]); });
        // Quand la mer s'ouvre, la colonne de feu paraît au bout du passage.
        const lead = act.split === undefined ? 0 : smooth(3, 8, clock - act.split);
        if (lead > 0) puffs.push(...S.pillar(0, floor(0, -88), -88, 5, clock).map(p => { p[7] *= lead; return p; }));
        const fire = light.night * (place === 'beach' ? 0 : 1);
        vp = engine.frame({
            ms, camera: c, parts, puffs, shadows: center.join() !== snap || frames % 2 === 0, light: { dir: light.sun, center, size, reach: 160 },
            uniforms: { uSun: light.sun, uSunC: light.sunC, uZen: light.zen, uHor: light.hor, uGnd: light.gnd, uTime: clock, uNight: light.night, uWind: sea.wind, uFog: place === 'run' ? 0.0058 : place === 'back' ? 0.002 : opened ? 0.0032 : 0.0016, uFireP: place === 'run' ? [0, me.y + 15, me.z - 34] : place === 'back' ? [0, 8, SHORE_END + 300] : V.mix(post ? [post[0], post[1] + 20, Math.min(80, post[2] - 8)] : [-6, 26, 80], [0, 12, -38], lead), uFireC: V.mul([5.2, 2.5, 0.85], fire * flick * (1 + 0.5 * lead)), uOpen: sea.open, uShut: sea.shut === undefined ? OPEN : sea.shut, uEnd: sea.end, uLevel: sea.level, uLampP: [0, 0, 0], uLampC: [0, 0, 0], uPillarC: [0, 0, 0], uKippur: 0, uSmoke: 0 },
            post: { cut: 1.15, uniforms: { uExposure: exposure * (1 - dark), uBloom: 0.13, uFlash: 0 } }
        });
        snap = center.join();
        // Les mots de la Chira, posés sur l'image : ils grandissent en approchant.
        const w = canvas.clientWidth, h = canvas.clientHeight, focal = h / 2 / Math.tan(c.fov / 2);
        words.forEach(n => {
            const p = wordAt(n), q = passing || !race || race.phase !== 'run' ? null : Gl3d.project(vp, p), d = c.eye[2] - n.z;
            n.node.style.visibility = q && d > 3 && d < 95 ? '' : 'hidden';
            if (!q) return;
            const size = clamp(focal * 2.3 / d, 18, 84);
            n.node.style.opacity = (smooth(95, 70, d) * smooth(4, 8.5, d)).toFixed(2);
            n.node.style.transform = 'translate(' + (q[0] * w).toFixed(1) + 'px,' + (q[1] * h).toFixed(1) + 'px) translate(-50%,-50%) scale(' + (size / 40).toFixed(3) + ')';
        });
    }
    function loop(now) {
        if (!running) return;
        if (!root.getClientRects().length) { pause(); return; }   // un autre écran a pris la place
        requestAnimationFrame(loop);
        const ms = last ? now - last : 16;
        last = now;
        if (!engine.lost()) draw(ms);
    }
    function resume() { if (running || !engine || !ui.ready || !root.getClientRects().length) return; running = true; last = 0; requestAnimationFrame(loop); }
    function pause() { running = false; }

    // --- Le montage --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0, at = 0, slid = false;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; at = e.timeStamp; slid = false; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== id) return;
            const dx = e.clientX - x, dy = e.clientY - y;
            // En course, glisser change de chemin : un chemin par glissement, autant de fois que l'on veut sans lever le doigt.
            if (scene === 'run') { if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) { turnTo(Math.sign(dx)); x = e.clientX; y = e.clientY; slid = true; } else if (dy < -34) { jump(); x = e.clientX; y = e.clientY; slid = true; } else if (dy > 34) y = e.clientY; return; }
            x = e.clientX; y = e.clientY;
            if (goal) turn = [clamp(turn[0] - dx / canvas.clientHeight * 1.2, -0.6, 0.6), clamp(turn[1] + dy / canvas.clientHeight * 0.8, -0.2, 0.35)];
        });
        // Toucher l'écran, sans glisser : on saute.
        canvas.addEventListener('pointerup', e => { if (e.pointerId === id && scene === 'run' && !slid && e.timeStamp - at < 400) jump(); });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    let leave = () => {}, onLeft = null, wired = false;
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        new MutationObserver(() => root && resume()).observe(root, { attributes: true, attributeFilter: ['class'] });
        window.addEventListener('keydown', e => {
            const side = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0, up = e.code === 'ArrowUp' || e.code === 'Space' && !(e.target.closest && e.target.closest('button'));
            if (!running || scene !== 'run' || !side && !up) return;
            e.preventDefault(); if (e.repeat) return;
            if (side) turnTo(side); else jump();
        });
    }
    function open(node, onLeave) {
        close();
        root = node; onLeft = onLeave;
        leave = () => { close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')), turn: turnHint(T('turn')) };
        root.replaceChildren(canvas, ui.layer, ui.turn, ui.veil);
        if (!wired) { wired = true; wire(); }
        const mine = canvas;
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique.
    function close() {
        if (!root) return;
        pause(); clearTimers(); clearWords();
        mode = 'title'; game = race = null; passing = null; act = {}; sparks = [];
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null; forms = {}; meshes = {};
        if (lose) lose.loseContext();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        root.replaceChildren(); root = null;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) {
            const row = el('div', 'mg-row');
            row.append(button('mg-btn', T('flat'), () => { close(); openExodusGame(); }), button('mg-btn is-quiet mg-quit', T('quit'), () => leave()));
            ui.veil.replaceChildren(el('p', '', T('unsupported')), row); ui.veil.classList.add('is-end'); return;
        }
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(root, onLeft); });
        const work = [() => { meshes.land = engine.upload(S.land()); }, () => { meshes.left = engine.upload(S.side(-1)); }, () => { meshes.right = engine.upload(S.side(1)); }].concat(Object.keys(S.FORMS).map(id => () => { forms[id] = engine.upload(S.FORMS[id]()); }));
        const next = () => {
            if (canvas !== mine) return;
            const job = work.shift();
            if (job) { job(); setTimeout(next, 0); return; }
            clock = 0; tune = 0; shift = 0; cam = { eye: [0, 0, 0], target: [0, 0, -1], fov: 56 };
            ui.ready = true;
            touch(); showTitle(); resume();
            const veil = ui.veil;
            setTimeout(() => veil.classList.add('is-off'), 200);
        };
        next();
    }

    // `debug` sert aux essais : avancer d'une image à la fois, aller à une étape, regarder l'état.
    return { open, close, debug: { draw, start, showTitle, turnTo, hop: jump, hit, pause, resume, jump: (k, id) => { start(k); passing = null; while (C.step(game).id !== id) { C.finish(game, true); C.next(game); } dark = 0; enter(); }, set: o => { if ('hour' in o) hour = o.hour; Object.assign(sea, o.sea || {}); }, info: () => ({ mode, game, scene, race, me, sea, hour, act, clock, dark, passing: !!passing, words, cam, quality: engine && engine.quality }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js).
function openSeaGame(fromScreen) {
    showScreen('screen-seagame', 'forward');
    SeaGame.open(document.getElementById('screen-seagame'), () => gamesBackTo(fromScreen || 'screen-main'));
}
