// === La recherche globale : la loupe de l'en-tête ouvre une feuille plein écran ===
// En tête, quand on cherche les Téhilim : « Tous les Téhilim » et ceux du jour (ou le psaume nommé, « psaume 121 »).
// Sources : les prières du siddour (titres), les outils de l'accueil, la chronologie, le glossaire, les sujets du Talmud (titres de sugya) et ses sages. Les calculs sont dans js/searchCore.js (testé).
// Vide, la feuille propose la dernière prière lue et les prières épinglées du siddour (les rubriques préférées sont sous l'étoile, js/app/shortcuts.js).
let gsEl = null;
let gsToken = 0;
const GS_MAX = 6;          // résultats montrés par type
const GS_LIST = 40;         // résultats demandés à chaque source (pour dire combien on en laisse de côté)
const GS_TITLES = { tehilim: tx('Téhilim'), prieres: tx('Prières'), outils: tx('Outils'), halakha: tx('Halakha pratique'), chrono: tx('Chronologie'), glossaire: tx('Glossaire'), motjuste: tx('Mot juste'), talmud: tx('Sujets du Talmud'), sages: tx('Sages du Talmud'), recent: tx('Reprendre'), pins: tx('Prières épinglées') };

function gsNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

// Le texte avec ce qui a été tapé surligné (des nœuds <mark>, jamais de HTML).
function gsMarked(el, text, query) {
    SearchCore.highlight(text, query).forEach(p => el.appendChild(p.hit ? gsNode('mark', '', p.text) : document.createTextNode(p.text)));
    return el;
}

function gsRow(item, query) {
    const b = gsNode('button', 'home-row');
    b.type = 'button';
    const he = gsNode('span', item.ref ? 'gs-ref' : 'he', item.ref || item.he || '');
    if (!item.ref) { he.lang = 'he'; he.dir = 'rtl'; }
    const text = gsNode('span');
    text.appendChild(gsMarked(gsNode('span', 'fr'), item.fr, query));
    if (item.desc) text.appendChild(gsMarked(gsNode('span', 'desc'), item.desc, query));
    b.appendChild(he);
    b.appendChild(text);
    b.appendChild(gsNode('span', 'chev', '›'));
    b.onclick = () => { closeGlobalSearch(); item.run(); };
    return b;
}

function gsPaint(parts, query, note) {
    const body = document.getElementById('gs-body');
    if (!body) return;
    toolClear(body);
    const groups = SearchCore.groups(parts, GS_MAX);
    if (!groups.length) { if (note) body.appendChild(gsNode('p', 'gs-note', note)); return; }
    groups.forEach(g => {
        body.appendChild(gsNode('h2', 'home-section-title', g.title));
        const list = gsNode('div', 'home-rows');
        g.items.forEach(it => list.appendChild(gsRow(it, query)));
        body.appendChild(list);
        const rest = (parts.find(p => p.id === g.id) || {}).items.slice(g.items.length);
        if (g.more && g.id === 'talmud') {      // une recherche par sujet : on veut pouvoir tout parcourir
            const more = gsNode('button', 'gs-more', g.more === 1 ? tx('Voir 1 autre passage') : tx('Voir les {n} autres passages', { n: g.more }));
            more.type = 'button';
            more.onclick = () => {
                const rows = rest.map(it => gsRow(it, query));
                list.append(...rows);
                more.remove();
                rows[0].focus();
            };
            body.appendChild(more);
        } else if (g.more) body.appendChild(gsNode('p', 'gs-note', tx('{v} : précisez la recherche.', { v: g.more === 1 ? tx('1 autre résultat') : tx('{more} autres résultats', { more: g.more }) })));
    });
}

// --- Les sources ---------------------------------------------------------------------------------------------------------------------------------
function gsTools(query) {
    return SearchCore.matchEntries(HOME_ENTRIES, query).map(e => ({ he: e.he, fr: e.fr, desc: e.desc, run: e.run }));
}
function gsTehilim(query) {
    const q = SearchCore.psalmQuery(query);
    if (!q || typeof openTehilimAll !== 'function') return [];
    const items = [];
    if (q.n) items.push({ he: 'תהילים', fr: t('tehilim.psalm_n', { n: q.n }), desc: t('tehilim.all_title'), run: () => openTehilimAll('screen-main', q.n) });
    items.push({ he: 'תהילים', fr: t('tehilim.all_title'), desc: t('tehilim.all_sub'), run: () => openTehilimAll('screen-main') });
    items.push({ he: 'תהילים', fr: t('tehilim.title'), desc: t('tehilim.day_desc'), run: () => openTehilim('screen-main') });
    return items;
}
function gsShort(s) { s = String(s || ''); return s.length > 90 ? s.slice(0, 88).replace(/\s+\S*$/, '') + '…' : s; }
function gsGlossary(query) {
    if (typeof GlossaryCore === 'undefined') return [];
    return SearchCore.searchAll(query, q => GlossaryCore.search(q), e => e.id).slice(0, GS_LIST).map(e => ({
        he: e.he, fr: e.tr, desc: gsShort(e.fr),
        run: () => { openTool('glossary', 'screen-main'); toolGlossaryOpenWord(e.id); }
    }));
}
function gsMotJuste(query) {
    if (typeof MotJusteCore === 'undefined') return [];
    return SearchCore.searchAll(query, q => MotJusteCore.search(q, 'all', { namesOnly: true }), e => e.index).slice(0, GS_LIST).map(e => ({
        he: e.he, fr: glossaryCapital(e.fr.join(', ')), desc: e.tr,
        run: () => { openTool('glossary', 'screen-main'); toolGlossaryOpenMot(e.fr[0]); }
    }));
}
function gsHalakha(query) {
    if (typeof hlFind !== 'function') return [];
    return hlFind(query).slice(0, GS_LIST).map(r => ({ he: '', fr: r.title, desc: r.sub, run: () => openHalakhaNote(r.note.id, r.target) }));
}
function gsPrayers(query) {
    if (typeof sdLoadIndex !== 'function') return Promise.resolve([]);
    return sdLoadIndex().then(index => {
        // un titre qui correspond passe avant tout ; sans titre, on garde les correspondances par le nom du groupe
        const all = SearchCore.searchAll(query, q => SiddurCore.searchSections(index.groups, q), h => h.id);
        const direct = all.filter(h => h.rank < 3);
        return (direct.length ? direct : all).slice(0, GS_LIST);
    }).then(hits => hits.map(h => {
        const row = sdRowOfSection(h.id);              // une prière de « Vie » ou de « Bénédictions » garde les onglets de son rayon
        return {
            he: row ? row.he : sdShortHe(h.he), fr: h.fr, desc: tx('Siddour · {v}', { v: sdCleanTitle(h.groupFr) }),
            run: () => openSiddurSections([h.id], h.fr, null, row ? row.rayonCtx : null)
        };
    })).catch(() => []);
}
function gsChrono(query) {
    if (typeof chrLoadModel !== 'function' || typeof ChronologieCore === 'undefined') return Promise.resolve([]);
    return chrLoadModel().then(model => {
        const voies = {};
        model.voies.forEach(v => { voies[v.id] = v.fr; });
        return SearchCore.searchAll(query, q => ChronologieCore.search(model, q), x => x.id).slice(0, GS_LIST).map(x => ({
            he: x.he || '⏳', fr: x.fr,
            desc: ChronologieCore.dating(x, 'am') + ' · ' + ChronologieCore.dating(x, 'civil') + ' · ' + voies[x.voie],
            run: () => openChronologie('screen-main', { item: x })
        }));
    }).catch(() => []);
}

// Les sujets du Talmud : les titres de sugya, préparés une fois. Un résultat ouvre le Talmud au passage.
let gsTalmudList = null;
function gsTalmudLoad() {
    if (gsTalmudList) return Promise.resolve(gsTalmudList);
    return Promise.all([talmudSugyotData(), talmudLoadIndex()]).then(([data, index]) => {
        gsTalmudList = TalmudCore.sugyotAll(data, index).map(s => Object.assign(s, { key: SearchCore.titleKey(s.title) }));
        return gsTalmudList;
    });
}
function gsTalmud(query) {
    return gsTalmudLoad().then(list => SearchCore.matchTitles(list, query).map(s => ({
        he: '', ref: s.fr + ' ' + s.label, fr: s.title, run: () => talmudOpenPassage(s.id, s.label, s.seg)
    }))).catch(() => []);
}
function gsSages(query) {
    if (typeof GemaraCore === 'undefined') return [];
    return SearchCore.searchAll(query, q => GemaraCore.searchSages(q).results, s => s.id).slice(0, GS_LIST).map(s => ({
        he: s.he, fr: s.name, desc: gsShort(s.bio),
        run: () => { openTool('gemara', 'screen-main'); toolGemaraShow('sages', s.name); }
    }));
}

// Rien de tapé : la dernière prière lue, puis les prières épinglées.
function gsIdle(token) {
    if (typeof sdLoadIndex !== 'function') { gsPaint([], '', ''); return; }
    sdLoadIndex().then(() => {
        if (token !== gsToken) return;
        const parts = [];
        const last = typeof sdLastRead === 'function' ? sdLastRead() : null;
        if (last) parts.push({ id: 'recent', title: GS_TITLES.recent, items: [{ he: sdReadingHe(last), fr: sdT(last.title), desc: tx('Dernière lecture du Siddour'), run: () => openSiddurSections(last.ids, last.title, last.trim, last.rayon) }] });
        const pins = sdLoadPins().map(sdRowByKey).filter(info => info && info.ids.length && !info.recueil && !info.tanakh).map(info => ({ he: info.he, fr: sdT(info.title), desc: '', run: () => openSiddurSections(info.ids, info.title, null, info.rayonCtx) }));
        if (pins.length) parts.push({ id: 'pins', title: GS_TITLES.pins, items: pins });
        gsPaint(parts, '', tx('Cherchez une prière, un outil, un mot du glossaire, un événement de la chronologie, un sage ou un sujet du Talmud.'));
    }).catch(() => gsPaint([], '', tx('Cherchez une prière, un outil, un mot du glossaire, un événement de la chronologie, un sage ou un sujet du Talmud.')));
}

function gsSearch(raw) {
    const token = ++gsToken;
    const query = raw.trim();
    if (!SearchCore.words(query).length) { gsIdle(token); return; }
    const tehilim = { id: 'tehilim', title: GS_TITLES.tehilim, items: gsTehilim(query) };
    const sync = [
        { id: 'outils', title: GS_TITLES.outils, items: gsTools(query) },
        { id: 'halakha', title: GS_TITLES.halakha, items: gsHalakha(query) },
        { id: 'glossaire', title: GS_TITLES.glossaire, items: gsGlossary(query) },
        { id: 'motjuste', title: GS_TITLES.motjuste, items: gsMotJuste(query) },
        { id: 'sages', title: GS_TITLES.sages, items: gsSages(query) }
    ];
    // les résultats immédiats d'abord, puis tout dans l'ordre : Prières, Outils, Halakha pratique, Chronologie, Glossaire, Mot juste, Sages, Sujets du Talmud
    // (les sujets en dernier : leur fichier est gros, ils peuvent arriver après les autres sans rien déplacer)
    gsPaint([tehilim].concat(sync), query, '');
    Promise.all([gsPrayers(query), gsChrono(query)]).then(([prayers, chrono]) => {
        if (token !== gsToken) return;
        const parts = [
            tehilim,
            { id: 'prieres', title: GS_TITLES.prieres, items: prayers },
            sync[0],
            sync[1],
            { id: 'chrono', title: GS_TITLES.chrono, items: chrono },
            sync[2],
            sync[3],
            sync[4]
        ];
        gsPaint(parts, query, '');
        gsTalmud(query).then(items => {
            if (token !== gsToken) return;
            gsPaint(parts.concat({ id: 'talmud', title: GS_TITLES.talmud, items }), query, tx('Aucun résultat pour «\u00A0{query}\u00A0».', { query }));
        });
    });
}

// --- La feuille ----------------------------------------------------------------------------------------------------------------------------------
function openGlobalSearch() {
    if (gsEl) { const i = document.getElementById('gs-input'); if (i) i.focus(); return; }
    const sheet = gsNode('div', 'gs');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', tx('Rechercher dans TorahAxe'));
    const top = gsNode('div', 'gs-top');
    const wrap = gsNode('div', 'search-bar-wrap');
    const bar = gsNode('div', 'search-bar');
    bar.appendChild(gsNode('span', 'search-bar-icon', '🔍'));
    const input = gsNode('input', 'search-bar-input');
    input.type = 'search';
    input.id = 'gs-input';
    input.autocomplete = 'off';
    input.placeholder = tx('Prière, outil, sujet…');
    input.setAttribute('aria-label', tx('Rechercher dans TorahAxe'));
    input.oninput = () => gsSearch(input.value);
    bar.appendChild(input);
    wrap.appendChild(bar);
    top.appendChild(wrap);
    const cancel = gsNode('button', 'gs-cancel', tx('Annuler'));
    cancel.type = 'button';
    cancel.onclick = closeGlobalSearch;
    top.appendChild(cancel);
    const body = gsNode('div', 'gs-body');
    body.id = 'gs-body';
    body.setAttribute('aria-live', 'polite');
    sheet.appendChild(top);
    sheet.appendChild(body);
    sheet.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeGlobalSearch(); } });
    document.body.appendChild(sheet);
    gsEl = sheet;
    gsSearch('');
    gsTalmudLoad().catch(() => { /* sans les sujets du Talmud */ });
    input.focus();
}

function closeGlobalSearch() {
    gsToken++;
    if (gsEl) { gsEl.remove(); gsEl = null; }
    const loupe = document.getElementById('home-search-btn');
    if (loupe) loupe.focus();
}
