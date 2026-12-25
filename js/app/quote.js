// La parole entre guillemets français ; si elle en contient déjà, ceux de l'intérieur passent en guillemets anglais pour ne pas se doubler.
// En anglais : guillemets anglais, et simples à l'intérieur.
function quoteQuoted(fr) {
    if (UI_LANG !== LanguageCore.BASE) return '\u201C' + String(fr).replace(/\u201C/g, '\u2018').replace(/\u201D/g, '\u2019') + '\u201D';
    return '«\u00A0' + String(fr).replace(/«\s*/g, '\u201C').replace(/\s*»/g, '\u201D') + '\u00A0»';
}

// =========================================================================
// === LA CITATION DU JOUR (carte en bas de l'onglet Aujourd'hui, et sa fiche) ===
// =========================================================================
// Une parole de sage par jour, choisie par js/quoteOfDayCore.js (testé) dans data/citations.json, chargé à la demande. La carte montre la parole et son auteur ;
// la fiche ajoute le texte original (hébreu ou araméen, et la langue d'origine du sage si ce n'est pas le français), le contexte, l'explication et les sources, dont
// celles que l'application contient s'ouvrent dans leur lecteur. Les notes de relecture (champ `relire`) ne s'affichent jamais. Tout passe par textContent.
// Réglages › Cartes d'étude du jour permet de masquer la carte (studyCardOn('quote')).
// Favoris et notes : dans la fiche, le cœur met la citation en favori et « Vos notes » garde ce qu'elle vous inspire (enregistré tout seul) ; « Mes citations favorites » liste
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
let quoteFromList = false;      // la fiche a été ouverte depuis la liste : « ‹ Mes favoris » y ramène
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

// Les textes d'une autre langue (data/<langue>/citations.json : { id: { fr, auteur, epoque, themes, refs, contexte, explication } }) remplacent le français ; l'hébreu,
// les liens et les saisons restent ceux de data/citations.json. `law` garde la référence française du Choul'han Aroukh, d'où se tire le lien vers le siman.
function quoteTranslate(citations, texts) {
    if (!texts) return;
    citations.forEach(c => {
        const x = texts[c.id];
        if (!x || x.refs.length !== c.sources.length) return;
        ['fr', 'auteur', 'epoque', 'themes', 'contexte', 'explication'].forEach(k => { c[k] = x[k]; });
        c.sources.forEach((s, i) => { s.law = s.ref; s.ref = x.refs[i]; });
        if (c.originale && c.originale.langue === UI_LANG) delete c.originale;   // la citation est déjà dans sa langue d'origine
    });
}

function quoteLoad() {
    if (!quotePromise) {
        quotePromise = fetch(QUOTE_URL).then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            const list = json && QuoteOfDayCore.problems(json).length === 0 ? json.citations : null;
            if (!list) quotePromise = null;   // échec : on pourra réessayer
            return list && translationFetch('citations.json').then(texts => { quoteTranslate(list, texts); quoteData = list; return list; });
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
    card.appendChild(hEl('strong', 'home-quote-text', quoteQuoted(c.fr)));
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
    const law = !o && CommandmentsCore.parseChoulhan(s.law || s.ref).find(x => x.type === 'choulhan');
    quoteCloseSheet(true);
    if (law) { choulhanOpenAt(law.part, law.siman, 'screen-main', law.seif ? law.seif - 1 : undefined, { direct: true }); return; }
    if (!o) return;
    if (s.type === 'michna' && typeof michnaOpenAt === 'function') michnaOpenAt(o.id, o.chapter, o.mishna, 'screen-main');
    else if (s.type === 'tanakh' && typeof tanakhOpenAt === 'function') { toolReturns.tanakh = 'screen-main'; tanakhOpenAt(o.book, o.chapter - 1, 'both'); }
    else if (s.type === 'talmud' && typeof talmudOpenAt === 'function') { openTool('talmud', 'screen-main'); talmudOpenAt(o.id, o.label); }
}

// Le texte à partager ou copier : la parole en français, l'hébreu, l'auteur et la source.
function quoteShareText(c) {
    const lines = [];
    if (c.he) lines.push(quoteHebrew(c));
    if (c.originale) lines.push('« ' + c.originale.texte + ' »');
    lines.push(quoteQuoted(c.fr));
    lines.push('— ' + c.auteur + ' (' + c.sources[0].ref + ')');
    if (c.fidelite === 'resume') lines.push(t('quote.resume_short'));
    lines.push(t('app_name'));
    return lines.join('\n');
}

function quoteShare(c, btn) {
    const text = quoteShareText(c);
    const done = msg => { btn.textContent = msg; setTimeout(() => { btn.textContent = t('quote.share'); }, 2000); };
    if (navigator.share) navigator.share({ text: text }).catch(() => { /* annulé */ });
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(t('quote.copied')), () => done(t('quote.copy_failed')));
}

// --- Partager en image ------------------------------------------------------------------------------------------------------------------------------
// Une carte 1080 × 1350 (le format 4:5 des publications et des statuts) : bleu nuit et or comme l'application, la parole (et l'hébreu s'il est court), l'auteur,
// la source, et « TorahAxe » en pied. La mise en page (coupe des lignes, taille de police) est dans js/quoteImageCore.js ; ici, le dessin.
const QUOTE_IMG = { w: 1080, h: 1350, margin: 100, gold: '#d4a017', top: '#001a4b', bottom: '#00307a', cream: '#f6f1e3' };
// La couleur de l'app choisie (Réglages › Apparence › Couleur), lue dans css/style.css ; le bleu nuit si elle manque.
function appAccent(name, fallback) {
    try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch (e) { return fallback; }
}
const QUOTE_SERIF = "Georgia, 'Times New Roman', serif";
const QUOTE_HEB_FONT = "'Frank Ruhl Libre', 'SBL Hebrew', 'Times New Roman', serif";
const QUOTE_SANS = "Inter, -apple-system, 'Helvetica Neue', Arial, sans-serif";

function quoteDrawImage(c) {
    const W = QUOTE_IMG.w, H = QUOTE_IMG.h, M = QUOTE_IMG.margin, maxW = W - 2 * M;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const measureWith = (font) => (str, size) => { ctx.font = font(size); return ctx.measureText(str).width; };
    const quoteFont = size => 'italic ' + size + 'px ' + QUOTE_SERIF;
    const hebFont = size => size + 'px ' + QUOTE_HEB_FONT;
    const textFont = (weight) => size => weight + ' ' + size + 'px ' + QUOTE_SANS;

    // Le fond : dégradé bleu nuit, léger halo d'or en haut.
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, appAccent('--accent', QUOTE_IMG.top));
    bg.addColorStop(1, appAccent('--accent-2', QUOTE_IMG.bottom));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 700);
    glow.addColorStop(0, 'rgba(212,160,23,0.22)');
    glow.addColorStop(1, 'rgba(212,160,23,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Ce qu'il y a à écrire.
    let ref = c.sources && c.sources[0] ? c.sources[0].ref : '';
    if (ref.indexOf(c.auteur + ', ') === 0) ref = ref.slice(c.auteur.length + 2);   // « Rabbi X, Titre » : l'auteur est déjà écrit au-dessus
    const frText = quoteQuoted(c.fr);
    const hebText = c.he ? quoteHebrew(c) : '';
    const heb = hebText ? QuoteImageCore.layout(hebText, { maxSize: 52, minSize: 34, maxWidth: maxW, maxHeight: 130, ratio: 1.5 }, measureWith(hebFont)) : null;
    const hebShown = heb && heb.lines.length <= 2 ? heb : null;   // un hébreu long alourdirait la carte : il reste dans la fiche
    const author = QuoteImageCore.ellipsize(c.auteur, 40, maxW, measureWith(textFont('700')));
    const refText = QuoteImageCore.ellipsize(ref, 30, maxW, measureWith(textFont('400')));
    const attribH = 48 + 42 + (c.fidelite === 'resume' ? 42 : 0);
    const gap = 56;
    const areaTop = 190, areaBottom = H - 190;
    const hebH = hebShown ? hebShown.height + gap : 0;
    const quoteMaxH = (areaBottom - areaTop) - hebH - gap - attribH;
    const fr = QuoteImageCore.layout(frText, { maxSize: 74, minSize: 34, maxWidth: maxW, maxHeight: quoteMaxH, ratio: 1.38 }, measureWith(quoteFont));
    const total = hebH + fr.height + gap + attribH;
    let y = areaTop + Math.max(0, (areaBottom - areaTop - total) / 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const cx = W / 2;

    // Filet d'or en tête.
    ctx.fillStyle = QUOTE_IMG.gold;
    ctx.fillRect(cx - 60, 120, 120, 4);

    if (hebShown) {
        ctx.fillStyle = QUOTE_IMG.gold;
        ctx.font = hebFont(hebShown.size);
        ctx.direction = 'rtl';
        hebShown.lines.forEach((line, i) => ctx.fillText(line, cx, y + (i + 0.8) * hebShown.lineHeight));
        ctx.direction = 'ltr';
        y += hebShown.height + gap;
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = quoteFont(fr.size);
    fr.lines.forEach((line, i) => ctx.fillText(line, cx, y + (i + 0.8) * fr.lineHeight));
    y += fr.height + gap;

    ctx.fillStyle = QUOTE_IMG.gold;
    ctx.font = textFont('700')(40);
    ctx.fillText(author, cx, y + 38);
    ctx.fillStyle = 'rgba(246,241,227,0.8)';
    ctx.font = textFont('400')(30);
    ctx.fillText(refText, cx, y + 38 + 44);
    if (c.fidelite === 'resume') {
        ctx.fillStyle = 'rgba(246,241,227,0.6)';
        ctx.font = 'italic 400 26px ' + QUOTE_SANS;
        ctx.fillText(t('quote.resume_short'), cx, y + 38 + 44 + 40);
    }

    // Le pied : « TorahAxe », espacé.
    ctx.fillStyle = QUOTE_IMG.gold;
    ctx.font = textFont('700')(34);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
    ctx.fillText('TORAHAXE', cx, H - 100);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    return canvas;
}

let quoteImageBusy = false;
function quoteShareImage(c, btn, quiet) {   // quiet : un bouton-icône, dont on ne change pas le texte
    if (quoteImageBusy) return;
    quoteImageBusy = true;
    const label = btn.textContent;
    if (!quiet) btn.textContent = t('quote.image_busy');
    btn.disabled = true;
    const done = () => { quoteImageBusy = false; btn.disabled = false; btn.textContent = label; };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => null) : Promise.resolve();
    fonts.then(() => {
        const url = quoteDrawImage(c).toDataURL('image/png');
        const env = { capacitor: window.Capacitor, navigator: navigator, document: document, URL: URL, Blob: Blob, File: File, atob: window.atob.bind(window) };
        return QuoteImageCore.deliver(env, QuoteImageCore.fileName(c), url);
    }).then(state => {
        if (state === 'error' && typeof showToast === 'function') showToast(t('quote.image_error'));
    }, () => { if (typeof showToast === 'function') showToast(t('quote.image_error')); }).then(done, done);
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
        const orig = hEl('p', 'quote-original', '« ' + c.originale.texte + ' »');
        orig.lang = c.originale.langue;
        body.appendChild(orig);
    }
    const fr = hEl('p', 'quote-fr');
    appendLinkedText(fr, quoteQuoted(c.fr), 'screen-main');   // le verset cité s'ouvre dans le Tanakh (la fiche est un voile cliquable, que l'analyse automatique des liens ignore)
    let fromList = false;
    fr.addEventListener('click', ev => { if (ev.target.closest('.cmd-link')) { fromList = quoteFromList; quoteCloseSheet(true); } }, true);   // la fiche se ferme avant l'ouverture du lecteur…
    fr.addEventListener('click', ev => {   // … et le retour du lecteur la rouvre (le lien a déjà ouvert l'outil : l'action est posée après)
        if (!ev.target.closest('.cmd-link')) return;
        const tool = ['tanakh', 'talmud', 'michna'].find(id => toolReturns[id] === 'screen-main' && !document.getElementById(TOOL_SCREENS[id]).classList.contains('hidden'));
        if (tool) toolReturnActions[tool] = () => { quoteFromList = fromList; quoteBuildSheet(c); openModal('modal-quote'); const box = document.querySelector('#modal-quote .modal-content'); if (box) box.scrollTop = 0; };
    });
    body.appendChild(fr);
    if (c.fidelite === 'resume') body.appendChild(hEl('p', 'quote-note', t('quote.resume_note')));
    body.appendChild(quoteSection(t('quote.context'), c.contexte));
    body.appendChild(quoteSection(t('quote.explanation'), c.explication));
    const src = hEl('section', 'quote-section');
    src.appendChild(hEl('h3', 'quote-section-title', t('quote.sources')));
    const list = hEl('ul', 'quote-sources');
    c.sources.forEach(s => {
        const li = hEl('li');
        const law = !s.open && CommandmentsCore.parseChoulhan(s.law || s.ref).find(x => x.type === 'choulhan');   // le Choul'han Aroukh ou le Rema : le siman, dans l'application
        if (s.open || law) {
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
    const shareImg = hButton('quote-share quote-share-image', () => quoteShareImage(c, shareImg));
    shareImg.textContent = t('quote.share_image');
    body.appendChild(shareImg);
    body.appendChild(quoteFavLink());
}

function quoteSetTitle(text) {
    const h = document.getElementById('quote-title');
    if (h) h.textContent = text;
}

// Le cœur : met la citation en favori ou la retire (en demandant avant si une note est écrite : elle serait perdue).
function quoteHeart(c) {
    const b = hButton('quote-heart', () => {
        if (!quoteFavToggle(c)) return;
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

// Met la citation en favori ou la retire (en demandant avant si une note est écrite : elle serait perdue). Rend false si l'on a renoncé.
function quoteFavToggle(c) {
    if (quoteNoteFlush) quoteNoteFlush();   // une note en cours de frappe compte avant de décider
    const st = quoteFavGet();
    const on = QuoteFavoritesCore.has(st, c.id);
    if (on && QuoteFavoritesCore.noteOf(st, c.id) && !window.confirm(t('quote.fav_remove_confirm'))) return false;
    quoteFavSet(QuoteFavoritesCore.toggle(quoteFavGet(), c.id, new Date().toISOString()));
    return true;
}

// Ouvre la fiche d'une citation d'après son identifiant (toucher une notification de citation, js/app/home.js).
function quoteOpenById(id) {
    quoteLoad().then(list => {
        const c = list && list.find(x => x.id === id);
        if (c) quoteOpenSheet(c, null);
    });
}

// Ouvre directement la liste des favoris (depuis le fil de citations).
function quoteOpenFavorites() {
    quoteOpener = document.activeElement;
    quoteFromList = false;
    openModal('modal-quote');
    quoteShowList();
}

// « Vos notes » : un champ libre, enregistré tout seul (une note sur une citation la met en favori).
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
            b.appendChild(hEl('span', 'quote-fav-text', quoteQuoted(r.citation.fr)));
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
    if (typeof quoteFeedSync === 'function') quoteFeedSync();   // le fil derrière la fiche reprend les favoris à jour
    if (!skipFocus && quoteOpener && document.contains(quoteOpener) && quoteOpener.focus) quoteOpener.focus({ preventScroll: true });
    quoteOpener = null;
}

document.addEventListener('keydown', ev => {
    const modal = document.getElementById('modal-quote');
    if (ev.key === 'Escape' && modal && !modal.classList.contains('hidden')) { ev.preventDefault(); quoteCloseSheet(); }
});
