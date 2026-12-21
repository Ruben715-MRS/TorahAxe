// Les références au Choul'han Aroukh, à la Michna Beroura et au Talmud écrites dans un texte français (« Choulhan Aroukh, Yoré Dé'a 249:1 », « Michna Beroura 694:3 »,
// « Bava Batra 9a ») : où elles sont, et l'endroit de l'application où elles mènent. Pur : testé dans tests/proseRefsCore.test.js ; les liens : js/app/commandments.js.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./commandmentsCore.js'));
    else root.ProseRefsCore = factory(root.CommandmentsCore);
}(typeof self !== 'undefined' ? self : this, function (CommandmentsCore) {
    var A = "[’'‘ʼ]?", S = '[\\s\\u00a0\\u202f]';
    // Les quatre parties, et leur dernier siman (vérifié contre data/choulhan/index.json par le test).
    var PARTS = [
        { id: 'orah-haim', last: 697, re: 'Ora' + A + 'h' + S + '+' + A + 'Ha[iï]m' },
        { id: 'yoreh-deah', last: 403, re: 'Yor[ée]h?' + S + '+D[ée]' + A + 'a' },
        { id: 'even-haezer', last: 178, re: 'Even' + S + '+Ha-?' + A + '[ÉéEe]zer' },
        { id: 'hochen-michpat', last: 427, re: A + 'Hoch?en' + S + '+Mi(?:ch|sh)pat' }
    ];
    var CODE = 'Choul' + A + 'h' + A + 'an' + S + '+Arou' + A + 'k?h', REMA = 'R[ea]ma';
    var HEAD = new RegExp('((?:' + CODE + '(?:' + S + '+et' + S + '+(?:le' + S + '+)?' + REMA + ')?|' + REMA + '),?' + S + '+)?(?:' +
        PARTS.map(function (p) { return '(' + p.re + ')'; }).join('|') + '),?' + S + '+(?:(?:chapitre|siman|ch\\.|§)' + S + '*)?(\\d{1,3})(?::(\\d{1,3}))?(?![\\d:]|[ab]\\b)', 'gu');
    var MB = new RegExp('Michna' + S + '+B[ée]?roura' + S + '+(\\d{1,3})(?::(\\d{1,3}))?(?![\\d:])', 'gu');
    // La fin d'un intervalle (« 285 à 291 », « 249:6-13 ») appartient au lien ; il ouvre le début.
    var RANGE = new RegExp('^(?:[-–]|' + S + '+à' + S + '+)\\d{1,3}(?::\\d{1,3})?(?![\\d:])');
    // Une suite : « , 249:5 », « et 248:8 », « ; Rema 493:2 ». Un numéro seul (« 443, 448 et 453 ») doit être suivi d'une ponctuation : « 187, 2 fois » n'en est pas une.
    var NEXT = new RegExp('^(' + S + '*[,;]' + S + '*|' + S + '+et' + S + '+)((?:(?:le' + S + '+)?' + REMA + S + '+)?)(\\d{1,3})(?::(\\d{1,3}))?(?![\\d:])');
    var BARE_END = new RegExp('^(?:' + S + '*(?:[;,.)»]|$)|' + S + '+(?:et|à)' + S + '|[-–]\\d)');

    function choulhanRefs(text) {
        var out = [], m, r;
        function last(id) { return PARTS.filter(function (p) { return p.id === id; })[0].last; }
        function add(start, end, part, siman, seif, mb) {
            var range = RANGE.exec(text.slice(end));
            if (range) end += range[0].length;
            var ref = { type: 'choulhan', start: start, end: end, part: part, siman: siman };
            if (seif) ref[mb ? 'katan' : 'seif'] = seif;
            if (mb) ref.mb = true;
            if (siman >= 1 && siman <= last(part)) out.push(ref);
            return end;
        }
        function follow(end, part, siman, bare, mb) {
            for (;;) {
                var n = NEXT.exec(text.slice(end));
                if (!n) return end;
                var to = end + n[0].length, num = Number(n[3]);
                if (!n[4]) {
                    var et = /et/.test(n[1]), prev = out[out.length - 1];
                    // « Yoré Déa 265, 7 » : le siman, puis son se'if (toujours plus petit ; une liste de simanim, elle, monte).
                    if (bare && !n[2] && /,/.test(n[1]) && num <= siman && num > 0 && BARE_END.test(text.slice(to)) && prev && prev.end === end && !/[-–à]\s*\d+$/.test(text.slice(prev.start, end))) {
                        prev[mb ? 'katan' : 'seif'] = num;
                        prev.end = end = to;
                        bare = false;
                        continue;
                    }
                    if (n[2] || /;/.test(n[1]) || (!bare && !et) || (mb && !et) || num <= siman || !BARE_END.test(text.slice(to))) return end;
                }
                end = add(end + n[1].length, to, part, num, n[4] ? Number(n[4]) : 0, mb);
                siman = num; bare = !n[4];
            }
        }
        HEAD.lastIndex = 0;
        while ((m = HEAD.exec(text))) {
            // « Yabia Omer III, Yoré Dé'a 17 », « Tour, Ora'h 'Haïm 24 » : le numéro est celui d'un autre livre. Un auteur suivi d'une virgule n'est admis que s'il est le Choul'han Aroukh ou le Rema (m[1]).
            var before = text.slice(0, m.index);
            if (!m[1] && /[\p{L}\d.][\s\u00a0]*,[\s\u00a0]*$/u.test(before) && !new RegExp('(?:' + CODE + '|' + REMA + ')[^;.(]*,[\\s\\u00a0]*$', 'u').test(before)) continue;
            if (/Kitsour[\s\u00a0]+$/.test(before)) continue;
            var part = PARTS[[m[2], m[3], m[4], m[5]].findIndex(Boolean)].id;
            r = follow(add(m.index, m.index + m[0].length, part, Number(m[6]), Number(m[7] || 0)), part, Number(m[6]), !m[7]);
            HEAD.lastIndex = Math.max(r, m.index + 1);
        }
        MB.lastIndex = 0;
        while ((m = MB.exec(text))) {
            r = follow(add(m.index, m.index + m[0].length, 'orah-haim', Number(m[1]), Number(m[2] || 0), true), 'orah-haim', Number(m[1]), !m[2], true);
            MB.lastIndex = Math.max(r, m.index + 1);
        }
        return out;
    }

    // --- Le Talmud : les traités s'écrivent de plusieurs façons dans l'application (Kétoubot, Ketoubot ; Souka, Soucca, Soukka…) ------------------------------------
    function key(name) { return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''); }
    var NAMES = {};
    Object.keys(CommandmentsCore.TRACTATE_IDS).forEach(function (n) { NAMES[key(n)] = CommandmentsCore.TRACTATE_IDS[n]; });
    [['guittin', 'gittin'], ['soucca', 'sukkah'], ['souccah', 'sukkah'], ['souka', 'sukkah'], ['bababatra', 'bava-batra'], ['babakama', 'bava-kamma'], ['bavakamma', 'bava-kamma'],
        ['babametsia', 'bava-metzia'], ['houllin', 'chullin'], ['eroubin', 'eruvin'], ['makot', 'makkot'], ['kidouchin', 'kiddushin'], ['sotah', 'sotah'], ['kritout', 'keritot'],
        ['zevachim', 'zevachim'], ['roshhachana', 'rosh-hashanah'], ['menakhot', 'menachot'], ['pessakhim', 'pesachim']].forEach(function (x) { NAMES[x[0]] = x[1]; });
    // Les traités qui ont une Guémara de Babylone (les autres n'ont pas de page).
    var BAVLI = /^(?:berakhot|shabbat|eruvin|pesachim|rosh-hashanah|yoma|sukkah|beitzah|taanit|megillah|moed-katan|chagigah|yevamot|ketubot|nedarim|nazir|sotah|gittin|kiddushin|bava-kamma|bava-metzia|bava-batra|sanhedrin|makkot|shevuot|avodah-zarah|horayot|zevachim|menachot|chullin|bekhorot|arakhin|temurah|keritot|meilah|tamid|niddah)$/;
    var DAF = /(\d{1,3}[ab])(?![\p{L}\d])(?:[-–]\d{0,3}[ab](?![\p{L}\d]))?/gu;
    var WORDS = /((?:[\p{L}’'‘]+[\s\u00a0]+)?)([\p{L}’'‘]+)[\s\u00a0]+$/u;
    function talmudRefs(text) {
        var out = [], m, prev = null;
        DAF.lastIndex = 0;
        while ((m = DAF.exec(text))) {
            var end = m.index + m[0].length, before = text.slice(0, m.index), w = WORDS.exec(before), start = -1, id = null;
            // « Yoma 73b et 74a », « Sota 5a, 6b » : la suite garde le traité.
            if (prev && /^[\s\u00a0]*(?:,|et)[\s\u00a0]+$/.test(text.slice(prev.end, m.index))) { id = prev.id; start = m.index; }
            else if (w) {
                var two = w[1] ? NAMES[key(w[1] + w[2])] : null, one = NAMES[key(w[2])];
                if (two && /^[’'‘]?\p{Lu}/u.test(w[1])) { id = two; start = w.index; }
                else if (one && /^[’'‘]?\p{Lu}/u.test(w[2])) { id = one; start = w.index + w[1].length; }
                // Le Talmud de Jérusalem et le Rif ont leurs propres pages.
                if (id && /(?:J[ée]rusalem|Y[ée]rou?chalmi|Rif|Zohar)[\s\u00a0,]*(?:sur[\s\u00a0]+)?$/i.test(text.slice(0, start))) id = null;
            }
            prev = null;
            if (!id || !BAVLI.test(id)) continue;
            prev = { id: id, end: end };
            out.push({ type: 'talmud', start: start, end: end, id: id, label: m[1] });
        }
        return out;
    }

    // Toutes les références d'un texte, dans l'ordre, sans chevauchement.
    function find(text) {
        var end = 0;
        return choulhanRefs(text).concat(talmudRefs(text)).sort(function (a, b) { return a.start - b.start; }).filter(function (r) { if (r.start < end) return false; end = r.end; return true; });
    }
    return { PARTS: PARTS, find: find };
}));
