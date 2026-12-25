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

    return { order: order, steps: steps, bearing: bearing, versesIn: versesIn };
}));
