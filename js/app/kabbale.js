// =========================================================================
// === LA KABBALE (MYSTIQUE JUIVE) (écran d'Explorer) ===
// =========================================================================
// Six onglets : (1) ce que c'est (les quatre niveaux de lecture, ce que la Kabbale n'est pas, qui peut l'étudier, par où commencer) ; (2) l'histoire, de la Michna à nos jours ;
// (3) les séfirot (l'arbre à toucher, Éin Sof, les quatre mondes, l'âme) ; (4) l'Arizal (tsimtsoum, bris des vases, réparation) ; (5) le Zohar ; (6) la pratique (coutumes et Omer).
// Chaque élément porte un badge « Consensus », « Opinion » ou « Tradition », comme pour le Machiah : on ne confond pas ce que toute la tradition admet avec la position d'une école
// ou une attribution transmise. Les données sont dans js/kabbaleData.js, les règles dans js/kabbaleCore.js (testées), les textes de l'écran sous `tools.kab_*` de ui/fr.json.
// Outil d'étude, pas une décision de halakha ni un cours de Kabbale. Tout passe par textContent, jamais par du HTML.

const KAB_TABS = ['quoi', 'histoire', 'sefirot', 'arizal', 'zohar', 'pratique'];
let kabTab = 'quoi';
const kabState = { eraLevel: 'all', pracLevel: 'all', sefira: 'tiferet', omerDay: 1 };
const KAB_SCREEN = 'screen-tool-kabbale';

function toolKabbaleInit() {
    kabTab = 'quoi';
    kabState.eraLevel = 'all';
    kabState.pracLevel = 'all';
    kabState.sefira = 'tiferet';
    kabState.omerDay = 1;
    kabRender();
}

function kabPick(tab) {
    kabTab = KAB_TABS.indexOf(tab) >= 0 ? tab : 'quoi';
    kabRender();
    const screen = toolEl(KAB_SCREEN);
    if (screen) screen.scrollTop = 0;
}

function kabNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function kabHebrew(tag, text, className) {
    const el = kabNode(tag, className, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}

function kabBadge(level) {
    const b = kabNode('span', 'kor-tag kab-badge kab-badge-' + level, t('tools.kab_level_' + level));
    b.dataset.level = level;
    return b;
}

function kabRender() {
    const tabs = toolEl('tool-kab-tabs');
    toolClear(tabs);
    toolTabs(tabs, KAB_TABS.map(id => ({ id: id, label: t('tools.kab_tab_' + id), btnId: 'tool-kab-tab-' + id })), kabTab, kabPick);
    const body = toolEl('tool-kab-body');
    toolClear(body);
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_lead_' + kabTab)));
    ({ quoi: kabRenderWhat, histoire: kabRenderHistory, sefirot: kabRenderSefirot, arizal: kabRenderArizal, zohar: kabRenderZohar, pratique: kabRenderPractice }[kabTab])(body);
}

// Une carte : un mot hébreu, un titre, un badge, un texte, une référence.
function kabCard(item) {
    const card = kabNode('article', 'tool-result kor-type');
    card.dataset.row = item.id;
    const head = kabNode('div', 'kor-type-head');
    if (item.he) head.appendChild(kabHebrew('strong', item.he, 'kor-he'));
    if (item.fr) head.appendChild(kabNode('span', 'kor-type-name', item.fr + (item.meaning ? ' · ' + item.meaning : '')));
    card.appendChild(head);
    if (item.level) {
        const tags = kabNode('div', 'kor-tags');
        tags.appendChild(kabBadge(item.level));
        card.appendChild(tags);
    }
    if (item.text) card.appendChild(kabNode('p', 'tool-small', item.text));
    if (item.note) card.appendChild(kabNode('p', 'tool-small', item.note));
    if (item.ref) card.appendChild(kabNode('p', 'tool-small kor-ref', item.ref));
    return card;
}

// La légende des trois niveaux, en bas des onglets qui en portent.
function kabLegend() {
    const details = kabNode('details', 'kor-details mes-legend');
    details.appendChild(kabNode('summary', '', t('tools.kab_legend_title')));
    KabbaleData.LEVELS.forEach(level => {
        const row = kabNode('p', 'tool-small');
        row.appendChild(kabBadge(level));
        row.appendChild(document.createTextNode(' ' + t('tools.kab_legend_' + level)));
        details.appendChild(row);
    });
    return details;
}

// Un bouton qui ouvre un livre de la Bibliothèque ; le retour ramène ici.
function kabBookButton(bookId, label) {
    const btn = kabNode('button', 'tool-history-chip kab-go', label);
    btn.type = 'button';
    btn.dataset.book = bookId;
    btn.onclick = () => sefOpenBook(bookId, KAB_SCREEN);
    return btn;
}

// Un bouton qui mène à la fiche d'un maître dans la chaîne de transmission.
function kabPersonButton(id) {
    const who = typeof TransmissionCore !== 'undefined' ? TransmissionCore.byId(id) : null;
    if (!who) return null;
    const btn = kabNode('button', 'tool-history-chip kab-go', who.fr.replace(/\s*\(.*\)\s*$/, ''));
    btn.type = 'button';
    btn.dataset.person = id;
    btn.onclick = () => { openTool(who.hass ? 'hassidout' : 'transmission', KAB_SCREEN); trGoTo(id); };
    return btn;
}

function kabPeopleRow(ids) {
    const buttons = (ids || []).map(kabPersonButton).filter(Boolean);
    if (!buttons.length) return null;
    const row = kabNode('div', 'tool-history-chips kab-people');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', t('tools.kab_people_aria'));
    buttons.forEach(b => row.appendChild(b));
    return row;
}

// Les boutons de filtre par niveau.
function kabLevelChips(current, onPick, prefix) {
    const chips = kabNode('div', 'tool-history-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('tools.kab_filter_aria'));
    ['all'].concat(KabbaleData.LEVELS).forEach(level => {
        const btn = kabNode('button', 'tool-history-chip', t(level === 'all' ? 'tools.kab_filter_all' : 'tools.kab_level_' + level));
        btn.type = 'button';
        btn.id = prefix + level;
        btn.setAttribute('aria-pressed', level === current ? 'true' : 'false');
        btn.onclick = () => onPick(level);
        chips.appendChild(btn);
    });
    return chips;
}

// --- 1. Ce que c'est ---------------------------------------------------------------------------------------------------------------
function kabRenderWhat(body) {
    const D = KabbaleData;
    const main = kabNode('article', 'tool-result kor-type kab-def');
    const head = kabNode('div', 'kor-type-head');
    head.appendChild(kabHebrew('strong', D.DEFINITION.he, 'kor-he'));
    main.appendChild(head);
    const tags = kabNode('div', 'kor-tags');
    tags.appendChild(kabBadge('consensus'));
    main.appendChild(tags);
    main.appendChild(kabNode('p', 'tool-small', D.DEFINITION.fr));
    main.appendChild(kabNode('p', 'tool-small', D.DEFINITION.principle));
    main.appendChild(kabNode('p', 'tool-small kor-ref', D.DEFINITION.ref));
    body.appendChild(main);

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_pardes_title')));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_pardes_lead')));
    D.PARDES.forEach(p => body.appendChild(kabCard(p)));
    body.appendChild(kabNode('p', 'tool-small kor-ref', D.PARDES_REF));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_not_title')));
    D.NOT.forEach(n => body.appendChild(kabCard({ id: n.id, fr: n.fr, text: n.text })));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_study_title')));
    D.STUDY.forEach(s => body.appendChild(kabCard(s)));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_study_advice')));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_start_title')));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_start_lead')));
    // Les trois livres en liste de lignes (js/app/ui-rows.js) : le titre, l'auteur dessous, un chevron ; chaque ligne ouvre le livre dans la Bibliothèque.
    const list = uiList('kab-books');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', t('tools.kab_start_aria'));
    ['tomer', 'tanya', 'zohar'].forEach(id => {
        const row = uiLinkRow({ title: t('tools.kab_book_' + id), sub: t('tools.kab_book_' + id + '_by'), onClick: () => sefOpenBook(id, KAB_SCREEN) });
        row.dataset.book = id;
        list.appendChild(row);
    });
    body.appendChild(list);
    body.appendChild(kabLegend());
}

// --- 2. Histoire -------------------------------------------------------------------------------------------------------------------
function kabRenderHistory(body) {
    body.appendChild(kabLevelChips(kabState.eraLevel, level => { kabState.eraLevel = level; kabRender(); }, 'kab-era-filter-'));
    const eras = KabbaleCore.erasByLevel(kabState.eraLevel);
    const list = kabNode('div', 'kor-list mes-steps');
    list.id = 'kab-eras';
    eras.forEach(e => {
        const details = kabNode('details', 'kor-details mes-step');
        details.dataset.row = e.id;
        const summary = kabNode('summary', 'mes-step-sum');
        summary.appendChild(kabNode('span', 'mes-step-n', String(e.n)));
        summary.appendChild(kabNode('span', 'mes-step-title', e.fr));
        summary.appendChild(kabBadge(e.level));
        details.appendChild(summary);
        details.appendChild(kabHebrew('p', e.he, 'kor-he'));
        details.appendChild(kabNode('p', 'tool-small kab-when', e.when));
        details.appendChild(kabNode('p', 'tool-small', e.text));
        if (e.refs) details.appendChild(kabNode('p', 'tool-small kor-ref', e.refs));
        const people = kabPeopleRow(e.people);
        if (people) details.appendChild(people);
        list.appendChild(details);
    });
    body.appendChild(list);
    body.appendChild(kabNode('p', 'tool-msg', eras.length ? t('tools.kab_count', { n: eras.length, total: KabbaleData.ERAS.length }) : t('tools.kab_none')));
    body.appendChild(kabLegend());
}

// --- 3. Les séfirot ----------------------------------------------------------------------------------------------------------------
const KAB_NS = 'http://www.w3.org/2000/svg';
function kabSvg(tag, attrs) {
    const el = document.createElementNS(KAB_NS, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    return el;
}

// L'hébreu d'une séfira sans voyelles, pour tenir dans le cercle.
function kabPlainHebrew(text) {
    return String(text).replace(/[֑-ׇ]/g, '');
}

function kabDrawTree() {
    const D = KabbaleData;
    const svg = kabSvg('svg', { viewBox: '0 0 300 400', class: 'kab-tree', role: 'group', 'aria-label': t('tools.kab_tree_aria') });
    D.PATHS.forEach(p => {
        const a = KabbaleCore.sefiraById(p[0]);
        const b = KabbaleCore.sefiraById(p[1]);
        svg.appendChild(kabSvg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'kab-path' }));
    });
    // Daat : le lien entre ’Hokhma-Bina et le cœur, en pointillé.
    const daat = KabbaleCore.sefiraById('daat');
    svg.appendChild(kabSvg('line', { x1: 150, y1: 28, x2: daat.x, y2: daat.y, class: 'kab-path kab-path-daat' }));
    svg.appendChild(kabSvg('line', { x1: daat.x, y1: daat.y, x2: 150, y2: 218, class: 'kab-path kab-path-daat' }));
    D.SEFIROT.forEach(s => {
        const g = kabSvg('g', { class: 'kab-node kab-col-' + s.column + (s.counted ? '' : ' kab-uncounted'), tabindex: '0', role: 'button', 'data-sefira': s.id,
            'aria-label': s.fr + ' · ' + s.meaning, 'aria-pressed': s.id === kabState.sefira ? 'true' : 'false' });
        g.appendChild(kabSvg('circle', { cx: s.x, cy: s.y, r: 23 }));
        const label = kabSvg('text', { x: s.x, y: s.y + 5, 'text-anchor': 'middle', lang: 'he', class: 'kab-node-he' });
        label.textContent = kabPlainHebrew(s.he);
        g.appendChild(label);
        const pick = () => kabSelectSefira(s.id);
        g.addEventListener('click', pick);
        g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
        svg.appendChild(g);
    });
    return svg;
}

function kabSelectSefira(id) {
    kabState.sefira = id;
    document.querySelectorAll('#tool-kab-body .kab-node').forEach(g => g.setAttribute('aria-pressed', g.dataset.sefira === id ? 'true' : 'false'));
    const old = toolEl('kab-sefira-card');
    if (old) old.replaceWith(kabSefiraCard());
}

// La fiche de la séfira choisie : son nom, son sens, ce qu'elle est (consensus de la Kabbale), puis les correspondances du Zohar (tradition).
function kabSefiraCard() {
    const s = KabbaleCore.sefiraById(kabState.sefira) || KabbaleData.SEFIROT[0];
    const card = kabNode('article', 'tool-result kor-type kab-sefira');
    card.id = 'kab-sefira-card';
    card.dataset.row = s.id;
    card.setAttribute('aria-live', 'polite');
    const head = kabNode('div', 'kor-type-head');
    head.appendChild(kabHebrew('strong', s.he, 'kor-he'));
    head.appendChild(kabNode('span', 'kor-type-name', s.fr + ' · ' + s.meaning));
    card.appendChild(head);
    const tags = kabNode('div', 'kor-tags');
    tags.appendChild(kabBadge('consensus'));
    tags.appendChild(kabNode('span', 'kor-tag', t('tools.kab_col_' + s.column)));
    if (!s.counted) tags.appendChild(kabNode('span', 'kor-tag', t('tools.kab_not_counted')));
    card.appendChild(tags);
    const midda = kabNode('p', 'tool-small');
    midda.appendChild(kabNode('strong', '', t('tools.kab_midda') + ' : '));
    midda.appendChild(document.createTextNode(s.midda));
    card.appendChild(midda);
    card.appendChild(kabNode('p', 'tool-small', s.text));
    const links = KabbaleCore.neighbours(s.id).map(id => KabbaleCore.sefiraById(id).fr);
    if (links.length) card.appendChild(kabNode('p', 'tool-small', t('tools.kab_linked', { list: links.join(', ') })));
    if (s.person || s.body || s.omerWeek) {
        const corr = kabNode('div', 'kab-corr');
        const ctags = kabNode('div', 'kor-tags');
        ctags.appendChild(kabBadge('tradition'));
        ctags.appendChild(kabNode('span', 'kor-type-name', t('tools.kab_corr_title')));
        corr.appendChild(ctags);
        if (s.person) corr.appendChild(kabNode('p', 'tool-small', t('tools.kab_corr_person', { name: s.person })));
        if (s.body) corr.appendChild(kabNode('p', 'tool-small', t('tools.kab_corr_body', { part: s.body })));
        if (s.omerWeek) corr.appendChild(kabNode('p', 'tool-small', t('tools.kab_corr_omer', { n: s.omerWeek })));
        card.appendChild(corr);
    }
    return card;
}

function kabRenderSefirot(body) {
    const D = KabbaleData;
    body.appendChild(kabNode('p', 'tool-small kab-hint', t('tools.kab_tree_hint')));
    const box = kabNode('div', 'kab-tree-box');
    box.appendChild(kabDrawTree());
    body.appendChild(box);
    body.appendChild(kabSefiraCard());
    body.appendChild(kabNode('p', 'tool-small kor-ref', D.SEFIROT_REF));
    body.appendChild(kabNode('p', 'tool-small', D.SEFIROT_NOTE));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_columns_title')));
    D.COLUMNS.forEach(c => body.appendChild(kabCard(c)));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_einsof_title')));
    D.EIN_SOF.forEach(x => body.appendChild(kabCard(x)));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_worlds_title')));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_worlds_lead')));
    D.WORLDS.forEach((w, i) => {
        const card = kabCard({ id: w.id, he: w.he, fr: w.fr, meaning: w.meaning, text: w.text });
        card.insertBefore(kabNode('p', 'tool-small kab-letter', t('tools.kab_world_letter', { n: i + 1, letter: w.letter })), card.children[1] || null);
        body.appendChild(card);
    });
    body.appendChild(kabNode('p', 'tool-small kor-ref', D.WORLDS_REF));
    body.appendChild(kabNode('p', 'tool-small', D.WORLDS_NOTE));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_soul_title')));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_soul_lead')));
    D.SOUL.forEach(s => body.appendChild(kabCard({ id: s.id, he: s.he, fr: s.fr, text: s.text })));
    body.appendChild(kabNode('p', 'tool-small kor-ref', D.SOUL_REF));
    body.appendChild(kabLegend());
}

// --- 4. L'Arizal -------------------------------------------------------------------------------------------------------------------
function kabRenderArizal(body) {
    const A = KabbaleData.ARIZAL;
    const life = kabCard({ id: 'life', he: A.life.he, fr: A.life.fr, level: A.life.level, text: A.life.text, ref: A.life.ref });
    const people = kabPeopleRow([A.life.person, 'haim_vital']);
    if (people) life.appendChild(people);
    body.appendChild(life);
    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_arizal_ideas')));
    const list = kabNode('div', 'kor-list mes-steps');
    list.id = 'kab-ideas';
    A.ideas.forEach(i => {
        const details = kabNode('details', 'kor-details mes-step');
        details.dataset.row = i.id;
        const summary = kabNode('summary', 'mes-step-sum');
        summary.appendChild(kabNode('span', 'mes-step-n', String(i.n)));
        summary.appendChild(kabNode('span', 'mes-step-title', i.fr));
        summary.appendChild(kabBadge(i.level));
        details.appendChild(summary);
        details.appendChild(kabHebrew('p', i.he, 'kor-he'));
        details.appendChild(kabNode('p', 'tool-small kab-when', i.meaning));
        details.appendChild(kabNode('p', 'tool-small', i.text));
        details.appendChild(kabNode('p', 'tool-small', i.note));
        if (i.ref) details.appendChild(kabNode('p', 'tool-small kor-ref', i.ref));
        list.appendChild(details);
    });
    body.appendChild(list);
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_arizal_note')));
    body.appendChild(kabLegend());
}

// --- 5. Le Zohar -------------------------------------------------------------------------------------------------------------------
function kabRenderZohar(body) {
    const Z = KabbaleData.ZOHAR;
    const main = kabNode('article', 'tool-result kor-type kab-def');
    const head = kabNode('div', 'kor-type-head');
    head.appendChild(kabHebrew('strong', Z.he, 'kor-he'));
    main.appendChild(head);
    main.appendChild(kabNode('p', 'tool-small', Z.intro));
    const open = kabNode('div', 'tool-history-chips kab-books');
    open.appendChild(kabBookButton('zohar', t('tools.kab_zohar_open')));
    main.appendChild(open);
    body.appendChild(main);

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_zohar_author')));
    Z.authorship.forEach(a => body.appendChild(kabCard(a)));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_zohar_parts')));
    Z.parts.forEach(p => {
        const card = kabCard({ id: p.id, he: p.he, fr: p.fr, text: p.text });
        if (p.inApp) {
            const tags = kabNode('div', 'kor-tags');
            tags.appendChild(kabNode('span', 'kor-tag kab-inapp', t('tools.kab_zohar_inapp')));
            card.insertBefore(tags, card.children[1] || null);
        }
        body.appendChild(card);
    });

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_zohar_passages')));
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_zohar_passages_lead')));
    Z.passages.forEach(p => body.appendChild(kabCard(p)));

    body.appendChild(kabNode('h3', 'kor-group-title', t('tools.kab_zohar_use')));
    Z.use.forEach(u => body.appendChild(kabCard(u)));
    body.appendChild(kabLegend());
}

// --- 6. La pratique ----------------------------------------------------------------------------------------------------------------
function kabOmerLabel() {
    const r = KabbaleCore.omerSefira(kabState.omerDay);
    if (!r) return '';
    return t('tools.kab_omer_result', { n: kabState.omerDay, day: r.daySefira.fr, week: r.weekSefira.fr });
}

function kabOmerBox() {
    const box = kabNode('article', 'tool-result kor-type kab-omer');
    box.appendChild(kabNode('strong', 'kor-type-name', t('tools.kab_omer_title')));
    box.appendChild(kabNode('p', 'tool-small', t('tools.kab_omer_lead')));
    const row = kabNode('div', 'nakhgame-chapter-row');
    const minus = kabNode('button', 'tool-history-chip', '−');
    minus.type = 'button';
    minus.setAttribute('aria-label', t('tools.kab_omer_prev'));
    const range = kabNode('input');
    range.type = 'range';
    range.min = '1';
    range.max = '49';
    range.step = '1';
    range.value = String(kabState.omerDay);
    range.id = 'kab-omer-range';
    range.setAttribute('aria-label', t('tools.kab_omer_aria'));
    const plus = kabNode('button', 'tool-history-chip', '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', t('tools.kab_omer_next'));
    const out = kabNode('p', 'tool-result kab-omer-out', kabOmerLabel());
    out.id = 'kab-omer-out';
    out.setAttribute('role', 'status');
    out.setAttribute('aria-live', 'polite');
    const set = n => {
        kabState.omerDay = Math.min(49, Math.max(1, n));
        range.value = String(kabState.omerDay);
        out.textContent = kabOmerLabel();
    };
    range.oninput = () => set(Number(range.value));
    minus.onclick = () => set(kabState.omerDay - 1);
    plus.onclick = () => set(kabState.omerDay + 1);
    row.appendChild(minus);
    row.appendChild(range);
    row.appendChild(plus);
    box.appendChild(row);
    box.appendChild(out);
    return box;
}

function kabRenderPractice(body) {
    body.appendChild(kabLevelChips(kabState.pracLevel, level => { kabState.pracLevel = level; kabRender(); }, 'kab-prac-filter-'));
    const items = KabbaleCore.practicesByLevel(kabState.pracLevel);
    items.forEach(p => {
        const card = kabCard(p);
        const people = kabPeopleRow(p.people);
        if (people) card.appendChild(people);
        body.appendChild(card);
    });
    body.appendChild(kabNode('p', 'tool-msg', items.length ? t('tools.kab_count_practices', { n: items.length, total: KabbaleData.PRACTICES.length }) : t('tools.kab_none')));
    body.appendChild(kabOmerBox());
    body.appendChild(kabNode('p', 'tool-small', t('tools.kab_practice_note')));
    body.appendChild(kabLegend());
}
