// =========================================================================
// === LES LIVRES D'ÉTUDE (Tanya, Michné Torah, 'Hovot Halevavot… : règles) ===
// =========================================================================
// Pur, sans DOM : testé dans tests/sefarimCore.test.js. Les données (data/sefarim/, scripts/build_sefarim.js) : un livre = des parties, une partie = des
// chapitres, un chapitre = des paragraphes. Une position est { part, chapter, para } (rangs depuis 0) ; un « rang » est le numéro d'un paragraphe compté
// depuis le début du livre (0 = le premier), ce qui permet de découper un livre en parts égales (plan d'étude).

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SefarimCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function find(index, id) {
        var books = (index && index.books) || [];
        for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
        return null;
    }

    // Le nombre de paragraphes du livre.
    function total(book) {
        var n = 0;
        book.parts.forEach(function (p) { p.chapters.forEach(function (c) { n += c; }); });
        return n;
    }

    // Le rang d'une position (paragraphe compté depuis le début du livre).
    function rankOf(book, pos) {
        var n = 0;
        for (var p = 0; p < book.parts.length; p++) {
            var chs = book.parts[p].chapters;
            for (var c = 0; c < chs.length; c++) {
                if (p === pos.part && c === pos.chapter) return n + Math.min(Math.max(0, pos.para), chs[c]);
                n += chs[c];
            }
        }
        return n;
    }

    // La position d'un rang ; au-delà de la fin, la fin du dernier chapitre ({ end: true }).
    function posOf(book, rank) {
        var n = Math.max(0, rank);
        for (var p = 0; p < book.parts.length; p++) {
            var chs = book.parts[p].chapters;
            for (var c = 0; c < chs.length; c++) {
                if (n < chs[c]) return { part: p, chapter: c, para: n };
                n -= chs[c];
            }
        }
        var lp = book.parts.length - 1;
        var lc = book.parts[lp].chapters.length - 1;
        return { part: lp, chapter: lc, para: book.parts[lp].chapters[lc], end: true };
    }

    // Les morceaux à afficher pour les rangs [from, to[ : [{ part, chapter, from, to }] (paragraphes d'un même chapitre).
    function slices(book, from, to) {
        var out = [];
        var n = 0;
        book.parts.forEach(function (p, pi) {
            p.chapters.forEach(function (count, ci) {
                var a = Math.max(from, n);
                var b = Math.min(to, n + count);
                if (a < b) out.push({ part: pi, chapter: ci, from: a - n, to: b - n });
                n += count;
            });
        });
        return out;
    }

    // Le chapitre suivant ou précédent (step = ±1), en passant d'une partie à l'autre ; null aux deux bouts.
    function step(book, part, chapter, dir) {
        var p = part;
        var c = chapter + dir;
        while (p >= 0 && p < book.parts.length) {
            if (c >= 0 && c < book.parts[p].chapters.length) {
                if (book.parts[p].chapters[c]) return { part: p, chapter: c };
                c += dir;   // un chapitre sans texte (un seif sans note) se saute
                continue;
            }
            p += dir;
            if (p < 0 || p >= book.parts.length) return null;
            c = dir > 0 ? 0 : book.parts[p].chapters.length - 1;
        }
        return null;
    }

    // Les chiffres hébreux d'un nombre (1 → א, 15 → טו, 16 → טז, 221 → רכא) : pour les numéros de chapitre.
    function hebrewNumber(n) {
        var units = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
        var tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
        var hundreds = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
        var h = Math.floor(n / 100) % 10;
        var rest = n % 100;
        var s = hundreds[h];
        if (rest === 15) s += 'טו';
        else if (rest === 16) s += 'טז';
        else s += tens[Math.floor(rest / 10)] + units[rest % 10];
        return s;
    }

    // --- La leçon de Tanya du jour -----------------------------------------------------------------------------------------
    // daily : data/sefarim/tanya/daily.json ({ regular, leap } : « Kislev-19 » → [partie, chapitre, paragraphe]) ; date : { month, day, leap, monthDays }
    // (la date hébraïque du jour ; monthDays : le nombre de jours du mois ; leap : l'année où le cycle a commencé, le 19 Kislev, est embolismique). La leçon va du repère du jour au repère suivant dans le texte, ou à la fin du livre.
    // Un mois de 29 jours qui a pourtant un repère « 30 » (’Hechvan et Kislev des années courtes) : le 29, on étudie aussi la leçon du 30.
    // Renvoie { from, to } (positions ; `to` exclu, null = jusqu'à la fin du livre) ou null (pas de repère pour ce jour).
    function tanyaLesson(daily, date) {
        if (!daily || !date) return null;
        var table = date.leap ? daily.leap : daily.regular;
        if (!table) return null;
        var start = table[date.month + '-' + date.day];
        if (!start) return null;
        var marks = Object.keys(table).map(function (k) { return table[k]; }).sort(cmp);
        var i = indexOfPos(marks, start);
        var skip = date.day === 29 && date.monthDays === 29 && table[date.month + '-30'] ? 2 : 1;
        var end = marks[i + skip] || null;
        return { from: pos3(start), to: end ? pos3(end) : null };
    }
    function cmp(a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; }
    function indexOfPos(list, p) { for (var i = 0; i < list.length; i++) if (cmp(list[i], p) === 0) return i; return -1; }
    function pos3(a) { return { part: a[0], chapter: a[1], para: a[2] }; }

    // --- La Bibliothèque : les rayons -------------------------------------------------------------------------------------
    // Chaque livre de data/sefarim/index.json est rangé dans un rayon (son identifiant). Les entrées « @… » sont les textes qui ont
    // leur propre écran : le Tanakh, la Michna, le Talmud et Pirké Avot (dans la Michna). Le Tikkoun n'est pas sur l'étagère :
    // son texte est celui du Houmach (dans le Tanakh), c'est une façon de le lire. Un livre ajouté à
    // l'index sans rayon n'est pas perdu : il va dans « Autres livres » (shelves). Les noms français sont dans ui/fr.json (sefarim.shelf_*).
    var SHELVES = [
        { id: 'textes', he: 'תורה שבכתב ושבעל פה', items: ['@tanakh', '@michna', '@talmud', 'yerouchalmi'] },
        { id: 'halakha', he: 'הלכה', items: ['rambam', 'ittur', 'kitsour', 'hinoukh', 'hafets-haim'] },
        { id: 'moussar', he: 'מוסר', items: ['messilat', 'hovot', 'orhot', 'chaare-techouva', 'tomer', 'iggeret-haramban', '@avot'] },
        { id: 'pensee', he: 'מחשבה וחסידות', items: ['tanya', 'moharan', 'zohar', 'nefesh', 'kouzari', 'chemona-perakim'] },
        { id: 'midrash', he: 'מדרש', items: ['rabba', 'tanhouma', 'tanhouma-buber'] }
    ];
    var LINKS = ['@tanakh', '@michna', '@talmud', '@avot'];

    // Les rayons à afficher : [{ id, he, items }], sans les livres absents de l'index, avec « autres » pour les livres sans rayon.
    function shelves(index) {
        var books = (index && index.books) || [];
        var known = {};
        books.forEach(function (b) { known[b.id] = true; });
        var placed = {};
        var out = SHELVES.map(function (s) {
            var items = s.items.filter(function (id) { return LINKS.indexOf(id) >= 0 || known[id]; });
            items.forEach(function (id) { placed[id] = true; });
            return { id: s.id, he: s.he, items: items };
        });
        var rest = books.filter(function (b) { return !placed[b.id]; }).map(function (b) { return b.id; });
        if (rest.length) out.push({ id: 'autres', he: 'ספרים', items: rest });
        return out.filter(function (s) { return s.items.length; });
    }

    function shelfOf(id) {
        for (var i = 0; i < SHELVES.length; i++) if (SHELVES[i].items.indexOf(id) >= 0) return SHELVES[i].id;
        return null;
    }

    // La recherche de l'étagère : sans accents, sans apostrophes, sans majuscules, sur le nom, l'hébreu (sans voyelles), l'auteur et la description.
    function fold(s) {
        return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '').replace(/[’'ʼ‘`״׳"\-‑.,;:()]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function matches(fields, query) {
        var q = fold(query);
        if (!q) return true;
        var hay = fold(fields.join(' '));
        var hayTight = hay.replace(/ /g, '');
        return q.split(' ').every(function (w) { return hay.indexOf(w) >= 0 || hayTight.indexOf(w) >= 0; });
    }

    return { find: find, total: total, rankOf: rankOf, posOf: posOf, slices: slices, step: step, hebrewNumber: hebrewNumber, tanyaLesson: tanyaLesson,
        SHELVES: SHELVES, LINKS: LINKS, shelves: shelves, shelfOf: shelfOf, fold: fold, matches: matches };
}));
