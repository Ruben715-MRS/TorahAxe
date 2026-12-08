// =========================================================================
// === LE DICTIONNAIRE AU TOUCHER DU TANAKH ET DE LA MICHNA (écrans de lecture) ===
// =========================================================================
// Comme dans le Talmud (js/app/talmud.js) : on touche un mot du texte, sa fiche du dictionnaire hébreu (js/lexiconCore.js, écran « Hébreu ») s'ouvre en bas de l'écran,
// le mot touché reste surligné, et « Ouvrir dans le dictionnaire » mène à l'écran complet, déjà sur ce mot ; « Retour » ramène au texte.
// Seul le texte biblique ou michnaïque répond au toucher (pas les numéros, les boutons, les commentaires, le Targoum ni la traduction) : le dictionnaire est celui de
// l'hébreu de la Bible, il n'a pas de sens sur un commentaire en araméen ou en hébreu rabbinique.
// La case « Dictionnaire au toucher » du panneau « Affichage » est cochée par défaut ; le choix est gardé sur l'appareil, sans jamais bloquer si le stockage est refusé.
// La fiche est la même que celle du Talmud (classes .talmud-lookup, css/style.css). Tout ce qui s'affiche passe par textContent.

const READER_LOOKUPS = {
    tanakh: { screen: 'screen-tool-tanakh', text: 'tool-tanakh-text', prefix: 'tool-tanakh', textSelector: '.tanakh-verse', noneKey: 'tools.tanakh_lookup_none', storage: 'tanakhLookup' },
    michna: { screen: 'screen-tool-michna', text: 'tool-michna-text', prefix: 'tool-michna', textSelector: '.michna-mishna', noneKey: 'tools.michna_lookup_none', storage: 'michnaLookup' }
};
const readerLookupState = {};   // lecteur -> { on, word } : la case cochée, et le mot de la fiche ouverte

function readerLookupStoredOn(cfg) {
    try { return localStorage.getItem(cfg.storage) !== '0'; } catch (e) { return true; }
}

// La position du curseur sous un point de l'écran : { node, offset } ou null (Firefox : caretPositionFromPoint ; Safari et Chrome : caretRangeFromPoint).
function readerLookupCaretAt(x, y) {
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

// Un mot touché dans le texte du lecteur `id` : { word, range } ou null. Un seul signe (les marques (פ) et (ס) de fin de paracha) n'est pas un mot.
function readerLookupWordAt(id, x, y) {
    const cfg = READER_LOOKUPS[id];
    const caret = readerLookupCaretAt(x, y);
    if (!caret || caret.node.nodeType !== Node.TEXT_NODE) return null;
    const parent = caret.node.parentElement;
    if (!parent || parent.closest('button, .tanakh-num') || !parent.closest(cfg.textSelector)) return null;
    const hit = TalmudCore.wordAt(caret.node.data, caret.offset);
    if (!hit || LexiconCore.normalizeHebrew(hit.word).length < 2) return null;
    const range = document.createRange();
    range.setStart(caret.node, hit.start);
    range.setEnd(caret.node, hit.end);
    return { word: hit.word, range };
}

// Le mot touché reste surligné tant que la fiche est ouverte (là où le navigateur sait surligner une plage sans toucher au texte).
function readerLookupHighlight(range) {
    try {
        if (window.CSS && CSS.highlights && typeof Highlight !== 'undefined') {
            if (range) CSS.highlights.set('talmud-word', new Highlight(range));
            else CSS.highlights.delete('talmud-word');
        }
    } catch (e) {}
}

function readerLookupNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// La fiche d'un mot du dictionnaire hébreu : le mot, sa transcription, sa catégorie, sa fréquence, ses sens, sa racine.
function readerLookupCard(entry) {
    const card = readerLookupNode('article', 'tool-result lex-card');
    const head = readerLookupNode('div', 'lex-head');
    const he = readerLookupNode('strong', 'lex-he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    head.appendChild(readerLookupNode('span', 'lex-tr', entry.tr));
    head.appendChild(readerLookupNode('span', 'tool-small lex-pos', entry.pos));
    if (entry.level > 0 && typeof lexiconLevelBadge === 'function') head.appendChild(lexiconLevelBadge(entry.level));
    card.appendChild(head);
    card.appendChild(readerLookupNode('p', 'lex-fr', entry.fr.join(', ')));
    if (entry.note) card.appendChild(readerLookupNode('p', 'tool-small', entry.note));
    if (entry.root) {
        const root = readerLookupNode('p', 'tool-small', t('tools.lexicon_root') + ' ');
        const he = readerLookupNode('span', '', entry.root);
        he.lang = 'he';
        he.dir = 'rtl';
        root.appendChild(he);
        card.appendChild(root);
    }
    return card;
}

// Ouvre la fiche du mot touché en bas de l'écran.
function readerLookupOpen(id, word, range) {
    const cfg = READER_LOOKUPS[id];
    if (typeof LexiconCore === 'undefined') return;
    const found = LexiconCore.lookup(word);
    if (!found) return;
    readerLookupState[id].word = word;
    const sheet = toolEl(cfg.prefix + '-lookup');
    const body = toolEl(cfg.prefix + '-lookup-body');
    toolClear(body);
    toolEl(cfg.prefix + '-lookup-word').textContent = word;
    found.direct.forEach(e => body.appendChild(readerLookupCard(e)));
    if (found.moreDirect) body.appendChild(readerLookupNode('p', 'tool-small', t('tools.talmud_lookup_more', { n: found.moreDirect })));
    if (!found.direct.length && found.near.length) {
        body.appendChild(readerLookupNode('p', 'tool-small', t('tools.talmud_lookup_near')));
        found.near.forEach(e => body.appendChild(readerLookupCard(e)));
    }
    if (!found.direct.length && !found.near.length) body.appendChild(readerLookupNode('p', 'tool-small', t(cfg.noneKey)));
    motionEnter(sheet);
    sheet.hidden = false;
    sheet.scrollTop = 0;
    const screen = toolEl(cfg.screen);
    screen.classList.add('talmud-lookup-open');
    // Le mot touché ne doit pas disparaître derrière la fiche : si elle le recouvre, l'écran défile juste assez pour le remonter au-dessus.
    if (range) {
        const limit = window.innerHeight - sheet.offsetHeight - 16;
        const bottom = range.getBoundingClientRect().bottom;
        if (bottom > limit) screen.scrollTop += bottom - limit + 24;
    }
    readerLookupHighlight(range);
}

function readerLookupClose(id) {
    const cfg = READER_LOOKUPS[id];
    const sheet = toolEl(cfg.prefix + '-lookup');
    if (sheet && !sheet.hidden) motionLeave(sheet, () => { sheet.hidden = true; });
    const screen = toolEl(cfg.screen);
    if (screen) screen.classList.remove('talmud-lookup-open');
    readerLookupState[id].word = null;
    readerLookupHighlight(null);
}

function readerLookupToggle(id, checked) {
    readerLookupState[id].on = checked;
    try { localStorage.setItem(READER_LOOKUPS[id].storage, checked ? '1' : '0'); } catch (e) {}
    if (!checked) readerLookupClose(id);
}

function readerLookupClick(id, ev) {
    if (!readerLookupState[id].on) return;
    if (ev.target.closest && ev.target.closest('button, a, summary')) return;
    const selection = window.getSelection && window.getSelection();
    if (selection && String(selection).length) return;   // une sélection de texte en cours : on ne l'interrompt pas
    const hit = readerLookupWordAt(id, ev.clientX, ev.clientY);
    if (hit) readerLookupOpen(id, hit.word, hit.range);
}

// « Ouvrir dans le dictionnaire » : l'écran « Hébreu », déjà sur ce mot ; « Retour » ramène au texte.
function readerLookupOpenDictionary(id) {
    const word = readerLookupState[id].word;
    if (!word) return;
    readerLookupClose(id);
    openTool('lexicon', READER_LOOKUPS[id].screen);
    toolLexiconSearch(word);
}

// Installé une fois, quand l'écran existe : la case, le toucher sur le texte et la touche Échap.
(function () {
    Object.keys(READER_LOOKUPS).forEach(id => {
        const cfg = READER_LOOKUPS[id];
        readerLookupState[id] = { on: readerLookupStoredOn(cfg), word: null };
        const box = document.getElementById(cfg.text);
        if (box) box.addEventListener('click', ev => readerLookupClick(id, ev));
        const check = document.getElementById(cfg.prefix + '-lookup-on');
        if (check) check.checked = readerLookupState[id].on;
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') Object.keys(READER_LOOKUPS).forEach(readerLookupClose); });
})();
