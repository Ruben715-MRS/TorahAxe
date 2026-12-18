const test = require('node:test');
const assert = require('node:assert');
const Q = require('../js/qrCore.js');

test('QR : la taille suit la version et la capacité maximale est celle de la norme (2953 octets, niveau L)', () => {
    assert.strictEqual(Q.encode('a'.repeat(17)).version, 1);
    assert.strictEqual(Q.encode('a'.repeat(18)).version, 2);
    assert.strictEqual(Q.encode('a'.repeat(106)).version, 5);
    const big = Q.encode('a'.repeat(2953));
    assert.strictEqual(big.version, 40);
    assert.strictEqual(big.size, 177);
    assert.strictEqual(Q.encode('a'.repeat(2954)), null);
});

test('QR : les trois repères d\'angle et la bande de synchronisation sont en place', () => {
    const q = Q.encode('TAX1-test');
    const m = q.modules, n = q.size;
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => {
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
            const ring = Math.max(Math.abs(i - 3), Math.abs(j - 3));
            assert.strictEqual(m[y + j][x + i], ring !== 2, `repère ${x},${y} case ${i},${j}`);
        }
    });
    for (let i = 8; i < n - 8; i++) { assert.strictEqual(m[6][i], i % 2 === 0); assert.strictEqual(m[i][6], i % 2 === 0); }
    assert.strictEqual(m[n - 8][8], true);   // le module sombre fixe
});

test('QR : refuse le texte non ASCII, déterministe, SVG bien formé', () => {
    assert.strictEqual(Q.encode('é'), null);
    assert.deepStrictEqual(Q.encode('TAX1-abc').modules, Q.encode('TAX1-abc').modules);
    const svg = Q.toSvg(Q.encode('TAX1-abc'));
    assert.match(svg, /^<svg [^>]*viewBox="0 0 29 29"/);   // version 1 : 21 modules + 2 × 4 de silence
    assert.match(svg, /<\/svg>$/);
});
