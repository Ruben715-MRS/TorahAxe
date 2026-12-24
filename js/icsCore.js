// =========================================================================
// === TORAHAXE — EXPORT VERS L'AGENDA : FICHIER .ics (RFC 5545), pur, sans DOM, testé ===
// =========================================================================
// Fabrique un fichier calendrier (.ics) que l'agenda du téléphone ou de l'ordinateur (Apple Calendrier, Google Agenda, Outlook…) sait importer :
//  - les fêtes, jeûnes et jours de la tradition d'une période (avec leur début la veille au soir quand c'est le cas) ;
//  - Roch 'Hodech (un ou deux jours) ;
//  - chaque Chabbat avec sa paracha ;
//  - les dates personnelles du registre (Hazkarot, anniversaires hébraïques), marquées PRIVÉES.
// Tout est calculé ici, sur l'appareil : rien n'est envoyé nulle part. Tous les événements sont des « journées entières » (DTSTART;VALUE=DATE) : le jour hébraïque commence
// la veille au soir, ce que dit la description (« Commence la veille au soir »), pas l'horaire de l'événement, qui dépend du lieu (les horaires sont dans l'écran Zmanim).
// Les textes (noms de fêtes, de mois, de parachiot) viennent de `names`, fournis par l'écran (ui/fr.json) : ce fichier ne contient aucune phrase à traduire.
// Les règles des fêtes sont celles de js/hebrewCalendarCore.js, celles des dates personnelles de js/personalDatesCore.js (contenu halakhique à faire relire par une personne compétente).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./hebrewCalendarCore.js'), require('./calendarYearCore.js'), require('./sedraCore.js'), require('./personalDatesCore.js'));
    else root.IcsCore = factory(root.HebrewCalendarCore, root.CalendarYearCore, root.SedraCore, root.PersonalDatesCore);
}(typeof self !== 'undefined' ? self : this, function (HC, CY, Sedra, Personal) {
    'use strict';

    var UID_DOMAIN = 'torahaxe.app';
    var SATURDAY = 6;
    // Les fêtes qui commencent la veille au soir (les jeûnes, eux, commencent à l'aube, sauf Ticha BéAv, qui commence au coucher du soleil la veille).
    var EVE_IDS = { hanouka: 1, pourim: 1, chouchan: 1, tichabav: 1 };

    function pad(n, size) { var s = String(n); while (s.length < size) s = '0' + s; return s; }
    function dateValue(fixed) { var g = CY.fixedToGregorian(fixed); return pad(g.year, 4) + pad(g.month, 2) + pad(g.day, 2); }
    function stampValue(ms) {
        var d = new Date(ms);
        return pad(d.getUTCFullYear(), 4) + pad(d.getUTCMonth() + 1, 2) + pad(d.getUTCDate(), 2) + 'T' + pad(d.getUTCHours(), 2) + pad(d.getUTCMinutes(), 2) + pad(d.getUTCSeconds(), 2) + 'Z';
    }

    // Échappement d'une valeur de texte (RFC 5545, 3.3.11) : \ ; , et les retours à la ligne. Les caractères de contrôle sont retirés.
    function escapeText(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
            .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
            .replace(/\r\n|\r|\n/g, '\\n');
    }

    function utf8Length(ch) {
        var c = ch.codePointAt(0);
        return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
    }

    // Une ligne de contenu coupée à 75 octets (UTF-8) au plus, sans jamais couper un caractère ; chaque suite commence par une espace (RFC 5545, 3.1).
    function foldLine(line) {
        var out = [], cur = '', size = 0, limit = 75;
        Array.from(line).forEach(function (ch) {
            var n = utf8Length(ch);
            if (size + n > limit) { out.push(cur); cur = ' '; size = 1; limit = 75; }
            cur += ch; size += n;
        });
        out.push(cur);
        return out.join('\r\n');
    }

    function identity(s) { return s; }

    // --- Les événements ------------------------------------------------------------------------------------------------------------------------
    // opts : { fromFixed, toFixed (inclus), israel, habad, rite, items (registre des dates personnelles), include: { feasts, roshChodesh, shabbat, personal, modern }, names }
    // names : { feast(id) → nom ; month(année, idDuMois) → nom ; roshChodesh(nomDuMois) → titre ; shabbat(texteDeLaParacha | null) → titre ; parasha(indices) → texte | null ;
    //           eve() → « Commence la veille au soir » ; hebrewDate({ day, month, year }) → texte ; personal(item, occurrence) → { summary, description } }
    // Renvoie [{ uid, kind, start, end (inclus), summary, description, category, priv }] triés par jour.
    function events(opts) {
        var names = opts.names || {};
        var inc = Object.assign({ feasts: true, roshChodesh: true, shabbat: true, personal: true, modern: false }, opts.include || {});
        var from = opts.fromFixed, to = opts.toFixed, israel = !!opts.israel;
        var feastName = names.feast || identity, monthName = names.month || function (y, id) { return id; };
        var hebText = names.hebrewDate || function (h) { return h.day + ' ' + monthName(h.year, h.month) + ' ' + h.year; };
        var eveText = names.eve ? names.eve() : '';
        var out = [];
        function inRange(start, end) { return end >= from && start <= to; }
        function describe(startFixed, eve) {
            var lines = [hebText(HC.hebrewFromFixed(startFixed))];
            if (eve && eveText) lines.push(eveText);
            return lines.join('\n');
        }
        var y0 = HC.hebrewFromFixed(from).year - 1, y1 = HC.hebrewFromFixed(to).year + 1;

        if (inc.feasts) {
            for (var y = y0; y <= y1; y++) {
                HC.feastsOf(y, israel, !!opts.habad).forEach(function (f) {
                    if (f.kind === 'period') return;                                  // l'Omer dure 49 jours : il a son écran et ses rappels
                    if (f.kind === 'modern' && !inc.modern) return;
                    if (!inRange(f.fixed, f.last)) return;
                    out.push({
                        uid: 'feast-' + f.id + '-' + f.fixed, kind: 'feast', start: f.fixed, end: f.last, summary: feastName(f.id), category: f.kind,
                        description: describe(f.fixed, f.kind === 'moed' || !!EVE_IDS[f.id]), priv: false
                    });
                });
            }
        }

        if (inc.roshChodesh) {
            for (var ry = y0; ry <= y1; ry++) {
                var months = HC.monthsOf(ry);
                months.forEach(function (m, i) {
                    if (i === 0) return;                                              // 1er Tichri : Roch Hachana, dans les fêtes
                    var first = CY.hebrewToFixed(ry, m.id, 1);
                    var start = months[i - 1].days === 30 ? first - 1 : first;       // le 30 du mois précédent est le premier jour
                    if (!inRange(start, first)) return;
                    var label = monthName(ry, m.id);
                    out.push({
                        uid: 'rc-' + m.id + '-' + ry, kind: 'rc', start: start, end: first, summary: names.roshChodesh ? names.roshChodesh(label) : label, category: 'roshChodesh',
                        description: describe(start, true), priv: false
                    });
                });
            }
        }

        if (inc.shabbat) {
            var firstShabbat = from + ((SATURDAY - HC.weekdayOf(from) + 7) % 7);
            for (var s = firstShabbat; s <= to; s += 7) {
                var idx = Sedra.parashaOfShabbat(s, israel);
                var text = idx && names.parasha ? names.parasha(idx) : null;
                out.push({
                    uid: 'shabbat-' + s, kind: 'shabbat', start: s, end: s, summary: names.shabbat ? names.shabbat(text) : (text || 'Shabbat'), category: 'shabbat',
                    description: describe(s, true), priv: false
                });
            }
        }

        if (inc.personal && opts.items && opts.items.length) {
            opts.items.forEach(function (item) {
                Personal.occurrences(item, from, to, opts.rite).forEach(function (o) {
                    var d = names.personal ? names.personal(item, o) : { summary: item.name, description: '' };
                    out.push({
                        uid: 'personal-' + item.id + '-' + o.fixed, kind: 'personal', start: o.fixed, end: o.fixed, summary: d.summary, category: 'personal',
                        description: [d.description, item.type === 'hazkara' && eveText ? eveText : ''].filter(Boolean).join('\n'), priv: true
                    });
                });
            });
        }

        return out.sort(function (a, b) { return a.start - b.start || (a.summary < b.summary ? -1 : a.summary > b.summary ? 1 : 0); });
    }

    // --- Le fichier ------------------------------------------------------------------------------------------------------------------------------
    // meta : { calName, nowMs (l'instant de la création : DTSTAMP) }. Renvoie le texte du fichier, lignes séparées par CRLF.
    function serialize(list, meta) {
        meta = meta || {};
        var stamp = stampValue(meta.nowMs === undefined ? Date.now() : meta.nowMs);
        var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TorahAxe//Calendrier hebraique//FR', 'CALSCALE:GREGORIAN'];
        if (meta.calName) { lines.push('X-WR-CALNAME:' + escapeText(meta.calName)); }
        list.forEach(function (e) {
            lines.push('BEGIN:VEVENT');
            lines.push('UID:' + e.uid + '@' + UID_DOMAIN);
            lines.push('DTSTAMP:' + stamp);
            lines.push('DTSTART;VALUE=DATE:' + dateValue(e.start));
            lines.push('DTEND;VALUE=DATE:' + dateValue(e.end + 1));                 // DTEND est exclusif pour une journée entière
            lines.push('SUMMARY:' + escapeText(e.summary));
            if (e.description) lines.push('DESCRIPTION:' + escapeText(e.description));
            if (e.category) lines.push('CATEGORIES:' + escapeText(e.category));
            lines.push('TRANSP:TRANSPARENT');                                          // une fête ne rend pas l'agenda « occupé »
            if (e.priv) lines.push('CLASS:PRIVATE');
            lines.push('END:VEVENT');
        });
        lines.push('END:VCALENDAR');
        return lines.map(foldLine).join('\r\n') + '\r\n';
    }

    // Les jours fixes de début et de fin de `count` années hébraïques à partir de `startYear` (la fin est le dernier jour de la dernière année).
    function rangeOfYears(startYear, count) {
        return { fromFixed: HC.yearInfo(startYear).start, toFixed: HC.yearInfo(startYear + Math.max(1, count) - 1).end };
    }

    // --- Remettre le fichier à l'appareil -----------------------------------------------------------------------------------------------------
    // L'utilisateur qui ferme la feuille de partage n'a pas commis d'erreur : on le sait à ce que le plugin ou le navigateur annonce (« Share canceled », AbortError).
    function isCancel(e) {
        if (e === undefined || e === null) return false;
        return /cancel|abort/i.test([e.name, e.message, e.errorMessage, typeof e === 'string' ? e : ''].join(' '));
    }

    // Où va le fichier, par ordre de préférence :
    //  1. l'application iOS (Capacitor) : le fichier est écrit dans le cache de l'application (@capacitor/filesystem) puis donné à la feuille de partage d'iOS (@capacitor/share) ;
    //     un téléchargement par lien ne fonctionne pas dans la WebView de l'application ;
    //  2. un navigateur qui sait partager un fichier (téléphone) : sa feuille de partage ;
    //  3. sinon, un téléchargement.
    // opts (facultatif, pour un autre fichier que le .ics) : { type (MIME), base64 (le contenu, pour l'application : le plugin n'écrit des octets que sous cette forme) }.
    // env : { capacitor, navigator, document, URL, Blob, File } (tout est injecté : testable sans appareil). Renvoie 'done', 'cancel' (feuille fermée) ou 'error'.
    function deliver(env, name, text, opts) {
        var type = (opts && opts.type) || 'text/calendar';
        var cap = env.capacitor, plugins = cap && cap.Plugins;
        var native = false;
        try { native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()); } catch (e) { native = false; }
        if (native) {
            var FS = plugins && plugins.Filesystem, Sh = plugins && plugins.Share;
            if (!(FS && Sh)) return Promise.resolve('error');
            return Promise.resolve(FS.writeFile(opts && opts.base64 ? { path: name, data: opts.base64, directory: 'CACHE' } : { path: name, data: text, directory: 'CACHE', encoding: 'utf8' }))
                .then(function (r) { return Sh.share({ title: name, files: [r.uri] }); })
                .then(function () { return 'done'; }, function (e) { return isCancel(e) ? 'cancel' : 'error'; })
                .then(function (state) {
                    // Le fichier du cache n'est plus utile une fois la feuille fermée.
                    try { Promise.resolve(FS.deleteFile({ path: name, directory: 'CACHE' })).catch(function () { /* déjà parti */ }); } catch (e) { /* rien à retirer */ }
                    return state;
                });
        }
        var nav = env.navigator, file = null;
        try { file = new env.File([text], name, { type: type }); } catch (e) { file = null; }
        if (file && nav && nav.canShare && nav.share && nav.canShare({ files: [file] })) {
            return Promise.resolve(nav.share({ files: [file], title: name })).then(function () { return 'done'; }, function (e) { return isCancel(e) ? 'cancel' : 'error'; });
        }
        try {
            var a = env.document.createElement('a');
            a.href = env.URL.createObjectURL(new env.Blob([text], { type: type === 'text/calendar' ? 'text/calendar;charset=utf-8' : type }));
            a.download = name;
            env.document.body.appendChild(a);
            a.click();
            a.remove();
            return Promise.resolve('done');
        } catch (e) { return Promise.resolve('error'); }
    }

    // --- Ajouter directement à l'app Calendrier de l'iPhone ---------------------------------------------------------------------------------------
    // Le plugin natif « CalendarExport » (ios/App/App/CalendarExportPlugin.swift, EventKit) écrit les événements dans un calendrier « TorahAxe » de l'iPhone : plus de fichier, plus de feuille de partage.
    // Seule l'application iOS l'a ; ailleurs (navigateur, ancienne version native), `calendarPlugin` renvoie null et l'écran garde le fichier .ics.
    function calendarPlugin(env) {
        try {
            var cap = env.capacitor;
            var p = cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() && cap.Plugins && cap.Plugins.CalendarExport;
            return p && typeof p.addEvents === 'function' ? p : null;
        } catch (e) { return null; }
    }

    // La demande faite au plugin : { title, notes, start: 'AAAA-MM-JJ', end: 'AAAA-MM-JJ' (dernier jour, inclus) } par événement.
    function iso(fixed) { var v = dateValue(fixed); return v.slice(0, 4) + '-' + v.slice(4, 6) + '-' + v.slice(6, 8); }
    function nativeEvents(list) {
        return list.map(function (e) { return { title: e.summary, notes: e.description || '', start: iso(e.start), end: iso(e.end) }; });
    }

    // Renvoie 'done' ({ added }), 'denied' (accès au calendrier refusé dans Réglages d'iOS), 'unavailable' (pas de plugin) ou 'error'.
    // group (facultatif) : { tag, from, to } (jours fixes). Les événements portent cette étiquette et ne remplacent que ceux qui l'ont déjà, entre `from` et `to` : un plan
    // d'étude n'efface ni les fêtes ni un autre plan. Sans étiquette (les fêtes), les événements étiquetés sont laissés en place.
    function groupRequest(group) { return group ? { tag: group.tag, from: iso(group.from), to: iso(group.to) } : {}; }
    function addToCalendar(env, list, calName, group) {
        var plugin = calendarPlugin(env);
        if (!plugin) return Promise.resolve({ state: 'unavailable' });
        if (!list.length) return Promise.resolve({ state: 'error' });
        return Promise.resolve(plugin.addEvents(Object.assign({ calendarName: calName, events: nativeEvents(list) }, groupRequest(group)))).then(
            function (r) { return { state: 'done', added: r && typeof r.added === 'number' ? r.added : list.length, calendar: (r && r.calendar) || calName }; },
            function (e) { return { state: e && (e.code === 'denied' || /denied|refus/i.test(String(e.message || ''))) ? 'denied' : 'error' }; }
        );
    }

    // Retire du calendrier les événements d'une étiquette. Renvoie vrai si c'est fait.
    function removeFromCalendar(env, calName, group) {
        var plugin = calendarPlugin(env);
        if (!plugin) return Promise.resolve(false);
        return Promise.resolve(plugin.addEvents(Object.assign({ calendarName: calName, events: [] }, groupRequest(group)))).then(function () { return true; }, function () { return false; });
    }

    return { removeFromCalendar: removeFromCalendar, escapeText: escapeText, foldLine: foldLine, dateValue: dateValue, stampValue: stampValue, events: events, serialize: serialize, rangeOfYears: rangeOfYears, isCancel: isCancel, deliver: deliver, calendarPlugin: calendarPlugin, nativeEvents: nativeEvents, addToCalendar: addToCalendar };
}));
