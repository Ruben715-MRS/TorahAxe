// Records (js/recordsCore.js, js/app/records.js) : les chiffres de texte sont recalculés depuis data/tanakh, chaque ligne renvoie à un verset qui existe.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = require('../js/recordsCore.js');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const json = f => JSON.parse(read(f));
const BOOKS = json('data/tanakh/index.json').books.map(b => b.id);
const TORAH = BOOKS.slice(0, 5);
const TEXT = Object.fromEntries(BOOKS.map(b => [b, json('data/tanakh/' + b + '.json')]));
const words = v => v.replace(/<[^>]+>|&\w+;/g, '').replace(/#\[[^\]]*\]/g, '').split(/[\s־׀]+/).map(w => w.replace(/[^א-ת]/g, '')).filter(w => w && w !== 'פ' && w !== 'ס');
const ALL = BOOKS.flatMap(b => TEXT[b].chapters.flatMap((ch, c) => ch.map((t, v) => ({ b, c: c + 1, v: v + 1, w: words(t) }))));
const IN_TORAH = ALL.filter(x => TORAH.includes(x.b));
const letters = x => x.w.join('').length;
const rows = R.TABS.flatMap(t => t.groups.flatMap(g => g.rows));
const at = id => rows.find(r => r.id === id).at;
const verse = a => ALL.find(x => x.b === a.book && x.c === a.c && x.v === a.v);
const best = (list, score) => list.reduce((a, x) => (score(x) > score(a) ? x : a));

test('chaque ligne a un libellé, un chiffre et un verset qui existe', () => {
    assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
    rows.forEach(r => {
        assert.ok(r.label && r.value && r.at.ref, r.id);
        assert.ok(verse(r.at), r.id + ' : verset introuvable');
    });
});

test('les parachiot : la plus longue et les plus courtes', () => {
    const P = json('data/torah/parashot.json').parashot;
    const pos = p => IN_TORAH.findIndex(x => x.b === TORAH[p.book - 1] && x.c === p.c && x.v === p.v);
    const S = P.map((p, i) => {
        const v = IN_TORAH.slice(pos(p), i + 1 < P.length ? pos(P[i + 1]) : IN_TORAH.length);
        return { fr: p.fr, v: v.length, w: v.reduce((n, x) => n + x.w.length, 0), l: v.reduce((n, x) => n + letters(x), 0) };
    });
    const max = k => best(S, x => x[k]), min = k => best(S, x => -x[k]);
    ['v', 'w', 'l'].forEach(k => assert.equal(max(k).fr, 'Nasso', k));
    assert.deepEqual([max('v').v, max('w').w, max('l').l], [176, 2266, 8632]);
    assert.deepEqual([min('v').fr, min('v').v], ['Vayélekh', 30]);
    assert.deepEqual([min('l').fr, min('l').l, min('w').w], ['Vézot Ha-Bérakha', 1995, 513]);
});

test('les livres et les chapitres', () => {
    const size = b => TEXT[b].chapters.reduce((n, c) => n + c.length, 0);
    assert.deepEqual(TORAH.map(size), [1533, 1210, 859, 1288, 956]);
    assert.equal(best(BOOKS, size), 'psaumes');
    assert.equal(size('psaumes'), 2527);
    const sum = (b, f) => TEXT[b].chapters.reduce((n, c) => n + c.reduce((m, v) => m + f(words(v)), 0), 0);
    const nWords = b => sum(b, w => w.length), nLetters = b => sum(b, w => w.join('').length);
    assert.deepEqual([best(BOOKS, nWords), nWords('rois')], ['rois', 25426]);
    assert.deepEqual([best(BOOKS, nLetters), nLetters('chroniques')], ['chroniques', 99495]);
    assert.deepEqual([best(BOOKS, b => -size(b)), size('ruth'), best(BOOKS, b => -nLetters(b))], ['ruth', 85, 'ruth']);
    const first = TEXT.douze.parts.findIndex(p => p.fr === 'Abdias');
    assert.equal(at('obadiah').c, TEXT.douze.parts[first].first + 1);
    assert.equal(TEXT.douze.chapters[at('obadiah').c - 1].length, 21);
    const chapters = BOOKS.flatMap(b => TEXT[b].chapters.map((c, i) => ({ b, c: i + 1, n: c.length })));
    assert.deepEqual(best(chapters, x => x.n), { b: 'psaumes', c: 119, n: 176 });
    assert.deepEqual(best(chapters, x => -x.n), { b: 'psaumes', c: 117, n: 2 });
    assert.deepEqual(best(chapters.filter(x => TORAH.includes(x.b)), x => x.n), { b: 'nombres', c: 7, n: 89 });
});

test('les versets et les mots les plus longs et les plus courts', () => {
    const same = (a, x) => assert.deepEqual([a.book, a.c, a.v], [x.b, x.c, x.v]);
    same(at('esther89'), best(ALL, x => x.w.length));
    assert.equal(verse(at('esther89')).w.length, 43);
    assert.equal(verse(at('t-long-verse')).w.length, Math.max(...IN_TORAH.map(x => x.w.length)));
    assert.equal(letters(verse(at('adam'))), Math.min(...ALL.map(letters)));
    assert.equal(letters(verse(at('t-short-verse'))), Math.min(...IN_TORAH.map(letters)));
    const longest = list => list.reduce((m, x) => x.w.reduce((n, w) => Math.max(n, w.length), m), 0);
    assert.equal(longest(ALL), 11);
    assert.equal(longest(IN_TORAH), 10);
    const holders = ALL.filter(x => x.w.some(w => w.length === 11)).map(x => x.b + ' ' + x.c + ':' + x.v).sort();
    assert.deepEqual(['ahashdarpenim', 'vekhaalilotekhem', 'ouvetoavoteihen'].map(id => at(id).book + ' ' + at(id).c + ':' + at(id).v).sort(), holders);
});

test('le branchement : l\'écran, les scripts, l\'outil et la carte de l\'Explorer', () => {
    const html = read('index.html');
    assert.match(html, /id="screen-tool-records"/);
    assert.ok(html.indexOf('js/recordsCore.js') > 0 && html.indexOf('js/app/records.js') > html.indexOf('js/recordsCore.js'));
    assert.match(read('js/app/tools.js'), /records: \(\) => toolRecordsInit\(\)/);
    assert.match(read('js/app/home.js'), /as: 'mini', ids: \[[^\]]*'records'/);
    assert.doesNotMatch(read('js/app/records.js') + read('js/recordsCore.js'), /innerHTML/);
});

test('records : les dix plus longues vies sont toutes là, dans l\'ordre', () => {
    const R2 = require('../js/recordsCore.js');
    const ages = R2.tab('people').groups.find(g => g.id === 'age').rows.map(r => parseInt(r.value, 10));
    assert.deepStrictEqual(ages, [969, 962, 950, 930, 912, 910, 905, 895, 777, 600]);
});
