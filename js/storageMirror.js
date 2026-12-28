// =========================================================================
// === COPIE DE SÉCURITÉ DU STOCKAGE (iPhone et iPad) ===
// =========================================================================
// Des réglages perdus après une mise à jour de l'App Store (fiche d'accueil reposée, ville et rappels disparus) ont été signalés : tout ne vivait que dans le localStorage de la
// WebView. L'application en garde donc une copie dans un fichier à elle (ios/App/App/MainViewController.swift), remise en place au démarrage si le stockage revient vide,
// incomplet ou ancien. Chaque copie est datée (MARK) : un stockage qui porte une date plus vieille que celle de la copie n'a pas gardé les derniers enregistrements.
// Ce script doit rester le PREMIER à toucher au stockage (index.html). Hors de l'app iPhone, il ne fait rien.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) { module.exports = factory(); return; }
    var api = factory();
    try {
        var handler = root.webkit && root.webkit.messageHandlers && root.webkit.messageHandlers.axeStorage;
        if (!handler) return;
        var mirror = api.start({
            storage: root.localStorage, session: root.sessionStorage, proto: root.Storage.prototype, snapshot: root.__axeStorageCopy,
            post: function (entries) { handler.postMessage(entries); }, now: Date.now,
            later: function (fn) { return root.setTimeout(fn, 200); }, cancel: function (id) { root.clearTimeout(id); }
        });
        root.addEventListener('pagehide', mirror.flush);
        root.document.addEventListener('visibilitychange', function () { if (root.document.visibilityState === 'hidden') mirror.flush(); });
    } catch (e) { /* stockage indisponible : l'application démarre comme avant */ }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MARK = 'torahaxe_mirror_v1';   // date de la dernière copie, écrite dans le stockage et dans la copie ; absente : le stockage a été vidé
    var SEEN = 'torahaxe_mirror_seen';  // sessionStorage : la copie n'est remise qu'au lancement, pas après un rechargement (« Effacer mes données »)

    function entriesOf(storage) {
        var out = {};
        for (var i = 0; i < storage.length; i++) { var k = storage.key(i); out[k] = storage.getItem(k); }
        return out;
    }

    function stampOf(value) { return Number(value) || 0; }

    // Au lancement : un stockage vidé reprend ce qui lui manque ; un stockage en retard sur la copie la reprend entièrement, effacements compris.
    // Sinon rien n'est touché. Renvoie le nombre de valeurs remises ou retirées.
    function restore(storage, session, snapshot) {
        var first = !session.getItem(SEEN);
        session.setItem(SEEN, '1');
        var n = 0;
        if (first && snapshot) {
            var lost = storage.getItem(MARK) === null;
            var behind = !lost && stampOf(snapshot[MARK]) > stampOf(storage.getItem(MARK));
            if (lost || behind) {
                Object.keys(snapshot).forEach(function (k) {
                    var value = snapshot[k], here = storage.getItem(k);
                    if (k !== MARK && typeof value === 'string' && here !== value && (behind || here === null)) { storage.setItem(k, value); n++; }
                });
                if (behind) {
                    Object.keys(entriesOf(storage)).forEach(function (k) {
                        if (k !== MARK && !(k in snapshot)) { storage.removeItem(k); n++; }
                    });
                }
                storage.setItem(MARK, String(stampOf(snapshot[MARK]) || 1));
            }
        }
        if (storage.getItem(MARK) === null) storage.setItem(MARK, '1');
        return n;
    }

    function start(deps) {
        var storage = deps.storage, timer = null, nativeSet = deps.proto.setItem;
        restore(storage, deps.session, deps.snapshot);
        var last = 0;

        // Une date qui ne recule jamais, même si l'horloge du téléphone recule.
        function stamp() {
            last = Math.max(deps.now(), last + 1, stampOf(storage.getItem(MARK)) + 1);
            return String(last);
        }

        function send() {
            timer = null;
            // Sans la marque, le stockage vient d'être vidé sous nos pieds : on ne remplace pas la bonne copie.
            if (storage.getItem(MARK) === null) return;
            var date = stamp();
            try { nativeSet.call(storage, MARK, date); } catch (e) { /* stockage plein : la copie, elle, part quand même */ }
            var entries = entriesOf(storage);
            entries[MARK] = date;
            deps.post(entries);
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
                if (name === 'clear') { if (timer !== null) { deps.cancel(timer); timer = null; } var empty = {}; empty[MARK] = stamp(); deps.post(empty); }   // la date reste : un effacement non enregistré par le stockage reste un effacement
                else changed();
                return result;
            };
        });
        send();
        return { flush: flush };
    }

    return { MARK: MARK, SEEN: SEEN, restore: restore, start: start };
}));
