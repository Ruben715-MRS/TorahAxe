// =========================================================================
// === SIDDOUR : « JE PRIE SEUL » (ce qui ne se dit qu'avec un minyan, et ce qui change pour celui qui prie seul) — calculs purs, sans DOM ===
// =========================================================================
// Le réglage « Je prie seul » (sdPrefs.alone, js/app/siddur.js) ne SUPPRIME jamais de texte : un passage réservé au minyan reste dans le livre, estompé et
// marqué « Seul : on saute » (règle d'or de siddurCore.js : on ne retouche pas le texte). Ce fichier dit seulement :
//   - quels blocs « Avec minyan » on saute quand on prie seul (skipsAlone) et l'infobulle d'une phrase qui l'explique (aloneHint) ;
//   - quelles sections sont une lecture publique de la Torah (isTorahReadingSection) ;
//   - les consignes à ajouter pour celui qui prie seul (aloneNote) : lire la Qédoucha de Yotser et les versets d'Ouva lé-Tsion avec les téamim,
//     et « El Mélekh néeman » avant le Chéma (rite séfarade).
// Contenu halakhique écrit à la main d'après l'arbitrage d'un rav séfarade (les références restent dans les commentaires, jamais à l'écran) :
//   - Qédoucha de Yotser et Ouva lé-Tsion : le yahid les lit avec les téamim comme un verset de la Torah (Choul'han Aroukh, Ora'h 'Haïm 59:3 et 132:1) ;
//   - Ouva lé-Tsion : le Targoum araméen ne se dit pas seul (Ora'h 'Haïm 132:1) — il est écrit dans le même segment que les versets : on l'annonce, on ne le coupe pas ;
//   - Kaddich, Barékhou, Qédoucha et Modim dérabbanan de la répétition, Birkat Kohanim, Lecture de la Torah : minyan (Ora'h 'Haïm 55, 57, 124, 125, 127, 143) ;
//   - Treize attributs du Tahanoun : prière réservée au minyan (Ora'h 'Haïm 565:5) ;
//   - « El Mélekh néeman » avant le Chéma : le yahid l'ajoute (Ora'h 'Haïm 61:3, Rema ; Yalkout Yossef : « tov lomar »), les kabbalistes ne le disent pas : option.
// Testé dans tests/siddurMinyanCore.test.js. Écran : js/app/siddur.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiddurMinyanCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les blocs « Avec minyan » (nom donné à sdMinyanBox) qu'on saute seul, avec leur infobulle. Les autres (« Hallel », « Officiant seul, à voix haute »…) restent.
    var MINYAN_ONLY = {
        'Kaddich': 'Le Kaddich nécessite un minyan de dix hommes.',
        'Barékhou': 'Nécessite un minyan.',
        'Modim dérabbanan': 'La répétition de la Amida n\'a lieu qu\'avec un minyan.',
        'Birkat Kohanim': 'La répétition de la Amida n\'a lieu qu\'avec un minyan.',
        'Qédoucha': 'La répétition de la Amida et sa Qédoucha n\'ont lieu qu\'avec un minyan.',
        'El Mélekh yochev et les treize attributs': 'Réservé au minyan (treize attributs de miséricorde).',
        'Les treize attributs (Vayaavor)': 'Réservé au minyan (treize attributs de miséricorde).',
        'Maguen Avot (bénédiction des sept)': 'La bénédiction des sept (Maguen Avot) ne se dit qu\'avec un minyan : on ne répète pas la Amida.'
    };
    // Les blocs gardés seul, avec le rappel qui les accompagne (affiché sous leur titre).
    var KEPT_HINTS = {
        'Hallel': 'Seul : on dit le Hallel complet avec ses bénédictions les jours où il se dit en entier (fêtes, Hanouka).'
    };
    function keptHint(name) { return Object.prototype.hasOwnProperty.call(KEPT_HINTS, name) ? KEPT_HINTS[name] : ''; }
    function skipsAlone(name) { return Object.prototype.hasOwnProperty.call(MINYAN_ONLY, name); }
    function aloneHint(name) { return skipsAlone(name) ? MINYAN_ONLY[name] : ''; }
    var SKIP_LABEL = 'Seul : on saute';

    // La bénédiction des sept (« Maguen Avot », Arvit de Chabbat) : l'officiant seul, jamais celui qui prie seul. Du titre qui l'annonce jusqu'au Kaddich qui suit.
    // Les livres ashkénaze et 'Habad ont leur propre consigne : leurs textes n'ont pas ces titres.
    var MAGUEN_NAME = 'Maguen Avot (bénédiction des sept)';
    var MAGUEN_START = /^(ואומר החזן ברכת מעין שבע|ואחרכך הש.?ץ אומר ברכה מעין שבע)/;
    var MAGUEN_END = /^(ואומר החזן קדיש|הש.?ץ אומר קדיש|אם חל בחול|יתגדל)/;
    function maguenAvotRange(bares, i) {
        if (!MAGUEN_START.test(bares[i])) return null;
        var j = i;
        while (j + 1 < bares.length && !MAGUEN_END.test(bares[j + 1])) j++;
        return { from: i, to: j, name: MAGUEN_NAME };
    }

    // La lecture publique de la Torah (rite séfarade, ashkénaze, 'Habad) : une section entière.
    // (Pas les bénédictions de la Torah du matin, ni les Tikounim d'étude, ni les bénédictions de la Haftara : ils se disent seul.)
    var TORAH_READING = /^(chacharit-tora|chabbat-ch-tora|chabbat-mi-tora|jeune-tora|tichabav-(chacharit-lecture-torah|minha-sefer-torah)|rcho-mincha-reading-of-the-torah-for-shabbat|rcho-reading-of-the-torah-(berich-shemei|va-yehi-binsoa|yekum-purkon|maftir-.*|reading-of-the-torah-for-the-(first|second)-day|for-the-(first|second)-day))$/;
    function isTorahReadingSection(id) { return TORAH_READING.test(String(id || '').replace(/@.*$/, '')); }
    var TORAH_NOTE = 'Seul : la lecture publique de la Torah nécessite un minyan, on la saute.';

    // Les consignes ajoutées seul. `bare` : le segment sans voyelles ni ponctuation (sdBare). Rite séfarade seulement.
    var YOTSER_SECTION = /^(chacharit|chabbat-ch)-chema$/;
    var OUVA_SECTION = /(^|-)ouva-letsion$/;
    var SHEMA_SECTION = /^(chacharit|arvit|chabbat-ch|chabbat-arvit)-chema$/;
    var YOTSER_KEDOUCHA = /^קדוש[\s|]*קדוש קדוש/;
    var OUVA_VERSES = /^ובא לציון גואל ולשבי פשע/;
    var SHEMA = /^שמע ישראל יהוה אלהינו יהוה אחד/;
    var TEAMIM_YOTSER = 'Seul : lire ces versets avec les téamim, comme une lecture de la Torah.';
    var TEAMIM_OUVA = 'Seul : lire les versets hébreux avec les téamim, comme une lecture de la Torah, sans le Targoum araméen.';
    var KMN_HE = 'אֵל מֶלֶךְ נֶאֱמָן';
    var KMN_NOTE = 'Seul : il est recommandé d\'ajouter ces trois mots avant le Chéma (pour compléter les 248 mots). On peut les retirer dans les réglages.';

    // { kind: 'teamim' | 'kmn', text, he? } ou null. opts : { rite: 'sefarade'|…, kmn: boolean (le réglage « El Mélekh néeman ») }.
    function aloneNote(sectionId, bare, opts) {
        opts = opts || {};
        if (opts.rite !== 'sefarade') return null;
        var id = String(sectionId || '').replace(/@.*$/, '');
        if (YOTSER_SECTION.test(id) && YOTSER_KEDOUCHA.test(bare)) return { kind: 'teamim', text: TEAMIM_YOTSER };
        if (OUVA_SECTION.test(id) && OUVA_VERSES.test(bare)) return { kind: 'teamim', text: TEAMIM_OUVA };
        if (opts.kmn !== false && SHEMA_SECTION.test(id) && SHEMA.test(bare)) return { kind: 'kmn', he: KMN_HE, text: KMN_NOTE };
        return null;
    }

    // --- Circonstances : maison en deuil, Brit Mila / 'Hatan (Tahanoun) ---------------------------------------------------------------------------------
    // Choul'han Aroukh, Ora'h 'Haïm 131:4 (arbitrage d'un rav séfarade) : on omet Tahanoun dans la maison d'un deuil (pendant les sept jours) quand l'office s'y tient AVEC minyan ;
    // un endeuillé qui prie seul récite le Tahanoun. On l'omet aussi quand un 'Hatan (sept bénédictions) ou, à une Brit Mila, le père, le mohel ou le sandak est présent.
    // Pas de Bar-Mitsva : elle ne supprime pas le Tahanoun. Les dispenses du calendrier (Roch 'Hodech, fêtes…) restent calculées par le calendrier.
    // Maison en deuil, avec minyan : le psaume du jour est remplacé par le psaume 49 les jours où l'on dit Tahanoun, par le psaume 16 les jours où le calendrier le supprime.
    // o : { cal: le calendrier supprime Tahanoun, house: « maison en deuil », alone: « je prie seul », local: « Sans Tahanoun (brit mila, 'hatan) » }.
    var HOUSE_ALONE_NOTE = 'Désactivé : un endeuillé priant seul récite le Tahanoun.';
    var LOCAL_NOTE = 'Brit mila (père, mohel ou sandak présent) ou \'hatan pendant les sept bénédictions.';
    function houseActive(o) { return !!(o && o.house && !o.alone); }
    function noTachanunEffective(o) { return !!(o && (o.cal || houseActive(o) || o.local)); }
    function localOptionAvailable(o) { return !(o && o.cal); }
    // 49, 16 ou null (pas de maison en deuil, ou seul).
    function mourningPsalm(o) { return houseActive(o) ? (o.cal ? 16 : 49) : null; }
    var MOURNING_HEADER = /^בבית האבל/;
    var PSALM_START = { 49: /^למנצח לבני קרח מזמור שמעו זאת כל העמים/, 16: /^מכתם לדוד שמרני אל כי ?חסיתי בך/ };
    // Le texte du psaume n dans une liste de segments (sdBare) : l'indice, ou -1.
    function psalmIndex(bares, n) { for (var i = 0; i < bares.length; i++) if (PSALM_START[n].test(bares[i])) return i; return -1; }
    function mourningPsalmLabel(n) { return n === 49 ? 'Maison en deuil : psaume 49' : 'Maison en deuil, jour sans Tahanoun : psaume 16'; }
    // L'état d'un bloc du psaume du jour de Chaharit en maison en deuil : le psaume du jour est remplacé ; l'en-tête « בבית האבל » (psaume 49) vaut seulement si mp = 49.
    function houseDayPsalmState(state, text, mp) {
        if (!mp) return state === 'unknown' ? 'fold-unknown' : state;
        if (state === 'unknown') return MOURNING_HEADER.test(text) ? (mp === 49 ? 'on' : 'fold-house') : 'fold-unknown';
        return state === 'on' ? 'fold-house' : state;
    }

    return { HOUSE_ALONE_NOTE: HOUSE_ALONE_NOTE, LOCAL_NOTE: LOCAL_NOTE, houseActive: houseActive, noTachanunEffective: noTachanunEffective, localOptionAvailable: localOptionAvailable,
        mourningPsalm: mourningPsalm, psalmIndex: psalmIndex, mourningPsalmLabel: mourningPsalmLabel, houseDayPsalmState: houseDayPsalmState, MOURNING_HEADER: MOURNING_HEADER,
        MINYAN_ONLY: MINYAN_ONLY, skipsAlone: skipsAlone, aloneHint: aloneHint, keptHint: keptHint, maguenAvotRange: maguenAvotRange, SKIP_LABEL: SKIP_LABEL, isTorahReadingSection: isTorahReadingSection, TORAH_NOTE: TORAH_NOTE, aloneNote: aloneNote, KMN_HE: KMN_HE };
}));
