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
    T.RITES.forEach(rite => T.steps(rite).filter(s => s.art).forEach(s => assert.match(screen, s.art === 'siddur' ? /function tfBook\(\)/ : new RegExp('\\n    ' + s.art + ': \\{ label'), s.art)));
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
    assert.deepEqual(T.normMirror({ axis: 5, hair: -1 }), { axis: 0.85, hair: 0.12 });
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
    // Le bouton du Siddour : profil Homme seulement ; pas de ligne Téfilines dans l'onglet Aujourd'hui.
    assert.match(fs.readFileSync(path.join(root, 'js/app/siddur.js'), 'utf8'), /profileGender\(\) === 'm' && typeof TefilinCore/);
    assert.doesNotMatch(fs.readFileSync(path.join(root, 'js/app/home.js'), 'utf8'), /practice\.push\(\{ id: 'tefilin'/);
    assert.match(fs.readFileSync(path.join(root, 'ios/App/App/Info.plist'), 'utf8'), /<key>NSCameraUsageDescription<\/key>/);
});

test('aucun chapelet (📿) dans les écrans : ce n\'est pas un objet du judaïsme', () => {
    ['index.html', 'js/app/tefilin.js', 'js/tefilinCore.js', 'js/app/home.js', 'js/app/siddur.js'].forEach(f => {
        assert.ok(!fs.readFileSync(path.join(root, f), 'utf8').includes('\u{1F4FF}'), f);
    });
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
    const context = {
        TefilinCore: T, Object, Math, JSON, String, Promise,
        localStorage: { getItem: () => null, setItem: () => {} },
        riteFull: () => 'ashkenaze',
        tx: require('../js/languageCore.js').format,      // en français : le texte tel quel
        document: { createElement: t => new Element(t), createElementNS: (_, t) => new Element(t), createTextNode: t => { const n = new Element('#text'); n.textContent = t; return n; }, addEventListener() {}, hidden: false },
        window: { addEventListener() {} },
        navigator: { mediaDevices: { getUserMedia: () => new Promise(r => pending.push(r)) } },
        toolEl: id => body.find(id), toolClear: n => { n.children = []; },
        toolTabs: (box, items, active, pick) => { box.pick = pick; },
        toolBack: () => {}, openTool: () => {}
    };
    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.join(root, 'js/app/tefilin.js'), 'utf8'), context);
    const stream = () => ({ getTracks: () => [{ stop: () => stopped.push(1) }] });
    return { context, body, resolve: () => { const p = pending; pending = []; p.forEach(r => r(stream())); }, stopped, run: s => vm.runInContext(s, context) };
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

test('les schémas : les boîtiers d\'abord, le serrage, et la main expliquée phalange par phalange', () => {
    T.RITES.forEach(rite => {
        const st = T.steps(rite);
        assert.equal(st[0].id, 'parts', rite);
        assert.equal(st.find(s => s.id === 'bless-arm').art, 'tighten', rite);
        const hand = st.find(s => s.id === 'hand').items.join(' ');
        assert.match(hand, /phalange du milieu/, rite);
        assert.match(hand, /près de la main/, rite);
        assert.match(hand, /tours provisoires/, rite);
    });
    const wrap = T.steps('sefarade').find(s => s.id === 'wrap').items.join(' ');
    assert.match(wrap, /ne compte pas/);
});

test('les boîtiers : les trois traits et les deux chin, dans les Halakhot de chaque rite, avant la vérification', () => {
    T.RITES.forEach(rite => {
        const ids = T.halakhot(rite).map(h => h.id);
        assert.deepEqual(ids.slice(-3), ['grooves', 'shin', 'check'], rite);
    });
    const shin = T.halakhot('sefarade').find(h => h.id === 'shin').items.join(' ');
    assert.match(shin, /trois branches/);
    assert.match(shin, /quatre branches/);
    assert.match(shin, /Chaddaï/);
});

test('le livre « Kadech li » reprend mot pour mot Exode 13:1-2, sans les te\'amim', () => {
    const exode = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tanakh/exode.json'), 'utf8'));
    const attendu = exode.chapters[12].slice(0, 2).map(v => v.replace(/[\u0591-\u05af\u05bd]/g, '').replace(/\s*\([ספ]\)\s*$/, ''));
    assert.deepEqual(T.KADECH, attendu);
    assert.equal(T.VEHAYA, exode.chapters[12][10].replace(/[\u0591-\u05af\u05bd]/g, '').replace(/\s*\([ספ]\)\s*$/, ''));
});
