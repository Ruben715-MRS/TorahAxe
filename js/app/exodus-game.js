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
let exodusgameEffect = null;      // la plaie qu'on vient d'attraper, à l'image : { id, start }
let exodusgameCue = 0;            // au Sinaï, le prochain son à jouer (tonnerre, chofar)
const exodusgameImages = {};

const EXODUSGAME_PREFS_KEY = 'torahaxe_exodusgame_prefs_v1';
const EXODUSGAME_HERO_SCALE = 0.48;
// La mer est vue en coupe : une rive, puis le fond qui descend sous une seule surface. L'enfant s'y enfonce pas après pas et en ressort par la pente d'en face.
const EXODUSGAME_SHORE = 96;                              // où la plage commence à descendre
const EXODUSGAME_SURFACE = 6;                             // la surface de l'eau, sous la plage
// Le fond à partir de la plage : sous la surface, il y a 10 (chevilles), 22 (genoux), 40 (taille) puis 57 (menton) à chacun des quatre pas.
const EXODUSGAME_SLOPE = [[0, 0], [12, 16], [40, 28], [68, 46], [96, 63]];
const EXODUSGAME_DEPTH = 63;
const EXODUSGAME_CAM = 40;                                // devant la mer, l'image monte d'autant pour montrer le fond
const EXODUSGAME_STRIDE = 28;
// Les Dix Paroles, par leurs premiers mots (Exode 20) : la Table de droite, puis celle de gauche.
const EXODUSGAME_TABLETS = [['אָנֹכִי', 'לֹא יִהְיֶה', 'לֹא תִשָּׂא', 'זָכוֹר', 'כַּבֵּד'], ['לֹא תִרְצָח', 'לֹא תִנְאָף', 'לֹא תִגְנֹב', 'לֹא תַעֲנֶה', 'לֹא תַחְמֹד']];
const EXODUSGAME_CUES = [[0.5, 'thunder'], [1.7, 'thunder'], [2.6, 'shofar']];
const EXODUSGAME_EFFECT = 2.6;                            // secondes que dure l'animation d'une plaie
const EXODUSGAME_BEASTS = ['lion', 'bear', 'wolf', 'tiger', 'leopard', 'hyena', 'snake', 'elephant'];   // dessins de l'arche (js/arkGameArt.js)
const EXODUSGAME_SONG = { boy: 'אָשִׁירָה לַה׳ כִּי גָאֹה גָּאָה', girl: 'שִׁירוּ לַה׳ כִּי גָאֹה גָּאָה' };   // Exode 15:1 et 15:21

function openExodusGame(fromScreen) {
    exodusgameReturn = fromScreen || 'screen-main';
    showScreen('screen-exodusgame', 'forward');
    const raw = QuizUI.loadPrefs(EXODUSGAME_PREFS_KEY);
    if (raw && ExodusGameCore.LEVELS.indexOf(raw.level) >= 0) exodusgameLevel = raw.level;
    if (raw && ExodusGameArt.KINDS.indexOf(raw.hero) >= 0) exodusgameHero = raw.hero;
    exodusgameWire();
    if (typeof loadShofarSound === 'function') loadShofarSound();
    if (typeof loadSinaiThunder === 'function') loadSinaiThunder();
    exodusgameSetup();
}

function exodusgameBack() { exodusgameStop(); gamesBackTo(exodusgameReturn); }

function exodusgameStop() {
    cancelAnimationFrame(exodusgameFrame);
    clearTimeout(exodusgameTimer);
    if (typeof stopShofarSound === 'function') stopShofarSound();
    if (typeof stopSinaiThunder === 'function') stopSinaiThunder();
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
    exodusgameEffect = null;
    exodusgameCue = 0;
    QuizUI.phase('exodusgame', 'play');
    exodusgameImage('chariot', ExodusGameArt.iconSrc('chariot'));
    EXODUSGAME_BEASTS.concat('frog', 'cow').forEach(id => exodusgameImage('ark_' + id, ArkGameArt.src(id)));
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
    // Au Sinaï, on regarde d'abord : « Continuer » vient après les Tables.
    if (g.scene === 'torah' && g.t >= ExodusGameCore.TORAH.ready) labels.torah = 'btn_continue';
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
    if (exodusgameHero === 'girl' && typeof playTambourineSound === 'function') playTambourineSound();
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
    if (typeof stopShofarSound === 'function') stopShofarSound();
    if (typeof stopSinaiThunder === 'function') stopSinaiThunder();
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
    // Les sons du Sinaï suivent l'image (une pause les retient).
    while (g.scene === 'torah' && exodusgameCue < EXODUSGAME_CUES.length && g.t >= EXODUSGAME_CUES[exodusgameCue][0]) {
        const sound = EXODUSGAME_CUES[exodusgameCue][1] === 'shofar' ? window.playShofarSound : window.playSinaiThunder;
        if (typeof sound === 'function') sound();
        if (typeof triggerHaptic === 'function') triggerHaptic('place');
        exodusgameCue += 1;
    }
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
    if (g.scene === 'torah' && g.t >= ExodusGameCore.TORAH.tablets) return t('exodusgame.note_tablets');
    return t('exodusgame.note_' + g.scene);
}

function exodusgameEvent(e) {
    const g = exodusgame;
    if (e.type === 'over') {
        exodusgameState = 'done';
        exodusgameNote(t(g.won ? 'exodusgame.won' : 'exodusgame.lost'));
        exodusgameTimer = setTimeout(exodusgameFinish, g.won ? 400 : 1600);
    } else if (e.type === 'got') {
        arcadeSound('good');
        // Une plaie attrapée : elle s'abat à l'image pendant que la course continue.
        const n = ExodusGameCore.STEPS.findIndex(step => step.id === e.id);
        if (n < ExodusGameCore.PLAGUES) exodusgameEffect = { id: e.id, start: exodusgameClock };
        exodusgameNote(g.step === ExodusGameCore.PLAGUES ? t('exodusgame.act_exodus') : e.id === 'darkness' ? t('exodusgame.note_darkness') : t('exodusgame.got', { name: exodusgameName(e.id) }));
    } else if (e.type === 'wrong') {
        arcadeSound('bad');
        const hint = g.level === 'hard' ? ' ' + t('exodusgame.wrong_hint', { name: exodusgameName(ExodusGameCore.current(g).id) }) : '';
        exodusgameNote(t('exodusgame.wrong', { name: exodusgameName(e.id) }) + hint);
    } else if (e.type === 'scene') {
        if (e.id === 'split' || e.id === 'song') arcadeSound('good');
        if (e.id === 'wade' && typeof triggerHaptic === 'function') triggerHaptic('light');
        if (!e.id) { exodusgameMountFrom = g.dist; exodusgameNotes = []; }
        exodusgameNote(e.id ? exodusgameSceneNote() : t('exodusgame.act_sinai'));
    } else if (e.type === 'tablets') {
        arcadeSound('good');
        exodusgameNote(exodusgameSceneNote());
    } else if (e.type === 'ready') {
        exodusgameButton();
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

// Le sol des scènes de la mer, de gauche à droite : des points [x, y]. Tout ce qui est plus bas que la surface est sous l'eau.
function exodusgameBed(g) {
    const W = ExodusGameCore.W, G = ExodusGameCore.GROUND, deep = G + EXODUSGAME_DEPTH;
    if (g.scene === 'song') return [[-400, deep], [40, deep], [140, G], [W + 400, G]];
    if (g.scene === 'climb') {
        const foot = exodusgameBank(g);
        return [[-400, deep], [foot, deep], [foot + 100, G], [W + 400, G]];
    }
    let shore = EXODUSGAME_SHORE;
    if (g.scene === 'leave') shore = exodusgameMix(W + 40, EXODUSGAME_SHORE, exodusgameEase(g.t / 3.2));
    // Pendant la traversée, la plage s'éloigne derrière.
    if (g.scene === 'cross') shore -= 240 * exodusgameEase(g.t / 1.4);
    return [[-400, G]].concat(EXODUSGAME_SLOPE.map(p => [shore + p[0], G + p[1]]), [[W + 400, deep]]);
}

// Le pied de la pente d'en face, qui arrive par la droite.
function exodusgameBank(g) { return exodusgameMix(ExodusGameCore.W + 10, 40, exodusgameEase(g.t / 2.6)); }

// La hauteur du sol sous `x`.
function exodusgameFloor(g, x) {
    if (!g.scene || g.scene === 'torah') return ExodusGameCore.GROUND;
    const bed = exodusgameBed(g);
    for (let i = 1; i < bed.length; i++) {
        const a = bed[i - 1], b = bed[i];
        if (x <= b[0]) return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return bed[bed.length - 1][1];
}

function exodusgameCam(g) {
    if (!g.scene || g.scene === 'torah') return 0;
    return g.scene === 'leave' ? EXODUSGAME_CAM * exodusgameEase((g.t - 0.8) / 2.4) : EXODUSGAME_CAM;
}

function exodusgamePath(ctx, points) {
    ctx.beginPath();
    points.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
}

// Le sable des scènes de la mer, avec ses cailloux qui défilent quand on avance.
function exodusgameSand(ctx, g) {
    const bed = exodusgameBed(g), W = ExodusGameCore.W;
    exodusgamePath(ctx, bed.concat([[W + 400, 420], [-400, 420]]));
    ctx.fillStyle = '#e9c98a';
    ctx.fill();
    exodusgamePath(ctx, bed);
    ctx.strokeStyle = '#c2934c';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let x = -((g.dist) % 90); x < W + 90; x += 90) {
        exodusgameDisc(ctx, x + 20, exodusgameFloor(g, x + 20) + 18, 3, '#c2934c');
        exodusgameDisc(ctx, x + 62, exodusgameFloor(g, x + 62) + 34, 2, '#c2934c');
    }
}

// L'eau, entre la surface et le fond. `front` : la couche transparente, passée devant l'enfant, avec la ligne de la surface.
function exodusgameWater(ctx, g, front) {
    const W = ExodusGameCore.W, G = ExodusGameCore.GROUND;
    let surface = G + EXODUSGAME_SURFACE;
    // Le vent d'est chasse l'eau : la surface s'enfonce jusqu'à découvrir le fond.
    if (g.scene === 'split') surface = exodusgameMix(surface, G + EXODUSGAME_DEPTH + 9, exodusgameEase((g.t - 0.4) / 2));
    if (g.scene === 'cross' || g.scene === 'climb' || surface >= G + EXODUSGAME_DEPTH + 8) return;
    ctx.save();
    exodusgamePath(ctx, [[-400, -100]].concat(exodusgameBed(g), [[W + 400, -100]]));
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = front ? 'rgba(47,127,196,0.55)' : '#2f7fc4';
    ctx.fillRect(-400, surface, W + 800, 200);
    if (front) {
        const wave = Math.sin(exodusgameClock * 3) * 2;
        let line = 'M-40 ' + surface;
        for (let x = -40; x < W + 40; x += 40) line += 'q10 ' + (-4 - wave) + ' 20 0t20 0';
        ctx.strokeStyle = '#e9f6ff';
        ctx.lineWidth = 3;
        ctx.stroke(new Path2D(line));
    } else {
        ctx.strokeStyle = 'rgba(233,246,255,0.45)';
        ctx.lineWidth = 2;
        for (let row = 0; row < 2; row++) {
            for (let x = ((row * 41 + exodusgameClock * (9 + row * 6)) % 78) - 40; x < W + 40; x += 78) ctx.stroke(new Path2D('M' + x + ' ' + (surface + 16 + row * 22) + 'q9-5 18 0'));
        }
    }
    ctx.restore();
}

// La muraille d'eau de la traversée : de la crête `top` au fond de la mer, entre `from` et `until`.
function exodusgameWall(ctx, g, top, from, until) {
    const W = ExodusGameCore.W, G = ExodusGameCore.GROUND, foot = G + EXODUSGAME_DEPTH;
    const surface = G + EXODUSGAME_SURFACE;
    const swell = Math.max(0, Math.min(1, (surface - top) / 60));
    ctx.save();
    ctx.beginPath();
    ctx.rect(from, -100, Math.max(0, until - from), 500);
    ctx.clip();
    const crest = 'M-40 ' + (top + 12 * swell) + 'Q5 ' + (top - 16 * swell) + ' 50 ' + (top + 10 * swell) + 'T140 ' + (top + 4 * swell) + 'T230 ' + (top + 12 * swell) + 'T320 ' + top + 'T' + (W + 60) + ' ' + (top + 8 * swell);
    exodusgameShape(ctx, crest + 'V' + (foot + 8) + 'H-40Z', '#2f7fc4');
    ctx.strokeStyle = '#e9f6ff';
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D(crest));
    // La muraille est debout : des coulures claires, des poissons, et l'écume au pied.
    if (foot - top > 100) {
        exodusgameRepeat(ctx, g.dist, 0.55, 70, () => {
            ctx.strokeStyle = 'rgba(233,246,255,0.3)';
            ctx.lineWidth = 3;
            ctx.stroke(new Path2D('M20 ' + (top + 22) + 'q-6 30 0 55t-2 ' + Math.max(8, foot - top - 90) + 'M52 ' + (top + 34) + 'q5 24 0 44'));
            [[8, -3, 9], [24, 0, 7], [40, -4, 10], [58, 0, 8]].forEach(c => exodusgameDisc(ctx, c[0], foot + c[1], c[2], '#e9f6ff'));
        });
        exodusgameRepeat(ctx, g.dist, 0.55, 190, () => {
            exodusgameShape(ctx, 'M40 ' + (top + 70) + 'q14-12 30 0q-16 12-30 0l-10-8v16Z', '#f0a43a');
            exodusgameShape(ctx, 'M130 ' + (top + 122) + 'q10-9 22 0q-12 9-22 0l-8-6v12Z', '#8fd0f5');
            exodusgameDisc(ctx, 64, top + 68, 1.8, '#1c1c1c');
        });
    }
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

// La colonne de feu, qui éclaire la nuit et va devant Israël (Rachi sur Exode 14:20).
function exodusgameFirePillar(ctx, alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const x = 316, glow = ctx.createRadialGradient(x, 150, 10, x, 150, 150);
    glow.addColorStop(0, 'rgba(255,190,90,0.6)');
    glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 150, 0, 300, 300);
    // Trois flammes l'une dans l'autre, larges en bas, en pointe en haut, qui ondulent.
    [[15, 34, '#f0812c'], [9.5, 60, '#ffb84a'], [4.5, 92, '#ffe9a8']].forEach(layer => {
        const top = layer[1], left = [], right = [];
        for (let k = 0; k <= 16; k++) {
            const f = k / 16, y = 330 - (330 - top) * f, wide = layer[0] * Math.pow(1 - f, 0.55) * (1 + 0.16 * Math.sin(exodusgameClock * 7 - k * 1.3)), sway = Math.sin(exodusgameClock * 3.2 - k * 0.55) * 5 * f;
            left.push((x + sway - wide).toFixed(1) + ' ' + y.toFixed(1));
            right.unshift((x + sway + wide).toFixed(1) + ' ' + y.toFixed(1));
        }
        exodusgameShape(ctx, 'M' + left.concat(right).join('L') + 'Z', layer[2]);
    });
    ctx.restore();
}

// Le décor des scènes de la mer, derrière l'enfant : le ciel, puis, l'image relevée, les Égyptiens, la nuée, les murailles, l'eau et le sable.
function exodusgameSeaScene(ctx, g) {
    const W = ExodusGameCore.W, G = ExodusGameCore.GROUND, scene = g.scene, t = g.t;
    const surface = G + EXODUSGAME_SURFACE, high = G - 142;
    // Les heures du récit : on arrive de jour (Exode 14:10), la nuit tombe quand la nuée passe derrière le camp (14:19-20), la mer s'ouvre et l'on traverse de nuit (14:21-24),
    // et le jour se lève à la sortie de l'eau (14:27).
    const night = scene === 'command' ? exodusgameEase(t / 0.8) : scene === 'wade' || scene === 'split' || scene === 'cross' ? 1 : scene === 'climb' ? 1 - exodusgameEase((t - 0.6) / 3) : 0;
    const dawn = scene === 'climb' ? 1 - night : scene === 'song' ? 1 - exodusgameEase(t / 3) : 0;
    const sky = [[191, 74, 246], [224, 90, 196], [245, 134, 160]].map(c => Math.round(exodusgameMix(exodusgameMix(c[0], c[2], dawn), c[1], night)));
    ctx.fillStyle = 'rgb(' + sky.join(',') + ')';
    ctx.fillRect(0, 0, W, ExodusGameCore.H);
    ctx.save();
    ctx.globalAlpha = 1 - night;
    if (scene === 'climb' || scene === 'song') exodusgameDisc(ctx, 318, exodusgameMix(200, 110, scene === 'song' ? 1 : dawn), 20, '#ffd25a');
    else exodusgameDisc(ctx, 310, 70, 20, '#ffd25a');
    ctx.globalAlpha = night;
    exodusgameDisc(ctx, 128, 62, 14, '#f4f1de');
    for (let k = 0; k < 26; k++) exodusgameDisc(ctx, exodusgameRandom(k + 60) * W, 14 + exodusgameRandom(k + 90) * 130, 0.8 + exodusgameRandom(k + 120) * 0.8, '#fdf6d8');
    ctx.restore();
    ctx.translate(0, -exodusgameCam(g));
    if (scene === 'leave') {
        // Le désert s'arrête où la mer commence.
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, exodusgameBed(g)[1][0], G);
        ctx.clip();
        exodusgameDesert(ctx, g);
        ctx.restore();
    }
    if (scene === 'leave' || scene === 'shore' || scene === 'pray' || scene === 'command' || scene === 'wade') {
        const seen = scene === 'leave' ? exodusgameEase((t - 1.8) / 1.5) : 1;
        if (seen > 0) exodusgameEgyptians(ctx, seen, scene === 'shore' ? exodusgameEase(t / 6) * 8 : scene === 'leave' ? 0 : 8);
        if (scene === 'command') exodusgameCloudPillar(ctx, exodusgameEase(t));
        if (scene === 'wade') exodusgameCloudPillar(ctx, 1);
    } else if (scene === 'split') {
        const open = exodusgameEase((t - 0.4) / 2.6);
        exodusgameEgyptians(ctx, 1 - open, 8);
        // L'eau se dresse : la muraille monte de la surface pendant que le fond se découvre.
        if (open > 0) exodusgameWall(ctx, g, exodusgameMix(surface, high, open), EXODUSGAME_SHORE - 6, W);
        exodusgameCloudPillar(ctx, 1 - exodusgameEase((t - 3) / 1.5));
    } else if (scene === 'cross') {
        exodusgameWall(ctx, g, high, EXODUSGAME_SHORE - 6 - 240 * exodusgameEase(t / 1.4), W);
        exodusgameFirePillar(ctx, exodusgameEase((t - 0.4) / 1.2));
    } else if (scene === 'climb') {
        // Une fois l'enfant sur l'autre rive, la mer se referme derrière et redevient plate.
        exodusgameWall(ctx, g, exodusgameMix(high, surface, exodusgameEase((t - 2.4) / 1.4)), -40, exodusgameBank(g) + 90);
        exodusgameFirePillar(ctx, 1 - exodusgameEase(t / 1.4));
    }
    exodusgameWater(ctx, g, false);
    exodusgameSand(ctx, g);
    if (scene === 'split') {
        // Le vent d'est souffle de droite à gauche.
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 7; k++) {
            const x = W - ((exodusgameClock * 210 + k * 83) % (W + 80)), y = 80 + k * 24;
            ctx.stroke(new Path2D('M' + x + ' ' + y + 'q22-8 44 0t26-2'));
        }
    }
}

// L'Égypte reste à l'image le temps que la dixième plaie soit passée.
function exodusgameAct(g) {
    if (g.step < ExodusGameCore.PLAGUES || (exodusgameEffect && exodusgameEffect.id === 'firstborn')) return 'egypt';
    return g.step < 12 ? 'desert' : 'sinai';
}

// Un nombre « au hasard » mais toujours le même pour `k` : les grenouilles ne sautent pas de place d'une image à l'autre.
function exodusgameRandom(k) {
    const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453;
    return v - Math.floor(v);
}

function exodusgamePicture(ctx, key, x, y, w, h, angle, flip) {
    const img = exodusgameImages[key];
    if (!img || !img.complete) return;
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
}

// L'animation de la plaie, sur le décor et derrière les médaillons et l'enfant.
function exodusgamePlague(ctx, g) {
    if (!exodusgameEffect || g.scene) return;
    const age = exodusgameClock - exodusgameEffect.start;
    if (age >= EXODUSGAME_EFFECT) { exodusgameEffect = null; return; }
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND, id = exodusgameEffect.id, R = exodusgameRandom;
    const fade = Math.min(1, age / 0.25, (EXODUSGAME_EFFECT - age) / 0.5);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    if (id === 'blood') {
        // Le Nil coule au pied des pyramides et devient rouge ; des gouttes tombent.
        const red = exodusgameEase((age - 0.2) / 0.9);
        const color = 'rgb(' + Math.round(exodusgameMix(47, 178, red)) + ',' + Math.round(exodusgameMix(127, 40, red)) + ',' + Math.round(exodusgameMix(196, 34, red)) + ')';
        let river = 'M0 222';
        for (let x = 0; x < W; x += 40) river += 'q10 -6 20 0t20 0';
        exodusgameShape(ctx, river + 'V250H0Z', color);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 12; k++) ctx.stroke(new Path2D('M' + ((k * 67 + age * 70) % (W + 40) - 20) + ' ' + (232 + (k % 3) * 6) + 'q7-4 14 0'));
        for (let k = 0; k < 22; k++) {
            const x = R(k) * W, y = 40 + ((age * 130 + R(k + 40) * 180) % 180);
            exodusgameShape(ctx, 'M' + x + ' ' + (y - 9) + 'q7 10 6 13a6 6 0 0 1-12 0q-1-3 6-13Z', 'rgba(192,57,43,' + red * 0.9 + ')');
        }
    } else if (id === 'frogs') {
        for (let k = 0; k < 34; k++) {
            const x = ((R(k) * (W + 120) - age * (30 + R(k + 7) * 60)) % (W + 120) + W + 120) % (W + 120) - 60;
            const hop = Math.abs(Math.sin(age * (4 + R(k + 3) * 3) + R(k + 5) * 6)) * (14 + R(k + 9) * 70);
            const size = 18 + R(k + 2) * 14;
            exodusgamePicture(ctx, 'ark_frog', x, floor - size / 2 + 6 - hop + R(k + 4) * 22, size, size * 0.88, 0, k % 2 === 0);
        }
    } else if (id === 'lice') {
        // La poussière du sol devient vermine (Exode 8:13) : elle monte et grouille partout.
        const rise = exodusgameEase(age / 1.3);
        ctx.strokeStyle = '#3a2a20';
        ctx.lineWidth = 1;
        for (let k = 0; k < 150; k++) {
            const x = R(k) * W + Math.sin(age * 9 + k) * 4, y = floor + 6 - rise * R(k + 11) * 190 + Math.cos(age * 11 + k) * 3;
            ctx.stroke(new Path2D('M' + (x - 4) + ' ' + (y - 3) + 'l8 6M' + (x + 4) + ' ' + (y - 3) + 'l-8 6M' + (x - 5) + ' ' + y + 'h10'));
            exodusgameDisc(ctx, x, y, 2.4, '#7a4a28');
        }
    } else if (id === 'beasts') {
        // Deux rangées de bêtes traversent le pays.
        for (let k = 0; k < 14; k++) {
            const back = k % 2 === 1, size = back ? 34 : 52;
            const x = W + 30 + k * 40 - age * (back ? 250 : 300);
            const y = (back ? 190 : floor - 20) - Math.abs(Math.sin(age * 10 + k)) * 7;
            exodusgamePicture(ctx, 'ark_' + EXODUSGAME_BEASTS[k % EXODUSGAME_BEASTS.length], x, y, size, size * 0.88, 0, true);
        }
    } else if (id === 'pestilence') {
        // Le bétail tombe malade et se couche ; un air verdâtre passe.
        const down = exodusgameEase((age - 0.4) / 1);
        for (let k = 0; k < 14; k++) {
            exodusgameDisc(ctx, ((k * 53 + age * 45) % (W + 60)) - 30, 190 + Math.sin(age * 2 + k) * 14 + (k % 3) * 14, 13 + (k % 4) * 4, 'rgba(140,170,70,0.3)');
        }
        for (let k = 0; k < 6; k++) exodusgamePicture(ctx, 'ark_cow', 40 + k * 62, floor - 22 + down * 10 - (k % 2) * 8, 54, 47, down * (k % 2 ? 0.55 : -0.55), k % 2 === 0);
    } else if (id === 'boils') {
        // La suie lancée vers le ciel retombe en poussière, et les boutons apparaissent (Exode 9:8-10).
        for (let k = 0; k < 90; k++) {
            const t = Math.max(0, age - R(k + 2) * 0.4);
            const x = 70 + (R(k) - 0.2) * 320 * t, y = 210 - (150 + R(k + 8) * 120) * t + 110 * t * t;
            if (y < floor) exodusgameDisc(ctx, x, y, 2 + R(k + 5) * 4, 'rgba(70,60,60,0.75)');
        }
        for (let k = 0; k < 40; k++) {
            const born = 0.8 + R(k + 20) * 0.9;
            if (age < born) continue;
            const x = R(k + 30) * W, y = 80 + R(k + 31) * 160, r = 3 + R(k + 32) * 4 + Math.sin((age - born) * 8) * 1;
            exodusgameDisc(ctx, x, y, r + 2, 'rgba(242,196,154,0.95)');
            exodusgameDisc(ctx, x, y, r * 0.65, '#d9443a');
        }
    } else if (id === 'hail') {
        ctx.fillStyle = 'rgba(70,90,120,0.4)';
        ctx.fillRect(0, 0, W, floor);
        // Des grêlons, certains avec du feu au cœur (Exode 9:24).
        for (let k = 0; k < 80; k++) {
            const y = ((age * (260 + R(k + 3) * 160) + R(k + 1) * 300) % 300) - 20, x = (R(k) * (W + 90) - y * 0.3) % W;
            const r = 3 + R(k + 2) * 4;
            if (y > floor) continue;
            exodusgameDisc(ctx, x, y, r + 1.5, '#6f8cb4');
            exodusgameDisc(ctx, x, y, r, '#ffffff');
            if (k % 4 === 0) exodusgameDisc(ctx, x, y, r * 0.55, '#f5861f');
        }
        if (age < 0.18 || (age > 1.1 && age < 1.24)) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(0, 0, W, floor); }
    } else if (id === 'locusts') {
        ctx.fillStyle = 'rgba(70,90,30,0.25)';
        ctx.fillRect(0, 0, W, floor);
        for (let k = 0; k < 90; k++) {
            const x = W + R(k) * 330 - age * (230 + R(k + 6) * 130), y = 24 + R(k + 1) * 220 + Math.sin(age * 12 + k) * 5;
            const size = 18 + R(k + 2) * 14;
            exodusgamePicture(ctx, 'locusts', x, y, size, size, Math.sin(age * 8 + k) * 0.15, true);
        }
    } else if (id === 'darkness') {
        // Les ténèbres sur l'Égypte, mais de la lumière autour des enfants d'Israël (Exode 10:23).
        const light = ctx.createRadialGradient(ExodusGameCore.HERO_X, floor - 45, 46, ExodusGameCore.HERO_X, floor - 45, 128);
        light.addColorStop(0, 'rgba(255,226,150,0.18)');
        light.addColorStop(0.45, 'rgba(10,12,30,0.55)');
        light.addColorStop(1, 'rgba(6,8,22,0.96)');
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, W, ExodusGameCore.H);
    } else {
        // La dernière nuit : la porte marquée protège la maison (Exode 12:13).
        ctx.fillStyle = 'rgba(18,24,58,0.72)';
        ctx.fillRect(0, 0, W, floor);
        for (let k = 0; k < 40; k++) exodusgameDisc(ctx, R(k) * W, R(k + 1) * 150, 1 + Math.abs(Math.sin(age * 4 + k)) * 1.4, '#fff7d0');
        exodusgameDisc(ctx, 312, 52, 18, '#f4f1de');
        const glow = ctx.createRadialGradient(224, 190, 10, 224, 190, 110);
        glow.addColorStop(0, 'rgba(255,220,130,0.85)');
        glow.addColorStop(1, 'rgba(255,220,130,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(110, 76, 228, 228);
        exodusgamePicture(ctx, 'firstborn', 224, floor - 55, 136, 136, 0, false);
    }
    ctx.restore();
}

// Le don de la Torah (Exode 19 et 20) : la nuit sur la montagne, la nuée, les éclairs, la fumée et le feu ; puis la lumière, et les deux Tables qui descendent.
function exodusgameTorah(ctx, g) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND, t = g.t, R = exodusgameRandom;
    const T = ExodusGameCore.TORAH.tablets;
    const dark = exodusgameEase(t / 1.4), light = exodusgameEase((t - T + 0.6) / 1.6);
    const tone = (from, storm, glory) => Math.round(exodusgameMix(exodusgameMix(from, storm, dark), glory, light));
    ctx.fillStyle = 'rgb(' + tone(247, 34, 70) + ',' + tone(207, 30, 52) + ',' + tone(154, 70, 120) + ')';
    ctx.fillRect(0, 0, W, ExodusGameCore.H);
    // La montagne tremble tant que gronde le tonnerre.
    const shake = t > 0.5 && t < T ? Math.sin(t * 47) * 2.2 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    // Des rayons d'or tournent autour du sommet.
    if (light > 0) {
        ctx.save();
        ctx.translate(180, 122);
        ctx.rotate(exodusgameClock * 0.25);
        for (let k = 0; k < 16; k++) {
            ctx.rotate(Math.PI / 8);
            exodusgameShape(ctx, 'M0 0L-18 -320H18Z', 'rgba(255,221,130,' + (k % 2 ? 0.2 : 0.4) * light + ')');
        }
        ctx.restore();
    }
    exodusgameShape(ctx, 'M10 250L148 138Q180 112 212 138L350 250Z', '#8a6c52');
    exodusgameShape(ctx, 'M180 122Q202 124 212 138L350 250H236Z', '#6d533e');
    // Le feu au sommet (Exode 19:18).
    const burn = exodusgameEase((t - 1) / 1);
    if (burn > 0) {
        for (let k = 0; k < 11; k++) {
            const x = 156 + k * 5, h = (14 + R(k) * 22 + Math.sin(exodusgameClock * 11 + k * 2) * 7) * burn;
            exodusgameShape(ctx, 'M' + (x - 7) + ' 136Q' + (x - 8) + ' ' + (136 - h / 2) + ' ' + x + ' ' + (136 - h) + 'Q' + (x + 8) + ' ' + (136 - h / 2) + ' ' + (x + 7) + ' 136Z', k % 2 ? 'rgba(255,196,60,0.95)' : 'rgba(245,110,40,0.9)');
        }
    }
    // La fumée monte « comme la fumée d'une fournaise ».
    for (let k = 0; k < 14; k++) {
        const rise = (exodusgameClock * 26 + R(k) * 90) % 90;
        exodusgameDisc(ctx, 180 + (R(k + 3) - 0.5) * 60 + Math.sin(exodusgameClock + k) * 6, 130 - rise, 8 + rise * 0.18, 'rgba(120,116,140,' + Math.max(0, (0.5 - rise / 200) * burn * (1 - light * 0.8)) + ')');
    }
    // La nuée épaisse descend, puis s'écarte pour laisser passer la lumière (Exode 19:16).
    const down = exodusgameEase(t / 1.6), part = exodusgameEase((t - T + 0.3) / 1.2);
    for (let k = 0; k < 16; k++) {
        const side = k % 2 ? 1 : -1;
        const x = 180 + side * (14 + (k >> 1) * 24 + part * 150), y = -40 + down * (78 + R(k) * 34) + Math.sin(exodusgameClock * 1.3 + k) * 3;
        exodusgameDisc(ctx, x, y, 26 + R(k + 7) * 14, k % 3 ? '#565274' : '#6a6688');
    }
    // Les éclairs.
    [0.5, 1.15, 1.7, 2.4, 3.1].forEach((at, i) => {
        if (t < at || t > at + 0.22) return;
        const x = [78, 282, 130, 244, 60][i];
        ctx.strokeStyle = '#fff6a8';
        ctx.lineWidth = 4;
        ctx.stroke(new Path2D('M' + x + ' 40l14 40l-12 6l20 46l-10 4l14 42'));
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(-10, 0, W + 20, floor);
    });
    // Le son du chofar : des ondes qui s'élargissent.
    for (let k = 0; k < 4; k++) {
        const age = t - 2.6 - k * 0.35;
        if (age < 0 || age > 1.4) continue;
        ctx.strokeStyle = 'rgba(255,231,160,' + (1 - age / 1.4) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(180, 122, 20 + age * 160, 0, Math.PI * 2);
        ctx.stroke();
    }
    exodusgameGround(ctx, g, '#c9a063');
    ctx.restore();
}

// Les deux Tables, carrées (Bava Batra 14a) et de saphir (Tan'houma), leurs mots qui s'allument un à un.
function exodusgameTablets(ctx, g) {
    const W = ExodusGameCore.W, t = g.t, T = ExodusGameCore.TORAH.tablets, R = exodusgameRandom;
    if (t < T) return;
    // Une pluie d'étincelles.
    const spark = exodusgameEase((t - T - 1) / 1);
    for (let k = 0; k < 46; k++) {
        const x = R(k) * W, y = (exodusgameClock * (24 + R(k + 2) * 40) + R(k + 5) * 250) % 250, r = (1.5 + R(k + 9) * 3) * spark;
        if (r <= 0) continue;
        exodusgameShape(ctx, 'M' + x + ' ' + (y - r * 2) + 'L' + (x + r / 2) + ' ' + (y - r / 2) + 'L' + (x + r * 2) + ' ' + y + 'L' + (x + r / 2) + ' ' + (y + r / 2) + 'L' + x + ' ' + (y + r * 2) + 'L' + (x - r / 2) + ' ' + (y + r / 2) + 'L' + (x - r * 2) + ' ' + y + 'L' + (x - r / 2) + ' ' + (y - r / 2) + 'Z', k % 3 ? '#ffe58a' : '#ffffff');
    }
    const come = exodusgameEase((t - T) / 1.4), size = 100;
    ctx.save();
    ctx.translate(180, exodusgameMix(-80, 72, come) + Math.sin(exodusgameClock * 2) * 2);
    ctx.scale(exodusgameMix(0.35, 1, come), exodusgameMix(0.35, 1, come));
    const halo = ctx.createRadialGradient(0, 0, 20, 0, 0, 150);
    halo.addColorStop(0, 'rgba(255,238,170,0.9)');
    halo.addColorStop(1, 'rgba(255,238,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-150, -150, 300, 300);
    [1, 0].forEach(side => {
        // La première Table est à droite : on lit de droite à gauche.
        const left = side ? -size - 4 : 4;
        const stone = ctx.createLinearGradient(left, -size / 2, left + size, size / 2);
        stone.addColorStop(0, '#5b8fe8');
        stone.addColorStop(1, '#1c3a86');
        ctx.fillStyle = stone;
        ctx.fillRect(left, -size / 2, size, size);
        ctx.strokeStyle = '#ffd45e';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(left, -size / 2, size, size);
        ctx.fillStyle = '#fff3c4';
        ctx.font = '700 15px "HX Frank", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        EXODUSGAME_TABLETS[side].forEach((word, i) => {
            const born = T + 1.5 + (side * 5 + i) * 0.2;
            if (t < born) return;
            ctx.globalAlpha = exodusgameEase((t - born) / 0.3);
            ctx.fillText(word, left + size / 2, -size / 2 + 14 + i * 18);
            ctx.globalAlpha = 1;
        });
        ctx.direction = 'ltr';
    });
    ctx.restore();
}

// La réponse du peuple (Exode 24:7), en bas de l'image.
function exodusgameAnswer(ctx, g) {
    const alpha = exodusgameEase((g.t - ExodusGameCore.TORAH.tablets - 3.6) / 0.6);
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(96, 232, 252, 58, 14);
    else ctx.rect(96, 232, 252, 58);
    ctx.fill();
    ctx.fillStyle = '#26303f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.font = '700 21px "HX Frank", serif';
    ctx.fillText('נַעֲשֶׂה וְנִשְׁמָע', 222, 252);
    ctx.direction = 'ltr';
    ctx.font = '600 11.5px system-ui, sans-serif';
    ctx.fillText(t('exodusgame.answer'), 222, 276);
    ctx.restore();
}

function exodusgameScene(ctx, g) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    if (g.scene === 'torah') { exodusgameTorah(ctx, g); return; }
    if (g.scene) { exodusgameSeaScene(ctx, g); return; }
    const act = exodusgameAct(g);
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
    else if (scene === 'climb') { x = exodusgameMix(x, 220, exodusgameEase((g.t - 1.6) / 2)); if (g.t > 3.6) pose = 'front'; }
    else if (scene === 'song') { x = 220; pose = 'sing'; }
    else if (scene === 'torah') { x = 48; pose = g.t < 2.4 ? 'worried' : g.t < ExodusGameCore.TORAH.tablets + 1.6 ? 'pray' : 'sing'; }
    else if (exodusgameState === 'ready' || g.won) pose = 'front';
    else if (g.h > 0) pose = 'run1';
    let feet = exodusgameFloor(g, x) - g.h;
    // Il danse en chantant : un petit rebond, plus haut après un toucher.
    if (scene === 'torah' && pose === 'sing') feet -= Math.abs(Math.sin(exodusgameClock * 4)) * 5;
    if (scene === 'song') feet -= Math.abs(Math.sin(exodusgameClock * 4)) * 5 + Math.max(0, 0.3 - (exodusgameClock - exodusgameBeat)) * 40;
    return { x: x, pose: pose, feet: feet };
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
    const key = g.scene === 'song' || g.scene === 'torah' ? g.scene : g.scene ? 'sea' : exodusgameAct(g);
    if (exodusgameActKey && key !== exodusgameActKey) {
        const old = document.createElement('canvas');
        old.width = canvas.width;
        old.height = canvas.height;
        old.getContext('2d').drawImage(canvas, 0, 0);
        exodusgameFade = { canvas: old, start: exodusgameClock };
    }
    exodusgameActKey = key;
    ctx.setTransform(canvas.width / ExodusGameCore.W, 0, 0, canvas.width / ExodusGameCore.W, 0, 0);
    ctx.save();
    exodusgameScene(ctx, g);
    const floor = ExodusGameCore.GROUND;
    exodusgamePlague(ctx, g);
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
    // Une ombre au sec seulement.
    if (!g.scene || exodusgameFloor(g, hero.x) <= floor + 2) {
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.beginPath();
        ctx.ellipse(hero.x, exodusgameFloor(g, hero.x) + 2, (g.scene === 'song' ? 42 : 28) - Math.min(12, g.h / 8), 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    if (img && img.complete) {
        const box = ExodusGameArt.BOX, k = g.scene === 'song' ? 0.64 : EXODUSGAME_HERO_SCALE;
        // Après un choc, il clignote.
        ctx.globalAlpha = g.safe > 0 && !g.scene && Math.floor(g.safe * 10) % 2 === 0 ? 0.45 : 1;
        ctx.drawImage(img, hero.x + box.x * k, hero.feet + box.y * k - (hero.pose === 'run2' && g.h === 0 ? 2 : 0), box.w * k, box.h * k);
        ctx.globalAlpha = 1;
    }
    if (g.scene && g.scene !== 'torah') exodusgameWater(ctx, g, true);
    ctx.restore();
    if (g.scene === 'torah') { exodusgameTablets(ctx, g); exodusgameAnswer(ctx, g); }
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
