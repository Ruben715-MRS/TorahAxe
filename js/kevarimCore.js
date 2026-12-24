// =========================================================================
// === LES TOMBEAUX (KEVARIM) DES GRANDS MAÎTRES (DONNÉES ET RÈGLES, outil de la boîte à outils) ===
// =========================================================================
// Les 250 hilloulot majeures du judaïsme orthodoxe (de la Bible à nos jours, tous rites, tous pays) avec leur tombeau, placées sur un planisphère.
// Pur, sans DOM : testé dans tests/kevarimCore.test.js. Les données viennent de data/kevarim/kevarim.json (généré par scripts/build_kevarim.py
// d'après le fichier de Ruben, scripts/sources/hiloulot-majeures.xlsx).
//
// Une entrée : { id, he, fr, dateText (la date du décès telle que donnée), hilloula ({ month, day, kind, year, gregYear } ou null : pas de jour et de mois
//   précis, donc pas de hilloula à célébrer), hilId (la même personne dans data/hilloulot/hilloulot.json, dont les dates sont vérifiées, ou null),
//   authorId (le maître dans la chaîne de transmission, ce qui relie la fiche à la bibliothèque, ou null),
//   place ({ key, name, lat, lon, precision } ou null : plusieurs lieux possibles, lieu vague ou inconnu), tombText (le tombeau, tel que donné),
//   status ('documente' | 'tradition' | 'conteste' | 'inconnu'), statusText, bio, groupText, era, rite, born, works }.
// `precision` : 'site' (le lieu même), 'ville' (le centre de la ville) ou 'region' (une zone) : les points sont APPROXIMATIFS, jamais l'emplacement d'une tombe.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.KevarimCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Du plus sûr au moins sûr : c'est l'ordre des filtres et celui qui décide de la couleur d'un point où plusieurs maîtres reposent (Hébron : six).
    var STATUSES = [
        { id: 'documente', fr: 'Documenté', color: '#2f7d4f' },
        { id: 'tradition', fr: 'Tradition', color: '#c07a14' },
        { id: 'conteste', fr: 'Contesté', color: '#b3402f' },
        { id: 'inconnu', fr: 'Tombe inconnue ou perdue', color: '#6d7480' }
    ];
    var ERAS = [
        { id: 'biblique', fr: 'Bible' },
        { id: 'talmud', fr: 'Michna et Talmud' },
        { id: 'gueonim', fr: 'Guéonim' },
        { id: 'richonim', fr: 'Richonim' },
        { id: 'aharonim', fr: '’Aharonim et époque moderne' }
    ];
    var RITES = [
        { id: 'sefarade', fr: 'Séfarade et Orient' },
        { id: 'ashkenaze', fr: 'Ashkénaze' },
        { id: 'hassidout', fr: 'Hassidout' }
    ];
    var WORDS = { julian: 'julien' };   // traduit au démarrage avec les noms de mois
    var PRECISIONS = { site: 'le lieu même', ville: 'le centre de la ville', region: 'une zone approximative' };
    // Les mois de data/…json (ceux de js/hebrewCalendarCore.js) en français.
    var MONTH_FR = {
        Nisan: 'Nissan', Iyar: 'Iyar', Sivan: 'Sivan', Tamuz: 'Tamouz', Av: 'Av', Elul: 'Elloul', Tishri: 'Tichri', Heshvan: '’Hechvan',
        Kislev: 'Kislev', Tevet: 'Tévet', Shevat: 'Chevat', Adar: 'Adar', AdarI: 'Adar I', AdarII: 'Adar II'
    };

    function statusOf(id) { return STATUSES.filter(function (s) { return s.id === id; })[0] || null; }
    function statusRank(id) { for (var i = 0; i < STATUSES.length; i++) if (STATUSES[i].id === id) return i; return STATUSES.length; }

    // Pour la recherche : sans accents, sans nikkud (points-voyelles hébreux), sans majuscules ni ponctuation.
    function normalize(text) {
        return String(text == null ? '' : text).toLowerCase()
            .replace(/[֑-ׇ]/g, '')
            .normalize('NFD').replace(/[̀-ͯ]/g, '')
            .replace(/[’'`´]/g, '')
            .replace(/[^a-z0-9א-ת]+/g, ' ').trim();
    }

    function byId(entries, id) {
        for (var i = 0; i < entries.length; i++) if (entries[i].id === id) return entries[i];
        return null;
    }

    // Le maître de la chaîne de transmission (ou son premier tombeau placé sur la carte, de préférence) : pour le lien depuis la bibliothèque.
    function forAuthor(entries, authorId) {
        if (!authorId) return null;
        var mine = entries.filter(function (e) { return e.authorId === authorId; });
        return mine.filter(function (e) { return e.place; })[0] || mine[0] || null;
    }

    // « 20 Tévet » ; '' quand l'entrée n'a pas de hilloula.
    function hilloulaLabel(entry) {
        var h = entry && entry.hilloula;
        if (!h) return '';
        return h.day + ' ' + (MONTH_FR[h.month] || h.month);
    }

    // Les filtres : { status, era, rite, query, mappedOnly } ; 'all' ou absent = pas de filtre.
    function filter(entries, f) {
        var o = f || {};
        var q = normalize(o.query).split(' ').filter(Boolean);
        return entries.filter(function (e) {
            if (o.status && o.status !== 'all' && e.status !== o.status) return false;
            if (o.era && o.era !== 'all' && e.era !== o.era) return false;
            if (o.rite && o.rite !== 'all' && e.rite !== o.rite) return false;
            if (o.mappedOnly && !e.place) return false;
            if (!q.length) return true;
            var hay = normalize([e.fr, e.he, e.bio, e.tombText, e.groupText, e.born, e.works, e.dateText].join(' '));
            return q.every(function (w) { return hay.indexOf(w) >= 0; });
        });
    }

    // Le calendrier (js/calendarYearCore.js) : global dans la page, require() sous Node.
    var CAL = typeof CalendarYearCore !== 'undefined' ? CalendarYearCore : (typeof require === 'function' ? require('./calendarYearCore.js') : null);
    var MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

    // La date du décès en calendrier civil, suivie de l'année juive entre parenthèses : « 24 octobre 1953 (5714) ».
    // Le jour de la hilloula est le jour du décès ; l'année juive est celle dont la date tombe dans l'année civile donnée.
    // Null quand il manque le jour, le mois ou l'année civile.
    function civilDeathDate(e) {
        var h = e.hilloula;
        if (!CAL || !h || !h.gregYear || !h.month || !h.day) return null;
        var g = h.gregYear;
        // L'année juive : celle donnée, sinon celle qui fait tomber la date dans l'année civile. Un Tévet peut tomber sur deux
        // années juives pour la même année civile (décembre ou janvier) : sans année donnée, on ne tranche pas.
        var candidates = h.year ? [h.year] : [g + 3760, g + 3761];
        var found = [];
        candidates.forEach(function (hy) {
            var c = CAL.fixedToGregorian(CAL.hebrewToFixed(hy, h.month, h.day));
            if (c.year === g) found.push(hy);
        });
        if (found.length !== 1) return null;
        var hy = found[0];
        var civil = CAL.fixedToGregorian(CAL.hebrewToFixed(hy, h.month, h.day));
        // Avant la réforme grégorienne (1582), le tableur donne la date julienne : on retranche l'écart (5 à 7 jours au Moyen Âge).
        if (civil.year < 1582) {
            var gap = Math.floor(civil.year / 100) - Math.floor(civil.year / 400) - 2;
            var j = new Date(Date.UTC(civil.year, civil.month - 1, civil.day) - gap * 86400000);
            return j.getUTCDate() + ' ' + MONTHS_FR[j.getUTCMonth()] + ' ' + j.getUTCFullYear() + ' ' + WORDS.julian + ' (' + hy + ')';
        }
        return civil.day + ' ' + MONTHS_FR[civil.month - 1] + ' ' + g + ' (' + hy + ')';
    }

    // Ce qui s'affiche pour le décès : la date civile quand on la calcule, sinon la date telle que donnée dans le tableur.
    function deathLabel(e) {
        return civilDeathDate(e) || e.dateText || '';
    }

    // Les trois ordres de la liste. Les entrées sans la donnée voulue vont à la fin, dans l'ordre alphabétique.
    var SORTS = [
        { id: 'alpha', fr: 'Alphabétique' },
        { id: 'annual', fr: 'Année juive' },
        { id: 'chrono', fr: 'Chronologique' }
    ];
    // Ordre des mois à partir de Tichri (le 1er Tichri ouvre l'année civile juive ; Nissan, lui, ouvre l'année liturgique).
    var YEAR_ORDER = { Tishri: 0, Heshvan: 1, Kislev: 2, Tevet: 3, Shevat: 4, Adar: 5, AdarI: 5, AdarII: 6, Nisan: 7, Iyar: 8, Sivan: 9, Tamuz: 10, Av: 11, Elul: 12 };
    var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    var ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };

    // Le nom hébreu pour l'ordre alphabétique : sans points-voyelles ni signes, lettres finales ramenées à leur forme de base.
    function hebKey(text) {
        return String(text == null ? '' : text).replace(/[֑-ׇ]/g, '')
            .replace(/[ךםןףץ]/g, function (c) { return FINALS[c]; })
            .replace(/[^א-ת ]/g, '').trim();
    }

    function romanToInt(s) {
        var t = 0;
        for (var i = 0; i < s.length; i++) {
            var v = ROMAN[s[i]], n = ROMAN[s[i + 1]];
            t += n && n > v ? -v : v;
        }
        return t;
    }

    // L'année du décès, en année grégorienne (négative : avant notre ère), ou null quand le tableur ne permet pas de la dater.
    // Approximative quand la date est un siècle ou « ~ » : on prend le milieu du siècle, ou la date donnée.
    function deathYear(e) {
        if (e.hilloula && e.hilloula.gregYear) return e.hilloula.gregYear;
        var txt = String(e.dateText || ''), m;
        var bce = /av\. J\.-C\./.test(txt);
        if ((m = txt.match(/(Début |Fin )?([IVX]+)e(?:-[IVX]+e)? s\./))) {
            var c = romanToInt(m[2]);
            var y = m[1] === 'Début ' ? (c - 1) * 100 + 10 : m[1] === 'Fin ' ? c * 100 - 10 : (c - 1) * 100 + 50;
            return bce ? -y : y;
        }
        if ((m = txt.match(/(\d{1,4})\s*av\. J\.-C\./))) return -Number(m[1]);
        if ((m = txt.match(/(\d{1,4})\s*ap\. J\.-C\./))) return Number(m[1]);
        if ((m = txt.match(/~\s?(\d{1,4})/))) return Number(m[1]);
        var years = (txt.match(/\b\d{3,4}\b/g) || []).map(Number).filter(function (n) { return n <= 2100; });
        return years.length ? years[years.length - 1] : null;
    }

    // Rang dans l'année civile juive : mois (depuis Tichri) puis jour ; null sans date de hilloula.
    function annualKey(e) {
        if (!e.hilloula || YEAR_ORDER[e.hilloula.month] == null) return null;
        return YEAR_ORDER[e.hilloula.month] * 40 + (e.hilloula.day || 0);
    }

    function cmpNullLast(a, b) {
        if (a == null && b == null) return 0;
        if (a == null) return 1;
        if (b == null) return -1;
        return a < b ? -1 : a > b ? 1 : 0;
    }

    // Le classement alphabétique ignore le titre (« Rabbi », « Rav »…) : sans cela, plus de huit maîtres sur dix seraient à la lettre ר.
    // « רב » seul (l'Amora) est un nom : le titre n'est retiré que s'il est suivi d'un autre mot.
    function alphaKey(entry) { return hebKey(entry.he).replace(/^(?:רבי|רבנו|רבנ|רב|הרב) +/, ''); }

    function byAlpha(a, b) {
        var k = alphaKey(a), l = alphaKey(b);
        return k < l ? -1 : k > l ? 1 : (a.fr < b.fr ? -1 : a.fr > b.fr ? 1 : 0);
    }

    function byAnnual(a, b) {
        return cmpNullLast(annualKey(a), annualKey(b)) || byAlpha(a, b);
    }

    // Les figures de la Bible ouvrent l'ordre chronologique, qu'une année soit connue ou non (Moïse, David… n'en ont pas dans le tableur).
    function isBiblical(e) { return e.era === 'biblique' ? 1 : 0; }

    // Trie une copie de la liste : mode 'alpha' (alphabet hébreu), 'annual' (année civile juive), 'chrono' (année puis jour de décès).
    function sortBy(entries, mode) {
        var cmp = mode === 'annual' ? byAnnual
            : mode === 'chrono' ? function (a, b) { return isBiblical(b) - isBiblical(a) || cmpNullLast(deathYear(a), deathYear(b)) || byAnnual(a, b); }
            : byAlpha;
        return entries.slice().sort(cmp);
    }

    var MONTH_HE = {
        Tishri: 'תשרי', Heshvan: 'חשוון', Kislev: 'כסלו', Tevet: 'טבת', Shevat: 'שבט', Adar: 'אדר', AdarI: 'אדר א׳', AdarII: 'אדר ב׳',
        Nisan: 'ניסן', Iyar: 'אייר', Sivan: 'סיוון', Tamuz: 'תמוז', Av: 'אב', Elul: 'אלול'
    };

    // Le groupe d'une entrée pour un tri : { key, kind, … }. Mois de la hilloula, première lettre du nom (sans le titre),
    // ou siècle du décès (les figures de la Bible forment un groupe, en tête) ; 'none' quand la donnée manque.
    function groupOf(entry, mode) {
        if (mode === 'annual') {
            if (annualKey(entry) == null) return { key: 'none', kind: 'none' };
            var m = entry.hilloula.month === 'AdarI' ? 'Adar' : entry.hilloula.month;
            return { key: m, kind: 'month', month: m };
        }
        if (mode === 'chrono') {
            if (isBiblical(entry)) return { key: 'bible', kind: 'bible' };
            var y = deathYear(entry);
            if (y == null) return { key: 'none', kind: 'none' };
            if (y < 0) return { key: 'bce', kind: 'bce' };
            var c = Math.ceil(y / 100);
            return { key: 'c' + c, kind: 'century', century: c };
        }
        var letter = alphaKey(entry).charAt(0);
        return letter ? { key: letter, kind: 'letter', letter: letter } : { key: 'none', kind: 'none' };
    }

    // La liste triée et découpée : [{ key, kind, month | letter | century, entries }], dans l'ordre du tri.
    function sections(entries, mode) {
        var out = [];
        sortBy(entries, mode).forEach(function (e) {
            var g = groupOf(e, mode), last = out[out.length - 1];
            if (!last || last.key !== g.key) { g.entries = []; out.push(g); last = g; }
            last.entries.push(e);
        });
        return out;
    }

    function count(entries, key) {
        var out = {};
        entries.forEach(function (e) { out[e[key]] = (out[e[key]] || 0) + 1; });
        return out;
    }

    // Les entrées placées, regroupées par point : [{ key, name, lat, lon, precision, entries, status }]. `status` : le plus sûr des statuts du point.
    function groups(entries) {
        var by = {}, out = [];
        entries.forEach(function (e) {
            if (!e.place) return;
            var g = by[e.place.key];
            if (!g) {
                g = by[e.place.key] = { key: e.place.key, name: e.place.name, lat: e.place.lat, lon: e.place.lon, precision: e.place.precision, entries: [], status: e.status };
                out.push(g);
            }
            g.entries.push(e);
            if (statusRank(e.status) < statusRank(g.status)) g.status = e.status;
        });
        return out;
    }

    // Deux lieux aux mêmes coordonnées (deux clés pour un même cimetière) ne font qu'un point : sinon les ronds se superposent
    // et l'un des maîtres reste caché sous l'autre. Les entrées reçoivent la clé du premier lieu rencontré à ces coordonnées (modifie `entries`).
    function mergeSamePoints(entries) {
        var seen = {};
        entries.forEach(function (e) {
            var p = e.place;
            if (!p) return;
            var k = p.lat.toFixed(4) + ',' + p.lon.toFixed(4);
            if (!seen[k]) seen[k] = p;
            else { p.key = seen[k].key; p.name = seen[k].name; }
        });
        return entries;
    }

    // Les points en GeoJSON pour MapLibre : la couleur et la taille sont des propriétés du point.
    function geojson(entries) {
        return {
            type: 'FeatureCollection',
            features: groups(entries).map(function (g) {
                return {
                    type: 'Feature',
                    properties: { key: g.key, name: g.name, n: g.entries.length, status: g.status, color: statusOf(g.status).color },
                    geometry: { type: 'Point', coordinates: [g.lon, g.lat] }
                };
            })
        };
    }

    // Les entrées qui ont une hilloula et ne sont pas déjà dans data/hilloulot/hilloulot.json, au format de ce fichier (pour ZmanimCore.hilloulotFor
    // et les listes de l'accueil et des widgets) : { id, fr, he, month, day, kind, year, gregYear, bio }.
    function hilloulot(entries) {
        return entries.filter(function (e) { return e.hilloula && !e.hilId; }).map(function (e) {
            var h = e.hilloula;
            return { id: 'kev-' + e.id, fr: e.fr, he: e.he, month: h.month, day: h.day, kind: h.kind || 'tradition', year: h.year || null, gregYear: h.gregYear || null, bio: e.bio };
        });
    }

    // Les points sont des repères (centre de ville, zone) : jamais une adresse. Le texte d'avertissement de la fiche.
    function precisionLabel(place) { return place && PRECISIONS[place.precision] ? PRECISIONS[place.precision] : ''; }

    // --- Les noms sur la carte ---------------------------------------------------------------------------------------
    // Le nom court d'un lieu, pour l'étiquette posée à côté de son point : « Ma'arat HaMakhpéla, Hébron » → « Hébron »,
    // « Kovno (Kaunas, Lituanie) » → « Kovno », « Hnativka (Ignatovka), près de Kiev (Ukraine) » → « Hnativka ».
    function placeLabel(name) {
        var s = String(name || '').replace(/\s*\([^)]*\)/g, '').trim();
        var parts = s.split(/\s*,\s*/).filter(Boolean);
        var last = parts[parts.length - 1] || '';
        s = parts.length > 1 && !/^près d/i.test(last) ? last : (parts[0] || '');
        return s.split(/\s+\/\s+/)[0].trim();
    }

    // Les villes en hébreu, sous le nom que leur donnent les livres et les communautés juives (Vilna, Kovno, Magentsa, Wormaisa, Tsanz…).
    // À RELIRE : les bourgades d'Europe de l'Est ont souvent plusieurs graphies (Berejany, Hannopil, Hnativka, Holešov, Hadiach) ; les noms
    // babyloniens suivent le Talmud. Un nom absent de la table s'affiche en français.
    var CITY_HE = {
        'Jérusalem': 'ירושלים', 'Tibériade': 'טבריה', 'Pumbedita': 'פומבדיתא', 'Safed': 'צפת', 'Hébron': 'חברון', 'Paris': 'פריז', 'Soura': 'סורא',
        'Tolède': 'טולדו', 'Bnei Brak': 'בני ברק', 'Bagdad': 'בגדד', 'Barcelone': 'ברצלונה', 'Livourne': 'ליוורנו', 'Vilnius': 'וילנה',
        'Méron': 'מירון', 'Cracovie': 'קרקוב', 'Dvinsk': 'דווינסק', 'Kovno': 'קובנה', 'Lublin': 'לובלין', 'Lucena': 'אליסנה', 'Presbourg': 'פרשבורג',
        'Przysucha': 'פשיסחא', 'Radin': 'ראדין', 'Ramerupt': 'רמרוג', 'Ramla': 'רמלה', 'Worms': 'ורמייזא', 'Al-Kifl': 'אל-כיפל', 'Altona': 'אלטונה', 'Fès': 'פאס', 'Francfort-sur-le-Main': 'פרנקפורט', 'Beit She’arim': 'בית שערים',
        'Berditchev': 'ברדיטשוב', 'Berejany': 'בריזשאן', 'Bethléem': 'בית לחם', 'Bobowa': 'באבוב', 'Brisk': 'בריסק', 'Damanhur': 'דמנהור', 'Gaza': 'עזה',
        'Góra Kalwaria': 'גור', 'Grodno': 'הורודנא', 'Hadiach': 'האדיטש', 'Hamadan': 'המדאן', 'Hannopil': 'אניפולי', 'Hnativka': 'הנטיבקה', 'Holešov': 'הולשוי',
        'Izmir': 'איזמיר', 'Kairouan': 'קירואן', 'Kamenitz': 'קמניץ', 'Kfar Cheres': 'כפר חרס', 'Kock': 'קוצק', 'Königsberg': 'קניגסברג', 'Kozienice': 'קוזניץ',
        'Le Caire': 'קהיר', 'Leżajsk': 'ליזענסק', 'Lviv': 'לבוב', 'Marseille': 'מרסיי', 'Mayence': 'מגנצא', 'Mé’hoza': 'מחוזא', 'Medzhybizh': 'מעזיבוז',
        'Meknès': 'מקנס', 'Mogador': 'מוגדור', 'Mossoul': 'מוסול', 'Nabi Samwil': 'נבי סמואל', 'Narash': 'נרש', 'Narbonne': 'נרבונה', 'Nehardea': 'נהרדעא',
        'Netivot': 'נתיבות', 'Nizhyn': 'ניעזין', 'Novogroudok': 'נובהרדוק', 'Nowy Sącz': 'צאנז', 'Nuremberg': 'נירנברג', 'Ostroh': 'אוסטרהא', 'Ouman': 'אומן',
        'Perpignan': 'פרפיניאן', 'Posen': 'פוזנא', 'Prague': 'פראג', 'Ratisbonne': 'רגנשבורג', 'Rissani': 'ריסאני', 'Sadagora': 'סדיגורה', 'Séville': 'סביליה',
        'Suse': 'שושן', 'Tel Aviv': 'תל אביב', 'Troyes': 'טרויש', 'Varsovie': 'ורשה', 'Volodymyr': 'לודמיר', 'Volozhin': 'וולוז׳ין',
        'Agouim': 'אגווים', 'Asjen': 'אסג׳ן', 'Taroudant': 'טארודנט', 'Casablanca': 'קזבלנקה', 'Tétouan': 'טטואן', 'Gourrama': 'גורמה', 'Rabat': 'רבאט',
        'Salé': 'סאלה', 'El Hamma': 'אל-חמה', 'Testour': 'טסטור', 'Tunis': 'תוניס', 'Djerba': 'ג׳רבה', 'Alger': 'אלג׳יר', 'Tlemcen': 'תלמסן',
        'Constantine': 'קונסטנטין', 'Tripoli': 'טריפולי', 'Kochi': 'קוצ׳ין', 'Boukhara': 'בוכרה', 'Almaty': 'אלמאטי', 'Harbin': 'חרבין',
        'Londres': 'לונדון', 'Kiryas Tosh': 'קרית טוש', 'Toronto': 'טורונטו', 'Manaus': 'מנאוס', 'Mexico': 'מקסיקו', 'Buenos Aires': 'בואנוס איירס', 'Moisés Ville': 'מויסס ויל',
        'Queens': 'קווינס', 'Monsey': 'מונסי', 'Kiryas Joel': 'קרית יואל', 'Breslev': 'ברסלב', 'Loubavitch': 'ליובאוויטש', 'Rostov-sur-le-Don': 'רוסטוב', 'Dynów': 'דינוב'
    };

    // Les grandes villes connues de tous passent avant les bourgades au même nombre de maîtres : elles aident à se situer.
    var KNOWN_CITIES = ['Jérusalem', 'Paris', 'Bagdad', 'Le Caire', 'Queens', 'Prague', 'Varsovie', 'Cracovie', 'Vilnius', 'Tolède', 'Barcelone', 'Séville',
        'Marseille', 'Livourne', 'Izmir', 'Tel Aviv', 'Lviv', 'Kairouan', 'Meknès', 'Mossoul'];

    // Les villes à nommer : un nom par ville (les quatre points de Jérusalem n'en font qu'un), posé sur le point qui a le plus de maîtres.
    // [{ name, he, lon, lat, n, atPoint }] (he : le nom hébreu, '' s'il manque ; atPoint : les maîtres du point où se pose le nom, qui fait la taille du point), par importance : le nombre de maîtres (une grande ville connue compte un et demi de plus), puis l'ordre alphabétique.
    function cityLabels(entries) {
        var by = {}, out = [];
        groups(entries).forEach(function (g) {
            var name = placeLabel(g.name);
            if (!name) return;
            var c = by[name];
            if (!c) { c = by[name] = { name: name, lon: g.lon, lat: g.lat, n: 0, top: 0 }; out.push(c); }
            c.n += g.entries.length;
            if (g.entries.length > c.top) { c.top = g.entries.length; c.lon = g.lon; c.lat = g.lat; }
        });
        var weight = function (c) { return c.n + (KNOWN_CITIES.indexOf(c.name) !== -1 ? 1.5 : 0); };
        out.sort(function (a, b) { return weight(b) - weight(a) || a.name.localeCompare(b.name, 'fr'); });
        return out.map(function (c) { return { name: c.name, he: CITY_HE[c.name] || '', lon: c.lon, lat: c.lat, n: c.n, atPoint: c.top }; });
    }

    // Les pays d'aujourd'hui, en français et en hébreu, posés vers le centre de leurs terres : des repères pour se situer (pas de frontières).
    var COUNTRIES = [
        ['États-Unis', 'ארצות הברית', -98, 39], ['Canada', 'קנדה', -100, 57], ['Royaume-Uni', 'בריטניה', -2.2, 53.4], ['Irlande', 'אירלנד', -8, 53.2], ['France', 'צרפת', 2.4, 46.6], ['Espagne', 'ספרד', -3.7, 40.0],
        ['Portugal', 'פורטוגל', -8.2, 39.6], ['Maroc', 'מרוקו', -6.6, 31.9], ['Algérie', 'אלג׳יריה', 2.6, 28.8], ['Tunisie', 'תוניסיה', 9.4, 33.8], ['Libye', 'לוב', 17.5, 27.5], ['Égypte', 'מצרים', 29.5, 26.6],
        ['Italie', 'איטליה', 12.6, 42.8], ['Suisse', 'שווייץ', 8.2, 46.8], ['Allemagne', 'גרמניה', 10.3, 51.1], ['Pays-Bas', 'הולנד', 5.6, 52.3], ['Belgique', 'בלגיה', 4.6, 50.6], ['Autriche', 'אוסטריה', 14.4, 47.5],
        ['Tchéquie', 'צ׳כיה', 15.4, 49.8], ['Pologne', 'פולין', 19.3, 52.1], ['Hongrie', 'הונגריה', 19.4, 47.1], ['Slovaquie', 'סלובקיה', 19.6, 48.7], ['Roumanie', 'רומניה', 24.9, 45.9], ['Bulgarie', 'בולגריה', 25.3, 42.7],
        ['Serbie', 'סרביה', 20.8, 44.0], ['Grèce', 'יוון', 22.0, 39.4], ['Turquie', 'טורקיה', 34.8, 39.0], ['Ukraine', 'אוקראינה', 31.4, 49.0], ['Moldavie', 'מולדובה', 28.5, 47.2], ['Biélorussie', 'בלארוס', 28.0, 53.6],
        ['Lituanie', 'ליטא', 23.9, 55.4], ['Lettonie', 'לטביה', 25.2, 56.9], ['Estonie', 'אסטוניה', 25.5, 58.7], ['Russie', 'רוסיה', 42.0, 56.0], ['Syrie', 'סוריה', 38.5, 35.0], ['Liban', 'לבנון', 35.9, 33.9],
        ['Jordanie', 'ירדן', 36.6, 30.8], ['Israël', 'ישראל', 34.85, 30.9], ['Irak', 'עיראק', 43.6, 33.2], ['Iran', 'איראן', 53.7, 32.4], ['Arabie saoudite', 'ערב הסעודית', 44.5, 24.5], ['Yémen', 'תימן', 47.5, 15.6],
        ['Géorgie', 'גאורגיה', 43.4, 42.2], ['Ouzbékistan', 'אוזבקיסטן', 63.5, 41.4], ['Afghanistan', 'אפגניסטן', 66.0, 33.9], ['Inde', 'הודו', 79.0, 22.0]
    ].map(function (c) { return { name: c[0], he: c[1], lon: c[2], lat: c[3] }; });

    // Les mers (pas les lacs : le fond de carte ne dessine ni le lac de Tibériade ni la mer Morte, leur nom tomberait sur la terre).
    var SEAS = [
        { name: 'Mer Méditerranée', he: 'הים התיכון', lon: 19.5, lat: 33.9, maxZoom: 5.5 },
        { name: 'Mer Noire', he: 'הים השחור', lon: 34.5, lat: 43.3, maxZoom: 6 },
        { name: 'Mer Caspienne', he: 'הים הכספי', lon: 50.6, lat: 42, maxZoom: 6 },
        { name: 'Océan Atlantique', he: 'האוקיינוס האטלנטי', lon: -30, lat: 38, maxZoom: 5 },
        { name: 'Mer Méditerranée', he: 'הים התיכון', lon: 34.25, lat: 32.45, minZoom: 6.5 }
    ];
    // Les noms de pays s'effacent quand on zoome (les villes prennent le relais).
    var COUNTRY_MAX_ZOOM = 5.5;
    // Les villes : au plus CITY_TOP noms en vue d'ensemble, toutes (sans chevauchement) à partir de CITY_MIN_ZOOM.
    var CITY_TOP = 10;
    var CITY_MIN_ZOOM = 3.6;

    // Place les étiquettes sans qu'elles se chevauchent, ni entre elles ni sur les obstacles (les points) : la plus importante d'abord.
    // `items` : [{ id, w, h, spots: [{ x, y }] }] (x, y : coin haut gauche de chaque emplacement possible, du préféré au dernier recours),
    // déjà dans l'ordre d'importance. `taken` : [{ x, y, w, h, soft }], les places prises (les points, les étiquettes déjà posées) ; complété au fur et à mesure.
    // Une place `soft` (un point) peut être recouverte par une étiquette `overSoft` (une grande ville dans un groupe de points serrés).
    // `opts` : { box: { w, h } (rien n'est posé hors de la carte), gap (marge entre deux étiquettes, 2 px), max (nombre d'étiquettes au plus) }.
    // Renvoie { id: { x, y } } pour les étiquettes posées ; les autres sont cachées.
    function layoutLabels(items, taken, opts) {
        var o = opts || {};
        var pad = o.gap === undefined ? 2 : o.gap;
        var max = o.max === undefined ? Infinity : o.max;
        var out = {}, n = 0;
        var meets = function (r, t) { return r.x < t.x + t.w + pad && t.x < r.x + r.w + pad && r.y < t.y + t.h + pad && t.y < r.y + r.h + pad; };
        // -1 : la place est prise ; sinon le nombre de points recouverts (toujours 0 pour une étiquette qui ne peut pas en recouvrir).
        var cost = function (r, overSoft) {
            var n = 0;
            for (var i = 0; i < taken.length; i++) {
                var t = taken[i];
                if (!meets(r, t)) continue;
                if (overSoft && t.soft) { n++; continue; }
                return -1;
            }
            return n;
        };
        for (var k = 0; k < items.length && n < max; k++) {
            var it = items[k], best = null, bestCost = Infinity;
            // La première place libre ; pour une étiquette qui peut recouvrir des points, celle qui en recouvre le moins.
            for (var i = 0; i < it.spots.length && bestCost > 0; i++) {
                var r = { x: it.spots[i].x, y: it.spots[i].y, w: it.w, h: it.h };
                if (o.box && (r.x < 0 || r.y < 0 || r.x + r.w > o.box.w || r.y + r.h > o.box.h)) continue;
                var c = cost(r, it.overSoft);
                if (c >= 0 && c < bestCost) { best = r; bestCost = c; }
            }
            if (!best) continue;
            taken.push(best);
            out[it.id] = { x: best.x, y: best.y };
            n++;
        }
        return out;
    }

    // Les tronçons (LineString / MultiLineString) d'un GeoJSON, sous forme de listes de points [lon, lat].
    function lineStrings(fc) {
        var out = [];
        (fc && fc.features || []).forEach(function (f) {
            var g = f.geometry;
            if (!g) return;
            if (g.type === 'LineString') out.push(g.coordinates);
            else if (g.type === 'MultiLineString') g.coordinates.forEach(function (l) { out.push(l); });
        });
        return out;
    }

    // La boîte englobante { w, s, e, n } des lignes d'un GeoJSON.
    function bboxOf(fc) {
        var b = { w: Infinity, s: Infinity, e: -Infinity, n: -Infinity };
        lineStrings(fc).forEach(function (ln) {
            ln.forEach(function (p) { b.w = Math.min(b.w, p[0]); b.e = Math.max(b.e, p[0]); b.s = Math.min(b.s, p[1]); b.n = Math.max(b.n, p[1]); });
        });
        return b;
    }

    // Les lignes de fc sans leurs points situés dans la boîte box : les frontières de cette zone sont dessinées par un autre jeu de données, plus fin.
    // Sans ce retrait, deux tracés se superposent (décalés d'une fraction de degré) et le double trait se voit à grande échelle.
    function outsideBox(fc, box) {
        var inside = function (p) { return p[0] >= box.w && p[0] <= box.e && p[1] >= box.s && p[1] <= box.n; };
        var coords = [];
        lineStrings(fc).forEach(function (ln) {
            var run = [];
            ln.forEach(function (p) {
                if (inside(p)) { if (run.length > 1) coords.push(run); run = []; }
                else run.push(p);
            });
            if (run.length > 1) coords.push(run);
        });
        return { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: coords } }] };
    }

    return {
        STATUSES: STATUSES, MONTHS_FR: MONTHS_FR, WORDS: WORDS, ERAS: ERAS, RITES: RITES, PRECISIONS: PRECISIONS, MONTH_FR: MONTH_FR,
        statusOf: statusOf, statusRank: statusRank, normalize: normalize, byId: byId, forAuthor: forAuthor, hilloulaLabel: hilloulaLabel,
        filter: filter, sortBy: sortBy, SORTS: SORTS, deathYear: deathYear, hebKey: hebKey, civilDeathDate: civilDeathDate, alphaKey: alphaKey, sections: sections, MONTH_HE: MONTH_HE, deathLabel: deathLabel, count: count, groups: groups, mergeSamePoints: mergeSamePoints, geojson: geojson, hilloulot: hilloulot, precisionLabel: precisionLabel,
        placeLabel: placeLabel, cityLabels: cityLabels, COUNTRIES: COUNTRIES, SEAS: SEAS, CITY_HE: CITY_HE, COUNTRY_MAX_ZOOM: COUNTRY_MAX_ZOOM, CITY_TOP: CITY_TOP, CITY_MIN_ZOOM: CITY_MIN_ZOOM, layoutLabels: layoutLabels,
        bboxOf: bboxOf, outsideBox: outsideBox
    };
}));
