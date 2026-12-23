// =========================================================================
// === GLOSSAIRE DE LA VIE JUIVE (écran de l'Atelier, groupe « Autour des textes ») ===
// =========================================================================
// On tape un mot (sous n'importe quelle écriture : « shabbat », « shabbos », « Chabbat »), en hébreu ou un mot de la définition ; les entrées
// correspondantes s'affichent : le mot en hébreu, sa transcription, sa catégorie, sa définition, ses autres écritures, les mots voisins (un clic
// les ouvre) et, quand l'app a un écran qui s'y rapporte, un bouton pour l'ouvrir. Au-dessus : un filtre par catégorie (liste déroulante) et l'index alphabétique,
// replié derrière un bouton. Sans saisie, tout le glossaire s'affiche, par ordre alphabétique, par pages de 50 cartes.
// La recherche est dans js/glossaryCore.js, les mots dans js/glossaryData.js, les libellés sous `tools.glossary_*` de ui/fr.json.
// La case « Mot juste » est le dictionnaire inversé (js/motJusteData.js, js/motJusteCore.js) : une liste de lignes, le mot français à gauche, l'hébreu à droite.
// Tout ce qui vient de la saisie passe par textContent, jamais par du HTML.

const GLOSSARY_PAGE = 50;
let glossaryShown = GLOSSARY_PAGE;
let glossaryCat = 'all';
let glossaryLetter = '';
let glossaryIndexOpen = false;
// Les suggestions pendant la frappe (comme les dictionnaires hébreu et araméen) : tant que la saisie a le focus et n'est pas vide, quelques lignes s'affichent
// sous elle et ce qui suit (filtres, fiches) est masqué. `glossaryPicked` : l'entrée choisie dans les suggestions (sa seule fiche est montrée).
const GLOSSARY_SUGGEST = 6;
let glossaryPicked = null;
let glossaryInputBound = false;
// Le sens de la recherche : 'he' (fiches du glossaire) ou 'fr' (« Mot juste »). Chaque sens garde sa saisie ; « Mot juste » a sa propre catégorie.
let glossaryMode = 'he';
let glossaryQueries = { he: '', fr: '' };
let motJusteCat = 'all';

function toolGlossaryInit() {
    glossaryBindInput();
    readerSheetCloseAll('screen-tool-glossary');
    dictDisplayInit('glossary');
    glossaryPicked = null;
    toolEl('tool-glossary-input').value = '';
    glossaryCat = 'all';
    glossaryLetter = '';
    glossaryIndexOpen = false;
    glossaryMode = 'he';
    glossaryQueries = { he: '', fr: '' };
    motJusteCat = 'all';
    glossaryModeApply();
    toolGlossaryUpdate();
}

// La bande « Mot hébreu / Mot juste », et ce qui change avec le sens : introduction, libellé et exemple de la saisie, mention du bas, bouton « Affichage » (il ne vaut que pour les fiches).
function glossaryModeApply() {
    const fr = glossaryMode === 'fr';
    toolEl('tool-glossary-mode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === glossaryMode ? 'true' : 'false'));
    document.querySelector('#screen-tool-glossary .modes-header-subtitle').textContent = t(fr ? 'tools.glossary_fr_intro' : 'tools.glossary_intro');
    document.querySelector('label[for="tool-glossary-input"]').textContent = t(fr ? 'tools.glossary_fr_label' : 'tools.glossary_label');
    toolEl('tool-glossary-input').placeholder = t(fr ? 'tools.glossary_fr_placeholder' : 'tools.glossary_placeholder');
    toolEl('tool-glossary-caveat').textContent = t(fr ? 'tools.glossary_fr_caveat' : 'tools.glossary_caveat');
    toolEl('tool-glossary-display-btn').classList.toggle('hidden', fr);
    toolEl('tool-glossary-index-btn').classList.toggle('hidden', fr);
    if (fr) toolEl('tool-glossary-index').classList.add('hidden');
}

function toolGlossaryMode(mode) {
    if (mode === glossaryMode) return;
    const input = toolEl('tool-glossary-input');
    glossaryQueries[glossaryMode] = input.value;
    glossaryMode = mode;
    input.value = glossaryQueries[mode];
    glossaryPicked = null;
    glossaryLetter = '';
    glossaryIndexOpen = false;
    glossaryShown = GLOSSARY_PAGE;
    toolGlossarySuggestHide();
    glossaryModeApply();
    toolGlossaryRender();
}

// Ouvre « Mot juste » sur un mot (depuis les suggestions ou la recherche générale de l'accueil).
function toolGlossaryOpenMot(word) {
    toolGlossaryMode('fr');
    toolEl('tool-glossary-input').value = word;
    motJusteCat = 'all';
    toolGlossaryRender();
    toolEl('screen-tool-glossary').scrollTop = 0;
}

function glossaryEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// Les entrées à montrer : une initiale choisie, sinon le résultat de la recherche dans la catégorie.
function glossaryCompute() {
    if (glossaryLetter) return GlossaryCore.byInitial(glossaryLetter, glossaryCat);
    return GlossaryCore.search(toolEl('tool-glossary-input').value, glossaryCat);
}

function toolGlossaryUpdate() {
    // Taper dans la recherche quitte l'initiale : la saisie prend la main.
    glossaryLetter = '';
    glossaryPicked = null;
    glossaryShown = GLOSSARY_PAGE;
    // « Mot juste » : la liste est déjà compacte, elle se filtre directement, sans suggestions.
    if (glossaryMode === 'he' && glossaryTyping()) { toolGlossarySuggestRender(); return; }
    toolGlossarySuggestHide();
    toolGlossaryRender();
}

// --- Les suggestions pendant la frappe ---------------------------------------------------------------------------------------------------------

function glossaryTyping() {
    const input = toolEl('tool-glossary-input');
    return document.activeElement === input && input.value.trim() !== '';
}

// Les événements de la saisie, posés une fois : le focus rouvre les suggestions, sa perte rend les fiches ; « Rechercher » (Entrée) et Échap ferment le clavier.
function glossaryBindInput() {
    if (glossaryInputBound) return;
    glossaryInputBound = true;
    const input = toolEl('tool-glossary-input');
    input.addEventListener('focus', () => { if (glossaryMode === 'he' && glossaryTyping()) toolGlossarySuggestRender(); });
    input.addEventListener('blur', () => {
        if (toolEl('tool-glossary-suggest').classList.contains('hidden')) return;
        toolGlossarySuggestHide();
        toolGlossaryRender();
        // L'entrée choisie : l'écran défile jusqu'au message qui précède sa fiche (laissé sous le bouton « Retour », qui flotte en haut).
        if (glossaryPicked) {
            const screen = toolEl('screen-tool-glossary');
            screen.scrollTop += toolEl('tool-glossary-msg').getBoundingClientRect().top - screen.getBoundingClientRect().top - 80;
        }
    });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); input.blur(); } });
}

function toolGlossarySuggestHide() {
    toolEl('tool-glossary-suggest').classList.add('hidden');
    toolEl('screen-tool-glossary').classList.remove('is-lex-typing');
}

// Une ligne par entrée : le nom (en gras), sa définition tronquée dessous, le mot en hébreu à droite ; puis « Voir les N mots en fiches ».
function toolGlossarySuggestRender() {
    const box = toolEl('tool-glossary-suggest');
    box.classList.remove('hidden');
    toolEl('screen-tool-glossary').classList.add('is-lex-typing');
    const results = glossaryCompute();
    const blur = () => toolEl('tool-glossary-input').blur();
    const items = results.slice(0, GLOSSARY_SUGGEST).map(entry => ({ main: entry.tr, sub: entry.fr, he: entry.he, onPick: () => { glossaryPicked = entry; blur(); } }));
    // Un mot qui n'a pas de fiche (yiboum, Devarim…) : sa ligne de « Mot juste » est proposée en tête.
    const mots = glossaryMotExtra(results).slice(0, 2).map(e => ({ main: glossaryCapital(e.fr.join(', ')), sub: t('tools.glossary_fr_section') + ' · ' + e.tr, he: e.he, onPick: () => { blur(); toolGlossaryOpenMot(e.fr[0]); } }));
    toolSuggestFill(box, {
        none: t('tools.glossary_none'),
        clipSub: true,
        items: mots.concat(items).slice(0, GLOSSARY_SUGGEST),
        allLabel: !results.length ? '' : results.length === 1 ? t('tools.lexicon_suggest_all_one') : t('tools.lexicon_suggest_all', { n: results.length.toLocaleString(uiLocale()) }),
        onAll: () => { glossaryPicked = null; blur(); }
    });
}

// Les filtres cachés (panneau « Affichage », js/app/dict-display.js) sont remis à zéro : un filtre qu'on ne voit plus ne doit pas continuer d'agir.
function glossaryDisplayFiltersOff() {
    glossaryCat = 'all';
    glossaryLetter = '';
    glossaryIndexOpen = false;
    motJusteCat = 'all';
    toolGlossaryRender();
}

function toolGlossaryCat(id) {
    if (glossaryMode === 'fr') { motJusteCat = id; toolGlossaryRender(); return; }
    glossaryPicked = null;
    glossaryCat = id;
    glossaryLetter = '';
    glossaryShown = GLOSSARY_PAGE;
    toolGlossaryRender();
}

function toolGlossaryIndexToggle() {
    glossaryIndexOpen = !glossaryIndexOpen;
    toolGlossaryRender();
}

function toolGlossaryLetter(letter) {
    glossaryPicked = null;
    glossaryLetter = letter === glossaryLetter ? '' : letter;
    glossaryIndexOpen = false;
    glossaryShown = GLOSSARY_PAGE;
    toolEl('tool-glossary-input').value = '';
    toolGlossaryRender();
}

function toolGlossaryMore() {
    glossaryShown += GLOSSARY_PAGE;
    toolGlossaryRender();
}

// Ouvre un mot voisin : on le cherche par son nom, dans toutes les catégories. Il arrive en tête.
function toolGlossaryOpenWord(id) {
    const entry = GlossaryCore.get(id);
    if (!entry) return;
    // Depuis « Mot juste », on repasse aux fiches ; la saisie du « Mot juste » reste pour le retour.
    if (glossaryMode !== 'he') {
        glossaryQueries[glossaryMode] = toolEl('tool-glossary-input').value;
        glossaryMode = 'he';
        glossaryModeApply();
    }
    glossaryPicked = null;
    glossaryCat = 'all';
    glossaryLetter = '';
    glossaryShown = GLOSSARY_PAGE;
    toolEl('tool-glossary-input').value = entry.tr;
    toolGlossaryRender();
    const screen = toolEl('screen-tool-glossary');
    if (screen) screen.scrollTop = 0;
}

// Ouvre l'écran de l'app qui se rapporte au mot ; « Retour » ramène au glossaire. Pour « Commandements », un onglet précis peut être demandé.
function toolGlossaryGo(go) {
    const target = GlossaryCore.parseGo(go);
    if (!target) return;
    openTool(target.tool, 'screen-tool-glossary');
    if (target.tool === 'commandments' && target.tab && typeof toolCommandmentsPick === 'function') toolCommandmentsPick(target.tab);
}

function glossaryCard(entry) {
    const card = glossaryEl('article', 'tool-result lex-card lex-card-word');
    card.id = 'glo-entry-' + entry.id;

    const head = glossaryEl('div', 'lex-head');
    const he = glossaryEl('strong', 'lex-he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    head.appendChild(glossaryEl('span', 'lex-tr', entry.tr));
    head.appendChild(glossaryEl('span', 'glo-cat', t('tools.glossary_cat_' + entry.cat)));
    card.appendChild(head);

    const words = MotJusteCore.wordsFor(entry.id);
    if (words.length) {
        const line = glossaryEl('p', 'glo-fr-word');
        line.appendChild(glossaryEl('span', '', t('tools.glossary_fr_in') + ' '));
        line.appendChild(glossaryEl('strong', '', words.join(', ')));
        card.appendChild(line);
    }

    card.appendChild(glossaryEl('p', 'lex-bio', entry.fr));

    if (entry.alias.length) {
        card.appendChild(glossaryEl('p', 'tool-small glo-aliases', t('tools.glossary_aliases') + ' ' + entry.alias.join(', ')));
    }

    // Les mots voisins : ceux que l'entrée cite, un clic les ouvre.
    const related = GlossaryCore.related(entry.id);
    if (related.length) {
        const rel = glossaryEl('div', 'glo-rel');
        rel.appendChild(glossaryEl('span', 'tool-small', t('tools.glossary_see')));
        related.forEach(other => {
            const chip = glossaryEl('button', 'tool-history-chip lex-chip', other.tr);
            chip.type = 'button';
            chip.setAttribute('aria-label', t('tools.glossary_see_aria', { word: other.tr }));
            chip.onclick = () => toolGlossaryOpenWord(other.id);
            rel.appendChild(chip);
        });
        card.appendChild(rel);
    }

    if (entry.go) {
        const btn = glossaryEl('button', 'tool-history-chip lex-chip glo-go');
        btn.type = 'button';
        btn.textContent = t('tools.glossary_go') + ' ' + t('tools.' + GlossaryCore.goLabelKey(entry.go)) + ' ›';
        btn.onclick = () => toolGlossaryGo(entry.go);
        card.appendChild(btn);
    }
    return card;
}

function glossaryCapital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// Les mots de « Mot juste » qui répondent à la saisie et n'ont pas déjà leur fiche parmi les résultats du glossaire.
function glossaryMotExtra(found) {
    const query = toolEl('tool-glossary-input').value.trim();
    if (query.length < 2 || glossaryLetter || glossaryCat !== 'all') return [];
    const shown = new Set(found.map(e => e.id));
    return MotJusteCore.search(query, 'all', { namesOnly: true }).filter(e => !shown.has(e.gloss));
}

// Une ligne de « Mot juste » : le mot français (et sa précision) à gauche, l'hébreu et sa transcription à droite ; avec une fiche, la ligne l'ouvre.
function glossaryMotRow(e) {
    const row = glossaryEl(e.gloss ? 'button' : 'div', 'mot-row');
    if (e.gloss) {
        row.type = 'button';
        row.onclick = () => toolGlossaryOpenWord(e.gloss);
    }
    const left = glossaryEl('span', 'mot-fr');
    left.appendChild(glossaryEl('strong', '', glossaryCapital(e.fr[0])));
    if (e.fr.length > 1) left.appendChild(glossaryEl('span', 'mot-also', e.fr.slice(1).join(', ')));
    if (e.note) left.appendChild(glossaryEl('small', '', e.note));
    row.appendChild(left);
    const right = glossaryEl('span', 'mot-he');
    const he = glossaryEl('span', 'mot-he-word', e.he);
    he.lang = 'he';
    he.dir = 'rtl';
    right.appendChild(he);
    right.appendChild(glossaryEl('small', '', e.tr));
    row.appendChild(right);
    const chevron = glossaryEl('span', 'mot-chevron', e.gloss ? '›' : '');
    chevron.setAttribute('aria-hidden', 'true');
    row.appendChild(chevron);
    return row;
}

// Des lignes groupées, sous un titre discret.
function glossaryMotGroup(title, entries) {
    const group = glossaryEl('section', 'mot-group');
    if (title) group.appendChild(glossaryEl('h3', 'mot-title', title));
    const rows = glossaryEl('div', 'mot-list');
    entries.forEach(e => rows.appendChild(glossaryMotRow(e)));
    group.appendChild(rows);
    return group;
}

// « Mot juste » : la liste de la catégorie (ou de tout) filtrée par la saisie. Sans saisie et sans catégorie, un titre par initiale.
function toolGlossaryMotRender() {
    const cats = toolEl('tool-glossary-cats');
    toolClear(cats);
    ['all'].concat(MotJusteCore.CATEGORIES).forEach(id => {
        const option = glossaryEl('option', '', t('tools.glossary_fr_cat_' + id) + ' (' + MotJusteCore.list(id).length + ')');
        option.value = id;
        option.selected = id === motJusteCat;
        cats.appendChild(option);
    });
    const query = toolEl('tool-glossary-input').value.trim();
    const found = MotJusteCore.search(query, motJusteCat);
    const msg = toolEl('tool-glossary-msg');
    if (!found.length) msg.textContent = t('tools.glossary_fr_none');
    else if (query) msg.textContent = t(found.length === 1 ? 'tools.glossary_fr_count_one' : 'tools.glossary_fr_count', { n: found.length });
    else msg.textContent = t('tools.glossary_fr_all', { n: found.length });

    const box = toolEl('tool-glossary-mot');
    toolClear(box);
    box.classList.toggle('hidden', !found.length);
    if (!query && motJusteCat === 'all') {
        const letters = new Map();
        found.forEach(e => {
            const letter = GlossaryCore.normalize(e.fr[0]).charAt(0).toUpperCase();
            if (!letters.has(letter)) letters.set(letter, []);
            letters.get(letter).push(e);
        });
        letters.forEach((entries, letter) => box.appendChild(glossaryMotGroup(letter, entries)));
    } else if (found.length) {
        box.appendChild(glossaryMotGroup('', found));
    }
    toolClear(toolEl('tool-glossary-list'));
    toolEl('tool-glossary-more').classList.add('hidden');
}

function toolGlossaryRender() {
    if (glossaryMode === 'fr') { toolGlossaryMotRender(); return; }
    // Les catégories : « Tout » puis les dix, avec le nombre de mots de chacune, dans une liste déroulante (des puces prendraient six rangées).
    const cats = toolEl('tool-glossary-cats');
    toolClear(cats);
    ['all'].concat(GlossaryCore.CATEGORIES).forEach(id => {
        const option = glossaryEl('option', '', t('tools.glossary_cat_' + id) + ' (' + GlossaryCore.list(id).length + ')');
        option.value = id;
        option.selected = id === glossaryCat;
        cats.appendChild(option);
    });

    // L'index alphabétique, replié derrière son bouton.
    const indexBtn = toolEl('tool-glossary-index-btn');
    indexBtn.setAttribute('aria-expanded', glossaryIndexOpen ? 'true' : 'false');
    indexBtn.classList.toggle('has-letter', !!glossaryLetter);
    toolEl('tool-glossary-index-btn-label').textContent = glossaryLetter
        ? t('tools.glossary_index_btn_letter', { letter: glossaryLetter }) : t('tools.glossary_index_btn');
    const index = toolEl('tool-glossary-index');
    index.classList.toggle('hidden', !glossaryIndexOpen);
    toolClear(index);
    if (glossaryIndexOpen) {
        GlossaryCore.initials(glossaryCat).forEach(stat => {
            const btn = glossaryEl('button', 'tool-history-chip lex-letter');
            btn.type = 'button';
            btn.setAttribute('aria-pressed', stat.letter === glossaryLetter ? 'true' : 'false');
            btn.appendChild(glossaryEl('strong', '', stat.letter));
            btn.appendChild(glossaryEl('small', '', String(stat.n)));
            btn.onclick = () => toolGlossaryLetter(stat.letter);
            index.appendChild(btn);
        });
    }

    const found = glossaryCompute();
    const query = toolEl('tool-glossary-input').value.trim();
    const msg = toolEl('tool-glossary-msg');
    if (!found.length) msg.textContent = t('tools.glossary_none');
    else if (query || glossaryLetter) msg.textContent = t(found.length === 1 ? 'tools.glossary_count_one' : 'tools.glossary_count', { n: found.length });
    else msg.textContent = t(glossaryCat === 'all' ? 'tools.glossary_all' : 'tools.glossary_all_cat', { n: found.length });

    // En tête des fiches : les lignes de « Mot juste » qui répondent à la saisie sans avoir de fiche ici.
    const extra = glossaryPicked ? [] : glossaryMotExtra(found).slice(0, 5);
    const motBox = toolEl('tool-glossary-mot');
    toolClear(motBox);
    motBox.classList.toggle('hidden', !extra.length);
    if (extra.length) {
        motBox.appendChild(glossaryMotGroup(t('tools.glossary_fr_section'), extra));
        if (!found.length) msg.textContent = '';
    }

    const list = toolEl('tool-glossary-list');
    toolClear(list);
    // Une entrée choisie dans les suggestions : sa seule fiche, et un bouton pour voir tous les résultats.
    if (glossaryPicked && found.length > 1) {
        msg.textContent = t('tools.lexicon_picked', { n: found.length.toLocaleString(uiLocale()) });
        list.appendChild(glossaryCard(glossaryPicked));
        const all = glossaryEl('button', 'tool-history-chip lex-picked-all', t('tools.lexicon_picked_all', { n: found.length.toLocaleString(uiLocale()) }));
        all.type = 'button';
        all.onclick = () => { glossaryPicked = null; toolGlossaryRender(); };
        list.appendChild(all);
        toolEl('tool-glossary-more').classList.add('hidden');
        return;
    }
    found.slice(0, glossaryShown).forEach(entry => list.appendChild(glossaryCard(entry)));

    const more = toolEl('tool-glossary-more');
    const left = found.length - glossaryShown;
    more.classList.toggle('hidden', left <= 0);
    if (left > 0) more.textContent = t('tools.glossary_more', { n: Math.min(GLOSSARY_PAGE, left), left: left });
}
