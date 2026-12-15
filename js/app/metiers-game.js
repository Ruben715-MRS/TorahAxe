// =========================================================================
// === « QUIZ DES MÉTIERS » : LE JEU SUR « TORAH ET MÉTIER » (onglet « Jouer ») ===
// =========================================================================
// Les règles et le choix des questions sont dans js/metiersGameCore.js (pur, testé) ; les fiches viennent de « Torah et métier » (js/metiersData.js, js/metiersCore.js). L'écran et son
// déroulé viennent de js/app/quiz-ui.js (préfixe `metgame`) et de son plan dans js/gamesCatalog.js : ici, la série jouée, la question selon son type (métier, qui, source, lieu et époque,
// type de source) et la fiche qui suit chaque réponse, avec un bouton pour ouvrir la fiche complète. Le jeu se lance depuis l'onglet « Jouer » ou depuis l'écran « Torah et métier »
// et rend la main à l'écran d'où il vient. Pas de chrono. Tout ce qui vient des données passe par textContent.

let metgame = null;
let metgameReturn = 'screen-main';
let metgameSection = 'all';

const METGAME_PREFS_KEY = 'torahaxe_metgame_prefs_v1';

function openMetiersGame(fromScreen) {
    metgameReturn = fromScreen || 'screen-main';
    showScreen('screen-metgame', 'forward');
    const raw = QuizUI.loadPrefs(METGAME_PREFS_KEY);
    metgameSection = raw && MetiersGameCore.SECTIONS.indexOf(raw.section) >= 0 ? raw.section : 'all';
    metgameSetup();
}

function metgameBack() {
    // Venu de « Torah et métier », qui a pu être rouvert depuis la partie (« Voir la fiche ») : son « Retour » ramène alors à l'accueil, pas à la partie.
    if (metgameReturn === 'screen-tool-metiers' && toolReturns.metiers === 'screen-metgame') toolReturns.metiers = 'screen-main';
    gamesBackTo(metgameReturn);
}

function metgameSetSection(section) {
    if (MetiersGameCore.SECTIONS.indexOf(section) < 0) return;
    metgameSection = section;
    QuizUI.savePrefs(METGAME_PREFS_KEY, { section: metgameSection });
    metgameSetup();
}

function metgameSetup() {
    metgame = null;
    QuizUI.phase('metgame', 'setup');
    // Le choix de la série, avec le nombre de personnages sur lesquels elle interroge.
    QuizUI.chips('metgame', MetiersGameCore.SECTIONS.map(section => ({
        id: section, label: t('metgame.section_' + section), sub: String(MetiersGameCore.subjectsOf(section).length)
    })), metgameSection, metgameSetSection);
}

function metgameStart() {
    metgame = MetiersGameCore.createGame({ section: metgameSection });
    if (metgame.empty) {
        document.getElementById('metgame-status').textContent = t('metgame.empty');
        metgame = null;
        return;
    }
    QuizUI.phase('metgame', 'play');
    metgameRender();
}

// --- Le déroulé -------------------------------------------------------------------------------------------------------------------------------
function metgameRender() {
    const g = metgame;
    const q = MetiersGameCore.question(g);
    const f = q.subject;
    QuizUI.status('metgame', g);
    document.getElementById('metgame-question').textContent = t('metgame.ask_' + q.type);
    // « Qui était… ? » : le métier en grand ; les autres questions : le nom du personnage, avec son nom hébreu dessous.
    QuizUI.word('metgame', q.type === 'who' ? f.job : f.fr, true);
    document.getElementById('metgame-he').textContent = q.type === 'who' ? '' : f.he;
    QuizUI.options('metgame', q, option => q.type === 'kind' ? { label: t('metgame.kind_' + option.id) }
        : q.type === 'who' ? { label: option.label, he: option.he } : { label: option.label }, metgameAnswer);
}

function metgameTypeName(f) { return t('metgame.kind_' + f.type); }

// La fiche : la bonne réponse, puis la source (avec son type) ; en dessous, l'histoire du personnage.
function metgameInfo(q) {
    const f = q.subject;
    const source = t('metgame.extra', { type: MetiersCore.type(f.type).fr, src: f.src });
    let line;
    if (q.type === 'job') line = t('metgame.line_job', { name: f.fr, job: f.job });
    else if (q.type === 'who') line = t('metgame.line_who', { job: f.job, name: f.fr });
    else if (q.type === 'source') line = t('metgame.line_source', { name: f.fr, src: f.src });
    else if (q.type === 'when') line = t('metgame.line_when', { name: f.fr, when: f.when });
    else line = t('metgame.line_kind', { name: f.fr, job: f.job, kind: metgameTypeName(f) });
    return { line: line, extra: q.type === 'source' ? f.job : source, note: f.story };
}

function metgameAnswer(choice) {
    const g = metgame;
    if (!MetiersGameCore.answer(g, choice).length) return;
    const q = MetiersGameCore.question(g);
    QuizUI.resolve('metgame', g, q, choice, metgameInfo(q));
}

// Le bouton « Voir la fiche » ouvre « Torah et métier » sur le personnage de la question ; « Retour » ramène à la partie en cours.
function metgameOpenFiche() {
    const g = metgame;
    const q = g && MetiersGameCore.question(g);
    if (!q) return;
    toolMetiersOpenFiche(q.subject.id, 'screen-metgame');
}

function metgameContinue() {
    const g = metgame;
    if (!g || !g.resolved) return;
    if (MetiersGameCore.next(g).includes('done')) { QuizUI.finish('metgame', g, 'metgame'); return; }
    metgameRender();
}
