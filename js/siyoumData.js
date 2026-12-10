// =========================================================================
// === TORAHAXE — LE HADRAN : CE QU'ON DIT À LA FIN D'UN TRAITÉ (données, sans DOM) ===
// =========================================================================
// Affiché par l'écran du diplôme (js/app/siyoum.js) pour un siyoum de Michna ou de Talmud (SiyoumCore.hasHadran). Le nom du traité est inséré à la
// place de {name} (en hébreu : « מַסֶּכֶת ברכות »). On ne donne que le Hadran lui-même, dit trois fois ; le reste du siyoum (Yehi ratson, Kaddich
// dé-Rabbanan, qui demande un minyan) varie selon les communautés : l'écran renvoie au siddour et à l'usage de chacun.
//
// À RELIRE PAR UN RAV : la vocalisation, la traduction et la remarque sur l'usage (dire trois fois, Kaddich avec un minyan) n'ont pas été vérifiées
// sur un siddour. Note pour le développeur seulement : ne jamais l'afficher.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiyoumData = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var HADRAN = {
        he: 'הֲדְרָן עֲלָךְ {name} וְהַדְרָךְ עֲלָן, דַּעְתָּן עֲלָךְ {name} וְדַעְתָּךְ עֲלָן, לָא נִתְנְשֵׁי מִינָּךְ {name} וְלָא תִתְנְשֵׁי מִינָּן, לָא בְּעָלְמָא הָדֵין וְלָא בְּעָלְמָא דְּאָתֵי.',
        translit: 'Hadran ’alakh {name} véhadrakh ’alan, da’tan ’alakh {name} véda’takh ’alan, la nitnéché minakh {name} vélo titnéché minan, la bé’alma hadén vélo bé’alma déaté.',
        fr: 'Nous reviendrons à toi, {name}, et tu reviendras à nous ; notre pensée est sur toi, {name}, et ta pensée est sur nous ; nous ne t’oublierons pas, {name}, et tu ne nous oublieras pas, ni dans ce monde-ci, ni dans le monde à venir.'
    };

    // Le texte, le nom du traité inséré : { he, translit, fr }. `names` : { he (« ברכות »), fr (« Berakhot ») }.
    function hadran(names) {
        var heName = 'מַסֶּכֶת ' + (names && names.he ? names.he : '');
        var frName = names && names.fr ? names.fr : '';
        return {
            he: HADRAN.he.split('{name}').join(heName.trim()),
            translit: HADRAN.translit.split('{name}').join(('massékhet ' + frName).trim()),
            fr: HADRAN.fr.split('{name}').join(('traité ' + frName).trim())
        };
    }

    return { HADRAN: HADRAN, hadran: hadran };
}));
