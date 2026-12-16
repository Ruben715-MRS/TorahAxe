// =========================================================================
// === TÉFILINES : la pose pas à pas, les halakhot, le miroir (outil « tefilin ») ===
// =========================================================================
// Trois onglets : « Pose » (les étapes selon le rite choisi dans les Réglages, avec des schémas dessinés ici et les bénédictions), « Halakhot », et
// « Miroir » : la caméra selfie du téléphone avec un calque (l'axe entre les yeux, la racine des cheveux, la place du boîtier). Le contenu vient de
// js/tefilinCore.js. Ouvert depuis l'accueil (Explorer › Lois et pratique, la recherche) ou depuis la mise des téfilines dans le Siddour.
// La caméra : l'image reste sur l'appareil (rien n'est enregistré ni envoyé) ; elle ne tourne que sur l'onglet Miroir et s'arrête dès qu'on le quitte,
// qu'on change d'écran ou que l'app passe en arrière-plan. Tout ce qui s'affiche passe par textContent / attributs SVG, jamais par du HTML.

const TF_MIRROR_KEY = 'tefilinMirror';
const TF_SVG = 'http://www.w3.org/2000/svg';

let tfTab = 'pose';
let tfStream = null;          // le flux de la caméra, quand elle tourne
let tfFacing = 'user';        // 'user' (selfie) | 'environment' (caméra arrière, tenue par quelqu'un d'autre)
let tfFrozen = false;
let tfSession = 0;            // chaque ouverture/fermeture : une réponse tardive de la caméra est ignorée
let tfMirror = null;          // { axis, hair } : les repères réglés (fractions de l'image)
let tfDrag = null;            // 'axis' | 'hair' pendant un glissement
let tfVisibilityBound = false;

function tfEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}
function tfSvg(tag, attrs, text) {
    const el = document.createElementNS(TF_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (text !== undefined) el.textContent = text;
    return el;
}
function tfRite() { return TefilinCore.normRite(typeof riteFull === 'function' ? riteFull() : 'sefarade'); }
const TF_RITE_NAMES = { sefarade: 'séfarade', ashkenaze: 'ashkénaze', habad: '\'Habad' };

function tfLoadMirror() {
    if (tfMirror) return tfMirror;
    try { tfMirror = TefilinCore.normMirror(JSON.parse(localStorage.getItem(TF_MIRROR_KEY) || 'null')); }
    catch (e) { tfMirror = TefilinCore.normMirror(null); }
    return tfMirror;
}
function tfSaveMirror() {
    try { localStorage.setItem(TF_MIRROR_KEY, JSON.stringify(tfMirror)); } catch (e) { /* valable pour cette séance */ }
}

// --- L'écran -----------------------------------------------------------------------------------------------------------------------------------
function toolTefilinInit(tab) {
    if (tab) tfTab = tab;
    if (!tfVisibilityBound && typeof document.addEventListener === 'function') {
        tfVisibilityBound = true;
        document.addEventListener('visibilitychange', () => { if (document.hidden && tfStream) { tfStopCamera(); tfRender(); } });
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (tfTab === 'mirror') tfDrawOverlay(); });
    }
    tfRender();
}
function tefilinBack() {
    tfStopCamera();
    toolBack('tefilin');
}
// Depuis le Siddour (la mise des téfilines) : l'écran s'ouvre sur la pose, et le retour ramène à la prière.
function openTefilinGuide(from) {
    tfTab = 'pose';
    openTool('tefilin', from || 'screen-main');
}

function tfRender() {
    const body = toolEl('tool-tefilin-body');
    if (!body) return;
    if (tfTab !== 'mirror') tfStopCamera();
    toolClear(body);
    const tabs = tfEl('div');
    tabs.id = 'tf-tabs';
    tabs.setAttribute('aria-label', 'Rubriques des téfilines');
    toolTabs(tabs, [
        { id: 'pose', label: 'Pose', btnId: 'tf-tab-pose' },
        { id: 'halakhot', label: 'Halakhot', btnId: 'tf-tab-halakhot' },
        { id: 'mirror', label: 'Miroir', btnId: 'tf-tab-mirror' }
    ], tfTab, id => { tfTab = id; tfRender(); });
    body.appendChild(tabs);

    const rite = tfEl('p', 'tf-rite');
    rite.appendChild(document.createTextNode('Selon le rite ' + TF_RITE_NAMES[tfRite()] + '. '));
    const change = tfEl('button', 'tf-link', 'Changer de rite');
    change.type = 'button';
    change.onclick = () => { if (typeof openSettings === 'function') openSettings(); };
    rite.appendChild(change);
    body.appendChild(rite);

    if (tfTab === 'halakhot') tfRenderHalakhot(body);
    else if (tfTab === 'mirror') tfRenderMirror(body);
    else tfRenderPose(body);
}

function tfBlessing(key) {
    const b = TefilinCore.BLESSINGS[key];
    const box = tfEl('div', 'tf-bless');
    box.appendChild(tfEl('p', 'tf-bless-title', b.title));
    const he = tfEl('p', 'tf-bless-he', b.he);
    he.lang = 'he'; he.dir = 'rtl';
    box.appendChild(he);
    const tr = tfEl('p', 'tf-bless-tr');
    tr.appendChild(tfEl('em', '', b.tr));
    box.appendChild(tr);
    box.appendChild(tfEl('p', 'tf-bless-fr', b.fr));
    return box;
}

function tfRenderPose(body) {
    const list = tfEl('ol', 'tf-steps');
    TefilinCore.steps(tfRite()).forEach((s, i) => {
        const li = tfEl('li', 'tf-step');
        li.id = 'tf-step-' + s.id;
        const head = tfEl('div', 'tf-step-head');
        head.appendChild(tfEl('span', 'tf-step-n', String(i + 1)));
        head.appendChild(tfEl('h3', 'tf-step-title', s.title));
        li.appendChild(head);
        const art = tfArt(s.art);
        if (art) li.appendChild(art);
        const ul = tfEl('ul', 'tf-items');
        s.items.forEach(text => ul.appendChild(tfEl('li', '', text)));
        li.appendChild(ul);
        (s.bless || []).forEach(k => li.appendChild(tfBlessing(k)));
        if (s.id === 'head') {
            const mirror = tfEl('button', 'tf-btn tf-btn-soft', 'Vérifier avec la caméra');
            mirror.type = 'button';
            mirror.id = 'tf-open-mirror';
            mirror.onclick = () => { tfTab = 'mirror'; tfRender(); };
            li.appendChild(mirror);
        }
        if (s.id === 'after') li.appendChild(tfSiddurButton());
        if (s.src) li.appendChild(tfEl('p', 'tf-src', s.src));
        list.appendChild(li);
    });
    body.appendChild(list);
    body.appendChild(tfEl('p', 'tf-note', 'Les usages varient d\'une communauté à l\'autre : en cas de doute, demandez à votre rabbin.'));
}

// Le texte de la mise des téfilines dans le Siddour du rite choisi. Ouvert depuis le Siddour, on y retourne simplement.
function tfSiddurButton() {
    const b = tfEl('button', 'tf-btn tf-btn-soft', 'Ouvrir le texte dans le Siddour');
    b.type = 'button';
    b.id = 'tf-open-siddur';
    b.onclick = () => {
        if (typeof toolReturns !== 'undefined' && toolReturns.tefilin === 'screen-tool-siddur') { tefilinBack(); return; }
        const rite = tfRite();
        if (typeof openSiddurSections === 'function') openSiddurSections([TefilinCore.siddurSection(rite)], rite === 'ashkenaze' ? 'Talit et téfilines' : 'Mise des téfilines', null, null, 'screen-tool-tefilin');
    };
    return b;
}

function tfRenderHalakhot(body) {
    TefilinCore.halakhot(tfRite()).forEach(h => {
        const card = tfEl('section', 'tf-card');
        card.id = 'tf-h-' + h.id;
        card.appendChild(tfEl('h3', 'tf-card-title', h.title));
        const ul = tfEl('ul', 'tf-items');
        h.items.forEach(text => ul.appendChild(tfEl('li', '', text)));
        card.appendChild(ul);
        if (h.zmanim && typeof openTool === 'function') {
            const z = tfEl('button', 'tf-btn tf-btn-soft', 'Voir l\'heure d\'aujourd\'hui');
            z.type = 'button';
            z.onclick = () => openTool('zmanim', 'screen-tool-tefilin');
            card.appendChild(z);
        }
        if (h.src) card.appendChild(tfEl('p', 'tf-src', h.src));
        body.appendChild(card);
    });
    body.appendChild(tfEl('p', 'tf-note', 'Un résumé pour apprendre : pour un cas particulier, demandez à votre rabbin.'));
}

// --- Les schémas (dessins originaux, en traits simples) -----------------------------------------------------------------------------------------
// Chaque schéma : une liste de formes [balise, attributs, texte?]. Les classes (tf-skin, tf-box…) donnent les couleurs, en clair comme en sombre.
const TF_ART = {
    bag: { label: 'Les deux téfilines dans leur étui', shapes: [
        ['rect', { x: 40, y: 24, width: 120, height: 92, rx: 16, class: 'tf-bag' }],
        ['rect', { x: 62, y: 52, width: 30, height: 30, rx: 3, class: 'tf-box' }],
        ['rect', { x: 56, y: 80, width: 42, height: 8, rx: 2, class: 'tf-box' }],
        ['rect', { x: 110, y: 54, width: 28, height: 28, rx: 3, class: 'tf-box' }],
        ['path', { d: 'M110 70h-8M138 70c14 0 14 26 0 26h-30', class: 'tf-strap' }],
        ['text', { x: 77, y: 104, class: 'tf-label', 'text-anchor': 'middle' }, 'tête'],
        ['text', { x: 124, y: 46, class: 'tf-label', 'text-anchor': 'middle' }, 'bras']
    ] },
    arm: { label: 'Le bras : le boîtier sur la moitié basse du biceps, incliné vers le cœur', shapes: [
        ['path', { d: 'M162 6v128', class: 'tf-body-edge' }],
        ['path', { d: 'M182 50c-6-7-16-1-10 7l10 9 10-9c6-8-4-14-10-7z', class: 'tf-heart' }],
        ['rect', { x: 92, y: 8, width: 52, height: 90, rx: 24, class: 'tf-skin' }],
        ['rect', { x: 96, y: 92, width: 44, height: 44, rx: 18, class: 'tf-skin' }],
        ['rect', { x: 88, y: 53, width: 60, height: 41, rx: 6, class: 'tf-zone' }],
        ['path', { d: 'M84 52h68', class: 'tf-guide' }],
        ['path', { d: 'M93 84c16 6 34 6 50 0', class: 'tf-strap' }],
        ['g', { transform: 'rotate(14 120 72)' }, [
            ['rect', { x: 109, y: 60, width: 22, height: 22, rx: 2, class: 'tf-box' }],
            ['rect', { x: 105, y: 80, width: 30, height: 5, rx: 1, class: 'tf-box' }]
        ]],
        ['circle', { cx: 140, cy: 84, r: 3.6, class: 'tf-knot' }],
        ['path', { d: 'M146 70l20-6', class: 'tf-arrow' }],
        ['text', { x: 4, y: 28, class: 'tf-label' }, 'moitié haute'],
        ['text', { x: 4, y: 39, class: 'tf-label tf-label-no' }, 'pas ici'],
        ['text', { x: 4, y: 70, class: 'tf-label' }, 'moitié basse'],
        ['text', { x: 4, y: 81, class: 'tf-label tf-label-ok' }, 'ici'],
        ['text', { x: 4, y: 118, class: 'tf-label' }, 'coude'],
        ['text', { x: 170, y: 82, class: 'tf-label' }, 'cœur']
    ] },
    wrap: { label: 'Les sept tours de la lanière autour de l\'avant-bras', shapes: [
        ['path', { d: 'M14 46c40-6 120-4 172 6v30c-52 8-132 10-172 4z', class: 'tf-skin' }],
        // La lanière qui descend du haut du bras et passe le coude : elle ne fait pas partie des sept tours.
        ['path', { d: 'M8 36c14 4 22 14 26 26s0 22-10 26', class: 'tf-strap tf-strap-free' }],
        ['path', { d: 'M48 42l-6 46M66 42l-6 46M84 42l-6 46M102 42l-6 46M120 43l-6 46M138 45l-6 45M156 47l-6 43', class: 'tf-strap' }],
        ['text', { x: 4, y: 104, class: 'tf-label tf-label-free' }, 'ne compte pas'],
        ['text', { x: 100, y: 126, class: 'tf-label', 'text-anchor': 'middle' }, '7 tours, entre le coude et le poignet'],
        ['text', { x: 14, y: 30, class: 'tf-label' }, 'coude'],
        ['text', { x: 186, y: 30, class: 'tf-label', 'text-anchor': 'end' }, 'poignet']
    ] },
    head: { label: 'La tête : le boîtier au-dessus de la racine des cheveux, centré entre les yeux', shapes: [
        ['g', { transform: 'translate(24 0)' }, [
            ['ellipse', { cx: 100, cy: 82, rx: 44, ry: 54, class: 'tf-skin' }],
            ['path', { d: 'M56 76c-4-40 16-60 44-60s48 20 44 60c-8-18-22-28-44-28s-36 10-44 28z', class: 'tf-hair' }],
            ['rect', { x: 84, y: 16, width: 32, height: 32, class: 'tf-zone' }],
            ['path', { d: 'M58 72c10-16 24-24 42-24s32 8 42 24', class: 'tf-guide' }],
            ['path', { d: 'M100 6v132', class: 'tf-guide' }],
            ['path', { d: 'M57 44c20-6 66-6 86 0', class: 'tf-strap' }],
            ['rect', { x: 89, y: 22, width: 22, height: 20, rx: 2, class: 'tf-box' }],
            ['rect', { x: 86, y: 40, width: 28, height: 5, rx: 1, class: 'tf-box' }],
            ['ellipse', { cx: 84, cy: 88, rx: 6, ry: 3, class: 'tf-eye' }],
            ['ellipse', { cx: 116, cy: 88, rx: 6, ry: 3, class: 'tf-eye' }],
            ['path', { d: 'M100 92v16h-5', class: 'tf-line' }]
        ]],
        ['path', { d: 'M54 66l30-2', class: 'tf-arrow' }],
        ['text', { x: 4, y: 62, class: 'tf-label' }, 'racine des'],
        ['text', { x: 4, y: 73, class: 'tf-label' }, 'cheveux'],
        ['text', { x: 4, y: 22, class: 'tf-label tf-label-ok' }, 'boîtier ici'],
        ['text', { x: 4, y: 132, class: 'tf-label' }, 'axe du nez'],
        ['path', { d: 'M58 128l60-6', class: 'tf-arrow' }]
    ] },
    back: { label: 'Derrière la tête : le nœud au centre, sur la base du crâne', shapes: [
        ['rect', { x: 100, y: 96, width: 40, height: 42, rx: 8, class: 'tf-skin' }],
        ['circle', { cx: 120, cy: 60, r: 46, class: 'tf-hair' }],
        ['path', { d: 'M75 52c20 8 70 8 90 0', class: 'tf-strap' }],
        ['path', { d: 'M76 54c10 18 28 34 40 42M164 54c-10 18-28 34-40 42', class: 'tf-strap' }],
        ['path', { d: 'M110 94h20v10h-6v-4h-14z', class: 'tf-box' }],
        ['path', { d: 'M116 104c-8 12-20 22-34 30M124 104c8 12 20 22 34 30', class: 'tf-strap' }],
        ['path', { d: 'M120 8v130', class: 'tf-guide' }],
        ['text', { x: 4, y: 90, class: 'tf-label' }, 'nœud : base'],
        ['text', { x: 4, y: 101, class: 'tf-label' }, 'du crâne'],
        ['path', { d: 'M58 96l48 2', class: 'tf-arrow' }],
        ['text', { x: 4, y: 128, class: 'tf-label tf-label-no' }, 'pas sur le cou']
    ] },
    hand: { label: 'La main : trois tours autour du majeur', shapes: [
        ['rect', { x: 62, y: 70, width: 76, height: 62, rx: 18, class: 'tf-skin' }],
        ['rect', { x: 64, y: 30, width: 15, height: 48, rx: 7, class: 'tf-skin' }],
        ['rect', { x: 82, y: 14, width: 16, height: 62, rx: 8, class: 'tf-skin' }],
        ['rect', { x: 101, y: 22, width: 15, height: 54, rx: 7, class: 'tf-skin' }],
        ['rect', { x: 119, y: 40, width: 13, height: 40, rx: 6, class: 'tf-skin' }],
        ['rect', { x: 44, y: 76, width: 15, height: 42, rx: 7, transform: 'rotate(-38 52 112)', class: 'tf-skin' }],
        ['path', { d: 'M80 38h20M80 60h20M80 68h20', class: 'tf-strap' }],
        ['path', { d: 'M90 70c-6 14-16 26-26 34M64 104c24 6 50 6 74-4', class: 'tf-strap' }],
        ['text', { x: 146, y: 30, class: 'tf-label' }, '1 tour'],
        ['text', { x: 146, y: 64, class: 'tf-label' }, '2 tours'],
        ['path', { d: 'M144 28l-42 9M144 62l-42 3', class: 'tf-arrow' }]
    ] },
    siddur: { label: 'Le Siddour', shapes: [
        ['path', { d: 'M100 30c-20-10-44-10-64-4v88c20-6 44-6 64 4 20-10 44-10 64-4V26c-20-6-44-6-64 4z', class: 'tf-bag' }],
        ['path', { d: 'M100 30v88', class: 'tf-line' }],
        ['path', { d: 'M50 46h38M50 58h38M50 70h30M112 46h38M112 58h38M120 70h30', class: 'tf-line' }]
    ] }
};
function tfShapes(parent, shapes) {
    shapes.forEach(([tag, attrs, inner]) => {
        if (Array.isArray(inner)) { const g = tfSvg(tag, attrs); tfShapes(g, inner); parent.appendChild(g); }
        else parent.appendChild(tfSvg(tag, attrs, inner));
    });
}
function tfArt(id) {
    const art = TF_ART[id];
    if (!art) return null;
    const svg = tfSvg('svg', { viewBox: '0 0 200 140', class: 'tf-art', role: 'img', 'aria-label': art.label });
    tfShapes(svg, art.shapes);
    return svg;
}

// --- Le miroir ---------------------------------------------------------------------------------------------------------------------------------
function tfCameraAvailable() {
    return typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function';
}

function tfRenderMirror(body) {
    tfLoadMirror();
    const intro = tfEl('p', 'tf-intro', tfFacing === 'user'
        ? 'Votre téléphone sert de miroir. Glissez la ligne horizontale sur la racine de vos cheveux d\'origine et la ligne verticale entre vos yeux : le carré montre où poser le boîtier.'
        : 'Caméra arrière : une autre personne vérifie le nœud derrière votre tête (au centre, sur la base du crâne) ou la téfila du bras.');
    body.appendChild(intro);

    const stage = tfEl('div', 'tf-stage' + (tfFacing === 'user' ? ' is-selfie' : ''));
    stage.id = 'tf-stage';
    const video = tfEl('video', 'tf-video');
    video.id = 'tf-video';
    video.setAttribute('playsinline', '');
    video.setAttribute('autoplay', '');
    video.muted = true;
    stage.appendChild(video);
    const overlay = tfSvg('svg', { class: 'tf-overlay', id: 'tf-overlay', 'aria-hidden': 'true' });
    stage.appendChild(overlay);
    const status = tfEl('p', 'tf-stage-status');
    status.id = 'tf-status';
    status.setAttribute('aria-live', 'polite');
    stage.appendChild(status);
    body.appendChild(stage);
    tfBindDrag(stage);

    const controls = tfEl('div', 'tf-controls');
    const main = tfEl('button', 'tf-btn', tfStream ? 'Arrêter la caméra' : 'Ouvrir la caméra');
    main.type = 'button';
    main.id = 'tf-camera';
    main.onclick = () => { if (tfStream) { tfStopCamera(); tfRender(); } else tfStartCamera(); };
    controls.appendChild(main);
    const freeze = tfEl('button', 'tf-btn tf-btn-soft', tfFrozen ? 'Reprendre' : 'Figer l\'image');
    freeze.type = 'button';
    freeze.id = 'tf-freeze';
    freeze.disabled = !tfStream;
    freeze.onclick = () => tfToggleFreeze();
    controls.appendChild(freeze);
    const flip = tfEl('button', 'tf-btn tf-btn-soft', tfFacing === 'user' ? 'Caméra arrière' : 'Caméra selfie');
    flip.type = 'button';
    flip.id = 'tf-flip';
    flip.onclick = () => { tfFacing = tfFacing === 'user' ? 'environment' : 'user'; const was = !!tfStream; tfStopCamera(); tfRender(); if (was) tfStartCamera(); };
    controls.appendChild(flip);
    body.appendChild(controls);

    // Les mêmes réglages au clavier ou d'un doigt, sans glisser.
    if (tfFacing === 'user') {
        const nudge = tfEl('div', 'tf-nudge');
        nudge.setAttribute('role', 'group');
        nudge.setAttribute('aria-label', 'Ajuster les repères');
        [['hair', -0.01, 'Racine plus haut', '▲'], ['hair', 0.01, 'Racine plus bas', '▼'], ['axis', -0.01, 'Axe vers la gauche', '◀'], ['axis', 0.01, 'Axe vers la droite', '▶']].forEach(([key, step, label, sign]) => {
            const b = tfEl('button', 'tf-nudge-btn', sign);
            b.type = 'button';
            b.setAttribute('aria-label', label);
            b.title = label;
            b.onclick = () => { tfMirror = TefilinCore.normMirror(Object.assign({}, tfMirror, { [key]: tfMirror[key] + step })); tfSaveMirror(); tfDrawOverlay(); };
            nudge.appendChild(b);
        });
        const reset = tfEl('button', 'tf-link', 'Recentrer');
        reset.type = 'button';
        reset.onclick = () => { tfMirror = TefilinCore.normMirror(TefilinCore.MIRROR_DEFAULT); tfSaveMirror(); tfDrawOverlay(); };
        nudge.appendChild(reset);
        body.appendChild(nudge);
    }

    const checks = tfEl('ul', 'tf-items tf-checks');
    (tfFacing === 'user' ? [
        'Tout le boîtier, base comprise, est au-dessus de la ligne des cheveux.',
        'Il est centré sur la ligne verticale, entre les yeux.',
        'Les lanières sont face noire vers l\'extérieur, bien serrées.'
    ] : [
        'Le nœud est au centre, juste au-dessus de la nuque, sur l\'os du crâne.',
        'Au bras : le boîtier est sur la moitié basse du biceps, tourné vers le cœur.'
    ]).forEach(text => checks.appendChild(tfEl('li', '', text)));
    body.appendChild(checks);
    body.appendChild(tfEl('p', 'tf-note', 'L\'image reste sur votre téléphone : rien n\'est enregistré ni envoyé. Le calque est une aide : la caméra ne peut pas savoir où était la racine d\'origine de vos cheveux. En cas de doute, demandez à votre rabbin.'));

    if (tfStream) { video.srcObject = tfStream; tfPlay(video); }
    tfStatus(tfStream ? '' : 'Touchez « Ouvrir la caméra ».');
    tfDrawOverlay();
}

function tfStatus(text) {
    const s = toolEl('tf-status');
    if (s) { s.textContent = text; s.classList.toggle('hidden', !text); }
}
function tfPlay(video) {
    try { const p = video.play(); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (e) { /* lecture refusée : l'image reste figée */ }
}

function tfStartCamera() {
    if (!tfCameraAvailable()) { tfStatus('Cet appareil ou ce navigateur ne permet pas d\'utiliser la caméra ici.'); return; }
    const session = ++tfSession;
    tfFrozen = false;
    tfStatus('Ouverture de la caméra…');
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: tfFacing, width: { ideal: 1280 }, height: { ideal: 960 } } }).then(stream => {
        // Entre-temps, on a quitté l'onglet ou l'écran : on rend la caméra tout de suite.
        if (session !== tfSession || tfTab !== 'mirror') { stream.getTracks().forEach(tr => tr.stop()); return; }
        tfStream = stream;
        tfRender();
    }).catch(err => {
        if (session !== tfSession) return;
        const name = err && err.name;
        tfStatus(name === 'NotAllowedError' || name === 'SecurityError'
            ? 'L\'accès à la caméra est refusé : autorisez-le dans les réglages de votre téléphone (Confidentialité › Caméra › TorahAxe).'
            : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'Aucune caméra disponible sur cet appareil.' : 'La caméra n\'a pas pu s\'ouvrir. Réessayez.');
    });
}

function tfStopCamera() {
    tfSession++;
    tfFrozen = false;
    tfDrag = null;
    if (tfStream) { tfStream.getTracks().forEach(tr => tr.stop()); tfStream = null; }
    const video = toolEl('tf-video');
    if (video) { try { video.pause(); } catch (e) { /* déjà arrêtée */ } video.srcObject = null; }
}

function tfToggleFreeze() {
    const video = toolEl('tf-video');
    if (!video || !tfStream) return;
    tfFrozen = !tfFrozen;
    if (tfFrozen) video.pause(); else tfPlay(video);
    const b = toolEl('tf-freeze');
    if (b) b.textContent = tfFrozen ? 'Reprendre' : 'Figer l\'image';
}

// Le calque, à la taille réelle de la scène : l'ovale du visage, l'axe, la ligne des cheveux, la place du boîtier.
function tfDrawOverlay() {
    const svg = toolEl('tf-overlay');
    const stage = toolEl('tf-stage');
    if (!svg || !stage) return;
    const w = stage.clientWidth || 300, h = stage.clientHeight || 400;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const g = TefilinCore.mirrorGuide(w, h, tfLoadMirror());
    if (tfFacing !== 'user') {
        svg.appendChild(tfSvg('line', { x1: w / 2, y1: 0, x2: w / 2, y2: h, class: 'tf-ov-axis' }));
        return;
    }
    svg.appendChild(tfSvg('ellipse', { cx: g.oval.cx, cy: g.oval.cy, rx: g.oval.rx, ry: g.oval.ry, class: 'tf-ov-oval' }));
    svg.appendChild(tfSvg('rect', { x: g.box.x, y: g.box.y, width: g.box.w, height: g.box.h, rx: 3, class: 'tf-ov-box' }));
    svg.appendChild(tfSvg('line', { x1: g.axisX, y1: 0, x2: g.axisX, y2: h, class: 'tf-ov-axis' }));
    svg.appendChild(tfSvg('line', { x1: 0, y1: g.hairY, x2: w, y2: g.hairY, class: 'tf-ov-hair' }));
    svg.appendChild(tfSvg('circle', { cx: Math.min(w - 18, g.axisX + g.oval.rx + 10), cy: g.hairY, r: 9, class: 'tf-ov-handle' }));
    svg.appendChild(tfSvg('circle', { cx: g.axisX, cy: Math.min(h - 18, g.oval.cy + g.oval.ry * 0.55), r: 9, class: 'tf-ov-handle' }));
    svg.appendChild(tfSvg('text', { x: 10, y: Math.max(14, g.hairY - 8), class: 'tf-ov-label' }, 'racine des cheveux'));
    svg.appendChild(tfSvg('text', { x: g.box.x + g.box.w / 2, y: Math.max(14, g.box.y - 6), 'text-anchor': 'middle', class: 'tf-ov-label' }, 'boîtier'));
}

// Glisser d'un doigt : on prend le repère le plus proche (la ligne des cheveux ou l'axe) et on le suit.
function tfBindDrag(stage) {
    const point = e => {
        const r = stage.getBoundingClientRect();
        return { x: (e.clientX - r.left) / (r.width || 1), y: (e.clientY - r.top) / (r.height || 1) };
    };
    stage.addEventListener('pointerdown', e => {
        if (tfFacing !== 'user') return;
        const p = point(e);
        tfDrag = Math.abs(p.y - tfMirror.hair) * 1.4 <= Math.abs(p.x - tfMirror.axis) ? 'hair' : 'axis';
        if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà relâché */ } }
        tfMove(p);
        e.preventDefault();
    });
    stage.addEventListener('pointermove', e => { if (tfDrag) { tfMove(point(e)); e.preventDefault(); } });
    const end = () => { if (tfDrag) { tfDrag = null; tfSaveMirror(); } };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
}
function tfMove(p) {
    tfMirror = TefilinCore.normMirror(Object.assign({}, tfMirror, tfDrag === 'hair' ? { hair: p.y } : { axis: p.x }));
    tfDrawOverlay();
}
