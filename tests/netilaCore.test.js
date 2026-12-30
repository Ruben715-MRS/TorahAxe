// Nétilat Yadaïm (js/netilaCore.js, js/app/netila.js) : l'ordre des gestes du réveil et le branchement de l'outil.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const N = require('../js/netilaCore.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('six versements en alternant, la droite d\'abord, puis la bénédiction avant d\'essuyer', () => {
    assert.deepStrictEqual(N.STEPS.filter(s => s.pose === 'pour').map(s => s.on), ['right', 'left', 'right', 'left', 'right', 'left']);
    assert.deepStrictEqual(N.STEPS.map(s => s.pose).filter(p => p !== 'pour'), ['take', 'pass', 'raise', 'dry']);
    assert.match(N.BLESSING.fr, /ablution des mains/);
});

test('l\'outil est branché : écran, scripts, ouverture et carte d\'Explorer', () => {
    const html = read('index.html');
    assert.match(html, /id="screen-tool-netila"/);
    assert.ok(html.indexOf('js/netilaCore.js') > 0 && html.indexOf('js/app/netila.js') > html.indexOf('js/netilaCore.js'));
    assert.match(read('js/app/tools.js'), /netila: \(\) => toolNetilaInit\(\)/);
    assert.match(read('js/app/home.js'), /'mezouza', 'netila'/);
    assert.doesNotMatch(read('js/app/netila.js'), /innerHTML/);
});
