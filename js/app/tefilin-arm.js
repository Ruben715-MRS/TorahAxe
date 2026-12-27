// =========================================================================
// === TÉFILINES : LA TÉFILA DU BRAS, PAS À PAS, EN 3D (outil « tefilin », onglet « Pose », rite séfarade) ===
// =========================================================================
// Les textes et les formes sont dans js/tefilinArmCore.js, le décor dans js/tefilinArmScene.js, le rendu dans js/gl3d.js. Même conduite que le guide des tsitsit
// (js/app/tsitsit-knot.js) : chaque geste se rejoue en boucle, l'écran reste allumé, le doigt tourne autour du bras, deux doigts zooment.
const TefilinArm = (function () {
    'use strict';
    const C = TefilinArmCore, S = TefilinArmScene, V = Gl3d.V, STEPS = C.STEPS;
    const clamp = C.clamp, { el, button } = MishkanGame.ui;
    const FOV = 0.5, WAIT = 1, HOLD = 1.8, TURN = 1.7, SLIDE = 7.5, SLACK = 2.2;      // le champ (radians), l'attente, l'arrêt, un tour (secondes), d'où monte le boîtier et le jeu de la boucle (cm)
    // Ce qu'il faut voir : la durée du geste, le milieu (distance le long du bras, hauteur), la largeur, la hauteur, d'où l'on regarde.
    const VIEW = {
        place: { secs: 3.4, s: 12.5, w: 19, h: 23, yaw: 0.18, pitch: 0.92 },
        bless: { secs: 0, s: 11, w: 17, h: 18, yaw: 0.3, pitch: 0.85 },
        tighten: { secs: 2.6, s: 9, w: 23, h: 21, yaw: -0.55, pitch: 0.6 },
        elbow: { secs: 6.5, s: 15, w: 20, h: 25, yaw: 0.1, pitch: 0.95 },
        wrap: { secs: TURN * C.TURNS, s: 28, w: 20, h: 31, yaw: 0, pitch: 1.0 },
        palm: { secs: 5.5, s: 45, w: 19, h: 24, yaw: 0, pitch: 1.05 },
        undo: { secs: 4.5, s: 45, w: 19, h: 24, yaw: 0, pitch: 1.05 },
        up: { secs: 4.5, s: 48, w: 17, h: 24, yaw: 0.1, pitch: 0.12, back: true },
        finger: { secs: 9, s: 54, w: 13, h: 15, yaw: 0.1, pitch: 0.95 },
        back: { secs: 3.6, s: 51, w: 15, h: 18, yaw: 0.1, pitch: 0.12, back: true },
        close: { secs: 6.5, s: 49, w: 16, h: 21, yaw: 0, pitch: 1.05 },
        done: { secs: 4, s: 30, w: 21, h: 56, yaw: 0, pitch: 1.0, once: true }
    };

    let root, canvas, engine, ui = {}, parts = null, path = null, whole = null, makeStrap, makeBox, arrows = {};
    let step = 0, time = 0, playing = true, shown = '', clock = 0, last = 0, running = false, dirty = 2;
    let cam = null, turn = [0, 0], zoom = 1, lock = null, awake = false, leave = () => {}, wired = false, labels = [];
    const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ease = t => t * t * (3 - 2 * t);
    const play = () => VIEW[STEPS[step].id];
    const progress = () => { const p = play(); return p.secs ? clamp((time - WAIT) / p.secs, 0, 1) : 1; };

    // --- La lanière et le boîtier au moment k de l'étape -------------------------------------------------------------------------------------------------------------
    function moment(k) {
        const s = STEPS[step], hang = C.indexOf(C.HANG);
        const loose = (off, slack, free, drop) => { const lead = C.lay(C.KNOT, C.HANG + C.STEP * 2, off, slack); return { off, points: C.strap(lead, hang, free, drop, whole.path.length) }; };
        if (s.id === 'place') { const e = ease(k); return { live: '', make: () => loose(SLIDE * (1 - e), SLACK, 15, 0.002) }; }
        if (s.id === 'bless') return { live: '', make: () => loose(0, SLACK, 15, 0.002) };
        if (s.id === 'tighten') { const e = ease(k); return { live: '', make: () => loose(0, SLACK * (1 - e), 15 + 5 * e, 0.002 * (1 - e)) }; }
        if (s.marks) {
            const M = whole.marks, i = M[s.marks[0]] + (M[s.marks[1]] - M[s.marks[0]]) * k, end = s.id === 'done' ? 1 : s.id === 'close' ? C.smooth(0.7, 1, k) : 0;
            // Un tour du majeur finit quand la lanière revient au dos du doigt ; il est numéroté dès qu'elle passe du côté de la paume.
            const done = [1, 2, 3].filter(n => i >= M['top' + n]).length, count = s.id === 'finger' && k > 0 ? 1 + [2, 3].filter(n => i > (M['top' + (n - 1)] + M['top' + n]) / 2).length : 0;
            const live = count ? tx('Tour {a} sur {n}').replace('{a}', count).replace('{n}', C.FINGER_TURNS) : '';
            return { live, turns: s.id === 'done' ? C.TURNS : 0, finger: s.id === 'done' ? 0 : done, make: () => ({ off: 0, points: C.strap(whole.path, Math.min(whole.path.length - 1.001, i), 13 * (1 - end), 0.004, whole.path.length) }) };
        }
        const a = s.from + (s.to - s.from) * (s.id === 'elbow' ? ease(k) : k), end = s.id === 'palm' ? C.smooth(0.8, 1, k) : s.id === 'undo' ? 1 - C.smooth(0, 0.2, k) : 0;
        const count = s.id === 'wrap' && k > 0 ? Math.min(C.TURNS, Math.floor((a - C.COUNT) / 360 + 1e-6) + 1) : 0;
        const live = count ? tx('Tour {a} sur {n}').replace('{a}', count).replace('{n}', C.TURNS) : s.id === 'elbow' && k > 0 ? tx('Ne compte pas') : '';
        return { live, turns: s.id === 'wrap' ? (a - C.COUNT) / 360 : s.id === 'undo' || s.id === 'palm' ? C.TURNS : 0, make: () => ({ off: 0, points: C.strap(path, Math.min(path.length - 1.001, C.indexOf(a)), 16 * (1 - end), 0.004, whole.path.length) }) };
    }

    function go(n) {
        step = clamp(n, 0, STEPS.length - 1);
        time = 0; playing = true; turn = [0, 0]; zoom = 1; dirty = 2; shown = '';
        const s = STEPS[step];
        ui.title.textContent = tx(s.title);
        ui.text.textContent = tx(s.text);
        ui.say.hidden = !s.bless;
        ui.note.hidden = step !== 0;
        ui.count.textContent = (step + 1) + ' / ' + STEPS.length;
        Array.from(ui.steps.children).forEach((n2, k) => { n2.className = k < step ? 'is-right' : k === step ? 'is-now' : ''; });
        ui.bar.hidden = !play().secs;
        ui.prev.disabled = step === 0;
        ui.next.textContent = step === STEPS.length - 1 ? tx('Terminé') : tx('Étape suivante');
        controls();
    }
    function controls() {
        ui.play.setAttribute('aria-label', playing ? tx('Mettre en pause') : tx('Rejouer le geste'));
        ui.play.classList.toggle('is-playing', playing);
    }
    function togglePlay() { const p = play(); playing = !playing; if (playing && time >= WAIT + p.secs) time = 0; controls(); }

    // --- Une image ----------------------------------------------------------------------------------------------------------------------------------------
    function view(dt) {
        const p = play(), W = canvas.clientWidth, H = canvas.clientHeight, frame = root.getBoundingClientRect();
        const panel = ui.panel.getBoundingClientRect(), topPx = ui.top.getBoundingClientRect().bottom - frame.top;
        const lowPx = panel.left >= canvas.getBoundingClientRect().right - 1 ? 0 : frame.bottom - panel.top;      // à côté de l'image (téléphone couché), le panneau ne cache rien
        const free = Math.max(0.3, (H - topPx - lowPx) / H), tan = Math.tan(FOV / 2), mid = C.frame(p.s).at;
        const goal = { at: mid, dist: Math.max(p.h / 2 / (tan * free), p.w / 2 / (tan * W / H)), yaw: p.yaw, pitch: p.pitch, back: p.back ? 1 : 0, shift: (lowPx - topPx) / H };
        if (!cam) cam = Object.assign({}, goal);
        const k = calm() ? 1 : 1 - Math.exp(-dt * 3.2);
        if (V.len(V.sub(cam.at, goal.at)) > 1e-3) dirty = Math.max(dirty, 1);
        cam.at = V.mix(cam.at, goal.at, k);
        ['dist', 'yaw', 'pitch', 'back', 'shift'].forEach(n => { if (Math.abs(goal[n] - cam[n]) > 1e-4) dirty = Math.max(dirty, 1); cam[n] += (goal[n] - cam[n]) * k; });
        const yaw = cam.yaw + turn[0], pitch = clamp(cam.pitch + turn[1], -1.2, 1.5), d = cam.dist / zoom;
        // Le repère de la vue : celui du monde, ou celui du dos de la main, les doigts vers le haut.
        const up = V.norm(V.mix([0, 1, 0], C.HAND.t, cam.back)), out = V.mix([0, 0, 1], V.mul(C.HAND.n, -1), cam.back), front = V.norm(V.sub(out, V.mul(up, V.dot(out, up)))), side = V.cross(up, front);
        const dir = V.add(V.add(V.mul(side, Math.sin(yaw) * Math.cos(pitch)), V.mul(up, Math.sin(pitch))), V.mul(front, Math.cos(yaw) * Math.cos(pitch)));
        return { eye: V.add(cam.at, V.mul(dir, d)), target: cam.at, up, side, front, fov: FOV, near: 1, shift: cam.shift };
    }
    function put(name, mesh) { if (parts[name]) engine.refresh(parts[name], mesh.v); else parts[name] = engine.upload(mesh); }
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000), p = play();
        clock += dt;
        if (playing && p.secs) {
            time += dt;
            if (time > WAIT + p.secs + HOLD) { if (p.once || calm()) { playing = false; controls(); } else time = 0; }
        }
        const k = progress(), key = step + ':' + k;
        if (key !== shown) {
            shown = key; dirty = 2;
            const now = moment(k), made = now.make();
            put('strap', makeStrap(made.points));
            put('box', makeBox(made.off, made.points[0].t ? made.points[0] : Object.assign({ t: V.norm(V.sub(made.points[1].p, made.points[0].p)) }, made.points[0])));
            labels.forEach(q => { q.on = q.finger ? now.finger >= q.finger : q.turn ? now.turns >= q.turn - 0.6 : STEPS[step].id === 'place'; });
            if (ui.live.textContent !== now.live) { ui.live.textContent = now.live; ui.live.hidden = !now.live; }
            if (!ui.dragging) ui.range.value = String(Math.round(k * 1000));
        }
        const camera = view(dt), list = ['skin', 'sleeve', 'box', 'strap'].map(n => ({ mesh: parts[n], t: 1 }));
        // La flèche se dessine pendant l'attente, puis s'efface à mesure que la lanière la suit.
        const lead = p.secs ? clamp(time / (WAIT * 0.8), 0, 1) : 0, tail = clamp(k * 1.02, 0, 1);
        if (lead > 0 && k < 1) { dirty = 2; (arrows[STEPS[step].id] || []).forEach(a => { const gone = clamp(tail / a.to, 0, 1); if (gone < 1) list.push({ mesh: a.mesh, t: lead, fade: gone, noShadow: true }); }); }
        if (dirty <= 0) return;       // rien n'a bougé : on garde l'image, le téléphone se repose
        dirty--;
        // Quand le geste recommence, un bref fondu évite le saut.
        const cut = p.secs && !p.once ? Math.min(clamp(time / 0.25, 0, 1), clamp((WAIT + p.secs + HOLD - time) / 0.25, 0, 1)) : 1, L = S.light, c = camera;
        // Quand on regarde le dos de la main, la lumière suit.
        const sun = V.norm(V.mix(L.sun, V.add(V.add(V.mul(c.side, -0.5), V.mul(c.up, 0.55)), V.mul(c.front, 0.8)), cam.back));
        const vp = engine.frame({
            ms, camera, parts: list, puffs: [], shadows: true, light: { dir: sun, center: camera.target, size: Math.max(16, p.h * 0.62), reach: 60 },
            uniforms: { uSun: sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock },
            post: { cut: 3, uniforms: { uExposure: 0.62 * (playing ? 0.35 + 0.65 * cut : 1), uBloom: 0.02, uFlash: 0 } }
        });
        const W = canvas.clientWidth, H = canvas.clientHeight;
        labels.forEach(q => {
            const at = q.on && Gl3d.project(vp, q.at), seen = !!at && (!q.n || V.dot(q.n, V.sub(camera.eye, q.at)) > 0);
            q.node.hidden = !seen;
            if (seen && !q.half) q.half = q.node.offsetWidth / 2 + 8;
            if (seen) q.node.style.transform = 'translate(' + clamp(at[0] * W, q.half, W - q.half).toFixed(1) + 'px,' + (at[1] * H).toFixed(1) + 'px) translate(-50%,-50%)';
        });
    }
    function loop(now) {
        if (!running) return;
        if (!root || !root.getClientRects().length) { pause(); return; }
        requestAnimationFrame(loop);
        const ms = last ? now - last : 16;
        last = now;
        if (!engine.lost()) draw(ms);
    }
    function resume() { if (running || !engine || !root || !root.getClientRects().length) return; running = true; last = 0; dirty = 2; keepAwake(true); requestAnimationFrame(loop); }
    function pause() { running = false; keepAwake(false); }

    // L'écran ne se verrouille pas pendant la pose : le plugin de l'application s'il existe, sinon le navigateur.
    function keepAwake(on) {
        if (on === awake) return;
        awake = on;
        const native = typeof autoScrollNativeKeepAwake === 'function' && autoScrollNativeKeepAwake();
        if (native) { Promise.resolve().then(() => (on ? native.keepAwake() : native.allowSleep())).catch(() => {}); return; }
        if (!on) { const s = lock; lock = null; if (s) s.release().catch(() => {}); return; }
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then(s => { if (awake) lock = s; else s.release(); }).catch(() => { /* refusé : l'écran suit sa minuterie */ });
    }

    // --- Le toucher --------------------------------------------------------------------------------------------------------------------------------------------
    function look() {
        const fingers = new Map();
        const spread = () => { const q = Array.from(fingers.values()); return Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); };
        canvas.addEventListener('pointerdown', e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener('pointermove', e => {
            const old = fingers.get(e.pointerId);
            if (!old) return;
            const before = fingers.size === 2 ? spread() : 0;
            fingers.set(e.pointerId, [e.clientX, e.clientY]);
            if (fingers.size === 2) zoom = clamp(zoom * spread() / Math.max(1, before), 0.6, 3.2);
            else if (fingers.size === 1) turn = [turn[0] - (e.clientX - old[0]) * 0.008, clamp(turn[1] + (e.clientY - old[1]) * 0.006, -2.2, 0.6)];
            dirty = 2;
        });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => fingers.delete(e.pointerId)));
        canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 3.2); dirty = 2; }, { passive: false });
        canvas.addEventListener('dblclick', () => { turn = [0, 0]; zoom = 1; dirty = 2; });
    }
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
        new MutationObserver(resume).observe(root, { attributes: true, attributeFilter: ['class'] });
        window.addEventListener('resize', () => { dirty = 3; });
        window.addEventListener('keydown', e => {
            if (!running || e.target === ui.range) return;
            if (/^ArrowRight$/.test(e.code) && step < STEPS.length - 1) go(step + 1);
            else if (/^ArrowLeft$/.test(e.code)) go(step - 1);
        });
    }

    // --- Le montage ------------------------------------------------------------------------------------------------------------------------------------------------
    function panel() {
        ui.top = el('div', 'mg-top');
        ui.steps = el('div', 'mg-steps');
        ui.steps.setAttribute('aria-hidden', 'true');
        STEPS.forEach(() => ui.steps.append(el('i')));
        ui.count = el('b');
        ui.top.append(button('mg-icon mg-quit', tx('Quitter'), () => leave()), ui.steps, ui.count);
        ui.panel = el('div', 'tk-panel');
        const words = el('div');
        words.setAttribute('role', 'status');
        ui.title = el('h2'); ui.text = el('p');
        const bless = TefilinCore.BLESSINGS.haniah, he = el('b', '', bless.he);
        he.lang = 'he'; he.dir = 'rtl';
        ui.say = el('div', 'tk-say ta-say');
        ui.say.append(he, el('em', '', tx(bless.tr)));
        words.append(ui.title, ui.say, ui.text);
        ui.note = el('p', 'tk-note', tx('Usage séfarade. Gaucher : tout en miroir, sur le bras droit. Faites glisser l\'image pour tourner autour du bras.'));
        ui.live = el('b', 'tk-live');
        ui.live.setAttribute('aria-hidden', 'true');
        ui.live.hidden = true;
        ui.bar = el('div', 'tk-bar');
        ui.play = button('tk-play', '', togglePlay);
        ui.range = el('input');
        ui.range.type = 'range'; ui.range.min = '0'; ui.range.max = '1000'; ui.range.value = '0';
        ui.range.setAttribute('aria-label', tx('Avancer ou reculer dans le geste'));
        ui.range.addEventListener('input', () => { ui.dragging = true; playing = false; time = WAIT + ui.range.value / 1000 * play().secs; dirty = 2; controls(); });
        ['change', 'pointerup', 'blur'].forEach(n => ui.range.addEventListener(n, () => { ui.dragging = false; }));
        ui.bar.append(ui.play, ui.range);
        const row = el('div', 'tk-row');
        ui.prev = button('mg-btn is-quiet', tx('Précédente'), () => go(step - 1));
        ui.next = button('mg-btn', '', () => (step === STEPS.length - 1 ? leave() : go(step + 1)));
        row.append(ui.prev, ui.next);
        ui.panel.append(ui.live, words, ui.note, ui.bar, row);
        ui.layer.replaceChildren(ui.top, ui.panel);
    }
    // Sur l'image : le côté du corps, et le numéro de chaque tour.
    function marks() {
        const near = a => path[Math.round(C.indexOf(a))];
        labels = [{ at: C.place(13, 0, C.radius(13, 0) + 2.6), text: tx('Côté du corps') }];
        for (let k = 1; k <= C.TURNS; k++) { const q = near(C.COUNT + 360 * (k - 1) + 88); labels.push({ turn: k, at: V.add(q.p, V.mul(q.n, 0.1)), n: q.n, text: String(k) }); }
        for (let n = 1; n <= C.FINGER_TURNS; n++) { const q = whole.path[whole.marks['top' + n]]; labels.push({ finger: n, at: V.add(q.p, V.mul(q.n, 0.1)), n: q.n, text: String(n) }); }
        ui.marks.replaceChildren(...labels.map(q => { q.node = el('span', q.turn || q.finger ? 'ta-turn' : 'ta-side', q.text); q.node.hidden = true; return q.node; }));
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', tx('Cet appareil ne peut pas afficher la 3D.')), button('mg-btn mg-quit', tx('Quitter'), () => leave())); return; }
        path = path || C.lay(C.KNOT, C.STOP);
        whole = whole || C.hand(path);
        parts = { skin: engine.upload(S.skin()), sleeve: engine.upload(S.sleeve()), strap: null, box: null };
        makeStrap = S.ribbon(); makeBox = S.box();
        // Une flèche au-dessus de la lanière à venir, de l'angle a à l'angle b.
        const over = (a, b) => { const o = []; for (let k = 0; k <= 9; k++) { const q = path[Math.round(C.indexOf(a + (b - a) * k / 9))]; o.push(V.add(q.p, V.mul(q.n, 0.8))); } return engine.upload(S.arrow(o)); };
        const up = [SLIDE + 1, SLIDE * 0.55, 1].map(o => C.place(C.BOX + o, 128, C.radius(C.BOX + o, 128) + 0.9));      // à côté du boîtier, le long du bras
        const down = [3, 8, 13].map(d => V.add(C.place(C.RING, 180, C.radius(C.RING, 180) + 1), [0, -d, 0]));
        arrows = {
            place: [{ mesh: engine.upload(S.arrow(up)), to: 0.9 }], tighten: [{ mesh: engine.upload(S.arrow(down)), to: 0.9 }],
            elbow: [{ mesh: over(C.COUNT - 330, C.COUNT - 200), to: 0.8 }], wrap: [{ mesh: over(C.COUNT + 25, C.COUNT + 155), to: 0.08 }], palm: [{ mesh: over(C.LAST + 50, C.LAST + 165), to: 0.3 }]
        };
        // Dans la main, la flèche suit la lanière entre deux moments du geste.
        STEPS.filter(q => q.arrow).forEach(q => {
            const a = whole.marks[q.marks[0]], b = whole.marks[q.marks[1]], line = [];
            for (let k = 0; k <= 9; k++) { const w = whole.path[Math.round(a + (b - a) * (q.arrow[0] + (q.arrow[1] - q.arrow[0]) * k / 9))]; line.push(V.add(w.p, V.mul(w.n, 0.7))); }
            arrows[q.id] = [{ mesh: engine.upload(S.arrow(line)), to: q.arrow[1] }];
        });
        cam = null; shown = ''; clock = 0;
        look();
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas === mine) e.preventDefault(); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) { const at = step; open(root, leave.back); step = at; } });
        panel();
        marks();
        go(step);
        resume();
        const veil = ui.veil;
        setTimeout(() => veil.classList.add('is-off'), 150);
    }
    function open(node, onLeave) {
        close();
        root = node;
        step = 0;
        leave = () => { close(); onLeave(); };
        leave.back = onLeave;
        canvas = el('canvas', 'mg-canvas');
        canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), marks: el('div', 'ta-marks'), veil: el('div', 'mg-veil', tx('Préparation du bras…')) };
        ui.marks.setAttribute('aria-hidden', 'true');
        root.replaceChildren(canvas, ui.marks, ui.layer, ui.veil);
        if (!wired) { wired = true; wire(); }
        const mine = canvas;      // on a pu quitter pendant l'attente
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique.
    function close() {
        if (!root) return;
        pause();
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = parts = null;
        arrows = {}; labels = [];
        if (lose) lose.loseContext();
        root.replaceChildren();
        root = null;
    }
    // `debug` sert aux essais : aller à une étape et à un moment du geste, sans attendre.
    return { open, close, debug: { at: (n, k, look2) => { go(n); playing = false; time = WAIT + k * play().secs; cam = null; controls(); if (look2) { turn = look2.slice(0, 2); zoom = look2[2] || 1; } dirty = 3; running = false; draw(16); draw(16); }, quality: () => engine && engine.quality } };
})();

// Ouvert depuis l'onglet « Pose » de l'outil Téfilines (js/app/tefilin.js) ; « Quitter » y ramène.
function openTefilinArm() {
    showScreen('screen-tefilinarm', 'forward');
    TefilinArm.open(document.getElementById('screen-tefilinarm'), () => showScreen('screen-tool-tefilin', 'back'));
}
