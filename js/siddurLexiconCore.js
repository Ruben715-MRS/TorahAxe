// =========================================================================
// === TORAHAXE — LE GLOSSAIRE DU SIDDOUR (recherche, sans DOM) ===
// =========================================================================
// Le dictionnaire au toucher du Siddour (js/app/reader-lookup.js, js/app/siddur.js) cherche d'abord ici, puis dans le dictionnaire hébreu de la Bible
// (js/lexiconCore.js). Le glossaire (js/siddurLexiconData.js) donne le sens, DANS LA PRIÈRE, des mots que le dictionnaire biblique ne connaît pas :
// l'araméen (Kaddich, Berikh Chemé, Zohar), l'hébreu de la Michna (Pitoum haKetoret, Eizéhou mekoman) et l'hébreu des prières (רְפוּאָה, זְכוּת, פַּרְנָסָה…),
// ainsi que les petits mots avec suffixe (לִי, בּוֹ, בָּךְ) et les formes avec « notre » / « ton » (תְּפִלָּתֵנוּ).
// Chaque forme du glossaire est écrite telle quelle : on ne devine jamais un mot en retirant un suffixe (cela donnait des contresens, שְׁכִינָה lu comme
// « couteau »). Seuls les préfixes collés (ו « et », ב « dans », ל « pour », ה « le », כ « comme », מ « de », ש « que », ד « de » en araméen) sont retirés,
// et seulement si ce qui reste est exactement une forme du glossaire ET que le mot entier n'est pas un mot (ou une forme) du dictionnaire biblique :
// sans cette précaution, מֶלֶךְ (roi) devenait מ + לָךְ (« à toi »).
// Une entrée a la forme d'une entrée du dictionnaire biblique (he, tr, pos, fr, note, root, level) : la fiche est la même ; `siddur` la distingue.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./siddurLexiconData.js'), require('./lexiconCore.js'), require('./lexiconForms.js'));
    else root.SiddurLexicon = factory(root.SiddurLexiconData, root.LexiconCore, root.LexiconForms);
})(typeof self !== 'undefined' ? self : this, function (Data, Lexicon, Forms) {
    'use strict';

    var PREFIXES = 'ובהלכמשד';
    var norm = Lexicon.normalizeHebrew;

    // Une ligne : formes | mot vocalisé | transcription | nature | sens (séparés par « / ») | remarque (facultative).
    function parseLine(line, id) {
        var f = line.split('|').map(function (x) { return x.trim(); });
        if (f.length < 5) return null;
        return {
            id: id, siddur: true, forms: f[0].split(/\s+/).map(norm).filter(Boolean), he: f[1], tr: f[2], pos: f[3],
            fr: f[4].split(' / ').map(function (x) { return x.trim(); }).filter(Boolean), note: f[5] || null, root: null, level: 0
        };
    }

    var ENTRIES = [];
    var INDEX = {};
    String(Data.TEXT).split('\n').forEach(function (raw) {
        var line = raw.trim();
        if (!line || line.charAt(0) === '#') return;
        var e = parseLine(line, ENTRIES.length);
        if (!e) return;
        ENTRIES.push(e);
        e.forms.forEach(function (k) {
            var list = INDEX[k] = INDEX[k] || [];
            if (list.indexOf(e) < 0) list.push(e);
        });
    });

    // Les mots entiers que le dictionnaire biblique connaît (écriture d'une entrée ou forme de l'index des formes), calculés à la première recherche.
    var whole = null;
    function biblicalWord(key) {
        if (!whole) {
            whole = {};
            Lexicon.ENTRIES.forEach(function (e) { whole[e.key] = true; });
            var forms = (Forms && Forms.FORMS) || {};
            Object.keys(forms).forEach(function (k) { forms[k].split(' ').forEach(function (f) { whole[f] = true; }); });
        }
        return whole[key] === true;
    }

    // Les écritures à essayer, de la plus sûre à la moins sûre : le mot tel quel, puis sans un, deux ou trois préfixes (וּבְהַ…).
    function variants(key) {
        var out = [key];
        for (var n = 1; n <= 3; n++) {
            if (key.length - n < 2 || PREFIXES.indexOf(key.charAt(n - 1)) < 0) break;
            out.push(key.slice(n));
        }
        return out;
    }

    // Les entrées du glossaire pour un mot touché (avec voyelles ou non), ou [].
    function own(word) {
        var key = norm(word);
        if (!key) return [];
        if (INDEX[key]) return INDEX[key].slice();
        if (biblicalWord(key)) return [];
        var vs = variants(key);
        for (var i = 1; i < vs.length; i++) if (INDEX[vs[i]]) return INDEX[vs[i]].slice();
        return [];
    }

    // Même réponse que LexiconCore.lookup ({ word, key, direct, moreDirect, near }) : le glossaire d'abord ; s'il connaît le mot, son sens dans la prière
    // suffit (le dictionnaire biblique n'est consulté que s'il ne le connaît pas).
    function lookup(word) {
        var mine = own(word);
        if (!mine.length) {
            var bib = Lexicon.lookup(word);
            // L'araméen colle « ד » (de, que) devant les mots : דְּהוּא, דְּכָל. Le dictionnaire biblique ne connaît pas ce préfixe ; on le retire (avec ses
            // voyelles) seulement si le mot entier n'a rien donné.
            if (bib && !bib.direct.length && /^ד/.test(bib.key) && bib.key.length >= 3) {
                var rest = String(word).replace(/^[^א-ת]*ד[\u0591-\u05C7]*/, '');
                var again = Lexicon.lookup(rest);
                if (again && again.direct.length) return { word: word, key: bib.key, direct: again.direct, moreDirect: again.moreDirect, near: [] };
            }
            return bib;
        }
        return { word: word, key: norm(word), direct: mine.slice(0, 4), moreDirect: Math.max(0, mine.length - 4), near: [] };
    }

    return { ENTRIES: ENTRIES, own: own, lookup: lookup, variants: variants, biblicalWord: biblicalWord };
});
