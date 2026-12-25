// =========================================================================
// === LES TOMBEAUX DES GRANDS MAÎTRES (écran de la boîte à outils, onglet Explorer) ===
// =========================================================================
// Les 250 hilloulot majeures, tous rites et toutes époques, sur un planisphère MapLibre (les terres, les noms des pays, des mers et des villes des tombeaux), avec une liste, des filtres
// (statut du tombeau, époque, rite), une recherche et une fiche par maître. Chaque fiche renvoie à la bibliothèque (ses œuvres) et à la chaîne de transmission.
// Les points sont des REPÈRES (centre d'une ville, zone) et jamais l'emplacement exact d'une tombe : la fiche le dit. Les maîtres dont le lieu est inconnu,
// multiple ou vague restent dans la liste, sans point. Les données : data/kevarim/kevarim.json (js/kevarimCore.js, testé). Tout passe par textContent.
// Contenu historique et religieux (statuts des tombeaux, traditions) : à relire par une personne compétente.

const KEV_BORDERS_KEY = 'kevarimBorders';
const KEV_LAND = { light: '#e6dcc3', dark: '#3a3428' };
const KEV_VIEWS = {
    // Le planisphère s'ouvre sur l'Europe, l'Afrique du Nord et le Moyen-Orient, où sont presque tous les points (New York : en dézoomant).
    world: { bounds: [[-11, 25], [52, 58.5]] },
    israel: { bounds: [[34.1, 30.6], [36.0, 33.3]] }
};

let kevEntries = null;          // data/kevarim/kevarim.json (ses entrées), chargé une fois
let kevPromise = null;
let kevLand = null;
let kevZones = null;           // data/world-land-10-zones.json : la côte en 1:10 m autour des zones denses (facultatif)
let kevLandPromise = null;
let kevBorders = false;         // « Frontières actuelles » cochée (réglage gardé sur l'appareil)
let kevBordersData = null;      // { world, levant } : data/world-borders.json et data/levant-borders.json
let kevBordersPromise = null;
let kevMap = null;
let kevMapReady = false;
let kevFilters = { status: 'all', era: 'all', rite: 'all' };
let kevSort = 'alpha';                // ordre de la liste : alpha, annual ou chrono (réglage gardé sur l'appareil)
const KEV_SORT_KEY = 'kevarimSort';
let kevLabelLang = 'fr';              // les noms sur la carte : 'fr' ou 'he' (bouton A / א, réglage gardé sur l'appareil)
const KEV_LANG_KEY = 'kevarimLabelLang';
let kevView = 'world';
let kevSelectedId = '';
let kevSelectedKey = '';
let kevPendingId = '';          // un maître à montrer dès l'ouverture (depuis la bibliothèque)

function kevNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// Les entrées, chargées une fois ; null sans réseau ni cache (l'écran le dit, le reste de l'application fonctionne).
function kevLoad() {
    if (kevEntries) return Promise.resolve(kevEntries);
    if (!kevPromise) {
        kevPromise = fetch('data/kevarim/kevarim.json')
            .then(r => { if (!r.ok) throw new Error('kevarim'); return r.json(); })
            .then(json => Promise.all([translationFetch('kevarim/names.json'), translationFetch('kevarim/texts.json')]).then(([names, texts]) => {
                // Dans une autre langue : names = { id: [nom, présentation] } ; texts = { texte français : traduction } pour les autres champs de la fiche.
                const tx = v => (texts && v && texts[v]) || v;
                (json.entries || []).forEach(e => {
                    if (names && names[e.id]) [e.fr, e.bio] = names[e.id];
                    ['born', 'tombText', 'statusText', 'groupText', 'dateText', 'works'].forEach(f => { if (e[f]) e[f] = tx(e[f]); });
                    if (e.place && e.place.name) e.place.name = tx(e.place.name);
                });
                return json;
            }))
            .then(json => { kevEntries = Array.isArray(json.entries) ? KevarimCore.mergeSamePoints(json.entries) : null; return kevEntries; })
            .catch(() => { kevPromise = null; return null; });
    }
    return kevPromise;
}

// Les frontières actuelles (lignes seules) : le monde en 1:50 m, le Levant en 1:50 m par-dessus quand on zoome. Chargées à la première case cochée.
function kevLoadBorders() {
    if (kevBordersData) return Promise.resolve(true);
    if (!kevBordersPromise) {
        const get = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
        kevBordersPromise = Promise.all([get('data/world-borders.json'), get('data/levant-borders.json')])
            .then(a => { kevBordersData = { world: a[0], levant: a[1] }; return true; })
            .catch(() => { kevBordersPromise = null; return false; });
    }
    return kevBordersPromise;
}

function kevLoadLand() {
    if (kevLand) return Promise.resolve(true);
    if (!kevLandPromise) {
        // Les zones denses en 1:10 m sont un plus : sans elles, le fond 1:50 m suffit.
        const zones = fetch('data/world-land-10-zones.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
        kevLandPromise = fetch('data/world-land-50.json')
            .then(r => { if (!r.ok) throw new Error('land'); return r.json(); })
            .then(geo => zones.then(z => { kevZones = z; kevLand = geo; return true; }))
            .catch(() => { kevLandPromise = null; return false; });
    }
    return kevLandPromise;
}

// Ouvre l'écran sur un maître (depuis la bibliothèque : le retour ramène à `from`).
function openKevarim(from, id) {
    kevPendingId = id || '';
    openTool('kevarim', from);
}

function toolKevarimInit() {
    kevFilters = { status: 'all', era: 'all', rite: 'all' };
    kevView = 'world';
    try { kevBorders = localStorage.getItem(KEV_BORDERS_KEY) === '1'; } catch (e) { kevBorders = false; }
    try { const saved = localStorage.getItem(KEV_SORT_KEY); if (saved && KevarimCore.SORTS.some(x => x.id === saved)) kevSort = saved; } catch (e) { /* réglage non gardé */ }
    try { kevLabelLang = localStorage.getItem(KEV_LANG_KEY) === 'he' ? 'he' : 'fr'; } catch (e) { kevLabelLang = 'fr'; }
    if (typeof UI_SOURCES !== 'undefined' && UI_SOURCES) kevLabelLang = 'he';
    kevRenderBordersButton();
    kevRenderLangButtons();
    kevCloseSheet(false);
    kevSelectedId = '';
    kevSelectedKey = '';
    const input = toolEl('tool-kev-search');
    if (input && !input.dataset.bound) {
        input.dataset.bound = '1';
        input.addEventListener('input', kevRender);
    }
    if (input) input.value = '';
    const status = toolEl('tool-kev-status');
    status.textContent = t('tools.kevarim_loading');
    kevLoad().then(list => {
        if (!list) { status.textContent = t('tools.kevarim_error'); return null; }
        status.textContent = '';
        const asked = !!kevPendingId;
        if (kevPendingId) {
            const e = KevarimCore.byId(list, kevPendingId);
            if (e) { kevSelectedId = e.id; kevSelectedKey = e.place ? e.place.key : ''; }
            kevPendingId = '';
        }
        kevRender();
        // Un maître demandé (bandeau des hilloulot, bibliothèque) : on arrive sur sa fiche, sous la carte.
        if (asked) requestAnimationFrame(() => { const card = toolEl('tool-kev-fiche').querySelector('.kev-card'); if (card) card.scrollIntoView({ block: 'start' }); });
        return kevLoadLand().then(ok => (typeof countriesLoad === 'function' ? countriesLoad().then(() => ok, () => ok) : ok));
    }).then(ok => {
        if (ok === null || ok === undefined) return;
        if (!ok) { status.textContent = t('tools.countries_error'); return; }
        return typeof atlasLoadLibrary === 'function' ? atlasLoadLibrary() : false;
    }).then(ok => {
        if (ok === undefined) return;
        if (!ok) { status.textContent = t('tools.countries_no_map'); return; }
        kevEnsureMap();
    });
}

// --- Les filtres -------------------------------------------------------------------------------------------------
// Trois boutons sur une ligne (statut, époque, rite) : chacun ouvre un volet avec ses choix et leur effectif. Le choix fait s'affiche
// dans le bouton, avec une croix pour le retirer.
const KEV_FILTER_KINDS = ['status', 'era', 'rite'];
let kevSheetKind = '';
let kevSheetReturn = null;      // le bouton qui a ouvert le volet : il reprend le focus à la fermeture

function kevFiltered() {
    if (!kevEntries) return [];
    const input = toolEl('tool-kev-search');
    return KevarimCore.filter(kevEntries, { status: kevFilters.status, era: kevFilters.era, rite: kevFilters.rite, query: input ? input.value : '' });
}

function kevSetFilter(kind, id) {
    kevFilters[kind] = id || 'all';
    kevRender();
}

function kevChip(label, pressed, onclick, color) {
    const btn = kevNode('button', 'tool-history-chip is-date', label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    if (color) btn.style.setProperty('--kev-c', color);
    if (color) btn.classList.add('kev-chip-status');
    btn.onclick = onclick;
    return btn;
}

// Les choix d'un filtre, avec leur effectif : celui-ci tient compte des AUTRES filtres et de la recherche, pas du filtre lui-même.
function kevFilterOptions(kind) {
    const K = KevarimCore;
    const input = toolEl('tool-kev-search');
    const counts = K.count(K.filter(kevEntries || [], Object.assign({}, kevFilters, { [kind]: 'all', query: input ? input.value : '' })), kind);
    const list = kind === 'status' ? K.STATUSES : kind === 'era' ? K.ERAS : K.RITES;
    const prefix = kind === 'status' ? 'tools.kevarim_status_' : kind === 'era' ? 'tools.kevarim_era_' : 'tools.kevarim_rite_';
    return list.map(x => ({ id: x.id, fr: t(prefix + x.id), color: x.color || '', n: counts[x.id] || 0 }));
}

function kevRenderFilters() {
    const host = toolEl('tool-kev-filters');
    toolClear(host);
    KEV_FILTER_KINDS.forEach(kind => {
        const current = kevFilters[kind];
        const chosen = current !== 'all' ? kevFilterOptions(kind).find(o => o.id === current) : null;
        const box = kevNode('div', 'kev-filter' + (chosen ? ' is-on' : ''));
        const open = kevNode('button', 'kev-filter-open');
        open.type = 'button';
        open.setAttribute('aria-haspopup', 'dialog');
        if (chosen && chosen.color) {
            const dot = kevNode('span', 'kev-dot');
            dot.style.setProperty('--kev-c', chosen.color);
            dot.setAttribute('aria-hidden', 'true');
            open.appendChild(dot);
        }
        open.appendChild(kevNode('span', 'kev-filter-text', chosen ? chosen.fr : t('tools.kevarim_btn_' + kind)));
        if (!chosen) open.appendChild(kevNode('span', 'kev-filter-caret', '▾'));
        open.setAttribute('aria-label', t('tools.kevarim_filter_' + kind) + ' : ' + (chosen ? chosen.fr : t('tools.kevarim_filter_all')));
        open.onclick = () => kevOpenSheet(kind, open);
        box.appendChild(open);
        if (chosen) {
            const clear = kevNode('button', 'kev-filter-clear', '✕');
            clear.type = 'button';
            clear.setAttribute('aria-label', t('tools.kevarim_filter_clear', { name: chosen.fr }));
            clear.onclick = () => { kevSetFilter(kind, 'all'); const b = toolEl('tool-kev-filters').querySelectorAll('.kev-filter-open')[KEV_FILTER_KINDS.indexOf(kind)]; if (b) b.focus(); };
            box.appendChild(clear);
        }
        host.appendChild(box);
    });
    // Le bouton A / א (langue des noms sur la carte) termine la ligne des filtres, calé à droite.
    const lang = kevNode('div', 'kev-lang');
    lang.id = 'tool-kev-lang';
    lang.setAttribute('role', 'group');
    lang.setAttribute('aria-label', t('tools.kevarim_lang_aria'));
    host.appendChild(lang);
    kevRenderLangButtons();
}

// Le volet des choix d'un filtre : il monte du bas de l'écran. Toucher un choix l'applique et ferme le volet.
function kevOpenSheet(kind, from) {
    kevSheetKind = kind;
    kevSheetReturn = from || null;
    let back = toolEl('tool-kev-sheet');
    if (!back) {
        back = kevNode('div', 'kev-sheet-back');
        back.id = 'tool-kev-sheet';
        back.onclick = ev => { if (ev.target === back) kevCloseSheet(true); };
        back.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') { ev.preventDefault(); kevCloseSheet(true); }
            if (ev.key === 'Tab') {     // le focus reste dans le volet
                const items = Array.from(back.querySelectorAll('button'));
                if (!items.length) return;
                const first = items[0], last = items[items.length - 1];
                if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
                else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
            }
        });
        toolEl('screen-tool-kevarim').appendChild(back);
    }
    toolClear(back);
    const sheet = kevNode('div', 'kev-sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'tool-kev-sheet-title');
    const head = kevNode('div', 'kev-sheet-head');
    const title = kevNode('h3', 'kev-sheet-title', t('tools.kevarim_filter_' + kind));
    title.id = 'tool-kev-sheet-title';
    head.appendChild(title);
    const close = kevNode('button', 'kev-sheet-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', t('tools.kevarim_sheet_close'));
    close.onclick = () => kevCloseSheet(true);
    head.appendChild(close);
    sheet.appendChild(head);
    const opts = kevFilterOptions(kind);
    const total = opts.reduce((sum, o) => sum + o.n, 0);
    const list = kevNode('div', 'kev-sheet-list');
    const add = (id, label, n, color) => {
        const on = kevFilters[kind] === id;
        const b = kevNode('button', 'kev-opt' + (on ? ' is-on' : ''));
        b.type = 'button';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        const name = kevNode('span', 'kev-opt-name');
        if (color) {
            const dot = kevNode('span', 'kev-dot');
            dot.style.setProperty('--kev-c', color);
            dot.setAttribute('aria-hidden', 'true');
            name.appendChild(dot);
        }
        name.appendChild(kevNode('span', '', label));
        b.appendChild(name);
        b.appendChild(kevNode('span', 'kev-opt-n', String(n)));
        if (!n && !on) b.classList.add('is-empty');
        b.onclick = () => { kevCloseSheet(true); kevSetFilter(kind, id); };
        list.appendChild(b);
    };
    add('all', t('tools.kevarim_filter_all_' + kind), total, '');
    opts.forEach(o => add(o.id, o.fr, o.n, o.color));
    sheet.appendChild(list);
    // Les maîtres sans rite indiqué (patriarches, tannaïm…) ne relèvent d'aucun des trois : le total « Tous les rites » les compte.
    if (kind === 'rite') sheet.appendChild(kevNode('p', 'tool-small kev-sheet-note', t('tools.kevarim_rite_note')));
    back.appendChild(sheet);
    motionEnter(back);
    back.hidden = false;
    document.body.classList.add('kev-sheet-open');
    const on = sheet.querySelector('.kev-opt.is-on') || sheet.querySelector('.kev-opt');
    if (on) on.focus();
}

function kevCloseSheet(restoreFocus) {
    const back = toolEl('tool-kev-sheet');
    if (back && !back.hidden) motionLeave(back, () => { back.hidden = true; });
    document.body.classList.remove('kev-sheet-open');
    kevSheetKind = '';
    if (restoreFocus && kevSheetReturn && kevSheetReturn.isConnected) kevSheetReturn.focus();
    kevSheetReturn = null;
}

// --- Le tri de la liste (au-dessus de la liste) ---------------------------------------------------------------------
function kevRenderSort(list) {
    const title = toolEl('tool-kev-list-title');
    if (title) title.textContent = t('tools.kevarim_list_title', { n: list.length });
    const sel = toolEl('tool-kev-sort');
    if (sel && !sel.options.length) {
        KevarimCore.SORTS.forEach(so => {
            const o = document.createElement('option');
            o.value = so.id;
            o.textContent = t('tools.kevarim_sort_' + so.id);
            sel.appendChild(o);
        });
    }
    if (sel) sel.value = kevSort;
    const note = toolEl('tool-kev-sort-note');
    if (note) {
        note.textContent = t('tools.kevarim_sort_chrono_note');
        note.hidden = kevSort !== 'chrono';
    }
}

function kevSetSort(id) {
    if (!KevarimCore.SORTS.some(x => x.id === id)) return;
    kevSort = id;
    try { localStorage.setItem(KEV_SORT_KEY, id); } catch (e) { /* stockage indisponible : réglage non gardé */ }
    kevRender();
}

// --- Les groupes de la liste (mois, lettre ou siècle) et le saut vers l'un d'eux ------------------------------------
function kevRoman(n) {
    let out = '';
    [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { out += r; n -= v; } });
    return out;
}

// { he, label } : le titre hébreu (mois, lettre) et le titre dans la langue de l'application ; l'un des deux peut manquer.
function kevGroupTitle(g) {
    if (g.kind === 'month') return { he: KevarimCore.MONTH_HE[g.month], label: KevarimCore.MONTH_FR[g.month] };
    if (g.kind === 'letter') return { he: g.letter, label: '' };
    if (g.kind === 'century') return { he: '', label: t(g.century === 1 ? 'tools.kevarim_century_first' : 'tools.kevarim_century', { r: kevRoman(g.century) }) };
    if (g.kind === 'bible') return { he: '', label: t('tools.kevarim_group_bible') };
    if (g.kind === 'bce') return { he: '', label: t('tools.kevarim_group_bce') };
    return { he: '', label: t('tools.kevarim_group_none_' + kevSort) };
}

// La seconde liste déroulante : les groupes présents ; choisir l'un d'eux fait défiler jusqu'à son titre.
function kevRenderJump(groups) {
    const sel = toolEl('tool-kev-jump');
    if (!sel) return;
    toolClear(sel);
    const first = document.createElement('option');
    first.value = '';
    first.textContent = t('tools.kevarim_jump_' + kevSort);
    sel.appendChild(first);
    groups.forEach(g => {
        const title = kevGroupTitle(g);
        const o = document.createElement('option');
        o.value = g.key;
        o.textContent = [title.label, title.he].filter(Boolean).join(' · ') + ' (' + g.entries.length + ')';
        sel.appendChild(o);
    });
    sel.disabled = !groups.length;
}

function kevJump(key) {
    const sel = toolEl('tool-kev-jump');
    const head = Array.from(toolEl('tool-kev-list').querySelectorAll('.kev-group')).find(el => el.dataset.group === key);
    if (sel) sel.value = '';    // le bouton revient à son intitulé : on peut rechoisir le même groupe
    if (head) head.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function kevRender() {
    if (!kevEntries) return;
    const list = kevFiltered();
    kevRenderFilters();
    const placed = list.filter(e => e.place).length;
    toolEl('tool-kev-count').textContent = t('tools.kevarim_count', { n: list.length, placed: placed });
    kevRenderViews();
    kevRenderLegend(list);
    kevRenderSort(list);
    const groups = KevarimCore.sections(list, kevSort);
    kevRenderJump(groups);
    kevRenderList(groups);
    kevRenderFiche(list);
    kevUpdateMap(list);
}

// --- Les commandes de la carte : la vue et les frontières (au-dessus), la légende (sur la carte) --------------------------------------------
function kevRenderViews() {
    const host = toolEl('tool-kev-views');
    toolClear(host);
    ['world', 'israel'].forEach(id => {
        const b = kevNode('button', 'kev-map-pill', t('tools.kevarim_view_' + id));
        b.type = 'button';
        b.setAttribute('aria-pressed', kevView === id ? 'true' : 'false');
        b.onclick = () => { kevView = id; kevRenderViews(); kevFitView(); };
        host.appendChild(b);
    });
}

// Le bouton A / א : les noms des pays, des mers et des villes en français ou en hébreu.
function kevRenderLangButtons() {
    const host = toolEl('tool-kev-lang');
    if (!host) return;
    toolClear(host);
    [['fr', 'A'], ['he', 'א']].forEach(([id, text]) => {
        const b = kevNode('button', 'kev-lang-btn', text);
        b.type = 'button';
        if (id === 'he') { b.setAttribute('lang', 'he'); b.classList.add('is-he'); }
        b.setAttribute('aria-label', t('tools.kevarim_lang_' + id));
        b.setAttribute('aria-pressed', kevLabelLang === id ? 'true' : 'false');
        b.onclick = () => kevSetLabelLang(id);
        host.appendChild(b);
    });
}

function kevSetLabelLang(id) {
    kevLabelLang = id === 'he' ? 'he' : 'fr';
    try { localStorage.setItem(KEV_LANG_KEY, kevLabelLang); } catch (e) { /* stockage indisponible : réglage non gardé */ }
    kevRenderLangButtons();
    if (kevMapReady) kevBuildLabels(kevFiltered());
}

function kevRenderBordersButton() {
    const b = toolEl('tool-kev-borders');
    if (b) b.setAttribute('aria-pressed', kevBorders ? 'true' : 'false');
}

// La légende : la couleur des points dit le statut du tombeau. Seuls les statuts présents sur la carte y figurent.
function kevRenderLegend(list) {
    const host = toolEl('tool-kev-legend');
    if (!host) return;
    toolClear(host);
    const present = {};
    KevarimCore.groups(list).forEach(g => { present[g.status] = true; });
    KevarimCore.STATUSES.forEach(s => {
        if (!present[s.id]) return;
        const item = kevNode('span', 'kev-legend-item');
        item.setAttribute('role', 'listitem');
        const dot = kevNode('span', 'kev-dot');
        dot.style.setProperty('--kev-c', s.color);
        dot.setAttribute('aria-hidden', 'true');
        item.appendChild(dot);
        item.appendChild(kevNode('span', '', t('tools.kevarim_legend_' + s.id)));
        host.appendChild(item);
    });
    host.hidden = !host.childNodes.length;
}

// --- La liste -----------------------------------------------------------------------------------------------------
function kevStatusPill(status) {
    const s = KevarimCore.statusOf(status);
    const pill = kevNode('span', 'kev-pill', t('tools.kevarim_status_' + status));
    pill.style.setProperty('--kev-c', s.color);
    return pill;
}

function kevRenderList(groups) {
    const host = toolEl('tool-kev-list');
    toolClear(host);
    if (!groups.length) { host.appendChild(kevNode('p', 'tool-small', t('tools.kevarim_none'))); return; }
    groups.forEach(g => {
        const title = kevGroupTitle(g);
        const head = kevNode('h4', 'kev-group');
        head.dataset.group = g.key;
        if (title.label) head.appendChild(kevNode('span', 'kev-group-label', title.label));
        if (title.he) {
            const he = kevNode('span', 'kev-group-he', title.he);
            he.setAttribute('lang', 'he');
            he.setAttribute('dir', 'rtl');
            head.appendChild(he);
        }
        host.appendChild(head);
        g.entries.forEach(e => host.appendChild(kevListItem(e)));
    });
}

function kevListItem(e) {
    const item = kevNode('button', 'kev-item' + (e.id === kevSelectedId ? ' is-selected' : ''));
    item.type = 'button';
    item.setAttribute('aria-pressed', e.id === kevSelectedId ? 'true' : 'false');
    const names = kevNode('span', 'kev-names');
    names.appendChild(kevNode('strong', 'kev-fr', e.fr));
    const he = kevNode('span', 'kev-he', e.he);
    he.setAttribute('lang', 'he');
    he.setAttribute('dir', 'rtl');
    names.appendChild(he);
    item.appendChild(names);
    const meta = kevNode('span', 'kev-meta');
    meta.appendChild(kevStatusPill(e.status));
    const hl = KevarimCore.hilloulaLabel(e);
    meta.appendChild(kevNode('span', 'tool-small', (hl ? '🕯️ ' + hl + ' · ' : '') + (e.place ? e.place.name : t('tools.kevarim_unplaced_short'))));
    item.appendChild(meta);
    item.onclick = () => kevSelect(e, true);
    return item;
}

function kevSelect(e, fly) {
    kevSelectedId = e ? e.id : '';
    kevSelectedKey = e && e.place ? e.place.key : '';
    kevRender();
    const fiche = toolEl('tool-kev-fiche');
    if (fiche && fiche.scrollIntoView) fiche.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (fly && e && e.place && kevMapReady) kevMap.flyTo({ center: [e.place.lon, e.place.lat], zoom: Math.max(kevMap.getZoom(), 5), duration: 700 });
}

// --- La fiche -----------------------------------------------------------------------------------------------------
function kevFact(dl, label, value) {
    if (!value) return;
    dl.appendChild(kevNode('dt', '', label));
    dl.appendChild(kevNode('dd', '', value));
}

function kevRenderFiche(list) {
    const K = KevarimCore;
    const host = toolEl('tool-kev-fiche');
    toolClear(host);
    const e = kevSelectedId ? K.byId(kevEntries, kevSelectedId) : null;
    const group = kevSelectedKey ? K.groups(kevEntries).find(g => g.key === kevSelectedKey) : null;
    if (!e && !group) { host.appendChild(kevNode('p', 'tool-small', t('tools.kevarim_hint'))); return; }
    // Plusieurs maîtres au même point (Hébron : six) : on les propose, le maître choisi est en dessous.
    if (group && group.entries.length > 1) {
        host.appendChild(kevNode('p', 'tool-small', t('tools.kevarim_here', { place: group.name, n: group.entries.length })));
        const chips = kevNode('div', 'tool-history-chips');
        group.entries.forEach(x => chips.appendChild(kevChip(x.fr, x.id === kevSelectedId, () => kevSelect(x, false), '')));
        host.appendChild(chips);
    }
    if (!e) return;
    const card = kevNode('article', 'kev-card');
    const head = kevNode('h3', 'kev-card-title', e.fr);
    const he = kevNode('span', 'kev-he', e.he);
    he.setAttribute('lang', 'he');
    he.setAttribute('dir', 'rtl');
    head.appendChild(he);
    card.appendChild(head);
    card.appendChild(kevNode('p', 'tool-small', e.bio));
    const dl = kevNode('dl', 'lib-facts');
    const hl = K.hilloulaLabel(e);
    kevFact(dl, t('tools.kevarim_f_hilloula'), hl ? hl + (e.hilloula.kind === 'tradition' ? ' · ' + t('tools.zm_hil_tradition') : '') : t('tools.kevarim_no_hilloula'));
    kevFact(dl, t('tools.kevarim_f_death'), KevarimCore.deathLabel(e));
    kevFact(dl, t('tools.kevarim_f_tomb'), e.tombText);
    kevFact(dl, t('tools.kevarim_f_status'), e.statusText);
    kevFact(dl, t('tools.kevarim_f_born'), e.born);
    kevFact(dl, t('tools.kevarim_f_group'), e.groupText);
    kevFact(dl, t('tools.kevarim_f_works'), e.works && e.works !== '—' ? e.works : '');
    card.appendChild(dl);
    card.appendChild(kevNode('p', 'tool-small kev-precision', e.place
        ? t('tools.kevarim_precision', { place: e.place.name, precision: t('tools.kevarim_precision_' + e.place.precision) })
        : t('tools.kevarim_unplaced')));
    const actions = kevNode('div', 'lib-actions');
    card.appendChild(actions);
    // Le bouton ne sert qu'à recentrer : il n'apparaît que si le point est sorti de la vue de la carte.
    if (e.place && kevMapReady && !kevMap.getBounds().contains([e.place.lon, e.place.lat])) {
        const b = kevNode('button', 'btn', t('tools.kevarim_see_map'));
        b.type = 'button';
        b.onclick = () => kevMap.flyTo({ center: [e.place.lon, e.place.lat], zoom: Math.max(kevMap.getZoom(), 6), duration: 700 });
        actions.appendChild(b);
    }
    if (e.authorId && typeof LibraryCore !== 'undefined' && LibraryCore.worksOf(e.authorId).length && typeof openLibrary === 'function') {
        const b = kevNode('button', 'btn', '📚 ' + t('tools.kevarim_open_library', { n: LibraryCore.worksOf(e.authorId).length }));
        b.type = 'button';
        b.onclick = () => openLibrary('screen-tool-kevarim', e.authorId);
        actions.appendChild(b);
    }
    const who = e.authorId && typeof TransmissionCore !== 'undefined' ? TransmissionCore.byId(e.authorId) : null;
    if (who) {
        const b = kevNode('button', 'btn', '🔗 ' + t('tools.library_open_chain', { name: who.fr }));
        b.type = 'button';
        b.onclick = () => { openTool(who.hass ? 'hassidout' : 'transmission', 'screen-tool-kevarim'); trGoTo(who.id); };
        actions.appendChild(b);
    }
    host.appendChild(card);
}

// --- La carte ------------------------------------------------------------------------------------------------------
// Détruit la carte pour la recréer aux couleurs du thème courant (voir biblical-base.js : le thème peut changer après sa création).
let kevMapTheme = '';
function kevDisposeMap() {
    if (kevMap) { try { kevMap.remove(); } catch (e) { } }
    kevMap = null;
    kevMapReady = false;
    kevLabels = [];
    const host = toolEl('tool-kev-labels');
    if (host) toolClear(host);
}

function kevThemeChanged() {
    if (!kevMap || kevMapTheme === countriesTheme()) return;
    const container = document.getElementById('tool-kev-map');
    kevDisposeMap();
    if (container && container.offsetParent !== null) kevEnsureMap();
}

function kevEnsureMap() {
    if (!kevLand || !kevEntries) return;
    if (kevMap && kevMapTheme !== countriesTheme()) kevDisposeMap();
    if (kevMap) { kevMap.resize(); return; }
    const theme = countriesTheme();
    kevMapTheme = theme;
    let map;
    try {
        map = new maplibregl.Map({
            container: 'tool-kev-map',
            style: { version: 8, sources: {}, layers: [{ id: 'ocean', type: 'background', paint: { 'background-color': COUNTRIES_OCEAN[theme] } }] },
            bounds: KEV_VIEWS[kevView].bounds,
            fitBoundsOptions: { padding: 12 },
            minZoom: 0.6,
            maxZoom: 12,
            renderWorldCopies: false,
            attributionControl: false,
            dragRotate: false,
            pitchWithRotate: false
        });
    } catch (e) {
        toolEl('tool-kev-status').textContent = t('tools.countries_no_webgl');
        return;
    }
    kevMap = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    const wrap = map.getContainer().parentNode;
    if (wrap) {
        wrap.style.setProperty('--kev-land', KEV_LAND[theme]);
        wrap.style.setProperty('--kev-sea', COUNTRIES_OCEAN[theme]);
    }
    map.touchZoomRotate.disableRotation();
    map.on('load', () => {
        map.addSource('land', { type: 'geojson', data: kevLand });
        map.addLayer({ id: 'land-fill', type: 'fill', source: 'land', paint: { 'fill-color': KEV_LAND[theme] } });
        // Le Levant plus fin (Natural Earth 1:50 m, le fond des cartes bibliques) par-dessus le planisphère, pour la vue « Terre d'Israël ».
        if (typeof countriesData !== 'undefined' && countriesData && countriesData.geo) {
            map.addSource('levant', { type: 'geojson', data: countriesData.geo });
            map.addLayer({ id: 'levant-fill', type: 'fill', source: 'levant', paint: { 'fill-color': KEV_LAND[theme] } });
            map.addLayer({ id: 'levant-seams', type: 'line', source: 'levant', paint: { 'line-color': KEV_LAND[theme], 'line-width': 1.4 } });
        }
        map.addLayer({ id: 'land-line', type: 'line', source: 'land', paint: { 'line-color': theme === 'dark' ? '#6b6250' : '#bfae86', 'line-width': 0.6 } });
        // Les zones denses (New York, Maroc et Andalousie, Europe de l'Ouest, Baltique) : la côte en 1:10 m par-dessus le fond 1:50 m, à partir du zoom 5 ;
        // un rectangle de mer efface d'abord la côte 1:50 m, pour qu'il ne reste qu'un seul tracé.
        if (kevZones) {
            const kind = k => ['==', ['get', 'kind'], k];
            map.addSource('land-zones', { type: 'geojson', data: kevZones });
            map.addLayer({ id: 'zones-sea', type: 'fill', source: 'land-zones', minzoom: 5, filter: kind('sea'), paint: { 'fill-color': COUNTRIES_OCEAN[theme] } });
            map.addLayer({ id: 'zones-land', type: 'fill', source: 'land-zones', minzoom: 5, filter: kind('land'), paint: { 'fill-color': KEV_LAND[theme] } });
            map.addLayer({ id: 'zones-coast', type: 'line', source: 'land-zones', minzoom: 5, filter: kind('coast'), paint: { 'line-color': theme === 'dark' ? '#6b6250' : '#bfae86', 'line-width': 0.6 } });
        }
        // Les frontières (cachées tant que la case n'est pas cochée) : sous les points. Le monde hors du Levant, le Levant (plus fin) à tous les zooms : jamais deux tracés pour la même frontière.
        const bcolor = theme === 'dark' ? '#d9cfae' : '#7a6a43';
        const vis = kevBorders ? 'visible' : 'none';
        map.addSource('borders-world', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addSource('borders-levant', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'borders-world', type: 'line', source: 'borders-world', layout: { visibility: vis }, paint: { 'line-color': bcolor, 'line-width': 1, 'line-opacity': 0.8, 'line-dasharray': [3, 2] } });
        map.addLayer({ id: 'borders-levant', type: 'line', source: 'borders-levant', layout: { visibility: vis }, paint: { 'line-color': bcolor, 'line-width': 1, 'line-opacity': 0.85, 'line-dasharray': [3, 2] } });
        map.addSource('kev', { type: 'geojson', data: KevarimCore.geojson(kevFiltered()) });
        map.addLayer({ id: 'kev-halo', type: 'circle', source: 'kev', paint: { 'circle-radius': ['step', ['get', 'n'], 7, 2, 9, 4, 11], 'circle-color': '#ffffff', 'circle-opacity': 0.9 } });
        map.addLayer({ id: 'kev-dot', type: 'circle', source: 'kev', paint: { 'circle-radius': ['step', ['get', 'n'], 5, 2, 7, 4, 9], 'circle-color': ['get', 'color'] } });
        map.addLayer({ id: 'kev-selected', type: 'circle', source: 'kev', filter: ['==', ['get', 'key'], ''], paint: { 'circle-radius': 13, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': theme === 'dark' ? '#f3e7cf' : '#141d23', 'circle-stroke-width': 2.5 } });
        kevMapReady = true;
        kevApplyBorders();
        map.on('click', 'kev-dot', ev => {
            const f = ev.features && ev.features[0];
            if (!f) return;
            const g = KevarimCore.groups(kevEntries).find(x => x.key === f.properties.key);
            if (!g) return;
            const visible = kevFiltered().filter(x => x.place && x.place.key === g.key);
            kevSelectedKey = g.key;
            kevSelectedId = visible.length === 1 ? visible[0].id : '';
            kevRender();
            const fiche = toolEl('tool-kev-fiche');
            if (fiche && fiche.scrollIntoView) fiche.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
        map.on('move', kevScheduleLabels);
        map.on('resize', kevScheduleLabels);
        map.on('mouseenter', 'kev-dot', () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'kev-dot', () => { map.getCanvas().style.cursor = ''; });
        // Quand la carte bouge, le bouton « Voir sur la carte » suit : présent si le maître est sorti de la vue, absent sinon.
        map.on('moveend', () => { if (kevSelectedId) kevRenderFiche(kevFiltered()); });
        kevUpdateMap(kevFiltered());
        kevRenderFiche(kevFiltered());
    });
    map.on('error', () => {});
}

function kevUpdateMap(list) {
    if (!kevMapReady || !kevMap) return;
    const src = kevMap.getSource('kev');
    if (src) src.setData(KevarimCore.geojson(list));
    kevMap.setFilter('kev-selected', ['==', ['get', 'key'], kevSelectedKey]);
    kevBuildLabels(list);
}

// --- Les noms sur la carte -------------------------------------------------------------------------------------------
// Des étiquettes HTML posées par-dessus la carte (la police de l'application, sans fichier de glyphes à embarquer) :
// les pays d'aujourd'hui et les mers en vue d'ensemble, les villes des tombeaux à côté de leurs points. Les noms ne se
// chevauchent jamais : le plus important passe d'abord (villes, puis mers, puis pays), les autres sont cachés jusqu'au zoom suivant.
let kevLabels = [];             // [{ el, kind, lon, lat, w, h, minZoom, maxZoom }]
let kevLabelDots = [];          // les points visibles [{ lon, lat, r }] : les noms de pays et de mers ne les recouvrent pas
let kevLabelFrame = 0;

// Le rayon d'un point avec son liseré blanc, comme dans la couche « kev-halo » (7, 9 ou 11 px selon le nombre de maîtres).
function kevDotRadius(n) { return n >= 4 ? 11 : n >= 2 ? 9 : 7; }

function kevBuildLabels(list) {
    const host = toolEl('tool-kev-labels');
    if (!host) return;
    toolClear(host);
    const K = KevarimCore;
    const he = kevLabelLang === 'he';
    const make = (kind, name, extra) => {
        // En hébreu, le nom hébreu quand on l'a (sinon le français reste).
        const heb = he && extra.he;
        const el = kevNode('span', 'kev-label is-' + kind + (heb ? ' is-he' : ''), heb ? extra.he : name);
        if (heb) { el.setAttribute('lang', 'he'); el.setAttribute('dir', 'rtl'); }
        host.appendChild(el);
        return Object.assign({ el, kind, w: 0, h: 0, minZoom: 0, maxZoom: 24 }, extra);
    };
    kevLabels = [];
    K.cityLabels(list).forEach((c, i) => kevLabels.push(make('city', c.name, { he: c.he, lon: c.lon, lat: c.lat, rank: i, r: kevDotRadius(c.atPoint) })));
    K.SEAS.forEach(m => kevLabels.push(make('sea', m.name, { he: m.he, lon: m.lon, lat: m.lat, minZoom: m.minZoom || 0, maxZoom: m.maxZoom || 24 })));
    K.COUNTRIES.forEach(c => kevLabels.push(make('country', c.name, { he: c.he, lon: c.lon, lat: c.lat, maxZoom: K.COUNTRY_MAX_ZOOM })));
    kevLabelDots = K.groups(list).map(g => ({ lon: g.lon, lat: g.lat, r: kevDotRadius(g.entries.length) }));
    // Une seule mesure par nom (la carte bouge souvent, les noms jamais).
    kevLabels.forEach(l => { l.w = Math.ceil(l.el.offsetWidth); l.h = Math.ceil(l.el.offsetHeight); });
    kevLayoutLabels();
}

function kevScheduleLabels() {
    if (kevLabelFrame) return;
    kevLabelFrame = requestAnimationFrame(() => { kevLabelFrame = 0; kevLayoutLabels(); });
}

// Les rectangles déjà occupés par les commandes posées sur la carte (légende, zoom), dans le repère de la carte.
function kevControlRects(wrap) {
    const base = wrap.getBoundingClientRect();
    const out = [];
    wrap.querySelectorAll('.kev-legend, .maplibregl-ctrl-top-right .maplibregl-ctrl').forEach(el => {
        if (el.hidden) return;
        const r = el.getBoundingClientRect();
        if (r.width && r.height) out.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
    });
    return out;
}

function kevLayoutLabels() {
    if (!kevMapReady || !kevMap || !kevLabels.length) return;
    const K = KevarimCore;
    const canvas = kevMap.getContainer();
    const wrap = canvas.parentNode;
    const box = { w: canvas.clientWidth, h: canvas.clientHeight };
    if (!box.w || !box.h) return;
    const z = kevMap.getZoom();
    const pt = l => kevMap.project([l.lon, l.lat]);
    const taken = kevControlRects(wrap);
    // Les points comptent comme des obstacles pour tous les noms : une ville se pose à côté de son point, jamais dessus.
    kevLabelDots.forEach(d => { const p = pt(d); taken.push({ x: p.x - d.r, y: p.y - d.r, w: 2 * d.r, h: 2 * d.r, soft: true }); });
    const visible = l => z >= l.minZoom && z < l.maxZoom;
    // Le nom d'une ville se pose juste à côté de son point (à droite, sinon à gauche, au-dessus, au-dessous), hors de la marge qui l'entoure.
    const cities = kevLabels.filter(l => l.kind === 'city' && visible(l)).map(l => {
        const p = pt(l);
        const d = l.r + 4;
        // Les grandes villes (les CITY_TOP premières) peuvent recouvrir un point voisin : sinon Jérusalem, entourée de points, n'aurait jamais son nom.
        return { id: l, w: l.w, h: l.h, overSoft: l.rank < K.CITY_TOP, spots: [
            { x: p.x + d, y: p.y - l.h / 2 }, { x: p.x - d - l.w, y: p.y - l.h / 2 },
            { x: p.x - l.w / 2, y: p.y - d - l.h }, { x: p.x - l.w / 2, y: p.y + d }
        ] };
    });
    const centred = kind => kevLabels.filter(l => l.kind === kind && visible(l)).map(l => {
        const p = pt(l);
        return { id: l, w: l.w, h: l.h, spots: [{ x: p.x - l.w / 2, y: p.y - l.h / 2 }] };
    });
    // Les identifiants sont les objets eux-mêmes : on note le résultat sur chaque étiquette.
    kevLabels.forEach(l => { l.pos = null; });
    const place = (items, opts) => {
        const keyed = items.map((it, i) => Object.assign({}, it, { id: i }));
        const pos = K.layoutLabels(keyed, taken, Object.assign({ box }, opts));
        Object.keys(pos).forEach(i => { items[i].id.pos = pos[i]; });
    };
    place(cities, { gap: 1, max: z < K.CITY_MIN_ZOOM ? K.CITY_TOP : Infinity });
    place(centred('sea'), { gap: 4 });
    place(centred('country'), { gap: 6 });
    kevLabels.forEach(l => {
        if (l.pos) {
            l.el.style.transform = 'translate(' + Math.round(l.pos.x) + 'px,' + Math.round(l.pos.y) + 'px)';
            l.el.classList.add('is-shown');
        } else {
            l.el.classList.remove('is-shown');
        }
    });
}

function kevFitView() {
    if (kevMapReady && kevMap) kevMap.fitBounds(KEV_VIEWS[kevView].bounds, { padding: 12, duration: 600 });
}

// Le bouton « Frontières » posé sur la carte : charge les lignes au premier affichage, puis montre ou cache les deux couches.
function kevToggleBorders(on) {
    kevBorders = !!on;
    try { localStorage.setItem(KEV_BORDERS_KEY, kevBorders ? '1' : '0'); } catch (e) { /* stockage indisponible : réglage non gardé */ }
    kevRenderBordersButton();
    kevApplyBorders();
}

function kevApplyBorders() {
    if (!kevMapReady || !kevMap) return;
    const apply = () => {
        ['borders-world', 'borders-levant'].forEach(id => kevMap.setLayoutProperty(id, 'visibility', kevBorders ? 'visible' : 'none'));
    };
    if (!kevBorders) { apply(); return; }
    kevLoadBorders().then(ok => {
        if (!ok) { toolEl('tool-kev-status').textContent = t('tools.countries_error'); return; }
        kevMap.getSource('borders-world').setData(KevarimCore.outsideBox(kevBordersData.world, KevarimCore.bboxOf(kevBordersData.levant)));
        kevMap.getSource('borders-levant').setData(kevBordersData.levant);
        apply();
    });
}
