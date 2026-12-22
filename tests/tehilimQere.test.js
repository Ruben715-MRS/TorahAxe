// L'écran Téhilim montre le mot lu (qere), jamais les signes de la source (js/app/tehilim.js, tehilimQere).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const TorahCore = require('../js/torahCore.js');

test('Téhilim : aucun crochet ni # dans les 150 psaumes, et le mot lu remplace le mot écrit', () => {
    const src = fs.readFileSync(path.join(ROOT, 'js/app/tehilim.js'), 'utf8');
    const body = src.match(/function tehilimQere\(verse\) \{[\s\S]*?\n\}/)[0];
    const qere = new Function('TorahCore', body + ' return tehilimQere;')(TorahCore);
    const book = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tanakh/psaumes.json'), 'utf8'));
    const bare = s => s.replace(/[\u0591-\u05C7]/g, m => (m === '\u05BE' ? m : ''));
    book.chapters.forEach((c, i) => c.forEach((v, j) => {
        const out = qere(v);
        assert.ok(!/[#[\]]/.test(out), (i + 1) + ':' + (j + 1) + ' ' + out);
        if (!/[#[\]]/.test(v)) assert.strictEqual(out, v);
    }));
    assert.ok(bare(qere(book.chapters[72][1])).includes('נטיו') && !bare(qere(book.chapters[72][1])).includes('נטוי'));
    assert.ok(bare(qere(book.chapters[104][27])).includes('את־דברו'));   // 105:28 : le mot relié reste
    assert.ok(!bare(qere(book.chapters[88][28])).includes('אשמור'));   // 89:29 : « écrit־[lu־] »
});

test('Tanakh : le mot écrit et le mot lu ne s\'affichent jamais ensemble, et les mots reliés restent', () => {
    const bare = s => s.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '');
    const verse = (book, c, v) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tanakh', book + '.json'), 'utf8')).chapters[c - 1][v - 1];
    const read = (...at) => bare(TorahCore.ketivText(verse(...at)).replace(/[{}]/g, ''));
    const written = (...at) => bare(TorahCore.kriText(verse(...at)));
    assert.ok(read('psaumes', 89, 29).includes(' אשמר־לו ') && !read('psaumes', 89, 29).includes('אשמור'));
    assert.ok(written('psaumes', 89, 29).includes('אשמור') && !written('psaumes', 89, 29).includes('אשמר'));
    assert.ok(read('isaie', 52, 5).includes(' מה־לי־פה '));          // deux mots écrits, deux mots lus
    assert.ok(read('chroniques', 9, 4).includes('בן־בני מן־בני־פרץ'));
    assert.ok(read('jeremie', 50, 29).includes('אל־יהי־לה'));         // un mot lu sans être écrit : les mots vocalisés restent
    assert.ok(read('psaumes', 105, 28).includes('את־דברו'));
});

test('Tikoun Haklali : les mots reliés à un qere sont là (Psaumes 77:1 et 105:28)', () => {
    const bare = n => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/siddur/tikoun-haklali-' + n + '.json'), 'utf8')).segments.join(' ').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '');
    assert.ok(bare(77).includes('על־ידותון'));
    assert.ok(bare(105).includes('ולא־מרו את־דברו'));
});
