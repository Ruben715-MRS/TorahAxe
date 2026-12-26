// =========================================================================
// === « AVANT CHABBAT » : L'ÉTAT DE LA LISTE DES PRÉPARATIFS ===
// =========================================================================
// La liste affichée sous la carte du vendredi sur l'accueil (js/app/shabbat-prep.js). Pur : testable sous `npm test`.
// Elle sert aussi la veille des fêtes (itemsFor dit quelles lignes).
// État : { week (jour fixe du Chabbat ou de la fête préparés), checked: [ids], custom: [{ id, text }], removed: [ids des lignes de départ retirées] }.
// Les coches repartent de zéro à chaque veille ; les lignes ajoutées et retirées restent.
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

    // Les lignes de départ qui valent pour cette veille. o : { feast (la fête qui commence : 'roshhachana' | 'kippour' | 'pessah' | 'chavouot' | 'souccot' |
    // 'chemini' | 'simhat', ou null), shabbat (demain est Chabbat), then (la fête qui commence à la sortie de ce Chabbat, ou null), last (7e jour de Pessah),
    // erouv (la fête touche au Chabbat qui la suit) }. Une veille de Chabbat suivie d'une fête prépare les deux.
    function itemsFor(o) {
        var feast = o.feast || o.then || null, kippour = o.feast === 'kippour', out = {};
        function put(list) { list.forEach(function (id) { out[id] = true; }); }
        put(['lumieres', 'plata', 'frigo', 'douche', 'habits', 'telephone', 'tsedaka', 'bougies']);
        if (!kippour) put(['plats', 'vin', 'table', feast === 'pessah' && o.feast ? 'matsot' : 'hallot']);
        if (o.shabbat) put(['poches']);
        if (!o.feast) put(['paracha']);
        if (o.erouv) put(['erouv']);
        if (feast) put(['flamme']);
        if (feast === 'roshhachana') put(['simanim', 'fruit', 'hatarat']);
        if (kippour) put(['mafseket', 'pardon', 'mikve', 'blanc', 'chaussures', 'yizkor']);
        if (feast === 'pessah' && !o.last) put(['hamets', 'seder', 'haggada', 'matsot']);
        if (feast === 'pessah' && o.last) put(['yizkor']);
        if (feast === 'chavouot') put(['lait', 'tikoun', 'yizkor']);
        if (feast === 'souccot') put(['soucca', 'loulav']);
        if (feast === 'chemini') put(['yizkor']);
        return Object.keys(out);
    }

    return { itemsFor: itemsFor, MAX_TEXT: MAX_TEXT, normalize: normalize, forWeek: forWeek, toggle: toggle, add: add, remove: remove, restore: restore, count: count };
}));
