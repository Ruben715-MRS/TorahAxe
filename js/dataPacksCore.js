// =========================================================================
// === TORAHAXE — PACKS DE TEXTES (natif) : règles pures, sans DOM ni réseau, testées ===
// =========================================================================
// Dans l'application iOS, les gros textes (Talmud, Michna, commentaires du Tanakh) ne sont pas dans le binaire : ils sont téléchargés à la demande depuis le site,
// puis gardés sur l'appareil (js/app/data-packs.js). `data/packs.json`, écrit par scripts/build.js --slim (absent du build par défaut, qui embarque tout), dit quel fichier appartient à quel pack.
// Ce fichier ne contient que les décisions : quel chemin est distant, où le ranger, où le chercher.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DataPacksCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var FORMAT = 1;
    var LOCAL_DIR = 'packs/';

    // Chemin d'une adresse relativement à data/ (« talmud/shabbat.json »), ou null si elle n'est pas dans data/. `base` : l'adresse de la page.
    // Chemin relatif à data/ d'une adresse, calculé sur le texte (sans new URL : WebKit gère mal
    // les adresses capacitor:// — origine « null », chemins vides — et renvoyait null).
    function dataPath(url, base) {
        var re = /^[a-z][a-z0-9+.\-]*:\/\/[^\/?#]*/i;
        var s = String(url), bs = String(base);
        var root = re.exec(bs);
        if (!root) return null;
        root = root[0];
        var baseRest = bs.slice(root.length).split(/[?#]/)[0];
        var dir = baseRest.slice(0, baseRest.lastIndexOf('/') + 1) || '/';
        var path;
        if (re.test(s)) {
            if (s.slice(0, root.length).toLowerCase() !== root.toLowerCase()) return null;
            path = s.slice(root.length).split(/[?#]/)[0];
        } else if (/^[a-z][a-z0-9+.\-]*:/i.test(s) || s.slice(0, 2) === '//') {
            return null;
        } else {
            path = s.split(/[?#]/)[0];
            if (path.charAt(0) !== '/') path = dir + path;
        }
        var out = [], parts = path.split('/');
        for (var i = 0; i < parts.length; i++) {
            if (parts[i] === '..') { if (out.length > 1) out.pop(); }
            else if (parts[i] !== '.') out.push(parts[i]);
        }
        path = out.join('/');
        if (path.charAt(0) !== '/') path = '/' + path;
        if (path.indexOf(dir + 'data/') !== 0) return null;
        var rel = path.slice(dir.length + 'data/'.length);
        try { rel = decodeURIComponent(rel); } catch (e) { return null; }
        return rel && rel.indexOf('..') === -1 ? rel : null;
    }

    // Un manifeste lisible : { format, base, packs: { id: { label, bytes, files: { chemin: octets } } } }.
    function valid(manifest) {
        return !!manifest && manifest.format === FORMAT && typeof manifest.base === 'string' && !!manifest.packs && typeof manifest.packs === 'object';
    }

    // Le manifeste vu depuis une langue : les fichiers traduits d'un pack (`translations`, scripts/dataPacks.js) s'ajoutent aux siens, un seul téléchargement pour l'utilisateur.
    // Ceux des autres langues sont gardés dans `others` : retirer le pack de l'appareil les retire aussi.
    function forLang(manifest, lang) {
        if (!valid(manifest)) return manifest;
        var packs = {};
        Object.keys(manifest.packs).forEach(function (id) {
            var p = manifest.packs[id], tr = p.translations;
            if (!tr) { packs[id] = p; return; }
            var mine = tr[lang] || { bytes: 0, files: {}, hashes: {} }, others = [];
            Object.keys(tr).forEach(function (l) { if (l !== lang) others = others.concat(Object.keys(tr[l].files)); });
            packs[id] = { label: p.label, bytes: p.bytes + mine.bytes, files: Object.assign({}, p.files, mine.files), hashes: Object.assign({}, p.hashes, mine.hashes), others: others };
        });
        return { format: manifest.format, base: manifest.base, packs: packs };
    }

    // Identifiant du pack qui contient ce chemin de data/, ou null (fichier du noyau, ou manifeste absent).
    function packOf(manifest, rel) {
        if (!valid(manifest) || !rel) return null;
        var ids = Object.keys(manifest.packs);
        for (var i = 0; i < ids.length; i++) {
            var files = manifest.packs[ids[i]].files;
            if (files && Object.prototype.hasOwnProperty.call(files, rel)) return ids[i];
        }
        return null;
    }

    function localPath(rel) { return LOCAL_DIR + rel; }
    function remoteUrl(manifest, rel) { return manifest.base.replace(/\/?$/, '/') + 'data/' + rel.split('/').map(encodeURIComponent).join('/'); }

    // Avancement d'un pack : `have` = ensemble des chemins déjà sur l'appareil. { total, have, missing: [chemins], bytes, missingBytes, complete }.
    // `stale` (facultatif) : chemins présents sur l'appareil mais périmés (le texte a changé depuis) ; ils comptent comme manquants et sont comptés à part.
    function progress(manifest, id, have, stale) {
        var p = valid(manifest) && manifest.packs[id];
        if (!p) return null;
        var missing = [], missingBytes = 0, nStale = 0, paths = Object.keys(p.files);
        paths.forEach(function (rel) {
            if (have.has(rel)) return;
            missing.push(rel); missingBytes += p.files[rel];
            if (stale && stale.has(rel)) nStale++;
        });
        return { total: paths.length, have: paths.length - missing.length, missing: missing, bytes: p.bytes, missingBytes: missingBytes, stale: nStale, complete: missing.length === 0 };
    }

    // Empreinte du fichier d'après le manifeste (écrite par scripts/dataPacks.js), ou null (manifeste sans empreintes : tout fichier présent est bon).
    function hashOf(manifest, rel) {
        var id = packOf(manifest, rel);
        var h = id && manifest.packs[id].hashes;
        return h && h[rel] ? h[rel] : null;
    }
    // Le fichier rangé sur l'appareil (empreinte `recorded`, ou undefined si inconnue) est-il à jour ? Une empreinte inconnue compte comme périmée.
    function isCurrent(manifest, rel, recorded) {
        var h = hashOf(manifest, rel);
        return !h || recorded === h;
    }

    // « 74 Mo », « 850 Ko » ; en MB et KB dans une autre langue que le français.
    function formatBytes(n) {
        var unit = typeof UI_LANG === 'undefined' || UI_LANG === 'fr' ? 'o' : 'B';
        if (n >= 1048576) return Math.round(n / 1048576) + ' M' + unit;
        return Math.max(1, Math.round(n / 1024)) + ' K' + unit;
    }

    // État d'un pack pour l'écran Réglages, d'après progress() : 'full' (tout est sur l'appareil), 'partial' (une partie : lecture déjà faite), 'outdated' (un texte a changé depuis le téléchargement), 'none'.
    function state(prog) {
        if (!prog || prog.total === 0) return 'none';
        if (prog.stale > 0) return 'outdated';
        if (prog.complete) return 'full';
        return prog.have > 0 ? 'partial' : 'none';
    }

    // Avancement en pourcentage entier (0 à 100) pour une barre de progression.
    function percent(done, total) {
        if (!total || total <= 0) return 0;
        return Math.max(0, Math.min(100, Math.round(done * 100 / total)));
    }

    // Attente (ms) avant de redemander un fichier après l'échec n° `attempt` (1, 2…), ou null s'il faut renoncer. `status` : le code HTTP, 0 pour une coupure ou un fichier tronqué.
    // Seuls les échecs passagers se retentent : le stockage (Cloudflare R2, adresse r2.dev) répond 429 quand on va trop vite. `random` (0 à 1) décale les fichiers demandés ensemble.
    var RETRY_DELAYS = [1000, 2000, 4000, 8000];
    function retryDelay(attempt, status, maxRetries, random) {
        if (!(status === 0 || status === 408 || status === 429 || status >= 500)) return null;
        if (attempt > Math.min(maxRetries, RETRY_DELAYS.length)) return null;
        return Math.round(RETRY_DELAYS[attempt - 1] * (1 + (random || 0) / 2));
    }

    return { FORMAT: FORMAT, retryDelay: retryDelay, forLang: forLang, state: state, percent: percent, LOCAL_DIR: LOCAL_DIR, dataPath: dataPath, valid: valid, packOf: packOf, localPath: localPath, remoteUrl: remoteUrl, progress: progress, hashOf: hashOf, isCurrent: isCurrent, formatBytes: formatBytes };
}));
