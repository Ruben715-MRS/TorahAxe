// QR code : encodeur minimal (mode octets, correction d'erreur L, versions 1 à 40), sans dépendance. Pur : testable sous `npm test`.
// `QrCore.encode(texte)` renvoie { size, modules } (modules[y][x] vrai = module sombre) ou null si le texte dépasse la capacité (2953 octets).
// `QrCore.toSvg(qr)` renvoie le dessin en SVG (zone de silence de 4 modules comprise).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.QrCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // Niveau de correction L : octets de correction par bloc et nombre de blocs, par version (index 1 à 40).
    var ECC_PER_BLOCK = [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
    var NUM_BLOCKS = [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];
    var FORMAT_L = 1;

    function rawModules(ver) {
        var r = (16 * ver + 128) * ver + 64;
        if (ver >= 2) {
            var a = Math.floor(ver / 7) + 2;
            r -= (25 * a - 10) * a - 55;
            if (ver >= 7) r -= 36;
        }
        return r;
    }
    function dataCodewords(ver) { return Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver]; }

    function gfMul(x, y) {
        var z = 0;
        for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
        return z;
    }
    function rsDivisor(degree) {
        var result = [];
        for (var i = 0; i < degree - 1; i++) result.push(0);
        result.push(1);
        var root = 1;
        for (var d = 0; d < degree; d++) {
            for (var j = 0; j < result.length; j++) {
                result[j] = gfMul(result[j], root);
                if (j + 1 < result.length) result[j] ^= result[j + 1];
            }
            root = gfMul(root, 2);
        }
        return result;
    }
    function rsRemainder(data, divisor) {
        var result = divisor.map(function () { return 0; });
        data.forEach(function (b) {
            var factor = b ^ result.shift();
            result.push(0);
            divisor.forEach(function (coef, i) { result[i] ^= gfMul(coef, factor); });
        });
        return result;
    }

    function alignPositions(ver) {
        if (ver === 1) return [];
        var n = Math.floor(ver / 7) + 2;
        var step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
        var out = [6];
        for (var pos = ver * 4 + 10; out.length < n; pos -= step) out.splice(1, 0, pos);
        return out;
    }

    function bit(x, i) { return ((x >>> i) & 1) !== 0; }

    function interleave(data, ver) {
        var nb = NUM_BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver];
        var raw = Math.floor(rawModules(ver) / 8);
        var shortBlocks = nb - raw % nb, shortLen = Math.floor(raw / nb);
        var divisor = rsDivisor(eccLen);
        var blocks = [];
        for (var i = 0, k = 0; i < nb; i++) {
            var dat = data.slice(k, k + shortLen - eccLen + (i < shortBlocks ? 0 : 1));
            k += dat.length;
            var ecc = rsRemainder(dat, divisor);
            if (i < shortBlocks) dat.push(0);
            blocks.push(dat.concat(ecc));
        }
        var out = [];
        for (var c = 0; c < blocks[0].length; c++) {
            for (var j = 0; j < blocks.length; j++) {
                if (c !== shortLen - eccLen || j >= shortBlocks) out.push(blocks[j][c]);
            }
        }
        return out;
    }

    function penalty(m, size) {
        var p = 0, dark = 0;
        var finderA = '10111010000', finderB = '00001011101';
        function lineScore(get) {
            var s = 0, run = 1, prev = get(0), str = prev ? '1' : '0';
            for (var i = 1; i < size; i++) {
                var v = get(i);
                str += v ? '1' : '0';
                if (v === prev) { run++; } else { if (run >= 5) s += 3 + (run - 5); run = 1; prev = v; }
            }
            if (run >= 5) s += 3 + (run - 5);
            for (var at = str.indexOf(finderA); at >= 0; at = str.indexOf(finderA, at + 1)) s += 40;
            for (var at2 = str.indexOf(finderB); at2 >= 0; at2 = str.indexOf(finderB, at2 + 1)) s += 40;
            return s;
        }
        for (var y = 0; y < size; y++) {
            p += lineScore(function (x) { return m[y][x]; });
            p += lineScore(function (x) { return m[x][y]; });
            for (var x = 0; x < size; x++) {
                if (m[y][x]) dark++;
                if (x + 1 < size && y + 1 < size && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
            }
        }
        var total = size * size;
        p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
        return p;
    }

    function maskHit(mask, x, y) {
        switch (mask) {
            case 0: return (x + y) % 2 === 0;
            case 1: return y % 2 === 0;
            case 2: return x % 3 === 0;
            case 3: return (x + y) % 3 === 0;
            case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
            case 5: return x * y % 2 + x * y % 3 === 0;
            case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
            default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
        }
    }

    function encode(text) {
        var bytes = [];
        var s = String(text);
        for (var i = 0; i < s.length; i++) {
            var c = s.charCodeAt(i);
            if (c > 0x7F) return null;                  // le code de transfert est de l'ASCII pur
            bytes.push(c);
        }
        var ver = 1;
        for (; ver <= 40; ver++) {
            var ccBits = ver <= 9 ? 8 : 16;
            if (4 + ccBits + 8 * bytes.length <= dataCodewords(ver) * 8) break;
        }
        if (ver > 40) return null;

        // Flux de bits : mode octets, longueur, données, terminateur, remplissage.
        var bits = [];
        function put(val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1); }
        put(4, 4);
        put(bytes.length, ver <= 9 ? 8 : 16);
        bytes.forEach(function (b) { put(b, 8); });
        var cap = dataCodewords(ver) * 8;
        put(0, Math.min(4, cap - bits.length));
        put(0, (8 - bits.length % 8) % 8);
        for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
        var data = [];
        for (var k = 0; k < bits.length; k += 8) {
            var byte = 0;
            for (var q = 0; q < 8; q++) byte = (byte << 1) | bits[k + q];
            data.push(byte);
        }
        var all = interleave(data, ver);

        var size = ver * 4 + 17;
        var modules = [], fn = [];
        for (var y = 0; y < size; y++) { modules.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
        function setFn(x, y, dark) { modules[y][x] = dark; fn[y][x] = true; }

        for (var t = 0; t < size; t++) { setFn(6, t, t % 2 === 0); setFn(t, 6, t % 2 === 0); }
        function finder(cx, cy) {
            for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
                var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
                if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
            }
        }
        finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
        var ap = alignPositions(ver);
        ap.forEach(function (cy, iy) {
            ap.forEach(function (cx, ix) {
                if ((ix === 0 && iy === 0) || (ix === 0 && iy === ap.length - 1) || (ix === ap.length - 1 && iy === 0)) return;
                for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
            });
        });
        function formatBits(mask) {
            var d = (FORMAT_L << 3) | mask, rem = d;
            for (var r = 0; r < 10; r++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
            var fb = ((d << 10) | rem) ^ 0x5412;
            for (var a = 0; a <= 5; a++) setFn(8, a, bit(fb, a));
            setFn(8, 7, bit(fb, 6)); setFn(8, 8, bit(fb, 7)); setFn(7, 8, bit(fb, 8));
            for (var b = 9; b < 15; b++) setFn(14 - b, 8, bit(fb, b));
            for (var e = 0; e < 8; e++) setFn(size - 1 - e, 8, bit(fb, e));
            for (var f = 8; f < 15; f++) setFn(8, size - 15 + f, bit(fb, f));
            setFn(8, size - 8, true);
        }
        formatBits(0);
        if (ver >= 7) {
            var rem = ver;
            for (var r2 = 0; r2 < 12; r2++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
            var vb = (ver << 12) | rem;
            for (var v = 0; v < 18; v++) { var a2 = size - 11 + v % 3, b2 = Math.floor(v / 3); setFn(a2, b2, bit(vb, v)); setFn(b2, a2, bit(vb, v)); }
        }

        // Placement des octets en zigzag, par deux colonnes depuis la droite.
        var n = 0;
        for (var right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (var vert = 0; vert < size; vert++) {
                for (var j = 0; j < 2; j++) {
                    var x = right - j, upward = ((right + 1) & 2) === 0, yy = upward ? size - 1 - vert : vert;
                    if (!fn[yy][x] && n < all.length * 8) { modules[yy][x] = bit(all[n >>> 3], 7 - (n & 7)); n++; }
                }
            }
        }

        // Choix du masque au score de pénalité le plus bas.
        function applyMask(mask) {
            for (var yy2 = 0; yy2 < size; yy2++) for (var xx2 = 0; xx2 < size; xx2++) if (!fn[yy2][xx2] && maskHit(mask, xx2, yy2)) modules[yy2][xx2] = !modules[yy2][xx2];
        }
        var best = 0, bestScore = Infinity;
        for (var mask = 0; mask < 8; mask++) {
            applyMask(mask); formatBits(mask);
            var score = penalty(modules, size);
            if (score < bestScore) { best = mask; bestScore = score; }
            applyMask(mask);                            // le masque est son propre inverse
        }
        applyMask(best); formatBits(best);
        return { size: size, version: ver, mask: best, modules: modules };
    }

    function toSvg(qr, label) {
        var quiet = 4, dim = qr.size + quiet * 2, d = '';
        for (var y = 0; y < qr.size; y++) {
            var x = 0;
            while (x < qr.size) {
                if (!qr.modules[y][x]) { x++; continue; }
                var start = x;
                while (x < qr.size && qr.modules[y][x]) x++;
                d += 'M' + (start + quiet) + ' ' + (y + quiet) + 'h' + (x - start) + 'v1h-' + (x - start) + 'z';
            }
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim + '" shape-rendering="crispEdges" role="img" aria-label="' + (label || 'QR code') + '">' +
            '<rect width="' + dim + '" height="' + dim + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    }

    return { encode: encode, toSvg: toSvg };
}));
