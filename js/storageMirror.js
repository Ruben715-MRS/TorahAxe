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
        var storage, session;
        try { storage = root.localStorage; } catch (e) { /* on repartira du fichier */ }
        try { session = root.sessionStorage; } catch (e) { /* facultatif */ }
        var mirror = api.start({
            storage: storage, session: session, proto: root.Storage.prototype, snapshot: root.__axeStorageCopy,
            readFailed: root.__axeStorageReadFailed,
            fallback: function (memory) { Object.defineProperty(root, 'localStorage', { configurable: true, value: memory }); },
            post: function (entries, reset) { handler.postMessage({ entries: entries, reset: !!reset }); }, now: Date.now,
            later: function (fn) { return root.setTimeout(fn, 200); }, cancel: function (id) { root.clearTimeout(id); }
        });
        root.addEventListener('pagehide', mirror.flush);
        root.document.addEventListener('visibilitychange', function () { if (root.document.visibilityState === 'hidden') mirror.flush(); });
    } catch (e) { /* stockage indisponible : l'application démarre comme avant */ }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MARK = 'torahaxe_mirror_v1';   // date de la dernière copie, écrite dans le stockage et dans la copie ; absente : le stockage a été vidé
    var SESSION = 'torahaxe_mirror_session';
    var WELCOME = 'torahaxe_welcome_v1';
    var DOMICILE_ASKED = 'torahaxe_domicile_asked_v1';

    function entriesOf(storage) {
        var out = {};
        for (var i = 0; i < storage.length; i++) { var k = storage.key(i); out[k] = storage.getItem(k); }
        return out;
    }

    // Après un effacement volontaire, ne plus fusionner d'anciennes données sans date avec le nouveau profil.
    function afterReset(value) { return typeof value === 'string' && value.startsWith('reset:'); }
    function stampOf(value) { return Number(afterReset(value) ? value.slice(6) : value) || 0; }

    // Au rechargement de la page, WebKit réinjecte le fichier du début de la séance. La dernière copie
    // envoyée depuis cette page prime alors, y compris si l'utilisateur a entre-temps tout effacé.
    function latest(session, file) {
        try {
            var cached = session && JSON.parse(session.getItem(SESSION));
            if (cached && stampOf(cached[MARK]) > stampOf(file && file[MARK])) return cached;
        } catch (e) { /* le fichier suffit au lancement */ }
        return file;
    }

    // Si WebKit refuse le stockage (accès ou quota), les écrans continuent à lire et écrire leurs
    // réglages en mémoire. Le fichier natif assure la persistance jusqu'au retour du stockage.
    function memoryStorage(storage) {
        var data = new Map();
        try { data = new Map(Object.entries(entriesOf(storage))); } catch (e) { /* stockage illisible */ }
        return {
            get length() { return data.size; },
            key: function (i) { return Array.from(data.keys())[i] || null; },
            getItem: function (k) { return data.has(k) ? data.get(k) : null; },
            setItem: function (k, v) { data.set(k, String(v)); },
            removeItem: function (k) { data.delete(k); },
            clear: function () { data.clear(); }
        };
    }

    // Au lancement : un stockage vidé reprend ce qui lui manque ; un stockage en retard sur la copie la reprend entièrement, effacements compris.
    // Sinon rien n'est touché. Renvoie le nombre de valeurs remises ou retirées.
    function restore(storage, session, snapshot) {
        snapshot = latest(session, snapshot);
        var n = 0, local = storage.getItem(MARK);
        if (snapshot) {
            var date = stampOf(snapshot[MARK]);
            var behind = date > stampOf(local) && (local !== null || afterReset(snapshot[MARK]));
            var missingProfile = snapshot[WELCOME] === '1' && storage.getItem(WELCOME) === null && !afterReset(local);
            // La date peut avoir survécu sans les données. À date égale ou si la fiche a
            // disparu sans effacement volontaire, on complète seulement les clés manquantes.
            if (local === null || date >= stampOf(local) || missingProfile) {
                if (behind) {
                    Object.keys(entriesOf(storage)).forEach(function (k) {
                        if (k !== MARK && !(k in snapshot)) { storage.removeItem(k); n++; }
                    });
                }
                Object.keys(snapshot).forEach(function (k) {
                    var value = snapshot[k], here = storage.getItem(k);
                    if (k !== MARK && typeof value === 'string' && here !== value && (behind || here === null)) { storage.setItem(k, value); n++; }
                });
                if (date >= stampOf(local)) local = snapshot[MARK];
            }
        }
        // Vérifier aussi l'écriture quand il n'y avait rien à restaurer.
        storage.setItem(MARK, local || '1');
        return n;
    }

    function start(deps) {
        var storage = deps.storage, proto = deps.proto, timer = null;
        var readFailed = !!deps.readFailed;
        try { if (!readFailed) restore(storage, deps.session, deps.snapshot); }
        catch (e) {
            if (!deps.fallback) throw e;
            storage = proto = memoryStorage(storage);
            restore(storage, deps.session, deps.snapshot);
            deps.fallback(storage);
        }
        var nativeSet = proto.setItem, last = 0, previous;

        // Une date qui ne recule jamais, même si l'horloge du téléphone recule.
        function stamp(reset) {
            var current = storage.getItem(MARK);
            last = Math.max(deps.now(), last + 1, stampOf(current) + 1);
            return (reset || afterReset(current) ? 'reset:' : '') + last;
        }
        function mark(date) {
            try { nativeSet.call(storage, MARK, date); } catch (e) { /* stockage plein : la copie part quand même */ }
        }

        function save(entries, reset) {
            previous = entries;
            try { if (deps.session) deps.session.setItem(SESSION, JSON.stringify(entries)); }
            catch (e) {
                // Ne pas garder une copie périmée si la nouvelle est trop volumineuse.
                try { deps.session.removeItem(SESSION); } catch (ignored) {}
            }
            deps.post(entries, reset);
        }
        function send() {
            timer = null;
            // Une lecture native en échec ne doit pas faire passer un stockage vide pour le plus récent.
            if (readFailed) return;
            // Ces deux témoins ne disparaissent qu'avec « Effacer mes données », traité à part.
            // Ne jamais écraser une bonne copie si le stockage est devenu incomplet en cours de séance.
            var entries = entriesOf(storage);
            if (!entries[MARK] || (previous && [WELCOME, DOMICILE_ASKED].some(function (k) {
                return previous[k] === '1' && entries[k] !== '1';
            }))) return;
            var date = stamp();
            mark(date);
            entries[MARK] = date;
            save(entries);
        }
        function flush() {
            if (timer !== null) deps.cancel(timer);
            send();
        }
        function changed() { if (timer === null) timer = deps.later(send); }

        ['setItem', 'removeItem', 'clear'].forEach(function (name) {
            var native = proto[name];
            proto[name] = function () {
                var result = native.apply(this, arguments);
                if (this !== storage) return result;
                // Un effacement voulu (« Effacer mes données ») vide aussi la copie, tout de suite : la page se recharge juste après.
                if (name === 'clear') {
                    if (timer !== null) { deps.cancel(timer); timer = null; }
                    var empty = {};
                    readFailed = false;
                    empty[MARK] = stamp(true);
                    mark(empty[MARK]);
                    save(empty, true);
                } else if (name === 'setItem' && arguments[0] === WELCOME) {
                    flush();   // la fiche est validée : ne pas attendre la minuterie
                } else {
                    // Si l'app s'arrête avant l'envoi, une clé retirée ne doit pas revenir à date égale.
                    if (!readFailed && name === 'removeItem' && storage.getItem(MARK) !== null) mark(stamp());
                    changed();
                }
                return result;
            };
        });
        send();
        return { flush: flush };
    }

    return { MARK: MARK, restore: restore, start: start };
}));
