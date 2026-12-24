// =========================================================================
// === TORAHAXE — LE MOT JUSTE (cœur : recherche, sans DOM) ===
// =========================================================================
// Le dictionnaire inversé français → hébreu. Les entrées sont dans js/motJusteData.js ; ici : la recherche (mêmes tolérances d'écriture que le
// glossaire, js/glossaryCore.js), l'ordre d'affichage et les mots français d'une fiche du glossaire. Testé dans tests/motJusteCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./motJusteData.js'), require('./glossaryCore.js'));
    else root.MotJusteCore = factory(MotJusteData, GlossaryCore);
}(typeof self !== 'undefined' ? self : this, function (DATA, G) {
    'use strict';

    var ENTRIES = DATA.ENTRIES;
    var CATEGORIES = DATA.CATEGORIES;

    // Les clés de chaque entrée : les mots français, la transcription et les autres écritures, avec et sans réduction phonétique.
    // `reindex` les refait quand les mots changent de langue (js/app/translations.js).
    function reindex() { ENTRIES.forEach(function (e, i) {
        e.index = i;
        var names = e.fr.concat([e.tr], e.alias);
        e.keys = names.map(G.fold);
        e.rawKeys = names.map(G.normalize);
        e.heKey = G.normalize(e.he);
        e.noteKey = G.fold(e.note);
        e.sortKey = G.normalize(e.fr[0]);
    }); }
    reindex();

    function byAlpha(a, b) { return a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : a.index - b.index; }

    // La liste d'une catégorie (ou de tout) : les livres dans l'ordre de la Bible, le reste par ordre alphabétique du premier mot français.
    function list(cat) {
        var out = ENTRIES.filter(function (e) { return !cat || cat === 'all' || e.cat === cat; });
        return cat === 'livres' ? out : out.slice().sort(byAlpha);
    }

    // Un mot cherché commence-t-il le nom, ou l'un des mots du nom (« prêtre » dans « grand prêtre ») ?
    function startsWord(key, w) { return key.indexOf(w) === 0 || key.indexOf(' ' + w) >= 0; }

    // Le rang d'une entrée pour un mot cherché (plus petit = mieux) ; null si le mot n'y est pas. `withNote` : chercher aussi dans la précision.
    function rank(e, w, raw, withNote) {
        if (e.keys.indexOf(w) >= 0 || e.rawKeys.indexOf(raw) >= 0 || (raw && e.heKey === raw)) return 0;
        var i;
        for (i = 0; i < e.keys.length; i++) if ((w && startsWord(e.keys[i], w)) || (raw && startsWord(e.rawKeys[i], raw))) return 1;
        if (raw && /[א-ת]/.test(raw) && e.heKey.indexOf(raw) >= 0) return 2;
        for (i = 0; i < e.keys.length; i++) if ((w.length >= 3 && e.keys[i].indexOf(w) >= 0) || (raw.length >= 3 && e.rawKeys[i].indexOf(raw) >= 0)) return 2;
        if (withNote && w.length >= 3 && e.noteKey.indexOf(w) >= 0) return 3;
        return null;
    }

    // La recherche : tous les mots saisis doivent se trouver. Les petits mots de liaison (« des », « de ») ne sont pas exigés.
    // Options : { namesOnly: true } ne cherche pas dans les précisions.
    function search(query, cat, options) {
        var pool = list(cat);
        var raw = String(query == null ? '' : query).trim();
        if (!raw) return pool;
        var all = raw.split(/\s+/).filter(Boolean);
        var words = all.filter(function (w) { return !/^(de|des|du|la|le|les|d'|l'|the|of)$/i.test(w); });
        if (!words.length) words = all;
        var withNote = !(options && options.namesOnly);
        var scored = [];
        pool.forEach(function (e) {
            var total = 0;
            for (var i = 0; i < words.length; i++) {
                var r = rank(e, G.fold(words[i]), G.normalize(words[i]), withNote);
                if (r === null) return;
                total += r;
            }
            scored.push({ e: e, score: total });
        });
        scored.sort(function (a, b) { return a.score - b.score || byAlpha(a.e, b.e); });
        return scored.map(function (s) { return s.e; });
    }

    // Les mots français d'une fiche du glossaire (sans les adjectifs), sans doublon.
    function wordsFor(glossId) {
        var out = [];
        ENTRIES.forEach(function (e) {
            if (e.gloss !== glossId || e.cat === 'adjectifs') return;
            e.fr.forEach(function (w) { if (out.indexOf(w) < 0) out.push(w); });
        });
        return out;
    }

    return { ENTRIES: ENTRIES, CATEGORIES: CATEGORIES, list: list, search: search, wordsFor: wordsFor, reindex: reindex };
}));
