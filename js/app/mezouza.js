// =========================================================================
// === MEZOUZA : la pose pas à pas, la hauteur de pose, les halakhot (outil « mezouza ») ===
// =========================================================================
// Deux onglets : « Pose » (les étapes selon la tradition du rite choisi dans les Réglages, avec des schémas dessinés ici, la bénédiction et le calcul de la
// hauteur de pose d'après la hauteur de l'ouverture) et « Halakhot » (les règles, et les différences séfarades / ashkénazes côte à côte).
// Le contenu vient de js/mezouzaCore.js ; l'apparence réutilise celle de l'écran Téfilines (classes tf-*, css/style.css).
// Tout ce qui s'affiche passe par textContent / attributs SVG, jamais par du HTML.

const MZ_SVG = 'http://www.w3.org/2000/svg';
const MZ_HEIGHT_KEY = 'mezouzaOpening';
let mzTab = 'pose';

function mzEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = tx(text);
    return el;
}
function mzSvg(tag, attrs, text) {
    const el = document.createElementNS(MZ_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (text !== undefined) el.textContent = tx(text);
    return el;
}
function mzRite() { return typeof riteFull === 'function' ? riteFull() : 'sefarade'; }
function mzTradition() { return MezouzaCore.tradition(mzRite()); }

function toolMezouzaInit(tab) {
    if (tab) mzTab = tab;
    mzRender();
}

function mzRender() {
    const body = toolEl('tool-mezouza-body');
    if (!body) return;
    toolClear(body);
    const tabs = mzEl('div');
    tabs.id = 'mz-tabs';
    tabs.setAttribute('aria-label', tx('Rubriques de la mezouza'));
    toolTabs(tabs, [
        { id: 'pose', label: tx('Pose'), btnId: 'mz-tab-pose' },
        { id: 'halakhot', label: tx('Halakhot'), btnId: 'mz-tab-halakhot' }
    ], mzTab, id => { mzTab = id; mzRender(); });
    body.appendChild(tabs);

    const rite = mzEl('p', 'tf-rite');
    const r = mzRite();
    rite.appendChild(document.createTextNode(tx(r === 'habad' ? 'Rite \'Habad : on suit ici l\'usage ashkénaze.'
        : mzTradition() === 'ashkenaze' ? 'Selon l\'usage ashkénaze.' : 'Selon l\'usage séfarade.') + ' '));
    const change = mzEl('button', 'tf-link', 'Changer de rite');
    change.type = 'button';
    change.onclick = () => { if (typeof openSettings === 'function') openSettings('profil'); };
    rite.appendChild(change);
    body.appendChild(rite);

    if (mzTab === 'halakhot') mzRenderHalakhot(body);
    else mzRenderPose(body);
}

function mzRenderPose(body) {
    const list = mzEl('ol', 'tf-steps');
    MezouzaCore.steps(mzRite()).forEach((s, i) => {
        const li = mzEl('li', 'tf-step');
        li.id = 'mz-step-' + s.id;
        const head = mzEl('div', 'tf-step-head');
        head.appendChild(mzEl('span', 'tf-step-n', String(i + 1)));
        head.appendChild(mzEl('h3', 'tf-step-title', s.title));
        li.appendChild(head);
        const art = mzArt(s.art);
        if (art) li.appendChild(art);
        const ul = mzEl('ul', 'tf-items');
        s.items.forEach(text => ul.appendChild(mzEl('li', '', text)));
        li.appendChild(ul);
        if (s.calculator) li.appendChild(mzCalculator());
        if (s.bless) li.appendChild(mzBlessing());
        if (s.passages) li.appendChild(mzPassages());
        if (s.src) li.appendChild(mzEl('p', 'tf-src', s.src));
        list.appendChild(li);
    });
    body.appendChild(list);
    const fact = mzEl('section', 'tf-card mz-fact');
    fact.appendChild(mzEl('h3', 'tf-card-title', MezouzaCore.FUN_FACT.title));
    fact.appendChild(mzEl('p', 'tf-intro', MezouzaCore.FUN_FACT.text));
    fact.appendChild(mzEl('p', 'tf-src', MezouzaCore.FUN_FACT.src));
    body.appendChild(fact);
    body.appendChild(mzEl('p', 'tf-note', 'Les usages varient d\'une communauté à l\'autre : en cas de doute, demandez à votre rabbin.'));
}

function mzBlessing() {
    const b = MezouzaCore.BLESSING;
    const box = mzEl('div', 'tf-bless');
    box.appendChild(mzEl('p', 'tf-bless-title', b.title));
    const he = mzEl('p', 'tf-bless-he', b.he);
    he.lang = 'he'; he.dir = 'rtl';
    box.appendChild(he);
    const tr = mzEl('p', 'tf-bless-tr');
    tr.appendChild(mzEl('em', '', b.tr));
    box.appendChild(tr);
    box.appendChild(mzEl('p', 'tf-bless-fr', b.fr));
    return box;
}

// Les deux passages du parchemin, ouverts dans le Tanakh (le retour ramène ici).
function mzPassages() {
    const box = mzEl('div', 'mz-passages');
    MezouzaCore.PASSAGES.forEach((p, i) => {
        const b = mzEl('button', 'tf-btn tf-btn-soft');
        b.type = 'button';
        b.id = 'mz-passage-' + i;
        b.appendChild(mzEl('span', 'mz-passage-label', p.label));
        b.appendChild(mzEl('span', 'mz-passage-ref', p.ref));
        b.onclick = () => {
            if (typeof tanakhOpenAt !== 'function') return;
            toolReturns.tanakh = 'screen-tool-mezouza';
            tanakhOpenAt(p.book, p.chapter - 1, 'both', [p.from - 1, p.to - 1]);
        };
        box.appendChild(b);
    });
    return box;
}

// La hauteur de pose : on saisit la hauteur de l'ouverture (du sol au bas du linteau) ; gardée sur l'appareil pour la prochaine porte.
function mzCalculator() {
    const box = mzEl('div', 'mz-calc');
    const label = mzEl('label', 'mz-calc-label');
    label.htmlFor = 'mz-opening';
    label.textContent = tx('Hauteur de votre ouverture (du sol au bas du linteau)');
    box.appendChild(label);
    const row = mzEl('div', 'mz-calc-row');
    const input = mzEl('input', 'tool-input mz-calc-input');
    input.id = 'mz-opening';
    input.type = 'number';
    input.inputMode = 'numeric';
    const us = typeof UI_US === 'boolean' && UI_US, unit = us ? 2.54 : 1;   // centimètres par unité saisie
    input.min = us ? '20' : '50'; input.max = us ? '160' : '400'; input.step = us ? 'any' : '1';
    input.placeholder = us ? '83' : '210';
    try { const cm = localStorage.getItem(MZ_HEIGHT_KEY); input.value = cm ? String(Math.round(cm / unit)) : ''; } catch (e) { /* stockage indisponible */ }
    row.appendChild(input);
    row.appendChild(mzEl('span', 'mz-calc-unit', us ? 'in' : 'cm'));
    box.appendChild(row);
    const out = mzEl('p', 'mz-calc-result');
    out.id = 'mz-calc-result';
    out.setAttribute('aria-live', 'polite');
    box.appendChild(out);
    const update = () => {
        const r = MezouzaCore.height(input.value ? parseFloat(input.value.replace(',', '.')) * unit : '');
        if (!r) { out.textContent = tx('Mesurez la hauteur de l\'ouverture pour connaître la hauteur de pose.'); return; }
        try { localStorage.setItem(MZ_HEIGHT_KEY, String(r.opening)); } catch (e) { /* valable pour cette séance */ }
        out.textContent = r.small
            ? tx('Moins de 80\u00a0cm : une ouverture si basse n\'oblige pas à la mezouza (il faut au moins 10 téfa\'him de haut).')
            : tx('Fixez le bas de la mezouza juste au-dessus de {from}\u00a0cm du sol, et gardez son haut sous {top}\u00a0cm (un téfa\'h sous le linteau).', us ? { from: Math.round(input.value.replace(',', '.') * 2 / 3), top: Math.round(input.value.replace(',', '.') - 10 / unit) } : { from: r.from, top: r.top });
    };
    input.addEventListener('input', update);
    update();
    return box;
}

function mzRenderHalakhot(body) {
    MezouzaCore.halakhot(mzRite()).forEach(h => {
        const card = mzEl('section', 'tf-card');
        card.id = 'mz-h-' + h.id;
        card.appendChild(mzEl('h3', 'tf-card-title', h.title));
        const ul = mzEl('ul', 'tf-items');
        h.items.forEach(text => ul.appendChild(mzEl('li', '', text)));
        card.appendChild(ul);
        if (h.src) card.appendChild(mzEl('p', 'tf-src', h.src));
        body.appendChild(card);
    });
    // Les différences entre les deux traditions, côte à côte.
    const c = MezouzaCore.COMPARE;
    const card = mzEl('section', 'tf-card');
    card.id = 'mz-h-compare';
    card.appendChild(mzEl('h3', 'tf-card-title', 'Séfarades et Ashkénazes'));
    const wrap = mzEl('div', 'mz-table');
    const table = mzEl('table');
    const thead = mzEl('thead'), hr = mzEl('tr');
    c.head.forEach(h => hr.appendChild(mzEl('th', '', h)));
    thead.appendChild(hr); table.appendChild(thead);
    const tbody = mzEl('tbody');
    c.rows.forEach(r => { const tr = mzEl('tr'); r.forEach((cell, k) => tr.appendChild(mzEl(k === 0 ? 'th' : 'td', '', cell))); tbody.appendChild(tr); });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    card.appendChild(mzEl('p', 'tf-src', c.src));
    body.appendChild(card);
    body.appendChild(mzEl('p', 'tf-note', 'Un résumé pour apprendre : pour un cas particulier, demandez à votre rabbin.'));
}

// --- Les schémas (dessins originaux, en traits simples) -----------------------------------------------------------------------------------------
// 'tilt' dépend de la tradition : la mezouza droite (séfarade) ou en biais, le haut vers la pièce (ashkénaze).
function mzArtShapes(id) {
    const ash = mzTradition() === 'ashkenaze';
    const caseShapes = (x, y, angle, h = 44) => [
        ['g', { transform: 'rotate(' + angle + ' ' + x + ' ' + y + ')' }, [
            ['rect', { x: x - 5, y: y - h / 2, width: 10, height: h, rx: 4, class: 'mz-case' }],
            ['text', { x: x, y: y - h / 2 + 13, 'text-anchor': 'middle', class: 'mz-shin' }, 'ש']
        ]]
    ];
    // La porte vue de face, depuis le côté d'où l'on entre. Le boîtier (30 de haut) tient entre le repère du tiers (y = 50) et un téfa'h sous le linteau.
    const door = [
        ['rect', { x: 70, y: 8, width: 70, height: 116, class: 'mz-frame' }],
        ['path', { d: 'M74 12v112h18V18z', class: 'mz-leaf' }]
    ];
    if (id === 'side') return { label: 'La porte vue en entrant : la mezouza sur le montant de droite', shapes: [
        ...door,
        ['rect', { x: 131, y: 8, width: 9, height: 116, class: 'mz-post' }],
        ...caseShapes(135.5, 36, ash ? 18 : 0, 30),
        ['path', { d: 'M4 124h192', class: 'tf-line' }],
        ['path', { d: 'M112 122V88M105 96l7-9 7 9', class: 'tf-arrow' }],
        ['text', { x: 112, y: 137, class: 'tf-label', 'text-anchor': 'middle' }, 'vous entrez'],
        ['text', { x: 148, y: 62, class: 'tf-label tf-label-ok' }, 'montant'],
        ['text', { x: 148, y: 73, class: 'tf-label tf-label-ok' }, 'de droite']
    ] };
    // Ouverture de 210 cm dessinée sur 126 unités : le repère des 140 cm tombe à y = 50.
    if (id === 'height') return { label: 'Pour une porte de 210 cm : la mezouza juste au-dessus de 140 cm, à un téfa\'h au moins sous le linteau', shapes: [
        ['rect', { x: 70, y: 8, width: 70, height: 126, class: 'mz-frame' }],
        ['path', { d: 'M74 12v122h18V18z', class: 'mz-leaf' }],
        ['rect', { x: 131, y: 8, width: 9, height: 126, class: 'mz-post' }],
        ['path', { d: 'M60 50h96', class: 'tf-guide' }],
        ...caseShapes(135.5, 33, ash ? 18 : 0, 30),
        ['path', { d: 'M4 134h192', class: 'tf-line' }],
        ['path', { d: 'M145 8h8M149 8v10M145 18h8', class: 'tf-arrow' }],
        ['text', { x: 157, y: 14, class: 'tf-label' }, '1 téfa\'h'],
        ['text', { x: 157, y: 25, class: 'tf-label' }, 'au moins'],
        ['text', { x: 160, y: 53, class: 'tf-label' }, '140 cm'],
        ['path', { d: 'M56 8h8M60 8v126M56 134h8', class: 'tf-arrow' }],
        ['text', { x: 54, y: 95, class: 'tf-label', 'text-anchor': 'end' }, '210 cm'],
        ['text', { x: 54, y: 47, class: 'tf-label', 'text-anchor': 'end' }, 'tiers'],
        ['text', { x: 54, y: 58, class: 'tf-label', 'text-anchor': 'end' }, 'du haut'],
        ['text', { x: 6, y: 128, class: 'tf-label' }, 'sol']
    ] };
    if (id === 'depth') return { label: 'Vue de dessus : la mezouza dans le premier téfa\'h du montant, côté extérieur', shapes: [
        ['rect', { x: 50, y: 40, width: 100, height: 60, class: 'mz-wall' }],
        ['rect', { x: 50, y: 40, width: 32, height: 60, class: 'tf-zone' }],
        ['rect', { x: 58, y: 98, width: 16, height: 8, rx: 3, class: 'mz-case' }],
        ['text', { x: 26, y: 74, class: 'tf-label', 'text-anchor': 'middle' }, 'extérieur'],
        ['text', { x: 176, y: 74, class: 'tf-label', 'text-anchor': 'middle' }, 'pièce'],
        ['text', { x: 66, y: 32, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '8 premiers cm'],
        ['text', { x: 100, y: 128, class: 'tf-label', 'text-anchor': 'middle' }, 'épaisseur du mur (vue de dessus)']
    ] };
    if (id === 'tilt') return { label: ash ? 'Usage ashkénaze : la mezouza en biais, le haut vers la pièce' : 'Usage séfarade : la mezouza droite, parallèle au montant', shapes: [
        ['rect', { x: 60, y: 6, width: 26, height: 128, class: 'mz-post' }],
        ...caseShapes(73, 70, ash ? 18 : 0),
        ['path', { d: ash ? 'M100 52l40-12' : 'M100 70h40', class: 'tf-arrow' }],
        ['text', { x: 144, y: ash ? 40 : 74, class: 'tf-label' }, ash ? 'le haut vers' : 'verticale'],
        ash ? ['text', { x: 144, y: 51, class: 'tf-label' }, 'la pièce'] : ['text', { x: 144, y: 85, class: 'tf-label' }, '(Maran)'],
        ['text', { x: 8, y: 20, class: 'tf-label' }, 'extérieur'],
        ['text', { x: 100, y: 20, class: 'tf-label' }, 'pièce']
    ] };
    // Le klaf à demi déroulé (roulé de gauche à droite : le rouleau est à gauche, le début du Chéma reste visible à droite), puis son boîtier.
    if (id === 'scroll') return { label: 'Le parchemin écrit à la main, à demi déroulé, et son boîtier marqué de la lettre chin', shapes: [
        ['path', { d: 'M36 24C66 21 104 27 138 23C136 45 140 71 137 95L139 113C105 116 68 110 36 114Z', class: 'mz-parchment' }],
        ...['שמע ישראל', 'ואהבת את', 'והיו הדברים', 'ושננתם לבניך', 'וקשרתם לאות', 'וכתבתם על'].map((line, i) =>
            ['text', { x: 129, y: 40 + i * 13, direction: 'rtl', textLength: 72, lengthAdjust: 'spacingAndGlyphs', class: 'mz-script' }, line]),
        ['path', { d: 'M22 22v92c0 6 22 6 22 0V22', class: 'mz-roll' }],
        ['ellipse', { cx: 33, cy: 22, rx: 11, ry: 5, class: 'mz-parchment' }],
        ['path', { d: 'M33 22c3 0 4-2 0-2.500c-6 0-7 4 0 4.500c6 0 9-1.500 8-3', class: 'mz-curl' }],
        ['path', { d: 'M145 69h11M152 64l5 5-5 5', class: 'tf-arrow' }],
        ['rect', { x: 165, y: 22, width: 22, height: 94, rx: 9, class: 'mz-case' }],
        ['path', { d: 'M165 36h22M165 102h22', class: 'mz-band' }],
        ['circle', { cx: 176, cy: 29, r: 2.2, class: 'mz-hole' }],
        ['circle', { cx: 176, cy: 109, r: 2.2, class: 'mz-hole' }],
        ['text', { x: 176, y: 63, 'text-anchor': 'middle', class: 'mz-shin mz-shin-big' }, 'ש'],
        ['text', { x: 80, y: 131, 'text-anchor': 'middle', class: 'tf-label' }, 'le parchemin (klaf)'],
        ['text', { x: 176, y: 131, 'text-anchor': 'middle', class: 'tf-label' }, 'le boîtier']
    ] };
    return null;
}
function mzShapes(parent, shapes) {
    shapes.forEach(([tag, attrs, inner]) => {
        if (Array.isArray(inner)) { const g = mzSvg(tag, attrs); mzShapes(g, inner); parent.appendChild(g); }
        else parent.appendChild(mzSvg(tag, attrs, inner));
    });
}
function mzArt(id) {
    const art = id ? mzArtShapes(id) : null;
    if (!art) return null;
    const svg = mzSvg('svg', { viewBox: '0 0 200 140', class: 'tf-art', role: 'img', 'aria-label': tx(art.label) });
    mzShapes(svg, art.shapes);
    return svg;
}
