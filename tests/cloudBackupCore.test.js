const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/cloudBackupCore.js');

test('sauvegardes automatiques : la liste choisie, pureté familiale et maasser compris ; pas ce qui est propre à l\'appareil', () => {
    const out = C.filter({ torahaxe_dates_v1: 'd', torahaxe_path_v1: 'p', cmd_ase_know_3: '1', maasserLedger: 'm', torahaxe_nidda_v2: 'n', torahaxe_pack_hashes_v1: 'h', torahaxe_icloud_v1: 's', inconnue: 'x' });
    assert.deepStrictEqual(Object.keys(out).sort(), ['cmd_ase_know_3', 'maasserLedger', 'torahaxe_dates_v1', 'torahaxe_nidda_v2', 'torahaxe_path_v1']);
    assert.strictEqual(C.isFresh({ torahaxeAppearance: 'x' }), true);
    assert.strictEqual(C.isFresh({ torahaxe_rite_v1: 'sefarade' }), false);
});

test('sauvegardes automatiques : chaque clé du stockage déclarée dans le code est rangée (gardée ou laissée)', () => {
    const fs = require('node:fs'), path = require('node:path');
    const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
    const keys = new Set();
    files(path.join(__dirname, '../js')).filter(f => f.endsWith('.js')).forEach(f => {
        const code = fs.readFileSync(f, 'utf8');
        for (const m of code.matchAll(/(?:const|var|let)\s+\w*(?:KEY|_STORE)\s*=\s*'([^']+)'/g)) keys.add(m[1]);
        for (const m of code.matchAll(/localStorage\.(?:get|set)Item\(\s*'([^']+)'\s*[,)]/g)) keys.add(m[1]);
    });
    assert.ok(keys.size > 80);
    assert.deepStrictEqual([...keys].filter(k => !C.isSaved(k) && !C.EXCLUDED.includes(k)), []);
});

test('sauvegarde iCloud : on n\'écrase jamais la sauvegarde d\'un autre appareil', () => {
    assert.strictEqual(C.decide(null, C.state(null)), 'off');
    assert.strictEqual(C.decide(null, { on: true, seen: '' }), 'write');
    assert.strictEqual(C.decide({ date: 'a', code: 'x' }, { on: true, seen: '' }), 'conflict');
    assert.strictEqual(C.decide({ date: 'a', code: 'x' }, { on: true, seen: 'a' }), 'write');
    assert.deepStrictEqual([C.parse('nul'), C.parse('{"date":1}'), C.parse('{"date":"a","code":"x"}')], [null, null, { date: 'a', code: 'x' }]);
});

test('sauvegarde iCloud : une écriture interrompue avant la suite reste reconnue comme la nôtre', () => {
    const st = C.state('{"on":true,"seen":"a","pending":"b"}');
    assert.strictEqual(C.decide({ date: 'b', code: 'x' }, st), 'write');   // écrite, puis application fermée
    assert.strictEqual(C.decide({ date: 'a', code: 'x' }, st), 'write');   // jamais écrite
    assert.strictEqual(C.decide({ date: 'c', code: 'x' }, st), 'conflict');
});
