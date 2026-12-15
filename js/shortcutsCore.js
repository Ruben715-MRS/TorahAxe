// =========================================================================
// === MES RACCOURCIS (les rubriques préférées, derrière l'étoile) : règles ===
// =========================================================================
// Pur, sans DOM : testé dans tests/shortcutsCore.test.js. Un raccourci est l'identifiant d'une rubrique de l'accueil (HOME_ENTRIES, js/app/home.js), ou un
// endroit précis d'un lecteur : { k: 'outil:sorte:valeur', fr, he } (« talmud:t:berakhot », « torahReader:p:3 »), avec son nom gardé pour l'afficher sans rien charger.
// La liste garde l'ordre choisi par l'utilisateur. Une rubrique qui n'existe plus (renommée, retirée) est simplement ignorée.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ShortcutsCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MAX = 24;   // de quoi garder ses rubriques sans transformer la page en second catalogue
    var TARGET = /^([A-Za-z]+):([a-z]):([A-Za-z0-9_-]{1,40})$/;

    // Un endroit précis : { tool, kind, value }, ou null pour une rubrique.
    function parseTarget(key) {
        var m = TARGET.exec(key || '');
        return m ? { tool: m[1], kind: m[2], value: m[3] } : null;
    }

    // La clé d'un raccourci (une rubrique : son identifiant ; un endroit : `k`).
    function keyOf(item) { return typeof item === 'string' ? item : item && item.k; }

    // Un raccourci lu du stockage, ou null s'il est abîmé.
    function clean(item) {
        if (typeof item === 'string') return item && !parseTarget(item) ? item : null;
        if (!item || typeof item !== 'object' || !parseTarget(item.k) || typeof item.fr !== 'string' || !item.fr.trim()) return null;
        return { k: item.k, fr: item.fr.trim().slice(0, 80), he: typeof item.he === 'string' ? item.he.slice(0, 40) : '' };
    }

    // `known(clé)` : vrai si la rubrique (ou l'outil de l'endroit) existe. Sans doublon, dans l'ordre, au plus MAX.
    function normalize(list, known) {
        var out = [], seen = {};
        if (!Array.isArray(list)) return out;
        for (var i = 0; i < list.length && out.length < MAX; i++) {
            var item = clean(list[i]);
            var key = keyOf(item);
            if (!item || seen[key]) continue;
            if (known && !known(key)) continue;
            seen[key] = true;
            out.push(item);
        }
        return out;
    }

    // Le texte enregistré sur l'appareil (JSON) : une liste propre, ou une liste vide s'il est absent ou abîmé.
    function parse(text, known) {
        try { return normalize(JSON.parse(text || 'null'), known); } catch (e) { return []; }
    }

    function indexOf(list, key) {
        for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === key) return i;
        return -1;
    }
    function has(list, key) { return indexOf(list, key) >= 0; }

    // Ajoute à la fin, ou retire (`item` : une rubrique, ou un endroit { k, fr, he }). La liste pleine : elle ne change pas (`full` le dit).
    function toggle(list, item) {
        var i = indexOf(list, keyOf(item));
        if (i >= 0) return { list: list.slice(0, i).concat(list.slice(i + 1)), added: false, full: false };
        if (list.length >= MAX) return { list: list.slice(), added: false, full: true };
        var c = clean(item);
        if (!c) return { list: list.slice(), added: false, full: false };
        return { list: list.concat([c]), added: true, full: false };
    }

    // Déplace d'un rang (delta -1 : vers le début ; +1 : vers la fin). Aux bords, rien ne bouge.
    function move(list, key, delta) {
        var i = indexOf(list, key), j = i + delta;
        if (i < 0 || j < 0 || j >= list.length) return list.slice();
        var out = list.slice();
        var x = out[i];
        out[i] = out[j];
        out[j] = x;
        return out;
    }

    return { MAX: MAX, parseTarget: parseTarget, keyOf: keyOf, normalize: normalize, parse: parse, has: has, indexOf: indexOf, toggle: toggle, move: move };
}));
