// =========================================================================
// === « LES PANIERS » : LE JEU DE TRI DES BÉNÉDICTIONS (onglet « Jouer ») ===
// =========================================================================
// Les règles sont dans js/basketGameCore.js (pur, testé). Ici : l'aliment qui descend, les paniers (on touche un panier, ou on fait glisser l'aliment
// dessus), la pause, la règle montrée après une erreur et la fin de partie (QuizUI.finish). Aucune image : les dessins sont des émojis du téléphone.

let basketgame = null;
let basketgameReturn = 'screen-main';
let basketgameLevel = 'easy';
let basketgameTimer = null;
let basketgameElapsed = 0;       // le temps de descente écoulé pour l'aliment en cours, en ms
let basketgamePaused = false;
let basketgameDragging = false;
let basketgameWired = false;

const BASKETGAME_PREFS_KEY = 'torahaxe_basketgame_prefs_v1';

// Un dessin pour les aliments que les émojis montrent sans ambiguïté (clé : le nom du guide). Les autres n'ont que leur nom.
const BASKETGAME_ICONS = {
    'Pomme': '🍎', 'Poire': '🍐', 'Orange': '🍊', 'Mandarine': '🍊', 'Clémentine': '🍊', 'Pêche': '🍑', 'Cerise': '🍒', 'Mangue': '🥭', 'Noix de coco': '🥥',
    'Olives mûres ou préparées': '🫒', 'Ananas': '🍍', 'Aubergine': '🍆', 'Brocolis': '🥦', 'Cacahuète': '🥜', 'Cantaloup': '🍈', 'Melon': '🍈', 'Carotte cuite': '🥕',
    'Concombre': '🥒', 'Courgette': '🥒', 'Fraise': '🍓', 'Frite': '🍟', 'Laitue': '🥬', 'Pastèque': '🍉', 'Patate douce': '🍠', 'Poivron rouge': '🫑', 'Tomate': '🍅',
    'Tomate cerise': '🍅', 'Bière': '🍺', 'Beurre': '🧈', 'Champignon': '🍄', 'Eau gazeuse': '🥤', 'Fromage': '🧀', 'Lait': '🥛', 'Miel': '🍯', 'Poisson': '🐟',
    'Saumon': '🐟', 'Poulet': '🍗', 'Viande': '🥩', 'Sorbet': '🍧', 'Sucette': '🍭', 'Thé': '🍵', 'Bagel': '🥯', 'Baguette': '🥖', 'Pain à base d\'une des cinq céréales': '🍞',
    'Sandwich au fromage': '🥪', 'Sandwich aux œufs': '🥪', 'Sandwich de poulet': '🥪', 'Cake': '🍰', 'Donut': '🍩', 'Gaufre': '🧇', 'Gâteau': '🍰', 'Muffin': '🧁',
    'Pancake': '🥞', 'Pâtes': '🍝', 'Spaghetti': '🍝', 'Champagne': '🍾', 'Agneau': '🥩', 'Veau': '🥩', 'Bœuf': '🥩', 'Canard': '🍗', 'Dinde': '🍗', 'Nouille': '🍜', 'Noisette': '🌰', 'Hareng': '🐟', 'Sardine': '🐟', 'Thon': '🐟', 'Truite': '🐟', 'Jus de raisin': '🍇', 'Vin de raisin frais ou de raisin sec': '🍷'
};

function openBasketGame(fromScreen) {
    basketgameReturn = fromScreen || 'screen-main';
    showScreen('screen-basketgame', 'forward');
    const raw = QuizUI.loadPrefs(BASKETGAME_PREFS_KEY);
    if (raw && BasketGameCore.LEVELS[raw.level]) basketgameLevel = raw.level;
    basketgameWire();
    basketgameSetup();
}

function basketgameBack() {
    basketgameStop();
    gamesBackTo(basketgameReturn);
}

function basketgameSetup() {
    basketgameStop();
    basketgame = null;
    QuizUI.phase('basketgame', 'setup');
    QuizUI.chips('basketgame', Object.keys(BasketGameCore.LEVELS).map(id => ({ id: id, label: t('basketgame.section_' + id) })), basketgameLevel, id => {
        basketgameLevel = id;
        QuizUI.savePrefs(BASKETGAME_PREFS_KEY, { level: id });
        basketgameSetup();
    });
}

const basketgameName = b => tx(BenedictionsData.BLESSINGS[b].fr);

function basketgameStart() {
    basketgameStop();
    basketgame = BasketGameCore.createGame({ level: basketgameLevel });
    QuizUI.phase('basketgame', 'play');
    const box = document.getElementById('basketgame-baskets');
    toolClear(box);
    BasketGameCore.LEVELS[basketgameLevel].baskets.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'basketgame-basket';
        btn.dataset.b = b;
        const fr = document.createElement('strong');
        fr.textContent = basketgameName(b);
        const he = document.createElement('span');
        he.lang = 'he';
        he.dir = 'rtl';
        he.textContent = BenedictionsData.BLESSINGS[b].he;
        btn.appendChild(fr);
        btn.appendChild(he);
        btn.onclick = () => basketgameDrop(b);
        box.appendChild(btn);
    });
    basketgameNext();
    requestAnimationFrame(basketgameResize);
}

function basketgameContinue() {
    if (!basketgame) return;
    if (basketgame.over) { basketgameFinish(); return; }
    basketgameNext();
}

function basketgameStop() {
    if (basketgameTimer) { clearInterval(basketgameTimer); basketgameTimer = null; }
}

// L'aliment suivant, en haut.
function basketgameNext() {
    basketgameStop();
    basketgameElapsed = 0;
    basketgamePaused = false;
    basketgameDragging = false;
    const g = basketgame;
    const food = BasketGameCore.current(g);
    document.getElementById('basketgame-card').classList.add('hidden');
    document.querySelectorAll('#basketgame-baskets button').forEach(b => { b.classList.remove('is-right', 'is-wrong'); b.disabled = false; });
    const chip = document.getElementById('basketgame-food');
    chip.classList.remove('hidden');
    chip.style.transform = '';
    document.getElementById('basketgame-icon').textContent = BASKETGAME_ICONS[food.name] || '';
    document.getElementById('basketgame-name').textContent = food.shown;
    basketgameStatus();
    basketgamePlace();
    const falls = BasketGameCore.fallMs(g);
    document.getElementById('basketgame-pause').classList.toggle('hidden', !falls);
    basketgamePauseLabel();
    if (falls) basketgameTimer = setInterval(basketgameTick, 50);
}

function basketgameStatus() {
    const g = basketgame;
    const key = g.lives === null ? 'basketgame.status_easy' : 'basketgame.status';
    document.getElementById('basketgame-status').textContent = t(key, { n: g.placed, total: g.total, lives: '♥'.repeat(g.lives || 0) });
}

// La hauteur de l'aliment dans la zone de jeu : en haut au départ, en bas quand le temps est écoulé ; en petit, il reste au milieu.
function basketgamePlace() {
    const arena = document.getElementById('basketgame-arena');
    const chip = document.getElementById('basketgame-food');
    const room = Math.max(0, arena.clientHeight - chip.offsetHeight - 16);
    const falls = BasketGameCore.fallMs(basketgame);
    chip.style.top = 8 + room * (falls ? Math.min(1, basketgameElapsed / falls) : 0.4) + 'px';
}

function basketgameTick() {
    // Écran quitté sans « Retour » : la partie s'arrête.
    if (!basketgame || document.getElementById('screen-basketgame').classList.contains('hidden')) { basketgameStop(); return; }
    if (basketgamePaused || basketgameDragging || document.hidden) return;
    basketgameElapsed += 50;
    basketgamePlace();
    if (basketgameElapsed >= BasketGameCore.fallMs(basketgame)) basketgameDrop(null);
}

function basketgamePause() {
    basketgamePaused = !basketgamePaused;
    document.getElementById('basketgame-food').classList.toggle('is-paused', basketgamePaused);
    basketgamePauseLabel();
}

function basketgamePauseLabel() {
    const btn = document.getElementById('basketgame-pause');
    btn.textContent = basketgamePaused ? '▶' : '❚❚';
    btn.setAttribute('aria-label', t(basketgamePaused ? 'basketgame.resume' : 'basketgame.pause'));
}

function basketgameDrop(basket) {
    const g = basketgame;
    const food = g && BasketGameCore.current(g);
    // Pendant la pause ou la correction, les paniers ne prennent rien.
    if (!food || basketgamePaused || !document.getElementById('basketgame-card').classList.contains('hidden')) return;
    basketgameStop();
    const events = BasketGameCore.drop(g, basket);
    const right = events.indexOf('good') >= 0;
    arcadeSound(right ? 'good' : 'bad');
    const buttons = [...document.querySelectorAll('#basketgame-baskets button')];
    buttons.forEach(b => {
        b.disabled = true;
        if (b.dataset.b === food.b) b.classList.add('is-right');
        else if (b.dataset.b === basket) b.classList.add('is-wrong');
    });
    document.getElementById('basketgame-food').classList.add('hidden');
    basketgameStatus();
    if (right) {
        // Juste : le panier s'allume un instant, puis l'aliment suivant.
        setTimeout(() => {
            if (basketgame !== g || document.getElementById('screen-basketgame').classList.contains('hidden')) return;
            basketgameContinue();
        }, 550);
        return;
    }
    // Faux : la bonne bénédiction et sa règle, à son rythme.
    document.getElementById('basketgame-card-title').textContent = t(basket ? 'basketgame.wrong' : 'basketgame.late', { food: food.shown, name: basketgameName(food.b) });
    document.getElementById('basketgame-card-rule').textContent = tx(BenedictionsData.BLESSINGS[food.b].use);
    document.getElementById('basketgame-card').classList.remove('hidden');
}

function basketgameFinish() {
    basketgameStop();
    const g = basketgame;
    const questions = new Array(g.total).fill(null);
    QuizUI.finish('basketgame', { score: g.score, found: g.found, questions: questions, results: g.results, index: g.total }, 'basketgame');
}

// La zone de descente prend la hauteur libre au-dessus des paniers.
function basketgameResize() {
    if (!basketgame) return;
    if (!document.getElementById('basketgame-baskets').offsetHeight) return;
    const arena = document.getElementById('basketgame-arena');
    const baskets = document.getElementById('basketgame-baskets');
    const free = window.innerHeight - arena.getBoundingClientRect().top - baskets.offsetHeight - 32;
    arena.style.height = Math.max(240, Math.min(free, 560)) + 'px';
    basketgamePlace();
}

// Le glisser-déposer de l'aliment, branché une seule fois : il suit le doigt ; lâché sur un panier, il y est rangé, sinon il reprend sa place.
function basketgameWire() {
    if (basketgameWired) return;
    basketgameWired = true;
    const chip = document.getElementById('basketgame-food');
    let from = null;
    chip.addEventListener('pointerdown', e => {
        if (basketgamePaused) return;
        from = [e.clientX, e.clientY];
        basketgameDragging = true;
        if (chip.setPointerCapture) chip.setPointerCapture(e.pointerId);
    });
    chip.addEventListener('pointermove', e => {
        if (from) chip.style.transform = 'translate(' + (e.clientX - from[0]) + 'px, ' + (e.clientY - from[1]) + 'px)';
    });
    const release = e => {
        if (!from) return;
        from = null;
        basketgameDragging = false;
        chip.style.transform = '';
        if (e.type !== 'pointerup') return;
        // Le panier sous le doigt (l'aliment, encore capturé, ne doit pas le masquer).
        const target = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest('.basketgame-basket')).find(Boolean);
        if (target) basketgameDrop(target.dataset.b);
    };
    chip.addEventListener('pointerup', release);
    chip.addEventListener('pointercancel', release);
    window.addEventListener('resize', basketgameResize);
    // L'écran peut n'être pas encore affiché au départ : la zone est remesurée dès que les paniers prennent leur taille.
    if (typeof ResizeObserver === 'function') new ResizeObserver(basketgameResize).observe(document.getElementById('basketgame-baskets'));
}
