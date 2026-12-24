// Les textes anglais (data/en/, scripts/build_english.js) : même découpage que l'hébreu, texte par texte, et rien qui ne soit pas du texte.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const B = require('../scripts/build_english.js'), T = require('../js/talmudCore.js');
const DATA = path.join(__dirname, '..', 'data');
const read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const shape = rows => rows.map(r => r.length);
const names = dir => fs.readdirSync(path.join(DATA, 'en', dir)).filter(f => f.endsWith('.json') && !/^(resume|laaz|sugyot)/.test(f));   // les résumés et les repères : tests/englishContents.test.js

test('Tanakh : les 24 livres, un verset anglais par verset hébreu', () => {
    Object.keys(B.TANAKH).forEach(id => {
        const en = read('en/tanakh/' + id + '.json');
        assert.deepStrictEqual(shape(en.chapters), shape(read('tanakh/' + id + '.json').chapters), id);
        assert.ok(en.chapters.every(c => c.every(Boolean)), id + ' : verset vide');
        assert.strictEqual(en.by, 'jps');
    });
});
test('Rachi sur la Torah : un commentaire anglais au plus par commentaire hébreu', () => {
    let empty = 0;
    Object.keys(B.TORAH).forEach(id => {
        const he = read('tanakh/rashi-' + id + '.json').chapters, en = read('en/tanakh/rashi-' + id + '.json').chapters;
        assert.deepStrictEqual(en.map(shape), he.map(shape), id);
        empty += en.flat(2).filter(x => !x).length;
    });
    assert.ok(empty <= 20, empty + ' commentaires sans anglais');
});
test('Michna : les 63 traités, au complet', () => {
    assert.strictEqual(names('michna').length, 63);
    names('michna').forEach(f => {
        const en = read('en/michna/' + f);
        assert.deepStrictEqual(shape(en.chapters), shape(read('michna/' + f).chapters), f);
        assert.ok(en.chapters.every(c => c.every(x => x && !/[<>]/.test(x))), f);
    });
});
test('Talmud : les 37 traités ; seul le Hadran d\'une fin de chapitre reste sans anglais ; balises équilibrées', () => {
    assert.strictEqual(names('talmud').length, 37);
    names('talmud').forEach(f => {
        const en = read('en/talmud/' + f), he = read('talmud/' + f);
        assert.deepStrictEqual(shape(en.pages), shape(he.pages), f);
        en.pages.forEach((p, i) => p.forEach((s, k) => {
            if (!s) { assert.match(T.stripMarks(he.pages[i][k]), /^<b>הדרן עלי?ך/, f + ' ' + i + ':' + k); return; }
            const open = [];
            (s.match(/<[^>]*>/g) || []).forEach(tag => { assert.match(tag, /^<\/?(b|i|small)>$/, f); if (tag[1] === '/') assert.strictEqual(open.pop(), tag.slice(2, -1), f + ' ' + i + ':' + k); else open.push(tag.slice(1, -1)); });
            assert.strictEqual(open.length, 0, f + ' ' + i + ':' + k);
        }));
    });
});
test('clean : notes, images et liens retirés, balises refermées', () => {
    assert.strictEqual(B.clean('<strong>A</strong><sup>1</sup><i class="footnote">note <b>x</b></i> b <a href="#">c</a><img src="x"> &amp; <em>d'), '<b>A</b> b c & <i>d</i>');
});
test('alignRashi : un commentaire décalé retrouve son mot hébreu', () => {
    assert.deepStrictEqual(B.alignRashi(['<b>וישרצו.</b> א'], ['', 'וישרצו AND THEY']).row, ['וישרצו AND THEY']);
    assert.deepStrictEqual(B.alignRashi(['<b>חדל.</b> א', '<b>חמאה.</b> ב'], ['', 'חמאה is butter']).row, ['', 'חמאה is butter']);
});
