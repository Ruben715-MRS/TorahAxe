// =========================================================================
// === TORAHAXE — LE CHEMIN (הדרך) : LA CARTE, LA PARTIE, LE BILAN, L'AIDE-MÉMOIRE ===
// =========================================================================
// Les règles (mondes, niveaux, étoiles, déblocage, monde du moment, composition des niveaux) sont dans js/pathCore.js ; les questions et les fiches
// dans js/pathLessons.js. Ici : l'écran `#screen-path` et ses quatre vues (la carte `-setup`, la partie `-play`, le bilan `-over`, l'aide-mémoire
// `-fiches`), la progression enregistrée (localStorage, `torahaxe_path_v1`) et le passage à la progression générale (js/app/progress.js, jeu `path`).
// Les questions à choix passent par l'écran commun js/app/quiz-ui.js (préfixe `path`) ; les questions « dans l'ordre » reprennent les pastilles du
// jeu « Le bon ordre ». Tout ce qui vient des données passe par textContent.

const PATH_KEY = 'torahaxe_path_v1';
// Mise en page de la carte (unités du viewBox SVG : 300 de large), comme dans HistoriAxe.
const PATH_MAP = { width: 300, step: 96, padTop: 90, padBottom: 64, amplitude: 78 };
// Le sol et la route de chaque arc (variables CSS de la piste).
const PATH_GROUNDS = {
    fondations: { a: '#f3e7c6', b: '#e3cd95', road: '#fffaf0' },
    journee: { a: '#d6e9f8', b: '#a9cdee', road: '#fff6dc' },
    chabbat: { a: '#efe1f5', b: '#d3b8e6', road: '#fff8e6' },
    annee: { a: '#e3f1d0', b: '#bcdc98', road: '#fbf1d3' },
    maison: { a: '#f6e3d3', b: '#e8c2a1', road: '#fff7ea' }
};

let pathReturn = 'screen-main';
let pathRun = null;          // la partie en cours (PathCore.createRun)
let pathPlaced = [];         // « dans l'ordre » : les indices d'étapes posés
let pathView = 'map';        // 'map' | 'play' | 'over' | 'fiches' | 'recap'
let pathLastRun = null;      // la dernière partie finie, pour « Revoir ce qu'on a vu » depuis le bilan
let pathIsland = null;       // l'identifiant de l'île affichée seule sur la carte, ou null (la carte des mondes)

function pathProgress() { return PathCore.normalizeProgress(QuizUI.loadPrefs(PATH_KEY)); }
function pathSave(progress) { QuizUI.savePrefs(PATH_KEY, progress); }
function pathStarsText(stars) { return '★'.repeat(stars) + '☆'.repeat(PathCore.MAX_STARS - stars); }

// Le jour (celui de l'accueil, donc du lieu des Zmanim) et le monde du moment.
function pathToday() {
    if (typeof homeDay === 'function') {
        try { const d = homeDay(); return { fixed: d.fixed, hebrew: d.ctx.hebrew, israel: d.israel }; } catch (e) { /* lieu indisponible : le jour de l'appareil */ }
    }
    const now = Clock.date();
    const h = HebrewCalendarCore.gregorianToHebrew(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return { fixed: h.fixed, hebrew: h, israel: false };
}

function pathSeasonInfo() {
    try {
        const d = pathToday();
        const year = d.hebrew.year;
        const feasts = HebrewCalendarCore.feastsOf(year, d.israel, false).concat(HebrewCalendarCore.feastsOf(year + 1, d.israel, false));
        return PathCore.seasonOf(feasts, d.fixed);
    } catch (e) { return null; }
}
// L'identifiant du monde du moment, s'il est jouable (sinon il n'ouvre rien).
function pathSeason() {
    const s = pathSeasonInfo();
    return s && s.playable ? s.worldId : null;
}

// --- Entrée et sortie ----------------------------------------------------------------------------------------------------------------------------
function openPath(fromScreen) {
    pathReturn = fromScreen || 'screen-main';
    pathIsland = null;
    showScreen('screen-path', 'forward');
    pathShowMap();
}

// La flèche : de la partie, du bilan ou de l'aide-mémoire vers la carte ; de la carte vers l'écran d'où l'on vient.
function pathBack() {
    if (pathView === 'recap' && pathRecapFromOver) { pathSetView('over'); return; }
    if (pathView !== 'map') { pathShowMap(); return; }
    if (pathIsland) { pathIsland = null; renderPath(); return; }
    pathCloseSheet();
    gamesBackTo(pathReturn);
}

function pathSetView(view) {
    pathView = view;
    QuizUI.phase('path', view === 'fiches' || view === 'recap' || view === 'map' ? 'setup' : view);
    document.getElementById('path-setup').classList.toggle('hidden', view !== 'map');
    document.getElementById('path-fiches').classList.toggle('hidden', view !== 'fiches');
    document.getElementById('path-recap').classList.toggle('hidden', view !== 'recap');
    const screen = document.getElementById('screen-path');
    if (screen) screen.scrollTop = 0;
}

// La ligne du Chemin dans l'onglet « Jouer » et la carte de l'accueil : le prochain niveau et les étoiles.
function pathHomeDesc() {
    const progress = pathProgress();
    const target = PathCore.focusTarget(progress, pathSeason());
    const stars = t('path.stars_short', { stars: PathCore.totalStars(progress), max: PathCore.totalMaxStars() });
    if (!target) return t('path.home_done') + ' · ' + stars;
    const located = PathCore.findLevel(target.levelId);
    return t('path.home_next', { world: located.world.title, title: located.level.title }) + ' · ' + stars;
}

// La carte de l'onglet « Aujourd'hui » : le titre du prochain niveau en grand, son monde et les étoiles dessous.
function pathCardParts() {
    const progress = pathProgress();
    const target = PathCore.focusTarget(progress, pathSeason());
    const stars = t('path.stars_short', { stars: PathCore.totalStars(progress), max: PathCore.totalMaxStars() });
    if (!target) return { value: t('path.card_done'), sub: stars };
    const located = PathCore.findLevel(target.levelId);
    return { value: located.level.title, sub: located.world.title + ' · ' + stars };
}

// --- La carte ----------------------------------------------------------------------------------------------------------------------------------------
function pathShowMap() {
    pathRun = null;
    if (typeof QuizUI.timerStop === 'function') QuizUI.timerStop();
    pathSetView('map');
    renderPath();
}

function pathNodeX(index, boss) {
    if (boss) return PATH_MAP.width / 2;
    return PATH_MAP.width / 2 + PATH_MAP.amplitude * Math.sin(index * 0.95 + 0.4);
}

function pathEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// Le bandeau du monde du moment : ouvert (jouable), ou annoncé (« bientôt »).
function pathRenderSeason() {
    const box = document.getElementById('path-season');
    const s = pathSeasonInfo();
    toolClear(box);
    box.classList.toggle('hidden', !s);
    if (!s) return;
    const world = PathCore.findWorld(s.worldId);
    const when = s.ongoing ? t('path.season_now') : t(s.days === 1 ? 'path.season_in_one' : 'path.season_in', { n: s.days });
    box.appendChild(pathEl('span', 'path-season-icon', world.icon));
    const text = pathEl('span', 'path-season-text');
    text.appendChild(pathEl('strong', '', t('path.season_title', { world: world.title, when: when })));
    text.appendChild(pathEl('small', '', t(s.playable ? 'path.season_open' : 'path.season_soon', { world: world.title })));
    box.appendChild(text);
}

function renderPath() {
    const map = document.getElementById('path-map');
    if (!map) return;
    const progress = pathProgress();
    const season = pathSeason();
    toolClear(map);
    document.getElementById('path-subtitle').textContent = t('path.subtitle', { stars: PathCore.totalStars(progress), max: PathCore.totalMaxStars() });
    pathRenderSeason();
    const target = PathCore.focusTarget(progress, season);
    let currentNode = null;
    document.getElementById('path-season').classList.toggle('hidden', !!pathIsland || document.getElementById('path-season').classList.contains('hidden'));
    if (pathIsland) {
        // Une île : sa seule piste ; son niveau « à jouer » est le premier ouvert qu'on n'a pas réussi.
        const island = PathCore.findWorld(pathIsland);
        const first = PathCore.levelsOf(island).find(l => PathCore.isUnlocked(island, l.id, progress, season) && PathCore.starsOf(progress, l.id) === 0);
        const block = pathEl('section', 'path-arc');
        block.appendChild(pathEl('h3', 'path-arc-title', t('path.island_of', { world: PathCore.findWorld(island.parent).title })));
        currentNode = pathRenderWorld(block, island, progress, first ? first.id : null, season);
        map.appendChild(block);
        pathCloseSheet();
        if (currentNode && typeof currentNode.scrollIntoView === 'function') requestAnimationFrame(() => currentNode.scrollIntoView({ block: 'center' }));
        return;
    }
    // On gravit la carte : le premier arc en bas, les suivants au-dessus. Dans un arc, les mondes à venir sont réunis en une carte « bientôt ».
    PathCore.ARCS.slice().reverse().forEach(arc => {
        const worlds = PathCore.WORLDS.filter(w => w.arc === arc.id);
        const block = pathEl('section', 'path-arc');
        block.appendChild(pathEl('h3', 'path-arc-title', arc.title));
        const soon = worlds.filter(w => !PathCore.isPlayable(w));
        if (soon.length) block.appendChild(pathSoonCard(soon));
        worlds.filter(PathCore.isPlayable).slice().reverse().forEach(w => {
            const node = pathRenderWorld(block, w, progress, target ? target.levelId : null, season);
            if (node) currentNode = node;
        });
        map.appendChild(block);
    });
    pathCloseSheet();
    if (currentNode && typeof currentNode.scrollIntoView === 'function') requestAnimationFrame(() => currentNode.scrollIntoView({ block: 'center' }));
}

// Les mondes annoncés d'un arc, avec leurs îles : une seule carte.
function pathSoonCard(worlds) {
    const card = pathEl('div', 'path-soon-card');
    card.appendChild(pathEl('p', 'path-soon-kicker', t('path.soon')));
    const list = pathEl('ul', 'path-soon-list');
    worlds.forEach(w => {
        const li = pathEl('li');
        li.appendChild(pathEl('span', 'path-soon-icon', w.icon));
        const text = pathEl('span');
        text.appendChild(pathEl('strong', '', w.title));
        const islands = PathCore.islandsOf(w).map(i => t('path.soon_island', { title: i.title }));
        text.appendChild(pathEl('small', '', PathCore.levelTitles(w).join(' · ') + (islands.length ? ' — ' + islands.join(' · ') : '')));
        li.appendChild(text);
        list.appendChild(li);
    });
    card.appendChild(list);
    return card;
}

// Un monde jouable : son en-tête, sa note (fermé, « je connais déjà »), sa piste. Renvoie la pastille du niveau à jouer si elle est dans ce monde.
function pathRenderWorld(container, world, progress, currentId, season) {
    const levels = PathCore.levelsOf(world);
    const open = PathCore.isWorldUnlocked(world, progress, season);
    const section = pathEl('section', 'path-world' + (PathCore.worldDone(world, progress) ? ' is-complete' : '') + (open ? '' : ' is-locked'));
    section.dataset.world = world.id;
    const head = pathEl('header', 'path-world-head');
    head.appendChild(pathEl('span', 'path-world-icon', open ? world.icon : '🔒'));
    head.appendChild(pathEl('h4', 'path-world-title', world.title));
    head.appendChild(pathEl('span', 'path-world-stars', '★ ' + PathCore.worldStars(world, progress) + ' / ' + PathCore.worldMaxStars(world)));
    section.appendChild(head);
    pathRenderWorldNote(section, world, progress, open, season);
    if (world.id === 'fondations' && typeof firstDafPathCard === 'function') section.appendChild(firstDafPathCard());   // l'initiation à la page de Guémara, ouverte à tous
    if (!world.parent) PathCore.islandsOf(world).forEach(island => section.appendChild(pathIslandCard(island, world, progress, season)));

    const count = levels.length;
    const height = PATH_MAP.padTop + PATH_MAP.padBottom + (count - 1) * PATH_MAP.step;
    const track = pathEl('div', 'path-track');
    track.style.height = height + 'px';
    const arc = world.arc || (PathCore.findWorld(world.parent) || {}).arc;
    const ground = PATH_GROUNDS[arc] || PATH_GROUNDS.journee;
    track.style.setProperty('--sc-ground-a', ground.a);
    track.style.setProperty('--sc-ground-b', ground.b);
    track.style.setProperty('--sc-road', ground.road);
    const pos = levels.map((l, i) => ({ x: pathNodeX(i, l.boss), y: PATH_MAP.padTop + (count - 1 - i) * PATH_MAP.step }));
    // Le chemin : plein jusqu'au dernier niveau réussi, pointillé au-delà.
    let doneD = '', todoD = '';
    for (let i = 0; i < count - 1; i++) {
        const a = pos[i], b = pos[i + 1], mid = (a.y + b.y) / 2;
        const seg = `M${a.x.toFixed(1)} ${a.y} C${a.x.toFixed(1)} ${mid} ${b.x.toFixed(1)} ${mid} ${b.x.toFixed(1)} ${b.y} `;
        if (PathCore.starsOf(progress, levels[i].id) > 0) doneD += seg; else todoD += seg;
    }
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'path-lines');
    svg.setAttribute('viewBox', `0 0 ${PATH_MAP.width} ${height}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    [['path-road-edge', doneD + todoD], ['path-road', doneD + todoD], ['path-line-todo', todoD], ['path-line-done', doneD]].forEach(([cls, d]) => {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('class', cls);
        p.setAttribute('d', d);
        p.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(p);
    });
    track.appendChild(svg);

    let currentNode = null;
    levels.forEach((level, i) => {
        const unlocked = PathCore.isUnlocked(world, level.id, progress, season);
        const stars = PathCore.starsOf(progress, level.id);
        const state = !unlocked ? 'is-locked' : (stars > 0 ? 'is-done' : 'is-current');
        const node = pathEl('button', 'path-node ' + state + (level.boss ? ' is-boss' : '') + (level.id === currentId ? ' is-next' : ''));
        node.type = 'button';
        node.dataset.level = level.id;
        node.style.left = (pos[i].x / PATH_MAP.width * 100) + '%';
        node.style.top = pos[i].y + 'px';
        node.setAttribute('aria-label', t(unlocked ? 'path.node_aria' : 'path.node_locked_aria', { n: level.n, title: level.title, stars: stars }));
        const disc = pathEl('span', 'path-node-disc', !unlocked ? '🔒' : (level.boss ? '👑' : String(level.n)));
        const starsEl = pathEl('span', 'path-node-stars', unlocked ? pathStarsText(stars) : '');
        const label = pathEl('span', 'path-node-label ' + (pos[i].x < PATH_MAP.width / 2 ? 'to-right' : 'to-left'), level.title);
        [disc, starsEl, label].forEach(el => { el.setAttribute('aria-hidden', 'true'); node.appendChild(el); });
        node.onclick = () => pathOpenSheet(level.id);
        track.appendChild(node);
        if (level.id === currentId) currentNode = node;
    });
    section.appendChild(track);
    container.appendChild(section);
    return currentNode;
}

// La carte d'une île, sous l'en-tête de son monde : fermée tant que le joueur n'a pas réussi assez de niveaux du monde, ouverte ensuite (elle mène à
// sa piste). Une île pas encore écrite est annoncée.
function pathIslandCard(island, parent, progress, season) {
    const playable = PathCore.isPlayable(island);
    const open = playable && PathCore.isWorldUnlocked(island, progress, season);
    const card = pathEl('button', 'path-island-card' + (open ? '' : ' is-locked'));
    card.type = 'button';
    card.dataset.island = island.id;
    card.appendChild(pathEl('span', 'path-island-icon', open ? island.icon : (playable ? '🔒' : island.icon)));
    const text = pathEl('span', 'path-island-text');
    text.appendChild(pathEl('small', '', t('path.island')));
    text.appendChild(pathEl('strong', '', island.title));
    card.appendChild(text);
    card.appendChild(pathEl('span', 'path-island-stars', !playable ? t('path.soon_short')
        : (open ? '★ ' + PathCore.worldStars(island, progress) + '/' + PathCore.worldMaxStars(island) : t('path.island_locked_short', { n: PathCore.ISLAND_OPENS_AFTER }))));
    if (!playable) card.disabled = true;
    card.onclick = () => {
        if (open) { pathIsland = island.id; renderPath(); return; }
        window.alert(t('path.island_locked', { n: PathCore.ISLAND_OPENS_AFTER, world: parent.title }));
    };
    return card;
}

// Pourquoi un monde est fermé : le monde jouable d'avant à finir, et pour le monde d'une fête, son ouverture avant la fête.
function pathLockedText(world) {
    if (world.parent) return t('path.island_locked', { n: PathCore.ISLAND_OPENS_AFTER, world: PathCore.findWorld(world.parent).title });
    const prev = PathCore.WORLDS.slice(0, PathCore.WORLDS.indexOf(world)).filter(PathCore.isPlayable).pop();
    const base = t('path.locked_world', { world: prev ? prev.title : '' });
    return world.feast ? base + ' ' + t('path.locked_feast', { n: PathCore.SEASON_LEAD_DAYS }) : base;
}

// Sous l'en-tête : pourquoi le monde est fermé, que c'est le monde du moment, ou « je connais déjà » (Monde 0).
function pathRenderWorldNote(section, world, progress, open, season) {
    if (!open) {
        section.appendChild(pathEl('p', 'path-world-note', pathLockedText(world)));
        return;
    }
    if (world.parent) return;
    if (season === world.id) section.appendChild(pathEl('p', 'path-world-note is-season', t('path.season_badge')));
    const mains = PathCore.WORLDS.filter(PathCore.isPlayable);
    const next = mains[mains.indexOf(world) + 1];
    if (world.skippable && next && !PathCore.isWorldUnlocked(next, progress, season)) {
        const skip = pathEl('button', 'path-world-skip', t('path.skip_world', { world: next.title }));
        skip.type = 'button';
        skip.onclick = () => {
            if (!window.confirm(t('path.skip_confirm', { world: world.title, next: next.title }))) return;
            pathSave(PathCore.skipWorld(pathProgress(), world.id));
            renderPath();
        };
        section.appendChild(skip);
    }
}

// --- La fiche d'un niveau ----------------------------------------------------------------------------------------------------------------------------
// « 8 questions, dont 2 de Maîtres et élèves » : ce que contient le niveau.
function pathStagesText(level) {
    let lessons = 0, games = 0;
    const names = [];
    level.stages.forEach(s => {
        if (s.mode === 'lecon') {
            const n = s.take || s.sets.reduce((sum, id) => sum + PathLessons.set(id).questions.length, 0);
            lessons += n;
        } else if (s.mode === 'jeu') {
            games += s.take;
            const g = GamesCatalog.byId(s.game);
            if (g && names.indexOf(g.fr) < 0) names.push(g.fr);
        }
    });
    const total = lessons + games;
    return games ? t('path.stages_with_game', { n: total, k: games, game: names.join(', ') }) : t('path.stages', { n: total });
}

function pathOpenSheet(levelId) {
    const located = PathCore.findLevel(levelId);
    if (!located) return;
    const { world, level } = located;
    const progress = pathProgress();
    const season = pathSeason();
    const unlocked = PathCore.isUnlocked(world, level.id, progress, season);
    const stars = PathCore.starsOf(progress, level.id);
    const entry = progress.levels[level.id];
    document.querySelectorAll('.path-node.is-selected').forEach(n => n.classList.remove('is-selected'));
    const node = document.querySelector('.path-node[data-level="' + level.id + '"]');
    if (node) node.classList.add('is-selected');

    document.getElementById('path-sheet-title').textContent = (level.boss ? '👑 ' : t('path.level_n', { n: level.n }) + ' · ') + level.title;
    document.getElementById('path-sheet-stages').textContent = world.title + ' · ' + pathStagesText(level);
    const best = document.getElementById('path-sheet-best');
    best.textContent = stars > 0 ? pathStarsText(stars) + (entry && entry.best ? ' · ' + t('path.best', { score: entry.best }) : '') : t('path.rule');
    best.classList.toggle('is-rule', stars === 0);
    const lock = document.getElementById('path-sheet-lock');
    const worldOpen = PathCore.isWorldUnlocked(world, progress, season);
    lock.textContent = unlocked ? '' : (worldOpen ? t('path.locked_level') : pathLockedText(world));
    lock.classList.toggle('hidden', unlocked);
    const play = document.getElementById('path-sheet-play');
    play.classList.toggle('hidden', !unlocked);
    play.textContent = t(stars > 0 ? 'path.replay' : 'path.play');
    play.onclick = () => pathStartLevel(level.id);
    // « Revoir la leçon » : pour un niveau réussi, sa fiche et toutes ses questions avec leur réponse.
    const recapBtn = document.getElementById('path-sheet-fiche');
    recapBtn.classList.toggle('hidden', stars === 0);
    recapBtn.onclick = () => pathOpenRecap(level.id, null);
    const sheet = document.getElementById('path-sheet');
    motionEnter(sheet);
    sheet.classList.remove('hidden');
    (unlocked ? play : document.getElementById('path-sheet-close')).focus();
}

function pathCloseSheet() {
    const sheet = document.getElementById('path-sheet');
    if (sheet && !sheet.classList.contains('hidden')) motionLeave(sheet, () => sheet.classList.add('hidden'));
    document.querySelectorAll('.path-node.is-selected').forEach(n => n.classList.remove('is-selected'));
}

// --- La partie ----------------------------------------------------------------------------------------------------------------------------------------
// Les jeux existants qui fournissent des questions à un niveau (même format que js/quizCore.js).
const PATH_PROVIDERS = {
    trgame: (section, take, rng) => TransmissionGameCore.createGame({ section: section, rounds: take, rng: rng }).questions,
    authgame: (section, take, rng) => AuthorGameCore.createGame({ section: section, rounds: take, rng: rng }).questions,
    blessgame: (section, take, rng) => BlessGameCore.createGame({ section: section, rounds: take, rng: rng }).questions,
    purgame: (section, take, rng) => PurityGameCore.createGame({ section: section, rounds: take, rng: rng }).questions
};

function pathStartLevel(levelId) {
    const located = PathCore.findLevel(levelId);
    if (!located || !PathCore.isUnlocked(located.world, levelId, pathProgress(), pathSeason())) return;
    pathCloseSheet();
    pathRun = PathCore.createRun(levelId, PathCore.buildQuestions(located.level, Math.random, PATH_PROVIDERS));
    pathSetView('play');
    document.getElementById('path-play-level').textContent = located.world.title + ' · ' + (located.level.boss ? '👑 ' : t('path.level_n', { n: located.level.n }) + ' · ') + located.level.title;
    pathRender();
}

// La mention de l'usage : la réponse suit l'usage séfarade ; si le réglage de l'application est un autre rite, on le dit.
function pathRiteNote(q) {
    const el = document.getElementById('path-rite');
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const text = !q.rite ? '' : (rite === 'sefarade' ? t('path.rite_sefarade') : t('path.rite_other'));
    el.textContent = text;
    el.classList.toggle('hidden', !text);
}

function pathRender() {
    const run = pathRun;
    const q = PathCore.current(run);
    QuizUI.status('path', run);
    pathRiteNote(q);
    document.getElementById('path-feedback').classList.add('hidden');
    const word = document.getElementById('path-word');
    const he = document.getElementById('path-he');
    word.textContent = ''; he.textContent = '';
    const isOrder = q.kind === 'ordre';
    document.getElementById('path-options').classList.toggle('hidden', isOrder);
    document.getElementById('path-order').classList.toggle('hidden', !isOrder);
    if (isOrder) {
        document.getElementById('path-question').textContent = q.q;
        pathPlaced = [];
        document.getElementById('path-order-actions').classList.remove('hidden');
        pathDrawOrder();
        return;
    }
    if (q.kind === 'jeu') {
        // Une question d'un autre jeu : sa formulation et son mot en grand, comme dans le jeu lui-même.
        const g = pathGameAsk(q.game, q.raw);
        document.getElementById('path-question').textContent = g.ask;
        word.textContent = g.word;
        he.textContent = g.he;
        QuizUI.options('path', q, o => ({ label: pathGameLabel(q.game, o), he: o.he }), pathAnswer);
        return;
    }
    document.getElementById('path-question').textContent = q.q;
    QuizUI.options('path', q, o => ({ label: o.label }), pathAnswer);
}

// Les questions tirées des autres jeux : leur formulation (et le mot montré en grand), le libellé d'une réponse, et la correction du jeu.
function pathGameAsk(game, raw) {
    if (game === 'trgame') return { ask: t('trgame.ask_' + raw.type), word: raw.shown, he: raw.shownHe || '' };
    if (game === 'blessgame') return { ask: t('blessgame.ask_' + raw.type), word: raw.type === 'blessing' ? raw.food.shown : raw.type === 'food' ? raw.fr : '', he: raw.type === 'food' ? raw.he : '' };
    if (game === 'purgame') return { ask: t('purgame.ask_item'), word: raw.shown, he: raw.shownHe || '' };
    if (game === 'authgame') {
        const ask = raw.type === 'oldest' ? (raw.last ? 'ask_newest' : 'ask_oldest') : 'ask_' + raw.type;
        return { ask: t('authgame.' + ask), word: raw.type === 'work' ? AuthorGameCore.AUTHORS[raw.authorId].name : (raw.type === 'oldest' ? '' : raw.work.fr), he: '' };
    }
    return { ask: '', word: '', he: '' };
}

function pathGameLabel(game, option) { return game === 'purgame' ? t('purgame.' + option.label) : option.label; }

function pathGameInfo(game, raw) {
    if (game === 'trgame' && typeof trgameInfo === 'function') return trgameInfo(raw);
    if (game === 'authgame' && typeof authgameInfo === 'function') return authgameInfo(raw);
    if (game === 'blessgame' && typeof blessgameInfo === 'function') return blessgameInfo(raw);
    if (game === 'purgame' && typeof purgameInfo === 'function') return purgameInfo(raw, false);
    return { line: t('path.answer_was', { answer: pathGameLabel(game, raw.options[raw.answer]) }) };
}

function pathSourceNote(q) { return q.src ? t('path.source', { src: q.src }) : ''; }

function pathAnswer(choice) {
    const run = pathRun;
    const q = PathCore.current(run);
    if (!PathCore.answerChoice(run, choice).length) return;
    let info = { line: q.explain, note: pathSourceNote(q) };
    if (q.kind === 'jeu') info = pathGameInfo(q.game, q.raw);
    QuizUI.resolve('path', run, q, choice, info);
}

// « Dans l'ordre » : les places numérotées (on touche une étape posée pour la retirer), puis les étapes qui restent.
function pathOrderChip(label, onclick) {
    const btn = pathEl('button', 'ordergame-chip', label);
    btn.type = 'button';
    if (onclick) btn.onclick = onclick; else btn.disabled = true;
    return btn;
}

function pathDrawOrder() {
    const q = PathCore.current(pathRun);
    const resolved = !!pathRun.resolved;
    const placed = resolved ? pathRun.picked : pathPlaced;
    const slots = document.getElementById('path-order-slots');
    toolClear(slots);
    q.steps.forEach((s, i) => {
        const li = pathEl('li', 'ordergame-slot');
        li.appendChild(pathEl('span', 'ordergame-n', String(i + 1)));
        const idx = placed[i];
        if (idx !== undefined) {
            const chip = pathOrderChip(q.steps[idx], resolved ? null : () => { pathPlaced.splice(i, 1); pathDrawOrder(); });
            chip.setAttribute('aria-label', t('path.slot_aria', { n: i + 1, label: q.steps[idx] }));
            li.classList.add('is-filled');
            if (resolved) li.classList.add(idx === i ? 'correct' : 'wrong');
            li.appendChild(chip);
        } else {
            li.appendChild(pathEl('span', 'ordergame-empty', t('path.slot_empty')));
        }
        slots.appendChild(li);
    });
    const pool = document.getElementById('path-order-pool');
    toolClear(pool);
    if (!resolved) {
        q.pool.filter(idx => pathPlaced.indexOf(idx) < 0).forEach(idx => {
            const chip = pathOrderChip(q.steps[idx], () => { if (pathPlaced.length < q.steps.length) { pathPlaced.push(idx); pathDrawOrder(); } });
            chip.setAttribute('aria-label', t('path.chip_aria', { label: q.steps[idx] }));
            pool.appendChild(chip);
        });
    }
    document.getElementById('path-order-check').disabled = pathPlaced.length !== q.steps.length;
}

function pathOrderClear() {
    if (pathRun && !pathRun.resolved) { pathPlaced = []; pathDrawOrder(); }
}

function pathOrderCheck() {
    const run = pathRun;
    const q = PathCore.current(run);
    const out = PathCore.answerOrder(run, pathPlaced);
    if (!out.length) return;
    const right = out[0] === 'right';
    arcadeSound(right ? 'good' : 'bad');
    QuizUI.status('path', run);
    document.getElementById('path-order-actions').classList.add('hidden');
    pathDrawOrder();
    const feedback = document.getElementById('path-feedback');
    feedback.classList.toggle('is-wrong', !right);
    document.getElementById('path-feedback-title').textContent = t(right ? 'path.right' : 'path.wrong');
    document.getElementById('path-feedback-text').textContent = q.explain;
    const extra = document.getElementById('path-feedback-extra');
    extra.textContent = right ? '' : t('path.order_was', { list: q.steps.map((s, i) => (i + 1) + '. ' + s).join(tx(' ; ')) });
    extra.classList.toggle('hidden', right);
    const note = document.getElementById('path-feedback-note');
    note.textContent = pathSourceNote(q);
    note.classList.toggle('hidden', !note.textContent);
    const next = document.getElementById('path-next');
    next.textContent = t(run.index + 1 >= run.questions.length ? 'path.finish' : 'path.next');
    feedback.classList.remove('hidden');
    next.focus();
}

function pathContinue() {
    const run = pathRun;
    if (!run || !run.resolved) return;
    if (PathCore.next(run).includes('done')) { pathFinish(); return; }
    pathRender();
}

// --- Le bilan -----------------------------------------------------------------------------------------------------------------------------------------
function pathFinish() {
    const run = pathRun;
    const located = PathCore.findLevel(run.levelId);
    const sum = PathCore.summary(run);
    const before = pathProgress();
    const firstClear = sum.won && PathCore.starsOf(before, run.levelId) === 0;
    const after = PathCore.recordResult(before, run.levelId, sum.stars, sum.score);
    pathSave(after);
    const gainParts = [typeof progressRecord === 'function' ? progressRecord('path', sum.score, sum.max) : ''];
    // La médaille du monde (ou de l'île) : gagnée au boss, puis argent et or avec les étoiles.
    if (typeof progressWorldMedalText === 'function' && !Clock.isOn()) gainParts.push(progressWorldMedalText(located.world, before, after));
    const gain = gainParts.filter(Boolean).join(' · ');
    pathSetView('over');
    document.getElementById('path-over-stars').textContent = pathStarsText(sum.stars);
    document.getElementById('path-over-stars').setAttribute('aria-label', t('path.over_stars_aria', { stars: sum.stars }));
    document.getElementById('path-over-title').textContent = !sum.won ? t('path.over_lost')
        : (located.level.boss ? t('path.over_world', { world: located.world.title }) : t(firstClear ? 'path.over_first' : 'path.over_won'));
    document.getElementById('path-over-text').textContent = t('path.over_text', { found: sum.found, total: sum.total, score: sum.score })
        + (sum.won ? '' : ' ' + t('path.over_need', { n: Math.ceil(PathCore.STAR_RATIOS[0] * sum.total) }));
    document.getElementById('path-over-progress').textContent = gain;
    // La fiche de fin de niveau : ce qu'il faut retenir, gagnée avec le niveau.
    const ficheBox = document.getElementById('path-over-fiche');
    toolClear(ficheBox);
    const f = sum.won ? PathLessons.fiche(run.levelId) : null;
    ficheBox.classList.toggle('hidden', !f);
    if (f) ficheBox.appendChild(pathFicheCard(located.level.title, f, firstClear ? t('path.fiche_new') : t('path.fiche_title')));
    // Les boutons : niveau suivant (s'il s'ouvre), rejouer, la carte.
    // Le niveau suivant : d'abord dans le même monde (ou la même île), sinon le prochain du Chemin (jamais depuis une île : on y revient par la carte).
    const inWorld = PathCore.nextInWorld(run.levelId, after, pathSeason());
    const nextTarget = inWorld ? { levelId: inWorld } : (located.world.parent ? null : PathCore.nextTarget(after, pathSeason()));
    const nextBtn = document.getElementById('path-over-next');
    const showNext = sum.won && nextTarget && nextTarget.levelId !== run.levelId;
    nextBtn.classList.toggle('hidden', !showNext);
    if (showNext) {
        const n = PathCore.findLevel(nextTarget.levelId);
        nextBtn.textContent = t('path.next_level', { title: n.level.title });
        nextBtn.onclick = () => pathStartLevel(nextTarget.levelId);
    }
    // « Revoir ce qu'on a vu » : proposé après chaque partie, gagnée ou non, jamais imposé.
    pathLastRun = run;
    const recapBtn = document.getElementById('path-over-recap');
    recapBtn.textContent = sum.missed.length ? t('path.recap_button_missed', { n: sum.missed.length }) : t('path.recap_button');
    recapBtn.onclick = () => pathOpenRecap(run.levelId, pathLastRun);
    const retry = document.getElementById('path-over-retry');
    retry.textContent = t(sum.won ? 'path.replay' : 'path.retry');
    retry.onclick = () => pathStartLevel(run.levelId);
    (showNext ? nextBtn : retry).focus();
}

function pathFicheCard(title, f, kicker) {
    const card = pathEl('article', 'path-fiche');
    if (kicker) card.appendChild(pathEl('p', 'path-fiche-kicker', kicker));
    card.appendChild(pathEl('h4', 'path-fiche-title', title));
    const ul = pathEl('ul');
    f.points.forEach(p => ul.appendChild(pathEl('li', '', p)));
    card.appendChild(ul);
    card.appendChild(pathEl('p', 'path-fiche-src', t('path.source', { src: f.src })));
    return card;
}

// --- Revoir ce qu'on a vu -------------------------------------------------------------------------------------------------------------------------------
// La leçon de fin de niveau, comme dans HistoriAxe : ce qu'il faut retenir (la fiche, si le niveau est réussi), les questions ratées avec leur
// correction, puis toutes les questions de la partie (ou du niveau, depuis la carte), chacune dépliable pour relire l'explication.
// La logique est dans PathCore.recapOf (pur, testé).
let pathRecapFromOver = false;

function pathRecapItem(item, open) {
    const card = pathEl('details', 'path-recap-item' + (item.missed ? ' is-missed' : ''));
    if (open) card.open = true;
    const summary = pathEl('summary', 'path-recap-summary');
    const body = pathEl('div', 'path-recap-body');
    let question, answer, info;
    if (item.kind === 'jeu') {
        const g = pathGameAsk(item.game, item.raw);
        question = g.ask + (g.word ? ' ' + g.word : '');
        answer = pathGameLabel(item.game, item.raw.options[item.raw.answer]);
        info = pathGameInfo(item.game, item.raw);
    } else {
        question = item.q;
        answer = item.kind === 'ordre' ? null : item.answer;
        info = { line: item.explain, note: item.src ? t('path.source', { src: item.src }) : '' };
    }
    if (item.missed) {
        const mark = pathEl('span', 'path-recap-mark', '✗');
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', t('path.recap_missed_aria'));
        summary.appendChild(mark);
    }
    summary.appendChild(pathEl('span', 'path-recap-q', question));
    if (answer !== null) summary.appendChild(pathEl('span', 'path-recap-a', '✓ ' + answer));
    card.appendChild(summary);
    if (item.kind === 'ordre') {
        const ol = pathEl('ol', 'path-recap-steps');
        item.answer.forEach(step => ol.appendChild(pathEl('li', '', step)));
        body.appendChild(ol);
    }
    if (info.line) body.appendChild(pathEl('p', 'path-recap-explain', info.line));
    if (info.extra) body.appendChild(pathEl('p', 'path-recap-explain', info.extra));
    if (item.rite) body.appendChild(pathEl('p', 'path-recap-note', t('path.rite_sefarade')));
    if (info.note) body.appendChild(pathEl('p', 'path-recap-note', info.note));
    card.appendChild(body);
    return card;
}

// `run` : la partie qui vient de se finir (depuis le bilan) ou rien (depuis la carte).
function pathOpenRecap(levelId, run) {
    const located = PathCore.findLevel(levelId);
    if (!located) return;
    const { world, level } = located;
    const earned = PathCore.starsOf(pathProgress(), levelId) > 0;
    const recap = PathCore.recapOf(levelId, run, earned);
    pathRecapFromOver = !!run;
    pathCloseSheet();
    pathSetView('recap');
    const box = document.getElementById('path-recap');
    toolClear(box);
    box.appendChild(pathEl('p', 'path-fiche-kicker path-recap-kicker', world.title + ' · ' + (level.boss ? '👑 ' : t('path.level_n', { n: level.n }) + ' · ') + level.title));
    box.appendChild(pathEl('h3', 'path-recap-title', t('path.recap_title')));
    if (recap.fiches.length) {
        box.appendChild(pathEl('h4', 'path-recap-heading', t(level.boss ? 'path.recap_keys_world' : 'path.recap_keys')));
        recap.fiches.forEach(f => box.appendChild(pathFicheCard(f.title, f.fiche)));
    }
    if (run) {
        if (recap.missed.length) {
            box.appendChild(pathEl('h4', 'path-recap-heading', t('path.recap_missed', { n: recap.missed.length })));
            recap.missed.forEach(item => box.appendChild(pathRecapItem(item, true)));
        } else {
            box.appendChild(pathEl('p', 'path-recap-perfect', t('path.recap_perfect')));
        }
    }
    if (recap.seen.length) {
        box.appendChild(pathEl('h4', 'path-recap-heading', t(run ? 'path.recap_seen' : 'path.recap_all', { n: recap.seen.length })));
        box.appendChild(pathEl('p', 'tool-small path-recap-hint', t('path.recap_hint')));
        recap.seen.forEach(item => box.appendChild(pathRecapItem(item, false)));
    }
    const actions = pathEl('div', 'lexgame-actions path-recap-actions');
    const back = pathEl('button', 'btn' + (run ? '' : ' btn-secondary'), t(run ? 'path.recap_back_over' : 'path.back_to_map'));
    back.type = 'button';
    back.onclick = () => (run ? pathSetView('over') : pathShowMap());
    actions.appendChild(back);
    if (!run && !level.boss) {
        const play = pathEl('button', 'btn', t('path.replay'));
        play.type = 'button';
        play.onclick = () => pathStartLevel(levelId);
        actions.insertBefore(play, back);
    }
    box.appendChild(actions);
    const title = box.querySelector('.path-recap-title');
    if (title) { title.setAttribute('tabindex', '-1'); title.focus(); }
}

// --- Mon aide-mémoire -------------------------------------------------------------------------------------------------------------------------------
// Les fiches de tous les niveaux, rangées par monde : celles des niveaux réussis en entier, les autres annoncées. `focusId` : la fiche à montrer.
function pathOpenFiches(focusId) {
    pathCloseSheet();
    pathSetView('fiches');
    const box = document.getElementById('path-fiches');
    toolClear(box);
    box.appendChild(pathEl('p', 'tool-small path-fiches-intro', t('path.fiches_intro')));
    const list = PathCore.earnedFiches(pathProgress());
    let world = null;
    let focusEl = null;
    list.forEach(item => {
        if (item.world !== world) {
            world = item.world;
            box.appendChild(pathEl('h3', 'path-arc-title', world.icon + ' ' + world.title));
        }
        if (item.earned) {
            const card = pathFicheCard(item.title, item.fiche);
            if (item.levelId === focusId) { card.classList.add('is-focus'); focusEl = card; }
            box.appendChild(card);
        } else {
            const level = PathCore.findLevel(item.levelId).level;
            box.appendChild(pathEl('p', 'path-fiche is-locked', t('path.fiche_locked', { n: level.n, title: item.title })));
        }
    });
    if (focusEl && typeof focusEl.scrollIntoView === 'function') requestAnimationFrame(() => focusEl.scrollIntoView({ block: 'start' }));
}
