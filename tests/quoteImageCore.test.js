const test = require('node:test');
const assert = require('node:assert');
const I = require('../js/quoteImageCore.js');

const measure = (s, size) => s.length * size * 0.5;   // chaque caractère : une demi-taille de large

test('wrap : coupe aux espaces, sans dépasser', () => {
    const lines = I.wrap('un deux trois quatre cinq six', 20, 100, measure);   // 10 caractères par ligne
    assert.deepStrictEqual(lines, ['un deux', 'trois', 'quatre', 'cinq six']);
    lines.forEach(l => assert.ok(measure(l, 20) <= 100));
    assert.deepStrictEqual(I.wrap('', 20, 100, measure), []);
    assert.deepStrictEqual(I.wrap('  a   b ', 20, 100, measure), ['a b']);
});

test('wrap : un mot trop long est coupé en morceaux', () => {
    const lines = I.wrap('abcdefghijklmnopqrstuvwxyz', 20, 100, measure);
    assert.deepStrictEqual(lines, ['abcdefghij', 'klmnopqrst', 'uvwxyz']);
});

test('layout : la plus grande taille qui tient', () => {
    const text = 'a '.repeat(40).trim();   // 79 caractères
    const o = { maxSize: 60, minSize: 20, maxWidth: 400, maxHeight: 300, ratio: 1.5, step: 2 };
    const r = I.layout(text, o, measure);
    assert.ok(r.height <= o.maxHeight);
    assert.ok(r.size >= o.minSize && r.size <= o.maxSize);
    // une taille de plus (pas de 2) ne tiendrait plus
    if (r.size < o.maxSize) {
        const bigger = I.wrap(text, r.size + 2, o.maxWidth, measure);
        assert.ok(bigger.length * (r.size + 2) * 1.5 > o.maxHeight);
    }
    assert.strictEqual(r.lineHeight, r.size * 1.5);
    assert.strictEqual(r.lines.join(' '), text);
});

test('layout : un court texte garde la taille maximale ; un texte énorme tombe à la taille minimale', () => {
    const o = { maxSize: 60, minSize: 30, maxWidth: 800, maxHeight: 400 };
    assert.strictEqual(I.layout('Bonjour', o, measure).size, 60);
    const huge = I.layout('mot '.repeat(2000), o, measure);
    assert.strictEqual(huge.size, 30);
});

test('ellipsize', () => {
    assert.strictEqual(I.ellipsize('court', 20, 200, measure), 'court');
    const e = I.ellipsize('un texte beaucoup trop long pour la ligne', 20, 100, measure);
    assert.ok(e.endsWith('…') && measure(e, 20) <= 100);
});

test('fileName', () => {
    assert.strictEqual(I.fileName({ id: 'avot-1-14' }), 'torahaxe-citation-avot-1-14.png');
    assert.strictEqual(I.fileName({ id: '../x y' }), 'torahaxe-citation-xy.png');
    assert.strictEqual(I.fileName(null), 'torahaxe-citation.png');
});

test('base64Of : seulement un PNG en data URL', () => {
    assert.strictEqual(I.base64Of('data:image/png;base64,QUJD'), 'QUJD');
    assert.strictEqual(I.base64Of('data:text/plain;base64,QUJD'), null);
    assert.strictEqual(I.base64Of(''), null);
});

const URL_PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('deliver : application iOS, cache puis feuille de partage, puis nettoyage', async () => {
    const calls = [];
    const env = { capacitor: { isNativePlatform: () => true, Plugins: {
        Filesystem: { writeFile: async o => { calls.push(['write', o.path, o.data, o.encoding, o.directory]); return { uri: 'file:///c/x.png' }; }, deleteFile: async o => { calls.push(['delete', o.path]); } },
        Share: { share: async o => { calls.push(['share', o.files[0]]); } } } } };
    assert.strictEqual(await I.deliver(env, 'x.png', URL_PNG), 'done');
    assert.deepStrictEqual(calls, [['write', 'x.png', 'iVBORw0KGgo=', undefined, 'CACHE'], ['share', 'file:///c/x.png'], ['delete', 'x.png']]);
});

test('deliver : iOS, feuille fermée = cancel ; plugin absent = error', async () => {
    const mk = share => ({ capacitor: { isNativePlatform: () => true, Plugins: { Filesystem: { writeFile: async () => ({ uri: 'u' }), deleteFile: async () => {} }, Share: { share } } } });
    assert.strictEqual(await I.deliver(mk(async () => { throw new Error('Share canceled'); }), 'x.png', URL_PNG), 'cancel');
    assert.strictEqual(await I.deliver(mk(async () => { throw new Error('boom'); }), 'x.png', URL_PNG), 'error');
    assert.strictEqual(await I.deliver({ capacitor: { isNativePlatform: () => true, Plugins: {} } }, 'x.png', URL_PNG), 'error');
    assert.strictEqual(await I.deliver({}, 'x.png', 'pas une image'), 'error');
});

test('deliver : navigateur qui partage un fichier, sinon téléchargement', async () => {
    let shared = null;
    const File = class { constructor(parts, name, o) { this.parts = parts; this.name = name; this.type = o.type; } };
    const base = { atob: s => Buffer.from(s, 'base64').toString('binary'), File: File, Blob: class { constructor(p, o) { this.p = p; this.o = o; } } };
    const nav = { canShare: o => !!o.files, share: async o => { shared = o.files[0]; } };
    assert.strictEqual(await I.deliver(Object.assign({ navigator: nav }, base), 'x.png', URL_PNG), 'done');
    assert.strictEqual(shared.name, 'x.png');
    assert.strictEqual(shared.type, 'image/png');
    assert.strictEqual(shared.parts[0][0], 0x89);   // l'octet de signature du PNG
    const cancelNav = { canShare: () => true, share: async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); } };
    assert.strictEqual(await I.deliver(Object.assign({ navigator: cancelNav }, base), 'x.png', URL_PNG), 'cancel');
    const clicked = [];
    const doc = { createElement: () => ({ click() { clicked.push('click'); }, remove() {} }), body: { appendChild() {} } };
    assert.strictEqual(await I.deliver(Object.assign({ navigator: {}, document: doc, URL: { createObjectURL: () => 'blob:x' } }, base), 'x.png', URL_PNG), 'done');
    assert.deepStrictEqual(clicked, ['click']);
});
