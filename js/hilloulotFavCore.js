// =========================================================================
// === LES HILLOULOT FAVORITES : RAPPEL LA VEILLE AU SOIR (règles pures, sans DOM, testées dans tests/hilloulotFavCore.test.js) ===
// =========================================================================
// L'utilisateur choisit jusqu'à 10 maîtres (bouton « me rappeler » de la page des Hilloulot). Pour chacun, on programme le rappel
// du soir qui précède sa hilloula (la hilloula commence la veille au soir) : le calcul est ici, le plugin de notifications est dans js/notifications.js.
// Les dates hébraïques, le calcul des hilloulot et le nom court sont passés en paramètres : ce module ne charge rien.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.HilloulotFavCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var MAX = 10;             // dix maîtres au plus
    var REMIND_HOUR = 20;     // le rappel sonne à 20 h, la veille de la hilloula
    var HORIZON_DAYS = 366;   // on cherche la prochaine hilloula de chaque favori sur un an

    // La liste des identifiants : chaînes uniques, dix au plus. Tout le reste (une valeur absurde dans le stockage) est écarté.
    function normalize(raw) {
        var out = [];
        if (!Array.isArray(raw)) return out;
        raw.forEach(function (id) {
            var s = typeof id === 'string' ? id.slice(0, 80) : '';
            if (s && out.indexOf(s) < 0 && out.length < MAX) out.push(s);
        });
        return out;
    }

    // Ajoute (ou retire) un maître. Renvoie { list, full } : `full` est vrai si l'on voulait en ajouter un de trop.
    function toggle(list, id) {
        var ids = normalize(list);
        var at = ids.indexOf(id);
        if (at >= 0) { ids.splice(at, 1); return { list: ids, full: false }; }
        if (ids.length >= MAX) return { list: ids, full: true };
        ids.push(id);
        return { list: ids, full: false };
    }

    // Les rappels à venir : [{ at, id, fr }] triés, un par favori (sa prochaine hilloula).
    // env : { now (ms), today: { y, m, d } (le jour civil local), fixedToday (son jour fixe), hebrewFromFixed(fixe), hilloulotFor(entrées, hébreu) }.
    function plan(favIds, entries, env) {
        var ids = normalize(favIds);
        if (!ids.length || !Array.isArray(entries) || !env) return [];
        var favs = entries.filter(function (e) { return e && ids.indexOf(e.id) >= 0; });
        var seen = {};
        var out = [];
        for (var d = 0; d <= HORIZON_DAYS; d++) {
            var h = env.hebrewFromFixed(env.fixedToday + d);
            // La hilloula tombe le jour « d » : le rappel part la veille (jour d - 1) à 20 h.
            var at = new Date(env.today.y, env.today.m - 1, env.today.d + d - 1, REMIND_HOUR, 0, 0).getTime();
            if (at <= env.now) continue;
            env.hilloulotFor(favs, h).forEach(function (e) {
                if (seen[e.id]) return;
                seen[e.id] = true;
                out.push({ at: at, id: e.id, fr: e.fr });
            });
        }
        return out.sort(function (a, b) { return a.at - b.at; });
    }

    return { MAX: MAX, REMIND_HOUR: REMIND_HOUR, HORIZON_DAYS: HORIZON_DAYS, normalize: normalize, toggle: toggle, plan: plan };
}));
