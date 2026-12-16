const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const P = require('../js/profileCore.js');

const sec = id => JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/' + id + '.json', 'utf8'));
const fr = id => JSON.parse(fs.readFileSync(__dirname + '/../data/siddur/fr/' + id + '.json', 'utf8')).t;
const plain = h => h.replace(/<[^>]*>/g, '');

test('normalizeGender : m, f, ou rien', () => {
    assert.strictEqual(P.normalizeGender('m'), 'm');
    assert.strictEqual(P.normalizeGender('f'), 'f');
    assert.strictEqual(P.normalizeGender('x'), null);
    assert.strictEqual(P.normalizeGender(undefined), null);
});

test('sans profil : le livre tel qu\'il est écrit', () => {
    const s = sec('birkhot-hachahar').segments;
    const r = P.adaptSection(s, null);
    assert.strictEqual(r.segments, s);
    assert.strictEqual(r.hidden.size, 0);
});

test('Birkhot haChahar, homme : goy, avad, icha ; rien de la femme', () => {
    const s = sec('birkhot-hachahar').segments;
    const r = P.adaptSection(s, 'm');
    const shown = r.segments.filter((_, i) => !r.hidden.has(i)).map(plain).join('\n');
    assert.match(shown, /עָשַׂנִי גּוֹי:/);
    assert.match(shown, /עָשַׂנִי עָבֶד:/);
    assert.match(shown, /עָשַׂנִי אִשָּׁה:/);
    assert.doesNotMatch(shown, /האשה|האיש|גּוֹיה|שִפְחָה|כִּרְצוֹנוֹ/);
});

test('Birkhot haChahar, femme : goya, chifkha, « chéassani kirtsono », pas « chélo assani icha »', () => {
    const s = sec('birkhot-hachahar').segments;
    const r = P.adaptSection(s, 'f');
    const shown = r.segments.filter((_, i) => !r.hidden.has(i)).map(plain).join('\n');
    assert.match(shown, /עָשַׂנִי גּוֹיה:/);
    assert.match(shown, /עָשַׂנִי שִפְחָה:/);
    assert.match(shown, /שֶׁעָשַׂנִי כִּרְצוֹנוֹ/);
    assert.doesNotMatch(shown, /עָשַׂנִי אִשָּׁה|האשה אומרת|האיש מברך|עָשַׂנִי גּוֹי:|עָשַׂנִי עָבֶד:/);
    assert.strictEqual(r.segments.length, s.length);            // les indices restent ceux du livre
});

test('Modeh ani : « modeh » pour l\'homme, « modah » pour la femme', () => {
    const s = sec('modeh-ani').segments;
    const m = P.adaptSection(s, 'm').segments.map(plain).join(' ');
    const f = P.adaptSection(s, 'f').segments.map(plain).join(' ');
    assert.match(m, /מוֹדֶה אֲנִי/);
    assert.doesNotMatch(m, /האשה|מודָה/);
    assert.match(f, /מוֹדָה אֲנִי/);
    assert.doesNotMatch(f, /האשה|מוֹדֶה/);
});

test('traductions : accordées au profil', () => {
    const t = fr('birkhot-hachahar');
    const goy = t['20'][1];
    assert.strictEqual(P.adaptFr(goy, 'm'), 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui ne m\'as pas fait non-Juif.');
    assert.strictEqual(P.adaptFr(goy, 'f'), 'Béni sois-Tu, Éternel notre Dieu, Roi de l\'univers, qui ne m\'as pas fait non-Juive.');
    assert.strictEqual(P.adaptFr(goy, null), goy);
    const modeh = fr('modeh-ani')['3'][1];
    assert.doesNotMatch(P.adaptFr(modeh, 'f'), /Variante|femme/);
    assert.doesNotMatch(P.adaptFr(modeh, 'm'), /Variante|femme/);
});

test('domicile : valeurs, suggestion par fuseau, Israël ou diaspora, mention de voyage', () => {
    assert.strictEqual(P.normalizeDomicile('israel'), 'israel');
    assert.strictEqual(P.normalizeDomicile('diaspora'), 'diaspora');
    assert.strictEqual(P.normalizeDomicile('mars'), null);
    assert.strictEqual(P.guessDomicile('Asia/Jerusalem'), 'israel');
    assert.strictEqual(P.guessDomicile('Europe/Paris'), 'diaspora');
    assert.strictEqual(P.guessDomicile(undefined), 'diaspora');
    // le domicile l'emporte ; sans domicile, le lieu décide
    assert.strictEqual(P.isIsrael('israel', false), true);
    assert.strictEqual(P.isIsrael('diaspora', true), false);
    assert.strictEqual(P.isIsrael(null, true), true);
    assert.strictEqual(P.isIsrael(null, false), false);
    assert.strictEqual(P.isIsrael(null, undefined), false);
    // mention de voyage seulement quand ils se contredisent
    assert.strictEqual(P.travelNote('israel', false), 'israelAbroad');
    assert.strictEqual(P.travelNote('diaspora', true), 'diasporaInIsrael');
    assert.strictEqual(P.travelNote('israel', true), null);
    assert.strictEqual(P.travelNote('diaspora', false), null);
    assert.strictEqual(P.travelNote(null, true), null);
    assert.strictEqual(P.travelNote('israel', null), null);
});

test('Elohaï nechama : « modé » pour l\'homme, « modah » pour la femme, au milieu du segment', () => {
    const s = sec('birkhot-hachahar').segments;
    const k = s.findIndex(x => /נְשָׁמָה שֶׁנָּתַתָּ/.test(x));
    const m = plain(P.adaptSection(s, 'm').segments[k]), f = plain(P.adaptSection(s, 'f').segments[k]);
    assert.match(m, /מוֹדֶה אֲנִי/); assert.doesNotMatch(m, /מוֹדָה|האשה/);
    assert.match(f, /מוֹדָה אֲנִי/); assert.doesNotMatch(f, /מוֹדֶה|האשה/);
    assert.match(plain(s[k]), /מוֹדֶה\s*האשה אומרת: מוֹדָה\s*אֲנִי/);
});
