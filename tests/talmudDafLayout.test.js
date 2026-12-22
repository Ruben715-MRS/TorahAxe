const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const T = require('../js/talmudCore.js');

// Les plans de pages (data/talmud/daf/<traité>/<amoud>.json, scripts/talmud-daf/analyze_page.py) comptent les mots de NOS textes : si les textes changent, le plan doit être refait.
const DIR = path.resolve(__dirname, '..', 'data', 'talmud');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(DIR, rel), 'utf8'));
const index = read('index.json');
const FILES = { G: '', R: 'rashi-', T: 'tosafot-' };

const plans = [];
const dafDir = path.join(DIR, 'daf');
if (fs.existsSync(dafDir)) {
    fs.readdirSync(dafDir).forEach(tractate => {
        fs.readdirSync(path.join(dafDir, tractate)).filter(f => f.endsWith('.json')).forEach(f => plans.push([tractate, f.replace('.json', '')]));
    });
}

test('dafTokens : coupe aux espaces, sans voyelles, garde le gras', () => {
    const t = T.dafTokens(['<b>מֵאֵימָתַי</b> קוֹרִין, ', ['אֶת <b>שְׁמַע</b>']]);
    assert.deepStrictEqual(t.map(x => x.t), ['מאימתי', 'קורין,', 'את', 'שמע']);
    assert.deepStrictEqual(t.map(x => x.b), [true, false, false, true]);
});

test('dafLines : tranches dans l\'ordre de l\'imprimé (champ o)', () => {
    const ext = 'א ב ג ד ה ו ז ח'.split(' ').map(t => ({ t }));
    // amoud = 6 mots (indices 0..5) précédés de 2 mots ; l'imprimé lit 0..1, puis 4..5, puis 2..3
    const st = { n: 6, a: 0, e: 6, o: [[0, 2], [4, 6], [2, 4]], lines: [[10, 0, 100, 0, 1], [20, 0, 100, 3, 1]] };
    const lines = T.dafLines(st, ext, 2, 6);
    assert.deepStrictEqual(lines.map(l => l.words.map(w => w.t).join('')), ['גדז', 'חהו']);
    assert.strictEqual(T.dafLines(Object.assign({}, st, { o: [[0, 9]] }), ext, 2, 6), null, 'tranche hors des textes');
});

test('dafTokens : un mot dont seule une partie est en gras garde ses deux morceaux', () => {
    const t = T.dafTokens('<b>ד</b>בר');
    assert.strictEqual(t.length, 1);
    assert.deepStrictEqual(t[0].runs, [['ד', true], ['בר', false]]);
});

plans.forEach(([tractate, label]) => {
    test('plan de page ' + tractate + ' ' + label + ' : le nombre de mots et les lignes correspondent aux textes', () => {
        const plan = read('daf/' + tractate + '/' + label + '.json');
        const tr = T.find(index, tractate);
        const page = T.pageOf(tr, label);
        assert.ok(page >= 0, 'amoud inconnu');
        ['G', 'R', 'T'].forEach(s => {
            const pages = read(FILES[s] + tractate + '.json').pages;
            const tok = pg => (pg >= 0 && pages[pg]) ? T.dafTokens(pages[pg]) : [];
            const cur = tok(page), prev = tok(page - 1), next = tok(page + 1);
            const st = plan.streams[s];
            assert.strictEqual(st.n, cur.length, s + ' : nombre de mots du plan et des textes');
            const lines = T.dafLines(st, prev.concat(cur, next), prev.length, cur.length);
            assert.ok(lines, s + ' : lignes');
            let before = st.a;
            st.lines.forEach(l => { assert.ok(l[3] >= before, s + ' : rangs de premier mot croissants'); before = l[3]; assert.ok(l[2] > l[1], s + ' : ligne de largeur positive'); });
            assert.ok(st.e >= before, s + ' : fin de page après la dernière ligne');
            assert.strictEqual(lines.reduce((n, l) => n + l.words.length, 0), st.e - st.a, s + ' : tous les mots de la page sont placés');
            if (st.o) {
                // tranches dans l'ordre de l'imprimé : disjointes, et autant de mots que la page en place
                const seen = new Set();
                st.o.forEach(([x, y]) => { for (let w = x; w < y; w++) { assert.ok(!seen.has(w), s + ' : un mot dans deux tranches'); seen.add(w); } });
                assert.strictEqual(seen.size, st.e, s + ' : tranches et fin de page');
            }
        });
    });
});

test('dafFallback : une page sans plan ne répète pas ce que ses voisines montrent, et reprend ce qu\'elles lui laissent', () => {
    // sans voisine planifiée : tous ses mots
    assert.deepStrictEqual(T.dafFallback(5, null, null), [[0, 0, 5]]);
    // la voisine d'avant montre 2 mots de cette page (e = n + 2) ; celle d'après laisse ses 3 premiers mots (a = 3)
    assert.deepStrictEqual(T.dafFallback(5, { n: 4, a: 0, e: 6 }, { n: 7, a: 3, e: 7 }), [[0, 2, 5], [1, 0, 3]]);
    // la voisine d'avant s'arrête avant sa fin (e < n) ; celle d'après commence par la fin de cette page (a < 0)
    assert.deepStrictEqual(T.dafFallback(5, { n: 4, a: 0, e: 3 }, { n: 7, a: -2, e: 7 }), [[-1, 3, 4], [0, 0, 3]]);
    // tranches dans l'ordre de l'imprimé (champ o)
    assert.deepStrictEqual(T.dafFallback(5, { n: 4, o: [[2, 6], [0, 2]], e: 6 }, null), [[0, 2, 5]]);
});

test('dafSlice : les mots d\'une tranche, avec voyelles et gras, au même découpage que dafTokens', () => {
    const raw = ['<b>מֵאֵימָתַי</b> קוֹרִין אֶת <b>שְׁמַע</b>', 'בְּעַרְבִית'];
    assert.deepStrictEqual(T.dafSlice(raw, 1, 5), ['קוֹרִין אֶת <b>שְׁמַע</b>', 'בְּעַרְבִית']);
    assert.deepStrictEqual(T.dafSlice(raw, 1, 4), ['קוֹרִין אֶת <b>שְׁמַע</b>']);
    assert.deepStrictEqual(T.dafSlice(raw, 0, 1), ['<b>מֵאֵימָתַי</b>']);
    const all = T.dafTokens(raw);
    for (let a = 0; a <= all.length; a++) for (let b = a; b <= all.length; b++) {
        assert.deepStrictEqual(T.dafTokens(T.dafSlice(raw, a, b)).map(x => [x.t, x.b]), all.slice(a, b).map(x => [x.t, x.b]));
    }
});

// D'une page à l'autre : avec les plans livrés, chaque mot est affiché une fois et une seule (les pages sans plan suivant TalmudCore.dafFallback).
// Même contrôle que scripts/talmud-daf/check_coverage.py.
[...new Set(plans.map(p => p[0]))].forEach(tractate => {
    test('plans de ' + tractate + ' : chaque mot affiché une fois, d\'une page à l\'autre', () => {
        const tr = T.find(index, tractate);
        ['G', 'R', 'T'].forEach(s => {
            const pages = read(FILES[s] + tractate + '.json').pages;
            const n = pages.map(pg => T.dafTokens(pg || []).length);
            const ok = {};
            plans.filter(p => p[0] === tractate).forEach(([, label]) => {
                const plan = read('daf/' + tractate + '/' + label + '.json');
                ok[T.pageOf(tr, label)] = plan.streams[s];
            });
            const off = [0];
            n.forEach(x => off.push(off[off.length - 1] + x));
            const count = new Array(off[off.length - 1]).fill(0);
            const mark = g => { if (g >= 0 && g < count.length) count[g]++; };
            n.forEach((_, k) => {
                if (ok[k]) T.dafShown(ok[k]).forEach(w => mark(off[k] + w));
                else T.dafFallback(n[k], ok[k - 1] || null, ok[k + 1] || null).forEach(([d, a, e]) => { for (let w = a; w < e; w++) mark(off[k + d] + w); });
            });
            const bad = [];
            count.forEach((c, g) => { if (c !== 1) { const k = off.findIndex(o => o > g) - 1; bad.push(T.amoudLabel(tr.start, k) + ' mot ' + (g - off[k]) + ' ×' + c); } });
            assert.deepStrictEqual(bad.slice(0, 5), [], s + ' : ' + bad.length + ' mot(s) affiché(s) 0 ou 2 fois');
        });
    });
});

test('dafHeight : le blanc du bas de la page est au moins égal à celui du haut', () => {
    const line = (y, extra) => [y, 0, 100, 0].concat(extra || [1]);
    const page = (h, ...lines) => ({ w: 100, h, streams: { G: { p: 20, lines } } });
    assert.strictEqual(T.dafHeight(page(505, line(60), line(490))), 550);       // haut 50, bas 5 -> 50
    assert.strictEqual(T.dafHeight(page(900, line(60), line(490))), 900);       // déjà assez de blanc
    assert.strictEqual(T.dafHeight(page(505, line(80, [2, 100]), line(490))), 530);   // un cadre compte avec sa propre hauteur
    assert.strictEqual(T.dafHeight(page(505)), 505);
});
