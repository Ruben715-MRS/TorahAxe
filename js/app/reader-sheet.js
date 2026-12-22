// =========================================================================
// === LECTEURS (Tanakh, Michna, Talmud) : LES PANNEAUX DU BAS ===
// =========================================================================
// Les trois lecteurs partagent la même mise en page : un en-tête collé en haut (le passage lu, qui ouvre « Choisir le passage », et le bouton « Aa »,
// qui ouvre « Affichage »), le texte, puis une barre flottante en bas (précédent, passage, défilement, suivant). Les réglages vivent dans des panneaux
// qui montent du bas de l'écran (index.html : `.reader-sheet`), et les commentaires d'un verset (ou d'une michna, d'un passage du Talmud) s'ouvrent
// dans un panneau à onglets, un onglet par commentateur, sans quitter le texte des yeux.
//
// - Un panneau est un dialogue (role="dialog", aria-modal) : à l'ouverture, le focus entre dans le panneau ; Échap, le fond ou « Terminé » le
//   ferment, et le focus revient au bouton qui l'avait ouvert. Tab reste dans le panneau tant qu'il est ouvert.
// - Pendant qu'un panneau est ouvert, l'écran derrière ne défile plus au doigt (classe `reader-sheet-open`).
// - Rien n'est inséré par innerHTML.

// Au toucher ou à la souris, le focus rendu à la fermeture ne se dessine pas (le navigateur de l'iPhone y mettrait un contour bleu) ;
// au clavier, il reste visible : on voit où l'on est revenu.
let readerKeyboardUsed = false;
document.addEventListener('keydown', ev => { if (ev.key === 'Tab' || ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') readerKeyboardUsed = true; }, true);
document.addEventListener('pointerdown', () => { readerKeyboardUsed = false; }, true);

// Rend le focus à un bouton du lecteur (le titre, « Aa », la pastille d'un verset) sans contour après un toucher.
function readerRestoreFocus(el) {
    if (!el || !document.contains(el) || !el.focus) return;
    if (!readerKeyboardUsed) {
        el.classList.add('reader-quiet-focus');
        el.addEventListener('blur', () => el.classList.remove('reader-quiet-focus'), { once: true });
    }
    el.focus({ preventScroll: true, focusVisible: readerKeyboardUsed });
}

const readerSheetOpeners = {};    // id du panneau -> élément qui avait le focus avant l'ouverture
const readerSheetOnClose = {};    // id du panneau -> fonction appelée à la fermeture (l'écran oublie le verset ouvert, etc.)

function readerSheetIsOpen(id) {
    const sheet = document.getElementById(id);
    return !!sheet && !sheet.hidden && !sheet.classList.contains('is-leaving');
}

// L'écran (`.list-screen`) qui contient le panneau.
function readerSheetScreen(sheet) {
    return sheet.closest('.list-screen');
}

function readerSheetFocusables(sheet) {
    return Array.from(sheet.querySelectorAll('button, [href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'))
        .filter(el => !el.disabled && el.offsetParent !== null);
}

function readerSheetKeydown(ev) {
    const sheet = ev.currentTarget;
    if (ev.key === 'Escape') { ev.preventDefault(); readerSheetClose(sheet.id); return; }
    if (ev.key !== 'Tab') return;
    const list = readerSheetFocusables(sheet);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (ev.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
}

// Ouvre un panneau ; un autre panneau du même écran se ferme d'abord (un seul à la fois).
function readerSheetOpen(id, opener) {
    const sheet = document.getElementById(id);
    if (!sheet) return;
    const screen = readerSheetScreen(sheet);
    if (screen) screen.querySelectorAll('.reader-sheet').forEach(other => { if (other !== sheet && !other.hidden) readerSheetClose(other.id, true); });
    if (sheet.classList.contains('is-leaving')) { motionEnter(sheet); sheet.hidden = true; }   // rouvert pendant sa descente
    if (!sheet.hidden) return;
    readerSheetOpeners[id] = opener || document.activeElement;
    sheet.hidden = false;
    if (!sheet.dataset.ready) {
        sheet.dataset.ready = '1';
        sheet.addEventListener('keydown', readerSheetKeydown);
    }
    if (screen) screen.classList.add('reader-sheet-open');
    const panel = sheet.querySelector('.reader-sheet-panel');
    if (panel) { panel.scrollTop = 0; panel.focus({ preventScroll: true }); }
}

// Ferme un panneau. `quiet` : ne rend pas le focus (un autre panneau prend la place).
function readerSheetClose(id, quiet) {
    const sheet = document.getElementById(id);
    if (!sheet || sheet.hidden) return;
    if (sheet.classList.contains('is-leaving') && !quiet) return;
    const screen = readerSheetScreen(sheet);
    motionLeave(sheet, () => {
        sheet.hidden = true;
        if (screen && !screen.querySelector('.reader-sheet:not([hidden])')) screen.classList.remove('reader-sheet-open');
    }, quiet);
    if (readerSheetOnClose[id]) readerSheetOnClose[id]();
    const opener = readerSheetOpeners[id];
    delete readerSheetOpeners[id];
    if (!quiet) readerRestoreFocus(opener);
}

// Ferme tous les panneaux d'un écran (à l'ouverture de l'écran : on arrive sur le texte, pas sur un panneau resté ouvert).
function readerSheetCloseAll(screenId) {
    const screen = document.getElementById(screenId);
    if (!screen) return;
    screen.querySelectorAll('.reader-sheet').forEach(sheet => readerSheetClose(sheet.id, true));
}

// --- Le panneau des commentaires ------------------------------------------------------------------------------------------------------------
// Le panneau `id` (index.html : `id`-title, -tabs, -body, -prev, -next) montre les commentaires d'un endroit du texte. `view` :
//   title    : « Genèse 1, 3 · 4 commentateurs » ;
//   comms    : les commentateurs de cet endroit [{ id, name, he, color }] ;
//   current  : l'id de l'onglet ouvert ;
//   onPick   : (id) => …, au toucher d'un onglet ;
//   body     : les paragraphes du commentaire ouvert, ou null pendant qu'il se charge ;
//   prev, next : () => … pour l'endroit commenté d'avant ou d'après, ou null au bout.
function readerCommSheetRender(id, view) {
    const el = suffix => document.getElementById(id + '-' + suffix);
    el('title').textContent = view.title;
    const tabs = el('tabs');
    const focused = document.activeElement && tabs.contains(document.activeElement) ? document.activeElement.dataset.comm : null;
    while (tabs.firstChild) tabs.removeChild(tabs.firstChild);
    view.comms.forEach(comm => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'reader-comm-tab';
        tab.setAttribute('role', 'tab');
        tab.dataset.comm = comm.id;
        tab.style.setProperty('--comm-color', comm.color);
        const selected = comm.id === view.current;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('aria-controls', id + '-body');
        tab.tabIndex = selected ? 0 : -1;
        tab.textContent = comm.name;
        tab.onclick = () => view.onPick(comm.id);
        tab.onkeydown = ev => {   // flèches : onglet voisin (le sens suit l'écriture du français)
            const step = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
            if (!step) return;
            ev.preventDefault();
            const k = view.comms.findIndex(c => c.id === comm.id);
            const to = view.comms[(k + step + view.comms.length) % view.comms.length];
            if (to) view.onPick(to.id);
            const again = tabs.querySelector('[data-comm="' + (to ? to.id : comm.id) + '"]');
            if (again) again.focus();
        };
        tabs.appendChild(tab);
        if (selected && tab.scrollIntoView && readerSheetIsOpen(id)) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    if (focused) {
        const again = tabs.querySelector('[data-comm="' + focused + '"]');
        if (again) again.focus();
    }
    const body = el('body');
    while (body.firstChild) body.removeChild(body.firstChild);
    body.scrollTop = 0;
    if (view.body === null) {
        const wait = document.createElement('p');
        wait.className = 'tool-small';
        wait.textContent = t('tools.torah_loading');
        body.appendChild(wait);
    } else if (!view.body.length) {
        const none = document.createElement('p');
        none.className = 'tool-small';
        none.textContent = t('tools.reader_comm_none');
        body.appendChild(none);
    } else {
        view.body.forEach(p => body.appendChild(p));
    }
    const prev = el('prev');
    const next = el('next');
    prev.disabled = !view.prev;
    next.disabled = !view.next;
    prev.onclick = view.prev || null;
    next.onclick = view.next || null;
}

// Fait venir l'endroit commenté (un bloc du texte) juste sous l'en-tête, au-dessus du panneau, et le marque un temps.
function readerCommSheetShow(block) {
    document.querySelectorAll('.reader-comm-current').forEach(el => el.classList.remove('reader-comm-current'));
    if (!block) return;
    block.classList.add('reader-comm-current');
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches;
    if (block.scrollIntoView) block.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
}

function readerCommSheetUnmark() {
    document.querySelectorAll('.reader-comm-current').forEach(el => el.classList.remove('reader-comm-current'));
}

// --- L'en-tête : le passage lu ---------------------------------------------------------------------------------------------------------------
function readerHeadSet(prefix, main, sub) {
    const m = document.getElementById(prefix + '-head-main');
    const s = document.getElementById(prefix + '-head-sub');
    if (m) m.textContent = main;
    if (s) { s.textContent = sub || ''; s.hidden = !sub; }
}

// --- Le panneau « Affichage » ---------------------------------------------------------------------------------------------------------------
// La ligne « Commentateurs » : sous le titre, les cochés (ceux qui s'affichent sous le texte), et une pastille de leur couleur chacun.
function readerCommSummary(prefix, active) {
    const small = document.getElementById(prefix + '-comm-summary');
    const dots = document.getElementById(prefix + '-comm-dots');
    if (small) small.textContent = active.length ? (active.length <= 3 ? active.map(c => c.name).join(', ') : t('tools.reader_comm_many', { n: active.length })) : t('tools.reader_comm_unchecked');
    if (!dots) return;
    while (dots.firstChild) dots.removeChild(dots.firstChild);
    active.slice(0, 5).forEach(c => {
        const dot = document.createElement('span');
        dot.style.setProperty('--comm-color', c.color);
        dots.appendChild(dot);
    });
}

// Le choix des voyelles montre ce qu'il fait : un mot avec ses voyelles (« בְּרֵאשִׁ֖ית · accents ») ou sans (« בראשית · sans »).
// Renvoie une fonction qui fabrique le contenu du bouton (le bouton garde le libellé complet pour les lecteurs d'écran).
function readerVowelSample(he, text) {
    return () => {
        const frag = document.createDocumentFragment();
        const word = document.createElement('span');
        word.className = 'reader-vowel-he';
        word.lang = 'he';
        word.dir = 'rtl';
        word.textContent = he;
        frag.appendChild(word);
        frag.appendChild(document.createTextNode(' · ' + text));
        return frag;
    };
}

// Pose le libellé d'un bouton de choix : un texte, ou (troisième élément de l'option) un contenu fabriqué, le texte devenant son nom accessible.
function readerOptionLabel(btn, label, content) {
    if (!content) { btn.textContent = label; return; }
    btn.appendChild(content());
    btn.setAttribute('aria-label', label);
}

// « Tout afficher » / « Tout masquer » d'un panneau : chaque case proposée (ni cachée ni grisée) est mise dans l'état voulu, comme si on l'avait touchée.
// `selector` : les cases visées, les aides à la lecture (`.reader-switch`) ou les commentateurs (`.tanakh-comm-list`).
function readerSheetSetAll(sheetId, selector, on) {
    document.querySelectorAll('#' + sheetId + ' ' + selector + ' input[type="checkbox"]').forEach(input => {
        if (input.checked === on || input.disabled || input.closest('[hidden]:not(.reader-sheet)')) return;
        input.checked = on;
        input.dispatchEvent(new Event('change'));
    });
}
