// =========================================================================
// === « LA ROUE DE L'ANNÉE » : LA PROMENADE EN 3D (prototype, hors du menu : index.html#roue) ===
// =========================================================================
// La géographie, la marche et la recherche du 'hamets sont dans js/yearWheelCore.js, les formes dans js/yearWheelScene.js, le rendu dans js/gl3d.js. Ici : le personnage, la caméra
// qui le suit, les panneaux et les portes vers le reste de l'application. Les textes : ui/fr.json et ui/en.js (yearwheel).
// Pour que le téléphone suive : on ne dessine que ce qui est dans l'image (Gl3d.frustum), et les objets de Nissan ne sont fabriqués que lorsqu'on s'en approche.
const YearWheel = (function () {
    'use strict';
    const C = YearWheelCore, S = YearWheelScene, V = Gl3d.V, { el, button, hebrew, sound, buzz } = MishkanGame.ui;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, near = (rate, dt) => 1 - Math.exp(-rate * dt), smooth = C.smooth;
    const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
    const T = (key, vars) => t('yearwheel.' + key, vars), PREFS_KEY = 'torahaxe_yearwheel_v1', SELF = 'screen-yearwheel';
    // Les écrans en 3D : on rend d'abord la mémoire de la carte graphique.
    const IN_3D = ['openSeaGame', 'openSinaiGame', 'openKippurGame'];

    let root, canvas, engine, ui = {}, world, fixed = [], detail = {}, baked = {}, forms = {}, jobs = [];
    let mode = 'title', me, search = C.search(), clock = 0, last = 0, running = false, frames = 0, snap = '', vp = null;
    let cam, stick = [0, 0], jump = false, dragged = -9, dark = 1, passing = null, hintUntil = -1, burnAt = -99, noteKey = '', here = null, today = 0, back = null, onLeft = null, wired = false, hero = 'boy', gait = 0, stride = 0, spy = null;
    const keys = {};

    // --- Le jour -------------------------------------------------------------------------------------------------------------------------------------------------
    function hebrewToday() {
        try { return pathToday().hebrew; } catch (e) { const d = new Date(); return HebrewCalendarCore.gregorianToHebrew(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
    }
    const monthId = p => (p === 'adar2' ? 'AdarII' : C.MONTHS[p].id), monthHe = p => (p === 'adar2' ? 'אדר ב׳' : C.MONTHS[p].he);

    // --- Les panneaux ----------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.note = ui.where = ui.count = null; noteKey = ''; }
    function showTitle() {
        mode = 'title'; passing = null; stick = [0, 0];
        const p = QuizUI.loadPrefs(PREFS_KEY); hero = p && p.hero === 'girl' ? 'girl' : 'boy';
        const top = el('div', 'mg-top'), box = el('div', 'mg-title'), row = el('div', 'mg-row'), who = el('div', 'sg-toggle');
        top.append(button('mg-icon mg-quit', T('quit'), () => leave()));
        who.setAttribute('role', 'group'); who.setAttribute('aria-label', T('hero'));
        ['boy', 'girl'].forEach(id => { const b = button(hero === id ? 'is-on' : '', T(id), () => { hero = id; QuizUI.savePrefs(PREFS_KEY, { hero: id }); [...who.children].forEach(n => { n.classList.toggle('is-on', n === b); n.setAttribute('aria-pressed', n === b); }); }); b.setAttribute('aria-pressed', hero === id); who.append(b); });
        row.append(button('mg-btn', T('enter', { month: T('name_' + monthId(today)) }), () => arrive(today)));
        if (today !== 0) row.append(button('mg-btn is-quiet', T('to_nisan'), () => arrive(0)));
        box.append(hebrew('גַּלְגַּל הַשָּׁנָה', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle')), who, row);
        layer(top, box);
    }
    function play() {
        mode = 'play';
        const top = el('div', 'mg-top'), pad = el('div', 'mg-stick'), knob = el('i'), note = el('div', 'mg-visit-note'), low = el('div', 'mg-bottom yw-bottom');
        ui.where = el('div', 'yw-where'); ui.count = button('mg-icon yw-count', '', hint); ui.count.hidden = true;
        // Dehors, puis « Quitter » : une seule touche ramène au titre.
        top.append(button('mg-icon mg-quit', T('quit'), showTitle), ui.where, ui.count, button('mg-icon', T('map'), showMap));
        note.setAttribute('role', 'status'); note.hidden = true; low.append(note); note.addEventListener('click', e => { if (e.target.closest('button')) return; notedAt = clock; note.classList.remove('is-small'); });
        pad.append(knob); pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
        pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        const hop = button('mg-icon yw-jump', T('jump'), () => {}); hop.addEventListener('pointerdown', () => { jump = true; }); hop.addEventListener('keydown', e => { if (e.code === 'Enter') jump = true; });
        layerPlay(top, low, pad, hop); ui.note = note; pad.style.pointerEvents = 'auto'; here = null; noteKey = '';
    }
    function layerPlay(...nodes) { ui.layer.replaceChildren(...nodes); }
    function say(key, fill) { if (!ui.note || key === noteKey) return; noteKey = key; notedAt = clock; ui.note.classList.remove('is-act', 'is-card', 'is-small'); ui.note.replaceChildren(); ui.note.hidden = !key; if (key) fill(ui.note); }
    // Sur un téléphone, un panneau déjà lu se réduit à son titre et à sa porte, pour laisser voir le personnage ; un toucher le rouvre.
    const little = () => Math.min(canvas.clientWidth, canvas.clientHeight) < 520;
    function shrink() { if (ui.note && !ui.note.hidden && ui.note.classList.contains('is-card') && little() && clock - notedAt > 6) ui.note.classList.add('is-small'); }
    function card(name, he, text, small, acts) {
        return box => {
            const b = el('b', '', name); if (he) b.append(hebrew(he)); box.append(b, el('span', 'yw-text', text)); box.classList.add('is-card');
            if (small) { const s = el('small', 'yw-small', small); box.append(s); }
            (acts || []).forEach(a => { if (a) { box.classList.add('is-act'); box.append(a); } });
        };
    }
    function showMap() {
        const box = el('div', 'yw-map'), grid = el('div', 'yw-grid'), at = C.placeOf(me), spots = C.MONTHS.map((m, i) => i).concat(world.leap ? ['adar2'] : []);
        spots.forEach(i => { const b = button('kg-chapter' + (i === at ? ' is-next' : ''), '', () => go(i)); b.append(hebrew(monthHe(i)), el('span', '', T('name_' + monthId(i))), el('small', '', T('feast_' + monthId(i)))); grid.append(b); });
        const tower = button('kg-chapter yw-tower', '', () => go('tower')); tower.append(el('span', '', T('tower')), el('small', '', T('tower_small'))); grid.append(tower);
        const head = el('div', 'mg-top'); head.append(el('h2', 'yw-map-title', T('map_title')), button('mg-icon mg-quit', T('close'), play));
        box.append(head, grid); stick = [0, 0]; mode = 'map'; layer(box);
    }
    const go = place => { sound('playCardSlideSound'); through(() => arrive(place)); };
    function arrive(place) { me = C.entry(place); cam.yaw = me.yaw; cam.pitch = -0.2; cam.ready = false; dark = 1; play(); }
    function through(fn) { if (!passing) passing = fn; }

    // --- Les portes vers le reste de l'application -------------------------------------------------------------------------------------------------------------------
    function visit(name) {
        const fn = window[name]; if (typeof fn !== 'function') return;
        back = { me, search, yaw: cam.yaw };
        if (IN_3D.indexOf(name) >= 0) close();
        else pause();
        fn(SELF);
    }
    // Le monde de Pessah dans le Chemin : la carte s'ouvre à sa hauteur.
    function toPath() { visit('openPath'); setTimeout(() => { const w = document.querySelector('#screen-path [data-world="pessah"]'); if (w) w.scrollIntoView({ block: 'start' }); }, 350); }
    const door = (name, label) => (typeof window[name] === 'function' ? button('mg-btn', label, () => visit(name)) : null);

    // --- Ce que l'on a devant soi ---------------------------------------------------------------------------------------------------------------------------------------
    function hint() { hintUntil = clock + 9; noteKey = ''; const n = C.nearest(search, me); if (n) say('hint', box => box.append(document.createTextNode(T('hint')))); }
    function burn() { search.burnt = true; burnAt = clock; sound('playVictorySound'); buzz(20); noteKey = ''; count(); }
    function count() { if (!ui.count) return; ui.count.hidden = !(here === 0 && !search.burnt); ui.count.textContent = T('count', { n: search.found.length, total: C.HAMETS.length }); ui.count.disabled = C.complete(search); }
    function omerText(n) { const p = C.omerParts(n), w = p.weeks ? T(p.weeks > 1 ? 'weeks' : 'week', { n: p.weeks }) : '', d = p.days ? T(p.days > 1 ? 'days' : 'day', { n: p.days }) : ''; return w && d ? T('and', { a: w, b: d }) : w || d; }
    let foundAt = -99, saidAt = 0, notedAt = 0;
    function notice() {
        const p = C.placeOf(me);
        if (p !== here) {
            here = p; saidAt = clock;
            if (ui.where) { ui.where.replaceChildren(); if (p === 'tower' || p === 'plaza') ui.where.append(el('span', '', T(p === 'tower' ? 'tower' : 'plaza'))); else ui.where.append(hebrew(monthHe(p)), el('span', '', T('name_' + monthId(p)))); }
            count();
        }
        if (here === 0 && mode === 'play') {
            const h = C.pick(search, me);
            if (h) { foundAt = clock; hintUntil = -1; sound('playCorrectSound', 1 + search.found.length * 0.04); buzz(12); count(); noteKey = ''; say('found' + h.id, box => box.append(document.createTextNode(C.complete(search) ? T('all_found') : T('found', { n: C.HAMETS.length - search.found.length })))); }
        }
        if (clock - foundAt < (C.complete(search) ? 6 : 3) || clock < hintUntil - 5) return;
        const day = C.omerAt(me);
        if (day === 50) return say('chavouot', card(T('shavuot'), 'שבועות', T('text_shavuot')));
        if (day) return say('omer' + day, card(T('omer', { n: day }), 'ספירת העומר', omerText(day)));
        if (p === 'tower' || p === 'plaza') return Math.hypot(me.x, me.z) < 128 ? say('tower', card(T('tower'), '', T('text_tower'))) : say('', null);
        const at = C.lookAt(me);
        if (at === 'fire') { const ready = C.complete(search) && !search.burnt; return say('fire' + ready + search.burnt, card(T('at_fire'), '', T(search.burnt ? 'text_burnt' : ready ? 'text_ready' : 'text_fire'), '', [ready && button('mg-btn', T('burn'), burn), search.burnt && button('mg-btn', T('to_path'), toPath)])); }
        if (at) return say(at, card(T('at_' + at), at === 'sea' || at === 'door' ? 'ים סוף' : at === 'basket' ? 'מצה' : '', T('text_' + at), '', [at === 'door' && door('openSeaGame', T('enter_sea')), at === 'basket' && button('mg-btn', T('to_path'), toPath), at === 'plate' && door('openPessah', T('to_pessah')), at === 'house' && !C.complete(search) && button('mg-btn', T('give_hint'), hint)]));
        // La phrase du mois : à l'arrivée ; dans une esquisse, elle reste là avec sa porte.
        const m = p === 'adar2' ? { open: 'openPourim' } : C.MONTHS[p];
        if (p === 0 && clock - saidAt > 9) return say('', null);
        say('month' + p, card(T('name_' + monthId(p)), monthHe(p), T('month_' + monthId(p)), m.done ? '' : T('sketch'), [m.open && door(m.open, T('open_' + monthId(p)))]));
    }

    // --- Le personnage et la caméra ---------------------------------------------------------------------------------------------------------------------------------------
    function walk(dt) {
        const k = (a, b) => (keys[a] || keys[b] ? 1 : 0), x = stick[0] + k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), y = stick[1] + k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW'), l = Math.max(1, Math.hypot(x, y));
        const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), f = -y / l, r = x / l;
        const dir = mode === 'play' && !passing ? [s * f + c * r, -c * f + s * r] : [0, 0];
        world.step(me, dir, dt, jump); jump = false;
        // En courant, les pas s'allongent plus qu'ils ne se pressent.
        const pace = me.moved / dt / C.RUN; stride += me.moved * mix(1.75, 1.12, smooth(0.4, 1, pace));
        gait += ((me.landed ? Math.min(0.68, pace * 1.05) : 0.35) - gait) * near(10, dt);
        if (Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))) < 0.4) CROSSING.forEach((q, k) => { const p = crossing(q); world.nudge(me, p[0], p[1], 1.5); });
        // La caméra revient doucement derrière le personnage, sauf si l'on vient de la tourner.
        if (me.moved && clock - dragged > 1.1) cam.yaw += Math.sin(turnTo(cam.yaw, me.yaw)) * near(1.25, dt);
    }
    // La hauteur sous la caméra : le bord de la roue ne la gêne pas.
    const under = (x, z, y) => { const r = Math.hypot(x, z); if (world.solidAt(x, y, z)) return 99; if (r <= C.R.edge) return world.heightAt(x, z); const h = world.heightAt(x, z); return h < 50 ? h : r < C.R.out ? 7 : -40; };
    function camera(dt) {
        const tall = canvas.clientHeight > canvas.clientWidth;
        if (spy) return spy(me);
        if (mode === 'title') {
            const a = clock * 0.045 - 0.35, k = tall ? 1.55 : 1;
            return { eye: [Math.sin(a) * 640 * k, 300 * k + 16 * Math.sin(clock * 0.13), Math.cos(a) * 640 * k], target: [0, tall ? 70 : 34, 0], fov: 0.82, near: 2, shift: tall ? -0.18 : 0 };
        }
        const base = [me.x, me.y + 3.7, me.z], cp = Math.cos(cam.pitch), dir = [-Math.sin(cam.yaw) * cp, -Math.sin(cam.pitch), Math.cos(cam.yaw) * cp], want = tall ? 17 : 14;
        // Rien entre la caméra et le personnage : on avance le long du rayon tant que la voie est libre.
        let free = want;
        for (let k = 1; k <= 14; k++) { const d = want * k / 14, x = base[0] + dir[0] * d, z = base[2] + dir[2] * d; if (under(x, z, base[1] + dir[1] * d) > base[1] + dir[1] * d - 0.8) { free = Math.max(2.6, d - want / 14); break; } }
        if (!cam.ready) { cam.dist = free; cam.y = base[1]; cam.ready = true; }
        cam.dist += (free - cam.dist) * near(free < cam.dist ? 14 : 2.4, dt); cam.y += (base[1] - cam.y) * near(9, dt); base[1] = cam.y;
        return { eye: V.add(base, V.mul(dir, cam.dist)), target: V.add(base, [0, 0.5, 0]), fov: tall ? 1.12 : 0.94, near: 0.4, shift: tall ? 0.16 : little() ? 0.2 : 0 };
    }

    // --- Une image ------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Nissan : ses objets se fabriquent un par un, à l'approche, et sont rendus quand on est loin.
    function stream() {
        const a = Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))), r = Math.hypot(me.x, me.z), close2 = mode === 'title' || r < C.TOWER.r1 + 2 || a < (r < C.R.plaza ? 1.5 : 1), far = mode !== 'title' && r > C.TOWER.r1 + 2 && a > 1.6;
        Object.keys(S.NISAN).forEach(id => {
            if (/^water/.test(id)) return;   // la mer se voit de partout : elle reste
            if (close2 && !detail[id]) { detail[id] = { wait: true }; jobs.push(() => { detail[id] = make(S.NISAN[id](), C.axisOf(0), id); }); }
            else if (far && detail[id] && detail[id].mesh) { engine.release(detail[id].mesh); delete detail[id]; }
        });
        if (jobs.length && frames % 2 === 0) jobs.shift()();
    }
    // Envoie une forme : `turn`, le cap de son mois. On garde la boule qui la contient, pour savoir si elle est dans l'image.
    function make(m, turn, solid) {
        if (solid && !baked[solid]) { baked[solid] = true; world.bake(m, turn || 0); }
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.v.length; k += 14) for (let q = 0; q < 3; q++) { const v = m.v[k + q]; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
        const c = V.mix(lo, hi, 0.5), s = Math.sin(turn || 0), k = Math.cos(turn || 0);
        return { mesh: engine.upload(m), place: [0, 0, 0, turn || 0], center: [c[0] * k - c[2] * s, c[1], c[0] * s + c[2] * k], r: V.len(V.sub(hi, lo)) / 2, faces: m.i.length / 3 };
    }
    const drawn = { parts: 0, faces: 0 };
    function draw(ms) {
        const dt = clamp(ms / 1000, 0.001, 0.05); clock += dt; frames++;
        walk(dt); stream(); if (mode === 'play') { notice(); shrink(); }
        dark = clamp(dark + (passing ? 4 : -2.2) * dt, 0, 1);
        if (passing && dark >= 1) { const fn = passing; passing = null; fn(); }
        const c = camera(dt), L = S.light(), fwd = V.norm(V.sub(c.target, c.eye)), flat = Math.hypot(fwd[0], fwd[2]) || 1, over = mode === 'title', size = over ? 480 : 74;
        const focus = over ? [0, 20, 0] : [me.x + fwd[0] / flat * 42, me.y, me.z + fwd[2] / flat * 42], grid = size / 16, center = focus.map(v => Math.round(v / grid) * grid), key = center.join();
        const shadows = over ? frames < 4 || frames % 6 === 0 : key !== snap || frames % 2 === 0; snap = key;
        const seen = Gl3d.frustum(c, canvas.clientWidth / Math.max(1, canvas.clientHeight)), parts = []; drawn.parts = drawn.faces = 0;
        const add = (f, at, r, place, pace, tris) => { const shade = shadows && Math.hypot(at[0] - center[0], at[2] - center[2]) < r + size, inside = seen(at, r); if (!inside && !shade) return; parts.push({ mesh: f, place, gait: pace, noShadow: !shade, hidden: !inside }); drawn.parts++; drawn.faces += tris || 0; };
        fixed.concat(Object.values(detail)).forEach(p => { if (p.mesh) add(p.mesh, p.center, p.r, p.place, undefined, p.faces); });
        const living = (id, x, y, z, yaw, step, g, s) => { if (forms[id] && s > 0.05) add(forms[id].mesh, [x, y + 1.8, z], 3, [x, y, z, yaw], [step, g, s, 0], forms[id].faces); };
        const close2 = Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))) < 1 || over;
        if (detail.houses && detail.houses.mesh) {
            C.NISAN.palms.forEach((p, k) => { const w = C.toWorld(0, p[0], p[1]), y = C.ground(w[0], w[1]), f = forms['palm' + (1 + k % 2)]; add(f.mesh, [w[0], y + 7, w[1]], 10, [w[0], y, w[1], k * 1.3], [0, 0, 0.92 + (k % 3) * 0.1, 0], f.faces); });
            // Israël traverse la mer : ils entrent par la plage, et disparaissent dans la lumière de l'autre rive.
            if (close2) CROSSING.forEach((q, k) => { const w = crossing(q), u = w[2], s = (q[3] || 1) * smooth(311.9, 312.9, u) * smooth(410, 408.5, u); living(q[0], w[0], C.ground(w[0], w[1]), w[1], C.axisOf(0), u * 1.65 + k, 0.46, s); });
            C.HAMETS.forEach(h => { if (search.found.indexOf(h.id) >= 0 || over) return; const w = C.toWorld(0, h.u, h.v); add(forms.hamets.mesh, [w[0], C.ground(w[0], w[1]) + 0.5, w[1]], 2, [w[0], C.ground(w[0], w[1]) + 0.05, w[1], h.id * 2], [0, 0, 1.15, 0], forms.hamets.faces); });
        }
        if (!over) living(hero, me.x, me.y, me.z, me.yaw, stride, gait, 0.86);
        // Une lueur sur les morceaux tout proches ; avec un indice, une colonne de lumière sur le plus proche.
        const marks = [], hinted = clock < hintUntil && C.nearest(search, me);
        if (mode === 'play' && here === 0) C.HAMETS.forEach(h => { if (search.found.indexOf(h.id) >= 0) return; const w = C.toWorld(0, h.u, h.v), d = Math.hypot(w[0] - me.x, w[1] - me.z), y = C.ground(w[0], w[1]); if (hinted && hinted.hamets.id === h.id) for (let k = 0; k < 7; k++) marks.push([w[0], y + 1 + k * 5, w[1], 2.6]); else if (d < 24) marks.push([w[0], y + 0.6, w[1], 0.75]); });
        const F = C.NISAN.fire, fp = C.toWorld(0, F.u, F.v), heat = clamp(1 - (clock - burnAt) / 14, 0, 1), flick = 1 + 0.08 * Math.sin(clock * 11) + 0.05 * Math.sin(clock * 17.3);
        vp = engine.frame({
            ms, camera: c, parts, puffs: S.puffs(clock, { near: !!(detail.food && detail.food.mesh), burn: heat, marks }), shadows, light: { dir: L.sun, center, size, reach: over ? 900 : 260 },
            uniforms: { uSun: L.sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock, uNight: 0, uFog: 0.00046, uFireP: [fp[0], 6, fp[1]], uFireC: V.mul([5, 2.2, 0.7], flick * (0.5 + heat)), uPillarC: [0, 0, 0], uLampP: [0, 0, 0], uAtlas: 2 },
            post: { cut: 1.2, uniforms: { uExposure: L.exp * (over ? 1.25 : 1) * (1 - dark), uBloom: 0.12, uFlash: 0 } }
        });
    }
    const crossing = q => { const u = 312 + (clock * 5.2 + q[2]) % 98; return C.toWorld(0, u, q[1]).concat(u); };
    const CROSSING = [['manA', -2.6, 0], ['womanA', 2.4, 4], ['kid', 0.2, 9, 0.7], ['manB', 3.6, 17], ['womanB', -3.4, 24], ['manC', 1, 33], ['kid', -1.6, 38, 0.68], ['womanA', 3, 47], ['manA', -3, 55], ['manB', 0.6, 64], ['womanB', 3.4, 72], ['kid', 2, 80, 0.72], ['manC', -2.4, 89]];
    function loop(now) {
        if (!running) return;
        if (!root.getClientRects().length) { pause(); return; }   // un autre écran a pris la place
        requestAnimationFrame(loop);
        const ms = last ? now - last : 16; last = now;
        if (!engine.lost()) draw(ms);
    }
    function resume() { if (running || !engine || !ui.ready || !root.getClientRects().length) return; running = true; last = 0; requestAnimationFrame(loop); }
    function pause() { running = false; }

    // --- Le montage ----------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => { if (e.pointerId !== id || mode !== 'play') return; const h = Math.min(canvas.clientHeight, canvas.clientWidth), dx = (e.clientX - x) / h, dy = (e.clientY - y) / h; x = e.clientX; y = e.clientY; cam.yaw += dx * 3; cam.pitch = clamp(cam.pitch - dy * 2, -1.15, 0.3); dragged = clock; });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    function wire(node) {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        // De retour d'un autre écran : l'image repart ; après un jeu en 3D, la roue se remonte là où l'on était.
        new MutationObserver(() => { if (node.classList.contains('hidden')) return; if (root) resume(); else if (back) open(node, onLeft); }).observe(node, { attributes: true, attributeFilter: ['class'] });
        const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '');
        window.addEventListener('keydown', e => { if (!running || typing(e)) return; keys[e.code] = true; if (mode !== 'play') return; if (/^Arrow/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && !/^BUTTON$/.test(e.target.tagName || '')) { e.preventDefault(); if (!e.repeat) jump = true; } });
        window.addEventListener('keyup', e => { keys[e.code] = false; });
        window.addEventListener('blur', () => Object.keys(keys).forEach(k => { keys[k] = false; }));
    }
    let leave = () => {};
    function open(node, onLeave) {
        close();
        root = node; onLeft = onLeave; leave = () => { back = null; search = C.search(); burnAt = -99; close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')) };
        root.replaceChildren(canvas, ui.layer, ui.veil);
        if (!wired) { wired = true; wire(node); }
        const mine = canvas; requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    function close() {
        if (!root) return;
        pause(); mode = 'title'; jobs = []; Object.keys(keys).forEach(k => { keys[k] = false; });
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null; fixed = []; detail = {}; forms = {};
        if (lose) lose.loseContext();
        root.replaceChildren(); root = null;
    }
    // Les noms des mois, dessinés avec la police hébraïque de l'application, pour les plaques gravées.
    function atlas() {
        const A = S.ATLAS, sheet = document.createElement('canvas'), g = sheet.getContext('2d'); sheet.width = A.cols * A.w; sheet.height = A.rows * A.h;
        g.fillStyle = '#000'; g.fillRect(0, 0, sheet.width, sheet.height); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        S.NAMES.forEach((name, k) => {
            const x = (k % A.cols) * A.w, y = Math.floor(k / A.cols) * A.h; g.lineWidth = 3; g.strokeRect(x + 12, y + 12, A.w - 24, A.h - 24);
            let px = 128; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; const w = g.measureText(name).width; if (w > A.w - 70) { px = px * (A.w - 70) / w; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; }
            g.fillText(name, x + A.w / 2, y + A.h / 2 + px * 0.04);
        });
        return sheet;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        const mine = canvas, node = root;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); if (mode === 'play') back = { me, search, yaw: cam.yaw }; });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(node, onLeft); });
        const date = hebrewToday(), leap = HebrewCalendarCore.leap ? HebrewCalendarCore.leap(date.year) : !!date.leap; today = C.placeOfDate(date); world = C.world(leap);
        baked = {}; const keep = (f, turn, solid) => () => fixed.push(make(f(), turn, solid)), work = [keep(S.clouds), keep(S.plaza), keep(() => S.balcony(leap), 0, 'balcony')];
        for (let i = 0; i < 12; i++) { const a = C.axisOf(i); work.push(keep(() => S.month(i), a, 'month' + i), keep(() => S.rimPart(i), a), keep(() => S.gate(i), i * C.SECTOR, 'gate' + i)); }
        // Les murs et les garde-corps de la tour sont dans YearWheelCore ; ses objets se lisent sur les formes.
        Object.keys(S.TOWER).forEach(id => work.push(keep(S.TOWER[id], 0, id === 'signs' || id === 'omer' ? id : '')));
        ['water1', 'water2'].forEach(id => work.push(() => { detail[id] = make(S.NISAN[id](), C.axisOf(0)); }));
        Object.keys(S.PEOPLE).forEach(id => work.push(() => { forms[id] = make(S.PEOPLE[id]()); }));
        [1, 2].forEach(n => work.push(() => { const m = S.palm(n)(); forms['palm' + n] = make(m); C.NISAN.palms.forEach((p, k) => { if (1 + k % 2 !== n) return; const w = C.toWorld(0, p[0], p[1]); world.bake(m, 0, [w[0], C.ground(w[0], w[1]), w[1]]); }); }));
        work.push( () => { forms.hamets = make(S.hamets()); });
        const next = () => {
            if (canvas !== mine) return;
            const start = performance.now(); while (work.length && performance.now() - start < 24) work.shift()();
            if (work.length) { setTimeout(next, 0); return; }
            clock = 0; frames = 0; foundAt = hintUntil = -99; saidAt = 0; dark = 1; passing = null; if (burnAt > 0) burnAt = -99;
            cam = { yaw: 0, pitch: -0.2, dist: 14, y: 0, ready: false }; me = C.entry(today); ui.ready = true; touch();
            if (back) { me = back.me; search = back.search; cam.yaw = back.yaw; back = null; play(); } else showTitle();
            resume(); const veil = ui.veil; setTimeout(() => veil.classList.add('is-off'), 150);
        };
        const font = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 100px "Frank Ruhl Libre"', 'ניסן'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
        font.catch(() => {}).then(() => { if (canvas !== mine) return; engine.texture(atlas()); next(); });
    }

    // `debug` sert aux essais : avancer d'une image à la fois, aller quelque part, regarder l'état.
    return { open, close, debug: { spy: f => { spy = f; }, draw, arrive, pause, resume, keys, showTitle, put: (u, v, yaw, i) => { const p = C.toWorld(i || 0, u, v); me = C.walker(p[0], p[1], C.axisOf(i || 0) + (yaw || 0)); me.y = world.floorAt(p[0], p[1], 14); cam.yaw = me.yaw; cam.ready = false; }, at: (x, z, yaw) => { me = C.walker(x, z, yaw); me.y = world.floorAt(x, z, 60); cam.yaw = yaw; cam.ready = false; }, look: p => { cam.pitch = p; dragged = clock + 99; }, all: () => { search.found = C.HAMETS.map(h => h.id); count(); }, info: () => ({ mode, me, cam, clock, here, search, drawn, detail: Object.keys(detail).filter(k => detail[k].mesh), quality: engine && engine.quality, running }) } };
})();

// Le prototype n'est pas dans l'onglet « Jouer » : on y entre par l'adresse index.html#roue (js/app/home.js).
function openYearWheel(fromScreen) {
    showScreen('screen-yearwheel', 'forward');
    YearWheel.open(document.getElementById('screen-yearwheel'), () => gamesBackTo(fromScreen || 'screen-main'));
}
