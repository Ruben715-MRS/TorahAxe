// =========================================================================
// === TORAHAXE — LES MOTS COURANTS DU TALMUD ET DE LA MICHNA (recherche, sans DOM) ===
// =========================================================================
// Le dictionnaire au toucher de la Guémara et de la Michna cherche d'abord ici (js/commonWordsData.js) : un mot n'est reconnu que si ses VOYELLES sont celles de la fiche.
//  - `whole(word)` : le mot entier ; `peeled(word, max)` : le mot sans ses préfixes collés, au plus `max` (3 par défaut) (וְ דְּ שֶׁ הַ בְּ לְ כְּ מִ), retirés seulement si leur voyelle est
//    celle d'un préfixe (שִׁמְעוֹן n'est pas שֶׁ + עָוֹן, הוּנָא n'est pas הַ + נָא). Les deux rendent une liste de fiches, vide si le mot n'est pas ici.
//  - un mot écrit sans voyelles est cherché par ses lettres : il peut donc avoir plusieurs fiches, la plus fréquente d'abord.
//  - `compare(word, he)` : 'same' | 'other' | 'unknown', les voyelles de deux écritures de mêmes consonnes. Sert à écarter un homographe d'un autre dictionnaire.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./commonWordsData.js'));
    else root.CommonWords = factory(root.CommonWordsData);
})(typeof self !== 'undefined' ? self : this, function (Data) {
    'use strict';

    var A = '\u05B7', Q = '\u05B8', E = '\u05B6', TS = '\u05B5', I = '\u05B4', O = '\u05B9', U = '\u05BC';
    var VOWEL = { '\u05B1': E, '\u05B2': A, '\u05B3': Q, '\u05C7': Q, '\u05BA': O };
    // Les voyelles possibles d'un préfixe collé ('' : chva, ou וּ).
    var PREFIX_VOWELS = { 'ו': ['', U, A, Q, I, E, TS], 'ד': ['', A, I, E], 'ש': [E], 'ה': [A, Q, E], 'ב': ['', A, Q, I, E, TS], 'ל': ['', A, Q, I, E, TS], 'כ': ['', A, Q, I, E, TS], 'מ': [I, TS] };

    // Le mot en une suite de { c : lettre (שׂ distingué de שׁ), v : sa voyelle ou '' } ; daguesh, chva, accents et ponctuation ne comptent pas.
    function parse(word) {
        word = String(word).replace(/ל(?:\u05B4([\u05B7\u05B8])|([\u05B7\u05B8])\u05B4)י?ם$/, 'ל\u05B7י\u05B4ם');   // יְרוּשָׁלִַם : deux voyelles sous le lamed, le youd est sous-entendu
        var out = [];
        String(word == null ? '' : word).split('').forEach(function (ch) {
            if (ch >= 'א' && ch <= 'ת') { out.push({ c: ch, v: '' }); return; }
            var last = out[out.length - 1];
            if (!last) return;
            if (ch === '\u05C2') last.c = 'שׂ';
            else if ((ch >= '\u05B1' && ch <= '\u05BB') || ch === '\u05C7') last.v = VOWEL[ch] || ch;
            else if (ch === U && last.c === 'ו' && !last.v) last.v = U;   // וּ se lit « ou » : שׁוּק (marché) n'est pas שׁוֹק (cuisse)
        });
        return out;
    }
    function strict(p) { return p.map(function (x) { return x.c + x.v; }).join('|'); }
    // Patah et qamats confondus : la vocalisation du texte hésite souvent entre les deux.
    function loose(p) { return strict(p).replace(/\u05B8/g, A); }
    function letters(p) { return p.map(function (x) { return x.c.charAt(0); }).join(''); }
    function hasVowels(p) { return p.some(function (x) { return x.v; }); }

    var ENTRIES = [], STRICT = {}, LOOSE = {}, BARE = {};
    function add(map, k, e) { var l = map[k] = map[k] || []; if (l.indexOf(e) < 0) l.push(e); }
    String(Data.TEXT).split('\n').forEach(function (raw) {
        var line = raw.trim();
        if (!line || line.charAt(0) === '#') return;
        var f = line.split('|').map(function (x) { return x.trim(); });
        var forms = f[0].split(/\s+/);
        // `michna` : la fiche est écrite à la main (même traitement que le glossaire de la Michna dans js/app/reader-lookup.js).
        var e = { id: 'c' + ENTRIES.length, common: true, michna: true, he: forms[0], forms: forms, tr: f[1], pos: f[2], fr: f[3].split(' / '), note: f[4] || null, root: null, level: 0 };
        ENTRIES.push(e);
        forms.forEach(function (w) { var p = parse(w); add(STRICT, strict(p), e); add(LOOSE, loose(p), e); add(BARE, letters(p), e); });
    });

    function find(p) {
        if (!hasVowels(p)) return (BARE[letters(p)] || []).slice(0, 3);
        var hit = STRICT[strict(p)];
        if (hit) return hit.slice();
        hit = LOOSE[loose(p)];
        return hit && hit.length === 1 ? hit.slice() : [];
    }
    function usable(word) { return !/[א-ת][\u0591-\u05C7]*["״'׳’][א-ת]/.test(String(word)); }   // un sigle (מ״ט) n'est pas un mot
    // Le nom de la lettre vav s'écrit parfois avec des guillemets (וָי״ו) sans être un sigle.
    function whole(word) { word = String(word).replace(/^וָי[״"]ו$/, 'וָיו'); return usable(word) ? find(parse(word)) : []; }
    function peeled(word, max) {
        var p = usable(word) ? parse(word) : [], bare = !hasVowels(p);
        for (var n = 0; n < (max || 3); n++) {
            var allowed = p.length >= 3 && PREFIX_VOWELS[p[0].c];
            if (!allowed || (!bare && allowed.indexOf(p[0].v) < 0)) return [];
            p = p.slice(1);
            var hit = !bare && !hasVowels(p) ? [] : find(p).filter(function (e) { return e.pos !== 'sigle'; });   // un sigle (וַה׳) n'a pas de préfixe à retirer
            if (hit.length) return hit;
        }
        return [];
    }

    // Le Nom divin abrégé (ה׳), seul ou après un préfixe vocalisé : וַה׳, בַּה׳, לַה׳. Le sigle ב״ה (l'école de Hillel) et le mot בָּהּ (« en elle ») sont autre chose.
    var HACHEM = { id: 'hachem', common: true, michna: true, he: 'ה׳', forms: ['ה׳'], tr: 'Hachem', pos: 'abréviation', fr: ['Hachem (l’Éternel)'], note: 'Le Nom divin, abrégé. Un préfixe peut le précéder : וַה׳, « et Hachem » ; לַה׳, « à Hachem ».', root: null, level: 0 };
    function isHachem(word) { return /^(?:[א-ת][\u0591-\u05C7]+)*ה[׳'’]$/.test(String(word)); }
    // L'araméen contracte עַל (« sur ») en אַ, collé au mot suivant dont la première lettre prend un daguesh : אַקְּרָא = « sur le verset ». Rend le mot sans ce préfixe, ou null.
    var ON = { id: 'on', common: true, michna: true, he: 'אַ', forms: ['אַ'], tr: 'a', pos: 'préfixe araméen', fr: ['sur', 'à propos de'], note: 'Contraction de עַל, collée au mot qui suit.', root: null, level: 0 };
    function afterOn(word) {
        var m = /^א[\u05B0\u05BD]*\u05B7[\u05BD]*(([בגדוזטיכלמנספצקשת])([\u0591-\u05C7]*).*)$/.exec(String(word));
        return m && m[3].indexOf('\u05BC') >= 0 && parse(m[1]).length >= 3 ? m[1] : null;
    }

    // La première lettre de ce mot peut-elle être un préfixe collé ? (oui si le mot n'a pas de voyelles : on ne peut pas juger)
    function prefixOk(word, count) {
        var p = parse(word);
        if (!hasVowels(p)) return true;
        for (var i = 0; i < count; i++) if (!p[i] || !PREFIX_VOWELS[p[i].c] || PREFIX_VOWELS[p[i].c].indexOf(p[i].v) < 0) return false;
        return true;
    }

    // Les voyelles du mot (sans ses `skip` premières lettres) et celles d'une fiche de mêmes consonnes. Une voyelle absente d'un côté (réduite en chva) ne compte pas comme différente.
    function compare(word, he, skip) {
        var a = parse(word).slice(skip || 0), b = parse(he);
        if (a.length !== b.length || letters(a) !== letters(b) || !hasVowels(a) || !hasVowels(b)) return 'unknown';
        var norm = function (v) { return v === Q ? A : (v === TS ? E : v); };
        for (var i = 0; i < a.length; i++) {
            if (a[i].c !== b[i].c) return 'other';
            if (a[i].v && b[i].v && norm(a[i].v) !== norm(b[i].v)) return 'other';
        }
        return 'same';
    }

    return { ENTRIES: ENTRIES, whole: whole, peeled: peeled, ON: ON, HACHEM: HACHEM, isHachem: isHachem, afterOn: afterOn, prefixOk: prefixOk, compare: compare };
});
