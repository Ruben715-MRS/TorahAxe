// =========================================================================
// === DEUIL : le parcours, la visite et le souvenir (outil « deuil ») ======
// =========================================================================
// À FAIRE RELIRE PAR UN RAV.
// Les règles de chaque période sont celles de la note « deuil » de Halakha pratique (js/siddurHalakhaData.js) : l'écran les reprend par le titre de leurs blocs (`blocks`), sans les recopier.
// Ici ne sont ajoutés que les gestes qu'elle ne dit pas. Vérifiés le 26/12/2026 : Choulhan Aroukh, Yoré Déa 339, 357, 362, 378, 387, 402 (texte hébreu sur Sefaria) ; Torah-Box, « Lois générales
// du deuil » (article 18624), question 82487 (Rav Gabriel Dayan) et réponses sur la bougie de la Azkara. La formule séfarade de consolation : articles de vulgarisation seulement.
// Les dates sont calculées par PersonalDatesCore.mourning.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.DeuilCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var TABS = [
        { id: 'parcours', label: 'Parcours' },
        { id: 'visite', label: 'Consoler' },
        { id: 'souvenir', label: 'Azkara' }
    ];

    var PHASES = [
        { id: 'avant', title: 'Avant l\'enterrement', blocks: ['Avant l\'enterrement'], items: [
            ['Appeler la \'Hévra Kadicha', 'Dès que le décès est constaté. Elle prend soin du défunt et dit la marche à suivre.'],
            ['Auprès du mourant', 'Tant qu\'il vit, on ne le laisse pas seul (339, 4).'],
            ['Enterrer sans tarder', 'En pleine terre, le plus tôt possible (357, 1 ; 362, 1).']
        ] },
        { id: 'chiva', title: 'Les sept jours (Chiv\'a)', blocks: ['Les sept jours (chiva)'], items: [
            ['Le premier repas', 'L\'endeuillé ne mange pas le sien : ses voisins ou ses proches le lui apportent (378, 1). Là où l\'on sert un repas complet, on commence par des œufs ou des lentilles (378, 9).'],
            ['S\'asseoir bas', 'Par terre ou sur un siège bas, de 30 cm environ au plus (387, 1).'],
            ['Bougie et miroirs', 'L\'usage est d\'allumer une bougie qui dure les sept jours et de couvrir les miroirs.']
        ] },
        { id: 'chloshim', title: 'Les trente jours (Chlochim)', blocks: ['Les trente jours (chelochim)'], items: [] },
        { id: 'annee', title: 'L\'année, pour un père ou une mère', blocks: ['L\'année, pour un père ou une mère'], items: [] },
        { id: 'plustard', title: 'La nouvelle apprise plus tard', blocks: ['La nouvelle apprise plus tard'], items: [] }
    ];

    // La formule dite à l'endeuillé, selon l'usage (Habad : comme les ashkénazes).
    var FORMULAS = {
        sefarade: { he: 'מִן הַשָּׁמַיִם תְּנֻחָמוּ', tr: '« Min hachamayim ténou\'hamou »', fr: 'Que le Ciel vous console.' },
        ashkenaze: { he: 'הַמָּקוֹם יְנַחֵם אֶתְכֶם בְּתוֹךְ שְׁאָר אֲבֵלֵי צִיּוֹן וִירוּשָׁלָיִם', tr: '« Hamakom yéna\'hèm etkhèm bétokh chéar avélé Tsion virouchalayim »', fr: 'Que Dieu vous console parmi les autres endeuillés de Sion et de Jérusalem.' }
    };
    function formulaFor(rite) { return rite === 'sefarade' || !rite ? FORMULAS.sefarade : FORMULAS.ashkenaze; }

    var VISIT = {
        blocks: ['Rendre visite'],
        items: [
            ['De quoi parler', 'Du défunt : ses qualités, un souvenir. Rien qui ravive inutilement la peine.'],
            ['Si l\'on ne peut pas venir', 'Un appel ou une lettre consolent aussi.']
        ]
    };

    var REMEMBER = [
        ['La date', 'La Azkara suit la date hébraïque du décès.'],
        ['La bougie', 'Une veilleuse d\'environ vingt-quatre heures, de la tombée de la nuit à la fin du jour. Si la Azkara tombe Chabbat, on l\'allume le vendredi avant Chabbat.'],
        ['L\'étude et la tsédaka', 'Réunir des proches pour des paroles de Torah, des Tehilim et des Michnayot, offrir de quoi réciter des bénédictions, prendre sur soi une mitsva.'],
        ['Au cimetière', 'L\'usage est d\'aller sur la tombe, à dix si possible, pour y dire le kaddich.'],
        ['Le jeûne', 'Certains jeûnent le jour du décès d\'un père ou d\'une mère (Rema, Yoré Déa 402, 12).']
    ];

    var SOURCE = 'Sources : Choul\'han Aroukh et Rema, Yoré Déa 339 à 402 ; torah-box.com. En cas de doute, demandez à votre rav : les usages varient selon les communautés.';

    function phase(id) { return PHASES.filter(function (p) { return p.id === id; })[0] || null; }

    // Où l'on en est au jour fixe `today`, d'après le résultat `m` de PersonalDatesCore.mourning : { id: 'avant' | 'chiva' | 'chloshim' | 'annee' | 'fini', day, of }.
    // `day` et `of` (le jour sur le total) ne sont donnés que pour la Chiv'a et les Chlochim.
    function phaseAt(m, today) {
        var step = {};
        m.steps.forEach(function (s) { step[s.id] = s; });
        if (today < m.burial) return { id: 'avant' };
        if (today <= step.chiva.fixed) return { id: 'chiva', day: today - m.burial + 1, of: step.chiva.fixed - m.burial + 1 };
        if (today <= step.chloshim.fixed) return { id: 'chloshim', day: today - m.burial + 1, of: step.chloshim.fixed - m.burial + 1 };
        if (step.year12 && today <= step.year12.fixed) return { id: 'annee' };
        return { id: 'fini' };
    }

    return { TABS: TABS, PHASES: PHASES, FORMULAS: FORMULAS, VISIT: VISIT, REMEMBER: REMEMBER, SOURCE: SOURCE, phase: phase, phaseAt: phaseAt, formulaFor: formulaFor };
});
