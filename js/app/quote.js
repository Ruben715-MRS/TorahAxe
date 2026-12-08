// =========================================================================
// === LA CITATION DU JOUR (carte en bas de l'onglet Aujourd'hui, et sa fiche) ===
// =========================================================================
// Une parole de sage par jour, choisie par js/quoteOfDayCore.js (testé) dans data/citations.json, chargé à la demande. La carte montre la parole et son auteur ;
// la fiche ajoute le texte original (hébreu ou araméen, et la langue d'origine du sage si ce n'est pas le français), le contexte, l'explication et les sources, dont
// celles que l'application contient s'ouvrent dans leur lecteur. Les notes de relecture (champ `relire`) ne s'affichent jamais. Tout passe par textContent.
// Réglages › Cartes d'étude du jour permet de masquer la carte (studyCardOn('quote')).

const QUOTE_URL = 'data/citations.json';
let quoteData = null;
let quotePromise = null;
let quoteOpener = null;   // l'élément qui avait le focus avant l'ouverture de la fiche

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
    body.appendChild(hEl('p', 'quote-kicker', c.auteur + ' · ' + c.epoque));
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
    const share = hButton('quote-share', () => quoteShare(c, share));
    share.textContent = t('quote.share');
    body.appendChild(share);
}

function quoteOpenSheet(c, opener) {
    quoteOpener = opener || document.activeElement;
    quoteBuildSheet(c);
    openModal('modal-quote');
    const box = document.querySelector('#modal-quote .modal-content');
    if (box) box.scrollTop = 0;
    const close = document.getElementById('quote-close');
    if (close) close.focus({ preventScroll: true });
}

function quoteCloseSheet(skipFocus) {
    closeModal('modal-quote');
    if (!skipFocus && quoteOpener && document.contains(quoteOpener) && quoteOpener.focus) quoteOpener.focus({ preventScroll: true });
    quoteOpener = null;
}

document.addEventListener('keydown', ev => {
    const modal = document.getElementById('modal-quote');
    if (ev.key === 'Escape' && modal && !modal.classList.contains('hidden')) { ev.preventDefault(); quoteCloseSheet(); }
});
