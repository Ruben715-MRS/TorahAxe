// =========================================================================
// === TALMUD DE BABYLONE (la Guémara, amoud par amoud, écran de l'Atelier) ===
// =========================================================================
// La Guémara en araméen vocalisé, un amoud (une face de page : 2a, 2b…) à la fois, avec un menu des traités, un menu des amoudim, un saut par chapitre
// et des boutons « précédent / suivant » qui passent d'un traité à l'autre. Les données : data/talmud/ (scripts/build_talmud.js, règles pures dans
// js/talmudCore.js). Chaque traité est chargé à son ouverture, une seule fois. Même organisation que la Michna (js/app/michna.js).
// « Sans voyelles » retire les voyelles et les accents. Tout le texte passe par des nœuds texte ; la police est celle des Réglages (--torah-font).
// Les commentateurs (Rachi, Rachbam, Ran, Rabbénou Guerchom, Tossafot) : même panneau repliable que la Michna ; chacun sous le segment de Guémara qu'il commente, avec sa couleur.
// Une pastille « 💬 n » à côté de chaque segment commenté ouvre ses commentaires, même quand la case n'est pas cochée (data/talmud/counts-<traité>.json).
// Le toucher d'un mot : une fiche du dictionnaire de la Guémara (js/gemaraCore.js) s'ouvre en bas de l'écran ; « Ouvrir dans le dictionnaire » mène à l'écran complet.
// Le choix (traité, amoud, voyelles, commentateurs cochés, dictionnaire au toucher) est gardé dans localStorage, sans jamais bloquer si le stockage est refusé.

const TALMUD_KEY = 'talmudPrefs';
// Le registre des commentateurs, dans l'ordre d'affichage. `name` : nom français ; `he` : nom hébreu (étiquette) ; `file` : préfixe des fichiers ;
// `source` : la clé i18n de sa mention de source ; `color` : la couleur de sa bordure.
const TALMUD_COMMENTATORS = [
    { id: 'rashi', name: tx('Rachi'), he: 'רש״י', file: 'rashi-', source: 'tools.talmud_src_rashi', color: '#7c8aa5' },
    { id: 'rashbam', name: tx('Rachbam'), he: 'רשב״ם', file: 'rashbam-', source: 'tools.talmud_src_rashbam', color: '#b5792a' },
    { id: 'ran', name: 'Ran', he: 'ר״ן', file: 'ran-', source: 'tools.talmud_src_ran', color: '#3d8b5a' },
    { id: 'rabbeinu-gershom', name: tx('Rabbénou Guerchom'), he: 'רבינו גרשום', file: 'rabbeinu-gershom-', source: 'tools.talmud_src_gershom', color: '#a04a6b' },
    { id: 'tosafot', name: tx('Tossafot'), he: 'תוספות', file: 'tosafot-', source: 'tools.talmud_src_tosafot', color: '#8e5aa8' }
];

let talmudIndex = null;
let talmudMichnaRef = null;     // data/talmud/michna-ref.json (les michnayot citées dans la Guémara) ; null tant qu'il n'est pas chargé ou s'il manque
let talmudSugyot = null;        // data/talmud/sugyot.json (titres de sugya, là où ils sont écrits) ; null tant qu'il n'est pas chargé ou s'il manque
let talmudResume = null;        // data/talmud/resume.json (une phrase par ordre, par traité et par chapitre) ; null tant qu'il n'est pas chargé ou s'il manque
const talmudLoaded = {};        // traité -> data/talmud/<traité>.json
const talmudCommLoaded = {};    // commentateur -> traité -> { pages } : commentaire chargé
const talmudCommPending = {};   // « commentateur/traité » -> promesse en cours, pour ne charger qu'une fois
const talmudCounts = {};        // traité -> counts-<traité>.json : { order, pages[amoud][segment] = masque }
let talmudState = { id: 'berakhot', page: 0, vowels: 'full', layout: 'paragraph', view: 'segments', comm: { rashi: true }, seen: {}, lookup: true, summary: true, sugyot: true, tr: true };

let talmudPrefsLoaded = false;
function talmudLoadPrefs() {
    if (talmudPrefsLoaded) return;
    talmudPrefsLoaded = true;
    try {
        const p = JSON.parse(localStorage.getItem(TALMUD_KEY) || 'null');
        if (p && typeof p === 'object') {
            if (typeof p.id === 'string') talmudState.id = p.id;
            if (Number.isInteger(p.page) && p.page >= 0) talmudState.page = p.page;
            if (p.vowels === 'consonants') talmudState.vowels = 'consonants';
            if (p.layout === 'lines') talmudState.layout = 'lines';
            if (p.view === 'daf') talmudState.view = 'daf';
            if (p.comm && typeof p.comm === 'object') talmudState.comm = p.comm;
            if (p.lookup === false) talmudState.lookup = false;
            if (typeof p.summary === 'boolean') talmudState.summary = p.summary;
            if (p.sugyot === false) talmudState.sugyot = false;
            if (p.tr === false) talmudState.tr = false;
        }
    } catch (e) {}
}

function talmudSavePrefs() {
    try { localStorage.setItem(TALMUD_KEY, JSON.stringify({ id: talmudState.id, page: talmudState.page, vowels: talmudState.vowels, layout: talmudState.layout, view: talmudState.view, comm: talmudState.comm, lookup: talmudState.lookup, summary: talmudState.summary, sugyot: talmudState.sugyot, tr: talmudState.tr })); } catch (e) {}
}

function talmudNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

function talmudChips(box, items, current, onPick) {
    toolClear(box);
    items.forEach(([key, label, content]) => {
        const b = talmudNode('button', 'tool-history-chip');
        readerOptionLabel(b, label, content);
        b.type = 'button';
        b.setAttribute('aria-pressed', key === current ? 'true' : 'false');
        b.onclick = () => onPick(key);
        box.appendChild(b);
    });
}

// Charge l'index une fois (la promesse est gardée : l'écran et « Ouvrir à cet amoud » ne le demandent qu'une fois) et pose le traité et l'amoud enregistrés.
let talmudIndexPromise = null;
function talmudLoadIndex() {
    if (talmudIndexPromise) return talmudIndexPromise;
    talmudLoadPrefs();
    talmudIndexPromise = fetch('data/talmud/index.json')
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => {
            talmudIndex = json;
            const tr = TalmudCore.find(json, talmudState.id);
            if (!tr) talmudState = Object.assign(talmudState, { id: TalmudCore.tractates(json)[0].id, page: 0 });
            else talmudState.page = Math.min(talmudState.page, tr.amudim - 1);
            return json;
        })
        .catch(e => { talmudIndexPromise = null; throw e; });
    return talmudIndexPromise;
}

function toolTalmudInit() {
    talmudDafFull = false;
    if (typeof packOffer === 'function') packOffer('tool-talmud-msg', 'talmud');
    autoScrollClose('talmud');
    readerSheetCloseAll('screen-tool-talmud');
    firstDafTalmudCard();      // l'initiation, en bas des réglages
    const msg = toolEl('tool-talmud-msg');
    if (talmudIndex) { talmudRender(); return; }
    msg.textContent = t('tools.torah_loading');
    talmudLoadIndex()
        .then(() => {
            msg.textContent = '';
            talmudRender();
            talmudLoadResume();
            talmudLoadSugyot();
            talmudLoadMichnaRef();
            talmudLoadCounts(talmudState.id);
            talmudLoadComments(talmudState.id);
        })
        .catch(() => { msg.textContent = t('tools.torah_error'); });
}

// Les résumés (case « Résumé ») : une phrase par ordre, par traité et par chapitre, dans data/talmud/resume.json. Chargés une fois ; sans le fichier,
// rien ne s'affiche et le reste de l'écran fonctionne.
function talmudLoadResume() {
    if (talmudResume) return;
    fetch('data/talmud/resume.json')
        .then(res => { if (!res.ok) throw new Error('resume HTTP ' + res.status); return res.json(); })
        .then(data => { talmudResume = data; talmudRender(); })
        .catch(() => { /* pas de résumé */ });
}

// Les titres de sugya : un titre devant le segment où chaque développement commence, et un rappel en haut quand il vient de l'amoud précédent.
// Sans le fichier ou hors des amoudim couverts, rien ne s'affiche.
function talmudLoadSugyot() {
    if (talmudSugyot) return;
    talmudSugyotData().then(() => talmudRender()).catch(() => { /* pas de titres */ });
}
// Le fichier des titres, lu une seule fois ; l'accueil (titres du daf du jour) et la recherche globale le lisent aussi, sans ouvrir l'écran du Talmud.
let talmudSugyotPromise = null;
function talmudSugyotData() {
    if (talmudSugyotPromise) return talmudSugyotPromise;
    talmudSugyotPromise = fetch('data/talmud/sugyot.json')
        .then(res => { if (!res.ok) throw new Error('sugyot HTTP ' + res.status); return res.json(); })
        // Dans une autre langue, chaque titre traduit prend la place du français ; un titre ou un traité absent reste en français.
        .then(data => translationFetch('talmud/sugyot.json').then(tr => {
            if (tr) Object.keys(tr.tractates).forEach(id => (data.tractates[id] || []).forEach(x => { x.title = tr.tractates[id][x.from] || x.title; }));
            return data;
        }))
        .then(data => { talmudSugyot = data; return data; })
        .catch(e => { talmudSugyotPromise = null; throw e; });   // un prochain passage réessaie
    return talmudSugyotPromise;
}

// Les michnayot citées : une ligne « Michna 1:2 » devant le segment qui ouvre la citation, qui mène à la michna dans l'écran de la Michna. Même case que les titres de sugya.
function talmudLoadMichnaRef() {
    if (talmudMichnaRef) return;
    fetch('data/talmud/michna-ref.json')
        .then(res => { if (!res.ok) throw new Error('michna-ref HTTP ' + res.status); return res.json(); })
        .then(data => { talmudMichnaRef = data; talmudRender(); })
        .catch(() => { /* pas de repères de michna */ });
}

function talmudMichnaRefNode(tr, ref) {
    const row = talmudNode('p', 'talmud-michna-ref');
    const btn = talmudNode('button', 'tool-history-chip', t('tools.talmud_michna_ref', { c: ref.c, m: ref.m }) + ' ›');
    btn.type = 'button';
    btn.setAttribute('aria-label', t('tools.talmud_michna_ref_aria', { c: ref.c, m: ref.m }));
    btn.onclick = () => {
        if (typeof michnaOpenAt !== 'function') return;
        michnaOpenAt(tr.id, ref.c, ref.m, 'screen-tool-talmud');
    };
    row.appendChild(btn);
    return row;
}

// La traduction sous chaque passage : seulement dans une autre langue que le français, qui n'en a pas (js/app/translations.js). { traité : fichier, ou null }.
const talmudTr = {};
function talmudLoadTr(id) {
    if (UI_LANG === LanguageCore.BASE || !talmudState.tr || id in talmudTr) return;
    talmudTr[id] = null;
    translationFetch('talmud/' + id + '.json').then(tr => {
        if (!tr) { delete talmudTr[id]; return; }   // un prochain passage réessaie
        talmudTr[id] = tr;
        if (talmudState.id === id) talmudRender();
    });
}
function talmudToggleTr(checked) {
    talmudState.tr = checked;
    talmudSavePrefs();
    talmudRender();
    talmudLoadTr(talmudState.id);
}

function talmudToggleSugyot(checked) {
    talmudState.sugyot = checked;
    talmudSavePrefs();
    talmudRender();
}

// « 58a–59b » : l'étendue d'une sugya, en amoudim.
function talmudSugyaRange(s) {
    return s.from.label === s.to.label ? s.from.label : s.from.label + '–' + s.to.label;
}

function talmudSugyaNode(s, continued) {
    const el = talmudNode('p', 'talmud-sugya' + (continued ? ' is-continued' : ''));
    el.appendChild(talmudNode('strong', '', (continued ? t('tools.talmud_sugya_continued') + ' ' : '') + s.title));
    el.appendChild(talmudNode('span', 'talmud-sugya-range', ' ' + talmudSugyaRange(s)));
    return el;
}

function talmudToggleSummary(checked) {
    talmudState.summary = checked;
    talmudSavePrefs();
    talmudRender();
}

// Le résumé de l'amoud, replié : la phrase du chapitre où l'amoud commence, et dessous (en touchant) celles du traité et de l'ordre. Seulement s'il y a au moins une
// phrase propre au traité (la phrase de l'ordre seule n'apprend rien sur l'amoud).
let talmudSummaryOpen = false;
function talmudRenderSummary(tr) {
    const box = toolEl('tool-talmud-summary');
    toolClear(box);
    toolEl('tool-talmud-summary-on').checked = !!talmudState.summary;
    const chapter = TalmudCore.chapterAt(tr, talmudState.page, 0) + 1;
    const s = talmudState.summary && talmudResume ? TalmudCore.summaryOf(talmudResume, talmudIndex, tr.id, chapter) : null;
    const row = (label, text) => {
        const line = talmudNode('span');
        line.appendChild(talmudNode('strong', '', label + ' '));
        line.appendChild(talmudNode('span', 'tool-small', text));
        return line;
    };
    const show = !!(s && s.book);
    box.hidden = !show;
    if (!show) return;
    const head = talmudNode('summary');
    head.appendChild(s.chapter ? row(tx('{name} :', { name: t('tools.talmud_chapter_n', { n: chapter }) }), s.chapter) : row(t('tools.michna_summary_book', { name: tr.fr }), s.book));
    box.appendChild(head);
    if (s.chapter) box.appendChild(talmudNode('div', 'tanakh-cycle-row')).appendChild(row(t('tools.michna_summary_book', { name: tr.fr }), s.book));
    if (s.seder) box.appendChild(talmudNode('div', 'tanakh-cycle-row')).appendChild(row(t('tools.michna_summary_seder', { name: tr.sederFr }), s.seder));
    box.open = talmudSummaryOpen;
    box.ontoggle = () => { talmudSummaryOpen = box.open; };
}

// Ouvre le Talmud à un amoud (« 58a ») d'un traité : sert au Daf Yomi de l'accueil. À appeler après openTool('talmud') : l'écran est déjà affiché.
function talmudOpenAt(id, label) {
    talmudLoadIndex().then(() => {
        const tr = TalmudCore.find(talmudIndex, id);
        const page = tr ? TalmudCore.pageOf(tr, label) : -1;
        if (page >= 0) { talmudOpen(id, page); toolEl('tool-talmud-msg').textContent = ''; }
    }).catch(() => {});
}

// Un passage précis (accueil, recherche globale) : l'amoud, puis le segment `seg` (depuis 0), avec son titre, amené à l'écran. Rachi et les titres arrivent après le texte et le
// repoussent : on y revient à chaque dessin pendant quelques secondes, sauf si le lecteur a touché l'écran entre-temps.
let talmudPassage = null;   // { id, page, seg, until }
['pointerdown', 'wheel', 'keydown'].forEach(type => document.addEventListener(type, () => { talmudPassage = null; }, { capture: true, passive: true }));
function talmudShowPassage() {
    const want = talmudPassage;
    if (!want) return;
    if (Date.now() > want.until || talmudState.id !== want.id || talmudState.page !== want.page) { talmudPassage = null; return; }
    const block = talmudSegmentNode(want.page, want.seg);
    if (!block) return;
    const title = block.previousElementSibling;
    (title && title.classList.contains('talmud-sugya') ? title : block).scrollIntoView({ block: 'center' });
}
function talmudOpenPassage(id, label, seg) {
    openTool('talmud', 'screen-main');
    talmudLoadIndex().then(() => {
        const tr = TalmudCore.find(talmudIndex, id);
        const page = tr ? TalmudCore.pageOf(tr, label) : -1;
        if (page < 0) return;
        talmudPassage = seg > 0 && talmudState.view !== 'daf' ? { id, page, seg, until: Date.now() + 8000 } : null;
        talmudOpen(id, page);
        toolEl('tool-talmud-msg').textContent = '';
    }).catch(() => {});
}

// Un traité (un raccourci de l'étoile) : à l'amoud où on l'a laissé s'il est le traité ouvert, sinon au début.
function talmudOpenTractate(id, from) {
    const page = talmudState.id === id ? talmudState.page : 0;
    openTool('talmud', from || 'screen-main');
    talmudLoadIndex().then(() => {
        if (!TalmudCore.find(talmudIndex, id)) return;
        talmudOpen(id, page);
        toolEl('tool-talmud-msg').textContent = '';
    }).catch(() => {});
}

function talmudBook(id) {
    if (talmudLoaded[id]) return Promise.resolve(talmudLoaded[id]);
    return fetch('data/talmud/' + id + '.json')
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(book => { talmudLoaded[id] = book; return book; });
}

// Ouvre un traité (chargé une fois) à un amoud (indice depuis 0), puis redessine.
function talmudOpen(id, page) {
    const tr = TalmudCore.find(talmudIndex, id);
    if (!tr) return;
    talmudState.id = id;
    talmudState.page = Math.min(Math.max(0, page || 0), tr.amudim - 1);
    talmudLookupClose();
    talmudSavePrefs();
    talmudRender();
    talmudLoadCounts(id);
    talmudLoadComments(id);
    talmudLoadTr(id);
}

function talmudVow(text) {
    return talmudState.vowels === 'full' ? text : TalmudCore.stripMarks(text);
}

// --- Les commentateurs --------------------------------------------------------------------------------

// Les commentateurs du registre qui couvrent le traité ouvert : l'index déclare leurs fichiers.
function talmudCommAvailable() {
    const tr = talmudIndex ? TalmudCore.find(talmudIndex, talmudState.id) : null;
    return TALMUD_COMMENTATORS.filter(c => tr && tr.comm.includes(c.id));
}

// Les commentateurs cochés qui couvrent le traité ouvert : ceux qu'on affiche.
function talmudCommActive() {
    return talmudCommAvailable().filter(c => talmudState.comm[c.id]);
}

// Les exégètes dont un commentaire a été à l'écran, donc dont la source se mentionne : les cochés, et ceux qu'on a lus dans le panneau des commentaires.
function talmudCommSources() {
    return talmudCommAvailable().filter(c => talmudState.comm[c.id] || (talmudState.seen[c.id] && (talmudCommLoaded[c.id] || {})[talmudState.id]));
}

// Charge les commentaires de ces exégètes pour le traité `id` (une fois chacun) ; puis réaffiche si on est toujours sur ce traité.
function talmudLoadComm(list, id) {
    if (talmudState.id !== id) return;
    const msg = toolEl('tool-talmud-msg');
    list.forEach(comm => {
        const loaded = talmudCommLoaded[comm.id] || (talmudCommLoaded[comm.id] = {});
        const key = comm.id + '/' + id;
        if (loaded[id] || talmudCommPending[key]) return;
        msg.textContent = t('tools.torah_loading');
        talmudCommPending[key] = fetch('data/talmud/' + comm.file + id + '.json')
            .then(res => { if (!res.ok) throw new Error(comm.id + ' HTTP ' + res.status); return res.json(); })
            .then(data => {
                loaded[id] = data;
                msg.textContent = '';
                if (talmudState.id === id) talmudRender();
            })
            .catch(e => packShowError(msg, e, t('tools.tanakh_comm_error', { name: comm.name }), talmudRender))
            .finally(() => { delete talmudCommPending[key]; });
    });
}

function talmudLoadComments(id) {
    talmudLoadComm(talmudCommActive(), id);
}

// Charge (une fois) les masques de pastilles du traité, s'il a des commentateurs ; puis réaffiche. Sans ce fichier, le traité s'affiche sans pastilles.
function talmudLoadCounts(id) {
    if (talmudCounts[id] || !talmudCommAvailable().length) return;
    fetch('data/talmud/counts-' + id + '.json')
        .then(res => { if (!res.ok) throw new Error('counts HTTP ' + res.status); return res.json(); })
        .then(counts => {
            talmudCounts[id] = counts;
            if (talmudState.id === id) talmudRender();
        })
        .catch(() => { /* pas de pastilles */ });
}

// Les commentateurs du registre qui commentent le segment `seg` (depuis 0) de l'amoud `page`, selon le masque du traité.
function talmudSegmentComms(page, seg) {
    const counts = talmudCounts[talmudState.id];
    const mask = counts && counts.pages[page] ? counts.pages[page][seg] || 0 : 0;
    if (!mask) return [];
    const available = talmudCommAvailable();
    return TalmudCore.maskIds(counts.order, mask).map(id => available.find(x => x.id === id)).filter(Boolean);
}

// La pastille « 💬 n » d'un segment : touchée, elle ouvre le panneau des commentaires du segment (un onglet par commentateur, cochés ou non).
function talmudBadge(page, seg, list) {
    const key = page + ':' + seg;
    const names = list.map(x => x.name).join(', ');
    const btn = talmudNode('button', 'tanakh-comm-badge', '💬 ' + list.length);
    btn.type = 'button';
    btn.dataset.badge = key;
    btn.title = names;
    btn.setAttribute('aria-label', t(list.length === 1 ? 'tools.talmud_comm_count_one' : 'tools.talmud_comm_count', { n: list.length, names }));
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.onclick = () => talmudOpenComments(page, seg, btn);
    return btn;
}

// --- Le panneau des commentaires d'un segment (js/app/reader-sheet.js) -----------------------------------------------------------------------
let talmudCommSheet = null;   // { id, page, seg, comm } : le segment dont le panneau montre les commentaires ; null : panneau fermé

// Les segments commentés de l'amoud affiché, dans l'ordre.
function talmudCommPlaces() {
    const book = talmudLoaded[talmudState.id];
    const out = [];
    if (!book) return out;
    (book.pages[talmudState.page] || []).forEach((_, i) => { if (talmudSegmentComms(talmudState.page, i).length) out.push(i); });
    return out;
}

function talmudSegmentNode(page, seg) {
    return toolEl('tool-talmud-text').querySelector('[data-seg="' + page + ':' + seg + '"]');
}

function talmudOpenComments(page, seg, opener) {
    const list = talmudSegmentComms(page, seg);
    if (!list.length) return;
    talmudLookupClose();
    const was = talmudCommSheet && list.find(x => x.id === talmudCommSheet.comm);
    talmudCommSheet = { id: talmudState.id, page, seg, comm: (was || list.find(x => talmudState.comm[x.id]) || list[0]).id };
    talmudRenderCommSheet();
    readerSheetOpen('tool-talmud-comments', opener);
    readerCommSheetShow(talmudSegmentNode(page, seg));
}

function talmudRenderCommSheet() {
    const at = talmudCommSheet;
    if (!at) return;
    const here = at.id === talmudState.id && at.page === talmudState.page;
    const list = here ? talmudSegmentComms(at.page, at.seg) : [];
    const places = list.length ? talmudCommPlaces() : [];
    const k = places.indexOf(at.seg);
    if (k < 0) { readerSheetClose('tool-talmud-comments'); return; }
    const comm = list.find(x => x.id === at.comm) || list[0];
    at.comm = comm.id;
    const data = (talmudCommLoaded[comm.id] || {})[talmudState.id];
    if (!data) talmudLoadComm([comm], talmudState.id);   // l'écran se refait tout seul à son arrivée
    else if (!talmudState.seen[comm.id]) { talmudState.seen[comm.id] = true; talmudRenderSource(); }
    const tr = TalmudCore.find(talmudIndex, talmudState.id);
    const place = t('tools.reader_passage_place', { tractate: tr.fr, amoud: TalmudCore.amoudLabel(tr.start, at.page), n: k + 1 });
    const go = seg => (seg === undefined ? null : () => talmudOpenComments(at.page, seg));
    readerCommSheetRender('tool-talmud-comments', {
        title: t(list.length === 1 ? 'tools.reader_comm_heading_one' : 'tools.reader_comm_heading', { place, n: list.length }),
        comms: list,
        current: comm.id,
        onPick: id => { at.comm = id; talmudRenderCommSheet(); },
        body: data ? (((data.pages[at.page] || [])[at.seg]) || []).map(raw => talmudComment(comm, raw)) : null,
        prev: go(places[k - 1]),
        next: go(places[k + 1])
    });
}

readerSheetOnClose['tool-talmud-comments'] = () => {
    const at = talmudCommSheet;
    talmudCommSheet = null;
    readerCommSheetUnmark();
    const block = at ? talmudSegmentNode(at.page, at.seg) : null;
    const badge = block && block.querySelector('[data-badge]');
    readerRestoreFocus(badge);
};

function talmudToggleComm(id, checked) {
    talmudState.comm[id] = checked;
    talmudSavePrefs();
    talmudRender();
    if (checked) talmudLoadComments(talmudState.id);
}

// La partie « Commentateurs » du panneau « Affichage » : une case par exégète du registre, construites une fois (le focus du clavier ne se perd pas à chaque
// affichage). Un exégète qui ne couvre pas le traité n'est pas proposé. Le titre replié dit qui est coché : « Commentateurs · Rachi ».
function talmudRenderCommPanel() {
    const panel = toolEl('tool-talmud-comm');
    const list = toolEl('tool-talmud-comm-list');
    const available = talmudCommAvailable();
    panel.hidden = available.length === 0;
    if (!list.children.length) {
        TALMUD_COMMENTATORS.forEach(comm => {
            const label = talmudNode('label', 'dict-toggle tanakh-comm-item');
            label.dataset.comm = comm.id;
            label.style.setProperty('--comm-color', comm.color);
            const box = talmudNode('input');
            box.type = 'checkbox';
            box.id = 'tool-talmud-comm-' + comm.id;
            box.onchange = () => talmudToggleComm(comm.id, box.checked);
            label.appendChild(box);
            label.appendChild(talmudNode('span', '', ' ' + comm.name + ' '));
            const he = talmudNode('span', 'tanakh-comm-he', comm.he);
            he.lang = 'he';
            he.dir = 'rtl';
            label.appendChild(he);
            list.appendChild(label);
        });
    }
    TALMUD_COMMENTATORS.forEach(comm => {
        const box = toolEl('tool-talmud-comm-' + comm.id);
        box.checked = !!talmudState.comm[comm.id];
        box.disabled = !available.includes(comm);
        box.parentElement.hidden = !available.includes(comm);   // un exégète qui ne couvre pas le traité n'est pas proposé : la liste reste courte
    });
    RashiScript.mount(toolEl('tool-talmud-rashiscript'), talmudRender, available.map(c => c.id));
    readerCommSummary('tool-talmud', talmudCommActive());
}

// Un passage de commentaire : <b> le mot commenté, <i> une citation, <small> une variante. Le texte ne passe jamais par du HTML brut.
function talmudComment(comm, raw) {
    const p = talmudNode('p', 'tanakh-comm talmud-comm tanakh-comm-' + comm.id);
    p.style.setProperty('--comm-color', comm.color);
    p.lang = 'he';
    p.dir = 'rtl';
    const script = RashiScript.mark(p, comm.id);   // écriture Rachi (réglage partagé : js/app/rashi-script.js)
    TalmudCore.parseComment(raw).forEach(part => {
        const text = script ? RashiScript.text(part.s, talmudState.vowels) : talmudVow(part.s);
        if (part.k) p.appendChild(talmudNode(part.k, '', text));
        else p.appendChild(document.createTextNode(text));
    });
    return p;
}

// L'étiquette du nom hébreu de l'exégète, en tête de son premier commentaire du segment.
function talmudCommTag(comm, p) {
    const tag = talmudNode('span', 'tanakh-comm-tag', comm.he);
    tag.lang = 'he';
    p.insertBefore(document.createTextNode(' '), p.firstChild);
    p.insertBefore(tag, p.firstChild);
}

// Les commentaires du segment sous son texte : ceux dont la case est cochée, seulement ceux dont le traité est chargé et qui ont quelque chose à dire ici.
// L'étiquette de nom n'est utile qu'à partir de deux exégètes. Les autres se lisent dans le panneau des commentaires (pastille).
function talmudCommParagraphs(page, seg) {
    const blocks = talmudCommActive()
        .filter(x => (talmudCommLoaded[x.id] || {})[talmudState.id])
        .map(x => [x, (((talmudCommLoaded[x.id][talmudState.id].pages[page] || [])[seg]) || []).map(raw => talmudComment(x, raw))])
        .filter(([, list]) => list.length);
    const out = [];
    blocks.forEach(([comm, list]) => {
        if (blocks.length > 1) talmudCommTag(comm, list[0]);
        list.forEach(p => out.push(p));
    });
    return out;
}

// --- L'écran ------------------------------------------------------------------------------------------

// « Situer dans la chronologie » : l'époque des maîtres de ce texte (une seule fois par ouverture de l'écran).
function talmudChrono() {
    const box = toolEl('tool-talmud-chrono');
    if (!box || box.firstChild || typeof chrAddTargetButton !== 'function' || typeof ChronologieCore === 'undefined') return;
    // L'écran peut se réafficher avant que la frise soit chargée : on revérifie au moment d'ajouter, sinon le bouton vient en double.
    chrAddTargetButton(box, model => ChronologieCore.forText(model, 'talmud'), 'screen-tool-talmud', () => !box.firstChild);
}

function talmudRender() {
    talmudChrono();
    if (!talmudIndex) return;
    const tr = TalmudCore.find(talmudIndex, talmudState.id);
    if (typeof scPinSlot === 'function') scPinSlot(toolEl('tool-talmud-pin'), tr ? { k: 'talmud:t:' + tr.id, fr: tr.fr, he: tr.he } : null);
    const page = talmudState.page;
    // Tous les traités dans un seul menu, rangés par ordre (un <optgroup> chacun) : moins de place qu'une rangée de boutons.
    const sel = toolEl('tool-talmud-tractate');
    toolClear(sel);
    talmudIndex.sedarim.forEach(seder => {
        const group = talmudNode('optgroup');
        group.label = seder.he + ' · ' + seder.fr;
        seder.tractates.forEach(x => {
            const o = talmudNode('option', '', x.he + ' · ' + x.fr);
            o.value = x.id;
            o.selected = x.id === tr.id;
            group.appendChild(o);
        });
        sel.appendChild(group);
    });
    // Les chapitres du traité : un saut vers l'amoud où chacun commence ; le chapitre en cours est celui d'où l'on lit.
    const chap = toolEl('tool-talmud-chapter');
    toolClear(chap);
    const current = TalmudCore.chapterAt(tr, page, 0);
    tr.chapters.forEach((c, k) => {
        const o = talmudNode('option', '', t('tools.talmud_chapter_short', { n: k + 1 }) + ' · ' + TalmudCore.amoudLabel(tr.start, c.from[0]));
        o.value = String(k);
        o.selected = k === current;
        chap.appendChild(o);
    });
    chap.hidden = !tr.chapters.length;
    chap.title = tr.chapters.map((c, k) => t('tools.talmud_chapter_n', { n: k + 1 }) + ' · ' + c.he).join('\n');
    // Les amoudim du traité.
    const daf = toolEl('tool-talmud-daf');
    toolClear(daf);
    for (let p = 0; p < tr.amudim; p++) {
        const label = TalmudCore.amoudLabel(tr.start, p);
        const o = talmudNode('option', '', label + ' · ' + TalmudCore.hebrewAmoud(label));
        o.value = String(p);
        o.selected = p === page;
        daf.appendChild(o);
    }
    const prev = TalmudCore.step(talmudIndex, { id: tr.id, page }, -1);
    const next = TalmudCore.step(talmudIndex, { id: tr.id, page }, 1);
    ['tool-talmud-prev', 'tool-talmud-prev2'].forEach(id => { toolEl(id).disabled = !prev; });
    ['tool-talmud-next', 'tool-talmud-next2'].forEach(id => { toolEl(id).disabled = !next; });
    toolEl('tool-talmud-nav-label').textContent = '↑ ' + tr.he + ' ' + TalmudCore.hebrewAmoud(TalmudCore.amoudLabel(tr.start, page));
    talmudChips(toolEl('tool-talmud-vowels'), [['full', t('tools.tanakh_vowels_full'), readerVowelSample('מֵאֵימָתַי', t('tools.reader_vowels_vowels'))], ['consonants', t('tools.tanakh_vowels_consonants'), readerVowelSample('מאימתי', t('tools.reader_vowels_none'))]], talmudState.vowels,
        key => { talmudState.vowels = key; talmudSavePrefs(); talmudRender(); });
    talmudChips(toolEl('tool-talmud-view'), [['segments', t('tools.talmud_view_segments')], ['daf', t('tools.talmud_view_daf')]], talmudState.view,
        key => { talmudState.view = key; talmudSavePrefs(); talmudRender(); if (key === 'daf') talmudLoadDafComments(talmudState.id); });
    toolEl('tool-talmud-layout').hidden = talmudState.view === 'daf';
    talmudChips(toolEl('tool-talmud-layout'), [['paragraph', t('tools.michna_layout_paragraph')], ['lines', t('tools.michna_layout_lines')]], talmudState.layout,
        key => { talmudState.layout = key; talmudSavePrefs(); talmudRender(); });
    toolEl('tool-talmud-lookup-on').checked = !!talmudState.lookup;
    toolEl('tool-talmud-sugyot-on').checked = !!talmudState.sugyot;
    toolEl('tool-talmud-tr-label').hidden = UI_LANG === LanguageCore.BASE || talmudState.view === 'daf';
    toolEl('tool-talmud-tr-on').checked = !!talmudState.tr;
    talmudRenderCommPanel();
    if (talmudState.view === 'daf') toolEl('tool-talmud-comm').hidden = true;   // la page de Vilna montre toujours Rachi et Tossafot
    talmudRenderSummary(tr);
    talmudRenderText(tr);
    const label = TalmudCore.amoudLabel(tr.start, page);
    const chapterNo = TalmudCore.chapterAt(tr, page, 0);
    readerHeadSet('tool-talmud', tr.fr + ' ' + label, tr.he + ' ' + TalmudCore.hebrewAmoud(label) + (tr.chapters[chapterNo] ? ' · ' + t('tools.talmud_chapter_n', { n: chapterNo + 1 }) : ''));
    // Le bandeau « Reprendre » de l'onglet Étude (js/app/home.js) ramène ici.
    if (typeof homeStudyMark === 'function') homeStudyMark({ tool: 'talmud', title: tr.fr + ' ' + label, he: tr.he, ratio: (page + 1) / (tr.amudim || 1), ref: { id: tr.id, label: label } });
    talmudRenderSource();
}

function talmudRenderSource() {
    toolEl('tool-talmud-source').textContent = [t('tools.talmud_source')].concat(talmudState.tr && talmudTr[talmudState.id] ? [t('tools.talmud_src_tr')] : [], talmudCommSources().map(c => t(c.source))).join(' ');
}

// Un segment : les morceaux en gras (<b>) deviennent des <b>, le reste du texte simple. Le texte ne passe jamais par du HTML brut.
function talmudSegment(raw) {
    const p = talmudNode('p', 'tanakh-verse talmud-seg' + (TalmudCore.isHadran(raw) ? ' talmud-hadran' : ''));
    p.lang = 'he';
    if (talmudState.vowels !== 'full') p.vocalText = raw;   // pour le dictionnaire au toucher (talmudVocalWord)
    const fill = (el, parts) => parts.forEach(part => {
        const text = talmudVow(part.s);
        if (part.k) el.appendChild(talmudNode('b', '', text));
        else el.appendChild(document.createTextNode(text));
    });
    const parts = TalmudCore.parseComment(raw);
    // « À la ligne » : une ligne après chaque ponctuation ; la pastille de commentaires se pose au bout de la dernière (talmudRenderText : p.lastLine).
    if (talmudState.layout === 'lines') {
        p.classList.add('talmud-lines');
        TalmudCore.splitLineParts(parts).forEach(line => {
            const row = talmudNode('span', 'michna-line');
            fill(row, line);
            p.appendChild(row);
            p.lastLine = row;
        });
    } else fill(p, parts);
    return p;
}

// « Marquer comme lu » au bas du dernier amoud du Daf Yomi d'aujourd'hui.
function talmudDafYomiButton(box, tr, page) {
    if (typeof studyReadButton !== 'function') return;
    const fixed = homeDay().fixed;
    if (TalmudCore.dafYomiEnd(tr, ZmanimCore.dafYomi(fixed)) !== page) return;
    const read = studyReadButton('daf', fixed);
    if (read) box.appendChild(read);
}

function talmudRenderText(tr) {
    const box = toolEl('tool-talmud-text');
    const msg = toolEl('tool-talmud-msg');
    const wanted = { id: tr.id, page: talmudState.page };
    const stale = () => talmudState.id !== wanted.id || talmudState.page !== wanted.page;
    if (!talmudLoaded[tr.id]) { msg.textContent = t('tools.torah_loading'); toolClear(box); }
    talmudBook(tr.id).then(book => {
        if (stale()) return;
        if (msg.textContent === t('tools.torah_loading') && !Object.keys(talmudCommPending).length) msg.textContent = '';
        // Le focus du clavier reste sur la pastille touchée quand le texte est reconstruit.
        const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.badge : null;
        toolClear(box);
        const label = TalmudCore.amoudLabel(tr.start, wanted.page);
        const title = talmudNode('h3', 'tanakh-chapter-title', tr.he + ' · ' + TalmudCore.hebrewAmoud(label) + ' · ' + tr.fr + ' ' + label);
        title.lang = 'he';
        box.appendChild(title);
        box.classList.toggle('talmud-daf-mode', talmudState.view === 'daf');
        if (talmudState.view === 'daf') {
            box.appendChild(talmudDafNode(tr, book, wanted.page));
            talmudDafYomiButton(box, tr, wanted.page);
            if (typeof savedTextsDecorate === 'function') savedTextsDecorate('talmud');
            return;
        }
        // Un chapitre qui commence dans l'amoud : son titre se pose avant son premier segment. Sinon, un rappel du chapitre en cours en haut.
        const starts = {};
        TalmudCore.chaptersStartingIn(tr, wanted.page).forEach(c => { starts[c.seg] = c; });
        if (!starts[0] && toolEl('tool-talmud-summary').hidden) {
            const c = tr.chapters[TalmudCore.chapterAt(tr, wanted.page, 0)];
            if (c) {
                const reminder = talmudNode('p', 'tool-small talmud-chapter-reminder', t('tools.talmud_chapter_n', { n: TalmudCore.chapterAt(tr, wanted.page, 0) + 1 }) + ' · ' + c.he);
                box.appendChild(reminder);
            }
        }
        if (!(book.pages[wanted.page] || []).length) box.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_empty', { label })));
        const sugyot = talmudState.sugyot && talmudSugyot ? TalmudCore.sugyotIn(talmudSugyot, tr, wanted.page) : [];
        const sugyaAt = {};
        sugyot.forEach(s => { if (s.starts >= 0) sugyaAt[s.starts] = s; });
        // Une sugya qui vient de l'amoud précédent : un rappel en haut, tant qu'une autre ne commence pas au premier segment.
        const michnaRefs = {};
        if (talmudState.sugyot && talmudMichnaRef) TalmudCore.michnaRefIn(talmudMichnaRef, tr, wanted.page).filter(r => r.start).forEach(r => { (michnaRefs[r.seg] = michnaRefs[r.seg] || []).push(r); });
        const carried = sugyot.find(s => s.continues);
        if (carried && sugyaAt[0] === undefined) box.appendChild(talmudSugyaNode(carried, true));
        (book.pages[wanted.page] || []).forEach((raw, i) => {
            if (starts[i]) {
                const h = talmudNode('h4', 'talmud-chapter-heading', t('tools.talmud_chapter_n', { n: starts[i].n }) + ' · ' + starts[i].he);
                box.appendChild(h);
                const sentence = talmudState.summary && talmudResume ? TalmudCore.summaryOf(talmudResume, talmudIndex, tr.id, starts[i].n).chapter : '';
                if (sentence && i > 0) box.appendChild(talmudNode('p', 'tool-small talmud-chapter-reminder', sentence));
            }
            if (sugyaAt[i]) box.appendChild(talmudSugyaNode(sugyaAt[i], false));
            (michnaRefs[i] || []).forEach(ref => box.appendChild(talmudMichnaRefNode(tr, ref)));
            const block = talmudNode('div', 'tanakh-block talmud-block');
            block.dataset.seg = wanted.page + ':' + i;
            if (talmudCommSheet && talmudCommSheet.page === wanted.page && talmudCommSheet.seg === i) block.classList.add('reader-comm-current');
            const p = talmudSegment(raw);
            const inSegment = talmudSegmentComms(wanted.page, i);
            if (inSegment.length) (p.lastLine || p).appendChild(talmudBadge(wanted.page, i, inSegment));
            block.appendChild(p);
            const translated = talmudState.tr && talmudTr[tr.id] ? (talmudTr[tr.id].pages[wanted.page] || [])[i] : '';
            if (translated) block.appendChild(translationParagraph(translated, 'tanakh-fr michna-fr'));
            talmudCommParagraphs(wanted.page, i).forEach(x => block.appendChild(x));
            box.appendChild(block);
        });
        talmudDafYomiButton(box, tr, wanted.page);
        if (focused) {
            const again = box.querySelector('[data-badge="' + focused + '"]');
            if (again) again.focus();
        }
        if (typeof savedTextsDecorate === 'function') savedTextsDecorate('talmud');   // marque-page doré, étoiles, arrivée à un passage (js/app/saved-texts.js)
        talmudShowPassage();
        talmudRenderCommSheet();
    }).catch(e => { if (!stale()) packShowError(msg, e, t('tools.torah_error'), () => talmudRenderText(tr)); });
}

// --- La page de Vilna à l'identique : le plan d'une page (data/talmud/daf/<traité>/<amoud>.json) ---------------------------------------------------------
// Quand le plan d'un amoud existe, la page est recomposée ligne par ligne comme sur l'imprimé : mêmes colonnes, même longueur de ligne, mêmes fins de ligne (le plan dit quel mot
// ouvre chaque ligne ; règles dans js/talmudCore.js, plan produit par scripts/talmud-daf/analyze_page.py à partir d'un scan qui, lui, n'est jamais livré). Rien ne se règle
// sauf le zoom (boutons − et +, ou pincement) et le plein écran : la page garde ses proportions. Sans plan pour l'amoud, la reconstruction ci-dessous prend le relais.
const talmudDafLayouts = {};   // « traité/amoud » -> plan (objet), null (pas de plan pour cet amoud) ou 'pending' (en cours de chargement)
const TALMUD_DAF_ZOOMS = [1, 1.5, 2, 3, 4];   // les crans des boutons ; le pincement s'arrête où l'on veut entre le premier et le dernier
let talmudDafZoom = 0;         // largeur de la page / largeur du cadre ; 0 tant que rien n'est affiché : la page entière sur grand écran, deux fois la largeur sur téléphone
let talmudDafFull = false;     // la page occupe tout l'écran
let talmudDafZoomBefore = 0;   // le zoom à retrouver en quittant le plein écran

function talmudDafClampZoom(z) {
    return Math.min(TALMUD_DAF_ZOOMS[TALMUD_DAF_ZOOMS.length - 1], Math.max(TALMUD_DAF_ZOOMS[0], z));
}

// Deux doigts sur la page : elle grandit ou rétrécit sous les doigts. Pendant le geste, une simple mise à l'échelle (fluide même avec des centaines de lignes) ;
// au lâcher, `commit(échelle)` redessine la page à la bonne taille, puis on fait défiler pour que le point pincé reste sous les doigts.
function talmudDafPinch(frame, sheet, commit) {
    let pinch = null;
    const span = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY) || 1;
    const middle = ts => ({ x: (ts[0].clientX + ts[1].clientX) / 2, y: (ts[0].clientY + ts[1].clientY) / 2 });
    frame.addEventListener('touchstart', e => {
        if (e.touches.length !== 2 || pinch) return;
        const m = middle(e.touches), r = sheet.getBoundingClientRect();
        pinch = { span: span(e.touches), from: m, to: m, k: 1, fx: (m.x - r.left) / r.width, fy: (m.y - r.top) / r.height };
        sheet.style.transformOrigin = (pinch.fx * 100) + '% ' + (pinch.fy * 100) + '%';
    }, { passive: true });
    frame.addEventListener('touchmove', e => {
        if (!pinch || e.touches.length < 2) return;
        if (e.cancelable) e.preventDefault();
        pinch.to = middle(e.touches);
        pinch.k = talmudDafClampZoom(talmudDafZoom * span(e.touches) / pinch.span) / talmudDafZoom;
        sheet.style.transform = 'translate(' + (pinch.to.x - pinch.from.x) + 'px,' + (pinch.to.y - pinch.from.y) + 'px) scale(' + pinch.k + ')';
    }, { passive: false });
    const end = e => {
        if (!pinch || e.touches.length >= 2) return;
        const p = pinch;
        pinch = null;
        sheet.style.transform = '';
        sheet.style.transformOrigin = '';
        commit(talmudDafZoom * p.k);
        const r = sheet.getBoundingClientRect();
        const dx = r.left + p.fx * r.width - p.to.x, dy = r.top + p.fy * r.height - p.to.y;
        frame.scrollLeft += dx;
        // En plein écran le cadre défile dans les deux sens ; sinon sa hauteur suit la page et c'est l'écran qui défile.
        const box = frame.scrollHeight > frame.clientHeight + 1 ? frame : frame.closest('.list-screen');
        if (box) box.scrollTop += dy;
    };
    frame.addEventListener('touchend', end);
    frame.addEventListener('touchcancel', end);
}

function talmudDafLayout(tr, label) {
    const key = tr.id + '/' + label;
    if (key in talmudDafLayouts) return talmudDafLayouts[key];
    talmudDafLayouts[key] = 'pending';
    fetch('data/talmud/daf/' + key + '.json')
        .then(res => { if (!res.ok) throw new Error('daf HTTP ' + res.status); return res.json(); })
        .then(json => { talmudDafLayouts[key] = json; })
        .catch(() => { talmudDafLayouts[key] = null; })
        .finally(() => { if (talmudState.view === 'daf' && talmudState.id === tr.id) talmudRender(); });
    return 'pending';
}

// Les lignes d'un plan pour l'amoud `page` ({ G, R, T }, voir TalmudCore.dafLines) ; null si le plan ne correspond plus à nos textes ;
// undefined tant que Rachi et Tossafot ne sont pas chargés.
function talmudDafPlanLines(tr, book, page, layout) {
    const comms = ['rashi', 'tosafot'].map(id => (talmudCommLoaded[id] || {})[tr.id]);
    if (comms.some(c => !c)) return undefined;
    const srcs = { G: book, R: comms[0], T: comms[1] };
    const lines = {};
    for (const s of ['G', 'R', 'T']) {
        // mots de l'amoud, précédés de la page d'avant et suivis de la page d'après : la page imprimée déborde sur ses voisines
        const take = pg => (pg >= 0 && srcs[s].pages[pg]) ? TalmudCore.dafTokens(srcs[s].pages[pg]) : [];
        const cur = take(page), prev = take(page - 1), next = take(page + 1);
        lines[s] = TalmudCore.dafLines(layout.streams[s], prev.concat(cur, next), prev.length, cur.length);
        if (!lines[s]) return null;
    }
    return lines;
}

// Les polices de la page (Guémara, écriture Rachi, gras) se chargent à la demande : les lignes resserrées avant leur arrivée l'ont été sur la police de
// remplacement, plus large, et s'arrêtent avant la marge. `then` les resserre de nouveau, une fois les polices là.
function talmudDafFonts(then) {
    if (!document.fonts || !document.fonts.load) return;
    Promise.all(['15px "HX Frank"', 'bold 15px "HX Frank"', '15px "HX Rashi"'].map(f => document.fonts.load(f, 'אבגדהוזחטיכלמנסעפצקרשת'))).then(then).catch(() => {});
}

// La feuille d'un plan, ligne par ligne : { sheet, fit (resserre les lignes à la largeur affichée), words (les mots de chaque flux, dans l'ordre du plan) }.
// Sert aussi à « Initiation au Talmud » (js/app/first-daf.js).
function talmudDafSheet(layout, lines) {
    const sheet = talmudNode('div', 'talmud-xpage');
    const pageH = TalmudCore.dafHeight(layout);   // même blanc en bas qu'en haut
    sheet.style.aspectRatio = layout.w + ' / ' + pageH;
    const words = {};
    for (const s of ['G', 'R', 'T']) {
        const st = layout.streams[s];
        words[s] = [];
        lines[s].forEach(l => {
            const el = talmudNode('div', 'talmud-xl talmud-xl-' + s + (l.full ? ' is-full' : '') + (l.frame ? ' is-frame' : ''));
            el.lang = 'he';
            const h = l.frame ? l.h : st.p;   // un cadre (premier mot du traité) garde la hauteur imprimée ; son mot y est en grand
            el.style.left = (l.x0 / layout.w * 100) + '%';
            el.style.width = ((l.x1 - l.x0) / layout.w * 100) + '%';
            el.style.top = ((l.y - h / 2) / pageH * 100) + '%';
            el.style.height = (h / pageH * 100) + '%';
            el.style.fontSize = 'calc(var(--daf-s) * ' + (l.frame ? Math.round(h * 0.42) : st.fs) + 'px)';
            l.words.forEach(w => {
                const sp = talmudNode('span', 'talmud-xw');
                sp.vocalText = w.v;   // les voyelles, que la page n'affiche pas : le dictionnaire au toucher en a besoin
                w.runs.forEach(r => sp.appendChild(r[1] ? talmudNode('b', '', r[0]) : document.createTextNode(r[0])));
                el.appendChild(sp);
                words[s].push(sp);
            });
            sheet.appendChild(el);
        });
    }
    const fit = () => {
        const w = sheet.clientWidth;
        if (!w) return;
        sheet.style.setProperty('--daf-s', String(w / layout.w));
        // Une ligne dont les mots, dans la police de l'application, dépassent la largeur imprimée est resserrée plutôt que de déborder.
        sheet.querySelectorAll('.talmud-xl:not(.is-frame)').forEach(el => {
            el.style.transform = '';
            const kids = Array.from(el.children);
            const need = kids.reduce((n, k) => n + k.getBoundingClientRect().width, 0) + Math.max(0, kids.length - 1) * (parseFloat(getComputedStyle(el).columnGap) || 0);
            const room = el.getBoundingClientRect().width;
            if (need > room * 1.003) { el.style.transformOrigin = 'right center'; el.style.transform = 'scaleX(' + (room / need) + ')'; }
        });
    };
    return { sheet, fit, words };
}

function talmudDafExactNode(tr, book, page, layout) {
    const lines = talmudDafPlanLines(tr, book, page, layout);
    if (lines === undefined) {
        talmudLoadDafComments(tr.id);
        return talmudNode('p', 'tool-small', t('tools.torah_loading'));
    }
    if (!lines) return null;   // le plan ne correspond plus aux textes : on revient à la reconstruction
    if (!talmudDafZoom) talmudDafZoom = window.innerWidth < 600 ? 2 : 1;
    const wrap = talmudNode('div', 'talmud-xwrap');
    const bar = talmudNode('div', 'talmud-scan-bar');
    const out = talmudNode('button', 'tool-history-chip', '−');
    const level = talmudNode('span', 'tool-small talmud-scan-level');
    const zin = talmudNode('button', 'tool-history-chip', '+');
    [out, zin].forEach(b => { b.type = 'button'; });
    out.setAttribute('aria-label', t('tools.talmud_scan_zoom_out'));
    zin.setAttribute('aria-label', t('tools.talmud_scan_zoom_in'));
    const full = talmudNode('button', 'tool-history-chip talmud-scan-full');
    full.type = 'button';
    bar.appendChild(out); bar.appendChild(level); bar.appendChild(zin); bar.appendChild(full);
    const frame = talmudNode('div', 'talmud-xframe');
    const { sheet, fit } = talmudDafSheet(layout, lines);
    const apply = () => {
        sheet.style.width = (talmudDafZoom * 100) + '%';
        level.textContent = t('tools.talmud_scan_zoom') + ' ' + Math.round(talmudDafZoom * 100) + ' %';
        out.disabled = talmudDafZoom <= TALMUD_DAF_ZOOMS[0] + 0.001;
        zin.disabled = talmudDafZoom >= TALMUD_DAF_ZOOMS[TALMUD_DAF_ZOOMS.length - 1] - 0.001;
        fit();
    };
    const anchorRight = () => { frame.scrollLeft = frame.scrollWidth; };   // une page hébraïque se lit depuis la droite : le zoom des boutons reste calé sur le bord droit
    const anchorCenter = () => { frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2; };   // à l'ouverture, la page se présente en son milieu (la Guémara), en haut
    out.onclick = () => { talmudDafZoom = TALMUD_DAF_ZOOMS.filter(z => z < talmudDafZoom - 0.001).pop() || TALMUD_DAF_ZOOMS[0]; apply(); anchorRight(); };
    zin.onclick = () => { talmudDafZoom = TALMUD_DAF_ZOOMS.find(z => z > talmudDafZoom + 0.001) || TALMUD_DAF_ZOOMS[TALMUD_DAF_ZOOMS.length - 1]; apply(); anchorRight(); };
    const showFull = () => {
        wrap.classList.toggle('is-full', talmudDafFull);
        full.textContent = t(talmudDafFull ? 'tools.talmud_scan_full_close' : 'tools.talmud_scan_full');
        full.setAttribute('aria-pressed', String(talmudDafFull));
    };
    // En plein écran la page s'ouvre entière ; en sortant, on retrouve le zoom d'avant.
    full.onclick = () => {
        talmudDafFull = !talmudDafFull;
        if (talmudDafFull) { talmudDafZoomBefore = talmudDafZoom; talmudDafZoom = 1; }
        else talmudDafZoom = talmudDafZoomBefore || talmudDafZoom;
        showFull();
        apply();
        frame.scrollTop = 0;
        anchorCenter();
    };
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && talmudDafFull) { e.preventDefault(); full.click(); } });
    showFull();
    talmudDafPinch(frame, sheet, z => { talmudDafZoom = talmudDafClampZoom(z); apply(); });
    // Le téléphone tourné : les lettres suivent la nouvelle largeur.
    if (typeof ResizeObserver === 'function') {
        let width = 0;
        new ResizeObserver(() => { if (sheet.clientWidth !== width) { width = sheet.clientWidth; fit(); } }).observe(sheet);
    }
    frame.appendChild(sheet);
    wrap.appendChild(bar);
    wrap.appendChild(frame);
    requestAnimationFrame(() => {
        if (!wrap.isConnected) return;
        apply();
        anchorCenter();
        talmudDafFonts(() => { if (wrap.isConnected) fit(); });
    });
    return wrap;
}

// --- La page de Vilna (tsourat ha-daf) : reconstruction, quand l'amoud n'a pas de plan ---------------------------------------------------------
// La Guémara au centre, Rachi du côté de la reliure (à droite sur une page a, à gauche sur une page b), Tossafot du côté du bord. Ce qui ne tient pas à côté
// de la Guémara passe dessous, en deux colonnes, comme sur la page imprimée. Mêmes données que la présentation par segments (aucun fichier de plus) ;
// le toucher d'un mot et l'écriture Rachi fonctionnent comme ailleurs. Les pastilles de commentaires ne servent pas ici : tout est déjà sur la page.
const TALMUD_DAF_COMMS = ['rashi', 'tosafot'];

function talmudDafComms() {
    return talmudCommAvailable().filter(c => TALMUD_DAF_COMMS.includes(c.id));
}

function talmudLoadDafComments(id) {
    talmudLoadComm(talmudDafComms(), id);
}

// Les chaînes d'un flux (Guémara, ou passages d'un commentateur) réduites aux tranches de mots [décalage d'amoud, premier mot, fin] : une chaîne entière
// reste telle quelle, une chaîne coupée ne garde que ses mots de la tranche (TalmudCore.dafSlice).
function talmudDafPieces(pages, page, ranges) {
    const out = [];
    ranges.forEach(([d, a, e]) => {
        const flat = [];
        (function walk(x) { if (typeof x === 'string') flat.push(x); else if (x) x.forEach(walk); })(pages[page + d]);
        let off = 0;
        flat.forEach(raw => {
            const n = TalmudCore.dafTokens(raw).length, lo = Math.max(a, off), hi = Math.min(e, off + n);
            if (lo < hi) out.push(lo === off && hi === off + n ? raw : TalmudCore.dafSlice(raw, lo - off, hi - off).join(' '));
            off += n;
        });
    });
    return out;
}

// Une page SANS plan : ce qu'elle affiche de chaque flux ({ G, R, T } : listes de chaînes ; null pour un commentaire pas encore chargé), ou 'pending'.
// Quand une voisine a un plan, les mots que ce plan montre ne sont pas répétés ici, et ceux qu'il laisse à cette page y sont ajoutés (TalmudCore.dafFallback) :
// chaque mot est ainsi affiché une fois et une seule.
function talmudDafFallbackRaws(tr, book, page) {
    const comms = { R: (talmudCommLoaded.rashi || {})[tr.id], T: (talmudCommLoaded.tosafot || {})[tr.id] };
    const near = {};
    for (const d of [-1, 1]) {
        const pg = page + d;
        near[d] = null;
        if (pg < 0 || pg >= tr.amudim) continue;
        const lay = talmudDafLayout(tr, TalmudCore.amoudLabel(tr.start, pg));
        if (lay === 'pending') return 'pending';
        if (!lay) continue;
        const ok = talmudDafPlanLines(tr, book, pg, lay);
        if (ok === undefined) { talmudLoadDafComments(tr.id); return 'pending'; }
        if (ok) near[d] = lay;
    }
    const srcs = { G: book, R: comms.R, T: comms.T };
    const out = {};
    ['G', 'R', 'T'].forEach(s => {
        if (!srcs[s]) { out[s] = null; return; }
        const n = TalmudCore.dafTokens(srcs[s].pages[page] || []).length;
        const ranges = near[-1] || near[1]
            ? TalmudCore.dafFallback(n, near[-1] && near[-1].streams[s], near[1] && near[1].streams[s])
            : [[0, 0, n]];
        out[s] = talmudDafPieces(srcs[s].pages, page, ranges);
    });
    return out;
}

function talmudDafNode(tr, book, page) {
    const label = TalmudCore.amoudLabel(tr.start, page);
    const layout = talmudDafLayout(tr, label);
    if (layout === 'pending') return talmudNode('p', 'tool-small', t('tools.torah_loading'));
    if (layout) {
        const exact = talmudDafExactNode(tr, book, page, layout);
        if (exact) return exact;
    }
    const raws = talmudDafFallbackRaws(tr, book, page);
    if (raws === 'pending') return talmudNode('p', 'tool-small', t('tools.torah_loading'));
    const wrap = talmudNode('div', 'talmud-daf');
    const recto = TalmudCore.amoudLabel(tr.start, page).slice(-1) !== 'b';
    wrap.dataset.side = recto ? 'a' : 'b';
    const comms = talmudDafComms();
    comms.forEach(c => { if (!(talmudCommLoaded[c.id] || {})[tr.id]) talmudLoadDafComments(tr.id); });
    const top = talmudNode('div', 'talmud-daf-top');
    const center = talmudNode('div', 'talmud-daf-center');
    const gem = talmudNode('div', 'talmud-daf-gemara');
    raws.G.forEach(raw => {
        const p = talmudSegment(raw);
        p.classList.add('talmud-daf-seg');
        gem.appendChild(p);
        gem.appendChild(document.createTextNode(' '));
    });
    center.appendChild(gem);
    const side = id => {
        const col = talmudNode('div', 'talmud-daf-col talmud-daf-' + id);
        const comm = comms.find(c => c.id === id);
        const list = raws[id === 'rashi' ? 'R' : 'T'];
        col.paras = comm && list ? list.map(raw => talmudComment(comm, raw)) : [];
        return col;
    };
    const rashi = side('rashi');
    const tosafot = side('tosafot');
    // Rachi à la reliure : à droite sur la page a (la reliure d'un livre hébreu est à droite), à gauche sur la page b. Le conteneur est en rtl : le premier est à droite.
    const first = recto ? rashi : tosafot;
    const last = recto ? tosafot : rashi;
    top.appendChild(first);
    top.appendChild(center);
    top.appendChild(last);
    // Largeurs selon la quantité de texte (comme sur la page imprimée, où la Guémara n'a pas la même place d'un amoud à l'autre) : la surface de chaque bloc
    // est proportionnelle à son nombre de lettres fois la taille de police au carré (15 px la Guémara, 11 px les commentaires) ; le centre garde entre 34 % et 62 %.
    const letters = nodes => nodes.reduce((n, el) => n + TalmudCore.stripMarks(el.textContent).length, 0);
    const gemLetters = letters(Array.from(gem.querySelectorAll('.talmud-daf-seg')));
    const rLetters = letters(rashi.paras), tLetters = letters(tosafot.paras);
    const gemArea = gemLetters * 15 * 15, comArea = (rLetters + tLetters) * 11 * 11;
    if (gemArea && comArea) {
        const mid = Math.min(0.62, Math.max(0.34, gemArea / (gemArea + comArea)));
        const sides = 1 - mid;
        const share = rLetters + tLetters ? Math.min(0.75, Math.max(0.25, rLetters / (rLetters + tLetters))) : 0.5;
        const rW = sides * share, tW = sides * (1 - share);
        const widths = recto ? [rW, mid, tW] : [tW, mid, rW];
        top.style.gridTemplateColumns = widths.map(w => (w * 100).toFixed(1) + 'fr').join(' ');
    }
    const below = talmudNode('div', 'talmud-daf-below');
    const belowFirst = talmudNode('div', 'talmud-daf-col talmud-daf-' + (recto ? 'rashi' : 'tosafot'));
    const belowLast = talmudNode('div', 'talmud-daf-col talmud-daf-' + (recto ? 'tosafot' : 'rashi'));
    below.appendChild(belowFirst);
    below.appendChild(belowLast);
    wrap.appendChild(top);
    wrap.appendChild(below);
    // Remplir les colonnes, puis déplacer sous la Guémara les passages qui dépassent sa hauteur (mesurés une fois la page dans le document).
    const fill = () => {
        [[rashi, recto ? belowFirst : belowLast], [tosafot, recto ? belowLast : belowFirst]].forEach(([col, under]) => {
            col.paras.forEach(p => col.appendChild(p));
            const limit = center.getBoundingClientRect().bottom;   // la colonne ne dépasse pas le bas de la Guémara
            const kids = Array.from(col.children);
            let cut = kids.length;
            for (let i = 0; i < kids.length; i++) {
                if (kids[i].getBoundingClientRect().bottom > limit + 2) { cut = i; break; }
            }
            kids.slice(cut).forEach(p => under.appendChild(p));
        });
        below.hidden = !belowFirst.children.length && !belowLast.children.length;
    };
    wrap.fillDaf = fill;
    requestAnimationFrame(() => { if (wrap.isConnected) fill(); });
    return wrap;
}

// Un traité choisi dans la liste : au marque-page de ce traité s'il y en a un (js/app/saved-texts.js), sinon au premier amoud.
function talmudSelectTractate(id) {
    const mark = typeof savedResume === 'function' ? savedResume('talmud', id) : null;
    talmudOpen(id, mark ? mark.a - 1 : 0);
    if (!mark) talmudScrollTop();
}
// Un daf ou un chapitre choisi dans la liste : c'est le choix final, le panneau « Choisir le passage » se ferme.
function talmudSelectDaf(value) { talmudOpen(talmudState.id, parseInt(value, 10) || 0); readerSheetClose('tool-talmud-nav'); talmudScrollTop(); }
function talmudSelectChapter(value) {
    const tr = TalmudCore.find(talmudIndex, talmudState.id);
    const c = tr && tr.chapters[parseInt(value, 10)];
    if (c) { talmudOpen(tr.id, c.from[0]); readerSheetClose('tool-talmud-nav'); talmudScrollTop(); }
}

function talmudGo(delta) {
    const to = TalmudCore.step(talmudIndex, { id: talmudState.id, page: talmudState.page }, delta);
    if (to) { talmudOpen(to.id, to.page); talmudScrollTop(); }
}

function talmudScrollTop() {
    const screen = toolEl('screen-tool-talmud');
    if (screen && screen.scrollTo) screen.scrollTo({ top: 0, behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches ? 'auto' : 'smooth' });
}


// --- Le dictionnaire au toucher -----------------------------------------------------------------------------

let talmudLookupWord = null;        // le mot touché (tel qu'écrit dans le texte), pour « Ouvrir dans le dictionnaire »
let talmudLookupAbbr = false;       // le mot touché est une abréviation connue : on ouvre l'onglet des abréviations
let talmudLookupHebrew = null;      // le mot touché est expliqué par le dictionnaire hébreu : son mot de base (chaîne vide : forme sans base connue) ; null : fiche de la Guémara

function talmudToggleLookup(checked) {
    talmudState.lookup = checked;
    talmudSavePrefs();
    if (!checked) talmudLookupClose();
}

// La position du curseur sous un point de l'écran : { node, offset } ou null (Firefox : caretPositionFromPoint ; Safari et Chrome : caretRangeFromPoint).
function talmudCaretAt(x, y) {
    if (document.caretPositionFromPoint) {
        const pos = document.caretPositionFromPoint(x, y);
        return pos && pos.offsetNode ? { node: pos.offsetNode, offset: pos.offset } : null;
    }
    if (document.caretRangeFromPoint) {
        const range = document.caretRangeFromPoint(x, y);
        return range ? { node: range.startContainer, offset: range.startOffset } : null;
    }
    return null;
}

// Un mot touché dans le texte de la Guémara ou d'un commentaire (pas un bouton, pas un titre) : { word, range } ou null.
function talmudWordAtPoint(x, y) {
    const caret = talmudCaretAt(x, y);
    if (!caret || caret.node.nodeType !== Node.TEXT_NODE) return null;
    const parent = caret.node.parentElement;
    if (!parent || parent.closest('button') || !parent.closest('.talmud-seg, .talmud-comm, .talmud-xl')) return null;
    const hit = TalmudCore.wordAt(caret.node.data, caret.offset);
    if (!hit) return null;
    const range = document.createRange();
    range.setStart(caret.node, hit.start);
    range.setEnd(caret.node, hit.end);
    return Object.assign({ word: talmudVocalWord(hit.word, parent, range), range }, talmudWordContext(parent, range));
}

// Les deux mots d'avant et les deux d'après le mot touché ({ prev, next }) : ils disent si « ברכות » est un traité (TalmudFallback.tractateOf).
// Sur la page de Vilna, chaque mot a son élément et la suite continue à la ligne suivante du même texte.
function talmudWordContext(parent, range) {
    const own = parent.closest('.talmud-xw');
    if (own) {
        const stream = Array.from(own.closest('.talmud-xl').classList).find(c => /^talmud-xl-/.test(c));
        const all = Array.from(own.closest('.talmud-xl').parentElement.querySelectorAll('.' + stream + ' .talmud-xw'));
        const i = all.indexOf(own);
        return { prev: all.slice(Math.max(0, i - 2), i).map(e => e.textContent), next: all.slice(i + 1, i + 3).map(e => e.textContent) };
    }
    const host = parent.closest('.talmud-seg, .talmud-comm, .talmud-xl');
    const before = document.createRange(), after = document.createRange();
    before.setStart(host, 0);
    before.setEnd(range.startContainer, range.startOffset);
    after.setStart(range.endContainer, range.endOffset);
    after.setEnd(host, host.childNodes.length);
    const words = r => r.toString().split(/[\s\u05BE]+/).filter(w => /[א-ת]/.test(w));
    return { prev: words(before).slice(-2), next: words(after).slice(0, 2) };
}

// Le mot touché avec ses voyelles, même quand la page ne les montre pas : sans elles, אֶת et אַתְּ se confondent.
function talmudVocalWord(word, parent, range) {
    if (/[\u05B0-\u05BB\u05C7]/.test(word)) return word;
    let host = parent;
    while (host && !host.vocalText) host = host.parentElement;
    if (!host) return word;
    const before = document.createRange();
    before.setStart(host, 0);
    before.setEnd(range.startContainer, range.startOffset);
    return TalmudCore.vocalWord(word, host.vocalText, TalmudCore.countWords(before.toString()));
}

// Le mot touché reste marqué tant que la fiche est ouverte : il est entouré d'un <mark class="lookup-word"> (fond doré et trait dessous, css/style.css),
// retiré à la fermeture ; le texte lui-même n'est pas changé (textContent identique). On n'utilise plus l'API CSS.highlights : absente des Safari anciens (version web),
// elle ne s'affichait pas non plus dans l'application. Partagé avec le Tanakh et la Michna (js/app/reader-lookup.js). Un seul mot marqué à la fois dans toute l'application.
let lookupWordMark = null;
function lookupUnmarkWord() {
    const mark = lookupWordMark;
    lookupWordMark = null;
    if (!mark || !mark.parentNode) return;
    const parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    try { parent.normalize(); } catch (e) {}
}
function lookupMarkWord(range) {
    lookupUnmarkWord();
    if (!range) return;
    try {
        const mark = document.createElement('mark');
        mark.className = 'lookup-word';
        range.surroundContents(mark);
        lookupWordMark = mark;
    } catch (e) {}
}
function talmudLookupHighlight(range) { lookupMarkWord(range); }

function talmudTextClick(ev) {
    if (!talmudState.lookup) return;
    if (ev.target.closest && ev.target.closest('button, a, summary')) return;
    const selection = window.getSelection && window.getSelection();
    if (selection && String(selection).length) return;   // une sélection de texte en cours : on ne l'interrompt pas
    lookupUnmarkWord();   // d'abord retirer la marque du mot précédent : le texte retrouve ses nœuds d'origine avant qu'on cherche le mot touché
    const hit = talmudWordAtPoint(ev.clientX, ev.clientY);
    if (hit) talmudLookupOpen(hit.word, hit.range, hit);
}

function talmudLookupCard(entry) {
    const card = talmudNode('article', 'tool-result lex-card');
    const head = talmudNode('div', 'lex-head');
    const he = talmudNode('strong', 'lex-he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    head.appendChild(talmudNode('span', 'lex-tr', entry.tr));
    head.appendChild(talmudNode('span', 'tool-small lex-pos', t('tools.gemara_cat_' + entry.cat)));
    if (typeof gemaraPipBadge === 'function') head.appendChild(gemaraPipBadge(4 - entry.tier, t('tools.gemara_badge_' + entry.tier)));
    card.appendChild(head);
    card.appendChild(talmudNode('p', 'lex-fr', entry.fr.join(', ')));
    if (entry.note) card.appendChild(talmudNode('p', 'tool-small', entry.note));
    return card;
}

function talmudLookupAbbrCard(abbr) {
    const card = talmudNode('article', 'tool-result lex-card');
    const head = talmudNode('div', 'lex-head');
    const he = talmudNode('strong', 'lex-he', abbr.sigle);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    const full = talmudNode('span', 'lex-full', abbr.full);
    full.lang = 'he';
    full.dir = 'rtl';
    head.appendChild(full);
    head.appendChild(talmudNode('span', 'tool-small lex-pos', t('tools.talmud_lookup_abbr') + ' · ' + t('tools.gemara_abbr_cat_' + abbr.cat)));
    card.appendChild(head);
    card.appendChild(talmudNode('p', 'lex-fr', abbr.fr.join(', ')));
    if (abbr.note) card.appendChild(talmudNode('p', 'tool-small', abbr.note));
    return card;
}

// Les fiches d'un mot vocalisé (ou tel qu'il est écrit) : { nodes, main, abbr, hebrew } ou null. `hebrew` : l'entrée du dictionnaire hébreu que le bouton ouvrira
// (null : la Guémara ; '' : aucune).
function talmudLookupCards(word) {
    const common = typeof CommonWords !== 'undefined' ? CommonWords : null;
    const hebrewEntry = w => (common ? LexiconCore.ENTRIES.find(e => e.key === LexiconCore.normalizeHebrew(w) && common.compare(w, e.he) === 'same') : null);
    const found = TalmudCore.lookup(GemaraCore, LexiconCore.normalizeHebrew, word, common, w => { const e = hebrewEntry(w); return !!e && e.occ >= 40; });
    if (!found) return null;
    const main = found.rest || word;   // אַקְּרָא : la fiche et le dictionnaire portent sur קְרָא, précédé de la fiche du préfixe
    const body = document.createDocumentFragment();
    let hebrew = null, none = false;
    if (found.prefix) body.appendChild(readerLookupCard(found.prefix, null));
    found.abbr.forEach(a => body.appendChild(talmudLookupAbbrCard(a)));
    // Pas de fiche propre dans la Guémara (זֶה, יוֹם, הֵם, עָלָיו…) : le sens simple d'abord, celui du dictionnaire hébreu, avant toute expression ou hypothèse.
    const plain = (!found.direct.length || found.doubt) && !found.abbr.length && typeof LexiconCore !== 'undefined'
        ? TalmudCore.plainLookup(typeof MichnaLexicon !== 'undefined' ? MichnaLexicon.lookup : LexiconCore.lookup, typeof LexiconSuffix !== 'undefined' ? w => (LexiconSuffix.analyze(w) || []).map(translationForm).filter(Boolean) : null, main)
        : null;
    // Aucune fiche dans aucun dictionnaire : le secours (abréviations à préfixe, liste des mots qui manquaient, nombres, formes de la Bible).
    const fallback = typeof TalmudFallback !== 'undefined' && !found.prefix && !found.direct.length && !found.abbr.length && !found.guess
        && !(plain && (plain.forms.length || plain.entries.length)) ? TalmudFallback.lookup(main) : null;
    if (fallback) {
        if (fallback.bible) body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_bible')));
        if (fallback.prefix) body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_prefix', { p: fallback.prefix })));
        fallback.abbr.forEach(a => body.appendChild(talmudLookupAbbrCard(a)));
        fallback.entries.forEach(e => body.appendChild(readerLookupCard(e, null)));
        hebrew = fallback.bible ? fallback.entries[0].he : '';
    } else if (plain && (plain.forms.length || plain.entries.length)) {
        if (plain.forms.length) plain.forms.forEach(f => body.appendChild(readerLookupFormCard(f, null)));
        else plain.entries.forEach(e => body.appendChild(readerLookupCard(e, null)));
        hebrew = plain.forms.length ? (plain.forms[0].entry ? plain.forms[0].entry.he : '') : plain.entries[0].he;
    } else if (found.direct.length && found.direct[0].common) {
        found.direct.forEach(e => body.appendChild(e.common ? readerLookupCard(e, null) : talmudLookupCard(e)));
        // Le bouton mène au dictionnaire qui a ce mot, avec ces voyelles : l'hébreu, sinon la Guémara, sinon aucun.
        const he = found.direct[0].he, entry = hebrewEntry(he);
        hebrew = entry ? entry.he : (GemaraCore.ENTRIES.some(e => common.compare(he, e.he) === 'same') ? null : '');
    } else if (found.guess) {
        body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_guess', { roots: found.guess.roots.join(', ') })));
        found.guess.results.forEach(e => body.appendChild(talmudLookupCard(e)));
    } else {
        found.direct.forEach(e => body.appendChild(talmudLookupCard(e)));
        if (found.moreDirect) body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_more', { n: found.moreDirect })));
        if (found.near.length && !found.direct.length && !found.abbr.length) {
            body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_near')));
            found.near.forEach(e => body.appendChild(talmudLookupCard(e)));
        }
        none = !found.direct.length && !found.abbr.length && !found.near.length;
        if (none) body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_none')));
    }
    return { nodes: Array.from(body.childNodes), main, abbr: (found.abbr.length > 0 && found.direct.length === 0) || !!(fallback && fallback.abbr.length), hebrew, none };
}

// Ouvre la fiche du mot touché en bas de l'écran. Tout ce qui s'affiche passe par textContent.
function talmudLookupOpen(word, range, context) {
    if (typeof GemaraCore === 'undefined' || typeof LexiconCore === 'undefined') return;
    // Un mot sans voyelles : ses lectures les plus fréquentes, chacune avec sa fiche (שמש : le soleil d'abord).
    const readings = typeof TalmudLecturesData !== 'undefined' ? TalmudCore.readingsOf(TalmudLecturesData.TEXT, word) : [];
    // Un traité cité par son nom (« בברכות ירושלמי ») : sa fiche seule, à la place du sens du mot.
    const tractate = context && typeof TalmudFallback !== 'undefined' ? TalmudFallback.tractateOf(word, context.prev, context.next) : null;
    const results = tractate
        ? [{ nodes: [readerLookupCard(TalmudFallback.tractateCard(tractate), null)], main: word, abbr: false, hebrew: '', none: false }]
        : (readings.length ? readings : [word]).map(talmudLookupCards).filter(Boolean);
    if (!results.length) return;
    results.sort((a, b) => a.none - b.none);   // une lecture inconnue ne passe pas avant une lecture qui a une fiche
    const first = results[0];
    talmudLookupWord = first.main;
    talmudLookupAbbr = first.abbr;
    talmudLookupHebrew = first.hebrew;
    const sheet = toolEl('tool-talmud-lookup');
    const body = toolEl('tool-talmud-lookup-body');
    toolClear(body);
    toolEl('tool-talmud-lookup-word').textContent = word;
    if (results.length > 1) body.appendChild(talmudNode('p', 'tool-small', t('tools.talmud_lookup_readings')));
    const shown = new Set();
    results.forEach((result, i) => {
        // La lecture la plus fréquente montre tout ce qu'on sait d'elle ; les suivantes, leur première fiche.
        (i ? result.nodes.filter(n => n.tagName === 'ARTICLE').slice(0, 1) : result.nodes).forEach(node => {
            if (shown.has(node.textContent)) return;
            shown.add(node.textContent);
            body.appendChild(node);
        });
    });
    // Sans mot du dictionnaire hébreu à ouvrir (une forme à suffixe dont la base est inconnue), le bouton n'a pas de destination.
    const openBtn = sheet.querySelector('.action-btn-wide');
    if (openBtn) openBtn.hidden = talmudLookupHebrew === '';
    motionEnter(sheet);
    sheet.hidden = false;
    sheet.scrollTop = 0;
    const screen = toolEl('screen-tool-talmud');
    screen.classList.add('talmud-lookup-open');
    talmudKeepVisible(range, screen, sheet);
    talmudLookupHighlight(range);
}

// Le mot touché ne doit pas disparaître derrière la fiche : si elle le recouvre, l'écran défile juste assez pour le remonter au-dessus.
function talmudKeepVisible(range, screen, sheet) {
    if (!range) return;
    const rect = range.getBoundingClientRect();
    const limit = window.innerHeight - sheet.offsetHeight - 16;
    if (rect.bottom > limit) screen.scrollTop += rect.bottom - limit + 24;
}

function talmudLookupClose() {
    const sheet = toolEl('tool-talmud-lookup');
    if (sheet && !sheet.hidden) motionLeave(sheet, () => { sheet.hidden = true; });
    const screen = toolEl('screen-tool-talmud');
    if (screen) screen.classList.remove('talmud-lookup-open');
    talmudLookupWord = null;
    talmudLookupHighlight(null);
}

// « Ouvrir dans le dictionnaire » : l'écran complet, déjà sur ce mot (ou son abréviation) ; « Retour » ramène ici.
function talmudLookupOpenDictionary() {
    const word = talmudLookupWord;
    if (!word) return;
    const hebrew = talmudLookupHebrew;
    const tab = talmudLookupAbbr ? 'abbr' : 'words';
    talmudLookupClose();
    // Un mot expliqué par le dictionnaire hébreu : l'écran « Hébreu », déjà sur ce mot (comme dans la Michna) ; sinon le dictionnaire de la Guémara.
    if (hebrew) {
        openTool('lexicon', 'screen-tool-talmud');
        toolLexiconSearch(hebrew);
        return;
    }
    openTool('gemara', 'screen-tool-talmud');
    toolGemaraShow(tab, word);
}

// Installé une fois, quand l'écran existe : le toucher sur le texte et la touche Échap.
(function () {
    const box = document.getElementById('tool-talmud-text');
    if (box) box.addEventListener('click', talmudTextClick);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') talmudLookupClose(); });
})();
