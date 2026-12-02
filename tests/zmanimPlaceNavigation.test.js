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
