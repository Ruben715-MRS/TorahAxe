// =========================================================================
// === LES HILLOULOT : LE BANDEAU D'AUJOURD'HUI ET LA PAGE (règles pures, sans DOM, testées dans tests/hilloulotCore.test.js) ===
// =========================================================================
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.HilloulotCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Où le bandeau s'affiche dans « Aujourd'hui » (Réglages › Accueil et étude).
    var PLACES = ['top', 'bottom', 'hidden'];
    function place(value) { return PLACES.indexOf(value) >= 0 ? value : 'top'; }

    // Le nom court du bandeau : le surnom entre parenthèses quand c'est lui qu'on connaît (Rachi, Rambam, « le Baba Salé »),
    // sinon le nom sans la parenthèse.
    var ALIASES = ['Rachi', 'Rambam', 'Rashi'];
    var VAGUE = ["le Rav", "le Petit", "le Mé'haber", 'the Rav', 'the Younger', 'the Mechaber'];
    function shortName(fr) {
        var full = String(fr || '').trim();
        var m = /^(.*?)\s*\((.+)\)$/.exec(full);
        if (!m) return full;
        var inside = m[2].split(',')[0].trim();
        if (ALIASES.indexOf(inside) >= 0) return inside;
        var art = /^(?:le |l'|la |the )(.+)$/.exec(inside);
        if (art && VAGUE.indexOf(inside) < 0) return art[1];
        return m[1];
    }

    // « Rachi, Rambam » ou « Rachi +2 » : les `shown` premiers noms entiers, puis le nombre des autres (jamais un nom coupé).
    function bannerNames(entries, shown) {
        var names = entries.map(function (e) { return shortName(e.fr); });
        var n = Math.max(1, Math.min(shown, names.length));
        return names.slice(0, n).join(', ') + (names.length > n ? ' +' + (names.length - n) : '');
    }

    // Quel jour le bandeau annonce : après le coucher du soleil (`evening`), la nuit qui commence ; sinon le jour, ou à défaut ce soir.
    // `night` : la sortie des étoiles est passée, `today` est déjà le jour hébraïque de cette nuit et `tonight` ne commence que demain soir :
    // on ne l'annonce pas. Null quand il n'y a personne : pas de bandeau.
    function banner(today, tonight, evening, night) {
        if (night) return today.length ? { when: 'evening', entries: today } : null;
        if (evening) return tonight.length ? { when: 'evening', entries: tonight } : null;
        if (today.length) return { when: 'today', entries: today };
        return tonight.length ? { when: 'tonight', entries: tonight } : null;
    }

    // La fiche des tombeaux d'un maître : les entrées venues de ce fichier portent « kev-<id> », les autres sont reliées par `hilId`.
    function kevarimId(entry, kevarim) {
        if (!entry || !kevarim) return '';
        var id = String(entry.id);
        for (var i = 0; i < kevarim.length; i++) {
            if ('kev-' + kevarim[i].id === id || kevarim[i].hilId === id) return kevarim[i].id;
        }
        return '';
    }

    return { PLACES: PLACES, place: place, shortName: shortName, bannerNames: bannerNames, banner: banner, kevarimId: kevarimId };
}));
