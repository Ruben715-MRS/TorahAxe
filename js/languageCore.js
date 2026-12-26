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
        { id: 'fr', flag: '🇫🇷', name: 'Français', locale: 'fr-FR', dir: 'ltr', ready: true },
        { id: 'en', flag: '🇬🇧', name: 'English', locale: 'en-US', dir: 'ltr', ready: true },
        { id: 'he', flag: '🇮🇱', name: 'עברית', locale: 'he-IL', dir: 'rtl', ready: false, sources: true }
    ];
    var STORE_KEY = 'torahaxe_lang';

    function get(id) {
        for (var i = 0; i < LANGUAGES.length; i++) if (LANGUAGES[i].id === id) return LANGUAGES[i];
        return null;
    }
    function ready() { return LANGUAGES.filter(function (l) { return l.ready; }); }

    // La langue du téléphone, c'est-à-dire la première de ses langues préférées : le français s'il est en français, l'anglais pour toute autre langue.
    // Langue inconnue (aucune liste) : le français. Le nom et l'image de présentation suivent la même idée (TorahAxis hors téléphone en français).
    function deviceLanguage(preferred) {
        var first = preferred && preferred[0];
        if (!first) return BASE;
        return String(first).slice(0, 2).toLowerCase() === BASE ? BASE : 'en';
    }

    // La langue à employer. `stored` : le choix fait dans les Réglages ; `search` : la partie « ?… » de l'adresse ; `dev` : poste de développement ;
    // `preferred` : les langues du téléphone, suivies tant qu'aucun choix n'est fait (ou que le choix n'est pas ouvert au public).
    function choose(stored, search, dev, preferred) {
        var m = dev && /[?&]lang=([a-z]{2})\b/.exec(search || '');
        if (m && get(m[1])) return m[1];
        var l = get(stored);
        return l && l.ready ? l.id : deviceLanguage(preferred);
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

    // L'office du soir en anglais : « Arvit » (celui des fichiers ui/en*.js) ou « Maariv », au choix dans les Réglages.
    var EVENING_KEY = 'torahaxe_evening_name_v1';
    var EVENING_NAMES = ['Arvit', 'Maariv'];
    var EVENING_DEFAULT = 'Maariv';
    function eveningName(stored) { return EVENING_NAMES.indexOf(stored) >= 0 ? stored : EVENING_DEFAULT; }
    // Remplace « Arvit » dans toutes les valeurs d'un fichier de langue (jamais dans les clés, qui sont françaises).
    function renameEvening(node, name) {
        if (typeof node === 'string') return name === 'Arvit' ? node : node.replace(/\bArvit\b/g, name);
        if (node && typeof node === 'object') Object.keys(node).forEach(function (k) { node[k] = renameEvening(node[k], name); });
        return node;
    }

    // L'heure en anglais : sur 12 h (AM/PM, par défaut) ou sur 24 h, au choix dans les Réglages. En français, toujours 24 h.
    var HOUR_KEY = 'torahaxe_hour_format_v1';
    function hourFormat(stored) { return stored === '24' ? '24' : '12'; }

    // Poids et mesures en anglais : américains (lb, ft, gal ; par défaut) ou métriques, au choix dans les Réglages. En français, toujours métriques.
    var UNITS_KEY = 'torahaxe_units_v1';
    function unitSystem(stored) { return stored === 'metric' ? 'metric' : 'us'; }
    // Pose les textes propres à un réglage (`over`) par-dessus ceux du fichier de langue.
    function overlay(node, over) {
        Object.keys(over || {}).forEach(function (k) {
            var v = over[k];
            if (v && typeof v === 'object') node[k] = overlay(node[k] || {}, v);
            else node[k] = v;
        });
        return node;
    }

    // Les textes traduits (Tanakh, Michna, Talmud…) d'une langue ont leur propre dossier, data/<langue>/, avec la même arborescence que data/ :
    // l'hébreu n'est jamais dupliqué (packs de l'application native : scripts/dataPacks.js). `path` est relatif à data/.
    function textPath(lang, path) { return 'data/' + (lang === BASE ? '' : lang + '/') + path; }

    return { BASE: BASE, LANGUAGES: LANGUAGES, STORE_KEY: STORE_KEY, get: get, ready: ready, choose: choose, format: format, phrase: phrase, textPath: textPath, EVENING_KEY: EVENING_KEY, EVENING_NAMES: EVENING_NAMES, eveningName: eveningName, HOUR_KEY: HOUR_KEY, hourFormat: hourFormat, renameEvening: renameEvening, UNITS_KEY: UNITS_KEY, unitSystem: unitSystem, overlay: overlay };
}));
