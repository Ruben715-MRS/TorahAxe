// Tsitsit (js/tsitsitCore.js, js/app/tsitsit.js) : les nouages, le verdict du fil abîmé, les sources et le branchement de l'outil.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/tsitsitCore.js');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('les nouages : quatre intervalles, les groupes \'Habad redonnent les mêmes tours', () => {
    T.CUSTOMS.forEach(c => assert.equal(c.windings.length, 4, c.id));
    const sum = a => a.reduce((x, y) => x + y, 0);
    assert.equal(sum(T.custom('ari').windings), 39);
    assert.equal(sum(T.custom('sefarade').windings), 26);
    T.custom('habad').groups.forEach((g, i) => assert.equal(sum(g), T.custom('habad').windings[i]));
    assert.equal(T.customFor('habad'), 'habad');
    assert.equal(T.customFor('ashkenaze'), 'ari');
    assert.equal(T.custom('inconnu').id, 'ari');
    // L'arête : d'office pour le rite séfarade et pour 10-5-6-5, jamais avec les groupes 'Habad.
    assert.equal(T.ridgeFor('sefarade', T.custom('ari')), true);
    assert.equal(T.ridgeFor('ashkenaze', T.custom('ari')), false);
    assert.equal(T.ridgeFor('ashkenaze', T.custom('sefarade')), true);
    assert.equal(T.ridgeFor('sefarade', T.custom('habad')), false);
    assert.equal(T.withRidge(T.custom('habad'), true).ridge, undefined);
    assert.equal(T.custom('ari').ridge, undefined);
});

test('le fil abîmé : rien tant qu\'une réponse manque, et le doute renvoie à un rav', () => {
    const st = a => { const v = T.verdict(a); return v && v.status; };
    assert.equal(st({}), null);
    assert.equal(st({ atHole: true }), 'no');
    assert.equal(st({ atHole: false }), null);
    assert.equal(st({ atHole: false, torn: 0 }), 'ok');
    assert.equal(st({ atHole: false, torn: 1 }), 'ok');
    assert.equal(st({ atHole: false, torn: 3 }), 'ask');
    assert.equal(st({ atHole: false, torn: 2 }), null);
    assert.equal(st({ atHole: false, torn: 2, stubs: true }), 'ok');
    assert.equal(st({ atHole: false, torn: 2, stubs: false }), null);
    assert.equal(st({ atHole: false, torn: 2, stubs: false, sure: true }), 'ok');
    assert.equal(st({ atHole: false, torn: 2, stubs: false, sure: false }), 'ask');
});

test('chaque carte : un titre, du texte, une source, et sa relecture en champ caché', () => {
    ['sefarade', 'ashkenaze'].forEach(rite => {
    const all = T.wear(rite).concat(T.MAKE, T.CHECK_NOTES, T.HALAKHOT);
    assert.equal(new Set(all.map(x => x.id)).size, all.length);
    all.forEach(x => {
        assert.ok(x.title && x.items.length && x.items.every(s => s.length > 10), x.id);
        assert.ok(x.src, x.id + ' : source');
        assert.equal(x.review, true, x.id);
    });
    });
    assert.deepEqual(T.wear('habad'), T.WEAR);
});

test('le branchement : l\'écran, les scripts, l\'outil et la carte de l\'Explorer', () => {
    const html = read('index.html');
    assert.match(html, /id="screen-tool-tsitsit"/);
    assert.match(html, /id="tool-tsitsit-body"/);
    assert.ok(html.indexOf('js/tsitsitCore.js') > 0 && html.indexOf('js/app/tsitsit.js') > html.indexOf('js/tsitsitCore.js'));
    const tools = read('js/app/tools.js');
    assert.match(tools, /tsitsit: 'screen-tool-tsitsit'/);
    assert.match(tools, /tsitsit: \(\) => toolTsitsitInit\(\)/);
    const home = read('js/app/home.js');
    assert.match(home, /tsitsit: \{ he: 'ציצית'/);
    assert.match(home, /as: 'mini', ids: \[[^\]]*'tsitsit'/);
    assert.doesNotMatch(read('js/app/tsitsit.js') + read('js/tsitsitCore.js'), /innerHTML/);
});
