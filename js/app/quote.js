// =========================================================================
// === LA CITATION DU JOUR (carte en bas de l'onglet Aujourd'hui, et sa fiche) ===
// =========================================================================
// Une parole de sage par jour, choisie par js/quoteOfDayCore.js (testé) dans data/citations.json, chargé à la demande. La carte montre la parole et son auteur ;
// la fiche ajoute le texte original (hébreu ou araméen, et la langue d'origine du sage si ce n'est pas le français), le contexte, l'explication et les sources, dont
// celles que l'application contient s'ouvrent dans leur lecteur. Les notes de relecture (champ `relire`) ne s'affichent jamais. Tout passe par textContent.
// Réglages › Cartes d'étude du jour permet de masquer la carte (studyCardOn('quote')).
// Favoris et notes : dans la fiche, le cœur met la citation en favori et « Vos notes » garde ce qu'elle vous inspire (enregistré tout seul) ; « Mes citations favorites » liste
// les favoris, avec une recherche. Le registre (identifiants seulement) est géré par js/quoteFavoritesCore.js (testé) et gardé sur l'appareil.

const QUOTE_URL = 'data/citations.json';
let quoteData = null;
let quotePromise = null;
let quoteOpener = null;   // l'élément qui avait le focus avant l'ouverture de la fiche

// --- Favoris et notes ------------------------------------------------------------------------------------------------------------------------------
const QUOTE_FAV_KEY = 'torahaxe_quote_favorites';
const QUOTE_NOTE_DELAY = 500;   // pause de frappe (ms) avant l'enregistrement automatique
let quoteFavStore = null;
let quoteView = 'sheet';        // 'sheet' (une citation) ou 'list' (les favoris)
let quoteFromList = false;      // la fiche a été ouverte depuis la liste : « ‹ Mes favoris » y ramène
let quoteListQuery = '';
let quoteNoteFlush = null;      // enregistre tout de suite la note en cours de frappe, s'il y en a une

function quoteFavGet() {
    if (!quoteFavStore) {
        try { quoteFavStore = QuoteFavoritesCore.normalize(JSON.parse(localStorage.getItem(QUOTE_FAV_KEY) || 'null')); } catch (e) { quoteFavStore = QuoteFavoritesCore.emptyStore(); }
    }
    return quoteFavStore;
}
function quoteFavSet(next) {
    quoteFavStore = next;
    try { localStorage.setItem(QUOTE_FAV_KEY, JSON.stringify(next)); return true; } catch (e) {
        if (typeof showToast === 'function') showToast(t('quote.err_storage'));
        return false;
    }
}

function quoteLoad() {
    if (!quotePromise) {
        quotePromise = fetch(QUOTE_URL).then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            quoteData = json && QuoteOfDayCore.problems(json).length === 0 ? json.citations : null;
            if (!quoteData) quotePromise = null;   // échec : on pourra réessayer
            return quoteData;
        });
    }
    return quotePromise;
}

// La citation du jour fixe `fixed` (date hébraïque `h`) : null tant que les données ne sont pas là (elles se chargent alors, puis l'accueil se redessine).
function quoteToday(fixed, h) {
    if (!quoteData) {
        if (!quotePromise) quoteLoad().then(list => { if (list && typeof homeRefresh === 'function') homeRefresh(); });
        return null;
    }
    return QuoteOfDayCore.pick(fixed, quoteData, h);
}

function quoteHebrew(c) {
    return c.he ? QuoteOfDayCore.fragments(c.he).map(QuoteOfDayCore.readable).join(' … ') : '';
}

// La carte de l'accueil : { la parole, son auteur } ; un toucher ouvre la fiche. Null s'il n'y a pas de citation.
function quoteCard(c) {
    const card = hButton('home-card home-quote', () => quoteOpenSheet(c, card));
    card.appendChild(hEl('small', '', t('quote.card_label')));
    card.appendChild(hEl('strong', 'home-quote-text', '« ' + c.fr + ' »'));
    card.appendChild(hEl('em', '', '— ' + c.auteur + ' · ' + c.sources[0].ref));
    card.setAttribute('aria-haspopup', 'dialog');
    return card;
}

function quoteSection(title, text) {
    const sec = hEl('section', 'quote-section');
    sec.appendChild(hEl('h3', 'quote-section-title', title));
    sec.appendChild(hEl('p', 'quote-section-text', text));
    return sec;
}

function quoteOpenSource(s) {
    const o = s.open;
    quoteCloseSheet(true);
    if (!o) return;
    if (s.type === 'michna' && typeof michnaOpenAt === 'function') michnaOpenAt(o.id, o.chapter, o.mishna, 'screen-main');
    else if (s.type === 'tanakh' && typeof tanakhOpenAt === 'function') { toolReturns.tanakh = 'screen-main'; tanakhOpenAt(o.book, o.chapter - 1, 'both'); }
    else if (s.type === 'talmud' && typeof talmudOpenAt === 'function') { openTool('talmud', 'screen-main'); talmudOpenAt(o.id, o.label); }
}

// Le texte à partager ou copier : la parole en français, l'hébreu, l'auteur et la source.
function quoteShareText(c) {
    const lines = [];
    if (c.he) lines.push(quoteHebrew(c));
    if (c.originale) lines.push('« ' + c.originale.texte + ' »');
    lines.push('« ' + c.fr + ' »');
    lines.push('— ' + c.auteur + ' (' + c.sources[0].ref + ')');
    if (c.fidelite === 'resume') lines.push(t('quote.resume_short'));
    lines.push('TorahAxe');
    return lines.join('\n');
}

function quoteShare(c, btn) {
    const text = quoteShareText(c);
    const done = msg => { btn.textContent = msg; setTimeout(() => { btn.textContent = t('quote.share'); }, 2000); };
    if (navigator.share) navigator.share({ text: text }).catch(() => { /* annulé */ });
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(t('quote.copied')), () => done(t('quote.copy_failed')));
}

function quoteBuildSheet(c) {
    const body = document.getElementById('quote-body');
    body.textContent = '';
    quoteView = 'sheet';
    quoteSetTitle(t('quote.sheet_title'));
    if (quoteFromList) {
        const back = hButton('quote-back', () => quoteShowList());
        back.textContent = '‹ ' + t('quote.fav_title');
        body.appendChild(back);
    }
    const top = hEl('div', 'quote-top');
    top.appendChild(hEl('p', 'quote-kicker', c.auteur + ' · ' + c.epoque));
    top.appendChild(quoteHeart(c));
    body.appendChild(top);
    if (c.he) {
        const he = hEl('p', 'quote-he', quoteHebrew(c));
        he.lang = 'he';
        he.dir = 'rtl';
        body.appendChild(he);
    }
    if (c.originale) {
        const orig = hEl('p', 'quote-original', '« ' + c.originale.texte + ' »');
        orig.lang = c.originale.langue;
        body.appendChild(orig);
    }
    body.appendChild(hEl('p', 'quote-fr', '« ' + c.fr + ' »'));
    if (c.fidelite === 'resume') body.appendChild(hEl('p', 'quote-note', t('quote.resume_note')));
    body.appendChild(quoteSection(t('quote.context'), c.contexte));
    body.appendChild(quoteSection(t('quote.explanation'), c.explication));
    const src = hEl('section', 'quote-section');
    src.appendChild(hEl('h3', 'quote-section-title', t('quote.sources')));
    const list = hEl('ul', 'quote-sources');
    c.sources.forEach(s => {
        const li = hEl('li');
        if (s.open) {
            const b = hButton('quote-source-link', () => quoteOpenSource(s));
            b.textContent = s.ref;
            b.appendChild(hEl('span', 'quote-source-go', ' ›'));
            b.setAttribute('aria-label', t('quote.open_source', { ref: s.ref }));
            li.appendChild(b);
        } else {
            li.appendChild(hEl('span', 'quote-source-text', s.ref));
        }
        list.appendChild(li);
    });
    src.appendChild(list);
    body.appendChild(src);
    body.appendChild(quoteNotesSection(c));
    const share = hButton('quote-share', () => quoteShare(c, share));
    share.textContent = t('quote.share');
    body.appendChild(share);
    body.appendChild(quoteFavLink());
}

function quoteSetTitle(text) {
    const h = document.getElementById('quote-title');
    if (h) h.textContent = text;
}

// Le cœur : met la citation en favori ou la retire (en demandant avant si une note est écrite : elle serait perdue).
function quoteHeart(c) {
    const b = hButton('quote-heart', () => {
        if (quoteNoteFlush) quoteNoteFlush();   // une note en cours de frappe compte avant de décider
        const st = quoteFavGet();
        const on = QuoteFavoritesCore.has(st, c.id);
        if (on && QuoteFavoritesCore.noteOf(st, c.id) && !window.confirm(t('quote.fav_remove_confirm'))) return;
        quoteFavSet(QuoteFavoritesCore.toggle(quoteFavGet(), c.id, new Date().toISOString()));
        quoteBuildSheet(c);
        const again = document.querySelector('#quote-body .quote-heart');
        if (again) again.focus({ preventScroll: true });
    });
    const on = QuoteFavoritesCore.has(quoteFavGet(), c.id);
    b.textContent = on ? '♥' : '♡';
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', t(on ? 'quote.fav_remove' : 'quote.fav_add'));
    return b;
}

// « Vos notes » : un champ libre, enregistré tout seul (une note sur une citation la met en favori).
function quoteNotesSection(c) {
    const sec = hEl('section', 'quote-section');
    const head = hEl('div', 'quote-notes-head');
    head.appendChild(hEl('h3', 'quote-section-title', t('quote.notes')));
    const status = hEl('span', 'quote-notes-status', t('quote.notes_auto'));
    status.setAttribute('aria-live', 'polite');
    head.appendChild(status);
    sec.appendChild(head);
    const area = document.createElement('textarea');
    area.className = 'quote-notes-input';
    area.rows = 4;
    area.maxLength = QuoteFavoritesCore.MAX_NOTE;
    area.placeholder = t('quote.notes_placeholder');
    area.setAttribute('aria-label', t('quote.notes'));
    area.value = QuoteFavoritesCore.noteOf(quoteFavGet(), c.id);
    let timer = null;
    let dirty = false;
    const flush = () => {
        if (timer) { clearTimeout(timer); timer = null; }
        if (!dirty) return;
        dirty = false;
        const wasOn = QuoteFavoritesCore.has(quoteFavGet(), c.id);
        if (quoteFavSet(QuoteFavoritesCore.setNote(quoteFavGet(), c.id, area.value, new Date().toISOString()))) {
            status.textContent = t('quote.notes_saved');
            const heart = document.querySelector('#quote-body .quote-heart');
            if (heart && !wasOn && QuoteFavoritesCore.has(quoteFavGet(), c.id)) {   // la note a mis la citation en favori : le cœur le montre
                heart.textContent = '♥';
                heart.classList.add('is-on');
                heart.setAttribute('aria-pressed', 'true');
                heart.setAttribute('aria-label', t('quote.fav_remove'));
            }
            const link = document.querySelector('#quote-body .quote-fav-link');
            if (link) link.textContent = quoteFavLinkText();
        }
    };
    area.addEventListener('input', () => {
        dirty = true;
        status.textContent = t('quote.notes_auto');
        if (timer) clearTimeout(timer);
        timer = setTimeout(flush, QUOTE_NOTE_DELAY);
    });
    area.addEventListener('blur', flush);
    quoteNoteFlush = flush;
    sec.appendChild(area);
    return sec;
}

function quoteFavLinkText() {
    return t('quote.fav_open', { n: QuoteFavoritesCore.count(quoteFavGet()) });
}
function quoteFavLink() {
    const b = hButton('quote-fav-link', () => { if (quoteNoteFlush) quoteNoteFlush(); quoteShowList(); });
    b.textContent = quoteFavLinkText();
    return b;
}

// --- La liste des favoris ----------------------------------------------------------------------------------------------------------------------------

function quoteShowList() {
    if (quoteNoteFlush) quoteNoteFlush();
    quoteNoteFlush = null;
    quoteView = 'list';
    quoteFromList = false;
    quoteSetTitle(t('quote.fav_title'));
    const body = document.getElementById('quote-body');
    body.textContent = '';
    body.appendChild(hEl('p', 'quote-note', t('quote.fav_loading')));
    quoteLoad().then(list => {
        if (quoteView !== 'list') return;
        body.textContent = '';
        if (!list) { body.appendChild(hEl('p', 'quote-note', t('quote.fav_load_error'))); return; }
        quoteBuildList(body, list);
    });
    const box = document.querySelector('#modal-quote .modal-content');
    if (box) box.scrollTop = 0;
}

function quoteBuildList(body, citations) {
    const st = quoteFavGet();
    if (!QuoteFavoritesCore.count(st)) {
        body.appendChild(hEl('p', 'quote-fav-empty-title', t('quote.fav_empty_title')));
        body.appendChild(hEl('p', 'quote-note', t('quote.fav_empty_text')));
        return;
    }
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'quote-fav-search';
    search.placeholder = t('quote.fav_search');
    search.setAttribute('aria-label', t('quote.fav_search'));
    search.value = quoteListQuery;
    body.appendChild(search);
    const ul = hEl('ul', 'quote-fav-list');
    body.appendChild(ul);
    const render = () => {
        ul.textContent = '';
        const rows = QuoteFavoritesCore.list(st, citations, quoteListQuery);
        if (!rows.length) { const li = hEl('li', 'quote-note', t('quote.fav_none')); ul.appendChild(li); return; }
        rows.forEach(r => {
            const li = hEl('li');
            const b = hButton('quote-fav-item', () => { quoteFromList = true; quoteBuildSheet(r.citation); const box = document.querySelector('#modal-quote .modal-content'); if (box) box.scrollTop = 0; });
            b.appendChild(hEl('span', 'quote-fav-text', '« ' + r.citation.fr + ' »'));
            b.appendChild(hEl('span', 'quote-fav-author', '— ' + r.citation.auteur));
            if (r.item.note) b.appendChild(hEl('span', 'quote-fav-note', r.item.note));
            li.appendChild(b);
            ul.appendChild(li);
        });
    };
    search.addEventListener('input', () => { quoteListQuery = search.value; render(); });
    render();
}

function quoteOpenSheet(c, opener) {
    quoteOpener = opener || document.activeElement;
    quoteFromList = false;
    quoteBuildSheet(c);
    openModal('modal-quote');
    const box = document.querySelector('#modal-quote .modal-content');
    if (box) box.scrollTop = 0;
    const close = document.getElementById('quote-close');
    if (close) close.focus({ preventScroll: true });
}

function quoteCloseSheet(skipFocus) {
    if (quoteNoteFlush) quoteNoteFlush();   // la note en cours de frappe est enregistrée avant de fermer
    quoteNoteFlush = null;
    closeModal('modal-quote');
    if (!skipFocus && quoteOpener && document.contains(quoteOpener) && quoteOpener.focus) quoteOpener.focus({ preventScroll: true });
    quoteOpener = null;
}

document.addEventListener('keydown', ev => {
    const modal = document.getElementById('modal-quote');
    if (ev.key === 'Escape' && modal && !modal.classList.contains('hidden')) { ev.preventDefault(); quoteCloseSheet(); }
});
