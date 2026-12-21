// =========================================================================
// === LE CHOUL'HAN AROUKH (règles pures : parties, simanim, se'ifim, Rema, Michna Broura) ===
// =========================================================================
// Les données : data/choulhan/ (scripts/build_choulhan.js). Pur, sans DOM : testé dans tests/choulhanCore.test.js. L'écran : js/app/choulhan.js.
//   index = { chunk, parts: [{ id, fr, he, seifim: [nombre de se'ifim par siman], mb }] } ;
//   un se'if = [Mehaber, Rema, Mehaber, Rema…] (le premier morceau est le Mehaber, éventuellement vide ; les rangs impairs sont le Rema) ;
//   la Michna Broura (Ora'h 'Haïm) : par siman, la liste de ses se'ifim ketanim et, pour chacun, le rang (depuis 0) du se'if qu'il commente.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ChoulhanCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function part(index, id) {
        var parts = (index && index.parts) || [];
        for (var i = 0; i < parts.length; i++) if (parts[i].id === id) return parts[i];
        return null;
    }

    // Le nombre de simanim d'une partie.
    function simanCount(p) { return p ? p.seifim.length : 0; }

    // Un siman valide de la partie (de 1 à son dernier) ; hors des bornes ou pas un nombre : le premier.
    function clampSiman(p, siman) {
        var n = simanCount(p);
        siman = Math.floor(Number(siman));
        if (!isFinite(siman) || siman < 1 || siman > n) return 1;
        return siman;
    }

    // Le paquet de fichiers (de index.chunk simanim) d'un siman, depuis 0.
    function chunkOf(index, siman) { return Math.floor((siman - 1) / index.chunk); }

    // Le chemin (sans « data/choulhan/ » ni « .json ») du fichier d'un siman : « orah-haim-12 », ou « mb-12 » pour la Michna Broura.
    function fileOf(index, partId, siman, mb) { return (mb ? 'mb' : partId) + '-' + chunkOf(index, siman); }

    // Les simanim voisins dans la même partie ; null au bout.
    function step(p, siman, delta) {
        var s = siman + delta;
        return s >= 1 && s <= simanCount(p) ? s : null;
    }

    // Les groupes de simanim pour le sommaire d'une partie : [{ from, to }], par centaines (1–100, 101–200…).
    function groups(p) {
        var n = simanCount(p), out = [];
        for (var from = 1; from <= n; from += 100) out.push({ from: from, to: Math.min(n, from + 99) });
        return out;
    }

    // Le texte d'un se'if sans distinguer le Rema.
    function plain(seif) { return (seif || []).filter(Boolean).join(' '); }

    // Le Rema d'un se'if : les morceaux de rang impair.
    function remaOf(seif) { return (seif || []).filter(function (x, i) { return i % 2 === 1 && x; }); }
    function hasRema(seif) { return remaOf(seif).length > 0; }

    // --- La mise en page d'un se'if ------------------------------------------------------------------------------------------
    var NIQQUD = '[\\u0591-\\u05C7]*';
    var HAGAHA = new RegExp('(?=ה' + NIQQUD + 'ג' + NIQQUD + 'ה' + NIQQUD + ':)');   // « הגה: », vocalisé ou non

    // Les blocs à afficher : [{ rema: false, text }] pour le Mehaber, [{ rema: true, paras }] pour le Rema (un alinéa à chaque « הגה: »).
    // Sans le Rema (`showRema` faux), les morceaux du Mehaber qu'il séparait se rejoignent. Un morceau sans lettre (un point seul) reste avec le bloc d'avant.
    function blocks(seif, showRema) {
        var out = [];
        (seif || []).forEach(function (piece, i) {
            var rema = i % 2 === 1;
            var text = String(piece || '').trim();
            if (!text || (rema && !showRema)) return;
            var last = out[out.length - 1];
            if (last && !/[\u05D0-\u05EA]/.test(text)) {
                if (last.rema) last.paras[last.paras.length - 1] += text;
                else last.text += text;
                return;
            }
            var paras = rema ? text.split(HAGAHA).map(function (x) { return x.trim(); }).filter(Boolean) : null;
            if (last && last.rema === rema) {
                if (rema) last.paras = last.paras.concat(paras);
                else last.text += ' ' + text;
                return;
            }
            out.push(rema ? { rema: true, paras: paras } : { rema: false, text: text });
        });
        return out;
    }

    // Un texte découpé en [{ text, source }] : les références entre parenthèses (« (טור) ») sont des sources.
    function splitSources(text) {
        return String(text || '').split(/(\([^()]*\))/).filter(Boolean).map(function (x) { return { text: x, source: /^\([^()]*\)$/.test(x) }; });
    }

    // Un se'if katan de la Michna Broura « (א) לאשפה - … » : sa lettre, les mots commentés et l'explication ; null s'il n'a pas cette forme.
    function mbParts(text) {
        var m = /^\(([^()]{1,8})\)\s*([^\-–]{1,60}?)\s+[\-–]\s+([\s\S]*)$/.exec(String(text || ''));
        return m ? { letter: m[1], lemma: m[2], rest: m[3] } : null;
    }

    // La Michna Broura d'un siman, rangée par se'if : [ se'if → [{ n (rang du se'if katan, depuis 1), text }] ].
    // `texts` : les se'ifim ketanim du siman ; `map` : pour chacun, le rang du se'if commenté ; `seifCount` : le nombre de se'ifim du siman.
    function mbBySeif(texts, map, seifCount) {
        var out = [];
        for (var i = 0; i < seifCount; i++) out.push([]);
        (texts || []).forEach(function (text, k) {
            if (!text) return;
            var s = map && Number.isInteger(map[k]) ? map[k] : 0;
            s = Math.max(0, Math.min(seifCount - 1, s));
            if (out[s]) out[s].push({ n: k + 1, text: text });
        });
        return out;
    }

    // Les chiffres hébreux d'un nombre jusqu'à 999 (1 → א, 15 → טו, 250 → רנ) : pour les numéros de siman et de se'if.
    function hebrewNumber(n) {
        var units = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
        var tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
        var hundreds = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
        var rest = n % 100;
        var s = hundreds[Math.floor(n / 100) % 10];
        if (rest === 15) s += 'טו';
        else if (rest === 16) s += 'טז';
        else s += tens[Math.floor(rest / 10)] + units[rest % 10];
        return s;
    }

    return { part: part, simanCount: simanCount, clampSiman: clampSiman, chunkOf: chunkOf, fileOf: fileOf, step: step, groups: groups, plain: plain, remaOf: remaOf, hasRema: hasRema, blocks: blocks, splitSources: splitSources, mbParts: mbParts, mbBySeif: mbBySeif, hebrewNumber: hebrewNumber };
}));
