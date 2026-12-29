// =========================================================================
// === « LA MONTÉE À JÉRUSALEM » : LE JEU EN 3D (onglet « Jouer ») ===
// =========================================================================
// Les règles, les textes et le chemin sont dans js/aliyaGameCore.js (avec les sources), les formes dans js/aliyaGameScene.js, le rendu dans js/gl3d.js. Ici : les panneaux, la marche,
// le convoi, la caméra et les sons. Monté à l'ouverture (`open`), démonté en sortant (`close`). Les textes des boutons : ui/fr.json (aliyagame) ; en anglais, ui/en.js et ui/en-jeux.js (aliyaGame).
const AliyaGame = (function () {
    'use strict';
    const C = AliyaGameCore, S = AliyaGameScene, V = Gl3d.V, { el, button, hebrew, sound, buzz, wide, turnHint } = MishkanGame.ui;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const near = (rate, dt) => 1 - Math.exp(-rate * dt);
    const EYE = 3.3, AX = C.AXIS, L = C.LEVEL;
    const T = (key, vars) => t('aliyagame.' + key, vars);

    let root, canvas, engine, chunks = {}, forms = {}, ui = {};
    let mode = 'title', game = null, clock = 0, last = 0, running = false, frames = 0;
    let walker, cam, goal = null, turn = [0, 0], stick = [0, 0], pilot = null, look = null;
    let dark = 0, passing = null, hour = 3, hourGoal = 3, exposure = 0.7, shift = 0, shiftGoal = 0, vp = null, snap = '';
    let convoy = [], camp = true, carry = 'none', waveAt = 0, placed = false, spotNodes = [], tune = 0, noteKey = '';
    // Le jour de Kippour : `path` (le chemin entre les parokhot qui reste à faire, ou null), `at` (dans le Saint des saints), `since` (depuis quand l'encens brûle, ou -1), `prayed` (l'endroit de la courte prière, ou null).
    let kippur = calm();
    // Le garçon ou la fille que l'on incarne (js/app/game-hero.js) ; `spot` : sa place pendant une vue où l'on ne marche pas.
    let body = GameHeroCore.body(), spot = null, held = null;
    function calm() { return { path: null, at: false, since: -1, prayed: null }; }
    const CITY = ['cityWalls', 'street', 'east', 'west', 'mount', 'porticos', 'soreg', 'courts', 'altar', 'sanctuary'], keys = {}, timers = new Set();
    function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); }
    function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }

    // --- Le convoi et les gens ------------------------------------------------------------------------------------------------------------------------------
    // [forme, place dans la file (vers l'avant : négatif), écart de la route, taille]
    // La lecture et le balancement : le pèlerin et le cohen face à face, à l'est de l'autel, vus de côté.
    const PAIR = { x: -38, z: -299, ux: 0.78, uz: -0.62, eye: [-31.2, L.priests + 3.5, -290.4], target: [-38.6, L.priests + 2.5, -299.4] };
    const FILE = [['flute', -21, -1.8], ['ox', -16.5, 0.9, 1.08], ['man1', -12, -3.4], ['woman1', -11, 3.5], ['child', -9.6, 2.2, 0.68], ['man2', -7, -4.3], ['woman2', -5.4, 4.4], ['man3', 4, -3.8], ['man1', 6, 3.6], ['woman1', 9, -2.6], ['child', 10, -1.2, 0.72], ['man2', 13, 2.8], ['woman2', 16, -3.4]];
    function gather() {
        const c = C.HALTS[0].at;
        convoy = FILE.map((f, k) => { let a = k * 2.399 + 0.6; const r = f[0] === 'ox' ? 17 : 8 + (k % 4) * 2.6; if (Math.hypot(Math.cos(a) * r - 12, Math.sin(a) * r + 6) < 4) a += 0.6;   // pas dans le puits
             return { look: f[0], off: f[1], lane: f[2], size: f[3] || 1, x: c[0] + Math.cos(a) * r, z: c[1] + Math.sin(a) * r, yaw: a - Math.PI / 2, step: k, gait: 0 }; });
    }
    function moveConvoy(dt) {
        if (camp) return;
        convoy.forEach((m, k) => {
            // Au pied des marches, le convoi s'arrête et s'écarte.
            let z = walker.up ? 34 : walker.z + m.off, wideK = 1;
            const lim = 33 + (m.look === 'ox' ? 5 : (k * 1.7) % 9);
            if (z < lim) { z = lim; wideK = 1.9; }
            z = Math.min(z, 800);
            const r = C.roadAt(z), h = C.heading(z), x = r.x + Math.cos(h) * m.lane * (m.look === 'ox' && wideK > 1 ? 9 : wideK), dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), v = Math.min(d, Math.min(14, 1.5 + d * 1.6) * dt);
            const moving = d > 0.35;
            if (moving) { m.x += dx / d * v; m.z += dz / d * v; m.step += v * (m.look === 'ox' ? 1.05 : 1.7); }
            m.gait += ((moving ? 0.5 : 0) - m.gait) * near(8, dt);
            const want = moving ? Math.atan2(dx, -dz) : h; let e = want - m.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); m.yaw += e * near(5, dt);
        });
    }
    // Ceux qui ne bougent pas : [forme, x, z, cap, hauteur ou null]
    const E = Math.PI / 2, STAND = [];
    [[-5.4, 266], [5.2, 267], [-6.2, 261], [6, 260.5]].forEach((p, k) => STAND.push([k === 1 ? 'kohen2' : 'chief', p[0], p[1], Math.PI + (p[0] < 0 ? -0.4 : 0.4)]));
    for (let k = 0; k < 16; k++) { const s = k % 2 ? 1 : -1; STAND.push(['artisan' + (1 + k % 3), s * (6.1 + (k % 3) * 0.35), 226 - k * 10.5, -s * E + (k % 3 - 1) * 0.3]); }
    for (let k = 0; k < 12; k++) STAND.push([k % 2 ? 'levite1' : 'levite2', -28.5, AX + (k < 6 ? -1 : 1) * (11 + (k % 6) * 2.7), -E + (k % 3 - 1) * 0.12, L.israel + 2]);
    [['man2', 66, -308, -E], ['woman2', 70, -304, -E], ['man3', 40, -329, -E], ['woman1', 88, -323, -2], ['man1', 134, -309, -E], ['man2', 60, -120, 2.4], ['woman1', 66, -117, 2.4], ['man3', 150, -270, 3], ['child', 72, -306, -E], ['man1', 34, -298, -E], ['kohen2', -36, -326, E], ['kohen2', -45.4, -283, 0.4], ['kohen2', -80, -310, 2], ['chief', 20, -90, 0.4]].forEach(p => STAND.push(p));

    // --- Les sons ---------------------------------------------------------------------------------------------------------------------------------------------------
    // Une petite phrase de flûte, composée pour le jeu, qui change un peu à chaque fois ; pour les Lévites, des accords de lyre.
    function note(ctx, f, at, len, volume, type) { playNote(ctx, f, at, len, { type: type || 'sine', volume: volume, attack: 0.03 }); }
    const SCALE = [440, 495, 523.25, 587.33, 659.25, 698.46, 783.99, 880];
    const PHRASES = [[0, 2, 3, 4, 3, 2, 3, 0], [4, 4, 5, 4, 3, 2, 3, 4], [7, 6, 4, 5, 4, 3, 2, 0], [2, 3, 4, 7, 6, 4, 3, 4]], BEATS = [0.3, 0.3, 0.6, 0.3, 0.3, 0.3, 0.3, 0.85];
    function music() {
        if (clock < tune) return;
        const f = convoy[0], playing = mode === 'play' && !camp && f && !walker.up, choir = (mode === 'play' && game.i >= 8 || mode === 'visit') && walker.up && Math.hypot(walker.x + 28, walker.z - AX) < 60;
        tune = clock + 0.5;
        if (!playing && !choir) return;
        const ctx = typeof getAudioCtx === 'function' ? getAudioCtx() : null;
        if (!ctx) return;
        let at = ctx.currentTime + 0.05;
        if (playing) { const p = PHRASES[Math.floor(clock / 4) % PHRASES.length], v = 0.05 / (1 + Math.hypot(f.x - walker.x, f.z - walker.z) / 25); p.forEach((n, k) => { note(ctx, SCALE[n], at, BEATS[k] * 1.05, v); note(ctx, SCALE[n] * 2, at, BEATS[k] * 0.8, v * 0.16); at += BEATS[k]; }); tune = clock + 4.3; }
        else { [[220, 330, 440], [174.6, 261.6, 440], [196, 293.7, 392], [220, 329.6, 523.3]].forEach((c, k) => c.forEach((n, q) => { note(ctx, n, at + k * 1.3 + q * 0.09, 1.5, 0.028, 'triangle'); })); tune = clock + 5.6; }
    }

    // --- Les panneaux -------------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); noteKey = ''; ui.note = null; ui.pad = null; }
    function clearSpots() { spotNodes.forEach(s => s.node.remove()); spotNodes = []; }
    function spotAt(label, point, fn, show) { const node = button('mg-spot', label, fn); node.style.visibility = 'hidden'; ui.layer.before(node); spotNodes.push({ node, point, show }); }
    function bottomOf(...nodes) { const b = el('div', 'mg-bottom'); b.append(...nodes); return b; }
    function topBar(right) {
        const top = el('div', 'mg-top');
        top.append(button('mg-icon mg-quit', T('quit'), showTitle));
        if (mode === 'play') {
            const steps = el('div', 'mg-steps'), n = game.results.length;
            steps.setAttribute('role', 'img');
            steps.setAttribute('aria-label', T('step_aria', { n: Math.min(n + 1, C.TOTAL), total: C.TOTAL }));
            for (let k = 0; k < C.TOTAL; k++) { const r = game.results[k]; steps.append(el('i', r ? (r.right ? 'is-right' : 'is-late') : k === n ? 'is-now' : '')); }
            top.append(steps);
        } else { const gap = el('span'); gap.style.flex = '1'; top.append(gap); }
        (right || []).forEach(b => top.append(b));
        return top;
    }
    function info(o, label, fn) {
        const card = el('div', 'mg-info'), head = el('div', 'mg-info-head');
        head.append(el('h2', '', o.title));
        if (o.he) head.append(hebrew(o.he));
        if (o.ref) head.append(el('small', '', o.ref));
        card.append(head, el('p', '', o.text), button('mg-btn', label, fn));
        return bottomOf(card);
    }
    function question(text, wrong, choices, pick) {
        const q = el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), text), cards = el('div', 'mg-cards');
        q.setAttribute('role', 'status');
        cards.style.gridTemplateColumns = 'repeat(' + choices.length + ', minmax(0, 1fr))';
        choices.forEach(c => { const b = button('mg-card', '', () => pick(c.id)); if (c.he) b.append(hebrew(c.he)); b.append(document.createTextNode(c.name)); cards.append(b); });
        return bottomOf(q, cards);
    }

    // --- Marcher ------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Le manche à gauche, et un bouton pour se laisser guider.
    function controls(guided, right) {
        const pad = el('div', 'mg-stick'), knob = el('i');
        pad.append(knob);
        pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; pilot = null; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
        pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        const go = guided ? [button('mg-icon', T('guide'), () => { pilot = mode === 'visit' && walker.kohen ? C.OUT : guided; })] : [];
        const box = el('div', 'mg-visit-note');
        box.setAttribute('role', 'status');
        layer(topBar(go.concat(right || [])), bottomOf(box));
        ui.eye = GameHero.eyeButton();
        ui.layer.append(pad, ui.eye);
        pad.style.pointerEvents = 'auto';
        ui.note = box; ui.pad = pad; ui.moves = go.concat(right || [], ui.eye);
        stick = [0, 0];
        goal = null;
        shiftGoal = 0;
    }
    function say(key, fill) { if (!ui.note || key === noteKey) return; noteKey = key; ui.note.classList.remove('is-act'); ui.note.replaceChildren(); ui.note.hidden = !key; if (key) fill(ui.note); }
    function plain(text) { return box => box.append(document.createTextNode(text)); }
    function titled(o, more) { return box => { const b = el('b', '', o.name); b.append(hebrew(o.he)); box.append(b, document.createTextNode(o.text)); if (o.ref) { const s = el('small', '', o.ref); s.style.display = 'block'; box.append(s); } if (more) { box.classList.add('is-act'); box.append(more); } }; }

    function groundAt(p) { return p.up ? C.mountY(p.x, p.z) : p.z < 266 ? C.roadAt(p.z).y : S.ground(p.x, p.z); }
    function stand(x, z, yaw, up) { walker = { x, z, yaw, pitch: 0, up: !!up, step: 0, y: 0 }; walker.y = groundAt(walker); pilot = look = spot = null; body = GameHeroCore.body(yaw); cam.eye = [x, walker.y + EYE, z]; cam.target = ahead(cam.eye, yaw, 0); }
    const ahead = (e, yaw, pitch) => [e[0] + Math.sin(yaw) * Math.cos(pitch) * 10, e[1] + Math.sin(pitch) * 10, e[2] - Math.cos(yaw) * Math.cos(pitch) * 10];
    const walking = () => !goal && !passing && !kippur.path && !kippur.at && (mode === 'visit' || mode === 'play' && (game.phase === 'field' || game.phase === 'walk'));
    // La vue choisie est gardée partout, chez les cohanim aussi (demande de Ruben). Entre les parokhot seulement, on voit par les yeux du cohen gadol.
    // Un enfant se voit donc au-delà de la limite des cohanim et dans le Saint : À RELIRE PAR UN RAV.
    const within = () => !!kippur.path || kippur.at;
    const playsHero = () => !GameHero.eyes() && (mode === 'play' || mode === 'visit') && !within();
    // Un court moment de noir : la nuit sur la place, le passage sous les portes de 'Houlda.
    function through(fn) { if (passing) return; pilot = null; stick = [0, 0]; passing = fn; }
    function enterMount(then) { sound('playCardSlideSound'); through(() => { stand(0, -61, 0.5, true); if (then) then(); }); }

    // Le cohen gadol avance entre les deux parokhot, jusqu'à la pierre.
    function follow(dt) {
        const to = kippur.path[0], d = Math.hypot(to[0] - walker.x, to[1] - walker.z), want = Math.atan2(to[0] - walker.x, walker.z - to[1]);
        let e = want - walker.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
        walker.yaw += e * near(4.5, dt); walker.pitch += (0.02 - walker.pitch) * near(2, dt);
        const v = Math.min(d, 3 * dt * clamp(1.15 - Math.abs(e), 0.04, 1));
        walker.x += (to[0] - walker.x) / (d || 1) * v; walker.z += (to[1] - walker.z) / (d || 1) * v; walker.step += v;
        if (d < 0.12) { kippur.path = kippur.path.slice(1); if (!kippur.path.length) { kippur.path = null; kippur.at = true; look = [-Math.PI / 2, canvas.clientHeight > canvas.clientWidth ? -0.42 : -0.24]; } }
        visitNote();
    }
    function enterInner() { pilot = null; stick = [0, 0]; look = null; sound('playCardSlideSound'); kippur = calm(); kippur.path = C.KIPPUR.slice(); moving(false); visitNote(); }
    function burn() { kippur.since = clock; sound('playArcadeSfx', 'drop'); buzz(12); visitNote(); }
    // Il ressort sans tourner le dos à la place de l'arche (Yoma 5:1, Bartenoura) : on se retrouve dans le Saint, face aux parokhot.
    function leaveInner() { sound('playCardSlideSound'); through(() => { kippur = calm(); kippur.prayed = C.OUT; toHouse(C.OUT[0], C.OUT[1]); moving(true); visitNote(); }); }
    function moving(on) { if (ui.pad) [ui.pad].concat(ui.moves).forEach(n => { n.style.display = on ? '' : 'none'; }); }
    function toHouse(x, z) { stand(x, z, -Math.PI / 2, true); walker.kohen = true; }

    function walk(dt) {
        dark = clamp(dark + (passing ? dt : -dt) / 0.6, 0, 1);
        if (passing && dark === 1) { const go = passing; passing = null; go(); return; }
        if (look) { let e = look[0] - walker.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); walker.yaw += e * near(2.2, dt); walker.pitch += (look[1] - walker.pitch) * near(2.2, dt); }
        if (kippur.path) { follow(dt); return; }
        if (!walking()) return;
        const side = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0), fwd = clamp((keys.ArrowUp || keys.KeyW || keys.KeyZ ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - stick[1], -1, 1);
        if (side || fwd || stick[0]) { pilot = null; look = null; }
        const max = C.inHoly(walker) ? 4.6 : walker.up && C.altarY(walker.x, walker.z) > 0 ? 7 : walker.kohen && walker.x < -73 ? 8 : walker.up ? 15 : 9.5, field = mode === 'play' && game.phase === 'field', h = mode === 'play' ? C.halt(game) : null;
        const stop = field ? 851 : h && h.at && h.at[1] > 0 ? h.at[1] - 1 : undefined;
        let dx, dz;
        if (pilot) {
            const to = field ? pilot : C.guide(walker, pilot), d = Math.hypot(to[0] - walker.x, to[1] - walker.z), want = Math.atan2(to[0] - walker.x, walker.z - to[1]);
            let e = want - walker.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
            walker.yaw += e * near(2.6, dt); walker.pitch += (0.02 - walker.pitch) * near(1.2, dt);
            const v = Math.min(d, max * dt * clamp(1.25 - Math.abs(e), 0.15, 1));
            if (d < 0.6 && (to === pilot || (mode === 'visit' && walker.up))) { pilot = null; return; }
            dx = (to[0] - walker.x) / (d || 1) * v; dz = (to[1] - walker.z) / (d || 1) * v;
        } else {
            walker.yaw += (side * 1.7 + stick[0] * Math.abs(stick[0]) * 1.5) * dt;
            const v = max * dt, c = Math.cos(walker.yaw), s = Math.sin(walker.yaw), q = stick[0] * 0.45;
            dx = (s * fwd + c * q) * v; dz = (-c * fwd + s * q) * v;
        }
        const n = C.walk(walker, dx, dz, stop);
        walker.step += Math.hypot(n.x - walker.x, n.z - walker.z);
        GameHeroCore.step(body, n.x - walker.x, n.z - walker.z, dt, clock); body.live = clock;
        walker.x = n.x; walker.z = n.z;
        if (mode === 'visit') visitNote(); else if (field) fieldNote(); else if (C.reached(game, walker)) reach();
    }

    // --- La partie ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    function showTitle() {
        clearTimers(); clearSpots();
        mode = 'title'; game = null; goal = null; passing = null; dark = 0; kippur = calm(); hour = hourGoal = 3; carry = 'none'; convoy = []; look = null; placed = false; shiftGoal = 0; turn = [0, 0];
        const box = el('div', 'mg-title'), row = el('div', 'mg-row'), top = el('div', 'mg-top');
        box.append(hebrew('עֲלִיָּה לָרֶגֶל', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle')));
        row.append(button('mg-btn', T('start'), start), button('mg-btn is-quiet', T('visit'), () => { wide(); visit(); }));
        box.append(GameHero.picker(), row);
        top.append(button('mg-icon mg-quit', T('quit'), () => leave()));
        layer(top, box);
    }
    function start() {
        wide(); clearTimers(); clearSpots();
        mode = 'play'; kippur = calm(); game = C.createGame(); hour = hourGoal = 0; carry = 'none'; camp = true; placed = false; dark = 1; turn = [0, 0]; tune = 0;
        gather();
        stand(-8, 902, -0.4);
        controls();
        say('intro', plain(T('field_intro')));
        // Toucher un nom : on marche tout seul jusqu'à la plante.
        C.PLANTS.forEach(p => { const f = S.FRUIT[p.id]; spotAt(p.name, [f[0], f[1] + 1.2, f[2]], () => { pilot = [p.x, p.z + 5.2]; look = null; }, () => game && game.phase === 'field' && game.tied.indexOf(p.id) < 0 && Math.hypot(walker.x - p.x, walker.z - p.z) > 6.5); });
    }
    function fieldNote() {
        const p = C.nearPlant(walker), count = T('field_count', { n: game.tied.length, total: C.SPECIES.length });
        if (!p) { if (noteKey !== 'intro' || walker.step > 9) say('count' + game.tied.length, plain(count + ' ' + T('field_more'))); return; }
        if (game.tied.indexOf(p.id) >= 0) return say('done' + p.id, titled({ name: p.name, he: p.he, text: p.text + ' ' + C.FIELD.tied, ref: count }));
        if (noteKey === 'no' + p.id) return;
        say('near' + p.id, titled({ name: p.name, he: p.he, text: T('field_ask') }, button('mg-btn', T('tie'), () => tie(p))));
    }
    function tie(p) {
        const r = C.tie(game, p.id);
        if (r === 'wrong') { sound('playWrongSound'); buzz(40); say('no' + p.id, titled(p)); return; }
        if (!r) return;
        sound('playCorrectSound', 1 + game.tied.length * 0.04); buzz(12);
        fieldNote();
        if (r === 'full') { say('full', titled({ name: p.name, he: p.he, text: p.text + ' ' + T('field_done'), ref: C.FIELD.ref }, button('mg-btn', T('continue'), fillBasket))); }
    }
    function fillBasket() {
        clearSpots();
        pilot = null;
        const y = S.ground(C.TABLE.x, C.TABLE.z);
        carry = 'table'; hourGoal = 0.35;
        spot = [C.TABLE.x - 0.3, S.ground(C.TABLE.x - 0.3, C.TABLE.z - 2.5), C.TABLE.z - 2.5, Math.PI];   // de l'autre côté de la table
        view([C.TABLE.x + 0.4, y + 6.1, C.TABLE.z + 3.7], [C.TABLE.x, y + 2.2, C.TABLE.z - 0.1], 44, 0.24);
        askBasket();
    }
    function askBasket(wrong) {
        layer(topBar(), question(wrong || (game.stack.length ? T('basket_next') : T('basket_first')), !!wrong, game.choices.map(C.plant), id => {
            const s = C.SPECIES[game.stack.length], r = C.put(game, id);
            if (r === 'wrong') { sound('playWrongSound'); buzz(40); askBasket(T('not_yet', { hint: s.hint })); return; }
            if (!r) return;
            sound('playArcadeSfx', 'drop'); sound('playCorrectSound', 1 + game.stack.length * 0.04); buzz(12);
            if (r === 'put') askBasket();
            else layer(topBar(), info({ title: T('basket_done'), text: T('basket_text'), ref: C.BASKET.ref }, T('leave'), () => { carry = 'hands'; stand(4, 838, 0.2); go(); }));
        }));
    }
    // En route vers l'étape suivante.
    function go() {
        clearSpots();
        const h = C.halt(game);
        look = null;
        if (h.here) { reach(); return; }
        controls(h.at);
        say('go' + h.id, plain(h.go || C.HALTS[game.i - 1].text));
        if (h.pass) enterMount(reach);
    }
    // Le garçon ou la fille accompagne son père, qui lit et balance la corbeille : un enfant ne le fait pas, et une femme apporte sans lire (Michna Bikourim 1:5). À relire par un rav.
    const told = h => (GameHero.eyes() ? h : Object.assign({}, h, h.kidAsk && { ask: h.kidAsk }, h.kidText && { text: h.kidText }));
    function face(x, z, pitch) { look = [Math.atan2(x - walker.x, walker.z - z), pitch || 0]; }
    function reach() {
        if (!C.arrive(game)) return;
        const h = C.halt(game);
        pilot = null; stick = [0, 0]; shiftGoal = 0.18;
        if (h.id === 'night') { hourGoal = 1; face(30, 760, 0.02); }
        else if (h.id === 'ox') look = [C.heading(760), 0.02];
        else if (h.id === 'adorn') view([22, S.ground(22, 432) + 24, 432], [-50, 158, -260], 37, 0.2, 1.1);
        else if (h.id === 'shoulder') face(0, -40, 0.3);
        else if (h.id === 'gates') face(0, 200, 0.06);
        else if (h.id === 'mount') face(-60, -317, 0.16);
        else if (h.id === 'levites') { view([-36, L.priests + 3.4, AX + 9.5], [-28.5, L.israel + 3.7, AX + 17], 44, 0.24); tune = 0; }
        else if (h.id === 'read') { carry = 'read'; view(PAIR.eye, PAIR.target, 50, 0.24); }
        else if (h.id === 'place') { carry = 'none'; view([-12, L.priests + 46, -270], [-55, L.priests - 1, -315], 46, 0.06); }
        ask();
    }
    function ask(wrong) {
        const h = told(C.halt(game));
        clearSpots();
        if (h.act) { layer(topBar(), info(h, h.act, () => { answer(); })); return; }
        const list = game.choices.map(id => (h.spots || h.choices).find(c => c.id === id));
        if (h.spots) {
            layer(topBar(), bottomOf(el('p', 'mg-ask' + (wrong ? ' is-wrong' : ''), wrong || h.ask)));
            list.forEach(s => spotAt(s.name, [s.x, L.priests + 3, s.z], () => answer(s.id)));
        } else layer(topBar(), question(wrong || h.ask, !!wrong, list, answer));
    }
    function answer(id) {
        const h = C.halt(game), r = C.answer(game, id);
        if (r === 'wrong') { sound('playWrongSound'); buzz(40); ask(T('not_yet', { hint: h.hint })); return; }
        if (r !== 'right') return;
        clearSpots();
        sound('playCorrectSound', 1 + game.i * 0.04);
        const after = () => { layer(topBar(), info(Object.assign({}, told(h), { he: h.he || h.verse && h.choices[0].he }), T('continue'), () => { C.next(game); if (game.phase === 'done') finish(); else go(); })); };
        if (h.id === 'night') { layer(topBar()); through(() => { hour = 2; hourGoal = 2; look = null; stand(24, 784, C.heading(772)); after(); }); return; }
        if (h.id === 'ox') { camp = false; tune = 0; }
        if (h.id === 'song') hourGoal = 3;
        if (h.id === 'shoulder') carry = 'shoulder';
        if (h.id === 'wave') { carry = 'wave'; waveAt = clock; sound('playCardSlideSound'); view(PAIR.eye, PAIR.target, 42, 0.36); }
        if (h.id === 'place') { placed = true; sound('playArcadeSfx', 'drop'); view([-82, L.priests + 5.6, -291], [-68, L.priests + 2.6, -306], 52, 0.24); }
        after();
    }
    function finish() {
        mode = 'end';
        const gain = progressRecord('aliyagame', C.found(game) * 100, C.TOTAL * 100), n = C.found(game);
        view([152, L.mount + 74, -168], [-72, L.mount + 32, -322], 44, 0.4, 0.55);
        sound('playVictorySound');
        layer(topBar());
        later(() => {
            const box = el('div', 'mg-verse'), row = el('div', 'mg-row');
            box.append(hebrew(C.END.he, 'p'), el('p', '', T('verse', { text: C.END.text, ref: C.END.ref })), el('p', '', T(n > 1 ? 'found_many' : 'found_one', { n: n, total: C.TOTAL })));
            if (gain) box.append(el('p', 'mg-gain', gain));
            row.append(button('mg-btn', T('visit'), visit), button('mg-btn is-quiet', T('replay'), start));
            box.append(row);
            layer(topBar(), bottomOf(box));
        }, 3600);
    }

    // --- La promenade ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function visit() {
        clearTimers(); clearSpots();
        mode = 'visit'; kippur = calm(); game = null; goal = null; carry = 'none'; convoy = []; placed = false; hour = hourGoal = 3; dark = 1; turn = [0, 0]; tune = 0;
        stand(16, 424, -0.1);
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        // Sans refaire tout le chemin : à l'entrée de la cour, libre d'aller partout (`kohen` : la limite des cohanim n'arrête pas).
        const temple = button('mg-icon', T('temple'), () => { if (passing || kippur.path || kippur.at) return; sound('playCardSlideSound'); through(() => { kippur = calm(); toHouse(C.ENTRY[0], C.ENTRY[1]); say('', null); }); });
        controls([-26.5, AX], [temple]);
        say('hint', box => { plain(coarse ? T('hint_touch') : T('hint_keys'))(box); box.append(service()); });
    }
    // Depuis la promenade : toute la journée du Cohen Gadol, dans « Le service de Kippour » (js/app/kippur-game.js).
    const service = () => button('mg-btn', T('service'), () => { const node = root, back = onLeft; close(); openKippurGame('screen-aliyagame', () => open(node, back)); });
    function visitNote() {
        if (!walker.up && walker.z < 5) { const to = pilot; enterMount(() => { pilot = to; }); return; }
        if (walker.step < 4 && !walker.up) return;
        const N = C.NOTES, act = (id, label, fn) => say(id, titled(N[id], label && button('mg-btn', label, fn)));
        if (kippur.path) return act('between');
        if (kippur.at) return kippur.since < 0 ? act('inner', T('incense'), burn) : act('incense', T('backward'), leaveInner);
        if (kippur.prayed) { if (Math.hypot(walker.x - kippur.prayed[0], walker.z - kippur.prayed[1]) < 3) return say('prayer', titled(N.prayer, service())); kippur.prayed = null; }
        if (C.atLine(walker)) return act('line', T('kohanim'), () => { walker.kohen = true; sound('playCorrectSound', 1); say('', null); if (!pilot) pilot = C.OUT; });
        if (C.atVeil(walker)) return act('parokhet', T('kippur'), enterInner);
        const v = C.near(walker);
        say(v ? v.id : '', v && titled(v));
    }

    // --- La caméra --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function view(eye, target, fov, lift, speed) { goal = { eye, target, fov, speed: speed || 1.7 }; shiftGoal = lift || 0; turn = [0, 0]; look = null; }
    function camera(dt) {
        walker.y += (groundAt(walker) - walker.y) * near(9, dt);
        let g = goal, k = near(goal ? goal.speed : 1, dt);
        if (mode === 'title') { const a = clock * 0.035; g = { eye: [118 + 60 * Math.sin(a), 196 + 12 * Math.sin(a * 1.7), 128 + 40 * Math.cos(a * 0.8)], target: [-46, 150, -270], fov: 46 }; k = clock < 0.5 ? 1 : near(1, dt); }
        else if (!goal) {
            const eye = [walker.x, walker.y + EYE + Math.sin(walker.step * 1.5) * 0.06, walker.z];
            g = { eye, target: ahead(eye, walker.yaw, walker.pitch), fov: 60 };
            if (playsHero()) {
                const p = walker.pitch - 0.14, q = Math.cos(p), snapped = !body.ready;
                g = GameHero.camera(body, [walker.x, walker.y + GameHeroCore.HEAD, walker.z], [Math.sin(walker.yaw) * q, Math.sin(p), -Math.cos(walker.yaw) * q], canvas.clientHeight > canvas.clientWidth, (x, z) => C.clear(walker, x, z), (x, z) => (walker.up ? C.mountY(x, z) : z < 266 ? C.roadAt(z).y : S.ground(x, z)), dt);
                if (snapped) { cam.eye = g.eye; cam.target = g.target; }
            } else { body.dist = 0; body.ready = true; }
            k = V.len(V.sub(cam.eye, g.eye)) > 5 ? near(3, dt) : near(24, dt);
        }
        cam.eye = V.mix(cam.eye, g.eye, k); cam.target = V.mix(cam.target, g.target, k); cam.fov += (g.fov - cam.fov) * k;
        let target = cam.target, eye = cam.eye;
        if (goal) { const d = V.sub(target, eye), c = Math.cos(turn[0]), s = Math.sin(turn[0]); target = V.add(eye, [d[0] * c - d[2] * s, d[1] + turn[1] * V.len(d), d[0] * s + d[2] * c]); }
        shift += ((!goal && playsHero() ? Math.max(GameHero.lift(canvas), shiftGoal) : shiftGoal) - shift) * near(2, dt);
        const wideK = clamp(1.6 / (canvas.clientWidth / Math.max(1, canvas.clientHeight)), 1, 1.9);
        return { eye, target, fov: 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * wideK), near: 0.3, shift };
    }

    // --- Une image -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000);
        clock += dt; frames++;
        walk(dt); moveConvoy(dt); music();
        hour += clamp(hourGoal - hour, -dt * 0.12, dt * 0.12);
        const c = camera(dt), light = S.light(hour), fwd = V.norm(V.sub(c.target, c.eye)), high = mode === 'title' || mode === 'end' || walker.up;
        const fx = Math.hypot(fwd[0], fwd[2]) || 1, focus = mode === 'title' || mode === 'end' ? [-40, 140, -270] : goal ? V.mix(c.eye, c.target, 0.6) : [c.eye[0] + fwd[0] / fx * (high ? 70 : 36), walker.y + 4, c.eye[2] + fwd[2] / fx * (high ? 70 : 36)];
        const size = mode === 'title' || mode === 'end' ? 250 : walker.up ? 135 : 62, grid = size / 16, center = focus.map(v => Math.round(v / grid) * grid), key = center.join() + size;
        const shadows = key !== snap || frames % 2 === 0 || Math.abs(hour - hourGoal) > 0.01;
        snap = key;
        const hall = walker.up && (mode === 'visit') && c.eye[0] < C.HOUSE.holy, dim = hall && (kippur.path && c.eye[0] < C.HOUSE.veil + 1.5 || kippur.at);
        exposure += ((dim ? 1.15 : hall ? 1.25 : light.exp) - exposure) * near(2.2, dt);
        const parts = [], add = (f, place, gait) => { const q = V.sub([place[0], place[1] + 1.5, place[2]], c.eye), d = V.len(q); if (d > 330) return; const shade = Math.hypot(place[0] - center[0], place[2] - center[2]) < size; if (V.dot(q, fwd) < -4 && !shade) return; parts.push({ mesh: f, t: 9, place, gait, noShadow: !shade || d > 120 }); };
        Object.keys(chunks).forEach(id => {
            const h = chunks[id], q = V.sub(h.center, c.eye), shade = Math.hypot(h.center[0] - center[0], h.center[2] - center[2]) < h.r + size;
            if (id === 'mats' && !(mode === 'play' && camp)) return;
            if (id === 'interior' && !(walker.up && walker.x < 0 && mode !== 'title')) return;
            // Le premier jour, Jérusalem est encore loin : on ne la voit pas.
            if (mode === 'play' && camp && CITY.indexOf(id) >= 0) return;
            if (V.dot(q, fwd) < -h.r && !shade) return;
            parts.push({ mesh: h.mesh, t: 9, noShadow: !shade });
        });
        const heroNow = held = heroAt(c.eye);
        convoy.forEach(m => heroNow && !goal && Math.hypot(m.x - c.eye[0], m.z - c.eye[2]) < 2.6 * m.size || add(forms[m.look], [m.x, m.z < 31 ? C.roadAt(m.z).y : S.ground(m.x, m.z) + 0.02, m.z, m.yaw], [m.step, m.gait, m.size, 0]));
        STAND.forEach((p, k) => add(forms[p[0]], [p[1], p[4] || (p[2] < 0 ? C.mountY(p[1], p[2]) : C.roadAt(p[2]).y), p[2], p[3]], [clock * 3 + k, 0.13, p[0] === 'child' ? 0.68 : 1, 0]));
        if (mode === 'play') {
            game.tied.forEach(id => { const f = S.FRUIT[id]; add(forms.reed, [f[0], f[1], f[2], Math.PI], [0, 0, 1.15, 0]); });
            carried(c, fwd, add);
        }
        if (heroNow) add(forms['hero_' + GameHero.who() + heroNow.arms], heroNow.place, [body.phase, body.legs, GameHeroCore.SIZE, 1]);
        if (ui.eye) { const no = within() || !!goal; if (ui.eye.hidden !== no) ui.eye.hidden = no; }
        if (walker.up && walker.x < 0 && mode !== 'title') S.VESSELS.forEach(v => parts.push({ mesh: forms[v.id], t: 9, place: v.place, noShadow: true }));
        // Un cohen s'occupe de la ménorah ; le jour de Kippour, il n'y a personne d'autre dans la maison (Lévitique 16:17).
        if (mode === 'visit' && walker.up && walker.x < C.HOUSE.holy && !kippur.path && !kippur.at && !kippur.prayed) add(forms.kohen, [C.THINGS.step[0] - 0.25, L.ulam + 1.2, C.THINGS.step[1], -E], [0, 0, 1, 0]);
        if (kippur.path || kippur.at) {
            const y = Math.atan2(fwd[0], -fwd[2]), s = Math.sin(y), k = Math.cos(y), at = (f, r, u) => [c.eye[0] + s * f + k * r, c.eye[1] + u, c.eye[2] - k * f + s * r];
            const reach = C.holdAt({ x: c.eye[0], z: c.eye[2] }, y), down = kippur.since >= 0, p = down ? [C.THINGS.stone[0], L.ulam + 0.13, C.THINGS.stone[1]] : at(reach, C.HOLD.side, -0.95 + 0.03 * Math.sin(walker.step * 2)), q = at(reach - 0.05, -C.HOLD.side, -0.85 + 0.03 * Math.sin(walker.step * 2 + 1));
            parts.push({ mesh: forms.pan, t: 9, place: S.panAt(p[0], p[1], p[2], down ? 0.5 : y + E, down ? 1 : 0.6), gait: [0, 0, down ? 1 : 0.6, 0], noShadow: true });
            if (!down) parts.push({ mesh: forms.spoon, t: 9, place: [q[0], q[1], q[2], y], gait: [0, 0, 0.7, 0], noShadow: true });
        }
        if (placed) { const s = C.HALTS[C.HALTS.length - 1].spots[0]; basketParts([s.x, L.priests, s.z, 0.4], 1).forEach(p => parts.push(p)); }
        const marks = [];
        if (mode === 'play' && game.phase === 'field') C.PLANTS.forEach(p => { if (game.tied.indexOf(p.id) < 0) { const f = S.FRUIT[p.id]; marks.push([f[0], f[1] - 1.6, f[2] + 0.3, 0.8]); } });
        if (mode === 'play' && game.phase === 'walk' && C.halt(game).at) { const a = C.halt(game).at; marks.push([a[0], (a[1] < 0 ? C.mountY(a[0], a[1]) : S.ground(a[0], a[1])) + 0.4, a[1], 1.5]); }
        if (mode === 'play' && game.phase === 'ask' && C.halt(game).spots) game.choices.forEach(id => { const s = C.halt(game).spots.find(q => q.id === id); marks.push([s.x, L.priests + 0.4, s.z, 1.6]); });
        const A = C.ALTAR, flick = 1 + 0.06 * Math.sin(clock * 11) + 0.04 * Math.sin(clock * 17.3);
        // La lumière du dedans : la ménorah ; derrière les parokhot, les braises de la pelle, dans la main puis sur la pierre.
        const lamp = !dim ? [[C.THINGS.menorah[0], L.ulam + 3.4, C.THINGS.menorah[1]], [7, 4.5, 2]] : kippur.since < 0 ? [[walker.x + Math.sin(walker.yaw) * 1.2, L.ulam + 2.9, walker.z - Math.cos(walker.yaw) * 1.2], [2.1, 0.86, 0.24]] : [[C.THINGS.stone[0], L.ulam + 1.1, C.THINGS.stone[1]], V.mul([2.5, 1.02, 0.28], 1 + 0.4 * smooth(0, 3, clock - kippur.since))];
        vp = engine.frame({
            ms, camera: c, parts, puffs: S.puffs(clock, high || walker.z < 460, marks, walker.up && walker.x < 0 && mode !== 'title' ? { lit: !dim, smoke: kippur.since < 0 ? -1 : clock - kippur.since } : null), shadows, light: { dir: light.sun, center, size, reach: high ? 420 : 200 },
            uniforms: { uSun: light.sun, uSunC: light.sunC, uZen: light.zen, uHor: light.hor, uGnd: light.gnd, uTime: clock, uNight: 0, uWind: 1, uFog: 0.00042, uFireP: [(A.x0 + A.x1) / 2, L.priests + 13, (A.z0 + A.z1) / 2], uFireC: V.mul([5, 2.1, 0.6], flick), uKippur: dim ? 1 : 0, uSmoke: kippur.since < 0 ? 0 : smooth(1, 13, clock - kippur.since), uLampP: lamp[0], uLampC: V.mul(lamp[1], flick),  uPillarC: [0, 0, 0] },
            post: { cut: 1.15, uniforms: { uExposure: exposure * (1 - dark), uBloom: 0.13, uFlash: 0 } }
        });
        const w = canvas.clientWidth, h = canvas.clientHeight;
        spotNodes.forEach(s => {
            const q = (!s.show || s.show()) && !passing ? Gl3d.project(vp, s.point) : null;
            s.node.style.visibility = q && q[0] > -0.02 && q[0] < 1.02 && q[2] < 130 ? '' : 'hidden';
            if (!q) return;
            const half = s.node.offsetWidth / 2;
            s.node.style.transform = 'translate(' + (clamp(q[0] * w, half + 8, w - half - 8) - half).toFixed(1) + 'px,' + clamp(q[1] * h - 66, 58, h - 130).toFixed(1) + 'px)';
        });
    }
    function basketParts(place, size) { return [forms.basket].concat(game ? game.stack.map(id => forms['layer_' + id]) : C.SPECIES.map(s => forms['layer_' + s.id])).map(m => ({ mesh: m, t: 9, place, gait: [0, 0, size, 0], noShadow: size < 1 })); }
    // La corbeille du joueur : sur la table, dans les mains, sur l'épaule, ou balancée avec le cohen.
    let sway = 0;
    // Où dessiner le garçon ou la fille, ou null : par ses yeux, trop près de la caméra, ou entre les parokhot.
    function heroAt(eye) {
        if (!playsHero()) return null;
        const beside = carry === 'read' || carry === 'wave';
        // Aux côtés de son père, un pas en retrait.
        const place = beside ? [PAIR.x + PAIR.ux * 2.5 - PAIR.uz * 0.9, L.priests, PAIR.z + PAIR.uz * 2.5 + PAIR.ux * 0.9, Math.atan2(-PAIR.ux, PAIR.uz)] : spot || [walker.x, walker.y, walker.z, body.yaw];
        if (beside || spot || clock - (body.live || 0) > 0.1) body.legs = 0;
        if (V.len(V.sub(eye, [place[0], place[1] + 2.6, place[2]])) < GameHeroCore.NEAR) return null;
        return { place, arms: carry === 'hands' ? '_hold' : carry === 'shoulder' ? '_shoulder' : '' };
    }
    function carried(c, fwd, add) {
        const frame = (place, size) => basketParts(place, size).forEach(p => add.call(null, p.mesh, place, p.gait));
        if (carry === 'table') { const y = S.ground(C.TABLE.x, C.TABLE.z) + 1.9; frame([C.TABLE.x, y, C.TABLE.z, 0], 1); return; }
        if (carry === 'read' || carry === 'wave') { pair(frame, add); return; }
        if (carry === 'none') { if (mode === 'play' && game.i >= C.HALTS.length - 1) add(forms.kohen, [-66, L.priests, -300.5, -1], [0, 0, 1, 0]); return; }
        if (held && held.arms) {
            const [x, y, z, a] = held.place, s = Math.sin(a), k = Math.cos(a), up = -GameHeroCore.dip(body), at = (f, r, u) => [x + s * f + k * r, y + u + up, z - k * f + s * r, a];
            if (carry === 'hands') frame(at(0.98, 0, 1.52), 0.5); else frame(at(0, 0.46, 2.26), 0.38);
            return;
        }
        if (goal) return;   // vue de loin : la corbeille ne doit pas flotter devant l'image
        const yaw = Math.atan2(fwd[0], -fwd[2]), s = Math.sin(yaw), k = Math.cos(yaw), at = (f, r, u) => [c.eye[0] + s * f + k * r, c.eye[1] + u, c.eye[2] - k * f + s * r, yaw];
        sway += (Math.sin(walker.step * 1.5) * 0.05 - sway) * 0.2;
        if (carry === 'hands') frame(at(2.0, 0, -1.72 + sway), 0.72);
        else if (carry === 'shoulder') frame(at(1.6, Math.min(1.5, Math.tan(c.fov / 2) * canvas.clientWidth / canvas.clientHeight * 1.6 * 0.86), -0.42 + sway), 0.44);
    }
    function pair(frame, add) {
        const still = [0, 0, 1, 0], put = (look, d) => add(forms[look], [PAIR.x + PAIR.ux * d, L.priests, PAIR.z + PAIR.uz * d, Math.atan2(-PAIR.ux * d, PAIR.uz * d)], still);
        if (carry === 'read') {
            put('meCarry', 1.6); put('kohen2', -1.6);
            // Sur l'épaule droite du pèlerin.
            const c = Math.atan2(-PAIR.ux, PAIR.uz), x = 0.52; frame([PAIR.x + PAIR.ux * 1.6 + Math.cos(c) * x, L.priests + 2.62, PAIR.z + PAIR.uz * 1.6 + Math.sin(c) * x, c], 0.44);
            return;
        }
        // En avant, en arrière, vers le haut, vers le bas, puis d'un côté et de l'autre (Rambam, Bikourim 3:12).
        const u = Math.max(0, Math.min(1, (clock - waveAt - 0.8) / 7.5)) * 6, i = Math.floor(u), a = i > 5 ? 0 : Math.sin((u - i) * Math.PI) * 0.38, f = i === 0 ? a : i === 1 ? -a : 0, up = i === 2 ? a : i === 3 ? -a : 0, r = i === 4 ? a : i === 5 ? -a : 0;
        const dx = -PAIR.ux * f - PAIR.uz * r, dz = -PAIR.uz * f + PAIR.ux * r;
        [['me', 1.45], ['kohen', -1.45]].forEach(q => add(forms[q[0]], [PAIR.x + PAIR.ux * q[1] + dx * 0.8, L.priests + up * 0.12, PAIR.z + PAIR.uz * q[1] + dz * 0.8, Math.atan2(-PAIR.ux * q[1], PAIR.uz * q[1])], still));
        frame([PAIR.x + dx, L.priests + 1.78 + up, PAIR.z + dz, 0.5], 0.62);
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

    // --- Le montage ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== id) return;
            const dx = (e.clientX - x) / canvas.clientHeight, dy = (e.clientY - y) / canvas.clientHeight;
            x = e.clientX; y = e.clientY;
            if (goal || mode === 'title') turn = [clamp(turn[0] - dx * 1.2, -0.6, 0.6), clamp(turn[1] + dy * 0.8, -0.35, 0.35)];
            else { look = null; walker.yaw -= dx * 2.2; walker.pitch = clamp(walker.pitch + dy * 1.6, -1.1, 1.2); }
        });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    let leave = () => {}, onLeft = null, wired = false;
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        new MutationObserver(() => root && resume()).observe(root, { attributes: true, attributeFilter: ['class'] });   // de retour d'un verset ouvert : l'image repart
        window.addEventListener('keydown', e => { if (!running) return; keys[e.code] = true; if (walking() && /^Arrow/.test(e.code)) e.preventDefault(); });
        window.addEventListener('keyup', e => { keys[e.code] = false; });
        window.addEventListener('blur', () => Object.keys(keys).forEach(k => { keys[k] = false; }));
    }
    function open(node, onLeave) {
        close();
        root = node;
        onLeft = onLeave;
        leave = () => { close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas');
        canvas.setAttribute('aria-hidden', 'true');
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
        mode = 'title'; game = null;
        Object.keys(keys).forEach(k => { keys[k] = false; });
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null; chunks = {}; forms = {};
        if (lose) lose.loseContext();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        root.replaceChildren();
        root = null;
    }
    function bounds(m) {
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (let k = 0; k < m.v.length; k += 14) for (let q = 0; q < 3; q++) { const v = m.v[k + q]; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
        return { center: V.mix(lo, hi, 0.5), r: V.len(V.sub(hi, lo)) / 2 };
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(root, onLeft); });
        // Un morceau du décor à la fois : l'écran reste vivant, et on peut quitter entre deux.
        const work = Object.keys(S.CHUNKS).map(id => () => { const m = S.CHUNKS[id][0](); chunks[id] = Object.assign({ mesh: engine.upload(m) }, bounds(m)); });
        work.push(() => Object.keys(S.LOOKS).forEach(id => { forms[id] = engine.upload(S.person(S.LOOKS[id])); }));
        work.push(() => { const heroes = GameHero.forms(['down', 'hold', 'shoulder']); Object.keys(heroes).forEach(id => { forms[id] = engine.upload(heroes[id]); }); });
        work.push(() => { ['ox', 'basket', 'reed'].forEach(id => { forms[id] = engine.upload(S[id]()); }); Object.keys(S.LAYERS).forEach(id => { forms['layer_' + id] = engine.upload(S.LAYERS[id]()); }); });
        work.push(() => { S.VESSELS.forEach(v => { forms[v.id] = engine.upload(v.make()); }); ['pan', 'spoon'].forEach(id => { forms[id] = engine.upload(S[id]()); }); });
        const step = () => {
            if (canvas !== mine) return;
            const job = work.shift();
            if (job) { job(); setTimeout(step, 0); return; }
            clock = 0; cam = { eye: [118, 196, 168], target: [-46, 150, -270], fov: 46 };
            walker = { x: 0, z: 400, yaw: 0, pitch: 0, up: false, step: 0, y: 0 };
            ui.ready = true;
            touch(); showTitle(); resume();
            const veil = ui.veil;
            setTimeout(() => veil.classList.add('is-off'), 200);
        };
        step();
    }

    // `debug` sert aux essais : avancer d'une image à la fois, regarder l'état.
    // `ui` : ce que « Le service de Kippour » (js/app/kippur-game.js) partage avec ce jeu.
    return { open, close, ui: { bottomOf, info, question, bounds, clamp, mix, smooth, near, ahead, note }, debug: { draw, start, visit, tie: id => tie(C.plant(id)), fillBasket, answer, go, stand, view, showTitle, pilot: p => { pilot = p; }, kohen: (x, z) => toHouse(x, z), enterInner, burn, leaveInner, set: o => { if ('hour' in o) hour = hourGoal = o.hour; if ('carry' in o) carry = o.carry; }, pause, resume, info: () => ({ kippur, mode, game, walker, cam, clock, hour, dark, convoy, quality: engine && engine.quality }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js).
function openAliyaGame(fromScreen) {
    showScreen('screen-aliyagame', 'forward');
    AliyaGame.open(document.getElementById('screen-aliyagame'), () => gamesBackTo(fromScreen || 'screen-main'));
}
