const test = require('node:test');
const assert = require('node:assert');
const W = require('../js/widgetDataCore.js');
const Z = require('../js/zmanimCore.js');
const parashot = require('../data/torah/parashot.json').parashot;

const MARSEILLE = { name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 0, tz: 'Europe/Paris' };
const JERUSALEM = { name: 'Jérusalem', lat: 31.7683, lon: 35.2137, elevation: 754, tz: 'Asia/Jerusalem' };

test('les horaires de Marseille, le 19 novembre 2026, arrondis comme dans l\'app', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 4, 0), parashot: parashot, days: 2 });
    const times = r.zmanim.filter(z => Z.civilDateOf('Europe/Paris', z.at).day === 19).map(z => z.key + ' ' + z.time);
    assert.ok(times.includes('alot 06:08'));
    assert.ok(times.includes('netz 07:37'));
    const mis = r.zmanim.find(z => z.key === 'misheyakir' && Z.civilDateOf('Europe/Paris', z.at).day === 19);
    assert.ok(mis && mis.label === 'Talit & Téfilines', 'Talit & Téfilines figure dans la liste');
    assert.ok(mis.at > r.zmanim.find(z => z.key === 'alot').at && mis.at < r.zmanim.find(z => z.key === 'netz').at);
    assert.ok(times.includes('tzeit 17:48'));
    // le minuit halakhique tombe après minuit civil : il appartient à la liste, trié à sa place
    assert.ok(r.zmanim.some(z => z.key === 'chatzotLayla' && z.time === '00:24'));
    for (let i = 1; i < r.zmanim.length; i++) assert.ok(r.zmanim[i - 1].at <= r.zmanim[i].at);
});

test('le jour hébraïque change à la sortie des étoiles', () => {
    const before = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 16, 0), parashot: parashot, days: 2 });
    assert.strictEqual(before.periods[0].hebrew, '9 Kislev 5787');
    const after = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 20, 0), parashot: parashot, days: 2 });
    assert.strictEqual(after.periods[0].hebrew, '10 Kislev 5787');
    assert.strictEqual(after.periods[0].hebrewLetters, 'י׳ כסלו');
    // les périodes se suivent sans trou
    const p = before.periods;
    assert.strictEqual(p[0].end, p[1].start);
    assert.ok(p[0].start <= Date.UTC(2026, 10, 19, 16, 0) && p[0].end > Date.UTC(2026, 10, 19, 16, 0));
    assert.strictEqual(p[0].end, before.zmanim.find(z => z.key === 'tzeit').at);
});

test('paracha, Tahanoun et prochaine fête', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 20, 0), parashot: parashot, days: 3 });
    const [fri, sat, sun] = r.periods;
    assert.strictEqual(fri.weekday, 5);
    assert.strictEqual(fri.parasha, 'Vayétsé');
    assert.strictEqual(fri.parashaHe, 'ויצא');
    assert.strictEqual(fri.tachanun, 'morning');           // veille de Chabbat : pas à Minha
    assert.strictEqual(sat.tachanun, 'no');
    assert.strictEqual(sun.tachanun, 'yes');
    assert.strictEqual(sun.parasha, 'Vayichla\'h');        // la semaine suivante commence après Chabbat
    assert.deepStrictEqual(fri.feast, { name: 'hanouka', when: 'Dans 15 jours', ongoing: false, days: 15 });
});

test('les textes de l\'appelant remplacent les libellés par défaut', () => {
    const r = W.build({
        place: MARSEILLE, nowMs: Date.UTC(2026, 11, 5, 12, 0), parashot: parashot, days: 1,
        text: { feast: id => 'F:' + id, today: 'Ce jour' },
        zmanimLabels: { netz: 'Netz ha\'Hama' }
    });
    assert.strictEqual(r.periods[0].feast.name, 'F:hanouka');
    assert.strictEqual(r.periods[0].feast.when, 'Ce jour');
    assert.ok(r.zmanim.some(z => z.key === 'netz' && z.label === 'Netz ha\'Hama'));
});

test('en Israël, la paracha et les fêtes d\'Israël', () => {
    const r = W.build({ place: JERUSALEM, nowMs: Date.UTC(2026, 10, 19, 8, 0), parashot: parashot, days: 1 });
    assert.strictEqual(r.place.israel, true);
    assert.strictEqual(r.periods[0].parasha, 'Vayétsé');
});

test('sans lieu : le jour civil de l\'appareil, sans horaires', () => {
    const r = W.build({ nowMs: Date.UTC(2026, 10, 19, 20, 0), parashot: parashot, days: 2, deviceTz: 'America/New_York' });
    assert.strictEqual(r.place, null);
    assert.strictEqual(r.zmanim.length, 0);
    assert.strictEqual(r.periods[0].hebrew, '9 Kislev 5787');
    assert.strictEqual(r.periods[0].start, Z.localToUtc('America/New_York', 2026, 11, 19, 0));
});

test('trente jours par défaut, et des données de taille raisonnable', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 12, 0), parashot: parashot });
    assert.strictEqual(r.periods.length, 30);
    assert.strictEqual(r.v, W.VERSION);
    assert.ok(JSON.stringify(r).length < 100000);
});

test('sans les noms des parachiot : pas de paracha, le reste fonctionne', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 12, 0), days: 1 });
    assert.strictEqual(r.periods[0].parasha, null);
    assert.ok(r.periods[0].hebrew);
});

test('chaque horaire porte son jour civil, et chaque jour civil son étude', () => {
    const r = W.build({
        place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 10, 0), parashot: parashot, days: 3,
        mishnaOf: () => ({ text: 'Michna', sub: 's' }), mitsvaOf: fixed => (fixed % 2 ? null : { text: 'Mitsva', sub: 's' })
    });
    assert.ok(r.zmanim.filter(z => z.day === '2026-11-19').length >= 9);
    assert.strictEqual(r.days.length, 3);
    const d = r.days[0];
    assert.strictEqual(d.day, '2026-11-19');
    assert.strictEqual(d.label, 'jeudi 19 novembre');
    assert.strictEqual(d.start, Z.localToUtc('Europe/Paris', 2026, 11, 19, 0));
    assert.strictEqual(d.end, r.days[1].start);
    assert.deepStrictEqual(d.study.daf, { text: 'Arakhin 2', he: 'ערכין ב׳', sub: 'Jours restants dans le traité : 32' });
    assert.deepStrictEqual(d.study.tehilim, { text: '49–54', sub: 'Jour 9 du mois hébraïque' });
    assert.deepStrictEqual(d.study.mishna, { text: 'Michna', sub: 's' });
    assert.ok(r.days.some(x => !x.study.mitsva) && r.days.some(x => x.study.mitsva));
});

test('Chabbat : de l\'allumage à la havdala, avec paracha et haftara', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 10, 0), parashot: parashot, days: 10, haftaraOf: () => 'Osée 12:13' });
    const s = r.holy[0];
    assert.strictEqual(s.name, 'Chabbat Vayétsé');
    assert.strictEqual(s.kind, 'shabbat');
    assert.strictEqual(s.startDay, 'vendredi 20 novembre');
    assert.strictEqual(s.endDay, 'samedi 21 novembre');
    assert.ok(/^16:\d\d$/.test(s.startTime) && /^17:\d\d$/.test(s.endTime));
    assert.ok(s.start < s.end);
    assert.strictEqual(s.parasha, 'Vayétsé');
    assert.strictEqual(s.haftara, 'Osée 12:13');
    assert.strictEqual(r.holy.length, 2);
});

test('une fête qui touche Chabbat forme une seule période ; Kippour seul', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 8, 10, 10, 0), parashot: parashot, days: 12, text: { feast: id => id.toUpperCase() } });
    const rh = r.holy[0];
    assert.strictEqual(rh.name, 'ROSH · Chabbat');
    assert.strictEqual(rh.kind, 'both');
    assert.strictEqual(rh.startDay, 'vendredi 11 septembre');
    assert.strictEqual(rh.endDay, 'dimanche 13 septembre');
    const kip = r.holy.find(h => h.name === 'KIPPOUR');
    assert.strictEqual(kip.kind, 'yomtov');
    assert.strictEqual(kip.startDay, 'dimanche 20 septembre');
});

test('pendant Chabbat, la période en cours reste ; sans lieu, aucune', () => {
    const during = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 21, 10, 0), parashot: parashot, days: 3 });
    assert.strictEqual(during.holy[0].name, 'Chabbat Vayétsé');
    assert.ok(during.holy[0].start < Date.UTC(2026, 10, 21, 10, 0));
    assert.deepStrictEqual(W.build({ nowMs: Date.UTC(2026, 10, 19, 10, 0), days: 3 }).holy, []);
});

const HIL = require('../data/hilloulot/hilloulot.json').entries;

test('Omer : le jour du compte dans chaque période, et quand il commence', () => {
    const during = W.build({ place: MARSEILLE, nowMs: Date.UTC(2027, 3, 25, 10, 0), parashot: parashot, days: 2 });
    assert.strictEqual(during.periods[0].omer, 3);
    assert.strictEqual(during.periods[0].omerText, '3 jours du Omer');
    const before = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 20, 10, 0), parashot: parashot, days: 2 });
    assert.strictEqual(before.periods[0].omer, 0);
    assert.strictEqual(before.periods[0].omerText, null);
    assert.deepStrictEqual(before.omerStart, { day: '2027-04-22', label: 'jeudi 22 avril' });   // 15 Nissan 5787 au soir
});

test('À venir : fêtes et jeûnes, Birkat haLévana', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 20, 10, 0), parashot: parashot, days: 2, text: { feast: id => id } });
    assert.deepStrictEqual(r.feasts.slice(0, 2).map(f => [f.name, f.kind, f.day]), [['hanouka', 'minor', '2026-12-05'], ['tevet10', 'fast', '2026-12-20']]);
    assert.strictEqual(r.levana.firstDay, '2026-11-16');
    assert.strictEqual(r.levana.lastDay, '2026-11-23');
    assert.ok(r.levana.start < r.levana.end);
    assert.strictEqual(W.build({ nowMs: Date.UTC(2026, 10, 20, 10, 0), days: 2 }).levana, null);   // sans lieu
});

test('écran verrouillé : Roch Hodech passe devant Hanouka les deux jours, dès la sortie des étoiles', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 11, 9, 9), days: 4 });
    const [before, first, second] = r.periods;
    assert.deepStrictEqual(before.lockEvents.map(e => [e.id, e.days, e.day, e.total]), [
        ['hanouka', 0, 5, 8], ['roch-hodech', 1, 0, 2]
    ]);
    assert.deepStrictEqual(first.lockEvents.map(e => [e.id, e.day, e.total]), [
        ['roch-hodech', 1, 2], ['hanouka', 6, 8]
    ]);
    assert.deepStrictEqual(second.lockEvents.map(e => [e.id, e.day, e.total]), [
        ['roch-hodech', 2, 2], ['hanouka', 7, 8]
    ]);
    assert.equal(first.start, before.end);
});

test('écran verrouillé : les jeûnes sont visibles et une deuxième fête éloignée est écartée', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 11, 15, 9), days: 1 });
    assert.deepStrictEqual(r.periods[0].lockEvents.map(e => [e.id, e.days]), [['tevet10', 5]]);
    const fast = W.build({ nowMs: Date.UTC(2026, 11, 20, 12), days: 1 });
    assert.equal(fast.periods[0].lockEvents[0].id, 'tevet10');
    assert.equal(fast.periods[0].lockEvents[0].days, 0);
});

test('écran verrouillé : le 10 Tévet garde sa fin exacte pendant la journée civile', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 11, 19, 12), days: 3,
        text: { feast: id => id === 'tevet10' ? 'Jeûne du 10 Tévet' : id } });
    const f = r.lockFasts.find(fast => fast.id === 'tevet10');
    const fastEnd = r.zmanim.find(z => z.key === 'fastEnd' && z.day === '2026-12-20');
    assert.equal(f.name, 'Jeûne du 10 Tévet');
    assert.equal(f.end, fastEnd.at);
    assert.equal(f.endTime, fastEnd.time);
    assert.equal(f.dayStart, Z.localToUtc('Europe/Paris', 2026, 12, 20, 0));
    assert.equal(f.dayEnd, Z.localToUtc('Europe/Paris', 2026, 12, 21, 0));
    assert.ok(f.start > f.dayStart && f.end < f.dayEnd);
    const noPlace = W.build({ nowMs: Date.UTC(2026, 11, 20, 12), days: 1 });
    assert.equal(noPlace.lockFasts[0].endTime, null);
});

test('écran verrouillé : Kippour utilise la havdala et le 9 Av commence la veille', () => {
    const kippour = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 8, 20, 12), days: 3 }).lockFasts.find(f => f.id === 'kippour');
    const kippourZmanim = Z.zmanim(MARSEILLE, 2026, 9, 21, {});
    assert.equal(kippour.end, Z.rounded(kippourZmanim, 'havdalah'));
    assert.ok(kippour.start < kippour.dayStart);
    const av = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 6, 22, 12), days: 3 }).lockFasts.find(f => f.id === 'tichabav');
    assert.equal(av.start, Z.rounded(Z.zmanim(MARSEILLE, 2026, 7, 22, {}), 'shkia'));
    assert.ok(av.start < av.dayStart);
});

test('Hilloulot : celles du jour et les prochaines', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 20, 10, 0), parashot: parashot, days: 12, hilloulot: HIL });
    const p19 = r.periods.find(p => p.hebrewShort === '19 Kislev');
    assert.ok(p19.hilloulot.some(h => /Maguid/.test(h.fr)));
    assert.strictEqual(r.hilloulotNext[0].hebrew, '19 Kislev');
    assert.strictEqual(r.hilloulotNext[0].day, '2026-11-29');
    assert.strictEqual(W.build({ nowMs: 0, days: 1 }).hilloulotNext.length, 0);
});

test('Dates personnelles : les prochaines, avec leur date hébraïque', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 20, 10, 0), parashot: parashot, days: 2, rite: 'sefarade',
        dates: [{ id: 'a', name: 'Papa', type: 'hazkara', hebrew: { year: 5770, month: 'Tevet', day: 3 } }] });
    assert.deepStrictEqual(r.dates, [{ name: 'Papa', type: 'hazkara', kind: 'Hazkara', years: '17 ans depuis le décès', hebrew: '3 Tévet', day: '2026-12-13', label: 'dimanche 13 décembre' }]);
    assert.deepStrictEqual(W.build({ nowMs: Date.UTC(2026, 10, 20), days: 1 }).dates, []);
});

test('widgets : « Fin du jeûne » seulement les jours de jeûne (17 Tamouz 5786 = jeudi 2 juillet 2026)', () => {
    const W = require('../js/widgetDataCore.js');
    const Z = require('../js/zmanimCore.js');
    const place = Z.normalizePlace({ name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 0, tz: 'Europe/Paris' });
    const r = W.build({ place, opts: {}, nowMs: Date.parse('2026-06-30T10:00:00+02:00'), days: 10 });
    const fast = r.zmanim.filter(z => z.key === 'fastEnd');
    assert.strictEqual(fast.length, 1);
    assert.strictEqual(fast[0].day, '2026-07-02');
    assert.ok(fast[0].at > r.zmanim.find(z => z.key === 'shkia' && z.day === '2026-07-02').at);
});

test('Fin de la téfila : Chaharit, Minha et Arvit à Marseille, le 19 novembre 2026', () => {
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 9, 0), days: 2 });
    const [chaharit, minha, arvit] = r.tefilot;
    assert.deepStrictEqual([chaharit.key, minha.key, arvit.key], ['shacharit', 'mincha', 'arvit']);
    // Chaharit : de l'aube à la fin de la Téfila (4 h zmaniot), après-coup jusqu'à midi solaire
    assert.strictEqual(chaharit.start, r.zmanim.find(z => z.key === 'alot' && z.day === '2026-11-19').at);
    assert.strictEqual(chaharit.endTime, '10:47');
    assert.strictEqual(chaharit.endLabel, 'Fin de la Téfila');
    assert.strictEqual(chaharit.end, r.zmanim.find(z => z.key === 'tefilaGra' && z.day === '2026-11-19').at);
    assert.deepStrictEqual([chaharit.late.label, chaharit.late.time], ['Midi solaire', '12:24']);
    // Minha : de Minha Guédola au coucher du soleil, sans délai d'après-coup
    assert.strictEqual(minha.start, r.zmanim.find(z => z.key === 'minchaGedola' && z.day === '2026-11-19').at);
    assert.strictEqual(minha.endTime, '17:10');
    assert.strictEqual(minha.endLabel, 'Coucher du soleil');
    assert.strictEqual(minha.end, r.zmanim.find(z => z.key === 'shkia' && z.day === '2026-11-19').at);
    assert.strictEqual(minha.late, null);
    // Arvit : de la sortie des étoiles à 'Hatsot laïla (après minuit civil), après-coup jusqu'à l'aube du lendemain
    assert.strictEqual(arvit.start, r.zmanim.find(z => z.key === 'tzeit' && z.day === '2026-11-19').at);   // entre le coucher et la sortie des étoiles : le widget annonce Arvit
    assert.strictEqual(arvit.endTime, '00:24');
    assert.deepStrictEqual([arvit.late.label, arvit.late.time], ['Aube', '06:09']);
    // les fenêtres sont triées et ne se chevauchent pas (le délai d'après-coup compris)
    for (let i = 1; i < r.tefilot.length; i++) {
        const prev = r.tefilot[i - 1];
        assert.ok(prev.start < r.tefilot[i].start);
        assert.ok((prev.late ? prev.late.end : prev.end) <= r.tefilot[i].start);
    }
});

test('Fin de la téfila : l\'Arvit d\'hier soir dure encore le matin, une fenêtre finie disparaît, sans lieu rien', () => {
    const night = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 4, 0), days: 2 });   // 05:00 à Marseille
    assert.strictEqual(night.tefilot[0].key, 'arvit');
    assert.ok(night.tefilot[0].start < Date.UTC(2026, 10, 19, 4, 0) && night.tefilot[0].late.end > Date.UTC(2026, 10, 19, 4, 0));
    const noon = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 13, 0), days: 2 });   // Chaharit fini, midi passé
    assert.strictEqual(noon.tefilot[0].key, 'mincha');
    assert.deepStrictEqual(W.build({ nowMs: Date.UTC(2026, 10, 19, 13, 0), days: 2 }).tefilot, []);
});

test('Fin de la téfila : la sortie des étoiles choisie dans les réglages est suivie', () => {
    const base = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 13, 0), days: 1 }).tefilot.find(t => t.key === 'arvit');
    const late = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 13, 0), days: 1, opts: { tzeit: 'deg85' } }).tefilot.find(t => t.key === 'arvit');
    assert.ok(late.start > base.start);
});

test('l\'apparence des widgets : auto par défaut, light et dark sinon', () => {
    assert.strictEqual(W.appearanceOf('light'), 'light');
    assert.strictEqual(W.appearanceOf('dark'), 'dark');
    for (const v of ['auto', '', null, undefined, 'sombre', 3]) assert.strictEqual(W.appearanceOf(v), 'auto');
});

test('citation du jour : chaque jour civil porte celle que l\'appelant choisit, sans l\'auteur répété dans la source', () => {
    const cits = [
        { id: 'a-1', fr: 'Une parole', auteur: 'Rabbi X', fidelite: 'texte', sources: [{ type: 'ouvrage', ref: 'Rabbi X, Un livre' }] },
        { id: 'b-2', fr: 'Une autre', auteur: 'Hillel', fidelite: 'resume', sources: [{ type: 'michna', ref: 'Pirkei Avot 1:14' }] }
    ];
    const seen = [];
    const r = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 4, 0), parashot: parashot, days: 2,
        quoteOf: (fixed, h) => { seen.push([fixed, h.day]); return cits[fixed % 2]; } });
    assert.strictEqual(r.days.length, 2);
    r.days.forEach(d => assert.ok(d.quote && d.quote.fr));
    assert.notStrictEqual(r.days[0].quote.fr, r.days[1].quote.fr);
    const a = r.days.map(d => d.quote).find(q => q.fr === 'Une parole');
    assert.deepStrictEqual(a, { fr: 'Une parole', auteur: 'Rabbi X', ref: 'Un livre', resume: false });
    assert.strictEqual(r.days.map(d => d.quote).find(q => q.fr === 'Une autre').resume, true);
    assert.ok(seen.every(([fixed, day]) => Number.isInteger(fixed) && day >= 1 && day <= 30));
});

test('citation du jour : sans choix de l\'appelant, ou sans citation, le jour n\'a pas de citation', () => {
    const none = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 4, 0), parashot: parashot, days: 1 });
    assert.strictEqual(none.days[0].quote, null);
    assert.strictEqual(W.quoteItem(null), null);
    assert.strictEqual(W.quoteItem({ fr: '' }), null);
    const empty = W.build({ place: MARSEILLE, nowMs: Date.UTC(2026, 10, 19, 4, 0), parashot: parashot, days: 1, quoteOf: () => null });
    assert.strictEqual(empty.days[0].quote, null);
});

test('studyOf : les études quotidiennes de cyclesOf (Rambam, Tanya, Houmach, \'Hafets \'Haïm) s\'ajoutent, le reste est ignoré', () => {
    const W = require('../js/widgetDataCore.js');
    const text = { dafSiyum: () => '', tehilimDay: () => '' };
    const out = W.studyOf(740000, { cyclesOf: () => ({ rambam: { text: 'a', sub: 'b' }, tanya: { text: 'c', sub: 'd' }, houmach: null, inconnu: { text: 'x', sub: 'y' } }) }, text);
    assert.deepStrictEqual(out.rambam, { text: 'a', sub: 'b' });
    assert.deepStrictEqual(out.tanya, { text: 'c', sub: 'd' });
    assert.strictEqual(out.houmach, undefined);
    assert.strictEqual(out.inconnu, undefined);
    assert.strictEqual(W.studyOf(740000, {}, text).rambam, undefined);
});

test('Widget « À venir » : le calendrier s\'ouvre sur la fête ou le jeûne en cours, sinon le prochain, même l\'année suivante', () => {
    const HC = require('../js/hebrewCalendarCore.js');
    const at = (y, m, d) => W.nextInCalendar(HC.fixedOfGregorian(y, m, d), false);
    assert.deepStrictEqual(at(2026, 12, 22), { id: 'tubichvat', year: 5787 });
    assert.deepStrictEqual(at(2026, 12, 20), { id: 'tevet10', year: 5787 });
    assert.deepStrictEqual(at(2026, 12, 8), { id: 'hanouka', year: 5787 });
    assert.deepStrictEqual(at(2027, 9, 25), { id: 'rosh', year: 5788 });
});

test('Widget : les Téhilim suivent le découpage choisi (par semaine)', () => {
    const HC = require('../js/hebrewCalendarCore.js');
    const text = { dafSiyum: () => '', tehilimDay: () => 'mois', tehilimWeekday: wd => 'jour ' + wd };
    const out = W.studyOf(HC.fixedOfGregorian(2026, 12, 22), { tehilimPlan: 'week' }, text);
    assert.deepStrictEqual(out.tehilim, { text: '51–72', sub: 'jour 2' });
});

test('lightingOn : la carte de l’accueil, les veilles de Chabbat et de fête', () => {
    const HC = require('../js/hebrewCalendarCore.js');
    const CY = require('../js/calendarYearCore.js');
    const on = (year, month, day, israel, now) => {
        const fixed = HC.hebrewToGregorian(year, month, day).fixed;
        return W.lightingOn(fixed, israel, now || 0, i => {
            const g = CY.fixedToGregorian(fixed + i);
            return Z.zmanim(MARSEILLE, g.year, g.month, g.day);
        });
    };
    const pick = r => r && [r.feast, r.shabbat, r.after, r.days];
    // Pessah 5787, un jeudi : deux jours de fête puis Chabbat, une seule sortie ; en Israël, un jour.
    assert.deepStrictEqual(pick(on(5787, 'Nisan', 14, false)), ['pessah', false, false, 3]);
    assert.deepStrictEqual(pick(on(5787, 'Nisan', 14, true)), ['pessah', false, false, 1]);
    // Deuxième soir : on allume après la nuit, d'une flamme existante ; le vendredi d'une fête, avant Chabbat.
    assert.deepStrictEqual(pick(on(5787, 'Nisan', 15, false)), ['pessah', false, true, 2]);
    assert.deepStrictEqual(pick(on(5787, 'Nisan', 16, false)), [null, true, false, 1]);
    // Roch Hachana 5788 tombe Chabbat.
    assert.deepStrictEqual(pick(on(5787, 'Elul', 29, false)), ['roshhachana', true, false, 2]);
    assert.deepStrictEqual(pick(on(5788, 'Tishri', 9, false)), ['kippour', false, false, 1]);
    assert.strictEqual(on(5788, 'Tishri', 14, false).feast, 'souccot');
    assert.strictEqual(on(5788, 'Tishri', 21, false).feast, 'chemini');
    assert.strictEqual(on(5788, 'Tishri', 22, false).feast, 'simhat');
    assert.strictEqual(on(5787, 'Sivan', 5, false).feast, 'chavouot');
    // Un jour ordinaire, ou l'allumage passé : pas de carte.
    assert.strictEqual(on(5787, 'Heshvan', 3, false), null);
    assert.strictEqual(on(5787, 'Nisan', 14, false, Date.UTC(2030, 0, 1)), null);
});
