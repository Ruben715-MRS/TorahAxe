// =========================================================================
// === RÉVEIL DE CHABBAT ET DE YOM TOV : LE CALCUL (pur) ===
// =========================================================================
// Deux réveils au plus par jour de Chabbat ou de fête : avant Chaharit (heure fixe) et avant Min'ha (heure fixe, ou tant de minutes avant la chkia).
// Chacun sonne puis S'ARRÊTE SEUL : ces jours-là, personne ne touche au téléphone.
//  - iPhone : une à trois notifications « urgentes », une par minute, avec un son de 29 s au plus (airs : js/wakeTunesCore.js). Pas AlarmKit : son alarme
//    sonne en boucle tant qu'on ne l'arrête pas (essai du 22/12/2026, docs/reveil-chabbat.md) ;
//  - Android : une vraie alarme (android/…/WakeAlarmPlugin.java), de 30 s à 2 min.
// La veille, une heure avant l'allumage, une notification donne les heures prévues et rappelle quoi vérifier : après, il sera trop tard.
// La programmation est dans js/notifications.js, l'écran dans js/app/wake-alarm.js. Testé dans tests/wakeAlarmCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./calendarYearCore.js'), require('./zmanimCore.js'), require('./siddurCore.js'), require('./wakeTunesCore.js'));
    else root.WakeAlarmCore = factory(root.CalendarYearCore, root.ZmanimCore, root.SiddurCore, root.WakeTunesCore);
}(typeof self !== 'undefined' ? self : this, function (CY, Z, S, T) {
    'use strict';

    var MIN = 60000, DAY = 86400000;
    var KEY = 'torahaxe_wake_alarm_v1';
    var BEFORE = [30, 45, 60, 90, 120];        // minutes avant la chkia, pour Min'ha
    var MAX_RINGS = 3;
    var ANDROID_SECONDS = [30, 60, 120];       // la durée d'une sonnerie Android, pour 1, 2 ou 3
    var RING_GAP = MIN;                        // iPhone : de début à début (29 s de son, 31 s de silence)
    var MAX_ALARMS = 8;                        // une fête de deux jours collée à Chabbat (6), puis le Chabbat suivant (2) ; 24 des 64 notifications d'iOS au plus
    var HORIZON_DAYS = 14;                     // deux Chabbat d'avance, si l'app n'est pas rouverte d'une semaine à l'autre
    var CHECK_BEFORE_CANDLES = 60;

    function validTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

    function defaults() {
        return { on: false, chaharit: { on: true, time: '08:00' }, minha: { on: true, mode: 'shkia', time: '16:30', before: 60 }, tune: 'reveil', rings: 3, check: true };
    }

    // Des réglages sûrs, quoi qu'on ait enregistré.
    function normalize(raw) {
        var out = defaults();
        if (!raw || typeof raw !== 'object') return out;
        out.on = raw.on === true;
        var c = raw.chaharit, m = raw.minha;
        if (c && typeof c === 'object') {
            out.chaharit.on = c.on !== false;
            if (validTime(c.time)) out.chaharit.time = c.time;
        }
        if (m && typeof m === 'object') {
            out.minha.on = m.on !== false;
            out.minha.mode = m.mode === 'time' ? 'time' : 'shkia';
            if (validTime(m.time)) out.minha.time = m.time;
            if (BEFORE.indexOf(m.before) !== -1) out.minha.before = m.before;
        }
        if (Number.isInteger(raw.rings) && raw.rings >= 1 && raw.rings <= MAX_RINGS) out.rings = raw.rings;
        if (raw.tune === T.VARY || T.IDS.indexOf(raw.tune) !== -1) out.tune = raw.tune;
        out.check = raw.check !== false;
        return out;
    }

    function addDays(date, n) {
        var d = new Date(Date.UTC(date.year, date.month - 1, date.day) + n * DAY);
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    }

    // { alarms: [{ at, kind: 'chaharit' | 'minha', day, sound }], checks: [{ at, alarms }] }, à partir de `fromMs`. `day` numérote les jours civils du lieu ; `sound` : le fichier de l'air, sans extension.
    // Un jour dont l'heure est déjà passée n'est pas compté ; au plus MAX_ALARMS réveils, les plus proches, jamais une partie d'un réveil.
    function plan(raw, place, zmanimOpts, fromMs, israelOpt) {
        var s = normalize(raw);
        if (!s.on || !place || (!s.chaharit.on && !s.minha.on)) return { alarms: [], checks: [] };
        var israel = typeof israelOpt === 'boolean' ? israelOpt : Z.inIsrael(place);
        var today = Z.civilDateOf(place.tz, fromMs);
        var alarms = [], checks = [];
        var dayOf = function (i) {
            var d = addDays(today, i);
            var fixed = CY.gregorianToFixed(d.year, d.month, d.day);
            var f = S.contextFor(fixed, israel).flags;
            return { date: d, fixed: fixed, holy: !!(f.shabbat || f.yomTov) };
        };
        // localToUtc ne prend que des heures entières : les minutes s'ajoutent ensuite.
        var clock = function (d, time) { return Z.localToUtc(place.tz, d.year, d.month, d.day, Number(time.slice(0, 2))) + Number(time.slice(3)) * MIN; };
        var days = [];
        for (var i = 0; i <= HORIZON_DAYS; i++) days.push(dayOf(i));
        days.forEach(function (d) {
            if (!d.holy) return;
            if (s.chaharit.on) alarms.push({ at: clock(d.date, s.chaharit.time), kind: 'chaharit', day: d.fixed });
            if (s.minha.on) {
                var at = null;
                if (s.minha.mode === 'time') at = clock(d.date, s.minha.time);
                else {
                    var shkia = Z.rounded(Z.zmanim(place, d.date.year, d.date.month, d.date.day, zmanimOpts), 'shkia');
                    if (shkia !== null) at = shkia - s.minha.before * MIN;
                }
                if (at !== null) alarms.push({ at: at, kind: 'minha', day: d.fixed });
            }
        });
        alarms = alarms.filter(function (a) { return a.at > fromMs; }).sort(function (a, b) { return a.at - b.at; }).slice(0, MAX_ALARMS);
        alarms.forEach(function (a) { a.tune = T.pick(s.tune, a.day, a.kind); a.sound = T.file(a.tune); });
        // La vérification : la veille du premier jour d'une série (Yom Tov de deux jours, fête collée à Chabbat), pour toute la série.
        if (s.check) {
            days.forEach(function (d, i) {
                if (d.holy || !days[i + 1] || !days[i + 1].holy) return;
                var last = i + 1;
                while (days[last + 1] && days[last + 1].holy) last++;
                var mine = alarms.filter(function (a) { return a.day >= days[i + 1].fixed && a.day <= days[last].fixed; });
                var candles = Z.rounded(Z.zmanim(place, d.date.year, d.date.month, d.date.day, zmanimOpts), 'candles');
                if (!mine.length || candles === null) return;
                var at = candles - CHECK_BEFORE_CANDLES * MIN;
                if (at > fromMs) checks.push({ at: at, alarms: mine });
            });
        }
        return { alarms: alarms, checks: checks };
    }

    // Les heures prévues, en clair : « sam. 08:00, 16:10 ; dim. 08:00 ».
    function hours(alarms, place, locale) {
        var out = [], day = null;
        alarms.forEach(function (a) {
            var time = Z.formatTime(a.at, place.tz, locale);
            if (a.day === day) { out[out.length - 1] += ', ' + time; return; }
            day = a.day;
            out.push(new Intl.DateTimeFormat(locale || 'fr', { timeZone: place.tz, weekday: 'short' }).format(new Date(a.at)) + ' ' + time);
        });
        return out.join(' ; ');
    }

    // Les notifications de l'iPhone pour ces réveils : [{ at, kind, n, sound }], une par sonnerie.
    function rings(alarms, count) {
        var out = [];
        alarms.forEach(function (a) { for (var n = 0; n < count; n++) out.push({ at: a.at + n * RING_GAP, kind: a.kind, n: n + 1, sound: a.sound }); });
        return out;
    }

    return {
        KEY: KEY, BEFORE: BEFORE, MAX_RINGS: MAX_RINGS, MAX_ALARMS: MAX_ALARMS, ANDROID_SECONDS: ANDROID_SECONDS,
        validTime: validTime, defaults: defaults, normalize: normalize, plan: plan, hours: hours, rings: rings
    };
}));
