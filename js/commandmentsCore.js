// =========================================================================
// === TORAHAXE — COMMANDEMENTS BIBLIQUES (données, sans DOM) ===
// =========================================================================
// Listes présentées selon la tradition juive et rabbinique, dont, dans cet ordre : les sept lois de Noé (pour toute l'humanité), les dix
// commandements (le Décalogue), les trente-neuf travaux interdits le Chabbat, et les 613 commandements selon le décompte du Rambam (Maïmonide),
// classés en positifs (248) et négatifs (365).
//
// Pour les trois premières, ce fichier ne contient que la structure (les identifiants, l'ordre, les regroupements) : les textes (nom, verset ou
// source, explication) sont dans ui/fr.json, sous `tools.cmd_*`. Pour les 613, les énoncés et les versets sont dans js/commandments613Data.js ;
// ce fichier y ajoute les regroupements par thème, et la recherche. tests/commandmentsCore.test.js vérifie les effectifs de la tradition :
// 7, 10 et 39 (11 + 13 + 9 + 6 pour les travaux), 248 et 365. Voir js/app/commandments.js pour l'écran.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.CommandmentsCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var DATA = typeof module === 'object' && typeof module.exports === 'object' ? require('./commandments613Data.js') : Commandments613Data;
    var DETAILS = typeof module === 'object' && typeof module.exports === 'object' ? require('./commandmentsDetailsData.js') : CommandmentsDetailsData;
    var SOURCES = typeof module === 'object' && typeof module.exports === 'object' ? require('./commandmentsSourcesData.js') : CommandmentsSourcesData;
    var ZOHAR = typeof module === 'object' && typeof module.exports === 'object' ? require('./zoharCore.js') : ZoharCore;
    var SANCTIONS = typeof module === 'object' && typeof module.exports === 'object' ? require('./commandmentsSanctionsData.js') : CommandmentsSanctionsData;

    // Treize éléments, identifiants préfixés : f1…f13, i1…i13, m1…m13.
    function range13(prefix) {
        var out = [];
        for (var n = 1; n <= 13; n++) out.push(prefix + n);
        return out;
    }

    // Les travaux du Chabbat sont numérotés dans l'ordre de la Michna (Chabbat 7:2), de 1 à 39.
    function range(from, to) {
        var out = [];
        for (var n = from; n <= to; n++) out.push('m' + (n < 10 ? '0' : '') + n);
        return out;
    }

    var SETS = [
        {
            id: 'noah',
            icon: '🌈',
            count: 7,
            groups: [{ id: 'all', items: ['idolatry', 'blasphemy', 'bloodshed', 'relations', 'theft', 'limb', 'courts'] }]
        },
        // Les dix épreuves d'Abraham : deux avis (Bartenura, et Avot de Rabbi Natan 33), chacun numéroté de 1 à 10. Pas de prière dans cette section.
        {
            id: 'epreuves',
            icon: '🔥',
            count: 20,
            themeMenu: true,
            restartPerGroup: true,
            groups: [
                { id: 'bartenura', items: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10'] },
                { id: 'arn', items: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'] }
            ]
        },
        // Les dix plaies d'Égypte, dans l'ordre du récit (Exode 7-12). Pas de prière dans cette section.
        {
            id: 'plaies',
            icon: '🐸',
            count: 10,
            groups: [{ id: 'all', items: ['dam', 'tsefardea', 'kinim', 'arov', 'dever', 'shehin', 'barad', 'arbeh', 'hoshekh', 'bekhorot'] }]
        },
        {
            id: 'decalogue',
            icon: '🪨',
            count: 10,
            groups: [
                { id: 'god', items: ['d1', 'd2', 'd3', 'd4', 'd5'] },       // la première table : entre l'homme et Dieu
                { id: 'neighbor', items: ['d6', 'd7', 'd8', 'd9', 'd10'] }  // la seconde : entre l'homme et son prochain
            ]
        },
        {
            id: 'shabbat',
            icon: '🕯️',
            count: 39,
            groups: [
                { id: 'bread', items: range(1, 11) },    // du semis à la cuisson du pain
                { id: 'cloth', items: range(12, 24) },   // de la tonte du mouton au vêtement cousu
                { id: 'skin', items: range(25, 33) },    // de la chasse à l'écriture sur parchemin
                { id: 'build', items: range(34, 39) }    // construire, feu, transport
            ]
        },
        // Les 613 : pas d'éléments ici, ils viennent de js/commandments613Data.js (voir LISTS613).
        { id: 'mitzvot', icon: '📜', count: 613, kind: 'list613', groups: [] },
        // Les punitions : les garanties qui entourent le jugement, les quatre peines de mort (Sanhédrin 7:1), la malkout, le karet (les 36 cas de Kritout 1:1),
        // la mort par le Ciel, l'exil, les réparations, les sacrifices expiatoires et les sanctions rabbiniques. Peines qui ne sont plus appliquées : étude, pas droit en vigueur.
        {
            id: 'peines',
            icon: '⚖️',
            count: 39,
            themeMenu: true,
            restartPerGroup: true,
            groups: [
                { id: 'garde', items: ['temoins', 'avertissement', 'tribunal', 'aveu'] },
                { id: 'mort', items: ['sekila', 'serefa', 'hereg', 'henek'] },
                { id: 'malkout', items: ['coups', 'fautes', 'mesure', 'frere'] },
                { id: 'karet', items: ['sens'] },
                { id: 'karet36', items: ['arayot', 'foi', 'shabbat', 'hametz', 'kippour', 'alliance', 'pur', 'aliments', 'dehors', 'huile'] },
                { id: 'ciel', items: ['ciel_sens', 'ciel_cas'] },
                { id: 'exil', items: ['refuge', 'villes', 'goel'] },
                { id: 'reparations', items: ['double', 'quatre', 'edim', 'dommages', 'amendes'] },
                { id: 'expiation', items: ['hatat', 'acham', 'oleh'] },
                { id: 'rabbinique', items: ['nidoui', 'herem', 'mardout'] }
            ]
        },
        // Mitsvot pratiques : trois petites listes, chacune un thème (d'où le menu déroulant par thème).
        {
            id: 'pratiques',
            icon: '🌿',
            count: 23,
            themeMenu: true,
            restartPerGroup: true,
            groups: [
                { id: 'pesah', items: ['pesah', 'matsa', 'maror', 'hametz', 'omer'] },
                { id: 'kippour', items: ['ky1', 'ky2', 'ky3', 'ky4', 'ky5'] },
                { id: 'soukkot', items: ['etrog', 'lulav', 'hadass', 'arava'] },
                { id: 'foyer', items: ['mezouza', 'birkat', 'havdala'] },
                { id: 'fetes', items: ['hanouka', 'mishloah', 'matanot', 'megila'] },
                { id: 'vie', items: ['brit', 'pidyon'] }
            ]
        },
        // Mitsvot des femmes : les trois de la Michna (Chabbat 2:6), celles du temps dont elles sont tenues malgré la règle (Kiddouchin 1:7), la prière
        // de chaque jour, et celles dont elles sont exemptées mais que beaucoup accomplissent. Profil « Femme » (js/app/first-profile.js) : l'onglet s'ouvre en premier.
        {
            id: 'femmes',
            icon: '🕯️',
            count: 13,
            themeMenu: true,
            restartPerGroup: true,
            groups: [
                { id: 'mishna', items: ['ner', 'hallah', 'nidda'] },
                { id: 'temps', items: ['kiddouch', 'matsa', 'kosot', 'hanouka', 'megila'] },
                { id: 'quotidien', items: ['tefila', 'mazon'] },
                { id: 'coutumes', items: ['chofar', 'soucca', 'loulav'] }
            ]
        },
        // Principes et textes : ce ne sont pas des mitsvot. Thèmes classés du plus ancien texte au plus récent ; chacun recommence à 1.
        {
            id: 'principes',
            icon: '📖',
            count: 68,
            themeMenu: true,
            restartPerGroup: true,
            groups: [
                { id: 'rappels', items: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10'] },
                { id: 'mercy', items: range13('m') },
                { id: 'hillel', items: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7'] },
                { id: 'ishmael', items: range13('i') },
                { id: 'faith', items: range13('f') },
                { id: 'psoukim', items: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12'] }
            ]
        },
    ];

    // Le nombre de cas de karet que couvre chaque élément du groupe « karet36 » : la première Michna de Kritout en compte trente-six.
    var KARET_CASES = { arayot: 14, foi: 5, shabbat: 1, hametz: 1, kippour: 2, alliance: 2, pur: 2, aliments: 4, dehors: 2, huile: 3 };

    // Les 613 commandements : deux listes, les positifs (de 1 à 248) et les négatifs (de 1 à 365), regroupées par thème. Chaque regroupement
    // couvre une plage de numéros ; les plages se suivent sans trou. Le titre de chaque regroupement est dans ui/fr.json :
    // tools.cmd_mitzvot_<pos|neg>_group_<id>.
    var LISTS613 = {
        pos: {
            id: 'pos',
            data: DATA.POSITIVE,
            groups: [
                { id: 'god', from: 1, to: 10 },
                { id: 'torah', from: 11, to: 19 },
                { id: 'temple', from: 20, to: 38 },
                { id: 'offerings', from: 39, to: 62 },
                { id: 'sacrifices', from: 63, to: 91 },
                { id: 'vows', from: 92, to: 95 },
                { id: 'purity', from: 96, to: 113 },
                { id: 'consecrations', from: 114, to: 118 },
                { id: 'land', from: 119, to: 145 },
                { id: 'food', from: 146, to: 152 },
                { id: 'calendar', from: 153, to: 171 },
                { id: 'authority', from: 172, to: 193 },
                { id: 'neighbor', from: 194, to: 211 },
                { id: 'family', from: 212, to: 223 },
                { id: 'justice', from: 224, to: 248 }
            ]
        },
        neg: {
            id: 'neg',
            data: DATA.NEGATIVE,
            groups: [
                { id: 'idolatry', from: 1, to: 38 },
                { id: 'ways', from: 39, to: 47 },
                { id: 'nations', from: 48, to: 59 },
                { id: 'name', from: 60, to: 66 },
                { id: 'temple', from: 67, to: 88 },
                { id: 'offerings', from: 89, to: 128 },
                { id: 'holyfood', from: 129, to: 154 },
                { id: 'vows', from: 155, to: 157 },
                { id: 'priests', from: 158, to: 171 },
                { id: 'food', from: 172, to: 201 },
                { id: 'nazir', from: 202, to: 209 },
                { id: 'land', from: 210, to: 229 },
                { id: 'money', from: 230, to: 242 },
                { id: 'theft', from: 243, to: 270 },
                { id: 'justice', from: 271, to: 296 },
                { id: 'neighbor', from: 297, to: 311 },
                { id: 'authority', from: 312, to: 319 },
                { id: 'shabbat', from: 320, to: 329 },
                { id: 'arayot', from: 330, to: 360 },
                { id: 'king', from: 361, to: 365 }
            ]
        }
    };

    function getSet(id) {
        for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i];
        return null;
    }

    // Tous les éléments d'une liste, dans l'ordre, avec leur numéro (1, 2, 3…). Par défaut, les numéros se suivent d'un thème à l'autre (c'est le
    // cas des travaux du Chabbat, numérotés selon la Michna) ; avec `restartPerGroup`, chaque thème recommence à 1, sauf un groupe marqué
    // `continues` (la suite du thème précédent).
    function itemsOf(setId) {
        var set = getSet(setId);
        if (!set) return [];
        var out = [];
        var n = 0;
        set.groups.forEach(function (g) {
            if (set.restartPerGroup && !g.continues) n = 0;
            g.items.forEach(function (id) { n++; out.push({ id: id, group: g.id, n: n }); });
        });
        return out;
    }

    // Les clés de texte dans ui/fr.json : tools.cmd_<liste>_<élément>_<champ>.
    function itemKey(setId, itemId, field) { return 'tools.cmd_' + setId + '_' + itemId + '_' + field; }

    // Les champs de texte d'un élément : son nom, son nom en lettres hébraïques (`he`, pour le bouton « א »), sa source (verset ou traité), son
    // explication ; les travaux du Chabbat ont aussi leur nom hébreu en transcription (`heb`).
    function fieldsOf(setId) { return setId === 'shabbat' ? ['name', 'heb', 'he', 'ref', 'text'] : ['name', 'he', 'ref', 'text']; }

    // La liste qui suit (ou précède) celle-ci, pour les boutons « suivant » ; null aux deux bouts.
    function neighbor(setId, step) {
        for (var i = 0; i < SETS.length; i++) {
            if (SETS[i].id === setId) return SETS[i + step] || null;
        }
        return null;
    }

    // --- Les 613 ---------------------------------------------------------------------------------------------------------------------------

    // Les listes que recouvre un choix : 'pos', 'neg', ou 'all' (les positifs, puis les négatifs).
    function kindsOf(kind) { return kind === 'all' ? ['pos', 'neg'] : LISTS613[kind] ? [kind] : []; }

    // Les commandements d'un choix ('pos', 'neg' ou 'all'), dans l'ordre : { kind, n, text, ref, group, sanction, detail }. Le numéro est celui de la liste d'origine :
    // dans « tous », il y a donc deux commandements n° 1 (le premier positif, le premier négatif).
    function list613(kind) {
        var out = [];
        kindsOf(kind).forEach(function (k) {
            LISTS613[k].data.forEach(function (entry, i) {
                out.push({ kind: k, n: i + 1, text: entry[0], ref: entry[1], group: groupOf(k, i + 1), sanction: sanctionOf(k, i + 1), detail: detailWithSources(k, i + 1) });
            });
        });
        return out;
    }

    // Le détail (js/commandmentsDetailsData.js) auquel s'ajoutent les sources talmudiques (js/commandmentsSourcesData.js) : { brief, today, note, sources }.
    function detailWithSources(kind, n) {
        var d = DETAILS.detailOf(kind, n);
        if (d) d.sources = SOURCES.sourcesOf(kind, n);
        return d;
    }

    // Le regroupement (identifiant) du commandement numéro n ; null hors de la liste.
    function groupOf(kind, n) {
        var list = LISTS613[kind];
        if (!list) return null;
        for (var i = 0; i < list.groups.length; i++) {
            if (n >= list.groups[i].from && n <= list.groups[i].to) return list.groups[i].id;
        }
        return null;
    }

    // Pour chercher sans se soucier des accents, des majuscules, des apostrophes ni des tirets : « pessah », « Pessah » et « PESSAH » se valent.
    function normalize(s) {
        return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`\-]/g, '');
    }

    // La ligne En bref ne vaut d'être affichée que s'il dit un mot que le titre ne dit pas : une copie du titre, même dans un autre ordre, est tue.
    function briefAddsInfo(title, brief) {
        var words = function (s) { return normalize(s).split(/[^0-9a-z\u0590-\u05ff]+/).filter(Boolean); };
        var known = words(title);
        return words(brief || '').some(function (w) { return known.indexOf(w) < 0; });
    }

    // --- La sanction de chaque commandement (js/commandmentsSanctionsData.js) ------------------------------------------------------------------

    // Les codes de sanction, dans l'ordre de la légende ; les libellés sont dans ui/fr.json (tools.cmd_sanction_<code>, et cmd_sanction_help_<code>).
    var SANCTION_CODES = ['S', 'B', 'H', 'N', 'K', 'C', 'M', 'P', 'A', 'Z', '0a', '0b', '0g', 'E'];

    // Les mots qu'on peut taper pour trouver un code (la recherche les ajoute au texte du commandement).
    var SANCTION_WORDS = {
        S: 'lapidation sequila', B: 'bucher serefa', H: 'decapitation hereg', N: 'strangulation henek', K: 'karet retranchement',
        C: 'mort par le ciel mita bidei chamayim', M: 'malkout malkot coups flagellation', P: 'reparation paiement argent',
        A: 'acham culpabilite reparation', Z: 'faux temoin', '0a': 'sans coups sans acte', '0b': 'sans coups reparable commandement positif',
        '0g': 'sans peine tribunal roi peuple', E: 'aucune peine'
    };

    // Les regroupements du filtre « sanction » : un commandement y entre s'il a au moins un des codes.
    var SANCTION_FILTERS = [
        { id: 'death', codes: ['S', 'B', 'H', 'N'] },
        { id: 'karet', codes: ['K'] },
        { id: 'ciel', codes: ['C'] },
        { id: 'malkout', codes: ['M'] },
        { id: 'argent', codes: ['P', 'A', 'Z'] },
        { id: 'sans', codes: ['0a', '0b', '0g'] },
        { id: 'aucune', codes: ['E'] }
    ];

    // La sanction du commandement numéro n de la liste « pos » ou « neg » : { codes: ['S', 'K'], uncertain: false }. Un « ? » dans les données la marque moins sûre.
    // Les positifs n'ont aucune peine fixée (« E »), sauf les quatre cas de karet. Hors des listes : null.
    function sanctionOf(kind, n) {
        var token;
        if (kind === 'neg') token = SANCTIONS.NEGATIVE[n - 1];
        else if (kind === 'pos') token = n >= 1 && n <= DATA.POSITIVE.length ? (SANCTIONS.POSITIVE[n] || 'E') : undefined;
        if (!token) return null;
        var uncertain = token.charAt(token.length - 1) === '?';
        if (uncertain) token = token.slice(0, -1);
        return { codes: token.split('+'), uncertain: uncertain };
    }

    // Le filtre demandé (identifiant de SANCTION_FILTERS, ou 'all') laisse-t-il passer ce commandement ?
    function matchesSanction(c, filterId) {
        if (!filterId || filterId === 'all') return true;
        for (var i = 0; i < SANCTION_FILTERS.length; i++) {
            if (SANCTION_FILTERS[i].id !== filterId) continue;
            return !!c.sanction && c.sanction.codes.some(function (code) { return SANCTION_FILTERS[i].codes.indexOf(code) >= 0; });
        }
        return true;
    }

    // Les commandements d'une liste qui répondent à une recherche : par mots (tous doivent s'y trouver), dans l'énoncé, le verset, le numéro, l'explication « en bref », les sources talmudiques ou les mots de la
    // sanction (« karet », « malkout »…) ; et, si on en donne un, le filtre de sanction.
    function search613(kind, query, sanctionFilter) {
        var all = list613(kind).filter(function (c) { return matchesSanction(c, sanctionFilter); });
        var words = normalize(query).split(/\s+/).filter(Boolean);
        if (!words.length) return all;
        return all.filter(function (c) {
            var sanctionWords = c.sanction ? c.sanction.codes.map(function (code) { return SANCTION_WORDS[code] || ''; }).join(' ') : '';
            var hay = normalize(c.text + ' ' + c.ref + ' ' + c.n + ' ' + sanctionWords + ' ' + (c.detail ? c.detail.brief + ' ' + c.detail.sources.join(' ') : ''));
            return words.every(function (w) { return hay.indexOf(w) >= 0; });
        });
    }

    // --- Les liens vers les lecteurs de l'app : versets (Tanakh), Talmud et Michna ---------------------------------------------------------------

    // Les cinq livres de la Torah, par leur nom français → identifiant du lecteur de Tanakh (data/tanakh/<id>.json).
    var BOOK_IDS = { 'Genèse': 'genesis', 'Exode': 'exode', 'Lévitique': 'levitique', 'Nombres': 'nombres', 'Deutéronome': 'deuteronome' };

    // La référence d'un commandement (« Exode 22:17 », « Exode 30:30-31 », « Nombres 18:2,4 », « Lévitique 5:15 ; 5:21-25 ; 19:20-21 »), en morceaux qui ont chacun
    // leur lien : [ { text, book (identifiant), chapter, from, to } ], chapitre et versets depuis 1. Un morceau sans nom de livre garde celui du précédent.
    // `from` et `to` sont le premier et le dernier verset (« 2,4 » : le premier seulement). Un morceau qu'on ne sait pas lire n'a que son `text` (pas de lien).
    function parseVerseRef(ref) {
        var book = null;
        return String(ref).split(/\s*;\s*/).filter(Boolean).map(function (part) {
            var m = /^(?:(\S+)\s+)?(\d+):(\d+)(?:-(\d+))?(?:,\d+)*$/.exec(part);
            if (m && m[1]) book = BOOK_IDS[m[1]] || null;
            if (!m || !book || (m[1] && !BOOK_IDS[m[1]])) return { text: part };
            var from = parseInt(m[3], 10);
            return { text: part, book: book, chapter: parseInt(m[2], 10), from: from, to: m[4] ? parseInt(m[4], 10) : from };
        });
    }

    // Les autres livres du Tanakh cités dans les sources (jeûnes) : nom français → [identifiant du lecteur, décalage du chapitre]. Les livres en parties (Rois, les Douze)
    // numérotent leurs chapitres d'un seul tenant : Zacharie 8 est le chapitre 50 + 8 du fichier douze (même décalage que `parts[].first` de data/tanakh/<id>.json).
    var OTHER_BOOKS = {
        '1 Rois': ['rois', 0], '2 Rois': ['rois', 22], 'Isaïe': ['isaie', 0], 'Jérémie': ['jeremie', 0], 'Ézéchiel': ['ezechiel', 0],
        'Zacharie': ['douze', 50], 'Esther': ['esther', 0], 'Lamentations': ['lamentations', 0], 'Daniel': ['daniel', 0], 'Ruth': ['ruth', 0], 'Psaumes': ['psaumes', 0],
        'livre des Lamentations': ['lamentations', 0], 'Eikha': ['lamentations', 0],
        // Esdras et Néhémie ne font qu'un livre dans le Tanakh (data/tanakh/esdras.json) : Néhémie en est la seconde partie, dès le chapitre 11 du fichier.
        'Esdras': ['esdras', 0], 'Néhémie': ['esdras', 10],
        // Divré haYamim : un seul livre dans le Tanakh, coupé en deux par la Septante ; le fichier chroniques les numérote d'un seul tenant (II Chroniques : dès le chapitre 30).
        '1 Chroniques': ['chroniques', 0], '2 Chroniques': ['chroniques', 29],
        'I Chroniques': ['chroniques', 0], 'II Chroniques': ['chroniques', 29], 'I Rois': ['rois', 0], 'II Rois': ['rois', 22],
        'Josué': ['josue', 0], 'Juges': ['juges', 0], '1 Samuel': ['samuel', 0], '2 Samuel': ['samuel', 31], 'I Samuel': ['samuel', 0], 'II Samuel': ['samuel', 31],
        'Proverbes': ['proverbes', 0], 'Job': ['job', 0], 'Cantique des Cantiques': ['cantique', 0], 'Qohélet': ['qohelet', 0], 'Ecclésiaste': ['qohelet', 0],
        // Les douze petits prophètes : un seul fichier, chapitres numérotés d'un seul tenant (mêmes rangs que js/nakhRefs.js, `first`).
        'Osée': ['douze', 0], 'Joël': ['douze', 14], 'Amos': ['douze', 18], 'Abdias': ['douze', 27], 'Jonas': ['douze', 28], 'Michée': ['douze', 32], 'Nahum': ['douze', 39],
        'Habacuc': ['douze', 42], 'Sophonie': ['douze', 45], 'Aggée': ['douze', 48], 'Malachie': ['douze', 64]
    };
    // Le Michné Torah du Rambam (data/sefarim/rambam) : une « loi » (Hilkhot X) → son rang dans les parties du livre (data/sefarim/index.json, `parts`, depuis 0).
    // Les noms sont écrits sans accents, sans apostrophes, sans tirets ni espaces, en minuscules : les graphies de l'application varient (Téchouva, Teshouva, Techouva…).
    var RAMBAM_PARTS = [
        [4, 'yessodehatorah yesodeihatorah yesodeytorah yessodeitorah fondementsdelatorah'], [5, 'deot comportements traitsdecaractere'],
        [6, 'talmoudtorah talmudtorah etudedelatorah'], [7, 'avodazara idolatrie'], [8, 'techouva teshouva teshuva repentir'], [9, 'chema shema lectureduchema'],
        [10, 'tefila tefilah priere prieres'], [11, 'tefilin mezouza mezuza sefertorah teffilin'], [12, 'tsitsit tzitzit'], [13, 'benedictions berakhot brakhot'],
        [14, 'mila circoncision'], [15, 'sedertefilot ordredesprieres'], [16, 'chabbat shabbat'], [17, 'erouvin eruvin'], [18, 'kippour yomkippour chevitatassor shevitatassor'],
        [19, 'yomtov chevitatyomtov joursdefete'], [20, 'hamets hametsetmatsa matsa'], [21, 'chofar shofar soucca souccah succa loulav'], [22, 'chekalim shekalim sicles'],
        [23, 'kiddouchhahodech kiddouchhachodech sanctificationdumois'], [24, 'jeunes taanit taaniot taaniyot'], [25, 'meguila megila hanouka chanouka meguilahanouka meguilaethanouka'],
        [26, 'ichout ishut mariage'], [27, 'gerouchin gerushin divorce'], [28, 'yibboum yiboum levirat'], [29, 'naara'], [30, 'sota'], [31, 'issoureibia issureibia unionsinterdites'],
        [32, 'maakhalotassourot maakhalotassurot alimentsinterdits'], [33, 'chehita shehita abattage'], [34, 'chevouot shevuot serments'], [35, 'nedarim voeux'], [36, 'nazir naziréat naziriat'],
        [37, 'arakhin erkhin'], [38, 'kilayim melanges'], [39, 'matnotaniyim matnotaniim donsauxpauvres'], [40, 'terumot teroumot'], [41, 'maasrot maasserot'], [42, 'maasersheni'],
        [43, 'bikourim bikurim'], [44, 'chemita shemita yovel'], [45, 'bethabehira bethabehirah'], [46, 'kleihamikdach kleihamikdash kelehamikdach kelehamikdash klehamikdash'],
        [47, 'biathamikdach biathamikdash'], [48, 'issourmizbeach issuremizbeach'], [49, 'maasehakorbanot'], [50, 'temidimoumoussafin temidimoumusafim'], [51, 'pesoulemoukdachin'],
        [52, 'avodatyomhakippourim'], [53, 'meila'], [54, 'korbanpessah korbanpesach'], [55, 'haguiga hagiga'], [56, 'bekhorot'], [57, 'chegagot shegagot'], [58, 'mehousserekapara'],
        [59, 'temoura temura'], [60, 'tumatmet toumatmet'], [61, 'parahadouma paraaduma'], [62, 'tumattsaraat toumattsaraat tumatsaraat'], [63, 'metamemichkavoumoshav'],
        [64, 'chearavotatouma'], [65, 'tumatokhlin'], [66, 'keilim kelim'], [67, 'mikvaot'], [68, 'nizkeimamon dommagesauxbiens'], [69, 'gneiva vol'], [70, 'gzelaveaveida brigandage objetsperdus'], [71, 'hovelumazik blessures degats'],
        [72, 'rotseach rotsea meurtre'], [73, 'mekhira vente'], [74, 'zekhiaoumatana'], [75, 'chekhenim shekhenim voisins'], [76, 'sheluhinveshutafin'], [77, 'avadim esclaves'], [78, 'sekhirout sekhirut location salariat'],
        [79, 'sheelaoupikadon'], [80, 'malveveloveh'], [81, 'toenvenitan'], [82, 'nahalot heritages'], [83, 'sanhedrin peines'], [84, 'edout edut temoignage'], [85, 'mamrim'], [86, 'avel deuil'],
        [87, 'melakhim rois roisetguerres']
    ];
    var RAMBAM_BY_NAME = {};
    RAMBAM_PARTS.forEach(function (p) { p[1].split(' ').forEach(function (n) { RAMBAM_BY_NAME[n] = p[0]; }); });
    // « Rambam, lois de la Méguila », « Maïmonide, Lois des Rois », « Rambam, Mishné Torah, Hilkhot Teshouva », « Hilkhot Melakhim », « Rambam, Téchouva » → rang de la partie, ou null.
    // Sans « Rambam »/« Maïmonide » devant, il faut « Lois » ou « Hilkhot » (un nom seul comme « Rois » ne dit rien).
    function rambamPartOf(label) {
        var s = String(label).trim(), prefixed = /^(?:Rambam|Maïmonide)\b[,\s]*/i.test(s);
        s = s.replace(/^(?:Rambam|Maïmonide)\b[,\s]*/i, '').replace(/^(?:Mishné|Michné|Mishneh) Torah,?\s*/i, '');
        var keyword = /^(?:lois|hilkhot|hilchot)\s+/i.test(s);
        if (!prefixed && !keyword) return null;
        s = s.replace(/^(?:lois|hilkhot|hilchot)\s+/i, '').replace(/^(?:de la|de l['’]|des|du|de|d['’]|sur l['’]|sur les|sur la|sur)\s*/i, '');
        var key = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'‘`´ʼ\-\s.]/g, '').replace(/œ/g, 'oe');
        return Object.prototype.hasOwnProperty.call(RAMBAM_BY_NAME, key) ? RAMBAM_BY_NAME[key] : null;
    }
    // Les autres ouvrages de la bibliothèque (data/sefarim/index.json) cités par leur numéro : { book, part (rang de la partie), chapter (depuis 1) } ou null.
    // Kitsour Choulhan Aroukh (le siman, puis le se'if), Séfer ha-'Hinoukh (la mitsva), Tanya (chapitre de Likoutei Amarim), Messilat Yecharim (chapitre), Kuzari (le maamar).
    var APOS = "[’'‘]";
    var WORK_FORMS = [
        [new RegExp('^(?:Séfer |Sefer )?(?:ha-?)?' + APOS + '?Hinoukh,\\s*mitsva\\s+(\\d+)$', 'i'), 'hinoukh', 2, 1],
        [new RegExp('^Abrégé du Choul' + APOS + '?han Arou' + APOS + '?(?:kh|h|k),\\s+(\\d+)$', 'i'), 'kitsour', 0, 1],
        [new RegExp('^(?:Le )?Kitsour Choul' + APOS + '?han Arou' + APOS + '?(?:kh|h|k)\\s+(\\d+)(?::(\\d+))?$', 'i'), 'kitsour', 0, 1],
        [/^Tanya \(Likoutei Amarim\),?\s*chapitre\s+(\d+)$/i, 'tanya', 3, 1],
        [/^Messilat Yecharim,?\s*chapitre\s+(\d+)$/i, 'messilat', 1, 1],
        [/^(?:Rabbi Yéhouda Halévi,\s*)?Kuzari,?\s*(I{1,3}|IV|V|[1-5])[:,]\s*(\d+)$/, 'kouzari', 0, 'maamar']
    ];
    var ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
    function workRefOf(text) {
        var s = String(text).trim();
        // Le Zohar, par tome et page classique, ou par parasha et page (js/zoharCore.js) : le lien ouvre le chapitre où commence la page.
        var z = /^Zohar\b/.test(s) ? ZOHAR.refOf(s) : null;
        if (z) return { book: 'zohar', part: z.part, chapter: z.chapter, para: z.para };
        for (var i = 0; i < WORK_FORMS.length; i++) {
            var m = WORK_FORMS[i][0].exec(s);
            if (!m) continue;
            var n = WORK_FORMS[i][3] === 'maamar' ? (ROMAN[m[1]] || parseInt(m[1], 10)) : parseInt(m[1], 10);
            return { book: WORK_FORMS[i][1], part: WORK_FORMS[i][2], chapter: n, para: (WORK_FORMS[i][3] === 'maamar' || WORK_FORMS[i][1] === 'kitsour') && m[2] ? parseInt(m[2], 10) - 1 : undefined };
        }
        return null;
    }
    // Une source qui mêle versets, Talmud et Michna (Zacharie 8:19 ; Jérémie 40-41 ; Roch Hachana 18b, Lévitique 16:31 et 23:28-32) → des morceaux dans l'ordre,
    // séparateurs compris : { text } (texte seul), { text, type: 'verse', book, chapter (1 = premier du livre), from?, to? } ou { text, type: 'source', source (parseSource) }.
    // Un morceau sans nom de livre (23:26-32) garde le livre du précédent ; Yoma 73b-74a mène à la première page.
    function parseSources(str) {
        var book = null, rambam = null, lastWork = null;
        return String(str).split(/(\s*;\s*|\s+et\s+)/).filter(function (p) { return p !== ''; }).map(function (part) {
            if (/^\s*;\s*$|^\s+et\s+$/.test(part)) return { text: part };
            var m = /^(?:(.+?)\s+)?(\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?(?:,\d+)*$/.exec(part), c = /^(.+?)\s+(\d+)(?:-\d+)?$/.exec(part);
            var name = m ? m[1] : c ? c[1] : /^livre des Lamentations$/.test(part) ? part : null;
            // Un autre ouvrage de la bibliothèque : { type: 'work', book, part, chapter } ; « 28:9 et 28:12 » : le second morceau garde l'ouvrage (Kitsour : le siman avant « : »).
            var wk = workRefOf(part);
            if (!wk && lastWork && lastWork.book === 'kitsour' && /^\d+:\d+$/.test(part)) wk = { book: 'kitsour', part: 0, chapter: parseInt(part, 10), para: parseInt(part.split(':')[1], 10) - 1 };
            if (wk) { book = null; rambam = null; lastWork = wk; return { text: part, type: 'work', book: wk.book, part: wk.part, chapter: wk.chapter, para: wk.para }; }
            lastWork = null;
            // Le Rambam (Michné Torah) : { type: 'rambam', part (rang), chapter (depuis 1), halakha } ; « 1:4 » après « Téchouva 8:1 et » garde la loi du précédent.
            var rp = m && m[1] ? rambamPartOf(m[1]) : null;
            if (m && !m[1] && rambam !== null) rp = rambam;
            if (rp !== null) { book = null; rambam = rp; return { text: part, type: 'rambam', part: rp, chapter: parseInt(m[2], 10), halakha: parseInt(m[3], 10), para: parseInt(m[3], 10) - 1 }; }
            rambam = null;
            if (name) {
                var place = BOOK_IDS[name] ? [BOOK_IDS[name], 0] : OTHER_BOOKS[name];
                if (!place) {
                    book = null;
                    var src = parseSource(part.replace(/^(.+ \d+[ab])-\d+[ab]$/, '$1'));
                    return src && src.type !== 'y' ? { text: part, type: 'source', source: src } : { text: part };
                }
                book = place;
            } else if (!m) {
                var s2 = parseSource(part.replace(/^(.+ \d+[ab])-\d+[ab]$/, '$1'));
                if (s2 && s2.type !== 'y') { book = null; return { text: part, type: 'source', source: s2 }; }
                return { text: part };
            }
            if (!book) return { text: part };
            if (m) {
                var from = parseInt(m[3], 10);
                // « Isaïe 55:6–56:8 » (sur deux chapitres) : le lien ouvre le premier chapitre, du verset de départ jusqu'à sa fin (`to` très grand : le repère s'arrête au dernier verset).
                return { text: part, type: 'verse', book: book[0], chapter: book[1] + parseInt(m[2], 10), from: from, to: m[4] ? 9999 : m[5] ? parseInt(m[5], 10) : from };
            }
            return { text: part, type: 'verse', book: book[0], chapter: book[1] + (c ? parseInt(c[2], 10) : 1) };
        });
    }

    // Le nom français d'un traité (tel qu'il est dans js/commandmentsSourcesData.js) → identifiant des lecteurs du Talmud et de la Michna.
    var TRACTATE_IDS = {
        "'Haguiga": 'chagigah',
        "'Hala": 'challah',
        "'Houlin": 'chullin',
        'Arakhin': 'arakhin',
        'Avoda Zara': 'avodah-zarah',
        'Avot': 'avot',
        'Taanit': 'taanit',
        'Rosh Hachana': 'rosh-hashanah',
        'Bava Batra': 'bava-batra',
        'Bava Kama': 'bava-kamma',
        'Bava Métsia': 'bava-metzia',
        'Beitsa': 'beitzah',
        'Bikourim': 'bikkurim',
        'Békhorot': 'bekhorot',
        'Bérakhot': 'berakhot',
        'Chabbat': 'shabbat',
        "Chevi'it": 'sheviit',
        "Chevou'ot": 'shevuot',
        'Chékalim': 'shekalim',
        'Demaï': 'demai',
        'Guitin': 'gittin',
        'Horayot': 'horayot',
        'Kiddouchin': 'kiddushin',
        'Kilayim': 'kilayim',
        'Kinim': 'kinnim',
        'Kélim': 'kelim',
        'Kéritot': 'keritot',
        'Kétoubot': 'ketubot',
        "Ma'asrot": 'maasrot',
        "Ma'asser Chéni": 'maaser-sheni',
        'Makhchirin': 'makhshirin',
        'Makkot': 'makkot',
        'Meïla': 'meilah',
        'Midot': 'middot',
        "Mikva'ot": 'mikvaot',
        'Moéd Katan': 'moed-katan',
        'Méguila': 'megillah',
        'Ménahot': 'menachot',
        'Nazir': 'nazir',
        'Nidda': 'niddah',
        'Nédarim': 'nedarim',
        "Nég'aïm": 'negaim',
        'Ohalot': 'oholot',
        'Okétsin': 'oktzin',
        'Orla': 'orlah',
        'Para': 'parah',
        "Pessa'him": 'pesachim',
        'Péa': 'peah',
        'Roch Hachana': 'rosh-hashanah',
        'Sanhédrin': 'sanhedrin',
        'Sota': 'sotah',
        'Soukka': 'sukkah',
        "Ta'anit": 'taanit',
        'Tamid': 'tamid',
        'Téharot': 'tahorot',
        'Témoura': 'temurah',
        'Térumot': 'terumot',
        'Tévoul Yom': 'tevul-yom',
        'Yadaïm': 'yadayim',
        'Yoma': 'yoma',
        'Yévamot': 'yevamot',
        'Zavim': 'zavim',
        'Zévahim': 'zevachim',
        'Édouyot': 'eduyot',
        'Érouvin': 'eruvin'
    };

    // L'adresse d'un passage du Talmud de Jérusalem sur Sefaria (l'app n'a pas de lecteur pour lui) : « Jerusalem_Talmud_Peah.8.1 » pour le chapitre 8, halakha 1 de Péa.
    function sefariaYerushalmiUrl(id, chapter, halakha) {
        var name = id.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join('_');
        return 'https://www.sefaria.org/Jerusalem_Talmud_' + name + '.' + chapter + '.' + halakha;
    }

    // Une source talmudique (« Chevou'ot 21a », « Michna Péa 7:2 », « Talmud de Jérusalem, Péa 8:1 ») :
    // { type: 'b', id, label } (Talmud de Babylone, label « 21a »), { type: 'm', id, chapter, mishna } (Michna) ou { type: 'y', id, text, url } (Talmud de Jérusalem : pas de lecteur dans l'app, un lien vers Sefaria).
    // null si le traité est inconnu.
    // Le Choul'han Aroukh, le Rema et la Michna Broura cités dans un texte : « Choulhan Aroukh, Ora’h ’Haïm 493:2 », « Rema, Yoré Dé'a 376:4 », « (Choul'han 'Aroukh 168, 13) »,
    // « Michna Beroura 4:10 » (siman et se'if katan), « Hochen Michpat § 388, seif 9 », « (Ora'h 'Haïm 686:2) ». Sans partie nommée : Ora'h 'Haïm.
    // Les autres ouvrages qui citent les mêmes parties (Tour, Kaf Ha'haïm, Igrot Moshé, 'Aroukh haChoulhan, Choul'han Aroukh HaRav…) restent du texte, le Kitsour a son propre lien.
    var SA_SIMANIM = { 'orah-haim': 697, 'yoreh-deah': 403, 'even-haezer': 178, 'hochen-michpat': 427 };   // vérifié contre data/choulhan/index.json
    var SA_PART_RE = '(?:[’\'‘]?Ora[’\'‘]?h [’\'‘]?Ha[ïi](?:m|im)|Orah [’\'‘]?Ha(?:ïm|yim)|Yor[ée] D[ée](?:[’\'‘]?a)?|Even [Hh]a[’\'‘]?[ÉEé]zer|[’\'‘]?Hochen Michpat|(?:OH|YD|EH|HM)(?= \\d))';
    var SA_NAME_RE = '(?:Choul[’\'‘]?h(?:[’\'‘])?an|Shoulhan|Shulchan) [’\'‘]?Arou(?:[’\'‘]?kh|[’\'‘]h|kh|k)(?![\\p{L}’\'‘]| [Hh]a ?Rav)';
    var SA_ANCHOR = new RegExp(
        '(?:(?<![\\p{L}])(?:Rema|Rama)(?: et (?:le )?(?:Chakh|Taz))?(?:,? glose sur| sur(?: le)?)?(?:\\s*\\(|,)?\\s*(?:(?:le )?' + SA_NAME_RE + ')?' +
        '|' + SA_NAME_RE + '(?: et (?:le )?Rema)?' +
        '|(?<![\\p{L}])(?<mb>Michna B(?:e|é)?roura|Michna Broura|Mishna Beroura)' +
        '|(?=' + SA_PART_RE + '))' +
        '(?:,?\\s*\\(?(?<part>' + SA_PART_RE + '))?', 'gu');
    var SA_NUMBER = /^(?:,\s*chapitres?\s+|\s+chapitres?\s+|,\s*(?:§|section)\s*|\s*§\s*|\s*\(\s*§?\s*|,\s*|\s+)(\d{1,3})(?![\dab\p{L}])/u;
    var SA_NEXT = new RegExp('^(\\s*;\\s*|\\s+et(?: au)?\\s+|\\s*,\\s*|\\s+à\\s+)(?:(' + SA_PART_RE + ')\\s+)?(?:§\\s*)?(\\d{1,3})(?![\\dab\\p{L}])(?!\\s+(?:Rois|Samuel|Chroniques|Maccabées))', 'u');
    // Devant une partie citée seule, ces mots disent qu'il s'agit d'un autre livre.
    var SA_OTHER_WORK = /(?:Tour|[Hh]a[’'‘]?[ïi]m|Moshé|Yossef|Toar|Choulhan|Omer [IVX]+|Da[’'‘]at [IVX]+|Kitsour)[\s,(]*$/u;
    function saPartId(name) {
        if (!name) return 'orah-haim';
        return /Yor|YD/.test(name) ? 'yoreh-deah' : /Even|EH/.test(name) ? 'even-haezer' : /Hochen|HM/.test(name) ? 'hochen-michpat' : 'orah-haim';
    }
    // Ce qui suit un siman : « :2 », « :1-2 », « , 13 » (plus petit que le siman : un se'if ; plus grand : un autre siman), « , au paragraphe 12 », « , seif 7 ».
    function saSeif(rest, siman) {
        var m = /^(?::(\d{1,3})(?:[-–](\d{1,3}))?|,?\s*(?:au )?(?:paragraphe|par\.|seif|§)\s*(\d{1,3}))/.exec(rest);
        if (m) return { seif: parseInt(m[1] || m[3], 10), length: m[0].length };
        m = /^, (\d{1,3})(?![\d:]|\p{L})/u.exec(rest);
        if (m && parseInt(m[1], 10) < siman) return { seif: parseInt(m[1], 10), length: m[0].length };
        m = /^[-–](\d{1,3})(?![\d:])/.exec(rest);   // « 610-614 » : le lien ouvre le premier
        return { seif: 0, length: m ? m[0].length : 0 };
    }
    // Le texte découpé : des morceaux { text } et { text, type: 'choulhan', part, siman, seif? (depuis 1), katan? (Michna Broura, depuis 1) }.
    function parseChoulhan(str) {
        str = String(str);
        var out = [], done = 0, m;
        SA_ANCHOR.lastIndex = 0;
        while ((m = SA_ANCHOR.exec(str))) {
            if (!m[0]) SA_ANCHOR.lastIndex = m.index + 1;
            if (m.index < done) continue;
            var head = m[0], mb = !!m.groups.mb, part = m.groups.part;
            var before = str.slice(0, m.index);
            var bare = !head || new RegExp('^' + SA_PART_RE, 'u').test(head);   // une partie citée seule
            if (bare && (/[\p{L}]$/u.test(before) || SA_OTHER_WORK.test(before))) continue;
            if (head && /(?:Kitsour|Abrégé du|[Hh]a ?)\s*$/.test(before) && !/^(?:Rema|Rama)/.test(head)) continue;
            if (!head) {   // partie citée seule : on lit son nom
                var alone = new RegExp('^' + SA_PART_RE, 'u').exec(str.slice(m.index));
                if (!alone) continue;
                part = head = alone[0];
                SA_ANCHOR.lastIndex = m.index + head.length;
            }
            var at = m.index + head.length, n = SA_NUMBER.exec(str.slice(at));
            if (!n && /[\s(]$/.test(head)) n = /^(\d{1,3})(?![\dab\p{L}])/u.exec(str.slice(at));   // « Rema 493:2 » : l'espace fait déjà partie de l'ancre
            if (!n) continue;
            var id = mb ? 'orah-haim' : saPartId(part), start = m.index, end = at + n[0].length, siman = parseInt(n[1], 10);
            for (;;) {
                var s = saSeif(str.slice(end), siman);
                end += s.length;
                var piece = str.slice(start, end);   // « Le Rema (181:10) » : la parenthèse fermante reste avec le lien
                if (str.charAt(end) === ')' && piece.split('(').length > piece.split(')').length) end++;
                if (siman >= 1 && siman <= SA_SIMANIM[id]) {
                    if (start > done) out.push({ text: str.slice(done, start) });
                    var seg = { text: str.slice(start, end), type: 'choulhan', part: id, siman: siman };
                    if (s.seif) seg[mb ? 'katan' : 'seif'] = s.seif;
                    if (mb) seg.mb = true;
                    out.push(seg);
                    done = end;
                }
                var next = SA_NEXT.exec(str.slice(end));
                if (!next) break;
                if (next[2]) id = saPartId(next[2]);
                start = end + next[1].length;
                end += next[0].length;
                siman = parseInt(next[3], 10);
            }
            SA_ANCHOR.lastIndex = Math.max(SA_ANCHOR.lastIndex, end);
        }
        if (done < str.length || !out.length) out.push({ text: str.slice(done) });
        return out;
    }

    function parseSource(str) {
        var m = /^Talmud de Jérusalem, (.+) (\d+):(\d+)$/.exec(str);
        if (m) return TRACTATE_IDS[m[1]] ? { type: 'y', id: TRACTATE_IDS[m[1]], text: str, url: sefariaYerushalmiUrl(TRACTATE_IDS[m[1]], m[2], m[3]) } : null;
        m = /^Michna (.+) (\d+):(\d+)$/.exec(str);
        if (m) return TRACTATE_IDS[m[1]] ? { type: 'm', id: TRACTATE_IDS[m[1]], chapter: parseInt(m[2], 10), mishna: parseInt(m[3], 10), text: str } : null;
        m = /^(.+) (\d+[ab])$/.exec(str);
        if (m) return TRACTATE_IDS[m[1]] ? { type: 'b', id: TRACTATE_IDS[m[1]], label: m[2], text: str } : null;
        return null;
    }

    return {
        SETS: SETS, LISTS613: LISTS613, KARET_CASES: KARET_CASES,
        getSet: getSet, itemsOf: itemsOf, itemKey: itemKey, fieldsOf: fieldsOf, neighbor: neighbor,
        kindsOf: kindsOf, list613: list613, groupOf: groupOf, search613: search613, normalize: normalize, briefAddsInfo: briefAddsInfo,
        SANCTION_CODES: SANCTION_CODES, SANCTION_FILTERS: SANCTION_FILTERS, sanctionOf: sanctionOf, matchesSanction: matchesSanction,
        parseVerseRef: parseVerseRef, parseSources: parseSources, parseChoulhan: parseChoulhan, rambamPartOf: rambamPartOf, workRefOf: workRefOf, parseSource: parseSource, TRACTATE_IDS: TRACTATE_IDS
    };
});
