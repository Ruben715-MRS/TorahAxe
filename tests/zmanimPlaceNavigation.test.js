const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ZmanimCore = require('../js/zmanimCore');

const source = fs.readFileSync(path.join(__dirname, '../js/app/zmanim.js'), 'utf8');
const paris = { name: 'Paris', lat: 48.8566, lon: 2.3522, elevation: 35, tz: 'Europe/Paris' };

function setup() {
    const storage = new Map(), screens = [], messages = [];
    let renders = 0;
    const context = {
        ZmanimCore,
        Clock: { place: () => null, now: () => Date.parse('2026-12-02T11:45:00Z') },
        localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
        document: { addEventListener() {} }, window: { scrollTo() {} },
        setInterval: () => 1, clearInterval() {},
        showScreen: screen => screens.push(screen),
        toolBack: () => screens.push('screen-main'),
        showToast: message => messages.push(message), t: key => key,
        openTool: () => { screens.push('screen-tool-zmanim'); context.toolZmanimInit(); }
    };
    vm.createContext(context);
    vm.runInContext(source, context);
    context.zmRender = () => { renders++; };
    context.zmRemLoad = context.zmLoadParasha = context.zmLoadHaftarot = context.zmNotifCheck = context.zmResched = () => {};
    return { context, storage, screens, messages, run: text => vm.runInContext(text, context), renders: () => renders };
}

test('choisir une ville depuis Aujourd’hui enregistre le lieu puis retourne à l’accueil', () => {
    const h = setup();
    h.context.zmChoosePlaceFromHome();
    h.context.zmUsePlace(paris);
    assert.equal(JSON.parse(h.storage.get('zmanimPlace')).name, 'Paris');
    assert.deepEqual(h.screens, ['screen-tool-zmanim', 'screen-main']);
    assert.equal(h.run('zmPlaceReturn'), null);
});

test('changer le lieu dans Zmanim conserve la vue Zmanim', () => {
    const h = setup();
    h.context.openTool();
    const before = h.renders();
    h.context.zmUsePlace(paris);
    assert.deepEqual(h.screens, ['screen-tool-zmanim']);
    assert.ok(h.renders() > before);
});

test('annuler le choix depuis l’accueil ne redirige pas une sélection ultérieure dans Zmanim', () => {
    const h = setup();
    h.context.zmChoosePlaceFromHome();
    h.context.zmBack();
    assert.equal(h.storage.has('zmanimPlace'), false);
    h.screens.length = 0;
    h.context.openTool();
    h.context.zmUsePlace(paris);
    assert.deepEqual(h.screens, ['screen-tool-zmanim']);
});

test('le choix explicite de la position suivie retourne lui aussi à l’accueil', () => {
    const h = setup();
    h.context.zmChoosePlaceFromHome();
    h.context.zmApplyDetectedNamed(paris, false, 'Paris', true);
    assert.equal(h.screens.at(-1), 'screen-main');
    assert.equal(JSON.parse(h.storage.get('zmanimPlace')).name, 'Paris');
    assert.ok(h.storage.has('zmanimAutoPos'));
});

test('une mise à jour silencieuse du suivi ne ferme pas le sélecteur ouvert', () => {
    const h = setup();
    h.context.zmChoosePlaceFromHome();
    h.context.zmApplyDetectedNamed(paris, false, 'Paris');
    assert.deepEqual(h.screens, ['screen-tool-zmanim']);
    assert.equal(h.run('zmPlaceReturn'), 'screen-main');
});

test('un lieu invalide conserve le sélecteur et ne quitte pas le parcours de choix', () => {
    const h = setup();
    h.context.zmChoosePlaceFromHome();
    h.context.zmUsePlace({ ...paris, lat: 1000 });
    assert.equal(h.storage.has('zmanimPlace'), false);
    assert.deepEqual(h.screens, ['screen-tool-zmanim']);
    assert.equal(h.run('zmPlaceReturn'), 'screen-main');
    assert.equal(h.messages.length, 1);
});

function withLocation(h, pos) {
    h.context.TorahAxeLocation = { isSupported: () => true, locate: () => Promise.resolve(pos), status: () => Promise.resolve('granted'), currentPosition: () => Promise.resolve(pos) };
    h.context.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ city: 'Marseille' }) });
    h.context.setTimeout = () => 0;
    h.context.clearTimeout = () => {};
}
const settle = () => new Promise(resolve => setImmediate(resolve));
const marseille = { lat: 43.2965, lon: 5.3698 };

test('« Utiliser ma position » propose aussitôt de suivre les déplacements, avant de revenir à l’accueil', async () => {
    const h = setup();
    withLocation(h, marseille);
    h.context.zmChoosePlaceFromHome();
    h.context.zmLocate();
    for (let i = 0; i < 5; i++) await settle();
    assert.ok(h.run('zmFollowOffer'), 'le volet de suivi est ouvert');
    assert.deepEqual(h.screens, ['screen-tool-zmanim'], 'on reste sur le choix du lieu tant que le volet attend');
    assert.equal(h.storage.get('zmanimPlaceGps'), 'true');
    h.context.zmFollowAnswer(true);
    assert.equal(h.storage.get('zmanimFollow'), 'true');
    assert.equal(h.run('zmFollowOffer'), null);
    assert.deepEqual(h.screens, ['screen-tool-zmanim', 'screen-main']);
});

test('« Pas maintenant » ferme le volet sans activer le suivi', async () => {
    const h = setup();
    withLocation(h, marseille);
    h.context.openTool();
    h.context.zmLocate();
    for (let i = 0; i < 5; i++) await settle();
    h.context.zmFollowAnswer(false);
    assert.notEqual(h.storage.get('zmanimFollow'), 'true');
    assert.equal(h.run('zmFollowOffer'), null);
    assert.ok(h.run('zmPlaceIsGps()'));
});

test('le volet ne revient pas quand le suivi est déjà actif', async () => {
    const h = setup();
    withLocation(h, marseille);
    h.storage.set('zmanimFollow', 'true');
    h.context.openTool();
    h.context.zmLocate();
    for (let i = 0; i < 5; i++) await settle();
    assert.equal(h.run('zmFollowOffer'), null);
});

test('choisir une ville à la main met le suivi des déplacements en pause', () => {
    const h = setup();
    h.storage.set('zmanimFollow', 'true');
    h.context.openTool();
    h.context.zmUsePlace(paris);
    assert.equal(h.storage.get('zmanimFollow'), 'false');
    assert.equal(h.storage.get('zmanimPlaceGps'), 'false');
    assert.deepEqual(h.messages, ['tools.zm_follow_paused']);
});

const drace = { lat: 46.158, lon: 4.763 };
function following(pos, status) {
    const h = setup();
    withLocation(h, pos);
    h.context.TorahAxeLocation.status = () => Promise.resolve(status || 'granted');
    h.context.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ city: 'Dracé' }) });
    h.storage.set('zmanimFollow', 'true');
    h.storage.set('zmanimAutoPos', JSON.stringify(marseille));
    h.storage.set('zmanimPlace', JSON.stringify({ ...marseille, name: 'Marseille', elevation: 0, tz: 'Europe/Paris' }));
    return h;
}
const placeName = h => JSON.parse(h.storage.get('zmanimPlace')).name;

test('suivi actif : de Marseille à Dracé, le lieu change tout seul', async () => {
    const h = following(drace);
    h.context.zmAutoFollow();
    for (let i = 0; i < 5; i++) await settle();
    assert.equal(placeName(h), 'Dracé');
    assert.deepEqual(h.messages, ['tools.zm_auto_moved']);
});

test('suivi actif : une lecture manquée est retentée au retour suivant, sans attendre dix minutes', async () => {
    const h = following(null);
    h.context.zmAutoFollow();
    for (let i = 0; i < 5; i++) await settle();
    assert.equal(placeName(h), 'Marseille');
    h.context.TorahAxeLocation.currentPosition = () => Promise.resolve(drace);
    h.context.zmAutoFollow();
    for (let i = 0; i < 5; i++) await settle();
    assert.equal(placeName(h), 'Dracé');
});

test('suivi actif sans accès à la position : l’app le dit, une seule fois', async () => {
    const h = following(drace, 'prompt');
    for (let n = 0; n < 2; n++) {
        h.context.zmAutoFollow();
        for (let i = 0; i < 5; i++) await settle();
    }
    assert.equal(placeName(h), 'Marseille');
    assert.deepEqual(h.messages, ['tools.zm_gps_failed']);
});

test('le plugin Geolocation attendu par js/location.js est enregistré dans les deux apps', () => {
    const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.match(read('js/location.js'), /Plugins\.Geolocation/);
    assert.match(read('ios/App/App/GeolocationPlugin.swift'), /jsName = "Geolocation"/);
    assert.match(read('ios/App/App/MainViewController.swift'), /registerPluginInstance\(GeolocationPlugin\(\)\)/);
    assert.match(read('ios/App/App.xcodeproj/project.pbxproj'), /GeolocationPlugin\.swift in Sources \*\/,/);
    assert.match(read('android/app/src/main/java/com/torahaxe/app/GeolocationPlugin.java'), /name = "Geolocation"/);
    assert.match(read('android/app/src/main/java/com/torahaxe/app/MainActivity.java'), /registerPlugin\(GeolocationPlugin\.class\)/);
});
