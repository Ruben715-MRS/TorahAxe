// =========================================================================
// === « SORTIE D'ÉGYPTE » : LE JEU DE COURSE (onglet « Jouer ») ===
// =========================================================================
// Les règles (et l'ordre des scènes de la mer) sont dans js/exodusGameCore.js, les dessins des enfants et des médaillons dans js/exodusGameArt.js. Ici : le choix du personnage, la boucle
// d'animation, le décor (dessiné sur le canevas : Égypte, désert, mer qu'on traverse, chant, Sinaï), le saut et la fin de partie.

let exodusgame = null;
let exodusgameReturn = 'screen-main';
let exodusgameLevel = 'easy';
let exodusgameHero = 'boy';
let exodusgameState = 'ready';    // 'ready', 'run', 'paused', 'done'
let exodusgameFrame = 0;          // requestAnimationFrame en cours
let exodusgameTimer = 0;          // la fin de partie, un instant après le dernier médaillon
let exodusgameLast = 0;
let exodusgameWired = false;
let exodusgameClock = 0;          // secondes jouées : les vagues, la poussière, les notes
let exodusgameActKey = '';        // le décor affiché ; quand il change, l'ancienne image s'efface en fondu
let exodusgameFade = null;        // { canvas, start }
let exodusgameMountFrom = 0;      // la distance parcourue quand le mont Sinaï commence à approcher
let exodusgameBeat = 0;           // le moment du dernier coup de tambourin (ou de chant)
let exodusgameNotes = [];         // les notes de musique qui montent
const exodusgameImages = {};

const EXODUSGAME_PREFS_KEY = 'torahaxe_exodusgame_prefs_v1';
const EXODUSGAME_HERO_SCALE = 0.48;
const EXODUSGAME_SHORE = 96;                              // où commence l'eau
const EXODUSGAME_LEVELS = [8, 10, 22, 40, 57];            // la hauteur de l'eau avant le premier pas, puis aux chevilles, aux genoux, à la taille, au menton
const EXODUSGAME_STRIDE = 28;
const EXODUSGAME_SONG = { boy: 'אָשִׁירָה לַה׳ כִּי גָאֹה גָּאָה', girl: 'שִׁירוּ לַה׳ כִּי גָאֹה גָּאָה' };   // Exode 15:1 et 15:21

function openExodusGame(fromScreen) {
    exodusgameReturn = fromScreen || 'screen-main';
    showScreen('screen-exodusgame', 'forward');
    const raw = QuizUI.loadPrefs(EXODUSGAME_PREFS_KEY);
    if (raw && ExodusGameCore.LEVELS.indexOf(raw.level) >= 0) exodusgameLevel = raw.level;
    if (raw && ExodusGameArt.KINDS.indexOf(raw.hero) >= 0) exodusgameHero = raw.hero;
    exodusgameWire();
    exodusgameSetup();
}

function exodusgameBack() { exodusgameStop(); gamesBackTo(exodusgameReturn); }

function exodusgameStop() {
    cancelAnimationFrame(exodusgameFrame);
    clearTimeout(exodusgameTimer);
    exodusgameFrame = 0;
}

function exodusgameSetup() {
    exodusgameStop();
    exodusgame = null;
    QuizUI.phase('exodusgame', 'setup');
    const save = () => { QuizUI.savePrefs(EXODUSGAME_PREFS_KEY, { level: exodusgameLevel, hero: exodusgameHero }); exodusgameSetup(); };
    QuizUI.chips('exodusgame', ExodusGameCore.LEVELS.map(id => ({ id: id, label: t('exodusgame.level_' + id) })), exodusgameLevel, id => { exodusgameLevel = id; save(); });
    const box = document.getElementById('exodusgame-heroes');
    toolClear(box);
    ExodusGameArt.KINDS.forEach(kind => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'exodusgame-hero-' + kind;
        btn.setAttribute('aria-pressed', String(kind === exodusgameHero));
        const img = document.createElement('img');
        img.src = ExodusGameArt.heroSrc(kind, 'front');
        img.alt = '';
        const name = document.createElement('span');
        name.textContent = t('exodusgame.' + kind);
        btn.append(img, name);
        btn.onclick = () => { exodusgameHero = kind; save(); };
        box.appendChild(btn);
    });
}

function exodusgameImage(key, src) {
    if (!exodusgameImages[key]) {
        const img = new Image();
        img.onload = () => exodusgameDraw();
        img.src = src;
        exodusgameImages[key] = img;
    }
    return exodusgameImages[key];
}

function exodusgameStart() {
    exodusgameStop();
    exodusgame = ExodusGameCore.createGame({ level: exodusgameLevel });
    exodusgameState = 'ready';
    exodusgameClock = 0;
    exodusgameActKey = '';
    exodusgameFade = null;
    exodusgameMountFrom = 0;
    exodusgameBeat = 0;
    exodusgameNotes = [];
    QuizUI.phase('exodusgame', 'play');
    exodusgameImage('chariot', ExodusGameArt.iconSrc('chariot'));
    ExodusGameArt.POSES.forEach(pose => exodusgameImage(exodusgameHero + pose, ExodusGameArt.heroSrc(exodusgameHero, pose)));
    ExodusGameCore.STEPS.forEach(s => exodusgameImage(s.id, ExodusGameArt.iconSrc(s.id)));
    exodusgameNote(t('exodusgame.tap_start'));
    exodusgameHud();
    requestAnimationFrame(exodusgameResize);
}

function exodusgameContinue() { exodusgameStart(); }

function exodusgameCapital(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
function exodusgameName(id) { return t('exodusgame.name_' + id); }
function exodusgameNote(text) { document.getElementById('exodusgame-note').textContent = text; }

// En haut : ce qu'il faut attraper (avec son dessin), ou au niveau de mémoire la question ; les vies et le compte.
function exodusgameHud() {
    const g = exodusgame;
    const step = ExodusGameCore.current(g);
    const plagues = ExodusGameCore.PLAGUES;
    const count = g.step < plagues ? t('exodusgame.status_plagues', { n: g.step }) : t('exodusgame.status_end', { n: g.step - plagues });
    document.getElementById('exodusgame-status').textContent = '♥'.repeat(Math.max(0, g.lives)) + ' · ' + count;
    exodusgameButton();
    const goal = document.getElementById('exodusgame-goal');
    toolClear(goal);
    if (g.scene) { goal.textContent = t('exodusgame.goal_' + g.scene); return; }
    if (!step) { goal.textContent = t('exodusgame.won'); return; }
    if (g.level === 'hard') {
        goal.textContent = g.step < plagues ? t('exodusgame.guess_plague', { n: g.step + 1 }) : t('exodusgame.guess_next');
        return;
    }
    const img = document.createElement('img');
    img.src = ExodusGameArt.iconSrc(step.id);
    img.alt = '';
    const text = document.createElement('span');
    // Après les plaies, ce sont des étapes : « attrape la traversée de la mer » ne se dit pas.
    text.textContent = t(g.step < plagues ? 'exodusgame.catch' : 'exodusgame.next', { name: exodusgameName(step.id) });
    goal.append(img, text);
}

// Le gros bouton : « Sauter » en courant ; « Prier », « Avancer » ou « Continuer » dans les scènes de la mer ; grisé quand il n'y a qu'à regarder.
function exodusgameButton() {
    const g = exodusgame;
    const labels = { shore: 'btn_pray', command: 'btn_walk', wade: 'btn_walk', song: 'btn_continue' };
    const btn = document.getElementById('exodusgame-jump');
    btn.textContent = t('exodusgame.' + (labels[g.scene] || (g.scene ? 'btn_watch' : 'jump')));
    btn.disabled = !!g.scene && !labels[g.scene] && exodusgameState !== 'paused';
}

// Toucher la scène ou le bouton : partir, reprendre, sauter, avancer. Pendant le chant, toucher la scène joue du tambourin (ou chante) ; le bouton continue.
function exodusgameTap(fromScene) {
    const g = exodusgame;
    if (!g || g.over) return;
    if (exodusgameState !== 'run') { exodusgameRun(); return; }
    if (g.scene === 'song' && fromScene) { exodusgamePlayNote(); return; }
    if (g.scene) { ExodusGameCore.advance(g).forEach(exodusgameEvent); return; }
    ExodusGameCore.jump(g);
}

function exodusgamePlayNote() {
    exodusgameBeat = exodusgameClock;
    exodusgameNotes.push({ x: 120 + Math.random() * 120, born: exodusgameClock, double: Math.random() < 0.5 });
    if (typeof triggerHaptic === 'function') triggerHaptic('light');
}

function exodusgameRun() {
    exodusgameState = 'run';
    // Au départ et à la reprise, la phrase de la scène en cours revient.
    exodusgameNote(exodusgame.scene ? exodusgameSceneNote() : '');
    exodusgamePauseLabel();
    exodusgameButton();
    exodusgameLast = 0;
    cancelAnimationFrame(exodusgameFrame);
    exodusgameFrame = requestAnimationFrame(exodusgameLoop);
}

function exodusgamePause() {
    if (!exodusgame || exodusgame.over || exodusgameState === 'ready') return;
    if (exodusgameState === 'paused') { exodusgameRun(); return; }
    exodusgameState = 'paused';
    cancelAnimationFrame(exodusgameFrame);
    exodusgameNote(t('exodusgame.paused'));
    exodusgamePauseLabel();
    exodusgameButton();
}

function exodusgamePauseLabel() {
    const btn = document.getElementById('exodusgame-pause');
    btn.textContent = exodusgameState === 'paused' ? '▶' : '❚❚';
    btn.setAttribute('aria-label', t(exodusgameState === 'paused' ? 'exodusgame.resume' : 'exodusgame.pause'));
}

function exodusgameLoop(now) {
    const g = exodusgame;
    if (!g || exodusgameState !== 'run') return;
    // L'écran du jeu a été quitté autrement (autre onglet, autre outil) : la course s'arrête là.
    if (!document.getElementById('exodusgame-canvas').offsetParent) { exodusgamePause(); return; }
    const dt = exodusgameLast ? Math.min(0.04, (now - exodusgameLast) / 1000) : 0;
    exodusgameLast = now;
    exodusgameClock += dt;
    ExodusGameCore.tick(g, dt).forEach(exodusgameEvent);
    // Pendant le chant, une note monte toutes les deux mesures, même sans toucher.
    if (g.scene === 'song' && exodusgameClock - (exodusgameNotes.length ? exodusgameNotes[exodusgameNotes.length - 1].born : 0) > 0.9) {
        exodusgameNotes.push({ x: 110 + Math.random() * 140, born: exodusgameClock, double: Math.random() < 0.5 });
    }
    exodusgameDraw();
    if (!g.over) exodusgameFrame = requestAnimationFrame(exodusgameLoop);
}

// La phrase sous la scène, pendant la mer et le chant.
function exodusgameSceneNote() {
    const g = exodusgame;
    if (g.scene === 'wade') return t('exodusgame.note_wade' + g.wade);
    if (g.scene === 'song') return t('exodusgame.note_song_' + exodusgameHero);
    return t('exodusgame.note_' + g.scene);
}

function exodusgameEvent(e) {
    const g = exodusgame;
    if (e.type === 'over') {
        exodusgameState = 'done';
        exodusgameNote(t(g.won ? 'exodusgame.won' : 'exodusgame.lost'));
        exodusgameTimer = setTimeout(exodusgameFinish, 1600);
    } else if (e.type === 'got') {
        arcadeSound('good');
        exodusgameNote(g.step === ExodusGameCore.PLAGUES ? t('exodusgame.act_exodus') : t('exodusgame.got', { name: exodusgameName(e.id) }));
    } else if (e.type === 'wrong') {
        arcadeSound('bad');
        const hint = g.level === 'hard' ? ' ' + t('exodusgame.wrong_hint', { name: exodusgameName(ExodusGameCore.current(g).id) }) : '';
        exodusgameNote(t('exodusgame.wrong', { name: exodusgameName(e.id) }) + hint);
    } else if (e.type === 'scene') {
        if (e.id === 'split' || e.id === 'song') arcadeSound('good');
        if (e.id === 'wade' && typeof triggerHaptic === 'function') triggerHaptic('light');
        if (!e.id) { exodusgameMountFrom = g.dist; exodusgameNotes = []; }
        exodusgameNote(e.id ? exodusgameSceneNote() : t('exodusgame.act_sinai'));
    } else if (e.type === 'step') {
        if (typeof triggerHaptic === 'function') triggerHaptic('light');
        exodusgameNote(exodusgameSceneNote());
    } else {
        arcadeSound('bad');
        exodusgameNote(t('exodusgame.trip'));
    }
    exodusgameHud();
}

function exodusgameFinish() {
    const g = exodusgame;
    exodusgameStop();
    QuizUI.finish('exodusgame', { score: g.score, found: g.found, questions: new Array(ExodusGameCore.STEPS.length), results: g.results, index: g.results.length }, 'exodusgame');
    exodusgameRecap(g);
}

// Sous le résultat, le récit dans l'ordre : ✓ du premier coup, ✗ après une erreur, – pas encore atteint.
function exodusgameRecap(g) {
    let list = document.getElementById('exodusgame-recap');
    if (!list) {
        list = document.createElement('ol');
        list.id = 'exodusgame-recap';
        list.className = 'exodusgame-recap';
        document.getElementById('exodusgame-over').insertBefore(list, document.getElementById('exodusgame-over-dock'));
    }
    toolClear(list);
    ExodusGameCore.STEPS.forEach((step, i) => {
        const row = g.results[i];
        const li = document.createElement('li');
        li.className = row ? (row.right ? 'is-right' : 'is-wrong') : 'is-unseen';
        const img = document.createElement('img');
        img.src = ExodusGameArt.iconSrc(step.id);
        img.alt = '';
        const name = document.createElement('span');
        name.textContent = exodusgameCapital(exodusgameName(step.id));
        const he = document.createElement('span');
        he.lang = 'he';
        he.dir = 'rtl';
        he.textContent = step.he;
        const mark = document.createElement('b');
        mark.textContent = row ? (row.right ? '✓' : '✗') : '–';
        li.append(img, name, he, mark);
        list.appendChild(li);
    });
}

function exodusgameResize() {
    const canvas = document.getElementById('exodusgame-canvas');
    if (!exodusgame || !canvas.clientWidth) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientWidth * ExodusGameCore.H / ExodusGameCore.W * ratio);
    exodusgameDraw();
}

// --- Le décor ------------------------------------------------------------------------------------------------------------------------------
function exodusgameShape(ctx, d, color) { ctx.fillStyle = color; ctx.fill(new Path2D(d)); }
function exodusgameDisc(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

// Ce qui défile au loin : la même forme répétée tous les `every`, plus lentement que le sol.
function exodusgameRepeat(ctx, dist, speed, every, draw) {
    const shift = (dist * speed) % every;
    for (let x = -shift; x < ExodusGameCore.W + every; x += every) {
        ctx.save();
        ctx.translate(x, 0);
        draw();
        ctx.restore();
    }
}

const exodusgameEase = v => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
const exodusgameMix = (a, b, v) => a + (b - a) * v;

function exodusgameGround(ctx, g, color) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    ctx.fillStyle = color;
    ctx.fillRect(0, floor, W, ExodusGameCore.H - floor);
    ctx.fillStyle = '#c2934c';
    ctx.fillRect(0, floor, W, 3);
    exodusgameRepeat(ctx, g.dist, 1, 90, () => {
        exodusgameDisc(ctx, 20, floor + 18, 3, '#c2934c');
        exodusgameDisc(ctx, 62, floor + 34, 2, '#c2934c');
    });
}

function exodusgameDesert(ctx, g) {
    exodusgameRepeat(ctx, g.dist, 0.15, 300, () => exodusgameShape(ctx, 'M0 250Q75 190 150 232T300 250Z', '#e3bd7a'));
    exodusgameRepeat(ctx, g.dist, 0.4, 330, () => {
        exodusgameShape(ctx, 'M200 250q-3-34 5-62l7 1q-7 30-4 61Z', '#8a5a2c');
        exodusgameShape(ctx, 'M209 188q-22-12-38 6q22-6 38-6q-8-26-32-22q22 4 32 22q8-28 32-20q-22 2-32 20q24-10 34 10q-16-14-34-10Z', '#4f9a4a');
    });
}

// La mer vue de la rive, à partir de `from` : son horizon, et des vagues qui avancent.
function exodusgameOpenSea(ctx, from, top) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    ctx.fillStyle = '#2f7fc4';
    ctx.fillRect(from, top, W - from, floor - top);
    ctx.strokeStyle = 'rgba(233,246,255,0.65)';
    ctx.lineWidth = 2.5;
    for (let row = 0; row < 4; row++) {
        const y = top + 8 + row * 17;
        for (let x = from + ((row * 37 + exodusgameClock * (10 + row * 5)) % 62); x < W; x += 62) ctx.stroke(new Path2D('M' + x + ' ' + y + 'q9-6 18 0'));
    }
}

// La muraille d'eau, de la crête `top` jusqu'au chemin, et à gauche de `until`.
function exodusgameWall(ctx, g, top, until) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, until, floor);
    ctx.clip();
    const crest = 'M0 ' + (top + 12) + 'Q45 ' + (top - 16) + ' 90 ' + (top + 10) + 'T180 ' + (top + 4) + 'T270 ' + (top + 12) + 'T' + W + ' ' + top;
    exodusgameShape(ctx, crest + 'V' + floor + 'H0Z', '#2f7fc4');
    ctx.strokeStyle = '#e9f6ff';
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D(crest));
    // La muraille est debout : des coulures claires, des poissons, et l'écume au pied, là où elle s'arrête au bord du chemin sec.
    exodusgameRepeat(ctx, g.dist, 0.55, 70, () => {
        ctx.strokeStyle = 'rgba(233,246,255,0.3)';
        ctx.lineWidth = 3;
        ctx.stroke(new Path2D('M20 ' + (top + 22) + 'q-6 30 0 55t-2 ' + Math.max(8, floor - top - 80) + 'M52 ' + (top + 34) + 'q5 24 0 44'));
        [[8, 246, 9], [24, 249, 7], [40, 245, 10], [58, 249, 8]].forEach(c => exodusgameDisc(ctx, c[0], c[1], c[2], '#e9f6ff'));
    });
    if (floor - top > 100) exodusgameRepeat(ctx, g.dist, 0.55, 190, () => {
        exodusgameShape(ctx, 'M40 170q14-12 30 0q-16 12-30 0l-10-8v16Z', '#f0a43a');
        exodusgameShape(ctx, 'M130 212q10-9 22 0q-12 9-22 0l-8-6v12Z', '#8fd0f5');
        exodusgameDisc(ctx, 64, 168, 1.8, '#1c1c1c');
    });
    ctx.restore();
}

// Les Égyptiens, petits et loin sur la dune de gauche, dans leur poussière : on les voit venir, sans plus.
function exodusgameEgyptians(ctx, alpha, approach) {
    ctx.save();
    ctx.globalAlpha = alpha;
    exodusgameShape(ctx, 'M0 140Q60 118 114 176T152 250H0Z', '#d9ae66');
    const chariot = exodusgameImages.chariot;
    [[-4, 102], [28, 108], [58, 124]].forEach((p, i) => {
        const x = p[0] + approach, y = p[1] + Math.sin(exodusgameClock * 9 + i * 2) * 1.5;
        [[-2, 24, 9], [-12, 27, 7], [-22, 24, 5]].forEach((d, k) => exodusgameDisc(ctx, x + d[0] + Math.sin(exodusgameClock * 4 + k + i) * 2, y + d[1], d[2], 'rgba(240,222,180,0.85)'));
        if (chariot && chariot.complete) ctx.drawImage(chariot, x, y, 32, 32);
    });
    ctx.restore();
}

// La colonne de nuée, qui vient se placer entre eux et l'enfant (Exode 14:19-20).
function exodusgameCloudPillar(ctx, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.95;
    for (let k = 0; k < 9; k++) {
        const y = 232 - k * 18, x = 46 + Math.sin(exodusgameClock * 1.4 + k) * 4;
        exodusgameDisc(ctx, x - 6, y, 11, '#eef1f6');
        exodusgameDisc(ctx, x + 6, y - 5, 12, '#fbfcfe');
    }
    ctx.restore();
}

// Le décor des scènes de la mer (tout sauf le chant), derrière l'enfant.
function exodusgameSeaScene(ctx, g) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND, scene = g.scene, t = g.t;
    // La nuit du vent d'est : le ciel s'assombrit quand la mer s'ouvre, et s'éclaircit pendant la traversée.
    const night = scene === 'split' ? exodusgameEase(t / 1.5) : scene === 'cross' ? 1 - exodusgameEase(t / 3) : 0;
    ctx.fillStyle = 'rgb(' + Math.round(exodusgameMix(191, 74, night)) + ',' + Math.round(exodusgameMix(224, 90, night)) + ',' + Math.round(exodusgameMix(245, 134, night)) + ')';
    ctx.fillRect(0, 0, W, floor);
    if (night < 0.5) exodusgameDisc(ctx, 310, 70, 20, '#ffd25a');
    else exodusgameDisc(ctx, 310, 70, 16, '#f4f1de');
    const before = scene === 'leave' || scene === 'shore' || scene === 'pray' || scene === 'command' || scene === 'wade';
    if (before) {
        // La mer arrive par la droite pendant qu'on court vers elle.
        const shore = scene === 'leave' ? exodusgameMix(W + 30, EXODUSGAME_SHORE, exodusgameEase(t / 3.2)) : EXODUSGAME_SHORE;
        if (scene === 'leave') exodusgameDesert(ctx, g);
        exodusgameOpenSea(ctx, shore, 186);
        const seen = scene === 'leave' ? exodusgameEase((t - 1.8) / 1.5) : 1;
        if (seen > 0) exodusgameEgyptians(ctx, seen, scene === 'shore' ? exodusgameEase(t / 6) * 8 : scene === 'leave' ? 0 : 8);
        if (scene === 'command') exodusgameCloudPillar(ctx, exodusgameEase(t));
        if (scene === 'wade') exodusgameCloudPillar(ctx, 1);
    } else if (scene === 'split') {
        const open = exodusgameEase((t - 0.4) / 2.6);
        exodusgameOpenSea(ctx, exodusgameMix(EXODUSGAME_SHORE, 0, open), 186);
        exodusgameEgyptians(ctx, 1 - open, 8);
        if (open > 0) exodusgameWall(ctx, g, exodusgameMix(186, 108, open), W);
        exodusgameCloudPillar(ctx, 1 - exodusgameEase((t - 3) / 1.5));
        // Le vent d'est souffle de droite à gauche.
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 7; k++) {
            const x = W - ((exodusgameClock * 210 + k * 83) % (W + 80)), y = 40 + k * 27;
            ctx.stroke(new Path2D('M' + x + ' ' + y + 'q22-8 44 0t26-2'));
        }
    } else {
        // Traversée, puis montée sur l'autre rive : la muraille reste derrière.
        const slope = scene === 'climb' ? exodusgameMix(W, -20, exodusgameEase(t / 2.7)) : W;
        exodusgameWall(ctx, g, 108, scene === 'climb' ? slope + 80 : W);
    }
}

// La hauteur du sol sous `x` : la rive qui remonte, pendant la montée.
function exodusgameFloor(g, x) {
    const floor = ExodusGameCore.GROUND;
    if (g.scene !== 'climb') return floor;
    const slope = exodusgameMix(ExodusGameCore.W, -20, exodusgameEase(g.t / 2.7));
    return floor - 34 * Math.max(0, Math.min(1, (x - slope) / 95));
}

function exodusgameScene(ctx, g) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    if (g.scene === 'song') {
        // L'autre rive : la mer s'est refermée, au loin.
        ctx.fillStyle = '#bfe0f5';
        ctx.fillRect(0, 0, W, floor);
        exodusgameDisc(ctx, 318, 120, 20, '#ffd25a');
        exodusgameOpenSea(ctx, 0, 176);
        exodusgameGround(ctx, g, '#e9c98a');
        return;
    }
    if (g.scene) {
        exodusgameSeaScene(ctx, g);
        exodusgameGround(ctx, g, '#e9c98a');
        if (g.scene === 'climb') {
            const slope = exodusgameMix(W, -20, exodusgameEase(g.t / 2.7));
            exodusgameShape(ctx, 'M' + slope + ' ' + floor + 'L' + (slope + 95) + ' ' + (floor - 34) + 'H' + (W + 120) + 'V' + floor + 'Z', '#d9ae66');
        }
        return;
    }
    const act = g.step < ExodusGameCore.PLAGUES ? 'egypt' : g.step < 12 ? 'desert' : 'sinai';
    ctx.fillStyle = act === 'sinai' ? '#f7cf9a' : '#bfe0f5';
    ctx.fillRect(0, 0, W, floor);
    if (act !== 'sinai') exodusgameDisc(ctx, 310, 70, 20, '#ffd25a');
    if (act === 'egypt') {
        exodusgameRepeat(ctx, g.dist, 0.2, 420, () => {
            exodusgameShape(ctx, 'M10 250L90 148L170 250Z', '#dcae63');
            exodusgameShape(ctx, 'M90 148L170 250H108Z', '#b98a45');
            exodusgameShape(ctx, 'M210 250L262 185L314 250Z', '#dcae63');
            exodusgameShape(ctx, 'M262 185L314 250H274Z', '#b98a45');
        });
    } else if (act === 'desert') {
        exodusgameDesert(ctx, g);
    } else {
        // Le mont Sinaï approche depuis la droite pendant qu'on avance.
        ctx.save();
        ctx.translate(Math.max(0, 250 - (g.dist - exodusgameMountFrom) * 0.6), 0);
        ctx.strokeStyle = '#fff3c4';
        ctx.lineWidth = 6;
        ctx.stroke(new Path2D('M262 96L220 40M262 96V30M262 96L304 40M262 96L200 76M262 96L324 76'));
        exodusgameShape(ctx, 'M150 250L236 116Q262 82 288 118L360 232V250Z', '#97745a');
        exodusgameShape(ctx, 'M262 96Q284 100 288 118L360 232V250H290Z', '#7d5e48');
        [[236, 118, 24], [262, 104, 30], [290, 120, 22]].forEach(c => exodusgameDisc(ctx, c[0], c[1], c[2] * 0.7, '#fbfbfd'));
        ctx.restore();
    }
    exodusgameGround(ctx, g, '#d9ae66');
}

// Où se tient l'enfant et comment : sa place, sa pose, la hauteur de ses pieds.
function exodusgameHeroNow(g) {
    const floor = ExodusGameCore.GROUND, scene = g.scene;
    const running = Math.floor(g.dist / 22) % 2 === 1 ? 'run2' : 'run1';
    let x = ExodusGameCore.HERO_X, pose = running;
    const far = x + EXODUSGAME_STRIDE * ExodusGameCore.WADE_STEPS;
    if (scene === 'leave') pose = g.t > 3.2 ? 'worried' : running;
    else if (scene === 'shore' || scene === 'command') pose = scene === 'command' && g.t > 1 ? 'front' : 'worried';
    else if (scene === 'pray') pose = 'pray';
    else if (scene === 'wade') { x += EXODUSGAME_STRIDE * (g.wade - 1 + exodusgameEase(g.t / 0.4)); pose = g.wade % 2 ? 'run1' : 'run2'; }
    else if (scene === 'split') { x = far; pose = g.t > 1.5 ? 'front' : 'worried'; }
    else if (scene === 'cross') x = exodusgameMix(far, x, exodusgameEase(g.t / 1.4));
    else if (scene === 'song') { x = ExodusGameCore.W / 2; pose = 'sing'; }
    else if (exodusgameState === 'ready' || g.won) pose = 'front';
    else if (g.h > 0) pose = 'run1';
    let feet = exodusgameFloor(g, x) - g.h;
    // Il danse en chantant : un petit rebond, plus haut après un toucher.
    if (scene === 'song') feet -= Math.abs(Math.sin(exodusgameClock * 4)) * 5 + Math.max(0, 0.3 - (exodusgameClock - exodusgameBeat)) * 40;
    return { x: x, pose: pose, feet: feet };
}

// L'eau devant l'enfant : elle monte à chaque pas, puis se retire quand la mer s'ouvre.
function exodusgameFrontWater(ctx, g) {
    const W = ExodusGameCore.W, H = ExodusGameCore.H, floor = ExodusGameCore.GROUND, L = EXODUSGAME_LEVELS;
    let level = 0, shore = EXODUSGAME_SHORE;
    if (g.scene === 'leave') { level = L[0]; shore = exodusgameMix(W + 30, EXODUSGAME_SHORE, exodusgameEase(g.t / 3.2)); }
    else if (g.scene === 'shore' || g.scene === 'pray' || g.scene === 'command') level = L[0];
    else if (g.scene === 'wade') level = exodusgameMix(L[g.wade - 1], L[g.wade], exodusgameEase(g.t / 0.4));
    else if (g.scene === 'split') level = L[L.length - 1] * (1 - exodusgameEase((g.t - 0.4) / 2));
    if (level <= 0.5 || shore >= W) return;
    const top = floor - level, wave = Math.sin(exodusgameClock * 3) * 2;
    let crest = 'M' + shore + ' ' + floor + 'Q' + (shore + 6) + ' ' + top + ' ' + (shore + 22) + ' ' + top;
    for (let x = shore + 22; x < W; x += 40) crest += 'q10 ' + (-4 - wave) + ' 20 0t20 0';
    exodusgameShape(ctx, crest + 'V' + H + 'H' + (shore + 12) + 'Z', 'rgba(47,127,196,0.74)');
    ctx.strokeStyle = '#e9f6ff';
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D(crest));
}

// Le chant : le verset en haut, et les notes qui montent.
function exodusgameSongOverlay(ctx) {
    const W = ExodusGameCore.W;
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(56, 14, W - 70, 62, 14);
    else ctx.rect(56, 14, W - 70, 62);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#26303f';
    ctx.direction = 'rtl';
    ctx.font = '700 21px "HX Frank", serif';
    ctx.fillText(EXODUSGAME_SONG[exodusgameHero], (W + 42) / 2, 35);
    ctx.direction = 'ltr';
    ctx.font = '600 11.5px system-ui, sans-serif';
    ctx.fillText(t('exodusgame.song_' + exodusgameHero), (W + 42) / 2, 60);
    exodusgameNotes = exodusgameNotes.filter(n => exodusgameClock - n.born < 2.2);
    exodusgameNotes.forEach(n => {
        const age = exodusgameClock - n.born;
        ctx.globalAlpha = 1 - age / 2.2;
        ctx.font = '700 26px system-ui, sans-serif';
        ctx.fillStyle = n.double ? '#8d3f8e' : '#2b4aa6';
        ctx.fillText(n.double ? '♫' : '♪', n.x + Math.sin(age * 4) * 8 + (n.x < W / 2 ? -52 : 52), 190 - age * 52);
    });
    ctx.globalAlpha = 1;
}

function exodusgameDraw() {
    const g = exodusgame;
    const canvas = document.getElementById('exodusgame-canvas');
    if (!g || !canvas.width) return;
    const ctx = canvas.getContext('2d');
    // Le décor change (Égypte, désert, mer, chant, Sinaï) : la dernière image reste par-dessus et s'efface.
    const key = g.scene === 'song' ? 'song' : g.scene ? 'sea' : g.step < ExodusGameCore.PLAGUES ? 'egypt' : g.step < 12 ? 'desert' : 'sinai';
    if (exodusgameActKey && key !== exodusgameActKey) {
        const old = document.createElement('canvas');
        old.width = canvas.width;
        old.height = canvas.height;
        old.getContext('2d').drawImage(canvas, 0, 0);
        exodusgameFade = { canvas: old, start: exodusgameClock };
    }
    exodusgameActKey = key;
    ctx.setTransform(canvas.width / ExodusGameCore.W, 0, 0, canvas.width / ExodusGameCore.W, 0, 0);
    exodusgameScene(ctx, g);
    const floor = ExodusGameCore.GROUND;
    g.objects.forEach(o => {
        if (o.kind === 'rock') {
            exodusgameShape(ctx, 'M' + (o.x - 18) + ' ' + floor + 'q3-24 18-22q17-4 19 22Z', '#8b765c');
            return;
        }
        const y = floor - ExodusGameCore.ITEM_Y, r = ExodusGameCore.ITEM_R;
        exodusgameDisc(ctx, o.x, y, r + 3, '#e0ac2b');
        exodusgameDisc(ctx, o.x, y, r, '#fff7d0');
        const icon = exodusgameImages[o.id];
        if (icon && icon.complete) ctx.drawImage(icon, o.x - 20, y - 20, 40, 40);
        // Le nom au-dessus, sur une étiquette blanche.
        const label = t('exodusgame.label_' + o.id);
        ctx.font = '600 12px system-ui, sans-serif';
        const half = ctx.measureText(label).width / 2 + 7;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(o.x - half, y - r - 25, half * 2, 18, 9);
        else ctx.rect(o.x - half, y - r - 25, half * 2, 18);
        ctx.fill();
        ctx.fillStyle = '#26303f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, o.x, y - r - 15.5);
    });
    // L'enfant : debout avant le départ, deux pas qui alternent en courant, et une attitude pour chaque scène de la mer.
    const hero = exodusgameHeroNow(g);
    const img = exodusgameImages[exodusgameHero + hero.pose];
    if (g.scene !== 'wade' && g.scene !== 'split') {
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.beginPath();
        ctx.ellipse(hero.x, exodusgameFloor(g, hero.x) + 2, (g.scene === 'song' ? 42 : 28) - Math.min(12, g.h / 8), 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    if (img && img.complete) {
        const box = ExodusGameArt.BOX, k = g.scene === 'song' ? 0.68 : EXODUSGAME_HERO_SCALE;
        // Après un choc, il clignote.
        ctx.globalAlpha = g.safe > 0 && !g.scene && Math.floor(g.safe * 10) % 2 === 0 ? 0.45 : 1;
        ctx.drawImage(img, hero.x + box.x * k, hero.feet + box.y * k - (hero.pose === 'run2' && g.h === 0 ? 2 : 0), box.w * k, box.h * k);
        ctx.globalAlpha = 1;
    }
    if (g.scene && g.scene !== 'song') exodusgameFrontWater(ctx, g);
    if (g.scene === 'song') exodusgameSongOverlay(ctx);
    if (exodusgameFade) {
        const left = 1 - (exodusgameClock - exodusgameFade.start) / 0.9;
        if (left <= 0) exodusgameFade = null;
        else {
            ctx.globalAlpha = left;
            ctx.drawImage(exodusgameFade.canvas, 0, 0, ExodusGameCore.W, ExodusGameCore.H);
            ctx.globalAlpha = 1;
        }
    }
}

function exodusgameWire() {
    if (exodusgameWired) return;
    exodusgameWired = true;
    ['exodusgame-canvas', 'exodusgame-jump'].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('pointerdown', e => { e.preventDefault(); if (!el.disabled) exodusgameTap(id === 'exodusgame-canvas'); });
    });
    // Au clavier : Entrée sur « Sauter » (le clic sans pointeur), Espace ou flèche haut pendant la partie.
    document.getElementById('exodusgame-jump').addEventListener('click', e => { if (e.detail === 0) exodusgameTap(); });
    document.addEventListener('keydown', e => {
        if (!exodusgame || exodusgame.over || (e.code !== 'Space' && e.code !== 'ArrowUp') || !document.getElementById('exodusgame-canvas').offsetParent) return;
        e.preventDefault();
        if (!e.repeat) exodusgameTap();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && exodusgameState === 'run') exodusgamePause(); });
    window.addEventListener('resize', exodusgameResize);
}
