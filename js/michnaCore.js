// =========================================================================
// === LA MICHNA ET LE BARTENURA (DONNÉES ET RÈGLES, lecteur de l'Atelier) ===
// =========================================================================
// Les 63 traités de la Michna en hébreu, avec le commentaire de Rabbénou Ovadia de Bartenura (hébreu seul). Pur, sans DOM : testé dans
// tests/michnaCore.test.js. Les données viennent de data/michna/ (scripts/build_michna.js) :
//   index.json : { sedarim: [ { id, he, fr, tractates: [ { id, he, fr, chapters, mishnayot } ] } ] }
//   <traité>.json : { chapters: [ chapitre → [ michna → [texte, [commentaires du Bartenura]] ] ] }
// Un commentaire est du texte avec <b> (le mot commenté, le dibour hamatkhil), <i> (une citation) et <small> (une variante) ; tout le reste est du texte.
//   fr-<traité>.json : { v, id, chapters: [ chapitre → [ michna → traduction française ] ] } (Schwab, domaine public, et Krygier pour Avot, complétés par les traductions de TorahAxe).
//   <commentateur>-<traité>.json : { chapters: [ chapitre → [ michna → [commentaires] ] ] } ; counts-<traité>.json : { order, chapters: [ chapitre → [ masque ] ] }.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MichnaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les lettres hébraïques sous la forme de numéros (pour numéroter les michnayot : א, ב, … ; les « 15 » et « 16 » s'écrivent ט״ו et ט״ז).
    var UNITS = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    var TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
    var HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת'];
    function hebrewNumber(n) {
        n = Math.floor(n);
        if (!(n > 0 && n < 500)) return String(n);
        var s = HUNDREDS[Math.floor(n / 100)];
        var rest = n % 100;
        if (rest === 15) s += 'טו';
        else if (rest === 16) s += 'טז';
        else s += TENS[Math.floor(rest / 10)] + UNITS[rest % 10];
        return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
    }

    // Tous les traités à la suite, dans l'ordre de la tradition, chacun avec son ordre.
    function tractates(index) {
        var out = [];
        ((index && index.sedarim) || []).forEach(function (s) {
            s.tractates.forEach(function (t) {
                out.push({ id: t.id, he: t.he, fr: t.fr, chapters: t.chapters, mishnayot: t.mishnayot, comm: t.comm || [], seder: s.id, sederHe: s.he, sederFr: s.fr });
            });
        });
        return out;
    }

    function find(index, id) {
        var list = tractates(index);
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    }

    // Le chapitre suivant (delta = 1) ou précédent (delta = -1), en passant d'un traité à l'autre ; null aux deux extrémités de la Michna.
    // `at` : { id, chapter } (chapitre compté à partir de 1).
    function step(index, at, delta) {
        var list = tractates(index);
        var i = -1;
        for (var k = 0; k < list.length; k++) if (list[k].id === at.id) { i = k; break; }
        if (i < 0) return null;
        var chapter = at.chapter + delta;
        if (chapter >= 1 && chapter <= list[i].chapters) return { id: at.id, chapter: chapter };
        var j = i + delta;
        if (j < 0 || j >= list.length) return null;
        return { id: list[j].id, chapter: delta > 0 ? 1 : list[j].chapters };
    }

    // Découpe un commentaire en morceaux { s: texte, k: '' | 'b' | 'i' | 'small' } (b : mot commenté, i : citation, small : variante). Les balises ne sont jamais interprétées comme du HTML.
    function parseComment(raw) {
        var out = [];
        var kind = '';
        String(raw || '').split(/(<\/?(?:b|i|small)>)/).forEach(function (part) {
            var tag = /^<(\/?)(b|i|small)>$/.exec(part);
            if (tag) kind = tag[1] ? '' : tag[2];
            else if (part) out.push({ s: part, k: kind });
        });
        return out;
    }

    // Retire les voyelles et les accents (mode « sans voyelles ») ; le maqaf et le point-geresh restent.
    var MARKS = /[֑-ׇ]/g;
    function stripMarks(text) { return String(text || '').replace(MARKS, ''); }

    // Où couper « à la ligne » : les positions (dans le texte) où une nouvelle ligne commence, après chaque point, virgule, deux-points, point-virgule, point d'interrogation
    // ou d'exclamation suivi d'un espace (un guillemet fermant collé à la ponctuation reste sur la ligne). La ponctuation reste en fin de ligne ;
    // une ponctuation à l'intérieur d'une parenthèse (une référence comme « (ויקרא כב) ») ne coupe pas.
    function lineBreaks(text) {
        var s = String(text || '');
        var out = [];
        var depth = 0;
        for (var k = 0; k < s.length; k++) {
            var ch = s.charAt(k);
            if (ch === '(') depth++;
            else if (ch === ')') depth = Math.max(0, depth - 1);
            else if (depth === 0 && '.,:;?!'.indexOf(ch) !== -1) {
                var j = k + 1;
                while (j < s.length && '״"”׳\'’'.indexOf(s.charAt(j)) !== -1) j++;
                if (/\s/.test(s.charAt(j))) { out.push(j); k = j - 1; }
            }
        }
        return out;
    }

    // Découpe un texte « à la ligne » en lignes (jamais vides ; sans ponctuation, une seule ligne).
    function splitLines(text) {
        var s = String(text || '');
        var start = 0;
        var out = lineBreaks(s).map(function (at) { var line = s.slice(start, at).trim(); start = at; return line; });
        out.push(s.slice(start).trim());
        return out.filter(Boolean);
    }

    // Même découpe pour un texte en morceaux { s, k } (le gras d'un segment du Talmud, par exemple) : des lignes, chacune une liste de morceaux ; la mise en forme de chaque morceau est gardée.
    function splitLineParts(parts) {
        var breaks = lineBreaks(parts.map(function (p) { return p.s; }).join(''));
        var lines = [[]];
        var pos = 0;
        var b = 0;
        parts.forEach(function (part) {
            var from = 0;
            while (b < breaks.length && breaks[b] < pos + part.s.length) {
                lines[lines.length - 1].push({ s: part.s.slice(from, breaks[b] - pos), k: part.k });
                lines.push([]);
                from = breaks[b] - pos;
                b++;
            }
            lines[lines.length - 1].push({ s: part.s.slice(from), k: part.k });
            pos += part.s.length;
        });
        return lines.map(function (line, n) {
            // Les espaces de bout de ligne sautent : la ligne commence au premier mot.
            var out = line.filter(function (p) { return p.s; });
            if (n > 0 && out.length) out[0] = { s: out[0].s.replace(/^\s+/, ''), k: out[0].k };
            if (out.length) out[out.length - 1] = { s: out[out.length - 1].s.replace(/\s+$/, ''), k: out[out.length - 1].k };
            return out.filter(function (p) { return p.s; });
        }).filter(function (line) { return line.length; });
    }

    // Les résumés de data/michna/resume.json : { sedarim: { <ordre>: phrase }, tractates: { <traité>: { book: phrase, chapters: [phrase par chapitre] } } }.
    // Les trois phrases d'un chapitre : celle de son ordre, celle de son traité et la sienne ('' si le fichier ne la donne pas).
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

    // Les commentateurs d'une michna d'après son masque (le bit k est celui de order[k]), dans l'ordre de `order`.
    function maskIds(order, mask) {
        var out = [];
        (order || []).forEach(function (id, k) { if ((mask >> k) & 1) out.push(id); });
        return out;
    }

    // La typographie française : une espace insécable avant « : », une espace fine insécable avant « ; », « ? » et « ! », et à l'intérieur des guillemets « … ».
    // Les sources écrivent « soir? », « dit: » ou « «Soyez » » ; sans cela, le signe se coupe de son mot en fin de ligne. « ?! » et « 6:3 » (sans espace derrière) restent tels quels.
    function frenchTypography(text) {
        var s = String(text || '').replace(/«\s*/g, '«\u00A0').replace(/\s*»/g, '\u00A0»');
        var out = '';
        for (var i = 0; i < s.length; i++) {
            var ch = s.charAt(i);
            var next = s.charAt(i + 1);
            if ('?!;:'.indexOf(ch) >= 0 && (next === '' || /[\s)»"”’'?!]/.test(next))) {
                out = out.replace(/[ \t\r\n]+$/, '');
                var last = out.charAt(out.length - 1);
                if (out !== '' && '?!;:\u00A0\u202F'.indexOf(last) < 0) out += ch === ':' ? '\u00A0' : '\u202F';
            }
            out += ch;
        }
        return out;
    }

    // La traduction française de la Michna (Moïse Schwab, Le Talmud de Jérusalem, via Sefaria ; scripts/build_michna_fr.js) arrive avec ses notes de bas de page
    // (<sup class="footnote-marker"> et <i class="footnote">, qui peut contenir un <i> de titre) : on garde le seul texte de la michna, sans balises ni espaces en trop.
    function cleanFrench(raw) {
        // Une balise <sup> mal formée chez Sefaria (« magiesup>232</sup> », sans le « < ») est retirée de la même façon.
        var s = String(raw || '').replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, '').replace(/sup>[^<]*<\/sup>/g, '');
        var out = '';
        var re = /<(\/?)i(\s[^>]*)?>|<[^>]*>|[^<]+/g;
        var m;
        var depth = 0;   // > 0 : on est dans une note
        var tags = [];   // pour chaque <i> ouvert : true si c'est une note
        while ((m = re.exec(s))) {
            var part = m[0];
            if (/^<\/i>$/.test(part)) { if (tags.pop()) depth--; continue; }
            if (/^<i[\s>]/.test(part)) { var note = depth > 0 || /class="footnote"/.test(part); tags.push(note); if (note) depth++; continue; }
            if (part.charAt(0) === '<') { if (/^<br/i.test(part) && !depth) out += ' '; continue; }
            if (!depth) out += part;
        }
        return frenchTypography(out.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim());
    }

    // La traduction de la michna `i` (depuis 0) du chapitre `c` (depuis 0) dans un traité chargé (data/michna/fr-<traité>.json) ; '' s'il n'y en a pas.
    function frenchOf(book, c, i) {
        var chapter = book && book.chapters ? book.chapters[c] : null;
        var text = chapter ? chapter[i] : '';
        return typeof text === 'string' ? text : '';
    }

    // Le chapitre `c` a-t-il au moins une michna traduite ?
    function hasFrench(book, c) {
        var chapter = book && book.chapters ? book.chapters[c] : null;
        return !!chapter && chapter.some(function (x) { return typeof x === 'string' && x !== ''; });
    }

    return { frenchTypography: frenchTypography, cleanFrench: cleanFrench, frenchOf: frenchOf, hasFrench: hasFrench, maskIds: maskIds, summaryOf: summaryOf, hebrewNumber: hebrewNumber, tractates: tractates, find: find, step: step, parseComment: parseComment, stripMarks: stripMarks, splitLines: splitLines, splitLineParts: splitLineParts };
}));
