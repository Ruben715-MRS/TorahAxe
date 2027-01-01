const test = require('node:test');
const assert = require('node:assert');
const Quiet = require('../js/holyQuietCore.js');
const Z = require('../js/zmanimCore.js');
const HC = require('../js/hebrewCalendarCore.js');
const CY = require('../js/calendarYearCore.js');
const Dates = require('../js/personalDatesCore.js');
const Reminder = require('../js/zmanimReminderCore.js');
const { create } = require('../js/notifications.js');

const place = Z.normalizePlace({ name: 'Paris', lat: 48.8566, lon: 2.3522, elevation: 0, tz: 'Europe/Paris' });
const q = Quiet.create({ place, opts: {}, israel: false });
const at = (s) => Date.parse(s + '+01:00');
const NOW = at('2027-01-04T10:00:00');
// Une Hazkara dont l'anniversaire 5787 tombe le jour civil donné.
const hazkara = (m, d, name) => {
    const h = HC.hebrewFromFixed(CY.gregorianToFixed(2027, m, d));
    return { type: 'hazkara', name: name || 'Test', hebrew: { day: h.day, month: h.month, year: h.year - 3 }, remind: { eve: true, morning: true } };
};
const store = (...items) => items.reduce((s, x) => { const r = Dates.addItem(s, x); return r.store || r; }, Dates.emptyStore());
const plan = (s, now, days) => q.filter(Dates.plan(s, place, {}, q.planFrom(now), days || 7, 'sefarade', false), now);
const quiet = (list) => list.forEach(x => assert.strictEqual(q.periodAt(x.at), null, new Date(x.at).toISOString()));

test('Hazkara un Chabbat : un seul rappel, le vendredi avant l\'allumage', () => {
    const list = plan(store(hazkara(1, 9)), NOW);
    assert.strictEqual(list.length, 1);
    assert.strictEqual(list[0].early, true);
    const p = q.periodAt(at('2027-01-09T08:00:00'));
    assert.strictEqual(list[0].at, p.start - 3600000);
    assert.strictEqual(Dates.describe(list[0], k => k, 't').title, 'dates.rem_hazkara_early_title');
});

test('Hazkara un dimanche : le rappel de la veille attend la sortie de Chabbat, celui du matin reste', () => {
    const list = plan(store(hazkara(1, 10)), NOW);
    assert.deepStrictEqual(list.map(x => x.when), ['eve', 'morning']);
    assert.strictEqual(list[0].at, q.periodAt(at('2027-01-09T12:00:00')).end);
    quiet(list);
    // Ouverte pendant Chabbat, après le coucher du soleil : le rappel reporté n'est pas perdu.
    assert.strictEqual(plan(store(hazkara(1, 10)), at('2027-01-09T17:30:00')).length, 2);
});

test('Omer et Hanouka du samedi soir : reportés à la sortie ; du vendredi soir et horaires du Chabbat : tus', () => {
    const end = q.periodAt(Date.parse('2027-05-01T12:00:00+02:00'));
    assert.ok(end);
    const omer = q.adjust({ at: end.end - 60000, kind: 'omer', day: 9 }, 0);
    assert.strictEqual(omer.at, end.end);
    assert.strictEqual(q.adjust({ at: end.start + 3600000, kind: 'omer', day: 8 }, 0), null);
    assert.strictEqual(q.adjust({ at: end.end - 3600000, kind: 'custom', key: 'shkia' }, 0), null);
});

test('Roch Hachana collé à Chabbat : une seule période, sans rappel dedans', () => {
    // Roch Hachana 5789 : jeudi 21 et vendredi 22 septembre 2028, puis Chabbat.
    const p = q.periodAt(Date.parse('2028-09-22T12:00:00+02:00'));
    assert.strictEqual(p.last - p.first, 2);
});

test('le moment même de l\'allumage reste permis (rappel « à l\'heure »)', () => {
    const p = q.periodAt(at('2027-01-09T08:00:00'));
    assert.strictEqual(q.periodAt(p.start), null);
});

test('sans lieu : rien du vendredi 15 h au samedi 23 h', () => {
    const bare = Quiet.create({ place: null, israel: false });
    assert.ok(bare.periodAt(new Date(2027, 0, 9, 9, 0).getTime()));
    assert.strictEqual(bare.periodAt(new Date(2027, 0, 8, 9, 0).getTime()), null);
});

test('programmation : une date dans six mois est déjà programmée, même avec beaucoup de rappels proches', async () => {
    const calls = [];
    const plugin = {
        checkPermissions: async () => ({ display: 'granted' }), getPending: async () => ({ notifications: [] }),
        cancel: async () => {}, schedule: async (a) => { calls.push(...a.notifications); }
    };
    const settings = { on: true, candles: { on: true, before: 30 }, omer: { on: false }, roshChodesh: { on: false }, levana: { on: false }, days: [0, 1, 2, 3, 4, 5, 6], custom: { alot: 0, netz: 0, shemaGra: 0, chatzot: 0, minchaGedola: 0, shkia: 0, tzeit: 0 } };
    const api = create({
        plugin: () => plugin, core: () => Reminder, quietCore: () => Quiet, settings: () => settings, place: () => place, opts: () => ({}),
        datesCore: () => Dates, dates: () => store(hazkara(7, 6, 'Loin')), rite: () => 'sefarade', tr: (k, p) => k + JSON.stringify(p || {}), now: () => NOW, locale: 'fr'
    });
    await api.scheduleZmanim();
    assert.ok(calls.some(n => n.extra && n.extra.route === 'dates' && n.schedule.at > at('2027-06-01T00:00:00')));
    assert.ok(calls.length <= 63);
    calls.forEach(n => assert.strictEqual(q.periodAt(n.schedule.at.getTime()), null, n.title + ' ' + n.schedule.at.toISOString()));
});
