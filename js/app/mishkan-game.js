// =========================================================================
// === « BÂTIS LE MICHKAN » : LE JEU EN 3D (onglet « Jouer ») ===
// =========================================================================
// Les étapes et les règles sont dans js/mishkanGameCore.js, les formes et la lumière dans js/mishkanGameScene.js, le rendu dans js/gl3d.js. Ici : les panneaux, la caméra, le
// toucher, la boucle d'animation et la visite. Tout est monté dans un seul élément à l'ouverture (`open`), et démonté en sortant (`close`) : la mémoire de la carte graphique est rendue.
// Les textes : ui/fr.json (mishkangame) pour les boutons, js/mishkanGameCore.js pour les étapes ; en anglais, ui/en.js et ui/en-jeux.js (mishkanGame).
const MishkanGame = (function () {
    'use strict';
    const C = MishkanGameCore, S = MishkanGameScene, V = Gl3d.V;
    const rad = d => d * Math.PI / 180;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const EYE = 3.3;          // la hauteur des yeux pendant la visite : un peu plus d'un mètre cinquante

    let root, canvas, engine, land, camp, meshes = {};
    let ui = {};
    let mode = 'title';       // 'title', 'play', 'end', 'visit'
    let game = null;
    let clock = 0, last = 0, running = false;
    let builtAt = {};         // étape → moment de la pose
    let cloud = 1, cloudGoal = 1, night = 0, nightGoal = 0, exposure = 1, flash = 0;
    let shift = 0;            // l'image remonte quand un panneau occupe le bas de l'écran
    let cam = { eye: [120, 26, 70], target: [45, 4, 25], fov: 42 }, goal = null, camSpeed = 1.6;
    // Montrer au lieu d'expliquer : la pièce choisie trop tôt qui tombe ou repart (`trial`), la silhouette dorée de la bonne (`guide`), la main des premiers pas (`novice`), et la photo de chaque pièce.
    let trial = null, guide = false, novice = false;
    const pictures = {};
    let turn = [0, 0];        // le regard ajouté par le doigt, pendant la construction
    let spotNodes = [], dust = [], vp = null, shadowUntil = 1;
    let walker = { x: 114, z: 25, yaw: 0, pitch: 0, step: 0 }, sky = '';   // `sky` : la vue du ciel, sur 'camp' ou sur 'michkan' ('' : on marche)
    let quarters = [], forms = {}, shadeAt = [50, 25];   // les campements envoyés à la carte graphique, les formes des habitants, et le milieu de la zone des ombres
    // La visite de Kippour : `at` (où l'on est, ou null), `since` (depuis quand l'encens brûle), `dark` (le noir du passage de la parokhet), `go` (ce qui suit ce noir).
    let inner = { at: false, since: -1, dark: 0, go: null }, panMesh = null;
    let stick = [0, 0];
    let body = GameHeroCore.body(), frames = 0;   // le garçon ou la fille que l'on incarne pendant la visite (js/app/game-hero.js)
    const keys = {};

    const T = (key, vars) => t('mishkangame.' + key, vars);
    function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
    function button(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function hebrew(text, tag) { const n = el(tag || 'span', 'mg-he', text); n.lang = 'he'; n.dir = 'rtl'; return n; }
    function sound(name, arg) { try { if (typeof window[name] === 'function') window[name](arg); } catch (e) { /* le jeu continue sans son */ } }
    function buzz(ms) { if (typeof triggerHaptic === 'function') triggerHaptic(ms > 30 ? 'error' : 'light'); }   // suit le réglage des vibrations
    const built = id => (builtAt[id] === undefined ? -1 : clock - builtAt[id]);

    // --- Les panneaux ---------------------------------------------------------------------------------------------------------------------------------
    function layer(...nodes) { ui.layer.replaceChildren(...nodes); }
    function clearSpots() { spotNodes.forEach(s => s.node.remove()); spotNodes = []; }

    function showTitle() {
        mode = 'title';
        game = null;
        trial = null; guide = false;
        clearSpots();
        C.STEPS.forEach(s => { builtAt[s.id] = clock - 99; });
        cloud = cloudGoal = 1; nightGoal = 0; shadowUntil = clock + 1;
        const box = el('div', 'mg-title');
        box.append(hebrew('מִשְׁכָּן', 'p'), el('h1', '', T('title')), el('p', '', T('subtitle')));
        box.append(button('mg-btn mg-go', T('start'), start));
        // Le personnage ne sert qu'à la visite : il se choisit à côté d'elle.
        const row = el('div', 'mg-row mg-later');
        row.append(button('mg-icon', T('visit'), () => { wide(); visit(); }), GameHero.picker());
        box.append(row);
        const top = el('div', 'mg-top');
        top.append(button('mg-icon mg-quit', T('quit'), () => leave()));
        layer(top, box);
    }

    // Plein écran et paysage là où le téléphone l'accepte (Android) ; ailleurs, on invite à le tourner.
    function wide() {
        const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return;   // l'application est déjà en plein écran
        if (!touch || !document.documentElement.requestFullscreen) return;
        document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
    }

    function start() {
        wide();
        mode = 'play';
        game = C.createGame();
        trial = null; guide = false;
        novice = !progressStore().games.mishkangame;   // jusqu'à la première partie finie
        builtAt = {};
        dust = [];
        cloud = cloudGoal = 0; nightGoal = 0; shadowUntil = clock + 1;
        view(S.VIEWS.start);
        ask();
    }

    function topBar(right) {
        const top = el('div', 'mg-top');
        top.append(button('mg-icon mg-quit', T('quit'), showTitle));
        if (game && mode === 'play') {
            const steps = el('div', 'mg-steps');
            steps.setAttribute('role', 'img');
            steps.setAttribute('aria-label', T('step_aria', { n: Math.min(game.i + 1, C.STEPS.length), total: C.STEPS.length }));
            C.STEPS.forEach((s, k) => { const r = game.results[k]; steps.append(el('i', r ? (r.right ? 'is-right' : 'is-late') : k === game.i ? 'is-now' : '')); });
            top.append(steps, el('b', '', (Math.min(game.i + 1, C.STEPS.length)) + ' / ' + C.STEPS.length));
        } else { const gap = el('span'); gap.style.flex = '1'; top.append(gap); }
        (right || []).forEach(b => top.append(b));
        return top;
    }

    function ask(note) {
        const s = C.current(game);
        const bottom = el('div', 'mg-bottom');
        const question = el('p', 'mg-ask' + (note ? ' is-wrong' : ''), note || (game.i ? T('ask_next') : T('ask_first')));
        question.setAttribute('role', 'status');
        bottom.append(question);
        if (game.phase === 'choose') {
            const cards = el('div', 'mg-cards');
            cards.style.gridTemplateColumns = 'repeat(' + game.choices.length + ', minmax(0, 1fr))';
            game.choices.forEach(id => { const c = C.step(id), b = button('mg-card has-picture', '', () => pick(id)), name = el('span', '', c.name); name.prepend(hebrew(c.he)); b.append(picture(id), name); cards.append(b); if (novice && !game.i && id === s.id) b.append(hand()); });
            bottom.append(cards);
        } else if (!note) question.textContent = s.ask;
        layer(topBar(), bottom);
    }

    function pick(id) {
        const s = C.current(game), r = C.choose(game, id);
        if (r === 'wrong') { const kind = C.trial(game, id); sound('playWrongSound'); buzz(40); view(S.VIEWS[id].show, 3.2); attempt(id, kind, 0.7); ask(T(kind === 'there' ? 'already' : 'not_yet', { hint: s.hint })); }
        else if (r === 'place') { trial = null; guide = false; sound('playCardSlideSound'); view(S.VIEWS[id].place); ask(); spots(); }
        else if (r === 'built') put(id);
    }
    function spots() {
        clearSpots();
        game.spots.forEach(p => { const node = button('mg-spot', p.label, () => where(p.id)); node.style.visibility = 'hidden'; root.append(node); spotNodes.push({ node, spot: p }); });
        // La première fois, la main va d'un endroit à l'autre : elle dit de toucher, pas lequel.
        if (!novice || game.results.some(r => C.step(r.id).spots)) return;
        const mine = spotNodes, h = hand();
        const tap = k => { if (spotNodes !== mine) return; mine[k % mine.length].node.append(h); later(() => tap(k + 1), 1800); };
        tap(0);
    }
    function where(spotId) {
        const s = C.current(game), r = C.place(game, spotId);
        if (r === 'wrong') { sound('playWrongSound'); buzz(40); attempt(s.id, 'back', 0, s.spots.find(p => p.id === spotId)); spots(); ask(s.where); }
        else if (r === 'built') { clearSpots(); put(s.id); }
    }

    // La pièce choisie trop tôt arrive quand même (`wait` : le temps que la caméra la rejoigne), puis tombe ou repart. `spot` : au mauvais endroit.
    function attempt(id, kind, wait, spot) {
        const p = C.PLACES[id];
        trial = { id, kind, at: clock + wait, dx: spot && p ? spot.x - p.x : 0, dz: spot && p ? spot.z - p.z : 0 };
        guide = false;
        shadowUntil = clock + wait + 3.2;
        if (kind === 'fall') later(() => { if (trial && trial.id === id) sound('playArcadeSfx', 'drop'); }, (wait + 1.2) * 1000);
    }
    // Les formes de l'essai à cet instant ; une fois fini, la silhouette de la bonne pièce prend la suite.
    function trialParts() {
        const s = trial, t = clock - s.at, over = s.kind === 'fall' ? 2.9 : s.kind === 'there' ? 1.4 : 2.1;
        if (t > over) { trial = null; guide = true; if (game.phase === 'choose') view(S.VIEWS[C.current(game).id].show, 2.2); return []; }
        if (t < 0 || s.kind === 'there') return [];
        if (s.kind === 'fall') return meshes[s.id].map(p => ({ mesh: p.mesh, t, mode: s.id === 'planks' ? 4 : 5 }));
        const down = Math.max(0, 1 - t / 0.5), up = Math.max(0, t - 1.2), shake = t > 0.5 && t < 1.2 ? 0.14 * Math.sin(t * 34) : 0;
        return meshes[s.id].map(p => ({ mesh: p.mesh, t: 99, place: [s.dx + shake, 7 * down * down + 14 * up * up, s.dz, 0], gait: [0, 0, 1, 0] }));
    }
    // La main qui montre quoi toucher.
    function hand() {
        const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
        svg.setAttribute('viewBox', '4 5 18 19'); svg.setAttribute('class', 'mg-hand'); svg.setAttribute('aria-hidden', 'true');
        path.setAttribute('d', 'M18.84 15.87l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z');
        svg.append(path);
        return svg;
    }
    // La photo d'une pièce, prise une fois avec le moteur du jeu : rien à télécharger, et elle suit les formes. L'image suivante de la boucle recouvre aussitôt la prise de vue.
    function picture(id) {
        if (pictures[id]) return pictures[id];
        const W = 330, H = 220, out = el('canvas', 'mg-picture'), v = S.PICTURES[id], L = S.light(0), w = canvas.clientWidth, h = canvas.clientHeight, cut = Math.min(w / W, h / H);
        out.width = W; out.height = H; out.setAttribute('aria-hidden', 'true');
        if (!w || !h || engine.lost()) return out;
        const built = x => (x === id ? 99 : -1), size = Math.max(9, V.len(V.sub(v[0], v[1])) * 0.6);
        engine.frame({
            ms: 0, camera: { eye: v[0], target: v[1], fov: 2 * Math.atan(Math.tan(rad(v[2]) / 2) * h / (H * cut)), near: 0.2 }, shadows: true,
            parts: meshes[id].map(p => ({ mesh: p.mesh, t: 99 })).concat({ mesh: land, t: 9, far: true }), puffs: S.puffs({ time: 3, built, cloud: 0, high: 0, dust: [], incense: -1 }),
            light: { dir: L.sun, center: v[1], size },
            uniforms: { uSun: L.sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: 3, uNight: 0, uWind: 1, uFog: 0.00036, uRoof: 0, uDoor: 1, uRoom: [20, 50], uLampP: [34, 3.3, 27.4], uLampC: [0, 0, 0], uFireP: [C.PLACES.altar.x, 4.6, C.PLACES.altar.z], uFireC: id === 'altar' ? [9, 3.9, 1.1] : [0, 0, 0], uSigns: 2, uPillarP: [32, 30, 25], uPillarC: [0, 0, 0] },
            post: { cut: 1.1, uniforms: { uExposure: 0.8, uBloom: 0.16, uFlash: 0 } }
        });
        const k = canvas.width / w, pen = out.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(canvas, (w - W * cut) / 2 * k, (h - H * cut) / 2 * k, W * cut * k, H * cut * k, 0, 0, W, H);
        shadowUntil = Math.max(shadowUntil, clock + 0.1);   // la prise de vue a pris la place des ombres
        return (pictures[id] = out);
    }

    // La pièce arrive : la caméra s'approche, la poussière se lève, puis on lit ce que c'est.
    function put(id) {
        const s = C.step(id), time = S.PARTS[id].time;
        trial = null; guide = false;
        builtAt[id] = clock;
        shadowUntil = clock + time + 0.6;
        view(S.VIEWS[id].show);
        S.dustOf(id).forEach((d, k) => dust.push({ x: d.x, y: 0.3, z: d.z, dx: Math.sin(k * 2.4) * 1.2, dz: Math.cos(k * 2.4) * 1.2, born: clock + d.delay, size: 1.3, seed: (k * 0.137) % 1 }));
        const knocks = { sockets: 8, planks: 14, bars: 5, pillars: 8, altar: 1, laver: 1, ark: 2, table: 4, goldAltar: 1, menorah: 1, court: 6 }[id] || 0;
        for (let k = 0; k < knocks; k++) later(() => { sound('playArcadeSfx', 'drop'); if (k % 3 === 0) buzz(12); }, 450 + k * (time - 1) * 1000 / Math.max(1, knocks));
        if (!knocks) sound('playCardSlideSound');
        later(() => sound('playCorrectSound', 1 + game.i * 0.04), 200);
        if (id === 'menorah') later(() => sound('playCorrectSound', 1.6), 1700);
        const card = el('div', 'mg-info'), head = el('div', 'mg-info-head');
        head.append(el('h2', '', s.name), hebrew(s.he));
        const end = game.i === C.STEPS.length - 1;
        // Une seule phrase ; le reste, et le verset, pour qui veut en savoir plus.
        const line = el('p', '', s.short + ' '), more = button('mg-more', T('more'), () => { line.textContent = s.text; head.append(el('small', '', s.ref)); });
        line.append(more);
        const go = button('mg-btn', end ? T('watch') : T('continue'), () => { C.next(game); turn = [0, 0]; if (game.phase === 'done') finish(); else ask(); });
        if (novice && !game.i) later(() => go.append(hand()), time * 1000);
        card.append(head, line, go);
        const bottom = el('div', 'mg-bottom');
        bottom.append(card);
        layer(topBar(), bottom);
    }
    let turnSkipped = false;   // « Continuer comme ça » : on ne redemande pas jusqu'à la fermeture de l'application
    const timers = new Set();
    function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (mode === 'play') fn(); }, ms); timers.add(id); }

    // Exode 40:34 : la nuée descend sur la Tente. Puis la nuit, où elle devient feu (40:38).
    function finish() {
        mode = 'end';
        view(S.VIEWS.end, 0.7);
        cloudGoal = 1;
        sound('playVictorySound');
        layer(topBar());
        const gain = progressRecord('mishkangame', C.found(game) * 100, C.STEPS.length * 100);
        setTimeout(() => {
            if (mode !== 'end') return;
            const box = el('div', 'mg-verse'), row = el('div', 'mg-row');
            const n = C.found(game);
            box.append(hebrew(C.END.he, 'p'), el('p', '', T('verse', { text: C.END.text, ref: C.END.ref })), el('p', '', T(n > 1 ? 'found_many' : 'found_one', { n: n, total: C.STEPS.length })));
            if (gain) box.append(el('p', 'mg-gain', gain));
            row.append(button('mg-btn', T('visit'), visit), nightButton('mg-btn is-quiet'), button('mg-btn is-quiet', T('replay'), start));
            box.append(row);
            const bottom = el('div', 'mg-bottom');
            bottom.append(box);
            layer(topBar(), bottom);
        }, 3800);
    }
    function nightButton(cls) {
        const label = () => (nightGoal ? T('day') : T('night'));
        const b = button(cls, label(), () => { nightGoal = nightGoal ? 0 : 1; shadowUntil = clock + 6; b.textContent = label(); });
        return b;
    }

    // --- La visite ---------------------------------------------------------------------------------------------------------------------------------------
    function visit() {
        mode = 'visit';
        cloudGoal = 1;
        sky = '';
        clearSpots();
        inner = { at: false, since: -1, dark: 0, go: null };
        stick = [0, 0];
        walker = { x: 114, z: 25, yaw: 0, pitch: 0.04, step: 0 };
        body = GameHeroCore.body(facing());
        const pad = el('div', 'mg-stick'), knob = el('i');
        pad.append(knob);
        pad.setAttribute('aria-hidden', 'true');
        const move = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); stick = [x / l, y / l]; knob.style.transform = 'translate(' + stick[0] * 38 + 'px,' + stick[1] * 38 + 'px)'; };
        pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
        pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
        ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { stick = [0, 0]; knob.style.transform = ''; }));
        ui.up = button('mg-icon', T('sky'), () => fly(sky ? '' : 'camp'));
        ui.pad = pad;
        // Vu du ciel : tout le camp, ou le Michkan de plus près.
        ui.look = el('div', 'sg-toggle mg-look');
        ui.look.hidden = true;
        ['camp', 'michkan'].forEach(id => { const b = button('', T('sky_' + id), () => fly(id)); b.dataset.look = id; ui.look.append(b); });
        const bottom = ui.bottom = el('div', 'mg-bottom');
        ui.note = el('div', 'mg-visit-note');
        ui.note.setAttribute('role', 'status');
        ui.noteKey = '';
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        ui.hint = coarse ? T('hint_touch') : T('hint_keys');
        ui.note.textContent = ui.hint;
        bottom.append(ui.look, ui.note);
        layer(topBar([ui.up, nightButton('mg-icon')]), bottom);
        ui.eye = GameHero.eyeButton();
        ui.layer.append(pad, ui.eye);
        pad.style.pointerEvents = 'auto';
    }

    // Monter au-dessus du camp ou du Michkan (`to`), ou redescendre ('').
    function fly(to) {
        sky = to;
        stick = [0, 0];
        clearSpots();
        ui.up.textContent = to ? T('down') : T('sky');
        ui.pad.hidden = !!to;
        ui.look.hidden = !to;
        ui.look.querySelectorAll('button').forEach(b => { b.classList.toggle('is-on', b.dataset.look === to); b.setAttribute('aria-pressed', String(b.dataset.look === to)); });
        ui.bottom.classList.toggle('is-sky', !!to);
        ui.note.classList.remove('is-act');
        ui.noteKey = '';
        ui.note.hidden = to !== 'camp';
        if (to !== 'camp') return;
        ui.note.textContent = C.NOTES.sky;
        // Les noms, posés sur le camp : on en touche un pour s'y rendre.
        const label = (id, name, x, z, color) => {
            const node = button('mg-spot is-camp', name, () => goTo(id));
            if (color) { node.style.background = color; node.style.setProperty('color', MishkanCore.readableOn(color), 'important'); }
            node.style.visibility = 'hidden';
            root.insertBefore(node, ui.layer);
            spotNodes.push({ node, spot: { x, z }, flat: true });
        };
        C.CAMPS.forEach(c => { const q = c.at(0, c.tribe ? 46 : 27); label(c.id, campName(c), q.x, q.z, c.tribe && c.tribe.color); });
        label('michkan', T('michkan'), 50, 25);
    }
    const campName = c => c.name || (c.tribe || c.levite).fr;
    function goTo(id) {
        const d = C.campDoor(id);
        inner = { at: false, since: -1, dark: 0, go: null };
        Object.assign(walker, { x: d.x, z: d.z, yaw: d.yaw, pitch: id === 'moise' ? 0 : 0.1, step: 99 });
        body = GameHeroCore.body(facing());
        sound('playCardSlideSound');
        fly('');
    }
    // Ce qu'on lit dans un campement : la tribu et son drapeau en arrivant, puis les tentes, puis celle du prince, au fond.
    function campKey(c) { const d = c.local(walker).d; return c.id + (!c.tribe || d < 55 ? '' : d < 79 ? ':tents' : ':prince'); }
    function campNote(c, part) {
        const g = c.tribe || c.levite, title = el('b', '', campName(c)), lines = [];
        title.append(hebrew(g.he));
        if (part === 'tents') lines.push(C.NOTES.tents);
        else if (part === 'prince') lines.push(T('camp_prince', { name: c.prince }));
        else if (c.tribe) {
            lines.push(T('camp_count', { n: mknFmtInt(g.nb1) }) + ' ' + t('tools.mkn_tribe_text', { color: g.colorFr, sign: g.sign }));
            if (c.sheep.length > 6) lines.push(C.NOTES.flock);
        } else lines.push(C.NOTES[c.id] || T('camp_levites', { duty: g.duty }));
        const where = c.id === 'moise' || part ? [] : [el('small', '', t('tools.mkn_camp_' + c.side) + (c.head ? ' · ' + t('tools.mkn_banner_head') : ''))];
        ui.note.replaceChildren(title, ...where, ...lines.map(x => el('p', '', x)));
        ui.note.classList.remove('is-act');
    }

    function visitNote() {
        const inside = C.inHoly(walker), quarter = inner.at || inside ? null : C.campAt(walker);
        const key = inner.at ? (inner.since < 0 ? 'inner' : 'incense') : C.atVeil(walker) ? 'parokhet' : C.near(walker) || (inside ? 'holy' : walker.x > 104 && walker.step < 9 ? 'hint' : quarter ? campKey(quarter) : '');
        if (key === ui.noteKey) return;
        ui.noteKey = key;
        ui.note.hidden = !key;
        if (!key) return;
        if (key === 'hint') { ui.note.textContent = ui.hint; return; }
        if (quarter && key === campKey(quarter)) { campNote(quarter, key.split(':')[1]); return; }
        const s = key === 'ramp' ? C.RAMP : C.step(key), title = el('b', '', s ? s.name : inner.at ? T('holiest') : T('holy'));
        title.append(hebrew(s ? s.he : inner.at ? 'קֹדֶשׁ הַקֳּדָשִׁים' : 'הַקֹּדֶשׁ'));
        ui.note.replaceChildren(title, document.createTextNode(C.NOTES[key] || s.text));
        const act = { parokhet: [T('enter'), enterInner], inner: [T('incense'), burn], incense: [T('backward'), leaveInner] }[key];
        ui.note.classList.toggle('is-act', !!act);
        if (act) ui.note.append(button('mg-btn', act[0], act[1]));
    }
    // Le passage de la parokhet : un court moment de noir, le temps de la franchir.
    function through(fn) { if (inner.go) return; sound('playCardSlideSound'); stick = [0, 0]; inner.go = fn; }
    function stand(p, pitch) { walker.x = p.x; walker.z = p.z; walker.yaw = 0; walker.pitch = pitch; cam.eye = [p.x, EYE, p.z]; cam.target = [p.x - 10, EYE + pitch * 10, p.z]; }
    function enterInner() { through(() => { inner.at = true; inner.since = -1; stand(C.INNER.enter, canvas.clientHeight > canvas.clientWidth ? -0.42 : -0.2); }); }
    function burn() { inner.since = clock; sound('playArcadeSfx', 'drop'); buzz(12); }
    // Il ressort sans tourner le dos à l'arche (Yoma 52b-53a) : on se retrouve face à la parokhet.
    function leaveInner() { through(() => { inner.at = false; stand(C.INNER.out, 0); }); }

    // Le cap du regard, compté comme celui des personnages (0 vers le nord).
    const facing = () => Math.atan2(-Math.cos(walker.yaw), Math.sin(walker.yaw));
    // La vue choisie est gardée dans la Tente aussi (demande de Ruben). Dans le Saint des saints seulement, on voit par les yeux du cohen gadol.
    // Un enfant se voit donc dans le Saint, où seuls les cohanim entrent : À RELIRE PAR UN RAV.
    const within = () => inner.at || !!inner.go;
    const seeHero = () => mode === 'visit' && !GameHero.eyes() && !within();

    function walk(dt) {
        const side = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0);
        const ahead = (keys.ArrowUp || keys.KeyW || keys.KeyZ ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0);
        const fx = clamp(ahead - stick[1], -1, 1);
        // Le manche tourne un peu le regard : on se promène d'un seul pouce.
        walker.yaw += (side * 1.7 + stick[0] * Math.abs(stick[0]) * 1.5) * dt;
        const sx = stick[0] * 0.45, speed = (C.inHoly(walker) ? 3.6 : C.rampY(walker.x, walker.z) > 0 ? 5 : walker.x > -3 && walker.x < 103 && walker.z > -3 && walker.z < 53 ? 9 : 12) * dt;
        const c = Math.cos(walker.yaw), s = Math.sin(walker.yaw);
        const dx = (-c * fx + s * sx) * speed, dz = (-s * fx - c * sx) * speed;
        inner.dark = clamp(inner.dark + (inner.go ? dt : -dt) / 0.55, 0, 1);
        if (inner.go && inner.dark === 1) { const go = inner.go; inner.go = null; go(); visitNote(); return; }
        if (inner.go) return;
        const next = inner.at ? C.walkInner(walker, dx * 0.5, dz * 0.5) : C.walk(walker, dx, dz);
        if (next.out) leaveInner();
        walker.step += Math.hypot(next.x - walker.x, next.z - walker.z);
        GameHeroCore.step(body, next.x - walker.x, next.z - walker.z, dt, clock);
        walker.x = next.x; walker.z = next.z;
        visitNote();
    }

    // --- La caméra ----------------------------------------------------------------------------------------------------------------------------------------
    function view(v, speed) { goal = { eye: v[0], target: v[1], fov: v[2] }; camSpeed = speed || 1.6; turn = [0, 0]; }
    function camera(dt) {
        let g = goal, k = 1 - Math.exp(-dt * camSpeed);
        if (mode === 'title') { const a = clock * 0.05 + 0.55; g = { eye: [48 + Math.cos(a) * 92, 21 + 5 * Math.sin(clock * 0.09), 25 + Math.sin(a) * 74], target: [44, 8, 25], fov: 42 }; k = 1 - Math.exp(-dt * 1.2); }
        if (mode === 'visit') {
            if (sky === 'michkan') { g = { eye: [78, 88, 96], target: [48, 0, 24], fov: 44 }; k = 1 - Math.exp(-dt * 2); }
            // Tout le camp, le nord en haut comme sur le plan : la hauteur dépend de la forme de l'écran ; couché, le camp laisse la gauche aux panneaux.
            else if (sky) { const a = canvas.clientWidth / Math.max(1, canvas.clientHeight), tan = Math.tan(rad(22)) * clamp(1.6 / a, 1, 2.1), far = Math.max(300 / (tan * a), 262 / tan), x = a > 1 ? -20 : 50; g = { eye: [x, far * 0.95, 30 + far * 0.3], target: [x, 0, 30], fov: 44 }; k = 1 - Math.exp(-dt * 2); }
            else {
                const rise = C.rampY(walker.x, walker.z), y = EYE + rise + Math.sin(walker.step * 1.5) * 0.05;
                // En haut de la rampe, face au feu, le regard s'abaisse un peu : sinon il passerait par-dessus.
                const pitch = walker.pitch - 0.42 * clamp((rise - 1) / 1.7, 0, 1) * clamp(Math.sin(walker.yaw) * 2 - 0.8, 0, 1), cp = Math.cos(pitch), eye = [walker.x, y, walker.z];
                g = { eye, target: [eye[0] - Math.cos(walker.yaw) * cp * 10, y + Math.sin(pitch) * 10, eye[2] - Math.sin(walker.yaw) * cp * 10], fov: 62 };
                if (seeHero()) {
                    const p = pitch - 0.15, q = Math.cos(p);
                    g = GameHero.camera(body, [walker.x, rise + GameHeroCore.HEAD, walker.z], [-Math.cos(walker.yaw) * q, Math.sin(p), -Math.sin(walker.yaw) * q], canvas.clientHeight > canvas.clientWidth, (x, z) => C.clear(walker, x, z), C.top, dt);
                } else { body.dist = 0; body.ready = true; }
                k = V.len(V.sub(cam.eye, g.eye)) > 4 ? 1 - Math.exp(-dt * 3) : 1 - Math.exp(-dt * 22);
            }
        }
        cam.eye = V.mix(cam.eye, g.eye, k); cam.target = V.mix(cam.target, g.target, k); cam.fov += (g.fov - cam.fov) * k;
        // Le doigt : dehors, on tourne autour de la scène ; dedans, on tourne la tête.
        let eye = cam.eye, target = cam.target;
        if (mode === 'play' || mode === 'end') {
            const inside = C.inHoly({ x: eye[0], z: eye[2] }) || eye[1] < 7.5 && V.len(V.sub(eye, target)) < 24;
            const d = inside ? V.sub(target, eye) : V.sub(eye, target), c = Math.cos(turn[0]), s = Math.sin(turn[0]), q = [d[0] * c - d[2] * s, d[1] + turn[1] * V.len(d) * (inside ? 1 : -1), d[0] * s + d[2] * c];
            if (inside) target = V.add(eye, q); else { eye = V.add(target, q); eye[1] = Math.max(1.5, eye[1]); }
        }
        shift += ((mode === 'play' ? 0.24 : mode === 'end' ? 0.5 : sky === 'camp' && mode === 'visit' && canvas.clientHeight > canvas.clientWidth ? 0.2 : seeHero() && !sky ? GameHero.lift(canvas) : 0) - shift) * (1 - Math.exp(-dt * 2));
        const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
        const wideK = clamp(1.6 / aspect, 1, 2.1);
        return { eye, target, fov: 2 * Math.atan(Math.tan(rad(cam.fov) / 2) * wideK), near: 0.2, shift: shift };
    }

    // --- Une image -------------------------------------------------------------------------------------------------------------------------------------------
    const ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    function draw(ms) {
        const dt = Math.min(0.05, ms / 1000);
        clock += dt; frames++;
        // Pendant la page de titre, une photo toutes les quelques images : les cartes sont prêtes au premier choix.
        if (mode === 'title' && frames > 20 && frames % 4 === 0) { const next = C.STEPS.find(s => !pictures[s.id]); if (next) picture(next.id); }
        if (mode === 'visit' && !sky) walk(dt);
        const step = (v, g, s) => (v < g ? Math.min(g, v + dt * s) : Math.max(g, v - dt * s));
        cloud = step(cloud, cloudGoal, 0.17); night = step(night, nightGoal, 0.28);
        const c = camera(dt), L = S.light(ease(0, 1, night));
        const roof = built('tent') < 0 ? 0 : ease(0.4, 2, built('tent')), shut = built('massakh') < 0 ? 0 : ease(0.2, 1.8, built('massakh'));
        const lamps = built('menorah') < 0 ? 0 : ease(1.6, 3.2, built('menorah')), fire = built('altar') < 0 ? 0 : ease(1.6, 2.6, built('altar'));
        const flick = 1 + 0.05 * Math.sin(clock * 11) + 0.04 * Math.sin(clock * 17.3);
        const inside = roof * (C.inHoly({ x: c.eye[0], z: c.eye[2] }) && c.eye[1] < 10 ? 1 : 0);
        const veil = built('parokhet') > 1, west = inside > 0 && veil && c.eye[0] < 30;   // on est dans le Saint des saints
        const embers = inner.since < 0 ? 0.35 : 0.35 + 0.15 * ease(0, 2, clock - inner.since);
        const wanted = west ? 1.7 : inside ? 1.95 - 1.1 * lamps + 0.45 * shut : 0.7 + 0.9 * night;
        exposure += (wanted - exposure) * (1 - Math.exp(-dt * 1.8));
        const parts = [];
        Object.keys(meshes).forEach(id => { const t = built(id); if (t >= 0) meshes[id].forEach(p => parts.push({ mesh: p.mesh, t: t, mode: t > S.PARTS[id].time + 6 ? 0 : p.mode, fade: p.fade && mode === 'visit' && !sky ? 1 : 0 })); });
        if (mode === 'play' && trial) parts.push(...trialParts());
        if (mode === 'play' && guide && C.current(game)) meshes[C.current(game).id].forEach(p => parts.push({ mesh: p.mesh, t: 99, fade: 2, noShadow: true }));
        parts.push({ mesh: camp, t: 9, far: true }, { mesh: land, t: 9, far: true });
        // Le camp : ce qui est dans l'image, et, près de soi, les habitants. Les ombres suivent celui qui marche hors de la cour (par pas de seize coudées : on ne les recalcule qu'alors).
        const out = mode === 'visit' && !sky && !C.inHoly(walker) && (walker.x < -6 || walker.x > 116 || walker.z < -6 || walker.z > 56);
        const shade = out ? [Math.round((walker.x - Math.cos(walker.yaw) * 34) / 16) * 16, Math.round((walker.z - Math.sin(walker.yaw) * 34) / 16) * 16] : [50, 25];
        if (shade[0] !== shadeAt[0] || shade[1] !== shadeAt[1]) { shadeAt = shade; shadowUntil = Math.max(shadowUntil, clock + 0.02); }
        const seen = Gl3d.frustum(c, canvas.clientWidth / Math.max(1, canvas.clientHeight)), fires = [];
        let hearth = null;
        if (!inside) quarters.forEach(q => {
            const dx = q.mid.x - c.eye[0], dz = q.mid.z - c.eye[2], away = Math.hypot(dx, dz), vis = seen([q.mid.x, 5, q.mid.z], 80), shady = Math.hypot(q.mid.x - shade[0], q.mid.z - shade[1]) < 150;
            if (vis || shady) parts.push({ mesh: q.mesh, t: 9, hidden: !vis, far: !shady });
            if (q.camp.fire && vis && c.eye[1] < 60) { fires.push({ x: q.camp.fire.x, z: q.camp.fire.z, near: away < 90 }); }
            if (q.camp.fire && away < 75) hearth = q.camp.fire;
            if (away < 170 && c.eye[1] < 30) q.folk.forEach(p => { const v = seen([p.place[0], 1.5, p.place[2]], 2.5), d = Math.hypot(p.place[0] - c.eye[0], p.place[2] - c.eye[2]); if (v && d < 130 || d < 70) parts.push({ mesh: forms[p.form], t: 9, place: p.place, gait: p.gait, hidden: !v }); });
        });
        // Le garçon ou la fille, avec son ombre qui l'accompagne.
        const hero = seeHero() && (sky || V.len(V.sub(c.eye, [walker.x, C.rampY(walker.x, walker.z) + 2.6, walker.z])) > GameHeroCore.NEAR);
        if (hero) parts.push({ mesh: forms['hero_' + GameHero.who()], t: 9, place: [walker.x, C.rampY(walker.x, walker.z), walker.z, body.yaw], gait: [body.phase, 0, GameHeroCore.SIZE, body.legs] });
        if (hero !== body.drawn) { body.drawn = hero; shadowUntil = Math.max(shadowUntil, clock + 0.1); }
        const strolls = hero && clock - body.movedAt < 0.4 && frames % 2 === 0;
        if (ui.eye) ui.eye.hidden = !!sky || within();
        if (inner.at && inner.since >= 0) parts.push({ mesh: panMesh, t: 9 });
        dust = dust.filter(d => clock - d.born < 1.5);
        const puffs = S.puffs({ time: clock, built, cloud: inside ? 0 : cloud, high: 1 - ease(30, 75, c.eye[1]), dust, fires, incense: inner.at && inner.since >= 0 ? clock - inner.since : -1 });
        if (game && game.phase === 'place' && mode === 'play') game.spots.forEach(p => { for (let k = 0; k < 4; k++) puffs.push([p.x, 0.25 + k * 0.55, p.z, 1.1 - k * 0.18, 1.6, 1.0, 0.25, 0.42 + 0.14 * Math.sin(clock * 4 - k), 3, 0]); });
        const pillar = ease(0, 1, night) * cloud;
        vp = engine.frame({
            ms, camera: c, parts, puffs, shadows: strolls || clock < shadowUntil || night !== nightGoal,
            light: { dir: L.sun, center: [shade[0], 3, shade[1]], size: 74 },
            uniforms: {
                uSun: L.sun, uSunC: L.sunC, uZen: L.zen, uHor: L.hor, uGnd: L.gnd, uTime: clock, uNight: ease(0, 1, night), uWind: 1, uFog: 0.00036,
                uRoof: roof, uDoor: 1 - 0.93 * shut, uRoom: west ? [20, 30] : [veil ? 30 : 20, 50],
                // Derrière la parokhet, pas de lampe : seules les braises de la pelle éclairent, dans la main puis par terre.
                uLampP: !west ? [34, 3.3, 27.4] : inner.since < 0 ? [walker.x - 0.6, 2.4, walker.z + 0.5] : [C.INNER.pan.x, 1.1, C.INNER.pan.z], uLampC: west ? V.mul([5.6, 2.5, 0.8], embers * flick) : V.mul([5.2, 3.3, 1.45], lamps * flick), uFireP: hearth && out ? [hearth.x, 1.7, hearth.z] : [C.PLACES.altar.x, 4.6, C.PLACES.altar.z],
                uFireC: V.mul([9, 3.9, 1.1], (hearth && out ? 0.2 + 0.25 * night : fire) * flick), uSigns: 2, uPillarP: [32, 30, 25], uPillarC: V.mul([4.4, 1.75, 0.42], pillar * flick)
            },
            post: { cut: 1.1, uniforms: { uExposure: exposure * (1 - (mode === 'visit' ? inner.dark : 0)), uBloom: 0.16, uFlash: flash } }
        });
        const w = canvas.clientWidth, h = canvas.clientHeight;
        spotNodes.forEach(s => {
            const q = Gl3d.project(vp, [s.spot.x, 2.2, s.spot.z]);
            s.node.style.visibility = q && !(s.flat && c.eye[1] < 200) ? '' : 'hidden';
            if (!q) return;
            const half = s.node.offsetWidth / 2;
            if (s.flat) { s.node.style.transform = 'translate(' + (q[0] * w - half).toFixed(1) + 'px,' + (q[1] * h - s.node.offsetHeight / 2).toFixed(1) + 'px)'; return; }
            s.node.style.transform = 'translate(' + (clamp(q[0] * w, half + 8, w - half - 8) - half).toFixed(1) + 'px,' + clamp(q[1] * h - 66, 58, h - 130).toFixed(1) + 'px)';
        });
    }
    function loop(now) {
        if (!running) return;
        if (!root.getClientRects().length) { pause(); return; }   // un autre écran a pris la place (un rappel touché, par exemple)
        requestAnimationFrame(loop);
        const ms = last ? now - last : 16;
        last = now;
        if (engine.lost()) return;
        draw(ms);
    }
    function resume() { if (running || !engine || !root.getClientRects().length) return; running = true; last = 0; requestAnimationFrame(loop); }
    function pause() { running = false; }

    // --- Le montage ----------------------------------------------------------------------------------------------------------------------------------------------
    function look() {
        let id = null, x = 0, y = 0;
        canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; canvas.setPointerCapture(id); });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== id) return;
            const dx = (e.clientX - x) / canvas.clientHeight, dy = (e.clientY - y) / canvas.clientHeight;
            x = e.clientX; y = e.clientY;
            if (mode === 'visit') { walker.yaw -= dx * 2.2; walker.pitch = clamp(walker.pitch + dy * 1.6, -1.1, 1.2); }
            else turn = [clamp(turn[0] + dx * 1.6, -0.75, 0.75), clamp(turn[1] + dy * 0.8, -0.35, 0.35)];
        });
        ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    }
    // Une seule fois, quel que soit le nombre d'ouvertures.
    function wire() {
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
        new MutationObserver(resume).observe(root, { attributes: true, attributeFilter: ['class'] });   // de retour du verset ouvert à la fin : l'image repart
        window.addEventListener('keydown', e => { if (!running) return; keys[e.code] = true; if (mode === 'visit' && /^Arrow/.test(e.code)) e.preventDefault(); });
        window.addEventListener('keyup', e => { keys[e.code] = false; });
        window.addEventListener('blur', () => Object.keys(keys).forEach(k => { keys[k] = false; }));
    }
    function turnHint(text) {
        const box = el('div', 'mg-turn'), query = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
        const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 48 48'); svg.setAttribute('aria-hidden', 'true');
        [['rect', { x: 5, y: 15, width: 38, height: 20, rx: 4, fill: 'none', stroke: '#f2c14e', 'stroke-width': 2.5 }], ['path', { d: 'M16 9a14 14 0 0 1 16 0M32 9l.6-4.6M32 9l-4.6.4', fill: 'none', stroke: '#fff7e6', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]]
            .forEach(q => { const n = document.createElementNS(ns, q[0]); Object.keys(q[1]).forEach(k => n.setAttribute(k, q[1][k])); svg.append(n); });
        const update = () => { box.hidden = turnSkipped || !query.matches; };
        box.append(svg, el('p', '', text || T('turn')), button('mg-btn is-quiet', T('anyway'), () => { turnSkipped = true; update(); }));
        query.addEventListener('change', update);
        update();
        return box;
    }

    let leave = () => {}, onLeft = null, wired = false;
    function open(node, onLeave) {
        close();
        root = node;
        onLeft = onLeave;
        leave = () => { close(); onLeave(); };
        canvas = el('canvas', 'mg-canvas');
        canvas.setAttribute('aria-hidden', 'true');
        ui = { layer: el('div', 'mg-safe'), veil: el('div', 'mg-veil', T('loading')) };
        root.replaceChildren(canvas, ui.layer, turnHint(), ui.veil);
        if (!wired) { wired = true; wire(); }
        // Un instant pour afficher la phrase d'attente avant le calcul des formes ; on a pu quitter entre-temps.
        const mine = canvas;
        requestAnimationFrame(() => setTimeout(() => { if (canvas === mine) build(); }, 30));
    }
    // En sortant, on rend la mémoire de la carte graphique : elle sert au reste de l'application.
    function close() {
        if (!root) return;
        pause();
        clearSpots();
        timers.forEach(clearTimeout);
        timers.clear();
        mode = 'title';
        game = null;
        trial = null; guide = false;
        Object.keys(keys).forEach(k => { keys[k] = false; });
        const old = canvas, gl = engine && old.getContext('webgl2'), lose = gl && gl.getExtension('WEBGL_lose_context');
        engine = canvas = null;
        meshes = {};
        forms = {};
        quarters = [];
        land = camp = panMesh = null;
        if (lose) lose.loseContext();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        root.replaceChildren();
        root = null;
    }
    function build() {
        try { engine = Gl3d.create(canvas, S.shaders); } catch (e) { console.error(e); engine = null; }
        if (!engine) { ui.veil.replaceChildren(el('p', '', T('unsupported')), button('mg-btn mg-quit', T('quit'), () => leave())); ui.veil.classList.add('is-end'); return; }
        land = engine.upload(S.land());
        camp = engine.upload(S.camp());
        Object.keys(S.PARTS).forEach(id => { meshes[id] = S.PARTS[id].make.map(m => ({ mesh: engine.upload(m[0]()), mode: m[1], fade: !!m[2] })); });
        panMesh = engine.upload(S.pan());
        engine.texture(S.signs());
        const figures = S.figures();
        Object.keys(figures).forEach(id => { forms[id] = engine.upload(figures[id]); });
        quarters = C.CAMPS.map(q => ({ camp: q, mid: q.at(0, q.deep / 2), mesh: engine.upload(S.campMesh(q)), folk: S.folk(q) }));
        look();
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', e => { if (canvas !== mine) return; e.preventDefault(); ui.veil.classList.remove('is-off'); ui.veil.textContent = T('restarting'); });
        canvas.addEventListener('webglcontextrestored', () => { if (canvas === mine) open(root, onLeft); });
        showTitle();
        resume();
        const veil = ui.veil;
        setTimeout(() => veil.classList.add('is-off'), 200);
    }

    // `debug` sert aux essais : avancer d'une image à la fois, regarder l'état.
    // `ui` : ce que « La montée à Jérusalem » (js/app/aliya-game.js) partage avec ce jeu.
    return { open, close, ui: { el, button, hebrew, sound, buzz, wide, turnHint }, debug: { draw: ms => draw(ms), picture, start, pick, where, visit, showTitle, info: () => ({ mode, clock, walker, game, cam, night, cloud, exposure, quality: engine && engine.quality }), set: f => f({ walker, turn, night: v => { night = nightGoal = v; shadowUntil = clock + 1; }, sky: v => { fly(v === true ? 'camp' : v || ''); }, goTo, pause, resume }) } };
})();

// Ouvert depuis l'onglet « Jouer » (js/gamesCatalog.js).
function openMishkanGame(fromScreen) {
    showScreen('screen-mishkangame', 'forward');
    MishkanGame.open(document.getElementById('screen-mishkangame'), () => gamesBackTo(fromScreen || 'screen-main'));
}
