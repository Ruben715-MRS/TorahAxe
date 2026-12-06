// =========================================================================
// === TORAHAXE — RECHERCHE GLOBALE (calculs purs, sans DOM) ===
// =========================================================================
// La feuille de recherche (js/app/global-search.js) réunit plusieurs sources : les prières du siddour (SiddurCore.searchSections), les outils de
// l'accueil, la chronologie et le glossaire. Ce fichier tient ce qu'elles ont en commun : la façon de comparer deux textes (sans accents ni
// majuscules), le filtre des outils, le surlignage de ce qui a été tapé et le rangement des résultats par type. Testé dans tests/searchCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SearchCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Une lettre sans accent, en minuscule ; les signes qui séparent deux mots (apostrophe, trait d'union) deviennent des espaces.
    function foldChar(c) {
        var f = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        if (/['’‑-]/.test(f)) return ' ';
        return f;
    }
    function normalize(s) {
        var out = '';
        String(s == null ? '' : s).split('').forEach(function (c) { out += foldChar(c); });
        return out;
    }
    function words(query) { return normalize(query).split(/\s+/).filter(Boolean); }

    // Les outils : `entries` = { id: { he, fr, desc, kw } }. Tous les mots tapés doivent se trouver dans le nom, la description ou les mots-clés.
    function matchEntries(entries, query) {
        var w = words(query);
        if (!w.length) return [];
        return Object.keys(entries).map(function (id) { return Object.assign({ id: id }, entries[id]); }).filter(function (e) {
            var hay = normalize((e.fr || '') + ' ' + (e.desc || '') + ' ' + (e.kw || '')) + ' ' + (e.he || '');
            return w.every(function (x) { return hay.indexOf(x) !== -1; });
        });
    }

    // Découpe `text` en morceaux { text, hit } : hit = vrai pour ce qui correspond à un mot tapé (sans tenir compte des accents ni des majuscules).
    function highlight(text, query) {
        text = String(text == null ? '' : text);
        var w = words(query);
        if (!w.length || !text) return [{ text: text, hit: false }];
        var folded = '', map = [];                        // map[i] : l'indice, dans `text`, de la lettre i du texte simplifié
        text.split('').forEach(function (c, i) { var f = foldChar(c); for (var k = 0; k < f.length; k++) { folded += f.charAt(k); map.push(i); } });
        var on = new Array(text.length + 1).join('0').split('').map(function () { return false; });
        w.forEach(function (x) {
            var at = folded.indexOf(x);
            while (at !== -1) {
                for (var j = at; j < at + x.length; j++) on[map[j]] = true;
                at = folded.indexOf(x, at + 1);
            }
        });
        var parts = [];
        text.split('').forEach(function (c, i) {
            var last = parts[parts.length - 1];
            if (last && last.hit === on[i]) last.text += c; else parts.push({ text: c, hit: on[i] });
        });
        return parts;
    }

    // Range les résultats : `parts` = [{ id, title, items }] dans l'ordre voulu ; les types vides disparaissent, chacun est coupé à `max` éléments
    // (`more` dit combien ont été laissés de côté).
    function groups(parts, max) {
        return (parts || []).filter(function (p) { return p && p.items && p.items.length; }).map(function (p) {
            return { id: p.id, title: p.title, items: p.items.slice(0, max), more: Math.max(0, p.items.length - max) };
        });
    }

    return { normalize: normalize, words: words, matchEntries: matchEntries, highlight: highlight, groups: groups };
}));
