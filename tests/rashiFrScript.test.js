'use strict';
// La logique pure de scripts/rashi_fr.js (traduction de Rachi par lots) : retrait des voyelles, regroupement par paracha, vérification des réponses, fusion dans le fichier français.
// Aucun appel réseau.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = require('../scripts/rashi_fr.js');

const it = (c, v, i, he) => ({ c, v, i, he, heStripped: R.stripMarks(he) });

test('stripMarks retire voyelles et cantillation, garde consonnes et balises', () => {
    assert.strictEqual(R.stripMarks('<b>בְּרֵאשִׁית.</b> אָמַר'), '<b>בראשית.</b> אמר');
});

test('flatten : chapitre et verset à partir de 1, rang à partir de 0, versets vides ignorés', () => {
    const out = R.flatten({ chapters: [[['a', 'b'], []], [null, ['c']]] });
    assert.deepStrictEqual(out.map(x => [x.c, x.v, x.i, x.he]), [[1, 1, 0, 'a'], [1, 1, 1, 'b'], [2, 2, 0, 'c']]);
});

test('groupItems : coupe au début d\'une paracha et quand le lot est trop gros, jamais au milieu d\'un verset', () => {
    const items = [it(1, 1, 0, 'אאאאא'), it(1, 1, 1, 'ב'), it(1, 2, 0, 'ג'), it(1, 3, 0, 'ד'), it(2, 1, 0, 'ה')];
    const starts = [{ c: 1, v: 1 }, { c: 2, v: 1 }];
    const g = R.groupItems(items, starts, 6);
    assert.deepStrictEqual(g.map(x => x.items.map(y => y.c + ':' + y.v + ':' + y.i)), [['1:1:0', '1:1:1'], ['1:2:0', '1:3:0'], ['2:1:0']]);
    // un seul lot quand tout tient dans une paracha
    assert.strictEqual(R.groupItems(items.slice(0, 4), starts, 1000).length, 1);
});

test('chunkId respecte le format accepté par l\'API (lettres, chiffres, _ et -, 64 caractères)', () => {
    assert.match(R.chunkId('deuteronome', { c: 34, v: 12, i: 3 }), /^[A-Za-z0-9_-]{1,64}$/);
});

test('parseAnswer : accepte un tableau JSON (même dans un bloc de code), refuse une longueur ou des balises <b> qui ne correspondent pas', () => {
    const items = [it(1, 1, 0, '<b>א.</b> ב'), it(1, 1, 1, 'ג')];
    assert.deepStrictEqual(R.parseAnswer('["<b>A.</b> B"," C "]', items), { ok: true, texts: ['<b>A.</b> B', 'C'] });
    assert.strictEqual(R.parseAnswer('```json\n["<b>A.</b> B","C"]\n```', items).ok, true);
    assert.strictEqual(R.parseAnswer('["<b>A.</b> B"]', items).ok, false);
    assert.strictEqual(R.parseAnswer('["A B","C"]', items).ok, false);        // balise <b> perdue
    assert.strictEqual(R.parseAnswer('["<b>A.</b> B",""]', items).ok, false);
    assert.strictEqual(R.parseAnswer('pas du json', items).ok, false);
});

test('buildRequest : le prompt système est marqué pour le cache et l\'entrée est le tableau JSON de l\'hébreu sans voyelles', () => {
    const items = [it(1, 1, 0, 'בְּ')];
    const r = R.buildRequest('x', items, 'SYS', 'm');
    assert.strictEqual(r.custom_id, 'x');
    assert.deepStrictEqual(r.params.system[0].cache_control, { type: 'ephemeral' });
    assert.strictEqual(r.params.messages[0].content, '["ב"]');
});

test('mergeBook : garde l\'existant, remplit les trous, null pour un chapitre non traité, complete seulement quand tout est traduit', () => {
    const he = { chapters: [[['א'], ['ב', 'ג']], [['ד']]] };
    const first = R.mergeBook('genesis', he, null, [{ c: 1, v: 1, i: 0, fr: 'A' }, { c: 1, v: 2, i: 1, fr: 'C' }]);
    assert.deepStrictEqual(first.chapters, [[['A'], ['', 'C']], null]);
    assert.strictEqual(first.complete, false);
    assert.strictEqual(first.source, R.SOURCE_NOTE);
    const second = R.mergeBook('genesis', he, first, [{ c: 1, v: 2, i: 0, fr: 'B' }, { c: 2, v: 1, i: 0, fr: 'D' }]);
    assert.deepStrictEqual(second.chapters, [[['A'], ['B', 'C']], [['D']]]);
    assert.strictEqual(second.complete, true);
});

test('le fichier français existant garde la mention « traduction automatique non relue » (on ne la retire pas sans relecture humaine)', () => {
    for (const b of ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome', 'psaumes']) {
        const f = path.join(__dirname, '..', 'data', 'tanakh', 'rashi-fr-' + b + '.json');
        if (fs.existsSync(f)) assert.match(JSON.parse(fs.readFileSync(f, 'utf8')).source, /traduction automatique non relue/);
    }
});

test('les Psaumes français sont complets, alignés sur l\'hébreu, avec les mêmes balises <b>', () => {
    const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tanakh', f), 'utf8'));
    const he = read('rashi-psaumes.json'), fr = read('rashi-fr-psaumes.json');
    assert.strictEqual(fr.complete, true);
    R.flatten(he).forEach(x => {
        const t = fr.chapters[x.c - 1][x.v - 1][x.i];
        assert.ok(t, x.c + ':' + x.v + ':' + x.i);
        assert.strictEqual((t.match(/<b>/g) || []).length, (x.he.match(/<b>/g) || []).length, x.c + ':' + x.v + ':' + x.i);
    });
});
