const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const CompassCore = require('../js/compassCore');
const strings = require('../ui/fr.json');
const source = fs.readFileSync(path.join(__dirname, '../js/app/kotel.js'), 'utf8');

// DOM minimal : on exerce le rendu et les événements de la vraie page sans capteur physique.
class Element {
    constructor(tag) { this.tagName = tag; this.children = []; this.attributes = {}; this.style = {}; this.dataset = {}; this.className = ''; this._text = ''; }
    appendChild(n) { this.children.push(n); return n; }
    removeChild(n) { this.children.splice(this.children.indexOf(n), 1); }
    get firstChild() { return this.children[0] || null; }
    set textContent(text) { this._text = text; this.children = []; }
    get textContent() { return this._text + this.children.map(n => n.textContent).join(''); }
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'class') this.className = v; }
    getAttribute(k) { return this.attributes[k]; }
    get classList() { return { toggle: (k, on) => { const set = new Set(this.className.split(' ')); if (on) set.add(k); else set.delete(k); this.className = [...set].join(' '); }, contains: k => this.className.split(' ').includes(k) }; }
    querySelectorAll(selector) { return this.children.flatMap(n => [...(n.classList.contains(selector.slice(1)) ? [n] : []), ...n.querySelectorAll(selector)]); }
    find(id) { return this.id === id || this.attributes.id === id ? this : this.children.map(n => n.find(id)).find(Boolean); }
}
function setup(permission) {
    const body = new Element('div'); body.id = 'tool-kotel-body';
    const timers = new Map(), frames = new Map(), listeners = new Map(), storage = new Map();
    let serial = 0;
    const context = {
        CompassCore, Number, Date, Promise,
        GeomagCore: { declination: () => ({ degrees: 4, valid: true }) },
        ZmanimCore: { normalizePlace: p => p },
        localStorage: { getItem: k => storage.get(k) || null, setItem: (k, v) => storage.set(k, v) },
        t: (key, params = {}) => { let value = key.split('.').reduce((v, k) => v && v[k], strings) || key; for (const [k,v] of Object.entries(params)) value = value.replaceAll('{'+k+'}', v); return value; },
        document: { createElement: tag => new Element(tag), createElementNS: (_, tag) => new Element(tag), createTextNode: text => { const n = new Element('#text'); n.textContent = text; return n; }, getElementById: id => body.find(id) },
        toolEl: () => body, toolClear: n => { n.children = []; }, zmLocale: () => 'fr-FR', tx: text => text,
        setTimeout: fn => { timers.set(++serial, fn); return serial; }, clearTimeout: id => timers.delete(id),
        requestAnimationFrame: fn => { frames.set(++serial, fn); return serial; }, cancelAnimationFrame: id => frames.delete(id),
        window: { screen: { orientation: { angle: 0 } }, DeviceOrientationEvent: permission === undefined ? {} : { requestPermission: permission }, addEventListener: (type, fn) => listeners.set(type, fn), removeEventListener: type => listeners.delete(type) }
    };
    vm.createContext(context); vm.runInContext(source, context);
    const run = text => vm.runInContext(text, context);
    const flush = () => { const jobs = [...frames.values()]; frames.clear(); jobs.forEach(fn => fn()); };
    const timeout = () => { const jobs = [...timers.values()]; timers.clear(); jobs.forEach(fn => fn()); };
    const place = () => { storage.set('zmanimPlace', JSON.stringify({ name: 'Paris', lat: 48.8566, lon: 2.3522 })); context.toolKotelInit(); };
    return { context, body, run, flush, timeout, place, listeners };
}

test('sans lieu : les actions GPS et choix de ville restent disponibles', () => {
    const h = setup(); h.context.toolKotelInit();
    assert.ok(h.body.find('kotel-gps')); assert.ok(h.body.find('kotel-choose'));
    assert.equal(h.body.find('kotel-dial'), undefined);
});

test('autorisation iPhone : demande seulement au toucher et annule une réponse tardive après sortie', async () => {
    let resolve, requests = 0;
    const h = setup(() => { requests++; return new Promise(r => { resolve = r; }); });
    h.place(); assert.equal(requests, 0); h.context.kotelStopSensor();
    h.context.kotelStartSensor(); assert.equal(requests, 1);
    h.context.kotelStopSensor(); resolve('granted'); await Promise.resolve();
    assert.equal(h.listeners.size, 0); assert.equal(h.run('kotelSensor'), 'off');
});

test('refus iPhone : message et bouton pour réessayer', async () => {
    const h = setup(() => Promise.resolve('denied')); h.place(); h.context.kotelStopSensor();
    h.context.kotelStartSensor(); await Promise.resolve();
    assert.equal(h.run('kotelSensor'), 'denied'); assert.ok(h.body.find('kotel-sensor'));
    assert.match(h.body.textContent, /capteurs est refusé/);
});

test('aucune mesure : fin de l’attente et bouton disponible, même après activation manuelle', () => {
    const h = setup(); h.place(); h.timeout();
    assert.equal(h.run('kotelSensor'), 'none'); assert.equal(h.listeners.size, 0);
    h.context.kotelStartSensor(); h.timeout(); assert.ok(h.body.find('kotel-sensor'));
});

test('cap réel simulé : alignement, halo vert et retour à une consigne directionnelle', () => {
    const h = setup(); h.place();
    const bearing = h.run('kotelCompute().dir.bearing');
    h.context.kotelOnOrientation({ type: 'deviceorientationabsolute', alpha: 360-bearing }); h.flush();
    assert.match(h.body.find('kotel-status-title').textContent, /face au Kotel/);
    assert.ok(h.body.find('kotel-glow').classList.contains('is-facing'));
    assert.equal(h.body.find('kotel-stage').classList.contains('is-static'), false);
    for (let i=0;i<20;i++) h.context.kotelOnOrientation({ webkitCompassHeading: bearing-4-40 });
    h.flush(); assert.match(h.body.find('kotel-status-detail').textContent, /droite/);
    assert.equal(h.body.find('kotel-glow').classList.contains('is-facing'), false);
});

test('déclinaison : appliquée à l’iPhone, pas au cap absolu Android ; réglage immédiat', () => {
    const h = setup(); h.place();
    h.context.kotelOnOrientation({ webkitCompassHeading: 100 }); h.flush(); assert.equal(h.run('kotelHeading'),104);
    const box = h.body.find('kotel-declination'); box.checked = false; box.onchange(); assert.equal(h.run('kotelHeading'),100);
    h.context.kotelOnOrientation({ absolute: true, alpha: 260 }); h.flush(); assert.equal(h.run('kotelHeading'),100);
});

test('passage 359° → 1° : animation par le chemin court et retrait des capteurs à la sortie', () => {
    const h = setup(); h.place();
    h.context.kotelOnOrientation({ absolute: true, alpha: 1 }); h.flush();
    const a = h.run('kotelDialHeading');
    h.context.kotelOnOrientation({ absolute: true, alpha: 359 }); h.flush();
    assert.ok(Math.abs(h.run('kotelDialHeading')-a)<2);
    h.context.kotelStopSensor(); assert.equal(h.listeners.size,0);
    h.context.kotelOnOrientation({ webkitCompassHeading: 200 }); assert.equal(h.run('kotelHeading'),null);
});

test('retour du choix de ville : recharge le lieu et la boussole', () => {
    const calls = [];
    const ctx = { document: {}, showScreen: id => { calls.push(id); return id; }, toolKotelInit: () => calls.push('refresh') };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/app/tools.js'),'utf8'),ctx);
    vm.runInContext("toolReturns.zmanim = 'screen-tool-kotel'; toolBack('zmanim')",ctx);
    assert.deepEqual(calls,['screen-tool-kotel','refresh']);
});

test('arc de guidage : rétrécit, verdit et disparaît à l’alignement, des deux côtés', () => {
    const h = setup(); h.place();
    const update = error => { h.run('kotelHeading = CompassCore.norm(kotelCompute().dir.bearing - ' + error + ')'); h.context.kotelUpdateNeedle(); };
    const arc = h.body.find('kotel-glow');
    const length = () => parseFloat(arc.getAttribute('stroke-dasharray'));
    update(150); const far = length(); assert.match(arc.style.stroke, /0%/);
    update(45); const middle = length();
    update(8); const near = length(); const nearColor = arc.style.stroke;
    assert.ok(far > middle && middle > near && near > 0);
    update(-8); assert.equal(length(),near); assert.equal(arc.style.stroke,nearColor);
    update(3.01); assert.equal(arc.style.opacity,'1'); assert.ok(length() >= 20);
    assert.equal(h.body.find('kotel-stage').classList.contains('is-facing'),false);
    update(0); assert.equal(length(),0); assert.equal(arc.style.opacity,'0');
    assert.ok(h.body.find('kotel-stage').classList.contains('is-facing'));
});

test('illumination stable près du seuil, et onde de confirmation désactivable', () => {
    const h = setup(); h.place();
    const update = error => { h.run('kotelHeading = CompassCore.norm(kotelCompute().dir.bearing - ' + error + ')'); h.context.kotelUpdateNeedle(); };
    const stage = h.body.find('kotel-stage');
    update(2); assert.ok(stage.classList.contains('is-facing'));
    update(4); assert.ok(stage.classList.contains('is-facing'));
    update(6); assert.equal(stage.classList.contains('is-facing'),false);
    assert.ok(stage.classList.contains('has-wave'));
    const checkbox = h.body.find('kotel-alignment-wave'); checkbox.checked = false; checkbox.onchange();
    assert.equal(stage.classList.contains('has-wave'),false);
    assert.equal(h.run('kotelPrefs.alignmentWave'),false);
    assert.equal(h.body.querySelectorAll('.kt-particle').length,12);
});

test('app iPhone : cap natif dès l’ouverture, sans autorisation, sans bouton ni « Connexion… »', async () => {
    let requests = 0, started = 0, stopped = 0, removed = 0, onHeading = null;
    const h = setup(() => { requests++; return Promise.resolve('granted'); });
    h.context.window.Capacitor = { isNativePlatform: () => true, Plugins: { Compass: {
        addListener: (name, fn) => { onHeading = fn; return { remove: () => { removed++; } }; },
        start: () => { started++; return Promise.resolve({ available: true }); },
        stop: () => { stopped++; return Promise.resolve(); }
    } } };
    h.place(); await Promise.resolve();
    assert.equal(requests, 0); assert.equal(started, 1); assert.equal(h.listeners.size, 0);
    assert.equal(h.run('kotelSensor'), 'on');
    assert.equal(h.body.find('kotel-sensor'), undefined);
    assert.doesNotMatch(h.body.textContent, /Connexion à la boussole/);
    const bearing = h.run('kotelCompute().dir.bearing');
    onHeading({ magneticHeading: bearing - 4, accuracy: 5 }); h.flush();
    assert.match(h.body.find('kotel-status-title').textContent, /face au Kotel/);
    onHeading({ magneticHeading: 10, accuracy: -1 }); assert.ok(Math.abs(h.run('kotelHeading') - bearing) < 0.01);
    h.context.kotelStopSensor(); await Promise.resolve();
    assert.ok(stopped >= 1); assert.equal(removed, 1);
    onHeading({ magneticHeading: 200, accuracy: 5 }); assert.equal(h.run('kotelHeading'), null);
});

test('app iPhone sans mesure : invitation à dessiner un 8, jamais d’arrêt ; sans boussole : message', async () => {
    let available = true;
    const h = setup();
    h.context.window.Capacitor = { isNativePlatform: () => true, Plugins: { Compass: {
        addListener: () => ({ remove() {} }), start: () => Promise.resolve({ available }), stop: () => Promise.resolve()
    } } };
    h.place(); h.timeout();
    assert.equal(h.run('kotelSensor'), 'on'); assert.match(h.body.textContent, /dessinant un 8/);
    available = false; h.place(); await Promise.resolve(); await Promise.resolve();
    assert.equal(h.run('kotelSensor'), 'none'); assert.match(h.body.textContent, /pas de boussole/);
});
