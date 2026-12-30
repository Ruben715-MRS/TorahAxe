// =========================================================================
// === TORAHAXE — LE DICTIONNAIRE AU TOUCHER DE LA MICHNA (recherche, sans DOM) ===
// =========================================================================
// Le glossaire de la Michna (js/michnaLexiconData.js) donne le sens, DANS LA MICHNA, des mots techniques que ni la Bible ni la Guémara ne couvrent (ustensiles de Kelim, impuretés
// de Oholot, travaux du Chabbat…). Format d'une ligne : formes | mot vocalisé | transcription | nature | sens (séparés par « / ») | remarque (facultative).
// La Michna est écrite en hébreu rabbinique : le dictionnaire hébreu de la Bible (js/lexiconCore.js) ne connaît pas des mots aussi courants que חַיָּב (« tenu de, redevable »),
// פָּטוּר (« exempt ») ou טָמֵא dans leur sens michnaïque, et il propose pour d'autres des « faux amis » (קָרִינוּ « nous avons lu » ressemblait à קֶרֶן « capital, corne »).
// Le toucher d'un mot de la Michna (js/app/reader-lookup.js) cherche donc DANS CET ORDRE, et s'arrête à la première étape qui donne une fiche :
//   0. (dans l'écran, avant tout) l'analyse des suffixes pronominaux (לָהּ, בָּהּ, עָלָיו, אוֹתוֹ…), sauf si la fiche trouvée est une fiche propre (glossaire, Guémara, Siddour) ;
//   1. une FORME VOCALISÉE du glossaire : le mot exact, voyelles comprises, avec un ou deux préfixes collés retirés. C'est la seule étape qui voit les voyelles ;
//      elle sert à corriger un homographe ou un faux ami sans toucher aux autres mots de même écriture (רֻבָּן « leur majorité » / רַבָּן « Rabban ») ;
//   2. une forme du glossaire en écriture consonantique EXACTE (sans י/ו retirés, sans préfixes), si une voyelle de l'entrée se retrouve dans le mot ;
//   3. le dictionnaire biblique, comme avant. Mais s'il n'a trouvé le mot qu'en le découpant ou en le fléchissant, un mot du glossaire précédé d'un ou deux préfixes passe avant
//      lui quand ses voyelles sont EXACTEMENT celles de la fiche : מִשָּׁעָה est « de l'heure » (שָׁעָה), pas le verbe biblique « regarder » ; וְחָלָה reste « il est tombé malade » (חַלָּה a d'autres voyelles) ;
//      La fiche biblique est aussi corrigée quand ses voyelles CONTREDISENT le mot touché : un autre mot du dictionnaire a exactement ces voyelles (הָאִשָּׁה est אִשָּׁה « femme »,
//      pas אֶשָּׁה « feu »), ou le mot finit en ־ֶה et la fiche est un nom en ־ָה (שֶׁיַּעֲלֶה est le verbe « monter », pas יַעֲלָה « chèvre sauvage ») ;
//   4. le pluriel en -ין (יוֹשְׁבִין) lu comme le pluriel en -ים (יוֹשְׁבִים) du dictionnaire biblique ;
//   5. le reste du glossaire : préfixes retirés, puis écriture défective (voir plus bas) ;
//   6. le mot sans ses préfixes collés (וְהַ, מִבַּ…), cherché dans le dictionnaire biblique ;
//   7. le dictionnaire de la Guémara (js/gemaraCore.js), qui compte les mots de l'hébreu rabbinique ;
//   8. le glossaire du Siddour (js/siddurLexiconCore.js), qui a aussi des mots de la Michna ;
//   9. sinon ce que le dictionnaire biblique propose de plus proche (mots voisins), ou rien.
// Écriture défective : la Michna vocalisée écrit חַיָּבִין (un seul י) là où la Guémara écrit חַיָּיבִין. Les entrées sont donc aussi comparées SANS les lettres י et ו
// (le squelette consonantique), l'écriture exacte passant toujours avant. Le squelette n'est utilisé que si le mot compte au moins trois lettres, et seulement quand le mot
// n'est pas déjà connu tel quel : ainsi une collision (חוֹב « dette » et חַיָּב « tenu » ont le même squelette) montre les deux fiches, sans rien deviner de plus.
// GARDE-FOU : une correspondance seulement approchée (squelette) n'est gardée que si l'une des voyelles de l'entrée se retrouve dans le mot touché (sameVowels). C'est ce qui
// écarte קָרִינוּ de קֶרֶן. Un mot sans voyelles, ou une entrée sans voyelles, ne permet pas de juger : on le garde.
// Préfixes collés (וְ, הַ, בְּ, לְ, כְּ, מִ, שֶׁ, דְּ) : au plus deux sont retirés, et seulement si le mot entier n'a rien donné. Un radical de deux lettres (גֵּט, צָף) ne se cherche
// qu'après UN préfixe (après deux, הַכְּנֶסֶת deviendrait נסת « elle s'est mariée »). Le pluriel -ין n'est lu comme -ים que pour la Bible : l'étendre au glossaire a été essayé
// et rejeté (il fait apparaître des faux amis : שְׁקוּלִין → קָלִי « grains grillés », לָאוִין → אִמָּא « mère »).
// Un mot qui n'a PAS de fiche est préférable à une fiche fausse : toute entrée vocalisée ajoutée au glossaire doit passer par la validation du rabbin (docs/michna-glossaire-a-valider.md).
// Même réponse que LexiconCore.lookup : { word, key, direct, moreDirect, near }. Une entrée de la Guémara y devient une entrée du dictionnaire biblique
// (he, tr, fr, note, root, level) marquée `gemara: true` et portant sa catégorie (`cat`) pour que l'écran l'étiquette.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./gemaraCore.js'), require('./lexiconCore.js'), require('./siddurLexiconCore.js'), require('./michnaLexiconData.js'), require('./commonWordsCore.js'));
    else root.MichnaLexicon = factory(root.GemaraCore, root.LexiconCore, root.SiddurLexicon, root.MichnaLexiconData, root.CommonWords);
})(typeof self !== 'undefined' ? self : this, function (Gemara, Lexicon, Siddur, Data, Common) {
    'use strict';

    var norm = Lexicon.normalizeHebrew;
    var MAX = 4;
    var PREFIX_LETTERS = 'ובהלכמשד';

    function skeleton(key) { return key.replace(/[יו]/g, ''); }

    // L'écriture vocalisée d'un mot, sans accents, daguesh ni points du chin : la clé de comparaison des formes vocalisées du glossaire.
    function vocKey(word) { return String(word).replace(/[\u0591-\u05AF\u05BC\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05F3\u05F4'"]/g, ''); }
    // Les entrées dont une forme vocalisée est ce mot, avec un ou deux préfixes collés retirés (une lettre de וּבְהַלְכְּמְשֶׁד avec ses voyelles) ; [] sinon.
    function vocalOwn(word) {
        var rest = vocKey(word);
        if (!/[\u05B0-\u05BB]/.test(rest)) return [];
        for (var n = 0; n < 3; n++) {
            if (GVOC[rest]) return GVOC[rest].slice();
            var m = /^([א-ת])[\u05B0-\u05BB]*/.exec(rest);
            if (!m || PREFIX_LETTERS.indexOf(m[1]) < 0) return [];
            rest = rest.slice(m[0].length);
            if (!rest) return [];
        }
        return [];
    }

    // Les choix de js/michnaLexiconData.js (CHOICES) : la fiche biblique à montrer pour une forme vocalisée, avec un ou deux préfixes collés ; [] sinon.
    var chosen = null;
    function biblicalChoice(word) {
        if (!chosen) {
            chosen = {};
            String(Data.CHOICES || '').split('\n').forEach(function (line) {
                var f = line.split('=');
                if (f.length !== 2) return;
                var he = vocKey(f[1].trim());
                var same = Lexicon.ENTRIES.filter(function (e) { return vocKey(e.he) === he; });
                var entry = same.filter(function (e) { return e.pos !== 'nom propre'; })[0] || same[0];
                if (entry) f[0].trim().split(/\s+/).forEach(function (form) { chosen[vocKey(form)] = entry; });
            });
        }
        var rest = vocKey(word).replace(/[^א-ת\u05B0-\u05BB]/g, '');
        for (var n = 0; n < 3; n++) {
            if (chosen[rest]) return [chosen[rest]];
            var m = /^([א-ת])[\u05B0-\u05BB]*/.exec(rest);
            if (!m || m[1] === 'ד' || PREFIX_LETTERS.indexOf(m[1]) < 0 || !Common.prefixOk(word, n + 1)) return [];   // ד : préfixe araméen (מְדַדִּין n'est pas דִּין)
            rest = rest.slice(m[0].length);
        }
        return [];
    }

    // Les voyelles d'un mot vocalisé (sans shva ni daguesh), les voyelles réduites comptant comme leur voyelle pleine. Sert à écarter un faux ami : קָרִינוּ (« nous avons lu »)
    // a le même squelette consonantique que קֶרֶן (« capital, corne »), mais pas la même voyelle de base.
    function vowels(word) {
        var out = [];
        String(word).replace(/[\u05B1-\u05BB\u05C7]/g, function (ch) {
            out.push({ '\u05B1': '\u05B6', '\u05B2': '\u05B7', '\u05B3': '\u05B8', '\u05C7': '\u05B8' }[ch] || ch);
        });
        return out;
    }
    // Une correspondance seulement approchée (squelette sans י ni ו) est gardée si l'une des voyelles de l'entrée se retrouve dans le mot touché (la voyelle du radical peut se réduire : טָהוֹר, טְהוֹרוֹת)
    // (un mot sans voyelles, ou une entrée sans voyelles, ne permet pas de juger : on le garde).
    function sameVowels(word, he) {
        var ev = vowels(he);
        var wv = vowels(word);
        if (!ev.length || !wv.length) return true;
        for (var i = 0; i < ev.length; i++) if (wv.indexOf(ev[i]) >= 0) return true;
        return false;
    }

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
    function variants(key, minRest) {
        var out = [key];
        for (var n = 1; n <= 2; n++) {
            if (key.length - n < (minRest || 3) || Gemara.PREFIXES.indexOf(key.charAt(n - 1)) < 0) break;
            out.push(key.slice(n));
        }
        return out;
    }

    // Les entrées de la Guémara pour un mot, dans l'ordre : écriture exacte, puis même squelette. Rend [] si le mot n'est connu d'aucune façon.
    function gemaraOwn(key, word) {
        if (!index) build();
        var vs = variants(key);
        for (var i = 0; i < vs.length; i++) {
            var exact = index.exact[vs[i]] || [];
            var b = vs[i].length >= 3 ? skeleton(vs[i]) : '';
            var loose = (b.length >= 2 ? index.bone[b] || [] : []).filter(function (e) { return exact.indexOf(e) < 0 && (!word || sameVowels(word, e.he)); });
            var all = exact.concat(loose);
            if (all.length) return all;
        }
        return [];
    }

    function asEntry(e) {
        return { id: 'g' + e.id, gemara: true, he: e.he, tr: e.tr, cat: e.cat, pos: null, fr: e.fr, note: e.note || null, root: e.root || null, level: 0, tier: e.tier };
    }

    // --- Le glossaire de la Michna ---------------------------------------------------------------------------------------------------------------
    var ENTRIES = [];
    var GEXACT = {};
    var GBONE = {};
    var GVOC = {};
    function addTo(map, k, e) { var list = map[k] = map[k] || []; if (list.indexOf(e) < 0) list.push(e); }
    String(Data.TEXT).split('\n').forEach(function (raw) {
        var line = raw.trim();
        if (!line || line.charAt(0) === '#') return;
        var f = line.split('|').map(function (x) { return x.trim(); });
        if (f.length < 5) return;
        var e = {
            id: 'm' + ENTRIES.length, michna: true, forms: f[0].split(/\s+/).filter(function (tok) { return !/[\u05B0-\u05BB]/.test(tok); }).map(norm).filter(function (k, i, all) { return k && all.indexOf(k) === i; }), he: f[1], tr: f[2], pos: f[3],
            vocal: [], fr: f[4].split(' / ').map(function (x) { return x.trim(); }).filter(Boolean), note: f[5] || null, root: null, level: 0
        };
        // Une forme écrite AVEC voyelles (קָרִינוּ, רֻבָּן) ne correspond qu'à ce mot précis : elle lève un homographe (רֻבָּן « leur majorité » et רַבָּן « Rabban »).
        f[0].split(/\s+/).forEach(function (tok) {
            if (/[\u05B0-\u05BB]/.test(tok)) { addTo(GVOC, vocKey(tok), e); e.vocal.push(tok); }
        });
        e.forms = e.forms.filter(function (k) { return /^[א-ת]+$/.test(k); });
        ENTRIES.push(e);
        e.forms.forEach(function (k) {
            addTo(GEXACT, k, e);
            var b = skeleton(k);
            if (b.length >= 3) addTo(GBONE, b, e);
        });
    });

    // Les entrées du glossaire pour un mot : écriture exacte, puis avec un ou deux préfixes retirés, puis même squelette (sans י ni ו).
    function glossaryOwn(key, word) {
        // Un radical de deux lettres (גֵּט, צָף) ne se cherche qu'après UN préfixe : après deux, הַכְּנֶסֶת deviendrait נסת.
        var vs = variants(key, 2).filter(function (v, i) { return i < 2 || v.length >= 3; });
        var i, hit;
        for (i = 0; i < vs.length; i++) if ((hit = GEXACT[vs[i]])) return hit.slice();
        for (i = 0; i < vs.length; i++) {
            var b = vs[i].length >= 3 ? skeleton(vs[i]) : '';
            if (b.length >= 3 && (hit = GBONE[b])) {
                hit = hit.filter(function (e) { return !word || sameVowels(word, e.he); });
                if (hit.length) return hit.slice();
            }
        }
        return [];
    }

    // Un mot du glossaire derrière un ou deux préfixes collés, voyelles exactement identiques à celles de la fiche (patah et qamats distingués) ; [] sinon.
    function prefixedGlossary(word) {
        var rest = String(word);
        for (var n = 1; n <= 2; n++) {
            var m = /^[^א-ת]*([א-ת])[\u0591-\u05C7]*/.exec(rest);
            if (!m || PREFIX_LETTERS.indexOf(m[1]) < 0 || !Common.prefixOk(word, n)) return [];
            rest = rest.slice(m[0].length);
            var key = norm(rest);
            if (key.length < 3) return [];
            var voc = vocKey(rest).replace(/[^א-ת\u05B0-\u05BB]/g, '');
            var hit = (GEXACT[key] || []).filter(function (e) { return vocKey(e.he) === voc; });
            if (hit.length) return hit;
        }
        return [];
    }

    // Les mots du dictionnaire biblique par écriture vocalisée exacte.
    var LVOC = null;
    function letterVowels(word) { return vocKey(word).replace(/[^א-ת\u05B0-\u05BB]/g, ''); }
    // Le préfixe retiré de `whole` pour donner `rest` est-il certain ?
    function provenPrefix(whole, rest) {
        if (/^[א-ת][\u0591-\u05C7]*\u05BC/.test(rest) && !/^ו/.test(rest)) return true;
        return /^[^א-ת]*מ\u05B5/.test(whole) && /^[אהחער]/.test(rest);
    }
    // La fiche biblique que les voyelles du mot contredisent, remplacée par celle qui leur convient ; null s'il n'y a rien à corriger ou rien de sûr à proposer.
    function sameVocalisation(word, bib) {
        var first = bib.direct[0];
        var rests = [String(word)];
        for (var n = 1; n <= 2; n++) {
            var m = /^[^א-ת]*([א-ת])[\u0591-\u05C7]*/.exec(rests[n - 1]);
            if (!m || PREFIX_LETTERS.indexOf(m[1]) < 0 || !Common.prefixOk(word, n)) break;
            rests.push(rests[n - 1].slice(m[0].length));
        }
        // Ce qui reste du mot une fois retirés les préfixes qui mènent à la fiche trouvée (une forme fléchie n'est pas jugée).
        var rest = rests.filter(function (r) { return norm(r) === first.key; })[0];
        if (!rest || Common.compare(rest, first.he) !== 'other') return null;
        if (bib.direct.some(function (e) { return rests.some(function (r) { return letterVowels(r) === letterVowels(e.he); }); })) return null;
        if (!LVOC) { LVOC = {}; Lexicon.ENTRIES.forEach(function (e) { addTo(LVOC, letterVowels(e.he), e); }); }
        // Le même mot, ou le mot derrière un préfixe de plus, mais seulement quand l'écriture le prouve : daguesh après le préfixe (מִזֶּבַח), ou מֵ devant une gutturale
        // (מֵאוֹר). Sans cela בָּטַל « annulé » deviendrait « dans la rosée » (טַל).
        for (var i = rests.indexOf(rest); i < rests.length; i++) {
            if (rests[i] !== rest && !provenPrefix(rests[i - 1], rests[i])) break;
            if (norm(rests[i]).length >= 2 && LVOC[letterVowels(rests[i])]) return LVOC[letterVowels(rests[i])];
        }
        // ־ֶה à la fin du mot : un verbe (inaccompli, participe), jamais le nom en ־ָה de mêmes lettres.
        if (/\u05B6ה$/.test(letterVowels(rest)) && /\u05B8ה$/.test(letterVowels(first.he)) && !/^verbe/.test(first.pos)) {
            var found = Lexicon.lookup(rest);
            var verbs = found ? found.direct.filter(function (e) { return /^verbe/.test(e.pos); }) : [];
            if (verbs.length) return verbs;
        }
        return null;
    }

    // Le pluriel en -ין de l'hébreu rabbinique (יוֹשְׁבִין) est le pluriel en -ים de la Bible (יוֹשְׁבִים) : on cherche celui-ci si le mot tel quel n'a rien donné.
    function pluralAsBiblical(word) {
        var re = /(י[\u0591-\u05C7]*)ן([\u0591-\u05C7]*)$/;
        if (!re.test(word)) return null;
        var found = Lexicon.lookup(String(word).replace(re, '$1ם$2'));
        return found && found.direct.length ? found : null;
    }

    // Le mot sans un ou deux préfixes collés (וּבַ, מִבַּ, שֶׁהַ…), cherché dans le dictionnaire biblique : seulement si le reste a au moins trois lettres.
    function bareBiblical(word) {
        var rest = String(word);
        for (var n = 0; n < 2; n++) {
            var m = /^[^א-ת]*([א-ת])[\u0591-\u05C7]*/.exec(rest);
            if (!m || PREFIX_LETTERS.indexOf(m[1]) < 0) return null;
            rest = rest.slice(m[0].length);
            if (norm(rest).length < 3) return null;
            var found = Lexicon.lookup(rest);
            if (found && found.direct.length) return found;
            var plural = pluralAsBiblical(rest);
            if (plural) return plural;
        }
        return null;
    }

    // --- Les expressions (עַמּוּד הַשַּׁחַר) -----------------------------------------------------------------------------------------------------------
    var PHRASES = [];
    String(Data.EXPRESSIONS || '').split('\n').forEach(function (raw) {
        var f = raw.trim().split('|').map(function (x) { return x.trim(); });
        if (f.length < 4) return;
        var e = { id: 'x' + PHRASES.length, michna: true, he: f[1], tr: f[2], pos: 'expression', fr: f[3].split(' / '), note: f[4] || null, root: null, level: 0 };
        f[0].split(',').forEach(function (form) { PHRASES.push({ words: form.trim().split(/\s+/).map(norm), entry: e }); });
    });
    // Le premier mot peut porter un ou deux préfixes collés (מֵעַמּוּד, וּבְבֵית) ; les suivants s'écrivent tels quels.
    function samePhrase(words, keys) {
        if (words.length !== keys.length) return false;
        for (var i = 1; i < words.length; i++) if (words[i] !== keys[i]) return false;
        var first = keys[0];
        for (var n = 0; n <= 2; n++) {
            if (first.slice(n) === words[0]) return true;
            if (PREFIX_LETTERS.indexOf(first.charAt(n)) < 0) return false;
        }
        return false;
    }
    function phraseEntry(keys) {
        for (var i = 0; i < PHRASES.length; i++) if (samePhrase(PHRASES[i].words, keys)) return PHRASES[i].entry;
        return null;
    }
    // L'expression qui contient le mot placé entre `start` et `end` dans `text` : { word, start, end }, ou null. Ses mots ne sont séparés que par une espace ou un
    // trait d'union (־) : une ponctuation entre eux les sépare.
    function expressionAt(text, start, end) {
        var tokens = [], re = /[א-ת\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]+/g, m, at = -1;
        while ((m = re.exec(text))) {
            if (m.index < end && m.index + m[0].length > start && at < 0) at = tokens.length;
            tokens.push({ key: norm(m[0]), start: m.index, end: m.index + m[0].length });
        }
        if (at < 0) return null;
        var best = null;
        PHRASES.forEach(function (p) {
            var len = p.words.length;
            for (var from = Math.max(0, at - len + 1); from <= at && from + len <= tokens.length; from++) {
                var part = tokens.slice(from, from + len);
                var joined = part.every(function (tok, i) { return !i || /^[\s\u05BE]+$/.test(text.slice(part[i - 1].end, tok.start)); });
                if (joined && samePhrase(p.words, part.map(function (tok) { return tok.key; })) && (!best || len > best.length))
                    best = { length: len, start: part[0].start, end: part[len - 1].end };
            }
        });
        return best && { word: text.slice(best.start, best.end), start: best.start, end: best.end };
    }

    // --- Le sens de chaque mot à sa place (data/michna/mots-<traité>.json) --------------------------------------------------------------------------
    // Un fichier par traité : { chapters: { "<chapitre depuis 0>": [ pour chaque michna : [ [mots sans voyelles, sens dans la phrase, forme de base, nature], … ] ] } }.
    // Les lignes suivent le texte mot à mot (une ligne peut couvrir une expression) : le toucher lit la réponse de CE mot à CET endroit, sans rien deviner.
    // Produit par scripts/build_michna_mots.js (forme de base et nature vides quand le dictionnaire ne donne pas ce sens), À RELIRE PAR UN RAV.
    var TOKEN = /[א-ת\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]+/g;
    function wordTokens(text) {
        var out = [], m, re = new RegExp(TOKEN.source, 'g');
        while ((m = re.exec(String(text)))) {
            var key = norm(m[0]);
            if (key) out.push({ text: m[0], key: key, start: m.index, end: m.index + m[0].length });
        }
        return out;
    }
    // La ligne qui couvre le mot de rang `index` de la michna `text` : { from, to (rangs, `to` exclu), entry } ; null si le fichier ne suit pas le texte à cet endroit.
    function placed(rows, text, index) {
        var tokens = wordTokens(text), from = 0;
        for (var i = 0; i < (rows || []).length; i++) {
            var keys = rows[i][0].split(' '), to = from + keys.length;
            if (index < to) {
                for (var k = 0; k < keys.length; k++) if (!tokens[from + k] || tokens[from + k].key !== keys[k]) return null;
                return { from: from, to: to, entry: { id: 'p' + i, michna: true, placed: true, he: rows[i][2] || tokens.slice(from, to).map(function (t) { return t.text; }).join(' '), tr: '', pos: rows[i][3], fr: [rows[i][1]], note: null, root: null, level: 0 } };
            }
            from = to;
        }
        return null;
    }

    function lookup(word) {
        var parts = String(word).split(/[\s\u05BE]+/).map(norm).filter(Boolean);
        var phrase = parts.length > 1 ? phraseEntry(parts) : null;
        if (phrase) return { word: word, key: parts.join(' '), direct: [phrase], moreDirect: 0, near: [] };
        var key = norm(word);
        if (!key) return null;
        // Les mots courants reconnus par leurs voyelles (js/commonWordsData.js) d'abord : רַבִּי n'est pas « mon abondance », ni אַף « nez ».
        // Les choix passent avant : עָלָה « il est monté » n'est pas עָלָהּ « sur elle » (le point dans le ה final, le mappiq, fait la différence).
        var choice = /ה[\u0591-\u05BB]*\u05BC/.test(word) ? [] : biblicalChoice(word);
        if (choice.length) return { word: word, key: key, direct: choice, moreDirect: 0, near: [] };
        var usual = Common.whole(word);
        if (usual.length) return { word: word, key: key, direct: usual, moreDirect: 0, near: [] };
        var voc = vocalOwn(word);
        if (voc.length) return { word: word, key: key, direct: voc.slice(0, MAX), moreDirect: Math.max(0, voc.length - MAX), near: [] };
        var first = GEXACT[key] && GEXACT[key].filter(function (e) { return sameVowels(word, e.he); });
        if (first && first.length) return { word: word, key: key, direct: first.slice(0, MAX), moreDirect: Math.max(0, first.length - MAX), near: [] };
        var bib = Lexicon.lookup(word);
        if (!(bib && bib.direct.some(function (e) { return e.key === key && Common.compare(word, e.he) === 'same'; }))) {
            usual = Common.peeled(word);
            if (usual.length) return { word: word, key: key, direct: usual, moreDirect: 0, near: [] };
        }
        if (!(bib && bib.direct.some(function (e) { return e.key === key; }))) {
            var prefixed = prefixedGlossary(word);
            if (prefixed.length) return { word: word, key: key, direct: prefixed.slice(0, MAX), moreDirect: Math.max(0, prefixed.length - MAX), near: [] };
        }
        if (bib && bib.direct.length) {
            var right = sameVocalisation(word, bib);
            return right ? { word: word, key: key, direct: right.slice(0, MAX), moreDirect: Math.max(0, right.length - MAX), near: [] } : bib;
        }
        var plural = pluralAsBiblical(word);
        if (plural) return { word: word, key: key, direct: plural.direct, moreDirect: plural.moreDirect, near: [] };
        var mine = glossaryOwn(key, word);
        if (mine.length) return { word: word, key: key, direct: mine.slice(0, MAX), moreDirect: Math.max(0, mine.length - MAX), near: [] };
        var bare = bareBiblical(word);
        if (bare) return { word: word, key: key, direct: bare.direct, moreDirect: bare.moreDirect, near: [] };
        var own = gemaraOwn(key, word);
        if (own.length) return { word: word, key: key, direct: own.slice(0, MAX).map(asEntry), moreDirect: Math.max(0, own.length - MAX), near: [] };
        var sid = Siddur.own(word);
        if (sid.length) return { word: word, key: key, direct: sid.slice(0, MAX), moreDirect: Math.max(0, sid.length - MAX), near: [] };
        return bib;
    }

    return { lookup: lookup, wordTokens: wordTokens, placed: placed, expressionAt: expressionAt, EXPRESSIONS: PHRASES.map(function (p) { return p.entry; }).filter(function (e, i, all) { return all.indexOf(e) === i; }), choice: biblicalChoice, own: gemaraOwn, glossary: glossaryOwn, sameVowels: sameVowels, ENTRIES: ENTRIES, skeleton: skeleton };
});
