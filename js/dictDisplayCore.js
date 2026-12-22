// =========================================================================
// === TORAHAXE — RÉGLAGES D'AFFICHAGE DES DICTIONNAIRES (sans DOM) ===
// =========================================================================
// Le panneau « Affichage » des dictionnaires hébreu et araméen (js/app/dict-display.js) : chaque élément d'une fiche (nature, fréquence, première occurrence…)
// ou de l'écran (bouton « S'entraîner », filtres) a un interrupteur. Tout est affiché par défaut. On ne garde que ce qui est CACHÉ, sous la forme
// {"pos":false,…} : un interrupteur ajouté plus tard est donc affiché sans que personne ait à y toucher, et une valeur abîmée revient à l'affichage complet.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.DictDisplayCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Tout affiché : { clé: true }.
    function defaults(keys) {
        var state = {};
        keys.forEach(function (k) { state[k] = true; });
        return state;
    }

    // Tout caché : { clé: false }.
    function none(keys) {
        var state = {};
        keys.forEach(function (k) { state[k] = false; });
        return state;
    }

    // Les réglages gardés (texte JSON, ou rien) → { clé: vrai (affiché) ou faux (caché) } pour les seules `keys` connues.
    function parse(raw, keys) {
        var state = defaults(keys);
        if (typeof raw !== 'string' || !raw) return state;
        var data;
        try { data = JSON.parse(raw); } catch (e) { return state; }
        if (!data || typeof data !== 'object' || Array.isArray(data)) return state;
        keys.forEach(function (k) { if (data[k] === false) state[k] = false; });
        return state;
    }

    // Les clés cachées, dans l'ordre de `keys`.
    function hiddenKeys(state, keys) {
        return keys.filter(function (k) { return state[k] === false; });
    }

    // Plus aucun élément de fiche (`cardKeys`) n'est affiché : le mot et sa traduction passent sur une seule ligne (affichage compact).
    function isCompact(state, cardKeys) {
        return cardKeys.length > 0 && cardKeys.every(function (k) { return state[k] === false; });
    }

    // Ce qu'on garde sur l'appareil : seulement les clés cachées.
    function serialize(state, keys) {
        var out = {};
        hiddenKeys(state, keys).forEach(function (k) { out[k] = false; });
        return JSON.stringify(out);
    }

    return { defaults: defaults, none: none, parse: parse, hiddenKeys: hiddenKeys, isCompact: isCompact, serialize: serialize };
});
