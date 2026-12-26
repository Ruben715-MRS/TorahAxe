// =========================================================================
// === « LES PANIERS » : LE JEU DE TRI DES BÉNÉDICTIONS (onglet « Jouer ») ===
// =========================================================================
// Les règles sont dans js/basketGameCore.js (pur, testé). Ici : l'aliment qui descend, les paniers (on touche un panier, ou on fait glisser l'aliment
// dessus), la pause, la règle montrée après une erreur et la fin de partie (QuizUI.finish). Aucune image : les dessins sont ceux de js/basketGameArt.js.

let basketgame = null;
let basketgameReturn = 'screen-main';
let basketgameLevel = 'easy';
let basketgameRandom = false;                              // trois paniers tirés au hasard à chaque partie
let basketgamePicked = ['haets', 'haadama', 'chehakol'];   // les paniers choisis à la main (trois pour jouer)
let basketgameTimer = null;
let basketgameElapsed = 0;       // le temps de descente écoulé pour l'aliment en cours, en ms
let basketgamePaused = false;
let basketgameDragging = false;
let basketgameWired = false;

const BASKETGAME_PREFS_KEY = 'torahaxe_basketgame_prefs_v1';

function openBasketGame(fromScreen) {
    basketgameReturn = fromScreen || 'screen-main';
    showScreen('screen-basketgame', 'forward');
    const raw = QuizUI.loadPrefs(BASKETGAME_PREFS_KEY);
    if (raw && BasketGameCore.LEVELS[raw.level]) basketgameLevel = raw.level;
    if (raw) basketgameRandom = raw.random === true;
    if (raw && Array.isArray(raw.baskets)) {
        const kept = BlessGameCore.ORDER.filter(b => raw.baskets.indexOf(b) >= 0);
        if (kept.length === 3) basketgamePicked = kept;
    }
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
        basketgameSave();
        basketgameSetup();
    });
    basketgamePickDraw();
}

// La sélection n'est retenue que complète : une sélection en cours ne remplace pas la précédente.
function basketgameSave() {
    const saved = QuizUI.loadPrefs(BASKETGAME_PREFS_KEY) || {};
    QuizUI.savePrefs(BASKETGAME_PREFS_KEY, { level: basketgameLevel, random: basketgameRandom, baskets: basketgamePicked.length === 3 ? basketgamePicked : saved.baskets });
}

// À trois paniers : « Aléatoire », ou les six paniers, dont on allume les trois voulus. Un quatrième remplace le plus ancien.
function basketgamePickDraw() {
    const box = document.getElementById('basketgame-pick');
    toolClear(box);
    box.classList.toggle('hidden', basketgameLevel !== 'easy');
    const start = document.querySelector('#screen-basketgame button[onclick^="basketgameStart"]');
    const missing = basketgameLevel === 'easy' && !basketgameRandom ? 3 - basketgamePicked.length : 0;
    if (start) start.disabled = missing > 0;
    if (basketgameLevel !== 'easy') return;
    const add = (cls, label, pressed, onClick, hebrew) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = cls;
        btn.textContent = label;
        if (hebrew) {
            const he = document.createElement('span');
            he.lang = 'he';
            he.dir = 'rtl';
            he.textContent = hebrew;
            btn.appendChild(he);
        }
        btn.setAttribute('aria-pressed', String(pressed));
        btn.onclick = () => { onClick(); basketgameSave(); basketgamePickDraw(); };
        box.appendChild(btn);
    };
    add('basketgame-choice is-random', t('basketgame.random'), basketgameRandom, () => { basketgameRandom = true; });
    BlessGameCore.ORDER.forEach(b => add('basketgame-choice', basketgameName(b), !basketgameRandom && basketgamePicked.indexOf(b) >= 0, () => {
        // En sortant d'« Aléatoire », on repart du panier touché.
        if (basketgameRandom) { basketgameRandom = false; basketgamePicked = [b]; return; }
        const at = basketgamePicked.indexOf(b);
        if (at >= 0) basketgamePicked = basketgamePicked.filter(x => x !== b);
        else basketgamePicked = basketgamePicked.concat(b).slice(-3);
    }, BenedictionsData.BLESSINGS[b].he));
    const note = document.createElement('p');
    note.className = 'tool-small basketgame-pick-note';
    note.setAttribute('role', 'status');
    note.textContent = basketgameRandom ? t('basketgame.random_note') : missing > 0 ? t('basketgame.pick_more', { n: missing }) : t('basketgame.pick_note');
    box.appendChild(note);
}

const basketgameName = b => tx(BenedictionsData.BLESSINGS[b].fr);

function basketgameStart() {
    basketgameStop();
    basketgame = BasketGameCore.createGame({ level: basketgameLevel, baskets: basketgameRandom ? 'random' : basketgamePicked });
    QuizUI.phase('basketgame', 'play');
    const box = document.getElementById('basketgame-baskets');
    toolClear(box);
    basketgame.baskets.forEach(b => {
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
    // La pause d'une partie précédente ne doit pas laisser l'aliment grisé.
    chip.classList.remove('hidden', 'is-paused');
    chip.style.transform = '';
    basketgameImage(document.getElementById('basketgame-icon'), food.name);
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
    QuizUI.finish('basketgame', { score: g.score, found: g.found, questions: questions, results: g.seen, index: g.total }, 'basketgame');
    basketgameRecap(g);
}

// Le dessin d'un aliment dans une image (js/basketGameArt.js), ou rien.
function basketgameImage(img, name) {
    const svg = BasketGameArt.svg(name);
    img.classList.toggle('hidden', !svg);
    if (svg) img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Sous le résultat, une ligne par aliment apparu : dessin, nom, bénédiction, et juste ou faux au premier essai.
function basketgameRecap(g) {
    let list = document.getElementById('basketgame-recap');
    if (!list) {
        list = document.createElement('ul');
        list.id = 'basketgame-recap';
        list.className = 'basketgame-recap';
        const over = document.getElementById('basketgame-over');
        over.insertBefore(list, document.getElementById('basketgame-over-dock'));
    }
    toolClear(list);
    list.setAttribute('aria-label', t('basketgame.recap'));
    g.seen.forEach(entry => {
        const row = document.createElement('li');
        row.className = entry.right ? 'is-right' : 'is-wrong';
        const img = document.createElement('img');
        img.alt = '';
        basketgameImage(img, entry.food.name);
        const name = document.createElement('strong');
        name.textContent = entry.food.shown;
        const blessing = document.createElement('span');
        blessing.textContent = basketgameName(entry.food.b);
        const mark = document.createElement('b');
        mark.textContent = entry.right ? '✓' : '✗';
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', t(entry.right ? 'basketgame.was_right' : 'basketgame.was_wrong'));
        row.append(img, name, blessing, mark);
        list.appendChild(row);
    });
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
