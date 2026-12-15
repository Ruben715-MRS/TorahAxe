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
    // --- Hallel : complet ou demi-Hallel (Choul'han Aroukh, Ora'h 'Haïm 422:2, 488:1) ----------------------------------------------------------------------
    // Hallel complet (fêtes, 'Hol haMoed Souccot, Hanouka) : la bénédiction d'ouverture et la bénédiction finale (« Yéhalélouka ») se disent aussi seul.
    // Demi-Hallel (Roch 'Hodech, fin de Pessah) : seul, aucune bénédiction (unanimité). Avec minyan : selon Maran et l'usage d'Erets Israël personne ne bénit ; selon
    // certains usages (Afrique du Nord, Bagdad), seul l'officiant bénit à voix haute — le livre suit ce second usage : on ne change pas son texte, on avertit.
    var HALLEL_OPEN = 'Hallel', HALLEL_FINAL = 'Bénédiction finale du Hallel';
    var HALLEL_HINTS = {
        openFull: 'Seul : on dit le Hallel complet avec ses bénédictions les jours où il se dit en entier (fêtes, Hanouka).',
        finalFull: 'Hallel complet : la bénédiction finale se récite aussi lorsqu\'on prie seul.',
        halfAlone: 'Demi-Hallel : seul, aucune bénédiction n\'est récitée.',
        halfMinyan: 'Demi-Hallel : seul, aucune bénédiction n\'est récitée ; en communauté, selon Maran et l\'usage d\'Erets Israël personne ne bénit, et selon certains usages (Afrique du Nord, Bagdad) seul l\'officiant bénit à voix haute.'
    };
    // kind : 'full' | 'half' | null (jour sans Hallel). { skip, kept, hint } ou null si ce n'est pas un bloc du Hallel.
    function hallelState(name, kind, alone) {
        if ((name !== HALLEL_OPEN && name !== HALLEL_FINAL) || !kind) return null;
        if (kind === 'full') return { skip: false, kept: !!alone, hint: alone ? (name === HALLEL_OPEN ? HALLEL_HINTS.openFull : HALLEL_HINTS.finalFull) : '' };
        return { skip: !!alone, kept: false, hint: alone ? HALLEL_HINTS.halfAlone : HALLEL_HINTS.halfMinyan };
    }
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

    // --- Officiant (chalia'h tsibbour) : mise en valeur des passages qui sont les siens (rien n'est sauté : il y a un minyan) ---------------------------------------
    // Les rappels d'une phrase, validés par un rav séfarade (Ora'h 'Haïm 55:1, 57:1, 123:5, 124:1, 125:1-2, 127:1-2, 128:10, 133:1, 268:8-10, 422:2).
    // « Ya'alé véyavo » reste dans le texte de la Amida silencieuse : on ne le met pas en valeur (l'officiant le dit à voix basse dans la sienne) ; son rappel est dans celui de la répétition.
    var ROLE_HAZAN = {
        'Kaddich': 'Officiant : réciter à voix haute avec le minyan (ajouter Titkabal après la Amida et Ouva lé-Tsion).',
        'Barékhou': 'Officiant : appeler l\'assemblée à voix haute avant le Chéma (et en fin d\'office selon l\'usage).',
        'Qédoucha': 'Officiant : répéter la Amida à voix haute avec au moins neuf répondants (inclure Ya\'alé véyavo les jours concernés). Entonner la Qédoucha à voix haute avec l\'assemblée, les pieds joints.',
        'Birkat Kohanim': 'Officiant : réciter « Elohénou vélohé avoténou » à voix haute (ou appeler les Cohanim s\'ils montent).',
        'Maguen Avot (bénédiction des sept)': 'Officiant : réciter debout à voix haute la bénédiction qui résume les sept bénédictions (uniquement à la synagogue).',
        'Bénédiction finale du Hallel': 'Officiant : réciter à voix haute (pour le demi-Hallel, uniquement dans les communautés ayant cet usage).'
    };
    var ROLE_KAHAL = { 'Modim dérabbanan': 'Officiant : réciter le Modim principal à voix haute pendant que l\'assemblée dit Modim dérabbanan à voix basse.' };
    // { who: 'hazan' | 'kahal', hint } ou null.
    function hazanRole(name) {
        if (Object.prototype.hasOwnProperty.call(ROLE_HAZAN, name)) return { who: 'hazan', hint: ROLE_HAZAN[name] };
        if (Object.prototype.hasOwnProperty.call(ROLE_KAHAL, name)) return { who: 'kahal', hint: ROLE_KAHAL[name] };
        return null;
    }

    // --- Ouva lé-Tsion, seul : les mots araméens du Targoum, repérés dans le segment des versets (sans rien retirer : on ne retouche pas le texte) -----------------
    // Chaque phrase : ses premiers mots, ses derniers mots (sans voyelles). Les noeuds de texte concernés sont découpés ; la partie araméenne reçoit `aram: true`.
    var ARAMAIC = [
        [['ומקבלין', 'דין', 'מן', 'דין'], ['זיו', 'יקריה']],
        [['ונטלתני', 'רוחא', 'ושמעית'], ['שכינתה']],
        [['יהוה', 'מלכותיה', 'קאים'], ['עלמיא']]
    ];
    function bareWord(w) { return w.replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת]/g, ''); }
    function sameAt(toks, at, words) { for (var k = 0; k < words.length; k++) if (!toks[at + k] || toks[at + k].bare !== words[k]) return false; return true; }
    // tree : { t:'tag', c:[…] } (sortie de SiddurCore.parse / analyseSegment). Retourne le nombre de phrases araméennes marquées.
    function markAramaic(tree) {
        var texts = [];
        (function walk(n) { (n.c || []).forEach(function (k) { if (k.t === 'text') texts.push({ node: k, parent: n }); else if (k.t === 'tag') walk(k); }); })(tree);
        var toks = [];
        texts.forEach(function (x, ti) { var re = /\S+/g, m; while ((m = re.exec(x.node.v))) toks.push({ ti: ti, s: m.index, e: m.index + m[0].length, bare: bareWord(m[0]) }); });
        var ranges = [];       // par noeud de texte : [[de, à], …]
        var found = 0, from = 0;
        ARAMAIC.forEach(function (ph) {
            for (var i = from; i < toks.length; i++) {
                if (!sameAt(toks, i, ph[0])) continue;
                for (var j = i + ph[0].length - 1; j < toks.length; j++) {
                    if (!sameAt(toks, j - ph[1].length + 1, ph[1])) continue;
                    for (var ti = toks[i].ti; ti <= toks[j].ti; ti++) {
                        var a = ti === toks[i].ti ? toks[i].s : 0, b = ti === toks[j].ti ? toks[j].e : texts[ti].node.v.length;
                        (ranges[ti] = ranges[ti] || []).push([a, b]);
                    }
                    found++; from = j + 1;
                    return;
                }
            }
        });
        ranges.forEach(function (rs, ti) {
            if (!rs) return;
            var x = texts[ti], v = x.node.v, parts = [], last = 0;
            rs.forEach(function (r) {
                if (r[0] > last) parts.push(Object.assign({}, x.node, { v: v.slice(last, r[0]) }));
                parts.push(Object.assign({}, x.node, { v: v.slice(r[0], r[1]), aram: true }));
                last = r[1];
            });
            if (last < v.length) parts.push(Object.assign({}, x.node, { v: v.slice(last) }));
            var at = x.parent.c.indexOf(x.node);
            Array.prototype.splice.apply(x.parent.c, [at, 1].concat(parts));
        });
        return found;
    }

    // La consigne du livre juste avant les mots araméens (« בקטע זה המילים בארמית נאמרות בלחש »). Seul, elle contredirait le rappel (« sans le Targoum ») : on la remplace.
    var ARAMAIC_RUBRIC = /^בקטע זה המילים בארמית נאמרות בלחש$/;
    var ARAMAIC_RUBRIC_ALONE = 'Seul : on ne dit pas les mots en araméen (le Targoum), estompés ci-dessous.';
    function isAramaicRubric(bare) { return ARAMAIC_RUBRIC.test(String(bare || '').trim()); }

    // Le Tahanoun de Minha manque aussi la veille d'un jour sans Tahanoun (vendredi, veille de Roch 'Hodech, de fête…) : pour le psaume de la maison en deuil, c'est un jour sans Tahanoun.
    // flags : ceux du calendrier ; `noTachanunCal` (le calendrier seul) l'emporte sur `noTachanun` (qui inclut déjà la maison en deuil).
    function minhaNoTachanunCal(flags) {
        if (!flags) return false;
        return !!((flags.noTachanunCal !== undefined ? flags.noTachanunCal : flags.noTachanun) || flags.tachanunMorning);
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
        MINYAN_ONLY: MINYAN_ONLY, skipsAlone: skipsAlone, aloneHint: aloneHint, hallelState: hallelState, HALLEL_OPEN: HALLEL_OPEN, HALLEL_FINAL: HALLEL_FINAL, maguenAvotRange: maguenAvotRange, markAramaic: markAramaic, hazanRole: hazanRole, isAramaicRubric: isAramaicRubric, ARAMAIC_RUBRIC_ALONE: ARAMAIC_RUBRIC_ALONE, minhaNoTachanunCal: minhaNoTachanunCal, SKIP_LABEL: SKIP_LABEL, isTorahReadingSection: isTorahReadingSection, TORAH_NOTE: TORAH_NOTE, aloneNote: aloneNote, KMN_HE: KMN_HE };
}));
