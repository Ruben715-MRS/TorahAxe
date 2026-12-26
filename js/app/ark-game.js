// =========================================================================
// === « L'ARCHE DE NOA'H » : LE JEU (onglet « Jouer ») ===
// =========================================================================
// Les animaux et les règles sont dans js/arkGameCore.js, les dessins dans js/arkGameArt.js. Ici : l'animal qui arrive au pied de la rampe, les deux portes,
// la montée dans l'arche, la raison, et la fin de partie.

let arkgame = null;
let arkgameReturn = 'screen-main';
let arkgameLevel = 'easy';
let arkgameTimer = 0;
let arkgameWaiting = false;      // la réponse est affichée : les portes attendent

const ARKGAME_PREFS_KEY = 'torahaxe_arkgame_prefs_v1';

function openArkGame(fromScreen) {
    arkgameReturn = fromScreen || 'screen-main';
    showScreen('screen-arkgame', 'forward');
    const raw = QuizUI.loadPrefs(ARKGAME_PREFS_KEY);
    if (raw && ArkGameCore.LEVELS.indexOf(raw.level) >= 0) arkgameLevel = raw.level;
    arkgameSetup();
}

function arkgameBack() { arkgameStop(); gamesBackTo(arkgameReturn); }

function arkgameStop() { clearTimeout(arkgameTimer); arkgameTimer = 0; }

function arkgameSetup() {
    arkgameStop();
    arkgame = null;
    QuizUI.phase('arkgame', 'setup');
    QuizUI.chips('arkgame', ArkGameCore.LEVELS.map(id => ({ id: id, label: t('arkgame.level_' + id) })), arkgameLevel, id => {
        arkgameLevel = id;
        QuizUI.savePrefs(ARKGAME_PREFS_KEY, { level: id });
        arkgameSetup();
    });
}

function arkgameStart() {
    arkgameStop();
    arkgame = ArkGameCore.createGame({ level: arkgameLevel });
    QuizUI.phase('arkgame', 'play');
    document.getElementById('arkgame-scene').src = ArkGameArt.scene();
    const doors = document.getElementById('arkgame-doors');
    toolClear(doors);
    [true, false].forEach(pure => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'arkgame-' + (pure ? 'pure' : 'impure');
        btn.className = 'arkgame-door ' + (pure ? 'is-pure' : 'is-impure');
        const name = document.createElement('strong');
        name.textContent = t(pure ? 'arkgame.pure' : 'arkgame.impure');
        const pairs = document.createElement('span');
        pairs.textContent = t(pure ? 'arkgame.pure_pairs' : 'arkgame.impure_pairs');
        btn.append(name, pairs);
        btn.onclick = () => arkgameAnswer(pure);
        doors.appendChild(btn);
    });
    arkgameNext();
}

function arkgameContinue() { arkgameNext(); }

function arkgameStatus() {
    const g = arkgame;
    const lives = g.level === 'hard' ? ' · ' + '♥'.repeat(Math.max(0, g.lives)) : '';
    document.getElementById('arkgame-status').textContent = t('arkgame.status', { n: g.aboard.length, total: g.total }) + lives;
}

function arkgameNext() {
    arkgameStop();
    const g = arkgame;
    if (!g) return;
    if (g.over) return arkgameFinish();
    arkgameWaiting = false;
    const animal = ArkGameCore.current(g);
    const img = document.getElementById('arkgame-animal');
    img.className = 'arkgame-animal';
    img.src = ArkGameArt.src(animal.id);
    void img.offsetWidth;             // relance l'arrivée de l'animal
    img.classList.add('is-arriving');
    document.getElementById('arkgame-name').textContent = t('arkgame.name_' + animal.id);
    const note = document.getElementById('arkgame-note');
    note.className = 'arkgame-note';
    note.textContent = g.level === 'easy' ? t('arkgame.sign_' + animal.sign) : t('arkgame.ask');
    document.getElementById('arkgame-continue').classList.add('hidden');
    document.getElementById('arkgame-doors').classList.remove('hidden');
    arkgameStatus();
}

function arkgameAnswer(pure) {
    const g = arkgame;
    if (!g || g.over || arkgameWaiting) return;
    const animal = ArkGameCore.current(g);
    const right = ArkGameCore.answer(g, pure).indexOf('right') >= 0;
    arkgameWaiting = true;
    arcadeSound(right ? 'good' : 'bad');
    const note = document.getElementById('arkgame-note');
    note.className = 'arkgame-note ' + (right ? 'is-right' : 'is-wrong');
    note.textContent = t(animal.pure ? 'arkgame.is_pure' : 'arkgame.is_impure', { name: t('arkgame.name_' + animal.id) }) + ' ' + t('arkgame.sign_' + animal.sign);
    arkgameStatus();
    const img = document.getElementById('arkgame-animal');
    if (right) {
        img.className = 'arkgame-animal is-boarding';
        const mini = document.createElement('img');
        mini.src = ArkGameArt.src(animal.id);
        mini.alt = '';
        document.getElementById('arkgame-aboard').appendChild(mini);
        arkgameTimer = setTimeout(() => { if (arkgame === g && QuizUI && !document.getElementById('arkgame-play').classList.contains('hidden')) arkgameNext(); }, 2200);
        return;
    }
    // Faux : on laisse le temps de lire ; l'enfant touche « Continuer ».
    document.getElementById('arkgame-doors').classList.add('hidden');
    document.getElementById('arkgame-continue').classList.remove('hidden');
}

function arkgameFinish() {
    const g = arkgame;
    arkgameStop();
    QuizUI.finish('arkgame', { score: g.score, found: g.found, questions: new Array(g.total), results: g.results, index: g.total }, 'arkgame');
    arkgameRecap(g);
}

// Sous le résultat, les animaux de la partie et leur porte.
function arkgameRecap(g) {
    let list = document.getElementById('arkgame-recap');
    if (!list) {
        list = document.createElement('ul');
        list.id = 'arkgame-recap';
        list.className = 'arkgame-recap';
        document.getElementById('arkgame-over').insertBefore(list, document.getElementById('arkgame-over-dock'));
    }
    toolClear(list);
    g.results.forEach(row => {
        const animal = ArkGameCore.animal(row.id);
        const li = document.createElement('li');
        li.className = row.right ? 'is-right' : 'is-wrong';
        const img = document.createElement('img');
        img.src = ArkGameArt.src(row.id);
        img.alt = '';
        const name = document.createElement('span');
        name.textContent = t('arkgame.name_' + row.id);
        const door = document.createElement('span');
        door.textContent = t(animal.pure ? 'arkgame.pure' : 'arkgame.impure');
        const mark = document.createElement('b');
        mark.textContent = row.right ? '✓' : '✗';
        li.append(img, name, door, mark);
        list.appendChild(li);
    });
}
