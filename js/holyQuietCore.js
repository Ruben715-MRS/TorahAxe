// =========================================================================
// === AUCUN RAPPEL PENDANT CHABBAT ET LES FÊTES (calculs purs, sans DOM) ===
// =========================================================================
// Filtre appliqué par js/notifications.js à tous les rappels, de l'allumage des bougies du premier jour saint à la sortie (havdala) du dernier ; un Chabbat
// collé à une fête ne fait qu'une période. Seul le réveil de Chabbat (js/wakeAlarmCore.js), demandé exprès, n'y passe pas.
// Un rappel qui tomberait dedans est, selon le cas :
//  - reporté à la sortie : ce qui appartient au soir qui suit (Omer, Hanouka, Lévana, Roch 'Hodech, hilloula, kaddich, veille d'une date personnelle) ;
//  - avancé avant l'entrée : une date personnelle qui tombe pendant la période (la bougie s'allume avant), les téfilines et une veille du vendredi ;
//  - supprimé : tout le reste (horaires personnalisés, rappels du matin, citations…).
// Sans lieu choisi (les citations n'en demandent pas), la période est prise large : de 15 h la veille à 23 h le dernier jour, à l'heure de l'appareil.
// Testé dans tests/holyQuietCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./zmanimCore.js'), require('./siddurCore.js'));
    else root.HolyQuietCore = factory(root.CalendarYearCore, root.ZmanimCore, root.SiddurCore);
}(typeof self !== 'undefined' ? self : this, function (CY, Z, S) {
    'use strict';

    var MIN = 60000;
    var DATE_LEAD = 60 * MIN;        // une date personnelle : une heure avant l'allumage
    var OTHER_LEAD = 15 * MIN;

    // env : { place (ou null), opts (opinions des horaires), israel (booléen ou undefined : le lieu décide) }.
    function create(env) {
        var place = env.place || null;
        var israel = typeof env.israel === 'boolean' ? env.israel : !!(place && Z.inIsrael(place));

        function isHoly(fixed) {
            var f = S.contextFor(fixed, israel).flags;
            return !!(f.shabbat || f.yomTov);
        }

        function civilFixed(at) {
            if (place) { var c = Z.civilDateOf(place.tz, at); return CY.gregorianToFixed(c.year, c.month, c.day); }
            var d = new Date(at);
            return CY.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate());
        }

        // L'instant d'un bord de période le jour fixe `fixed` : l'horaire `key` du lieu, ou à défaut l'heure `hour` de l'appareil.
        function edge(fixed, key, hour) {
            var c = CY.fixedToGregorian(fixed);
            if (place) {
                var t = Z.rounded(Z.zmanim(place, c.year, c.month, c.day, env.opts), key);
                if (t !== null) return t;
            }
            return new Date(c.year, c.month - 1, c.day, hour, 0, 0).getTime();
        }

        // La période qui contient l'instant `at` (bornes exclues : le rappel « à l'heure de l'allumage » sonne encore), ou null.
        // { start, end, first, last } : `first` et `last` sont les jours saints (jours fixes).
        function periodAt(at) {
            var day = civilFixed(at);
            var near = [day, day + 1, day - 1];
            for (var i = 0; i < near.length; i++) {
                if (!isHoly(near[i])) continue;
                var first = near[i], last = near[i];
                while (isHoly(first - 1)) first--;
                while (isHoly(last + 1)) last++;
                var start = edge(first - 1, 'candles', 15), end = edge(last, 'havdalah', 23);
                if (at > start && at < end) return { start: start, end: end, first: first, last: last };
            }
            return null;
        }

        // L'instant à partir duquel calculer les rappels : pendant une période, son début, pour ne pas perdre ceux qui sont reportés à la sortie.
        function planFrom(now) {
            var p = periodAt(now);
            return p ? p.start : now;
        }

        // Le rappel tel qu'il doit être programmé (le même, ou une copie déplacée), ou null.
        function adjust(item, now) {
            var p = periodAt(item.at);
            var out = item;
            if (p) {
                var at = null, early = false;
                var day = civilFixed(item.at);
                var kind = item.kind, when = item.when;
                if (kind === 'personal' && when !== 'kaddish') {
                    if (item.day > p.last) at = p.end;
                    else { at = p.start - DATE_LEAD; early = true; }
                } else if (day === p.last && (kind === 'hanouka' || kind === 'levana' || kind === 'hilloula' || kind === 'kaddish' ||
                    (kind === 'omer' && when !== 'morning') || (kind === 'roshChodesh' && when !== 'morning'))) {
                    at = p.end;
                } else if (day < p.first && (kind === 'tefilin' || kind === 'hilloula' || (kind === 'roshChodesh' && when !== 'morning'))) {
                    at = p.start - OTHER_LEAD;
                }
                if (at === null) return null;
                out = Object.assign({}, item, { at: at });
                if (early) out.early = true;
            }
            return out.at > now ? out : null;
        }

        // Toute une liste, triée ; la veille et le matin d'une même date, avancés au même instant, ne font qu'un rappel.
        function filter(items, now) {
            var seen = {};
            return items.map(function (x) { return adjust(x, now); }).filter(function (x) {
                if (!x) return false;
                if (!x.early) return true;
                var key = x.id + '|' + x.at + '|' + (x.step || '');
                if (seen[key]) return false;
                seen[key] = true;
                return true;
            }).sort(function (a, b) { return a.at - b.at; });
        }

        return { periodAt: periodAt, planFrom: planFrom, adjust: adjust, filter: filter };
    }

    return { create: create };
}));
