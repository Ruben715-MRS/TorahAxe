// =========================================================================
// === LE LOULAV : L'ORDRE DES DIRECTIONS ET LES MOTS DU HALLEL ===
// =========================================================================
// Pur : testable sous `npm test`. Pour le guide du loulav (js/app/loulav.js) et les repères dans le Hallel du Siddour.
// Les directions sont données par rapport à celui qui prie ('front' devant, 'right' à droite, 'back' derrière, 'left' à gauche, 'up', 'down').
// Face à l'est, la droite est le sud.
//  - ashkénaze (Choul'han Aroukh, Ora'h 'Haïm 651 ; Rema) : est, sud, ouest, nord, haut, bas ;
//  - séfarade et 'Habad (Arizal) : sud, nord, est, haut, bas, ouest.
// Dans « Hodou laChem ki tov ki léolam 'hasdo » : un mot, une direction (pas de mouvement sur le Nom). Dans « Ana Hachem hochia na » : trois mots,
// deux directions chacun (Michna Beroura 651:37). Sources : Peninei Halakha, Soukkot 4 ; chabad.org. **À relire par un rav.**
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.LoulavCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var ARI = ['right', 'left', 'front', 'up', 'down', 'back'];
    var ORDER = { ashkenaze: ['front', 'right', 'back', 'left', 'up', 'down'], sefarade: ARI, habad: ARI };
    var ANGLE = { front: 0, right: 90, back: 180, left: 270, up: null, down: null };
    var WORDS = {
        hodu: ['הוֹדוּ', 'כִּי', 'טוֹב', 'כִּי', 'לְעוֹלָם', 'חַסְדּוֹ'],
        ana: ['אָנָּא', 'הוֹשִׁיעָה', 'נָּא']
    };

    // Le verset entier, mot à mot : `word` est le rang du mot balancé dans WORDS, null pour le Nom (on le dit sans mouvement).
    var NAMES = { habad: ['לַייָ', 'יְיָ'], other: ['לַיהֹוָה', 'יְהֹוָה'] };
    function verseTokens(verse, rite) {
        var name = NAMES[rite === 'habad' ? 'habad' : 'other'], w = WORDS[verse];
        var at = function (i) { return { he: w[i], word: i }; };
        if (verse === 'hodu') return [at(0), { he: name[0], word: null }].concat([1, 2, 3, 4, 5].map(at));
        return [at(0), { he: name[1], word: null }, at(1), at(2)];
    }

    // Les gestes d'un verset, dans l'ordre : [{ word, dir }] (six dans les deux versets).
    function moves(verse, rite) {
        var out = [];
        steps(verse, rite).forEach(function (s, i) { s.dirs.forEach(function (d) { out.push({ word: i, dir: d }); }); });
        return out;
    }

    function order(rite) { return (ORDER[rite] || ARI).slice(); }

    // Les mots d'un verset avec leurs directions : [{ he, dirs }].
    function steps(verse, rite) {
        var words = WORDS[verse], dirs = order(rite), per = dirs.length / words.length;
        return words.map(function (he, i) { return { he: he, dirs: dirs.slice(i * per, (i + 1) * per) }; });
    }

    // Le cap (degrés vrais) d'une direction quand on fait face à `facing` ; null pour le haut et le bas.
    function bearing(dir, facing) { return ANGLE[dir] === null ? null : (facing + ANGLE[dir]) % 360; }

    // Les versets à balancer dans un segment du Hallel (texte sans voyelles). Sans voyelles, le trait d'union (maqaf) peut disparaître (les deux mots se collent).
    function versesIn(bare) {
        var out = [];
        if (/הודו[\s־]+(ליהוה|ליי)[\s־]+כי[\s־]*טוב/.test(bare)) out.push('hodu');
        if (/אנא[\s־]+(יהוה|יי)[\s־]+הושיעה/.test(bare)) out.push('ana');
        return out;
    }

    return { order: order, steps: steps, verseTokens: verseTokens, moves: moves, bearing: bearing, versesIn: versesIn };
}));
