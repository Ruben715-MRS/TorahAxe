// Code de transfert : une sauvegarde en une ligne de texte (« TAX1-… »), à copier, partager ou lire en QR code pour passer d'un appareil à l'autre.
// Pur : testable sous `npm test`. Le code encode  [drapeau][contenu][CRC32]  en base64url :
//   drapeau 0 = JSON en UTF-8 brut ; drapeau 1 = JSON compressé (deflate brut) ; le CRC32 (4 octets) détecte une faute de frappe ou un code coupé.
// La compression elle-même (asynchrone, navigateur) est dans js/app/transfer.js.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TransferCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    var PREFIX = 'TAX1-';
    var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    var MAX_CODE = 3 * 1024 * 1024;     // un code plus long n'est pas une sauvegarde de l'application
    var RAW = 0, DEFLATE = 1;

    var table = null;
    function crc32(bytes) {
        if (!table) {
            table = new Uint32Array(256);
            for (var n = 0; n < 256; n++) {
                var c = n;
                for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
                table[n] = c >>> 0;
            }
        }
        var crc = 0xFFFFFFFF;
        for (var i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    function toBase64Url(bytes) {
        var out = '';
        for (var i = 0; i < bytes.length; i += 3) {
            var n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
            out += ALPHABET[(n >>> 18) & 63] + ALPHABET[(n >>> 12) & 63];
            if (i + 1 < bytes.length) out += ALPHABET[(n >>> 6) & 63];
            if (i + 2 < bytes.length) out += ALPHABET[n & 63];
        }
        return out;
    }

    // Renvoie un Uint8Array, ou null si le texte contient un caractère étranger ou a une longueur impossible.
    function fromBase64Url(text) {
        if (text.length % 4 === 1) return null;
        var bytes = new Uint8Array(Math.floor(text.length * 3 / 4));
        var acc = 0, bits = 0, o = 0;
        for (var i = 0; i < text.length; i++) {
            var v = ALPHABET.indexOf(text[i]);
            if (v < 0) return null;
            acc = (acc << 6) | v; bits += 6;
            if (bits >= 8) { bits -= 8; bytes[o++] = (acc >>> bits) & 0xFF; acc &= (1 << bits) - 1; }
        }
        return bytes;
    }

    // `flag` : RAW ou DEFLATE ; `body` : Uint8Array. Renvoie le code complet.
    function frame(flag, body) {
        var bytes = new Uint8Array(body.length + 5);
        bytes[0] = flag;
        bytes.set(body, 1);
        var crc = crc32(bytes.subarray(0, body.length + 1));
        bytes[body.length + 1] = crc >>> 24; bytes[body.length + 2] = (crc >>> 16) & 0xFF; bytes[body.length + 3] = (crc >>> 8) & 0xFF; bytes[body.length + 4] = crc & 0xFF;
        return PREFIX + toBase64Url(bytes);
    }

    // Vérifie un code (sans préfixe) : { ok: true, flag, body } ou null s'il est incomplet, abîmé ou trop court.
    function check(b64) {
        var bytes = fromBase64Url(b64);
        if (!bytes || bytes.length < 5) return null;
        var n = bytes.length - 4;
        var crc = ((bytes[n] << 24) | (bytes[n + 1] << 16) | (bytes[n + 2] << 8) | bytes[n + 3]) >>> 0;
        if (crc32(bytes.subarray(0, n)) !== crc) return null;
        return { ok: true, flag: bytes[0], body: bytes.slice(1, n) };
    }

    // `text` : ce que l'utilisateur a collé. Le code peut être entouré de texte, coupé en lignes ou en groupes ;
    // les mots qui le suivent (« Merci ! ») sont écartés d'après le CRC. { ok: true, flag, body } ou { ok: false, error }.
    function unframe(text) {
        var bad = { ok: false, error: 'Ce texte ne contient pas de code de transfert TorahAxe.' };
        if (typeof text !== 'string') return bad;
        var at = text.indexOf(PREFIX);
        if (at < 0) return bad;
        var tokens = [];
        var parts = text.slice(at + PREFIX.length).split(/[\s\u00A0\u200B]+/);
        for (var i = 0; i < parts.length; i++) {
            if (!parts[i]) continue;
            var m = /^[A-Za-z0-9_-]+/.exec(parts[i]);
            if (!m) break;
            tokens.push(m[0]);
            if (m[0].length !== parts[i].length) break;     // ponctuation collée au dernier groupe : le code s'arrête là
        }
        if (!tokens.length) return bad;
        var total = 0;
        tokens.forEach(function (t) { total += t.length; });
        if (total > MAX_CODE) return { ok: false, error: 'Ce code est trop long pour être une sauvegarde TorahAxe.' };
        for (var drop = 0; drop < Math.min(tokens.length, 50); drop++) {
            var r = check(tokens.slice(0, tokens.length - drop).join(''));
            if (!r) continue;
            if (r.flag !== RAW && r.flag !== DEFLATE) return { ok: false, error: 'Code créé par une version plus récente de TorahAxe : mettez l\'application à jour.' };
            return r;
        }
        return { ok: false, error: 'Code incomplet ou abîmé : copiez-le de nouveau en entier.' };
    }

    return { PREFIX: PREFIX, RAW: RAW, DEFLATE: DEFLATE, crc32: crc32, toBase64Url: toBase64Url, fromBase64Url: fromBase64Url, frame: frame, unframe: unframe };
}));
