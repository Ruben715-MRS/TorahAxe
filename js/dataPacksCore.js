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

    // Chemin d'une adresse relativement à data/ (« talmud/shabbat.json »), ou null si elle n'est pas dans data/. `base` : l'adresse de la page.
    function dataPath(url, base) {
        var u, b;
        try { b = new URL(base); u = new URL(url, b); } catch (e) { return null; }
        if (u.origin !== b.origin) return null;
        var dir = b.pathname.slice(0, b.pathname.lastIndexOf('/') + 1);
        if (u.pathname.indexOf(dir + 'data/') !== 0) return null;
        var rel = u.pathname.slice(dir.length + 'data/'.length);
        try { rel = decodeURIComponent(rel); } catch (e) { return null; }
        return rel && rel.indexOf('..') === -1 ? rel : null;
    }

    // Un manifeste lisible : { format, base, packs: { id: { label, bytes, files: { chemin: octets } } } }.
    function valid(manifest) {
        return !!manifest && manifest.format === FORMAT && typeof manifest.base === 'string' && !!manifest.packs && typeof manifest.packs === 'object';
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

    // « 74 Mo », « 850 Ko ».
    function formatBytes(n) {
        if (n >= 1048576) return Math.round(n / 1048576) + ' Mo';
        return Math.max(1, Math.round(n / 1024)) + ' Ko';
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

    return { FORMAT: FORMAT, state: state, percent: percent, LOCAL_DIR: LOCAL_DIR, dataPath: dataPath, valid: valid, packOf: packOf, localPath: localPath, remoteUrl: remoteUrl, progress: progress, hashOf: hashOf, isCurrent: isCurrent, formatBytes: formatBytes };
}));
