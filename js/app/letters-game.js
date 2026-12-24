// =========================================================================
// === « LETTRES ET LECTURE » : LE JEU DE RECONNAISSANCE DES LETTRES (onglet « Jouer », rayon « Hébreu et araméen ») ===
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
    // Les anciens modes « Écriture Rachi » et « Écriture manuscrite » sont devenus « Les écritures ».
    const mode = raw && (raw.mode === 'rachi' || raw.mode === 'manuscrit') ? 'ecritures' : raw && raw.mode;
    letgameMode = LettersCore.MODES.indexOf(mode) >= 0 ? mode : 'all';
    letgameLevel = raw && LettersCore.LEVELS.indexOf(raw.level) >= 0 ? raw.level : 'debut';
    letgameSetup();
}

function letgameBack() { gamesBackTo(letgameReturn); }

function letgameSavePrefs() { QuizUI.savePrefs(LETGAME_PREFS_KEY, { mode: letgameMode, level: letgameLevel }); }

function letgameSetup() {
    letgame = null;
    QuizUI.phase('letgame', 'setup');
    const pickMode = m => { letgameMode = m; letgameSavePrefs(); letgameSetup(); };
    // La bande : les six modes (3 + 3). « Tout » (les manches mêlées) n'y figure pas : c'est le choix par défaut, sous la bande ; aucun mode n'est allumé quand il est choisi.
    QuizUI.chips('letgame', LettersCore.MODES.filter(m => m !== 'all').map(m => ({ id: m, label: t('letgame.section_' + m) })), letgameMode, pickMode);
    const all = document.getElementById('letgame-all');
    all.setAttribute('aria-pressed', letgameMode === 'all' ? 'true' : 'false');
    all.onclick = () => { if (letgameMode !== 'all') pickMode('all'); };
    QuizUI.chips('letgame', LettersCore.LEVELS.map(l => ({ id: l, label: t('letgame.level_' + l) })), letgameLevel, l => { letgameLevel = l; letgameSavePrefs(); letgameSetup(); }, 'modes');
    // Les deux rangées de boutons ont des identifiants à part : « mode » et « niveau ».
    document.querySelectorAll('#letgame-modes button').forEach(b => { b.id = b.id.replace('-section-', '-level-'); });
    // Les syllabes, les écritures et les mots ont leur propre matière : pas de niveau de lettres à choisir.
    document.getElementById('letgame-modes').classList.toggle('hidden', ['syllabes', 'ecritures', 'mots'].indexOf(letgameMode) >= 0);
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
    const rite = riteGet();
    document.getElementById('letgame-question').textContent = q.type === 'hunt' ? t('letgame.ask_hunt', { name: q.name, n: q.targets.length }) : t('letgame.ask_' + q.type + (q.syl ? '_syl' : '') + (q.cursive ? '_cursive' : (q.rashi ? '_rashi' : '')));
    const board = document.getElementById('letgame-board');
    board.className = 'let-board';
    document.getElementById('letgame-feedback').classList.add('hidden');
    if (q.type === 'type') {
        // Un mot à écrire : sa lecture et sa traduction (ou le mot en Rachi ou en manuscrit) au-dessus du clavier.
        const prompt = q.rashi ? LettersUI.he('p', 'let-word ' + (q.cursive ? 'is-cursive' : 'is-rashi'), q.he) : LettersUI.el('p', 'let-prompt', t('letgame.type_prompt', { tr: q.tr, fr: q.fr, n: q.he.length }));
        LettersUI.typeBoard(board, { prompt: prompt, length: q.he.length, keys: q.keys, onDone: (typed, slots) => {
            const right = LettersCore.checkTyped(q, typed);
            slots.classList.add(right ? 'is-right' : 'is-wrong');
            letgameAnswer(right ? 0 : 1, { typed: typed });
        } });
    } else if (q.type === 'build') {
        const prompt = LettersUI.el('p', 'let-prompt', t('letgame.build_prompt', { tr: q.tr, fr: q.fr }));
        LettersUI.buildBoard(board, { prompt: prompt, parts: q.parts, onDone: (placed, line) => {
            const right = LettersCore.checkBuilt(q, placed);
            line.classList.add(right ? 'is-right' : 'is-wrong');
            letgameAnswer(right ? 0 : 1);
        } });
    } else if (q.type === 'flash') {
        LettersUI.flashBoard(board, { he: q.he, tr: q.tr, fr: q.fr, how: q.how, onDone: known => letgameAnswer(known ? 0 : 1) });
    } else if (q.type === 'hunt') {
        LettersUI.huntBoard(board, { cells: q.cells, targets: q.targets, onDone: errors => letgameAnswer(errors) });
    } else if (q.type === 'odd') {
        LettersUI.oddBoard(board, { cells: q.cells, index: q.answer, script: q.cursive ? 'cursive' : (q.rashi ? 'rashi' : ''), onPick: i => letgameAnswer(i), quiet: true });
    } else {
        LettersUI.pairsBoard(board, { items: q.items, onDone: errors => letgameAnswer(errors) });
    }
}

// La fiche après la manche : l'intrus et ce qui le distingue ; ou les paires et le nombre d'erreurs.
// Les mots hébreux sont isolés du texte français (FSI/PDI) : la ponctuation autour ne s'inverse pas.
const letgameHe = text => '\u2068' + text + '\u2069';

function letgameInfo(q, errors, extra) {
    const rite = riteGet();
    if (q.type === 'type') {
        const right = errors === 0;
        return { line: t(right ? 'letgame.line_type_right' : 'letgame.line_type_wrong', { he: letgameHe(q.he), tr: q.tr, typed: extra && extra.typed ? letgameHe(extra.typed) : '' }), note: q.fr };
    }
    if (q.type === 'build') return { line: t('letgame.line_build', { he: letgameHe(q.he), tr: q.tr }), note: q.fr };
    if (q.type === 'flash') return { line: t('letgame.line_flash', { he: letgameHe(q.he), tr: q.tr, fr: q.fr }), note: q.how || '' };
    if (q.type === 'hunt') return { line: t(errors === 0 ? 'letgame.line_hunt_clean' : 'letgame.line_hunt_errors', { n: q.targets.length, e: errors }), note: '' };
    if (q.type === 'odd' && q.rashi) {
        const group = (q.cursive ? LettersCore.CURSIVE_GROUPS : LettersCore.RASHI_GROUPS).filter(x => x.id === q.group)[0];
        const base = LettersCore.nameOf(LettersCore.squareOf(q.base), rite);
        const odd = LettersCore.nameOf(LettersCore.squareOf(q.intruder), rite);
        return { line: t('letgame.line_odd', { base: base, odd: odd }), note: base + tx(' : ') + group.tips[q.base] + '. ' + odd + tx(' : ') + group.tips[q.intruder] + '.' };
    }
    if (q.type === 'odd' && q.syl) {
        return {
            line: t('letgame.line_odd_syl', { odd: q.intruder, oddTr: q.intruderTr, base: q.base, baseTr: q.baseTr }),
            note: q.baseName + tx(' : ') + q.tips.base + '. ' + q.intruderName + tx(' : ') + q.tips.intruder + '.'
        };
    }
    if (q.type === 'odd') {
        const base = LettersCore.byChar(q.base);
        const odd = LettersCore.byChar(q.intruder);
        const group = LettersCore.GROUPS.filter(x => x.id === q.group)[0];
        return {
            line: t('letgame.line_odd', { base: LettersCore.nameOf(base, rite), odd: LettersCore.nameOf(odd, rite) }),
            note: group ? LettersCore.nameOf(base, rite) + tx(' : ') + group.tips[q.base] + '. ' + LettersCore.nameOf(odd, rite) + tx(' : ') + group.tips[q.intruder] + '.' : ''
        };
    }
    const names = q.rashi ? q.items.map(i => i.he + ' = ' + LettersCore.nameOf(LettersCore.squareOf(i.he), rite)).join(' · ') : q.items.map(i => i.he + ' ' + i.label).join(' · ');
    return { line: t(errors === 0 ? 'letgame.line_pairs_clean' : 'letgame.line_pairs_errors', { n: errors }), note: names };
}

function letgameAnswer(choice, extra) {
    const g = letgame;
    const q = LettersCore.question(g);
    if (!LettersCore.answer(g, choice).length) return;
    QuizUI.resolve('letgame', g, q, choice, letgameInfo(q, choice, extra));
}

function letgameContinue() {
    const g = letgame;
    if (!g || !g.resolved) return;
    if (LettersCore.next(g).includes('done')) { QuizUI.finish('letgame', g, 'letgame'); return; }
    letgameRender();
}
