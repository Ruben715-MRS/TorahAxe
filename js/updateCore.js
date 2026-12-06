// =========================================================================
// === MISE À JOUR : FAUT-IL PROPOSER « NOUVELLE VERSION DISPONIBLE » ? (calculs purs, sans DOM) ===
// =========================================================================
// L'app iPhone interroge l'API publique iTunes Lookup d'Apple (aucune donnée personnelle envoyée, aucune clé) et compare la version publiée sur l'App Store à
// celle qui est installée (plugin @capacitor/app). Si l'App Store est en avance, une fenêtre propose d'ouvrir la fiche de l'app. Elle se ferme librement :
// « Plus tard » la repousse de 3 jours (sauf si une version encore plus récente sort entre-temps). Hors ligne ou en cas d'erreur : silence total.
// Testé dans tests/updateCore.test.js. Affichage : js/app/update.js.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.UpdateCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var APP_ID = '6840771622';
    var STORE_URL = 'https://apps.apple.com/fr/app/torahaxe/id' + APP_ID;
    var LOOKUP_URL = 'https://itunes.apple.com/lookup?id=' + APP_ID + '&country=fr';
    var SNOOZE_MS = 3 * 86400000;      // « Plus tard » : on ne redemande pas avant 3 jours

    // Compare deux numéros de version (« 2.1 », « 2.10.3 ») : -1, 0 ou 1. Un numéro illisible (null, « abc ») vaut 0.
    function compareVersions(a, b) {
        var pa = parts(a), pb = parts(b), n = Math.max(pa.length, pb.length);
        for (var i = 0; i < n; i++) {
            var x = pa[i] || 0, y = pb[i] || 0;
            if (x !== y) return x < y ? -1 : 1;
        }
        return 0;
    }
    function parts(v) {
        return String(v == null ? '' : v).split('.').map(function (s) { var n = parseInt(s, 10); return isNaN(n) || n < 0 ? 0 : n; });
    }

    // La version publiée d'après la réponse de l'API (ou null si la réponse est vide ou inattendue).
    function storeVersion(json) {
        var r = json && json.results && json.results[0];
        return r && typeof r.version === 'string' && /^\d+(\.\d+)*$/.test(r.version) ? r.version : null;
    }

    // dismissed : { version, at } (la dernière fois où « Plus tard » a été touché), ou null.
    function shouldPrompt(installed, store, dismissed, now) {
        if (!installed || !store) return false;
        if (compareVersions(store, installed) <= 0) return false;
        if (dismissed && dismissed.version === store && typeof dismissed.at === 'number' && now - dismissed.at < SNOOZE_MS && now >= dismissed.at) return false;
        return true;
    }

    return { APP_ID: APP_ID, STORE_URL: STORE_URL, LOOKUP_URL: LOOKUP_URL, SNOOZE_MS: SNOOZE_MS, compareVersions: compareVersions, storeVersion: storeVersion, shouldPrompt: shouldPrompt };
}));
