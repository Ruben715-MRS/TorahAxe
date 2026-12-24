// =========================================================================
// === PROGRESSION : SÉRIE DE JOURS, NIVEAUX PAR DOMAINE, BADGES, MÉDAILLES, SIYOUMIM (écran « Ma progression ») ===
// =========================================================================
// L'écran a deux onglets, deux registres qu'on ne mélange pas : « Siyoumim » (l'étude achevée : les plans en cours et les diplômes, js/app/siyoum.js)
// et « Médailles et jeux » (la série, les médailles des mondes du Chemin et de chaque jeu, les niveaux, les badges). Un siyoum ne rapporte pas de points.
// Le calcul est dans js/progressCore.js (pur, testé). Ici : le registre (localStorage, `torahaxe_progress_v1`), l'enregistrement d'une partie terminée (`progressRecord`, appelé à la
// fin de chaque jeu : par QuizUI.finish pour les jeux à questions, par la roue des fêtes et par les frises), le résumé qu'on affiche en fin de partie, la carte « Série » de l'accueil
// et l'écran de progression. Le jour est celui de l'accueil (le lieu de l'écran Zmanim, ou l'appareil). Tout ce qui vient des données passe par textContent.

const PROGRESS_KEY = 'torahaxe_progress_v1';

function progressStore() { return ProgressCore.normalize(QuizUI.loadPrefs(PROGRESS_KEY)); }

function progressToday() {
    const d = homeDay();
    return { civil: d.civil, israel: d.israel };
}

// Les jours fixes où une étude a été marquée « étudiée » : Téhilim, Daf Yomi, Michna Yomit… (js/studyCore.js) et les parts d'un plan d'étude (js/planCore.js, `log`).
// Ils comptent dans la série comme une partie jouée.
function progressStudyDays() {
    const out = [];
    try {
        if (typeof studyStore === 'function') {
            const done = studyStore().done;
            Object.keys(done).forEach(k => done[k].forEach(f => out.push(f)));
        }
    } catch (e) { /* les jeux comptent seuls */ }
    try {
        if (typeof plansAll === 'function') plansAll().forEach(p => (p.log || []).forEach(e => out.push(e.d)));
    } catch (e) { /* les jeux comptent seuls */ }
    return out;
}

// La série d'aujourd'hui : { current, longest, status, lastActive }.
function progressStreak() {
    const d = progressToday();
    return ProgressCore.streak(progressStore(), d.civil, d.israel, progressStudyDays());
}

// Afficher la série ? (Réglages › Étude.) Masquée : ni sur l'accueil, ni en fin de partie, ni dans « Ma progression » ; elle continue de se compter.
const PROGRESS_STREAK_HIDDEN_KEY = 'torahaxe_streak_hidden_v1';
function progressStreakShown() {
    try { return localStorage.getItem(PROGRESS_STREAK_HIDDEN_KEY) !== 'on'; } catch (e) { return true; }
}
function progressSetStreakShown(shown) {
    try { if (shown) localStorage.removeItem(PROGRESS_STREAK_HIDDEN_KEY); else localStorage.setItem(PROGRESS_STREAK_HIDDEN_KEY, 'on'); } catch (e) { /* valable pour cette séance */ }
    if (typeof apRender === 'function') apRender();
    if (typeof homeRefresh === 'function') homeRefresh();
}

function progressDomainName(id) { return t('progress.domain_' + id); }

function progressStreakText(n) { return t(n === 1 ? 'progress.streak_one' : 'progress.streak_many', { n: n }); }

// Une partie terminée : on l'enregistre et on renvoie le résumé à afficher en fin de partie (« +82 points d'expérience · Série : 4 jours · Nouveau badge : … »). Ne lève jamais :
// un registre qui ne s'écrit pas ne doit jamais gêner la fin d'une partie. `xp` (facultatif) remplace le calcul d'après le score.
function progressRecord(game, score, max, xp) {
    try {
        if (Clock.isOn()) return '';   // simulation de moment : la série et l'expérience ne doivent pas être écrites à une fausse date
        if (!ProgressCore.GAMES[game]) return '';
        const d = progressToday();
        const before = progressStore();
        const play = { date: d.civil, game: game, score: score, max: max };
        if (xp !== undefined) play.xp = xp;
        const after = ProgressCore.record(before, play);
        QuizUI.savePrefs(PROGRESS_KEY, after);
        const change = ProgressCore.changes(before, after, d.civil, d.civil, d.israel, progressStudyDays());
        const gained = xp !== undefined ? xp : ProgressCore.xpOf(score, max);
        const parts = [t('progress.gain_xp', { xp: gained })];
        if (!progressStreakShown()) { /* série masquée : rien à en dire */ }
        else if (change.streak.status === 'frozen') parts.push(t('progress.gain_frozen'));
        else if (change.streak.current > 0) parts.push(t('progress.gain_streak', { n: progressStreakText(change.streak.current) }));
        change.levelUps.forEach(u => parts.push(t('progress.gain_level', { n: u.level, domain: progressDomainName(u.domain) })));
        change.newMedals.forEach(m => parts.push(t('progress.gain_medal', { medal: t('progress.medal_' + m.tier), game: progressGameName(m.game) })));
        change.newBadges.forEach(id => parts.push(t('progress.gain_badge', { name: t('progress.badge_' + id) })));
        return parts.join(' · ');
    } catch (e) { return ''; }
}

function progressGameName(id) { const g = GamesCatalog.byId(id); return g ? g.fr : id; }

// La médaille d'un jeu, pour sa carte dans l'onglet « Jouer » (null s'il n'en a pas encore) : une pastille dessinée, avec son nom pour les lecteurs d'écran.
function progressGameMedal(id) {
    if (ProgressCore.MEDAL_GAMES.indexOf(id) < 0) return null;
    const m = ProgressCore.medalOf(progressStore(), id);
    if (!m.tier) return null;
    const chip = pEl('span', 'home-game-medal');
    chip.setAttribute('role', 'img');
    chip.setAttribute('aria-label', t('progress.medal_' + m.tier));
    chip.appendChild(siyoumMedalSvg(m.tier, 22, false));
    return chip;
}

// La médaille gagnée ou améliorée par une partie du Chemin, sur le monde (ou l'île) du niveau joué : « Médaille d'argent : Le réveil », ou ''.
function progressWorldMedalText(world, before, after) {
    const order = [null].concat(ProgressCore.MEDAL_TIERS);
    const a = PathCore.worldMedal(world, after), b = PathCore.worldMedal(world, before);
    return order.indexOf(a) > order.indexOf(b) ? t('progress.gain_medal', { medal: t('progress.medal_' + a), game: world.title }) : '';
}

// --- L'écran -----------------------------------------------------------------------------------------------------------------------------------
let progressReturn = 'screen-main';
let progressTab = null;   // 'siyoum' ou 'medals' ; au premier passage : les siyoumim (les cycles communs y sont toujours)

function openProgress(fromScreen) {
    progressReturn = fromScreen || 'screen-main';
    showScreen('screen-progress', 'forward');
    progressRender();
}

function progressBack() { gamesBackTo(progressReturn); }

function pEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function progressRender() {
    const body = document.getElementById('progress-body');
    toolClear(body);
    if (!progressTab) progressTab = 'siyoum';   // les cycles communs s'y affichent toujours : c'est l'onglet qui a toujours quelque chose à montrer
    const store = progressStore();
    const d = progressToday();
    const streak = ProgressCore.streak(store, d.civil, d.israel, progressStudyDays());
    const medalCount = ProgressCore.medalCounts(ProgressCore.medals(store)).total + progressWorldMedals().filter(w => w.tier).length;
    body.appendChild(pEl('p', 'tool-small progress-summary', [
        progressStreakShown() ? t('progress.summary_streak', { n: progressStreakText(streak.current) }) : '',
        t(siyoumStore().list.length === 1 ? 'progress.summary_siyoum_one' : 'progress.summary_siyoum_many', { n: siyoumStore().list.length }),
        t(medalCount === 1 ? 'progress.summary_medal_one' : 'progress.summary_medal_many', { n: medalCount })
    ].filter(Boolean).join(' · ')));

    const tabs = pEl('div', 'tool-tabs progress-tabs');
    tabs.dataset.n = '2';
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('progress.tabs_aria'));
    [['siyoum', 'progress.tab_siyoum'], ['medals', 'progress.tab_medals']].forEach(([id, key]) => {
        const b = pEl('button', 'tool-tab', t(key));
        b.type = 'button';
        b.setAttribute('aria-pressed', progressTab === id ? 'true' : 'false');
        b.onclick = () => { progressTab = id; progressRender(); };
        tabs.appendChild(b);
    });
    body.appendChild(tabs);

    if (progressTab === 'siyoum') progressRenderSiyoum(body);
    else progressRenderMedals(body, store, streak);
}

// --- Onglet « Siyoumim » ------------------------------------------------------------------------------------------------------------------------------
function progressRenderSiyoum(body) {
    // Les cycles d'étude communs à tout le monde (js/app/cycles.js) : toujours là, sans plan ni réglage.
    if (typeof cyclesRender === 'function') cyclesRender(body);

    // Les plans en cours, du siyoum le plus proche au plus lointain.
    const current = pEl('div', 'progress-siyoum-current');
    body.appendChild(current);
    if (typeof plansTodayAll === 'function' && plansAll().length) {
        const fixed = plansFixedToday();
        plansTodayAll(fixed).then(rows => {
            const open = rows.filter(r => !r.today.finished)
                .map(r => ({ row: r, day: PlanCore.siyoum(r.plan, plansIsYomTov) }))
                .sort((a, b) => a.day - b.day);
            if (!open.length) return;
            current.appendChild(pEl('h2', 'home-section-title', t(open.length === 1 ? 'progress.next_siyoum' : 'progress.next_siyoumim')));
            open.forEach(({ row, day }, i) => {
                const card = pEl('button', 'progress-card progress-next' + (i === 0 ? ' is-first' : ''));
                card.type = 'button';
                card.onclick = () => openTool('sefarim', 'screen-progress');   // la Bibliothèque montre les plans en tête
                const head = pEl('span', 'progress-next-head');
                head.appendChild(pEl('strong', '', row.plan.title));
                if (row.src.he) {
                    const he = pEl('span', 'he', row.src.he);
                    he.lang = 'he'; he.dir = 'rtl';
                    head.appendChild(he);
                }
                card.appendChild(head);
                const pct = Math.floor(100 * PlanCore.progress(row.plan));
                const bar = pEl('span', 'lexgame-bar');
                bar.setAttribute('role', 'progressbar');
                bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(pct));
                bar.setAttribute('aria-label', row.plan.title);
                const fill = document.createElement('i');
                fill.style.width = pct + '%';
                bar.appendChild(fill);
                card.appendChild(bar);
                card.appendChild(pEl('span', 'tool-small', t('progress.next_line', { pct: pct, date: siyoumHebrewDate(day), civil: plansDate(day) })));
                current.appendChild(card);
            });
        });
    }

    // Mes siyoumim : les diplômes, du plus récent au plus ancien.
    const listBox = pEl('div', 'progress-siyoum-list');
    body.appendChild(listBox);
    const drawList = () => {
        toolClear(listBox);
        const list = SiyoumCore.sorted(siyoumStore());
        listBox.appendChild(pEl('h2', 'home-section-title', t('progress.my_siyoumim') + (list.length ? ' · ' + list.length : '')));
        if (!list.length) {
            const empty = pEl('div', 'progress-card progress-empty');
            empty.appendChild(pEl('p', '', t('progress.siyoum_empty')));
            const go = pEl('button', 'btn', t('progress.siyoum_start'));
            go.type = 'button';
            go.onclick = () => openTool('sefarim', 'screen-progress');
            empty.appendChild(go);
            listBox.appendChild(empty);
            return;
        }
        list.forEach(entry => {
            const row = pEl('button', 'progress-siyoum');
            row.type = 'button';
            row.onclick = () => openSiyoum(entry.id, 'screen-progress', false);
            row.appendChild(progressScrollIcon());
            const text = pEl('span', 'progress-siyoum-text');
            text.appendChild(pEl('strong', '', entry.title));
            text.appendChild(pEl('span', 'tool-small', siyoumListSub(entry)));
            row.appendChild(text);
            row.appendChild(pEl('span', 'progress-siyoum-go', t('progress.diploma')));
            listBox.appendChild(row);
        });
    };
    drawList();
    // Les plans achevés avant l'arrivée des diplômes : inscrits maintenant (l'écran est redessiné, résumé compris).
    siyoumBackfill().then(added => {
        const screen = document.getElementById('screen-progress');
        if (added && progressTab === 'siyoum' && screen && !screen.classList.contains('hidden')) progressRender();
    });
    body.appendChild(pEl('p', 'tool-small progress-rule', t('progress.siyoum_rule')));
}

// Un petit parchemin (SVG), devant chaque siyoum.
function progressScrollIcon() {
    const NS = 'http://www.w3.org/2000/svg';
    const box = pEl('span', 'progress-siyoum-icon');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3');
    svg.appendChild(path);
    box.appendChild(svg);
    return box;
}

// --- Onglet « Médailles et jeux » ---------------------------------------------------------------------------------------------------------------------
// Les médailles des mondes du Chemin (et de leurs îles) : [{ world, tier, stars, max }], seulement les mondes jouables.
function progressWorldMedals() {
    if (typeof pathProgress !== 'function') return [];
    const prog = pathProgress();
    return PathCore.worldsWithIslands().filter(w => PathCore.isPlayable(w)).map(w => ({
        world: w, tier: PathCore.worldMedal(w, prog), stars: PathCore.worldStars(w, prog), max: PathCore.worldMaxStars(w), done: PathCore.worldDone(w, prog)
    }));
}

// « Argent : encore 4 parties et une partie à 80 % » : ce qui manque pour la médaille suivante d'un jeu.
function progressMedalNext(m) {
    if (!m.next) return t('progress.medal_max');
    const need = [];
    if (m.missing.n) need.push(t(m.missing.n === 1 ? 'progress.need_games_one' : 'progress.need_games_many', { n: m.missing.n }));
    if (m.missing.best) need.push(t('progress.need_best', { pct: ProgressCore.MEDAL_RULES[m.next].best }));
    if (m.missing.perfect) need.push(t(m.missing.perfect === 1 ? 'progress.need_perfect_one' : 'progress.need_perfect_many', { n: m.missing.perfect }));
    const line = t('progress.medal_' + m.next) + tx(' : ') + need.join(t('progress.need_and'));
    return m.n ? line : t('progress.not_played') + ' · ' + line;
}

function progressWorldNext(w) {
    if (!w.done) return t('progress.world_need_boss');
    if (w.tier === 'or') return t('progress.world_all_stars', { max: w.max });
    const target = w.tier === 'bronze' ? Math.ceil(0.8 * w.max) : w.max;
    return t('progress.world_stars', { stars: w.stars, max: w.max }) + ' · ' + t('progress.medal_' + (w.tier === 'bronze' ? 'argent' : 'or')) + tx(' : ') + t(target - w.stars === 1 ? 'progress.need_stars_one' : 'progress.need_stars_many', { n: target - w.stars });
}

// Une ligne de médaille : la médaille, le nom, la suite.
function progressMedalRow(tier, name, sub) {
    const row = pEl('div', 'progress-medal-row' + (tier ? '' : ' is-none'));
    const icon = pEl('span', 'progress-medal-icon');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', tier ? t('progress.medal_' + tier) : t('progress.medal_none'));
    icon.appendChild(siyoumMedalSvg(tier, 30, false));
    row.appendChild(icon);
    const text = pEl('span', 'progress-medal-text');
    text.appendChild(pEl('strong', '', name));
    text.appendChild(pEl('span', 'tool-small', sub));
    row.appendChild(text);
    if (tier) row.appendChild(pEl('span', 'progress-medal-tier is-' + tier, t('progress.tier_' + tier)));
    return row;
}

function progressRenderMedals(body, store, streak) {
    const gameMedals = ProgressCore.medals(store);
    const worlds = progressWorldMedals();
    const counts = ProgressCore.medalCounts(gameMedals.concat(worlds.map(w => ({ tier: w.tier }))));

    // Les médailles, par métal.
    const tally = pEl('div', 'progress-tally');
    ['or', 'argent', 'bronze'].forEach(tier => {
        const cell = pEl('div', 'progress-tally-cell is-' + tier);
        cell.appendChild(siyoumMedalSvg(tier, 26, false));
        cell.appendChild(pEl('strong', '', String(counts[tier])));
        cell.appendChild(pEl('span', 'tool-small', t('progress.tier_' + tier)));
        tally.appendChild(cell);
    });
    body.appendChild(tally);

    // La série.
    if (progressStreakShown()) {
        const streakBox = pEl('section', 'progress-card progress-streak is-' + streak.status);
        streakBox.appendChild(pEl('small', '', t('progress.streak_title')));
        streakBox.appendChild(pEl('strong', 'progress-big', progressStreakText(streak.current)));
        const studyOff = typeof studyOn === 'function' && !studyOn();
        // Sans les cases d'étude, rien d'autre qu'un jeu ne peut prolonger la série : on le dit, et on offre le raccourci pour les activer (Réglages › Suivi d'étude).
        streakBox.appendChild(pEl('p', 'tool-small', t(studyOff && streak.status === 'none' ? 'progress.status_none_nostudy' : 'progress.status_' + streak.status)));
        streakBox.appendChild(pEl('p', 'tool-small', t('progress.streak_best', { n: progressStreakText(streak.longest) })));
        streakBox.appendChild(pEl('p', 'tool-small progress-rule', t('progress.rule')));
        if (studyOff) {
            const on = pEl('button', 'settings-link-btn progress-enable', t('progress.study_enable'));
            on.type = 'button';
            on.onclick = () => { studySetOn(true); progressRender(); };
            streakBox.appendChild(on);
        }
        body.appendChild(streakBox);
    }

    // Le Chemin : une médaille par monde. On montre les mondes commencés et le suivant à commencer ; les autres sont comptés.
    if (worlds.length) {
        body.appendChild(pEl('h2', 'home-section-title', t('progress.path_title')));
        const box = pEl('div', 'progress-card progress-medals');
        const started = worlds.filter(w => w.stars > 0);
        const fresh = worlds.find(w => w.stars === 0);
        const shown = started.concat(fresh ? [fresh] : []);
        shown.forEach(w => box.appendChild(progressMedalRow(w.tier, w.world.title, progressWorldNext(w))));
        const rest = worlds.length - shown.length;
        if (rest > 0) box.appendChild(pEl('p', 'tool-small progress-medal-more', t(rest === 1 ? 'progress.path_more_one' : 'progress.path_more_many', { n: rest })));
        body.appendChild(box);
        body.appendChild(pEl('p', 'tool-small progress-rule', t('progress.path_rule')));
    }

    // La maîtrise des jeux : les jeux qui ont une médaille d'abord, puis ceux qu'on a commencés, puis les autres, dans l'ordre du catalogue.
    body.appendChild(pEl('h2', 'home-section-title', t('progress.games_title')));
    const games = pEl('div', 'progress-card progress-medals');
    gameMedals.slice().sort((a, b) => (b.rank - a.rank) || ((b.n > 0) - (a.n > 0))).forEach(m => games.appendChild(progressMedalRow(m.tier, progressGameName(m.id), progressMedalNext(m))));
    body.appendChild(games);
    body.appendChild(pEl('p', 'tool-small progress-rule', t('progress.medal_rule')));

    // Les niveaux par domaine.
    body.appendChild(pEl('h2', 'home-section-title', t('progress.levels_title')));
    const levels = ProgressCore.domainLevels(store);
    ProgressCore.DOMAINS.forEach(dom => {
        const lv = levels[dom.id];
        const row = pEl('div', 'progress-card progress-level');
        const head = pEl('div', 'progress-level-head');
        const name = pEl('strong', '', progressDomainName(dom.id));
        const he = pEl('span', 'he', dom.he);
        he.lang = 'he'; he.dir = 'rtl';
        head.appendChild(name);
        head.appendChild(he);
        head.appendChild(pEl('span', 'progress-level-n', t(lv.to === null ? 'progress.level_max' : 'progress.level', { n: lv.level })));
        row.appendChild(head);
        const bar = pEl('div', 'lexgame-bar');
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(lv.pct));
        bar.setAttribute('aria-label', progressDomainName(dom.id));
        const fill = document.createElement('i');
        fill.style.width = lv.pct + '%';
        bar.appendChild(fill);
        row.appendChild(bar);
        row.appendChild(pEl('p', 'tool-small', t('progress.xp', { xp: lv.xp }) + (lv.to === null ? '' : ' · ' + t('progress.to_next', { n: lv.to - lv.xp, next: lv.level + 1 }))));
        body.appendChild(row);
    });

    // Les badges.
    const badges = ProgressCore.badges(store, streak);
    body.appendChild(pEl('h2', 'home-section-title', t('progress.badges_title') + ' · ' + t('progress.earned_count', { n: badges.filter(b => b.earned).length, total: badges.length })));
    const grid = pEl('div', 'progress-badges');
    badges.forEach(b => {
        const card = pEl('div', 'progress-badge' + (b.earned ? ' is-earned' : ''));
        card.appendChild(pEl('strong', '', t('progress.badge_' + b.id)));
        card.appendChild(pEl('span', 'tool-small', t('progress.badge_' + b.id + '_desc')));
        card.appendChild(pEl('em', '', b.earned ? '✓' : t('progress.badge_progress', { value: b.value, target: b.target })));
        grid.appendChild(card);
    });
    body.appendChild(grid);

    // En chiffres.
    const stats = ProgressCore.statsOf(store, streak);
    body.appendChild(pEl('h2', 'home-section-title', t('progress.stats_title')));
    const list = pEl('div', 'progress-card');
    [t('progress.stat_games', { n: stats.games }), t('progress.stat_perfect', { n: stats.perfect }), t('progress.stat_days', { n: stats.days })].forEach(line => list.appendChild(pEl('p', '', line)));
    body.appendChild(list);
}
