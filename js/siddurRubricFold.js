// Les longues consignes du Siddour deviennent des notes de halakha repliées (js/app/siddur.js : sdFoldRubrics).
// Cœur pur, testé par tests/siddurRubricFold.test.js : quelles consignes replier, sous quel titre, en quels paragraphes.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiddurRubricFold = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const LONG = 300;       // une note : au moins tant de caractères en tout
    const PART = 200;       // une consigne plus courte ne se replie jamais : c'est une indication à suivre sur-le-champ
    const PARA = 260;       // un paragraphe de la note se coupe à la première fin de phrase après tant de caractères

    // Les titres écrits à la main : le début du texte français → le titre (true : une explication ou un déroulement, pas une règle). Les autres se tirent de la première phrase.
    const TITLES = [
        [/^On dit la lecture du Chéma avec/, 'Lire le Chéma avec concentration'],
        [/^Si l'on a oublié de dire «\s(Agrée-nous|Retsé)\s»/, 'Oubli de « Retsé » ou de « Yaalé véyavo »'],
        [/^Les eaux finales/, 'Mayim Aharonim'],
        [/^Après avoir mangé des fruits d'arbre/, 'Quelle bénédiction après avoir mangé'],
        [/^Celui qui achète ou fait confectionner/, 'Bénédiction sur un vêtement neuf'],
        [/^Il convient de veiller, à la sortie du Chabbat/, 'La prière de la sortie de Chabbat'],
        [/^Qédoucha/, 'Comment dire la Qédoucha'],
        [/^Pendant la répétition de l'officiant, on dit la Qédoucha/, 'Comment dire la Qédoucha'],
        [/^Le Chabbat qui précède Roch Hodech/, 'Annoncer Roch \'Hodech'],
        [/^En entrant chez lui/, 'En rentrant chez soi le vendredi soir'],
        [/^Il boit un quart de log/, 'Boire le vin du Kiddouch'],
        [/^En arrivant chez soi, on se tient/, 'Avant le repas de Chabbat matin'],
        [/^On dresse toujours sa table/, 'Le quatrième repas (Mélavé Malka)'],
        [/^On se tient debout et on dit la confession/, 'Le Vidouï du coucher'],
        [/^On prie comme les jours de semaine, on dit «\sAl hanissim\s»/, 'Déroulement de la prière à \'Hanouka', true],
        [/^On prie comme les autres jours, on mentionne/, 'Déroulement : \'Hanouka et Roch \'Hodech', true],
        [/^On prie comme les autres Chabbats, on dit «\sAl hanissim\s»/, 'Déroulement : Chabbat \'Hanouka', true],
        [/^On prie comme les autres Chabbats, on dit «\sYaalé/, 'Déroulement : Chabbat, \'Hanouka et Roch \'Hodech', true],
        [/^Le Ramban, de mémoire bénie/, 'La lettre du Ramban : son histoire', true],
        [/^(On poursuit avec|On continue avec|Et l'officiant dit le demi-Kaddich ; on sort)/, 'Déroulement de la fin de la prière', true],
        [/^Commandement positif : celui qui construit/, 'Le garde-corps du toit (maaké)'],
        [/^C'est un commandement de la Torah de fixer/, 'Fixer une mézouza'],
        [/^Le jour de Pourim, on prie/, 'Déroulement de la prière de Pourim', true],
        [/^Le chantre dit le demi-Kaddich, Achré/, 'Déroulement de la fin de la prière', true],
        [/^Certains ont l'usage de faire l'annulation/, 'Quand et devant qui annuler ses vœux'],
        [/^On soulève les deux côtés de son manteau/, 'Les gestes et l\'intention de Tachlikh'],
        [/^À Arvit, la nuit de la fête/, 'Après la Amida du soir de fête'],
        [/^Celui qui part en voyage/, 'Quand dire la prière du voyageur'],
        [/^On dit la prière du voyageur une fois/, 'Quand dire la prière du voyageur'],
        [/^Tous les produits de la terre/, 'Quels produits prélever'],
        [/^Après un plat fait avec l'une des cinq/, 'Quand et comment dire cette bénédiction'],
        [/^Cette formule \[Modé ani\]/, 'Modé ani et l\'ablution des mains'],
        [/^Il faut être pudique dans les toilettes/, 'La pudeur aux toilettes'],
        [/^On dit toutes ces bénédictions/, 'Qui dit les bénédictions du matin'],
        [/^Il faut être très attentif à la bénédiction de la Torah/, 'La bénédiction de la Torah'],
        [/^Selon la coutume séfarade, on ne dit pas «\sLamn/, 'Les jours où l\'on omet ces passages'],
        [/^Le matin, on ne dit la bénédiction sur les tsitsit/, 'À partir de quelle heure bénir sur le talit'],
        [/^On se couvre la tête et on s'enveloppe/, 'Comment s\'envelopper du talit'],
        [/^Après avoir mis le grand talit/, 'Le sens des téfilines'],
        [/^L'emplacement du téfilin du bras/, 'Où placer le téfilin du bras'],
        [/^On aura l'intention d'acquitter aussi/, 'Serrer le téfilin du bras, puis celui de la tête'],
        [/^Dans quel cas dit-on cela/, 'Si l\'on a parlé entre les deux téfilines'],
        [/^Quatre personnes doivent rendre grâce/, 'Birkat haGomel : qui doit la dire'],
        [/^Il convient de dire avant les relations/, 'Avant les relations conjugales'],
        [/^Ordre d'étude pour son père/, 'L\'étude pour un parent défunt'],
        [/^Dans le livre Étz Éden/, 'Étudier Mikvaot, chapitre 7, pour un défunt'],
        [/^Chaque soir, on dit les bénédictions «\sLéhadlik/, 'Allumer les lumières de \'Hanouka'],
        [/^Il est expliqué dans la Guémara et chez/, 'Quels vœux peut-on annuler'],
        [/^On connaît la valeur du lever de minuit/, 'Se lever à minuit'],
        [/^Voici les jours où l'on dit le Hallel complet/, 'Hallel complet ou demi-Hallel'],
        [/^À Roch 'Hodech, les jours de fête et pendant/, 'Déroulement de la prière après le Hallel', true],
        [/^Le loulav et ses espèces/, 'Préparer et balancer le loulav'],
        [/^La veille de Kippour, l'usage est/, 'L\'usage des Kaparot'],
        [/^On commence à compter l'Omer/, 'Quand compter l\'Omer'],
        [/^(Le soir, après la prière|À Arvit, après la prière), on commence à compter/, 'Quand compter l\'Omer'],
        [/^C'est un commandement positif pour tout homme d'Israël de racheter/, 'Le rachat du premier-né'],
        [/^Certains ont l'usage de faire un repas ; s'il y a/, 'Le repas du rachat'],
        [/^Celui qui prie doit avoir/, 'Se concentrer pendant la Amida'],
        [/^Si l'on (a omis de dire|n'a pas dit) (?:«\s)?(Zokhrénou|Souviens-Toi de nous)/, 'Oubli de « Zokhrénou »'],
        [/^Si l'on (a omis|s'est trompé et qu'on n'a pas dit)(,| de dire)? en hiver/, 'Oubli de « Machiv haroua\'h »'],
        [/^Si l'on s'est trompé et qu'on a conclu «\s(Haël hakadoch|le Dieu saint)/, 'Oubli de « Hamélekh hakadoch »'],
        [/^Si l'on a oublié de dire «\s(Tal oumatar|la rosée et la pluie)/, 'Oubli de « Tal oumatar »'],
        [/^(Toute l'année|Durant toute l'année), si l'on a dit «\s(Hamélekh|le Roi)/, '« Hamélekh hamichpat » : en cas d\'erreur'],
        [/^Lorsqu'on dit (?:«\s)?(Modim|Nous Te rendons)/, 'Comment s\'incliner à Modim'],
        [/^Lorsque l'officiant arrive à/, 'L\'assemblée pendant Modim'],
        [/^À Hanouka et à Pourim, on dit (?:«\s)?(Al [Hh]anissim|Pour les miracles)/, 'Oubli de « Al hanissim »'],
        [/^Si l'on a oublié de dire «\s(Oukhtov|Et inscris)/, 'Oubli de « Oukhtov »'],
        [/^Si l'on n'a pas dit «\s(Béséfer|Dans le livre)/, 'Oubli de « Béséfer \'haïm »'],
        [/^Si l'on a oublié de dire (Yaalé Véyavo|«\sQue s'élèvent)/, 'Oubli de « Yaalé véyavo »'],
        [/^La raison pour laquelle on a institué de bénir Israël/, 'Pourquoi bénir Israël à la fin de la prière', true],
        [/^Quand vient la nuit, on dit/, 'La prière du soir'],
        [/^On dit «\sFais-nous coucher\s»/, '« Hachkivénou » et sa conclusion'],
        [/^Quant à la coutume d'interrompre par/, 'Les versets avant la Amida du soir'],
        [/^On ne sanctifie la nouvelle lune/, 'Quand sanctifier la lune'],
        [/^Selon la Kabbale, on ne sanctifie/, 'Quand sanctifier la lune'],
        [/^L'officiant ne répète pas la prière/, 'La bénédiction « Méïn chéva »'],
        [/^(«\sPsaume de reconnaissance\s»|Mizmor létodah)/, '« Mizmor létoda » : quand et comment le dire'],
        [/^Quiconque n'a pas dit «\sEmet/, '« Émet véyatsiv » et « Émet véémouna »'],
        [/^La raison pour laquelle on a institué de le dire à la fin/, 'Pourquoi dire ce passage à la fin', true],
        [/^La raison pour laquelle on a institué l'ordre de la Kedoucha/, 'Pourquoi une Qédoucha à la fin de la prière', true],
        [/^On a coutume de dire tous les jours de la semaine le cantique/, 'Le psaume du jour', true],
        [/^Les Sages ont dit \(Menahot/, 'Étudier les sacrifices', true],
        [/^On dit le passage du sacrifice perpétuel/, 'Quand dire le passage du sacrifice perpétuel'],
        [/^On a fixé de répéter, après le passage/, 'Pourquoi « Eizéhou mékoman »', true],
        [/^Pourquoi disons-nous le Kaddish/, 'Pourquoi le Kaddich est en araméen', true],
        [/^Salomon dit ce psaume/, 'L\'origine de ce psaume', true],
        [/^Il faut avoir une intention particulière en disant Téhila/, 'Dire « Téhila léDavid » avec attention'],
        [/^On a institué de dire «\sVayoshéa/, 'Pourquoi le Cantique de la mer', true],
        [/^On ne dit pas «\sÉl érekh/, 'Les jours où l\'on ne dit pas « El érekh apayim »'],
        [/^Moïse notre maître et les prophètes/, 'Pourquoi lire la Torah le lundi et le jeudi', true],
        [/^Au moment de l'élévation du Séfer/, 'L\'élévation du Séfer Torah'],
        [/^Raison (correcte|juste) pour laquelle la confession/, 'Pourquoi le Vidouï est au pluriel', true],
        [/^Les jours de jeûne public et durant/, 'Quand dire Avinou Malkénou'],
        [/^On a coutume de multiplier les supplications/, 'Les supplications du lundi et du jeudi'],
        [/^On s'incline au début et à la fin/, 'Quand et comment s\'incliner'],
        [/^On prend les (trois )?matsot/, 'Manger la matsa (Motsi, Matsa)'],
        [/^Chacun des membres de la maison prend sa coupe/, 'Tenir et boire la coupe du Kiddouch'],
        [/^Après avoir terminé son repas, on prend la moitié/, 'Manger l\'Afikoman'],
        [/^Pendant les sonneries, il est interdit/, 'Se taire pendant les sonneries'],
        [/^Le 1er jour de Roch Hachana, même si/, 'Quand et où dire Tachlikh'],
        [/^Il faut faire tout son possible pour ne pas parler/, 'Ne pas parler après « Hamapil »'],
        [/^L'officiant dicte aux prêtres/, 'La bénédiction des Cohanim']
    ];
    const clean = t => String(t).replace(/’/g, '\'').replace(/[ \n\t]+/g, ' ').replace(/^\(?Rubrique\)?\s*:?\s*/, '').trim();

    // Les consignes à replier ensemble : [[premier, dernier], …], d'après les longueurs de consignes qui se suivent sans texte entre elles (0 : autre chose).
    function runs(lengths) {
        const out = [];
        let from = -1, total = 0;
        for (let i = 0; i <= lengths.length; i++) {
            if (i < lengths.length && lengths[i] >= PART) { if (from < 0) { from = i; total = 0; } total += lengths[i]; continue; }
            if (from >= 0 && total >= LONG) out.push([from, i - 1]);
            from = -1;
        }
        return out;
    }
    // Le titre écrit à la main d'un texte français, ou null.
    function ownTitle(text) {
        const plain = clean(text).replace(/\s+/g, ' ');
        const hit = TITLES.find(p => p[0].test(plain));
        return !hit ? null : hit[2] ? hit[1] : 'Halakha\u00a0: ' + hit[1];
    }
    // `prefix` : « Halakha : » dans une autre langue (le texte est alors une traduction : pas de titre écrit à la main).
    function title(text, prefix) {
        const s = clean(text);
        const own = prefix ? null : ownTitle(text);
        if (own) return own;
        // la première proposition ; trop longue, on la coupe entre deux mots
        const end = s.slice(12).search(/[,;:.?!](\s|$)|\s[;:?!]/);
        let first = (end < 0 ? s : s.slice(0, end + 12)).trim();
        if (first.length > 64) first = first.slice(0, 64).replace(/\s+\S*$/, '');
        if ((first.match(/«/g) || []).length > (first.match(/»/g) || []).length) first += '\u00a0»';
        if ((first.match(/“/g) || []).length > (first.match(/”/g) || []).length) first += '”';
        first = (prefix || 'Halakha\u00a0: ') + first;
        return first.length < s.length && !/[.?!»”]$/.test(first) ? first + '…' : first;
    }
    function paragraphs(text) {
        const s = clean(text).replace(/\s*:$/, '.');
        const out = [];
        let cur = '';
        s.replace(/([.?!][»”]?|[.?!]\s»|\))\s+(?=[A-ZÉÈÀÂÊÔÎÇ«“[])/g, '$1\n').split('\n').forEach(p => {
            cur += (cur ? ' ' : '') + p;
            if (cur.length >= PARA) { out.push(cur); cur = ''; }
        });
        if (cur) { if (out.length && cur.length < 80) out[out.length - 1] += ' ' + cur; else out.push(cur); }
        return out;
    }
    return { runs: runs, title: title, ownTitle: ownTitle, titles: () => TITLES.map(p => (p[2] ? '' : 'Halakha\u00a0: ') + p[1]), paragraphs: paragraphs, LONG: LONG, PART: PART };
});
