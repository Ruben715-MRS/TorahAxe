// =========================================================================
// === UNE LOI PAR JOUR SUR LA MÉDISANCE (calcul pur) ===
// =========================================================================
// Un cycle de `length` lois (une par jour) recommence deux fois par an, à deux dates hébraïques fixes données par les données (data/chemirat/lois.json) :
// le cycle 1 au 1er Tishri, le cycle 2 au 1er Nissan. Chaque cycle dure `length` jours ; les deux se chevauchent donc quelques semaines (de Nissan à la mi-Iyar,
// puis de Elloul à la mi-Heshvan) : on renvoie alors les deux positions et l'écran choisit.
// Le jour N du cycle est la loi n° N : c'est le jour qui décide, jamais l'ordre d'arrivée des lois dans le fichier.
// Le calendrier est passé en paramètre (comme js/mitsvaOfDayCore.js) : `calendar` = { yearOf(fixed) : année hébraïque du jour, startOf(depart, year) : jour fixe de `depart` cette année }.
// `depart` : { mois: 'Tishri', jour: 1 }. Testé dans tests/chemiratCore.test.js.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ChemiratCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les positions actives au jour fixe `fixed` : [{ cycle, day (1…length), start, daysLeft }], la plus récemment commencée en premier. Vide hors cycle.
    function positions(fixed, config, calendar) {
        if (!Number.isInteger(fixed) || !config || !calendar || !Array.isArray(config.cycles) || !(config.length > 0)) return [];
        var year = calendar.yearOf(fixed);
        var out = [];
        config.cycles.forEach(function (c) {
            // Le cycle a pu commencer cette année hébraïque ou la précédente (un cycle de Nissan court jusqu'en Heshvan suivant).
            [year, year - 1].forEach(function (y) {
                var start = calendar.startOf(c.depart, y);
                var k = fixed - start;
                if (Number.isInteger(start) && k >= 0 && k < config.length) out.push({ cycle: c.id, day: k + 1, start: start, daysLeft: config.length - 1 - k });
            });
        });
        // Deux départs d'un même cycle ne se chevauchent jamais (221 jours < une demi-année) ; on garde malgré tout un seul résultat par cycle, le plus récent.
        var seen = {};
        return out.sort(function (a, b) { return b.start - a.start; }).filter(function (p) { if (seen[p.cycle]) return false; seen[p.cycle] = true; return true; });
    }

    // La position à afficher : celle du cycle préféré s'il est actif, sinon la plus récemment commencée.
    function pick(list, preferredCycle) {
        if (!list || !list.length) return null;
        for (var i = 0; i < list.length; i++) if (list[i].cycle === preferredCycle) return list[i];
        return list[0];
    }

    // Le jour fixe où le jour `day` du cycle commencé à `start` tombe : sert à la navigation « loi précédente / suivante ».
    function fixedOf(position, day) { return position.start + day - 1; }

    // La loi n° `day` (1-based) ou null : `lessons` est le tableau des lois ; chacune porte son numéro `n`.
    function lessonOf(lessons, day) {
        if (!Array.isArray(lessons)) return null;
        for (var i = 0; i < lessons.length; i++) if (lessons[i] && lessons[i].n === day) return lessons[i];
        return null;
    }

    // Problèmes dans les données (liste vide = valides) : numéros uniques dans 1…length, champs obligatoires, textes non vides.
    function problems(data) {
        var out = [];
        if (!data || typeof data !== 'object') return ['données absentes'];
        if (!Number.isInteger(data.length) || data.length < 1) out.push('length invalide');
        if (!Array.isArray(data.cycles) || !data.cycles.length) out.push('cycles absents');
        else {
            var ids = {};
            data.cycles.forEach(function (c) {
                if (!c || !Number.isInteger(c.id) || ids[c.id]) out.push('cycle : id invalide ou en double');
                else ids[c.id] = true;
                if (!c || !c.depart || typeof c.depart.mois !== 'string' || !Number.isInteger(c.depart.jour)) out.push('cycle ' + (c && c.id) + ' : départ invalide');
            });
        }
        if (!Array.isArray(data.lois)) { out.push('lois absentes'); return out; }
        var seen = {};
        data.lois.forEach(function (l) {
            var tag = 'loi ' + (l && l.n);
            if (!l || !Number.isInteger(l.n) || l.n < 1 || l.n > data.length) { out.push(tag + ' : numéro hors du cycle'); return; }
            if (seen[l.n]) out.push(tag + ' : en double');
            seen[l.n] = true;
            ['titre', 'loi', 'retenir', 'source'].forEach(function (f) { if (typeof l[f] !== 'string' || !l[f].trim()) out.push(tag + ' : « ' + f + ' » manquant'); });
            if (l.histoire !== undefined && (!l.histoire || typeof l.histoire.titre !== 'string' || typeof l.histoire.texte !== 'string' || typeof l.histoire.source !== 'string')) out.push(tag + ' : histoire incomplète');
        });
        return out;
    }

    return { positions: positions, pick: pick, fixedOf: fixedOf, lessonOf: lessonOf, problems: problems };
}));
