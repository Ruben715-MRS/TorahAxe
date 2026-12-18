// Code de transfert (Réglages › Mes données) : fabrique et lit le code d'une sauvegarde, sans serveur ni compte.
// Le format (base64url + CRC32) est dans js/transferCore.js ; ici la compression du navigateur (CompressionStream), qui est asynchrone.
const TR_MAX_BYTES = 5 * 1024 * 1024;   // une sauvegarde décompressée plus grosse n'est pas la nôtre
// Longueur au-delà de laquelle le QR code serait trop dense pour être lu sur un écran de téléphone : on ne l'affiche plus.
const TR_QR_MAX_CHARS = 700;

// Fait passer `bytes` dans un CompressionStream / DecompressionStream et renvoie le résultat (Uint8Array), en s'arrêtant au-delà de TR_MAX_BYTES.
async function trPipe(bytes, stream) {
    const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const parts = [];
    let total = 0;
    for (;;) {
        const r = await reader.read();
        if (r.done) break;
        total += r.value.length;
        if (total > TR_MAX_BYTES) { reader.cancel(); throw new Error('trop volumineux'); }
        parts.push(r.value);
    }
    const out = new Uint8Array(total);
    let at = 0;
    parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
}

// Renvoie le code (texte) de la sauvegarde `entries` (paires clé → texte du stockage).
async function trMakeCode(entries) {
    const bytes = new TextEncoder().encode(JSON.stringify(DataCore.buildExport(entries)));
    if (typeof CompressionStream === 'function') {
        try { return TransferCore.frame(TransferCore.DEFLATE, await trPipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* on retombe sur le texte brut */ }
    }
    return TransferCore.frame(TransferCore.RAW, bytes);
}

// Lit un texte collé : { ok: true, data, date } ou { ok: false, error }.
async function trReadCode(text) {
    const f = TransferCore.unframe(text);
    if (!f.ok) return f;
    let bytes = f.body;
    if (f.flag === TransferCore.DEFLATE) {
        if (typeof DecompressionStream !== 'function') return { ok: false, error: 'Cet appareil ne sait pas lire ce code : mettez son navigateur ou son système à jour.' };
        try { bytes = await trPipe(bytes, new DecompressionStream('deflate-raw')); } catch (e) { return { ok: false, error: 'Code incomplet ou abîmé : copiez-le de nouveau en entier.' }; }
    }
    return DataCore.parseImport(new TextDecoder().decode(bytes));
}

// Le message partagé : le code est entouré d'une explication, que TransferCore.unframe sait ignorer au collage.
function trShareText(code) {
    return 'Sauvegarde TorahAxe. Sur l\'autre appareil : Réglages › Mes données › Recevoir un code, puis collez ce code.\n\n' + code;
}

// QR code du code, en SVG ; null s'il serait trop dense pour être lu à l'écran.
function trQrSvg(code) {
    if (code.length > TR_QR_MAX_CHARS) return null;
    const qr = QrCore.encode(code);
    return qr ? QrCore.toSvg(qr, 'QR code de la sauvegarde') : null;
}
