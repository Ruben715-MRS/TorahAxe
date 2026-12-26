// =========================================================================
// === RECORDS : les extrêmes de la Torah et du Tanakh (outil « records ») ===
// =========================================================================
// Quatre onglets, des listes de lignes (le libellé à gauche, le chiffre à droite) : toucher une ligne ouvre le passage dans le Tanakh.
// Le contenu vient de js/recordsCore.js. Tout ce qui s'affiche passe par textContent.

let rcTab = 'torah';

function toolRecordsInit(tab) {
    if (tab) rcTab = tab;
    rcRender();
}

function rcRender() {
    const body = toolEl('tool-records-body');
    if (!body) return;
    toolClear(body);
    const tabs = uiNode('div');
    tabs.id = 'rc-tabs';
    tabs.setAttribute('aria-label', tx('Rubriques des records'));
    toolTabs(tabs, RecordsCore.TABS.map(x => ({ id: x.id, label: tx(x.label), btnId: 'rc-tab-' + x.id })), rcTab, id => { rcTab = id; rcRender(); });
    body.appendChild(tabs);
    RecordsCore.tab(rcTab).groups.forEach(g => {
        body.appendChild(uiListHead(tx(g.title)));
        const list = uiList();
        list.id = 'rc-' + g.id;
        g.rows.forEach(r => list.appendChild(rcRow(r)));
        body.appendChild(list);
        const foot = [g.note ? tx(g.note) : '', g.src ? tx(g.src) : ''].filter(Boolean);
        foot.forEach(text => body.appendChild(uiListFoot(text)));
    });
}

// Un mot hébreu seul (libellé ou chiffre) garde sa police et son sens de lecture.
function rcText(node, text) {
    if (/^[\u0591-\u05f4 ]+$/.test(text)) { node.lang = 'he'; node.dir = 'rtl'; node.classList.add('rc-he'); node.textContent = text; }
    else node.textContent = tx(text);
    return node;
}

function rcRow(r) {
    const p = r.at;
    const el = uiNode('button', 'ui-row is-link rc-row');
    el.type = 'button';
    el.id = 'rc-row-' + r.id;
    const text = uiNode('span', 'ui-row-text');
    text.appendChild(rcText(uiNode('span', 'ui-row-title'), r.label));
    if (r.sub) text.appendChild(uiNode('span', 'ui-row-sub', tx(r.sub)));
    text.appendChild(uiNode('span', 'ui-row-sub rc-ref', tx(p.ref)));
    el.appendChild(text);
    el.appendChild(rcText(uiNode('span', 'ui-row-value'), r.value));
    el.onclick = () => {
        if (typeof tanakhOpenAt !== 'function') return;
        toolReturns.tanakh = 'screen-tool-records';
        tanakhOpenAt(p.book, p.c - 1, 'both', [p.v - 1, p.v - 1]);
    };
    return el;
}
