// =========================================================================
// === TORAHAXE — DICTIONNAIRE HÉBREU : L'ANALYSE GRAMMATICALE DU TEXTE DE LA TORAH (prototype), sans DOM ===
// =========================================================================
// Le texte de la Torah est analysé mot à mot par l'Open Scriptures Hebrew Bible (morphhb, CC BY 4.0) : pour chaque mot, ses préfixes, son radical (numéro de Strong) et son suffixe,
// avec le code grammatical (« Ncmsc » : nom commun masculin singulier construit). scripts/lexicon/morph.js en tire data/lexicon/morph-torah.json : une forme écrite → ses analyses,
// la plus fréquente d'abord, chacune écrite « préfixe:lettre/…/Strong:code/…/:code du suffixe » (par exemple « l:R/4327:Ncmsc/:Sp3ms » pour לְמִינוֹ « selon son espèce »).
// Ce module lit une analyse et en tire { form, fr (le sens de la forme entière), label (la grammaire, pour les verbes), entry, name, tr, pos, bare }. `bare` : la forme est celle du
// dictionnaire elle-même (pas de préfixe, de suffixe, de pluriel…) : l'écran garde alors sa fiche habituelle.
// Les noms et les prépositions se traduisent en entier (mêmes règles que js/lexiconSuffixCore.js) ; pour un verbe, on donne l'infinitif du dictionnaire et la grammaire
// (« Qal · récit (inaccompli consécutif) · 3e pers. masc. sing. »), jamais une conjugaison française devinée.

(function (root, factory) {
    if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory(require('./lexiconCore.js'), require('./lexiconSuffixCore.js'));
    else root.LexiconMorph = factory(root.LexiconCore, root.LexiconSuffix);
})(typeof self !== 'undefined' ? self : this, function (Lexicon, Suffix) {
    'use strict';

    // La clé d'une forme : consonnes et voyelles, sans cantillation, daguesh ni points du chin (le texte de l'écran et celui d'OSHB ne les notent pas tout à fait pareil).
    function formKey(text) {
        return Suffix.plain(String(text == null ? '' : text).normalize('NFC').replace(/[^\u0591-\u05C7א-ת]/g, '')).replace(/[^\u05B0-\u05BB\u05C7א-ת]/g, '');
    }

    var WHO = {
        '1cs': 's1', '2ms': 'ms2', '2fs': 'fs2', '3ms': 'ms3', '3fs': 'fs3', '1cp': 'p1', '2mp': 'mp2', '2fp': 'fp2', '3mp': 'mp3', '3fp': 'fp3', '2cs': 'ms2', '3cs': 'ms3', '3cp': 'mp3', '2cp': 'mp2'
    };
    var PREFIX_FR = { c: 'et', b: 'dans', k: 'comme', l: 'à', m: 'de', s: 'que', i: '' };
    var BINYAN = {
        q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael', Q: 'Qal passif', o: 'Polel', O: 'Polal', r: 'Hitpolel', m: 'Poel', M: 'Poal',
        k: 'Palel', K: 'Pulal', l: 'Pilpel', L: 'Polpal', f: 'Hitpalpel', D: 'Nitpael', j: 'Pealal', i: 'Pilel', u: 'Hotpaal', c: 'Tifil', v: 'Hichtafel', w: 'Nitpalel', y: 'Nitpoel', z: 'Hitpoel'
    };
    var TENSE = {
        p: 'accompli', q: 'accompli consécutif', i: 'inaccompli', w: 'récit (inaccompli consécutif)', h: 'cohortatif', j: 'jussif', v: 'impératif',
        r: 'participe actif', s: 'participe passif', a: 'infinitif absolu', c: 'infinitif construit'
    };
    var PERSON = { 1: '1re pers.', 2: '2e pers.', 3: '3e pers.' };
    var GENDER = { m: 'masc.', f: 'fém.', c: 'com.', b: 'masc. ou fém.' };
    var NUMBER = { s: 'sing.', p: 'plur.', d: 'duel' };
    var NO_DE = { H3605: true };             // כָּל « tout » n'est pas suivi de « de » à l'état construit
    var STATE = { a: '', c: ' (construit)', e: ' (emphatique)' };

    var byStrongCache = null;
    function entryOf(strong) {
        if (!byStrongCache) { byStrongCache = {}; Lexicon.ENTRIES.forEach(function (e) { byStrongCache[e.strong] = e; }); }
        return byStrongCache[strong] || null;
    }

    function stripNote(fr) { return String(fr || '').replace(/\s*\([^)]*\)/g, '').trim(); }

    // « sa/son », « le/la » : le genre du mot FRANÇAIS (voir js/lexiconSuffixCore.js).
    // `def` : défini (le, la, les) ; `indef` : après une préposition sans article (« dans un commencement ») ; sinon rien.
    function article(entry, base, plural, def, indef, prep, gender) {
        if (!def && !indef) return '';
        var g = gender || Suffix.genderOf(entry, base);
        if (plural) return def ? 'les ' : 'des ';
        if (!def && prep === 'de') return g === 'f' ? "d\u2019une " : g === 'm' ? "d\u2019un " : "d\u2019un(e) ";
        if (def && /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(base)) return "l\u2019";
        if (def) return g === 'f' ? 'la ' : g === 'm' ? 'le ' : 'le/la ';
        return g === 'f' ? 'une ' : g === 'm' ? 'un ' : 'un(e) ';
    }
    // « à » + « le » → « au », « de » + « les » → « des » …
    function contract(prep, art) {
        if (art === 'le/la ') return prep === 'à' ? 'au/à la ' : 'du/de la ';
        if (prep === 'à') { if (art === 'le ') return 'au '; if (art === 'les ') return 'aux '; }
        if (prep === 'de') { if (art === 'le ') return 'du '; if (art === 'les ') return 'des '; if (art === "l\u2019") return "de l\u2019"; }
        return null;
    }

    // Une analyse « préfixe:lettre/…/Strong:code/…/:code » → { prefixes: [lettres], stem: { strong, code } | null, suffix: code | null }.
    function parse(analysis) {
        var out = { prefixes: [], stem: null, suffix: null };
        String(analysis).split('/').forEach(function (seg) {
            var i = seg.indexOf(':');
            var lemma = seg.slice(0, i), code = seg.slice(i + 1);
            if (code.charAt(0) === 'S') out.suffix = code;
            else if (/^[a-z]$/.test(lemma)) out.prefixes.push({ letter: lemma, code: code });
            else out.stem = { strong: 'H' + lemma, code: code };
        });
        return out;
    }

    function verbLabel(code) {
        // V + binyan + temps + (personne genre nombre | genre nombre état)
        var b = BINYAN[code.charAt(1)] || '';
        var t = code.charAt(2);
        var parts = [b, TENSE[t] || ''];
        if (/^[pqiwhjv]$/.test(t)) {
            var pgn = code.slice(3);
            if (pgn.length === 3) parts.push((PERSON[pgn.charAt(0)] || '') + ' ' + (GENDER[pgn.charAt(1)] || '') + ' ' + (NUMBER[pgn.charAt(2)] || ''));
        } else if (t === 'r' || t === 's') {
            parts.push((GENDER[code.charAt(3)] || '') + ' ' + (NUMBER[code.charAt(4)] || '') + (STATE[code.charAt(5)] || ''));
        }
        return parts.filter(Boolean).map(function (x) { return x.trim(); }).join(' \u00b7 ');
    }

    // Le sens d'une analyse, ou null quand on ne sait pas la dire.
    function describe(analysis, form) {
        var a = parse(analysis);
        var stem = a.stem;
        var suffixWho = a.suffix && a.suffix.charAt(1) === 'p' ? WHO[a.suffix.slice(2)] : null;
        var directional = a.suffix && a.suffix.charAt(1) === 'd';
        var def = a.prefixes.some(function (p) { return p.letter === 'd' || /d$/.test(p.code); });
        var lead = a.prefixes.filter(function (p) { return p.letter !== 'd' && PREFIX_FR[p.letter] !== undefined; }).map(function (p) { return PREFIX_FR[p.letter]; }).filter(Boolean);
        var last = lead.length ? lead[lead.length - 1] : null;
        var bare = !a.prefixes.length && !a.suffix;
        var result = { form: form, fr: '', label: null, entry: null, name: '', tr: '', pos: '', bare: false, kind: 'morph', who: suffixWho ? [suffixWho] : [] };

        // Préposition collée à un suffixe, sans radical : בּוֹ, לָנוּ.
        if (!stem) {
            if (!suffixWho || !last) return null;
            var pron = Suffix.PRONOUNS[suffixWho];
            var head = lead.slice(0, -1).join(' ');
            var w = { 'dans': 'en', 'à': 'à', 'comme': 'comme', 'de': 'de' }[last] || last;
            result.fr = (head ? head + ' ' : '') + (last === 'de' && /^[eé]/.test(pron) ? "d\u2019" : w + ' ') + pron;
            result.name = { 'dans': 'בְּ', 'à': 'לְ', 'comme': 'כְּ', 'de': 'מִן' }[last] || '';
            result.pos = 'préposition';
            return result;
        }
        var entry = entryOf(stem.strong);
        if (!entry) return null;
        var code = stem.code;
        var kind = code.charAt(0);
        // Un participe dont le mot du dictionnaire est un nom (אֹיֵב « ennemi ») se lit comme un nom : Vqrmpc → Ncmpc.
        if (kind === 'V' && /^V.[rs]/.test(code) && /^nom/.test(entry.pos)) { code = 'Nc' + code.slice(3); kind = 'N'; }
        var base = stripNote(entry.fr[0]);
        result.entry = entry;
        result.name = entry.he;
        result.tr = entry.tr;
        result.pos = entry.pos;
        var words;

        if (stem.strong === 'H7225' && last === 'dans' && !def && !suffixWho && /^Nc.sa$/.test(code)) {
            words = lead.slice(0, -1).concat(['au commencement']);              // בְּרֵאשִׁית
        } else if (stem.strong === 'H6440' && (last === '\u00e0' || last === 'de' || last === 'dans')) {
            // פָּנִים sous une préposition : « devant » (לִפְנֵי), « de devant » (מִפְּנֵי), « devant lui ».
            words = lead.slice(0, -1).concat([(last === 'de' ? 'de devant' : 'devant') + (suffixWho ? ' ' + Suffix.PRONOUNS[suffixWho] : '')]);
        } else if (kind === 'A' && /^A[co]/.test(code)) {
            // Les nombres : « sept », « vingt » (pas de pluriel ni de « de ») ; avec un suffixe : « eux deux ».
            words = lead.concat([(suffixWho ? Suffix.PRONOUNS[suffixWho] + ' ' : '') + base]);
        } else if (kind === 'N' && code.charAt(1) !== 'p' || kind === 'A') {
            var number = code.charAt(3), state = code.charAt(4);
            var plural = number === 'p' || number === 'd';
            var np;
            if (suffixWho) np = Suffix.nounGloss(entry, suffixWho, plural) || base;
            else {
                var nf = Suffix.nounForm(entry, plural);
                var shown = nf.noun;
                plural = nf.plural;
                // Un « nom » du dictionnaire qui est en fait une locution (« à cause de », « à côté de ») se lit tel quel.
                var prepLike = /^(?:à|de|d\u2019|en|pour|sans|avec|par|vers|sur|sous|selon|jusqu)(?:\s|\u2019|$)/.test(nf.base);
                var prepLead = !!last && (last === 'dans' || last === '\u00e0' || last === 'de' || last === 'comme');
                // Un nom construit après une préposition ouvre presque toujours un groupe défini (« aux fils d'Israël ») ; un nom seul reste indéfini (« dans un pays »).
                var useDef = def || (state === 'c' && prepLead && kind === 'N');
                var art = NO_DE[stem.strong] || prepLike ? '' : article(entry, nf.base, plural, useDef, !useDef && prepLead && kind === 'N', last, /^Ng/.test(code) ? code.charAt(2).replace('c', '').replace('b', '') : '');
                var merged = useDef && art && (last === '\u00e0' || last === 'de') ? contract(last, art) : null;
                if (art.indexOf("d\u2019un") === 0) { lead.pop(); np = art + shown; }
                else if (merged) { lead.pop(); np = merged + shown; } else np = art + shown;
                if (prepLike) lead = lead.filter(function (x) { return x === 'et'; });
                if (NO_DE[stem.strong] || prepLike) np = prepLike ? nf.base : shown;                                   // « dans tout », pas « dans le tout de »
                else if (state === 'c') np += ' de';
            }
            words = lead.concat([np]);
        } else if (stem.strong === 'H834' && last === 'comme') {
            words = lead.slice(0, -1).concat(['comme']);                    // כַּאֲשֶׁר
        } else if (kind === 'P' && def && stem.strong === 'H1931') {
            words = lead.concat([/f/.test(code.charAt(3) || '') || code.slice(2, 4) === 'xf' ? 'cette\u2026 l\u00e0' : 'ce\u2026 l\u00e0']);   // הַהוּא, הַהִיא
        } else if (kind === 'R') {
            var fr0 = (Suffix.PREP_FR[stem.strong] || [stripNote(entry.fr[0])])[0];
            var phrase = suffixWho ? fr0 + ' ' + Suffix.PRONOUNS[suffixWho] : fr0;
            if (def && !suffixWho) phrase += ' ' + 'le/la';
            words = lead.concat([phrase]);
        } else if (kind === 'T' && code.charAt(1) === 'o') {
            words = lead.concat([suffixWho ? Suffix.OBJECTS[suffixWho] + ' (objet direct)' : '(objet direct)']);
        } else if (kind === 'V') {
            result.label = verbLabel(code);
            var tense = code.charAt(2);
            words = (tense === 'w' || tense === 'q' ? [] : tense === 'c' ? lead.map(function (x) { return x === '\u00e0' ? 'pour' : x; }) : lead).concat([base]);
            if (suffixWho) words.push('+ ' + Suffix.OBJECTS[suffixWho]);
        } else if (kind === 'N') {
            // noms propres : le nom lui-même, préfixé.
            words = lead.concat([base]);
        } else {
            words = lead.concat([base]);
        }
        if (directional) words.unshift('vers');
        result.fr = words.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ([\u2019])/g, '$1').replace(/(^|\s)de (?=[AEIOUYHÀÂÉÈÊÎÔÛaeiouyhàâéèêîôû])/g, '$1d\u2019').trim();
        result.bare = bare && (
            /^N[cgp][bmf]sa$/.test(code) || /^Np/.test(code) || /^A[acoOg][bmf]sa$/.test(code) || kind === 'R' || kind === 'D' || kind === 'C' || kind === 'P' ||
            (kind === 'T' && code.charAt(1) !== 'o') || code === 'Vqp3ms'
        );
        if (kind === 'N' && /^N[pg]/.test(code)) result.bare = bare;
        return result.fr ? result : null;
    }

    // Les mots d'un verset tels que l'écran les compte : séparés par une espace ou un maqaf, sans les marques de paracha (פ), (ס) ni le paseq. Le même découpage sert à générer
    // les positions (scripts/lexicon/morph.js) et à retrouver la position d'un mot touché.
    function tokenize(text) {
        return String(text == null ? '' : text).replace(/\u05BE/g, ' ').split(/\s+/).filter(function (t) {
            return /[א-ת]/.test(t) && !/^[({\[]?[פס][)}\]]?$/.test(t.replace(/[^א-ת(){}\[\]]/g, ''));
        });
    }

    // Une petite empreinte d'une forme, pour s'assurer que la position d'un verset est bien celle de ce mot.
    function hash(key) {
        var x = 0;
        for (var i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) % 46649;
        return x.toString(36);
    }

    // La lecture notée pour ce mot à cette place : `place` = { book, c, v, pos } (livre, chapitre et verset comptés depuis 0, rang du mot dans le verset) ; l'indice de l'analyse
    // dans la liste de la forme, ou -1 (rien de noté, ou la place ne correspond pas à ce mot).
    function placed(data, place, key) {
        var list = data.verses && place && (!data.book || data.book === place.book) ? data.verses[place.c + '.' + place.v] : null;
        if (!list) return -1;
        var h = hash(key);
        var found = -1;
        list.split(' ').some(function (item) {
            var p = item.split('.');
            if (Number(p[0]) === place.pos && p[1] === h) { found = Number(p[2]); return true; }
            return false;
        });
        return found;
    }

    // Les sens d'une forme, la plus fréquente d'abord (au plus deux, s'ils diffèrent) : [{ form, fr, label, entry, name, tr, pos, bare }] ou null.
    // Avec `place`, la lecture notée pour ce mot dans ce verset passe seule : plus d'ambiguïté.
    function analyze(word, data, place) {
        if (!data || !data.forms) return null;
        var key = formKey(String(word == null ? '' : word).split('\u05BE').pop());
        var raw = data.forms[key];
        if (!raw) return null;
        var form = Suffix.clean(String(word).split('\u05BE').pop());
        var list = raw.split(' ');
        var at = placed(data, place, key);
        if (at >= 0 && list[at]) {
            var one = describe(list[at], form);
            if (one) { one.placed = true; return [one]; }
        }
        var seen = {};
        var out = [];
        list.forEach(function (an) {
            var d = describe(an, form);
            if (!d) return;
            var k = d.fr + '|' + (d.label || '');
            if (seen[k]) return;
            seen[k] = true;
            // Une seconde lecture seulement si elle apporte autre chose (pas un nom propre de même écriture).
            if (out.length && /^Np/.test((parse(an).stem || {}).code || '')) return;
            if (out.length < 2) out.push(d);
        });
        return out.length ? out : null;
    }

    return { analyze: analyze, describe: describe, parse: parse, formKey: formKey, verbLabel: verbLabel, tokenize: tokenize, hash: hash };
});
