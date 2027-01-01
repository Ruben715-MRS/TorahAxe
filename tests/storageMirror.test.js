// La copie de sécurité du stockage de l'iPhone (js/storageMirror.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('node:vm');
const Mirror = require('../js/storageMirror');

class FakeStorage {
    constructor() { this.m = new Map(); }
    get length() { return this.m.size; }
    key(i) { return [...this.m.keys()][i]; }
    getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
    setItem(k, v) { this.m.set(k, String(v)); }
    removeItem(k) { this.m.delete(k); }
    clear() { this.m.clear(); }
}

// Un lancement de l'app : la copie du fichier en entrée, la dernière copie écrite en sortie.
function launch(storage, session, file, now = 1000) {
    class Proto extends FakeStorage {}
    Object.setPrototypeOf(storage, Proto.prototype);
    ['setItem', 'removeItem', 'clear'].forEach(n => { Proto.prototype[n] = FakeStorage.prototype[n]; });
    const app = { file: file, pending: null };
    app.mirror = Mirror.start({
        storage, session, proto: Proto.prototype, snapshot: file,
        post: e => { app.file = e; }, now: () => now, later: fn => { app.pending = fn; return 1; }, cancel: () => { app.pending = null; }
    });
    return app;
}
const settings = {
    torahaxe_welcome_v1: '1', torahaxe_domicile_asked_v1: '1', torahaxe_domicile_v1: 'diaspora',
    torahaxe_gender_v1: 'm', torahaxe_rite_v1: 'sefarade', zmanimPlace: '{"name":"Marseille"}',
    zmanimReminders: '{"on":true}', torahaxe_dates_v1: '[{"day":5,"month":2}]'
};

function assertProfile(storage) {
    // Utilise la vraie décision de l'accueil, avant toute intervention de l'utilisateur.
    const context = vm.createContext({ localStorage: storage });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/app/first-profile.js'), 'utf8'), context);
    context.profileWelcomeShow = () => assert.fail('La fiche a été reposée');
    context.profileDomicileAskShow = () => assert.fail('Le domicile a été redemandé');
    context.profileWelcomeMaybeShow();
    for (const [k, v] of Object.entries(settings)) assert.strictEqual(storage.getItem(k), v, k);
}

test('redémarrages successifs : une date de copie intacte ne garantit pas la présence des réglages', () => {
    let file = { ...settings, [Mirror.MARK]: '1234' };
    for (const keys of [[], ['torahaxe_welcome_v1'], ['torahaxe_welcome_v1', 'torahaxe_domicile_asked_v1']]) {
        const storage = new FakeStorage();
        storage.setItem(Mirror.MARK, file[Mirror.MARK]);
        for (const k of keys) storage.setItem(k, settings[k]);
        file = launch(storage, new FakeStorage(), file).file;
        assertProfile(storage);
        for (const k of Object.keys(settings)) assert.strictEqual(file[k], settings[k]);
    }
});

test('après une perte partielle, les valeurs locales encore présentes sont conservées à date égale', () => {
    const storage = new FakeStorage();
    storage.setItem(Mirror.MARK, '1234');
    storage.setItem('zmanimPlace', 'Paris');
    const app = launch(storage, new FakeStorage(), { ...settings, [Mirror.MARK]: '1234' });
    assert.strictEqual(app.file.zmanimPlace, 'Paris');
    assert.strictEqual(app.file.torahaxe_welcome_v1, '1');
});

test('WebKit recharge la page avec une session intacte mais sans réglages : la dernière copie prime', () => {
    const session = new FakeStorage(), storage = new FakeStorage();
    const initial = { ...settings, zmanimPlace: 'ancienne', [Mirror.MARK]: '100' };
    const first = launch(storage, session, initial);
    storage.setItem('zmanimPlace', settings.zmanimPlace);
    first.mirror.flush();
    const next = new FakeStorage();
    launch(next, session, initial);
    assertProfile(next);
});

test('la copie iPhone fonctionne même si le stockage de session est indisponible', () => {
    const fail = () => { throw new Error('Session inaccessible'); };
    for (const session of [null, { getItem: fail, setItem: fail }, { getItem: () => null, setItem: fail }]) {
        const storage = new FakeStorage();
        launch(storage, session, settings);
        assertProfile(storage);
    }
});

test('une perte de la fiche en cours de séance ne remplace pas la bonne copie par un profil incomplet', () => {
    const storage = new FakeStorage();
    const app = launch(storage, new FakeStorage(), settings);
    storage.m.delete('torahaxe_welcome_v1');
    storage.m.delete('torahaxe_dates_v1');
    app.mirror.flush();
    assert.strictEqual(app.file.torahaxe_welcome_v1, '1');
    assert.strictEqual(app.file.torahaxe_dates_v1, settings.torahaxe_dates_v1);
});

// Exécute aussi la partie du script qui s'installe dans la page et échange avec le pont de l'iPhone.
function webView({ file, readFailed = false, blocked = false, full = false } = {}) {
    class Storage extends FakeStorage {
        setItem(k, v) {
            if (full) throw new Error('Quota atteint');
            super.setItem(k, v);
        }
    }
    const messages = [], listeners = {}, local = new Storage();
    const page = {
        Storage, __axeStorageCopy: file, __axeStorageReadFailed: readFailed,
        get localStorage() { if (blocked) throw new Error('Stockage indisponible'); return local; },
        get sessionStorage() { throw new Error('Session indisponible'); },
        webkit: { messageHandlers: { axeStorage: { postMessage: m => messages.push(m) } } },
        setTimeout: () => 1, clearTimeout() {},
        addEventListener: (name, fn) => { listeners[name] = fn; },
        document: { addEventListener() {} }
    };
    vm.runInNewContext(fs.readFileSync(require.resolve('../js/storageMirror'), 'utf8'), { self: page });
    return { storage: page.localStorage, messages, listeners };
}

test('iPhone : le fichier reste utilisable quand WebKit refuse les lectures ou les écritures', () => {
    for (const options of [{ blocked: true }, { full: true }]) {
        const { storage, messages, listeners } = webView({ file: settings, ...options });
        assertProfile(storage);
        storage.setItem('zmanimPlace', 'Paris');
        listeners.pagehide();
        assert.strictEqual(messages.at(-1).entries.zmanimPlace, 'Paris');
        storage.clear();
        assert.strictEqual(messages.at(-1).reset, true);
        assert.deepStrictEqual(Object.keys(messages.at(-1).entries), [Mirror.MARK]);
    }
});

test('iPhone : une lecture native impossible ne donne pas une date plus récente au stockage vide', () => {
    const { storage, messages, listeners } = webView({ readFailed: true });
    storage.setItem('torahaxe_lang', 'fr');
    storage.removeItem('zmanimPlace');
    listeners.pagehide();
    assert.strictEqual(messages.length, 0);
    assert.strictEqual(storage.getItem(Mirror.MARK), null);
    launch(storage, new FakeStorage(), { ...settings, [Mirror.MARK]: '123' });
    assertProfile(storage);
});

test('iPhone : au premier lancement le profil est sauvegardé dès la validation de la fiche', () => {
    const { storage, messages } = webView();
    assert.strictEqual(storage.getItem('torahaxe_welcome_v1'), null);
    for (const [k, v] of Object.entries(settings)) if (k !== 'torahaxe_welcome_v1') storage.setItem(k, v);
    storage.setItem('torahaxe_welcome_v1', '1');
    const last = messages.at(-1);
    assert.strictEqual(last.reset, false);
    const next = new FakeStorage();
    launch(next, new FakeStorage(), last.entries);
    assertProfile(next);
});

test('une suppression de réglage avant fermeture et un effacement total restent volontaires', () => {
    const storage = new FakeStorage();
    const first = launch(storage, new FakeStorage(), settings);
    storage.removeItem('torahaxe_gender_v1');
    const next = launch(storage, new FakeStorage(), first.file);   // arrêt avant le prochain envoi
    assert.strictEqual(storage.getItem('torahaxe_gender_v1'), null);
    storage.clear();
    const old = new FakeStorage();
    old.m = new Map(Object.entries(settings));   // des données sans date, antérieures à la copie de sécurité
    launch(old, new FakeStorage(), next.file);
    assert.strictEqual(old.getItem('torahaxe_welcome_v1'), null);
    assert.strictEqual(old.getItem('torahaxe_dates_v1'), null);
});

test('un stockage perdu (mise à jour) retrouve la fiche d\'accueil, la ville et les rappels', () => {
    const storage = new FakeStorage();
    const app = launch(storage, new FakeStorage(), settings);
    Object.keys(settings).forEach(k => assert.strictEqual(storage.getItem(k), settings[k]));
    assert.strictEqual(app.file.zmanimPlace, settings.zmanimPlace);
});

test('chaque changement part dans la copie, et un stockage intact n\'est jamais écrasé par elle', () => {
    const storage = new FakeStorage(), session = new FakeStorage();
    const app = launch(storage, session, null);
    storage.setItem('zmanimPlace', 'Paris');
    app.pending();
    assert.strictEqual(app.file.zmanimPlace, 'Paris');
    storage.removeItem('zmanimPlace');
    app.mirror.flush();
    assert.ok(!('zmanimPlace' in app.file));
    launch(storage, new FakeStorage(), { zmanimPlace: 'ancienne' });
    assert.strictEqual(storage.getItem('zmanimPlace'), null);
});

test('« Effacer mes données » vide la copie et rien ne revient, ni au rechargement ni au lancement suivant', () => {
    const storage = new FakeStorage(), session = new FakeStorage();
    const app = launch(storage, session, settings);
    storage.clear();
    assert.deepStrictEqual(Object.keys(app.file), [Mirror.MARK]);
    launch(storage, session, settings);   // rechargement : même session, copie lue au lancement
    assert.strictEqual(storage.getItem('zmanimPlace'), null);
});

test('un stockage vidé en cours de route ne remplace pas la bonne copie', () => {
    const storage = new FakeStorage();
    const app = launch(storage, new FakeStorage(), settings);
    storage.m.clear();
    app.mirror.flush();
    assert.strictEqual(app.file.zmanimPlace, settings.zmanimPlace);
});

test('un stockage resté ancien (enregistrements perdus) reprend la copie, plus récente', () => {
    const old = { zmanimPlace: 'ancienne', torahaxe_rite_v1: 'habad', [Mirror.MARK]: '1' };
    const stale = () => { const s = new FakeStorage(); s.m = new Map(Object.entries(old)); return s; };
    const first = launch(stale(), new FakeStorage(), null);
    const storage = stale();
    const app = launch(storage, new FakeStorage(), first.file);
    storage.setItem('torahaxe_welcome_v1', '1');
    storage.setItem('zmanimPlace', 'Paris');
    storage.removeItem('torahaxe_rite_v1');
    app.pending();
    // Lancements suivants : le stockage revient à chaque fois à son ancien état.
    let file = app.file;
    for (const now of [2000, 3000]) {
        const again = stale();
        file = launch(again, new FakeStorage(), file, now).file;
        assert.strictEqual(again.getItem('torahaxe_welcome_v1'), '1');
        assert.strictEqual(again.getItem('zmanimPlace'), 'Paris');
        assert.strictEqual(again.getItem('torahaxe_rite_v1'), null);
        assert.strictEqual(file.zmanimPlace, 'Paris');
    }
});

test('un stockage plus récent que la copie (copie non écrite) est gardé tel quel', () => {
    const storage = new FakeStorage();
    storage.m = new Map(Object.entries({ zmanimPlace: 'Paris', [Mirror.MARK]: '5000' }));
    const app = launch(storage, new FakeStorage(), { zmanimPlace: 'ancienne', [Mirror.MARK]: '4000' }, 100);
    assert.strictEqual(storage.getItem('zmanimPlace'), 'Paris');
    assert.ok(Number(app.file[Mirror.MARK]) > 5000);   // l'horloge a reculé : la date avance quand même
});

test('un effacement que le stockage n’a pas enregistré reste effacé', () => {
    const storage = new FakeStorage();
    const app = launch(storage, new FakeStorage(), null);
    storage.setItem('zmanimPlace', 'Paris');
    app.pending();
    const stale = new FakeStorage();
    stale.m = new Map(storage.m);
    storage.clear();
    launch(stale, new FakeStorage(), app.file, 2000);
    assert.strictEqual(stale.getItem('zmanimPlace'), null);
});

test('la page charge la copie avant tout autre accès au stockage, et l\'iPhone la branche', () => {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(html.indexOf('js/storageMirror.js') > 0);
    assert.ok(html.indexOf('js/storageMirror.js') < html.indexOf('localStorage'));
    const swift = fs.readFileSync(path.join(root, 'ios/App/App/MainViewController.swift'), 'utf8');
    assert.ok(swift.includes('name: "axeStorage"') && swift.includes('window.__axeStorageCopy'));
});
