// Mezouza (js/mezouzaCore.js, js/app/mezouza.js) : la tradition selon le rite, la hauteur de pose, les différences séfarades et ashkénazes, et le branchement de l'outil.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/mezouzaCore.js');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const RITES = ['sefarade', 'ashkenaze', 'habad'];
const text = x => x.items.join(' ');

test('la tradition : \'Habad suit l\'usage ashkénaze, un rite inconnu l\'usage séfarade', () => {
    assert.equal(M.tradition('sefarade'), 'sefarade');
    assert.equal(M.tradition('ashkenaze'), 'ashkenaze');
    assert.equal(M.tradition('habad'), 'ashkenaze');
    assert.equal(M.tradition(undefined), 'sefarade');
});

test('la hauteur : au début du tiers supérieur, un téfa\'h sous le linteau, rien pour une saisie invalide', () => {
    assert.deepEqual(M.height(210), { opening: 210, from: 140, top: 200, small: false });
    assert.equal(M.height('210').from, 140);
    assert.equal(M.height('199,5').from, 133);
    assert.equal(M.height(70).small, true);
    assert.equal(M.height('abc'), null);
    assert.equal(M.height(''), null);
    assert.equal(M.height(-5), null);
});

test('les différences entre les rites : l\'inclinaison, la location, les pièces étroites', () => {
    const step = (rite, id) => M.steps(rite).find(s => s.id === id);
    const hal = (rite, id) => M.halakhot(rite).find(h => h.id === id);
    assert.notEqual(step('sefarade', 'tilt').title, step('ashkenaze', 'tilt').title);
    assert.equal(step('habad', 'tilt').title, step('ashkenaze', 'tilt').title);
    assert.match(text(step('sefarade', 'tilt')), /vertical/i);
    assert.match(text(step('ashkenaze', 'tilt')), /inclin/i);
    assert.notEqual(text(hal('sefarade', 'home')), text(hal('ashkenaze', 'home')));
    assert.notEqual(text(hal('sefarade', 'rooms')), text(hal('ashkenaze', 'rooms')));
});

test('chaque étape et chaque halakha : un titre, du texte, une source, et sa relecture en champ caché', () => {
    RITES.forEach(rite => {
        const all = M.steps(rite).concat(M.halakhot(rite));
        assert.ok(all.length >= 15, rite);
        all.forEach(x => {
            assert.ok(x.title && x.items.length && x.items.every(s => typeof s === 'string' && s.length > 10), rite + ' ' + x.id);
            assert.ok(x.src, rite + ' ' + x.id + ' : source');
            assert.equal(x.review, true, rite + ' ' + x.id);
        });
        assert.equal(M.steps(rite).filter(s => s.calculator).length, 1);
        assert.equal(M.steps(rite).filter(s => s.bless).length, 1);
    });
});

test('la bénédiction et les deux passages du Deutéronome', () => {
    assert.match(M.BLESSING.he.replace(/[\u0591-\u05C7]/g, ''), /מזוזה/);
    assert.match(M.BLESSING.tr, /likboa m[eé]zouza/i);
    assert.equal(M.PASSAGES.length, 2);
    M.PASSAGES.forEach(p => {
        assert.equal(p.book, 'deuteronome');
        assert.ok(p.from < p.to && p.chapter > 0);
    });
    assert.match(read('js/app/tanakh.js'), /'deuteronome'/);
    M.COMPARE.rows.forEach(r => assert.equal(r.length, M.COMPARE.head.length));
});

test('le branchement : l\'écran, les scripts, l\'outil et la carte de l\'Explorer', () => {
    const html = read('index.html');
    assert.match(html, /id="screen-tool-mezouza"/);
    assert.match(html, /id="tool-mezouza-body"/);
    assert.ok(html.indexOf('js/mezouzaCore.js') > 0 && html.indexOf('js/app/mezouza.js') > html.indexOf('js/mezouzaCore.js'));
    const tools = read('js/app/tools.js');
    assert.match(tools, /mezouza: 'screen-tool-mezouza'/);
    assert.match(tools, /mezouza: \(\) => toolMezouzaInit\(\)/);
    const home = read('js/app/home.js');
    assert.match(home, /mezouza: \{ he: 'מזוזה'/);
    assert.match(home, /as: 'mini', ids: \[[^\]]*'mezouza'/);
    const screen = read('js/app/mezouza.js');
    assert.match(screen, /toolReturns\.tanakh = 'screen-tool-mezouza'/);
    assert.doesNotMatch(screen + read('js/mezouzaCore.js'), /📿|innerHTML/);
});
