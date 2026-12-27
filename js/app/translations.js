// Les textes traduits (Tanakh, Rachi, Michna, Talmud) d'une autre langue que le français : data/<langue>/, produits par scripts/build_english.js (docs/langues.md).
// En français, rien ici ne lit de fichier ni ne change un livre : le français reste celui de data/tanakh et de data/michna.

// Le fichier `path` (relatif à data/) dans la langue de l'interface. Résout null en français, si le texte n'existe pas dans cette langue ou s'il n'a pas pu être lu
// (hors connexion) : l'écran s'affiche alors sans lui.
function translationFetch(path) {
    if (UI_LANG === LanguageCore.BASE) return Promise.resolve(null);
    return fetch(LanguageCore.textPath(UI_LANG, path)).then(res => (res.ok ? res.json() : null)).then(translationUnits).catch(() => null);
}

// Unités américaines (js/usUnitsCore.js) : les textes traduits qui donnent des mesures métriques.
function translationUnits(json) { return typeof UI_US === 'boolean' && UI_US && json ? UsUnitsCore.deep(json) : json; }

// Un livre du Tanakh (data/tanakh/<livre>.json) avec la traduction de la langue de l'interface à la place du français. `french` garde son nom : c'est « la traduction »
// pour tous les écrans ; `trLang` dit sa langue. Sans traduction, le livre garde son français.
function translationBook(book) {
    if (UI_LANG === LanguageCore.BASE) return book;
    return translationFetch('tanakh/' + book.id + '.json').then(tr => (tr ? Object.assign({}, book, { french: tr.chapters, trLang: UI_LANG }, book.parts ? { parts: book.parts.map(p => Object.assign({}, p, { fr: ((uiPack() || {}).names || {})[p.fr] || p.fr, base: p.fr })) } : {}) : book));
}

// Un paragraphe traduit, avec ses <b>, <i> et <small> : des éléments créés ici, le reste en nœuds texte, jamais du HTML brut.
function translationParagraph(raw, cls) {
    const p = document.createElement('p');
    p.className = cls;
    p.lang = UI_LANG;
    p.dir = (LanguageCore.get(UI_LANG) || {}).dir || 'ltr';
    let target = p;
    raw.split(/(<\/?(?:b|i|small)>)/).forEach(part => {
        const tag = /^<(\/?)(b|i|small)>$/.exec(part);
        if (!tag) { if (part) target.appendChild(document.createTextNode(part)); return; }
        if (tag[1]) { if (target !== p) target = target.parentNode; return; }
        const el = document.createElement(tag[2]);
        target.appendChild(el);
        target = el;
    });
    return p;
}

// Les noms des livres, des traités et des parachiot (champ `fr` de ces quatre index) dans la langue de l'interface : la table `names` de ui/<langue>.js.
// Ces index sont lus par une vingtaine d'écrans et de jeux : ils passent tous par fetch, remplacé ici, et seulement dans une autre langue que le français.
const TRANSLATED_INDEXES = /(^|\/)data\/(tanakh\/index|michna\/index|talmud\/index|torah\/parashot)\.json$/;
function translationNames(value, names) {
    if (Array.isArray(value)) return value.map(v => translationNames(v, names));
    if (!value || typeof value !== 'object') return value;
    const out = {};
    Object.keys(value).forEach(k => { const v = value[k]; out[k] = k === 'fr' && typeof v === 'string' ? names[v] || v : translationNames(v, names); });
    return out;
}
// Les contenus rédigés pour TorahAxe (résumés de chapitre, le'azim de Rachi, hilloulot, lectures spéciales) : le même fichier, traduit en entier dans data/<langue>/. S'il manque
// (hors connexion, pas encore traduit), c'est le fichier français qui est lu. tests/englishContents.test.js vérifie que les deux ont la même forme.
const TRANSLATED_FILES = /^data\/((?:tanakh\/(?:resume|laaz)-[a-z]+|(?:michna|talmud)\/resume|hilloulot\/hilloulot|torah\/special-readings|torah\/quiz\/(?!index\.)[a-z-]+|frises-themes)\.json)$/;
// Les récits, avec leur catalogue : les seuls textes rédigés rangés dans assets/ ; leur traduction est dans data/<langue>/recits/, cartes comprises.
const TRANSLATED_STORIES = /^assets\/(recits\/[a-z0-9-]+\.json)$/;
if (UI_LANG !== LanguageCore.BASE) {
    const plainFetch = window.fetch.bind(window);
    const nativeFetch = (url, options) => {
        const m = typeof url === 'string' && (TRANSLATED_FILES.exec(url) || TRANSLATED_STORIES.exec(url));
        if (!m) return plainFetch(url, options);
        return plainFetch(LanguageCore.textPath(UI_LANG, m[1]), options).then(res => {
            if (!res.ok) return plainFetch(url, options);
            if (typeof UI_US !== 'boolean' || !UI_US) return res;
            return res.json().then(json => new Response(JSON.stringify(translationUnits(json)), { headers: { 'Content-Type': 'application/json' } }));
        }, () => plainFetch(url, options));
    };
    window.fetch = (url, options) => nativeFetch(url, options).then(res => {
        const pack = uiPack();
        if (!res.ok || typeof url !== 'string' || !TRANSLATED_INDEXES.test(url) || !pack || !pack.names) return res;
        return res.json().then(json => new Response(JSON.stringify(translationNames(json, pack.names)), { headers: { 'Content-Type': 'application/json' } }));
    });
}

// Une référence écrite avec un nom français (Daf Yomi, Michna Yomit, verset d'une mitsva) : seul le nom change, au début et après un tiret. Rien à faire en français.
function translationRef(text) {
    const names = (uiPack() || {}).names;
    return names && text ? text.replace(/(^|– |; )([^\d;–]+?)(?= \d)/g, (all, before, name) => before + (names[name] || name)) : text;
}

// Les listes courtes écrites dans le code (énoncés des 613 commandements, intentions des Téhilim) : remplacées sur place, une fois, dès que leurs fichiers sont lus.
// Une liste qui n'a pas la bonne longueur est ignorée : un énoncé ne doit jamais se trouver en face d'un autre numéro.
if (UI_LANG !== LanguageCore.BASE) document.addEventListener('DOMContentLoaded', () => {
    const lists = (uiPack() || {}).lists || {};
    const put = (target, list, set) => { if (list && list.length === target.length) list.forEach((text, i) => set(target, i, text)); };
    const setName = (target, i, text) => { target[i][0] = text; };
    put(Commandments613Data.POSITIVE, lists.mitsvotPositives, setName);
    put(Commandments613Data.NEGATIVE, lists.mitsvotNegatives, setName);
    // Les 613 : « En bref » dans l'ordre des commandements ; la note (souvent partagée) d'après son texte français.
    const setBrief = (target, i, text) => { target[i][0] = text; };
    put(CommandmentsDetailsData.POSITIVE, lists.mitsvotBriefPositives, setBrief);
    put(CommandmentsDetailsData.NEGATIVE, lists.mitsvotBriefNegatives, setBrief);
    const notes = lists.mitsvotNotes || {};
    [CommandmentsDetailsData.POSITIVE, CommandmentsDetailsData.NEGATIVE].forEach(list => list.forEach(entry => { if (notes[entry[2]]) entry[2] = notes[entry[2]]; }));
    put(TehilimIntentions.LINES, lists.tehilimIntentions, (target, i, text) => { target[i] = text; });
});

// --- Les données des jeux ---------------------------------------------------------------------------------------------------------------------
// ui/<langue>-jeux.js : `games[rayon][texte français]`. Un rayon par jeu : « Lieu » est un poisson ici, un endroit ailleurs. À défaut, le nom d'un livre, puis la phrase commune (`tx`).
function translationGame(section, text) {
    const texts = ((uiPack() || {}).games || {})[section] || {};
    return Object.prototype.hasOwnProperty.call(texts, text) ? texts[text] : ((uiPack() || {}).names || {})[text] || tx(text);
}
// Traduit sur place, dans `data` (objets et listes, à toute profondeur), les textes des champs `fields`. Rien à faire en français.
function translateGameData(section, data, fields) {
    return translationWalk(data, fields, v => translationGame(section, v));
}
// Remplace sur place, dans `data`, chaque texte présent mot pour mot dans la section (les clés, les noms hébreux et les notes internes restent).
function translateExact(section, data) {
    const texts = ((uiPack() || {}).games || {})[section];
    if (UI_LANG === LanguageCore.BASE || !texts) return data;
    const seen = new Set(), skip = ['id', 'he', 'sources', 'conjoint', 'statut'];
    const walk = v => {
        if (!v || typeof v !== 'object' || seen.has(v)) return;
        seen.add(v);
        Object.keys(v).forEach(k => {
            if (skip.indexOf(k) >= 0) return;
            const x = v[k];
            if (typeof x !== 'string') { walk(x); return; }
            if (Object.prototype.hasOwnProperty.call(texts, x) && !Object.isFrozen(v)) v[k] = texts[x];
        });
    };
    walk(data);
    return data;
}
// Les prononciations des dictionnaires sont écrites à la française (kégon, maï chéna) ; en anglais : kegon, mai shena.
// Les signes ḥ et ʿ (ḥet et ‘ayin) restent.
function translationSoundEnglish(text) {
    return String(text || '')
        .replace(/gu(?=[eéèiy])/g, 'g').replace(/Gu(?=[eéèiy])/g, 'G')
        .replace(/qu/g, 'q').replace(/Qu/g, 'Q')
        .replace(/ch/g, 'sh').replace(/Ch/g, 'Sh')
        .replace(/oou/g, 'o\'u')          // « boou » (בּוֹאוּ) : bo'u, et non « bou »
        .replace(/ou/g, 'u').replace(/Ou/g, 'U')
        .replace(/ss/g, 's').replace(/ç/g, 's')
        .replace(/[éèê]/g, 'e').replace(/É/g, 'E').replace(/ï/g, 'i');
}
// Les références aux sources (« Lévitique 1 ; 6:1-6 », « Michna Para 1:4 ») : les noms des livres et des traités sont remplacés, les chiffres restent.
// Table `lists.cites` de ui/<langue>.js, les noms les plus longs d'abord.
function translationCite(text) {
    const cites = ((uiPack() || {}).lists || {}).cites;
    if (UI_LANG === LanguageCore.BASE || !cites) return text;
    const names = Object.keys(cites).sort((a, b) => b.length - a.length);
    const found = new RegExp('(?<![A-Za-zÀ-ÿ])(' + names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-zÀ-ÿ])', 'g');
    return text.replace(found, name => cites[name]).replace(/[ \u00a0\u202f]+;/g, ';');
}
function translateCites(data, fields) {
    return translationWalk(data, fields, translationCite);
}
function translationWalk(data, fields, translate) {
    if (UI_LANG === LanguageCore.BASE || !uiPack()) return data;
    const seen = new Set(), one = v => (typeof v === 'string' && v ? translate(v) : v);
    const walk = v => {
        if (!v || typeof v !== 'object' || seen.has(v)) return;
        seen.add(v);
        Object.keys(v).forEach(k => {
            const x = v[k];
            if (!Array.isArray(v) && fields.indexOf(k) >= 0) {
                if (typeof x === 'string') { v[k] = one(x); return; }
                if (Array.isArray(x)) x.forEach((y, i) => { x[i] = one(y); });
                else if (x && typeof x === 'object') Object.keys(x).forEach(y => { x[y] = one(x[y]); });
            }
            walk(x);
        });
    };
    walk(data);
    return data;
}

// Le contenu des écrans de l'Atelier : les textes dans ui/<langue>-jeux.js (`games[écran]`), les références des sources par translationCite.
document.addEventListener('DOMContentLoaded', () => {
    if (UI_LANG === LanguageCore.BASE || !uiPack()) return;
    if (typeof KorbanotData !== 'undefined') {
        translateGameData('korbanot', KorbanotData, ['SCOPES', 'SPECIES', 'SEXES', 'DUTIES', 'HOLINESS', 'fr', 'summary', 'part', 'situation', 'animal', 'one', 'many', 'measure', 'oil', 'note', 'text', 'tribe', 'prince', 'MENAHOT_NOTES', 'ANIMAL_NOTE', 'second']);
        translateCites(KorbanotData, ['ref', 'SPECIES_REF']);
    }
    if (typeof MishkanCore !== 'undefined') {
        translateGameData('mishkan', MishkanCore, ['fr', 'hint', 'text', 'facts', 'dims', 'material', 'highFr', 'title', 'intro', 'halakha', 'colorFr', 'sign', 'duty', 'mishkan', 'first', 'second', 'herod', 'note', 'name', 'label']);
        translateCites(MishkanCore, ['ref']);
    }
    if (typeof StatutsData !== 'undefined') {
        translateGameData('statuts', StatutsData, ['fr', 'lead', 'frF', 'summary', 'skip', 'permise', 'rabbinique', 'lav', 'erva']);
        translateCites(StatutsData, ['ref']);
    }
    if (typeof TsaraatData !== 'undefined') {
        translateGameData('tsaraat', TsaraatData, ['fr', 'q', 'action', 't', 'short', 'text', 'todo', 'subject', 'later', 'lead', 'note', 'skinNote', 'title', 'lines']);
        translateCites(TsaraatData, ['ref']);
    }
    if (typeof KevarimCore !== 'undefined') {
        translateGameData('kevarim', [].concat(KevarimCore.STATUSES, KevarimCore.ERAS, KevarimCore.RITES), ['fr']);
        for (const m of Object.keys(KevarimCore.MONTH_FR)) KevarimCore.MONTH_FR[m] = translationGame('kevarim', KevarimCore.MONTH_FR[m]);
        KevarimCore.MONTHS_FR.forEach((m, i) => { KevarimCore.MONTHS_FR[i] = translationGame('kevarim', m); });
        KevarimCore.WORDS.julian = translationGame('kevarim', KevarimCore.WORDS.julian);
        translateGameData('kevarim', [].concat(KevarimCore.COUNTRIES, KevarimCore.SEAS), ['name']);
        for (const k of Object.keys(KevarimCore.PRECISIONS)) KevarimCore.PRECISIONS[k] = translationGame('kevarim', KevarimCore.PRECISIONS[k]);
    }
    if (typeof BiblicalMapsCore !== 'undefined') {
        const maps = [BiblicalMapsCore.MAPS, BiblicalMapsCore.PLACES, BiblicalMapsCore.HYDRO];
        translateGameData('bible_maps', maps, ['name', 'summary', 'label', 'text', 'note', 'n', 'title', 't']);
        translateCites(maps, ['ref']);
    }
    // Les 613 commandements : chaque entrée est une liste [énoncé, verset] ou [résumé, code, note].
    if (typeof Commandments613Data !== 'undefined' && typeof CommandmentsDetailsData !== 'undefined') {
        ['POSITIVE', 'NEGATIVE'].forEach(kind => {
            Commandments613Data[kind].forEach(e => { e[0] = translationGame('mitsvot', e[0]); });
            CommandmentsDetailsData[kind].forEach(d => {
                d[0] = translationGame('mitsvot', d[0]);
                if (d[2]) d[2] = translationGame('mitsvot', d[2]);
            });
        });
    }
    if (typeof PeriodsData !== 'undefined') translateGameData('rites', PeriodsData.RITES, ['fr', 'short']);
    if (typeof PeriodsData !== 'undefined') {
        translateGameData('periods', PeriodsData, ['fr', 'short', 'sum', 'lead', 'src', 'sefarade', 'ashkenaze', 'habad', 'note', 'grp', 'text', 'p0', 'p1', 'p2', 'p3',
            'hanouka', 'roshhodesh', 'mevarchim', 'chekalim', 'zakhor', 'para', 'hahodesh', 'hagadol', 'chazon', 'chouva']);
    }
    // L'encens, les œuvres des sages et la chaîne : tout texte qui figure tel quel dans la section chain_bio, à toute profondeur.
    translateExact('chain_bio', [typeof KetoretCore !== 'undefined' && KetoretCore, typeof LibraryCore !== 'undefined' && LibraryCore.WORKS,
        typeof TransmissionCore !== 'undefined' && TransmissionCore]);
    if (UI_LANG === 'en' && typeof GemaraCore !== 'undefined') {
        [GemaraCore.ENTRIES, GemaraCore.ABBREVIATIONS, GemaraCore.SAGES].forEach(list => list.forEach(x => { if (x.tr) x.tr = translationSoundEnglish(x.tr); }));
    }
    // Les noms de l'arbre : la recherche se fait alors sur les noms anglais.
    if (typeof GenealogyCore !== 'undefined') translateGameData('genealogy', GenealogyCore.PEOPLE, ['fr']);
    if (typeof FoodLawsData !== 'undefined') {
        translateGameData('food', FoodLawsData, ['fr', 'text', 'title', 'hint', 'label', 'terre', 'eau', 'rampant', 'insecte', 'pur', 'impur', 'both', 'hoof', 'cud', 'none', 'note', 'short', 'plantes', 'tissus', 'animaux', 'viande', 'sources', 'excl', 'domestique', 'bovides', 'antilopes', 'caprins', 'cervides', 'giraffides', 'autre', 'courant', 'communautes', 'litigieux', 'sauvage', 'refuse', 'ref', 'lat']);
        translateCites(FoodLawsData, ['ref']);
    }
    if (typeof MessiahData !== 'undefined') {
        translateGameData('messiah', MessiahData, ['fr', 'text', 'principle', 'failure', 'perfect', 'who', 'rambam', 'note', 'traditionsNote', 'other', 'safe', 'object']);
        translateCites(MessiahData, ['ref', 'refs']);
    }
    if (typeof KabbaleData !== 'undefined') {
        translateGameData('kabbale', KabbaleData, ['fr', 'principle', 'meaning', 'text', 'when', 'midda', 'body', 'person', 'letter', 'note', 'intro', 'SEFIROT_NOTE', 'WORLDS_NOTE']);
        // Les références qui contiennent des mots français sont traduites entières ; les autres, par leurs noms de livres.
        translateGameData('kabbale', KabbaleData, ['ref', 'refs', 'PARDES_REF', 'SEFIROT_REF', 'WORLDS_REF', 'SOUL_REF']);
        translateCites(KabbaleData, ['ref', 'refs', 'PARDES_REF', 'SEFIROT_REF', 'WORLDS_REF', 'SOUL_REF']);
    }
});

// Les dictionnaires vus par les jeux : les mêmes entrées, avec leurs traductions dans la langue choisie (`words.lexicon[id]`, `words.gemara[clé]`). Les jeux y comparent les
// traductions entre elles (deux réponses ne doivent pas vouloir dire la même chose) : il leur faut donc les vraies. Les écrans de dictionnaire sont traduits à part (translateDictionaries).
function translationWords() { return (UI_LANG !== LanguageCore.BASE && (uiPack() || {}).words) || null; }
// Les écrans de dictionnaire et le dictionnaire au toucher : sens anglais posés sur les entrées elles-mêmes, une fois au démarrage (js/app/games-translation.js).
// Les remarques ne sont pas traduites : elles disparaissent plutôt que de rester en français.
function translateDictionaries() {
    const words = translationWords();
    if (!words) return;
    const put = (list, texts, key) => list.forEach(e => {
        const fr = texts[key(e)];
        e.note = null;
        if (fr) { e.fr = fr; e.frKeys = fr.map(LexiconCore.normalizeFrench); }
    });
    if (UI_LANG === 'en') [LexiconCore.ENTRIES, SiddurLexicon.ENTRIES, MichnaLexicon.ENTRIES, MichnaLexicon.EXPRESSIONS, CommonWords.ENTRIES, TalmudFallback.ENTRIES, [CommonWords.HACHEM, CommonWords.ON]]
        .forEach(list => list.forEach(e => { if (e.tr) e.tr = translationSoundEnglish(e.tr); }));
    put(LexiconCore.ENTRIES, words.lexicon || {}, e => e.id);
    put(GemaraCore.ENTRIES, words.gemara || {}, e => e.key);
    put(GemaraCore.ABBREVIATIONS, words.gemara || {}, a => 'a:' + a.key);
    // Siddour, Michna, mots courants et liste de secours du Talmud : `words.glosses[sens français]`, ou `[sens|mot]` quand le même mot français traduit deux mots différents.
    const glosses = words.glosses || {};
    [SiddurLexicon.ENTRIES, MichnaLexicon.ENTRIES, MichnaLexicon.EXPRESSIONS, CommonWords.ENTRIES, TalmudFallback.ENTRIES, [CommonWords.HACHEM, CommonWords.ON]].forEach(list => list.forEach(e => {
        const key = e.fr.join(' / ');
        const texts = glosses[key + '|' + e.he] || glosses[key];
        e.note = null;
        if (texts) e.fr = texts;
    }));
    Object.assign(TalmudFallback.WORDS, words.talmud || {});
}
// Le glossaire de la vie juive et « Mot juste » : textes anglais posés sur les entrées elles-mêmes, puis clés de recherche recalculées (js/app/games-translation.js).
function translateGlossary() {
    const pack = uiPack();
    if (!pack || !pack.glossary) return;
    GlossaryCore.ENTRIES.forEach(e => {
        const g = pack.glossary[e.id];
        if (g) { e.tr = g[0]; e.alias = g[1]; e.fr = g[2]; }
    });
    MotJusteCore.ENTRIES.forEach(e => {
        const m = (pack.motJuste || {})[e.cat + '|' + e.fr.join(' / ')];
        if (!m) return;
        e.fr = m[0]; e.tr = m[1]; e.alias = m[2];
        if (m[3]) e.note = m[3];
    });
    GlossaryCore.reindex();
    MotJusteCore.reindex();
}
// « Genèse 1:7 » avec le nom du livre dans la langue choisie ; la référence française reste celle des données (liens).
function translationRef(ref) {
    const names = (uiPack() || {}).names || {};
    return UI_LANG === LanguageCore.BASE ? ref : ref.replace(/^(.+?)(\s+\d+(?::\d+)?(?:[-–,]\d+(?::\d+)?)*)$/, (all, book, place) => (names[book] || book) + place);
}
// La nature d'un mot (« nom f. ») dans la langue choisie : section `pos` de ui/<langue>.js. Les données restent en français (les jeux les lisent).
function translationPos(pos) {
    return (UI_LANG !== LanguageCore.BASE && ((uiPack() || {}).pos || {})[pos]) || pos;
}
// Les formes à suffixe des prépositions (« à lui, pour lui », « et en eux ») sont composées en français par js/lexiconSuffixCore.js, à partir d'un petit nombre
// de mots : on les traduit mot à mot. Les autres formes (noms, verbes) rendent null : l'écran montre alors la fiche du mot de base.
const FORM_WORDS = {
    'et': 'and', 'dans': 'in', 'à': 'to', 'comme': 'like', 'de': 'from', 'en': 'in', 'pour': 'for', 'avec': 'with', 'sur': 'on', 'vers': 'to', 'après': 'after',
    'derrière': 'behind', 'sous': 'under', 'entre': 'between',
    'moi': 'me', 'toi': 'you', 'lui': 'him', 'elle': 'her', 'nous': 'us', 'vous': 'you', 'eux': 'them', 'elles': 'them'
};
const FORM_OBJECTS = { me: 'me', te: 'you', le: 'him', la: 'her', nous: 'us', vous: 'you', les: 'them' };
function translationForm(form) {
    if (UI_LANG === LanguageCore.BASE) return form;
    if (form.kind !== 'preposition' && form.kind !== 'object') return null;
    const object = /^(.*?)(me|te|le|la|nous|vous|les) \(objet direct\)$/.exec(form.fr);
    let unknown = false;
    const words = text => text.replace(/d\u2019/g, 'de ').replace(/[A-Za-zÀ-ÿ]+/g, w => {
        if (Object.prototype.hasOwnProperty.call(FORM_WORDS, w)) return FORM_WORDS[w];
        unknown = true;
        return w;
    });
    const text = object ? words(object[1]) + FORM_OBJECTS[object[2]] + ' (direct object)' : words(form.fr);
    // Le commentaire grammatical (`label`) est en français : il ne s'affiche pas.
    return unknown ? null : Object.assign({}, form, { fr: text, label: null, tr: form.tr && UI_LANG === 'en' ? translationSoundEnglish(form.tr) : form.tr, pos: form.pos ? translationPos(form.pos) : form.pos });
}
function translationLexicon(core) {
    const words = (translationWords() || {}).lexicon;
    if (!words) return core;
    const entries = core.ENTRIES.map(e => (words[e.id] ? Object.assign({}, e, { fr: words[e.id], frKeys: words[e.id].map(core.normalizeFrench) }) : e));
    const mine = list => list.map(e => entries[e.id]);
    return Object.assign({}, core, {
        ENTRIES: entries, entryById: id => entries[id] || null, family: root => mine(core.family(root)),
        search: text => { const r = core.search(text); return Object.assign({}, r, { results: mine(r.results) }); }
    });
}
function translationGemara(core) {
    const words = (translationWords() || {}).gemara;
    if (!words) return core;
    const gloss = (e, id) => (words[id] ? Object.assign({}, e, { fr: words[id] }) : e);
    return Object.assign({}, core, {
        ENTRIES: core.ENTRIES.map(e => gloss(e, e.key)), ABBREVIATIONS: core.ABBREVIATIONS.map(a => gloss(a, 'a:' + a.key)),
        // `base` : le nom français, que l'écran des Sages connaît.
        SAGES: core.SAGES.map(s => Object.assign({}, s, { base: s.name, name: translationGame('sages', s.name), period: translationGame('sages', s.period), bio: translationGame('sages', s.bio) }))
    });
}
