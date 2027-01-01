// Le chofar : un seul, le vrai (assets/sounds/chofar.m4a), dans tous les jeux.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), wait = () => new Promise(r => setTimeout(r, 20));
function room(sound, reply) {
    const log = [], gain = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} });
    const ctx = { currentTime: 0, state: 'running', destination: {}, createGain: gain, createBufferSource: () => ({ playbackRate: { value: 1 }, connect() {}, start: (at, from, long) => log.push(['start', from, long && +long.toFixed(2)]), stop: () => log.push(['stop']) }) };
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
test('le don de la Torah : un vrai tonnerre dans tous les jeux, qui se tait avec la partie ; les autres orages gardent le leur', async () => {
    const { box, log } = room(true); box.playSinaiThunder(); await wait(); box.playSinaiThunder(0.3); box.stopSinaiThunder();
    assert.deepStrictEqual(log.map(l => l[0]), ['fetch', 'start', 'stop', 'start', 'stop']); assert.strictEqual(log[0][1], 'assets/sounds/tonnerre.m4a');
    const cut = room(true); cut.box.playSinaiThunder(); cut.box.stopSinaiThunder(); await wait(); assert.deepStrictEqual(cut.log.map(l => l[0]), ['fetch']);
    const mute = room(false); mute.box.loadSinaiThunder(); mute.box.playSinaiThunder(); await wait(); assert.deepStrictEqual(mute.log, []);
    const phone = room(true, { ok: false, status: 0 }); phone.box.playSinaiThunder(); await wait(); assert.deepStrictEqual(phone.log.map(l => l[0]), ['fetch', 'start']);
    assert.ok(fs.statSync(path.join(__dirname, '../assets/sounds/tonnerre.m4a')).size > 5e4);
    ['sinai-game', 'year-wheel', 'exodus-game'].forEach(f => { const s = read('js/app/' + f + '.js'); [/playSinaiThunder/, /loadSinaiThunder/, /stopSinaiThunder/].forEach(r => assert.match(s, r, f)); });
    ['sinai-game', 'exodus-game'].forEach(f => assert.doesNotMatch(read('js/app/' + f + '.js'), /playThunderSound/)); assert.match(read('js/app/year-wheel.js'), /Heshvan: 'playThunderSound'/);
});
test('le portrait du Rabbi, en Tamouz : le chant tourne en boucle, se tait quand on s’éloigne, et ne reste pas en mémoire', async () => {
    const { box, log } = room(true); box.playMashiachBand(0); assert.deepStrictEqual(log, []); box.loadMashiachSong(true); await wait(); box.playMashiachBand(0.5); box.playMashiachBand(1); box.playMashiachBand(0); box.playMashiachBand(0);
    assert.deepStrictEqual(log.map(l => l[0]), ['fetch', 'start', 'stop']); assert.strictEqual(log[0][1], 'assets/sounds/mashiach.m4a');
    box.loadMashiachSong(false); box.playMashiachBand(1); assert.strictEqual(log.filter(l => l[0] === 'fetch').length, 2, 'rechargé au retour');
    const gone = room(true); gone.box.loadMashiachSong(true); gone.box.loadMashiachSong(false); await wait(); gone.box.playMashiachBand(1); assert.deepStrictEqual(gone.log.map(l => l[0]), ['fetch', 'fetch'], 'quitté pendant le chargement');
    const mute = room(false); mute.box.loadMashiachSong(true); mute.box.playMashiachBand(1); await wait(); assert.deepStrictEqual(mute.log, []);
    const top = room(true); top.box.playShalomBand(0); assert.deepStrictEqual(top.log, []); top.box.loadShalomSong(true); await wait(); top.box.playShalomBand(1); top.box.playShalomBand(0); assert.deepStrictEqual(top.log.map(l => l[0]), ['fetch', 'start', 'stop']); assert.strictEqual(top.log[0][1], 'assets/sounds/chalom-alehem.m4a'); assert.ok(fs.statSync(path.join(__dirname, '../assets/sounds/chalom-alehem.m4a')).size > 1e6);
    assert.match(read('js/app/year-wheel.js'), /playShalomBand: atTop/); assert.match(read('js/app/year-wheel.js').match(/function pause\(\).*/)[0], /'Shalom'.*loadShalomSong', false/);
    const s = read('js/app/year-wheel.js'); assert.match(s, /playMashiachBand: on && near3/); assert.match(s.match(/function pause\(\).*/)[0], /'Mashiach'.*loadMashiachSong', false/);
});
test('Chevat : le ruisseau et les oiseaux dans tout le mois, en boucle sans couture, et hors de la mémoire ailleurs', async () => {
    const { box, log } = room(true); box.playForestBand(0); assert.deepStrictEqual(log, []); box.loadForestSound(true); await wait(); box.playForestBand(0.4); box.playForestBand(1); box.playForestBand(0); assert.deepStrictEqual(log.map(l => l[0]), ['fetch', 'start', 'stop']); assert.strictEqual(log[0][1], 'assets/sounds/foret.m4a');
    box.loadForestSound(false); box.playForestBand(1); assert.strictEqual(log.filter(l => l[0] === 'fetch').length, 2, 'rechargé au retour'); const mute = room(false); mute.box.loadForestSound(true); mute.box.playForestBand(1); await wait(); assert.deepStrictEqual(mute.log, []);
    const size = fs.statSync(path.join(__dirname, '../assets/sounds/foret.m4a')).size; assert.ok(size > 4e5 && size < 1.2e6, 'un extrait, pas les trois heures : ' + size);
    const s = read('js/app/year-wheel.js'); assert.match(s, /playForestBand: on && near4 \? inside\(SHEVAT\)/); assert.match(s.match(/function pause\(\).*/)[0], /'Forest'.*loadForestSound', false|loadForestSound', false/); assert.match(read('js/audio.js'), /loopStart = loop\[0\]/);
});
test('Nissan : « Ma Nichtana », vingt mesures justes, et plus « Véhi Chéamda »', () => {
    const { SONG: song, perform } = require('../scripts/build_ma_nichtana.js'); assert.strictEqual(song.length, 20);
    song.forEach((bar, k) => assert.strictEqual(bar[0].reduce((a, q) => a + q[1], 0), 8, 'mesure ' + (k + 1)));
    // « Halaïla hazé, halaïla hazé, koulo matsa » : la la la sol mi | fa ré ré ré fa | mi la do♯ mi | ré, deux fois.
    const notes = k => song[k][0].map(q => q[0]).filter(q => q !== null); [12, 16].forEach(k => assert.strictEqual(JSON.stringify([0, 1, 2].map(j => notes(k + j))), '[[7,7,7,5,2],[3,0,0,0,3],[2,-5,-1,2]]')); assert.strictEqual(notes(15)[0], 0); assert.strictEqual(notes(19)[0], 0);
    // Jouées par un pianiste : deux tours, toutes les notes dans l'ordre de l'air, et des forces qui varient.
    const played = perform(), tune = song.flatMap(b => b[0].map(q => q[0]).filter(q => q !== null)), top = played.notes.filter(k => k.force > 6.1 && k.key >= 57); assert.ok(new Set(top.map(k => k.force.toFixed(2))).size > 40); assert.ok(played.notes.every(k => k.on > 0.25 && k.off > k.on && k.on < played.end && k.force > 1 && k.force < 12)); tune.forEach((q, j) => assert.ok(played.notes.some(k => k.key === 62 + q) && played.notes.some(k => k.key === 74 + q), 'note ' + j));
    // Le fichier : la boucle du jeu est celle que le script a calculée ; et l'auteur du piano est cité.
    const audio = read('js/audio.js'), cut = audio.match(/nichtana\.m4a', [\d.]+, \[([\d.]+), ([\d.]+)\]/); assert.strictEqual(+cut[1], 0.25); assert.ok(Math.abs(+cut[2] - played.end) < 0.001, 'boucle : ' + played.end); const size = fs.statSync(path.join(__dirname, '../assets/sounds/nichtana.m4a')).size; assert.ok(size > 6e5 && size < 1.5e6, 'taille ' + size); assert.match(read('js/app/settings.js'), /Salamander Grand Piano d’Alexander Holm \(licence CC BY 3\.0\)/); assert.doesNotMatch(audio, /pianoKey/);
    const app = read('js/app/year-wheel.js'); assert.match(app, /playNissanBand: on && near5 \? inside\(0\)/); assert.match(app.match(/function pause\(\).*/)[0], /'Nissan'.*loadNichtanaSong', false/);
    // Le début des deux partitions, en ré mineur : fa ré ré ré ré | fa ré ré ré la | do si♭ sol si♭ | la.
    assert.deepStrictEqual(JSON.parse(JSON.stringify(song.slice(0, 4).map(b => b[0].map(q => q[0])))), [[3, 0, 0, 0, 0], [3, 0, 0, 0, 7], [10, 8, 5, 8], [7, 7]]);
});
