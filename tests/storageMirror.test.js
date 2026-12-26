// La copie de sécurité du stockage de l'iPhone (js/storageMirror.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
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
function launch(storage, session, file) {
    class Proto extends FakeStorage {}
    Object.setPrototypeOf(storage, Proto.prototype);
    ['setItem', 'removeItem', 'clear'].forEach(n => { Proto.prototype[n] = FakeStorage.prototype[n]; });
    const app = { file: file, pending: null };
    app.mirror = Mirror.start({
        storage, session, proto: Proto.prototype, snapshot: file,
        post: e => { app.file = e; }, later: fn => { app.pending = fn; return 1; }, cancel: () => { app.pending = null; }
    });
    return app;
}
const settings = { torahaxe_welcome_v1: '1', zmanimPlace: '{"name":"Marseille"}', zmanimReminders: '{"on":true}' };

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
    assert.deepStrictEqual(app.file, {});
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

test('la page charge la copie avant tout autre accès au stockage, et l\'iPhone la branche', () => {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(html.indexOf('js/storageMirror.js') > 0);
    assert.ok(html.indexOf('js/storageMirror.js') < html.indexOf('localStorage'));
    const swift = fs.readFileSync(path.join(root, 'ios/App/App/MainViewController.swift'), 'utf8');
    assert.ok(swift.includes('name: "axeStorage"') && swift.includes('window.__axeStorageCopy'));
});
