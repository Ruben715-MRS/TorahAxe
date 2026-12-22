// =========================================================================
// === RÉVEIL DE CHABBAT : LES SONNERIES (pur) ===
// =========================================================================
// Des airs juifs traditionnels, écrits note par note et joués par un timbre de carillon calculé ici : aucun enregistrement, aucun droit à payer.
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

    var RATE = 16000;
    var MAX_SECONDS = 29;        // iOS remplace par le son du système tout son de 30 s ou plus
    var GAP = 0.7;               // la respiration entre deux passages : la dernière note s'éteint
    var PARTIALS = [[1, 1], [2, 0.6], [3, 0.35], [4, 0.15]];

    var HINE_A = 'D4:1 D4:1 D4:1 D4:1 C#4:1 D4:1 G4:3 F4:3 E4:1 D4:1 E4:1 F4:2 E4:1 D4:3 D4:3 ';
    var HINE_B = 'A4:3 D5:3 C5:2 Bb4:1 A4:3 G4:1 F4:1 G4:1 ';
    var HAVA_A = 'D4:2 D4:3 F#4:1 Eb4:1 D4:1 F#4:2 F#4:3 A4:1 G4:1 F#4:1 G4:2 G4:3 Bb4:1 A4:1 G4:1 F#4:2 Eb4:.5 D4:.5 Eb4:1 ';
    var HAVA_B = 'F#4:1 F#4:2 Eb4:1 D4:1 D4:1 D4:2 Eb4:1 Eb4:2 D4:1 C4:1 C4:1 C4:2 C4:2 Eb4:1.5 D4:.5 C4:1 C4:1 G4:2 F#4:2 Eb4:.5 D4:.5 Eb4:1 ';

    var RIBBON =
        'B3:7 D4:5 E4:4 F#4:7 B3:7 D4:5 E4:3 F#4:8 E4:11 B3:12 B3:21 G4:4 B4:8 B4:10 A4:9 G4:5 F#4:7 B4:6 F#4:15 r:8 F#4:6 G4:5 A4:8 G4:17 A4:13 B4:5 A4:4 G4:6 ' +
        'F#4:6 E4:11 B3:4 r:5 D4:21 E4:12 D4:7 C#4:5 B3:16 ';
    var KI_ECHMERA =
        'A4:13 G4:9 F4:3 G4:4 A4:13 Bb4:4 A4:2 Bb4:2 G4:4 A4:8 r:5 A4:8 G4:8 F4:4 G4:4 F4:4 E4:3 F4:4 E4:5 F4:3 G4:5 F4:4 E4:3 r:2 E4:4 G4:14 F4:4 E4:4 F4:4 ' +
        'D4:17 E4:4 F4:4 G4:4 A4:10 r:3 E4:2 F4:3 E4:4 F4:4 G4:7 A4:8 F4:2 E4:3 F4:2 G4:4 A4:8 ';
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
        { id: 'kiechmera', group: 'sefarad', bpm: 60, unit: 20, notes: KI_ECHMERA + 'r:8 ' + KI_ECHMERA },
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

    // Les échantillons (de -1 à 1, RATE par seconde) de `count` passages ; `ramp` : la montée du volume, en secondes.
    function render(id, count, ramp) {
        var tune = get(id), out, i;
        if (!tune.notes) out = chime(Math.round(RATE * 2 * count));
        else {
            var pass = Math.ceil(passSeconds(id) * RATE), one = new Float64Array(pass);
            score(tune).forEach(function (note) {
                if (!note.f) return;
                var from = Math.round(note.at * RATE), ring = note.len + 0.12, n = Math.min(Math.round(ring * RATE), pass - from);
                for (var j = 0; j < n; j++) {
                    var age = j / RATE;
                    var env = Math.min(1, age / 0.005) * (0.35 + 0.65 * Math.exp(-age * 4)) * Math.min(1, (ring - age) / 0.12);
                    for (var p = 0; p < PARTIALS.length; p++) {
                        var f = note.f * PARTIALS[p][0];
                        if (f < RATE / 2) one[from + j] += PARTIALS[p][1] * env * Math.sin(2 * Math.PI * f * age);
                    }
                }
            });
            out = new Float64Array(pass * count);
            for (i = 0; i < out.length; i++) out[i] = shape(one[i % pass]);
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
