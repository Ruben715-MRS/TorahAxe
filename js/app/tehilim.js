// =========================================================================
// === TÉHILIM DU JOUR (écran dédié) ===
// =========================================================================
// Ouvert depuis la carte « Téhilim du jour » de l'onglet Aujourd'hui (js/app/home.js).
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
let tehilimState = null;      // { fixed, hebrew, range, psalms: [{ n, from, to }], idx, section }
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

// Les psaumes d'une intention (« Lire pour », js/tehilimIntentionsData.js) à la place de ceux du jour, le temps de cette visite.
function tehilimGoIntent(id) {
    const l = TehilimIntentions.list(id);
    if (!l) { tehilimGo(0, tehilimPlan()); return; }
    const today = tehilimToday();
    tehilimState = { fixed: today.fixed, hebrew: today.hebrew, plan: 'intent', intent: id, offset: 0, psalms: l.psalms.map(n => ({ n: n, from: 1, to: 0 })), idx: 0, section: 'read' };
    tehilimRender();
}

function tehilimBack() { sdCloseSheet(); gamesBackTo(tehilimReturn); }

// --- Réglages d'affichage (propres à cet écran) ------------------------------------------------------------------
// Par défaut : hébreu seul (Phonétique et Traduction éteintes), avec les téamim (`taam`), texte continu, versets numérotés (`num`), ouverture sur la lecture (`start`).
const TEHILIM_VIEW_KEY = 'tehilimView';
// La taille de l'hébreu, en px (le reste du texte suit) ; 21 par défaut.
const TEHILIM_SIZES = [18, 21, 24, 28, 32, 37];
const TEHILIM_SIZE_DEFAULT = 1;
function tehilimView() {
    try {
        const v = JSON.parse(localStorage.getItem(TEHILIM_VIEW_KEY) || 'null');
        if (v && typeof v === 'object') {
            return { tr: v.tr === true, fr: v.fr === true, int: v.int === true, num: v.num !== false, taam: v.taam !== false, start: v.start === 'intro' ? 'intro' : 'read', layout: v.layout === 'verses' ? 'verses' : 'text', size: TEHILIM_SIZES[v.size] ? v.size : TEHILIM_SIZE_DEFAULT };
        }
    } catch (e) { /* valeurs par défaut */ }
    return { tr: false, fr: false, int: false, num: true, taam: true, start: 'read', layout: 'text', size: TEHILIM_SIZE_DEFAULT };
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
    const h = tehilimState.hebrew;
    const text = typeof hcalHebrewText === 'function' ? hcalHebrewText(h) : h.day + ' ' + h.month + ' ' + h.year;
    if (tehilimState.plan !== 'week') return text;
    return t('tehilim.wd_' + HebrewCalendarCore.weekdayOf(CalendarYearCore.hebrewToFixed(h.year, h.month, h.day))) + ' ' + text;
}
function tehilimRangeText() {
    const p = tehilimState.psalms;
    if (tehilimState.intent) return t('tehilim.count', { n: p.length });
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
    box.appendChild(sdSwitch(t('hanouka.view_tr'), v.tr, () => tehilimToggle('tr')));
    box.appendChild(sdSwitch(t('hanouka.view_fr'), v.fr, () => tehilimToggle('fr')));
    box.appendChild(sdSwitch(t('tehilim.view_int'), v.int, () => { tehilimToggle('int'); note.hidden = !tehilimView().int; }));
    const note = uiListFoot(t('tehilim.int_note'));
    note.classList.add('teh-int-note');
    note.hidden = !v.int;
    box.appendChild(note);
    segment('tehilim.layout_label', [['text', 'tehilim.layout_text'], ['verses', 'tehilim.layout_verses']], v.layout, tehilimSetLayout);
    // Les numéros n'existent que dans le texte continu : « Verset par verset » n'en a pas besoin.
    if (v.layout === 'text') box.appendChild(sdSwitch(t('tehilim.view_num'), v.num, () => tehilimToggle('num')));
    // « Tout afficher » / « Tout masquer » : les interrupteurs ci-dessus (les numéros seulement quand leur ligne est proposée).
    const setAll = on => {
        ['taam', 'tr', 'fr', 'int'].concat(v.layout === 'text' ? ['num'] : []).forEach(key => { if (!!tehilimView()[key] !== on) tehilimToggle(key); });
        redraw();
    };
    box.appendChild(uiShowHideButtons(() => setAll(true), () => setAll(false)));

    box.appendChild(tehilimEl('p', 'sd-sheet-sub', t('tehilim.sheet_psalms')));
    segment('tehilim.plan_label', [['month', 'tehilim.plan_month'], ['week', 'tehilim.plan_week']], st.plan, tehilimSetPlan);
    // « Lire pour » : les psaumes du jour, ou ceux d'une intention.
    const pick = uiList();
    pick.appendChild(uiSelectRow({
        id: 'tehilim-for', title: t('tehilim.for_label'), value: st.intent || '',
        options: [['', t('tehilim.for_day')]].concat(TehilimIntentions.LISTS.map(l => [l.id, t('tehilim.for_' + l.id)])),
        // Pas de focus redonné à la liste : sur iPhone, cela la rouvre aussitôt.
        onChange: id => { tehilimGoIntent(id); redraw(); }
    }));
    pick.appendChild(uiSelectRow({
        id: 'tehilim-start', title: t('tehilim.start_label'), value: v.start,
        options: [['intro', t('tehilim.tab_intro')], ['read', t('tehilim.tab_read')]], onChange: tehilimSetStart
    }));
    box.appendChild(pick);
    if (st.intent) return;      // une intention n'a ni jour ni flèches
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
    if (head) head.textContent = t(st.intent ? 'tehilim.title_intent' : 'tehilim.title');
    const sub = document.getElementById('tehilim-sub');
    if (sub) sub.textContent = tehilimDateText().replace(/ (?!·)/g, '\u00a0').replace(/·\u00a0/g, '· ') + ' · ' + tehilimRangeText().replace(/ (?!·)/g, '\u00a0').replace(/·\u00a0/g, '· ');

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
    if (!st.offset && !st.intent) secEnd.appendChild(doneBtn);   // la case « étudié » est celle des psaumes d'aujourd'hui : pas de bouton sur un autre jour ni une intention
    const openBtn = tehilimEl('button', 'teh-link', t('tehilim.open_tanakh'));
    openBtn.type = 'button';
    openBtn.onclick = () => {
        if (typeof tanakhOpenAt === 'function') {
            toolReturns.tanakh = 'screen-tehilim';
            tanakhOpenAt('psaumes', tehilimState.psalms[0].n - 1, 'both');
        }
    };
    secEnd.appendChild(openBtn);
    body.appendChild(secEnd);

    tehilimEls = {
        body: body,
        tabIntro: tabIntro, tabRead: tabRead, tabEnd: tabEnd,
        secIntro: secIntro, secRead: secRead, secEnd: secEnd,
        introBox: introBox, chips: chips, ptitle: ptitle, intents: intents, verses: verses,
        prevBtn: prevBtn, nextBtn: nextBtn, doneBtn: doneBtn, conclBox: conclBox
    };
    tehilimApplyView();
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
function tehilimVerseBlock(parent, he, fr) {
    const box = tehilimEl('div', 'teh-verse');
    if (he) {
        const h = tehilimEl('p', 'teh-he', tehilimShownHe(he));
        h.lang = 'he';
        h.dir = 'rtl';
        box.appendChild(h);
    }
    if (he && typeof TranslitCore !== 'undefined') {
        const tr = tehilimEl('p', 'teh-tr', TranslitCore.transliterate(he));
        tr.lang = (tehilimBook && tehilimBook.trLang) || 'fr';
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

function tehilimRenderReading() {
    if (!tehilimEls || !tehilimBook || !tehilimState) return;
    const st = tehilimState;
    const v = tehilimView();
    const total = st.psalms.length;
    const cur = st.psalms[st.idx];
    const he = (tehilimBook.chapters[cur.n - 1] || []).map(tehilimQere);
    const fr = (tehilimBook.french || [])[cur.n - 1] || [];
    const from = cur.from || 1;
    const to = cur.to || he.length;

    tehilimEls.ptitle.textContent = t('tehilim.psalm_n', { n: cur.n });
    tehilimEls.intents.textContent = TehilimIntentions.of(cur.n).map(x => x.replace(/ (?=\S+$)/, '\u00a0')).join(' · ');
    tehilimEls.chips.textContent = '';
    st.psalms.forEach((p, i) => {
        const b = tehilimEl('button', 'teh-chip' + (i === st.idx ? ' active' : ''), String(p.n));
        b.type = 'button';
        b.setAttribute('aria-label', t('tehilim.psalm_n', { n: p.n }));
        b.onclick = () => { st.idx = i; tehilimRenderReading(); };
        tehilimEls.chips.appendChild(b);
    });
    tehilimEls.prevBtn.disabled = st.idx === 0;
    tehilimEls.nextBtn.textContent = st.idx === total - 1 ? t('tehilim.next_end') : t('tehilim.next');

    const box = tehilimEls.verses;
    box.textContent = '';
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
        if (typeof TranslitCore !== 'undefined') {
            const tp = tehilimEl('p', 'teh-tr teh-flow', verses.map(txt => TranslitCore.transliterate(txt)).join(' '));
            tp.lang = tehilimBook.trLang || 'fr';
            box.appendChild(tp);
        }
        const fp = tehilimEl('p', 'teh-fr teh-flow', frs.join(' '));
        box.appendChild(fp);
    } else {
        verses.forEach((txt, i) => tehilimVerseBlock(box, txt, frs[i] || ''));
    }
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
    if (tehilimState.idx === tehilimState.psalms.length - 1 && d === 1) { tehilimShow('end'); return; }
    tehilimState.idx = Math.min(tehilimState.psalms.length - 1, Math.max(0, tehilimState.idx + d));
    tehilimRenderReading();
}
