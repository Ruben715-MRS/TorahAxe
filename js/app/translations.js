// Les textes traduits (Tanakh, Rachi, Michna, Talmud) d'une autre langue que le français : data/<langue>/, produits par scripts/build_english.js (docs/langues.md).
// En français, rien ici ne lit de fichier ni ne change un livre : le français reste celui de data/tanakh et de data/michna.

// Le fichier `path` (relatif à data/) dans la langue de l'interface. Résout null en français, si le texte n'existe pas dans cette langue ou s'il n'a pas pu être lu
// (hors connexion) : l'écran s'affiche alors sans lui.
function translationFetch(path) {
    if (UI_LANG === LanguageCore.BASE) return Promise.resolve(null);
    return fetch(LanguageCore.textPath(UI_LANG, path)).then(res => (res.ok ? res.json() : null)).catch(() => null);
}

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
// Les contenus rédigés pour TorahAxe (résumés de chapitre, hilloulot, lectures spéciales) : le même fichier, traduit en entier dans data/<langue>/. S'il manque
// (hors connexion, pas encore traduit), c'est le fichier français qui est lu. tests/englishContents.test.js vérifie que les deux ont la même forme.
const TRANSLATED_FILES = /^data\/((?:tanakh\/resume-[a-z]+|(?:michna|talmud)\/resume|hilloulot\/hilloulot|torah\/special-readings)\.json)$/;
if (UI_LANG !== LanguageCore.BASE) {
    const plainFetch = window.fetch.bind(window);
    const nativeFetch = (url, options) => {
        const m = typeof url === 'string' && TRANSLATED_FILES.exec(url);
        if (!m) return plainFetch(url, options);
        return plainFetch(LanguageCore.textPath(UI_LANG, m[1]), options).then(res => (res.ok ? res : plainFetch(url, options)), () => plainFetch(url, options));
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
    put(TehilimIntentions.LINES, lists.tehilimIntentions, (target, i, text) => { target[i] = text; });
});
