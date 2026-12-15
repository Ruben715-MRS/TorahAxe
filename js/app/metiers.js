// =========================================================================
// === TORAH ET MÉTIER (écran d'Explorer, section « Maîtres et lignées ») ===
// =========================================================================
// De quoi vivaient nos maîtres : une fiche par personnage (hommes et femmes, de la Bible à nos jours) avec son métier, l'époque et le lieu, sa source précise (cliquable : le verset
// ou la page du Talmud de l'app) et le type de cette source (Verset, Talmud, Histoire, Tradition), son histoire en deux phrases et ce que son métier éclaire de son enseignement.
// Deux rangements : par époque ou par métier ; un filtre par famille de métiers et une recherche (nom, métier, lieu, hébreu). Une fiche s'ouvre au toucher.
// Les fiches sont dans js/metiersData.js, la recherche dans js/metiersCore.js (testé dans tests/metiersCore.test.js), les libellés sous `tools.metiers_*` de ui/fr.json.
// Tout ce qui s'affiche passe par textContent, jamais par du HTML.

let metiersView = 'era';     // 'era' (par époque) ou 'job' (par métier)
let metiersCat = 'all';
let metiersOpenId = '';

function toolMetiersInit() {
    toolEl('tool-metiers-input').value = '';
    metiersView = 'era';
    metiersCat = 'all';
    metiersOpenId = '';
    toolMetiersRender();
    const screen = toolEl('screen-tool-metiers');
    if (screen) screen.scrollTop = 0;
}

// Ouvre l'écran sur une fiche (pour un renvoi depuis un autre écran) : « Retour » ramène à l'écran d'où l'on vient.
function toolMetiersOpenFiche(id, from) {
    if (!MetiersCore.get(id)) return;
    openTool('metiers', from || 'screen-main');
    toolEl('tool-metiers-input').value = '';
    metiersCat = 'all';
    metiersOpenId = id;
    toolMetiersRender();
    const card = toolEl('mt-' + id);
    if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
}

function metiersEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function toolMetiersUpdate() {
    metiersOpenId = '';
    toolMetiersRender();
}

function toolMetiersCat(id) {
    metiersCat = id;
    metiersOpenId = '';
    toolMetiersRender();
}

function toolMetiersView(id) {
    metiersView = id;
    toolMetiersRender();
}

function toolMetiersToggle(id) {
    metiersOpenId = metiersOpenId === id ? '' : id;
    toolMetiersRender();
    const card = toolEl('mt-' + id);
    if (card && metiersOpenId && card.scrollIntoView) card.scrollIntoView({ block: 'nearest' });
}

// La source cliquable : le verset (Tanakh de l'app) ou la page du Talmud ; « Retour » ramène à la fiche.
function metiersOpenSource(f) {
    const open = f.open;
    if (!open) return;
    if (open.k === 'tanakh' && typeof tanakhOpenAt === 'function') {
        toolReturns.tanakh = 'screen-tool-metiers';
        tanakhOpenAt(open.file, open.fc, 'both');
    } else if (open.k === 'talmud' && typeof talmudOpenAt === 'function') {
        openTool('talmud', 'screen-tool-metiers');
        talmudOpenAt(open.id, open.label);
    }
}

function metiersGoChain(f) {
    openTool('transmission', 'screen-tool-metiers');
    trGoTo(f.tr);
}

function metiersGoTree(f) {
    openTool('genealogy', 'screen-tool-metiers');
    genGoTo(f.gen);
}

function metiersBadge(f) {
    const type = MetiersCore.type(f.type);
    const badge = metiersEl('span', 'mt-badge mt-type-' + f.type, type ? type.fr : f.type);
    badge.title = t('tools.metiers_type_' + f.type);
    return badge;
}

function metiersBody(f) {
    const body = metiersEl('div', 'mt-body');
    body.id = 'mt-body-' + f.id;

    // Sa source : le type, la référence précise, et le lien pour l'ouvrir.
    const srcBox = metiersEl('div', 'mt-block');
    srcBox.appendChild(metiersEl('p', 'mt-label', t('tools.metiers_source')));
    const srcLine = metiersEl('p', 'mt-src');
    srcLine.appendChild(metiersBadge(f));
    srcLine.appendChild(metiersEl('span', 'mt-ref', ' ' + f.src));
    srcBox.appendChild(srcLine);
    if (f.type === 'tradition') srcBox.appendChild(metiersEl('p', 'tool-small mt-note', t('tools.metiers_tradition_note')));
    if (f.open) {
        const open = metiersEl('button', 'tool-history-chip lex-chip');
        open.type = 'button';
        open.textContent = t(f.open.k === 'talmud' ? 'tools.metiers_open_talmud' : 'tools.metiers_open_tanakh') + ' ›';
        open.onclick = () => metiersOpenSource(f);
        srcBox.appendChild(open);
    }
    body.appendChild(srcBox);

    const story = metiersEl('div', 'mt-block');
    story.appendChild(metiersEl('p', 'mt-label', t('tools.metiers_story')));
    story.appendChild(metiersEl('p', 'lex-bio', f.story));
    body.appendChild(story);

    const lesson = metiersEl('div', 'mt-block mt-lesson');
    lesson.appendChild(metiersEl('p', 'mt-label', t('tools.metiers_lesson')));
    lesson.appendChild(metiersEl('p', 'lex-bio', f.lesson));
    body.appendChild(lesson);

    // Les renvois : la chaîne de transmission (les sages), l'arbre (les personnages de la Bible).
    if (f.tr || f.gen) {
        const links = metiersEl('div', 'mt-links');
        if (f.tr) {
            const chain = metiersEl('button', 'tool-history-chip lex-chip', t('tools.metiers_go_chain') + ' ›');
            chain.type = 'button';
            chain.onclick = () => metiersGoChain(f);
            links.appendChild(chain);
        }
        if (f.gen) {
            const tree = metiersEl('button', 'tool-history-chip lex-chip', t('tools.metiers_go_tree') + ' ›');
            tree.type = 'button';
            tree.onclick = () => metiersGoTree(f);
            links.appendChild(tree);
        }
        body.appendChild(links);
    }
    return body;
}

function metiersCard(f) {
    const isOpen = metiersOpenId === f.id;
    const card = metiersEl('article', 'tool-result lex-card mt-card' + (isOpen ? ' is-open' : ''));
    card.id = 'mt-' + f.id;
    card.dataset.cat = f.cat;

    const head = metiersEl('button', 'mt-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    head.setAttribute('aria-controls', 'mt-body-' + f.id);

    const line = metiersEl('span', 'mt-line');
    line.appendChild(metiersEl('strong', 'mt-name', f.fr));
    const he = metiersEl('span', 'mt-he', f.he);
    he.lang = 'he';
    he.dir = 'rtl';
    line.appendChild(he);
    head.appendChild(line);

    const meta = metiersEl('span', 'mt-meta');
    meta.appendChild(metiersEl('span', 'mt-job', f.job));
    meta.appendChild(metiersBadge(f));
    head.appendChild(meta);
    head.appendChild(metiersEl('span', 'mt-when', f.when));
    head.onclick = () => toolMetiersToggle(f.id);
    card.appendChild(head);

    if (isOpen) card.appendChild(metiersBody(f));
    return card;
}

function toolMetiersRender() {
    // Les deux rangements, en onglets.
    toolTabs(toolEl('tool-metiers-tabs'), [
        { id: 'era', label: t('tools.metiers_tab_era') },
        { id: 'job', label: t('tools.metiers_tab_job') }
    ], metiersView, toolMetiersView);

    // Le filtre par famille de métiers, avec le nombre de fiches de chacune.
    const cats = toolEl('tool-metiers-cats');
    toolClear(cats);
    const all = metiersEl('option', '', t('tools.metiers_cat_all') + ' (' + MetiersCore.FICHES.length + ')');
    all.value = 'all';
    all.selected = metiersCat === 'all';
    cats.appendChild(all);
    MetiersCore.CATEGORIES.forEach(c => {
        const option = metiersEl('option', '', c.fr + ' (' + MetiersCore.search('', c.id).length + ')');
        option.value = c.id;
        option.selected = c.id === metiersCat;
        cats.appendChild(option);
    });

    const found = MetiersCore.search(toolEl('tool-metiers-input').value, metiersCat);
    toolEl('tool-metiers-msg').textContent = !found.length ? t('tools.metiers_none')
        : t(found.length === 1 ? 'tools.metiers_count_one' : 'tools.metiers_count', { n: found.length });

    const list = toolEl('tool-metiers-list');
    toolClear(list);
    const groups = metiersView === 'era'
        ? MetiersCore.byEra(found).map(g => ({ title: g.era.fr, items: g.items }))
        : MetiersCore.byCategory(found).map(g => ({ title: g.cat.fr, items: g.items }));
    groups.forEach(g => {
        const section = metiersEl('section', 'mt-group');
        section.appendChild(metiersEl('h3', 'mt-group-title', g.title + ' (' + g.items.length + ')'));
        g.items.forEach(f => section.appendChild(metiersCard(f)));
        list.appendChild(section);
    });
}
