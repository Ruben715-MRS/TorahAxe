// =========================================================================
// === TORAHAXE — LE DICTIONNAIRE AU TOUCHER DE LA MICHNA (recherche, sans DOM) ===
// =========================================================================
// La Michna est écrite en hébreu rabbinique : le dictionnaire hébreu de la Bible (js/lexiconCore.js) ne connaît pas des mots aussi courants que חַיָּב (« tenu de, redevable »),
// פָּטוּר (« exempt ») ou טָמֵא dans leur sens michnaïque. Le toucher d'un mot de la Michna (js/app/reader-lookup.js) cherche donc dans cet ordre :
//   1. le dictionnaire biblique, comme avant : s'il connaît le mot (écriture exacte ou forme), sa fiche est inchangée ;
//   2. sinon le dictionnaire de la Guémara (js/gemaraCore.js), qui compte les mots de l'hébreu rabbinique ;
//   3. sinon le glossaire du Siddour (js/siddurLexiconCore.js), qui a aussi des mots de la Michna ;
//   4. sinon ce que le dictionnaire biblique propose de plus proche (mots voisins), ou rien.
// Écriture défective : la Michna vocalisée écrit חַיָּבִין (un seul י) là où la Guémara écrit חַיָּיבִין. Les deux dictionnaires sont donc comparés SANS les lettres י et ו
// (le squelette consonantique), l'écriture exacte passant toujours avant. Le squelette n'est utilisé que si le mot compte au moins trois lettres, et seulement quand le mot
// n'est pas déjà connu tel quel : ainsi une collision (חוֹב « dette » et חַיָּב « tenu » ont le même squelette) montre les deux fiches, sans rien deviner de plus.
// Les préfixes collés (שֶׁחַיָּב, וְחַיָּב) ne sont retirés que si le mot entier n'a rien donné.
// Même réponse que LexiconCore.lookup : { word, key, direct, moreDirect, near }. Une entrée de la Guémara y devient une entrée du dictionnaire biblique
// (he, tr, fr, note, root, level) marquée `gemara: true` et portant sa catégorie (`cat`) pour que l'écran l'étiquette.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./gemaraCore.js'), require('./lexiconCore.js'), require('./siddurLexiconCore.js'));
    else root.MichnaLexicon = factory(root.GemaraCore, root.LexiconCore, root.SiddurLexicon);
})(typeof self !== 'undefined' ? self : this, function (Gemara, Lexicon, Siddur) {
    'use strict';

    var norm = Lexicon.normalizeHebrew;
    var MAX = 4;

    function skeleton(key) { return key.replace(/[יו]/g, ''); }

    // Les mots seuls de la Guémara (pas les expressions), indexés par écriture exacte et par squelette : { exact, bone }.
    var index = null;
    function build() {
        index = { exact: {}, bone: {} };
        Gemara.ENTRIES.forEach(function (e) {
            if (e.wordKeys && e.wordKeys.length > 1) return;
            var keys = [e.key];
            e.forms.forEach(function (f) { var k = norm(f); if (k) keys.push(k); });
            var seen = {};
            keys.forEach(function (k) {
                if (!seen[k]) { seen[k] = true; (index.exact[k] = index.exact[k] || []).push(e); }
                var b = skeleton(k);
                if (b.length >= 2 && !seen['~' + b]) { seen['~' + b] = true; (index.bone[b] = index.bone[b] || []).push(e); }
            });
        });
    }

    // Les écritures à essayer : le mot tel quel, puis sans un ou deux préfixes collés.
    function variants(key) {
        var out = [key];
        for (var n = 1; n <= 2; n++) {
            if (key.length - n < 3 || Gemara.PREFIXES.indexOf(key.charAt(n - 1)) < 0) break;
            out.push(key.slice(n));
        }
        return out;
    }

    // Les entrées de la Guémara pour un mot, dans l'ordre : écriture exacte, puis même squelette. Rend [] si le mot n'est connu d'aucune façon.
    function gemaraOwn(key) {
        if (!index) build();
        var vs = variants(key);
        for (var i = 0; i < vs.length; i++) {
            var exact = index.exact[vs[i]] || [];
            var b = vs[i].length >= 3 ? skeleton(vs[i]) : '';
            var loose = (b.length >= 2 ? index.bone[b] || [] : []).filter(function (e) { return exact.indexOf(e) < 0; });
            var all = exact.concat(loose);
            if (all.length) return all;
        }
        return [];
    }

    function asEntry(e) {
        return { id: 'g' + e.id, gemara: true, he: e.he, tr: e.tr, cat: e.cat, pos: null, fr: e.fr, note: e.note || null, root: e.root || null, level: 0, tier: e.tier };
    }

    function lookup(word) {
        var key = norm(word);
        if (!key) return null;
        var bib = Lexicon.lookup(word);
        if (bib && bib.direct.length) return bib;
        var own = gemaraOwn(key);
        if (own.length) return { word: word, key: key, direct: own.slice(0, MAX).map(asEntry), moreDirect: Math.max(0, own.length - MAX), near: [] };
        var sid = Siddur.own(word);
        if (sid.length) return { word: word, key: key, direct: sid.slice(0, MAX), moreDirect: Math.max(0, sid.length - MAX), near: [] };
        return bib;
    }

    return { lookup: lookup, own: gemaraOwn, skeleton: skeleton };
});
