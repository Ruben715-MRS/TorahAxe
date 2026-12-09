// =========================================================================
// === LES LIVRES D'ÉTUDE (écran : étagère, sommaire, lecture, leçon du Tanya) ===
// =========================================================================
// Le texte hébreu de livres d'étude (Tanya, Michné Torah, 'Hovot Halevavot…), importé de Sefaria par scripts/build_sefarim.js (licences vérifiées,
// crédit affiché sous chaque livre). Règles : js/sefarimCore.js (testé). Les plans d'étude (« étudier ce livre en un an ») : js/app/plans.js.
// Vues : l'étagère (les livres et mes plans), un livre (son sommaire), la lecture (un chapitre, ou une part : leçon du jour, part d'un plan).
// Tout passe par textContent, jamais par du HTML.

let sefIndex = null;
let sefIndexPromise = null;
const sefFiles = {};   // « tanya/p4 » → promesse du fichier
// view : 'shelf' | 'book' | 'read' ; read : { part, chapter } (un chapitre) ou { from, to, title, planId } (une part, en rangs depuis le début du livre).
const sefState = { view: 'shelf', book: null, read: null, open: {}, token: 0 };

// Les couleurs des couvertures (le dos du livre sur l'étagère).
const SEF_COLORS = { tanya: '#2f6b4f', rambam: '#7a4a1e', hovot: '#3f3f8f', messilat: '#6b3a6b', 'chaare-techouva': '#2d5a7b', orhot: '#5a6b2f',
    hinoukh: '#8a3b2e', kitsour: '#35505f', kouzari: '#6b5a2f', nefesh: '#4b3a6b', tomer: '#2f6b6b', 'chemona-perakim': '#5f4b35', 'iggeret-haramban': '#4f5f2f' };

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
            return sefIndex;
        });
    }
    return sefIndexPromise;
}
function sefFetch(rel) {
    if (!sefFiles[rel]) {
        sefFiles[rel] = fetch('data/sefarim/' + rel + '.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            if (!json) delete sefFiles[rel];
            return json;
        });
    }
    return sefFiles[rel];
}
function sefBook(id) { return sefIndex ? SefarimCore.find(sefIndex, id) : null; }

function toolSefarimInit() {
    // Une ouverture demandée par un autre écran (la carte d'un plan sur l'accueil) a déjà rempli sefState.
    if (!sefState.pending) { sefState.view = 'shelf'; sefState.book = null; sefState.read = null; }
    sefState.pending = false;
    sefLoadIndex().then(index => { if (index) sefRender(); else sefMessage(t('sefarim.unavailable')); });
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

function sefTop() { const s = document.getElementById('screen-tool-sefarim'); if (s) s.scrollTop = 0; }

function sefGo(view, patch) {
    sefState.view = view;
    Object.assign(sefState, patch || {});
    sefRender();
    sefTop();
}

// Le bouton « Retour » de l'écran : remonte d'une vue (lecture → livre → étagère), puis quitte.
function sefBack() {
    if (sefState.view === 'plan') { plansSetupBack(); return; }
    if (sefState.view === 'read' && sefState.read && sefState.read.planId) { sefGo('shelf'); return; }
    if (sefState.view === 'read') { sefGo('book'); return; }
    if (sefState.view === 'book') { sefGo('shelf'); return; }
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

// --- L'étagère -----------------------------------------------------------------------------------------------------------
function sefCover(book) {
    const cover = sefEl('span', 'sef-cover');
    cover.style.setProperty('--sef-color', SEF_COLORS[book.id] || '#3a4a6b');
    cover.setAttribute('aria-hidden', 'true');
    cover.appendChild(sefHebrew('span', 'sef-cover-title', book.he));
    return cover;
}

function sefShelfRow(cover, name, he, sub, onclick) {
    const row = sefEl('button', 'sef-row');
    row.type = 'button';
    row.onclick = onclick;
    row.appendChild(cover);
    const text = sefEl('span', 'sef-row-text');
    const head = sefEl('span', 'sef-row-name', name);
    if (he) head.appendChild(sefHebrew('span', 'sef-row-he', he));
    text.appendChild(head);
    if (sub) text.appendChild(sefEl('span', 'sef-row-sub', sub));
    row.appendChild(text);
    row.appendChild(sefEl('span', 'sef-row-arrow', '›'));
    return row;
}

function sefDrawShelf() {
    const body = toolEl('sef-body');
    toolClear(body);
    // Mes plans d'étude, en tête.
    if (typeof plansDrawList === 'function') plansDrawList(body);
    body.appendChild(sefEl('h3', 'sef-section', t('sefarim.books')));
    const list = sefEl('div', 'sef-shelf');
    sefIndex.books.forEach(book => list.appendChild(sefShelfRow(sefCover(book), book.fr, '', book.desc, () => sefGo('book', { book: book.id, read: null }))));
    // Pirké Avot est dans la Michna, avec ses commentaires (Bartenura, Rambam…) : un lien vers elle.
    if (typeof michnaOpenAt === 'function') {
        const avot = { id: 'avot', he: 'אבות' };
        const cover = sefCover(avot);
        cover.style.setProperty('--sef-color', '#5f6b2f');
        list.appendChild(sefShelfRow(cover, t('sefarim.avot'), '', t('sefarim.avot_sub'), () => michnaOpenAt('avot', 1, 0, 'screen-tool-sefarim')));
    }
    body.appendChild(list);
    // Un plan pour un autre texte de l'application : un livre du Tanakh, un traité de Michna ou de Talmud.
    if (typeof plansOpenSetup === 'function') {
        body.appendChild(sefButton('btn btn-secondary sef-other-plan', t('plans.other'), () => plansOpenSetup(null)));
    }
    body.appendChild(sefEl('p', 'tool-small', t('sefarim.shelf_note')));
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
    if (typeof plansOpenSetup === 'function') actions.appendChild(sefButton('btn', t('plans.study_daily'), () => plansOpenSetup({ kind: 'sefer', id: book.id })));
    if (book.id === 'tanya') actions.appendChild(sefButton('btn btn-secondary', t('sefarim.tanya_today'), () => sefOpenTanyaToday()));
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
    body.appendChild(sefEl('p', 'tool-small sef-credits', t('sefarim.credits', { source: text })));
}
function sefLicense(l) {
    return l === 'Public Domain' ? t('sefarim.license_pd') : l === 'CC0' ? t('sefarim.license_cc0') : l;
}

// --- La lecture -----------------------------------------------------------------------------------------------------------
function sefOpenTanyaToday() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    const now = new Date();
    const fixed = home ? home.fixed : CalendarYearCore.gregorianToFixed(now.getFullYear(), now.getMonth() + 1, now.getDate());
    sefFetch('tanya/daily').then(daily => {
        const book = sefBook('tanya');
        const lesson = daily && book ? SefarimCore.tanyaLesson(daily, sefHebrewDate(fixed)) : null;
        if (!lesson) { sefMessage(t('sefarim.tanya_none')); return; }
        const from = SefarimCore.rankOf(book, lesson.from);
        const to = lesson.to ? SefarimCore.rankOf(book, lesson.to) : SefarimCore.total(book);
        sefGo('read', { read: { from: from, to: to, title: t('sefarim.tanya_today') } });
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
    // Les morceaux à lire : un chapitre, ou les chapitres d'une part.
    const slices = r.from !== undefined
        ? SefarimCore.slices(book, r.from, r.to)
        : [{ part: r.part, chapter: r.chapter, from: 0, to: book.parts[r.part].chapters[r.chapter] }];
    const parts = [...new Set(slices.map(s => s.part))];
    const token = ++sefState.token;
    toolClear(body);
    body.appendChild(sefEl('p', 'tool-small', t('sefarim.loading')));
    Promise.all(parts.map(pi => sefFetch(book.id + '/' + book.parts[pi].id))).then(files => {
        if (token !== sefState.token) return;
        if (files.some(f => !f)) { sefMessage(t('sefarim.unavailable')); return; }
        const byPart = {};
        parts.forEach((pi, k) => { byPart[pi] = files[k]; });
        toolClear(body);
        sefReadHeader(body, book, r, slices);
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
            paras.forEach((text, i) => {
                if (!text) return;
                const block = sefEl('section', 'sef-para');
                block.appendChild(sefEl('span', 'chem-seif-n', String(s.from + i + 1)));
                block.appendChild(sefHebrew('p', 'chem-he', text));
                card.appendChild(block);
            });
        });
        body.appendChild(card);
        if (r.planId && typeof plansDoneButton === 'function') plansDoneButton(body, r.planId);
        sefCredits(body, book);
        sefReadBar(book, r);
        if (typeof readerApplySize === 'function') readerApplySize();
    });
}

function sefReadHeader(body, book, r, slices) {
    if (r.title) body.appendChild(sefEl('p', 'sef-read-title', r.title));
    if (r.from !== undefined && slices.length) {
        body.appendChild(sefEl('p', 'tool-small', sefRange(book, r.from, r.to)));
    }
    const size = sefEl('div', 'chem-size');
    size.setAttribute('role', 'group');
    size.setAttribute('aria-label', t('tools.reader_size'));
    [[-1, 'A−'], [1, 'A+']].forEach(([step, text]) => {
        const b = sefButton('reader-size-btn', text, () => { if (typeof readerSizeStep === 'function') readerSizeStep(step); });
        b.dataset.step = String(step);
        size.appendChild(b);
    });
    body.appendChild(size);
}

// « Porte 4 · chapitre 3, § 5 » : un endroit du livre, en clair.
function sefWhere(book, pi, c, para) {
    const part = book.parts[pi];
    const label = sefChapterLabel(part, c);
    return (book.parts.length > 1 ? part.fr + ' · ' : '') + (label ? label + ', ' : '') + '§ ' + (para + 1);
}

// « Likoutei Amarim · chapitre 4, § 1 à 6 », ou « … chapitre 4, § 5 → chapitre 5, § 2 » : les rangs [from, to[ en clair.
function sefRange(book, from, to) {
    const a = SefarimCore.posOf(book, from);
    const z = SefarimCore.posOf(book, Math.max(from, to - 1));
    if (a.part === z.part && a.chapter === z.chapter) {
        const part = book.parts[a.part];
        const label = sefChapterLabel(part, a.chapter);
        const paras = a.para === z.para ? '§ ' + (a.para + 1) : '§ ' + (a.para + 1) + ' à ' + (z.para + 1);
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
