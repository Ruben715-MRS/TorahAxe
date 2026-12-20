// =========================================================================
// === TORAHAXE — CONJUGAISON FRANÇAISE (sans DOM) ===
// =========================================================================
// Conjugue un verbe français à partir de son infinitif : présent, futur, passé simple, passé composé, impératif, participes. Sert à dire « il dit », « ils ont gardé »
// pour une forme verbale hébraïque (js/lexiconMorphCore.js). Les verbes réguliers des trois groupes sont conjugués par règle ; les verbes irréguliers viennent d'une table,
// avec leurs dérivés (« devenir » comme « venir », « comprendre » comme « prendre »). Un verbe que ni la règle ni la table ne couvrent donne `null` : l'appelant
// n'affiche alors rien de deviné.
//
//   FrenchVerb.parse('s\u2019asseoir')                     → { inf: 'asseoir', refl: true, rest: '' }
//   FrenchVerb.conjugate('dire', 'ps', 2)                   → 'dit'   (temps : pres, fut, ps, imp ; personne : 0 à 5 = je tu il nous vous ils)
//   FrenchVerb.finite({ gloss: 'garder', tense: 'pc', person: 5, gender: 'm' })  → 'ils ont gardé'

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.FrenchVerb = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var set = function (list) { return list.split(' ').reduce(function (o, w) { if (w) o[w] = true; return o; }, {}); };
    var VOWEL = /^[aeiouyhàâäéèêëîïôöùûüœ]/i;

    // Les verbes irréguliers : [présent (6 formes), radical du futur, passé simple (6 formes), participe passé, participe présent, impératif (2e sing., 1re plur., 2e plur.), auxiliaire].
    var IRR = {};
    function irr(inf, pres, fut, ps, pp, ppres, imp, aux) {
        IRR[inf] = { pres: pres.split(' '), fut: fut, ps: ps ? ps.split(' ') : null, pp: pp, ppres: ppres, imp: imp ? imp.split(' ') : null, aux: aux || 'avoir' };
    }
    irr('être', 'suis es est sommes êtes sont', 'ser', 'fus fus fut fûmes fûtes furent', 'été', 'étant', 'sois soyons soyez');
    irr('avoir', 'ai as a avons avez ont', 'aur', 'eus eus eut eûmes eûtes eurent', 'eu', 'ayant', 'aie ayons ayez');
    irr('aller', 'vais vas va allons allez vont', 'ir', 'allai allas alla allâmes allâtes allèrent', 'allé', 'allant', 'va allons allez', 'être');
    irr('faire', 'fais fais fait faisons faites font', 'fer', 'fis fis fit fîmes fîtes firent', 'fait', 'faisant', 'fais faisons faites');
    irr('dire', 'dis dis dit disons dites disent', 'dir', 'dis dis dit dîmes dîtes dirent', 'dit', 'disant', 'dis disons dites');
    irr('voir', 'vois vois voit voyons voyez voient', 'verr', 'vis vis vit vîmes vîtes virent', 'vu', 'voyant', 'vois voyons voyez');
    irr('prendre', 'prends prends prend prenons prenez prennent', 'prendr', 'pris pris prit prîmes prîtes prirent', 'pris', 'prenant', 'prends prenons prenez');
    irr('mettre', 'mets mets met mettons mettez mettent', 'mettr', 'mis mis mit mîmes mîtes mirent', 'mis', 'mettant', 'mets mettons mettez');
    irr('battre', 'bats bats bat battons battez battent', 'battr', 'battis battis battit battîmes battîtes battirent', 'battu', 'battant', 'bats battons battez');
    irr('venir', 'viens viens vient venons venez viennent', 'viendr', 'vins vins vint vînmes vîntes vinrent', 'venu', 'venant', 'viens venons venez', 'être');
    irr('tenir', 'tiens tiens tient tenons tenez tiennent', 'tiendr', 'tins tins tint tînmes tîntes tinrent', 'tenu', 'tenant', 'tiens tenons tenez');
    irr('pouvoir', 'peux peux peut pouvons pouvez peuvent', 'pourr', 'pus pus put pûmes pûtes purent', 'pu', 'pouvant', null);
    irr('vouloir', 'veux veux veut voulons voulez veulent', 'voudr', 'voulus voulus voulut voulûmes voulûtes voulurent', 'voulu', 'voulant', 'veuille veuillons veuillez');
    irr('savoir', 'sais sais sait savons savez savent', 'saur', 'sus sus sut sûmes sûtes surent', 'su', 'sachant', 'sache sachons sachez');
    irr('devoir', 'dois dois doit devons devez doivent', 'devr', 'dus dus dut dûmes dûtes durent', 'dû', 'devant', 'dois devons devez');
    irr('valoir', 'vaux vaux vaut valons valez valent', 'vaudr', 'valus valus valut valûmes valûtes valurent', 'valu', 'valant', 'vaux valons valez');
    irr('recevoir', 'reçois reçois reçoit recevons recevez reçoivent', 'recevr', 'reçus reçus reçut reçûmes reçûtes reçurent', 'reçu', 'recevant', 'reçois recevons recevez');
    irr('asseoir', 'assieds assieds assied asseyons asseyez asseyent', 'assoir', 'assis assis assit assîmes assîtes assirent', 'assis', 'asseyant', 'assieds asseyons asseyez');
    irr('mourir', 'meurs meurs meurt mourons mourez meurent', 'mourr', 'mourus mourus mourut mourûmes mourûtes moururent', 'mort', 'mourant', 'meurs mourons mourez', 'être');
    irr('courir', 'cours cours court courons courez courent', 'courr', 'courus courus courut courûmes courûtes coururent', 'couru', 'courant', 'cours courons courez');
        irr('cueillir', 'cueille cueilles cueille cueillons cueillez cueillent', 'cueiller', 'cueillis cueillis cueillit cueillîmes cueillîtes cueillirent', 'cueilli', 'cueillant', 'cueille cueillons cueillez');
    irr('partir', 'pars pars part partons partez partent', 'partir', 'partis partis partit partîmes partîtes partirent', 'parti', 'partant', 'pars partons partez', 'être');
    irr('sortir', 'sors sors sort sortons sortez sortent', 'sortir', 'sortis sortis sortit sortîmes sortîtes sortirent', 'sorti', 'sortant', 'sors sortons sortez', 'être');
    irr('sentir', 'sens sens sent sentons sentez sentent', 'sentir', 'sentis sentis sentit sentîmes sentîtes sentirent', 'senti', 'sentant', 'sens sentons sentez');
    irr('dormir', 'dors dors dort dormons dormez dorment', 'dormir', 'dormis dormis dormit dormîmes dormîtes dormirent', 'dormi', 'dormant', 'dors dormons dormez');
    irr('servir', 'sers sers sert servons servez servent', 'servir', 'servis servis servit servîmes servîtes servirent', 'servi', 'servant', 'sers servons servez');
    irr('mentir', 'mens mens ment mentons mentez mentent', 'mentir', 'mentis mentis mentit mentîmes mentîtes mentirent', 'menti', 'mentant', 'mens mentons mentez');
    irr('vêtir', 'vêts vêts vêt vêtons vêtez vêtent', 'vêtir', 'vêtis vêtis vêtit vêtîmes vêtîtes vêtirent', 'vêtu', 'vêtant', 'vêts vêtons vêtez');
    irr('repentir', 'repens repens repent repentons repentez repentent', 'repentir', 'repentis repentis repentit repentîmes repentîtes repentirent', 'repenti', 'repentant', 'repens repentons repentez');
    irr('fuir', 'fuis fuis fuit fuyons fuyez fuient', 'fuir', 'fuis fuis fuit fuîmes fuîtes fuirent', 'fui', 'fuyant', 'fuis fuyons fuyez');
    irr('acquérir', 'acquiers acquiers acquiert acquérons acquérez acquièrent', 'acquerr', 'acquis acquis acquit acquîmes acquîtes acquirent', 'acquis', 'acquérant', 'acquiers acquérons acquérez');
    irr('boire', 'bois bois boit buvons buvez boivent', 'boir', 'bus bus but bûmes bûtes burent', 'bu', 'buvant', 'bois buvons buvez');
    irr('croire', 'crois crois croit croyons croyez croient', 'croir', 'crus crus crut crûmes crûtes crurent', 'cru', 'croyant', 'crois croyons croyez');
    irr('lire', 'lis lis lit lisons lisez lisent', 'lir', 'lus lus lut lûmes lûtes lurent', 'lu', 'lisant', 'lis lisons lisez');
    irr('écrire', 'écris écris écrit écrivons écrivez écrivent', 'écrir', 'écrivis écrivis écrivit écrivîmes écrivîtes écrivirent', 'écrit', 'écrivant', 'écris écrivons écrivez');
        irr('naître', 'nais nais naît naissons naissez naissent', 'naîtr', 'naquis naquis naquit naquîmes naquîtes naquirent', 'né', 'naissant', 'nais naissons naissez', 'être');
    irr('croître', 'croîs croîs croît croissons croissez croissent', 'croîtr', 'crûs crûs crût crûmes crûtes crûrent', 'crû', 'croissant', 'croîs croissons croissez');
    irr('suivre', 'suis suis suit suivons suivez suivent', 'suivr', 'suivis suivis suivit suivîmes suivîtes suivirent', 'suivi', 'suivant', 'suis suivons suivez');
    irr('vivre', 'vis vis vit vivons vivez vivent', 'vivr', 'vécus vécus vécut vécûmes vécûtes vécurent', 'vécu', 'vivant', 'vis vivons vivez');
    irr('rire', 'ris ris rit rions riez rient', 'rir', 'ris ris rit rîmes rîtes rirent', 'ri', 'riant', 'ris rions riez');
    irr('plaire', 'plais plais plaît plaisons plaisez plaisent', 'plair', 'plus plus plut plûmes plûtes plurent', 'plu', 'plaisant', 'plais plaisons plaisez');
    irr('taire', 'tais tais tait taisons taisez taisent', 'tair', 'tus tus tut tûmes tûtes turent', 'tu', 'taisant', 'tais taisons taisez');
    irr('vaincre', 'vaincs vaincs vainc vainquons vainquez vainquent', 'vaincr', 'vainquis vainquis vainquit vainquîmes vainquîtes vainquirent', 'vaincu', 'vainquant', 'vaincs vainquons vainquez');
    irr('moudre', 'mouds mouds moud moulons moulez moulent', 'moudr', 'moulus moulus moulut moulûmes moulûtes moulurent', 'moulu', 'moulant', 'mouds moulons moulez');
    irr('coudre', 'couds couds coud cousons cousez cousent', 'coudr', 'cousis cousis cousit cousîmes cousîtes cousirent', 'cousu', 'cousant', 'couds cousons cousez');
    irr('rompre', 'romps romps rompt rompons rompez rompent', 'rompr', 'rompis rompis rompit rompîmes rompîtes rompirent', 'rompu', 'rompant', 'romps rompons rompez');
    irr('haïr', 'hais hais hait haïssons haïssez haïssent', 'haïr', 'haïs haïs haït haïmes haïtes haïrent', 'haï', 'haïssant', 'hais haïssons haïssez');
    irr('maudire', 'maudis maudis maudit maudissons maudissez maudissent', 'maudir', 'maudis maudis maudit maudîmes maudîtes maudirent', 'maudit', 'maudissant', 'maudis maudissons maudissez');
    irr('résoudre', 'résous résous résout résolvons résolvez résolvent', 'résoudr', 'résolus résolus résolut résolûmes résolûtes résolurent', 'résolu', 'résolvant', 'résous résolvons résolvez');
    irr('envoyer', 'envoie envoies envoie envoyons envoyez envoient', 'enverr', 'envoyai envoyas envoya envoyâmes envoyâtes envoyèrent', 'envoyé', 'envoyant', 'envoie envoyons envoyez');
    irr('bouillir', 'bous bous bout bouillons bouillez bouillent', 'bouillir', 'bouillis bouillis bouillit bouillîmes bouillîtes bouillirent', 'bouilli', 'bouillant', 'bous bouillons bouillez');
    irr('plaindre', 'plains plains plaint plaignons plaignez plaignent', 'plaindr', 'plaignis plaignis plaignit plaignîmes plaignîtes plaignirent', 'plaint', 'plaignant', 'plains plaignons plaignez');

    // Les dérivés d'un verbe de la table : suffixe → verbe de la table (« devenir » → « venir »). Le premier suffixe qui correspond l'emporte ; `except` : les verbes qui n'en sont pas.
    var FAMILIES = [
        ['cevoir', 'recevoir'], ['venir', 'venir'], ['tenir', 'tenir'], ['prendre', 'prendre'], ['mettre', 'mettre'], ['battre', 'battre'], ['faire', 'faire'], ['voir', 'voir'],
         ['crire', 'écrire'], ['courir', 'courir'], ['cueillir', 'cueillir'], ['vêtir', 'vêtir'], ['suivre', 'suivre'], ['vivre', 'vivre'], ['rire', 'rire'], ['plaire', 'plaire'], ['vaincre', 'vaincre'],
        ['dire', 'dire'], ['sourire', 'rire'],
        ['partir', 'partir'], ['sortir', 'sortir'], ['sentir', 'sentir'], ['dormir', 'dormir'], ['servir', 'servir'], ['mentir', 'mentir'], ['fuir', 'fuir'],
        ['quérir', 'acquérir'], ['asseoir', 'asseoir'], ['mourir', 'mourir'], ['croire', 'croire'], ['lire', 'lire'], ['boire', 'boire'], ['croître', 'croître'], ['vouloir', 'vouloir'], ['pouvoir', 'pouvoir'], ['savoir', 'savoir'], ['devoir', 'devoir'],
        ['valoir', 'valoir'], ['rompre', 'rompre'], ['moudre', 'moudre'], ['coudre', 'coudre'], ['résoudre', 'résoudre'], ['envoyer', 'envoyer'], ['taire', 'taire'], ['plaindre', 'plaindre']
    ];
    // Verbes dont le suffixe ressemble à une famille mais qui se conjuguent autrement, ou qu'on préfère ne pas deviner.
    var NOT_DERIVED = set('subvenir bienvenir pourvoir servir asservir resservir apercevoir percevoir décevoir concevoir prévoir pourvoir revoir entrevoir surfaire contrefaire malfaire parfaire méfaire ' +
        'accourir encourir concourir discourir recourir secourir parcourir dormir sentir mentir démentir ressentir pressentir consentir repentir apparaître disparaître reparaître comparaître ' +
        'décroître accroître recroître rire sourire suffire circoncire');
    var DERIVED_ALLOWED = set('devenir revenir parvenir survenir convenir provenir prévenir intervenir contrevenir redevenir retenir obtenir soutenir contenir appartenir entretenir maintenir détenir abstenir ' +
        'apprendre comprendre surprendre entreprendre reprendre méprendre déprendre permettre promettre soumettre admettre commettre omettre transmettre remettre démettre compromettre abattre combattre débattre rebattre ' +
        'défaire refaire satisfaire revoir prévoir entrevoir pourvoir apercevoir concevoir percevoir décevoir recevoir revoir décrire inscrire prescrire souscrire transcrire circonscrire récrire proscrire ' +
        'parcourir secourir accourir recourir concourir encourir accueillir recueillir repartir ressortir ressentir pressentir consentir ressentir ' +
        'endormir rendormir desservir résoudre dissoudre absoudre prédire contredire dédire interdire médire redire poursuivre survivre revivre sourire reconnaître méconnaître paraître apparaître disparaître comparaître ' +
        'souvenir revêtir dévêtir renaître accroître décroître convaincre reprendre déplaire complaire interrompre corrompre renvoyer moudre émoudre recoudre découdre faire refaire');

    function irregularOf(inf) {
        if (IRR[inf]) return IRR[inf];
        if (NOT_DERIVED[inf] && !DERIVED_ALLOWED[inf]) return null;
        // Les dérivés réguliers de la table.
        for (var i = 0; i < FAMILIES.length; i++) {
            var suf = FAMILIES[i][0];
            var base = FAMILIES[i][1];
            if (inf.length > suf.length && inf.slice(-suf.length) === suf && DERIVED_ALLOWED[inf]) return derive(inf, suf, base);
        }
        return null;
    }
    // Le verbe dérivé : les formes du verbe de base, derrière le préfixe du dérivé (« devenir » : de + venir ; « décrire » : dé + crire ; « apercevoir » : aper + çois…).
    function derive(inf, suf, base) {
        var b = IRR[base];
        var core = base.slice(base.length - suf.length);
        if (core !== suf) return null;
        var basePrefix = base.slice(0, base.length - core.length);
        var prefix = inf.slice(0, inf.length - core.length);
        var fix = function (x) { return prefix + (basePrefix && x.indexOf(basePrefix) === 0 ? x.slice(basePrefix.length) : x); };
        var out = {
            pres: b.pres.map(fix), fut: fix(b.fut), ps: b.ps ? b.ps.map(fix) : null, pp: fix(b.pp), ppres: fix(b.ppres), imp: b.imp ? b.imp.map(fix) : null,
            aux: DERIVED_AUX[inf] || (AVOIR_DERIVED[inf] ? 'avoir' : b.aux)
        };
        // Les dérivés de « dire » en -disez (vous contredisez, vous prédisez), mais pas « redire » (vous redites).
        if (base === 'dire' && /^(?:pré|contre|dé|inter|mé)$/.test(prefix)) {
            out.pres[4] = prefix + 'disez';
            out.imp = [prefix + 'dis', prefix + 'disons', prefix + 'disez'];
        }
        if (inf === 'prévoir' || inf === 'pourvoir') out.fut = prefix + 'voir';
        if (inf === 'pourvoir') out.ps = ['pourvus', 'pourvus', 'pourvut', 'pourvûmes', 'pourvûtes', 'pourvurent'];
        return out;
    }
    var ETRE = set('aller venir arriver partir sortir entrer rentrer monter descendre tomber retomber rester naître mourir décéder devenir revenir parvenir retourner repartir ressortir accourir échoir');
    var DERIVED_AUX = { devenir: 'être', revenir: 'être', parvenir: 'être', survenir: 'être', intervenir: 'être', provenir: 'être', redevenir: 'être', repartir: 'être', ressortir: 'être', accourir: 'être', renaître: 'être' };
    var AVOIR_DERIVED = { convenir: true, prévenir: true, contrevenir: true };

    // connaître, paraître et leurs dérivés : connais, connaît, connaissons, connus, connu.
    function aitreOf(inf) {
        var stem = inf.slice(0, -5);
        return {
            pres: [stem + 'ais', stem + 'ais', stem + 'aît', stem + 'aissons', stem + 'aissez', stem + 'aissent'], fut: stem + 'aîtr',
            ps: [stem + 'us', stem + 'us', stem + 'ut', stem + 'ûmes', stem + 'ûtes', stem + 'urent'], pp: stem + 'u', ppres: stem + 'aissant',
            imp: [stem + 'ais', stem + 'aissons', stem + 'aissez'], aux: 'avoir'
        };
    }
    // ouvrir, couvrir, offrir, souffrir : présent en -e (j'ouvre), participe en -ert (ouvert).
    function ouvrirOf(inf) {
        var stem = inf.slice(0, -2);
        return {
            pres: [stem + 'e', stem + 'es', stem + 'e', stem + 'ons', stem + 'ez', stem + 'ent'], fut: inf,
            ps: [stem + 'is', stem + 'is', stem + 'it', stem + 'îmes', stem + 'îtes', stem + 'irent'], pp: inf.slice(0, -3) + 'ert', ppres: stem + 'ant',
            imp: [stem + 'e', stem + 'ons', stem + 'ez'], aux: 'avoir'
        };
    }
    // Les verbes en « -indre » (craindre, peindre, joindre…) : même modèle.
    function indreOf(inf) {
        var m = /^(.*?)(a|e|o)indre$/.exec(inf);
        if (!m) return null;
        var stem = m[1] + m[2] + 'in';
        var gn = m[1] + m[2] + 'ign';
        return {
            pres: [stem + 's', stem + 's', stem + 't', gn + 'ons', gn + 'ez', gn + 'ent'], fut: inf.slice(0, -1),
            ps: [gn + 'is', gn + 'is', gn + 'it', gn + 'îmes', gn + 'îtes', gn + 'irent'], pp: stem + 't', ppres: gn + 'ant',
            imp: [stem + 's', gn + 'ons', gn + 'ez'], aux: 'avoir'
        };
    }
    // Les verbes en « -uire » (conduire, détruire, cuire…) : conduis, conduisons, conduisit, conduit ; luire et nuire ont le participe en -i.
    function uireOf(inf) {
        if (!/uire$/.test(inf) || /^(?:suffire|circoncire)$/.test(inf)) return null;
        var stem = inf.slice(0, -2);              // conduire → condui
        return {
            pres: [stem + 's', stem + 's', stem + 't', stem + 'sons', stem + 'sez', stem + 'sent'], fut: inf.slice(0, -1),
            ps: [stem + 'sis', stem + 'sis', stem + 'sit', stem + 'sîmes', stem + 'sîtes', stem + 'sirent'],
            pp: /(?:luire|nuire)$/.test(inf) ? stem : stem + 't', ppres: stem + 'sant',
            imp: [stem + 's', stem + 'sons', stem + 'sez'], aux: 'avoir'
        };
    }

    // --- Les trois groupes réguliers ---------------------------------------------------------------------------------------------------------------------------------------------
    var GEL = set('geler dégeler congeler peler modeler acheter racheter haleter corseter crocheter fureter harceler marteler celer receler démanteler');
    var SEMI_E = /(?:e[mnprstvc]|ev|èv)er$/;     // lever, mener, semer, peser, sevrer, achever…
    function erForms(inf) {
        var stem = inf.slice(0, -2);
        var s1 = stem;                              // radical devant une terminaison muette (je, tu, il, ils)
        var fut = inf;
        // -yer : y devient i devant e muet.
        if (/(?:[aou])yer$/.test(inf) && inf !== 'envoyer') { s1 = stem.slice(0, -1) + 'i'; fut = s1 + 'er'; }
        else if (/eler$|eter$/.test(inf)) {
            if (GEL[inf]) { s1 = stem.slice(0, -2) + 'è' + stem.slice(-1); fut = s1 + 'er'; }
            else { s1 = stem + stem.slice(-1); fut = s1 + 'er'; }
        } else if (/[^aeiouyéèêàâîôûù]e[^aeiouyéèêàâîôûù]er$/.test(inf) && /e[mnprstvcdlg]er$|evrer$/.test(inf)) {
            s1 = stem.slice(0, -2) + 'è' + stem.slice(-1); fut = s1 + 'er';
        } else if (/é[^aeiouyéèêàâîôûù]+er$/.test(inf) && !/éer$/.test(inf)) {
            s1 = stem.replace(/é([^aeiouyéèêàâîôûù]+)$/, 'è$1');
        }
        // nous / vous / passé simple : le radical d'origine, avec ç et ge devant a, o.
        var sn = stem;
        var soft = function (suffix) {
            if (/c$/.test(sn) && /^[aoâ]/.test(suffix) && !/[aeiou]c$/.test(sn + 'x') && true) return sn.slice(0, -1) + 'ç' + suffix;
            if (/g$/.test(sn) && /^[aoâ]/.test(suffix)) return sn + 'e' + suffix;
            return sn + suffix;
        };
        var cer = /cer$/.test(inf), ger = /ger$/.test(inf);
        var hard = function (suffix) {
            if (cer && /^[aoâ]/.test(suffix)) return sn.slice(0, -1) + 'ç' + suffix;
            if (ger && /^[aoâ]/.test(suffix)) return sn + 'e' + suffix;
            return sn + suffix;
        };
        // -yer à nous/vous : y reste (nous payons, nous envoyons).
        return {
            pres: [s1 + 'e', s1 + 'es', s1 + 'e', hard('ons'), sn + 'ez', s1 + 'ent'],
            fut: fut,
            ps: [hard('ai'), sn + 'as', hard('a'), hard('âmes'), hard('âtes'), sn + 'èrent'],
            pp: sn + 'é', ppres: hard('ant'),
            imp: [s1 + 'e', hard('ons'), sn + 'ez'], aux: 'avoir'
        };
    }
    function irForms(inf) {
        var stem = inf.slice(0, -2);
        return {
            pres: [stem + 'is', stem + 'is', stem + 'it', stem + 'issons', stem + 'issez', stem + 'issent'], fut: inf,
            ps: [stem + 'is', stem + 'is', stem + 'it', stem + 'îmes', stem + 'îtes', stem + 'irent'], pp: stem + 'i', ppres: stem + 'issant',
            imp: [stem + 'is', stem + 'issons', stem + 'issez'], aux: 'avoir'
        };
    }
    function reForms(inf) {
        var stem = inf.slice(0, -2);
        return {
            pres: [stem + 's', stem + 's', stem, stem + 'ons', stem + 'ez', stem + 'ent'], fut: inf.slice(0, -1),
            ps: [stem + 'is', stem + 'is', stem + 'it', stem + 'îmes', stem + 'îtes', stem + 'irent'], pp: stem + 'u', ppres: stem + 'ant',
            imp: [stem + 's', stem + 'ons', stem + 'ez'], aux: 'avoir'
        };
    }
    // Les verbes en -ir qui ne se conjuguent pas comme « finir » et qu'on ne sait pas dire : plutôt rien que du faux.
    var IR_UNKNOWN = set('saillir assaillir tressaillir défaillir faillir bouillir tenir venir gésir ouïr sourdre férir');
    var RE_REGULAR = /(?:[^aeiouyéèêîâôûn]dre|ndre|[^s]pondre|rdre)$/;
    var RE_NOT = /(?:prendre|indre|oudre|soudre|coudre|moudre)$/;

    function forms(inf) {
        if (/(?:[^n]|nn)aître$/.test(inf)) return aitreOf(inf);
        var f = inf === 'renaître' ? derive(inf, 'naître', 'naître') : irregularOf(inf);
        if (f) return f;
        if (IR_UNKNOWN[inf]) return null;
        if (/(?:ouvrir|couvrir|offrir|souffrir)$/.test(inf)) return ouvrirOf(inf);
        f = indreOf(inf);
        if (f) return f;
        if (/uire$/.test(inf)) return uireOf(inf);
        if (/er$/.test(inf)) return /^(?:aller|envoyer)$/.test(inf) ? null : erForms(inf);
        if (/ir$/.test(inf)) return irForms(inf);
        if (/dre$/.test(inf) && !RE_NOT.test(inf)) return /(?:andre|endre|ondre|erdre|ordre|ondre|udre)$/.test(inf) ? reForms(inf) : null;
        return null;
    }

    // --- Analyse d'une glose du dictionnaire --------------------------------------------------------------------------------------------------------------------------------------
    // « s'asseoir » → { inf: 'asseoir', refl: true, rest: '' } ; « lire à haute voix » → { inf: 'lire', rest: 'à haute voix' } ; null si ce n'est pas un infinitif.
    function parse(gloss) {
        var g = String(gloss == null ? '' : gloss).normalize('NFC').replace(/\s*\([^)]*\)/g, '').replace(/[\u2019']/g, '\u2019').trim();
        // Les verbes rares du dictionnaire sont glosés au passé composé (« il a jailli », « il s'est caché ») : on en retrouve l'infinitif quand le participe est en -é.
        var pc = /^il (a|est|s\u2019est) ([a-zà-ÿœ]{2,}?)é(?:\s+(.*))?$/i.exec(g);
        if (pc && pc[2] !== 'ét') return { inf: pc[2].toLowerCase() + 'er', refl: pc[1] === 's\u2019est', rest: (pc[3] || '').trim() };
        var m = /^(?:(se\s|s\u2019))?([a-zà-ÿœ-]+(?:er|ir|re|oir|aître|oître))(?:\s+(.*))?$/i.exec(g);
        if (!m) return null;
        var inf = m[2].toLowerCase();
        var rest = (m[3] || '').trim();
        if (/[?…,;]/.test(rest)) return null;
        var refl = !!m[1];
        // « s'en aller », « se faire… » : la suite « en » reste après le verbe.
        return { inf: inf, refl: refl, rest: rest };
    }

    // Le subjonctif présent : le radical de « ils » (présent) pour je, tu, il, ils ; celui de « nous » pour nous et vous ; quelques verbes à part.
    var SUBJ_IRR = {
        être: 'sois sois soit soyons soyez soient', avoir: 'aie aies ait ayons ayez aient', aller: 'aille ailles aille allions alliez aillent',
        pouvoir: 'puisse puisses puisse puissions puissiez puissent', savoir: 'sache saches sache sachions sachiez sachent',
        vouloir: 'veuille veuilles veuille voulions vouliez veuillent', valoir: 'vaille vailles vaille valions valiez vaillent'
    };
    function subjunctive(inf, person) {
        if (SUBJ_IRR[inf]) return SUBJ_IRR[inf].split(' ')[person];
        var f = forms(inf);
        if (!f) return null;
        if (/faire$/.test(inf)) {
            var pre = inf.slice(0, -5);
            return pre + 'fass' + ['e', 'es', 'e', 'ions', 'iez', 'ent'][person];
        }
        var third = f.pres[5].replace(/ent$/, '');
        var first = f.pres[3].replace(/ons$/, '');
        if (f.pres[5] === third || f.pres[3] === first) return null;
        return person === 3 || person === 4 ? first + (person === 3 ? 'ions' : 'iez') : third + ['e', 'es', 'e', '', '', 'ent'][person];
    }

    function conjugate(inf, tense, person) {
        var f = forms(inf);
        if (!f) return null;
        if (tense === 'subj') return subjunctive(inf, person);
        if (tense === 'pres') return f.pres[person];
        if (tense === 'ps') return f.ps ? f.ps[person] : null;
        if (tense === 'fut') return f.fut + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][person];
        if (tense === 'imp') return f.imp ? f.imp[person === 1 ? 0 : person === 3 ? 1 : 2] : null;
        return null;
    }
    function participle(inf) { var f = forms(inf); return f ? f.pp : null; }
    function presentParticiple(inf) { var f = forms(inf); return f ? f.ppres : null; }
    function auxiliary(inf) { var f = forms(inf); return f ? (ETRE[inf] ? 'être' : f.aux) : null; }

    // --- La forme finie complète ---------------------------------------------------------------------------------------------------------------------------------------------------
    var INVARIABLE_REFL = set('plaire complaire déplaire rire sourire nuire succéder');
    var OBJ_GN = { ms3: ['m', false], fs3: ['f', false], mp3: ['m', true], fp3: ['f', true] };
    var COPULA = set('être devenir rester paraître sembler');
    var SUBJ = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
    var REFL = ['me', 'te', 'se', 'nous', 'vous', 'se'];
    var OBJ = { s1: 'me', ms2: 'te', fs2: 'te', ms3: 'le', fs3: 'la', p1: 'nous', mp2: 'vous', fp2: 'vous', mp3: 'les', fp3: 'les' };
    var TONIC = { s1: 'moi', ms2: 'toi', fs2: 'toi', ms3: 'le', fs3: 'la', p1: 'nous', mp2: 'vous', fp2: 'vous', mp3: 'les', fp3: 'les' };
    // « je », « me », « te », « se », « le », « la » devant une voyelle ou un h muet : j', m', t', s', l'.
    var H_ASPIRATED = /^h(?:â|ach|aï|arc|arn|arp|asa|ant|eur|enn|iss|url|ue|uch|och|onn|ous|ouv)/i;
    function elide(word, next) {
        if (/^(?:je|me|te|se|le|la|ne|que)$/.test(word) && VOWEL.test(next) && !H_ASPIRATED.test(next)) return word.slice(0, -1) + '\u2019';
        return word;
    }
    function join(parts) {
        var out = '';
        parts.filter(Boolean).forEach(function (p) {
            if (out && /\u2019$/.test(out)) out += p; else out += (out ? ' ' : '') + p;
        });
        return out;
    }
    // Le participe passé accordé : « venu », « venue », « venus », « venues » (« pris » reste « pris » au pluriel).
    function ppAgree(pp, gender, plural) {
        var out = pp;
        if (gender === 'f') out += 'e';
        if (plural && !/[sx]$/.test(out)) out += 's';
        return out;
    }

    // Un adjectif (« grand », « heureux », « beau ») accordé : féminin et pluriel.
    var ADJ_F = { bon: 'bonne', beau: 'belle', nouveau: 'nouvelle', vieux: 'vieille', gros: 'grosse', bas: 'basse', las: 'lasse', gras: 'grasse', épais: 'épaisse', mauvais: 'mauvaise', long: 'longue', blanc: 'blanche', sec: 'sèche',
        frais: 'fraîche', fou: 'folle', mou: 'molle', faux: 'fausse', doux: 'douce', roux: 'rousse', jaloux: 'jalouse', cruel: 'cruelle', pareil: 'pareille', nul: 'nulle', gentil: 'gentille', sot: 'sotte', muet: 'muette',
        net: 'nette', complet: 'complète', secret: 'secrète', inquiet: 'inquiète', petit: 'petite', ancien: 'ancienne', païen: 'païenne', malin: 'maligne', bénin: 'bénigne', public: 'publique', franc: 'franche', favori: 'favorite',
        premier: 'première', dernier: 'dernière', entier: 'entière', fier: 'fière', cher: 'chère', léger: 'légère', étranger: 'étrangère', amer: 'amère' };
    var ADJ_PL = { beau: 'beaux', nouveau: 'nouveaux', hébreu: 'hébreux', feu: 'feux' };
    function adjective(word, gender, plural) {
        var w = word;
        if (gender === 'f') {
            if (ADJ_F[w]) w = ADJ_F[w];
            else if (/eux$/.test(w)) w = w.slice(0, -1) + 'se';
            else if (/(?:teur)$/.test(w)) w = w.slice(0, -3) + 'trice';
            else if (/eur$/.test(w)) w = w.slice(0, -1) + 'se';
            else if (/f$/.test(w)) w = w.slice(0, -1) + 've';
            else if (/(?:[^e])$/.test(w) && !/e$/.test(w)) w += 'e';
        }
        if (plural) {
            if (gender === 'f') w += 's';
            else if (ADJ_PL[w]) w = ADJ_PL[w];
            else if (/(?:al)$/.test(w) && !/^(?:final|fatal|natal|banal|naval|glacial|tonal)$/.test(w)) w = w.slice(0, -2) + 'aux';
            else if (/eau$/.test(w)) w += 'x';
            else if (!/[sxz]$/.test(w)) w += 's';
        }
        return w;
    }
    var PREPS = set('de d\u2019 à en pour dans sur par avec comme contre sans sous vers chez entre selon devant après avant');
    // « être grand » au pluriel ou au féminin : l'adjectif s'accorde. Renvoie la suite accordée, ou null quand on n'est pas sûr (plusieurs mots sans préposition après le premier).
    function agreeRest(rest, gender, plural) {
        if (!rest) return '';
        var words = rest.split(' ');
        if (PREPS[words[0]]) return rest;
        if (words.length > 1 && !PREPS[words[1]]) return null;
        if (!/^[a-zà-ÿœ-]+$/i.test(words[0])) return null;
        words[0] = adjective(words[0], gender, plural);
        return words.join(' ');
    }

    // spec : { verb: { inf, refl, rest }, tense: 'pres' | 'fut' | 'ps' | 'pc' | 'imp', person: 0-5, gender: 'm' | 'f', passive: bool, obj: 's1'… | null }
    function finite(spec) {
        var v = spec.verb;
        var p = spec.person;
        var plural = p === 3 || p === 4 || p === 5;
        var gender = spec.gender === 'f' ? 'f' : 'm';
        var pronoun = p === 2 ? (gender === 'f' ? 'elle' : 'il') : p === 5 ? (gender === 'f' ? 'elles' : 'ils') : SUBJ[p];
        var tail = v.rest;
        var obj = spec.obj ? OBJ[spec.obj] : null;
        if (obj && (v.refl || spec.passive)) return null;
        var f = forms(v.inf);
        if (!f) return null;
        // « être grand », « devenir maigre » : l'adjectif devrait s'accorder avec le sujet ; on ne conjugue que pour « il ».
        if (COPULA[v.inf] && v.rest) {
            if (obj) return null;
            var agreed = agreeRest(v.rest, gender, plural);
            if (agreed === null) return null;
            v = { inf: v.inf, refl: v.refl, rest: agreed };
            tail = agreed;
        }
        // « il les rendra sages » : après « rendre », l'adjectif s'accorde avec le pronom complément.
        if (v.inf === 'rendre' && obj && v.rest) {
            var oAgreed = agreeRest(v.rest, /^f/.test(spec.obj) ? 'f' : 'm', /^(?:p|mp|fp)/.test(spec.obj));
            if (oAgreed !== null) { v = { inf: v.inf, refl: v.refl, rest: oAgreed }; tail = oAgreed; }
        }
        var parts;
        // Une forme composée : auxiliaire + participe.
        function compound(auxForms, ppForm, subj) {
            var pre = [];
            var clitic = v.refl ? REFL[p] : obj;
            var aux = auxForms;
            var first = clitic ? elide(clitic, aux) : null;
            pre = [subj ? elide(subj, first || aux) : '', first ? first : '', aux];
            return pre.concat([ppForm]);
        }
        if (spec.tense === 'imp') {
            if (!f.imp || p === 2 || p === 5) return null;
            var forms3 = f.imp;
            var idx = p === 1 ? 0 : p === 3 ? 1 : p === 4 ? 2 : p === 0 ? 0 : -1;
            if (idx < 0) return null;
            var verb = forms3[idx];
            if (v.refl) {
                if (p === 0) return null;
                var pr = p === 1 ? 'toi' : p === 3 ? 'nous' : 'vous';
                // « lève-toi », mais « ne » absent ; devant « -toi », l'impératif en -e garde son e : « lève-toi ».
                return join([verb + '-' + pr, tail]);
            }
            if (spec.passive) {
                var be = conjugate('être', 'imp', p === 1 ? 1 : p);
                if (!be) return null;
                return join([be, ppAgree(f.pp, gender, plural), tail]);
            }
            return join([obj ? verb + '-' + TONIC[spec.obj] : verb, tail]);
        }
        var subj = pronoun;
        var aux;
        var fixedSubject = spec.subject || null;   // « celui qui » : le sujet donné tel quel, sans élision
        if (spec.passive) {
            // être + participe passé accordé (« il est gardé », « elle fut gardée », « ils ont été gardés »).
            var ppPass = ppAgree(f.pp, gender, plural);
            if (spec.tense === 'pc') parts = [fixedSubject || elide(subj, 'a'), conjugate('avoir', 'pres', p), 'été', ppPass, tail];
            else {
                var be2 = conjugate('être', spec.tense, p);
                if (!be2) return null;
                parts = [fixedSubject || elide(subj, be2), be2, ppPass, tail];
                if (spec.tense === 'subj') { var sj2 = parts[0]; parts[0] = elide('que', sj2) + (/\u2019$/.test(elide('que', sj2)) ? '' : ' ') + sj2; }
            }
            return join(parts);
        }
        if (spec.tense === 'pc') {
            var auxName = v.refl || ETRE[v.inf] ? 'être' : f.aux;
            var a = conjugate(auxName, 'pres', p);
            var pp = f.pp;
            var ppForm = auxName === 'être' && !(v.refl && INVARIABLE_REFL[v.inf]) ? ppAgree(pp, gender, plural) : pp;
            // Avec « avoir », le participe s'accorde avec le complément qui le précède : « elle l'a donnée », « ils les ont achevés ».
            if (auxName === 'avoir' && obj && OBJ_GN[spec.obj] && !(v.inf === 'faire' && v.rest)) ppForm = ppAgree(pp, OBJ_GN[spec.obj][0], OBJ_GN[spec.obj][1]);
            var clitic = v.refl ? REFL[p] : obj;
            var c = clitic ? elide(clitic, a) : null;
            parts = [fixedSubject || elide(subj, c || a), c, a, ppForm, tail];
            return join(parts);
        }
        var form = conjugate(v.inf, spec.tense, p);
        if (!form) return null;
        var clit = v.refl ? REFL[p] : obj;
        var cl = clit ? elide(clit, form) : null;
        parts = [fixedSubject || elide(subj, cl || form), cl, form, tail];
        // Le subjonctif : « qu'il dise », « que je monte ».
        if (spec.tense === 'subj') { var sj = parts[0]; parts[0] = elide('que', sj) + (/\u2019$/.test(elide('que', sj)) ? '' : ' ') + sj; }
        return join(parts);
    }

    // L'infinitif d'une forme (« se lever », « être gardé », « le garder »), le participe présent (« se levant », « étant gardé ») et le participe passé accordé (« gardée »).
    // spec : { verb: { inf, refl, rest }, passive: bool, obj: 's1'… | null }
    function infinitive(spec) {
        var v = spec.verb;
        var f = forms(v.inf);
        if (!f) return null;
        var obj = spec.obj ? OBJ[spec.obj] : null;
        if (obj && (v.refl || spec.passive)) return null;
        if (spec.passive) return join(['être', f.pp, v.rest]);
        var clitic = v.refl ? 'se' : obj;
        return join([clitic ? elide(clitic, v.inf) : '', v.inf, v.rest]);
    }
    function presentPart(spec) {
        var v = spec.verb;
        var f = forms(v.inf);
        if (!f) return null;
        var obj = spec.obj ? OBJ[spec.obj] : null;
        if (obj && (v.refl || spec.passive)) return null;
        if (spec.passive) return join(['étant', f.pp, v.rest]);
        var clitic = v.refl ? 'se' : obj;
        return join([clitic ? elide(clitic, f.ppres) : '', f.ppres, v.rest]);
    }
    function pastPart(spec, gender, plural) {
        var v = spec.verb;
        var f = forms(v.inf);
        if (!f || v.refl || spec.obj) return null;
        return join([ppAgree(f.pp, gender === 'f' ? 'f' : 'm', plural), v.rest]);
    }

    return {
        parse: parse, adjective: adjective, infinitive: infinitive, presentPart: presentPart, pastPart: pastPart, conjugate: conjugate, participle: participle, presentParticiple: presentParticiple, auxiliary: auxiliary, forms: forms, finite: finite,
        elide: elide, join: join, ppAgree: ppAgree, OBJ: OBJ, TONIC: TONIC, REFL: REFL, SUBJ: SUBJ
    };
});
