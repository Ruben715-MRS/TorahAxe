// =========================================================================
// === TORAHAXE — FABRIQUER UN PDF : une liste de jours à cocher, pur, sans DOM, testé (tests/pdfCore.test.js) ===
// =========================================================================
// Les applications iPhone et Android ne savent pas imprimer depuis leur WebView : le PDF est donc écrit ici, octet par octet, sans bibliothèque.
// Format A4, police Helvetica (l'une des polices que tout lecteur de PDF fournit : rien à embarquer), encodage WinAnsi : le français et l'anglais y tiennent
// en entier, pas l'hébreu, qui est retiré. « → » n'y est pas non plus : il devient « – ».
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PdfCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var W = 595, H = 842, MARGIN = 42, GAP = 24, FOOT = 40;
    var SIZE = 10, LINE = 13, ROW = 17, SECTION = 28, LEFT = 60;     // LEFT : la case et la date, avant le texte

    // Les caractères de WinAnsi (cp1252) placés entre 0x80 et 0x9F ; au-delà de 0xA0, c'est Latin-1.
    var EXTRA = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142,
        '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
    var REPLACE = { '→': '–', '←': '–', '\u202F': '\u00A0', '\u2009': '\u00A0', '\u2011': '-', '\u2010': '-', 'ʼ': '’', 'ʿ': '‘', 'ʾ': '’', '\t': ' ', '\n': ' ' };

    function code(ch) {
        var c = ch.charCodeAt(0);
        if (ch.length === 1 && ((c >= 32 && c < 127) || (c >= 160 && c <= 255))) return c;
        return EXTRA[ch] || 0;
    }
    // Le texte réduit à ce que la police sait écrire : une lettre accentuée inconnue perd son accent, le reste est retiré.
    function clean(text) {
        var out = '';
        Array.from(String(text === undefined || text === null ? '' : text).normalize('NFC')).forEach(function (ch) {
            var c = REPLACE[ch] || ch;
            if (code(c)) { out += c; return; }
            Array.from(c.normalize('NFD')).forEach(function (x) { if (code(x)) out += x; });
        });
        return out.replace(/ {2,}/g, ' ').trim();
    }

    // Largeurs de Helvetica et Helvetica-Bold (millièmes de cadratin), caractères 32 à 126.
    var REGULAR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
        1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
        333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
    var BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
        975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
        333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
    var WIDE = { '\u00A0': 278, '·': 278, '’': 278, '‘': 278, '…': 1000, '—': 1000, '–': 556, 'œ': 944, 'Œ': 1000, 'æ': 889, 'Æ': 1000, '°': 400, '•': 350 };

    function width(text, size, bold) {
        var table = bold ? BOLD : REGULAR, sum = 0;
        Array.from(text).forEach(function (ch) {
            var c = ch.normalize('NFD').charCodeAt(0);
            sum += WIDE[ch] || (c >= 32 && c < 127 ? table[c - 32] : 556);
        });
        return sum * size / 1000;
    }

    // Coupe un texte en lignes de `max` points au plus (aux espaces ; un mot plus long que la ligne est coupé).
    function wrap(text, size, bold, max) {
        var lines = [], line = '';
        clean(text).split(' ').forEach(function (word) {
            if (line && width(line + ' ' + word, size, bold) <= max) { line += ' ' + word; return; }
            if (line) lines.push(line);
            line = '';
            Array.from(word).forEach(function (ch) {
                if (line && width(line + ch, size, bold) > max) { lines.push(line); line = ''; }
                line += ch;
            });
        });
        if (line) lines.push(line);
        return lines;
    }

    function num(n) { return String(Math.round(n * 100) / 100); }
    function show(x, y, text, size, bold, gray) {
        var s = '';
        Array.from(text).forEach(function (ch) {
            var c = code(ch);
            s += ch === '(' || ch === ')' || ch === '\\' ? '\\' + ch : c < 127 ? ch : '\\' + c.toString(8);
        });
        return num(gray || 0) + ' g BT /' + (bold ? 'B' : 'R') + ' ' + size + ' Tf ' + num(x) + ' ' + num(y) + ' Td (' + s + ') Tj ET\n';
    }

    // doc : { title, lines: [texte sous le titre], sections: [{ title, rows: [{ left (la date), text }] }], page(n, total) → texte du pied de page }.
    // Deux colonnes quand tous les textes tiennent sur une ligne dans une demi-page, une seule sinon. Renvoie les pages : [flux de dessin].
    function layout(doc) {
        var half = (W - 2 * MARGIN - GAP) / 2;
        var two = doc.sections.every(function (s) { return s.rows.every(function (r) { return width(clean(r.text), SIZE, false) <= half - LEFT; }); });
        var cols = two ? 2 : 1, colW = two ? half : W - 2 * MARGIN;
        var pages = [''], col = 0, top = H - MARGIN, y;
        wrap(doc.title, 18, true, W - 2 * MARGIN).forEach(function (l) { top -= 20; pages[0] += show(MARGIN, top, l, 18, true); });
        top -= 4;
        (doc.lines || []).forEach(function (text) {
            wrap(text, SIZE, false, W - 2 * MARGIN).forEach(function (l) { top -= LINE; pages[0] += show(MARGIN, top, l, SIZE, false, 0.35); });
        });
        top -= 6;
        y = top;
        function need(h) {
            if (y - h >= FOOT + 14) return false;
            col++;
            if (col === cols) { col = 0; pages.push(''); top = H - MARGIN; }
            y = top;
            return true;
        }
        function x() { return MARGIN + col * (colW + GAP); }
        function put(s) { pages[pages.length - 1] += s; }
        function heading(text) {
            y -= SECTION;
            put(show(x(), y + 8, clean(text), 11, true));
            put('0.75 G 0.5 w ' + num(x()) + ' ' + num(y + 3) + ' m ' + num(x() + colW) + ' ' + num(y + 3) + ' l S\n');
        }
        doc.sections.forEach(function (s) {
            s.rows.forEach(function (r, i) {
                var lines = wrap(r.text, SIZE, false, colW - LEFT);
                var h = ROW + (lines.length - 1) * LINE;
                // Le titre du mois ne reste jamais seul en bas d'une colonne, et il est repris en haut de la suivante.
                if (need(h + (i ? 0 : SECTION)) || !i) heading(s.title);
                put('0.45 G 0.8 w ' + num(x() + 0.5) + ' ' + num(y - 13) + ' 8.5 8.5 re S\n');
                put(show(x() + 15, y - 12, clean(r.left), SIZE, false, 0.35));
                lines.forEach(function (l, k) { put(show(x() + LEFT, y - 12 - k * LINE, l, SIZE, false)); });
                y -= h;
            });
        });
        return pages.map(function (p, i) {
            var foot = clean(doc.page ? doc.page(i + 1, pages.length) : (i + 1) + ' / ' + pages.length);
            return p + show(W - MARGIN - width(foot, 8, false), FOOT - 14, foot, 8, false, 0.45);
        });
    }

    // Le titre du document (métadonnées), en UTF-16 : il peut garder tous ses caractères.
    function hexText(text) {
        var s = 'FEFF';
        for (var i = 0; i < text.length; i++) s += ('000' + text.charCodeAt(i).toString(16)).slice(-4).toUpperCase();
        return '<' + s + '>';
    }

    // Le fichier : un Uint8Array (tout y est en ASCII, un caractère = un octet).
    function build(doc) {
        var pages = layout(doc);
        var objects = ['<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map(function (p, i) { return (6 + 2 * i) + ' 0 R'; }).join(' ') + '] >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
            '<< /Title ' + hexText(String(doc.title)) + ' /Creator (TorahAxe) >>'];
        pages.forEach(function (p, i) {
            objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ' + (7 + 2 * i) + ' 0 R >>');
            objects.push('<< /Length ' + p.length + ' >>\nstream\n' + p + 'endstream');
        });
        var out = '%PDF-1.4\n', at = [];
        objects.forEach(function (o, i) { at.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
        var xref = out.length;
        out += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n' + at.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') +
            'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
        var bytes = new Uint8Array(out.length);
        for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i);
        return bytes;
    }

    return { clean: clean, width: width, wrap: wrap, layout: layout, build: build };
}));
