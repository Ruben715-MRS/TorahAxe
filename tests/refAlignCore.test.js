'use strict';
// Les références des textes anglais se lisent avec les règles du français (js/refAlignCore.js), et le texte affiché ne change pas.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = require('../js/refAlignCore.js');
const C = require('../js/commandmentsCore.js');
const D = require('../js/dafRefsCore.js');
const pack = require('../scripts/i18n_textes.js').loadPack('en');
const align = R.build(pack.names, pack.refs, fr => !!(C.parseSources(fr + ' 1:1')[0].type || C.TRACTATE_IDS[fr]));
// Les morceaux lus en français, sous leur texte anglais.
function back(text, segs) {
    const a = align(text);
    let pos = 0;
    return segs(a.fr).map(s => { const from = pos; pos += s.text.length; return Object.assign({}, s, { text: text.slice(a.at(from), a.at(pos)) }); });
}

test('le Choulhan Aroukh en anglais : même siman, même séïf, texte anglais', () => {
    const text = "See Shulchan Arukh, Yoreh De'ah 249:3, 251:5 and Rema, Orach Chaim 565:5.";
    const out = back(text, C.parseChoulhan);
    assert.deepStrictEqual(out.filter(s => s.type).map(s => [s.text, s.part, s.siman, s.seif]), [
        ["Shulchan Arukh, Yoreh De'ah 249:3", 'yoreh-deah', 249, 3], ['251:5', 'yoreh-deah', 251, 5], ['Rema, Orach Chaim 565:5', 'orah-haim', 565, 5]]);
    assert.strictEqual(out.map(s => s.text).join(''), text);
});

test('les autres livres qui citent les mêmes parties restent du texte', () => {
    ["Igrot Moshe, Yoreh De'ah 17", 'Kaf HaChaim (Orach Chaim 670:6)', 'Tur, Orach Chaim 131', 'Shulchan Arukh HaRav 47:7'].forEach(text =>
        assert.deepStrictEqual(back(text, C.parseChoulhan).filter(s => s.type), [], text));
});

test('versets, Michna et Rambam en anglais', () => {
    const one = text => { const s = back(text, C.parseSources)[0]; assert.strictEqual(s.text, text); return s; };
    assert.deepStrictEqual([one('Deuteronomy 15:7-8').book, one('Deuteronomy 15:7-8').to], ['deuteronome', 8]);
    assert.strictEqual(one('Song of Songs 2:3').book, 'cantique');
    assert.strictEqual(one('2 Kings 4:1').chapter, 26);
    assert.strictEqual(one("Mishnah Ta'anit 4:6").source.id, 'taanit');
    assert.strictEqual(one('Rambam, Gifts to the Poor 10:2').type, 'rambam');
});

test('chaque livre et chaque traité, sous son nom anglais', () => {
    const missing = [];
    Object.keys(pack.names).forEach(fr => {
        if (C.parseSources(fr + ' 1:1')[0].type && !C.parseSources(align(pack.names[fr] + ' 1:1').fr)[0].type) missing.push(pack.names[fr]);
        if (D.find(fr + ' 2a').length && !D.find(align(pack.names[fr] + ' 2a').fr).length) missing.push(pack.names[fr] + ' 2a');
    });
    assert.deepStrictEqual(missing, []);
});

test('le texte anglais se retrouve à la lettre près, où qu’on le coupe', () => {
    Object.values(pack.phrases).filter(v => typeof v === 'string' && /\d/.test(v)).forEach(v => {
        const a = align(v), mid = Math.floor(a.fr.length / 2);
        assert.strictEqual(v.slice(a.at(0), a.at(mid)) + v.slice(a.at(mid), a.at(a.fr.length)), v);
        assert.strictEqual(a.at(a.fr.length), v.length);
    });
});

test('refAlignCore.js est chargé avant commandments.js', () => {
    const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    const a = html.indexOf('js/refAlignCore.js"');
    assert.ok(a > 0 && a < html.indexOf('js/app/commandments.js"'));
});
