// =========================================================================
// === « INITIATION AU TALMUD » : L'INITIATION GUIDÉE ===
// =========================================================================
// La vraie page (Berakhot 2a, puis 2b), dessinée comme dans le lecteur du Talmud (talmudDafSheet, js/app/talmud.js), et un guide dessous. La page s'approche du passage
// qu'on lit ; on y touche ce que le guide demande. Les étapes : js/firstDafCore.js ; les textes : ui/fr.json (« firstdaf »).

const FIRSTDAF_KEY = 'torahaxe_first_daf_v1';
const FIRSTDAF_ZOOM = 3.2;       // la page ne s'approche pas davantage
let firstDafData = null;         // data/premiere-page.json
const FIRSTDAF_ZOOM_MAX = 6;     // à la main, on peut aller plus près
let firstDafView = null;         // ce que le lecteur a choisi lui-même : { k, x, y } ; null : la page suit l'étape
let firstDafShown = null;        // ce que la page montre : { k, x, y }
let firstDafReturn = 'screen-main';
let firstDafStep = 0;
let firstDafSolved = false;      // l'étape « touchez » ou la question est réussie (ou montrée)
let firstDafPages = [];          // par page : { sheet, fit, words, tokens, boxes }

function firstDafProgress() {
    try { return FirstDafCore.normalize(JSON.parse(localStorage.getItem(FIRSTDAF_KEY) || 'null')); } catch (e) { return FirstDafCore.normalize(null); }
}
function firstDafSave(patch) {
    try { localStorage.setItem(FIRSTDAF_KEY, JSON.stringify(Object.assign(firstDafProgress(), patch))); } catch (e) { /* valable pour cette séance */ }
}

function firstDafEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}
function firstDafButton(cls, text, run) {
    const b = firstDafEl('button', cls, text);
    b.type = 'button';
    b.onclick = run;
    return b;
}

function openFirstDaf(from) {
    firstDafReturn = from || 'screen-main';
    showScreen('screen-first-daf', 'forward');
    firstDafInit();
    const saved = firstDafProgress();
    firstDafStep = FirstDafCore.STEPS[saved.step].kind === 'end' ? 0 : saved.step;
    const guide = document.getElementById('firstdaf-guide');
    if (firstDafData) { firstDafShow(); return; }
    toolClear(guide);
    guide.appendChild(firstDafEl('p', 'tool-small', t('tools.torah_loading')));
    fetch('data/premiere-page.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(data => {
        firstDafData = data;
        firstDafShow();
    }).catch(() => {
        toolClear(guide);
        guide.appendChild(firstDafEl('p', '', t('firstdaf.error')));
        guide.appendChild(firstDafButton('action-btn-wide', t('firstdaf.retry'), () => openFirstDaf(firstDafReturn)));
    });
}
function firstDafBack() {
    showScreen(firstDafReturn, 'back');
    if (firstDafReturn === 'screen-path') renderPath();
    if (firstDafReturn === 'screen-tool-talmud') firstDafTalmudCard();
}

// La page `i`, dessinée une fois : ses mots par flux, dans l'ordre de FirstDafCore.tokens (le plan de 2a et de 2b montre toute la page, sans déborder sur une autre).
function firstDafPage(i) {
    if (firstDafPages[i]) return firstDafPages[i];
    const src = firstDafData.pages[i], lines = {};
    ['G', 'R', 'T'].forEach(s => { const list = TalmudCore.dafTokens(src[s]); lines[s] = TalmudCore.dafLines(src.layout.streams[s], list, 0, list.length); });
    const page = talmudDafSheet(src.layout, lines);
    page.tokens = FirstDafCore.tokens(src);
    page.sheet.classList.add('firstdaf-sheet');
    page.sheet.setAttribute('aria-hidden', 'true');       // le guide dit et montre tout ; « Montrez-moi » remplace le toucher
    page.ratio = src.layout.w / TalmudCore.dafHeight(src.layout);
    firstDafPages[i] = page;
    return page;
}

// Jamais de vide au bord de la page.
function firstDafKeep(size, room, at) { return size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, at)); }
// Ce qu'il faut pour montrer ces mots, et eux seuls, dans le cadre W × H (la page, à l'échelle 1, fait w × h).
function firstDafFit(list, pad, W, H, w, h) {
    const x0 = Math.min(...list.map(b => b.x0)) - pad, x1 = Math.max(...list.map(b => b.x1)) + pad, y0 = Math.min(...list.map(b => b.y0)) - pad, y1 = Math.max(...list.map(b => b.y1)) + pad;
    const k = Math.max(1, Math.min(FIRSTDAF_ZOOM, W / (x1 - x0), H / (y1 - y0)));
    return { k: k, x: firstDafKeep(w * k, W, W / 2 - k * (x0 + x1) / 2), y: firstDafKeep(h * k, H, H / 2 - k * (y0 + y1) / 2) };
}

// La page à la taille du cadre, puis approchée du passage de l'étape.
function firstDafCamera(animate) {
    const frame = document.getElementById('firstdaf-frame');
    if (!firstDafData || !frame.clientWidth) return;
    const step = FirstDafCore.STEPS[firstDafStep], page = firstDafPage(step.page), sheet = page.sheet;
    const W = frame.clientWidth, H = frame.clientHeight, w = Math.min(W, H * page.ratio), h = w / page.ratio;
    if (page.width !== w) {
        sheet.style.transform = 'none';
        sheet.style.width = w + 'px';
        page.fit();
        page.width = w;
        const base = sheet.getBoundingClientRect();
        page.boxes = {};
        ['G', 'R', 'T'].forEach(s => { page.boxes[s] = page.words[s].map(el => { const r = el.getBoundingClientRect(); return { x0: r.left - base.left, x1: r.right - base.left, y0: r.top - base.top, y1: r.bottom - base.top }; }); });
    }
    const all = firstDafFit([].concat(page.boxes.G, page.boxes.R, page.boxes.T), 6, W, H, w, h);
    const r = step.view && FirstDafCore.range(page.tokens, step.view);
    const auto = r ? firstDafFit(page.boxes[r.s].slice(r.from, r.to), 10, W, H, w, h) : all;
    if (firstDafView) {     // le lecteur a agrandi ou déplacé la page lui-même
        const k = Math.min(FIRSTDAF_ZOOM_MAX, firstDafView.k);
        firstDafView = k <= all.k ? Object.assign({}, all) : { k: k, x: firstDafKeep(w * k, W, firstDafView.x), y: firstDafKeep(h * k, H, firstDafView.y) };
    }
    const { k, x, y } = firstDafShown = firstDafView || auto;
    document.getElementById('firstdaf-zoom-out').disabled = k <= all.k + 0.001;
    document.getElementById('firstdaf-zoom-in').disabled = k >= FIRSTDAF_ZOOM_MAX - 0.001;
    firstDafMove(sheet, firstDafShown, animate);
}

// Amène la page à { k, x, y }. Pas de transition CSS : le navigateur y étire une image déjà dessinée, et le texte reste flou jusqu'à l'arrivée.
// Ici la page est redessinée à chaque image du mouvement, donc toujours nette.
const FIRSTDAF_MOVE_MS = 600;
let firstDafFrame = 0;      // l'animation en cours
let firstDafAt = null;      // où en est la page à cet instant : { k, x, y }
function firstDafMove(sheet, to, animate) {
    cancelAnimationFrame(firstDafFrame);
    const paint = at => {
        firstDafAt = at;
        sheet.style.transform = 'translate(' + at.x + 'px,' + at.y + 'px) scale(' + at.k + ')';
    };
    const from = firstDafAt;
    if (!animate || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(to); return; }
    if (Math.abs(from.k - to.k) < 0.001 && Math.hypot(from.x - to.x, from.y - to.y) < 0.5) { paint(to); return; }
    paint(from);
    let start = 0;
    const tick = now => {
        if (!start) start = now;
        const p = Math.min(1, (now - start) / FIRSTDAF_MOVE_MS), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
        if (p >= 1) { paint(to); return; }
        paint({ k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
        firstDafFrame = requestAnimationFrame(tick);
    };
    firstDafFrame = requestAnimationFrame(tick);
}

// Agrandit `by` fois autour d'un point du cadre (par défaut son centre).
function firstDafZoomBy(by, at) {
    if (!firstDafShown) return;
    const frame = document.getElementById('firstdaf-frame'), from = firstDafShown;
    const px = at ? at.x : frame.clientWidth / 2, py = at ? at.y : frame.clientHeight / 2;
    const k = Math.min(FIRSTDAF_ZOOM_MAX, from.k * by), f = k / from.k;
    firstDafView = { k: k, x: px - (px - from.x) * f, y: py - (py - from.y) * f };
    firstDafCamera(!at);
}

// Un doigt déplace la page, deux doigts l'agrandissent ; un toucher sans mouvement reste une réponse. À la souris : glisser, et Ctrl + molette (ou pincer le pavé).
const firstDafFingers = new Map();
let firstDafMoved = false, firstDafDown = null;
function firstDafPoint(ev) {
    const b = document.getElementById('firstdaf-frame').getBoundingClientRect();
    return { x: ev.clientX - b.left, y: ev.clientY - b.top };
}
function firstDafPointerDown(ev) {
    if (!firstDafFingers.size) { firstDafMoved = false; firstDafDown = firstDafPoint(ev); }
    firstDafFingers.set(ev.pointerId, firstDafPoint(ev));
    if (firstDafFingers.size > 1) firstDafMoved = true;
}
function firstDafPointerMove(ev) {
    const old = firstDafFingers.get(ev.pointerId), now = firstDafPoint(ev);
    if (!old || !firstDafShown) return;
    if (ev.pointerType === 'mouse' && !ev.buttons) { firstDafPointerEnd(ev); return; }      // bouton relâché hors du cadre
    if (!firstDafMoved) {
        if (Math.hypot(now.x - firstDafDown.x, now.y - firstDafDown.y) < 8) return;      // un doigt qui tremble n'est pas un glissement
        firstDafMoved = true;
    }
    if (firstDafAt) firstDafShown = firstDafAt;      // un geste pendant le mouvement repart de ce qu'on voit
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const other = [...firstDafFingers].find(e => e[0] !== ev.pointerId);
    firstDafFingers.set(ev.pointerId, now);
    if (!other) {
        firstDafView = { k: firstDafShown.k, x: firstDafShown.x + now.x - old.x, y: firstDafShown.y + now.y - old.y };
        firstDafCamera(false);
        return;
    }
    const o = other[1], apart = (a, b) => Math.max(20, Math.hypot(a.x - b.x, a.y - b.y));
    const from = firstDafShown, k = Math.min(FIRSTDAF_ZOOM_MAX, from.k * apart(now, o) / apart(old, o)), f = k / from.k;
    firstDafView = { k: k, x: (now.x + o.x) / 2 - ((old.x + o.x) / 2 - from.x) * f, y: (now.y + o.y) / 2 - ((old.y + o.y) / 2 - from.y) * f };
    firstDafCamera(false);
}
function firstDafPointerEnd(ev) { firstDafFingers.delete(ev.pointerId); }

// Éclaire un passage (le reste de la page pâlit) ; sans passage, toute la page est claire.
function firstDafLight(place) {
    const page = firstDafPage(FirstDafCore.STEPS[firstDafStep].page);
    const r = place && FirstDafCore.range(page.tokens, place);
    page.sheet.classList.toggle('has-lit', !!r);
    ['G', 'R', 'T'].forEach(s => page.words[s].forEach((el, i) => el.classList.toggle('is-lit', !!r && FirstDafCore.within(r, s, i))));
}

// Le mot le plus proche du doigt : { s, rank }, ou null dans la marge.
function firstDafWordAt(ev) {
    const page = firstDafPage(FirstDafCore.STEPS[firstDafStep].page);
    const base = page.sheet.getBoundingClientRect(), k = base.width / page.width;
    const x = (ev.clientX - base.left) / k, y = (ev.clientY - base.top) / k;
    let best = null, near = 16 / k;
    ['G', 'R', 'T'].forEach(s => page.boxes[s].forEach((b, i) => {
        const d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
        if (d < near) { near = d; best = { s: s, rank: i }; }
    }));
    return best;
}
function firstDafTouch(ev) {
    if (!firstDafData || firstDafMoved) return;
    const step = FirstDafCore.STEPS[firstDafStep];
    if (step.kind !== 'touch' || firstDafSolved) return;
    const at = firstDafWordAt(ev);
    if (!at) return;
    const page = firstDafPage(step.page);
    if (FirstDafCore.within(FirstDafCore.range(page.tokens, step.target), at.s, at.rank)) { firstDafSolve(true); return; }
    const zone = FirstDafCore.zone(page.tokens, step.page, at.s, at.rank);
    const same = step.target.seg && step.target.s === at.s && !!step.view;
    document.getElementById('firstdaf-status').textContent = t(same ? 'firstdaf.wrong_place' : 'firstdaf.wrong_zone', { zone: t('firstdaf.zone_' + zone) });
}

function firstDafSolve(found) {
    firstDafSolved = true;
    if (!found) { firstDafView = null; firstDafCamera(true); }     // « Montrez-moi » : la page revient sur le passage
    firstDafLight(FirstDafCore.STEPS[firstDafStep].target);
    firstDafGuide(found);
}
function firstDafGo(n) {
    firstDafStep = n;
    firstDafShow();
}

function firstDafShow() {
    const step = FirstDafCore.STEPS[firstDafStep];
    firstDafSolved = false;
    firstDafView = null;
    firstDafSave(step.kind === 'end' ? { step: firstDafStep, done: true } : { step: firstDafStep });
    const frame = document.getElementById('firstdaf-frame'), sheet = firstDafPage(step.page).sheet;
    const turned = sheet.parentNode !== frame;
    if (turned) { toolClear(frame); frame.appendChild(sheet); }
    document.getElementById('firstdaf-title').textContent = t('firstdaf.page_title', { page: firstDafData.pages[step.page].label });
    const bar = document.getElementById('firstdaf-bar');
    bar.style.width = (100 * firstDafStep / (FirstDafCore.STEPS.length - 1)) + '%';
    firstDafLight(step.kind === 'touch' ? null : step.lit);
    firstDafCamera(!turned);
    firstDafGuide(false);
}

// Le guide : le titre, la consigne ou l'explication, le passage en hébreu avec sa prononciation et sa traduction, puis les boutons.
function firstDafGuide(found) {
    const step = FirstDafCore.STEPS[firstDafStep], guide = document.getElementById('firstdaf-guide'), dock = document.getElementById('firstdaf-dock');
    const say = (part, params) => t('firstdaf.' + step.id + '_' + part, params);
    const open = step.kind === 'info' || firstDafSolved;      // l'explication est visible
    toolClear(guide);
    toolClear(dock);
    const title = firstDafEl('h3', 'firstdaf-step', say('title'));
    title.tabIndex = -1;
    guide.appendChild(title);
    if (step.kind === 'end') { firstDafEnd(guide, dock); title.focus({ preventScroll: true }); guide.scrollTop = 0; firstDafMore(); return; }
    if (step.kind !== 'info' && !firstDafSolved) guide.appendChild(firstDafEl('p', 'firstdaf-ask', say('ask')));
    if (step.he && (open || step.kind === 'quiz')) {
        const box = firstDafEl('div', 'firstdaf-quote');
        const he = firstDafEl('p', 'firstdaf-he', FirstDafCore.text(firstDafPage(step.page).tokens, step.he));
        he.lang = 'he';
        he.dir = 'rtl';
        box.appendChild(he);
        if (step.ph) box.appendChild(firstDafEl('p', 'firstdaf-ph', step.ph));
        if (open) box.appendChild(firstDafEl('p', 'firstdaf-tr', say('tr')));
        guide.appendChild(box);
    }
    if (step.kind === 'quiz') {
        const list = firstDafEl('div', 'firstdaf-choices');
        for (let i = 0; i < step.choices; i++) {
            const b = firstDafButton('firstdaf-choice', say('c' + (i + 1)), () => {
                if (firstDafSolved) return;
                if (i === step.good) { firstDafSolve(true); return; }
                b.classList.add('is-wrong');
                b.disabled = true;
                document.getElementById('firstdaf-status').textContent = t('firstdaf.wrong_choice');
            });
            if (firstDafSolved) { b.disabled = true; if (i === step.good) b.classList.add('is-good'); }
            list.appendChild(b);
        }
        guide.appendChild(list);
    }
    const status = firstDafEl('p', 'firstdaf-status', found ? t('firstdaf.found') : '');
    status.id = 'firstdaf-status';
    status.setAttribute('role', 'status');
    status.classList.toggle('is-good', found);
    guide.appendChild(status);
    if (open) guide.appendChild(firstDafEl('p', 'firstdaf-text', say('text')));
    if (firstDafStep > 0) dock.appendChild(firstDafButton('btn btn-secondary', t('firstdaf.prev'), () => firstDafGo(firstDafStep - 1)));
    if (open) dock.appendChild(firstDafButton('btn', t(firstDafStep ? 'firstdaf.next' : 'firstdaf.start'), () => firstDafGo(firstDafStep + 1)));
    else dock.appendChild(firstDafButton('btn btn-secondary', t('firstdaf.show'), () => firstDafSolve(false)));
    guide.scrollTop = 0;
    firstDafMore();
    if (firstDafStep || firstDafSolved) title.focus({ preventScroll: true });
}

// Un fondu au bas du guide tant qu'il reste du texte plus bas.
function firstDafMore() {
    const g = document.getElementById('firstdaf-guide');
    g.classList.toggle('has-more', g.scrollHeight - g.clientHeight - g.scrollTop > 4);
}

// La fin : ce qu'on sait reconnaître, puis où aller.
function firstDafEnd(guide, dock) {
    guide.appendChild(firstDafEl('p', 'firstdaf-text', t('firstdaf.end_text')));
    const list = firstDafEl('ul', 'firstdaf-recap');
    ['michna', 'guemara', 'rachi', 'tossafot', 'dikhtiv'].forEach(id => {
        const li = firstDafEl('li');
        li.appendChild(firstDafEl('strong', '', t('firstdaf.recap_' + id)));
        li.appendChild(firstDafEl('span', '', t('firstdaf.recap_' + id + '_sub')));
        list.appendChild(li);
    });
    guide.appendChild(list);
    dock.appendChild(firstDafButton('btn btn-secondary', t('firstdaf.again'), () => firstDafGo(0)));
    dock.appendChild(firstDafButton('btn', t('firstdaf.open_talmud'), () => {
        if (firstDafReturn === 'screen-tool-talmud') firstDafBack();      // on en vient : on y retourne
        else openTool('talmud', 'screen-first-daf');
        talmudOpenAt('berakhot', '2a');
    }));
}

// --- Dans le Talmud : un message illustré, à la première ouverture (panneau du bas), puis tout en bas des réglages « Aa ». ---
// Le dessin : la page, son grand mot encadré, la Michna et la Guémara au milieu, Tossafot et Rachi autour, et un doigt qui touche.
function firstDafArt() {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    e.setAttribute('viewBox', '0 0 320 150');
    e.setAttribute('aria-hidden', 'true');
    e.classList.add('firstdaf-art');
    e.innerHTML = '<rect class="page" x="75" y="10" width="170" height="160" rx="8"/><path class="tossafot" d="M87 24h32M87 32h32M87 40h32M87 48h32M87 56h32M87 64h32M87 72h32M87 80h32M87 88h32M87 96h32M87 104h32M87 112h32M87 120h32M87 128h32M87 136h32M87 144h32"/><path class="rachi" d="M201 24h32M201 32h32M201 40h32M201 48h32M201 56h32M201 64h32M201 72h32M201 80h32M201 88h32M201 96h32M201 104h32M201 112h32M201 120h32M201 128h32M201 136h32M201 144h32"/><rect class="word" x="135" y="22" width="50" height="22" rx="2"/><text class="he" x="160" y="38" text-anchor="middle">מאימתי</text><rect class="lit" x="126" y="50" width="68" height="36" rx="4"/><path class="michna" d="M131 56h58M131 64h58M131 72h58M131 80h58"/><path class="guemara" d="M131 96h58M131 104h58M131 112h58M131 120h58M131 128h58M131 136h58M131 144h58"/><circle class="halo" cx="180" cy="76" r="15"/><circle class="dot" cx="180" cy="76" r="7"/>';
    return e;
}
// Le message : le dessin, le titre, une phrase et le bouton. `sheet` : le panneau où il se trouve, fermé en partant.
function firstDafMessage(box, sheet) {
    const p = firstDafProgress();
    toolClear(box);
    box.className = 'firstdaf-invite';
    box.appendChild(firstDafArt());
    box.appendChild(firstDafEl('h3', '', t('firstdaf.title')));
    box.appendChild(firstDafEl('p', '', t('firstdaf.invite_text')));
    box.appendChild(firstDafButton('action-btn-wide', t(p.done ? 'firstdaf.invite_again' : p.step ? 'firstdaf.invite_resume' : 'firstdaf.invite_start'), () => {
        readerSheetClose(sheet, true);
        openFirstDaf('screen-tool-talmud');
    }));
}
function firstDafTalmudCard() { firstDafMessage(document.getElementById('tool-talmud-intro'), 'tool-talmud-display'); }

// La carte Talmud de l'accueil : la première fois, le message monte du bas de l'écran. Un passage précis (Daf du jour, recherche, texte sauvegardé) s'ouvre sans lui.
function firstDafInvite() {
    if (!FirstDafCore.invites(firstDafProgress())) return;
    setTimeout(() => {      // l'écran du Talmud a fini d'arriver
        const screen = document.getElementById('screen-tool-talmud');
        if (screen.classList.contains('hidden') || screen.querySelector('.reader-sheet:not([hidden])')) return;
        firstDafSave({ seen: true });
        const box = document.getElementById('tool-talmud-invite-body');
        firstDafMessage(box, 'tool-talmud-invite');
        box.appendChild(firstDafEl('p', 'firstdaf-invite-note', t('firstdaf.invite_note')));
        readerSheetOpen('tool-talmud-invite', document.getElementById('tool-talmud-head'));
    }, 450);
}

// La carte du Chemin (js/app/path.js), dans « Les fondations ».
function firstDafPathCard() {
    const p = firstDafProgress(), last = FirstDafCore.STEPS.length - 1;
    const card = firstDafButton('path-island-card', undefined, () => openFirstDaf('screen-path'));
    card.appendChild(firstDafEl('span', 'path-island-icon', '📖'));
    const text = firstDafEl('span', 'path-island-text');
    text.appendChild(firstDafEl('small', '', t('firstdaf.card_kicker')));
    text.appendChild(firstDafEl('strong', '', t('firstdaf.title')));
    card.appendChild(text);
    card.appendChild(firstDafEl('span', 'path-island-stars', p.done ? '✓' : p.step ? p.step + ' / ' + last : '›'));
    return card;
}

// Le toucher et la mise à la taille, branchés à la première ouverture.
let firstDafReady = false;
function firstDafInit() {
    if (firstDafReady) return;
    firstDafReady = true;
    const frame = document.getElementById('firstdaf-frame');
    frame.addEventListener('click', firstDafTouch);
    frame.addEventListener('pointerdown', firstDafPointerDown);
    frame.addEventListener('pointermove', firstDafPointerMove);
    // Pas « lostpointercapture » : il arrive aussi quand le cadre reprend au mot touché un doigt toujours posé.
    ['pointerup', 'pointercancel'].forEach(type => frame.addEventListener(type, firstDafPointerEnd));
    frame.addEventListener('wheel', ev => { if (ev.ctrlKey) { ev.preventDefault(); firstDafZoomBy(Math.exp(-ev.deltaY / 100), firstDafPoint(ev)); } }, { passive: false });
    document.getElementById('firstdaf-guide').addEventListener('scroll', firstDafMore, { passive: true });
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { firstDafCamera(false); firstDafMore(); }).observe(frame);
    // Les polices de la page arrivent à la demande : les lignes sont resserrées et les mots remesurés une fois qu'elles sont là.
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { firstDafPages.forEach(p => { p.width = 0; }); firstDafCamera(false); });
}
