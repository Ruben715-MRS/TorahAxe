// =========================================================================
// === « LETTRES ET LECTURE » : LE JEU DE RECONNAISSANCE DES LETTRES (onglet « Jouer », rayon « Hébreu et araméen ») ===
// =========================================================================
// Les règles et les manches sont dans js/lettersCore.js (pur, testé) ; l'écran et son déroulé viennent de js/app/quiz-ui.js (préfixe `letgame`) ; les deux plateaux (l'intrus dans une
// grille, les paires à associer) sont ceux de js/app/letters.js. Ce ne sont pas des questions à choix multiples : on touche la lettre qui diffère parmi douze, ou l'on associe quatre
// lettres à leur nom. Une manche d'intrus : un essai. Une manche de paires : réussie jusqu'à deux erreurs. 100 points par manche réussie. Le nom des lettres suit le rite des réglages.

let letgame = null;
let letgameReturn = 'screen-main';
let letgameMode = 'all';
let letgameLevel = 'debut';

const LETGAME_PREFS_KEY = 'torahaxe_letgame_prefs_v1';

function openLetGame(fromScreen) {
    letgameReturn = fromScreen || 'screen-main';
    showScreen('screen-letgame', 'forward');
    const raw = QuizUI.loadPrefs(LETGAME_PREFS_KEY);
    letgameMode = raw && LettersCore.MODES.indexOf(raw.mode) >= 0 ? raw.mode : 'all';
    letgameLevel = raw && LettersCore.LEVELS.indexOf(raw.level) >= 0 ? raw.level : 'debut';
    letgameSetup();
}

function letgameBack() { gamesBackTo(letgameReturn); }

function letgameSavePrefs() { QuizUI.savePrefs(LETGAME_PREFS_KEY, { mode: letgameMode, level: letgameLevel }); }

function letgameSetup() {
    letgame = null;
    QuizUI.phase('letgame', 'setup');
    QuizUI.chips('letgame', LettersCore.MODES.map(m => ({ id: m, label: t('letgame.section_' + m) })), letgameMode, m => { letgameMode = m; letgameSavePrefs(); letgameSetup(); });
    QuizUI.chips('letgame', LettersCore.LEVELS.map(l => ({ id: l, label: t('letgame.level_' + l) })), letgameLevel, l => { letgameLevel = l; letgameSavePrefs(); letgameSetup(); }, 'modes');
    // Les deux rangées de boutons ont des identifiants à part : « mode » et « niveau ».
    document.querySelectorAll('#letgame-modes .tool-history-chip').forEach(b => { b.id = b.id.replace('-section-', '-level-'); });
    // Les syllabes et l'écriture Rachi ont leur propre matière : pas de niveau de lettres à choisir.
    document.getElementById('letgame-modes').classList.toggle('hidden', letgameMode === 'syllabes' || letgameMode === 'rachi');
}

function letgameStart() {
    letgame = LettersCore.createGame({ mode: letgameMode, level: letgameLevel, rite: riteGet() });
    QuizUI.phase('letgame', 'play');
    letgameRender();
}

// --- Le déroulé -------------------------------------------------------------------------------------------------------------------------------
function letgameRender() {
    const g = letgame;
    const q = LettersCore.question(g);
    QuizUI.status('letgame', g);
    document.getElementById('letgame-question').textContent = t('letgame.ask_' + q.type + (q.syl ? '_syl' : '') + (q.rashi ? '_rashi' : ''));
    const board = document.getElementById('letgame-board');
    board.className = 'let-board';
    document.getElementById('letgame-feedback').classList.add('hidden');
    if (q.type === 'odd') {
        LettersUI.oddBoard(board, { cells: q.cells, index: q.answer, rashi: !!q.rashi, onPick: i => letgameAnswer(i), quiet: true });
    } else {
        LettersUI.pairsBoard(board, { items: q.items, onDone: errors => letgameAnswer(errors) });
    }
}

// La fiche après la manche : l'intrus et ce qui le distingue ; ou les paires et le nombre d'erreurs.
function letgameInfo(q, errors) {
    const rite = riteGet();
    if (q.type === 'odd' && q.rashi) {
        const group = LettersCore.RASHI_GROUPS.filter(x => x.id === q.group)[0];
        const base = LettersCore.nameOf(LettersCore.squareOf(q.base), rite);
        const odd = LettersCore.nameOf(LettersCore.squareOf(q.intruder), rite);
        return { line: t('letgame.line_odd', { base: base, odd: odd }), note: base + ' : ' + group.tips[q.base] + '. ' + odd + ' : ' + group.tips[q.intruder] + '.' };
    }
    if (q.type === 'odd' && q.syl) {
        return {
            line: t('letgame.line_odd_syl', { odd: q.intruder, oddTr: q.intruderTr, base: q.base, baseTr: q.baseTr }),
            note: q.baseName + ' : ' + q.tips.base + '. ' + q.intruderName + ' : ' + q.tips.intruder + '.'
        };
    }
    if (q.type === 'odd') {
        const base = LettersCore.byChar(q.base);
        const odd = LettersCore.byChar(q.intruder);
        const group = LettersCore.GROUPS.filter(x => x.id === q.group)[0];
        return {
            line: t('letgame.line_odd', { base: LettersCore.nameOf(base, rite), odd: LettersCore.nameOf(odd, rite) }),
            note: group ? LettersCore.nameOf(base, rite) + ' : ' + group.tips[q.base] + '. ' + LettersCore.nameOf(odd, rite) + ' : ' + group.tips[q.intruder] + '.' : ''
        };
    }
    const names = q.rashi ? q.items.map(i => i.he + ' = ' + LettersCore.nameOf(LettersCore.squareOf(i.he), rite)).join(' · ') : q.items.map(i => i.he + ' ' + i.label).join(' · ');
    return { line: t(errors === 0 ? 'letgame.line_pairs_clean' : 'letgame.line_pairs_errors', { n: errors }), note: names };
}

function letgameAnswer(choice) {
    const g = letgame;
    const q = LettersCore.question(g);
    if (!LettersCore.answer(g, choice).length) return;
    QuizUI.resolve('letgame', g, q, choice, letgameInfo(q, choice));
}

function letgameContinue() {
    const g = letgame;
    if (!g || !g.resolved) return;
    if (LettersCore.next(g).includes('done')) { QuizUI.finish('letgame', g, 'letgame'); return; }
    letgameRender();
}
