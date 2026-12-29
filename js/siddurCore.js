// =========================================================================
// === LE SIDDOUR SÉFARADE DES JOURS DE SEMAINE : QUELLE VARIANTE DIT-ON AUJOURD'HUI ? (calculs purs, sans DOM) ===
// =========================================================================
// Le texte (data/siddur/, en hébreu vocalisé, CC-BY-NC, voir scripts/build_siddur.js) est celui d'un siddour imprimé : il porte ses
// consignes en petits caractères (<small>) : « בקיץ: » (en été), « בחורף: » (en hiver), « בעשרת ימי תשובה: », « בראש חדש: », « בחנוכה: »…
// Ce fichier lit ces consignes et dit, pour un jour hébraïque donné, quelle variante s'applique : « on » (oui), « off » (non) ou « unknown »
// (on ne sait pas : par exemple « בתענית יחיד », un jeûne que seul le fidèle connaît).
//
// Règle d'or : on NE RETOUCHE JAMAIS le texte. Le résultat sert à mettre en valeur la variante du jour et à estomper les autres : rien n'est
// supprimé, rien n'est déplacé (une consigne comme « עֹשֶׂה שָׁלוֹם [בעשרת ימי תשובה אומר: הַשָּׁלוֹם] בִּמְרוֹמָיו » REMPLACE un mot : ajouter ou
// retirer du texte à notre façon le fausserait). Une consigne que l'on ne reconnaît pas reste telle qu'elle est écrite.
//
// Le jour est le jour HÉBRAÏQUE : il change à la sortie des étoiles (hebrewDayFixed), donc Arvit du soir est déjà « demain ».
// Contenu halakhique écrit à la main (la table des consignes, les dates des changements de saison) : **à relire par une personne compétente**.
// Testé dans tests/siddurCore.test.js. Écran : js/app/siddur.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./hebrewCalendarCore.js'), require('./zmanimCore.js'));
    else root.SiddurCore = factory(root.CalendarYearCore, root.HebrewCalendarCore, root.ZmanimCore);
}(typeof self !== 'undefined' ? self : this, function (CY, HC, Z) {
    'use strict';

    // --- Le texte : de l'HTML restreint (<b>, <small>, <big>, <br>) lu en arbre ----------------------------------------------------------
    // Un nœud : { t: 'text', v } ou { t: 'tag', n: 'b'|'small'|'big'|'br', c: [nœuds] }. Les entités &lt; et &gt; deviennent < et >.
    var TOKEN = /<(\/?)(b|small|big|br)\s*\/?>|[^<]+/gi;

    function decode(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }

    function parse(html) {
        var root = { t: 'tag', n: 'root', c: [] };
        var stack = [root];
        var m;
        TOKEN.lastIndex = 0;
        while ((m = TOKEN.exec(html)) !== null) {
            if (m[2]) {
                var name = m[2].toLowerCase();
                if (m[1]) {                                  // balise fermante : on remonte jusqu'à l'ouvrante de même nom
                    for (var i = stack.length - 1; i > 0; i--) if (stack[i].n === name) { stack.length = i; break; }
                } else {
                    var node = { t: 'tag', n: name, c: [] };
                    stack[stack.length - 1].c.push(node);
                    if (name !== 'br') stack.push(node);
                }
            } else {
                stack[stack.length - 1].c.push({ t: 'text', v: decode(m[0]) });
            }
        }
        return root;
    }

    function plain(node) {
        if (Array.isArray(node)) return node.map(plain).join('');
        return node.t === 'text' ? node.v : node.c.map(plain).join('');
    }
    var NIQQUD = /[֑-ׇ]/g;
    function stripNiqqud(s) { return s.replace(NIQQUD, ''); }
    // Le dictionnaire au toucher (js/app/reader-lookup.js) : le lecteur peut masquer les voyelles, mais on cherche le mot avec ses voyelles, plus sûr.
    // `orig` est le texte d'origine d'un nœud, `a`..`b` une portion du même texte affiché sans voyelles (stripNiqqud(orig)) : la même portion dans `orig`,
    // avec les voyelles et signes qui suivent sa dernière lettre.
    // Le texte du Siddour contient des signes qui coupent un mot sans en être la fin : des caractères invisibles (U+200D, U+034F, U+200E, dans « יְרוּשָׁלָ‍ִם »), le trait d'union insécable qui sépare le Nom divin par déférence (« אֱ‑לֹהֵינוּ »),
    // des lettres précomposées (וֹ, שׁ, כּ : U+FB1D à U+FB4F) et le guillemet ” employé comme gerchayim (יוּ”ד). `lookupScanText` les remplace, caractère pour
    // caractère (même longueur, donc mêmes positions), par ce que la recherche du mot touché sait lire ; `cleanLookupWord` nettoie le mot trouvé.
    function lookupScanText(text) {
        return String(text).replace(/[\u200D\u200E\u034F\u2011]/g, '\u05B0').replace(/[\uFB1D-\uFB4F]/g, 'א').replace(/\u201D/g, '\u05F4');
    }
    function cleanLookupWord(word) {
        return String(word).replace(/[\u200D\u200E\u034F\u2011]/g, '').replace(/\u201D/g, '\u05F4').normalize('NFD');
    }
    function niqqudSlice(orig, a, b) {
        var mark = /[֑-ׇ]/, i = 0, n = 0, start = -1;
        orig = String(orig);
        while (i < orig.length) {
            if (mark.test(orig.charAt(i))) { i++; continue; }
            if (n === a && start < 0) start = i;
            if (n === b) break;
            n++;
            i++;
        }
        if (start < 0) start = i;
        while (i < orig.length && mark.test(orig.charAt(i))) i++;
        return orig.slice(start, i);
    }
    var HEB_POINTS = /[\u0591-\u05BD\u05BF-\u05C7]/;       // les voyelles et signes de cantillation (pas le maqaf « ־ », qui est un trait d'union)
    function hasHebrew(s) { return /[א-ת]/.test(s); }
    function norm(s) { return stripNiqqud(s.replace(/\u05BE/g, ' ')).replace(/["״”“'׳־\-–]/g, ' ').replace(/\s+/g, ' ').trim(); }

    // --- Les consignes ---------------------------------------------------------------------------------------------------------------------
    // Les mots-clés d'une consigne (sans voyelles ni guillemets) : chacun est une « raison » de dire la variante ; une consigne qui en cite plusieurs
    // vaut pour l'une OU l'autre (« בראש חודש ובחול המועד » : Roch 'Hodesh ou 'Hol haMoed). L'ordre compte : le plus précis d'abord.
    var ATOMS = [
        ['aseret', /עשרת ימי תשובה|בעשי ?ת(\s|$)|^עשי ת/],
        ['hoshanaRabba', /הושענא רבה|הושענה רבה/],
        ['roshHashana', /בראש השנה|^ברה ש$/],
        ['moadim', /^במועדים/],
        ['rc', /בראש (חדש|חודש)|בליל ראש (חדש|חודש)|(^|\s)[בל]ר ?ח(\s|$)/],
        ['chPesach', /(חוה מ|חול המועד) פסח/],
        ['chSukkot', /(חוה מ|חול המועד) סוכות/],
        ['ch', /חול המועד|חוה מ\b|חוהמ/],
        ['shemini', /בשמיני עצרת/],
        ['pesach', /^בפסח|ובפסח|, בפסח|^לפסח/],
        ['shavuot', /בשבועות/],
        ['sukkot', /^בסוכות|ובסוכות|^לסוכות|^לסכות/],
        ['yomTov', /ביום טוב|ביו ט|יום טוב|וביו ט|ויו ט/],
        ['musafDay', /ביום שמתפללים( בו)? מוסף/],        // Chabbat, fête, Roch 'Hodesh, 'Hol haMoed : tous les jours de Moussaf
        ['hanukkah', /חנוכה/],
        ['hallelFull', /בימים שאין גומרים בהם את ההלל/],   // « les jours où l'on ne termine pas le Hallel, on saute ce passage » : le passage ne se dit qu'au Hallel complet
        ['purim', /פורים/],
        ['tishaBav', /תשעה באב/],
        ['fastPublic', /תענית (ציבור|צבור)/],
        ['fastIndividual', /תענית יחיד/],
        ['noTachanun', /ימים שאין בהם תחנון|ביום שאין אומרים תחנון/],
        ['summer', /בקיץ/],
        ['winter', /בחורף/],
        ['shabbat', /^בשבת|ובשבת|, בשבת/]
    ];

    // Les consignes propres à Chabbat : elles ne valent pas pour tous les Chabbats (« בשבת שובה » : le Chabbat des dix jours de pénitence ; « בשבת ר"ח » : un Chabbat
    // qui est aussi Roch 'Hodesh…). Une condition de cette liste REMPLACE les atomes simples qu'elle contient (« shabbat » + « rc » seraient lus « Chabbat OU Roch 'Hodesh »).
    var SHABBAT_ATOMS = [
        ['notYomTovWeekday', /ביום טוב שאינו שבת מדלגים קטע זה/],       // « un jour de fête qui n'est pas Chabbat, on saute ce passage » : le passage se dit tous les autres jours
        ['notShabbatRc', /(כשלא|שלא|לא) חל ראש (חדש|חודש) בשבת/],
        ['shabbatRc', /חל ראש (חדש|חודש) בשבת/],
        ['shabbatZachor', /בשבת זכור|שבת זכור/],
        ['mevarchim', /בשבת שלפני ראש (חדש|חודש)|שבת שלפני ראש (חדש|חודש)/],
        ['shabbatShuva', /בשבת (שובה|תשובה)|שבת שובה/],
        ['shabbatSpecial', /בשבת (ר ?ח|ראש חדש|ראש חודש) או|בשבת חנוכה או|בשבת חול המועד או/],
        ['shabbatRc', /בשבת (ר ח|ראש חדש|ראש חודש)/],
        ['shabbatHanukkah', /בשבת חנוכה/],
        ['shabbatCh', /בשבת (חול המועד|חוה מ|חוהמ)/]
    ];

    // Le début d'une consigne (avant le premier « : », ou toute la consigne s'il n'y en a pas), borné pour ne pas prendre une phrase pour une condition.
    function rubricHead(text) {
        var n = norm(text);
        var colon = text.indexOf(':');
        var head = colon >= 0 ? norm(text.slice(0, colon)) : n;
        return { n: n, head: head, endsWithColon: /:\s*$/.test(text.trim()), hasBody: colon >= 0 && hasHebrew(text.slice(colon + 1)) };
    }

    // Une consigne reconnue : { atoms: [...], endsWithColon, hasBody, insert } ; null sinon. `insert` : la consigne annonce un ajout « ici » (« אומר כאן »).
    function conditionOf(text) {
        var r = rubricHead(text);
        if (!r.head || r.head.length > 110) return null;
        // Une consigne s'écrit sans voyelles ; un texte vocalisé (le corps d'une variante) n'en est pas une.
        var rawHead = text.indexOf(':') >= 0 ? text.slice(0, text.indexOf(':')) : text;
        // (le livre vocalise par erreur un \u00AB \u05D0\u05B5\u05D9\u05DF \u00BB dans les consignes du Hallel : elles restent des consignes)
        if ((rawHead.match(/[\u05B0-\u05BD\u05BF-\u05C7]/g) || []).length > 1 && !/\u05D1\u05D9\u05DE\u05D9\u05DD \u05E9\u05D0\u05D9\u05DF \u05D2\u05D5\u05DE\u05E8\u05D9\u05DD \u05D1\u05D4\u05DD \u05D0\u05EA \u05D4\u05D4\u05DC\u05DC/.test(norm(rawHead))) return null;
        // « si l'on a oublié… » n'est pas une variante du jour ; mais « בתענית… אומר כאן…, וכן שליח ציבור ששכח… » en est une (elle commence par sa condition)
        if (/^אם /.test(r.head) || (/שכח/.test(r.head) && !/^ב(תענית|תשעה באב)/.test(r.head))) return null;          // « si l'on a oublié… » : ce n'est pas une variante du jour
        var atoms = [];
        ATOMS.forEach(function (a) { if (a[1].test(r.head) && atoms.indexOf(a[0]) === -1) atoms.push(a[0]); });
        // « רק בשבת שובה » etc. : « שבת » seul reste « shabbat » ; « חול המועד פסח » ne doit pas aussi compter comme « ch » générique
        if (atoms.indexOf('chPesach') !== -1 || atoms.indexOf('chSukkot') !== -1) atoms = atoms.filter(function (x) { return x !== 'ch'; });
        for (var si = 0; si < SHABBAT_ATOMS.length; si++) if (SHABBAT_ATOMS[si][1].test(r.head)) { atoms = [SHABBAT_ATOMS[si][0]]; break; }
        if (!atoms.length) return null;
        return { atoms: atoms, endsWithColon: r.endsWithColon, hasBody: r.hasBody, insert: /(אומר|אומרים|מוסיפים|מוסיף) כאן/.test(r.head), psalm: /מזמור זה/.test(r.head), says: /ואומרים$/.test(r.head) };
    }

    // « été / hiver » : la même consigne sert à deux choses (Machiv haRouah / Morid hatal, et Barekh alénou / Barekhénou). Le corps du texte les distingue.
    function refineSeason(atoms, bodyText) {
        if (atoms.indexOf('summer') === -1 && atoms.indexOf('winter') === -1) return atoms;
        var b = norm(bodyText);
        var kind = /ותן טל ומטר|ברך עלינו|ברכנו יהוה|ברכנו ה /.test(b) ? 'barech' : 'dew';
        return atoms.map(function (a) { return a === 'summer' ? kind + 'Summer' : a === 'winter' ? kind + 'Winter' : a; });
    }

    // --- Les variantes dans un segment ---------------------------------------------------------------------------------------------------
    // Annote l'arbre d'un segment : un nœud peut recevoir `m` = { id, atoms, role: 'self' | 'marker' | 'body', label }. Les nœuds de même `id` forment
    // une variante (marqueur + corps) ; un nœud 'self' est une variante à lui seul (« בעשרת ימי תשובה אומר: הַשָּׁלוֹם »). Un marqueur sans corps
    // (une simple consigne) reçoit role 'rubric' : on peut le mettre en valeur, il n'estompe rien.
    function isMarkerText(t) { return !!conditionOf(t); }

    function annotate(node, counter) {
        var kids = node.c;
        for (var i = 0; i < kids.length; i++) {
            var k = kids[i];
            if (k.t !== 'tag' || k.n !== 'small') {
                if (k.t === 'tag' && k.n !== 'br') annotate(k, counter);
                continue;
            }
            var text = plain(k);
            var cond = conditionOf(text);
            if (!cond) { annotate(k, counter); continue; }
            if (cond.hasBody) {                                              // « בעשרת ימי תשובה אומר: הַשָּׁלוֹם » : marqueur et corps dans la même balise
                k.m = { id: counter.n++, atoms: refineSeason(cond.atoms, text.slice(text.indexOf(':') + 1)), role: 'self', label: text.slice(0, text.indexOf(':')).trim() };
                continue;
            }
            // 9 Av, Arvit : « מנהג ירושלים לומר בערבית של תשעה באב נחם » (sans « : ») annonce tout le passage « Na'hem », jusqu'à « וממשיך : את צמח ».
            // C'est un bloc replié « pas aujourd'hui » les autres jours ; le « Boné Yérouchalayim » ordinaire qui le suit reste dit.
            if (!cond.endsWithColon && cond.atoms.length === 1 && cond.atoms[0] === 'tishaBav' && /נחם/.test(text)) {
                var endAt = -1;
                for (var f = i + 1; f < kids.length; f++) if (kids[f].t === 'tag' && kids[f].n === 'small' && /^וממשיך/.test(plain(kids[f]).trim())) { endAt = f; break; }
                if (endAt > i) {
                    var nahemId = counter.n++;
                    k.m = { id: nahemId, atoms: cond.atoms, role: 'marker', label: text.trim() };
                    // Les sauts de ligne qui entourent le passage (« <br><br> ») sont des « écarts » : ni dans le corps (ils feraient un grand vide dans le bloc
                    // déplié), ni dans le texte voisin (ils feraient un grand vide autour du bloc replié). Le rendu les ignore.
                    var isGap = function (n) { return (n.t === 'tag' && n.n === 'br') || (n.t === 'text' && !n.v.trim()); };
                    var gapM = { id: nahemId, atoms: cond.atoms, role: 'gap' };
                    var from = i + 1;
                    while (from < endAt && isGap(kids[from])) kids[from++].m = gapM;
                    for (var b = from; b <= endAt; b++) kids[b].m = { id: nahemId, atoms: cond.atoms, role: 'body' };
                    for (var g = i - 1; g >= 0 && isGap(kids[g]) && !kids[g].m; g--) kids[g].m = gapM;
                    for (var h = endAt + 1; h < kids.length && isGap(kids[h]); h++) kids[h].m = gapM;
                    i = endAt;
                    continue;
                }
            }
            // « בפורים אומרים » (sans « : ») suivi d'une balise de texte : même chose qu'avec « : » (le corps est la balise suivante), sinon le texte de Pourim
            // resterait affiché en plein Hanouka. On ne le fait que si le marqueur finit par « אומרים » et qu'un vrai corps le suit.
            var nx = i + 1;
            while (nx < kids.length && kids[nx].t === 'text' && !kids[nx].v.trim()) nx++;
            var impliedColon = !cond.endsWithColon && /(^|\s)אומרים$/.test(norm(text)) && nx < kids.length && kids[nx].t === 'tag' && kids[nx].n === 'small' &&
                !isMarkerText(plain(kids[nx])) && hasHebrew(plain(kids[nx]));
            if (!cond.endsWithColon && !impliedColon) { k.m = { id: counter.n++, atoms: cond.atoms, role: 'rubric', label: text.trim() }; continue; }
            // Un marqueur qui finit par « : » : son corps est le nœud suivant (une balise <small> qui n'est pas un marqueur), ou la suite du texte
            // jusqu'au marqueur suivant.
            var j = i + 1;
            while (j < kids.length && kids[j].t === 'text' && !kids[j].v.trim()) j++;
            var id = counter.n++;
            var body = [];
            if (j < kids.length && kids[j].t === 'tag' && kids[j].n === 'small' && !isMarkerText(plain(kids[j]))) {
                body = [kids[j]];
                annotate(kids[j], counter);
                i = j;
            } else {
                var e = i + 1;
                while (e < kids.length && !(kids[e].t === 'tag' && kids[e].n === 'small' && isMarkerText(plain(kids[e])))) { body.push(kids[e]); e++; }
                i = e - 1;
            }
            var bodyText = plain(body);
            if (!hasHebrew(bodyText)) { k.m = { id: id, atoms: cond.atoms, role: 'rubric', label: text.trim() }; continue; }
            var atoms = refineSeason(cond.atoms, bodyText);
            k.m = { id: id, atoms: atoms, role: 'marker', label: text.trim().replace(/:$/, '') };
            body.forEach(function (b) { b.m = { id: id, atoms: atoms, role: 'body' }; });
        }
    }

    // La traduction française de l'Arvit (segment « Demeure au milieu de Jérusalem ») contient le passage « Na'hem » du 9 Av : hors 9 Av, on l'ôte, comme on replie le texte.
    function frWithoutNahem(fr) {
        return fr.replace(/Selon l'usage de Jérusalem, à Arvit du 9 Av[\s\S]*?Puis on continue\s:\s«\sFais germer…\s»\.\s/, '');
    }

    function analyseSegment(html, counter) {
        var tree = parse(html);
        annotate(tree, counter || { n: 1 });
        return tree;
    }

    // --- Les blocs : une consigne seule dans son segment, suivie de segments de texte ---------------------------------------------------
    // « בקיץ: » (un segment) puis la bénédiction d'été (le segment suivant) ; « בראש חודש ובחול המועד מוסיפים: » puis tout l'ajout (Yaalé véyavo)…
    // Retourne [{ from, to, atoms, title }] : les segments from..to (inclus) sont le corps ; `from - 1` est la consigne. Les consignes qui ne se
    // terminent pas par « : » (sauf « אומר כאן ») ne forment pas de bloc : le segment suivant n'est pas forcément à elles (« בראש חדש יש לומר כאן הלל… »).
    function onlySmall(tree) {
        var kids = tree.c.filter(function (k) { return !(k.t === 'text' && !k.v.trim()); });
        return kids.length > 0 && kids.every(function (k) { return k.t === 'tag' && (k.n === 'small' || (k.n === 'b' && smallsOrEmpty(k))); });
    }
    // Un gras qui n'entoure que des consignes (ou rien) : le segment reste une consigne (« <small><b></b></small><b> <small>על הניסים…</small></b> »).
    function smallsOrEmpty(b) {
        var kids = b.c.filter(function (k) { return !(k.t === 'text' && !k.v.trim()); });
        return kids.every(function (k) { return k.t === 'tag' && (k.n === 'small' || (k.n === 'b' && smallsOrEmpty(k))); });
    }

    // Un segment tout en gras dans la source (<b><small>…</small></b>) se lit à travers le gras.
    function unwrapBold(tree) {
        var kids = tree.c.filter(function (k) { return !(k.t === 'text' && !k.v.trim()); });
        if (kids.length !== 1 || kids[0].t !== 'tag' || kids[0].n !== 'b') return tree;
        var inner = kids[0].c.filter(function (k) { return !(k.t === 'text' && !k.v.trim()); });
        return inner.length && inner.every(function (k) { return k.t === 'tag' && k.n === 'small'; }) ? { t: 'tag', n: 'root', c: kids[0].c } : tree;
    }

    // Les consignes du Hallel (« בימים שאין גומרים בהם את ההלל… ») : dans les sections du Hallel, elles sont vocalisées par endroits et leur corps est en gras (le
    // reste de la section n'est pas concerné : une consigne vocalisée n'est pas une consigne).
    var HALLEL_RUBRIC = /בימים שאין גומרים בהם את ההלל/;

    function groups(segments) {
        var hallel = segments.some(function (s) { return HALLEL_RUBRIC.test(norm(plain(parse(s)))); });
        var trees = segments.map(function (s) { return hallel ? unwrapBold(parse(s)) : parse(s); });
        var out = [];
        var i = 0;
        while (i < segments.length) {
            var tree = trees[i];
            var text = plain(tree);
            var cond = hallel ? (onlySmall(tree) && HALLEL_RUBRIC.test(norm(text)) ? conditionOf(text) : null)
                : onlySmall(tree) && !HEB_POINTS.test(text) ? conditionOf(text) : null;
            if (!cond || !(cond.endsWithColon || cond.insert || cond.psalm || cond.says) || cond.hasBody) { i++; continue; }
            var from = i + 1;
            if (from >= segments.length) { i++; continue; }
            var next = trees[from];
            var to;
            if (cond.psalm) {                                                // « …לומר מזמור זה » : le psaume (vocalisé) est le segment suivant, seul
                if (!HEB_POINTS.test(plain(next))) { i++; continue; }
                to = from;
            } else if (!onlySmall(next)) {
                to = from;                                                   // le corps est un seul segment de texte (été / hiver)
            } else {
                to = from;
                while (to + 1 < segments.length && onlySmall(trees[to + 1]) && HEB_POINTS.test(plain(trees[to + 1]))) to++;
                if (!HEB_POINTS.test(plain(trees[from]))) { i++; continue; }
            }
            var bodyText = plain(trees.slice(from, to + 1).map(function (t) { return t; }));
            out.push({ header: i, from: from, to: to, atoms: refineSeason(cond.atoms, bodyText), title: text.replace(/\s+/g, ' ').trim() });
            i = to + 1;
        }
        return out;
    }

    // --- Le calendrier du jour hébraïque ------------------------------------------------------------------------------------------------------
    // Les dates du changement de saison. Machiv haRouah : de Chémini Atséret (22 Tichri) à Pessah (15 Nisan) ; Morid hatal : le reste. Véten tal
    // oumatar (Barekh alénou) : en Israël dès le 7 'Hechvan ; dans la diaspora dès le soir du 4 décembre (5 l'année qui précède une année civile
    // bissextile), jusqu'à Pessah. Un jour de fête n'est pas un jour de ce siddour : on ne se soucie que des jours ordinaires.
    function decemberStart(year) {
        var leapNext = ((year + 1) % 4 === 0 && (year + 1) % 100 !== 0) || (year + 1) % 400 === 0;
        return CY.gregorianToFixed(year, 12, leapNext ? 6 : 5);     // le jour civil qui suit le soir du 4 (ou du 5) décembre
    }

    // Le Chabbat qui précède Roch 'Hodesh : un des six jours suivants est le premier jour du mois (le 30 du mois précédent, ou le 1er), sauf Tichri (Roch Hachana).
    function mevarchim(fixed) {
        for (var d = 1; d <= 6; d++) {
            var h = HC.hebrewFromFixed(fixed + d);
            var prev = HC.hebrewFromFixed(fixed + d - 1);
            var first = h.day === 30 || (h.day === 1 && prev.day !== 30);
            if (first) return !(h.day === 1 && h.month === 'Tishri') && !(h.day === 30 && prev.month === 'Elul');
        }
        return false;
    }

    // opts : { jerusalem } — Jérusalem, ville fortifiée : Pourim (Al hanissim, la lecture) le 15 Adar ; ne compte qu'en Israël.
    function contextFor(fixed, israel, opts) {
        var jerusalem = !!(opts && opts.jerusalem) && !!israel;
        var h = HC.hebrewFromFixed(fixed);
        var year = h.year;
        var at = function (month, day, y) { return CY.hebrewToFixed(y === undefined ? year : y, month, day); };
        // L'hiver (Machiv haRouah) : du 22 Tichri au 15 Nisan de la MÊME année hébraïque (Tichri en est le premier mois, Nisan le septième).
        var winterFrom = at('Tishri', 22), winterTo = at('Nisan', 15);
        var dewWinter = fixed >= winterFrom && fixed < winterTo;
        // Véten tal oumatar : le décembre de cette année hébraïque est celui de l'année civile (année hébraïque − 3761).
        var talFrom = israel ? at('Heshvan', 7) : decemberStart(year - 3761);
        var talTo = winterTo;
        var barechWinter = fixed >= talFrom && fixed < talTo;
        var feasts = HC.feastsOf(year, israel);
        var inFeast = function (id) { return feasts.some(function (f) { return f.id === id && fixed >= f.fixed && fixed <= f.last; }); };
        var fastDay = feasts.filter(function (f) { return f.kind === 'fast' && f.fixed === fixed; })[0];
        var pesachFirst = at('Nisan', 15), sukkotFirst = at('Tishri', 15);
        var ytPesach = israel ? [pesachFirst, pesachFirst + 6] : [pesachFirst, pesachFirst + 1, pesachFirst + 6, pesachFirst + 7];
        var ytSukkot = israel ? [sukkotFirst, sukkotFirst + 7] : [sukkotFirst, sukkotFirst + 1, sukkotFirst + 7, sukkotFirst + 8];
        var pesach = inFeast('pessah'), sukkot = fixed >= sukkotFirst && fixed <= sukkotFirst + 6;
        var chPesach = pesach && ytPesach.indexOf(fixed) === -1;
        var chSukkot = sukkot && ytSukkot.indexOf(fixed) === -1;
        var shemini = fixed === at('Tishri', 22) || (!israel && fixed === at('Tishri', 23));
        var shavuot = inFeast('chavouot');
        var roshHashana = h.month === 'Tishri' && h.day <= 2;
        var yomTov = roshHashana || (h.month === 'Tishri' && h.day === 10) || ytPesach.indexOf(fixed) !== -1 || ytSukkot.indexOf(fixed) !== -1 || shemini || shavuot;
        var shabbat = HC.weekdayOf(fixed) === 6;
        var info = HC.dayInfo(fixed, israel);
        var purimId = HC.leap(year) ? 'AdarII' : 'Adar';
        var flags = {
            dewWinter: dewWinter, dewSummer: !dewWinter, barechWinter: barechWinter, barechSummer: !barechWinter,
            aseret: h.month === 'Tishri' && h.day <= 10,
            hoshanaRabba: h.month === 'Tishri' && h.day === 21,
            rc: h.day === 1 || h.day === 30,
            roshHashana: roshHashana, moadim: pesach || sukkot || shavuot || shemini, chPesach: chPesach, chSukkot: chSukkot, ch: chPesach || chSukkot,
            shemini: shemini, pesach: pesach, shavuot: shavuot, sukkot: sukkot, yomTov: yomTov,
            hanukkah: inFeast('hanouka'), purim: h.month === purimId && h.day === (jerusalem ? 15 : 14),
            // Le Hallel complet : le premier jour de Pessah (et le deuxième en diaspora), Chavouot, Souccot (les sept jours), Chémini Atséret et Sim'hat Torah, Hanouka.
            // Les six derniers jours de Pessah et Roch 'Hodech (hors Hanouka) : le demi-Hallel.
            hallelFull: fixed === pesachFirst || (!israel && fixed === pesachFirst + 1) || shavuot || sukkot || shemini || inFeast('hanouka'),
            musafDay: shabbat || yomTov || h.day === 1 || h.day === 30 || chPesach || chSukkot,
            tishaBav: !!fastDay && fastDay.id === 'tichabav', fastPublic: !!fastDay, shabbat: shabbat,
            noTachanun: Z.noTachanun(fixed, israel),
            tachanunMorning: Z.tachanunStatus(fixed, israel) === 'morning'
        };
        // Chabbats particuliers : le Chabbat des dix jours de pénitence, un Chabbat qui est aussi Roch 'Hodesh, 'Hol haMoed ou Hanouka, et le Chabbat qui précède Roch 'Hodesh.
        flags.notYomTovWeekday = !(yomTov && !shabbat);
        flags.shabbatShuva = shabbat && flags.aseret;
        flags.shabbatRc = shabbat && flags.rc;
        flags.notShabbatRc = shabbat && !flags.rc;
        flags.shabbatHanukkah = shabbat && flags.hanukkah;
        flags.shabbatCh = shabbat && flags.ch;
        flags.shabbatSpecial = shabbat && (flags.rc || flags.ch || flags.hanukkah);
        flags.mevarchim = shabbat && mevarchim(fixed);
        // Chabbat Zakhor : le Chabbat qui précède Pourim (Pourim tombe dans les six jours suivants).
        var purimDay = CY.hebrewToFixed(year, HC.leap(year) ? 'AdarII' : 'Adar', 14) - fixed;
        flags.shabbatZachor = shabbat && purimDay >= 1 && purimDay <= 6;
        return { fixed: fixed, hebrew: h, israel: !!israel, jerusalem: jerusalem, flags: flags, omer: info.omer, weekday: HC.weekdayOf(fixed), fast: fastDay ? fastDay.id : null, feasts: info.feasts.map(function (f) { return f.id; }) };
    }

    // Une variante s'applique-t-elle ? 'on' si l'une des raisons est vraie, 'unknown' si l'une est inconnue (jeûne de l'intéressé) et aucune vraie, sinon 'off'.
    var UNKNOWN_ATOMS = { fastIndividual: true };
    function evaluate(atoms, ctx) {
        var unknown = false;
        for (var i = 0; i < atoms.length; i++) {
            var a = atoms[i];
            if (UNKNOWN_ATOMS[a]) { unknown = true; continue; }
            if (ctx.flags[a] === true) return 'on';
            if (ctx.flags[a] === undefined) unknown = true;
        }
        return unknown ? 'unknown' : 'off';
    }

    // Le jour hébraïque (jour fixe) d'un instant en un lieu : il change à la sortie des étoiles.
    function hebrewDayFixed(place, nowMs, opts) {
        var d = Z.civilDateOf(place.tz, nowMs);
        var z = Z.zmanim(place, d.year, d.month, d.day, opts);
        var night = Z.rounded(z, 'tzeit');
        var fixed = CY.gregorianToFixed(d.year, d.month, d.day);
        return night !== null && nowMs >= night ? fixed + 1 : fixed;
    }

    // Ce qui change aujourd'hui, pour le résumé de l'écran : des identifiants (traduits par l'écran).
    function notesFor(ctx) {
        var f = ctx.flags, n = [];
        if (f.shabbat) n.push('shabbat');
        if (f.yomTov) n.push('yomTov');
        n.push(f.dewWinter ? 'machiv' : 'morid');
        n.push(f.barechWinter ? 'tal' : 'noTal');
        if (f.aseret) n.push('aseret');
        if (f.rc) n.push('rc');
        if (f.ch) n.push('ch');
        if (f.hanukkah) n.push('hanukkah');
        if (f.purim) n.push('purim');
        if (f.tishaBav) n.push('tishaBav');
        else if (f.fastPublic) n.push('fast');
        n.push(f.noTachanun ? 'noTachanun' : f.tachanunMorning ? 'tachanunMorning' : 'tachanun');
        if (ctx.omer) n.push('omer');
        return n;
    }

    // Omer : la ligne du jour N (les lignes « << הַיּוֹם … לָעֹמֶר >> » sont dans l'ordre) → l'indice du segment, ou -1.
    function omerSegment(segments, day) {
        var seen = 0;
        for (var i = 0; i < segments.length; i++) {
            var t = plain(parse(segments[i]));
            if (/^\s*<</.test(t) && /לעו?מר/.test(stripNiqqud(t))) { seen++; if (seen === day) return i; }
        }
        return -1;
    }

    // Empreinte du texte d'un segment sans voyelles : lie une traduction à son texte source.
    function fingerprint(html) {
        var text = stripNiqqud(plain(parse(html))).replace(/\s+/g, ' ').trim();
        var h = 5381;
        for (var i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
        return h.toString(36);
    }


    // Le psaume du jour (Chir chel yom) : chaque en-tête du livre dit à quel jour vaut le psaume qui le suit. 'on', 'off', 'unknown'
    // (la maison d'un deuil : l'application ne le sait pas), ou null si le texte n'est pas un de ces en-têtes.
    var WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'ששי'];
    function dayPsalm(text, ctx) {
        var t = norm(text);
        var m = /מזמור ליום (ראשון|שני|שלישי|רביעי|חמישי|ששי)/.exec(t);
        if (m) return ctx.weekday === WEEKDAYS.indexOf(m[1]) ? 'on' : 'off';
        var yes = null;
        if (/בצום גדליה|בעשרה בטבת/.test(t)) yes = ctx.fast === 'guedalia' || ctx.fast === 'tevet10';
        else if (/למחרת יום הכי?פורים/.test(t)) yes = ctx.hebrew.month === 'Tishri' && ctx.hebrew.day === 11;
        else if (/בחנוכה/.test(t)) yes = !!ctx.flags.hanukkah;
        else if (/בתענית אסתר|בפורים/.test(t)) yes = ctx.fast === 'esther' || !!ctx.flags.purim;
        else if (/בשבעה עשר בתמוז/.test(t)) yes = ctx.fast === 'tamouz17';
        else if (/בבית האבל/.test(t)) return 'unknown';
        else return null;
        return yes ? 'on' : 'off';
    }

    // --- Roch 'Hodech, Hanouka, Pourim, 'Hol haMoed (un jour de semaine) : l'office entier, dans l'ordre du livre ----------------------------------
    // Le livre (data/siddur/) range chacune de ces occasions à part. Ici, on compose l'office du jour à partir de ses sections : celles de la semaine jusqu'à
    // l'Amida, puis celles de l'occasion à la place des sections de la semaine qu'elles remplacent, puis la fin habituelle. Chabbat et les fêtes (Yom Tov) ont leurs
    // propres offices : aucune occasion n'est rendue ces jours-là.
    var OCCASIONS = ['rc', 'hanouka', 'pourim', 'chPesach', 'chSukkot', 'guedalia', 'tevet10', 'esther', 'tamouz17'];
    var OCC_HE = { rc: 'ראש חודש', hanouka: 'חנוכה', pourim: 'פורים', chPesach: 'חול המועד פסח', chSukkot: 'חול המועד סוכות',
        guedalia: 'צום גדליה', tevet10: 'עשרה בטבת', esther: 'תענית אסתר', tamouz17: 'שבעה עשר בתמוז' };
    // Les quatre jeûnes publics (Ticha BéAv a son propre office) : à Chaharit, après le Vidouï et la Nefilat apayim, les Sélihot du jour, puis les textes communs
    // aux quatre jeûnes (« El mélekh », « Anché émouna »… jusqu'à « Hapotéa'h yad », dans les Sélihot de Guédalia), le demi-Kaddich, puis la Torah (Vayé'hal).
    // Les consignes de fin du livre (« on continue El mélekh… ») ne sont pas reprises : l'office est déjà dans l'ordre, et le psaume du jour est choisi dans le Chir chel yom.
    var FAST_OCCASIONS = ['guedalia', 'tevet10', 'esther', 'tamouz17'];
    var FAST_SELIHOT = { guedalia: ['jeune-guedalia@3-29'], tevet10: ['jeune-tevet@2-13', 'jeune-guedalia@6-29'], esther: ['jeune-esther@2-11', 'jeune-guedalia@6-29'], tamouz17: ['jeune-tamouz@3-16', 'jeune-guedalia@6-29'] };
    var RC_SECTIONS = ['rh-ordre', 'rh-hallel', 'rh-hallel@34-', 'rh-ouva-letsion', 'rh-chir-chel-yom', 'rh-moussaf', 'rh-barkhi-nafchi', 'rh-qave', 'rh-ketoret', 'rh-alenou'];
    var KEEP_AFTER = ['chacharit-apres-alenou', 'chacharit-treize-principes', 'chacharit-dix-souvenirs', 'chacharit-avant-de-partir'];
    // Les sections « Hallel » du livre se terminent par la sortie du rouleau et la lecture de Roch 'Hodech (Pin'has) : à partir de ce segment, on ne les montre pas
    // quand l'occasion a sa propre lecture (Hanouka, 'Hol haMoed).
    var HALLEL_TAIL_FROM = 34;

    // Les occasions du jour, dans l'ordre : ['rc', 'hanouka'] (Roch 'Hodech Tévet tombe pendant Hanouka), ['pourim'], ['chPesach']… Vide un jour ordinaire, un Chabbat, un Yom Tov.
    // `base` : 'arvit' ne compte pas les jeûnes (le soir qui précède un jeûne mineur, on ne jeûne pas encore ; rien ne change à Arvit).
    function occasionsOf(ctx, base) {
        if (!ctx || !ctx.flags || ctx.flags.shabbat || ctx.flags.yomTov) return [];
        var f = ctx.flags, out = [];
        if (ctx.fast && FAST_OCCASIONS.indexOf(ctx.fast) >= 0 && base !== 'arvit') out.push(ctx.fast);
        if (f.rc) out.push('rc');
        if (f.hanukkah) out.push('hanouka');
        if (f.purim) out.push('pourim');
        if (f.chPesach) out.push('chPesach');
        if (f.chSukkot) out.push('chSukkot');
        return out;
    }

    // Les occasions d'un Chabbat (qui n'est pas aussi un jour de fête) : Roch 'Hodech, Hanouka, 'Hol haMoed. Pourim ne tombe pas un Chabbat.
    function shabbatOccasionsOf(ctx) {
        if (!ctx || !ctx.flags || !ctx.flags.shabbat || ctx.flags.yomTov) return [];
        var f = ctx.flags, out = [];
        if (f.rc) out.push('rc');
        if (f.hanukkah) out.push('hanouka');
        if (f.chPesach) out.push('chPesach');
        if (f.chSukkot) out.push('chSukkot');
        return out;
    }

    // Un jour de Roch 'Hodech qui n'est ni Chabbat ni jour de fête.
    function isRoshChodeshWeekday(ctx) { return occasionsOf(ctx).indexOf('rc') >= 0; }

    // Les offices de Chabbat un Chabbat d'occasion. Le livre annonce le Hallel dans l'Amida de Chaharit (« en Chabbat Roch 'Hodech, 'Hol haMoed ou Hanouka, on dit ici le Hallel, avant le Kaddich »)
    // sans en donner le texte : on le met après l'Amida (sans la sortie du rouleau de Roch 'Hodech qui le suit, la Torah de Chabbat étant celle du livre). À Hanouka, les lectures du
    // second rouleau suivent celle de Chabbat. Au Moussaf de 'Hol haMoed, le mizmor de la fête suit l'Amida.
    function shabbatOfficeFor(group, ids, occ, has) {
        var out = ids.slice(), trim = {};
        var after = function (anchor, id) { var at = out.indexOf(anchor); if (at >= 0 && has(id)) { out.splice(at + 1, 0, id); return true; } return false; };
        if (group === 'chabbat-chacharit') {
            if (after('chabbat-ch-amida', 'rh-hallel')) trim['rh-hallel'] = HALLEL_TAIL_FROM;
            if (occ.indexOf('hanouka') >= 0) after('chabbat-ch-tora', 'hanouka-chacharit');
        } else if (group === 'chabbat-moussaf') {
            if (occ.indexOf('chPesach') >= 0) after('chabbat-mo-amida', 'regalim-mizmor-pessah');
            else if (occ.indexOf('chSukkot') >= 0) after('chabbat-mo-amida', 'regalim-mizmor-souccot');
        }
        return { ids: out, trim: trim };
    }

    // Les sections de Chaharit de l'office du jour ; null si le livre n'a pas de quoi composer l'office (on garde alors celui de la semaine).
    function chacharitFor(ids, occ, has, opts) {
        var cut = ids.indexOf('chacharit-amida');
        if (cut < 0) return null;
        var head = ids.slice(0, cut + 1), tail = ids.slice(cut + 1);
        var without = function (list, drop) { return list.filter(function (x) { return drop.indexOf(x) < 0; }); };
        var all = function (list) { return list.every(function (id) { return has(parseRangeId(id).base); }); };
        var keep = tail.filter(function (id) { return KEEP_AFTER.indexOf(id) >= 0; });
        var has_ = function (o) { return occ.indexOf(o) >= 0; };
        if (has_('rc')) {
            var rc = RC_SECTIONS.slice();
            // la lecture de Hanouka (les Nessiim) n'est plus une section de l'office : elle est dans la feuille « Lecture de la Torah », avec le choix du jour
            // Roch 'Hodech et Hanouka : après le psaume du jour, « Mizmor chir 'hanoukat habayit » (psaume 30), puis « Hochi'énou » (ordre du livre d'office de Roch 'Hodech et Hanouka)
            if (has_('hanouka') && has('chacharit-chir-chel-yom')) rc.splice(rc.indexOf('rh-chir-chel-yom'), 1, 'rh-chir-chel-yom@0-13', 'chacharit-chir-chel-yom@18-20', 'rh-chir-chel-yom@13-');
            var trimR = {}; trimR['rh-hallel'] = HALLEL_TAIL_FROM;      // l'onglet « Hallel » s'arrête avant la sortie du rouleau, qui ouvre l'onglet « Lecture de la Torah »
            return all(rc) ? { ids: head.concat(rc, keep), trim: trimR } : null;
        }
        if (has_('hanouka')) {
            var han = ['rh-hallel', 'chacharit-tora'];     // la lecture de Hanouka est dans la feuille du bouton « Lecture de la Torah »
            if (!all(han)) return null;
            var trimH = {}; trimH['rh-hallel'] = HALLEL_TAIL_FROM;
            return { ids: head.concat(han, without(tail, ['chacharit-vidoui', 'chacharit-tora'])), trim: trimH };
        }
        if (has_('pourim')) {
            // la Méguila se lit après Achré, avant la fin d'Ouva lé-Tsion (« Véata kadoch ») ; la Torah de Pourim (Amalek) se lit comme en semaine
            var pou = ['pourim-jour', 'chacharit-tora', 'chacharit-achre', 'pourim-meguila', 'pourim-chochanat-yaakov'];
            if (!all(pou)) return null;
            return { ids: head.concat(pou, without(tail, ['chacharit-vidoui', 'chacharit-tora', 'chacharit-achre'])), trim: {} };
        }
        var fast = occ.filter(function (o) { return FAST_OCCASIONS.indexOf(o) >= 0; })[0];
        if (fast) {
            if (!opts || opts.rite !== 'sefarade') return null;      // les indices des tranches sont ceux du livre séfarade
            var vid = tail.indexOf('chacharit-vidoui');
            if (vid < 0) return null;
            var fs = ['chacharit-vidoui@0-10'].concat(FAST_SELIHOT[fast], ['chacharit-vidoui@33-']);
            if (!all(fs)) return null;
            return { ids: head.concat(tail.slice(0, vid), fs, tail.slice(vid + 1)), trim: {} };
        }
        if (has_('chPesach') || has_('chSukkot')) {
            var mizmor = has_('chPesach') ? 'regalim-mizmor-pessah' : 'regalim-mizmor-souccot';
            var hm = ['hm-hallel', 'chacharit-tora', 'chacharit-achre', 'chacharit-ouva-letsion', 'chacharit-beit-yaakov', 'hm-moussaf', mizmor, 'chacharit-qave', 'chacharit-alenou'];
            if (!all(hm)) return null;
            var trimM = {}; trimM['hm-hallel'] = HALLEL_TAIL_FROM;
            return { ids: head.concat(hm, keep), trim: trimM };
        }
        return null;
    }

    // Minha d'un jeûne public (séfarade) : Achré ; on sort le rouleau, lecture de Vayé'hal (sections de Minha de Ticha BéAv), les haftarot facultatives
    // (« Chouva Israël », repliée : l'usage séfarade est de ne pas la lire), on remet le rouleau, « Tikon téfilati », demi-Kaddich, l'Amida. Au jeûne d'Esther, après
    // la répétition, « Lamnatséa'h 'al ayélet hacha'har » avant le Kaddich « Yéhé chlama » (le reste est réglé dans l'affichage, d'après le jour).
    var MINHA_FAST_TORAH = ['minha-achre@0-3', 'minha-achre@4-', 'chacharit-tora@1-10', 'tichabav-minha-sefer-torah', 'tichabav-minha-haftara@0-8', 'jeune-dirchou', 'tichabav-minha-haftara@8-'];
    function minhaFastFor(ids, occ, has, opts) {
        var fast = occ.filter(function (o) { return FAST_OCCASIONS.indexOf(o) >= 0; })[0];
        if (!fast || !opts || opts.rite !== 'sefarade') return null;
        var at = ids.indexOf('minha-achre');
        if (at < 0 || !MINHA_FAST_TORAH.every(function (id) { return has(parseRangeId(id).base); })) return null;
        var out = ids.slice(0, at).concat(MINHA_FAST_TORAH, ids.slice(at + 1));
        var v = out.indexOf('minha-vidoui');
        if (fast === 'esther' && v >= 0 && has('chacharit-chir-chel-yom')) out.splice(v, 1, 'minha-vidoui@0-21', 'chacharit-chir-chel-yom@21-22', 'minha-vidoui@21-');
        return { ids: out, trim: {} };
    }

    // « Chéma qoli » (supplique attribuée à Rav Haï Gaon) : pas à Minha des jours ordinaires. On la place, repliée « selon l'usage », seulement :
    // - avant Minha d'un jeûne public, sauf si le jeûne tombe un vendredi (pas de Tahanoun à Minha avant Chabbat) et au jeûne d'Esther la veille de Pourim
    //   (pas de Tahanoun à Minha ; mais l'année où le jeûne est avancé au jeudi, on la dit) ;
    // - avant Minha de Yom Kippour Katan : la veille de Roch 'Hodech, avancée au jeudi quand elle tomberait un vendredi ou un Chabbat ; ni avant Roch Hachana,
    //   ni un jour sans Tahanoun (avant Roch 'Hodech Tévet, pendant Hanouka ; avant Roch 'Hodech Iyar, en Nissan) ;
    // - le matin de Roch 'Hodech, avant Chaharit (les communautés qui chantent les bakachot avant la prière).
    // La veille de Kippour (avant Kol Nidré) et les Chovavim n'ont pas d'office dans l'application.
    function yomKippourKatan(ctx) {
        if (!ctx || !ctx.flags || ctx.flags.noTachanun || ctx.flags.shabbat || ctx.flags.yomTov) return false;
        var opts = { jerusalem: ctx.jerusalem };
        for (var d = 1; d <= 4; d++) {
            var next = contextFor(ctx.fixed + d, ctx.israel, opts);
            if (!next.flags.rc || contextFor(ctx.fixed + d - 1, ctx.israel, opts).flags.rc) continue;
            if (next.hebrew.month === 'Tishri') return false;
            var eve = ctx.fixed + d - 1, wd = HC.weekdayOf(eve);
            if (wd === 5 || wd === 6) eve -= wd - 4;          // vendredi ou Chabbat : le jeudi qui précède
            return eve === ctx.fixed;
        }
        return false;
    }
    function chemaQoliToday(base, ctx) {
        if (!ctx || !ctx.flags) return false;
        if (base === 'chacharit') return occasionsOf(ctx).indexOf('rc') >= 0;
        if (base !== 'minha' || ctx.flags.shabbat || ctx.flags.yomTov) return false;
        var fast = ctx.fast && FAST_OCCASIONS.indexOf(ctx.fast) >= 0 ? ctx.fast : null;
        if (fast) return HC.weekdayOf(ctx.fixed) !== 5 && !(fast === 'esther' && (ctx.flags.noTachanun || ctx.flags.tachanunMorning));
        return yomKippourKatan(ctx);
    }
    // Les sections d'un office, avec « Chéma qoli » le jour où on la dit (rite séfarade) : en tête de Minha, avant « Pethi'hat Eliyahou » à Chaharit.
    function withChemaQoli(base, ids, ctx, opts) {
        if (!opts || opts.rite !== 'sefarade' || !chemaQoliToday(base, ctx) || ids.indexOf('minha-chema-qoli') >= 0) return ids;
        var at = base === 'chacharit' ? ids.indexOf('chacharit-petihat-eliyahou') : 0;
        var out = ids.slice();
        out.splice(at < 0 ? 0 : at, 0, 'minha-chema-qoli');
        return out;
    }

    // L'office du jour : { ids, trim } pour `base` ('chacharit', 'minha', 'arvit'), d'après les sections de la semaine (`ids`), les occasions du jour et les sections que le livre
    // contient (`available`, facultatif). `trim` : { identifiant de section : premier segment à ne pas montrer }. Un jour ordinaire : les sections de la semaine, telles quelles.
    // `opts.friday` : le vendredi, avant Chabbat. `base` peut aussi être un groupe de Chabbat (« chabbat-chacharit », « chabbat-moussaf »…) : voir shabbatOfficeFor.
    function officeFor(base, ids, occ, available, opts) {
        var plain = { ids: ids.slice(), trim: {} };
        if (!occ || !occ.length) return plain;
        var has = function (id) { return ids.indexOf(id) >= 0 || !available || available.indexOf(id) >= 0; };
        if (/^chabbat-/.test(base)) return shabbatOfficeFor(base, ids, occ, has);
        // Le vendredi de Hanouka, on allume avant Chabbat : l'allumage suit Minha (les bougies de Hanouka avant celles de Chabbat).
        if (base === 'minha' && occ.indexOf('hanouka') >= 0 && opts && opts.friday && has('hanouka-allumage')) return { ids: ids.concat(['hanouka-allumage']), trim: {} };
        if (base === 'chacharit') return chacharitFor(ids, occ, has, opts) || plain;
        if (base === 'minha') { var mf = minhaFastFor(ids, occ, has, opts); if (mf) return mf; }
        if (base === 'arvit') {
            var out = ids.slice();
            if (occ.indexOf('pourim') >= 0 && has('pourim-meguila') && has('pourim-chochanat-yaakov')) {
                var at = out.indexOf('arvit-amida');
                if (at >= 0) { out.splice(at + 1, 0, 'pourim-meguila', 'pourim-chochanat-yaakov'); return { ids: out, trim: {} }; }
            }
            if (occ.indexOf('hanouka') >= 0 && has('hanouka-allumage') && has('hanouka-maoz-tsour')) return { ids: out.concat(['hanouka-allumage', 'hanouka-maoz-tsour']), trim: {} };
        }
        return plain;      // Minha : les sections de la semaine (Yaalé véyavo, Al hanissim sont dans l'Amida)
    }

    // --- « Au réveil » en tête de chaque Chaharit ----------------------------------------------------------------------------------------------------
    // Le groupe « reveil » du livre (Modé Ani, Birkhot haChahar, Birkhot haTora ; chez les autres rites, ses propres sections) précède chaque Chaharit : on le recopie en tête du groupe
    // de la semaine et de celui de Chabbat (les offices d'occasion, composés sur ces groupes, le reprennent). Sauf chez les Ashkénazes un Chabbat, dont « chabbat-ch-debut » reprend
    // déjà ces bénédictions. Idempotent : une section déjà présente n'est pas ajoutée deux fois. Retourne les identifiants du groupe « Au réveil » (vide s'il n'y en a pas).
    var REVEIL_OFFICES = ['chacharit', 'chabbat-chacharit'];
    function reveilIds(groups) {
        var g = (groups || []).filter(function (x) { return x.id === 'reveil'; })[0];
        return g ? g.sections.map(function (s) { return s.id; }) : [];
    }
    function addReveilToChaharit(groups) {
        var ids = reveilIds(groups);
        if (!ids.length) return ids;
        var reveil = groups.filter(function (x) { return x.id === 'reveil'; })[0];
        REVEIL_OFFICES.forEach(function (gid) {
            var office = groups.filter(function (x) { return x.id === gid; })[0];
            if (!office || office.sections.some(function (s) { return s.id === 'chabbat-ch-debut'; })) return;
            var missing = reveil.sections.filter(function (s) { return !office.sections.some(function (o) { return o.id === s.id; }); });
            office.sections = missing.concat(office.sections);
        });
        return ids;
    }

    // --- Yom Tov : Pessah, Chavouot, Souccot, Chémini Atséret et Sim'hat Torah (l'office entier) -----------------------------------------------------
    // Le livre (data/siddur/) n'a pas d'office de fête à lui : il dit « prier comme en Chabbat » et ne range à part que les textes propres aux trois fêtes (groupe « regalim » : l'Amida,
    // le Moussaf, les mizmorim). On compose donc l'office du jour avec les sections de Chabbat du livre, celles des trois fêtes, et les deux indications du livre sur la place des mizmorim :
    // « בשלוש רגלים לפני תפילת ערבית, ובשחרית לאחר יושב בסתר עליון » (regalim-priere), et « אחר השכיבנו אומרים אלה מועדי » (regalim-mizmor-chemini). Rosh Hashana et Yom Kippour n'ont pas d'office ici.
    // Contenu halakhique **à relire par un rav** : le choix des sections de Chabbat et l'ordre. Testé dans tests/siddurCore.test.js.
    // Une section peut être lue en tranche : « id@a-b » = ses segments a à b-1 (b absent : jusqu'au bout). RANGE_NAMES donne un nom à chaque tranche utilisée.
    var YT_FESTIVALS = { pesach: 'pessah', shavuot: 'chavouot', sukkot: 'souccot', shemini: 'chemini' };
    var YT_NAMES = {
        pessah: { fr: 'Pessah', he: 'פסח' }, chavouot: { fr: 'Chavouot', he: 'שבועות' }, souccot: { fr: 'Souccot', he: 'סוכות' },
        chemini: { fr: 'Chémini Atséret', he: 'שמיני עצרת' }, simhat: { fr: 'Sim\'hat Torah', he: 'שמחת תורה' }
    };
    var RANGE_NAMES = {
        'rh-hallel@34-': { fr: 'Lecture de la Torah', he: 'קריאת התורה' },
        // Roch 'Hodech et Hanouka : le psaume du jour, puis « Mizmor chir 'hanoukat habayit », puis « Hochi'énou » (le Chir chel yom de Roch 'Hodech est coupé en deux pour l'y glisser)
        'rh-chir-chel-yom@0-13': { fr: 'Chir chel yom', he: 'שיר של יום' },
        'chacharit-chir-chel-yom@18-20': { fr: 'Psaume de Hanouka', he: 'מזמור שיר חנוכת הבית' },
        'rh-chir-chel-yom@13-': { fr: 'Hochi\'énou et remise de la Torah', he: 'הושיענו' },
        'chabbat-mi-ouva-letsion@0-5': { fr: 'Ouva lé-Tsion', he: 'ובא לציון' },
        'chabbat-mi-ouva-letsion@5-': { fr: 'Lecture de la Torah', he: 'קריאת התורה' },
        'chabbat-ch-psaumes@8-': { fr: 'Psaumes du Chabbat (suite)', he: 'שחרית של שבת (המשך)' },
        'chabbat-arvit-chema@13-': { fr: 'Chéma et ses bénédictions (fin)', he: 'ק"ש וברכותיה (סיום)' },
        'regalim-mizmor-chemini@3-4': { fr: 'Éllé moadé (après Hachkivénou)', he: 'אלה מועדי' },
        // Chaharit d'un jeûne public (FAST_SELIHOT)
        'chacharit-vidoui@0-10': { fr: 'Vidouï et Nefilat apayim', he: 'וידוי ונפילת אפים' },
        'jeune-guedalia@3-29': { fr: 'Sélihot du jeûne de Guédalia', he: 'סליחות לצום גדליה' },
        'jeune-tevet@2-13': { fr: 'Sélihot du 10 Tévet', he: 'סליחות לעשרה בטבת' },
        'jeune-esther@2-11': { fr: 'Sélihot du jeûne d\'Esther', he: 'סליחות לתענית אסתר' },
        'jeune-tamouz@3-16': { fr: 'Sélihot du 17 Tamouz', he: 'סליחות לי"ז בתמוז' },
        'jeune-guedalia@6-29': { fr: 'Textes communs aux quatre jeûnes', he: 'לארבע תעניות' },
        'chacharit-vidoui@33-': { fr: 'Demi-Kaddich', he: 'חצי קדיש' },
        // Minha d'un jeûne public (MINHA_FAST_TORAH)
        'minha-achre@0-3': { fr: 'Achré', he: 'אשרי' },
        'minha-achre@4-': { fr: 'Demi-Kaddich', he: 'חצי קדיש' },
        'chacharit-tora@1-10': { fr: 'Lecture de la Torah', he: 'קריאת התורה' },
        'tichabav-minha-haftara@0-8': { fr: 'Haftara', he: 'הפטרה' },
        'tichabav-minha-haftara@8-': { fr: 'Retour du Séfer Torah, Tikon téfilati', he: 'החזרת ספר תורה' },
        'minha-vidoui@0-21': { fr: 'Vidouï et Tahanoun', he: 'וידוי' },
        'chacharit-chir-chel-yom@21-22': { fr: 'Lamnatséa\'h \'al ayélet hacha\'har', he: 'למנצח על אילת השחר' },
        'minha-vidoui@21-': { fr: 'Kaddich Yéhé chlama', he: 'קדיש יהא שלמא' }
    };

    // « id@a-b » → { base, from, to } (to : null jusqu'au bout) ; une section entière → { base: id, from: 0, to: null, range: false }.
    function parseRangeId(id) {
        var m = /^(.+?)@(\d*)-(\d*)$/.exec(String(id));
        if (!m) return { base: String(id), from: 0, to: null, range: false };
        return { base: m[1], from: m[2] === '' ? 0 : +m[2], to: m[3] === '' ? null : +m[3], range: true };
    }

    // La fête d'un jour de Yom Tov : 'pessah' | 'chavouot' | 'souccot' | 'chemini', ou null (un autre jour, Roch Hachana et Yom Kippour compris).
    function yomTovFestival(ctx) {
        if (!ctx || !ctx.flags || !ctx.flags.yomTov) return null;
        for (var k in YT_FESTIVALS) if (ctx.flags[k]) return YT_FESTIVALS[k];
        return null;
    }

    // Le nom de la fête du jour : { fr, he } (Chémini Atséret le 22 Tichri, Sim'hat Torah le 23), ou null.
    function yomTovName(ctx) {
        var fest = yomTovFestival(ctx);
        if (!fest) return null;
        if (fest === 'chemini' && ctx.hebrew && ctx.hebrew.day === 23) return YT_NAMES.simhat;
        return YT_NAMES[fest];
    }

    // Minha du Chabbat séfarade : la lecture de la Torah est dans « Ouva lé-Tsion » ; on coupe la section à « Avant l'ouverture de l'arche » pour lui donner son onglet.
    function splitMinhaTorah(ids) {
        var out = [];
        ids.forEach(function (id) { if (id === 'chabbat-mi-ouva-letsion') out.push(id + '@0-5', id + '@5-'); else out.push(id); });
        return out;
    }

    // L'office d'un jour de Yom Tov : { ids, trim } pour `base` ('chacharit', 'moussaf', 'minha', 'arvit'), ou null si le jour n'a pas d'office de fête ici.
    // `has(id)` : la section existe dans le livre (facultatif ; sans elle, l'office est celui de la liste).
    function yomTovOffice(base, ctx, has) {
        var fest = yomTovFestival(ctx);
        if (!fest) return null;
        var shabbat = !!ctx.flags.shabbat;
        var mizmor = 'regalim-mizmor-' + fest + '@0-2';           // le mizmor de la fête (sans la consigne du Moussaf de 'Hol haMoed qui le suit dans le livre)
        var ids, trim = {};
        if (base === 'chacharit') {
            // Psaumes du Chabbat jusqu'à « Yochev besséter » (segment 7 : la consigne « ביו"ט מוסיפים כאן »), le mizmor de la fête, la suite des psaumes, puis comme en Chabbat ;
            // l'Amida des trois fêtes ; le Hallel après l'Amida (comme à Roch 'Hodech : le livre n'en donne pas la place autrement) ; la Torah, la Haftara, Achré.
            ids = ['chabbat-ch-psaumes', mizmor, 'chabbat-ch-psaumes@8-', 'chabbat-ch-pessoukei', 'chabbat-ch-chema', 'regalim-amida', 'hm-hallel', 'chabbat-ch-tora', 'chabbat-ch-haftara', 'chabbat-ch-achre'];
            trim['chabbat-ch-psaumes'] = 8;
            trim['hm-hallel'] = HALLEL_TAIL_FROM;                  // sans la sortie du rouleau de Roch 'Hodech qui termine le Hallel du livre
        } else if (base === 'moussaf') {
            ids = ['regalim-moussaf', 'chabbat-mo-ketoret', 'chabbat-mo-alenou'];
        } else if (base === 'minha') {
            // Un jour de semaine : comme Minha de semaine (Qorbanot, Achré), sans Tahanoun, avec l'Amida des trois fêtes. Un Chabbat : Minha de Chabbat, avec la Torah.
            ids = shabbat ? ['chabbat-mi-qorbanot', 'chabbat-mi-achre', 'chabbat-mi-ouva-letsion', 'regalim-amida', 'chabbat-mi-alenou'] : ['minha-qorbanot', 'minha-achre', 'regalim-amida', 'minha-alenou'];
        } else if (base === 'arvit') {
            // Le mizmor de la fête avant Arvit ; Arvit comme en Chabbat ; après Hachkivénou (et « Véchamrou » en Chabbat), « Éllé moadé » ; l'Amida des trois fêtes.
            ids = [mizmor, 'chabbat-arvit-barekhou', 'chabbat-arvit-chema', 'regalim-mizmor-chemini@3-4', 'chabbat-arvit-chema@13-', 'regalim-amida', 'arvit-alenou'];
            trim['chabbat-arvit-chema'] = 13;
        } else return null;
        if (has && !ids.every(function (id) { return has(parseRangeId(id).base); })) return null;
        return { ids: ids, trim: trim };
    }

    // --- Birkat haMazon et Mé'en chaloch : repères de lecture (sans DOM) ---------------------------------------------------------------------
    // Le Zimoun : qui parle ? `bare` est le segment sans voyelles ni ponctuation. Retourne 'lead' (l'officiant), 'resp' (les assistants),
    // 'again' (l'officiant reprend), 'go' (l'officiant poursuit), 'fast' (celui qui n'a pas mangé), ou null.
    function zimounRole(bare) {
        if (/^(ויאמר המזמן|ואומר המזמן|המזמן אומר)$/.test(bare)) return 'lead';
        if (/^(והמסובים עונים|המסובים עונים|ועונין המסובין)$/.test(bare)) return 'resp';
        if (/^וחוזר המזמן$/.test(bare)) return 'again';
        if (/^וממשיך$/.test(bare)) return 'go';
        if (/^מי שלא אכל עונה$/.test(bare)) return 'fast';
        return null;
    }

    // Mé'en chaloch : une ligne du menu « selon ce qu'on a mangé » → 0 (céréales), 1 (vin), 2 (sept espèces), ou -1.
    function mcRowKind(bare) {
        if (/^(אם אכל מזונות|על חמשת מיני דגן)/.test(bare)) return 0;
        if (/^(אם שתה יין|על היין)/.test(bare)) return 1;
        if (/^(אם אכל פרות משבעת|פירות שבעת המינים|על פירות משבעת המינים)/.test(bare)) return 2;
        return -1;
    }

    // Les suites de trois lignes (céréales, vin, sept espèces) : chacune devient un tableau. `bares` : les segments sans voyelles.
    function mcTables(bares) {
        var out = [];
        for (var i = 0; i + 2 < bares.length; i++) {
            if (mcRowKind(bares[i]) === 0 && mcRowKind(bares[i + 1]) === 1 && mcRowKind(bares[i + 2]) === 2) { out.push({ from: i, to: i + 2 }); i += 2; }
        }
        return out;
    }

    // Le Vidouï et le Tahanoun de Chaharit et de Min'ha (les trois rites) s'arrêtent au Kaddich qui les suit (« Ve'omer hazan Kaddich », « Hazan omer Hatsi Kaddich »,
    // « Kaddich Chalem », ou, dans le texte séfarade de Chaharit, le Kaddich lui-même). Rend l'indice de ce segment dans `bares` (segments sans voyelles), ou -1.
    // Un jour sans Tahanoun, tout ce qui précède cet indice ne se dit pas ; le Kaddich et la suite restent.
    var TAHANOUN_END = /^(חצי קדיש$|ואומר החזן קדיש|(הש.?ץ|ש.?ץ|החזן) אומר (חצי )?קדיש|קדיש שלם|יתגדל ויתקדש)/;
    function tahanounEnd(bares) {
        for (var i = 0; i < bares.length; i++) if (TAHANOUN_END.test(bares[i])) return i;
        return -1;
    }

    // « Atah horeta » (sortie du rouleau, Chabbat et fêtes) : le segment coupé après « ואין כמעשיך » (les deux premiers versets, que l'on saute un jour de fête qui n'est pas Chabbat), avec
    // sa traduction coupée après « rien n'égale Tes œuvres. ». Rend { first, second, fr1, fr2 } (deux arbres du même genre que le segment), ou null si le texte n'est pas celui qu'on attend :
    // le segment s'affiche alors entier.
    var ATA_SPLIT = new RegExp('ואיןכמעשיך'.split('').map(function (l) { return l + '[\\u0591-\\u05C7]*'; }).join('[\\s\\u05BE]*') + '[\\u0591-\\u05C7]*\\s*[:׃]?');
    function splitAtaHoreta(tree, fr) {
        if (!tree || !tree.c || !/^אתה הראת/.test(stripNiqqud(plain(tree)).trim())) return null;
        for (var j = 0; j < tree.c.length; j++) {
            var k = tree.c[j];
            if (k.t !== 'text') continue;
            var m = ATA_SPLIT.exec(k.v);
            if (!m) continue;
            var end = m.index + m[0].length;
            var rest = k.v.slice(end).replace(/^\s+/, '');
            if (!rest && j === tree.c.length - 1) return null;
            var first = { t: 'tag', n: 'root', c: tree.c.slice(0, j).concat([{ t: 'text', v: k.v.slice(0, end) }]) };
            var second = { t: 'tag', n: 'root', c: [{ t: 'text', v: rest }].concat(tree.c.slice(j + 1)) };
            var f = fr ? /^([\s\S]*?œuvres\.)\s*([\s\S]*)$/.exec(fr) : null;
            // La traduction de l'ensemble est entre guillemets : chaque moitié a les siens.
            return { first: first, second: second, fr1: f ? f[1].replace(/^«\s*/, '« ') + ' »' : null, fr2: f ? '« ' + f[2].replace(/^«\s*/, '') : fr };
        }
        return null;
    }

    // La fin de la Amida ('Habad, ashkénaze) : quand un même segment porte « Élokaï netsor » et le dernier « Yihyou leratzon », le verset du prénom se dit entre les deux.
    // Rend { before, after, frBefore, frAfter } (deux arbres), ou null si le segment n'est pas celui-là (quand « Yihyou » a son propre segment).
    var NETSOR = /נצו?ר לשוני/;
    var YIHYOU = /י[\u0591-\u05C7]*ה[\u0591-\u05C7]*י[\u0591-\u05C7]*ו[\u0591-\u05C7]*[\s\u05BE]+ל[\u0591-\u05C7]*ר[\u0591-\u05C7]*צ[\u0591-\u05C7]*ו[\u0591-\u05C7]*ן/g;
    function splitNameVerse(tree, fr) {
        if (!tree || !tree.c || !NETSOR.test(stripNiqqud(plain(tree)))) return null;
        for (var j = tree.c.length - 1; j >= 0; j--) {
            var k = tree.c[j];
            if (k.t !== 'text') continue;
            var at = -1, m;
            YIHYOU.lastIndex = 0;
            while ((m = YIHYOU.exec(k.v))) at = m.index;
            // Le « Yihyou » qui précède la prière (ouverture du même segment) n'est pas celui-là.
            if (at < 0 || !NETSOR.test(stripNiqqud(plain(tree.c.slice(0, j)) + k.v.slice(0, at)))) continue;
            var frAt = fr ? Math.max(fr.lastIndexOf('Que les paroles de ma bouche'), fr.lastIndexOf('May the words of my mouth')) : -1;
            return {
                before: { t: 'tag', n: 'root', c: tree.c.slice(0, j).concat([{ t: 'text', v: k.v.slice(0, at).replace(/\s+$/, '') }]) },
                after: { t: 'tag', n: 'root', c: [{ t: 'text', v: k.v.slice(at) }].concat(tree.c.slice(j + 1)) },
                frBefore: frAt > 0 ? fr.slice(0, frAt).trim() : fr || null, frAfter: frAt > 0 ? fr.slice(frAt).trim() : null
            };
        }
        return null;
    }

    // « Hachkivénou » du Chéma du coucher (séfarade) : un seul segment porte le texte des nuits de semaine puis celui des nuits de Chabbat et de Yom Tov, chacun sous sa consigne.
    // Rend { week, shabbat, shabbatText, frWeek, frShabbat } (deux arbres, et le texte hébreu du second sans sa consigne), ou null si le segment n'est pas celui-là.
    function splitHashkivenu(tree, fr) {
        if (!tree || !tree.c || !/^בלילות החול אומרים/.test(stripNiqqud(plain(tree)).trim())) return null;
        for (var j = 1; j < tree.c.length; j++) {
            if (!/^בלילות שבת וימים טובים אומרים$/.test(stripNiqqud(plain([tree.c[j]])).trim())) continue;
            var head = tree.c.slice(0, j);
            while (head.length && head[head.length - 1].n === 'br') head.pop();
            var at = fr ? fr.search(/(Les nuits de Chabbat|On the nights of Shabbat)/) : -1;
            return {
                week: { t: 'tag', n: 'root', c: head }, shabbat: { t: 'tag', n: 'root', c: tree.c.slice(j) }, shabbatText: plain(tree.c.slice(j + 1)),
                frWeek: at > 0 ? fr.slice(0, at).trim() : fr || null, frShabbat: at > 0 ? fr.slice(at).trim() : null
            };
        }
        return null;
    }

    // Un verset de nuit d'« Ana bekoa’h » (« ליל ג » puis le verset et ses initiales entre parenthèses) : le verset seul, ou null si le segment n'en est pas un.
    function nightVerse(tree) {
        if (!tree || !tree.c) return null;
        var kids = tree.c.filter(function (k) { return k.t !== 'text' || k.v.trim(); });
        if (kids.length !== 2 || !kids[1].c || !/^ליל [א-ז]$/.test(stripNiqqud(plain([kids[0]])).trim())) return null;
        return plain(kids[1].c.filter(function (k) { return k.n !== 'small'; })).trim() || null;
    }

    // --- Les parties proposées en lecture d'une section seule ------------------------------------------------------------------------------
    // Une section ouverte depuis un rayon dont chaque ligne est une section seule (« Vie », « Bénédictions »…) garde ce rayon pour onglets : « 1 sur 4 », pas
    // « 1 sur 17 » (tout le groupe du livre, qui rassemble d'autres textes). `rows` : les lignes du rayon (`ids`, `group`, `tanakh`, `recueil`).
    function rayonSiblings(rows) {
        if (!rows || !rows.length) return null;
        var ids = [];
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (r.group || r.tanakh || r.recueil || !r.ids || r.ids.length !== 1) return null;
            ids.push(r.ids[0]);
        }
        return ids.length > 1 ? ids : null;
    }
    // Les parties d'une section lue seule : le rayon d'entrée s'il contient la section, sinon tout son groupe du livre. Renvoie des { id, fr, he }.
    // `groupSections` : les sections de son groupe ; `lookup(id)` : { fr, he } d'une section du rayon.
    function partsFor(id, siblings, groupSections, lookup) {
        if (siblings && siblings.indexOf(id) !== -1) {
            var out = [];
            siblings.forEach(function (sid) { var f = lookup(sid); if (f) out.push({ id: sid, fr: f.fr, he: f.he }); });
            if (out.length > 1) return out;
        }
        return (groupSections || []).map(function (x) { return { id: x.id, fr: x.fr, he: x.he }; });
    }

    // --- La recherche d'une prière par son nom ----------------------------------------------------------------------------------------------
    // On cherche dans les titres (français et hébreu, sans voyelles ni accents) des sections et dans le nom de leur groupe. Chaque mot de la requête
    // doit s'y trouver (dans n'importe quel ordre). Rang : titre qui commence par la requête, puis mot du titre qui la commence, puis le reste.
    function searchKey(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[œ]/g, 'oe').toLowerCase()
            .replace(/[\u0591-\u05C7]/g, '').replace(/[\u05BE"״”“'’׳\-–()«»,.:;!?›]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function searchSections(groups, query, limit) {
        var q = searchKey(query);
        if (!q) return [];
        var words = q.split(' ');
        var out = [];
        (groups || []).forEach(function (g) {
            var gk = searchKey(g.fr);
            (g.sections || []).forEach(function (sec) {
                var title = searchKey(sec.fr), he = searchKey(sec.he);
                var hay = ' ' + title + ' ' + he + ' ' + gk + ' ';
                if (!words.every(function (w) { return hay.indexOf(w) !== -1; })) return;
                var inTitle = ' ' + title + ' ' + he + ' ';
                var rank = title.indexOf(q) === 0 ? 0
                    : words.every(function (w) { return inTitle.indexOf(' ' + w) !== -1; }) ? 1
                    : words.every(function (w) { return inTitle.indexOf(w) !== -1; }) ? 2 : 3;
                out.push({ id: sec.id, fr: sec.fr, he: sec.he, group: g.id, groupFr: g.fr, rank: rank });
            });
        });
        out.sort(function (x, y) { return x.rank - y.rank; });     // tri stable : l'ordre du livre à rang égal
        return limit ? out.slice(0, limit) : out;
    }

    // « Ribono chel olam » : la prière de celui qui a fait un mauvais rêve et en est préoccupé, dite à Birkat Cohanim (Berakhot 55b). Le siddour la place entre
    // la bénédiction des Cohanim (ou la formule de l'officiant, s'il n'y a pas de Cohanim) et « Sim chalom ». Texte hébreu repris du livre (photos de Ruben).
    // Traduction française écrite pour l'application. **À relire par un rav** (note pour le développeur : jamais affichée).
    var DREAM = {
        label: 'Si tu as fait un mauvais rêve',
        intro: 'Celui qui a fait un mauvais rêve et en est préoccupé récite ce texte après Birkat Cohanim.',
        he: 'רִבּוֹנוֹ שֶׁל עוֹלָם, אֲנִי שֶׁלָּךְ וַחֲלוֹמוֹתַי שֶׁלָּךְ, חֲלוֹם חָלַמְתִּי וְאֵינִי יוֹדֵעַ מַה הוּא. בֵּין שֶׁחָלַמְתִּי אֲנִי לְעַצְמִי, וּבֵין שֶׁחָלְמוּ לִי אֲחֵרִים, (וּבֵין שֶׁאֲנִי חָלַמְתִּי עַל אֲחֵרִים). אִם טוֹבִים הֵם, חַזְּקֵם וְאַמְּצֵם כַּחֲלוֹמוֹתָיו שֶׁל יוֹסֵף הַצַּדִּיק. וְאִם צְרִיכִים רְפוּאָה, רַפְּאֵם כְּמֵי מָרָה עַל־יְדֵי מֹשֶׁה רַבֵּנוּ עָלָיו הַשָּׁלוֹם, וּכְמֵי יְרִיחוֹ עַל־יְדֵי אֱלִישָׁע, וּכְנַעֲמָן מִצָּרַעְתּוֹ, וּכְחִזְקִיָּהוּ מֵחָלְיוֹ. וּכְשֵׁם שֶׁהָפַכְתָּ קִלְלַת בִּלְעָם בֶּן בְּעוֹר מְרָעָה לְטוֹבָה, כֵּן תַּהֲפוֹךְ לִי כָּל־חֲלוֹמוֹתַי לְטוֹבָה וּלְבְרָכָה, וְתִרְצֵנִי בְּרַחֲמֶיךָ הָרַבִּים. יִהְיוּ לְרָצוֹן אִמְרֵי־פִי וְהֶגְיוֹן לִבִּי לְפָנֶיךָ, יְהֹוָה צוּרִי וְגֹאֲלִי:',
        fr: 'Maître du monde, je suis à Toi et mes rêves sont à Toi. J\'ai fait un rêve et je ne sais pas ce qu\'il est : que je l\'aie rêvé pour moi-même, que d\'autres l\'aient rêvé pour moi (ou que j\'aie rêvé pour d\'autres). S\'ils sont bons, fortifie-les et renforce-les comme les rêves de Joseph le juste. Et s\'ils ont besoin de guérison, guéris-les, comme les eaux de Mara par Moïse notre maître, paix sur lui, comme les eaux de Jéricho par Élisée, comme Naaman de sa lèpre et comme Ézéchias de sa maladie. Et de même que Tu as changé la malédiction de Bilam, fils de Beor, en bénédiction, de même change pour moi tous mes rêves en bien et en bénédiction, et agrée-moi par Tes grandes compassions. « Que les paroles de ma bouche et la méditation de mon cœur soient agréables devant Toi, Éternel, mon Rocher et mon Rédempteur ! »'
    };
    // Où l'insérer : l'indice du segment (sans voyelles, ponctuation retirée : `bares`) avant lequel il se place, ou -1. C'est le premier « Sim chalom » (ou « Chalom rav », ou son titre)
    // qui suit de près le dernier verset de la bénédiction des Cohanim (« Yissa … »). Le repérage par le contenu vaut pour les trois rites et pour une section coupée en plages.
    function dreamAnchor(bares) {
        var yissa = /ישא \S+ פניו אליך/, shalom = /^(שים שלום|שלום רב|ברכה לשלום|ברכת השלום)/;
        for (var k = 0; k < bares.length; k++) {
            if (!shalom.test(bares[k])) continue;
            for (var j = Math.max(0, k - 7); j < k; j++) if (yissa.test(bares[j])) return k;
        }
        return -1;
    }

    // Les quatre mondes (Arba Olamot) de Cha'harit séfarade de semaine : un titre replié avant le segment `at` de chaque section, aux places du siddour imprimé
    // (photos de Ruben). `end` : où le monde s'achève ([avant, nom en italique] ; absent pour l'Atsilout, la Amida seule). Trois mondes à la montée, l'Atsilout,
    // puis les trois mêmes au retour. Explications d'après le texte fourni par Ruben. **À relire par un rav** (note pour le développeur : jamais affichée).
    var WORLD_ASSIYA = { title: 'LE MONDE DE L\u2019ACTION', he: 'עוֹלַם הָעֲשִׂיָּה' };
    var WORLD_YETSIRA = { title: 'LE MONDE DE LA FORMATION', he: 'עוֹלַם הַיְּצִירָה' };
    var WORLD_BERIA = { title: 'LE MONDE DE LA CRÉATION', he: 'עוֹלַם הַבְּרִיאָה' };
    var WORLD_ATSILOUT = { title: 'LE MONDE DE L\u2019ÉMANATION', he: 'עוֹלַם הָאֲצִילוּת' };
    var RETURN = ['Le mouvement de retour', 'La prière ne s\u2019arrête pas au sommet. Après la Amida, on redescend progressivement (Tahanoun, lecture de la Torah, Ouva lé-Tsion, Alénou) pour rapporter la clarté spirituelle acquise en haut jusque dans le monde de l\u2019Action, celui de notre journée concrète.'];
    function worldNote(world, at, end, rows) { return { at: at, title: world.title, he: world.he, end: end, rows: rows }; }
    var WORLDS = {
        'chacharit-debut': worldNote(WORLD_ASSIYA, 3, ['D\u2019ici jusqu\u2019à ', 'Baroukh chéamar'], [
            ['Les quatre mondes', 'La prière du matin est une ascension à travers les quatre mondes décrits par la Kabbale, comme l\u2019échelle de Yaakov : on ne passe pas d\u2019un coup des soucis matériels à la présence divine. Chaque partie correspond à un niveau de réalité, à une partie de l\u2019âme et à un degré de conscience.'],
            ['Assiya (l\u2019Action)', 'C\u2019est le monde matériel, celui de la réalité concrète et de l\u2019effort quotidien. Il commence avec les bénédictions du matin et va jusqu\u2019aux Korbanot, le récit des sacrifices.'],
            ['L\u2019enjeu', 'On remercie D.ieu pour le fonctionnement du corps (Acher yatsar) et l\u2019éveil des sens. Les Korbanot rappellent la maîtrise de l\u2019instinct matériel.'],
            ['Niveau de l\u2019âme', 'Le Néfech, l\u2019âme vitale.']
        ]),
        'chacharit-pessoukei': worldNote(WORLD_YETSIRA, 1, ['D\u2019ici jusqu\u2019au ', 'Yotser'], [
            ['Yetsira (la Formation)', 'C\u2019est le monde des émotions, des sentiments et des forces angéliques. Il correspond aux Pessouké dézimra, de Baroukh chéamar à Yichtaba\u2019h.'],
            ['L\u2019enjeu', 'En chantant les psaumes de David, on éveille l\u2019enthousiasme, la gratitude et l\u2019émerveillement devant la création. Le cœur s\u2019ouvre et se prépare.'],
            ['Niveau de l\u2019âme', 'Le Roua\u2019h, l\u2019esprit, l\u2019âme des émotions.']
        ]),
        'chacharit-chema': worldNote(WORLD_BERIA, 1, ['D\u2019ici jusqu\u2019à ', 'Gaal Yisraël'], [
            ['Beria (la Création)', 'C\u2019est le monde de l\u2019intellect pur, de la compréhension et du Trône divin. Il correspond aux bénédictions du Chéma (Yotser or, Ahavat olam, Émet véyatsiv) et au Chéma lui-même.'],
            ['L\u2019enjeu', 'On médite sur l\u2019ordre du monde, l\u2019amour divin et le don de la Torah, pour aboutir dans le Chéma à l\u2019acceptation consciente du joug du Ciel.'],
            ['Niveau de l\u2019âme', 'La Néchama, l\u2019âme de l\u2019intelligence et de l\u2019esprit.']
        ]),
        'chacharit-amida': worldNote(WORLD_ATSILOUT, 1, null, [
            ['Atsilout (l\u2019Émanation)', 'C\u2019est le monde de la proximité divine absolue, sans séparation ni intermédiaire. Il correspond à la Amida.'],
            ['L\u2019enjeu', 'On se tient debout, les pieds joints (comme les anges), en silence, face à face avec D.ieu. On ne parle plus de Lui à la troisième personne : on s\u2019adresse à Lui directement.'],
            ['Niveau de l\u2019âme', 'La \u2019Haya, l\u2019étincelle divine.']
        ]),
        'chacharit-achre': worldNote(WORLD_BERIA, 1, ['D\u2019ici jusqu\u2019à ', 'Téfila léDavid'], [
            RETURN,
            ['Beria (la Création)', 'En redescendant, on repasse d\u2019abord par le monde de l\u2019intellect et de la compréhension, celui de la Néchama.']
        ]),
        'chacharit-beit-yaakov': worldNote(WORLD_YETSIRA, 1, ['D\u2019ici jusqu\u2019à ', 'Qavé el Hachem'], [
            RETURN,
            ['Yetsira (la Formation)', 'On repasse par le monde des émotions et des sentiments, celui du Roua\u2019h.']
        ]),
        'chacharit-qave': worldNote(WORLD_ASSIYA, 1, ['D\u2019ici jusqu\u2019à ', '\u2019Alénou léchabéa\u2019h'], [
            RETURN,
            ['Assiya (l\u2019Action)', 'On revient au monde matériel, celui du Néfech : la journée concrète, où l\u2019on emporte ce que la prière a apporté.']
        ])
    };

    // Chaharit de Chabbat et de Yom Tov : la même montée en quatre mondes (les offices de fête reprennent les sections du Chabbat), sans titres au retour, où vient le
    // Moussaf. L'Assiya se place aux bénédictions du matin, la Atsilout devant l'Amida du Chabbat ou des fêtes. Même mise en garde : **à relire par un rav**.
    var SHABBAT_WORLDS = {
        'birkhot-hachahar': worldNote(WORLD_ASSIYA, 1, ['D\u2019ici jusqu\u2019à ', 'Baroukh chéamar'], [
            ['Chabbat et fêtes', 'La structure des quatre mondes est la même qu\u2019en semaine. La différence est dans l\u2019altitude : en semaine, on part de plus bas et on monte avec effort ; le Chabbat et à Yom Tov, toute la réalité est déjà élevée, et chaque monde reçoit un ajout qui en amplifie l\u2019éclat.'],
            ['Assiya (l\u2019Action)', 'Les bénédictions du matin et les Korbanot. La base est la même, avec en plus les sacrifices de Moussaf du Chabbat ou de la fête. Dès le réveil, la conscience est moins alourdie par les soucis de la semaine.'],
            ['Niveau de l\u2019âme', 'Le Néfech, l\u2019âme vitale.']
        ]),
        'chabbat-ch-pessoukei': worldNote(WORLD_YETSIRA, 1, ['D\u2019ici jusqu\u2019au ', 'Yotser'], [
            ['Yetsira (la Formation)', 'C\u2019est l\u2019étape la plus visiblement enrichie : des psaumes en plus, le Cantique de la mer chanté avec plus de solennité, et au sommet Nichmat kol \u2019haï, juste avant Yichtaba\u2019h.'],
            ['L\u2019enjeu', 'Ces ajouts élèvent le monde des émotions à un degré supérieur de gratitude et d\u2019émerveillement.'],
            ['Niveau de l\u2019âme', 'Le Roua\u2019h, l\u2019esprit, l\u2019âme des émotions.']
        ]),
        'chabbat-ch-chema': worldNote(WORLD_BERIA, 1, ['D\u2019ici jusqu\u2019à ', 'Gaal Yisraël'], [
            ['Beria (la Création)', 'Les bénédictions autour du Chéma s\u2019allongent le Chabbat, notamment avec Hakol yodoukha et El Adon, qui décrit les sphères célestes et les anges.'],
            ['L\u2019enjeu', 'L\u2019intelligence et la contemplation se tournent vers l\u2019harmonie du monde au septième jour, ou vers le sens historique et spirituel de la fête.'],
            ['Niveau de l\u2019âme', 'La Néchama, l\u2019âme de l\u2019intelligence et de l\u2019esprit.']
        ])
    };
    var SHABBAT_AMIDA = worldNote(WORLD_ATSILOUT, 1, null, [
        ['Atsilout (l\u2019Émanation)', 'Les treize demandes de la semaine, liées à ce qui nous manque, laissent la place à une seule bénédiction centrale sur la sainteté du jour (Yisma\u2019h Moché le Chabbat, Ata be\u2019hartanou à Yom Tov).'],
        ['L\u2019enjeu', 'Le face-à-face avec D.ieu est plus pur : on ne demande plus, on demeure dans la plénitude de Sa présence.'],
        ['Niveau de l\u2019âme', 'La \u2019Haya, l\u2019étincelle divine.'],
        ['Et le Moussaf ?', 'C\u2019est une seconde montée, encore plus haute. La Kabbale l\u2019associe à un degré supérieur de l\u2019Atsilout, souvent lié à la Yé\u2019hida, l\u2019étincelle la plus élevée de l\u2019âme, accessible seulement le Chabbat, à Roch \u2019Hodech et à Yom Tov.']
    ]);
    SHABBAT_WORLDS['chabbat-ch-amida'] = SHABBAT_WORLDS['regalim-amida'] = SHABBAT_AMIDA;

    // Le titre de monde d'une section, ou null. `viewIds` : les sections de l'office affiché ; les bénédictions du matin et l'Amida des fêtes servent à d'autres
    // offices, elles ne prennent le titre du Chabbat que dans un Chaharit de Chabbat ou de fête.
    function worldFor(id, viewIds) {
        if (WORLDS[id]) return WORLDS[id];
        if (!SHABBAT_WORLDS[id]) return null;
        if ((id === 'birkhot-hachahar' || id === 'regalim-amida') && !(viewIds || []).some(function (x) { return x === 'chabbat-ch-psaumes' || x === 'chabbat-ch-chema'; })) return null;
        return SHABBAT_WORLDS[id];
    }

    // La Havdala du soir qui ouvre le jour hébraïque `ctx` (`prev` : la veille). Elle ne se dit qu'en descendant d'un degré de sainteté :
    //   'chabbat'  : sortie de Chabbat, complète (aussi vers 'Hol haMoed) ;
    //   'yomtov'   : sortie de fête, vers la semaine ou 'Hol haMoed : vin et séparation, sans aromates ni flamme (491, 1) ;
    //   'kippour'  : sortie de Kippour : sans aromates, même un Chabbat (624, 3) ; la flamme doit être « reposée » (624, 4-5) ;
    //   'av'       : le soir après le jeûne du 9 Av tombé (ou reporté) au dimanche : vin et séparation seulement (556) ;
    //   'ner'      : le 9 Av commence à la sortie de Chabbat : la flamme seule (556, 1) ;
    //   'kiddouch' : une fête commence à la sortie de Chabbat : la séparation se dit dans le Kiddouch (Yakneha"z, 473, 1) ;
    //   null       : rien à dire (fête vers Chabbat, 1er vers 2e jour de fête, 'Hol haMoed vers la semaine, jours ordinaires).
    function havdalaKind(ctx, prev) {
        var shabbat = prev.flags.shabbat, yomTov = prev.flags.yomTov;
        if (prev.flags.tishaBav && !ctx.flags.tishaBav && HC.weekdayOf(prev.fixed) === 0) return 'av';
        if (!shabbat && !yomTov) return null;
        if (ctx.flags.yomTov) return shabbat ? 'kiddouch' : null;
        if (ctx.flags.shabbat) return null;
        if (ctx.flags.tishaBav) return shabbat ? 'ner' : null;
        if (yomTov && prev.hebrew.month === 'Tishri' && prev.hebrew.day === 10) return 'kippour';
        return shabbat ? 'chabbat' : 'yomtov';
    }

    return {
        havdalaKind: havdalaKind,
        splitMinhaTorah: splitMinhaTorah,
        WORLDS: WORLDS, SHABBAT_WORLDS: SHABBAT_WORLDS, worldFor: worldFor,
        DREAM: DREAM, dreamAnchor: dreamAnchor,
        searchKey: searchKey, searchSections: searchSections,
        rayonSiblings: rayonSiblings, partsFor: partsFor,
        zimounRole: zimounRole, mcRowKind: mcRowKind, mcTables: mcTables, tahanounEnd: tahanounEnd,
        RC_SECTIONS: RC_SECTIONS, OCCASIONS: OCCASIONS, FAST_OCCASIONS: FAST_OCCASIONS, FAST_SELIHOT: FAST_SELIHOT, MINHA_FAST_TORAH: MINHA_FAST_TORAH, yomKippourKatan: yomKippourKatan, chemaQoliToday: chemaQoliToday, withChemaQoli: withChemaQoli, OCC_HE: OCC_HE, HALLEL_TAIL_FROM: HALLEL_TAIL_FROM, occasionsOf: occasionsOf, shabbatOccasionsOf: shabbatOccasionsOf, isRoshChodeshWeekday: isRoshChodeshWeekday, officeFor: officeFor,
        addReveilToChaharit: addReveilToChaharit, reveilIds: reveilIds,
        fingerprint: fingerprint, parse: parse, splitAtaHoreta: splitAtaHoreta, splitHashkivenu: splitHashkivenu, splitNameVerse: splitNameVerse, nightVerse: nightVerse,
        YT_NAMES: YT_NAMES, RANGE_NAMES: RANGE_NAMES, parseRangeId: parseRangeId, yomTovFestival: yomTovFestival, yomTovName: yomTovName, yomTovOffice: yomTovOffice, plain: plain, stripNiqqud: stripNiqqud, niqqudSlice: niqqudSlice, lookupScanText: lookupScanText, cleanLookupWord: cleanLookupWord, conditionOf: conditionOf, analyseSegment: analyseSegment, groups: groups,
        contextFor: contextFor, mevarchim: mevarchim, evaluate: evaluate, frWithoutNahem: frWithoutNahem, hebrewDayFixed: hebrewDayFixed, notesFor: notesFor, omerSegment: omerSegment, decemberStart: decemberStart, dayPsalm: dayPsalm
    };
}));
