// Les références d'un texte traduit (« Deuteronomy 15:7-8 », « Shulchan Arukh, Yoreh De'ah 249:1 ») se lisent avec les règles écrites pour le français
// (js/commandmentsCore.js, js/dafRefsCore.js) : les noms et les mots de liaison sont remplacés par leur forme française, et l'on garde la place de chaque morceau
// pour réafficher le texte traduit, à la lettre près. Pur : testé dans tests/refAlignCore.test.js ; employé par withRefsAligned (js/app/commandments.js).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.RefAlignCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    // `names` : nom français → nom traduit (livres, traités, parachiot). `refs` : forme traduite → forme française (ouvrages, mots de liaison) ; elle l'emporte.
    // `known(fr)` : le nom français est-il lu par les liens ? Il départage deux graphies (« Méila », « Meïla ») qui ont la même traduction.
    // Rend align(text) → { fr, at(i) } : le texte en français, et la place dans `text` de la position i de `fr`.
    function build(names, refs, known) {
        var table = Object.create(null);
        Object.keys(names || {}).forEach(function (fr) {
            var out = names[fr];
            if (!out || (table[out] && (known(table[out]) || !known(fr)))) return;
            table[out] = fr;
        });
        Object.keys(refs || {}).forEach(function (k) { table[k] = refs[k]; });
        var keys = Object.keys(table).sort(function (a, b) { return b.length - a.length; });
        if (!keys.length) return function (text) { return { fr: text, at: function (i) { return i; } }; };
        var esc = function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]"); };
        var plain = Object.create(null);
        keys.forEach(function (k) { plain[k.replace(/’/g, "'")] = table[k]; });
        // Une forme qui commence ou finit par une lettre ne se reconnaît que comme mot entier.
        var re = new RegExp(keys.map(function (k) {
            return (/^[\p{L}\d]/u.test(k) ? '(?<![\\p{L}\\d])' : '') + esc(k) + (/[\p{L}\d]$/u.test(k) ? '(?![\\p{L}\\d])' : '');
        }).join('|'), 'gu');
        return function (text) {
            var fr = '', last = 0, cuts = [], m;      // cuts : [début en français, fin en français, début, fin]
            re.lastIndex = 0;
            while ((m = re.exec(text))) {
                fr += text.slice(last, m.index);
                var to = plain[m[0].replace(/’/g, "'")];
                cuts.push([fr.length, fr.length + to.length, m.index, m.index + m[0].length]);
                fr += to;
                last = m.index + m[0].length;
            }
            fr += text.slice(last);
            return { fr: fr, at: function (i) {
                var shift = 0;
                for (var c = 0; c < cuts.length; c++) {
                    if (i <= cuts[c][0]) break;
                    if (i < cuts[c][1]) return cuts[c][2];      // au milieu d'un nom : son début, rien n'est perdu
                    shift = cuts[c][3] - cuts[c][1];
                }
                return i + shift;
            } };
        };
    }
    return { build: build };
}));
