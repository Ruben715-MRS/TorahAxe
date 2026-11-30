// Horloge de l'application : « maintenant », réel ou simulé (Réglages › Simulation de moment).
// Pur : testable sous `npm test`. Le stockage et l'horloge réelle sont fournis par l'appelant (voir le bas du fichier pour le navigateur).
//
// Une simulation, c'est un instant choisi (n'importe quel jour, n'importe quelle heure) que toute l'app prend pour « maintenant » :
// Aujourd'hui, Zmanim, Siddour, calendrier, paracha, Téhilim, Daf Yomi… L'heure est FIGÉE par défaut (on regarde un moment précis) ;
// en option elle s'écoule à partir de l'instant choisi. Un lieu peut aussi être simulé (sinon : le lieu et le profil de l'utilisateur).
// La simulation vit dans sessionStorage : fermer l'app ramène au présent, on ne reste jamais en simulation par oubli.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./zmanimCore.js'));
    else root.ClockCore = factory(root.ZmanimCore);
}(typeof self !== 'undefined' ? self : this, function (Z) {
    'use strict';

    var KEY = 'torahaxe_sim_v1';

    // Quelques lieux en raccourci pour la simulation (hors ligne) ; tout autre lieu se cherche, comme dans Zmanim. Israël / diaspora se déduit du lieu (Z.inIsrael).
    var PLACES = [
        { id: 'jerusalem', name: 'Jérusalem', lat: 31.7683, lon: 35.2137, elevation: 754, tz: 'Asia/Jerusalem' },
        { id: 'telaviv', name: 'Tel-Aviv', lat: 32.0853, lon: 34.7818, elevation: 5, tz: 'Asia/Jerusalem' },
        { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522, elevation: 35, tz: 'Europe/Paris' },
        { id: 'marseille', name: 'Marseille', lat: 43.2965, lon: 5.3698, elevation: 12, tz: 'Europe/Paris' },
        { id: 'lyon', name: 'Lyon', lat: 45.764, lon: 4.8357, elevation: 173, tz: 'Europe/Paris' },
        { id: 'london', name: 'Londres', lat: 51.5072, lon: -0.1276, elevation: 11, tz: 'Europe/London' },
        { id: 'newyork', name: 'New York', lat: 40.7128, lon: -74.006, elevation: 10, tz: 'America/New_York' },
        { id: 'miami', name: 'Miami', lat: 25.7617, lon: -80.1918, elevation: 2, tz: 'America/New_York' },
        { id: 'montreal', name: 'Montréal', lat: 45.5017, lon: -73.5673, elevation: 30, tz: 'America/Toronto' },
        { id: 'losangeles', name: 'Los Angeles', lat: 34.0522, lon: -118.2437, elevation: 90, tz: 'America/Los_Angeles' },
        { id: 'dubai', name: 'Dubaï', lat: 25.2048, lon: 55.2708, elevation: 5, tz: 'Asia/Dubai' },
        { id: 'bangkok', name: 'Bangkok', lat: 13.7563, lon: 100.5018, elevation: 2, tz: 'Asia/Bangkok' }
    ];

    function placeById(id) {
        for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i];
        return null;
    }

    // Un lieu de simulation sûr (le lieu de PLACES, ou un lieu déjà valide) ou null.
    function cleanPlace(p) {
        var n = Z.normalizePlace(p);
        if (!n) return null;
        if (p && typeof p.id === 'string') n.id = p.id.slice(0, 40);
        return n;
    }

    // --- Date et heure « du mur » (celles qu'on lit sur une horloge dans un fuseau) <-> instant ------------------------------------------------
    // tz : un fuseau IANA, ou null pour celui de l'appareil. w : { year, month, day, hour, minute }.
    function wallToInstant(tz, w) {
        var hour = w.hour || 0, minute = w.minute || 0;
        if (!tz) return new Date(w.year, w.month - 1, w.day, hour, minute).getTime();
        return Z.localToUtc(tz, w.year, w.month, w.day, hour) + minute * 60000;
    }

    function instantToWall(tz, ms) {
        if (!tz) {
            var d = new Date(ms);
            return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };
        }
        var l = new Date(ms + Z.tzOffsetMs(tz, ms));
        return { year: l.getUTCFullYear(), month: l.getUTCMonth() + 1, day: l.getUTCDate(), hour: l.getUTCHours(), minute: l.getUTCMinutes() };
    }

    // --- L'horloge --------------------------------------------------------------------------------------------------------------------------------
    // deps : { real: () => ms (défaut Date.now), storage: { getItem, setItem, removeItem } ou null }.
    function create(deps) {
        deps = deps || {};
        var real = deps.real || function () { return Date.now(); };
        var storage = deps.storage || null;
        var state = null;   // null : l'heure réelle ; sinon { base, anchor, running, place }
        var listeners = [];

        function save() {
            if (!storage) return;
            try {
                if (state) storage.setItem(KEY, JSON.stringify(state));
                else storage.removeItem(KEY);
            } catch (e) { /* stockage indisponible : valable jusqu'au rechargement */ }
        }

        function load() {
            state = null;
            if (!storage) return;
            try {
                var v = JSON.parse(storage.getItem(KEY) || 'null');
                if (v && typeof v === 'object' && isFinite(v.base) && isFinite(v.anchor)) {
                    state = { base: Number(v.base), anchor: Number(v.anchor), running: v.running === true, place: cleanPlace(v.place) };
                }
            } catch (e) { state = null; }
        }

        function emit() { listeners.slice().forEach(function (fn) { try { fn(); } catch (e) { /* un abonné ne gêne pas les autres */ } }); }

        function now() {
            if (!state) return real();
            return state.running ? state.base + (real() - state.anchor) : state.base;
        }

        // Démarre (ou remplace) la simulation : at = l'instant simulé (ms), running = l'heure s'écoule, place = un lieu simulé (facultatif).
        function start(opts) {
            var raw = opts ? opts.at : undefined;
            var at = typeof raw === 'number' ? raw : NaN;
            if (!isFinite(at)) return false;
            state = { base: Math.round(at), anchor: real(), running: !!(opts && opts.running), place: cleanPlace(opts && opts.place) };
            save();
            emit();
            return true;
        }

        function stop() {
            state = null;
            save();
            emit();
        }

        // Fige ou fait s'écouler l'heure, sans changer l'instant affiché.
        function setRunning(on) {
            if (!state) return;
            state.base = now();
            state.anchor = real();
            state.running = !!on;
            save();
            emit();
        }

        // Avance (ou recule) l'instant simulé de `ms` millisecondes.
        function shift(ms) {
            if (!state || !isFinite(ms)) return;
            state.base = now() + ms;
            state.anchor = real();
            save();
            emit();
        }

        load();

        return {
            now: now,
            date: function () { return new Date(now()); },
            realNow: function () { return real(); },
            isOn: function () { return !!state; },
            isRunning: function () { return !!state && state.running; },
            place: function () { return state && state.place ? state.place : null; },
            start: start, stop: stop, setRunning: setRunning, shift: shift,
            subscribe: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
            reload: load
        };
    }

    var api = { KEY: KEY, PLACES: PLACES, placeById: placeById, cleanPlace: cleanPlace, wallToInstant: wallToInstant, instantToWall: instantToWall, create: create };

    // Navigateur : l'horloge unique de l'app, `Clock`, sur sessionStorage (chargée après js/zmanimCore.js et avant tout écran).
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        var store = null;
        try { store = window.sessionStorage; store.getItem(KEY); } catch (e) { store = null; }
        window.Clock = create({ storage: store });
    }
    return api;
}));
