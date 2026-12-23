// =========================================================================
// === TEXTES SAUVEGARDÉS ET MARQUE-PAGES (Tanakh, Michna, Talmud) ===
// =========================================================================
// Un appui long sur un verset (Tanakh), une michna ou un passage du Talmud ouvre un petit menu :
//  - « Marquer ici » : le marque-page doré, un seul par livre (par traité) ; en rouvrant le livre depuis la liste, la lecture reprend à cet endroit ;
//  - « Sauvegarder » : le passage rejoint l'écran « Textes sauvegardés » (onglet Étude), où l'on peut y ajouter une note, le copier, le rouvrir ou le retirer ;
//  - « Copier le texte ».
// Sur ordinateur, le clic droit ouvre le même menu. Le toucher simple garde son rôle (la fiche du dictionnaire, js/app/reader-lookup.js) : après un appui long, le « clic » qui suit est avalé.
// La logique pure (références, registre, export) est dans js/savedTextsCore.js ; on ne garde que la RÉFÉRENCE d'un passage, le texte est relu à l'affichage.
// Tout ce qui s'affiche passe par textContent.

const SAVED_KEY = 'torahaxe_saved_texts';
const SAVED_MARKS_KEY = 'torahaxe_bookmarks';
const SAVED_HINT_KEY = 'torahaxe_saved_hint';
const SAVED_PRESS_MS = 480;       // la durée de l'appui long
const SAVED_PRESS_SLOP = 10;      // de combien de pixels le doigt peut bouger sans annuler l'appui long
const SAVED_PAGE_SIZE = 30;

// Les trois lecteurs : la boîte du texte, et où chercher le livre et les index de chacun.
const SAVED_READERS = {
    tanakh: { box: 'tool-tanakh-text', index: 'data/tanakh/index.json' },
    michna: { box: 'tool-michna-text', index: 'data/michna/index.json' },
    talmud: { box: 'tool-talmud-text', index: 'data/talmud/index.json' }
};
const SAVED_SOURCE_NAMES = { tanakh: tx('Tanakh'), michna: tx('Michna'), talmud: tx('Talmud') };

let savedStore = null;
let savedMarks = null;

function savedGetStore() {
    if (!savedStore) {
        try { savedStore = SavedTextsCore.normalize(JSON.parse(localStorage.getItem(SAVED_KEY) || 'null')); } catch (e) { savedStore = SavedTextsCore.emptyStore(); }
    }
    return savedStore;
}
function savedGetMarks() {
    if (!savedMarks) {
        try { savedMarks = SavedTextsCore.normalizeMarks(JSON.parse(localStorage.getItem(SAVED_MARKS_KEY) || 'null')); } catch (e) { savedMarks = SavedTextsCore.emptyMarks(); }
    }
    return savedMarks;
}
function savedSetStore(next) {
    savedStore = next;
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch (e) { if (typeof showToast === 'function') showToast(t('saved.err_storage')); }
}
function savedSetMarks(next) {
    savedMarks = next;
    try { localStorage.setItem(SAVED_MARKS_KEY, JSON.stringify(next)); } catch (e) { if (typeof showToast === 'function') showToast(t('saved.err_storage')); }
}
function savedToast(message, duration) { if (typeof showToast === 'function') showToast(message, duration); }

// Un point du texte : { source, book, a, b } (a et b à partir de 1, voir js/savedTextsCore.js).
function savedRefOf(p) { return SavedTextsCore.makeRef(p.book, p.a, p.b); }
function savedIsSaved(p) { return SavedTextsCore.has(savedGetStore(), p.source, savedRefOf(p)); }
function savedIsMarked(p) {
    const m = SavedTextsCore.getMark(savedGetMarks(), p.source, p.book);
    return !!m && m.a === p.a && m.b === p.b;
}

// --- Les noms : « Genèse 41:54 », « Berakhot 2:3 », « Berakhot 12a · passage 4 » ---------------------------------------------------------------
// `refs` : { entry (la ligne du livre dans l'index du Tanakh), data (le livre chargé), tr (le traité de l'index de la Michna ou du Talmud) } : ce qu'on en sait.
function savedLabel(source, book, a, b, refs) {
    refs = refs || {};
    if (source === 'tanakh') {
        const part = refs.data && refs.data.parts && typeof tanakhPartOf === 'function' ? tanakhPartOf(refs.data, a - 1) : null;
        return part ? part.fr + ' ' + (a - part.first) + ':' + b : (refs.entry ? refs.entry.fr : book) + ' ' + a + ':' + b;
    }
    if (source === 'michna') return (refs.tr ? refs.tr.fr : book) + ' ' + a + ':' + b;
    const amoud = refs.tr ? TalmudCore.amoudLabel(refs.tr.start, a - 1) : String(a);
    return (refs.tr ? refs.tr.fr : book) + ' ' + amoud + ' · ' + t('saved.passage_n', { n: b });
}

// Ce que l'écran de lecture a déjà chargé sur ce livre.
function savedLiveRefs(source, book) {
    if (source === 'tanakh') return { entry: tanakhIndex ? tanakhIndex.books.find(x => x.id === book) : null, data: tanakhLoaded[book] || null };
    if (source === 'michna') return { tr: michnaIndex ? MichnaCore.find(michnaIndex, book) : null };
    return { tr: talmudIndex ? TalmudCore.find(talmudIndex, book) : null };
}

// --- Le point sous le doigt ------------------------------------------------------------------------------------------------------------------------
// Tanakh : un verset (un bloc par verset ; en texte continu, le petit numéro qui précède le mot touché). Michna : une michna. Talmud : un passage (un segment de l'amoud).
function savedFlowVerseAt(target, x, y) {
    const own = target.closest('.tanakh-num[data-verse]');
    if (own) return own.dataset.verse;
    const para = target.closest('p.tanakh-flow');
    if (!para || typeof readerLookupCaretAt !== 'function') return null;
    const caret = readerLookupCaretAt(x, y);
    let node = caret ? caret.node : null;
    while (node && node.parentNode !== para) node = node.parentNode;
    for (; node; node = node.previousSibling) if (node.nodeType === 1 && node.dataset && node.dataset.verse) return node.dataset.verse;
    return null;
}

function savedPair(key) {
    const m = /^(\d+):(\d+)$/.exec(key || '');
    return m ? [parseInt(m[1], 10), parseInt(m[2], 10)] : null;
}

function savedPointAt(reader, target, x, y) {
    if (!target || !target.closest) return null;
    if (reader === 'tanakh') {
        if (!tanakhState.book) return null;
        const block = target.closest('.tanakh-block[data-verse]');
        const pair = savedPair(block ? block.dataset.verse : savedFlowVerseAt(target, x, y));
        return pair ? { source: 'tanakh', book: tanakhState.book, a: pair[0] + 1, b: pair[1] + 1 } : null;
    }
    if (reader === 'michna') {
        const block = target.closest('[data-mishna]');
        const pair = savedPair(block ? block.dataset.mishna : null);
        return pair ? { source: 'michna', book: michnaState.id, a: pair[0] + 1, b: pair[1] + 1 } : null;
    }
    const block = target.closest('[data-seg]');
    const pair = savedPair(block ? block.dataset.seg : null);
    return pair ? { source: 'talmud', book: talmudState.id, a: pair[0] + 1, b: pair[1] + 1 } : null;
}

// Les éléments d'un lecteur qui portent un passage : [{ el, a, b }] (el : le bloc, ou le petit numéro d'un verset en texte continu).
function savedUnits(reader, box) {
    const out = [];
    const sel = reader === 'tanakh' ? '.tanakh-block[data-verse], .tanakh-num[data-verse]' : reader === 'michna' ? '[data-mishna]' : '[data-seg]';
    box.querySelectorAll(sel).forEach(el => {
        const pair = savedPair(el.dataset.verse || el.dataset.mishna || el.dataset.seg);
        if (pair) out.push({ el, a: pair[0] + 1, b: pair[1] + 1 });
    });
    return out;
}

function savedCurrentBook(reader) {
    return reader === 'tanakh' ? tanakhState.book : reader === 'michna' ? michnaState.id : talmudState.id;
}

// --- Les marques sur l'écran, et l'arrivée à un passage ---------------------------------------------------------------------------------
let savedScrollPending = null;   // { source, book, a, b, at } : le passage à montrer dès que son livre est affiché

// À appeler à la fin du dessin du texte d'un lecteur : pose le marque-page doré et l'étoile des passages sauvegardés, et défile jusqu'au passage demandé.
function savedTextsDecorate(reader) {
    const spec = SAVED_READERS[reader];
    const box = spec && document.getElementById(spec.box);
    if (!box) return;
    const book = savedCurrentBook(reader);
    box.querySelectorAll('.is-saved, .is-bookmarked').forEach(el => el.classList.remove('is-saved', 'is-bookmarked'));
    if (!book) return;
    const units = savedUnits(reader, box);
    const store = savedGetStore();
    const mark = SavedTextsCore.getMark(savedGetMarks(), reader, book);
    units.forEach(u => {
        if (SavedTextsCore.has(store, reader, SavedTextsCore.makeRef(book, u.a, u.b))) u.el.classList.add('is-saved');
        if (mark && mark.a === u.a && mark.b === u.b) u.el.classList.add('is-bookmarked');
    });
    const want = savedScrollPending;
    if (want && Date.now() - want.at > 10000) savedScrollPending = null;
    else if (want && want.source === reader && want.book === book) {
        const hit = units.find(u => u.a === want.a && u.b === want.b);
        if (hit) {
            savedScrollPending = null;
            const flash = hit.el.closest('p') || hit.el;
            flash.classList.add('saved-flash');
            setTimeout(() => flash.classList.remove('saved-flash'), 1800);
            const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches;
            if (hit.el.scrollIntoView) hit.el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
        }
    } else if (!want) savedHintOnce();
}

// Le premier appui sur un texte : une seule fois, une petite explication du geste.
function savedHintOnce() {
    try {
        if (localStorage.getItem(SAVED_HINT_KEY)) return;
        localStorage.setItem(SAVED_HINT_KEY, '1');
    } catch (e) { return; }
    savedToast(t('saved.hint'), 7000);
}

// --- Le marque-page de reprise -----------------------------------------------------------------------------------------------------------------
// { a, b } du marque-page d'un livre, ou null.
function savedMarkOf(source, book) {
    const m = SavedTextsCore.getMark(savedGetMarks(), source, book);
    return m ? { a: m.a, b: m.b } : null;
}

// Un livre rouvert depuis la liste : si on y a posé un marque-page, on le rejoint (et on le dit). Rend { a, b } ou null.
function savedResume(source, book) {
    const m = savedMarkOf(source, book);
    if (!m) return null;
    if (source !== 'michna') savedScrollPending = { source, book, a: m.a, b: m.b, at: Date.now() };   // la Michna défile par son propre mécanisme (michnaScrollTarget)
    savedToast(t('saved.resumed', { label: savedLabel(source, book, m.a, m.b, savedLiveRefs(source, book)) }));
    return m;
}

// --- Le menu de l'appui long ---------------------------------------------------------------------------------------------------------------------
let savedMenuEl = null;
let savedMenuCleanup = null;
let savedLongAt = 0;

function savedMenuClose() {
    if (savedMenuCleanup) { savedMenuCleanup(); savedMenuCleanup = null; }
    if (savedMenuEl) { savedMenuEl.remove(); savedMenuEl = null; }
}

function savedMenuButton(text, onClick, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'saved-menu-btn' + (extraClass ? ' ' + extraClass : '');
    b.setAttribute('role', 'menuitem');
    b.textContent = text;
    b.onclick = () => { savedMenuClose(); onClick(); };
    return b;
}

function savedMenuOpen(reader, point, x, y) {
    savedMenuClose();
    const marked = savedIsMarked(point);
    const saved = savedIsSaved(point);
    const menu = document.createElement('div');
    menu.className = 'saved-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', savedLabel(point.source, point.book, point.a, point.b, savedLiveRefs(point.source, point.book)));
    const head = document.createElement('div');
    head.className = 'saved-menu-head';
    head.textContent = menu.getAttribute('aria-label');
    menu.appendChild(head);
    menu.appendChild(savedMenuButton(t(marked ? 'saved.menu_unmark' : 'saved.menu_mark'), () => savedToggleMark(reader, point), 'is-mark'));
    menu.appendChild(savedMenuButton(t(saved ? 'saved.menu_unsave' : 'saved.menu_save_' + point.source), () => savedToggleSave(reader, point), 'is-save'));
    menu.appendChild(savedMenuButton(t('saved.menu_copy'), () => savedCopyPoint(point)));
    document.body.appendChild(menu);
    // Au-dessus du doigt s'il y a la place, dessous sinon ; toujours entièrement dans l'écran.
    const w = menu.offsetWidth, h = menu.offsetHeight;
    const left = Math.max(8, Math.min(x - w / 2, window.innerWidth - w - 8));
    const top = y - h - 22 >= 8 ? y - h - 22 : Math.min(y + 26, window.innerHeight - h - 8);
    menu.style.left = left + 'px';
    menu.style.top = Math.max(8, top) + 'px';
    savedMenuEl = menu;
    const away = ev => { if (savedMenuEl && !savedMenuEl.contains(ev.target)) { savedMenuClose(); } };
    const key = ev => { if (ev.key === 'Escape') savedMenuClose(); };
    const stop = () => savedMenuClose();
    const timer = setTimeout(() => {
        document.addEventListener('pointerdown', away, true);
        document.addEventListener('keydown', key, true);
        document.addEventListener('scroll', stop, true);
        window.addEventListener('resize', stop);
    }, 0);
    savedMenuCleanup = () => {
        clearTimeout(timer);
        document.removeEventListener('pointerdown', away, true);
        document.removeEventListener('keydown', key, true);
        document.removeEventListener('scroll', stop, true);
        window.removeEventListener('resize', stop);
    };
    const first = menu.querySelector('button');
    if (first) first.focus({ preventScroll: true });
}

function savedToggleMark(reader, point) {
    const label = savedLabel(point.source, point.book, point.a, point.b, savedLiveRefs(point.source, point.book));
    const now = new Date().toISOString();
    if (savedIsMarked(point)) {
        savedSetMarks(SavedTextsCore.clearMark(savedGetMarks(), point.source, point.book));
        savedToast(t('saved.unmarked'));
    } else {
        savedSetMarks(SavedTextsCore.setMark(savedGetMarks(), point.source, point.book, point.a, point.b, now));
        savedToast(t('saved.marked', { label }));
    }
    if (typeof triggerHaptic === 'function') triggerHaptic('light');
    savedTextsDecorate(reader);
}

function savedToggleSave(reader, point) {
    const ref = savedRefOf(point);
    const had = SavedTextsCore.has(savedGetStore(), point.source, ref);
    savedSetStore(SavedTextsCore.toggle(savedGetStore(), point.source, ref, new Date().toISOString()));
    const has = SavedTextsCore.has(savedGetStore(), point.source, ref);
    if (has === had) savedToast(t('saved.err_full'));
    else savedToast(t(has ? 'saved.saved' : 'saved.unsaved'));
    if (typeof triggerHaptic === 'function') triggerHaptic(has ? 'success' : 'light');
    savedTextsDecorate(reader);
}

function savedCopyPoint(point) {
    savedResolve({ source: point.source, ref: savedRefOf(point) }).then(r => savedCopyText(r));
}

function savedCopyText(r) {
    const text = [r.he, r.fr, '— ' + r.label].filter(Boolean).join('\n');
    const done = () => savedToast(t('saved.copied'));
    const fail = () => savedToast(t('saved.err_copy'));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
}

function savedLongPress(reader, start) {
    const point = savedPointAt(reader, start.target, start.x, start.y);
    if (!point) return;
    savedLongAt = Date.now();
    try { const sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges(); } catch (e) { /* rien à désélectionner */ }
    if (typeof triggerHaptic === 'function') triggerHaptic('light');
    savedMenuOpen(reader, point, start.x, start.y);
}

// Installé une fois : l'appui long (doigt, stylet), le clic droit (souris), et le « clic » qui suit un appui long, avalé pour ne pas ouvrir la fiche du dictionnaire.
(function savedInstall() {
    Object.keys(SAVED_READERS).forEach(reader => {
        const box = document.getElementById(SAVED_READERS[reader].box);
        if (!box) return;
        box.classList.add('saved-pressable');
        let timer = null;
        let start = null;
        const cancel = () => { if (timer) clearTimeout(timer); timer = null; };
        box.addEventListener('pointerdown', ev => {
            cancel();
            if (ev.pointerType === 'mouse' || !ev.isPrimary) return;
            if (ev.target.closest && ev.target.closest('button, a, summary, input, select, textarea')) return;
            start = { x: ev.clientX, y: ev.clientY, target: ev.target };
            timer = setTimeout(() => { timer = null; savedLongPress(reader, start); }, SAVED_PRESS_MS);
        });
        box.addEventListener('pointermove', ev => {
            if (timer && start && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > SAVED_PRESS_SLOP) cancel();
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => box.addEventListener(type, cancel));
        box.addEventListener('contextmenu', ev => {
            if (ev.target.closest && ev.target.closest('button, a, summary, input, select, textarea')) return;
            // Après un appui long, le système voudrait ouvrir son propre menu : on le tait. Une souris : le clic droit ouvre le nôtre.
            if (Date.now() - savedLongAt < 900) { ev.preventDefault(); return; }
            const point = savedPointAt(reader, ev.target, ev.clientX, ev.clientY);
            if (!point) return;
            ev.preventDefault();
            savedLongPress(reader, { x: ev.clientX, y: ev.clientY, target: ev.target });
        });
        box.addEventListener('click', ev => {
            if (Date.now() - savedLongAt < 700) { ev.stopPropagation(); ev.preventDefault(); }
        }, true);
    });
})();

// --- Retrouver le texte d'un passage sauvegardé -------------------------------------------------------------------------------------------------------
// Les index et les livres sont lus ici (jamais déposés dans tanakhIndex, michnaIndex ou talmudIndex : leurs écrans s'y fient pour savoir s'ils sont prêts).
const savedIndexCache = {};
function savedIndex(source) {
    if (!savedIndexCache[source]) {
        savedIndexCache[source] = fetch(SAVED_READERS[source].index)
            .then(res => { if (!res.ok) throw new Error('index HTTP ' + res.status); return res.json(); })
            .catch(e => { delete savedIndexCache[source]; throw e; });
    }
    return savedIndexCache[source];
}

function savedTanakhBook(id) {
    if (tanakhLoaded[id]) return Promise.resolve(tanakhLoaded[id]);
    return fetch('data/tanakh/' + id + '.json')
        .then(res => { if (!res.ok) throw new Error('livre HTTP ' + res.status); return res.json(); })
        .then(translationBook)
        .then(book => { tanakhLoaded[id] = book; return book; });
}

// La traduction de la Michna (absente : null).
function savedMichnaFr(id) {
    if (id in michnaFr) return Promise.resolve(michnaFr[id] || null);
    return (UI_LANG === LanguageCore.BASE ? fetch('data/michna/fr-' + id + '.json').then(res => res.ok ? res.json() : null) : translationFetch('michna/' + id + '.json'))
        .then(data => { michnaFr[id] = data || false; return data; })
        .catch(() => null);
}

// Un passage { source, ref } devient { label, he, fr, sub } ; une promesse qui échoue quand le livre ou le passage n'existe pas.
function savedResolve(item) {
    const p = SavedTextsCore.parseRef(item.ref);
    if (!p) return Promise.reject(new Error(tx('référence')));
    if (item.source === 'tanakh') {
        return Promise.all([savedIndex('tanakh'), savedTanakhBook(p.book)]).then(([index, book]) => {
            const verse = (book.chapters[p.a - 1] || [])[p.b - 1];
            if (typeof verse !== 'string') throw new Error('passage absent');
            const entry = index.books.find(x => x.id === p.book) || null;
            const fr = book.french && book.french[p.a - 1] ? book.french[p.a - 1][p.b - 1] || '' : '';
            return { label: savedLabel('tanakh', p.book, p.a, p.b, { entry, data: book }), he: tanakhHebrewVerse(verse), fr: fr, sub: entry ? entry.he : '' };
        });
    }
    if (item.source === 'michna') {
        return Promise.all([savedIndex('michna'), michnaBook(p.book), savedMichnaFr(p.book)]).then(([index, book, fr]) => {
            const text = (book.chapters[p.a - 1] || [])[p.b - 1];
            if (typeof text !== 'string') throw new Error('passage absent');
            const tr = MichnaCore.find(index, p.book);
            return { label: savedLabel('michna', p.book, p.a, p.b, { tr }), he: michnaVow(text), fr: fr ? MichnaCore.frenchOf(fr, p.a - 1, p.b - 1) : '', sub: tr ? tr.he : '' };
        });
    }
    return Promise.all([savedIndex('talmud'), talmudBook(p.book)]).then(([index, book]) => {
        const raw = (book.pages[p.a - 1] || [])[p.b - 1];
        if (typeof raw !== 'string') throw new Error('passage absent');
        const tr = TalmudCore.find(index, p.book);
        const text = TalmudCore.parseComment(raw).map(part => part.s).join('');
        return { label: savedLabel('talmud', p.book, p.a, p.b, { tr }), he: talmudVow(text), fr: '', sub: tr ? tr.he : '' };
    });
}

// Rouvre un passage dans son lecteur, au bon endroit ; « Retour » ramène ici.
function savedOpenItem(item) {
    const p = SavedTextsCore.parseRef(item.ref);
    if (!p) return;
    if (item.source === 'tanakh') {
        toolReturns.tanakh = 'screen-tool-saved';
        savedScrollPending = { source: 'tanakh', book: p.book, a: p.a, b: p.b, at: Date.now() };
        tanakhOpenAt(p.book, p.a - 1);
    } else if (item.source === 'michna') {
        michnaOpenAt(p.book, p.a, p.b, 'screen-tool-saved');
    } else {
        savedIndex('talmud').then(index => {
            const tr = TalmudCore.find(index, p.book);
            if (!tr) return;
            toolReturns.talmud = 'screen-tool-saved';
            savedScrollPending = { source: 'talmud', book: p.book, a: p.a, b: p.b, at: Date.now() };
            openTool('talmud', 'screen-tool-saved');
            talmudOpenAt(p.book, TalmudCore.amoudLabel(tr.start, p.a - 1));
        }).catch(e => savedToast(packErrorText(e, t('saved.err_open'))));
    }
}

// --- L'écran « Textes sauvegardés » ---------------------------------------------------------------------------------------------------------------------
let savedFilter = '';       // '' : tout ; sinon une source
let savedShown = SAVED_PAGE_SIZE;
let savedEditing = '';      // la clé du passage dont la note est en cours d'écriture
let savedGone = {};         // clé -> le passage retiré à l'instant (on peut encore l'annuler)

function toolSavedInit() {
    savedFilter = '';
    savedShown = SAVED_PAGE_SIZE;
    savedEditing = '';
    savedGone = {};
    toolEl('saved-msg').textContent = '';
    savedRender();
}

function savedEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
}

function savedCount() { return SavedTextsCore.counts(savedGetStore()).total; }

function savedRenderFilters() {
    const box = toolEl('saved-filters');
    toolClear(box);
    const counts = SavedTextsCore.counts(savedGetStore());
    box.hidden = counts.total === 0;
    [['', t('saved.filter_all'), counts.total]].concat(SavedTextsCore.SOURCES.map(s => [s, SAVED_SOURCE_NAMES[s], counts[s]])).forEach(([id, name, n]) => {
        if (id && !n) return;
        const b = savedEl('button', 'tool-history-chip' + (savedFilter === id ? ' is-on' : ''), name + ' · ' + n);
        b.type = 'button';
        b.setAttribute('aria-pressed', savedFilter === id ? 'true' : 'false');
        b.onclick = () => { savedFilter = id; savedShown = SAVED_PAGE_SIZE; savedRender(); };
        box.appendChild(b);
    });
}

function savedRender() {
    if (savedFilter && !SavedTextsCore.counts(savedGetStore())[savedFilter]) savedFilter = '';
    savedRenderFilters();
    const box = toolEl('saved-list');
    toolClear(box);
    const items = SavedTextsCore.list(savedGetStore(), savedFilter);
    const gone = Object.keys(savedGone).map(k => savedGone[k]).filter(g => !savedFilter || g.item.source === savedFilter);
    toolEl('saved-empty').hidden = items.length > 0 || gone.length > 0;
    items.slice(0, savedShown).forEach(item => box.appendChild(savedCard(item)));
    gone.forEach(g => box.appendChild(savedGoneRow(g)));
    const more = toolEl('saved-more');
    more.hidden = items.length <= savedShown;
    if (items.length > savedShown) more.textContent = t('saved.more', { n: items.length - savedShown });
}

function savedMore() { savedShown += SAVED_PAGE_SIZE; savedRender(); }

function savedCard(item) {
    const key = SavedTextsCore.keyOf(item.source, item.ref);
    const card = savedEl('article', 'saved-card');
    const head = savedEl('div', 'saved-card-head');
    const title = savedEl('h3', 'saved-ref', item.ref);
    head.appendChild(title);
    head.appendChild(savedEl('span', 'saved-src', SAVED_SOURCE_NAMES[item.source] || ''));
    card.appendChild(head);
    const he = savedEl('p', 'saved-he');
    he.lang = 'he';
    he.dir = 'rtl';
    const fr = savedEl('p', 'saved-fr');
    fr.lang = 'fr';
    fr.dir = 'ltr';
    card.appendChild(he);
    card.appendChild(fr);
    let resolved = null;
    savedResolve(item).then(r => {
        resolved = r;
        title.textContent = r.label;
        he.textContent = r.he;
        fr.textContent = r.fr;
        fr.hidden = !r.fr;
    }).catch(() => {
        he.hidden = true;
        fr.textContent = t('saved.err_missing');
        card.classList.add('is-missing');
    });
    if (item.note && savedEditing !== key) card.appendChild(savedEl('p', 'saved-note', item.note));
    if (savedEditing === key) card.appendChild(savedNoteEditor(item));
    const bar = savedEl('div', 'saved-card-actions');
    const act = (label, fn, cls) => { const b = savedEl('button', 'tool-history-chip' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.onclick = fn; bar.appendChild(b); return b; };
    act(t('saved.open'), () => savedOpenItem(item), 'is-primary');
    act(t(item.note ? 'saved.note_edit' : 'saved.note_add'), () => { savedEditing = key; savedRender(); });
    act(t('saved.copy'), () => { if (resolved) savedCopyText(resolved); });
    act(t('saved.remove'), () => savedRemoveItem(item));
    card.appendChild(bar);
    return card;
}

function savedNoteEditor(item) {
    const wrap = savedEl('div', 'saved-note-edit');
    const area = savedEl('textarea', 'tool-input saved-note-input');
    area.value = item.note || '';
    area.maxLength = SavedTextsCore.MAX_NOTE;
    area.rows = 3;
    area.placeholder = t('saved.note_placeholder');
    area.setAttribute('aria-label', t('saved.note_label'));
    const row = savedEl('div', 'saved-card-actions');
    const ok = savedEl('button', 'tool-history-chip is-primary', t('saved.note_save'));
    ok.type = 'button';
    ok.onclick = () => { savedSetStore(SavedTextsCore.setNote(savedGetStore(), item.source, item.ref, area.value)); savedEditing = ''; savedRender(); };
    const no = savedEl('button', 'tool-history-chip', t('saved.note_cancel'));
    no.type = 'button';
    no.onclick = () => { savedEditing = ''; savedRender(); };
    row.appendChild(ok);
    row.appendChild(no);
    wrap.appendChild(area);
    wrap.appendChild(row);
    setTimeout(() => area.focus({ preventScroll: true }), 0);
    return wrap;
}

function savedRemoveItem(item) {
    const key = SavedTextsCore.keyOf(item.source, item.ref);
    savedGone[key] = { item, label: item.ref };
    savedSetStore(SavedTextsCore.remove(savedGetStore(), item.source, item.ref));
    savedResolve(item).then(r => { if (savedGone[key]) savedGone[key].label = r.label; savedRender(); }).catch(() => {});
    savedRender();
}

// Un passage qu'on vient de retirer : une ligne pour l'annuler, tant qu'on reste sur l'écran.
function savedGoneRow(g) {
    const row = savedEl('div', 'saved-card saved-gone');
    row.appendChild(savedEl('span', 'saved-gone-text', t('saved.removed', { label: g.label })));
    const undo = savedEl('button', 'tool-history-chip is-primary', t('saved.undo'));
    undo.type = 'button';
    undo.onclick = () => {
        let s = SavedTextsCore.add(savedGetStore(), g.item.source, g.item.ref, g.item.date || new Date().toISOString());
        s = SavedTextsCore.setNote(s, g.item.source, g.item.ref, g.item.note);
        savedSetStore(s);
        delete savedGone[SavedTextsCore.keyOf(g.item.source, g.item.ref)];
        savedRender();
    };
    row.appendChild(undo);
    return row;
}

// --- Export et import (un fichier, qui se fusionne : rien n'est jamais effacé) ----------------------------------------------------------------------------
function savedMessage(text) { toolEl('saved-msg').textContent = text; }

function savedExport() {
    const json = SavedTextsCore.exportJson(savedGetStore(), savedGetMarks());
    const name = 'torahaxe-textes-sauvegardes-' + new Date().toISOString().slice(0, 10) + '.json';
    let file = null;
    try { file = new File([json], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: t('saved.title') }).then(() => savedMessage(t('saved.export_ready')), () => { /* annulé */ });
        return;
    }
    try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        savedMessage(t('saved.export_done', { name }));
    } catch (e) { savedMessage(t('saved.err_export')); }
}

function savedImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const r = SavedTextsCore.importJson(String(reader.result || ''), savedGetStore(), savedGetMarks());
        if (r.error) { savedMessage(t('saved.err_import_' + r.error)); return; }
        savedSetStore(r.store);
        savedSetMarks(r.marks);
        savedMessage(t('saved.import_done', { added: r.added, skipped: r.skipped }));
        savedRender();
    };
    reader.onerror = () => savedMessage(t('saved.err_import_read'));
    reader.readAsText(file);
}

// Le nombre de textes sauvegardés, pour la carte de l'onglet Étude.
function savedHomeDesc() {
    const n = savedCount();
    return n ? t(n === 1 ? 'saved.home_count_one' : 'saved.home_count', { n }) : t('saved.home_empty');
}
