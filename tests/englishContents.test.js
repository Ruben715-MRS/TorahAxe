// Les contenus de TorahAxe traduits dans data/en/ (résumés de chapitre, hilloulot, lectures spéciales) et les listes courtes de ui/en.js : même forme que le français,
// mêmes nombres dans les résumés, rien d'oublié. Un texte français modifié ou ajouté doit l'être aussi en anglais (docs/langues.md).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const I = require('../scripts/i18n_textes.js');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
// Les notes pour le développeur ne partent pas dans la traduction.
const HIDDEN = ['_note', 'check', 'source'];
const TEXTS = ['fr', 'short', 'bio', 'notes', 'lab', 'label', 'torahText', 'maftirText'];

function pairs(fr, en, where, out, key) {
    if (fr && typeof fr === 'object') {
        assert.strictEqual(Array.isArray(en), Array.isArray(fr), where);
        const keys = Object.keys(fr).filter(k => !HIDDEN.includes(k));
        assert.deepStrictEqual(Object.keys(en), keys, where);
        keys.forEach(k => pairs(fr[k], en[k], where + '/' + k, out, Array.isArray(fr) ? key : k));
    } else out.push({ fr, en, where, key });
    return out;
}
const digits = s => (s.replace(/(\d)[.,](\d)/g, '$1$2').match(/\d+/g) || []).sort().join();

test('résumés de chapitre : tous traduits, avec les mêmes nombres', () => {
    const files = fs.readdirSync(path.join(ROOT, 'data/tanakh')).filter(f => /^resume-/.test(f)).map(f => 'tanakh/' + f).concat('michna/resume.json', 'talmud/resume.json');
    let n = 0;
    files.forEach(f => pairs(read(f), read('en/' + f), f, []).forEach(p => {
        if (typeof p.fr !== 'string' || p.key === 'id') { assert.deepStrictEqual(p.en, p.fr, p.where); return; }
        n++;
        assert.ok(p.en.trim() && p.en !== p.fr, p.where);
        assert.ok(!/[«»\u00a0\u202f]/.test(p.en), p.where);
        assert.strictEqual(digits(p.en), digits(p.fr), p.where);
    }));
    assert.ok(n > 1900, String(n));
});

test('hilloulot et lectures spéciales : seuls les textes changent', () => {
    ['hilloulot/hilloulot.json', 'torah/special-readings.json'].forEach(f => pairs(read(f), read('en/' + f), f, []).forEach(p => {
        if (!TEXTS.includes(p.key)) { assert.deepStrictEqual(p.en, p.fr, p.where); return; }
        assert.ok(p.en && !/[«»\u00a0éèêàçùœ]/.test(p.en), p.where + ' : ' + p.en);
    }));
});

// Les repères du Talmud : les 37 traités, tous les titres. Clé : le `from` français.
// Nombres écrits autrement qu'en français et qui sont justes (nombre en lettres, siècle, erreur corrigée) : « traité from » → nombres attendus en anglais.
const SUGYA_DIGITS = {};

test('repères du Talmud : un titre anglais par titre français, mêmes nombres', () => {
    const fr = read('talmud/sugyot.json').tractates, en = read('en/talmud/sugyot.json').tractates;
    assert.strictEqual(Object.keys(fr).length, 37);
    assert.deepStrictEqual(Object.keys(en).sort(), Object.keys(fr).sort());
    Object.keys(en).forEach(id => {
        assert.deepStrictEqual(Object.keys(en[id]), fr[id].map(x => x.from), id);
        fr[id].forEach(x => {
            const s = en[id][x.from], where = id + ' ' + x.from;
            assert.ok(typeof s === 'string' && s.trim() === s && s && s !== x.title, where);
            assert.ok(s.length <= 260, where);
            assert.ok(/[.?!…][”’)]*$/.test(s), where + ' : ponctuation finale');
            assert.strictEqual((s.match(/“/g) || []).length, (s.match(/”/g) || []).length, where);
            assert.strictEqual((s.match(/‘/g) || []).length, (s.match(/(?<![A-Za-z])’|’(?![A-Za-z])/g) || []).length, where);
            assert.ok(!/["«»\u00a0\u202fàâçéèêëîïôöùûüœ]/i.test(s), where + ' : ' + s);
            assert.strictEqual(digits(s), SUGYA_DIGITS[where] === undefined ? digits(x.title) : SUGYA_DIGITS[where], where);
        });
    });
});

test('tombeaux : un nom et une présentation par personne', () => {
    const names = read('en/kevarim/names.json');
    assert.deepStrictEqual(Object.keys(names), read('kevarim/kevarim.json').entries.map(e => e.id));
    Object.keys(names).forEach(id => assert.ok(names[id].length === 2 && names[id].every(s => s && !/[«»\u00a0]/.test(s)), id));
});

test('citations : toutes traduites, une référence par source', () => {
    const en = read('en/citations.json'), fr = read('citations.json').citations;
    assert.deepStrictEqual(Object.keys(en), fr.map(c => c.id));
    const verse = s => (s.match(/\d+[ab]?/g) || []).join();
    fr.forEach(c => {
        const x = en[c.id];
        assert.strictEqual(x.refs.length, c.sources.length, c.id);
        x.refs.forEach((r, i) => assert.strictEqual(verse(r), verse(c.sources[i].ref), c.id));
        assert.ok(x.themes.length && x.themes.length <= c.themes.length, c.id);
        [x.fr, x.auteur, x.epoque, x.contexte, x.explication, ...x.themes, ...x.refs].forEach(s => {
            assert.ok(typeof s === 'string' && s.trim() && !/[«»\u00a0éèêàçùœ]/.test(s), c.id + ' : ' + s);
            assert.strictEqual((s.match(/“/g) || []).length, (s.match(/”/g) || []).length, c.id);
        });
        assert.ok(x.fr !== c.fr && x.contexte !== c.contexte && x.explication !== c.explication, c.id);
    });
});

test('613 commandements et intentions des Téhilim : autant de lignes qu\'en français', () => {
    const lists = I.loadPack('en').lists, C = require('../js/commandments613Data.js'), T = require('../js/tehilimIntentionsData.js');
    assert.strictEqual(lists.mitsvotPositives.length, C.POSITIVE.length);
    assert.strictEqual(lists.mitsvotNegatives.length, C.NEGATIVE.length);
    assert.ok(lists.mitsvotNegatives.every(s => /^(Not|Never|For|That) /.test(s)));
    assert.ok(lists.mitsvotPositives.every(s => /^(To|For|That) /.test(s)));
    assert.deepStrictEqual(lists.tehilimIntentions.map(s => s.split('|').length), T.LINES.map(s => s.split('|').length));
});

test('lectures spéciales : les références dans une autre langue, puis de nouveau en français', () => {
    const S = require('../js/specialReadingsCore.js'), names = I.loadPack('en').names;
    const lists = read('torah/special-readings.json').items.filter(i => i.haftara && i.haftara.length).map(i => i.haftara);
    const before = lists.map(l => S.haftaraLabel(l));
    S.translate(names, '; ', n => 'n' + n);
    try {
        assert.strictEqual(S.haftaraLabel(['Samuel I 1:1-2:10', 'Isaïe 66:1-24']), 'I Samuel 1:1-2:10; Isaiah 66:1-24');
        assert.strictEqual(S.rangesLabel([[2, 32, 11, 32, 14], [2, 34, 1, 34, 10]]), 'Exodus 32:11-14; 34:1-10');
        assert.strictEqual(S.aliyahName(4), 'n4');
        lists.forEach(l => assert.ok(!/[éèïü]|Rois|Jonas|Habakkouk/.test(S.haftaraLabel(l)), S.haftaraLabel(l)));
    } finally { S.translate(); }
    assert.deepStrictEqual(lists.map(l => S.haftaraLabel(l)), before);
    assert.strictEqual(S.aliyahName(4), '4e');
});

test('nom court d\'une hilloula, en anglais aussi', () => {
    const short = require('../js/hilloulotCore.js').shortName;
    assert.strictEqual(short('Rabbi Shlomo Yitzchaki (Rashi)'), 'Rashi');
    assert.strictEqual(short('Rabbi Yisrael Abuchatzeira (the Baba Sali)'), 'Baba Sali');
    assert.strictEqual(short('Rabbi Yosef Karo (the Mechaber)'), 'Rabbi Yosef Karo');
});

// Le Siddour : data/en/siddur/ a les mêmes fichiers que les dossiers fr/, et chaque segment la même empreinte (celle de l'hébreu) que le français.
test('Siddour : chaque segment traduit en français l\'est en anglais', () => {
    let n = 0;
    ['', 'ashkenaz/', 'habad/'].forEach(dir => {
        const list = d => fs.readdirSync(path.join(ROOT, 'data', d)).filter(f => f.endsWith('.json') && !['index.json', 'versets-prenoms.json'].includes(f)).sort();
        const files = list('siddur/' + dir + 'fr');
        assert.deepStrictEqual(list('en/siddur/' + dir), files, dir);
        files.forEach(f => {
            const fr = read('siddur/' + dir + 'fr/' + f), en = read('en/siddur/' + dir + f);
            assert.strictEqual(en.id, fr.id, f);
            assert.deepStrictEqual(Object.keys(en.t), Object.keys(fr.t), dir + f);
            Object.keys(fr.t).forEach(k => {
                const s = en.t[k][1], where = dir + f + ' ' + k;
                assert.strictEqual(en.t[k][0], fr.t[k][0], where);
                assert.ok(typeof s === 'string' && s.trim() && !/[«»\u00a0\u202f<>]/.test(s), where);
                n++;
            });
        });
    });
    assert.ok(n > 8000, String(n));
});

test('Siddour : versets des prénoms, notes de halakha et titres traduits', () => {
    const pack = I.loadPack('en'), verses = read('siddur/versets-prenoms.json').verses, en = read('en/siddur/versets-prenoms.json').verses;
    assert.deepStrictEqual(Object.keys(en), verses.map(v => v.id));
    verses.forEach(v => { assert.ok(en[v.id][0] && en[v.id][0] !== v.fr, v.id); assert.strictEqual(en[v.id][1].length, v.ex.length, v.id); });
    const missing = [];
    const walk = (v, key) => {
        if (typeof v === 'string') { if (!['he', 'id', 'ids', 'rite', 'rites', 'at', 'ref'].includes(key) && / /.test(v) && /[a-zà-ÿ]{3}/.test(v) && !pack.phrases[v]) missing.push(v); }
        else if (v && typeof v === 'object' && !(v instanceof RegExp)) Object.keys(v).forEach(k => walk(v[k], Array.isArray(v) ? key : k));
    };
    const Core = require('../js/siddurCore.js');
    [require('../js/siddurHalakhaData.js'), require('../js/siddurHalakhaMore.js'), Core.WORLDS, Core.SHABBAT_WORLDS, Core.DREAM].forEach(x => walk(x, ''));
    assert.deepStrictEqual(missing, []);
    Object.keys(read('../ui/fr.json').tools).filter(k => /^sd_/.test(k)).forEach(k => assert.ok(pack.strings.tools[k], k));
});

test('phrases anglaises : ni guillemets français ni espace insécable, mêmes variables', () => {
    const P = I.loadPack('en').phrases, vars = s => [...new Set(s.match(/\{\w+/g) || [])].sort().join();
    Object.keys(P).forEach(k => { assert.ok(!/[«»\u00a0\u202f]/.test(P[k]), k); assert.strictEqual(vars(P[k]), vars(k), k); });
});

test('écrans de pratique (bénédictions, téfilines, mezouza, tsédaka) : tous les textes et tous les aliments traduits', () => {
    const pack = I.loadPack('en'), texts = [...I.practice()], D = require('../js/benedictionsData.js');
    assert.ok(texts.length > 850, String(texts.length));
    assert.deepStrictEqual(texts.filter(x => !pack.phrases[x]), []);
    Object.keys(read('../ui/fr.json').tools).filter(k => /^ben_/.test(k)).forEach(k => assert.ok(pack.strings.tools[k], k));
    assert.deepStrictEqual(Object.keys(pack.foods).sort(), D.FOODS.map(f => String(f.id)).sort());
    D.FOODS.forEach(f => {
        const [name, hint, alt, more] = pack.foods[f.id].split('|');
        assert.ok(name && more === undefined, f.n);
        assert.strictEqual(!!hint, !!f.hint, 'précision : ' + f.n);
        if (alt) assert.ok(!alt.split(', ').includes(name) && !/^,|,$|,\S/.test(alt), 'autres noms : ' + f.n);
        assert.ok(!/[«»\u00a0\u202f]/.test(pack.foods[f.id]), f.n);
    });
    // L'ordre des bénédictions se lit « Mot : aliments » : le premier mot, en gras, reste le nom de la bénédiction.
    D.HALAKHA.sections.filter(x => x.list).forEach(x => x.list.forEach(i => assert.ok(pack.phrases[i.t].startsWith(pack.phrases[D.BLESSINGS[i.b].fr]), i.t)));
});

test('Guide des bénédictions : la recherche se fait dans la langue de l\'interface', () => {
    const pack = I.loadPack('en'), D = require('../js/benedictionsData.js'), C = require('../js/benedictionsCore.js');
    const food = f => { const [n, hint, alt] = pack.foods[f.id].split('|'); return { n, hint, alt: alt ? alt.split(', ') : [] }; };
    const find = (query, rite) => C.filterFoods({ query, rite, food, text: x => pack.phrases[x] || x }).map(f => food(f).n);
    [['banana', 'Banana'], ['avocados', 'Avocado'], ['matzo', 'Matzah'], ['chickpeas', 'Chickpea'], ['courgette', 'Zucchini'], ['popcorn', 'Popcorn']].forEach(([q, n]) => assert.strictEqual(find(q)[0], n, q));
    assert.ok(find('hamotzi').length > 5);
    assert.deepStrictEqual(find('banane'), []);
    assert.strictEqual(C.filterFoods({ query: 'banane' })[0].n, 'Banane');
    D.HALAKHA.sections.forEach(x => (x.examples || []).forEach(e => { if (e.q) assert.strictEqual(!!find(pack.phrases[e.q]).length, !!C.filterFoods({ query: e.q }).length, e.q); }));
});

// --- Les jeux ---
// Un texte anglais correct : rien de vide, ni guillemets français, ni espace insécable, ni lettre accentuée hors des mots cités.
const plain = s => typeof s === 'string' && s.trim() === s && s !== '' && !/[«»\u00a0\u202f]/.test(s);
const hebrew = s => (s.match(/[\u05d0-\u05ea]+/g) || []).join(' ');

test('quiz de la paracha : 54 fichiers, même forme, même hébreu, mêmes bonnes réponses', () => {
    const list = d => fs.readdirSync(path.join(ROOT, 'data', d)).filter(f => f.endsWith('.json') && f !== 'index.json').sort();
    const files = list('torah/quiz');
    assert.strictEqual(files.length, 54);
    assert.deepStrictEqual(list('en/torah/quiz'), files);
    let changed = 0;
    // `proof` (les mots-preuves, dans le verset français) et `parasha` (le nom, donné par l'index) ne servent qu'en français.
    const strip = v => (Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter(k => k !== 'proof' && k !== 'parasha').map(k => [k, strip(v[k])])) : v);
    files.forEach(f => pairs(strip(read('torah/quiz/' + f)), read('en/torah/quiz/' + f), f, []).forEach(p => {
        if (typeof p.fr !== 'string') { assert.deepStrictEqual(p.en, p.fr, p.where); return; }
        assert.ok(plain(p.en) || p.en === p.fr, p.where + ' : ' + p.en);
        assert.strictEqual(hebrew(p.en), hebrew(p.fr), p.where);
        if (p.en !== p.fr) changed++;
    }));
    assert.ok(changed > 5000, String(changed));
});

test('frises : les mêmes événements, aux mêmes dates, tous traduits', () => {
    const fr = read('frises-themes.json').themes, en = read('en/frises-themes.json').themes;
    assert.strictEqual(en.length, fr.length);
    fr.forEach((t, i) => {
        const x = en[i];
        assert.deepStrictEqual([x.id, x.essentiel, x.axeOrder.length], [t.id, t.essentiel, t.axeOrder.length]);
        assert.deepStrictEqual(x.events.map(e => [e.id, e.date, e.dateFin, e.wikipedia]), t.events.map(e => [e.id, e.date, e.dateFin, e.wikipedia]));
        x.events.forEach((e, k) => {
            assert.strictEqual(x.axeOrder.indexOf(e.axe), t.axeOrder.indexOf(t.events[k].axe), e.id);
            assert.ok(plain(e.titre) && plain(e.description) && e.titre !== t.events[k].titre && e.description !== t.events[k].description, e.id);
            // Le jeu demande la date : le titre ne la donne pas.
            assert.ok(!new RegExp('\\b' + Math.abs(e.date) + '\\b').test(e.titre), e.id + ' : ' + e.titre);
        });
        assert.strictEqual(new Set(x.events.map(e => e.titre)).size, x.events.length, t.id + ' : deux titres pareils');
    });
});

test('jeux de mots : chaque mot du Tanakh et de la Guemara a son sens en anglais', () => {
    const words = I.loadPack('en').words, L = require('../js/lexiconCore.js'), P = require('../js/lexiconGameCore.js'), G = require('../js/gemaraCore.js');
    const good = list => Array.isArray(list) && list.length > 0 && list.every(plain) && new Set(list).size === list.length;
    // Les mots des jeux seulement : les noms propres et quelques particules n'y sont pas.
    assert.deepStrictEqual(L.ENTRIES.filter(e => P.isPlayable(e) && !good(words.lexicon[e.id])).map(e => e.id), []);
    // Le dictionnaire et le dictionnaire au toucher montrent tous les mots : aucun ne doit rester sans anglais, noms propres compris.
    assert.deepStrictEqual(L.ENTRIES.filter(e => !good(words.lexicon[e.id])).map(e => e.id), []);
    assert.deepStrictEqual(G.ENTRIES.filter(e => !good(words.gemara[e.key])).map(e => e.key), []);
    assert.deepStrictEqual(G.ABBREVIATIONS.filter(a => !good(words.gemara['a:' + a.key])).map(a => a.key), []);
});

test('jeux : leçons du Chemin et listes de chaque jeu traduites', () => {
    const pack = I.loadPack('en'), Lessons = require('../js/pathLessons.js'), missing = [];
    Object.keys(Lessons.SETS).forEach(id => Lessons.SETS[id].questions.forEach(q => {
        const x = pack.lessons.q[q.id];
        if (!x || !plain(x[0]) || !x[1].every(plain) || x[1].length !== (q.steps || q.choices).length || (q.explain && !plain(x[2]))) missing.push(q.id);
        else assert.strictEqual(new Set(x[1]).size, x[1].length, q.id + ' : deux choix pareils');
    }));
    Object.keys(Lessons.FICHES).forEach(id => { const x = pack.lessons.fiches[id]; if (!x || x.length !== Lessons.FICHES[id].points.length || !x.every(plain)) missing.push(id); });
    // [rayon, données, champs], comme dans js/app/games-translation.js. Un nom sans accent peut être le même dans les deux langues.
    const Who = require('../js/whoGameCore.js'), Lib = require('../js/libraryCore.js'), M = require('../js/metiersCore.js');
    [['who', Who.PEOPLE.filter(p => p.section === 'bible'), ['fr', 'clues']],
        ['library', [require('../js/authorGameCore.js').AUTHORS, Lib.WORKS], ['name', 'desc']],
        ['trades', M.FICHES, ['fr', 'job', 'story']],
        ['purity', require('../js/purityGameCore.js').ITEMS, ['fr', 'why']]].forEach(([section, data, fields]) => {
        const has = s => (pack.games[section] || {})[s] || pack.phrases[s] || pack.names[s];
        const walk = v => {
            if (!v || typeof v !== 'object') return;
            Object.keys(v).forEach(k => {
                if (!Array.isArray(v) && fields.includes(k)) [].concat(v[k]).forEach(s => { if (typeof s === 'string' && (/[éèêëàâîïôûçœ]/.test(s) || s.split(' ').length > 5) && !has(s)) missing.push(section + ' : ' + s); });
                else walk(v[k]);
            });
        };
        walk(data);
    });
    assert.deepStrictEqual(missing, []);
});

// Le Siddour, la Michna et les mots courants (dictionnaire au toucher) : `words.glosses[sens français]`. Un sens français ajouté ou modifié doit l'être aussi ici.
test('dictionnaire au toucher : chaque mot du Siddour, de la Michna et des mots courants a son sens anglais', () => {
    const glosses = I.loadPack('en').words.glosses;
    const Common = require('../js/commonWordsCore.js');
    const entries = [].concat(require('../js/siddurLexiconCore.js').ENTRIES, require('../js/michnaLexiconCore.js').ENTRIES, require('../js/michnaLexiconCore.js').EXPRESSIONS, Common.ENTRIES, [Common.HACHEM, Common.ON]);
    const missing = entries.map(e => e.fr.join(' / ')).filter((key, i) => !plain([].concat(glosses[key + '|' + entries[i].he] || glosses[key] || []).join(' ')));
    assert.deepStrictEqual(missing, []);
});

// La liste de secours du dictionnaire du Talmud (js/talmudFallbackData.js) : mêmes `words.glosses` ; les textes composés par le code dans `words.talmud`.
test('liste de secours du Talmud : sens, préfixes et noms de traités en anglais', () => {
    const words = I.loadPack('en').words, F = require('../js/talmudFallbackCore.js');
    const missing = F.ENTRIES.filter(e => !plain([].concat(words.glosses[e.fr.join(' / ') + '|' + e.he] || words.glosses[e.fr.join(' / ')] || []).join(' '))).map(e => e.fr.join(' / '));
    assert.deepStrictEqual(missing, []);
    assert.deepStrictEqual(Object.keys(words.talmud).sort(), Object.keys(F.WORDS).sort());
    assert.deepStrictEqual(Object.keys(words.talmud.prefixes), Object.keys(F.WORDS.prefixes));
});

test('glossaire de la vie juive et « Mot juste » : toutes les fiches traduites', () => {
    const pack = I.loadPack('en'), G = require('../js/glossaryData.js'), M = require('../js/motJusteData.js');
    assert.deepStrictEqual(Object.keys(pack.glossary), G.ENTRIES.map(e => e.id));
    G.ENTRIES.forEach(e => {
        const [name, alias, text] = pack.glossary[e.id];
        assert.ok(name && plain(text) && Array.isArray(alias), e.id);
    });
    const keys = M.ENTRIES.map(e => e.cat + '|' + e.fr.join(' / '));
    assert.deepStrictEqual(Object.keys(pack.motJuste), keys);
    M.ENTRIES.forEach((e, i) => {
        const [words, tr, alias, note] = pack.motJuste[keys[i]];
        assert.ok(words.length && words.every(Boolean) && tr && Array.isArray(alias) && !!note === !!e.note, keys[i]);
    });
});

// Les récits : le catalogue, les quatre textes et leurs cartes. `source` est ici un texte (la source d'une citation), pas une note du développeur.
test('récits : même forme que le français, mêmes liens, et des cartes anglaises', () => {
    const PROSE = ['titre', 'sousTitre', 'texte', 'legende', 'credit', 'source', 'date', 'auteur', 'resume', 'periode', 'imageLegende', 'sources'];
    const readRoot = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    const links = s => (s.match(/\|(evt|fiche):[\w-]+\]\]/g) || []).sort().join(' ');
    const maps = new Set();
    function same(fr, en, where, key) {
        if (fr && typeof fr === 'object') {
            assert.strictEqual(Array.isArray(en), Array.isArray(fr), where);
            assert.deepStrictEqual(Object.keys(en), Object.keys(fr), where);
            Object.keys(fr).forEach(k => same(fr[k], en[k], where + '/' + k, Array.isArray(fr) ? key : k));
        } else if (key === 'src' && /\.svg$/.test(fr)) {
            assert.strictEqual(en, fr.replace('assets/recits/', 'data/en/recits/'), where);
            maps.add(fr);
        } else if (typeof fr === 'string' && PROSE.includes(key)) {
            assert.ok(en.trim() && !/[«»\u00a0\u202f]/.test(en), where + ' : ' + en);
            assert.strictEqual(links(en), links(fr), where);
            assert.strictEqual(en.split('*').length, fr.split('*').length, where);
            assert.strictEqual(en.split('\n\n').length, fr.split('\n\n').length, where);
        } else assert.deepStrictEqual(en, fr, where);
    }
    const names = fs.readdirSync(path.join(ROOT, 'assets/recits')).filter(f => f.endsWith('.json'));
    names.forEach(f => same(readRoot('assets/recits/' + f), readRoot('data/en/recits/' + f), f));
    assert.ok(maps.size >= 9, String(maps.size));
    maps.forEach(m => {
        const fr = fs.readFileSync(path.join(ROOT, m), 'utf8');
        const en = fs.readFileSync(path.join(ROOT, m.replace('assets/recits/', 'data/en/recits/')), 'utf8');
        // Même dessin : seuls les textes et la description changent.
        const drawing = s => s.replace(/aria-label="[^"]*"/g, '').replace(/>[^<]*</g, '><');
        assert.strictEqual(drawing(en), drawing(fr), m);
        assert.ok(!/[«»]|\b(les?|des?|du)\s/.test((en.match(/>[^<]+</g) || []).join(' ').replace(/Puerto de Santa María/g, '')), m);
    });
});
