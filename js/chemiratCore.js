// =========================================================================
// === UN JOUR DU SÉFER 'HAFETS 'HAÏM SUR LA MÉDISANCE (calcul pur) ===
// =========================================================================
// Un cycle de `length` jours (un extrait du texte par jour) recommence deux fois par an, à deux dates hébraïques données par le plan : le cycle 1 au 1er Tishri,
// le cycle 2 au 1er Nissan. Avec moins de 177 jours (le plus court écart entre ces deux dates), ils ne se chevauchent jamais ; le code gère malgré tout un
// chevauchement (il renvoie alors les deux positions, et l'écran choisit), au cas où le découpage s'allongerait.
// Le jour N du cycle est le jour n° N du plan (data/chemirat/plan.json : le découpage de TorahAxe du Séfer 'Hafets 'Haïm, en seifim entiers).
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

    // Hors cycle : le prochain départ après `fixed` : { cycle, start, depart } (start : jour fixe), ou null.
    function upcoming(fixed, config, calendar) {
        if (!Number.isInteger(fixed) || !config || !calendar || !Array.isArray(config.cycles)) return null;
        var year = calendar.yearOf(fixed), best = null;
        config.cycles.forEach(function (c) {
            [year, year + 1].forEach(function (y) {
                var start = calendar.startOf(c.depart, y);
                if (Number.isInteger(start) && start > fixed && (!best || start < best.start)) best = { cycle: c.id, start: start, depart: c.depart };
            });
        });
        return best;
    }

    // La position à afficher : celle du cycle préféré s'il est actif, sinon la plus récemment commencée.
    function pick(list, preferredCycle) {
        if (!list || !list.length) return null;
        for (var i = 0; i < list.length; i++) if (list[i].cycle === preferredCycle) return list[i];
        return list[0];
    }

    // Le jour fixe où le jour `day` du cycle commencé à `start` tombe : sert à la navigation « jour précédent / suivant ».
    function fixedOf(position, day) { return position.start + day - 1; }

    // Le jour n° `day` (1-based) du plan : { n, klal, seifim: [de, à], titre?, traduit? } ou null.
    function dayOf(plan, day) {
        var j = plan && Array.isArray(plan.jours) ? plan.jours[day - 1] : null;
        return j && j.n === day ? j : null;
    }

    // Les seifim d'un jour, depuis le texte d'une règle (`seifim` : tableau de seifim, chacun un tableau de paragraphes) : [{ n, paragraphs }].
    function seifimOf(day, seifim) {
        var out = [];
        if (!day || !Array.isArray(seifim)) return out;
        for (var i = day.seifim[0]; i <= day.seifim[1]; i++) if (seifim[i - 1]) out.push({ n: i, paragraphs: seifim[i - 1] });
        return out;
    }

    // Problèmes dans le plan (liste vide = valide) : jours numérotés 1…length sans trou, chaque règle couverte une fois, dans l'ordre, sans seif manquant ni doublon.
    function problems(plan) {
        var out = [];
        if (!plan || typeof plan !== 'object') return ['plan absent'];
        if (!Array.isArray(plan.jours) || !plan.jours.length) return ['jours absents'];
        if (plan.length !== plan.jours.length) out.push('length (' + plan.length + ') différent du nombre de jours (' + plan.jours.length + ')');
        if (!Array.isArray(plan.cycles) || !plan.cycles.length) out.push('cycles absents');
        else {
            var ids = {};
            plan.cycles.forEach(function (c) {
                if (!c || !Number.isInteger(c.id) || ids[c.id]) out.push('cycle : id invalide ou en double');
                else ids[c.id] = true;
                if (!c || !c.depart || typeof c.depart.mois !== 'string' || !Number.isInteger(c.depart.jour)) out.push('cycle ' + (c && c.id) + ' : départ invalide');
            });
        }
        var next = {};   // klal → prochain seif attendu
        var klal = plan.klalim || {};
        Object.keys(klal).forEach(function (k) { next[k] = 1; });
        plan.jours.forEach(function (j, i) {
            var tag = 'jour ' + (i + 1);
            if (!j || j.n !== i + 1) { out.push(tag + ' : numéro incorrect'); return; }
            if (!klal[j.klal]) { out.push(tag + ' : règle inconnue « ' + j.klal + ' »'); return; }
            if (!Array.isArray(j.seifim) || j.seifim.length !== 2 || !(j.seifim[0] >= 1) || j.seifim[1] < j.seifim[0] || j.seifim[1] > klal[j.klal].seifim) { out.push(tag + ' : seifim invalides'); return; }
            if (j.seifim[0] !== next[j.klal]) out.push(tag + ' : seif manquant ou en double dans ' + j.klal);
            next[j.klal] = j.seifim[1] + 1;
            if (j.traduit && (typeof j.titre !== 'string' || !j.titre.trim())) out.push(tag + ' : traduit sans titre');
        });
        Object.keys(klal).forEach(function (k) { if (next[k] !== klal[k].seifim + 1) out.push(k + ' : seifim non couverts'); });
        return out;
    }

    // Découpe un long paragraphe français en paragraphes plus courts, à la fin d'une phrase (jamais au milieu d'une courte parenthèse, de crochets ou de guillemets),
    // pour que l'écran de lecture ne soit pas un mur de texte. Le texte n'est pas modifié : on ne fait que choisir où aller à la ligne. Les morceaux, mis bout à bout
    // avec une espace, redonnent le paragraphe d'origine.
    //   `cible` : on referme un morceau dès qu'il atteint cette longueur ; `reste` : un dernier morceau plus court que cela est rattaché au précédent.
    function chunk(text, cible, reste) {
        text = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
        cible = cible > 0 ? cible : 380;
        reste = reste >= 0 ? reste : 150;
        if (text.length <= cible * 1.4) return text ? [text] : [];
        var pieces = [];          // phrases (et morceaux coupés à un point-virgule)
        var depth = 0, start = 0, i, c;
        var OPEN = '([«“', CLOSE = ')]»”';
        for (i = 0; i < text.length; i++) {
            c = text.charAt(i);
            if (OPEN.indexOf(c) !== -1) depth++;
            else if (CLOSE.indexOf(c) !== -1 && depth > 0) depth--;
            // dans une parenthèse, on ne coupe qu'à la fin d'une phrase et seulement si elle est déjà très longue (sinon un seul bloc de plusieurs écrans)
            if ((depth > 0 && (i - start < 600 || c === ';')) || (c !== '.' && c !== '?' && c !== '!' && c !== '…' && c !== ';')) continue;
            // la fin éventuelle d'une parenthèse ou d'une citation qui suit le signe
            var j = i + 1;
            while (j < text.length && CLOSE.indexOf(text.charAt(j)) !== -1) { if (depth > 0) depth--; j++; }
            if (j >= text.length) break;
            if (text.charAt(j) !== ' ') continue;
            var next = text.charAt(j + 1);
            var before = text.slice(start, i);
            if (c === ';') { pieces.push({ t: text.slice(start, j), semi: true }); start = j + 1; i = j; continue; }
            if (/(^|\s)[A-ZÀ-Ý]$/.test(before) || /(^|\s)n°$/.test(before)) continue;   // « D. », « R. », « n° »
            if (!(next === '«' || next === '(' || next === '“' || next === '*' || /[A-ZÀ-Ý0-9]/.test(next))) continue;
            pieces.push({ t: text.slice(start, j), semi: false });
            start = j + 1;
            i = j;
        }
        if (start < text.length) pieces.push({ t: text.slice(start), semi: false });
        // un point-virgule ne sépare que si le morceau qu'il termine est déjà long : sinon on le recolle à ce qui suit
        var sentences = [], acc = '';
        pieces.forEach(function (p) {
            acc = acc ? acc + ' ' + p.t : p.t;
            if (!p.semi || acc.length >= cible) { sentences.push(acc); acc = ''; }
        });
        if (acc) sentences.push(acc);
        var out = [], cur = '';
        sentences.forEach(function (s) {
            cur = cur ? cur + ' ' + s : s;
            if (cur.length >= cible) { out.push(cur); cur = ''; }
        });
        if (cur) {
            if (out.length && cur.length < reste) out[out.length - 1] += ' ' + cur; else out.push(cur);
        }
        return out;
    }

    return { positions: positions, upcoming: upcoming, chunk: chunk, pick: pick, fixedOf: fixedOf, dayOf: dayOf, seifimOf: seifimOf, problems: problems };
}));
