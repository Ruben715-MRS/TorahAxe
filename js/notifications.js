// =========================================================================
// === RAPPELS (NOTIFICATIONS LOCALES DE L'IPHONE) ===
// =========================================================================
// Programme les rappels choisis dans Zmanim › Réglages › Rappels (bougies, Omer, Roch 'Hodesh, Birkat haLévana, horaires personnalisés).
// Le calcul est dans js/zmanimReminderCore.js (pur) ; ici, seulement le dialogue avec le plugin Capacitor @capacitor/local-notifications.
// Tout se passe SUR L'APPAREIL : rien n'est envoyé nulle part. Hors de l'app iPhone (navigateur), il n'y a pas de plugin : rien n'est programmé,
// et l'écran des réglages le dit.
// Aucun rappel ne sonne pendant Chabbat ni les fêtes (js/holyQuietCore.js), sauf le réveil de Chabbat, demandé exprès.
// iOS garde au plus 64 notifications en attente : les rappels courants couvrent les 7 prochains jours (40 au plus), les dates personnelles
// les 13 prochains mois (au moins la moitié des places libres leur est réservée s'il le faut). Tout est recalculé à chaque ouverture de
// l'app, à chaque retour au premier plan et après chaque changement de réglage, de lieu ou d'opinion.
// Les identifiants de nos notifications sont dans une plage réservée (ID_BASE…), pour n'annuler que les nôtres. Les rappels de citation (js/quoteReminderCore.js) ont la leur, juste après.
// Testé dans tests/notifications.test.js (plugin simulé).

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = { create: factory };
    else root.TorahAxeNotifications = factory({
        plugin: function () {
            var c = root.Capacitor;
            return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.LocalNotifications ? c.Plugins.LocalNotifications : null;
        },
        core: function () { return root.ZmanimReminderCore; },
        quietCore: function () { return root.HolyQuietCore; },
        settings: function () { try { return JSON.parse(root.localStorage.getItem('zmanimReminders') || 'null'); } catch (e) { return null; } },
        place: function () { try { return root.ZmanimCore.normalizePlace(JSON.parse(root.localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; } },
        opts: function () { return typeof root.zmStoredOpts === 'function' ? root.zmStoredOpts() : {}; },
        // Israël ou diaspora d'après le domicile choisi (js/app/first-profile.js) ; undefined : le lieu décide.
        israel: function () { try { var d = root.localStorage.getItem('torahaxe_domicile_v1'); return d === 'israel' ? true : d === 'diaspora' ? false : undefined; } catch (e) { return undefined; } },
        // Les dates personnelles (Hazkara, anniversaires : js/personalDatesCore.js) : leur registre, le rite choisi (qui règle l'Adar). Facultatif : sans elles, rien de plus n'est programmé.
        datesCore: function () { return root.PersonalDatesCore; },
        dates: function () { try { return JSON.parse(root.localStorage.getItem('torahaxe_dates_v1') || 'null'); } catch (e) { return null; } },
        rite: function () { try { return root.localStorage.getItem('torahaxe_rite_v1') === 'ashkenaze' ? 'ashkenaze' : 'sefarade'; } catch (e) { return 'sefarade'; } },
        // Les hilloulot favorites (js/hilloulotFavCore.js) : les maîtres choisis (dix au plus), la liste chargée, et le calendrier pour leurs dates.
        favorites: function () { try { return JSON.parse(root.localStorage.getItem('torahaxe_hil_fav_v1') || 'null'); } catch (e) { return null; } },
        hilloulot: function () { if (typeof homeLoadHilloulot !== 'function') return null; return homeLoadHilloulot().then(function () { return typeof homeHil !== 'undefined' ? homeHil : null; }); },
        hilFavCore: function () { return root.HilloulotFavCore; },
        hebrewCal: function () { return root.HebrewCalendarCore; },
        zmanimCore: function () { return root.ZmanimCore; },
        shortName: function (fr) { return root.HilloulotCore ? root.HilloulotCore.shortName(fr) : fr; },
        // Les téfilines du jour (js/tefilinDayCore.js) : rien pour le profil « Femme ».
        tefilinCore: function () { return root.TefilinDayCore; },
        // Le rite (ashkénaze, 'Habad ou séfarade) règle si l'on met les téfilines à 'Hol haMoed : pour le séfarade, jamais.
        tefilin: function () {
            try {
                if (root.localStorage.getItem('torahaxe_gender_v1') === 'f') return null;
                var rite = root.localStorage.getItem('torahaxe_rite_v1') || 'sefarade';
                var raw = JSON.parse(root.localStorage.getItem('torahaxe_tefilin_v1') || 'null');
                return root.TefilinDayCore && root.TefilinDayCore.forRite ? root.TefilinDayCore.forRite(raw, rite) : raw;
            } catch (e) { return null; }
        },
        // Les rappels de citation (js/quoteReminderCore.js) : la liste [{ at, id, title, body }] à programmer, sans dépendre des Zmanim ni du lieu.
        quoteItems: function (now) {
            var core = root.QuoteReminderCore;
            if (!core || typeof root.quoteLoad !== 'function') return Promise.resolve([]);
            var s;
            try { s = core.normalize(JSON.parse(root.localStorage.getItem('torahaxe_quote_reminder_v1') || 'null')); } catch (e) { return Promise.resolve([]); }
            if (!s.on) return Promise.resolve([]);
            return root.quoteLoad().then(function (list) {
                return list ? core.plan(s, list, now).map(function (x) { var d = core.describe(x, function (k, p) { return t(k, p); }, root.quoteQuoted); return { at: x.at, id: x.id, title: d.title, body: d.body }; }) : [];
            }, function () { return []; });
        },
        // Le réveil de Chabbat et de Yom Tov (js/wakeAlarmCore.js). `wakePlugin` : la vraie alarme d'Android ; null sur iPhone, où ce sont des notifications.
        wakeCore: function () { return root.WakeAlarmCore; },
        wake: function () { try { return JSON.parse(root.localStorage.getItem('torahaxe_wake_alarm_v1') || 'null'); } catch (e) { return null; } },
        wakePlugin: function () { var c = root.Capacitor; return c && c.Plugins && c.Plugins.WakeAlarm ? c.Plugins.WakeAlarm : null; },
        tr: function (key, params) { return t(key, params); },   // t : constante globale de js/i18n.js (pas une propriété de window)
        now: function () { return Date.now(); },
        locale: 'fr'
    });
}(typeof self !== 'undefined' ? self : this, function (deps) {
    'use strict';

    var ID_BASE = 7340000;       // la plage réservée : ID_BASE … ID_BASE + 999
    var ID_SPAN = 1000;
    var QUOTE_ID_BASE = ID_BASE + ID_SPAN;   // les rappels de citation : QUOTE_ID_BASE … + QUOTE_ID_SPAN - 1
    var QUOTE_ID_SPAN = 100;
    var WAKE_ID_BASE = QUOTE_ID_BASE + QUOTE_ID_SPAN;   // le réveil de Chabbat : WAKE_ID_BASE … + WAKE_ID_SPAN - 1
    var WAKE_ID_SPAN = 100;
    var WAKE_TEST_ID = WAKE_ID_BASE + WAKE_ID_SPAN - 1;
    var IOS_MAX = 63;            // iOS garde 64 notifications en attente ; une place reste libre pour un rappel d'essai
    var HORIZON_DAYS = 7;
    var HANOUKA_HORIZON_DAYS = 10;
    var DATES_HORIZON_DAYS = 400;   // plus d'une année hébraïque embolismique : chaque date a son prochain rappel
    var chain = Promise.resolve();   // les programmations se suivent : jamais deux à la fois

    function isSupported() { return !!deps.plugin(); }

    // « granted » | « denied » | « prompt » | « unsupported »
    function permission() {
        var p = deps.plugin();
        if (!p) return Promise.resolve('unsupported');
        return p.checkPermissions().then(function (r) { return r.display; }).catch(function () { return 'denied'; });
    }

    // Demande l'autorisation (la fenêtre du système n'apparaît qu'une fois), puis programme. Vrai si les rappels sont autorisés.
    function enableZmanim() {
        var p = deps.plugin();
        if (!p) return Promise.resolve(false);
        return p.requestPermissions().then(function (r) {
            var ok = r.display === 'granted';
            return ok ? scheduleZmanim().then(function () { return true; }) : false;
        }).catch(function () { return false; });
    }

    function pendingOurs(p) {
        return p.getPending().then(function (r) {
            return (r.notifications || []).filter(function (n) { return n.id >= ID_BASE && n.id < WAKE_TEST_ID; }).map(function (n) { return { id: n.id }; });
        });
    }

    // Une sonnerie de l'iPhone : notification « urgente » (elle passe outre une Concentration, si l'utilisateur l'autorise), son de 29 s qui s'arrête seul.
    function ringNote(at, sound, title, body) {
        return { title: title, body: body, sound: sound + '.wav', interruptionLevel: 'timeSensitive', schedule: { at: new Date(at), allowWhileIdle: true }, extra: { route: 'wake' } };
    }

    // Le réveil de Chabbat et de Yom Tov : { alarms, seconds, notes }. `notes` : les notifications (la vérification de la veille et, sur iPhone, les sonneries).
    function wakePlan(place, israel) {
        var core = deps.wakeCore ? deps.wakeCore() : null;
        if (!core || !place) return { alarms: [], seconds: 60, notes: [] };
        var s = core.normalize(deps.wake());
        var plan = core.plan(s, place, deps.opts(), deps.now(), israel);
        var android = !!deps.wakePlugin();
        var notes = plan.checks.map(function (c) {
            return {
                title: deps.tr('wake.check_title', { hours: core.hours(c.alarms, place, deps.locale) }), body: deps.tr(android ? 'wake.check_body_android' : 'wake.check_body_ios'),
                schedule: { at: new Date(c.at), allowWhileIdle: true }, extra: { route: 'wake' }
            };
        });
        if (!android) {
            core.rings(plan.alarms, s.rings).forEach(function (r) { notes.push(ringNote(r.at, r.sound, deps.tr('wake.ring_' + r.kind), deps.tr('wake.ring_body', { n: r.n, total: s.rings }))); });
        }
        return { alarms: plan.alarms, seconds: core.ANDROID_SECONDS[s.rings - 1], notes: notes };
    }

    // Android : toutes les alarmes d'un coup (la liste remplace la précédente ; vide, elle les retire). Un échec ne bloque pas les autres rappels.
    function setAndroidAlarms(wake) {
        var w = deps.wakePlugin ? deps.wakePlugin() : null;
        if (!w) return Promise.resolve();
        return w.set({ alarms: wake.alarms.map(function (a) { return { at: a.at, seconds: wake.seconds, sound: a.sound }; }), title: deps.tr('wake.native_title'), text: deps.tr('wake.native_text') }).catch(function () {});
    }

    // « Essayer la sonnerie », dans `seconds` secondes : le temps de verrouiller le téléphone. Une seule sonnerie ; `sound` : le fichier de l'air, sans extension.
    function testWake(seconds, sound) {
        var p = deps.plugin();
        if (!p) return Promise.resolve(false);
        var at = deps.now() + seconds * 1000;
        var w = deps.wakePlugin();
        if (w) return w.test({ at: at, seconds: 30, sound: sound }).then(function (r) { return !!r.ok; }).catch(function () { return false; });
        return p.requestPermissions().then(function (r) {
            if (r.display !== 'granted') return false;
            return p.schedule({ notifications: [Object.assign({ id: WAKE_TEST_ID }, ringNote(at, sound, deps.tr('wake.test_title'), deps.tr('wake.test_body')))] }).then(function () { return true; });
        }).catch(function () { return false; });
    }

    function run() {
        var p = deps.plugin();
        var core = deps.core();
        if (!p || !core) return Promise.resolve(0);
        var settings = core.normalize(deps.settings());
        var place = deps.place();
        var israelNow = deps.israel ? deps.israel() : undefined;
        var now = deps.now();
        var quietCore = deps.quietCore ? deps.quietCore() : null;
        var quiet = quietCore ? quietCore.create({ place: place, opts: deps.opts(), israel: israelNow }) : null;
        var from = quiet ? quiet.planFrom(now) : now;
        var hush = function (items) { return quiet ? quiet.filter(items, now) : items; };
        var zmanimItems = core.anyEnabled(settings) && place ? core.plan(settings, place, deps.opts(), from, HORIZON_DAYS, israelNow) : [];
        // Hanouka dure 8 soirs : on programme ses rappels sur 10 jours, pour que toute la fête soit couverte même si l'app n'est pas rouverte pendant une semaine.
        if (core.anyEnabled(settings) && settings.hanouka.on && place) {
            var have = {};
            zmanimItems.forEach(function (x) { if (x.kind === 'hanouka') have[x.night] = true; });
            core.plan({ on: true, hanouka: { on: true }, candles: { on: false }, omer: { on: false } }, place, deps.opts(), from, HANOUKA_HORIZON_DAYS, israelNow)
                .filter(function (x) { return x.kind === 'hanouka' && !have[x.night]; })
                .forEach(function (x) { zmanimItems.push(x); });
        }
        // Les rappels des dates personnelles ne dépendent pas du réglage des Zmanim : ils ont leur choix par date. Ils ont besoin du lieu (lever du soleil, coucher, sortie des étoiles).
        var dates = deps.datesCore ? deps.datesCore() : null;
        var rite = deps.rite ? deps.rite() : 'sefarade';
        var personalItems = dates && place && deps.dates ? dates.plan(deps.dates(), place, deps.opts(), from, DATES_HORIZON_DAYS, rite, israelNow) : [];
        var tefilinDay = deps.tefilinCore ? deps.tefilinCore() : null;
        var tefilinItems = tefilinDay && place && deps.tefilin ? tefilinDay.plan(deps.tefilin(), place, deps.opts(), from, HORIZON_DAYS, israelNow) : [];
        var wake = wakePlan(place, israelNow);
        var term = deps.tr(rite === 'ashkenaze' ? 'dates.term_yahrzeit' : 'dates.term_hazkara');
        var quoteP = deps.quoteItems ? deps.quoteItems(from) : Promise.resolve([]);
        var favP = favoriteItems(from);
        return Promise.all([pendingOurs(p), quoteP, setAndroidAlarms(wake), favP]).then(function (r) {
            var old = r[0], quotes = hush(r[1] || []).slice(0, QUOTE_ID_SPAN);
            // Le réveil passe avant tout le reste : les rappels se partagent les places qu'il laisse.
            var slots = Math.max(0, IOS_MAX - wake.notes.length - quotes.length);
            // Les dates personnelles (hors kaddich quotidien) vont loin : la moitié des places leur est gardée si les rappels courants les prennent toutes.
            var isDate = function (x) { return x.kind === 'personal' && x.when !== 'kaddish'; };
            var far = hush(personalItems.filter(isDate));
            var near = hush(zmanimItems.concat(personalItems.filter(function (x) { return !isDate(x); }), tefilinItems, r[3] || []));
            var nearCount = Math.min(near.length, core.MAX_PENDING);
            var farCount = Math.min(far.length, Math.max(slots - nearCount, Math.floor(slots / 2)));
            var items = near.slice(0, Math.min(nearCount, slots - farCount)).concat(far.slice(0, farCount)).sort(function (a, b) { return a.at - b.at; });
            return Promise.resolve(old.length ? p.cancel({ notifications: old }) : null).then(function () {
                if (!items.length && !quotes.length && !wake.notes.length) return 0;
                return permission().then(function (state) {
                    if (state !== 'granted') return 0;
                    var list = items.map(function (item, i) {
                        var text = item.kind === 'hilloula' ? { title: item.title, body: item.body } : item.kind === 'personal' ? dates.describe(item, deps.tr, term) : item.kind === 'tefilin' ? tefilinDay.describe(item, deps.tr, place, deps.locale) : core.describe(item, deps.tr, place, deps.locale);
                        var n = { id: ID_BASE + i, title: text.title, body: text.body, schedule: { at: new Date(item.at), allowWhileIdle: true } };
                        // Ce qu'on ouvre en touchant la notification (voir onOpen)
                        if (item.kind === 'omer') n.extra = { route: 'omer', mode: item.when === 'morning' ? 'morning' : 'evening', day: item.day };
                        else if (item.kind === 'hanouka') n.extra = { route: 'hanouka', night: item.night, friday: !!item.friday };
                        else if (item.kind === 'personal') n.extra = { route: 'dates' };
                        else if (item.kind === 'tefilin') n.extra = { route: 'tefilin' };
                        else if (item.kind === 'hilloula') n.extra = { route: 'hilloulot' };
                        return n;
                    });
                    quotes.forEach(function (q, i) {
                        list.push({ id: QUOTE_ID_BASE + i, title: q.title, body: q.body, schedule: { at: new Date(q.at), allowWhileIdle: true }, extra: { route: 'quote', id: q.id } });
                    });
                    wake.notes.forEach(function (n, i) { list.push(Object.assign({ id: WAKE_ID_BASE + i }, n)); });
                    return p.schedule({ notifications: list }).then(function () { return list.length; });
                });
            });
        });
    }

    // Les rappels des hilloulot favorites : la veille au soir de la prochaine hilloula de chaque maître choisi. Rien sans favori, ou hors de l'app.
    function favoriteItems(now) {
        var core = deps.hilFavCore ? deps.hilFavCore() : null;
        var cal = deps.hebrewCal ? deps.hebrewCal() : null;
        var Z = deps.zmanimCore ? deps.zmanimCore() : null;
        if (!core || !cal || !Z || !deps.favorites || !deps.hilloulot) return Promise.resolve([]);
        var ids = core.normalize(deps.favorites());
        if (!ids.length) return Promise.resolve([]);
        return Promise.resolve(deps.hilloulot()).then(function (entries) {
            if (!Array.isArray(entries)) return [];
            var today = new Date(now);
            var y = today.getFullYear(), m = today.getMonth() + 1, d = today.getDate();
            var env = { now: now, today: { y: y, m: m, d: d }, fixedToday: cal.fixedOfGregorian(y, m, d), hebrewFromFixed: cal.hebrewFromFixed, hilloulotFor: Z.hilloulotFor };
            return core.plan(ids, entries, env).map(function (x) {
                return { at: x.at, kind: 'hilloula', title: deps.tr('tools.hil_fav_title', { name: deps.shortName(x.fr) }), body: deps.tr('tools.hil_fav_body', { name: x.fr }) };
            });
        }).catch(function () { return []; });
    }

    // Annule les anciens rappels et programme les prochains. Renvoie le nombre de rappels programmés (0 hors de l'app, sans autorisation ou sans rappel choisi).
    function scheduleZmanim() {
        chain = chain.then(run, run).catch(function () { return 0; });
        return chain;
    }

    // Quand on touche une de nos notifications : handler(extra) avec { route: 'omer', mode, day }, { route: 'hanouka', night, friday }, { route: 'dates' } ou { route: 'quote', id } (la citation à ouvrir). Sans plugin : rien.
    function onOpen(handler) {
        var p = deps.plugin();
        if (!p || typeof p.addListener !== 'function') return false;
        try {
            p.addListener('localNotificationActionPerformed', function (ev) {
                var n = ev && ev.notification;
                if (n && n.extra && n.extra.route) handler(n.extra);
            });
        } catch (e) { return false; }
        return true;
    }

    // Un rappel d'essai dans quelques secondes, pour vérifier que les notifications arrivent bien.
    function sendTest(seconds) {
        var p = deps.plugin();
        if (!p) return Promise.resolve(false);
        return p.requestPermissions().then(function (r) {
            if (r.display !== 'granted') return false;
            return p.schedule({ notifications: [{ id: ID_BASE + ID_SPAN - 1, title: deps.tr('app_name'), body: deps.tr('tools.zm_rem_test_body'), schedule: { at: new Date(deps.now() + (seconds || 5) * 1000) } }] }).then(function () { return true; });
        }).catch(function () { return false; });
    }

    return { ID_BASE: ID_BASE, isSupported: isSupported, permission: permission, enableZmanim: enableZmanim, scheduleZmanim: scheduleZmanim, onOpen: onOpen, sendTest: sendTest, testWake: testWake };
}));
