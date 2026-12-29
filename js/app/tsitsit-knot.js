// =========================================================================
// === TSITSIT : LE NOUAGE COMPLET, PAS À PAS, EN 3D (outil « tsitsit », onglet « Nouer ») ===
// =========================================================================
// Les textes sont dans js/tsitsitCore.js (guide), le premier nœud dans js/tsitsitKnotData.js, les tours et la suite dans js/tsitsitWindCore.js, le décor dans js/tsitsitKnotScene.js, le rendu dans js/gl3d.js.
// On a les mains prises en nouant : chaque geste se rejoue en boucle, l'écran reste allumé et les boutons sont grands. Le doigt tourne autour du nœud, deux doigts zooment.
const TsitsitKnot = (function () {
    'use strict';
    const K = TsitsitKnotCore, S = TsitsitKnotScene, V = Gl3d.V, DATA = TsitsitKnotData;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const { el, button } = MishkanGame.ui;
    const FOV = 0.5, WAIT = 1, HOLD = 1.8;      // le champ (radians), l'attente avant le geste, le temps d'arrêt après

    // Pour chaque étape : la durée du geste, ce qu'il faut voir (milieu, largeur, hauteur, d'où l'on regarde : tour et inclinaison) et les flèches.
    // Une flèche suit le vrai chemin d'un point du fil (moitié, distance depuis le trou, images de … à …, de 0 à 1) ou des points donnés ; `true` : elle reste au ras de la table tant que le fil passe dessous.
    const PLAY = {
        split: { secs: 0, at: [0, 0.6, 0.5], w: 11, h: 13, yaw: 0, pitch: 0.95 },
        cross: { secs: 3.2, at: [0, 0.6, 2.6], w: 8.6, h: 10, yaw: 0, pitch: 1, arrows: [['A', 11.5, 0.05, 1]] },
        under: { secs: 7, at: [0.5, 0.8, 2.7], w: 9, h: 10.5, yaw: 0.12, pitch: 0.92, arrows: [['A', 23.5, 0.2, 0.62, true]] },
        pull: { secs: 3.6, at: [0, 0.8, 1.9], w: 8.2, h: 8, yaw: 0, pitch: 0.95, arrows: [[[2.6, 1.7, 2.6], [4.6, 1.6, 2.8]], [[-2.2, 1.4, 3.2], [-4.4, 1.4, 3.4]]] },
        cross2: { secs: 4, at: [0, 0.6, 2.9], w: 9.4, h: 10, yaw: 0, pitch: 1, arrows: [['A', 17, 0.1, 1]] },
        under2: { secs: 6.5, at: [-0.4, 0.8, 3.4], w: 9.2, h: 10, yaw: -0.12, pitch: 0.92, arrows: [['A', 23.5, 0.24, 0.68, true]] },
        pull2: { secs: 3.4, at: [0, 0.8, 2.2], w: 7.8, h: 7.5, yaw: 0, pitch: 0.95, arrows: [[[-2.8, 1.6, 3.2], [-4.6, 1.5, 3.3]], [[2.6, 1.4, 3.9], [4.5, 1.4, 4.1]]] },
        done: { secs: 2.6, at: [0, 0.7, 2.4], w: 7.2, h: 9, yaw: 0.25, pitch: 0.85, once: true }
    };
    // Un tour à arête : tourner, passer dessous, serrer. Les premiers vont lentement, pour qu'on voie le geste.
    const slow = (s, m) => (m < (s.i ? 1 : 3) ? 4.6 : 1.7);
    const windSecs = (s, m) => { let t = 0; for (let k = 0; k < m; k++) t += custom.ridge ? slow(s, k) : TURN; return t; };
    // Les tours : rassembler, tourner (par tour), reposer, en secondes. Les nœuds suivants : la durée de chacun des gestes du premier, et la pause entre deux.
    const GATHER = 1.8, TURN = 0.85, REST = 1.4, BEATS = [2.2, 4.6, 2.4, 2.8, 4.6, 2.4, 1.6], PAUSE = 0.3;
    const KNOT_SECS = BEATS.reduce((s, b) => s + b + PAUSE, -PAUSE);

    let root, canvas, engine, ui = {}, frames = null, parts = null, tube = null, arrows = {}, STEPS = [], whole = null, custom = null;
    let step = 0, time = 0, playing = true, shown = '', clock = 0, last = 0, running = false, dirty = 2;
    let cam = null, turn = [0, 0], zoom = 1, lock = null, awake = false, leave = () => {}, wired = false;
    const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ease = t => t * t * (3 - 2 * t);
    const play = () => STEPS[step].play;
    // Ce qu'il faut voir pour la suite du premier nœud.
    function plan(s) {
        if (s.kind === 'intent') return PLAY.split;
        if (s.kind === 'first') return PLAY[s.id];
        if (s.kind === 'wind') { const p = whole.parts[s.i]; return { secs: GATHER + windSecs(s, s.n) + REST, at: [0, 1.4, (p.w0 + p.w1) / 2 - (custom.ridge ? 1 : 0.4)], w: custom.ridge ? 6.5 : 8, h: p.w1 - p.w0 + (custom.ridge ? 5.4 : 6.5), yaw: 0.25, pitch: custom.ridge ? 0.95 : 0.8 }; }
        if (s.kind === 'knot') return { secs: KNOT_SECS, at: [0, 0.8, whole.parts[s.i - 1].next + 2.4], w: 9, h: 10, yaw: 0, pitch: 0.95 };
        // À la fin, la vue descend le long du tsitsit, puis le montre en entier.
        return { secs: 9, once: true, w: 8, h: 11, yaw: 0, pitch: 1, at: [0, 0.8, 2], path: k => {
            const far = ease(clamp((k - 0.72) / 0.28, 0, 1)), z = 2 + whole.last * clamp(k / 0.72, 0, 1), all = whole.last + 24;
            return { at: [0, 0.8, z + (all / 2 - 3 - z) * far], h: 11 + (all * 1.2 - 11) * far, pitch: 1 + 0.25 * far };
        } };
    }
    // Les huit brins au moment k de l'étape, et ce que l'on est en train de faire (affiché au-dessus du texte).
    function moment(k) {
        const s = STEPS[step], t = k * play().secs;
        if (s.kind === 'first' || s.kind === 'intent') { const f = frameAt(k), fan = fanAt(k); return { key: f + ':' + fan.k, live: '', make: () => K.strands(K.pose(frames, f), fan) }; }
        if (s.kind === 'wind') {
            const g = ease(clamp(t / GATHER, 0, 1)), out = ease(clamp((t - GATHER - windSecs(s, s.n)) / REST, 0, 1));
            let w = 0, act = '';
            while (w < s.n && t - GATHER >= windSecs(s, w + 1)) w++;
            if (w < s.n) {
                const u = clamp((t - GATHER - windSecs(s, w)) / (windSecs(s, w + 1) - windSecs(s, w)), 0, 1);
                if (custom.ridge && u > 0 && slow(s, w) > 2) act = ' · ' + tx(u < 0.5 ? 'Tournez' : u < 0.8 ? 'Passez dessous' : 'Serrez');
                w += u;
            }
            const open = s.i || k > 0 ? 0 : 1 - ease(clamp(time / (WAIT * 0.8), 0, 1));
            return { key: [g, w, out, open].join(), live: w > 0 ? tx('Tour {a} sur {n}').replace('{a}', Math.ceil(w)).replace('{n}', s.n) + act : '', make: () => whole.winding(s.i, g, w, out, { k: open, from: 17, to: 22 }) };
        }
        if (s.kind === 'knot') {
            let b = 0, u = t;
            while (b < BEATS.length - 1 && u >= BEATS[b] + PAUSE) { u -= BEATS[b] + PAUSE; b++; }
            const a = DATA.marks[b], f = a + (DATA.marks[b + 1] - a) * ease(clamp(u / BEATS[b], 0, 1));
            return { key: String(f), live: k > 0 && b < BEATS.length - 1 ? tx(TsitsitCore.KNOT_STEPS[b + 1].title) : '', make: () => whole.tying(s.i, f) };
        }
        const open = ease(clamp(k / 0.2, 0, 1));
        return { key: 'end' + open, live: '', make: () => whole.tying(4, DATA.frames - 1, { k: open, from: 17, to: 22 }, whole.last + 24) };
    }

    // --- Le temps : attente, geste, arrêt, et l'on recommence -----------------------------------------------------------------------------------------
    // Où en est le geste (0 à 1), d'après le temps passé dans l'étape.
    const progress = () => { const p = play(); return p.secs ? clamp((time - WAIT) / p.secs, 0, 1) : 1; };
    // Les bouts étalés : au départ, jusqu'à ce qu'on croise ; et à la fin, une fois le nœud fait.
    const fanAt = k => { const id = STEPS[step].id; return id === 'split' || id === 'intent' ? { k: 1, from: 6, to: 14 } : id === 'cross' && k <= 0 ? { k: 1 - ease(clamp(time / (WAIT * 0.8), 0, 1)), from: 6, to: 14 } : id === 'done' ? { k: K.smooth(0.55, 1, k), from: 17, to: 22 } : { k: 0 }; };
    const frameAt = k => { const n = STEPS[step].mark || 0, b = DATA.marks[n], a = n ? DATA.marks[n - 1] : 0; return a + (b - a) * ease(k); };

    function go(n) {
        step = clamp(n, 0, STEPS.length - 1);
        time = 0; playing = true; turn = [0, 0]; zoom = 1; dirty = 2; shown = '';
        const s = STEPS[step], end = step === STEPS.length - 1;
        lay(s);
        ui.title.textContent = tx(s.title).replace('{n}', s.n);
        ui.text.textContent = tx(s.text).replace('{a}', s.a);
        ui.say.hidden = s.kind !== 'intent';
        ui.note.hidden = s.id !== 'split';
        ui.count.textContent = (step + 1) + ' / ' + STEPS.length;
        Array.from(ui.steps.children).forEach((n2, k) => { n2.className = k < step ? 'is-right' : k === step ? 'is-now' : ''; });
        ui.bar.hidden = !play().secs;
        ui.prev.disabled = step === 0;
        ui.next.textContent = end ? tx('Terminé') : tx('Étape suivante');
        controls();
    }
    // Les fils de l'étape : ceux qui bougent (toujours le même nombre de points pendant l'étape) et, au-dessus, les morceaux déjà faits.
    function lay(s) {
        const before = s.kind === 'wind' ? s.i : s.kind === 'knot' ? s.i : s.kind === 'end' ? 4 : 0;
        engine.release(parts.threads); parts.threads = null; tube = S.threads();
        if (before === parts.before) return;
        parts.done.forEach(engine.release);
        parts.done = Array.from({ length: before }, (_, i) => engine.upload(S.threads().build(whole.segment(i))));
        parts.before = before;
    }
    function controls() {
        ui.play.setAttribute('aria-label', playing ? tx('Mettre en pause') : tx('Rejouer le geste'));
        ui.play.classList.toggle('is-playing', playing);
    }
    function togglePlay() { const p = play(); playing = !playing; if (playing && time >= WAIT + p.secs) time = 0; controls(); }

    // --- Une image ----------------------------------------------------------------------------------------------------------------------------------------
    function view(dt) {
        const p = play(), W = canvas.clientWidth, H = canvas.clientHeight, box = root.getBoundingClientRect();
        const panel = ui.panel.getBoundingClientRect(), topPx = ui.top.getBoundingClientRect().bottom - box.top;
        const lowPx = panel.left >= canvas.getBoundingClientRect().right - 1 ? 0 : box.bottom - panel.top;      // à côté de l'image (téléphone couché), le panneau ne cache rien
        const free = Math.max(0.3, (H - topPx - lowPx) / H), tan = Math.tan(FOV / 2);
        const q = p.path ? Object.assign({}, p, p.path(progress())) : p;
        const goal = { at: q.at, dist: Math.max(q.h / 2 / (tan * free), p.w / 2 / (tan * W / H)), yaw: q.yaw, pitch: q.pitch, shift: (lowPx - topPx) / H };
        if (!cam) cam = Object.assign({}, goal);
        const k = calm() ? 1 : 1 - Math.exp(-dt * 3.2);
        if (V.len(V.sub(cam.at, goal.at)) > 1e-3) dirty = Math.max(dirty, 1);
        cam.at = V.mix(cam.at, goal.at, k);
        ['dist', 'yaw', 'pitch', 'shift'].forEach(n => { if (Math.abs(goal[n] - cam[n]) > 1e-4) dirty = Math.max(dirty, 1); cam[n] += (goal[n] - cam[n]) * k; });
        const yaw = cam.yaw + turn[0], pitch = clamp(cam.pitch + turn[1], 0.22, 1.5), d = cam.dist / zoom;
        return { eye: V.add(cam.at, [Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d]), target: cam.at, fov: FOV, near: 1, shift: cam.shift };
    }
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000), p = play();
        clock += dt;
        if (playing && p.secs) {
            time += dt;
            if (time > WAIT + p.secs + HOLD) { if (p.once || calm()) { playing = false; controls(); } else time = 0; }
        }
        const k = progress(), now = moment(k);
        if (now.key !== shown) {
            shown = now.key; dirty = 2;
            const mesh = tube.build(now.make());
            if (parts.threads) engine.refresh(parts.threads, mesh.v); else parts.threads = engine.upload(mesh);
            if (ui.live.textContent !== now.live) { ui.live.textContent = now.live; ui.live.hidden = !now.live; }
            if (!ui.dragging) ui.range.value = String(Math.round(k * 1000));
        }
        const camera = view(dt), list = [{ mesh: parts.table, t: 1 }, { mesh: parts.cloth, t: 1 }, { mesh: parts.threads, t: 1 }].filter(q => STEPS[step].kind !== 'intent' || q.mesh !== parts.threads).concat(parts.done.map(mesh => ({ mesh, t: 1 })));
        // La flèche se dessine pendant l'attente, puis s'efface à mesure que le fil la suit.
        const lead = p.secs ? clamp(time / (WAIT * 0.8), 0, 1) : 0, tail = clamp(ease(k) * 1.02, 0, 1);
        if (lead > 0 && k < 1) { dirty = 2; arrows[STEPS[step].id].forEach(a => { const gone = clamp((tail - a.from) / (a.to - a.from), 0, 1); if (gone < 1) list.push({ mesh: a.mesh, t: lead, fade: gone, noShadow: true }); }); }
        if (dirty <= 0) return;       // rien n'a bougé : on garde l'image, le téléphone se repose
        dirty--;
        // Quand le geste recommence, un bref fondu évite le saut.
        const cut = p.secs && !p.once ? Math.min(clamp(time / 0.25, 0, 1), clamp((WAIT + p.secs + HOLD - time) / 0.25, 0, 1)) : 1;
        const L = S.light;
        engine.frame({
            ms, camera, parts: list, puffs: [], shadows: true, light: { dir: L.sun, center: [0, 0, camera.target[2]], size: Math.max(13, p.path ? cam.dist * 0.36 : 0), reach: 40 },
            uniforms: { uSun: L.sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock },
            post: { cut: 3, uniforms: { uExposure: 0.62 * (playing ? 0.35 + 0.65 * cut : 1), uBloom: 0.02, uFlash: 0 } }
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

    // L'écran ne se verrouille pas pendant qu'on noue : le plugin de l'application s'il existe, sinon le navigateur.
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
            else if (fingers.size === 1) turn = [turn[0] - (e.clientX - old[0]) * 0.008, clamp(turn[1] + (e.clientY - old[1]) * 0.006, -0.9, 0.6)];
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
            if (e.code === 'ArrowRight' && step < STEPS.length - 1) go(step + 1);
            else if (e.code === 'ArrowLeft') go(step - 1);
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
        // La phrase à dire avant de commencer.
        ui.say = el('div', 'tk-say');
        const he = el('b', '', TsitsitCore.INTENT.he);
        he.lang = 'he'; he.dir = 'rtl';
        ui.say.append(he, el('em', '', tx(TsitsitCore.INTENT.tr)));
        words.append(ui.title, ui.say, ui.text);
        ui.note = el('p', 'tk-note', tx('Fils grossis et colorés pour l\'explication ; le chamach est en rouge. Faites glisser l\'image pour tourner autour du nœud.'));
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
        const row = el('div', 'tk-actions');
        ui.prev = button('mg-btn is-quiet', tx('Précédente'), () => go(step - 1));
        ui.next = button('mg-btn', '', () => (step === STEPS.length - 1 ? leave() : go(step + 1)));
        row.append(ui.prev, ui.next);
        ui.panel.append(ui.live, words, ui.note, ui.bar, row);
        ui.layer.replaceChildren(ui.top, ui.panel);
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', tx('Cet appareil ne peut pas afficher la 3D.')), button('mg-btn mg-quit', tx('Quitter'), () => leave())); return; }
        frames = frames || K.decode(DATA);
        whole = TsitsitWindCore.create(frames, custom);
        STEPS = TsitsitCore.guide(custom);
        STEPS.forEach(s => { s.play = plan(s); });
        parts = { table: engine.upload(S.table()), cloth: engine.upload(S.cloth()), threads: null, done: [], before: 0 };
        arrows = {};
        STEPS.forEach(s => {
            if (s.kind === 'wind') {      // par-dessus les sept brins, de gauche à droite
                const at = whole.parts[s.i].w0, over = [0.95, 0.75, 0.5, 0.25, 0.02].map(a => [Math.cos(a * Math.PI) * 2.3, 0.9 + Math.sin(a * Math.PI) * 1.9, at]);
                arrows[s.id] = [{ mesh: engine.upload(S.arrow(over)), from: 0, to: 0.06 }];
                return;
            }
            arrows[s.id] = (s.play.arrows || []).map(a => {
                if (typeof a[0] !== 'string') return { mesh: engine.upload(S.arrow(a)), from: 0, to: 0.7 };
                const i = K.NB + (a[0] === 'A' ? 1 : -1) * Math.round(a[1] / K.STEP), m0 = DATA.marks[s.mark - 1], m1 = DATA.marks[s.mark], path = [];
                for (let k = 0; k <= 9; k++) { const q = K.pose(frames, m0 + (m1 - m0) * (a[2] + (a[3] - a[2]) * k / 9))[i]; path.push([q[0], a[4] && q[1] < 1.3 ? 0.14 : q[1] + 0.12, q[2]]); }
                return { mesh: engine.upload(S.arrow(path)), from: a[2], to: a[3] };
            });
        });
        cam = null; shown = ''; clock = 0;
        look();
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas === mine) e.preventDefault(); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) { const at = step, back = leave.back; open(root, back, custom); step = at; } });
        panel();
        go(step);
        resume();
        const veil = ui.veil;
        setTimeout(() => veil.classList.add('is-off'), 150);
    }
    function open(node, onLeave, c) {
        close();
        root = node;
        custom = c || TsitsitCore.custom();
        step = 0;
        leave = () => { close(); onLeave(); };
        leave.back = onLeave;
        canvas = el('canvas', 'mg-canvas');
        canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', tx('Préparation des fils…')) };
        root.replaceChildren(canvas, ui.layer, ui.veil);
        if (!wired) { wired = true; wire(); }
        const mine = canvas;      // on a pu quitter pendant l'attente
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique.
    function close() {
        if (!root) return;
        pause();
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = parts = tube = whole = null;
        arrows = {};
        if (lose) lose.loseContext();
        root.replaceChildren();
        root = null;
    }
    // `debug` sert aux essais : aller à une étape et à un moment du geste, sans attendre.
    return { open, close, debug: { at: (n, k, look2) => { go(n); playing = false; time = WAIT + k * play().secs; cam = null; controls(); if (look2) { turn = look2.slice(0, 2); zoom = look2[2] || 1; } dirty = 3; running = false; draw(16); draw(16); }, quality: () => engine && engine.quality } };
})();

// Ouvert depuis l'onglet « Nouer » de l'outil Tsitsit (js/app/tsitsit.js) ; « Quitter » y ramène.
function openTsitsitKnot(custom) {
    showScreen('screen-tsitsitknot', 'forward');
    TsitsitKnot.open(document.getElementById('screen-tsitsitknot'), () => showScreen('screen-tool-tsitsit', 'back'), custom);
}
