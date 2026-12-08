// =========================================================================
// === CITATION DU JOUR (calcul pur) : une parole de sage, avec son contexte et ses sources ===
// =========================================================================
// Données : data/citations.json ({ v: 1, citations: [...] }). Chaque citation :
//   id          identifiant unique (« avot-1-14 ») ;
//   he          le texte hébreu ou araméen, vocalisé. Facultatif (absent quand la parole est une idée résumée, ou n'existe qu'en traduction). Plusieurs fragments :
//               séparés par « … ». Sur une source de la Michna, du Talmud ou du Tanakh que l'application contient, il est vérifié mot à mot par les tests ;
//   fr          la traduction française (ou le texte français, si le sage s'exprimait en français) ;
//   originale   { langue, texte } : la phrase dans la langue d'origine quand ce n'est ni l'hébreu, ni l'araméen, ni le français (anglais, espagnol, russe…) ;
//   fidelite    « texte » (les paroles mêmes du sage) ou « resume » (l'idée, résumée : la fiche le dit) ;
//   auteur, epoque ;  contexte, explication : quelques phrases chacun ;  themes : mots-clés ;
//   sources     [{ type: 'michna'|'tanakh'|'talmud'|'ouvrage', ref: « Pirkei Avot 1:14 », open? }]. La PREMIÈRE est celle où se trouve la citation ; les autres l'appuient.
//               `open` ouvre le texte dans l'application : michna { id, chapter, mishna }, tanakh { book, chapter, verse, to? } (`to` : dernier verset d'une suite, même chapitre), talmud { id, label } ;
//   quand       facultatif : [{ mois: 'Elul', du?, au? }] : la citation est de saison, elle ne sort que ces jours-là (mois hébraïque, jours du mois inclus). Sans `quand`, elle fait partie de la rotation ordinaire ;
//   relire      NOTE POUR LE DÉVELOPPEUR (à faire vérifier par un rav) : jamais affichée ;
//   verifie     NOTE POUR LE DÉVELOPPEUR : où le texte a été vérifié (une édition en ligne, par exemple), quand l'application ne contient pas la source : jamais affichée.
// Le choix du jour est déterministe (aucun état à garder) : la même citation, le même jour, pour tout le monde. Testé dans tests/quoteOfDayCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.QuoteOfDayCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SOURCE_TYPES = ['michna', 'tanakh', 'talmud', 'ouvrage'];
    var FIDELITES = ['texte', 'resume'];
    var MONTHS = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'AdarII', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];

    // Le texte hébreu sans voyelles ni signes de cantillation ni ponctuation : pour comparer deux textes. Le maqaf devient une espace.
    function plain(s) {
        return String(s).replace(/<[^>]*>/g, '').replace(/־/g, ' ').replace(/[֑-ׇ]/g, '').replace(/[^א-ת\s]/g, '').replace(/\s+/g, ' ').trim();
    }

    // L'hébreu à afficher : les voyelles restent, les signes de cantillation (téamim) s'en vont (lecture plus claire).
    function readable(s) {
        return String(s).replace(/<[^>]*>/g, '').replace(/[֑-ֽ֯]/g, '').replace(/\s+/g, ' ').trim();
    }

    // Les fragments d'un texte hébreu (« … » les sépare).
    function fragments(he) { return String(he).split('…').map(function (f) { return f.trim(); }).filter(Boolean); }

    function isText(x) { return typeof x === 'string' && x.trim().length > 0; }

    // Les défauts d'une citation, en clair ([] = valide).
    function entryProblems(c) {
        var p = [];
        var id = c && c.id;
        var tag = function (m) { p.push((id || '?') + ' : ' + m); };
        if (!c || typeof c !== 'object') return ['une citation n’est pas un objet'];
        if (!isText(c.id) || !/^[a-z0-9-]+$/.test(c.id)) tag('id absent ou invalide');
        if (!isText(c.fr)) tag('fr absent');
        if (c.he !== undefined && !isText(c.he)) tag('he vide');
        if (c.originale !== undefined && !(c.originale && isText(c.originale.langue) && isText(c.originale.texte))) tag('originale : { langue, texte } attendu');
        if (FIDELITES.indexOf(c.fidelite) === -1) tag('fidelite : « texte » ou « resume »');
        if (!isText(c.auteur)) tag('auteur absent');
        if (!isText(c.epoque)) tag('epoque absente');
        if (!isText(c.contexte)) tag('contexte absent');
        if (!isText(c.explication)) tag('explication absente');
        if (c.themes !== undefined && !(Array.isArray(c.themes) && c.themes.every(isText))) tag('themes : liste de textes');
        if (!Array.isArray(c.sources) || !c.sources.length) tag('au moins une source');
        else c.sources.forEach(function (s, i) {
            if (!s || SOURCE_TYPES.indexOf(s.type) === -1) { tag('source ' + (i + 1) + ' : type inconnu'); return; }
            if (!isText(s.ref)) tag('source ' + (i + 1) + ' : ref absente');
            var o = s.open;
            if (o === undefined) return;
            var ok = o && (s.type === 'michna' ? isText(o.id) && o.chapter >= 1 && o.mishna >= 1
                : s.type === 'tanakh' ? isText(o.book) && o.chapter >= 1 && o.verse >= 1 && (o.to === undefined || o.to >= o.verse)
                : s.type === 'talmud' ? isText(o.id) && /^\d+[ab]$/.test(o.label || '') : false);
            if (!ok) tag('source ' + (i + 1) + ' : open invalide pour le type ' + s.type);
        });
        if (c.quand !== undefined) {
            if (!Array.isArray(c.quand) || !c.quand.length) tag('quand : liste non vide');
            else c.quand.forEach(function (w) {
                if (!w || MONTHS.indexOf(w.mois) === -1) { tag('quand : mois inconnu'); return; }
                if (w.du !== undefined && !(w.du >= 1 && w.du <= 30)) tag('quand : du invalide');
                if (w.au !== undefined && !(w.au >= 1 && w.au <= 30)) tag('quand : au invalide');
                if (w.du !== undefined && w.au !== undefined && w.du > w.au) tag('quand : du > au');
            });
        }
        return p;
    }

    // Les défauts de tout le fichier ([] = valide) : forme, identifiants uniques.
    function problems(data) {
        if (!data || data.v !== 1 || !Array.isArray(data.citations) || !data.citations.length) return ['fichier absent ou version inconnue'];
        var p = [];
        var seen = {};
        data.citations.forEach(function (c) {
            p = p.concat(entryProblems(c));
            if (c && c.id) { if (seen[c.id]) p.push(c.id + ' : identifiant en double'); seen[c.id] = true; }
        });
        return p;
    }

    // Cette citation est-elle de saison à la date hébraïque `h` ({ month, day }) ?
    function inSeason(c, h) {
        return !!(c.quand && h && c.quand.some(function (w) {
            return w.mois === h.month && (w.du === undefined || h.day >= w.du) && (w.au === undefined || h.day <= w.au);
        }));
    }

    // Reste de la division, toujours positif.
    function mod(n, m) { return ((n % m) + m) % m; }

    // La citation du jour fixe `fixed`, ou null. `h` : la date hébraïque du jour ({ month, day }).
    // S'il y a des citations de saison ce jour-là, on tourne parmi elles ; sinon, parmi les citations ordinaires.
    function pick(fixed, citations, h) {
        if (!Number.isInteger(fixed) || !Array.isArray(citations) || !citations.length) return null;
        var seasonal = citations.filter(function (c) { return inSeason(c, h); });
        if (seasonal.length) return seasonal[mod(fixed, seasonal.length)];
        var general = citations.filter(function (c) { return !c.quand; });
        return general.length ? general[mod(fixed, general.length)] : null;
    }

    return { pick: pick, inSeason: inSeason, problems: problems, entryProblems: entryProblems, plain: plain, readable: readable, fragments: fragments, SOURCE_TYPES: SOURCE_TYPES, MONTHS: MONTHS };
}));
