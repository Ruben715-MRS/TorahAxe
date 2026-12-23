// Les contenus de TorahAxe traduits dans data/en/ (résumés de chapitre, hilloulot, lectures spéciales) et les listes courtes de ui/en.js : même forme que le français,
// mêmes nombres dans les résumés, rien d'oublié. Un texte français modifié ou ajouté doit l'être aussi en anglais (docs/langues.md).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const I = require('../scripts/i18n_textes.js');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
// Les notes pour le développeur ne partent pas dans la traduction.
const HIDDEN = ['_note', 'check', 'source'];
const TEXTS = ['fr', 'short', 'bio', 'notes', 'lab', 'label', 'torahText', 'maftirText'];

function pairs(fr, en, where, out, key) {
    if (fr && typeof fr === 'object') {
        assert.strictEqual(Array.isArray(en), Array.isArray(fr), where);
        const keys = Object.keys(fr).filter(k => !HIDDEN.includes(k));
        assert.deepStrictEqual(Object.keys(en), keys, where);
        keys.forEach(k => pairs(fr[k], en[k], where + '/' + k, out, Array.isArray(fr) ? key : k));
    } else out.push({ fr, en, where, key });
    return out;
}
const digits = s => (s.replace(/(\d)[.,](\d)/g, '$1$2').match(/\d+/g) || []).sort().join();

test('résumés de chapitre : tous traduits, avec les mêmes nombres', () => {
    const files = fs.readdirSync(path.join(ROOT, 'data/tanakh')).filter(f => /^resume-/.test(f)).map(f => 'tanakh/' + f).concat('michna/resume.json', 'talmud/resume.json');
    let n = 0;
    files.forEach(f => pairs(read(f), read('en/' + f), f, []).forEach(p => {
        if (typeof p.fr !== 'string' || p.key === 'id') { assert.deepStrictEqual(p.en, p.fr, p.where); return; }
        n++;
        assert.ok(p.en.trim() && p.en !== p.fr, p.where);
        assert.ok(!/[«»\u00a0\u202f]/.test(p.en), p.where);
        assert.strictEqual(digits(p.en), digits(p.fr), p.where);
    }));
    assert.ok(n > 1900, String(n));
});

test('hilloulot et lectures spéciales : seuls les textes changent', () => {
    ['hilloulot/hilloulot.json', 'torah/special-readings.json'].forEach(f => pairs(read(f), read('en/' + f), f, []).forEach(p => {
        if (!TEXTS.includes(p.key)) { assert.deepStrictEqual(p.en, p.fr, p.where); return; }
        assert.ok(p.en && !/[«»\u00a0éèêàçùœ]/.test(p.en), p.where + ' : ' + p.en);
    }));
});

// Les repères du Talmud : traduits traité par traité, donc seuls les traités présents sont exigés. Clé : le `from` français.
// Nombres écrits autrement qu'en français et qui sont justes (nombre en lettres, siècle, erreur corrigée) : « traité from » → nombres attendus en anglais.
const SUGYA_DIGITS = {};

test('repères du Talmud : un titre anglais par titre français, mêmes nombres', () => {
    const fr = read('talmud/sugyot.json').tractates, en = read('en/talmud/sugyot.json').tractates;
    assert.ok(Object.keys(en).length > 0);
    Object.keys(en).forEach(id => {
        assert.deepStrictEqual(Object.keys(en[id]), fr[id].map(x => x.from), id);
        fr[id].forEach(x => {
            const s = en[id][x.from], where = id + ' ' + x.from;
            assert.ok(typeof s === 'string' && s.trim() === s && s && s !== x.title, where);
            assert.ok(s.length <= 260, where);
            assert.ok(/[.?!…][”’)]*$/.test(s), where + ' : ponctuation finale');
            assert.strictEqual((s.match(/“/g) || []).length, (s.match(/”/g) || []).length, where);
            assert.strictEqual((s.match(/‘/g) || []).length, (s.match(/(?<![A-Za-z])’|’(?![A-Za-z])/g) || []).length, where);
            assert.ok(!/["«»\u00a0\u202fàâçéèêëîïôöùûüœ]/i.test(s), where + ' : ' + s);
            assert.strictEqual(digits(s), SUGYA_DIGITS[where] === undefined ? digits(x.title) : SUGYA_DIGITS[where], where);
        });
    });
});

test('tombeaux : un nom et une présentation par personne', () => {
    const names = read('en/kevarim/names.json');
    assert.deepStrictEqual(Object.keys(names), read('kevarim/kevarim.json').entries.map(e => e.id));
    Object.keys(names).forEach(id => assert.ok(names[id].length === 2 && names[id].every(s => s && !/[«»\u00a0]/.test(s)), id));
});

test('citations : toutes traduites, une référence par source', () => {
    const en = read('en/citations.json'), fr = read('citations.json').citations;
    assert.deepStrictEqual(Object.keys(en), fr.map(c => c.id));
    const verse = s => (s.match(/\d+[ab]?/g) || []).join();
    fr.forEach(c => {
        const x = en[c.id];
        assert.strictEqual(x.refs.length, c.sources.length, c.id);
        x.refs.forEach((r, i) => assert.strictEqual(verse(r), verse(c.sources[i].ref), c.id));
        assert.ok(x.themes.length && x.themes.length <= c.themes.length, c.id);
        [x.fr, x.auteur, x.epoque, x.contexte, x.explication, ...x.themes, ...x.refs].forEach(s => {
            assert.ok(typeof s === 'string' && s.trim() && !/[«»\u00a0éèêàçùœ]/.test(s), c.id + ' : ' + s);
            assert.strictEqual((s.match(/“/g) || []).length, (s.match(/”/g) || []).length, c.id);
        });
        assert.ok(x.fr !== c.fr && x.contexte !== c.contexte && x.explication !== c.explication, c.id);
    });
});

test('613 commandements et intentions des Téhilim : autant de lignes qu\'en français', () => {
    const lists = I.loadPack('en').lists, C = require('../js/commandments613Data.js'), T = require('../js/tehilimIntentionsData.js');
    assert.strictEqual(lists.mitsvotPositives.length, C.POSITIVE.length);
    assert.strictEqual(lists.mitsvotNegatives.length, C.NEGATIVE.length);
    assert.ok(lists.mitsvotNegatives.every(s => /^(Not|Never|For|That) /.test(s)));
    assert.ok(lists.mitsvotPositives.every(s => /^(To|For|That) /.test(s)));
    assert.deepStrictEqual(lists.tehilimIntentions.map(s => s.split('|').length), T.LINES.map(s => s.split('|').length));
});

test('lectures spéciales : les références dans une autre langue, puis de nouveau en français', () => {
    const S = require('../js/specialReadingsCore.js'), names = I.loadPack('en').names;
    const lists = read('torah/special-readings.json').items.filter(i => i.haftara && i.haftara.length).map(i => i.haftara);
    const before = lists.map(l => S.haftaraLabel(l));
    S.translate(names, '; ', n => 'n' + n);
    try {
        assert.strictEqual(S.haftaraLabel(['Samuel I 1:1-2:10', 'Isaïe 66:1-24']), 'I Samuel 1:1-2:10; Isaiah 66:1-24');
        assert.strictEqual(S.rangesLabel([[2, 32, 11, 32, 14], [2, 34, 1, 34, 10]]), 'Exodus 32:11-14; 34:1-10');
        assert.strictEqual(S.aliyahName(4), 'n4');
        lists.forEach(l => assert.ok(!/[éèïü]|Rois|Jonas|Habakkouk/.test(S.haftaraLabel(l)), S.haftaraLabel(l)));
    } finally { S.translate(); }
    assert.deepStrictEqual(lists.map(l => S.haftaraLabel(l)), before);
    assert.strictEqual(S.aliyahName(4), '4e');
});

test('nom court d\'une hilloula, en anglais aussi', () => {
    const short = require('../js/hilloulotCore.js').shortName;
    assert.strictEqual(short('Rabbi Shlomo Yitzchaki (Rashi)'), 'Rashi');
    assert.strictEqual(short('Rabbi Yisrael Abuchatzeira (the Baba Sali)'), 'Baba Sali');
    assert.strictEqual(short('Rabbi Yosef Karo (the Mechaber)'), 'Rabbi Yosef Karo');
});
