const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const W = require('../js/wakeAlarmCore.js');
const Z = require('../js/zmanimCore.js');
const Reminder = require('../js/zmanimReminderCore.js');
const T = require('../js/wakeTunesCore.js');
const { create } = require('../js/notifications.js');

const place = Z.normalizePlace({ name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 0, tz: 'Europe/Paris' });
const at = s => Date.parse(s);
const fmt = ms => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }).format(ms);
const ON = { on: true, chaharit: { on: true, time: '08:15' }, minha: { on: true, mode: 'time', time: '16:10' } };
const plan = (s, now, israel) => W.plan(s, place, {}, at(now), israel === undefined ? false : israel);

test('réveil : éteint au départ, et des réglages abîmés retombent sur les défauts', () => {
    assert.deepEqual(plan(null, '2026-12-22T10:00:00+01:00'), { alarms: [], checks: [] });
    const s = W.normalize({ on: true, chaharit: { time: '25:00' }, minha: { before: 7, mode: 'x' }, rings: 9 });
    assert.deepEqual(s, Object.assign(W.defaults(), { on: true }));
});

test('réveil : Chaharit et Min\'ha chaque Chabbat, et la vérification une heure avant l\'allumage', () => {
    const p = plan(ON, '2026-12-22T10:00:00+01:00');
    assert.deepEqual(p.alarms.map(a => fmt(a.at)), ['2026-12-26 08:15', '2026-12-26 16:10', '2027-01-02 08:15', '2027-01-02 16:10']);
    assert.equal(p.checks.length, 2);
    const z = Z.zmanim(place, 2026, 12, 25, {});
    assert.equal(p.checks[0].at, Z.rounded(z, 'candles') - 3600000);
    assert.equal(W.hours(p.checks[0].alarms, place, 'fr'), 'sam. 08:15, 16:10');
});

test('réveil : Min\'ha avant la chkia suit le soleil', () => {
    const p = plan({ on: true, chaharit: { on: false }, minha: { mode: 'shkia', before: 45 } }, '2026-12-22T10:00:00+01:00');
    assert.equal(p.alarms[0].at, Z.rounded(Z.zmanim(place, 2026, 12, 26, {}), 'shkia') - 45 * 60000);
});

test('réveil : une fête collée à Chabbat n\'a qu\'une vérification, avant la fête, avec toutes les heures', () => {
    // Pessa'h 5787 : jeudi 22 et vendredi 23 avril 2027, puis Chabbat 24.
    const p = plan(ON, '2027-04-20T10:00:00+02:00');
    const first = p.checks[0];
    assert.equal(fmt(first.at).slice(0, 10), '2027-04-21');
    assert.deepEqual(first.alarms.map(a => fmt(a.at).slice(0, 10)), ['2027-04-22', '2027-04-22', '2027-04-23', '2027-04-23', '2027-04-24', '2027-04-24']);
    assert.ok(p.alarms.length <= W.MAX_ALARMS);
});

test('réveil : en Israël, pas de deuxième jour de fête ; pas de réveil à \'Hol haMoèd', () => {
    const days = plan(ON, '2027-05-31T10:00:00+02:00').alarms.map(a => a.day);   // Chavouot 5787 : vendredi 11 juin, puis Chabbat
    assert.ok(days.length);
    const il = plan(ON, '2027-04-20T10:00:00+02:00', true).alarms.map(a => fmt(a.at).slice(0, 10));
    assert.ok(!il.includes('2027-04-23') && !il.includes('2027-04-26') && il.includes('2027-04-24'));
});

test('réveil : l\'heure juste au changement d\'heure, et une heure passée n\'est plus comptée', () => {
    const p = plan(ON, '2027-03-27T12:00:00+01:00');       // Chabbat à midi, passage à l'heure d'été dans la nuit
    assert.deepEqual(p.alarms.slice(0, 2).map(a => fmt(a.at)), ['2027-03-27 16:10', '2027-04-03 08:15']);
});

function build(extra, settings) {
    const calls = { schedule: [], set: [] };
    const plugin = {
        checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }),
        getPending: async () => ({ notifications: [{ id: 7341100 }, { id: 7341199 }] }), cancel: async a => { calls.cancel = a.notifications.map(n => n.id); },
        schedule: async a => { calls.schedule.push(...a.notifications); }
    };
    const api = create(Object.assign({
        plugin: () => plugin, core: () => Reminder, settings: () => settings || null, place: () => place, opts: () => ({}), israel: () => false,
        tr: (k, p) => k + (p ? JSON.stringify(p) : ''), now: () => at('2027-04-20T10:00:00+02:00'), locale: 'fr', wakeCore: () => W, wake: () => ON, wakePlugin: () => null
    }, extra));
    return { api, calls };
}
const CUSTOM = { on: true, days: [0, 1, 2, 3, 4, 5, 6], custom: { alot: 0, netz: 0, shemaGra: 0, tefilaGra: 0, chatzot: 0, minchaGedola: 0, plag: 0, shkia: 0, tzeit: 0 } };

test('iPhone : trois sonneries urgentes par réveil, à une minute, et jamais plus de 64 notifications en tout', async () => {
    const { api, calls } = build({ quoteItems: async () => Array.from({ length: 21 }, (x, i) => ({ at: at('2027-04-21T10:00:00+02:00') + i, id: 'q' + i, title: 'T', body: 'B' })) }, CUSTOM);
    await api.scheduleZmanim();
    const rings = calls.schedule.filter(n => n.sound);
    assert.equal(rings.length, 24);
    assert.ok(rings.every(n => n.sound === 'reveil.wav' && n.interruptionLevel === 'timeSensitive'));
    assert.equal(rings[1].schedule.at - rings[0].schedule.at, 60000);
    assert.ok(calls.schedule.length <= 63);
    assert.equal(new Set(calls.schedule.map(n => n.id)).size, calls.schedule.length);
    assert.deepEqual(calls.cancel, [7341100]);             // la sonnerie d'essai en attente n'est pas annulée
});

test('Android : une vraie alarme par réveil, aucune notification sonore ; réglage éteint : les alarmes sont retirées', async () => {
    const sets = [];
    const wakePlugin = () => ({ set: async a => { sets.push(a.alarms); return { ok: true }; } });
    const { api, calls } = build({ wakePlugin });
    await api.scheduleZmanim();
    assert.equal(sets[0].length, W.MAX_ALARMS);
    assert.equal(sets[0][0].seconds, 120);
    assert.equal(sets[0][0].sound, 'reveil');
    assert.equal(calls.schedule.filter(n => n.sound).length, 0);
    assert.ok(calls.schedule.some(n => /check_title/.test(n.title)));
    await build({ wakePlugin, wake: () => ({ on: false }) }).api.scheduleZmanim();
    assert.deepEqual(sets[1], []);
});

test('airs : chaque note est lisible, et chaque air a la longueur de sa partition', () => {
    const total = { tsour: 61, ribbon: 634, yomze: 94, lekha: 446, kiechmera: 494, baryohai: 610, yigdal2: 80, yigdal: 64, menouha: 128, adon: 96, chir: 126, eliyahou: 96, hine: 96, hevenou: 64, hava: 128, haverim: 64 };
    assert.deepEqual(Object.keys(total), T.MELODIES);
    T.MELODIES.forEach(id => {
        const tune = T.get(id), last = T.score(tune).pop();
        const units = Math.round((last.at + last.len) * tune.bpm / 60 * tune.unit * 100) / 100;
        assert.ok(units === total[id], id + ' : ' + units);
        assert.ok(T.score(tune).every(n => n.f === null || (n.f > 400 && n.f < 1500)), id);
    });
});

test('airs : « Varier » change d\'air à chaque réveil, sans changer celui d\'un réveil déjà prévu ; un air inconnu revient au carillon', () => {
    const vary = Object.assign({}, ON, { tune: 'vary' });
    const a = plan(vary, '2026-12-22T10:00:00+01:00').alarms, b = plan(vary, '2026-12-23T10:00:00+01:00').alarms;
    assert.equal(new Set(a.map(x => x.sound)).size, a.length);
    assert.deepEqual(a.map(x => x.sound), b.map(x => x.sound));
    const heard = new Set();
    for (let w = 0; w < 8; w++) ['chaharit', 'minha'].forEach(k => heard.add(T.pick('vary', 740000 + 7 * w, k)));
    assert.equal(heard.size, 16);
    const sefarad = new Set();
    for (let w = 0; w < 4; w++) ['chaharit', 'minha'].forEach(k => sefarad.add(T.pick('vary_sefarad', 740000 + 7 * w, k)));
    assert.deepEqual([...sefarad].sort(), [...T.SEFARAD].sort());
    assert.equal(W.normalize({ tune: 'vary_sefarad' }).tune, 'vary_sefarad');
    assert.equal(W.normalize({ tune: 'x' }).tune, 'reveil');
    assert.equal(plan(Object.assign({}, ON, { tune: 'hava' }), '2026-12-22T10:00:00+01:00').alarms[0].sound, 'reveil_hava');
});

test('sonneries en PCM, de moins de 30 s (au-delà, iOS joue le son du système), un fichier par air, dans le projet Xcode et sur Android, avec son nom affiché', () => {
    const project = fs.readFileSync(path.join(__dirname, '../ios/App/App.xcodeproj/project.pbxproj'), 'utf8');
    const texts = JSON.parse(fs.readFileSync(path.join(__dirname, '../ui/fr.json'), 'utf8')).wake;
    T.IDS.forEach(id => {
        const name = T.file(id) + '.wav';
        [['ios/App/App/' + (id === 'reveil' ? '' : 'Sonneries/'), 22], ['android/app/src/main/res/raw/', 13]].forEach(([dir, min]) => {
            const b = fs.readFileSync(path.join(__dirname, '..', dir, name));
            assert.equal(b.readUInt16LE(20), 1);
            const seconds = b.readUInt32LE(40) / b.readUInt32LE(28);
            assert.ok(seconds > min && seconds < 29.5, dir + name + ' : ' + seconds + ' s');
        });
        assert.ok(project.includes('/* ' + name + ' in Resources */,'), name);
        assert.ok(texts['tune_' + id], id);
    });
});

test('airs : toujours le même son pour un même air, assez fort, sans saturer, et juste jusqu\'au quart de ton', () => {
    T.MELODIES.forEach(id => {
        const s = T.render(id, 1, 0);
        let peak = 0, sum = 0;
        s.forEach(v => { peak = Math.max(peak, Math.abs(v)); sum += v * v; });
        assert.ok(peak > 0.85 && peak <= 0.95, id + ' crête ' + peak);
        assert.ok(Math.sqrt(sum / s.length) > 0.2, id + ' niveau');
        const long = T.score(T.get(id)).filter(n => n.f).sort((a, b) => b.len - a.len)[0];
        // La force de la note écrite, face à un demi-quart de ton au-dessus et au-dessous.
        const at = Math.round((long.at + 0.06) * T.RATE), n = Math.round(Math.min(0.4, long.len) * T.RATE);
        const power = f => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), x = 2 * Math.PI * f * i / T.RATE; a += w * s[at + i] * Math.cos(x); b += w * s[at + i] * Math.sin(x); } return a * a + b * b; };
        const h = 2 * long.f;
        assert.ok(power(h) > power(h * 1.0145) && power(h) > power(h / 1.0145), id + ' justesse');
    });
    assert.deepEqual(T.render('baryohai', 1, 0), T.render('baryohai', 1, 0));
});
