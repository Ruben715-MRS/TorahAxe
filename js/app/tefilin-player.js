// =========================================================================
// === TÉFILINES EN 3D : LE LECTEUR DES GUIDES (le bras, la tête, le réglage du nœud) ===
// =========================================================================
// Même conduite que le guide des tsitsit (js/app/tsitsit-knot.js) : chaque geste se rejoue en boucle, l'écran reste allumé, le doigt tourne autour de l'image, deux doigts zooment.
// Le rendu est js/gl3d.js. Un guide décrit ce qu'il montre dans `spec` :
//  - steps() : les étapes { id, title, text, … } ; view(étape) : { secs, at, w, h, yaw, pitch, once } — la durée du geste, le milieu, la largeur et la hauteur à voir, d'où l'on regarde ;
//  - shaders, light, loading (le mot d'attente), note (sous la première étape), say(étape) : les mots à dire { he, tr } ou rien ; extra(étape, aller) : un bouton ou un choix de plus ;
//  - build(engine) : { moment(étape, k) → { live, list, meshes, on }, labels, arrows } : au moment k du geste, le mot en grand, les formes à dessiner, celles à refaire, les repères à montrer ;
//  - reach : la distance du soleil (cm), pour les ombres d'un grand sujet ;
//  - basis(cam), sun(cam, vue) : facultatifs, un autre repère pour la vue, une autre lumière.
const TefilinPlayer = function (spec) {
    'use strict';
    const V = Gl3d.V, { el, button } = MishkanGame.ui;
    const FOV = 0.5, WAIT = 1, HOLD = 1.8;      // le champ (radians), l'attente avant le geste et l'arrêt après (secondes)
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

    let root, canvas, engine, ui = {}, parts = {}, scene = null, list = [];
    let step = 0, time = 0, playing = true, shown = '', clock = 0, last = 0, running = false, dirty = 2;
    let cam = null, turn = [0, 0], zoom = 1, lock = null, awake = false, leave = () => {}, wired = false;
    const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const steps = () => spec.steps(), now = () => steps()[step], play = () => spec.view(now());
    const progress = () => { const p = play(); return p.secs ? clamp((time - WAIT) / p.secs, 0, 1) : 1; };

    function go(n) {
        const all = steps();
        step = clamp(n, 0, all.length - 1);
        time = 0; playing = true; turn = [0, 0]; zoom = 1; dirty = 2; shown = '';
        const s = now(), say = spec.say && spec.say(s), extra = spec.extra && spec.extra(s, go);
        ui.title.textContent = tx(s.title);
        ui.text.textContent = tx(s.text);
        ui.say.hidden = !say;
        if (say) { const he = el('b', '', say.he); he.lang = 'he'; he.dir = 'rtl'; ui.say.replaceChildren(he, el('em', '', tx(say.tr))); }
        ui.extra.replaceChildren(...(extra ? [extra] : []));
        ui.extra.hidden = !extra;
        ui.note.hidden = step !== 0 || !spec.note;
        ui.count.textContent = (step + 1) + ' / ' + all.length;
        ui.steps.replaceChildren(...all.map((q, k) => el('i', k < step ? 'is-right' : k === step ? 'is-now' : '')));
        ui.bar.hidden = !play().secs;
        ui.prev.disabled = step === 0;
        ui.next.textContent = step === all.length - 1 ? tx('Terminé') : tx('Étape suivante');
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
        const free = Math.max(0.3, (H - topPx - lowPx) / H), tan = Math.tan(FOV / 2);
        const goal = { at: p.at, dist: Math.max(p.h / 2 / (tan * free), p.w / 2 / (tan * W / H)), yaw: p.yaw, pitch: p.pitch, back: p.back ? 1 : 0, shift: (lowPx - topPx) / H };
        if (!cam) cam = Object.assign({}, goal);
        const k = calm() ? 1 : 1 - Math.exp(-dt * 3.2);
        if (V.len(V.sub(cam.at, goal.at)) > 1e-3) dirty = Math.max(dirty, 1);
        cam.at = V.mix(cam.at, goal.at, k);
        ['dist', 'yaw', 'pitch', 'back', 'shift'].forEach(n => { if (Math.abs(goal[n] - cam[n]) > 1e-4) dirty = Math.max(dirty, 1); cam[n] += (goal[n] - cam[n]) * k; });
        const yaw = cam.yaw + turn[0], pitch = clamp(cam.pitch + turn[1], -1.2, 1.5), d = cam.dist / zoom;
        const { up, front } = spec.basis ? spec.basis(cam) : { up: [0, 1, 0], front: [0, 0, 1] }, side = V.cross(up, front);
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
            const m = scene.moment(now(), k);
            Object.keys(m.meshes).forEach(n => put(n, m.meshes[n]));
            list = m.list;
            scene.labels.forEach(q => { q.on = m.on(q); });
            if (ui.live.textContent !== m.live) { ui.live.textContent = m.live; ui.live.hidden = !m.live; }
            if (!ui.dragging) ui.range.value = String(Math.round(k * 1000));
        }
        const camera = view(dt), all = list.map(n => ({ mesh: parts[n], t: 1 }));
        // La flèche se dessine pendant l'attente, puis s'efface à mesure que la lanière la suit.
        const lead = p.secs ? clamp(time / (WAIT * 0.8), 0, 1) : 0, tail = clamp(k * 1.02, 0, 1);
        if (lead > 0 && k < 1) { dirty = 2; (scene.arrows[now().id] || []).forEach(a => { const gone = clamp(tail / a.to, 0, 1); if (gone < 0.84) all.push({ mesh: a.mesh, t: lead, fade: gone, noShadow: true }); }); }
        if (dirty <= 0) return;       // rien n'a bougé : on garde l'image, le téléphone se repose
        dirty--;
        // Quand le geste recommence, un bref fondu évite le saut.
        const cut = p.secs && !p.once ? Math.min(clamp(time / 0.25, 0, 1), clamp((WAIT + p.secs + HOLD - time) / 0.25, 0, 1)) : 1, L = spec.light, sun = spec.sun ? spec.sun(cam, camera) : L.sun;
        const vp = engine.frame({
            ms, camera, parts: all, puffs: [], shadows: true, light: { dir: sun, center: camera.target, size: Math.max(16, p.h * 0.62), reach: spec.reach || 60 },
            uniforms: { uSun: sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock },
            post: { cut: 3, uniforms: { uExposure: 0.62 * (playing ? 0.35 + 0.65 * cut : 1), uBloom: 0.02, uFlash: 0 } }
        });
        const W = canvas.clientWidth, H = canvas.clientHeight;
        scene.labels.forEach(q => {
            const at = q.on && Gl3d.project(vp, q.at), seen = !!at && (!q.n || V.dot(q.n, V.sub(camera.eye, q.at)) > 0);
            q.node.hidden = !seen;
            if (seen && !q.half) q.half = q.node.offsetWidth / 2 + 8;
            if (seen) q.node.style.transform = 'translate(' + clamp(at[0] * W, q.half, W - q.half).toFixed(1) + 'px,' + (at[1] * H).toFixed(1) + 'px) translate(-50%,-50%)';
        });
    }
    function loop(ms0) {
        if (!running) return;
        if (!root || !root.getClientRects().length) { pause(); return; }
        requestAnimationFrame(loop);
        const ms = last ? ms0 - last : 16;
        last = ms0;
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
            if (/^ArrowRight$/.test(e.code) && step < steps().length - 1) go(step + 1);
            else if (/^ArrowLeft$/.test(e.code)) go(step - 1);
        });
    }

    // --- Le montage ------------------------------------------------------------------------------------------------------------------------------------------------
    function panel() {
        ui.top = el('div', 'mg-top');
        ui.steps = el('div', 'mg-steps');
        ui.steps.setAttribute('aria-hidden', 'true');
        ui.count = el('b');
        ui.top.append(button('mg-icon mg-quit', tx('Quitter'), () => leave()), ui.steps, ui.count);
        ui.panel = el('div', 'tk-panel');
        const words = el('div');
        words.setAttribute('role', 'status');
        ui.title = el('h2'); ui.text = el('p');
        ui.say = el('div', 'tk-say ta-say');
        words.append(ui.title, ui.say, ui.text);
        ui.note = el('p', 'tk-note', tx(spec.note || ''));
        ui.extra = el('div', 'ta-extra');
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
        ui.next = button('mg-btn', '', () => (step === steps().length - 1 ? leave() : go(step + 1)));
        row.append(ui.prev, ui.next);
        ui.panel.append(ui.live, words, ui.extra, ui.note, ui.bar, row);
        ui.layer.replaceChildren(ui.top, ui.panel);
    }
    function build() {
        try { engine = Gl3d.create(canvas, spec.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', tx('Cet appareil ne peut pas afficher la 3D.')), button('mg-btn mg-quit', tx('Quitter'), () => leave())); return; }
        parts = {};
        scene = spec.build(engine, parts);
        cam = null; shown = ''; clock = 0;
        look();
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas === mine) e.preventDefault(); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) { const at = step; open(root, leave.back, at); } });
        panel();
        ui.marks.replaceChildren(...scene.labels.map(q => { q.node = el('span', q.badge ? 'ta-turn' : 'ta-side', q.text); q.node.hidden = true; return q.node; }));
        go(step);
        resume();
        const veil = ui.veil;
        setTimeout(() => veil.classList.add('is-off'), 150);
    }
    function open(node, onLeave, from) {
        close();
        root = node;
        step = from || 0;
        leave = () => { close(); onLeave(); };
        leave.back = onLeave;
        canvas = el('canvas', 'mg-canvas');
        canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), marks: el('div', 'ta-marks'), veil: el('div', 'mg-veil', tx(spec.loading)) };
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
        engine = canvas = scene = null;
        parts = {};
        if (lose) lose.loseContext();
        root.replaceChildren();
        root = null;
    }
    // `debug` sert aux essais : aller à une étape et à un moment du geste, sans attendre.
    return { open, close, debug: { at: (n, k, look2) => { go(n); playing = false; time = WAIT + k * play().secs; cam = null; controls(); if (look2) { turn = look2.slice(0, 2); zoom = look2[2] || 1; } dirty = 3; running = false; draw(16); draw(16); }, quality: () => engine && engine.quality } };
};
