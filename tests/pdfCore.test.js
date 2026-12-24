const test = require('node:test');
const assert = require('node:assert');
const PDF = require('../js/pdfCore.js');

const doc = (n, text) => ({ title: 'Talmud Berakhot', lines: ['Du 4 janvier au 3 mars.'], sections: [{ title: 'Janvier 2027', rows: Array.from({ length: n }, (_, i) => ({ left: 'lun. ' + (i + 1), text: text || '2a → 2b' })) }] });

test('clean : accents, œ et guillemets gardés, flèche remplacée, hébreu retiré', () => {
    assert.strictEqual(PDF.clean('Œuvre « été » · § 5 → 6 שלום'), 'Œuvre « été » · § 5 – 6');
    assert.strictEqual(PDF.clean('Ḥafets\u202Fx'), 'Hafets\u00A0x');
});

test('wrap : aucune ligne plus large que la place, aucun mot perdu', () => {
    const text = 'Première partie · chapitre 12, § 5 à 9 et la suite du passage';
    const lines = PDF.wrap(text, 10, false, 90);
    assert.ok(lines.length > 1 && lines.every(l => PDF.width(l, 10, false) <= 90));
    assert.strictEqual(lines.join(' '), text);
    assert.ok(PDF.wrap('x'.repeat(80), 10, false, 90).every(l => PDF.width(l, 10, false) <= 90));
});

test('layout : toutes les lignes sont dessinées une fois, dans la page', () => {
    [1, 40, 400].forEach(n => ['2a → 2b', 'Un passage au nom très long '.repeat(5)].forEach(text => {
        const pages = PDF.layout(doc(n, text));
        assert.strictEqual(pages.join('').split(' re S').length - 1, n);
        pages.join('').match(/[\d.-]+ [\d.-]+ Td/g).forEach(p => {
            const [x, y] = p.split(' ').map(Number);
            assert.ok(x >= 42 && x < 553 && y >= 20 && y < 842, p);
        });
    }));
});

test('build : un PDF dont la table des objets pointe juste, avec les longueurs exactes', () => {
    const s = Buffer.from(PDF.build(doc(300))).toString('latin1');
    assert.ok(s.startsWith('%PDF-1.4') && s.endsWith('%%EOF\n'));
    const xref = Number(/startxref\n(\d+)/.exec(s)[1]);
    assert.strictEqual(s.slice(xref, xref + 4), 'xref');
    s.slice(xref).match(/\d{10} 00000 n/g).forEach((l, i) => assert.ok(s.startsWith((i + 1) + ' 0 obj', Number(l.slice(0, 10)))));
    for (const m of s.matchAll(/\/Length (\d+) >>\nstream\n/g)) assert.ok(s.startsWith('endstream', m.index + m[0].length + Number(m[1])));
});

test('une parenthèse ou une barre oblique dans un titre ne casse pas le fichier', () => {
    assert.ok(PDF.layout({ title: 'A (b) \\', sections: [] })[0].includes('(A \\(b\\) \\\\)'));
});
