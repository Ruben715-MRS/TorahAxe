'use strict';
// La fin d'un récit renvoie aux frises de TorahAxe (js/app/recits.js) : les thèmes cités, le quiz (une frise des événements du récit), les liens vers un événement.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/recitsCore.js');
const root = path.join(__dirname, '..');
const themes = JSON.parse(fs.readFileSync(path.join(root, 'data/frises-themes.json'), 'utf8')).themes;
const recit = (id) => JSON.parse(fs.readFileSync(path.join(root, 'assets/recits', id + '.json'), 'utf8'));

test('friseLinks : les thèmes et événements absents de TorahAxe sont ignorés, l\'ordre du récit est gardé, sans doublon', () => {
    const th = [{ id: 'a', nom: 'A', events: [{ id: 'e1' }, { id: 'e2' }] }, { id: 'b', nom: 'B', events: [{ id: 'e2', titre: 'autre' }, { id: 'e3' }] }];
    const l = C.friseLinks({ themes: ['x', 'b', 'a', 'b'], evenements: ['e3', 'zz', 'e1', 'e2', 'e3'] }, th);
    assert.deepStrictEqual(l.themes.map(t => t.id), ['b', 'a']);
    assert.deepStrictEqual(l.events.map(e => e.id), ['e3', 'e1', 'e2']);
    assert.strictEqual(l.event('e2'), th[0].events[1], 'la première frise qui a l\'événement');
    assert.strictEqual(l.event('zz'), null);
    assert.deepStrictEqual(C.friseLinks(null, null).events, []);
});

test('chaque récit cite au moins une frise de TorahAxe', () => {
    const index = JSON.parse(fs.readFileSync(path.join(root, 'assets/recits/index.json'), 'utf8'));
    const ids = (index.recits || index).map(r => r.id);
    assert.ok(ids.length > 0);
    ids.forEach(id => assert.ok(C.friseLinks(recit(id), themes).themes.length >= 1, id));
});

test('le quiz de fin : assez d\'événements dans les frises pour chaque récit', () => {
    ['bar-kokhba', 'israel-1948', 'espagne-1492', 'affaire-dreyfus'].forEach(id => assert.ok(C.friseLinks(recit(id), themes).events.length >= 3, id));
});

// La fiche d'un événement propose « Lire le récit » d'après index.json (RecitsCore.forEvent) : la liste doit y être celle du fichier du récit.
test('index.json : chaque récit y porte la même liste d\'événements que son fichier', () => {
    const index = JSON.parse(fs.readFileSync(path.join(root, 'assets/recits/index.json'), 'utf8'));
    index.recits.forEach(r => assert.deepStrictEqual(r.evenements, recit(r.id).evenements, r.id));
});

test('forEvent : les récits qui racontent un événement, du plus ancien au plus récent', () => {
    const index = JSON.parse(fs.readFileSync(path.join(root, 'assets/recits/index.json'), 'utf8')).recits;
    assert.deepStrictEqual(C.forEvent(index, ['hjc_60']).map(r => r.id), ['affaire-dreyfus', 'israel-1948']);
    assert.deepStrictEqual(C.forEvent(index, ['inconnu']), []);
    assert.deepStrictEqual(C.forEvent(index, []), []);
});

test('les fiches des frises : chaque événement a sa description', () => {
    themes.forEach(th => th.events.forEach(e => assert.ok(typeof e.description === 'string' && e.description.length > 40, th.id + '/' + e.id)));
});
