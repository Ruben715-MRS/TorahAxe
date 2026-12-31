// =========================================================================
// === LE DICTIONNAIRE AU TOUCHER DU TANAKH ET DE LA MICHNA (écrans de lecture) ===
// =========================================================================
// Comme dans le Talmud (js/app/talmud.js) : on touche un mot du texte, sa fiche du dictionnaire hébreu (js/lexiconCore.js, écran « Hébreu ») s'ouvre en bas de l'écran,
// le mot touché reste surligné, et « Ouvrir dans le dictionnaire » mène à l'écran complet, déjà sur ce mot ; « Retour » ramène au texte.
// Seul le texte biblique ou michnaïque répond au toucher (pas les numéros, les boutons, les commentaires, le Targoum ni la traduction) : le dictionnaire est celui de
// l'hébreu de la Bible, il n'a pas de sens sur un commentaire en araméen ou en hébreu rabbinique.
// La case « Dictionnaire au toucher » du panneau « Affichage » est cochée par défaut ; le choix est gardé sur l'appareil, sans jamais bloquer si le stockage est refusé.
// La fiche est la même que celle du Talmud (classes .talmud-lookup, css/style.css). Tout ce qui s'affiche passe par textContent.
// Le Siddour (js/app/siddur.js) a aussi sa fiche, avec trois différences : la case est DÉCOCHÉE par défaut (on fait défiler la prière du pouce, une fiche ouverte
// par mégarde dérangerait), la fiche attend la fin d'un éventuel double toucher (qui masque les barres du haut), et le mot est retrouvé par le Siddour lui-même
// (sdLookupWordAt : avec ses voyelles même quand elles sont masquées, et sans toucher au texte, gardé à part pour le réglage des voyelles ; sdLookupMark le surligne).

const READER_LOOKUPS = {
    tanakh: { screen: 'screen-tool-tanakh', text: 'tool-tanakh-text', prefix: 'tool-tanakh', textSelector: '.tanakh-verse', noneKey: 'tools.tanakh_lookup_none', storage: 'tanakhLookup', morph: true },
    // La Michna : le dictionnaire biblique d'abord, puis celui de la Guémara et le glossaire du Siddour pour l'hébreu rabbinique (js/michnaLexiconCore.js).
    michna: {
        screen: 'screen-tool-michna', text: 'tool-michna-text', prefix: 'tool-michna', textSelector: '.michna-mishna', noneKey: 'tools.michna_lookup_none', storage: 'michnaLookup', suffixes: true,
        // Les mots qui forment une expression (עַמּוּד הַשַּׁחַר) se sélectionnent ensemble.
        expand: (text, hit) => (typeof MichnaLexicon !== 'undefined' ? MichnaLexicon.expressionAt(text, hit.start, hit.end) : null),
        lookup: word => (typeof MichnaLexicon !== 'undefined' ? MichnaLexicon : LexiconCore).lookup(word),
        // Le sens du mot à sa place, quand le traité a son fichier (data/michna/mots-<traité>.json) : voir readerLookupMichnaPlace.
        preload: () => readerLookupLoadWords(),
        place: (node, hit) => readerLookupMichnaPlace(node, hit)
    },
    siddur: {
        screen: 'screen-tool-siddur', text: 'tool-siddur-body', prefix: 'tool-siddur', noneKey: 'tools.siddur_lookup_none', storage: 'siddurLookup', defaultOn: false,
        delay: 330, wordAt: (x, y) => sdLookupWordAt(x, y), highlight: range => sdLookupMark(range),
        lookup: word => (typeof SiddurLexicon !== 'undefined' ? SiddurLexicon : LexiconCore).lookup(word)
    }
};
const readerLookupState = {};
// L'analyse grammaticale du Tanakh (data/lexicon/morph-<livre>.json, js/lexiconMorphCore.js) : le fichier du livre ouvert est chargé au premier toucher, puis la fiche se met à jour.
// livre -> données ; false : indisponible (le livre n'a pas d'analyse : les règles des suffixes prennent le relais).
const readerLookupMorphData = {};
const readerLookupMorphPending = {};
function readerLookupMorphBook() {
    return typeof tanakhState !== 'undefined' && tanakhState.book ? tanakhState.book : null;
}
function readerLookupLoadMorph(book) {
    if (readerLookupMorphData[book] !== undefined) return Promise.resolve(readerLookupMorphData[book]);
    if (readerLookupMorphPending[book]) return readerLookupMorphPending[book];
    readerLookupMorphPending[book] = fetch('data/lexicon/morph-' + book + '.json')
        .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then(data => { readerLookupMorphData[book] = data; return data; })
        .catch(() => { readerLookupMorphData[book] = false; return false; });
    return readerLookupMorphPending[book];
}

// Le sens de chaque mot à sa place dans la Michna (data/michna/mots-<traité>.json, MichnaLexicon.placed). Traités faits : MICHNA_WORD_FILES.
// Les fiches sont en français : dans une autre langue, le dictionnaire habituel répond.
const MICHNA_WORD_FILES = ['berakhot', 'peah', 'demai', 'kilayim', 'sheviit', 'terumot', 'maasrot', 'maaser-sheni', 'challah', 'orlah', 'bikkurim', 'shabbat', 'eruvin', 'pesachim', 'shekalim', 'yoma', 'sukkah', 'beitzah', 'rosh-hashanah', 'taanit', 'megillah', 'moed-katan', 'chagigah', 'yevamot', 'ketubot', 'nedarim', 'nazir', 'sotah', 'gittin', 'kiddushin', 'bava-kamma', 'bava-metzia', 'bava-batra', 'sanhedrin', 'makkot', 'shevuot', 'eduyot', 'avodah-zarah', 'avot', 'horayot', 'zevachim', 'menachot', 'chullin', 'bekhorot', 'arakhin', 'temurah', 'keritot', 'meilah', 'tamid', 'middot', 'kinnim', 'kelim', 'oholot', 'negaim', 'parah', 'tahorot', 'mikvaot', 'niddah', 'makhshirin', 'zavim', 'tevul-yom', 'yadayim', 'oktzin'];
const readerLookupWords = {};          // traité -> fichier ; false : indisponible
const readerLookupWordsPending = {};
// Rend une promesse tant que le fichier du traité ouvert n'est pas arrivé, sinon null.
function readerLookupLoadWords() {
    const id = typeof michnaState !== 'undefined' ? michnaState.id : null;
    if (UI_LANG !== LanguageCore.BASE || MICHNA_WORD_FILES.indexOf(id) < 0 || readerLookupWords[id] !== undefined) return null;
    if (!readerLookupWordsPending[id]) {
        readerLookupWordsPending[id] = fetch('data/michna/mots-' + id + '.json')
            .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
            .then(data => { readerLookupWords[id] = data; })
            .catch(() => { readerLookupWords[id] = false; });
    }
    return readerLookupWordsPending[id];
}
// La réponse préparée pour le mot touché : { entry, range } (la plage couvre toute l'expression), ou null (le dictionnaire habituel répond).
function readerLookupMichnaPlace(node, hit) {
    const data = UI_LANG === LanguageCore.BASE && typeof michnaState !== 'undefined' ? readerLookupWords[michnaState.id] : null;
    const paragraph = node.parentElement.closest('.michna-mishna');
    const block = paragraph && paragraph.closest('.michna-block');
    if (!data || !block || !block.dataset.mishna) return null;
    const at = block.dataset.mishna.split(':').map(Number);
    const rows = ((data.chapters[at[0]] || [])[at[1]]);
    const text = rows && (((michnaLoaded[michnaState.id] || {}).chapters || [])[at[0]] || [])[at[1]];
    if (!text) return null;
    // Le rang du mot touché : les mots du paragraphe avant lui, sans le numéro de la michna ni les pastilles.
    let before = 0;
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    while (walker.nextNode() && walker.currentNode !== node) {
        if (!walker.currentNode.parentElement.closest('button, .tanakh-num')) before += MichnaLexicon.wordTokens(walker.currentNode.data).length;
    }
    const tokens = MichnaLexicon.wordTokens(node.data);
    const local = tokens.findIndex(t => t.end > hit.start);
    if (local < 0) return null;
    const found = MichnaLexicon.placed(rows, text, before + local);
    if (!found) return null;
    const first = tokens[found.from - before], last = tokens[found.to - 1 - before];
    const range = document.createRange();
    range.setStart(node, first ? first.start : hit.start);
    range.setEnd(node, last ? last.end : hit.end);
    return { entry: found.entry, range };
}

function readerLookupStoredOn(cfg) {
    const fallback = cfg.defaultOn !== false;
    try {
        const v = localStorage.getItem(cfg.storage);
        return v === null ? fallback : v !== '0';
    } catch (e) { return fallback; }
}

// La position du curseur sous un point de l'écran : { node, offset } ou null (Firefox : caretPositionFromPoint ; Safari et Chrome : caretRangeFromPoint).
function readerLookupCaretAt(x, y) {
    if (document.caretPositionFromPoint) {
        const pos = document.caretPositionFromPoint(x, y);
        return pos && pos.offsetNode ? { node: pos.offsetNode, offset: pos.offset } : null;
    }
    if (document.caretRangeFromPoint) {
        const range = document.caretRangeFromPoint(x, y);
        return range ? { node: range.startContainer, offset: range.startOffset } : null;
    }
    return null;
}

// Un mot touché dans le texte du lecteur `id` : { word, range } ou null. Un seul signe (les marques (פ) et (ס) de fin de paracha) n'est pas un mot.
function readerLookupWordAt(id, x, y) {
    const cfg = READER_LOOKUPS[id];
    if (cfg.wordAt) return cfg.wordAt(x, y);
    const caret = readerLookupCaretAt(x, y);
    if (!caret || caret.node.nodeType !== Node.TEXT_NODE) return null;
    const parent = caret.node.parentElement;
    if (!parent || parent.closest('button, .tanakh-num') || !parent.closest(cfg.textSelector)) return null;
    let hit = TalmudCore.wordAt(caret.node.data, caret.offset);
    if (!hit || LexiconCore.normalizeHebrew(hit.word).length < 2) return null;
    const placed = cfg.place ? cfg.place(caret.node, hit) : null;
    if (placed) return { word: placed.range.toString(), range: placed.range, place: placed };
    if (cfg.expand) hit = cfg.expand(caret.node.data, hit) || hit;
    const range = document.createRange();
    range.setStart(caret.node, hit.start);
    range.setEnd(caret.node, hit.end);
    return { word: hit.word, range, place: id === 'tanakh' ? readerLookupPlace(caret.node, hit) : null };
}

// La place d'un mot touché dans le Tanakh : { book, c, v, pos } (chapitre et verset comptés depuis 0, rang du mot dans le verset), pour que l'analyse grammaticale choisisse la bonne
// lecture d'un mot ambigu (js/lexiconMorphCore.js). Le verset est celui du bloc (un verset par bloc) ou du numéro qui précède le texte (texte continu).
function readerLookupPlace(node, hit) {
    if (typeof LexiconMorph === 'undefined' || typeof tanakhState === 'undefined' || !tanakhState.book) return null;
    const prev = node.previousSibling;
    const holder = prev && prev.dataset && prev.dataset.verse ? prev : node.parentElement.closest('.tanakh-block');
    const m = holder && holder.dataset && holder.dataset.verse ? /^(\d+):(\d+)$/.exec(holder.dataset.verse) : null;
    if (!m) return null;
    const before = LexiconMorph.tokenize(node.data.slice(0, hit.start)).length;
    return { book: tanakhState.book, c: Number(m[1]), v: Number(m[2]), pos: before + hit.word.split('\u05BE').length - 1 };
}

// Le mot touché reste marqué tant que la fiche est ouverte (lookupMarkWord, js/app/talmud.js).
function readerLookupHighlight(id, range) {
    const cfg = READER_LOOKUPS[id];
    if (cfg.highlight) cfg.highlight(range);
    else lookupMarkWord(range);
}

function readerLookupNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// La fiche d'un mot du dictionnaire hébreu : le mot, sa transcription, sa catégorie, sa fréquence, ses sens, sa racine.
// Le badge de fréquence d'une fiche : dans la Torah, le niveau dans la Torah ; dans un autre livre du Tanakh, le niveau sur tout le Tanakh (scope 'tanakh').
const READER_LOOKUP_TORAH = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'];
function readerLookupBadge(entry, scope) {
    const level = scope === 'tanakh' ? LexiconCore.tanakhLevelOf(entry.occ) : entry.level;
    return level > 0 && typeof lexiconLevelBadge === 'function' ? lexiconLevelBadge(level, scope) : null;
}

function readerLookupCard(entry, scope) {
    const card = readerLookupNode('article', 'tool-result lex-card');
    const head = readerLookupNode('div', 'lex-head');
    const he = readerLookupNode('strong', 'lex-he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    head.appendChild(readerLookupNode('span', 'lex-tr', entry.tr));
    head.appendChild(readerLookupNode('span', 'tool-small lex-pos', entry.gemara ? t('tools.gemara_cat_' + entry.cat) : translationPos(entry.pos)));
    const badge = readerLookupBadge(entry, scope);
    if (badge) head.appendChild(badge);
    card.appendChild(head);
    card.appendChild(readerLookupNode('p', 'lex-fr', entry.fr.join(', ')));
    if (entry.note) card.appendChild(readerLookupNode('p', 'tool-small', entry.note));
    if (entry.root) {
        const root = readerLookupNode('p', 'tool-small', t('tools.lexicon_root') + ' ');
        const he = readerLookupNode('span', '', entry.root);
        he.lang = 'he';
        he.dir = 'rtl';
        root.appendChild(he);
        card.appendChild(root);
    }
    return card;
}

// La fiche d'une forme à suffixe (js/lexiconSuffixCore.js) : le mot tel qu'il est écrit, sa traduction entière (« sur nous »), puis le mot du dictionnaire dont il vient.
function readerLookupFormCard(form, scope) {
    const card = readerLookupNode('article', 'tool-result lex-card');
    const head = readerLookupNode('div', 'lex-head');
    const he = readerLookupNode('strong', 'lex-he', form.form);
    he.lang = 'he';
    he.dir = 'rtl';
    head.appendChild(he);
    const badge = form.entry ? readerLookupBadge(form.entry, scope) : null;
    if (badge) head.appendChild(badge);
    card.appendChild(head);
    card.appendChild(readerLookupNode('p', 'lex-fr', form.fr));
    const of = readerLookupNode('p', 'tool-small', t('tools.lexicon_form_of') + ' ');
    const base = readerLookupNode('span', '', form.name);
    base.lang = 'he';
    base.dir = 'rtl';
    of.appendChild(base);
    const kindText = form.pos || t('tools.lexicon_form_' + (form.kind === 'preposition' ? 'prep' : form.kind));
    of.appendChild(document.createTextNode((form.tr ? ' (' + form.tr + ')' : '') + ' \u00b7 ' + kindText));
    card.appendChild(of);
    if (form.label) card.appendChild(readerLookupNode('p', 'tool-small', form.label));
    if (form.entry) card.appendChild(readerLookupNode('p', 'tool-small', form.entry.fr.join(', ')));
    return card;
}

// Ouvre la fiche du mot touché en bas de l'écran.
function readerLookupOpen(id, word, range, place) {
    const cfg = READER_LOOKUPS[id];
    if (typeof LexiconCore === 'undefined') return;
    const found = place && place.entry ? { word, direct: [place.entry], moreDirect: 0, near: [] } : (cfg.lookup ? cfg.lookup(word) : LexiconCore.lookup(word));
    if (!found) return;
    readerLookupState[id].word = word;
    // Une préposition ou un nom avec suffixe (עָלֵינוּ « sur nous ») : la forme entière d'abord, à la place du mot de base seul ; le Siddour garde son glossaire.
    // Dans la Torah, l'analyse grammaticale d'abord ; sinon les règles des suffixes. Un mot tel qu'il est au dictionnaire garde sa fiche habituelle.
    let forms = null;
    const morphBook = cfg.morph ? readerLookupMorphBook() : null;
    const scope = morphBook && READER_LOOKUP_TORAH.indexOf(morphBook) < 0 ? 'tanakh' : null;
    // (La Michna a son propre `lookup` mais garde les règles des suffixes, sauf pour un mot que seuls la Guémara ou le Siddour connaissent.)
    const ownOnly = found.direct.length > 0 && found.direct.every(e => e.siddur || e.gemara || e.michna);
    if (!cfg.lookup || (cfg.suffixes && !ownOnly)) {
        const morphData = cfg.morph && morphBook ? readerLookupMorphData[morphBook] : null;
        const morph = morphData && typeof LexiconMorph !== 'undefined' ? LexiconMorph.analyze(word, morphData, place) : null;
        if (morph) forms = morph[0].bare ? null : morph;
        else if (typeof LexiconSuffix !== 'undefined') forms = LexiconSuffix.analyze(word);
    }
    // Les fiches de forme composent leur traduction en français : dans une autre langue, on la traduit, sinon on montre la fiche du mot de base ; jamais un homographe à la place.
    if (forms && UI_LANG !== LanguageCore.BASE) {
        const bases = forms.map(f => f.entry).filter((e, i, all) => e && all.indexOf(e) === i);
        // Une préposition ou une particule : sa forme composée par les règles des suffixes, qui seule se traduit (l'analyse grammaticale écrit la sienne en français).
        const small = bases.every(e => /^(préposition|particule|pronom)/.test(e.pos));
        const shown = small && typeof LexiconSuffix !== 'undefined' ? (LexiconSuffix.analyze(word) || []).map(translationForm).filter(Boolean) : [];
        if (!shown.length) {
            found.direct = bases;
            found.moreDirect = 0;
            found.near = [];
        }
        forms = shown.length ? shown : null;
    }
    if (morphBook && readerLookupMorphData[morphBook] === undefined) {
        readerLookupLoadMorph(morphBook).then(data => {
            if (data && readerLookupState[id].word === word && readerLookupMorphBook() === morphBook) readerLookupOpen(id, word, range, place);
        });
    }
    readerLookupState[id].dictWord = forms && forms[0].entry ? forms[0].entry.he : null;
    const sheet = toolEl(cfg.prefix + '-lookup');
    const body = toolEl(cfg.prefix + '-lookup-body');
    toolClear(body);
    toolEl(cfg.prefix + '-lookup-word').textContent = word;
    if (forms) forms.forEach(f => body.appendChild(readerLookupFormCard(f, scope)));
    else found.direct.forEach(e => body.appendChild(readerLookupCard(e, scope)));
    if (found.moreDirect && !forms) body.appendChild(readerLookupNode('p', 'tool-small', t('tools.talmud_lookup_more', { n: found.moreDirect })));
    if (!forms && !found.direct.length && found.near.length) {
        body.appendChild(readerLookupNode('p', 'tool-small', t('tools.talmud_lookup_near')));
        found.near.forEach(e => body.appendChild(readerLookupCard(e, scope)));
    }
    if (!forms && !found.direct.length && !found.near.length) body.appendChild(readerLookupNode('p', 'tool-small', t(cfg.noneKey)));
    // « Ouvrir dans le dictionnaire » mène au dictionnaire biblique : inutile pour un mot que seul le glossaire du Siddour connaît.
    const openBtn = sheet.querySelector('.action-btn-wide');
    if (openBtn) openBtn.hidden = forms ? !forms.some(f => f.entry) : found.direct.length > 0 && found.direct.every(e => e.siddur || e.gemara || e.michna);
    motionEnter(sheet);
    sheet.hidden = false;
    sheet.scrollTop = 0;
    const screen = toolEl(cfg.screen);
    screen.classList.add('talmud-lookup-open');
    // Le mot touché ne doit pas disparaître derrière la fiche : si elle le recouvre, l'écran défile juste assez pour le remonter au-dessus.
    if (range) {
        const limit = window.innerHeight - sheet.offsetHeight - 16;
        const bottom = range.getBoundingClientRect().bottom;
        if (bottom > limit) screen.scrollTop += bottom - limit + 24;
    }
    readerLookupHighlight(id, range);
}

function readerLookupClose(id) {
    const cfg = READER_LOOKUPS[id];
    const state = readerLookupState[id];
    if (!state) return;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    const sheet = toolEl(cfg.prefix + '-lookup');
    if (sheet && !sheet.hidden) motionLeave(sheet, () => { sheet.hidden = true; });
    const screen = toolEl(cfg.screen);
    if (screen) screen.classList.remove('talmud-lookup-open');
    state.word = null;
    state.dictWord = null;
    readerLookupHighlight(id, null);
}

function readerLookupToggle(id, checked) {
    readerLookupState[id].on = checked;
    try { localStorage.setItem(READER_LOOKUPS[id].storage, checked ? '1' : '0'); } catch (e) {}
    if (!checked) readerLookupClose(id);
}

function readerLookupClick(id, ev) {
    if (!readerLookupState[id].on) return;
    if (ev.target.closest && ev.target.closest('button, a, summary')) return;
    const selection = window.getSelection && window.getSelection();
    if (selection && String(selection).length) return;   // une sélection de texte en cours : on ne l'interrompt pas
    const cfg = READER_LOOKUPS[id];
    const state = readerLookupState[id];
    const loading = cfg.preload ? cfg.preload() : null;
    if (loading) {
        const at = { clientX: ev.clientX, clientY: ev.clientY, target: ev.target };
        loading.then(() => readerLookupClick(id, at));
        return;
    }
    // Siddour : un deuxième toucher rapide est un double toucher (les barres du haut se retirent, js/app/siddur.js) ; il annule la fiche du premier.
    if (cfg.delay) {
        if (state.timer) { clearTimeout(state.timer); state.timer = null; return; }
        const x = ev.clientX, y = ev.clientY;
        state.timer = setTimeout(() => {
            state.timer = null;
            const sel = window.getSelection && window.getSelection();
            if (sel && String(sel).length) return;
            const hit = readerLookupWordAt(id, x, y);
            if (hit) readerLookupOpen(id, hit.word, hit.range, hit.place);
        }, cfg.delay);
        return;
    }
    lookupUnmarkWord();   // d'abord retirer la marque du mot précédent (js/app/talmud.js)
    const hit = readerLookupWordAt(id, ev.clientX, ev.clientY);
    if (hit) readerLookupOpen(id, hit.word, hit.range, hit.place);
}

// « Ouvrir dans le dictionnaire » : l'écran « Hébreu », déjà sur ce mot ; « Retour » ramène au texte.
function readerLookupOpenDictionary(id) {
    const word = readerLookupState[id].dictWord || readerLookupState[id].word;
    if (!word) return;
    readerLookupClose(id);
    openTool('lexicon', READER_LOOKUPS[id].screen);
    toolLexiconSearch(word);
}

// Installé une fois, quand l'écran existe : la case, le toucher sur le texte et la touche Échap.
(function () {
    Object.keys(READER_LOOKUPS).forEach(id => {
        const cfg = READER_LOOKUPS[id];
        readerLookupState[id] = { on: readerLookupStoredOn(cfg), word: null, timer: null };
        const box = document.getElementById(cfg.text);
        if (box) box.addEventListener('click', ev => readerLookupClick(id, ev));
        const check = document.getElementById(cfg.prefix + '-lookup-on');
        if (check) check.checked = readerLookupState[id].on;
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') Object.keys(READER_LOOKUPS).forEach(readerLookupClose); });
})();
