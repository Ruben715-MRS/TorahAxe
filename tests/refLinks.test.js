'use strict';
// Les liens automatiques vers le Tanakh, le Talmud et la Michna (js/app/ref-links.js) : le fichier est chargé, et les écrans qu'il exclut existent.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(root, 'js/app/ref-links.js'), 'utf8');

test('ref-links.js est chargé après commandments.js, qui définit appendLinkedText', () => {
    const a = html.indexOf('js/app/commandments.js"'), b = html.indexOf('js/app/ref-links.js"');
    assert.ok(a > 0 && b > a);
});

test('les écrans exclus des liens automatiques existent dans index.html', () => {
    const list = [...src.matchAll(/REF_LINK_(?:SKIP|LAW)_SCREENS = \[([\s\S]*?)\];/g)].flatMap(m => m[1].match(/screen-[a-z-]+/g));
    assert.ok(list.length > 5);
    assert.deepStrictEqual(list.filter(id => html.indexOf('id="' + id + '"') < 0), []);
});
