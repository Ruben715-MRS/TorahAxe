// =========================================================================
// === TOU BICHVAT : LA VEILLE, LE JOUR, LES SEPT ESPÈCES ===
// =========================================================================
// Pour la carte de l'accueil et l'écran de Tou Bichvat (js/app/tou-bichvat.js). Pur : testable sous `npm test`.
//  - la veille (jour civil du 14 Chevat) : la fête commence ce soir (beaucoup font le séder des fruits le soir) ;
//  - le jour (15 Chevat).
// Les sept espèces de la terre d'Israël (Deutéronome 8:8), à cocher quand on les a goûtées.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'));
    else root.TouBichvatCore = factory(root.HebrewCalendarCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    // Dans l'ordre du verset. `bless` : la bénédiction d'avant (ce qu'on en mange d'ordinaire) ; `after` : celle d'après.
    var SPECIES = [
        { id: 'ble', he: 'חִטָּה', bless: 'mezonot', after: 'mihya' },
        { id: 'orge', he: 'שְׂעוֹרָה', bless: 'mezonot', after: 'mihya' },
        { id: 'vigne', he: 'גֶּפֶן', bless: 'ets', after: 'ets' },
        { id: 'figue', he: 'תְּאֵנָה', bless: 'ets', after: 'ets' },
        { id: 'grenade', he: 'רִמּוֹן', bless: 'ets', after: 'ets' },
        { id: 'olive', he: 'זֵית שֶׁמֶן', bless: 'ets', after: 'ets' },
        { id: 'datte', he: 'דְּבָשׁ (תְּמָרִים)', bless: 'ets', after: 'ets' }
    ];
    var IDS = SPECIES.map(function (s) { return s.id; });

    // o : { fixed (jour civil), israel } → null, ou { phase: 'eve' | 'day', fixed (le 15 Chevat), year }.
    function state(o) {
        var h = C.hebrewFromFixed(o.fixed + 1);
        var all = C.feastsOf(h.year, o.israel), f = null;
        for (var i = 0; i < all.length; i++) if (all[i].id === 'tubichvat') f = all[i];
        if (!f) return null;
        var year = C.hebrewFromFixed(f.fixed).year;
        if (o.fixed === f.fixed) return { phase: 'day', fixed: f.fixed, year: year };
        if (o.fixed === f.fixed - 1) return { phase: 'eve', fixed: f.fixed, year: year };
        return null;
    }

    // Les coches gardées sur l'appareil : { year, done: { id: true } } ; celles d'une autre année ne comptent plus.
    function doneOf(saved, year) {
        var out = {};
        if (!saved || saved.year !== year || !saved.done) return out;
        IDS.forEach(function (id) { if (saved.done[id]) out[id] = true; });
        return out;
    }

    function progress(done) {
        var n = IDS.filter(function (id) { return done[id]; }).length;
        return { n: n, total: IDS.length, ratio: n / IDS.length };
    }

    return { SPECIES: SPECIES, state: state, doneOf: doneOf, progress: progress };
}));
