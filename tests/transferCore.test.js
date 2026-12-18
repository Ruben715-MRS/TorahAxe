const test = require('node:test');
const assert = require('node:assert');
const zlib = require('node:zlib');
const T = require('../js/transferCore.js');
const D = require('../js/dataCore.js');

const sample = () => new TextEncoder().encode(JSON.stringify(D.buildExport({ a: '1', b: 'é — ״', c: '{"x":[1,2,3]}' }, 0)));

test('code : aller-retour sans compression, pour toutes les longueurs (padding base64)', () => {
    for (let n = 0; n < 40; n++) {
        const body = Uint8Array.from({ length: n }, (_, i) => (i * 37 + 11) & 255);
        const r = T.unframe(T.frame(T.RAW, body));
        assert.strictEqual(r.ok, true);
        assert.strictEqual(r.flag, T.RAW);
        assert.deepStrictEqual(Array.from(r.body), Array.from(body));
    }
});

test('code : lit une sauvegarde compressée en deflate brut (ce que fait le navigateur)', () => {
    const json = sample();
    const r = T.unframe(T.frame(T.DEFLATE, zlib.deflateRawSync(json)));
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.flag, T.DEFLATE);
    const back = D.parseImport(Buffer.from(zlib.inflateRawSync(Buffer.from(r.body))).toString('utf8'));
    assert.deepStrictEqual(back.data, { a: '1', b: 'é — ״', c: '{"x":[1,2,3]}' });
});

test('code : alphabet sûr dans une URL, préfixe fixe', () => {
    const code = T.frame(T.RAW, Uint8Array.from([251, 255, 254, 250, 0, 1]));
    assert.match(code, /^TAX1-[A-Za-z0-9_-]+$/);
});

test('collage : espaces, retours à la ligne et texte autour sont ignorés', () => {
    const body = sample();
    const code = T.frame(T.RAW, body);
    const spaced = code.replace(/(.{20})/g, '$1\n  ');
    const wrapped = 'Voici ma sauvegarde :\n\n' + spaced + '\n\nMerci !';
    [code, spaced, wrapped, '  ' + code + '  '].forEach(txt => {
        const r = T.unframe(txt);
        assert.strictEqual(r.ok, true);
        assert.deepStrictEqual(Array.from(r.body), Array.from(body));
    });
});

test('collage : un code coupé, modifié ou étranger est refusé avec un message clair', () => {
    const code = T.frame(T.RAW, sample());
    const flipped = code.slice(0, 20) + (code[20] === 'A' ? 'B' : 'A') + code.slice(21);
    [code.slice(0, code.length - 6), code.slice(0, 12), flipped, 'TAX1-', 'TAX1-é', 'rien', '', null, 42].forEach(txt => {
        const r = T.unframe(txt);
        assert.strictEqual(r.ok, false, String(txt));
        assert.ok(typeof r.error === 'string' && r.error.length > 10);
    });
});

test('collage : un drapeau inconnu (version plus récente) invite à mettre à jour', () => {
    const r = T.unframe(T.frame(9, Uint8Array.from([1, 2, 3])));
    assert.strictEqual(r.ok, false);
    assert.match(r.error, /mettez l'application à jour/);
});

test('crc32 : valeur de référence', () => {
    assert.strictEqual(T.crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
});

test('parseImport : renvoie aussi la date de la sauvegarde', () => {
    const r = D.parseImport(JSON.stringify(D.buildExport({ a: '1' }, Date.UTC(2026, 11, 18))));
    assert.strictEqual(r.date, '2026-12-18T00:00:00.000Z');
});

test('scan : jsQR (embarqué) relit le QR code produit par QrCore, du plus court au plus dense affiché', () => {
    const Q = require('../js/qrCore.js');
    const jsQR = require('../assets/vendor/jsqr/jsQR.min.js');
    for (const n of [10, 150, 400, 700]) {
        const code = T.frame(T.RAW, Uint8Array.from({ length: Math.round((n - 5) * 3 / 4) - 5 }, (_, i) => (i * 131 + 7) & 255));
        const qr = Q.encode(code);
        const scale = 4, quiet = 4, dim = (qr.size + quiet * 2) * scale;
        const px = new Uint8ClampedArray(dim * dim * 4).fill(255);
        qr.modules.forEach((row, y) => row.forEach((dark, x) => {
            if (!dark) return;
            for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
                const o = (((y + quiet) * scale + dy) * dim + (x + quiet) * scale + dx) * 4;
                px[o] = px[o + 1] = px[o + 2] = 0;
            }
        }));
        const found = jsQR(px, dim, dim);
        assert.ok(found, 'longueur ' + code.length);
        assert.strictEqual(found.data, code);
        assert.strictEqual(T.unframe(found.data).ok, true);
    }
});
