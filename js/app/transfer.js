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
        if (typeof DecompressionStream !== 'function') return { ok: false, error: tx('Cet appareil ne sait pas lire ce code : mettez son navigateur ou son système à jour.') };
        try { bytes = await trPipe(bytes, new DecompressionStream('deflate-raw')); } catch (e) { return { ok: false, error: tx('Code incomplet ou abîmé : copiez-le de nouveau en entier.') }; }
    }
    return DataCore.parseImport(new TextDecoder().decode(bytes));
}

// Le message partagé : le code est entouré d'une explication, que TransferCore.unframe sait ignorer au collage.
function trShareText(code) {
    return tx('Sauvegarde TorahAxe. Sur l\'autre appareil : Réglages › Mes données › Recevoir un code, puis collez ce code.\n\n{code}', { code });
}

// QR code du code, en SVG ; null s'il serait trop dense pour être lu à l'écran.
function trQrSvg(code) {
    if (code.length > TR_QR_MAX_CHARS) return null;
    const qr = QrCore.encode(code);
    return qr ? QrCore.toSvg(qr, tx('QR code de la sauvegarde')) : null;
}

// --- Lecture d'un QR code par la caméra -------------------------------------------------------------------------------------------------------
// jsQR (assets/vendor/jsqr, licence Apache 2.0) n'est chargé qu'au moment du scan. L'image de la caméra reste sur l'appareil : elle n'est ni enregistrée ni envoyée.
let trScannerPromise = null;
function trLoadScanner() {
    if (typeof jsQR === 'function') return Promise.resolve(true);
    if (!trScannerPromise) {
        trScannerPromise = new Promise(function (resolve) {
            const js = document.createElement('script');
            js.src = 'assets/vendor/jsqr/jsQR.min.js';
            js.onload = function () { resolve(typeof jsQR === 'function'); };
            js.onerror = function () { trScannerPromise = null; resolve(false); };
            document.head.appendChild(js);
        });
    }
    return trScannerPromise;
}

function trCameraAvailable() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function';
}

function trCameraError(err) {
    const name = err && err.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') return tx('L\'accès à la caméra est refusé : autorisez-le dans les réglages de votre téléphone (Confidentialité › Caméra › TorahAxe), ou collez le code.');
    if (name === 'NotFoundError' || name === 'OverconstrainedError') return tx('Aucune caméra disponible sur cet appareil : collez le code.');
    return tx('La caméra n\'a pas pu s\'ouvrir : collez le code.');
}

// Ouvre la caméra arrière dans `video` et lit les images jusqu'à trouver un code de transfert valide.
// `onCode(texte)` est appelé une fois, caméra déjà fermée ; `onError(message)` si elle ne peut pas servir. Renvoie { stop }.
// La lecture s'arrête d'elle-même si `video` quitte la page (écran refermé).
function trScanStart(video, onCode, onError) {
    let stopped = false, stream = null, timer = 0;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    function stop() {
        stopped = true;
        clearTimeout(timer);
        if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
        try { video.pause(); } catch (e) { /* déjà arrêtée */ }
        video.srcObject = null;
    }
    function tick() {
        if (stopped) return;
        if (!video.isConnected) { stop(); return; }
        if (video.readyState >= 2 && video.videoWidth) {
            const scale = Math.min(1, 800 / video.videoWidth);
            const w = Math.round(video.videoWidth * scale), h = Math.round(video.videoHeight * scale);
            canvas.width = w; canvas.height = h;
            ctx.drawImage(video, 0, 0, w, h);
            const found = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
            if (found && found.data && TransferCore.unframe(found.data).ok) { stop(); onCode(found.data); return; }
        }
        timer = setTimeout(tick, 120);
    }
    const loading = trLoadScanner();
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }).then(function (s) {
        if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return null; }
        stream = s;
        video.srcObject = s;
        return video.play().catch(function () { /* la lecture démarre dès que possible */ }).then(function () { return loading; });
    }).then(function (ready) {
        if (stopped || ready === null) return;
        if (!ready) { stop(); onError(tx('Le lecteur de QR code n\'a pas pu se charger : collez le code.')); return; }
        tick();
    }, function (err) {
        if (stopped) return;
        stop();
        onError(trCameraError(err));
    });
    return { stop: stop };
}
