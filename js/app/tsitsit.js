// =========================================================================
// === TSITSIT : les deux talitot, les nœuds, le fil abîmé, les halakhot (outil « tsitsit ») ===
// =========================================================================
// Quatre onglets : « Porter », « Nouer » (avec le schéma selon l'usage de nouage), « Fil abîmé » (quelques questions, un verdict prudent) et « Halakhot ».
// Le contenu vient de js/tsitsitCore.js ; l'apparence réutilise celle des écrans Téfilines et Mezouza (classes tf-*, mz-*, css/style.css).
// Tout ce qui s'affiche passe par textContent / attributs SVG, jamais par du HTML.

const TZ_SVG = 'http://www.w3.org/2000/svg';
let tzTab = 'porter';
let tzCustom = null;      // null : l'usage du rite
let tzRidge = null;       // null : l'arête selon le rite et l'usage
let tzAnswers = {};

function tzEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = tx(text);
    return el;
}
function tzSvg(tag, attrs, text) {
    const el = document.createElementNS(TZ_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (text !== undefined) el.textContent = tx(text);
    return el;
}

function toolTsitsitInit(tab) {
    if (tab) tzTab = tab;
    tzAnswers = {};
    tzRender();
}

function tzRender() {
    const body = toolEl('tool-tsitsit-body');
    if (!body) return;
    toolClear(body);
    const tabs = tzEl('div');
    tabs.id = 'tz-tabs';
    tabs.setAttribute('aria-label', tx('Rubriques des tsitsit'));
    toolTabs(tabs, [
        { id: 'porter', label: tx('Porter'), btnId: 'tz-tab-porter' },
        { id: 'nouer', label: tx('Nouer'), btnId: 'tz-tab-nouer' },
        { id: 'abime', label: tx('Fil abîmé'), btnId: 'tz-tab-abime' },
        { id: 'halakhot', label: tx('Halakhot'), btnId: 'tz-tab-halakhot' }
    ], tzTab, id => { tzTab = id; tzRender(); });
    body.appendChild(tabs);
    ({ porter: tzRenderWear, nouer: tzRenderMake, abime: tzRenderCheck, halakhot: tzRenderHalakhot }[tzTab] || tzRenderWear)(body);
    body.appendChild(tzEl('p', 'tf-note', 'Les usages varient d\'une communauté à l\'autre : en cas de doute, demandez à votre rabbin.'));
}

// Une carte : titre, schéma éventuel, puces, compléments, source.
function tzCard(x) {
    const card = tzEl('section', 'tf-card');
    card.id = 'tz-' + x.id;
    card.appendChild(tzEl('h3', 'tf-card-title', x.title));
    const art = x.art ? tzArt(x.art) : null;
    if (art) card.appendChild(art);
    // Les cinq étapes dessinées sont aussi celles du guide en 3D (js/app/talit.js).
    if (x.art === 'atifa' && typeof openTalit === 'function') {
        const open3d = tzEl('button', 'action-btn-wide', 'S\'envelopper pas à pas, en 3D');
        open3d.type = 'button';
        open3d.id = 'tz-talit-3d';
        open3d.onclick = openTalit;
        card.appendChild(open3d);
    }
    const ul = tzEl('ul', 'tf-items');
    x.items.forEach(text => ul.appendChild(tzEl('li', '', text)));
    card.appendChild(ul);
    if (x.bless) TsitsitCore.BLESSINGS.forEach(b => card.appendChild(tzBlessing(b)));
    if (x.passages) card.appendChild(tzPassages());
    if (x.src) card.appendChild(tzEl('p', 'tf-src', x.src));
    return card;
}

function tzRenderWear(body) { TsitsitCore.wear(typeof riteFull === 'function' ? riteFull() : 'sefarade').forEach(x => body.appendChild(tzCard(x))); }
function tzRenderHalakhot(body) { TsitsitCore.HALAKHOT.forEach(x => body.appendChild(tzCard(x))); }

function tzBlessing(b) {
    const box = tzEl('div', 'tf-bless');
    box.appendChild(tzEl('p', 'tf-bless-title', b.title));
    const he = tzEl('p', 'tf-bless-he', b.he);
    he.lang = 'he'; he.dir = 'rtl';
    box.appendChild(he);
    const tr = tzEl('p', 'tf-bless-tr');
    tr.appendChild(tzEl('em', '', b.tr));
    box.appendChild(tr);
    box.appendChild(tzEl('p', 'tf-bless-fr', b.fr));
    return box;
}

// Les passages de la mitsva, ouverts dans le Tanakh (le retour ramène ici).
function tzPassages() {
    const box = tzEl('div', 'mz-passages');
    TsitsitCore.PASSAGES.forEach((p, i) => {
        const b = tzEl('button', 'tf-btn tf-btn-soft');
        b.type = 'button';
        b.id = 'tz-passage-' + i;
        b.appendChild(tzEl('span', 'mz-passage-label', p.label));
        b.appendChild(tzEl('span', 'mz-passage-ref', p.ref));
        b.onclick = () => {
            if (typeof tanakhOpenAt !== 'function') return;
            toolReturns.tanakh = 'screen-tool-tsitsit';
            tanakhOpenAt(p.book, p.chapter - 1, 'both', [p.from - 1, p.to - 1]);
        };
        box.appendChild(b);
    });
    return box;
}

// Une rangée de choix à cases égales (l'usage de nouage, les réponses du fil abîmé).
function tzChoice(label, options, value, onPick, id) {
    const box = tzEl('div', 'tz-q');
    box.appendChild(tzEl('p', 'tz-q-label', label));
    const row = tzEl('div', 'tz-choice');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', tx(label));
    options.forEach((o, i) => {
        const b = tzEl('button', 'tz-opt' + (o.value === value ? ' is-on' : ''), o.label);
        b.type = 'button';
        b.id = id + '-' + i;
        b.setAttribute('aria-pressed', String(o.value === value));
        b.onclick = () => { onPick(o.value); const again = toolEl(b.id); if (again) again.focus({ preventScroll: true }); };
        row.appendChild(b);
    });
    box.appendChild(row);
    return box;
}

function tzRenderMake(body) {
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade', chosen = TsitsitCore.custom(tzCustom || TsitsitCore.customFor(rite));
    const current = TsitsitCore.withRidge(chosen, tzRidge === null ? TsitsitCore.ridgeFor(rite, chosen) : tzRidge);
    const card = tzEl('section', 'tf-card');
    card.id = 'tz-knots';
    card.appendChild(tzEl('h3', 'tf-card-title', 'Les nœuds'));
    card.appendChild(tzChoice('Usage de nouage', TsitsitCore.CUSTOMS.map(c => ({ value: c.id, label: c.label })), current.id,
        v => { tzCustom = v; tzRender(); }, 'tz-custom'));
    if (!current.groups) card.appendChild(tzChoice('Façon d\'enrouler', [{ value: true, label: 'Arête en spirale' }, { value: false, label: 'Tours lisses' }], !!current.ridge,
        v => { tzRidge = v; tzRender(); }, 'tz-ridge'));
    card.appendChild(tzKnotArt(current));
    card.appendChild(tzEl('p', 'tf-intro', current.note));
    if (current.ridge) card.appendChild(tzEl('p', 'tf-intro', TsitsitCore.RIDGE_NOTE));
    if (typeof openTsitsitKnot === 'function') {
        const open3d = tzEl('button', 'action-btn-wide', 'Nouer pas à pas, en 3D');
        open3d.type = 'button';
        open3d.id = 'tz-open-3d';
        open3d.onclick = () => openTsitsitKnot(current);
        card.appendChild(open3d);
    }
    card.appendChild(tzEl('p', 'tf-src', 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 11:14 ; torah-box.com'));
    body.appendChild(card);
    TsitsitCore.MAKE.forEach(x => body.appendChild(tzCard(x)));
}

function tzRenderCheck(body) {
    const card = tzEl('section', 'tf-card');
    card.id = 'tz-check';
    card.appendChild(tzEl('h3', 'tf-card-title', 'Un fil est coupé ?'));
    card.appendChild(tzEl('p', 'tf-intro', 'Regardez un tsitsit à la fois : il a huit brins qui pendent. On suppose qu\'il était complet quand il a été attaché.'));
    card.appendChild(tzArt('strands'));
    const set = (key, v) => { tzAnswers[key] = v; tzRender(); };
    const yesNo = [{ value: true, label: 'Oui' }, { value: false, label: 'Non' }];
    const a = tzAnswers;
    card.appendChild(tzChoice('Un fil est-il coupé à l\'endroit où il passe dans le trou ?', yesNo, a.atHole, v => set('atHole', v), 'tz-hole'));
    if (a.atHole === false) {
        card.appendChild(tzChoice('Combien de brins pendants sont coupés ?', [
            { value: 0, label: 'Aucun' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3 ou plus' }
        ], a.torn, v => set('torn', v), 'tz-torn'));
        if (a.torn === 2) {
            card.appendChild(tzChoice('Reste-t-il à chacun des deux au moins 8 cm (de quoi faire une boucle) ?', yesNo, a.stubs, v => set('stubs', v), 'tz-stubs'));
            if (a.stubs === false) card.appendChild(tzChoice('Êtes-vous sûr qu\'ils viennent de deux fils différents ?', yesNo, a.sure, v => set('sure', v), 'tz-sure'));
        }
    }
    const v = TsitsitCore.verdict(a);
    const out = tzEl('div', 'tz-verdict' + (v ? ' is-' + v.status : ''));
    out.id = 'tz-verdict';
    out.setAttribute('aria-live', 'polite');
    if (v) { out.appendChild(tzEl('strong', '', v.title)); out.appendChild(tzEl('p', '', v.text)); }
    card.appendChild(out);
    card.appendChild(tzEl('p', 'tf-src', 'Choulhan Aroukh et Rema, Ora\'h \'Haïm 12:1-3, 13:1 ; Kitsour 9:13'));
    body.appendChild(card);
    TsitsitCore.CHECK_NOTES.forEach(x => body.appendChild(tzCard(x)));
}

// --- Les schémas (dessins originaux, en traits simples) -----------------------------------------------------------------------------------------
function tzShapes(parent, shapes) {
    shapes.forEach(([tag, attrs, inner, group]) => { const node = tzSvg(tag, attrs, inner || undefined); if (group) tzShapes(node, group); parent.appendChild(node); });
}
function tzDrawing(viewBox, label, shapes, extra) {
    const svg = tzSvg('svg', { viewBox: viewBox, class: 'tf-art' + (extra ? ' ' + extra : ''), role: 'img', 'aria-label': tx(label) });
    tzShapes(svg, shapes);
    return svg;
}
// Un tsitsit pendant d'un coin : quelques brins sous (x, y).
function tzFringe(x, y, len) {
    return [['path', { d: 'M' + x + ' ' + y + 'v' + len * 0.4, class: 'tz-gedil' }],
        ['path', { d: [-5, -2, 1, 4].map(dx => 'M' + x + ' ' + (y + len * 0.4) + 'q' + dx / 2 + ' ' + len * 0.3 + ' ' + dx + ' ' + len * 0.6).join(''), class: 'tz-string' }]];
}
function tzArt(id) {
    if (id === 'katan') return tzDrawing('0 0 200 140', 'Le petit talit : une encolure, les côtés ouverts, un tsitsit à chacun des quatre coins', [
        ['path', { d: 'M58 8h28c2 14 26 14 28 0h28v104H58z', class: 'tz-cloth' }],
        ...[[64, 106], [136, 106], [64, 14], [136, 14]].flatMap(([x, y]) => [['circle', { cx: x, cy: y, r: 2.4, class: 'tz-hole' }], ...tzFringe(x, y, y > 50 ? 30 : 40)])
    ]);
    if (id === 'gadol') return tzDrawing('0 0 200 140', 'Le grand talit déplié : des rayures, la bande du col et un tsitsit à chacun des quatre coins', [
        ['rect', { x: 20, y: 22, width: 160, height: 80, rx: 3, class: 'tz-cloth' }],
        ['path', { d: 'M38 22v80M46 22v80M154 22v80M162 22v80', class: 'tz-stripe' }],
        ['rect', { x: 70, y: 22, width: 60, height: 9, class: 'tz-atara' }],
        ...[[27, 29], [173, 29], [27, 95], [173, 95]].flatMap(([x, y]) => [['circle', { cx: x, cy: y, r: 2.4, class: 'tz-hole' }], ...tzFringe(x, y, y > 50 ? 40 : 30)]),
        ['text', { x: 100, y: 46, class: 'tf-label', 'text-anchor': 'middle' }, 'côté du col (atara)']
    ]);
    if (id === 'atifa') return tzAtifa();
    if (id === 'strands') return tzDrawing('0 0 200 110', 'Un tsitsit : le passage dans le trou, la partie nouée et les huit brins pendants', [
        ['path', { d: 'M20 6h80v26H20z', class: 'tz-cloth' }],
        ['circle', { cx: 80, cy: 24, r: 3, class: 'tz-hole' }],
        ['path', { d: 'M80 24v30', class: 'tz-gedil' }],
        ['path', { d: Array.from({ length: 8 }, (_, i) => 'M80 54L' + (52 + i * 8) + ' 104').join(''), class: 'tz-string' }],
        ['path', { d: 'M88 24h26M88 42h26M116 80h16', class: 'tf-arrow' }],
        ['text', { x: 118, y: 27, class: 'tf-label' }, 'le trou'],
        ['text', { x: 118, y: 45, class: 'tf-label' }, 'les nœuds'],
        ['text', { x: 136, y: 83, class: 'tf-label' }, '8 brins']
    ]);
    return null;
}
// S'envelopper du grand talit, en cinq images vues de face (la droite de celui qui le met est à gauche).
function tzAtifa() {
    const body = [['path', { d: 'M12 146C12 108 28 98 50 96C72 98 88 108 88 146Z', class: 'tf-shirt' }]];
    const face = [['path', { d: 'M43 80V98Q50 105 57 98V80Z', class: 'tf-skin' }], ['ellipse', { cx: 50, cy: 66, rx: 15, ry: 20, class: 'tf-skin' }], ['path', { d: 'M44 64v2M56 64v2M46 76q4 3 8 0', class: 'tf-crease' }]];
    const kippa = [['path', { d: 'M35 58C36 40 64 40 65 58C58 52 42 52 35 58Z', class: 'tf-hair' }]];
    const hood = [['path', { d: 'M26 102C22 62 28 34 50 34S78 62 74 102C62 94 38 94 26 102Z', class: 'tz-cloth' }]];
    const hand = (x, y) => ['circle', { cx: x, cy: y, r: 4.5, class: 'tf-skin' }];
    const end = (x, w) => [['path', { d: 'M' + x + ' 92h' + w + 'v44h-' + w + 'z', class: 'tz-cloth' }], ['path', { d: 'M' + x + ' 120h' + w + 'M' + x + ' 126h' + w, class: 'tz-stripe' }], ...tzFringe(x + w / 2, 136, 14)];
    const scarf = ['path', { d: 'M27 86C40 100 62 98 80 80L88 92C70 114 40 116 26 104Z', class: 'tz-cloth' }];
    const behind = [['path', { d: 'M74 88C88 92 93 100 94 138H80Z', class: 'tz-cloth' }], ['path', { d: 'M80 124h14M80 130h14', class: 'tz-stripe' }], ...tzFringe(87, 138, 12)];
    const back = ['path', { d: 'M58 104Q76 102 88 78M80 80l8-3 2 9', class: 'tf-arrow' }];
    // En 4, c'est le pan de gauche, encore devant en 3, qu'on soulève vers l'épaule gauche.
    const lifted = [['path', { d: 'M66 112L78 84L96 70L100 78L86 92L80 116Z', class: 'tz-cloth' }], ['path', { d: 'M84 80l6 9M89 76l6 9', class: 'tz-stripe' }], ...tzFringe(98, 76, 14)];
    const backLeft = ['path', { d: 'M78 136Q110 112 100 46M94 53l6-8 5 8', class: 'tf-arrow' }];
    const frames = [
        [...body, ...face, ...kippa, ['path', { d: 'M8 98h84v42H8z', class: 'tz-cloth' }], ['path', { d: 'M16 98v42M21 98v42M79 98v42M84 98v42', class: 'tz-stripe' }], hand(12, 98), hand(88, 98), ...tzFringe(12, 140, 12), ...tzFringe(88, 140, 12)],
        [...body, ...hood, ...face, ...kippa, ...end(30, 15), ...end(55, 15), hand(40, 108), hand(60, 108)],
        [...behind, ...body, ...hood, ...face, ...kippa, ...end(55, 15), scarf, back],
        [...behind, ...body, ...hood, ...face, ...kippa, scarf, ['path', { d: 'M30 92C46 104 64 102 82 84', class: 'tz-stripe' }], ...lifted, hand(72, 108), backLeft],
        [...body, ...hood, ...face, ...kippa, ['path', { d: 'M26 96C10 102 6 116 6 144H36C38 126 38 108 34 96Z', class: 'tz-cloth' }], ['path', { d: 'M74 96C90 102 94 116 94 144H64C62 126 62 108 66 96Z', class: 'tz-cloth' }], ['path', { d: 'M7 130h30M7 136h30M63 130h30M63 136h30', class: 'tz-stripe' }], ...tzFringe(30, 144, 12), ...tzFringe(70, 144, 12)]
    ];
    const at = [[4, 0], [112, 0], [220, 0], [58, 164], [166, 164]];
    return tzDrawing('0 0 324 326', 'S\'envelopper du grand talit en cinq étapes : le tenir, se couvrir la tête, rejeter les coins de droite puis de gauche en arrière, le laisser descendre', frames.map((shapes, i) => ['g', { transform: 'translate(' + at[i].join(' ') + ')' }, null, shapes.concat([['text', { x: 6, y: 22, class: 'tf-label tf-label-ok' }, String(i + 1)]])]), 'tz-atifa');
}
// Le tsitsit noué selon l'usage : cinq doubles nœuds, quatre intervalles de tours (groupés par trois chez 'Habad), puis les brins libres.
function tzKnotArt(c) {
    const shapes = [['path', { d: 'M40 2h70v22H40z', class: 'tz-cloth' }], ['circle', { cx: 75, cy: 16, r: 3, class: 'tz-hole' }]];
    const TURN = 3.4, GAP = 2.6;
    let y = 24;
    const knot = () => { shapes.push(['rect', { x: 66, y: y, width: 18, height: 9, rx: 4.5, class: 'tz-knot' }]); y += 11; };
    knot();
    c.windings.forEach((n, i) => {
        const groups = c.groups ? c.groups[i] : [n];
        const top = y, marks = [];
        groups.forEach((size, g) => {
            if (g) y += GAP;
            for (let t = 0; t < size; t++) { shapes.push(['path', { d: 'M68.5 ' + (y + 2.4) + 'l13 -1.6', class: 'tz-turn' }]); if (c.ridge && t % 8 < 5) marks.push(['circle', { cx: 69 + (t % 8) * 3, cy: y + 2, r: 2.1, class: 'tz-bump' }]); y += TURN; }
        });
        shapes.push(...marks);      // l'arête : visible devant, cachée derrière
        shapes.push(['text', { x: 96, y: (top + y) / 2 + 3.5, class: 'tf-label' }, String(n)]);
        y += 1.5;
        knot();
    });
    shapes.push(['path', { d: Array.from({ length: 8 }, (_, i) => 'M75 ' + y + 'q' + (i - 3.5) * 2 + ' 40 ' + (i - 3.5) * 6 + ' 118').join(''), class: 'tz-string' }]);
    return tzDrawing('0 0 150 ' + Math.ceil(y + 122), tx('Un tsitsit noué : cinq doubles nœuds et, entre eux, {a} tours').replace('{a}', c.windings.join(', ')), shapes, 'tz-knot-art');
}
