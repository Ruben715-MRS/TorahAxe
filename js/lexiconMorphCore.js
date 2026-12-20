// =========================================================================
// === TORAHAXE — DICTIONNAIRE HÉBREU : L'ANALYSE GRAMMATICALE DU TEXTE DE LA TORAH (prototype), sans DOM ===
// =========================================================================
// Le texte de la Torah est analysé mot à mot par l'Open Scriptures Hebrew Bible (morphhb, CC BY 4.0) : pour chaque mot, ses préfixes, son radical (numéro de Strong) et son suffixe,
// avec le code grammatical (« Ncmsc » : nom commun masculin singulier construit). scripts/lexicon/morph.js en tire data/lexicon/morph-torah.json : une forme écrite → ses analyses,
// la plus fréquente d'abord, chacune écrite « préfixe:lettre/…/Strong:code/…/:code du suffixe » (par exemple « l:R/4327:Ncmsc/:Sp3ms » pour לְמִינוֹ « selon son espèce »).
// Ce module lit une analyse et en tire { form, fr (le sens de la forme entière), label (la grammaire, pour les verbes), entry, name, tr, pos, bare }. `bare` : la forme est celle du
// dictionnaire elle-même (pas de préfixe, de suffixe, de pluriel…) : l'écran garde alors sa fiche habituelle.
// Les noms et les prépositions se traduisent en entier (mêmes règles que js/lexiconSuffixCore.js) ; pour un verbe, on donne l'infinitif du dictionnaire et la grammaire
// (« Qal · récit (inaccompli consécutif) · 3e pers. masc. sing. »), jamais une conjugaison française devinée.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./lexiconCore.js'), require('./lexiconSuffixCore.js'), require('./frenchVerbCore.js'));
    else root.LexiconMorph = factory(root.LexiconCore, root.LexiconSuffix, root.FrenchVerb);
})(typeof self !== 'undefined' ? self : this, function (Lexicon, Suffix, Verb) {
    'use strict';

    // La clé d'une forme : consonnes et voyelles, sans cantillation, daguesh ni points du chin (le texte de l'écran et celui d'OSHB ne les notent pas tout à fait pareil).
    function formKey(text) {
        return Suffix.plain(String(text == null ? '' : text).normalize('NFC').replace(/[^\u0591-\u05C7א-ת]/g, '')).replace(/[^\u05B0-\u05BB\u05C7א-ת]/g, '');
    }

    var WHO = {
        '1cs': 's1', '2ms': 'ms2', '2fs': 'fs2', '3ms': 'ms3', '3fs': 'fs3', '1cp': 'p1', '2mp': 'mp2', '2fp': 'fp2', '3mp': 'mp3', '3fp': 'fp3', '2cs': 'ms2', '3cs': 'ms3', '3cp': 'mp3', '2cp': 'mp2'
    };
    var PREFIX_FR = { c: 'et', b: 'dans', k: 'comme', l: 'à', m: 'de', s: 'que', i: '' };
    var BINYAN = {
        q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael', Q: 'Qal passif', o: 'Polel', O: 'Polal', r: 'Hitpolel', m: 'Poel', M: 'Poal',
        k: 'Palel', K: 'Pulal', l: 'Pilpel', L: 'Polpal', f: 'Hitpalpel', D: 'Nitpael', j: 'Pealal', i: 'Pilel', u: 'Hothpael', c: 'Tifil', v: 'Hichtafel', w: 'Nitpalel', y: 'Nitpoel', z: 'Hitpoel'
    };
    var TENSE = {
        p: 'accompli', q: 'accompli consécutif', i: 'inaccompli', w: 'récit (inaccompli consécutif)', h: 'cohortatif', j: 'jussif', v: 'impératif',
        r: 'participe actif', s: 'participe passif', a: 'infinitif absolu', c: 'infinitif construit'
    };
    var PERSON = { 1: '1re pers.', 2: '2e pers.', 3: '3e pers.' };
    var GENDER = { m: 'masc.', f: 'fém.', c: 'com.', b: 'masc. ou fém.' };
    var NUMBER = { s: 'sing.', p: 'plur.', d: 'duel' };
    var NO_DE = { H3605: true };             // כָּל « tout » n'est pas suivi de « de » à l'état construit
    var STATE = { a: '', c: ' (construit)', e: ' (emphatique)' };

    var byStrongCache = null;
    function entryOf(strong) {
        if (!byStrongCache) { byStrongCache = {}; Lexicon.ENTRIES.forEach(function (e) { byStrongCache[e.strong] = e; }); }
        return byStrongCache[strong] || null;
    }

    function stripNote(fr) { return String(fr || '').replace(/\s*\([^)]*\)/g, '').trim(); }

    // « sa/son », « le/la » : le genre du mot FRANÇAIS (voir js/lexiconSuffixCore.js).
    // `def` : défini (le, la, les) ; `indef` : après une préposition sans article (« dans un commencement ») ; sinon rien.
    function article(entry, base, plural, def, indef, prep, gender) {
        if (!def && !indef) return '';
        var g = gender || Suffix.genderOf(entry, base);
        if (plural) return def ? 'les ' : 'des ';
        if (!def && prep === 'de') return g === 'f' ? "d\u2019une " : g === 'm' ? "d\u2019un " : "d\u2019un(e) ";
        if (def && /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(base)) return "l\u2019";
        if (def) return g === 'f' ? 'la ' : g === 'm' ? 'le ' : 'le/la ';
        return g === 'f' ? 'une ' : g === 'm' ? 'un ' : 'un(e) ';
    }
    // « à » + « le » → « au », « de » + « les » → « des » …
    function contract(prep, art) {
        if (art === 'le/la ') return prep === 'à' ? 'au/à la ' : 'du/de la ';
        if (prep === 'à') { if (art === 'le ') return 'au '; if (art === 'les ') return 'aux '; }
        if (prep === 'de') { if (art === 'le ') return 'du '; if (art === 'les ') return 'des '; if (art === "l\u2019") return "de l\u2019"; }
        return null;
    }

    // Une analyse « préfixe:lettre/…/Strong:code/…/:code » → { prefixes: [lettres], stem: { strong, code } | null, suffix: code | null }.
    function parse(analysis) {
        var out = { prefixes: [], stem: null, suffix: null };
        String(analysis).split('/').forEach(function (seg) {
            var i = seg.indexOf(':');
            var lemma = seg.slice(0, i), code = seg.slice(i + 1);
            if (code.charAt(0) === 'S') out.suffix = code;
            else if (/^[a-z]$/.test(lemma)) out.prefixes.push({ letter: lemma, code: code });
            else out.stem = { strong: 'H' + lemma, code: code };
        });
        return out;
    }

    // --- La conjugaison française d'une forme verbale --------------------------------------------------------------------------------------------------------------------------------
    // Les verbes français qui ne se mettent pas au passif ni au réfléchi (« il a été venu » n'existe pas).
    var INTRANSITIVE = { aller: 1, venir: 1, arriver: 1, partir: 1, sortir: 1, entrer: 1, rentrer: 1, monter: 1, descendre: 1, tomber: 1, rester: 1, naître: 1, mourir: 1, vivre: 1, dormir: 1, marcher: 1, courir: 1,
        pleurer: 1, rire: 1, crier: 1, trembler: 1, fuir: 1, habiter: 1, demeurer: 1, devenir: 1, revenir: 1, retourner: 1, sauter: 1, danser: 1, régner: 1, être: 1, exister: 1, périr: 1, tarder: 1,
        jeûner: 1, languir: 1, fleurir: 1, germer: 1, jaillir: 1, briller: 1, gémir: 1, soupirer: 1, rugir: 1, hurler: 1, gronder: 1, pécher: 1, agir: 1, séjourner: 1, camper: 1, prospérer: 1,
        avancer: 1, approcher: 1, répondre: 1, traverser: 1, passer: 1, croître: 1, grandir: 1, vieillir: 1, parler: 1, coucher: 1, errer: 1, murmurer: 1, mentir: 1, ressembler: 1, cesser: 1, 'frémir': 1, bondir: 1, vaciller: 1, reculer: 1, 'espérer': 1, ruminer: 1, chanceler: 1, 'trébucher': 1, 'exulter': 1 };
    // Un passif ne se dit pas d'une locution (« avoir pitié », « faire grâce ») ni d'un complément précédé d'un article (« tendre un piège »).
    function passivable(base) {
        if (base.refl || INTRANSITIVE[base.inf]) return false;
        if (base.rest && (base.inf === 'avoir' || base.inf === 'faire')) return false;
        return !(base.rest && /^(?:un|une|des|ses|son|sa|ses|le|la|les|l’)(?:\s|$)/i.test(base.rest));
    }
    // Les formes (binyanim) actives : le verbe français du dictionnaire se conjugue tel quel.
    var ACTIVE_STEMS = { q: 1, p: 1, o: 1, m: 1, k: 1, l: 1, i: 1, c: 1 };
    var PASSIVE_STEMS = { P: 1, H: 1, Q: 1, O: 1, M: 1, K: 1, L: 1, u: 1 };
    var REFLEXIVE_STEMS = { t: 1, r: 1, f: 1, D: 1, z: 1, y: 1, w: 1 };
    // Les verbes dont le réfléchi (« se couvrir ») est naturel en français ; pour les autres, le Hitpael garde l'ancien affichage, sauf si la table VOICES propose un rendu.
    var REFLEXIVE_OK = { couvrir: 1, ceindre: 1, raser: 1, laver: 1, cacher: 1, rassembler: 1, purifier: 1, sanctifier: 1, consacrer: 1, vendre: 1, 'séparer': 1, 'préparer': 1, 'ouvrir': 1, 'secouer': 1, 'partager': 1 };

    // Les formes d'un verbe dans le Tanakh : « N310q2 » → { N: 310, q: 2 } ; la forme principale (celle dont le dictionnaire donne le sens) : le qal s'il pèse au moins un cinquième, sinon la plus fréquente.
    function stemCounts(text) {
        var out = { total: 0, main: null, best: 0 };
        String(text || '').replace(/([A-Za-z])(\d+)/g, function (all, letter, n) {
            n = Number(n);
            out[letter] = n;
            out.total += n;
            if (n > out.best) { out.best = n; out.main = letter; }
            return all;
        });
        if (out.q && out.q * 5 >= out.total) out.main = 'q';
        return out.total ? out : null;
    }
    // Un verbe d'état (« être grand ») rendu à une forme factitive : « rendre grand » (piel, hifil).
    function causativeOf(base) {
        return base.inf === 'être' && base.rest ? { inf: 'rendre', refl: false, rest: base.rest } : null;
    }

    // Les rendus français choisis à la main pour une forme dérivée (« numéro de Strong + lettre de la forme » → verbe français) : ils passent avant la règle. Les formes les plus fréquentes
    // dont la règle (« faire » + verbe, passif, réfléchi) ne dit pas le sens usuel. Propositions, à faire relire : docs/lexique/verbes-a-relire.md. Pour un passif, « être » + participe.
    var VOICES = {
        H935h: 'amener', H7725h: 'ramener', H7126h: 'offrir', H3205h: 'engendrer', H7235h: 'multiplier', H6965h: 'établir', H4191h: 'mettre à mort', H5493h: 'ôter', H2388h: 'saisir',
        H4390p: 'remplir', H7200N: 'apparaître', H7311h: 'élever', H5975h: 'dresser', H622N: 'se rassembler', H5674h: 'faire passer', H3772h: 'retrancher', H5186h: 'incliner',
        H3772N: 'être retranché', H3190h: 'faire du bien', H7489h: 'faire du mal', H3423h: 'déposséder', H2388p: 'fortifier', H7200h: 'montrer', H2490h: 'commencer',
        H2930p: 'déclarer impur', H4427h: 'établir roi', H539N: 'être fidèle', H3212h: 'conduire', H3372N: 'être redoutable', H6942h: 'consacrer', H3045N: 'se faire connaître',
        H2142h: 'rappeler', H2790h: 'se taire', H2891p: 'purifier', H5060h: 'atteindre', H1540h: 'déporter', H3205N: 'naître', H3427h: 'faire habiter', H8104N: 'se garder',
        H995h: 'comprendre', H6743h: 'faire prospérer', H5066h: 'présenter', H5117h: 'laisser', H1431h: 'agrandir', H5437h: 'faire tourner', H3847h: 'habiller', H5375N: 'être élevé',
        H5462h: 'livrer', H2803N: 'être considéré', H6485h: 'préposer', H3001h: 'couvrir de honte', H5148h: 'conduire', H6h: 'détruire', H3205P: 'naître', H7561h: 'condamner',
        H1984t: 'se glorifier', H7368h: 'éloigner', H5062N: 'être battu', H4131N: 'chanceler', H3782N: 'trébucher', H7311o: 'exalter', H4784h: 'se rebeller', H3289N: 'se concerter',
        H995N: 'être intelligent', H7503h: 'abandonner', H398h: 'nourrir', H8582h: 'égarer', H995r: 'considérer', H5437N: 'se tourner',
        H8213h: 'humilier', H553p: 'fortifier', H56t: 'mener le deuil', H8074h: 'dévaster', H5157h: 'donner en héritage', H3513h: 'alourdir', H2470p: 'affaiblir',
        H2603t: 'implorer', H2729h: 'épouvanter', H954h: 'couvrir de honte', H7646h: 'rassasier', H6584h: 'dépouiller', H3176h: 'attendre', H5128h: 'secouer',
        H6779h: 'faire germer', H3238h: 'opprimer', H2421h: 'faire vivre', H7999h: 'payer', H7043h: 'alléger', H2717h: 'dévaster', H4591h: 'diminuer', H6663h: 'justifier',
        H3243h: 'allaiter', H1869h: 'faire marcher', H1361h: 'élever', H3557h: 'contenir',
        H6908N: 'se rassembler', H5641N: 'se cacher', H5080N: 'être dispersé', H6485N: 'être recensé', H6950N: 'se rassembler', H1692h: 'attacher', H3867N: 'se joindre',
        H3582N: 'être anéanti', H914N: 'se séparer', H8252h: 'apaiser', H2498h: 'faire changer', H5782h: 'réveiller', H8199N: 'être jugé',
        H6887h: 'opprimer', H2181h: 'prostituer', H3867h: 'prêter', H5197h: 'faire couler', H7481h: 'tonner', H1875N: 'se laisser consulter', H5595N: 'être emporté',
        H3474p: 'redresser', H1197h: 'allumer', H5647h: 'asservir', H7901h: 'coucher', H2102h: 'agir avec arrogance', H7280h: 'apaiser', H6437h: 'tourner',
        H887h: 'rendre odieux', H3885h: 'loger', H2505h: 'flatter', H6279N: 'se laisser fléchir',
        H4127N: 'se liquéfier', H3341N: 'être incendié', H8552h: 'achever', H2664t: 'se déguiser', H5375t: 's’élever', H2199h: 'convoquer', H6279h: 'supplier',
        H5526h: 'protéger', H6509h: 'rendre fécond', H7264h: 'irriter', H1438N: 'être abattu', H1854h: 'réduire en poudre', H7617N: 'être emmené captif',
        H5413N: 'se déverser', H8210N: 'être répandu',
        H6485u: 'être recensé', H6485H: 'être recensé', H6485P: 'être recensé', H6485t: 'être dénombré', H3526u: 'être lavé', H2865h: 'terrifier', H2865p: 'terrifier', H2470h: 'affaiblir', H1396p: 'fortifier', H1396h: 'fortifier',
        H6663p: 'justifier', H8074m: 'dévaster', H887t: 'se rendre odieux', H3289t: 'se concerter', H1288t: 'se bénir', H6148t: 'se porter garant', H6286t: 'se glorifier',
        H5157t: 'posséder', H6031t: 's’humilier', H1984r: 'se glorifier', H7194t: 'conspirer', H7495t: 'se faire soigner', H4127r: 'se liquéfier', H8104t: 'se garder',
        H6561t: 'se détacher', H5110r: 'errer', H2342r: 'se tordre de douleur', H8210t: 'se répandre', H7503t: 'se relâcher', H7623t: 'se glorifier', H1305t: 'se purifier',
        H1234t: 'se fendre', H3947t: 'flamboyer', H947r: 'être foulé', H3045t: 'se faire connaître', H7997r: 'être pillé', H1792t: 'être écrasé', H3920t: 'se saisir',
        H6168t: 'se dénuder', H8323t: 'dominer', H1589t: 'se dérober', H8175t: 'frémir', H5055t: 'se heurter', H622t: 'se rassembler', H3722t: 'se faire pardonner',
        H3722D: 'être expié', H7197r: 'se rassembler', H5774r: 'voler', H2342f: 'tournoyer', H5549r: 'se dresser', H3256D: 'se laisser corriger', H5095t: 'se conduire',
        H954r: 'avoir honte', H1819t: 'ressembler', H4131r: 'chanceler', H6605t: 'se délier', H8311t: 's’étendre', H7751r: 'parcourir', H5062t: 'se heurter',
        H995t: 'considérer', H2552t: 'se réchauffer', H6679t: 'se munir de provisions', H2790t: 'faire le sourd', H3950t: 'se rassembler', H3205t: 'se faire enregistrer',
        H2803t: 'être compté', H7737D: 'être égal', H5965t: 'se réjouir', H1921t: 'se glorifier', H7462t: 'paître', H559t: 'se dire', H1104t: 'être englouti',
        H5445t: 'se traîner', H7911t: 'être oublié', H4058r: 'se mesurer', H6555t: 'se révolter', H6584t: 'se déployer', H3584t: 'feindre', H5367t: 'se piéger',
        H7936t: 'se louer', H1556r: 'se rouler', H1556f: 'se rouler', H7364t: 'se laver', H6257t: 'se tenir prêt', H8150r: 'être aiguisé', H1101r: 'se mêler',
        H4376t: 'se vendre', H7200t: 'se regarder',
        H7257h: 'faire reposer', H2821h: 'obscurcir', H3766h: 'faire plier', H6186h: 'disposer', H3932h: 'railler', H7107h: 'irriter',
        H7442h: 'pousser des cris de joie', H7666h: 'vendre du grain', H6275h: 'déplacer', H2363h: 'hâter', H7301h: 'abreuver', H982h: 'rassurer', H2610h: 'pervertir',
        H7937h: 'enivrer', H7686h: 'égarer', H3021h: 'fatiguer', H3510h: 'faire souffrir', H8581h: 'rendre abominable', H2659h: 'couvrir de honte', H1984h: 'louer',
        H6031h: 'affliger', H6937h: 'plonger dans le deuil', H6168h: 'mettre à nu', H6206h: 'effrayer', H7378h: 'plaider', H6544h: 'dénuder', H6006h: 'charger',
        H5826h: 'secourir', H6696h: 'assiéger', H6059h: 'combler de cadeaux', H5050h: 'éclairer', H5132h: 'bourgeonner', H2502N: 'se mobiliser',
        H7971h: 'envoyer', H5670h: 'prêter sur gage', H3807h: 'broyer', H7456h: 'affamer',
        H5383h: 'prêter à intérêt', H622h: 'rassembler', H5301h: 'souffler', H6923h: 'devancer',
        H6403h: 'sauver', H2734h: 'enflammer', H8080h: 'engraisser', H2637h: 'priver',
        H1379h: 'délimiter', H7592h: 'prêter', H4672h: 'faire rencontrer',
        H3320t: 'se présenter', H6942t: 'se sanctifier', H5068t: 'se porter volontaire', H2891t: 'se purifier', H2930t: 'se rendre impur', H2859t: 's’allier par mariage',
        H2244t: 'se cacher', H5162t: 'se consoler', H2266t: 's’unir', H3187t: 'se faire inscrire', H8074r: 'être stupéfait', H6504t: 'se séparer', H5782r: 'se réveiller',
        H6965r: 'se dresser', H3559r: 'se tenir prêt', H2388t: 'se fortifier', H553t: 'se fortifier', H1396t: 'se montrer fort', H1431t: 'se magnifier', H6026t: 'se délecter', H6901h: 'accueillir', H8257h: 'enfoncer',
        H56h: 'plonger dans le deuil', H1814h: 'enflammer', H7760h: 'mettre', H5380h: 'souffler',
        H213h: 'presser', H7817h: 'incliner', H857h: 'apporter', H1234h: 'fendre',
        H7737h: 'égaler', H6979h: 'creuser', H6633h: 'faire la guerre', H5423h: 'arracher',
        H1305h: 'purifier', H2204h: 'vieillir', H6845h: 'cacher', H8446h: 'explorer',
        H7096h: 'couper', H5844h: 'envelopper', H1696h: 'assujettir', H4871h: 'tirer',
        H2934h: 'cacher', H1262h: 'choisir', H422h: 'adjurer', H5274h: 'verrouiller',
        H8058h: 'relâcher', H3256h: 'corriger', H8566h: 'acheter des faveurs', H7921h: 'priver d’enfants',
        H686h: 'amasser', H959h: 'mépriser', H5736h: 'laisser en surplus', H5115h: 'glorifier',
        H6299h: 'racheter', H4959h: 'tâter', H7139h: 'raser', H7543h: 'parfumer',
        H6751h: 'assombrir', H5401h: 'embrasser', H1310h: 'cuire', H1288h: 'bénir',
        H5848h: 'couvrir', H6601h: 'séduire', H7665h: 'briser', H2672h: 'tailler',
        H5849h: 'entourer', H7491h: 'laisser couler', H1897h: 'méditer', H4911h: 'parler en proverbes',
        H2502h: 'équiper', H6873h: 'pousser un cri guerrier', H7287h: 'dominer', H5606h: 'frapper dans ses mains',
        H1069h: 'traiter en aîné', H2266h: 'unir', H6342h: 'effrayer', H7401h: 'amollir',
        H2141h: 'purifier', H6140h: 'déformer', H5074h: 'chasser', H1602h: 'rejeter avec dégoût',
        H3576h: 'décevoir', H7087h: 'faire cailler', H7554h: 'étendre en martelant', H7291h: 'poursuivre',
        H7533h: 'écraser', H2107h: 'déverser à profusion', H1638h: 'consumer de désir', H2856h: 'sceller',
        H7521h: 'agréer', H7250h: 'accoupler', H7918h: 'apaiser', H6638h: 'enfler',
        H2963h: 'déchirer', H6567h: 'séparer', H7811h: 'baigner de larmes', H7685h: 'développer',
        H8055h: 'réjouir', H8159h: 'tourner le regard', H6191h: 'agir avec ruse', H6362h: 'transpercer',
        H5378h: 'prêter', H6670h: 'hennir', H7160h: 'rayonner', H7623h: 'louer',
        H5006h: 'mépriser', H3874h: 'envelopper', H7286h: 'abaisser', H6484h: 'insister',
        H6150h: 'assombrir', H6817h: 'convoquer', H2000h: 'mettre en déroute', H309h: 'tarder'
    };

    // Le verbe français et sa voix pour une forme (binyan) d'un verbe du dictionnaire : { verb: { inf, refl, rest }, passive } ou null quand on ne sait pas. Le mot du dictionnaire dit le sens
    // de la forme principale du verbe ; les autres formes s'en déduisent quand le verbe français s'y prête (passif d'un verbe transitif, « faire » + verbe, réfléchi).
    function verbSpec(entry, stemCode, strong, ctx) {
        if (!Verb) return null;
        var parsed = (entry.fr || []).map(function (g) { return Verb.parse(stripNote(g)); }).filter(Boolean);
        var base = parsed[0];
        var chosen = VOICES[strong + stemCode] ? Verb.parse(VOICES[strong + stemCode]) : null;
        if (chosen) return { verb: chosen, passive: false, how: 'table' };
        if (!base) return null;
        var counts = ctx && ctx.stems ? stemCounts(ctx.stems[strong.replace(/^H/, '')]) : null;
        var plain = { verb: base, passive: false };
        if (!counts) return stemCode === 'q' ? plain : null;
        var main = counts.main;
        if (stemCode === main) return plain;
        var transitive = passivable(base);
        var mainActive = ACTIVE_STEMS[main] || main === 'h';
        if (ACTIVE_STEMS[stemCode]) return ACTIVE_STEMS[main] || main === 'h' ? (stemCode !== 'q' && causativeOf(base) ? { verb: causativeOf(base), passive: false, how: 'factitif' } : plain) : null;
        if (stemCode === 'h') {
            if (!ACTIVE_STEMS[main]) return null;
            var faire = parsed.filter(function (g) { return g.inf === 'faire' && g.rest && !g.refl; })[0];
            if (faire) return { verb: faire, passive: false, how: 'causatif' };
            var rendre = causativeOf(base);
            if (rendre) return { verb: rendre, passive: false, how: 'factitif' };
            return { verb: { inf: 'faire', refl: false, rest: (base.inf + (base.rest ? ' ' + base.rest : '')).trim() }, passive: false, how: 'causatif' };
        }
        if (stemCode === 'N' || PASSIVE_STEMS[stemCode]) return mainActive && transitive ? { verb: base, passive: true, how: 'passif' } : null;
        if (REFLEXIVE_STEMS[stemCode]) return ACTIVE_STEMS[main] && transitive && REFLEXIVE_OK[base.inf] ? { verb: { inf: base.inf, refl: true, rest: base.rest }, passive: false, how: 'réfléchi' } : null;
        return null;
    }

    var PERSON_INDEX = { '1s': 0, '2s': 1, '3s': 2, '1p': 3, '2p': 4, '3p': 5 };
    function pgnOf(pgn) {
        if (pgn.length !== 3) return null;
        var i = PERSON_INDEX[pgn.charAt(0) + pgn.charAt(2)];
        return i === undefined ? null : { person: i, gender: pgn.charAt(1) === 'f' ? 'f' : 'm' };
    }

    // « dans » ou « comme » + infinitif construit + suffixe : une proposition de temps (« quand ils sortent »), le suffixe étant le sujet.
    var SUBJECT_OF = { s1: [0, 'm'], ms2: [1, 'm'], fs2: [1, 'f'], ms3: [2, 'm'], fs3: [2, 'f'], p1: [3, 'm'], mp2: [4, 'm'], fp2: [4, 'f'], mp3: [5, 'm'], fp3: [5, 'f'] };
    function whenClause(spec, lead, who) {
        var last = lead[lead.length - 1];
        var sub = SUBJECT_OF[who];
        if (!sub || (last !== 'dans' && last !== 'comme')) return null;
        var out = Verb.finite({ verb: spec.verb, tense: 'pres', person: sub[0], gender: sub[1], passive: spec.passive });
        return out ? lead.slice(0, -1).concat(['quand', out]) : null;
    }

    // La forme conjuguée en français, ou null. `lead` : les mots (« et », « pour ») qui précèdent ; `def` : la forme porte l'article (participe : « celui qui »).
    function conjugateVerb(entry, code, strong, lead, def, objWho, ctx) {
        var stemCode = code.charAt(1);
        var tense = code.charAt(2);
        var spec = verbSpec(entry, stemCode, strong, ctx);
        if (!spec) return null;
        var obj = objWho && Verb.OBJ[objWho] ? objWho : null;
        if (objWho && !obj) return null;
        if (obj && tense === 'c') return whenClause(spec, lead, objWho);   // le suffixe d'un infinitif construit est son sujet (בְּצֵאתָם « quand ils sortent »)
        var head = lead.filter(Boolean);
        var out = null;
        if (/^[pqiwvhj]$/.test(tense)) {
            var pg = pgnOf(code.slice(3));
            if (!pg) return null;
            var t = { p: 'pc', w: 'ps', i: 'fut', q: 'fut', v: 'imp', h: 'subj', j: 'subj' }[tense];
            if (tense === 'v' && pg.person !== 1 && pg.person !== 4) return null;
            if (tense === 'h' && pg.person !== 0 && pg.person !== 3) return null;
            out = Verb.finite({ verb: spec.verb, tense: t, person: pg.person, gender: pg.gender, passive: spec.passive, obj: obj });
            if (out && (tense === 'w' || tense === 'q')) head = [];
        } else if (tense === 'r' || tense === 's') {
            if (code.charAt(5) === 'c') return null;                       // état construit : « celui qui … de »
            var gender = code.charAt(3) === 'f' ? 'f' : 'm';
            var plural = code.charAt(4) === 'p';
            if (tense === 's') {
                if (spec.passive) return null;
                if (def) {
                    // « les taillées » : celles qui sont taillées (un verbe qui se met au passif seulement).
                    if (spec.verb.refl || INTRANSITIVE[spec.verb.inf] || obj) return null;
                    var whoS = plural ? (gender === 'f' ? 'celles' : 'ceux') : (gender === 'f' ? 'celle' : 'celui');
                    out = Verb.finite({ verb: spec.verb, tense: 'pres', person: plural ? 5 : 2, gender: gender, passive: true, subject: whoS + ' qui' });
                } else out = Verb.pastPart({ verb: spec.verb, obj: obj }, gender, plural);
            } else if (def) {
                var who = plural ? (gender === 'f' ? 'celles' : 'ceux') : (gender === 'f' ? 'celle' : 'celui');
                out = Verb.finite({ verb: spec.verb, tense: 'pres', person: plural ? 5 : 2, gender: gender, passive: spec.passive, obj: obj, subject: who + ' qui' });
                if (out) head = head.filter(function (x) { return x !== 'le/la'; });
            } else {
                out = Verb.finite({ verb: spec.verb, tense: 'pres', person: plural ? 5 : 2, gender: gender, passive: spec.passive, obj: obj });
            }
        } else if (tense === 'c' || tense === 'a') {
            if (tense === 'a') { head = []; out = Verb.infinitive({ verb: spec.verb, passive: spec.passive, obj: obj }); }
            else {
                // « dans » + infinitif construit : « en disant » ; « à » : « pour dire » ; « de » : « de dire ».
                var first = head[head.length - 1];
                if (first === 'dans') {
                    head = head.slice(0, -1).concat(['en']);
                    out = Verb.presentPart({ verb: spec.verb, passive: spec.passive, obj: obj });
                } else if (first === 'comme') return null;
                else {
                    head = head.map(function (x) { return x === '\u00e0' ? 'pour' : x; });
                    out = Verb.infinitive({ verb: spec.verb, passive: spec.passive, obj: obj });
                }
            }
        }
        if (!out) return null;
        var res = head.concat([out]);
        res.how = spec.how || null;
        return res;
    }

    function verbLabel(code) {
        // V + binyan + temps + (personne genre nombre | genre nombre état)
        var b = BINYAN[code.charAt(1)] || '';
        var t = code.charAt(2);
        var parts = [b, TENSE[t] || ''];
        if (/^[pqiwhjv]$/.test(t)) {
            var pgn = code.slice(3);
            if (pgn.length === 3) parts.push((PERSON[pgn.charAt(0)] || '') + ' ' + (GENDER[pgn.charAt(1)] || '') + ' ' + (NUMBER[pgn.charAt(2)] || ''));
        } else if (t === 'r' || t === 's') {
            parts.push((GENDER[code.charAt(3)] || '') + ' ' + (NUMBER[code.charAt(4)] || '') + (STATE[code.charAt(5)] || ''));
        }
        return parts.filter(Boolean).map(function (x) { return x.trim(); }).join(' \u00b7 ');
    }

    // Le sens d'une analyse, ou null quand on ne sait pas la dire.
    function describe(analysis, form, ctx) {
        var a = parse(analysis);
        var stem = a.stem;
        var suffixWho = a.suffix && a.suffix.charAt(1) === 'p' ? WHO[a.suffix.slice(2)] : null;
        var directional = a.suffix && a.suffix.charAt(1) === 'd';
        var def = a.prefixes.some(function (p) { return p.letter === 'd' || /d$/.test(p.code); });
        var lead = a.prefixes.filter(function (p) { return p.letter !== 'd' && PREFIX_FR[p.letter] !== undefined; }).map(function (p) { return PREFIX_FR[p.letter]; }).filter(Boolean);
        var last = lead.length ? lead[lead.length - 1] : null;
        var bare = !a.prefixes.length && !a.suffix;
        var result = { form: form, fr: '', label: null, entry: null, name: '', tr: '', pos: '', bare: false, kind: 'morph', who: suffixWho ? [suffixWho] : [] };

        // Préposition collée à un suffixe, sans radical : בּוֹ, לָנוּ.
        if (!stem) {
            if (!suffixWho || !last) return null;
            var pron = Suffix.PRONOUNS[suffixWho];
            var head = lead.slice(0, -1).join(' ');
            var w = { 'dans': 'en', 'à': 'à', 'comme': 'comme', 'de': 'de' }[last] || last;
            result.fr = (head ? head + ' ' : '') + (last === 'de' && /^[eé]/.test(pron) ? "d\u2019" : w + ' ') + pron;
            result.name = { 'dans': 'בְּ', 'à': 'לְ', 'comme': 'כְּ', 'de': 'מִן' }[last] || '';
            result.pos = 'préposition';
            return result;
        }
        var entry = entryOf(stem.strong);
        if (!entry) return null;
        var code = stem.code;
        var kind = code.charAt(0);
        // Un participe dont le mot du dictionnaire est un nom (אֹיֵב « ennemi ») se lit comme un nom : Vqrmpc → Ncmpc.
        if (kind === 'V' && /^V.[rs]/.test(code) && /^nom/.test(entry.pos)) { code = 'Nc' + code.slice(3); kind = 'N'; }
        var base = stripNote(entry.fr[0]);
        result.entry = entry;
        result.name = entry.he;
        result.tr = entry.tr;
        result.pos = entry.pos;
        var words;

        if (stem.strong === 'H7225' && last === 'dans' && !def && !suffixWho && /^Nc.sa$/.test(code)) {
            words = lead.slice(0, -1).concat(['au commencement']);              // בְּרֵאשִׁית
        } else if (stem.strong === 'H6440' && (last === '\u00e0' || last === 'de' || last === 'dans')) {
            // פָּנִים sous une préposition : « devant » (לִפְנֵי), « de devant » (מִפְּנֵי), « devant lui ».
            words = lead.slice(0, -1).concat([(last === 'de' ? 'de devant' : 'devant') + (suffixWho ? ' ' + Suffix.PRONOUNS[suffixWho] : '')]);
        } else if (kind === 'A' && /^A[co]/.test(code)) {
            // Les nombres : « sept », « vingt » (pas de pluriel ni de « de ») ; avec un suffixe : « eux deux ».
            words = lead.concat([(suffixWho ? Suffix.PRONOUNS[suffixWho] + ' ' : '') + base]);
        } else if (kind === 'N' && code.charAt(1) !== 'p' || kind === 'A') {
            var number = code.charAt(3), state = code.charAt(4);
            var plural = number === 'p' || number === 'd';
            var np;
            if (suffixWho) np = Suffix.nounGloss(entry, suffixWho, plural) || base;
            else {
                var nf = Suffix.nounForm(entry, plural);
                var shown = nf.noun;
                plural = nf.plural;
                // Un « nom » du dictionnaire qui est en fait une locution (« à cause de », « à côté de ») se lit tel quel.
                var prepLike = /^(?:à|de|d\u2019|en|pour|sans|avec|par|vers|sur|sous|selon|jusqu)(?:\s|\u2019|$)/.test(nf.base);
                var prepLead = !!last && (last === 'dans' || last === '\u00e0' || last === 'de' || last === 'comme');
                // Un nom construit après une préposition ouvre presque toujours un groupe défini (« aux fils d'Israël ») ; un nom seul reste indéfini (« dans un pays »).
                var useDef = def || (state === 'c' && prepLead && kind === 'N');
                var art = NO_DE[stem.strong] || prepLike ? '' : article(entry, nf.base, plural, useDef, !useDef && prepLead && kind === 'N', last, /^Ng/.test(code) ? code.charAt(2).replace('c', '').replace('b', '') : '');
                var merged = useDef && art && (last === '\u00e0' || last === 'de') ? contract(last, art) : null;
                if (art.indexOf("d\u2019un") === 0) { lead.pop(); np = art + shown; }
                else if (merged) { lead.pop(); np = merged + shown; } else np = art + shown;
                if (prepLike) lead = lead.filter(function (x) { return x === 'et'; });
                if (NO_DE[stem.strong] || prepLike) np = prepLike ? nf.base : shown;                                   // « dans tout », pas « dans le tout de »
                else if (state === 'c') np += ' de';
            }
            words = lead.concat([np]);
        } else if (stem.strong === 'H834' && last === 'comme') {
            words = lead.slice(0, -1).concat(['comme']);                    // כַּאֲשֶׁר
        } else if (kind === 'P' && def && stem.strong === 'H1931') {
            words = lead.concat([/f/.test(code.charAt(3) || '') || code.slice(2, 4) === 'xf' ? 'cette\u2026 l\u00e0' : 'ce\u2026 l\u00e0']);   // הַהוּא, הַהִיא
        } else if (kind === 'R') {
            var fr0 = (Suffix.PREP_FR[stem.strong] || [stripNote(entry.fr[0])])[0];
            var phrase = suffixWho ? fr0 + ' ' + Suffix.PRONOUNS[suffixWho] : fr0;
            if (def && !suffixWho) phrase += ' ' + 'le/la';
            words = lead.concat([phrase]);
        } else if (kind === 'T' && code.charAt(1) === 'o') {
            words = lead.concat([suffixWho ? Suffix.OBJECTS[suffixWho] + ' (objet direct)' : '(objet direct)']);
        } else if (kind === 'V') {
            result.label = verbLabel(code);
            var tense = code.charAt(2);
            var conj = conjugateVerb(entry, code, stem.strong, lead, def, suffixWho, ctx);
            if (conj) { result.conjugated = true; result.voice = conj.how || null; words = conj; }
            else words = (tense === 'w' || tense === 'q' ? [] : tense === 'c' ? lead.map(function (x) { return x === '\u00e0' ? 'pour' : x; }) : lead).concat([base]);
            if (suffixWho && !conj) words.push('+ ' + Suffix.OBJECTS[suffixWho]);
        } else if (kind === 'N') {
            // noms propres : le nom lui-même, préfixé.
            words = lead.concat([base]);
        } else {
            words = lead.concat([base]);
        }
        if (directional) words.unshift('vers');
        result.fr = words.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ([\u2019])/g, '$1').replace(/(^|\s)de (?!h(?:onte|aut|asard|ache|aine|ardi|ameau|ar[cp]))(?=[AEIOUYHÀÂÉÈÊÎÔÛaeiouyhàâéèêîôû])/g, '$1d\u2019').trim();
        result.bare = bare && (
            /^N[cgp][bmf]sa$/.test(code) || /^Np/.test(code) || /^A[acoOg][bmf]sa$/.test(code) || kind === 'R' || kind === 'D' || kind === 'C' || kind === 'P' ||
            (kind === 'T' && code.charAt(1) !== 'o') || code === 'Vqp3ms'
        );
        if (kind === 'N' && /^N[pg]/.test(code)) result.bare = bare;
        return result.fr ? result : null;
    }

    // Les mots d'un verset tels que l'écran les compte : séparés par une espace ou un maqaf, sans les marques de paracha (פ), (ס) ni le paseq. Le même découpage sert à générer
    // les positions (scripts/lexicon/morph.js) et à retrouver la position d'un mot touché.
    function tokenize(text) {
        return String(text == null ? '' : text).replace(/\u05BE/g, ' ').split(/\s+/).filter(function (t) {
            return /[א-ת]/.test(t) && !/^[({\[]?[פס][)}\]]?$/.test(t.replace(/[^א-ת(){}\[\]]/g, ''));
        });
    }

    // Une petite empreinte d'une forme, pour s'assurer que la position d'un verset est bien celle de ce mot.
    function hash(key) {
        var x = 0;
        for (var i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) % 46649;
        return x.toString(36);
    }

    // La lecture notée pour ce mot à cette place : `place` = { book, c, v, pos } (livre, chapitre et verset comptés depuis 0, rang du mot dans le verset) ; l'indice de l'analyse
    // dans la liste de la forme, ou -1 (rien de noté, ou la place ne correspond pas à ce mot).
    function placed(data, place, key) {
        var list = data.verses && place && (!data.book || data.book === place.book) ? data.verses[place.c + '.' + place.v] : null;
        if (!list) return -1;
        var h = hash(key);
        var found = -1;
        list.split(' ').some(function (item) {
            var p = item.split('.');
            if (Number(p[0]) === place.pos && p[1] === h) { found = Number(p[2]); return true; }
            return false;
        });
        return found;
    }

    // Les sens d'une forme, la plus fréquente d'abord (au plus deux, s'ils diffèrent) : [{ form, fr, label, entry, name, tr, pos, bare }] ou null.
    // Avec `place`, la lecture notée pour ce mot dans ce verset passe seule : plus d'ambiguïté.
    function analyze(word, data, place) {
        if (!data || !data.forms) return null;
        var key = formKey(String(word == null ? '' : word).split('\u05BE').pop());
        var raw = data.forms[key];
        if (!raw) return null;
        var form = Suffix.clean(String(word).split('\u05BE').pop());
        var list = raw.split(' ');
        var at = placed(data, place, key);
        if (at >= 0 && list[at]) {
            var one = describe(list[at], form, data);
            if (one) { one.placed = true; return [one]; }
        }
        var seen = {};
        var out = [];
        list.forEach(function (an) {
            var d = describe(an, form, data);
            if (!d) return;
            var k = d.fr + '|' + (d.label || '');
            if (seen[k]) return;
            seen[k] = true;
            // Une seconde lecture seulement si elle apporte autre chose (pas un nom propre de même écriture).
            if (out.length && /^Np/.test((parse(an).stem || {}).code || '')) return;
            if (out.length < 2) out.push(d);
        });
        return out.length ? out : null;
    }

    return { analyze: analyze, describe: describe, parse: parse, formKey: formKey, verbLabel: verbLabel, tokenize: tokenize, hash: hash };
});
