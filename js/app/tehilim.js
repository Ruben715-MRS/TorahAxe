// =========================================================================
// === TÉHILIM : CEUX DU JOUR, ET TOUT LE LIVRE (écran dédié) ===
// =========================================================================
// Ouvert depuis la carte « Téhilim du jour » de l'onglet Aujourd'hui (js/app/home.js).
// Sous la carte, « Tous les Téhilim » (openTehilimAll, aussi dans la recherche) : une page de choix (les 150 psaumes par
// livre, ou les listes par intention), puis le même écran de lecture, à la suite jusqu'au Psaume 150.
// Avant, la carte ouvrait le lecteur du Tanakh au premier psaume seulement, sans introduction,
// sans conclusion et sans borne de fin. Ici : l'introduction (Psaume 95, 1-3), les psaumes du jour
// en entier, puis la conclusion (Psaume 14, 7 + Psaume 37, 39-40).
// Deux découpages au choix (clé TEHILIM_PLAN_KEY) : par mois (défaut) ou par semaine ; les flèches montrent
// la part d'un autre jour. Le calcul est dans ZmanimCore.tehilimPart (js/zmanimCore.js) — division mensuelle
// en 30 jours, Psaume 119 coupé sur deux jours (versets 1-96 puis 97-176), jours 29 et 30 réunis quand
// le mois en a 29. Textes hébreu + français : data/tanakh/psaumes.json (Bible du Rabbinat 1899) ;
// phonétique : TranslitCore.transliterate (js/translitCore.js).
// L'écran ne montre que Introduction / Lecture / Conclusion ; tout le reste (phonétique, traduction, mise en page,
// découpage, autre jour) est dans la feuille ouverte par le bouton « Aa », en haut à droite. La présentation du texte est celle de la maquette v2 (carte beige à bordure dorée, étiquette dorée,
// hébreu large, phonétique italique olive, français gris foncé).
// Réglages propres à cet écran, gardés sur l'appareil (localStorage, clé tehilimView — distincte de
// hanoukaView et de tanakhFlow) : Phonétique et Traduction éteintes par défaut, texte continu par défaut.

let tehilimReturn = 'screen-main';
let tehilimState = null;      // { fixed, hebrew, plan, psalms: [{ n, from, to }], idx, section } ; plan : 'month', 'week' (le jour), 'all' ou 'intent' (tout le livre)
let tehilimInLibrary = false; // « Tous les Téhilim » : le retour de la lecture revient à la page de choix
let tehilimPickTab = 'all';   // l'onglet de la page de choix : 'all' ou 'intent'
let tehilimBook = null;       // data/tanakh/psaumes.json, chargé une fois
let tehilimEls = null;

// L'introduction et la conclusion, telles que confirmées (avec vocalisation) : Psaume 95, 1-3 et
// Psaume 14, 7 + Psaume 37, 39-40. Le texte des psaumes, lui, vient de psaumes.json (avec accents) ;
// ici le texte est celui des captures, sans accents, phrase par phrase.
const TEHILIM_INTRO_HE = 'לְכוּ נְרַנְּנָה לַיהוָה נָרִיעָה לְצוּר יִשְׁעֵנוּ. נְקַדְּמָה פָנָיו בְּתוֹדָה בִּזְמִירוֹת נָרִיעָה לוֹ. כִּי אֵל גָּדוֹל יְהוָה וּמֶלֶךְ גָּדוֹל עַל כָּל אֱלֹהִים';
const TEHILIM_CONCL_HE = 'מִי יִתֵּן מִצִּיּוֹן יְשׁוּעַת יִשְׂרָאֵל בְּשׁוּב יְהוָה שְׁבוּת עַמּוֹ יָגֵל יַעֲקֹב יִשְׂמַח יִשְׂרָאֵל. וּתְשׁוּעַת צַדִּיקִים מֵיהוָה מָעוּזָּם בְּעֵת צָרָה. וַיַּעְזְרֵם יְהוָה וַיְפַלְּטֵם יְפַלְּטֵם מֵרְשָׁעִים וְיוֹשִׁיעֵם כִּי חָסוּ בוֹ';

// Les psaumes du jour : [{ n, from, to }] (numéros de versets, à partir de 1). [début, fin] : chaque
// psaume en entier ; [119, début, fin] : le Psaume 119 coupé.
function tehilimDayPsalms(h, plan) {
    const r = ZmanimCore.tehilimPart(h, plan);
    if (!r) return [];
    if (r.length === 3) return [{ n: r[0], from: r[1], to: r[2] }];
    const out = [];
    for (let n = r[0]; n <= r[1]; n++) out.push({ n: n, from: 1, to: 0 });
    return out;
}

// Le découpage choisi : 'month' (le livre en un mois hébraïque, défaut) ou 'week' (en une semaine). L'accueil et le widget le suivent.
const TEHILIM_PLAN_KEY = 'torahaxe_tehilim_plan_v1';
function tehilimPlan() {
    try { return localStorage.getItem(TEHILIM_PLAN_KEY) === 'week' ? 'week' : 'month'; } catch (e) { return 'month'; }
}
function tehilimSetPlan(plan) {
    try { localStorage.setItem(TEHILIM_PLAN_KEY, plan); } catch (e) { /* valable pour cette visite */ }
    if (typeof widgetsRefresh === 'function') widgetsRefresh();
    tehilimGo(tehilimState.offset, plan);
}

// Le jour hébraïque du moment : celui de l'accueil (même lieu, même date), sinon celui de l'appareil.
function tehilimToday() {
    try {
        if (typeof homeDay === 'function') {
            const day = homeDay();
            return { fixed: day.fixed, hebrew: day.ctx.hebrew };
        }
    } catch (e) { /* repli ci-dessous */ }
    const now = Clock.now();
    const d = new Date(now);
    const fixed = CalendarYearCore.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return { fixed: fixed, hebrew: HebrewCalendarCore.hebrewFromFixed(fixed) };
}

// `plan` (facultatif) : le découpage à montrer pour cette visite, sans changer le choix enregistré (le cycle du mois, js/app/cycles.js).
function openTehilim(fromScreen, plan) {
    tehilimReturn = fromScreen || 'screen-main';
    tehilimInLibrary = false;
    showScreen('screen-tehilim', 'forward');
    tehilimGo(0, plan || tehilimPlan());
    tehilimShow(tehilimView().start);   // seulement à l'ouverture : changer de jour ou de découpage ramène à la lecture
}

// Affiche la part du jour situé à `offset` jours d'aujourd'hui (0 : aujourd'hui). `fixed` reste le jour présent : c'est lui que l'on marque « étudié ».
const TEHILIM_MAX_OFFSET = 30;
function tehilimGo(offset, plan) {
    const today = tehilimToday();
    let h = today.hebrew;
    if (offset) h = HebrewCalendarCore.hebrewFromFixed(CalendarYearCore.hebrewToFixed(h.year, h.month, h.day) + offset);
    tehilimState = { fixed: today.fixed, hebrew: h, plan: plan, offset: offset, psalms: tehilimDayPsalms(h, plan), idx: 0, section: 'read' };
    tehilimRender();
}

// --- Tous les Téhilim ----------------------------------------------------------------------------------------------
// Les cinq livres des Psaumes : [premier, dernier].
const TEHILIM_BOOKS = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]];
const TEHILIM_ROMAN = ['I', 'II', 'III', 'IV', 'V'];
// Le Tikoun Haklali fait aujourd'hui : on garde le seul jour hébraïque coché. À part du suivi d'étude (ce ne sont pas les Téhilim du jour), mais coupé avec lui.
const TEHILIM_HAKLALI_KEY = 'torahaxe_haklali_v1';
function tehilimHaklaliDone() {
    try { return studyOn() && Number(localStorage.getItem(TEHILIM_HAKLALI_KEY)) === tehilimToday().fixed; } catch (e) { return false; }
}
// Le bouton à la fin du texte (js/app/siddur.js) ; null si le suivi d'étude est coupé. Un second appui décoche.
function tehilimHaklaliButton() {
    if (!studyOn()) return null;
    const b = tehilimEl('button', 'settings-link-btn chem-read');
    b.type = 'button';
    b.id = 'sd-haklali-done';
    b.lang = UI_LANG;
    b.dir = 'ltr';
    const show = () => {
        const done = tehilimHaklaliDone();
        b.classList.toggle('is-done', done);
        b.setAttribute('aria-pressed', done ? 'true' : 'false');
        b.textContent = t(done ? 'tehilim.haklali_done' : 'tehilim.haklali_todo');
    };
    b.onclick = () => {
        try {
            if (tehilimHaklaliDone()) localStorage.removeItem(TEHILIM_HAKLALI_KEY);
            else localStorage.setItem(TEHILIM_HAKLALI_KEY, String(tehilimToday().fixed));
        } catch (e) { /* le bouton reste utilisable */ }
        show();
    };
    show();
    return b;
}
// La ligne de « Tous les Téhilim » : au retour du siddour, la page est redessinée pour montrer la marque.
function tehilimOpenHaklali() {
    openSiddurPrayer('tikoun-haklali', 'screen-tehilim');
    toolReturnActions.siddur = tehilimRenderPick;
}

// Le dernier psaume ouvert à la suite, pour « Reprendre ».
const TEHILIM_RESUME_KEY = 'torahaxe_tehilim_resume_v1';
function tehilimResume() {
    try {
        const n = Number(localStorage.getItem(TEHILIM_RESUME_KEY));
        return Number.isInteger(n) && n >= 1 && n <= 150 ? n : 0;
    } catch (e) { return 0; }
}
function tehilimSaveResume(n) {
    try { localStorage.setItem(TEHILIM_RESUME_KEY, String(n)); } catch (e) { /* valable pour cette visite */ }
}

// `psalm` (facultatif) : ouvrir directement ce psaume (« psaume 121 » dans la recherche).
function openTehilimAll(fromScreen, psalm) {
    tehilimReturn = fromScreen || 'screen-main';
    tehilimInLibrary = true;
    showScreen('screen-tehilim', 'forward');
    if (psalm) tehilimRead(psalm);
    else { tehilimPickTab = 'all'; tehilimRenderPick(); }
}

// La lecture à la suite, à partir du psaume `n`.
function tehilimRead(n) {
    const psalms = [];
    for (let i = 1; i <= 150; i++) psalms.push({ n: i, from: 1, to: 0 });
    tehilimOpenReading({ plan: 'all', psalms: psalms, idx: n - 1, section: 'read' });   // un psaume choisi s'ouvre sur son texte, pas sur l'introduction
}
// Les psaumes d'une intention (js/tehilimIntentionsData.js).
function tehilimGoIntent(id) {
    const l = TehilimIntentions.list(id);
    if (!l) return;
    tehilimOpenReading({ plan: 'intent', intent: id, psalms: l.psalms.map(n => ({ n: n, from: 1, to: 0 })), idx: 0 });
}
function tehilimOpenReading(state) {
    const today = tehilimToday();
    tehilimState = Object.assign({ fixed: today.fixed, hebrew: today.hebrew, offset: 0, section: tehilimView().start }, state);
    tehilimRender();
    tehilimToTop();
}
function tehilimToTop() {
    document.getElementById('screen-tehilim').scrollTop = 0;
    window.scrollTo(0, 0);
}

// La page de choix : « Reprendre », puis les 150 numéros par livre, ou les listes par intention.
function tehilimRenderPick() {
    tehilimState = null;
    tehilimEls = null;
    document.querySelector('#screen-tehilim .teh-head > span').textContent = t('tehilim.all_title');
    document.getElementById('tehilim-sub').textContent = t('tehilim.all_sub');
    document.getElementById('tehilim-display').classList.add('hidden');   // les réglages sont ceux de la lecture
    const body = document.getElementById('tehilim-body');
    body.textContent = '';

    const resume = tehilimResume();
    // Avec « Reprendre » : le Tikoun Haklali, qui ouvre le texte du siddour et en revient ici.
    const top = uiList();
    if (resume) top.appendChild(uiLinkRow({ id: 'tehilim-resume', title: t('tehilim.resume', { n: resume }), onClick: () => tehilimRead(resume) }));
    top.appendChild(uiLinkRow({ id: 'tehilim-haklali', title: t('tehilim.haklali'), sub: t(tehilimHaklaliDone() ? 'tehilim.haklali_done' : 'tehilim.haklali_sub'), onClick: tehilimOpenHaklali }));
    body.appendChild(top);

    const tabs = tehilimEl('div', 'teh-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('tehilim.all_title'));
    [['all', 'tehilim.pick_all'], ['intent', 'tehilim.pick_intent']].forEach(([id, label]) => {
        const b = tehilimEl('button', 'teh-tab' + (id === tehilimPickTab ? ' active' : ''), t(label));
        b.type = 'button';
        b.id = 'tehilim-pick-' + id;
        b.setAttribute('aria-pressed', id === tehilimPickTab ? 'true' : 'false');
        b.onclick = () => {
            tehilimPickTab = id;
            tehilimRenderPick();
            document.getElementById('tehilim-pick-' + id).focus({ preventScroll: true });
        };
        tabs.appendChild(b);
    });
    body.appendChild(tabs);

    if (tehilimPickTab === 'intent') {
        const list = uiList();
        TehilimIntentions.LISTS.forEach(l => list.appendChild(uiLinkRow({
            title: t('tehilim.for_' + l.id), sub: t('tehilim.psalms_list', { list: l.psalms.join(', ') }), onClick: () => tehilimGoIntent(l.id)
        })));
        body.appendChild(list);
        return;
    }
    TEHILIM_BOOKS.forEach(([a, b], i) => {
        const card = tehilimEl('section', 'teh-card teh-book');
        card.appendChild(tehilimEl('h3', 'teh-book-title', t('tehilim.book', { n: TEHILIM_ROMAN[i] })));
        const grid = tehilimEl('div', 'teh-grid');
        for (let n = a; n <= b; n++) {
            const btn = tehilimEl('button', 'teh-num' + (n === resume ? ' active' : ''), String(n));
            btn.type = 'button';
            btn.setAttribute('aria-label', t('tehilim.psalm_n', { n: n }));
            btn.onclick = () => tehilimRead(n);
            grid.appendChild(btn);
        }
        card.appendChild(grid);
        body.appendChild(card);
    });
}

function tehilimBack() {
    sdCloseSheet();
    if (tehilimInLibrary && tehilimState) { tehilimRenderPick(); tehilimToTop(); return; }
    gamesBackTo(tehilimReturn);
}

// --- Réglages d'affichage (propres à cet écran) ------------------------------------------------------------------
// Par défaut : tous les psaumes sur une page (`page`), hébreu seul (Phonétique et Traduction éteintes), avec les téamim (`taam`), texte continu, versets numérotés (`num`), ouverture sur la lecture (`start`).
const TEHILIM_VIEW_KEY = 'tehilimView';
// La taille de l'hébreu, en px (le reste du texte suit) ; 21 par défaut.
const TEHILIM_SIZES = [18, 21, 24, 28, 32, 37];
const TEHILIM_SIZE_DEFAULT = 1;
function tehilimView() {
    try {
        const v = JSON.parse(localStorage.getItem(TEHILIM_VIEW_KEY) || 'null');
        if (v && typeof v === 'object') {
            return { page: v.page !== false, tr: v.tr === true, fr: v.fr === true, int: v.int === true, num: v.num !== false, taam: v.taam !== false, start: v.start === 'intro' ? 'intro' : 'read', layout: v.layout === 'verses' ? 'verses' : 'text', size: TEHILIM_SIZES[v.size] ? v.size : TEHILIM_SIZE_DEFAULT };
        }
    } catch (e) { /* valeurs par défaut */ }
    return { page: true, tr: false, fr: false, int: false, num: true, taam: true, start: 'read', layout: 'text', size: TEHILIM_SIZE_DEFAULT };
}
function tehilimSaveView(v) {
    try { localStorage.setItem(TEHILIM_VIEW_KEY, JSON.stringify(v)); } catch (e) { /* valable pour cette visite */ }
}
function tehilimToggle(key) {
    const v = tehilimView();
    v[key] = !v[key];
    tehilimSaveView(v);
    tehilimApplyView();
    tehilimRenderReading();
}
function tehilimSetLayout(layout) {
    const v = tehilimView();
    v.layout = layout;
    tehilimSaveView(v);
    tehilimApplyView();
    tehilimRenderReading();
}
// L'onglet montré à la prochaine ouverture ; l'écran en cours ne bouge pas.
// « Tout sur une page » : les psaumes se suivent, sans « Suivant ». La lecture reste au psaume où l'on était.
function tehilimSetPage(mode) {
    const v = tehilimView();
    v.page = mode === 'all';
    tehilimSaveView(v);
    tehilimRenderReading();
}
function tehilimSetStart(start) {
    const v = tehilimView();
    v.start = start;
    tehilimSaveView(v);
}
function tehilimResize(delta) {
    const v = tehilimView();
    v.size = Math.max(0, Math.min(TEHILIM_SIZES.length - 1, v.size + delta));
    tehilimSaveView(v);
    tehilimApplyView();
}
function tehilimApplyView() {
    if (!tehilimEls) return;
    const v = tehilimView();
    tehilimEls.body.style.setProperty('--teh-k', String(TEHILIM_SIZES[v.size] / TEHILIM_SIZES[TEHILIM_SIZE_DEFAULT]));
    tehilimEls.body.classList.toggle('teh-hide-tr', !v.tr);
    tehilimEls.body.classList.toggle('teh-hide-fr', !v.fr);
    tehilimEls.body.classList.toggle('teh-hide-int', !v.int);
}

// Le jour montré et ses psaumes, en toutes lettres.
function tehilimDateText() {
    if (tehilimState.intent) return t('tehilim.for_' + tehilimState.intent);
    if (tehilimState.plan === 'all') return t('tehilim.book', { n: TEHILIM_ROMAN[tehilimBookIndex(tehilimState.psalms[tehilimState.idx].n)] });
    const h = tehilimState.hebrew;
    const text = typeof hcalHebrewText === 'function' ? hcalHebrewText(h) : h.day + ' ' + h.month + ' ' + h.year;
    if (tehilimState.plan !== 'week') return text;
    return t('tehilim.wd_' + HebrewCalendarCore.weekdayOf(CalendarYearCore.hebrewToFixed(h.year, h.month, h.day))) + ' ' + text;
}
function tehilimBookIndex(n) { return TEHILIM_BOOKS.findIndex(([a, b]) => n >= a && n <= b); }
function tehilimRenderSub() {
    const keep = text => text.replace(/ (?!·)/g, '\u00a0').replace(/·\u00a0/g, '· ');
    document.getElementById('tehilim-sub').textContent = keep(tehilimDateText()) + ' · ' + keep(tehilimRangeText());
}
function tehilimRangeText() {
    const p = tehilimState.psalms;
    if (tehilimState.intent) return t('tehilim.count', { n: p.length });
    if (tehilimState.plan === 'all') return t('tehilim.psalm_n', { n: p[tehilimState.idx].n });
    return p.length === 1 ? t('tehilim.range_one', { n: p[0].n, a: p[0].from, b: p[0].to }) : t('tehilim.range', { a: p[0].n, b: p[p.length - 1].n });
}

// La feuille « Aa » : la même que celle du Siddour (sdSheet, js/app/siddur.js). Chaque choix s'applique aussitôt, la feuille reste ouverte.
function tehilimOpenDisplay() {
    sdSheet(t('tehilim.display'), tehilimFillDisplay, document.getElementById('screen-tehilim'));
}
function tehilimFillDisplay(box) {
    const st = tehilimState;
    if (!st || !st.psalms.length) return;
    // `focus` : le bouton touché, retrouvé après le nouveau dessin.
    const redraw = focus => {
        box.textContent = '';
        tehilimFillDisplay(box);
        const again = focus && box.querySelector('[data-key="' + focus + '"]');
        if (again) again.focus({ preventScroll: true });
    };
    const segment = (label, items, current, pick) => {
        const seg = tehilimEl('div', 'teh-seg');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', t(label));
        items.forEach(([id, text]) => {
            const b = tehilimEl('button', 'teh-seg-btn' + (id === current ? ' active' : ''), t(text));
            b.type = 'button';
            b.dataset.key = id;
            b.setAttribute('aria-pressed', id === current ? 'true' : 'false');
            b.onclick = () => { pick(id); redraw(id); };
            seg.appendChild(b);
        });
        box.appendChild(seg);
    };
    const v = tehilimView();
    segment('tehilim.page_label', [['one', 'tehilim.page_one'], ['all', 'tehilim.page_all']], v.page ? 'all' : 'one', tehilimSetPage);
    box.appendChild(tehilimEl('p', 'sd-sheet-sub', t('tehilim.sheet_text')));
    const size = tehilimEl('div', 'sd-opt');
    size.appendChild(tehilimEl('span', '', t('tehilim.size')));
    const sizes = tehilimEl('div', 'sd-seg-btns');
    [['A−', 'tools.sd_smaller', -1], ['A+', 'tools.sd_bigger', 1]].forEach(([sign, label, delta]) => {
        const b = tehilimEl('button', '', sign);
        b.type = 'button';
        b.dataset.key = 'size' + delta;
        b.setAttribute('aria-label', t(label));
        b.disabled = !TEHILIM_SIZES[v.size + delta];
        b.onclick = () => { tehilimResize(delta); redraw(b.dataset.key); };
        sizes.appendChild(b);
    });
    size.appendChild(sizes);
    box.appendChild(size);
    box.appendChild(sdSwitch(t('tehilim.view_taam'), v.taam, () => tehilimToggle('taam')));
    if (!(LanguageCore.get(UI_LANG) || {}).sources) {      // ni phonétique ni traduction pour les hébréophones
        box.appendChild(sdSwitch(t('hanouka.view_tr'), v.tr, () => tehilimToggle('tr')));
        box.appendChild(sdSwitch(t('hanouka.view_fr'), v.fr, () => tehilimToggle('fr')));
    }
    box.appendChild(sdSwitch(t('tehilim.view_int'), v.int, () => { tehilimToggle('int'); note.hidden = !tehilimView().int; }));
    const note = uiListFoot(t('tehilim.int_note'));
    note.classList.add('teh-int-note');
    note.hidden = !v.int;
    box.appendChild(note);
    segment('tehilim.layout_label', [['text', 'tehilim.layout_text'], ['verses', 'tehilim.layout_verses']], v.layout, tehilimSetLayout);
    box.appendChild(sdSwitch(t('tehilim.view_num'), v.num, () => tehilimToggle('num')));
    // « Tout afficher » / « Tout masquer » : les interrupteurs ci-dessus.
    const setAll = on => {
        ['taam', 'tr', 'fr', 'int', 'num'].forEach(key => { if (!!tehilimView()[key] !== on) tehilimToggle(key); });
        redraw();
    };
    box.appendChild(uiShowHideButtons(() => setAll(true), () => setAll(false)));

    box.appendChild(tehilimEl('p', 'sd-sheet-sub', t('tehilim.sheet_psalms')));
    const library = st.plan === 'all' || st.plan === 'intent';   // tout le livre : ni découpage, ni jour
    if (!library) segment('tehilim.plan_label', [['month', 'tehilim.plan_month'], ['week', 'tehilim.plan_week']], st.plan, tehilimSetPlan);
    const pick = uiList();
    pick.appendChild(uiSelectRow({
        id: 'tehilim-start', title: t('tehilim.start_label'), value: v.start,
        options: [['intro', t('tehilim.tab_intro')], ['read', t('tehilim.tab_read')]], onChange: tehilimSetStart
    }));
    box.appendChild(pick);
    if (library) return;
    const arrow = (step, sign, label) => {
        const b = tehilimEl('button', 'teh-day-arrow', sign);
        b.type = 'button';
        b.dataset.key = 'day' + step;
        b.setAttribute('aria-label', t(label));
        b.disabled = Math.abs(st.offset + step) > TEHILIM_MAX_OFFSET;
        b.onclick = () => { tehilimGo(st.offset + step, st.plan); redraw(b.dataset.key); };
        return b;
    };
    const day = tehilimEl('div', 'sd-opt teh-day');
    const label = tehilimEl('span', 'teh-day-text');
    label.setAttribute('aria-live', 'polite');
    label.append(tehilimEl('b', '', tehilimRangeText()), tehilimEl('small', '', tehilimDateText()));
    day.append(arrow(-1, '‹', 'tehilim.day_prev'), label, arrow(1, '›', 'tehilim.day_next'));
    box.appendChild(day);
    if (st.offset) {
        const back = tehilimEl('button', 'teh-link', t('tehilim.back_today'));
        back.type = 'button';
        back.onclick = () => { tehilimGo(0, st.plan); redraw('day1'); };
        box.appendChild(back);
    }
}

// --- Construction --------------------------------------------------------------------------------------------------
function tehilimEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

function tehilimLoadBook() {
    if (tehilimBook) return Promise.resolve(tehilimBook);
    return fetch('data/tanakh/psaumes.json')
        .then(res => { if (!res.ok) throw new Error('psaumes HTTP ' + res.status); return res.json(); })
        .then(translationBook)
        .then(book => { tehilimBook = book; return book; });
}

function tehilimRender() {
    const body = document.getElementById('tehilim-body');
    body.textContent = '';
    const st = tehilimState;
    if (!st || !st.psalms.length) {
        body.appendChild(tehilimEl('p', 'omer-note', t('tools.torah_error')));
        return;
    }

    // Sous le titre : le jour et ses psaumes. Tous les réglages sont dans la feuille « Aa » (tehilimOpenDisplay).
    const head = document.querySelector('#screen-tehilim .teh-head > span');
    if (head) head.textContent = t(st.intent ? 'tehilim.title_intent' : st.plan === 'all' ? 'tehilim.all_title' : 'tehilim.title');
    document.getElementById('tehilim-display').classList.remove('hidden');
    tehilimRenderSub();

    const tabs = tehilimEl('div', 'teh-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('tehilim.title'));
    const tabIntro = tehilimEl('button', 'teh-tab', t('tehilim.tab_intro'));
    tabIntro.type = 'button';
    tabIntro.onclick = () => tehilimShow('intro');
    const tabRead = tehilimEl('button', 'teh-tab', t('tehilim.tab_read'));
    tabRead.type = 'button';
    tabRead.onclick = () => tehilimShow('read');
    const tabEnd = tehilimEl('button', 'teh-tab', t('tehilim.tab_end'));
    tabEnd.type = 'button';
    tabEnd.onclick = () => tehilimShow('end');
    tabs.append(tabIntro, tabRead, tabEnd);
    body.appendChild(tabs);

    const secIntro = tehilimEl('section', 'teh-sec');
    const introCard = tehilimEl('div', 'teh-card teh-gold');
    introCard.appendChild(tehilimEl('span', 'teh-label', t('tehilim.intro_label')));
    const introBox = tehilimEl('div', '');
    introCard.appendChild(introBox);
    secIntro.appendChild(introCard);
    const introNav = tehilimEl('div', 'teh-nav');
    const startBtn = tehilimEl('button', '', t('tehilim.start_read'));
    startBtn.type = 'button';
    startBtn.onclick = () => tehilimShow('read');
    introNav.appendChild(startBtn);
    secIntro.appendChild(introNav);
    body.appendChild(secIntro);

    const secRead = tehilimEl('section', 'teh-sec');
    const readCard = tehilimEl('div', 'teh-card');
    readCard.appendChild(tehilimEl('span', 'teh-badge', st.intent ? t('tehilim.for_' + st.intent) : t('tehilim.read_badge')));
    const badge = readCard.lastChild;
    const chips = tehilimEl('div', 'teh-chips');
    readCard.appendChild(chips);
    const ptitle = tehilimEl('div', 'teh-psalm-title', '');
    readCard.appendChild(ptitle);
    const intents = tehilimEl('p', 'teh-int', '');
    readCard.appendChild(intents);
    const verses = tehilimEl('div', '');
    readCard.appendChild(verses);
    secRead.appendChild(readCard);
    const readNav = tehilimEl('div', 'teh-nav');
    const prevBtn = tehilimEl('button', '', t('tehilim.prev'));
    prevBtn.type = 'button';
    prevBtn.onclick = () => tehilimMove(-1);
    const nextBtn = tehilimEl('button', '', t('tehilim.next'));
    nextBtn.type = 'button';
    nextBtn.onclick = () => tehilimMove(1);
    readNav.append(prevBtn, nextBtn);
    secRead.appendChild(readNav);
    body.appendChild(secRead);

    const secEnd = tehilimEl('section', 'teh-sec');
    const endCard = tehilimEl('div', 'teh-card teh-gold');
    endCard.appendChild(tehilimEl('span', 'teh-label', t('tehilim.end_label')));
    const conclBox = tehilimEl('div', '');
    endCard.appendChild(conclBox);
    secEnd.appendChild(endCard);
    const doneBtn = tehilimEl('button', 'teh-done', '');
    doneBtn.type = 'button';
    doneBtn.onclick = () => {
        if (typeof studyToggle === 'function') studyToggle('tehilim', tehilimState.fixed);
        tehilimRenderDone(doneBtn);
    };
    if (!st.offset && st.plan !== 'intent' && st.plan !== 'all') secEnd.appendChild(doneBtn);   // la case « étudié » est celle des psaumes d'aujourd'hui : pas de bouton sur un autre jour ni dans « Tous les Téhilim »
    const openBtn = tehilimEl('button', 'teh-link', t('tehilim.open_tanakh'));
    openBtn.type = 'button';
    openBtn.onclick = () => {
        if (typeof tanakhOpenAt === 'function') {
            toolReturns.tanakh = 'screen-tehilim';
            tanakhOpenAt('psaumes', tehilimState.psalms[tehilimState.plan === 'all' || tehilimView().page ? tehilimState.idx : 0].n - 1, 'both');
        }
    };
    secEnd.appendChild(openBtn);
    body.appendChild(secEnd);

    tehilimEls = {
        body: body,
        tabIntro: tabIntro, tabRead: tabRead, tabEnd: tabEnd,
        secIntro: secIntro, secRead: secRead, secEnd: secEnd,
        introBox: introBox, badge: badge, chips: chips, ptitle: ptitle, intents: intents, verses: verses,
        prevBtn: prevBtn, nextBtn: nextBtn, doneBtn: doneBtn, conclBox: conclBox
    };
    tehilimApplyView();
    document.getElementById('screen-tehilim').onscroll = tehilimTrack;
    tehilimShow(st.section);
    verses.appendChild(tehilimEl('p', 'omer-note', t('tools.torah_loading')));
    tehilimLoadBook().then(book => {
        if (tehilimState !== st) return;
        tehilimRenderTexts(book);
        tehilimRenderReading();
    }).catch(() => {
        if (tehilimState !== st) return;
        verses.textContent = '';
        verses.appendChild(tehilimEl('p', 'omer-note', t('tools.torah_error')));
    });
}

// L'hébreu à l'écran, sans les téamim si on les a masqués : les voyelles, le maqaf et le sof passouk restent ; le méteg et la barre du paseq
// partent avec les accents. La phonétique, elle, se calcule toujours sur le texte complet.
function tehilimShownHe(he) {
    return tehilimView().taam ? he : he.replace(/[\u0591-\u05AF\u05BD]|\s*\u05C0/g, '');
}

// Un bloc « hébreu, phonétique, français » (même ordre que Hanouka ; la présentation, elle, est celle de la maquette).
// `num` (facultatif) : le numéro du verset, devant l'hébreu.
function tehilimVerseBlock(parent, he, fr, num) {
    const box = tehilimEl('div', 'teh-verse');
    if (he) {
        const h = tehilimEl('p', 'teh-he');
        if (num) h.append(tehilimEl('span', 'teh-vnum', String(num)), ' ');
        h.append(tehilimShownHe(he));
        h.lang = 'he';
        h.dir = 'rtl';
        box.appendChild(h);
    }
    if (he && typeof TranslitCore !== 'undefined') {
        const tr = tehilimEl('p', 'teh-tr', TranslitCore.transliterate(he, UI_LANG));
        tr.lang = UI_LANG;
        box.appendChild(tr);
    }
    if (fr) box.appendChild(tehilimEl('p', 'teh-fr', fr));
    parent.appendChild(box);
}

// Introduction et conclusion : le texte hébreu est découpé phrase par phrase, la traduction est reprise
// de psaumes.json (Psaume 95, 1-3 ; Psaume 14, 7 ; Psaume 37, 39-40).
function tehilimRenderTexts(book) {
    const fr = book.french || [];
    const sentences = he => he.split('. ').map(p => p.trim() + (p.trim().endsWith('.') ? '' : '.'));
    const introFr = (fr[94] || []).slice(0, 3);
    tehilimEls.introBox.textContent = '';
    sentences(TEHILIM_INTRO_HE).forEach((p, i) => tehilimVerseBlock(tehilimEls.introBox, p, introFr[i] || ''));
    const conclFr = [fr[13] ? fr[13][6] : '', fr[36] ? fr[36][38] : '', fr[36] ? fr[36][39] : ''];
    tehilimEls.conclBox.textContent = '';
    sentences(TEHILIM_CONCL_HE).forEach((p, i) => tehilimVerseBlock(tehilimEls.conclBox, p, conclFr[i] || ''));
}

// Le verset tel qu'on le lit : le qere remplace le mot écrit, sans les signes de la source (un mot relié par un maqaf, « אֶת־ », reste ; « écrit#[lu] », et cinq versets en « écrit־[lu־] » ou « [lu] »).
function tehilimQere(verse) {
    return TorahCore.ketivText(verse).replace(/[{}]/g, '');
}

// Le texte d'un psaume (ou de la part du 119) dans `box`, selon les réglages.
function tehilimPsalmText(box, cur, v) {
    const he = (tehilimBook.chapters[cur.n - 1] || []).map(tehilimQere);
    const fr = (tehilimBook.french || [])[cur.n - 1] || [];
    const from = cur.from || 1;
    const to = cur.to || he.length;
    const verses = he.slice(from - 1, to);
    const frs = fr.slice(from - 1, to);
    if (v.layout === 'text') {
        // Texte continu, comme dans le Tanakh : les versets se suivent dans un même paragraphe, chacun précédé de son petit numéro (sauf s'il est masqué dans « Aa »).
        const hp = tehilimEl('p', 'teh-he teh-flow');
        hp.lang = 'he';
        hp.dir = 'rtl';
        verses.forEach((txt, i) => {
            if (i > 0) hp.appendChild(document.createTextNode(' '));
            if (v.num) hp.append(tehilimEl('span', 'teh-vnum', String(from + i)), ' ');
            hp.appendChild(document.createTextNode(tehilimShownHe(txt)));
        });
        box.appendChild(hp);
        // Masquée, la phonétique n'est pas calculée : sur les 150 psaumes d'une page, cela compte.
        if (v.tr && typeof TranslitCore !== 'undefined') {
            const tp = tehilimEl('p', 'teh-tr teh-flow', verses.map(txt => TranslitCore.transliterate(txt, UI_LANG)).join(' '));
            tp.lang = UI_LANG;
            box.appendChild(tp);
        }
        const fp = tehilimEl('p', 'teh-fr teh-flow', frs.join(' '));
        box.appendChild(fp);
    } else {
        verses.forEach((txt, i) => tehilimVerseBlock(box, txt, frs[i] || '', v.num ? from + i : 0));
    }
}

// « Psaume 23 · כ״ג » : le titre d'un psaume et son numéro en lettres (géresh après une lettre seule, guershayim avant la dernière).
function tehilimHebrewNumber(n) {
    const s = TorahCore.hebrewNumeral(n);
    return s.length === 1 ? s + '\u05F3' : s.slice(0, -1) + '\u05F4' + s.slice(-1);
}
function tehilimPsalmTitle(el, n) {
    const he = tehilimEl('span', '', tehilimHebrewNumber(n));
    he.lang = 'he';
    he.dir = 'rtl';
    el.textContent = t('tehilim.psalm_n', { n: n }) + '\u00a0· ';
    el.appendChild(he);
    return el;
}
function tehilimIntentText(n) { return TehilimIntentions.of(n).map(x => x.replace(/ (?=\S+$)/, '\u00a0')).join(' · '); }
function tehilimBookName(n) { return t('tehilim.book', { n: TEHILIM_ROMAN[tehilimBookIndex(n)] }); }

function tehilimRenderReading() {
    if (!tehilimEls || !tehilimBook || !tehilimState) return;
    const st = tehilimState;
    const v = tehilimView();
    const total = st.psalms.length;
    const cur = st.psalms[st.idx];
    const page = v.page;      // tout sur une page : chaque psaume a son titre dans la suite du texte

    tehilimPsalmTitle(tehilimEls.ptitle, cur.n);
    tehilimEls.intents.textContent = tehilimIntentText(cur.n);
    tehilimEls.ptitle.hidden = tehilimEls.intents.hidden = page;
    tehilimEls.chips.textContent = '';
    if (st.plan === 'all') {      // 150 numéros : pas de rangée, la page de choix est à un « ‹ » ; l'étiquette dit le livre
        tehilimEls.badge.textContent = tehilimBookName(cur.n);
        tehilimSaveResume(cur.n);
        tehilimRenderSub();
    }
    tehilimEls.badge.hidden = page && st.plan === 'all';
    tehilimEls.chips.hidden = st.plan === 'all';
    (st.plan === 'all' ? [] : st.psalms).forEach((p, i) => {
        const b = tehilimEl('button', 'teh-chip' + (!page && i === st.idx ? ' active' : ''), String(p.n));
        b.type = 'button';
        b.setAttribute('aria-label', t('tehilim.psalm_n', { n: p.n }));
        b.onclick = () => {
            st.idx = i;
            if (page) tehilimScrollToPsalm(i); else tehilimRenderReading();
        };
        tehilimEls.chips.appendChild(b);
    });
    tehilimEls.prevBtn.hidden = page;
    tehilimEls.prevBtn.disabled = st.idx === 0;
    tehilimEls.nextBtn.textContent = page || st.idx === total - 1 ? t('tehilim.next_end') : t('tehilim.next');

    const box = tehilimEls.verses;
    box.textContent = '';
    if (!page) { tehilimPsalmText(box, cur, v); return; }
    st.psalms.forEach((p, i) => {
        const block = tehilimEl('section', 'teh-block');
        if (st.plan === 'all' && (i === 0 || tehilimBookIndex(p.n) !== tehilimBookIndex(st.psalms[i - 1].n))) {
            block.appendChild(tehilimEl('p', 'teh-book-title teh-book-mark', tehilimBookName(p.n)));
        }
        block.appendChild(tehilimPsalmTitle(tehilimEl('h3', 'teh-psalm-title'), p.n));
        block.appendChild(tehilimEl('p', 'teh-int', tehilimIntentText(p.n)));
        tehilimPsalmText(block, p, v);
        box.appendChild(block);
    });
    if (st.idx) tehilimScrollToPsalm(st.idx);
}

// Tout sur une page : amener le psaume `i` en haut de l'écran, puis suivre le défilement.
function tehilimScrollToPsalm(i) {
    const block = tehilimEls && tehilimEls.verses.children[i];
    if (!block || tehilimState.section !== 'read') return;
    const screen = document.getElementById('screen-tehilim');
    screen.scrollTop += block.getBoundingClientRect().top - screen.getBoundingClientRect().top - 12;
}
// Le psaume sous les yeux : c'est lui que disent le sous-titre, « Reprendre » et le lien vers le Tanakh.
function tehilimTrack() {
    const st = tehilimState;
    if (!st || !tehilimEls || st.section !== 'read' || !tehilimView().page) return;
    const blocks = tehilimEls.verses.querySelectorAll('.teh-block');
    if (!blocks.length) return;
    const line = document.getElementById('screen-tehilim').getBoundingClientRect().top + 120;
    let i = 0;
    while (i < blocks.length - 1 && blocks[i + 1].getBoundingClientRect().top <= line) i++;
    if (i === st.idx) return;
    st.idx = i;
    if (st.plan === 'all') { tehilimSaveResume(st.psalms[i].n); tehilimRenderSub(); }
}

function tehilimRenderDone(btn) {
    let done = false;
    try {
        if (typeof StudyCore !== 'undefined' && typeof studyStore === 'function') {
            done = StudyCore.isDone(studyStore(), 'tehilim', tehilimState.fixed);
        }
    } catch (e) { /* le bouton reste utilisable */ }
    btn.textContent = done ? t('tehilim.done_done') : t('tehilim.done');
}

function tehilimShow(which) {
    if (!tehilimEls || !tehilimState) return;
    tehilimState.section = which;
    tehilimEls.secIntro.classList.toggle('hidden', which !== 'intro');
    tehilimEls.secRead.classList.toggle('hidden', which !== 'read');
    tehilimEls.secEnd.classList.toggle('hidden', which !== 'end');
    tehilimEls.tabIntro.classList.toggle('active', which === 'intro');
    tehilimEls.tabRead.classList.toggle('active', which === 'read');
    tehilimEls.tabEnd.classList.toggle('active', which === 'end');
    if (which === 'read') tehilimRenderReading();
    if (which === 'end') tehilimRenderDone(tehilimEls.doneBtn);
}

function tehilimMove(d) {
    if (!tehilimState) return;
    if (d === 1 && (tehilimView().page || tehilimState.idx === tehilimState.psalms.length - 1)) { tehilimShow('end'); tehilimToTop(); return; }
    tehilimState.idx = Math.min(tehilimState.psalms.length - 1, Math.max(0, tehilimState.idx + d));
    tehilimRenderReading();
    tehilimToTop();   // le psaume suivant se lit depuis son début
}
