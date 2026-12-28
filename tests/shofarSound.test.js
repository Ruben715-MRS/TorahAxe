// Le chofar : un seul, le vrai (assets/sounds/chofar.m4a), dans tous les jeux.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), wait = () => new Promise(r => setTimeout(r, 20));
function room(sound, reply) {
    const log = [], gain = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} });
    const ctx = { currentTime: 0, state: 'running', destination: {}, createGain: gain, createBufferSource: () => ({ connect() {}, start: (at, from, long) => log.push(['start', from, +long.toFixed(2)]), stop: () => log.push(['stop']) }) };
    const box = { console, setTimeout, Date, appSettings: { sound }, fetch: u => { log.push(['fetch', u]); return Promise.resolve(Object.assign({ ok: true, status: 200, arrayBuffer: () => ({}) }, reply)); }, AudioContext: function () { return ctx; }, OfflineAudioContext: function () { this.decodeAudioData = (d, ok) => ok({}); } };
    box.window = box; vm.runInNewContext(read('js/audio.js') + ';this.calls = SHOFAR_CALLS;', box); return { box, log };
}
test('le chofar joue l’enregistrement, une sonnerie entière à la fois, et se tait sur demande', async () => {
    const { box, log } = room(true); box.playShofarSound(); await wait(); box.playShofarSound({ call: 'gedola', volume: 0.1, to: 0.5 }); box.stopShofarSound();
    assert.deepStrictEqual(log, [['fetch', 'assets/sounds/chofar.m4a'], ['start', 0.42, 8.53], ['stop'], ['start', 16.88, 13.92], ['stop']]);
    Object.values(box.calls).forEach(c => assert.ok(c[0] < c[1] && c[1] < 31.7)); assert.ok(fs.statSync(path.join(__dirname, '../assets/sounds/chofar.m4a')).size > 1e5);
});
test('un chofar demandé puis coupé avant d’être chargé ne sonne pas ; son coupé : rien', async () => {
    const a = room(true); a.box.playShofarSound(); a.box.stopShofarSound(); await wait(); assert.deepStrictEqual(a.log.map(l => l[0]), ['fetch']);
    const b = room(false); b.box.loadShofarSound(); b.box.playShofarSound(); await wait(); assert.deepStrictEqual(b.log, []);
});
test('tous les jeux où il sonne le préparent, et l’arrêtent avec la partie', () => {
    fs.readdirSync(path.join(__dirname, '../js/app')).filter(f => /playShofarSound/.test(read('js/app/' + f))).forEach(f => { const s = read('js/app/' + f); assert.match(s, /loadShofarSound/, f); assert.match(s, /stopShofarSound/, f); });
    assert.doesNotMatch(read('js/app/sinai-game.js'), /sawtooth/);
});
test('La roue de l’année : le chofar du Sinaï s’entend, avant comme après le don de la Torah', () => {
    const s = read('js/app/year-wheel.js'), line = s.slice(s.indexOf('const u = given(), storm'), s.indexOf("sound('levelShofarSound'"));
    assert.match(line, /storm \|\| \(u > 12/); [...line.matchAll(/(0\.\d+)(?: \+ 0\.06| \}\))/g)].forEach(m => assert.ok(+m[1] >= 0.5, m[0]));
});
test('dans l’application iPhone, le fichier arrive sans code de réponse (status 0) : le chofar sonne quand même', async () => {
    const a = room(true, { ok: false, status: 0 }); a.box.playShofarSound(); await wait(); assert.deepStrictEqual(a.log.map(l => l[0]), ['fetch', 'start']);
    const b = room(true, { ok: false, status: 404 }); b.box.console = { warn() {} }; b.box.playShofarSound(); await wait(); assert.deepStrictEqual(b.log.map(l => l[0]), ['fetch']);
});
