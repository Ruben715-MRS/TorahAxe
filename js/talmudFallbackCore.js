// =========================================================================
// === TORAHAXE — LE SECOURS DU DICTIONNAIRE AU TOUCHER DU TALMUD (recherche, sans DOM) ===
// =========================================================================
// Consulté SEULEMENT quand aucun dictionnaire ne donne de fiche (js/app/talmud.js) : il ne change donc rien aux mots déjà reconnus.
// Dans l'ordre :
//  1. le mot dans la liste de secours (js/talmudFallbackData.js) ;
//  2. le mot sans ses préfixes collés (ו ד ש ה ב ל כ מ א, trois au plus) : dans la liste, parmi les abréviations de la Guémara (ואע״ג → אע״ג,
//     דא״כ → א״כ) ou les mots courants ; la fiche dit quel préfixe a été retiré ;
//  3. des lettres qui forment un nombre (numéro de feuillet, de chapitre : יז, קיג) ;
//  4. une forme attestée de l'hébreu de la Bible (js/lexiconCore.js) : `bible: true`, et l'écran prévient que le sens peut différer dans le Talmud.
// `lookup(word)` rend { prefix: 'ו « et »' | '', entries: [fiches], abbr: [abréviations de la Guémara], bible: booléen } ou null.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./talmudFallbackData.js'), require('./gemaraCore.js'), require('./commonWordsCore.js'), require('./lexiconCore.js'));
    else root.TalmudFallback = factory(root.TalmudFallbackData, root.GemaraCore, root.CommonWords, root.LexiconCore);
})(typeof self !== 'undefined' ? self : this, function (Data, Gemara, Common, Lexicon) {
    'use strict';

    // Les textes français composés ici (préfixe retiré, nombre, nom de traité). Dans une autre langue, ils sont remplacés sur place par `words.talmud`
    // de ui/<langue>-jeux.js (js/app/translations.js) ; `tractates` rend le nom d'un traité (« Chabbat ») dans cette langue.
    var WORDS = {
        prefixes: { 'ו': 'et', 'ד': 'que, de', 'ש': 'que', 'ה': 'le, la', 'ב': 'dans, avec', 'ל': 'à, pour', 'כ': 'comme', 'מ': 'de, depuis', 'א': 'sur, à propos de' },
        quoted: '{letter} «\u00a0{meaning}\u00a0»',
        numberNote: 'Des lettres qui valent un nombre : souvent le numéro d’un feuillet (דף) ou d’un chapitre.',
        tractate: 'traité {name}',
        yerushalmi: 'traité {name} du Talmud de Jérusalem',
        tractateNote: 'Ici, le mot désigne le traité, cité par son nom.',
        tractates: {}
    };
    var QUOTE = /[״']/;

    // Les lettres et les marques d'abréviation seules : guillemets et apostrophes ramenés à une seule écriture, voyelles retirées.
    function keyOf(word) {
        return String(word == null ? '' : word).replace(/["“”]/g, '״').replace(/[’‘׳`]/g, "'").replace(/''/g, '״')
            .replace(/[^א-ת״']/g, '').replace(/^[״']+|״+$/g, '');
    }

    var ENTRIES = [], MAP = Object.create(null);
    String(Data.TEXT).split('\n').forEach(function (raw) {
        var line = raw.trim();
        if (!line || line.charAt(0) === '#') return;
        var f = line.split('|').map(function (x) { return x.trim(); });
        var forms = f[0].split(/\s+/);
        var e = { id: 'f' + ENTRIES.length, common: true, michna: true, he: f[1] || forms[0], forms: forms, tr: f[2], pos: f[3], fr: f[4].split(' / '), note: f[5] || null, root: null, level: 0 };
        ENTRIES.push(e);
        forms.forEach(function (w) { var k = keyOf(w); (MAP[k] = MAP[k] || []).push(e); });
    });

    // Les fiches d'une écriture, sans préfixe retiré : { entries, abbr } ou null.
    function find(key, peeled) {
        if (MAP[key]) return { entries: MAP[key].slice(0, 3), abbr: [] };
        var letters = Lexicon.normalizeHebrew(key);
        if (QUOTE.test(key)) {
            var abbr = key.indexOf('״') >= 0 ? Gemara.searchAbbreviations(key).results.filter(function (a) { return a.key === letters; }).slice(0, 3) : [];
            return abbr.length ? { entries: [], abbr: abbr } : null;
        }
        // Un mot de deux lettres obtenu en retirant un préfixe est trop incertain.
        if (!peeled || letters.length < 3) return null;
        var common = Common.whole(key);
        return common.length ? { entries: common, abbr: [] } : null;
    }

    var VALUES = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200 };
    // Un nombre écrit en lettres : centaine (ק, ר), dizaine puis unité, au moins deux lettres ; 15 et 16 s'écrivent טו et טז.
    function numberOf(key) {
        var s = key.replace(/[״']/g, '');
        if (s.length < 2 || !/^[קר]?(?:ט[וז]|[יכלמנסעפצ][א-ט]?|(?=[א-ט]$)(?<=[קר])[א-ט])$/.test(s)) return 0;
        return s.split('').reduce(function (n, c) { return n + VALUES[c]; }, 0);
    }

    // Une forme attestée dans la Bible, ou le mot du dictionnaire écrit exactement ainsi (avec ou sans préfixe) : jamais un simple début de mot.
    var BIBLE_PREFIXES = 'ובהלכמש';
    function bibleOf(key) {
        if (QUOTE.test(key)) return [];
        var letters = Lexicon.normalizeHebrew(key);
        if (letters.length < 3) return [];
        var found = Lexicon.search(letters);
        var spellings = [letters];
        for (var n = 1; n <= 2 && letters.length - n >= 3 && BIBLE_PREFIXES.indexOf(letters.charAt(n - 1)) >= 0; n++) spellings.push(letters.slice(n));
        var forms = found.formHits || [];
        // Les mots de moins de 40 emplois sont presque toujours des faux amis (בליל « la nuit du » donnait « fourrage ») : même seuil que TalmudCore.plainLookup.
        return (found.results || []).filter(function (e) { return e.occ >= 40 && (forms.indexOf(e) >= 0 || spellings.indexOf(e.key) >= 0); })
            .sort(function (a, b) { return b.occ - a.occ; }).slice(0, 2);
    }

    function lookup(word) {
        var key = keyOf(word);
        if (Lexicon.normalizeHebrew(key).length < 2 && !MAP[key]) return null;
        var hit = find(key, false);
        if (hit) return { prefix: '', entries: hit.entries, abbr: hit.abbr, bible: false };
        var rest = key, removed = [];
        while (removed.length < 3 && WORDS.prefixes[rest.charAt(0)] && rest.length > 2) {
            removed.push(WORDS.quoted.replace('{letter}', rest.charAt(0)).replace('{meaning}', WORDS.prefixes[rest.charAt(0)]));
            rest = rest.slice(1);
            if (rest.charAt(0) === '״' || rest.charAt(0) === "'") break;
            hit = find(rest, true);
            if (hit) return { prefix: removed.join(' + '), entries: hit.entries, abbr: hit.abbr, bible: false };
        }
        var n = numberOf(key);
        if (n) return { prefix: '', abbr: [], bible: false, entries: [{ id: 'n' + n, common: true, michna: true, he: key, forms: [key], tr: '', pos: 'nombre', fr: [String(n)], note: WORDS.numberNote, root: null, level: 0 }] };
        var bible = bibleOf(key);
        return bible.length ? { prefix: '', entries: bible, abbr: [], bible: true } : null;
    }

    // --- Un traité cité par son nom ------------------------------------------------------------------------------------------------------------
    // « בברכות ירושלמי » parle du traité Berakhot, pas d'une bénédiction : le nom seul ne suffit pas, ce sont les mots voisins qui le disent.
    var TRACTATES = ('ברכות Berakhot|פאה Péa|דמאי Demaï|כלאים Kilayim|שביעית Cheviit|תרומות Teroumot|מעשרות Maasserot|חלה ’Halla|ערלה Orla|ביכורים Bikourim|' +
        'שבת Chabbat|עירובין Érouvin|ערובין Érouvin|פסחים Pessa’him|שקלים Chekalim|יומא Yoma|סוכה Soukka|ביצה Beitsa|תענית Taanit|מגילה Meguila|חגיגה ’Haguiga|' +
        'יבמות Yevamot|כתובות Ketoubot|נדרים Nedarim|נזיר Nazir|סוטה Sota|גיטין Guittin|קידושין Kiddouchin|קדושין Kiddouchin|סנהדרין Sanhédrin|מכות Makkot|' +
        'שבועות Chevouot|עדיות Édouyot|אבות Avot|הוריות Horayot|זבחים Zeva’him|מנחות Mena’hot|חולין ’Houlin|בכורות Bekhorot|ערכין Arakhin|תמורה Temoura|' +
        'כריתות Keritot|מעילה Meïla|תמיד Tamid|מדות Middot|קנים Kinnim|כלים Kélim|אהלות Ohalot|נגעים Negaïm|פרה Para|טהרות Taharot|מקואות Mikvaot|נדה Nidda|' +
        'מכשירין Makhchirin|זבים Zavim|ידים Yadayim|עוקצין Ouktsin').split('|').reduce(function (all, t) { var i = t.indexOf(' '); all[t.slice(0, i)] = t.slice(i + 1); return all; }, {});
    var P = '^[ודשבלכמ]{0,3}';
    var YERUSHALMI = new RegExp(P + "ירושל(מי|')$");
    var MASSEKHET = new RegExp(P + "(מסכת|מס')$");
    var CHAPTER = new RegExp(P + '(פ"ק|פ"[ב-ט]|פי"[א-ט]|פרק|פרקא|קמא|בתרא|ריש|סוף|שילהי)$');
    var QUOTING = new RegExp(P + '(כדאמר|כדאמרינן|דאמרינן|ואמרינן|כדאיתא|דאיתא|איתא|כדתניא|כדתנן|כדמפרש|כדמוכח|לקמן|לעיל)$');
    function plain(w) { return String(w == null ? '' : w).replace(/[\u0591-\u05C7]/g, '').replace(/["“”״]/g, '"').replace(/[’‘׳]/g, "'").replace(/[^א-ת"']/g, '').replace(/^"+|"+$/g, ''); }

    // `prev` : les mots d'avant (le plus proche en dernier) ; `next` : les mots d'après. Rend { he, fr, yerushalmi } ou null.
    function tractateOf(word, prev, next) {
        var w = plain(word), name = null, prefix = '';
        for (var n = 0; n <= 3 && !name; n++) {
            if (n && 'ודשבלכמ'.indexOf(w.charAt(n - 1)) < 0) break;
            if (TRACTATES[w.slice(n)]) { name = w.slice(n); prefix = w.slice(0, n); }
        }
        if (!name) return null;
        var before = plain((prev || [])[(prev || []).length - 1]), after = plain((next || [])[0]);
        var yerushalmi = YERUSHALMI.test(after) || (/[דב]/.test(prefix) && YERUSHALMI.test(before));
        var cited = yerushalmi || after === 'דף' || MASSEKHET.test(before) || (prefix.indexOf('ד') >= 0 && CHAPTER.test(before))
            || (prefix.indexOf('ב') >= 0 && name !== 'שבת' && name !== 'סוכה' && QUOTING.test(before));
        return cited ? { he: name, fr: TRACTATES[name], yerushalmi: yerushalmi } : null;
    }

    // La fiche d'un traité, au même format que celles de la liste de secours.
    function tractateCard(t) {
        var name = WORDS.tractates[t.fr] || t.fr;
        return { id: 't' + t.he, common: true, michna: true, he: t.he, forms: [t.he], tr: name, pos: 'nom d’un traité',
            fr: [(t.yerushalmi ? WORDS.yerushalmi : WORDS.tractate).replace('{name}', name)], note: WORDS.tractateNote, root: null, level: 0 };
    }

    return { tractateOf: tractateOf, tractateCard: tractateCard, lookup: lookup, keyOf: keyOf, numberOf: numberOf, ENTRIES: ENTRIES, WORDS: WORDS };
});
