// =========================================================================
// === MES RACCOURCIS (les rubriques préférées, derrière l'étoile) : règles ===
// =========================================================================
// Pur, sans DOM : testé dans tests/shortcutsCore.test.js. Un raccourci est l'identifiant d'une rubrique de l'accueil (HOME_ENTRIES, js/app/home.js) :
// la liste garde l'ordre choisi par l'utilisateur. Une rubrique qui n'existe plus (renommée, retirée) est simplement ignorée.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ShortcutsCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MAX = 24;   // de quoi garder ses rubriques sans transformer la page en second catalogue

    // `known(id)` : vrai si la rubrique existe. Sans doublon, dans l'ordre, au plus MAX.
    function normalize(list, known) {
        var out = [];
        if (!Array.isArray(list)) return out;
        for (var i = 0; i < list.length && out.length < MAX; i++) {
            var id = list[i];
            if (typeof id !== 'string' || !id || out.indexOf(id) >= 0) continue;
            if (known && !known(id)) continue;
            out.push(id);
        }
        return out;
    }

    // Le texte enregistré sur l'appareil (JSON) : une liste propre, ou une liste vide s'il est absent ou abîmé.
    function parse(text, known) {
        try { return normalize(JSON.parse(text || 'null'), known); } catch (e) { return []; }
    }

    function has(list, id) { return list.indexOf(id) >= 0; }

    // Ajoute à la fin, ou retire. La liste pleine : elle ne change pas (`full` le dit).
    function toggle(list, id) {
        var i = list.indexOf(id);
        if (i >= 0) return { list: list.slice(0, i).concat(list.slice(i + 1)), added: false, full: false };
        if (list.length >= MAX) return { list: list.slice(), added: false, full: true };
        return { list: list.concat(id), added: true, full: false };
    }

    // Déplace d'un rang (delta -1 : vers le début ; +1 : vers la fin). Aux bords, rien ne bouge.
    function move(list, id, delta) {
        var i = list.indexOf(id), j = i + delta;
        if (i < 0 || j < 0 || j >= list.length) return list.slice();
        var out = list.slice();
        out[i] = out[j];
        out[j] = id;
        return out;
    }

    return { MAX: MAX, normalize: normalize, parse: parse, has: has, toggle: toggle, move: move };
}));
