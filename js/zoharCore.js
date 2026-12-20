// =========================================================================
// === TORAHAXE — LE ZOHAR : D'UNE PAGE CLASSIQUE (« Zohar III 103b ») À UN CHAPITRE DU LECTEUR (sans DOM) ===
// =========================================================================
// Le Zohar se cite par tome et par page de l'édition classique (Zohar II 176b), ou par parasha et page (Zohar, Émor 103b). Le lecteur (data/sefarim/zohar) range le texte
// par parasha et par chapitre (section de l'édition Soulam). js/zoharDafData.js, généré par scripts/build_zohar_daf.js, dit où commence chaque demi-feuillet de chaque parasha :
// ici, on retrouve la parasha et le chapitre d'une page citée. Les pages sont comptées en demi-feuillets : adresse = 2 × numéro + 1 pour la face b.
// Seul le texte principal est suivi : Ra'ya Mehemna, Tosefta… se mêlent aux mêmes pages.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./zoharDafData.js'));
    else root.ZoharCore = factory(root.ZoharDafData);
}(typeof self !== 'undefined' ? self : this, function (DAF) {
    'use strict';

    // Les noms des parties du Zohar (rang = rang dans data/sefarim/index.json), tels qu'on les écrit : plusieurs graphies par parasha.
    var NAMES = ['introduction', 'bereshit berechit', 'noah noach', 'lekhlekha lechlecha', 'vayera', 'hayesara chayesara', 'toldot', 'vayetse vayetze vayetzei', 'vayichlah vayishlach', 'vayechev vayeshev',
        'mikets miketz', 'vayigach vayigash', 'vayehi vayechi', 'chemot shemot', 'vaera', 'bo', 'bechalah beshalach', 'yitro yithro', 'michpatim mishpatim', 'teroumah terumah', 'sifraditsniouta sifraditzniuta',
        'tetsave tetzaveh', 'kitissa kitisa', 'vayakhel vayaqhel vayakel', 'pekoude pekudei', 'vayikra', 'tsav tzav', 'chemini shemini', 'tazria', 'metsora metzora', 'aharemot acharemot',
        'kedochim kedoshim', 'emor', 'behar', 'behoukotai bechukotai', 'bamidbar', 'nasso naso', 'idrarabba', 'behaalotekha behaalotcha', 'chelah shelah shlach', 'korah korach', 'houkat chukat',
        'balak', 'pinhas pinchas', 'matot', 'vaethanan vaetchanan', 'ekev eikev', 'chofetim shoftim', 'kitetse kiteitzei kitetze', 'vayelekh vayeilech', 'haazinou haazinu', 'idrazouta idrazuta'];
    var BY_NAME = {};
    NAMES.forEach(function (n, part) { n.split(' ').forEach(function (a) { BY_NAME[a] = part; }); });

    function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'‘`´ʼ\-\s.]/g, ''); }
    function addressOf(num, side) { return 2 * num + (side === 'b' ? 1 : 0); }

    // Les adresses (demi-feuillets) d'une partie, dans l'ordre : de l'adresse de départ, en sautant celles qui manquent.
    var cache = {};
    function pagesOf(part) {
        if (cache[part]) return cache[part];
        var d = DAF[part], list = [];
        if (d) for (var a = d.s; list.length < d.r.length; a++) if (d.skip.indexOf(a) < 0) list.push(a);
        return (cache[part] = list);
    }

    // La partie (et le chapitre, depuis 1) d'une page d'un tome : parmi les parasha du tome qui contiennent la page, celle qui commence le plus tard (Idra Rabba dans Nasso).
    function locateInVolume(volume, address) {
        var best = null;
        Object.keys(DAF).forEach(function (k) {
            var d = DAF[k], i = d.v === volume ? pagesOf(k).indexOf(address) : -1;
            if (i >= 0 && (!best || d.s > DAF[best.part].s)) best = { part: parseInt(k, 10), chapter: d.r[i][0], para: d.r[i][1] };
        });
        return best;
    }
    function locateInPart(part, address) {
        var i = DAF[part] ? pagesOf(part).indexOf(address) : -1;
        return i >= 0 ? { part: part, chapter: DAF[part].r[i][0], para: DAF[part].r[i][1] } : null;
    }

    // « Zohar III 103b », « Zohar, Émor 103b », « Zohar, paracha Bo, p. 40b », « Zohar (Vayakhel, p. 206a », « Zohar sur l’honneur du Chabbat – Yitro 88a » → { part, chapter (depuis 1), para (rang depuis 0 dans le chapitre) } ou null.
    // Sans tome ni nom de parasha (« Zohar 17a »), on ne sait pas de quelle page il s'agit : null.
    function refOf(text) {
        var s = String(text).trim(), m = /^Zohar\s+(I{1,3}|[123])\b[,\s]*(?:p\.\s*)?(\d{1,3})([ab])\b/.exec(s);
        if (m) return locateInVolume({ I: 1, II: 2, III: 3 }[m[1]] || parseInt(m[1], 10), addressOf(parseInt(m[2], 10), m[3]));
        m = /^Zohar([^\d;:)]*?)[\s,]*(?:p\.\s*)?(\d{1,3})([ab])\b/.exec(s);
        if (!m) return null;
        var words = m[1].split(/[\s,–()]+/).filter(Boolean), part = null;
        for (var i = 0; i < words.length && part === null; i++) {
            for (var n = 3; n >= 1 && part === null; n--) {
                var key = norm(words.slice(i, i + n).join(''));
                if (i + n <= words.length && Object.prototype.hasOwnProperty.call(BY_NAME, key)) part = BY_NAME[key];
            }
        }
        return part === null ? null : locateInPart(part, addressOf(parseInt(m[2], 10), m[3]));
    }

    return { refOf: refOf, pagesOf: pagesOf, NAMES: NAMES };
}));
