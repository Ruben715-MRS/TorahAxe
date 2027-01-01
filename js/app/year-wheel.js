// =========================================================================
// === « LA ROUE DE L'ANNÉE » : LA PROMENADE EN 3D ===
// =========================================================================
// La géographie, la marche et la recherche du 'hamets sont dans js/yearWheelCore.js, les quêtes des autres mois dans js/yearWheelQuests.js, les formes dans js/yearWheelScene.js, js/yearWheelMonths.js, js/yearWheel770.js et js/yearWheelTower.js, le rendu dans js/gl3d.js. Ici : le personnage, la caméra
// qui le suit, les panneaux et les portes vers le reste de l'application. Les textes : ui/fr.json et ui/en.js (yearwheel).
// Pour que le téléphone suive : on ne dessine que ce qui est dans l'image (Gl3d.frustum), et le détail d'un mois n'est fabriqué que lorsqu'on s'en approche.
const YearWheel = (function () {
    'use strict';
    const C = YearWheelCore, Q = YearWheelQuests, S = YearWheelScene, V = Gl3d.V, { el, button, hebrew, sound, buzz } = MishkanGame.ui;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, near = (rate, dt) => 1 - Math.exp(-rate * dt), smooth = C.smooth;
    const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
    const T = (key, vars) => t('yearwheel.' + key, vars), PREFS_KEY = 'torahaxe_yearwheel_v1', SELF = 'screen-yearwheel';
    // Les écrans en 3D : on rend d'abord la mémoire de la carte graphique.
    const IN_3D = ['openEgyptGame', 'openSeaGame', 'openSinaiGame', 'openKippurGame', 'openArkGame'];

    let root, canvas, engine, ui = {}, world, fixed = [], afar = {}, detail = {}, after = {}, baked = {}, forms = {}, jobs = [];
    let mode = 'title', me, search = C.search(), quests = Q.load(), doneAt = {}, told = null, clock = 0, last = 0, running = false, frames = 0, snap = '', vp = null;
    let cam, stick = [0, 0], jump = false, dragged = -9, dark = 1, passing = null, hintUntil = -1, burnAt = -99, noteKey = '', here = null, today = 0, back = null, onLeft = null, wired = false, hero = 'boy', order = 'Nisan', gait = 0, stride = 0, spy = null, gloom = 0, ember = 0, summit = 0;
    // À bord du train des parachiot ?
    let aboard = false;
    // Le Sinaï : l'éclair en cours, le prochain, et le prochain son de chofar.
    let bolt = null, nextBolt = 0, nextHorn = 0;
    const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const keys = {};

    // --- Le jour -------------------------------------------------------------------------------------------------------------------------------------------------
    function hebrewToday() {
        try { return pathToday().hebrew; } catch (e) { const d = new Date(); return HebrewCalendarCore.gregorianToHebrew(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
    }
    const monthId = p => (p === 'adar2' ? 'AdarII' : C.MONTHS[p].id), monthHe = p => (p === 'adar2' ? 'אדר ב׳' : C.MONTHS[p].he);

    // --- Ce qui est gardé sur l'appareil : le personnage, et où l'on en est dans chaque mois -------------------------------------------------------------------------------------
    const stored = () => QuizUI.loadPrefs(PREFS_KEY) || {};
    function save() { const got = {}; Object.keys(quests).forEach(id => { if (quests[id].got.length) got[id] = quests[id]; }); QuizUI.savePrefs(PREFS_KEY, { hero, order, quests: got, nisan: { found: search.found, burnt: search.burnt } }); }
    function restore() {
        const p = stored(), n = p.nisan || {}; hero = p.hero === 'girl' ? 'girl' : 'boy'; order = p.order === 'Tishri' ? 'Tishri' : 'Nisan'; quests = Q.load(p.quests); doneAt = {}; Object.keys(quests).forEach(id => { if (quests[id].done) doneAt[id] = -99; });
        search = C.search(); if (Array.isArray(n.found)) search.found = C.HAMETS.map(h => h.id).filter(id => n.found.indexOf(id) >= 0); search.burnt = n.burnt === true && C.complete(search);
    }
    // `p` : le rang d'un mois, ou 'adar2', dont la quête est celle d'Adar.
    const questOf = p => { const id = p === 'adar2' ? 'Adar' : typeof p === 'number' ? C.MONTHS[p].id : ''; return Q.QUESTS[id] ? id : ''; };
    const finished = p => (p === 0 ? search.burnt : !!questOf(p) && quests[questOf(p)].done), total = () => C.MONTHS.filter((m, i) => finished(i)).length;

    // --- Les panneaux ----------------------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); ui.note = ui.where = ui.count = null; noteKey = ''; }
    function showTitle() {
        mode = 'title'; passing = null; stick = [0, 0]; if (aboard) { offTrain(); me = C.entry(today); }
                const top = el('div', 'mg-top'), box = el('div', 'mg-title'), row = el('div', 'mg-row'), who = el('div', 'sg-toggle');
        top.append(button('mg-icon mg-quit', T('quit'), () => leave()));
        who.setAttribute('role', 'group'); who.setAttribute('aria-label', T('hero'));
        ['boy', 'girl'].forEach(id => { const b = button(hero === id ? 'is-on' : '', T(id), () => { hero = id; save(); [...who.children].forEach(n => { n.classList.toggle('is-on', n === b); n.setAttribute('aria-pressed', n === b); }); }); b.setAttribute('aria-pressed', hero === id); who.append(b); });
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
        note.setAttribute('role', 'status'); note.hidden = true; low.append(note); note.addEventListener('click', e => { if (!e.target.closest('button')) fold(false); });
        pad.append(knob); pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
        pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        const hop = button('mg-icon yw-jump', T('jump'), () => {}); hop.addEventListener('pointerdown', () => { jump = true; }); hop.addEventListener('mousedown', e => e.preventDefault()); hop.addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) jump = true; });
        if (aboard) { stick = [0, 0]; low.classList.add('is-ride'); layerPlay(top, low); } else layerPlay(top, low, pad, hop); ui.note = note; pad.style.pointerEvents = 'auto'; here = null; noteKey = '';
    }
    function layerPlay(...nodes) { ui.layer.replaceChildren(...nodes); }
    function say(key, fill) { if (!ui.note || key === noteKey) return; noteKey = key; notedAt = clock; ui.note.classList.remove('is-act', 'is-card', 'is-small', 'is-title', 'is-ride'); ui.note.replaceChildren(); ui.note.hidden = !key; if (!key) return; fill(ui.note); if (ui.note.classList.contains('is-card')) cross(); }
    // La croix, en haut à droite d'un panneau : elle le réduit à son titre. Elle devient alors un « + », qui le rouvre, comme un toucher sur le titre. `folded` : les panneaux que le joueur a réduits le restent quand il repasse devant.
    const folded = new Set();
    function fold(on) { const n = ui.note, x = n.querySelector('.yw-fold'); if (on) folded.add(noteKey); else folded.delete(noteKey); notedAt = clock; n.classList.remove('is-small'); n.classList.toggle('is-title', on); if (x) { x.setAttribute('aria-label', T(on ? 'note_more' : 'note_less')); x.setAttribute('aria-expanded', String(!on)); } }
    function cross() { const x = button('yw-fold', '×', () => fold(!ui.note.classList.contains('is-title'))); x.addEventListener('mousedown', e => e.preventDefault()); ui.note.append(x); fold(folded.has(noteKey)); }
    // Sur un téléphone, un panneau déjà lu se réduit à son titre et à sa porte, pour laisser voir le personnage ; un toucher le rouvre.
    const little = () => Math.min(canvas.clientWidth, canvas.clientHeight) < 520;
    function shrink() { if (ui.note && !ui.note.hidden && ui.note.classList.contains('is-card') && !ui.note.classList.contains('is-title') && little() && clock - notedAt > 6) ui.note.classList.add('is-small'); }
    function card(name, he, text, small, acts) {
        return box => {
            const b = el('b', '', name); if (he) b.append(hebrew(he)); box.append(b, el('span', 'yw-text', text)); box.classList.add('is-card');
            if (small) { const s = el('small', 'yw-small', small); box.append(s); }
            const go2 = (acts || []).filter(Boolean); if (go2.length) { const row = el('div', 'yw-acts'); row.append(...go2); box.classList.add('is-act'); box.append(row); }
        };
    }
    function showMap() {
        const box = el('div', 'yw-map'), grid = el('div', 'yw-grid'), at = placeNow(), year = C.MONTHS.map((m, i) => i).concat(world.leap ? ['adar2'] : []), from = year.indexOf(rank(order)), spots = year.slice(from).concat(year.slice(0, from));   // l'ordre choisi : de Nissan ou de Tichri (Adar II reste après Adar)
        spots.forEach(i => { const b = button('kg-chapter' + (i === at ? ' is-next' : '') + (finished(i) ? ' is-done' : ''), '', () => go(i)); b.append(hebrew(monthHe(i)), el('span', '', T('name_' + monthId(i))), el('small', '', T('feast_' + monthId(i)))); grid.append(b); });
        const tower = button('kg-chapter', '', () => go('tower')); tower.append(el('span', '', T('tower')), el('small', '', T('tower_small'))); grid.append(tower);
        const peak2 = button('kg-chapter', '', () => go('peak')); peak2.append(el('span', '', T('peak')), el('small', '', T('peak_small'))); grid.append(peak2);
        const train = button('kg-chapter' + (aboard ? ' is-next' : ''), '', () => (aboard ? play() : board(C.nearestStop(C.axisOf(typeof at === 'number' ? at : at === 'adar2' ? 11 : today === 'adar2' ? 11 : today))))); train.append(el('span', '', T('train')), el('small', '', T('train_small'))); grid.append(train);
        const head = el('div', 'mg-top'); head.append(el('h2', 'yw-map-title', T('map_title')), el('span', 'yw-total', T('map_done', { n: total() })), button('mg-icon mg-quit', T('close'), play));
        const pick = el('div', 'yw-order'), both = el('div', 'sg-toggle'); both.setAttribute('role', 'group'); both.setAttribute('aria-label', T('map_order'));
        ['Nisan', 'Tishri'].forEach(id => { const b = button(order === id ? 'is-on' : '', T('name_' + id), () => { if (order === id) return; order = id; save(); showMap(); const now = ui.layer.querySelector('.yw-order .is-on'); if (now) now.focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', order === id); both.append(b); });
        pick.append(el('span', '', T('map_order')), both);
        box.append(head, pick, grid); stick = [0, 0]; mode = 'map'; layer(box);
    }
    const go = place => { sound('playCardSlideSound'); through(() => arrive(place)); };
    function arrive(place) { offTrain(); me = C.entry(place); cam.yaw = me.yaw; cam.pitch = -0.2; cam.ready = false; dark = 1; play(); }
    function through(fn) { if (!passing) passing = fn; }
    // --- À bord du train ----------------------------------------------------------------------------------------------------------------------------------------------
    // Le mois où l'on est ; du train, qui roule sur le bord, celui devant lequel on passe.
    const placeNow = () => (aboard ? C.monthAt(me.x, me.z) : C.placeOf(me));
    // On monte : le train est à cet arrêt, et repart quelques secondes après. On regarde vers l'avant, un peu vers les mois.
    function board(k) { sound('playCardSlideSound'); through(() => { rail = C.train(k); aboard = true; hintUntil = -1; told = null; me = C.walker(0, 0, 0); seated(); cam.yaw = me.yaw - 0.5; cam.pitch = -0.22; cam.ready = false; dark = 1; play(); }); }
    function alight() { sound('playCardSlideSound'); through(() => { offTrain(); me = C.landing(world, rail.a); cam.yaw = me.yaw; cam.pitch = -0.2; cam.ready = false; dark = 1; play(); }); }
    function offTrain() { aboard = false; if (rail) C.express(rail, false); }   // sans voyageur, le train reprend tous ses arrêts
    // La place du joueur suit le train.
    function seated() { const a = rail.a - C.SEAT.ahead / C.TRAIN.r; me.x = Math.sin(a) * C.TRAIN.r; me.z = -Math.cos(a) * C.TRAIN.r; me.y = C.seatY(C.SEAT.s); me.yaw = a - Math.PI / 2; me.moved = 0; me.landed = true; }
    // Le bandeau du voyage : la paracha de l'arrêt où l'on est, ou de celui qui vient, et « Descendre ».
    const paracha = n => translationGame('yearwheel', C.PARACHA_NAMES[n]), bookName = n => paracha(C.PARACHOT.findIndex(p => p.book === C.PARACHOT[n].book));
    function rideNote() {
        const { stop, n } = C.announce(rail);
        say('ride', box => { ui.ride = { name: el('b'), line: el('span', 'yw-text'), line2: button('mg-btn is-quiet yw-express', '', () => { C.express(rail, !rail.express); sound('playCardSlideSound'); rideNote(); }), shown: '' }; const words = el('div'); words.append(ui.ride.name, ui.ride.line); box.classList.add('is-ride'); box.append(words, button('mg-btn', T('ride_off'), alight), ui.ride.line2); });
        const key = [n, stop, !!rail.express].join(); if (!ui.ride || ui.ride.shown === key) return;
        ui.ride.shown = key; ui.ride.line2.textContent = rail.express ? T('ride_all') : T('ride_express', { book: bookName(C.STOPS[C.bookStop(rail.next)].n) }); ui.ride.name.replaceChildren(paracha(n), hebrew(C.PARACHOT[n].he)); ui.ride.line.textContent = T(stop ? 'ride_stop' : rail.express ? 'ride_fast' : 'ride_next', { book: bookName(n) });
    }

    // --- Les portes vers le reste de l'application -------------------------------------------------------------------------------------------------------------------
    function visit(name) {
        const fn = window[name]; if (typeof fn !== 'function') return;
        back = { me, search, yaw: cam.yaw };
        if (IN_3D.indexOf(name) >= 0) close();
        else pause();
        fn(SELF);
    }
    // La porte de Pessah, au pied de la tour, mène en Égypte (js/app/egypt-game.js). Elle s'ouvre quand on s'approche ; on entre en la franchissant, ou par le bouton.
    // `gateAt` : où l'on est devant elle, [à sa gauche ou à sa droite, à quelle distance].
    const FRONT = C.axisOf(0), GATE = C.toWorld(0, C.TOWER.r0 + 0.6, 0); let ajar = 0;
    const gateAt = () => { const p = C.toLocal(0, me.x, me.z); return [p[1], p[0] - C.TOWER.r0 - 0.6]; }, atGate = far => { const q = gateAt(); return me.y < 3 && Math.abs(q[0]) < far * 0.8 && q[1] > -1 && q[1] < far; };
    function toEgypt() { sound('playCardSlideSound'); through(() => { const p = C.toWorld(0, C.TOWER.r0 + 17, 0); me = C.walker(p[0], p[1], FRONT); cam.yaw = FRONT; ajar = 0; visit('openEgyptGame'); }); }
    function gate(add, dt) {
        const open = mode === 'play' && atGate(24) ? 1 : 0; if (open && ajar < 0.02) sound('playCardPlaceSound'); ajar += (open - ajar) * near(open ? 2.6 : 1.6, dt); const y = FRONT + Math.PI, a = 1.8 * smooth(0, 1, ajar);
        [-1, 1].forEach(c => { const f = forms['leaf' + c], x = c * 7, z = 1.05; if (f) add(f.mesh, [GATE[0], 9, GATE[1]], 16, [GATE[0] + x * Math.cos(y) - z * Math.sin(y), 0, GATE[1] + x * Math.sin(y) + z * Math.cos(y), y - c * a], undefined, f.faces); });
        if (mode === 'play' && !passing && ajar > 0.6) { const q = gateAt(); if (me.y < 3 && Math.abs(q[0]) < 5.5 && q[1] < 3.2) toEgypt(); }
    }
    // Le monde de Pessah dans le Chemin : la carte s'ouvre à sa hauteur.
    function toPath() { visit('openPath'); setTimeout(() => { const w = document.querySelector('#screen-path [data-world="pessah"]'); if (w) w.scrollIntoView({ block: 'start' }); }, 350); }
    const door = (name, label) => (typeof window[name] === 'function' ? button('mg-btn', label, () => visit(name)) : null);

    // --- Ce que l'on a devant soi ---------------------------------------------------------------------------------------------------------------------------------------
    // L'indice : une colonne de lumière sur ce qu'il reste à trouver, puis sur l'endroit du geste final.
    function target() {
        const id = questOf(here);
        if (id) return quests[id].done ? null : Q.goal(id, quests[id], me, world.leap);
        if (here !== 0 || search.burnt) return null;
        const n = C.nearest(search, me), F = C.NISAN.fire; return n ? C.toWorld(0, n.hamets.u, n.hamets.v) : C.toWorld(0, F.u, F.v);
    }
    function hint() { if (!target()) return; hintUntil = clock + 9; told = null; noteKey = ''; say('hint', box => box.append(document.createTextNode(T('hint')))); }
    function burn() { search.burnt = true; burnAt = clock; sound('playVictorySound'); buzz(20); noteKey = ''; count(); save(); }
    function count() {
        if (!ui.count) return; const id = questOf(here), n = id ? quests[id].got.length : search.found.length, of = id ? Q.QUESTS[id].items.length : C.HAMETS.length;
        ui.count.hidden = aboard || finished(here) || !(id || here === 0); ui.count.textContent = T(id ? 'count_' + id : 'count', { n, total: of });
    }
    // Le geste final d'un mois.
    const FINAL_SOUND = { Sivan: 'playSinaiThunder', Elul: 'playShofarSound', Adar: 'playTambourineSound', Heshvan: 'playThunderSound' };
    function finish(id) {
        quests[id].done = true; doneAt[id] = clock; hintUntil = -1; told = null; sound(FINAL_SOUND[id] || 'playVictorySound'); buzz(20); noteKey = ''; count(); save();
        if (id === 'Sivan') { sound('playShofarSound', { volume: 0.5 }); setTimeout(() => sound('playVictorySound'), 8600); }
        if (id === 'Adar') [0.25, 0.5, 0.75, 1].forEach(s => setTimeout(() => sound('playTambourineSound'), s * 1000));
        if (S.AFTER[id] && !after[id]) jobs.push(() => { after[id] = make(S.AFTER[id](), C.axisOf(rank(id))); });
    }
    function again(p) { const id = questOf(p); if (id) { quests[id] = Q.fresh(); delete doneAt[id]; if (after[id]) { engine.release(after[id].mesh); delete after[id]; } } else { search = C.search(); burnAt = -99; } noteKey = ''; told = null; count(); save(); }
    function omerText(n) { const p = C.omerParts(n), w = p.weeks ? T(p.weeks > 1 ? 'weeks' : 'week', { n: p.weeks }) : '', d = p.days ? T(p.days > 1 ? 'days' : 'day', { n: p.days }) : ''; return w && d ? T('and', { a: w, b: d }) : w || d; }
    let foundAt = -99, saidAt = 0, notedAt = 0;
    // Une quête : on ramasse ou l'on lit ce que l'on touche, puis vient le geste final. Rend vrai si elle a quelque chose à dire.
    function quest(p) {
        const id = questOf(p), q = Q.QUESTS[id], s = quests[id], at = p === 'adar2' ? [-99, -99] : C.toLocal(rank(id), me.x, me.z), n = Q.touch(id, s, at), all = () => T(id === 'Adar' && world.leap ? 'all_Adar_leap' : 'all_' + id);
        if (n && n.state === 'new') {
            Q.take(s, n.item); hintUntil = -1; sound('playCorrectSound', 1 + s.got.length * 0.04); buzz(12); count(); save(); noteKey = '';
            const full = Q.ready(id, s); told = { key: 'got' + id + n.item.id, until: clock + (q.told ? 7 : full ? 6 : 3), fill: q.told ? card(T('item_' + id + '_' + n.item.id), '', T('says_' + id + '_' + n.item.id), full ? all() : '') : box => box.append(document.createTextNode(full ? all() : T('found_' + id, { n: q.items.length - s.got.length }))) };
        }
        if (n && n.state === 'known' && q.told) { say('got' + id + n.item.id, card(T('item_' + id + '_' + n.item.id), '', T('says_' + id + '_' + n.item.id), Q.ready(id, s) && !s.done ? all() : '')); return true; }
        if (n && n.state === 'wait') { say('wait' + id + s.got.length, box => box.append(document.createTextNode(T('order_' + id, { n: s.got.length + 1 })))); return true; }
        if (told && clock < told.until) { say(told.key, told.fill); return true; }
        told = null; if (clock < hintUntil - 5) return true;
        const m = p === 'adar2' ? { open: 'openPourim' } : C.MONTHS[p];
        if (Q.atEnd(id, me, world.leap)) { const go2 = Q.ready(id, s); say('end' + id + go2 + s.done, card(T('end_' + id), '', T((s.done ? 'done_' : go2 ? 'ready_' : 'wait_') + id), '', s.done ? [q.open ? door(q.open, T('to_end_' + id)) : m.open && door(m.open, T('open_' + monthId(p))), button('mg-btn is-quiet', T('again'), () => again(p))] : [go2 ? button('mg-btn', T('act_' + id), () => finish(id)) : button('mg-btn', T('give_hint'), hint)])); return true; }
        if (p === 'adar2') return false;
        const here2 = Q.placeAt(id, at);
        if (here2) { say(id + here2[0], card(T('at_' + here2[0]), '', T('text_' + here2[0]), '', [here2[4] && door(here2[4], T('to_' + here2[0]))])); return true; }
        // La couronne d'Adar, quand la fête est au balcon.
        if (id === 'Adar' && world.leap && Math.hypot(at[0] - q.end[0], at[1] - q.end[1]) < q.end[2]) { say('leap', card(T('end_Adar'), '', T('leap_Adar'))); return true; }
        return false;
    }
    function notice() {
        const p = placeNow();
        if (p !== here) {
            here = p; saidAt = clock;
            if (ui.where) { ui.where.replaceChildren(); if (p === 'tower' || p === 'plaza') ui.where.append(el('span', '', T(p === 'tower' ? 'tower' : 'plaza'))); else ui.where.append(hebrew(monthHe(p)), el('span', '', T('name_' + monthId(p)))); }
            count();
        }
        if (aboard) return rideNote();
        if (here === 0 && mode === 'play') {
            const h = C.pick(search, me);
            if (h) { foundAt = clock; hintUntil = -1; sound('playCorrectSound', 1 + search.found.length * 0.04); buzz(12); count(); save(); noteKey = ''; say('found' + h.id, box => box.append(document.createTextNode(C.complete(search) ? T('all_found') : T('found', { n: C.HAMETS.length - search.found.length })))); }
        }
        if (clock - foundAt < (C.complete(search) ? 6 : 3) || clock < hintUntil - 5) return;
        const day = C.omerAt(me);
        if (day === 50) return say('chavouot', card(T('shavuot'), 'שבועות', T(total() === 12 ? 'year_done' : 'text_shavuot')));
        if (day) return say('omer' + day, card(T('omer', { n: day }), 'ספירת העומר', omerText(day)));
        // La montée de Tichri, puis le sommet.
        const feast = C.feastOf(C.tishriAt(me)), top = C.summitAt(me);
        if (climbDays()) return;
        if (feast) return say('tishri' + feast, card(T('tishri_' + feast), '', T('text_' + feast)));
        if (thirdRamp()) return;
        if (C.onThird(me)) return say('third', card(T('at_third'), '', T('text_third')));
        if (top) return say(top, card(T('at_' + top), 'שבת', T('text_' + top)));
        if (atGate(20)) return say('egypt', card(T('at_egypt'), 'מצרים', T('text_egypt'), '', [button('mg-btn', T('enter_egypt'), toEgypt)]));
        if (p === 'tower' || p === 'plaza') return Math.hypot(me.x, me.z) < C.TOWER.r1 + 32 ? say('tower', card(T('tower'), '', T(total() === 12 ? 'year_done' : 'text_tower'))) : say('', null);
        if (p === TISHRI && tenDays()) return;
        if (questOf(p) && quest(p)) return;
        const at = C.lookAt(me);
        if (at === 'fire') { const ready = C.complete(search) && !search.burnt; return say('fire' + ready + search.burnt, card(T('at_fire'), '', T(search.burnt ? 'text_burnt' : ready ? 'text_ready' : 'text_fire'), '', [ready && button('mg-btn', T('burn'), burn), search.burnt && button('mg-btn', T('to_path'), toPath), search.burnt && button('mg-btn is-quiet', T('again'), () => again(0))])); }
        if (at) return say(at, card(T('at_' + at), at === 'sea' || at === 'door' ? 'ים סוף' : at === 'basket' ? 'מצה' : '', T('text_' + at), '', [at === 'door' && door('openSeaGame', T('enter_sea')), at === 'basket' && button('mg-btn', T('to_path'), toPath), at === 'plate' && door('openPessah', T('to_pessah')), at === 'house' && !C.complete(search) && button('mg-btn', T('give_hint'), hint)]));
        // Au pied d'un arrêt du train.
        const stop = p === 'adar2' ? -1 : C.stopNear(me), halt = stop < 0 ? null : C.STOPS[stop].n;
        if (halt !== null && clock - saidAt > 4) return say('stop' + halt, card(paracha(halt), C.PARACHOT[halt].he, T('text_stop'), '', [button('mg-btn', T('ride_on'), () => board(stop))]));
        if (p !== 'adar2' && halt === null && clock - saidAt > 4 && C.byTrack(me)) { const k = C.nearestStop(C.angleAt(me.x, me.z)), n = C.STOPS[k].n; return say('track' + n, card(T('train'), '', T('text_track', { name: paracha(n) }), '', [button('mg-btn', T('ride_on'), () => board(k))])); }
        // La phrase du mois : à l'arrivée seulement.
        const m = p === 'adar2' ? { open: 'openPourim' } : C.MONTHS[p];
        if (clock - saidAt > 10) return say('', null);
        say('month' + p + finished(p), card(T('name_' + monthId(p)), monthHe(p), T(questOf(p) && finished(p) ? 'done_' + questOf(p) : p === 0 && finished(0) ? 'text_burnt' : 'month_' + monthId(p)), '', [m.open && door(m.open, T('open_' + monthId(p)))]));
    }

    // --- Le personnage et la caméra ---------------------------------------------------------------------------------------------------------------------------------------
    function walk(dt) {
        const k = (a, b) => (keys[a] || keys[b] ? 1 : 0), x = stick[0] + k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), y = stick[1] + k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW'), l = Math.max(1, Math.hypot(x, y));
        // Dans le train : on ne marche pas. Le train avance, et la vue tourne avec lui ; les flèches regardent à gauche et à droite.
        const was = rail.a; if (forms.engine && (aboard || !calm())) C.ride(rail, dt);
        if (aboard) { seated(); cam.yaw += turnTo(was, rail.a) + (mode === 'play' ? x * 1.5 * dt : 0); jump = false; gait = 0; return; }
        const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), f = -y / l, r = x / l;
        const dir = mode === 'play' && !passing ? [s * f + c * r, -c * f + s * r] : [0, 0];
        world.step(me, dir, dt, jump); jump = false;
        // En courant, les pas s'allongent plus qu'ils ne se pressent.
        const pace = me.moved / dt / C.RUN; stride += me.moved * mix(1.75, 1.12, smooth(0.4, 1, pace));
        gait += ((me.landed ? Math.min(0.68, pace * 1.05) : 0.35) - gait) * near(10, dt);
        if (Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))) < 0.4) CROSSING.forEach((q, k) => { const p = crossing(q); world.nudge(me, p[0], p[1], 1.5); });
        folk().forEach(q => { if (Math.abs(q[1] - me.x) < 2 && Math.abs(q[2] - me.z) < 2) world.nudge(me, q[1], q[2], 1.4); });
        // La caméra revient doucement derrière le personnage, sauf si l'on vient de la tourner.
        if (me.moved && clock - dragged > 1.1) cam.yaw += Math.sin(turnTo(cam.yaw, me.yaw)) * near(1.25, dt);
    }
    // --- Le Sinaï ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Avant le don : l'orage, la montagne en feu qui tremble, et le chofar « de plus en plus fort » (Chemot 19:16-19), à chaque parole trouvée. Au don : la lumière descend, puis tout s'apaise et la montagne fleurit.
    const PEAK = C.SINAI, SIVAN = C.MONTHS.findIndex(m => m.id === 'Sivan'), peak = C.toWorld(SIVAN, PEAK.u, PEAK.v);
    const given = () => (quests.Sivan.done ? clock - doneAt.Sivan : -1);
    // Est-on chez lui ? De 0 (un autre mois) à 1.
    const inMonth = i => smooth(0.33, 0.2, Math.abs(turnTo(C.axisOf(i), C.angleAt(me.x, me.z)))) * smooth(165, 205, Math.hypot(me.x, me.z));
    const inside = i => smooth(C.SECTOR / 2, C.SECTOR / 2 - 0.08, Math.abs(turnTo(C.axisOf(i), C.angleAt(me.x, me.z)))) * smooth(165, 205, Math.hypot(me.x, me.z));   // rien au-delà du bord : deux mois voisins ne jouent jamais ensemble
    function sinaiState() { const u = given(), on = u < 0; return { burn: on ? 1 : 1.25 - 0.95 * smooth(7, 14, u), cloud: on ? 1 : 1 - 0.45 * smooth(8, 15, u), column: on ? 0 : smooth(0, 2.5, u) * (1 - 0.8 * smooth(9, 16, u)), wave: on ? 0 : u / 7, storm: on ? 1 : 1 - smooth(3, 12, u), shake: on ? 0.55 : 1.4 * (1 - smooth(1.5, 5, u)), halo: on ? 0.4 : 1.15 - 0.75 * smooth(9, 16, u) }; }
    // Le 9 Av : le Beth Hamikdach brûle tant que la quête n'est pas finie. Après le geste final, le feu retombe, puis la fumée se dissipe et les murs redeviennent clairs.
    const AV = C.MONTHS.findIndex(m => m.id === 'Av'), house = C.toWorld(AV, 392, 0), porch = C.toWorld(AV, 348, 0), vines = C.toWorld(AV, Q.VINES.u, Q.VINES.v);
    function blazeState() { const u = quests.Av.done ? clock - doneAt.Av : -1; return u < 0 ? { burn: 1, smoke: 1, soot: 1 } : { burn: 1 - smooth(0, 5, u), smoke: 1 - smooth(1, 9, u), soot: 1 - smooth(2, 10, u) }; }
    const quake = () => (mode === 'play' && here === SIVAN ? sinaiState().shake * smooth(130, 55, Math.hypot(me.x - peak[0], me.z - peak[1])) : 0);
    function thunderstorm(st) {
        if (here !== SIVAN) sound('stopSinaiThunder', 1.2);
        if (here !== SIVAN && nextHorn > clock) { nextHorn = 0; sound('stopShofarSound', 1.2); }      // on quitte le mois : le chofar du Sinaï s'éteint
        if (mode !== 'play' || here !== SIVAN || passing || document.hidden) return;
        const d = Math.hypot(me.x - peak[0], me.z - peak[1]), close = smooth(220, 55, d);
        if (st.storm > 0.6 && clock > nextBolt) {
            const seed = Math.floor(clock * 10); bolt = { at: clock, seed }; nextBolt = clock + 2.4 + 3.2 * (Math.sin(seed * 12.9) * 0.5 + 0.5); const mine = canvas;
            setTimeout(() => { if (canvas === mine && running && here === SIVAN) sound('playSinaiThunder', 0.25 + 0.3 * close); }, 200 + d * 3);
        }
        // Le chofar : sans arrêt pendant l'orage, de plus en plus fort (Chemot 19:19) ; une fois la Torah donnée, quand on revient près de la montagne, avec un silence entre deux sonneries.
        const u = given(), storm = u < 0;
        if (clock > nextHorn && (storm || (u > 12 && close > 0.4))) {
            nextHorn = clock + (storm ? 15.5 : 24); sound('playShofarSound', { call: 'gedola', volume: storm ? Math.min(0.95, 0.65 + 0.06 * quests.Sivan.got.length) : 0.65 });
            if (storm) SinaiGame.whoosh(7, 0.05 + 0.07 * close, 45, 170);
        }
        if (frames % 6 === 0 && (storm || u > 12)) sound('levelShofarSound', 0.3 + 0.7 * close);
    }

    // Adar : la musique, du mois entier jusqu'au balcon d'Adar II, et les canons à confettis, chacun son tour.
    const ADAR = C.MONTHS.findIndex(m => m.id === 'Adar'), shots = Q.CANNONS.map(p => C.toWorld(ADAR, p[0], p[1])); let pops = [], nextPop = 1, popped = 0;
    function revel() {
        pops = pops.filter(p => clock - p.at < S.BURST);
        const there = mode !== 'play' || document.hidden ? 0 : here === 'adar2' ? 1 : C.thirdAt(me) === 'pourim' ? 0.8 : inside(ADAR); if (frames % 6 === 0 || !there) sound('playAdarBand', passing ? there * 0.3 : there);
        if (there < 0.3 || passing || clock < nextPop) return;
        const two = here === 'adar2' ? Q.CANNONS2 : shots, w = two[popped % two.length], d = Math.hypot(w[0] - me.x, w[1] - me.z); popped++; nextPop = clock + (calm() ? 7 : 2.8);
        pops.push({ x: w[0], y: C.ground(w[0], w[1]) + Q.CANNON_MOUTH, z: w[1], at: clock, seed: popped, much: calm() ? 0.25 : 1 }); sound('playConfettiSound', smooth(150, 10, d));
    }

    // Éloul : « Adon HaSeli'hot », dans tout le mois ; plus bas quand le chofar sonne.
    const ELUL = C.MONTHS.findIndex(m => m.id === 'Elul');
    function selihot() { const there = mode !== 'play' || document.hidden ? 0 : inMonth(ELUL); if (frames % 6 === 0 || !there) sound('playElulBand', passing || (quests.Elul.done && clock - doneAt.Elul < 8.6) ? there * 0.3 : there); }

    // Tichri : les dix jours de techouva. Chaque case où l'on passe allume ses deux lampes ; quand les dix brûlent, le chofar sonne, comme à la fin de Kippour.
    const TISHRI = C.MONTHS.findIndex(m => m.id === 'Tishri'), lit = {}; let lastLit = 0;
    function tenDays() {
        const n = C.dayAt(C.toLocal(TISHRI, me.x, me.z)); if (!n || me.y > 3) return false;
        if (!lit[n]) { lit[n] = clock + 0.01; lastLit = n; const all = Object.keys(lit).length === 10; sound('playCorrectSound', 1 + n * 0.05); buzz(12); if (all) sound('playShofarSound', { call: 'gedola' }); }
        const all = Object.keys(lit).length === 10; say('ten' + n + all, card(T('ten_' + n), '', T('ten_text_' + n), all ? T('ten_all') : '', [n === 10 && door('openKippurGame', T('to_kippour'))])); return true;
    }
    // Les dix mêmes cases, sur la tour, entre Roch Hachana et Kippour : elles s'allument à mesure que l'on monte.
    const climbed = {}; let lastClimb = 0;
    function climbDays() {
        const n = C.climbAt(me); if (!n) return false;
        if (!climbed[n]) { climbed[n] = clock + 0.01; lastClimb = n; sound('playCorrectSound', 1 + n * 0.05); buzz(12); if (Object.keys(climbed).length === 10) sound('playShofarSound', { call: 'gedola' }); }
        const all = Object.keys(climbed).length === 10; say('climb' + n + all, card(T('ten_' + n), '', T('ten_text_' + n), all ? T('ten_all') : '', [n === 10 && door('openKippurGame', T('to_kippour'))])); return true;
    }
    function climbLamps(out) {
        if (Math.hypot(me.x, me.z) > C.TOWER.r1 || me.y < C.TOWER.top - 6 || me.y > C.TOWER.high + 6) return;
        for (let n = 1; n <= 10; n++) if (climbed[n]) C.climbLamps(n).forEach(p => out.candles.push([p[0], p[1], p[2], 1.2 * smooth(0, 0.5, clock - climbed[n])]));
    }
    // La troisième rampe de la tour : chaque 'hanoukia s'allume quand on arrive devant elle. La nouvelle lumière d'abord, puis les autres, une à une ; le chamach brûle déjà.
    const nights = {};
    function thirdRamp() {
        const n = C.thirdAt(me); if (!n) return false;
        if (n === 'pourim') return say('pourim3', card(T('at_pourim3'), 'פורים', T('text_pourim3'))), true;
        if (!nights[n]) { nights[n] = clock + 0.01; sound('playCorrectSound', 1 + n * 0.06); buzz(12); if (n === 8 && Object.keys(nights).length === 8) setTimeout(() => { if (running) sound('playVictorySound'); }, 2200); }
        say('night' + n, card(n === 1 ? T('night_1') : T('night_n', { n }), '', T('text_night_' + n))); return true;
    }
    function nightLamps(out) {
        if (Math.hypot(me.x, me.z) > C.TOWER.r1 || me.y < C.TOWER.high - 6) return;
        for (let n = 1; n <= 8; n++) { const on = nights[n], list = C.nightFlames(n); list.forEach((p, k) => { const last = k === n, z = last ? 1 : on ? smooth(0, 0.4, clock - on - 0.2 - k * 0.22) : 0; if (z > 0) out.candles.push([p[0], p[1], p[2], (last ? 0.44 : 0.5) * z]); }); }
        if (C.thirdAt(me) === 'pourim' && !calm()) { const a = C.third(0.82), y = C.rampY3(a - C.TOWER.start); out.party = { x: Math.sin(a) * 47, y, z: -Math.cos(a) * 47, much: 0.8 }; }
    }
    function dayLamps(out) {
        if (Math.abs(turnTo(C.axisOf(TISHRI), C.angleAt(me.x, me.z))) > 0.6) return;
        C.DAYS.forEach((d, k) => { const w = C.toWorld(TISHRI, d.u, d.v), on = lit[k + 1]; if (on) [-1, 1].forEach(c => { const p = C.toWorld(TISHRI, d.u - c * C.DAY.lamp * Math.sin(d.yaw), d.v + c * C.DAY.lamp * Math.cos(d.yaw)); out.candles.push([p[0], 2.4, p[1], 1.5 * smooth(0, 0.5, clock - on)]); }); else if (Math.hypot(w[0] - me.x, w[1] - me.z) < 30) out.marks.push([w[0], 0.9, w[1], 0.6]); });
    }

    // Les airs des fêtes : Souccot dans la soucca et tout autour, celle du mois de Tichri comme celle de la tour (entre elle et les danseurs de Sim'hat Torah, le plus proche des deux airs), « Avinou Malkénou » sur les dix cases, 'Hanouka dans tout Kislev, Pessah dans tout Nissan, le ruisseau et les oiseaux dans tout Chevat, Lag BaOmer auprès du feu, l'Hatikva auprès du drapeau d'Israël, « We want Mashiach now » auprès du portrait du Rabbi, « Chalom Alé'hem » au sommet de la tour, Sim'hat Torah auprès du Séfer.
    let dayStep = -9, songNear = false, tableNear = false, woodsNear = false, sederNear = false;
    function airs() {
        const on = mode === 'play' && !document.hidden && here !== 'adar2', hut = C.toLocal(TISHRI, me.x, me.z), blaze = C.toWorld(1, 240, 0), flag = C.toWorld(1, C.FLAG.u, C.FLAG.v), low = passing ? 0.3 : 1;
        const TAMUZ = rank('Tamuz'), portrait = C.toWorld(TAMUZ, C.HILOULA.u, C.HILOULA.v), near3 = mode === 'play' && here === TAMUZ; if (near3 !== songNear) { songNear = near3; sound('loadMashiachSong', near3); }
        // La forêt de Chevat : chargée un peu avant d'entrer dans le mois, entendue dans toute la zone.
        const SHEVAT = rank('Shevat'), near4 = mode === 'play' && Math.hypot(me.x, me.z) > 150 && Math.abs(turnTo(C.axisOf(SHEVAT), C.angleAt(me.x, me.z))) < C.SECTOR / 2 + 0.12; if (near4 !== woodsNear) { woodsNear = near4; sound('loadForestSound', near4); }
        const near5 = mode === 'play' && Math.hypot(me.x, me.z) > 120 && Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))) < C.SECTOR / 2 + 0.12; if (near5 !== sederNear) { sederNear = near5; sound('loadNichtanaSong', near5); }
        // « Chalom Alé'hem » : chargé dès la fin de la dernière rampe, il commence quand on arrive au sommet.
        const atTop = on && !!C.summitAt(me), close = mode === 'play' && (atTop || C.onThird(me) && C.rampAngle(me.x, me.z) > 3); if (close !== tableNear) { tableNear = close; sound('loadShalomSong', close); }
        if (on && (me.y < 3 && C.dayAt(hut) || C.climbAt(me))) dayStep = clock;   // d'une case à l'autre, la musique ne se coupe pas
        const aroundHut = on && me.y < 5 && here === TISHRI ? C.nearSoucca(hut) : 0, dancing = on ? smooth(34, 14, Math.hypot(hut[0] - 406, hut[1])) : 0, inHut = on && C.hutAt(me) || (aroundHut >= dancing ? aroundHut : 0), blown = Object.keys(lit).length === 10 && clock - lit[lastLit] < 14 || Object.keys(climbed).length === 10 && clock - climbed[lastClimb] < 14 ? 0.25 : 1;
        const all = { playShalomBand: atTop ? 1 : 0, playSouccaBand: inHut, playSimhaBand: inHut ? 0 : dancing, playDaysBand: on && !inHut && clock - dayStep < 2 ? blown : 0, playKislevBand: on ? (C.thirdAt(me) > 0 ? 0.8 : inside(rank('Kislev'))) : 0, playNissanBand: on && near5 ? inside(0) : 0, playForestBand: on && near4 ? inside(SHEVAT) : 0, playIyarBand: on ? smooth(46, 18, Math.hypot(me.x - blaze[0], me.z - blaze[1])) : 0, playHatikvaBand: on ? smooth(38, 16, Math.hypot(me.x - flag[0], me.z - flag[1])) : 0, playMashiachBand: on && near3 ? smooth(38, 14, Math.hypot(me.x - portrait[0], me.z - portrait[1])) : 0 };
        Object.keys(all).forEach(name => { if (frames % 6 === 0 || !all[name]) sound(name, all[name] * low); });
    }

    // Le grondement du feu, plus fort quand on s'approche.
    let nextRoar = 1;
    function roar(fire) {
        if (mode !== 'play' || here !== AV || passing || document.hidden || fire.burn < 0.1 || clock < nextRoar) return;
        nextRoar = clock + 2.6; const close = smooth(150, 25, Math.hypot(me.x - porch[0], me.z - porch[1])) * fire.burn; SinaiGame.whoosh(4.2, 0.012 + 0.05 * close, 60, 260); SinaiGame.whoosh(3.4, 0.004 + 0.016 * close, 500, 1500);
    }

    // En Av, quand on regarde vers le Temple, l'image se relève aussi : on voit le toit en feu. En Iyar, de même devant le drapeau. De tout près, non. `lo`, `hi` : de quelle distance à quelle distance.
    const spinAt = C.toWorld(8, C.SEVIVON.u, C.SEVIVON.v), pole = C.toWorld(1, C.FLAG.u, C.FLAG.v + 6);
    function raised(p, lo, hi, much) { const x = p[0] - me.x, z = p[1] - me.z, d = Math.hypot(x, z) || 1; return much * smooth(0.55, 0.95, (Math.sin(cam.yaw) * x - Math.cos(cam.yaw) * z) / d) * smooth(lo, lo * 2, d) * smooth(hi, hi * 0.7, d) * smooth(-0.75, -0.3, cam.pitch) * smooth(0.45, 0, cam.pitch); }

    // La hauteur sous la caméra, socles et tables compris (elle n'entre pas dessous) ; le bord de la roue ne la gêne pas.
    const under = (x, z, y) => { const r = Math.hypot(x, z); if (world.solidAt(x, y, z)) return 99; if (r <= C.R.wall) return world.floorAt(x, z, y + 0.9); const h = world.heightAt(x, z); return h < 50 ? h : r < C.R.out ? 7 : -40; };
    function camera(dt) {
        const tall = canvas.clientHeight > canvas.clientWidth;
        if (spy) return spy(me);
        if (mode === 'title') {
            // Les mois passent au premier plan dans l'ordre de l'année : Nissan, Iyar, Sivan…
            const a = clock * 0.045 + 0.35, k = tall ? 1.55 : 1;
            return { eye: [Math.sin(a) * 640 * k, 300 * k + 16 * Math.sin(clock * 0.13), Math.cos(a) * 640 * k], target: [0, tall ? 70 : 34, 0], fov: 0.82, near: 2, shift: tall ? -0.18 : 0 };
        }
        const base = [me.x, me.y + (aboard ? 3.4 : 3.7), me.z], cp = Math.cos(cam.pitch), dir = [-Math.sin(cam.yaw) * cp, -Math.sin(cam.pitch), Math.cos(cam.yaw) * cp], want = Math.min(aboard ? 11 : tall ? 17 : 14, dir[1] < 0 ? 2.9 / -dir[1] : 99);   // le regard levé : la caméra se rapproche, sans descendre sous les pieds
        // Rien entre la caméra et le personnage : on avance le long du rayon tant que la voie est libre.
        let free = want;
        for (let k = 1; k <= 14; k++) { const d = want * k / 14, x = base[0] + dir[0] * d, z = base[2] + dir[2] * d; if (under(x, z, base[1] + dir[1] * d) > base[1] + dir[1] * d - 0.8 || (aboard && Math.hypot(x, z) > C.TRAIN.r + 4.2)) { free = Math.max(2.6, d - want / 14); break; } }
        if (!cam.ready) { cam.dist = free; cam.y = base[1]; cam.ready = true; }
        cam.dist += (free - cam.dist) * near(free < cam.dist ? 14 : 2.4, dt); cam.y += (base[1] - cam.y) * near(9, dt); base[1] = cam.y;
        const q = calm() ? 0 : quake() * 0.09; if (q) { base[0] += q * Math.sin(clock * 23 + 2); base[1] += q * Math.sin(clock * 29); }
        // Au sommet de la tour, quand on regarde vers la table, l'image se relève : le Séfer Torah, au-dessus, entre dans le cadre.
        const r = Math.hypot(me.x, me.z), look = C.summitAt(me) && r > 4 ? smooth(-0.1, 0.7, -(Math.sin(cam.yaw) * me.x - Math.cos(cam.yaw) * me.z) / r) * smooth(-0.75, -0.3, cam.pitch) * smooth(0.45, 0, cam.pitch) : here === AV ? raised(house, 30, 190, 1.5) : here === 1 ? raised(pole, 7, 95, 1.6) : 0;
        cam.lift += (look - cam.lift) * near(2, dt);
        return { eye: V.add(base, V.mul(dir, cam.dist)), target: V.add(base, [0, 0.5 + cam.lift * 0.2 * cam.dist, 0]), fov: (tall ? 1.12 : 0.94) + 0.2 * cam.lift, near: 0.4, shift: tall ? 0.16 : little() ? 0.2 : 0 };
    }

    // --- Une image ------------------------------------------------------------------------------------------------------------------------------------------------------------
    // Le détail d'un mois se fabrique morceau par morceau à l'approche, et se rend quand on est loin.
    const rank = id => C.MONTHS.findIndex(m => m.id === id), PIECES = [];
    Object.keys(S.NISAN).forEach(id => { if (!/^water/.test(id)) PIECES.push([id, 0, () => S.NISAN[id]()]); });   // la mer se voit de partout : elle reste
    Object.keys(S.NEAR).forEach(id => PIECES.push([id, rank(id.split(':')[0]), () => S.near(id)]));
    function stream() {
        const at = C.angleAt(me.x, me.z), r = Math.hypot(me.x, me.z), tower = r < C.TOWER.r1 + 2;
        PIECES.forEach(p => {
            const id = p[0], a = Math.abs(turnTo(C.axisOf(p[1]), at)), close2 = mode === 'title' || tower ? p[1] === 0 : a < 0.62 || (r < C.R.plaza && a < 0.75), far = mode !== 'title' && (tower ? p[1] !== 0 : a > 1.1);
            if (close2 && !detail[id]) { detail[id] = { wait: true }; jobs.push(() => { if (detail[id]) detail[id] = make(p[2](), C.axisOf(p[1]), id); }); }
            else if (far && detail[id] && detail[id].mesh) { engine.release(detail[id].mesh); delete detail[id]; }
        });
        if (jobs.length && frames % 2 === 0) jobs.shift()();
    }
    // En Chevat, on peut entrer dans le ruisseau : l'eau jaillit un peu sous les pas.
    function wade() {
        if (mode !== 'play' || !me.landed || me.y > 0.3 || C.monthAt(me.x, me.z) !== C.BROOK.i) return []; const p = C.toLocal(C.BROOK.i, me.x, me.z); if (C.brook(p[0], p[1])[0] > -0.2) return [];
        const out = [], go = me.moved ? 1 : 0.25; for (let k = 0; k < 9; k++) { const q = (clock * 2.1 + k * 0.618) % 1, a = k * 2.4 + Math.floor(clock * 2.1 + k * 0.618) * 1.3, r = 0.35 + q * 0.8; out.push([me.x + Math.cos(a) * r, C.BROOK.deep + 0.08 + go * 1.9 * q * (1 - q), me.z + Math.sin(a) * r, 0.16 + 0.22 * q, 1.1, 1.2, 1.25, 0.6 * go * (1 - q), 0, 0]); }
        return out;
    }
    // Les gens des mois que l'on voit de près : [forme, x, z, cap, pas, élan, taille].
    let seenFolk = [], folkFrame = -1;
    function folk() {
        if (folkFrame === frames) return seenFolk; folkFrame = frames; seenFolk = [];
        Object.keys(Q.FOLK).forEach(id => { if (!detail[id] || !detail[id].mesh) return; const i = rank(id), since = doneAt[id] === undefined ? 0 : Math.max(0.01, clock - Math.max(0, doneAt[id])); Q.FOLK[id].forEach(f => { const p = id === 'Adar' && f[1] === 'ring' && world.leap && since ? Q.balconyAt(f, since) : Q.folkAt(i, f, clock, f[1] === 'ring' ? since : 0); seenFolk.push([f[0], p[0], p[1], p[2], p[3] * 1.65, f[1] === 'seat' || f[1] === 'cheer' ? 0.14 : f[1] === 'line' || f[1] === 'dance' || f[1] === 'hora' || (f[1] === 'ring' && since) ? 0.42 : 0, p[4], p[5] || 0]); }); });
        return seenFolk;
    }
    // Envoie une forme : `turn`, le cap de son mois. On garde la boule qui la contient, pour savoir si elle est dans l'image.
    function make(m, turn, solid) {
        if (solid && !baked[solid]) { baked[solid] = true; world.bake(m, turn || 0); }
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.v.length; k += 14) for (let q = 0; q < 3; q++) { const v = m.v[k + q]; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
        const c = V.mix(lo, hi, 0.5), s = Math.sin(turn || 0), k = Math.cos(turn || 0);
        const flames = (m.flames || []).map(f => [f[0] * k - f[2] * s, f[1], f[0] * s + f[2] * k, f[3]]);
        return { flames, mesh: engine.upload(m), place: [0, 0, 0, turn || 0], center: [c[0] * k - c[2] * s, c[1], c[0] * s + c[2] * k], r: V.len(V.sub(hi, lo)) / 2, faces: m.i.length / 3 };
    }
    const drawn = { parts: 0, faces: 0 };
    function draw(ms) {
        const dt = clamp(ms / 1000, 0.001, 0.05); clock += dt; frames++;
        walk(dt); stream(); if (mode === 'play') { notice(); shrink(); }
        dark = clamp(dark + (passing ? 4 : -2.2) * dt, 0, 1);
        if (passing && dark >= 1) { const fn = passing; passing = null; fn(); if (!engine) return; }
        // Le temps qu'il fait : l'orage autour du Sinaï, le ciel gris quand la pluie est venue en 'Hechvan.
        const st = sinaiState(), rainy = quests.Heshvan.done && mode === 'play' ? inMonth(rank('Heshvan')) * smooth(0, 3, clock - doneAt.Heshvan) : 0, stormy = mode === 'play' ? inMonth(SIVAN) * st.storm : 0;
        const fire = blazeState(), smoky = mode === 'play' ? inMonth(AV) * fire.smoke * 0.85 * (1 - 0.85 * smooth(42, 20, Math.hypot(me.x - vines[0], me.z - vines[1]))) : 0; roar(fire); revel(); selihot(); airs();   // dans les vignes de Tou BéAv, le ciel s'éclaircit
        const snowy = mode === 'play' ? inMonth(rank('Tevet')) : 0;   // la neige de Tévet : un ciel blanc, un peu couvert
        gloom += (Math.max(stormy, rainy, smoky, snowy * 0.4) * 0.9 - gloom) * near(1.6, dt); if (gloom < 0.002) gloom = 0; ember += ((Math.max(stormy, smoky) > Math.max(rainy, snowy * 0.4) ? 1 : 0) - ember) * near(3, dt); thunderstorm(st);
        const flash = bolt && !calm() ? Math.max(0, 1 - (clock - bolt.at) / 0.4) : 0;
        const c = camera(dt), over = mode === 'title', L = S.light(gloom, ember, over), fwd = V.norm(V.sub(c.target, c.eye)), flat = Math.hypot(fwd[0], fwd[2]) || 1, size = over ? 480 : 74;
        const focus = over ? [0, 20, 0] : [me.x + fwd[0] / flat * 42, me.y, me.z + fwd[2] / flat * 42], grid = size / 16, center = focus.map(v => Math.round(v / grid) * grid), key = center.join();
        const shadows = over ? frames < 4 || frames % 6 === 0 : key !== snap || frames % 2 === 0; snap = key;
        const seen = Gl3d.frustum(c, canvas.clientWidth / Math.max(1, canvas.clientHeight)), parts = []; drawn.parts = drawn.faces = 0;
        const add = (f, at, r, place, pace, tris, bare) => { const shade = !bare && shadows && Math.hypot(at[0] - center[0], at[2] - center[2]) < r + size, inside = seen(at, r); if (!inside && !shade) return; parts.push({ mesh: f, place, gait: pace, noShadow: !shade, hidden: !inside }); drawn.parts++; drawn.faces += tris || 0; };
        fixed.concat(Object.keys(afar).filter(id => !(detail[id] && detail[id].mesh)).map(id => afar[id]), Object.values(detail), Object.values(after)).forEach(p => { if (p.mesh && p !== detail.mount) add(p.mesh, p.center, p.r, p.place, undefined, p.faces); });
        const living = (id, x, y, z, yaw, step, g, s) => { if (forms[id] && s > 0.05) add(forms[id].mesh, [x, y + 1.8, z], 3, [x, y, z, yaw], [step, g, s, 0], forms[id].faces); };
        const close2 = Math.abs(turnTo(C.axisOf(0), C.angleAt(me.x, me.z))) < 1 || over;
        if (detail.houses && detail.houses.mesh) {
            C.NISAN.palms.forEach((p, k) => { const w = C.toWorld(0, p[0], p[1]), y = C.ground(w[0], w[1]), f = forms['palm' + (1 + k % 2)]; add(f.mesh, [w[0], y + 7, w[1]], 10, [w[0], y, w[1], k * 1.3], [0, 0, 0.92 + (k % 3) * 0.1, 0], f.faces); });
            // Israël traverse la mer : ils entrent par la plage, et disparaissent dans la lumière de l'autre rive.
            if (close2) CROSSING.forEach((q, k) => { const w = crossing(q), u = w[2], s = (q[3] || 1) * smooth(311.9, 312.9, u) * smooth(410, 408.5, u); living(q[0], w[0], C.ground(w[0], w[1]), w[1], C.axisOf(0), u * 1.65 + k, 0.46, s); });
            C.HAMETS.forEach(h => { if (search.found.indexOf(h.id) >= 0 || over) return; const w = C.toWorld(0, h.u, h.v); add(forms.hamets.mesh, [w[0], C.ground(w[0], w[1]) + 0.5, w[1]], 2, [w[0], C.ground(w[0], w[1]) + 0.05, w[1], h.id * 2], [0, 0, 1.15, 0], forms.hamets.faces); });
        }
        steam = railway(add, living);
        // La toupie de 'Hanouka tourne sur sa pointe, tantôt plus vite, tantôt plus lentement : on a le temps de lire ses lettres.
        if (forms.sevivon && detail.Kislev && detail.Kislev.mesh) { const y = C.ground(spinAt[0], spinAt[1]) - 0.05; add(forms.sevivon.mesh, [spinAt[0], y + 7, spinAt[1]], 8, [spinAt[0], y, spinAt[1], C.axisOf(rank('Kislev')) + Math.PI + 0.35 + (calm() ? 0 : clock * 2.6 + 2.2 * Math.sin(clock * 0.5))], undefined, forms.sevivon.faces); }
        folk().forEach(q => { const d = Math.hypot(q[1] - c.eye[0], q[2] - c.eye[2]); if (d < 190) living(d > 26 ? q[0] + '~' : q[0], q[1], C.ground(q[1], q[2]) + q[7], q[2], q[3], q[4], q[5], q[6]); });
        // La 'hanoukia : une lumière de plus par fiole trouvée, de droite à gauche.
        const lamps = quests.Kislev.done ? 8 : quests.Kislev.got.length; wicks.forEach((w, k) => { wicks[k] += ((k >= 8 - lamps ? 1 : 0) - w) * near(3.5, dt); });
        const fx = effects(add, over), far = Math.hypot(c.eye[0] - peak[0], c.eye[2] - peak[1]), shake = calm() ? 0 : quake();
        if (detail.mount) add(detail.mount.mesh, detail.mount.center, detail.mount.r, [shake * 0.16 * Math.sin(clock * 37), shake * 0.12 * Math.sin(clock * 43 + 1), shake * 0.12 * Math.sin(clock * 31 + 2), detail.mount.place[3]], undefined, detail.mount.faces);
        const sinai = seen([peak[0], 60, peak[1]], 75) ? Object.assign({ much: smooth(420, 170, far), bolt: bolt && { age: clock - bolt.at, seed: bolt.seed } }, st) : null;
        const blaze = fire.smoke > 0.03 && seen([house[0], 60, house[1]], 95) ? { much: smooth(420, 190, Math.hypot(c.eye[0] - house[0], c.eye[2] - house[1])), burn: fire.burn, smoke: fire.smoke } : null, inAv = over ? 0 : inMonth(AV) * fire.burn, hope = over ? 0 : inMonth(AV) * (1 - fire.soot);   // `hope` : après le feu, une lumière douce sur la façade
        gate(add, dt); if (!engine) return;
        // Le Séfer Torah est en lévitation : il monte et descend lentement, et tourne sur lui-même, un tour en trois quarts de minute.
        if (forms.sefer) { const y = C.TOWER.scroll + (calm() ? 0 : 1.1 * Math.sin(clock * 0.7)); add(forms.sefer.mesh, [0, y, 0], forms.sefer.r + 1, [0, y, 0, C.axisOf(0) + Math.PI + (calm() ? 0 : clock * 0.14)], undefined, forms.sefer.faces); }
        const high = !over && C.summitAt(me) ? 1 : 0; summit += (high - summit) * near(2, dt);
        fx.snows.forEach(q => { if (forms.flakes) add(forms.flakes.mesh, [q[0], q[1] + q[3] / 2, q[2]], Math.hypot(q[4], q[3]), [q[0], q[1], q[2], q[3]], [q[5], 0, 0, q[4]], forms.flakes.faces, true); });
        fx.petals.forEach(q => { if (forms.petals) add(forms.petals.mesh, [q[0], q[1] + q[3] / 2, q[2]], Math.hypot(q[4], q[3]), [q[0], q[1], q[2], q[3]], [q[5], 0, 0, q[4]], forms.petals.faces, true); });
        fx.rains.forEach(q => { if (forms.drops) add(forms.drops.mesh, [q[0], q[1] + q[3] / 2, q[2]], Math.hypot(q[4], q[3]), [q[0], q[1], q[2], q[3]], [q[5], 0, 0, q[4]], forms.drops.faces, true); });
        if (!over && aboard) living(hero + 'Sit', me.x, me.y, me.z, me.yaw, 0, 0, C.SEAT.s); else if (!over) living(hero, me.x, me.y, me.z, me.yaw, stride, gait, 0.86);
        // Une lueur sur les morceaux tout proches ; avec un indice, une colonne de lumière sur le plus proche.
        const marks = fx.marks, goal = mode === 'play' && clock < hintUntil && target();
        if (goal) { const y = C.ground(goal[0], goal[1]); for (let k = 0; k < 7; k++) marks.push([goal[0], y + 1 + k * 5, goal[1], 2.6]); }
        if (mode === 'play' && here === 0) C.HAMETS.forEach(h => { if (search.found.indexOf(h.id) >= 0) return; const w = C.toWorld(0, h.u, h.v), d = Math.hypot(w[0] - me.x, w[1] - me.z); if (d < 24) marks.push([w[0], C.ground(w[0], w[1]) + 0.6, w[1], 0.75]); });
        const F = C.NISAN.fire, hearth = C.toWorld(0, F.u, F.v), fp = summit > 0.02 ? [0, C.TOWER.scroll - 10, 0] : fx.light || ((inAv > 0.05 || hope > 0.05) && [porch[0], 44, porch[1]]) || [hearth[0], 6, hearth[1]], heat = clamp(1 - (clock - burnAt) / 14, 0, 1), flick = 1 + 0.08 * Math.sin(clock * 11) + 0.05 * Math.sin(clock * 17.3);
        vp = engine.frame({
            ms, camera: c, parts, puffs: wade().concat(S.puffs(clock, { near: !!(detail.food && detail.food.mesh), burn: heat, marks, fires: fx.fires, candles: fx.candles, rain: fx.rain, clouds: fx.clouds, steam, party: fx.party, bursts: over ? [] : pops.map(p => ({ x: p.x, y: p.y, z: p.z, age: clock - p.at, seed: p.seed, much: p.much })), sinai, blaze, peak: summit })), shadows, light: { dir: L.sun, center, size, reach: over ? 900 : 260 },
            uniforms: { uSun: L.sun, uSunC: V.add(L.sunC, V.mul([1.5, 1.6, 2.1], flash * flash * gloom)), uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock, uNight: 0, uFog: over ? 0.0002 : 0.00046, uFireP: fp, uFireC: summit > 0.02 ? V.mul([15, 11.5, 6.6], summit) : hope > 0.05 && inAv <= 0.05 ? V.mul([34, 25, 14], hope) : V.mul([5, 2.2, 0.7], flick * (fx.light ? 0.5 : inAv > 0.05 ? 8 * inAv : 0.5 + heat)), uPillarC: [0, 0, 0], uLampP: [0, 0, 0], uAtlas: 2, uPhoto: 3,
                uStorm: gloom, uBurn: st.burn * flick, uChar: fire.soot, uBlaze: inAv > 0.05 ? 0.6 * inAv : Math.min(1, st.burn) * mix(0.35, 0.62, ember),
                // La grande clarté dans le ciel : au-dessus du Sinaï, ou, en Av, derrière le feu.
                uHalo: V.norm(V.sub(inAv > 0.05 ? [house[0], 52, house[1]] : [peak[0], PEAK.high + 26, peak[1]], c.eye)).concat(inAv > 0.05 ? 0.5 * inAv * flick : st.halo * (over ? 0 : inMonth(SIVAN))), uHaloC: inAv > 0.05 ? [2, 0.55, 0.14] : given() < 0 ? [2, 0.9, 0.32] : [1.8, 1.25, 0.62] },
            post: { cut: 1.2, uniforms: { uExposure: L.exp * (over ? 1.25 : 1) * (1 - dark), uBloom: 0.12, uFlash: 0.1 * flash * flash * gloom } }
        });
    }
    // Les huit bougies de la 'hanoukia, de gauche à droite : leur place, et si elles brûlent (0 à 1).
    const HOLDERS = [-32, -24, -16, -8, 8, 16, 24, 32], wicks = HOLDERS.map(() => 0);
    // Ce qui bouge dans les quêtes : les objets à trouver, les flammes, le grand feu, la pluie, la fête. `light` : la lumière qui éclaire les alentours.
    function effects(add, over) {
        const out = { marks: [], candles: [], fires: [], clouds: [], rains: [], snows: [], petals: [], rain: null, party: null, light: null }, put = (form, w, y, yaw, s) => { const f = forms[form]; if (f) add(f.mesh, [w[0], y + 1, w[1]], 3 * s, [w[0], y, w[1], yaw || 0], [0, 0, s, 0], f.faces); };
        // Les bougies posées dans le décor : le chamach, la table de Chabbat, la recherche du 'hamets…
        fixed.concat(Object.values(detail)).forEach(p => (p.flames || []).forEach(f => out.candles.push(f)));
        C.MONTHS.forEach((m, i) => { if (over && finished(i)) { const p = C.toWorld(i, 443, 0); for (let k = 0; k < 4; k++) out.marks.push([p[0], 12 + k * 9, p[1], 9 - k]); } });
        Object.keys(Q.QUESTS).forEach(id => {
            const q = Q.QUESTS[id], s = quests[id], i = rank(id), a = Math.abs(turnTo(C.axisOf(i), C.angleAt(me.x, me.z))), since = s.done ? clock - doneAt[id] : -1; if (a > 0.9 && !over) return;
            if (id === 'Tishri' && !over) dayLamps(out);
            if (id === 'Heshvan') [[-40, 384, 17], [34, 372, 20], [4, 244, 14], [-6, 404, 15]].forEach((n, k) => { const w = C.toWorld(i, n[1], n[0] + 6 * Math.sin(clock * 0.05 + k)); out.clouds.push([w[0], 44 + k * 2, w[1], n[2]]); if (a < 0.5 && !over) out.rains.push([w[0], C.ground(w[0], w[1]), w[1], 41 + k * 2, n[2] * 0.8, 0.45]); });
            // Tévet : il neige, dès que l'on arrive. De près autour de soi, plus large au loin ; vue des mois voisins, la neige tombe sur tout le mois.
            if (id === 'Tevet' && !over && mode === 'play') {
                const w = C.toWorld(i, 330, 0), much = inMonth(i); if (a < 0.6) out.snows.push([w[0], -3, w[1], 46, 84, 1]);
                if (much > 0.02) out.snows.push([me.x, me.y - 4, me.z, 22, 15, 0.75 * much], [me.x, me.y - 4, me.z, 38, 38, much]);
                if (a < 0.6) [[-50, 372, 19], [38, 384, 21], [-8, 330, 18], [54, 300, 16], [-44, 286, 16], [10, 240, 15]].forEach((n, k) => { const p = C.toWorld(i, n[1], n[0] + 6 * Math.sin(clock * 0.05 + k)); out.clouds.push([p[0], 47 + k % 3 * 2, p[1], n[2]]); });
            }
            // Chevat : des pétales tombent de l'amandier.
            if (id === 'Shevat' && !over && a < 0.5) { const w = C.toWorld(i, 366, 0); out.petals.push([w[0], C.ground(w[0], w[1]), w[1], 26, 24, calm() ? 0.25 : 1]); }
            // La table de Tou Bichvat : chaque espèce trouvée est déjà dans son plateau, sans attendre la fin de la quête (après, c'est `AFTER.Shevat`).
            if (id === 'Shevat' && !over && a < 0.6 && !after.Shevat) s.got.forEach(t => { const p = S.TABLE.place(t), w = C.toWorld(i, -p[2], p[0]); put(t, w, p[1], C.axisOf(i), S.TABLE.size); });
            if (!over) q.items.forEach(t => {
                const w = C.toWorld(i, t.u, t.v), y = C.ground(w[0], w[1]), got = s.got.indexOf(t.id) >= 0, d = Math.hypot(w[0] - me.x, w[1] - me.z); if (d > 170) return;
                if (q.kind === 'gather') { if (!got) { put(q.form === 'fruit' || !q.form ? t.id : q.form, w, y + 0.15 + 0.12 * Math.sin(clock * 2 + t.u), clock * 0.7 + t.u, 1.15); if (d < 26) out.marks.push([w[0], y + 0.6, w[1], 0.8]); } }
                else if (q.form === 'sprout') { if (got) put('sprout', w, y, t.v, since >= 0 ? 1.6 : 1); else if (d < 60) out.marks.push([w[0], y + 0.3, w[1], 0.8]); }
                else if (got) { out.candles.push([w[0], y + S.FLAME_AT[id], w[1], 1.6]); }
                else if (d < 30) out.marks.push([w[0], y + S.FLAME_AT[id], w[1], 0.55]);
            });
            // Kislev : une bougie par fiole. Elle prend d'un coup, un peu trop haut, puis se calme ; au geste final, une vague de lumière part de la nouvelle, à gauche, et va vers la droite.
            if (id === 'Kislev') wicks.forEach((on, k) => { if (on < 0.03) return; const w = C.toWorld(i, 368, HOLDERS[k]), wave = since < 0 ? 0 : Math.exp(-Math.pow((since - 0.4 - k * 0.45) / 0.4, 2)), full = since < 0 ? 1 : 1 + 0.35 * smooth(0, 4, since); out.candles.push([w[0], 36, w[1], 2.6 * on * (1 + 0.45 * Math.sin(on * Math.PI) + 0.4 * wave), full + wave]); });
            if (since < 0) return;
            const e = C.toWorld(i, q.end[0], q.end[1]), grow = smooth(0, 3, since);
            if (id === 'Iyar') { out.fires.push([e[0], 5, e[1], 3.4 * grow]); out.light = [e[0], 9, e[1]]; }
            if (id === 'Tamuz' || id === 'Av' || id === 'Tevet') { out.fires.push([e[0], 6.4, e[1], 0.8 * grow]); if (!over && id !== 'Av') out.light = [e[0], 9, e[1]]; }
            if (id === 'Heshvan' && here === i && !over) { out.rain = { x: me.x, z: me.z, much: grow }; out.rains.push([me.x, me.y - 3, me.z, 30, 24, grow], [me.x, me.y - 3, me.z, 42, 60, grow]); for (let k = 0; k < 7; k++) out.clouds.push([me.x + Math.sin(k * 0.9) * 62, 40 + (k % 3) * 4, me.z + Math.cos(k * 0.9) * 62, 21 * grow]); }
            if (id === 'Adar') { const z = Q.endOf(id, world.leap); if (since < 25 || !over) out.party = { x: z.x, z: z.z, much: since < 25 ? 1 : 0.35 }; }
        });
        if (!over) { climbLamps(out); nightLamps(out); }
        return out;
    }
    // Le train des parachiot : la locomotive, un wagon par livre, trois enfants assis sur les bancs, et la vapeur qui reste derrière elle. Quand les mouvements sont réduits, il attend à son arrêt.
    let rail = C.train(0), steam = [];
    function railway(add, living) {
        if (!forms.engine || !forms.wagon4) return [];
        const T = C.TRAIN, seat = (d, y, inward) => { const a = rail.a - d / T.r, r = T.r - (inward || 0); return [Math.sin(a) * r, y, -Math.cos(a) * r, a + Math.PI]; }, car = (f, d) => { const p = seat(d, T.y); add(f.mesh, [p[0], p[1] + 3, p[2]], 7, p, undefined, f.faces); };
        car(forms.engine, T.head); C.BOOKS.forEach((b, k) => car(forms['wagon' + k], T.head - 10.3 - (4 - k) * T.wagon));   // Béréchit en queue : du centre de la roue, les cinq livres se lisent de droite à gauche
        [[0, C.SEAT.front, 0.55], [2, C.SEAT.back, -0.5], [3, C.SEAT.front, 0.4]].forEach(q => { const p = seat(C.SEAT.first - q[0] * T.wagon + q[1], C.seatY(0.8), q[2]); living(Math.hypot(p[0] - me.x, p[2] - me.z) > 40 ? 'kidSit~' : 'kidSit', p[0], p[1], p[2], p[3] + Math.PI / 2, 0, 0, 0.8); });
        const out = [], n = 14, puff = 0.16 + Math.min(rail.v, 16) * 0.03; for (let k = 0; k < n; k++) { const q = (clock * 0.32 + k / n) % 1, p = seat(T.head + 3.6 - q * 3.1 * Math.min(rail.v, 16) * 0.8, T.y + 7.5 + q * 9); out.push([p[0], p[1], p[2], 0.7 + q * 2.6, puff * (1 - q) * Math.min(1, q * 9), k * 0.19]); }
        return out;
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
    function pause() { running = false; nextHorn = 0; sound('stopShofarSound'); sound('stopSinaiThunder'); ['Adar', 'Elul', 'Soucca', 'Simha', 'Days', 'Kislev', 'Nissan', 'Iyar', 'Hatikva', 'Shalom', 'Mashiach', 'Forest'].forEach(q => sound('play' + q + 'Band', 0)); songNear = tableNear = woodsNear = sederNear = false; sound('loadForestSound', false); sound('loadNichtanaSong', false); sound('loadShalomSong', false); sound('loadMashiachSong', false); }

    // --- Le montage ----------------------------------------------------------------------------------------------------------------------------------------------------------------
    function touch() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => { if (e.pointerId !== id || mode !== 'play') return; const h = Math.min(canvas.clientHeight, canvas.clientWidth), dx = (e.clientX - x) / h, dy = (e.clientY - y) / h; x = e.clientX; y = e.clientY; cam.yaw += dx * 3; cam.pitch = clamp(cam.pitch - dy * 2, -1.15, 0.8); dragged = clock; });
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
        close(); sound('loadShofarSound'); sound('loadSinaiThunder');
        root = node; onLeft = onLeave; leave = () => { back = null; burnAt = -99; close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas'); canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')) };
        root.replaceChildren(canvas, ui.layer, ui.veil);
        if (!wired) { wired = true; wire(node); }
        const mine = canvas; requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    function close() {
        if (!root) return;
        pause(); mode = 'title'; aboard = false; jobs = []; Object.keys(keys).forEach(k => { keys[k] = false; });
        const gl = engine && canvas.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null; fixed = []; afar = {}; detail = {}; after = {}; forms = {};
        if (lose) lose.loseContext();
        root.replaceChildren(); root = null;
    }
    // Les noms des mois, dessinés avec la police hébraïque de l'application, pour les plaques gravées ; dessous, la page du Séfer Torah, avec la police des sofrim.
    const fonts = () => { const set = document.fonts; return (set && set.load ? Promise.race([Promise.all([set.load('700 100px "Frank Ruhl Libre"', 'ניסן סְלִיחוֹת'), set.load('100px "' + S.PAGE.font + '"', 'בראשית').catch(() => {})]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => {}); };
    function atlas() {
        const A = S.ATLAS, sheet = document.createElement('canvas'), g = sheet.getContext('2d'); sheet.width = A.cols * A.w; sheet.height = A.high;
        g.fillStyle = '#000'; g.fillRect(0, 0, sheet.width, sheet.height); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.save(); g.scale(1, A.tall / A.h);
        S.NAMES.forEach((name, k) => {
            const x = (k % A.cols) * A.w, y = Math.floor(k / A.cols) * A.h; g.lineWidth = 3; g.strokeRect(x + 12, y + 12, A.w - 24, A.h - 24);
            let px = 128; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; const w = g.measureText(name).width; if (w > A.w - 70) { px = px * (A.w - 70) / w; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; }
            g.fillText(name, x + A.w / 2, y + A.h / 2 + px * 0.04);
        });
        g.restore(); S.PAGE.draw(g, A.rows * A.tall, sheet.width, A.page); S.PRAYER.draw(g, A.rows * A.tall + A.page, sheet.width, A.prayer);
        return sheet;
    }
    // Les photos des panneaux, chacune avec sa légende dessous, sur une seule image : à gauche le Rabbi de Loubavitch (le 3 Tamouz), à droite les quatre espèces (Tichri). Leurs places : `uv`, dans js/yearWheelCore.js. Si un fichier ne vient pas, la légende reste.
    const picture = src => new Promise(done => { const i = new Image(), end = ok => done(ok ? i : null); i.onload = () => end(true); i.onerror = () => end(false); setTimeout(end, 4000); i.src = src; }), pictures = () => Promise.all(['assets/portraits/rabbi_loubavitch.jpg', 'assets/images/quatre_especes.jpg'].map(picture));
    function photo(images) {
        const sheet = document.createElement('canvas'), g = sheet.getContext('2d'), w = 512, h = 768, low = 633, x = w, wide = 768, foot = 511; sheet.width = C.PHOTO.w; sheet.height = C.PHOTO.h;
        g.fillStyle = '#10182c'; g.fillRect(0, 0, w + wide, h); if (images[0]) g.drawImage(images[0], 0, 0, w, low); if (images[1]) g.drawImage(images[1], x, 0, wide, foot);
        g.fillStyle = '#e9c878'; g.fillRect(0, low, w, 4); g.fillRect(x, foot, wide, 5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        [['הרבי מליובאוויטש', 56, 46], ['ג׳ בתמוז', 46, 102]].forEach(q => { g.font = '700 ' + q[1] + 'px "Frank Ruhl Libre", serif'; g.fillText(q[0], w / 2, low + q[2]); });
        g.font = '700 92px "Frank Ruhl Libre", serif'; g.fillText('ארבעת המינים', x + wide / 2, foot + 74);
        // La banderole de Pessa'h (C.BANNER) : de la toile claire, un galon bleu et un filet d'or, les lettres en bleu.
        const top = 652, tall = h - top, mid = x + wide / 2; g.fillStyle = '#efe3c4'; g.fillRect(x, top, wide, tall); g.fillStyle = '#24508f'; g.fillRect(x, top + 4, wide, 8); g.fillRect(x, h - 12, wide, 8); g.fillStyle = '#c2912f'; g.fillRect(x, top + 15, wide, 3); g.fillRect(x, h - 18, wide, 3);
        g.fillStyle = '#1b3f78'; g.font = '700 82px "Frank Ruhl Libre", serif'; g.fillText('פסח כשר ושמח', mid, top + tall / 2 + 4);
        // La tour : l'enseigne de 'Hanouka (C.HANOUKA), argent sur bleu nuit, et la Méguila (C.MEGUILA).
        g.fillStyle = '#16305f'; g.fillRect(0, h, C.PHOTO.w, 128); g.strokeStyle = '#d9dde6'; g.lineWidth = 4; g.strokeRect(12, h + 14, 376, 100); g.fillStyle = '#eef1f7'; g.font = '700 88px "Frank Ruhl Libre", serif'; g.fillText('חנוכה', 200, h + 68);
        S.MEGUILA.draw(g, h + 128, C.PHOTO.w, 256);
        // Les noms des parachiot, sur la couleur de leur livre (js/yearWheelTrain.js).
        const N = C.CELL_NAME; C.PARACHOT.forEach((p, n) => {
            const x = n % 5 * N.w, y = N.top + Math.floor(n / 5) * N.h; g.fillStyle = C.BOOKS[p.book].color; g.fillRect(x, y, N.w, N.h); g.strokeStyle = '#e9c878'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, N.w - 12, N.h - 12);
            let px = 62; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; const w2 = g.measureText(p.he).width; if (w2 > N.w - 34) { px *= (N.w - 34) / w2; g.font = '700 ' + px + 'px "Frank Ruhl Libre", serif'; } g.fillStyle = '#fff6dc'; g.fillText(p.he, x + N.w / 2, y + N.h / 2 + px * 0.05);
        });
        return sheet;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        const mine = canvas, node = root;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); if (mode === 'play') back = { me, search, yaw: cam.yaw, train: aboard && rail }; });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(node, onLeft); });
        const date = hebrewToday(), leap = HebrewCalendarCore.leap ? HebrewCalendarCore.leap(date.year) : !!date.leap; today = C.placeOfDate(date); world = C.world(leap);
        baked = {}; const keep = (f, turn, solid) => () => fixed.push(make(f(), turn, solid)), work = [keep(S.clouds), keep(S.plaza), keep(() => S.balcony(leap), 0, 'balcony')];
        for (let i = 0; i < 12; i++) { const a = C.axisOf(i); work.push(keep(() => S.month(i), a, 'month' + i), keep(() => S.rimPart(i), a), keep(() => S.gate(i), C.axisOf(i - 0.5), 'gate' + i)); }
        // Les murs et les garde-corps de la tour sont dans YearWheelCore ; ses objets se lisent sur les formes.
        Object.keys(S.TOWER).forEach(id => work.push(keep(S.TOWER[id], 0, id === 'base' ? '' : 'tower-' + id)));
        Object.keys(S.FAR).forEach(id => work.push(() => { afar[id] = make(S.FAR[id](), C.axisOf(rank(id.split(':')[0]))); }));
        ['water1', 'water2'].forEach(id => work.push(() => { detail[id] = make(S.NISAN[id](), C.axisOf(0)); }));
        Object.keys(S.PEOPLE).forEach(id => work.push(() => { const m = S.PEOPLE[id](); forms[id] = make(m); forms[id + '~'] = make(S.thin(m, 0.12)); }));
        [1, 2].forEach(n => work.push(() => { const m = S.palm(n)(); forms['palm' + n] = make(m); C.NISAN.palms.forEach((p, k) => { if (1 + k % 2 !== n) return; const w = C.toWorld(0, p[0], p[1]); world.bake(m, 0, [w[0], C.ground(w[0], w[1]), w[1]]); }); }));
        work.push(() => { forms.sefer = make(S.sefer()); [-1, 1].forEach(c => { forms['leaf' + c] = make(S.leaf(c)); }); }, () => { forms.hamets = make(S.hamets()); }, () => { forms.sevivon = make(S.sevivon()); world.bake(S.spun(), 0, [spinAt[0], C.ground(spinAt[0], spinAt[1]), spinAt[1]]); }, () => { forms.drops = make(S.drops(1600)); }, () => { forms.flakes = make(S.flakes(2200)); }, () => { forms.petals = make(S.flakes(320, [1, 0.72, 0.79], 2.1)); }, () => { detail.mount = make(S.mount(), C.axisOf(SIVAN)); });
        Object.keys(S.ITEMS).forEach(id => work.push(() => { forms[id] = make(S.ITEMS[id]()); }));
        restore(); if (back) search = back.search; Object.keys(S.AFTER).forEach(id => { if (quests[id].done) work.push(() => { after[id] = make(S.AFTER[id](), C.axisOf(rank(id))); }); });
        for (let i = 0; i < 12; i++) work.push(keep(S.TRAIN.rails, C.axisOf(i))); C.TRAIN.open.forEach(i => work.push(keep(() => S.TRAIN.stops(i), C.axisOf(i)))); work.push(() => { forms.engine = make(S.TRAIN.engine()); }, () => { ['boy', 'girl', 'kid'].forEach(id => { const m = S.TRAIN.sit(S.PEOPLE[id](), id === 'girl'); forms[id + 'Sit'] = make(m); if (id === 'kid') forms['kidSit~'] = make(S.thin(m, 0.12)); }); }); C.BOOKS.forEach((b, k) => work.push(() => { forms['wagon' + k] = make(S.TRAIN.wagon(k)); }));
        const next = () => {
            if (canvas !== mine) return;
            const start = performance.now(); while (work.length && performance.now() - start < 24) work.shift()();
            if (work.length) { setTimeout(next, 0); return; }
            clock = 0; frames = 0; foundAt = hintUntil = -99; saidAt = 0; dark = 1; passing = null; told = null; if (burnAt > 0) burnAt = -99; Object.keys(doneAt).forEach(id => { doneAt[id] = -99; }); [lit, climbed, nights].forEach(all => Object.keys(all).forEach(n => { all[n] = -99; })); bolt = null; pops = []; nextPop = 1; nextBolt = 2; nextHorn = nextRoar = 1; gloom = summit = 0;
            cam = { yaw: 0, pitch: -0.2, dist: 14, y: 0, ready: false, lift: 0 }; me = C.entry(today); rail = C.train(C.firstStop(today === 'adar2' ? 11 : today)); ui.ready = true; touch();
            if (back) { me = back.me; search = back.search; cam.yaw = back.yaw; if (back.train) { rail = back.train; aboard = true; } back = null; play(); } else showTitle();
            resume(); const veil = ui.veil; setTimeout(() => veil.classList.add('is-off'), 150);
        };
        Promise.all([pictures(), fonts()]).then(got => { if (canvas !== mine) return; engine.texture(atlas()); engine.texture(photo(got[0]), true); next(); });
    }

    // `debug` sert aux essais : avancer d'une image à la fois, aller quelque part, regarder l'état.
    return { open, close, atlas, fonts, debug: { train: k => (rail = C.train(k)), board, alight, rail: () => rail, spy: f => { spy = f; }, draw, arrive, pause, resume, keys, showTitle, put: (u, v, yaw, i) => { const p = C.toWorld(i || 0, u, v); me = C.walker(p[0], p[1], C.axisOf(i || 0) + (yaw || 0)); me.y = world.floorAt(p[0], p[1], 14); cam.yaw = me.yaw; cam.ready = false; }, at: (x, z, yaw) => { me = C.walker(x, z, yaw); me.y = world.floorAt(x, z, 60); cam.yaw = yaw; cam.ready = false; }, look: p => { cam.pitch = p; dragged = clock + 99; }, all: () => { search.found = C.HAMETS.map(h => h.id); count(); }, reset: () => { C.MONTHS.forEach((m, i) => again(i)); }, all2: id => { quests[id].got = Q.QUESTS[id].items.map(i => i.id); count(); }, finish, info: () => ({ mode, bolt, gloom, quests, after: Object.keys(after), me, cam, clock, here, search, drawn, detail: Object.keys(detail).filter(k => detail[k].mesh), quality: engine && engine.quality, running }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js), ou par l'adresse index.html#roue (js/app/home.js).
function openYearWheel(fromScreen) {
    showScreen('screen-yearwheel', 'forward');
    YearWheel.open(document.getElementById('screen-yearwheel'), () => gamesBackTo(fromScreen || 'screen-main'));
}
