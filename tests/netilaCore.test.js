// Nétilat Yadaïm (js/netilaCore.js, js/app/netila.js) : l'ordre des gestes des trois ablutions et le branchement de l'outil.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const N = require('../js/netilaCore.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const steps = id => N.CASES.find(c => c.id === id).steps;
const pours = id => steps(id).filter(s => s.pose === 'pour' || s.pose === 'tap').map(s => s.on);

test('au réveil en alternant, avant le pain trois fois de suite, la bénédiction avant d\'essuyer', () => {
    assert.deepStrictEqual(pours('reveil'), ['right', 'left', 'right', 'left', 'right', 'left']);
    assert.deepStrictEqual(pours('pain'), ['right', 'right', 'right', 'left', 'left', 'left']);
    ['reveil', 'pain'].forEach(id => {
        const poses = steps(id).map(s => s.pose);
        assert.ok(poses.indexOf('raise') < poses.indexOf('dry'));
    });
});

test('après les toilettes : au robinet, on s\'essuie puis Acher yatsar selon le rite', () => {
    assert.deepStrictEqual(steps('toilettes').map(s => s.pose), ['tap', 'tap', 'dry', 'raise']);
    ['sefarade', 'ashkenaze', 'habad'].forEach(rite => assert.match(N.blessing('acherYatsar', rite).he, /יָצַר/));
    assert.match(N.blessing('netila').fr, /ablution des mains/);
    N.COMPARE.rows.forEach(r => assert.strictEqual(r.length, N.COMPARE.head.length));
});

test('l\'outil est branché : écran, scripts, ouverture et carte d\'Explorer', () => {
    const html = read('index.html');
    assert.match(html, /id="screen-tool-netila"/);
    assert.ok(html.indexOf('js/netilaCore.js') > 0 && html.indexOf('js/app/netila.js') > html.indexOf('js/netilaCore.js'));
    assert.match(read('js/app/tools.js'), /netila: \(\) => toolNetilaInit\(\)/);
    assert.match(read('js/app/home.js'), /as: 'mini', ids: \[[^\]]*'netila'/);
    assert.doesNotMatch(read('js/app/netila.js'), /innerHTML/);
});
