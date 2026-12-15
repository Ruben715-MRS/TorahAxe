// =========================================================================
// === TORAHAXE — LE FIL DE CITATIONS DU JOUR (pur, sans DOM, testé) ===
// =========================================================================
// Un fil plein écran où l'on glisse d'une citation à l'autre, mais FINI : une poignée de citations par jour (7 par défaut), puis un écran de fin.
// Pas de défilement sans fin : c'est la promesse de l'écran.
//  - la première est la citation du jour (celle de la carte de l'accueil et du widget), si elle convient au thème choisi ;
//  - les suivantes sont tirées parmi les autres, dans un ordre mélangé qui ne dépend QUE du jour (rouvrir le fil dans la journée redonne le même fil) ;
//  - les citations de saison (data/citations.json, champ `quand`) n'y sont que dans leur saison, comme pour la citation du jour ;
//  - `theme` (facultatif) : seules les citations qui portent ce thème (« confiance », « paix »…).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quoteOfDayCore.js'));
    else root.QuoteFeedCore = factory(root.QuoteOfDayCore);
}(typeof self !== 'undefined' ? self : this, function (Q) {
    'use strict';

    var DEFAULT_SIZE = 7;

    // Un petit générateur déterministe (mulberry32) : même graine, même suite.
    function rng(seed) {
        var a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function shuffled(list, seed) {
        var out = list.slice();
        var rand = rng(seed);
        for (var i = out.length - 1; i > 0; i--) {
            var j = Math.floor(rand() * (i + 1));
            var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        }
        return out;
    }

    // Les citations qui peuvent figurer dans le fil ce jour-là (de saison seulement en saison, du thème choisi s'il y en a un).
    function eligible(citations, h, theme) {
        return (citations || []).filter(function (c) {
            if (c.quand && !Q.inSeason(c, h)) return false;
            return !theme || (c.themes || []).indexOf(theme) >= 0;
        });
    }

    // Le fil du jour `fixed` (jour fixe, date hébraïque `h`) : au plus `size` citations, sans doublon.
    function feed(fixed, citations, h, opts) {
        opts = opts || {};
        var size = opts.size > 0 ? Math.floor(opts.size) : DEFAULT_SIZE;
        if (!Number.isInteger(fixed) || !Array.isArray(citations)) return [];
        var pool = eligible(citations, h, opts.theme);
        var day = Q.pick(fixed, citations, h);
        var out = [];
        if (day && pool.some(function (c) { return c.id === day.id; })) out.push(day);
        // La graine mêle le jour et le thème : un autre thème donne un autre ordre.
        var seed = fixed * 2654435761 + hash(opts.theme || '');
        shuffled(pool.filter(function (c) { return !day || c.id !== day.id; }), seed).forEach(function (c) { if (out.length < size) out.push(c); });
        return out.slice(0, size);
    }

    function hash(s) {
        var h = 5381;
        for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
        return h;
    }

    // Les thèmes proposés pour filtrer, les plus fournis d'abord (au moins `min` citations, au plus `max` thèmes) : [{ theme, count }].
    function themes(citations, min, max) {
        var counts = {};
        (citations || []).forEach(function (c) { (c.themes || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
        return Object.keys(counts)
            .filter(function (t) { return counts[t] >= (min || 5); })
            .sort(function (a, b) { return counts[b] - counts[a] || (a < b ? -1 : 1); })
            .slice(0, max || 8)
            .map(function (t) { return { theme: t, count: counts[t] }; });
    }

    return { DEFAULT_SIZE: DEFAULT_SIZE, feed: feed, themes: themes, eligible: eligible, shuffled: shuffled };
}));
