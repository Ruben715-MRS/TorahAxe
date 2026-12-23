// =========================================================================
// === GUIDE DES BÉNÉDICTIONS — RECHERCHE ET FILTRES (sans DOM) ===
// =========================================================================
// Les données sont dans js/benedictionsData.js ; l'écran dans js/app/benedictions.js. Ici, ce qui se calcule, testé dans tests/benedictionsCore.test.js :
//  - la recherche d'un aliment (sans accents ni majuscules, sur son nom, ses autres noms `alt` (kaki = plaqueminier, pitaya = fruit du dragon…), le détail de ses cas et le nom de sa bénédiction) ;
//  - le rite (Séfarade, Ashkénaze, 'Habad) : la liste est celle de 'Habad ; `view` donne l'aliment tel qu'un autre rite le lit (bénédiction et note propres) ;
//  - la bénédiction finale (Birkat Hamazon, Al Hamihya, Al Haguéfen, Al Haets, Boré Nefachot) d'un aliment, et la quantité qui l'exige, selon le rite ;
//  - le filtre par bénédiction (un aliment à plusieurs bénédictions apparaît sous chacune d'elles) ;
//  - les notes d'un aliment, dans l'ordre et sans doublon.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./benedictionsData.js'));
    else root.BenedictionsCore = factory(root.BenedictionsData);
}(typeof self !== 'undefined' ? self : this, function (Data) {
    'use strict';

    function normalize(text) {
        return String(text == null ? '' : text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe')
            .replace(/[^a-z0-9]+/g, ' ').trim();
    }
    // Singulier et pluriel se confondent : « pâtes » trouve « pâte », « pommes » trouve « pomme » (un mot de plus de trois lettres perd son s ou son x final).
    function stem(word) { return word.length > 3 ? word.replace(/[sx]$/, '') : word; }
    function stemmed(text) { return normalize(text).split(' ').map(stem).join(' '); }
    function active(v) { return v !== undefined && v !== null && v !== '' && v !== 'all'; }

    function riteOf(rite) { return Data.RITES[rite] ? rite : Data.DEFAULT_RITE; }

    // L'écart d'un rite pour un aliment, ou null : { b?, steps?, note }. 'Habad est la liste telle quelle, sauf pour les rares aliments qui ont un écart 'Habad explicite.
    function override(food, rite) {
        rite = riteOf(rite);
        var o = Data.RITE_OVERRIDES[food.n];
        return (o && o[rite]) || null;
    }

    // L'aliment tel qu'il se lit dans un rite : { b ou steps, diff (la bénédiction change par rapport à 'Habad), habad (la bénédiction 'Habad, si diff), note }.
    function view(food, rite) {
        var o = override(food, rite);
        var v = { b: food.b, steps: food.steps, diff: false, habad: null, note: o ? o.note : null };
        if (o && o.steps) {
            v.steps = o.steps;
            v.b = undefined;
            // Les cas d'un rite : « différent de 'Habad » s'ils ne sont pas ceux de la lecture 'Habad (les cas 'Habad, ou ceux du guide ; jamais pour 'Habad lui-même).
            var h = Data.RITE_OVERRIDES[food.n] && Data.RITE_OVERRIDES[food.n].habad;
            var ref = h && h.steps ? h.steps : food.steps;
            v.diff = riteOf(rite) !== 'habad' && JSON.stringify(o.steps) !== JSON.stringify(ref || [{ b: food.b }]);
        } else if (o && o.b && o.b !== food.b) { v.b = o.b; v.diff = true; v.habad = food.b; }
        return v;
    }

    // Les bénédictions d'un aliment dans un rite, sans doublon, dans l'ordre où on les dit.
    function blessingsOf(food, rite) {
        var v = view(food, rite);
        if (!v.steps) return [v.b];
        var seen = [];
        v.steps.forEach(function (s) { if (seen.indexOf(s.b) === -1) seen.push(s.b); });
        return seen;
    }

    // Les numéros de notes d'un aliment (le sien, puis ceux de ses cas), sans doublon, dans l'ordre du guide.
    function notesOf(food) {
        var all = (food.notes || []).slice();
        (food.steps || []).forEach(function (s) { (s.notes || []).forEach(function (n) { all.push(n); }); });
        return all.filter(function (n, i) { return all.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
    }

    function label(b) {
        var def = b === 'aucune' ? Data.NONE : Data.BLESSINGS[b];
        return def ? def.fr : String(b);
    }

    function searchText(food, rite, shown, text) {
        var names = shown || food, tr = text || String;
        var parts = [names.n, names.hint || ''].concat(names.alt || []);
        (view(food, rite).steps || []).forEach(function (s) { parts.push(tr(s.t)); });
        blessingsOf(food, rite).forEach(function (b) { parts.push(tr(label(b))); });
        return stemmed(parts.join(' '));
    }

    // `f` : { b (une clé de Data.ORDER, ou « all »), query, rite } ; une valeur absente, vide ou « all » ne filtre pas.
    // Chaque mot de la recherche doit se retrouver (« tarte pomme » trouve « Tarte aux pommes »).
    function filterFoods(f) {
        f = f || {};
        var words = active(f.query) ? stemmed(f.query).split(' ').filter(Boolean) : [];
        function shown(food) { return f.food ? f.food(food) : food; }
        var found = Data.FOODS.filter(function (food) {
            if (active(f.b) && blessingsOf(food, f.rite).indexOf(f.b) === -1) return false;
            if (!words.length) return true;
            var hay = searchText(food, f.rite, shown(food), f.text);
            return words.every(function (w) { return hay.indexOf(w) !== -1; });
        });
        if (!words.length) return found;
        // Avec une recherche, par rang : 0 le nom exact ; 1 un autre nom exact (« eau » pour « Eau minérale… ») ; 2 le nom commence par la recherche (« Eau gazeuse ») ;
        // 3 la recherche est un mot entier du nom ; 4 le reste (le mot n'apparaît que dans un alias, une description ou au milieu d'un mot : « Pita » pour « eau »).
        // À rang égal : les noms les plus courts (le nom exact, « Pâtes », est le plus court), puis l'ordre du guide.
        var q = stemmed(f.query);
        function rank(food) {
            var names = shown(food), n = stemmed(names.n);
            if (n === q) return 0;
            if ((names.alt || []).some(function (a) { return stemmed(a) === q; })) return 1;
            if (n.indexOf(q) === 0) return 2;
            if ((' ' + n + ' ').indexOf(' ' + q + ' ') !== -1) return 3;
            return 4;
        }
        return found.map(function (food, i) { return { food: food, rank: rank(food), len: shown(food).n.length, i: i }; })
            .sort(function (a, b) { return a.rank - b.rank || a.len - b.len || a.i - b.i; })
            .map(function (x) { return x.food; });
    }

    // La bénédiction finale (clé de Data.FINALS) qui suit une bénédiction initiale `b` pour un aliment, ou null s'il n'y en a pas.
    function finalOf(b, food) {
        if (b === 'aucune') return null;
        if (Data.FINAL_OVERRIDES[food.n]) return Data.FINAL_OVERRIDES[food.n];
        if (b === 'hamotsi') return 'hamazon';
        if (b === 'mezonot') return 'hamihya';
        if (b === 'haguafen') return 'hagefen';
        if (b === 'haets') return Data.SEVEN_SPECIES.indexOf(food.n) !== -1 ? 'haets' : 'nefachot';
        return 'nefachot';
    }

    // Les bénédictions finales d'un aliment dans un rite, sans doublon, dans l'ordre des bénédictions initiales (vide : aucune).
    function finalsOf(food, rite) {
        var seen = [];
        blessingsOf(food, rite).forEach(function (b) {
            var k = finalOf(b, food);
            if (k && seen.indexOf(k) === -1) seen.push(k);
        });
        return seen;
    }

    function isLiquid(food) { return Data.LIQUIDS.indexOf(food.n) !== -1; }

    // La quantité qui oblige à dire la bénédiction finale `key` : un liquide (revi'it) pour le vin et les boissons, un kazaït sinon.
    function shiur(key, food, rite) {
        var S = Data.SHIUR[riteOf(rite)];
        return (key === 'hagefen' || (key === 'nefachot' && isLiquid(food))) ? S.drink : S.food;
    }

    // La précision propre à un aliment et à un rite sur la bénédiction finale, ou null.
    function finalNote(food, rite) {
        var n = Data.FINAL_NOTES[food.n];
        return (n && n[riteOf(rite)]) || null;
    }

    // Où s'ouvre le texte d'une bénédiction finale dans un rite : { ids, title }.
    function finalOpen(key, rite) { return Data.FINALS[key].open[riteOf(rite)]; }

    // Le nombre d'aliments par bénédiction (pour les puces du filtre).
    function countByBlessing(rite) {
        var counts = {};
        Data.ORDER.forEach(function (b) { counts[b] = 0; });
        Data.FOODS.forEach(function (food) { blessingsOf(food, rite).forEach(function (b) { counts[b] = (counts[b] || 0) + 1; }); });
        return counts;
    }

    // « Mon plat » : la bénédiction de l'Ikar (le principal) d'un plat composé. `parts` : [{ b (une clé de Data.ORDER), pct (poids ou pourcentage), principal?, liant? }].
    // Règles (Ikar veTafel, Halakha) : un ingrédient « liant » (ex. farine qui ne sert qu'à lier) est ignoré ; une des cinq céréales (Mezonot), même minoritaire, l'emporte ;
    // puis le pain (Hamotsi) ; puis l'unique ingrédient marqué principal ; sinon la bénédiction la plus présente en quantité (égalité : ordre Maga Esh).
    // Retour : { b, rule ('none' | 'mezonot' | 'hamotsi' | 'principal' | 'majorite' | 'egalite'), ignored (nombre d'ingrédients ignorés comme liants) }.
    function ikarOf(parts) {
        var all = (parts || []).filter(function (p) { return p && Data.ORDER.indexOf(p.b) !== -1 && p.b !== 'aucune'; });
        var active = all.filter(function (p) { return !p.liant; });
        var ignored = all.length - active.length;
        if (!active.length) return { b: null, rule: 'none', ignored: ignored };
        if (active.some(function (p) { return p.b === 'mezonot'; })) return { b: 'mezonot', rule: 'mezonot', ignored: ignored };
        if (active.some(function (p) { return p.b === 'hamotsi'; })) return { b: 'hamotsi', rule: 'hamotsi', ignored: ignored };
        var principal = active.filter(function (p) { return p.principal; });
        if (principal.length === 1) return { b: principal[0].b, rule: 'principal', ignored: ignored };
        var pool = principal.length > 1 ? principal : active;
        var sums = {};
        pool.forEach(function (p) { sums[p.b] = (sums[p.b] || 0) + (Number(p.pct) || 0); });
        var best = Math.max.apply(null, Data.ORDER.filter(function (b) { return sums[b] !== undefined; }).map(function (b) { return sums[b]; }));
        var tops = Data.ORDER.filter(function (b) { return sums[b] !== undefined && sums[b] === best; });
        if (tops.length === 1) return { b: tops[0], rule: 'majorite', ignored: ignored };
        return { b: tops[0], rule: 'egalite', tie: tops, ignored: ignored };
    }

    return { ikarOf: ikarOf, normalize: normalize, riteOf: riteOf, override: override, view: view, blessingsOf: blessingsOf, notesOf: notesOf, label: label, finalOf: finalOf, finalOpen: finalOpen, finalsOf: finalsOf, isLiquid: isLiquid, shiur: shiur, finalNote: finalNote, filterFoods: filterFoods, countByBlessing: countByBlessing };
}));
