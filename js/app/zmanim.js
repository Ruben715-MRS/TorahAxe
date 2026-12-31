// =========================================================================
// === ZMANIM : LES HORAIRES DU JOUR POUR N'IMPORTE QUEL LIEU (écran de l'Atelier, groupe « Bible et tradition ») ===
// =========================================================================
// Le lieu se choisit par une recherche (n'importe quelle localité de la Terre), par la position de l'appareil, par des coordonnées saisies,
// ou parmi des favoris. Les horaires sont calculés SUR L'APPAREIL (js/zmanimCore.js, pur et testé) : hors-ligne, rien n'est envoyé. Seule la
// recherche d'une localité interroge un service de géocodage (Open-Meteo) avec le nom tapé ; et « Utiliser ma position » envoie les coordonnées
// ARRONDIES à ~1 km à un service de géocodage inverse (BigDataCloud) pour afficher le nom de la ville (sans réseau : « Ma position »).
// Les horaires, eux, se calculent sans rien envoyer (voir js/location.js). Le lieu, les favoris et les opinions sont gardés dans localStorage.
// Réutilise les fonctions de date de js/app/hebrew-calendar.js (hcalGregorianText, hcalHebrewText, hcalHebrewLetters). Tout ce qui vient de
// la saisie ou du réseau passe par textContent, jamais par du HTML. Contenu halakhique écrit à la main : à relire par une personne compétente.

const ZM_KEYS = { place: 'zmanimPlace', favs: 'zmanimFavs', opts: 'zmanimOpts', follow: 'zmanimFollow', autoPos: 'zmanimAutoPos', gps: 'zmanimPlaceGps' };
const ZM_GEOCODER = 'https://geocoding-api.open-meteo.com/v1/search';
const ZM_REVERSE = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const ZM_SHOWN = 3;          // résultats de recherche montrés d'abord ; le reste derrière « Voir plus de résultats »
const ZM_DAY_MS = 86400000;

ZmanimCore.setHour12(typeof UI_HOUR12 === 'boolean' && UI_HOUR12);
let zmPlace = null;          // le lieu courant { name, lat, lon, elevation, tz }
let zmFavs = [];             // les lieux favoris
let zmOpts = {};             // les opinions choisies (clés de ZmanimCore.DEFAULTS)
let zmDate = null;           // le jour affiché { year, month, day }
let zmEditing = false;       // le volet « Lieu » est ouvert
let zmFollowOffer = null;    // le nom du lieu tout juste trouvé par la position : le volet « Suivre mes déplacements » est ouvert
let zmGpsBusy = false;       // la position de l'appareil est en cours de lecture
let zmShowAll = false;       // vrai : tous les résultats de la recherche sont montrés
let zmFound = null;          // résultats de la dernière recherche : [{ place, detail }], ou { error }, ou { loading }
let zmTimer = null;
let zmHe = false;            // vrai : les noms des horaires en hébreu (bouton « A / א »), et la mise en page inversée : le nom à droite, l'heure à gauche
try { zmHe = localStorage.getItem('zmanimHebrew') === '1'; } catch (e) { /* stockage indisponible : français */ }
let zmParasha = null;        // { calendar, parashot } une fois chargés
let zmParashaLoading = false;
let zmRem = null;            // les réglages des rappels (voir js/zmanimReminderCore.js)
let zmNotifOffer = false;    // vrai : la carte « Activer les notifications ? » est affichée (une seule fois, à la première ouverture avec un lieu)

// Les groupes d'horaires : [clé] pour une ligne simple, [clé Magen Avraham, clé Gra] pour une ligne à deux colonnes.
const ZM_GROUPS = [
    { id: 'morning', icon: '🌅', rows: [['alot'], ['misheyakir'], ['netz'], ['shemaMa', 'shemaGra'], ['tefilaMa', 'tefilaGra']] },
    { id: 'day', icon: '☀️', rows: [['chatzot'], ['minchaGedola'], ['minchaKetana'], ['plagMa', 'plag'], ['shkia']] },
    { id: 'night', icon: '🌙', rows: [['fastEnd'], ['tzeit'], ['shemaNight'], ['rabbenuTam'], ['chatzotLayla']] }
];
// Le nom court de chaque horaire (clé i18n) ; les lignes à deux colonnes partagent un nom.
const ZM_LABEL = {
    alot: 'alot', misheyakir: 'misheyakir', netz: 'netz', shemaMa: 'shema', shemaGra: 'shema', tefilaMa: 'tefila', tefilaGra: 'tefila', chatzot: 'chatzot',
    minchaGedola: 'guedola', minchaKetana: 'ketana', plag: 'plag', plagMa: 'plag', shemaNight: 'shema_night', fastEnd: 'fast_end', shkia: 'shkia', tzeit: 'tzeit', rabbenuTam: 'tam', chatzotLayla: 'chatzot_layla'
};
// Les usages de chaque horaire : de quoi il marque le début (zm_ub_<id>) et la fin (zm_ue_<id>), d'après la fiche de calcul de Zmanim Diffusion.
// Un horaire absent d'une liste n'a pas de ligne correspondante ; « tam » n'a qu'une remarque (zm_use_tam).
// Les horaires dont le sous-titre ferait double emploi avec « Début de » / « Fin de » : on ne garde que ces lignes (la formule y est reprise).
const ZM_NO_DESC = ['misheyakir', 'shema', 'tefila', 'guedola', 'ketana'];
const ZM_USE_BEGIN = ['shema_night', 'alot', 'misheyakir', 'netz', 'guedola', 'ketana', 'plag', 'shkia', 'tzeit', 'chatzot_layla'];
const ZM_USE_END = ['fast_end', 'alot', 'netz', 'shema', 'tefila', 'chatzot', 'shkia', 'tzeit', 'chatzot_layla'];
// Les libellés en hébreu (bouton « A / א »). Les noms sont ceux de la tradition ; ils ne passent pas par i18n (l'hébreu n'est pas traduit).
const ZM_HE = {
    alot: 'עלות השחר', misheyakir: 'משיכיר (זמן טלית ותפילין)', netz: 'הנץ החמה', shema: 'סוף זמן קריאת שמע', tefila: 'סוף זמן תפילה', chatzot: 'חצות היום',
    shema_night: 'תחילת זמן קריאת שמע של ערבית', fast_end: 'סיום הצום', guedola: 'מנחה גדולה', ketana: 'מנחה קטנה', plag: 'פלג המנחה', shkia: 'שקיעת החמה', tzeit: 'צאת הכוכבים', tam: 'צאת רבנו תם', chatzot_layla: 'חצות הלילה',
    morning: 'בוקר', day: 'יום', night: 'ערב ולילה', gra: 'גר״א', ma: 'מג״א', hours: 'שעה זמנית', shabbat: 'שבת', candles: 'הדלקת נרות', havdalah: 'צאת השבת',
    daf: 'דף יומי', tehilim: 'תהילים', tachanun: 'אומרים תחנון', tachanun_morning: 'תחנון בבוקר', rosh_chodesh: 'ראש חודש', no_tachanun: 'אין אומרים תחנון', next: 'הזמן הבא', levana: 'ברכת הלבנה', today: 'היום'
};
// Le libellé d'un identifiant, en hébreu si le bouton « א » est actif, sinon la clé i18n `tools.zm_<fr>` (ou `fr` donné).
function zmL(id, frKey, params) {
    if (zmHe && ZM_HE[id]) return ZM_HE[id];
    return t('tools.' + (frKey || 'zm_' + id), params);
}

// Les réglages proposés : [clé de ZmanimCore.DEFAULTS, valeurs].
const ZM_SETTINGS = [
    ['elevation', ['yes', 'no']],
    ['dawn', ['deg161', 'prop72', 'min72', 'min90', 'deg19', 'deg18']],
    ['misheyakir', ['deg11', 'alot6', 'deg102']],
    ['maBasis', ['deg161', 'prop72', 'min72', 'min90', 'deg19', 'deg18']],
    ['guedola', ['lahumra', 'halfHour', 'fixed30']],
    ['minchaEnd', ['shkia', 'zm135']],
    ['tzeit', ['deg7083', 'deg85', 'zm135', 'min30', 'min40', 'min42']],
    ['havdalah', ['deg85', 'deg7083', 'min30', 'min42', 'min50', 'min72']],
    ['fastEnd', ['gueonim', 'stars']],
    ['rabbenuTam', ['deg161', 'prop72', 'min72']],
    ['chatzotLayla', ['chatzot12', 'stars6']],
    ['candles', ['auto', 15, 18, 20, 22, 30, 40]]
];

// --- Stockage -------------------------------------------------------------------------------------------------------------------------
function zmRead(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
}
function zmWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible : le réglage reste pour la séance */ }
    // Le lieu et les opinions sont aussi ceux des widgets de l'iPhone (js/app/widgets.js).
    if ((key === ZM_KEYS.place || key === ZM_KEYS.opts) && typeof widgetsRefresh === 'function') widgetsRefresh();
}
function zmLoad() {
    zmPlace = Clock.place() || ZmanimCore.normalizePlace(zmRead(ZM_KEYS.place, null));   // lieu simulé s'il y en a un
    const favs = zmRead(ZM_KEYS.favs, []);
    zmFavs = (Array.isArray(favs) ? favs : []).map(ZmanimCore.normalizePlace).filter(Boolean).slice(0, 30);
    const opts = zmRead(ZM_KEYS.opts, {});
    zmOpts = {};
    ZM_SETTINGS.forEach(([key, values]) => {
        const v = opts && opts[key];
        if (values.includes(v)) zmOpts[key] = v;
    });
}

// Change une opinion depuis un autre écran (l'écran des jeûnes) : même effet que dans Opinions et réglages.
function zmSetStoredOpt(key, value) {
    const opts = zmStoredOpts();
    if (value === ZmanimCore.DEFAULTS[key]) delete opts[key]; else opts[key] = value;
    zmOpts = opts;
    zmWrite(ZM_KEYS.opts, zmOpts);
    if (typeof zmResched === 'function') zmResched();
}

// Les opinions enregistrées, lues sans toucher au lieu courant ni aux réglages chargés (pour l'accueil et le Siddour).
function zmStoredOpts() {
    const stored = zmRead(ZM_KEYS.opts, {});
    const out = {};
    ZM_SETTINGS.forEach(([key, values]) => {
        const v = stored && stored[key];
        if (values.includes(v)) out[key] = v;
    });
    return out;
}

// La fenêtre de Birkat haLévana du mois en cours (ou du suivant si elle est passée), en une ligne ; null s'il n'y en a pas
// ou si elle ne s'ouvre pas dans les 14 jours. Pendant la fenêtre : « Jusqu'au soir du … » ; avant : « Demain soir » / « Dans N jours ».
function zmLevanaInfo(place, civil, h, opts) {
    const Z = ZmanimCore;
    const months = HebrewCalendarCore.monthsOf(h.year);
    const index = months.findIndex(m => m.id === h.month);
    if (index < 0) return null;
    const candidates = [[h.year, months[index].id]];
    candidates.push(index + 1 < months.length ? [h.year, months[index + 1].id] : [h.year + 1, 'Tishri']);
    const dayStart = Z.localToUtc(place.tz, civil.year, civil.month, civil.day, 0);
    const todayFixed = CalendarYearCore.gregorianToFixed(civil.year, civil.month, civil.day);
    for (const [year, month] of candidates) {
        const win = Z.levanaWindow(year, month, opts.levanaWait || 7);
        const evenings = Z.levanaEvenings(place, win, opts);
        if (!evenings) continue;
        const last = Z.localToUtc(place.tz, evenings.last.year, evenings.last.month, evenings.last.day, 23);
        if (last < dayStart) continue;
        const fixedOf = (d) => CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const fmt = (d) => hcalGregorianText(fixedOf(d), { weekday: undefined, year: undefined, month: 'long', day: 'numeric' });
        const daysToFirst = fixedOf(evenings.first) - todayFixed;
        if (daysToFirst <= 0) return tx('Jusqu\'au soir du {v}', { v: fmt(evenings.last) });
        if (daysToFirst > 14) return null;
        const window = t('tools.zm_levana_window', { from: fmt(evenings.first), to: fmt(evenings.last) });
        return (daysToFirst === 1 ? tx('Demain soir') : tx('Dans {daysToFirst} jours', { daysToFirst })) + ' : ' + window.charAt(0).toLowerCase() + window.slice(1);
    }
    return null;
}

// --- Dates ----------------------------------------------------------------------------------------------------------------------------
function zmToday() {
    return ZmanimCore.civilDateOf(zmPlace ? zmPlace.tz : 'UTC', Clock.now());
}
function zmShift(date, days) {
    const d = new Date(Date.UTC(date.year, date.month - 1, date.day) + days * ZM_DAY_MS);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
function zmSameDay(a, b) { return a.year === b.year && a.month === b.month && a.day === b.day; }
function zmIso(d) { return d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0'); }
function zmFixed(d) { return CalendarYearCore.gregorianToFixed(d.year, d.month, d.day); }
function zmSupported(d) { return d.year >= HebrewCalendarCore.GREGORIAN_MIN && d.year <= HebrewCalendarCore.GREGORIAN_MAX; }
function zmLocale() { return (typeof i18n !== 'undefined' && i18n.currentLang) || 'fr'; }
function zmTime(ms) { return ZmanimCore.formatTime(ms, zmPlace.tz, zmLocale()); }
function zmEl(tag, className, text) { return hcalEl(tag, className, text); }

// Écrit une heure dans `el` : l'horaire affiché (arrondi), ou, au toucher (`precise`), l'instant calculé avec ses secondes en petit.
// Sert à la liste du jour et à la frise de l'accueil.
function zmShowTime(el, shownMs, exactMs, tz, precise, locale) {
    const on = precise && exactMs !== null && exactMs !== undefined;
    const text = ZmanimCore.formatTime(on ? exactMs : shownMs, tz, locale);
    if (!on) { el.textContent = text; return; }
    // Les secondes en petit, juste après les minutes (avant « AM »/« PM »).
    const cut = /^(\d{1,2}:\d{2})(.*)$/.exec(text);
    el.textContent = cut[1];
    el.append(zmEl('span', 'zm-sec', ZmanimCore.formatSeconds(exactMs)), cut[2]);
}

// « dans 1 h 12 » / « dans 8 min »
function zmIn(ms) {
    const minutes = Math.max(0, Math.round(ms / 60000));
    if (minutes < 60) return t('tools.zm_in_min', { n: minutes });
    return t('tools.zm_in_hm', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') });
}

// --- Entrée de l'écran ----------------------------------------------------------------------------------------------------------------
// Trois vues (Jour, Chabbat, Semaine) et, derrière la roue crantée, les réglages (affichage, opinions, rappels).
let zmView = 'day';          // 'day' | 'shabbat' | 'week' | 'settings'
let zmPrevView = 'day';      // la vue à retrouver en quittant les réglages
let zmExplain = false;       // vrai : l'explication de chaque horaire est toujours affichée (sinon, au toucher)
let zmHaftarot = null;       // data/torah/haftarot.json, une fois chargé
let zmHaftarotLoading = false;
let zmPlaceReturn = null;    // choix du lieu depuis l'accueil : retourner à cet écran après validation
try { zmExplain = localStorage.getItem('zmanimExplain') === '1'; } catch (e) { /* stockage indisponible : explications au toucher */ }

// iPad : les vues Jour, Chabbat et Semaine se partagent en deux (zmSplitDay). On tourne l'iPad : l'écran se recompose, s'il est ouvert.
const ZM_WIDE = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width : 700px)') : null;
if (ZM_WIDE) ZM_WIDE.addEventListener('change', () => {
    const screen = document.getElementById('screen-tool-zmanim');
    if (screen && !screen.classList.contains('hidden')) zmRender(true);
});

// Sur iPad, les trois vues (Jour, Chabbat, Semaine) se partagent de la même façon, pour que rien ne saute d'un onglet à l'autre :
//  à gauche le bandeau, la date, les onglets et les panneaux d'accompagnement (repères du jour, Birkat haLevana, détail du jour choisi) ;
//  à droite le contenu (la liste des horaires, les horaires et lectures de Chabbat, le tableau de la semaine) et les notes.
// Sur iPhone, rien ne bouge (l'ordre de l'écran reste celui de zmRender).
const ZM_SIDE = '.zm-day-extra, .zm-week-detail, .zm-week-shabbat';
function zmSplitDay(body) {
    if (!ZM_WIDE || !ZM_WIDE.matches) return;
    if (!['zm-day-view', 'zm-shabbat-view', 'zm-week-view'].some(c => body.classList.contains(c))) return;
    const kids = Array.from(body.children);
    const first = kids.findIndex(k => k.matches('.zm-list, h3.zm-extra-title'));
    if (first < 0) return;
    const side = zmEl('div', 'zm-side');
    const main = zmEl('div', 'zm-main');
    kids.forEach((k, i) => (i < first || k.matches(ZM_SIDE) ? side : main).appendChild(k));
    body.append(side, main);
    body.classList.add('zm-split');
}

function toolZmanimInit() {
    zmPlaceReturn = null;
    zmLoad();
    zmRemLoad();
    zmFound = null;
    zmEditing = !zmPlace;
    zmDate = zmPlace ? zmToday() : null;
    zmView = 'day';
    zmPrevView = 'day';
    zmCalOpen = false;
    zmLoadParasha();
    zmLoadHaftarot();
    zmRender();
    zmNotifCheck();
    clearInterval(zmTimer);
    zmTimer = setInterval(() => {
        const screen = toolEl('screen-tool-zmanim');
        if (!screen || screen.classList.contains('hidden')) { clearInterval(zmTimer); zmTimer = null; return; }
        if (zmPlace && zmDate && !zmEditing && zmView !== 'settings') zmRender(true);
    }, 30000);
}

function zmLoadParasha() {
    if (zmParasha || zmParashaLoading) return;
    zmParashaLoading = true;
    fetch('data/torah/parashot.json').then(r => (r.ok ? r.json() : null)).then(parashot => {
        if (parashot) { zmParasha = { calendar: null, parashot }; zmRender(true); }
    }).catch(() => { /* sans paracha : le reste fonctionne */ }).then(() => { zmParashaLoading = false; });
}

function zmLoadHaftarot() {
    if (zmHaftarot || zmHaftarotLoading) return;
    zmHaftarotLoading = true;
    fetch('data/torah/haftarot.json').then(r => (r.ok ? r.json() : null)).then(json => {
        if (json) { zmHaftarot = json; if (zmView === 'shabbat') zmRender(true); }
    }).catch(() => { /* sans haftara : le reste fonctionne */ }).then(() => { zmHaftarotLoading = false; });
}

function zmRender(keepScroll) {
    const body = toolEl('tool-zmanim-body');
    if (!body) return;
    const scroller = body.closest('.list-screen') || document.scrollingElement;
    const top = keepScroll && scroller ? scroller.scrollTop : 0;
    toolClear(body);
    body.classList.toggle('zm-day-view', !zmPlaceReturn && zmView === 'day' && !!zmPlace && !!zmDate && zmSupported(zmDate));
    body.classList.toggle('zm-shabbat-view', !zmPlaceReturn && zmView === 'shabbat' && !!zmPlace && !!zmDate && zmSupported(zmDate));
    body.classList.toggle('zm-week-view', !zmPlaceReturn && zmView === 'week' && !!zmPlace && !!zmDate && zmSupported(zmDate));
    body.parentElement.classList.toggle('zm-panel-day', body.classList.contains('zm-day-view') || body.classList.contains('zm-shabbat-view') || body.classList.contains('zm-week-view'));
    const title = toolEl('zm-title');
    if (title) title.textContent = zmPlaceReturn ? t('tools.zm_choose_title') : zmView === 'settings' ? tx('Réglages') : tx('Zmanim');
    const gear = toolEl('zm-gear');
    if (gear) gear.classList.toggle('hidden', !!zmPlaceReturn || zmView === 'settings');
    if (zmPlaceReturn) {
        zmPlaceEditor(body);
        zmFollowSheet(body);
        if (keepScroll && scroller) scroller.scrollTop = top;
        return;
    } else if (zmView === 'settings') {
        zmSettings(body);
    } else {
        zmPlaceBar(body);
        if (zmEditing) zmPlaceEditor(body);
        else if (zmPlace) zmNotifCard(body);
        const travel = profileTravelNoteEl(zmPlace);   // domicile et lieu qui se contredisent : une mention discrète
        if (travel) body.appendChild(travel);
        if (zmPlace && zmDate) {
            if (zmView !== 'week') zmDateNav(body);
            zmViewTabs(body);
            if (!zmSupported(zmDate)) body.appendChild(zmEl('p', 'tool-msg', t('tools.zm_out_of_range', { min: HebrewCalendarCore.GREGORIAN_MIN, max: HebrewCalendarCore.GREGORIAN_MAX })));
            else if (zmView === 'shabbat') zmShabbatView(body);
            else if (zmView === 'week') zmWeekView(body);
            else zmDay(body);
        }
    }
    if (body.classList.contains('zm-day-view') || body.classList.contains('zm-shabbat-view') || body.classList.contains('zm-week-view')) {
        const note = zmEl('details', 'zm-info-note');
        const summary = zmEl('summary', '');
        summary.appendChild(zmLineIcon('info'));
        const label = zmEl('span', 'zm-info-note-label');
        label.appendChild(zmEl('span', '', zmHe ? 'אודות הזמנים' : tx('À propos de ces horaires')));
        label.appendChild(zmEl('span', 'zm-info-caption', zmHe ? 'הזמנים משוערים ותלויים בשיטת החישוב.' : tx('Horaires indicatifs, selon le lieu et les opinions choisis.')));
        if (zmView === 'week') label.appendChild(zmEl('span', 'zm-info-caption', zmHe ? 'סוף זמן קריאת שמע לפי הגר״א.' : tx('Fin du Chéma selon le Gra.')));
        summary.appendChild(label);
        note.appendChild(summary);
        note.appendChild(zmEl('p', 'zm-info-full', t('tools.zm_disclaimer')));
        body.appendChild(note);
    } else body.appendChild(zmEl('p', 'tool-small zm-disclaimer', t('tools.zm_disclaimer')));
    body.classList.remove('zm-split');
    zmSplitDay(body);
    zmFollowSheet(body);
    if (keepScroll && scroller) scroller.scrollTop = top;
}

// Hébreu ou transcription pour les noms des horaires (réglage « Noms des horaires en hébreu »).
function zmSetLang(he) {
    zmHe = he;
    try { localStorage.setItem('zmanimHebrew', he ? '1' : '0'); } catch (e) { /* stockage indisponible */ }
    zmRender(true);
}

function zmSetExplain(on) {
    zmExplain = on;
    try { localStorage.setItem('zmanimExplain', on ? '1' : '0'); } catch (e) { /* stockage indisponible */ }
}

function zmOpenSettings() {
    zmPrevView = zmView === 'settings' ? zmPrevView : zmView;
    zmView = 'settings';
    zmRender();
    const screen = toolEl('screen-tool-zmanim');
    if (screen) screen.scrollTop = 0;
}

// Retour : des réglages à la vue précédente, sinon à l'écran d'où l'on vient.
function zmBack() {
    if (zmFollowOffer) { zmFollowAnswer(false); return; }
    if (zmPlaceReturn) {
        zmPlaceReturn = null;
        zmFound = null;
        zmEditing = false;
        toolBack('zmanim');
        return;
    }
    if (zmView === 'settings') {
        zmView = zmPrevView;
        zmRender();
        return;
    }
    toolBack('zmanim');
}

// Le sélecteur des trois vues.
function zmViewTabs(body) {
    const seg = zmEl('div', 'zm-seg');
    seg.setAttribute('role', 'tablist');
    seg.setAttribute('aria-label', tx('Vue des horaires'));
    const views = [['day', tx('Jour'), 'יום'], ['shabbat', tx('Chabbat'), 'שבת'], ['week', tx('Semaine'), 'שבוע']];
    views.forEach(([id, fr, he]) => {
        const b = zmEl('button', 'zm-seg-btn' + (zmView === id ? ' is-on' : ''), zmHe ? he : fr);
        b.type = 'button';
        b.id = 'zm-view-' + id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', zmView === id ? 'true' : 'false');
        if (zmHe) b.lang = 'he';
        b.onclick = () => { zmView = id; zmRender(); };
        seg.appendChild(b);
    });
    body.appendChild(seg);
}

// --- Le lieu --------------------------------------------------------------------------------------------------------------------------
// Réutiliser le sélecteur complet sans afficher les horaires lors du parcours de l'accueil.
function zmChoosePlaceFromHome() {
    openTool('zmanim', 'screen-main');
    zmPlaceReturn = 'screen-main';
    zmEditing = true;
    clearInterval(zmTimer);
    zmTimer = null;
    zmRender();
}

function zmFinishPlaceChoice() {
    if (!zmPlaceReturn) return false;
    const destination = zmPlaceReturn;
    zmPlaceReturn = null;
    zmEditing = false;
    showScreen(destination, 'back'); // showScreen actualise les horaires et la prière sur l'accueil.
    return true;
}

function zmPlaceLabel(p) {
    const lat = Math.abs(p.lat).toFixed(2) + '°' + (p.lat >= 0 ? 'N' : 'S');
    const lon = Math.abs(p.lon).toFixed(2) + '°' + (p.lon >= 0 ? 'E' : tx('O'));
    return lat + ' · ' + lon + ' · ' + p.tz;
}

function zmPlaceBar(body) {
    const btn = zmEl('button', 'zm-placebar');
    btn.type = 'button';
    btn.id = 'zm-placebar';
    btn.setAttribute('aria-expanded', zmEditing ? 'true' : 'false');
    const pin = zmEl('span', 'zm-placebar-icon');
    pin.appendChild(zmLineIcon('pin'));
    btn.appendChild(pin);
    const text = zmEl('span', 'zm-placebar-text');
    text.appendChild(zmEl('strong', '', zmPlace ? (zmPlace.name || t('tools.zm_place_unnamed')) : t('tools.zm_place_choose')));
    if (zmPlace) text.appendChild(zmEl('small', '', zmPlaceLabel(zmPlace)));
    btn.appendChild(text);
    btn.appendChild(zmEl('span', 'zm-placebar-chevron', zmEditing ? '▴' : '▾'));
    btn.onclick = () => { if (!zmPlace) return; zmEditing = !zmEditing; zmRender(); };
    body.appendChild(btn);
}

// fromGps : le lieu vient de la position de l'appareil. Sinon (recherche, favori, coordonnées), le suivi des déplacements se met
// en pause : il remplacerait le lieu choisi au prochain trajet. holdChoice : le volet « Suivre mes déplacements » s'ouvre d'abord,
// le retour à l'accueil attend sa réponse.
function zmUsePlace(place, fromGps, holdChoice) {
    const normalized = ZmanimCore.normalizePlace(place);
    if (!normalized) { showToast(t('tools.zm_place_invalid')); return; }
    zmPlace = normalized;
    zmWrite(ZM_KEYS.place, normalized);
    zmWrite(ZM_KEYS.gps, !!fromGps);
    if (!fromGps && zmFollowOn()) { zmWrite(ZM_KEYS.follow, false); showToast(t('tools.zm_follow_paused')); }
    zmEditing = false;
    zmFound = null;
    zmDate = zmToday();
    zmResched();
    if (!holdChoice && zmFinishPlaceChoice()) return;
    zmRender();
    if (!holdChoice) zmNotifCheck();
    window.scrollTo && window.scrollTo(0, 0);
}

// Le lieu courant vient-il de la position de l'appareil ? (le suivi actif le dit aussi, pour les lieux enregistrés avant ce repère)
function zmPlaceIsGps() { return !!zmPlace && (zmFollowOn() || zmRead(ZM_KEYS.gps, false) === true); }

function zmIsFavorite(place) { return zmFavs.some(f => ZmanimCore.sameSpot(f, place)); }
function zmToggleFavorite() {
    if (!zmPlace) return;
    if (zmIsFavorite(zmPlace)) zmFavs = zmFavs.filter(f => !ZmanimCore.sameSpot(f, zmPlace));
    else zmFavs = [zmPlace].concat(zmFavs).slice(0, 30);
    zmWrite(ZM_KEYS.favs, zmFavs);
    zmRender(true);
}

function zmDeviceTimeZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}

// --- Suivi des déplacements : le lieu suit la position de l'appareil -------------------------------------------------------------
// Activé par le bouton « Suivre mes déplacements ». Ensuite, à l'ouverture de l'app et au retour sur l'app, la position est lue SANS
// demande d'autorisation (seulement si elle est déjà accordée) ; si elle a bougé de plus de ZM_MOVE_KM depuis le dernier lieu détecté,
// le lieu devient « Ma position » et les horaires sont recalculés. Un lieu choisi à la main n'est pas écrasé tant que l'appareil ne bouge pas.
const ZM_MOVE_KM = 25;
const ZM_AUTO_EVERY_MS = 10 * 60 * 1000;
let zmAutoBusy = false;
let zmAutoLast = 0;
let zmAutoWarned = false;   // l'accès à la position manque alors que le suivi est actif : dit une fois par ouverture de l'app

function zmFollowOn() { return zmRead(ZM_KEYS.follow, false) === true; }

function zmDistanceKm(a, b) {
    const rad = d => d * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Le nom de la localité où se trouve la position (géocodage inverse). Ne rejette jamais : '' si hors-ligne, trop lent ou sans réponse utile.
function zmReverseName(pos) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, 6000);
    const url = ZM_REVERSE + '?latitude=' + pos.lat.toFixed(2) + '&longitude=' + pos.lon.toFixed(2) + '&localityLanguage=' + encodeURIComponent(zmLocale());
    return fetch(url, controller ? { signal: controller.signal } : undefined)
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => ZmanimCore.parseReverseGeocoding(json))
        .catch(() => '')
        .then(name => { clearTimeout(timeout); return name; });
}

// Le lieu devient la position détectée (même forme que « Utiliser ma position »), nommé d'après la ville si le réseau répond.
function zmApplyDetected(pos, announce, finishChoice) {
    zmReverseName(pos).then(name => zmApplyDetectedNamed(pos, announce, name, finishChoice));
}

function zmApplyDetectedNamed(pos, announce, name, finishChoice) {
    const place = ZmanimCore.normalizePlace({ name: name || t('tools.zm_my_position'), lat: pos.lat, lon: pos.lon, elevation: 0, tz: zmDeviceTimeZone() });
    if (!place) return;
    const previous = zmPlace || ZmanimCore.normalizePlace(zmRead(ZM_KEYS.place, null));   // à l'ouverture de l'app, l'écran n'a pas encore chargé le lieu
    zmWrite(ZM_KEYS.autoPos, { lat: pos.lat, lon: pos.lon });
    zmPlace = place;
    zmWrite(ZM_KEYS.place, place);
    zmWrite(ZM_KEYS.gps, true);
    zmFound = null;
    zmDate = zmToday();
    zmResched();
    if (finishChoice && zmFinishPlaceChoice()) return;
    zmRender(true);
    zmHomeRefresh();   // à l'ouverture de l'app, l'accueil affiche déjà les horaires : il prend le nouveau lieu
    if (announce) zmMovedToast(place, previous);
}

function zmHomeRefresh() { if (typeof homeVisible === 'function' && homeVisible() && typeof homeRefresh === 'function') homeRefresh(); }

// « Nouveau lieu : Lyon. Horaires mis à jour. » avec « Annuler », qui rend le lieu d'avant (le suivi reste actif ; la position
// de référence est la nouvelle, il ne se redéclenche donc qu'au prochain trajet).
function zmMovedToast(place, previous) {
    showToast(t('tools.zm_auto_moved', { name: place.name || t('tools.zm_my_position') }), 6000);
    const toast = typeof document.getElementById === 'function' ? document.getElementById('app-toast') : null;
    if (!toast || !previous) return;
    const undo = zmEl('button', 'toast-action', t('tools.zm_undo'));
    undo.type = 'button';
    undo.onclick = () => {
        toast.classList.add('toast-hide', 'hidden');
        zmPlace = previous;
        zmWrite(ZM_KEYS.place, previous);
        zmWrite(ZM_KEYS.gps, false);
        zmDate = zmToday();
        zmResched();
        zmRender(true);
        zmHomeRefresh();
    };
    toast.appendChild(undo);
    toast.classList.add('has-action');
    setTimeout(() => toast.classList.remove('has-action'), 6300);
}

// Lecture silencieuse de la position (jamais de fenêtre d'autorisation ici) ; ne fait rien si le suivi est coupé.
function zmAutoFollow() {
    if (!zmFollowOn() || zmAutoBusy || Clock.place()) return;   // pas de suivi de position pendant une simulation de lieu
    if (typeof TorahAxeLocation === 'undefined' || !TorahAxeLocation.isSupported()) return;
    if (Date.now() - zmAutoLast < ZM_AUTO_EVERY_MS) return;
    zmAutoBusy = true;
    zmAutoLast = Date.now();
    TorahAxeLocation.status()
        .then(s => {
            if (s === 'granted') return TorahAxeLocation.currentPosition();
            if (!zmAutoWarned) { zmAutoWarned = true; showToast(t('tools.zm_gps_failed'), 6000); }
            return null;
        })
        .then(pos => {
            zmAutoBusy = false;
            if (!pos) zmAutoLast = 0;   // pas de position (réseau, GPS, autorisation) : on réessaie dès le prochain retour sur l'app
            if (!pos || !zmFollowOn()) return;
            const last = zmRead(ZM_KEYS.autoPos, null);
            if (last && zmDistanceKm(last, pos) < ZM_MOVE_KM) return;
            zmApplyDetected(pos, !!last);   // un premier lieu est fixé sans annonce ; un déplacement est annoncé
        })
        .catch(() => { zmAutoBusy = false; zmAutoLast = 0; });
}

// Bouton : activer demande la position une fois (le joueur a cliqué) ; désactiver arrête le suivi.
function zmToggleFollow() {
    if (zmFollowOn()) { zmWrite(ZM_KEYS.follow, false); zmRender(true); return; }
    if (typeof TorahAxeLocation === 'undefined' || !TorahAxeLocation.isSupported()) { showToast(t('tools.zm_gps_unavailable')); return; }
    TorahAxeLocation.locate().then(pos => {
        if (!pos) { showToast(t('tools.zm_gps_failed')); return; }
        zmWrite(ZM_KEYS.follow, true);
        zmApplyDetected(pos, false, true);
    });
}

// « Utiliser ma position » : le lieu devient la position de l'appareil, puis, si le suivi est coupé, le volet
// « Suivre mes déplacements » s'ouvre aussitôt (l'autorisation vient d'être donnée : l'activer ne redemande rien).
function zmLocate() {
    if (typeof TorahAxeLocation === 'undefined' || !TorahAxeLocation.isSupported()) { showToast(t('tools.zm_gps_unavailable')); return; }
    if (zmGpsBusy) return;
    zmGpsBusy = true;
    zmFound = null;
    zmRender(true);
    TorahAxeLocation.locate().then(pos => {
        if (!pos) { zmGpsBusy = false; zmFound = { error: t('tools.zm_gps_failed') }; zmRender(true); return; }
        zmReverseName(pos).then(name => {
            zmGpsBusy = false;
            const label = name || t('tools.zm_my_position');
            zmWrite(ZM_KEYS.autoPos, { lat: pos.lat, lon: pos.lon });   // la référence du suivi, s'il est activé
            const offer = !zmFollowOn();
            if (offer) zmFollowOffer = label;
            zmUsePlace({ name: label, lat: pos.lat, lon: pos.lon, elevation: 0, tz: zmDeviceTimeZone() }, true, offer);
        });
    });
}

// Réponse au volet : activer le suivi, ou « Pas maintenant ». Puis le parcours reprend (retour à l'accueil s'il venait de là).
function zmFollowAnswer(yes) {
    if (!zmFollowOffer) return;
    zmFollowOffer = null;
    if (yes) { zmWrite(ZM_KEYS.follow, true); showToast(t('tools.zm_follow_on_toast')); }
    if (zmFinishPlaceChoice()) return;
    zmRender(true);
    zmNotifCheck();
}

// Le volet du bas, juste après la localisation.
function zmFollowSheet(body) {
    if (!zmFollowOffer) return;
    const shade = zmEl('div', 'zm-sheet-shade');
    shade.onclick = (e) => { if (e.target === shade) zmFollowAnswer(false); };
    const sheet = zmEl('section', 'zm-sheet');
    sheet.id = 'zm-follow-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'zm-sheet-title');
    sheet.appendChild(zmEl('div', 'zm-sheet-grab'));
    const found = zmEl('p', 'zm-sheet-found', t('tools.zm_found', { name: zmFollowOffer }));
    found.prepend(zmLineIcon('check'));
    sheet.appendChild(found);
    // Le rond et la question forment un seul en-tête : le titre prend la place à droite de l'icône.
    const head = zmEl('div', 'zm-sheet-head');
    const icon = zmEl('div', 'zm-sheet-icon');
    icon.appendChild(zmLineIcon('nav'));
    head.appendChild(icon);
    const title = zmEl('h3', 'zm-sheet-title', t('tools.zm_follow_ask'));
    title.id = 'zm-sheet-title';
    head.appendChild(title);
    sheet.appendChild(head);
    sheet.appendChild(zmEl('p', 'zm-sheet-text', t('tools.zm_follow_ask_text')));
    const list = zmEl('ul', 'zm-sheet-list');
    [t('tools.zm_follow_point_km', { km: typeof uiDistance === 'function' ? uiDistance(ZM_MOVE_KM) : ZM_MOVE_KM }), t('tools.zm_follow_point_open'), t('tools.zm_follow_point_private')].forEach(text => {
        const li = zmEl('li', '', text);
        li.prepend(zmLineIcon('check'));
        list.appendChild(li);
    });
    sheet.appendChild(list);
    const yes = zmEl('button', 'zm-sheet-yes', t('tools.zm_follow'));
    yes.type = 'button';
    yes.id = 'zm-follow-yes';
    yes.onclick = () => zmFollowAnswer(true);
    const no = zmEl('button', 'zm-sheet-no', t('tools.zm_not_now'));
    no.type = 'button';
    no.id = 'zm-follow-no';
    no.onclick = () => zmFollowAnswer(false);
    sheet.appendChild(yes);
    sheet.appendChild(no);
    sheet.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); zmFollowAnswer(false); }
        else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === yes ? no : yes).focus(); }
    });
    shade.appendChild(sheet);
    body.appendChild(shade);
    setTimeout(() => yes.focus && yes.focus(), 0);
}

// La pastille « Suivi de position » de la carte du jour (et des cartes Chabbat et Semaine).
function zmFollowPill(hero) {
    if (!zmFollowOn() || Clock.place()) return;
    const pill = zmEl('p', 'zm-follow-pill');
    pill.appendChild(zmLineIcon('nav'));
    pill.appendChild(zmEl('span', '', t('tools.zm_follow_pill')));
    hero.appendChild(pill);
}

function zmSearch(query) {
    const q = String(query || '').trim();
    if (q.length < 2) { zmFound = { error: t('tools.zm_search_short') }; zmRender(true); return; }
    zmFound = { loading: true };
    zmShowAll = false;
    zmRender(true);
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, 8000);
    const url = ZM_GEOCODER + '?name=' + encodeURIComponent(q) + '&count=10&format=json&language=' + encodeURIComponent(zmLocale());
    fetch(url, controller ? { signal: controller.signal } : undefined)
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => {
            const list = ZmanimCore.parseGeocoding(json);
            zmFound = list.length ? list : { error: t('tools.zm_search_none', { q: q }) };
        })
        .catch(() => { zmFound = { error: t('tools.zm_search_offline') }; })
        .then(() => { clearTimeout(timeout); zmRender(true); });
}

function zmPlaceEditor(body) {
    const panel = zmEl('section', 'tool-panel zm-editor');
    panel.id = 'zm-editor';
    panel.appendChild(zmEl('h3', 'tool-h', t('tools.zm_where_title')));

    // La position de l'appareil d'abord : le choix le plus simple, puis, s'il est fait, le suivi des déplacements.
    if (zmPlaceIsGps() && !zmGpsBusy) {
        const card = zmEl('div', 'zm-gps-card');
        const here = zmEl('button', 'zm-gps-row');
        here.type = 'button';
        here.id = 'zm-gps';
        here.setAttribute('aria-label', t('tools.zm_gps_refresh_aria', { name: zmPlace.name || t('tools.zm_my_position') }));
        here.onclick = zmLocate;
        const icon = zmEl('span', 'zm-gps-icon');
        icon.appendChild(zmLineIcon('nav'));
        here.appendChild(icon);
        const text = zmEl('span', 'zm-gps-text');
        text.appendChild(zmEl('strong', '', t('tools.zm_my_position')));
        text.appendChild(zmEl('small', '', t('tools.zm_gps_current', { name: zmPlace.name || t('tools.zm_my_position') })));
        here.appendChild(text);
        card.appendChild(here);
        const follow = zmEl('button', 'zm-follow-row');
        follow.type = 'button';
        follow.id = 'zm-follow';
        follow.setAttribute('role', 'switch');
        follow.setAttribute('aria-checked', zmFollowOn() ? 'true' : 'false');
        follow.onclick = zmToggleFollow;
        const ftext = zmEl('span', 'zm-gps-text');
        ftext.appendChild(zmEl('strong', '', t('tools.zm_follow')));
        ftext.appendChild(zmEl('small', '', t('tools.zm_follow_short', { km: typeof uiDistance === 'function' ? uiDistance(ZM_MOVE_KM) : ZM_MOVE_KM })));
        follow.appendChild(ftext);
        follow.appendChild(zmEl('span', 'zm-switch'));
        card.appendChild(follow);
        panel.appendChild(card);
    } else {
        const gps = zmEl('button', 'zm-gps-main');
        gps.type = 'button';
        gps.id = 'zm-gps';
        gps.disabled = zmGpsBusy;
        gps.onclick = zmLocate;
        const icon = zmEl('span', 'zm-gps-icon');
        icon.appendChild(zmLineIcon('nav'));
        gps.appendChild(icon);
        const text = zmEl('span', 'zm-gps-text');
        text.appendChild(zmEl('strong', '', t('tools.zm_gps')));
        text.appendChild(zmEl('small', '', zmGpsBusy ? t('tools.zm_gps_busy') : t('tools.zm_gps_sub')));
        gps.appendChild(text);
        panel.appendChild(gps);
    }

    panel.appendChild(zmEl('p', 'zm-or', t('tools.zm_or')));

    // Recherche d'une localité
    const form = zmEl('form', 'zm-search');
    form.setAttribute('role', 'search');
    form.onsubmit = (e) => { e.preventDefault(); zmSearch(input.value); };
    const input = zmEl('input', 'zm-search-input');
    input.type = 'search';
    input.id = 'zm-search';
    input.placeholder = t('tools.zm_search_placeholder');
    input.setAttribute('aria-label', t('tools.zm_search_title'));
    input.autocomplete = 'off';
    input.enterKeyHint = 'search';
    input.maxLength = 80;
    const go = zmEl('button', 'zm-search-go');
    go.type = 'submit';
    go.setAttribute('aria-label', t('tools.zm_search_go'));
    go.appendChild(zmLineIcon('search'));
    form.appendChild(input);
    form.appendChild(go);
    panel.appendChild(form);
    if (zmFollowOn()) panel.appendChild(zmEl('p', 'tool-small zm-follow-pause-note', t('tools.zm_follow_pause_note')));
    const results = zmEl('div', 'zm-results');
    results.setAttribute('aria-live', 'polite');
    if (zmFound && zmFound.loading) results.appendChild(zmEl('p', 'tool-small', t('tools.zm_loading')));
    else if (zmFound && zmFound.error) results.appendChild(zmEl('p', 'tool-msg', zmFound.error));
    else if (Array.isArray(zmFound)) {
        (zmShowAll ? zmFound : zmFound.slice(0, ZM_SHOWN)).forEach(r => {
            const b = zmEl('button', 'zm-result');
            b.type = 'button';
            b.appendChild(zmEl('strong', '', r.place.name));
            b.appendChild(zmEl('small', '', [r.detail, zmPlaceLabel(r.place)].filter(Boolean).join(' — ')));
            b.onclick = () => zmUsePlace(r.place);
            results.appendChild(b);
        });
        if (!zmShowAll && zmFound.length > ZM_SHOWN) {
            const more = zmEl('button', 'tool-history-chip zm-more', t('tools.zm_more_results', { n: zmFound.length - ZM_SHOWN }));
            more.type = 'button';
            more.onclick = () => { zmShowAll = true; zmRender(true); };
            results.appendChild(more);
        }
    }
    panel.appendChild(results);

    // Favoris : des pastilles (toucher le nom pour l'utiliser, ✕ pour le retirer), et « Ajouter » pour le lieu courant
    const canAdd = zmPlace && !zmIsFavorite(zmPlace);
    if (zmFavs.length || canAdd) {
        panel.appendChild(zmEl('h4', 'zm-favs-title', t('tools.zm_favs_title')));
        const chips = zmEl('div', 'zm-fav-chips');
        zmFavs.forEach(f => {
            const chip = zmEl('span', 'zm-fav-chip');
            const pick = zmEl('button', 'zm-fav-pick', '★ ' + (f.name || t('tools.zm_place_unnamed')));
            pick.type = 'button';
            pick.title = zmPlaceLabel(f);
            pick.onclick = () => zmUsePlace(f);
            const del = zmEl('button', 'zm-fav-del', '✕');
            del.type = 'button';
            del.setAttribute('aria-label', t('tools.zm_fav_remove', { name: f.name || '' }));
            del.onclick = () => { zmFavs = zmFavs.filter(x => x !== f); zmWrite(ZM_KEYS.favs, zmFavs); zmRender(true); };
            chip.appendChild(pick);
            chip.appendChild(del);
            chips.appendChild(chip);
        });
        if (canAdd) {
            const fav = zmEl('button', 'zm-fav-add', '☆ ' + t('tools.zm_fav_add_name', { name: zmPlace.name || t('tools.zm_place_unnamed') }));
            fav.type = 'button';
            fav.id = 'zm-fav-add';
            fav.onclick = zmToggleFavorite;
            chips.appendChild(fav);
        }
        panel.appendChild(chips);
    }

    // Coordonnées : n'importe quel point de la Terre
    const details = zmEl('details', 'zm-manual');
    details.appendChild(zmEl('summary', '', t('tools.zm_manual_title')));
    details.appendChild(zmEl('p', 'tool-small', t('tools.zm_manual_note')));
    const fields = {};
    [['name', 'text', 'zm_f_name'], ['lat', 'number', 'zm_f_lat'], ['lon', 'number', 'zm_f_lon'], ['elevation', 'number', 'zm_f_elevation']].forEach(([id, type, key]) => {
        const wrap = zmEl('div', 'tool-field');
        const label = zmEl('label', '', t('tools.' + key));
        const f = zmEl('input', 'tool-input');
        f.id = 'zm-f-' + id;
        f.type = type;
        if (type === 'number') { f.step = 'any'; f.inputMode = 'decimal'; }
        if (id === 'name') f.maxLength = 60;
        label.htmlFor = f.id;
        fields[id] = f;
        wrap.appendChild(label);
        wrap.appendChild(f);
        details.appendChild(wrap);
    });
    const tzWrap = zmEl('div', 'tool-field');
    const tzLabel = zmEl('label', '', t('tools.zm_f_tz'));
    const tz = zmEl('input', 'tool-input');
    tz.id = 'zm-f-tz';
    tz.setAttribute('list', 'zm-tz-list');
    tz.value = zmDeviceTimeZone();
    tzLabel.htmlFor = tz.id;
    tzWrap.appendChild(tzLabel);
    tzWrap.appendChild(tz);
    const datalist = zmEl('datalist');
    datalist.id = 'zm-tz-list';
    try { (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : []).forEach(name => { const o = document.createElement('option'); o.value = name; datalist.appendChild(o); }); } catch (e) { /* liste absente : saisie libre */ }
    tzWrap.appendChild(datalist);
    details.appendChild(tzWrap);
    const use = zmEl('button', 'btn', t('tools.zm_f_use'));
    use.type = 'button';
    use.onclick = () => {
        if (!fields.lat.value || !fields.lon.value) { showToast(t('tools.zm_place_invalid')); return; }
        // L'altitude se saisit en pieds avec les unités américaines.
        zmUsePlace({ name: fields.name.value.trim(), lat: fields.lat.value, lon: fields.lon.value, elevation: (fields.elevation.value || 0) * (typeof UI_US === 'boolean' && UI_US ? 0.3048 : 1), tz: tz.value.trim() });
    };
    details.appendChild(use);
    panel.appendChild(details);
    body.appendChild(panel);
}

// --- Navigation de date -----------------------------------------------------------------------------------------------------------------
let zmCalOpen = false;       // le calendrier (grégorien et hébraïque) est déplié
let zmCalMonth = null;       // le mois affiché { year, month }
let zmCalView = 'days';       // 'days' : les jours du mois ; 'greg' : le choix du mois et de l'année ; 'heb' : le choix du mois et de l'année hébraïques
let zmPickYear = null;       // l'année affichée dans le choix (grégorienne ou hébraïque selon zmCalView)

function zmHebrewOfCivil(d) {
    return HebrewCalendarCore.hebrewFromFixed(HebrewCalendarCore.fixedOfGregorian(d.year, d.month, d.day));
}
function zmHebrewMonthName(h) { return zmHe ? HebrewCalendarCore.monthHebrew(h.year, h.month) : hcalMonthName(h.year, h.month); }

// « 13 nov. 2026 » et, dessous, « 4 Kislev 5787 »
function zmDateButtonTexts() {
    const lang = zmLocale();
    const dt = new Date(Date.UTC(zmDate.year, zmDate.month - 1, zmDate.day));
    let civil = zmIso(zmDate);
    try { civil = new Intl.DateTimeFormat(lang, { weekday: zmView !== 'week' ? 'long' : 'short', day: 'numeric', month: 'short', year: zmView !== 'week' ? undefined : 'numeric', timeZone: 'UTC' }).format(dt); } catch (e) { /* format par défaut */ }
    let hebrew = '';
    if (zmSupported(zmDate)) {
        const h = zmHebrewOfCivil(zmDate);
        hebrew = zmHe ? HebrewCalendarCore.hebrewNumeral(h.day) + ' ' + zmHebrewMonthName(h) + ' ' + HebrewCalendarCore.hebrewNumeral(h.year) : h.day + ' ' + zmHebrewMonthName(h) + ' ' + h.year;
    }
    return { civil: civil, hebrew: hebrew };
}

function zmDateNav(body) {
    const nav = zmEl('div', 'zm-datenav');
    const prev = zmEl('button', 'zm-nav-btn', '‹');
    prev.type = 'button';
    prev.id = 'zm-prev';
    prev.setAttribute('aria-label', t('tools.zm_prev_day'));
    prev.onclick = () => { zmDate = zmShift(zmDate, -1); zmRender(true); };
    const next = zmEl('button', 'zm-nav-btn', '›');
    next.type = 'button';
    next.id = 'zm-next';
    next.setAttribute('aria-label', t('tools.zm_next_day'));
    next.onclick = () => { zmDate = zmShift(zmDate, 1); zmRender(true); };
    // Le champ « date » natif reste dans la page (invisible) : il garde la valeur et sert de point d'entrée programmatique ; l'affichage et le choix
    // passent par le bouton ci-dessous et le calendrier de l'application, qui montre aussi les dates hébraïques (le sélecteur du système ne le peut pas).
    const pick = zmEl('input', 'zm-datepick-hidden');
    pick.type = 'date';
    pick.id = 'zm-date';
    pick.value = zmIso(zmDate);
    pick.min = HebrewCalendarCore.GREGORIAN_MIN + '-01-01';
    pick.max = HebrewCalendarCore.GREGORIAN_MAX + '-12-31';
    pick.tabIndex = -1;
    pick.setAttribute('aria-hidden', 'true');
    pick.onchange = () => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pick.value);
        if (m) { zmDate = { year: +m[1], month: +m[2], day: +m[3] }; zmCalOpen = false; zmRender(true); }
    };
    const texts = zmDateButtonTexts();
    const open = zmEl('button', 'zm-datebtn');
    open.type = 'button';
    open.id = 'zm-datebtn';
    open.setAttribute('aria-label', t('tools.zm_pick_date'));
    open.setAttribute('aria-expanded', zmCalOpen ? 'true' : 'false');
    open.appendChild(zmEl('strong', '', texts.civil));
    if (texts.hebrew) { const he = zmEl('small', '', texts.hebrew); if (zmHe) he.lang = 'he'; open.appendChild(he); }
    open.onclick = () => {
        zmCalOpen = !zmCalOpen;
        zmCalView = 'days';
        zmCalMonth = { year: zmDate.year, month: zmDate.month };
        zmRender(true);
    };
    const today = zmEl('button', 'zm-today', zmHe ? ZM_HE.today : t('tools.zm_today'));
    today.type = 'button';
    today.id = 'zm-today';
    today.disabled = zmSameDay(zmDate, zmToday());
    today.onclick = () => { zmDate = zmToday(); zmCalOpen = false; zmRender(true); };
    nav.appendChild(prev);
    nav.appendChild(open);
    nav.appendChild(next);
    nav.appendChild(today);
    nav.appendChild(pick);
    body.appendChild(nav);
    if (zmCalOpen && zmSupported(zmDate)) zmCalendar(body);
}

// Passer au mois d'avant (-1) ou d'après (+1) : faux au-delà des années que l'application sait calculer.
function zmCalShift(delta) {
    const C = HebrewCalendarCore;
    const cur = zmCalMonth || { year: zmDate.year, month: zmDate.month };
    let y = cur.year, m = cur.month + delta;
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    if (y < C.GREGORIAN_MIN || y > C.GREGORIAN_MAX) return false;
    zmCalMonth = { year: y, month: m };
    zmRender(true);
    return true;
}

// Une flèche qui répète son pas tant qu'on l'appuie, de plus en plus vite (un appui bref ne fait qu'un pas). `step` rend faux quand il ne peut plus avancer.
// Le calendrier est redessiné à chaque pas : le bouton touché disparaît, d'où l'arrêt sur le document et non sur le bouton.
const zmHold = { timer: null, fired: false };
function zmHoldStop() { clearTimeout(zmHold.timer); zmHold.timer = null; }
function zmHoldable(btn, step) {
    btn.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return;
        zmHold.fired = false;
        zmHoldStop();
        let wait = 140;
        const tick = () => {
            if (!step()) { zmHoldStop(); return; }
            zmHold.fired = true;
            wait = Math.max(45, wait - 10);
            zmHold.timer = setTimeout(tick, wait);
        };
        zmHold.timer = setTimeout(tick, 450);
        const stop = () => {
            zmHoldStop();
            document.removeEventListener('pointerup', stop);
            document.removeEventListener('pointercancel', stop);
            setTimeout(() => { zmHold.fired = false; }, 0);
        };
        document.addEventListener('pointerup', stop);
        document.addEventListener('pointercancel', stop);
    });
    btn.addEventListener('contextmenu', ev => ev.preventDefault());
    btn.onclick = () => { if (zmHold.fired) { zmHold.fired = false; return; } step(); };
}

// Le choix du mois et de l'année : grégorien (douze mois) ou hébraïque (les mois de l'année, avec Adar I et II les années embolismiques).
// Un appui sur un mois revient au calendrier, sur ce mois (pour l'hébraïque : sur le mois grégorien où il commence).
function zmCalPicker(panel) {
    const C = HebrewCalendarCore;
    const heb = zmCalView === 'heb';
    const min = heb ? C.HEBREW_MIN : C.GREGORIAN_MIN, max = heb ? C.HEBREW_MAX : C.GREGORIAN_MAX;
    if (zmPickYear === null) zmPickYear = zmCalMonth.year;
    zmPickYear = Math.min(max, Math.max(min, zmPickYear));
    const year = zmPickYear;
    const setYear = n => { zmPickYear = Math.min(max, Math.max(min, n)); zmRender(true); };
    const stepYear = d => { if (year + d < min || year + d > max) return false; setYear(year + d); return true; };

    const head = zmEl('div', 'zm-cal-head');
    const mk = (id, label, aria, d) => { const b = zmEl('button', 'zm-cal-nav', label); b.type = 'button'; b.id = id; b.setAttribute('aria-label', aria); zmHoldable(b, () => stepYear(d)); return b; };
    head.appendChild(mk('zm-pick-prev', '‹', t('tools.zm_cal_year_prev'), -1));
    const mid = zmEl('div', 'zm-cal-title');
    mid.appendChild(zmEl('small', '', t(heb ? 'tools.zm_cal_heb_label' : 'tools.zm_cal_greg_label')));
    const input = zmEl('input', 'zm-cal-year');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.maxLength = 4;
    input.id = 'zm-pick-year';
    input.value = String(year);
    input.setAttribute('aria-label', t('tools.zm_cal_year'));
    input.onfocus = () => input.select();
    input.onkeydown = ev => { if (ev.key === 'Enter') input.blur(); };
    input.onchange = () => { const n = parseInt(input.value, 10); if (isFinite(n)) setYear(n); else zmRender(true); };
    mid.appendChild(input);
    if (heb) mid.appendChild(zmEl('small', 'zm-cal-year-he', C.hebrewNumeral(year)));
    head.appendChild(mid);
    head.appendChild(mk('zm-pick-next', '›', t('tools.zm_cal_year_next'), 1));
    panel.appendChild(head);

    const grid = zmEl('div', 'zm-cal-months');
    const cur = zmCalMonth;
    const todayDate = zmToday();
    const choose = (y, m) => { zmCalMonth = { year: y, month: m }; zmCalView = 'days'; zmPickYear = null; zmRender(true); };
    if (heb) {
        C.monthsOf(year).forEach(m => {
            const b = zmEl('button', 'zm-cal-month', zmHebrewMonthName({ year: year, month: m.id }));
            b.type = 'button';
            const g = C.hebrewToGregorian(year, m.id, 1);
            if (!g) b.disabled = true;
            else {
                b.dataset.month = m.id;
                const h = C.hebrewFromFixed(C.fixedOfGregorian(cur.year, cur.month, 15));
                if (h.year === year && h.month === m.id) b.classList.add('is-selected');
                b.onclick = () => choose(g.year, g.month);
            }
            grid.appendChild(b);
        });
    } else {
        for (let m = 1; m <= 12; m++) {
            let name = String(m);
            try { name = new Intl.DateTimeFormat(zmLocale(), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, m - 1, 1))); } catch (e) { /* numéro du mois */ }
            const b = zmEl('button', 'zm-cal-month', name);
            b.type = 'button';
            b.dataset.month = String(m);
            if (cur.year === year && cur.month === m) b.classList.add('is-selected');
            else if (todayDate.year === year && todayDate.month === m) b.classList.add('is-today');
            b.onclick = () => choose(year, m);
            grid.appendChild(b);
        }
    }
    panel.appendChild(grid);
    const back = zmEl('button', 'zm-cal-back', t('tools.zm_cal_back'));
    back.type = 'button';
    back.onclick = () => { zmCalView = 'days'; zmPickYear = null; zmRender(true); };
    panel.appendChild(back);
}

// Le calendrier d'un mois : le jour civil en grand, le jour hébraïque en petit dessous ; un point marque Roch 'Hodesh et les fêtes.
function zmCalendar(body) {
    const C = HebrewCalendarCore;
    if (!zmCalMonth) zmCalMonth = { year: zmDate.year, month: zmDate.month };
    const { year, month } = zmCalMonth;
    const israel = profileIsrael(zmPlace);
    const panel = zmEl('section', 'zm-cal');
    panel.id = 'zm-cal';
    if (zmCalView !== 'days') { zmCalPicker(panel); body.appendChild(panel); return; }
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    // l'en-tête : « novembre 2026 » et les mois hébraïques couverts
    const head = zmEl('div', 'zm-cal-head');
    const mk = (id, label, aria, delta) => { const b = zmEl('button', 'zm-cal-nav', label); b.type = 'button'; b.id = id; b.setAttribute('aria-label', aria); zmHoldable(b, () => zmCalShift(delta)); return b; };
    head.appendChild(mk('zm-cal-prev', '‹', t('tools.zm_cal_prev'), -1));
    const title = zmEl('div', 'zm-cal-title');
    let monthName = year + '-' + String(month).padStart(2, '0');
    try { monthName = new Intl.DateTimeFormat(zmLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1))); } catch (e) { /* format par défaut */ }
    // Le mois et l'année : un bouton qui ouvre le choix grégorien ; les mois hébraïques dessous ouvrent le choix hébraïque.
    const openPick = (view) => { zmCalView = view; zmPickYear = view === 'heb' ? C.hebrewFromFixed(C.fixedOfGregorian(year, month, 15)).year : year; zmRender(true); };
    const titleBtn = zmEl('button', 'zm-cal-title-btn');
    titleBtn.type = 'button';
    titleBtn.id = 'zm-cal-title-btn';
    titleBtn.setAttribute('aria-label', t('tools.zm_cal_pick_month'));
    titleBtn.appendChild(zmEl('strong', '', monthName));
    titleBtn.appendChild(zmEl('span', 'zm-cal-caret', '▾'));
    titleBtn.onclick = () => openPick('greg');
    title.appendChild(titleBtn);
    const hFirst = C.hebrewFromFixed(C.fixedOfGregorian(year, month, 1));
    const hLast = C.hebrewFromFixed(C.fixedOfGregorian(year, month, daysInMonth));
    const yearText = (h) => zmHe ? C.hebrewNumeral(h.year) : String(h.year);
    let range = zmHebrewMonthName(hFirst);
    if (hFirst.month !== hLast.month || hFirst.year !== hLast.year) range = (hFirst.year !== hLast.year ? zmHebrewMonthName(hFirst) + ' ' + yearText(hFirst) : zmHebrewMonthName(hFirst)) + ' – ' + zmHebrewMonthName(hLast) + ' ' + yearText(hLast);
    else range += ' ' + yearText(hFirst);
    const sub = zmEl('button', 'zm-cal-sub-btn', range);
    sub.type = 'button';
    sub.id = 'zm-cal-sub-btn';
    sub.setAttribute('aria-label', t('tools.zm_cal_pick_hebrew'));
    if (zmHe) sub.lang = 'he';
    sub.onclick = () => openPick('heb');
    title.appendChild(sub);
    head.appendChild(title);
    head.appendChild(mk('zm-cal-next', '›', t('tools.zm_cal_next'), 1));
    panel.appendChild(head);
    // les jours de la semaine, du dimanche au samedi (la semaine hébraïque : Chabbat est la dernière colonne)
    const grid = zmEl('div', 'zm-cal-grid');
    const dayLetters = zmHe ? ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'] : [0, 1, 2, 3, 4, 5, 6].map(d => {
        try { return new Intl.DateTimeFormat(zmLocale(), { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + d))); } catch (e) { return ''; }
    });
    dayLetters.forEach((l, i) => { const e = zmEl('span', 'zm-cal-dow' + (i === 6 ? ' is-shabbat' : ''), l); grid.appendChild(e); });
    const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    for (let i = 0; i < offset; i++) grid.appendChild(zmEl('span', 'zm-cal-empty', ''));
    const today = zmToday();
    for (let d = 1; d <= daysInMonth; d++) {
        const fixed = C.fixedOfGregorian(year, month, d);
        const info = C.dayInfo(fixed, israel);
        const h = info.hebrew;
        const cell = zmEl('button', 'zm-cal-day');
        cell.type = 'button';
        cell.dataset.date = zmIso({ year: year, month: month, day: d });
        if (C.weekdayOf(fixed) === 6) cell.classList.add('is-shabbat');
        if (zmSameDay({ year: year, month: month, day: d }, today)) cell.classList.add('is-today');
        if (zmSameDay({ year: year, month: month, day: d }, zmDate)) { cell.classList.add('is-selected'); cell.setAttribute('aria-current', 'date'); }
        if (info.feasts.length || info.roshChodesh) cell.classList.add('is-feast');
        cell.appendChild(zmEl('span', 'zm-cal-civil', String(d)));
        const he = zmEl('span', 'zm-cal-he', h.day === 1 ? zmHebrewMonthName(h) : C.hebrewNumeral(h.day));
        he.lang = 'he';
        cell.appendChild(he);
        cell.setAttribute('aria-label', zmIso({ year: year, month: month, day: d }) + ' · ' + h.day + ' ' + hcalMonthName(h.year, h.month) + ' ' + h.year);
        cell.onclick = () => { zmDate = { year: year, month: month, day: d }; zmCalOpen = false; zmRender(true); };
        grid.appendChild(cell);
    }
    panel.appendChild(grid);
    body.appendChild(panel);
}

// --- Les informations du jour ---------------------------------------------------------------------------------------------------------------
// Israël ou diaspora (le domicile choisi, sinon le lieu enregistré) ? (la paracha de la semaine diffère parfois de la diaspora : js/sedraCore.js)
function zmStoredIsrael() {
    if (Clock.place()) return profileIsrael(Clock.place());
    try { return profileIsrael(ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null'))); } catch (e) { return profileIsrael(null); }
}

function zmTehilimText(h, plan) {
    const r = ZmanimCore.tehilimPart(h, plan);
    if (!r) return '';
    if (r.length === 3) return r[0] + ' (' + r[1] + '–' + r[2] + ')';
    return r[0] + '–' + r[1];
}

// Le premier psaume du jour (le 119e est coupé en deux : on arrive au 119e).
function zmTehilimStart(h, plan) {
    const r = ZmanimCore.tehilimPart(h, plan);
    return r ? r[0] : 1;
}

function zmParashaText(date) {
    if (!zmParasha) return null;
    const indices = TorahCore.parashaForDate(zmParasha.calendar, new Date(date.year, date.month - 1, date.day), zmStoredIsrael());
    if (!indices || !indices.length) return null;
    return indices.map(k => zmParasha.parashot.parashot[k][zmHe ? 'he' : 'fr']).join(' – ');
}

// Un jour en hébreu : « יום שישי ד׳ כסלו » (le nom du jour, puis la date hébraïque en lettres).
const ZM_WEEKDAYS_HE = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
function zmHebrewDay(date) {
    const fixed = zmFixed(date);
    const h = HebrewCalendarCore.hebrewFromFixed(fixed);
    return ZM_WEEKDAYS_HE[HebrewCalendarCore.weekdayOf(fixed)] + ' ' + HebrewCalendarCore.hebrewNumeral(h.day) + ' ' + HebrewCalendarCore.monthHebrew(h.year, h.month);
}

// Les horaires triés d'un jour pour la mise en avant du prochain : [{ key, ms }].
// Deux horaires ne s'affichent que dans certains cas : la fin du jeûne les jours de jeûne, et le début de la Chéma du soir (7,083°) quand il
// diffère de la sortie des étoiles choisie (profil Rav Ovadia) ; sinon c'est la même heure, déjà dite dans les usages de « Tzeit haCokhavim ».
function zmRowShown(key, show) {
    if (key === 'fastEnd') return !!show.fastDay;
    if (key === 'shemaNight') return !!show.shemaNight;
    return true;
}
function zmTimeline(z, show) {
    const keys = ['alot', 'misheyakir', 'netz', 'shemaMa', 'shemaGra', 'tefilaMa', 'tefilaGra', 'chatzot', 'minchaGedola', 'minchaKetana', 'plagMa', 'plag', 'shkia', 'tzeit', 'shemaNight', 'fastEnd', 'rabbenuTam', 'chatzotLayla'];
    return keys.filter(key => zmRowShown(key, show)).map(key => ({ key, ms: ZmanimCore.rounded(z, key) })).filter(e => e.ms !== null).sort((a, b) => a.ms - b.ms);
}

function zmZmanName(key, short) {
    const name = zmL(ZM_LABEL[key], 'zm_n_' + ZM_LABEL[key]);
    if (key === 'shemaMa' || key === 'tefilaMa') return short ? zmL('ma') : name + ' · ' + zmL('ma');
    if (key === 'shemaGra' || key === 'tefilaGra' || key === 'plag') return short ? zmL('gra') : name + ' · ' + zmL('gra');
    if (key === 'plagMa') return short ? zmL('ma') : name + ' · ' + zmL('ma');
    return name;
}

// Libellés courts de la maquette : les explications conservent les noms traditionnels.
function zmDayName(key) {
    const names = { alot: tx('Aube'), misheyakir: tx('Talit & Téfilines'), netz: tx('Lever du soleil'), shema: tx('Fin du Chéma'), tefila: tx('Fin de la téfila'), chatzot: tx('Hatsot'), guedola: tx('Minha guédola'), ketana: tx('Minha kétana'), plag: tx('Plag hamin’ha'), shkia: tx('Coucher du soleil'), tzeit: tx('Sortie des étoiles'), tam: tx('Rabbénou Tam') };
    return !zmHe && zmLocale().startsWith('fr') && names[ZM_LABEL[key]] ? names[ZM_LABEL[key]] : zmZmanName(key);
}

// --- Le jour ----------------------------------------------------------------------------------------------------------------------------
function zmDay(body) {
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const israel = profileIsrael(zmPlace);
    const fixed = zmFixed(zmDate);
    const info = C.dayInfo(fixed, israel);
    const h = info.hebrew;
    const z = Z.zmanim(zmPlace, zmDate.year, zmDate.month, zmDate.day, zmOpts);
    if (info.feasts.some(f => f.id === 'tichabav')) z.fastEnd = z.fastEndAv;   // Ticha Béav : pas le réglage des jeûnes mineurs
    const isToday = zmSameDay(zmDate, zmToday());
    const now = Clock.now();
    const fastDay = info.feasts.some(f => f.kind === 'fast');   // la fin des jeûnes ne s'affiche que les jours de jeûne
    const shemaNight = ZmanimCore.rounded(z, 'shemaNight');
    const show = { fastDay: fastDay, shemaNight: shemaNight !== null && shemaNight !== ZmanimCore.rounded(z, 'tzeit') };
    const timeline = zmTimeline(z, show);
    const next = isToday ? timeline.filter(e => e.ms > now)[0] : null;

    // — La carte du jour —
    const hero = zmEl('section', 'zm-hero');
    hero.id = 'zm-hero';
    if (zmHe) hero.classList.add('is-he');
    const heroTop = zmEl('div', 'zm-hero-top');
    heroTop.appendChild(zmEl('p', 'zm-hero-greg', hcalGregorianText(fixed, { year: undefined })));
    // Le même bouton conserve le choix du lieu et tous ses réglages.
    const placeButton = body.querySelector('#zm-placebar');
    if (placeButton) heroTop.appendChild(placeButton);
    hero.appendChild(heroTop);
    zmFollowPill(hero);
    const dateRow = zmEl('div', 'zm-hero-dates');
    dateRow.appendChild(zmEl('h3', 'zm-hero-date', hcalHebrewText(h)));
    const he = zmEl('p', 'zm-hero-he', C.hebrewNumeral(h.day) + ' ' + C.monthHebrew(h.year, h.month));
    he.lang = 'he'; he.dir = 'rtl';
    dateRow.appendChild(he);
    hero.appendChild(dateRow);
    const badges = zmEl('div', 'zm-badges');
    info.feasts.forEach(f => badges.appendChild(zmEl('span', 'zm-badge is-feast', '🕯️ ' + t('tools.hcal_f_' + C.feastNameId(f.id, fixed, israel) + '_name'))));
    if (info.roshChodesh) badges.appendChild(zmEl('span', 'zm-badge is-feast', '🌙 ' + (zmHe ? ZM_HE.rosh_chodesh : t('tools.hcal_roch_hodesh'))));
    if (info.omer) badges.appendChild(zmEl('span', 'zm-badge', '🔢 ' + (info.omer === 1 ? t('tools.hcal_omer_day_1') : t('tools.hcal_omer_day', { n: info.omer }))));
    if (C.weekdayOf(fixed) === 6) badges.appendChild(zmEl('span', 'zm-badge is-feast', '✡️ ' + zmL('shabbat')));
    const tachanun = Z.tachanunStatus(fixed, israel);
    if (badges.childElementCount) hero.appendChild(badges);
    if (isToday && z.tzeit !== null && now >= Z.rounded(z, 'tzeit') && zmSupported(zmShift(zmDate, 1))) {
        const tomorrow = C.dayInfo(fixed + 1, israel).hebrew;
        hero.appendChild(zmEl('p', 'zm-hero-note', '🌙 ' + t('tools.zm_since_nightfall', { date: hcalHebrewText(tomorrow) })));
    }
    hero.appendChild(zmSunTrack(z, isToday ? now : null));
    if (next) {
        const line = zmEl('p', 'zm-next');
        line.appendChild(zmEl('span', 'zm-next-label', zmL('next')));
        line.appendChild(zmEl('strong', '', zmDayName(next.key) + ' · ' + zmTime(next.ms)));
        line.appendChild(zmEl('span', 'zm-next-in', zmIn(next.ms - now)));
        hero.appendChild(line);
    }
    // Le résumé précède le lieu détaillé, les notifications et la navigation.
    body.prepend(hero);

    // Le vendredi et le samedi, un raccourci vers la vue Chabbat
    if (isToday && (C.weekdayOf(fixed) === 5 || C.weekdayOf(fixed) === 6)) zmShabbatBanner(body);
    // la veille de Pessah : l'encadré du 'hamets, là où ses horaires comptent
    zmHametsCard(body, fixed, h, israel);
    zmTimesList(body, z, { isToday: isToday, now: now, next: next, show: show });
    const status = zmEl('p', 'tool-small zm-day-status', tachanun === 'no' ? zmL('no_tachanun') : tachanun === 'morning' ? zmL('tachanun_morning') : zmL('tachanun'));
    status.prepend(zmLineIcon('check'));
    if (zmHe) { status.dir = 'rtl'; status.lang = 'he'; }
    body.appendChild(status);
    const extra = zmEl('section', 'zm-day-extra');
    const heading = zmEl('h3', 'zm-extra-title', zmHe ? 'מידע נוסף' : tx('Repères du jour'));
    extra.appendChild(heading);
    const hours = zmEl('section', 'zm-info-card zm-hours-card');
    const title = zmEl('h4', 'zm-info-title', zmHe ? ZM_HE.hours : tx('Heure zmanit'));
    title.prepend(zmLineIcon('clock'));
    hours.appendChild(title);
    hours.appendChild(zmEl('p', 'zm-info-caption', zmHe ? 'אורך שעה זמנית היום' : tx('La durée d’une heure selon chaque méthode.')));
    const values = zmEl('dl', 'zm-hours-values');
    [['gra', z.shaaGra], ['ma', z.shaaMa]].forEach(([opinion, minutes]) => {
        const value = zmEl('div', '');
        value.appendChild(zmEl('dt', '', opinion === 'gra' ? zmL('gra') : zmL('ma')));
        const duration = minutes == null ? '—' : Math.floor(minutes + 1e-9) + (zmHe ? ' דק׳' : ' min');
        value.appendChild(zmEl('dd', '', duration));
        values.appendChild(value);
    });
    hours.appendChild(values);
    if (zmHe) { extra.dir = 'rtl'; extra.lang = 'he'; }
    extra.appendChild(hours);
    zmLevanaCard(extra, h);
    body.appendChild(extra);
}

// Les lignes « Début de : … » et « Fin de : … » d'un horaire (null s'il n'y en a pas).
function zmUseEl(id, show) {
    const box = zmEl('div', 'zm-r-use');
    if (ZM_USE_BEGIN.includes(id)) box.appendChild(zmUseLine('tools.zm_use_begin', 'tools.zm_ub_' + id + (id === 'tzeit' && show && show.shemaNight ? '_split' : '')));
    if (ZM_USE_END.includes(id)) box.appendChild(zmUseLine('tools.zm_use_end', 'tools.zm_ue_' + id));
    if (id === 'tam') box.appendChild(zmEl('p', '', t('tools.zm_use_tam')));
    return box.childElementCount ? box : null;
}
function zmUseLine(labelKey, textKey) {
    const p = zmEl('p', '');
    p.appendChild(zmEl('strong', '', t(labelKey) + ' '));
    p.appendChild(document.createTextNode(t(textKey)));
    return p;
}

// Les horaires du jour en une seule liste : le passé estompé, le prochain mis en valeur, un repère « maintenant ».
// L'explication de chaque horaire s'ouvre au toucher (ou reste affichée si le réglage le demande).
function zmTimesList(body, z, state) {
    const card = zmEl('section', 'zm-list' + (zmHe ? ' is-he' : ''));
    card.id = 'zm-list';
    if (zmHe) card.dir = 'rtl';
    let markerPlaced = !state.isToday;
    ZM_GROUPS.forEach(group => {
        const heading = zmEl('h3', 'zm-list-title', !zmHe && zmLocale().startsWith('fr') && group.id === 'night' ? tx('Soirée') : zmL(group.id, 'zm_g_' + group.id));
        heading.prepend(zmLineIcon(group.id));
        card.appendChild(heading);
        group.rows.filter(row => zmRowShown(row[0], state.show)).forEach(row => {
            const allPassed = state.isToday && row.every(key => zmPassed(z, key, state.now));
            if (!markerPlaced && !allPassed) {
                markerPlaced = true;
                card.appendChild(zmEl('div', 'zm-nowmark', (zmHe ? 'עכשיו' : t('tools.zm_now')) + ' · ' + zmTime(state.now)));
            }
            const isNext = !!state.next && row.indexOf(state.next.key) !== -1;
            const r = zmEl('button', 'zm-r' + (isNext ? ' is-next' : '') + (allPassed ? ' is-past' : '') + (zmExplain ? ' is-open' : ''));
            r.type = 'button';
            const name = zmEl('strong', 'zm-r-name', zmDayName(row[0]));
            if (isNext) name.prepend(zmEl('span', 'zm-r-next-label', zmL('next')));
            if (zmHe) name.lang = 'he';
            r.appendChild(name);
            const times = zmEl('div', 'zm-r-times');
            const values = [];
            row.forEach(key => {
                const cell = zmEl('span', 'zm-r-time');
                if (row.length === 2) {
                    const opinion = zmEl('small', '', zmHe ? zmZmanName(key, true) : (key.endsWith('Ma') ? 'MA' : tx('Gra')));
                    opinion.title = zmZmanName(key, true);
                    opinion.setAttribute('aria-label', zmZmanName(key, true));
                    cell.appendChild(opinion);
                }
                const value = zmEl('b', '', zmTime(ZmanimCore.rounded(z, key)));
                value.dir = 'ltr';
                if (ZmanimCore.rounded(z, key) === null) value.title = t('tools.zm_none_title');
                cell.appendChild(value);
                times.appendChild(cell);
                values.push({ el: value, key: key });
            });
            r.appendChild(times);
            if (!zmHe) {
                if (!ZM_NO_DESC.includes(ZM_LABEL[row[0]])) r.appendChild(zmEl('em', 'zm-r-desc', t('tools.zm_d_' + ZM_LABEL[row[0]])));
                const use = zmUseEl(ZM_LABEL[row[0]], state.show);
                if (use) r.appendChild(use);
                r.setAttribute('aria-expanded', zmExplain ? 'true' : 'false');
                r.appendChild(zmEl('p', 'zm-r-precision', t('tools.zm_precision')));
            }
            // Un appui ouvre l'explication et montre les secondes ; un second referme. Si les explications restent affichées (réglage), il ne change que les secondes.
            r.onclick = () => {
                const precise = r.classList.toggle('is-precise');
                values.forEach(v => zmShowTime(v.el, ZmanimCore.rounded(z, v.key), z[v.key], zmPlace.tz, precise, zmLocale()));
                if (zmHe) return;
                const open = zmExplain || precise;
                r.classList.toggle('is-open', open);
                r.setAttribute('aria-expanded', open ? 'true' : 'false');
            };
            card.appendChild(r);
        });
    });
    if (!markerPlaced) card.appendChild(zmEl('div', 'zm-nowmark', (zmHe ? 'עכשיו' : t('tools.zm_now')) + ' · ' + zmTime(state.now)));
    if (!zmHe) card.appendChild(zmEl('p', 'tool-small zm-use-note', t('tools.zm_use_note')));
    body.appendChild(card);
}

// --- Chabbat ---------------------------------------------------------------------------------------------------------------------------------
// La paracha d'une date : { index, name } ou null (calendrier non chargé).
function zmParashaOf(date) {
    if (!zmParasha) return null;
    const indices = TorahCore.parashaForDate(zmParasha.calendar, new Date(date.year, date.month - 1, date.day), zmStoredIsrael());
    if (!indices || !indices.length) return null;
    return { index: indices[0], name: indices.map(k => zmParasha.parashot.parashot[k][zmHe ? 'he' : 'fr']).join(' – ') };
}

// Le raccourci du vendredi et du samedi, au-dessus des horaires.
function zmShabbatBanner(body) {
    const Z = ZmanimCore;
    const s = Z.shabbatOf(zmPlace, zmDate.year, zmDate.month, zmDate.day, zmOpts);
    if (s.candles === null || s.havdalah === null) return;
    const b = zmEl('button', 'zm-banner');
    b.type = 'button';
    b.id = 'zm-banner';
    const par = zmParashaOf(s.saturday);
    const left = zmEl('span');
    left.appendChild(zmEl('small', '', zmL('shabbat')));
    left.appendChild(zmEl('strong', '', par ? par.name : zmL('shabbat')));
    b.appendChild(left);
    [[zmHe ? ZM_HE.candles : t('tools.zm_candles_short'), s.candles], [zmL('havdalah'), s.havdalah]].forEach(([label, ms]) => {
        const cell = zmEl('span', 'zm-banner-cell');
        cell.appendChild(zmEl('small', '', label));
        const v = zmEl('b', '', zmTime(ms));
        v.dir = 'ltr';
        cell.appendChild(v);
        b.appendChild(cell);
    });
    b.onclick = () => { zmView = 'shabbat'; zmRender(); };
    body.appendChild(b);
}

function zmShabbatView(body) {
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const israel = profileIsrael(zmPlace);
    const s = Z.shabbatOf(zmPlace, zmDate.year, zmDate.month, zmDate.day, zmOpts);
    if (s.candles === null || s.havdalah === null) {
        body.appendChild(zmEl('p', 'tool-msg', t('tools.zm_none_title')));
        return;
    }
    const par = zmParashaOf(s.saturday);
    zmShabbatDuo(body, s, par);
    const rows = zmEl('div', 'home-rows zm-shabbat-rows');
    if (par) {
        const b = zmEl('button', 'home-row');
        b.type = 'button';
        b.id = 'zm-read-parasha';
        const he = zmEl('span', 'zm-reading-icon');
        he.appendChild(zmLineIcon('book'));
        const text = zmEl('span');
        text.appendChild(zmEl('span', 'fr', zmHe ? 'קריאת הפרשה' : tx('Lire la paracha')));
        text.appendChild(zmEl('span', 'desc', par.name + (zmHe ? ' · תיקון קוראים' : tx(' · dans le Tikkoun'))));
        b.appendChild(he); b.appendChild(text); b.appendChild(zmEl('span', 'chev', '›'));
        b.onclick = () => openTikkounAtParasha(par.index, 'screen-tool-zmanim');
        rows.appendChild(b);
    }
    // la haftara du chabbat, selon le rite séfarade quand il diffère
    if (zmParasha && zmHaftarot) {
        const sab = HaftarotCore.sabbathInfo(TorahCore.parashaForDate(null, new Date(s.saturday.year, s.saturday.month - 1, s.saturday.day), zmStoredIsrael()), zmHaftarot, new Date(s.saturday.year, s.saturday.month - 1, s.saturday.day));
        const refs = sab && sab.haftara ? (sab.haftara.s || sab.haftara.a) : null;
        if (refs && refs.length) {
            const row = zmEl('button', 'home-row zm-haftara');
            row.type = 'button';
            row.id = 'zm-haftara';
            const he = zmEl('span', 'zm-reading-icon');
            he.appendChild(zmLineIcon('scroll'));
            const text = zmEl('span');
            text.appendChild(zmEl('span', 'fr', zmHe ? 'קריאת ההפטרה' : tx('Lire la haftara')));
            text.appendChild(zmEl('span', 'desc', HaftarotCore.refsLabel(refs) + ' · ' + (sab.haftara.s ? (zmHe ? 'נוסח ספרדי' : tx('Rite séfarade')) : (zmHe ? 'כל הנוסחים' : tx('Tous les rites'))) + (sab.why ? ' · ' + sab.why : '')));
            row.appendChild(he); row.appendChild(text); row.appendChild(zmEl('span', 'chev', '›'));
            // ouvre la haftara dans le Tanakh (livre des Prophètes), au rite affiché
            const rite = sab.haftara.s ? 's' : '';
            row.onclick = () => tanakhOpenHaftaraFrom({ refs: refs, title: par ? par.name : '', rite: rite }, 'screen-tool-zmanim');
            rows.appendChild(row);
        }
    }
    if (rows.childElementCount) {
        const title = zmEl('h3', 'zm-extra-title zm-shabbat-section', zmHe ? 'קריאות שבת' : tx('Lectures de Chabbat'));
        title.prepend(zmLineIcon('book'));
        body.appendChild(title);
        if (zmHe) { rows.dir = 'rtl'; rows.lang = 'he'; }
        body.appendChild(rows);
    }
    const extra = zmEl('section', 'zm-day-extra');
    if (zmHe) { extra.dir = 'rtl'; extra.lang = 'he'; }
    zmLevanaCard(extra, zmHebrewOfCivil(zmDate));
    if (extra.childElementCount) body.appendChild(extra);
}

// Deux temps : le résumé en tête, puis deux cartes aux horaires calculés pour le même Chabbat.
function zmShabbatDuo(body, s, par) {
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const hero = zmEl('section', 'zm-hero zm-shabbat-hero');
    hero.id = 'zm-shabbat';
    const top = zmEl('div', 'zm-hero-top');
    const isCurrent = zmSameDay(zmDate, zmToday());
    top.appendChild(zmEl('p', 'zm-hero-greg', zmHe ? ZM_HE.shabbat : (isCurrent ? tx('Chabbat à venir') : tx('Chabbat de la période'))));
    const place = body.querySelector('#zm-placebar');
    if (place) top.appendChild(place);
    hero.appendChild(top);
    zmFollowPill(hero);
    const names = zmEl('div', 'zm-hero-dates');
    names.appendChild(zmEl('h3', 'zm-hero-date', par ? par.name : zmL('shabbat')));
    const indices = zmParasha ? TorahCore.parashaForDate(zmParasha.calendar, new Date(s.saturday.year, s.saturday.month - 1, s.saturday.day), zmStoredIsrael()) : null;
    const hebrew = zmEl('span', 'zm-hero-he', indices && indices.length ? indices.map(i => zmParasha.parashot.parashot[i].he).join(' – ') : 'שבת שלום');
    hebrew.lang = 'he'; hebrew.dir = 'rtl';
    if (!zmHe) names.appendChild(hebrew);
    hero.appendChild(names);
    const h = zmHebrewOfCivil(s.saturday);
    const start = hcalGregorianText(zmFixed(s.friday), { weekday: undefined, month: s.friday.month === s.saturday.month ? undefined : 'long', year: s.friday.year === s.saturday.year ? undefined : 'numeric' });
    const end = hcalGregorianText(zmFixed(s.saturday), { weekday: undefined, year: undefined });
    const range = zmEl('p', 'zm-shabbat-range', start + '–' + end + ' · ' + (zmHe ? hcalHebrewLetters(h) : hcalHebrewText(h)));
    hero.appendChild(range);
    if (zmHe) { hero.dir = 'rtl'; hero.lang = 'he'; }
    body.prepend(hero);

    const title = zmEl('h3', 'zm-extra-title zm-shabbat-section', zmHe ? 'זמני שבת' : tx('Les horaires'));
    title.prepend(zmLineIcon('clock'));
    body.appendChild(title);
    const cards = zmEl('div', 'zm-shabbat-duo');
    if (zmHe) { cards.dir = 'rtl'; cards.lang = 'he'; }
    const candleMinutes = Z.candleMinutes(zmPlace, zmOpts.candles || 'auto');
    [
        { icon: 'flame', date: s.friday, title: zmHe ? ZM_HE.candles : tx('Allumage'), ms: s.candles, note: zmHe ? t('tools.zm_candles', { n: candleMinutes }) : tx('{candleMinutes} min avant le coucher', { candleMinutes }) },
        { icon: 'night', date: s.saturday, title: zmHe ? ZM_HE.havdalah : tx('Havdala'), ms: s.havdalah, note: zmHe ? 'צאת השבת' : tx('Sortie de Chabbat') }
    ].forEach(item => {
        const card = zmEl('section', 'zm-shabbat-tile');
        card.appendChild(zmLineIcon(item.icon));
        card.appendChild(zmEl('p', 'zm-shabbat-when', zmHe ? zmHebrewDay(item.date) : hcalGregorianText(zmFixed(item.date), { year: undefined, month: 'short' })));
        card.appendChild(zmEl('h4', '', item.title));
        const time = zmEl('strong', 'zm-shabbat-time', zmTime(item.ms));
        time.dir = 'ltr';
        card.appendChild(time);
        card.appendChild(zmEl('p', 'zm-shabbat-caption', item.note));
        cards.appendChild(card);
    });
    body.appendChild(cards);
    const saturday = Z.zmanim(zmPlace, s.saturday.year, s.saturday.month, s.saturday.day, zmOpts);
    const rt = zmEl('div', 'zm-shabbat-tam');
    rt.appendChild(zmEl('span', '', zmHe ? ZM_HE.tam : tx('Rabbénou Tam')));
    const time = zmEl('strong', '', zmTime(Z.rounded(saturday, 'rabbenuTam')));
    time.dir = 'ltr';
    rt.appendChild(time);
    if (zmHe) rt.dir = 'rtl';
    body.appendChild(rt);
}

// --- La semaine ------------------------------------------------------------------------------------------------------------------------------
// Sept jours, du dimanche au samedi : lever, fin du Chéma (Gra), coucher et sortie des étoiles. Un toucher ouvre le jour.
// Les lignes d'un jour spécial dans la vue Semaine (les éléments viennent de js/dayNotesCore.js) : une phrase par élément.
function zmWeekNoteLines(parts, candlesMs) {
    const day = n => (n === 1 ? t('tools.zm_wk_day1') : t('tools.zm_wk_dayn', { n: n }));
    return parts.map(p => {
        if (p.type === 'rc') return t('tools.zm_wk_rc', { month: hcalMonthName(p.year, p.month) }) + (p.ordinal ? ' · ' + day(p.ordinal) : '');
        if (p.type === 'hanouka') {
            if (p.last) return '🕯️ ' + t('tools.zm_wk_hanouka_last');
            const tail = p.weekday === 5 ? ' · ' + t('tools.zm_wk_before_shabbat') : p.weekday === 6 ? ' · ' + t('tools.zm_wk_after_havdala') : '';
            return '🕯️ ' + t(p.candles === 1 ? 'tools.zm_wk_hanouka_1' : 'tools.zm_wk_hanouka_n', { n: p.candles }) + tail;
        }
        if (p.type === 'eve') {
            const base = t('tools.zm_wk_eve', { name: t('tools.hcal_f_' + p.id + '_name') });
            return candlesMs ? base + ' · ' + t('tools.zm_wk_candles', { time: zmTime(candlesMs) }) : base;
        }
        return t('tools.hcal_f_' + p.nameId + '_name') + (p.ordinal ? ' · ' + day(p.ordinal) : '');
    });
}

function zmWeekView(body) {
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const fixed = zmFixed(zmDate);
    const start = fixed - C.weekdayOf(fixed);
    const todayFixed = zmFixed(zmToday());
    const cols = [['netz', tx('Lever'), 'הנץ', 'morning'], ['shemaGra', tx('Chéma · Gra'), 'ק״ש · גר״א', 'clock'], ['shkia', tx('Coucher'), 'שקיעה', 'sunset'], ['tzeit', tx('Étoiles'), 'צאת', 'night']];
    const firstDate = CalendarYearCore.fixedToGregorian(start);
    const lastDate = CalendarYearCore.fixedToGregorian(start + 6);
    const hero = zmEl('section', 'zm-hero zm-week-hero');
    hero.id = 'zm-week-hero';
    const top = zmEl('div', 'zm-hero-top');
    top.appendChild(zmEl('p', 'zm-hero-greg', zmHe ? 'השבוע שלכם' : tx('Votre semaine')));
    const place = body.querySelector('#zm-placebar');
    if (place) top.appendChild(place);
    hero.appendChild(top);
    zmFollowPill(hero);
    const dateOpts = { weekday: undefined, month: 'short', year: undefined };
    const range = hcalGregorianText(start, dateOpts) + ' – ' + hcalGregorianText(start + 6, Object.assign({}, dateOpts, { year: firstDate.year === lastDate.year ? undefined : 'numeric' }));
    hero.appendChild(zmEl('h3', 'zm-hero-date', range));
    const subtitle = zmEl('div', 'zm-week-subtitle');
    let hebrewRange = hcalHebrewText(C.hebrewFromFixed(fixed));
    if (zmSupported(firstDate) && zmSupported(lastDate)) {
        const from = C.hebrewFromFixed(start), to = C.hebrewFromFixed(start + 6);
        hebrewRange = from.year === to.year && from.month === to.month
            ? from.day + '–' + hcalHebrewText(to)
            : hcalHebrewText(from) + ' – ' + hcalHebrewText(to);
    }
    subtitle.appendChild(zmEl('span', '', hebrewRange));
    const hebrew = zmEl('span', 'zm-hero-he', hcalHebrewLetters(C.hebrewFromFixed(fixed)));
    hebrew.lang = 'he'; hebrew.dir = 'rtl';
    subtitle.appendChild(hebrew);
    hero.appendChild(subtitle);
    body.prepend(hero);

    const nav = zmEl('div', 'zm-week-nav');
    [[tx('‹ Précédente'), tx('Semaine précédente'), -7], [tx('Cette semaine'), tx('Revenir à cette semaine'), 0], [tx('Suivante ›'), tx('Semaine suivante'), 7]].forEach(([label, aria, delta]) => {
        const target = delta ? zmShift(zmDate, delta) : zmToday();
        const b = zmEl('button', 'zm-week-navbtn' + (!delta ? ' zm-week-current' : ''), zmHe ? (delta < 0 ? '‹ הקודם' : delta > 0 ? 'הבא ›' : 'השבוע') : label);
        b.type = 'button';
        b.setAttribute('aria-label', aria);
        b.disabled = !zmSupported(target);
        b.onclick = () => { zmDate = target; zmRender(); };
        nav.appendChild(b);
    });
    const tabs = body.querySelector('.zm-seg');
    body.insertBefore(nav, tabs);
    const title = zmEl('h3', 'zm-extra-title zm-shabbat-section', zmHe ? 'שבעת הימים' : tx('Les sept jours'));
    title.prepend(zmLineIcon('calendar'));
    body.appendChild(title);
    const wrap = zmEl('div', 'zm-week-wrap');
    const table = zmEl('table', 'zm-week');
    table.id = 'zm-week';
    table.setAttribute('aria-label', zmHe ? 'זמני השבוע' : tx('Horaires de la semaine'));
    if (zmHe) { table.dir = 'rtl'; table.lang = 'he'; }
    const head = zmEl('tr');
    const dayHead = zmEl('th', '');
    dayHead.appendChild(zmEl('span', '', zmHe ? 'יום' : tx('Jour')));
    dayHead.scope = 'col';
    head.appendChild(dayHead);
    cols.forEach(c => {
        const th = zmEl('th', '');
        th.scope = 'col';
        th.appendChild(zmLineIcon(c[3]));
        th.appendChild(zmEl('span', '', zmHe ? c[2] : c[1]));
        head.appendChild(th);
    });
    const thead = zmEl('thead');
    thead.appendChild(head);
    table.appendChild(thead);
    const tbody = zmEl('tbody');
    let selected = null;
    for (let i = 0; i < 7; i++) {
        const f = start + i;
        const d = CalendarYearCore.fixedToGregorian(f);
        const notes = zmSupported(d) ? DayNotesCore.notesOf(f, profileIsrael(zmPlace)) : { level: null, parts: [] };
        const tr = zmEl('tr', (f === todayFixed ? 'is-today ' : '') + (f === fixed ? 'is-selected ' : '') + (C.weekdayOf(f) === 6 ? 'is-shabbat ' : '') + (notes.level ? 'has-note lvl-' + notes.level : ''));
        const first = zmEl('td');
        const dayBtn = zmEl('button', 'zm-week-day');
        dayBtn.type = 'button';
        dayBtn.disabled = !zmSupported(d);
        dayBtn.setAttribute('aria-pressed', f === fixed ? 'true' : 'false');
        dayBtn.setAttribute('aria-controls', 'zm-week-detail');
        dayBtn.setAttribute('aria-label', zmHe ? 'בחירת ' + hcalGregorianText(f, { year: undefined }) : tx('Voir {date}', { date: hcalGregorianText(f, { year: undefined }) }));
        dayBtn.appendChild(zmEl('strong', '', hcalGregorianText(f, { weekday: 'short', day: 'numeric', month: undefined, year: undefined })));
        if (zmSupported(d)) {
            const hd = C.hebrewFromFixed(f);
            const label = f === todayFixed ? (zmHe ? ZM_HE.today : t('tools.zm_today')) : zmHe ? C.hebrewNumeral(hd.day) + ' ' + C.monthHebrew(hd.year, hd.month) : hd.day + ' ' + hcalMonthName(hd.year, hd.month);
            dayBtn.appendChild(zmEl('small', '', label));
        }
        dayBtn.onclick = () => { zmDate = { year: d.year, month: d.month, day: d.day }; zmRender(true); const pick = toolEl('zm-week').querySelector('[aria-pressed="true"]'); if (pick) pick.focus({ preventScroll: true }); };
        first.appendChild(dayBtn);
        tr.appendChild(first);
        const z = zmSupported(d) ? Z.zmanim(zmPlace, d.year, d.month, d.day, zmOpts) : null;
        const noteLines = zmWeekNoteLines(notes.parts, z ? Z.rounded(z, 'candles') : null);
        if (f === fixed) selected = { z: z, notes: noteLines };
        cols.forEach(c => {
            const td = zmEl('td', '', z ? zmTime(Z.rounded(z, c[0])) : '—');
            td.dir = 'ltr';
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
        // Un jour spécial : une ligne pleine largeur sous ses horaires, avec un liseré qui dit son importance (Yom Tov, fête, Roch 'Hodech ou veille).
        if (notes.level) {
            const noteRow = zmEl('tr', 'zm-week-note lvl-' + notes.level);
            const cell = zmEl('td');
            cell.colSpan = cols.length + 1;
            noteLines.forEach(line => cell.appendChild(zmEl('div', '', line)));
            noteRow.appendChild(cell);
            tbody.appendChild(noteRow);
        }
    }
    table.appendChild(tbody);
    wrap.appendChild(table);
    body.appendChild(wrap);
    const detail = zmEl('section', 'zm-week-detail');
    detail.id = 'zm-week-detail';
    detail.setAttribute('aria-live', 'polite');
    if (zmHe) { detail.dir = 'rtl'; detail.lang = 'he'; }
    const detailTop = zmEl('div', 'zm-week-detail-top');
    detailTop.appendChild(zmEl('h4', '', hcalGregorianText(fixed, { year: undefined })));
    const h = C.hebrewFromFixed(fixed);
    detailTop.appendChild(zmEl('span', '', zmHe ? C.hebrewNumeral(h.day) + ' ' + C.monthHebrew(h.year, h.month) : h.day + ' ' + hcalMonthName(h.year, h.month)));
    detail.appendChild(detailTop);
    detail.appendChild(zmEl('p', 'zm-week-detail-sub', selected && selected.notes.length ? selected.notes.join(' · ') : zmHe ? 'ארבעת זמני היום' : tx('Les quatre repères de la journée')));
    const values = zmEl('dl', 'zm-week-values');
    cols.forEach(c => {
        const item = zmEl('div', '');
        item.appendChild(zmEl('dt', '', zmHe ? c[2] : c[1]));
        const time = zmEl('dd', '', selected && selected.z ? zmTime(Z.rounded(selected.z, c[0])) : '—');
        time.dir = 'ltr';
        item.appendChild(time);
        values.appendChild(item);
    });
    detail.appendChild(values);
    const all = zmEl('button', 'zm-week-all', zmHe ? 'כל זמני היום ›' : tx('Tous les horaires du jour ›'));
    all.type = 'button';
    all.onclick = () => { zmView = 'day'; zmRender(); };
    detail.appendChild(all);
    body.appendChild(detail);
    // Le raccourci vise toujours le samedi de la semaine affichée, même après un changement de sélection.
    if (zmSupported(lastDate)) {
        const s = Z.shabbatOf(zmPlace, lastDate.year, lastDate.month, lastDate.day, zmOpts);
        if (s.candles !== null || s.havdalah !== null) {
            const banner = zmEl('button', 'zm-week-shabbat');
            banner.type = 'button';
            banner.appendChild(zmLineIcon('flame'));
            const text = zmEl('span', '');
            const par = zmParashaOf(s.saturday);
            text.appendChild(zmEl('strong', '', zmL('shabbat') + (par ? ' · ' + par.name : '')));
            const caption = zmEl('small', '');
            caption.appendChild(document.createTextNode((zmHe ? ZM_HE.candles : tx('Allumage ven.')) + ' '));
            const candles = zmEl('b', '', zmTime(s.candles)); candles.dir = 'ltr'; caption.appendChild(candles);
            caption.appendChild(document.createTextNode(' · ' + (zmHe ? ZM_HE.havdalah : tx('Sortie sam.')) + ' '));
            const havdalah = zmEl('b', '', zmTime(s.havdalah)); havdalah.dir = 'ltr'; caption.appendChild(havdalah);
            text.appendChild(caption);
            banner.appendChild(text);
            if (zmHe) { banner.dir = 'rtl'; banner.lang = 'he'; }
            banner.onclick = () => { zmDate = s.saturday; zmView = 'shabbat'; zmRender(); };
            body.appendChild(banner);
        }
    }
}

// --- Les réglages ----------------------------------------------------------------------------------------------------------------------------
function zmSettings(body) {
    body.appendChild(zmEl('h3', 'home-section-title', tx('Affichage')));
    const display = zmEl('div', 'zm-set-card zm-set-rows');
    display.appendChild(sdSwitch(tx('Noms des horaires en hébreu'), zmHe, on => zmSetLang(on)));
    display.appendChild(sdSwitch(tx('Toujours afficher les explications'), zmExplain, on => zmSetExplain(on)));
    body.appendChild(display);
    zmOptions(body);
    zmReminders(body);
}

// --- Le 'hamets, la veille de Pessah -----------------------------------------------------------------------------------------------------------
// Le 14 Nisan : jusqu'à quelle heure manger puis brûler le 'hamets, selon trois usages (ZmanimCore.hametsTimes). Si le 14 tombe un Chabbat, on brûle le vendredi.
// La veille au soir : bédikat 'hamets (jeudi soir si le 14 tombe un Chabbat).
function zmHametsCard(body, fixed, h, israel) {
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const weekday = C.weekdayOf(fixed);
    const tomorrow = zmSupported(zmShift(zmDate, 1)) ? C.hebrewFromFixed(fixed + 1) : null;
    const isEve = h.month === 'Nisan' && h.day === 14;
    const fridayBeforeShabbatEve = !!tomorrow && tomorrow.month === 'Nisan' && tomorrow.day === 14 && weekday === 5;
    const bedikaTonight = !!tomorrow && tomorrow.month === 'Nisan' && ((tomorrow.day === 14 && C.weekdayOf(fixed + 1) !== 6) || (tomorrow.day === 13 && C.weekdayOf(fixed + 1) === 5));
    if (bedikaTonight) {
        const z = Z.zmanim(zmPlace, zmDate.year, zmDate.month, zmDate.day, zmOpts);
        const thursday = tomorrow.day === 13;
        const note = zmEl('section', 'zm-hamets-note');
        note.id = 'zm-bedika';
        const time = zmTime(Z.rounded(z, 'tzeit'));
        const text = zmEl('p', '', '🕯️ ' + (zmHe ? 'בדיקת חמץ הערב, מצאת הכוכבים (' + time + ')' : t(thursday ? 'tools.zm_hamets_bedika_thursday' : 'tools.zm_hamets_bedika', { time: time })));
        if (zmHe) { text.lang = 'he'; text.dir = 'rtl'; }
        note.appendChild(text);
        body.appendChild(note);
    }
    if (!isEve && !fridayBeforeShabbatEve) return;
    const times = Z.hametsTimes(zmPlace, zmDate.year, zmDate.month, zmDate.day);
    const shabbat = isEve && weekday === 6;
    const burnOnly = fridayBeforeShabbatEve;
    const card = zmEl('section', 'zm-hamets');
    card.id = 'zm-hamets';
    if (zmHe) card.dir = 'rtl';
    card.appendChild(zmEl('h3', 'zm-hamets-title', '🫓 ' + (zmHe ? 'ערב פסח: חמץ' : t(burnOnly ? 'tools.zm_hamets_burn_title' : 'tools.zm_hamets_title'))));
    const grid = zmEl('div', 'zm-hamets-grid');
    const head = (text) => { const e = zmEl('span', 'zm-hamets-head', text); if (zmHe) e.lang = 'he'; return e; };
    grid.appendChild(zmEl('span', 'zm-hamets-head', ''));
    if (!burnOnly) grid.appendChild(head(zmHe ? 'אכילת חמץ' : t('tools.zm_hamets_eat')));
    if (!shabbat) grid.appendChild(head(zmHe ? 'ביעור חמץ' : t('tools.zm_hamets_burn')));
    [['posen', 'הרב פוזן'], ['ovadia', 'הרב עובדיה יוסף'], ['habad', 'חב״ד']].forEach(([id, he]) => {
        const name = zmEl('strong', 'zm-hamets-name', zmHe ? he : t('tools.zm_hamets_' + id));
        if (zmHe) { name.lang = 'he'; name.dir = 'rtl'; }
        grid.appendChild(name);
        const time = (ms) => { const e = zmEl('span', 'zm-hamets-time', zmTime(ms)); e.dir = 'ltr'; return e; };
        if (!burnOnly) grid.appendChild(time(times[id].eat));
        if (!shabbat) grid.appendChild(time(times[id].burn));
    });
    grid.style.setProperty('--cols', String(1 + (burnOnly || shabbat ? 1 : 2)));
    card.appendChild(grid);
    if (shabbat && !zmHe) card.appendChild(zmEl('p', 'tool-small', t('tools.zm_hamets_shabbat')));
    else if (!zmHe) card.appendChild(zmEl('p', 'tool-small', t('tools.zm_hamets_note')));
    body.appendChild(card);
}

function zmPassed(z, key, now) {
    const ms = ZmanimCore.rounded(z, key);
    return ms !== null && ms <= now;
}

// --- L'arc du soleil ----------------------------------------------------------------------------------------------------------------------
// Icônes de trait identiques au vocabulaire visuel de la maquette, sans dépendance réseau.
function zmLineIcon(name) {
    const paths = {
        pin: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
        morning: ['M12 2v2m-7 1 1.5 1.5M2 12h2m16 0h2m-4.5-5.5L19 5M3 17h18M3 21h18M7 17a5 5 0 0 1 10 0M12 8v5m-3-3 3-3 3 3'],
        day: ['M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42'],
        night: ['M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z'],
        check: ['M20 6 9 17l-5-5'],
        nav: ['M3 11 22 2l-9 19-2-8-8-2Z'],
        search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-5-5'],
        clock: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2'],
        info: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.01'],
        flame: ['M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-6 0 3 2 4 2 4s2-4 1-9Z'],
        book: ['M12 7v14M3 3h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v17h-5a4 4 0 0 0-4 1 4 4 0 0 0-4-1H3Z'],
        scroll: ['M8 3h11a3 3 0 0 1 0 6h-2M5 3a3 3 0 0 1 3 3v12a3 3 0 0 0 6 0v-1h5V6M5 3a3 3 0 0 0 0 6h3M11 21h6a2 2 0 0 0 2-2v-2'],
        calendar: ['M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M7 14h2m3 0h2m3 0h.01M7 18h2m3 0h2'],
        sunset: ['M12 2v5m-3-3 3 3 3-3M5 8l1.5 1.5M2 14h2m16 0h2m-4.5-4.5L19 8M3 18h18M3 22h18M7 18a5 5 0 0 1 10 0']
    };
    const svg = zmSvg('svg', { viewBox: '0 0 24 24', class: 'zm-line-icon', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    (paths[name] || []).forEach(d => svg.appendChild(zmSvg('path', { d: d })));
    return svg;
}

// Repère compact : les horaires restent lisibles sans réduire un dessin et ses légendes.
function zmSunTrack(z, now) {
    const wrap = zmEl('div', 'zm-suntrack');
    if (z.netz === null || z.shkia === null || z.shkia <= z.netz) return wrap;
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', t('tools.zm_arc_aria', { rise: zmTime(ZmanimCore.rounded(z, 'netz')), set: zmTime(ZmanimCore.rounded(z, 'shkia')) }));
    const rail = zmEl('div', 'zm-suntrack-rail');
    rail.setAttribute('aria-hidden', 'true');
    if (now !== null) {
        const fraction = Math.max(0, Math.min(1, (now - z.netz) / (z.shkia - z.netz)));
        rail.style.setProperty('--zm-day-progress', (fraction * 100).toFixed(2) + '%');
        rail.appendChild(zmEl('span', 'zm-suntrack-progress'));
        if (now >= z.netz && now <= z.shkia) {
            const sun = zmEl('span', 'zm-suntrack-sun');
            sun.appendChild(zmLineIcon('day'));
            rail.appendChild(sun);
        }
    }
    wrap.appendChild(rail);
    const labels = zmEl('div', 'zm-suntrack-labels');
    ['netz', 'shkia'].forEach(key => {
        const label = zmEl('span', '');
        label.appendChild(zmEl('span', '', !zmHe && zmLocale().startsWith('fr') ? (key === 'netz' ? tx('Lever') : tx('Coucher')) : zmZmanName(key)));
        const time = zmEl('b', '', zmTime(ZmanimCore.rounded(z, key)));
        time.dir = 'ltr';
        label.appendChild(time);
        labels.appendChild(label);
    });
    wrap.appendChild(labels);
    return wrap;
}

const ZM_SVG = 'http://www.w3.org/2000/svg';
function zmSvg(tag, attrs) {
    const el = document.createElementNS(ZM_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    return el;
}

// De netz à shkia : un arc, le midi solaire au sommet ; un point pour le soleil d'aujourd'hui. Sans lever ni coucher (nuit polaire), pas d'arc.
function zmArc(z, now) {
    const wrap = zmEl('div', 'zm-arc');
    if (z.netz === null || z.shkia === null) return wrap;
    const W = 320, H = 118, X0 = 24, X1 = 296, BASE = 92, TOP = 18;
    const svg = zmSvg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': t('tools.zm_arc_aria', { rise: zmTime(ZmanimCore.rounded(z, 'netz')), set: zmTime(ZmanimCore.rounded(z, 'shkia')) }) });
    const pointAt = (frac) => [X0 + (X1 - X0) * frac, BASE - (BASE - TOP) * Math.sin(Math.PI * frac)];
    let path = '';
    for (let i = 0; i <= 48; i++) { const [x, y] = pointAt(i / 48); path += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    svg.appendChild(zmSvg('line', { x1: 8, y1: BASE, x2: W - 8, y2: BASE, class: 'zm-arc-horizon' }));
    svg.appendChild(zmSvg('path', { d: path, class: 'zm-arc-path' }));
    const span = z.shkia - z.netz;
    [['shemaGra', 'zm-arc-dot'], ['tefilaGra', 'zm-arc-dot'], ['chatzot', 'zm-arc-dot is-noon'], ['minchaGedola', 'zm-arc-dot'], ['minchaKetana', 'zm-arc-dot'], ['plag', 'zm-arc-dot']].forEach(([key, cls]) => {
        if (z[key] === null) return;
        const [x, y] = pointAt((z[key] - z.netz) / span);
        svg.appendChild(zmSvg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: cls.indexOf('is-noon') !== -1 ? 4 : 2.5, class: cls }));
    });
    if (now !== null && now >= z.netz && now <= z.shkia) {
        const [x, y] = pointAt((now - z.netz) / span);
        svg.appendChild(zmSvg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 9, class: 'zm-arc-sun-halo' }));
        svg.appendChild(zmSvg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 5.5, class: 'zm-arc-sun' }));
    }
    [[X0, 'netz', 'start'], [(X0 + X1) / 2, 'chatzot', 'middle'], [X1, 'shkia', 'end']].forEach(([x, key, anchor]) => {
        const text = zmSvg('text', { x: x, y: 111, class: 'zm-arc-label', 'text-anchor': anchor });
        text.textContent = zmTime(ZmanimCore.rounded(z, key));
        svg.appendChild(text);
    });
    wrap.appendChild(svg);
    return wrap;
}

// --- Chabbat et Birkat haLevana ------------------------------------------------------------------------------------------------------------------
function zmShabbatCard(body, israel) {
    const Z = ZmanimCore;
    const s = Z.shabbatOf(zmPlace, zmDate.year, zmDate.month, zmDate.day, zmOpts);
    if (s.candles === null || s.havdalah === null) return;
    const card = zmEl('section', 'zm-shabbat');
    card.id = 'zm-shabbat';
    if (zmHe) card.dir = 'rtl';
    card.appendChild(zmEl('small', '', zmL('shabbat')));
    const parasha = zmParashaText(s.saturday);
    if (parasha) {
        const name = zmEl('strong', 'zm-shabbat-name', parasha);
        if (zmHe) { name.lang = 'he'; name.dir = 'rtl'; }
        card.appendChild(name);
    }
    const dayOf = (d) => zmHe ? zmHebrewDay(d) : hcalGregorianText(zmFixed(d), { weekday: 'long', day: 'numeric', month: 'long', year: undefined });
    const grid = zmEl('div', 'zm-shabbat-grid');
    [['🕯️', zmHe ? ZM_HE.candles : t('tools.zm_candles', { n: Z.candleMinutes(zmPlace, zmOpts.candles || 'auto') }), s.candles, s.friday], ['✨', zmL('havdalah'), s.havdalah, s.saturday]].forEach(([icon, label, ms, date]) => {
        const cell = zmEl('div', 'zm-shabbat-cell');
        cell.appendChild(zmEl('span', 'zm-shabbat-icon', icon));
        cell.appendChild(zmEl('small', '', label));
        const big = zmEl('strong', '', zmTime(ms));
        big.dir = 'ltr';
        cell.appendChild(big);
        const when = zmEl('small', '', dayOf(date));
        if (zmHe) { when.lang = 'he'; when.dir = 'rtl'; }
        cell.appendChild(when);
        grid.appendChild(cell);
    });
    card.appendChild(grid);
    body.appendChild(card);
}

function zmLevanaCard(body, h) {
    const Z = ZmanimCore;
    // La fenêtre du mois en cours, ou du suivant si elle est passée : on cherche parmi le molad du mois courant et du suivant.
    const months = HebrewCalendarCore.monthsOf(h.year);
    const index = months.findIndex(m => m.id === h.month);
    const candidates = [];
    if (index >= 0) {
        candidates.push([h.year, months[index].id]);
        if (index + 1 < months.length) candidates.push([h.year, months[index + 1].id]);
        else candidates.push([h.year + 1, 'Tishri']);
    }
    const dayEnd = Z.localToUtc(zmPlace.tz, zmDate.year, zmDate.month, zmDate.day, 0);
    for (const [year, month] of candidates) {
        const win = Z.levanaWindow(year, month, zmOpts.levanaWait || 7);
        const evenings = Z.levanaEvenings(zmPlace, win, zmOpts);
        if (!evenings) continue;
        const last = Z.localToUtc(zmPlace.tz, evenings.last.year, evenings.last.month, evenings.last.day, 23);
        if (last < dayEnd) continue;
        const fmt = (d) => hcalGregorianText(zmFixed(d), { weekday: undefined, year: undefined, month: 'long', day: 'numeric' });
        const card = zmEl('section', 'zm-levana');
        card.id = 'zm-levana';
        if (body.classList.contains('zm-day-extra')) {
            card.classList.add('zm-info-card');
            const title = zmEl('h4', 'zm-info-title', zmL('levana'));
            title.prepend(zmLineIcon('night'));
            card.appendChild(title);
            const range = zmEl('div', 'zm-levana-range');
            [[zmHe ? 'החל מ־' : tx('À partir du soir du'), evenings.first], [zmHe ? 'עד ערב' : tx('Jusqu’au soir du'), evenings.last]].forEach(([label, date]) => {
                const item = zmEl('div', '');
                item.appendChild(zmEl('small', '', label));
                item.appendChild(zmEl('strong', '', fmt(date)));
                range.appendChild(item);
            });
            card.appendChild(range);
            const help = zmEl('details', 'zm-info-help');
            help.appendChild(zmEl('summary', '', zmHe ? 'פרטים על התקופה' : tx('Comprendre cette période')));
            help.appendChild(zmEl('p', '', t('tools.zm_levana_note')));
            card.appendChild(help);
        } else {
            card.appendChild(zmEl('small', '', '🌒 ' + zmL('levana')));
            card.appendChild(zmEl('strong', '', t('tools.zm_levana_window', { from: fmt(evenings.first), to: fmt(evenings.last) })));
            card.appendChild(zmEl('span', 'tool-small', t('tools.zm_levana_note')));
        }
        body.appendChild(card);
        return;
    }
}

// --- Les opinions ---------------------------------------------------------------------------------------------------------------------------------
// --- Les rappels (notifications de l'iPhone) ------------------------------------------------------------------------------------------------------
function zmRemLoad() {
    try { zmRem = ZmanimReminderCore.normalize(JSON.parse(localStorage.getItem('zmanimReminders') || 'null')); } catch (e) { zmRem = ZmanimReminderCore.defaults(); }
}
// Enregistre les réglages et reprogramme les notifications (annule les anciennes) : sans effet hors de l'app iPhone.
function zmRemSave() {
    zmWrite('zmanimReminders', zmRem);
    zmResched();
}
function zmResched() {
    try { if (typeof TorahAxeNotifications !== 'undefined' && TorahAxeNotifications.scheduleZmanim) TorahAxeNotifications.scheduleZmanim(); } catch (e) { /* sans rappels : le reste fonctionne */ }
}
function zmRemRerender() {
    zmRender(true);
}

// --- Proposition d'activer les notifications ---------------------------------------------------------------------------------------------------
// À la première ouverture des Zmanim avec un lieu enregistré, dans l'app iPhone : une carte propose d'activer les rappels (la fenêtre du système
// n'apparaît qu'une fois, autant la déclencher au bon moment). La réponse (« Activer » ou « Plus tard ») est retenue : la carte ne revient pas.
const ZM_NOTIF_ASKED = 'zmanimNotifAsked';
function zmNotifAsked() { try { return localStorage.getItem(ZM_NOTIF_ASKED) === '1'; } catch (e) { return true; } }
function zmNotifMarkAsked() { try { localStorage.setItem(ZM_NOTIF_ASKED, '1'); } catch (e) { /* stockage indisponible */ } }

function zmNotifCheck() {
    if (zmNotifOffer || !zmPlace || zmNotifAsked()) return;
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported || !TorahAxeNotifications.isSupported()) return;
    if (!zmRem) zmRemLoad();
    if (zmRem.on) { zmNotifMarkAsked(); return; }
    TorahAxeNotifications.permission().then(state => {
        if (state === 'denied') { zmNotifMarkAsked(); return; }   // refusées dans les réglages de l'iPhone : inutile de proposer
        zmNotifOffer = true;
        zmRender(true);
    });
}

function zmNotifCard(body) {
    if (!zmNotifOffer) return;
    const card = zmEl('section', 'tool-panel zm-notif-offer');
    card.id = 'zm-notif-offer';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', t('tools.zm_notif_title'));
    card.appendChild(zmEl('h3', 'tool-h', '🔔 ' + t('tools.zm_notif_title')));
    card.appendChild(zmEl('p', 'tool-small', t('tools.zm_notif_text')));
    const actions = zmEl('div', 'zm-actions');
    const yes = zmEl('button', 'btn', t('tools.zm_notif_yes'));
    yes.type = 'button';
    yes.id = 'zm-notif-yes';
    yes.onclick = () => {
        yes.disabled = true;
        TorahAxeNotifications.enableZmanim().then(ok => {
            zmNotifMarkAsked();
            zmNotifOffer = false;
            if (!zmRem) zmRemLoad();
            zmRem.on = ok;
            zmRemSave();
            showToast(t(ok ? 'tools.zm_notif_done' : 'tools.zm_rem_denied'));
            zmRender(true);
        });
    };
    const later = zmEl('button', 'tool-history-chip', t('tools.zm_notif_later'));
    later.type = 'button';
    later.id = 'zm-notif-later';
    later.onclick = () => { zmNotifMarkAsked(); zmNotifOffer = false; zmRender(true); };
    actions.appendChild(yes);
    actions.appendChild(later);
    card.appendChild(actions);
    body.appendChild(card);
}

// Un rappel réglé par une liste déroulante : une ligne (js/app/ui-rows.js), ajoutée à la liste de lignes en cours au bas de `parent`
// (créée au besoin) ; la précision entre parenthèses du libellé passe en sous-titre.
function zmRemList(parent) {
    const last = parent.lastElementChild;
    if (last && last.dataset.zmRemRows) return last;
    const list = uiList();
    list.dataset.zmRemRows = '1';
    parent.appendChild(list);
    return list;
}

function zmRemSelect(parent, id, labelText, options, current, onChange) {
    const label = uiSplitParen(labelText);
    zmRemList(parent).appendChild(uiSelectRow({
        id: id, title: label.title, sub: label.sub, options: options, value: current,
        onChange: v => { onChange(v); zmRemSave(); zmRemRerender(); }
    }));
}

function zmReminders(body) {
    if (!zmRem) zmRemLoad();
    const R = ZmanimReminderCore;
    const heading = body.appendChild(zmEl('h3', 'home-section-title', t('tools.zm_rem_title')));
    const details = zmEl('div', 'zm-set-card zm-rem');
    details.id = 'zm-rem';
    const native = typeof TorahAxeNotifications !== 'undefined' && TorahAxeNotifications.isSupported && TorahAxeNotifications.isSupported();
    uiHelp(heading, t(native ? 'tools.zm_rem_note' : 'tools.zm_rem_note_web'));

    // L'interrupteur général, et dans l'app iPhone le rappel d'essai, dans une même liste.
    const top = uiList();
    top.appendChild(uiSwitchRow({
        id: 'zm-r-on', title: t('tools.zm_rem_master'), checked: zmRem.on,
        onChange: on => {
            if (on && native) {
                TorahAxeNotifications.enableZmanim().then(ok => {
                    zmRem.on = ok;
                    if (!ok) showToast(t('tools.zm_rem_denied'));
                    zmRemSave();
                    zmRemRerender();
                });
                return;
            }
            zmRem.on = on;
            zmRemSave();
            zmRemRerender();
        }
    }));
    if (native) {
        const test = uiSplitParen(t('tools.zm_rem_test'));
        top.appendChild(uiLinkRow({
            id: 'zm-r-test', title: test.title, sub: test.sub,
            onClick: () => TorahAxeNotifications.sendTest(5).then(ok => showToast(t(ok ? 'tools.zm_rem_test_sent' : 'tools.zm_rem_denied')))
        }));
    }
    // Les téfilines ont leur propre rappel, avec le suivi du jour.
    if (typeof tfdHidden === 'function' && !tfdHidden()) {
        top.appendChild(uiLinkRow({ id: 'zm-r-tefilin', title: t('tools.tfd_link'), sub: t('tools.tfd_switch_sub'), onClick: () => { tfTab = 'suivi'; openTool('tefilin', 'screen-tool-zmanim'); } }));
    }
    details.appendChild(top);

    // Bougies
    zmRemSelect(details, 'zm-r-candles', t('tools.zm_rem_candles'),
        [['off', t('tools.zm_rem_off')]].concat(R.CANDLE_BEFORE.map(n => [n, n === 0 ? t('tools.zm_rem_now') : n === 60 ? t('tools.zm_rem_before_h') : t('tools.zm_rem_before_n', { n: n })])),
        zmRem.candles.on ? zmRem.candles.before : 'off',
        v => { if (v === 'off') zmRem.candles.on = false; else { zmRem.candles.on = true; zmRem.candles.before = Number(v); } });
    // Hanouka
    zmRemSelect(details, 'zm-r-han', t('tools.zm_rem_han'),
        [['off', t('tools.zm_rem_off')], ['on', t('tools.zm_rem_omer_tzeit')]],
        zmRem.hanouka.on ? 'on' : 'off', v => { zmRem.hanouka.on = v === 'on'; });
    // Omer
    zmRemSelect(details, 'zm-r-omer', t('tools.zm_rem_omer'),
        [['off', t('tools.zm_rem_off')], ['tzeit', t('tools.zm_rem_omer_tzeit')], ['shkia', t('tools.zm_rem_omer_shkia')]],
        zmRem.omer.on ? zmRem.omer.at : 'off',
        v => { if (v === 'off') zmRem.omer.on = false; else { zmRem.omer.on = true; zmRem.omer.at = v; } });
    zmRemSelect(details, 'zm-r-omer-morning', t('tools.zm_rem_omer_morning'),
        [['off', t('tools.zm_rem_off')], ['on', t('tools.zm_rem_omer_morning_on')]],
        zmRem.omer.morning ? 'on' : 'off', v => { zmRem.omer.morning = v === 'on'; });
    if (zmRem.omer.on) {
        zmRemSelect(details, 'zm-r-omer-text', t('tools.zm_rem_omer_text'),
            [['count', t('tools.zm_rem_omer_text_count')], ['simple', t('tools.zm_rem_omer_text_simple')]],
            zmRem.omer.text, v => { zmRem.omer.text = v; });
    }
    // Roch 'Hodesh : plusieurs moments à la fois, un interrupteur par moment ; tous éteints = pas d'alerte.
    details.appendChild(uiListHead(t('tools.zm_rem_rc')));
    const rcList = uiList();
    rcList.setAttribute('role', 'group');
    rcList.setAttribute('aria-label', t('tools.zm_rem_rc'));
    const rcSet = (when) => {
        zmRem.roshChodesh.when = R.RC_MOMENTS.filter(m => when.indexOf(m) !== -1);
        zmRem.roshChodesh.on = zmRem.roshChodesh.when.length > 0;
        zmRemSave();
        zmRemRerender();
    };
    [['eve14', t('tools.zm_rem_rc_eve14')], ['eve', t('tools.zm_rem_rc_eve')], ['morning', t('tools.zm_rem_rc_morning')]].forEach(([v, text]) => {
        const when = zmRem.roshChodesh.when;
        rcList.appendChild(uiSwitchRow({
            id: 'zm-r-rc-' + v, title: text, checked: when.indexOf(v) !== -1,
            onChange: on => rcSet(on ? when.concat([v]) : when.filter(x => x !== v))
        }));
    });
    details.appendChild(rcList);
    // Birkat haLévana
    zmRemSelect(details, 'zm-r-levana', t('tools.zm_rem_levana'),
        [['off', t('tools.zm_rem_no')], ['every', t('tools.zm_rem_levana_every')], ['ends', t('tools.zm_rem_levana_ends')]],
        zmRem.levana.on ? (zmRem.levana.every ? 'every' : 'ends') : 'off', v => { zmRem.levana.on = v !== 'off'; zmRem.levana.every = v !== 'ends'; });

    // Rappels personnalisés : les jours de la semaine, puis chaque horaire avec son décalage
    uiHelp(details.appendChild(zmEl('h3', 'tool-h', t('tools.zm_rem_custom_title'))), t('tools.zm_rem_custom_note'));
    const days = zmEl('div', 'ui-days zm-rem-days');
    days.setAttribute('role', 'group');
    days.setAttribute('aria-label', t('tools.zm_rem_days'));
    for (let d = 0; d < 7; d++) {
        const b = zmEl('button', 'tool-history-chip', t('tools.zm_rem_day_' + d));
        b.type = 'button';
        b.id = 'zm-r-day-' + d;
        b.setAttribute('aria-pressed', zmRem.days.indexOf(d) !== -1 ? 'true' : 'false');
        b.onclick = () => {
            zmRem.days = zmRem.days.indexOf(d) !== -1 ? zmRem.days.filter(x => x !== d) : zmRem.days.concat([d]).sort();
            zmRemSave();
            zmRemRerender();
        };
        days.appendChild(b);
    }
    details.appendChild(days);
    R.CUSTOM_KEYS.forEach(key => {
        zmRemSelect(details, 'zm-r-k-' + key, zmZmanName(key),
            [['off', t('tools.zm_rem_off')]].concat(R.OFFSETS.map(n => [n, n === 0 ? t('tools.zm_rem_now') : n > 0 ? t('tools.zm_rem_before_n', { n: n }) : t('tools.zm_rem_after_n', { n: -n })])),
            zmRem.custom[key] === undefined ? 'off' : zmRem.custom[key],
            v => { if (v === 'off') delete zmRem.custom[key]; else zmRem.custom[key] = Number(v); });
    });
    body.appendChild(details);
}

// Le choix du profil (usage courant / Rav Posen / Rav Ovadia Yossef) : règle d'un coup les six opinions de ZmanimCore.PROFILE_KEYS. Une ligne dans sa propre liste (js/app/ui-rows.js),
// avec sa note dessous.
function zmProfileField(parent) {
    const current = ZmanimCore.profileOf(zmOpts);
    const ids = Object.keys(ZmanimCore.PROFILES).concat(current === 'custom' ? ['custom'] : []);
    const label = uiSplitParen(t('tools.zm_s_profile'));
    const list = uiList();
    list.appendChild(uiSelectRow({
        id: 'zm-s-profile', title: label.title, sub: label.sub, stacked: true,
        options: ids.map(id => [id, t('tools.zm_o_profile_' + id)]), value: current,
        onChange: v => {
            if (!ZmanimCore.PROFILES[v]) return;
            const next = ZmanimCore.applyProfile(zmOpts, v);
            zmOpts = {};
            ZM_SETTINGS.forEach(([key, values]) => {   // comme zmLoad : seules les valeurs connues et différentes du défaut sont gardées
                if (values.includes(next[key]) && next[key] !== ZmanimCore.DEFAULTS[key]) zmOpts[key] = next[key];
            });
            zmWrite(ZM_KEYS.opts, zmOpts);
            zmResched();
            zmRender(true);
        }
    }));
    parent.appendChild(list);
}

// Les opinions de calcul : une ligne par opinion, la valeur choisie à droite (js/app/ui-rows.js).
function zmOptions(body) {
    uiHelp(body.appendChild(zmEl('h3', 'home-section-title', t('tools.zm_opts_title'))), [t('tools.zm_opts_note'), t('tools.zm_profile_note')]);
    const details = zmEl('div', 'zm-set-card');
    details.id = 'zm-options';
    zmProfileField(details);
    const list = uiList();
    ZM_SETTINGS.forEach(([key, values]) => {
        const label = uiSplitParen(t('tools.zm_s_' + key));
        const current = zmOpts[key] !== undefined ? zmOpts[key] : ZmanimCore.DEFAULTS[key];
        list.appendChild(uiSelectRow({
            id: 'zm-s-' + key, title: label.title, sub: label.sub, stacked: true,
            options: values.map(v => [v, typeof v === 'number' ? t('tools.zm_o_candles_n', { n: v }) : t('tools.zm_o_' + key + '_' + v)]),
            value: current,
            onChange: sv => {
                const v = values.find(x => String(x) === sv);
                if (v === ZmanimCore.DEFAULTS[key]) delete zmOpts[key]; else zmOpts[key] = v;
                zmWrite(ZM_KEYS.opts, zmOpts);
                zmResched();
                zmRender(true);
            }
        }));
    });
    details.appendChild(list);
    body.appendChild(details);
}

// Le suivi se vérifie à l'ouverture de l'app et à chaque retour sur l'app.
document.addEventListener('DOMContentLoaded', zmAutoFollow);
document.addEventListener('visibilitychange', () => { if (!document.hidden) zmAutoFollow(); });
