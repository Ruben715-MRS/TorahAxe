// « Initiation au Talmud » : chaque passage demandé est bien sur la page, chaque étape a ses textes, et la page embarquée est celle du Talmud.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const F = require('../js/firstDafCore.js');
const T = require('../js/talmudCore.js');
const { build, OUT } = require('../scripts/firstDaf.js');
const { packOf } = require('../scripts/dataPacks.js');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const texts = JSON.parse(fs.readFileSync(path.join(root, 'ui/fr.json'), 'utf8')).firstdaf;
const toks = data.pages.map(F.tokens);

test('la page embarquée est à jour (sinon : node scripts/firstDaf.js) et reste dans l\'application', () => {
    assert.strictEqual(fs.readFileSync(OUT, 'utf8'), build());
    assert.strictEqual(packOf('premiere-page.json'), null);
});

test('le plan montre chaque mot une fois, dans l\'ordre : un mot de l\'écran = un mot du texte', () => {
    data.pages.forEach((p, i) => ['G', 'R', 'T'].forEach(s => {
        const list = T.dafTokens(p[s]), lines = T.dafLines(p.layout.streams[s], list, 0, list.length);
        assert.deepStrictEqual(lines.flatMap(l => l.words).map(w => w.t), toks[i][s].map(w => w.t));
    }));
});

test('chaque passage d\'une étape existe, et la cible est dans la vue', () => {
    F.STEPS.forEach(st => {
        ['view', 'lit', 'target', 'he'].filter(k => st[k]).forEach(k => assert.ok(F.range(toks[st.page], st[k]), st.id + ' : ' + k));
        const inside = st.target || st.lit;
        if (st.view && inside) {
            const v = F.range(toks[st.page], st.view), r = F.range(toks[st.page], inside);
            assert.ok(v.s === r.s && r.from >= v.from && r.to <= v.to, st.id);
        }
        if (st.kind === 'touch') assert.ok(st.target, st.id);
        if (st.kind === 'quiz') assert.ok(st.good >= 0 && st.good < st.choices, st.id);
    });
    assert.strictEqual(F.text(toks[0], F.STEPS.find(s => s.id === 'word').he), 'מֵאֵימָתַי');
});

test('chaque étape a tous ses textes', () => {
    F.STEPS.forEach(st => {
        const need = ['title', 'text'].concat(st.kind === 'touch' || st.kind === 'quiz' ? ['ask'] : [], st.he ? ['tr'] : []);
        for (let i = 1; i <= (st.choices || 0); i++) need.push('c' + i);
        need.forEach(k => assert.ok(texts[st.id + '_' + k], st.id + '_' + k));
    });
});

test('zone : la Michna s\'arrête à « גמ׳ » ; sur 2b, le centre est la Guémara', () => {
    const g = F.range(toks[0], { s: 'G', seg: [5, 5] }).from;
    assert.strictEqual(F.zone(toks[0], 0, 'G', g - 1), 'michna');
    assert.strictEqual(F.zone(toks[0], 0, 'G', g), 'guemara');
    assert.strictEqual(F.zone(toks[1], 1, 'G', 0), 'guemara');
    assert.strictEqual(F.zone(toks[0], 0, 'R', 0), 'rachi');
});

test('Rachi est bien à droite sur 2a et à gauche sur 2b, comme le dit le guide', () => {
    const mean = (p, s) => { const l = p.layout.streams[s].lines; return l.reduce((n, x) => n + x[1] + x[2], 0) / l.length; };
    assert.ok(mean(data.pages[0], 'R') > mean(data.pages[0], 'T'));
    assert.ok(mean(data.pages[1], 'R') < mean(data.pages[1], 'T'));
});

test('avancement : une valeur abîmée ramène au début', () => {
    assert.deepStrictEqual(F.normalize(null), { step: 0, done: false, seen: false });
    assert.deepStrictEqual(F.normalize({ step: 999, done: true }), { step: F.STEPS.length - 1, done: true, seen: false });
    assert.deepStrictEqual(F.normalize({ step: 'x', done: 1 }), { step: 0, done: false, seen: false });
});

test('le Talmud propose l\'initiation une seule fois, et pas à qui l\'a commencée', () => {
    assert.strictEqual(F.invites(F.normalize(null)), true);
    assert.strictEqual(F.invites(F.normalize({ seen: true })), false);
    assert.strictEqual(F.invites(F.normalize({ step: 4 })), false);
    assert.strictEqual(F.invites(F.normalize({ step: 0, done: true })), false);
});
