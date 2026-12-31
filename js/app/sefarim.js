// =========================================================================
// === LA BIBLIOTHÈQUE (écran : les rayons, un livre et son sommaire, la lecture, la leçon du Tanya) ===
// =========================================================================
// Tous les textes intégraux de l'application, rangés par rayon (js/sefarimCore.js : SHELVES) : le Tanakh, la Michna et le Talmud (ils ont leur propre écran),
// puis les livres d'étude en hébreu (Tanya, Michné Torah, 'Hovot Halevavot…), importés de Sefaria par scripts/build_sefarim.js (licences vérifiées,
// crédit affiché sous chaque livre). Règles : js/sefarimCore.js (testé). Les plans d'étude (« étudier ce livre en un an ») : js/app/plans.js.
// Vues : l'étagère (recherche, rayons, mes plans), un livre (son sommaire), la lecture (un chapitre, ou une part : leçon du jour, part d'un plan).
// Tout passe par textContent, jamais par du HTML.

let sefIndex = null;
let sefIndexPromise = null;
const sefFiles = {};   // « tanya/p4 » → promesse du fichier
let sefLastError = null;   // le dernier échec de lecture (app allégée : un texte du pack de la Bibliothèque à télécharger)
// view : 'shelf' | 'book' | 'read' ; read : { part, chapter } (un chapitre) ou { from, to, title, planId } (une part, en rangs depuis le début du livre).
// shelf : le rayon affiché ('all', un rayon de SefarimCore.SHELVES, ou 'plans') ; query : la recherche ; shelfTop : où l'on était sur l'étagère.
const sefState = { view: 'shelf', book: null, read: null, open: {}, token: 0, shelf: 'all', query: '', shelfTop: 0 };

// Les couleurs des couvertures (le dos du livre sur l'étagère) ; « @… » : les textes qui ont leur propre écran.
const SEF_COLORS = { tanya: '#2f6b4f', rambam: '#7a4a1e', hovot: '#3f3f8f', messilat: '#6b3a6b', 'chaare-techouva': '#2d5a7b', orhot: '#5a6b2f',
    hinoukh: '#8a3b2e', kitsour: '#35505f', kouzari: '#6b5a2f', nefesh: '#4b3a6b', tomer: '#2f6b6b', 'chemona-perakim': '#5f4b35', 'iggeret-haramban': '#4f5f2f', moharan: '#7a3550', zohar: '#3a2f6b', rabba: '#8a4b2e', tanhouma: '#2f5f7a', 'tanhouma-buber': '#5a4a7a', yerouchalmi: '#8a6a2a', 'hafets-haim': '#2f4a6b', ittur: '#5a1f2a',
    '@tanakh': '#5a3590', '@michna': '#9b2c48', '@talmud': '#7d2038', '@avot': '#5f6b2f' };
// Sous la couverture : l'auteur, en nom d'usage (la fiche du livre donne le nom complet).
const SEF_BY = { tanya: tx('Admour Hazaken'), rambam: tx('Rambam'), hovot: tx('Rabbénou Ba’hya'), messilat: tx('Ram’hal'), 'chaare-techouva': tx('Rabbénou Yona'),
    orhot: tx('Anonyme, XVe siècle'), hinoukh: tx('Attribué à R. Aharon HaLévi'), kitsour: 'R. Chlomo Ganzfried', kouzari: tx('R. Yehouda HaLévi'),
    nefesh: tx('R. ’Haïm de Volozhin'), tomer: tx('Ramak'), 'chemona-perakim': tx('Rambam'), 'iggeret-haramban': tx('Ramban'), moharan: tx('Rabbi Na’hman de Breslev'), zohar: tx('Rabbi Chimon bar Yo’haï'), rabba: tx('Anonymes, Terre d’Israël'), tanhouma: tx('École de Rabbi Tan’houma'), 'tanhouma-buber': tx('Éd. Salomon Buber, 1885'), yerouchalmi: tx('39 traités, avec le français'), 'hafets-haim': tx('R. Israël Méïr de Radin'), ittur: tx('R. Yits’hak de Marseille') };
// La traduction française d'un livre qui en a une (book.translation : data/sefarim/<livre>/fr-<partie>.json) : affichée sous chaque passage, si on le veut.
const SEF_FR_KEY = 'sefarimFr';
function sefWantsFr() { try { return localStorage.getItem(SEF_FR_KEY) !== '0'; } catch (e) { return true; } }
// Un titre plus court sous la couverture.
const SEF_SHORT = { rambam: tx('Michné Torah') };

function sefEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}
function sefHebrew(tag, cls, text) {
    const el = sefEl(tag, cls, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}
function sefButton(cls, text, onclick) {
    const b = sefEl('button', cls, text);
    b.type = 'button';
    b.onclick = onclick;
    return b;
}

function sefLoadIndex() {
    if (!sefIndexPromise) {
        sefIndexPromise = fetch('data/sefarim/index.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            sefIndex = json && Array.isArray(json.books) ? json : null;
            if (!sefIndex) sefIndexPromise = null;
            // Titres, descriptions, auteurs et parties : en anglais quand l'application est en anglais.
            if (sefIndex && UI_LANG !== LanguageCore.BASE) translateGameData('sefarim', sefIndex.books, ['fr', 'desc', 'author']);
            return sefIndex;
        });
    }
    return sefIndexPromise;
}
function sefFetch(rel) {
    if (!sefFiles[rel]) {
        sefFiles[rel] = fetch('data/sefarim/' + rel + '.json').then(r => (r.ok ? r.json() : null)).catch(e => { sefLastError = e; return null; }).then(json => {
            if (!json) delete sefFiles[rel];
            return json;
        });
    }
    return sefFiles[rel];
}
function sefBook(id) { return sefIndex ? SefarimCore.find(sefIndex, id) : null; }

function toolSefarimInit() {
    if (typeof packOffer === 'function') packOffer('tool-sef-msg', 'bibliotheque');
    // Une ouverture demandée par un autre écran (la carte d'un plan sur l'accueil) a déjà rempli sefState.
    if (!sefState.pending) { sefState.view = 'shelf'; sefState.book = null; sefState.read = null; sefState.shelf = 'all'; sefState.query = ''; sefState.shelfTop = 0; }
    sefState.pending = false;
    const tanya = sefState.pendingTanya;
    sefState.pendingTanya = false;
    sefLoadIndex().then(index => {
        if (!index) { sefMessage(t('sefarim.unavailable')); return; }
        sefRender();
        if (tanya) sefOpenTanyaToday(sefFromWheel());
    });
}

// Ouvre la Bibliothèque sur un rayon (les cartes de l'onglet Étude) : 'all', un rayon de SefarimCore.SHELVES, ou 'plans'.
function sefOpenShelf(shelf, back) {
    sefState.view = 'shelf';
    sefState.book = null;
    sefState.read = null;
    sefState.shelf = shelf || 'all';
    sefState.query = '';
    sefState.shelfTop = 0;
    sefState.pending = true;
    openTool('sefarim', back || 'screen-main');
}
// Ouvre un chapitre d'un livre (« Reprendre »).
// `para` (facultatif) : le rang (depuis 0) du paragraphe à montrer dans le chapitre, qui défile jusqu'à lui et s'allume un instant.
function sefOpenChapter(bookId, part, chapter, back, para) {
    sefState.view = 'read';
    sefState.book = bookId;
    sefState.read = { part: part, chapter: chapter, para: Number.isInteger(para) && para >= 0 ? para : undefined };
    sefState.pending = true;
    openTool('sefarim', back || 'screen-main');
}
// Ouvre la leçon de Tanya du jour (carte « Tanya du jour » de l'onglet Étude). Le retour mène au sommaire du Tanya, ou au jeu si l'on vient de la roue de l'année.
function sefOpenTanya(back) {
    sefState.view = 'book';
    sefState.book = 'tanya';
    sefState.read = null;
    sefState.pending = true;
    sefState.pendingTanya = true;
    openTool('sefarim', back || 'screen-main');
}

// Ouvre un livre à une part (rangs [from, to[), depuis l'accueil ou depuis un plan.
function sefOpenRange(bookId, from, to, title, planId, back) {
    sefState.view = 'read';
    sefState.book = bookId;
    sefState.read = { from: from, to: to, title: title, planId: planId || null };
    sefState.pending = true;
    openTool('sefarim', back || 'screen-main');
}
function sefOpenBook(bookId, back) {
    sefState.view = 'book';
    sefState.book = bookId;
    sefState.read = null;
    sefState.pending = true;
    openTool('sefarim', back || 'screen-main');
}

function sefMessage(text) {
    const body = toolEl('sef-body');
    toolClear(body);
    toolClear(toolEl('sef-bar'));
    body.appendChild(sefEl('p', 'tool-small', text));
}

// Un texte n'a pas pu être chargé : dans l'app allégée, on propose de télécharger le pack puis on redessine.
function sefUnavailable(retry) {
    sefMessage(t('sefarim.unavailable'));
    if (typeof packShowError === 'function') packShowError(toolEl('sef-body').firstChild, sefLastError, t('sefarim.unavailable'), retry);
}

function sefTop() { const s = document.getElementById('screen-tool-sefarim'); if (s) s.scrollTop = 0; }

function sefGo(view, patch) {
    const screen = document.getElementById('screen-tool-sefarim');
    if (sefState.view === 'shelf' && screen) sefState.shelfTop = screen.scrollTop;
    sefState.view = view;
    Object.assign(sefState, patch || {});
    sefRender();
    // De retour sur l'étagère, on la retrouve là où on l'avait laissée.
    if (view === 'shelf' && screen) screen.scrollTop = sefState.shelfTop || 0;
    else sefTop();
}

// Le bouton « Retour » de l'écran : remonte d'une vue (lecture → livre → étagère), puis quitte.
// Venu du 770, dans « La roue de l'année » : le retour ramène au jeu, sans passer par le sommaire ni par la bibliothèque.
function sefFromWheel() { return toolReturns.sefarim === 'screen-yearwheel'; }
function sefBack() {
    if (sefState.view === 'plan') { plansSetupBack(); return; }
    if (sefState.view === 'read' && sefState.read && sefState.read.planId) { sefGo('shelf'); return; }
    if (sefState.view === 'read' && sefState.read && sefState.read.direct) { toolBack('sefarim'); return; }
    if (sefState.view === 'read') { sefGo('book'); return; }
    if (sefState.view === 'book' && !sefFromWheel()) { sefGo('shelf'); return; }
    toolBack('sefarim');
}

function sefRender() {
    const title = toolEl('sef-title');
    const book = sefBook(sefState.book);
    toolClear(toolEl('sef-bar'));
    const intro = document.querySelector('#screen-tool-sefarim .modes-header-subtitle');
    if (intro) intro.hidden = sefState.view !== 'shelf';
    if (sefState.view === 'plan') { if (typeof plansDrawSetup === 'function') plansDrawSetup(); return; }
    if (sefState.view !== 'shelf' && !book) sefState.view = 'shelf';
    if (title) title.textContent = sefState.view === 'shelf' ? t('sefarim.title') : book.fr;
    if (sefState.view === 'book') sefDrawBook(book);
    else if (sefState.view === 'read') sefDrawRead(book);
    else sefDrawShelf();
    if (typeof readerApplySize === 'function') readerApplySize();
}

// --- L'étagère : la recherche, les rayons et mes plans -------------------------------------------------------------------
function sefCover(book) {
    const cover = sefEl('span', 'sef-cover');
    cover.style.setProperty('--sef-color', SEF_COLORS[book.id] || '#3a4a6b');
    cover.setAttribute('aria-hidden', 'true');
    cover.appendChild(sefHebrew('span', 'sef-cover-title', book.he));
    return cover;
}

// Les textes qui ont leur propre écran : { he, fr, by, kw, open }.
function sefLink(id) {
    const back = 'screen-tool-sefarim';
    const entry = (key) => (typeof HOME_ENTRIES !== 'undefined' && HOME_ENTRIES[key]) || {};
    const tool = (key, name) => ({ he: entry(key).he || '', fr: t('sefarim.link_' + name), by: t('sefarim.link_' + name + '_by'), kw: entry(key).kw || '', open: () => openTool(key, back) });
    switch (id) {
        case '@tanakh': return tool('tanakh', 'tanakh');
        case '@michna': return tool('michna', 'michna');
        case '@talmud': return tool('talmud', 'talmud');
        case '@avot': return { he: 'אבות', fr: t('sefarim.avot'), by: t('sefarim.link_avot_by'), kw: tx('avot pirke pirké maximes peres pères ethique ethique des peres'), open: () => michnaOpenAt('avot', 1, 0, back) };
        default: return null;
    }
}

// Un élément d'un rayon : { id, he, fr, by, fields (pour la recherche), open }, ou null (texte inconnu).
function sefItem(id) {
    if (id.charAt(0) === '@') {
        const l = sefLink(id);
        if (!l || (id === '@avot' && typeof michnaOpenAt !== 'function')) return null;
        return { id: id, he: l.he, fr: l.fr, by: l.by, fields: [l.fr, l.he, l.by, l.kw], open: l.open };
    }
    const book = sefBook(id);
    if (!book) return null;
    const by = SEF_BY[id] || String(book.author).split(',')[0];
    return { id: id, he: book.he, fr: SEF_SHORT[id] || book.fr, by: by, fields: [book.fr, book.he, book.author, book.desc, by],
        open: () => sefGo('book', { book: id, read: null }) };
}

function sefTile(item) {
    const b = sefButton('sef-tile', '', item.open);
    // Un livre de la Bibliothèque (pas un lecteur à part : Tanakh, Michna…) : l'appui long l'ajoute aux raccourcis (js/app/shortcuts.js).
    if (item.id.charAt(0) !== '@') b.dataset.sc = JSON.stringify({ k: 'sefarim:b:' + item.id, fr: item.fr, he: item.he });
    b.appendChild(sefCover(item));
    b.appendChild(sefEl('span', 'sef-tile-name', item.fr));
    b.appendChild(sefEl('span', 'sef-tile-by', item.by));
    b.setAttribute('aria-label', item.fr + ', ' + item.by);
    return b;
}

function sefShelfName(id) { return t('sefarim.shelf_' + id); }

function sefDrawShelf() {
    const body = toolEl('sef-body');
    toolClear(body);
    // La recherche : on ne redessine que la liste en dessous, pour garder le clavier ouvert.
    const wrap = sefEl('div', 'search-bar-wrap sef-search');
    const bar = sefEl('div', 'search-bar');
    bar.appendChild(sefEl('span', 'search-bar-icon', '🔍'));
    const input = sefEl('input', 'search-bar-input');
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = t('sefarim.search');
    input.setAttribute('aria-label', t('sefarim.search'));
    input.value = sefState.query;
    bar.appendChild(input);
    wrap.appendChild(bar);
    // « Tout » : tous les rayons à la suite (à droite de la recherche). Allumé quand aucun rayon n'est choisi.
    const all = sefButton('sef-chip sef-all', t('sefarim.shelf_all'), () => {
        sefState.shelf = 'all';
        sefState.query = '';
        input.value = '';
        sefDrawShelfList(list);
    });
    wrap.appendChild(all);
    body.appendChild(wrap);
    const list = sefEl('div', 'sef-shelves');
    body.appendChild(list);
    input.oninput = () => { sefState.query = input.value; sefDrawShelfList(list); };
    sefDrawShelfList(list);
}

function sefDrawShelfList(list) {
    toolClear(list);
    const query = sefState.query.trim();
    const hasPlans = typeof plansAll === 'function' && plansAll().length > 0;
    if (sefState.shelf === 'plans' && typeof plansAll !== 'function') sefState.shelf = 'all';
    const shelves = SefarimCore.shelves(sefIndex);
    if (sefState.shelf !== 'all' && sefState.shelf !== 'plans' && !shelves.some(sh => sh.id === sefState.shelf)) sefState.shelf = 'all';
    // Pendant une recherche, on cherche dans toute la bibliothèque.
    const current = query ? 'all' : sefState.shelf;

    // Les rayons, en pastilles : « Tout », chaque rayon, « Mes plans ».
    const chips = sefEl('div', 'sef-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('sefarim.shelves_aria'));
    const ids = shelves.map(sh => sh.id);
    if (typeof plansAll === 'function') ids.push('plans');
    ids.forEach(id => {
        const on = id === current;
        const c = sefButton('sef-chip' + (on ? ' is-on' : ''), id === 'plans' ? t('plans.mine') : sefShelfName(id), () => {
            sefState.shelf = id;
            sefState.query = '';
            const input = document.querySelector('#sef-body .sef-search input');
            if (input) input.value = '';
            sefDrawShelfList(list);
        });
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        chips.appendChild(c);
    });
    list.appendChild(chips);
    // Sur iPhone, les pastilles défilent de côté : on amène la pastille choisie en vue.
    const active = chips.querySelector('.is-on');
    if (active && active !== chips.firstChild) requestAnimationFrame(() => { chips.scrollLeft = Math.max(0, active.offsetLeft - chips.offsetLeft - 16); });

    // Le prochain siyoum du monde (Rambam, Téhilim, Daf Yomi…) : un bandeau qui ouvre « Ma progression ».
    if (!query && current === 'all' && typeof homeSiyoumBanner === 'function') homeSiyoumBanner(list, 'screen-tool-sefarim');

    // Mes plans d'étude, en tête (ou seuls, avec le rayon « Mes plans »).
    if (!query && (current === 'all' || current === 'plans') && typeof plansDrawList === 'function') plansDrawList(list);
    if (current === 'plans') {
        if (!hasPlans) list.appendChild(sefEl('p', 'tool-small', t('sefarim.plans_none')));
        if (typeof plansOpenSetup === 'function') list.appendChild(sefButton('action-btn-wide', t('plans.new'), () => plansOpenSetup(null)));
        return;
    }

    let found = 0;
    shelves.filter(sh => current === 'all' || sh.id === current).forEach(sh => {
        const items = sh.items.map(sefItem).filter(it => it && SefarimCore.matches(it.fields, query));
        if (!items.length) return;
        found += items.length;
        const head = sefEl('div', 'sef-shelf-head');
        head.dataset.shelf = sh.id;
        head.appendChild(sefEl('h3', '', sefShelfName(sh.id)));
        head.appendChild(sefHebrew('span', 'sef-shelf-he', sh.he));
        const unit = sh.id === 'textes' ? 'texts' : 'many';
        head.appendChild(sefEl('small', '', t(items.length > 1 ? 'sefarim.count_' + unit : 'sefarim.count_one', { n: items.length })));
        list.appendChild(head);
        const grid = sefEl('div', 'sef-grid');
        items.forEach(it => grid.appendChild(sefTile(it)));
        list.appendChild(grid);
        // Le Choul'han Aroukh complet (avec le Rema et la Michna Broura) a son propre écran : un bouton sous les livres de la Halakha.
        if (sh.id === 'halakha' && !query) list.appendChild(sefButton('action-btn-wide', t('sefarim.choulhan_btn'), () => openTool('choulhan', 'screen-tool-sefarim')));
    });
    if (!found) {
        list.appendChild(sefEl('p', 'tool-small', t('sefarim.search_none', { q: query })));
        return;
    }
    if (current === 'all' && !query) {
        list.appendChild(sefEl('p', 'tool-small', t('sefarim.shelf_note')));
    }
}

// Les couleurs des dos de livres d'un rayon (les cartes de l'onglet Étude) : `n` couleurs, répétées s'il y a moins de livres.
function sefShelfColors(shelf, n) {
    const ids = shelf === 'all'
        ? ['tanya', 'rambam', 'hovot', 'messilat', 'moharan', 'chaare-techouva', 'hinoukh', 'kitsour', 'kouzari', 'nefesh']
        : ((SefarimCore.SHELVES.find(sh => sh.id === shelf) || {}).items || []);
    const colors = ids.map(id => SEF_COLORS[id]).filter(Boolean);
    if (!colors.length) return [];
    const out = [];
    for (let i = 0; i < (n || colors.length); i++) out.push(colors[i % colors.length]);
    return out;
}

// --- Un livre : son sommaire --------------------------------------------------------------------------------------------
function sefChapterLabel(part, c) {
    if (!part.unit) return '';
    return t('sefarim.unit_' + part.unit, { n: c + 1 });
}

function sefDrawBook(book) {
    const body = toolEl('sef-body');
    toolClear(body);
    const head = sefEl('div', 'sef-book-head');
    head.appendChild(sefCover(book));
    const text = sefEl('div', 'sef-book-text');
    text.appendChild(sefHebrew('p', 'sef-book-he', book.he));
    text.appendChild(sefEl('p', 'sef-book-author', book.author));
    text.appendChild(sefEl('p', 'tool-small', book.desc));
    head.appendChild(text);
    body.appendChild(head);

    const actions = sefEl('div', 'sef-actions');
    if (typeof plansOpenSetup === 'function') actions.appendChild(sefButton('settings-link-btn sef-action', t('plans.study_daily'), () => plansOpenSetup({ kind: 'sefer', id: book.id })));
    if (book.id === 'tanya') actions.appendChild(sefButton('settings-link-btn sef-action', t('sefarim.tanya_today'), () => sefOpenTanyaToday()));
    body.appendChild(actions);

    // Le sommaire : les groupes (portes, livres du Michné Torah…), dépliables ; dans chacun, ses parties et leurs chapitres.
    // Dans l'ordre du livre : une partie hors groupe s'affiche telle quelle, un groupe à la place de sa première partie.
    const toc = sefEl('div', 'sef-toc');
    const made = {};
    book.parts.forEach((p, pi) => {
        const g = p.group >= 0 ? book.groups[p.group] : null;
        if (!g) { toc.appendChild(sefPart(book, pi)); return; }
        if (made[p.group]) { made[p.group].appendChild(sefPart(book, pi)); return; }
        const det = sefEl('details', 'sef-group');
        const key = book.id + ':' + p.group;
        det.open = !!sefState.open[key];
        det.ontoggle = () => { sefState.open[key] = det.open; };
        const sum = sefEl('summary', '', g.fr);
        if (g.he) sum.appendChild(sefHebrew('span', 'sef-he-small', g.he));
        det.appendChild(sum);
        det.appendChild(sefPart(book, pi));
        made[p.group] = det;
        toc.appendChild(det);
    });
    body.appendChild(toc);
    sefCredits(body, book);
}

function sefPart(book, pi) {
    const part = book.parts[pi];
    const box = sefEl('div', 'sef-part');
    const group = part.group >= 0 ? book.groups[part.group] : null;
    const same = group && group.fr === part.fr;
    const name = sefEl('p', 'sef-part-name', same ? t('sefarim.chapters') : part.fr);
    if (!same && part.he && part.he !== book.he) name.appendChild(sefHebrew('span', 'sef-he-small', part.he));
    if (part.chapters.length === 1) {
        const b = sefButton('sef-part-open', '', () => sefGo('read', { read: { part: pi, chapter: 0 } }));
        b.appendChild(name);
        b.appendChild(sefEl('span', 'sef-row-arrow', '›'));
        box.appendChild(b);
        return box;
    }
    box.appendChild(name);
    const grid = sefEl('div', 'sef-chapters');
    part.chapters.forEach((n, c) => {
        if (!n) return;
        const b = sefButton('sef-chapter', String(c + 1), () => sefGo('read', { read: { part: pi, chapter: c } }));
        b.setAttribute('aria-label', sefChapterLabel(part, c) || String(c + 1));
        grid.appendChild(b);
    });
    box.appendChild(grid);
    return box;
}

function sefCredits(body, book) {
    const list = book.sources && book.sources.length ? book.sources : [book.source];
    const text = list.map(s => s.name + ' (' + sefLicense(s.license) + ')').join(' ; ');
    // Un livre qui ne vient pas de Sefaria (book.credit) a sa propre mention.
    const line = book.credit === 'dicta'
        ? t('sefarim.credits_dicta', { source: book.source.name, license: sefLicense(book.source.license) + ' 4.0, creativecommons.org/licenses/by-sa/4.0' })
        : t(book.translation ? 'sefarim.credits_fr' : 'sefarim.credits', { source: text });
    body.appendChild(sefEl('p', 'tool-small sef-credits', line));
}
function sefLicense(l) {
    return l === 'Public Domain' ? t('sefarim.license_pd') : l === 'CC0' ? t('sefarim.license_cc0') : l === 'unknown' ? t('sefarim.license_unknown') : l;
}

// --- La lecture -----------------------------------------------------------------------------------------------------------
function sefOpenTanyaToday(direct) {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    const now = new Date();
    const fixed = home ? home.fixed : CalendarYearCore.gregorianToFixed(now.getFullYear(), now.getMonth() + 1, now.getDate());
    sefFetch('tanya/daily').then(daily => {
        const book = sefBook('tanya');
        const lesson = daily && book ? SefarimCore.tanyaLesson(daily, sefHebrewDate(fixed)) : null;
        if (!lesson) { sefMessage(t('sefarim.tanya_none')); return; }
        const from = SefarimCore.rankOf(book, lesson.from);
        const to = lesson.to ? SefarimCore.rankOf(book, lesson.to) : SefarimCore.total(book);
        sefGo('read', { read: { from: from, to: to, title: t('sefarim.tanya_today'), direct: !!direct } });
    });
}

// La date hébraïque d'un jour fixe, pour la leçon du Tanya : { month, day, leap, monthDays }. Le cycle va du 19 Kislev au 18 Kislev suivant :
// `leap` dit si l'année où il a commencé (celle de son Adar) est embolismique.
function sefHebrewDate(fixed) {
    const H = HebrewCalendarCore;
    const h = H.hebrewFromFixed(fixed);
    const month = (H.monthsOf(h.year).find(m => m.id === h.month) || {}).days || 30;
    const started = fixed >= H.hebrewToGregorian(h.year, 'Kislev', 19).fixed ? h.year : h.year - 1;
    return { month: h.month, day: h.day, leap: H.leap(started), monthDays: month };
}

function sefDrawRead(book) {
    const body = toolEl('sef-body');
    const r = sefState.read;
    if (!r) { sefGo('book'); return; }
    // Un chapitre gardé (« Reprendre ») qui n'existe plus dans le livre : son sommaire.
    if (r.from === undefined && !(book.parts[r.part] && r.chapter >= 0 && r.chapter < book.parts[r.part].chapters.length)) { sefGo('book', { read: null }); return; }
    // Les morceaux à lire : un chapitre, ou les chapitres d'une part.
    const slices = r.from !== undefined
        ? SefarimCore.slices(book, r.from, r.to)
        : [{ part: r.part, chapter: r.chapter, from: 0, to: book.parts[r.part].chapters[r.chapter] }];
    const parts = [...new Set(slices.map(s => s.part))];
    const token = ++sefState.token;
    toolClear(body);
    body.appendChild(sefEl('p', 'tool-small', t('sefarim.loading')));
    const withFr = !!book.translation && sefWantsFr();
    const names = parts.map(pi => book.id + '/' + book.parts[pi].id);
    if (withFr) parts.forEach(pi => names.push(book.id + '/fr-' + book.parts[pi].id));
    // Les notes de l'auteur ('Hafets 'Haïm) : un fichier par partie qui en a.
    const noted = parts.filter(pi => book.parts[pi].notes);
    const notesAt = names.length;
    noted.forEach(pi => names.push(book.id + '/notes-' + book.parts[pi].id));
    Promise.all(names.map(sefFetch)).then(files => {
        if (token !== sefState.token) return;
        if (files.some(f => !f)) { sefUnavailable(() => sefDrawRead(book)); return; }
        const byPart = {};
        const frByPart = {};
        parts.forEach((pi, k) => { byPart[pi] = files[k]; if (withFr) frByPart[pi] = files[parts.length + k]; });
        const notesByPart = {};
        noted.forEach((pi, k) => { notesByPart[pi] = files[notesAt + k]; });
        toolClear(body);
        sefReadHeader(body, book, r, slices);
        if (book.translation) body.appendChild(sefFrSwitch(book, withFr));
        if (noted.length) body.appendChild(sefNotesSwitch(body));
        const card = sefEl('article', 'chem-card sef-card');
        let lastPart = -1;
        slices.forEach(s => {
            const part = book.parts[s.part];
            const label = sefChapterLabel(part, s.chapter);
            if (r.from !== undefined || s.part !== lastPart) {
                const h = sefEl('h3', 'sef-chapter-title', s.part !== lastPart || !label ? part.fr + (label ? ' · ' + label : '') : label);
                card.appendChild(h);
            }
            lastPart = s.part;
            const paras = (byPart[s.part].chapters[s.chapter] || []).slice(s.from, s.to);
            const heads = ((byPart[s.part].heads || [])[s.chapter]) || [];
            const trans = frByPart[s.part] ? frByPart[s.part].chapters[s.chapter] || [] : [];
            const notes = notesByPart[s.part] ? notesByPart[s.part].chapters[s.chapter] || [] : [];
            paras.forEach((text, i) => {
                if (!text) return;
                const halakha = heads.lastIndexOf(s.from + i);
                if (halakha >= 0) card.appendChild(sefEl('h4', 'sef-halakha', t('sefarim.halakha', { n: halakha + 1 })));
                const block = sefEl('section', 'sef-para');
                block.dataset.n = String(s.from + i);
                block.appendChild(sefEl('span', 'chem-seif-n', String(s.from + i + 1)));
                block.appendChild(sefText(text));
                if (trans[s.from + i]) block.appendChild(sefEl('p', 'tanakh-fr sef-fr', trans[s.from + i]));
                const under = notes[s.from + i];
                if (under && under.length) sefNotes(block, under);
                card.appendChild(block);
            });
        });
        body.appendChild(card);
        sefShowPara(body, r);
        sefMarkStudy(book, slices[0]);
        if (r.planId && typeof plansDoneButton === 'function') plansDoneButton(body, r.planId, r);
        sefCredits(body, book);
        sefReadBar(book, r);
        if (typeof readerApplySize === 'function') readerApplySize();
    });
}

// Le passage en hébreu ; « ⟦2a⟧ » (Talmud de Jérusalem) devient le petit repère d'une page de l'édition de Vilna.
function sefText(text) {
    const el = sefHebrew('p', 'chem-he', '');
    text.split(/⟦([^⟧]*)⟧/).forEach((piece, i) => {
        if (!piece) return;
        if (i % 2 === 0) { el.appendChild(document.createTextNode(piece)); return; }
        const mark = sefEl('span', 'sef-daf', '[' + piece + ']');
        mark.dir = 'ltr';
        el.appendChild(mark);
    });
    return el;
}

// Les notes du Beér Mayim 'Haïm, comme la Michna Broura du Choul'han Aroukh : une ligne à déplier sous le texte, et un interrupteur
// pour les ouvrir toutes (fermées par défaut ; le choix est gardé).
const SEF_NOTES_KEY = 'sefarimNotes';
function sefWantsNotes() { try { return localStorage.getItem(SEF_NOTES_KEY) === '1'; } catch (e) { return false; } }
function sefNotesSwitch(body) {
    const list = uiList('sef-notes-options');
    list.appendChild(uiSwitchRow({ title: t('sefarim.notes_open'), checked: sefWantsNotes(), onChange: on => {
        try { localStorage.setItem(SEF_NOTES_KEY, on ? '1' : '0'); } catch (e) {}
        body.querySelectorAll('.sef-notes').forEach(box => chlSetMb(box, on));
    } }));
    return list;
}
function sefNotes(block, notes) {
    const box = sefEl('div', 'chl-mb sef-notes');
    notes.forEach(text => box.appendChild(sefHebrew('p', 'chem-he chl-mb-text', text)));
    const btn = sefButton('chl-mb-btn', '', () => chlSetMb(box, box.hidden));
    btn.appendChild(sefEl('b', '', t('sefarim.notes_name')));
    btn.appendChild(sefEl('small', '', t(notes.length > 1 ? 'choulhan.mb_count' : 'choulhan.mb_count_one', { n: notes.length })));
    box._btn = btn;
    block.appendChild(btn);
    block.appendChild(box);
    chlSetMb(box, sefWantsNotes());
}

// Ouvre un livre au chapitre d'une partie désignée par sa clé (« lh3 » : lachon hara, klal 3) ; « Retour » ramène à l'écran d'où l'on vient.
function sefOpenChapter(bookId, key, chapter, back) {
    sefLoadIndex().then(() => {
        const book = sefBook(bookId);
        if (!book) { sefOpenBook(bookId, back); return; }
        const part = book.parts.findIndex(p => p.key === key);
        if (part < 0 || !book.parts[part].chapters[chapter]) { sefOpenBook(bookId, back); return; }
        sefState.view = 'read';
        sefState.book = bookId;
        sefState.read = { part: part, chapter: chapter, direct: true };
        sefState.pending = true;
        openTool('sefarim', back || 'screen-main');
    });
}

function sefFrSwitch(book, checked) {
    const label = sefEl('label', 'dict-toggle reader-switch sef-fr-switch');
    const input = sefEl('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.onchange = () => {
        try { localStorage.setItem(SEF_FR_KEY, input.checked ? '1' : '0'); } catch (e) {}
        sefDrawRead(book);
    };
    label.appendChild(input);
    label.appendChild(sefEl('span', 'reader-row-text', t('sefarim.translation')));
    return label;
}

// Le paragraphe demandé par un lien (Zohar III 103b, Rambam 5:5…) : on défile jusqu'à lui et il s'allume un instant, une seule fois.
function sefShowPara(body, r) {
    if (r.para === undefined) return;
    const block = body.querySelector('.sef-para[data-n="' + r.para + '"]');
    r.para = undefined;
    if (!block) return;
    block.scrollIntoView({ block: 'center' });
    block.classList.add('is-flash');
    setTimeout(() => block.classList.remove('is-flash'), 2500);
}

// « Reprendre » (onglet Étude) : le chapitre qu'on vient d'ouvrir, et où il se trouve dans le livre.
function sefMarkStudy(book, first) {
    if (!first || typeof homeStudyMark !== 'function') return;
    const part = book.parts[first.part];
    const label = sefChapterLabel(part, first.chapter);
    // Le nom de la partie, s'il aide : plusieurs parties à chapitres (Tanya, Michné Torah…), ou une partie sans chapitres (une introduction).
    // « Messilat Yecharim · chapitre 4 », pas « … · Chapitres, chapitre 4 ».
    const withName = book.parts.length > 1 && (!part.unit || book.parts.filter(p => p.unit).length > 1);
    const place = [withName ? part.fr : '', label].filter(Boolean).join(', ');
    const total = SefarimCore.total(book);
    const rank = SefarimCore.rankOf(book, { part: first.part, chapter: first.chapter, para: first.from });
    homeStudyMark({ tool: 'sefarim', title: (SEF_SHORT[book.id] || book.fr) + (place ? ' · ' + place : ''), he: book.he,
        ratio: total ? rank / total : null, ref: { book: book.id, part: first.part, chapter: first.chapter } });
}

// Les boutons A− / A+ (taille du texte) d'une lecture : la Bibliothèque et le Choul'han Aroukh.
function sefSizeButtons() {
    const size = sefEl('div', 'chem-size');
    size.setAttribute('role', 'group');
    size.setAttribute('aria-label', t('tools.reader_size'));
    [[-1, 'A−'], [1, 'A+']].forEach(([step, text]) => {
        const b = sefButton('reader-size-btn', text, () => { if (typeof readerSizeStep === 'function') readerSizeStep(step); });
        b.dataset.step = String(step);
        size.appendChild(b);
    });
    return size;
}

function sefReadHeader(body, book, r, slices) {
    if (r.title) body.appendChild(sefEl('p', 'sef-read-title', r.title));
    if (r.from !== undefined && slices.length) {
        body.appendChild(sefEl('p', 'tool-small', sefRange(book, r.from, r.to)));
    }
    body.appendChild(sefSizeButtons());
}

// « Porte 4 · chapitre 3, § 5 » : un endroit du livre, en clair.
function sefWhere(book, pi, c, para) {
    const part = book.parts[pi];
    const label = sefChapterLabel(part, c);
    return (book.parts.length > 1 ? part.fr + ' · ' : '') + (label ? label + ', ' : '') + '§ ' + (para + 1);
}

// « Likoutei Amarim · chapitre 4, § 1 à 6 », ou « … chapitre 4, § 5 → chapitre 5, § 2 » : les rangs [from, to[ en clair.
function sefRange(book, from, to) {
    const a = SefarimCore.posOf(book, from);
    const z = SefarimCore.posOf(book, Math.max(from, to - 1));
    if (a.part === z.part && a.chapter === z.chapter) {
        const part = book.parts[a.part];
        const label = sefChapterLabel(part, a.chapter);
        const paras = a.para === z.para ? '§ ' + (a.para + 1) : t('sefarim.paras', { a: a.para + 1, b: z.para + 1 });
        return (book.parts.length > 1 ? part.fr + ' · ' : '') + (label ? label + ', ' : '') + paras;
    }
    if (a.part === z.part) {
        const part = book.parts[a.part];
        const at = (c, para) => (sefChapterLabel(part, c) ? sefChapterLabel(part, c) + ', ' : '') + '§ ' + (para + 1);
        return (book.parts.length > 1 ? part.fr + ' · ' : '') + at(a.chapter, a.para) + ' → ' + at(z.chapter, z.para);
    }
    return sefWhere(book, a.part, a.chapter, a.para) + ' → ' + sefWhere(book, z.part, z.chapter, z.para);
}

// La barre du bas : chapitre précédent et suivant (lecture d'un chapitre) ; retour au livre (lecture d'une part).
function sefReadBar(book, r) {
    const bar = toolEl('sef-bar');
    toolClear(bar);
    if (r.from !== undefined) {
        bar.appendChild(sefButton('btn btn-secondary', t('sefarim.contents'), () => sefGo('book', { read: null })));
        return;
    }
    const prev = SefarimCore.step(book, r.part, r.chapter, -1);
    const next = SefarimCore.step(book, r.part, r.chapter, 1);
    if (prev) bar.appendChild(sefButton('btn btn-secondary', t('sefarim.prev'), () => sefGo('read', { read: prev })));
    bar.appendChild(sefButton('btn btn-secondary', t('sefarim.contents'), () => sefGo('book', { read: null })));
    if (next) bar.appendChild(sefButton('btn btn-secondary', t('sefarim.next'), () => sefGo('read', { read: next })));
}
