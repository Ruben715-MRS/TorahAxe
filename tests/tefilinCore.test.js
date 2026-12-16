// Téfilines (js/tefilinCore.js, js/app/tefilin.js) : les étapes selon le rite, le lien avec le Siddour, le calque du miroir et la caméra qui s'arrête.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const T = require('../js/tefilinCore.js');

const root = path.join(__dirname, '..');

test('les bénédictions : une seule chez les séfarades et en \'Habad, deux et « Baroukh chem » chez les ashkénazes', () => {
    const blessings = rite => T.steps(rite).flatMap(s => s.bless || []);
    assert.deepEqual(blessings('sefarade'), ['haniah']);
    assert.deepEqual(blessings('habad'), ['haniah']);
    assert.deepEqual(blessings('ashkenaze'), ['haniah', 'mitsvat', 'chem', 'erastikh']);
    assert.deepEqual(blessings('inconnu'), blessings('sefarade'));
});

test('chaque étape et chaque halakha : un titre, du texte, une source, et sa relecture en champ caché', () => {
    T.RITES.forEach(rite => {
        T.steps(rite).concat(T.halakhot(rite)).forEach(x => {
            assert.ok(x.title && x.items.length && x.items.every(s => typeof s === 'string' && s.length > 10), rite + ' ' + x.id);
            assert.ok(x.src, rite + ' ' + x.id + ' : source');
            assert.equal(x.review, true, rite + ' ' + x.id);
        });
    });
    Object.values(T.BLESSINGS).forEach(b => { assert.match(b.he, /[\u0590-\u05ff]/); assert.ok(b.tr && b.fr && b.title); });
});

test('les étapes ont un schéma connu de l\'écran', () => {
    const screen = fs.readFileSync(path.join(root, 'js/app/tefilin.js'), 'utf8');
    T.RITES.forEach(rite => T.steps(rite).filter(s => s.art).forEach(s => assert.match(screen, new RegExp('\\n    ' + s.art + ': \\{ label'), s.art)));
});

test('le Siddour de chaque rite contient la section de la mise des téfilines', () => {
    const bases = { sefarade: 'data/siddur/', ashkenaze: 'data/siddur/ashkenaz/', habad: 'data/siddur/habad/' };
    T.RITES.forEach(rite => {
        const index = fs.readFileSync(path.join(root, bases[rite], 'index.json'), 'utf8');
        assert.ok(index.includes('"id":"' + T.siddurSection(rite) + '"'), rite);
        assert.ok(T.SIDDUR_SECTIONS.includes(T.siddurSection(rite)));
    });
});

test('le calque : le boîtier posé au-dessus de la ligne des cheveux, centré sur l\'axe ; repères bornés', () => {
    const g = T.mirrorGuide(300, 400, { axis: 0.45, hair: 0.3 });
    assert.ok(g.box.y + g.box.h < g.hairY, 'tout le boîtier au-dessus de la racine');
    assert.ok(Math.abs(g.box.x + g.box.w / 2 - g.axisX) < 1e-9, 'centré');
    assert.ok(g.box.w > g.oval.rx * 0.3 && g.box.w < g.oval.rx * 0.7, 'à l\'échelle du visage');
    assert.deepEqual(T.normMirror({ axis: 5, hair: -1, lift: 9 }), { axis: 0.85, hair: 0.12, lift: 0.3 });
    assert.deepEqual(T.normMirror('n\'importe quoi'), T.MIRROR_DEFAULT);
});

test('branché dans l\'app : écran, outil, accueil, Siddour, iOS', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.match(html, /id="screen-tool-tefilin"/);
    assert.match(html, /id="tool-tefilin-body"/);
    assert.ok(html.indexOf('js/tefilinCore.js') < html.indexOf('js/app/tefilin.js'));
    assert.match(fs.readFileSync(path.join(root, 'js/app/tools.js'), 'utf8'), /tefilin: 'screen-tool-tefilin'/);
    assert.match(fs.readFileSync(path.join(root, 'js/app/home.js'), 'utf8'), /tefilin: \{ he: 'תפילין'/);
    assert.match(fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8'), /openTefilinGuide\('screen-tool-siddur'\)/);
    assert.match(fs.readFileSync(path.join(root, 'ios/App/App/Info.plist'), 'utf8'), /<key>NSCameraUsageDescription<\/key>/);
});

test('aucun chapelet (📿) dans les écrans : ce n\'est pas un objet du judaïsme', () => {
    ['index.html', 'js/app/tefilin.js', 'js/tefilinCore.js', 'js/app/home.js', 'js/app/siddur.js'].forEach(f => {
        assert.ok(!fs.readFileSync(path.join(root, f), 'utf8').includes('\u{1F4FF}'), f);
    });
});

// Un visage droit, de face, au milieu d'une scène 300 × 400 (en pixels de la scène).
const FACE = { top: { x: 150, y: 100 }, chin: { x: 150, y: 300 }, right: { x: 90, y: 190 }, left: { x: 210, y: 190 }, eyeR: { x: 115, y: 170 }, eyeL: { x: 185, y: 170 }, between: { x: 150, y: 170 } };

test('suivi : le boîtier dans l\'axe du visage, posé au-dessus de la ligne des cheveux, à l\'échelle du visage', () => {
    const g = T.faceGuide(FACE, 0);
    assert.equal(g.hair.y, 100);
    assert.ok(Math.abs(g.box.cx - 150) < 1e-9 && g.box.cy + g.box.size / 2 < g.hair.y, 'au-dessus de la racine, centré');
    assert.ok(Math.abs(g.box.size - 120 * 0.24) < 1e-9);
    assert.ok(Math.abs(g.box.angle) < 1e-9 && Math.abs(g.roll) < 1e-9);
    assert.ok(T.faceGuide(FACE, 0.1).hair.y < g.hair.y, 'lift > 0 : racine plus haute');
    assert.equal(T.faceGuide({ ...FACE, top: FACE.chin }, 0), null, 'visage dégénéré');
});

test('suivi : la tête penchée fait tourner le boîtier et signale l\'inclinaison', () => {
    const a = 20 * Math.PI / 180, rot = q => ({ x: 150 + (q.x - 150) * Math.cos(a) - (q.y - 200) * Math.sin(a), y: 200 + (q.x - 150) * Math.sin(a) + (q.y - 200) * Math.cos(a) });
    const tilted = {}; Object.keys(FACE).forEach(k => { tilted[k] = rot(FACE[k]); });
    const g = T.faceGuide(tilted, 0);
    assert.ok(Math.abs(g.box.angle - 20) < 1e-6, String(g.box.angle));
    assert.ok(Math.abs(g.roll - 20) < 1e-6, String(g.roll));
});

test('suivi : de l\'image de la caméra à l\'écran (rognée, retournée en selfie)', () => {
    const map = T.coverMap(640, 480, 300, 400, true);       // vidéo 4:3 paysage dans une scène 3:4 : rognée sur les côtés
    assert.deepEqual(map({ x: 0.5, y: 0.5 }), { x: 150, y: 200 });
    assert.ok(map({ x: 0.4, y: 0.5 }).x > 150, 'retournée : la gauche de l\'image passe à droite');
    assert.equal(T.coverMap(640, 480, 300, 400, false)({ x: 0, y: 0 }).y, 0);
    assert.equal(T.liftAfterDrag(0, -20, 200), 0.1, 'glisser vers le haut monte la racine');
    assert.equal(T.pickLandmarks([]), null);
    const list = Array.from({ length: 468 }, (_, i) => ({ x: i / 468, y: 0.5 }));
    assert.deepEqual(T.pickLandmarks(list).top, { x: 10 / 468, y: 0.5 });
    assert.deepEqual(T.smoothPoints({ top: { x: 0, y: 0 } }, { top: { x: 10, y: 20 } }, 0.5), { top: { x: 5, y: 10 } });
});

test('le moteur du suivi est livré avec l\'app, hors de la coquille téléchargée d\'office', () => {
    ['vision_bundle.js', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm', 'face_landmarker.task', 'LICENSE.txt'].forEach(f => assert.ok(fs.existsSync(path.join(root, 'assets/vendor/mediapipe', f)), f));
    const m = require('../scripts/swManifest.js').buildManifest(root);
    assert.ok(!m.files.some(f => f.startsWith('assets/vendor/')));
});

// --- La caméra, avec un DOM minimal -------------------------------------------------------------------------------------------------------------
class Element {
    constructor(tag) { this.tagName = tag; this.children = []; this.attributes = {}; this.style = {}; this.className = ''; this._text = ''; this.listeners = {}; }
    appendChild(n) { this.children.push(n); return n; }
    removeChild(n) { this.children.splice(this.children.indexOf(n), 1); }
    get firstChild() { return this.children[0] || null; }
    set textContent(text) { this._text = text; this.children = []; }
    get textContent() { return this._text + this.children.map(n => n.textContent).join(''); }
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = String(v); }
    getAttribute(k) { return this.attributes[k]; }
    get classList() { return { add() {}, remove() {}, toggle() {}, contains: () => false }; }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    play() { return Promise.resolve(); }
    pause() {}
    find(id) { return this.id === id ? this : this.children.map(n => n.find && n.find(id)).find(Boolean); }
}
function setup() {
    const body = new Element('div'); body.id = 'tool-tefilin-body';
    let pending = [];
    const stopped = [];
    const frames = [];
    const clock = { t: 1000 };
    const context = {
        TefilinCore: T, Object, Math, JSON, String, Promise,
        localStorage: { getItem: () => null, setItem: () => {} },
        riteFull: () => 'ashkenaze',
        document: { createElement: t => new Element(t), createElementNS: (_, t) => new Element(t), createTextNode: t => { const n = new Element('#text'); n.textContent = t; return n; }, addEventListener() {}, hidden: false },
        window: { addEventListener() {} },
        navigator: { mediaDevices: { getUserMedia: () => new Promise(r => pending.push(r)) } },
        toolEl: id => body.find(id), toolClear: n => { n.children = []; },
        toolTabs: (box, items, active, pick) => { box.pick = pick; },
        toolBack: () => {}, openTool: () => {},
        URL, WebAssembly, performance: { now: () => clock.t }, requestAnimationFrame: fn => { frames.push(fn); return frames.length; }, cancelAnimationFrame: () => {}
    };
    Object.assign(context.document, { baseURI: 'https://example.test/' });
    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.join(root, 'js/app/tefilin.js'), 'utf8'), context);
    const stream = () => ({ getTracks: () => [{ stop: () => stopped.push(1) }] });
    const tick = () => { clock.t += 100; const f = frames.splice(0); f.forEach(fn => fn()); };
    return { context, body, resolve: () => { const p = pending; pending = []; p.forEach(r => r(stream())); }, stopped, run: s => vm.runInContext(s, context), tick };
}

test('la pose suit le rite choisi, avec ses bénédictions', () => {
    const h = setup();
    h.context.toolTefilinInit('pose');
    const text = h.body.textContent;
    assert.match(text, /rite ashkénaze/);
    assert.match(text, /al mitsvat téfilin/);
    assert.ok(h.body.find('tf-step-arm') && h.body.find('tf-open-siddur'));
});

test('la caméra : s\'ouvre au toucher, et une réponse tardive après la sortie est rendue aussitôt', async () => {
    const h = setup();
    h.context.toolTefilinInit('mirror');
    assert.equal(h.run('tfStream'), null, 'rien ne s\'ouvre sans toucher');
    h.context.tfStartCamera();
    h.context.tefilinBack();
    h.resolve(); await new Promise(r => setImmediate(r));
    assert.equal(h.run('tfStream'), null);
    assert.equal(h.stopped.length, 1, 'la piste est arrêtée');

    h.context.toolTefilinInit('mirror');
    h.context.tfStartCamera();
    h.resolve(); await new Promise(r => setImmediate(r));
    assert.ok(h.run('tfStream'));
    assert.ok(h.body.find('tf-video').srcObject);
    h.context.toolTefilinInit('pose');       // changer d'onglet arrête la caméra
    assert.equal(h.run('tfStream'), null);
    assert.equal(h.stopped.length, 2);
});

test('suivi du visage : chargé à l\'ouverture de la caméra, le calque suit les points, puis revient à l\'ovale si le visage se perd', async () => {
    const h = setup();
    let face = true, loads = 0;
    const landmarks = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));
    Object.entries({ 10: [0.5, 0.25], 152: [0.5, 0.75], 234: [0.35, 0.5], 454: [0.65, 0.5], 33: [0.42, 0.45], 263: [0.58, 0.45], 168: [0.5, 0.45] }).forEach(([i, [x, y]]) => { landmarks[i] = { x, y }; });
    h.context.fakeVision = {
        FilesetResolver: { forVisionTasks: async () => ({}) },
        FaceLandmarker: { createFromOptions: async (_, o) => { loads++; assert.match(o.baseOptions.modelAssetPath, /assets\/vendor\/mediapipe\/face_landmarker\.task$/); return { detectForVideo: () => ({ faceLandmarks: face ? [landmarks] : [] }) }; } }
    };
    h.run('tfLoadVision = () => Promise.resolve(fakeVision)');
    h.context.toolTefilinInit('mirror');
    h.context.tfStartCamera(); h.resolve();
    for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
    assert.equal(loads, 1);
    const video = h.body.find('tf-video'); Object.assign(video, { readyState: 4, videoWidth: 640, videoHeight: 480 });
    const stage = h.body.find('tf-stage'); Object.assign(stage, { clientWidth: 300, clientHeight: 400 });
    h.tick();
    const svg = h.body.find('tf-overlay');
    const box = svg.children.find(n => n.attributes.class === 'tf-ov-box');
    assert.ok(box && /^rotate\(/.test(box.attributes.transform), 'boîtier suivi');
    assert.ok(!svg.children.some(n => n.attributes.class === 'tf-ov-oval'));
    face = false;
    for (let i = 0; i < 9; i++) h.tick();
    assert.ok(h.body.find('tf-overlay').children.some(n => n.attributes.class === 'tf-ov-oval'), 'visage perdu : l\'ovale revient');
    h.context.tefilinBack();
    assert.equal(h.run('tfRaf'), 0, 'la boucle s\'arrête avec la caméra');
});

test('séfarade : les halakhot de Ruben (Maran, Rav Ovadia Yossef) ; le sens d\'enroulement selon le rite', () => {
    const sef = T.halakhot('sefarade'), text = sef.flatMap(h => h.items).join(' ');
    ['who', 'when', 'not', 'blessing', 'interrupt', 'posture', 'place', 'nothing', 'respect', 'remove', 'lefty', 'bandage', 'rabbenou-tam', 'check'].forEach(id => assert.ok(sef.some(h => h.id === id), id));
    assert.match(text, /même sans bénédiction/);           // 'Hol Hamoed
    assert.match(text, /premier jour de son deuil/);
    assert.match(text, /La nuit, il est interdit/);
    assert.ok(sef.find(h => h.id === 'when').zmanim, 'lien vers les Horaires');
    const wrap = rite => T.steps(rite).find(s => s.id === 'wrap').items.join(' ');
    assert.match(wrap('sefarade'), /vers l'extérieur/);
    assert.match(wrap('habad'), /vers l'extérieur/);
    assert.match(wrap('ashkenaze'), /vers l'intérieur/);
    assert.ok(!T.halakhot('ashkenaze').some(h => h.id === 'rabbenou-tam'), 'les autres rites gardent leur liste');
});
