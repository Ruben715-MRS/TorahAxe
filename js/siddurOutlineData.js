// Le sommaire de textes longs lus seuls (Séli'hot séfarades) : les parties du texte, pour y sauter.
// Une partie : [segment de départ, nombre de mots hébreux repris du texte, nom français, précision].
// Les noms suivent les premiers mots du texte (data/siddur/selihot-generales.json) ; les précisions, ses propres consignes.
// Un texte absent d'ici garde le sommaire habituel. `size` : le nombre de segments du texte repéré ; s'il change, le sommaire se tait.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiddurOutline = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const TEN = 'Pendant les dix jours de pénitence';
    const SOME = 'Selon l\'usage';
    const DATA = {
        'selihot-generales': { size: 229, parts: [
            [0, 2, 'Kamti béachmoret'],
            [1, 2, 'Achré'],
            [3, 2, 'Ben adam, ma lékha nirdam'],
            [4, 3, 'Lékha Hachem hatsédaka'],
            [5, 2, 'Lémaankha Élohaï', TEN + ', selon l\'usage'],
            [11, 2, 'Chévet Yéhouda'],
            [12, 3, 'El mélekh yochev', 'Les treize attributs'],
            [14, 1, 'Ra\'hamana'],
            [54, 2, 'Anché émouna', 'Puis les treize attributs'],
            [57, 2, 'Tamahnou méraot', 'Puis les treize attributs'],
            [60, 2, 'Ana\'hnou bochnou'],
            [62, 3, 'Ribono chel olam'],
            [63, 1, 'Vidouï', 'Achamnou'],
            [67, 3, 'LaHachem Élohénou hara\'hamim'],
            [71, 2, 'Chéma Israël', 'Hachem hou haÉlohim, Hachem mélekh'],
            [84, 2, 'É\'had Élohénou'],
            [86, 2, 'Élohénou chébachamaïm'],
            [150, 3, 'Bérogez ra\'hem tizkor'],
            [151, 2, 'Anénou'],
            [154, 2, 'Adon hasséli\'hot'],
            [155, 3, 'El ra\'houm chémakh', TEN + ', selon l\'usage'],
            [162, 3, 'Hachem \'honénou', TEN],
            [169, 3, 'Hachem assé lémaan chémékha'],
            [184, 2, 'Déané laaniyé'],
            [185, 3, 'Yah chéma évyonékha', TEN + ', selon l\'usage'],
            [191, 2, 'Im afess rova haken', SOME],
            [192, 2, 'Zikaron léfanékha', 'Puis les treize attributs'],
            [195, 2, 'Bézokhri al michkavi', SOME],
            [201, 2, 'Lédavid élékha'],
            [202, 3, 'Atanou lé\'halot panékha'],
            [204, 2, 'Marana dévichmaya'],
            [206, 2, 'Ra\'hamim péchoutim'],
            [207, 3, 'Élékha Hachem nassati énaï'],
            [208, 3, 'Avinou, av hara\'haman', 'Hochiénou lémaan chémékha'],
            [220, 2, 'Avinou malkénou'],
            [222, 2, 'Chomer Israël'],
            [226, 2, 'Kaddich'],
            [227, 3, 'Chir hamaalot mimaamakim']
        ] }
    };
    // Les premiers mots du segment, sans balise, consigne ni ponctuation finale ; le Nom s'abrège, comme dans un titre.
    function incipit(segment, words) {
        return String(segment).replace(/<[^>]+>/g, '').replace(/^\s*\([^)]*\)\s*/, '').trim()
            .split(/\s+/).slice(0, words).join(' ').replace(/י[\u0591-\u05C7]*ה[\u0591-\u05C7]*ו[\u0591-\u05C7]*ה[\u0591-\u05C7]*/g, 'ה׳').replace(/[.,:;|]+(?=\s|$)/g, '');
    }
    // Les parties d'une section : [{ at, he, fr, note }], ou [] (pas de sommaire, ou texte modifié depuis).
    function of(id, segments) {
        const d = DATA[id];
        if (!d || !segments || segments.length !== d.size) return [];
        return d.parts.map(p => ({ at: p[0], he: incipit(segments[p[0]], p[1]), fr: p[2], note: p[3] || '' }));
    }
    return { of: of, incipit: incipit, has: id => !!DATA[id] };
});
