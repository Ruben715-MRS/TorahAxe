// Prototype du réveil de Chabbat : il ne doit JAMAIS entrer dans une version publiée, et sa sonnerie doit respecter la limite d'iOS (moins de 30 s).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('réveil (essai) : absent des versions publiées', () => {
    const swift = read('ios/App/App/WakeTestPlugin.swift').trim();
    assert.ok(swift.startsWith('#if DEBUG') && swift.endsWith('#endif'));
    assert.match(read('ios/App/App/MainViewController.swift'), /#if DEBUG\s+bridge\?\.registerPluginInstance\(WakeTestPlugin\(\)\)[^\n]*\s+#endif/);
    assert.ok(!/WakeTest|FOREGROUND_SERVICE|WAKE_LOCK/.test(read('android/app/src/main/AndroidManifest.xml')));
    assert.ok(!fs.existsSync(path.join(__dirname, '../android/app/src/main/java/com/torahaxe/app/WakeTestPlugin.java')));
});

test('réveil (essai) : rien ne s’affiche sans le plugin natif', () => {
    const ctx = { window: {}, document: { addEventListener() {} } };
    vm.runInNewContext(read('js/app/wake-alarm.js'), ctx);
    ctx.wakeTestRender({ appendChild() { throw new Error('affiché sur le site'); } });
});

test('réveil (essai) : sonneries en PCM, de moins de 30 s', () => {
    ['ios/App/App/reveil.wav', 'android/app/src/debug/res/raw/reveil.wav'].forEach(f => {
        const b = fs.readFileSync(path.join(__dirname, '..', f));
        assert.equal(b.readUInt16LE(20), 1);
        const seconds = b.readUInt32LE(40) / b.readUInt32LE(28);
        assert.ok(seconds > 25 && seconds < 30, f + ' : ' + seconds + ' s');
    });
});
