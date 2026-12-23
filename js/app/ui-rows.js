// =========================================================================
// === LISTES DE LIGNES (« listes groupées », à la manière des Réglages de l'iPhone) ===
// =========================================================================
// Une carte arrondie, une ligne par élément, un trait fin entre les lignes ; au-dessus, un titre discret en petites capitales (uiListHead), dessous une
// note grise (uiListFoot). Pas de « Libellé : » suivi de pastilles : la ligne met le libellé à gauche et la valeur (ou l'interrupteur) à droite.
// Utilisé par le panneau « Choisir le passage » du Tanakh, les Réglages (cartes d'étude, accueil), les rappels des Zmanim et la Kabbale.
// Styles : css/style.css, « Listes de lignes ». Tout le texte passe par textContent.

function uiNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// « Michna Yomit (deux michnayot par jour) » → { title: 'Michna Yomit', sub: 'Deux michnayot par jour' } : la parenthèse finale passe en sous-titre.
function uiSplitParen(text) {
    const m = /^(.*?)\s*\((.+)\)\s*$/.exec(String(text || '').trim());
    if (!m) return { title: String(text || '').trim(), sub: '' };
    return { title: m[1], sub: m[2].charAt(0).toUpperCase() + m[2].slice(1) };
}

function uiList(extraClass) { return uiNode('div', 'ui-list' + (extraClass ? ' ' + extraClass : '')); }
function uiListHead(text) { return uiNode('p', 'ui-list-head', text); }
function uiListFoot(text) { return uiNode('p', 'ui-list-foot', text); }

// Un bouton ? à côté d’un titre de réglage : l'explication ne prend de la place que si on la demande. `head` est le titre déjà en place ;
// `content` est un texte, un élément (un aperçu) ou une liste des deux. Les bulles ouvertes le restent quand l'écran est redessiné.
const uiHelpOpen = new Set();
function uiHelp(head, content) {
    const key = head.textContent;
    const box = uiNode('div', 'ui-help');
    const row = uiNode('div', 'ui-help-head');
    const button = uiNode('button', 'ui-help-btn', '?');
    button.type = 'button';
    button.setAttribute('aria-label', tx('Explication : {title}', { title: key }));
    const panel = uiNode('div', 'ui-help-panel');
    [].concat(content).forEach(c => panel.appendChild(typeof c === 'string' ? uiNode('p', '', c) : c));
    const show = open => { panel.hidden = !open; button.setAttribute('aria-expanded', String(open)); };
    button.onclick = () => {
        const open = panel.hidden;
        if (open) uiHelpOpen.add(key); else uiHelpOpen.delete(key);
        show(open);
    };
    show(uiHelpOpen.has(key));
    head.replaceWith(box);
    row.append(head, button);
    box.append(row, panel);
}

// Le titre et son sous-titre (facultatif), dans la colonne de gauche d'une ligne.
function uiRowText(title, sub) {
    const box = uiNode('span', 'ui-row-text');
    box.appendChild(uiNode('span', 'ui-row-title', title));
    if (sub) box.appendChild(uiNode('span', 'ui-row-sub', sub));
    return box;
}

// Une ligne avec un interrupteur à droite : { title, sub, checked, onChange(checked), id }. Toute la ligne est touchable (label).
function uiSwitchRow(o) {
    const row = uiNode('label', 'ui-row');
    row.appendChild(uiRowText(o.title, o.sub));
    const box = uiNode('input', 'ui-switch');
    box.type = 'checkbox';
    box.setAttribute('role', 'switch');
    if (o.id) box.id = o.id;
    box.checked = !!o.checked;
    box.onchange = () => o.onChange(box.checked);
    row.appendChild(box);
    return row;
}

// « Tout afficher » et « Tout masquer », côte à côte à parts égales : la même paire dans tous les panneaux à interrupteurs d'affichage.
function uiShowHideButtons(onShow, onHide) {
    const box = uiNode('div', 'dd-actions');
    [['tools.dd_reset', onShow], ['tools.dd_none', onHide]].forEach(([labelKey, action]) => {
        const btn = uiNode('button', 'reader-sheet-done', t(labelKey));
        btn.type = 'button';
        btn.onclick = action;
        box.appendChild(btn);
    });
    return box;
}

// Une ligne qui mène ailleurs : { title, sub, onClick, id } ; un chevron à droite.
function uiLinkRow(o) {
    const row = uiNode('button', 'ui-row is-link');
    row.type = 'button';
    if (o.id) row.id = o.id;
    row.appendChild(uiRowText(o.title, o.sub));
    row.onclick = o.onClick;
    return row;
}

// Une ligne « libellé → valeur » qui mène ailleurs : le libellé gris à gauche, la valeur en gras à droite, un chevron (haftarot du Tanakh).
function uiValueRow(label, value, onClick) {
    const row = uiNode('button', 'ui-row is-link is-value');
    row.type = 'button';
    row.appendChild(uiNode('span', 'ui-row-label', label));
    row.appendChild(uiNode('span', 'ui-row-value', value));
    row.onclick = onClick;
    return row;
}

// Une ligne avec une liste déroulante à droite : { id, title, sub, options: [[valeur, texte]], value, onChange(valeur), stacked }.
// La valeur choisie s'affiche en bleu, suivie d'un petit chevron ; le titre est l'étiquette de la liste.
function uiSelectRow(o) {
    const row = uiNode('div', 'ui-row has-select');
    const text = uiRowText(o.title, o.sub);
    const label = uiNode('label', 'ui-row-text');
    label.append(...text.childNodes);
    label.htmlFor = o.id;
    row.appendChild(label);
    const select = uiNode('select', 'ui-row-select');
    select.id = o.id;
    // Un troisième élément nomme un groupe : les options qui se suivent sous le même nom sont réunies.
    let set = null;
    o.options.forEach(([value, txt, group]) => {
        if (!group) set = null;
        else if (!set || set.label !== group) {
            set = document.createElement('optgroup');
            set.label = group;
            select.appendChild(set);
        }
        const opt = document.createElement('option');
        opt.value = String(value);
        opt.textContent = txt;
        (set || select).appendChild(opt);
    });
    select.value = String(o.value);
    select.onchange = () => o.onChange(select.value);
    if (o.stacked) {
        // Valeurs longues (opinions des Zmanim) : le libellé en haut, la valeur entière dessous, qui passe à la ligne au besoin ; la liste déroulante,
        // invisible, couvre toute la ligne : un appui n'importe où l'ouvre.
        row.classList.add('is-stacked');
        const opt = select.options[select.selectedIndex];
        const current = uiNode('span', 'ui-row-current', opt ? opt.textContent : '');
        current.setAttribute('aria-hidden', 'true');
        label.appendChild(current);
    }
    row.appendChild(select);
    const chev = uiNode('span', 'ui-row-chev', '⌄');
    chev.setAttribute('aria-hidden', 'true');
    row.appendChild(chev);
    return row;
}

// Filtre par niveau (Consensus, Opinion, Tradition) : une seule bande de cases égales,
// chaque niveau précédé d'une pastille de la couleur de son badge ; la case choisie
// est blanche, comme dans les autres bandes (jetons --seg-on* de css/style.css). items : [{ id, label }].
function uiLevelFilter({ items, current, onPick, prefix, aria }) {
    const bar = uiNode('div', 'ui-seg ui-level-filter');
    bar.setAttribute('role', 'group');
    if (aria) bar.setAttribute('aria-label', aria);
    bar.style.setProperty('--n', String(items.length));
    items.forEach(item => {
        const btn = uiNode('button', 'ui-seg-btn');
        btn.type = 'button';
        if (prefix) btn.id = prefix + item.id;
        btn.dataset.level = item.id;
        btn.setAttribute('aria-pressed', item.id === current ? 'true' : 'false');
        if (item.id !== 'all') btn.appendChild(uiNode('span', 'ui-seg-dot'));
        btn.appendChild(uiNode('span', 'ui-seg-label', item.label));
        btn.onclick = () => onPick(item.id);
        bar.appendChild(btn);
    });
    return bar;
}
