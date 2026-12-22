// L'écran Téhilim montre le mot lu (qere), jamais les signes de la source (js/app/tehilim.js, tehilimQere).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

test('Téhilim : aucun crochet ni # dans les 150 psaumes, et le mot lu remplace le mot écrit', () => {
    const src = fs.readFileSync(path.join(ROOT, 'js/app/tehilim.js'), 'utf8');
    const body = src.match(/function tehilimQere\(verse\) \{[\s\S]*?\n\}/)[0];
    const qere = new Function(body + ' return tehilimQere;')();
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
