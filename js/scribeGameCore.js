// =========================================================================
// === TORAHAXE — « LE PETIT SCRIBE » : LES RÈGLES ET LA NOTATION DU TRACÉ (pur, sans DOM, testé) ===
// =========================================================================
// On trace des lettres hébraïques avec le doigt. La notation compare deux masques carrés de `size` × `size` cases : la lettre du modèle et le trait du joueur.
//  - « couverture » : la part de la lettre qui se trouve près du trait (rien ne manque) ;
//  - « justesse » : la part du trait qui se trouve près de la lettre (rien ne déborde).
// Elle juge la forme, pas l'ordre ni le sens des traits. De mémoire, sans modèle sous le doigt, le dessin est d'abord ramené à la taille et au centre de la lettre.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./quizCore.js'));
    else root.ScribeGameCore = factory(root.QuizCore);
}(typeof self !== 'undefined' ? self : this, function (Quiz) {
    'use strict';

    var ROUNDS = 8;              // lettres par partie
    var SIZE = 64;               // côté des masques
    var LEVELS = ['model', 'faint', 'memory'];
    var NEAR = 3;                // distance (en cases) à laquelle une case de la lettre compte comme couverte
    var SPILL = 3;               // distance à laquelle le trait compte comme posé sur la lettre
    var COVER_MIN = 0.85;    // réglés sur les cinq écritures : un tracé au milieu de la lettre passe,
    var PRECISION_MIN = 0.9; // celui d'une autre lettre est refusé environ quatre fois sur cinq

    function letters(rng, rounds, pool) { return Quiz.shuffle(pool, rng).slice(0, rounds || ROUNDS); }

    function box(mask, size) {
        var x0 = size, y0 = size, x1 = -1, y1 = -1;
        for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (mask[y * size + x]) {
            x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
        }
        return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }

    // Le dessin `drawn` agrandi ou réduit (sans le déformer) et centré comme la lettre `model`.
    function fit(model, drawn, size) {
        var m = box(model, size), d = box(drawn, size);
        if (!m || !d) return drawn;
        var scale = Math.max(m.w, m.h) / Math.max(d.w, d.h);
        var out = new Array(size * size).fill(false);
        for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
            var sx = Math.floor(d.x + d.w / 2 + (x + 0.5 - (m.x + m.w / 2)) / scale);
            var sy = Math.floor(d.y + d.h / 2 + (y + 0.5 - (m.y + m.h / 2)) / scale);
            if (sx >= 0 && sy >= 0 && sx < size && sy < size) out[y * size + x] = !!drawn[sy * size + sx];
        }
        return out;
    }

    // Toutes les cases à moins de `r` d'une case du masque.
    function grow(mask, size, r) {
        var out = new Array(size * size).fill(false);
        for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (mask[y * size + x]) {
            for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
                var nx = x + dx, ny = y + dy;
                if (dx * dx + dy * dy <= r * r && nx >= 0 && ny >= 0 && nx < size && ny < size) out[ny * size + nx] = true;
            }
        }
        return out;
    }

    function share(mask, within) {
        var total = 0, inside = 0;
        for (var i = 0; i < mask.length; i++) if (mask[i]) { total++; if (within[i]) inside++; }
        return total ? inside / total : 0;
    }

    // { cover, precision, mark (0 à 100), passed, fault : '' | 'empty' | 'missing' | 'spill' }.
    function compare(model, drawn, options) {
        var o = options || {}, size = o.size || SIZE;
        var trait = o.fit ? fit(model, drawn, size) : drawn;
        var cover = share(model, grow(trait, size, o.near || NEAR));
        var precision = share(trait, grow(model, size, o.spill || SPILL));
        var passed = cover >= (o.coverMin || COVER_MIN) && precision >= (o.precisionMin || PRECISION_MIN);
        var empty = !box(drawn, size);
        return { cover: cover, precision: precision, mark: Math.round(50 * (cover + precision)), passed: passed, fault: passed ? '' : empty ? 'empty' : cover < COVER_MIN ? 'missing' : 'spill' };
    }

    // options : { pool (les lettres), rng, rounds, level }.
    function createGame(options) {
        var o = options || {};
        return { level: LEVELS.indexOf(o.level) >= 0 ? o.level : 'model', letters: letters(o.rng, o.rounds, o.pool), index: 0, tries: 0, done: false, over: false, score: 0, found: 0, results: [] };
    }

    function current(g) { return g.over ? null : g.letters[g.index]; }

    // Le tracé est noté. Réussi du premier coup : la note entière ; après un essai manqué : la moitié. Manqué : on peut réessayer.
    function submit(g, result) {
        if (g.over || g.done) return [];
        if (!result.passed) { g.tries += 1; return ['again']; }
        var points = g.tries ? Math.round(result.mark / 2) : result.mark;
        g.score += points;
        if (!g.tries) g.found += 1;
        g.results.push({ letter: g.letters[g.index], right: !g.tries, mark: result.mark });
        g.done = true;
        return ['good'];
    }

    // La lettre suivante ; une lettre passée sans réussite est comptée manquée.
    function next(g) {
        if (g.over) return [];
        if (!g.done) g.results.push({ letter: g.letters[g.index], right: false, mark: 0 });
        g.index += 1;
        g.tries = 0;
        g.done = false;
        if (g.index >= g.letters.length) { g.over = true; return ['over']; }
        return ['next'];
    }

    return { ROUNDS: ROUNDS, SIZE: SIZE, LEVELS: LEVELS, compare: compare, createGame: createGame, current: current, submit: submit, next: next };
}));
