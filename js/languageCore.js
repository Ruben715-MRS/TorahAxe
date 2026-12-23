// =========================================================================
// === TORAHAXE — LANGUES : règles pures, sans DOM ni réseau, testées ===
// =========================================================================
// Le français est la langue de base : il est écrit dans le code et dans ui/fr.json, et sert de repli pour tout ce qu'une autre langue n'a pas encore.
// Une autre langue est un fichier `ui/<langue>.js` qui pose `TORAHAXE_UI = { strings: { clés de ui/fr.json }, phrases: { « texte français » : traduction } }`.
// Ajouter une langue : docs/langues.md. `ready: false` : langue en préparation, invisible du public (essai sur un poste de développement : ?lang=en).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.LanguageCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var BASE = 'fr';
    var LANGUAGES = [
        { id: 'fr', name: 'Français', locale: 'fr-FR', dir: 'ltr', ready: true },
        { id: 'en', name: 'English', locale: 'en-US', dir: 'ltr', ready: false }
    ];
    var STORE_KEY = 'torahaxe_lang';

    function get(id) {
        for (var i = 0; i < LANGUAGES.length; i++) if (LANGUAGES[i].id === id) return LANGUAGES[i];
        return null;
    }
    function ready() { return LANGUAGES.filter(function (l) { return l.ready; }); }

    // La langue à employer. `stored` : le choix gardé sur l'appareil ; `search` : la partie « ?… » de l'adresse ; `dev` : poste de développement.
    // Une langue inconnue, ou pas encore ouverte au public, donne le français.
    function choose(stored, search, dev) {
        var m = dev && /[?&]lang=([a-z]{2})\b/.exec(search || '');
        if (m && get(m[1])) return m[1];
        var l = get(stored);
        return l && l.ready ? l.id : BASE;
    }

    // « Bonjour {nom} » : chaque {nom} connu est remplacé, en une seule passe (une valeur qui contient elle-même des accolades reste intacte).
    // « {n:ord} » : le nombre ordinal, tel que l'anglais l'écrit (1st, 2nd, 3rd, 11th).
    function ordinal(value) {
        var n = Number(value);
        if (!Number.isInteger(n) || n < 0) return String(value);
        var tens = n % 100;
        return n + (tens > 10 && tens < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    }
    function format(text, params) {
        if (!params) return text;
        return text.replace(/\{(\w+)(:ord)?\}/g, function (all, k, ord) { return !Object.prototype.hasOwnProperty.call(params, k) ? all : ord ? ordinal(params[k]) : String(params[k]); });
    }

    // La traduction d'un texte français écrit dans le code, ou ce texte lui-même.
    function phrase(pack, text) {
        var p = pack && pack.phrases;
        return p && Object.prototype.hasOwnProperty.call(p, text) && p[text] ? p[text] : text;
    }

    // Les textes traduits (Tanakh, Michna, Talmud…) d'une langue ont leur propre dossier, data/<langue>/, avec la même arborescence que data/ :
    // l'hébreu n'est jamais dupliqué, et chaque langue forme ses propres packs. `path` est relatif à data/.
    function textPath(lang, path) { return 'data/' + (lang === BASE ? '' : lang + '/') + path; }

    // Un pack de textes concerne-t-il cette langue ? Sans `lang`, il est commun à toutes (l'hébreu et ce qui l'accompagne).
    function packFor(pack, lang) { return !!pack && (!pack.lang || pack.lang === lang); }

    return { BASE: BASE, LANGUAGES: LANGUAGES, STORE_KEY: STORE_KEY, get: get, ready: ready, choose: choose, format: format, phrase: phrase, textPath: textPath, packFor: packFor };
}));
