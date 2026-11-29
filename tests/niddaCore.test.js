const test = require('node:test');
const assert = require('node:assert');
const N = require('../js/niddaCore.js');

test('dates : valides seulement si elles existent, sans décalage de fuseau', () => {
    assert.strictEqual(N.dayNumber('2026-02-29'), null);
    assert.strictEqual(N.dayNumber('2028-02-29') !== null, true);
    assert.strictEqual(N.dayNumber('21/11/2026'), null);
    assert.strictEqual(N.isoOf(N.dayNumber('2026-12-31') + 1), '2027-01-01');
    assert.strictEqual(N.addDays('2026-11-28', -1), '2026-11-27');
});

test('nidda : sept jours à partir du début du flux, prolongés si le sang dure plus longtemps', () => {
    assert.deepStrictEqual(N.compute('2026-11-21', null).nidda, { from: '2026-11-21', to: '2026-11-27' });
    assert.deepStrictEqual(N.compute('2026-11-21', '2026-11-24').nidda, { from: '2026-11-21', to: '2026-11-27' });
    assert.deepStrictEqual(N.compute('2026-11-21', '2026-11-30').nidda, { from: '2026-11-21', to: '2026-11-30' });
});

test('premier hefsek possible : 5e jour (ashkénaze), 4e jour (séfarade), après le dernier jour vu', () => {
    const r = N.compute('2026-11-21', null);
    assert.strictEqual(r.earliest.ashk, '2026-11-25');
    assert.strictEqual(r.earliest.sef, '2026-11-24');
    const late = N.compute('2026-11-21', '2026-11-27');
    assert.strictEqual(late.earliest.sef, '2026-11-28');
    assert.strictEqual(late.earliest.ashk, '2026-11-28');
});

test('sans hefsek : pas de jours blancs ni de tevila, seulement les dates possibles', () => {
    const r = N.compute('2026-11-21', null, { usage: 'ashk' });
    assert.strictEqual(r.hefsek, undefined);
    assert.strictEqual(r.clean, undefined);
    assert.strictEqual(r.tevila, undefined);
    assert.deepStrictEqual(Object.keys(r.earliest), ['ashk']);
});

test('avec hefsek : sept jours blancs le lendemain, tevila la nuit suivant le septième', () => {
    const r = N.compute('2026-11-21', null, { usage: 'ashk', hefsek: '2026-11-25' });
    assert.strictEqual(r.hefsek, '2026-11-25');
    assert.deepStrictEqual(r.clean, { from: '2026-11-26', to: '2026-12-02' });
    assert.strictEqual(r.tevila, '2026-12-03');
});

test('hefsek trop tôt : refusé, avec la première date possible', () => {
    assert.deepStrictEqual(N.compute('2026-11-21', null, { usage: 'ashk', hefsek: '2026-11-24' }), { ok: false, reason: 'hefsekEarly', earliest: '2026-11-25' });
    assert.strictEqual(N.compute('2026-11-21', null, { usage: 'sef', hefsek: '2026-11-23' }).reason, 'hefsekEarly');
});

test('sans usage choisi : le hefsek doit tomber après la date la plus tôt des deux usages', () => {
    assert.strictEqual(N.compute('2026-11-21', null, { hefsek: '2026-11-23' }).reason, 'hefsekEarly');
    assert.strictEqual(N.compute('2026-11-21', null, { hefsek: '2026-11-24' }).tevila, '2026-12-02');
});

test('entrées refusées : date invalide, dernier jour avant le premier, écart trop grand', () => {
    assert.deepStrictEqual(N.compute('', null), { ok: false, reason: 'onset' });
    assert.deepStrictEqual(N.compute('2026-13-01', null), { ok: false, reason: 'onset' });
    assert.deepStrictEqual(N.compute('2026-11-21', '2026-11-20'), { ok: false, reason: 'order' });
    assert.deepStrictEqual(N.compute('2026-11-01', '2026-12-20'), { ok: false, reason: 'span' });
});

test('calendrier hébraïque : jour et mois hébraïques, prochain jour du mois au mois suivant', () => {
    assert.deepStrictEqual(N.hebrewOf('2026-11-21'), { day: 11, monthId: 'Kislev', year: 5787 });
    assert.strictEqual(N.nextSameHebrewDay('2026-11-21'), '2026-12-21');   // 11 Kislev → 11 Tévet
});

test('vestot : ona beinonit (30e jour inclus), yom haḥodech, haflagah ; le jour hébraïque d\'un début de nuit est le lendemain', () => {
    const v = N.vestot([{ date: '2026-10-01', ona: 'day' }, { date: '2026-11-01', ona: 'night' }]);
    assert.strictEqual(v.ok, true);
    const by = k => v.list.find(x => x.kind === k);
    // la nuit du 1er novembre est le 2 novembre hébraïque ; + 29 jours = le 1er décembre ; la nuit du 30 novembre au 1er décembre
    assert.deepStrictEqual(by('beinonit'), { kind: 'beinonit', date: '2026-12-01', ona: 'night', evening: '2026-11-30' });
    assert.deepStrictEqual(by('haflagah'), { kind: 'haflagah', date: '2026-12-04', ona: 'night', evening: '2026-12-03' });   // 1er octobre → 2 novembre : 32 jours
    assert.strictEqual(by('hodesh').ona, 'night');
    assert.deepStrictEqual(v.usages, ['31e jour', '24 heures']);
});

test('vestot : le yom haḥodech d\'un début de nuit part du jour hébraïque suivant (21 novembre 2026 = 11 Kislev ; la nuit, 12 Kislev)', () => {
    const day = N.vestot([{ date: '2026-11-21', ona: 'day' }]).list.find(x => x.kind === 'hodesh');
    const night = N.vestot([{ date: '2026-11-21', ona: 'night' }]).list.find(x => x.kind === 'hodesh');
    assert.strictEqual(day.date, '2026-12-21');     // 11 Tévet
    assert.strictEqual(night.date, '2026-12-22');   // 12 Tévet
    assert.strictEqual(night.evening, '2026-12-21');
});

test('vestot : « jour + nuit » garde les deux onot de chaque vesset', () => {
    const v = N.vestot([{ date: '2026-11-21', ona: 'day' }], { both: true });
    assert.ok(v.list.length > 0 && v.list.every(x => x.ona === 'both'));
    assert.strictEqual(v.list[0].date, '2026-12-20');
});

test('dayOf : la date de jour, le lendemain de nuit ; null si invalide', () => {
    assert.deepStrictEqual(N.dayOf({ date: '2026-12-31', ona: 'night' }), { iso: '2027-01-01', ona: 'night' });
    assert.deepStrictEqual(N.dayOf({ date: '2026-11-21', ona: 'day' }), { iso: '2026-11-21', ona: 'day' });
    assert.strictEqual(N.dayOf({ date: 'x' }), null);
});

const PARIS = { lat: 48.8566, lon: 2.3522, elevation: 35, tz: 'Europe/Paris' };
test('moment du début : avant le lever, de jour, entre coucher et étoiles, de nuit (Paris, 21 novembre 2026)', () => {
    const at = hhmm => N.classifyMoment(PARIS, '2026-11-21', hhmm);
    assert.deepStrictEqual([at('03:00').kind, at('03:00').ona, at('03:00').date], ['predawn', 'night', '2026-11-20']);
    assert.deepStrictEqual([at('12:00').kind, at('12:00').ona, at('12:00').date], ['day', 'day', '2026-11-21']);
    assert.strictEqual(at('22:30').kind, 'night');
    assert.strictEqual(at('22:30').date, '2026-11-21');
    // le coucher est à 17 h 05 et la sortie des étoiles à 17 h 46 à Paris à cette date
    assert.strictEqual(at('17:20').kind, 'twilight');
    assert.strictEqual(at('17:20').ona, 'night');
    assert.ok(at('12:00').shkia > at('12:00').netz && at('12:00').tzeit > at('12:00').shkia);
});

test('moment du début : heure ou lieu invalides, soleil qui ne se couche pas', () => {
    assert.strictEqual(N.classifyMoment(PARIS, '2026-11-21', '25:00').reason, 'time');
    assert.strictEqual(N.classifyMoment(PARIS, '2026-11-21', '').reason, 'time');
    assert.strictEqual(N.classifyMoment(PARIS, '2026-02-30', '12:00').reason, 'date');
    assert.strictEqual(N.classifyMoment(null, '2026-11-21', '12:00').reason, 'place');
    assert.strictEqual(N.classifyMoment({ lat: 70, lon: 19, elevation: 0, tz: 'Europe/Oslo' }, '2026-06-21', '12:00').reason, 'nosun');
});

test('calendrier du mois : semaines de sept cases, dimanche en premier, repères du cycle', () => {
    const r = N.compute('2026-11-21', null, { usage: 'ashk', hefsek: '2026-11-25' });
    const v = N.vestot([{ date: '2026-11-21', ona: 'day' }]);
    const marks = N.marksOf(r, v);
    assert.strictEqual(marks['2026-11-21'][0].kind, 'nidda');
    assert.ok(marks['2026-11-25'].some(m => m.kind === 'hefsek'));
    assert.ok(marks['2026-11-25'].some(m => m.kind === 'earliest'));
    assert.ok(marks['2026-12-02'].some(m => m.kind === 'tevila'));   // le soir du 2 décembre : la nuit du 2 au 3
    assert.ok(marks['2026-12-20'].some(m => m.kind === 'beinonit'));
    const weeks = N.monthGrid(2026, 11, marks);
    assert.ok(weeks.every(w => w.length === 7));
    assert.strictEqual(weeks[0][0].iso, '2026-11-01');           // le 1er novembre 2026 est un dimanche
    assert.strictEqual(N.monthGrid(2026, 12, marks)[0][0], null);   // le 1er décembre est un mardi : deux cases vides avant
    assert.strictEqual(N.monthGrid(2026, 12, marks)[0][2].iso, '2026-12-01');
    assert.deepStrictEqual(weeks[0][0].hebrew, { day: 21, monthId: 'Heshvan' });
});
test('vestot : sans deuxième début, pas de haflagah ; sans début, rien', () => {
    const one = N.vestot([{ date: '2026-11-21', ona: 'day' }]);
    assert.strictEqual(one.list.some(x => x.kind === 'haflagah'), false);
    assert.strictEqual(one.list.some(x => x.kind === 'beinonit'), true);
    assert.deepStrictEqual(N.vestot([]), { ok: false, reason: 'none' });
});
