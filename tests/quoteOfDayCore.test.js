const test = require('node:test');
const assert = require('node:assert');
const Q = require('../js/quoteOfDayCore.js');
const H = require('../js/hebrewCalendarCore.js');

const base = { fr: 'x', fidelite: 'texte', auteur: 'A', epoque: 'E', contexte: 'c', explication: 'e', sources: [{ type: 'ouvrage', ref: 'R' }] };
const mk = (id, extra) => Object.assign({ id: id }, base, extra || {});
const hd = (y, m, d) => { const g = H.hebrewToGregorian(y, m, d); return { fixed: g.fixed, h: H.hebrewFromFixed(g.fixed) }; };

test('plain : sans voyelles, cantillation, ponctuation ; le maqaf devient une espace', () => {
    assert.strictEqual(Q.plain('אִם אֵין אֲנִי לִי, מִי לִי.'), 'אם אין אני לי מי לי');
    assert.strictEqual(Q.plain('מַֽעֲנֶה־רַּ֭ךְ יָשִׁ֣יב'), 'מענה רך ישיב');
    assert.strictEqual(Q.plain('<b>מֵאֵימָתַי</b> קוֹרִין'), 'מאימתי קורין');
});

test('readable : les voyelles restent, les signes de cantillation s’en vont', () => {
    assert.strictEqual(Q.readable('מַֽעֲנֶה־רַּ֭ךְ'), 'מַעֲנֶה־רַּךְ');
});

test('fragments : séparés par « … »', () => {
    assert.deepStrictEqual(Q.fragments('אב … גד …  הו'), ['אב', 'גד', 'הו']);
    assert.deepStrictEqual(Q.fragments('אב'), ['אב']);
});

test('entryProblems : une citation valide, puis chaque défaut', () => {
    assert.deepStrictEqual(Q.entryProblems(mk('a-1')), []);
    assert.ok(Q.entryProblems(mk('A 1')).some(m => /id/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { fr: '' })).some(m => /fr absent/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { fidelite: 'peut-être' })).some(m => /fidelite/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { sources: [] })).some(m => /source/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { sources: [{ type: 'blog', ref: 'x' }] })).some(m => /type inconnu/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { sources: [{ type: 'michna', ref: 'x', open: { id: 'avot' } }] })).some(m => /open invalide/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { sources: [{ type: 'talmud', ref: 'x', open: { id: 'shabbat', label: '31' } }] })).some(m => /open invalide/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { originale: { langue: 'en' } })).some(m => /originale/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { quand: [{ mois: 'Janvier' }] })).some(m => /mois inconnu/.test(m)));
    assert.ok(Q.entryProblems(mk('a-1', { quand: [{ mois: 'Av', du: 9, au: 1 }] })).some(m => /du > au/.test(m)));
    assert.deepStrictEqual(Q.entryProblems(mk('a-1', { originale: { langue: 'en', texte: 'x' }, quand: [{ mois: 'AdarII', du: 1, au: 30 }] })), []);
});

test('problems : identifiants en double, fichier absent', () => {
    assert.ok(Q.problems({ v: 1, citations: [mk('a'), mk('a')] }).some(m => /double/.test(m)));
    assert.ok(Q.problems(null).length > 0);
    assert.ok(Q.problems({ v: 2, citations: [mk('a')] }).length > 0);
    assert.deepStrictEqual(Q.problems({ v: 1, citations: [mk('a'), mk('b')] }), []);
});

test('les mois de « quand » sont ceux du calendrier', () => {
    const ids = new Set();
    for (let y = 5786; y <= 5790; y++) for (let m = 1; m <= 355; m += 7) ids.add(H.hebrewFromFixed(H.hebrewToGregorian(y, 'Tishri', 1).fixed + m).month);
    ids.forEach(id => assert.ok(Q.MONTHS.includes(id), id));
});

test('inSeason : mois entier, ou intervalle de jours (bornes comprises)', () => {
    const av = mk('av', { quand: [{ mois: 'Av', du: 1, au: 9 }] });
    assert.strictEqual(Q.inSeason(av, { month: 'Av', day: 1 }), true);
    assert.strictEqual(Q.inSeason(av, { month: 'Av', day: 9 }), true);
    assert.strictEqual(Q.inSeason(av, { month: 'Av', day: 10 }), false);
    assert.strictEqual(Q.inSeason(av, { month: 'Elul', day: 5 }), false);
    const elul = mk('elul', { quand: [{ mois: 'Elul' }] });
    assert.strictEqual(Q.inSeason(elul, { month: 'Elul', day: 29 }), true);
    assert.strictEqual(Q.inSeason(mk('x'), { month: 'Elul', day: 1 }), false);
});

test('pick : rotation déterministe, un jour après l’autre, et le cycle recommence', () => {
    const list = [mk('a'), mk('b'), mk('c')];
    const d = hd(5787, 'Kislev', 10);
    const first = Q.pick(d.fixed, list, d.h);
    assert.strictEqual(Q.pick(d.fixed, list, d.h).id, first.id);                      // même jour, même citation
    const ids = [0, 1, 2, 3].map(k => Q.pick(d.fixed + k, list, H.hebrewFromFixed(d.fixed + k)).id);
    assert.strictEqual(new Set(ids.slice(0, 3)).size, 3);                              // trois jours : trois citations différentes
    assert.strictEqual(ids[3], ids[0]);                                                // le quatrième jour revient au début
});

test('pick : les citations de saison sortent ces jours-là seulement', () => {
    const list = [mk('a'), mk('b'), mk('av', { quand: [{ mois: 'Av', du: 1, au: 9 }] })];
    const inside = hd(5786, 'Av', 5);
    assert.strictEqual(Q.pick(inside.fixed, list, inside.h).id, 'av');
    for (let k = -40; k <= 40; k++) {                                                  // hors saison, jamais « av »
        const f = hd(5786, 'Av', 20).fixed + k;
        const h = H.hebrewFromFixed(f);
        const got = Q.pick(f, list, h).id;
        if (Q.inSeason(list[2], h)) assert.strictEqual(got, 'av'); else assert.notStrictEqual(got, 'av');
    }
});

test('pick : plusieurs citations de saison tournent entre elles', () => {
    const list = [mk('a'), mk('e1', { quand: [{ mois: 'Elul' }] }), mk('e2', { quand: [{ mois: 'Elul' }] })];
    const seen = new Set();
    for (let d = 1; d <= 29; d++) { const x = hd(5786, 'Elul', d); seen.add(Q.pick(x.fixed, list, x.h).id); }
    assert.deepStrictEqual([...seen].sort(), ['e1', 'e2']);
});

test('pick : entrées invalides, liste vide, seulement des citations de saison hors saison', () => {
    assert.strictEqual(Q.pick(NaN, [mk('a')], {}), null);
    assert.strictEqual(Q.pick(739820, [], {}), null);
    assert.strictEqual(Q.pick(739820, null, {}), null);
    assert.strictEqual(Q.pick(739820, [mk('s', { quand: [{ mois: 'Elul' }] })], { month: 'Av', day: 1 }), null);
});

test('pick : fixed négatif ne casse pas la rotation', () => {
    const list = [mk('a'), mk('b'), mk('c')];
    assert.ok(Q.pick(-1, list, null));
});

test('entryProblems : une suite de versets (open.to) doit aller au moins jusqu’au verset de départ', () => {
    const src = (to) => [{ type: 'tanakh', ref: 'x', open: { book: 'proverbes', chapter: 3, verse: 5, to: to } }];
    assert.deepStrictEqual(Q.entryProblems(mk('a-1', { sources: src(6) })), []);
    assert.ok(Q.entryProblems(mk('a-1', { sources: src(4) })).some(m => /open invalide/.test(m)));
});
