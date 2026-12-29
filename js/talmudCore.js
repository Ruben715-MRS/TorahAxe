// =========================================================================
// === LE TALMUD DE BABYLONE (DONNÉES ET RÈGLES, lecteur de l'Atelier) ===
// =========================================================================
// La Guémara en araméen vocalisé, amoud par amoud (une « page » = un amoud : 2a, 2b, 3a…). Pur, sans DOM : testé dans tests/talmudCore.test.js.
// Les données viennent de data/talmud/ (scripts/build_talmud.js) :
//   index.json : { sedarim: [ { id, he, fr, tractates: [ { id, he, fr, start, amudim, chapters: [ { he, from: [amoud, segment] } ] } ] } ] }
//   <traité>.json : { start, pages: [ amoud → [ segment ] ], chapters } ; <commentateur>-<traité>.json : { pages: [ amoud → [ segment → [commentaires] ] ] } ;
//   counts-<traité>.json : { order, pages: [ amoud → [ masque par segment ] ] } (le bit k du masque est celui de order[k]) ; `start` est l'amoud de pages[0] (« 2a »), `from` compte depuis 0.
// Un segment est du texte avec <b> (les mots en gras : « Matni », « Guemara », mot d'ouverture, ligne « Hadran »).
// Dépend de MichnaCore (numérotation hébraïque, voyelles, découpe des <b>) : js/michnaCore.js se charge avant ce fichier.
// Le toucher d'un mot (dictionnaire) : `wordAt` retrouve le mot sous le doigt, `lookup` interroge le dictionnaire de la Guémara (GemaraCore, passé en argument).

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./michnaCore.js'));
    else root.TalmudCore = factory(root.MichnaCore);
}(typeof self !== 'undefined' ? self : this, function (M) {
    'use strict';

    // Tous les traités à la suite, dans l'ordre de la tradition, chacun avec son ordre.
    function tractates(index) {
        var out = [];
        ((index && index.sedarim) || []).forEach(function (s) {
            s.tractates.forEach(function (t) {
                out.push({ id: t.id, he: t.he, fr: t.fr, start: t.start, amudim: t.amudim, chapters: t.chapters || [], comm: t.comm || [], seder: s.id, sederHe: s.he, sederFr: s.fr });
            });
        });
        return out;
    }

    function find(index, id) {
        var list = tractates(index);
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    }

    // Le numéro d'ordre d'un amoud : 2a → 4, 2b → 5 (compté depuis la page 1a).
    function rank(label) {
        var m = /^(\d+)([ab])$/.exec(String(label));
        return m ? parseInt(m[1], 10) * 2 + (m[2] === 'b' ? 1 : 0) : -1;
    }

    // L'amoud d'indice `i` (depuis 0) d'un traité qui commence à `start` : amoudLabel('2a', 1) = '2b'.
    function amoudLabel(start, i) {
        var n = rank(start) + i;
        return Math.floor(n / 2) + (n % 2 ? 'b' : 'a');
    }

    // L'indice d'un amoud (« 13a ») dans le traité, ou -1 s'il n'y est pas.
    function pageOf(tr, label) {
        var i = rank(label) - rank(tr.start);
        return i >= 0 && i < tr.amudim ? i : -1;
    }

    // L'amoud en hébreu : 2a → « ב׳ ע״א », 13b → « י״ג ע״ב ».
    function hebrewAmoud(label) {
        var m = /^(\d+)([ab])$/.exec(String(label));
        if (!m) return String(label);
        return M.hebrewNumber(parseInt(m[1], 10)) + ' ' + (m[2] === 'a' ? 'ע״א' : 'ע״ב');
    }

    // Le numéro de la page vue comme un « daf » : 2a et 2b sont le daf 2.
    function dafOf(label) { return parseInt(label, 10) || 0; }

    // Le chapitre (indice depuis 0) où se trouve le segment `seg` de l'amoud `page` : le dernier chapitre commencé à ce point.
    function chapterAt(tr, page, seg) {
        var at = -1;
        tr.chapters.forEach(function (c, k) {
            if (c.from[0] < page || (c.from[0] === page && c.from[1] <= (seg || 0))) at = k;
        });
        return Math.max(at, 0);
    }

    // Les chapitres qui commencent dans l'amoud : [ { n (depuis 1), he, seg (depuis 0) } ].
    function chaptersStartingIn(tr, page) {
        var out = [];
        tr.chapters.forEach(function (c, k) { if (c.from[0] === page) out.push({ n: k + 1, he: c.he, seg: c.from[1] }); });
        return out;
    }

    // L'amoud suivant (delta = 1) ou précédent (delta = -1), en passant d'un traité à l'autre ; null aux deux extrémités du Talmud disponible.
    // `at` : { id, page } (page : indice depuis 0).
    function step(index, at, delta) {
        var list = tractates(index);
        var i = -1;
        for (var k = 0; k < list.length; k++) if (list[k].id === at.id) { i = k; break; }
        if (i < 0) return null;
        var page = at.page + delta;
        if (page >= 0 && page < list[i].amudim) return { id: at.id, page: page };
        var j = i + delta;
        if (j < 0 || j >= list.length) return null;
        return { id: list[j].id, page: delta > 0 ? 0 : list[j].amudim - 1 };
    }

    // Un segment est-il la ligne qui clôt un chapitre (« Hadran alakh … ») ?
    function isHadran(segment) {
        return /^הדרן עלך/.test(M.stripMarks(M.parseComment(segment).map(function (p) { return p.s; }).join('')));
    }

    // Le Daf Yomi (ZmanimCore.dafYomi) range les traités dans l'ordre de ZmanimCore.MASECHTOT ; voici le traité du Talmud de Babylone de chacun (null : sans Guémara
    // ici : Chekalim est du Talmud de Jérusalem, Kinnim et Midot n'ont pas de Guémara).
    var DAF_YOMI = ['berakhot', 'shabbat', 'eruvin', 'pesachim', null, 'yoma', 'sukkah', 'beitzah', 'rosh-hashanah', 'taanit', 'megillah', 'moed-katan', 'chagigah',
        'yevamot', 'ketubot', 'nedarim', 'nazir', 'sotah', 'gittin', 'kiddushin', 'bava-kamma', 'bava-metzia', 'bava-batra', 'sanhedrin', 'makkot', 'shevuot',
        'avodah-zarah', 'horayot', 'zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', null, 'tamid', null, 'niddah'];

    // Où ouvrir le Daf Yomi du jour : `daf` est le résultat de ZmanimCore.dafYomi ({ id, daf }). Un daf compte deux amoudim ; on ouvre le premier (« 58a »).
    // null si le traité n'a pas de Guémara ici. Avec l'index, on vérifie aussi que l'amoud existe et on donne son indice (`page`) ; sans l'index
    // (l'accueil ne le charge pas), `page` vaut -1 et l'écran du Talmud le calcule à l'ouverture.
    function dafYomiTarget(index, daf) {
        var id = daf ? DAF_YOMI[daf.id] : null;
        if (!id) return null;
        var label = daf.daf + 'a';
        if (!index) return { id: id, label: label, page: -1 };
        var tr = find(index, id);
        var page = tr ? pageOf(tr, label) : -1;
        return page < 0 ? null : { id: id, label: label, page: page };
    }

    // L'amoud (indice depuis 0) où se termine le Daf Yomi `daf` dans le traité `tr` : le b, ou le a quand le traité s'arrête là ; -1 pour un autre traité.
    function dafYomiEnd(tr, daf) {
        if (!tr || !daf || DAF_YOMI[daf.id] !== tr.id) return -1;
        var b = pageOf(tr, daf.daf + 'b');
        return b >= 0 ? b : pageOf(tr, daf.daf + 'a');
    }

    // Les résumés de data/talmud/resume.json : { sedarim: { <ordre>: phrase }, tractates: { <traité>: { book: phrase, chapters: [phrase par chapitre] } } }.
    // Les trois phrases d'un amoud : celle de l'ordre, celle du traité et celle du chapitre où l'amoud commence ('' si le fichier ne la donne pas).
    // `chapter` (depuis 1) : un chapitre précis ; sinon, celui du segment 0 de l'amoud `page`.
    function summaryOf(resume, index, id, chapter) {
        var tr = find(index, id);
        var out = { seder: '', book: '', chapter: '' };
        if (!tr || !resume) return out;
        var book = (resume.tractates || {})[id];
        out.seder = (resume.sedarim || {})[tr.seder] || '';
        out.book = (book && book.book) || '';
        out.chapter = (book && book.chapters && book.chapters[chapter - 1]) || '';
        return out;
    }

    // Les titres de sugya de data/talmud/sugyot.json : { tractates: { <traité>: [ { from: "58a:1", to: "59b:5", title } ] } }. Une référence est « amoud:segment »
    // (segments comptés depuis 1) ; `from` et `to` sont inclus. Un traité n'y figure que là où des titres ont été écrits.
    function refOf(tr, ref) {
        var m = /^(\d+[ab]):(\d+)$/.exec(String(ref || ''));
        if (!m || !tr) return null;
        var page = pageOf(tr, m[1]);
        return page < 0 ? null : { page: page, seg: parseInt(m[2], 10) - 1, label: m[1] };
    }

    // Les sugyot qui touchent l'amoud d'indice `page`, dans l'ordre : [ { title, from, to, starts (segment où elle commence ici, depuis 0, ou -1 si elle vient d'avant), continues } ].
    function sugyotIn(data, tr, page) {
        var out = [];
        ((data && data.tractates && tr && data.tractates[tr.id]) || []).forEach(function (s) {
            var a = refOf(tr, s.from), z = refOf(tr, s.to);
            if (!a || !z || page < a.page || page > z.page) return;
            out.push({ title: s.title, from: a, to: z, starts: a.page === page ? a.seg : -1, continues: a.page < page });
        });
        return out;
    }

    // Les sugyot d'un daf entier (ses deux amoudim), sans l'index : l'accueil ne le charge pas. [ { title, label, seg } ] dans l'ordre : `label` et `seg` (depuis 0) disent
    // où ouvrir ; une sugya venue d'un daf précédent (`carried`) s'ouvre au début de celui-ci.
    function dafSugyot(data, id, daf) {
        var out = [];
        ((data && data.tractates && data.tractates[id]) || []).forEach(function (s) {
            var a = /^(\d+)([ab]):(\d+)$/.exec(s.from), z = /^(\d+)[ab]:\d+$/.exec(s.to);
            if (!a || !z || +a[1] > daf || +z[1] < daf) return;
            var carried = +a[1] < daf;
            out.push({ title: s.title, label: carried ? daf + 'a' : a[1] + a[2], seg: carried ? 0 : +a[3] - 1, carried: carried });
        });
        return out;
    }

    // Tous les titres à la suite, dans l'ordre des traités de l'index : [ { id, fr, title, label, seg } ] (la recherche globale).
    function sugyotAll(data, index) {
        var out = [];
        tractates(index).forEach(function (tr) {
            ((data && data.tractates && data.tractates[tr.id]) || []).forEach(function (s) {
                var a = refOf(tr, s.from);
                if (a) out.push({ id: tr.id, fr: tr.fr, title: s.title, label: a.label, seg: a.seg });
            });
        });
        return out;
    }

    // Les michnayot citées dans la Guémara (data/talmud/michna-ref.json, scripts/build_talmud_michna.js) :
    // { tractates: { <traité>: [ [amoud (indice), segment (depuis 0), chapitre (depuis 1), michna (depuis 1), début (1) ou reprise (0)] ] } }.
    // Les michnayot dont un segment de l'amoud `page` ouvre la citation : [ { seg, c, m, start } ] dans l'ordre du texte.
    function michnaRefIn(refs, tr, page) {
        var list = (refs && refs.tractates && tr && refs.tractates[tr.id]) || [];
        return list.filter(function (a) { return a[0] === page; }).map(function (a) { return { seg: a[1], c: a[2], m: a[3], start: a[4] === 1 }; });
    }

    // Où la michna (chapitre `c`, michna `m`, depuis 1) est citée pour la première fois dans la Guémara : { page, seg, label } ou null (elle n'y est pas citée).
    function talmudOfMishna(refs, tr, c, m) {
        var list = (refs && refs.tractates && tr && refs.tractates[tr.id]) || [];
        for (var i = 0; i < list.length; i++) {
            var a = list[i];
            if (a[2] === c && a[3] === m && a[4] === 1) return { page: a[0], seg: a[1], label: amoudLabel(tr.start, a[0]) };
        }
        return null;
    }

    // --- Le mot touché -------------------------------------------------------------------------------------------------------------------
    // Le mot hébreu ou araméen autour de la position `offset` d'un texte (la position d'un curseur : entre deux lettres) : { start, end (exclu), word } ou null
    // si on n'est pas sur un mot. Un mot est fait de lettres et de voyelles ou accents ; le maqaf et les signes de ponctuation le coupent ; les guillemets
    // et apostrophes au milieu (מ״ט, ר"י) et le geresh à la fin (גמ׳, וכו') en font partie.
    var SEPARATORS = '־׀׃׆';
    function isLetter(c) { return c >= 'א' && c <= 'ת'; }
    function isMark(c) { return c >= '֑' && c <= 'ׇ' && SEPARATORS.indexOf(c) < 0; }
    function isJoiner(c) { return c === '״' || c === '"' || c === '׳' || c === "'" || c === '’'; }
    function inWord(text, i) {
        var c = text.charAt(i);
        if (!c) return false;
        if (isLetter(c) || isMark(c)) return true;
        if (!isJoiner(c) || i === 0) return false;
        var before = text.charAt(i - 1);
        if (!(isLetter(before) || isMark(before))) return false;
        var after = text.charAt(i + 1);
        if (isLetter(after)) return true;                       // au milieu : מ״ט, ר"י
        return c === '׳' || c === "'" || c === '’';             // à la fin : גמ׳, וכו'
    }
    function wordAt(text, offset) {
        text = String(text == null ? '' : text);
        var at = offset;
        if (!inWord(text, at)) at = offset - 1;
        if (at < 0 || !inWord(text, at)) return null;
        var start = at, end = at + 1;
        while (start > 0 && inWord(text, start - 1)) start--;
        while (end < text.length && inWord(text, end)) end++;
        var word = text.slice(start, end);
        return /[א-ת]/.test(word) ? { start: start, end: end, word: word } : null;
    }

    // La page peut être affichée sans voyelles (page de Vilna, réglage « consonnes ») alors que nos données les ont : le mot vocalisé de `raw` (texte d'origine, balises
    // permises) qui a les mêmes lettres que `word` et dont le rang est le plus proche de `index` ; `word` lui-même s'il n'y en a pas.
    function vocalWord(word, raw, index) {
        var bare = String(word).replace(NIKUD, ''), text = String(raw == null ? '' : raw).replace(/<[^>]+>/g, ''), best = null, gap = Infinity;
        for (var i = 0, n = 0; i < text.length;) {
            if (!inWord(text, i)) { i++; continue; }
            var end = i + 1;
            while (end < text.length && inWord(text, end)) end++;
            var w = text.slice(i, end);
            if (w.replace(NIKUD, '') === bare && Math.abs(n - (index || 0)) < gap) { best = w; gap = Math.abs(n - (index || 0)); }
            i = end; n++;
        }
        return best || word;
    }
    // Le nombre de mots d'un texte, au même découpage.
    function countWords(text) {
        var n = 0;
        for (var i = 0; i < text.length; i++) if (inWord(text, i) && (i === 0 || !inWord(text, i - 1))) n++;
        return n;
    }

    // Un mot sans voyelles (Rachi, Tossafot) se lit de plusieurs façons : שמש, « le soleil » (שֶׁמֶשׁ) avant « servir » (שַׁמֵּשׁ). `text` : la table de js/talmudLecturesData.js
    // (une ligne « mot|lecture1 lecture2 », de la plus fréquente à la moins fréquente, scripts/build_talmud_lectures.js). Rend les lectures vocalisées, [] s'il n'y en a pas.
    var readingsMap = null, readingsText = null;
    function readingsOf(text, word) {
        if (!text || NIKUD1.test(word)) return [];
        if (readingsText !== text) {
            readingsText = text;
            readingsMap = Object.create(null);
            text.split('\n').forEach(function (line) {
                var at = line.indexOf('|');
                if (at > 0) readingsMap[line.slice(0, at)] = line.slice(at + 1).split(' ');
            });
        }
        return (readingsMap[word] || []).slice();
    }

    // Ce que le dictionnaire sait d'un mot touché : { word, key, abbr, direct, moreDirect, near, guess }.
    //  - abbr : les abréviations qui s'écrivent ainsi (מ״ט), si le mot porte un guillemet ou un geresh ;
    //  - direct : les mots du dictionnaire dont c'est l'écriture ou une forme, avec ou sans préfixe collé (דהכא → הכא) ; au plus 4, `moreDirect` en compte le reste ;
    //  - near : des mots qui commencent comme lui ou qui l'ont dans une expression (au plus 2) : plus loin, à lire avec prudence ;
    //  - guess : { roots, results } quand rien ne correspond mais qu'une racine est possible (une hypothèse, jamais une certitude).
    // `C` (CommonWords, facultatif) : les mots courants reconnus par leurs voyelles, qui passent en premier (אֶת n'est pas אַתְּ), et la comparaison des voyelles qui écarte les
    // homographes ; `isWord` (facultatif) : ce mot vocalisé est-il un mot entier du dictionnaire hébreu ? (on n'en retire alors pas de préfixe).
    //  - doubt : vrai si la seule fiche trouvée a d'autres voyelles que le mot (עַד n'est pas עֵד) : l'écran préfère alors le dictionnaire hébreu s'il connaît ce mot.
    // `G` : GemaraCore ; `norm` : la normalisation de LexiconCore (lettres seules, finales ordinaires).
    function lookup(G, norm, word, C, isWord) {
        // Une citation collée à son préfixe (בְּ״בַל תּוֹסִיף״) : ce guillemet n'est pas celui d'un sigle, le mot se lit sans lui.
        // Le mot cité est cherché seul d'abord : בְּ״כִי est « avec (le mot) כִּי », pas בְּכִי (les pleurs).
        var quoted = /^(?:[ודשהבלכמ][\u0591-\u05C7]+){1,2}["״](?=[א-ת][\u0591-\u05C7]*[א-ת])(?=.*[\u05B1-\u05BB])(.*)$/.exec(String(word));
        if (quoted) {
            var cited = lookup(G, norm, quoted[1], C, isWord);
            if (cited && cited.direct.length && !cited.doubt) { cited.word = String(word); return cited; }
        }
        word = String(word).replace(/^((?:[ודשהבלכמ][\u0591-\u05C7]+){1,2})["״](?=[א-ת][\u0591-\u05C7]*[א-ת])(?=.*[\u05B1-\u05BB])/, '$1');
        var key = norm(word);
        if (!key) return null;
        var out = { word: word, key: key, abbr: [], direct: [], moreDirect: 0, near: [], guess: null, doubt: false };
        if (C && C.isHachem(word)) { out.direct = [C.HACHEM]; return out; }
        if (/[״"׳']/.test(word)) out.abbr = G.searchAbbreviations(word).results.filter(function (a) { return a.key === key; }).slice(0, 3);
        // Cette forme écrite du dictionnaire (חוּטֵי, מוּעָד…) est-elle le mot touché, voyelles comprises ? Sans quoi הַמּוֹעֵד (la fête) devenait un bœuf « averti ».
        var asForm = function (e, v, skip) { return e.forms.some(function (f) { return norm(f) === v && (!C || C.compare(word, v === e.key && !NIKUD1.test(f) ? e.he : f, skip) !== 'other'); }); };
        // Une expression (חֹל הַמּוֹעֵד) range chacun de ses mots parmi ses formes : elle ne compte pas comme fiche du mot.
        var single = function (e) { return !e.wordKeys || e.wordKeys.length < 2; };
        var common = C ? C.whole(word) : [];
        if (C && !common.length && !out.abbr.length && !(isWord && isWord(word))) {
            // Le mot que le dictionnaire de la Guémara trouve en retirant le moins de lettres l'emporte : וְהָכִי est וְ + הָכִי, pas וְהָ + כִּי.
            var depth = 0;
            for (; depth < 3; depth++) {
                var v0 = key.slice(depth);
                if (v0.length < 2 || !C.prefixOk(word, depth)) { depth = 3; break; }
                if (G.ENTRIES.some(function (e) { return e.key === v0 ? C.compare(word, e.he, depth) !== 'other' : single(e) && asForm(e, v0, depth); })) break;
            }
            if (depth) common = C.peeled(word, depth);
        }
        if (common.length) {
            // Un mot sans voyelles garde aussi les autres lectures du dictionnaire (על : « sur », puis « joug »).
            var others = NIKUD1.test(word) ? [] : G.ENTRIES.filter(function (e) { return e.key === key && !common.some(function (c) { return C.compare(c.he, e.he) === 'same'; }); });
            out.direct = common.concat(others).slice(0, 4);
            return out;
        }
        // אַקְּרָא, אַסֵּיפָא : le préfixe אַ (« sur »), si le mot entier n'est pas lui-même une fiche ; `prefix` est sa fiche, `rest` le mot qui suit, déjà cherché.
        var rest = C && C.afterOn(word);
        var spelled = function (e) { return e.key === key ? C.compare(word, e.he) !== 'other' : asForm(e, key, 0); };
        if (rest && !out.abbr.length && !G.ENTRIES.some(spelled) && !(isWord && isWord(word))) {
            var sub = lookup(G, norm, rest, C, isWord);
            if ((sub && sub.direct.length && !sub.doubt) || (isWord && isWord(rest))) {
                out.prefix = C.ON; out.rest = rest;
                out.direct = sub.direct; out.moreDirect = sub.moreDirect; out.doubt = sub.doubt;
                return out;
            }
        }
        var found = G.search(word);
        if (found.kind === 'guess') {
            // Une hypothèse n'est proposée que si la racine se lit en entier dans le mot, sans lettre faible (ו י ה א נ) : sinon elle trompe plus qu'elle n'aide
            // (זוֹנָה donnait « nourriture »). Et jamais une expression toute faite (« la lecture de la Torah » pour un mot de la racine קרא).
            var roots = found.roots.filter(function (r) {
                var k = norm(r);
                return !C || (!/[ויהאנ]/.test(k) && new RegExp(k.split('').join('[וי]?')).test(key));
            });
            var likely = found.results.filter(function (e) { return !C || (roots.some(function (r) { return norm(r) === e.rootKey; }) && e.wordKeys.length === 1); });
            if (likely.length) out.guess = { roots: roots, results: likely.slice(0, 3) };
            return out;
        }
        var variants = [key];
        if (key.length >= 3 && G.PREFIXES.indexOf(key.charAt(0)) >= 0) variants.push(key.slice(1));
        if (key.length >= 4 && G.PREFIXES.indexOf(key.charAt(0)) >= 0 && G.PREFIXES.indexOf(key.charAt(1)) >= 0) variants.push(key.slice(2));
        var isDirect = function (e) {
            return variants.some(function (v) { return e.key === v || e.forms.some(function (f) { return norm(f) === v; }); });
        };
        var family = found.kind === 'root' ? found.family : [];
        // Le mot écrit exactement ainsi d'abord, puis ses formes et préfixes, puis le reste de la famille (le tri est stable : l'ordre du dictionnaire sinon).
        var rank = function (e) { return e.key === key ? 0 : (isDirect(e) ? 1 : 2); };
        // Une expression (מַאי טַעְמָא, יוֹם תְּרוּעָה…) range chacun de ses mots parmi ses formes pour qu'on la retrouve en cherchant l'un d'eux. Mais le mot touché n'y a pas
        // son sens à lui : « יוֹם » n'y veut pas dire « jour de sonnerie ». Une telle expression n'est donc pas une fiche du mot : elle passe parmi les mots proches.
        var isPhrase = function (e) { return e.wordKeys && e.wordKeys.length > 1 && variants.indexOf(e.key) < 0 && family.indexOf(e) < 0; };
        var matched = found.results.filter(function (e) { return isDirect(e) || family.indexOf(e) >= 0; });
        var direct = matched.filter(function (e) { return !isPhrase(e); })
            .map(function (e, i) { return { e: e, r: rank(e), i: i }; })
            .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
            .map(function (x) { return x.e; });
        if (C) {
            // 0 : les voyelles s'accordent (ou on ne peut pas juger) ; 1 : homographe (mêmes lettres, autres voyelles) ; 2 : la lettre retirée n'est pas un préfixe.
            var clash = function (e) {
                if (family.indexOf(e) >= 0 && variants.indexOf(e.key) < 0) return 0;
                var worst = 2;
                variants.forEach(function (v, skip) {
                    var byForm = e.forms.some(function (f) { return norm(f) === v; });
                    if ((e.key !== v && !byForm) || (skip && !C.prefixOk(word, skip))) return;
                    worst = Math.min(worst, asForm(e, v, skip) || (e.key === v && C.compare(word, e.he, skip) !== 'other') ? 0 : 1);
                });
                return worst;
            };
            var sure = direct.filter(function (e) { return clash(e) === 0; });
            if (sure.some(function (e) { return rank(e) < 2; })) direct = sure;
            else { out.doubt = direct.length > 0; direct = direct.filter(function (e) { return clash(e) < 2; }); }
        }
        out.direct = direct.slice(0, 4);
        out.moreDirect = Math.max(0, direct.length - 4);
        out.near = matched.filter(isPhrase).concat(found.results.filter(function (e) { return matched.indexOf(e) < 0; })).slice(0, 2);
        return out;
    }

    // Le sens simple d'un mot que la Guémara n'a pas en fiche propre (זֶה, יוֹם, הֵם, עָלָיו…) : l'hébreu rabbinique reprend l'hébreu biblique, dont le dictionnaire connaît ces mots.
    // Ce dictionnaire cherche par les consonnes et propose donc des faux amis (אוֹמֵר → Omar, אֶחָד → rassembler ses forces, בְּרֵיהּ → son blé : en araméen « son fils »). On ne garde que le sûr :
    //  - forms : les prépositions à suffixe (עָלָיו « sur lui », לוֹ, עִמּוֹ…) ; pas les noms à suffixe, dont le suffixe araméen (־ֵיהּ) change tout ;
    //  - entries : les fiches du dictionnaire hébreu dont la vocalisation est exactement celle du mot touché (sans préfixe collé, accents ni daguesh), d'au moins 40 emplois dans la Bible (les mots plus rares sont presque toujours des faux amis), au plus 2, plus les fiches écrites
    //    à la main du glossaire de la Michna ou du Siddour ; jamais celles de la Guémara (déjà cherchées). Un mot sans voyelles ne peut pas être jugé : rien.
    // Les pluriels et les formes conjuguées (יָמִים, אוֹמֵר…) sont des formes écrites des fiches de la Guémara (js/gemaraData.js), pas du dictionnaire hébreu.
    // `lookup` : la recherche d'un mot du dictionnaire hébreu (LexiconCore.lookup ou MichnaLexicon.lookup) ; `analyze` : LexiconSuffix.analyze ; l'un ou l'autre peut manquer.
    var PREFIX_LETTERS = 'ובהלכשד';   // pas מ : מֵאוֹת (« centaines ») n'est pas « de signe », מֵחֲמַת n'est pas « de Hamat »
    function vocalSkeleton(s) {
        return String(s).replace(/[\u0591-\u05AF\u05B0\u05BC\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05F3\u05F4'"]/g, '')
            .replace(/[\u05B1\u05B2\u05B3\u05C7]/g, function (c) { return { '\u05B1': '\u05B6', '\u05B2': '\u05B7', '\u05B3': '\u05B8', '\u05C7': '\u05B8' }[c]; });
    }
    function vocalVariants(word) {
        var rest = vocalSkeleton(word), out = [rest];
        for (var n = 0; n < 2; n++) {
            var m = /^([א-ת])[\u05B1-\u05BB\u05C7]*/.exec(rest);
            if (!m || PREFIX_LETTERS.indexOf(m[1]) < 0) break;
            rest = rest.slice(m[0].length);
            if (rest.replace(/[^א-ת]/g, '').length < 2) break;
            out.push(rest);
        }
        return out;
    }
    function plainLookup(lookup, analyze, word) {
        var forms = (analyze ? analyze(word) : null) || [];
        forms = forms.filter(function (f) { return f.kind === 'preposition'; });
        var found = lookup ? lookup(word) : null;
        var variants = vocalVariants(word);
        var own = [], exact = [];
        ((found && found.direct) || []).forEach(function (e) {
            if (e.gemara) return;
            if (typeof e.occ !== 'number' || e.siddur || e.michna) own.push(e);
            else if (e.occ >= 40 && /[\u05B1-\u05BB\u05C7]/.test(word) && variants.indexOf(vocalSkeleton(e.he)) >= 0) exact.push(e);
        });
        exact.sort(function (a, b) { return b.occ - a.occ; });
        return { forms: forms, entries: own.concat(exact).slice(0, 2) };
    }

    // --- La page de Vilna à l'identique (js/app/talmud.js, scripts/talmud-daf/analyze_page.py) -----------------------------------------------------
    // Le plan d'une page (data/talmud/daf/<traité>/<amoud>.json) donne, pour la Guémara (G), Rachi (R) et Tossafot (T), les lignes imprimées et le rang du premier mot de chaque
    // ligne. Ce rang compte les mots de NOS textes, découpés ainsi (le script Python fait exactement la même chose) : les chaînes du flux mises bout à bout, séparées par une
    // espace, sans voyelles ni accents, coupées aux espaces (`v` : le mot avec ses voyelles, pour le dictionnaire au toucher). Chaque mot garde ses morceaux en gras (<b> : mot commenté, mots d'ouverture).
    // `raw` : une chaîne ou des tableaux de chaînes imbriqués (une page de Guémara, ou de commentaire). Rend [ { t: texte du mot, b: gras ?, runs: [ [texte, gras] ] } ].
    var NIKUD = /[\u0591-\u05C7]/g, NIKUD1 = /[\u0591-\u05C7]/;
    function dafTokens(raw) {
        var chars = [];
        (function walk(x) {
            if (typeof x === 'string') {
                if (chars.length) chars.push([' ', false]);
                var bold = false;
                x.split(/(<[^>]+>)/).forEach(function (part) {
                    if (part.charAt(0) === '<' && part.charAt(part.length - 1) === '>') {
                        if (part.replace(/^[<>\/ ]+|[<>\/ ]+$/g, '').toLowerCase() === 'b') bold = part.indexOf('</') !== 0;
                    } else part.split('').forEach(function (c) { chars.push([c, bold]); });
                });
            } else if (x) x.forEach(walk);
        })(raw);
        chars.push([' ', false]);
        var tokens = [], cur = [];
        chars.forEach(function (ch) {
            if (/\s/.test(ch[0])) {
                var voc = cur.map(function (c) { return c[0]; }).join('');
                cur = cur.filter(function (c) { return !NIKUD1.test(c[0]); });
                if (!cur.length) return;
                var runs = [], boldCount = 0;
                cur.forEach(function (c) {
                    if (c[1]) boldCount++;
                    var last = runs[runs.length - 1];
                    if (last && last[1] === c[1]) last[0] += c[0]; else runs.push([c[0], c[1]]);
                });
                tokens.push({ t: cur.map(function (c) { return c[0]; }).join(''), b: boldCount * 2 > cur.length, runs: runs, v: voc });
                cur = [];
            } else cur.push(ch);
        });
        return tokens;
    }

    // Les lignes d'un flux : pour chaque ligne du plan, ses mots (`words`) et ses bords. `ext` = les mots de l'amoud précédé de la fin de l'amoud précédent
    // et suivi du début du suivant (Rachi et Tossafot débordent d'une page imprimée à l'autre) ; `base` = indice du premier mot de l'amoud dans `ext`, `n` = son nombre de mots.
    // Les indices du plan sont relatifs au début de l'amoud (négatifs : mots de la page d'avant). null si le plan ne correspond pas aux textes.
    // Quand nos données ne rangent pas un commentaire dans l'ordre de l'imprimé, `stream.o` donne les tranches [début, fin) de nos mots dans l'ordre
    // de l'imprimé : les lignes découpent alors la suite de ces tranches mises bout à bout (premier mot de la ligne = rang dans cette suite).
    function dafLines(stream, ext, base, n) {
        if (!stream || !ext || stream.n !== n) return null;
        var seq = ext, off = base, a = stream.a || 0, e = stream.e == null ? n : stream.e;
        if (stream.o) {
            seq = [];
            for (var i = 0; i < stream.o.length; i++) {
                var r = stream.o[i];
                if (base + r[0] < 0 || base + r[1] > ext.length || r[1] < r[0]) return null;
                seq = seq.concat(ext.slice(base + r[0], base + r[1]));
            }
            off = 0; a = 0; e = seq.length;
            if (stream.e != null && stream.e !== e) return null;
        } else if (base + a < 0 || base + e > ext.length) return null;
        var lines = stream.lines;
        return lines.map(function (l, k) {
            var end = k + 1 < lines.length ? lines[k + 1][3] : e;
            // l[4] : 1 = ligne justifiée, 2 = cadre décoré (premier mot d'un traité), de hauteur l[5]
            return { y: l[0], x0: l[1], x1: l[2], full: l[4] === 1, frame: l[4] === 2, h: l[4] === 2 ? l[5] : null, words: seq.slice(off + l[3], off + Math.max(l[3], end)) };
        });
    }

    // Hauteur de la page affichée : le scan est coupé au ras de la dernière ligne alors qu'il garde un blanc au-dessus de la première ;
    // on prolonge la page pour que le blanc du bas soit au moins égal à celui du haut.
    function dafHeight(layout) {
        var top = Infinity, bottom = 0;
        Object.keys(layout.streams).forEach(function (s) {
            var st = layout.streams[s];
            st.lines.forEach(function (l) {
                var half = (l[4] === 2 ? l[5] : st.p) / 2;
                top = Math.min(top, l[0] - half);
                bottom = Math.max(bottom, l[0] + half);
            });
        });
        return top === Infinity ? layout.h : Math.max(layout.h, bottom + Math.max(0, top));
    }

    // Les mots qu'un plan montre, en rangs relatifs à son amoud (négatifs : fin de l'amoud précédent ; n et au-delà : début du suivant).
    function dafShown(stream) {
        var out = [], rs = stream.o || [[stream.a || 0, stream.e == null ? stream.n : stream.e]];
        rs.forEach(function (r) { for (var w = r[0]; w < r[1]; w++) out.push(w); });
        return out;
    }

    // Une page SANS plan, dont une voisine en a un : l'imprimé fait déborder Rachi et Tossafot d'une page à l'autre, et un plan peut montrer la fin de l'amoud
    // précédent ou le début du suivant, ou laisser à une voisine une partie de ses mots (ex. Berakhot : les Tossafot de 6b sont imprimées sur 6a). Pour que chaque
    // mot soit affiché une fois et une seule, la reconstruction montre : la fin de l'amoud précédent que son plan ne montre pas, puis ses propres mots que ni
    // l'un ni l'autre plan ne montre, puis le début du suivant que son plan ne montre pas. `prev` / `next` : le flux du plan voisin, ou null s'il n'y en a pas.
    // Rend des tranches [décalage d'amoud (-1, 0 ou 1), premier mot, fin] dans l'ordre de lecture. Même calcul : scripts/talmud-daf/check_coverage.py.
    function dafFallback(n, prev, next) {
        var out = [], own = [], k;
        for (k = 0; k < n; k++) own.push(true);
        if (prev) {
            var ps = dafShown(prev), last = -1;
            ps.forEach(function (w) { if (w >= prev.n) { if (w - prev.n < n) own[w - prev.n] = false; } else if (w > last) last = w; });
            if (last + 1 < prev.n) out.push([-1, last + 1, prev.n]);
        }
        var tail = null;
        if (next) {
            var ns = dafShown(next), first = next.n;
            ns.forEach(function (w) { if (w < 0) { if (n + w >= 0) own[n + w] = false; } else if (w < first) first = w; });
            if (first > 0) tail = [1, 0, first];
        }
        for (k = 0; k < n; k++) {
            if (!own[k]) continue;
            var r = out[out.length - 1];
            if (r && r[0] === 0 && r[2] === k) r[2] = k + 1; else out.push([0, k, k + 1]);
        }
        if (tail) out.push(tail);
        return out;
    }

    // Les chaînes d'un flux (`raw`, comme pour dafTokens) réduites aux mots de rang from..to-1, avec leurs voyelles et leur gras : une chaîne par chaîne
    // d'origine qui garde au moins un mot (les autres sont omises). Le découpage en mots est celui de dafTokens.
    function dafSlice(raw, from, to) {
        var out = [], idx = 0;
        (function walk(x) {
            if (typeof x !== 'string') { if (x) x.forEach(walk); return; }
            var s = '', bold = false, open = false, inWord = false, pend = '';
            var emit = function (c) {
                if (idx >= from && idx < to) {
                    if (bold && !open) { s += '<b>'; open = true; }
                    if (!bold && open) { s += '</b>'; open = false; }
                    s += c;
                }
            };
            x.split(/(<[^>]+>)/).forEach(function (part) {
                if (part.charAt(0) === '<' && part.charAt(part.length - 1) === '>') {
                    if (part.replace(/^[<>\/ ]+|[<>\/ ]+$/g, '').toLowerCase() === 'b') bold = part.indexOf('</') !== 0;
                    return;
                }
                part.split('').forEach(function (c) {
                    if (/\s/.test(c)) {
                        if (inWord) { idx++; inWord = false; }
                        if (open && !(idx >= from && idx < to)) { s += '</b>'; open = false; }
                        if (s && idx > from && idx < to) s += c === ' ' ? ' ' : c;
                    } else if (NIKUD1.test(c)) {
                        if (inWord) emit(c); else pend += c;     // voyelle sans lettre devant : rattachée au mot qui suit
                    } else {
                        if (!inWord) { inWord = true; if (pend) { var p = pend; pend = ''; p.split('').forEach(emit); } }
                        emit(c);
                    }
                });
            });
            if (inWord) idx++;
            if (open) s += '</b>';
            s = s.replace(/\s+$/, '');
            if (s) out.push(s);
        })(raw);
        return out;
    }

    return {
        vocalWord: vocalWord, countWords: countWords,
        dafTokens: dafTokens, dafLines: dafLines, dafHeight: dafHeight, dafShown: dafShown, dafFallback: dafFallback, dafSlice: dafSlice,
        tractates: tractates, find: find, rank: rank, amoudLabel: amoudLabel, pageOf: pageOf, hebrewAmoud: hebrewAmoud, dafOf: dafOf,
        chapterAt: chapterAt, chaptersStartingIn: chaptersStartingIn, step: step, isHadran: isHadran, dafYomiTarget: dafYomiTarget, dafYomiEnd: dafYomiEnd, dafSugyot: dafSugyot, sugyotAll: sugyotAll, DAF_YOMI: DAF_YOMI, wordAt: wordAt, readingsOf: readingsOf, lookup: lookup, plainLookup: plainLookup, summaryOf: summaryOf, refOf: refOf, sugyotIn: sugyotIn, michnaRefIn: michnaRefIn, talmudOfMishna: talmudOfMishna,
        hebrewNumber: M.hebrewNumber, maskIds: M.maskIds, parseComment: M.parseComment, stripMarks: M.stripMarks, splitLineParts: M.splitLineParts
    };
}));
