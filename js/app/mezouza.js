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
    if (text !== undefined) el.textContent = text;
    return el;
}
function mzSvg(tag, attrs, text) {
    const el = document.createElementNS(MZ_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (text !== undefined) el.textContent = text;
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
    tabs.setAttribute('aria-label', 'Rubriques de la mezouza');
    toolTabs(tabs, [
        { id: 'pose', label: 'Pose', btnId: 'mz-tab-pose' },
        { id: 'halakhot', label: 'Halakhot', btnId: 'mz-tab-halakhot' }
    ], mzTab, id => { mzTab = id; mzRender(); });
    body.appendChild(tabs);

    const rite = mzEl('p', 'tf-rite');
    const r = mzRite();
    rite.appendChild(document.createTextNode(r === 'habad'
        ? 'Rite \'Habad : on suit ici l\'usage ashkénaze. '
        : 'Selon l\'usage ' + (mzTradition() === 'ashkenaze' ? 'ashkénaze' : 'séfarade') + '. '));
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
    label.textContent = 'Hauteur de votre ouverture (du sol au bas du linteau)';
    box.appendChild(label);
    const row = mzEl('div', 'mz-calc-row');
    const input = mzEl('input', 'tool-input mz-calc-input');
    input.id = 'mz-opening';
    input.type = 'number';
    input.inputMode = 'numeric';
    input.min = '50'; input.max = '400'; input.step = '1';
    input.placeholder = '210';
    try { input.value = localStorage.getItem(MZ_HEIGHT_KEY) || ''; } catch (e) { /* stockage indisponible */ }
    row.appendChild(input);
    row.appendChild(mzEl('span', 'mz-calc-unit', 'cm'));
    box.appendChild(row);
    const out = mzEl('p', 'mz-calc-result');
    out.id = 'mz-calc-result';
    out.setAttribute('aria-live', 'polite');
    box.appendChild(out);
    const update = () => {
        const r = MezouzaCore.height(input.value);
        if (!r) { out.textContent = 'Mesurez la hauteur de l\'ouverture pour connaître la hauteur de pose.'; return; }
        try { localStorage.setItem(MZ_HEIGHT_KEY, String(r.opening)); } catch (e) { /* valable pour cette séance */ }
        out.textContent = r.small
            ? 'Moins de 80\u00a0cm : une ouverture si basse n\'oblige pas à la mezouza (il faut au moins 10 téfa\'him de haut).'
            : 'Fixez le bas de la mezouza juste au-dessus de ' + r.from + '\u00a0cm du sol, et gardez son haut sous ' + r.top + '\u00a0cm (un téfa\'h sous le linteau).';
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
    const caseShapes = (x, y, angle) => [
        ['g', { transform: 'rotate(' + angle + ' ' + x + ' ' + y + ')' }, [
            ['rect', { x: x - 5, y: y - 22, width: 10, height: 44, rx: 4, class: 'mz-case' }],
            ['text', { x: x, y: y - 9, 'text-anchor': 'middle', class: 'mz-shin' }, 'ש']
        ]]
    ];
    if (id === 'door') return { label: 'La porte : la mezouza sur le montant droit, au début du tiers supérieur', shapes: [
        ['rect', { x: 70, y: 8, width: 70, height: 126, class: 'mz-frame' }],
        ['path', { d: 'M74 12v122h18V18z', class: 'mz-leaf' }],
        ['path', { d: 'M60 50h96', class: 'tf-guide' }],
        ['rect', { x: 132, y: 8, width: 8, height: 126, class: 'mz-post' }],
        ...caseShapes(136, 38, ash ? 18 : 0),
        ['text', { x: 6, y: 47, class: 'tf-label' }, 'début du'],
        ['text', { x: 6, y: 58, class: 'tf-label' }, 'tiers du haut'],
        ['text', { x: 146, y: 92, class: 'tf-label' }, 'montant'],
        ['text', { x: 146, y: 103, class: 'tf-label' }, 'droit'],
        ['text', { x: 6, y: 128, class: 'tf-label' }, 'sol'],
        ['path', { d: 'M4 134h192', class: 'tf-line' }]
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
    if (id === 'scroll') return { label: 'Le parchemin roulé, et son boîtier', shapes: [
        ['rect', { x: 30, y: 30, width: 90, height: 80, rx: 4, class: 'mz-parchment' }],
        ['path', { d: 'M42 46h66M42 58h66M42 70h66M42 82h66M42 94h50', class: 'mz-ink' }],
        ['ellipse', { cx: 140, cy: 70, rx: 12, ry: 40, class: 'mz-parchment' }],
        ['rect', { x: 166, y: 34, width: 14, height: 72, rx: 6, class: 'mz-case' }],
        ['text', { x: 173, y: 54, 'text-anchor': 'middle', class: 'mz-shin' }, 'ש']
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
    const svg = mzSvg('svg', { viewBox: '0 0 200 140', class: 'tf-art', role: 'img', 'aria-label': art.label });
    mzShapes(svg, art.shapes);
    return svg;
}
