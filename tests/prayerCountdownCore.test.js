const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/prayerCountdownCore.js');
const W = require('../js/widgetDataCore.js');
const Z = require('../js/zmanimCore.js');
const MARSEILLE = { name: 'Marseille', lat: 43.2965, lon: 5.3698, tz: 'Europe/Paris', elevation: 0 };
const zOf = i => Z.zmanim(MARSEILLE, 2026, 11, 18 + i, {});
const windows = W.tefilotOf(zOf, 2, MARSEILLE.tz);
const today = windows.filter(w => w.start >= Date.UTC(2026, 10, 19) && w.start < Date.UTC(2026, 10, 20));
const [morning, afternoon, evening] = today;

test('compteur : les limites sont celles des horaires existants, sans second calcul', () => {
    assert.equal(morning.end, Z.rounded(zOf(1), 'tefilaGra'));
    assert.equal(morning.late.end, Z.rounded(zOf(1), 'chatzot'));
    assert.equal(afternoon.start, Z.rounded(zOf(1), 'minchaGedola'));
    assert.equal(afternoon.end, Z.rounded(zOf(1), 'shkia'));
    assert.equal(evening.start, Z.rounded(zOf(1), 'tzeit'));
    assert.equal(evening.late.end, Z.rounded(zOf(2), 'alot'));
});

test('compteur : Chaharit passe du délai conseillé à après-coup à la seconde exacte', () => {
    assert.equal(P.select(windows, morning.end - 1).phase, 'active');
    const late = P.select(windows, morning.end);
    assert.equal(late.phase, 'late');
    assert.equal(late.target, morning.late.end);
    assert.equal(late.prayer.key, 'shacharit');
});

test('compteur : après midi solaire, attendre Minha ; à son début, décompter vers sa fin', () => {
    const gap = P.select(windows, morning.late.end);
    assert.equal(gap.phase, 'upcoming');
    assert.equal(gap.target, afternoon.start);
    assert.equal(gap.prayer.key, 'mincha');
    assert.equal(P.select(windows, afternoon.start - 1).phase, 'upcoming');
    const active = P.select(windows, afternoon.start);
    assert.equal(active.phase, 'active');
    assert.equal(active.target, afternoon.end);
});

test('compteur : au coucher, attendre Arvit ; à la sortie des étoiles, Arvit devient disponible', () => {
    const gap = P.select(windows, afternoon.end);
    assert.equal(gap.phase, 'upcoming');
    assert.equal(gap.prayer.key, 'arvit');
    assert.equal(gap.target, evening.start);
    assert.equal(P.select(windows, evening.start).phase, 'active');
});

test('compteur : Arvit traverse minuit puis passe à Chaharit à l’aube suivante', () => {
    assert.equal(P.select(windows, evening.end).phase, 'late');
    assert.equal(P.select(windows, evening.late.end - 1).prayer.key, 'arvit');
    const next = P.select(windows, evening.late.end);
    assert.equal(next.prayer.key, 'shacharit');
    assert.equal(next.phase, 'active');
    assert.equal(next.target, Z.rounded(zOf(2), 'tefilaGra'));
});

test('compteur : ignorer les horaires manquants et les fenêtres épuisées', () => {
    assert.equal(P.select([], Date.now()), null);
    assert.equal(P.select([{ start: null, end: 100 }], 10), null);
    assert.equal(P.select([{ start: 20, end: 10 }], 10), null);
    assert.equal(P.select(windows, NaN), null);
    assert.equal(P.select(windows, windows.at(-1).late.end), null);
});

test('compteur : arrondi lisible à la seconde, sans temps négatif', () => {
    assert.equal(P.duration(3600001), '1:00:01');
    assert.equal(P.duration(11634000), '3:13:54');
    assert.equal(P.duration(36834000), '10:13:54');
    assert.equal(P.duration(2002000), '33:22');
    assert.equal(P.duration(202000), '3:22');
    assert.equal(P.duration(59000), '59 s');
    assert.equal(P.duration(1), '1 s');
    assert.equal(P.duration(0), '0 s');
    assert.equal(P.duration(-1000), '0 s');
});

test('compteur : rouge progressif avant une fin, jamais avant une ouverture', () => {
    const active = P.select(windows, morning.end - P.WARNING_MS);
    assert.equal(P.urgency(active, morning.end - P.WARNING_MS), 0);
    assert.equal(P.urgency(active, morning.end - P.WARNING_MS / 2), 0.5);
    assert.equal(P.urgency(active, morning.end), 1);
    assert.equal(P.urgency(P.select(windows, morning.late.end), afternoon.start - 1), 0);
    assert.equal(P.urgency(P.select(windows, morning.end), morning.end), 1);
});

test('compteur : réglage « Fin de Minha » à 13,5 min. zmaniyot, après-coup après le coucher', () => {
    const zLate = i => Z.zmanim(MARSEILLE, 2026, 11, 18 + i, { minchaEnd: 'zm135' });
    const z = zLate(1);
    // 13,5 minutes zmaniyot après le coucher visible (arrondi vers le bas, par prudence).
    assert.equal(Z.rounded(z, 'minchaLate'), Math.floor((z.shkia + 13.5 * z.shaaGra * 60000 / 60) / 60000) * 60000);
    const list = W.tefilotOf(zLate, 2, MARSEILLE.tz);
    const mincha = list.find(w => w.key === 'mincha' && w.start >= Date.UTC(2026, 10, 19) && w.start < Date.UTC(2026, 10, 20));
    assert.equal(mincha.end, Z.rounded(z, 'shkia'));
    assert.equal(mincha.late.end, Z.rounded(z, 'minchaLate'));
    assert.equal(mincha.late.label, 'Bein hachémachot');
    const late = P.select(list, mincha.end);
    assert.equal(late.phase, 'late');
    assert.equal(late.prayer.key, 'mincha');
    assert.equal(late.target, mincha.late.end);
    assert.equal(P.select(list, mincha.late.end).prayer.key, 'arvit');
    // Par défaut, pas de délai : la fin reste le coucher du soleil.
    assert.equal(afternoon.late, null);
    assert.equal(Z.zmanim(MARSEILLE, 2026, 11, 19, {}).minchaLate, null);
});
