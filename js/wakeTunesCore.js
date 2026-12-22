// =========================================================================
// === RÉVEIL DE CHABBAT : LES SONNERIES (pur) ===
// =========================================================================
// Des airs juifs traditionnels, écrits note par note et joués par un instrument calculé ici (qanoun pour les airs séfarades, piano pour les autres) : aucun enregistrement, aucun droit à payer.
// Le même calcul fabrique les fichiers des téléphones (scripts/build_wake_sound.js) et l'écoute dans les réglages (js/app/wake-alarm.js).
// Sources des airs et raisons des absents (« Chalom Aleikhem »… : compositeurs morts depuis moins de 70 ans) : docs/reveil-chabbat.md.
//
// Un air : `bpm` (noires par minute), `unit` (durées par noire) et `notes`, « nom + octave : durée » ; b = bémol, # = dièse, r = silence.
// Les notes sont écrites à la hauteur de la partition ; elles sonnent une octave plus haut, où l'oreille et le haut-parleur sont meilleurs.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.WakeTunesCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var RATE = 22050;
    var MAX_SECONDS = 29;        // iOS remplace par le son du système tout son de 30 s ou plus
    var GAP = 0.7;               // la respiration entre deux passages : la dernière note s'éteint
    var PEAK = 0.93;             // la crête des airs
    var PARTIALS = [[1, 1], [2, 0.6], [3, 0.35], [4, 0.15]];

    var HINE_A = 'D4:1 D4:1 D4:1 D4:1 C#4:1 D4:1 G4:3 F4:3 E4:1 D4:1 E4:1 F4:2 E4:1 D4:3 D4:3 ';
    var HINE_B = 'A4:3 D5:3 C5:2 Bb4:1 A4:3 G4:1 F4:1 G4:1 ';
    var HAVA_A = 'D4:2 D4:3 F#4:1 Eb4:1 D4:1 F#4:2 F#4:3 A4:1 G4:1 F#4:1 G4:2 G4:3 Bb4:1 A4:1 G4:1 F#4:2 Eb4:.5 D4:.5 Eb4:1 ';
    var HAVA_B = 'F#4:1 F#4:2 Eb4:1 D4:1 D4:1 D4:2 Eb4:1 Eb4:2 D4:1 C4:1 C4:1 C4:2 C4:2 Eb4:1.5 D4:.5 C4:1 C4:1 G4:2 F#4:2 Eb4:.5 D4:.5 Eb4:1 ';

    var RIBBON =
        'B3:7 D4:5 E4:4 F#4:7 B3:7 D4:5 E4:3 F#4:8 E4:11 B3:12 B3:21 G4:4 B4:8 B4:10 A4:9 G4:5 F#4:7 B4:6 F#4:15 r:8 F#4:6 G4:5 A4:8 G4:17 A4:13 B4:5 A4:4 G4:6 ' +
        'F#4:6 E4:11 B3:4 r:5 D4:21 E4:12 D4:7 C#4:5 B3:16 ';
    // Le refrain, le couplet, puis la conclusion.
    var KI_ECHMERA =
        'A4:6 A4:7 G4:9 F4:6 G4:5 A4:13 Bb4:6 A4:4 G4:5 A4:7 r:6 A4:8 A4:5 G4:4 E4:5 G4:5 F4:4 E4:15 F4:4 G4:5 F4:3 E4:4 r:6 G4:4 G4:14 F4:8 E4:4 F4:5 D4:13 E4:5 ' +
        'F4:5 G4:4 A4:8 r:4 E4:11 F4:5 G4:8 A4:6 F4:8 G4:6 A4:5 G4:4 F4:4 E4:4 D4:5 r:10 ' +
        'D5:7 C5:6 D5:5 C5:6 Eb5:3 D5:6 C5:13 D5:4 C5:4 Bb4:4 A4:4 G4:4 r:5 A4:9 Bb4:6 C5:9 D5:3 A4:6 A4:12 Bb4:5 A4:4 G4:4 A4:6 r:6 ' +
        'E4:5 F4:7 G4:11 A4:8 F4:5 G4:5 A4:5 G4:3 F4:4 E4:5 D4:10 ';
    // « d » : un quart de ton plus bas (Ed = mi demi-bémol) ; l'air est dans un mode de type bayat.
    var BAR_YOHAI =
        'D4:3 F4:11 G4:6 F4:9 Ed4:4 D4:5 G4:4 G4:10 Ed4:5 F4:5 Ed4:5 D4:7 r:3 D4:3 Ed4:12 G4:5 F4:5 Ed4:5 D4:6 D4:5 Ed4:3 C4:5 Bd3:5 C4:6 D4:8 D4:4 r:7 ' +
        'Ed4:3 F4:10 G4:6 G4:8 r:5 G4:5 A4:4 Bb4:5 A4:5 G4:5 F4:4 Ed4:5 D4:4 r:5 G4:4 A4:8 A4:7 A4:9 A4:6 C4:4 Ed4:4 C4:5 Bd3:5 C4:6 D4:7 D4:6 ';
    var YOM_ZE = 'A4:3 A4:1 G4:2 Bb4:2 A4:1 Bb4:1 A4:1 G4:1 F4:1 E4:1 D4:2 E4:1 F4:1 G4:1 F4:3 E4:2 C#4:2 D4:4 ';
    var YIGDAL2 = 'A3:1 D4:3 E4:1 F#4:2 E4:2 D4:2 A4:2 G4:1 F#4:1 E4:1 G4:1 F#4:3 ';

    var TUNES = [
        { id: 'reveil', group: 'plain' },     // la ritournelle de quatre notes, voir chime()
        { id: 'tsour', group: 'sefarad', bpm: 80, unit: 2, notes:
            'E4:1 A4:3 B4:1 C5:1.5 B4:.5 A4:1 C5:1 B4:1.5 A4:.5 G#4:1 F4:1 E4:3 E4:1 A4:3 B4:1 C5:1.5 B4:.5 A4:1 C5:1 B4:4 r:2 ' +
            'B4:1 C5:1 D5:1.5 B4:.5 B4:1 D5:1 C5:1.5 B4:.5 A4:1 C5:1 B4:1 A4:1 G#4:1 F4:1 E4:3 E4:1 G#4:1 F4:2 E4:1 D4:1 E4:1 F4:1 G#4:1 E4:4' },
        // Yah Ribbon, Lekha Dodi, Ki Echmera et Bar Yo'haï : relevés d'une voix a cappella, avec son rythme libre ; une durée = 1/20 de seconde au tempo 60.
        { id: 'ribbon', group: 'sefarad', bpm: 69, unit: 20, notes: RIBBON + 'r:8 ' + RIBBON },
        { id: 'yomze', group: 'sefarad', bpm: 66, unit: 4, notes:
            'D4:2 ' + YOM_ZE + 'D4:2 ' + YOM_ZE + 'E4:2 E4:3 F4:1 E4:1 D4:1 C#4:1 D4:1 E4:3 F4:1 E4:2 E4:1 F4:1 G4:3 A4:1 F4:2 E4:2 D4:4' },
        { id: 'lekha', group: 'sefarad', bpm: 60, unit: 20, notes:
            'B3:8 E4:8 E4:6 D4:6 C4:5 B3:14 F#4:8 E4:5 D4:5 C4:4 B3:5 r:5 E4:10 F#4:11 G4:9 F#4:9 E4:6 B3:5 G4:5 F#4:4 E4:8 r:9 G4:14 G4:6 G4:8 G4:10 G4:7 B4:8 ' +
            'A4:10 G4:5 F#4:6 r:5 A4:9 F#4:10 F#4:9 F#4:8 F#4:8 A4:7 F#4:7 G4:4 F#4:4 E4:6 r:4 G4:5 E4:5 E4:9 E4:8 E4:10 E4:4 G4:6 F#4:4 E4:6 D4:3 C4:4 B3:9 B3:3 ' +
            'C4:4 C4:4 A3:5 B3:7 r:6 B3:5 F#4:10 G4:4 F#4:4 E4:11' },
        { id: 'kiechmera', group: 'sefarad', bpm: 60, unit: 20, notes: KI_ECHMERA },
        { id: 'baryohai', group: 'sefarad', bpm: 66, unit: 20, notes: BAR_YOHAI + 'r:8 ' + BAR_YOHAI },
        { id: 'yigdal2', group: 'sefarad', bpm: 100, unit: 2, notes: YIGDAL2 + YIGDAL2 +
            'E4:1 E4:3 F#4:1 G4:2 F#4:2 E4:2 D4:2 C#4:1 D4:1 E4:1 F#4:1 E4:3 E4:1 A4:3 G4:1 F#4:2 D4:2 G4:3 F#4:1 E4:1 D4:1 C#4:1 E4:1 D4:3' },
        { id: 'yigdal', group: 'shabbat', bpm: 150, unit: 1, notes:
            'C4:1 F4:1 G4:1 Ab4:1 Bb4:1 C5:3 Ab4:1 Bb4:1 C5:1 Db5:1 Eb5:1 C5:3 G4:1 Ab4:1 Bb4:1 C5:1 Db5:1 Eb5:1 G4:1 Ab4:1 Db5:1 C5:2 Bb4:2 Ab4:3 ' +
            'Ab4:.5 Bb4:.5 C5:1 C5:1 C5:1 C5:1 Bb4:3 Ab4:.5 G4:.5 F4:.5 G4:.5 Ab4:.5 Bb4:.5 C5:1 F4:1 E4:3 C4:1 F4:1 G4:1 Ab4:1 Bb4:1 C5:1 Bb4:.5 C5:.5 Db5:1 C5:.5 Bb4:.5 Ab4:2 G4:2 F4:3' },
        { id: 'menouha', group: 'shabbat', bpm: 84, unit: 4, notes:
            'D4:2 Bb4:4 G4:3 G4:1 G4:4 G4:4 A4:4 F#4:3 F#4:1 F#4:2 Eb4:2 D4:4 G4:4 G4:4 G4:2 D5:2 C5:2 Bb4:2 A4:3 A4:1 A4:4 D4:4 r:4 ' +
            'D5:4 Bb4:3 Bb4:1 Bb4:4 Bb4:4 C5:4 A4:3 A4:1 A4:2 G4:2 F4:4 G4:3 G4:1 G4:2 G4:2 G4:2 D5:2 C5:2 Bb4:2 A4:4 D4:2 E4:1 F#4:1 G4:6' },
        { id: 'adon', group: 'shabbat', bpm: 106, unit: 2, notes:
            'D4:1 G4:1 A4:1 Bb4:3 G4:1 A4:1 F#4:1 G4:3 D4:1 G4:1 A4:1 Bb4:1 D5:1 C5:1 Bb4:1 A4:1 G4:1 G4:2 F#4:1 F4:1 F4:1 F4:1 D5:3 Bb4:1 C5:1 A4:1 Bb4:3 G4:1 A4:1 F#4:1 G4:1 C5:1 Bb4:2 A4:2 G4:3 ' +
            'D4:1 G4:1 A4:1 B4:1.5 B4:.5 B4:2 B4:2 D5:3 C5:1 B4:1 A4:1 G4:1.5 G4:.5 G4:2 C5:2 B4:2 A4:1 D4:1 G4:1 A4:1 B4:1.5 B4:.5 B4:2 B4:2 E5:3 B4:1 C5:1 A4:1 G4:1 C5:1 B4:2 A4:2 G4:3' },
        { id: 'chir', group: 'shabbat', bpm: 76, unit: 4, notes:
            'D4:3 E4:1 F4:3 E4:1 D4:3 D4:1 D4:2 r:1 D4:1 G4:3 A4:1 Bb4:3 A4:1 G4:4 G4:4 F4:4 A4:2 G4:1 F4:1 E4:4 G4:2 F4:1 E4:1 D4:3 E4:1 F4:3 E4:1 C4:4 A3:4 ' +
            'D4:3 E4:1 F4:3 E4:1 D4:4 D4:2 r:1 D4:1 G4:3 A4:1 Bb4:3 A4:1 G4:4 G4:4 F4:4 A4:2 G4:1 F4:1 E4:4 G4:2 F4:1 E4:1 D4:3 E4:1 F4:3 E4:1 D4:6' },
        { id: 'eliyahou', group: 'shabbat', bpm: 106, unit: 2, notes:
            'Bb4:1 A4:1 G4:2 G4:2 F#4:1 D4:1 G4:4 Bb4:1 A4:1 G4:2 G4:2 Bb4:1 C5:1 D5:4 D5:1 D5:1 Bb4:2 D5:2 C5:1 C5:1 A4:2 C5:2 Bb4:1 A4:1 G4:1 Eb5:1 D5:1 C5:1 Bb4:1.5 A4:.5 G4:4 ' +
            'C5:1 C5:1 C5:3 Bb4:1 A4:1 Bb4:1 C5:4 D5:2 D5:3 C5:1 Bb4:1 A4:1 G4:4 C5:2 C5:3 Bb4:1 A4:1 Bb4:1 C5:4 D5:1 D5:1 D5:3 C5:1 Bb4:1 A4:1 G4:4' },
        { id: 'hine', group: 'known', bpm: 210, unit: 1, notes: HINE_A + HINE_A + HINE_B + 'A4:2 G4:1 F4:2 G4:1 A4:3 ' + HINE_B + 'A4:2 G4:1 F4:3 D4:3' },
        { id: 'hevenou', group: 'known', bpm: 144, unit: 2, notes:
            'B3:1 E4:1 G4:1 B4:4 G4:3 F#4:1 F#4:1 E4:3 r:1 E4:1 G4:1 B4:1 E5:4 C5:3 B4:1 B4:1 A4:3 r:1 A4:1 B4:1 C5:1 B4:3 F#4:1 B4:3 A4:1 A4:1 G4:3 r:1 G4:1 F#4:1 E4:1 ' +
            'B4:2 B4:2 B4:2 B4:2 B4:1.5 A4:.5 G4:1 F#4:1 E4:1' },
        { id: 'hava', group: 'known', bpm: 144, unit: 2, notes: HAVA_A + 'F#4:4 ' + HAVA_A + 'D4:4 ' + HAVA_B + 'F#4:4 ' + HAVA_B + 'D4:4' },
        { id: 'haverim', group: 'known', bpm: 144, unit: 2, notes:
            'A3:2 D4:2 D4:1 E4:1 F4:2 D4:2 F4:2 F4:1 G4:1 A4:2 A4:2 D5:4 C5:4 A4:6 A4:2 D5:2 A4:1 G4:1 F4:2 G4:2 A4:2 F4:1 E4:1 D4:2 A3:2 D4:6 E4:1 F4:1 D4:6' }
    ];
    var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

    function get(id) { return TUNES.filter(function (t) { return t.id === id; })[0] || TUNES[0]; }

    // [{ at, len, f }] en secondes et en hertz ; f null pour un silence.
    function score(tune) {
        var at = 0, step = 60 / tune.bpm / tune.unit;
        return tune.notes.trim().split(/\s+/).map(function (s) {
            var m = /^(?:r|([A-G])([#bd]?)(\d)):(\d*\.?\d+)$/.exec(s);
            if (!m) throw new Error('note illisible : ' + s);
            var len = Number(m[4]) * step, note = { at: at, len: len, f: null };
            if (m[1]) note.f = 440 * Math.pow(2, (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : m[2] === 'd' ? -0.5 : 0) + 12 * (Number(m[3]) + 2) - 69) / 12);
            at += len;
            return note;
        });
    }

    // La durée d'un passage de l'air, respiration comprise.
    function passSeconds(id) {
        var tune = get(id);
        if (!tune.notes) return 2;
        var last = score(tune).pop();
        return last.at + last.len + GAP;
    }

    // Combien de passages entiers tiennent dans une sonnerie de l'iPhone.
    function passes(id) { return Math.max(1, Math.floor(MAX_SECONDS / passSeconds(id))); }

    // Compression douce : plus fort sans saturer.
    function shape(v) { return Math.tanh(v * 1.6) * 0.95; }

    // La ritournelle d'origine : quatre notes, puis une seconde de résonance, toutes les 2 s.
    function chime(n) {
        var out = new Float64Array(n), NOTES = [880, 1108.7, 1318.5, 1760], CYCLE = 2;
        for (var i = 0; i < n; i++) {
            var inCycle = (i / RATE) % CYCLE, v = 0;
            NOTES.forEach(function (f, k) {
                var age = inCycle - k * 0.25;
                if (age < 0) return;
                var env = Math.min(1, age / 0.005) * Math.exp(-age * 3.5);
                PARTIALS.forEach(function (p) { if (f * p[0] < RATE / 2) v += p[1] * env * Math.sin(2 * Math.PI * f * p[0] * age); });
            });
            out[i] = shape(v) * Math.min(1, (CYCLE - inCycle) / 0.02);       // pas de clic en fin de cycle ni au bouclage
        }
        return out;
    }

    // Un hasard toujours identique : le même air donne toujours le même fichier.
    function dice() { var seed = 7; return function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; }

    // Les notes d'un air, jouées comme par une main : plus fort en montant, sur les notes longues et en début de phrase ; ni force ni départ tout à fait réguliers.
    function phrase(tune, rnd) {
        var notes = score(tune), pitch = notes.filter(function (n) { return n.f; }).map(function (n) { return Math.log(n.f); });
        var low = Math.min.apply(null, pitch), span = Math.max.apply(null, pitch) - low + 0.01;
        return notes.map(function (n, i) {
            if (!n.f) return null;
            var v = 0.62 + 0.2 * (Math.log(n.f) - low) / span + 0.12 * Math.min(1, n.len / 0.6) + (!i || !notes[i - 1].f ? 0.05 : 0) + (rnd() - 0.5) * 0.1;
            return { at: Math.max(0, n.at + (rnd() - 0.5) * 0.016), len: n.len, f: n.f, v: v };
        }).filter(Boolean);
    }

    // Une corde pincée (Karplus-Strong), doublée d'une seconde à peine désaccordée. `bright` : l'éclat de l'attaque ; `decay` : la résonance, en secondes.
    function pluck(out, rnd, at, f, len, v, bright, decay) {
        [-0.0011, 0.0009].forEach(function (detune, k) {
            var ff = f * (1 + detune), period = RATE / ff, n = Math.floor(period - 0.6), frac = period - 0.5 - n, c = (1 - frac) / (1 + frac);
            var raw = new Float64Array(n), string = new Float64Array(n), i, lp = 0, mean = 0, energy = 0, at17 = Math.max(2, Math.round(n * 0.17));
            for (i = 0; i < n; i++) { lp += bright * (rnd() * 2 - 1 - lp); raw[i] = lp; }
            for (i = 0; i < n; i++) { string[i] = raw[i] - raw[(i - at17 + n) % n]; mean += string[i] / n; }        // pincée au sixième de sa longueur
            for (i = 0; i < n; i++) { string[i] -= mean; energy += string[i] * string[i]; }
            var level = 0.22 * v / Math.sqrt(energy / n), loss = Math.pow(10, -3 / (ff * decay));
            var from = Math.round((at + k * 0.004) * RATE), size = Math.min(out.length - from, Math.round(RATE * (len + 0.7))), hold = Math.round((len + 0.1) * RATE);
            var mute = Math.exp(-6 / RATE), rel = 1, last = 0, ax = 0, ay = 0, j = 0;
            for (i = 0; i < size; i++) {
                var x = string[j], y = 0.5 * (x + last), a = c * y + ax - c * ay;       // passe-tout : l'accord fin, sous l'échantillon
                last = x; ax = y; ay = a;
                string[j] = a * loss;
                if (++j === n) j = 0;
                if (i > hold) rel *= mute;
                out[from + i] += x * level * rel * Math.min(1, i / 20);
            }
        });
    }

    // Le qanoun : la corde et son octave ; une note longue est repincée doucement, comme sur l'instrument.
    function qanun(out, notes, rnd) {
        notes.forEach(function (n) {
            pluck(out, rnd, n.at, n.f / 2, n.len, n.v, 0.55, 2.6);
            pluck(out, rnd, n.at + 0.006, n.f, n.len, n.v * 0.35, 0.45, 1.6);
            if (n.len > 0.85) for (var t = 0.42; t < n.len - 0.25; t += 0.42) pluck(out, rnd, n.at + t, n.f / 2, n.len - t, n.v * 0.45, 0.35, 2);
        });
    }

    // Le piano : des harmoniques un peu trop hautes, comme sur une vraie corde, qui s'éteignent d'autant plus vite qu'elles sont aiguës, et le bruit feutré du marteau.
    function piano(out, notes, rnd) {
        notes.forEach(function (n) {
            var from = Math.round(n.at * RATE), size = Math.min(out.length - from, Math.round((n.len + 0.6) * RATE)), hold = Math.round(n.len * RATE), i;
            [[n.f / 2, 1], [n.f, 0.45]].forEach(function (string) {
                for (var h = 1; h <= 12; h++) {
                    var f = string[0] * h * Math.sqrt(1 + 4e-4 * h * h);
                    if (f > RATE * 0.45) break;
                    var amp = 0.275 * string[1] * n.v * Math.pow(h, -1.25) * Math.exp(-h * (1 - n.v) * 0.35) * (Math.abs(Math.sin(Math.PI * h / 7.3)) + 0.15);
                    [-0.0004, 0.0005].forEach(function (detune) {
                        var w = 2 * Math.PI * f * (1 + detune) / RATE, ph = rnd() * 6.28, turn = 2 * Math.cos(w), s1 = Math.sin(ph - w), s2 = Math.sin(ph - 2 * w);
                        var fast = 0.7, slow = 0.3, df = Math.exp(-(1.6 + h * 0.55) / RATE), ds = Math.exp(-(0.5 + h * 0.15) / RATE), mute = Math.exp(-7 / RATE), rel = 1;
                        for (i = 0; i < size; i++) {
                            var s = turn * s1 - s2; s2 = s1; s1 = s;
                            fast *= df; slow *= ds;
                            if (i > hold) rel *= mute;
                            out[from + i] += amp * (fast + slow) * rel * Math.min(1, i / 66) * s;
                        }
                    });
                }
            });
            for (var lp = 0, k = 0; k < RATE * 0.03 && k < size; k++) { lp += 0.12 * (rnd() * 2 - 1 - lp); out[from + k] += lp * 0.35 * n.v * Math.exp(-k / RATE * 120); }
        });
    }

    // La résonance d'une petite pièce (six échos en boucle, puis trois diffuseurs).
    function room(dry, mix) {
        var size = dry.length, wet = new Float64Array(size), i;
        [[0.0297, 0.80], [0.0371, 0.79], [0.0411, 0.78], [0.0437, 0.77], [0.0531, 0.76], [0.0613, 0.75]].forEach(function (echo) {
            var n = Math.round(echo[0] * RATE), line = new Float64Array(n), lp = 0, j = 0;
            for (i = 0; i < size; i++) { var y = line[j]; lp += 0.45 * (y - lp); line[j] = dry[i] + echo[1] * lp; wet[i] += y / 6; if (++j === n) j = 0; }
        });
        [0.005, 0.0017, 0.0113].forEach(function (d) {
            var n = Math.round(d * RATE), line = new Float64Array(n), j = 0;
            for (i = 0; i < size; i++) { var y = line[j], v = wet[i] + 0.6 * y; line[j] = v; wet[i] = y - 0.6 * v; if (++j === n) j = 0; }
        });
        for (i = 0; i < size; i++) wet[i] = dry[i] + mix * wet[i];
        return wet;
    }

    // Le volume : monté au niveau d'un réveil, puis les pointes retenues en douceur (on baisse un instant avant, on remonte lentement) ; jamais de saturation.
    function level(x, loud) {
        var n = x.length, need = new Float64Array(n), i, e = 0, hp = 0, prev = 0, ahead = Math.exp(-1 / (0.002 * RATE)), back = Math.exp(-1 / (0.08 * RATE));
        for (i = 0; i < n; i++) { hp = 0.985 * (hp + x[i] - prev); prev = x[i]; x[i] = hp; e += hp * hp; }     // les graves qu'un téléphone ne joue pas
        var gain = loud / Math.sqrt(e / n);
        for (i = n - 1; i >= 0; i--) { x[i] *= gain; need[i] = Math.max(Math.abs(x[i]), i + 1 < n ? need[i + 1] * ahead : 0); }
        for (i = 0, e = 0; i < n; i++) { e = Math.max(need[i], e * back); if (e > PEAK) x[i] *= PEAK / e; }
        return x;
    }

    // Les échantillons (de -1 à 1, RATE par seconde) de `count` passages ; `ramp` : la montée du volume, en secondes.
    function render(id, count, ramp) {
        var tune = get(id), oriental = tune.group === 'sefarad', out, i;
        if (!tune.notes) out = chime(Math.round(RATE * 2 * count));
        else {
            var pass = Math.ceil(passSeconds(id) * RATE), one = new Float64Array(pass + RATE), rnd = dice();      // une seconde de plus : la résonance déborde sur le passage suivant
            (oriental ? qanun : piano)(one, phrase(tune, rnd), rnd);
            one = oriental ? level(room(one, 0.5), 0.42) : level(room(one, 0.6), 0.33);
            out = new Float64Array(pass * count);
            for (i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, one[i % pass] + (i >= pass && i % pass < RATE ? one[pass + i % pass] : 0)));
            for (i = 0; i < RATE * 0.05; i++) out[out.length - 1 - i] *= i / (RATE * 0.05);        // pas de clic à la fin
        }
        if (ramp) for (i = 0; i < out.length && i < ramp * RATE; i++) out[i] *= 0.25 + 0.75 * i / RATE / ramp;
        return out;
    }

    var IDS = TUNES.map(function (t) { return t.id; });
    var VARY = 'vary', VARY_SEFARAD = 'vary_sefarad';
    var MELODIES = TUNES.filter(function (t) { return t.notes; }).map(function (t) { return t.id; });
    var SEFARAD = TUNES.filter(function (t) { return t.group === 'sefarad'; }).map(function (t) { return t.id; });

    function varies(choice) { return choice === VARY || choice === VARY_SEFARAD; }

    // L'air d'un réveil. « Varier » (tous les airs, ou les séfarades) : un autre air à chaque réveil, toujours le même pour un réveil donné, même reprogrammé.
    function pick(choice, day, kind) {
        if (!varies(choice)) return get(choice).id;
        var list = choice === VARY ? MELODIES : SEFARAD;
        // Deux airs par semaine, dans l'ordre : d'un Chabbat au suivant, tous passent avant qu'un air revienne, quel que soit leur nombre.
        // Deux de plus par jour, pour les Yom Tov qui se suivent.
        return list[(Math.floor(day / 7) * 2 + day % 7 * 2 + (kind === 'minha' ? 1 : 0)) % list.length];
    }

    // Le nom du fichier, sans extension : ios/App/App/…wav et android/…/res/raw/….wav.
    function file(id) { return get(id).id === 'reveil' ? 'reveil' : 'reveil_' + get(id).id; }

    return {
        RATE: RATE, MAX_SECONDS: MAX_SECONDS, TUNES: TUNES, IDS: IDS, VARY: VARY, VARY_SEFARAD: VARY_SEFARAD, MELODIES: MELODIES, SEFARAD: SEFARAD, varies: varies,
        get: get, score: score, passSeconds: passSeconds, passes: passes, render: render, pick: pick, file: file
    };
}));
