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
