// Les pages du Talmud de Babylone écrites dans un texte français (« Bava Batra 9a », « Yoma 73b et 74a ») : où elles sont, et la page où elles mènent. Pur : testé dans
// tests/dafRefsCore.test.js ; les liens : appendDafLinks, js/app/commandments.js. (Le Choul'han Aroukh : parseChoulhan, js/commandmentsCore.js.)
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./commandmentsCore.js'));
    else root.DafRefsCore = factory(root.CommandmentsCore);
}(typeof self !== 'undefined' ? self : this, function (CommandmentsCore) {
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
            out.push({ start: start, end: end, id: id, label: m[1] });
        }
        return out;
    }

    return { find: talmudRefs };
}));
