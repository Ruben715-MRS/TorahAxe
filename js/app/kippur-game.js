// =========================================================================
// === « LE SERVICE DE KIPPOUR » : LE JEU EN 3D (onglet « Jouer ») ===
// =========================================================================
// Les étapes, les textes et les règles sont dans js/kippurGameCore.js (avec les sources), les formes dans js/kippurGameScene.js et js/aliyaGameScene.js, le rendu dans js/gl3d.js.
// Ici : les vues, les personnages, les gestes, la marche et les sons. Le Temple et la façon d'y marcher sont ceux de « La montée à Jérusalem ». Monté à l'ouverture (`open`), démonté
// en sortant (`close`). Les textes des boutons : ui/fr.json (kippurgame) ; en anglais, ui/en.js et ui/en-jeux.js (kippurGame).
const KippurGame = (function () {
    'use strict';
    const C = KippurGameCore, A = AliyaGameCore, S = AliyaGameScene, K = KippurGameScene, V = Gl3d.V;
    const { el, button, hebrew, sound, buzz, wide, turnHint } = MishkanGame.ui, { bottomOf, info, question, bounds, clamp, smooth, near, ahead, note } = AliyaGame.ui;
    const EYE = 3.3, AX = A.AXIS, L = A.LEVEL, E = Math.PI / 2, PREFS_KEY = 'torahaxe_kippurgame_prefs_v1';
    const T = (key, vars) => t('kippurgame.' + key, vars);

    let root, canvas, engine, chunks = {}, forms = {}, ui = {};
    let mode = 'title', game = null, clock = 0, last = 0, running = false, frames = 0;
    let walker, cam, goal = null, turn = [0, 0], stick = [0, 0], pilot = false, leg = 0, look = null, rails = null, cut = true;
    let dark = 0, passing = null, exposure = 0.7, shift = 0, shiftGoal = 0, vp = null, snap = '', time = 'day', scene = 'title';
    // Ce qui bouge pendant une étape : `bow` (depuis quand le peuple se prosterne), `burn` (depuis quand l'encens fume, ou -1), `beast` (depuis quand la bête passe), `level` (l'encens dans les mains), `night`, `toss` (le dernier geste).
    let act = {}, spotNodes = [], tune = 0;
    const keys = {}, timers = new Set(), TEMPLE = ['land', 'cityWalls', 'street', 'east', 'west', 'mount', 'porticos', 'soreg', 'courts', 'altar', 'sanctuary', 'interior'];
    function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); }
    function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }
    const step = () => (game ? C.step(game) : null), chapter = () => C.CHAPTERS[game.chapter];
    const calm = () => ({ bow: -99, burn: -1, beast: 0, level: 0, pouring: false, night: null, toss: -9, drawn: false, flags: [] });

    // --- Les vues -----------------------------------------------------------------------------------------------------------------------------------------------
    // Chaque vue : l'œil, le point regardé, l'angle, et de combien l'image monte pour laisser la place au panneau (`lift`). Sans vue : on est dans les yeux du Cohen Gadol.
    const P = L.priests, U = L.ulam, R = K.ROOM, B = K.BATH, D = K.ROAD, at = (o, x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
    const BULL = [-74.6, -345], GOATS = [[-34, -340.5], [-34, -345.5]], TAMID = [-57.5, -345], READ = [26, AX];
    const VIEWS = {
        title: { eye: [52, P + 78, -222], target: [-60, P + 6, -300], fov: 46 },
        room: { eye: at(R, 3.6, 4.6, 6.3), target: at(R, -0.6, 2.2, -3), fov: 52, lift: 0.16 },
        attic: { eye: at(R, -5.6, 4.7, 66.2), target: at(R, 1.2, 2.2, 56.6), fov: 52, lift: 0.16 },
        court: { eye: [-31, P + 14, -261], target: [-58, P + 7, -322], fov: 46, lift: 0.14 },
        gate: { eye: [139.5, L.mount + 4.4, -306], target: [129.5, L.mount + 2.6, -319.5], fov: 46, lift: 0.2 },
        roof: { eye: [-60, P + 70, -352], target: [120, P + 54, -300], fov: 50, lift: 0.1 },
        bath: { eye: at(B, 1.5, 5, 12.4), target: at(B, -0.6, 2.8, -2), fov: 50, lift: 0.2 },
        gold: { eye: [-89.4, U + 3.1, AX - 2.6], target: [-95.4, U + 2.1, AX], fov: 44, lift: 0.18 },
        altarTop: { eye: [-30, P + 40, -286], target: [-56, P + 6, -319], fov: 44, lift: 0.08 },
        menorah: { eye: [-136.8, U + 3.5, AX + 1.6], target: [-144, U + 2.1, AX + 6.4], fov: 46, lift: 0.18 },
        herd: { eye: [-42, P + 5.4, -356], target: [-55, P + 1.6, -345], fov: 46, lift: 0.2 },
        bull: { eye: [-67.4, P + 4.6, -336.6], target: [-74.4, P + 2.1, -343.4], fov: 46, lift: 0.22 },
        people: { eye: [-38.4, P + 7.4, -352], target: [-27.6, P + 0.2, -329], fov: 50, lift: 0.16 },
        goats: { eye: [-41.6, P + 4.2, -336.8], target: [-35.2, P + 1.7, -343.4], fov: 46, lift: 0.22 },
        urn: { eye: [-40.9, P + 3.5, -343], target: [-36.8, P + 1.85, -343], fov: 50, lift: 0.22 },
        coals: { eye: [-57, P + 18.5, -300], target: [-57, P + 9.2, -314.5], fov: 46, lift: 0.1 },
        incense: { eye: [-66, P + 3.3, -346], target: [-62, P - 0.4, -340], fov: 52, lift: 0.2 },
        inner: { eye: [-163.5, U + EYE, AX], target: [-168, U + 1.6, AX], fov: 60, lift: 0.14 },
        veil: { eye: [-148.6, U + EYE, AX + 0.4], target: [-157, U + 4.4, AX], fov: 60, lift: 0.1 },
        goldAltar: { eye: [-135.9, U + 4.9, AX + 0.9], target: [-138.9, U + 1.7, AX], fov: 44, lift: 0.14 },
        lastGoat: { eye: [-40, P + 4, -338.6], target: [-35.3, P + 1.8, -343.2], fov: 46, lift: 0.22 },
        road: { eye: at(D, K.lane(18) + 9, 6 + K.dune(K.lane(18) + 9, 18), 18), target: at(D, K.lane(-30), 2 + K.dune(K.lane(-30), -30), -30), fov: 46, lift: 0.18 },
        towers: { eye: at(D, 6, 32, 46), target: at(D, 6, 11, -120), fov: 52, lift: 0.04 },
        reading: { eye: [37, L.women + 6, AX - 9], target: [26, L.women + 2.4, AX], fov: 46, lift: 0.2 },
        rams: { eye: [-41, P + 4.6, -354], target: [-52, P + 1.5, -345], fov: 46, lift: 0.2 },
        end: { eye: [146.5, L.mount + 5.4, AX + 8.5], target: [131, L.mount + 3, AX - 0.5], fov: 48, lift: 0.18 }
    };
    const areaOf = v => (v === 'room' || v === 'attic' ? v : v === 'bath' ? 'bath' : v === 'road' || v === 'towers' ? 'road' : 'temple');
    const area = () => areaOf(scene);
    // Trop loin pour que la caméra y glisse : on y passe par un court moment de noir.
    const remote = id => areaOf(id) !== area() || OWN_EYES.indexOf(id) >= 0 !== OWN_EYES.indexOf(scene) >= 0 || !!VIEWS[id] && V.len(V.sub(VIEWS[id].eye, cam.eye)) > 26;
    // Les vues que l'on voit de ses propres yeux, dans la maison ou devant ses mains.
    const OWN_EYES = ['walk', 'inner', 'veil', 'menorah', 'goldAltar', 'incense', 'coals', 'urn', 'altarTop', 'roof'];
    const behind = () => scene === 'inner' || !!rails;

    // --- Les gens ------------------------------------------------------------------------------------------------------------------------------------------------
    // La foule des cours : [forme, x, z, cap]. Les cohanim près de l'autel, le peuple dans la cour d'Israël et dans celle des femmes. Tous regardent vers le Sanctuaire.
    const CROWD = [], HALL = [];
    for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, r = Math.floor(k / 2), lane = r % 3, z = AX + s * (4.4 + Math.floor(r / 3) * 4.4 + lane * 1.2 + (s < 0 ? 0 : 0.8)); if (z < -339 && lane === 0) continue; CROWD.push([lane === 0 ? (r % 2 ? 'kohenA' : 'kohenB') : 'folk' + 'ABC'[(r + lane) % 3], lane === 0 ? -31.4 : lane === 1 ? -26.4 : -24.4 + 0.3 * (r % 2), z, -E + 0.16 * Math.sin(k * 2.7)]); }
    [[-46, -352], [-50, -356], [-44, -358], [-54, -361], [-40, -354], [-47, -364]].forEach((p, k) => CROWD.push([k % 2 ? 'kohenA' : 'kohenB', p[0], p[1], 2.6 - 0.2 * k]));
    for (let k = 0; k < 26; k++) { const a = -1.15 + (k % 13) * 0.19, r = 9 + Math.floor(k / 13) * 2.4 + 0.5 * Math.sin(k * 3); HALL.push(['folk' + 'ABC'[k % 3], READ[0] + Math.cos(a) * r, READ[1] + Math.sin(a) * r, Math.atan2(-Math.cos(a), Math.sin(a))]); }
    function pose(k) { const d = clock - act.bow - 0.09 * (k % 9); return d < 0 || d > 8.6 ? 'stand' : d < 0.45 || d > 8 ? 'bend' : 'flat'; }
    const wearing = () => (game && mode !== 'title' ? C.wear(game.chapter, game.i, game.phase === 'show' ? 9 : game.k) : 'white');
    const dress = arms => { const w = wearing(); return w === 'own' ? 'own' : w + (w === 'gold' && arms !== 'Down' ? 'Hold' : arms); };

    // Les personnages et les bêtes de la vue. `put(forme, x, y, z, cap, taille, marche)`.
    function cast(put) {
        const s = step(), id = s ? s.id : '', shown = game && game.phase === 'show', idle = [clock * 2, 0.05];
        const cg = (arms, x, y, z, yaw) => put(dress(arms), x, y, z, yaw, 1, idle);
        if (scene === 'room') {
            const y = R[1];
            if (id === 'night') { cg('Down', R[0] - 1.4, y, R[2] - 1.6, 0.5); [[1.3, -4, 'kohenA'], [2.7, -2.7, 'kohenB'], [-0.6, -5, 'kohenA']].forEach((p, k) => put(p[2] + '_stand', R[0] + p[0], y, R[2] + p[1], Math.atan2(-1.4 - p[0], p[1] + 1.6), 1, [clock * 6 + k, act.night && clock - act.toss < 0.5 ? 0.3 : 0.05])); }
            else { cg('Down', R[0] - 1.8, y, R[2] - 2.4, 1.1); put('sage1', R[0] + 1.6, y, R[2] - 3.2, -1.3, 1, idle); put('sage2', R[0] + 2.6, y, R[2] - 1.2, -1.5, 1, idle); if (id === 'ashes') put('kohenA_stand', R[0] - 3.6, y, R[2] - 3.6, 2, 1, idle); }
        } else if (scene === 'attic') { const y = R[1], z = R[2] + 60; cg('Down', R[0] - 0.6, y, z - 1.8, 0.7); put('sage1', R[0] + 1.2, y, z - 3.4, -2.3, 1, idle); put('sage2', R[0] - 0.4, y, z - 4.6, 3, 1, idle); put('kohenB_stand', R[0] + 5.2, y, z - 2, -1.4, 1, idle); }
        else if (scene === 'bath') {
            // Derrière le drap, on ne voit rien ; devant, le Cohen Gadol est toujours habillé.
            const moves = C.changeMoves(s), done = shown ? moves.length : game.k, off = moves.indexOf('off'), on = moves.indexOf('on'), next = 'fold' + s.to.charAt(0).toUpperCase() + s.to.slice(1);
            if (done <= off || done > on) put(wearing() === 'own' ? 'own' : wearing() + 'Down', B[0] + 2.4, B[1], B[2] + 4, Math.PI - 0.25, 1, idle);
            if (done <= on) put(next, 0, 0, 0, 0);
            put('sheet', 0, 0, 0, 0); put('kohenA_stand', B[0] - 4.8, B[1], B[2] + 4.4, 1.2, 1, idle);
        } else if (scene === 'road') {
            const z = id === 'cliff' ? -150 : -14 - 9 * Math.min(1, (clock - act.beast) / 14), x = K.lane(z), y = D[1] + K.dune(x, z) + 0.12, yaw = Math.atan2(K.lane(z - 2) - x, 2);
            put('folkB_stand', D[0] + x, y, D[2] + z, yaw, 1, [clock * 6, 0.45]); put('goatHead', D[0] + x + 1.7, y, D[2] + z - 1.4, yaw, 1, [clock * 6, 0.4]);
            K.TOWERS.forEach((p, k) => { put('folkA_stand', p[0], p[1] + K.TOWER_H, p[2], k % 2 ? 0.6 : -0.6, 1.35, idle); if (id === 'flags' && C.TOWERS - 1 - k < game.k) put('flag', p[0] + 0.8, p[1] + K.TOWER_H + 3.4 + Math.sin(clock * 7 + k) * 0.8, p[2], Math.sin(clock * 5 + k) * 0.7, 1.9); });
        } else {
            CROWD.forEach((p, k) => put(p[0] + '_' + pose(k), p[1], A.mountY(p[1], p[2]), p[2], p[3], 1, [clock * 2 + k, pose(k) === 'stand' ? 0.05 : 0]));
            if (scene === 'reading' || id === 'toRead') HALL.forEach((p, k) => put(p[0] + '_stand', p[1], L.women, p[2], p[3], 1, [clock * 2 + k, 0.05]));
            const goats = game && chapter().id === 'white' && game.i >= 5, tied = goats && (id === 'vidui2' || id === 'ribbon' && shown);
            if (goats && id !== 'vidui2') GOATS.forEach((g, k) => put(tied ? (k === act.away ? 'goatHead' : 'goatNeck') : 'goat', g[0], P, g[1], -E, 1, idle));
            if (goats && id !== 'vidui2') put('urn', -37.2, P, -343, 0, 0.8);
            if (goats && scene === 'urn' && act.drawn) { const up = smooth(0, 0.6, clock - act.toss), hachem = game.side === 'right' ? 1 : -1; [-1, 1].forEach(q => put('lot', -37.2 - 0.05, P + 1.5 + up * (shown && q === hachem ? 1.05 : 0.5), -343 + q * 0.42, -E, 2, null)); }
            if (scene === 'goats') { cg('Down', -38.3, P, -343, E); put('kohenB_stand', -38.6, P, -341.2, E, 1, idle); put('sage2', -38.6, P, -344.8, E, 1, idle); }
            if (game && chapter().id === 'white') put('bull', BULL[0], P, BULL[1], Math.PI + 0.12, 1, idle);
            if (scene === 'bull') put('whiteBull', -73.35, P, -342.45, -E, 1, idle);
            if (scene === 'gold') cg('Down', -95.4, U, AX, E - 0.36);
            if (scene === 'lastGoat' || scene === 'people' && id === 'vidui3') { put('goatHead', GOATS[0][0], P, -343, -E, 1, idle); put('whiteGoat', -36.25, P, -343, E, 1, idle); }
            if (id === 'toTamid' || id === 'corners') put('lamb', TAMID[0], P, TAMID[1], 1.2, 1, idle);
            if (scene === 'herd') { put('bull', -57, P, -347, 1.9, 1, idle); for (let k = 0; k < 7; k++) put('lamb', -50.5 - (k % 4) * 2, P, -344.6 + Math.floor(k / 4) * 2.4 + 0.5 * Math.sin(k * 3), 1.7 + 0.5 * Math.sin(k * 2), 1, idle); cg('Down', -52.5, P, -349.6, 2.4); }
            if (scene === 'rams') { put('ram', -51, P, -345.6, 1.9, 1, idle); put('ram', -53.6, P, -343.2, 1.5, 1, idle); put('goat', -56.6, P, -346, 1.8, 1, idle); cg('Down', -50, P, -348.6, 2.2); }
            if (scene === 'gate') {
                const y = L.mount;
                cg('Down', 130, y, AX - 4.6, 2.5); put('sage1', 131.4, y, AX - 6.4, 2.6, 1, idle); put('kohenA_stand', 128, y, AX - 7, 2.4, 1, idle);
                if (id === 'parade' && !shown) { const look = ['bull', 'ram', 'lamb'][C.wanted(game)], d = Math.min(11, (clock - act.beast) * 4.2); put(look, 131.4, y, AX + 9.6 - d, 0, 1, [clock * 6, d < 11 ? 0.45 : 0.05]); }
                else [['bull', 135, 2], ['ram', 131, 4], ['lamb', 129, 1.5]].forEach(p => put(p[0], p[1], y, AX + p[2], -0.6, 1, idle));
            }
            if (scene === 'reading') { const got = shown || s.id !== 'scroll'; cg('Hold', READ[0], L.women, READ[1], E); [['folkB', 2.6], ['folkA', 4], ['sage2', 5.4]].forEach((p, k) => put(p[0] + (k < 2 ? '_stand' : ''), READ[0] - 0.8, L.women, READ[1] + p[1], E, 1, idle)); const z = got ? 0 : [2.6, 4, 5.4][Math.min(2, Math.max(0, game.k - 1))]; put('scroll', READ[0] + (got ? 0.95 : 0.2), L.women + 1.55, READ[1] + z, E, 0.85); }
            if (scene === 'end') { put('own', 134, L.mount, AX, E, 1, [clock * 4.5, 0.3]); for (let k = 0; k < 24; k++) { const q = k % 2 ? 1 : -1, x = 141 - Math.floor(k / 2) * 2.1; put(['folkA', 'folkB', 'kohenA', 'folkC', 'kohenB'][k % 5] + '_stand', x, A.mountY(x, AX), AX + q * (2.6 + (k % 3) * 0.7), E + 0.1 * Math.sin(k), 1, [clock * 4.5 + k, 0.3]); } }
        }
    }

    // --- Les sons ---------------------------------------------------------------------------------------------------------------------------------------------------
    const ctxNow = () => (typeof getAudioCtx === 'function' ? getAudioCtx() : null);
    // Les Lévites et leurs lyres ; quand le peuple se prosterne, un seul accord grave.
    function music() {
        const s = step();
        if (clock < tune || !(s && s.choir && game.phase !== 'done' || scene === 'end')) return;
        tune = clock + 5.6;
        const ctx = ctxNow(); if (!ctx) return;
        [[220, 330, 440], [174.6, 261.6, 440], [196, 293.7, 392], [220, 329.6, 523.3]].forEach((c, k) => c.forEach((n, q) => note(ctx, n, ctx.currentTime + 0.05 + k * 1.3 + q * 0.09, 1.5, 0.03, 'triangle')));
    }
    function chord() { const ctx = ctxNow(); if (ctx) [110, 164.8, 220, 277.2].forEach((n, q) => note(ctx, n, ctx.currentTime + 0.05 + q * 0.12, 4.2, 0.035, 'sine')); }
    function finger() { const ctx = ctxNow(); if (ctx) [1900, 1250].forEach((n, q) => note(ctx, n, ctx.currentTime + q * 0.012, 0.05, 0.07, 'square')); }
    function splash() { const ctx = ctxNow(); if (ctx) for (let k = 0; k < 9; k++) note(ctx, 320 + 460 * ((k * 0.618) % 1), ctx.currentTime + k * 0.045, 0.16, 0.03, 'sine'); }
    const good = k => { sound('playCorrectSound', 1 + (k || 0) * 0.04); buzz(12); }, bad = () => { sound('playWrongSound'); buzz(40); };

    // --- Les panneaux ------------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.bar = null; ui.moves = null; }
    function clearSpots() { spotNodes.forEach(s => s.node.remove()); spotNodes = []; }
    function spotAt(label, point, fn, aria) { const node = button('mg-spot', label, fn); if (aria) node.setAttribute('aria-label', aria); node.style.visibility = 'hidden'; ui.layer.before(node); spotNodes.push({ node, point }); }
    function topBar(right) {
        const top = el('div', 'mg-top');
        top.append(button('mg-icon mg-quit', mode === 'title' ? T('quit') : T('chapters'), mode === 'title' ? () => leave() : showTitle));
        const mid = el('div', 'kg-mid');
        if (mode === 'play') {
            const steps = el('div', 'mg-steps'), n = chapter().steps.length;
            steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', T('step_aria', { n: Math.min(game.i + 1, n), total: n }));
            for (let k = 0; k < n; k++) { const r = game.results.find(x => x.id === chapter().steps[k].id); steps.append(el('i', k === game.i && game.phase !== 'show' ? 'is-now' : k > game.i ? '' : r && !r.right ? 'is-late' : 'is-right')); }
            const c = C.counts(game.chapter, game.i, game.phase === 'show' ? 9 : game.k);
            mid.append(steps, el('p', 'kg-counts', T('counts', { dips: c.dips, washes: c.washes })));
        }
        top.append(mid);
        (right || []).forEach(b => top.append(b));
        return top;
    }
    const cards = (list, pick) => question(list.ask, list.wrong, list.items, pick);
    // Un bouton et une jauge : la nuit, la poignée d'encens.
    function gauge(text, wrong, label, zone) {
        const q = el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), text), bar = el('div', 'kg-bar'), fill = el('i'), b = button('mg-btn kg-big', label, () => {});
        q.setAttribute('role', 'status');
        if (zone) { const z = el('b'); z.style.left = zone[0] * 100 + '%'; z.style.width = (zone[1] - zone[0]) * 100 + '%'; bar.append(z); }
        bar.append(fill); bar.setAttribute('aria-hidden', 'true');
        layer(topBar(), bottomOf(q, bar, b));
        ui.bar = fill; ui.ask = q;
        return b;
    }

    // --- Le déroulé ---------------------------------------------------------------------------------------------------------------------------------------------------
    function loadPrefs() { const p = QuizUI.loadPrefs(PREFS_KEY); return p && p.done && typeof p.done === 'object' ? p : { done: {} }; }
    function showTitle() {
        clearTimers(); clearSpots();
        mode = 'title'; game = null; rails = null; passing = null; dark = 0; act = calm(); time = 'dawn'; turn = [0, 0]; walker.on = false;
        see('title');
        const box = el('div', 'mg-title kg-title'), list = el('div', 'kg-chapters'), done = loadPrefs().done, first = Math.max(0, C.CHAPTERS.findIndex(c => !(c.id in done)));
        box.append(hebrew('עֲבוֹדַת יוֹם הַכִּפּוּרִים', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle')));
        C.CHAPTERS.forEach((c, k) => {
            const b = button('kg-chapter' + (k === first ? ' is-next' : ''), '', () => { wide(); start(k); }), n = done[c.id];
            b.append(el('span', '', (k + 1) + '. ' + c.name), el('small', '', c.id in done ? T('score', { n: n, total: C.total(k) }) : c.text));
            if (c.id in done) b.classList.add('is-done');
            list.append(b);
        });
        layer(topBar(), box, bottomOf(list));
    }
    function start(k) {
        clearTimers(); clearSpots();
        mode = 'play'; game = C.createGame(k); rails = null; act = calm(); turn = [0, 0]; tune = 0;
        enter();
    }
    function see(id) {
        const v = VIEWS[id];
        cut = remote(id) || scene === 'walk' && id !== 'inner';
        scene = id; turn = [0, 0]; look = null;
        goal = v ? { eye: v.eye, target: v.target, fov: v.fov, speed: 1.8 } : null;
        shiftGoal = v ? v.lift || 0 : 0;
    }
    // Un court moment de noir quand le lieu ou l'heure changent.
    function through(fn) { stick = [0, 0]; pilot = false; passing = fn; layer(); clearSpots(); }
    function enter() {
        const s = step();
        if (!s) { finish(); return; }
        const when = s.time || chapter().time, id = s.view || (s.type === 'path' ? 'veil' : 'walk'), jump = scene === 'title' || when !== time || s.type === 'walk' || remote(id) || s.id === 'back' && scene !== 'inner' || (scene === 'inner') !== (id === 'inner') && !rails;
        const go = () => { time = when; rails = null; act.burn = s.smoke ? (act.burn < 0 ? Math.max(0, clock - 30) : act.burn) : -1; act.beast = clock; act.drawn = false; see(id); play(); };
        if (jump) through(go); else go();
    }
    function play() {
        const s = step();
        clearSpots();
        if (s.type === 'walk') startWalk(s);
        else if (s.type === 'tell') layer(topBar(), info(s, s.act, done));
        else if (s.type === 'path') layer(topBar(), info(s, s.act, () => startRails()));
        else if (s.game) GAMES[s.game](s);
        else ask();
    }
    // Les questions, les gestes dans l'ordre, les endroits à toucher, les habits : la même règle (C.answer) ; `wrong` : l'indice après une erreur.
    function ask(wrong) {
        const s = step(), g = game, pick = id => {
            const want = C.wanted(g), r = C.answer(g, id);
            if (r === 'wrong') { bad(); ask(T('not_yet', { hint: s.type === 'change' ? C.MOVE_HINTS[want] : s.hint })); return; }
            if (!r) return;
            good(g.k);
            if (s.type === 'change') { if (id === 'dip') splash(); else if (id === 'wash') sound('playArcadeSfx', 'drop'); else sound('playCardSlideSound'); }
            if (r === 'more') ask(); else right();
        };
        clearSpots();
        if (s.type === 'spots') {
            layer(topBar(), bottomOf(el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), wrong || (g.k ? T('spots_next') : s.ask))));
            g.choices.forEach(k => { const p = s.spots[k]; spotAt(p.name, s.id === 'horns' ? [A.THINGS.goldAltar[0] + p.x * 1.5, U + 2.1, AX + p.z * 1.5] : [p.x, P + 10.4, p.z], () => pick(k)); });
            return;
        }
        const items = s.type === 'change' ? g.choices.map(id => C.MOVES.find(m => m.id === id)) : g.choices.map(k => ({ id: k, name: (s.items || s.choices)[k], he: s.hes && s.hes[k] }));
        const text = wrong || (s.type === 'change' ? T(g.k ? 'change_next' : 'change_ask', { title: s.title }) : s.type === 'seq' && g.k ? T('seq_next') : s.ask);
        layer(topBar(), cards({ ask: text, wrong: !!wrong, items }, pick));
        if (items.length > 3) ui.layer.querySelector('.mg-cards').classList.add('is-many');
    }
    // L'étape est réussie : on montre, on lit, on continue.
    function right() {
        const s = step();
        clearSpots();
        if (s.bow) { see('people'); act.bow = clock + 0.8; later(chord, 800); }
        if (s.burn) { act.burn = clock; sound('playArcadeSfx', 'drop'); }
        layer(topBar(), info(s, T('continue'), done));
    }
    function done() { if (game.phase === 'do') C.answer(game); if (!C.next(game)) return; clearTimers(); act.toss = -9; enter(); }

    // --- Les gestes ------------------------------------------------------------------------------------------------------------------------------------------------------
    const GAMES = {
        parade: function again(s, wrong) {
            layer(topBar(), cards({ ask: typeof wrong === 'string' ? wrong : s.ask, wrong: typeof wrong === 'string', items: C.PARADE.map((p, k) => ({ id: k, name: p.name, he: p.he })) }, id => {
                const r = C.answer(game, id);
                if (r === 'wrong') { bad(); again(s, T('not_yet', { hint: T('parade_hint') })); return; }
                good(game.k); act.beast = clock;
                if (r === 'more') again(s); else right();
            }));
        },
        // La nuit commence au premier claquement de doigts.
        awake: s => {
            act.night = C.night();
            let on = false;
            const b = gauge(s.ask, false, T('snap'));
            b.onclick = () => { if (!act.night) return; finger(); buzz(8); act.toss = clock; if (on) act.night = C.awake(act.night, 0, true); on = act.nightOn = true; };
        },
        handful: function again(s, wrong) {
            const b = gauge(typeof wrong === 'string' ? wrong : s.ask, typeof wrong === 'string', T('hold'), C.FULL);
            const press = e => { if (e.type === 'keydown' && (e.repeat || e.code !== 'Space' && e.code !== 'Enter')) return; e.preventDefault(); act.pouring = true; };
            const release = e => {
                if (!act.pouring || e.type === 'keyup' && e.code !== 'Space' && e.code !== 'Enter') return;
                act.pouring = false;
                const r = C.handful(act.level);
                if (r === 'good') { good(3); C.answer(game); right(); return; }
                bad(); C.miss(game);
                if (r === 'high') act.level = 0;
                again(s, T(r === 'low' ? 'handful_low' : 'handful_high'));
            };
            b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); press(e); }); b.addEventListener('keydown', press);
            ['pointerup', 'pointercancel', 'keyup'].forEach(n => b.addEventListener(n, release));
            b.addEventListener('contextmenu', e => e.preventDefault());
        },
        lots: s => {
            const choose = wrong => {
                const lots = game.side === 'right' ? [C.LOTS[1], C.LOTS[0]] : C.LOTS;   // main gauche, puis main droite
                layer(topBar(), cards({ ask: wrong || T('lots_ask'), wrong: !!wrong, items: ['left', 'right'].map((h, k) => ({ id: h, name: T('hand_' + h), he: lots[k].he })) }, id => {
                    if (C.answer(game, id) === 'wrong') { bad(); choose(T('not_yet', { hint: T('lots_hint') })); return; }
                    good(2); act.away = id === 'right' ? 1 : 0; right();
                }));
            };
            layer(topBar(), bottomOf(el('p', 'mg-ask', s.ask), button('mg-btn kg-big', s.act, () => { sound('playCardSlideSound'); buzz(12); act.drawn = true; act.toss = clock; layer(topBar()); later(() => choose(), 700); })));
        },
        count: function again(s, wrong) {
            const pick = id => {
                const r = C.answer(game, id);
                if (r === 'wrong') { bad(); again(s, T('not_yet', { hint: T('count_hint') })); return; }
                act.toss = clock; good(game.k);
                if (r === 'more') again(s); else right();
            };
            const word = typeof wrong === 'string' ? wrong : game.k ? T(game.k === 1 ? 'count_first' : 'count_down', { said: C.COUNT[game.k - 1].name }) : s.ask;
            if (s.learn) { layer(topBar(), cards({ ask: word, wrong: typeof wrong === 'string', items: game.choices.map(k => ({ id: k, name: C.COUNT[k].name, he: C.COUNT[k].he })) }, pick)); return; }
            const c = C.COUNT[game.k], b = button('mg-btn kg-big', '', () => { if (clock - act.toss > 0.28) pick(game.k); });
            b.append(hebrew(c.he), document.createTextNode(c.name));
            layer(topBar(), bottomOf(el('p', 'mg-ask', s.ask), b));
        },
        // La nouvelle vient du désert : la tour la plus lointaine d'abord. Chaque guetteur agite son étoffe quand il voit celle d'avant.
        flags: s => {
            const paint = wrong => {
                clearSpots();
                layer(topBar(), bottomOf(el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), wrong || s.ask)));
                for (let k = game.k; k < C.TOWERS; k++) { const p = K.TOWERS[C.TOWERS - 1 - k]; spotAt('⚑', [p[0], p[1] + K.TOWER_H + 5, p[2]], () => { const r = C.answer(game, k); if (r === 'wrong') { bad(); paint(T('not_yet', { hint: T(game.k ? 'flags_hint' : 'flags_first') })); return; } good(game.k); sound('playCardSlideSound'); if (r === 'more') paint(); else later(right, 900), clearSpots(); }, T('tower_aria', { n: k + 1 })); }
            };
            paint();
        },
        lamps: function again(s) {
            layer(topBar(), bottomOf(el('p', 'mg-ask', s.ask), button('mg-btn kg-big', s.act, () => { const r = C.answer(game, game.k); good(game.k); if (r === 'more') again(s); else right(); })));
        }
    };

    // --- Marcher -----------------------------------------------------------------------------------------------------------------------------------------------------------
    function startWalk(s) {
        leg = 0; pilot = false; walker = { x: s.from[0], z: s.from[1], yaw: s.from[2], pitch: 0, up: true, kohen: true, step: 0, y: A.mountY(s.from[0], s.from[1]), on: true };
        const pad = el('div', 'mg-stick'), knob = el('i'), go = button('mg-icon', T('guide'), () => { pilot = true; });
        pad.append(knob); pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; pilot = false; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
        pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        const box = el('div', 'mg-visit-note', s.go); box.setAttribute('role', 'status');
        layer(topBar([go]), bottomOf(box)); ui.layer.append(pad); pad.style.pointerEvents = 'auto'; stick = [0, 0];
    }
    // Entre les parokhot : il avance tout seul, jusqu'à la pierre (Yoma 5:1).
    function startRails() { sound('playCardSlideSound'); layer(topBar()); walker = { x: A.OUT[0], z: A.OUT[1], yaw: -E, pitch: 0, up: true, kohen: true, step: 0, y: U, on: true }; see('walk'); cut = false; rails = A.KIPPUR.slice(); }
    const turnTo = (x, z, rate, dt) => { let e = Math.atan2(x - walker.x, walker.z - z) - walker.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); walker.yaw += e * near(rate, dt); return Math.abs(e); };
    function walk(dt) {
        dark = clamp(dark + (passing ? dt : -dt) / 0.45, 0, 1);
        if (passing && dark === 1) { const go = passing; passing = null; go(); return; }
        const s = step();
        if (passing || mode !== 'play' || !walker.on || goal) return;
        if (rails && rails.length) {
            const to = rails[0], d = Math.hypot(to[0] - walker.x, to[1] - walker.z), e = turnTo(to[0], to[1], 4.5, dt), v = Math.min(d, 3 * dt * clamp(1.15 - e, 0.04, 1));
            walker.x += (to[0] - walker.x) / (d || 1) * v; walker.z += (to[1] - walker.z) / (d || 1) * v; walker.step += v;
            if (d < 0.12) { rails.shift(); if (!rails.length) done(); }
            return;
        }
        if (s.type !== 'walk' || game.phase !== 'do') return;
        const side = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0), fwd = clamp((keys.ArrowUp || keys.KeyW || keys.KeyZ ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - stick[1], -1, 1);
        if (side || fwd || stick[0]) pilot = false;
        const max = A.inHoly(walker) ? 4.8 : 8;
        leg = C.guide(walker, s.way, leg);
        let dx, dz;
        if (pilot) {
            const to = s.way[leg], d = Math.hypot(to[0] - walker.x, to[1] - walker.z), e = turnTo(to[0], to[1], 3, dt), v = Math.min(d, max * dt * clamp(1.25 - e, 0.12, 1));
            walker.pitch += (0.02 - walker.pitch) * near(1.5, dt); dx = (to[0] - walker.x) / (d || 1) * v; dz = (to[1] - walker.z) / (d || 1) * v;
        } else {
            walker.yaw += (side * 1.7 + stick[0] * Math.abs(stick[0]) * 1.5) * dt;
            const v = max * dt, c = Math.cos(walker.yaw), q = Math.sin(walker.yaw), r = stick[0] * 0.45;
            dx = (q * fwd + c * r) * v; dz = (-c * fwd + q * r) * v;
        }
        const n = A.walk(walker, dx, dz);
        walker.step += Math.hypot(n.x - walker.x, n.z - walker.z); walker.x = n.x; walker.z = n.z;
        if (C.arrived(walker, s.way)) { good(1); stick = [0, 0]; done(); }
    }
    // Ce qui avance tout seul dans un geste : la nuit, l'encens qui remplit les mains.
    function tick(dt) {
        const s = step();
        if (!s || passing || game.phase !== 'do') return;
        if (s.game === 'awake' && act.night && act.nightOn) {
            const n = C.awake(act.night, dt, false);
            if (n.dozed > act.night.dozed) { C.miss(game); buzz(60); if (ui.ask) { ui.ask.textContent = T('dozed'); ui.ask.classList.add('is-wrong'); } }
            act.night = n;
            if (n.left <= 0) { act.night = null; C.answer(game); good(3); right(); return; }
        }
        if (s.game === 'handful' && act.pouring) act.level = Math.min(1, act.level + dt * 0.36);
        if (ui.bar) { const k = s.game === 'awake' ? (act.night ? act.night.level : 1) : act.level; ui.bar.style.transform = 'scaleX(' + k.toFixed(3) + ')'; ui.bar.classList.toggle('is-low', s.game === 'awake' && k < 0.3); }
    }

    function finish() {
        const n = C.found(game), k = game.chapter, c = chapter(), total = C.total(k), gain = progressRecord('kippurgame', n * 100, total * 100), prefs = loadPrefs();
        prefs.done[c.id] = Math.max(n, prefs.done[c.id] || 0); QuizUI.savePrefs(PREFS_KEY, prefs);
        const lastOne = k === C.CHAPTERS.length - 1, go = () => {
            mode = 'end'; time = lastOne ? 'dusk' : time; rails = null; act.burn = -1; see(lastOne ? 'end' : k === 0 ? 'roof' : 'court');
            sound('playVictorySound');
            const box = el('div', 'mg-verse'), row = el('div', 'mg-row');
            if (c.verse) box.append(hebrew(c.verse.he, 'p'), el('p', '', T('verse', { text: c.verse.text, ref: c.verse.source })));
            box.append(el('p', '', c.end), el('p', '', T(n > 1 ? 'found_many' : 'found_one', { n: n, total: total })));
            if (gain) box.append(el('p', 'mg-gain', gain));
            row.append(lastOne ? button('mg-btn', T('chapters'), showTitle) : button('mg-btn', T('next', { name: C.CHAPTERS[k + 1].name }), () => start(k + 1)), button('mg-btn is-quiet', T('replay'), () => start(k)));
            box.append(row);
            // Le dernier soir, on regarde d'abord tout le peuple raccompagner le Cohen Gadol.
            const show = () => layer(topBar(), bottomOf(box));
            if (lastOne) { layer(topBar()); later(show, 6500); } else show();
        };
        through(go);
    }

    // --- La caméra --------------------------------------------------------------------------------------------------------------------------------------------------------------
    function camera(dt) {
        walker.y += (A.mountY(walker.x, walker.z) - walker.y) * near(9, dt);
        let g = goal, k = cut ? 1 : near(goal ? goal.speed : 24, dt);
        if (scene === 'title') { const a = clock * 0.05; g = { eye: V.add(VIEWS.title.eye, [16 * Math.sin(a), 5 * Math.sin(a * 1.7), 14 * Math.cos(a)]), target: VIEWS.title.target, fov: 46 }; }
        else if (!goal) { const eye = [walker.x, walker.y + EYE + Math.sin(walker.step * 1.5) * 0.06, walker.z]; g = { eye, target: ahead(eye, walker.yaw, walker.pitch), fov: 60 }; if (V.len(V.sub(cam.eye, eye)) > 5) k = 1; }
        cam.eye = V.mix(cam.eye, g.eye, k); cam.target = V.mix(cam.target, g.target, k); cam.fov += (g.fov - cam.fov) * k; cut = false;
        let target = cam.target; const eye = cam.eye;
        if (goal) { const d = V.sub(target, eye), c = Math.cos(turn[0]), s = Math.sin(turn[0]); target = V.add(eye, [d[0] * c - d[2] * s, d[1] + turn[1] * V.len(d), d[0] * s + d[2] * c]); }
        const tall = canvas.clientHeight > canvas.clientWidth;
        shift += (shiftGoal * (tall ? 1.25 : 1) - shift) * (k === 1 ? 1 : near(2, dt));
        const wideK = clamp((scene === 'towers' || scene === 'title' ? 1.9 : 1.35) / (canvas.clientWidth / Math.max(1, canvas.clientHeight)), 1, 1.9);
        return { eye, target, fov: 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * wideK), near: 0.25, shift };
    }

    // --- Une image -----------------------------------------------------------------------------------------------------------------------------------------------------------------
    const FLAME = [R[0] + 7.2, R[1] + 3, R[2] - 4.4], FLAME2 = [R[0] - 3.2, R[1] + 5, R[2] + 57];
    // Pendant le noir qui sépare deux lieux, l'étape a déjà avancé : on garde les personnages et la lumière de celle qui finit.
    let seen = null, players = [];
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000);
        clock += dt; frames++;
        walk(dt); tick(dt); music();
        const c = camera(dt), light = K.light(time), fwd = V.norm(V.sub(c.target, c.eye)), place = area(), where = place === 'attic' ? 'room' : place, s = passing ? seen : step(), fx = Math.hypot(fwd[0], fwd[2]) || 1;
        seen = s;
        if (!passing) { players = []; cast((...p) => players.push(p)); }
        const far = scene === 'title' || scene === 'roof', focus = far ? [-50, 140, -300] : goal ? V.mix(c.eye, c.target, where === 'road' ? 1 : 0.9) : [c.eye[0] + fwd[0] / fx * 34, walker.y + 4, c.eye[2] + fwd[2] / fx * 34];
        const size = far ? 190 : where === 'road' ? (scene === 'towers' ? 170 : 60) : where !== 'temple' ? 17 : goal ? 34 : 70, grid = size / 16, center = focus.map(v => Math.round(v / grid) * grid), key = center.join() + size + time;
        const shadows = key !== snap || frames % 2 === 0; snap = key;
        const inside = where === 'temple' && c.eye[0] < A.HOUSE.holy && c.eye[0] > A.HOUSE.back && Math.abs(c.eye[2] - AX) < 10 && c.eye[1] > U && c.eye[1] < U + 40, dim = inside && (behind() && c.eye[0] < A.HOUSE.veil + 1.5);
        const sleepy = act.night ? 0.35 + 0.65 * smooth(0, 0.7, act.night.level) : 1, want = (dim ? 1.15 : inside ? 1.25 : where === 'room' ? (time === 'night' ? 1.35 : 1.15) : light.exp) * sleepy;
        exposure += (want - exposure) * (cut || dark > 0.9 ? 1 : near(3, dt));
        const parts = [];
        const add = (mesh, place, gait) => { const q = V.sub([place[0], place[1] + 1.5, place[2]], c.eye), d = V.len(q); if (d > 360) return; const shade = Math.hypot(place[0] - center[0], place[2] - center[2]) < size; if (V.dot(q, fwd) < -4 && !shade) return; parts.push({ mesh, t: 9, place, gait, noShadow: !shade || d > 120 }); };
        const names = where === 'temple' ? TEMPLE : [place];
        names.forEach(id => {
            const h = chunks[id], q = V.sub(h.center, c.eye), shade = Math.hypot(h.center[0] - center[0], h.center[2] - center[2]) < h.r + size;
            if (id === 'interior' && scene === 'title' || V.dot(q, fwd) < -h.r && !shade) return;
            parts.push({ mesh: h.mesh, t: 9, noShadow: !shade });
        });
        // Les draps et les habits pliés sont déjà à leur place : posés à l'origine, ils échappent au tri par la distance.
        if (!inside) players.forEach(([form, x, y, z, yaw, scale, gait]) => { const spot = [x, y, z, yaw], g = [gait ? gait[0] : 0, gait ? gait[1] : 0, scale || 1, 0]; if (!x) parts.push({ mesh: forms[form], t: 9 }); else add(forms[form], spot, g); });
        else if (game && chapter().id === 'holy' && game.i > 7) [-149.2, -146.8].forEach((x, k) => { if (k < game.i - 7) parts.push({ mesh: forms.stand, t: 9, place: [x, U, AX - 3.4, 0], noShadow: true }); });
        if (inside || where === 'temple' && scene !== 'title' && c.eye[0] < 0) S.VESSELS.forEach(v => parts.push({ mesh: forms[v.id], t: 9, place: v.place, noShadow: true }));
        held(parts, c, fwd, s);
        const flick = 1 + 0.06 * Math.sin(clock * 11) + 0.04 * Math.sin(clock * 17.3), Q = A.THINGS, ALT = A.ALTAR;
        const lit = !s ? true : s.game === 'lamps' ? (game.phase === 'show' ? 7 : game.k) : s.lit !== undefined ? (s.type === 'ask' && game.phase === 'show' ? 7 : s.lit) : true;
        const cold = s && (s.id === 'fetch' || s.id === 'take'), stone = [Q.stone[0], U + 1.1, Q.stone[1]], burning = act.burn >= 0;
        const lamp = !dim ? [[Q.menorah[0], U + 3.4, Q.menorah[1]], V.mul([7, 4.5, 2], lit === true ? 1 : 0.12 + 0.88 * lit / 7)] : burning || scene === 'inner' ? [stone, cold ? [0.8, 0.62, 0.46] : V.mul([2.5, 1.02, 0.28], burning ? 1.35 : 1)] : [[c.eye[0] + fwd[0] / fx * 1.2, U + 2.9, c.eye[2] + fwd[2] / fx * 1.2], cold ? [0.8, 0.62, 0.46] : [2.1, 0.86, 0.24]];
        const marks = s && s.type === 'walk' && !passing ? (() => { const e = s.way[s.way.length - 1]; return [[e[0], A.mountY(e[0], e[1]) + 0.4, e[1], 1.1]]; })() : [];
        const puffs = where === 'temple' ? S.puffs(clock, true, marks, { lit: !dim && c.eye[0] < 0 ? lit : false, smoke: burning ? clock - act.burn : -1 }) : [];
        if (scene === 'coals') { for (let k = 0; k < 26; k++) { const a = k * 2.399, r = 0.38 * Math.sqrt(k); puffs.push([-53 + Math.cos(a) * r, P + 9.8 + 0.12 * (k % 3), -312.5 + Math.sin(a) * r, 0.5, 1.6, 0.34, 0.06, 0.55 + 0.2 * Math.sin(clock * 3 + k), 3, 0]); } }
        if (where === 'room') { const p = scene === 'attic' ? FLAME2 : FLAME; puffs.push([p[0], p[1], p[2], 0.26 * flick, 5, 3.6, 1.8, 1, 1, 0.4], [p[0], p[1], p[2], 1.3, 0.7, 0.36, 0.12, 0.5 * flick, 3, 0]); }
        const fire = where === 'temple' ? [[(ALT.x0 + ALT.x1) / 2, P + 13, (ALT.z0 + ALT.z1) / 2], [5, 2.1, 0.6]] : where === 'room' ? [scene === 'attic' ? FLAME2 : FLAME, time === 'night' ? [2.6, 1.35, 0.5] : [1.5, 0.95, 0.5]] : [[0, 0, 0], [0, 0, 0]];
        vp = engine.frame({
            ms, camera: c, parts, puffs, shadows, light: { dir: light.sun, center, size, reach: far ? 420 : 200 },
            uniforms: { uSun: light.sun, uSunC: light.sunC, uZen: light.zen, uHor: light.hor, uGnd: where === 'room' && time !== 'night' ? V.mul(light.gnd, 1.5) : light.gnd, uTime: clock, uNight: time === 'night' ? 1 : 0, uWind: 1, uFog: where === 'road' ? 0.0011 : 0.00042, uFireP: fire[0], uFireC: V.mul(fire[1], flick), uKippur: dim ? 1 : 0, uSmoke: burning && dim ? smooth(1, 13, clock - act.burn) * (s && s.game === 'count' ? 0.55 : 1) : 0, uLampP: lamp[0], uLampC: V.mul(lamp[1], flick), uPillarC: [0, 0, 0] },
            post: { cut: 1.15, uniforms: { uExposure: exposure * (1 - dark), uBloom: 0.13, uFlash: 0 } }
        });
        const w = canvas.clientWidth, h = canvas.clientHeight;
        spotNodes.forEach(n => {
            const q = passing ? null : Gl3d.project(vp, n.point);
            n.node.style.visibility = q ? '' : 'hidden';
            if (!q) return;
            const half = n.node.offsetWidth / 2;
            n.node.style.transform = 'translate(' + (clamp(q[0] * w, half + 8, w - half - 8) - half).toFixed(1) + 'px,' + clamp(q[1] * h - 66, 64, h - 130).toFixed(1) + 'px)';
        });
    }
    // Ce que le Cohen Gadol tient devant lui : la pelle et la cuillère, le récipient d'or, l'encens dans ses mains ; sur la pierre, la pelle qui fume.
    function held(parts, c, fwd, s) {
        if (!s || mode !== 'play') return;
        const y = Math.atan2(fwd[0], -fwd[2]), n = Math.sin(y), k = Math.cos(y), at = (f, r, u) => [c.eye[0] + n * f + k * r, c.eye[1] + u, c.eye[2] - k * f + n * r], sway = 0.03 * Math.sin(walker.step * 2);
        const put = (id, p, yaw, size) => parts.push({ mesh: forms[id], t: 9, place: [p[0], p[1], p[2], yaw], gait: [0, 0, size, 0], noShadow: true });
        const laid = act.burn >= 0 || s.id === 'fetch' && rails || s.id === 'take';
        if (laid && behind()) { parts.push({ mesh: forms.pan, t: 9, place: S.panAt(A.THINGS.stone[0], U + 0.13, A.THINGS.stone[1], 0.5, 1), gait: [0, 0, 1, 0], noShadow: true }); if (s.id === 'fetch' || s.id === 'take') put('spoon', [A.THINGS.stone[0] + 1.1, U + 0.16, A.THINGS.stone[1] - 0.9], 2, 1); }
        else if (s.hold === 'pan') { const reach = A.holdAt({ x: c.eye[0], z: c.eye[2] }, y), p = at(reach, A.HOLD.side, -0.95 + sway); parts.push({ mesh: forms.pan, t: 9, place: S.panAt(p[0], p[1], p[2], y + E, 0.6), gait: [0, 0, 0.6, 0], noShadow: true }); put('spoon', at(reach - 0.05, -A.HOLD.side, -0.85 - sway), y, 0.7); }
        if (s.hold === 'bowl') { const d = clock - act.toss, up = d < 0.5 ? Math.sin(d / 0.5 * Math.PI) * (game.k === 1 ? 0.3 : -0.16) : 0; put('bowl', at(1.35, 0.1, -0.78 + up + 0.012 * Math.sin(clock * 1.6)), y, 1.5); }
        if (s.game === 'handful') { const p = at(1.35, 0, -0.74 + 0.012 * Math.sin(clock * 1.6)); put('hands', p, y, 0.95); if (act.level > 0.02) put('grains', [p[0], p[1] - 0.24 + act.level * 0.18, p[2]], y, 0.42 + act.level * 0.62); }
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

    // --- Le montage ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== id) return;
            const dx = (e.clientX - x) / canvas.clientHeight, dy = (e.clientY - y) / canvas.clientHeight;
            x = e.clientX; y = e.clientY;
            if (goal) turn = [clamp(turn[0] - dx * 1.2, -0.6, 0.6), clamp(turn[1] + dy * 0.8, -0.35, 0.35)];
            else if (!rails) { walker.yaw -= dx * 2.2; walker.pitch = clamp(walker.pitch + dy * 1.6, -1.1, 1.2); }
        });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    let leave = () => {}, onLeft = null, wired = false;
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        new MutationObserver(() => root && resume()).observe(root, { attributes: true, attributeFilter: ['class'] });
        window.addEventListener('keydown', e => { if (!running) return; keys[e.code] = true; if (step() && step().type === 'walk' && /^Arrow/.test(e.code)) e.preventDefault(); });
        window.addEventListener('keyup', e => { keys[e.code] = false; });
        window.addEventListener('blur', () => { Object.keys(keys).forEach(k => { keys[k] = false; }); act.pouring = false; });
    }
    function open(node, onLeave) {
        close();
        root = node; onLeft = onLeave;
        leave = () => { close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')) };
        root.replaceChildren(canvas, ui.layer, turnHint(T('turn')), ui.veil);
        if (!wired) { wired = true; wire(); }
        const mine = canvas;
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique.
    function close() {
        if (!root) return;
        pause(); clearTimers(); clearSpots();
        mode = 'title'; game = null; passing = null; rails = null;
        Object.keys(keys).forEach(k => { keys[k] = false; });
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null; chunks = {}; forms = {};
        if (lose) lose.loseContext();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        root.replaceChildren(); root = null;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        const mine = canvas, put = (id, make) => { const m = make(); chunks[id] = Object.assign({ mesh: engine.upload(m) }, bounds(m)); };
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(root, onLeft); });
        // Un morceau du décor à la fois : l'écran reste vivant, et on peut quitter entre deux.
        const work = TEMPLE.map(id => () => put(id, S.CHUNKS[id][0])).concat(Object.keys(K.CHUNKS).map(id => () => put(id, K.CHUNKS[id])));
        const ids = Object.keys(K.FORMS); for (let k = 0; k < ids.length; k += 6) work.push(() => ids.slice(k, k + 6).forEach(id => { forms[id] = engine.upload(K.FORMS[id]()); }));
        work.push(() => { S.VESSELS.forEach(v => { forms[v.id] = engine.upload(v.make()); }); ['pan', 'spoon'].forEach(id => { forms[id] = engine.upload(S[id]()); }); });
        const next = () => {
            if (canvas !== mine) return;
            const job = work.shift();
            if (job) { job(); setTimeout(next, 0); return; }
            clock = 0; act = calm(); cam = { eye: VIEWS.title.eye, target: VIEWS.title.target, fov: 44 };
            walker = { x: -34, z: AX, yaw: 0, pitch: 0, up: true, kohen: true, step: 0, y: P, on: false };
            ui.ready = true;
            touch(); showTitle(); resume();
            const veil = ui.veil;
            setTimeout(() => veil.classList.add('is-off'), 200);
        };
        next();
    }

    // `debug` sert aux essais : avancer d'une image à la fois, aller à une étape, regarder l'état.
    return { open, close, debug: { draw, start, showTitle, VIEWS, pilot: () => { pilot = true; }, done, jump: (ch, id) => { start(ch); passing = null; while (C.step(game).id !== id) { game.phase = 'show'; C.next(game); } dark = 0; enter(); }, pause, resume, see, info: () => ({ mode, game, scene, time, walker, act, rails, passing: !!passing, dark, cam, clock, quality: engine && engine.quality }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js), ou depuis la promenade de « La montée à Jérusalem ».
// `then` : ce que l'écran d'où l'on vient refait en revenant.
function openKippurGame(fromScreen, then) {
    showScreen('screen-kippurgame', 'forward');
    KippurGame.open(document.getElementById('screen-kippurgame'), () => { gamesBackTo(fromScreen || 'screen-main'); if (typeof then === 'function') then(); });
}
