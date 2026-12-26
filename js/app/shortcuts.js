// =========================================================================
// === MES RACCOURCIS : l'étoile de l'en-tête, sa page, l'appui long sur les cartes ===
// =========================================================================
// L'étoile (en haut des quatre onglets, js/app/home.js) ouvre cette page : les rubriques préférées de l'utilisateur, prises dans Étude, Explorer et Jouer,
// puis les prières épinglées du Siddour (js/app/siddur.js, qui les appelle aussi « Mes raccourcis »). On ajoute une rubrique par un appui long sur sa carte,
// ou depuis la feuille « Modifier ». La liste est gardée sur l'appareil ; les règles sont dans js/shortcutsCore.js (testé).
// Une page de lancement : la rubrique ouverte, « Retour » ramène à l'onglet d'où l'on venait (comme depuis ses cartes).

const SC_KEY = 'torahaxe_shortcuts_v1';
const SC_HINT_KEY = 'torahaxe_shortcuts_hint_v1';
const SC_TABS = { etude: tx('Étude'), explorer: 'Explorer', jouer: 'Jouer' };
// Proposées quand la page est vide : le Tikkoun (la bar mitsva), l'étude quotidienne, un jeu, le calendrier.
const SC_SUGGESTIONS = ['torahReader', 'tanyaToday', 'dailygame', 'hebrewCalendar', 'torah', 'chemirat'];
const SC_PRESS_MS = 480;
const SC_PRESS_SLOP = 10;

function scEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}
function scBtn(cls, onclick, text) {
    const b = scEl('button', cls, text);
    b.type = 'button';
    b.onclick = onclick;
    return b;
}
function scIcon(paths) {   // constantes de ce fichier
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths;
    return svg;
}
const SC_PATHS = {
    star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>'
};

// --- La liste ----------------------------------------------------------------------------------------------------------------------------------
// L'onglet et la section d'une rubrique (HOME_LAYOUT) : seules les rubriques qui ont une carte dans un onglet peuvent devenir des raccourcis.
// Un nom à l'écran : pas de « ? » ni de « : » seul en début de ligne.
function scName(text) { return tx(String(text)).replace(/ ([?!:;])/g, '\u00a0$1'); }

function scWhere(id) {
    if (typeof HOME_LAYOUT === 'undefined') return null;
    if (id === 'tanakh') id = 'torah';   // le Tanakh n'a plus sa carte : les deux cartes Torah et Nakh l'ouvrent ; ses raccourcis restent à la place de la Torah
    if (id === 'kotel') id = 'tsedaka';   // le Kotel n'a plus sa carte (il s'ouvre d'Aujourd'hui et du Siddour) ; un raccourci déjà épinglé reste, à la place de la Tsédaka
    for (const tab of Object.keys(SC_TABS)) {
        for (const section of HOME_LAYOUT[tab] || []) {
            if (section.ids && section.ids.indexOf(id) >= 0) return { tab: tab, sec: section.id, title: section.title };
        }
    }
    return null;
}
function scKnown(key) {
    const tg = ShortcutsCore.parseTarget(key);
    if (tg) return !!SC_TARGETS[tg.tool + ':' + tg.kind] && scKnown(tg.tool);
    return typeof HOME_ENTRIES !== 'undefined' && !!HOME_ENTRIES[key] && !!scWhere(key);
}

// --- Les endroits précis : une paracha du Tikkoun ou du Tanakh, un livre du Tanakh ou de la Bibliothèque, un traité de Michna ou de Talmud --------------
// Chacun s'ajoute depuis la fenêtre de choix de son lecteur (« ★ Ajouter … à mes raccourcis »), un livre de la Bibliothèque par appui long sur sa couverture.
// Ouverts depuis la page, ils ramènent à l'onglet d'où l'on venait, comme les rubriques.
const SC_TARGETS = {
    'torahReader:p': { open: v => openTikkounAtParasha(Number(v), 'screen-main') },
    'tanakh:p': { open: v => tanakhOpenParasha(Number(v), 0, 'screen-main') },
    'tanakh:b': { open: v => tanakhOpenBook(v, 'screen-main') },
    'michna:t': { open: v => michnaOpenTractate(v, 'screen-main') },
    'talmud:t': { open: v => talmudOpenTractate(v, 'screen-main') },
    'sefarim:b': { open: v => sefOpenBook(v, 'screen-main') }
};
// L'outil d'un endroit : « Tikkoun », « Talmud »…
function scToolName(tool) {
    return (typeof HOME_STUDY_TOOLS !== 'undefined' && HOME_STUDY_TOOLS[tool]) || (HOME_ENTRIES[tool] && HOME_ENTRIES[tool].fr) || '';
}
// Le nom d'un raccourci : « Tikkoun », ou « Talmud · Berakhot ».
function scItemName(item) {
    if (typeof item === 'string') return HOME_ENTRIES[item].fr;
    return scToolName(ShortcutsCore.parseTarget(item.k).tool) + ' · ' + item.fr;
}
function scOpen(item) {
    if (typeof item === 'string') { HOME_ENTRIES[item].run(); return; }
    const tg = ShortcutsCore.parseTarget(item.k);
    SC_TARGETS[tg.tool + ':' + tg.kind].open(tg.value);
}
// Le bouton « ★ Ajouter … à mes raccourcis » d'une fenêtre de choix, dessiné dans `slot` pour l'endroit `item` ({ k, fr, he }, une rubrique par son identifiant, ou null : rien).
function scPinSlot(slot, item) {
    if (!slot) return;
    toolClear(slot);
    const key = ShortcutsCore.keyOf(item);
    if (!item || !scKnown(key)) return;
    const on = scIsPinned(key), name = typeof item === 'string' ? HOME_ENTRIES[item].fr : item.fr;
    const b = scBtn('sc-pin' + (on ? ' is-on' : ''), () => { scToggle(item); scPinSlot(slot, item); });
    const ico = scEl('span', 'sc-pin-star');
    ico.appendChild(scIcon(SC_PATHS.star));
    b.appendChild(ico);
    b.appendChild(scEl('span', '', on ? t('shortcuts.pin_on', { name: name }) : t('shortcuts.pin_add', { name: name })));
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    slot.appendChild(b);
}
function scLoad() {
    let text = null;
    try { text = localStorage.getItem(SC_KEY); } catch (e) { /* stockage indisponible */ }
    return ShortcutsCore.parse(text, scKnown);
}
function scSave(list) {
    try { localStorage.setItem(SC_KEY, JSON.stringify(list)); } catch (e) { /* valable pour cette séance */ }
}
function scIsPinned(key) { return ShortcutsCore.has(scLoad(), key); }

// Ajoute ou retire, prévient d'un mot, et redessine ce qui est à l'écran.
function scToggle(item) {
    const r = ShortcutsCore.toggle(scLoad(), item);
    if (r.full) { showToast(t('shortcuts.full', { n: ShortcutsCore.MAX })); return; }
    scSave(r.list);
    const entry = { fr: scItemName(item) };
    if (r.added) {
        let first = false;
        try { first = !localStorage.getItem(SC_HINT_KEY); localStorage.setItem(SC_HINT_KEY, '1'); } catch (e) { /* tant pis */ }
        showToast(t(first ? 'shortcuts.added_first' : 'shortcuts.added', { name: entry.fr }), first ? 4500 : 2400);
    } else {
        showToast(t('shortcuts.removed', { name: entry.fr }));
    }
    scRefresh();
}
function scMove(key, delta) {
    scSave(ShortcutsCore.move(scLoad(), key, delta));
    scRefresh();
}
function scRefresh() {
    const screen = document.getElementById('screen-tool-shortcuts');
    if (screen && !screen.classList.contains('hidden')) scDraw();
    const sheet = document.getElementById('sc-edit');
    if (sheet && !sheet.hidden) scEditDraw();
}

// Ce que la tuile dit de l'endroit où l'on en est : la dernière lecture de cet outil (Tikkoun : la paracha), sinon la légende du jour de sa carte.
function scSub(id) {
    const entry = HOME_ENTRIES[id];
    const last = typeof homeStudyOf === 'function' ? homeStudyOf(id) : null;
    if (last) return scName(last.title);
    if (entry.exLive) { try { return entry.exLive() || ''; } catch (e) { return ''; } }
    return '';
}

// --- La page ----------------------------------------------------------------------------------------------------------------------------------
// `back` : vrai au retour d'un autre écran (toolBack), pour rouvrir la feuille de la bar mitsva laissée ouverte.
function toolShortcutsInit(back) {
    readerSheetClose('sc-edit', true);
    readerSheetClose('bm-sheet', true);
    scDraw();
    const page = document.getElementById('screen-tool-shortcuts');
    if (page) page.scrollTop = 0;
    bmAfterShortcutsInit(back === true);
}

function scTile(id, onclick, opts) {
    opts = opts || {};
    const entry = HOME_ENTRIES[id];
    const where = scWhere(id);
    const b = scBtn('sc-tile', onclick);
    b.dataset.sec = entry.sec || where.sec;
    const ico = scEl('span', 'sc-ico' + (entry.he.length > 6 ? ' is-long' : ''), entry.he);
    ico.lang = 'he';
    ico.dir = 'rtl';
    ico.setAttribute('aria-hidden', 'true');
    if (opts.plus) ico.appendChild(scEl('span', 'sc-plus', '+'));
    b.appendChild(ico);
    const name = entry.short && entry.short.length < 22 ? entry.short : entry.fr;
    b.appendChild(scEl('span', 'fr', scName(name)));
    const sub = opts.plus ? '' : scSub(id);
    if (sub) b.appendChild(scEl('span', 'sub', sub));
    b.setAttribute('aria-label', opts.plus ? t('shortcuts.add_named', { name: entry.fr }) : entry.fr + (sub ? ' : ' + sub : ''));
    return b;
}

// La tuile d'un endroit : son nom hébreu en icône, son nom, et l'outil qui l'ouvre.
function scTargetTile(item) {
    const tg = ShortcutsCore.parseTarget(item.k);
    const tool = HOME_ENTRIES[tg.tool];
    const b = scBtn('sc-tile is-target', () => scOpen(item));
    b.dataset.sec = tool.sec || scWhere(tg.tool).sec;
    const he = item.he || tool.he;
    const ico = scEl('span', 'sc-ico' + (he.length > 6 ? ' is-long' : ''), he);
    ico.lang = 'he';
    ico.dir = 'rtl';
    ico.setAttribute('aria-hidden', 'true');
    b.appendChild(ico);
    b.appendChild(scEl('span', 'fr', scName(item.fr)));
    b.appendChild(scEl('span', 'sub', scToolName(tg.tool)));
    b.setAttribute('aria-label', scItemName(item));
    return b;
}

function scDraw() {
    const body = document.getElementById('sc-body');
    if (!body) return;
    toolClear(body);
    // « Ma bar mitsva » (js/app/bar-mitsva.js) : un bandeau en tête, s'il y en a une.
    const slot = scEl('div', 'bm-slot');
    slot.id = 'bm-slot';
    body.appendChild(slot);
    bmDrawBanner(slot);
    const list = scLoad();
    if (!list.length) {
        const empty = scEl('div', 'sc-empty');
        const big = scEl('span', 'sc-empty-star');
        big.appendChild(scIcon(SC_PATHS.star));
        empty.appendChild(big);
        empty.appendChild(scEl('b', '', t('shortcuts.empty_title')));
        empty.appendChild(scEl('p', '', t('shortcuts.empty_text')));
        body.appendChild(empty);
        body.appendChild(scEl('h3', 'home-section-title', t('shortcuts.suggestions')));
        const grid = scEl('div', 'sc-tiles');
        SC_SUGGESTIONS.filter(scKnown).forEach(id => grid.appendChild(scTile(id, () => scToggle(id), { plus: true })));
        body.appendChild(grid);
    } else {
        const head = scEl('div', 'sc-head');
        head.appendChild(scEl('h3', 'home-section-title', t('shortcuts.mine')));
        const edit = scBtn('sc-edit-btn', () => scEditOpen(false), t('shortcuts.edit'));
        edit.id = 'sc-edit-btn';
        edit.setAttribute('aria-haspopup', 'dialog');
        head.appendChild(edit);
        body.appendChild(head);
        const grid = scEl('div', 'sc-tiles');
        list.forEach(item => grid.appendChild(typeof item === 'string' ? scTile(item, () => scOpen(item)) : scTargetTile(item)));
        if (list.length < ShortcutsCore.MAX) {
            const add = scBtn('sc-tile is-add', () => scEditOpen(true));
            add.id = 'sc-add';
            const ico = scEl('span', 'sc-ico');
            ico.setAttribute('aria-hidden', 'true');
            ico.appendChild(scIcon(SC_PATHS.plus));
            add.appendChild(ico);
            add.appendChild(scEl('span', 'fr', t('shortcuts.add')));
            add.setAttribute('aria-haspopup', 'dialog');
            grid.appendChild(add);
        }
        body.appendChild(grid);
    }
    scDrawPrayers(body);
    body.appendChild(scEl('p', 'sc-tip', t('shortcuts.tip')));
}

// Les prières épinglées du Siddour (leurs raccourcis à lui), chargées avec son sommaire.
function scDrawPrayers(body) {
    if (typeof sdLoadIndex !== 'function' || typeof sdLoadPins !== 'function') return;
    const holder = scEl('div', 'sc-prayers');
    body.appendChild(holder);
    sdLoadIndex().then(() => {
        if (!holder.isConnected) return;
        const pins = sdLoadPins().map(sdRowByKey).filter(info => info && info.ids.length && !info.recueil && !info.tanakh);
        const head = scEl('div', 'sc-head');
        head.appendChild(scEl('h3', 'home-section-title', t('shortcuts.prayers')));
        head.appendChild(scBtn('sc-edit-btn', scEditPrayers, t('shortcuts.edit')));
        holder.appendChild(head);
        if (!pins.length) { holder.appendChild(scEl('p', 'sc-note', t('shortcuts.prayers_none'))); return; }
        const grid = scEl('div', 'sc-tiles');
        pins.forEach(info => {
            const b = scBtn('sc-tile', () => openSiddurSections(info.ids, info.title, null, info.rayonCtx));
            b.dataset.sec = 'siddour';
            const ico = scEl('span', 'sc-ico' + (info.he.length > 6 ? ' is-long' : ''), info.he);
            ico.lang = 'he';
            ico.dir = 'rtl';
            ico.setAttribute('aria-hidden', 'true');
            b.appendChild(ico);
            b.appendChild(scEl('span', 'fr', scName(info.title).replace(/ \(.*\)$/, '')));
            b.setAttribute('aria-label', scName(info.title));
            grid.appendChild(b);
        });
        holder.appendChild(grid);
    }).catch(() => { holder.remove(); });
}

// Les prières se choisissent dans le Siddour : on l'ouvre sur sa feuille « Mes raccourcis ».
function scEditPrayers() {
    if (typeof sdOpenPinsOnOpen === 'function') sdOpenPinsOnOpen();
    openTool('siddur', 'screen-tool-shortcuts');
}

// --- La feuille « Modifier » ---------------------------------------------------------------------------------------------------------------------
let scQuery = '';

function scEditOpen(toAdd) {
    scQuery = '';
    scEditDraw();
    readerSheetOpen('sc-edit');
    if (toAdd) {
        const search = document.getElementById('sc-search');
        if (search) search.scrollIntoView({ block: 'start' });
    }
}

function scRow(item, pinned, index, count) {
    const id = ShortcutsCore.keyOf(item);
    const tg = typeof item === 'string' ? null : ShortcutsCore.parseTarget(id);
    const base = tg ? tg.tool : id;
    const entry = { fr: scItemName(item) };
    const tool = HOME_ENTRIES[base];
    const where = scWhere(base);
    const row = scEl('div', 'sc-row');
    row.dataset.sec = tool.sec || where.sec;
    const he = tg ? item.he || tool.he : tool.he;
    const ico = scEl('span', 'sc-ico' + (he.length > 6 ? ' is-long' : ''), he);
    ico.lang = 'he';
    ico.dir = 'rtl';
    ico.setAttribute('aria-hidden', 'true');
    row.appendChild(ico);
    const text = scEl('span', 'sc-row-text');
    text.appendChild(scEl('b', '', scName(entry.fr)));
    text.appendChild(scEl('small', '', SC_TABS[where.tab] + ' · ' + where.title));
    row.appendChild(text);
    if (pinned) {
        const up = scBtn('sc-move', () => scMove(id, -1));
        up.appendChild(scIcon(SC_PATHS.up));
        up.setAttribute('aria-label', t('shortcuts.move_up', { name: entry.fr }));
        up.disabled = index === 0;
        const down = scBtn('sc-move', () => scMove(id, 1));
        down.appendChild(scIcon(SC_PATHS.down));
        down.setAttribute('aria-label', t('shortcuts.move_down', { name: entry.fr }));
        down.disabled = index === count - 1;
        row.appendChild(up);
        row.appendChild(down);
    }
    const on = pinned || scIsPinned(id);
    const tog = scBtn('sc-toggle' + (on ? ' is-on' : ''), () => scToggle(item));
    tog.appendChild(scIcon(on ? SC_PATHS.check : SC_PATHS.plus));
    tog.setAttribute('aria-pressed', on ? 'true' : 'false');
    tog.setAttribute('aria-label', t(on ? 'shortcuts.remove_named' : 'shortcuts.add_named', { name: entry.fr }));
    row.appendChild(tog);
    return row;
}

function scEditDraw() {
    const body = document.getElementById('sc-edit-body');
    if (!body) return;
    const panel = body.closest('.reader-sheet-panel');
    const top = panel ? panel.scrollTop : 0;
    toolClear(body);
    const list = scLoad();
    if (list.length) {
        const head = scEl('div', 'sc-group');
        head.appendChild(scEl('span', '', t('shortcuts.mine')));
        head.appendChild(scEl('small', '', t('shortcuts.count', { n: list.length, max: ShortcutsCore.MAX })));
        body.appendChild(head);
        list.forEach((item, i) => body.appendChild(scRow(item, true, i, list.length)));
    }
    body.appendChild(scEl('div', 'sc-group', t('shortcuts.add_title')));
    const wrap = scEl('div', 'search-bar-wrap sc-search');
    const bar = scEl('div', 'search-bar');
    bar.appendChild(scEl('span', 'search-bar-icon', '🔍'));
    const input = scEl('input', 'search-bar-input');
    input.type = 'search';
    input.id = 'sc-search';
    input.autocomplete = 'off';
    input.placeholder = t('shortcuts.search');
    input.setAttribute('aria-label', t('shortcuts.search'));
    input.value = scQuery;
    input.oninput = () => { scQuery = input.value; scDrawCatalogue(catalogue); };
    bar.appendChild(input);
    wrap.appendChild(bar);
    body.appendChild(wrap);
    const catalogue = scEl('div', 'sc-catalogue');
    catalogue.setAttribute('aria-live', 'polite');
    body.appendChild(catalogue);
    scDrawCatalogue(catalogue);
    if (panel) panel.scrollTop = top;
}

// Toutes les rubriques des onglets, dans l'ordre des onglets ; filtrées par la recherche (mêmes règles que la recherche de l'accueil).
function scDrawCatalogue(box) {
    toolClear(box);
    const pinned = scLoad();
    const found = scQuery.trim() && typeof SearchCore !== 'undefined' ? new Set(SearchCore.matchEntries(HOME_ENTRIES, scQuery).map(e => e.id)) : null;
    let any = false;
    Object.keys(SC_TABS).forEach(tab => {
        const ids = [];
        (HOME_LAYOUT[tab] || []).forEach(section => (section.ids || []).forEach(id => {
            if (ids.indexOf(id) < 0 && !ShortcutsCore.has(pinned, id) && HOME_ENTRIES[id] && (!found || found.has(id))) ids.push(id);
        }));
        if (!ids.length) return;
        any = true;
        box.appendChild(scEl('h4', 'sc-tab', SC_TABS[tab]));
        ids.forEach(id => box.appendChild(scRow(id, false)));
    });
    if (!any) box.appendChild(scEl('p', 'sc-note', scQuery.trim() ? t('shortcuts.search_none', { q: scQuery.trim() }) : t('shortcuts.all_added')));
}

// --- L'appui long sur une carte d'Étude, d'Explorer ou de Jouer --------------------------------------------------------------------------------
let scMenuEl = null;
let scMenuCleanup = null;
let scLongAt = 0;

function scMenuClose() {
    if (scMenuCleanup) { scMenuCleanup(); scMenuCleanup = null; }
    if (scMenuEl) { scMenuEl.remove(); scMenuEl = null; }
}

// Le même menu que celui des versets (css : .saved-menu) : le nom de la rubrique, « Ajouter aux raccourcis » (ou « Retirer »), « Ouvrir ».
function scMenuOpen(item, x, y) {
    scMenuClose();
    const id = ShortcutsCore.keyOf(item);
    const entry = { fr: scItemName(item) };
    const menu = scEl('div', 'saved-menu sc-menu');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', entry.fr);
    menu.appendChild(scEl('div', 'saved-menu-head', entry.fr));
    const add = (text, cls, run) => {
        const b = scBtn('saved-menu-btn' + (cls ? ' ' + cls : ''), () => { scMenuClose(); run(); }, text);
        b.setAttribute('role', 'menuitem');
        menu.appendChild(b);
    };
    const pinned = scIsPinned(id);
    add(t(pinned ? 'shortcuts.menu_remove' : 'shortcuts.menu_add'), pinned ? '' : 'is-save', () => scToggle(item));
    add(t('shortcuts.menu_open'), '', () => scOpen(item));
    document.body.appendChild(menu);
    const w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(x - w / 2, window.innerWidth - w - 8)) + 'px';
    menu.style.top = Math.max(8, y - h - 22 >= 8 ? y - h - 22 : Math.min(y + 26, window.innerHeight - h - 8)) + 'px';
    scMenuEl = menu;
    const away = ev => { if (scMenuEl && !scMenuEl.contains(ev.target)) scMenuClose(); };
    const key = ev => { if (ev.key === 'Escape') scMenuClose(); };
    const timer = setTimeout(() => {
        document.addEventListener('pointerdown', away, true);
        document.addEventListener('keydown', key, true);
        document.addEventListener('scroll', scMenuClose, true);
        window.addEventListener('resize', scMenuClose);
    }, 0);
    scMenuCleanup = () => {
        clearTimeout(timer);
        document.removeEventListener('pointerdown', away, true);
        document.removeEventListener('keydown', key, true);
        document.removeEventListener('scroll', scMenuClose, true);
        window.removeEventListener('resize', scMenuClose);
    };
    const first = menu.querySelector('button');
    if (first) first.focus({ preventScroll: true });
}

// La carte d'un onglet (data-entry : une rubrique) ou la couverture d'un livre de la Bibliothèque (data-sc : un endroit, en JSON).
function scCardItem(card) {
    if (card.dataset.entry) return card.dataset.entry;
    try { return JSON.parse(card.dataset.sc); } catch (e) { return null; }
}
function scLongPress(card, x, y) {
    const item = scCardItem(card);
    if (!item || !scKnown(ShortcutsCore.keyOf(item))) return;
    scLongAt = Date.now();
    if (typeof triggerHaptic === 'function') triggerHaptic('light');
    scMenuOpen(item, x, y);
}

// Installé une fois sur le contenu des onglets (les cartes y sont redessinées à chaque rendu) : l'appui long (doigt, stylet), le clic droit (souris),
// et le « clic » qui suit un appui long, avalé pour ne pas ouvrir la rubrique.
(function scInstall() {
    const installOn = (boxId) => {
        const box = document.getElementById(boxId);
        if (!box || box.dataset.scReady) return;
        box.dataset.scReady = '1';
        let timer = null;
        let start = null;
        const cancel = () => { if (timer) clearTimeout(timer); timer = null; };
        box.addEventListener('pointerdown', ev => {
            cancel();
            if (ev.pointerType === 'mouse' || !ev.isPrimary) return;
            const card = ev.target.closest && ev.target.closest('[data-entry], [data-sc]');
            if (!card) return;
            start = { x: ev.clientX, y: ev.clientY };
            timer = setTimeout(() => { timer = null; scLongPress(card, start.x, start.y); }, SC_PRESS_MS);
        });
        box.addEventListener('pointermove', ev => {
            if (timer && start && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > SC_PRESS_SLOP) cancel();
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => box.addEventListener(type, cancel));
        box.addEventListener('contextmenu', ev => {
            const card = ev.target.closest && ev.target.closest('[data-entry], [data-sc]');
            if (!card) return;
            ev.preventDefault();
            if (Date.now() - scLongAt < 900) return;   // le menu du système, après notre appui long : on le tait
            scLongPress(card, ev.clientX, ev.clientY);
        });
        box.addEventListener('click', ev => {
            if (Date.now() - scLongAt < 700) { ev.stopPropagation(); ev.preventDefault(); }
        }, true);
    };
    // Les cartes des onglets, et les couvertures de la Bibliothèque.
    const install = () => { installOn('home-content'); installOn('screen-tool-sefarim'); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
    else install();
})();
