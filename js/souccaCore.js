// =========================================================================
// === CONSTRUIRE SA SOUCCA : LE CHANTIER, LA VÉRIFICATION, LES CAS FRÉQUENTS ===
// =========================================================================
// Pur : testable sous `npm test`. L'écran : js/app/soucca.js ; les textes : ui/fr.json, groupe `soucca`.
// Sources : Choul'han Aroukh, Ora'h 'Haïm 626 à 639, avec le Rema ; Peninei Halakha, Soukkot 2. Mesures retenues, toujours du côté sûr : mur d'au moins 1 m,
// toit à 9 m au plus, 70 × 70 cm au moins, moins de 22 cm de vide (trois téfa'him), décorations à moins de 30 cm du toit.
// **À relire par un rav** avant de s'y fier : les usages 'Habad et séfarades n'ont pas été vérifiés point par point.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SouccaCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var STEPS = [
        { id: 'place', art: 'emplacement', points: 3 },
        { id: 'walls', art: 'murs', points: 4 },
        { id: 'size', art: 'mesures', points: 3 },
        { id: 'roof', art: 'skhakh', points: 5 },
        { id: 'last', art: null, points: 3 }
    ];
    // Chaque question : ses réponses, et ce que chacune veut dire : 'ok' (bon), 'fix' (à corriger), 'ask' (à montrer à un rav).
    var QUESTIONS = [
        { id: 'sky', answers: { open: 'ok', tree: 'fix', roof: 'fix' } },
        { id: 'walls', answers: { three: 'ok', partial: 'ask', two: 'fix' } },
        { id: 'gap', answers: { low: 'ok', high: 'fix' } },
        { id: 'height', answers: { good: 'ok', low: 'fix', high: 'fix' } },
        { id: 'area', answers: { good: 'ok', small: 'fix' } },
        { id: 'wind', answers: { solid: 'ok', cloth: 'ok', flap: 'fix' } },
        { id: 'material', answers: { plant: 'ok', mat: 'ask', bad: 'fix', planks: 'fix' } },
        { id: 'shade', answers: { shade: 'ok', sun: 'fix' } },
        { id: 'holes', answers: { none: 'ok', hole: 'ask' } },
        { id: 'order', answers: { walls: 'ok', roof: 'ask' } },
        { id: 'old', answers: { new: 'ok', old: 'fix' } }
    ];
    var CASES = ['balcony', 'opening', 'mat', 'frame', 'cloth', 'decor', 'neighbour', 'rain'];

    // Le bilan des réponses { question: réponse } : { done, total, fix: [ids], ask: [ids], verdict: 'none' | 'fix' | 'ask' | 'partial' | 'ok' }.
    function review(answers) {
        var out = { done: 0, total: QUESTIONS.length, fix: [], ask: [], verdict: 'none' };
        QUESTIONS.forEach(function (q) {
            var v = answers ? q.answers[answers[q.id]] : null;
            if (!v) return;
            out.done++;
            if (v !== 'ok') out[v].push(q.id);
        });
        if (out.done) out.verdict = out.fix.length ? 'fix' : out.ask.length ? 'ask' : out.done < out.total ? 'partial' : 'ok';
        return out;
    }

    // La carte de l'accueil : après Kippour et jusqu'à la veille de Souccot.
    function season(month, day) { return month === 'Tishri' && day >= 11 && day <= 14; }

    return { STEPS: STEPS, QUESTIONS: QUESTIONS, CASES: CASES, review: review, season: season };
}));
