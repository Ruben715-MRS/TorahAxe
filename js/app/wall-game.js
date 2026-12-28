// =========================================================================
// === « LA MURAILLE » : LE JEU D'ADRESSE (onglet « Jouer ») ===
// =========================================================================
// Les règles sont dans js/wallGameCore.js (pur, testé). Ici : la muraille (des blocs posés les uns sur les autres, aucune image), les trois noms proposés, la
// pierre qui va et vient, et la fin de partie (QuizUI.finish) suivie de la liste dans l'ordre. Les noms viennent des données et passent par textContent.

let wallgame = null;
let wallgameReturn = 'screen-main';
let wallgameList = 'fils';
let wallgameSons = 'birth';   // fils de Jacob : 'birth' (par naissance) ou 'mother' (triés par mère)
let wallgameBook = 1;
let wallgamePart = 'nevi';     // Tanakh : 'nevi', 'ketouvim' ou 'all'
let wallgameGen = 'noe';       // générations : jusqu'à 'noe' ou 'abraham'
let wallgameDesert = 'first';  // désert : 'first', 'last' ou 'all'
let wallgameSampled = false;   // liste tirée au hasard : la consigne le dit autrement
const wallgameData = {};       // { parashot, tanakh }, chargés au besoin
let wallgameFrame = null;
let wallgameSince = 0;         // l'instant du départ de la pierre qui va et vient
let wallgameX = 0;
let wallgameWired = false;

const WALLGAME_PREFS_KEY = 'torahaxe_wallgame_prefs_v1';
const WALLGAME_STONE = 36;     // hauteur d'une pierre, en px

function openWallGame(fromScreen) {
    wallgameReturn = fromScreen || 'screen-main';
    showScreen('screen-wallgame', 'forward');
    const raw = QuizUI.loadPrefs(WALLGAME_PREFS_KEY);
    if (raw && WallGameCore.LISTS.indexOf(raw.list) >= 0) wallgameList = raw.list;
    if (raw && [1, 2, 3, 4, 5, 'all'].indexOf(raw.book) >= 0) wallgameBook = raw.book;
    if (raw && ['nevi', 'ketouvim', 'all'].indexOf(raw.part) >= 0) wallgamePart = raw.part;
    if (raw && ['noe', 'abraham'].indexOf(raw.gen) >= 0) wallgameGen = raw.gen;
    if (raw && ['first', 'last', 'all'].indexOf(raw.desert) >= 0) wallgameDesert = raw.desert;
    if (raw && ['birth', 'mother'].indexOf(raw.sons) >= 0) wallgameSons = raw.sons;
    wallgameWire();
    wallgameSetup();
}

function wallgameBack() {
    wallgameStop();
    gamesBackTo(wallgameReturn);
}

function wallgameSetup() {
    wallgameStop();
    wallgame = null;
    QuizUI.phase('wallgame', 'setup');
    const save = () => { QuizUI.savePrefs(WALLGAME_PREFS_KEY, { list: wallgameList, book: wallgameBook, part: wallgamePart, gen: wallgameGen, desert: wallgameDesert, sons: wallgameSons }); wallgameSetup(); };
    QuizUI.chips('wallgame', WallGameCore.LISTS.map(id => ({ id: id, label: t('wallgame.section_' + id) })), wallgameList, id => { wallgameList = id; save(); });
    const books = document.getElementById('wallgame-books');
    toolClear(books);
    books.classList.toggle('hidden', wallgameList === 'decalogue');
    if (wallgameList === 'fils') {
        QuizUI.chips('wallgame', ['birth', 'mother'].map(id => ({ id: id, label: t('wallgame.sons_' + id) })), wallgameSons, id => { wallgameSons = id; save(); }, 'books');
    } else if (wallgameList === 'parachiot') {
        QuizUI.chips('wallgame', [1, 2, 3, 4, 5, 'all'].map(n => ({ id: String(n), label: t('wallgame.book_' + n) })), String(wallgameBook), id => { wallgameBook = id === 'all' ? id : Number(id); save(); }, 'books');
    } else if (wallgameList === 'tanakh') {
        QuizUI.chips('wallgame', ['nevi', 'ketouvim', 'all'].map(id => ({ id: id, label: t('wallgame.part_' + id) })), wallgamePart, id => { wallgamePart = id; save(); }, 'books');
    } else if (wallgameList === 'generations') {
        QuizUI.chips('wallgame', ['noe', 'abraham'].map(id => ({ id: id, label: t('wallgame.gen_' + id) })), wallgameGen, id => { wallgameGen = id; save(); }, 'books');
    } else if (wallgameList === 'desert') {
        QuizUI.chips('wallgame', ['first', 'last', 'all'].map(id => ({ id: id, label: t('wallgame.desert_' + id) })), wallgameDesert, id => { wallgameDesert = id; save(); }, 'books');
    }
    // L'ordre des livres varie selon les sources : on dit lequel est suivi.
    document.getElementById('wallgame-load').textContent = wallgameList === 'tanakh' || wallgameList === 'desert' ? t('wallgame.' + wallgameList + '_note') : wallgameList === 'fils' && wallgameSons === 'mother' ? t('wallgame.mother_note') : '';
}

function wallgameStart() {
    wallgameStop();
    const needs = { parachiot: ['parashot', 'data/torah/parashot.json'], tanakh: ['tanakh', 'data/tanakh/index.json'] }[wallgameList];
    if (needs && !wallgameData[needs[0]]) {
        fetch(needs[1]).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(data => {
            wallgameData[needs[0]] = data;
            if (!document.getElementById('screen-wallgame').classList.contains('hidden')) wallgameStart();
        }).catch(() => { document.getElementById('wallgame-load').textContent = t('wallgame.load_error'); });
        return;
    }
    // Les étapes viennent de la carte, déjà chargée (et déjà traduite par js/app/translations.js).
    if (wallgameList === 'desert') wallgameData.desert = BiblicalMapsCore.mapById('desert');
    const part = { fils: wallgameSons, generations: wallgameGen, parachiot: wallgameBook, tanakh: wallgamePart, desert: wallgameDesert }[wallgameList];
    const list = WallGameCore.listFor(wallgameList, wallgameData, part);
    wallgameSampled = list.sampled;
    if (wallgameList === 'decalogue') list.items.forEach(item => { item.label = t('wallgame.' + item.label); });
    else if (wallgameList !== 'desert') translateGameData('order', list.items, ['label']);
    wallgame = WallGameCore.createGame({ items: list.items });
    QuizUI.phase('wallgame', 'play');
    document.getElementById('wallgame-note').textContent = '';
    wallgameRender();
}

function wallgameContinue() { wallgameStart(); }

function wallgameStop() {
    if (wallgameFrame) { cancelAnimationFrame(wallgameFrame); wallgameFrame = null; }
}

// La forme de la consigne : avec « Tout », on ne demande pas la suivante immédiate.
function wallgameAsk() { return (wallgameSampled ? 'sample_' : '') + wallgameList; }

// La consigne, les pierres posées, puis les trois noms ou la pierre à lâcher.
function wallgameRender() {
    const g = wallgame;
    wallgameStop();
    document.getElementById('wallgame-status').textContent = t('wallgame.status', { n: g.n, total: g.items.length, lives: '♥'.repeat(g.lives) });
    const goal = document.getElementById('wallgame-goal');
    goal.textContent = g.phase === 'drop' ? g.items[g.n].label : g.items[g.n].mother ? t('wallgame.mother_of', { name: g.items[g.n].label }) : g.n ? t('wallgame.next_' + wallgameAsk(), { name: g.items[g.n - 1].label }) : t('wallgame.first_' + wallgameAsk());

    const wall = document.getElementById('wallgame-wall');
    toolClear(wall);
    g.stones.forEach((s, i) => wall.appendChild(wallgameStone(s, i, s.item)));
    const moving = g.phase === 'drop';
    if (moving) {
        const stone = wallgameStone({ x: 0, w: WallGameCore.width(g) }, g.stones.length, g.items[g.n]);
        stone.id = 'wallgame-moving';
        stone.classList.add('is-moving');
        wall.appendChild(stone);
    }
    // La muraille monte : on garde en vue son sommet et la pierre à poser.
    const arena = document.getElementById('wallgame-arena');
    const height = (g.stones.length + 1) * WALLGAME_STONE + 24;
    wall.style.transform = 'translateY(' + Math.max(0, height - arena.clientHeight) + 'px)';

    const box = document.getElementById('wallgame-choices');
    toolClear(box);
    box.classList.toggle('hidden', moving);
    box.classList.toggle('is-mothers', !!g.items[g.n].mother);
    document.getElementById('wallgame-drop').classList.toggle('hidden', !moving);
    if (!moving) {
        g.choices.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'wallgame-choice';
            const name = document.createElement('strong');
            name.textContent = item.label;
            const he = document.createElement('span');
            he.lang = 'he';
            he.dir = 'rtl';
            he.textContent = item.he;
            btn.append(name, he);
            // Toucher le bouton Poser le remplace par les noms, sous le doigt : le clic de ce geste arrive sur un nom et ne compte pas.
            let pressed = false;
            btn.addEventListener('pointerdown', () => { pressed = true; });
            btn.onclick = e => { if (pressed || e.detail === 0) wallgameChoose(item.id); };
            box.appendChild(btn);
        });
    } else {
        wallgameSince = performance.now();
        wallgameSlide(wallgameSince);
    }
}

function wallgameStone(s, level, item) {
    const label = item ? item.label : '';
    const stone = document.createElement('div');
    stone.className = 'wallgame-stone';
    stone.style.left = s.x * 100 + '%';
    stone.style.width = s.w * 100 + '%';
    stone.style.bottom = level * WALLGAME_STONE + 'px';
    stone.textContent = label;
    if (item && item.mother) stone.classList.add('is-' + item.mother.key);
    if (label.length > 16) stone.classList.add('is-long');
    return stone;
}

function wallgameSlide(now) {
    const stone = document.getElementById('wallgame-moving');
    // Écran quitté sans « Retour » : la pierre s'arrête.
    if (!wallgame || !stone || document.getElementById('screen-wallgame').classList.contains('hidden')) { wallgameStop(); return; }
    wallgameX = WallGameCore.slideX(wallgame, Math.max(0, now - wallgameSince));
    stone.style.left = wallgameX * 100 + '%';
    wallgameFrame = requestAnimationFrame(wallgameSlide);
}

function wallgameChoose(id) {
    const g = wallgame;
    if (!g) return;
    const chosen = g.choices.filter(c => c.id === id)[0];
    const events = WallGameCore.choose(g, id);
    if (!events.length) return;
    const right = events.indexOf('good') >= 0;
    arcadeSound(right ? 'good' : 'bad');
    document.getElementById('wallgame-note').textContent = right ? t('wallgame.tap_drop') : t(g.mothers.some(m => m.id === chosen.id) ? 'wallgame.wrong_mother' : 'wallgame.wrong', { name: chosen.label });
    if (g.over) { wallgameFinish(); return; }
    wallgameRender();
}

function wallgameDrop() {
    const g = wallgame;
    if (!g || g.over || g.phase !== 'drop') return;
    const events = WallGameCore.drop(g, wallgameX);
    if (!events.length) return;
    const fell = events.indexOf('fall') >= 0;
    arcadeSound(fell ? 'bad' : 'good');
    document.getElementById('wallgame-note').textContent = fell ? t('wallgame.fell') : events.indexOf('perfect') >= 0 ? t('wallgame.perfect') : '';
    if (g.over) { wallgameFinish(); return; }
    wallgameRender();
}

function wallgameFinish() {
    wallgameStop();
    const g = wallgame;
    const rows = WallGameCore.recap(g);
    // QuizUI.finish attend la forme d'une partie de quiz : une « question » par pierre.
    const questions = new Array(g.items.length);
    const results = rows.filter(r => r.state !== 'unseen').map(r => ({ right: r.state === 'right' }));
    QuizUI.finish('wallgame', { score: g.score, found: g.found, questions: questions, results: results, index: g.items.length, maxScore: g.items.length * (WallGameCore.POINTS + WallGameCore.BONUS) }, 'wallgame');
    wallgameRecap(rows);
}

// Sous le résultat, la liste dans l'ordre : ce qu'il faut retenir.
function wallgameRecap(rows) {
    let list = document.getElementById('wallgame-recap');
    if (!list) {
        list = document.createElement('ol');
        list.id = 'wallgame-recap';
        list.className = 'wallgame-recap';
        document.getElementById('wallgame-over').insertBefore(list, document.getElementById('wallgame-over-dock'));
    }
    toolClear(list);
    const mothers = !!wallgame.items[0].mother;
    list.setAttribute('aria-label', t(mothers ? 'wallgame.recap_mother' : 'wallgame.recap'));
    const add = (row, i) => {
        const li = document.createElement('li');
        li.className = 'is-' + row.state;
        const rank = document.createElement('span');
        rank.textContent = String(i + 1);
        const name = document.createElement('strong');
        name.textContent = row.item.label;
        const he = document.createElement('span');
        he.lang = 'he';
        he.dir = 'rtl';
        he.textContent = row.item.he;
        const mark = document.createElement('b');
        mark.textContent = row.state === 'right' ? '✓' : row.state === 'wrong' ? '✗' : '–';
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', t('wallgame.was_' + row.state));
        li.append(rank, name, he, mark);
        list.appendChild(li);
    };
    if (!mothers) { rows.forEach(add); return; }
    // Trié par mère : un titre à sa couleur, puis ses fils dans l'ordre des naissances.
    WallGameCore.byMother(wallgame).forEach(group => {
        const head = document.createElement('li');
        head.className = 'wallgame-recap-mother is-' + group.mother.key;
        const name = document.createElement('strong');
        name.textContent = group.mother.label;
        const he = document.createElement('span');
        he.lang = 'he';
        he.dir = 'rtl';
        he.textContent = group.mother.he;
        head.append(name, he);
        list.appendChild(head);
        group.rows.forEach(row => add(row, row.item.rank));
    });
}

// Les commandes, branchées une seule fois : toucher la muraille, ou la barre d'espace.
function wallgameWire() {
    if (wallgameWired) return;
    wallgameWired = true;
    document.getElementById('wallgame-arena').addEventListener('pointerdown', wallgameDrop);
    // Au clavier (Entrée, Espace), le bouton « Poser » envoie un clic sans pointeur.
    document.getElementById('wallgame-drop').addEventListener('pointerdown', wallgameDrop);
    document.getElementById('wallgame-drop').addEventListener('click', e => { if (e.detail === 0) wallgameDrop(); });
}
