// =========================================================================
// === LE FIL DE CITATIONS (plein écran, une citation par écran, FINI) ===
// =========================================================================
// Un fil qu'on parcourt en glissant vers le haut, comme un fil de réseau social, mais qui s'arrête : le jour même (js/quoteFeedCore.js, testé),
// 7 citations — la citation du jour d'abord — puis un écran de fin. Sur chaque écran : la parole, son auteur, sa source, et à droite le cœur
// (favori), la fiche (contexte, explication, sources et « Vos notes ») et le partage en image. Une rangée de thèmes en haut filtre le fil.
// Ouvert par le bouton sous la carte « Citation du jour » de l'onglet Aujourd'hui (quoteFeedButton). Les favoris, les notes et l'image
// sont ceux de js/app/quote.js. Tout ce qui s'affiche passe par textContent.

let quoteFeedEl = null;          // la couche plein écran, créée à la première ouverture
let quoteFeedTheme = '';         // le thème choisi ('' = tous)
let quoteFeedList = [];          // les citations du fil affiché
let quoteFeedOpener = null;
let quoteFeedObserver = null;

function quoteFeedButton() {
    const b = hButton('home-pair-more', () => quoteFeedOpen(b));
    const chev = hEl('span', 'chev', '›');
    chev.setAttribute('aria-hidden', 'true');
    b.append(hEl('span', '', t('quote.feed_open', { n: QuoteFeedCore.DEFAULT_SIZE })), chev);
    b.setAttribute('aria-haspopup', 'dialog');
    return b;
}

function quoteFeedIsOpen() { return !!quoteFeedEl && !quoteFeedEl.classList.contains('hidden'); }

function quoteFeedOpen(opener) {
    quoteFeedOpener = opener || document.activeElement;
    quoteFeedTheme = '';
    quoteFeedMake();
    quoteFeedEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    quoteFeedRender();
    const close = quoteFeedEl.querySelector('.qf-close');
    if (close) close.focus({ preventScroll: true });
}

function quoteFeedClose() {
    if (!quoteFeedIsOpen()) return;
    quoteFeedEl.classList.add('hidden');
    document.body.style.overflow = '';
    if (quoteFeedObserver) { quoteFeedObserver.disconnect(); quoteFeedObserver = null; }
    if (quoteFeedOpener && document.contains(quoteFeedOpener) && quoteFeedOpener.focus) quoteFeedOpener.focus({ preventScroll: true });
    quoteFeedOpener = null;
}

function quoteFeedMake() {
    if (quoteFeedEl) return;
    const el = hEl('div', 'quote-feed hidden');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', t('quote.feed_title'));
    const top = hEl('div', 'qf-top');
    const row = hEl('div', 'qf-bar');
    const close = hButton('qf-close', quoteFeedClose);
    close.textContent = '✕';
    close.setAttribute('aria-label', t('quote.close'));
    row.appendChild(close);
    const count = hEl('div', 'qf-count');
    count.setAttribute('aria-live', 'polite');
    row.appendChild(count);
    top.appendChild(row);
    top.appendChild(hEl('div', 'qf-themes'));
    el.appendChild(top);
    const scroll = hEl('div', 'qf-scroll');
    scroll.tabIndex = 0;
    el.appendChild(scroll);
    document.body.appendChild(el);
    quoteFeedEl = el;
}

function quoteFeedThemes(chips, citations) {
    chips.textContent = '';
    const make = (label, theme) => {
        const b = hButton('qf-chip' + (quoteFeedTheme === theme ? ' is-on' : ''), () => { quoteFeedTheme = theme; quoteFeedRender(); });
        b.textContent = label;
        b.setAttribute('aria-pressed', quoteFeedTheme === theme ? 'true' : 'false');
        chips.appendChild(b);
    };
    make(t('quote.feed_all'), '');
    QuoteFeedCore.themes(citations).forEach(x => make(x.theme, x.theme));
}

function quoteFeedRender() {
    const scroll = quoteFeedEl.querySelector('.qf-scroll');
    scroll.textContent = '';
    scroll.appendChild(hEl('p', 'qf-message', t('quote.fav_loading')));
    quoteLoad().then(citations => {
        if (!quoteFeedIsOpen()) return;
        scroll.textContent = '';
        const day = typeof homeDay === 'function' ? homeDay() : null;
        if (!citations || !day) { scroll.appendChild(hEl('p', 'qf-message', t('quote.fav_load_error'))); return; }
        quoteFeedThemes(quoteFeedEl.querySelector('.qf-themes'), citations);
        const h = HebrewCalendarCore.hebrewFromFixed(day.fixed);
        quoteFeedList = QuoteFeedCore.feed(day.fixed, citations, h, { theme: quoteFeedTheme });
        quoteFeedList.forEach((c, i) => scroll.appendChild(quoteFeedPage(c, i)));
        scroll.appendChild(quoteFeedEnd());
        scroll.scrollTop = 0;
        quoteFeedObserve(scroll);
        quoteFeedCount(0);
    });
}

function quoteFeedLen(text) { return text.length > 190 ? 'qf-l' : text.length > 90 ? 'qf-m' : 'qf-s'; }

function quoteFeedPage(c, i) {
    const page = hEl('section', 'qf-page');
    page.dataset.index = String(i);
    page.dataset.id = c.id;
    const body = hEl('div', 'qf-body');
    body.appendChild(hEl('p', 'qf-text ' + quoteFeedLen(c.fr), quoteQuoted(c.fr)));
    body.appendChild(hEl('p', 'qf-author', '— ' + c.auteur));
    let ref = c.sources && c.sources[0] ? c.sources[0].ref : '';
    if (ref.indexOf(c.auteur + ', ') === 0) ref = ref.slice(c.auteur.length + 2);
    body.appendChild(hEl('p', 'qf-ref', ref + (c.fidelite === 'resume' ? ' · ' + t('quote.resume_short') : '')));
    page.appendChild(body);

    const actions = hEl('div', 'qf-actions');
    const heart = hButton('qf-act qf-heart', () => { if (quoteFavToggle(c)) quoteFeedHeart(heart, c); });
    quoteFeedHeart(heart, c);
    actions.appendChild(heart);
    const detail = hButton('qf-act', () => quoteOpenSheet(c, detail));
    detail.textContent = '✎\uFE0E';
    detail.setAttribute('aria-label', t('quote.feed_detail'));
    actions.appendChild(detail);
    const img = hButton('qf-act', () => quoteShareImage(c, img, true));
    img.textContent = '⤴\uFE0E';
    img.setAttribute('aria-label', t('quote.share_image'));
    actions.appendChild(img);
    page.appendChild(actions);
    return page;
}

function quoteFeedHeart(btn, c) {
    const on = QuoteFavoritesCore.has(quoteFavGet(), c.id);
    btn.textContent = on ? '♥' : '♡';
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', t(on ? 'quote.fav_remove' : 'quote.fav_add'));
}

// Les cœurs du fil après un retour de la fiche (où l'on a pu mettre en favori ou écrire une note).
function quoteFeedSync() {
    if (!quoteFeedIsOpen()) return;
    quoteFeedEl.querySelectorAll('.qf-page[data-id]').forEach(page => {
        const c = quoteFeedList.find(x => x.id === page.dataset.id);
        const heart = page.querySelector('.qf-heart');
        if (c && heart) quoteFeedHeart(heart, c);
    });
}

function quoteFeedEnd() {
    const page = hEl('section', 'qf-page qf-end');
    page.dataset.end = '1';
    const body = hEl('div', 'qf-body');
    body.appendChild(hEl('p', 'qf-end-mark', '✓'));
    body.appendChild(hEl('p', 'qf-text qf-m', t('quote.feed_end_title')));
    body.appendChild(hEl('p', 'qf-ref', t('quote.feed_end_text')));
    const favs = hButton('qf-end-btn', () => { quoteFeedClose(); quoteOpenFavorites(); });
    favs.textContent = t('quote.fav_open', { n: QuoteFavoritesCore.count(quoteFavGet()) });
    body.appendChild(favs);
    const done = hButton('qf-end-btn qf-end-main', quoteFeedClose);
    done.textContent = t('quote.feed_close');
    body.appendChild(done);
    page.appendChild(body);
    return page;
}

function quoteFeedCount(i) {
    const n = quoteFeedList.length;
    const el = quoteFeedEl.querySelector('.qf-count');
    el.textContent = i >= n ? '✓' : t('quote.feed_counter', { n: i + 1, total: n });
}

function quoteFeedObserve(scroll) {
    if (quoteFeedObserver) quoteFeedObserver.disconnect();
    if (typeof IntersectionObserver === 'undefined') return;
    quoteFeedObserver = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (!en.isIntersecting) return;
            quoteFeedCount(en.target.dataset.end ? quoteFeedList.length : parseInt(en.target.dataset.index, 10) || 0);
        });
    }, { root: scroll, threshold: 0.6 });
    scroll.querySelectorAll('.qf-page').forEach(p => quoteFeedObserver.observe(p));
}

document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || !quoteFeedIsOpen()) return;
    const modal = document.getElementById('modal-quote');
    if (modal && !modal.classList.contains('hidden')) return;   // la fiche se ferme d'abord (js/app/quote.js)
    ev.preventDefault();
    quoteFeedClose();
});
