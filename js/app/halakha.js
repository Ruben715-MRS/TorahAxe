// =========================================================================
// === HALAKHA PRATIQUE (הלכה למעשה) : toutes les notes de halakha du Siddour, au même endroit ===
// =========================================================================
// Deux vues : par thème (La prière, À table, Chabbat…) et par situation (« J'ai oublié… », « Combien, jusqu'à quand ? », « Cela m'arrive »). Le catalogue, sans aucun texte
// de halakha, est dans js/halakhaCore.js ; une note s'affiche telle que le Siddour la montre (sdHalakhaNotesOf, sdHalakhaMade : js/app/siddur.js), dans le rite choisi.
// Les relectures en attente sont notées avec les textes (js/siddurHalakhaData.js), jamais affichées. Tout passe par textContent.

const HL_KEPT_KEY = 'torahaxe_halakha_kept_v1';   // les notes gardées (étoile) : leurs identifiants
const HL_RITES = { sefarade: tx('Rite séfarade'), ashkenaze: tx('Rite ashkénaze'), habad: tx('Rite \'Habad') };
const HL_WHY = {
    friday: () => tx('Vendredi\u00a0: avant le coucher du soleil'), shabbat: () => tx('À la sortie de Chabbat'), seder: () => tx('Le Séder approche'), hanukkah: () => tx('\'Hanouka'),
    elul: () => tx('Avant Roch Hachana'), roshHashana: () => tx('Roch Hachana'), kippur: () => tx('Avant Kippour'), sukkot: () => tx('Souccot'),
    omer: (c) => tx('{v} jour de l\'Omer', { v: UI_LANG === LanguageCore.BASE ? c.omer + (c.omer === 1 ? 'er' : 'e') : c.omer }), moon: (c) => tx('{day} {v}\u00A0: la période est en cours', { day: c.hebrew.day, v: hcalMonthName(c.hebrew.year, c.hebrew.month) })
};
const HL_THEME_OF = {};
HalakhaCore.THEMES.forEach(x => { HL_THEME_OF[x.id] = tx(x.title); });
let hlView = 'theme';       // 'theme' ou 'situation'
let hlQuery = null;         // null : la recherche est fermée
let hlNote = null;          // la note ouverte ({ id… }), ou null
let hlListTop = 0;          // où l'on était dans la liste
let hlToken = 0;

function hlRite() { return sdRite(); }
function hlKept() { try { return HalakhaCore.cleanKept(JSON.parse(localStorage.getItem(HL_KEPT_KEY) || '[]')); } catch (e) { return []; } }
function hlScroll(top) { const s = toolEl('screen-tool-halakha'); if (s) s.scrollTop = top; }

function toolHalakhaInit() {
    hlQuery = null;
    hlNote = null;
    hlRenderList();
    hlScroll(0);
}
// Depuis la recherche de l'accueil : l'écran, puis la note.
function openHalakhaNote(id, target) {
    openTool('halakha', 'screen-main');
    hlOpen(id, target);
}
// Retour : de la note à la liste (à la même place), puis à l'écran d'où l'on vient.
function hlBack() {
    if (!hlNote) { toolBack('halakha'); return; }
    hlNote = null;
    hlToken++;
    hlRenderList();
    hlScroll(hlListTop);
}

function hlHead(title, sub, search) {
    toolEl('hl-title').textContent = title;
    toolEl('hl-sub').textContent = sub;
    toolEl('hl-search').classList.toggle('hidden', !search);
}
function hlRow(note, title, sub, target) { return uiLinkRow({ title: tx(title || note.title), sub: tx(sub === undefined ? note.sub : sub), onClick: () => hlOpen(note.id, target || '') }); }

// --- La liste -------------------------------------------------------------------------------------------------------------------------------------
function hlRenderList() {
    const rite = hlRite();
    const body = toolEl('tool-halakha-body');
    toolClear(body);
    hlHead(tx('Halakha pratique'), HL_RITES[rite] || '', true);
    toolEl('hl-search').setAttribute('aria-expanded', hlQuery !== null ? 'true' : 'false');
    if (hlQuery !== null) { hlSearchBar(body); return; }
    const seg = uiLevelFilter({ items: [{ id: 'theme', label: tx('Par thème') }, { id: 'situation', label: tx('Par situation') }], current: hlView, prefix: 'hl-view-', aria: tx('Classer les notes'), onPick: (v) => { hlView = v; hlRenderList(); } });
    seg.classList.add('hl-seg');
    body.appendChild(seg);
    if (hlView === 'theme') hlThemes(body, rite); else hlSituations(body, rite);
}

function hlGroup(body, title, rows) {
    body.appendChild(uiListHead(tx(title)));
    const list = uiList();
    rows.forEach(r => list.appendChild(r));
    body.appendChild(list);
}

function hlThemes(body, rite) {
    const now = hlNow(rite);
    if (now) body.appendChild(now);
    const kept = hlKept().map(id => HalakhaCore.note(id, rite)).filter(Boolean);
    if (kept.length) hlGroup(body, tx('Gardées'), kept.map(n => hlRow(n)));
    HalakhaCore.byTheme(rite).forEach(g => hlGroup(body, g.title, g.notes.map(n => hlRow(n))));
}

function hlSituations(body, rite) {
    HalakhaCore.situations(rite).forEach(g => hlGroup(body, g.title, g.items.map(i => hlRow(HalakhaCore.note(i.note, rite), i.title, i.sub, i.target))));
}

// « En ce moment » : la note du jour hébraïque (celui du lieu des Horaires), une seule, ou rien.
function hlNow(rite) {
    const keep = [sdCtx, sdDayCtx, sdPlace];
    const c = sdComputeContext();
    [sdCtx, sdDayCtx, sdPlace] = keep;      // le Siddour garde le contexte qu'il avait
    const pick = HalakhaCore.now({ weekday: c.weekday, month: c.hebrew.month, day: c.hebrew.day, omer: c.omer, hanukkah: c.flags.hanukkah, yomTov: c.flags.yomTov }, rite);
    if (!pick) return null;
    const n = HalakhaCore.note(pick.note, rite);
    const b = uiNode('button', 'hl-now');
    b.type = 'button';
    const text = uiNode('span', 'hl-now-text');
    text.appendChild(uiNode('span', 'hl-now-head', tx('En ce moment')));
    text.appendChild(uiNode('span', 'hl-now-title', tx(n.title)));
    text.appendChild(uiNode('span', 'hl-now-sub', HL_WHY[pick.why](c)));
    b.appendChild(text);
    b.onclick = () => hlOpen(n.id, pick.target);
    return b;
}

// --- La recherche : le titre, les mots voisins et, pour les notes écrites à la main, le texte entier -------------------------------------------
function hlToggleSearch() {
    hlQuery = hlQuery === null ? '' : null;
    hlRenderList();
    const i = toolEl('hl-input');
    if (i) i.focus();
}
function hlSearchBar(body) {
    const bar = uiNode('div', 'search-bar hl-bar');
    const input = uiNode('input', 'search-bar-input');
    input.type = 'search';
    input.id = 'hl-input';
    input.autocomplete = 'off';
    input.placeholder = tx('Omer, minyan, Havdala…');
    input.setAttribute('aria-label', tx('Rechercher une note de halakha'));
    input.value = hlQuery;
    const out = uiNode('div', 'hl-results');
    out.setAttribute('aria-live', 'polite');
    input.oninput = () => { hlQuery = input.value; hlResults(out); };
    bar.appendChild(input);
    body.appendChild(bar);
    body.appendChild(out);
    hlResults(out);
}
function hlFullText(n, rite) {
    const text = blocks => JSON.stringify(blocks, (key, v) => typeof v === 'string' ? tx(v) : v);
    if (n.made === 'femmes') return text(sdHalakhaWomen().blocks);
    if (n.made === 'kaparot') return text(SiddurHalakhaMore.note('kaparot', rite).blocks);
    const d = n.section && SiddurHalakhaMore.all(n.section, rite).find(x => HalakhaCore.key(x.summary) === HalakhaCore.key(n.heading));
    return d ? text(d.blocks) : '';
}
// [{ note, title, sub, target }] : les notes et les situations qui répondent à `query` ; d'abord les titres, puis le texte.
function hlFind(query) {
    const rite = hlRite();
    const sets = SearchCore.variants(query).map(SearchCore.words).filter(w => w.length);
    if (!sets.length) return [];
    const hit = (text) => { const hay = SearchCore.normalize(text); return sets.some(w => w.every(x => hay.indexOf(x) >= 0)); };
    const near = [], deep = [];
    HalakhaCore.notes(rite).forEach(n => {
        const r = { note: n, title: n.title, sub: HL_THEME_OF[n.theme], target: '' };
        if (hit(tx(n.title) + ' ' + tx(n.sub) + ' ' + n.kw)) near.push(r); else if (hit(hlFullText(n, rite))) deep.push(r);
    });
    HalakhaCore.situations(rite).forEach(g => g.items.forEach(i => {
        if (hit(tx(g.title) + ' ' + tx(i.title))) near.push({ note: HalakhaCore.note(i.note, rite), title: g.id === 'oubli' || g.id === 'doute' ? tx('{group}\u00a0: {title}', { group: tx(g.title).replace('…', ''), title: tx(i.title) }) : i.title, sub: tx('Situation'), target: i.target });
    }));
    return near.concat(deep);
}
function hlResults(out) {
    toolClear(out);
    if (!SearchCore.words(hlQuery).length) return;
    const found = hlFind(hlQuery);
    if (!found.length) { out.appendChild(uiListFoot(tx('Aucune note pour «\u00A0{v}\u00A0».', { v: hlQuery.trim() }))); return; }
    const list = uiList();
    found.forEach(r => list.appendChild(hlRow(r.note, r.title, r.sub, r.target)));
    out.appendChild(list);
}

// --- Une note -------------------------------------------------------------------------------------------------------------------------------------
function hlOpen(id, target) {
    const rite = hlRite();
    const n = HalakhaCore.note(id, rite);
    if (!n) return;
    const screen = toolEl('screen-tool-halakha');
    if (!hlNote && screen) hlListTop = screen.scrollTop;
    hlNote = n;
    const token = ++hlToken;
    const body = toolEl('tool-halakha-body');
    toolClear(body);
    const name = HL_RITES[rite] || '';
    hlHead(tx(n.title), HL_THEME_OF[n.theme] + ' · ' + (UI_LANG === LanguageCore.BASE ? name.toLowerCase().replace('habad', 'Habad') : name), false);
    hlScroll(0);
    const load = n.made ? Promise.resolve([sdHalakhaMade(n.made)]) : sdHalakhaNotesOf(n.section);
    load.then(list => {
        if (token !== hlToken) return;
        const fold = n.made ? list[0] : list.find(d => hlSame(d.querySelector('summary').lastChild, n.heading));   // lastChild : sans la pastille « Aujourd'hui »
        if (!fold) throw new Error(tx('note absente : {id}', { id: n.id }));
        const card = uiNode('div', 'hl-note sd-halakha');
        Array.from(fold.childNodes).forEach(c => { if (c.nodeName !== 'SUMMARY') card.appendChild(c); });
        body.appendChild(card);
        body.appendChild(hlActions(n));
        if (target) hlGoTo(card, target);
    }).catch(() => {
        if (token !== hlToken) return;
        body.appendChild(uiNode('p', 'tool-msg', tx('Cette note n\'a pas pu être chargée. Vérifiez la connexion, puis réessayez.')));
        const again = uiNode('button', 'action-btn-wide', tx('Réessayer'));
        again.type = 'button';
        again.onclick = () => hlOpen(id, target);
        body.appendChild(again);
    });
}

// Un titre affiché est-il celui de ce texte français (js/halakhaCore.js) ? Dans une autre langue, le Siddour affiche sa traduction : on compare à celle-ci.
let hlTitles = null;    // clé du titre français → clés de ses traductions
function hlSame(el, french) {
    const shown = HalakhaCore.key(el.textContent).replace(/\.$/, ''), k = HalakhaCore.key(french).replace(/\.$/, '');
    if (shown === k || !uiPack()) return shown === k;
    if (!hlTitles) {
        hlTitles = {};
        Object.keys(uiPack().phrases).forEach(p => { if (p.length < 120) (hlTitles[HalakhaCore.key(p).replace(/\.$/, '')] = hlTitles[HalakhaCore.key(p).replace(/\.$/, '')] || []).push(HalakhaCore.key(uiPack().phrases[p]).replace(/\.$/, '')); });
    }
    return (hlTitles[k] || []).indexOf(shown) >= 0;
}

// Le paragraphe demandé : un titre de la note, ou le libellé en gras d'une ligne ; il est mis en haut de l'écran et teinté un instant.
function hlTarget(card, target) {
    const el = Array.from(card.querySelectorAll('.sd-halakha-h, .sd-about-row > strong')).find(e => hlSame(e, target));
    return el ? (el.nodeName === 'STRONG' ? el.parentElement : el) : null;
}
function hlGoTo(card, target) {
    const el = hlTarget(card, target);
    if (!el) return;
    el.classList.add('hl-hit');
    const screen = toolEl('screen-tool-halakha');
    if (el === card.querySelector('.sd-halakha-h')) return;     // le premier titre : déjà en haut
    screen.scrollTop += el.getBoundingClientRect().top - screen.getBoundingClientRect().top - 70;
}

function hlActions(n) {
    const bar = uiNode('div', 'hl-actions');
    if (n.page) {
        const open = uiNode('button', 'hl-btn is-main', tx('Ouvrir la prière'));
        open.type = 'button';
        open.onclick = () => hlOpenPrayer(n);
        bar.appendChild(open);
    }
    const keep = uiNode('button', 'hl-btn');
    keep.type = 'button';
    const paint = () => { const on = hlKept().indexOf(n.id) >= 0; keep.textContent = on ? tx('★ Gardée') : tx('☆ Garder'); keep.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    keep.onclick = () => {
        try { localStorage.setItem(HL_KEPT_KEY, JSON.stringify(HalakhaCore.toggleKept(hlKept(), n.id))); } catch (e) { /* stockage indisponible : rien n'est gardé, le bouton le montre */ }
        paint();
    };
    paint();
    bar.appendChild(keep);
    return bar;
}

// La page du Siddour ; le retour ramène à la note.
function hlOpenPrayer(n) {
    sdLoadIndex().then(() => {
        const f = sdFindSection(n.page);
        openSiddurSections([n.page], f ? f.section.fr : n.title, null, null, 'screen-tool-halakha');
    }).catch(() => {});
}
