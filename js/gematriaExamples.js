// =========================================================================
// === TORAHAXE — GUÉMATRIOT CÉLÈBRES (données) ===
// =========================================================================
// Les exemples de l'écran « Guématria » : des mots (ou des couples de mots) dont la valeur numérique est célèbre dans la tradition juive et kabbalistique.
// Calcul : mispar hekhrakhi (standard), lettres finales à leur valeur ordinaire. La valeur de chaque entrée est vérifiée par le calcul dans
// tests/gematriaExamples.test.js (js/gematriaCore.js) : une valeur fausse fait échouer les tests.
//
// Une entrée :
//   id       identifiant stable ;
//   theme    l'une des clés de THEMES ;
//   kind     « single » (un mot), « equal » (des mots de même valeur) ou « sum » (les premiers mots, additionnés, valent le dernier) ;
//   words    [{ he, tr, fr }] : l'hébreu sans voyelles, la transcription, le sens ;
//   value    la valeur commune (kind « single » et « equal ») ou celle du dernier mot (« sum ») ;
//   title    la ligne d'accroche, en français ;
//   note     l'explication traditionnelle, en français ;
//   source   (facultatif) la référence classique.
// Contenu écrit à la main d'après la tradition rabbinique et kabbalistique : à relire par une personne compétente. La guématria est un outil
// d'interprétation traditionnel (midrash, Kabbale), pas une preuve : deux mots de même valeur sont seulement considérés comme liés.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
    else root.GematriaExamples = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var THEMES = [
        { id: 'vie', label: 'Vie et relations' },
        { id: 'dieu', label: 'Noms divins et Dieu' },
        { id: 'torah', label: 'Torah et personnages' },
        { id: 'mots', label: 'Mots et proverbes' }
    ];

    var LIST = [
        {
            id: 'chai', theme: 'vie', kind: 'single', value: 18,
            words: [{ he: 'חי', tr: 'Haï', fr: 'vivant, vie' }],
            title: 'Haï : la vie',
            note: 'La plus connue dans la vie juive quotidienne : on offre des sommes en multiples de 18 (18 €, 36 €, 180 €…) pour souhaiter « la vie ».'
        },
        {
            id: 'echad-ahava', theme: 'vie', kind: 'equal', value: 13,
            words: [{ he: 'אחד', tr: 'Ékhad', fr: 'un, unité' }, { he: 'אהבה', tr: 'Ahava', fr: 'amour' }],
            title: 'Unité et amour',
            note: 'L\'unité (« Ékhad », comme dans le Chema Israël) et l\'amour ont la même valeur. Ensemble, 13 + 13 = 26, la valeur du Nom divin (יהוה). Enseignement classique : l\'amour réalise l\'unité, et cette unité est liée au divin.'
        },
        {
            id: 'av-em-yeled', theme: 'vie', kind: 'sum', value: 44,
            words: [{ he: 'אב', tr: 'Av', fr: 'père (3)' }, { he: 'אם', tr: 'Em', fr: 'mère (41)' }, { he: 'ילד', tr: 'Yéled', fr: 'enfant' }],
            title: 'Père + mère = enfant',
            note: 'Le père (3) et la mère (41) ensemble valent 44, la valeur de l\'enfant : belle illustration numérique de la famille, où l\'enfant réunit ses deux parents.'
        },
        {
            id: 'tetragramme', theme: 'dieu', kind: 'single', value: 26,
            words: [{ he: 'יהוה', tr: 'Youd-Hé-Vav-Hé', fr: 'le Tétragramme' }],
            title: 'Le Nom de quatre lettres',
            note: 'Le Nom le plus sacré de Dieu, que l\'on ne prononce pas tel qu\'il est écrit. L\'une des valeurs les plus importantes de toute la guématria.'
        },
        {
            id: 'elohim-teva', theme: 'dieu', kind: 'equal', value: 86,
            words: [{ he: 'אלהים', tr: 'Élohim', fr: 'Dieu' }, { he: 'הטבע', tr: 'Ha-Téva', fr: 'la nature' }],
            title: 'Dieu et la nature',
            note: 'Interprétation fréquente : Dieu se révèle aussi à travers les lois de la nature. Le Nom Élohim est celui sous lequel Dieu apparaît dans la création (Genèse 1).'
        },
        {
            id: 'chaddai-metatron', theme: 'dieu', kind: 'equal', value: 314,
            words: [{ he: 'שדי', tr: 'Chaddaï', fr: 'le Tout-Puissant' }, { he: 'מטטרון', tr: 'Métatron', fr: 'Métatron' }],
            title: 'Chaddaï, le Tout-Puissant',
            note: 'Chaddaï est un Nom divin (« le Tout-Puissant »). Dans la tradition kabbalistique, il a la même valeur que Métatron, le grand ange du service divin.'
        },
        {
            id: 'ein-sof-or', theme: 'dieu', kind: 'equal', value: 207,
            words: [{ he: 'אין סוף', tr: 'Ein Sof', fr: 'l\'Infini' }, { he: 'אור', tr: 'Or', fr: 'lumière' }, { he: 'רז', tr: 'Raz', fr: 'mystère' }],
            title: 'L\'Infini, la lumière et le mystère',
            note: 'En Kabbale, Ein Sof (« sans fin ») désigne Dieu au-delà de toute description. Il vaut 207, comme « lumière » (Or), d\'où l\'expression « Or Ein Sof », la lumière infinie, et comme « mystère » (Raz).'
        },
        {
            id: 'torah-611', theme: 'torah', kind: 'single', value: 611,
            words: [{ he: 'תורה', tr: 'Torah', fr: 'Torah, enseignement' }],
            title: 'Torah = 611',
            note: 'On rapproche ce nombre des 613 commandements : 611 + 2 = 613, les deux premiers commandements (« Je suis l\'Éternel… » et « Tu n\'auras pas d\'autres dieux… ») ayant été entendus directement de Dieu, sans passer par Moïse.',
            source: 'Makkot 23b'
        },
        {
            id: 'emet', theme: 'torah', kind: 'single', value: 441,
            words: [{ he: 'אמת', tr: 'Émet', fr: 'vérité' }],
            title: 'La vérité est un carré parfait',
            note: 'Émet vaut 441, soit 21 × 21 : un carré parfait, symbole de solidité et de stabilité. Les trois lettres du mot (alef, mem, tav) sont aussi la première, une lettre du milieu et la dernière de l\'alphabet.'
        },
        {
            id: 'eliezer', theme: 'torah', kind: 'single', value: 318,
            words: [{ he: 'אליעזר', tr: 'Éliézer', fr: 'Éliézer, serviteur d\'Abraham' }],
            title: 'Les 318 hommes d\'Abraham',
            note: 'En Genèse 14:14, Abraham part avec 318 hommes. Le Talmud y voit son seul serviteur Éliézer, dont le nom vaut 318. C\'est l\'une des guématriot les plus citées de la littérature rabbinique.',
            source: 'Nedarim 32a'
        },
        {
            id: 'moshe-hachem', theme: 'torah', kind: 'equal', value: 345,
            words: [{ he: 'משה', tr: 'Moché', fr: 'Moïse' }, { he: 'השם', tr: 'Ha-Chem', fr: 'le Nom (désigne Dieu)' }],
            title: 'Moïse et « le Nom »',
            note: 'Moché vaut 345, comme Ha-Chem (« Le Nom »), la façon courante de désigner Dieu sans le nommer. On y voit le lien singulier entre Moïse, le plus grand des prophètes, et Dieu.'
        },
        {
            id: 'avraham-248', theme: 'torah', kind: 'single', value: 248,
            words: [{ he: 'אברהם', tr: 'Avraham', fr: 'Abraham' }],
            title: 'Abraham = 248',
            note: 'Le nom d\'Abraham vaut 248, comme le nombre des commandements positifs, que la tradition met en regard des 248 membres du corps humain : Abraham aurait accompli toute la Torah avant qu\'elle soit donnée.',
            source: 'Nedarim 32b ; Yoma 28b'
        },
        {
            id: 'nahash-machiah', theme: 'torah', kind: 'equal', value: 358,
            words: [{ he: 'נחש', tr: 'Nakhach', fr: 'serpent' }, { he: 'משיח', tr: 'Machia\'h', fr: 'Messie' }],
            title: 'Le serpent et le Messie',
            note: 'Correspondance kabbalistique célèbre : le Messie est lié à la rectification de la force du Serpent (le nakhach du jardin d\'Éden).'
        },
        {
            id: 'adam-ma', theme: 'torah', kind: 'equal', value: 45,
            words: [{ he: 'אדם', tr: 'Adam', fr: 'l\'homme' }, { he: 'מה', tr: 'Ma', fr: 'quoi ?' }],
            title: 'Adam = « Qu\'est-ce ? »',
            note: 'Adam vaut 45, comme Ma (« quoi ? »). Un enseignement de modestie : l\'homme s\'interroge sur sa place, comme Moïse et Aaron disant « Que sommes-nous ? » (Exode 16:7). Dans la Kabbale, 45 est aussi la valeur du Nom divin de quatre lettres épelé avec des alef (« Ma »).'
        },
        {
            id: 'israel-541', theme: 'torah', kind: 'single', value: 541,
            words: [{ he: 'ישראל', tr: 'Israël', fr: 'Israël' }],
            title: 'Israël = 541',
            note: '541 est un nombre premier (le centième) : il ne se divise que par un et par lui-même. On y a vu l\'image d\'un peuple « qui habite à l\'écart » (Nombres 23:9).'
        },
        {
            id: 'shalom', theme: 'mots', kind: 'single', value: 376,
            words: [{ he: 'שלום', tr: 'Chalom', fr: 'paix' }],
            title: 'Chalom = 376',
            note: 'La paix, le mot du salut et l\'un des Noms de Dieu (Chabbat 10b). Essayez aussi Chalem (שלם, « entier ») : 370, à six de l\'écart.'
        },
        {
            id: 'yayin-sod', theme: 'mots', kind: 'equal', value: 70,
            words: [{ he: 'יין', tr: 'Yayin', fr: 'vin' }, { he: 'סוד', tr: 'Sod', fr: 'secret' }],
            title: 'Le vin et le secret',
            note: 'Origine du proverbe talmudique : « Nikhnas yayin, yatsa sod » (« le vin entre, le secret sort »).',
            source: 'Érouvin 65a'
        },
        {
            id: 'brit-612', theme: 'mots', kind: 'single', value: 612,
            words: [{ he: 'ברית', tr: 'Brit', fr: 'alliance' }],
            title: 'Brit = 612',
            note: 'L\'alliance (la circoncision) vaut 612, soit 613 − 1, à un commandement des 613 : on la rapproche de la Torah entière, dont elle est le sceau dans la chair.'
        }
    ];

    return { THEMES: THEMES, LIST: LIST };
});
