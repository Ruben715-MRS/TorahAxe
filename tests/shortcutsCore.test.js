// Mes raccourcis : la liste enregistrée, l'ajout, le retrait et l'ordre (js/shortcutsCore.js).
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/shortcutsCore.js');

const known = id => ['torahReader', 'tanakh', 'dailygame', 'hebrewCalendar'].includes(id);

test('lecture : liste absente, abîmée ou d\'un autre type -> vide', () => {
    assert.deepStrictEqual(S.parse(null, known), []);
    assert.deepStrictEqual(S.parse('{oups', known), []);
    assert.deepStrictEqual(S.parse('{"a":1}', known), []);
    assert.deepStrictEqual(S.parse('"tanakh"', known), []);
});

test('lecture : rubriques inconnues, doublons et valeurs étranges ignorés, ordre gardé', () => {
    assert.deepStrictEqual(S.parse(JSON.stringify(['tanakh', 'disparu', 3, '', 'tanakh', 'torahReader']), known), ['tanakh', 'torahReader']);
});

test('au plus MAX raccourcis', () => {
    const many = Array.from({ length: S.MAX + 5 }, (_, i) => 'r' + i);
    assert.strictEqual(S.normalize(many).length, S.MAX);
    const full = S.toggle(S.normalize(many), 'nouveau');
    assert.strictEqual(full.full, true);
    assert.strictEqual(full.list.length, S.MAX);
    assert.ok(!full.list.includes('nouveau'));
});

test('ajouter à la fin, puis retirer', () => {
    const a = S.toggle(['tanakh'], 'torahReader');
    assert.deepStrictEqual(a, { list: ['tanakh', 'torahReader'], added: true, full: false });
    const b = S.toggle(a.list, 'tanakh');
    assert.deepStrictEqual(b, { list: ['torahReader'], added: false, full: false });
    assert.ok(S.has(b.list, 'torahReader') && !S.has(b.list, 'tanakh'));
});

test('déplacer d\'un rang, sans sortir des bords', () => {
    const l = ['a', 'b', 'c'];
    assert.deepStrictEqual(S.move(l, 'b', -1), ['b', 'a', 'c']);
    assert.deepStrictEqual(S.move(l, 'b', 1), ['a', 'c', 'b']);
    assert.deepStrictEqual(S.move(l, 'a', -1), l);
    assert.deepStrictEqual(S.move(l, 'c', 1), l);
    assert.deepStrictEqual(S.move(l, 'z', 1), l);
    assert.deepStrictEqual(l, ['a', 'b', 'c']);   // la liste d'origine n'est pas modifiée
});

test('les endroits précis : { k, fr, he }, gardés à côté des rubriques', () => {
    const S = require('../js/shortcutsCore.js');
    assert.deepStrictEqual(S.parseTarget('talmud:t:berakhot'), { tool: 'talmud', kind: 't', value: 'berakhot' });
    assert.deepStrictEqual(S.parseTarget('torahReader:p:3'), { tool: 'torahReader', kind: 'p', value: '3' });
    assert.strictEqual(S.parseTarget('tanakh'), null);
    assert.strictEqual(S.parseTarget('talmud:t:<b>'), null);
    const known = k => { const t = S.parseTarget(k); return (t ? t.tool : k) !== 'inconnu'; };
    const list = S.normalize(['tanakh', { k: 'talmud:t:berakhot', fr: ' Berakhot ', he: 'ברכות', x: 1 }, { k: 'talmud:t:berakhot', fr: 'Doublon' },
        { k: 'inconnu:t:x', fr: 'X' }, { k: 'talmud:t:sanhedrin' }, 'talmud:t:chabbat', { k: 'michna:t:avot', fr: 'Avot' }], known);
    assert.deepStrictEqual(list, ['tanakh', { k: 'talmud:t:berakhot', fr: 'Berakhot', he: 'ברכות' }, { k: 'michna:t:avot', fr: 'Avot', he: '' }]);
    assert.ok(S.has(list, 'talmud:t:berakhot'));
    assert.strictEqual(S.keyOf(list[1]), 'talmud:t:berakhot');
    const added = S.toggle(list, { k: 'torahReader:p:3', fr: 'Lekh Lekha', he: 'לך לך' });
    assert.ok(added.added && added.list.length === 4);
    assert.strictEqual(S.toggle(added.list, { k: 'torahReader:p:3' }).list.length, 3, 'retirer : la clé suffit');
    assert.deepStrictEqual(S.move(list, 'michna:t:avot', -1).map(S.keyOf), ['tanakh', 'michna:t:avot', 'talmud:t:berakhot']);
    assert.strictEqual(S.toggle(list, { k: 'talmud:t:x' }).added, false, 'sans nom : refusé');
});
