// =========================================================================
// === « L'ÉGYPTE » : L'ESCLAVAGE ET LES DIX PLAIES, EN 3D (prototype, hors du menu : on y entre par la porte de Pessah de « La roue de l'année », ou par index.html#egypte) ===
// =========================================================================
// Le pays, le récit et la marche sont dans js/egyptGameCore.js, les formes dans js/egyptGameScene.js, le rendu dans js/gl3d.js. Ici : le personnage, la caméra, les panneaux, et ce que chaque plaie fait bouger.
// Les textes : ui/fr.json et ui/en.js (egyptgame).
const EgyptGame = (function () {
    'use strict';
    const C = YearWheelCore, E = EgyptGameCore, S = EgyptGameScene, Y = YearWheelScene, V = Gl3d.V, { el, button, hebrew, sound, buzz } = MishkanGame.ui, smooth = C.smooth;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, near = (rate, dt) => 1 - Math.exp(-rate * dt), turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
    const T = (key, vars) => t('egyptgame.' + key, vars), PREFS_KEY = 'torahaxe_egypt_v1', SELF = 'screen-egyptgame', calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches, hash = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

    let root, canvas, engine, ui = {}, world, baked = false, fixed = [], forms = {}, mode = 'play', me, game = E.fresh(), hero = 'boy', cam, sky, clock = 0, last = 0, running = false, frames = 0, snap = '', vp = null;
    let stick = [0, 0], jump = false, dragged = -9, dark = 1, passing = null, noteKey = '', notedAt = 0, told = null, here = null, back = null, onLeft = null, wired = false, gait = 0, stride = 0, spy = null, act = null, since = 0, begun = -99, nextSound = 0, bolt = -9, lice = 0, hail = 0;
    const keys = {}, drawn = { parts: 0, faces: 0 };

    // --- Ce qui est gardé sur l'appareil ------------------------------------------------------------------------------------------------------------------------------
    function save() { QuizUI.savePrefs(PREFS_KEY, { step: game.step, done: game.done, over: game.over }); }
    function restore() { game = E.load(QuizUI.loadPrefs(PREFS_KEY)); hero = (QuizUI.loadPrefs('torahaxe_yearwheel_v1') || {}).hero === 'girl' ? 'girl' : 'boy'; }

    // --- Les panneaux -----------------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.note = ui.where = ui.way = null; noteKey = ''; here = null; }
    function play() {
        mode = 'play'; const top = el('div', 'mg-top'), pad = el('div', 'mg-stick'), knob = el('i'), note = el('div', 'mg-visit-note'), low = el('div', 'mg-bottom yw-bottom'), where = el('div', 'yw-where');
        const way = el('div', 'eg-way'), arrow = el('i'), far = el('span'); arrow.setAttribute('aria-hidden', 'true'); way.append(arrow, far); way.hidden = true;
        top.append(button('mg-icon mg-quit', T('quit'), () => leave()), where, way, button('mg-icon', T('story'), showStory));
        note.setAttribute('role', 'status'); note.hidden = true; low.append(note); note.addEventListener('click', e => { if (!e.target.closest('button')) fold(false); });
        pad.append(knob); pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); }); pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        const hop = button('mg-icon yw-jump', T('jump'), () => {}); hop.addEventListener('pointerdown', () => { jump = true; }); hop.addEventListener('mousedown', e => e.preventDefault()); hop.addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) jump = true; });
        layer(top, low, pad, hop); ui.note = note; ui.where = where; ui.way = way; ui.arrow = arrow; ui.far = far; pad.style.pointerEvents = 'auto';
    }
    function say(key, fill) { if (!ui.note || key === noteKey) return; noteKey = key; notedAt = clock; ui.note.classList.remove('is-act', 'is-card', 'is-small', 'is-title'); ui.note.replaceChildren(); ui.note.hidden = !key; if (!key) return; fill(ui.note); if (ui.note.classList.contains('is-card')) cross(); }
    // La croix d'un panneau, comme dans « La roue de l'année » : elle le réduit à son titre, et le « + » le rouvre. Pendant une scène où l'on ne marche pas (`act`), le panneau s'ouvre toujours en entier : son bouton est la seule sortie.
    const folded = new Set();
    function fold(on) { const n = ui.note, x = n.querySelector('.yw-fold'); if (on) folded.add(noteKey); else folded.delete(noteKey); notedAt = clock; n.classList.remove('is-small'); n.classList.toggle('is-title', on); if (x) { x.setAttribute('aria-label', T(on ? 'note_more' : 'note_less')); x.setAttribute('aria-expanded', String(!on)); } }
    function cross() { const x = button('yw-fold', '×', () => fold(!ui.note.classList.contains('is-title'))); x.addEventListener('mousedown', e => e.preventDefault()); ui.note.append(x); fold(!act && folded.has(noteKey)); }
    const little = () => Math.min(canvas.clientWidth, canvas.clientHeight) < 520;
    function shrink() { if (ui.note && !ui.note.hidden && ui.note.classList.contains('is-card') && !ui.note.classList.contains('is-title') && !act && little() && clock - notedAt > 9) ui.note.classList.add('is-small'); }
    const line = text => box => box.append(document.createTextNode(text));
    function card(name, he, text, acts) {
        return box => {
            const b = el('b', '', name); if (he) b.append(hebrew(he)); box.append(b, el('span', 'yw-text', text)); box.classList.add('is-card');
            const list = (acts || []).filter(Boolean); if (list.length) { const row = el('div', 'yw-acts'); row.append(...list); box.classList.add('is-act'); box.append(row); }
        };
    }
    // Le récit : les quatorze étapes, l'une sous l'autre ; on touche celle que l'on veut vivre.
    function showStory() {
        const box = el('div', 'yw-map'), list = el('div', 'eg-list'), head = el('div', 'mg-top');
        E.STEPS.forEach((s, k) => { const n = E.PLAGUES.indexOf(s.id), b = button('eg-row' + (k === game.step && !game.over ? ' is-next' : '') + (game.done.indexOf(s.id) >= 0 ? ' is-done' : ''), '', () => go(k)); b.append(el('span', 'eg-n', n >= 0 ? n + 1 : '·'), el('span', 'eg-name', T('name_' + s.id))); if (s.he) b.append(hebrew(s.he)); list.append(b); });
        head.append(el('h2', 'yw-map-title', T('story_title')), el('span', 'yw-total', T('story_done', { n: game.done.length })), button('mg-icon mg-quit', T('close'), () => { play(); }));
        box.append(head, list); stick = [0, 0]; mode = 'map'; layer(box);
        const now = list.querySelector('.is-next'); if (now) now.scrollIntoView({ block: 'nearest' });
    }
    function go(k) { sound('playCardSlideSound'); through(() => { E.goTo(game, k); folded.clear(); save(); told = null; act = null; arrive(); }); }
    // On se tient à quelques pas du début de l'étape, tourné vers lui.
    function arrive() {
        const s = E.current(game); if (game.step === 0 || game.over) me = E.entry();
        else { const a = s.at, spot = [[0, 13], [9, 10], [-9, 10], [13, 0], [-13, 0], [0, 9], [9, -9], [-9, -9]].map(d => [a[0] + d[0], a[1] + d[1]]).find(p => clear(p[0], p[1]) && roomy(p, a)) || a; me = C.walker(spot[0], spot[1], Math.atan2(a[0] - spot[0], spot[1] - a[1])); me.y = world.floorAt(me.x, me.z, 1); }
        cam.yaw = me.yaw; cam.pitch = -0.2; cam.ready = false; dark = 1; sky = null; play();
    }
    // Rien derrière (la caméra a sa place), ni sur le chemin jusqu'au départ.
    const roomy = (p, a) => { const l = Math.hypot(p[0] - a[0], p[1] - a[1]), d = [(p[0] - a[0]) / l, (p[1] - a[1]) / l]; for (let k = 1; k <= 14; k++) { if (under(p[0] + d[0] * k, p[1] + d[1] * k, 3.2 + k * 0.2) > 2.4 + k * 0.2) return false; if (k < l - 5 && !clear(p[0] - d[0] * k, p[1] - d[1] * k)) return false; } return true; };
    const clear = (x, z) => { const h = world.heightAt(x, z); return h < 5 && !world.touching(x, z, h); };
    function through(fn) { if (!passing) passing = fn; }
    // Vers un autre écran : on rend la mémoire de la carte graphique, et l'on revient au même endroit.
    function visit(name) { if (typeof window[name] !== 'function') return; back = { me, yaw: cam.yaw }; close(); window[name](SELF); }

    // --- Le récit avance ----------------------------------------------------------------------------------------------------------------------------------------------------
    const group = id => id.replace(/\d+$/, ''), MANY = ['drink', 'straw', 'door', 'frog'], plague = id => E.PLAGUES.indexOf(id) + 1;
    const START_SOUND = { dam: 'playThunderSound', barad: 'playThunderSound', exodus: 'playVictorySound' };
    function begin() {
        const s = E.current(game); if (!E.begin(game)) return; begun = clock; told = null; noteKey = ''; nextSound = clock + 0.4; bolt = -9; buzz(20); const start = START_SOUND[s.id] || (s.he ? 'playShofarSound' : 'playCorrectSound'); sound(start, start === 'playShofarSound' ? { call: 'shevarim' } : undefined); if (s.he && SinaiGame.whoosh) SinaiGame.whoosh(3.5, 0.1, 60, 320);
    }
    // Un but vient d'être atteint.
    function reached(r) {
        const g = group(r.id), many = MANY.indexOf(g) >= 0, s = E.STEPS[E.rank(r.step)]; buzz(12); save(); noteKey = '';
        sound(r.full ? 'playVictorySound' : g === 'frog' ? 'playFrogSound' : 'playCorrectSound', g === 'frog' ? 1 : 1);
        const left = many ? s.goals.filter(q => group(q[0]) === g && game.got.indexOf(q[0]) < 0).length : 0, ok = button('mg-btn', T('next'), () => { told = null; noteKey = ''; if (game.over) finale(); });
        // Le dernier but d'une étape : ce que l'on y voit, puis ce que cela change.
        if (r.full) told = { key: 'end' + r.step, until: Infinity, fill: card(many ? T('name_' + r.step) : T('goal_' + r.id), s.he || '', (many ? '' : T('see_' + r.id) + ' ') + T('end_' + r.step), [ok]), was: r.step === 'bekhorot' ? null : r.was };
        else if (many) told = { key: r.id, until: clock + 4.5, fill: line(T(left ? 'got_' + g : 'all_' + g, { n: left })) };
        else told = { key: r.id, until: clock + 13, fill: card(T('goal_' + r.id), '', T('see_' + r.id)) };
    }
    // Le milieu de la nuit (Chemot 12:29-30). Personne ne sort : on voit seulement, de haut, les maisons d'Égypte s'allumer une à une.
    function midnight() {
        act = { id: 'midnight', at: clock }; told = null; noteKey = ''; sound('playShofarSound'); if (SinaiGame.whoosh) SinaiGame.whoosh(9, 0.09, 40, 160);
    }
    function dawn() { through(() => { act = null; const r = E.reach(game, E.HOME.x, E.HOME.z - 1); me = C.walker(E.HOME.x, E.HOME.z + 3, Math.PI); me.y = world.floorAt(me.x, me.z, 1); cam.yaw = me.yaw; cam.ready = false; sky = null; if (r) reached(r); }); }
    function finale() { act = { id: 'finale', at: clock }; noteKey = ''; sound('playVictorySound'); }
    function notice() {
        ui.layer.classList.toggle('is-watching', !!act); const p = act ? 'none' : E.inGoshen(me.x, me.z) ? 'goshen' : me.x < E.nileX(me.z) - 20 ? 'west' : Math.abs(me.x - 40) < 48 && me.z < -42 ? 'palace' : me.z > 62 && me.x > 66 ? 'site' : 'egypt';
        if (p !== here) { here = p; ui.where.replaceChildren(); if (p !== 'none') ui.where.append(hebrew({ goshen: 'גושן', palace: 'פרעה', site: 'פיתום', west: 'מצרים', egypt: 'מצרים' }[p]), el('span', '', T('at_' + p))); }
        const to = !act && E.target(game, me.x, me.z), d = to ? Math.hypot(to[0] - me.x, to[1] - me.z) : 0; ui.way.hidden = !to || d < 6;
        if (to && frames % 4 === 0) { ui.arrow.style.transform = 'rotate(' + (turnTo(cam.yaw, Math.atan2(to[0] - me.x, me.z - to[1])) * 180 / Math.PI).toFixed(0) + 'deg)'; const n = String(Math.round(d / 5) * 5); if (ui.far.textContent !== n) ui.far.textContent = n; }
        if (act) {
            if (act.id === 'midnight') { const s = clock - act.at; return say('midnight' + (s > 9), card(T('name_bekhorot'), 'מַכַּת בְּכוֹרוֹת', T('midnight'), [s > 9 && button('mg-btn', T('next'), dawn)])); }
            return say('finale', card(T('finale'), 'יְצִיאַת מִצְרַיִם', T('finale_text'), [typeof openSeaGame === 'function' && button('mg-btn', T('to_sea'), () => { act = null; visit('openSeaGame'); }), button('mg-btn is-quiet', T('to_wheel'), wheel)]));
        }
        if (game.live && !(told && told.until === Infinity)) {
            const q = E.open(game).find(g => g[0] === 'inside'); if (q && Math.hypot(q[1] - me.x, q[2] - me.z) < q[3]) return midnight();
            const r = q ? null : E.reach(game, me.x, me.z); if (r) reached(r);
        }
        if (told && clock < told.until) return say(told.key, told.fill); told = null;
        const s = E.current(game);
        if (E.atStart(game, me.x, me.z)) return say('start' + s.id, card(s.he ? T('plague', { n: plague(s.id) }) + ' : ' + T('name_' + s.id) : T('name_' + s.id), s.he || '', T('start_' + s.id), [button('mg-btn', T('act_' + s.id), begin)]));
        if (game.over) return say('over', card(T('finale'), '', T('over'), [button('mg-btn', T('to_wheel'), wheel), button('mg-btn is-quiet', T('story'), showStory)]));
        if (me.x < -138) return say('pyramids', card(T('pyramids'), '', T('pyramids_text')));
        if (Math.hypot(me.x - E.PORTAL.x, me.z - E.PORTAL.z) < 9) return say('portal', card(T('portal'), 'נִיסָן', T('go_' + s.id), [button('mg-btn is-quiet', T('to_wheel'), wheel)]));
        if (!game.live) return say('go' + s.id, line(T('go_' + s.id)));
        const next = E.open(game)[0]; say('do' + s.id + next[0], line(T('do_' + (MANY.indexOf(group(next[0])) >= 0 ? group(next[0]) : s.order || s.last ? next[0] : s.id))));
    }

    // --- Le personnage et la caméra ------------------------------------------------------------------------------------------------------------------------------------------
    function walk(dt) {
        const k = (a, b) => (keys[a] || keys[b] ? 1 : 0), x = stick[0] + k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), y = stick[1] + k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW'), l = Math.max(1, Math.hypot(x, y)), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), f = -y / l, r = x / l;
        world.step(me, mode === 'play' && !passing && !act ? [s * f + c * r, -c * f + s * r] : [0, 0], dt, jump && !act); jump = false;
        const pace = me.moved / dt / C.RUN; stride += me.moved * mix(1.75, 1.12, smooth(0.4, 1, pace)); gait += ((me.landed ? Math.min(0.68, pace * 1.05) : 0.35) - gait) * near(10, dt);
        crowd.forEach(q => { if (Math.abs(q.x - me.x) < 4 && Math.abs(q.z - me.z) < 4) world.nudge(me, q.x, q.z, q.wide || 1.4); });
        if (me.moved && clock - dragged > 1.1) cam.yaw += Math.sin(turnTo(cam.yaw, me.yaw)) * near(1.25, dt);
    }
    const under = (x, z, y) => { if (world.solidAt(x, y, z)) return 99; const h = world.floorAt(x, z, y + 0.9); return h < 50 ? h : E.pyramidY(x, z) > 0 ? E.pyramidY(x, z) + 1 : Math.max(E.NILE.water, E.ground(x, z)); };
    function camera(dt) {
        const tall = canvas.clientHeight > canvas.clientWidth; if (spy) return spy(me);
        if (act && act.id === 'midnight') { const s = clock - act.at, a = calm() ? 0 : s * 1.1; return { eye: [2 - a, 25, 16], target: [-22 - a * 0.4, 3, -58], fov: tall ? 1.15 : 0.85, near: 0.6, shift: tall ? 0.16 : 0 }; }
        if (act && act.id === 'finale') { const s = calm() ? 4 : clock - act.at; return { eye: [214 - s * 0.8, 15 + s * 0.5, 84], target: [238, 5, 62], fov: tall ? 1.15 : 0.85, near: 0.6, shift: tall ? 0.2 : 0 }; }
        const base = [me.x, me.y + 3.7, me.z], cp = Math.cos(cam.pitch), dir = [-Math.sin(cam.yaw) * cp, -Math.sin(cam.pitch), Math.cos(cam.yaw) * cp], want = Math.min(tall ? 17 : 14, dir[1] < 0 ? 2.9 / -dir[1] : 99);
        let free = want; for (let k = 1; k <= 14; k++) { const d = want * k / 14, x = base[0] + dir[0] * d, z = base[2] + dir[2] * d; if (under(x, z, base[1] + dir[1] * d) > base[1] + dir[1] * d - 0.8) { free = Math.max(2.6, d - want / 14); break; } }
        if (!cam.ready) { cam.dist = free; cam.y = base[1]; cam.ready = true; }
        cam.dist += (free - cam.dist) * near(free < cam.dist ? 14 : 2.4, dt); cam.y += (base[1] - cam.y) * near(9, dt); base[1] = cam.y;
        return { eye: V.add(base, V.mul(dir, cam.dist)), target: V.add(base, [0, 0.5, 0]), fov: tall ? 1.12 : 0.94, near: 0.4, shift: tall ? 0.16 : little() ? 0.2 : 0 };
    }

    // --- Ce que l'on voit bouger ------------------------------------------------------------------------------------------------------------------------------------------------
    // Les gens et les bêtes de l'étape : [{ form, x, y, z, yaw, step, gait, size, mode, wide }].
    let crowd = [];
    // Tant que l'on lit la dernière carte d'une étape, elle reste sous les yeux.
    const held = () => told && told.until === Infinity && told.was;
    function people(v, now) {
        const out = [], still = v.dark ? begun : clock, EG = S.EGYPTIANS;
        E.groups(now).forEach(name => E.FOLK[name].forEach(f => {
            const egyptian = EG.indexOf(f[0]) >= 0; if (egyptian && f[1] === 'path' && (v.beasts || v.hail)) return;
            // Pendant les ténèbres, personne ne bouge de sa place, sauf en Gochen (Chemot 10:23). Couverts d'ulcères, les magiciens ne tiennent pas debout (9:11).
            const p = E.folkAt(f, egyptian ? still : clock); if (p.size < 0.05) return; const drop = v.boils && f[0] === 'mage' ? -0.95 : 0;
            out.push({ form: f[0], x: p.x, y: E.heightAt(p.x, p.z) + p.dy + drop, z: p.z, yaw: p.yaw, step: p.step, gait: p.walks && !(egyptian && v.dark) ? 0.42 : 0, size: p.size, mode: egyptian ? (v.boils ? 1 : v.lice ? 2 : 0) : 0 });
        }));
        // Les tireurs de corde penchent et peinent ; les contremaîtres lèvent leur bâton.
        E.guides(now).forEach(q => out.push({ form: q[0], x: q[1], y: E.heightAt(q[1], q[2]), z: q[2], yaw: q[3], step: 0, gait: 0, size: 1.04, mode: 0 }));
        if (v.cattle !== 'none' && !v.night) E.HERD.forEach((b, k) => out.push({ form: b[0] + (v.cattle === 'down' ? '_' : ''), x: b[1], y: 0, z: b[2], yaw: b[3] + (v.cattle === 'down' ? 0 : 0.2 * Math.sin(clock * 0.3 + k)), step: 0, gait: 0, size: 1, mode: v.boils ? 1 : 0, wide: 2.2 }));
        if (!v.gone) E.FLOCK.forEach((b, k) => out.push({ form: b[0], x: b[1], y: 0, z: b[2], yaw: b[3] + 0.3 * Math.sin(clock * 0.4 + k * 2), step: 0, gait: 0, size: 1.1, mode: 0, wide: 1.6 }));
        if (v.beasts) E.BEASTS.forEach(b => { const p = E.beastAt(b, clock); if (clear(p.x, p.z)) out.push({ form: b[0], x: p.x, y: 0, z: p.z, yaw: p.yaw, step: p.step, gait: 0.5, size: 1.25, mode: 0, wide: 2 }); });
        return out;
    }
    const onHut = (h, x, z) => [h.x + x * Math.cos(h.yaw) + z * Math.sin(h.yaw), h.z - x * Math.sin(h.yaw) + z * Math.cos(h.yaw)];
    // Les fenêtres éclairées : chez les Hébreux, pendant les ténèbres et la dernière nuit ; chez les Égyptiens, après le milieu de la nuit, une par une.
    function lamps(v) {
        const out = [], add = (h, k, on, wide) => S.WINDOWS(h).forEach(p => { const w = onHut(h, p[0], h.d / 2 + 0.4); if (on > 0.02) out.push([w[0], p[1], w[1], on * (0.9 + 0.1 * Math.sin(clock * 5 + k)), wide]); });
        if (v.dark || v.night || v.eve) { E.HUTS.forEach((h, k) => add(h, k, v.eve ? 0.7 : 1, v.dark ? 13 : 5)); if (v.dark) out.push([E.WELL[0], 5, E.WELL[1], 0.9, 24]); }
        if (act && act.id === 'midnight') { const s = clock - act.at; E.VILLAGE.forEach((h, k) => add(h, k, smooth(4 + k * 1.1, 5 + k * 1.1, s), 7)); [[14, 9], [66, 9], [30, 20], [50, 20]].forEach((p, k) => out.push([p[0], p[1], -52, smooth(9 + k * 0.6, 10 + k * 0.6, s), 8])); }
        return out;
    }
    function noises(v, out) {
        if (mode !== 'play' || passing || document.hidden || clock < nextSound) return; const wind = (l, a, lo, hi) => SinaiGame.whoosh && SinaiGame.whoosh(l, a * out, lo, hi); nextSound = clock + 1;
        if (out < 0.1) return;
        if (v.frogs) { nextSound = clock + 0.45 + 0.9 * hash(Math.floor(clock * 3)); sound('playFrogSound', 0.35 + 0.2 * Math.min(3, (held() || game).got.length)); }
        else if (v.lice) { wind(1.6, 0.022, 2400, 5200); nextSound = clock + 1.3; }
        else if (v.beasts) { wind(1.3, 0.16, 70, 190); nextSound = clock + 2.6 + 2 * hash(Math.floor(clock)); }
        else if (v.hail) { sound('playThunderSound'); bolt = clock; wind(4, 0.09, 700, 2600); nextSound = clock + 3.4; }
        else if (v.locusts) { wind(3.2, 0.075, 1500, 4200); nextSound = clock + 2.6; }
        else if (v.dark || v.night) { wind(6, 0.03, 40, 130); nextSound = clock + 5.5; }
        else { wind(6, 0.012, 180, 520); nextSound = clock + 5.4; }
    }

    // --- Une image -----------------------------------------------------------------------------------------------------------------------------------------------------------------
    function make(m) {
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.v.length; k += 14) for (let q = 0; q < 3; q++) { const v = m.v[k + q]; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
        return { flames: m.flames || [], mesh: engine.upload(m), center: V.mix(lo, hi, 0.5), r: V.len(V.sub(hi, lo)) / 2, faces: m.i.length / 3 };
    }
    function draw(ms) {
        const dt = clamp(ms / 1000, 0.001, 0.05); clock += dt; frames++; since = game.live || held() ? clock - begun : 0; const now = act && act.id === 'finale' ? { step: E.STEPS.length - 1, live: true, got: [], done: [], over: false } : held() || game, v = E.scene(now); crowd = people(v, now); walk(dt); if (mode === 'play') { notice(); shrink(); } if (!engine) return;
        dark = clamp(dark + (passing ? 4 : -1.8) * dt, 0, 1); if (passing && dark >= 1) { const fn = passing; passing = null; fn(); if (!engine) return; }
        // Le ciel de l'étape. En Gochen, le jour reste clair.
        const eye = act ? 0 : E.spared(me.x, me.z), out = 1 - eye, to = v.night ? 'night' : v.eve ? 'dusk' : v.leaving || act ? 'dawn' : eye > 0.5 ? 'day' : v.dark ? 'dark' : v.hail ? 'hail' : v.locusts ? 'swarm' : v.blood ? 'red' : v.lice ? 'dust' : 'day';
        if (!sky) sky = S.copy(S.SKIES[to]); S.toward(sky, S.SKIES[to], near(v.dark ? 1.5 : 0.9, dt)); noises(v, act ? 1 : out); lice += ((v.lice ? 1 : 0) - lice) * near(0.8, dt); hail += ((v.hail ? 1 : 0) - hail) * near(0.8, dt);
        const flash = !calm() && v.hail ? Math.max(0, 1 - (clock - bolt) / 0.4) * out : 0, c = camera(dt), fwd = V.norm(V.sub(c.target, c.eye)), flat = Math.hypot(fwd[0], fwd[2]) || 1, size = 74, spot = act ? c.target : [me.x, me.y, me.z];
        const focus = act ? spot : [spot[0] + fwd[0] / flat * 42, spot[1], spot[2] + fwd[2] / flat * 42], grid = size / 16, center = focus.map(q => Math.round(q / grid) * grid), key = center.join(), shadows = key !== snap || frames % 2 === 0; snap = key;
        const seen = Gl3d.frustum(c, canvas.clientWidth / Math.max(1, canvas.clientHeight)), parts = [], blind = v.dark && sky.fog > 0.05 && out > 0.9 ? 60 : 1e9; drawn.parts = drawn.faces = 0;
        const add = (f, at, r, o) => { if (!f) return; const q = o || {}, d = Math.hypot(at[0] - c.eye[0], at[2] - c.eye[2]) - r; if (d > blind) return; const shade = !q.bare && shadows && Math.hypot(at[0] - center[0], at[2] - center[2]) < r + size, inside = seen(at, r); if (!inside && !shade) return; parts.push({ mesh: f.mesh, place: q.place, gait: q.gait, mode: q.mode || 0, fade: q.fade || 0, noShadow: !shade, hidden: !inside }); drawn.parts++; drawn.faces += f.faces; };
        const veil = act || spy ? 0 : cam.dist; const pose = (id, x, y, z, yaw, s, o) => { const f = forms[id]; if (f) add(f, [x, y + f.center[1] * s, z], (f.r + Math.hypot(f.center[0], f.center[2])) * s, Object.assign({ place: [x, y, z, yaw || 0], gait: [0, 0, s, 0] }, o)); };
        fixed.forEach(p => add(p, p.center, p.r));
        ['flax', 'barley', 'wheat'].forEach(id => { const f = forms[(id === 'wheat' ? v.wheat : v.flax) ? id : id + 'Down']; if (f && Math.hypot(f.center[0] - c.eye[0], f.center[2] - c.eye[2]) < 190) add(f, f.center, f.r, { bare: true }); });
        E.PALMS.forEach((p, k) => pose((k % 2 ? 'palm1' : 'palm2'), p[0], E.ground(p[0], p[1]), p[1], k * 1.3, 0.92 + (k % 3) * 0.1, { fade: veil })); E.TREES.forEach((p, k) => pose(v.leaves || E.inGoshen(p[0], p[1]) ? 'tree' : 'treeBare', p[0], 0, p[1], k * 1.7, 0.95 + (k % 3) * 0.13, { fade: veil }));
        crowd.forEach(q => { const d = Math.hypot(q.x - c.eye[0], q.z - c.eye[2]); if (d > 200) return; const id = d > 24 && forms[q.form + '~'] ? q.form + '~' : q.form; if (forms[id]) add(forms[id], [q.x, q.y + 1.8 * q.size, q.z], 4, { place: [q.x, q.y, q.z, q.yaw], gait: [q.step, q.gait, q.size, 0], mode: q.mode, fade: veil }); });
        // Les objets de la quête.
        const open = E.open(game), s = E.current(game); open.forEach(q => { const g = group(q[0]), bob = 0.15 + 0.12 * Math.sin(clock * 2 + q[1]); if (g === 'straw') pose('straw', q[1], bob, q[2], clock * 0.7, 1.25); if (g === 'frog') pose('bigFrog', q[1], 0.9 * Math.abs(Math.sin(clock * 2.2)), q[2], Math.atan2(me.x - q[1], q[2] - me.z), 1); });
        if (game.live && s.id === 'bricks') pose('flask', me.x + Math.cos(me.yaw) * 0.85, me.y + 1.35, me.z + Math.sin(me.yaw) * 0.85, 0, 0.8);
        v.doors.forEach(n => { const h = E.HUTS[n], w = onHut(h, 0, h.d / 2 + 0.56); pose('mark', w[0], 0, w[1], -h.yaw, 1); }); if (v.doors.length === E.DOORS.length) pose('markHome', E.HOME.x, 0, E.HOME.z + E.HOME.d / 2 + 0.95, 0, 1);
        // Les grenouilles : partout autour, sauf en Gochen ; chaque coup donné à la grande en fait sortir d'autres.
        if (v.frogs) { const G2 = 8.5, many = [0.12, 0.35, 0.65, 1][Math.min(3, now.got.length)] * smooth(0, 3, since), a0 = Math.round(me.x / G2), b0 = Math.round(me.z / G2); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const k = (a0 + a) * 71 + (b0 + b) * 13, x = (a0 + a + hash(k) - 0.5) * G2, z = (b0 + b + hash(k + 7) - 0.5) * G2, y = E.heightAt(x, z); if (hash(k + 3) > many || y > 50 || E.spared(x, z) > 0.4) continue; const j = clock * (1.5 + hash(k + 1)) + hash(k + 2) * 9; pose(Math.hypot(x - c.eye[0], z - c.eye[2]) > 18 ? 'frogs~' : 'frogs', x, y + (calm() ? 0 : 0.9 * Math.max(0, Math.sin(j * 2.4))), z, k + Math.floor(j * 0.38) * 0.9, 1.15, { bare: true, fade: veil }); } [[E.OVEN[0], 3, E.OVEN[1], 0.8], [E.BED[0], 3.2, E.BED[1], 0.95], [E.OVEN[0] - 4, 2.5, E.OVEN[1] - 1, 0.6]].forEach((p, k) => pose('frogs', p[0], p[1] + 0.25 * Math.abs(Math.sin(clock * 3 + k)), p[2], k, p[3])); }
        // Les sauterelles : des nuages qui passent, poussés par le vent d'orient (Chemot 10:13).
        if (v.locusts && out > 0.2) for (let k = 0; k < 6; k++) { const x = me.x + (((k * 37 - clock * 11) % 100) + 100) % 100 - 50, z = me.z + ((k * 53) % 90) - 45 + 4 * Math.sin(clock * 0.7 + k), y = -0.4 + 1.6 * Math.sin(clock * 1.3 + k * 2) * (k % 2) + (k % 3) * 1.4; if (E.spared(x, z) < 0.4) pose('locusts', x, y, z, 0.15 * Math.sin(clock + k), smooth(0, 4, since), { bare: true, fade: veil }); }
        if (v.hail && out > 0.1) { const gx = Math.round(me.x / 30) * 30, gz = Math.round(me.z / 30) * 30; [[0, 0], [30, 0], [0, 30], [-30, 0], [0, -30]].forEach((d, k) => { const x = gx + d[0], z = gz + d[1]; if (E.spared(x + 20, z) < 0.2 && clear(x, z)) pose('stones', x, 0.02 - 0.3 * (1 - smooth(1, 7, since)), z, k, 1, { bare: true }); }); if (forms.drops) add(forms.drops, [me.x, me.y + 15, me.z], 50, { place: [me.x, me.y - 3, me.z, 30], gait: [hail * 0.8 * out, 0, 0, 24], bare: true }); }
        if (!act) add(forms[hero], [me.x, me.y + 1.8, me.z], 3, { place: [me.x, me.y, me.z, me.yaw], gait: [stride, gait, 0.86, 0] });
        const L = sky, strike = E.STEPS[E.rank('dam')].at, blood = v.blood ? [strike[0] - 14, strike[1], 8 + since * 42, 1] : [0, 0, 0, 0], goal = mode === 'play' && !act && E.target(game, me.x, me.z), warm = v.night ? [E.HOME.x, 5, E.HOME.z - 1] : v.dark && out > 0.4 ? [me.x, me.y + 6, me.z] : [E.KILN[0], 3, E.KILN[1] + 3];
        vp = engine.frame({
            ms, camera: c, parts, shadows, light: { dir: S.SUN, center, size, reach: 260 },
            puffs: S.puffs(clock, { me: [me.x, me.y, me.z], eye: c.eye, beam: goal, dim: v.dark && out > 0.5 ? 0.22 : 1, candles: v.dark && out > 0.5 ? [] : flames.filter(f => Math.hypot(f[0] - c.eye[0], f[2] - c.eye[2]) < 120 && (f[0] < 100 || v.night || v.eve || v.leaving)), lamps: lamps(v), lice, hail: hail * out, soot: v.boils ? smooth(0, 1, since) * smooth(16, 8, since) : 0, sootAt: E.KILN, splash: v.blood ? smooth(9, 5, since) : 0, splashAt: [strike[0] - 13, strike[1]] }),
            uniforms: { uSun: S.SUN, uSunC: V.add(L.sunC, V.mul([1.6, 1.7, 2.1], flash * flash)), uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock, uNight: L.night, uFog: L.fog, uFireP: warm, uFireC: v.night ? [7, 3.8, 1.5] : v.dark && out > 0.4 ? [0.16, 0.15, 0.17] : [2.4, 1, 0.35], uPillarC: [0, 0, 0], uLampP: [0, 0, 0], uAtlas: 2, uStorm: L.storm, uBurn: 0, uChar: 0, uBlaze: 0, uHalo: [0, 1, 0, 0], uHaloC: [0, 0, 0], uBlood: blood },
            post: { cut: 1.2, uniforms: { uExposure: L.exp * (1 - dark), uBloom: 0.12, uFlash: 0.1 * flash * flash } }
        });
    }
    let flames = [];
    function loop(now) { if (!running) return; if (!root.getClientRects().length) { pause(); return; } requestAnimationFrame(loop); const ms = last ? now - last : 16; last = now; if (!engine.lost()) draw(ms); }
    function resume() { if (running || !engine || !ui.ready || !root.getClientRects().length) return; running = true; last = 0; requestAnimationFrame(loop); }
    function pause() { running = false; sound('stopShofarSound'); }

    // --- Le montage ------------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => { if (e.pointerId !== id || mode !== 'play') return; const h = Math.min(canvas.clientHeight, canvas.clientWidth), dx = (e.clientX - x) / h, dy = (e.clientY - y) / h; x = e.clientX; y = e.clientY; cam.yaw += dx * 3; cam.pitch = clamp(cam.pitch - dy * 2, -1.15, 0.8); dragged = clock; });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    function wire(node) {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : root && resume()));
        new MutationObserver(() => { if (node.classList.contains('hidden')) return; if (root) resume(); else if (back) open(node, onLeft, toWheel); }).observe(node, { attributes: true, attributeFilter: ['class'] });
        const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '');
        window.addEventListener('keydown', e => { if (!running || typing(e)) return; keys[e.code] = true; if (mode !== 'play') return; if (/^Arrow/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && !/^BUTTON$/.test(e.target.tagName || '')) { e.preventDefault(); if (!e.repeat) jump = true; } });
        window.addEventListener('keyup', e => { keys[e.code] = false; }); window.addEventListener('blur', () => Object.keys(keys).forEach(k => { keys[k] = false; }));
    }
    // `onWheel` : rouvrir la roue, quand on n'en vient pas.
    let leave = () => {}, wheel = () => {}, toWheel = null;
    function open(node, onLeave, onWheel) {
        close(); sound('loadShofarSound'); root = node; toWheel = onWheel; wheel = () => { if (!onWheel) return leave(); back = null; close(); onWheel(); }; onLeft = onLeave; leave = () => { back = null; close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true'); ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')) }; root.replaceChildren(canvas, ui.layer, ui.veil);
        if (!wired) { wired = true; wire(node); } const mine = canvas; requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    function close() {
        if (!root) return; pause(); Object.keys(keys).forEach(k => { keys[k] = false; });
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context'); engine = canvas = null; fixed = []; forms = {}; crowd = []; act = told = passing = null; if (lose) lose.loseContext(); root.replaceChildren(); root = null;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        const mine = canvas, node = root; canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); back = { me, yaw: cam.yaw }; }); canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(node, onLeft, toWheel); });
        restore(); if (!world) world = E.world(); fixed = []; const work = S.LANDS.map(f => () => fixed.push(make(f())));
        // Les objets ne se notent qu'une fois : le pays garde ses obstacles d'une visite à l'autre.
        Object.keys(S.PLACES).forEach(id => work.push(() => { const m = S.PLACES[id](); if (!baked) world.bake(m, 0); fixed.push(make(m)); }));
        const both = (id, m, cell) => { forms[id] = make(m); if (cell) forms[id + '~'] = make(Y.thin(m, cell)); };
        Object.keys(S.PEOPLE).forEach(id => work.push(() => both(id, S.PEOPLE[id](), 0.12))); Object.keys(S.ANIMALS).forEach(id => work.push(() => both(id, S.ANIMALS[id](), 0.14))); ['bull', 'donkey'].forEach(id => work.push(() => both(id + '_', S.lying(id)))); Object.keys(S.THINGS).forEach(id => work.push(() => both(id, S.THINGS[id](), id === 'frogs' ? 0.16 : 0))); [1, 2].forEach(n => work.push(() => both('palm' + n, Y.palm(n)()))); work.push(() => both('drops', Y.drops(1600)));
        const next = () => {
            if (canvas !== mine) return; const start = performance.now(); while (work.length && performance.now() - start < 24) work.shift()(); if (work.length) { setTimeout(next, 0); return; }
            if (!baked) { baked = true; const trunk = new Gl3d.Mesh().box(-0.8, 0, -0.8, 0.8, 9, 0.8); E.PALMS.concat(E.TREES).forEach(p => world.bake(trunk, 0, [p[0], 0, p[1]])); }
            flames = fixed.flatMap(p => p.flames); clock = 0; frames = 0; begun = -99; nextSound = 0; bolt = -9; lice = hail = 0; act = told = null; cam = { yaw: 0, pitch: -0.2, dist: 14, y: 0, ready: false }; ui.ready = true; touch(); arrive();
            if (back) { me = back.me; cam.yaw = back.yaw; back = null; } resume(); const veil = ui.veil; setTimeout(() => veil.classList.add('is-off'), 150);
        };
        YearWheel.fonts().then(() => { if (canvas !== mine) return; engine.texture(YearWheel.atlas()); next(); });
    }

    // `debug` sert aux essais, comme pour la roue.
    return { open, close, debug: { spy: f => { spy = f; }, draw, pause, resume, keys, begin, step: id => { E.goTo(game, E.rank(id)); told = act = null; arrive(); }, put: (x, z, yaw) => { me = C.walker(x, z, yaw || 0); me.y = world.floorAt(x, z, 1); cam.yaw = me.yaw; cam.ready = false; }, skip: () => { told = null; noteKey = ''; }, midnight, dawn, finale, info: () => ({ mode, game, me, cam, clock, here, act, told: told && told.key, drawn, sky, quality: engine && engine.quality, running }) } };
})();

function openEgyptGame(fromScreen) {
    showScreen('screen-egyptgame', 'forward');
    EgyptGame.open(document.getElementById('screen-egyptgame'), () => gamesBackTo(fromScreen || 'screen-main'), fromScreen === 'screen-yearwheel' ? null : () => openYearWheel(fromScreen));
}
