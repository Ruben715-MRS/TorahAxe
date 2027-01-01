// =========================================================================
// === SIDDOUR SÉFARADE : accueil par moments et rayons, puis lecteur ===
// =========================================================================
// Le siddour des jours de semaine, nusach Edot haMizrah, en hébreu vocalisé (data/siddur/, CC-BY-NC, généré par scripts/build_siddur.js).
// Le texte n'est jamais retouché : js/siddurCore.js lit les consignes du livre (« בקיץ », « בעשרת ימי תשובה », « בראש חדש »…) et dit quelle variante
// s'applique AUJOURD'HUI (jour hébraïque, lieu de l'écran Zmanim) ; l'écran met cette variante en valeur et estompe les autres. Un ajout entier
// qui ne s'applique pas (Yaalé véyavo un jour ordinaire, Avinou Malkénou…) est replié sous une ligne qui l'annonce : un toucher le rouvre, et le
// bouton « Tout afficher » rend le livre tel qu'il est imprimé. Les sections se chargent à la demande et se gardent en cache : « Télécharger »
// les prend toutes, pour prier sans réseau.
// Tout ce qui vient des données passe par des nœuds DOM construits un à un (createTextNode, createElement), jamais par du HTML.
// Contenu halakhique **à relire par une personne compétente**.

const SD_PREFS_KEY = 'siddurPrefs';
const SD_DATA = 'data/siddur/';
// Chaque rite a son siddour : séfarade = Edot HaMizrach (data/siddur/), ashkénaze = Siddur Ashkenaz (data/siddur/ashkenaz/, scripts/build_siddur_ashkenaz.js),
// 'Habad = Tehilat Hachem (data/siddur/habad/, scripts/build_siddur_habad.js). Ce que le siddour d'un rite n'a pas (Chabbat de 'Habad, zemirot, Pourim…) est repris
// du siddour d'Edot HaMizrach : ces sections portent `from: 'sefarade'` dans l'index (scripts/merge_siddur_fallback.js) et se lisent dans data/siddur/.
const SD_DATA_RITES = { habad: SD_DATA + 'habad/', ashkenaze: SD_DATA + 'ashkenaz/' };
function sdBase() { const r = typeof riteFull === 'function' ? riteFull() : 'sefarade'; return SD_DATA_RITES[r] || SD_DATA; }
// Le dossier où lire une section (ou sa traduction) : celui du rite, sauf pour une section reprise du siddour séfarade.
let sdFromSefarade = new Set();
function sdBaseOf(id) { return sdFromSefarade.has(SiddurCore.parseRangeId(id).base) ? SD_DATA : sdBase(); }
let sdIndexBase = null;     // le dossier dont vient sdIndex

let sdIndex = null;
const sdCache = {};
// v : version des réglages. En v2, la police par défaut passe de Noto Serif à Frank Ruhl Libre (la seule à avoir un vrai gras) ;
// un « noto-serif » enregistré avant la v2 n'était que l'ancien défaut, pas un choix : il est remplacé.
const SD_MAX_NAMES = 3;      // prénoms (et versets du prénom) au plus
let sdPrefs = { v: 2, size: 2, niqqud: true, sounds: false, menora: true, all: false, fr: false, phon: false, font: 'frank', heRub: false, jx: true, name: 'adonai', fab: true, hideOff: false, zim: 1, zimForm: 'a', zimWed: false, zimWho: {}, zimCohen: 'one', zimHost: 'm', alone: false, officiant: false, kmn: true, house: false, noTah: false, nameVerses: [], nameText: '' };
// Polices livrées avec leurs vraies graisses (fonts.css) : le gras y est dessiné par la police, pas simulé par un contour.
const SD_REAL_BOLD = ['frank'];
let sdView = { mode: 'home', ids: [], title: '', rayon: null };   // rayon : { title, ids } du rayon d'entrée (onglets de « Vie » : 4, pas les 17 de son groupe du livre)
let sdPlace = null;
let sdCtx = null;
let sdDayCtx = null;   // le contexte du jour d'aujourd'hui (sdCtx peut être celui du Chabbat concerné, pour les textes de Chabbat : sdRender)
// Une ouverture demandée par un autre écran (l'accueil) : { group } ou { ids, title }, exécutée dès que l'index du siddour est chargé.
let sdPending = null;
let sdDirectBack = false;    // ouvert depuis l'écran Bénédictions d'Explorer : le retour de la lecture ramène directement là-bas, sans passer par l'accueil du siddour
const sdOrigText = new WeakMap();   // le texte d'origine (avec voyelles) de chaque nœud de texte du lecteur
let sdSheetEl = null;               // la feuille ouverte (sommaire, affichage, rayon…), s'il y en a une
let sdRestoreTop = null;
let sdShabbatNote = '';             // « Chabbat du … : Roch 'Hodech » quand on lit un autre jour un texte d'un Chabbat particulier            // la position de lecture à retrouver après un nouveau rendu
const SD_LAST_KEY = 'siddurLast';

const SD_SIZES = [18, 20, 23, 27, 32];
// Les groupes du parcours rapide (le texte du jour), dans l'ordre de la journée.
const SD_PRAYERS = ['chacharit', 'minha', 'arvit'];

// Les polices sont celles du Tikkoun (TORAH_READER_FONTS, js/app/torah-reader.js) : un seul registre, une seule liste.
function sdFontById(id) {
    return typeof TORAH_READER_FONTS !== 'undefined' ? TORAH_READER_FONTS.find(f => f.id === id) || null : null;
}
function sdFontStack() {
    const f = sdFontById(sdPrefs.font);
    return f ? f.stack : "'HX Torah', 'Noto Serif Hebrew', serif";
}
// Le contenu du lecteur reçoit la police, et dit si elle a un vrai gras (sinon style.css le simule).
function sdSetFont(content) {
    content.style.setProperty('--sd-font', sdFontStack());
    content.dataset.font = sdPrefs.font;
    content.dataset.bold = SD_REAL_BOLD.indexOf(sdPrefs.font) >= 0 ? 'real' : 'faux';
    content.classList.toggle('menora-off', !sdPrefs.menora);      // l'image du psaume en ménora : masquée (la croix) ou affichée (le bouton 🕎)
}

function sdLoadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(SD_PREFS_KEY) || '{}');
        if (Number.isInteger(p.size) && p.size >= 0 && p.size < SD_SIZES.length) sdPrefs.size = p.size;
        if (typeof p.niqqud === 'boolean') sdPrefs.niqqud = p.niqqud;
        if (typeof p.sounds === 'boolean') sdPrefs.sounds = p.sounds;
        if (typeof p.menora === 'boolean') sdPrefs.menora = p.menora;
        if (typeof p.all === 'boolean') sdPrefs.all = p.all;
        if (typeof p.fr === 'boolean') sdPrefs.fr = p.fr;
        if (typeof p.phon === 'boolean') sdPrefs.phon = p.phon;
        if (typeof p.heRub === 'boolean') sdPrefs.heRub = p.heRub;
        if (typeof p.jx === 'boolean') sdPrefs.jx = p.jx;
        if (typeof p.fab === 'boolean') sdPrefs.fab = p.fab;
        if (typeof p.hideOff === 'boolean') sdPrefs.hideOff = p.hideOff;
        if (sdPrefs.all && sdPrefs.hideOff) sdPrefs.hideOff = false;      // les deux étaient enregistrés : « Tout afficher » l'emportait déjà
        if (p.guest && typeof p.guest === 'object') sdPrefs.guest = p.guest;
        if (p.zim === 1 || p.zim === 3 || p.zim === 10) sdPrefs.zim = p.zim;
        if (p.zimForm === 'a' || p.zimForm === 'b') sdPrefs.zimForm = p.zimForm;
        if (typeof p.zimWed === 'boolean') sdPrefs.zimWed = p.zimWed;
        if (p.zimWho && typeof p.zimWho === 'object') Object.keys(SD_ZIM_WHO).concat('meCohen').forEach(k => { if (p.zimWho[k] === true) sdPrefs.zimWho[k] = true; });
        if (p.zimCohen === 'one' || p.zimCohen === 'many') sdPrefs.zimCohen = p.zimCohen;
        if (p.zimHost === 'm' || p.zimHost === 'f') sdPrefs.zimHost = p.zimHost;
        if (typeof p.alone === 'boolean') sdPrefs.alone = p.alone;
        if (typeof p.kmn === 'boolean') sdPrefs.kmn = p.kmn;
        if (typeof p.officiant === 'boolean') sdPrefs.officiant = p.officiant;
        if (typeof p.house === 'boolean') sdPrefs.house = p.house;
        if (typeof p.noTah === 'boolean') sdPrefs.noTah = p.noTah;
        if (sdPrefs.alone) { sdPrefs.house = false; sdPrefs.officiant = false; }      // seul : un endeuillé récite le Tahanoun (la maison en deuil ne vaut qu'avec minyan)
        const nv = Array.isArray(p.nameVerses) ? p.nameVerses : [p.nameVerse];      // `nameVerse` : l'ancien réglage (un seul verset)
        sdPrefs.nameVerses = nv.filter(id => typeof id === 'string' && /^[a-z]{3}\d+-\d+$/.test(id)).slice(0, SD_MAX_NAMES);
        if (typeof p.nameText === 'string') sdPrefs.nameText = p.nameText.slice(0, 60);
        if (p.zimWho && p.zimWho.cohanim === true) { sdPrefs.zimWho.cohen = true; sdPrefs.zimCohen = 'many'; }      // anciennes cases séparées
        if (p.zimWho && p.zimWho.bhf === true) { sdPrefs.zimWho.bh = true; sdPrefs.zimHost = 'f'; }
        if (p.name === 'source' || p.name === 'adonai') sdPrefs.name = p.name;
        if (typeof p.font === 'string' && sdFontById(p.font) && (p.v >= 2 || p.font !== 'noto-serif')) sdPrefs.font = p.font;
    } catch (e) { /* stockage indisponible : réglages par défaut */ }
}
function sdSavePrefs() {
    try { localStorage.setItem(SD_PREFS_KEY, JSON.stringify(sdPrefs)); } catch (e) { /* idem */ }
}

// Un texte du Siddour (titre de section, consigne, règle) dans la langue de l'interface : cherché tel quel parmi les `phrases` de ui/<langue>.js. En français, rendu tel quel.
function sdT(text) { return UI_LANG === LanguageCore.BASE || typeof text !== 'string' ? text : LanguageCore.phrase(uiPack(), text); }
const SD_COLON = UI_LANG === LanguageCore.BASE ? ' :' : ':';      // le deux-points, avec son espace en français
function sdEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = sdT(text);
    return el;
}

// --- Le jour et le lieu ------------------------------------------------------------------------------------------------------------------
function sdReadPlace() {
    if (Clock.place()) return Clock.place();   // lieu simulé (Réglages › Simulation de moment)
    try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; }
}

// Les options du profil pour le contexte du jour : Jérusalem (Pourim le 15 Adar, Réglages › « Pourim à Jérusalem »).
// Les circonstances de l'office (maison en deuil, brit mila / 'hatan) : le Tahanoun se supprime comme un jour sans Tahanoun. `noTachanunCal` garde ce que dit le calendrier.
function sdApplyCircumstances(ctx) {
    const cal = !!ctx.flags.noTachanun;
    const eff = SiddurMinyanCore.noTachanunEffective({ cal, house: sdPrefs.house, alone: sdPrefs.alone, local: sdPrefs.noTah });
    return Object.assign({}, ctx, { flags: Object.assign({}, ctx.flags, { noTachanun: eff, noTachanunCal: cal }) });
}
function sdCtxOpts() { return { jerusalem: typeof profileJerusalem === 'function' && profileJerusalem() }; }

// Le contexte du jour hébraïque : celui du lieu de Zmanim ; sans lieu, le jour civil de l'appareil (diaspora), et l'écran le dit.
function sdComputeContext() {
    sdPlace = sdReadPlace();
    const now = Clock.now();
    let fixed, israel = false;
    if (sdPlace) {
        fixed = SiddurCore.hebrewDayFixed(sdPlace, now, {});
        israel = profileIsrael(sdPlace);
    } else {
        israel = profileIsrael(null);   // sans lieu : le domicile, s'il est choisi
        const d = new Date(now);
        fixed = CalendarYearCore.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate());
    }
    sdCtx = sdApplyCircumstances(SiddurCore.contextFor(fixed, israel, sdCtxOpts()));
    sdDayCtx = sdCtx;
    return sdCtx;
}

// La prière à dire maintenant : avant Minha Guedola Chaharit, jusqu'à la sortie des étoiles Minha, ensuite Arvit (après minuit jusqu'à l'aube : Arvit).
function sdCurrentPrayer() {
    if (!sdPlace) return null;
    const now = Clock.now();
    const d = ZmanimCore.civilDateOf(sdPlace.tz, now);
    const z = ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, {});
    const r = (k) => ZmanimCore.rounded(z, k);
    if (r('alot') !== null && now < r('alot')) return 'arvit';
    if (r('minchaGedola') !== null && now < r('minchaGedola')) return 'chacharit';
    if (r('shkia') !== null && now < r('shkia')) return 'minha';
    return 'arvit';
}

// Entre la chkia et la sortie des étoiles : c'est déjà l'heure d'Arvit, mais le jour hébraïque (donc le contexte) n'a pas encore changé.
function sdBetweenShkiaAndTzeit() {
    if (!sdPlace) return false;
    const now = Clock.now();
    const d = ZmanimCore.civilDateOf(sdPlace.tz, now);
    const z = ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, {});
    const shkia = ZmanimCore.rounded(z, 'shkia'), tzeit = ZmanimCore.rounded(z, 'tzeit');
    return shkia !== null && now >= shkia && (tzeit === null || now < tzeit);
}

// --- Chargement --------------------------------------------------------------------------------------------------------------------------
function sdFetchJson(url) {
    return fetch(url).then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); });
}
// Les titres du siddour, vocalisés (data/siddur/titles-niqqud.json : titre sans voyelles → titre vocalisé). Facultatif : sans ce fichier, les titres restent comme dans la source.
let sdTitles = {};
function sdTitleNiqqud(he) {
    const k = String(he).replace(/\s+/g, ' ').trim();
    if (sdTitles[k]) return sdTitles[k];
    if (k.indexOf('›') >= 0) return k.split('›').map(p => sdTitles[p.trim()] || p.trim()).join(' › ');
    return he;
}
function sdLoadIndex() {
    if (sdIndex) return Promise.resolve(sdIndex);
    const base = sdBase();
    sdFetchJson(SD_DATA + 'titles-niqqud.json').then(m => { sdTitles = m || {}; }).catch(() => {});
    return sdFetchJson(base + 'index.json').then(index => { sdIndex = index; sdIndexBase = base; sdFromSefarade = new Set(); index.groups.forEach(g => g.sections.forEach(x => { if (x.from) sdFromSefarade.add(x.id); })); sdApplyRite(); return index; });
}
// Une section, entière ou en tranche (« id@a-b » : ses segments a à b-1, voir SiddurCore.parseRangeId) : l'office de Yom Tov place des mizmorim au milieu d'une section du livre.
function sdSliceSection(section, id, r) {
    const out = Object.assign({}, section, { id: id, segments: section.segments.slice(r.from, r.to === null ? undefined : r.to) });
    const names = SiddurCore.RANGE_NAMES[id];
    if (names) { out.fr = names.fr; out.he = names.he; }
    if (r.from > 0) delete out.about;
    // Le psaume de Minha d'un jeûne (Lamnatséa'h 'al ayélet hacha'har) : la consigne « on continue Hochi'énou » est celle de Chaharit, pas de Minha.
    if (id === 'chacharit-chir-chel-yom@21-22') out.segments = out.segments.map(sg => sg.replace(/\s*<small>וממשיך הושיענו[^<]*<\/small>/, ''));
    return out;
}
function sdLoadSection(id) {
    const r = SiddurCore.parseRangeId(id);
    const base = sdBaseOf(id);
    if (sdCache[base + id]) return Promise.resolve(sdCache[base + id]);
    return sdFetchJson(base + r.base + '.json').then(section => { const s = r.range ? sdSliceSection(section, id, r) : section; sdCache[base + id] = s; return s; });
}
// La traduction française d'une section (facultative) : { indice : [empreinte, texte] }, ou null s'il n'y en a pas.
const sdFrCache = {};
// La liste des sections traduites d'un dossier (son fr/index.json) : un Set, ou null si la liste n'a pas pu être lue (on tente alors le fichier).
const sdFrIndexes = {};
function sdFrIndex(base) {
    if (!sdFrIndexes[base]) sdFrIndexes[base] = sdFetchJson(base + 'fr/index.json').then(idx => new Set(Object.keys((idx && idx.sections) || {}))).catch(() => null);
    return sdFrIndexes[base];
}
// Dans une autre langue, la traduction (data/<langue>/siddur/…, même forme) se pose sur le français, segment par segment : { indice : [empreinte, français, traduction] }.
// Le français reste : c'est lui qui dit de quelle consigne il s'agit, et il s'affiche là où la traduction manque.
function sdMergeTr(fr, other) {
    if (fr && other) Object.keys(fr).forEach(k => { const o = other[k]; if (o && o[0] === fr[k][0]) fr[k] = [fr[k][0], fr[k][1], o[1]]; });
    return fr;
}
// `source` : le français du fichier ; `shown` : le même, adapté au jour et au profil ; `other` : la traduction du fichier.
function sdAdaptTr(source, shown, other, gender) {
    const own = shown === source ? shown : sdT(shown);
    if (own !== shown) return own;                       // la phrase adaptée a sa propre traduction
    if (/Selon l'usage de Jérusalem, à Arvit du 9 Av/.test(source) && shown !== source) return other.replace(/According to the custom of Jerusalem, at Arvit of the 9th of Av[\s\S]*?One then continues: “[^”]*”\.?\s/, '');
    const woman = / \(A woman says: ([^)]*)\)/.exec(other);
    if (!woman || !gender) return other;
    const rest = other.replace(woman[0], '');
    return gender === 'f' && /Who did not make me /.test(rest) ? rest.replace(/(Who did not make me ).*$/, (all, head) => head + woman[1].replace(/\.?$/, '.')) : rest;
}
const sdFrenchOf = new Map();      // une traduction affichée → le français d'origine (les titres des notes repliées se tirent du français)
function sdLoadFr(id) {
    const r = SiddurCore.parseRangeId(id);
    const base = sdBaseOf(id);
    if ((base + id) in sdFrCache) return Promise.resolve(sdFrCache[base + id]);
    // Une section sans traduction française (beaucoup dans les siddourim ashkénaze et 'Habad) s'affiche en hébreu seul. La liste du dossier le dit :
    // on ne demande pas un fichier qui n'existe pas (des centaines de requêtes en échec en parcourant le siddour).
    return sdFrIndex(base).then(known => known && !known.has(r.base) ? null : Promise.all([sdFetchJson(base + 'fr/' + r.base + '.json'), translationFetch(base.replace(/^data\//, '') + r.base + '.json')]).then(([d, other]) => sdMergeTr(d.t || null, other && other.t))).catch(() => null).then(tr => {
        if (tr && r.range) {       // une tranche : les indices repartent de 0
            const part = {};
            Object.keys(tr).forEach(k => { const i = +k - r.from; if (i >= 0 && (r.to === null || +k < r.to)) part[i] = tr[k]; });
            tr = part;
        }
        sdFrCache[base + id] = tr;
        return tr;
    });
}
function sdFindSection(id) {
    const r = SiddurCore.parseRangeId(id);
    const named = (f) => { const n = r.range && SiddurCore.RANGE_NAMES[id]; return n ? { group: f.group, section: Object.assign({}, f.section, { fr: n.fr, he: n.he }) } : f; };
    for (const g of sdIndex.groups) for (const s of g.sections) if (s.id === r.base) return named({ group: g, section: s });
    for (const h of sdRiteHidden) if (h.section.id === r.base) return named(h);      // la version d'un autre rite (ouverte depuis l'écran Bénédictions)
    return null;
}

// --- Un seul Birkat haMazon et une seule Méeïn chalosh : ceux du rite choisi dans les Réglages (js/app/settings.js, riteFull) ----------
// Le livre en a trois versions (séfarade, ashkénaze, nusach Sefard de 'Habad) : on n'en montre qu'une, sous un nom simple. Les autres restent
// ouvrables par leur identifiant (sdFindSection), sans apparaître dans les listes.
const SD_RITE_FAMILIES = [
    { fr: 'Birkat haMazon', ids: { sefarade: 'birkat-hamazon', ashkenaze: 'birkat-hamazon-ashkenaze', habad: 'birkat-hamazon-habad' } },
    { fr: tx('Bérakha Méeïn chalosh (Al haMih\'ya, Al haGuéfen, Al haEts)'), ids: { sefarade: 'al-hamihya', ashkenaze: 'al-hamihya-ashkenaze', habad: 'al-hamihya-ashkenaze' } }
];
let sdRiteHidden = [];
let sdRiteOrig = null;            // les sections d'origine des groupes concernés : { groupId: [sections] }
function sdRite() { return typeof riteFull === 'function' ? riteFull() : 'sefarade'; }
function sdRiteFamily(id) { return SD_RITE_FAMILIES.find(f => Object.keys(f.ids).some(r => f.ids[r] === id)) || null; }
// L'identifiant à ouvrir dans le rite choisi (un texte sans versions : lui-même).
function sdRiteId(id) { const f = sdRiteFamily(id); return f ? f.ids[sdRite()] || id : id; }
function sdApplyRite() {
    if (!sdIndex) return;
    // Passage vers ou depuis 'Habad : on recharge le siddour du nouveau rite.
    if (sdIndexBase !== sdBase()) { sdIndex = null; sdIndexBase = null; sdRiteOrig = null; sdRiteHidden = []; sdPrecacheStarted = false; sdLoadIndex().catch(() => {}); return; }
    // Tout « Au réveil » (Modé Ani, Birkhot haChahar, Birkhot haTora…) ouvre le Chaharit de semaine et celui de Chabbat (SiddurCore.addReveilToChaharit).
    SiddurCore.addReveilToChaharit(sdIndex.groups);
    if (!sdRiteOrig) {
        sdRiteOrig = {};
        sdIndex.groups.forEach(g => { if (g.sections.some(x => sdRiteFamily(x.id))) sdRiteOrig[g.id] = g.sections.map(x => Object.assign({}, x)); });
    }
    sdRiteHidden = [];
    sdIndex.groups.forEach(g => {
        const orig = sdRiteOrig[g.id];
        if (!orig) return;
        const seen = new Set();
        g.sections = [];
        orig.forEach(sec => {
            const f = sdRiteFamily(sec.id);
            if (!f) { g.sections.push(sec); return; }
            const want = f.ids[sdRite()];
            if (sec.id === want && !seen.has(f)) { seen.add(f); g.sections.push(Object.assign({}, sec, { fr: f.fr })); }
            else if (sec.id !== want) sdRiteHidden.push({ group: g, section: sec });
        });
        // une famille dont la version du rite vient plus loin dans le livre : à la place de la première
        SD_RITE_FAMILIES.forEach(f => { if (!seen.has(f)) { const sec = orig.find(x => x.id === f.ids[sdRite()]); if (sec) g.sections.push(Object.assign({}, sec, { fr: f.fr })); } });
    });
    if (typeof sdView !== 'undefined' && sdView.mode === 'home' && toolEl('screen-tool-siddur') && !toolEl('screen-tool-siddur').classList.contains('hidden')) sdRender();
}

// Garde tout le siddour (et ses traductions) pour prier sans réseau, sans rien demander : au premier affichage de la séance, en arrière-plan. Le service worker (sw.js)
// range déjà chaque fichier lu ; il range ici ceux qu'on n'a pas lus, et seulement ceux-là. Rien n'est noté de plus : c'est lui qui sait ce qu'il garde. Sans service
// worker (iOS : tout est dans le paquet ; navigateur qui n'en a pas), il n'y a rien à faire et rien n'est promis.
let sdPrecacheStarted = false;
function sdPrecache() {
    if (sdPrecacheStarted || typeof TorahOffline === 'undefined' || !TorahOffline.enabled()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    sdPrecacheStarted = true;
    try { localStorage.removeItem('siddurOffline'); } catch (e) { /* l'ancien drapeau « prêt hors-ligne », qui ne prouvait rien */ }
    // Toutes les sections, y compris les versions des autres rites (ouvertes depuis l'écran Bénédictions), et les petits fichiers dont le lecteur a besoin.
    const base = sdBase();
    const urls = [base + 'index.json', SD_DATA + 'interruptions.json', 'data/torah/weekday.json', 'data/torah/parashot.json'];
    sdIndex.groups.forEach(g => g.sections.forEach(s => urls.push(sdBaseOf(s.id) + s.id + '.json')));
    sdRiteHidden.forEach(h => urls.push(sdBaseOf(h.section.id) + h.section.id + '.json'));
    // Les traductions françaises : celles du siddour du rite (fr/ dans son dossier), et celles d'Edot HaMizrach pour le rite séfarade et pour les sections reprises de lui.
    const frIndex = dir => sdFetchJson(dir + 'fr/index.json').catch(() => ({})).then(idx => ({ dir, ids: Object.keys((idx && idx.sections) || {}) }));
    const dirs = base === SD_DATA ? [SD_DATA] : [base, SD_DATA];
    dirs.forEach(d => urls.push(d + 'fr/index.json'));
    Promise.all(dirs.map(frIndex))
        .then(list => list.forEach(x => x.ids.forEach(id => { if (x.dir === base || sdFromSefarade.has(id)) urls.push(x.dir + 'fr/' + id + '.json'); })))
        .then(() => TorahOffline.precache(urls))
        .then(r => { if (!r || r.failed) sdPrecacheStarted = false; });   // interrompu ou hors réseau : on réessaiera à la prochaine ouverture
}

// --- Les rayons ----------------------------------------------------------------------------------------------------------------------------------
// Le livre est rangé en six rayons. Chaque ligne ouvre une prière entière (`group`), une section ou une suite de sections (`ids`).
// `key` identifie la ligne (raccourcis épinglés, saison) ; `he` est le mot de la ligne. Le rayon Chabbat attend son contenu : `soon` dit ce qui viendra.
const SD_RAYONS = [
    { id: 'semaine', he: 'יום חול', fr: 'Semaine', rows: [
        { key: 'g:reveil', he: 'השכמה', group: 'reveil' },
        { key: 'g:chacharit', he: 'שחרית', group: 'chacharit' },
        { key: 'g:minha', he: 'מנחה', group: 'minha' },
        { key: 'g:arvit', he: 'ערבית', group: 'arvit' },
        { key: 's:chema-coucher', he: 'על המיטה', ids: ['chema-coucher'] },
        { key: 'g:hatsot', he: 'חצות', group: 'hatsot' },
        { key: 's:tikoun-haklali', he: 'תיקון הכללי', group: 'tikoun-haklali' },
        { key: 's:iggeret-haramban', he: 'אגרת הרמב"ן', ids: ['iggeret-haramban'] }
    ] },
    { id: 'chabbat', he: 'שבת', fr: 'Chabbat', rows: [
        { key: 'g:chabbat-accueil', he: 'קבלת שבת', group: 'chabbat-accueil' },
        { key: 'g:chabbat-arvit', he: 'ערבית', group: 'chabbat-arvit' },
        { key: 'g:chabbat-soir', he: 'קידוש', group: 'chabbat-soir' },
        { key: 'g:chabbat-chacharit', he: 'שחרית', group: 'chabbat-chacharit' },
        { key: 'g:chabbat-moussaf', he: 'מוסף', group: 'chabbat-moussaf' },
        { key: 'g:chabbat-seouda-2', he: 'סעודה', group: 'chabbat-seouda-2' },
        { key: 'g:chabbat-minha', he: 'מנחה', group: 'chabbat-minha' },
        { key: 'g:chabbat-seouda-3', he: 'שלישית', group: 'chabbat-seouda-3' },
        { key: 'g:motsei-chabbat', he: 'הבדלה', group: 'motsei-chabbat' },
        { key: 'g:zemirot-chabbat', he: 'זמירות', group: 'zemirot-chabbat', recueil: true, unit: 'chants, du vendredi soir au samedi soir : choisissez le moment' },
        { key: 'g:michnayot-chabbat', he: 'משניות', group: 'michnayot-chabbat' },
        { key: 'g:pirkei-avot', he: 'אבות', group: 'pirkei-avot' }
    ] },
    { id: 'fetes', he: 'מועדים', fr: 'Fêtes', rows: [
        { key: 'g:roch-hodech', he: 'ראש חודש', group: 'roch-hodech' },
        { key: 'g:regalim', he: 'שלוש רגלים', group: 'regalim' },
        { key: 'g:hol-hamoed', he: 'חול המועד', group: 'hol-hamoed' },
        { key: 'g:souccot', he: 'סוכות', group: 'souccot' },
        { key: 'g:roch-hachana', he: 'ראש השנה', group: 'roch-hachana' },
        { key: 'g:rch-veille', he: 'ערב ראש השנה', group: 'rch-veille' },
        { key: 'g:rch-arvit', he: 'ערבית ר״ה', group: 'rch-arvit' },
        { key: 'g:rch-chacharit', he: 'שחרית ר״ה', group: 'rch-chacharit' },
        { key: 'g:rch-tora', he: 'קריאת התורה', group: 'rch-tora' },
        { key: 'g:rch-moussaf', he: 'שופר ומוסף', group: 'rch-moussaf' },
        { key: 'g:rch-minha', he: 'מנחה ותשליך', group: 'rch-minha' },
        { key: 'g:rch-sortie', he: 'מוצאי ר״ה', group: 'rch-sortie' },
        { key: 'g:haggada', he: 'הגדה', group: 'haggada' },
        { key: 'g:tikoun-chavouot', he: 'תיקון ליל שבועות', group: 'tikoun-chavouot' },
        { key: 'g:azharot', he: 'אזהרות', group: 'azharot' },
        { key: 'x:hanouka', he: 'חנוכה', title: 'Hanouka', ids: ['hanouka-allumage', 'hanouka-maoz-tsour', 'hanouka-yoshev-besseter', 'hanouka-chacharit', 'hanouka-zemer-chabbat'] },
        { key: 'x:pourim', he: 'פורים', title: 'Pourim', ids: ['pourim-zakhor', 'pourim-meguila', 'pourim-chochanat-yaakov', 'pourim-jour', 'pourim-qerovets'] },
        { key: 't:esther', he: 'אסתר', tanakh: 'esther', title: 'Méguilat Esther', desc: 'Dans le Tanakh : le texte, la traduction française, les résumés et le défilement automatique' },
        { key: 'x:nissan', he: 'ניסן', title: 'Nissan', ids: ['nissan-ilanot', 'nissan-etude'] },
        { key: 's:omer', he: 'עומר', ids: ['omer'] }
    ] },
    { id: 'jeunes', he: 'תעניות', fr: 'Jeûnes', rows: [
        { key: 'x:selihot', he: 'סליחות', title: 'Sélihot des jeûnes', ids: ['jeune-guedalia', 'jeune-tevet', 'jeune-esther', 'jeune-tamouz'] },
        { key: 's:jeune-tora', he: 'קריאה', ids: ['jeune-tora'] },
        { key: 's:selihot-generales', he: 'סליחות', ids: ['selihot-generales'] },
        { key: 't:eikha', he: 'איכה', tanakh: 'lamentations', title: 'Méguilat Eikha (Ticha BéAv)', desc: 'Dans le Tanakh : le texte, la traduction française, les résumés et le défilement automatique' },
        { key: 'g:tichabav-arvit', he: 'ערבית ט׳ באב', group: 'tichabav-arvit' },
        { key: 'g:tichabav-chacharit', he: 'שחרית ט׳ באב', group: 'tichabav-chacharit' },
        { key: 'g:tichabav-minha', he: 'מנחה ט׳ באב', group: 'tichabav-minha' },
        { key: 's:deuil', he: 'אבל', ids: ['deuil'] },
        { key: 's:hashkaba', he: 'השכבה', ids: ['hashkaba'] }
    ] },
    { id: 'benedictions', he: 'ברכות', fr: 'Bénédictions', rows: [
        { key: 's:birkat-hamazon', he: 'ברכת המזון', ids: ['birkat-hamazon'] },
        { key: 's:al-hamihya', he: 'מעין שלוש', ids: ['al-hamihya'] },
        { key: 's:birkhot-hanehenin', he: 'ברכות הנהנין', ids: ['birkhot-hanehenin'] },
        { key: 's:birkat-halevana', he: 'קידוש לבנה', ids: ['birkat-halevana'] },
        { key: 's:tefilat-haderekh', he: 'תפילת הדרך', ids: ['tefilat-haderekh'] },
        { key: 's:mezouza', he: 'מזוזה', ids: ['mezouza'] },
        { key: 's:maake', he: 'מעקה', ids: ['maake'] },
        { key: 's:hala', he: 'חלה', ids: ['hala'] },
        { key: 's:tevilat-kelim', he: 'טבילת כלים', ids: ['tevilat-kelim'] },
        { key: 's:terouma-maasser', he: 'תרומות', ids: ['terouma-maasser'] },
        { key: 's:arc-en-ciel', he: 'קשת', ids: ['arc-en-ciel'] },
        { key: 's:eclairs-tonnerre', he: 'ברקים', ids: ['eclairs-tonnerre'] },
        { key: 's:birkhot-hareiyot', he: 'ברכות הראייה', ids: ['birkhot-hareiyot'] },
        { key: 's:birkhot-hareach', he: 'ברכות הריח', ids: ['birkhot-hareach'] },
        { key: 's:dayan-haemet', he: 'דיין האמת', ids: ['dayan-haemet'] },
        { key: 's:chehehyanou', he: 'שהחיינו', ids: ['chehehyanou'] },
        { key: 's:remede', he: 'רפואה', ids: ['remede'] }
    ] },
    { id: 'vie', he: 'שמחות', fr: 'Joies', rows: [
        { key: 's:fiancailles', he: 'אירוסין', ids: ['fiancailles'] },
        { key: 's:cheva-berakhot', he: 'שבע ברכות', ids: ['cheva-berakhot'] },
        { key: 's:brit-mila', he: 'ברית מילה', ids: ['brit-mila'] },
        { key: 's:pidyon-haben', he: 'פדיון הבן', ids: ['pidyon-haben'] }
    ] }
];
// Raccourcis proposés par défaut, dans l'ordre : Birkat haMazon, Chéma du coucher. (Ceux qui ont déjà choisi les leurs les gardent.)
const SD_DEFAULT_PINS = ['s:birkat-hamazon', 's:chema-coucher'];
const SD_PINS_KEY = 'siddurPins';
const SD_MAX_PINS = 6;
const SD_HE_PRAYER = { chacharit: 'שחרית', minha: 'מנחה', arvit: 'ערבית' };
// Les groupes de Chabbat : leurs variantes se calculent pour le Chabbat concerné (celui d'aujourd'hui, ou le prochain), pas pour le jour de la semaine où l'on ouvre le livre.
const SD_SHABBAT_GROUPS = ['chabbat-accueil', 'chabbat-arvit', 'chabbat-soir', 'chabbat-chacharit', 'chabbat-moussaf', 'chabbat-seouda-2', 'chabbat-minha', 'chabbat-seouda-3', 'motsei-chabbat'];

const SD_SHABBAT_SECTIONS = ['pourim-zakhor'];    // un texte de Chabbat rangé dans un autre groupe
function sdIsShabbatSection(id) {
    const f = sdIndex ? sdFindSection(id) : null;
    return !!f && (SD_SHABBAT_GROUPS.indexOf(f.group.id) !== -1 || SD_SHABBAT_SECTIONS.indexOf(id) !== -1);
}

// Le jour civil de l'appareil ou du lieu (fixe).
function sdCivilFixed() {
    const now = Clock.now();
    const d = sdPlace ? ZmanimCore.civilDateOf(sdPlace.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
    return CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
}

// Le contexte de la nuit où l'on se couche (Chéma du coucher) : après la sortie des étoiles et jusqu'à l'aube, le jour hébraïque en cours ; dans la journée, celui qui commence ce soir.
function sdBedtimeContext() {
    const day = sdDayCtx;
    if (!day) return null;
    let night = false;                  // déjà passé minuit, avant l'aube : la date civile est celle du jour hébraïque, mais c'est encore la même nuit
    if (day.fixed === sdCivilFixed()) {
        const now = Clock.now();
        if (sdPlace) {
            const d = ZmanimCore.civilDateOf(sdPlace.tz, now);
            const alot = ZmanimCore.rounded(ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, {}), 'alot');
            night = alot !== null && now < alot;
        } else night = new Date(now).getHours() < 5;
    } else night = true;
    return night ? day : SiddurCore.contextFor(day.fixed + 1, day.israel, { jerusalem: day.jerusalem });
}

// Le verset d'« Ana bekoa’h » de la nuit, écrit trois fois. `lines` : les sept segments, de la nuit 1 (samedi soir) à la nuit 7 (vendredi soir).
const SD_NIGHTS = [tx('samedi soir'), tx('dimanche soir'), tx('lundi soir'), tx('mardi soir'), tx('mercredi soir'), tx('jeudi soir'), tx('vendredi soir')];
function sdNightVerseBlock(lines) {
    const night = sdBedtimeContext();
    const verse = night ? SiddurCore.nightVerse(lines[night.weekday]) : null;
    if (!verse) return document.createDocumentFragment();
    const block = sdVarBlock([], tx('Nuit {n} ({day}) : à dire 3 fois', { n: night.weekday + 1, day: SD_NIGHTS[night.weekday] }), verse, host => {
        for (let k = 0; k < 3; k++) {
            const p = sdEl('p', 'sd-seg');
            p.lang = 'he'; p.dir = 'rtl';
            p.appendChild(sdTextNode(verse));
            host.appendChild(p);
        }
    }, 'on');
    block.querySelector('.sd-chip').textContent = sdT(tx('Cette nuit'));
    return block;
}

// Le contexte du Chabbat concerné : aujourd'hui s'il est Chabbat ; le vendredi, le soir qui vient ; le samedi soir (déjà dimanche pour le calendrier), le Chabbat qui finit ;
// sinon le prochain Chabbat. Même jour hébraïque que les autres écrans, jamais celui d'un jour de semaine pour un texte de Chabbat.
function sdShabbatContext(ctx) {
    const wd = HebrewCalendarCore.weekdayOf(ctx.fixed);
    let fixed = ctx.fixed;
    if (wd === 6) return ctx;
    if (wd === 0 && sdCivilFixed() === ctx.fixed - 1) fixed = ctx.fixed - 1;      // samedi soir, après la sortie des étoiles
    else fixed = ctx.fixed + (6 - wd);
    return SiddurCore.contextFor(fixed, ctx.israel, { jerusalem: ctx.jerusalem });
}

// L'office à dire maintenant. En semaine : Chaharit, Minha ou Arvit. Le Chabbat (jour hébraïque, du vendredi soir au samedi avant la nuit) : ceux de Chabbat.
// { base (chacharit | minha | arvit : pour les horaires), group (le groupe du siddour), title, he, shabbat }, ou null sans lieu.
// Le service de Chabbat. Un Chabbat d'occasion (Roch 'Hodech, Hanouka, 'Hol haMoed), le nom sur plusieurs lignes : « Chaharit de » / « Chabbat » / « Hanouka ».
function sdShabbatService(base, group, fr, he) {
    // Le nom sur deux lignes, en français (« Arvit de » / « Chabbat ») comme en hébreu (« ערבית של » / « שבת »).
    const svc = { base: base, group: group, title: sdOf(sdT(fr), 'Chabbat'), he: he + ' של שבת', heLines: [he + ' של', 'שבת'], shabbat: true };
    svc.titleLines = sdOfLines(base, [t('tools.sd_shabbat')]);
    const occ = SiddurCore.shabbatOccasionsOf(sdShabbatContext(sdCtx));
    if (occ.length) {
        const lines = sdOccasionLines(base, occ, true);
        svc.title += ' (' + sdOccasionNames(occ).join(' ' + t('tools.sd_occ_and') + ' ') + ')';
        svc.titleLines = lines.fr;
        svc.heLines = lines.he;
        svc.he = lines.he.join(' ');
    }
    return svc;
}

// Le contexte d'un jour de Yom Tov (Pessah, Chavouot, Souccot, Chémini Atséret / Sim'hat Torah) pour l'office `base`, ou null : aujourd'hui, ou, à Arvit entre la chkia et la sortie des étoiles,
// demain (la fête commence le soir, avant que le calendrier ne change de jour).
function sdYtContext(base) {
    const ctx = sdComputeContext();
    if (SiddurCore.yomTovFestival(ctx)) return ctx;
    if (base === 'arvit' && sdPlace && sdBetweenShkiaAndTzeit()) {
        const next = SiddurCore.contextFor(ctx.fixed + 1, ctx.israel, { jerusalem: ctx.jerusalem });
        if (SiddurCore.yomTovFestival(next)) return next;
    }
    return null;
}

// Un office de Yom Tov tel que la carte « À cette heure » le montre : « Chaharit de Pessah ».
function sdYtService(base, ctx) {
    const name = SiddurCore.yomTovName(ctx);
    return { base: base, group: 'yt-' + base, title: sdOf(t('tools.sd_p_' + base), name.fr), he: SD_HE_PRAYER[base] + ' של ' + name.he, shabbat: false, yomTov: true };
}

function sdCurrentService(prayerBase) {
    const base = sdPlace ? (prayerBase || sdCurrentPrayer()) : null;
    if (!base) return null;
    const ytCtx = sdYtContext(base);
    if (ytCtx) return sdYtService(base, ytCtx);
    if (base === 'arvit' && !sdCtx.flags.yomTov && sdBetweenShkiaAndTzeit()) {
        // vendredi après la chkia : l'office du soir de Chabbat ; samedi après la chkia : Arvit de semaine (Chabbat finit à la sortie des étoiles)
        if (HebrewCalendarCore.weekdayOf(sdCtx.fixed) === 5) return sdShabbatService(base, 'chabbat-arvit', 'Arvit', 'ערבית');
        if (sdCtx.flags.shabbat) return { base: base, group: 'arvit', title: t('tools.sd_p_arvit'), he: SD_HE_PRAYER.arvit, shabbat: false };
    }
    // Roch Hachana (dès la veille au soir) : les offices du Ma'hzor (data/siddur/rcho-*.json, scripts/build_roch_hachana_offices.py).
    const rhCtx = sdCtx.flags.roshHashana ? sdCtx : base === 'arvit' && sdBetweenShkiaAndTzeit() ? SiddurCore.contextFor(sdCtx.fixed + 1, sdCtx.israel, sdCtxOpts()) : null;
    if (rhCtx && rhCtx.flags.roshHashana && sdIndex && sdIndex.groups.some(g => g.id === 'rch-' + base)) {
        return {
            base: base, group: 'rch-' + base, title: sdOf(t('tools.sd_p_' + base), 'Roch Hachana'), he: SD_HE_PRAYER[base] + ' של ראש השנה', shabbat: false, rh: true,
            titleLines: sdOfLines(base, [sdT('Roch Hachana')]), heLines: [SD_HE_PRAYER[base] + ' של', 'ראש השנה']
        };
    }
    // Le 9 Av (jour hébraïque : dès la veille au soir) : l'office de Ticha BéAv avec les Kinot séfarades (data/siddur/tichabav-*.json).
    // Arvit à la sortie du jeûne est déjà le 10 Av : Arvit ordinaire.
    if (sdCtx.flags.tishaBav && !sdCtx.flags.shabbat) {
        return {
            base: base, group: 'tichabav-' + base, title: sdOf(t('tools.sd_p_' + base), 'Tich\'a BeAv'), he: SD_HE_PRAYER[base] + ' של תשעה באב', shabbat: false,
            titleLines: sdOfLines(base, [sdT('Ticha BéAv')]), heLines: [SD_HE_PRAYER[base] + ' של', 'תשעה באב']
        };
    }
    if (sdCtx.flags.shabbat && !sdCtx.flags.yomTov) {
        const map = { chacharit: ['chabbat-chacharit', 'Chaharit', 'שחרית'], minha: ['chabbat-minha', 'Minha', 'מנחה'], arvit: ['chabbat-arvit', 'Arvit', 'ערבית'] };
        return sdShabbatService(base, map[base][0], map[base][1], map[base][2]);
    }
    const occ = SiddurCore.occasionsOf(sdCtx, base);
    const svc = { base: base, group: base, title: t('tools.sd_p_' + base), he: SD_HE_PRAYER[base], shabbat: false, occasions: occ };
    // Un jour d'occasion : le nom sur plusieurs lignes, en français (« Chaharit de » / « Roch 'Hodech ») comme en hébreu (« שחרית של » / « ראש חודש »).
    if (occ.length) {
        const lines = sdOccasionLines(base, occ);
        svc.title = sdOf(svc.title, sdOccasionNames(occ).join(' ' + t('tools.sd_occ_and') + ' '));
        svc.titleLines = lines.fr;
        svc.heLines = lines.he;
        svc.he = lines.he.join(' ');
    }
    return svc;
}

// « Chaharit de Roch 'Hodech » : l'office et le jour, dans l'ordre de la langue ; et le même nom sur plusieurs lignes (« Chaharit de » / « Roch 'Hodech »).
function sdNthDay(n) { return tx(n === 1 ? '1er jour' : '{n}e jour', { n: n }); }
function sdOf(office, day) { return tx('{office} de\u00a0{day}', { office: office, day: sdT(day) }); }
function sdOfLines(base, days) {
    const office = t('tools.sd_p_' + base);
    return UI_LANG === LanguageCore.BASE ? [office + ' de'].concat(days) : days.concat(office);
}
function sdRank(n, total) { return tx('{n} sur {total}', { n: n, total: total }); }
function sdCleanTitle(fr) { return fr.replace(/ \(jours de semaine\)/, ''); }

// --- La recherche ----------------------------------------------------------------------------------------------------------------------------------
const SD_SEARCH_MAX = 30;
function sdSearchBox() {
    const wrap = sdEl('div', 'sd-search');
    const row = sdEl('div', 'sd-search-row');
    const bar = sdEl('div', 'search-bar');
    bar.appendChild(sdEl('span', 'search-bar-icon', '🔍'));
    const input = sdEl('input', 'search-bar-input');
    input.type = 'search';
    input.id = 'sd-search-input';
    input.autocomplete = 'off';
    input.placeholder = tx('Chercher une prière…');
    input.setAttribute('aria-label', tx('Chercher une prière'));
    bar.appendChild(input);
    row.appendChild(bar);
    // La boussole du Kotel, à droite de la barre (en haut de l'écran, elle chevauchait le titre sur un téléphone étroit).
    const kotel = sdEl('button', 'sd-round sd-kotel-btn');
    kotel.type = 'button';
    kotel.id = 'sd-kotel-link';
    kotel.setAttribute('aria-label', tx('Direction du Kotel'));
    kotel.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';   // icône fixe
    kotel.onclick = () => openTool('kotel', 'screen-tool-siddur');
    row.appendChild(kotel);
    wrap.appendChild(row);
    const results = sdEl('div', 'home-rows sd-search-results');
    results.id = 'sd-search-results';
    results.setAttribute('aria-live', 'polite');
    wrap.appendChild(results);
    input.oninput = () => sdSearchDraw(results, input.value);
    return wrap;
}
function sdSearchDraw(box, query) {
    toolClear(box);
    if (!SiddurCore.searchKey(query)) return;
    const hits = SearchCore.searchAll(query, q => SiddurCore.searchSections(sdIndex.groups, q), h => h.id);   // avec les graphies voisines (Hanukkah, Chanukah…)
    if (!hits.length) { box.appendChild(sdEl('p', 'sd-sheet-note', tx('Aucune prière ne correspond à « {query} ».', { query: query.trim() }))); return; }
    const rows = sdAllRows();
    hits.slice(0, SD_SEARCH_MAX).forEach(h => {
        // ouverte depuis un rayon (« Vie »…), la prière garde les onglets de ce rayon
        const row = rows.filter(r => r.ids.length === 1 && r.ids[0] === h.id)[0];
        box.appendChild(sdRowButton({ he: row ? row.he : sdShortHe(h.he), title: h.fr, desc: sdCleanTitle(h.groupFr) }, () => sdOpen([h.id], h.fr, null, row ? row.rayonCtx : null)));
    });
    if (hits.length > SD_SEARCH_MAX) box.appendChild(sdEl('p', 'sd-sheet-note', tx('{n} autres résultats : précisez la recherche.', { n: hits.length - SD_SEARCH_MAX })));
}

// Une ligne de rayon, complétée d'après l'index : { key, he, title, ids, desc }.
function sdRowInfo(row) {
    // Une ligne qui renvoie au Tanakh (les méguilot : leur texte n'est pas recopié dans le siddour, il y est complet).
    if (row.tanakh) return { key: row.key, he: row.he, title: row.title, ids: [], tanakh: row.tanakh, desc: row.desc || '' };
    if (row.group) {
        const g = sdIndex.groups.filter(x => x.id === row.group)[0];
        if (!g) return null;
        return { key: row.key, he: row.he, title: sdCleanTitle(g.fr), ids: g.sections.map(x => x.id), recueil: !!row.recueil, desc: row.unit ? g.sections.length + ' ' + sdT(row.unit) : g.sections.length > 1 ? tx('{n} parties : tout lire d\'un trait, ou partie par partie', { n: g.sections.length }) : '', group: g.id };
    }
    const ids = row.ids.map(sdRiteId);
    const found = ids.map(sdFindSection).filter(Boolean);
    if (!found.length) return null;
    const title = row.title || found[0].section.fr;
    return { key: row.key, he: row.he, title: title, ids: ids, desc: row.ids.length > 1 ? tx('{n} textes', { n: row.ids.length }) : '' };
}
function sdAllRows() {
    const out = [];
    SD_RAYONS.forEach(r => { const sib = sdRayonCtx(r); (r.rows || []).forEach(row => { const info = sdRowInfo(row); if (info) out.push(Object.assign(info, { rayon: r.fr, rayonCtx: sib })); }); });
    return out;
}
// Les sections d'un rayon fait de sections seules (sinon null : on garde alors les parties du groupe du livre), limitées à celles qui existent.
function sdRayonCtx(rayon) {
    const ids = SiddurCore.rayonSiblings(rayon.rows);
    if (!ids) return null;
    const rows = ids.map((id, i) => sdRowInfo(rayon.rows[i])).filter(Boolean);
    return rows.length > 1 ? { title: rayon.fr, ids: rows.map(r => r.ids[0]) } : null;
}
// La ligne de rayon (« Vie », « Bénédictions »…) d'une section seule, si elle en a une : { he, rayonCtx }. Sert à la recherche globale.
function sdRowOfSection(id) {
    if (!sdIndex) return null;
    return sdAllRows().filter(r => r.ids.length === 1 && r.ids[0] === id)[0] || null;
}
function sdRowByKey(key) { return sdAllRows().filter(r => r.key === key)[0] || null; }

function sdLoadPins() {
    try {
        const v = JSON.parse(localStorage.getItem(SD_PINS_KEY) || 'null');
        if (Array.isArray(v)) return v.filter(k => typeof k === 'string').slice(0, SD_MAX_PINS);
    } catch (e) { /* stockage indisponible : raccourcis par défaut */ }
    return SD_DEFAULT_PINS.slice();
}
function sdSavePins(pins) {
    try { localStorage.setItem(SD_PINS_KEY, JSON.stringify(pins)); } catch (e) { /* valable pour cette séance */ }
}

// Ce qui est de saison aujourd'hui, ou le sera bientôt : [{ ...ligne, desc }]. Le jour hébraïque vient du lieu de l'écran Zmanim.
function sdSeasonItems(ctx) {
    const out = [];
    const f = ctx.flags, h = ctx.hebrew;
    const add = (key, desc, ids) => {
        const row = sdRowByKey(key);
        if (!row) return;
        out.push(Object.assign({}, row, { desc: desc }, ids ? { ids: ids } : {}));
    };
    const daysTo = (month, day) => CalendarYearCore.hebrewToFixed(h.year, month, day) - ctx.fixed;
    const hz = sdHatsotNow();
    if (hz) add('g:hatsot', t('tools.sd_hz_now', { what: sdHatsotName(hz), time: ZmanimCore.formatTime(hz.end, hz.place.tz, uiLocale()) }));
    // Le vendredi avant l'allumage, puis le samedi soir : l'accueil et la sortie de Chabbat
    const civil = sdCivilFixed();
    const civilWeekday = HebrewCalendarCore.weekdayOf(civil);
    if (!f.yomTov && civilWeekday === 5 && !f.shabbat) {
        let when = '';
        if (sdPlace) {
            const d = ZmanimCore.civilDateOf(sdPlace.tz, Clock.now());
            const s = ZmanimCore.shabbatOf(sdPlace, d.year, d.month, d.day, zmStoredOpts());
            if (s && s.candles !== null) when = ZmanimCore.formatTime(s.candles, sdPlace.tz, uiLocale());
        }
        add('g:chabbat-accueil', when ? tx('Bougies à {time} : bougies, Kabbalat Chabbat', { time: when }) : 'bougies, Kabbalat Chabbat');
    }
    const hav = sdHavdalaNow();
    if (hav && civil === ctx.fixed - 1) {
        if (hav.kind === 'chabbat') add('g:motsei-chabbat', 'Havdala et prières du samedi soir');
        else if (SD_HAVDALA_SHORT[hav.kind]) add('g:motsei-chabbat', tx('La Havdala de ce soir'), ['chabbat-havdala']);
    }
    if (ctx.omer > 0) add('s:omer', t('tools.sd_note_omer', { n: ctx.omer }));
    if (f.rc) add('g:roch-hodech', 'C\'est Roch \'Hodesh : Hallel, Moussaf, Barkhi nafchi…');
    if (f.ch) add('g:hol-hamoed', 'Hallel et Moussaf');
    const fastIds = { guedalia: 'jeune-guedalia', tevet10: 'jeune-tevet', esther: 'jeune-esther', tamouz17: 'jeune-tamouz' };
    if (ctx.fast && fastIds[ctx.fast]) add('x:selihot', 'Sélihot du jeûne d\'aujourd\'hui', [fastIds[ctx.fast]]);
    if (f.hanukkah) add('x:hanouka', 'Pendant Hanouka : l\'allumage, Al hanissim, Hallel');
    else { const d = daysTo('Kislev', 25); if (d > 0 && d <= 14) add('x:hanouka', d === 1 ? 'Demain soir' : tx('Dans {n} jours', { n: d })); }
    const purimMonth = HebrewCalendarCore.leap(h.year) ? 'AdarII' : 'Adar';
    if (f.purim) { add('x:pourim', 'C\'est Pourim'); add('t:esther', 'Le texte de la Méguila, dans le Tanakh'); }
    else { const d = daysTo(purimMonth, ctx.jerusalem ? 15 : 14); if (d > 0 && d <= 14) add('x:pourim', d === 1 ? 'Demain' : tx('Dans {n} jours', { n: d })); }
    if (h.month === 'Nisan') add('x:nissan', 'Birkat haIlanot, le mois de Nissan');
    if (h.month === 'Tishri' && h.day >= 11 && h.day <= 21) add('g:souccot', h.day < 15 ? 'Ouchpizin, Léchev bassoucca, loulav' : 'La soucca et le loulav');
    if ((h.month === 'Elul' && h.day >= 15) || (h.month === 'Tishri' && h.day <= 2)) add('g:roch-hachana', h.month === 'Tishri' ? 'Chofar, Tachlikh, Avinou Malkénou' : 'Hatarat nedarim, Simanim, Chofar');
    if (h.month === 'Sivan' && h.day >= 1 && h.day <= 6) add('g:tikoun-chavouot', h.day >= 5 ? 'La nuit de Chavouot' : 'Pour la nuit de Chavouot');
    if (f.shavuot) add('g:azharot', 'Lues à Chavouot (usage séfarade)');
    if (h.month === 'Nisan' && h.day >= 1 && h.day <= (ctx.israel ? 15 : 16)) add('g:haggada', h.day >= 14 ? 'Pour le Séder' : 'Pour préparer le Séder');
    if (h.month === 'Elul' || (h.month === 'Tishri' && h.day <= 10)) add('s:selihot-generales', 'De Roch \'Hodesh Elloul à Yom Kippour');
    if (f.tishaBav) add('t:eikha', 'Lue le soir de Ticha BéAv, dans le Tanakh');
    // Les trois fêtes : pendant la fête, ou dans les quinze jours qui la précèdent
    const next = (month, day, year) => CalendarYearCore.hebrewToFixed(year === undefined ? h.year : year, month, day) - ctx.fixed;
    const toTishri = h.month === 'Elul' ? next('Tishri', 15, h.year + 1) : next('Tishri', 15);
    const festival = f.pesach ? 'Pessah' : f.sukkot || f.shemini ? 'Souccot' : f.shavuot ? 'Chavouot' : '';
    const upcoming = [['Pessah', next('Nisan', 15)], ['Chavouot', next('Sivan', 6)], ['Souccot', toTishri]].filter(x => x[1] > 0 && x[1] <= 15)[0];
    // La veille au soir et le soir d'une fête : son Kiddouch, directement.
    const feast = sdKiddouchNight();
    if (feast && feast.fixed - 1 === civil) add('g:regalim', tx('Kiddouch de ce soir'), ['regalim-kiddouch']);
    if (festival) add('g:regalim', tx('Amida, Moussaf et mizmorim : {festival}', { festival: sdT(festival) }));
    else if (upcoming) add('g:regalim', tx(upcoming[1] === 1 ? '{festival} : demain' : '{festival} : dans {n} jours', { festival: sdT(upcoming[0]), n: upcoming[1] }));
    const lev = sdPlace ? zmLevanaInfo(sdPlace, ZmanimCore.civilDateOf(sdPlace.tz, Clock.now()), h, zmStoredOpts()) : null;
    if (lev) add('s:birkat-halevana', lev);
    return out;
}

// --- Les feuilles (sommaire, affichage, rayons, raccourcis) ----------------------------------------------------------------------------------
// Ferme une fiche en la faisant descendre (`animate`), ou tout de suite (changement d'écran, fiche remplacée).
function sdCloseSheet(animate) {
    const scrim = sdSheetEl;
    if (!scrim) return;
    sdSheetEl = null;
    if (!animate || !scrim.isConnected) { scrim.remove(); return; }
    scrim.classList.remove('is-entering');
    scrim.classList.add('is-closing');
    const done = () => scrim.remove();
    scrim.addEventListener('animationend', (e) => { if (e.target === scrim) done(); });
    setTimeout(done, 400);
}

// `host` : l'écran qui porte la feuille (le Siddour par défaut ; aussi les Téhilim du jour).
function sdSheet(title, build, host) {
    sdLookupClose();
    // Une feuille déjà ouverte (un autre jour de Hanouka, un autre onglet…) change de contenu sur place : pas de nouvelle montée.
    const renew = !!sdSheetEl && sdSheetEl.isConnected && !sdSheetEl.classList.contains('is-closing');
    sdCloseSheet();
    const scrim = sdEl('div', 'sd-scrim');
    scrim.onclick = (e) => { if (e.target === scrim) sdCloseSheet(true); };
    if (!renew) {
        scrim.classList.add('is-entering');
        scrim.addEventListener('animationend', (e) => { if (e.target === scrim) scrim.classList.remove('is-entering'); });
    }
    const sheet = sdEl('div', 'sd-sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', sdT(title));
    const head = sdEl('div', 'sd-sheet-head');
    head.appendChild(sdEl('h3', 'sd-sheet-title', title));
    const close = sdEl('button', 'sd-sheet-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', tx('Fermer'));
    close.onclick = () => sdCloseSheet(true);
    head.appendChild(close);
    sheet.appendChild(head);
    const content = sdEl('div', 'sd-sheet-body');
    build(content);
    sheet.appendChild(content);
    scrim.appendChild(sheet);
    (host || toolEl('screen-tool-siddur')).appendChild(scrim);
    sdSheetEl = scrim;
    close.focus();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sdSheetEl) sdCloseSheet(true); });

// Une ligne de liste (mot hébreu, titre, explication) ; `onclick` ouvre.
function sdRowButton(info, onclick, extra) {
    const b = sdEl('button', 'home-row');
    b.type = 'button';
    const he = sdEl('span', 'he', sdTitleNiqqud(info.he));
    he.lang = 'he'; he.dir = 'rtl';
    const text = sdEl('span');
    text.appendChild(sdEl('span', 'fr', info.title));
    if (info.desc) text.appendChild(sdEl('span', 'desc', info.desc));
    b.appendChild(he);
    b.appendChild(text);
    b.appendChild(sdEl('span', 'chev', extra || '›'));
    b.onclick = onclick;
    return b;
}

function sdOpenRow(info) {
    sdCloseSheet();
    if (info.recueil) { sdOpenZemirot(); return; }
    if (info.tanakh) { toolReturns.tanakh = 'screen-tool-siddur'; tanakhOpenAt(info.tanakh, 0, 'both'); return; }
    sdOpen(info.ids, info.title, null, info.rayonCtx);
}

function sdOpenRayon(rayon) {
    if (rayon.soon) {
        sdSheet(rayon.fr, (body) => { body.appendChild(sdEl('p', 'sd-soon', rayon.soon)); });
        return;
    }
    sdSheet(rayon.fr, (body) => {
        const list = sdEl('div', 'home-rows');
        const sib = sdRayonCtx(rayon);
        rayon.rows.forEach(row => { const info = sdRowInfo(row); if (info) { info.rayonCtx = sib; list.appendChild(sdRowButton(info, () => sdOpenRow(info))); } });
        body.appendChild(list);
    });
}

// --- Le recueil des zemirot : quatre onglets (vendredi soir, samedi matin, samedi après-midi, samedi soir) ---------------------------------------
const SD_MOMENTS = [['soir', 'Vendredi soir'], ['matin', 'Samedi matin'], ['apres-midi', 'Samedi après-midi'], ['motsei', 'Samedi soir']];

// L'onglet du moment : le vendredi soir, le samedi matin, l'après-midi, ou le samedi soir ; sinon le vendredi soir.
function sdDefaultMoment() {
    if (sdPlace && sdCtx) {
        if (sdCtx.weekday === 0 && sdCivilFixed() === sdCtx.fixed - 1) return 'motsei';
        const s = sdCurrentService();
        if (s && s.shabbat) return s.base === 'chacharit' ? 'matin' : s.base === 'minha' ? 'apres-midi' : 'soir';
    }
    return 'soir';
}

// `current` : l'identifiant du chant en cours de lecture (mis en valeur), s'il y en a un.
function sdOpenZemirot(tab, current) {
    const group = sdIndex.groups.filter(g => g.id === 'zemirot-chabbat')[0];
    if (!group) return;
    let active = tab || sdDefaultMoment();
    sdSheet('Recueil des zemirot de Chabbat', (body) => {
        const draw = () => {
            toolClear(body);
            const seg = sdEl('div', 'zm-seg sd-tabs');
            seg.setAttribute('role', 'tablist');
            seg.setAttribute('aria-label', tx('Moment du chant'));
            SD_MOMENTS.forEach(([id, label]) => {
                const n = group.sections.filter(s => (s.tab || 'soir') === id).length;
                const b = sdEl('button', 'zm-seg-btn' + (id === active ? ' is-on' : ''), label);
                b.type = 'button';
                b.id = 'sd-moment-' + id;
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', id === active ? 'true' : 'false');
                b.setAttribute('aria-label', tx('{label} : {n} chants', { label: sdT(label), n: n }));
                b.onclick = () => { active = id; draw(); };
                seg.appendChild(b);
            });
            body.appendChild(seg);
            const list = sdEl('div', 'home-rows');
            group.sections.filter(s => (s.tab || 'soir') === active).forEach(s => {
                const b = sdRowButton({ he: sdShortHe(s.he), title: s.fr, desc: s.id === current ? 'En cours de lecture' : '' }, () => { sdCloseSheet(); sdOpen([s.id], s.fr); });
                if (s.id === current) b.setAttribute('aria-current', 'true');
                list.appendChild(b);
            });
            body.appendChild(list);
        };
        draw();
    });
}

// Depuis « Mes raccourcis » (l'étoile, js/app/shortcuts.js) : le Siddour s'ouvre directement sur le choix des prières épinglées (« Prières épinglées »,
// le même nom des deux côtés).
let sdPinsOnOpen = false;
function sdOpenPinsOnOpen() { sdPinsOnOpen = true; }

function sdOpenPins() {
    const draw = (body) => {
        toolClear(body);
        body.appendChild(sdEl('p', 'sd-sheet-note', tx('Choisissez jusqu\'à {n} textes à retrouver en un toucher sur l\'accueil du Siddour, et sous l\'étoile (Mes raccourcis).', { n: SD_MAX_PINS })));
        const pins = sdLoadPins();
        SD_RAYONS.filter(r => r.rows).forEach(r => {
            body.appendChild(sdEl('h4', 'sd-sheet-sub', r.fr));
            const list = sdEl('div', 'home-rows');
            r.rows.forEach(row => {
                const info = sdRowInfo(row);
                if (!info) return;
                const on = pins.indexOf(info.key) !== -1;
                const b = sdRowButton(info, () => {
                    const now = sdLoadPins();
                    const i = now.indexOf(info.key);
                    if (i !== -1) now.splice(i, 1);
                    else if (now.length < SD_MAX_PINS) now.push(info.key);
                    else { showToast(tx('Vous pouvez épingler {n} textes au plus.', { n: SD_MAX_PINS })); return; }
                    sdSavePins(now);
                    draw(body);
                    sdRefreshPinsOnHome();
                }, on ? '✓' : '');
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
                list.appendChild(b);
            });
            body.appendChild(list);
        });
    };
    sdSheet('Prières épinglées', draw);
}

// L'accueil derrière la feuille se met à jour (sans toucher à la position).
function sdRefreshPinsOnHome() {
    if (sdView.mode !== 'home') return;
    const top = toolEl('screen-tool-siddur').scrollTop;
    const sheet = sdSheetEl;
    sdRender();
    if (sheet) toolEl('screen-tool-siddur').appendChild(sheet);
    toolEl('screen-tool-siddur').scrollTop = top;
}

// Le titre de l'écran et la note sur le texte suivent le rite choisi dans les Réglages (séfarade, ashkénaze ou 'Habad).
function sdTitleText() { const r = sdRite(); return t('tools.sd_title_' + (r === 'ashkenaze' || r === 'habad' ? r : 'sefarade')); }
function sdSourceText() {
    const r = sdRite();
    if (r === 'ashkenaze' || r === 'habad') return t('tools.sd_source_' + r);
    return t('tools.sd_source', { edition: sdIndex ? sdIndex.edition : '' });
}

function sdOpenInfo() {
    sdSheet('À propos de ce siddour', (body) => {
        body.appendChild(sdEl('p', 'sd-info', t('tools.sd_intro')));
        body.appendChild(sdEl('p', 'sd-info', sdSourceText()));
        body.appendChild(sdEl('p', 'sd-info', t('tools.sd_disclaimer')));
    });
}

// --- Entrée de l'écran ---------------------------------------------------------------------------------------------------------------------
function toolSiddurInit() {
    sdDirectBack = false;
    sdLoadPrefs();
    sdCloseSheet();
    sdView = { mode: 'home', ids: [], title: '' };
    const body = toolEl('tool-siddur-body');
    toolClear(body);
    body.appendChild(sdEl('p', 'tool-small', t('tools.sd_loading')));
    sdBindScroll();
    sdLoadIndex().then(() => {
        const target = sdTakePending();
        if (target) sdView = { mode: 'reader', ids: target.ids, title: target.title, trim: target.trim || {}, rayon: target.rayon || null };
        sdRender();
        if (sdPinsOnOpen && !target) sdOpenPins();
        sdPinsOnOpen = false;
        setTimeout(sdPrecache, 1500);
    }).catch(() => {
        toolClear(body);
        body.appendChild(sdEl('p', 'tool-msg', t('tools.sd_load_failed')));
    });
}

// Les occasions du jour (Roch 'Hodech, Hanouka, Pourim, 'Hol haMoed ; jamais Chabbat ni jour de fête), et leur nom en français et en hébreu.
function sdOccasions(base) { return SiddurCore.occasionsOf(sdComputeContext(), base); }
function sdOccasionNames(occ) { return occ.map(o => t('tools.sd_occ_' + o)); }

// Le nom d'un office un jour d'occasion, sur plusieurs lignes : « Chaharit de » puis le nom de la fête (et, si deux se rencontrent, « et Hanouka »), en français comme en hébreu.
function sdOccasionLines(base, occ, shabbat) {
    // « 'Hol haMoed Souccot » est trop long pour tenir à côté de l'hébreu : il passe sur deux lignes (« 'Hol haMoed » puis « Souccot »).
    const split = (name, head) => (name.indexOf(head + ' ') === 0 ? [head, name.slice(head.length + 1)] : [name]);
    const fr = [], he = [];
    occ.forEach((o, i) => {
        const f = split(t('tools.sd_occ_' + o), "'Hol haMoed"), h = split(SiddurCore.OCC_HE[o], 'חול המועד');
        if (i) { f[0] = t('tools.sd_occ_and') + ' ' + f[0]; h[0] = 'ו' + h[0]; }
        fr.push.apply(fr, f); he.push.apply(he, h);
    });
    // Un Chabbat d'occasion : « Chaharit de » / « Chabbat » / le nom de la fête.
    if (shabbat) { fr.unshift(t('tools.sd_shabbat')); he.unshift('שבת'); }
    return { fr: sdOfLines(base, fr), he: [SD_HE_PRAYER[base] + ' של'].concat(he) };
}

// Un office tel qu'on le lit aujourd'hui : { ids, title, trim }. Un jour d'occasion, le titre le dit (« Chaharit de Roch 'Hodech ») et l'office est composé dans l'ordre du livre
// (SiddurCore.officeFor), pour que « Commencer » suffise.
function sdOffice(groupId) {
    const office = sdOfficeWhole(groupId);
    if (office && sdRite() === 'sefarade') office.ids = SiddurCore.splitMinhaTorah(office.ids);
    return office;
}
function sdOfficeWhole(groupId) {
    // Yom Tov : « yt-chacharit », « yt-moussaf », « yt-minha », « yt-arvit » (SiddurCore.yomTovOffice).
    const yt = /^yt-(chacharit|moussaf|minha|arvit)$/.exec(groupId);
    if (yt) {
        const ctx = sdYtContext(yt[1] === 'moussaf' ? 'chacharit' : yt[1]);
        const all = [];
        sdIndex.groups.forEach(x => x.sections.forEach(sec => all.push(sec.id)));
        const o = ctx ? SiddurCore.yomTovOffice(yt[1], ctx, id => all.indexOf(id) >= 0) : null;
        if (!o) return null;
        if (yt[1] === 'chacharit') o.ids = SiddurCore.reveilIds(sdIndex.groups).filter(id => o.ids.indexOf(id) < 0).concat(o.ids);     // le Chaharit d'une fête s'ouvre aussi sur « Au réveil »
        const label = yt[1] === 'moussaf' ? 'Moussaf' : t('tools.sd_p_' + yt[1]);
        return { ids: o.ids, title: sdOf(sdT(label), SiddurCore.yomTovName(ctx).fr), trim: o.trim };
    }
    const g = sdIndex.groups.filter(x => x.id === groupId)[0];
    if (!g) return null;
    const ids = g.sections.map(s => s.id);
    let title = sdCleanTitle(g.fr);
    const all = [];
    sdIndex.groups.forEach(x => x.sections.forEach(sec => all.push(sec.id)));
    // Chabbat (Chaharit, Moussaf, Minha, Arvit du vendredi soir) : ceux du Chabbat dont il s'agit (le prochain, si on n'y est pas), avec le nom de l'occasion s'il y en a une.
    if (/^chabbat-(chacharit|moussaf|minha|arvit)$/.test(groupId)) {
        const so = SiddurCore.shabbatOccasionsOf(sdShabbatContext(sdComputeContext()));
        if (!so.length) return { ids: ids, title: title, trim: {} };
        const o = SiddurCore.officeFor(groupId, ids, so, all);
        return { ids: o.ids, title: sdT(title) + ' (' + sdOccasionNames(so).join(' ' + t('tools.sd_occ_and') + ' ') + ')', trim: o.trim };
    }
    if (SD_PRAYERS.indexOf(groupId) < 0) return { ids: ids, title: title, trim: {} };
    const occ = sdOccasions(groupId);
    const qoli = list => SiddurCore.withChemaQoli(groupId, list, sdCtx, { rite: sdRite() });
    if (!occ.length) return { ids: qoli(ids), title: title, trim: {} };
    title = sdOf(sdT(title), sdOccasionNames(occ).join(' ' + t('tools.sd_occ_and') + ' '));
    const friday = HebrewCalendarCore.weekdayOf(sdCtx.fixed) === 5;     // le vendredi de Hanouka : l'allumage, avant Chabbat
    const o = SiddurCore.officeFor(groupId, ids, occ, all, { friday: friday, rite: sdRite() });
    return { ids: qoli(o.ids), title: title, trim: o.trim };
}

// L'ouverture en attente, résolue en { ids, title } (une prière entière, ou des sections données).
function sdTakePending() {
    const p = sdPending;
    sdPending = null;
    if (!p) return null;
    if (p.ids) return { ids: p.ids, title: p.title, trim: p.trim || {}, rayon: p.rayon || null };
    return sdOffice(p.group);
}

// Le titre hébreu d'une lecture gardée ({ ids, title }) : celui de la ligne de rayon qui ouvre les mêmes sections, sinon celui de la section seule.
// '' pour un assemblage qui n'a pas de ligne (les textes d'une fête réunis depuis son outil).
function sdReadingHe(reading) {
    const key = reading.ids.join();
    const rows = sdAllRows().filter(r => r.ids.join() === key);
    const row = rows.filter(r => r.title === reading.title)[0] || rows[0];
    if (row) return row.he;
    const only = reading.ids.length === 1 && sdFindSection(reading.ids[0]);
    return only ? sdShortHe(only.section.he) : '';
}
// Depuis l'accueil : ouvre le siddour directement sur une prière (chacharit, minha, arvit), ou sur des sections.
// `from` : comme pour openSiddurSections, l'écran auquel le retour de la lecture ramène directement.
function openSiddurPrayer(groupId, from) {
    sdPending = { group: groupId };
    openTool('siddur', from || 'screen-main');
    if (from) sdDirectBack = true;
}
// `from` : l'écran à retrouver au retour (l'accueil par défaut). Donné, le retour de la lecture y ramène directement, sans passer par l'accueil du siddour.
function openSiddurSections(ids, title, trim, rayon, from) {
    sdPending = { ids: ids, title: title, trim: trim || {}, rayon: rayon || null };
    openTool('siddur', from || 'screen-main');
    if (from) sdDirectBack = true;    // après l'ouverture : toolSiddurInit remet ce drapeau à zéro
}

// La dernière lecture, gardée sur l'appareil : { ids, title } ou null.
function sdLastRead() {
    try {
        const v = JSON.parse(localStorage.getItem(SD_LAST_KEY) || 'null');
        return v && Array.isArray(v.ids) && v.ids.length && typeof v.title === 'string' ? v : null;
    } catch (e) { return null; }
}

// Les notes du jour affichées en pastilles (Machiv haRouah, Avec Tahanoun…), sans Chabbat ni fête (dits à part).
// `base` : l'office en cours ('arvit'…). Tahanoun ne se dit pas à Arvit : ni « Avec Tahanoun » ni « Tahanoun le matin » n'y ont leur place.
// Les mentions de saison (Machiv haRouah / Morid hatal, Barekh alénou) ne sont pas affichées : elles ne changent que deux fois par an et le texte de la prière les porte déjà.
const SD_SEASON_NOTES = ['machiv', 'morid', 'tal', 'noTal'];
function sdDayNoteLabels(ctx, base) {
    const noTachanun = base === 'arvit' ? id => !/^(noT|t)achanun/.test(id) : () => true;
    // Minha : « Tahanoun le matin » devient « Sans Tahanoun » (le vendredi, la veille de Roch 'Hodech, de fête…, Minha n'a pas de Tahanoun).
    const dayNote = id => base === 'minha' && id === 'tachanunMorning' ? 'noTachanun' : id;
    // Roch 'Hodech et Hanouka : le Hallel et le Moussaf ne se disent qu'à Chaharit ; à Minha et Arvit, seulement Yaalé véyavo, Al hanissim.
    const short = !!base && base !== 'chacharit';
    const noteKey = id => (short && (id === 'rc' || id === 'hanukkah') ? 'tools.sd_note_' + id + '_short' : 'tools.sd_note_' + id);
    // Yom Tov : Yaalé véyavo à chaque office ; le Hallel et le Moussaf à Chaharit seulement.
    const fete = SiddurCore.yomTovFestival(ctx) ? [t(short ? 'tools.sd_note_yt_short' : 'tools.sd_note_yt')] : [];
    // Le 9 Av, le titre de l'office le dit déjà (« Chaharit de Ticha BéAv », sdCurrentService) : pas d'étiquette en plus.
    const titled = id => !(id === 'tishaBav' && !ctx.flags.shabbat);
    // Pas de téfilin le Chabbat, à Yom Tov ni à 'Hol haMoed : pastille à Chaharit et à Minha (jamais à Arvit : on n'en met pas la nuit, elle y serait du bruit).
    // Choix de Ruben : « Sans téfilin » est affiché à tout le monde, y compris à 'Hol haMoed, bien que l'usage des séfarades diffère (ils en mettent souvent). **À relire par un rav.**
    // Le 9 Av : pas de téfilin le matin, on les met à Minha (« Téfilin à Minha » à Chaharit, « Avec téfilin » à Minha).
    // Le profil « Femme » ne voit pas ces pastilles : elle ne met pas de téfilin (même test que home.js ; sans profil choisi, elles restent affichées).
    const woman = typeof profileGender === 'function' && profileGender() === 'f';
    const f = ctx.flags;
    const morningOrAfternoon = base === 'chacharit' || base === 'minha';
    const tefillinKey = f.tishaBav && !f.shabbat ? (base === 'chacharit' ? 'tefillinMinha' : base === 'minha' ? 'withTefillin' : null)
        : morningOrAfternoon && (f.shabbat || f.yomTov || f.ch) ? 'noTefillin' : null;
    const tefillin = tefillinKey && !woman ? [t('tools.sd_note_' + tefillinKey)] : [];
    return fete.concat(tefillin, SiddurCore.notesFor(ctx).filter(id => id !== 'shabbat' && id !== 'yomTov' && SD_SEASON_NOTES.indexOf(id) < 0 && noTachanun(id) && titled(id))
        .map(dayNote).map(id => id === 'omer' ? t('tools.sd_note_omer', { n: ctx.omer }) : t(noteKey(id))));
}

// --- Le Tikoun 'Hatsot guidé -------------------------------------------------------------------------------------------------------------------
// La nuit (js/hatsotCore.js) : son contexte, ce qui s'y dit ({ rahel, lea, why }), ses heures, et si c'est l'heure.
let sdHatsotView = null;     // la nuit du Tikoun 'Hatsot ouvert, ou null
const SD_HATSOT_PART = /^(leshem-yihoud|tikoun-rahel|tikoun-lea)$/;
function sdHatsot() {
    const place = sdReadPlace(), now = Clock.now(), d = new Date(now);
    const n = HatsotCore.night(place, now, zmStoredOpts(), { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours() });
    const israel = profileIsrael(place);
    const ctx = sdApplyCircumstances(SiddurCore.contextFor(n.fixed, israel, sdCtxOpts()));
    // l'instant où l'on dirait le Tikoun : maintenant si c'est l'heure, sinon le milieu de la nuit (sans lieu : minuit et demi à la montre)
    const at = n.start !== null ? Math.max(now, n.start) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + (d.getHours() < 6 ? 0 : 1), 0, 30).getTime();
    const p = HatsotCore.plan({ ctx, at, personal: !!(sdPrefs.house || sdPrefs.noTah) });
    let afternoon = false;
    if (place) {
        const c = ZmanimCore.civilDateOf(place.tz, now);
        const day = SiddurCore.contextFor(CalendarYearCore.gregorianToFixed(c.year, c.month, c.day), israel, sdCtxOpts());
        afternoon = HatsotCore.afternoon(day, ZmanimCore.zmanim(place, c.year, c.month, c.day, zmStoredOpts()), now);
    }
    return { ctx, place, start: n.start, end: n.end, now: n.now, rahel: p.rahel, lea: p.lea, why: p.why, afternoon };
}
function sdHatsotName(hz) { return t('tools.sd_hz_' + (hz.rahel && hz.lea ? 'both' : hz.rahel ? 'rahel' : hz.lea ? 'lea' : 'none')); }
// À proposer maintenant (« En ce moment », accueil) : de 'Hatsot laïla à l'aube, les nuits où il se dit ; pas au profil « Femme » (les avis diffèrent, le guide le dit).
function sdHatsotNow() {
    if (typeof profileGender === 'function' && profileGender() === 'f') return null;
    const hz = sdHatsot();
    return hz.now && (hz.rahel || hz.lea) ? hz : null;
}
// Le guide en tête de la lecture : ce qui se dit cette nuit et pourquoi, puis les heures.
function sdHatsotGuide(hz) {
    const box = sdEl('div', 'sd-hatsot');
    box.id = 'sd-hatsot';
    box.lang = UI_LANG;
    const list = uiList();
    const line = (title, sub, value) => {
        const row = uiNode('div', 'ui-row is-value');
        row.appendChild(uiRowText(title, sub));
        if (value) row.appendChild(uiNode('span', 'ui-row-value', value));
        list.appendChild(row);
    };
    if (hz.afternoon) line(t('tools.sd_hz_afternoon'), t('tools.sd_hz_afternoon_why'), t('tools.sd_hz_rahel'));
    line(t('tools.sd_hz_night'), t('tools.sd_hz_why_' + hz.why), sdHatsotName(hz));
    if (hz.rahel || hz.lea) {
        const time = ms => ZmanimCore.formatTime(ms, hz.place.tz, uiLocale());
        if (hz.start !== null && hz.end !== null) line(t('tools.sd_hz_time'), t('tools.sd_hz_time_sub'), time(hz.start) + ' – ' + time(hz.end));
        else line(t('tools.sd_hz_time'), t(hz.place ? 'tools.sd_hz_time_sub' : 'tools.sd_hz_no_place'));
    }
    box.appendChild(list);
    const foot = typeof profileGender === 'function' && profileGender() === 'f' ? 'women' : hz.rahel && hz.lea ? 'cases' : '';
    if (foot) box.appendChild(uiListFoot(t('tools.sd_hz_foot_' + foot)));
    return box;
}
// La partie qui ne se dit pas cette nuit : repliée sous son titre (le titre reste, pour la barre des parties). Rien n'est retiré du livre.
function sdHatsotFold(sec, id, hz) {
    const said = id === 'tikoun-rahel' ? hz.rahel || hz.afternoon : id === 'tikoun-lea' ? hz.lea : hz.rahel || hz.lea || hz.afternoon;
    if (said || sdPrefs.all) return;
    const fold = sdEl('details', 'sd-fold');
    const sum = sdEl('summary');
    sum.appendChild(sdEl('span', 'sd-fold-lab', t('tools.sd_hz_fold')));
    fold.appendChild(sum);
    Array.from(sec.children).forEach(k => { if (!k.classList.contains('sd-sec-head')) fold.appendChild(k); });
    sec.appendChild(fold);
}

// Le Chabbat dont on montre les variantes, quand on lit un texte de Chabbat un autre jour : seulement s'il a quelque chose de particulier, et en le nommant.
// Rien pour la Havdala et les textes du samedi soir (ses ajouts suivent le jour qui commence), ni pour les chants, qui n'ont pas de variantes.
function sdShabbatNames(c) {
    if (c.flags.yomTov) {
        const y = SiddurCore.yomTovName(c);
        return [y ? sdT(y.fr) : c.flags.roshHashana ? tx('Roch Hachana') : tx('Yom Kippour')];
    }
    const names = sdOccasionNames(SiddurCore.shabbatOccasionsOf(c));
    if (c.flags.shabbatShuva) names.push(tx('Chabbat Chouva'));
    if (c.flags.shabbatZachor) names.push(tx('Chabbat Zakhor'));
    if (c.flags.mevarchim) names.push(tx('Chabbat Mévarkhim'));
    return names.map(n => n.replace(/^(Chabbat|Shabbat) /, ''));      // « Chabbat du … » le dit déjà
}
function sdShabbatNoteText(c, id) {
    const found = sdFindSection(id);
    if (found && /^(motsei|zemirot)-chabbat$/.test(found.group.id)) return '';
    const names = sdShabbatNames(c);
    return names.length ? tx('Chabbat du {date} : {occasion}', { date: hcalGregorianText(c.fixed, { weekday: undefined }), occasion: names.join(' ' + t('tools.sd_occ_and') + ' ') }) : '';
}

function sdRender() {
    sdLookupClose();
    sdEnforceGender();
    const body = toolEl('tool-siddur-body');
    const screen = toolEl('screen-tool-siddur');
    toolClear(body);
    const title = toolEl('sd-title');
    if (title) title.textContent = sdTitleText();
    sdComputeContext();
    sdShabbatNote = '';
    // L'office d'un jour de Yom Tov (il contient des sections « regalim-… ») se lit avec le contexte du jour de fête, même quand il part de sections de Chabbat.
    // (Les sections « regalim-… » servent aussi à 'Hol haMoed : seul un jour de Yom Tov change le contexte.)
    let ytView = false;
    if (sdView.mode === 'reader' && sdView.ids.some(id => /^regalim-/.test(SiddurCore.parseRangeId(id).base))) {
        const yc = sdYtContext(sdView.ids.some(id => /^chabbat-arvit-/.test(id)) ? 'arvit' : 'chacharit');
        if (yc) { sdCtx = yc; sdDayCtx = yc; ytView = true; }
    }
    if (!ytView && sdView.mode === 'reader' && sdView.ids.length && sdIsShabbatSection(sdView.ids[0])) {
        const c = sdShabbatContext(sdCtx);
        if (c !== sdCtx) sdShabbatNote = sdShabbatNoteText(c, sdView.ids[0]);
        sdCtx = c;
    }
    // Le Tikoun 'Hatsot se lit avec le jour hébraïque de sa nuit (celle qui vient, si on l'ouvre dans la journée).
    sdHatsotView = null;
    if (sdView.mode === 'reader' && sdView.ids.length && sdView.ids.every(id => SD_HATSOT_PART.test(id))) {
        sdHatsotView = sdHatsot();
        sdCtx = sdHatsotView.ctx; sdDayCtx = sdCtx;
    }
    if (screen) screen.classList.toggle('is-reading', sdView.mode === 'reader');
    if (screen && sdView.mode !== 'reader') screen.classList.remove('sd-chrome-off');
    if (sdView.mode === 'reader') sdRenderReader(body);
    else sdRenderHome(body);
}

// Retour : de la lecture à l'accueil du siddour, puis à l'accueil de l'application (ou, depuis Bénédictions, directement à cet écran).
function sdBack() {
    sdCloseSheet();
    if (sdView.mode === 'reader' && !sdDirectBack) {
        sdView = { mode: 'home', ids: [], title: '' };
        sdRestoreTop = null;
        sdRender();
        window.scrollTo && window.scrollTo(0, 0);
        const screen = toolEl('screen-tool-siddur');
        if (screen) screen.scrollTop = 0;
        return;
    }
    sdDirectBack = false;
    toolBack('siddur');
}

// --- L'accueil du siddour ------------------------------------------------------------------------------------------------------------------------
function sdOpenGroup(groupId) {
    const o = sdOffice(groupId);
    if (o) sdOpen(o.ids, o.title, o.trim);
}

function sdArvitTime() {
    if (!sdPlace) return '';
    const d = ZmanimCore.civilDateOf(sdPlace.tz, Clock.now());
    const ms = ZmanimCore.rounded(ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, zmStoredOpts()), 'tzeit');
    return ms === null ? '' : tx('dès {time}', { time: ZmanimCore.formatTime(ms, sdPlace.tz, uiLocale()) });
}

// Minha : « dès » Minha Guédola tant qu'elle n'a pas commencé ; le soir (Arvit, après la chkia), « Demain dès » celle du lendemain.
// Entre Minha Guédola et la chkia, Minha est l'office de l'heure : pas de sous-titre ici.
function sdMinhaTime() {
    if (!sdPlace) return '';
    const now = Clock.now();
    const d = ZmanimCore.civilDateOf(sdPlace.tz, now);
    const z = ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, zmStoredOpts());
    const ms = ZmanimCore.rounded(z, 'minchaGedola'), shkia = ZmanimCore.rounded(z, 'shkia');
    if (ms !== null && now < ms) return tx('dès {time}', { time: ZmanimCore.formatTime(ms, sdPlace.tz, uiLocale()) });
    if (shkia === null || now < shkia) return '';
    const n = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
    const tm = ZmanimCore.rounded(ZmanimCore.zmanim(sdPlace, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), zmStoredOpts()), 'minchaGedola');
    return tm === null ? '' : tx('Demain dès {time}', { time: ZmanimCore.formatTime(tm, sdPlace.tz, uiLocale()) });
}

// Chaharit, quand l'heure est à Minha ou Arvit : « Demain dès » l'aube (le début de l'heure de Chaharit pour l'application, cf. sdCurrentPrayer).
// Après minuit et avant l'aube, c'est encore la même matinée : « dès » seul.
function sdChacharitTime() {
    if (!sdPlace) return '';
    const now = Clock.now();
    const d = ZmanimCore.civilDateOf(sdPlace.tz, now);
    const today = ZmanimCore.rounded(ZmanimCore.zmanim(sdPlace, d.year, d.month, d.day, zmStoredOpts()), 'alot');
    if (today !== null && now < today) return tx('dès {time}', { time: ZmanimCore.formatTime(today, sdPlace.tz, uiLocale()) });
    const n = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
    const ms = ZmanimCore.rounded(ZmanimCore.zmanim(sdPlace, n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), zmStoredOpts()), 'alot');
    return ms === null ? '' : tx('Demain dès {time}', { time: ZmanimCore.formatTime(ms, sdPlace.tz, uiLocale()) });
}

function sdRenderHome(body) {
    const ctx = sdCtx;
    const service = sdCurrentService();
    const ytService = !!(service && service.yomTov);
    // Yom Kippour : pas d'office de fête dans le livre (le message le dit) ; les trois fêtes et Roch Hachana (groupes rch-*) ont le leur.
    const special = ctx.flags.yomTov && !SiddurCore.yomTovFestival(ctx) && !(service && service.rh);

    // La carte du moment : l'office de l'heure et les variantes du jour sont déjà sur l'accueil de l'application. Ici, elle ne reste que pour ce qui demande
    // une explication ou un geste : un lieu à choisir, ou un jour de fête (avertissement, « Prières des trois fêtes »).
    const hero = sdEl('section', 'home-hero sd-now');
    hero.id = 'sd-hero';
    if (service && !special && !ytService) {
        // pas de carte : les offices sont dans la rangée ci-dessous, celui de l'heure marqué
    } else if (service) {
        hero.appendChild(sdEl('small', 'home-hero-label', sdT('À cette heure') + ' · ' + hcalHebrewText(ctx.hebrew)));
        const row = sdEl('div', 'home-hero-row');
        row.appendChild(sdEl('div', 'home-hero-name' + (service.title.length > 14 ? ' is-long' : ''), service.title));
        const he = sdEl('span', 'home-hero-he', service.he);
        he.lang = 'he'; he.dir = 'rtl';
        row.appendChild(he);
        hero.appendChild(row);
        if (special) hero.appendChild(sdEl('p', 'home-hero-text', t('tools.sd_warn_yomtov')));
        else {
            const chips = sdEl('div', 'home-chips');
            sdDayNoteLabels(ctx, service.base).forEach(label => chips.appendChild(sdEl('span', 'home-chip', label)));
            if (chips.childElementCount) hero.appendChild(chips);
        }
        if (!special) {
            const go = sdEl('button', 'home-hero-btn', 'Commencer');
            go.type = 'button';
            go.onclick = () => sdOpenGroup(service.group);
            hero.appendChild(go);
        }
    } else {
        hero.appendChild(sdEl('small', 'home-hero-label', hcalHebrewText(ctx.hebrew)));
        hero.appendChild(sdEl('div', 'home-hero-name', 'Votre lieu'));
        hero.appendChild(sdEl('p', 'home-hero-text', t('tools.sd_warn_place')));
        const go = sdEl('button', 'home-hero-btn', 'Choisir mon lieu');
        go.type = 'button';
        go.onclick = () => openTool('zmanim', 'screen-tool-siddur');
        hero.appendChild(go);
        if (special) hero.appendChild(sdEl('p', 'home-hero-text', t('tools.sd_warn_yomtov')));
    }
    if (hero.childElementCount) body.appendChild(hero);

    // Les offices de la journée (de Chabbat ou de semaine), sous le titre : Chaharit, Minha, Arvit. Celui de l'heure est marqué.
    // Roch Hachana : les offices de la fête (groupes rch-*, scripts/build_roch_hachana_offices.py) remplacent ceux de semaine.
    const rhOffices = (ctx.flags.roshHashana || (service && service.rh)) && sdIndex && ['rch-chacharit', 'rch-moussaf', 'rch-minha', 'rch-arvit'].every(id => sdIndex.groups.some(g => g.id === id));
    const offices = rhOffices
        ? [['rch-chacharit', 'Chaharit', 'שחרית'], ['rch-moussaf', 'Moussaf', 'מוסף'], ['rch-minha', 'Minha', 'מנחה'],
            // le soir du 2e jour, Arvit est celui de la sortie de la fête (avec la Havdala)
            ctx.flags.roshHashana && ctx.hebrew.day === 2 && sdIndex.groups.some(g => g.id === 'rch-sortie') ? ['rch-sortie', 'Arvit (sortie)', 'ערבית'] : ['rch-arvit', 'Arvit', 'ערבית']]
        : SiddurCore.yomTovFestival(ctx) || ytService
        ? [['yt-chacharit', 'Chaharit', 'שחרית'], ['yt-moussaf', 'Moussaf', 'מוסף'], ['yt-minha', 'Minha', 'מנחה'], ['yt-arvit', 'Arvit', 'ערבית']]
        : ctx.flags.shabbat && !special
        ? [['chabbat-chacharit', 'Chaharit', 'שחרית'], ['chabbat-moussaf', 'Moussaf', 'מוסף'], ['chabbat-minha', 'Minha', 'מנחה']]
        : SD_PRAYERS.map(g => [g, t('tools.sd_p_' + g), SD_HE_PRAYER[g]]);
    // L'office de l'heure qui n'est pas dans la liste (Arvit de Chabbat le vendredi soir, Arvit à la sortie de Chabbat) s'y ajoute.
    if (service && !special && !offices.some(o => o[0] === service.group)) offices.push([service.group, service.title, service.he]);
    const prayers = sdEl('div', 'home-tiles c' + (offices.length === 3 ? 3 : 2));
    offices.forEach(([gid, label, hebrew]) => {
        const b = sdEl('button', 'home-tile');
        b.type = 'button';
        b.id = 'sd-quick-' + gid;
        if (service && !special && gid === service.group) { b.classList.add('is-now'); b.setAttribute('aria-current', 'true'); }
        const he = sdEl('span', 'he', hebrew);
        he.lang = 'he'; he.dir = 'rtl';
        b.appendChild(he);
        b.appendChild(sdEl('span', 'fr', label));
        if (b.classList.contains('is-now')) b.appendChild(sdEl('span', 'sub', 'À cette heure'));
        else if (sdPlace) {
            const when = /(^|-)arvit$|^rch-sortie$/.test(gid) ? sdArvitTime()
                : /(^|-)minha$/.test(gid) ? sdMinhaTime()
                : /(^|-)chacharit$/.test(gid) ? sdChacharitTime() : '';
            if (when) b.appendChild(sdEl('span', 'sub', when));
        }
        b.onclick = () => sdOpenGroup(gid);
        prayers.appendChild(b);
    });
    body.appendChild(prayers);

    // La recherche d'une prière par son nom (les résultats s'affichent sous le champ, l'accueil n'est pas redessiné à chaque lettre).
    body.appendChild(sdSearchBox());

    // Les raccourcis épinglés.
    body.appendChild(sdEl('h3', 'home-section-title', 'Prières épinglées'));
    const pins = sdEl('div', 'home-tiles c3');
    sdLoadPins().map(sdRowByKey).filter(Boolean).forEach(info => {
        const b = sdEl('button', 'home-tile');
        b.type = 'button';
        const he = sdEl('span', 'he sm', info.he);
        he.lang = 'he'; he.dir = 'rtl';
        b.appendChild(he);
        b.appendChild(sdEl('span', 'fr', sdT(info.title).replace(/ \(.*\)$/, '')));
        b.onclick = () => sdOpenRow(info);
        pins.appendChild(b);
    });
    const add = sdEl('button', 'home-tile sd-pin-add');
    add.type = 'button';
    add.id = 'sd-pin-add';
    add.appendChild(sdEl('span', 'he sm', '+'));
    add.appendChild(sdEl('span', 'fr', 'Épingler'));
    add.onclick = sdOpenPins;
    pins.appendChild(add);
    body.appendChild(pins);

    // Ce qui est de saison.
    const season = sdSeasonItems(ctx);
    if (season.length) {
        body.appendChild(sdEl('h3', 'home-section-title', 'En ce moment'));
        const list = sdEl('div', 'home-rows');
        season.forEach(info => list.appendChild(sdRowButton(info, () => sdOpenRow(info))));
        body.appendChild(list);
    }

    // Tout le livre, par rayons.
    body.appendChild(sdEl('h3', 'home-section-title', 'Tout le Siddour'));
    const shelves = sdEl('div', 'home-tiles c3');
    SD_RAYONS.forEach(r => {
        const b = sdEl('button', 'home-tile');
        b.type = 'button';
        b.dataset.rayon = r.id;
        const he = sdEl('span', 'he', r.he);
        he.lang = 'he'; he.dir = 'rtl';
        b.appendChild(he);
        b.appendChild(sdEl('span', 'fr', r.fr));
        if (r.soon) b.appendChild(sdEl('span', 'sub sd-soon-tag', 'à venir'));
        b.onclick = () => sdOpenRayon(r);
        shelves.appendChild(b);
    });
    body.appendChild(shelves);

    // Outils de la prière
    body.appendChild(sdEl('h3', 'home-section-title', 'Outils'));
    const tools = sdEl('div', 'home-rows');
    const ix = sdRowButton({ he: 'הפסקות', title: 'Tableau des interruptions', desc: 'Ce qu\'on peut répondre à chaque moment de la prière (rav Yits\'haq Yossef)' }, () => sdOpenInterruptions(null, false));
    ix.id = 'sd-ix-home';
    tools.appendChild(ix);
    body.appendChild(tools);

    // Source
    const foot = sdEl('section', 'sd-foot');
    foot.appendChild(sdEl('p', 'tool-small', sdSourceText()));
    foot.appendChild(sdEl('p', 'tool-small sd-disclaimer', t('tools.sd_disclaimer')));
    body.appendChild(foot);
}

// --- La lecture ----------------------------------------------------------------------------------------------------------------------------------
// `trim` : { section : premier segment à ne pas montrer } (le Hallel du livre se termine par la lecture de Roch 'Hodech, qui ne convient pas à Hanouka ni à 'Hol haMoed).
function sdOpen(ids, title, trim, rayon) {
    sdView = { mode: 'reader', ids: ids, title: title, trim: trim || {}, rayon: rayon || null };
    sdRestoreTop = null;
    { const sc = toolEl('screen-tool-siddur'); if (sc) sc.classList.remove('sd-chrome-off'); }
    try { localStorage.setItem(SD_LAST_KEY, JSON.stringify({ ids: ids, title: title, trim: trim || {}, rayon: rayon || null })); } catch (e) { /* stockage indisponible */ }
    sdRender();
    const screen = toolEl('screen-tool-siddur');
    if (screen) screen.scrollTop = 0;
    window.scrollTo && window.scrollTo(0, 0);
}

// Redessine la lecture (« tout afficher », traduction) en retrouvant la place.
function sdRerender() {
    const screen = toolEl('screen-tool-siddur');
    sdRestoreTop = screen ? screen.scrollTop : 0;
    sdRender();
}

let sdScrollBound = false;
let sdScrollQueued = false;
function sdBindScroll() {
    if (sdScrollBound) return;
    const screen = toolEl('screen-tool-siddur');
    if (!screen) return;
    screen.addEventListener('scroll', () => {
        if (sdScrollQueued) return;
        sdScrollQueued = true;
        requestAnimationFrame(() => { sdScrollQueued = false; sdUpdateReadBar(); });
    }, { passive: true });
    sdScrollBound = true;
    sdBindDoubleTap(screen);
}

// Double-tap sur le texte : les barres du haut (retour, titre, parties) se retirent ou reviennent avec un court glissement.
let sdLastTap = { t: 0, x: 0, y: 0 };
function sdToggleChrome() {
    const screen = toolEl('screen-tool-siddur');
    if (screen && sdView.mode === 'reader') screen.classList.toggle('sd-chrome-off');
}
function sdBindDoubleTap(screen) {
    screen.addEventListener('pointerup', (e) => {
        if (sdView.mode !== 'reader' || e.pointerType === 'mouse') return;
        if (e.target.closest && e.target.closest('button, a, input, select, textarea, .sd-readbar, .sd-fab, .sd-scrim')) return;
        const now = Date.now();
        if (now - sdLastTap.t < 320 && Math.abs(e.clientX - sdLastTap.x) < 30 && Math.abs(e.clientY - sdLastTap.y) < 30) {
            sdLastTap.t = 0;
            sdToggleChrome();
        } else sdLastTap = { t: now, x: e.clientX, y: e.clientY };
    }, { passive: true });
    screen.addEventListener('dblclick', (e) => {
        if (sdView.mode !== 'reader') return;
        if (e.target.closest && e.target.closest('button, a, input, select, textarea, .sd-readbar, .sd-fab, .sd-scrim')) return;
        sdToggleChrome();
    });
}

function sdShortHe(he) { return sdTitleNiqqud(String(he).split('›').pop().trim()); }

// La barre du lecteur : le texte en cours (titre et rang dans la prière) et le filet de progression.
function sdUpdateReadBar() {
    if (sdView.mode !== 'reader') return;
    const screen = toolEl('screen-tool-siddur');
    const bar = toolEl('sd-readbar');
    if (!screen || !bar) return;
    const max = screen.scrollHeight - screen.clientHeight;
    const fill = bar.querySelector('.sd-read-prog i');
    if (fill) fill.style.width = (max > 0 ? Math.min(100, Math.max(0, screen.scrollTop / max * 100)) : 0) + '%';
    const boxes = Array.prototype.slice.call(screen.querySelectorAll('.sd-section-box'));
    if (!boxes.length) return;
    const limit = bar.getBoundingClientRect().bottom + 8;
    let cur = boxes[0];
    boxes.forEach(b => { if (b.getBoundingClientRect().top <= limit) cur = b; });
    const id = sdTabOf(cur.id.replace('sd-sec-', ''));       // une section sans onglet (Tahanoun non dit) compte pour la partie qui la précède
    if (sdView.ids.length > 1) { const nav = toolEl('sd-parts'); if (nav && nav.dataset.cur !== id) { nav.dataset.cur = id; sdShowPart(nav, id); } }
    const found = sdFindSection(id);
    const name = toolEl('sd-read-name'), sub = toolEl('sd-read-sub');
    if (!found || !name || !sub) return;
    const outline = sdOutline();
    if (outline) {
        // la partie du texte qu'on lit : son nom, et son rang
        let at = 0;
        outline.forEach((p, k) => { const h = document.getElementById('sd-out-' + p.at); if (h && h.getBoundingClientRect().top <= limit + 8) at = k; });
        name.textContent = sdT(outline[at].fr);
        sub.textContent = sdT(sdCleanTitle(found.section.fr)).replace(/\s*\([^)]*\)\s*$/, '') + ' · ' + sdRank(at + 1, outline.length);
        const nav = toolEl('sd-parts'), cur = String(outline[at].at);
        if (nav && nav.dataset.cur !== cur) { nav.dataset.cur = cur; sdShowPart(nav, cur); }
        return;
    }
    name.textContent = sdT(found.section.fr);
    if (sdView.ids.length > 1) sub.textContent = sdT(sdView.title) + ' · ' + sdRank(sdTabIds().indexOf(id) + 1, sdTabIds().length);
    else {
        const list = sdSingleParts(found);
        sub.textContent = sdT(sdInRayon(found) ? sdView.rayon.title : sdCleanTitle(found.group.fr)) + (list.length > 1 ? ' · ' + sdRank(list.findIndex(s => s.id === id) + 1, list.length) : '');
    }
}

// --- Barre des parties (refonte, étape 4) ---------------------------------------------------------------------------------------------
// Sous le titre du lecteur, les parties de l'office (Pethi'hat Eliyahou… Amida… Alénou), comme les onglets des applis de siddour : celle qu'on
// lit est soulignée et reste visible (la barre défile avec la lecture). En lecture d'un trait, toucher une partie y saute ; en lecture d'une
// seule partie, toucher en ouvre une autre.
function sdShortName(fr) { return String(fr).replace(/\s*\([^)]*\)\s*$/, '').trim(); }
// Les parties d'une section lue seule : celles du rayon d'où l'on vient (« Vie » : 4), sinon tout son groupe du livre.
function sdSingleParts(found) {
    return SiddurCore.partsFor(found.section.id, sdView.rayon && sdView.rayon.ids, found.group.sections, sid => { const f = sdFindSection(sid); return f ? { fr: f.section.fr, he: f.section.he } : null; });
}
function sdInRayon(found) { return !!(sdView.rayon && sdView.rayon.ids.indexOf(found.section.id) !== -1 && sdView.rayon.ids.length > 1); }
// Un long texte lu seul (Séli'hot séfarades) : ses parties, d'après les titres posés dans le texte (js/siddurOutlineData.js) ; null pour les autres.
let sdOutlineOpen = null;
function sdOutline() {
    return sdView.ids.length === 1 && sdOutlineOpen && sdOutlineOpen.id === sdView.ids[0] && sdOutlineOpen.parts.length ? sdOutlineOpen.parts : null;
}
function sdOutlineGo(at) {
    const target = document.getElementById('sd-out-' + at);
    if (target) target.scrollIntoView({ block: 'start' });
}
function sdPartsList() {
    if (!sdIndex) return null;
    if (sdOutline()) return sdOutline().map(p => ({ id: String(p.at), fr: p.fr }));
    if (sdView.ids.length === 1 && SiddurOutline.has(sdView.ids[0])) return null;      // pas encore chargé
    if (sdView.ids.length > 1) return sdTabIds().map(id => { const f = sdFindSection(id); return { id, fr: f ? f.section.fr : id }; });
    const found = sdFindSection(sdView.ids[0]);
    if (!found || found.group.id === 'zemirot-chabbat') return null;
    const list = sdSingleParts(found);
    return list.length < 2 ? null : list.map(s => ({ id: s.id, fr: s.fr }));
}
function sdPartsNav() {
    const list = sdPartsList();
    if (!list) return null;
    const nav = sdEl('nav', 'sd-parts');
    nav.id = 'sd-parts';
    nav.setAttribute('aria-label', tx('Parties de l\'office'));
    const outline = !!sdOutline();
    const multi = outline || sdView.ids.length > 1;
    if (outline) nav.setAttribute('aria-label', tx('Parties du texte'));
    list.forEach(it => {
        const b = sdEl('button', 'sd-part', sdShortName(sdT(it.fr)));
        b.type = 'button';
        b.dataset.id = it.id;
        if (!multi && it.id === sdView.ids[0]) b.setAttribute('aria-current', 'true');
        b.onclick = () => {
            if (outline) sdOutlineGo(it.id);
            else if (multi) { const target = document.getElementById('sd-sec-' + it.id); if (target) target.scrollIntoView({ block: 'start' }); }
            else if (it.id !== sdView.ids[0]) sdOpen([it.id], it.fr, null, sdView.rayon);
        };
        nav.appendChild(b);
    });
    // la partie ouverte, visible dès l'ouverture
    requestAnimationFrame(() => sdShowPart(nav, multi ? (nav.dataset.cur || list[0].id) : sdView.ids[0]));
    return nav;
}
function sdShowPart(nav, id) {
    const b = nav && nav.querySelector('.sd-part[data-id="' + id + '"]');
    if (!b) return;
    nav.querySelectorAll('.sd-part[aria-current]').forEach(o => { if (o !== b) o.removeAttribute('aria-current'); });
    b.setAttribute('aria-current', 'true');
    const left = b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
    if (Math.abs(nav.scrollLeft - left) > 4) nav.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
}

// --- Le tableau des interruptions (refonte, étape 5) -------------------------------------------------------------------------------------
// « Puis-je répondre ? » : où l'on est dans la prière (détecté depuis la lecture, ou choisi) → tout ce qu'on peut dire, en trois couleurs.
// Données : data/siddur/interruptions.json (js/interruptionsCore.js). Contenu halakhique transcrit du Maguen Avot : **à relire**.
let sdInter = null;
const SD_IX_PILL = { o: ['Oui', 'is-oui'], c: ['Avec limite', 'is-cond'], n: ['Non', 'is-non'] };
function sdLoadInter() {
    if (sdInter) return Promise.resolve(sdInter);
    return sdFetchJson(SD_DATA + 'interruptions.json').then(d => { sdInter = d; return d; });
}
// La partie lue et, dans la Amida, la bénédiction en cours (le dernier nom de bénédiction passé sous la barre).
function sdReadingPlace() {
    const screen = toolEl('screen-tool-siddur');
    const bar = toolEl('sd-readbar');
    if (!screen || !bar) return { id: sdView.ids[0], bk: null };
    const limit = bar.getBoundingClientRect().bottom + 8;
    let sec = sdView.ids[0];
    screen.querySelectorAll('.sd-section-box').forEach(b => { if (b.getBoundingClientRect().top <= limit) sec = b.id.replace('sd-sec-', ''); });
    let bk = null;
    screen.querySelectorAll('[id="sd-sec-' + sec + '"] .sd-bk').forEach(h => { if (h.getBoundingClientRect().top <= limit + 40) bk = h.dataset.bk; });
    return { id: sec, bk };
}
function sdAddInterFab(wrap) {
    if (typeof InterruptionsCore === 'undefined') return;
    const prayer = sdView.ids.some(id => { const f = sdFindSection(id); return f && ['reveil', 'chacharit', 'minha', 'arvit'].indexOf(f.group.id) !== -1; })
        || sdView.ids.some(id => InterruptionsCore.rowForPlace(id));
    if (!sdPrefs.fab || !prayer || wrap.querySelector('.sd-fab')) return;
    const fab = sdEl('button', 'sd-fab');
    fab.type = 'button';
    fab.id = 'sd-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>';   // icône fixe
    fab.appendChild(document.createTextNode(sdT('Puis-je répondre ?')));
    fab.onclick = () => { const pl = sdReadingPlace(); sdOpenInterruptions(InterruptionsCore.rowForPlace(pl.id, pl.bk), true); };
    wrap.appendChild(fab);
}
function sdIxPill(cell) {
    const p = cell ? SD_IX_PILL[cell.c] : ['Non précisé', 'is-nil'];
    return sdEl('span', 'sd-ix-pill ' + p[1], p[0]);
}
function sdOpenInterruptions(rowId, detected) {
    sdLoadInter().then(data => {
        let cur = data.rows.find(r => r.id === rowId) || null;
        let view = 'list';
        sdSheet('Puis-je répondre ?', (body) => {
            const where = sdEl('div', 'sd-ix-where');
            const lab = sdEl('label', 'sd-ix-label', 'Où en êtes-vous dans la prière ?');
            lab.setAttribute('for', 'sd-ix-row');
            where.appendChild(lab);
            const sel = sdEl('select', 'sd-ix-select');
            sel.id = 'sd-ix-row';
            if (!cur) { const o = sdEl('option', '', 'Choisir un moment…'); o.value = ''; sel.appendChild(o); }
            data.rows.forEach(r => { const o = sdEl('option', '', r.fr); o.value = r.id; if (cur && r.id === cur.id) o.selected = true; sel.appendChild(o); });
            where.appendChild(sel);
            const hint = sdEl('p', 'sd-ix-hint', cur && detected ? 'Détecté d\'après votre lecture : changez-le si besoin.' : '');
            where.appendChild(hint);
            body.appendChild(where);
            const tabs = sdEl('div', 'sd-seg-btns sd-ix-views');
            tabs.setAttribute('role', 'group');
            tabs.setAttribute('aria-label', tx('Affichage'));
            const mk = (id, label) => { const b = sdEl('button', '', label); b.type = 'button'; b.dataset.view = id; b.setAttribute('aria-pressed', view === id ? 'true' : 'false'); b.onclick = () => { view = id; draw(); }; tabs.appendChild(b); };
            mk('list', 'Ce moment');
            mk('grid', 'Tout le tableau');
            body.appendChild(tabs);
            const out = sdEl('div', 'sd-ix-out');
            out.setAttribute('aria-live', 'polite');
            body.appendChild(out);
            const note = sdEl('p', 'sd-ix-note', 'Tableau écrit par le rav Yits\'haq Yossef chalita, tel qu\'imprimé dans le siddour Maguen Avot ; transcrit pour l\'application. « Idem » : comme la case du dessus. En cas de doute, demandez à votre rabbin.');
            body.appendChild(note);
            sel.onchange = () => { cur = data.rows.find(r => r.id === sel.value) || null; hint.textContent = ''; const blank = sel.querySelector('option[value=""]'); if (blank && cur) blank.remove(); draw(); };
            function draw() {
                tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view ? 'true' : 'false'));
                toolClear(out);
                if (view === 'grid') { out.appendChild(sdIxGrid(data, cur)); return; }
                if (!cur) { out.appendChild(sdEl('p', 'sd-ix-empty', 'Choisissez le moment de la prière où vous êtes : la liste de ce que vous pouvez dire s\'affiche ici.')); return; }
                const n = InterruptionsCore.tally(cur);
                const sum = sdEl('p', 'sd-ix-sum');
                [['o', n.o + ' ' + sdT('oui')], ['c', n.c + ' ' + sdT('avec limite')], ['n', n.n + ' ' + sdT('non')]].forEach(([c, txt]) => sum.appendChild(sdEl('span', 'sd-ix-pill ' + SD_IX_PILL[c][1], txt)));
                out.appendChild(sum);
                InterruptionsCore.byGroup(data, cur).forEach(g => {
                    out.appendChild(sdEl('h4', 'sd-sheet-sub', g.group.fr));
                    const list = sdEl('div', 'sd-ix-list');
                    g.items.forEach(it => {
                        const row = sdEl('div', 'sd-ix-row');
                        row.appendChild(sdEl('span', 'sd-ix-act', it.col.fr));
                        row.appendChild(sdIxPill(it.cell));
                        const showText = it.cell ? !/^(Interdit|Obligatoire|Autorisé)$/.test(it.cell.t) || it.cell.idem : true;
                        if (showText) row.appendChild(sdEl('span', 'sd-ix-det', it.cell ? sdT(it.cell.t) + (it.cell.idem ? ' ' + tx('(« Idem » dans le livre)') : '') : 'Case vide dans le tableau'));
                        list.appendChild(row);
                    });
                    out.appendChild(list);
                });
            }
            draw();
        });
    }).catch(() => sdSheet('Puis-je répondre ?', (body) => body.appendChild(sdEl('p', 'sd-info', 'Le tableau n\'a pas pu être chargé. Vérifiez votre connexion.'))));
}
// La vue « comme dans le livre » : moments en lignes, cas en colonnes, première colonne et en-têtes fixes, cases en couleur.
function sdIxGrid(data, cur) {
    const wrap = sdEl('div', 'sd-ix-gridwrap');
    const table = sdEl('table', 'sd-ix-grid');
    const thead = sdEl('thead');
    const hr = sdEl('tr');
    hr.appendChild(sdEl('th', 'sd-ix-corner', 'Moment ↓ · Cas →'));
    data.cols.forEach(c => hr.appendChild(sdEl('th', '', c.fr)));
    thead.appendChild(hr);
    table.appendChild(thead);
    const tb = sdEl('tbody');
    data.rows.forEach(r => {
        const tr = sdEl('tr', cur && r.id === cur.id ? 'is-here' : '');
        tr.appendChild(sdEl('th', '', r.fr));
        r.cells.forEach(cell => tr.appendChild(sdEl('td', cell ? 'is-' + cell.c : 'is-nil', cell ? sdT(cell.t) + (cell.idem ? ' (idem)' : '') : '—')));
        tb.appendChild(tr);
    });
    table.appendChild(tb);
    wrap.appendChild(table);
    return wrap;
}

// --- La lecture de la Torah du jour (lundi, jeudi, jours particuliers) -------------------------------------------------------------------
// Le texte vient du Tanakh de l'application (data/tanakh/<livre>.json, voyelles et cantillation) ; les montées de data/torah/weekday.json
// (js/torahReadingCore.js). Seulement les montées du jour : la lecture de toute l'année n'est pas affichée.
const SD_TORAH_BOOKS = ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'];
const SD_ALIYA_NAMES = ['כהן', 'לוי', 'ישראל', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
const SD_READING_NAMES = { rc: 'Roch \'Hodech', fast: 'Jeûne public (Vayé\'hal)', purim: 'Pourim', tishaBav: '9 Av', hanukkah: 'Hanouka', cholHamoed: '\'Hol hamoèd' };
let sdWeekday = null;
let sdParashot = null;     // data/torah/parashot.json : le nom des parachiot
let sdSpecial = null;      // data/torah/special-readings.json : les lectures des jours particuliers (Hanouka : les Nessiim, jour après jour)
let sdYomTov = null;       // data/torah/yom-tov.json : la lecture de Yom Tov (Pessah, Chavouot, Souccot, Chémini Atséret, Sim'hat Torah)
let sdShabbatHan = null;   // data/torah/shabbat-hanouka.json : la lecture du Chabbat Hanouka (paracha en sept montées, puis les Nessiim du jour)
let sdChm = null;          // data/torah/chol-hamoed.json : les lectures de 'Hol HaMoèd (Souccot, Pessah), selon le jour de la semaine et le lieu
const sdBookCache = {};
function sdLoadBook(n) {
    const id = SD_TORAH_BOOKS[n - 1];
    if (!sdBookCache[id]) sdBookCache[id] = fetch('data/tanakh/' + id + '.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete sdBookCache[id]; throw e; });
    return sdBookCache[id];
}
// `mode` : 'shabbat' (Cha'harit du Chabbat) ou 'minha' (Minha du Chabbat) ; sans lui, la lecture du jour ou la prochaine de semaine.
function sdReadingButton(mode) {
    const b = sdEl('button', 'sd-reading-btn', 'Lecture de la Torah');
    b.type = 'button';
    b.id = 'sd-reading-btn';
    b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => sdOpenReading(0, mode);
    return b;
}
// Roch 'Hodech, chez de nombreux séfarades : on s'arrête après « Kol hamé'hakim la-Adonaï » (on ne dit pas « Beit Yaakov » ni « Chir hama'alot »), on remet le
// Séfer Torah à sa place (« Yehalélou ») puis on passe au Moussaf. Le bouton fait défiler jusqu'à « Yehalélou », dans la partie suivante de l'office.
function sdSkipToTorahReturn() {
    // Le Chir chel yom de Roch 'Hodech peut être coupé en tranches (Roch 'Hodech et Hanouka) : on cherche « Yehalélou » dans toutes.
    const boxes = Array.prototype.slice.call(document.querySelectorAll('[id^="sd-sec-rh-chir-chel-yom"]'));
    if (!boxes.length) return;
    let box = boxes[0], he = null;
    for (const b of boxes) {
        const found = Array.prototype.slice.call(b.querySelectorAll('.sd-seg')).find(p => /^יהללו את שם/.test(SiddurCore.stripNiqqud(p.textContent).trim()));
        if (found) { box = b; he = found; break; }
    }
    if (!he) { box.scrollIntoView({ block: 'start' }); return; }
    let target = he.closest('.sd-segbox') || he;
    const before = target.previousElementSibling;
    if (before && before.classList.contains('sd-rub')) target = before;       // la consigne « On remet le rouleau de la Torah à sa place et on dit : »
    target.classList.add('sd-skip-target');
    target.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function sdSkipButton() {
    const b = sdEl('button', 'sd-skip-btn');
    b.type = 'button';
    b.appendChild(sdEl('span', 'sd-skip-main', 'Aller directement à la remise du Séfer Torah et au Moussaf'));
    b.appendChild(sdEl('span', 'sd-skip-sub', 'Usage de nombreuses communautés séfarades à Roch \'Hodech : on s\'arrête ici'));
    b.appendChild(sdEl('span', 'sd-skip-arrow', '\u2193'));
    b.onclick = sdSkipToTorahReturn;
    return b;
}
function sdCivilLabel(fixed) {
    const d = new Date((fixed - 719163) * 86400000);
    return d.toLocaleDateString(uiLocale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}
// Le titre d'un jour de 'Hol HaMoèd : « 'Hol HaMoèd Souccot, 2e jour » ; le 21 Tichri : Hoch'ana Rabba.
function sdChmTitle(r) {
    const festival = sdT(r.festival === 'pesach' ? 'Pessah' : 'Souccot');
    if (r.shabbat) return tx('Chabbat \'Hol HaMoèd {festival}', { festival: festival });
    if (r.festival === 'sukkot' && r.day === 21) return 'Hoch\'ana Rabba';
    const n = r.day - (r.israel ? 15 : 16);
    return tx('\'Hol HaMoèd {festival}, {day}', { festival: festival, day: sdNthDay(n) });
}
// Le titre d'un jour de Yom Tov : « Pessah, 1er jour », « Chémini Atséret », « Sim'hat Torah » ; un Chabbat, le dit.
function sdYomTovTitle(r) {
    const nth = sdNthDay;
    let name = '';
    if (r.month === 'Nisan') name = sdT('Pessah') + ', ' + nth(r.day === 15 ? 1 : r.day === 16 ? 2 : r.day === 21 ? 7 : 8);
    else if (r.month === 'Sivan') name = sdT('Chavouot') + (r.israel ? '' : ', ' + nth(r.day - 5));
    else if (r.day === 15 || r.day === 16) name = sdT('Souccot') + (r.israel ? '' : ', ' + nth(r.day - 14));
    else name = sdT(r.day === 23 ? 'Sim\'hat Torah' : r.israel ? 'Chémini Atséret et Sim\'hat Torah' : 'Chémini Atséret');
    return name + (r.shabbat ? ' (' + sdT('Chabbat') + ')' : '');
}
// Le nom d'une montée : le Chabbat, sept montées ; le maftir ; à Sim'hat Torah, la montée de « Béréchit » (Hatan Béréchit).
function sdAliyahName(r, list, k) {
    const a = list[k];
    if (a.maftir || (r.shabbat && r.kind !== 'yomTov' && k === list.length - 1)) return 'מפטיר';
    if (r.kind === 'yomTov' && a.book === 1 && list[0].book === 5) return 'חתן בראשית';
    return SD_ALIYA_NAMES[k];
}
let sdShabbatLoad = null;    // data/torah/shabbat.json : les sept montées et le maftir de chaque paracha
let sdHaftarotLoad = null;   // data/torah/haftarot.json : le motif des Chabbats particuliers (leur maftir)
// La lecture du Chabbat dont il s'agit (celui d'aujourd'hui, sinon le prochain), matin ou Minha : { fixed, reading } ou null.
function sdShabbatNext(mode, israel) {
    const fixed = sdShabbatContext(sdCtx).fixed;
    const reading = mode === 'minha' ? TorahReadingCore.minhaReading(fixed, israel) : TorahReadingCore.shabbatReading(fixed, israel, sdCtxOpts());
    if (reading.kind === 'none') return null;
    if (reading.kind === 'shabbat') {
        const g = new Date((fixed - 719163) * 86400000);
        const info = HaftarotCore.sabbathInfo(reading.parashot, sdHaftarotLoad, new Date(g.getUTCFullYear(), g.getUTCMonth(), g.getUTCDate()));
        const sb = info && sdHaftarotLoad.sabbaths[info.key];
        reading.special = BarMitsvaCore.specialKind(sb ? sb.why : '', HebrewCalendarCore.hebrewFromFixed(fixed).day, 0);
    }
    return { fixed: fixed, reading: reading };
}
// `dayOverride` : à Hanouka, le jour (1 à 8) choisi dans la bande de jours de la feuille, à la place du jour courant.
function sdOpenReading(dayOverride, mode) {
    if (typeof TorahReadingCore === 'undefined') return;
    if (typeof dayOverride !== 'number') dayOverride = 0;
    sdSheet('Lecture de la Torah', (body) => {
        body.appendChild(sdEl('p', 'tool-small', t('tools.sd_loading')));
        const load = sdWeekday && sdSpecial && sdChm && sdShabbatHan && sdYomTov ? Promise.resolve(sdWeekday) : Promise.all([sdFetchJson('data/torah/weekday.json'), sdFetchJson('data/torah/parashot.json'), sdFetchJson('data/torah/special-readings.json'), sdFetchJson('data/torah/chol-hamoed.json'), sdFetchJson('data/torah/shabbat-hanouka.json'), sdFetchJson('data/torah/yom-tov.json'), sdFetchJson('data/torah/shabbat.json'), sdFetchJson('data/torah/haftarot.json')]).then(([w, p, s, c, h, y, sh, hf]) => { sdParashot = p; sdSpecial = s; sdChm = c; sdShabbatHan = h; sdYomTov = y; sdShabbatLoad = sh; sdHaftarotLoad = hf; return (sdWeekday = w); });
        load.then(data => {
            const israel = !!(sdCtx && sdCtx.israel);
            const next = mode ? sdShabbatNext(mode, israel) : TorahReadingCore.nextReading(sdCtx.fixed, israel, sdCtxOpts());
            toolClear(body);
            if (!next) { body.appendChild(sdEl('p', 'sd-info', 'Pas de lecture de la Torah dans les jours qui viennent.')); return; }
            let r = next.reading;
            // Hanouka (hors Chabbat) : un autre jour que le jour courant ; Roch 'Hodech Tévet se lit sur le calendrier de ce jour-là.
            const hanDay = r.kind === 'hanukkah' && !r.shabbat;
            const todayDay = r.day;
            if (hanDay && dayOverride >= 1 && dayOverride <= 8 && dayOverride !== r.day) {
                const dayFixed = next.fixed - r.day + dayOverride;
                r = { kind: 'hanukkah', day: dayOverride, rc: !!SiddurCore.contextFor(dayFixed, israel, sdCtxOpts()).flags.rc };
            }
            const names = (r.parashot || (r.parasha !== undefined && r.parasha !== null ? [r.parasha] : [])).map(k => sdParashot.parashot[k]);
            const parasha = (r.kind === 'parasha' || r.kind === 'shabbatMinha' || r.shabbat) && names.length ? { fr: names.map(p => p.fr).join(' – '), he: names.map(p => p.he).join(' – ') } : null;
            const head = sdEl('div', 'sd-reading-head');
            const title = r.kind === 'parasha' || r.kind === 'shabbat' || r.kind === 'shabbatMinha' ? tx('Paracha {name}', { name: parasha ? parasha.fr : '' }) : r.kind === 'hanukkah' ? sdT(r.shabbat ? 'Chabbat Hanouka' : 'Hanouka') + ', ' + sdNthDay(r.day) + (r.day === 6 || r.rc ? ' (' + sdT('Roch \'Hodech') + ')' : '') : r.kind === 'cholHamoed' ? sdChmTitle(r) : r.kind === 'yomTov' ? sdYomTovTitle(r) : SD_READING_NAMES[r.kind];
            head.appendChild(sdEl('p', 'sd-reading-title', title));
            if (parasha) { const he = sdEl('p', 'sd-reading-he', 'פרשת ' + parasha.he); he.lang = 'he'; he.dir = 'rtl'; head.appendChild(he); }
            if (parasha && r.shabbat && r.kind !== 'shabbat') head.appendChild(sdEl('p', 'sd-reading-when', tx('Paracha {name}', { name: parasha.fr }) + '.'));
            if (mode) head.appendChild(sdEl('p', 'sd-reading-when', tx(mode === 'minha' ? 'Minha du {date}.' : 'Chabbat matin, {date}.', { date: next.fixed === sdCtx.fixed && mode === 'minha' ? sdT('Chabbat') : sdCivilLabel(next.fixed) })));
            else if (next.fixed !== sdCtx.fixed) head.appendChild(sdEl('p', 'sd-reading-when', tx('Pas de lecture aujourd\'hui. Prochaine lecture : {date}.', { date: sdCivilLabel(next.fixed) })));
            else if (hanDay && r.day !== todayDay) head.appendChild(sdEl('p', 'sd-reading-when', tx('Ce n\'est pas la lecture d\'aujourd\'hui ({day}).', { day: sdNthDay(todayDay) })));
            body.appendChild(head);
            if (hanDay) {
                // Les huit jours de Hanouka : le jour courant est présélectionné.
                const days = sdEl('div', 'sd-han-days');
                days.setAttribute('role', 'group');
                days.setAttribute('aria-label', tx('Jour de Hanouka'));
                for (let n = 1; n <= 8; n++) {
                    const b = sdEl('button', 'sd-han-day', String(n));
                    b.type = 'button';
                    b.setAttribute('aria-pressed', n === r.day ? 'true' : 'false');
                    b.setAttribute('aria-label', sdNthDay(n) + (n === todayDay && next.fixed === sdCtx.fixed ? ' (' + tx('aujourd\'hui') + ')' : ''));
                    if (n === todayDay && next.fixed === sdCtx.fixed) b.classList.add('is-today');
                    b.onclick = () => sdOpenReading(n);
                    days.appendChild(b);
                }
                body.appendChild(days);
                body.appendChild(sdEl('p', 'sd-info', 'On appelle trois hommes (Cohen, Lévi, Israël) : chaque jour de Hanouka, on lit dans la section Nasso l\'offrande du chef de tribu de ce jour. Après la lecture, on dit le demi-Kaddich.'));
            }
            const list = TorahReadingCore.aliyot(r, data, { special: sdSpecial, cholHamoed: sdChm, shabbatHanukkah: sdShabbatHan, yomTov: sdYomTov, shabbat: sdShabbatLoad, parashot: sdParashot });
            if (!list) { body.appendChild(sdEl('p', 'sd-info', tx('La lecture de {name} n\'est pas encore dans l\'application.', { name: sdT(SD_READING_NAMES[r.kind]) }))); return; }
            return Promise.all([...new Set(list.map(a => a.book))].map(n => sdLoadBook(n).then(bk => [n, bk]))).then(entries => {
                const books = new Map(entries);
                const text = sdEl('div', 'sd-reading-text');
                text.lang = 'he'; text.dir = 'rtl';
                text.style.setProperty('--sd-size', SD_SIZES[sdPrefs.size] + 'px');
                text.style.setProperty('--sd-font', sdFontStack());
                list.forEach((a, k) => {
                    const book = books.get(a.book);
                    const p = sdEl('p', 'sd-reading-aliya');
                    p.appendChild(sdEl('span', 'sd-reading-mark', '(' + sdAliyahName(r, list, k) + ')'));
                    for (let c = a.c1; c <= a.c2; c++) {
                        const ch = book.chapters[c - 1] || [];
                        const from = c === a.c1 ? a.v1 : 1, to = c === a.c2 ? a.v2 : ch.length;
                        for (let v = from; v <= to; v++) if (ch[v - 1]) { p.appendChild(sdTextNode(ch[v - 1])); p.appendChild(document.createTextNode(' ')); }
                    }
                    const chv = UI_LANG === LanguageCore.BASE ? ', ' : ':';
                    const ref = sdEl('span', 'sd-reading-ref', (((uiPack() || {}).names || {})[book.fr] || book.fr) + ' ' + a.c1 + chv + a.v1 + (a.c2 !== a.c1 ? ' – ' + a.c2 + chv + a.v2 : '-' + a.v2));
                    ref.lang = UI_LANG; ref.dir = 'ltr';
                    p.appendChild(ref);
                    text.appendChild(p);
                });
                body.appendChild(text);
                if (r.kind === 'hanukkah') {
                    // Roch 'Hodech et Hanouka : deux Sifré Torah ; la note de data/torah/special-readings.json explique qui lit quoi.
                    const itemId = r.shabbat ? 'chabbat-hanouca-1' : TorahReadingCore.hanukkahItemId(r);
                    const item = sdSpecial && sdSpecial.items ? sdSpecial.items.filter(it => it.id === itemId)[0] : null;
                    // Le Chabbat : avec Roch 'Hodech, la note des trois Sifré Torah remplace celle des deux Sifré Torah ; sans Roch 'Hodech, seule celle des deux s'affiche.
                    ((item && item.notes) || []).filter(n => (r.shabbat && r.rc) ? !/^On sort deux/.test(n) : (r.shabbat ? !/^Si Roch/.test(n) : true)).forEach(n => body.appendChild(sdEl('p', 'sd-info', n)));
                    if (r.shabbat) body.appendChild(sdEl('p', 'sd-info', 'La haftara est dans « Explorer › Lectures ».'));
                } else if (r.kind === 'shabbat') {
                    const item = r.special ? sdSpecial.items.filter(it => it.id === (r.special === 'rh' ? 'chabbat-rh' : r.special))[0] : null;
                    body.appendChild(sdEl('p', 'sd-info', item
                        ? tx('{name} : sept montées dans le premier Séfer Torah, le maftir dans le second. La haftara est dans « Explorer › Lectures ».', { name: sdT(item.fr) })
                        : 'Sept montées, puis le maftir. La haftara est dans « Explorer › Lectures ».'));
                    if (item && r.rc && (r.special === 'chekalim' || r.special === 'hahodech')) (item.notes || []).forEach(n => body.appendChild(sdEl('p', 'sd-info', n.replace(/\s*\(note \d+ du livre\)/, ''))));
                } else if (r.kind === 'shabbatMinha') {
                    body.appendChild(sdEl('p', 'sd-info', 'Minha de Chabbat : trois montées (Cohen, Lévi, Israël) du début de la paracha suivante.'));
                } else if (r.kind === 'yomTov') {
                    const simhat = list[0].book === 5;
                    body.appendChild(sdEl('p', 'sd-info', simhat
                        ? 'Sim\'hat Torah : on lit « Vézot haBérakha » (Deutéronome 33-34) dans le premier Séfer Torah, en répétant les montées pour que chacun soit appelé, « Béréchit » (Hatan Béréchit) dans le deuxième, et le maftir dans le troisième. La haftara est dans « Explorer › Lectures ».'
                        : tx('{n} dans le premier Séfer Torah ; le maftir lit dans le second les sacrifices du Moussaf de la fête. La haftara est dans « Explorer › Lectures ».', { n: sdT(r.shabbat ? 'Chabbat : sept montées' : 'Cinq montées') })));
                } else if (r.kind === 'cholHamoed') {
                    if (r.shabbat) body.appendChild(sdEl('p', 'sd-info', 'Chabbat : sept montées dans le premier Séfer Torah ; le maftir lit dans le second le sacrifice de Moussaf du jour de la fête. La haftara est dans « Explorer › Lectures ».'));
                    else body.appendChild(sdEl('p', 'sd-info', r.festival === 'pesach'
                        ? 'On sort deux Sifré Torah : trois montées dans le premier, la quatrième lit dans le second les sacrifices de Moussaf de Pessah (Nombres 28:19-25).'
                        : 'La quatrième montée reprend le début de la lecture, comme l\'usage le veut pour un jour de \'Hol HaMoèd.'));
                    body.appendChild(sdEl('p', 'sd-ix-note', 'La lecture dépend du lieu (Israël ou diaspora) et du jour de la semaine où commence la fête : elle se décale quand Chabbat tombe pendant \'Hol HaMoèd.'));
                }
            });
        }).catch(() => { toolClear(body); body.appendChild(sdEl('p', 'sd-info', 'La lecture n\'a pas pu être chargée. Vérifiez votre connexion.')); });
    });
}

// --- La bénédiction de l'invité (Birkat haMazon séfarade) ---------------------------------------------------------------------------------
// Texte du Consistoire (« L'invité dira »), accordé selon qui reçoit : un homme, une femme ou un couple, marié(e) ou non, avec ou sans enfants.
// Les accords sont faits pour l'application, d'après la grammaire du texte : **à relire**.
const SD_GUEST_TABLE = '<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת הַשֻּׁלְחָן הַזֶּה שֶׁאָכַלְנוּ עָלָיו, וִיסַדֵּר בּוֹ כָּל מַעֲדַנֵּי עוֹלָם, וְיִהְיֶה כְּשֻׁלְחָנוֹ שֶׁל אַבְרָהָם אָבִינוּ, כָּל רָעֵב מִמֶּנּוּ יֹאכַל וְכָל צָמֵא מִמֶּנּוּ יִשְׁתֶּה, וְאַל יֶחְסַר מִמֶּנּוּ כָּל טוּב לָעַד וּלְעוֹלְמֵי עוֹלָמִים, אָמֵן:';
const SD_GUEST_HE = {
    m: { host: 'בַּעַל הַבַּיִת הַזֶּה וּבַעַל הַסְּעֻדָּה הַזֹּאת', pron: 'הוּא', kids: 'וּבָנָיו', spouse: 'וְאִשְׁתּוֹ', all: 'וְכָל אֲשֶׁר לוֹ', hail: 'בָּרֵךְ יְהֹוָה חֵילוֹ וּפֹעַל יָדָיו תִּרְצֶה', nekh: 'וְיִהְיוּ נְכָסָיו וּנְכָסֵינוּ', lif: 'לְפָנָיו', sas: 'שָׂשׂ וְשָׂמֵחַ', bosh: 'לֹא יֵבוֹשׁ בָּעוֹלָם הַזֶּה וְלֹא יִכָּלֵם לָעוֹלָם הַבָּא' },
    f: { host: 'בַּעֲלַת הַבַּיִת הַזֶּה וּבַעֲלַת הַסְּעֻדָּה הַזֹּאת', pron: 'הִיא', kids: 'וּבָנֶיהָ', spouse: 'וּבַעְלָהּ', all: 'וְכָל אֲשֶׁר לָהּ', hail: 'בָּרֵךְ יְהֹוָה חֵילָהּ וּפֹעַל יָדֶיהָ תִּרְצֶה', nekh: 'וְיִהְיוּ נְכָסֶיהָ וּנְכָסֵינוּ', lif: 'לְפָנֶיהָ', sas: 'שָׂשָׂה וּשְׂמֵחָה', bosh: 'לֹא תֵבוֹשׁ בָּעוֹלָם הַזֶּה וְלֹא תִכָּלֵם לָעוֹלָם הַבָּא' },
    c: { host: 'בַּעַל הַבַּיִת הַזֶּה וּבַעֲלַת הַבַּיִת הַזֶּה, בַּעֲלֵי הַסְּעֻדָּה הַזֹּאת', pron: 'הֵם', kids: 'וּבְנֵיהֶם', spouse: '', all: 'וְכָל אֲשֶׁר לָהֶם', hail: 'בָּרֵךְ יְהֹוָה חֵילָם וּפֹעַל יְדֵיהֶם תִּרְצֶה', nekh: 'וְיִהְיוּ נִכְסֵיהֶם וּנְכָסֵינוּ', lif: 'לִפְנֵיהֶם', sas: 'שָׂשִׂים וּשְׂמֵחִים', bosh: 'לֹא יֵבוֹשׁוּ בָּעוֹלָם הַזֶּה וְלֹא יִכָּלְמוּ לָעוֹלָם הַבָּא' }
};
const SD_GUEST_FR = {
    m: { host: 'le maître de cette maison et de ce repas', who: 'lui', kids: 'ses enfants', spouse: 'son épouse', his: 'à lui', s: 'il', poss: 'sa', poss2: 'ses', obj: 'lui', joy: 'joyeux et heureux', shame: 'qu\'il n\'ait pas honte dans ce monde ni ne soit confus dans le monde à venir' },
    f: { host: 'la maîtresse de cette maison et de ce repas', who: 'elle', kids: 'ses enfants', spouse: 'son mari', his: 'à elle', s: 'elle', poss: 'sa', poss2: 'ses', obj: 'elle', joy: 'joyeuse et heureuse', shame: 'qu\'elle n\'ait pas honte dans ce monde ni ne soit confuse dans le monde à venir' },
    c: { host: 'le maître et la maîtresse de cette maison, qui nous offrent ce repas', who: 'eux', kids: 'leurs enfants', spouse: '', his: 'à eux', s: 'ils', poss: 'leur', poss2: 'leurs', obj: 'eux', joy: 'joyeux et heureux', shame: 'qu\'ils n\'aient pas honte dans ce monde ni ne soient confus dans le monde à venir' }
};
function sdGuestState() { const g = sdPrefs.guest || {}; return { who: SD_GUEST_HE[g.who] ? g.who : 'm', married: g.married !== false, kids: g.kids !== false }; }
function sdGuestHe(st) {
    const x = SD_GUEST_HE[st.who];
    const people = [x.pron, st.kids ? x.kids : '', st.married && x.spouse ? x.spouse : '', x.all].filter(Boolean).join(' ');
    return '<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ ' + x.host + '. ' + people + '. ' + (st.kids ? 'בְּבָנִים שֶׁיִּחְיוּ. וּבִנְכָסִים שֶׁיִּרְבּוּ. ' : 'בִּנְכָסִים שֶׁיִּרְבּוּ. ')
        + x.hail + '. ' + x.nekh + ' מֻצְלָחִים וּקְרוֹבִים לָעִיר. וְאַל יִזְדַּקֵּק ' + x.lif + ' וְלֹא לְפָנֵינוּ שׁוּם דְּבַר חֵטְא וְהִרְהוּר עָוֹן. '
        + x.sas + ' כָּל הַיָּמִים בְּעֹשֶׁר וְכָבוֹד מֵעַתָּה וְעַד עוֹלָם. ' + x.bosh + '. אָמֵן כֵּן יְהִי רָצוֹן:';
}
// La même bénédiction en anglais, d'après l'hébreu : « May the Merciful One bless … ».
function sdGuestEn(st) {
    const x = { m: ['the master of this house and of this meal', 'him', 'his children', 'his wife', 'his', 'he'], f: ['the mistress of this house and of this meal', 'her', 'her children', 'her husband', 'hers', 'she'],
        c: ['the master and the mistress of this house, the hosts of this meal', 'them', 'their children', '', 'theirs', 'they'] }[st.who];
    const his = { m: 'his', f: 'her', c: 'their' }[st.who];
    const people = [x[1], st.kids ? x[2] : '', st.married ? x[3] : ''].filter(Boolean);
    return 'May the Merciful One bless ' + x[0] + ': ' + people.join(', ') + ' and all that is ' + x[4] + ', with ' + (st.kids ? 'children who will live and possessions that will increase' : 'possessions that will increase')
        + '. Bless, LORD, ' + his + ' strength, and accept the work of ' + his + ' hands. May ' + his + ' possessions and ours prosper and be close to the city, and may no occasion of sin or thought of iniquity come before ' + x[1]
        + ' or before us. May ' + x[5] + ' be glad and joyful all the days, in wealth and honor, from now and forever; may ' + x[5] + ' not be ashamed in this world nor humiliated in the World-to-Come. Amen, may it be so willed.';
}
function sdGuestFr(st) {
    if (UI_LANG === 'en') return sdGuestEn(st);
    const x = SD_GUEST_FR[st.who];
    const people = [x.who, st.kids ? x.kids : '', st.married && x.spouse ? x.spouse : ''].filter(Boolean);
    const list = people.length > 1 ? people.slice(0, -1).join(', ') + ', ' + people[people.length - 1] : people[0];
    return 'Que le Miséricordieux bénisse ' + x.host + ' : ' + list + ' et tout ce qui est ' + x.his + ', ' + (st.kids ? 'par des enfants qui vivent et des biens qui se multiplient' : 'par des biens qui se multiplient')
        + '. Bénis, Éternel, ' + x.poss + ' force, et agrée l\'œuvre de ' + x.poss2 + ' mains. Que ' + x.poss2 + ' biens et les nôtres prospèrent et soient proches de la ville ; que ne se présente ni devant ' + x.obj
        + ' ni devant nous aucune occasion de faute ni pensée de péché. Qu\'' + (x.s === 'il' ? 'il soit ' : x.s === 'elle' ? 'elle soit ' : 'ils soient ') + x.joy + ' tous les jours, dans la richesse et l\'honneur, dès maintenant et pour toujours ; '
        + x.shame + '. Amen, qu\'il en soit ainsi.';
}
function sdGuestPara(html, fr, host) {
    const tree = SiddurCore.parse(html);
    sdMarkNames(tree);
    const p = sdEl('p', 'sd-seg');
    p.lang = 'he'; p.dir = 'rtl';
    sdRenderNodes(tree.c, p);
    host.appendChild(p);
    if (sdPrefs.fr) { const f = sdEl('p', 'sd-fr-seg', fr); f.lang = UI_LANG; host.appendChild(f); }
}
function sdGuestBlock() {
    const fold = sdEl('details', 'sd-fold sd-guest');
    const sum = sdEl('summary');
    sum.appendChild(sdEl('span', 'sd-fold-lab', 'Si l\'on est invité : bénédiction de l\'hôte'));
    const he = sdEl('span', 'sd-fold-he', 'הָרַחֲמָן הוּא יְבָרֵךְ…');
    he.lang = 'he'; he.dir = 'rtl';
    sum.appendChild(he);
    fold.appendChild(sum);
    const ctrls = sdEl('div', 'sd-guest-ctrls');
    const text = sdEl('div', 'sd-guest-text');
    const draw = () => {
        const st = sdGuestState();
        toolClear(text);
        sdGuestPara(SD_GUEST_TABLE, 'Que le Miséricordieux bénisse cette table sur laquelle nous avons mangé, qu\'Il y dispose tous les délices du monde, et qu\'elle soit comme la table d\'Abraham notre père : que tout affamé en mange et tout assoiffé en boive, et qu\'aucun bien n\'y manque jamais, à tout jamais. Amen.', text);
        sdGuestPara(sdGuestHe(st), sdGuestFr(st), text);
        ctrls.querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-pressed', String(st[b.dataset.k]) === b.dataset.v ? 'true' : 'false'));
        const mar = ctrls.querySelector('.sd-guest-married');
        if (mar) mar.hidden = st.who === 'c';
    };
    const row = (label, key, opts, cls) => {
        const r = sdEl('div', 'sd-guest-row' + (cls ? ' ' + cls : ''));
        r.appendChild(sdEl('span', 'sd-guest-lab', label));
        const seg = sdEl('div', 'sd-seg-btns');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', sdT(label));
        opts.forEach(([v, txt]) => {
            const b = sdEl('button', '', txt);
            b.type = 'button';
            b.dataset.k = key; b.dataset.v = v;
            b.onclick = () => {
                const st = sdGuestState();
                st[key] = v === 'true' ? true : v === 'false' ? false : v;
                sdPrefs.guest = st;
                sdSavePrefs();
                draw();
            };
            seg.appendChild(b);
        });
        r.appendChild(seg);
        ctrls.appendChild(r);
    };
    row('Qui nous reçoit ?', 'who', [['m', 'Un homme'], ['f', 'Une femme'], ['c', 'Un couple']]);
    row('Marié(e) ?', 'married', [['true', 'Oui'], ['false', 'Non']], 'sd-guest-married');
    row('Des enfants ?', 'kids', [['true', 'Oui'], ['false', 'Non']]);
    fold.appendChild(ctrls);
    fold.appendChild(text);
    fold.appendChild(sdEl('p', 'sd-var-note', 'Texte du Consistoire ; les accords (femme, couple, sans enfants, non marié) sont faits par l\'application.'));
    draw();
    return fold;
}

// --- Les « Haraḥaman » des occasions : le marié et la mariée, la Brit Mila (Birkat haMazon séfarade) ----------------------------------------
// Texte du Consistoire (« En présence d'un 'Hatan », « Lors d'une Brit Mila »). Chaque bloc s'ouvre tout seul quand la case correspondante du Zimoun est cochée.
const SD_OCCASIONS = [
    { key: 'wed', label: 'Mariage : bénédiction du marié et de la mariée', first: 'הָרַחֲמָן הוּא יְבָרֵךְ…',
      paras: [
        ['<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת הֶחָתָן וְהַכַּלָּה, בְּבָנִים זְכָרִים שֶׁל קַיָּמָא, לַעֲבוֹדָתוֹ יִתְבָּרַךְ:', 'Que le Miséricordieux bénisse le marié et la mariée, par des fils qui perpétueront la lignée, pour Son service, béni soit-Il.'],
        ['<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת כָּל הַמְסֻבִּין בַּשֻּׁלְחָן הַזֶּה, וְיִתֵּן לָנוּ הַקָּדוֹשׁ בָּרוּךְ הוּא, כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה:', 'Que le Miséricordieux bénisse tous ceux qui sont attablés à cette table, et que le Saint, béni soit-Il, nous accorde pour le bien tous les désirs de notre cœur.']
      ] },
    { key: 'brit', label: 'Brit Mila : bénédictions du repas de circoncision', first: 'הָרַחֲמָן הוּא יְבָרֵךְ…',
      paras: [
        ['<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת בַּעַל הַבַּיִת הַזֶּה, אֲבִי הַבֵּן, הוּא וְאִשְׁתּוֹ הַיּוֹלֶדֶת, מֵעַתָּה וְעַד עוֹלָם:', 'Que le Miséricordieux bénisse le maître de cette maison, père de l\'enfant, lui et son épouse qui vient d\'accoucher, dès maintenant et à jamais.'],
        ['<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת הַיֶּלֶד הַנּוֹלָד, וּכְשֵׁם שֶׁזָּכָה לַמִּילָה, כָּךְ יִזְכֶּה לְהִכָּנֵס לַתּוֹרָה וְלַחֻפָּה וּלְמִצְוֹת וּלְמַעֲשִׂים טוֹבִים, וְכֵן יְהִי רָצוֹן וְנֹאמַר אָמֵן:', 'Que le Miséricordieux bénisse l\'enfant qui vient de naître : de même qu\'il a mérité la circoncision, qu\'il mérite d\'entrer dans la Torah, sous la ‘Houpa, aux commandements et aux bonnes actions ; qu\'il en soit ainsi, et disons Amen.'],
        ['<b>הָרַחֲמָן</b> הוּא יְבָרֵךְ אֶת מַעֲלַת הַסַּנְדָּק וְהַמּוֹהֵל וּשְׁאָר הַמִּשְׁתַּדְּלִים בַּמִּצְוָה, הֵם וְכָל אֲשֶׁר לָהֶם:', 'Que le Miséricordieux bénisse le sandak, le mohel et ceux qui s\'emploient à cette mitsva, eux et tout ce qui leur appartient.']
      ] }
];
function sdOccasionBlock(o) {
    const fold = sdEl('details', 'sd-fold sd-occasion');
    fold.open = sdPrefs.zim !== 1 && (o.key === 'wed' ? !!sdPrefs.zimWed : !!(sdPrefs.zimWho || {}).brit);
    const sum = sdEl('summary');
    sum.appendChild(sdEl('span', 'sd-fold-lab', o.label));
    const he = sdEl('span', 'sd-fold-he', o.first);
    he.lang = 'he'; he.dir = 'rtl';
    sum.appendChild(he);
    fold.appendChild(sum);
    o.paras.forEach(([html, fr]) => sdGuestPara(html, fr, fold));
    return fold;
}
function sdOccasionBlocks() {
    const frag = document.createDocumentFragment();
    SD_OCCASIONS.forEach(o => frag.appendChild(sdOccasionBlock(o)));
    return frag;
}

function sdSwitch(label, on, onToggle) {
    const row = sdEl('div', 'sd-opt');
    row.appendChild(sdEl('span', '', label));
    const sw = sdEl('button', 'sd-sw' + (on ? ' is-on' : ''));
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    sw.setAttribute('aria-label', sdT(label));
    sw.onclick = () => {
        const next = !sw.classList.contains('is-on');
        sw.classList.toggle('is-on', next);
        sw.setAttribute('aria-checked', next ? 'true' : 'false');
        onToggle(next);
    };
    row.appendChild(sw);
    return row;
}

function sdContentEl() { return toolEl('screen-tool-siddur').querySelector('.sd-content'); }

// --- Le dictionnaire au toucher (js/app/reader-lookup.js, case « Dictionnaire au toucher » d'« Affichage du texte », décochée par défaut) -------------------
// Seul le texte de la prière répond : pas la traduction, la phonétique, les consignes, les titres, le mot à mot français ni le Nom divin.
// Un mot peut être coupé en plusieurs nœuds (lettres en gras des « sons particuliers ») : on lit tout le paragraphe. Le texte affiché n'est jamais modifié
// (sdOrigText garde l'original de chaque nœud pour le réglage des voyelles) : le mot touché est surligné par un calque posé dessous (sdLookupMark).
const SD_LOOKUP_SKIP = '.sd-fr-seg, .sd-fr-note, .sd-ph, .sd-rub, .sd-small-rub, .sd-jx-f, .sd-v-lab, .sd-name, summary, button';
function sdLookupWordAt(x, y) {
    if (sdView.mode !== 'reader' || typeof readerLookupCaretAt !== 'function' || typeof TalmudCore === 'undefined') return null;
    const caret = readerLookupCaretAt(x, y);
    if (!caret || caret.node.nodeType !== Node.TEXT_NODE) return null;
    const parent = caret.node.parentElement;
    if (!parent || parent.closest(SD_LOOKUP_SKIP)) return null;
    const seg = parent.closest('p.sd-seg, .sd-jx-h');
    if (!seg || seg.closest('.sd-rub, .sd-small-rub')) return null;
    const pieces = [];
    let text = '', at = -1;
    const walker = document.createTreeWalker(seg, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const n = walker.currentNode;
        if (n.parentElement.closest(SD_LOOKUP_SKIP)) { text += ' '; continue; }   // un passage écarté sépare les mots
        if (n === caret.node) at = text.length + caret.offset;
        pieces.push({ node: n, start: text.length });
        text += n.data;
    }
    const hit = at < 0 ? null : TalmudCore.wordAt(SiddurCore.lookupScanText(text), at);
    if (!hit || LexiconCore.normalizeHebrew(SiddurCore.cleanLookupWord(text.slice(hit.start, hit.end))).length < 2) return null;
    const range = document.createRange();
    let word = '';
    pieces.forEach(p => {
        const a = Math.max(hit.start, p.start) - p.start, b = Math.min(hit.end, p.start + p.node.data.length) - p.start;
        if (a >= b) return;
        if (p.start <= hit.start && hit.start < p.start + p.node.data.length) range.setStart(p.node, a);
        if (p.start < hit.end && hit.end <= p.start + p.node.data.length) range.setEnd(p.node, b);
        const orig = sdOrigText.get(p.node);
        word += orig !== undefined && orig !== p.node.data && sdText(orig) === p.node.data ? SiddurCore.niqqudSlice(orig, a, b) : p.node.data.slice(a, b);
    });
    return { word: SiddurCore.cleanLookupWord(word), range };
}

// Le surlignage du mot touché : des pavés dorés sous le texte (un par ligne si le mot est coupé), dans .sd-content ; null les retire.
function sdLookupMark(range) {
    const content = sdContentEl();
    document.querySelectorAll('.sd-lookup-mark').forEach(m => m.remove());
    if (!range || !content) return;
    const box = content.getBoundingClientRect();
    Array.prototype.forEach.call(range.getClientRects(), r => {
        if (!r.width) return;
        const m = sdEl('span', 'sd-lookup-mark');
        m.setAttribute('aria-hidden', 'true');
        m.style.left = (r.left - box.left) + 'px';
        m.style.top = (r.top - box.top) + 'px';
        m.style.width = r.width + 'px';
        m.style.height = r.height + 'px';
        content.appendChild(m);
    });
}

// Ferme la fiche (nouveau rendu, feuille de réglages…) : le texte en dessous change ou se cache.
function sdLookupClose() {
    if (typeof readerLookupClose === 'function') readerLookupClose('siddur');
}

// Voyelles : on change le texte en place (le texte d'origine est gardé), la lecture ne bouge pas.
function sdApplyNiqqud() {
    const content = sdContentEl();
    if (!content) return;
    if (sdPrefs.sounds) { sdRerender(); return; }      // les lettres en gras sont à redessiner : on refait le rendu, en retrouvant la place
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
        const original = sdOrigText.get(n);
        if (original !== undefined) n.nodeValue = sdText(original);
    }
}

// Les sons particuliers en gras (js/siddurSoundsCore.js) : la lettre entière (avec ses voyelles) passe dans un <span class="sd-snd">. Fait après le rendu,
// sur les nœuds de texte hébreux vocalisés (pas la traduction, les consignes, le Nom divin) ; un changement du réglage redessine la lecture (sdRerender).
// Pas de [lang="fr"] ici : <html lang="fr"> est un ancêtre de tout, `closest` écartait alors tout le texte. Le français n'a pas de voyelles hébraïques de toute façon.
const SD_SOUND_SKIP = '.sd-fr-seg, .sd-fr-note, .sd-rub, .sd-small-rub, .sd-jx-f, .sd-name';
function sdWeekdayMarks(el, segment, spec, raw) {
    if (!spec) return;
    el.dataset.weekdaySeg = String(segment);
    if (!sdPrefs.sounds || !sdPrefs.niqqud) return;
    const words = SiddurSounds.pointedWords(raw);
    if (SiddurSounds.readingFingerprint(words) !== spec.fingerprint) return;
    const tokens = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode, parent = node.parentElement;
        if (!parent.closest('.sd-seg,.sd-jx-h') || parent.closest('summary,.sd-rub,.sd-small-rub,.sd-v-lab,.sd-jx-f')) continue;
        for (const match of node.data.matchAll(/(?:[א-ת]\p{M}*)+/gu)) tokens.push({ node, match });
    }
    const ranges = new Map();
    const aligned = SiddurSounds.alignReading(words, tokens.map(token => token.match[0]), spec.marks);
    for (const [word, target, letter] of aligned) {
        const { node, match } = tokens[target];
        const cluster = Array.from(match[0].matchAll(/[א-ת]\p{M}*/gu))[letter];
        if (!cluster || !/[ְָ]/u.test(cluster[0])) continue;
        if (!ranges.has(node)) ranges.set(node, []);
        ranges.get(node).push({ offset: match.index + cluster.index, text: cluster[0], word, letter });
    }
    for (const [node, entries] of ranges) {
        const fragment = document.createDocumentFragment();
        let start = 0;
        for (const { offset, text, word, letter } of entries) {
            const sign = sdEl('span', 'sd-pronunciation-mark', text);
            sign.dataset.weekdayPos = word + '.' + letter;
            fragment.append(node.data.slice(start, offset), sign);
            start = offset + text.length;
        }
        fragment.append(node.data.slice(start));
        node.replaceWith(fragment);
    }
}

// La phonétique, française ou anglaise (js/translitCore.js) : sous chaque paragraphe hébreu vocalisé, calculée à l'affichage à partir du texte d'origine (avec voyelles, même si
// l'affichage les masque). Rien n'est stocké dans les données. Faite avant sdMarkSounds (qui découpe les nœuds de texte). Le français suit le paragraphe phonétique.
const SD_PHON_SKIP = '.sd-jx-f, .sd-v-lab, .sd-fr-seg, .sd-rub, .sd-small-rub, summary';
function sdAddPhonetics(root) {
    if (!sdPrefs.phon || typeof TranslitCore === 'undefined') return;
    Array.prototype.slice.call(root.querySelectorAll('p.sd-seg')).forEach(p => {
        if (p.closest('.sd-rub, .sd-small-rub, .sd-jx') || p.querySelector('.sd-jx-f')) return;
        let text = '';
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const n = walker.currentNode;
            if (n.parentNode.closest && n.parentNode.closest(SD_PHON_SKIP)) continue;
            text += sdOrigText.has(n) ? sdOrigText.get(n) : n.nodeValue;
        }
        if ((text.match(/[ְ-ׇ]/g) || []).length < 3) return;      // non vocalisé (consigne, titre) : pas de phonétique fiable
        // Un mot sans voyelle au milieu d'un texte vocalisé est une indication (« שבת שובה מוסיפים ») : on ne le lit pas.
        const ph = TranslitCore.transliterate(text.split(/\s+/).filter(w => !/[א-ת]/.test(w) || /[ְ-ׇ]/.test(w)).join(' '), UI_LANG);
        if (!ph || /[א-ת]/.test(ph)) return;
        const el = sdEl('p', 'sd-ph', ph);
        el.lang = UI_LANG;
        p.parentNode.insertBefore(el, p.nextSibling);
    });
}

function sdMarkSounds(root) {
    if (!sdPrefs.sounds || !sdPrefs.niqqud || typeof SiddurSounds === 'undefined') return;
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
        if (!SD_HAS_NIQQUD.test(n.nodeValue)) return;
        const parent = n.parentElement;
        if (!parent || parent.closest(SD_SOUND_SKIP) || parent.closest('[data-weekday-review], [data-weekday-seg]')) return;
        const chunks = SiddurSounds.split(n.nodeValue);
        if (chunks.length === 1 && typeof chunks[0] === 'string') return;
        const frag = document.createDocumentFragment();
        chunks.forEach(c => {
            if (typeof c === 'string') frag.appendChild(document.createTextNode(sdT(c)));
            else { const b = sdEl('span', 'sd-snd', c.s); b.dataset.snd = c.k; frag.appendChild(b); }
        });
        n.replaceWith(frag);
    });
}

function sdApplySizeAndFont() {
    const content = sdContentEl();
    if (!content) return;
    content.style.setProperty('--sd-size', SD_SIZES[sdPrefs.size] + 'px');
    sdSetFont(content);
}

function sdOpenDisplay() {
    sdSheet('Affichage du texte', (body) => {
        const size = sdEl('div', 'sd-opt');
        size.appendChild(sdEl('span', '', 'Taille du texte'));
        const seg = sdEl('div', 'sd-seg-btns');
        const mk = (label, aria, delta) => {
            const b = sdEl('button', '', label);
            b.type = 'button';
            b.setAttribute('aria-label', sdT(aria));
            b.onclick = () => {
                sdPrefs.size = Math.max(0, Math.min(SD_SIZES.length - 1, sdPrefs.size + delta));
                sdSavePrefs();
                sdApplySizeAndFont();
            };
            return b;
        };
        const smaller = mk('A−', t('tools.sd_smaller'), -1);
        smaller.id = 'sd-smaller';
        const bigger = mk('A+', t('tools.sd_bigger'), 1);
        bigger.id = 'sd-bigger';
        seg.appendChild(smaller);
        seg.appendChild(bigger);
        size.appendChild(seg);
        body.appendChild(size);

        const vowels = sdSwitch('Voyelles (nikoud)', sdPrefs.niqqud, (on) => { sdPrefs.niqqud = on; sdSavePrefs(); sdApplyNiqqud(); });
        vowels.querySelector('button').id = 'sd-niqqud';
        body.appendChild(vowels);
        const sounds = sdSwitch('Sons particuliers en gras (gros kamats, chéva na, daguèch dur)', sdPrefs.sounds, (on) => { sdPrefs.sounds = on; sdSavePrefs(); sdRerender(); });
        sounds.querySelector('button').id = 'sd-sounds';
        body.appendChild(sounds);
        const fr = sdSwitch('Traduction française', sdPrefs.fr, (on) => { sdPrefs.fr = on; sdSavePrefs(); sdRerender(); });
        fr.querySelector('button').id = 'sd-fr';
        body.appendChild(fr);
        const ph = sdSwitch('Phonétique française (lecture des mots hébreux)', sdPrefs.phon, (on) => { sdPrefs.phon = on; sdSavePrefs(); sdRerender(); });
        ph.querySelector('button').id = 'sd-phon';
        body.appendChild(ph);
        const jx = sdSwitch('Mot à mot (Chéma Israël, Vé\'ahavta et début de la Amida)', sdPrefs.jx, (on) => { sdPrefs.jx = on; sdSavePrefs(); sdRerender(); });
        jx.querySelector('button').id = 'sd-jx';
        body.appendChild(jx);
        const lk = sdSwitch('Dictionnaire au toucher (touchez un mot pour voir sa fiche)', !!(typeof readerLookupState !== 'undefined' && readerLookupState.siddur && readerLookupState.siddur.on),
            (on) => { if (typeof readerLookupToggle === 'function') readerLookupToggle('siddur', on); });
        lk.querySelector('button').id = 'sd-lookup';
        body.appendChild(lk);
        const fabSw = sdSwitch('Bouton « Puis-je répondre ? »', sdPrefs.fab, (on) => {
            sdPrefs.fab = on;
            sdSavePrefs();
            const wrap = toolEl('sd-reader');
            const fab = toolEl('sd-fab');
            if (!on && fab) fab.remove();
            if (on && wrap) sdAddInterFab(wrap);
        });
        fabSw.querySelector('button').id = 'sd-fab-pref';
        body.appendChild(fabSw);
        body.appendChild(sdEl('p', 'sd-sheet-note sd-opt-hint', 'Masqué, le tableau des interruptions reste dans l\'accueil du Siddour, rubrique « Outils ».'));
        // « Tout afficher » / « Tout masquer » : les aides à la lecture seulement. Les voyelles, l'écriture du Nom, la langue des consignes et les circonstances (deuil, minyan) sont
        // des choix, pas des éléments à montrer : ces deux boutons n'y touchent pas.
        const aids = [[sounds, 'sounds'], [fr, 'fr'], [ph, 'phon'], [jx, 'jx'], [fabSw, 'fab']];
        const setAids = on => {
            aids.forEach(([, key]) => { sdPrefs[key] = on; });
            if (typeof readerLookupToggle === 'function') readerLookupToggle('siddur', on);
            sdSavePrefs();
            aids.map(([row]) => row).concat(lk).forEach(row => {
                const sw = row.querySelector('button');
                sw.classList.toggle('is-on', on);
                sw.setAttribute('aria-checked', on ? 'true' : 'false');
            });
            const fab = toolEl('sd-fab');
            if (!on && fab) fab.remove();
            if (on && !fab && toolEl('sd-reader')) sdAddInterFab(toolEl('sd-reader'));
            sdRerender();
        };
        body.appendChild(uiShowHideButtons(() => setAids(true), () => setAids(false)));
        const nm = sdSwitch('Nom divin écrit יְהֹוָה avec « אדני »', sdPrefs.name !== 'source', (on) => { sdPrefs.name = on ? 'adonai' : 'source'; sdSavePrefs(); sdRerender(); });
        nm.querySelector('button').id = 'sd-name';
        body.appendChild(nm);
        const heRub = sdSwitch('Consignes en hébreu (comme le livre)', sdPrefs.heRub, (on) => { sdPrefs.heRub = on; sdSavePrefs(); sdRerender(); });
        heRub.querySelector('button').id = 'sd-herub';
        body.appendChild(heRub);
        // Je prie seul : les passages réservés au minyan sont estompés (« Seul : on saute ») ; le rite séfarade ajoute « El Mélekh néeman » avant le Chéma (facultatif).
        let houseRow = null;
        const setHouseRow = () => {
            if (!houseRow) return;
            const btn = houseRow.querySelector('button');
            btn.classList.toggle('is-on', !!sdPrefs.house);
            btn.setAttribute('aria-checked', sdPrefs.house ? 'true' : 'false');
            btn.disabled = !!sdPrefs.alone;
            houseRow.classList.toggle('is-disabled', !!sdPrefs.alone);
            const note = houseRow.nextElementSibling;
            if (note && note.classList.contains('sd-opt-note')) note.hidden = !sdPrefs.alone;
        };
        // Je prie : avec minyan (fidèle) / comme officiant / seul : trois états exclusifs.
        const roleRow = sdEl('div', 'sd-opt sd-opt-role');
        roleRow.appendChild(sdEl('span', '', 'Je prie'));
        const roleSeg = sdEl('div', 'sd-seg-btns');
        roleSeg.id = 'sd-role';
        roleSeg.setAttribute('role', 'group');
        roleSeg.setAttribute('aria-label', tx('Je prie'));
        const roleBtns = [['minyan', 'Avec minyan'], ['officiant', 'Officiant'], ['seul', 'Seul']].map(([id, txt]) => {
            const btn = sdEl('button', '', txt);
            btn.type = 'button';
            btn.dataset.role = id;
            if (sdIsWoman()) btn.disabled = true;
            btn.onclick = () => { sdSetRole(id); roleBtns.forEach(x => x.setAttribute('aria-pressed', x.dataset.role === sdRole() ? 'true' : 'false')); setHouseRow(); sdRerender(); };
            roleSeg.appendChild(btn);
            return btn;
        });
        roleBtns.forEach(x => x.setAttribute('aria-pressed', x.dataset.role === sdRole() ? 'true' : 'false'));
        roleRow.appendChild(roleSeg);
        body.appendChild(roleRow);
        if (sdIsWoman()) body.appendChild(sdEl('p', 'sd-sheet-note sd-opt-hint', 'Profil « Femme » : une femme n\'a pas besoin de minyan pour prier, le mode reste « Seul » ; les passages réservés au minyan sont marqués « Femme : on saute ».'));
        if (sdRite() === 'sefarade') {
            const kmn = sdSwitch('Seul : ajouter « El Mélekh néeman » avant le Chéma', sdPrefs.kmn !== false, (on) => { sdPrefs.kmn = on; sdSavePrefs(); sdRerender(); });
            kmn.querySelector('button').id = 'sd-kmn';
            body.appendChild(kmn);
        }
        // Circonstances : le Tahanoun ne se dit pas dans la maison d'un deuil (avec minyan), ni en présence d'un 'hatan ou d'une brit mila.
        houseRow = sdSwitch('Maison en deuil (office avec minyan)', !!sdPrefs.house, (on) => { sdPrefs.house = on; sdSavePrefs(); sdRerender(); });
        houseRow.querySelector('button').id = 'sd-house';
        body.appendChild(houseRow);
        const houseNote = sdEl('p', 'sd-opt-note', SiddurMinyanCore.HOUSE_ALONE_NOTE);
        houseNote.lang = UI_LANG;
        body.appendChild(houseNote);
        setHouseRow();
        if (SiddurMinyanCore.localOptionAvailable({ cal: !!(sdCtx && sdCtx.flags.noTachanunCal) })) {
            const loc = sdSwitch('Sans Tahanoun (brit mila, \'hatan)', !!sdPrefs.noTah, (on) => { sdPrefs.noTah = on; sdSavePrefs(); sdRerender(); });
            loc.querySelector('button').id = 'sd-notah';
            body.appendChild(loc);
            const locNote = sdEl('p', 'sd-opt-note', SiddurMinyanCore.LOCAL_NOTE);
            locNote.lang = UI_LANG;
            body.appendChild(locNote);
        }
        // Les passages « pas aujourd'hui » (variantes d'un autre jour) : une seule bande de trois choix, au lieu de deux interrupteurs qui se contredisaient.
        // Les réglages gardent leurs deux champs : « masqués » = hideOff, « affichés » = all, « estompés » (par défaut) = ni l'un ni l'autre.
        const OFF_MODES = [
            ['hide', 'Masqués', 'Seul le texte d\'aujourd\'hui est montré.'],
            ['fade', 'Estompés', 'Les passages d\'un autre jour sont estompés, ou repliés sur une ligne qu\'on peut ouvrir.'],
            ['all', 'Affichés', 'Tout est affiché, comme dans le livre, sans estomper.']
        ];
        const offMode = () => sdPrefs.all ? 'all' : sdPrefs.hideOff ? 'hide' : 'fade';
        body.appendChild(sdEl('h4', 'sd-sheet-sub', 'Passages « pas aujourd\'hui »'));
        const offBand = sdEl('div', 'ben-rites');
        offBand.id = 'sd-off-modes';
        offBand.setAttribute('role', 'group');
        offBand.setAttribute('aria-label', tx('Passages « pas aujourd\'hui »'));
        const offHint = sdEl('p', 'sd-opt-hint');
        offHint.style.margin = '6px 4px 0';
        const showHint = () => { offHint.textContent = sdT(OFF_MODES.find(m => m[0] === offMode())[2]); };
        OFF_MODES.forEach(([id, label]) => {
            const b = sdEl('button', 'ben-rite', label);
            b.type = 'button';
            b.dataset.mode = id;
            b.setAttribute('aria-pressed', id === offMode() ? 'true' : 'false');
            b.onclick = () => {
                sdPrefs.all = id === 'all';
                sdPrefs.hideOff = id === 'hide';
                Array.prototype.forEach.call(offBand.children, el => el.setAttribute('aria-pressed', el === b ? 'true' : 'false'));
                showHint();
                sdSavePrefs();
                sdRerender();
            };
            offBand.appendChild(b);
        });
        showHint();
        body.appendChild(offBand);
        body.appendChild(offHint);

        body.appendChild(sdEl('h4', 'sd-sheet-sub', 'Police'));
        const fonts = sdEl('div', 'home-rows');
        fonts.setAttribute('role', 'radiogroup');
        fonts.setAttribute('aria-label', t('tools.sd_font_aria'));
        TORAH_READER_FONTS.forEach(font => {
            const b = sdEl('button', 'home-row sd-font-opt');
            b.type = 'button';
            b.dataset.font = font.id;
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-checked', font.id === sdPrefs.font ? 'true' : 'false');
            const sample = sdEl('span', 'he', 'שְׁמַע');
            sample.lang = 'he'; sample.dir = 'rtl';
            sample.style.fontFamily = font.stack;
            const label = sdEl('span');
            label.appendChild(sdEl('span', 'fr', font.label));
            b.appendChild(sample);
            b.appendChild(label);
            b.appendChild(sdEl('span', 'chev', font.id === sdPrefs.font ? '✓' : ''));
            b.onclick = () => {
                sdPrefs.font = font.id;
                sdSavePrefs();
                sdApplySizeAndFont();
                fonts.querySelectorAll('.sd-font-opt').forEach(o => {
                    const on = o.dataset.font === font.id;
                    o.setAttribute('aria-checked', on ? 'true' : 'false');
                    o.lastChild.textContent = on ? '✓' : '';
                });
            };
            fonts.appendChild(b);
        });
        body.appendChild(fonts);
    });
}

// Le sommaire : les parties de la prière en cours, pour sauter de l'une à l'autre.
function sdOpenToc() {
    const single = sdView.ids.length === 1;
    const found = sdFindSection(sdView.ids[0]);
    if (single && found && found.group.id === 'zemirot-chabbat') { sdOpenZemirot(found.section.tab || 'soir', found.section.id); return; }
    const current = toolEl('sd-read-name') ? toolEl('sd-read-name').textContent : '';
    const outline = sdOutline();
    if (outline) {
        sdSheet(sdShortName(found ? found.section.fr : sdView.title), (body) => {
            const list = sdEl('div', 'home-rows sd-outline');
            outline.forEach(p => {
                const isCurrent = sdT(p.fr) === current;
                const b = sdRowButton({ he: p.he, title: p.fr, desc: [sdT(p.note), isCurrent ? sdT('En cours de lecture') : ''].filter(Boolean).join(' · ') }, () => { sdCloseSheet(); sdOutlineGo(p.at); });
                if (isCurrent) b.setAttribute('aria-current', 'true');
                list.appendChild(b);
            });
            body.appendChild(list);
        });
        return;
    }
    sdSheet(single && found ? (sdInRayon(found) ? sdView.rayon.title : sdCleanTitle(found.group.fr)) : sdView.title, (body) => {
        const list = sdEl('div', 'home-rows');
        let items;
        if (single && found) {
            items = sdSingleParts(found).map(s => ({ id: s.id, fr: s.fr, he: sdShortHe(s.he) }));
            if (found.group.sections.length > 1 && !sdInRayon(found)) {
                list.appendChild(sdRowButton({ he: 'הכל', title: 'Tout lire d\'un trait', desc: tx('{n} parties à la suite', { n: found.group.sections.length }) },
                    () => { sdCloseSheet(); sdOpen(found.group.sections.map(s => s.id), sdCleanTitle(found.group.fr)); }));
            }
        } else {
            items = sdTabIds().map(id => { const f = sdFindSection(id); return { id: id, fr: f ? f.section.fr : id, he: f ? sdShortHe(f.section.he) : '' }; });
        }
        items.forEach(it => {
            const isCurrent = sdT(it.fr) === current;
            const b = sdRowButton({ he: it.he, title: it.fr, desc: isCurrent ? 'En cours de lecture' : '' }, () => {
                sdCloseSheet();
                if (single) sdOpen([it.id], it.fr, null, sdView.rayon);
                else { const target = document.getElementById('sd-sec-' + it.id); if (target) target.scrollIntoView({ block: 'start' }); }
            });
            if (isCurrent) b.setAttribute('aria-current', 'true');
            list.appendChild(b);
        });
        body.appendChild(list);
    });
}

function sdRenderReader(body) {
    const wrap = sdEl('div', 'sd-reader');
    wrap.id = 'sd-reader';
    const bar = sdEl('div', 'sd-readbar');
    bar.id = 'sd-readbar';
    const titleBtn = sdEl('button', 'sd-read-title');
    titleBtn.type = 'button';
    titleBtn.id = 'sd-read-title';
    titleBtn.setAttribute('aria-haspopup', 'dialog');
    titleBtn.setAttribute('aria-label', tx('Sommaire'));
    const name = sdEl('strong', '', sdView.title);
    name.id = 'sd-read-name';
    const sub = sdEl('small', '', '');
    sub.id = 'sd-read-sub';
    titleBtn.appendChild(name);
    titleBtn.appendChild(sub);
    titleBtn.onclick = sdOpenToc;
    const aa = sdEl('button', 'sd-read-aa', 'Aa');
    aa.type = 'button';
    aa.id = 'sd-display';
    aa.setAttribute('aria-label', tx('Affichage du texte'));
    aa.setAttribute('aria-haspopup', 'dialog');
    aa.onclick = sdOpenDisplay;
    bar.appendChild(titleBtn);
    bar.appendChild(aa);
    const tabs = sdPartsNav();
    if (tabs) bar.appendChild(tabs);
    const prog = sdEl('div', 'sd-read-prog');
    prog.appendChild(sdEl('i'));
    bar.appendChild(prog);
    wrap.appendChild(bar);
    const content = sdEl('div', 'sd-content');
    content.style.setProperty('--sd-size', SD_SIZES[sdPrefs.size] + 'px');
    sdSetFont(content);
    wrap.appendChild(content);
    body.appendChild(wrap);
    content.appendChild(sdEl('p', 'tool-small', t('tools.sd_loading')));
    const extras = sdHavdalaExtras();
    let extraParts = [];
    Promise.all(sdView.ids.map(sdLoadFull)).then(sections => sdLoadMourning().then(() => sections)).then(sections => Promise.all(extras.map(x => Promise.all(x.ids.map(sdLoadFull)).catch(() => null))).then(parts => { extraParts = parts; return sections; })).then(sections => {
        if (sdView.mode !== 'reader') return;
        toolClear(content);
        if (sdShabbatNote) content.appendChild(sdEl('p', 'sd-fr-note', sdShabbatNote));
        if (sdPrefs.fr) content.appendChild(sdEl('p', 'sd-fr-note', t('tools.sd_fr_note')));
        const feast = sdView.ids.includes('regalim-kiddouch') && sdKiddouchNight();
        if (feast) content.appendChild(sdEl('p', 'sd-fr-note', tx('Kiddouch du {date} au soir : {festival}.', { date: hcalGregorianText(feast.fixed - 1, { weekday: undefined }), festival: sdT(SiddurCore.yomTovName(feast).fr) })));
        const shortHavdala = sdView.ids.includes('chabbat-havdala') && sdHavdalaShort();
        if (shortHavdala) content.appendChild(sdEl('p', 'sd-fr-note', shortHavdala.note));
        if (sdHatsotView) content.appendChild(sdHatsotGuide(sdHatsotView));
        sections.forEach(section => {
            const sec = sdRenderSection(section);
            sdFoldRubrics(sec, section.id);
            sdVowelTitles(sec);
            if (sdHatsotView && sections.length > 1) sdHatsotFold(sec, section.id, sdHatsotView);
            if (extras.length) sdAddHavdalaExtras(sec, extras, extraParts);
            content.appendChild(sec);
        });
        sdAddPhonetics(content);
        sdMarkSounds(content);
        sdAddTsedaka(content);
        // Le Tikoun Haklali lu jusqu'au bout : « Fait aujourd'hui » (la marque de sa ligne dans « Tous les Téhilim »).
        const haklali = sdView.ids.includes('tikoun-haklali-fin') && tehilimHaklaliButton();
        if (haklali) content.appendChild(haklali);
        sdAddNav(wrap);
        sdAddInterFab(wrap);
        if (!bar.querySelector('.sd-parts')) { const tabs = sdPartsNav(); if (tabs) bar.insertBefore(tabs, bar.querySelector('.sd-read-prog')); }
        const screen = toolEl('screen-tool-siddur');
        if (sdRestoreTop !== null) { screen.scrollTop = sdRestoreTop; sdRestoreTop = null; }
        else { const mark = content.querySelector('.sd-omer-today'); if (mark) mark.scrollIntoView({ block: 'center' }); }
        sdUpdateReadBar();
    }).catch(() => {
        toolClear(content);
        content.appendChild(sdEl('p', 'tool-msg', t('tools.sd_load_failed')));
    });
}

// La boîte de tsédaka (js/app/tsedaka.js) : un bouton « Donner » sous la consigne de Vayévarekh David (« trois pièces à la tsédaka », rite séfarade), et un autre
// à la fin d'un office de semaine, dans tous les rites. Jamais un jour de Chabbat ou de fête, ni dans leurs offices : on n'y touche pas à l'argent.
const SD_COINS_RUBRIC = /מטבעות לצדקה|trois pièces à la tsédaka|three coins are given to charity/;
function sdTsedakaDay() { return !(sdCtx.flags.shabbat || sdCtx.flags.yomTov || sdCtx.flags.roshHashana); }
// Un office entier, pas une de ses parties lue seule : au moins la moitié de son groupe (l'Arvit 'Habad n'a qu'une partie ; un jour d'occasion en ajoute ou en retire).
function sdWeekdayOffice() {
    const ids = sdView.ids;
    if (ids.some(id => /^(chabbat-|regalim-amida|rcho-)/.test(id))) return false;
    return sdIndex.groups.some(g => SD_PRAYERS.indexOf(g.id) >= 0 && g.sections.filter(s => ids.indexOf(s.id) >= 0).length * 2 >= g.sections.length);
}
function sdTsedakaButton(cls, label, done) {
    const b = sdEl('button', 'sd-tsedaka-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.lang = UI_LANG;
    b.dir = 'ltr';
    b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => tsOpenBoxSheet(done);
    return b;
}
function sdAddTsedaka(content) {
    if (!sdTsedakaDay()) return;
    content.querySelectorAll('.sd-small-rub').forEach(r => { if (SD_COINS_RUBRIC.test(r.textContent)) r.after(sdTsedakaButton('', 'Donner', 'Reprendre la prière')); });
    if (sdWeekdayOffice()) content.appendChild(sdTsedakaButton('is-end', 'Mettre une pièce à la tsédaka', 'Terminé'));
}

// Précédent / suivant dans le groupe d'une section lue seule.
function sdAddNav(wrap) {
    if (sdView.ids.length !== 1) return;
    const found = sdFindSection(sdView.ids[0]);
    if (!found) return;
    const list = sdSingleParts(found);
    const i = list.findIndex(s => s.id === found.section.id);
    if (list.length < 2) return;
    // Deux cases côte à côte : « Précédent » à gauche, « Suivant » à droite.
    // Le nom passe à la ligne dans sa case au lieu d'empiler les boutons ;
    // une parenthèse finale devient un sous-titre.
    const nav = sdEl('nav', 'sd-nav');
    nav.setAttribute('aria-label', t('tools.sd_nav_label'));
    const go = (s, dir, cls) => {
        const b = sdEl('button', 'sd-nav-btn ' + cls);
        b.type = 'button';
        const parts = uiSplitParen(sdT(s.fr));
        b.appendChild(sdEl('span', 'sd-nav-dir', dir));
        b.appendChild(sdEl('span', 'sd-nav-name', parts.title));
        if (parts.sub) b.appendChild(sdEl('span', 'sd-nav-sub', parts.sub));
        b.onclick = () => sdOpen([s.id], s.fr, null, sdView.rayon);
        nav.appendChild(b);
    };
    if (i > 0) go(list[i - 1], '‹ ' + t('tools.sd_nav_prev'), 'sd-prev');
    if (i < list.length - 1) go(list[i + 1], t('tools.sd_nav_next') + ' ›', 'sd-next');
    wrap.appendChild(nav);
}

// --- Le rendu d'une section -------------------------------------------------------------------------------------------------------------------------
const SD_NIQQUD = /[֑-ׇ]/g;
function sdText(s) { return sdPrefs.niqqud ? s : s.replace(SD_NIQQUD, ''); }

function sdAtomsLabel(atoms) {
    return atoms.map(a => t('tools.sd_atom_' + a)).join(' / ');
}

// La classe d'une variante : on (aujourd'hui), off (pas aujourd'hui), unknown.
function sdVariantClass(mark) {
    const state = SiddurCore.evaluate(mark.atoms, sdCtx);
    if (mark.role === 'rubric') return state === 'on' ? 'sd-v is-on is-rubric' : (state === 'off' && !sdPrefs.all ? 'sd-v is-off is-rubric' : 'sd-v');
    if (state === 'on') return 'sd-v is-on';
    if (state === 'off') return sdPrefs.all ? 'sd-v' : 'sd-v is-off';
    return 'sd-v is-unknown';
}

// skipMark : les nœuds de premier niveau sont le corps d'une variante déjà mise en bloc (sdVarBlock) : on ne les estompe pas une seconde fois.
// Une variante courte qui remplace le mot précédent (« מגדיל » → « מגדול », « עושה שלום » → « עושה השלום », « האל » → « המלך ») : les jours où elle s'applique,
// on retire le mot qu'elle remplace, au lieu d'afficher les deux.
const SD_SUBSTITUTES = { 'מגדיל': 'מגדול', 'שלום': 'השלום', 'האל': 'המלך' };
function sdBareWords(s) { return SiddurCore.stripNiqqud(s).replace(/[^א-ת\s]/g, ' ').trim().split(/\s+/).filter(Boolean); }
function sdApplySubstitutions(nodes) {
    let out = null;
    nodes.forEach((n, i) => {
        if (!n.m || n.m.role !== 'self' || sdPrefs.all || SiddurCore.evaluate(n.m.atoms, sdCtx) !== 'on') return;
        const full = SiddurCore.plain(n);
        const body = sdBareWords(full.slice(full.indexOf(':') + 1));
        if (body.length !== 1) return;
        let j = i - 1;
        while (j >= 0 && sdBlank((out || nodes)[j])) j--;
        if (j < 0) return;
        const prev = (out || nodes)[j];
        const words = sdBareWords(prev.t === 'text' ? prev.v : SiddurCore.plain(prev));
        if (!words.length || SD_SUBSTITUTES[words[words.length - 1]] !== body[0]) return;
        if (!out) out = nodes.slice();
        out[j] = prev.t === 'text' ? Object.assign({}, prev, { v: prev.v.replace(/\s*[֑-ׇא-ת"']+(\s*)$/, '$1') }) : { t: 'text', v: '' };
        out[i] = Object.assign({}, n, { replaces: true });
    });
    return out || nodes;
}
// Seul : les mots araméens du Targoum (Ouva lé-Tsion) ne se disent pas : estompés, jamais retirés.
function sdAramEl(child) {
    const el = sdEl('span', 'sd-aram');
    el.title = tx('Seul : on ne dit pas le Targoum araméen.');
    el.appendChild(child);
    return el;
}
// Le gras du texte (« <b>הָשִׁיבָה</b> שׁוֹפְטֵינוּ », « <b>אַתָּה חוֹנֵן</b> לְאָדָם ») : un bloc par mot (comme le Nom divin), les espaces entre eux.
// Dans un texte justifié, Safari n'étire pas l'espace qui suit la fin d'un passage en gras : les mots autour restaient collés alors que les
// autres s'écartaient. Entre deux blocs, l'espace s'étire comme les autres, et le gras se coupe toujours entre deux mots en fin de ligne.
// Sauf si le gras ne couvre qu'une partie d'un mot (la lettre de l’acrostiche d’Achré : <b>וֶ</b>עֱזוּז) : un bloc permettrait d'aller à la
// ligne au milieu du mot. Ce morceau-là reste en ligne ; gluedBefore / gluedAfter : le texte voisin touche le gras, sans espace.
function sdBoldWords(strong, gluedBefore, gluedAfter) {
    const frag = document.createDocumentFragment();
    let word = null;
    const piece = () => { if (!word) { word = sdEl('strong', (strong.className + ' sd-b1').trim()); frag.appendChild(word); } return word; };
    Array.prototype.slice.call(strong.childNodes).forEach(n => {
        if (n.nodeType !== 3) { piece().appendChild(n); return; }
        const orig = sdOrigText.has(n) ? sdOrigText.get(n) : n.nodeValue;
        orig.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(sdTextNode(part)); word = null; } else piece().appendChild(sdTextNode(part));
        });
    });
    const inline = el => { if (el && el.nodeName === 'STRONG') el.classList.remove('sd-b1'); };
    if (gluedBefore) inline(frag.firstChild);
    if (gluedAfter) inline(frag.lastChild);
    return frag;
}
// Deux nœuds voisins appartiennent au même mot : aucun espace ni retour à la ligne entre eux.
function sdGlued(left, right) {
    if (!left || !right || left.n === 'br' || right.n === 'br') return false;
    const a = SiddurCore.plain(left), b = SiddurCore.plain(right);
    return /\S$/.test(a) && /^\S/.test(b);
}
function sdRenderNodes(nodes, parent, skipMark) {
    if (!skipMark) nodes = sdApplySubstitutions(nodes);
    nodes.forEach((node, i) => {
        const m = skipMark ? null : node.m;
        // Une variante en ligne qui ne s'applique pas aujourd'hui : on ne l'affiche pas (le texte ordinaire suffit) ; « Tout afficher » la montre.
        if (m && (m.role === 'self' || m.role === 'marker' || m.role === 'body') && !sdPrefs.all && SiddurCore.evaluate(m.atoms, sdCtx) === 'off') return;
        // Une variante courte restée dans la ligne : sa consigne hébraïque (« בעשרת ימי תשובה: ») devient une petite étiquette française.
        if (m && (m.role === 'marker' || m.role === 'self')) {
            const state = SiddurCore.evaluate(m.atoms, sdCtx);
            const full = SiddurCore.plain(node);
            if (!node.replaces) {
                const lab = sdEl('span', 'sd-v-lab' + (state === 'on' ? ' is-on' : state === 'off' && !sdPrefs.all ? ' is-off' : ''), sdCap(sdAtomsLabel(m.atoms)) + SD_COLON);
                lab.lang = UI_LANG;
                lab.dir = 'ltr';
                lab.title = full.split(':')[0].trim();
                parent.appendChild(lab);
            }
            if (m.role === 'self') {
                const body = sdEl('span', sdVariantClass(m));
                body.appendChild(sdTextNode(full.slice(full.indexOf(':') + 1).replace(/^\s+/, ' ')));
                parent.appendChild(body);
            }
            return;
        }
        let el;
        if (node.k) { const sp = sdSpecialNode(node); if (m && node.k === 'name') { const w = sdEl('span', sdVariantClass(m)); w.appendChild(sp); parent.appendChild(w); } else if (node.aram) parent.appendChild(sdAramEl(sp)); else parent.appendChild(sp); return; }
        if (node.t === 'text') {
            // Le signe d'inclinaison reste collé au mot qu'il annonce : seul au bout de la ligne précédente, on ne le voyait pas.
            // (Le signe est déjà posé : les nœuds sont parfois rendus un par un.)
            let v = node.v;
            const sign = parent.lastChild;
            if (!m && !node.aram && sign && sign.classList && sign.classList.contains('sd-bow')) {
                const word = /^\S*/.exec(v)[0];
                if (word) {
                    const w = sdEl('span', 'sd-bow-word');
                    parent.replaceChild(w, sign);
                    w.append(sign, sdTextNode(word));
                    v = v.slice(word.length);
                    if (!v) return;
                }
            }
            const text = sdTextNode(v);
            if (node.aram && !m) { parent.appendChild(sdAramEl(text)); return; }
            if (m) { el = sdEl('span', sdVariantClass(m)); el.appendChild(text); } else { parent.appendChild(text); return; }
        } else if (node.n === 'br') {
            parent.appendChild(document.createElement('br'));
            return;
        } else {
            // <small> : une consigne (sans voyelles) passe en police d'interface ; un texte de prière en <small> (vocalisé) garde presque sa taille.
            // Une consigne courte restée dans la ligne, sans voyelles et sans variante : sa traduction française (sauf si l'on a demandé les consignes en hébreu).
            // « מלעיל » / « מלרע » (place de l'accent de « נא ») : inutiles pour presque tous les fidèles et encombrants, on ne les montre pas (sauf consignes en hébreu).
            if (node.n === 'small' && !m && !sdPrefs.heRub && /^(מלעיל|מלרע)$/.test(SiddurCore.plain(node).trim())) return;
            // « בקטע זה המילים בארמית נאמרות בלחש » : sur sa propre ligne (en ligne, elle se coupait en fin de ligne et les mots araméens s'intercalaient) ; seul, elle dit qu'on saute le Targoum.
            if (node.n === 'small' && !m && SiddurMinyanCore.isAramaicRubric(SiddurCore.stripNiqqud(SiddurCore.plain(node)))) {
                const r = sdEl('span', 'sd-small sd-small-rub sd-aram-note', sdPrefs.alone ? SiddurMinyanCore.ARAMAIC_RUBRIC_ALONE : sdInlineRubricFr(SiddurCore.plain(node)) || SiddurCore.plain(node));
                r.lang = UI_LANG; r.dir = 'ltr';
                parent.appendChild(r);
                return;
            }
            // Une consigne liée au jour (« בעשרת ימי תשובה מוסיפים: ») se traduit comme les autres ; elle garde la couleur de son état.
            const rub = !m || m.role === 'rubric';
            const inlineFr = node.n === 'small' && rub && !sdPrefs.heRub && !SD_HAS_NIQQUD.test(SiddurCore.plain(node)) ? sdInlineRubricFr(SiddurCore.plain(node)) : null;
            // La consigne des trois pas en arrière après le Kaddich : sur sa propre ligne, avant Ossé chalom (en ligne, il s'intercalait dans le texte hébreu).
            // Une longue consigne aussi : en ligne, elle s'étirait sur la largeur du texte justifié.
            const ownLine = inlineFr && (inlineFr.length > 90 || /^האומרים קדיש פוסעים שלוש פסיעות לאחור$/.test(SiddurCore.plain(node).replace(/\s+/g, ' ').trim()));
            if (inlineFr) { const r = sdEl('span', 'sd-small sd-small-rub' + (ownLine ? ' sd-rub-line' : '') + (inlineFr.length > 90 ? ' sd-rub-long' : '') + (m ? ' ' + sdVariantClass(m) : ''), inlineFr); r.lang = UI_LANG; r.dir = 'ltr'; parent.appendChild(r); return; }
            const split = node.n === 'small' && !m && !sdPrefs.heRub ? sdSplitRubricFr(SiddurCore.plain(node)) : null;
            // של ארץ ישראל: גַפְנָהּ, le mot qui remplace הַגֶּפֶן pour un vin d'Israël. Il reste dans la ligne, entre parenthèses, juste après
            // le mot qu'il remplace (sur sa propre ligne, la consigne se détachait de son mot et semblait répétée).
            if (split && split.rest && /^של ארץ ישראל:/.test(SiddurCore.plain(node).trim())) {
                const r = sdEl('span', 'sd-small sd-small-rub', '(' + split.fr); r.lang = UI_LANG; r.dir = 'ltr';
                const h = sdEl('strong', 'sd-small sd-small-text'); h.lang = 'he'; h.dir = 'rtl'; h.appendChild(sdTextNode(split.rest.replace(/:$/, '')));
                const end = sdEl('span', 'sd-small sd-small-rub', ')');
                const alt = sdEl('span', 'sd-wine-alt'); alt.dir = 'ltr';   // un seul bloc isolé : sinon les parenthèses s'affichent de travers dans l'hébreu
                alt.append(r, ' ', h, end);
                parent.append(' ', alt, /:$/.test(split.rest) ? ':' : '');
                return;
            }
            if (split) {
                // split.fr finit déjà par deux-points quand la consigne le portait : on ne le double pas. Avec du texte hébreu derrière, la consigne a sa propre ligne, alignée à gauche.
                const r = sdEl('span', 'sd-small sd-small-rub' + (split.rest || split.fr.length > 90 ? ' sd-rub-line' : '') + (split.fr.length > 90 ? ' sd-rub-long' : ''), split.fr + (split.rest && !/:\s*\)?$/.test(split.fr) ? SD_COLON : '')); r.lang = UI_LANG; r.dir = 'ltr'; parent.appendChild(r);
                if (split.rest) { const h = sdEl('strong', 'sd-small sd-small-text'); h.lang = 'he'; h.dir = 'rtl'; h.appendChild(sdTextNode(' ' + split.rest)); parent.appendChild(h); }
                if (split.tail) parent.appendChild(document.createTextNode(split.tail));
                return;
            }
            const smallCls = SD_HAS_NIQQUD.test(SiddurCore.plain(node)) ? 'sd-small sd-small-text' : 'sd-small sd-small-rub';
            el = sdEl(node.n === 'b' ? 'strong' : 'span', node.n === 'small' ? smallCls : node.n === 'big' ? 'sd-big' : '');
            if (m) el.className = (el.className + ' ' + sdVariantClass(m)).trim();
            sdRenderNodes(node.c, el);
            if (node.n === 'b' && !m) { parent.appendChild(sdBoldWords(el, sdGlued(nodes[i - 1], node), sdGlued(node, nodes[i + 1]))); return; }
        }
        if (m) {
            const state = SiddurCore.evaluate(m.atoms, sdCtx);
            if (state === 'off' && m.role !== 'rubric' && !sdPrefs.all) el.title = t('tools.sd_variant_off_title', { what: sdAtomsLabel(m.atoms) });
            if (state === 'on' && m.role !== 'rubric') el.title = t('tools.sd_variant_on_title', { what: sdAtomsLabel(m.atoms) });
        }
        parent.appendChild(el);
    });
}

// --- Variantes et consignes (refonte, étape 2) ------------------------------------------------------------------------------------------
// La variante du jour est en taille normale dans un bloc doré ; une variante qui ne s'applique pas est repliée sur une ligne (son nom en
// français et ses premiers mots), avec, s'il y en a une, la règle en cas d'erreur. Les consignes du livre (hébreu sans voyelles) sont montrées
// par leur traduction française (data/siddur/fr/). Rien n'est supprimé : tout se déplie, et « Tout afficher » montre tout comme le livre.
const SD_HAS_NIQQUD = /[\u05B0-\u05BD\u05BF-\u05C7]/;      // sans le maqaf « ־ » (trait d'union : une consigne qui en a une reste une consigne)
// Une consigne qui cite quelques mots vocalisés (un Nom divin, un verset) : peu de voyelles par rapport aux lettres.
const sdFewVowels = s => { const v = (s.match(/[\u05B0-\u05BD\u05BF-\u05C7]/g) || []).length, l = (s.match(/[א-ת]/g) || []).length; return l > 0 && v / l < 0.15; };
// Les consignes courtes restées dans une ligne de prière (« ואומר בלחש », « קהל: », « ג״פ »…) : leur traduction française. Clé : l'hébreu sans parenthèses,
// guillemets normalisés, sans « : » final (on le remet). Ce que la liste ne connaît pas reste en hébreu.
const SD_INLINE_RUBRICS = {
    'ואומר בלחש': 'À voix basse', 'בלחש': 'À voix basse', 'בקול': 'À voix haute', 'יפסיק מעט': 'On marque une courte pause',
    'בקטע זה המילים בארמית נאמרות בלחש': 'Dans ce passage, les mots en araméen se disent à voix basse',
    'בחזרת הש"ץ כשהוא אומר מודים, הקהל אומרים': 'Pendant la répétition de l\'officiant, l\'assemblée dit',
    'שתי פעמים': 'Deux fois', 'ב\' פעמים': 'Deux fois', 'ג"פ': 'Trois fois', 'ג\' פעמים': 'Trois fois',
    'קהל': 'Assemblée', 'הקהל': 'L\'assemblée', 'חזן': 'Officiant', 'אבל': 'Endeuillé', 'קהל וחזן': 'Assemblée et officiant', 'קהל ואבל': 'Assemblée et endeuillé',
    'והקהל עונים': 'L\'assemblée répond', 'ועונים הקהל': 'L\'assemblée répond', 'הקהל עונים': 'L\'assemblée répond', 'והציבור עונים': 'L\'assemblée répond',
    'ועונים': 'Et l\'on répond', 'ומשיבים': 'Et l\'on répond',
    'ואומר החזן': 'L\'officiant dit', 'וחוזר החזן': 'L\'officiant répète', 'המברך אומר': 'Celui qui dirige dit',
    'מסובים עונים': 'Les convives répondent', 'המסובים עונים': 'Les convives répondent', 'ומי שלא אכל עונה': 'Celui qui n\'a pas mangé répond',
    'משתחוה בברוך וזוקף בשם': 'On s\'incline à « Baroukh » et l\'on se redresse au Nom',
    'האומרים קדיש פוסעים שלוש פסיעות לאחור': 'Ceux qui disent le Kaddich font trois pas en arrière',
    'ויש המוסיפים': 'Certains ajoutent', 'וי"א גם': 'Certains disent aussi', 'או': 'ou',
    'יקבץ הציציות בידו השמאלית וישימן כנגד לבו': 'On rassemble les tsitsit de la main gauche et on les place contre son cœur',
    'יסתכל בציציות שבידיו, יעבירם על גבי עיניו וינשקם – שתי פעמים': 'On regarde les tsitsit qu\'on tient, on les passe sur les yeux et on les embrasse, deux fois',
    'יעביר הציציות על גבי עיניו וינשקם': 'On passe les tsitsit sur les yeux et on les embrasse', 'ידגיש את האות ז': 'On insiste sur le zaïn',
    'כשאומר לעד ינשק הציציות שבידיו, יעבירם על גבי עיניו ויניחם מידיו': 'En disant « à jamais », on embrasse les tsitsit, on les passe sur les yeux et on les lâche',
    'בחו"ל': 'En diaspora', 'בחוץ לארץ מוסיפים': 'En diaspora, on ajoute',
    // Brit Mila, Chéva Brakhot, Téfilat Haderekh, térouma et maassérot : les consignes courtes au milieu des textes (le texte à dire, lui, reste en hébreu)
    'ויענה': 'Il répond', 'ואומר לו הכהן': 'Le Cohen lui dit', 'ועונה האב': 'Le père répond', 'ואחר כך ישאל הכהן לאם הילד': 'Ensuite le Cohen demande à la mère de l\'enfant',
    'והיא עונה': 'Elle répond', 'אחר־כך יאמר הכהן': 'Ensuite le Cohen dit', 'אחרכך יאמר הכהן': 'Ensuite le Cohen dit',
    'עונים': 'On répond', 'אם חוזר בו ביום מוסיף': 'S\'il revient le jour même, il ajoute',
    'אם מעשר כמה מינים יחד יאמר': 'Si l\'on prélève plusieurs espèces ensemble, on dit', 'ביותר ממין אחד יאמר': 'Pour plus d\'une espèce, on dit',
    'וכשהאב הוא מברך אומר': 'Et quand c\'est le père qui bénit, il dit', 'ואביו יאמר': 'et son père dira',
    'נותן יין באצבעו בפי התינוק, וכן בפעם השניה כשחוזר לומר "ואומר לך"': 'On met du vin avec le doigt dans la bouche de l\'enfant, et de même la seconde fois quand on répète « et je te dis »',
    // Consignes courtes au milieu des textes (tous rites) : leur traduction française
    'וממשיך הושיענו ...': 'Et l\'on continue : « Hochiénou… »', 'ואחר כך יאמר את התפלה לעלוי הנשמות': 'Ensuite on dit la prière pour l\'élévation des âmes', 'על חמשת מיני דגן—': 'Pour les cinq espèces de céréales —',
    'על היין—': 'Pour le vin —', 'על פירות משבעת המינים—': 'Pour les fruits des sept espèces —', 'של ארץ ישראל': 'Vin d\'Israël',
    'בחנוכה אומרים': 'À Hanouka, on dit', 'בפורים אומרים': 'À Pourim, on dit', 'בראש חדש': 'À Roch \'Hodech', 'בחוה"מ פסח': 'À \'Hol haMoèd Pessah',
    'בחוה"מ סוכות': 'À \'Hol haMoèd Souccot', 'בעשרה': 'À dix', 'האומרים קדיש – אומרים': 'Ceux qui disent le Kaddich disent',
    'פלוני בן פלוני': 'un tel fils d\'un tel', 'לפלוני בן פלוני': 'pour un tel fils d\'un tel', 'פלוני בן פלונית': 'un tel fils d\'une telle',
    'פלונית בת פלוני': 'une telle fille d\'un tel', 'פלוני ופלוני': 'un tel et un tel', 'פלוני': 'un tel',
    'פלונית': 'une telle', 'פלונית בת פלונית': 'une telle fille d\'une telle', 'פב"פ': 'un tel fils d\'un tel',
    'עד כאן מעומד': 'Jusqu\'ici, debout', 'ילדים האוכלים ביו"כ': 'Enfants qui mangent à Yom Kippour', 'נוהגים לכרוע מעט מול הספר תורה': 'On a l\'usage de s\'incliner légèrement devant le rouleau de la Torah',
    'לש"ע וש"ת': 'Pour Chémini Atséret et Sim\'hat Torah', 'לר"ה': 'Pour Roch Hachana', 'בשמ"ע ובש"ת': 'À Chémini Atséret et à Sim\'hat Torah',
    'בר"ה': 'À Roch Hachana', 'בש"ת': 'Pendant Chabbat Chouva', 'בעש"ת': 'Pendant les dix jours de pénitence',
    'אם אכל מזונות': 'Si l\'on a mangé des mézonot', 'אם שתה יין': 'Si l\'on a bu du vin', 'פירות שבעת המינים': 'Fruits des sept espèces',
    'אם אכל מזונות יאמר': 'Si l\'on a mangé des mézonot, on dit', 'אם שתה יין יאמר': 'Si l\'on a bu du vin, on dit', 'י"ז בתמוז': '17 Tamouz',
    'ט\' באב': '9 Av', 'צום גדליה': 'jeûne de Guédalia', 'עשרה בטבת': '10 Tévet',
    'אם סיים לפני השליח ציבור – עונה אמן אחריו': 'S\'il a terminé avant l\'officiant, il répond « Amen » après lui', 'אומר העולה': 'Celui qui est appelé à la Torah dit', 'ואומר העולה': 'Et celui qui est appelé à la Torah dit',
    'וחוזר העולה': 'Et celui qui est appelé à la Torah répète', 'והעולה חוזר': 'Et celui qui est appelé à la Torah répète', 'אחד כנגד זכור ואחד כנגד שמור': 'l\'un pour « Zakhor », l\'autre pour « Chamor »',
    'אם אין לו הדס יקח מיני בשמים אחרים': 'S\'il n\'a pas de myrte, qu\'il prenne d\'autres plantes odorantes', 'לוי - חוזר מ"ואמרת להם"': 'Lévi : on reprend à « Véamarta lahem »', 'לעיל בצום גדליה': 'voir plus haut, au jeûne de Guédalia',
    'לעיל': 'Voir plus haut', 'אם חל בשבת יוסיף': 'Si c\'est Chabbat, on ajoute', 'מנהג ירושלים לומר בערבית של תשעה באב נחם': 'Usage de Jérusalem : à l\'office du soir du 9 Av, on dit « Na\'hem »',
    'וממשיך: את צמח ...': 'Et l\'on continue : « Et Tsémah… »', 'וממשיכים: את צמח...': 'Et l\'on continue : « Et Tsémah… »', 'וממשיכים "את צמח" וכו\'..': 'Et l\'on continue : « Et Tsémah… »',
    'בתשעה באב מוסיפים': 'Le 9 Av, on ajoute', 'ידלג ג"פ': 'On saute trois fois', 'שלוש פעמים': 'Trois fois',
    'שלש פעמים': 'Trois fois', 'שבע פעמים': 'Sept fois', 'ואומרים ג\' פעמים': 'On dit trois fois',
    'ואם היה ער כל הלילה – לא יברך אלא יטול בלא ברכה': 'si l\'on est resté éveillé toute la nuit, on ne dit pas la bénédiction : on se lave les mains sans bénédiction', 'חוץ מז\' מינים': 'sauf les sept espèces', 'חוץ מן היין': 'sauf le vin',
    '4 דקות, וי"א 8 דקות': '4 minutes, selon certains 8 minutes', 'המופיע בתפילת ערבית של חול': 'qui figure dans l\'office du soir de la semaine', 'באמרו "ופרש עלינו" יעמוד ויכוון לקבל תוספת נשמה': 'En disant « Ouféros alénou », on se lève avec l\'intention de recevoir l\'âme supplémentaire',
    'קודם שיר השירים אומרים פסוק זה': 'Avant le Cantique des Cantiques, on dit ce verset', 'ואומר המקדש': 'Et celui qui fait le Kiddouch dit', 'בתיבת איה יכוון לקבל תוספת נשמה דבחינת היום': 'Au mot « Ayé », on a l\'intention de recevoir l\'âme supplémentaire propre au jour',
    'אומר פסוק "ואמרתם" ז\' פעמים, וי"א אותו כמנין בני הבית': 'On dit sept fois le verset « Véamartem » ; certains le disent autant de fois qu\'il y a de personnes dans la maison', 'ג\' פעמים - בבית שאין שלום בית רח"ל לא יאמרו - רבי מרדכי שרעבי זצוק"ל': 'Trois fois — dans une maison sans paix conjugale, que Dieu nous en préserve, on ne le dit pas — Rabbi Mordekhaï Charabi', 'ואחר כך אומר הש"צ חצי קדיש ...': 'Ensuite l\'officiant dit le demi-Kaddich…',
    'ויאמר החזן קדיש תתקבל': 'Et l\'officiant dit le Kaddich « Titkabal »', 'כשיאמר "בכל" יתן שלוש מטבעות לצדקה, שתי הפרוטות הראשונות בבת אחת, וח"כ השלישית': 'En disant « Bakol », on donne trois pièces à la tsédaka : les deux premières ensemble, puis la troisième', 'בימים א ג ד ו ממשיכים יהי חסדך .. ואשרי': 'Le dimanche, le mardi, le mercredi et le vendredi, on continue avec « Yehi \'hasdékha… » puis « Achré »',
    'בלילות החול אומרים': 'Les nuits de semaine, on dit', 'בלילות שבת וימים טובים אומרים': 'Les nuits de Chabbat et de Yom Tov, on dit', 'יש להשתדל בכל עוז שלא להפסיק בדיבור בין ברכת "המפיל" לשינה, זולת בפסוקי "קריאת שמע" ושאר פסוקים שנוהגים לומר. ואם עבר ודיבר, אין ברכתו לבטלה, ואינו חוזר ומברך. ואם צמא למים רשאי לברך "ברכת הנהנין" ולשתות אחר ברכת "המפיל". וכן רשאי לברך ברכת "אשר יצר" אחר ברכת "המפיל". וכן מותר לדבר לצורך גדול, כגון להשתיק תינוק המפריעו לישון (יחו"ד ח"ג)': 'Il faut faire tout son possible pour ne pas parler entre la bénédiction « Hamapil » et le sommeil, sauf pour les versets du Chéma et les autres versets que l\'on a l\'usage de dire. Si l\'on a parlé, la bénédiction n\'est pas vaine et l\'on ne la répète pas. Si l\'on a soif, on peut dire la bénédiction sur la boisson et boire après « Hamapil » ; de même on peut dire « Acher yatsar ». On peut aussi parler pour un besoin important, par exemple pour calmer un bébé qui empêche de dormir',
    'אם ישן אחר חצות הלילה יאמר ברכת המפיל ללא שם ומלכות': 'Si l\'on a dormi après minuit, on dit la bénédiction « Hamapil » sans le Nom ni la Royauté', 'וחוזר ואומר': 'Et l\'on répète', 'וחוזר': 'Et l\'on répète',
    'ידגיש את הט\' של מטתו': 'On appuie sur le « Tet » de « mitato »', 'טוב לומר פסוקים אלו לפני יושב בסתר עליון': 'Il est bon de dire ces versets avant « Yochev bésséter Elyon »', 'ואומרים המנחמים': 'Les consolateurs disent',
    'אם הם שלושה אומרים': 'S\'ils sont trois, ils disent', 'כשיאמר תיבת "את" ימזוג הכוס': 'En disant le mot « Et », on verse le vin dans la coupe', 'בימים המיוחדים: תיקון לאה, בימי בין המיצרים: תיקון רחל': 'Les jours spéciaux : Tikoun Léa ; pendant les Trois Semaines (Bein haMétsarim) : Tikoun Ra\'hel',
    'הש"ץ אומר': 'L\'officiant dit', 'ואם הם שנים או יותר': 'S\'ils sont deux ou plus', 'כל זה יאמר ג\' פעמים.': 'On dit tout cela trois fois.',
    'בחוץ לארץ מתחילים': 'En diaspora, on commence', 'כשקורין אותו לתורה יאמר זה': 'Quand on est appelé à la Torah, on dit ceci', 'יברך על הכוס ויאמר': 'On bénit la coupe et l\'on dit',
    'אם דעתו לחזור מיד אומר': 'S\'il compte revenir tout de suite, il dit', 'המוהל מברך': 'Le Mohel bénit', 'והעומדים שם עונים': 'Et les personnes présentes répondent',
    'ואומר לחברו': 'Il dit à son prochain', 'וחברו משיב': 'Son prochain répond', 'בימות החמה': 'En été',
    'בימות הגשמים': 'En hiver', 'לפני אכילת לחם נוטל את ידיו ואומר': 'Avant de manger du pain, on se lave les mains et l\'on dit', 'על הלחם מברך': 'Sur le pain, on bénit',
    'על תבשיל מחמשת מיני דגן ועל מיני מאפה מברך': 'Sur un plat des cinq espèces de céréales et sur les pâtisseries, on bénit', 'על היין מברך': 'Sur le vin, on bénit', 'על כל פרי העץ מברך': 'Sur tout fruit de l\'arbre, on bénit',
    'על פרי האדמה מברך': 'Sur un fruit de la terre, on bénit', 'על בשר ודגים. חלב וביצה וגבינה. כמהין ופטריות וכדומה. גם על המשקים חוץ מיין אומר': 'Sur la viande et le poisson, le lait, les œufs et le fromage, les truffes et les champignons et autres, ainsi que sur les boissons autres que le vin, on dit', 'יחיד אומר': 'L\'individu dit',
    'שליח ציבור': 'L\'officiant', 'לשבת': 'Pour Chabbat', 'לשלש רגלים': 'Pour les trois fêtes de pèlerinage',
    'לבן': 'Pour un fils', 'לבת': 'Pour une fille', 'כשמכניסים ס"ת להיכל אומרים': 'Quand on remet le rouleau de la Torah dans l\'arche, on dit',
    'אחר ברכות ההפטרה אומרים': 'Après les bénédictions de la Haftara, on dit', 'יחיד המתפלל בביתו אינו אומר יקום פורקן זה ולא מי שברך': 'Celui qui prie seul chez lui ne dit ni ce « Yekoum Pourkan » ni le « Mi chébérakh »', 'ברכה לקהל': 'Bénédiction pour la communauté',
    'קודם פתיחת הארון אומרים': 'Avant d\'ouvrir l\'arche, on dit', 'כשפותחין ארון הקודש אומרים': 'Quand on ouvre l\'arche sainte, on dit', 'החזן מניח את ספר התורה על הבימה ואומר': 'L\'officiant pose le rouleau de la Torah sur la table de lecture et dit',
    'העולה מברך': 'Celui qui est appelé à la Torah bénit', 'והקהל עונין': 'Et l\'assemblée répond', 'והעולה חוזר ואומר': 'Et celui qui est appelé à la Torah répète',
    'ואח"כ מברך': 'Ensuite il bénit', 'אחר קריאת התורה מברך העולה': 'Après la lecture de la Torah, celui qui est appelé bénit', 'ברכת הגומל': 'Bénédiction de Haguomel',
    'הקהל עונה אמן. ואומרים': 'L\'assemblée répond « Amen ». Et l\'on dit', 'ליולדת זכר': 'Pour une femme qui a accouché d\'un garçon', 'ליולדת נקבה': 'Pour une femme qui a accouché d\'une fille',
    'כשמגביהים ס"ת מביטים על הכתב של הספר ואומרים': 'Quand on lève le rouleau de la Torah, on regarde l\'écriture du rouleau et l\'on dit', 'קודם קריאת ההפטרה יברך המפטיר ברכה זו': 'Avant la lecture de la Haftara, celui qui la lit dit cette bénédiction', 'אחרי קריאת ההפטרה אומר המפטיר ברכות אלו': 'Après la lecture de la Haftara, celui qui l\'a lue dit ces bénédictions',
    'וממשיכים "רצה"': 'Et l\'on continue « Retsé »', 'נשים אומרות': 'Les femmes disent', 'מא\' אלול עד אחר שמיני עצרת אומרים מזמור זה': 'Du 1er Eloul jusqu\'après Chémini Atséret, on dit ce psaume',
    'כאן צריך להפסיק': 'Il faut s\'arrêter ici', 'ברוב קהילות ארה"ב': 'Dans la plupart des communautés des États-Unis', 'נוסח הגר"א ומנהג ארץ ישראל': 'Texte du Gaon de Vilna et usage de la terre d\'Israël',
    'ויש נוהגין שהכהנים אומרים בלחש': 'Certains ont l\'usage que les Cohanim le disent à voix basse', 'החזן בלחש': 'L\'officiant, à voix basse', 'החזן בקול רם': 'L\'officiant, à voix haute',
    'הקהל עונה': 'L\'assemblée répond', 'הכהנים': 'Les Cohanim', 'החזן ממשיך מיד': 'L\'officiant continue aussitôt',
    'יש נוהגין שהקהל אומר': 'Certains ont l\'usage que l\'assemblée dise', 'ועוד שהכהנים אומרים': 'Et de plus, les Cohanim disent', 'קדיש יתום': 'Kaddich des endeuillés',
    'הש"ץ אומר קדיש שלם': 'L\'officiant dit le Kaddich complet', 'ע"כ מה שמוסיפין בשני ובחמישי': 'Fin de ce que l\'on ajoute le lundi et le jeudi', 'בראשון בשבת': 'Le dimanche',
    'בשני בשבת': 'Le lundi', 'בשלישי בשבת': 'Le mardi', 'ברביעי בשבת': 'Le mercredi',
    'בחמישי בשבת': 'Le jeudi', 'בשישי בשבת': 'Le vendredi', 'לשליח ציבור': 'À l\'officiant',
    'ואומר השליח צבור חצי קדיש': 'L\'officiant dit le demi-Kaddich', 'יש המוסיפים': 'Certains ajoutent', 'יש אומרים': 'Certains disent',
    'יש נוהגים לומר': 'Certains ont l\'usage de dire', 'יש מוסיפים': 'Certains ajoutent', 'ואומר השליח ציבור קדיש': 'L\'officiant dit le Kaddich',
    'ואומרים קדיש יהא שלמא': 'On dit le Kaddich « Yéhé Chelama »', 'הבי"ת בדגש קל': 'Le « Bet » avec un dagech léger', 'כך גרס הרע"ב, ויש גורסים להפך': 'ainsi lit Rabbi Ovadia de Bartenura ; d\'autres lisent l\'inverse',
    'מזמור ליום ראשון': 'Psaume du premier jour', 'מזמור כנגד יום ראשון': 'Psaume correspondant au premier jour', 'מזמור ליום שני': 'Psaume du deuxième jour',
    'מזמור כנגד יום שני': 'Psaume correspondant au deuxième jour', 'מזמור ליום שלישי': 'Psaume du troisième jour', 'מזמור כנגד יום שלישי': 'Psaume correspondant au troisième jour',
    'מזמור ליום רביעי': 'Psaume du quatrième jour', 'מזמור כנגד יום רביעי': 'Psaume correspondant au quatrième jour', 'מזמור ליום חמישי': 'Psaume du cinquième jour',
    'מזמור כנגד יום חמישי': 'Psaume correspondant au cinquième jour', 'מזמור ליום ששי': 'Psaume du sixième jour', 'מזמור כנגד יום שישי': 'Psaume correspondant au sixième jour',
    'ליל א': 'Nuit 1', 'ליל ב': 'Nuit 2', 'ליל ג': 'Nuit 3',
    'ליל ד': 'Nuit 4', 'ליל ה': 'Nuit 5', 'ליל ו': 'Nuit 6',
    'ליל ז': 'Nuit 7', 'משנה א': 'Michna 1', 'משנה ב': 'Michna 2',
    'משנה ג': 'Michna 3', 'משנה ד': 'Michna 4', 'משנה ה': 'Michna 5',
    'משנה ו': 'Michna 6', 'משנה ז': 'Michna 7', 'משנה ח': 'Michna 8',
    'ואם מקדש בכסף יאמר': 'Si l\'on fiance avec de l\'argent, on dit', 'מלמטה למעלה': 'de bas en haut', 'השייכת לאותו הלילה': 'propre à cette nuit',
    'הש"ץ חוזר ואומר': 'L\'officiant répète et dit', 'פוסעים שלוש פסיעות לאחור': 'On fait trois pas en arrière', 'מתוך תפילת שמונה עשרה': 'Extrait de la Amida',
    'ר"ת רפאל אוריאל מיכאל': 'Initiales de Raphaël, Ouriel, Mikhaël'
};
// Consignes ajoutées après un tour complet du Siddour (Roch Hachana, Haggada de Pessah, Chabbat, Hanouka…) : celles qui restaient en hébreu.
// Même clé que ci-dessus. Traductions à relire par un rav (note pour le développeur : elle ne s'affiche pas dans l'application).
Object.assign(SD_INLINE_RUBRICS, {
    'כשאומר "עננו" יזהר מאד שלא להדגיש הנו"ן, שלא ישמע מלשון עינוי חלילה': 'En disant « Anénou », bien veiller à ne pas appuyer sur le noun : on y entendrait le mot « souffrance », à D. ne plaise',
    'בשבת כשאומר איה, יכוון לקבל תוספת נשמה יתירה': 'Le Chabbat, en disant « Ayé », on pense à recevoir l\'âme supplémentaire',
    'בתיבת אחד יכוון שהוא מוכן למסור נפשו על קידוש השם': 'Au mot « É\'had », on pense que l\'on est prêt à donner sa vie pour sanctifier le Nom',
    'בשבת יום טוב אין אומרים פסוק זה': 'Le Chabbat et les jours de fête, on ne dit pas ce verset',
    'בשבת תשובה': 'Le Chabbat Chouva',
    'עמידה לליל שבת': 'Amida du vendredi soir',
    'יניח הכוס מידו ויגלה את המצות.': 'On repose la coupe et l\'on découvre les matsot.',
    'מחזיר את הקערה אל השולחן. המצות תהיינה מגלות בשעת אמירת ההגדה.': 'On remet le plateau sur la table. Les matsot restent découvertes pendant la lecture de la Haggada.',
    'מוזגים כוס שלישי ומברכים ברכת המזון.': 'On verse la troisième coupe et l\'on dit le Birkat hamazon.',
    'שלשה שאכלו כאחד חיבים לזמן והמזמן פותח': 'Trois personnes qui ont mangé ensemble doivent faire le Zimoun ; celui qui le conduit commence',
    'ושותה בהסיבת שמאל.': 'On boit accoudé à gauche.',
    'כל אחד מהמסבים לוקח כזית מן המצה השלישית עם כזית מרור, כורכים יחד, אוכלים בהסבה ובלי ברכה. לפני אכלו אומר.': 'Chaque convive prend un kazaït de la troisième matsa avec un kazaït de maror ; on les réunit et on les mange accoudé, sans bénédiction. Avant de manger, on dit :',
    'כל אחד מהמסבים לוקח כזית מרור, מטבלו בחרוסת, מנער החרוסת, מברך ואוכל בלי הסבה.': 'Chaque convive prend un kazaït de maror, le trempe dans le \'harosset, secoue le \'harosset, dit la bénédiction et mange sans s\'accouder.',
    'יקח המצות בסדר שהניחן, הפרוסה בין שתי השלמות, יאחז שלשתן בידו ויברך "המוציא" בכוונה על העליונה, ו"על אכילת מצה" בכוונה על הפרוסה. אחר כך יבצע כזית מן העליונה השלמה וכזית שני מן הפרוסה, ויטבלם במלח, ויאכל בהסבה שני הזיתים': 'On prend les matsot dans l\'ordre où on les a posées, la matsa brisée entre les deux entières. On les tient toutes les trois et l\'on dit « Hamotsi » en pensant à celle du haut, puis « Al akhilat matsa » en pensant à la matsa brisée. On prend ensuite un kazaït de celle du haut et un second de la brisée, on les trempe dans le sel et on mange les deux accoudé',
    'בליל ראשון אומרים': 'Le premier soir, on dit',
    'בחלק מהמהדורות': 'Dans certaines éditions',
    'בתענית ציבור אומר כאן הש"ץ': 'Les jours de jeûne public, l\'officiant dit ici',
    'אוחז המצה בידו ומראה אותה למסובין': 'On tient la matsa à la main et on la montre aux convives',
    'אוחז המרור בידו ומראה אותו למסובין': 'On tient le maror à la main et on le montre aux convives',
    'אוכלים ושותים.': 'On mange et l\'on boit.',
    'אומרים לג\' גברי': 'On le dit à trois personnes',
    'אחר התפילה אומרים': 'Après la prière, on dit',
    'אחר כך אומרים': 'Ensuite on dit',
    'אחר שעשה צרכיו ונטל ידיו מברך.': 'Après s\'être soulagé et lavé les mains, on bénit.',
    'אחרי החזרה אומרים "אבינו מלכנו"': 'Après la répétition, on dit « Avinou Malkénou »',
    'אחרי החזרה אומרים "אבינו מלכנו" גם אם חל בשבת': 'Après la répétition, on dit « Avinou Malkénou », même si c\'est Chabbat',
    'אחרי חזרת הש"ץ אומרים': 'Après la répétition de l\'officiant, on dit',
    'אחרכך יטול מים אחרונים על אצבעותיו וינגבם, ויאמר': 'Ensuite on se lave les doigts avec l\'eau finale, on les essuie, et l\'on dit',
    'אחרכך יקח דגים ויאמר': 'Ensuite on prend du poisson et l\'on dit',
    'אלא מתחילים': 'mais on commence',
    'אם אכל פירות משבעת מינים יאמר': 'Si l\'on a mangé des fruits des sept espèces, on dit',
    'אם הם שלשה אומר המברך': 'S\'ils sont trois, celui qui dirige la bénédiction dit',
    'אם חל בחול אומרים': 'Si c\'est un jour de semaine, on dit',
    'אם חל בחול אומרים מכאן': 'Si c\'est un jour de semaine, on dit à partir d\'ici',
    'אם חל בחול מתחילים מכאן': 'Si c\'est un jour de semaine, on commence ici',
    'אם חל בחול מתחילין כאן': 'Si c\'est un jour de semaine, on commence ici',
    'אם חל בשבת אומר הש"ץ עם הקהל בקול רם ומעומד': 'Si c\'est Chabbat, l\'officiant le dit avec l\'assemblée, à voix haute et debout',
    'אם חל בשבת אומרים': 'Si c\'est Chabbat, on dit',
    'אם חל בשבת מוסיפים': 'Si c\'est Chabbat, on ajoute',
    'אם חל בשבת מתחילין מכאן': 'Si c\'est Chabbat, on commence ici',
    'אם חל יום טוב בחול מתחילים מכאן': 'Si la fête tombe en semaine, on commence ici',
    'אם יש עשרה אומר': 'S\'ils sont dix, on dit',
    'אם מברכים על הכוס, אומר המזמן': 'Si l\'on bénit sur la coupe, celui qui invite dit',
    'בחוה"מ סוכות—': 'À \'Hol haMoèd Souccot —',
    'בחוה"מ פסח—': 'À \'Hol haMoèd Pessah —',
    'בחול מתחילין': 'En semaine, on commence',
    'בחורף': 'En hiver',
    'בחזרה אומר החזן תפלה זו': 'Pendant la répétition, l\'officiant dit cette prière',
    'בחזרת הש"ץ אומרים': 'Pendant la répétition de l\'officiant, on dit',
    'בחנוכה ופורים אומרים כאן ועל הנסים': 'À Hanouka et à Pourim, on dit ici « Véal hanissim »',
    'ביום ב\' של ראשהשנה יש נוהגים לומר פיוט זה במקום "עת שערי"': 'Le 2e jour de Roch Hachana, certains ont l\'usage de dire ce piyout à la place de « Et chaaré »',
    'ביום ראשון של ראשהשנה יש נוהגים לומר פסוקים אלו לפני מוסף': 'Le 1er jour de Roch Hachana, certains ont l\'usage de dire ces versets avant Moussaf',
    'ביום שמתפללים בו מוסף —': 'Les jours où l\'on prie Moussaf —',
    'בימים שאין אומרים תחנון אין אומרים': 'Les jours où l\'on ne dit pas Tahanoun, on ne dit pas',
    'בין תש"ת לתר"ת': 'Entre Tachat et Tarat',
    'בין תשר"ת לתש"ת': 'Entre Tachrat et Tachat',
    'בליל ראשון (ושני בחוץ לארץ) אם לא אמר יעלה ויבא חוזר לראש': 'La première nuit (et la deuxième en diaspora), si l\'on n\'a pas dit « Yaalé véyavo », on reprend depuis le début',
    'בליל שני בחו"ל': 'La deuxième nuit, en diaspora',
    'במוצאי שבת מוסיפים': 'À la sortie de Chabbat, on ajoute',
    'בסוכות—': 'À Souccot —',
    'בסיום החזרה אומרים': 'À la fin de la répétition, on dit',
    'בערבשבת במקום "למנצח" אומרים': 'La veille de Chabbat, à la place de « Lamnatséakh », on dit',
    'בעשי"ת': 'Pendant les dix jours de pénitence',
    'בעשרת ימי תשובה אומרים': 'Pendant les dix jours de pénitence, on dit',
    'בעשרת ימי תשובה יש אומרים': 'Pendant les dix jours de pénitence, certains disent',
    'בעשרת ימי תשובה יש מוסיפים': 'Pendant les dix jours de pénitence, certains ajoutent',
    'בעשרת ימי תשובה מוסיפים': 'Pendant les dix jours de pénitence, on ajoute',
    'בפעם הראשונה שמברך על הלולב מברך גם שהחיינו': 'La première fois que l\'on bénit sur le loulav, on dit aussi « Chéhééhyanou »',
    'בקיץ': 'En été',
    'בראש חודש ובחוה"מ—': 'À Roch \'Hodech et à \'Hol haMoèd —',
    'בראש חודש—': 'À Roch \'Hodech —',
    'בראשחודש': 'À Roch \'Hodech',
    'ברכת האורח': 'Bénédiction de l\'invité',
    'ברכת כהנים בחזרת התפלה': 'Bénédiction des Cohanim pendant la répétition de la prière',
    'בש"ע': 'À Chémini Atséret',
    'בשבת': 'Le Chabbat',
    'בשבת אומרים': 'Le Chabbat, on dit',
    'בשבת חמישי': 'Le Chabbat, 5e lecture',
    'בשבת יום טוב אין אומרים פסוק זה': 'Un Chabbat qui est aussi Yom Tov, on ne dit pas ce verset',
    'בשבת יכוין לקבל תוספת רוח יתירה דבחינת היום': 'Le Chabbat, on a l\'intention de recevoir un supplément de « rouah » propre au jour',
    'בשבת כשאומר איה, יכוון לקבל תוספת נשמה יתירה': 'Le Chabbat, en disant « Ayé », on a l\'intention de recevoir un supplément d\'âme (néchama)',
    'בשבת לא יאמר "היום"': 'Le Chabbat, on ne dit pas « Hayom »',
    'בשבת שביעי': 'Le Chabbat, 7e lecture',
    'בשבת שישי': 'Le Chabbat, 6e lecture',
    'בשבת שלישי': 'Le Chabbat, 3e lecture',
    'בשבת תשובה': 'Pendant Chabbat Chouva',
    'בשנה מעוברת אומרים': 'Les années embolismiques, on dit',
    'בשתי הלילות טוב ללמוד מסכת ראשהשנה. ויכוין כנגד שם אדנ"י.': 'Les deux nuits, il est bon d\'étudier le traité de Roch Hachana, avec l\'intention du Nom « Adonaï ».',
    'בשתי הלילות של ראשהשנה עושים סדר זה לסימן טוב': 'Les deux nuits de Roch Hachana, on fait ce rituel en signe de bon augure',
    'בתוך הסעודה טוב לומר לשון זה': 'Pendant le repas, il est bon de dire ceci',
    'בתיבת': 'Au mot',
    'בתענית צבור אומר הש"ץ כאן עננו': 'Les jours de jeûne public, l\'officiant dit ici « Anénou »',
    'בתענית צבור יאמר כאן': 'Les jours de jeûne public, on dit ici',
    'בתשעה באב אומרים כאן נחם': 'Le 9 Av, on dit ici « Na\'hem »',
    'גוללים הספר תורה, ולפני שיתחיל המפטיר ההפטרה יברך': 'On enroule le rouleau de la Torah et, avant que le Maftir commence la Haftara, il bénit',
    'האשה אומרת': 'La femme dit',
    'האשה אומרת בלי שם ומלכות': 'La femme dit, sans le Nom ni la Royauté',
    'החזן אומר חצי קדיש': 'L\'officiant dit le demi-Kaddich',
    'החיד"א בשם היעב"ץ, בא"ח': 'Le \'Hida au nom du Yaavets ; Ben Ich \'Haï',
    'הכהנים מברכים': 'Les Cohanim bénissent',
    'המזמן חוזר ואומר': 'Celui qui invite répète et dit',
    'המסבים עונים': 'Les convives répondent',
    'המפטיר קורא בשני הימים בקרבנות היום בפרשת פינחס': 'Le Maftir lit, les deux jours, les sacrifices du jour dans la paracha Pin\'has',
    'המשלים אומר חצי קדיש': 'Celui qui termine la lecture dit le demi-Kaddich',
    'הש"ץ אומר חצי קדיש': 'L\'officiant dit le demi-Kaddich',
    'ואומר': 'Et il dit',
    'ואומר החזן חצי קדיש': 'Et l\'officiant dit le demi-Kaddich',
    'ואומר החזן קדיש תתקבל': 'Et l\'officiant dit le Kaddich « Titkabal »',
    'ואומר הש"ץ': 'Et l\'officiant dit',
    'ואומר התוקע': 'Et le sonneur de chofar dit',
    'ואומר קדיש על ישראל': 'Et l\'on dit le Kaddich « Al Israël »',
    'ואומרים מזמור מ"ז בתהלים, ויש נוהגים לאמרו שבע פעמים.': 'Et l\'on dit le psaume 47, que certains ont l\'usage de dire sept fois.',
    'ואומרים קדיש על ישראל': 'Et l\'on dit le Kaddich « Al Israël »',
    'ואומרים שני פסוקים אלו שלוש פעמים': 'Et l\'on dit ces deux versets trois fois',
    'ואחר כך אומרים בקשה זו': 'Ensuite on dit cette supplication',
    'ואחר כך אומרים רבי חנניא וכו\' וקדיש על ישראל': 'Ensuite on dit « Rabbi \'Hananya » etc., et le Kaddich « Al Israël »',
    'ואחר כך יאמרו': 'Ensuite ils disent',
    'ואחר כך יברך ויאכלנו בלי הסבה': 'Ensuite il bénit et le mange sans s\'accouder',
    'ואחר קריאת התורה מברך העולה': 'Et après la lecture de la Torah, celui qui est appelé bénit',
    'ואחרכך אומר החזן חצי קדיש': 'Ensuite l\'officiant dit le demi-Kaddich',
    'ואחרכך הש"ץ אומר ברכה מעין שבע, ואין היחיד אומר אותה.': 'Ensuite l\'officiant dit la bénédiction « Méeïn chéva » ; celui qui prie seul ne la dit pas.',
    'ואחרכך יאמרו המתירים קבלת מסירת המודעה, וזה נוסחה': 'Ensuite ceux qui délient acceptent la déclaration, dont voici le texte',
    'ואחרכך יאמרו השואלים': 'Ensuite ceux qui demandent l\'annulation disent',
    'ואחרכך יאמרו השואלים מודעה זו': 'Ensuite ceux qui demandent l\'annulation disent cette déclaration',
    'ואחרכך יאמרו התרת קללות זו מהגאון חיד"א ז"ל (בצפורן שמיר)': 'Ensuite on dit cette annulation des malédictions du Gaon le \'Hida (dans « Tsipôren Chamir »)',
    'ואחרכך ימסרו השואלים מודעה זו ויאמרו': 'Ensuite ceux qui demandent l\'annulation remettent cette déclaration et disent',
    'ואם אין כהנים יאמר הש"ץ "או"א" וכו\'': 'S\'il n\'y a pas de Cohanim, l\'officiant dit « Elohénou vélohé avoténou » etc.',
    'ואם לא אמר, ונזכר לאחר שהזכיר שם ה\' בחתימת הברכה אינו חוזר.': 'Si l\'on ne l\'a pas dit et que l\'on s\'en souvient après avoir prononcé le Nom dans la conclusion de la bénédiction, on ne reprend pas.',
    'והמזמן חוזר': 'Et celui qui invite répète',
    'והמסובים והוא עונים': 'Et les convives et lui répondent',
    'והמסובים עונים': 'Et les convives répondent',
    'והמתירים אומרים': 'Et ceux qui délient disent',
    'והמתירים משיבים להם בלשון זה, וחוזרים שלוש פעמים': 'Et ceux qui délient leur répondent en ces termes, et l\'on répète trois fois',
    'וחוזר הש"ץ': 'Et l\'officiant répète',
    'ויאכלם בהסבה': 'On les mange en s\'accoudant',
    'ויאמר': 'Et il dit',
    'ויכוין לפטור בברכה זו גם כוס רביעי': 'Et l\'on a l\'intention de couvrir par cette bénédiction aussi la quatrième coupe',
    'ויענו המתירים': 'Et ceux qui délient répondent',
    'וישתה את הכוס בהסבה בלי ברכה': 'On boit la coupe en s\'accoudant, sans bénédiction',
    'וישתה כוס רביעי בהסבה ואחר כך יברך ברכה אחרונה': 'On boit la quatrième coupe en s\'accoudant, puis on dit la bénédiction finale',
    'וישתהו בהסבה': 'Et ils boivent en s\'accoudant',
    'וישתו בהסבה': 'Et ils boivent en s\'accoudant',
    'וכשמוציאים ספר תורה אומר החזן עם הקהל': 'Quand on sort le rouleau de la Torah, l\'officiant dit avec l\'assemblée',
    'ומגביה ספר תורה ומראה הכתב לקהל ואומרים': 'On lève le rouleau de la Torah, on montre l\'écriture à l\'assemblée et l\'on dit',
    'ומקרא הש"ץ': 'Et l\'officiant lit',
    'ועוד יוסיף התוקע לומר בקשה זו': 'De plus, le sonneur ajoute cette supplication',
    'ופותחים ההיכל ואומרים': 'On ouvre l\'arche et l\'on dit',
    'וקודם שיברך עליו יאמר': 'Et avant de bénir dessus, on dit',
    'וקודם שיתחילו טוב לומר זה (זוהר פרשת בא דף מ ע"ב)': 'Et avant de commencer, il est bon de dire ceci (Zohar, paracha Bo, p. 40b)',
    'וקורין בפרשת האזינו ג\' גברי. אין פוחתין ואין מוסיפין עליהם.': 'Et l\'on lit, dans la paracha Haazinou, trois appelés. On n\'en diminue pas le nombre et l\'on n\'en ajoute pas.',
    'ורב שעושה עירוב לתושבי עירו מוסיף': 'Et le rabbin qui fait l\'érouv pour les habitants de sa ville ajoute',
    'ושותים בהסיבה ואינו מברך ברכה אחרונה.': 'On boit en s\'accoudant, sans dire de bénédiction finale.',
    'ותוקע תשר"ת תש"ת תר"ת, ואחרכך אומר החזן': 'Et l\'on sonne Tachrat, Tachat, Tarat, puis l\'officiant dit',
    'חוה"מ סוכות': 'À \'Hol haMoèd Souccot',
    'חוה"מ פסח': 'À \'Hol haMoèd Pessah',
    'חותך את המצה האמצעית לשתים, ומצפין את הנתח הגדול לאפיקומן': 'On coupe la matsa du milieu en deux et l\'on cache la plus grande part pour l\'Afikoman',
    'טוב לומר גם בקשה זו (מספר "לשון חכמים" ח"א).': 'Il est bon de dire aussi cette supplication (du livre « Lachon \'Hakhamim », vol. 1).',
    'טוב למנותם באצבעותיו': 'Il est bon de les compter sur ses doigts',
    'טוב לקרוא מאמר זה מהזוהר הקדוש, פרשת אמור דף צח עמוד ב\'.': 'Il est bon de lire ce passage du saint Zohar, paracha Émor, p. 98b.',
    'י"ב פעמים.': 'Douze fois.',
    'י"ז פעמים.': 'Dix-sept fois.',
    'יאחז הכוס בידו ויכסה המצות ויאמר': 'On tient la coupe à la main, on couvre les matsot et l\'on dit',
    'יאחז המרור בידו ויאמר מרור זה': 'On tient le maror à la main et l\'on dit « Maror zé »',
    'יאכל ביצה וקודם שיאכלנה יאמר': 'On mange un œuf et, avant de le manger, on dit',
    'יגביה את המצה העליונה ויאמר מצה זו': 'On soulève la matsa du dessus et l\'on dit « Matsa zo »',
    'יזהר כל אדם לומר קודם פרשת העקידה נוסח זה.': 'Chacun veillera à dire ce texte avant le passage de la Akéda.',
    'יטול ידיו לסעודה. ויאכל לפחות כזית פת ואח"כ יעשה הסדר דלהלן.': 'On se lave les mains pour le repas et l\'on mange au moins un kazaït de pain, puis on fait le rituel suivant.',
    'יטול ידיו, וקודם שינגב יברך': 'On se lave les mains et, avant de les essuyer, on bénit',
    'יכוין בשם הקדוש': 'On a l\'intention du Nom saint',
    'יכוין בשם קר"ע שט"ן': 'On a l\'intention du Nom « Kera Satan »',
    'יכוין לי"ג מדות': 'On a l\'intention des Treize attributs',
    'יכוין לקיים מצות עשה דאורייתא של קריאת שמע של ערבית.': 'On a l\'intention d\'accomplir le commandement positif de la Torah de la lecture du Chéma du soir.',
    'יכוין לקיים מצות עשה דאורייתא של קריאת שמע של שחרית.': 'On a l\'intention d\'accomplir le commandement positif de la Torah de la lecture du Chéma du matin.',
    'יכוין שהם חמישים כנגד חמישים שערי בינה': 'On a l\'intention qu\'ils correspondent aux cinquante portes de la Compréhension (Bina)',
    'יכוין שהפרנסה מאתו יתברך, ובוטח בו שיפרנסנו בכבוד': 'On a l\'intention que la subsistance vient de Lui, béni soit-Il, et l\'on a confiance qu\'Il nous fera vivre dans l\'honneur',
    'יכסה את המצה ולוקח את הכוס בידו עד גאל ישראל ויאמר': 'On couvre la matsa et l\'on tient la coupe jusqu\'à « Gaal Israël », puis l\'on dit',
    'יכסה את המצות ויאחז את הכוס בידו הימנית ויאמר': 'On couvre les matsot, on tient la coupe de la main droite et l\'on dit',
    'יכרע כל גופו': 'On s\'incline de tout le corps',
    'ימזגו כוס רביעי ויקרא עליו את ההלל.': 'On verse la quatrième coupe et l\'on lit le Hallel dessus.',
    'יניח הכוס על השלחן, ויגלה המצות עד לפיכך': 'On pose la coupe sur la table et l\'on découvre les matsot jusqu\'à « Léfikhakh »',
    'יסמוך "אלהי נשמה" לברכת "אשר יצר".': 'On enchaîne « Elohaï néchama » directement après la bénédiction « Acher yatsar ».',
    'יעמוד ויאמר בכוונה': 'On se tient debout et l\'on dit avec intention',
    'יענו אמן': 'Ils répondent « Amen »',
    'יפסע ג\' פסיעות לאחוריו ויאמר': 'On fait trois pas en arrière et l\'on dit',
    'יפסע ג\' פסיעות לאחריו ויאמר': 'On fait trois pas en arrière et l\'on dit',
    'יפסע שלש פסיעות לאחוריו, ויאמר': 'On fait trois pas en arrière et l\'on dit',
    'יקח הכוס בידו ויאמר': 'On prend la coupe à la main et l\'on dit',
    'יקח רימון ויאמר': 'On prend une grenade et l\'on dit',
    'יקח תמר ויאמר בקשה זו, ויכוין על האויבים התחתונים': 'On prend une datte et l\'on dit cette supplication, en visant les ennemis d\'en bas',
    'יקח תפוח מבושל בסוכר ויאמר': 'On prend une pomme cuite au sucre et l\'on dit',
    'ירחץ ידיו וקודם שירחץ טוב לומר בקשה זו': 'On se lave les mains ; avant de se les laver, il est bon de dire cette supplication',
    'ירחץ ידיו. וקודם שינגבן יגביהן כנגד פניו ויברך': 'On se lave les mains. Avant de les essuyer, on les lève à hauteur du visage et l\'on bénit',
    'יש הנוהגים למסור גם מודעה זו, שתיקן הגאון מרן החיד"א': 'Certains ont l\'usage de remettre aussi cette déclaration, composée par le Gaon Maran le \'Hida',
    'יש לצרף': 'Il faut joindre',
    'יש מוסיפים לסגולה': 'Certains ajoutent, en guise de ségoula',
    'יש נוהגים להתחיל מכאן': 'Certains ont l\'usage de commencer ici',
    'יש נוהגים לומר גם פיוט זה': 'Certains ont l\'usage de dire aussi ce piyout',
    'יש נוהגים לומר גם תפלה זו': 'Certains ont l\'usage de dire aussi cette prière',
    'יש נוהגים לומר מזמורים אלו לפני קבלת שבת': 'Certains ont l\'usage de dire ces psaumes avant l\'accueil du Chabbat',
    'יש נוהגים לומר פיוט זה אחר התפילה': 'Certains ont l\'usage de dire ce piyout après la prière',
    'יש נוהגים לומר פסוק זה ויהי רצון שלאחריו': 'Certains ont l\'usage de dire ce verset et le « Yéhi ratsone » qui le suit',
    'יש נוהגים לומר פתיחת אליהו הנביא זכור לטוב': 'Certains ont l\'usage de dire l\'ouverture d\'Éliyahou le prophète, de mémoire bénie',
    'יש נוהגים לומר תפלה זו לפני מוסף': 'Certains ont l\'usage de dire cette prière avant Moussaf',
    'יש נוהגים לעשות סדר זה': 'Certains ont l\'usage de faire ce rituel',
    'יש נוהגים לפתוח את ארון הקודש בעת התפלה על הפרנסה.': 'Certains ont l\'usage d\'ouvrir l\'arche sainte pendant la prière pour la subsistance.',
    'יש נוהגים לקרוא י"ג מידות ג\' פעמים.': 'Certains ont l\'usage de lire les Treize attributs trois fois.',
    'כלם אומרים': 'Tous disent',
    'כצ"ל': 'À lire ainsi',
    'כשאוכלים פת בסוכה, אחר ברכת המוציא, מברכים': 'Quand on mange du pain dans la souccah, après la bénédiction « Hamotsi », on bénit',
    'כשהש"ץ חוזר הש"ע אומרים זה': 'Quand l\'officiant répète la Amida, on dit ceci',
    'כשחל בשבת בתיבת "איה" יכוין לקבל תוספת נשמה דבחינת היום': 'Quand c\'est Chabbat, au mot « Ayé », on a l\'intention de recevoir le supplément d\'âme propre au jour',
    'כשחל ר"ה בשבת יאמר כאן הבקשה המובאת להלן.': 'Quand Roch Hachana tombe un Chabbat, on dit ici la supplication donnée ci-dessous.',
    'כשיאמר "בואי כלה" פעם שלישית יכוין לקבל תוספת הנפש.': 'En disant « Bo\'i kala » pour la troisième fois, on a l\'intention de recevoir le supplément de « néfech ».',
    'כשיאמר לעד ינשק הציציות ויעבירן על גבי עיניו ויניחן מידיו': 'En disant « à jamais », on embrasse les tsitsit, on les passe sur les yeux et on les lâche',
    'כשיאמר פסח יסתכל בזרוע אבל לא יאחזנו בידו': 'En disant « Pessah », on regarde l\'os du bras (zéroa) sans le tenir à la main',
    'כשמביאין את הילד לבית הכנסת אומרים': 'Quand on amène l\'enfant à la synagogue, on dit',
    'כשמתעורר יאמר מיד "מודה אני", ואףעלפי שלא נטל ידיו עדיין.': 'Au réveil, on dit aussitôt « Modé ani », même si l\'on ne s\'est pas encore lavé les mains.',
    'כשנוטל ידיו': 'En se lavant les mains',
    'לאחר התקיעות אומרים פסוקים אלו': 'Après les sonneries, on dit ces versets',
    'לאחר קריאת ההפטרה יאמר': 'Après la lecture de la Haftara, on dit',
    'לאחר קריאת המפטיר אומר חצי קדיש': 'Après la lecture du Maftir, on dit le demi-Kaddich',
    'לאחר קריאת התורה אין אומרים חצי קדיש, ומיד אומרים': 'Après la lecture de la Torah, on ne dit pas le demi-Kaddich, et l\'on dit aussitôt',
    'לזכר': 'Pour un garçon',
    'לזכרים': 'Pour des garçons',
    'לחנוכה—': 'À Hanouka —',
    'לנקבה': 'Pour une fille',
    'לנקבות': 'Pour des filles',
    'לפורים—': 'À Pourim —',
    'לפני אכילת האפיקומן יאמר': 'Avant de manger l\'Afikoman, on dit',
    'לפני הדלקת נרות תברך': 'Avant d\'allumer les bougies, on dit la bénédiction',
    'לפני התפלה יאמר': 'Avant la prière, on dit',
    'לפני שיברך על הציצית יאמר "לשם יחוד זה"': 'Avant de bénir sur les tsitsit, on dit « Léchem yihoud zé »',
    'מגביהים את הכוס עד גאל ישראל.': 'On lève la coupe jusqu\'à « Gaal Israël ».',
    'מגביהין את הקערה ואומרים': 'On soulève le plateau (kéara) et l\'on dit',
    'מגלה את המצות, מגביה את הקערה ואומר בקול רם': 'On découvre les matsot, on soulève le plateau et l\'on dit à voix haute',
    'מוזגים כוס ראשון. המצות מכוסות.': 'On verse la première coupe. Les matsot sont couvertes.',
    'מוזגים כוס של אליהו ופותחים את הדלת': 'On verse la coupe d\'Éliyahou et l\'on ouvre la porte',
    'מוזגין כוס רביעי וגומרין עליו את ההלל': 'On verse la quatrième coupe et l\'on termine le Hallel dessus',
    'מוזגין לו כוס ראשון ומקדש עליו': 'On lui verse la première coupe et il fait le Kiddouch dessus',
    'מוסיפים': 'On ajoute',
    'מחזירים את ספר התורה למקומו ואומרים מזמור זה': 'On remet le rouleau de la Torah à sa place et l\'on dit ce psaume',
    'מחזירים ס"ת למקומו ואומרים': 'On remet le rouleau de la Torah à sa place et l\'on dit',
    'מימין': 'À droite',
    'מכסה המצה ומגביה את הכוס בידו, ואומר': 'On couvre la matsa, on lève la coupe à la main et l\'on dit',
    'מן האמצע': 'Du centre',
    'מנהגנו לקרוא': 'Notre usage est de lire',
    'מסיר את הקערה מעל השולחן. מוזגין כוס שני. הבן שואל': 'On retire le plateau de la table. On verse la deuxième coupe. Le fils pose la question',
    'מר"ח אלול עד הושענא רבא אומרים כאן': 'De Roch \'Hodech Eloul jusqu\'à Hochana Rabba, on dit ici',
    'נ"א': 'Autre version',
    'נוהגים לפתוח את ארון הקודש בעת התפלה על הפרנסה.': 'On a l\'usage d\'ouvrir l\'arche sainte pendant la prière pour la subsistance.',
    'נוטלים את הידים ומברכים': 'On se lave les mains et l\'on bénit',
    'נכון לומר קודם התפלה': 'Il convient de dire avant la prière',
    'ס"א': 'Autre version',
    'ספירת העמר בחוץ לארץ, בליל שני של פסח': 'Le compte du Omer en diaspora, la deuxième nuit de Pessah',
    'ע"כ': 'Fin',
    'עד כאן אומרים בתענית ציבור ובמנחה יום כיפור': 'Jusqu\'ici, on le dit les jours de jeûne public et à Minha de Yom Kippour',
    'עומדים ואומרים': 'On se tient debout et l\'on dit',
    'על של א"י': 'De la terre d\'Israël',
    'עשר פעמים.': 'Dix fois.',
    'פיוט נאה לר\' שלמה הלוי אלקבץ ז"ל. ושמו חתום בראשו.': 'Beau piyout de Rabbi Chlomo Halévi Alkabets, de mémoire bénie ; son nom est signé en acrostiche au début des strophes.',
    'פרק ל"ז': 'Chapitre 37',
    'צריך להדגיש החי"ת': 'Il faut bien marquer le « \'Het »',
    'צריך לקרוא': 'Il faut lire',
    'צריך שיבין מה שאומר, וטוב שיחזור לומר בלשון הקודש': 'Il faut comprendre ce que l\'on dit, et il est bon de le répéter en hébreu',
    'קודם הקידוש יאמר בקשה זו (מלשון חכמים ח"א)': 'Avant le Kiddouch, on dit cette supplication (de « Lachon \'Hakhamim », vol. 1)',
    'קודם שיברך המוציא יאמר': 'Avant de bénir « Hamotsi », on dit',
    'קודם שיטבל הכרפס במי המלח יאמר בקשה זו (מלשון חכמים ח"א)': 'Avant de tremper le karpas dans l\'eau salée, on dit cette supplication (de « Lachon \'Hakhamim », vol. 1)',
    'ראשי תיבות הפסוקים: קרע שטן': 'Initiales des versets : « Kera Satan »',
    'שותה בהסיבת שמאל ואינו מברך ברכה אחרונה.': 'On boit en s\'accoudant à gauche, sans dire de bénédiction finale.',
    'שותה רביעית ומברך "על הגפן".': 'On boit une révi\'it et l\'on dit « Al haguéfen ».',
    'שותים את הכוס בהסבת שמאל.': 'On boit la coupe en s\'accoudant à gauche.',
    'תפלה שתיקן הרש"ש ז"ל לפתיחת ההיכל בראש השנה': 'Prière composée par le Rachach, de mémoire bénie, pour l\'ouverture de l\'arche à Roch Hachana',
    'אומרים ההגדה בשמחה ובקול רם והיא ספור יציאת מצרים שהיא מצות עשה מן התורה': 'On dit la Haggada avec joie et à voix haute : c\'est le récit de la sortie d\'Égypte, commandement positif de la Torah',
    'אחר גמר הסעודה לוקח כל אחד מהמסבים כזית מהמצה שהייתה צפונה לאפיקומן ואוכל ממנה כזית בהסבה. וצריך לאוכלה קודם חצות הלילה.': 'Après la fin du repas, chacun des convives prend un kazaït de la matsa cachée pour l\'Afikoman et en mange un kazaït en s\'accoudant. Il faut la manger avant minuit.',
    'אם אמר מלך אוהב צדקה ומשפט ולא נזכר מיד חוזר לברכת השיבה. ואם סיים תפילתו חוזר לראש, וטוב שיעשה תנאי נדבה.': 'Si l\'on a dit « Mélekh ohev tsedaka oumichpat » et qu\'on ne s\'en souvient pas aussitôt, on reprend à la bénédiction « Hachivah ». Si l\'on a terminé sa prière, on la reprend depuis le début, et il est bon de poser la condition d\'une prière volontaire (nedava).',
    'אם בשבת שכח לומר "רצה" ונזכר לפני שהתחיל ברכת "הטוב והמטיב" יאמר': 'Si, le Chabbat, on a oublié de dire « Retsé » et qu\'on s\'en souvient avant d\'avoir commencé la bénédiction « Hatov véhamétiv », on dit',
    'אם חל בחול החזן אומר "תכון תפלתי" וחצי קדיש, ומתפללים העמידה. וכשחל בשבת החזן אומר חצי קדיש, ואח"כ מוציאים ס"ת': 'Si c\'est un jour de semaine, l\'officiant dit « Tikon téfilati » et le demi-Kaddich, puis l\'on prie la Amida. Si c\'est Chabbat, l\'officiant dit le demi-Kaddich, puis l\'on sort le rouleau de la Torah',
    'אם חל בשבת אומר שלום עליכם, אשת חיל, ואתקינו סעדתא ומדלג אזמר בשבחין. ואחר כך אומרים': 'Si c\'est Chabbat, on dit « Chalom aleikhem », « Echet \'Haïl » et « Atkinou séouda », et l\'on saute « Azamer bichvakhin ». Ensuite on dit',
    'אם חל יו"ט שני של ראשהשנה במוצ"ש מוסיפים שתי ברכות אלו לפני ברכת "שהחיינו"': 'Si le deuxième jour de Roch Hachana tombe à la sortie de Chabbat, on ajoute ces deux bénédictions avant la bénédiction « Chéhééhyanou »',
    'אם חל ראשהשנה בשבת, יעמדו באמירת הקדיש, וכשיענו "ברוך ה\' המבורך" יכוונו לקבל תוספת הרוח.': 'Si Roch Hachana tombe un Chabbat, on se tient debout pendant le Kaddich et, en répondant « Baroukh Adonaï hamévorakh », on a l\'intention de recevoir le supplément de « rouah ».',
    'אם קראו לספר תורה נער שנעשה בר מצווה, אחר שבירך ברכה אחרונה, אביו יאמר': 'Si l\'on a appelé à la Torah un garçon devenu Bar Mitsva, après qu\'il a dit la dernière bénédiction, son père dit',
    'אם רואה שעד שיגיע לקריאת שמע יעבור זמנה, יקרא כאן קריאת שמע כולה.': 'Si l\'on voit que le moment du Chéma passera avant d\'y arriver, on lit ici le Chéma en entier.',
    'אם שכח לומר "יעלה ויבוא" בליל ר"ה ונזכר לאחר שחתם "בונה ירושלים", יאמר': 'Si l\'on a oublié de dire « Yaalé véyavo » la nuit de Roch Hachana et qu\'on s\'en souvient après avoir conclu « Boné Yérouchalayim », on dit',
    'אם שכח לומר "רצה והחליצנו" וגם "יעלה ויבוא" בליל ר"ה שחל בשבת ונזכר לאחר שחתם "בונה ירושלים", יאמר': 'Si l\'on a oublié de dire « Retsé véha\'halitsénou » et aussi « Yaalé véyavo » la nuit de Roch Hachana tombant un Chabbat, et qu\'on s\'en souvient après avoir conclu « Boné Yérouchalayim », on dit',
    'אם שכח לומר יעלה ויבא ונזכר לפני שהתחיל ברכת הטוב והמטיב יאמר': 'Si l\'on a oublié de dire « Yaalé véyavo » et qu\'on s\'en souvient avant d\'avoir commencé la bénédiction « Hatov véhamétiv », on dit',
    'אם שכח לומר רצה והחליצנו או יעלה ויבא בשבת ונזכר לפני שהתחיל ברכת הטוב והמטיב יאמר': 'Si, le Chabbat, on a oublié de dire « Retsé véha\'halitsénou » ou « Yaalé véyavo » et qu\'on s\'en souvient avant d\'avoir commencé la bénédiction « Hatov véhamétiv », on dit',
    'אסור להפסיק בדיבור מ"ברוך שאמר". יאחוז בשתי ציציות שלפניו ביד ימין ובסוף "ברוך שאמר" ינשקם. לפני "ברוך שאמר" יש נוהגים לומר "כי גבר" וכו\'.': 'Il est interdit d\'interrompre par la parole à partir de « Baroukh chéamar ». On saisit de la main droite les deux tsitsit de devant et, à la fin de « Baroukh chéamar », on les embrasse. Avant « Baroukh chéamar », certains ont l\'usage de dire « Ki guévar » etc.',
    'בחול אומר החזן קדיש שלם. במוצאי שבת אומר חצי קדיש ואחר כך אומרים הקהל': 'En semaine, l\'officiant dit le Kaddich complet. À la sortie de Chabbat, il dit le demi-Kaddich, puis l\'assemblée dit',
    'ביום ב\' של ר"ה יש נוהגים לומר "חון תחון" במקום הפסוקים "לעולם" וכו\'.': 'Le 2e jour de Roch Hachana, certains ont l\'usage de dire « \'Hon ta\'hon » à la place des versets « Léolam » etc.',
    'ביום השני של ראשהשנה אינו מברך "שהחיינו", אלא אם כן חל היום הראשון בשבת': 'Le deuxième jour de Roch Hachana, on ne dit pas « Chéhééhyanou », sauf si le premier jour tombait un Chabbat',
    'בליל שני יש נוהגים לומר פיוט "חון תחון" קודם תפלת ערבית, סימן: חזק.': 'La deuxième nuit, certains ont l\'usage de dire le piyout « \'Hon ta\'hon » avant l\'office du soir ; acrostiche : « \'Hazak ».',
    'במקום שכלו הג\' פסיעות יעמוד ולא יחזור למקומו עד שיגיע הש"ץ לקדושה.': 'À l\'endroit où se terminent les trois pas, on reste debout et l\'on ne retourne pas à sa place avant que l\'officiant n\'arrive à la Kedoucha.',
    'בעיר הקודש ירושלים ת"ו יש נוהגים לומר התרת קללות בנוסח זה, יעמדו השואלים לפני עשרה או שלושה יראי ה\', ויתחרטו על כל מעשיהם הרעים ויאמרו': 'Dans la ville sainte de Jérusalem (qu\'elle soit rebâtie), certains ont l\'usage de dire l\'annulation des malédictions selon ce texte : ceux qui la demandent se tiennent devant dix ou trois personnes craignant Dieu, regrettent toutes leurs mauvaises actions et disent',
    'בשבת יכוין באמירת ג\' תיבות "נשמת כל חי" לקבל תוספת נפש יתירה דבחינת היום.': 'Le Chabbat, en disant les trois mots « Nichmat kol haï », on a l\'intention de recevoir un supplément de « néfech » propre au jour.',
    'בשעת אמירת "מזמור לדוד" ו"לכה דודי", יהפוך פניו כנגד צד מערב, ויעמוד באימה וביראה, ויכוין לקבל עליו תוספת קדושת שבת.': 'Pendant « Mizmor leDavid » et « Lékha Dodi », on se tourne vers l\'ouest, on se tient debout avec crainte et respect, et l\'on a l\'intention d\'accueillir le supplément de sainteté du Chabbat.',
    'גם בליל ב\' מברכים "שהחיינו", ואם אפשר טוב להביא פרי חדש על השולחן, ולכוין עליו.': 'La deuxième nuit aussi, on dit « Chéhééhyanou » ; si possible, il est bon d\'apporter un fruit nouveau sur la table et d\'avoir son intention.',
    'ואח"כ יאמר "יברכך" וכו\' עד "ואני אברכם", ואחר כל פסוק עונים הקהל "כן יהי רצון".': 'Ensuite on dit « Yévarékhékha » etc. jusqu\'à « Va\'ani avarakhem », et après chaque verset l\'assemblée répond « Ken yehi ratsone ».',
    'ואם לא אמר ובספר וכו\' ונזכר אחר שהזכיר שם ה\' בברכה, לא יחזור.': 'Si l\'on n\'a pas dit « Oubséfer » etc. et qu\'on s\'en souvient après avoir prononcé le Nom dans la bénédiction, on ne reprend pas.',
    'ואם שכח ואמר "האל הקדוש" או שהוא מסופק, ולא נזכר תוך כדי דיבור, חוזר לראש התפלה': 'Si l\'on a oublié et dit « Haël hakadoch », ou si l\'on a un doute, et qu\'on ne s\'en est pas souvenu sur-le-champ, on reprend la prière depuis le début',
    'ואם שכח ואמר "האל הקדוש" ולא נזכר תוך כדי דיבור או התחיל בברכה שאחריה, חוזר לראש התפילה.': 'Si l\'on a oublié et dit « Haël hakadoch » et qu\'on ne s\'en est pas souvenu sur-le-champ, ou si l\'on a commencé la bénédiction suivante, on reprend la prière depuis le début.',
    'ואם שכח ואמר "האל הקדוש" ולא נזכר תוך כדי דיבור או התחיל בברכה שאחריה, חוזר לראש התפלה.': 'Si l\'on a oublié et dit « Haël hakadoch » et qu\'on ne s\'en est pas souvenu sur-le-champ, ou si l\'on a commencé la bénédiction suivante, on reprend la prière depuis le début.',
    'ויאכל אותו בלי הסבה ויזהר להשאיר מהכרפס כדי שיהיה סוד הקערה שלם עד אכילת מצה ומרור.': 'On le mange sans s\'accouder, en veillant à laisser un peu de karpas pour que la composition du plateau reste complète jusqu\'au moment de manger la matsa et le maror.',
    'ותוקע תרועה גדולה, להשלים למאה ואחד קולות. אחרי כל המאה ואחד קולות יאמרו בקשה זו, שהובאה בספר "לשון חכמים" חלק א\'': 'Et l\'on sonne une grande téroua, pour compléter cent un sons. Après les cent un sons, on dit cette supplication, rapportée dans le livre « Lachon \'Hakhamim », vol. 1',
    'ותוקע תשר"ת תש"ת תר"ת פעם אחת. ויש נוהגים לתקוע תר"ת ג\' פעמים. גם מי שלא סיים עדיין את הברכה, יפסיק תפלתו וישמע את התקיעות': 'On sonne Tachrat, Tachat, Tarat une fois. Certains ont l\'usage de sonner Tarat trois fois. Même celui qui n\'a pas encore terminé la bénédiction interrompt sa prière et écoute les sonneries',
    'ותוקע תשר"ת תש"ת תר"ת פעם אחת. ויש נוהגים לתקוע תש"ת ג\' פעמים. גם מי שלא סיים עדיין את הברכה, יפסיק תפלתו וישמע את התקיעות': 'On sonne Tachrat, Tachat, Tarat une fois. Certains ont l\'usage de sonner Tachat trois fois. Même celui qui n\'a pas encore terminé la bénédiction interrompt sa prière et écoute les sonneries',
    'ותוקע תשר"ת תש"ת תר"ת פעם אחת. ויש נוהגים לתקוע תשר"ת ג\' פעמים. גם מי שלא סיים עדיין את הברכה, יפסיק תפלתו וישמע את התקיעות': 'On sonne Tachrat, Tachat, Tarat une fois. Certains ont l\'usage de sonner Tachrat trois fois. Même celui qui n\'a pas encore terminé la bénédiction interrompt sa prière et écoute les sonneries',
    'טוב לומר נוסח זה מלוקט מהזוהר הקדוש, הובא בספר "לשון חכמים" חלק א\'': 'Il est bon de dire ce texte, compilé du saint Zohar, rapporté dans le livre « Lachon \'Hakhamim », vol. 1',
    'טוב לומר פתיחת אליהו הנביא ז"ל לפני הקידוש, עד "קום רבי שמעון" ואח"כ יאמר': 'Il est bon de dire l\'ouverture d\'Éliyahou le prophète avant le Kiddouch, jusqu\'à « Koum Rabbi Chimon », puis l\'on dit',
    'טוב לומר פתיחת אליהו הנביא ז"ל לפני כל תפלה, ומועיל לפתיחת הלב': 'Il est bon de dire l\'ouverture d\'Éliyahou le prophète avant chaque prière ; elle aide à ouvrir le cœur',
    'יאכל סעודתו בשמחה ולא ישבע הרבה כדי שיוכל לאכול אפיקומן בתיאבון': 'On prend son repas avec joie, sans trop se rassasier, afin de pouvoir manger l\'Afikoman avec appétit',
    'יברך "בורא פרי האדמה" על אבטיח או בננה וכדומה, ואחרכך יקח לוביא ויאמר': 'On bénit « Boré péri haadama » sur une pastèque, une banane ou autre, puis on prend des haricots (lobia) et l\'on dit',
    'יברך "בורא פרי האדמה" על אבטיח או בננה וכדומה, ויקח כרתי ויאמר בקשה זו, ויכוין על הכוחות הרעות שנבראו מהעוונות ומניצוצי קרי': 'On bénit « Boré péri haadama » sur une pastèque, une banane ou autre, puis on prend du poireau et l\'on dit cette supplication, en visant les forces mauvaises nées des fautes et des étincelles d\'émission séminale',
    'יכוין שהפרנסה מאתו יתברך ובוטח בו שיפרנסנו בכבוד כי הוא המפרנס לכל בריה די מחסורה': 'On a l\'intention que la subsistance vient de Lui, béni soit-Il, et l\'on a confiance qu\'Il nous fera vivre dans l\'honneur, car Il pourvoit chaque créature de ce qui lui manque',
    'ימזגו כוס של אליהו ופותחים את הדלת יטול מים אחרונים ויאחז בידו כוס שלישי ויברך ברכת המזון וקודם שיברך יאמר': 'On verse la coupe d\'Éliyahou et l\'on ouvre la porte ; on se lave les mains avec l\'eau finale, on tient la troisième coupe à la main et l\'on dit le Birkat hamazon ; avant de bénir, on dit',
    'יקח כזית (כ"ט גרם) מרור ויטבל אותו בחרוסת וינער מעט מהחרוסת שעליו כדי שישאר בו קצת מרירות': 'On prend un kazaït (29 g) de maror, on le trempe dans le harosset et l\'on secoue un peu le harosset pour qu\'il garde un peu d\'amertume',
    'יקח כרפס פחות מכזית כדי שלא יתחייב בברכה אחרונה ויטבל אותו במי המלח ויברך ויכוין לפטור בברכה זו גם אכילת מרור': 'On prend du karpas, moins d\'un kazaït pour ne pas être tenu à la bénédiction finale, on le trempe dans l\'eau salée, on bénit et l\'on a l\'intention de couvrir par cette bénédiction aussi la consommation du maror',
    'יקח כרתי ויאמר בקשה זו, ויכוין על הכוחות הרעות שנבראו מהעוונות ומניצוצי קרי': 'On prend du poireau et l\'on dit cette supplication, en visant les forces mauvaises nées des fautes et des étincelles d\'émission séminale',
    'יקח מצה השלישית ויבצע ממנה בזית ויקח כזית מרור ויכרוך שניהם יחד ויטבלם בחרוסת ויאמר': 'On prend la troisième matsa, on en coupe un kazaït, on prend un kazaït de maror, on les enveloppe ensemble, on les trempe dans le harosset et l\'on dit',
    'יקח סלקא [עלי תרד] ויאמר בקשה זו, ויכוין על המקטרגים וכוחות הדין המשטינים למעלה': 'On prend des blettes [feuilles d\'épinard] et l\'on dit cette supplication, en visant les accusateurs et les forces du jugement qui accusent en haut',
    'יקח סלקא ויאמר בקשה זו, ויכוין על המקטרגים וכוחות הדין המשטינים למעלה': 'On prend des blettes et l\'on dit cette supplication, en visant les accusateurs et les forces du jugement qui accusent en haut',
    'יקח קרא ויאמר בקשה זו, וכשאומר: "שתקרע רוע גזר דיננו" יכוין בשם קר"ע': 'On prend une courge et l\'on dit cette supplication ; en disant « Chétikra roa guézar dinénou », on a l\'intention du Nom « Kera »',
    'יקח ראש כבש, ואם אין לו יקח ראש עוף, אבל אם אין לו ראש כבש לא יאמר: "ותזכור לנו עקידתו ואילו" וכו\', אלא רק "שנהיה לראש ולא לזנב"': 'On prend une tête d\'agneau, et à défaut une tête de volaille ; mais si l\'on n\'a pas de tête d\'agneau, on ne dit pas « Vétizkor lanou akédato véélo » etc., mais seulement « Chéniyé lérosh véló lézanav »',
    'יקח תמר ויברך "בורא פרי העץ" ויאכל, ואח"כ יקח עוד תמר ויאמר בקשה זו, ויכוין על האויבים התחתונים': 'On prend une datte, on bénit « Boré péri haéts » et on la mange ; puis on prend une autre datte et l\'on dit cette supplication, en visant les ennemis d\'en bas',
    'יקח תפוח מבושל בסוכר ויברך "בורא פרי העץ", ויאכל, ואחר כך יאמר': 'On prend une pomme cuite au sucre, on bénit « Boré péri haéts », on la mange, puis l\'on dit',
    'יש להפסיק מעט בין אחד לברוך כי עיקר קבול עול מלכות שמים היא פסוק ראשון. ויאמר בלחש': 'Il faut marquer une courte pause entre « É\'had » et « Baroukh », car l\'essentiel de l\'acceptation du joug du Royaume des Cieux est le premier verset. Et l\'on dit à voix basse',
    'יש נוהגים לומר פיוט זה לפני החזרה, ויש שנמנעים מלאמרו מחשש הפסק בין התפלה לחזרה.': 'Certains ont l\'usage de dire ce piyout avant la répétition ; d\'autres s\'en abstiennent par crainte d\'une interruption entre la prière et la répétition.',
    'יש נוהגים לעשות התרה ביום י"ט אב שהוא ארבעים יום לפני ראשהשנה, ובערב ראשחודש אלול שהוא ארבעים יום לפני כיפור, ובערב ראשהשנה ובערב כיפור.': 'Certains ont l\'usage de faire l\'annulation des vœux le 19 Av, quarante jours avant Roch Hachana, la veille de Roch \'Hodech Eloul, quarante jours avant Kippour, ainsi que la veille de Roch Hachana et la veille de Kippour.',
    'ישב וישתה רביעית או מלוא לוגמיו, ולא יברך אחריו ברכה אחרונה, אף אם שתה רביעית.': 'On s\'assoit et l\'on boit une révi\'it ou une pleine gorgée, et l\'on ne dit pas de bénédiction finale après, même si l\'on a bu une révi\'it.',
    'כל אחד מן המסובים מגדול עד קטן לוקחים בצל ירוק ומצליף בעדינות זה את זה': 'Chacun des convives, du plus grand au plus petit, prend un oignon vert, et ils se frappent doucement les uns les autres',
    'כשאומר דם ואש ותימרות עשן, עשר המכות ודצ"ך עד"ש באח"ב – ישפוך מן הכוס מעט יין': 'En disant « Dam vaech vétimrot achan », les dix plaies et « Détsakh Adach Béa\'hav », on verse un peu de vin de la coupe',
    'כשחל ראשהשנה בשבת יש נוהגים לומר בקשה זו אחרי שאמרו מזמור מ"ז שבע פעמים כדלעיל.': 'Quand Roch Hachana tombe un Chabbat, certains ont l\'usage de dire cette supplication après avoir dit sept fois le psaume 47, comme ci-dessus.',
    'מוזגים כוס שני ומסלקים את הקערה כאלו כבר אכלו כדי שיראו התינוקות וישאלו': 'On verse la deuxième coupe et l\'on retire le plateau comme si l\'on avait déjà mangé, pour que les enfants le remarquent et posent des questions',
    'מחזירים הקערה למקומה על השולחן ואומר ההגדה, ותהיה המצה מגולה בשעת אמירת ההגדה. ורק בעת שאוחז הכוס בידו יכסנה': 'On remet le plateau à sa place sur la table et l\'on dit la Haggada, la matsa étant découverte pendant la lecture. Ce n\'est que lorsqu\'on tient la coupe à la main qu\'on la couvre',
    'נוהגים לומר פיוט זה לפני תקיעת שופר, ואפילו בשבת. סימן עבאש יהודה שמואל.': 'On a l\'usage de dire ce piyout avant la sonnerie du chofar, même le Chabbat. Signature en acrostiche : « Avach Yehouda Chemouel ».',
    'נוהגים לעמוד בעת הברכות, ויושבים בעת התקיעות. ויכוונו לצאת ידי חובה בברכות ובתקיעות, והתוקע יכוין להוציא כל מי ששומע אותו בברכות ובתקיעות.': 'On a l\'usage de se tenir debout pendant les bénédictions et de s\'asseoir pendant les sonneries. On a l\'intention de s\'acquitter de son obligation par les bénédictions et les sonneries, et le sonneur a l\'intention d\'acquitter tous ceux qui l\'entendent, par les bénédictions et les sonneries.',
    'קוראים ענין הולדת יצחק בפרשת וירא, אם חל בשבת עולים שבעה, ואם חל בחול עולים חמשה.': 'On lit le récit de la naissance d\'Its\'hak dans la paracha Vayéra ; si c\'est Chabbat, sept personnes sont appelées, et si c\'est un jour de semaine, cinq.',
    'במידה א\'': 'Au 1er attribut',
    'במידה ב\'': 'Au 2e attribut',
    'במידה ג\'': 'Au 3e attribut',
    'במידה ד\'': 'Au 4e attribut',
    'במידה ה\'': 'Au 5e attribut',
    'במידה ו\'': 'Au 6e attribut',
    'במידה ז\'': 'Au 7e attribut',
    'במידה ח\'': 'Au 8e attribut',
    'במידה ט\'': 'Au 9e attribut',
    'במידה י"א': 'Au 11e attribut',
    'במידה י"ב': 'Au 12e attribut',
    'במידה י"ג': 'Au 13e attribut',
    'במידה י\'': 'Au 10e attribut',
    'משמאל': 'À gauche',
    'יקח בידו כוס יין. וישפוך בכלי שלש פעמים כשיאמר דם ואש ותימרות עשן וכן באומרו עשר מכות ישפוך עשר פעמים בכל מכה ישפוך מעט וכן דצ"ך עד"ש באח"ב סך הכל ט"ז פעמים.': 'On prend une coupe de vin à la main et l\'on en verse trois fois dans un récipient en disant « Dam vaech vétimrot achan » ; de même en disant « dix plaies », on verse dix fois, un peu à chaque plaie ; de même pour « Détsakh Adach Béa\'hav » : au total seize fois.',
    'כל אחד מבני הבית יקח כוסו בידו ויעמוד, והמקדש יקבל את הכוס בשתי ידיו משתי ידיו של אדם אחר, ואחר כך יאחזנו רק בימין ויקדש ויכוין להוציא את השומעים ידי חובתם וגם הם יכונו לצאת ידי חובה': 'Chacun des membres de la maison prend sa coupe à la main et se tient debout ; celui qui fait le Kiddouch reçoit la coupe à deux mains de celui d\'un autre, puis ne la tient que de la main droite et fait le Kiddouch, avec l\'intention d\'acquitter ceux qui l\'entendent, et eux aussi ont l\'intention de s\'acquitter de leur obligation',
    'יקח שלשת המצות (שתי השלמות והפרוסה שביניהן) ויברך המוציא וישמיט מצה התחתונה ויברך על השלימה והפרוסה על אכילת מצה ויבצע שתי כזיתות (נ"ח גרם) משתיהן יחד ויאכלם בהסבה ויזהר שלא ידבר בדברים חיצונים בין אכילת מצה לאכילת הכורך': 'On prend les trois matsot (les deux entières et la moitié entre elles), on bénit « Hamotsi », on écarte la matsa du dessous, on bénit sur l\'entière et la moitié « Al akhilat matsa », on coupe deux kazaït (58 g) des deux ensemble et on les mange en s\'accoudant, en veillant à ne pas parler de choses étrangères entre la consommation de la matsa et celle du Korekh',
    'אחר שגמר סעודתו יקח חצי המצה ששמר לאפיקומן ויאכל ממנו שתי כזיתות בהסבה ואם הוא חלש וקשה עליו לאכול שתי כזיתות יאכל רק כזית אחת ויאכל אותו במקום אחד ולא בשתי מקומות ויזהר לאכלו קודם חצות ולא יאכל שום דבר אחריו וקודם שיאכלנו יאמר': 'Après avoir terminé son repas, on prend la moitié de la matsa gardée pour l\'Afikoman et l\'on en mange deux kazaït en s\'accoudant ; si l\'on est faible et qu\'il est pénible d\'en manger deux, on n\'en mange qu\'un seul. On le mange à un seul endroit et non à deux, on veille à le manger avant minuit, on ne mange plus rien après, et avant de le manger on dit',
    'יקח מצה האמצעית ויחלקנה לשני חלקים חלק אחד גדול כצורת "ו" ויצניענו לאפיקומן וחלק השני קטן כצורת "ד" יניחנו בין שתי המצות וקודם שיעשה מצות יחץ יאמר': 'On prend la matsa du milieu et on la divise en deux parts : une grande, en forme de « vav », que l\'on cache pour l\'Afikoman, et une petite, en forme de « dalet », que l\'on place entre les deux autres matsot ; avant de faire le Yahats, on dit',
    'ראשי תיבות הפסוקים דלהלן: יקהרוע"ה ישהטונ"ה, דהיינו קרע שטן שהוא משולב כל אחד בשם הוי"ה ברוך הוא, כדי למתקם.': 'Initiales des versets suivants : « Yékharoéa Yéchatonéa », c\'est-à-dire « Kera Satan », chacune combinée avec le Nom Havaya, béni soit-Il, afin de l\'adoucir.',
    'בעת התקיעות אסור לדבר, ואפילו בלחש, כדי שישמע כל התקיעות מתחילה ועד סוף. ובין תשר"ת לתש"ת, ובין תש"ת לתר"ת יש נוהגין להתוודות בלחש, וצריך התוקע להמתין מעט, כדי לתת לציבור זמן להתוודות. וזה נוסח הוידוי הכתוב בספר "לשון חכמים" (ולפי דעת מרן הגר"ע יוסף שליט"א אין להתוודות כלל)': 'Pendant les sonneries, il est interdit de parler, même à voix basse, afin d\'entendre toutes les sonneries du début à la fin. Entre Tachrat et Tachat, et entre Tachat et Tarat, certains ont l\'usage de confesser leurs fautes à voix basse, et le sonneur doit attendre un peu pour laisser à l\'assemblée le temps de se confesser. Voici le texte de la confession écrit dans le livre « Lachon \'Hakhamim » (selon l\'avis de Maran le Gaon Rabbi Ovadia Yossef, il ne faut pas du tout se confesser).',
    'ביום א\' של ר"ה, ואפילו אם חל בשבת, הולכים אחר תפלת מנחה אל הים או נהר או מעין או בור, ואומרים סדר תשליך. ואם אפשר טוב לצאת מחוץ לעיר. וטוב אם יש במקום המים גם דגים. מי שלא אמר תשליך ביום א\', יאמר ביום ב\' לאחר תפלת מוסף. ומתחילים במאמר זה מהזוהר הקדוש.': 'Le 1er jour de Roch Hachana, même si c\'est Chabbat, on va après la prière de Minha vers la mer, un fleuve, une source ou un puits, et l\'on dit l\'office de Tachlikh. Si possible, il est bon de sortir de la ville, et mieux encore s\'il y a aussi des poissons dans l\'eau. Celui qui n\'a pas dit Tachlikh le premier jour le dit le deuxième jour après la prière de Moussaf. On commence par ce passage du saint Zohar.',
    'יגביה שני צידי הגלימה או המעיל מחציים, ויאמר "מי אל כמוך" וגו\' מילה במילה, ויכוין בליבו שהם כנגד י"ג מידות. וכשיאמר "ותשליך" וגו\', ינער הבגד לכיוון המים, ויכוין שכל המלאכים הרעים שנבראו מכח עוונותיו, וגם המקטרג העליון, יושלכו במצולות ים העליון דפלוני ונחש. ויחזור סדר זה ג\' פעמים. מה שמנער הבגד הוא פועל דמיוני לחיזוק הדבר שמתכוונים עליו, כמ"ש (נחמיה ה, יג) : "גם חוצני (פירוש בגדי) נערתי ואומרה ככה ינער האלהים".': 'On soulève les deux côtés de son vêtement ou de son manteau à mi-hauteur et l\'on dit « Mi El Kamokha » etc. mot à mot, en ayant dans le cœur l\'intention qu\'ils correspondent aux treize attributs. En disant « Véttachlikh » etc., on secoue le vêtement en direction de l\'eau, avec l\'intention que tous les mauvais anges créés par la force de ses fautes, ainsi que l\'accusateur d\'en haut, soient jetés dans les profondeurs de la mer d\'en haut, celle de « Peloni » et du Serpent. On répète ce rituel trois fois. Secouer le vêtement est un geste symbolique qui renforce ce que l\'on a en vue, comme il est écrit (Néhémie 5, 13) : « Je secouai aussi mon vêtement et je dis : ainsi Dieu secouera… ».',
    'ושותה רביעית או מלוא לוגמיו ויתן לכל המסובין, ואח"כ יטול ידיו, ויברך "על נטילת ידיים" ויבצע על שני כיכרות. ויש נוהגים לעשות גם ביום את סדר הסימנים שעושים בלילה.': 'On boit une révi\'it ou une pleine gorgée et l\'on donne à boire à tous les convives, puis l\'on se lave les mains, on bénit « Al nétilat yadayim » et l\'on coupe le pain sur deux pains. Certains ont l\'usage de faire aussi de jour le rituel des signes de bon augure que l\'on fait la nuit.',
    'לפני החזרה יש נוהגים לומר את הפיוט "ה\' שמעתי שמעך יראתי" המובא בשחרית, והמדקדקים מקפידים לא להפסיק בין תפלת לחש לחזרה, ורק אומרים: "אוחילה לאל"': 'Avant la répétition, certains ont l\'usage de dire le piyout « Adonaï chamati chimakha yaréti », donné à Chaharit ; les scrupuleux veillent à ne pas interrompre entre la prière silencieuse et la répétition, et disent seulement : « Ohila laël »',
    'טוב לומר לפני התפלה הזוהר הק\' "אמר רבי שמעון" כי דברים אלה עמוקים מאד, והמבין סודם של דברים אלה ידע כמה תועלת גדולה נעשה באמירתם לתיקון אותו היום.': 'Il est bon de dire avant la prière le saint Zohar « Amar Rabbi Chimon », car ces choses sont très profondes, et celui qui comprend leur secret saura quel grand profit est obtenu en les disant, pour la réparation de ce jour.',
    'לוקח מן הכרפס פחות מכזית – כדי שלא יתחייב בברכה אחרונה – טובל במי מלח, מברך "בורא פרי האדמה", ומכווין לפטור בברכה גם את המרור. אוכל בלא הסבה.': 'On prend du karpas, moins d\'un kazaït pour ne pas être tenu à la bénédiction finale, on le trempe dans l\'eau salée, on bénit « Boré péri haadama » avec l\'intention de couvrir aussi le maror. On le mange sans s\'accouder.'
});
function sdInlineRubricFr(he) {
    let k = String(he).replace(/[״“”]/g, '"').replace(/[׳‘’]/g, '\'').replace(/\s+/g, ' ').trim();
    const paren = /^\(.*\)$/.test(k);
    if (paren) k = k.slice(1, -1).trim();
    const colon = /\s*:$/.test(k);
    k = k.replace(/\s*:$/, '').trim();
    const fr = SD_INLINE_RUBRICS[k] || SD_INLINE_RUBRICS[k.replace(/\u05BE/g, '')];     // « ראש־השנה » (avec maqaf) ou « ראשהשנה » : même consigne
    if (!fr) return null;
    return (paren ? '(' : '') + sdT(fr) + (colon ? SD_COLON : '') + (paren ? ')' : '');
}
// Une consigne qui suit son texte (« ביותר ממין אחד יאמר: כל מין על מינו ») ou une consigne vocalisée par erreur de frappe : la consigne en français, puis ce qu'il faut dire en hébreu.
// → { fr, rest, tail } ou null si la liste ne connaît pas la consigne.
function sdSplitRubricFr(he) {
    let t = String(he).replace(/\s+/g, ' ').trim(), paren = false;
    if (/^\(.*\)$/.test(t)) { paren = true; t = t.slice(1, -1).trim(); }
    const whole = sdInlineRubricFr(SiddurCore.stripNiqqud(t));
    if (whole) return { fr: (paren ? '(' : '') + whole + (paren ? ')' : ''), rest: '', tail: '' };
    const c = t.indexOf(':');
    if (c < 0) {
        // Une consigne sans « : » suivie directement du texte vocalisé (« בתענית ציבור אומר כאן הש"ץ עֲנֵנוּ… ») : les mots sans voyelles du début.
        const words = t.split(' ');
        let n = 0;
        while (n < words.length && !SD_HAS_NIQQUD.test(words[n])) n++;
        if (n === 0 || n === words.length) return null;
        const head = sdInlineRubricFr(words.slice(0, n).join(' ').replace(/^[(\[]/, ''));
        return head ? { fr: (paren ? '(' : '') + head, rest: words.slice(n).join(' '), tail: paren ? ')' : '' } : null;
    }
    const lead = sdInlineRubricFr(SiddurCore.stripNiqqud(t.slice(0, c + 1)).replace(/^[(\[]\s*/, ''));
    if (!lead) return null;
    return { fr: (paren ? '(' : '') + lead, rest: t.slice(c + 1).trim(), tail: paren ? ')' : '' };
}
// Une consigne vocalisée seule dans son segment (« וְטוֹעֲמִים הַכּוֹס וְאַחַר־כָּךְ אוֹמְרִים: ») : courte, elle finit par « il dit / ils disent ».
const sdVocalizedRubric = s => { const b = SiddurCore.stripNiqqud(s).replace(/\s+/g, ' ').trim(); return b.length <= 90 && /(?:^|\s)(?:ו?אומר|ו?אומרים|יאמר)\s*:?$/.test(b); };
// Quelques textes hébreux portent une consigne en français entre parenthèses (« (les femmes disent) ») : elle seule change de langue.
const sdMixedText = v => UI_LANG === LanguageCore.BASE || !/[a-z]{3}/.test(v) ? v : v.replace(/[A-Za-zÀ-ÿ][^\u0590-\u05FF()]*[A-Za-zÀ-ÿ]/g, m => sdT(m));
function sdTextNode(v) {
    const n = document.createTextNode(sdMixedText(sdText(v)));
    sdOrigText.set(n, v);
    return n;
}
function sdBlank(k) { return k.t === 'text' && !k.v.trim(); }
function sdCap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function sdFirstWords(text, n) {
    const words = String(text).replace(/[:.,]/g, ' ').trim().split(/\s+/).filter(Boolean);
    return words.slice(0, n || 3).join(' ') + (words.length > (n || 3) ? '…' : '');
}
// Ce qu'on fait si l'on s'est trompé, et depuis quand vaut une variante : texte du siddour Maguen Avot (Minha p. 136-147, commentaires
// p. 163 et 544), repris tel quel. Contenu halakhique : **à relire sur le livre**.
const SD_VAR_SINCE = {
    dewWinter: 'depuis Moussaf de Chémini Atséret',
    dewSummer: 'depuis Moussaf du 1er jour de Pessah',
    barechSummer: 'depuis \'Hol hamoèd Pessah jusqu\'au 7 \'Hechvan ; hors d\'Israël, jusqu\'au 60e jour après la Tekoufa de Tichri (nuit du 4 au 5, ou du 5 au 6 décembre)',
    barechWinter: 'depuis la nuit du 7 \'Hechvan ; hors d\'Israël, depuis le 60e jour après la Tekoufa de Tichri (nuit du 4 au 5, ou du 5 au 6 décembre) ; jusqu\'à Minha de la veille de Pessah'
};
const SD_ERR_NOTES = {
    dewSummer: 'Si, en été, on a dit « morid haguéchem », mais qu\'on s\'en rende compte avant d\'avoir dit « baroukh ata Adonaï », on reprend « Ata guibor ». Si l\'on s\'en rend compte au moment où l\'on a dit « baroukh ata Adonaï », on ajoute « lamedéni \'houkékha » puis on reprend « Ata guibor ». Si l\'on a déjà dit « mé\'hayé hamétim », on reprend au début de la Amida. Si l\'on est dans le doute, pendant les trente jours qui suivent le premier jour de Pessah, on reprend au début de la Amida.',
    dewWinter: 'Si, en hiver, on a dit « morid hatal », mais qu\'on s\'en rende compte avant d\'avoir dit « baroukh ata Adonaï », il convient de reprendre à « Ata guibor ». Si l\'on s\'en rend compte au moment où l\'on a dit « baroukh ata Adonaï », on continue « mé\'hayé hamétim », et non « lamedéni \'houkékha ». On ne l\'intercalera pas non plus entre deux bénédictions.',
    barechSummer: 'Si l\'on s\'est trompé en disant « Barekh \'alénou » en été et qu\'on s\'en rende compte au milieu de la bénédiction, on reprendra « Barékhénou ». Si l\'on s\'en rend compte après avoir dit « baroukh ata Adonaï » mais avant « mévarekh hachanim », on dira « lamedéni \'houkékha » et on dira à nouveau « Barékhénou ». Si l\'on a déjà dit « mévarekh hachanim », ou si l\'on s\'en rend compte plus tard, on reprendra dans l\'ordre depuis « Barékhénou ». Si l\'on ne s\'en rend compte qu\'après avoir dit le « Yihyou leratson » qui suit « Elohaï netsor », même si l\'on n\'a pas fait les trois pas en arrière, on reprendra au début de la Amida. Si l\'on a dit « Barekh \'alénou » pendant les jours qui suivent Souccot mais avant le 7 \'Hechvan, selon la loi stricte on n\'aurait pas besoin de se reprendre ; cependant il conviendrait de réciter à nouveau la Amida à titre d\'offrande volontaire, en disant : « Si j\'ai l\'obligation de répéter la Amida, je le fais pour m\'acquitter de mon devoir, et sinon que ce soit à titre d\'offrande volontaire. »',
    barechWinter: 'Si l\'on s\'est trompé en disant « Barékhénou » en hiver, et qu\'on s\'en rende compte au milieu de la bénédiction, on reprendra « Barekh \'alénou ». Si l\'on s\'en rend compte après avoir dit « mévarekh hachanim », mais avant de commencer « Téka\' », on dira alors « véten tal oumatar liverakha » puis « Téka\' béchofar gadol ». Si l\'on ne s\'en rend compte qu\'après avoir commencé « Téka\' », on continuera la prière jusqu\'à « Chéma\' kolénou » ; là, avant de dire « ki ata choméa\' téfilat kol pé », on ajoutera « véten tal oumatar liverakha ». Si, là aussi, on a oublié de le dire et qu\'on s\'en rende compte entre « baroukh ata Adonaï » et « choméa\' téfila », on dira « lamedéni \'houkékha » et on reprendra « Chéma\' kolénou » en ajoutant « véten tal oumatar liverakha ». Si l\'on s\'en rend compte après avoir dit « choméa\' téfila » mais avant de commencer « Retsé », on ajoutera alors « véten tal oumatar liverakha ». Si l\'on a déjà commencé « Retsé », ou si l\'on s\'en rend compte par la suite, on reprendra dans l\'ordre à partir de « Barekh \'alénou ». Si l\'on ne s\'en rend compte qu\'après avoir dit le « Yihyou leratson » qui suit « Elohaï netsor », même si l\'on n\'a pas encore fait trois pas en arrière, on reprendra au début de la Amida.'
};
// Les autres ajouts : reconnus par leurs mots (sans voyelles) et leur condition.
const SD_TEXT_NOTES = [
    { atom: 'aseret', re: /זכרנו לחיים/, t: 'Si l\'on n\'a pas dit « zokhrénou le\'hayim » et que l\'on s\'en aperçoive avant de prononcer le Nom divin, on se reprend, mais si on l\'a déjà prononcé, on ne se reprend pas.' },
    { atom: 'aseret', re: /מי כמוך אב הרחמן|וכתוב לחיים|ובספר חיים/, t: 'Si on a omis de le dire et que l\'on s\'en aperçoive avant de prononcer le Nom divin de la bénédiction suivante, on se reprend, sinon on ne se reprend pas.' },
    { atom: 'aseret', re: /המלך הקדוש/, t: 'Pendant les dix jours de pénitence, si on oublie et on dit « hael hakadoch », ou que l\'on soit dans le doute, et que l\'on ne s\'en souvienne pas tout de suite, on reprend la Amida à son début. Si l\'officiant se trompe, il reprend à « Atta kadoch » et continue normalement.' },
    { atom: 'aseret', re: /המלך המשפט/, t: 'Si l\'on se trompe et que l\'on se rend compte tout de suite (le temps de dire « chalom \'alékha rabi »), on reprendra « hamélekh hamichpat ». Si l\'on s\'en souvient avant le verset « yihyou lératson », on reprend à « Hachiva chofeténou », mais si c\'est après, on reprend la Amida à son début. Il conviendra de la réciter à titre d\'offrande volontaire.' },
    { atom: 'rc', re: /יעלה ויבא/, t: 'Si on a omis de dire « Ya\'alé véyavo », on se reprend, sauf pour la prière du soir de Roch \'Hodech.' },
    { atom: 'hanukkah', re: /על הנסים|על הניסים/, t: 'Si on a omis de dire « Véal hanissim » et que l\'on s\'en aperçoive avant de prononcer le Nom divin de la prochaine bénédiction, on se reprend, sinon on ne se reprend pas.' },
    { atom: 'tishaBav', re: /נחם/, t: 'Si le 9 Av, on n\'a pas dit « Na\'hem » et qu\'on ne s\'en rende compte qu\'après avoir dit « baroukh atta Adonaï », on ne se reprend pas.' },
    { atom: 'fastPublic', re: /עננו/, t: 'Celui qui jeûne récite « \'Anénou ». L\'officiant qui a oublié de dire « \'Anénou » entre « Goël » et « Rofé » le dira comme le particulier, sans le Nom divin.' }
];
const SD_ATOM_FAMILY = { ch: 'rc', chPesach: 'rc', chSukkot: 'rc', purim: 'hanukkah', fastIndividual: 'fastPublic' };
function sdErrNote(atoms, bodyText) {
    for (const a of atoms) if (SD_ERR_NOTES[a]) return SD_ERR_NOTES[a];
    const fam = atoms.map(a => SD_ATOM_FAMILY[a] || a);
    const bare = SiddurCore.stripNiqqud(bodyText);
    const hit = SD_TEXT_NOTES.find(n => fam.indexOf(n.atom) !== -1 && n.re.test(bare));
    return hit ? hit.t : '';
}
// Une règle courte s'affiche telle quelle ; une longue se replie sous « Si l'on s'est trompé ».
function sdNoteEl(text) {
    if (text.length <= 170) { const p = sdEl('p', 'sd-var-note', text); p.lang = UI_LANG; return p; }
    const d = sdEl('details', 'sd-var-note sd-var-more');
    d.appendChild(sdEl('summary', '', 'Si l\'on s\'est trompé'));
    const p = sdEl('p', '', text);
    p.lang = UI_LANG;
    d.appendChild(p);
    return d;
}

// Un bloc de variante. fill(host) y met le texte ; label : le nom en français ; bodyText : le texte (pour les premiers mots et la règle).
// forced : l'état déjà calculé ('on' / 'off' / 'unknown'), quand la condition n'est pas une consigne du livre (le psaume du jour).
function sdVarBlock(atoms, label, bodyText, fill, forced) {
    const state = forced || SiddurCore.evaluate(atoms, sdCtx);
    const name = label || sdCap(sdAtomsLabel(atoms));
    const note = sdErrNote(atoms, bodyText);
    // forced 'fold-unknown' : un passage « selon le cas » replié par défaut (le psaume de la maison d'un deuil).
    // 'fold-ind' : un jeûne individuel reste possible (l'application ne le sait pas) : replié « pas aujourd'hui », jamais masqué.
    if ((state === 'off' && !sdPrefs.all) || state === 'fold-unknown' || state === 'fold-house' || (state === 'fold-ind' && !sdPrefs.all)) {
        if (state === 'off' && sdPrefs.hideOff) return document.createDocumentFragment();
        const fold = sdEl('details', 'sd-fold');
        const sum = sdEl('summary');
        sum.appendChild(sdEl('span', 'sd-fold-lab', sdT(name) + (state === 'off' ? ' · ' + tx('pas aujourd\'hui') : state === 'fold-ind' ? ' · ' + tx('pas aujourd\'hui (sauf jeûne individuel)') : state === 'fold-house' ? ' · ' + tx('remplacé (maison en deuil)') : ' · ' + tx('selon le cas'))));
        const he = sdEl('span', 'sd-fold-he');
        he.lang = 'he'; he.dir = 'rtl';
        he.appendChild(sdTextNode(sdFirstWords(bodyText)));
        sum.appendChild(he);
        fold.appendChild(sum);
        fill(fold);
        if (note) fold.appendChild(sdNoteEl(note));
        return fold;
    }
    const box = sdEl('div', 'sd-var' + (state === 'on' ? ' is-on' : state === 'unknown' ? ' is-unknown' : ''));
    const head = sdEl('p', 'sd-var-head');
    if (state === 'on') head.appendChild(sdEl('span', 'sd-chip', 'Aujourd\'hui'));
    else if (state === 'unknown') head.appendChild(sdEl('span', 'sd-chip is-unknown', 'Selon le cas'));
    head.appendChild(sdEl('span', '', name));
    const since = atoms.map(a => SD_VAR_SINCE[a]).filter(Boolean)[0];
    if (since) head.appendChild(sdEl('span', 'sd-var-since', '(' + sdT(since) + ')'));
    box.appendChild(head);
    fill(box);
    if (note) box.appendChild(sdNoteEl(note));
    return box;
}

// La bénédiction finale du Hallel (« … Mélekh méhoulal bétichbahot ») selon le rite : qui la dit, et quand.
const SD_HALLEL_FINAL = {
    sefarade: 'Usage séfarade : au Hallel complet, l\'officiant dit cette bénédiction finale à voix haute pour l\'assemblée, qui répond « Amen » ; celui qui prie seul la dit aussi. Au demi-Hallel (Roch \'Hodech…), on ne la dit pas.',
    ashkenaze: 'Usage ashkénaze : chacun dit cette bénédiction finale, même en priant seul.',
    habad: 'Usage \'Habad : on dit cette bénédiction finale aussi les jours de demi-Hallel (Roch \'Hodech, \'Hol haMoed Pessah).'
};
function sdHallelFinalNote(rite) {
    const p = sdEl('p', 'sd-origin sd-hallel-final', '');
    p.appendChild(sdEl('strong', '', 'Bénédiction finale · '));
    p.appendChild(document.createTextNode(sdT(SD_HALLEL_FINAL[rite])));
    p.lang = UI_LANG;
    return p;
}

// Une consigne seule dans son segment : sa traduction française (ou l'hébreu si on l'a demandé, ou s'il n'y a pas de traduction).
// Les textes dont les paragraphes non vocalisés sont des explications (pas des prières) : Prélèvement de la 'halla, Birkat haGomel, avant le repas de Chabbat.
const SD_EXPLAIN_SECTIONS = /^(hala|chabbat-ch-gomel|chabbat-seouda-2|chabbat-seouda-4)$/;
let sdCurSection = '';
function sdRubricEl(tree, fr) {
    const kids = tree.c.filter(k => !sdBlank(k));
    const mark = kids.length === 1 && kids[0].m && kids[0].m.role === 'rubric' ? kids[0].m : null;
    const state = mark ? SiddurCore.evaluate(mark.atoms, sdCtx) : null;
    const el = sdEl('p', 'sd-rub' + (state === 'on' ? ' is-on' : state === 'off' && !sdPrefs.all ? ' is-off' : ''));
    if (state === 'on') el.appendChild(sdEl('span', 'sd-chip', 'Aujourd\'hui'));
    if (!fr) fr = sdInlineRubricFr(SiddurCore.plain(tree));       // pas de traduction du segment : la table des consignes courtes
    if (fr && !sdPrefs.heRub) {
        el.lang = UI_LANG;
        el.appendChild(document.createTextNode(fr));
    } else {
        el.lang = 'he'; el.dir = 'rtl';
        el.appendChild(sdTextNode(SiddurCore.plain(tree).replace(/\s+/g, ' ').trim()));
    }
    return el;
}

// Le segment : un titre, une consigne seule, ou du texte. Une variante assez longue (une phrase) ou un segment fait seulement de variantes
// (été / hiver) passe en blocs ; les variantes d'un mot ou deux (« הַשָּׁלוֹם ») restent dans la ligne.
function sdRenderSegment(tree, index, fr) {   // tree peut être remplacé par son contenu (segment tout en gras)
    // Une consigne mise en gras dans la source (<b><small>…</small></b>) est une consigne comme les autres : on la lit à travers le gras, pour la montrer en français.
    const outer = tree.c.filter(k => !sdBlank(k));
    if (index > 0 && outer.length === 1 && outer[0].t === 'tag' && outer[0].n === 'b' && (!SD_HAS_NIQQUD.test(SiddurCore.plain(tree)) || (fr && !sdPrefs.heRub && (sdFewVowels(SiddurCore.plain(tree)) || sdVocalizedRubric(SiddurCore.plain(tree)))))) {
        // Le gras peut être imbriqué (« <b><b><small>…</small></b></b> ») : on descend tant qu'il n'y a qu'un gras.
        let node = outer[0], inner = node.c.filter(k => !sdBlank(k));
        while (inner.length === 1 && inner[0].t === 'tag' && inner[0].n === 'b') { node = inner[0]; inner = node.c.filter(k => !sdBlank(k)); }
        if (inner.length && inner.every(k => k.t === 'tag' && k.n === 'small')) tree = { t: 'tag', n: 'root', c: node.c };
    }
    const kids = tree.c.filter(k => !sdBlank(k));
    const isTitle = index === 0 && kids[0] && kids[0].t === 'tag' && kids[0].n === 'big';
    // Un paragraphe d'explication (non vocalisé, long) d'un texte qui n'est pas une prière : on le lit en français (sauf consignes en hébreu).
    if (!isTitle && fr && !sdPrefs.heRub && index > 0 && SD_EXPLAIN_SECTIONS.test(sdCurSection) && sdFewVowels(SiddurCore.plain(tree)) && (SiddurCore.plain(tree).match(/[א-ת]/g) || []).length >= 40) return sdRubricEl(tree, fr);
    if (!isTitle && kids.length && kids.every(k => k.t === 'tag' && k.n === 'small') && (!SD_HAS_NIQQUD.test(SiddurCore.plain(tree)) || (fr && !sdPrefs.heRub && (sdFewVowels(SiddurCore.plain(tree)) || sdVocalizedRubric(SiddurCore.plain(tree)))))) return sdRubricEl(tree, fr);
    // Un intertitre du livre (« מודים דרבנן » suivi de sa consigne, « קריאה ליום הראשון ») : sans voyelles, un titre court en gras ;
    // montré en français comme une consigne, en plus appuyé. Les chants non vocalisés (araméen) ont un texte long : ils ne sont pas concernés.
    if (!isTitle && fr && !sdPrefs.heRub && index > 0 && !SD_HAS_NIQQUD.test(SiddurCore.plain(tree))) {
        const outside = SiddurCore.plain(tree.c.filter(k => !(k.t === 'tag' && k.n === 'small'))).trim();
        const marked = tree.c.some(k => k.t === 'tag' && (k.n === 'b' || k.n === 'big' || k.n === 'small'));
        if (outside && outside.length <= 30 && marked) { const h = sdRubricEl(tree, fr); h.classList.add('sd-rub-head'); return h; }
    }
    const newP = () => { const p = sdEl(isTitle ? 'h4' : 'p', isTitle ? 'sd-title' : 'sd-seg'); p.lang = 'he'; p.dir = 'rtl'; return p; };
    // Un segment entièrement en gras dans la source (une seule balise <b> autour de tout) : on cherche ses variantes à l'intérieur.
    if (!isTitle && kids.length === 1 && kids[0].t === 'tag' && kids[0].n === 'b' && !kids[0].m && kids[0].c.some(k => k.m)) tree = { t: 'tag', n: 'root', c: kids[0].c };
    // les variantes de premier niveau : marqueur + corps, ou consigne et corps dans la même balise (« self » : « בחוה"מ פסח: חג המצות… »)
    const vars = {};
    tree.c.forEach(k => {
        if (!k.m) return;
        if (k.m.role === 'self') { const after = sdAfterColon([k]); if (after.found) vars[k.m.id] = { m: k.m, bodies: after.nodes, self: k }; return; }
        if (k.m.role !== 'marker' && k.m.role !== 'body') return;
        const v = vars[k.m.id] || (vars[k.m.id] = { m: k.m, bodies: [] });
        if (k.m.role === 'body') v.bodies.push(k);
    });
    const outside = SiddurCore.stripNiqqud(SiddurCore.plain(tree.c.filter(k => !(k.m && vars[k.m.id]))));
    const onlyVars = !/[א-ת]/.test(outside);
    const block = {};
    Object.keys(vars).forEach(id => {
        const v = vars[id];
        const len = SiddurCore.stripNiqqud(SiddurCore.plain(v.bodies)).replace(/\s+/g, ' ').trim().length;
        if (v.bodies.length && (onlyVars || len >= 25)) block[id] = v;
    });
    if (!Object.keys(block).length) {
        const el = newP();
        if (kids.length && kids.every(k => k.t === 'tag' && k.n === 'small')) el.classList.add('sd-seg-small');
        sdRenderNodes(tree.c, el);
        const inl = [];
        (function walk(n) { (n.c || []).forEach(k => { if (k.m && (k.m.role === 'marker' || k.m.role === 'self') && SiddurCore.evaluate(k.m.atoms, sdCtx) === 'on') inl.push(k.m.atoms); if (k.t === 'tag') walk(k); }); })(tree);
        const note = inl.length ? sdErrNote(inl[0], SiddurCore.plain(tree)) : '';
        if (!note) return el;
        const wrap = sdEl('div', 'sd-segbox');
        wrap.appendChild(el);
        wrap.appendChild(sdNoteEl(note));
        return wrap;
    }
    const wrap = sdEl('div', 'sd-segbox');
    let cur = null;
    const flush = () => { if (cur && cur.textContent.trim()) wrap.appendChild(cur); cur = null; };
    tree.c.forEach(k => {
        const v = k.m && block[k.m.id];
        if (!v) { if (!cur) cur = newP(); sdRenderNodes([k], cur); return; }
        if (k.m.role !== 'marker' && k.m.role !== 'self') return;   // le corps est rendu avec son marqueur
        flush();
        const bodyText = SiddurCore.plain(v.bodies);
        wrap.appendChild(sdVarBlock(v.m.atoms, '', bodyText, host => {
            const p = newP();
            // un corps en <small> est rendu à taille normale : c'est le texte à dire
            const flat = (list) => list.forEach(b => { if (b.t === 'tag' && b.n === 'small') flat(b.c); else sdRenderNodes([b], p, true); });
            flat(v.bodies);
            host.appendChild(p);
        }));
    });
    flush();
    return wrap;
}

// --- Repères de prière (refonte, étape 3) ------------------------------------------------------------------------------------------
// Dans la Amida : le nom de chaque bénédiction au-dessus d'elle, la traduction de sa conclusion après elle (« [… bouclier d'Avraham.] »),
// le signe des inclinaisons, et le mot à mot du début. Partout : le Nom divin écrit יְהֹוָה avec « אדני » au-dessus (réglage), comme dans le
// Maguen Avot ; la vocalisation de kavana de la source (יַהַוַהַ…) reste dans l'infobulle et revient avec le réglage « comme la source ».
// Repérage par les premiers mots (sans voyelles) de chaque segment. Traductions et noms écrits pour l'application : **à relire**.
const SD_BERAKHOT = [
    { id: 'avot', he: 'ברכת אבות', fr: 'Les Patriarches', start: /^ברוך אתה .*אלהינו ואלהי אבותינו/, end: /מגן אברהם/, hat: 'bouclier d\'Avraham' },
    { id: 'gevourot', he: 'ברכת גבורות', fr: 'La puissance divine', start: /^אתה גבור/, end: /מחיה המתים/, hat: 'qui ressuscite les morts' },
    { id: 'kedoucha', he: 'ברכת הקדושה', fr: 'La sainteté du Nom', start: /^אתה קדוש/, end: /האל הקדוש|המלך הקדוש/, hat: 'le D. qui est Saint', hatAseret: 'le Roi qui est Saint' },
    { id: 'bina', he: 'ברכת הדעת', fr: 'L\'intelligence', start: /^אתה חונן/, end: /חונן הדעת/, hat: 'qui gratifie d\'intelligence' },
    { id: 'techouva', he: 'ברכת התשובה', fr: 'Le retour', start: /^השיבנו/, end: /הרוצה בתשובה/, hat: 'qui veut la pénitence' },
    { id: 'selikha', he: 'ברכת הסליחה', fr: 'Le pardon', start: /^סלח לנו/, end: /המרבה לסל/, hat: 'qui multiplie Son pardon' },
    { id: 'gueoula', he: 'ברכת הגאולה', fr: 'La délivrance', start: /^ראה נא/, end: /גואל ישראל/, hat: 'qui sauve Israël' },
    { id: 'refoua', he: 'ברכת הרפואה', fr: 'La guérison', start: /^רפאנו/, end: /רופא חולי/, hat: 'qui guérit les malades de Son peuple Israël' },
    { id: 'chanim', he: 'ברכת השנים', fr: 'Les récoltes de l\'année', start: /^(ברכנו|ברך עלינו)/, end: /מברך השנים/, hat: 'qui bénit les années' },
    { id: 'kibouts', he: 'ברכת קבוץ גלויות', fr: 'Le rassemblement des exilés', start: /^תקע בשופר/, end: /מקבץ נדחי/, hat: 'qui rassemble les exilés de Son peuple Israël' },
    { id: 'din', he: 'ברכת השבת המשפט', fr: 'La justice', start: /^השיבה שופטינו/, end: /אוהב צדקה ומשפט|המלך המשפט/, hat: 'Roi qui aime charité et justice', hatAseret: 'le Roi de la justice' },
    { id: 'minim', he: 'ברכת המינים', fr: 'Contre les calomniateurs', start: /^ולמלשינים|^למינים/, end: /שובר אויבים/, hat: 'qui brise les ennemis et soumet les scélérats' },
    { id: 'tsadikim', he: 'ברכת הצדיקים', fr: 'Les justes', start: /^על הצדיקים/, end: /ומבטח לצדיקים/, hat: 'appui et abri pour les justes' },
    { id: 'yerouchalayim', he: 'ברכת בנין ירושלים', fr: 'Jérusalem', start: /^תשכון בתוך ירושלים|^ולירושלים/, end: /בונה ירושלים|מנחם ציון/, hat: 'qui construit Jérusalem', hatTishaBav: 'qui console Sion et réédifie Jérusalem' },
    { id: 'david', he: 'ברכת מלכות בית דוד', fr: 'Le règne de David', start: /^את צמח דוד/, end: /קרן ישועה/, hat: 'qui fait croître la corne du salut' },
    { id: 'tefila', he: 'ברכת קבלת התפלה', fr: 'L\'écoute de la prière', start: /^שמע קולנו/, end: /שומע תפלה/, hat: 'qui écoute la prière' },
    { id: 'avoda', he: 'ברכת העבודה', fr: 'Le service divin', start: /^רצה /, end: /שכינתו לציון/, hat: 'qui ramène Sa présence divine à Tsion' },
    { id: 'hodaa', he: 'ברכת ההודאה', fr: 'La reconnaissance', start: /^מודים אנחנו/, end: /הטוב שמך/, hat: 'dont le Nom est bon et à Toi il convient de rendre grâce' },
    { id: 'chalom', he: 'ברכת השלום', fr: 'La paix', start: /^שים שלום/, end: /עמו ישראל בשלום/, hat: 'qui bénit Son peuple Israël par la paix. Amen' },
    { id: 'netsor', he: 'אלהי נצור', fr: 'Prière personnelle', start: /^יהיו לרצון|^אלהי נצור/ }
];
function sdIsAmida(id) { return /amida|moussaf/.test(id); }
function sdBare(tree) { return SiddurCore.stripNiqqud(SiddurCore.plain(tree)).replace(/[,.:;־\-–]/g, ' ').replace(/\s+/g, ' ').trim(); }
function sdBerakhaStart(bare, list) { return (list || SD_BERAKHOT).find(b => b.start.test(bare)) || null; }

// Birkat haMazon : les quatre bénédictions, comme dans le Maguen Avot : leur nom, qui les a instituées, la traduction de leur conclusion.
// Repérage par les premiers mots (sans voyelles), valable pour les trois rites. Noms, notes et traductions écrits pour l'application : **à relire**.
const SD_BH = [
    { id: 'hazan', he: 'ברכת הזן', fr: 'La nourriture (Birkat haZan)', start: /^ברוך אתה יהוה אלהינו מלך העולם (האל )?הזן/, end: /הזן את ?הכל/, hat: 'qui nourrit tout',
      origin: 'La première bérakha fut instituée par Moché rabbénou, en remerciement de la manne.' },
    { id: 'haarets', he: 'ברכת הארץ', fr: 'La Terre (Birkat haArets)', start: /^נודה לך/, end: /על הארץ ועל המזון/, hat: 'pour la terre et pour la nourriture',
      origin: 'La deuxième bérakha fut instituée par Yéhochoua bin Noun à l\'entrée en Terre d\'Israël, en remerciement de la Terre et de ses fruits.' },
    { id: 'yerouchalayim', he: 'בונה ירושלים', fr: 'Jérusalem (Boné Yérouchalayim)', start: /^רחם (נא )?יהוה אלהינו/, end: /בונה (ברחמיו )?ירושלים|מנחם ציון/, hat: 'qui construit Jérusalem', hatTishaBav: 'qui console Sion et réédifie Jérusalem',
      origin: 'La troisième bérakha fut instituée par David haMélèkh pour Israël et Jérusalem, et complétée par Chélomo haMélèkh pour le Temple.' },
    { id: 'hatov', he: 'הטוב והמטיב', fr: 'La bonté (Hatov véhaMétiv)', start: /^ברוך אתה יהוה אלהינו מלך העולם( לעד)? האל אבינו/,
      origin: 'La quatrième bérakha fut instituée par les sages de Yavné quand les morts de Bétar purent enfin être enterrés : « Hatov », car leurs corps ne s\'étaient pas décomposés ; « Véhamétiv », car on leur donna une sépulture.',
      endNote: 'Fin de la quatrième bérakha.' }
];
// Dans l'édition ashkénaze, la source porte déjà la note d'origine devant la bénédiction : on ne la double pas.
const SD_BH_SRC_NOTE = /^(ברכה זו|בונה ירושלים דוד|הטוב והמטיב ביבנה)/;
function sdBerakhotFor(id) { return sdIsAmida(id) ? SD_BERAKHOT : /^birkat-hamazon/.test(id) ? SD_BH : null; }

// Le Zimoun : qui parle (SiddurCore.zimounRole). L'étiquette remplace la consigne : « L'officiant », « Les assistants ».
const SD_ROLES = { lead: 'L\'officiant', resp: 'Les assistants', again: 'L\'officiant reprend après eux', go: 'L\'officiant poursuit', fast: 'Celui qui n\'a pas mangé répond' };

// Le bandeau d'une section : le nom en français et en hébreu, une phrase pour dire quand on la dit, et parfois la règle (quantités, délais).
const SD_BANNERS = [
    { id: /^birkat-hamazon/, fr: 'Birkat haMazon', sub: 'Bénédictions après le repas', he: 'בִּרְכַּת הַמָּזוֹן' },
    { id: /^al-hamihya/, fr: 'Mé\'en Chaloch', sub: 'Bénédiction après un aliment des sept espèces, une pâtisserie ou du vin', he: 'בִּרְכַּת מֵעֵין שָׁלוֹשׁ',
      intro: 'Après avoir mangé un fruit des sept espèces (olives, dattes, raisins, figues, grenades), un aliment à base de l\'une des cinq céréales (pâtisserie, pâtes…) ou bu du vin, on dit cette bérakha. Il faut avoir mangé un kazayit (environ 30 g) dans le temps d\'une \'akhilat prass (environ 7,5 minutes), ou bu un révi\'it (environ 86 ml) de vin dans le temps d\'un chtiyat révi\'it. Sinon, ou pour un autre aliment, on dit Boré néfachot.' }
];
// Les autres bénédictions : bandeau de chaque section (le nom, quand on la dit). Noms et phrases écrits pour l'application : **à relire**.
SD_BANNERS.push(
    { id: /^birkhot-hanehenin$/, fr: 'Birkot haNéhénin', sub: 'Bénédictions avant de manger ou de boire', he: 'בִּרְכוֹת הַנֶּהֱנִין' },
    { id: /^birkhot-hareach$/, fr: 'Bénédictions sur les parfums', sub: 'Birkot haRéa\'h : avant de sentir', he: 'בִּרְכוֹת הָרֵיחַ',
      legend: [['Ni arbre ni plante, ou doute', 'musc, rue, parfum synthétique en flacon…'], ['Plantes, herbes', 'menthe, géranium…'], ['Arbres, arbustes', 'clous de girofle, roses, jasmin, romarin, basilic, bâtons de cannelle…']] },
    { id: /^chehehyanou$/, fr: 'Chéhé\'héyanou', sub: 'Vêtement neuf, fruit de saison, nouvelle maison', he: 'בִּרְכַּת שֶׁהֶחֱיָנוּ' },
    { id: /^mezouza$/, fr: 'Pose de la mézouza', sub: 'Avant de la fixer', he: 'בִּרְכַּת הַמְּזוּזָה' },
    { id: /^arc-en-ciel$/, fr: 'À la vue d\'un arc-en-ciel', sub: '', he: 'בִּרְכַּת הַקֶּשֶׁת' },
    { id: /^eclairs-tonnerre$/, fr: 'Éclairs et tonnerre', sub: 'Dès qu\'on les voit ou qu\'on les entend', he: 'בִּרְכַּת בְּרָקִים וּרְעָמִים' },
    { id: /^hala$/, fr: 'Prélèvement de la \'hala', sub: 'Séparer une part de la pâte', he: 'הַפְרָשַׁת חַלָּה' },
    { id: /^maake$/, fr: 'Pose d\'un parapet', sub: 'Avant de fixer le parapet du toit', he: 'בִּרְכַּת הַמַּעֲקֶה' },
    { id: /^tevilat-kelim$/, fr: 'Immersion de la vaisselle', sub: 'Ustensiles achetés à un non-Juif', he: 'בִּרְכַּת טְבִילַת כֵּלִים' },
    { id: /^tefilat-haderekh$/, fr: 'Prière du voyageur', sub: 'En sortant de la ville', he: 'תְּפִלַּת הַדֶּרֶךְ' },
    { id: /^birkhot-hareiyot$/, fr: 'Bénédictions « à la vue de… »', sub: 'Birkhot haRéyiyot', he: 'בִּרְכוֹת הָרְאִיָּה' },
    { id: /^dayan-haemet$/, fr: 'Dayan haEmet et Hatov véhaMétiv', sub: 'À l\'annonce d\'une mauvaise ou d\'une bonne nouvelle', he: 'דַּיַּן הָאֱמֶת' }
);

// La traduction de la conclusion, entre crochets, sous chaque bénédiction courte (comme « [… qui crée le fruit de la vigne.] » du Maguen Avot). Repérage par la fin du segment, sans voyelles.
const SD_SHORT_HAT_IDS = /^(birkhot-hachahar|birkhot-hanehenin|birkhot-hareach|chehehyanou|mezouza|arc-en-ciel|eclairs-tonnerre|maake|hala|tevilat-kelim|birkhot-hareiyot|dayan-haemet)$/;
const SD_SHORT_HATS = [
    [/בורא מיני מזונות$/, 'qui crée toutes sortes de nourritures'], [/בורא פרי הגפן$/, 'qui crée le fruit de la vigne'], [/בורא פרי העץ$/, 'qui crée le fruit de l\'arbre'],
    [/בורא פרי האדמה$/, 'qui crée le fruit de la terre'], [/שהכל נהיה בדברו$/, 'par la parole de qui tout fut'],
    [/בורא עצי בשמים$/, 'qui crée des arbustes aromatiques'], [/בורא עשבי בשמים$/, 'qui crée des herbes aromatiques'], [/בורא מיני בשמים$/, 'qui crée toutes sortes d\'aromates'],
    [/הנותן ריח טוב בפרות$/, 'qui donne une bonne odeur aux fruits'], [/שהחי+נו וקימנו והגיענו לזמן הזה$/, 'qui nous a fait vivre, nous a fait subsister et nous a fait parvenir à ce moment'],
    [/וצונו לקבע מזוזה$/, 'et nous a ordonné de fixer une mézouza'], [/וצונו לעשות מעקה$/, 'et nous a ordonné de faire un parapet'], [/וצונו להפריש חלה תרומה$/, 'et nous a ordonné de prélever la \'hala en offrande'],
    [/וצונו על טבילת כלים/, 'et nous a ordonné l\'immersion des ustensiles'], [/וצונו על טבילת כלי/, 'et nous a ordonné l\'immersion d\'un ustensile'],
    [/זוכר הברית נאמן בבריתו וקים במאמרו$/, 'qui se souvient de l\'alliance, fidèle à Son alliance et qui tient Sa parole'],
    [/עושה מעשה בראשית$/, 'qui accomplit l\'œuvre de la Création'], [/שכחו וגבורתו מלא עולם$/, 'dont la force et la puissance remplissent le monde'],
    [/דין האמת$/, 'le véritable Juge'], [/הטוב והמטיב$/, 'qui est bon et fait le bien'],
    [/חכם הרזים$/, 'qui connaît les secrets'], [/מציב גבול אלמנה$/, 'qui fixe la frontière de la veuve'], [/שעשה נסים לאבותינו במקום הזה$/, 'qui a fait des miracles à nos pères en ce lieu'],
    [/שככה לו בעולמו$/, 'qui a de tels êtres dans Son monde'], [/משנה הבריות$/, 'qui varie les créatures'], [/עשה את הים הגדול$/, 'qui a fait la Grande Mer'],
    [/שחלק מחכמתו ליראיו$/, 'qui a partagé de Sa sagesse avec ceux qui Le craignent'], [/שנתן מחכמתו לבשר ודם$/, 'qui a donné de Sa sagesse à des êtres de chair et de sang'],
    [/שחלק מכבודו ליראיו$/, 'qui a partagé de Sa gloire avec ceux qui Le craignent'], [/שנתן מכבודו לבשר ודם$/, 'qui a donné de Sa gloire à des êtres de chair et de sang'],
    // Bénédictions du matin (comme le Maguen Avot)
    [/על נטילת ידים$/, 'et nous a ordonné l\'ablution des mains'], [/רופא כל בשר ומפליא לעשות$/, 'qui guérit toute chair et fait des prodiges'],
    [/המחזיר נשמות לפגרים מתים$/, 'qui rend les âmes aux corps des morts'], [/בין יום ובין לילה$/, 'qui donne au cœur (au coq) l\'intelligence de discerner entre le jour et la nuit'],
    [/פוקח עורים$/, 'qui ouvre les yeux des aveugles'], [/מתיר אסורים$/, 'qui délie ceux qui sont enchaînés'], [/זוקף כפופים$/, 'qui redresse ceux qui sont courbés'],
    [/מלביש ערמים$/, 'qui habille ceux qui sont nus'], [/הנותן ליעף כח$/, 'qui donne de la force à l\'épuisé'], [/רוקע הארץ על המים$/, 'qui a étendu la terre sur l\'eau'],
    [/המכין מצעדי גבר$/, 'qui prépare les pas de l\'homme'], [/שעשה לי כל צרכי$/, 'qui m\'a fait tout mon besoin'], [/אוזר ישראל בגבורה$/, 'qui ceint Israël de force'],
    [/עוטר ישראל בתפארה$/, 'qui couronne Israël de splendeur'], [/שלא עשני גויה/, 'qui ne m\'a pas fait non-juive'], [/שלא עשני גוי/, 'qui ne m\'a pas fait non-juif'],
    [/שלא עשני עבד.*שפחה/, 'qui ne m\'a pas fait esclave / servante'], [/שלא עשני שפחה/, 'qui ne m\'a pas fait servante'], [/שלא עשני עבד/, 'qui ne m\'a pas fait esclave'],
    [/שלא עשני אשה$/, 'qui ne m\'a pas fait femme'], [/^ברוך שעשני כרצונו$/, 'qui m\'a faite selon Sa volonté'],
    [/מעפעפי$/, 'qui fait partir le sommeil de mes yeux et l\'assoupissement de mes paupières'], [/גומל חסדים טובים לעמו ישראל$/, 'qui accorde des bontés bonnes à Son peuple Israël']
];
function sdShortHat(id, bare) {
    if (!SD_SHORT_HAT_IDS.test(id) || (id !== 'birkhot-hachahar' && !/^ברוך אתה/.test(bare))) return null;
    const h = SD_SHORT_HATS.find(x => x[0].test(bare));
    return h ? h[1] : null;
}

function sdBannerFor(id) { return SD_BANNERS.find(b => b.id.test(id)) || null; }

// Mé'en chaloch : le tableau d'une suite de trois lignes (céréales, vin, sept espèces), dans l'ordre du livre : de droite à gauche.
const SD_MC_HEADS = ['Céréales (pâtisserie, pâtes…)', 'Vin', 'Les sept espèces'];
const SD_MC_LABELS = { 'בחו"ל': 'Hors d\'Israël', 'וי"א גם': 'Certains ajoutent' };

// Les inclinaisons (usage séfarade) : au début et à la conclusion de la 1re bénédiction, et de la bénédiction de reconnaissance (Modim).
// Le signe est un nœud { t: 'text', v: '', k: 'bow' } glissé dans l'arbre avant le mot (le texte, lui, n'est pas modifié).
// Le Chir chel yom (séfarade) : la phrase d'introduction (« היום יום אחד בשבת קודש… ») n'est pas vocalisée dans la source ; on la vocalise ici, pour que sa
// traduction (liée au texte de la source) ne change pas. Une phrase déjà vocalisée, ou que l'on ne reconnaît pas, reste telle quelle.
const SD_DAY_INTRO_DAYS = { 'אחד': 'אֶחָד', 'שני': 'שֵׁנִי', 'שלישי': 'שְׁלִישִׁי', 'רביעי': 'רְבִיעִי', 'חמישי': 'חֲמִישִׁי', 'השישי': 'הַשִּׁשִּׁי', 'ששי': 'שִׁשִּׁי' };
function sdVowelDayIntro(he) {
    const m = /^היום יום (אחד|שני|שלישי|רביעי|חמישי|השישי|ששי) בשבת קודש(,? השיר שהיו הלוים אומרים על הדוכן)?\s*(:?)$/.exec(he.replace(/\s+/g, ' ').trim());
    if (!m) return he;
    return 'הַיּוֹם יוֹם ' + SD_DAY_INTRO_DAYS[m[1]] + ' בְּשַׁבָּת קֹדֶשׁ' + (m[2] ? ', הַשִּׁיר שֶׁהָיוּ הַלְוִיִּם אוֹמְרִים עַל הַדּוּכָן' : '') + m[3];
}
function sdWordAt(str, word, last) {
    let bare = '';
    const map = [];
    for (let i = 0; i < str.length; i++) if (!/[֑-ׇ]/.test(str[i])) { map.push(i); bare += str[i]; }
    const re = new RegExp('(^|[^א-ת])(' + word + ')(?![א-ת])', 'g');
    let m, at = -1;
    while ((m = re.exec(bare))) { at = m.index + m[1].length; if (!last) break; }
    return at < 0 ? -1 : map[at];
}
function sdInsertBow(tree, word, last) {
    const spots = [];
    (function walk(node) { (node.c || []).forEach((k, idx) => { if (k.t === 'text' && !k.k) spots.push({ list: node.c, k }); else if (k.t === 'tag') walk(k); }); })(tree);
    const order = last ? spots.slice().reverse() : spots;
    for (const sp of order) {
        const at = sdWordAt(sp.k.v, word, last);
        if (at < 0) continue;
        const idx = sp.list.indexOf(sp.k);
        sp.list.splice(idx, 1, { t: 'text', v: sp.k.v.slice(0, at) }, { t: 'text', v: '', k: 'bow' }, { t: 'text', v: sp.k.v.slice(at) });
        return true;
    }
    return false;
}
function sdAddBows(tree, bare) {
    let n = 0;
    if (/^ברוך אתה .*אלהינו ואלהי אבותינו/.test(bare)) n += sdInsertBow(tree, 'ברוך', false);
    if (/מגן אברהם/.test(bare) && /^ברוך אתה|^מלך עוזר/.test(bare)) n += sdInsertBow(tree, 'ברוך', true);
    if (/^מודים אנחנו/.test(bare)) n += sdInsertBow(tree, 'מודים', false);
    if (/הטוב שמך/.test(bare)) n += sdInsertBow(tree, 'ברוך', true);
    return n;
}
// Alénou : on s'incline (sans fléchir les genoux) à « Va'anahnou mishtahavim », après « lahével varik » ; dans toutes les prières (Cha'harit, Min'ha, Arvit, Moussaf).
function sdAddAlenouBow(tree, bare) {
    if (!/שהם משתחוים להבל.* ואנחנו (כורעים ומשתחוים|משתחוים)/.test(bare)) return 0;
    return sdInsertBow(tree, 'ואנחנו', false) ? 1 : 0;
}

// Le Nom divin : יהוה (toutes vocalisations, avec ou sans préfixe ו ב ל כ מ ש) et la graphie de kavana יוהוווהו.
const SD_NQ = '[֑-ׇ]*';
const SD_NAME_RE = new RegExp('(^|[^א-ת֑-ׇ])([ובלכמש]' + SD_NQ + ')?(' + ['י', 'ה', 'ו', 'ה'].join(SD_NQ) + SD_NQ + '|' + ['י', 'ו', 'ה', 'ו', 'ו', 'ו', 'ה', 'ו'].join(SD_NQ) + SD_NQ + ')(?![א-ת])', 'g');
function sdMarkNames(node) {
    if (sdPrefs.name === 'source' || !node.c) return;
    const out = [];
    node.c.forEach(k => {
        if (k.t === 'tag') { sdMarkNames(k); out.push(k); return; }
        if (k.k || k.t !== 'text') { out.push(k); return; }
        let last = 0, m;
        SD_NAME_RE.lastIndex = 0;
        const parts = [];
        while ((m = SD_NAME_RE.exec(k.v))) {
            const start = m.index + m[1].length;
            const nameAt = start + (m[2] ? m[2].length : 0);
            parts.push({ t: 'text', v: k.v.slice(last, nameAt), m: k.m, aram: k.aram });
            parts.push({ t: 'text', v: m[3], k: 'name', pre: !!m[2], m: k.m, aram: k.aram });
            last = nameAt + m[3].length;
        }
        if (!parts.length) { out.push(k); return; }
        parts.push({ t: 'text', v: k.v.slice(last), m: k.m, aram: k.aram });
        parts.forEach(x => { if (x.v || x.k) out.push(x); });
    });
    node.c = out;
}
const SD_BOW_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M11 2H7A4 4 0 0 0 3.2 5.8V10.6M1.3 8.7l1.9 2.1 1.9-2.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sdSpecialNode(node) {
    if (node.k === 'star') {
        const st = sdEl('span', 'sd-star', '*');
        st.title = tx('Ici, on peut ajouter sa prière personnelle (voir la note de halakha)');
        return st;
    }
    if (node.k === 'bow') {
        const b = sdEl('span', 'sd-bow');
        b.setAttribute('role', 'img');
        b.setAttribute('aria-label', tx('On s\'incline'));
        b.title = tx('On s\'incline');
        b.innerHTML = SD_BOW_SVG;      // dessin fixe de l'application, pas une donnée
        return b;
    }
    const el = sdEl('span', 'sd-name');
    el.title = node.v === 'יְהֹוָה' || node.v === 'יְהוָֹה' ? tx('Nom divin : on prononce « Adonaï »') : tx('Nom divin : on prononce « Adonaï » (dans la source : {name})', { name: node.v });
    el.appendChild(sdTextNode(node.pre ? 'יהֹוָה' : 'יְהֹוָה'));
    return el;
}

// Le mot à mot (Maguen Avot) : chaque mot sur sa traduction, en lignes justifiées. Les mots sont repérés sans voyelles.
const SD_GLOSS = {
    'אדני': 'Éternel', 'שפתי': 'mes lèvres', 'תפתח': 'Tu ouvriras', 'ופי': 'et ma bouche', 'יגיד': 'dira', 'תהלתך': 'Ta louange',
    'ברוך': 'Source de bénédictions', 'אתה': 'Tu es', 'יהוה': 'Éternel', 'אלהינו': 'notre D.', 'ואלהי': 'et le D.', 'אבותינו': 'de nos pères',
    'אלהי': 'le D.', 'אברהם': 'd\'Avraham', 'יצחק': 'd\'Yts\'hak', 'יעקב': 'de Yaâkov', 'האל': 'le D.', 'הגדול': 'grand', 'הגבור': 'puissant',
    'והנורא': 'et redoutable', 'אל': 'D.', 'עליון': 'Suprême', 'גומל': 'qui prodigue', 'חסדים': 'des bontés', 'טובים': 'bienfaisantes',
    'קונה': 'possède', 'הכל': 'tout', 'וזוכר': 'et se rappelle', 'חסדי': 'des bontés', 'אבות': 'des Pères', 'ומביא': 'et amène', 'גואל': 'un sauveur',
    'לבני': 'aux enfants', 'בניהם': 'de leurs enfants', 'למען': 'en faveur', 'שמו': 'de Son Nom', 'באהבה': 'avec amour',
    'מלך': 'Roi', 'עוזר': 'qui aide', 'ומושיע': 'et sauve', 'ומגן': 'et protège', 'מגן': 'bouclier',
    'זכרנו': 'souviens-Toi de nous', 'לחיים': 'pour la vie', 'חפץ': 'qui désire', 'בחיים': 'la vie', 'כתבנו': 'inscris-nous', 'בספר': 'dans le livre',
    'חיים': 'de vie', 'למענך': 'pour Toi', 'אלהים': 'D.',
    // Le Chéma et le premier paragraphe (Vé'ahavta). Les formes soudées par le maqaf (בכל־לבבך) sont lues d'un bloc.
    'שמע': 'Écoute', 'ישראל': 'Israël', 'אחד': 'Un',
    'ואהבת': 'et tu aimeras', 'את': '', 'אלהיך': 'ton D.', 'בכל': 'de tout', 'לבבך': 'ton cœur', 'ובכל': 'et de tout', 'נפשך': 'ton âme', 'מאדך': 'ta force',
    'בכללבבך': 'de tout ton cœur', 'ובכלנפשך': 'et de toute ton âme', 'ובכלמאדך': 'et de toute ta force', 'עללבבך': 'sur ton cœur',
    'והיו': 'et seront', 'הדברים': 'les paroles', 'האלה': 'ces', 'אשר': 'que', 'אנכי': 'moi', 'מצוך': 'je te commande', 'היום': 'aujourd\'hui', 'על': 'sur',
    'ושננתם': 'et tu les répéteras', 'לבניך': 'à tes enfants', 'ודברת': 'et tu en parleras', 'בם': 'd\'elles', 'בשבתך': 'quand tu es assis', 'בביתך': 'dans ta maison',
    'ובלכתך': 'et en marchant', 'בדרך': 'en chemin', 'ובשכבך': 'et en te couchant', 'ובקומך': 'et en te levant', 'וקשרתם': 'et tu les attacheras', 'לאות': 'en signe',
    'ידך': 'ta main', 'לטטפת': 'en fronteau', 'בין': 'entre', 'עיניך': 'tes yeux', 'וכתבתם': 'et tu les écriras', 'מזוזת': 'sur les poteaux', 'ובשעריך': 'et sur tes portes'
};
function sdGloss(word) { return SD_GLOSS[SiddurCore.stripNiqqud(word).replace(/[^א-ת]/g, '')] || ''; }
function sdJuxta(p, big) {
    const tokens = [];
    let bow = null;
    (function walk(parent, bold) {
        Array.prototype.slice.call(parent.childNodes).forEach(n => {
            if (n.nodeType === 3) {
                const orig = sdOrigText.has(n) ? sdOrigText.get(n) : n.nodeValue;
                orig.split(/\s+/).filter(w => w.trim()).forEach(w => {
                    // une ponctuation seule (« , » après un mot en gras ou le Nom divin) se colle au mot d'avant
                    const prev = tokens[tokens.length - 1];
                    if (!/[\u05D0-\u05EA]/.test(w) && prev && !/^\s/.test(orig)) { (prev.tail = (prev.tail || '') + w); return; }
                    tokens.push({ w, bold: bold || !!big, bow }); bow = null;
                });
            } else if (n.classList && n.classList.contains('sd-bow')) bow = n;
            else if (n.classList && n.classList.contains('sd-bow-word')) walk(n, bold);
            else if (n.classList && n.classList.contains('sd-name')) { tokens.push({ el: n, bold: bold || !!big, bow, gloss: 'Éternel' }); bow = null; }
            else if (n.tagName === 'STRONG') walk(n, true);
            else { tokens.push({ el: n, bold, bow, gloss: '' }); bow = null; }
        });
    })(p, false);
    const box = sdEl('div', big ? 'sd-jx sd-jx-big' : 'sd-jx');
    box.lang = 'he'; box.dir = 'rtl';
    tokens.forEach(tk => {
        const w = sdEl('span', 'sd-jx-w');
        const h = sdEl('span', 'sd-jx-h');
        if (tk.bow) h.appendChild(tk.bow);
        const inner = tk.bold ? sdEl('strong') : h;
        if (tk.el) inner.appendChild(tk.el); else inner.appendChild(sdTextNode(tk.w));
        if (tk.bold) h.appendChild(inner);
        if (tk.tail) h.appendChild(document.createTextNode(tk.tail));
        const g = sdEl('span', 'sd-jx-f', tk.el ? tk.gloss : sdGloss(tk.w));
        g.lang = UI_LANG;
        w.appendChild(h);
        w.appendChild(g);
        box.appendChild(w);
    });
    p.replaceWith(box);
}

function sdAfterColon(nodes) {
    let found = false;
    const walk = (list) => {
        const out = [];
        list.forEach(k => {
            if (found) { out.push(k); return; }
            if (k.t === 'text' && !k.k) {
                const i = k.v.indexOf(':');
                if (i >= 0) { found = true; const rest = k.v.slice(i + 1); if (rest.trim()) out.push(Object.assign({}, k, { v: rest, m: undefined })); }
                return;
            }
            if (k.t === 'tag') { const c = walk(k.c); if (found && c.length) out.push(Object.assign({}, k, { c, m: undefined })); }
        });
        return out;
    };
    const out = walk(nodes.map(k => k.m && k.m.role === 'self' ? Object.assign({}, k, { m: undefined }) : k));
    return { nodes: out, found };
}
// Une variante enveloppée dans une seule balise avec sa consigne (« <small><small>בתשעה באב מוסיפים:</small> <small>נַחֵם…</small></small> ») :
// { m, body } si elle est assez longue pour un bloc, sinon null (les variantes d'un mot restent dans la ligne).
function sdSelfBlock(tree) {
    const kids = tree.c.filter(k => !sdBlank(k));
    if (kids.length !== 1 || !kids[0].m || kids[0].m.role !== 'self' || kids[0].t !== 'tag') return null;
    const inner = kids[0].c.filter(k => !sdBlank(k));
    const body = inner[0] && inner[0].t === 'tag' && inner[0].n === 'small' && SiddurCore.conditionOf(SiddurCore.plain(inner[0])) ? inner.slice(1) : null;
    if (!body || SiddurCore.stripNiqqud(SiddurCore.plain(body)).trim().length < 25) return null;
    return { m: kids[0].m, body };
}

// Vidouï de Chaharit : le Kaddich des autres jours, et les supplications propres au lundi et au jeudi (« אל מלך… » jusqu'au Kaddich final).
// Les consignes du livre sont négatives ou couvrent plusieurs segments : on les lit ici, section par section, d'après le jour de la semaine.
// usual : le texte de tous les jours ; le jour où il se dit, il reste dans le texte, sans bloc doré (seulement replié le jour où il ne se dit pas).
// Les consignes du livre que les règles générales ne savent pas lire (négatives, ou sans « : ») : des règles par section, d'après le jour.
// Chaque règle : la section, la consigne d'en-tête (sans voyelles), le nom du bloc, l'état du jour, et jusqu'où va le bloc.
const SD_DAY_RULES = [
    // Vidouï de Chaharit : le Kaddich des autres jours, et les supplications du lundi et du jeudi (« אל מלך… » jusqu'au Kaddich final).
    { id: 'chacharit-vidoui', head: /^בימים שני וחמישי אין אומרים/, usual: true, label: 'Kaddich des autres jours (ni lundi ni jeudi)', on: c => !((c.weekday === 1 || c.weekday === 4) && !c.flags.noTachanun) },
    { id: 'chacharit-vidoui', head: /^בימי שני וחמישי מוסיפים/, label: 'Lundi et jeudi : supplications ajoutées', on: c => (c.weekday === 1 || c.weekday === 4) && !c.flags.noTachanun, toEnd: true },
    // Fin du Vidouï de Minha : Lamnatséa'h, sauf la veille de Chabbat ; « Adonaï malakh » la veille de Chabbat ; « Téfila léani » un jour de jeûne public.
    // Au jeûne d'Esther, l'officiant dit « Lamnatséa'h 'al ayélet hacha'har » à la place (composé dans l'office) : ni Lamnatséa'h bineguinot, ni « Téfila léani ».
    { id: 'minha-vidoui', head: /^בערב שבת לא אומרים/, usual: true, label: 'Lamnatséa\'h (sauf la veille de Chabbat et le jeûne d\'Esther)', on: c => c.weekday !== 5 && c.fast !== 'esther' },
    { id: 'minha-vidoui', head: /^בערב שבת אומרים/, label: 'Veille de Chabbat : « Adonaï malakh »', on: c => c.weekday === 5 },
    { id: 'minha-vidoui', head: /^בתענית ציבור אומרים/, label: 'Jeûne public : « Téfila léani » (sauf le jeûne d\'Esther)', on: c => !!c.flags.fastPublic && c.fast !== 'esther' },
    // Arvit : « Ata 'honantanou » à la sortie de Chabbat et de fête ; Kaddich Titqabal les autres soirs ; ajouts de la sortie de Chabbat.
    { id: 'arvit-amida', head: /^במוצאי שבת ויום טוב מוסיפים/, label: 'Sortie de Chabbat ou de fête : « Ata \'honantanou »', on: c => c.weekday === 0 || sdPrevYomTov(c) },
    { id: 'arvit-amida', head: /^בכל לילות החול מלבד מוצאי שבת/, usual: true, label: 'Kaddich Titqabal (sauf à la sortie de Chabbat)', on: c => c.weekday !== 0 },
    // La sortie de Chabbat commence à « Chouva » ; la requête facultative qui le précède (« לפני שובה ») est repliée à part, « selon le cas ».
    { id: 'arvit-amida', head: /^במוצאי שבת/, label: 'Sortie de Chabbat : « Chouva »', on: c => c.weekday === 0, until: /^שיר למעלות/,
        optional: { head: /^לפני .?שובה.? יש נוהגים/, until: /^שובה/, label: 'Requête facultative avant « Chouva »' } },
    // Birkhot hacha'har : pas de « chéassa li kol tsorki » le 9 Av et à Kippour.
    { id: 'birkhot-hachahar', head: /^בתשעה באב וביום הכיפורים/, usual: true, label: '« Chéassa li kol tsorki » (sauf 9 Av et Kippour)', on: c => !c.flags.tishaBav && !(c.hebrew.month === 'Tishri' && c.hebrew.day === 10) },
    // Les passages qui ne se disent que les jours avec Tahanoun, ou seulement les jours sans.
    { id: 'chacharit-achre', head: /^ביום שאין אומרים בו תחנון/, usual: true, label: 'Lamnatséa\'h ya\'ankha (jours avec Tahanoun)', on: c => !c.flags.noTachanun },
    { id: 'chacharit-beit-yaakov', head: /^בימים שאין אומרים תחנון/, usual: true, label: 'Téfila lédavid (jours avec Tahanoun)', on: c => !c.flags.noTachanun },
    { id: 'chacharit-tora', head: /^ביום שיש בו תחנון/, usual: true, label: 'Jours avec Tahanoun : « El érekh apayim »', on: c => !c.flags.noTachanun, until: /^ביום שאין בו תחנון/ },
    { id: 'chacharit-tora', head: /^ביום שאין בו תחנון/, label: 'Jours sans Tahanoun : « Yehi Adonaï élohénou imanou »', on: c => !!c.flags.noTachanun },
    // Minha : la veille d'un jour sans Tahanoun (le vendredi, la veille de Roch 'Hodech, de fête, de Hanouka…), on ne dit pas Tahanoun : c'est un jour sans Tahanoun pour Minha.
    { id: 'chacharit-amida', head: /^בימים שאין בהם תחנון יש אומרים/, label: 'Jours sans Tahanoun : « Yehi chem » (selon l\'usage)', on: c => !!c.flags.noTachanun },
    { id: 'minha-amida', head: /^בימים שאין בהם תחנון יש אומרים/, label: 'Jours sans Tahanoun : « Yehi chem » (selon l\'usage)', on: c => sdMinhaNoTahanoun(c) },
    // Le Tahanoun de Minha (« El érekh apayim » jusqu'au Kaddich), les trois rites : replié les jours où l'on ne le dit pas à Minha.
    { id: 'minha-vidoui', head: /^אל ארך ?אפים אתה/, self: true, usual: true, label: 'Tahanoun (pas à Minha la veille d\'un jour sans Tahanoun)', on: c => !sdMinhaNoTahanoun(c), until: /^(ואומר החזן קדיש|הש.?ץ אומר קדיש|קדיש שלם)/ },
    { id: 'tikoun-lea', head: /^בימים שאין אומרים תחנון לא יאמר מזמור/, usual: true, label: 'Lamnatséa\'h ya\'ankha (jours avec Tahanoun)', on: c => !c.flags.noTachanun },
    // Birkat hamazon ashkénaze et 'Habad (Michna Beroura 1, 11, d'après le Chelah) : « Al naharot Bavel » les jours où l'on dit Tahanoun,
    // « Chir hamaalot » les jours sans Tahanoun (Chabbat, fêtes, Roch 'Hodech, Hanouka…). Le rite séfarade dit le psaume 67 tous les jours.
    { id: /^birkat-hamazon-(ashkenaze|habad)$/, head: /^בחול קודם ברכת המזון/, label: 'Jours avec Tahanoun : « Al naharot Bavel »', on: c => !sdNoTachanun(c) },
    { id: /^birkat-hamazon-(ashkenaze|habad)$/, head: /^בשבת קודם ברכת המזון/, label: 'Jours sans Tahanoun (Chabbat, fêtes, Roch \'Hodech…) : « Chir hamaalot »', on: c => sdNoTachanun(c) },
    // Textes communs aux quatre jeûnes : « Ma nomar » et « Yehi ratson », que certains ne disent pas (ils passent d'« Ezra hassofer » à « Véhou ra'houm ») : repliés.
    { id: /^jeune-guedalia(@|$)/, head: /^מה ?נאמר לפניך/, self: true, fold: true, label: '« Ma nomar » et « Yehi ratson » (selon l\'usage)', intro: 'Certains ajoutent ici ces deux passages ; d\'autres passent directement d\'« Ezra hassofer » à « Véhou ra\'houm ».', until: /^והוא רחום/ },
    // Minha d'un jeûne public : la haftara, repliée (seulement la tranche de l'office des jeûnes, pas Minha de Ticha BéAv, où elle se lit).
    { id: /^tichabav-minha-haftara@0-/, head: /^ברוך אתה .*אשר בחר בנביאים/, self: true, fold: true, toEnd: true, label: 'Haftara « Chouva Israël » (selon l\'usage)',
        intro: 'L\'usage des communautés séfarades, selon le rav \'Ovadia Yossef, est de ne pas lire de haftara aux jeûnes publics, sauf le 9 Av. Certaines communautés lisent celle-ci, la haftara du 9 Av, au 10 Tévet, au jeûne d\'Esther et au 17 Tamouz ; d\'autres lisent « Dirchou » (Isaïe 55, 6 à 56, 8), parfois seulement au jeûne de Guédalia.' },
    { id: 'jeune-dirchou', head: /^ברוך אתה .*אשר בחר בנביאים/, self: true, fold: true, toEnd: true, label: 'Haftara « Dirchou » (selon l\'usage)',
        intro: 'Isaïe 55, 6 à 56, 8. Certaines communautés la lisent aux jeûnes publics autres que le 9 Av ; d\'autres seulement au jeûne de Guédalia. L\'usage séfarade est de ne pas la lire.' },
    // « Chéma qoli » : seulement les jours où l'office la place (SiddurCore.withChemaQoli), repliée « selon l'usage ».
    { id: 'minha-chema-qoli', head: /^שמע קולי אשר ישמע/, self: true, fold: true, toEnd: true, label: 'Chéma qoli (selon l\'usage)', intro: 'Supplique attribuée à Rav Haï Gaon, qui ne fait pas partie de l\'office. Certaines communautés séfarades (notamment au Maroc) la récitent avant Minha des jeûnes publics ; d\'autres la veille de Roch \'Hodech (Yom Kippour Katan), ou le matin de Roch \'Hodech avant Chaharit.' },
    // Hanouka : Chaharit donne la lecture de chacun des huit jours, puis celles de Roch 'Hodech Tévet et des Chabbat de Hanouka : on ne montre que celle du jour.
    ...['הראשון', 'השני', 'השלישי', 'הרביעי', 'החמישי', 'הששי', 'השביעי', 'השמיני'].map((w, k) => ({ id: 'hanouka-chacharit', head: new RegExp('^קריאה ליום ' + w), label: tx(k ? 'Lecture du {n}e jour de Hanouka' : 'Lecture du 1er jour de Hanouka', { n: k + 1 }), on: c => sdHanukkahDay(c) === k + 1, until: /^(קריאה ליום|\s*ראש חדש טבת|\s*שבת)/ })),
    { id: 'hanouka-chacharit', head: /^\s*ראש חדש טבת שחל בחול/, label: 'Roch \'Hodech Tévet pendant Hanouka : deux rouleaux', on: c => !!c.flags.rc, until: /^\s*שבת/ },
    { id: 'hanouka-chacharit', head: /^\s*שבת חנוכה/, label: 'Chabbat de Hanouka', on: c => !!c.flags.shabbat, until: /^\s*שבת וראש/ },
    { id: 'hanouka-chacharit', head: /^\s*שבת וראש חדש וחנוכה/, label: 'Chabbat, Roch \'Hodech et Hanouka', on: c => !!(c.flags.shabbat && c.flags.rc), toEnd: true },
    { id: 'tikoun-lea', head: /^בימים שאין אומרים תחנון לא יאמר פסוק/, usual: true, label: 'Verset « Ad ana bekhiya » (jours avec Tahanoun)', on: c => !c.flags.noTachanun },
    // Après Alénou (Chaharit de semaine) : tout est facultatif, donc replié (« selon le cas ») ; l'application ne sait pas si l'on dit les versets, le Kaddich ou les Téhilim.
    // Le psaume 27 se dit de Roch 'Hodech Eloul à Hocha'ana Raba (certains le disent toute l'année) : ces jours-là, bloc doré « Aujourd'hui ». Le Kaddich Yé Chélama suit les versets.
    // fold : l'état est « selon le cas » (replié) tant que la règle on() ne dit pas « aujourd'hui » ; intro : la note du Maguen Avot, en tête du bloc.
    { id: 'chacharit-apres-alenou', head: /^יש נוהגים לומר פסוקים אלו/, fold: true, label: 'Versets « Vayomer im chamoa’ »', intro: 'Versets de guérison et de longue vie. Certains ont l’habitude de les réciter après la prière, puis les psaumes qui suivent.', until: /^יש האומרים מזמור זה/ },
    { id: 'chacharit-apres-alenou', head: /^יש האומרים מזמור זה/, fold: true, label: 'Psaume 27', intro: '« LéDavid Adonaï ori ». Certains ne récitent ce psaume qu’entre Roch ’Hodech Eloul et Hocha’ana Raba.', on: c => sdElulToHoshanaRabba(c), until: /^קדיש יהא שלמא/ },
    { id: 'chacharit-apres-alenou', head: /^קדיש יהא שלמא/, fold: true, label: 'Kaddich Yé Chélama', intro: 'On le dit si l’on a récité les versets ci-dessus (et, selon la période, le psaume 27).', until: /^מזמורים לשמירת חיילי ישראל/ },
    { id: 'chacharit-apres-alenou', head: /^מזמורים לשמירת חיילי ישראל/, fold: true, label: 'Téhilim pour les ’Hayalim', intro: 'Pour les soldats d’Israël. Lecture quotidienne de certaines communautés après Cha’harit : les psaumes 130, 121 et 20, puis la prière pour nos frères captifs ou en détresse.', toEnd: true },
    // Avant de partir (fin du Chaharit de semaine) : un court moment d'étude, que chacun fait ou non selon son usage ; chaque passage est donc replié, sous son nom.
    { id: 'chacharit-avant-de-partir', head: /^משה קבל תורה מסיני/, fold: true, label: 'Moché kibel Tora (Pirké Avot)', intro: 'Quelques paroles de Torah écrite et de Torah orale, à étudier avant de quitter la synagogue.', until: /^משניות לשבת וליום טוב/ },
    { id: 'chacharit-avant-de-partir', head: /^משניות לשבת וליום טוב/, fold: true, label: 'Michnayot de Chabbat et de Yom Tov', intro: 'Une michna sur le Chabbat (« Yétsiot haChabbat ») et une sur Yom Tov (l’œuf pondu un jour de fête).', until: /^תנא דבי אליהו/ },
    { id: 'chacharit-avant-de-partir', head: /^תנא דבי אליהו/, fold: true, label: 'Tana dévé Eliyahou', intro: 'Celui qui étudie les lois chaque jour est assuré d’avoir part au monde à venir ; puis, les sages augmentent la paix dans le monde.', until: /^רבי חנניא בן עקשיא/ },
    { id: 'chacharit-avant-de-partir', head: /^רבי חנניא בן עקשיא/, fold: true, label: 'Rabbi ’Hanania ben ’Akachya', intro: 'La michna qui conclut le traité Makkot, et que l’on dit à la fin de l’étude.', toEnd: true }
];
// Le jour de Hanouka (1 à 8) : le 25 Kislev est le 1er.
function sdHanukkahDay(c) {
    try {
        const f = HebrewCalendarCore.feastsOf(c.hebrew.year, c.israel).filter(x => x.id === 'hanouka')[0];
        const n = f ? c.fixed - f.fixed + 1 : 0;
        return n >= 1 && n <= 8 ? n : 0;
    } catch (e) { return 0; }
}
// Les sections « Vidouï et Tahanoun » (Chaharit, Min'ha) un jour où l'on ne dit pas Tahanoun : leur onglet (et leur titre) disparaît, puisqu'il annoncerait ce qui n'est pas récité.
// Le Kaddich qui suit reste dans le texte, à la suite de la Amida (donc sous l'onglet précédent).
function sdTahanounOff(id) {
    const base = String(id).replace(/@.*$/, '');
    if (!sdCtx) return false;
    return base === 'minha-vidoui' ? sdMinhaNoTahanoun(sdCtx) : base === 'chacharit-vidoui' ? !!sdCtx.flags.noTachanun : false;
}
// Une section qui n'a ni onglet ni titre : elle se lit à la suite de la précédente, sous son titre. Dirchou suit Chouva Israël sous un seul titre « Haftara » (Minha des jeûnes) ; le demi-Kaddich suit Achré, la lecture suit la sortie du rouleau sous « Lecture de la Torah ».
function sdUntitled(id) { return id === 'minha-achre@4-' || (id === 'tichabav-minha-sefer-torah' && sdView.ids.indexOf('chacharit-tora@1-10') >= 0) || SiddurCore.parseRangeId(id).base === 'jeune-dirchou'; }
function sdNoTab(id) { return sdTahanounOff(id) || sdUntitled(id); }
function sdTabIds() { return sdView.ids.filter(id => !sdNoTab(id)); }
function sdTabOf(id) {
    const at = sdView.ids.indexOf(id);
    if (at < 0 || !sdNoTab(id)) return id;
    for (let k = at - 1; k >= 0; k--) if (!sdNoTab(sdView.ids[k])) return sdView.ids[k];
    return id;
}
// Minha sans Tahanoun : le jour est un jour sans Tahanoun, ou la veille d'un tel jour (le vendredi…) : le Tahanoun ne se dit alors que le matin.
function sdMinhaNoTahanoun(c) { return !!(c.flags.noTachanun || c.flags.tachanunMorning); }
function sdNoTachanun(c) { return !!(c.flags.noTachanun || c.flags.shabbat || c.flags.yomTov); }
function sdPrevYomTov(c) { try { return !!SiddurCore.contextFor(c.fixed - 1, c.israel, { jerusalem: c.jerusalem }).flags.yomTov; } catch (e) { return false; } }
function sdMonThuBlock(sectionId, bares, i) {
    // Une tranche (« id@a-b ») suit les règles de sa section ; une règle en expression régulière lit l'identifiant entier (elle peut viser une tranche seule).
    const base = String(sectionId).replace(/@.*$/, '');
    const r = SD_DAY_RULES.find(x => (x.id instanceof RegExp ? x.id.test(sectionId) : x.id === base) && x.head.test(bares[i]));
    if (!r || i + 1 >= bares.length) return null;
    if (r.usual && r.on(sdCtx)) return null;
    const state = r.fold ? (r.on && r.on(sdCtx) ? 'on' : 'fold-unknown') : r.on(sdCtx) ? 'on' : 'off';
    let from = r.self ? i : i + 1;     // self : le bloc commence à la ligne même qui le repère (pas de consigne d'en-tête dans le livre)
    // Un passage facultatif annoncé au début du bloc (le jour où il s'applique) : replié à part, « selon le cas », et hors du bloc.
    const pre = [];
    if (state === 'on' && r.optional && r.optional.head.test(bares[from])) {
        let to = from + 1;
        while (to + 1 < bares.length && !r.optional.until.test(bares[to + 1])) to++;
        pre.push({ from: from + 1, to, label: r.optional.label, state: 'fold-unknown' });
        from = to + 1;
    }
    if (from >= bares.length) return null;
    let to = from;
    if (r.toEnd) to = bares.length - 1;
    else if (r.until) { while (to + 1 < bares.length && !r.until.test(bares[to + 1])) to++; }
    return { from: from, to, label: r.label, state: state, pre: pre, intro: r.intro };
}
// Du 1er Eloul (Roch 'Hodech) au 21 Tichri (Hocha'ana Raba) : la période où l'on dit le psaume 27 (« LéDavid Adonaï ori ») après Alénou.
function sdElulToHoshanaRabba(c) {
    const h = c && c.hebrew;
    return !!h && (h.month === 'Elul' || (h.month === 'Tishri' && h.day <= 21));
}

// Ce qui se dit avec un minyan (Kaddich, Qédoucha) : dans un bloc gris, marqué « Avec minyan ».
const SD_KADDICH_START = /^(.{0,45}[ )])?יתגדל ויתקדש/;
const SD_KADDICH_NEXT = /^(תתקבל|יהא שלמא|על ישראל ועל רבנן|עושה שלום|בעלמא די ברא|בחייכון וביומיכון|יהא שמיה רבא|לעלא מן כל|לעילא מן כל)/;
// Une consigne pour celui qui prie seul : lecture avec les téamim, ou l'encart « El Mélekh néeman » (texte hébreu en tête).
// Maison en deuil : quel psaume (49 ou 16) ? Arvit relève du jour hébraïque qui commence : entre la chkia et la sortie des étoiles, c'est déjà celui de demain.
function sdMourningPsalmFor(sectionId) {
    if (!sdCtx) return null;
    let c = sdCtx;
    if (/^arvit-/.test(sectionId) && sdBetweenShkiaAndTzeit()) { try { c = SiddurCore.contextFor(sdCtx.fixed + 1, sdCtx.israel, sdCtxOpts()); } catch (e) { c = sdCtx; } }
    // Minha : la règle du Tahanoun de Minha (la veille d'un jour sans Tahanoun compte) ; ailleurs : le calendrier.
    const cal = /^minha-/.test(sectionId) ? SiddurMinyanCore.minhaNoTachanunCal(c.flags) : (c.flags.noTachanunCal !== undefined ? !!c.flags.noTachanunCal : !!c.flags.noTachanun);
    return SiddurMinyanCore.mourningPsalm({ house: sdPrefs.house, alone: sdPrefs.alone, cal });
}
let sdMourning = {};      // le texte (vocalisé) des psaumes 49 et 16, lus dans les données du livre (jamais retapés)
function sdLoadMourning() {
    sdMourning = {};
    if (!sdPrefs.house || sdPrefs.alone || sdRite() !== 'sefarade') return Promise.resolve();
    const find = (segments, n) => { const b = segments.map(h => sdBare(SiddurCore.parse(h))); const k = SiddurMinyanCore.psalmIndex(b, n); return k >= 0 ? segments[k] : null; };
    return Promise.all([sdFetchJson('data/siddur/chacharit-chir-chel-yom.json'), sdFetchJson('data/siddur/tikoun-haklali-16.json')])
        .then(r => { sdMourning = { 49: find(r[0].segments, 49), 16: find(r[1].segments, 16) }; })
        .catch(() => { sdMourning = {}; });
}
function sdMourningBlock(n) {
    const html = sdMourning[n];
    if (!html) return document.createDocumentFragment();
    return sdVarBlock([], SiddurMinyanCore.mourningPsalmLabel(n), SiddurCore.plain(SiddurCore.parse(html)), host => {
        const tree = SiddurCore.analyseSegment(html, { n: 1 });
        sdMarkNames(tree);
        const p = sdEl('p', 'sd-seg');
        p.lang = 'he'; p.dir = 'rtl';
        sdRenderNodes(tree.c, p);
        host.appendChild(p);
    }, 'on');
}
function sdAloneNote(n) {
    const p = sdEl('p', 'sd-alone-note' + (n.kind === 'kmn' ? ' is-kmn' : ''));
    p.lang = UI_LANG;
    if (n.he) { const he = sdEl('span', 'sd-alone-he', n.he); he.lang = 'he'; he.dir = 'rtl'; p.appendChild(he); }
    p.appendChild(sdEl('span', 'sd-alone-txt', n.text));
    return p;
}
// kind : pour les blocs du Hallel, 'full' (Hallel complet), 'half' (demi-Hallel) ou null.
function sdHallelKind() {
    const f = sdCtx && sdCtx.flags;
    return !f ? null : f.hallelFull ? 'full' : (f.rc || f.chPesach) ? 'half' : null;
}
function sdMinyanBox(name, kind) {
    const b = sdEl('div', 'sd-qed sd-minyan');
    const tag = sdEl('p', 'sd-minyan-tag');
    const hs = SiddurMinyanCore.hallelState(name, kind, !!sdPrefs.alone);
    const skip = !!sdPrefs.alone && (hs ? hs.skip : SiddurMinyanCore.skipsAlone(name));
    const role = sdPrefs.officiant && !sdPrefs.alone ? SiddurMinyanCore.hazanRole(name) : null;
    // Le bloc d'un office avec minyan ; seul, un bloc qu'on dit quand même (Hallel complet) s'appelle « Aussi seul » ; officiant : « Officiant » ou « Assemblée ».
    tag.appendChild(sdEl('span', 'sd-chip is-minyan' + (role ? ' is-' + role.who : ''), role ? (role.who === 'hazan' ? 'Officiant' : 'Assemblée') : hs && hs.kept ? 'Aussi seul' : 'Avec minyan'));
    if (name) tag.appendChild(sdEl('span', 'sd-minyan-name', name));
    // Seul : le bloc reste dans le livre, estompé et marqué (on ne retire jamais de texte).
    if (skip) {
        b.classList.add('is-skipped');
        b.title = sdT(hs ? hs.hint : SiddurMinyanCore.aloneHint(name));
        tag.appendChild(sdEl('span', 'sd-minyan-skip', sdSkipLabel()));
    }
    if (role) b.classList.add('is-' + role.who);
    b.appendChild(tag);
    // Un court rappel sous le titre : le Hallel (complet ou demi), ou le rôle de l'officiant.
    const note = hs && hs.hint ? hs.hint : role ? role.hint : '';
    if (note) { const h = sdEl('p', 'sd-alone-note', note); h.lang = UI_LANG; b.appendChild(h); }
    return b;
}
// Les autres passages qui demandent un minyan : Barékhou (et la réponse), Modim dérabbanan et la Birkat Kohanim de la répétition.
// { from, to, name, atoms? } ; atoms : la Birkat Kohanim de Minha, qui ne se dit qu'un jour de jeûne public.
function sdMinyanRange(bares, i) {
    const b = bares[i];
    const mg = SiddurMinyanCore.maguenAvotRange(bares, i);      // Maguen Avot (Arvit de Chabbat) : l'officiant seul
    if (mg) return mg;
    if (/ברכו את יהוה המברך$/.test(b)) {
        let j = i;
        while (j + 1 < bares.length && /^(\S+( \S+)? )?ברוך יהוה המברך לעולם ועד/.test(bares[j + 1])) j++;
        // Lecture de la Torah : les deux bénédictions qui suivent (« asher bahar banou », « asher natan lanou ») restent dans le même encadré.
        while (j + 1 < bares.length && j > i && /^ברוך אתה יהוה.{0,40}מלך העולם,? אשר (בחר בנו מכל העמים|נתן לנו את תורתו)/.test(bares[j + 1])) j++;
        return { from: i, to: j, name: 'Barékhou' };
    }
    if (/^מודים דרבנן/.test(b)) return { from: i, to: i, name: 'Modim dérabbanan' };
    const bk = /^ברכת כהנים ?(בחזרת|בתענית)/.test(b);
    if (bk) {
        let j = i;
        while (j + 1 < bares.length && j - i < 25 && !/^שים שלום/.test(bares[j + 1])) j++;
        if (/^ברכת כהנים ?בתענית/.test(b)) return { from: i + 1, to: j, name: 'Birkat Kohanim', atoms: ['fastPublic'], label: 'Birkat Kohanim (jeûne public, Minha proche du coucher du soleil)' };
        return { from: i, to: j, name: 'Birkat Kohanim' };
    }
    return null;
}
// « Modim dérabbanan » : le livre écrit le titre « מודים דרבנן » (déjà dit par le nom du bloc) puis la consigne dans le même segment que le texte. On ne garde que la consigne
// (traduite), suivie d'un retour à la ligne.
function sdModimTree(tree) {
    const fix = (n) => {
        if (n.t !== 'tag') return n;
        const kids = (n.c || []).map(fix), out = [];
        for (let i = 0; i < kids.length; i++) {
            const k = kids[i], nx = kids[i + 1];
            if (k.t === 'text' && k.v.trim() === 'מודים דרבנן' && nx && nx.t === 'tag' && nx.n === 'small') continue;
            out.push(k);
            if (k.t === 'tag' && k.n === 'small' && /הקהל אומרים:?\s*$/.test(SiddurCore.plain(k)) && i > 0 && kids[i - 1].t === 'text' && kids[i - 1].v.trim() === 'מודים דרבנן') out.push({ t: 'tag', n: 'br', c: [] });
        }
        return Object.assign({}, n, { c: out });
    };
    return fix(tree);
}
// Le texte d'un Kaddich, présenté comme dans le Maguen Avot : le texte coule (justifié), on ne va à la ligne qu'aux endroits où l'assemblée répond « Amen »
// (les crochets « [אמן] » du livre, qu'on ne montre pas) et avant la suite « Vé-yichtabbah… » ; les phrases d'une même ligne restent à la suite les unes des autres.
// Un Kaddich sans crochets : on va à la ligne après chaque phrase d'au moins trois mots.
// Les réponses de l'assemblée, sous toutes les formes du livre : « [אמן] », « (אמן) », « ועונים: אמן », « אמן » en petit, « [קהל: אמן] »…
const SD_BRACKET_NODE = /^\s*\[[^\]]*\]\s*$/;
const SD_RESPONSE = /^\s*[\[(]?\s*((ו?עונים|ו?עונה|קהל|הקהל|הציבור|קהל וחזן)\s*:?\s*)?(אמן|בריך הוא)\s*[:.]?\s*[\])]?\s*$/;
// « [אמן] » ou « (אמן) » écrit tel quel dans le texte (voyelles possibles)
const SD_PLAIN_RESPONSE = /\s*[\[(]\s*(?:א[\u05B0-\u05C7]*מ[\u05B0-\u05C7]*ן|ב[\u05B0-\u05C7]*ר[\u05B0-\u05C7]*י[\u05B0-\u05C7]*ך[\u05B0-\u05C7]* ה[\u05B0-\u05C7]*ו[\u05B0-\u05C7]*א)[\u05B0-\u05C7]*\s*[\])]/g;
const SD_RESP_LABEL = /^\s*(קהל|הקהל|הציבור)\s*:?\s*$/;
const sdIsResponse = (n) => n.t === 'tag' && n.n === 'small' && (SD_BRACKET_NODE.test(SiddurCore.plain(n)) || SD_RESPONSE.test(SiddurCore.stripNiqqud(SiddurCore.plain(n))));
const SD_MARK = '\u0001';
// « […] <small>קהל:</small> אמן] » : la réponse écrite entre crochets (ou parenthèses) autour d'une étiquette en petit.
function sdBracketedResponses(kids) {
    const out = [];
    for (let i = 0; i < kids.length; i++) {
        const a = kids[i], b = kids[i + 1], c = kids[i + 2];
        if (a && b && c && a.t === 'text' && /[\[(]\s*$/.test(a.v) && b.t === 'tag' && b.n === 'small' && SD_RESP_LABEL.test(SiddurCore.stripNiqqud(SiddurCore.plain(b))) && c.t === 'text') {
            const m = /^\s*(אמן|בריך הוא)\s*[:.]?\s*[\])]/.exec(SiddurCore.stripNiqqud(c.v));
            if (m) {
                const cut = c.v.search(/[\])]/) + 1;
                out.push({ t: 'text', v: a.v.replace(/[\[(]\s*$/, '') }, { t: 'text', v: SD_MARK }, { t: 'text', v: c.v.slice(cut) });
                i += 2;
                continue;
            }
        }
        // « ( <b>אמן</b> ) »
        if (a && b && c && a.t === 'text' && /[\[(]\s*$/.test(a.v) && b.t === 'tag' && b.n === 'b' && /^\s*(אמן|בריך הוא)\s*[:.]?\s*$/.test(SiddurCore.stripNiqqud(SiddurCore.plain(b))) && c.t === 'text' && /^\s*[:.]?\s*[\])]/.test(c.v)) {
            out.push({ t: 'text', v: a.v.replace(/\s*[\[(]\s*$/, '') }, { t: 'text', v: SD_MARK }, { t: 'text', v: c.v.replace(/^\s*[:.]?\s*[\])]/, '') });
            i += 2;
            continue;
        }
        out.push(a);
    }
    return out;
}
function sdKaddichTree(tree) {
    const copy = (n) => {
        if (n.t === 'text') return { t: 'text', v: n.v.replace(SD_PLAIN_RESPONSE, SD_MARK) };
        if (sdIsResponse(n)) return { t: 'text', v: SD_MARK };
        return Object.assign({}, n, { c: sdBracketedResponses(n.c || []).map(copy) });
    };
    const u = copy(tree), nodes = [];
    (function walk(n) { (n.c || []).forEach(k => { if (k.t === 'text') nodes.push(k); else if (k.t === 'tag') walk(k); }); })(u);
    const flat = nodes.map(k => k.v).join('');
    const rest = (at) => flat.slice(at).replace(/\u0001|\s/g, '');
    let cuts = [];
    for (let i = flat.indexOf(SD_MARK); i >= 0; i = flat.indexOf(SD_MARK, i + 1)) if (i > 0 && rest(i)) cuts.push(i);
    if (cuts.length) {
        // « … yitbarakh. Vé-yichtabbah, vé-yitpaar… » : la suite des verbes va à la ligne
        const re = /[.:]\s+(?=\S)/g;
        let m;
        while ((m = re.exec(flat))) { const at = m.index + m[0].length; if (SiddurCore.stripNiqqud(flat.slice(at, at + 16)).indexOf('וישתבח') === 0 && cuts.indexOf(at) < 0) cuts.push(at); }
    } else {
        const re = /[.:](\s+)(?=\S)/g;
        let last = 0, m;
        while ((m = re.exec(flat))) {
            const at = m.index + m[0].length;
            if (flat.slice(last, m.index).trim().split(/\s+/).length > 2) cuts.push(at);
            last = at;
        }
    }
    cuts = cuts.filter((c, i) => cuts.indexOf(c) === i).sort((x, y) => x - y);
    let off = 0;
    const lineBreak = () => ({ t: 'tag', n: 'br', c: [] });
    (function rebuild(n) {
        const out = [];
        (n.c || []).forEach(k => {
            if (k.t === 'tag') { rebuild(k); out.push(k); return; }
            if (k.t !== 'text') { out.push(k); return; }
            const from = off, to = off + k.v.length;
            off = to;
            let pos = 0;
            const put = (v) => { v = v.split(SD_MARK).join(''); if (v) out.push({ t: 'text', v: v }); };
            cuts.filter(c => c > from && c < to).forEach(c => { put(k.v.slice(pos, c - from)); out.push(lineBreak()); pos = c - from; });
            put(k.v.slice(pos));
            if (cuts.indexOf(to) >= 0) out.push(lineBreak());
        });
        n.c = out;
    })(u);
    // Le livre met parfois lui-même des retours à la ligne (un Kaddich entier dans un segment, ses paragraphes séparés par plusieurs « <br> ») : jamais de ligne vide,
    // un seul retour à la ligne entre deux lignes de texte, et aucun au début ni à la fin.
    let afterBreak = true;
    (function squash(n) {
        n.c = (n.c || []).filter(k => {
            if (k.t === 'tag' && k.n === 'br') { if (afterBreak) return false; afterBreak = true; return true; }
            if (k.t === 'text') { if (k.v.trim()) afterBreak = false; return true; }
            if (k.t === 'tag') squash(k);
            return true;
        });
    })(u);
    (function trimEnd(n) {
        for (let i = (n.c || []).length - 1; i >= 0; i--) {
            const k = n.c[i];
            if (k.t === 'tag' && k.n === 'br') { n.c.splice(i, 1); continue; }
            if (k.t === 'text' && !k.v.trim()) continue;
            if (k.t === 'tag') { trimEnd(k); if (k.c.some(x => !(x.t === 'text' && !x.v.trim()))) return true; continue; }
            return true;
        }
        return false;
    })(u);
    return u;
}
// La traduction d'un Kaddich : les réponses « [Amen] » du livre font aller à la ligne, comme dans le texte hébreu.
function sdKaddichFr(fr) {
    return fr ? fr.replace(/\s*\((?:[^()]*:\s*)?Amen\.?\)/g, '').replace(/\s*\[[^\]]*\]\s*([,;])\s*/g, '$1\n').replace(/\s*\[[^\]]*\]\s*/g, '\n').replace(/\.\s+(?=Béni, loué|Blessed and praised)/, '.\n').replace(/\n+$/, '').replace(/\s+\n/g, '\n') : fr;
}
// Le dernier segment du Kaddich qui commence en i (ses paragraphes suivants : Titqabal, Yehé chlama, Al Israël…), ou -1.
function sdKaddichEnd(bares, i, byHeader) {
    if (!SD_KADDICH_START.test(bares[i])) return -1;
    let j = i;
    while (j + 1 < bares.length && !byHeader[j + 1] && SD_KADDICH_NEXT.test(bares[j + 1])) j++;
    return j;
}
// Tahanoun séfarade (Vidouï de Chaharit et de Minha, et les supplications des jeûnes) : « El Mélekh yochev al kissé rahamim » et les treize attributs (« Vayaavor… ») sont un davar chébikdoucha :
// avec un minyan seulement (Choul'han Aroukh, Ora'h 'Haïm 565:5). Ils vont dans un bloc gris « Avec minyan » ; « El érekh apayim » et « Rahoum véHanoun » se disent aussi seul.
// Rite séfarade seulement : les livres ashkénaze et 'Habad ont leurs propres usages.
const SD_TAHANOUN_SECTION = /^((chacharit|minha)-vidoui|jeune-(esther|guedalia|tamouz|tevet))(@\d*-\d*)?$/;
function sdTahanounMinyan(bares, i) {
    if (/^אל מלך יושב על כסא רחמים/.test(bares[i]) && /^ויעבר יהוה על פניו ויקרא/.test(bares[i + 1] || '')) return { from: i, to: i + 1, name: 'El Mélekh yochev et les treize attributs' };
    if (/^ויעבר יהוה על פניו ויקרא/.test(bares[i])) return { from: i, to: i, name: 'Les treize attributs (Vayaavor)' };
    return null;
}
// Le réglage « Je prie : avec un minyan / seul », en tête du Tahanoun : seul, les blocs « Avec minyan » sont estompés et marqués « on saute ».
// Profil « Femme » : une femme n'a jamais besoin de minyan pour prier, le mode est donc « Seul » en permanence. Le choix fait avant (minyan / officiant / maison en deuil)
// est mis de côté, sans être perdu : il revient si le profil repasse à « Homme ».
function sdIsWoman() { return typeof profileGender === 'function' && profileGender() === 'f'; }
function sdEnforceGender() {
    if (sdIsWoman()) {
        if (!sdPrefs.manRole) sdPrefs.manRole = { alone: !!sdPrefs.alone, officiant: !!sdPrefs.officiant, house: !!sdPrefs.house };
        sdPrefs.alone = true; sdPrefs.officiant = false; sdPrefs.house = false;
    } else if (sdPrefs.manRole) {
        const m = sdPrefs.manRole;
        delete sdPrefs.manRole;
        sdPrefs.alone = !!m.alone; sdPrefs.officiant = !!m.officiant; sdPrefs.house = !!m.house && !m.alone;
        sdSavePrefs();
    }
}
function sdSkipLabel() { return sdIsWoman() ? 'Femme : on saute' : SiddurMinyanCore.SKIP_LABEL; }
function sdRole() { return sdPrefs.alone ? 'seul' : sdPrefs.officiant ? 'officiant' : 'minyan'; }
function sdSetRole(r) {
    if (sdIsWoman()) return;      // profil « Femme » : toujours « Seul »
    sdPrefs.alone = r === 'seul';
    sdPrefs.officiant = r === 'officiant';
    if (sdPrefs.alone) sdPrefs.house = false;      // seul : un endeuillé récite le Tahanoun
    sdSavePrefs();
}
function sdTahanounControls() {
    const box = sdEl('div', 'sd-guest-ctrls');
    const r = sdEl('div', 'sd-guest-row');
    r.appendChild(sdEl('span', 'sd-guest-lab', 'Je prie'));
    const seg = sdEl('div', 'sd-seg-btns');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', tx('Je prie'));
    [[false, 'Avec un minyan'], [true, 'Seul']].forEach(([v, txt]) => {
        const b = sdEl('button', '', txt);
        b.type = 'button';
        b.setAttribute('aria-pressed', sdPrefs.alone === v ? 'true' : 'false');
        if (sdIsWoman()) b.disabled = true;
        b.onclick = () => { sdSetRole(v ? 'seul' : sdPrefs.officiant ? 'officiant' : 'minyan'); sdRerender(); };
        seg.appendChild(b);
    });
    r.appendChild(seg);
    box.appendChild(r);
    return box;
}
// L'encadré de Halakha du Tahanoun : qui dit quoi, seul ou avec un minyan. Écrit pour l'application.
function sdTahanounHalakha() {
    const fold = sdEl('details', 'sd-about');
    fold.appendChild(sdEl('summary', '', 'Halakha : Tahanoun avec ou sans minyan'));
    [['Pourquoi un minyan ?', 'Les treize attributs de miséricorde (« Vayaavor Adonaï al panav vayikra… ») sont une prière sacrée (davar chébikdoucha), comme le Kaddich et la Qédoucha : on ne les dit comme prière qu\'avec un minyan (dix hommes adultes). « El Mélekh yochev al kissé rahamim », qui les introduit, suit la même règle. Ces passages sont dans un bloc gris « Avec minyan ».'],
     ['Avec un minyan', 'On dit « El Mélekh yochev » (le lundi et le jeudi) et « Vayaavor », jusqu\'à « vé-Naké » : on s\'arrête là, sans poursuivre par « lo yénaké », pour ne garder que la miséricorde.'],
     ['Seul', 'On saute « El Mélekh yochev » et « Vayaavor » : un individu ne les dit pas en prière (Choul\'han Aroukh, Ora\'h \'Haïm 565:5). S\'il tient à les dire, il les lit avec les téamim (la cantilation de la Torah), comme un passage de Houmach qu\'on étudie ; mais le Ben Ish Haï, le Kaf haHaïm et le Yalkout Yossef préfèrent qu\'on les omette tout à fait. « El érekh apayim » et « Rahoum véHanoun » se disent normalement.'],
     ['Posture', 'On dit le Vidouï (« Ana Adonaï… Achamnou ») debout, puis on s\'assoit pour « El Mélekh yochev », « Vayaavor » et la suite de Nefilat Apayim (Ben Ish Haï, Yalkout Yossef). Seul, on saute « El Mélekh yochev » et « Vayaavor » : on dit le Vidouï debout, puis on s\'assoit pour « Lédavid élékha » ; celui qui est fatigué peut dire le Vidouï assis.'],
     ['Cas fréquents', 'Si un dixième homme quitte la synagogue avant le Tahanoun, on ne dit ni « El Mélekh yochev » ni « Vayaavor » : le Tahanoun est distinct de la répétition de la Amida, et la règle qui permet d\'achever à neuf ce qu\'on a commencé à dix ne s\'applique pas ici. Celui qui prie chez lui à l\'heure où la communauté prie à la synagogue reste un orant seul : il saute ces passages.']].forEach(r => {
        const row = sdEl('p', 'sd-about-row');
        row.lang = UI_LANG;
        row.appendChild(sdEl('strong', '', sdT(r[0]) + (/\?$/.test(r[0]) ? ' ' : '. ')));
        row.appendChild(document.createTextNode(sdT(r[1])));
        fold.appendChild(row);
    });
    const src = sdEl('p', 'sd-about-note', 'Sources : Choul\'han Aroukh, Ora\'h \'Haïm 565:5 ; Ben Ish Haï ; Kaf haHaïm ; Yalkout Yossef. En cas de doute, demandez à votre rav : les usages varient selon les communautés.');
    src.lang = UI_LANG;
    fold.appendChild(src);
    return fold;
}
// Des segments dans un hôte (bloc de variante), les Kaddich en bloc gris (et, au Tahanoun séfarade, les treize attributs : tahan = true).
function sdAppendSegs(host, from, to, bares, byHeader, seg, tahan) {
    for (let k = from; k <= to; k++) {
        const tm = tahan ? sdTahanounMinyan(bares, k) : null;
        if (tm) {
            const mb = sdMinyanBox(tm.name);
            const last = Math.min(tm.to, to);
            for (let m = k; m <= last; m++) mb.appendChild(seg(m));
            host.appendChild(mb);
            k = last;
            continue;
        }
        const e = sdKaddichEnd(bares, k, byHeader);
        if (e < 0) { host.appendChild(seg(k)); continue; }
        const box = sdMinyanBox('Kaddich');
        const last = Math.min(e, to);
        for (let m = k; m <= last; m++) box.appendChild(seg(m));
        host.appendChild(box);
        k = last;
    }
}

// Le paratexte d'un chant : qui l'a écrit, dans quel contexte, ce qu'il veut dire ; et le bouton de la traduction française.
function sdAboutCard(about) {
    const card = sdEl('details', 'sd-about');
    card.open = true;
    card.appendChild(sdEl('summary', '', about.titre || 'À propos de ce chant'));
    [['Auteur', about.auteur], ['Contexte', about.contexte], ['Sens', about.sens]].forEach(([label, text]) => {
        if (!text) return;
        const row = sdEl('p', 'sd-about-row');
        row.appendChild(sdEl('strong', '', sdT(label) + (UI_LANG === LanguageCore.BASE ? ' : ' : ': ')));
        row.appendChild(document.createTextNode(sdT(text)));
        card.appendChild(row);
    });
    const btn = sdEl('button', 'tool-history-chip sd-about-fr', sdPrefs.fr ? 'Masquer la traduction française' : 'Afficher la traduction française');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', sdPrefs.fr ? 'true' : 'false');
    btn.onclick = () => { sdPrefs.fr = !sdPrefs.fr; sdSavePrefs(); sdRerender(); };
    card.appendChild(btn);
    return card;
}

// Une consigne placée dans une ligne de prière est traduite par `phrases`, sans passer par frOf : on retrouve là son français.
let sdPhraseSources = null;
function sdPhraseSource(text) {
    const bare = x => x.replace(/^[\s(]+|[\s.:)]+$/g, '');      // la ponctuation du bout dépend de la mise en page
    if (!sdPhraseSources) { const P = (uiPack() || {}).phrases || {}; sdPhraseSources = new Map(Object.keys(P).filter(k => k.length > 100).map(k => [bare(P[k]), k])); }
    return sdPhraseSources.get(bare(text));
}
function sdRubSource(text) { return sdFrenchOf.get(text) || sdPhraseSource(text); }
// La longueur qui décide du repli est celle du français : les mêmes notes se replient dans toutes les langues.
function sdRubLength(text) { return UI_LANG === LanguageCore.BASE ? text.length : (sdRubSource(text) || text).length; }
// Les longues consignes du livre, en français : des notes de halakha repliées (js/siddurRubricFold.js) ; celles qui se suivent n'en font qu'une.
// Une consigne qui vaut aujourd'hui reste ouverte. Le guide de la 'halla et celui du Gomel sont des textes à lire : ils restent tels quels.
// Le titre d'une note repliée. Dans une autre langue : le titre écrit à la main se reconnaît sur le texte français, puis se traduit ; les autres se tirent de la traduction.
function sdFoldTitle(text) {
    if (UI_LANG === LanguageCore.BASE) return SiddurRubricFold.title(text);
    const source = sdRubSource(text);
    if (!source) return SiddurRubricFold.title(text, tx('Halakha\u00a0: '));
    const own = SiddurRubricFold.ownTitle(source);
    return own ? sdT(own) : SiddurRubricFold.title(text, tx('Halakha\u00a0: '));
}
function sdFoldRubrics(box, sectionId) {
    if (sdPrefs.heRub || /^(hala|chabbat-ch-gomel)$/.test(SiddurCore.parseRangeId(sectionId).base)) return;
    // une longue consigne au début d'une ligne de prière : on l'en sort, pour la replier comme les autres
    box.querySelectorAll('.sd-seg > .sd-rub-long:first-child').forEach(r => {
        const seg = r.parentNode, before = r.previousSibling;
        if (sdRubLength(r.textContent) < SiddurRubricFold.LONG || (before && before.textContent.trim())) return;
        const p = sdEl('p', 'sd-rub', r.textContent);
        p.lang = UI_LANG;
        seg.parentNode.insertBefore(p, seg);
        while (r.nextSibling && (r.nextSibling.nodeName === 'BR' || !r.nextSibling.textContent.trim())) r.nextSibling.remove();
        r.remove();
        if (!seg.textContent.trim()) seg.remove();
    });
    const parents = new Set(Array.from(box.querySelectorAll('.sd-rub[lang="' + UI_LANG + '"]')).map(r => r.parentNode));
    parents.forEach(parent => {
        const kids = Array.from(parent.children);
        const textOf = k => k.lastChild ? k.lastChild.nodeValue || '' : '';
        const lengths = kids.map(k => k.classList.contains('sd-rub') && k.lang === UI_LANG && !k.classList.contains('sd-rub-head') ? sdRubLength(textOf(k)) : 0);
        SiddurRubricFold.runs(lengths).forEach(([from, to]) => {
            const group = kids.slice(from, to + 1);
            const fold = sdEl('details', 'sd-about sd-halakha sd-rub-fold');
            const sum = sdEl('summary');
            if (group.some(k => k.classList.contains('is-on'))) { fold.open = true; sum.appendChild(sdEl('span', 'sd-chip', 'Aujourd\'hui')); }
            sum.appendChild(document.createTextNode(sdFoldTitle(textOf(group[0]))));
            sum.lang = UI_LANG;
            fold.appendChild(sum);
            group.forEach(k => SiddurRubricFold.paragraphs(textOf(k)).forEach(t => { const p = sdEl('p', 'sd-about-row', t); p.lang = UI_LANG; fold.appendChild(p); }));
            parent.insertBefore(fold, group[0]);
            group.forEach(k => k.remove());
        });
    });
}

// Les notes de halakha séfarade d'un texte (js/siddurHalakhaData.js) : un dépliant fermé sous le titre, avec ses rubriques, ses tableaux et ses sources.
function sdHalakhaCard(data) {
    const fold = sdEl('details', 'sd-about sd-halakha');
    fold.appendChild(sdEl('summary', '', data.summary));
    const fr = (el) => { el.lang = UI_LANG; return el; };
    if (data.intro) fold.appendChild(fr(sdEl('p', 'sd-about-row', data.intro)));
    data.blocks.forEach(b => {
        fold.appendChild(fr(sdEl('h5', 'sd-halakha-h', b.h)));
        if (b.intro) fold.appendChild(fr(sdEl('p', 'sd-about-row', b.intro)));
        (b.he || []).forEach(t => { const hp = sdEl('p', 'sd-halakha-he', t); hp.lang = 'he'; hp.dir = 'rtl'; fold.appendChild(hp); });
        (b.items || []).forEach(it => {
            const row = fr(sdEl('p', 'sd-about-row'));
            if (Array.isArray(it)) { row.appendChild(sdEl('strong', '', sdT(it[0]) + '. ')); row.appendChild(document.createTextNode(sdT(it[1]))); } else row.appendChild(document.createTextNode(sdT(it)));
            fold.appendChild(row);
        });
        if (b.table) {
            const wrap = sdEl('div', 'sd-halakha-table');
            const tb = fr(sdEl('table'));
            const hr = sdEl('tr');
            b.table.head.forEach(h => hr.appendChild(sdEl('th', '', h)));
            const th = sdEl('thead'); th.appendChild(hr); tb.appendChild(th);
            const body = sdEl('tbody');
            b.table.rows.forEach(r => { const tr = sdEl('tr'); r.forEach((c, k) => tr.appendChild(sdEl(k === 0 ? 'th' : 'td', '', c))); body.appendChild(tr); });
            tb.appendChild(body);
            wrap.appendChild(tb);
            fold.appendChild(wrap);
        }
    });
    if (data.source) fold.appendChild(fr(sdEl('p', 'sd-about-note', data.source)));
    return fold;
}

// Les quatre mondes de Cha'harit (SiddurCore.worldFor) : un dépliant comme les notes de halakha, au titre en majuscules et centré, comme dans le siddour imprimé.
// Sa classe n’est pas celle des notes de halakha : l’écran Halakha pratique ne doit pas le reprendre.
function sdWorldCard(world) {
    const fold = sdEl('details', 'sd-about sd-world');
    const sum = sdEl('summary');
    sum.lang = UI_LANG;
    sum.appendChild(sdEl('span', 'sd-world-title', world.title));
    if (world.end) {
        const end = sdEl('span', 'sd-world-end', '(' + sdT(world.end[0]));
        end.appendChild(sdEl('em', '', world.end[1]));
        end.appendChild(document.createTextNode(')'));
        sum.appendChild(end);
    }
    const he = sdEl('span', 'sd-world-he', sdText(world.he));
    he.lang = 'he'; he.dir = 'rtl';
    sum.appendChild(he);
    fold.appendChild(sum);
    world.rows.forEach(r => {
        const row = sdEl('p', 'sd-about-row');
        row.lang = UI_LANG;
        row.appendChild(sdEl('strong', '', sdT(r[0]) + (/\?$/.test(r[0]) ? ' ' : '. ')));
        row.appendChild(document.createTextNode(sdT(r[1])));
        fold.appendChild(row);
    });
    return fold;
}

// Les femmes et la prière : le texte séfarade, ou celui des deux autres rites.
function sdHalakhaWomen() { return SiddurHalakhaMore.note('femmes', sdRite()) || SiddurHalakhaData.WOMEN; }

// Les notes que le Siddour affiche autrement (Tahanoun, Zimoun, eaux finales, et deux autres), en un encadré pour « Halakha pratique » : les femmes et la prière (profil femme, à Modé ani) et les règles « si l'on s'est
// trompé » des ajouts de la Amida (sous chaque ajout, SD_ERR_NOTES et SD_TEXT_NOTES). Les textes sont les mêmes, pas des copies.
function sdHalakhaMade(kind) {
    const own = { femmes: () => sdHalakhaCard(sdHalakhaWomen()), kaparot: () => sdHalakhaCard(SiddurHalakhaMore.note('kaparot', sdRite())), tahanoun: sdTahanounHalakha, mayim: sdMayimHalakha, zimoun: sdZimounHalakha }[kind];
    if (own) return own();
    const of = (word) => (SD_TEXT_NOTES.find(n => n.re.test(word)) || {}).t;
    return sdHalakhaCard({
        summary: 'Un ajout oublié, ou dit par erreur',
        blocks: [
            { h: 'La pluie et la rosée', items: [['En hiver', SD_ERR_NOTES.dewWinter], ['En été', SD_ERR_NOTES.dewSummer]] },
            { h: 'La bénédiction des années', items: [['En hiver', SD_ERR_NOTES.barechWinter], ['En été', SD_ERR_NOTES.barechSummer]] },
            { h: 'Les dix jours de pénitence', items: [['« Zokhrénou »', of('זכרנו לחיים')], ['« Mi kamokha », « Oukhtov », « Béséfer \'haïm »', of('וכתוב לחיים')], ['« Hamélekh hakadoch »', of('המלך הקדוש')], ['« Hamélekh hamichpat »', of('המלך המשפט')]] },
            { h: 'Roch \'Hodech, fêtes et jeûnes', items: [['« Yaalé véyavo »', of('יעלה ויבא')], ['« Al hanissim »', of('על הנסים')], ['« Anénou »', of('עננו')], ['« Na\'hem »', of('נחם')]] }
        ]
    });
}

// Les notes de halakha d'un texte, telles que le lecteur les affiche (celles de js/siddurHalakhaData.js et les longues consignes repliées) : l'écran « Halakha pratique »
// (js/app/halakha.js) les montre sans les recopier. Le texte est rendu hors de la page, avec des réglages neutres, et seules ses notes sont rendues : [<details>, …].
function sdHalakhaNotesOf(id) {
    sdLoadPrefs();
    return sdLoadIndex().then(() => Promise.all([sdLoadSection(id), sdLoadFr(id), sdLoadMourning()])).then(([section, fr]) => {
        const keep = { view: sdView, prefs: sdPrefs, ctx: sdCtx, day: sdDayCtx, place: sdPlace, cur: sdCurSection };
        section.fr_t = fr;
        try {
            sdView = { mode: 'reader', ids: [id], title: '', trim: {}, rayon: null };
            sdPrefs = Object.assign({}, sdPrefs, { heRub: false, fr: false, all: false, hideOff: false });
            sdComputeContext();
            // Un jour sans Tahanoun, le Siddour retire le Vidouï et ses notes : ici on les veut toujours.
            sdCtx = sdDayCtx = Object.assign({}, sdCtx, { flags: Object.assign({}, sdCtx.flags, { noTachanun: false, noTachanunCal: false, tachanunMorning: false }) });
            const box = sdRenderSection(section);
            sdFoldRubrics(box, id);
            return Array.from(box.querySelectorAll('.sd-halakha'));
        } finally {
            sdView = keep.view; sdPrefs = keep.prefs; sdCtx = keep.ctx; sdDayCtx = keep.day; sdPlace = keep.place; sdCurSection = keep.cur;
        }
    });
}

// « Chéma Kolénou » : la prière personnelle. Rien dans le texte de la prière sauf l'astérisque (séfarade) : un dépliant fermé, dont l'introduction est le petit texte, puis la halakha.
// Les autres rites n'ont que l'introduction, avant la conclusion « Ki Ata choméa ».
function sdPersoCard(id) {
    const D = typeof SiddurHalakhaData !== 'undefined' ? SiddurHalakhaData : null;
    if (!D || !D.PERSO) return null;
    if (sdRite() !== 'sefarade') return sdHalakhaCard({ summary: 'Ajouter sa prière personnelle', intro: D.PERSO_INTRO, blocks: [] });
    const data = Object.assign({}, D.PERSO, { blocks: D.PERSO.blocks.slice() });
    if (/^(chacharit|minha|arvit)-amida$/.test(id) && D.PERSO_PARNASSA) data.blocks.splice(2, 0, D.PERSO_PARNASSA);        // la prière pour la subsistance : Cha'harit, Min'ha et 'Arvit (pas le 9 Av)
    return sdHalakhaCard(data);
}
// L'astérisque (séfarade) : après « Ki El choméa téfilot vétaḥanounim Ata », avant « Oumilfanékha malkénou » ; un nœud { k: 'star' } glissé dans l'arbre, le texte n'est pas modifié.
function sdAddPersoStar(tree, bare) {
    if (!/^שמע קולנו/.test(bare) || !/תחנונים אתה/.test(bare)) return false;
    const spots = [];
    (function walk(node) { (node.c || []).forEach(k => { if (k.t === 'text' && !k.k) spots.push({ list: node.c, k }); else if (k.t === 'tag') walk(k); }); })(tree);
    for (const sp of spots) {
        if (!/תחנונים/.test(SiddurCore.stripNiqqud(sp.k.v))) continue;
        const rest = sdWordAt(sp.k.v, 'ותחנונים', false);
        if (rest < 0) continue;
        const at = sdWordAt(sp.k.v.slice(rest), 'אתה', false);
        if (at < 0) continue;
        const m = /^(א[֑-ׇ]*ת[֑-ׇ]*ה[֑-ׇ]*)[,.:]?/.exec(sp.k.v.slice(rest + at));
        if (!m) continue;
        const end = rest + at + m[0].length;
        sp.list.splice(sp.list.indexOf(sp.k), 1, { t: 'text', v: sp.k.v.slice(0, end), m: sp.k.m }, { t: 'text', v: '', k: 'star' }, { t: 'text', v: sp.k.v.slice(end), m: sp.k.m });
        return true;
    }
    return false;
}

// Birkat haMazon : un « Harahaman » par ligne (la source en met plusieurs dans un segment, séparés par « * » ou par un point).
const SD_HARAHAMAN = /([.:])\s+(?=ה[֑-ׇ]*ר[֑-ׇ]*ח[֑-ׇ]*מ[֑-ׇ]*ן)/g;
function sdSplitHarahaman(node) {
    if (!node.c) return;
    const out = [];
    node.c.forEach(k => {
        if (k.t !== 'text' || (!/\*/.test(k.v) && !SD_HARAHAMAN.test(k.v))) { if (k.t === 'tag') sdSplitHarahaman(k); out.push(k); return; }
        SD_HARAHAMAN.lastIndex = 0;
        const parts = k.v.replace(SD_HARAHAMAN, '$1\u0001').split(/\s*\*\s*|\u0001/);
        parts.forEach(part => {
            if (!part.trim()) return;
            if (out.length) out.push({ t: 'tag', n: 'br', c: [] });
            out.push({ t: 'text', v: part.trim(), m: k.m });
        });
    });
    node.c = out;
}

// « הרחמן הוא יוליכנו מהרה קוממיות בארצנו » : en Israël, « dans notre pays » ; en diaspora, « לארצנו » (vers notre pays). Seul le texte séfarade porte « בארצנו ».
const SD_BEARTZENU = /(^|\s)ב([\u0591-\u05c7]*)(?=א[\u0591-\u05c7]*ר[\u0591-\u05c7]*צ[\u0591-\u05c7]*נ[\u0591-\u05c7]*ו[\u0591-\u05c7]*(\s|$|[,.:;]))/;
function sdApplyDiaspora(node) {
    if (!node.c) return;
    node.c.forEach(k => {
        if (k.t === 'tag') sdApplyDiaspora(k);
        else if (k.t === 'text') k.v = k.v.replace(SD_BEARTZENU, '$1\u05DC\u05B0');
    });
}

// Le Zimoun : avec dix hommes ou plus, on ajoute « Élohénou ». La source le met entre parenthèses (« (בעשרה ויותר: אלהינו) ») : on garde le mot ou on l'enlève.
function sdApplyMinyan(node, ten) {
    if (!node.c) return;
    const out = [];
    for (let n = 0; n < node.c.length; n++) {
        const k = node.c[n];
        const txt = k.t === 'tag' ? SiddurCore.plain(k).replace(/\s+/g, ' ').trim() : '';
        if (k.t === 'tag' && k.n === 'small' && /^\(בעשרה/.test(txt) && /\)$/.test(txt)) {          // « (בעשרה ויותר: אלהינו) » tout entier dans le <small>
            const b = k.c.filter(x => x.t === 'tag' && x.n === 'b')[0];
            if (ten && b) out.push(b);
            continue;
        }
        if (k.t === 'tag' && k.n === 'small' && txt === 'בעשרה') {                                    // « (<small>בעשרה</small> אלהינו) » : les parenthèses sont dans le texte autour
            const prev = out[out.length - 1], next = node.c[n + 1];
            if (prev && prev.t === 'text' && /\(\s*$/.test(prev.v) && next && next.t === 'text' && /\)/.test(next.v)) {
                const at = next.v.indexOf(')');
                prev.v = prev.v.replace(/\(\s*$/, '');
                next.v = (ten ? next.v.slice(0, at) : '') + next.v.slice(at + 1);
                continue;
            }
        }
        if (k.t === 'tag') sdApplyMinyan(k, ten);
        out.push(k);
    }
    node.c = out;
}

// Les trois ajouts d'oubli de la fin du Birkat haMazon : le nom du bloc replié, d'après la consigne.
const SD_BH_FORGOT = [
    { re: /רצה והחליצנו\S{0,2} וגם/, label: 'Oubli de « Agrée-nous » et de « Yaalé véyavo » (Chabbat Roch \'Hodech)' },
    { re: /רצה והחליצנו/, label: 'Oubli de « Agrée-nous » (Chabbat)' },
    { re: /יעלה ויבוא/, label: 'Oubli de « Yaalé véyavo » (Roch \'Hodech)' }
];
// L'encadré de Halakha de Mayim Aharonim (Choul'han Aroukh, Ora'h 'Haïm 181) : les règles communes, puis ce qui est propre au rite du lecteur.
function sdMayimHalakha() {
    const rite = sdRite();
    const fold = sdEl('details', 'sd-about');
    fold.appendChild(sdEl('summary', '', 'Halakha : Mayim Aharonim'));
    const oblig = rite === 'ashkenaze'
        ? 'Le Rema (181:10) note que beaucoup ont l\'habitude de ne pas le faire aujourd\'hui, faute de sel de Sodome (et comme on mange avec des couverts). Mais la Michna Beroura et de nombreux décisionnaires ashkénazes recommandent d\'être rigoureux et de le faire, surtout à Chabbat et aux fêtes, ou si les mains sont sales. Les femmes ashkénazes n\'ont généralement pas l\'usage de le faire.'
        : rite === 'habad'
        ? 'Chez \'Habad, c\'est une obligation (\'hova), comme l\'indique le siddour, même sans sel de Sodome : pour la raison kabbalistique, et parce qu\'une ordonnance rabbinique reste en vigueur quand sa cause a disparu.'
        : 'Chez les Séfarades, c\'est une obligation (\'hova), même sans sel de Sodome : pour la raison kabbalistique, et parce qu\'une ordonnance rabbinique reste en vigueur quand sa cause a disparu. Selon le Yalkout Yossef, les femmes qui ont mangé du pain y sont tenues aussi.';
    const lips = rite === 'ashkenaze' ? ''
        : rite === 'habad' ? ' Selon le Zohar et certains usages (\'Habad), on passe d\'abord les doigts encore humides sur les lèvres (sauf à Pessah).' : ' Selon le Zohar et certains usages (séfarades), on passe d\'abord les doigts encore humides sur les lèvres.';
    [['De quoi s\'agit-il ?', 'Mayim Aharonim (« les dernières eaux ») est le lavage du bout des doigts à la fin d\'un repas avec du pain, juste avant le Birkat haMazon.'],
     ['Pourquoi ?', 'D\'après le Talmud (Houllin 105a), on utilisait à table du sel de Sodome, très corrosif : des doigts qui en gardaient pouvaient abîmer les yeux. Selon le Zohar, le lavage ôte aussi des doigts une influence négative (Roua\'h Ra\'a) qui s\'y attache pendant le repas, pour bénir les mains propres.'],
     ['Est-ce obligatoire aujourd\'hui ?', oblig],
     ['Comment faire', 'Aucune bénédiction. On lave les doigts jusqu\'à la deuxième phalange (certains disent toute leur longueur, et plus haut si les mains sont salies plus haut), les doigts dirigés vers le bas. Peu d\'eau suffit (pas besoin d\'un Revi\'it), froide ou tiède, pas chaude. Pas besoin d\'un verre rituel ni de verser à la main : le robinet convient. On ne verse pas cette eau sur un sol où l\'on marche, car un Roua\'h Ra\'a y réside ; un bol laissé à table se retire ou se couvre avant le Birkat haMazon.'],
     ['Essuyage', sdT('On s\'essuie les mains avant le Birkat haMazon, pour ne pas bénir avec des mains mouillées ou souillées.') + sdT(lips)],
     ['Sans interruption', 'On commence le Birkat haMazon tout de suite après le lavage et l\'essuyage, sans parler ni s\'interrompre. En cas d\'interruption ou de parole inutile, on refait Mayim Aharonim.'],
     ['À plusieurs', 'Avec Zimoun (trois hommes ou plus), si l\'assemblée compte cinq personnes ou plus, on donne Mayim Aharonim en premier à celui qui dirige le Zimoun, pour qu\'il se prépare pendant que les autres se lavent les mains.']].forEach(r => {
        const row = sdEl('p', 'sd-about-row');
        row.lang = UI_LANG;
        row.appendChild(sdEl('strong', '', sdT(r[0]) + (/\?$/.test(r[0]) ? ' ' : '. ')));
        row.appendChild(document.createTextNode(sdT(r[1])));
        fold.appendChild(row);
    });
    const src = sdEl('p', 'sd-about-note', 'Source : Choul\'han Aroukh, Ora\'h \'Haïm 181. En cas de doute, demandez à votre rav : les usages varient selon les communautés.');
    src.lang = UI_LANG;
    fold.appendChild(src);
    return fold;
}

// Les personnes à table dont le meneur demande la permission (« birchout… »), dans l'ordre où on les nomme avant « mes maîtres ».
// `sub` : un choix qui apparaît quand la case est cochée (un Cohen ou plusieurs, maître ou maîtresse de maison) ; `cohen` : la case « je suis moi-même Cohen » la neutralise.
const SD_ZIM_WHO = {
    rav:   { fr: 'Un rabbin ou un maître (Rav)', he: 'בִּרְשׁוּת הָרַב' },
    cohen: { fr: 'Cohen', cohen: true, sub: { key: 'zimCohen', label: 'Combien de Cohanim ?', opts: [['one', 'Seul'], ['many', '2 ou plus']], he: { one: 'בִּרְשׁוּת הַכֹּהֵן', many: 'בִּרְשׁוּת הַכֹּהֲנִים' } } },
    pere:  { fr: 'Mon père ou mon beau-père', he: 'בִּרְשׁוּת אָבִי מוֹרִי' },
    bh:    { fr: 'Maître ou maîtresse de maison (je suis invité)', sub: { key: 'zimHost', label: 'Qui reçoit ?', opts: [['m', 'Maître'], ['f', 'Maîtresse']], he: { m: 'בִּרְשׁוּת בַּעַל הַבַּיִת', f: 'בִּרְשׁוּת בַּעֲלַת הַבַּיִת' } } },
    brit:  { fr: 'Brit Mila : le père du bébé', he: 'בִּרְשׁוּת אֲבִי הַבֵּן' },
    simha: { fr: 'Celui qui fête sa Bar Mitsva', he: 'בִּרְשׁוּת בַּעַל הַשִּׂמְחָה' }
};
function sdZimounHe(k) { const w = SD_ZIM_WHO[k]; return w.sub ? w.sub.he[sdPrefs[w.sub.key]] : w.he; }
function sdZimounWho() {
    const w = sdPrefs.zimWho || {};
    return Object.keys(SD_ZIM_WHO).filter(k => w[k] && !(SD_ZIM_WHO[k].cohen && w.meCohen));
}
function sdZimounCheck(key, label) {
    const lab = sdEl('label', 'sd-check');
    const inp = sdEl('input');
    inp.type = 'checkbox';
    inp.checked = !!(sdPrefs.zimWho || {})[key];
    inp.onchange = () => {
        sdPrefs.zimWho = sdPrefs.zimWho || {};
        sdPrefs.zimWho[key] = inp.checked;
        sdSavePrefs(); sdRerender();
    };
    lab.appendChild(inp);
    lab.appendChild(sdEl('span', '', label));
    return lab;
}
// L'encadré de Halakha du Zimoun (Choul'han Aroukh, Ora'h 'Haïm 201) : qui dirige, à qui demander la permission.
function sdZimounHalakha() {
    const fold = sdEl('details', 'sd-about');
    fold.appendChild(sdEl('summary', '', 'Halakha : qui dirige le Zimoun ?'));
    [['Ordre d\'usage', 'Chez lui, le maître de maison dirige (il peut céder l\'honneur à un invité). Sinon, à érudition comparable : le Cohen (« vékidachto »), puis le Lévi, puis l\'Israël, le père avant son fils. Le plus grand en Torah passe avant : en pratique, on cède presque toujours la place au Rav. À niveau égal entre deux érudits, le Cohen l\'emporte.'],
     ['Demander la permission', 'Celui qui dirige demande la permission (« birchout… ») aux personnes à honorer avant « Névarekh » : Rav, Cohen (ou Cohanim), père, maître de maison. S\'il est lui-même Cohen, il ne mentionne pas le Cohen. Un érudit qui dirige n\'a pas à demander au Cohen moins instruit, mais beaucoup le font par courtoisie.'],
     ['Père et fils', 'Chez son père, le fils lui laisse diriger. Si le père est invité chez son fils, celui-ci lui cède l\'honneur par respect (kiboud av), sauf si le fils est un grand Rav et que son père lui cède la place.'],
     ['Fêtes', 'Au mariage ou à une Brit Mila, c\'est en général le marié ou le père du bébé qui dirige, ou le Rav à qui ils cèdent. Un invité de marque honoré par le maître de maison dirige à sa place ; il le bénit ensuite (« Haraḥaman hou yévarekh et ba\'al habayit hazé »).']].forEach(r => {
        const row = sdEl('p', 'sd-about-row');
        row.lang = UI_LANG;
        row.appendChild(sdEl('strong', '', sdT(r[0]) + '. '));
        row.appendChild(document.createTextNode(sdT(r[1])));
        fold.appendChild(row);
    });
    const src = sdEl('p', 'sd-about-note', 'Source : Choul\'han Aroukh, Ora\'h \'Haïm 201. En cas de doute, demandez à votre rav : les usages varient selon les communautés.');
    src.lang = UI_LANG;
    fold.appendChild(src);
    return fold;
}

// Les réglages du Zimoun : le nombre d'hommes (3 à 9, dix ou plus) et, chez les Séfarades, la formule d'ouverture.
function sdZimounControls(withForm) {
    const box = sdEl('div', 'sd-guest-ctrls sd-zim-ctrls');
    const row = (label, key, opts, parent) => {
        const r = sdEl('div', 'sd-guest-row');
        r.appendChild(sdEl('span', 'sd-guest-lab', label));
        const seg = sdEl('div', 'sd-seg-btns');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', sdT(label));
        opts.forEach(([v, txt]) => {
            const b = sdEl('button', '', txt);
            b.type = 'button';
            b.setAttribute('aria-pressed', String(sdPrefs[key]) === String(v) ? 'true' : 'false');
            b.onclick = () => { sdPrefs[key] = typeof v === 'number' ? v : v; sdSavePrefs(); sdRerender(); };
            seg.appendChild(b);
        });
        r.appendChild(seg);
        (parent || box).appendChild(r);
    };
    row('Hommes ayant mangé ensemble', 'zim', [[1, '1 ou 2'], [3, tx('3 à 9')], [10, '10 ou plus']]);
    if (withForm && sdPrefs.zim !== 1) row('Formule d\'ouverture', 'zimForm', [['a', 'Hav lan…'], ['b', 'Birchoutkhèm…']]);
    if (withForm && sdPrefs.zim !== 1) {
        const lab = sdEl('label', 'sd-check');
        const box1 = sdEl('input');
        box1.type = 'checkbox';
        box1.checked = !!sdPrefs.zimWed;
        box1.onchange = () => { sdPrefs.zimWed = box1.checked; sdSavePrefs(); sdRerender(); };
        lab.appendChild(box1);
        lab.appendChild(sdEl('span', '', 'Mariage (ou Chéva Berakhot des sept jours qui suivent)'));
        box.appendChild(lab);
    }
    if (withForm && sdPrefs.zim !== 1) {
        const g = sdEl('div', 'sd-zim-who');
        g.setAttribute('role', 'group');
        g.setAttribute('aria-label', tx('Qui est à table'));
        g.appendChild(sdEl('span', 'sd-guest-lab', 'Qui est à table ? (on demande leur permission)'));
        Object.keys(SD_ZIM_WHO).forEach(k => {
            g.appendChild(sdZimounCheck(k, SD_ZIM_WHO[k].fr));
            const sub = SD_ZIM_WHO[k].sub;
            if (sub && (sdPrefs.zimWho || {})[k]) row(sub.label, sub.key, sub.opts, g);
        });
        if ((sdPrefs.zimWho || {}).cohen || (sdPrefs.zimWho || {}).meCohen) g.appendChild(sdZimounCheck('meCohen', 'Je dirige et je suis moi-même Cohen (pas de permission à demander)'));
        box.appendChild(g);
    }
    const note = sdEl('p', 'sd-origin', sdPrefs.zim === 1 ? 'Seul ou à deux, on ne fait pas de Zimoun : on commence directement par la première bénédiction.' : 'Trois hommes adultes au moins doivent avoir mangé ensemble pour faire le Zimoun. À dix (minyan), on ajoute « Élohénou » et au moins sept d\'entre eux doivent avoir mangé du pain. Une fois que dix hommes ont mangé ensemble, il est interdit de se séparer en petits groupes pour le Zimoun.');
    note.lang = UI_LANG;
    box.appendChild(note);
    if (sdPrefs.zim !== 1) box.appendChild(sdZimounHalakha());
    return box;
}
function sdRoleEl(kind) { const r = sdEl('p', 'sd-role is-' + kind, SD_ROLES[kind]); r.lang = UI_LANG; return r; }
function sdHeLine(chunks) {
    const p = sdEl('p', 'sd-seg'); p.lang = 'he'; p.dir = 'rtl';
    chunks.forEach(c => { if (typeof c === 'string') p.appendChild(sdTextNode(c)); else if (c.ten === 10 && sdPrefs.zim === 10) { const b = sdEl('b'); b.appendChild(sdTextNode(c.he)); p.appendChild(b); } });
    return p;
}
// Le Zimoun séfarade, dans l'ordre : l'officiant ouvre, l'assistance répond, l'officiant demande la permission, l'assistance bénit, l'officiant reprend.
function sdZimounSefarade() {
    const box = sdEl('div', 'sd-zimoun');
    box.appendChild(sdZimounControls(true));
    if (sdPrefs.zim === 1) return box;
    const a = sdPrefs.zimForm !== 'b';
    const ten = { ten: 10, he: ' אֱלֹהֵינוּ' };
    const who = sdZimounWho().map(k => sdZimounHe(k) + ', ').join('');      // « בִּרְשׁוּת הָרַב, בִּרְשׁוּת הַכֹּהֲנִים, … » dans l'ordre de préséance
    if (sdPrefs.zimWed) {       // le Zimoun d'un mariage : « chéhassim'ha bim'ono », le poème d'ouverture, et la suite des sept bénédictions
        const wl = (t) => { const e = sdEl('p', 'sd-origin', t); e.lang = UI_LANG; return e; };
        box.appendChild(sdRoleEl('lead'));
        box.appendChild(wl('Le meneur tient une coupe de vin (kos chel bérakha) dans la main droite. Poème d\'ouverture, dit ou chanté avant le Zimoun :'));
        box.appendChild(sdHeLine(['דְּוַי הָסֵר וְגַם חָרוֹן. וְאָז אִלֵּם בְּשִׁיר יָרוֹן. נְחֵנוּ בְּמַעְגְּלֵי צֶדֶק. שְׁעֵה בִּרְכַּת יְשׁוּרוּן.']));
        box.appendChild(sdRoleEl('lead'));
        box.appendChild(sdHeLine([a ? 'הַב לָן וְנִבְרִיךְ לְמַלְכָּא עִלָּאָה קַדִּישָׁא' : 'בִּרְשׁוּתְכֶם הַב לָן נְבָרֵךְ']));
        box.appendChild(sdRoleEl('resp'));
        box.appendChild(sdHeLine([a ? 'שָׁמַיִם' : 'נְבָרֵךְ']));
        box.appendChild(sdRoleEl('lead'));
        box.appendChild(sdHeLine(['בִּרְשׁוּת מַלְכָּא עִלָּאָה קַדִּישָׁא, ' + who + 'וּבִרְשׁוּת מָרָנָן וְרַבָּנָן וְרַבּוֹתַי, וּבִרְשׁוּת הֶחָתָן וְהַכַּלָּה, נְבָרֵךְ', ten, ' שֶׁהַשִּׂמְחָה בִּמְעוֹנוֹ שֶׁאָכַלְנוּ מִשֶּׁלּוֹ']));
        box.appendChild(sdRoleEl('resp'));
        box.appendChild(sdHeLine(['בָּרוּךְ', ten, ' שֶׁהַשִּׂמְחָה בִּמְעוֹנוֹ שֶׁאָכַלְנוּ מִשֶּׁלּוֹ וּבְטוּבוֹ חָיִינוּ']));
        box.appendChild(sdRoleEl('again'));
        box.appendChild(sdHeLine(['בָּרוּךְ', ten, ' שֶׁהַשִּׂמְחָה בִּמְעוֹנוֹ שֶׁאָכַלְנוּ מִשֶּׁלּוֹ וּבְטוּבוֹ חָיִינוּ']));
        box.appendChild(wl('Puis l\'officiant dit le Birkat haMazon à voix haute. Avec trois à neuf hommes, c\'est la même formule, sans « Élohénou ».'));
        const fold = sdEl('details', 'sd-about');
        fold.appendChild(sdEl('summary', '', 'Règles propres au mariage et aux Chéva Berakhot'));
        [['Les sept bénédictions', 'À la fin du Birkat haMazon, on récite les sept bénédictions nuptiales sur une coupe de vin, souvent distribuées entre des invités que l\'on veut honorer. La bénédiction sur le vin (Boré péri haguéfen) se dit avant ou à la fin, selon l\'usage ; puis le marié, la mariée et les convives boivent.'],
         ['Conditions', 'Pour dire les sept bénédictions complètes après le Zimoun : la présence d\'un minyan (dix hommes, dont le marié), celle des deux époux, et un repas pris chez le couple ou dans la salle de réception.'],
         ['Partir avant la fin', 'Tous les invités de la salle forment un seul groupe pour le Zimoun. Comme les mariages se prolongent tard, un invité qui doit partir avant le Birkat haMazon général peut faire un Zimoun à trois avec d\'autres personnes qui partent aussi, ou dire son Birkat haMazon seul en cas de nécessité.']].forEach(r => {
            const row = sdEl('p', 'sd-about-row');
            row.lang = UI_LANG;
            row.appendChild(sdEl('strong', '', sdT(r[0]) + '. '));
            row.appendChild(document.createTextNode(sdT(r[1])));
            fold.appendChild(row);
        });
        box.appendChild(fold);
        return box;
    }
    box.appendChild(sdRoleEl('lead'));
    box.appendChild(sdHeLine([a ? 'הַב לָן וְנִבְרִיךְ לְמַלְכָּא עִלָּאָה קַדִּישָׁא' : 'בִּרְשׁוּתְכֶם הַב לָן נְבָרֵךְ']));
    box.appendChild(sdRoleEl('resp'));
    box.appendChild(sdHeLine([a ? 'שָׁמַיִם' : 'נְבָרֵךְ']));
    box.appendChild(sdRoleEl('lead'));
    box.appendChild(sdHeLine(['בִּרְשׁוּת מַלְכָּא עִלָּאָה קַדִּישָׁא, ' + who + 'וּבִרְשׁוּת מָרָנָן וְרַבָּנָן וְרַבּוֹתַי, נְבָרֵךְ', ten, ' שֶׁאָכַלְנוּ מִשֶּׁלּוֹ']));
    if (!who) {
        const more = sdEl('p', 'sd-origin', 'Selon l\'assistance, cochez plus haut les personnes présentes : leur permission (« birchout… ») s\'ajoute alors ici.');
        more.lang = UI_LANG;
        box.appendChild(more);
    }
    box.appendChild(sdRoleEl('resp'));
    box.appendChild(sdHeLine(['בָּרוּךְ', ten, ' שֶׁאָכַלְנוּ מִשֶּׁלּוֹ וּבְטוּבוֹ חָיִינוּ']));
    box.appendChild(sdRoleEl('again'));
    box.appendChild(sdHeLine(['בָּרוּךְ', ten, ' שֶׁאָכַלְנוּ מִשֶּׁלּוֹ וּבְטוּבוֹ חָיִינוּ']));
    return box;
}

// Mé'en chaloch séfarade : les ajouts des jours particuliers (« בשבת » + texte, dans le même segment) deviennent des blocs « selon le jour », comme chez les Ashkénazes.
const SD_MC_DAYS = [
    { re: /^בשבת /, atoms: ['shabbat'], label: 'Chabbat' }, { re: /^בראש ?חודש /, atoms: ['rc'], label: 'Roch \'Hodech' },
    { re: /^בראש ?השנה /, atoms: ['roshHashana'], label: 'Roch Hachana' }, { re: /^בפסח /, atoms: ['pesach'], label: 'Pessah' },
    { re: /^בשבועות /, atoms: ['shavuot'], label: 'Chavouot' }, { re: /^בסוכות /, atoms: ['sukkot'], label: 'Souccot' },
    { re: /^בשמיני עצרת /, atoms: ['shemini'], label: 'Chémini Atséret' }
];

// La Havdala : les ajouts de la bénédiction finale (« Al haguéfen ») les jours de Roch 'Hodech et de 'Hol haMoed.
const SD_HAVDALA_DAYS = [
    { re: /^בראש.?חודש /, atoms: ['rc'], label: tx('Roch \'Hodech') }, { re: /^חוה.?מ פסח /, atoms: ['pesach'], label: tx('\'Hol haMoed Pessah') },
    { re: /^חוה.?מ סוכות /, atoms: ['sukkot'], label: tx('\'Hol haMoed Souccot') }
];
// La Havdala qui concerne ce moment : { kind (SiddurCore.havdalaKind), ctx (le jour où l'on boit) }, ou null. Le soir même, après la sortie des étoiles ;
// pendant le Chabbat ou la fête, celle qui se dira à sa sortie.
function sdHavdalaNow() {
    const day = sdDayCtx;
    if (!day) return null;
    const at = fixed => SiddurCore.contextFor(fixed, day.israel, { jerusalem: day.jerusalem });
    if (sdCivilFixed() === day.fixed - 1) {
        const kind = SiddurCore.havdalaKind(day, at(day.fixed - 1));
        if (kind) return { kind: kind, ctx: day };
    }
    if (day.flags.shabbat || day.flags.yomTov) {
        const next = at(day.fixed + 1);
        const kind = SiddurCore.havdalaKind(next, day);
        if (kind && kind !== 'kiddouch' && kind !== 'ner') return { kind: kind, ctx: next };
    }
    return null;
}
// Ce qui ne se dit pas à cette Havdala (la sortie de Chabbat ordinaire, ou un autre moment : tout le texte).
const SD_HAVDALA_SHORT = {
    yomtov: { besamim: true, ner: true, note: tx('Sortie de fête : le vin et la séparation seulement, sans aromates ni flamme.') },
    av: { besamim: true, ner: true, note: tx('Après le 9 Av : le vin et la séparation seulement, sans aromates ni flamme.') },
    kippour: { besamim: true, note: tx('Sortie de Kippour : pas d\'aromates, même un Chabbat. La flamme doit avoir été allumée avant Kippour, ou à partir d\'une telle flamme.') }
};
function sdHavdalaShort() {
    const h = sdHavdalaNow();
    return (h && SD_HAVDALA_SHORT[h.kind]) || null;
}
// Le Kiddouch des soirs de fête (regalim-kiddouch, scripts/build_kiddouch_regalim.js) : le soir qu'il concerne, ce soir ou le prochain soir de fête.
function sdKiddouchNight() {
    const day = sdDayCtx;
    if (!day) return null;
    const from = sdCivilFixed() === day.fixed ? day.fixed + 1 : day.fixed;      // avant la nuit : le soir qui vient
    for (let fixed = from; fixed < from + 400; fixed++) {
        const c = SiddurCore.contextFor(fixed, day.israel, { jerusalem: day.jerusalem });
        if (SiddurCore.yomTovFestival(c)) return c;
    }
    return null;
}
// Quand se dit chaque passage (`when` du fichier) : son nom quand il est replié, et la condition.
const SD_KIDDOUCH_WHEN = {
    shabbat: [tx('Le Chabbat'), c => c.flags.shabbat],
    weekday: [tx('En semaine'), c => !c.flags.shabbat],
    pesach: [tx('Pessah'), c => c.flags.pesach],
    shavuot: [tx('Chavouot'), c => c.flags.shavuot],
    sukkot: [tx('Souccot'), c => c.flags.sukkot],
    shemini: [tx('Chémini Atséret'), c => c.flags.shemini],
    motsch: [tx('À la sortie de Chabbat'), c => HebrewCalendarCore.weekdayOf(c.fixed) === 0],
    zman: [tx('Chéhé\'héyanou'), c => !(c.flags.pesach && c.hebrew.day >= 21)]      // pas les derniers soirs de Pessah (490, 7)
};
// Le jour qui compte pour ces ajouts : celui où l'on boit, donc le dimanche hébraïque (samedi soir compris), et non le Chabbat qui finit (sdCtx).
function sdHavdalaDay() {
    const h = sdHavdalaNow();
    if (h) return h.ctx;
    if (sdDayCtx && sdDayCtx.weekday === 0) return sdDayCtx;
    return SiddurCore.contextFor(sdShabbatContext(sdCtx).fixed + 1, sdCtx.israel, { jerusalem: sdCtx.jerusalem });
}
// Les trois mots de la bénédiction des aromates : on ne dit que celui qui correspond à ce que l'on sent. **À relire par un rav.**
const SD_BESAMIM = [
    ['עֲצֵי', tx('Arbres et arbustes'), tx('clous de girofle, cannelle, romarin, jasmin, rose, basilic')],
    ['עִשְׂבֵּי', tx('Plantes et herbes'), tx('menthe, géranium')],
    ['מִינֵי', tx('Ni l\'un ni l\'autre, ou en cas de doute'), tx('musc, rue, parfum en flacon')]
];
function sdBesamimGuide() {
    const box = sdEl('div', 'sd-besamim');
    box.lang = UI_LANG;
    box.appendChild(sdEl('p', 'sd-besamim-head', tx('On dit un seul des trois mots, puis on respire la senteur :')));
    SD_BESAMIM.forEach(([he, name, ex]) => {
        const row = sdEl('p', 'sd-besamim-row');
        const w = sdEl('span', 'sd-besamim-he');
        w.lang = 'he'; w.dir = 'rtl';
        w.appendChild(sdTextNode(he));
        const txt = sdEl('span', '');
        txt.appendChild(sdEl('strong', '', name));
        txt.appendChild(document.createTextNode(' · ' + ex));
        row.append(w, txt);
        box.appendChild(row);
    });
    return box;
}
// Ce que certains disent avant et après la Havdala, comme dans le siddour séfarade : des sections du livre, repliées dans la page de la Havdala (lue seule ;
// « Tout lire d'un trait » a déjà ces sections à la suite). `at` : avant la première consigne de la Havdala, ou à la fin.
const SD_HAVDALA_EXTRAS = [
    { at: 'before', label: tx('Avant la Havdala, certains disent'), ids: ['chabbat-avant-havdala@2-'] },
    { at: 'after', label: tx('Après la Havdala, certains ajoutent'), ids: ['chabbat-veyiten-lekha@2-6'], end: tx('Puis certains disent Péti\'hat Eliyahou.') },
    { at: 'after', label: tx('Cantiques du samedi soir'), ids: ['zem-hamavdil', 'zem-amar-adonai-leyaakov'] }
];
function sdHavdalaExtras() {
    return sdView.ids.length === 1 && sdView.ids[0] === 'chabbat-havdala' && sdRite() !== 'ashkenaze' && !sdHavdalaShort() ? SD_HAVDALA_EXTRAS : [];      // ces ajouts sont ceux du samedi soir
}
function sdLoadFull(id) { return Promise.all([sdLoadSection(id), sdLoadFr(id)]).then(r => { r[0].fr_t = r[1]; return r[0]; }); }
// `parts` : pour chaque bloc, ses sections chargées (null si elles manquent : la Havdala s'affiche quand même).
function sdAddHavdalaExtras(box, extras, parts) {
    let title = box.querySelector('h4.sd-title, .sd-big');
    while (title && title.parentElement !== box) title = title.parentElement;
    extras.forEach((x, k) => {
        if (!parts[k]) return;
        const fold = sdEl('details', 'sd-fold sd-havdala-extra');
        const sum = sdEl('summary');
        sum.appendChild(sdEl('span', 'sd-fold-lab', x.label));
        const he = sdEl('span', 'sd-fold-he');
        he.lang = 'he'; he.dir = 'rtl';
        he.appendChild(sdTextNode(sdFirstWords(SiddurCore.plain(SiddurCore.parse(parts[k][0].segments[0])))));
        sum.appendChild(he);
        fold.appendChild(sum);
        parts[k].forEach(section => {
            const sec = sdRenderSection(section);
            sdFoldRubrics(sec, section.id);
            sdVowelTitles(sec);
            sec.className = 'sd-havdala-part';       // pas une section de la page : la barre du haut garde « Havdala »
            sec.removeAttribute('id');
            fold.appendChild(sec);
        });
        if (x.end) { const end = sdEl('p', 'sd-var-note', x.end); end.lang = UI_LANG; fold.appendChild(end); }
        if (x.at === 'before' && title) title.after(fold); else box.appendChild(fold);
    });
}

// Le bandeau d'une section (voir SD_BANNERS).
// Le bouton de la boussole du Kotel, sous le titre de la Amida. La boussole s'ouvre en plein écran ; « retour » ramène à la prière, à la même place.
function sdKotelPill() {
    const b = sdEl('button', 'sd-kotel-pill');
    b.type = 'button';
    b.id = 'sd-kotel-pill';
    b.setAttribute('aria-label', tx('Direction du Kotel : la boussole'));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
    b.appendChild(sdEl('span', '', 'Direction de Jérusalem'));
    b.onclick = () => openTool('kotel', 'screen-tool-siddur');
    return b;
}
function sdBannerEl(b) {
    const box = sdEl('header', 'sd-banner');
    box.appendChild(sdEl('p', 'sd-banner-fr', b.fr));
    if (b.sub) box.appendChild(sdEl('p', 'sd-banner-sub', b.sub));
    const he = sdEl('h4', 'sd-title');
    he.lang = 'he'; he.dir = 'rtl';
    he.appendChild(sdTextNode(b.he));
    box.appendChild(he);
    if (b.intro) { const p = sdEl('p', 'sd-banner-intro', b.intro); p.lang = UI_LANG; box.appendChild(p); }
    if (b.legend) {
        const g = sdEl('div', 'sd-vtab sd-vtab-fr');
        b.legend.forEach(c => { const h = sdEl('div', 'sd-vtab-head', c[0]); h.lang = UI_LANG; g.appendChild(h); });
        b.legend.forEach((c, n) => { const e = sdEl('div', 'sd-vtab-cell' + (n === 0 ? ' is-first' : ''), c[1]); e.lang = UI_LANG; g.appendChild(e); });
        box.appendChild(g);
    }
    return box;
}

// Mé'en chaloch : le tableau de trois lignes (céréales, vin, sept espèces). Chaque ligne est « consigne + texte » (séfarade : « אם אכל מזונות יאמר » puis
// le texte ; avec « של ארץ ישראל » au milieu, deux textes : hors d'Israël puis Terre d'Israël) ou « consigne— texte » (ashkénaze, avec ses variantes entre parenthèses).
function sdMcCells(tree) {
    const kids = tree.c.filter(k => !sdBlank(k));
    const smalls = kids.filter(k => k.t === 'tag' && k.n === 'small');
    if (smalls.length >= 4 && SiddurCore.plain(smalls[2]).replace(/\s+/g, ' ').trim() === 'של ארץ ישראל') return [smalls[1].c, smalls[3].c];
    if (smalls.length === 2 && kids.length === 2) return [smalls[1].c];                    // consigne + texte, chacun dans son <small>
    const rest = kids.slice(1);                                                           // la consigne vient en premier
    return [rest.map(k => k.t === 'text' ? { t: 'text', v: k.v.replace(/[—()]/g, ''), m: k.m } : k)];
}
function sdMcTable(trees) {
    const cols = trees.map(sdMcCells);
    const rows = Math.max.apply(null, cols.map(c => c.length));
    const box = sdEl('div', 'sd-vtab');
    box.dir = 'rtl';
    SD_MC_HEADS.forEach(h => { const e = sdEl('div', 'sd-vtab-head', h); e.lang = UI_LANG; e.dir = 'ltr'; box.appendChild(e); });
    for (let r = 0; r < rows; r++) {
        if (rows > 1) { const cap = sdEl('div', 'sd-vtab-cap', r === 0 ? 'Si la nourriture ne provient pas d\'Israël' : 'Si la nourriture provient d\'Israël'); cap.lang = UI_LANG; cap.dir = 'ltr'; box.appendChild(cap); }
        cols.forEach((c, n) => {
            const cell = sdEl('div', 'sd-vtab-cell' + (n === 0 ? ' is-first' : '')); cell.lang = 'he'; cell.dir = 'rtl';
            (c[r] || []).forEach(k => {
                const lab = k.t === 'tag' && k.n === 'small' ? SD_MC_LABELS[SiddurCore.plain(k).replace(/\s+/g, ' ').trim()] : null;
                if (lab) { const l = sdEl('span', 'sd-vtab-lab', lab); l.lang = UI_LANG; l.dir = 'ltr'; cell.appendChild(l); }
                else sdRenderNodes([k], cell, true);
            });
            box.appendChild(cell);
        });
    }
    return box;
}

// Les intertitres du texte (<h4 class="sd-title">) : leurs mots sont remplacés un à un par leur forme vocalisée, sans toucher à la mise en forme.
function sdVowelTitles(root) {
    root.querySelectorAll('h4.sd-title').forEach(h => {
        const full = h.textContent.replace(/\s+/g, ' ').trim();
        if (!full || SD_HAS_NIQQUD.test(full)) return;
        const v = sdTitleNiqqud(full);
        if (v === full) return;
        const words = v.split(' ');
        if (words.length !== full.split(' ').length) return;
        let n = 0;
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(tn => {
            const out = tn.data.replace(/\S+/g, () => words[n++] || '');
            sdOrigText.set(tn, out);
            tn.data = sdText(out);
        });
    });
}
// Partout où le psaume (Ps 67) est un segment à lui seul : Hodou, Minha, Omer, Birkat haMazon, Birkat haLévana, Tikoun Léa, Arvit de Chabbat (ashkénaze).
const SD_MENORA_PSALM = /^למנצח בנגינ/;
// Masquer / afficher toutes les images de ménora d'un coup, sans redessiner la lecture : la classe « menora-off » du contenu (sdSetFont) fait le reste.
function sdSetMenora(on) {
    sdPrefs.menora = on;
    sdSavePrefs();
    const content = sdContentEl();
    if (content) sdSetFont(content);
}
// La ménora en grand écran : deux doigts pour agrandir (jusqu'à 6 fois), un doigt pour déplacer, deux petits coups pour agrandir ou revenir ;
// à la souris, la molette et le glisser. L'image change de taille (et non d'échelle CSS) : le dessin reste net à tous les grossissements.
const SD_MENORA_MAX_ZOOM = 6;
function sdOpenMenoraFull(opener) {
    const box = sdEl('div', 'sd-menora-full');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', tx('Le psaume en forme de ménora, en grand écran'));
    const stage = sdEl('div', 'sd-menora-full-stage');
    const img = document.createElement('img');
    img.src = 'assets/images/menora-psaume.svg';
    img.alt = 'Le psaume « Lamnatséa\'h binguinot » écrit en forme de ménora';
    img.draggable = false;
    stage.appendChild(img);
    const close = sdEl('button', 'sd-menora-full-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', tx('Fermer le grand écran'));
    box.appendChild(stage);
    box.appendChild(close);

    let zoom = 1, x = 0, y = 0;          // grossissement, coin haut gauche de l'image dans la zone
    const draw = () => {
        const w = stage.clientWidth, h = stage.clientHeight;
        const side = Math.min(w, h) * zoom;   // l'image est carrée
        // Plus petite que la zone : centrée. Plus grande : on ne la fait pas sortir par un bord.
        x = side <= w ? (w - side) / 2 : Math.min(0, Math.max(w - side, x));
        y = side <= h ? (h - side) / 2 : Math.min(0, Math.max(h - side, y));
        img.style.width = img.style.height = side + 'px';
        img.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    };
    // Change le grossissement en gardant sous le doigt le point visé (cx, cy).
    const zoomAt = (next, cx, cy) => {
        next = Math.max(1, Math.min(SD_MENORA_MAX_ZOOM, next));
        const r = stage.getBoundingClientRect();
        const px = cx - r.left, py = cy - r.top;
        x = px - (px - x) * next / zoom;
        y = py - (py - y) * next / zoom;
        zoom = next;
        draw();
    };

    const pts = new Map();               // doigts posés : pointerId -> position
    let moved = false, lastTap = 0;
    const middle = () => {
        const [a, b] = [...pts.values()];
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };
    stage.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (!pts.size) moved = false;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* capture impossible : les gestes marchent quand même */ }
    });
    stage.addEventListener('pointermove', e => {
        const p = pts.get(e.pointerId);
        if (!p) return;
        const before = pts.size >= 2 ? middle() : null;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        p.x = e.clientX; p.y = e.clientY;
        if (Math.hypot(p.x - p.x0, p.y - p.y0) > 8) moved = true;
        if (before) {
            moved = true;
            const now = middle();
            x += now.x - before.x; y += now.y - before.y;
            zoomAt(zoom * now.d / before.d, now.x, now.y);
        } else {
            x += dx; y += dy;
            draw();
        }
    });
    const end = e => {
        if (!pts.delete(e.pointerId) || pts.size || moved || e.type !== 'pointerup') return;
        if (e.timeStamp - lastTap < 320) { zoomAt(zoom > 1 ? 1 : 2.5, e.clientX, e.clientY); lastTap = 0; }
        else lastTap = e.timeStamp;
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(zoom * Math.exp(-e.deltaY / 300), e.clientX, e.clientY); }, { passive: false });

    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); done(); } };
    const onResize = () => draw();
    const done = () => {
        document.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        box.remove();
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
    close.onclick = done;
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    document.body.appendChild(box);
    draw();
    close.focus({ preventScroll: true });
}
function sdMenoraFigure() {
    const wrap = document.createDocumentFragment();
    const fig = sdEl('figure', 'sd-figure sd-menora');
    const img = document.createElement('img');
    img.src = 'assets/images/menora-psaume.svg';
    img.loading = 'lazy';
    img.width = 700; img.height = 700;
    img.alt = 'Le psaume « Lamnatséa\'h binguinot » écrit en forme de ménora';
    fig.appendChild(img);
    const close = sdEl('button', 'sd-menora-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', tx('Masquer l\'image de la ménora'));
    close.title = tx('Masquer l\'image');
    close.onclick = () => sdSetMenora(false);
    fig.appendChild(close);
    const expand = sdEl('button', 'sd-menora-expand', '⤢');
    expand.type = 'button';
    expand.setAttribute('aria-label', tx('Afficher la ménora en grand écran'));
    expand.title = tx('Grand écran');
    expand.onclick = () => sdOpenMenoraFull(expand);
    img.onclick = () => sdOpenMenoraFull(expand);
    fig.appendChild(expand);
    wrap.appendChild(fig);
    const show = sdEl('button', 'sd-menora-btn', '🕎');
    show.type = 'button';
    show.setAttribute('aria-label', tx('Afficher le psaume en forme de ménora'));
    show.title = tx('Afficher l\'image de la ménora');
    show.onclick = () => sdSetMenora(true);
    wrap.appendChild(show);
    return wrap;
}
// Le verset du prénom (fin de l'Amida, juste avant le dernier « Yihyou leratzon ») : un verset qui commence et finit par la première et la dernière lettre du prénom.
// Liste : data/siddur/versets-prenoms.json (versets pour les prénoms, éd. Kehot). Un bouton à usage unique ouvre la liste ; le choix est gardé (sdPrefs.nameVerses),
// le bouton est alors remplacé par le ou les versets, avec un petit réglage discret pour en changer.
// Deux prénoms : un verset pour chacun, dans l'ordre des prénoms (Achré haIch, au nom du Rav Elyashiv ; Choul'han Yossef, au nom du Rav Ovadia Yossef),
// ou bien un seul verset, de la première lettre du premier à la dernière du second (avis rapporté par Torah-Box). Les deux usages sont proposés.
// Le choix se fait en écrivant les prénoms séparés par un espace ; ils sont gardés (sdPrefs.nameText) pour rouvrir la liste au même endroit.
let sdNameData = null;
function sdLoadNameVerses() {
    // Dans une autre langue : data/<langue>/siddur/versets-prenoms.json donne, par verset, sa traduction et l'écriture des prénoms cités en exemple.
    if (!sdNameData) sdNameData = Promise.all([sdFetchJson('data/siddur/versets-prenoms.json'), translationFetch('siddur/versets-prenoms.json')]).then(([data, other]) => {
        if (other) data.verses.forEach(v => { const tr = other.verses[v.id]; v.ref = translationRef(v.ref); if (tr) { v.fr = tr[0]; v.ex = tr[1]; } });
        return data;
    }).catch(e => { sdNameData = null; throw e; });
    return sdNameData;
}
const SD_FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
// Les lettres d'un prénom écrit en hébreu : sans voyelles ni signes, formes finales ramenées aux lettres ordinaires.
function sdHebLetters(str) {
    return String(str || '').replace(/[֑-ׇ]/g, '').replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, c => SD_FINALS[c]);
}
// Les prénoms écrits dans le champ, tels qu'écrits : un mot = un prénom (trois au plus).
function sdNameWords(str) {
    return String(str || '').split(/[\s\u05BE-]+/).filter(w => sdHebLetters(w)).slice(0, SD_MAX_NAMES);
}
// Les prénoms en « …יהו » (Yirmiyahou, Bénayahou…) se disent aussi avec un verset qui finit par ה ; un verset qui finit par « …הו » (« arommémenhou ») convient aussi aux prénoms en ה.
function sdNameVersesFor(verses, f, l, huEnd) {
    return verses.filter(v => v.f === f && (v.l === l || (huEnd && v.l === 'ה') || (l === 'ה' && v.l === 'ו' && sdHebLetters(v.he).slice(-2) === 'הו')));
}
function sdNameVerseBlock() {
    const wrap = sdEl('div', 'sd-nameverse');
    const showButton = () => {
        toolClear(wrap);
        const b = sdEl('button', 'sd-reading-btn', 'Le verset de mon prénom');
        b.type = 'button';
        b.setAttribute('aria-haspopup', 'dialog');
        b.onclick = () => sdOpenNameVerses();
        wrap.appendChild(b);
    };
    if (!sdPrefs.nameVerses.length) { showButton(); return wrap; }
    wrap.appendChild(sdEl('p', 'tool-small', t('tools.sd_loading')));
    sdLoadNameVerses().then(data => {
        const chosen = sdPrefs.nameVerses.map(id => data.verses.find(x => x.id === id)).filter(Boolean);
        if (!chosen.length) { sdPrefs.nameVerses = []; sdSavePrefs(); showButton(); return; }
        toolClear(wrap);
        const many = chosen.length > 1;
        const pairOf = (v) => { const pair = sdEl('span', 'sd-nv-pair', v.f + '…' + v.l); pair.lang = 'he'; return pair; };
        const head = sdEl('div', 'sd-nv-head');
        const lab = sdEl('span', 'sd-nv-lab', many ? 'Versets de mes prénoms' : 'Verset de mon prénom · ');
        if (!many) lab.appendChild(pairOf(chosen[0]));
        head.appendChild(lab);
        const cfg = sdEl('button', 'sd-nv-change');
        cfg.type = 'button';
        const changeLabel = tx(many ? 'Changer les versets de mes prénoms' : 'Changer le verset de mon prénom');
        cfg.setAttribute('aria-label', changeLabel);
        cfg.title = changeLabel;
        cfg.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/></svg>';   // icône fixe
        cfg.onclick = () => sdOpenNameVerses();
        head.appendChild(cfg);
        wrap.appendChild(head);
        chosen.forEach(v => {
            if (many) { const sub = sdEl('div', 'sd-nv-sub'); sub.appendChild(pairOf(v)); wrap.appendChild(sub); }
            const tree = SiddurCore.analyseSegment(v.he, { n: 1 });
            sdMarkNames(tree);
            const p = sdEl('p', 'sd-seg');
            p.lang = 'he'; p.dir = 'rtl';
            sdRenderNodes(tree.c, p);
            wrap.appendChild(p);
            if (sdPrefs.fr) { const fr = sdEl('p', 'sd-fr-seg', v.fr + ' (' + v.ref + ')'); fr.lang = UI_LANG; wrap.appendChild(fr); }
            if (v.note) { const n = sdEl('p', 'sd-var-note', v.note); n.lang = UI_LANG; wrap.appendChild(n); }
        });
    }).catch(() => { showButton(); });
    return wrap;
}
function sdOpenNameVerses() {
    sdSheet('Le verset de mon prénom', (body) => {
        body.appendChild(sdEl('p', 'tool-small', t('tools.sd_loading')));
        sdLoadNameVerses().then(data => {
            toolClear(body);
            body.appendChild(sdEl('p', 'sd-sheet-note', 'On dit ici un verset qui commence et finit par la première et la dernière lettre de son prénom. Écrivez votre prénom en hébreu, ou choisissez dans la liste.'));
            body.appendChild(sdEl('p', 'sd-sheet-note', 'Deux prénoms ? Écrivez-les tous les deux, séparés par un espace.'));
            const input = sdEl('input', 'sd-nv-input');
            input.type = 'text';
            input.lang = 'he'; input.dir = 'rtl';
            input.placeholder = tx('Mon prénom en hébreu (ex. אברהם)');
            input.setAttribute('aria-label', tx('Mon prénom en hébreu'));
            input.autocomplete = 'off'; input.autocapitalize = 'off'; input.spellcheck = false;
            input.value = sdPrefs.nameText;
            body.appendChild(input);
            const status = sdEl('p', 'sd-nv-status');
            status.setAttribute('aria-live', 'polite');
            body.appendChild(status);
            const list = sdEl('div', 'sd-nv-list');
            body.appendChild(list);
            const iso = (x) => '\u2068' + x + '\u2069';      // les lettres hébraïques restent dans l'ordre au milieu d'une phrase française
            const plural = (n) => tx(n > 1 ? '{n} versets' : '{n} verset', { n: n });
            let clear = null;
            const save = (ids) => {
                sdPrefs.nameVerses = ids;
                sdPrefs.nameText = input.value.trim().slice(0, 60);
                sdSavePrefs();
            };
            const done = () => { sdCloseSheet(true); sdRerender(); };
            const row = (v, pressed, onPick) => {
                const b = sdEl('button', 'sd-nv-row');
                b.type = 'button';
                b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
                const pair = sdEl('span', 'sd-nv-pair', v.f + '…' + v.l);
                pair.lang = 'he';
                b.appendChild(pair);
                const he = sdEl('span', 'sd-nv-he');
                he.lang = 'he'; he.dir = 'rtl';
                he.appendChild(sdTextNode(v.he));
                b.appendChild(he);
                const meta = sdEl('span', 'sd-nv-meta', v.ref + (v.alt ? ' · ' + tx('autre choix') : '') + (v.ex.length ? ' · ' + tx('ex. : {names}', { names: v.ex.join(', ') }) : ''));
                meta.lang = UI_LANG;
                b.appendChild(meta);
                b.onclick = () => onPick(b);
                return b;
            };
            // Les versets d'un prénom ; à défaut, ceux qui commencent par sa première lettre.
            const forName = (name) => {
                const f = name.charAt(0), l = name.charAt(name.length - 1);
                if (name.length === 1) {
                    const rows = data.verses.filter(v => v.f === f);
                    return { rows: rows, msg: tx('Versets qui commencent par {first} : {n}. Continuez à écrire pour les réduire à la dernière lettre.', { first: iso(f), n: rows.length }) };
                }
                let rows = sdNameVersesFor(data.verses, f, l, name.slice(-2) === 'הו');
                if (rows.length) return { rows: rows, msg: tx('Prénom en {letters} : {count}.', { letters: iso(f + '…' + l), count: plural(rows.length) }) };
                rows = data.verses.filter(v => v.f === f);
                return { rows: rows, msg: tx(rows.length ? 'Aucun verset de la liste ne va de {first} à {last} ; voici ceux qui commencent par {first}.' : 'Aucun verset de la liste ne va de {first} à {last}. Demandez à votre rabbin.', { first: iso(f), last: iso(l) }) };
            };
            // Un seul prénom (ou aucun) : le verset touché devient le verset du prénom, et la feuille se ferme.
            const drawOne = (written) => {
                const name = sdHebLetters(written);
                const found = name ? forName(name) : { rows: data.verses, msg: '' };
                status.textContent = found.msg;
                let cur = '';
                found.rows.forEach(v => {
                    if (!name && v.f !== cur) { cur = v.f; const h = sdEl('h4', 'sd-nv-letter', v.f); h.lang = 'he'; list.appendChild(h); }
                    list.appendChild(row(v, sdPrefs.nameVerses.includes(v.id), () => { save([v.id]); done(); }));
                });
            };
            // Plusieurs prénoms : un verset à choisir sous chaque prénom (la feuille se ferme quand tous sont choisis), ou un seul verset pour l'ensemble.
            const drawMany = (written) => {
                const names = written.map(sdHebLetters);
                const found = names.map(forName);
                // Ce qui est déjà choisi retrouve sa place sous son prénom.
                const left = sdPrefs.nameVerses.slice();
                const picks = found.map((x, i) => {
                    const at = left.length > 1 || sdPrefs.nameVerses.length > 1 ? left.findIndex(id => x.rows.some(v => v.id === id)) : -1;
                    return at < 0 ? '' : left.splice(at, 1)[0];
                });
                const groups = [];
                const progress = () => {
                    status.textContent = tx('Un verset pour chaque prénom : {done} sur {n} choisis.', { done: picks.filter(Boolean).length, n: names.length });
                };
                const heading = (label) => { const h = sdEl('h4', 'sd-nv-name'); h.textContent = label; list.appendChild(h); };
                found.forEach((x, i) => {
                    heading(tx('Pour {name}', { name: iso(written[i]) }));
                    list.appendChild(sdEl('p', 'sd-nv-status', x.msg));
                    const group = [];
                    groups.push(group);
                    x.rows.forEach(v => {
                        const b = row(v, picks[i] === v.id, () => {
                            picks[i] = v.id;
                            group.forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
                            save(picks.filter(Boolean));
                            if (picks.every(Boolean)) { done(); return; }
                            progress();
                            sdRerender();
                            if (clear) clear.hidden = false;
                            const next = list.querySelectorAll('.sd-nv-name')[picks.findIndex(p => !p)];
                            if (next) next.scrollIntoView({ block: 'start', behavior: 'smooth' });
                        });
                        group.push(b);
                        list.appendChild(b);
                    });
                });
                const f = names[0].charAt(0), last = names[names.length - 1], l = last.charAt(last.length - 1);
                const both = sdNameVersesFor(data.verses, f, l, last.slice(-2) === 'הו');
                if (both.length) {
                    heading(tx('Ou un seul verset pour tous : {letters}', { letters: iso(f + '…' + l) }));
                    both.forEach(v => list.appendChild(row(v, sdPrefs.nameVerses.length === 1 && sdPrefs.nameVerses[0] === v.id, () => { save([v.id]); done(); })));
                }
                progress();
            };
            const draw = () => {
                toolClear(list);
                const names = sdNameWords(input.value);
                if (names.length > 1) drawMany(names); else drawOne(names[0] || '');
            };
            input.oninput = draw;
            draw();
            clear = sdEl('button', 'sd-nv-clear', 'Ne plus afficher de verset');
            clear.type = 'button';
            clear.hidden = !sdPrefs.nameVerses.length;
            clear.onclick = () => { sdPrefs.nameVerses = []; sdSavePrefs(); done(); };
            body.appendChild(clear);
        }).catch(() => { toolClear(body); body.appendChild(sdEl('p', 'sd-info', 'La liste des versets n\'a pas pu être chargée.')); });
    });
}

// « Si tu as fait un mauvais rêve » : la prière de Ribono chel olam, repliée (« selon le cas » : l'application ne sait pas qui a rêvé), à la suite de Birkat Cohanim, avant Sim chalom.
function sdDreamBlock() {
    const D = SiddurCore.DREAM;
    return sdVarBlock([], D.label, D.he, host => {
        const note = sdEl('p', 'sd-var-note', D.intro);
        note.lang = UI_LANG;
        host.appendChild(note);
        const tree = SiddurCore.analyseSegment(D.he, { n: 1 });
        sdMarkNames(tree);
        const p = sdEl('p', 'sd-seg');
        p.lang = 'he'; p.dir = 'rtl';
        sdRenderNodes(tree.c, p);
        host.appendChild(p);
        if (sdPrefs.fr) {
            const fr = sdEl('p', 'sd-fr-seg', D.fr);
            fr.lang = UI_LANG;
            host.appendChild(fr);
        }
    }, 'fold-unknown');
}

function sdRenderSection(section) {
    sdCurSection = String(section.id).replace(/@.*$/, '');
    const box = sdEl('section', 'sd-section-box');
    box.id = 'sd-sec-' + section.id;
    const sefarade = sdRite() === 'sefarade';
    const morning = sefarade && SD_WEEKDAY_MARKS[section.id];
    const range = SiddurCore.parseRangeId(section.id);
    const shared = sefarade && SD_SHARED_SERVICE_MARKS[range.base];
    // Les bénédictions de la Méguila ont été relues pour le soir de Pourim.
    const eveningMegillah = section.id !== 'pourim-meguila' || sdView.ids.includes('arvit-chema');
    // Le Léchem yi’houd de Minha de semaine précède aussi l’Amida des fêtes dans ce lecteur.
    const weekdayQorbanot = section.id !== 'minha-qorbanot' || !sdView.ids.includes('regalim-amida');
    const direct = sefarade && eveningMegillah && SD_SERVICE_DIRECT_MARKS[range.base];
    const aligned = sefarade && sdAlignedServiceMarks(range.base, sdView.ids);
    const repeats = sefarade && SD_EXACT_SIDDUR_REPEAT_MARKS[range.base];
    const newDirect = sefarade && SD_MAGUEN_NEW_DIRECT_MARKS[range.base];
    const marks = repeats || newDirect || direct || aligned
        ? { ...repeats, ...morning, ...shared, ...newDirect, ...direct, ...aligned } : morning || shared;
    function markSegment(el, index, raw) {
        if (!marks) return;
        const original = range.from + index;
        if (original === 1 && !weekdayQorbanot) return;
        sdWeekdayMarks(el, original, marks[original], raw);
    }
    if (morning) box.dataset.weekdayReview = '';
    const banner = sdBannerFor(section.id);
    if (sdView.ids.length > 1 && !banner && !sdNoTab(section.id)) {
        const head = sdEl('h4', 'sd-sec-head');
        head.appendChild(sdEl('span', '', section.fr));
        const he = sdEl('span', 'sd-sec-head-he', section.he);
        he.lang = 'he'; he.dir = 'rtl';
        head.appendChild(he);
        box.appendChild(head);
    }
    if (section.about) box.appendChild(sdAboutCard(section.about));
    if (sdPrefs.alone && SiddurMinyanCore.isTorahReadingSection(section.id)) { const tn = sdEl('p', 'sd-alone-note', SiddurMinyanCore.TORAH_NOTE); tn.lang = UI_LANG; box.appendChild(tn); }
    // Les notes de halakha de la page dans ce rite (js/siddurHalakhaData.js, puis js/siddurHalakhaMore.js).
    if (typeof SiddurHalakhaMore !== 'undefined') SiddurHalakhaMore.all(section.id, sdRite()).forEach(h => box.appendChild(sdHalakhaCard(h)));
    // La mise des téfilines (les trois rites), profil « Homme » seulement : le guide pas à pas, les halakhot et le miroir (js/app/tefilin.js) ; le retour ramène ici.
    if (typeof openTefilinGuide === 'function' && typeof profileGender === 'function' && profileGender() === 'm' && typeof TefilinCore !== 'undefined' && TefilinCore.SIDDUR_SECTIONS.indexOf(section.id) >= 0) {
        const guide = sdEl('button', 'sd-tefilin-guide');
        guide.type = 'button';
        guide.id = 'sd-tefilin-guide';
        guide.appendChild(sdEl('span', 'sd-tefilin-guide-title', 'Comment mettre ses téfilines ?'));
        guide.appendChild(sdEl('span', 'sd-tefilin-guide-sub', 'Pas à pas, les halakhot et le miroir'));
        guide.onclick = () => openTefilinGuide('screen-tool-siddur');
        box.appendChild(guide);
    }
    // Profil femme : les lois de la prière des femmes, tout au début du siddour (Modé Ani).
    const womenAt = { sefarade: 'modeh-ani', ashkenaze: 'reveil-debut', habad: 'birkhot-hachahar' }[sdRite()];
    if (typeof SiddurHalakhaMore !== 'undefined' && section.id === womenAt && typeof profileGender === 'function' && profileGender() === 'f') box.appendChild(sdHalakhaCard(sdHalakhaWomen()));
    const counter = { n: 1 };
    // Le profil (homme / femme, js/app/first-profile.js) : la version du texte qui le concerne ; les indices restent ceux du livre.
    const gender = typeof profileGender === 'function' ? profileGender() : null;
    const prof = ProfileCore.adaptSection(section.segments, gender);
    const trimFrom = (sdView.trim || {})[section.id];
    if (Number.isInteger(trimFrom)) for (let k = trimFrom; k < section.segments.length; k++) prof.hidden.add(k);
    // À Hanouka, on ne dit pas « Berikh shmeh » avant la sortie du rouleau (règle du livre, Hanouka : Chaharit) : masqué (Roch 'Hodech et Hanouka). **À relire par un rav.**
    // Après le Hallel, Hanouka seul (sans Roch 'Hodech) : demi-Kaddich seulement (consigne du livre : « ובחנוכה אומר רק חצי קדיש ») ; on cache Titqabal, Yéhé chlama et Ossé chalom.
    if (sdCtx && sdCtx.flags.hanukkah && !sdPrefs.all && SiddurCore.parseRangeId(section.id).base === 'rh-hallel') {
        const halfKaddich = !sdCtx.flags.rc;
        section.segments.forEach((html, k) => {
            const b = SiddurCore.stripNiqqud(SiddurCore.plain(SiddurCore.parse(html))).replace(/\s+/g, ' ').trim();
            if (/^בריך שמה דמארי עלמא/.test(b) || (halfKaddich && /^(תתקבל צלותנא|יהא שלמא רבא|עושה שלום במרומיו)/.test(b))) prof.hidden.add(k);
        });
    }
    // Birkhot haChahar : la consigne « On enchaîne Elohaï nechama à Acher yatsar » n'a rien à faire dans la lecture ; on la masque (les indices du livre ne bougent pas).
    // Chaharit (séfarade) : « À Roch 'Hodech, on dit ici le Hallel… » est à la mauvaise place (le Hallel suit « Yehi ratson… chéyibané beit hamikdach ») et inutile : l'office
    // de Roch 'Hodech est composé d'avance, Hallel compris. On la masque (les indices du livre ne bougent pas).
    if (section.id === 'chacharit-amida' && sdRite() === 'sefarade') section.segments.forEach((html, k) => { if (/^\s*בראש חודש יש לומר כאן הלל/.test(SiddurCore.stripNiqqud(SiddurCore.plain(SiddurCore.parse(html))))) prof.hidden.add(k); });
    if (section.id === 'birkhot-hachahar') section.segments.forEach((html, k) => { if (/^\s*יסמוך ברכת אלהי נצור/.test(SiddurCore.stripNiqqud(SiddurCore.plain(SiddurCore.parse(html))))) prof.hidden.add(k); });
    const trees = prof.segments.map(html => SiddurCore.analyseSegment(html, counter));
    const amida = sdIsAmida(section.id);
    const chemaSection = /chema/.test(section.id);
    const bkList = sdBerakhotFor(section.id);           // les bénédictions à titrer (Amida, Birkat haMazon), ou null
    const bares = trees.map(sdBare);
    const tahan = SD_TAHANOUN_SECTION.test(section.id) && sdRite() === 'sefarade';
    // Un jeûne public : le Vidouï et les Sélihot se suivent ; « Je prie avec un minyan / seul » n'est proposé qu'une fois, en tête du premier.
    const tahanFirst = sdView.ids.find(id => SD_TAHANOUN_SECTION.test(id)) === section.id || sdView.ids.indexOf(section.id) < 0;
    const bhSection = /^birkat-hamazon/.test(section.id);
    const mcAt = {};
    if (/^al-hamihya/.test(section.id)) SiddurCore.mcTables(bares).forEach(tb => { mcAt[tb.from] = tb; });
    let bows = 0;
    let alenouBows = 0;
    let persoStarAt = -1;      // séfarade : le segment où l'astérisque de la prière personnelle est posé (le premier)
    if (amida && sdRite() === 'sefarade') trees.forEach((tr, k) => { if (persoStarAt < 0 && sdAddPersoStar(tr, bares[k])) persoStarAt = k; });
    const markTargum = sdPrefs.alone && sdRite() === 'sefarade' && /(^|-)ouva-letsion$/.test(sdCurSection);      // seul : les mots araméens du Targoum, estompés
    trees.forEach((tr, k) => { if (markTargum) SiddurMinyanCore.markAramaic(tr); if (amida) bows += sdAddBows(tr, bares[k]); alenouBows += sdAddAlenouBow(tr, bares[k]); sdMarkNames(tr); });
    if (bhSection) trees.forEach(tr => { sdApplyMinyan(tr, sdPrefs.zim === 10); sdSplitHarahaman(tr); });
    if (section.id === 'birkat-hamazon' && !(sdCtx && sdCtx.israel)) trees.forEach(sdApplyDiaspora);
    const groups = SiddurCore.groups(section.segments);
    const byHeader = {};
    groups.forEach(g => { byHeader[g.header] = g; });
    let omerAt = -1;
    if (section.id === 'omer' && sdCtx.omer > 0) omerAt = SiddurCore.omerSegment(section.segments, sdCtx.omer);
    if (section.id === 'omer' && sdCtx.omer > 0) box.appendChild(sdEl('p', 'sd-omer-note', t('tools.sd_omer_today', { n: sdCtx.omer })));
    if (alenouBows) {
        const lg = sdEl('p', 'sd-rub sd-bow-legend');
        lg.lang = UI_LANG;
        lg.appendChild(sdSpecialNode({ k: 'bow' }));
        lg.appendChild(document.createTextNode(sdT('À Alénou, on s\'incline à ce signe (« Va\'anahnou mishtahavim »), sans fléchir les genoux, après une courte pause à la fin de « lahével varik ». On se redresse à « lifnei Mélekh ».')));
        box.appendChild(lg);
    }
    // Les traductions servent toujours aux consignes ; sous chaque segment, seulement si on les a demandées.
    const frAll = section.fr_t || null;
    // Hallel (livre séfarade) : les deux premières phrases (la permission de l'officiant, la bénédiction) ne se disent qu'avec minyan ; au demi-Hallel (Roch 'Hodech,
    // 'Hol haMoed Pessah), la bénédiction se termine par « lir'ot » (lire) et non « ligmor » (terminer) le Hallel.
    const isHallel = /^(rh|hm)-hallel$/.test(section.id);
    const hallelBless = isHallel && /^בימים שגומרים בהם את ההלל אומר החזן/.test(bares[1] || '') && /^בימים שגומרים בהם את ההלל מברכים/.test(bares[3] || '') && /^ברוך אתה/.test(bares[4] || '');
    const halfHallel = hallelBless && !sdPrefs.all && sdCtx && sdCtx.flags.hallelFull === false;
    if (halfHallel) (function swap(n) { (n.c || []).forEach(k => { if (k.t === 'text') k.v = k.v.replace(/לִגְמֹר|לִגְמוֹר/, 'לִקְרוֹא'); else swap(k); }); })(trees[4]);
    const frenchOf = (i) => { const tr = frAll && frAll[i]; const r = tr && tr[0] === SiddurCore.fingerprint(section.segments[i]) ? ProfileCore.adaptFr(tr[1], gender) : null; 
        if (hallelBless && (i === 1 || i === 3) && !sdPrefs.all && sdCtx) {      // les deux consignes disent le jour : Hallel complet ou demi-Hallel
            const f = sdCtx.flags, kind = f.hallelFull ? 'Au Hallel complet' : (f.rc || f.chPesach) ? 'Au demi-Hallel' : null;
            if (kind) return tx(i === 1 ? '{hallel} (aujourd\'hui), l\'officiant dit :' : '{hallel} (aujourd\'hui), on bénit :', { hallel: sdT(kind) });
        }
        // Roch 'Hodech et Hanouka : le Kaddich Titqabal complet après le Hallel (le demi-Kaddich n'est que pour Hanouka seul) ; deux rouleaux, dont le second pour les Nessiim.
        const rcHan = !sdPrefs.all && sdCtx && sdCtx.flags.hanukkah && sdCtx.flags.rc;
        if (r && rcHan && /^On sort un rouleau de la Torah et l'on lit pour quatre appelés/.test(r)) return 'On sort deux rouleaux de la Torah. Trois appelés lisent le passage des sacrifices quotidiens et de Moussaf de Roch \'Hodech ; le quatrième lit dans le second rouleau les offrandes des Nessiim du jour :';
        if (r && rcHan && /^On remet le rouleau de la Torah à sa place/.test(r)) return r.replace('le rouleau de la Torah à sa place', 'les rouleaux de la Torah à leur place');
        // À Hanouka, pas de « Berikh shmeh » (règle du livre) : l'arche s'ouvre sans lui.
        if (r && !sdPrefs.all && sdCtx && sdCtx.flags.hanukkah && /^On ouvre l'arche sainte et on dit\s:/.test(r)) return 'On ouvre l\'arche sainte (sans « Berikh shmeh » à Hanouka) :';
        if (r && !sdPrefs.all && sdCtx && (!sdCtx.flags.hanukkah || sdCtx.flags.rc) && /à Hanouka il ne dit que le demi-Kaddich/.test(r)) return r.replace(/\s;\sà Hanouka il ne dit que le demi-Kaddich/, '');      // Hanouka n'est pas aujourd'hui, ou Roch 'Hodech y tombe : Titqabal complet
        if (r && !sdPrefs.all && sdCtx && !sdCtx.flags.tishaBav && /Selon l'usage de Jérusalem, à Arvit du 9 Av/.test(r)) return SiddurCore.frWithoutNahem(r);      // « Na'hem » (9 Av) : pas aujourd'hui
        return r && halfHallel && i === 4 ? r.replace('terminer le Hallel', 'lire le Hallel') : r; };
    // Dans une autre langue : la traduction du segment. Un texte français changé selon le jour ou le profil (ci-dessus, ProfileCore.adaptFr) est cherché parmi les phrases ;
    // les quelques segments où seule une partie change sont adaptés de la même façon dans la traduction (sdAdaptTr).
    const frOf = (i) => {
        const r = frenchOf(i);
        if (UI_LANG === LanguageCore.BASE || !r) return r;
        const tr = frAll && frAll[i];
        const out = tr && tr[2] ? sdAdaptTr(tr[1], r, tr[2], gender) : sdT(r);
        sdFrenchOf.set(out, r);
        return out;
    };
    if (sdPrefs.fr && !frAll) box.appendChild(sdEl('p', 'sd-fr-missing', t('tools.sd_fr_missing')));
    // Un segment du Kaddich (de « Yitgadal » à « Ossé chalom ») : même présentation partout.
    const inKaddich = (i) => { for (let j = i; j >= 0 && i - j < 6; j--) if (SD_KADDICH_START.test(bares[j])) return sdKaddichEnd(bares, j, byHeader) >= i; return false; };
    const seg0 = (i) => {
        const role = /^birkat-hamazon/.test(section.id) ? SiddurCore.zimounRole(bares[i]) : null;
        if (role) { const r = sdEl('p', 'sd-role is-' + role, SD_ROLES[role]); r.lang = UI_LANG; return r; }
        const kad = inKaddich(i);
        const fr = kad ? sdKaddichFr(frOf(i)) : frOf(i);
        const modim = /^מודים דרבנן/.test(bares[i]) && trees[i].c.length && /הקהל אומרים/.test(bares[i]);
        let el = sdRenderSegment(kad ? sdKaddichTree(trees[i]) : modim ? sdModimTree(trees[i]) : trees[i], i, fr);
        if (amida && sdPrefs.jx && /^(אדני שפתי|ברוך אתה .*אלהינו ואלהי אבותינו)/.test(bares[i])) {
            if (el.matches('.sd-seg')) { const holder = sdEl('div', 'sd-segbox'); holder.appendChild(el); el = holder; }
            // sdJuxta passé tel quel à forEach recevrait l'index (1, 2…) comme « big » : la conclusion (« מלך עוזר… ») passerait sur une seule ligne trop large pour l'écran
            Array.prototype.slice.call(el.querySelectorAll('.sd-seg')).forEach(q => sdJuxta(q, false));
        }
        // Le Chéma : le verset « Chéma Israël » en grand et en gras, et le premier paragraphe (Vé'ahavta), chaque mot sur sa traduction.
        if (chemaSection && sdPrefs.jx && /^(שמע ישראל יהוה אלהינו יהוה אחד|ואהבת את יהוה אלהיך)/.test(bares[i])) {
            const verse = /^שמע ישראל/.test(bares[i]);
            if (el.matches('.sd-seg')) { const holder = sdEl('div', 'sd-segbox'); holder.appendChild(el); el = holder; }
            Array.prototype.slice.call(el.querySelectorAll('.sd-seg')).forEach(q => sdJuxta(q, verse));
            if (!verse) Array.prototype.forEach.call(el.querySelectorAll('.sd-jx'), q => q.classList.add('sd-jx-para'));      // le paragraphe est séparé des deux lignes essentielles qui le précèdent
        }
        markSegment(el, i, section.segments[i]);
        if (amida && i === 0 && el.matches && el.matches('h4.sd-title')) {      // le titre de la Amida : le bouton de la boussole juste dessous (c'est là qu'on a besoin de savoir où se tourner)
            const wrap = document.createDocumentFragment();
            wrap.appendChild(el);
            wrap.appendChild(sdKotelPill());
            return wrap;
        }
        if (i === omerAt) el.classList.add('sd-omer-today');
        if (!sdPrefs.fr || !fr || el.classList.contains('sd-rub')) return el;
        // Un segment qui n'est qu'une variante repliée « pas aujourd'hui » (Pourim à Hanouka…) : sa traduction va dans le pli,
        // elle ne s'affiche qu'à l'ouverture ; un segment masqué (« masquer les passages pas aujourd'hui ») n'a pas de traduction.
        if (el.classList.contains('sd-segbox')) {
            const parts = Array.prototype.filter.call(el.children, c => !c.classList.contains('sd-var-note'));
            if (!parts.length) return el;
            if (parts.every(c => c.matches('details.sd-fold'))) {
                const frIn = sdEl('p', 'sd-fr-seg', fr);
                frIn.lang = UI_LANG;
                parts[parts.length - 1].appendChild(frIn);
                return el;
            }
        }
        const wrap = document.createDocumentFragment();
        wrap.appendChild(el);
        const frEl = sdEl('p', 'sd-fr-seg', fr);
        frEl.lang = UI_LANG;
        wrap.appendChild(frEl);
        return wrap;
    };
    // Souccot, les jours où l'on prend le loulav : sous les versets du Hallel où on l'agite, chaque mot avec sa direction (js/app/loulav.js).
    // Deux segments de suite avec le même verset (« Ana » répété) : une seule carte, après le second.
    const loulavCtx = sdDayCtx || sdCtx;
    const loulavDay = /(^|-)hallel$/.test(SiddurCore.parseRangeId(section.id).base) && !!loulavCtx && loulavCtx.flags.sukkot && !loulavCtx.flags.shabbat && typeof loulavSiddurCard === 'function';
    const loulavAt = i => (i < bares.length ? LoulavCore.versesIn(bares[i]) : []);
    const seg1 = (i) => {
        const r = seg0(i);
        if (!loulavDay || prof.hidden.has(i)) return r;
        const verses = loulavAt(i);
        if (!verses.length || verses.join() === loulavAt(i + 1).join()) return r;
        const wrap = document.createDocumentFragment();
        wrap.appendChild(r);
        wrap.appendChild(loulavSiddurCard(verses));
        return wrap;
    };
    // Le psaume « Lamnatséa'h binguinot », partout où il figure, est suivi de son image en forme de ménora (assets/images/menora-psaume.svg).
    const seg = (i) => {
        const r = seg1(i);
        if (!SD_MENORA_PSALM.test(bares[i]) || bares[i].length > 400) return r;
        if (r.nodeType === 11 && !r.childNodes.length) return r;      // le segment est masqué (« masquer les passages pas aujourd'hui »)
        const wrap = document.createDocumentFragment();
        wrap.appendChild(r);
        wrap.appendChild(sdMenoraFigure());
        return wrap;
    };
    // Amida : le nom de la bénédiction avant elle, la traduction de sa conclusion après le segment qui la contient.
    const seen = {};
    // La Qédoucha de la répétition : dans un bloc gris, de son titre jusqu'à la bénédiction suivante.
    let out = box;
    let open = null;
    let persoDone = false;     // la prière personnelle (Chéma Kolénou) : une seule fois
    let pendingEnd = null;     // « Fin de la quatrième bérakha » : après le segment qui la porte
    const flushEnd = () => { if (!pendingEnd) return; const p = sdEl('p', 'sd-hat', '(' + sdT(pendingEnd) + ')'); p.lang = UI_LANG; out.appendChild(p); pendingEnd = null; };
    const headFor = (from, to) => {
        if (!bkList) return;
        for (let k = from; k <= to; k++) {
            const b = sdBerakhaStart(bares[k], bkList);
            if (!b || seen[b.id]) continue;
            seen[b.id] = true;
            out = box;
            if (b.id === 'avot' && bows) {
                const lg = sdEl('p', 'sd-rub sd-bow-legend');
                lg.lang = UI_LANG;
                const ic = sdSpecialNode({ k: 'bow' });
                lg.appendChild(ic);
                lg.appendChild(document.createTextNode(sdT('On s\'incline au début et à la fin de la première bénédiction, et au début et à la fin de Modim, aux endroits marqués de ce signe ; pas pour les autres bénédictions. Façon de s\'incliner selon les Séfaradim : quand on dit « Baroukh », on se courbe sans fléchir les genoux ; quand on dit « Atta », on baisse la tête ; quand on prononce le Nom divin, on se redresse.')));
                out.appendChild(lg);
            }
            const h = sdEl('p', 'sd-bk');
            h.dataset.bk = b.id;
            h.appendChild(sdEl('span', 'sd-bk-fr', b.fr));
            const he = sdEl('span', 'sd-bk-he', b.he);
            he.lang = 'he'; he.dir = 'rtl';
            h.appendChild(he);
            out.appendChild(h);
            if (b.origin && !(k > 0 && SD_BH_SRC_NOTE.test(bares[k - 1]))) { const o = sdEl('p', 'sd-origin', b.origin); o.lang = UI_LANG; out.appendChild(o); }
            pendingEnd = b.endNote || null;
            open = b.hat ? b : null;
            return;
        }
    };
    const hatAfter = (from, to, deferIfNextGroup) => {
        if (!open || sdPrefs.fr) return;
        let hit = false;
        for (let k = from; k <= to; k++) if (/ברוך אתה/.test(bares[k]) && open.end.test(bares[k])) hit = true;
        if (!hit || deferIfNextGroup) return;
        const on = (atom) => SiddurCore.evaluate([atom], sdCtx) === 'on';
        const hat = open.hatAseret && on('aseret') ? open.hatAseret : open.hatTishaBav && on('tishaBav') ? open.hatTishaBav : open.hat;
        const p = sdEl('p', 'sd-hat', '[… ' + sdT(hat) + '.]');
        p.lang = UI_LANG;
        out.appendChild(p);
        open = null;
    };
    // Le psaume du jour : celui du jour (et ceux des jours particuliers) en bloc « Aujourd'hui », les autres repliés.
    const psalmDay = /chir-chel-yom/.test(section.id);
    let tahanCtrl = false;
    // Les jours sans Tahanoun (fêtes, Hanouka, Roch 'Hodech, jours de Lag Baomer…), et à Min'ha aussi la veille de ces jours (le vendredi…) : le Vidouï et le Tahanoun,
    // jusqu'au Kaddich qui suit, ne se disent pas. On ne les affiche pas ; le Kaddich et ce qui vient après restent. Les trois rites.
    const tahanOff = sdTahanounOff(section.id);
    const tahanEnd = tahanOff ? SiddurCore.tahanounEnd(bares) : -1;
    let dreamAt = amida ? SiddurCore.dreamAnchor(bares) : -1;      // Birkat Cohanim : la prière de celui qui a fait un mauvais rêve, avant Sim chalom
    let i = 0;
    // Le Chéma (séfarade) : la longue consigne d'intention est remplacée par un dépliant de halakha, à la même place.
    const chemaAt = sdRite() === 'sefarade' && typeof SiddurHalakhaData !== 'undefined' && /^(arvit-chema|chabbat-arvit-chema|chabbat-ch-chema|chacharit-chema)$/.test(section.id) ? bares.findIndex(b => /^יאמר הקריאת שמע באימה/.test(b)) : -1;
    const outline = SiddurOutline.of(section.id, section.segments), outlineAt = {};
    outline.forEach(p => { outlineAt[p.at] = p; });
    if (outline.length) sdOutlineOpen = { id: section.id, parts: [] };       // rempli à mesure que les titres sont posés
    const world = sefarade ? SiddurCore.worldFor(section.id, sdView.ids) : null;      // les quatre mondes (Cha'harit séfarade)
    const kiddouch = section.when ? sdKiddouchNight() : null;
    const viewCtx = sdCtx;
    if (kiddouch) sdCtx = kiddouch;          // les mots du Chabbat au milieu d'une phrase suivent le soir du Kiddouch
    while (i < trees.length) {
        // Le Kiddouch de fête : les passages du soir sont encadrés, ceux des autres soirs repliés (« pas aujourd'hui »).
        const when = kiddouch && SD_KIDDOUCH_WHEN[section.when[i]];
        if (when) {
            const from = i;
            while (i < trees.length && section.when[i] === section.when[from]) i++;
            const to = i;
            const on = !!when[1](kiddouch);
            const fill = host => { for (let k = from; k < to; k++) host.appendChild(seg(k)); };
            if (on && section.when[from] === 'zman') { fill(out); continue; }      // Chéhé'héyanou se dit presque toujours : pas d'encadré
            const block = sdVarBlock([], when[0], SiddurCore.plain([trees[from]]), fill, on ? 'on' : 'off');
            if (on && kiddouch.fixed - 1 !== sdCivilFixed()) block.querySelector('.sd-chip').textContent = sdT('Ce soir-là');   // lu à l'avance
            out.appendChild(block);
            continue;
        }
        if (i === chemaAt) { out.appendChild(sdHalakhaCard(SiddurHalakhaData.CHEMA)); i++; continue; }
        if (i < tahanEnd) { i++; continue; }             // Minha sans Tahanoun : pas de Vidouï ni de Tahanoun
        if (prof.hidden.has(i)) { i++; continue; }       // la version de l'autre profil
        const part = outlineAt[i];
        if (part) {
            const h = sdEl('h4', 'sd-sec-head sd-out-head');
            h.id = 'sd-out-' + part.at;
            const name = sdEl('span', '', part.fr);
            if (part.note) name.appendChild(sdEl('small', '', part.note));
            h.appendChild(name);
            out.appendChild(h);
            sdOutlineOpen.parts.push(part);
        }
        if (world && i === world.at) out.appendChild(sdWorldCard(world));
        if (i === dreamAt) { dreamAt = -1; out.appendChild(sdDreamBlock()); }
        if (i === 0 && banner) { box.appendChild(sdBannerEl(banner)); i++; continue; }
        if (tahan && !tahanCtrl && tahanFirst && !(section.id === 'minha-vidoui' && sdMinhaNoTahanoun(sdCtx))) { tahanCtrl = true; box.appendChild(sdTahanounControls()); }
        if (mcAt[i]) { out.appendChild(sdMcTable(trees.slice(i, mcAt[i].to + 1))); i = mcAt[i].to + 1; continue; }
        if (section.id === 'birkat-hamazon' && i === 4 && /^אם המסובים שלושה/.test(bares[4]) && /^ברוך אתה/.test(bares[15] || '')) { out.appendChild(sdZimounSefarade()); i = 15; continue; }
        if (bhSection && section.id !== 'birkat-hamazon' && /^שלושה שאכלו/.test(bares[i])) {
            if (section.id === 'birkat-hamazon-ashkenaze') out.appendChild(sdMayimHalakha());     // ce siddour n'a pas de consigne pour Mayim Aharonim : on place le dépliant avant le Zimoun
            out.appendChild(sdZimounControls(false));
            if (sdPrefs.zim === 1) {                       // sans Zimoun : on saute jusqu'à la première bénédiction (avec la note d'origine de la source, s'il y en a une)
                let j = bares.findIndex(b => SD_BH[0].start.test(b));
                if (j > i) { if (SD_BH_SRC_NOTE.test(bares[j - 1])) j--; i = j; continue; }
            }
        }
        // Sortie de fête, de Kippour ou du 9 Av : les bénédictions qu'on ne dit pas sont repliées (marquées « pas aujourd'hui »).
        const short = section.id === 'chabbat-havdala' ? sdHavdalaShort() : null;
        const skip = short && (short.besamim && /בורא (עצי|מיני)/.test(bares[i]) ? tx('Les aromates') : short.ner && /מאורי האש|בצפורניו/.test(bares[i]) ? tx('La flamme') : null);
        if (skip) {
            out.appendChild(sdVarBlock([], skip, SiddurCore.plain([trees[i]]), host => { host.appendChild(seg(i)); }, 'off'));
            i++;
            continue;
        }
        const havDay = section.id === 'chabbat-havdala' ? SD_HAVDALA_DAYS.find(d => d.re.test(bares[i])) : null;
        const mcDay = havDay || (section.id === 'al-hamihya' ? SD_MC_DAYS.find(d => d.re.test(bares[i])) : null);
        if (mcDay) {
            const inner = trees[i].c.filter(k => !sdBlank(k));
            const from = inner.length === 1 && inner[0].n === 'b' ? inner[0].c : trees[i].c;      // Havdala : tout le segment est en gras
            const smalls = from.filter(k => k.t === 'tag' && k.n === 'small').slice(1);
            out.appendChild(sdVarBlock(mcDay.atoms, mcDay.label, SiddurCore.plain(smalls), host => {
                const p = sdEl('p', 'sd-seg'); p.lang = 'he'; p.dir = 'rtl';
                smalls.forEach((sm, n) => { if (n) p.appendChild(document.createTextNode(' ')); sdRenderNodes(sm.c, p); });
                host.appendChild(p);
                if (havDay && sdPrefs.fr && frOf(i)) { const f = sdEl('p', 'sd-fr-seg', frOf(i).replace(/^[^:]*:\s*/, '')); f.lang = UI_LANG; host.appendChild(f); }
            }, havDay ? SiddurCore.evaluate(havDay.atoms, sdHavdalaDay()) : undefined));
            i++;
            continue;
        }
        if (out === box && (section.id === 'arvit-amida' || section.id === 'minha-vidoui') && sdRite() === 'sefarade' && /^הציבור אומרים כאן קדיש/.test(bares[i])) {
            const amp = sdMourningPsalmFor(section.id);       // maison en deuil : le psaume avant le Kaddich « Yéhé chlama »
            if (amp) out.appendChild(sdMourningBlock(amp));
        }
        if (sdPrefs.alone) {
            const an = SiddurMinyanCore.aloneNote(sdCurSection === 'chabbat-mi-ouva-letsion' ? sdCurSection : section.id, bares[i], { rite: sdRite(), kmn: sdPrefs.kmn !== false });
            if (an) out.appendChild(sdAloneNote(an));
        }
        if (amida && out === box && /^קדושה/.test(bares[i])) { out = sdMinyanBox('Qédoucha'); box.appendChild(out); }
        let ps = psalmDay && i + 1 < trees.length ? SiddurCore.dayPsalm(SiddurCore.plain(trees[i]), sdCtx) : null;
        const mp = ps && sdRite() === 'sefarade' ? sdMourningPsalmFor(section.id) : null;      // maison en deuil (avec minyan) : le psaume 49 ou le 16 remplace le psaume du jour
        if (ps) ps = SiddurMinyanCore.houseDayPsalmState(ps, bares[i], mp);
        if (ps) {
            const fr = frOf(i);
            const label = fr ? fr.split(/\s*:/)[0].replace(/,?\s*(on dit|one says)$/, '').trim() : SiddurCore.plain(trees[i]).trim();
            const h = i;
            // « היום יום רביעי בשבת קודש… » se récite : on le garde en hébreu, comme texte de prière ; le reste de l'en-tête est le nom du bloc.
            const head = SiddurCore.plain(trees[h]).replace(/\s+/g, ' ').trim();
            const at = sdWordAt(head, 'היום', false);
            out.appendChild(sdVarBlock([], label, SiddurCore.plain(trees[h + 1]), host => {
                if (at >= 0) {
                    // À Hanouka, on dit le jour de la semaine sans « le psaume que les Lévites disaient… » (règle du livre, Hanouka : Chaharit). **À relire par un rav.**
                    const dayHead = sdCtx && sdCtx.flags.hanukkah && !sdPrefs.all ? head.replace(/,?\s*השיר שהיו הלוים אומרים על הדוכן/, '') : head;
                    const intro = sdVowelDayIntro(dayHead.slice(at));
                    const p = sdEl('p', 'sd-seg');
                    p.lang = 'he'; p.dir = 'rtl';
                    p.appendChild(sdTextNode(intro));
                    markSegment(p, h, intro);
                    host.appendChild(p);
                }
                host.appendChild(seg(h + 1));
            }, ps === 'unknown' ? 'fold-unknown' : ps));
            if (mp === 16 && SiddurMinyanCore.MOURNING_HEADER.test(bares[h])) out.appendChild(sdMourningBlock(16));
            i += 2;
            continue;
        }
        // Variante enveloppée (9 Av : « Na'hem ») : un bloc, avec sa conclusion propre (« … מְנַחֵם צִיּוֹן ») ; ce jour-là, la conclusion
        // ordinaire (« … בּוֹנֵה יְרוּשָׁלָיִם ») est repliée.
        const selfB = sdSelfBlock(trees[i]);
        if (selfB) {
            const to = i + 1 < trees.length && /^ברוך אתה .*מנחם ציון/.test(bares[i + 1]) ? i + 1 : i;
            const from = i;
            headFor(i, i);
            const bodyText = SiddurCore.plain(selfB.body);
            out.appendChild(sdVarBlock(selfB.m.atoms, '', bodyText, host => {
                const p = sdEl('p', 'sd-seg'); p.lang = 'he'; p.dir = 'rtl';
                selfB.body.forEach(b => { if (b.t === 'tag' && b.n === 'small') sdRenderNodes(b.c, p); else sdRenderNodes([b], p, true); });
                markSegment(p, from, section.segments[from]);
                host.appendChild(p);
                for (let k = from + 1; k <= to; k++) host.appendChild(seg(k));
            }));
            if (to > from && to + 1 < trees.length && /^ברוך אתה .*בונה ירושלים/.test(bares[to + 1]) && SiddurCore.evaluate(selfB.m.atoms, sdCtx) === 'on') {
                const k = to + 1;
                out.appendChild(sdVarBlock([], 'Conclusion des autres jours', SiddurCore.plain(trees[k]), host => host.appendChild(seg(k)), 'off'));
                i = k + 1;
                continue;
            }
            i = to + 1;
            continue;
        }
        if (hallelBless && i === 1) {
            const hb = sdMinyanBox(SiddurMinyanCore.HALLEL_OPEN, sdHallelKind());
            for (let k = 1; k <= 4; k++) hb.appendChild(seg(k));
            out.appendChild(hb);
            i = 5;
            continue;
        }
        const mr = out === box ? sdMinyanRange(bares, i) : null;
        if (mr) {
            const fill = host => { const mb = sdMinyanBox(mr.name); for (let k = mr.from; k <= mr.to; k++) mb.appendChild(seg(k)); host.appendChild(mb); };
            if (mr.atoms) out.appendChild(sdVarBlock(mr.atoms, mr.label, SiddurCore.plain(trees.slice(mr.from, mr.to + 1)), fill));
            else fill(out);
            i = mr.to + 1;
            continue;
        }
        if (tahan && out === box) {
            if (/^אל ארך אפים אתה ובעל הרחמים/.test(bares[i]) && !(section.id === 'minha-vidoui' && sdMinhaNoTahanoun(sdCtx))) out.appendChild(sdTahanounHalakha());
            const tm = sdTahanounMinyan(bares, i);
            if (tm) { sdAppendSegs(out, i, tm.to, bares, byHeader, seg, true); i = tm.to + 1; continue; }
        }
        let kEnd = !byHeader[i] && out === box ? sdKaddichEnd(bares, i, byHeader) : -1;
        for (let k = i + 1; k <= kEnd; k++) if (prof.hidden.has(k)) { kEnd = k - 1; break; }       // la fin du Kaddich masquée (demi-Kaddich à Hanouka) n'entre pas dans le bloc
        if (kEnd >= 0) { const kb = sdMinyanBox('Kaddich'); for (let k = i; k <= kEnd; k++) kb.appendChild(seg(k)); out.appendChild(kb); i = kEnd + 1; continue; }
        const mt = sdMonThuBlock(section.id, bares, i);
        if (mt) {
            mt.pre.forEach(p => out.appendChild(sdVarBlock([], p.label, SiddurCore.plain(trees.slice(p.from, p.to + 1)), host => sdAppendSegs(host, p.from, p.to, bares, byHeader, seg, tahan), p.state)));
            out.appendChild(sdVarBlock([], mt.label, SiddurCore.plain(trees.slice(mt.from, mt.to + 1)), host => {
                if (mt.intro) { const note = sdEl('p', 'sd-var-note', mt.intro); note.lang = UI_LANG; host.appendChild(note); }
                sdAppendSegs(host, mt.from, mt.to, bares, byHeader, seg, tahan);
            }, mt.state));
            i = mt.to + 1;
            continue;
        }
        // Minha : « Celui qui veut jeûner à titre individuel le lendemain… » (la consigne puis la formule) : « selon le cas » (l'application ne sait pas
        // si l'on jeûne demain), donc replié. La note sur le verset du prénom, elle, reste permanente : elle sort du bloc.
        if (out === box && !byHeader[i] && /^הרוצה להתענות תענית יחיד/.test(bares[i])) {
            let kF = i;
            while (kF + 1 < trees.length && !byHeader[kF + 1] && !/^(יהיו לרצון|נוהגים לומר כאן פסוק)/.test(bares[kF + 1])) kF++;
            out.appendChild(sdVarBlock([], 'Jeûne individuel demain', SiddurCore.plain(trees.slice(i + 1, kF + 1)), host => sdAppendSegs(host, i, kF, bares, byHeader, seg), 'fold-unknown'));
            i = kF + 1;
            continue;
        }
        // Birkat haMazon : les trois ajouts d'oubli (« Agrée-nous », « Yaalé véyavo », les deux) ne servent qu'en cas d'oubli : repliés, « pas aujourd'hui ».
        const forgot = section.id === 'birkat-hamazon' && i + 1 < trees.length && !byHeader[i] && /^אם (בשבת )?שכח/.test(bares[i]) && !/^אם/.test(bares[i + 1]) ? SD_BH_FORGOT.find(f => f.re.test(bares[i])) : null;
        if (forgot) {
            out.appendChild(sdVarBlock([], forgot.label, SiddurCore.plain(trees[i + 1]), host => sdAppendSegs(host, i, i + 1, bares, byHeader, seg), 'off'));
            i += 2;
            continue;
        }
        // Chéma du coucher (séfarade) : « Hachkivénou » a un texte pour les nuits de semaine et un autre pour les nuits de Chabbat et de Yom Tov ; celui qui n'est pas de cette nuit est replié « pas aujourd'hui ».
        const hashk = section.id === 'chema-coucher' && !byHeader[i] ? SiddurCore.splitHashkivenu(trees[i], frOf(i)) : null;
        if (hashk) {
            const night = sdBedtimeContext();
            const festive = !!(night && (night.flags.shabbat || night.flags.yomTov));
            const part = (tr, f) => host => {
                host.appendChild(sdRenderSegment(tr, i, f));
                if (!sdPrefs.fr || !f) return;
                const frEl = sdEl('p', 'sd-fr-seg', f);
                frEl.lang = UI_LANG;
                host.appendChild(frEl);
            };
            if (festive) out.appendChild(sdVarBlock([], 'Nuits de semaine', SiddurCore.plain(hashk.week.c.slice(1)), part(hashk.week, hashk.frWeek), 'off'));
            else part(hashk.week, hashk.frWeek)(out);
            out.appendChild(sdVarBlock([], 'Chabbat et Yom Tov', hashk.shabbatText, part(hashk.shabbat, hashk.frShabbat), festive ? 'on' : 'off'));
            hatAfter(i, i); flushEnd();
            i++; continue;
        }
        // Chéma du coucher (séfarade) : « Ana bekoa’h » fini, on répète trois fois le verset de la nuit, avant « Baroukh Chem » ; la liste des sept versets ne dit pas lequel est celui de ce soir.
        if (section.id === 'chema-coucher' && i >= 7 && SiddurCore.nightVerse(trees[i - 1]) && !SiddurCore.nightVerse(trees[i])) out.appendChild(sdNightVerseBlock(trees.slice(i - 7, i)));
        // Sortie du rouleau de la Torah : « Atah horeta » commence par deux versets que l'on saute un jour de fête qui n'est pas Chabbat (la consigne du livre est au segment précédent ; c'est le JOUR
        // d'aujourd'hui qui compte, sdDayCtx, non les variantes du Chabbat que montrent les textes de Chabbat, sdCtx) :
        // ils sont repliés « pas aujourd'hui », le reste du segment s'affiche comme d'habitude.
        const ata = section.id === 'chabbat-ch-tora' && !byHeader[i] && sdDayCtx && sdDayCtx.flags.yomTov && !sdDayCtx.flags.shabbat ? SiddurCore.splitAtaHoreta(trees[i], frOf(i)) : null;
        if (ata) {
            const part = (tr, f) => {
                const el = sdRenderSegment(tr, i, f);
                if (!sdPrefs.fr || !f || el.classList.contains('sd-rub')) return el;
                const wrap = document.createDocumentFragment();
                wrap.appendChild(el);
                const frEl = sdEl('p', 'sd-fr-seg', f);
                frEl.lang = UI_LANG;
                wrap.appendChild(frEl);
                return wrap;
            };
            out.appendChild(sdVarBlock([], 'Deux premiers versets d\'« Atah horeta »', SiddurCore.plain(ata.first), host => host.appendChild(part(ata.first, ata.fr1)), 'off'));
            out.appendChild(part(ata.second, ata.fr2));
            hatAfter(i, i); flushEnd();
            i++; continue;
        }
        // Arvit de Yom Tov : « Véchamrou bné Israël » ne se dit qu'en Chabbat (consigne du livre, regalim-mizmor-chemini) : replié « pas aujourd'hui » un jour de fête qui n'est pas Chabbat.
        if (section.id === 'chabbat-arvit-chema' && !byHeader[i] && /^ושמרו בני ישראל/.test(bares[i]) && sdDayCtx && sdDayCtx.flags.yomTov && !sdDayCtx.flags.shabbat) {
            out.appendChild(sdVarBlock([], 'Véchamrou (Chabbat seulement)', SiddurCore.plain(trees[i]), host => sdAppendSegs(host, i, i, bares, byHeader, seg), 'off'));
            hatAfter(i, i); flushEnd();
            i++; continue;
        }
        // Roch 'Hodech : le texte de la lecture (Pin'has, 4 montées) est remplacé par le bouton « Lecture de la Torah », comme à Chaharit du lundi et du jeudi.
        if (SiddurCore.parseRangeId(section.id).base === 'rh-hallel' && !byHeader[i] && /^וידבר יהוה אל משה לאמר צו את בני ישראל/.test(bares[i])) {
            out.appendChild(sdReadingButton());
            i++; continue;
        }
        // Minha d'un jeûne public : le texte de Vayé'hal (trois montées) est remplacé par le bouton « Lecture de la Torah », comme à Chaharit.
        if (section.id === 'tichabav-minha-sefer-torah' && !byHeader[i] && /^ויחל משה את פני/.test(bares[i])) {
            out.appendChild(sdReadingButton());
            while (i < bares.length && !byHeader[i] && /^(ויחל משה את פני|ויאמר יהוה אל משה פסל לך|ויפסל שני לחת)/.test(bares[i])) i++;
            continue;
        }
        const g = byHeader[i];
        // Amida 'Habad et ashkénaze : le livre n'imprime pas la consigne du verset du prénom ; il se dit après « Élokaï netsor », avant le dernier « Yihyou leratzon ».
        // Les deux sont dans un même segment (on le coupe), ou « Yihyou » suit dans le sien (le bouton va entre les deux).
        // (Les sections reprises du siddour séfarade ont leur consigne, plus bas.)
        const nameRite = !g && (sdRite() === 'habad' || sdRite() === 'ashkenaze') && !sdFromSefarade.has(SiddurCore.parseRangeId(section.id).base);
        const netsorEnd = nameRite && /וענני:?$/.test(bares[i]) && /^יהיו לרצון/.test(bares[i + 1] || '');
        const split = nameRite ? SiddurCore.splitNameVerse(trees[i], frOf(i)) : null;
        if (split) {
            headFor(i, i);
            const part = (tr, f) => {
                const el = sdRenderSegment(tr, i, f);
                markSegment(el, i, section.segments[i]);
                out.appendChild(el);
                if (!sdPrefs.fr || !f) return;
                const frEl = sdEl('p', 'sd-fr-seg', f);
                frEl.lang = UI_LANG;
                out.appendChild(frEl);
            };
            part(split.before, split.frBefore);
            out.appendChild(sdNameVerseBlock());
            part(split.after, split.frAfter);
            hatAfter(i, i); flushEnd();
            i++; continue;
        }
        if (!g) {
            headFor(i, i);
            // Amida, autres rites : la prière personnelle, une seule fois, juste avant « Car Tu entends la prière de toute bouche » (ou, quand la bénédiction est d'un seul tenant, au début de la bénédiction).
            if (amida && sdRite() !== 'sefarade' && open && open.id === 'tefila' && !persoDone && (/^כי אתה שומע/.test(bares[i]) || (/^שמע קולנו/.test(bares[i]) && /כי אתה שומע/.test(bares[i])))) { persoDone = true; const pc = sdPersoCard(section.id); if (pc) out.appendChild(pc); }
            out.appendChild(seg(i)); hatAfter(i, i); flushEnd();
            if (netsorEnd || /^נוהגים לומר כאן פסוק/.test(bares[i])) out.appendChild(sdNameVerseBlock());      // « On a l'usage de dire ici un verset… » : le verset du prénom, juste dessous
            // Amida séfarade : la note juste après le passage de l'astérisque.
            if (i === persoStarAt && !persoDone) { persoDone = true; const pc = sdPersoCard(section.id); if (pc) out.appendChild(pc); }
            if (section.id === 'chabbat-havdala' && /בורא עצי/.test(bares[i])) out.appendChild(sdBesamimGuide());
            if (section.id === 'rh-ouva-letsion' && /כל המיחלים ליהוה$/.test(bares[i])) out.appendChild(sdSkipButton());
            if (isHallel && sdRite() !== 'sefarade' && /מלך מהלל בתשבחות$/.test(bares[i])) out.appendChild(sdHallelFinalNote(sdRite()));
            const sh = sdPrefs.fr ? null : sdShortHat(section.id, bares[i]);
            if (sh) { const hp = sdEl('p', 'sd-hat', '[… ' + sdT(sh) + '.]'); hp.lang = UI_LANG; out.appendChild(hp); }
            if (/^birkat-hamazon/.test(section.id) && /מים אחרונים/.test(bares[i]) && i < 8) out.appendChild(sdMayimHalakha());
            if (section.id === 'birkat-hamazon' && /^הרחמן הוא יטע תורתו/.test(bares[i])) { out.appendChild(sdGuestBlock()); out.appendChild(sdOccasionBlocks()); }
            if ((section.id === 'chacharit-tora' || section.id === 'chabbat-ch-tora') && /אשר בחר בנו מכל העמים/.test(bares[i])) out.appendChild(sdReadingButton(section.id === 'chabbat-ch-tora' && !(sdDayCtx && SiddurCore.yomTovFestival(sdDayCtx)) ? 'shabbat' : null));
            // Minha du Chabbat : le bouton sous la consigne « on lit au moins dix versets de la paracha suivante ».
            if (sdCurSection === 'chabbat-mi-ouva-letsion' && /^וקוראים לפחות עשרה פסוקים/.test(bares[i])) out.appendChild(sdReadingButton('minha'));
            i++; continue;
        }
        headFor(g.from, g.to);
        // la consigne d'en-tête (« בראש חודש מוסיפים: ») devient le nom du bloc, en français si on l'a
        const headFr = !sdPrefs.heRub && frOf(g.header);
        // une consigne longue (plus d'une ligne) : le nom court de la condition suffit sur la ligne repliée
        const label = headFr && headFr.length <= 60 && !g.atoms.some(a => a === 'hallelFull' || a === 'notYomTovWeekday') ? headFr.replace(/[\s:.]+$/, '') : sdCap(sdAtomsLabel(g.atoms));
        const bodyText = SiddurCore.plain(trees.slice(g.from, g.to + 1));
        const indFast = g.atoms.indexOf('fastIndividual') !== -1 && SiddurCore.evaluate(g.atoms, sdCtx) === 'unknown';
        // 'Anénou : deux passages, à distinguer (celui de l'officiant dans la répétition, celui de chacun dans Chéma' kolénou)
        const anenou = /^עננו/.test(bares[g.from]) && g.atoms.some(x => /fast/.test(x));
        const name = anenou ? (indFast ? '\'Anénou (jour de jeûne)' : g.atoms.indexOf('fastPublic') !== -1 && g.atoms.length === 1 ? '\'Anénou de l\'officiant (jeûne public)' : label) : label;
        const hallelFinal = isHallel && sdRite() === 'sefarade' && g.atoms.indexOf('hallelFull') !== -1 && /^יהללוך/.test(bares[g.from]);
        const officiantOnly = anenou && !indFast && g.atoms.length === 1 && g.atoms[0] === 'fastPublic';   // 'Anénou de la répétition : dit par l'officiant seul
        const varBlock = sdVarBlock(g.atoms, name, bodyText, hallelFinal
            ? host => { const hb = sdMinyanBox(SiddurMinyanCore.HALLEL_FINAL, sdHallelKind() === 'half' ? 'half' : 'full'); hb.appendChild(sdHallelFinalNote('sefarade')); sdAppendSegs(hb, g.from, g.to, bares, byHeader, seg); host.appendChild(hb); }
            : host => sdAppendSegs(host, g.from, g.to, bares, byHeader, seg), indFast ? 'fold-ind' : undefined);
        // Avec minyan ou seul, on saute ce passage (seul l'officiant le dit) : il reste dans le livre, estompé et marqué, comme les autres passages qu'on saute.
        if (officiantOnly && sdRole() !== 'officiant' && varBlock.classList && varBlock.classList.contains('sd-var')) {
            varBlock.classList.add('sd-minyan', 'is-skipped');
            const vh = varBlock.querySelector('.sd-var-head');
            if (vh) vh.appendChild(sdEl('span', 'sd-minyan-skip', 'On saute (l\'officiant le dit)'));
        }
        out.appendChild(varBlock);
        // 9 Av (Minha) : ce jour-là, la conclusion ordinaire qui suit est repliée.
        if (g.atoms.indexOf('tishaBav') !== -1 && SiddurCore.evaluate(g.atoms, sdCtx) === 'on' && g.to + 1 < trees.length && /^ברוך אתה .*בונה ירושלים/.test(bares[g.to + 1])) {
            const k = g.to + 1;
            out.appendChild(sdVarBlock([], 'Conclusion des autres jours', SiddurCore.plain(trees[k]), host => host.appendChild(seg(k)), 'off'));
            i = k + 1;
            continue;
        }
        // été / hiver de Barekh alénou : deux blocs de suite, la conclusion vient après le second
        const nextG = byHeader[g.to + 1];
        hatAfter(g.from, g.to, !!(nextG && sdBerakhaStart(bares[nextG.from], bkList) && open && sdBerakhaStart(bares[nextG.from], bkList).id === open.id));
        i = g.to + 1;
    }
    sdCtx = viewCtx;
    if (section.id === 'birkat-hamazon' && sdPrefs.zimWed && sdPrefs.zim !== 1) {
        const note = sdEl('div', 'sd-chevaberakhot');
        const tx = sdEl('p', 'sd-origin', 'Repas de mariage : on récite maintenant les sept bénédictions nuptiales sur une coupe de vin (voir le texte).');
        tx.lang = UI_LANG;
        note.appendChild(tx);
        const btn = sdEl('button', 'tool-history-chip', 'Ouvrir les sept bénédictions');
        btn.type = 'button';
        btn.onclick = () => sdOpen(['cheva-berakhot'], 'Chéva berakhot');
        note.appendChild(btn);
        box.appendChild(note);
    }
    return box;
}
