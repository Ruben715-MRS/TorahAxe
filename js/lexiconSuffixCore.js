// =========================================================================
// === TORAHAXE — DICTIONNAIRE HÉBREU : LES FORMES À SUFFIXE (prépositions et noms), sans DOM ===
// =========================================================================
// Un mot touché dans un verset comme עָלֵינוּ n'est pas « sur » : c'est « sur nous ». Ce module reconnaît, dans un mot vocalisé, un préfixe courant (ו « et », ב « dans »,
// ל « à », כ « comme », מ « de »), puis un suffixe pronominal (moi, toi, lui, elle, nous, vous, eux, elles), et rend la forme entière traduite : { form, fr, kind, entry, ... }.
//  - Prépositions et particules : par une table de radicaux sûrs (עַל, אֶל, אַחֲרֵי, בֵּין, אֵת, עִם, עַד, תַּחַת, לְ, בְּ, כְּ…), les formes irrégulières de מִן étant écrites en toutes lettres.
//  - Noms : le radical (consonnes) est cherché dans le dictionnaire ; la finale vocalisée dit si le nom est au singulier (בֵּיתוֹ « sa maison ») ou au pluriel (בָּנָיו « ses fils »).
//    Le sens vient de la première traduction du dictionnaire ; le genre du nom (m. ou f.) donne « son » ou « sa », le pluriel français est régulier ou, pour quelques mots, écrit à la main.
// Les voyelles servent à confirmer le suffixe : sans elles (texte non vocalisé), rien n'est proposé (on ne devine pas). Un mot qui est déjà un mot du dictionnaire tel quel
// n'est jamais découpé (שַׁדַּי, עוֹלָם). Un seul endroit pour les règles : ici ; l'écran (js/app/reader-lookup.js) n'a qu'à afficher ce qui est rendu.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./lexiconCore.js'));
    else root.LexiconSuffix = factory(root.LexiconCore);
})(typeof self !== 'undefined' ? self : this, function (Lexicon) {
    'use strict';

    var norm = Lexicon.normalizeHebrew;

    // « עָלֵינוּ » sans cantillation, sans méteg ni maqaf (les voyelles et le daguesh restent).
    function clean(word) {
        return String(word == null ? '' : word).replace(/[\u0591-\u05AF\u05BD\u05BE\u05BF\u05C0\u05C3\u05C4\u05C5\u05C6]/g, '').replace(/\u05C7/g, '\u05B8');
    }

    // Le mot tel que les règles le lisent : sans points du chin ni du sin (ils s'intercalent entre la lettre et sa voyelle), et sans daguesh sauf celui du chourouk (וּ) et du mapik (הּ).
    function core(text) {
        return clean(text).replace(/[\u05C1\u05C2]/g, '').replace(/([וה])\u05BC/g, '$1\u0001').replace(/\u05BC/g, '').replace(/\u0001/g, '\u05BC');
    }

    var PRONOUNS = { s1: 'moi', ms2: 'toi', fs2: 'toi', ms3: 'lui', fs3: 'elle', p1: 'nous', mp2: 'vous', fp2: 'vous', mp3: 'eux', fp3: 'elles' };
    var OBJECTS = { s1: 'me', ms2: 'te', fs2: 'te', ms3: 'le', fs3: 'la', p1: 'nous', mp2: 'vous', fp2: 'vous', mp3: 'les', fp3: 'les' };
    // Les possessifs : [masculin, féminin, pluriel].
    var POSSESSIVES = {
        s1: ['mon', 'ma', 'mes'], ms2: ['ton', 'ta', 'tes'], fs2: ['ton', 'ta', 'tes'], ms3: ['son', 'sa', 'ses'], fs3: ['son', 'sa', 'ses'],
        p1: ['notre', 'notre', 'nos'], mp2: ['votre', 'votre', 'vos'], fp2: ['votre', 'votre', 'vos'], mp3: ['leur', 'leur', 'leurs'], fp3: ['leur', 'leur', 'leurs']
    };

    // Les suffixes, reconnus à la finale vocalisée du mot (les finales ך ם ן sont écrites telles quelles) ; `skel` : les consonnes du suffixe, ramenées aux lettres ordinaires ;
    // `pl` : le suffixe du pluriel (le « י » du pluriel précède le suffixe : בָּנָיו) ; `hiriq` : la voyelle i devant le י, réservée aux noms de parenté (אָבִינוּ, אָחִיו).
    var SUFFIXES = [
        { re: /\u05B5\u05D9\u05E0\u05D5\u05BC$/, skel: 'ינו', who: ['p1'], pl: true },
        { re: /\u05B5\u05D9\u05DB\u05B6\u05DD$/, skel: 'יכמ', who: ['mp2'], pl: true },
        { re: /\u05B5\u05D9\u05DB\u05B6\u05DF$/, skel: 'יכנ', who: ['fp2'], pl: true },
        { re: /\u05B5\u05D9\u05D4\u05B6\u05DD$/, skel: 'יהמ', who: ['mp3'], pl: true },
        { re: /\u05B5\u05D9\u05D4\u05B6\u05DF$/, skel: 'יהנ', who: ['fp3'], pl: true },
        { re: /\u05B8\u05D9\u05D5$/, skel: 'יו', who: ['ms3'], pl: true },
        { re: /\u05B6\u05D9\u05D4\u05B8$/, skel: 'יה', who: ['fs3'], pl: true },
        { re: /\u05B6\u05D9\u05DA\u05B8\u05BC?$/, skel: 'יכ', who: ['ms2'], pl: true },
        { re: /\u05B7\u05D9\u05B4\u05DA\u05B0?$/, skel: 'יכ', who: ['fs2'], pl: true },
        { re: /\u05B7\u05D9$/, skel: 'י', who: ['s1'], pl: true },
        { re: /\u05B4\u05D9\u05E0\u05D5\u05BC$/, skel: 'ינו', who: ['p1'], pl: true, hiriq: true },
        { re: /\u05B4\u05D9\u05D5$/, skel: 'יו', who: ['ms3'], pl: true, hiriq: true },
        { re: /\u05B4\u05D9\u05DA\u05B8\u05BC?$/, skel: 'יכ', who: ['ms2'], pl: true, hiriq: true },
        { re: /\u05B4\u05D9\u05D4\u05B8$/, skel: 'יה', who: ['fs3'], pl: true, hiriq: true },
        { re: /\u05B4\u05D9\u05DB\u05B6\u05DD$/, skel: 'יכמ', who: ['mp2'], pl: true, hiriq: true },
        { re: /\u05B4\u05D9\u05D4\u05B6\u05DD$/, skel: 'יהמ', who: ['mp3'], pl: true, hiriq: true },
        { re: /\u05DB\u05B6\u05DD$/, skel: 'כמ', who: ['mp2'] },
        { re: /\u05DB\u05B6\u05DF$/, skel: 'כנ', who: ['fp2'] },
        { re: /\u05D4\u05B6\u05DD$/, skel: 'המ', who: ['mp3'] },
        { re: /\u05D4\u05B6\u05DF$/, skel: 'הנ', who: ['fp3'] },
        { re: /[\u05B4-\u05B9\u05BB]\u05E0\u05D5\u05BC$/, skel: 'נו', who: ['p1'] },
        { re: /\u05DA\u05B8\u05BC?$/, skel: 'כ', who: ['ms2'] },
        { re: /\u05B8\u05DA\u05B0$/, skel: 'כ', who: ['fs2'], prepOnly: true },
        { re: /(?:\u05D5\u05B9|\u05B9\u05D5)$/, skel: 'ו', who: ['ms3'] },
        { re: /\u05D4\u05BC$/, skel: 'ה', who: ['fs3'] },
        { re: /\u05B8\u05DD$/, skel: 'מ', who: ['mp3'] },
        { re: /\u05B8\u05DF$/, skel: 'נ', who: ['fp3'] },
        { re: /\u05B4\u05D9$/, skel: 'י', who: ['s1'] }
    ];

    // Les prépositions et particules : radical (consonnes) → les emplois possibles.
    //  - fr : une ou deux traductions ; strong : numéro de Strong du dictionnaire (ou null s'il n'a pas d'entrée) ; name, tr : la forme sans suffixe, pour la ligne « de … » ;
    //  - cls : 'pl' (suffixes en « י » : עָלָיו) ou 'sg' (עִמּוֹ), sinon les deux ; first : la première voyelle exigée (עִם « avec » n'est pas עַם « peuple ») ; object : « le, la, les ».
    var PREPOSITIONS = {
        'על': [{ fr: ['sur'], strong: 'H5921', cls: 'pl' }],
        'אל': [{ fr: ['vers'], strong: 'H413', cls: 'pl' }],
        'אחר': [{ fr: ['après', 'derrière'], strong: 'H310', cls: 'pl' }],
        'תחת': [{ fr: ['sous'], strong: 'H8478', cls: 'pl' }],
        'בינ': [{ fr: ['entre'], strong: 'H996' }],
        'עמ': [{ fr: ['avec'], strong: 'H5973', cls: 'sg', first: /^\u05E2\u05B4/ }],
        'עמד': [{ fr: ['avec'], strong: 'H5973', cls: 'sg', first: /^\u05E2\u05B4/ }],
        'את': [{ fr: ['avec'], strong: 'H854', cls: 'sg', first: /^\u05D0\u05B4/ }, { fr: ['le'], strong: 'H853', cls: 'sg', first: /^\u05D0[\u05B6\u05B9]/, object: true }],
        'אות': [{ fr: ['le'], strong: 'H853', cls: 'sg', object: true }],
        'ל': [{ fr: ['à', 'pour'], strong: null, cls: 'sg', first: /^\u05DC(?:[\u05B0\u05B4\u05B7\u05B8\u05B6]|\u05D5\u05B9)/, name: 'לְ', tr: 'lĕ' }],
        'ב': [{ fr: ['en', 'avec'], strong: null, cls: 'sg', first: /^\u05D1(?:[\u05B0\u05B4\u05B7\u05B8\u05B6]|\u05D5\u05B9)/, name: 'בְּ', tr: 'bĕ' }]
    };
    // מִן : ses formes ne sont pas régulières, on les lit en toutes lettres (consonnes) → les personnes.
    var MIN_FORMS = { 'ממני': ['s1'], 'ממכ': ['ms2', 'fs2'], 'ממנו': ['ms3', 'p1'], 'ממנה': ['fs3'], 'מכמ': ['mp2'], 'מכנ': ['fp2'], 'מהמ': ['mp3'], 'מהנ': ['fp3'] };

    // Quelques noms dont le radical, une fois le suffixe ôté, n'est pas la forme du dictionnaire.
    var STEM_ALIASES = { 'אלה': 'אלהימ', 'פ': 'פה', 'פנ': 'פנימ', 'אחת': 'אחות', 'בנות': 'בת', 'בנת': 'בת' };
    // Les pluriels irréguliers (suffixes en « י ») : יָמֶיךָ « tes jours » (יוֹם), בָּתֵּינוּ « nos maisons » (בַּיִת), עָרֶיהָ « ses villes », אֲנָשָׁיו « ses hommes », נָשָׁיו « ses femmes ».
    var PLURAL_ALIASES = { 'ימ': 'יומ', 'בת': 'בית', 'ער': 'עיר', 'אנש': 'איש', 'נש': 'אשה' };
    // Les noms mieux dits autrement qu'avec la première traduction du dictionnaire : sg, pl (le pluriel français), f (féminin), custom (une phrase par personne).
    var NOUN_FR = {
        H430: { sg: 'Dieu', pl: 'dieux', plAsSg: true }, H6440: { sg: 'visage' }, H4325: { sg: 'eau', pl: 'eaux', f: true }, H8064: { sg: 'ciel', pl: 'cieux' },
        H905: { afterLamed: true, custom: { s1: 'moi seul', ms2: 'toi seul', fs2: 'toi seule', ms3: 'lui seul', fs3: 'elle seule', p1: 'nous seuls', mp2: 'vous seuls', mp3: 'eux seuls' } },
        H5869: { sg: 'œil', pl: 'yeux', f: true },
        H3605: { first: /^\u05DB[\u05BB\u05B9]/, custom: { p1: 'nous tous', mp2: 'vous tous', mp3: 'eux tous', fp3: 'elles toutes', ms3: 'tout entier', fs3: 'tout entière', s1: 'tout moi', ms2: 'tout toi' } }
    };
    var IRREGULAR_PLURALS = { 'œil': 'yeux', 'ciel': 'cieux' };
    var VOWEL_START = /^[aeiouyhàâäéèêëîïôöùûüœ]/i;

    function pluralize(word) {
        if (IRREGULAR_PLURALS[word]) return IRREGULAR_PLURALS[word];
        if (/[sxz]$/.test(word)) return word;
        if (/^(?:bijou|caillou|chou|genou|hibou|joujou|pou)$/.test(word)) return word + 'x';
        if (/(?:eau|au|eu)$/.test(word) && !/^(?:pneu|bleu)$/.test(word)) return word + 'x';
        if (/al$/.test(word) && !/^(?:bal|chacal|festival|carnaval|régal|récital)$/.test(word)) return word.slice(0, -2) + 'aux';
        return word + 's';
    }

    // Les préfixes qu'un mot à suffixe peut porter : [{ rest (le mot privé de ses préfixes), fr (leur sens), pre (celui qui se lit avec un nom) }]. D'abord sans préfixe.
    var PREFIXES = [
        { re: /^\u05D5[\u05B0\u05B7\u05B8\u05B4\u05BC]+/, fr: 'et', letter: 'ו' },
        { re: /^\u05D1[\u05B0\u05B4\u05B7\u05B8\u05B6\u05BC]+/, fr: 'dans', letter: 'ב' },
        { re: /^\u05DC[\u05B0\u05B4\u05B7\u05B8\u05B6]+/, fr: 'à', letter: 'ל' },
        { re: /^\u05DB[\u05B0\u05B4\u05B7\u05B8\u05B6\u05BC]+/, fr: 'comme', letter: 'כ' },
        { re: /^\u05DE[\u05B4\u05B5\u05B6]/, fr: 'de', letter: 'מ' }
    ];
    function prefixOptions(s) {
        var out = [{ rest: s, fr: [], last: null }];
        PREFIXES.forEach(function (p) {
            var m = p.re.exec(s);
            if (!m) return;
            var rest = s.slice(m[0].length);
            out.push({ rest: rest, fr: [p.fr], last: p.fr });
            if (p.letter === 'ו') PREFIXES.forEach(function (q) {
                var m2 = q.letter !== 'ו' && q.re.exec(rest);
                if (m2) out.push({ rest: rest.slice(m2[0].length), fr: [p.fr, q.fr], last: q.fr });
            });
        });
        return out;
    }

    function possessive(who, gender, noun, plural) {
        var row = POSSESSIVES[who];
        if (plural) return row[2];
        if (gender === 'f') return VOWEL_START.test(noun) ? row[0] : row[1];
        if (gender === '?' && row[0] !== row[1]) return row[0] + '/' + row[1];
        return row[0];
    }

    // Le genre du mot FRANÇAIS (pas celui de l'hébreu : « maison » est féminin en français, בַּיִת masculin en hébreu). Pour les mots courants du dictionnaire (au moins 40 occurrences
    // dans la Bible), tout mot absent de cette liste de féminins est masculin ; pour les autres, on ne sait pas et on écrit « son/sa » plutôt que de se tromper.
    var FEMININE = ('maison terre main parole ville année âme femme tête fille nation montagne voix bouche armée sainteté épée mer porte tente guerre famille alliance pierre coudée frontière paix nuit ' +
        'œuvre force faute semence torah offrande gloire paume bête cour oreille lèvre génération entrée justice assemblée sagesse colère lumière vérité loi langue fois aile joie connaissance ' +
        'révolte graisse vigne chair corne prière chèvre grâce bénédiction vallée fosse fin part épaule possession charge fête corde querelle steppe violence forêt odeur louange désolation ' +
        'pensée servante veuve faveur peine dent mesure moisson nudité hauteur éternité planche splendeur vierge montée instruction tour ombre crainte peste fidélité lampe chambre lance jeunesse ' +
        'flèche nourriture jalousie action harpe sécurité ruine côte captivité caverne abondance mort mère sœur table colline détresse abomination longueur largeur faim extrémité peau rencontre ' +
        'bienveillance place récolte intelligence exil rive plaie garde salut prélèvement vanité honte gorge pluie rosée eau cuisse hanche rue route route ville tribu lune étoile ' +
        'teigne lèpre grêle génisse colombe sauterelle poitrine prison manne chaîne brebis femelle queue barbe fleur hâte dîme stèle chasse barre erreur chaux neige pourpre épouvante rentrée valeur épouse espèce olive belle-sœur arme matrice gerbe vigueur rébellion plénitude affliction mite jointure tige cité demeure nourrice louange puissance autorité colonne couronne fumée ceinture robe tunique natte cuve cruche coupe').split(' ').reduce(function (o, w) { o[w] = true; return o; }, {});
    var MASCULINE = ('droit pectoral chandelier jubilé puits déluge bassin voile turban serpent luminaire tas souvenir lobe lendemain fléau rêve siège sel reptile instant gage four buisson crâne refuge piège lit lin sable vol silex sabot pot-de-vin porc lièvre lion poisson seuil cordon cerf étendard prodige départ sacerdoce mal rivage chagrin mélange propitiatoire sein salaire compagnon rachat diadème nid dos reste ravage premier-né mâle socle sac mémorial gendre dépôt doigt biens adversaire homme froid genou péché toit filet quart ' +
        'manteau héritage décret cadre ventre travail tertre sommet orgueil goût conseil bras cou nez matin bétail char officier vêtement pied poids vin sang champ chemin fils frère père roi ' +
        'jour nom cœur peuple serviteur messager prêtre autel lieu feu temps vent souffle cri son fruit grain pays milieu seigneur ennemi sacrifice').split(' ').reduce(function (o, w) { o[w] = true; return o; }, {});
    function genderOf(entry, noun) {
        var over = NOUN_FR[entry.strong];
        if (over && over.f) return 'f';
        var first = String(noun).split(' ')[0];
        if (FEMININE[noun.toLowerCase()] || FEMININE[first.toLowerCase()]) return 'f';
        if (MASCULINE[noun.toLowerCase()] || MASCULINE[first.toLowerCase()]) return 'm';
        if (!/^[a-zà-ÿœ]+(?: [a-zà-ÿœ]+)?$/i.test(noun)) return '?';
        if (entry.occ >= 40) return 'm';
        // Les mots moins courants : les finales qui ne trompent presque jamais.
        if (/(?:tion|sion|té|tié|ée|ure|ance|ence|esse|ette|ade|ie|ille|ise|aine)$/.test(first)) return 'f';
        if (/(?:ment|isme|oir|eur|eau|ier)$/.test(first) && !/^(?:fleur|peur|sueur|valeur|couleur|odeur|douleur|chaleur|splendeur|rancœur|lueur|vigueur|clameur|terreur|fureur|erreur|horreur|grandeur|largeur|longueur|hauteur|profondeur)$/.test(first)) return 'm';
        return '?';
    }

    var byStrongCache = null;
    function byStrong(strong) {
        if (!byStrongCache) { byStrongCache = {}; Lexicon.ENTRIES.forEach(function (e) { byStrongCache[e.strong] = e; }); }
        return byStrongCache[strong] || null;
    }
    var isNoun = function (e) { return /^nom(?: (?:m\.|f\.|m\. pl\.|m\. ou f\.))?$/.test(e.pos); };
    var isName = function (e) { return /^nom (?:propre|\(peuple\))/.test(e.pos); };
    var nounsCache = null, wordsCache = null;
    function nounsByKey(key) {
        if (!nounsCache) { nounsCache = {}; Lexicon.ENTRIES.forEach(function (e) { if (isNoun(e)) (nounsCache[e.key] = nounsCache[e.key] || []).push(e); }); }
        return nounsCache[key] || [];
    }
    // Un mot qui s'écrit exactement comme un mot du dictionnaire (voyelles comprises, sans daguesh ni points du chin), noms propres exceptés (« אָבִי » n'est pas arrêté par
    // le nom d'homme Abi) : il n'est pas découpé. Les voyelles évitent de confondre כֻּלָּם « eux tous » et כָּלַם « être humilié ».
    function plain(text) { return clean(text).replace(/[\u05BC\u05C1\u05C2]/g, ''); }
    function isWord(text) {
        if (!wordsCache) { wordsCache = {}; Lexicon.ENTRIES.forEach(function (e) { if (!isName(e)) wordsCache[plain(e.he)] = true; }); }
        return wordsCache[plain(text)] === true;
    }

    // Les consonnes d'un nom propre → son nombre d'occurrences (le plus grand) ; toutes les écritures de consonnes du dictionnaire.
    var nameCache = null, skeletonCache = null;
    function nameOcc(key) {
        if (!nameCache) { nameCache = {}; Lexicon.ENTRIES.forEach(function (e) { if (isName(e)) nameCache[e.key] = Math.max(nameCache[e.key] || 0, e.occ); }); }
        return nameCache[key] || 0;
    }
    var namesCache = null;
    function isNameWord(text) {
        if (!namesCache) { namesCache = {}; Lexicon.ENTRIES.forEach(function (e) { if (isName(e)) namesCache[plain(e.he)] = true; }); }
        return namesCache[plain(text)] === true;
    }
    function isSkeleton(key) {
        if (!skeletonCache) { skeletonCache = {}; Lexicon.ENTRIES.forEach(function (e) { skeletonCache[e.key] = true; }); }
        return skeletonCache[key] === true;
    }

    // « sacrifice » → « sacrifices » ; « sacrifice de paix » → « sacrifices de paix » (le premier mot) ; une autre locution reste telle quelle, marquée « (pluriel) ».
    function pluralOf(base) {
        if (/^[a-zà-ÿœ]+$/i.test(base)) return pluralize(base);
        var m = /^([a-zà-ÿœ]+) ((?:de|d\u2019|du|des|au|aux|à|en|sans|pour) .+)$/i.exec(base);
        return m ? pluralize(m[1]) + ' ' + m[2] : base + ' (pluriel)';
    }

    // Le nom français d'une entrée, au singulier ou au pluriel : { base, noun, plural }.
    function nounForm(entry, plural) {
        var over = NOUN_FR[entry.strong] || {};
        var plOnly = entry.pos === 'nom m. pl.';
        var base = over.sg || entry.fr[0].replace(/\s*\([^)]*\)/g, '');
        // Un nom toujours au pluriel en hébreu (פָּנִים, אֱלֹהִים) se dit au singulier en français, sauf les eaux et les cieux.
        var isPlural = plural && !over.plAsSg && (!plOnly || !!over.pl);
        var noun = !isPlural ? base : (over.pl || pluralOf(base));
        return { base: base, noun: noun, plural: isPlural };
    }

    function nounGloss(entry, who, plural) {
        var over = NOUN_FR[entry.strong] || {};
        if (over.custom) return over.custom[who] || null;
        var f = nounForm(entry, plural);
        return possessive(who, genderOf(entry, f.base), f.noun, f.plural) + ' ' + f.noun;
    }

    // Les radicaux possibles d'un nom une fois le suffixe ôté : [{ key, plural }] — tel quel, sans « י » final (אָבִיו), « ת » devenu « ה » (תּוֹרָתוֹ → תּוֹרָה) ; sans la finale
    // plurielle « ות » (אֲבוֹתֵינוּ → אָב, מִצְוֹתָיו → מִצְוָה) : alors le nom est au pluriel, même si le suffixe est celui du singulier.
    function stemCandidates(stem, suf, holamBeforeT) {
        if (STEM_ALIASES[stem]) return [{ key: STEM_ALIASES[stem], plural: !!suf.pl && !suf.hiriq || stem === 'בנות' }];
        if (suf.pl && !suf.hiriq && PLURAL_ALIASES[stem]) return [{ key: PLURAL_ALIASES[stem], plural: true }];
        var out = [{ key: stem, plural: !!suf.pl && !suf.hiriq }];
        if (stem.length > 2 && stem.charAt(stem.length - 1) === 'י') out.push({ key: stem.slice(0, -1), plural: !!suf.pl && !suf.hiriq });
        // « ת » final du radical : féminin (תּוֹרָתוֹ → תּוֹרָה) ; mais derrière un holam (ֹת), c'est « ות » écrit sans vav (אֲבֹתָם « leurs pères »).
        if (stem.length > 2 && /ת$/.test(stem)) {
            if (holamBeforeT) out.push({ key: stem.slice(0, -1), plural: true });
            else out.push({ key: stem.slice(0, -1) + 'ה', plural: false });
        }
        if (stem.length === 3) out.push({ key: stem.charAt(0) + stem.charAt(1) + 'ו' + stem.charAt(2), plural: !!suf.pl && !suf.hiriq });   // אֲדֹנִי pour אֲדוֹנִי
        if (stem.length > 3 && /ות$/.test(stem)) {
            var base = stem.slice(0, -2);
            [base, base + 'ה', base + 'וה', base + 'ת'].forEach(function (k) { out.push({ key: k, plural: true }); });
        }
        return out;
    }

    // Les deux (שְׁנֵיהֶם « eux deux ») : un numéral, pas le nom « dent ».
    var BOTH = { p1: 'nous deux', mp2: 'vous deux', fp2: 'vous deux', mp3: 'eux deux', fp3: 'elles deux' };

    // Les formes reconnues avec certitude : [{ form (le mot sans cantillation), fr, kind ('preposition' | 'object' | 'noun'), entry (le mot du dictionnaire, ou null),
    // name (le mot sans suffixe), tr, who (les personnes) }] ; `null` quand le mot n'est pas une forme à suffixe. Les prépositions passent avant les noms.
    function analyze(word) {
        word = String(word == null ? '' : word).split('\u05BE').pop();
        var form = clean(word);
        var s = core(word);
        if (!/[\u05B0-\u05BB]/.test(s) || !/[א-ת]/.test(s)) return null;       // sans voyelles, on ne devine pas
        // Un nom propre (אַבְרָהָם, לָבָן) n'est jamais découpé ; un mot du dictionnaire tel quel (voyelles comprises) non plus, sauf la préposition (בִּי, לוֹ).
        if (isNameWord(s)) return null;
        var exact = isWord(s);
        var results = [];
        var seen = {};
        function add(r) {
            var k = r.kind + '|' + (r.entry ? r.entry.id : r.name) + '|' + r.fr;
            if (r.fr && !seen[k]) { seen[k] = true; results.push(r); }
        }
        var options = exact ? prefixOptions(s).slice(0, 1) : prefixOptions(s);
        var prefixKnown = options.slice(1).some(function (p) { return p.fr.length && (isWord(p.rest) || isSkeleton(norm(p.rest))); }) ||
            (/^\u05D4[\u05B7\u05B8\u05B6]/.test(s) && (isWord(s.slice(2)) || isSkeleton(norm(s.slice(2)))));
        for (var o = 0; o < options.length; o++) {
            var opt = options[o];
            var rest = opt.rest;
            var skel = norm(rest);
            if (skel.length < 2) continue;
            // Sous un préfixe, un mot du dictionnaire (voyelles comprises, ou même consonnes) n'est pas un mot à suffixe (לָהֶם n'est pas ל + הֶם, בְּתוֹךְ n'est pas ב + תּוֹךְ).
            if (opt.fr.length && (isWord(rest) || isNameWord(rest) || isSkeleton(skel))) continue;
            var lead = opt.fr.join(' ');
            lead = lead ? lead + ' ' : '';
            // מִן : ses formes irrégulières.
            var min = MIN_FORMS[skel];
            if (min) {
                var persons = min.filter(function (w) { return w === 'ms2' ? !/\u05DA\u05B0$/.test(rest) : (w === 'fs2' ? /\u05DA\u05B0$/.test(rest) : true); });
                var texts = persons.map(function (w) { return (/^[eé]/.test(PRONOUNS[w]) ? 'd\u2019' : 'de ') + PRONOUNS[w]; }).filter(function (x, i, all) { return all.indexOf(x) === i; });
                if (texts.length) add({ form: form, fr: lead + texts.join(' / '), kind: 'preposition', entry: byStrong('H4480'), name: 'מִן', tr: 'min', who: persons });
                continue;
            }
            var pluralMatched = false;
            SUFFIXES.forEach(function (suf) {
                if (pluralMatched && !suf.pl) return;
                if (!suf.re.test(rest) || skel.length <= suf.skel.length || skel.slice(-suf.skel.length) !== suf.skel) return;
                if (suf.pl) pluralMatched = true;
                var stem = skel.slice(0, skel.length - suf.skel.length);
                var who = suf.who[0];
                // Prépositions et particules.
                var defs = suf.hiriq ? null : PREPOSITIONS[stem];
                var found = false;
                if (defs) {
                    defs.forEach(function (d) {
                        // Les prépositions « en י » acceptent aussi l'écriture défective (אֲלֵהֶם pour אֲלֵיהֶם).
                        var okClass = !d.cls || d.cls === (suf.pl ? 'pl' : 'sg') || (d.cls === 'pl' && /^(?:המ|הנ|כמ|כנ)$/.test(suf.skel) && /\u05B5[הכ]/.test(rest.slice(-4)));
                        if (!okClass) return;
                        if (d.first && !d.first.test(rest)) return;
                        var entry = d.strong ? byStrong(d.strong) : null;
                        var text = d.object ? OBJECTS[who] + ' (objet direct)' : d.fr.map(function (w) { return w + ' ' + PRONOUNS[who]; }).join(', ');
                        found = true;
                        add({ form: form, fr: (lead === 'de ' && /^avec/.test(text) ? 'd\u2019' : lead) + text, kind: d.object ? 'object' : 'preposition', entry: entry, name: d.name || (entry ? entry.he : ''), tr: d.tr || (entry ? entry.tr : ''), who: suf.who });
                    });
                }
                if (found || exact || prefixKnown && o === 0) return;
                if (stem === 'שנ' && suf.pl && BOTH[who]) { add({ form: form, fr: lead + BOTH[who], kind: 'noun', entry: byStrong('H8147'), name: 'שְׁנַיִם', tr: 'chenayim', who: suf.who }); return; }
                if (suf.prepOnly) return;
                if (stem.length < 2 && !STEM_ALIASES[stem]) return;
                // Un verbe en « -תִּי » (אָמַרְתִּי, נָשָׂאתִי, « j'ai dit ») ou avec « me » (שְׁלָחַנִי) n'est pas un nom à suffixe.
                if (suf.skel === 'י' && !suf.pl && (/[א-ת\u05B0]\u05EA[\u05B4\u05BC]{0,2}\u05D9$/.test(form) || /[\u05B7\u05B6]\u05E0\u05B4\u05D9$/.test(form))) return;
                // Noms : le radical est un nom du dictionnaire.
                var pool = [];
                stemCandidates(stem, suf, /\u05B9\u05EA/.test(rest)).forEach(function (cand) {
                    if (suf.hiriq && ['אב', 'אח', 'חמ', 'פה'].indexOf(cand.key) < 0) return;
                    if (cand.key === 'פה' && who === 's1') return;                // פִּי est surtout « bouche de » (עַל־פִּי), pas « ma bouche »
                    nounsByKey(cand.key).forEach(function (entry) {
                        if (!pool.some(function (p) { return p.entry === entry; })) pool.push({ entry: entry, plural: cand.plural });
                    });
                });
                if (!pool.length) return;
                // Plusieurs noms s'écrivent avec les mêmes consonnes (דָּבָר « parole », דֶּבֶר « peste ») : on garde le plus fréquent, et un autre seulement s'il l'est au moins la moitié autant.
                pool.sort(function (a, b) { return b.entry.occ - a.entry.occ; });
                if (nameOcc(skel) > pool[0].entry.occ) return;                    // un nom propre plus fréquent que le nom : c'est le nom propre
                pool.filter(function (p) { return p.entry.occ * 2 >= pool[0].entry.occ; }).slice(0, 2).forEach(function (p) {
                    var over = NOUN_FR[p.entry.strong] || {};
                    if (over.first && !over.first.test(rest)) return;
                    if (over.afterLamed && opt.last !== 'à') return;
                    var text = nounGloss(p.entry, who, p.plural);
                    if (!text) return;
                    var head = lead;
                    if (over.afterLamed) head = opt.fr[0] === 'et' ? 'et ' : '';
                    // פָּנִים sous un préfixe : « devant lui », « de devant lui » (מִפְּנֵי : à cause de).
                    if (p.entry.strong === 'H6440' && (opt.last === 'à' || opt.last === 'de')) { text = (opt.last === 'de' ? 'de devant ' : 'devant ') + PRONOUNS[who]; head = opt.fr[0] === 'et' ? 'et ' : ''; }
                    add({ form: form, fr: head + text, kind: 'noun', entry: p.entry, name: p.entry.he, tr: p.entry.tr, who: suf.who, occ: p.entry.occ });
                });
            });
        }
        if (results.some(function (r) { return r.kind !== 'noun'; })) results = results.filter(function (r) { return r.kind !== 'noun'; });
        else if (results.length > 1) {
            // Les noms trouvés avec ou sans préfixe : le plus fréquent d'abord, un autre seulement s'il l'est au moins la moitié autant.
            var best = Math.max.apply(null, results.map(function (r) { return r.occ || 0; }));
            results = results.filter(function (r) { return (r.occ || 0) * 2 >= best; }).sort(function (a, b) { return b.occ - a.occ; });
        }
        return results.length ? results : null;
    }

    // Les prépositions par numéro de Strong → leurs traductions (pour js/lexiconMorphCore.js).
    var PREP_FR = {};
    Object.keys(PREPOSITIONS).forEach(function (k) { PREPOSITIONS[k].forEach(function (d) { if (d.strong && !d.object && !PREP_FR[d.strong]) PREP_FR[d.strong] = d.fr; }); });

    return {
        analyze: analyze, clean: clean, plain: plain, core: core, pluralize: pluralize, nounGloss: nounGloss, nounForm: nounForm, possessive: possessive, genderOf: genderOf,
        PRONOUNS: PRONOUNS, OBJECTS: OBJECTS, PREP_FR: PREP_FR
    };
});
