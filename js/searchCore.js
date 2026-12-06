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

    // --- Les graphies voisines ---------------------------------------------------------------------------------------------------------------
    // Le même mot s'écrit de plusieurs façons en français (Hanouka, Hanukkah, Chanukah…). Chaque ligne est un groupe de graphies équivalentes, écrites
    // comme `normalize` les voit (sans accents, en minuscules). Un mot tapé qui est l'une d'elles, ou le début de l'une d'elles (on tape encore), fait
    // aussi chercher les autres. Les noms propres de personnes ne sont pas dans la table : on les cherche tels que l'app les écrit.
    var ALIASES = [
        'hanouka hanoukka hanukkah hanukah hanuka chanukah chanouka chanoukah chanuka hanouca',
        'kippour kipour kippur kipur', 'yom youm', 'roch rosh', 'hodech hodesh chodesh', 'hachana hashana hashanah',
        'chabbat shabbat shabbath sabbat chabat shabat shabbos', 'souccot soukkot sukkot succot soucot sukkos',
        'pessah pesach pessach pesah passah', 'chavouot shavouot shavuot shavuos', 'pourim purim', 'tichri tishri tishrei',
        'tamouz tammuz tamuz', 'elloul elul', 'nissan nisan',
        'chema shema shma', 'amida amidah', 'kiddouch kidouch kiddush kidush', 'havdala havdalah', 'kaddich kaddish kadich kadish',
        'hallel halel', 'birkat birkath birkas', 'hamazon mazon', 'tefila tefilla tfila tefillah', 'tehilim tehillim psaumes psaume',
        'mezouza mezuza mezuzah', 'mitsva mitzva mitzvah mitsvah', 'cheva sheva', 'berakhot berachot brachot berakhoth brakhot',
        'brit brith bris', 'mila milah', 'pidyon pidion', 'cohen kohen cohane', 'torah tora', 'siddour siddur sidour',
        'tikoun tikkun tikun', 'selihot slihot selichot slichot', 'zemirot zmirot', 'mikve mikveh miqve mikva',
        'techouva teshouva teshuva tchouva', 'ketoret qetoret ktoret', 'hassidout hasidout hasidut hassidut',
        'guemara gemara gemarah', 'michna mishna mishnah', 'tanakh tanach tanak', 'chaharit shaharit chacharit shacharit',
        'minha mincha minkha', 'arvit maariv', 'moussaf mussaf musaf', 'haggada haggadah aggada', 'tachlich tashlich',
        'kapparot kaparot kapara', 'rachi rashi', 'rambam maimonide maimonides', 'esther ester', 'tichabav tishabav'
    ].map(function (g) { return g.split(' ').map(normalize).filter(Boolean); });

    function aliasesOf(word) {
        var out = [];
        ALIASES.forEach(function (g) {
            var hit = g.some(function (m) { return m === word || (word.length >= 3 && m.indexOf(word) === 0); });
            if (hit) g.forEach(function (m) { if (m !== word && out.indexOf(m) === -1) out.push(m); });
        });
        return out;
    }
    // Les requêtes à essayer : celle qui a été tapée, puis la même avec un mot remplacé par une graphie voisine (un mot à la fois, pas de produit).
    function variants(query) {
        var raw = String(query == null ? '' : query).trim();
        var w = words(raw);
        if (!w.length) return [];
        var out = [raw];
        w.forEach(function (word, i) {
            aliasesOf(word).forEach(function (alt) {
                var v = w.slice();
                v[i] = alt;
                out.push(v.join(' '));
            });
        });
        return out.slice(0, 40);
    }
    // Lance `search(requête)` pour chaque graphie et réunit les résultats : celui qui correspond à la saisie d'origine d'abord, sans doublon
    // (`keyOf(résultat)`) ; si les résultats portent un `rank`, ils sont ensuite classés par rang (tri stable).
    function searchAll(query, search, keyOf) {
        var seen = {}, out = [];
        variants(query).forEach(function (v) {
            (search(v) || []).forEach(function (r) {
                var k = keyOf(r);
                if (seen[k]) return;
                seen[k] = true;
                out.push(r);
            });
        });
        if (out.length && typeof out[0].rank === 'number') out = out.map(function (r, i) { return { r: r, i: i }; }).sort(function (a, b) { return a.r.rank - b.r.rank || a.i - b.i; }).map(function (x) { return x.r; });
        return out;
    }

    // Les outils : `entries` = { id: { he, fr, desc, kw } }. Tous les mots tapés doivent se trouver dans le nom, la description ou les mots-clés.
    function matchEntries(entries, query) {
        var vs = variants(query).map(words);
        if (!vs.length) return [];
        return Object.keys(entries).map(function (id) { return Object.assign({ id: id }, entries[id]); }).filter(function (e) {
            var hay = normalize((e.fr || '') + ' ' + (e.desc || '') + ' ' + (e.kw || '')) + ' ' + (e.he || '');
            return vs.some(function (w) { return w.every(function (x) { return hay.indexOf(x) !== -1; }); });
        });
    }

    // Découpe `text` en morceaux { text, hit } : hit = vrai pour ce qui correspond à un mot tapé (sans tenir compte des accents ni des majuscules).
    function highlight(text, query) {
        text = String(text == null ? '' : text);
        var w = [];
        variants(query).forEach(function (v) { words(v).forEach(function (x) { if (w.indexOf(x) === -1) w.push(x); }); });   // la saisie et ses graphies voisines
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

    return { normalize: normalize, words: words, variants: variants, aliasesOf: aliasesOf, searchAll: searchAll, matchEntries: matchEntries, highlight: highlight, groups: groups };
}));
