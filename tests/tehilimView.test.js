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
    // Verset par verset aussi : le numéro suit le même réglage, et l'interrupteur est proposé dans les deux mises en page.
    assert.ok(/tehilimVerseBlock\(box, txt, frs\[i\] \|\| '', v\.num \? from \+ i : 0\)/.test(src));
    assert.ok(!/layout === 'text'\) box\.appendChild/.test(src));
});

test('Téhilim : on commence par la lecture, sauf si l\'on a choisi l\'introduction', () => {
    [null, '{"num":false}', '{"start":"end"}'].forEach(x => assert.strictEqual(view(x).start, 'read'));
    assert.strictEqual(view('{"start":"intro"}').start, 'intro');
    assert.ok(/function openTehilim[\s\S]*?tehilimShow\(tehilimView\(\)\.start\)/.test(src));
});

test('Téhilim : téamim affichés par défaut ; masqués, les voyelles, le maqaf et le sof passouk restent', () => {
    assert.strictEqual(view(null).taam, true);
    assert.strictEqual(view('{"num":false}').taam, true);
    assert.strictEqual(view('{"taam":false}').taam, false);
    const from = src.indexOf('function tehilimShownHe');
    const fn = src.slice(from, src.indexOf('\n}', from) + 2);
    const shown = taam => new Function('tehilimView', fn + 'return tehilimShownHe;')(() => ({ taam: taam }));
    const verse = 'טָבַ\u05A5עְתִּי \u05C0 בִּיוֵ\u05A3ן עַל\u05BEשׁוֹשַׁנִּ\u0596ים לְדָוִ\u05BDד\u05C3';
    assert.strictEqual(shown(true)(verse), verse);
    assert.strictEqual(shown(false)(verse), 'טָבַעְתִּי בִּיוֵן עַל\u05BEשׁוֹשַׁנִּים לְדָוִד\u05C3');
});

test('Téhilim : tout sur une page par défaut ; « un par un » reste si on l\'a choisi', () => {
    [null, '{"num":false}', '{"page":true}'].forEach(x => assert.strictEqual(view(x).page, true));
    assert.strictEqual(view('{"page":false}').page, false);
});
