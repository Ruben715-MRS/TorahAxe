// =========================================================================
// === TORAHAXE — PHONÉTIQUE FRANÇAISE OU ANGLAISE DE L'HÉBREU VOCALISÉ (cœur, sans DOM) ===
// =========================================================================
// Transforme un texte hébreu avec voyelles en lettres latines lisibles par un francophone (prononciation séfarade) :
// « בָּרוּךְ אַתָּה יְהוָה » → « Baroukh ata Adonaï ». Pour aider celles et ceux qui ne savent pas encore lire l'hébreu ; le texte hébreu reste la référence.
// Règles : ou = ז/וּ, kh = כ, 'h = ח, ch = שׁ, ts = צ ; le Nom divin se lit « Adonaï », ou « Élohim » s'il a un 'hiriq sous le seul vav (« אֲדֹנָי יְהוִה ») ; chéva : sonore (é) en début de mot ou après une voyelle longue, muet sinon ;
// le daguech fort double la lettre (nissim) ; le youd après 'hiriq, tséré ou ségol ne se prononce pas. Testé dans tests/translitCore.test.js.
// En anglais (`transliterate(texte, 'en')`), mêmes règles de lecture avec l'orthographe des siddourim anglais : u (et non ou), sh = שׁ, ch = ח et כ, tz = צ,
// e (sans accent), « ei » pour tséré + youd, « ai », « h » final gardé (atah, mitzvah), ni « ss » ni « gu ».

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.TranslitCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var CONS = { 'א': '', 'ב': 'v', 'ג': 'g', 'ד': 'd', 'ה': '', 'ו': 'v', 'ז': 'z', 'ח': "'h", 'ט': 't', 'י': 'y', 'כ': 'kh', 'ך': 'kh', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n',
        'ס': 's', 'ע': '', 'פ': 'f', 'ף': 'f', 'צ': 'ts', 'ץ': 'ts', 'ק': 'k', 'ר': 'r', 'ש': 'ch', 'ת': 't' };
    var HARD = { 'ב': 'b', 'כ': 'k', 'פ': 'p' };           // avec daguech
    var BEGADKEFAT = 'בגדכפת';
    var NO_DOUBLE = 'ויחהאער';
    var VOWELS = { 'ִ': 'i', 'ֵ': 'é', 'ֶ': 'é', 'ַ': 'a', 'ָ': 'a', 'ֹ': 'o', 'ֺ': 'o', 'ֻ': 'ou', 'ֲ': 'a', 'ֱ': 'é', 'ֳ': 'o', 'ׇ': 'o' };
    var LONG = 'ֵָֹֺ';                   // qamats, tséré, holam : voyelles longues (le chéva qui suit est sonore)
    var SHVA = 'ְ', DAGESH = 'ּ', SHIN = 'ׁ', SIN = 'ׂ', QAMATS = 'ָ', HIRIQ = 'ִ', HOLAM = 'ֹ', MAQAF = '־';

    // Ce qui s'écrit autrement en anglais (la clé est la graphie française).
    var EN = { "'h": 'ch', 'kh': 'ch', 'ch': 'sh', 'ts': 'tz', 'ou': 'u', 'é': 'e', 'ï': 'i', 'Adonaï': 'Adonai', 'Élohim': 'Elohim' };

    // Découpe un mot en lettres : { c: consonne, v: voyelle (ou ''), shva, dagesh, shin, sin }.
    function letters(word) {
        var out = [];
        for (var i = 0; i < word.length; i++) {
            var ch = word[i];
            if (/[א-ת]/.test(ch)) out.push({ c: ch, v: '', shva: false, dagesh: false, shin: false, sin: false, holamMark: false });
            else if (out.length) {
                var l = out[out.length - 1];
                if (ch === SHVA) l.shva = true;
                else if (ch === DAGESH) l.dagesh = true;
                else if (ch === SHIN) l.shin = true;
                else if (ch === SIN) l.sin = true;
                else if (VOWELS[ch] !== undefined) { l.v = ch; }
            }
        }
        return out;
    }

    function isTetragram(ls, from) {
        return ls.length - from === 4 && ls.slice(from).map(function (l) { return l.c; }).join('') === 'יהוה';
    }

    // Le Nom vocalisé comme « Élohim » : 'hiriq sous le vav. Quand il y en a un sous chaque lettre (« יִהִוִהִ », une intention de prière
    // imprimée dans certaines bénédictions), il se lit toujours « Adonaï ».
    function readsElohim(ls, from) {
        return isTetragram(ls, from) && ls[from + 2].v === HIRIQ && ls[from + 1].v !== HIRIQ;
    }

    // Un mot (sans maqaf ni espace).
    function word(w, lang) {
        var en = !!lang && lang !== 'fr';
        var say = function (s) { return en && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s; };
        var ls = letters(w);
        if (!ls.length) return w;
        // Qamats katan (« kol », « kodech ») : lu « o ».
        if (ls.length === 2 && ls[0].c === 'כ' && ls[0].v === QAMATS && ls[1].c === 'ל') ls[0].v = 'ֹ';
        if (ls[0].c === 'ק' && ls[0].v === QAMATS && ls[1] && ls[1].c === 'ד' && ls[1].shva) ls[0].v = 'ֹ';
        var tail = '', prefix = false;
        var tg = ls.length - 4;
        if (tg >= 0 && (isTetragram(ls, tg) || ls.slice(tg).map(function (x) { return x.c; }).join('') === 'אדני')) {
            prefix = tg > 0;
            tail = say(readsElohim(ls, tg) ? 'Élohim' : 'Adonaï');
            ls = ls.slice(0, tg);
        }
        var out = '';
        var open = false;          // la dernière syllabe se termine par une voyelle
        var prevLong = false;      // la voyelle d'avant est longue : un chéva qui suit est sonore
        var silentShva = false;    // la lettre d'avant porte un chéva muet : le chéva suivant est sonore
        var n = ls.length;
        for (var i = 0; i < n; i++) {
            var l = ls[i], next = ls[i + 1], prev = ls[i - 1], c = l.c, last = i === n - 1;
            var hadSilentShva = silentShva; silentShva = false;
            var plain = !l.v && !l.shva;
            // Voyelles écrites avec une lettre : chouroum, holam male.
            if (c === 'ו' && plain && l.dagesh && (!prev || (!prev.v && !prev.shva))) { out += say('ou'); open = true; prevLong = true; continue; }
            if (c === 'ו' && l.v === HOLAM && prev && !prev.v && !prev.shva && !l.dagesh) { out += 'o'; open = true; prevLong = true; continue; }
            // Youd muet après 'hiriq, tséré, ségol ; « aï » après patah / qamats ; « av » pour ָיו.
            if (c === 'י' && plain && !l.dagesh && prev) {
                if (prev.v === HIRIQ || prev.v === 'ֵ' || prev.v === 'ֶ') {
                    if (en && prev.v === 'ֵ') out += 'i';          // « Eloheinu », « lifnei »
                    prevLong = true; continue;
                }
                if (prev.c === 'י') continue;      // « héyanou » : le second youd (doublon d'orthographe) ne se lit pas
                if (prev.v === 'ַ' || prev.v === QAMATS) {
                    if (next && next.c === 'ו' && plain && !next.v && !next.shva && i + 1 === n - 1) continue;      // ָיו = « av »
                    out += say('ï'); open = true; continue;
                }
            }
            var cons = CONS[c];
            if (c === 'ש') cons = l.sin ? 's' : 'ch';
            if (c === 'ה') cons = (l.v || l.shva || (last && l.dagesh)) ? 'h' : '';
            if (HARD[c] && l.dagesh) cons = HARD[c];
            else cons = say(cons);
            // En anglais, le hé final d'un « a » ou d'un « e » s'écrit : « atah », « zeh ».
            if (en && c === 'ה' && !cons && last && prev && /[\u05B6\u05B7\u05B8]/.test(prev.v)) cons = 'h';
            var vowel = l.v ? say(VOWELS[l.v]) : '';
            var dag = l.dagesh && !(c === 'ו' && !l.v);
            var shvaVocal = l.shva && !last && (i === 0 || prevLong || hadSilentShva || dag || c === 'י');
            if (!en && cons === 's' && open && (l.v || shvaVocal)) cons = 'ss';        // entre deux voyelles, « s » seul se lirait « z »
            if (!en && cons === 'g' && (vowel === 'i' || vowel === 'é' || shvaVocal)) cons = 'gu';     // « gi » se lirait « ji »
            var furtive = last && l.v === 'ַ' && (c === 'ח' || c === 'ע' || c === 'ה') && cons !== '';
            if (furtive) { out += vowel + cons; open = false; prevLong = false; continue; }
            out += cons;
            if (vowel) { out += vowel; open = true; prevLong = LONG.indexOf(l.v) >= 0; }
            else if (l.shva) {
                var vocal = shvaVocal;
                if (vocal) { out += say('é'); open = true; } else { open = false; silentShva = !last; }
                prevLong = false;
            } else {
                if (cons !== '') open = false;
                prevLong = false;
            }
        }
        return out + (tail ? (prefix ? '-' : '') + tail : '');
    }

    var PUNCT = { '׃': '.', '־': '-', '–': '–' };
    // Un texte entier : mots séparés par des espaces ; la première lettre de chaque phrase prend une majuscule.
    function transliterate(text, lang) {
        if (!text) return '';
        var plain = String(text).replace(/<[^>]*>/g, ' ').replace(/[֑-ֽ֯׀]/g, '').replace(/\s+/g, ' ').trim();
        var tokens = plain.split(/(\s+|־)/);
        var out = tokens.map(function (tok) {
            if (tok === '־') return '-';
            if (/^\s+$/.test(tok)) return ' ';
            var m = tok.match(/^([^א-ת]*)([\s\S]*?)([^א-תְ-ׇ]*)$/);
            var core = m[2], pre = m[1], post = m[3];
            var t = word(core, lang);
            return pre + t + post.replace(/׃/g, '.');
        }).join('');
        out = out.replace(/ - /g, '-').replace(/\s+([,.:;])/g, '$1').replace(/-{2,}/g, '-');
        return out.replace(/(^|[.:;!?–]\s*)([a-zéÉ'])/g, function (_, a, b) { return a + b.toUpperCase(); }).replace(/^'h/, "'H").replace(/(\. )'h/g, "$1'H");
    }

    return { transliterate: transliterate, word: word };
}));
