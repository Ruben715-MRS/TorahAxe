// =========================================================================
// === MICHNA (les 63 traités et leurs commentateurs, écran de l'Atelier) ===
// =========================================================================
// La Michna en hébreu vocalisé, traité par traité et chapitre par chapitre, une michna par bloc numérotée en lettres. Hébreu seul. Les données :
// data/michna/ (scripts/build_michna.js, règles pures dans js/michnaCore.js). Chaque traité est chargé à son ouverture, une seule fois.
// Même organisation que le Tanakh (js/app/tanakh.js) : le panneau repliable « Commentateurs » liste les exégètes du registre MICHNA_COMMENTATORS,
// une case chacun, plusieurs à la fois, chacun sous la michna avec sa couleur ; un exégète qui ne couvre pas le traité est grisé. Une pastille « 💬 n »
// à côté du numéro de chaque michna commentée ouvre ses commentaires, même quand leur case n'est pas cochée (data/michna/counts-<traité>.json :
// quels exégètes commentent la michna). Aujourd'hui : Rambam, Rash de Sens (Zeraïm et Taharot), Bartenura, Melekhet Shelomoh, Tosafot Yom Tov, Gra (Taharot
// et Avot) et Tiferet Israël (Yachin). Pour en ajouter un : une entrée du registre, ses fichiers data/michna/<préfixe><traité>.json et son id dans `comm`
// de index.json (scripts/build_michna.js).
// Le toucher d'un mot de la michna : sa fiche du dictionnaire hébreu s'ouvre en bas de l'écran (js/app/reader-lookup.js, case « Dictionnaire au toucher » du panneau « Affichage »).
// « À la ligne » (réglage Paragraphes / À la ligne) : le texte de la michna passe à la ligne après chaque ponctuation, pour l'apprendre par cœur.
// « Sans voyelles » s'applique à la Michna et aux commentaires. Tout le texte passe par des nœuds texte ; la police est celle des Réglages (--torah-font).
// Le choix (traité, chapitre, commentateurs cochés, résumé, voyelles) est gardé dans localStorage, sans jamais bloquer si le stockage est refusé.
// La traduction française (case « Traduction française », data/michna/fr-<traité>.json, scripts/build_michna_fr.js) : Moïse Schwab, Le Talmud de Jérusalem, domaine public.
// Une ligne de français sous l'hébreu de chaque michna : Schwab (Rivon Krygier pour Avot, CC-BY-NC), complétés par les traductions de TorahAxe. Chargée une fois par traité, comme les commentaires.
// Les résumés (case « Résumé », data/michna/resume.json) : texte écrit pour l'application, en français, à relire par une personne compétente.

const MICHNA_KEY = 'michnaPrefs';
// Le registre des commentateurs, dans l'ordre chronologique d'affichage. `name` : nom français ; `he` : nom hébreu (étiquette) ; `file` : préfixe des
// fichiers ; `source` : la clé i18n de sa mention de source ; `color` : la couleur de sa bordure.
const MICHNA_COMMENTATORS = [
    { id: 'rambam', name: tx('Rambam'), he: 'רמב״ם', file: 'rambam-', source: 'tools.michna_src_rambam', color: '#2a7d9c' },
    { id: 'rash', name: tx('Rash de Sens'), he: 'ר״ש משאנץ', file: 'rash-', source: 'tools.michna_src_rash', color: '#8e5aa8' },
    { id: 'bartenura', name: tx('Bartenura'), he: 'ברטנורא', file: 'bartenura-', source: 'tools.michna_src_bartenura', color: '#8a6d3b' },
    { id: 'melekhet', name: tx('Melekhet Shelomoh'), he: 'מלאכת שלמה', file: 'melekhet-', source: 'tools.michna_src_melekhet', color: '#c0504d' },
    { id: 'tosafot-yom-tov', name: tx('Tosafot Yom Tov'), he: 'תוספות יום טוב', file: 'tyt-', source: 'tools.michna_src_tyt', color: '#2f8f83' },
    { id: 'gra', name: tx('Gaon de Vilna (Gra)'), he: 'הגר״א', file: 'gra-', source: 'tools.michna_src_gra', color: '#5b8c2a' },
    { id: 'tiferet-yisrael', name: tx('Tiferet Israël (Yachin)'), he: 'תפארת ישראל', file: 'tiferet-', source: 'tools.michna_src_tiferet', color: '#3d6fb4' }
];

let michnaIndex = null;
const michnaLoaded = {};        // traité -> data/michna/<traité>.json
const michnaCommLoaded = {};    // commentateur -> traité -> { chapters } : commentaire chargé
const michnaCommPending = {};   // « commentateur/traité » -> promesse en cours, pour ne charger qu'une fois
const michnaFr = {};            // traité -> data/michna/fr-<traité>.json : { chapters } ; false : ce traité n'a pas de traduction (fichier absent)
const michnaFrPending = {};     // traité -> promesse en cours, pour ne charger qu'une fois
const michnaCounts = {};        // traité -> counts-<traité>.json : { order, chapters[c][i] = masque }
let michnaState = { id: 'berakhot', chapter: 1, vowels: 'full', layout: 'paragraph', summary: true, fr: true, comm: { bartenura: true }, seen: {} };   // seen : { id: true } lus dans le panneau des commentaires (leur source se mentionne)
let michnaResume = null;        // data/michna/resume.json (une phrase par ordre, par traité et par chapitre) ; null tant qu'il n'est pas chargé ou s'il manque

function michnaLoadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(MICHNA_KEY) || 'null');
        if (p && typeof p === 'object') {
            if (typeof p.id === 'string') michnaState.id = p.id;
            if (Number.isInteger(p.chapter) && p.chapter > 0) michnaState.chapter = p.chapter;
            if (p.vowels === 'consonants') michnaState.vowels = 'consonants';
            if (p.layout === 'lines') michnaState.layout = 'lines';
            if (typeof p.summary === 'boolean') michnaState.summary = p.summary;
            if (typeof p.fr === 'boolean') michnaState.fr = p.fr;
            if (p.comm && typeof p.comm === 'object') michnaState.comm = p.comm;
            else if (typeof p.bart === 'boolean') michnaState.comm = { bartenura: p.bart };   // l'ancien choix « Avec Bartenura / Michna seule »
        }
    } catch (e) {}
}

function michnaSavePrefs() {
    try { localStorage.setItem(MICHNA_KEY, JSON.stringify({ id: michnaState.id, chapter: michnaState.chapter, vowels: michnaState.vowels, layout: michnaState.layout, summary: michnaState.summary, fr: michnaState.fr, comm: michnaState.comm })); } catch (e) {}
}

function toolMichnaInit() {
    if (typeof packOffer === 'function') packOffer('tool-michna-msg', 'michna');
    autoScrollClose('michna');
    readerSheetCloseAll('screen-tool-michna');
    readerLookupClose('michna');
    const msg = toolEl('tool-michna-msg');
    if (michnaIndex) { michnaRender(); return; }
    michnaLoadPrefs();
    msg.textContent = t('tools.torah_loading');
    fetch('data/michna/index.json')
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => {
            michnaIndex = json;
            if (!MichnaCore.find(json, michnaState.id)) michnaState = Object.assign(michnaState, { id: 'berakhot', chapter: 1 });
            msg.textContent = '';
            michnaRender();
            michnaLoadResume();
            michnaLoadCounts(michnaState.id);
            michnaLoadComments(michnaState.id);
            michnaLoadFr(michnaState.id);
        })
        .catch(() => { msg.textContent = t('tools.torah_error'); });
}

// Les résumés (case « Résumé ») : une phrase par ordre, par traité et par chapitre, dans data/michna/resume.json. Chargés une fois ;
// sans le fichier, rien ne s'affiche et le reste de l'écran fonctionne.
function michnaLoadResume() {
    if (michnaResume) return;
    fetch('data/michna/resume.json')
        .then(res => { if (!res.ok) throw new Error('resume HTTP ' + res.status); return res.json(); })
        .then(data => { michnaResume = data; michnaRenderSummary(); })
        .catch(() => { /* pas de résumé */ });
}

function michnaRenderSummary() {
    const box = toolEl('tool-michna-summary');
    toolClear(box);
    toolEl('tool-michna-summary-on').checked = !!michnaState.summary;
    const s = michnaState.summary && michnaIndex ? MichnaCore.summaryOf(michnaResume, michnaIndex, michnaState.id, michnaState.chapter) : null;
    const tr = michnaIndex ? MichnaCore.find(michnaIndex, michnaState.id) : null;
    const lines = s ? [
        [t('tools.michna_summary_seder', { name: tr.sederFr }), s.seder],
        [t('tools.michna_summary_book', { name: tr.fr }), s.book],
        [tx('{name} :', { name: t('tools.michna_chapter_n', { n: michnaState.chapter }) }), s.chapter]
    ].filter(l => l[1]) : [];
    box.hidden = !lines.length;
    if (!lines.length) return;
    // Replié sur une ligne au-dessus du texte : la phrase du chapitre ; dépliée, celles du traité et de l'ordre dessous.
    const row = ([label, text], tag, cls) => {
        const el = michnaNode(tag, cls);
        el.appendChild(michnaNode('strong', '', label + ' '));
        el.appendChild(michnaNode('span', 'tool-small', text));
        return el;
    };
    const ordered = lines.slice().reverse();
    box.appendChild(row(ordered[0], 'summary', ''));
    ordered.slice(1).forEach(line => box.appendChild(row(line, 'div', 'tanakh-cycle-row')));
    box.open = michnaSummaryOpen;
    box.ontoggle = () => { michnaSummaryOpen = box.open; };
}
let michnaSummaryOpen = false;

function michnaToggleSummary(checked) {
    michnaState.summary = checked;
    michnaSavePrefs();
    michnaRenderSummary();
}

// Ouvre un traité (chargé une fois) à un chapitre, puis redessine.
function michnaOpen(id, chapter) {
    const tr = MichnaCore.find(michnaIndex, id);
    if (!tr) return;
    michnaState.id = id;
    michnaState.chapter = Math.min(Math.max(1, chapter || 1), tr.chapters);
    michnaSavePrefs();
    michnaRender();
    michnaLoadCounts(id);
    michnaLoadComments(id);
    michnaLoadFr(id);
}

function michnaBook(id) {
    if (michnaLoaded[id]) return Promise.resolve(michnaLoaded[id]);
    return fetch('data/michna/' + id + '.json')
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(book => { michnaLoaded[id] = book; return book; });
}

// Charge (une fois) la traduction française du traité `id` si la case est cochée ; puis réaffiche si on est toujours sur ce traité.
// Un fichier absent (404) veut dire que le traité n'a pas de traduction : on le retient pour le dire à l'écran. Toute autre erreur laisse l'écran sans traduction, sans bloquer.
function michnaLoadFr(id) {
    if (!michnaState.fr || id in michnaFr || michnaFrPending[id]) return;
    // Une autre langue que le français : data/<langue>/michna/ ; l'écran garde les noms « fr » pour « la traduction ».
    michnaFrPending[id] = fetch(UI_LANG === LanguageCore.BASE ? 'data/michna/fr-' + id + '.json' : LanguageCore.textPath(UI_LANG, 'michna/' + id + '.json'))
        .then(res => {
            if (res.status === 404) return false;
            if (!res.ok) throw new Error('fr HTTP ' + res.status);
            return res.json();
        })
        .then(data => { michnaFr[id] = data; if (michnaState.id === id) michnaRender(); })
        .catch(() => { /* pas de traduction pour l'instant ; un prochain affichage réessaie */ })
        .finally(() => { delete michnaFrPending[id]; });
}

// La ligne « pas de traduction » : du français, donc de gauche à droite dans l'écran hébreu.
function michnaFrNote(key) {
    const p = michnaNode('p', 'tool-small michna-fr-none', t(key));
    p.lang = UI_LANG;
    p.dir = 'ltr';
    return p;
}

function michnaToggleFr(checked) {
    michnaState.fr = checked;
    michnaSavePrefs();
    michnaRender();
    if (checked) michnaLoadFr(michnaState.id);
}

function michnaNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

function michnaChips(box, items, current, onPick) {
    toolClear(box);
    items.forEach(([key, label, content]) => {
        const b = michnaNode('button', 'tool-history-chip');
        readerOptionLabel(b, label, content);
        b.type = 'button';
        b.setAttribute('aria-pressed', key === current ? 'true' : 'false');
        b.onclick = () => onPick(key);
        box.appendChild(b);
    });
}

// --- Les commentateurs --------------------------------------------------------------------------------

// Les commentateurs du registre qui couvrent le traité ouvert : l'index déclare leurs fichiers.
function michnaCommAvailable() {
    const tr = michnaIndex ? MichnaCore.find(michnaIndex, michnaState.id) : null;
    return MICHNA_COMMENTATORS.filter(c => tr && tr.comm.includes(c.id));
}

// Les commentateurs cochés qui couvrent le traité ouvert : ceux qu'on affiche.
function michnaCommActive() {
    return michnaCommAvailable().filter(c => michnaState.comm[c.id]);
}

// Les exégètes dont un commentaire a été à l'écran, donc dont la source se mentionne : les cochés, et ceux qu'on a lus dans le panneau des commentaires.
function michnaCommSources() {
    return michnaCommAvailable().filter(c => michnaState.comm[c.id] || (michnaState.seen[c.id] && (michnaCommLoaded[c.id] || {})[michnaState.id]));
}

// Charge les commentaires de ces exégètes pour le traité `id` (une fois chacun) ; puis réaffiche si on est toujours sur ce traité.
function michnaLoadComm(list, id) {
    if (michnaState.id !== id) return;
    const msg = toolEl('tool-michna-msg');
    list.forEach(comm => {
        const loaded = michnaCommLoaded[comm.id] || (michnaCommLoaded[comm.id] = {});
        const key = comm.id + '/' + id;
        if (loaded[id] || michnaCommPending[key]) return;
        msg.textContent = t('tools.torah_loading');
        michnaCommPending[key] = fetch('data/michna/' + comm.file + id + '.json')
            .then(res => { if (!res.ok) throw new Error(comm.id + ' HTTP ' + res.status); return res.json(); })
            .then(data => {
                loaded[id] = data;
                msg.textContent = '';
                if (michnaState.id === id) michnaRender();
            })
            .catch(e => packShowError(msg, e, t('tools.tanakh_comm_error', { name: comm.name }), michnaRender))
            .finally(() => { delete michnaCommPending[key]; });
    });
}

// Charge les commentaires cochés du traité.
function michnaLoadComments(id) {
    michnaLoadComm(michnaCommActive(), id);
}

// Charge (une fois) les masques de pastilles du traité, s'il a des commentateurs ; puis réaffiche. Sans ce fichier, le traité s'affiche sans pastilles.
function michnaLoadCounts(id) {
    if (michnaCounts[id] || !michnaCommAvailable().length) return;
    fetch('data/michna/counts-' + id + '.json')
        .then(res => { if (!res.ok) throw new Error('counts HTTP ' + res.status); return res.json(); })
        .then(counts => {
            michnaCounts[id] = counts;
            if (michnaState.id === id) michnaRender();
        })
        .catch(() => { /* pas de pastilles */ });
}

// Les commentateurs du registre qui commentent la michna (chapitre `c`, michna `i`, depuis 0), selon le masque du traité.
function michnaMishnaComms(c, i) {
    const counts = michnaCounts[michnaState.id];
    const mask = counts && counts.chapters[c] ? counts.chapters[c][i] : 0;
    if (!mask) return [];
    const available = michnaCommAvailable();
    return MichnaCore.maskIds(counts.order, mask).map(id => available.find(x => x.id === id)).filter(Boolean);
}

// La pastille « 💬 n » d'une michna : touchée, elle ouvre le panneau des commentaires de la michna (un onglet par commentateur, cochés ou non).
function michnaBadge(c, i, list) {
    const key = c + ':' + i;
    const names = list.map(x => x.name).join(', ');
    const btn = michnaNode('button', 'tanakh-comm-badge', '💬 ' + list.length);
    btn.type = 'button';
    btn.dataset.badge = key;
    btn.title = names;
    btn.setAttribute('aria-label', t(list.length === 1 ? 'tools.michna_comm_count_one' : 'tools.michna_comm_count', { n: list.length, names }));
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.onclick = () => michnaOpenComments(c, i, btn);
    return btn;
}

// --- Le panneau des commentaires d'une michna (js/app/reader-sheet.js) -----------------------------------------------------------------------
let michnaCommSheet = null;   // { id, chapter, c, i, comm } : la michna dont le panneau montre les commentaires ; null : panneau fermé

// Les michnayot commentées du chapitre affiché, dans l'ordre.
function michnaCommPlaces() {
    const book = michnaLoaded[michnaState.id];
    const c = michnaState.chapter - 1;
    const out = [];
    if (!book) return out;
    (book.chapters[c] || []).forEach((_, i) => { if (michnaMishnaComms(c, i).length) out.push(i); });
    return out;
}

function michnaOpenComments(c, i, opener) {
    const list = michnaMishnaComms(c, i);
    if (!list.length) return;
    const was = michnaCommSheet && list.find(x => x.id === michnaCommSheet.comm);
    michnaCommSheet = { id: michnaState.id, chapter: michnaState.chapter, c, i, comm: (was || list.find(x => michnaState.comm[x.id]) || list[0]).id };
    michnaRenderCommSheet();
    readerSheetOpen('tool-michna-comments', opener);
    readerCommSheetShow(toolEl('tool-michna-text').querySelector('[data-mishna="' + c + ':' + i + '"]'));
}

function michnaRenderCommSheet() {
    const at = michnaCommSheet;
    if (!at) return;
    const here = at.id === michnaState.id && at.chapter === michnaState.chapter;
    const list = here ? michnaMishnaComms(at.c, at.i) : [];
    const places = list.length ? michnaCommPlaces() : [];
    const k = places.indexOf(at.i);
    if (k < 0) { readerSheetClose('tool-michna-comments'); return; }
    const comm = list.find(x => x.id === at.comm) || list[0];
    at.comm = comm.id;
    const data = (michnaCommLoaded[comm.id] || {})[michnaState.id];
    if (!data) michnaLoadComm([comm], michnaState.id);   // l'écran se refait tout seul à son arrivée
    else if (!michnaState.seen[comm.id]) { michnaState.seen[comm.id] = true; michnaRenderSource(); }
    const tr = MichnaCore.find(michnaIndex, michnaState.id);
    const place = t('tools.reader_mishna_place', { tractate: tr.fr, chapter: michnaState.chapter, n: at.i + 1 });
    const go = i => (i === undefined ? null : () => michnaOpenComments(at.c, i));
    readerCommSheetRender('tool-michna-comments', {
        title: t(list.length === 1 ? 'tools.reader_comm_heading_one' : 'tools.reader_comm_heading', { place, n: list.length }),
        comms: list,
        current: comm.id,
        onPick: id => { at.comm = id; michnaRenderCommSheet(); },
        body: data ? ((data.chapters[at.c] || [])[at.i] || []).map(raw => michnaComment(comm, raw)) : null,
        prev: go(places[k - 1]),
        next: go(places[k + 1])
    });
}

readerSheetOnClose['tool-michna-comments'] = () => {
    const at = michnaCommSheet;
    michnaCommSheet = null;
    readerCommSheetUnmark();
    const block = at ? toolEl('tool-michna-text').querySelector('[data-mishna="' + at.c + ':' + at.i + '"]') : null;
    const badge = block && block.querySelector('[data-badge]');
    readerRestoreFocus(badge);
};

function michnaToggleComm(id, checked) {
    michnaState.comm[id] = checked;
    michnaSavePrefs();
    michnaRender();
    if (checked) michnaLoadComments(michnaState.id);
}

// Le panneau « Commentateurs » : une case par exégète du registre, construites une fois (le focus du clavier ne se perd pas à chaque affichage).
// Un exégète qui ne couvre pas le traité est grisé, sa case gardée.
function michnaRenderCommPanel() {
    const panel = toolEl('tool-michna-comm');
    const list = toolEl('tool-michna-comm-list');
    const available = michnaCommAvailable();
    panel.hidden = available.length === 0;
    if (!list.children.length) {
        MICHNA_COMMENTATORS.forEach(comm => {
            const label = michnaNode('label', 'dict-toggle tanakh-comm-item');
            label.dataset.comm = comm.id;
            label.style.setProperty('--comm-color', comm.color);
            const box = michnaNode('input');
            box.type = 'checkbox';
            box.id = 'tool-michna-comm-' + comm.id;
            box.onchange = () => michnaToggleComm(comm.id, box.checked);
            label.appendChild(box);
            label.appendChild(michnaNode('span', '', ' ' + comm.name + ' '));
            const he = michnaNode('span', 'tanakh-comm-he', comm.he);
            he.lang = 'he';
            he.dir = 'rtl';
            label.appendChild(he);
            list.appendChild(label);
        });
    }
    MICHNA_COMMENTATORS.forEach(comm => {
        const box = toolEl('tool-michna-comm-' + comm.id);
        box.checked = !!michnaState.comm[comm.id];
        box.disabled = !available.includes(comm);
    });
    RashiScript.mount(toolEl('tool-michna-rashiscript'), michnaRender, available.map(c => c.id));
    readerCommSummary('tool-michna', michnaCommActive());
}

// Un passage de commentaire : <b> le mot commenté, <i> une citation, <small> une variante. Le texte ne passe jamais par du HTML brut.
function michnaComment(comm, raw) {
    const p = michnaNode('p', 'tanakh-comm michna-comm tanakh-comm-' + comm.id);
    p.style.setProperty('--comm-color', comm.color);
    p.lang = 'he';
    p.dir = 'rtl';
    const script = RashiScript.mark(p, comm.id);   // écriture Rachi (réglage partagé : js/app/rashi-script.js)
    MichnaCore.parseComment(raw).forEach(part => {
        const text = script ? RashiScript.text(part.s, michnaState.vowels) : michnaVow(part.s);
        if (part.k) p.appendChild(michnaNode(part.k, '', text));
        else p.appendChild(document.createTextNode(text));
    });
    return p;
}

// L'étiquette du nom hébreu de l'exégète, en tête de son premier commentaire de la michna.
function michnaCommTag(comm, p) {
    const tag = michnaNode('span', 'tanakh-comm-tag', comm.he);
    tag.lang = 'he';
    p.insertBefore(document.createTextNode(' '), p.firstChild);
    p.insertBefore(tag, p.firstChild);
}

// Les commentaires de la michna (chapitre `c`, michna `i`, depuis 0) sous son texte : ceux dont la case est cochée, seulement ceux dont le traité est chargé
// et qui ont quelque chose à dire ici. L'étiquette de nom n'est utile qu'à partir de deux exégètes. Les autres se lisent dans le panneau (pastille).
function michnaCommParagraphs(c, i) {
    const blocks = michnaCommActive()
        .filter(x => (michnaCommLoaded[x.id] || {})[michnaState.id])
        .map(x => [x, ((michnaCommLoaded[x.id][michnaState.id].chapters[c] || [])[i] || []).map(raw => michnaComment(x, raw))])
        .filter(([, list]) => list.length);
    const out = [];
    blocks.forEach(([comm, list]) => {
        if (blocks.length > 1) michnaCommTag(comm, list[0]);
        list.forEach(p => out.push(p));
    });
    return out;
}

// --- L'écran ------------------------------------------------------------------------------------------

// « Situer dans la chronologie » : l'époque des maîtres de ce texte (une seule fois par ouverture de l'écran).
function michnaChrono() {
    const box = toolEl('tool-michna-chrono');
    if (!box || box.firstChild || typeof chrAddTargetButton !== 'function' || typeof ChronologieCore === 'undefined') return;
    // L'écran peut se réafficher avant que la frise soit chargée : on revérifie au moment d'ajouter, sinon le bouton vient en double.
    chrAddTargetButton(box, model => ChronologieCore.forText(model, 'michna'), 'screen-tool-michna', () => !box.firstChild);
}

function michnaRender() {
    michnaChrono();
    if (!michnaIndex) return;
    const tr = MichnaCore.find(michnaIndex, michnaState.id);
    if (typeof scPinSlot === 'function') scPinSlot(toolEl('tool-michna-pin'), tr ? { k: 'michna:t:' + tr.id, fr: tr.fr, he: tr.he } : null);
    // Les six ordres : un bouton chacun, qui ouvre son premier traité.
    // Les six ordres : la même bande segmentée que les autres écrans (deux rangées de trois).
    toolTabs(toolEl('tool-michna-sedarim'), michnaIndex.sedarim.map(s => ({ id: s.id, label: s.fr })), tr.seder,
        id => { const s = michnaIndex.sedarim.find(x => x.id === id); michnaOpen(s.tractates[0].id, 1); });
    // Les traités de l'ordre choisi, et les chapitres du traité choisi.
    const sel = toolEl('tool-michna-tractate');
    toolClear(sel);
    const seder = michnaIndex.sedarim.find(s => s.id === tr.seder);
    seder.tractates.forEach(x => {
        const o = michnaNode('option', '', x.he + ' · ' + x.fr);
        o.value = x.id;
        o.selected = x.id === tr.id;
        sel.appendChild(o);
    });
    const chap = toolEl('tool-michna-chapter');
    toolClear(chap);
    for (let c = 1; c <= tr.chapters; c++) {
        const o = michnaNode('option', '', t('tools.michna_chapter_n', { n: c }) + ' · ' + MichnaCore.hebrewNumber(c));
        o.value = String(c);
        o.selected = c === michnaState.chapter;
        chap.appendChild(o);
    }
    const prev = MichnaCore.step(michnaIndex, { id: tr.id, chapter: michnaState.chapter }, -1);
    const next = MichnaCore.step(michnaIndex, { id: tr.id, chapter: michnaState.chapter }, 1);
    ['tool-michna-prev', 'tool-michna-prev2'].forEach(id => { toolEl(id).disabled = !prev; });
    ['tool-michna-next', 'tool-michna-next2'].forEach(id => { toolEl(id).disabled = !next; });
    toolEl('tool-michna-nav-label').textContent = '↑ ' + tr.he + ' ' + MichnaCore.hebrewNumber(michnaState.chapter);

    michnaChips(toolEl('tool-michna-vowels'), [['full', t('tools.tanakh_vowels_full'), readerVowelSample('מֵאֵימָתַי', t('tools.reader_vowels_vowels'))], ['consonants', t('tools.tanakh_vowels_consonants'), readerVowelSample('מאימתי', t('tools.reader_vowels_none'))]], michnaState.vowels,
        key => { michnaState.vowels = key; michnaSavePrefs(); michnaRender(); });
    michnaChips(toolEl('tool-michna-layout'), [['paragraph', t('tools.michna_layout_paragraph')], ['lines', t('tools.michna_layout_lines')]], michnaState.layout,
        key => { michnaState.layout = key; michnaSavePrefs(); michnaRender(); });
    toolEl('tool-michna-fr-on').checked = !!michnaState.fr;
    michnaRenderCommPanel();
    michnaRenderSummary();
    michnaRenderText(tr);
    readerHeadSet('tool-michna', tr.fr + ' ' + michnaState.chapter, tr.he + ' ' + MichnaCore.hebrewNumber(michnaState.chapter) + ' · ' + tr.sederFr);
    // Le bandeau « Reprendre » de l'onglet Étude (js/app/home.js) ramène ici.
    if (typeof homeStudyMark === 'function') homeStudyMark({ tool: 'michna', title: tr.fr + ' ' + michnaState.chapter, he: tr.he, ratio: michnaState.chapter / (tr.chapters || 1), ref: { id: tr.id, chapter: michnaState.chapter } });
    michnaRenderSource();
}

function michnaRenderSource() {
    const frData = michnaState.fr ? michnaFr[michnaState.id] : null;
    // La source publiée du traité, puis les michnayot du chapitre qu'elle ne traduit pas et que TorahAxe a traduites (champ `own`) ; si tout le chapitre est de TorahAxe, elle seule.
    let frSource = [];
    if (frData) {
        const own = (frData.own || []).map(ref => ref.split('.')).filter(([c]) => Number(c) === michnaState.chapter).map(([, m]) => m);
        const shown = (frData.chapters[michnaState.chapter - 1] || []).filter(Boolean).length;
        if (frData.by === 'torahaxe' || (own.length && own.length === shown)) frSource = [t('tools.michna_src_fr_torahaxe')];
        else {
            frSource = [t(frData.by === 'rivon' ? 'tools.michna_src_fr_rivon' : 'tools.michna_src_fr')];
            if (own.length) frSource.push(t('tools.michna_src_fr_own', { list: own.join(', ') }));
        }
    }
    toolEl('tool-michna-source').textContent = [t('tools.michna_source')].concat(frSource, michnaCommSources().map(c => t(c.source))).join(' ');
}

function michnaVow(text) {
    return michnaState.vowels === 'full' ? text : MichnaCore.stripMarks(text);
}

// « Marquer comme lu » sous la seconde michna de la Michna Yomit d'aujourd'hui, ou null.
function michnaYomiButton(id, chapter, mishna) {
    if (typeof studyReadButton !== 'function' || typeof MishnaYomiCore === 'undefined') return null;
    const fixed = homeDay().fixed;
    const today = MishnaYomiCore.forFixed(fixed);
    const last = today && today.second;
    return last && last.id === id && last.chapter === chapter && last.mishna === mishna ? studyReadButton('mishna', fixed) : null;
}

function michnaRenderText(tr) {
    const box = toolEl('tool-michna-text');
    const msg = toolEl('tool-michna-msg');
    const wanted = { id: tr.id, chapter: michnaState.chapter };
    const stale = () => michnaState.id !== wanted.id || michnaState.chapter !== wanted.chapter;
    if (!michnaLoaded[tr.id]) { msg.textContent = t('tools.torah_loading'); toolClear(box); }
    michnaBook(tr.id).then(book => {
        if (stale()) return;
        if (msg.textContent === t('tools.torah_loading') && !Object.keys(michnaCommPending).length) msg.textContent = '';
        // Le focus du clavier reste sur la pastille touchée quand le texte est reconstruit.
        const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.badge : null;
        toolClear(box);
        const title = michnaNode('h3', 'tanakh-chapter-title', tr.he + ' · ' + t('tools.michna_chapter_n', { n: michnaState.chapter }));
        title.lang = 'he';
        box.appendChild(title);
        const c = michnaState.chapter - 1;
        // La traduction française : sous l'hébreu de chaque michna ; si le traité ou le chapitre n'en a pas, une ligne le dit (rien tant que le fichier n'est pas arrivé).
        const fr = michnaState.fr ? michnaFr[tr.id] : null;
        if (fr === false) box.appendChild(michnaFrNote('tools.michna_fr_none'));
        else if (fr && !MichnaCore.hasFrench(fr, c)) box.appendChild(michnaFrNote('tools.michna_fr_none_chapter'));
        (book.chapters[c] || []).forEach((text, i) => {
            const block = michnaNode('div', 'tanakh-block michna-block');
            block.dataset.mishna = c + ':' + i;
            if (michnaCommSheet && michnaCommSheet.c === c && michnaCommSheet.i === i) block.classList.add('reader-comm-current');
            const p = michnaNode('p', 'tanakh-verse michna-mishna');
            p.lang = 'he';
            const num = michnaNode('span', 'tanakh-num', MichnaCore.hebrewNumber(i + 1));
            // « À la ligne » : une ligne par segment (après chaque point, virgule ou deux-points) ; le numéro, la pastille et le repère Talmud restent sur la première et la dernière ligne.
            let last = p;
            if (michnaState.layout === 'lines') {
                p.classList.add('michna-lines');
                MichnaCore.splitLines(michnaVow(text)).forEach((line, n) => {
                    const row = michnaNode('span', 'michna-line');
                    if (n === 0) row.appendChild(num);
                    row.appendChild(document.createTextNode((n === 0 ? ' ' : '') + line));
                    p.appendChild(row);
                    last = row;
                });
            } else {
                p.appendChild(num);
                p.appendChild(document.createTextNode(' ' + michnaVow(text)));
            }
            const inMishna = michnaMishnaComms(c, i);
            if (inMishna.length) last.appendChild(michnaBadge(c, i, inMishna));
            const toTalmud = michnaTalmudChip(c, i);
            if (toTalmud) last.appendChild(toTalmud);
            block.appendChild(p);
            const french = fr ? MichnaCore.frenchOf(fr, c, i) : '';
            if (french) {
                const f = michnaNode('p', 'tanakh-fr michna-fr', french);
                f.lang = UI_LANG;
                f.dir = 'ltr';
                block.appendChild(f);
            }
            michnaCommParagraphs(c, i).forEach(x => block.appendChild(x));
            box.appendChild(block);
            const read = michnaYomiButton(tr.id, c + 1, i + 1);
            if (read) box.appendChild(read);
        });
        if (focused) {
            const again = box.querySelector('[data-badge="' + focused + '"]');
            if (again) again.focus();
        }
        if (typeof savedTextsDecorate === 'function') savedTextsDecorate('michna');   // marque-page doré, étoiles (js/app/saved-texts.js)
        // Venu d'un repère du Talmud : la michna citée défile à l'écran et clignote un instant.
        if (michnaScrollTarget) {
            const target = box.querySelectorAll('.michna-block')[michnaScrollTarget - 1];
            michnaScrollTarget = 0;
            if (target) {
                target.classList.add('is-flash');
                setTimeout(() => target.classList.remove('is-flash'), 1600);
                if (target.scrollIntoView) target.scrollIntoView({ block: 'center', behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches ? 'auto' : 'smooth' });
            }
        }
        michnaLoadTalmudRefs();
        michnaRenderCommSheet();
    }).catch(e => { if (!stale()) packShowError(msg, e, t('tools.torah_error'), () => michnaRenderText(tr)); });
}

// Ouvre la Michna à une michna précise (depuis un repère du Talmud) : le traité et le chapitre, puis la michna défile à l'écran et clignote un instant.
let michnaScrollTarget = 0;    // la michna (depuis 1) à montrer après l'affichage du chapitre ; 0 : aucune
function michnaOpenAt(id, chapter, mishna, from) {
    michnaScrollTarget = mishna || 0;
    if (michnaIndex) {
        openTool('michna', from);
        michnaOpen(id, chapter);
    } else {
        // L'index n'est pas encore chargé : l'écran lira le choix enregistré à son ouverture.
        michnaLoadPrefs();
        michnaState.id = id;
        michnaState.chapter = chapter;
        michnaSavePrefs();
        openTool('michna', from);
    }
}

// Un traité (un raccourci de l'étoile) : au chapitre où on l'a laissé s'il est le traité ouvert, sinon au premier.
function michnaOpenTractate(id, from) {
    michnaOpenAt(id, michnaState.id === id ? michnaState.chapter : 1, 0, from);
}

// Les repères vers le Talmud : où chaque michna est citée dans la Guémara (data/talmud/michna-ref.json et l'index du Talmud), chargés une fois.
let michnaTalmudRefs = null;
let michnaTalmudIndex = null;
function michnaLoadTalmudRefs() {
    if (michnaTalmudRefs || typeof TalmudCore === 'undefined') return;
    Promise.all([
        fetch('data/talmud/michna-ref.json').then(res => { if (!res.ok) throw new Error('ref'); return res.json(); }),
        fetch('data/talmud/index.json').then(res => { if (!res.ok) throw new Error('index'); return res.json(); })
    ]).then(([refs, index]) => { michnaTalmudRefs = refs; michnaTalmudIndex = index; michnaRender(); }).catch(() => { /* pas de repères vers le Talmud */ });
}

// Le bouton « Talmud 2a » d'une michna citée dans la Guémara, ou null.
function michnaTalmudChip(c, i) {
    if (!michnaTalmudRefs || !michnaTalmudIndex) return null;
    const tr = TalmudCore.find(michnaTalmudIndex, michnaState.id);
    const at = tr ? TalmudCore.talmudOfMishna(michnaTalmudRefs, tr, c + 1, i + 1) : null;
    if (!at) return null;
    const btn = michnaNode('button', 'tanakh-comm-badge michna-talmud-chip', t('tools.michna_talmud_chip', { label: at.label }));
    btn.type = 'button';
    btn.setAttribute('aria-label', t('tools.michna_talmud_chip_aria', { label: at.label }));
    btn.onclick = () => {
        if (typeof talmudOpenAt !== 'function') return;
        openTool('talmud', 'screen-tool-michna');
        talmudOpenAt(tr.id, at.label);
    };
    return btn;
}

// Un traité choisi dans la liste : au marque-page de ce traité s'il y en a un (js/app/saved-texts.js), sinon au chapitre 1.
function michnaSelectTractate(id) {
    const mark = typeof savedResume === 'function' ? savedResume('michna', id) : null;
    if (mark) michnaScrollTarget = mark.b;
    michnaOpen(id, mark ? mark.a : 1);
}
// Un chapitre choisi dans la liste : c'est le choix final, le panneau se ferme et le texte repart du début.
function michnaSelectChapter(value) {
    michnaOpen(michnaState.id, parseInt(value, 10) || 1);
    readerSheetClose('tool-michna-nav');
    michnaScrollTop();
}

function michnaGo(delta) {
    const to = MichnaCore.step(michnaIndex, { id: michnaState.id, chapter: michnaState.chapter }, delta);
    if (to) { michnaOpen(to.id, to.chapter); michnaScrollTop(); }
}

function michnaScrollTop() {
    const screen = toolEl('screen-tool-michna');
    if (screen && screen.scrollTo) screen.scrollTo({ top: 0, behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches ? 'auto' : 'smooth' });
}
