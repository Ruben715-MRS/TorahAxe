// =========================================================================
// === « LE PETIT SCRIBE » : LE JEU DE TRACÉ (onglet « Jouer ») ===
// =========================================================================
// Les règles et la notation sont dans js/scribeGameCore.js (pur, testé). Ici : la feuille (un canevas, aucune image), le modèle écrit avec la police choisie, le
// trait du doigt, et les deux masques qu'on compare. Les noms des lettres sont ceux du Serpent des lettres.

let scribegame = null;
let scribegameReturn = 'screen-main';
let scribegameLevel = 'model';
let scribegameScript = 'square';
let scribegameStrokes = [];      // les traits : des listes de points, en fractions de la feuille
let scribegameDown = false;
let scribegameShown = false;     // la correction : le modèle se montre sous le trait
let scribegameWired = false;

const SCRIBEGAME_PREFS_KEY = 'torahaxe_scribegame_prefs_v1';
const SCRIBEGAME_PEN = 0.065;    // épaisseur du trait, en fraction de la feuille

function openScribeGame(fromScreen) {
    scribegameReturn = fromScreen || 'screen-main';
    showScreen('screen-scribegame', 'forward');
    const raw = QuizUI.loadPrefs(SCRIBEGAME_PREFS_KEY);
    if (raw && ScribeGameCore.LEVELS.indexOf(raw.level) >= 0) scribegameLevel = raw.level;
    if (raw && HE_SCRIPTS[raw.script]) scribegameScript = raw.script;
    scribegameWire();
    scribegameSetup();
}

function scribegameBack() { gamesBackTo(scribegameReturn); }

function scribegameSetup() {
    scribegame = null;
    QuizUI.phase('scribegame', 'setup');
    const save = () => { QuizUI.savePrefs(SCRIBEGAME_PREFS_KEY, { level: scribegameLevel, script: scribegameScript }); scribegameSetup(); };
    QuizUI.chips('scribegame', ScribeGameCore.LEVELS.map(id => ({ id: id, label: t('scribegame.level_' + id) })), scribegameLevel, id => { scribegameLevel = id; save(); });
    scriptChoice(document.getElementById('scribegame-scripts'), scribegameScript, id => { scribegameScript = id; save(); });
}

function scribegameStart() {
    scribegame = ScribeGameCore.createGame({ pool: SnakeGameCore.ALPHABET, level: scribegameLevel });
    QuizUI.phase('scribegame', 'play');
    scribegameNext();
    requestAnimationFrame(scribegameResize);
}

function scribegameContinue() { scribegameStart(); }

function scribegameName(letter) {
    const names = UI_LANG === 'en' ? SnakeGameCore.NAMES_EN : SnakeGameCore.NAMES;
    return names[SnakeGameCore.ALPHABET.indexOf(letter)] || letter;
}

function scribegameNext() {
    const g = scribegame;
    scribegameStrokes = [];
    scribegameShown = false;
    scribegameDown = false;
    const letter = ScribeGameCore.current(g);
    document.getElementById('scribegame-status').textContent = t('scribegame.status', { n: g.index + 1, total: g.letters.length, score: g.score });
    const goal = document.getElementById('scribegame-goal');
    goal.textContent = t('scribegame.write', { name: scribegameName(letter) });
    // En Rachi ou en manuscrite, le nom est suivi de la lettre en écriture carrée : on sait laquelle tracer sans voir son tracé.
    if (scribegameScript !== 'square') {
        goal.appendChild(document.createTextNode(' · '));
        const he = document.createElement('span');
        he.lang = 'he';
        he.className = 'scribegame-goal-letter';
        he.textContent = letter;
        goal.appendChild(he);
    }
    document.getElementById('scribegame-note').textContent = t('scribegame.hint_' + g.level);
    scribegameButtons();
    scribegameDraw();
    // Le canevas ne demande pas lui-même sa police : elle est chargée ici, puis la feuille redessinée.
    if (document.fonts) document.fonts.load('40px ' + HE_SCRIPTS[scribegameScript].family.split(',')[0], letter).then(scribegameDraw, () => {});
}

// Avant la réussite : « Effacer », « Valider », et « Passer » après un essai manqué. Après : « Lettre suivante ».
function scribegameButtons() {
    const g = scribegame;
    const show = (id, on) => document.getElementById('scribegame-' + id).classList.toggle('hidden', !on);
    show('clear', !g.done);
    show('check', !g.done);
    show('next', g.done || g.tries > 0);
    document.getElementById('scribegame-next').textContent = t(g.done ? 'scribegame.next' : 'scribegame.skip');
}

// La lettre du modèle, centrée ; la même pour l'affichage et pour la notation.
function scribegameLetter(ctx, side, letter, color) {
    const script = HE_SCRIPTS[scribegameScript];
    const set = px => { ctx.font = px + 'px ' + script.family; };
    let px = side * 0.72 * script.scale;
    set(px);
    let m = ctx.measureText(letter);
    const big = Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    if (big > side * 0.82) { px *= side * 0.82 / big; set(px); m = ctx.measureText(letter); }
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(letter, side / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, side / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}

function scribegameInk(ctx, side, color) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = side * SCRIBEGAME_PEN;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    scribegameStrokes.forEach(points => {
        ctx.beginPath();
        if (points.length === 1) { ctx.arc(points[0][0] * side, points[0][1] * side, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
        points.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] * side, p[1] * side));
        ctx.stroke();
    });
}

function scribegameDraw() {
    const g = scribegame;
    const canvas = document.getElementById('scribegame-canvas');
    const letter = g && ScribeGameCore.current(g);
    if (!letter || !canvas.width) return;
    const ctx = canvas.getContext('2d');
    const side = canvas.width;
    ctx.clearRect(0, 0, side, side);
    if (scribegameShown || g.level !== 'memory') {
        ctx.globalAlpha = scribegameShown ? 0.45 : g.level === 'model' ? 0.3 : 0.09;
        scribegameLetter(ctx, side, letter, '#1f4fbf');
        ctx.globalAlpha = 1;
    }
    scribegameInk(ctx, side, '#001a4b');
}

function scribegameMask(paint) {
    const size = ScribeGameCore.SIZE;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    paint(ctx, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    return Array.from({ length: size * size }, (_, i) => data[i * 4 + 3] > 100);
}

function scribegameCheck() {
    const g = scribegame;
    const letter = g && ScribeGameCore.current(g);
    if (!letter || g.done) return;
    const model = scribegameMask((ctx, size) => scribegameLetter(ctx, size, letter, '#000'));
    const drawn = scribegameMask((ctx, size) => scribegameInk(ctx, size, '#000'));
    const result = ScribeGameCore.compare(model, drawn, { fit: g.level === 'memory' });
    const note = document.getElementById('scribegame-note');
    if (result.fault === 'empty') { note.textContent = t('scribegame.fault_empty'); return; }
    const events = ScribeGameCore.submit(g, result);
    arcadeSound(events.indexOf('good') >= 0 ? 'good' : 'bad');
    note.textContent = result.passed ? t('scribegame.good', { mark: result.mark }) : t('scribegame.fault_' + result.fault);
    // La correction montre le modèle ; après un essai manqué, le premier geste sur la feuille efface et recommence.
    scribegameShown = true;
    scribegameButtons();
    scribegameDraw();
}

function scribegameClear() {
    if (!scribegame || scribegame.done) return;
    scribegameStrokes = [];
    scribegameShown = false;
    scribegameDraw();
}

function scribegameAdvance() {
    const g = scribegame;
    if (!g) return;
    const events = ScribeGameCore.next(g);
    if (events.indexOf('over') >= 0) scribegameFinish();
    else if (events.length) scribegameNext();
}

function scribegameFinish() {
    const g = scribegame;
    const questions = new Array(g.letters.length);
    QuizUI.finish('scribegame', { score: g.score, found: g.found, questions: questions, results: g.results, index: g.letters.length }, 'scribegame');
    scribegameRecap(g);
}

// Sous le résultat, les lettres de la partie dans l'écriture choisie.
function scribegameRecap(g) {
    let list = document.getElementById('scribegame-recap');
    if (!list) {
        list = document.createElement('ul');
        list.id = 'scribegame-recap';
        list.className = 'scribegame-recap';
        document.getElementById('scribegame-over').insertBefore(list, document.getElementById('scribegame-over-dock'));
    }
    toolClear(list);
    g.results.forEach(row => {
        const li = document.createElement('li');
        li.className = row.right ? 'is-right' : 'is-wrong';
        const he = document.createElement('strong');
        he.lang = 'he';
        he.textContent = row.letter;
        he.style.fontFamily = HE_SCRIPTS[scribegameScript].family;
        const name = document.createElement('span');
        name.textContent = scribegameName(row.letter);
        const mark = document.createElement('b');
        mark.textContent = row.mark ? row.mark + ' %' : '✗';
        li.append(he, name, mark);
        list.appendChild(li);
    });
}

function scribegameResize() {
    const canvas = document.getElementById('scribegame-canvas');
    const box = canvas.parentElement;
    if (!scribegame || !box.clientWidth) return;
    const side = Math.max(200, Math.floor(Math.min(box.clientWidth, window.innerHeight * 0.48, 460)));
    const ratio = window.devicePixelRatio || 1;
    canvas.style.width = canvas.style.height = side + 'px';
    canvas.width = canvas.height = Math.round(side * ratio);
    scribegameDraw();
}

function scribegameWire() {
    if (scribegameWired) return;
    scribegameWired = true;
    const canvas = document.getElementById('scribegame-canvas');
    const point = e => {
        const r = canvas.getBoundingClientRect();
        return [(e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth, (e.clientY - r.top - canvas.clientTop) / canvas.clientHeight];
    };
    canvas.addEventListener('pointerdown', e => {
        if (!scribegame || scribegame.done) return;
        if (scribegameShown) { scribegameStrokes = []; scribegameShown = false; }
        scribegameDown = true;
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        scribegameStrokes.push([point(e)]);
        scribegameDraw();
    });
    canvas.addEventListener('pointermove', e => {
        if (!scribegameDown) return;
        scribegameStrokes[scribegameStrokes.length - 1].push(point(e));
        scribegameDraw();
    });
    ['pointerup', 'pointercancel'].forEach(type => canvas.addEventListener(type, () => { scribegameDown = false; }));
    window.addEventListener('resize', scribegameResize);
}
