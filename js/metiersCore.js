// =========================================================================
// === TORAHAXE — TORAH ET MÉTIER (cœur : recherche, filtres, regroupements ; sans DOM) ===
// =========================================================================
// Les fiches sont dans js/metiersData.js. Ici : la recherche (sans accents ni majuscules, hébreu sans voyelles), le filtre par famille de métiers, le rangement par époque ou par
// métier, et le contrôle des fiches (`problems`, que tests/metiersCore.test.js fait tourner). Testé dans tests/metiersCore.test.js ; l'écran est dans js/app/metiers.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MetiersCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var DATA = typeof module === 'object' && module.exports ? require('./metiersData.js') : MetiersData;
    var FICHES = DATA.FICHES;
    var CATEGORIES = DATA.CATEGORIES;
    var ERAS = DATA.ERAS;
    var TYPES = DATA.TYPES;

    // Pour chercher sans se soucier de l'orthographe : sans accents, sans majuscules, sans apostrophes ni tirets ; l'hébreu sans voyelles ni signes de cantillation.
    function normalize(s) {
        return String(s == null ? '' : s)
            .normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '')
            .toLowerCase()
            .replace(/['’`\-]/g, '')
            .replace(/œ/g, 'oe')
            .replace(/\s+/g, ' ')
            .trim();
    }

    var byIdMap = {};
    FICHES.forEach(function (f) {
        byIdMap[f.id] = f;
        // Tout ce sur quoi on cherche : le nom, le métier, le lieu, la source, l'histoire.
        f.hay = normalize([f.fr, f.he, f.job, f.when, f.src, f.story].join(' '));
        f.nameKey = normalize(f.fr + ' ' + f.he);
    });

    function get(id) { return byIdMap[id] || null; }
    function category(id) { return CATEGORIES.filter(function (c) { return c.id === id; })[0] || null; }
    function era(id) { return ERAS.filter(function (e) { return e.id === id; })[0] || null; }
    function type(id) { return TYPES.filter(function (t) { return t.id === id; })[0] || null; }

    // Les fiches qui répondent à la recherche (tous les mots, dans n'importe quel ordre) et à la famille de métiers (« all » : toutes). Dans l'ordre des données ; les fiches dont le nom
    // contient la recherche passent en tête.
    function search(query, cat) {
        var words = normalize(query).split(' ').filter(Boolean);
        var list = FICHES.filter(function (f) {
            if (cat && cat !== 'all' && f.cat !== cat) return false;
            return words.every(function (w) { return f.hay.indexOf(w) >= 0; });
        });
        if (!words.length) return list;
        var q = words.join(' ');
        var named = list.filter(function (f) { return f.nameKey.indexOf(q) >= 0; });
        return named.concat(list.filter(function (f) { return named.indexOf(f) < 0; }));
    }

    // Les fiches rangées par époque : [{ era, items }], dans l'ordre des époques ; une époque sans fiche n'apparaît pas.
    function byEra(list) {
        return ERAS.map(function (e) {
            return { era: e, items: list.filter(function (f) { return f.era === e.id; }) };
        }).filter(function (g) { return g.items.length > 0; });
    }

    // Les fiches rangées par famille de métiers : [{ cat, items }].
    function byCategory(list) {
        return CATEGORIES.map(function (c) {
            return { cat: c, items: list.filter(function (f) { return f.cat === c.id; }) };
        }).filter(function (g) { return g.items.length > 0; });
    }

    // Le contrôle des fiches : la liste des défauts (vide si tout va bien). `refs` (facultatif) permet de vérifier les liens : { gen: id => bool, tr: id => bool }.
    function problems(refs) {
        var out = [];
        var seen = {};
        var cats = CATEGORIES.map(function (c) { return c.id; });
        var eras = ERAS.map(function (e) { return e.id; });
        var types = TYPES.map(function (t) { return t.id; });
        FICHES.forEach(function (f) {
            var tag = f.id || '(sans identifiant)';
            if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.id || '')) out.push(tag + ' : identifiant');
            if (seen[f.id]) out.push(tag + ' : identifiant en double');
            seen[f.id] = true;
            ['fr', 'he', 'job', 'when', 'src', 'story', 'lesson'].forEach(function (k) {
                if (typeof f[k] !== 'string' || f[k].trim().length < (k === 'he' ? 2 : 3)) out.push(tag + ' : « ' + k + ' » manquant');
            });
            if (cats.indexOf(f.cat) < 0) out.push(tag + ' : famille de métiers inconnue');
            (f.also || []).forEach(function (c) { if (cats.indexOf(c) < 0 || c === f.cat) out.push(tag + ' : « also » : ' + c); });
            if (eras.indexOf(f.era) < 0) out.push(tag + ' : époque inconnue');
            if (types.indexOf(f.type) < 0) out.push(tag + ' : type de source inconnu');
            if (f.f !== undefined && f.f !== true) out.push(tag + ' : « f » vaut true ou n\'existe pas');
            if (f.open) {
                if (f.open.k === 'tanakh') { if (!(typeof f.open.file === 'string' && Number.isInteger(f.open.fc) && f.open.fc >= 0)) out.push(tag + ' : source du Tanakh'); }
                else if (f.open.k === 'talmud') { if (!(typeof f.open.id === 'string' && /^\d+[ab]$/.test(f.open.label || ''))) out.push(tag + ' : source du Talmud'); }
                else out.push(tag + ' : type de lien de la source');
            }
            if (refs) {
                if (f.gen && !refs.gen(f.gen)) out.push(tag + ' : « gen » inconnu de l\'arbre');
                if (f.tr && !refs.tr(f.tr)) out.push(tag + ' : « tr » inconnu de la chaîne');
            }
        });
        return out;
    }

    return {
        CATEGORIES: CATEGORIES, ERAS: ERAS, TYPES: TYPES, FICHES: FICHES,
        get: get, category: category, era: era, type: type, normalize: normalize,
        search: search, byEra: byEra, byCategory: byCategory, problems: problems
    };
}));
