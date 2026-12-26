const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const D = require('../js/deuilCore.js');
const P = require('../js/personalDatesCore.js');
const H = require('../js/siddurHalakhaData.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('deuil : chaque bloc repris existe dans la note de halakha, pour les trois rites', () => {
    ['sefarade', 'ashkenaze', 'habad'].forEach(rite => {
        const heads = H.forSection('deuil', rite).blocks.map(b => b.h);
        D.PHASES.concat([D.VISIT]).forEach(p => p.blocks.forEach(h => assert.ok(heads.includes(h), rite + ' : ' + h)));
    });
});

test('deuil : la période en cours suit la date de l\'enterrement', () => {
    const item = P.normalizeStore({ items: [{ type: 'hazkara', name: '-', hebrew: P.hebrewOfCivil({ year: 2027, month: 1, day: 12 }), parent: true, burial: { year: 2027, month: 1, day: 12 } }] }).items[0];
    const m = P.mourning(item, { rite: 'sefarade' });
    const at = n => D.phaseAt(m, m.burial + n);
    assert.strictEqual(at(-1).id, 'avant');
    assert.deepStrictEqual(at(0), { id: 'chiva', day: 1, of: 7 });
    assert.deepStrictEqual(at(6), { id: 'chiva', day: 7, of: 7 });
    assert.deepStrictEqual(at(7), { id: 'chloshim', day: 8, of: 30 });
    assert.strictEqual(at(30).id, 'annee');
    assert.strictEqual(at(500).id, 'fini');
});

test('deuil : la formule suit le rite, et l\'écran est branché', () => {
    assert.strictEqual(D.formulaFor('sefarade'), D.FORMULAS.sefarade);
    assert.strictEqual(D.formulaFor('habad'), D.FORMULAS.ashkenaze);
    const index = read('index.html');
    ['screen-tool-deuil', 'js/deuilCore.js', 'js/app/deuil.js'].forEach(x => assert.ok(index.includes(x), x));
    assert.match(read('js/app/tools.js'), /deuil: 'screen-tool-deuil'/);
    assert.match(read('js/app/home.js'), /'deuil', 'personalDates'/);
});
