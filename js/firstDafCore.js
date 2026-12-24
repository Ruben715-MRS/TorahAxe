// =========================================================================
// === TORAHAXE — « INITIATION AU TALMUD » : LES ÉTAPES ET LES PASSAGES (pur, sans DOM, testé) ===
// =========================================================================
// Une initiation guidée sur la vraie page de Vilna, Berakhot 2a puis 2b : on touche la Michna, la Guémara, Rachi, Tossafot, puis on lit une question et sa réponse.
// Ici : la suite des étapes et le calcul des passages. L'écran est js/app/first-daf.js ; les textes sont dans ui/fr.json (« firstdaf », clé = l'étape) ; la page,
// dans data/premiere-page.json (scripts/firstDaf.js).
// Les traductions et les explications sont écrites pour l'application. CONTENU À RELIRE PAR UN RAV.
//
// Un passage : { s: 'G' | 'R' | 'T' (Guémara et Michna, Rachi, Tossafot), seg: [premier segment, dernier], text: les mots exacts, sans voyelles (facultatif) }.
// Une étape : { id, page (0 : 2a, 1 : 2b), kind, view (passage que la page montre de près ; absent : la page entière), lit (passage éclairé), he (passage écrit dans le guide),
//   ph (prononciation) }. kind : 'info' ; 'touch' (`target` : le passage à toucher ; il s'éclaire une fois trouvé) ; 'quiz' (`choices` réponses, `good` : la bonne) ; 'end'.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./talmudCore.js'));
    else root.FirstDafCore = factory(root.TalmudCore);
}(typeof self !== 'undefined' ? self : this, function (TalmudCore) {
    'use strict';

    var MICHNA = { s: 'G', seg: [0, 4] }, GUEMARA = { s: 'G', seg: [5, 13] };
    var OPINIONS = { s: 'G', seg: [0, 2] }, QUESTION = { s: 'G', seg: [5, 5] }, ANSWER = { s: 'G', seg: [7, 7] };
    var STEPS = [
        // Se repérer
        { id: 'intro', page: 0, kind: 'info' },
        { id: 'word', page: 0, kind: 'touch', target: { s: 'G', seg: [0, 0], text: 'מאימתי' }, he: { s: 'G', seg: [0, 0], text: 'מאימתי' }, ph: 'méématay' },
        { id: 'michna', page: 0, kind: 'touch', target: MICHNA },
        { id: 'guemara', page: 0, kind: 'touch', target: GUEMARA },
        { id: 'rachi', page: 0, kind: 'touch', target: { s: 'R' } },
        { id: 'tossafot', page: 0, kind: 'touch', target: { s: 'T' } },
        // Lire
        { id: 'when', page: 0, kind: 'info', view: OPINIONS, lit: { s: 'G', seg: [0, 0], text: 'מאימתי קורין את שמע בערבין' }, he: { s: 'G', seg: [0, 0], text: 'מאימתי קורין את שמע בערבין' },
            ph: 'méématay korin èt chema baarvin' },
        { id: 'cohanim', page: 0, kind: 'info', view: OPINIONS, lit: { s: 'G', seg: [0, 0], text: 'משעה שהכהנים נכנסים לאכול בתרומתן' }, he: { s: 'G', seg: [0, 0], text: 'משעה שהכהנים נכנסים לאכול בתרומתן' },
            ph: 'michaa chéhakohanim nikhnassim léékhol bitroumatan' },
        { id: 'sages', page: 0, kind: 'touch', view: OPINIONS, target: { s: 'G', seg: [1, 1] }, he: { s: 'G', seg: [1, 1] }, ph: 'vahakhamim omrim : ad hatsot' },
        { id: 'sons', page: 0, kind: 'quiz', view: { s: 'G', seg: [3, 3] }, lit: { s: 'G', seg: [3, 3] }, choices: 3, good: 1 },
        { id: 'where', page: 0, kind: 'info', view: QUESTION, lit: QUESTION, he: { s: 'G', seg: [5, 5], text: 'תנא היכא קאי דקתני מאימתי' }, ph: 'tana hékha kaé, dékatané méématay' },
        { id: 'dibbour', page: 0, kind: 'touch', view: { s: 'R', seg: [5, 8] }, target: { s: 'R', seg: [5, 5] }, he: { s: 'R', seg: [5, 5], text: 'היכא קאי – מהיכא קא סליק' } },
        { id: 'answer', page: 0, kind: 'touch', view: { s: 'G', seg: [5, 8] }, target: ANSWER, he: { s: 'G', seg: [7, 7], text: 'תנא אקרא קאי דכתיב בשכבך ובקומך' },
            ph: 'tana akra kaé, dikhtiv : béchokhbékha ouvkoumékha' },
        { id: 'verse', page: 0, kind: 'quiz', view: ANSWER, lit: { s: 'G', seg: [7, 7], text: 'דכתיב' }, he: { s: 'G', seg: [7, 7], text: 'דכתיב' }, ph: 'dikhtiv', choices: 3, good: 0 },
        // Tourner la page
        { id: 'turn', page: 1, kind: 'touch', target: { s: 'R' } },
        { id: 'stars', page: 1, kind: 'info', view: { s: 'G', seg: [2, 3] }, lit: { s: 'G', seg: [3, 3], text: 'סימן לדבר — צאת הכוכבים' }, he: { s: 'G', seg: [3, 3], text: 'סימן לדבר — צאת הכוכבים' },
            ph: 'siman ladavar : tsèt hakokhavim' },
        { id: 'end', page: 0, kind: 'end' }
    ];

    function bare(word) { return TalmudCore.stripMarks(word).replace(/[^\u05D0-\u05EA]/g, ''); }

    // Les mots d'une page, dans l'ordre du plan : { G: [mots de TalmudCore.dafTokens, avec `seg`], R, T }.
    function tokens(page) {
        var out = {};
        ['G', 'R', 'T'].forEach(function (s) {
            out[s] = [];
            page[s].forEach(function (raw, seg) { TalmudCore.dafTokens(raw).forEach(function (w) { out[s].push(Object.assign({ seg: seg }, w)); }); });
        });
        return out;
    }

    // Un passage en rangs de mots : { s, from, to (exclu) } ; null si ses mots n'y sont pas.
    function range(toks, place) {
        var list = toks[place.s], from = 0, to = list.length;
        if (place.seg) {
            while (from < to && list[from].seg < place.seg[0]) from++;
            while (to > from && list[to - 1].seg > place.seg[1]) to--;
        }
        if (place.text) {
            var words = place.text.split(' ').map(bare), found = -1;
            for (var i = from; i + words.length <= to && found < 0; i++) if (words.every(function (w, k) { return bare(list[i + k].t) === w; })) found = i;
            if (found < 0) return null;
            from = found;
            to = found + words.length;
        }
        return from < to ? { s: place.s, from: from, to: to } : null;
    }
    function within(r, s, rank) { return r.s === s && rank >= r.from && rank < r.to; }

    // Le passage tel qu'on le lit dans le guide : avec ses voyelles, sans la ponctuation du bout.
    function text(toks, place) {
        var r = range(toks, place);
        return r ? toks[r.s].slice(r.from, r.to).map(function (w) { return w.v; }).join(' ').replace(/[\s,.:;?!״—–]+$/, '') : '';
    }

    // Ce que contient l'endroit touché : 'michna', 'guemara', 'rachi' ou 'tossafot' (la Michna n'est que sur 2a, avant « גמ׳ »).
    function zone(toks, page, s, rank) {
        if (s === 'R') return 'rachi';
        if (s === 'T') return 'tossafot';
        return page === 0 && within(range(toks, MICHNA), s, rank) ? 'michna' : 'guemara';
    }

    // L'avancement gardé sur l'appareil : { step (l'étape où l'on s'est arrêté), done (l'initiation a été finie une fois), seen (le Talmud l'a déjà proposée) }.
    function normalize(raw) {
        var n = raw && Number.isInteger(raw.step) ? raw.step : 0;
        return { step: Math.min(STEPS.length - 1, Math.max(0, n)), done: !!(raw && raw.done === true), seen: !!(raw && raw.seen === true) };
    }

    // Proposer l'initiation à l'ouverture du Talmud : une seule fois, et pas à qui l'a déjà commencée (depuis Le Chemin ou la recherche).
    function invites(p) { return !p.seen && !p.done && p.step === 0; }

    return { STEPS: STEPS, invites: invites, tokens: tokens, range: range, within: within, text: text, zone: zone, normalize: normalize };
}));
