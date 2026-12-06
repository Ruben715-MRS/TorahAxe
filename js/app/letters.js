// =========================================================================
// === « LIRE L'HÉBREU » : L'APPRENTISSAGE DES LETTRES (Étude, « Autour des textes ») ===
// =========================================================================
// Les leçons, les lettres et les mots sont dans js/lettersCore.js (pur, testé). Ici : l'écran. Un menu de cinq leçons ; une leçon est une suite de cartes variées (fiche de lettre,
// lettres qui se ressemblent, trouver une lettre, associer un son, trouver l'intrus, associer des paires, lire un mot). Les cartes à réponse se refont jusqu'à la bonne réponse :
// on compte les erreurs, on ne bloque jamais. La prononciation suit le rite des réglages (riteGet). Ce fichier fournit aussi les deux plateaux de jeu (`LettersUI.oddBoard`,
// `LettersUI.pairsBoard`), repris par le jeu « Lettres et lecture » (js/app/letters-game.js). Tout ce qui vient des données passe par textContent.

const LETTERS_KEY = 'torahaxe_letters_v1';
// La police de l'écriture Rachi (imprimée par défaut, ou Noto) est un réglage partagé avec les commentaires du Tanakh, de la Michna et du Talmud : js/app/rashi-script.js.
function lettersRashiFont() { return RashiScript.getFont(); }
function lettersRashiFontSet(font) {
    RashiScript.setFont(font);
    lettersRiteDraw();
    lettersMenuDraw();
}

// La police de l'écriture manuscrite (Gveret Levin par défaut, ou Playpen Sans Hebrew) : un réglage de cet écran, gardé sur l'appareil et posé sur le document (<html data-cursive-font>)
// que lit le CSS. Les deux polices sont proposées dans « Lire l'hébreu », comme celles de l'écriture Rachi.
const CURSIVE_FONT_KEY = 'torahaxe_cursive_font_v1';
let lettersCursiveFontId = (() => {
    try { const raw = JSON.parse(localStorage.getItem(CURSIVE_FONT_KEY)); return LettersCore.normalizeCursiveFont(raw && raw.font); } catch (e) { return 'gveret'; }
})();
function lettersCursiveFontApply() {
    if (lettersCursiveFontId === 'playpen') document.documentElement.setAttribute('data-cursive-font', 'playpen');
    else document.documentElement.removeAttribute('data-cursive-font');
}
lettersCursiveFontApply();
function lettersCursiveFont() { return lettersCursiveFontId; }
function lettersCursiveFontSet(font) {
    lettersCursiveFontId = LettersCore.normalizeCursiveFont(font);
    try { localStorage.setItem(CURSIVE_FONT_KEY, JSON.stringify({ font: lettersCursiveFontId })); } catch (e) { /* valable pour cette séance */ }
    lettersCursiveFontApply();
    if (lettersLessonState) lettersRender();
    else { lettersRiteDraw(); lettersMenuDraw(); }
}

// L'écriture d'une carte : 'cursive' (manuscrite), 'rashi', ou '' (lettres carrées). Sert à choisir la police (classe `is-…`) et la consigne (clé `…_cursive`, `…_rashi`).
function lettersScript(card) { return card.cursive ? 'cursive' : (card.rashi ? 'rashi' : ''); }
function lettersScriptCls(card) { const k = lettersScript(card); return k ? ' is-' + k : ''; }
function lettersScriptKey(base, card) { const k = lettersScript(card); return k ? base + '_' + k : base; }

const LettersUI = (function () {
    'use strict';

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Une lettre ou un mot en hébreu : de droite à gauche, dans sa propre langue.
    function he(tag, cls, text) {
        const node = el(tag, cls, text);
        node.lang = 'he';
        node.dir = 'rtl';
        return node;
    }

    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

    // Une rangée de cases où il faut toucher celle qui est différente. `opts` : { cells, index, onPick(i, right), retry (refaire jusqu'à la bonne case), quiet (pas de son), script ('rashi' ou 'cursive' : formes dans cette écriture), cls }.
    // Renvoie { reveal() } : montre la bonne case (fin de manche).
    function oddBoard(host, opts) {
        clear(host);
        host.classList.add('let-grid');
        host.classList.toggle('is-six', opts.cells.length <= 6);
        const buttons = [];
        let over = false;
        opts.cells.forEach((ch, i) => {
            const b = he('button', 'let-cell ' + (opts.cls || '') + (opts.script ? ' is-' + opts.script : ''), ch);
            b.type = 'button';
            b.setAttribute('aria-label', t('letters.cell_aria', { n: i + 1 }));
            b.onclick = () => {
                if (over) return;
                const right = i === opts.index;
                if (right) {
                    over = true;
                    b.classList.add('correct');
                    buttons.forEach(x => { x.disabled = true; });
                } else if (opts.retry) {
                    b.classList.add('wrong');
                    b.disabled = true;
                } else {
                    over = true;
                    b.classList.add('wrong');
                    buttons[opts.index].classList.add('correct');
                    buttons.forEach(x => { x.disabled = true; });
                }
                if (!opts.quiet && typeof arcadeSound === 'function') arcadeSound(right ? 'good' : 'bad');
                opts.onPick(i, right);
            };
            buttons.push(b);
            host.appendChild(b);
        });
        return { reveal: () => { over = true; buttons[opts.index].classList.add('correct'); buttons.forEach(x => { x.disabled = true; }); } };
    }

    // Les paires à associer : des textes hébreux (lettres, syllabes) et leurs noms ou lectures, mélangés ; on touche une tuile, puis celle qui lui correspond. `opts` : { items: [{ id, he, label }], onProgress(errors, left), onDone(errors) }.
    function pairsBoard(host, opts) {
        clear(host);
        host.classList.add('let-pairs');
        const tiles = LettersCore.pairTiles(opts.items);
        let selected = null;
        let errors = 0;
        let left = opts.items.length;
        tiles.forEach(tile => {
            const b = tile.side === 'letter' ? he('button', 'let-tile is-letter' + (/[\u05B0-\u05C7]/.test(tile.text) ? ' is-syl' : '') + (tile.cursive ? ' is-cursive' : (tile.rashi ? ' is-rashi' : '')), tile.text) : (tile.hebrew ? he('button', 'let-tile is-letter', tile.text) : el('button', 'let-tile is-name', tile.text));
            b.type = 'button';
            b.dataset.id = tile.id;
            b.dataset.side = tile.side;
            b.onclick = () => {
                if (b.classList.contains('matched')) return;
                if (!selected) { selected = b; b.classList.add('selected'); return; }
                if (selected === b) { b.classList.remove('selected'); selected = null; return; }
                // Deux tuiles du même côté : la nouvelle remplace la première.
                if (selected.dataset.side === tile.side) { selected.classList.remove('selected'); selected = b; b.classList.add('selected'); return; }
                const first = selected;
                selected = null;
                first.classList.remove('selected');
                if (first.dataset.id === tile.id) {
                    first.classList.add('matched'); b.classList.add('matched');
                    first.disabled = true; b.disabled = true;
                    left -= 1;
                    if (typeof arcadeSound === 'function') arcadeSound('good');
                    if (opts.onProgress) opts.onProgress(errors, left);
                    if (!left) opts.onDone(errors);
                } else {
                    errors += 1;
                    [first, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 450); });
                    if (typeof arcadeSound === 'function') arcadeSound('bad');
                    if (opts.onProgress) opts.onProgress(errors, left);
                }
            };
            host.appendChild(b);
        });
    }


    // Écrire un mot : un clavier hébreu à l'écran (chaque lettre et chaque finale), les lettres posées de droite à gauche, « Effacer » et « Valider ».
    // `opts` : { prompt (un nœud, au-dessus), length (le nombre de lettres du mot : des cases vides), keys, onDone(typed) }.
    function typeBoard(host, opts) {
        clear(host);
        host.classList.remove('let-grid', 'let-pairs');
        if (opts.prompt) host.appendChild(opts.prompt);
        const slots = he('div', 'let-slots');
        host.appendChild(slots);
        const keysBox = he('div', 'let-keys');
        host.appendChild(keysBox);
        const actions = el('div', 'let-type-actions');
        host.appendChild(actions);
        let typed = '';
        let over = false;
        const draw = () => {
            clear(slots);
            const n = Math.max(opts.length, typed.length);
            for (let i = 0; i < n; i++) slots.appendChild(he('span', 'let-slot-cell' + (i < typed.length ? ' is-filled' : ''), i < typed.length ? typed.charAt(i) : ''));
            ok.disabled = over || !typed.length;
            back.disabled = over || !typed.length;
        };
        const back = el('button', 'btn lexgame-dict-btn', t('letgame.key_back'));
        back.type = 'button';
        back.onclick = () => { if (over) return; typed = typed.slice(0, -1); draw(); };
        const ok = el('button', 'btn', t('letgame.key_ok'));
        ok.type = 'button';
        ok.onclick = () => {
            if (over || !typed.length) return;
            over = true;
            keysBox.querySelectorAll('button').forEach(b => { b.disabled = true; });
            draw();
            opts.onDone(typed, slots);
        };
        actions.append(back, ok);
        opts.keys.forEach(ch => {
            const b = he('button', 'let-key', ch);
            b.type = 'button';
            b.onclick = () => { if (over || typed.length >= opts.length + 2) return; typed += ch; draw(); };
            keysBox.appendChild(b);
        });
        draw();
    }

    // Assembler un mot : les syllabes mélangées dans la réserve ; on les touche dans l'ordre pour les poser, on touche une syllabe posée pour la remettre dans la réserve.
    // `opts` : { prompt, parts: [{ he, at }], onDone(placed (les `at` dans l'ordre posé), line) }.
    function buildBoard(host, opts) {
        clear(host);
        host.classList.remove('let-grid', 'let-pairs');
        if (opts.prompt) host.appendChild(opts.prompt);
        const built = he('div', 'let-built');
        const bank = he('div', 'let-bank');
        host.append(built, bank);
        const actions = el('div', 'let-type-actions');
        host.appendChild(actions);
        let placed = [];   // indices dans opts.parts
        let over = false;
        const draw = () => {
            clear(built);
            clear(bank);
            placed.forEach(i => {
                const b = he('button', 'let-chip is-placed', opts.parts[i].he);
                b.type = 'button';
                b.onclick = () => { if (over) return; placed = placed.filter(x => x !== i); draw(); };
                built.appendChild(b);
            });
            opts.parts.forEach((part, i) => {
                if (placed.indexOf(i) >= 0) return;
                const b = he('button', 'let-chip', part.he);
                b.type = 'button';
                b.onclick = () => { if (over) return; placed.push(i); draw(); };
                bank.appendChild(b);
            });
            if (!placed.length) built.appendChild(el('span', 'let-built-hint', t('letgame.build_hint')));
            ok.disabled = over || placed.length !== opts.parts.length;
        };
        const ok = el('button', 'btn', t('letgame.key_ok'));
        ok.type = 'button';
        ok.onclick = () => {
            if (over || placed.length !== opts.parts.length) return;
            over = true;
            draw();
            built.querySelectorAll('.let-chip').forEach(b => { b.disabled = true; });
            opts.onDone(placed.map(i => opts.parts[i].at), built);
        };
        actions.appendChild(ok);
        draw();
    }

    // Lecture éclair : le mot à lire ; « Voir la lecture » ; puis on dit soi-même si on l'avait bien lu. `opts` : { he, tr, fr, how, onDone(known) }.
    function flashBoard(host, opts) {
        clear(host);
        host.classList.remove('let-grid', 'let-pairs');
        host.appendChild(he('p', 'let-flash-word', opts.he));
        const reveal = el('div', 'let-reveal hidden');
        reveal.appendChild(el('p', 'let-tr', opts.tr));
        reveal.appendChild(el('p', 'let-fr', opts.fr));
        if (opts.how) reveal.appendChild(el('p', 'tool-small', opts.how));
        const show = el('button', 'btn', t('letgame.flash_show'));
        show.type = 'button';
        const verdict = el('div', 'lexgame-actions hidden');
        [['flash_known', true], ['flash_unknown', false]].forEach(x => {
            const b = el('button', x[1] ? 'btn' : 'btn lexgame-dict-btn', t('letgame.' + x[0]));
            b.type = 'button';
            b.onclick = () => { verdict.querySelectorAll('button').forEach(y => { y.disabled = true; }); opts.onDone(x[1]); };
            verdict.appendChild(b);
        });
        show.onclick = () => { reveal.classList.remove('hidden'); show.classList.add('hidden'); verdict.classList.remove('hidden'); };
        host.append(show, reveal, verdict);
    }

    // Chasse à la lettre : toucher toutes les cases d'une lettre parmi des lettres voisines. `opts` : { cells, targets: [indices], onProgress(errors, left), onDone(errors) }.
    function huntBoard(host, opts) {
        clear(host);
        host.classList.remove('let-pairs');
        host.classList.add('let-grid');
        host.classList.toggle('is-six', false);
        let errors = 0;
        let left = opts.targets.length;
        opts.cells.forEach((ch, i) => {
            const b = he('button', 'let-cell', ch);
            b.type = 'button';
            b.setAttribute('aria-label', t('letters.cell_aria', { n: i + 1 }));
            b.onclick = () => {
                if (b.classList.contains('correct')) return;
                if (opts.targets.indexOf(i) >= 0) {
                    b.classList.add('correct');
                    b.disabled = true;
                    left -= 1;
                    if (typeof arcadeSound === 'function') arcadeSound('good');
                    if (opts.onProgress) opts.onProgress(errors, left);
                    if (!left) { host.querySelectorAll('button').forEach(x => { x.disabled = true; }); opts.onDone(errors); }
                } else {
                    errors += 1;
                    b.classList.add('wrong');
                    setTimeout(() => b.classList.remove('wrong'), 450);
                    if (typeof arcadeSound === 'function') arcadeSound('bad');
                    if (opts.onProgress) opts.onProgress(errors, left);
                }
            };
            host.appendChild(b);
        });
    }

    return { el: el, he: he, clear: clear, oddBoard: oddBoard, pairsBoard: pairsBoard, typeBoard: typeBoard, buildBoard: buildBoard, flashBoard: flashBoard, huntBoard: huntBoard };
})();

// --- La mémoire des leçons ----------------------------------------------------------------------------------------------------------------------
// { done: { '1': { mistakes: 2 }, … } } : la meilleure fois (le moins d'erreurs) de chaque leçon terminée.
function lettersStore() {
    const raw = QuizUI.loadPrefs(LETTERS_KEY);
    const done = {};
    if (raw && raw.done && typeof raw.done === 'object') {
        LettersCore.LESSONS.forEach(l => {
            const d = raw.done[l.n];
            if (d && typeof d.mistakes === 'number' && d.mistakes >= 0) done[l.n] = { mistakes: Math.floor(d.mistakes) };
        });
    }
    return { done: done };
}

function lettersMarkDone(n, mistakes) {
    const store = lettersStore();
    const before = store.done[n];
    if (!before || mistakes < before.mistakes) store.done[n] = { mistakes: mistakes };
    QuizUI.savePrefs(LETTERS_KEY, store);
}

let lettersLessonState = null;   // { n, cards, i, mistakes, solved }

function toolLettersInit() {
    lettersLessonState = null;
    lettersMenuShow();
}

// --- Le menu ----------------------------------------------------------------------------------------------------------------------------------
function lettersMenuShow() {
    toolEl('letters-lesson').classList.add('hidden');
    toolEl('letters-menu').classList.remove('hidden');
    toolEl('letters-train').classList.remove('hidden');
    lettersRiteDraw();
    lettersMenuDraw();
}

// Le rite des réglages : la prononciation de quelques lettres et le nom de deux autres en dépendent. Les mêmes boutons que dans les Réglages.
function lettersRiteDraw() {
    const host = toolEl('letters-rite');
    LettersUI.clear(host);
    host.classList.remove('hidden');
    host.appendChild(LettersUI.el('p', 'tool-small', t('letters.rite_label')));
    const seg = LettersUI.el('div', 'ben-rites seg-2');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('letters.rite_label'));
    ['sefarade', 'ashkenaze'].forEach(id => {
        const b = LettersUI.el('button', 'ben-rite', t(RITE_NAMES[id]));
        b.type = 'button';
        b.setAttribute('aria-pressed', riteGet() === id ? 'true' : 'false');
        b.onclick = () => { riteSet(id); lettersRiteDraw(); };
        seg.appendChild(b);
    });
    host.appendChild(seg);
    // La police de l'écriture Rachi : imprimée (par défaut) ou Noto, avec un échantillon.
    host.appendChild(LettersUI.el('p', 'tool-small let-font-label', t('letters.rashi_font_label')));
    const fonts = LettersUI.el('div', 'ben-rites seg-2');
    fonts.setAttribute('role', 'group');
    fonts.setAttribute('aria-label', t('letters.rashi_font_label'));
    ['imprime', 'noto'].forEach(id => {
        const b = LettersUI.el('button', 'ben-rite', t('letters.rashi_font_' + id));
        b.type = 'button';
        b.setAttribute('aria-pressed', lettersRashiFont() === id ? 'true' : 'false');
        b.onclick = () => lettersRashiFontSet(id);
        fonts.appendChild(b);
    });
    host.appendChild(fonts);
    host.appendChild(LettersUI.he('p', 'let-rashi-sample is-rashi', 'בראשית ברא'));
    // La police de l'écriture manuscrite : Gveret Levin (par défaut) ou Playpen Sans Hebrew, avec un échantillon.
    host.appendChild(LettersUI.el('p', 'tool-small let-font-label', t('letters.cursive_font_label')));
    const cursiveFonts = LettersUI.el('div', 'ben-rites seg-2');
    cursiveFonts.setAttribute('role', 'group');
    cursiveFonts.setAttribute('aria-label', t('letters.cursive_font_label'));
    ['gveret', 'playpen'].forEach(id => {
        const b = LettersUI.el('button', 'ben-rite', t('letters.cursive_font_' + id));
        b.type = 'button';
        b.setAttribute('aria-pressed', lettersCursiveFont() === id ? 'true' : 'false');
        b.onclick = () => lettersCursiveFontSet(id);
        cursiveFonts.appendChild(b);
    });
    host.appendChild(cursiveFonts);
    host.appendChild(LettersUI.he('p', 'let-rashi-sample is-cursive', 'שלום שבת'));
}

// Ce que montre la ligne d'une leçon : ses lettres, ou ses voyelles posées sur un Mem (les premiers mots pour la dernière).
function lettersPreview(n) {
    if (n < 6) return LettersCore.lettersOf(n).map(x => x.ch).join(' ');
    if (n === 18) return LettersCore.cursiveWordsOf(18).filter(w => w.he.indexOf(' ') < 0).slice(0, 1).map(w => w.he).join('');
    if (n >= 15) return LettersCore.cursiveOf(n).slice(0, 4).map(r => r.ch).join(' ');
    if (n === 14) return LettersCore.rashiWordsOf(14).filter(w => w.he.indexOf(' ') < 0).slice(0, 1).map(w => w.he).join('');
    if (n >= 10) return LettersCore.rashiOf(n).slice(0, 4).map(r => r.ch).join(' ');
    if (n === 9) return LettersCore.wordsOf(9).slice(0, 2).map(w => w.he).join(' ');
    return LettersCore.vowelsOf(n).slice(0, 4).map(v => LettersCore.syllable('מ', v.id, 'sefarade').he).join(' ');
}

function lettersMenuDraw() {
    const host = toolEl('letters-menu');
    LettersUI.clear(host);
    const store = lettersStore();
    let chapter = 0;
    let firstUndone = null;
    LettersCore.LESSONS.forEach(l => { if (!store.done[l.n] && firstUndone === null) firstUndone = l.n; });
    LettersCore.LESSONS.forEach(l => {
        if (l.chapter !== chapter) {
            chapter = l.chapter;
            host.appendChild(LettersUI.el('h3', 'let-chapter', t('letters.chapter_' + chapter)));
        }
        const done = store.done[l.n];
        const row = LettersUI.el('button', 'let-lesson' + (done ? (done.mistakes === 0 ? ' is-done' : ' is-done is-done-errors') : '') + (l.n === firstUndone ? ' is-next' : ''));
        row.type = 'button';
        row.onclick = () => lettersOpen(l.n);
        const head = LettersUI.el('span', 'let-lesson-head');
        head.appendChild(LettersUI.el('strong', '', t('letters.lesson_n', { n: l.n }) + ' · ' + l.title));
        const status = LettersUI.el('small', 'let-lesson-status' + (done ? (done.mistakes === 0 ? ' is-clean' : ' is-errors') : ''), '');
        if (done) status.appendChild(checkBadge());
        status.appendChild(document.createTextNode(done ? t(done.mistakes === 0 ? 'letters.done_clean' : 'letters.done_errors', { n: done.mistakes }) : (l.n === firstUndone ? t('letters.next_up') : t('letters.todo'))));
        head.appendChild(status);
        row.appendChild(head);
        row.appendChild(LettersUI.he('span', 'let-lesson-letters' + (l.n >= 15 ? ' is-cursive' : (l.n >= 10 ? ' is-rashi' : '')), lettersPreview(l.n)));
        host.appendChild(row);
    });
}

// --- Une leçon ---------------------------------------------------------------------------------------------------------------------------------
function lettersOpen(n) {
    const cards = LettersCore.lessonCards(n, riteGet());
    if (!cards.length) return;
    lettersLessonState = { n: n, cards: cards, i: 0, mistakes: 0, solved: false };
    toolEl('letters-menu').classList.add('hidden');
    toolEl('letters-rite').classList.add('hidden');
    toolEl('letters-train').classList.add('hidden');
    toolEl('letters-lesson').classList.remove('hidden');
    toolEl('letters-next').classList.remove('hidden');
    lettersRender();
    const screen = toolEl('screen-tool-letters');
    if (screen) screen.scrollTop = 0;
}

function lettersLessonExit() {
    lettersLessonState = null;
    lettersMenuShow();
}

// Le retour de l'écran : de la leçon au menu, du menu à l'accueil.
function lettersBack() {
    if (lettersLessonState) { lettersLessonExit(); return; }
    toolBack('letters');
}

function lettersCard() { return lettersLessonState.cards[lettersLessonState.i]; }

// Une carte à réponse n'est résolue qu'à la bonne réponse ; les autres sont lues, puis on passe.
const LETTERS_ANSWER_KINDS = ['find', 'sound', 'odd', 'pairs', 'compose', 'rpick'];

function lettersSolved() {
    lettersLessonState.solved = true;
    lettersNextDraw();
}

function lettersMistake() { lettersLessonState.mistakes += 1; }

function lettersNextDraw() {
    const s = lettersLessonState;
    const btn = toolEl('letters-next');
    const last = s.i >= s.cards.length - 1;
    btn.textContent = t(last ? 'letters.finish' : 'letters.next');
    btn.disabled = LETTERS_ANSWER_KINDS.indexOf(lettersCard().kind) >= 0 && !s.solved;
}

function lettersNext() {
    const s = lettersLessonState;
    if (!s) return;
    if (s.i >= s.cards.length - 1) { lettersEnd(); return; }
    s.i += 1;
    s.solved = false;
    lettersRender();
}

function lettersRender() {
    const s = lettersLessonState;
    const card = lettersCard();
    const host = toolEl('letters-card');
    LettersUI.clear(host);
    const l = LettersCore.lesson(s.n);
    toolEl('letters-lesson-title').textContent = t('letters.lesson_n', { n: s.n }) + ' · ' + l.title;
    toolEl('letters-progress').textContent = t('letters.progress', { i: s.i + 1, total: s.cards.length });
    const bar = toolEl('letters-bar-fill');
    bar.style.width = Math.round(100 * (s.i + 1) / s.cards.length) + '%';
    const draw = {
        intro: lettersDrawIntro, letter: lettersDrawLetter, vowel: lettersDrawVowel, rletter: lettersDrawRashiLetter, styles: lettersDrawStyles, rpick: lettersDrawRashiPick, compare: lettersDrawCompare, find: lettersDrawFind,
        sound: lettersDrawSound, odd: lettersDrawOdd, pairs: lettersDrawPairs, compose: lettersDrawCompose, read: lettersDrawRead
    }[card.kind];
    if (draw) draw(host, card);
    lettersNextDraw();
}

const lettersRite = () => riteGet();

function lettersDrawIntro(host, card) {
    host.appendChild(LettersUI.el('p', 'let-text', card.text));
}

// Une phrase de consigne, en haut de la carte.
function lettersAsk(host, key, params) {
    host.appendChild(LettersUI.el('p', 'let-ask', t(key, params)));
}

// La fiche d'une lettre : en grand, son nom, comment elle se lit, ce qu'il faut savoir.
function lettersDrawLetter(host, card) {
    const letter = LettersCore.byChar(card.ch);
    const rite = lettersRite();
    host.appendChild(LettersUI.he('p', 'let-big', letter.ch));
    host.appendChild(LettersUI.el('h3', 'let-name', LettersCore.nameOf(letter, rite)));
    if (letter.dagesh) {
        const row = LettersUI.el('div', 'let-two');
        [[letter.ch + 'ּ', letter.dagesh.tr, 'letters.with_dot'], [letter.ch, LettersCore.soundOf(letter, rite), 'letters.without_dot']].forEach(x => {
            const cell = LettersUI.el('div', 'let-two-cell');
            cell.appendChild(LettersUI.he('span', 'let-two-letter', x[0]));
            cell.appendChild(LettersUI.el('strong', '', '« ' + x[1] + ' »'));
            cell.appendChild(LettersUI.el('small', '', t(x[2])));
            row.appendChild(cell);
        });
        host.appendChild(row);
    } else {
        const sound = LettersCore.soundOf(letter, rite);
        host.appendChild(LettersUI.el('p', 'let-sound', sound ? t('letters.reads', { tr: sound }) : t('letters.no_sound')));
    }
    host.appendChild(LettersUI.el('p', 'let-note', letter.note));
}

// La fiche d'une voyelle, posée sur un Mem : la syllabe en grand, son nom, sa lecture, ce qu'il faut savoir.
function lettersDrawVowel(host, card) {
    host.appendChild(LettersUI.he('p', 'let-big', card.shown));
    host.appendChild(LettersUI.el('h3', 'let-name', card.name));
    host.appendChild(LettersUI.el('p', 'let-sound', card.silent ? t('letters.vowel_silent') : t('letters.vowel_reads', { tr: card.tr })));
    host.appendChild(LettersUI.el('p', 'let-note', card.note));
}

// Les lettres (ou les voyelles) d'un groupe côte à côte, avec ce qui les distingue.
function lettersDrawCompare(host, card) {
    lettersAsk(host, card.syl ? 'letters.compare_ask_vowel' : 'letters.' + lettersScriptKey('compare_ask', card));
    const row = LettersUI.el('div', 'let-compare');
    card.items.forEach(item => {
        const cell = LettersUI.el('div', 'let-compare-cell');
        cell.appendChild(LettersUI.he('span', 'let-big' + lettersScriptCls(card), item.he));
        cell.appendChild(LettersUI.el('strong', '', item.name));
        cell.appendChild(LettersUI.el('small', '', item.tip));
        row.appendChild(cell);
    });
    host.appendChild(row);
}

// « Touche le Lamed » ou « Touche la lettre (la syllabe) qui se lit « m » » : quatre lettres ou syllabes.
function lettersDrawFind(host, card) {
    if (card.by === 'sound') lettersAsk(host, card.syl ? 'letters.find_sound_syl' : 'letters.find_sound', { tr: card.tr });
    else lettersAsk(host, 'letters.find_name', { name: card.name });
    const grid = LettersUI.el('div', 'let-choices');
    card.options.forEach(ch => {
        const b = LettersUI.he('button', 'let-choice' + (card.syl ? ' is-syl' : ''), ch);
        b.type = 'button';
        b.onclick = () => {
            const right = ch === card.target;
            if (typeof arcadeSound === 'function') arcadeSound(right ? 'good' : 'bad');
            if (right) {
                grid.querySelectorAll('button').forEach(x => { x.disabled = true; });
                b.classList.add('correct');
                lettersSolved();
            } else { b.classList.add('wrong'); b.disabled = true; lettersMistake(); }
        };
        grid.appendChild(b);
    });
    host.appendChild(grid);
}

// « Comment se lit cette lettre ? » : quatre transcriptions.
function lettersDrawSound(host, card) {
    lettersAsk(host, card.syl ? 'letters.sound_ask_syl' : 'letters.sound_ask');
    host.appendChild(LettersUI.he('p', 'let-big', card.shown));
    const grid = LettersUI.el('div', 'let-choices let-choices-text');
    card.options.forEach(tr => {
        const b = LettersUI.el('button', 'let-choice', tr);
        b.type = 'button';
        b.onclick = () => {
            const right = tr === card.answer;
            if (typeof arcadeSound === 'function') arcadeSound(right ? 'good' : 'bad');
            if (right) {
                grid.querySelectorAll('button').forEach(x => { x.disabled = true; });
                b.classList.add('correct');
                lettersSolved();
            } else { b.classList.add('wrong'); b.disabled = true; lettersMistake(); }
        };
        grid.appendChild(b);
    });
    host.appendChild(grid);
}

function lettersDrawOdd(host, card) {
    lettersAsk(host, card.syl ? 'letters.odd_ask_syl' : 'letters.' + lettersScriptKey('odd_ask', card));
    const grid = LettersUI.el('div');
    host.appendChild(grid);
    LettersUI.oddBoard(grid, {
        cells: card.cells, index: card.index, retry: true, script: lettersScript(card), cls: card.syl ? '' : 'is-small',
        onPick: (i, right) => { if (right) lettersSolved(); else lettersMistake(); }
    });
}

function lettersDrawPairs(host, card) {
    lettersAsk(host, card.syl ? 'letters.pairs_ask_syl' : 'letters.' + lettersScriptKey('pairs_ask', card));
    const grid = LettersUI.el('div');
    host.appendChild(grid);
    LettersUI.pairsBoard(grid, {
        items: card.items,
        onDone: errors => { lettersLessonState.mistakes += Math.min(errors, 2); lettersSolved(); }
    });
}

// Écrire une syllabe : une consonne, puis une voyelle. La syllabe composée apparaît au centre ; si elle se lit comme demandé, la carte est résolue.
function lettersDrawCompose(host, card) {
    lettersAsk(host, 'letters.compose_ask', { tr: card.tr });
    let ch = null;
    let vowel = null;
    let busy = false;   // pendant que l'erreur est montrée
    const slot = LettersUI.he('p', 'let-big let-slot', '◌');
    host.appendChild(slot);
    const rowC = LettersUI.el('div', 'let-choices');
    const rowV = LettersUI.el('div', 'let-choices let-vowels');
    host.appendChild(LettersUI.el('p', 'tool-small', t('letters.compose_consonants')));
    host.appendChild(rowC);
    host.appendChild(LettersUI.el('p', 'tool-small', t('letters.compose_vowels')));
    host.appendChild(rowV);
    const tiles = [];
    const draw = () => {
        const v = vowel ? LettersCore.vowel(vowel.id) : null;
        slot.textContent = ch ? (v ? v.fmt.replace('{c}', ch) : ch) : (v ? v.fmt.replace('{c}', '◌') : '◌');
        slot.classList.remove('correct', 'wrong');
    };
    const check = () => {
        if (!ch || !vowel) return;
        const right = ch === card.ch && vowel.tr === card.vtr;
        if (typeof arcadeSound === 'function') arcadeSound(right ? 'good' : 'bad');
        slot.classList.add(right ? 'correct' : 'wrong');
        if (right) { tiles.forEach(x => { x.disabled = true; }); lettersSolved(); return; }
        lettersMistake();
        busy = true;
        setTimeout(() => { busy = false; tiles.forEach(x => x.classList.remove('selected')); ch = null; vowel = null; draw(); }, 700);
    };
    const pick = (row, tile, set) => b => { if (busy) return; row.querySelectorAll('.let-choice').forEach(x => x.classList.remove('selected')); b.classList.add('selected'); set(tile); draw(); check(); };
    card.consonants.forEach(c => {
        const b = LettersUI.he('button', 'let-choice', c);
        b.type = 'button';
        b.onclick = () => pick(rowC, c, x => { ch = x; })(b);
        tiles.push(b);
        rowC.appendChild(b);
    });
    card.vowels.forEach(tile => {
        const b = LettersUI.he('button', 'let-choice', tile.label);
        b.type = 'button';
        b.onclick = () => pick(rowV, tile, x => { vowel = x; })(b);
        tiles.push(b);
        rowV.appendChild(b);
    });
}

// Un mot : on le lit (ou on essaie), puis on voit sa lecture. Rien n'est noté : c'est l'occasion de s'exercer. En écriture Rachi, la lecture montre aussi le mot en lettres carrées.
function lettersDrawRead(host, card) {
    lettersAsk(host, 'letters.' + lettersScriptKey('read_ask', card));
    host.appendChild(LettersUI.he('p', 'let-word' + lettersScriptCls(card), card.word.he));
    const reveal = LettersUI.el('div', 'let-reveal hidden');
    if (card.rashi) reveal.appendChild(LettersUI.he('p', 'let-word let-word-square', card.word.he));
    reveal.appendChild(LettersUI.el('p', 'let-tr', LettersCore.wordTr(card.word, lettersRite())));
    reveal.appendChild(LettersUI.el('p', 'let-fr', card.word.fr));
    if (card.word.how) reveal.appendChild(LettersUI.el('p', 'tool-small', card.word.how));
    const btn = LettersUI.el('button', 'btn', t('letters.read_show'));
    btn.type = 'button';
    btn.onclick = () => { reveal.classList.remove('hidden'); btn.classList.add('hidden'); };
    host.appendChild(btn);
    host.appendChild(reveal);
}

// La fiche d'une lettre en écriture Rachi : la forme Rachi en grand, la lettre carrée à côté, son nom et sa lecture. Les deux lettres sont sur la MÊME LIGNE DE BASE (grille alignée sur la base) :
// les deux polices n'ont pas les mêmes proportions, deux colonnes indépendantes les feraient flotter à des hauteurs différentes. Les légendes sont dessous, sur leur propre rangée.
function lettersDrawRashiLetter(host, card) {
    const script = card.cursive ? 'cursive' : 'rashi';
    const row = LettersUI.el('div', 'let-rashi-pair');
    row.appendChild(LettersUI.he('span', 'let-big is-' + script, card.ch));
    row.appendChild(LettersUI.he('span', 'let-big', card.ch));
    row.appendChild(LettersUI.el('small', 'let-rashi-caption', t(card.cursive ? 'letters.cursive_form' : 'letters.rashi_form')));
    row.appendChild(LettersUI.el('small', 'let-rashi-caption', t('letters.square_form')));
    host.appendChild(row);
    host.appendChild(LettersUI.el('h3', 'let-name', card.name));
    host.appendChild(LettersUI.el('p', 'let-sound', card.tr ? t('letters.reads', { tr: card.tr }) : t('letters.no_sound')));
    host.appendChild(LettersUI.el('p', 'let-note', card.note || t(card.cursive ? 'letters.cursive_generic' : 'letters.rashi_generic')));
}

// « Chaque main écrit à sa façon » : le même mot dans les deux polices manuscrites proposées, côte à côte, et en lettres carrées pour comparer.
function lettersDrawStyles(host, card) {
    host.appendChild(LettersUI.el('p', 'let-text', t('letters.styles_text')));
    const list = LettersUI.el('div', 'let-styles');
    [['gveret', 'letters.cursive_font_gveret'], ['playpen', 'letters.cursive_font_playpen'], ['square', 'letters.square_form']].forEach(x => {
        const row = LettersUI.el('div', 'let-styles-row');
        row.appendChild(LettersUI.he('span', 'let-styles-word is-style-' + x[0], card.word));
        row.appendChild(LettersUI.el('small', 'let-rashi-caption', t(x[1])));
        list.appendChild(row);
    });
    host.appendChild(list);
    host.appendChild(LettersUI.el('p', 'let-note', t('letters.styles_note')));
}

// D'une forme Rachi à la lettre carrée, ou l'inverse : quatre propositions.
function lettersDrawRashiPick(host, card) {
    const toSquare = card.dir === 'toSquare';
    const script = card.cursive ? 'cursive' : 'rashi';
    lettersAsk(host, toSquare ? 'letters.rpick_square' : 'letters.rpick_' + script);
    host.appendChild(LettersUI.he('p', 'let-big' + (toSquare ? ' is-' + script : ''), card.shown));
    const grid = LettersUI.el('div', 'let-choices');
    card.options.forEach(ch => {
        const b = LettersUI.he('button', 'let-choice' + (toSquare ? '' : ' is-' + script), ch);
        b.type = 'button';
        b.onclick = () => {
            const right = ch === card.answer;
            if (typeof arcadeSound === 'function') arcadeSound(right ? 'good' : 'bad');
            if (right) {
                grid.querySelectorAll('button').forEach(x => { x.disabled = true; });
                b.classList.add('correct');
                lettersSolved();
            } else { b.classList.add('wrong'); b.disabled = true; lettersMistake(); }
        };
        grid.appendChild(b);
    });
    host.appendChild(grid);
}

// --- La fin ------------------------------------------------------------------------------------------------------------------------------------
function lettersEnd() {
    const s = lettersLessonState;
    lettersMarkDone(s.n, s.mistakes);
    const host = toolEl('letters-card');
    LettersUI.clear(host);
    toolEl('letters-next').classList.add('hidden');
    toolEl('letters-bar-fill').style.width = '100%';
    toolEl('letters-progress').textContent = '';
    host.appendChild(LettersUI.el('h3', 'let-name', t('letters.end_title')));
    host.appendChild(LettersUI.el('p', 'let-text', t(s.mistakes === 0 ? 'letters.end_clean' : 'letters.end_errors', { n: s.mistakes })));
    const actions = LettersUI.el('div', 'lexgame-actions');
    const nextLesson = LettersCore.lesson(s.n + 1);
    if (nextLesson) {
        const b = LettersUI.el('button', 'btn', t('letters.end_next', { n: nextLesson.n }));
        b.type = 'button';
        b.onclick = () => lettersOpen(nextLesson.n);
        actions.appendChild(b);
    }
    const game = LettersUI.el('button', 'btn lexgame-dict-btn', t('letters.end_train'));
    game.type = 'button';
    game.onclick = () => { lettersLessonExit(); openLetGame('screen-tool-letters'); };
    actions.appendChild(game);
    const menu = LettersUI.el('button', 'btn lexgame-dict-btn', t('letters.end_menu'));
    menu.type = 'button';
    menu.onclick = () => lettersLessonExit();
    actions.appendChild(menu);
    host.appendChild(actions);
}
