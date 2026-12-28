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
    if (text !== undefined) el.textContent = tx(text);
    return el;
}
function tfSvg(tag, attrs, text) {
    const el = document.createElementNS(TF_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (text !== undefined) el.textContent = tx(text);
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
    tabs.setAttribute('aria-label', tx('Rubriques des téfilines'));
    toolTabs(tabs, [
        { id: 'pose', label: tx('Pose'), btnId: 'tf-tab-pose' },
        { id: 'halakhot', label: tx('Halakhot'), btnId: 'tf-tab-halakhot' },
        { id: 'mirror', label: tx('Miroir'), btnId: 'tf-tab-mirror' }
    ].concat(typeof tfdHidden === 'function' && !tfdHidden() ? [{ id: 'suivi', label: t('tools.tfd_tab'), btnId: 'tf-tab-suivi' }] : []), tfTab, id => { tfTab = id; tfRender(); });
    body.appendChild(tabs);

    const rite = tfEl('p', 'tf-rite');
    rite.appendChild(document.createTextNode(tx('Selon le rite {rite}.', { rite: tx(TF_RITE_NAMES[tfRite()]) }) + ' '));
    const change = tfEl('button', 'tf-link', 'Changer de rite');
    change.type = 'button';
    change.onclick = () => { if (typeof openSettings === 'function') openSettings('profil'); };
    rite.appendChild(change);
    body.appendChild(rite);

    if (tfTab === 'halakhot') tfRenderHalakhot(body);
    else if (tfTab === 'mirror') tfRenderMirror(body);
    else if (tfTab === 'suivi' && typeof tfdRenderTab === 'function') tfdRenderTab(body, tfRender);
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
    // Le guide en 3D suit l'usage séfarade : on ne le montre pas aux autres rites.
    if (tfRite() === 'sefarade' && typeof openTefilinArm === 'function') {
        const guides = uiList();
        [['Téfilin du bras', TefilinArmCore.STEPS, openTefilinArm, 'tf-open-3d'], ['Téfilin de la tête', TefilinHeadCore.WEAR, openTefilinHead, 'tf-open-head'], ['Régler le nœud de la tête', TefilinHeadCore.KNOT_BIG, openTefilinKnot, 'tf-open-knot']].forEach(([title, steps, onClick, id]) => {
            const row = uiLinkRow({ title: tx(title), onClick, id });
            row.appendChild(uiNode('span', 'ui-row-value', tx('{n} étapes', { n: steps.length })));
            guides.appendChild(row);
        });
        body.append(uiListHead(tx('Pas à pas, en 3D')), guides);
    }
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
        if (typeof openSiddurSections === 'function') openSiddurSections([TefilinCore.siddurSection(rite)], tx(rite === 'ashkenaze' ? 'Talit et téfilines' : 'Mise des téfilines'), null, null, 'screen-tool-tefilin');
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
// Les deux boîtiers, dessinés une fois pour les schémas parts et bag.
const TF_ARM_BOX = [
    ['rect', { x: 86, y: 95, width: 26, height: 8, rx: 1, class: 'tf-box-side' }],
    ['rect', { x: 16, y: 90, width: 74, height: 14, rx: 2, class: 'tf-box' }],
    ['path', { d: 'M28 50l12-10h42l-12 10z', class: 'tf-box-side' }],
    ['path', { d: 'M70 50l12-10v42l-12 10z', class: 'tf-box-side' }],
    ['rect', { x: 28, y: 50, width: 42, height: 42, class: 'tf-box' }],
];
const TF_HEAD_BOX = [
    ['rect', { x: 140, y: 90, width: 74, height: 14, rx: 2, class: 'tf-box' }],
    ['path', { d: 'M150 50l12-10h40l-12 10z', class: 'tf-box-side' }],
    ['path', { d: 'M153 47.5h40M156 45h40M159 42.5h40', class: 'tf-groove' }],
    ['path', { d: 'M190 50l12-10v42l-12 10z', class: 'tf-box-side' }],
    ['path', { d: 'M193 47.5v42M196 45v42M199 42.5v42', class: 'tf-groove' }],
    ['rect', { x: 150, y: 50, width: 40, height: 42, class: 'tf-box' }],
    // Le chin à quatre branches (côté gauche de celui qui les porte) : sa pointe touche la base.
    ['path', { d: 'M170 90L156 60M170 90l-5-32M170 90l5-32M170 90l14-30', class: 'tf-shin-line' }],
    ['path', { d: 'M154 60h4M163 58h4M173 58h4M182 60h4', class: 'tf-shin-line tf-shin-head' }],
];
// Le téfilin vu de trois quarts : la base (titoura) posée en (x, y), le boîtier de côté s au-dessus.
function tfBoxShapes(x, y, s, angle) {
    const l = x - s / 2, top = y - 5 - s, d = Math.round(s / 4);
    return ['g', { transform: 'rotate(' + angle + ' ' + x + ' ' + (y - s / 2) + ')' }, [
        ['rect', { x: x - s * 0.74, y: y - 6, width: s * 1.48, height: 7, rx: 1.5, class: 'tf-box' }],
        ['path', { d: 'M' + l + ' ' + top + 'l' + d + ' ' + -d + 'h' + s + 'l' + -d + ' ' + d + 'z', class: 'tf-box-side' }],
        ['path', { d: 'M' + (l + s) + ' ' + top + 'l' + d + ' ' + -d + 'v' + s + 'l' + -d + ' ' + d + 'z', class: 'tf-box-side' }],
        ['rect', { x: l, y: top, width: s, height: s, rx: 1, class: 'tf-box' }]
    ]];
}
// Le bras gauche vu par celui qui met les téfilines (le corps à droite), manche relevée. Commun au placement et au serrage.
const TF_ARM = [
    ['path', { d: 'M150 0C176 4 204 12 214 34V184H172C170 130 164 76 154 40Z', class: 'tf-shirt' }],
    ['path', { d: 'M106 30C100 54 96 70 99 92C101 110 108 120 108 132C106 146 103 154 106 166C108 174 110 178 112 184H142C144 168 150 156 148 142C147 134 143 130 145 124C152 112 159 100 158 82C157 62 154 50 154 30Z', class: 'tf-skin' }],
    ['path', { d: 'M147 44C154 66 154 92 142 118C146 104 148 70 141 44Z', class: 'tf-shade' }],
    ['path', { d: 'M110 130c9 5 22 5 32-1', class: 'tf-crease' }],
    ['path', { d: 'M100 0H156L158 28C140 34 118 34 101 28Z', class: 'tf-shirt' }],
    ['path', { d: 'M98 25C118 33 142 33 160 25L161 38C142 46 118 46 99 38Z', class: 'tf-shirt' }],
    ['path', { d: 'M104 34c16 5 34 5 50 0', class: 'tf-shirt-line' }]
];
const TF_ART = {
    parts: { label: 'Les deux téfilines : le boîtier, sa base, le passage de la lanière, la lettre chin', viewBox: '0 0 240 150', shapes: [
        // Le bras (à gauche) : un boîtier lisse. La tête (à droite) : la lettre ש sur le côté, quatre compartiments.
        ['path', { d: 'M110 99c10 0 16 10 16 22v26', class: 'tf-strap' }],
        ...TF_ARM_BOX,
        ['circle', { cx: 100, cy: 110, r: 4, class: 'tf-knot' }],
        ['path', { d: 'M152 100c-6 6-9 14-8 30M162 100c-2 8 0 20 3 30', class: 'tf-strap' }],
        ...TF_HEAD_BOX,
        ['text', { x: 4, y: 14, class: 'tf-label' }, 'le boîtier (bayit)'],
        ['path', { d: 'M30 18l14 26', class: 'tf-arrow' }],
        ['text', { x: 236, y: 14, class: 'tf-label', 'text-anchor': 'end' }, 'chin à 4 branches'],
        ['path', { d: 'M206 18l-30 44', class: 'tf-arrow' }],
        ['text', { x: 120, y: 62, class: 'tf-label', 'text-anchor': 'middle' }, 'la base'],
        ['text', { x: 120, y: 73, class: 'tf-label', 'text-anchor': 'middle' }, '(titoura)'],
        ['path', { d: 'M104 78l-14 12M136 78l8 12', class: 'tf-arrow' }],
        ['text', { x: 4, y: 122, class: 'tf-label' }, 'passage de'],
        ['text', { x: 4, y: 133, class: 'tf-label' }, 'la lanière'],
        ['path', { d: 'M56 122l28-20', class: 'tf-arrow' }],
        ['text', { x: 53, y: 147, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, 'bras : lisse'],
        ['text', { x: 236, y: 111, class: 'tf-label', 'text-anchor': 'end' }, '3 traits :'],
        ['text', { x: 236, y: 122, class: 'tf-label', 'text-anchor': 'end' }, '4 compar-'],
        ['text', { x: 236, y: 133, class: 'tf-label', 'text-anchor': 'end' }, 'timents'],
        ['path', { d: 'M222 102l-20-36', class: 'tf-arrow' }],
        ['text', { x: 236, y: 147, class: 'tf-label tf-label-ok', 'text-anchor': 'end' }, 'tête : 4 parties']
    ] },
    tighten: { label: 'La bénédiction, puis on serre la lanière de l\'autre main, sans bouger le boîtier', viewBox: '0 0 220 184', shapes: [
        ...TF_ARM,
        ['path', { d: 'M103 112C117 122 140 122 156 108', class: 'tf-strap' }],
        tfBoxShapes(131, 116, 20, 14),
        ['path', { d: 'M152 112C166 120 170 136 172 150', class: 'tf-strap' }],
        // La main droite, qui pince la lanière et la tire : le poignet et sa manche viennent du bas à droite.
        ['path', { d: 'M214 156L190 146C184 142 178 141 170 144C164 146 164 153 170 154L178 156C172 158 168 164 172 167C170 172 174 176 179 174C180 179 186 180 192 178L214 180Z', class: 'tf-skin' }],
        ['path', { d: 'M178 156c5 0 9 1 12 3M172 167c6-1 11 0 15 2M179 174c4-1 8 0 11 1', class: 'tf-crease' }],
        ['path', { d: 'M206 150L220 150V184H204Z', class: 'tf-shirt' }],
        ['path', { d: 'M190 108v24M184 126l6 8 6-8', class: 'tf-arrow' }],
        ['text', { x: 4, y: 54, class: 'tf-label' }, '1. la bénédiction'],
        ['text', { x: 4, y: 76, class: 'tf-label' }, '2. on tire la'],
        ['text', { x: 4, y: 88, class: 'tf-label' }, 'lanière'],
        ['text', { x: 4, y: 140, class: 'tf-label tf-label-ok' }, 'le boîtier'],
        ['text', { x: 4, y: 152, class: 'tf-label tf-label-ok' }, 'ne bouge pas']
    ] },
    bag: { label: 'L\'étui de velours et les deux téfilines : le téfilin du bras sort le premier, puis celui de la tête', viewBox: '0 0 200 148', shapes: [
        // L'étui brodé, derrière.
        ['rect', { x: 34, y: 4, width: 132, height: 76, rx: 10, class: 'tf-velvet' }],
        ['rect', { x: 41, y: 11, width: 118, height: 62, rx: 6, class: 'tf-embroidery' }],
        ['path', { d: 'M46 18h12M46 18v10M154 18h-12M154 18v10', class: 'tf-embroidery' }],
        ['text', { x: 100, y: 39, class: 'tf-embroidery-text', 'text-anchor': 'middle', direction: 'rtl' }, 'תפילין'],
        // La tête à gauche, le bras à droite (sens de lecture de l'hébreu : on commence à droite).
        ['path', { d: 'M20 124C4 120 4 98 20 92M74 124c12-2 16-18 6-30', class: 'tf-strap' }],
        ['g', { transform: 'translate(-91 46) scale(.78)' }, TF_HEAD_BOX],
        ['path', { d: 'M186 123c14-4 14-26 0-34', class: 'tf-strap' }],
        ['g', { transform: 'translate(100 46) scale(.78)' }, TF_ARM_BOX],
        ['text', { x: 141, y: 144, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '1. le bras'],
        ['text', { x: 47, y: 144, class: 'tf-label', 'text-anchor': 'middle' }, '2. la tête']
    ] },
    arm: { label: 'Le bras : le boîtier sur la moitié basse du biceps, incliné vers le cœur', viewBox: '0 0 220 184', shapes: [
        ...TF_ARM,
        ['path', { d: 'M94 82h68', class: 'tf-guide' }],
        ['rect', { x: 100, y: 85, width: 58, height: 36, rx: 6, class: 'tf-zone' }],
        ['path', { d: 'M103 112C117 122 140 122 156 108', class: 'tf-strap' }],
        tfBoxShapes(131, 116, 20, 14),
        ['path', { d: 'M148 118l8-4 2 7', class: 'tf-strap tf-strap-thin' }],
        ['path', { d: 'M149 96L178 74', class: 'tf-arrow' }],
        ['path', { d: 'M190 74c-16-10-13-22-5-22 3 0 5 2 5 4 0-2 2-4 5-4 8 0 11 12-5 22z', class: 'tf-heart' }],
        ['text', { x: 190, y: 88, class: 'tf-label', 'text-anchor': 'middle' }, 'cœur'],
        ['text', { x: 4, y: 56, class: 'tf-label' }, 'moitié haute'],
        ['text', { x: 4, y: 68, class: 'tf-label tf-label-no' }, 'pas ici'],
        ['text', { x: 4, y: 100, class: 'tf-label' }, 'moitié basse'],
        ['text', { x: 4, y: 112, class: 'tf-label tf-label-ok' }, 'ici'],
        ['text', { x: 4, y: 136, class: 'tf-label' }, 'pli du coude'],
        ['path', { d: 'M70 133h34', class: 'tf-lead' }]
    ] },
    wrap: { label: 'Les sept tours de la lanière autour de l\'avant-bras, entre le coude et le poignet', viewBox: '0 0 260 150', shapes: [
        // Le bas du haut du bras, l'avant-bras, puis la main.
        ['path', { d: 'M6 14C16 8 30 8 38 14C40 30 44 40 56 42C50 60 46 90 52 106C40 112 24 110 16 100C10 70 8 40 6 14Z', class: 'tf-skin' }],
        ['path', { d: 'M30 46C70 30 130 52 188 62C200 58 210 54 222 58L250 64C256 66 255 72 249 72L228 71L252 76C258 78 256 84 250 83L228 80L247 86C252 89 249 94 243 92L222 88L232 94C235 98 230 101 225 98C214 92 200 92 188 88C130 92 80 116 30 104C16 90 16 62 30 46Z', class: 'tf-skin' }],
        ['path', { d: 'M196 64C206 66 214 74 232 62C238 58 242 64 236 68C226 76 216 80 204 76', class: 'tf-skin' }],
        ['path', { d: 'M34 98C80 108 130 86 186 84C130 96 82 114 34 104Z', class: 'tf-shade' }],
        // La lanière qui descend du haut du bras et passe le coude : elle ne fait pas partie des sept tours.
        ['path', { d: 'M10 36C30 40 46 56 46 72S38 96 30 102', class: 'tf-strap tf-strap-free' }],
        ['path', { d: 'M65 40.3C69 63.8 64 90.5 57 107.3M83 41.5C87 64.3 82 90.3 75 106.6M101 44.0C105 65.1 100 89.2 93 104.3M119 47.5C123 66.2 118 87.6 111 101.0M137 51.4C141 67.5 136 85.8 129 97.3M155 55.4C159 68.8 154 84.1 147 93.7M173 59.2C177 70.2 172 82.8 165 90.6', class: 'tf-strap' }],
        ['text', { x: 65, y: 33.3, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '1'],
        ['text', { x: 83, y: 34.5, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '2'],
        ['text', { x: 101, y: 37.0, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '3'],
        ['text', { x: 119, y: 40.5, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '4'],
        ['text', { x: 137, y: 44.4, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '5'],
        ['text', { x: 155, y: 48.4, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '6'],
        ['text', { x: 173, y: 52.2, class: 'tf-label tf-label-ok', 'text-anchor': 'middle' }, '7'],
        ['text', { x: 4, y: 130, class: 'tf-label tf-label-free' }, 'ne compte pas'],
        ['path', { d: 'M30 120l6-18', class: 'tf-lead' }],
        ['text', { x: 92, y: 130, class: 'tf-label' }, 'coude → poignet : 7 tours']
    ] },
    head: { label: 'La tête : le boîtier au-dessus de la racine des cheveux, centré entre les yeux', viewBox: '0 0 240 190', shapes: [
        ['path', { d: 'M62 190C66 164 92 158 118 156L118 140H162V156C188 158 214 164 218 190Z', class: 'tf-shirt' }],
        ['path', { d: 'M121 130V158C130 170 150 170 159 158V130Z', class: 'tf-skin' }],
        ['ellipse', { cx: 93, cy: 96, rx: 8, ry: 13, class: 'tf-skin' }],
        ['ellipse', { cx: 187, cy: 96, rx: 8, ry: 13, class: 'tf-skin' }],
        ['path', { d: 'M96 78C96 36 114 22 140 22S184 36 184 78C184 104 180 122 166 138C158 147 150 151 140 151S122 147 114 138C100 122 96 104 96 78Z', class: 'tf-skin' }],
        ['path', { d: 'M94 90C86 40 106 16 140 16S194 40 186 90C182 78 182 66 178 58C170 46 158 42 140 42S110 46 102 58C98 66 98 78 94 90Z', class: 'tf-hair' }],
        ['path', { d: 'M106 27C112 10 126 7 140 7S168 10 174 27C160 19 150 17 140 17S120 19 106 27Z', class: 'tf-kippa' }],
        ['rect', { x: 122, y: 14, width: 36, height: 30, rx: 4, class: 'tf-zone' }],
        ['path', { d: 'M110 84q10-6 21-1M149 83q11-5 21 1', class: 'tf-brow' }],
        ['path', { d: 'M112 94q9-7 18 0q-9 6-18 0zM150 94q9-7 18 0q-9 6-18 0z', class: 'tf-eyewhite' }],
        ['circle', { cx: 121, cy: 94, r: 3, class: 'tf-eye' }],
        ['circle', { cx: 159, cy: 94, r: 3, class: 'tf-eye' }],
        ['path', { d: 'M140 92C139 104 134 112 134 115Q140 120 147 115', class: 'tf-crease' }],
        ['path', { d: 'M127 130Q140 138 153 130', class: 'tf-crease' }],
        ['path', { d: 'M100 56C112 40 126 36 140 36S168 40 180 56', class: 'tf-strap' }],
        ['path', { d: 'M101 60C92 100 98 140 104 188M179 60C188 100 182 140 176 188', class: 'tf-strap' }],
        tfBoxShapes(138, 39, 22, 0),
        ['path', { d: 'M140 46v34', class: 'tf-guide' }],
        ['text', { x: 4, y: 20, class: 'tf-label tf-label-ok' }, 'boîtier ici'],
        ['path', { d: 'M56 18h62', class: 'tf-lead' }],
        ['text', { x: 4, y: 48, class: 'tf-label' }, 'racine des'],
        ['text', { x: 4, y: 60, class: 'tf-label' }, 'cheveux'],
        ['path', { d: 'M50 50L113 46', class: 'tf-lead' }],
        ['text', { x: 4, y: 92, class: 'tf-label' }, 'centré'],
        ['text', { x: 4, y: 104, class: 'tf-label' }, 'entre les yeux'],
        ['path', { d: 'M72 92C90 74 120 76 136 76', class: 'tf-lead' }]
    ] },
    back: { label: 'Derrière la tête : le nœud au centre, sur la base du crâne', viewBox: '0 0 240 190', shapes: [
        ['path', { d: 'M62 190C66 158 92 150 118 148H162C188 150 214 158 218 190Z', class: 'tf-shirt' }],
        ['path', { d: 'M116 100C118 126 116 140 112 154C126 164 154 164 168 154C164 140 162 126 164 100Z', class: 'tf-skin' }],
        ['ellipse', { cx: 93, cy: 80, rx: 8, ry: 13, class: 'tf-skin' }],
        ['ellipse', { cx: 187, cy: 80, rx: 8, ry: 13, class: 'tf-skin' }],
        ['path', { d: 'M94 72C94 30 114 14 140 14S186 30 186 72C186 100 176 118 160 126Q150 122 140 130Q130 122 120 126C104 118 94 100 94 72Z', class: 'tf-hair' }],
        // La kippa sur le sommet de la tête ; la lanière passe en dessous, et ses deux côtés se rejoignent au nœud.
        ['path', { d: 'M110 31C112 16 125 11 140 11S168 16 170 31C152 40 128 40 110 31Z', class: 'tf-kippa' }],
        ['path', { d: 'M115 29C131 35 149 35 165 29', class: 'tf-kippa-trim' }],
        ['path', { d: 'M95 60C106 86 121 103 134 112M185 60C174 86 159 103 146 112', class: 'tf-strap' }],
        ['path', { d: 'M135 122C126 140 110 160 104 188M145 122C154 140 170 160 176 188', class: 'tf-strap' }],
        ['rect', { x: 130, y: 105, width: 20, height: 19, rx: 4, class: 'tf-knot' }],
        ['path', { d: 'M134 111h12v9', class: 'tf-knot-line' }],
        ['path', { d: 'M140 130v22', class: 'tf-crease' }],
        ['text', { x: 4, y: 106, class: 'tf-label tf-label-ok' }, 'nœud : base'],
        ['text', { x: 4, y: 118, class: 'tf-label tf-label-ok' }, 'du crâne'],
        ['path', { d: 'M66 112h62', class: 'tf-lead' }],
        ['text', { x: 4, y: 140, class: 'tf-label' }, 'creux de'],
        ['text', { x: 4, y: 152, class: 'tf-label' }, 'la nuque'],
        ['path', { d: 'M54 142L136 140', class: 'tf-lead' }],
        ['text', { x: 4, y: 170, class: 'tf-label tf-label-no' }, 'pas sur le cou']
    ] },
    hand: { label: 'La main : deux tours sur la phalange près de la main, un sur celle du milieu, puis le tour de la paume', viewBox: '0 0 260 190', shapes: [
        // À gauche, le majeur de près ; à droite, la main gauche vue du dos (le pouce à droite), la lanière venue du poignet.
        ['path', { d: 'M16 164C18 140 18 120 17 104C14 94 16 88 18 82C17 70 17 60 19 52C16 44 18 38 20 32C20 14 25 6 33 6S46 14 46 32C48 38 50 44 47 52C49 60 49 70 48 82C50 88 52 94 49 104C48 120 48 140 50 164Z', class: 'tf-skin' }],
        ['path', { d: 'M27 12q6-4 12 0v13q-6 3-12 0z', class: 'tf-nail' }],
        ['path', { d: 'M21 45q12 4 24 0M24 49q9 3 18 0M19 95q14 5 28 0M22 100q11 3 22 0', class: 'tf-crease' }],
        ['path', { d: 'M17 70Q33 75 48 70', class: 'tf-strap' }],
        ['path', { d: 'M17 120Q33 125 49 120M17 134Q33 139 49 134', class: 'tf-strap' }],
        ['text', { x: 56, y: 66, class: 'tf-label' }, 'phalange'],
        ['text', { x: 56, y: 78, class: 'tf-label' }, 'du milieu :'],
        ['text', { x: 56, y: 90, class: 'tf-label tf-label-ok' }, '1 tour'],
        ['text', { x: 56, y: 118, class: 'tf-label' }, 'près de la'],
        ['text', { x: 56, y: 130, class: 'tf-label' }, 'main :'],
        ['text', { x: 56, y: 142, class: 'tf-label tf-label-ok' }, '2 tours'],
        ['text', { x: 33, y: 182, class: 'tf-label', 'text-anchor': 'middle' }, 'le majeur'],
        ['path', { d: 'M118 8v174', class: 'tf-body-edge' }],
        ['path', { d: 'M156 190L157 160C148 148 142 132 141 116L134 70C132 62 143 59 146 67L155 100L152 46C151 37 164 36 165 45L170 96L171 30C171 20 185 20 185 30L186 96L192 44C193 35 206 37 205 46L201 112C207 118 214 112 222 98C228 90 238 96 233 105C224 122 214 140 200 152C196 156 194 160 194 166L196 190Z', class: 'tf-skin' }],
        ['path', { d: 'M174 23h8v9h-8zM155 40h7v8h-7zM195 39h7v8h-7zM137 66l7-2 2 7-7 2z', class: 'tf-nail' }],
        ['path', { d: 'M172 100q6-3 12 0M156 103q5-2 11 0M188 102q5-2 11 0', class: 'tf-crease' }],
        ['path', { d: 'M172 190C170 160 176 130 178 100', class: 'tf-strap' }],
        ['path', { d: 'M171 52q7 3 14 0M171 76q7 3 15 0M171 86q7 3 15 0', class: 'tf-strap tf-strap-thin' }],
        ['path', { d: 'M143 122Q172 134 204 122M147 136Q173 146 198 136', class: 'tf-strap' }],
        ['text', { x: 258, y: 62, class: 'tf-label', 'text-anchor': 'end' }, 'tour de'],
        ['text', { x: 258, y: 74, class: 'tf-label', 'text-anchor': 'end' }, 'la paume'],
        ['path', { d: 'M236 80L204 122', class: 'tf-lead' }]
    ] },
    handSef: { label: 'La main : deux brins côte à côte jusqu\'au majeur, trois tours, un croisement sur le dos de la main, puis le tour de la paume', viewBox: '0 0 260 190', shapes: [] }      // dessinée juste après, à partir de « hand »
};
// La main séfarade : les deux brins côte à côte jusqu'au majeur, le croisement sur le dos de la main, puis la paume (js/tefilinArmCore.js, planche du siddour Ich Matslia'h).
TF_ART.handSef.shapes = TF_ART.hand.shapes.filter(q => !/^M(172 190|143 122)/.test(q[1].d || '')).concat([
    ['path', { d: 'M192 180C178 160 168 134 171 102M197 166C190 146 184 126 185 104', class: 'tf-strap' }],
    ['path', { d: 'M152 166Q176 148 206 130', class: 'tf-strap' }],
    ['path', { d: 'M142 122Q172 132 206 120', class: 'tf-strap' }]
]);
function tfShapes(parent, shapes) {
    shapes.forEach(([tag, attrs, inner]) => {
        if (Array.isArray(inner)) { const g = tfSvg(tag, attrs); tfShapes(g, inner); parent.appendChild(g); }
        else parent.appendChild(tfSvg(tag, attrs, inner));
    });
}
// Le livre ouvert, en illustration : le début de Kadech Li sur la page de droite, celui de Véhaya ki yéviakha sur la page de gauche.
function tfBook() {
    const book = tfEl('figure', 'tf-book');
    const pages = tfEl('div', 'tf-book-pages');
    pages.dir = 'rtl'; pages.lang = 'he';
    [['קַדֶּשׁ לִי', TefilinCore.KADECH.join(' ')], ['וְהָיָה כִּי יְבִאֲךָ', TefilinCore.VEHAYA]].forEach(([title, text]) => {
        const page = tfEl('div', 'tf-book-page');
        page.appendChild(tfEl('p', 'tf-book-title', title));
        page.appendChild(tfEl('p', 'tf-book-text', text + '\u00a0…'));
        pages.appendChild(page);
    });
    book.appendChild(pages);
    book.appendChild(tfEl('figcaption', 'tf-book-ref', 'Kadech Li · Exode 13:1-2 ; Véhaya ki yéviakha · Exode 13:11'));
    return book;
}
function tfArt(id) {
    if (id === 'siddur') return tfBook();
    const art = TF_ART[id];
    if (!art) return null;
    const svg = tfSvg('svg', { viewBox: art.viewBox || '0 0 200 140', class: 'tf-art', role: 'img', 'aria-label': tx(art.label) });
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
        : 'Caméra arrière : une autre personne vérifie le nœud derrière votre tête (au centre, sur la base du crâne) ou le téfilin du bras.');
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
        nudge.setAttribute('aria-label', tx('Ajuster les repères'));
        [['hair', -0.01, 'Racine plus haut', '▲'], ['hair', 0.01, 'Racine plus bas', '▼'], ['axis', -0.01, 'Axe vers la gauche', '◀'], ['axis', 0.01, 'Axe vers la droite', '▶']].forEach(([key, step, label, sign]) => {
            const b = tfEl('button', 'tf-nudge-btn', sign);
            b.type = 'button';
            b.setAttribute('aria-label', tx(label));
            b.title = tx(label);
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
    if (s) { s.textContent = tx(text); s.classList.toggle('hidden', !text); }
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
    if (b) b.textContent = tx(tfFrozen ? 'Reprendre' : 'Figer l\'image');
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
