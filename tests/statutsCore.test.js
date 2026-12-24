const test = require('node:test');
const assert = require('node:assert');
const Data = require('../js/statutsData.js');
const Core = require('../js/statutsCore.js');

// Le tableau complet, vérifié contre le texte hébreu du Rambam (Issouré Biah 12, 15, 17, 18, 19).
// Chaque case : niveau (p permise, r rabbinique, l lav, e 'erva) / statut de l'enfant. « - » : hors du champ.
const MOTHERS = ['cohen', 'levi', 'israel', 'halal', 'mamzer', 'ger', 'gerushah', 'almanah', 'halutzah', 'zonah', 'eshet_ish', 'nochri', 'eved'];
const TABLE = {
    cohen:  'p/cohen p/cohen p/cohen l/halal l/mamzer l/halal l/halal p/cohen r/halal l/halal e/mamzer l/nochri l/eved',
    levi:   'p/levi p/levi p/levi p/levi l/mamzer p/levi p/levi p/levi p/levi p/levi e/mamzer l/nochri r/eved',
    israel: 'p/israel p/israel p/israel p/israel l/mamzer p/israel p/israel p/israel p/israel p/israel e/mamzer l/nochri r/eved',
    halal:  'p/halal p/halal p/halal p/halal l/mamzer p/halal p/halal p/halal p/halal p/halal e/mamzer l/nochri r/eved',
    ger:    'p/israel p/israel p/israel p/israel p/mamzer p/israel p/israel p/israel p/israel p/israel e/mamzer l/nochri r/eved',
    mamzer: 'l/mamzer l/mamzer l/mamzer l/mamzer p/mamzer p/mamzer l/mamzer l/mamzer l/mamzer l/mamzer e/mamzer l/nochri p/eved',
    nochri: 'l/israel l/israel l/israel l/israel l/mamzer l/israel l/israel l/israel l/israel l/israel e/israel - -'
};

const mothersWith = (father, note) => MOTHERS.filter(m => Core.evaluate(father, m).notes.includes(note));

test('le tableau des 91 combinaisons', () => {
    assert.strictEqual(Core.matrix().length, 91);
    Object.keys(TABLE).forEach(father => {
        const got = MOTHERS.map(m => {
            const r = Core.evaluate(father, m);
            return r.union ? r.union.level[0] + '/' + r.child.status : '-';
        }).join(' ');
        assert.strictEqual(got, TABLE[father], father);
    });
});

test('la femme devient zona avec un \'halal ou un mamzer', () => {
    assert.deepStrictEqual(mothersWith('halal', 'mere-devient-zona'), ['cohen', 'levi', 'israel', 'mamzer', 'gerushah', 'almanah', 'halutzah']);
    assert.deepStrictEqual(mothersWith('mamzer', 'mere-devient-zona'), ['cohen', 'levi', 'israel', 'gerushah', 'almanah', 'halutzah']);
    assert.deepStrictEqual(mothersWith('israel', 'mere-devient-zona'), []);
});

test('la femme devient \'halala avec un cohen', () => {
    assert.deepStrictEqual(mothersWith('cohen', 'mere-halala'), ['ger', 'gerushah', 'zonah']);
    assert.deepStrictEqual(mothersWith('cohen', 'mere-halala-rabbinique'), ['halutzah']);
});

test('les notes sur les enfants de convertis et la fille d\'un non-Juif', () => {
    assert.deepStrictEqual(mothersWith('ger', 'convertis-mamzer'), ['ger']);
    assert.deepStrictEqual(mothersWith('nochri', 'fille-nochri'), MOTHERS.filter(m => !['mamzer', 'nochri', 'eved'].includes(m)));
});

test('toutes les raisons et notes citées existent, avec un texte', () => {
    Core.matrix().forEach(({ result }) => {
        const e = Core.explain(result);
        [...e.union, ...e.child, ...e.notes].forEach(x => assert.ok(x.fr, x.id));
    });
    assert.ok(Object.values(Data.NOTES).every(n => n.fr));
});

test('la précision sur le mot zona et le statut à la naissance', () => {
    assert.ok(Core.mentionsZona(Core.evaluate('israel', 'zonah')));
    assert.ok(Core.mentionsZona(Core.evaluate('halal', 'israel')));
    assert.ok(!Core.mentionsZona(Core.evaluate('israel', 'israel')));
    assert.ok(Core.statusAtBirthOnly(Core.evaluate('israel', 'zonah')));
    assert.ok(!Core.statusAtBirthOnly(Core.evaluate('nochri', 'israel')));
    assert.ok(!Core.statusAtBirthOnly(Core.evaluate('ger', 'ger')));
    assert.ok(!Core.statusAtBirthOnly(Core.evaluate('halal', 'israel')));
});
