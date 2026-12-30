// =========================================================================
// === LA BOÎTE À OUTILS DE TORAHAXE (écrans) ===
// =========================================================================
// Équivalent, réduit aux 21 outils migrés depuis HistoriAxe (groupe Atelier « Bible et tradition »),
// du js/app/tools.js d'HistoriAxe. Même convention : openTool(id, from) ouvre l'écran et appelle son
// init ; toolBack(id) revient à l'écran indiqué par `from` (toujours 'screen-main' dans TorahAxe,
// qui n'a pas d'Atelier séparé de l'accueil).
const TOOL_SCREENS = {
    biblical: 'screen-tool-biblical', measures: 'screen-tool-measures', commandments: 'screen-tool-commandments',
    korbanot: 'screen-tool-korbanot', hebrewCalendar: 'screen-tool-hebrew-calendar', zmanim: 'screen-tool-zmanim',
    siddur: 'screen-tool-siddur', kotel: 'screen-tool-kotel', tefilin: 'screen-tool-tefilin', mezouza: 'screen-tool-mezouza', tsitsit: 'screen-tool-tsitsit', netila: 'screen-tool-netila', records: 'screen-tool-records', deuil: 'screen-tool-deuil', halakha: 'screen-tool-halakha', tsedaka: 'screen-tool-tsedaka', mishkan: 'screen-tool-mishkan',
    statuts: 'screen-tool-statuts', tsaraat: 'screen-tool-tsaraat', gematria: 'screen-tool-gematria',
    tanakh: 'screen-tool-tanakh', michna: 'screen-tool-michna', talmud: 'screen-tool-talmud', lexicon: 'screen-tool-lexicon', letters: 'screen-tool-letters', glossary: 'screen-tool-glossary', gemara: 'screen-tool-gemara', metiers: 'screen-tool-metiers',
    genealogy: 'screen-tool-genealogy', transmission: 'screen-tool-transmission', hassidout: 'screen-tool-hassidout',
    library: 'screen-tool-library', kevarim: 'screen-tool-kevarim', chronologie: 'screen-tool-chronologie', foodlaws: 'screen-tool-foodlaws', benedictions: 'screen-tool-benedictions', periods: 'screen-tool-periods', torahReader: 'screen-torah-reader',
    specialReadings: 'screen-tool-readings', messiah: 'screen-tool-messiah', kabbale: 'screen-tool-kabbale', chemirat: 'screen-tool-chemirat', sefarim: 'screen-tool-sefarim', choulhan: 'screen-tool-choulhan', saved: 'screen-tool-saved', shortcuts: 'screen-tool-shortcuts', hilloulot: 'screen-tool-hilloulot'
};
const toolReturns = {};
// Une action à faire au retour d'un outil (rouvrir la fiche d'où l'on est parti, par exemple) ; elle ne vaut que pour le prochain retour, et l'ouverture suivante de l'outil l'annule.
const toolReturnActions = {};

function toolEl(id) { return document.getElementById(id); }

// --- Briques communes, reprises telles quelles du js/app/tools.js d'HistoriAxe -----------------------
// (toolReadYear/toolSetYear, qui dépendent de js/toolsCore.js, ne sont pas reprises : aucun des 21
// outils migrés ne les utilise.)
function toolClear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
}

// --- Les suggestions pendant la frappe (dictionnaires hébreu et araméen) -------------------------------------------------------------------
// Remplit `box` : une ligne par élément de `items` ([{ main, sub, he, onPick }] : le sens en gras, la transcription et la catégorie dessous, le mot en hébreu
// ou en araméen à droite), puis `allLabel` (« Voir les N mots en fiches ») qui appelle `onAll`. Sans élément : le texte `none`. Un appui garde le focus dans
// la saisie (sinon le clavier se fermerait et la liste bougerait avant le clic) ; c'est le clic, géré par l'appelant, qui ferme le clavier.
function toolSuggestFill(box, opts) {
    toolClear(box);
    if (!opts.items.length) {
        const none = document.createElement('p');
        none.className = 'lex-sugg-none';
        none.textContent = opts.none;
        box.appendChild(none);
        return;
    }
    // `opts.clipSub` : la ligne du dessous (une définition) est tronquée sur une ligne.
    const keepFocus = e => e.preventDefault();
    opts.items.forEach(item => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'lex-sugg-row' + (opts.clipSub ? ' is-clip' : '');
        const txt = document.createElement('span');
        txt.className = 'lex-sugg-txt';
        const main = document.createElement('strong');
        main.textContent = item.main;
        const sub = document.createElement('small');
        sub.textContent = item.sub;
        txt.append(main, sub);
        const he = document.createElement('span');
        he.className = 'lex-sugg-he';
        he.lang = 'he';
        he.dir = 'rtl';
        he.textContent = item.he;
        row.append(txt, he);
        row.addEventListener('mousedown', keepFocus);
        row.onclick = item.onPick;
        box.appendChild(row);
    });
    if (!opts.allLabel) return;                 // rien d'autre à montrer : pas de dernière ligne
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'lex-sugg-row lex-sugg-all';
    all.textContent = opts.allLabel;
    all.addEventListener('mousedown', keepFocus);
    all.onclick = opts.onAll;
    box.appendChild(all);
}

// --- Les onglets d'un écran ----------------------------------------------------------------------------
// Un seul habillage pour tous les écrans : la bande segmentée de « Classer par » (Auteurs et œuvres), qui occupe
// toujours toute la largeur. 2 à 4 onglets tiennent sur une rangée (l'icône au-dessus du nom), 5 se rangent
// en 3 + 2 et 6 en 3 + 3, sans trou à droite. Au-delà de TOOL_TABS_MAX, la bande céderait la place à un mur
// de boutons : on passe au menu déroulant, comme pour les listes des Commandements.
// `items` : [{ id, label, icon?, btnId?, he?, sub? }] ; `onPick(id)` est appelé quand on choisit un autre onglet.
const TOOL_TABS_MAX = 6;
function toolTabs(box, items, activeId, onPick) {
    toolClear(box);
    box.classList.remove('tool-history-chips');
    box.classList.add('tool-tabs');
    const withIcons = items.some(item => item.icon);
    box.classList.toggle('is-stack', withIcons && items.length <= 4);
    box.classList.toggle('is-menu', items.length > TOOL_TABS_MAX);
    box.dataset.n = String(items.length);
    if (items.length > TOOL_TABS_MAX) {
        const pick = document.createElement('select');
        pick.className = 'tool-input tool-tabs-select';
        if (box.id) pick.id = box.id + '-select';
        pick.setAttribute('aria-label', box.getAttribute('aria-label') || '');
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = (item.icon ? item.icon + ' ' : '') + item.label;
            option.selected = item.id === activeId;
            pick.appendChild(option);
        });
        pick.onchange = () => onPick(pick.value);
        box.appendChild(pick);
        return;
    }
    items.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-tab';
        if (item.btnId) btn.id = item.btnId;
        btn.setAttribute('aria-pressed', item.id === activeId ? 'true' : 'false');
        if (item.icon) {
            const icon = document.createElement('span');
            icon.className = 'tool-tab-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = item.icon;
            btn.appendChild(icon);
        }
        const label = document.createElement('span');
        label.className = 'tool-tab-label';
        label.textContent = item.label;
        btn.appendChild(label);
        // Sous le nom, en petit : le nom en lettres hébraïques (`he`) ou un effectif (`sub`, ex. « 1437 cartes »).
        if (item.he || item.sub) {
            btn.classList.add('has-sub');
            const sub = document.createElement('span');
            sub.className = 'tool-tab-sub';
            if (item.he) { sub.classList.add('he'); sub.lang = 'he'; sub.dir = 'rtl'; }
            sub.textContent = item.he || item.sub;
            btn.appendChild(sub);
        }
        btn.onclick = () => { if (item.id !== activeId) onPick(item.id); };
        box.appendChild(btn);
    });
}

// Les sous-onglets, à l'intérieur d'un onglet (ex. la cour / le Tabernacle / le camp) : des mots soulignés,
// pour qu'on ne les confonde pas avec la bande du dessus. Mêmes arguments que toolTabs.
function toolSubTabs(box, items, activeId, onPick) {
    toolClear(box);
    box.classList.remove('tool-history-chips');
    box.classList.add('tool-subtabs');
    if (!box.getAttribute('role')) box.setAttribute('role', 'group');
    items.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-subtab';
        if (item.btnId) btn.id = item.btnId;
        btn.setAttribute('aria-pressed', item.id === activeId ? 'true' : 'false');
        btn.textContent = item.label;
        btn.onclick = () => { if (item.id !== activeId) onPick(item.id); };
        box.appendChild(btn);
    });
}

// Une ligne de résultat : un titre, la valeur, une remarque, et la règle repliable.
function toolRow(container, row) {
    const el = document.createElement('div');
    el.className = 'tool-row' + (row.available === false ? ' is-off' : '');
    const head = document.createElement('div');
    head.className = 'tool-row-head';
    const title = document.createElement('strong');
    title.textContent = (row.icon ? row.icon + ' ' : '') + row.name;
    const value = document.createElement('span');
    value.className = 'tool-row-value';
    value.textContent = row.available === false ? (row.offText || '—') : row.text;
    head.appendChild(title);
    head.appendChild(value);
    el.appendChild(head);
    if (row.note && row.available !== false) {
        const note = document.createElement('small');
        note.className = 'tool-row-note';
        note.textContent = row.note;
        el.appendChild(note);
    }
    if (row.rule) {
        const details = document.createElement('details');
        details.className = 'tool-row-rule';
        const summary = document.createElement('summary');
        summary.textContent = t('tools.rule');
        const p = document.createElement('p');
        p.textContent = row.rule;
        details.appendChild(summary);
        details.appendChild(p);
        el.appendChild(details);
    }
    container.appendChild(el);
}

function toolResult(container, lines) {
    toolClear(container);
    lines.forEach(line => {
        const p = document.createElement('p');
        p.className = line.cls || 'tool-small';
        p.textContent = line.text;
        container.appendChild(p);
    });
}

// Ouvre un outil. `from` : l'écran à retrouver au retour (toujours l'accueil, sauf si précisé autrement).
function openTool(id, from) {
    toolReturns[id] = from || 'screen-main';
    delete toolReturnActions[id];
    showScreen(TOOL_SCREENS[id], 'forward');
    const init = {
        biblical: toolBiblicalInit, measures: toolMeasuresInit, commandments: toolCommandmentsInit,
        korbanot: toolKorbanotInit, hebrewCalendar: toolHebrewCalendarInit, zmanim: toolZmanimInit,
        siddur: toolSiddurInit, kotel: toolKotelInit, tefilin: () => toolTefilinInit(), mezouza: () => toolMezouzaInit(), tsitsit: () => toolTsitsitInit(), netila: () => toolNetilaInit(), records: () => toolRecordsInit(), deuil: () => toolDeuilInit(), halakha: () => toolHalakhaInit(), tsedaka: () => toolTsedakaInit(), mishkan: toolMishkanInit, statuts: toolStatutsInit,
        tsaraat: toolTsaraatInit, gematria: toolGematriaInit, tanakh: toolTanakhInit, michna: toolMichnaInit, talmud: toolTalmudInit, lexicon: toolLexiconInit, letters: toolLettersInit, glossary: toolGlossaryInit, metiers: toolMetiersInit,
        gemara: toolGemaraInit, genealogy: toolGenealogyInit, transmission: toolTransmissionInit,
        hassidout: toolHassidoutInit, library: toolLibraryInit, kevarim: toolKevarimInit, chronologie: toolChronologieInit, foodlaws: toolFoodLawsInit, benedictions: toolBenedictionsInit, periods: toolPeriodsInit,
        torahReader: toolTorahReaderInit, specialReadings: toolSpecialReadingsInit, messiah: toolMessiahInit, kabbale: toolKabbaleInit, chemirat: toolChemiratInit, sefarim: toolSefarimInit, choulhan: toolChoulhanInit, saved: toolSavedInit, shortcuts: toolShortcutsInit, hilloulot: toolHilloulotInit
    }[id];
    if (init) init();
}

function toolBack(id) {
    const destination = showScreen(toolReturns[id] || 'screen-main', 'back');
    const again = toolReturnActions[id];
    delete toolReturnActions[id];
    if (again) again();
    if (destination === 'screen-tool-kotel') toolKotelInit();
    if (destination === 'screen-tool-tefilin') toolTefilinInit();    // revenu des Horaires ou du Siddour : la caméra s'est arrêtée en partant
    if (destination === 'screen-tool-saved') toolSavedInit();
    if (destination === 'screen-tool-shortcuts') toolShortcutsInit(true);   // revenu du Siddour (ses prières épinglées ont pu changer) ou d'une étape de la bar mitsva
}
