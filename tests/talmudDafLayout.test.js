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
            const flow = read(FILES[s] + tractate + '.json').pages[page];
            const tokens = T.dafTokens(flow);
            const st = plan.streams[s];
            assert.strictEqual(st.n, tokens.length, s + ' : nombre de mots du plan et des textes');
            const lines = T.dafLines(st, tokens);
            assert.ok(lines, s + ' : lignes');
            let prev = 0;
            st.lines.forEach(l => { assert.ok(l[3] >= prev && l[3] <= st.n, s + ' : rangs de premier mot croissants'); prev = l[3]; assert.ok(l[2] > l[1], s + ' : ligne de largeur positive'); });
            assert.strictEqual(lines.reduce((n, l) => n + l.words.length, 0), st.n, s + ' : tous les mots sont placés');
        });
    });
});
