// =========================================================================
// === LA LECTURE DE LA TORAH EN SEMAINE : QUELLES MONTÉES LIT-ON AUJOURD'HUI ? (calculs purs, sans DOM) ===
// =========================================================================
// Données : data/torah/weekday.json (scripts/build_weekday_readings.py, d'après Hebcal) : les trois montées du lundi et du jeudi pour
// chaque paracha, et les lectures des jours particuliers (Roch 'Hodech, jeûne public, Pourim, 9 Av). Le lundi et le jeudi, on lit le début
// de la paracha du Chabbat qui vient (ou de la prochaine paracha lue, si ce Chabbat est une fête). Hanouka et 'Hol hamoèd ont leurs propres
// lectures : celles de Hanouka sont dans data/torah/special-readings.json (les offrandes des Nessiim, un jour après l'autre) ; celles de Yom Tov dans data/torah/yom-tov.json (scripts/build_yom_tov.mjs) ; celles du Chabbat Hanouka dans data/torah/shabbat-hanouka.json (scripts/build_shabbat_hanouka.mjs) ; celles de 'Hol hamoèd de Souccot et de Pessah, dans data/torah/chol-hamoed.json (scripts/build_chol_hamoed.mjs : selon le jour de la semaine où la fête commence, Israël ou diaspora). Contenu halakhique : **à relire**. Testé dans tests/torahReadingCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./siddurCore.js'), require('./sedraCore.js'), require('./calendarYearCore.js'));
    else root.TorahReadingCore = factory(root.SiddurCore, root.SedraCore, root.CalendarYearCore);
}(typeof self !== 'undefined' ? self : this, function (S, Sedra, CY) {
    'use strict';

    // La paracha du prochain Chabbat ordinaire à partir du jour `fixed` (les Chabbats de fête n'en ont pas) : son indice, ou null.
    // Après Haazinou et jusqu'à Sim'hat Torah, c'est Vézot haBérakha (53), lue à la fête et que le calendrier des Chabbats ne donne pas.
    function nextParasha(fixed, israel) {
        var shabbat = fixed + ((6 - S.contextFor(fixed, israel).weekday + 7) % 7);
        for (var k = 0; k < 5; k++) {
            var p = Sedra.parashaOfShabbat(shabbat + 7 * k, israel);
            if (!p || !p.length) continue;
            var h = S.contextFor(fixed, israel).hebrew;
            return p[0] === 0 && h.month === 'Tishri' && h.day < (israel ? 22 : 23) ? 53 : p[0];
        }
        return null;
    }

    // Le jour de Hanouka (1 = le 25 Kislev … 8), d'après le contexte du jour.
    function hanukkahDay(ctx) {
        return ctx.fixed - CY.hebrewToFixed(ctx.hebrew.year, 'Kislev', 25) + 1;
    }

    // L'occasion de data/torah/special-readings.json pour un jour de Hanouka : « hanouca-N », et « hanouca-7-rh » le 7e jour s'il est Roch 'Hodech (Kislev de 30 jours).
    function hanukkahItemId(reading) {
        return reading.day === 7 && reading.rc ? 'hanouca-7-rh' : 'hanouca-' + reading.day;
    }

    // Un jour de 'Hol HaMoèd : la fête, le lieu, le jour de la semaine du 15 et le jour du mois (la clé de data/torah/chol-hamoed.json).
    function chmReading(ctx, israel) {
        return { kind: 'cholHamoed', festival: ctx.hebrew.month === 'Nisan' ? 'pesach' : 'sukkot', israel: !!israel, shabbat: !!ctx.flags.shabbat, dow15: ((ctx.weekday - (ctx.hebrew.day - 15)) % 7 + 7) % 7, day: ctx.hebrew.day };
    }

    // La lecture du jour hébraïque `fixed` : { kind, parasha?, special? }. kind : 'parasha' (lundi, jeudi), 'rc', 'fast', 'purim', 'tishaBav'
    // (lectures de la Torah du matin), 'hanukkah' (avec `day` : 1 à 8, et `rc` : Roch 'Hodech Tévet ce jour-là ; `shabbat` : vrai le Chabbat Hanouka, avec `parasha`), 'cholHamoed' (avec `festival` : 'sukkot' ou 'pesach', `israel`, `dow15` : le jour de la semaine du 15 (0 = dimanche), `day` : le jour du mois hébraïque, `shabbat` : vrai le Chabbat 'Hol HaMoèd, avec sept montées et le maftir) ou 'none'.
    // opts : { jerusalem } (SiddurCore.contextFor) : à Jérusalem, la lecture de Pourim le 15 Adar.
    function readingFor(fixed, israel, opts) {
        var ctx = S.contextFor(fixed, israel, opts), f = ctx.flags;
        if (f.shabbat && f.ch) return chmReading(ctx, israel);   // Chabbat 'Hol HaMoèd : sept montées, puis le maftir
        if (f.shabbat && f.hanukkah) {                            // Chabbat Hanouka : la paracha, puis les Nessiim du jour dans un second Séfer Torah
            var sp = Sedra.parashaOfShabbat(fixed, israel);
            return { kind: 'hanukkah', shabbat: true, day: hanukkahDay(ctx), rc: !!f.rc, parasha: sp && sp.length ? sp[0] : null };
        }
        if (f.yomTov) {                                           // Pessah, Chavouot, Souccot, Chémini Atséret, Sim'hat Torah (ni Roch Hachana ni Yom Kippour : leur lecture n'est pas dans l'application)
            var hm = ctx.hebrew.month, hd = ctx.hebrew.day;
            var fest = (hm === 'Tishri' && (hd === 15 || hd === 16 || hd === 22 || hd === 23)) || (hm === 'Nisan' && (hd === 15 || hd === 16 || hd === 21 || hd === 22)) || (hm === 'Sivan' && (hd === 6 || hd === 7));
            return fest ? { kind: 'yomTov', month: hm, day: hd, israel: !!israel, shabbat: !!f.shabbat } : { kind: 'none' };
        }
        if (f.shabbat) return { kind: 'none' };
        if (f.hanukkah) return { kind: 'hanukkah', day: hanukkahDay(ctx), rc: !!f.rc };
        if (f.ch || f.hoshanaRabba) return chmReading(ctx, israel);
        if (f.tishaBav) return { kind: 'tishaBav' };
        if (f.fastPublic) return { kind: 'fast' };
        if (f.purim) return { kind: 'purim' };
        if (f.rc) return { kind: 'rc' };
        if (ctx.weekday === 1 || ctx.weekday === 4) { var p = nextParasha(fixed, israel); return p === null ? { kind: 'none' } : { kind: 'parasha', parasha: p }; }
        return { kind: 'none' };
    }

    // La lecture du Chabbat matin du jour `fixed` (un samedi) : une fête, 'Hol HaMoèd ou Hanouka gardent la leur (readingFor) ; sinon la paracha en sept montées
    // et le maftir : { kind: 'shabbat', parashot: [indices], rc, fixed }. `special` (le maftir d'un Chabbat particulier) est ajouté par l'appelant.
    function shabbatReading(fixed, israel, opts) {
        var r = readingFor(fixed, israel, opts);
        if (r.kind !== 'none') return r;
        var list = Sedra.parashaOfShabbat(fixed, israel);
        if (!list || !list.length) return { kind: 'none' };
        return { kind: 'shabbat', shabbat: true, parashot: list, parasha: list[0], rc: !!S.contextFor(fixed, israel, opts).flags.rc };
    }

    // Minha du Chabbat `fixed` : trois montées du début de la paracha suivante.
    function minhaReading(fixed, israel) {
        var p = nextParasha(fixed + 1, israel);
        return p === null ? { kind: 'none' } : { kind: 'shabbatMinha', parasha: p };
    }

    // Le Chabbat qui vient à partir de `fixed` (inclus) n'a pas de paracha quand c'est une fête : ce qu'on y lit à la place. null si ce Chabbat a sa paracha, sinon
    // { fixed, feast: 'pessah' | 'chavouot' | 'souccot' | 'chemini' | 'simhat' | 'roshhachana' | 'kippour', reading } ; reading.kind : 'yomTov', 'cholHamoed',
    // ou 'none' (Roch Hachana et Yom Kippour : leur lecture n'est pas dans l'application).
    function festivalShabbat(fixed, israel, opts) {
        var sat = fixed + ((6 - S.contextFor(fixed, israel, opts).weekday + 7) % 7);
        var list = Sedra.parashaOfShabbat(sat, israel);
        if (list && list.length) return null;
        var h = S.contextFor(sat, israel, opts).hebrew, m = h.month, d = h.day, feast = null;
        if (m === 'Nisan' && d >= 15 && d <= 22) feast = 'pessah';
        else if (m === 'Sivan' && (d === 6 || d === 7)) feast = 'chavouot';
        else if (m === 'Tishri') feast = d <= 2 ? 'roshhachana' : d === 10 ? 'kippour' : d >= 15 && d <= 21 ? 'souccot' : d === 22 ? 'chemini' : d === 23 ? 'simhat' : null;
        return feast ? { fixed: sat, feast: feast, reading: readingFor(sat, israel, opts) } : null;
    }

    // Les passages d'une liste de montées, les montées qui se suivent réunies : [[livre, c1, v1, c2, v2]].
    function passages(list) {
        var out = [];
        list.forEach(function (a) {
            var p = out[out.length - 1];
            if (p && p[0] === a.book && ((a.c1 === p[3] && a.v1 <= p[4] + 1 && a.v1 >= p[2] * (p[1] === p[3] ? 1 : 0)) || (a.c1 === p[3] + 1 && a.v1 === 1))) {
                if (a.c2 > p[3] || a.v2 > p[4]) { p[3] = a.c2; p[4] = a.v2; }
            } else out.push([a.book, a.c1, a.v1, a.c2, a.v2]);
        });
        return out;
    }

    // La prochaine lecture à partir du jour `fixed` (inclus) : { fixed, reading }, dans les sept jours.
    function nextReading(fixed, israel, opts) {
        for (var d = 0; d < 8; d++) { var r = readingFor(fixed + d, israel, opts); if (r.kind !== 'none') return { fixed: fixed + d, reading: r }; }
        return null;
    }

    // Les montées : [{ book, c1, v1, c2, v2 }] ; null si la lecture n'est pas dans les données. `extra` : { special: data/torah/special-readings.json (Hanouka),
    // cholHamoed: data/torah/chol-hamoed.json ('Hol HaMoèd), shabbatHanukkah: data/torah/shabbat-hanouka.json (Chabbat Hanouka : sept montées de la paracha, puis le maftir),
    // yomTov: data/torah/yom-tov.json (Pessah, Chavouot, Souccot, Chémini Atséret, Sim'hat Torah : les montées, puis le maftir marqué `maftir`) }. Le livre peut changer d'une montée à l'autre (Pessah : trois montées de l'Exode, la quatrième dans le second Séfer Torah, en Nombres).
    // Quand Roch 'Hodech tombe un jour de Hanouka (6e jour, et 7e si Kislev a 30 jours), la liste donne d'abord les trois montées de Roch 'Hodech, puis, dans le second Séfer Torah, les Nessiim du jour (4e montée).
    function aliyot(reading, data, extra) {
        var special = extra && extra.special;
        if (reading.kind === 'cholHamoed') {
            var chm = extra && extra.cholHamoed ? extra.cholHamoed[reading.festival] : null;
            var days = chm ? chm[reading.israel ? 'israel' : 'diaspora'][reading.dow15] : null;
            var list = days ? days[reading.day] : null;
            return list ? list.map(function (r) { return { book: r[0], c1: r[1], v1: r[2], c2: r[3], v2: r[4] }; }) : null;
        }
        if (reading.kind === 'yomTov') {
            var yt = extra && extra.yomTov ? extra.yomTov.days[[reading.month, reading.day, reading.israel ? 'il' : 'di', reading.shabbat ? 's' : 'w'].join('|')] : null;
            return yt ? yt.map(function (r) { return { book: r[0], c1: r[1], v1: r[2], c2: r[3], v2: r[4], maftir: r[5] === 1 }; }) : null;
        }
        if (reading.kind === 'hanukkah' && reading.shabbat) {
            var sh = extra && extra.shabbatHanukkah ? extra.shabbatHanukkah.days[reading.day + '|' + (reading.rc ? 'rc' : '-')] : null;
            return sh ? sh.map(function (r) { return { book: r[0], c1: r[1], v1: r[2], c2: r[3], v2: r[4] }; }) : null;
        }
        if (reading.kind === 'hanukkah') {
            var item = special && special.items ? special.items.filter(function (it) { return it.id === hanukkahItemId(reading); })[0] : null;
            if (!item || !item.torah) return null;
            var out = [];
            item.torah.forEach(function (b) {
                // Une reprise (`rep`) est une montée de plus : à Hanouca (jours 2 à 7), la 3e montée reprend les deux premières réunies.
                b.a.concat(b.rep ? [b.rep] : []).forEach(function (r) { out.push({ book: r[0], c1: r[1], v1: r[2], c2: r[3], v2: r[4] }); });
            });
            return out.length ? out : null;
        }
        if (reading.kind === 'shabbat') return shabbatAliyot(reading, extra);
        var src = reading.kind === 'parasha' || reading.kind === 'shabbatMinha' ? data.parashot[reading.parasha] : data.special[reading.kind];
        if (!src) return null;
        return src.a.map(function (r) { return { book: src.book, c1: r[0], v1: r[1], c2: r[2], v2: r[3] }; });
    }

    // Les sept montées et le maftir du Chabbat. extra : { shabbat: data/torah/shabbat.json, parashot: data/torah/parashot.json, special: special-readings.json }.
    // `reading.special` ('chekalim', 'zakhor', 'para', 'hahodech', 'rh' ou null) change le maftir (second Séfer Torah). Chékalim ou Ha'hodech un Chabbat
    // Roch 'Hodech : six montées dans la paracha, la septième au passage de Roch 'Hodech (Nombres 28:9-15).
    function shabbatAliyot(reading, extra) {
        var data = extra && extra.shabbat, list = reading.parashot;
        var ranges = data && (list.length > 1 ? data.doubles[list[0]] : data.parashot[list[0]]);
        var p = ranges && extra.parashot && extra.parashot.parashot[list[0]];
        if (!p) return null;
        var out = ranges.map(function (r) { return { book: p.book, c1: r[0], v1: r[1], c2: r[2], v2: r[3] }; });
        out[7].maftir = true;
        var id = reading.special && (reading.special === 'rh' ? 'chabbat-rh' : reading.special);
        if (!id) return out;
        var find = function (x) { return ((extra.special && extra.special.items) || []).filter(function (it) { return it.id === x; })[0]; };
        var item = find(id);
        if (!item || !item.maftir) return null;
        var m = item.maftir[0].r;
        out[7] = { book: m[0], c1: m[1], v1: m[2], c2: m[3], v2: m[4], maftir: true };
        if (reading.rc && (id === 'chekalim' || id === 'hahodech')) {
            var rc = find('chabbat-rh').maftir[0].r, six = out[5], seven = out[6];
            out.splice(5, 2, { book: six.book, c1: six.c1, v1: six.v1, c2: seven.c2, v2: seven.v2 }, { book: rc[0], c1: rc[1], v1: rc[2], c2: rc[3], v2: rc[4] });
        }
        return out;
    }

    return { shabbatReading: shabbatReading, minhaReading: minhaReading, readingFor: readingFor, festivalShabbat: festivalShabbat, passages: passages, nextReading: nextReading, nextParasha: nextParasha, aliyot: aliyot, hanukkahItemId: hanukkahItemId };
}));
