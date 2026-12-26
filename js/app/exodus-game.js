// =========================================================================
// === « SORTIE D'ÉGYPTE » : LE JEU DE COURSE (onglet « Jouer ») ===
// =========================================================================
// Les règles sont dans js/exodusGameCore.js, les dessins des enfants et des médaillons dans js/exodusGameArt.js. Ici : le choix du personnage, la boucle
// d'animation, le décor (dessiné sur le canevas : Égypte, désert, mer ouverte, Sinaï), le saut et la fin de partie.

let exodusgame = null;
let exodusgameReturn = 'screen-main';
let exodusgameLevel = 'easy';
let exodusgameHero = 'boy';
let exodusgameState = 'ready';    // 'ready', 'run', 'paused', 'done'
let exodusgameFrame = 0;          // requestAnimationFrame en cours
let exodusgameTimer = 0;          // la fin de partie, un instant après le dernier médaillon
let exodusgameLast = 0;
let exodusgameWired = false;
const exodusgameImages = {};

const EXODUSGAME_PREFS_KEY = 'torahaxe_exodusgame_prefs_v1';
const EXODUSGAME_HERO_SCALE = 0.48;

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
    QuizUI.phase('exodusgame', 'play');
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
    const goal = document.getElementById('exodusgame-goal');
    toolClear(goal);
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

// Toucher la scène ou « Sauter » : partir, sauter, reprendre.
function exodusgameTap() {
    if (!exodusgame || exodusgame.over) return;
    if (exodusgameState !== 'run') { exodusgameRun(); return; }
    ExodusGameCore.jump(exodusgame);
}

function exodusgameRun() {
    exodusgameState = 'run';
    exodusgameNote('');
    exodusgamePauseLabel();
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
    ExodusGameCore.tick(g, dt).forEach(exodusgameEvent);
    exodusgameDraw();
    if (!g.over) exodusgameFrame = requestAnimationFrame(exodusgameLoop);
}

function exodusgameEvent(e) {
    const g = exodusgame;
    if (e.type === 'over') {
        exodusgameState = 'done';
        exodusgameNote(t(g.won ? 'exodusgame.won' : 'exodusgame.lost'));
        exodusgameTimer = setTimeout(exodusgameFinish, 1600);
    } else if (e.type === 'got') {
        arcadeSound('good');
        const acts = { 10: 'act_exodus', 11: 'act_sea', 12: 'act_sinai' };
        exodusgameNote(acts[g.step] ? t('exodusgame.' + acts[g.step]) : t('exodusgame.got', { name: exodusgameName(e.id) }));
    } else if (e.type === 'wrong') {
        arcadeSound('bad');
        const hint = g.level === 'hard' ? ' ' + t('exodusgame.wrong_hint', { name: exodusgameName(ExodusGameCore.current(g).id) }) : '';
        exodusgameNote(t('exodusgame.wrong', { name: exodusgameName(e.id) }) + hint);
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

function exodusgameScene(ctx, g) {
    const W = ExodusGameCore.W, floor = ExodusGameCore.GROUND;
    const act = g.step < ExodusGameCore.PLAGUES ? 'egypt' : ['desert', 'sea', 'sinai', 'sinai'][g.step - ExodusGameCore.PLAGUES];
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
        exodusgameRepeat(ctx, g.dist, 0.15, 300, () => exodusgameShape(ctx, 'M0 250Q75 190 150 232T300 250Z', '#e3bd7a'));
        exodusgameRepeat(ctx, g.dist, 0.4, 330, () => {
            exodusgameShape(ctx, 'M200 250q-3-34 5-62l7 1q-7 30-4 61Z', '#8a5a2c');
            exodusgameShape(ctx, 'M209 188q-22-12-38 6q22-6 38-6q-8-26-32-22q22 4 32 22q8-28 32-20q-22 2-32 20q24-10 34 10q-16-14-34-10Z', '#4f9a4a');
        });
    } else if (act === 'sea') {
        // La mer est ouverte : sa muraille d'eau défile derrière, avec des poissons.
        exodusgameShape(ctx, 'M0 250V120Q45 92 90 118T180 112T270 120T360 108V250Z', '#2f7fc4');
        ctx.strokeStyle = '#e9f6ff';
        ctx.lineWidth = 4;
        ctx.stroke(new Path2D('M0 120Q45 92 90 118T180 112T270 120T360 108'));
        // La muraille est debout : des coulures claires, et l'écume au pied, là où elle s'arrête au bord du chemin sec.
        exodusgameRepeat(ctx, g.dist, 0.55, 70, () => {
            ctx.strokeStyle = 'rgba(233,246,255,0.3)';
            ctx.lineWidth = 3;
            ctx.stroke(new Path2D('M20 130q-6 30 0 55t-2 52M52 142q5 24 0 44'));
            [[8, 246, 9], [24, 249, 7], [40, 245, 10], [58, 249, 8]].forEach(c => exodusgameDisc(ctx, c[0], c[1], c[2], '#e9f6ff'));
        });
        exodusgameRepeat(ctx, g.dist, 0.55, 190, () => {
            exodusgameShape(ctx, 'M40 170q14-12 30 0q-16 12-30 0l-10-8v16Z', '#f0a43a');
            exodusgameShape(ctx, 'M130 212q10-9 22 0q-12 9-22 0l-8-6v12Z', '#8fd0f5');
            exodusgameDisc(ctx, 64, 168, 1.8, '#1c1c1c');
        });
    } else {
        ctx.strokeStyle = '#fff3c4';
        ctx.lineWidth = 6;
        ctx.stroke(new Path2D('M262 96L220 40M262 96V30M262 96L304 40M262 96L200 76M262 96L324 76'));
        exodusgameShape(ctx, 'M150 250L236 116Q262 82 288 118L360 232V250Z', '#97745a');
        exodusgameShape(ctx, 'M262 96Q284 100 288 118L360 232V250H290Z', '#7d5e48');
        [[236, 118, 24], [262, 104, 30], [290, 120, 22]].forEach(c => exodusgameDisc(ctx, c[0], c[1], c[2] * 0.7, '#fbfbfd'));
    }
    ctx.fillStyle = act === 'sea' ? '#e9c98a' : '#d9ae66';
    ctx.fillRect(0, floor, W, ExodusGameCore.H - floor);
    ctx.fillStyle = '#c2934c';
    ctx.fillRect(0, floor, W, 3);
    exodusgameRepeat(ctx, g.dist, 1, 90, () => {
        exodusgameDisc(ctx, 20, floor + 18, 3, '#c2934c');
        exodusgameDisc(ctx, 62, floor + 34, 2, '#c2934c');
    });
}

function exodusgameDraw() {
    const g = exodusgame;
    const canvas = document.getElementById('exodusgame-canvas');
    if (!g || !canvas.width) return;
    const ctx = canvas.getContext('2d');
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
    // Le personnage : debout avant le départ ; il court (deux pas qui alternent) ; en l'air, la grande foulée.
    const step = exodusgameState !== 'ready' && g.h === 0 && Math.floor(g.dist / 22) % 2 === 1;
    const pose = exodusgameState === 'ready' || g.won ? 'front' : step ? 'run2' : 'run1';
    const img = exodusgameImages[exodusgameHero + pose];
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(ExodusGameCore.HERO_X, floor + 2, 28 - Math.min(12, g.h / 8), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!img || !img.complete) return;
    const box = ExodusGameArt.BOX, k = EXODUSGAME_HERO_SCALE;
    // Après un choc, il clignote.
    ctx.globalAlpha = g.safe > 0 && Math.floor(g.safe * 10) % 2 === 0 ? 0.45 : 1;
    ctx.drawImage(img, ExodusGameCore.HERO_X + box.x * k, floor - g.h + box.y * k - (step ? 2 : 0), box.w * k, box.h * k);
    ctx.globalAlpha = 1;
}

function exodusgameWire() {
    if (exodusgameWired) return;
    exodusgameWired = true;
    ['exodusgame-canvas', 'exodusgame-jump'].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('pointerdown', e => { e.preventDefault(); exodusgameTap(); });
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
