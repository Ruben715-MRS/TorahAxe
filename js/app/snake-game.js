// =========================================================================
// === « SERPENT DES LETTRES » : LE JEU D'ARCADE (onglet « Jouer ») ===
// =========================================================================
// Les règles sont dans js/snakeGameCore.js (pur, testé). Ici : la grille dessinée sur un canevas (aucune image), la consigne, les commandes (glisser le doigt,
// les quatre flèches, le clavier), la pause et la fin de partie (QuizUI.finish : record et progression comme les autres jeux).

let snakegame = null;
let snakegameReturn = 'screen-main';
let snakegameMode = 'abc';
let snakegameSpeed = 'calm';
let snakegameScript = 'square';
let snakegameTimer = null;
let snakegamePaused = true;
let snakegameWired = false;

const SNAKEGAME_PREFS_KEY = 'torahaxe_snakegame_prefs_v1';
// Les écritures au choix : les polices et les réglages de « Lettres et lecture » (css/style.css), déjà dans l'application.
const SNAKEGAME_SCRIPTS = {
    square: { css: '', font: '', scale: '' },
    rashi: { css: 'is-rashi', font: '--rashi-font', scale: '--rashi-scale', size: 0.7 },
    cursive: { css: 'is-cursive', font: '--cursive-font', scale: '--cursive-scale', size: 0.58 }   // plus petite : le Lamed et les lettres finales montent ou descendent loin
};
const SNAKEGAME_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

function openSnakeGame(fromScreen) {
    snakegameReturn = fromScreen || 'screen-main';
    showScreen('screen-snakegame', 'forward');
    const raw = QuizUI.loadPrefs(SNAKEGAME_PREFS_KEY);
    if (raw && SnakeGameCore.MODES.indexOf(raw.mode) >= 0) snakegameMode = raw.mode;
    if (raw && SnakeGameCore.SPEEDS[raw.speed]) snakegameSpeed = raw.speed;
    if (raw && SNAKEGAME_SCRIPTS[raw.script]) snakegameScript = raw.script;
    snakegameWire();
    snakegameSetup();
}

function snakegameBack() {
    snakegameStop();
    gamesBackTo(snakegameReturn);
}

function snakegameSetup() {
    snakegameStop();
    snakegame = null;
    QuizUI.phase('snakegame', 'setup');
    const save = () => { QuizUI.savePrefs(SNAKEGAME_PREFS_KEY, { mode: snakegameMode, speed: snakegameSpeed, script: snakegameScript }); snakegameSetup(); };
    QuizUI.chips('snakegame', SnakeGameCore.MODES.map(id => ({ id: id, label: t('snakegame.section_' + id) })), snakegameMode, id => { snakegameMode = id; save(); });
    QuizUI.chips('snakegame', Object.keys(SnakeGameCore.SPEEDS).map(id => ({ id: id, label: t('snakegame.speed_' + id) })), snakegameSpeed, id => { snakegameSpeed = id; save(); }, 'modes');
    QuizUI.chips('snakegame', Object.keys(SNAKEGAME_SCRIPTS).map(id => ({ id: id, label: t('snakegame.script_' + id) })), snakegameScript, id => { snakegameScript = id; save(); }, 'scripts');
}

function snakegameStart() {
    snakegameStop();
    snakegame = SnakeGameCore.createGame({ mode: snakegameMode, speed: snakegameSpeed });
    QuizUI.phase('snakegame', 'play');
    document.getElementById('snakegame-note').textContent = t('snakegame.tap_start');
    snakegamePaused = true;   // le serpent ne part qu'au premier geste
    snakegameRender();
    requestAnimationFrame(snakegameResize);
    snakegameLoadFont();
}

// Le canevas ne demande pas lui-même une police : elle est chargée ici, puis la grille redessinée.
function snakegameLoadFont() {
    const name = SNAKEGAME_SCRIPTS[snakegameScript].font;
    if (!name || !document.fonts) return;
    const family = getComputedStyle(document.documentElement).getPropertyValue(name).split(',')[0].trim();
    document.fonts.load('32px ' + family, SnakeGameCore.ALPHABET.join('')).then(snakegameDraw, () => {});
}

function snakegameContinue() { snakegameStart(); }

function snakegameStop() {
    if (snakegameTimer) { clearInterval(snakegameTimer); snakegameTimer = null; }
    snakegamePaused = true;
}

function snakegameRun() {
    if (!snakegame || snakegame.over || !snakegamePaused) return;
    snakegamePaused = false;
    document.getElementById('snakegame-note').textContent = '';
    snakegameTimer = setInterval(snakegameTick, SnakeGameCore.SPEEDS[snakegame.speed].ms);
    snakegamePauseLabel();
}

function snakegamePause() {
    if (!snakegame || snakegame.over) return;
    if (snakegamePaused) { snakegameRun(); return; }
    snakegameStop();
    document.getElementById('snakegame-note').textContent = t('snakegame.paused');
    snakegamePauseLabel();
}

function snakegamePauseLabel() {
    const btn = document.getElementById('snakegame-pause');
    btn.textContent = snakegamePaused ? '▶' : '❚❚';
    btn.setAttribute('aria-label', t(snakegamePaused ? 'snakegame.resume' : 'snakegame.pause'));
}

function snakegameTurn(dir) {
    if (!snakegame || snakegame.over) return;
    SnakeGameCore.turn(snakegame, dir);
    snakegameRun();
}

function snakegameTick() {
    const g = snakegame;
    // Écran quitté sans « Retour », ou application passée à l'arrière-plan : la partie attend.
    if (!g || document.getElementById('screen-snakegame').classList.contains('hidden')) { snakegameStop(); return; }
    if (document.hidden) { snakegamePause(); return; }
    const events = SnakeGameCore.step(g);
    if (events.includes('good')) arcadeSound('good');
    if (events.includes('bad') || events.includes('crash')) arcadeSound('bad');
    const note = document.getElementById('snakegame-note');
    if (events.includes('over') || events.includes('won')) { snakegameFinish(); return; }
    if (events.includes('crash')) {
        snakegameStop();
        note.textContent = t('snakegame.crash');
        snakegamePauseLabel();
    } else if (events.includes('bad')) {
        note.textContent = t('snakegame.wrong_letter', { name: snakegameName(g.lastWrong) });
    } else if (events.includes('word')) {
        const w = g.words[g.word - 1];
        note.textContent = t('snakegame.word_done', { word: w[0], sense: snakegameSense(w) });
    } else if (events.includes('good')) note.textContent = '';
    snakegameRender();
}

// Le nom d'une lettre (les formes finales portent le nom de la lettre, suivi de « final »).
function snakegameName(letter) {
    const finals = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    const base = finals[letter] || letter;
    const names = UI_LANG === 'en' ? SnakeGameCore.NAMES_EN : SnakeGameCore.NAMES;
    const name = names[SnakeGameCore.ALPHABET.indexOf(base)] || letter;
    return finals[letter] ? t('snakegame.final', { name: name }) : name;
}

function snakegameSense(word) { return UI_LANG === 'en' ? word[2] : word[1]; }

// La consigne : la lettre cherchée en grand ; en mode « mots », le mot qui se remplit de droite à gauche.
function snakegameRender() {
    const g = snakegame;
    const want = SnakeGameCore.target(g);
    if (!want) return;
    const total = SnakeGameCore.total(g);
    document.getElementById('snakegame-status').textContent = t('snakegame.status', { n: g.found, total: total, lives: '♥'.repeat(g.lives) });
    document.getElementById('snakegame-goal-letter').textContent = want;
    document.getElementById('snakegame-goal-name').textContent = snakegameName(want);
    const slots = document.getElementById('snakegame-goal-slots');
    toolClear(slots);
    const sense = document.getElementById('snakegame-goal-sense');
    if (g.mode === 'words') {
        const w = g.words[g.word];
        SnakeGameCore.letters(w[0]).forEach((letter, i) => {
            const cell = document.createElement('span');
            cell.textContent = letter;
            cell.className = i < g.letter ? 'is-done ' + SNAKEGAME_SCRIPTS[snakegameScript].css : (i === g.letter ? 'is-next' : '');
            slots.appendChild(cell);
        });
        sense.textContent = snakegameSense(w);
    } else {
        sense.textContent = g.index ? t('snakegame.after', { letter: SnakeGameCore.ALPHABET[g.index - 1] }) : t('snakegame.first');
    }
    snakegamePauseLabel();
    snakegameDraw();
}

// La grille occupe la largeur disponible, sans pousser les flèches hors de l'écran.
function snakegameResize() {
    const canvas = document.getElementById('snakegame-canvas');
    const box = canvas.parentElement;
    if (!snakegame || !box.clientWidth) return;
    const pad = document.getElementById('snakegame-pad');
    const free = window.innerHeight - canvas.getBoundingClientRect().top - pad.offsetHeight - 40;
    const cell = Math.max(20, Math.floor(Math.min(box.clientWidth / SnakeGameCore.COLS, free / SnakeGameCore.ROWS, 56)));
    const ratio = window.devicePixelRatio || 1;
    canvas.style.width = cell * SnakeGameCore.COLS + 'px';
    canvas.style.height = cell * SnakeGameCore.ROWS + 'px';
    canvas.width = Math.round(cell * SnakeGameCore.COLS * ratio);
    canvas.height = Math.round(cell * SnakeGameCore.ROWS * ratio);
    snakegameDraw();
}

function snakegameDraw() {
    const g = snakegame;
    const canvas = document.getElementById('snakegame-canvas');
    if (!g || !canvas.width) return;
    const ctx = canvas.getContext('2d');
    const style = getComputedStyle(canvas);
    const color = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    const c = canvas.width / SnakeGameCore.COLS;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Le damier.
    ctx.fillStyle = color('--border-soft', '#dde3ea');
    ctx.globalAlpha = 0.35;
    for (let x = 0; x < SnakeGameCore.COLS; x++) {
        for (let y = 0; y < SnakeGameCore.ROWS; y++) if ((x + y) % 2) ctx.fillRect(x * c, y * c, c, c);
    }
    ctx.globalAlpha = 1;
    // Le serpent : des ronds, la tête plus claire avec deux yeux.
    for (let i = g.snake.length - 1; i >= 0; i--) {
        const [x, y] = g.snake[i];
        ctx.fillStyle = i ? color('--accent-fill', '#2F5BC4') : '#d4a017';
        ctx.beginPath();
        ctx.arc((x + 0.5) * c, (y + 0.5) * c, c * (i ? 0.42 : 0.48), 0, Math.PI * 2);
        ctx.fill();
    }
    const [hx, hy] = g.snake[0];
    const look = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[g.dir];
    ctx.fillStyle = '#001a4b';
    [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.arc((hx + 0.5 + look[0] * 0.18 + look[1] * side * 0.18) * c, (hy + 0.5 + look[1] * 0.18 + look[0] * side * 0.18) * c, c * 0.08, 0, Math.PI * 2);
        ctx.fill();
    });
    // Les lettres : toutes pareilles, pour qu'il faille les lire.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const script = SNAKEGAME_SCRIPTS[snakegameScript];
    ctx.font = script.font
        ? Math.round(c * script.size * (parseFloat(color(script.scale, '1')) || 1)) + 'px ' + color(script.font, 'serif')
        : 'bold ' + Math.round(c * 0.68) + 'px "Frank Ruhl Libre", "Times New Roman", serif';
    g.items.forEach(item => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc((item.x + 0.5) * c, (item.y + 0.5) * c, c * 0.46, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d4a017';
        ctx.lineWidth = Math.max(1, c * 0.06);
        ctx.stroke();
        ctx.fillStyle = '#001a4b';
        ctx.fillText(item.letter, (item.x + 0.5) * c, (item.y + 0.54) * c);
    });
}

function snakegameFinish() {
    snakegameStop();
    const g = snakegame;
    const total = SnakeGameCore.total(g);
    // QuizUI.finish attend la forme d'une partie de quiz : une « question » par lettre.
    const questions = new Array(total);
    const results = questions.fill(null).map((_, i) => ({ right: i < g.found }));
    QuizUI.finish('snakegame', { score: g.score, found: g.found, questions: questions, results: results, index: total }, 'snakegame');
}

// Les gestes, branchés une seule fois : glisser sur la grille (dès 24 px, sans lever le doigt), flèches du clavier, redimensionnement.
function snakegameWire() {
    if (snakegameWired) return;
    snakegameWired = true;
    const canvas = document.getElementById('snakegame-canvas');
    let from = null;
    canvas.addEventListener('pointerdown', e => {
        from = [e.clientX, e.clientY];
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        snakegameRun();
    });
    canvas.addEventListener('pointermove', e => {
        if (!from) return;
        const dx = e.clientX - from[0], dy = e.clientY - from[1];
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        snakegameTurn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        from = [e.clientX, e.clientY];
    });
    ['pointerup', 'pointercancel'].forEach(type => canvas.addEventListener(type, () => { from = null; }));
    document.getElementById('snakegame-pad').addEventListener('pointerdown', e => {
        const btn = e.target.closest('[data-dir]');
        if (btn) snakegameTurn(btn.dataset.dir);
    });
    // Au clavier (Entrée, Espace) les flèches envoient un clic sans pointeur.
    document.getElementById('snakegame-pad').addEventListener('click', e => {
        const btn = e.target.closest('[data-dir]');
        if (btn && e.detail === 0) snakegameTurn(btn.dataset.dir);
    });
    document.addEventListener('keydown', e => {
        const dir = SNAKEGAME_KEYS[e.key];
        if (!dir || !snakegame || snakegame.over || document.getElementById('screen-snakegame').classList.contains('hidden')) return;
        e.preventDefault();
        snakegameTurn(dir);
    });
    window.addEventListener('resize', snakegameResize);
}
