// Réglages de lecture des Téhilim (js/app/tehilim.js) : les numéros des versets sont affichés par défaut, et se masquent.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../js/app/tehilim.js'), 'utf8');
const start = src.indexOf('const TEHILIM_VIEW_KEY');
const code = src.slice(start, src.indexOf('function tehilimSaveView', start));
const view = saved => new Function('localStorage', code + 'return tehilimView();')({ getItem: () => saved });

test('Téhilim : numéros affichés par défaut, même avec des réglages enregistrés avant cette option', () => {
    assert.strictEqual(view(null).num, true);
    assert.strictEqual(view('{"tr":true,"layout":"text"}').num, true);
    assert.strictEqual(view('{"num":false}').num, false);
    assert.ok(/if \(v\.num\) hp\.append\(tehilimEl\('span', 'teh-vnum'/.test(src));
});

test('Téhilim : on commence par la lecture, sauf si l\'on a choisi l\'introduction', () => {
    [null, '{"num":false}', '{"start":"end"}'].forEach(x => assert.strictEqual(view(x).start, 'read'));
    assert.strictEqual(view('{"start":"intro"}').start, 'intro');
    assert.ok(/function openTehilim[\s\S]*?tehilimShow\(tehilimView\(\)\.start\)/.test(src));
});
