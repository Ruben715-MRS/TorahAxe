// =========================================================================
// === COPIE DE SÉCURITÉ DU STOCKAGE (iPhone et iPad) ===
// =========================================================================
// Des réglages perdus après une mise à jour de l'App Store (fiche d'accueil reposée, ville et rappels disparus) ont été signalés : tout ne vivait que dans le localStorage de la
// WebView. L'application en garde donc une copie dans un fichier à elle (ios/App/App/MainViewController.swift), remise en place au démarrage si le stockage revient vide.
// Ce script doit rester le PREMIER à toucher au stockage (index.html). Hors de l'app iPhone, il ne fait rien.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) { module.exports = factory(); return; }
    var api = factory();
    try {
        var handler = root.webkit && root.webkit.messageHandlers && root.webkit.messageHandlers.axeStorage;
        if (!handler) return;
        var mirror = api.start({
            storage: root.localStorage, session: root.sessionStorage, proto: root.Storage.prototype, snapshot: root.__axeStorageCopy,
            post: function (entries) { handler.postMessage(entries); },
            later: function (fn) { return root.setTimeout(fn, 200); }, cancel: function (id) { root.clearTimeout(id); }
        });
        root.addEventListener('pagehide', mirror.flush);
        root.document.addEventListener('visibilitychange', function () { if (root.document.visibilityState === 'hidden') mirror.flush(); });
    } catch (e) { /* stockage indisponible : l'application démarre comme avant */ }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MARK = 'torahaxe_mirror_v1';   // présente : le stockage est bien celui qu'on a déjà copié
    var SEEN = 'torahaxe_mirror_seen';  // sessionStorage : la copie n'est remise qu'au lancement, pas après un rechargement (« Effacer mes données »)

    function entriesOf(storage) {
        var out = {};
        for (var i = 0; i < storage.length; i++) { var k = storage.key(i); out[k] = storage.getItem(k); }
        return out;
    }

    // Remet les valeurs de la copie quand le stockage a été perdu. Une valeur présente n'est jamais écrasée. Renvoie le nombre de valeurs remises.
    function restore(storage, session, snapshot) {
        var first = !session.getItem(SEEN);
        session.setItem(SEEN, '1');
        var n = 0;
        if (first && storage.getItem(MARK) === null && snapshot) {
            Object.keys(snapshot).forEach(function (k) {
                if (typeof snapshot[k] === 'string' && storage.getItem(k) === null) { storage.setItem(k, snapshot[k]); n++; }
            });
        }
        storage.setItem(MARK, '1');
        return n;
    }

    function start(deps) {
        var storage = deps.storage, timer = null;
        restore(storage, deps.session, deps.snapshot);

        function send() {
            timer = null;
            // Sans la marque, le stockage vient d'être vidé sous nos pieds : on ne remplace pas la bonne copie.
            if (storage.getItem(MARK) !== null) deps.post(entriesOf(storage));
        }
        function flush() {
            if (timer !== null) deps.cancel(timer);
            send();
        }
        function changed() { if (timer === null) timer = deps.later(send); }

        ['setItem', 'removeItem', 'clear'].forEach(function (name) {
            var native = deps.proto[name];
            deps.proto[name] = function () {
                var result = native.apply(this, arguments);
                if (this !== storage) return result;
                // Un effacement voulu (« Effacer mes données ») vide aussi la copie, tout de suite : la page se recharge juste après.
                if (name === 'clear') { if (timer !== null) { deps.cancel(timer); timer = null; } deps.post({}); }
                else changed();
                return result;
            };
        });
        send();
        return { flush: flush };
    }

    return { MARK: MARK, SEEN: SEEN, restore: restore, start: start };
}));
