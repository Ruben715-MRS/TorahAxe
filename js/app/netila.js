// =========================================================================
// === NÉTILAT YADAÏM : l'ablution du réveil en animation (outil « netila ») ===
// =========================================================================
// Une scène dessinée ici (SVG, vue par la personne qui se lave : sa droite est à droite), jouée geste par geste : lecture, pause, avant, arrière.
// Le contenu vient de js/netilaCore.js ; l'apparence réutilise les cartes des Téfilines (classes tf-*).

const NT_DELAY = 2600;   // durée d'un geste, en millisecondes
let ntStep = 0;
let ntTimer = null;
let ntPlaying = false;
let ntParts = null;      // les éléments de la scène et du lecteur, pour les mettre à jour sans tout reconstruire

const NT_SVG = 'http://www.w3.org/2000/svg';
function ntEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = tx(text);
    return el;
}
function ntSvg(tag, attrs, parent) {
    const el = document.createElementNS(NT_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (parent) parent.appendChild(el);
    return el;
}

// Une main faite de traits ronds : tous les contours d'abord, puis toute la peau, pour obtenir une seule silhouette. [tracé, épaisseur]
function ntShape(parent, strokes) {
    strokes.forEach(s => ntSvg('path', { d: s[0], class: 'nt-line', 'stroke-width': s[1] + 4 }, parent));
    strokes.forEach(s => ntSvg('path', { d: s[0], class: 'nt-skin', 'stroke-width': s[1] }, parent));
}
// Main droite ouverte, vue de dos, doigts vers le haut ; l'origine est au milieu de la paume. La gauche est son image dans un miroir.
function ntOpenHand(parent) {
    const g = ntSvg('g', {}, parent);
    ntSvg('path', { d: 'M-27 52 L27 52 L33 128 L-33 128 Z', class: 'nt-sleeve' }, g);
    ntShape(g, [
        ['M0 56 L0 34', 42],
        ['M-15 24 L14 24 L12 -4 L-12 -4 Z', 30],
        ['M-18 22 Q-38 8 -42 -16', 17],
        ['M-19 -2 L-23 -50', 15],
        ['M-6 -6 L-7 -60', 15],
        ['M7 -6 L8 -55', 15],
        ['M19 0 L23 -40', 14]
    ]);
    [[-42, -17, -12], [-23, -50, -5], [-7, -60, -1], [8, -55, 2], [23, -40, 7]].forEach(n =>
        ntSvg('rect', { x: n[0] - 3.5, y: n[1] - 6, width: 7, height: 10, rx: 3.5, class: 'nt-nail', transform: 'rotate(' + n[2] + ' ' + n[0] + ' ' + n[1] + ')' }, g));
    return g;
}
// Le kéli à deux anses ; l'origine est au milieu. `water` : l'eau visible à la surface.
function ntCup(parent) {
    const g = ntSvg('g', {}, parent);
    ['M-30 -20 C-62 -24 -62 26 -28 22', 'M30 -20 C62 -24 62 26 28 22'].forEach(d => ntSvg('path', { d: d, class: 'nt-handle' }, g));
    ntSvg('path', { d: 'M-34 -36 L34 -36 L27 34 Q0 42 -27 34 Z', class: 'nt-cup' }, g);
    ntSvg('ellipse', { cx: 0, cy: -36, rx: 34, ry: 8, class: 'nt-cup-in' }, g);
    ntSvg('ellipse', { cx: 0, cy: -35, rx: 27, ry: 5, class: 'nt-water-top' }, g);
    ntSvg('path', { d: 'M-30 -14 L30 -14', class: 'nt-cup-band' }, g);
    return g;
}
// La main droite qui tient l'anse de droite du kéli (dessinée par-dessus, dans le repère du kéli).
function ntGrip(parent) {
    const g = ntSvg('g', {}, parent);
    ntSvg('path', { d: 'M66 -14 L118 4 L106 50 L56 24 Z', class: 'nt-sleeve', transform: 'translate(14 6)' }, g);
    ntShape(g, [['M60 2 L86 16', 34], ['M62 -10 L42 -12', 12], ['M64 2 L40 2', 12], ['M64 14 L42 15', 12], ['M66 25 L48 27', 11], ['M70 -12 Q58 -30 40 -26', 14]]);
    return g;
}

// La scène : le bassin, les deux mains, le kéli tenu et le filet d'eau.
function ntScene() {
    const svg = ntSvg('svg', { viewBox: '0 8 360 292', class: 'nt-scene', role: 'img' });
    ntSvg('ellipse', { cx: 180, cy: 262, rx: 150, ry: 30, class: 'nt-basin' }, svg);
    ntSvg('ellipse', { cx: 180, cy: 258, rx: 132, ry: 21, class: 'nt-basin-in' }, svg);
    const hand = () => { const g = ntSvg('g', { class: 'nt-move' }, svg); ntOpenHand(g); return g; };
    const left = hand(), right = hand();
    const towel = ntSvg('g', { class: 'nt-towel' }, svg);
    ntSvg('path', { d: 'M108 148 Q180 130 252 148 L260 214 Q180 232 100 214 Z', class: 'nt-cloth' }, towel);
    ['M108 164 Q180 148 253 164', 'M103 200 Q180 218 257 200'].forEach(d => ntSvg('path', { d: d, class: 'nt-cloth-band' }, towel));
    const water = ntSvg('g', { class: 'nt-pour' }, svg);
    const stream = ntSvg('g', {}, water);
    ntSvg('path', { d: 'M0 0 Q26 10 30 92', class: 'nt-stream' }, stream);
    ntSvg('path', { d: 'M4 0 Q34 14 40 90', class: 'nt-stream nt-stream-thin' }, stream);
    [[14, 118], [34, 132], [48, 112]].forEach((p, i) => ntSvg('circle', { cx: p[0], cy: p[1], r: 3.5, class: 'nt-drop nt-drop-' + i }, stream));
    const cup = ntSvg('g', { class: 'nt-move' }, svg);
    const tilt = ntSvg('g', {}, cup);
    ntCup(tilt);
    const grip = ntGrip(tilt);
    return { svg: svg, left: left, right: right, cup: cup, tilt: tilt, grip: grip, water: water, stream: stream, towel: towel };
}

function ntPlace(el, x, y, angle, mirror, scale) {
    el.style.transform = 'translate(' + x + 'px, ' + y + 'px) rotate(' + (angle || 0) + 'deg) scale(' + (mirror ? -1 : 1) * (scale || 1) + ', ' + (scale || 1) + ')';
}

// Place les mains, le kéli et l'eau pour un geste. Une main qui tient le kéli est cachée : c'est la poigne dessinée sur l'anse qui la représente.
function ntPose(p, step) {
    let holder = 'right';                     // la main qui tient le kéli
    p.water.classList.remove('is-on');
    p.towel.classList.remove('is-on');
    p.left.style.opacity = p.right.style.opacity = '1';
    p.cup.style.opacity = '1';
    if (step.pose === 'take') {
        ntPlace(p.cup, 205, 185, 0, false);
        ntPlace(p.left, 82, 195, -8, true);
    } else if (step.pose === 'pass') {
        holder = 'left';
        ntPlace(p.cup, 155, 185, 0, true);
        ntPlace(p.right, 278, 195, 8, false);
    } else if (step.pose === 'pour') {
        const onRight = step.on === 'right';
        holder = onRight ? 'left' : 'right';
        const x = onRight ? 140 : 220;
        ntPlace(p.cup, x, 82, 0, onRight);
        // La main lavée est à plat au-dessus du bassin, doigts tournés vers l'autre côté.
        ntPlace(onRight ? p.right : p.left, onRight ? 224 : 136, 205, onRight ? -58 : 58, !onRight);
    } else {
        p.cup.style.opacity = '0';
        const up = step.pose === 'raise';
        ntPlace(p.left, up ? 116 : 134, up ? 135 : 180, up ? -6 : 34, true, up ? 1.1 : 1);
        ntPlace(p.right, up ? 244 : 226, up ? 135 : 180, up ? 6 : -34, false, up ? 1.1 : 1);
        if (!up) p.towel.classList.add('is-on');
    }
    if (step.pose === 'take' || step.pose === 'pass') holder = step.pose === 'take' ? 'right' : 'left';
    if (step.pose === 'take' || step.pose === 'pass' || step.pose === 'pour') (holder === 'right' ? p.right : p.left).style.opacity = '0';
    // Le kéli est retourné en miroir quand la gauche le tient ; on le penche vers la main à laver.
    p.tilt.style.transform = 'rotate(' + (step.pose === 'pour' ? -58 : 0) + 'deg)';
    if (step.pose === 'pour') {
        const onRight = step.on === 'right';
        p.water.style.transform = 'translate(' + (onRight ? 170 : 190) + 'px, 70px) scale(' + (onRight ? 1 : -1) + ', 1)';
        p.water.classList.add('is-on');
    }
}

function ntStop() {
    if (ntTimer) clearTimeout(ntTimer);
    ntTimer = null;
    ntPlaying = false;
}
function ntSchedule() {
    ntTimer = setTimeout(() => {
        // Écran quitté : la lecture s'arrête d'elle-même.
        const screen = toolEl('screen-tool-netila');
        if (!screen || screen.classList.contains('hidden')) { ntStop(); return; }
        ntShow(ntStep + 1);
        if (ntStep >= NetilaCore.STEPS.length - 1) { ntStop(); ntButtons(); }
        else ntSchedule();
    }, NT_DELAY);
}
function ntButtons() {
    if (!ntParts) return;
    const last = ntStep >= NetilaCore.STEPS.length - 1;
    ntParts.play.textContent = tx(ntPlaying ? 'Pause' : last ? 'Revoir' : 'Lecture');
    ntParts.prev.disabled = ntStep === 0;
    ntParts.next.disabled = last;
}

function ntShow(n) {
    const steps = NetilaCore.STEPS;
    ntStep = Math.max(0, Math.min(steps.length - 1, n));
    const step = steps[ntStep];
    ntPose(ntParts, step);
    ntParts.svg.setAttribute('aria-label', tx(step.title));
    ntParts.count.textContent = (ntStep + 1) + ' / ' + steps.length;
    ntParts.title.textContent = tx(step.title);
    ntParts.text.textContent = tx(step.text);
    ntParts.bless.classList.toggle('hidden', step.pose !== 'raise');
    ntButtons();
}

function ntBlessing() {
    const b = NetilaCore.BLESSING;
    const box = ntEl('div', 'tf-bless');
    const he = ntEl('p', 'tf-bless-he', b.he);
    he.lang = 'he'; he.dir = 'rtl';
    box.appendChild(he);
    const tr = ntEl('p', 'tf-bless-tr');
    tr.appendChild(ntEl('em', '', b.tr));
    box.appendChild(tr);
    box.appendChild(ntEl('p', 'tf-bless-fr', b.fr));
    return box;
}

function toolNetilaInit() {
    const body = toolEl('tool-netila-body');
    if (!body) return;
    ntStop();
    toolClear(body);

    const player = ntEl('section', 'tf-card nt-player');
    const parts = ntScene();
    player.appendChild(parts.svg);
    const head = ntEl('div', 'tf-step-head');
    parts.count = ntEl('span', 'nt-count');
    parts.title = ntEl('h3', 'tf-step-title');
    head.appendChild(parts.count);
    head.appendChild(parts.title);
    const caption = ntEl('div', 'nt-caption');
    caption.setAttribute('aria-live', 'polite');
    caption.appendChild(head);
    parts.text = ntEl('p', 'tf-intro');
    caption.appendChild(parts.text);
    parts.bless = ntBlessing();
    caption.appendChild(parts.bless);

    const bar = ntEl('div', 'nt-bar');
    const button = (id, label, cls, run) => {
        const b = ntEl('button', 'tf-btn ' + cls, label);
        b.type = 'button'; b.id = id; b.onclick = run;
        bar.appendChild(b);
        return b;
    };
    parts.prev = button('nt-prev', 'Précédent', 'tf-btn-soft', () => { ntStop(); ntShow(ntStep - 1); });
    parts.play = button('nt-play', 'Lecture', '', () => {
        if (ntPlaying) { ntStop(); ntButtons(); return; }
        if (ntStep >= NetilaCore.STEPS.length - 1) ntShow(0);
        ntPlaying = true;
        ntButtons();
        ntSchedule();
    });
    parts.next = button('nt-next', 'Suivant', 'tf-btn-soft', () => { ntStop(); ntShow(ntStep + 1); });
    player.appendChild(bar);
    player.appendChild(caption);
    body.appendChild(player);

    NetilaCore.KNOW.forEach(k => {
        const card = ntEl('section', 'tf-card');
        card.appendChild(ntEl('h3', 'tf-card-title', k.title));
        card.appendChild(ntEl('p', 'tf-intro', k.text));
        card.appendChild(ntEl('p', 'tf-src', k.src));
        body.appendChild(card);
    });
    body.appendChild(ntEl('p', 'tf-note', 'Les usages varient d\'une communauté à l\'autre : en cas de doute, demandez à votre rabbin.'));

    ntParts = parts;
    ntShow(0);
}
