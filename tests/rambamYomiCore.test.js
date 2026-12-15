const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const CY = require('../js/calendarYearCore.js');
const R = require('../js/rambamYomiCore.js');
const T = require('../js/rambamYomiTable.js');
const C = require('../js/cyclesCore.js');
const daily3 = require('../data/sefarim/rambam/daily3.json');

const fixed = (y, m, d) => CY.gregorianToFixed(y, m, d);
const index = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/sefarim/index.json'), 'utf8'));
const parts = index.books.find(b => b.id === 'rambam').parts;

test('Le programme commence le même jour que le cycle de CyclesCore, et dure 1 017 jours', () => {
    assert.strictEqual(R.START, C.RAMBAM_ANCHOR);
    assert.strictEqual(R.LENGTH, 1017);
    assert.strictEqual(R.LENGTH, C.state('rambam1', R.START).length);
    assert.strictEqual(R.LENGTH3, 339);
    assert.strictEqual(R.LENGTH3, C.state('rambam3', R.START).length);
    assert.strictEqual(daily3.start, '2026-02-03');
    // Chaque jour du cycle a une lecture (1 chapitre) ou une à trois parties (3 chapitres), ses deux extrémités comprises.
    for (const f of [R.START, R.START + 200, fixed(2026, 12, 15), R.START + 338, R.START + 339, R.START + 1016, R.START + 1017]) {
        const n = R.forFixed(f, 3).length;
        assert.ok(n >= 1 && n <= 3, 'jour ' + (f - R.START));
        assert.strictEqual(R.forFixed(f, 1).length, 1);
    }
});

test('Les 88 parties sont celles de nos données, dans le même ordre, et chaque chapitre est lu', () => {
    assert.strictEqual(T.PARTS.length, parts.length);
    T.PARTS.forEach((p, i) => { assert.strictEqual(p[0], parts[i].id); assert.strictEqual(p[1], parts[i].fr); });
    parts.forEach((p, i) => {
        if (p.chapters.length === 1) return;
        const read = new Set();
        T.DAYS.filter(d => d[0] === i).forEach(d => { assert.ok(d[1] >= 1 && d[2] <= p.chapters.length && d[1] <= d[2], p.fr); for (let c = d[1]; c <= d[2]; c++) read.add(c); });
        for (let c = 1; c <= p.chapters.length; c++) assert.ok(read.has(c), p.fr + ' ' + c);
    });
    // Les listes : leurs trois parties sont lues en entier, de 1 jusqu'au dernier paragraphe.
    R.LISTS.forEach(id => {
        const i = parts.findIndex(p => p.id === id);
        const days = T.DAYS.filter(d => d[0] === i);
        assert.strictEqual(days[0][1], 1);
        assert.strictEqual(days[days.length - 1][2], parts[i].chapters[0] || days[days.length - 1][2]);
    });
});

test('Le premier jour : la transmission de la Loi orale (1 chapitre : 1 à 21 ; 3 chapitres : les 45)', () => {
    const one = R.forFixed(R.START, 1);
    assert.strictEqual(one[0].id, 'p1');
    assert.deepStrictEqual([one[0].from, one[0].to], [1, 21]);
    assert.strictEqual(R.label(one), 'La transmission de la Loi orale (1 à 21)');
    const three = R.forFixed(R.START, 3);
    assert.strictEqual(R.label(three), 'La transmission de la Loi orale (1 à 45)');
    assert.deepStrictEqual(R.openAt(three), { part: 0, chapter: 0 });
    // Jour 2 (3 chapitres) : les commandements positifs en entier ; jour 3 : les négatifs.
    assert.strictEqual(R.label(R.forFixed(R.START + 1, 3)), 'Les commandements positifs (1 à 248)');
    assert.strictEqual(R.label(R.forFixed(R.START + 2, 3)), 'Les commandements négatifs (1 à ' + parts[2].chapters[0] + ')');
});

test('Le 15 décembre 2026 : 1 chapitre = Les serments 4 (comme le programme de Hebcal) ; 3 chapitres = le tableau de daily3.json', () => {
    const one = R.forFixed(fixed(2026, 12, 15), 1);
    assert.strictEqual(R.label(one), 'Les serments 4');
    const three = R.forFixed(fixed(2026, 12, 15), 3);
    const raw = daily3.days[fixed(2026, 12, 15) - R.START];
    assert.deepStrictEqual(three.map(r => r.part), raw.map(sg => sg[0]));
    assert.strictEqual(three[0].from, raw[0][1]);
    assert.deepStrictEqual(R.openAt(three), { part: three[0].part, chapter: three[0].from - 1 });
});

test('Le programme à 3 chapitres reprend daily3.json jour pour jour, et lit chaque chapitre de nos données', () => {
    for (let d = 0; d < 339; d++) {
        const r = R.forFixed(R.START + d, 3);
        assert.deepStrictEqual(r.map(x => x.part), daily3.days[d].map(sg => sg[0]), 'jour ' + (d + 1));
    }
    parts.forEach((p, i) => {
        if (p.chapters.length === 1) return;
        const read = new Set();
        T.DAYS3.forEach(segs => segs.filter(sg => sg[0] === i).forEach(sg => { for (let c = sg[1]; c <= sg[2]; c++) read.add(c); }));
        for (let c = 1; c <= p.chapters.length; c++) assert.ok(read.has(c), p.fr + ' ' + c);
    });
});

test('Le dernier jour du cycle : « Les rois et les guerres 12 » (1 chapitre), puis le cycle recommence', () => {
    const last = R.forFixed(R.START + 1016, 1);
    assert.strictEqual(last[0].id, 'p88');
    assert.strictEqual(last[0].to, 12);
    assert.strictEqual(R.forFixed(R.START + 1017, 1)[0].id, 'p1');
    // Le dernier jour du programme à 3 chapitres (le 7 janvier 2027, jour 339) finit au même endroit que celui à 1 chapitre.
    const lastDay = R.forFixed(R.START + 338, 3);
    assert.strictEqual(lastDay[lastDay.length - 1].id, 'p88');
    assert.strictEqual(lastDay[lastDay.length - 1].to, 12);
    assert.strictEqual(R.forFixed(R.START + 339, 3)[0].id, 'p1');
});

test('Écart connu avec nos données, plafonné : un chapitre en moins (prières) ; le ’hamets a ses 9 chapitres, la Haggada comprise', () => {
    const hamets = parts.findIndex(p => p.id === 'p21'), prayer = parts.findIndex(p => p.id === 'p16');
    assert.strictEqual(parts[hamets].chapters.length, 9);
    assert.strictEqual(parts[prayer].chapters.length, 5);
    assert.strictEqual(Math.max(...T.DAYS.filter(d => d[0] === hamets).map(d => d[2])), 9);
    const prayerDays = T.DAYS.filter(d => d[0] === prayer);
    assert.deepStrictEqual(prayerDays[prayerDays.length - 1].slice(1), [4, 5]);
});

test('Entrées invalides : jamais d\'exception', () => {
    assert.deepStrictEqual(R.forFixed('demain', 1), []);
    assert.strictEqual(R.openAt([]), null);
    assert.strictEqual(R.label([]), '');
});
