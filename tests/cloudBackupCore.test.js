const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/cloudBackupCore.js');

test('sauvegarde iCloud : la pureté familiale et ce qui est propre à l\'appareil ne partent pas', () => {
    const out = C.filter({ torahaxe_dates_v1: 'd', maasserLedger: 'm', torahaxe_nidda_v1: 'n', torahaxe_nidda_v2: 'n', torahaxe_pack_hashes_v1: 'p', torahaxe_icloud_v1: 's' });
    assert.deepStrictEqual(Object.keys(out).sort(), ['maasserLedger', 'torahaxe_dates_v1']);
});

test('sauvegarde iCloud : on n\'écrase jamais la sauvegarde d\'un autre appareil', () => {
    assert.strictEqual(C.decide(null, C.state(null)), 'off');
    assert.strictEqual(C.decide(null, { on: true, seen: '' }), 'write');
    assert.strictEqual(C.decide({ date: 'a', code: 'x' }, { on: true, seen: '' }), 'conflict');
    assert.strictEqual(C.decide({ date: 'a', code: 'x' }, { on: true, seen: 'a' }), 'write');
    assert.deepStrictEqual([C.parse('nul'), C.parse('{"date":1}'), C.parse('{"date":"a","code":"x"}')], [null, null, { date: 'a', code: 'x' }]);
});
