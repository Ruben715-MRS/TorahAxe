// =========================================================================
// === « AVANT CHABBAT » : L'ÉTAT DE LA LISTE DES PRÉPARATIFS ===
// =========================================================================
// La liste affichée sous la carte du vendredi sur l'accueil (js/app/shabbat-prep.js). Pur : testable sous `npm test`.
// État : { week (jour fixe du Chabbat préparé), checked: [ids], custom: [{ id, text }], removed: [ids des lignes de départ retirées] }.
// Les coches repartent de zéro chaque semaine ; les lignes ajoutées et retirées restent.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ShabbatPrepCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MAX_CUSTOM = 30, MAX_TEXT = 80;

    function ids(list) {
        return Array.isArray(list) ? list.filter(function (x, i) { return typeof x === 'string' && list.indexOf(x) === i; }) : [];
    }
    // Ce qui est lu sur l'appareil (ou d'une sauvegarde) peut être abîmé : on ne garde que ce qui a la bonne forme.
    function normalize(raw) {
        var o = raw && typeof raw === 'object' ? raw : {};
        var custom = (Array.isArray(o.custom) ? o.custom : []).filter(function (c) {
            return c && typeof c.id === 'string' && typeof c.text === 'string' && c.text.trim();
        }).slice(0, MAX_CUSTOM).map(function (c) { return { id: c.id, text: c.text.trim().slice(0, MAX_TEXT) }; });
        return { week: typeof o.week === 'number' ? o.week : null, checked: ids(o.checked), custom: custom, removed: ids(o.removed) };
    }
    function copy(s, changes) {
        var out = { week: s.week, checked: s.checked, custom: s.custom, removed: s.removed };
        Object.keys(changes).forEach(function (k) { out[k] = changes[k]; });
        return out;
    }
    function without(list, id) { return list.filter(function (x) { return x !== id; }); }

    function forWeek(s, week) { return s.week === week ? s : copy(s, { week: week, checked: [] }); }
    function toggle(s, id) { return copy(s, { checked: s.checked.indexOf(id) >= 0 ? without(s.checked, id) : s.checked.concat(id) }); }
    function add(s, text) {
        var clean = String(text || '').trim().slice(0, MAX_TEXT);
        if (!clean || s.custom.length >= MAX_CUSTOM) return s;
        var n = 1;
        while (s.custom.some(function (c) { return c.id === 'c' + n; })) n++;
        return copy(s, { custom: s.custom.concat({ id: 'c' + n, text: clean }) });
    }
    // Une ligne ajoutée disparaît pour de bon ; une ligne de départ est mise de côté (restore la rend).
    function remove(s, id) {
        var own = s.custom.some(function (c) { return c.id === id; });
        return copy(s, {
            checked: without(s.checked, id),
            custom: s.custom.filter(function (c) { return c.id !== id; }),
            removed: own ? s.removed : without(s.removed, id).concat(id)
        });
    }
    function restore(s) { return copy(s, { removed: [] }); }
    // Le compte porte sur les seules lignes visibles (`visible` : leurs ids).
    function count(s, visible) {
        return { done: visible.filter(function (id) { return s.checked.indexOf(id) >= 0; }).length, total: visible.length };
    }

    return { MAX_TEXT: MAX_TEXT, normalize: normalize, forWeek: forWeek, toggle: toggle, add: add, remove: remove, restore: restore, count: count };
}));
