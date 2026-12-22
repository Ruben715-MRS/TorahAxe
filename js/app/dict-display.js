// =========================================================================
// === DICTIONNAIRES : LE PANNEAU « AFFICHAGE » (hébreu et araméen) ===
// =========================================================================
// Trois écrans : les dictionnaires hébreu et araméen, et le glossaire de la vie juive.
// Un bouton à droite du champ de recherche ouvre un panneau du même style que le « Aa » du Tanakh (js/app/reader-sheet.js : `.reader-sheet`), avec un
// interrupteur par élément : ceux de l'écran (le bouton « S'entraîner », les filtres) et ceux des fiches (transcription, nature, fréquence…). Le mot et sa
// traduction restent toujours affichés. Tout est affiché par défaut ; ce qu'on cache est gardé sur l'appareil (js/dictDisplayCore.js).
// Cacher, c'est une classe `dd-hide-<clé>` sur l'écran (css/style.css) : rien n'est recalculé, et la recherche ne change pas. Les cartes portent des classes
// (`lex-tr`, `lex-pos` ou `glo-cat`, `lex-level`, `lex-note`, `lex-ref`, `lex-origin`, `glo-fr-word`, `glo-aliases`, `glo-rel`, `glo-go`, `lex-chip-root`, `lex-chip-gem`, `lex-chip-heb`) que ces règles visent.
// Quand plus aucun élément de fiche n'est affiché, le mot et sa traduction passent sur une seule ligne (classe `dd-compact`).
// Cacher les filtres les remet à zéro (un filtre caché qui continuerait d'agir ferait croire à une liste incomplète).
// Les textes sont sous `tools.dd_*` de ui/fr.json. Le panneau est construit ici, une fois par écran, sans innerHTML.

const DICT_DISPLAY = {
    lexicon: {
        storage: 'lexiconDisplay', screen: 'screen-tool-lexicon', button: 'tool-lexicon-display-btn',
        screenKeys: ['train', 'filters'],
        cardKeys: ['translit', 'pos', 'level', 'note', 'ref', 'root', 'gem'],
        onHide: key => { if (key === 'filters' && typeof lexiconDisplayFiltersOff === 'function') lexiconDisplayFiltersOff(); }
    },
    glossary: {
        storage: 'glossaryDisplay', screen: 'screen-tool-glossary', button: 'tool-glossary-display-btn',
        screenKeys: ['filters'],
        cardKeys: ['translit', 'pos', 'french', 'alias', 'rel', 'go'],
        onHide: key => { if (key === 'filters' && typeof glossaryDisplayFiltersOff === 'function') glossaryDisplayFiltersOff(); }
    },
    gemara: {
        storage: 'gemaraDisplay', screen: 'screen-tool-gemara', button: 'tool-gemara-display-btn',
        screenKeys: ['train', 'filters'],
        cardKeys: ['translit', 'pos', 'level', 'note', 'origin', 'root', 'heb'],
        onHide: key => { if (key === 'filters' && typeof gemaraDisplayFiltersOff === 'function') gemaraDisplayFiltersOff(); }
    }
};
const dictDisplayState = {};

function dictDisplayKeys(id) { return DICT_DISPLAY[id].screenKeys.concat(DICT_DISPLAY[id].cardKeys); }
function dictDisplaySheetId(id) { return 'tool-' + id + '-display'; }

function dictDisplayLoad(id) {
    let raw = null;
    try { raw = localStorage.getItem(DICT_DISPLAY[id].storage); } catch (e) {}
    dictDisplayState[id] = DictDisplayCore.parse(raw, dictDisplayKeys(id));
}

function dictDisplaySave(id) {
    try { localStorage.setItem(DICT_DISPLAY[id].storage, DictDisplayCore.serialize(dictDisplayState[id], dictDisplayKeys(id))); } catch (e) {}
}

// Les classes de l'écran, et le point du bouton quand quelque chose est caché.
function dictDisplayApply(id) {
    const cfg = DICT_DISPLAY[id];
    const screen = document.getElementById(cfg.screen);
    const keys = dictDisplayKeys(id);
    if (screen) {
        keys.forEach(k => screen.classList.toggle('dd-hide-' + k, dictDisplayState[id][k] === false));
        // Plus rien d'autre que le mot et sa traduction : une seule ligne par mot (css/style.css, `.dd-compact .lex-card-word`).
        screen.classList.toggle('dd-compact', DictDisplayCore.isCompact(dictDisplayState[id], cfg.cardKeys));
    }
    const btn = document.getElementById(cfg.button);
    if (btn) btn.classList.toggle('has-hidden', DictDisplayCore.hiddenKeys(dictDisplayState[id], keys).length > 0);
    document.querySelectorAll('#' + dictDisplaySheetId(id) + ' input[data-dd]').forEach(input => { input.checked = dictDisplayState[id][input.dataset.dd] !== false; });
}

function dictDisplayToggle(id, key, on) {
    dictDisplayState[id][key] = on;
    dictDisplaySave(id);
    dictDisplayApply(id);
    if (!on) DICT_DISPLAY[id].onHide(key);
}

// « Tout afficher » : les interrupteurs reviennent à l'affichage complet.
function dictDisplayReset(id) {
    dictDisplayState[id] = DictDisplayCore.defaults(dictDisplayKeys(id));
    dictDisplaySave(id);
    dictDisplayApply(id);
}

function dictDisplaySwitch(id, key) {
    const label = document.createElement('label');
    label.className = 'dict-toggle reader-switch';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.dd = key;
    input.onchange = () => dictDisplayToggle(id, key, input.checked);
    const text = document.createElement('span');
    text.className = 'reader-row-text';
    const name = document.createElement('span');
    name.textContent = t('tools.dd_' + id + '_' + key);
    const sub = document.createElement('small');
    sub.textContent = t('tools.dd_' + id + '_' + key + '_sub');
    text.append(name, sub);
    label.append(input, ' ', text);
    return label;
}

// « Tout masquer » : tous les interrupteurs s'éteignent ; il reste le mot et sa traduction.
function dictDisplayHideAll(id) {
    const keys = dictDisplayKeys(id);
    dictDisplayState[id] = DictDisplayCore.none(keys);
    dictDisplaySave(id);
    dictDisplayApply(id);
    keys.forEach(key => DICT_DISPLAY[id].onHide(key));
}

// Construit le panneau (une fois) dans l'écran, lit les réglages gardés et les applique. Appelé à l'ouverture de l'écran.
function dictDisplayInit(id) {
    const cfg = DICT_DISPLAY[id];
    dictDisplayLoad(id);
    const screen = document.getElementById(cfg.screen);
    if (screen && !document.getElementById(dictDisplaySheetId(id))) {
        const sheetId = dictDisplaySheetId(id);
        const sheet = document.createElement('div');
        sheet.className = 'reader-sheet';
        sheet.id = sheetId;
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-labelledby', sheetId + '-title');
        sheet.hidden = true;
        const backdrop = document.createElement('div');
        backdrop.className = 'reader-sheet-backdrop';
        backdrop.onclick = () => readerSheetClose(sheetId);
        const panel = document.createElement('div');
        panel.className = 'reader-sheet-panel';
        panel.tabIndex = -1;
        const head = document.createElement('div');
        head.className = 'reader-sheet-head';
        const title = document.createElement('h3');
        title.id = sheetId + '-title';
        title.textContent = t('tools.dd_title');
        const done = document.createElement('button');
        done.type = 'button';
        done.className = 'reader-sheet-done';
        done.textContent = t('tools.reader_done');
        done.onclick = () => readerSheetClose(sheetId);
        head.append(title, done);
        panel.appendChild(head);
        [['tools.dd_section_screen', cfg.screenKeys], ['tools.dd_section_cards', cfg.cardKeys]].forEach(([labelKey, keys]) => {
            const label = document.createElement('p');
            label.className = 'reader-sheet-label';
            label.textContent = t(labelKey);
            panel.appendChild(label);
            keys.forEach(key => panel.appendChild(dictDisplaySwitch(id, key)));
        });
        const note = document.createElement('p');
        note.className = 'tool-small';
        note.textContent = t('tools.dd_always');
        panel.appendChild(note);
        // « Tout afficher » et « Tout masquer », côte à côte à parts égales.
        const actions = document.createElement('div');
        actions.className = 'dd-actions';
        [['tools.dd_reset', dictDisplayReset], ['tools.dd_none', dictDisplayHideAll]].forEach(([labelKey, action]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'reader-sheet-done';
            btn.textContent = t(labelKey);
            btn.onclick = () => action(id);
            actions.appendChild(btn);
        });
        panel.appendChild(actions);
        sheet.append(backdrop, panel);
        screen.appendChild(sheet);
    }
    dictDisplayApply(id);
}

function dictDisplayOpen(id, opener) {
    dictDisplayInit(id);
    readerSheetOpen(dictDisplaySheetId(id), opener);
}
