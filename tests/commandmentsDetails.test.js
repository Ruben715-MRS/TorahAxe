const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const C = require('../js/commandmentsCore.js');
const D = require('../js/commandmentsDetailsData.js');
const N = require('../js/commandments613Data.js');
const ui = JSON.parse(fs.readFileSync(__dirname + '/../ui/fr.json', 'utf8'));
const tools = ui.tools || ui;

test('613 détails : un par commandement (248 positifs, 365 négatifs)', () => {
    assert.strictEqual(D.POSITIVE.length, N.POSITIVE.length);
    assert.strictEqual(D.NEGATIVE.length, N.NEGATIVE.length);
    assert.strictEqual(D.POSITIVE.length + D.NEGATIVE.length, 613);
});

test('613 détails : chaque entrée a un « en bref » et un code connu, dont le libellé existe', () => {
    D.POSITIVE.concat(D.NEGATIVE).forEach((e, i) => {
        assert.ok(typeof e[0] === 'string' && e[0].length >= 10, 'en bref #' + i);
        assert.ok(D.CODES.includes(e[1]), 'code #' + i + ' : ' + e[1]);
        assert.ok(e[2] === undefined || (typeof e[2] === 'string' && e[2].length >= 5), 'note #' + i);
    });
    D.CODES.forEach(code => assert.ok(tools['cmd_today_' + code], code));
    ['cmd_detail_brief', 'cmd_detail_today'].forEach(k => assert.ok(tools[k], k));
});

test('613 détails : detailOf et list613 donnent le détail du bon commandement', () => {
    assert.strictEqual(D.detailOf('pos', 1).brief, D.POSITIVE[0][0]);
    assert.strictEqual(D.detailOf('neg', 365).today, 'k');
    assert.strictEqual(D.detailOf('neg', 366), null);
    assert.strictEqual(D.detailOf('pos', 0), null);
    const all = C.list613('all');
    assert.strictEqual(all.length, 613);
    all.forEach(c => assert.ok(c.detail && c.detail.brief, c.kind + c.n));
    const sorciere = C.list613('neg')[309];
    assert.strictEqual(sorciere.text, 'Ne pas laisser vivre une sorcière');
    assert.strictEqual(sorciere.detail.today, 'j');
});

test('613 détails : la recherche porte aussi sur l\'explication « en bref »', () => {
    const found = C.search613('all', 'astrologie');
    assert.ok(found.length > 0);
    assert.ok(found.every(c => C.normalize(c.text + ' ' + c.ref + ' ' + c.detail.brief).includes('astrologie')));
});

test('613 sources talmudiques : une liste non vide pour chaque commandement, au bon format', () => {
    const S = require('../js/commandmentsSourcesData.js');
    assert.strictEqual(S.POSITIVE.length, N.POSITIVE.length);
    assert.strictEqual(S.NEGATIVE.length, N.NEGATIVE.length);
    const FORMAT = /^(Michna |Talmud de Jérusalem, )?[A-ZÉ'a-zéèëïö' ]+ (\d+[ab]|\d+:\d+)$/;
    S.POSITIVE.concat(S.NEGATIVE).forEach((list, i) => {
        assert.ok(list.length >= 1 && list.length <= 5, '#' + i);
        list.forEach(ref => assert.ok(FORMAT.test(ref), ref));
        assert.strictEqual(new Set(list).size, list.length, 'doublon #' + i);
    });
});

test('613 sources talmudiques : repères connus et recherche par traité', () => {
    const S = require('../js/commandmentsSourcesData.js');
    assert.ok(S.sourcesOf('neg', 61).includes('Chevou\'ot 21a'));
    assert.ok(S.sourcesOf('neg', 310).some(r => r.startsWith('Sanhédrin 67')));
    assert.deepStrictEqual(S.sourcesOf('neg', 999), []);
    const c = C.list613('neg')[60];
    assert.ok(c.detail.sources.includes('Chevou\'ot 21a'));
    assert.ok(C.search613('neg', 'chevouot 21a').some(x => x.n === 61));
    assert.ok(tools.cmd_detail_talmud);
});
