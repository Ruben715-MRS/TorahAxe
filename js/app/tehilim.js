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
// Les boutons Phonétique / Traduction réutilisent .han-toggle / .han-toggles (Hanouka, css/style.css) ;
// la présentation du texte est celle de la maquette v2 (carte beige à bordure dorée, étiquette dorée,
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

function tehilimBack() { gamesBackTo(tehilimReturn); }

// --- Réglages d'affichage (propres à cet écran) ------------------------------------------------------------------
// Par défaut : hébreu seul (Phonétique et Traduction éteintes), texte continu.
const TEHILIM_VIEW_KEY = 'tehilimView';
function tehilimView() {
    try {
        const v = JSON.parse(localStorage.getItem(TEHILIM_VIEW_KEY) || 'null');
        if (v && typeof v === 'object') {
            return { tr: v.tr === true, fr: v.fr === true, layout: v.layout === 'verses' ? 'verses' : 'text' };
        }
    } catch (e) { /* valeurs par défaut */ }
    return { tr: false, fr: false, layout: 'text' };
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
function tehilimApplyView() {
    if (!tehilimEls) return;
    const v = tehilimView();
    tehilimEls.body.classList.toggle('teh-hide-tr', !v.tr);
    tehilimEls.body.classList.toggle('teh-hide-fr', !v.fr);
    tehilimEls.body.querySelectorAll('.han-toggle').forEach(b => { b.setAttribute('aria-pressed', v[b.dataset.key] ? 'true' : 'false'); });
    tehilimEls.segText.classList.toggle('active', v.layout === 'text');
    tehilimEls.segVerses.classList.toggle('active', v.layout === 'verses');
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
    const h = st.hebrew;
    const range = st.psalms.length === 1
        ? t('tehilim.range_one', { n: st.psalms[0].n, a: st.psalms[0].from, b: st.psalms[0].to })
        : t('tehilim.range', { a: st.psalms[0].n, b: st.psalms[st.psalms.length - 1].n });
    const hebrewText = typeof hcalHebrewText === 'function' ? hcalHebrewText(h) : h.day + ' ' + h.month + ' ' + h.year;
    const weekday = HebrewCalendarCore.weekdayOf(CalendarYearCore.hebrewToFixed(h.year, h.month, h.day));
    const dateText = st.plan === 'week' ? t('tehilim.wd_' + weekday) + ' · ' + hebrewText : hebrewText + ' · ' + t('tehilim.day_n', { n: h.day });

    // Le découpage : Par mois à gauche, Par semaine à droite.
    const plans = tehilimEl('div', 'teh-seg teh-plan');
    plans.setAttribute('role', 'group');
    plans.setAttribute('aria-label', t('tehilim.plan_label'));
    ['month', 'week'].forEach(id => {
        const b = tehilimEl('button', 'teh-seg-btn' + (st.plan === id ? ' active' : ''), t('tehilim.plan_' + id));
        b.type = 'button';
        b.setAttribute('aria-pressed', st.plan === id ? 'true' : 'false');
        b.onclick = () => tehilimSetPlan(id);
        plans.appendChild(b);
    });
    body.appendChild(plans);

    const dayArrow = (step, sign, label) => {
        const b = tehilimEl('button', 'teh-day-arrow', sign);
        b.type = 'button';
        b.setAttribute('aria-label', t(label));
        b.disabled = Math.abs(st.offset + step) > TEHILIM_MAX_OFFSET;
        b.onclick = () => {
            tehilimGo(st.offset + step, st.plan);
            const again = body.querySelectorAll('.teh-day-arrow')[step < 0 ? 0 : 1];
            if (again) again.focus({ preventScroll: true });
        };
        return b;
    };
    const subrow = tehilimEl('div', 'teh-subrow');
    subrow.appendChild(dayArrow(-1, '‹', 'tehilim.day_prev'));
    subrow.appendChild(tehilimEl('p', 'teh-sub', dateText.replace(/ (?!·)/g, '\u00a0').replace(/·\u00a0/g, '· ')));
    subrow.appendChild(tehilimEl('span', 'teh-range', range));
    subrow.appendChild(dayArrow(1, '›', 'tehilim.day_next'));
    body.appendChild(subrow);
    if (st.offset) {
        const back = tehilimEl('button', 'teh-link', t('tehilim.back_today'));
        back.type = 'button';
        back.onclick = () => tehilimGo(0, st.plan);
        body.appendChild(back);
    }

    // Phonétique / Traduction : exactement les mêmes boutons que Hanouka (.han-toggle).
    const toggles = tehilimEl('div', 'han-toggles');
    toggles.setAttribute('role', 'group');
    toggles.setAttribute('aria-label', t('hanouka.view_label'));
    [['tr', 'hanouka.view_tr'], ['fr', 'hanouka.view_fr']].forEach(([key, label]) => {
        const b = tehilimEl('button', 'han-toggle', t(label));
        b.type = 'button';
        b.dataset.key = key;
        b.onclick = () => tehilimToggle(key);
        toggles.appendChild(b);
    });
    body.appendChild(toggles);

    // Mise en page : Texte continu à gauche, Verset par verset à droite.
    const seg = tehilimEl('div', 'teh-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('tehilim.layout_label'));
    const segText = tehilimEl('button', 'teh-seg-btn', t('tehilim.layout_text'));
    segText.type = 'button';
    segText.onclick = () => tehilimSetLayout('text');
    const segVerses = tehilimEl('button', 'teh-seg-btn', t('tehilim.layout_verses'));
    segVerses.type = 'button';
    segVerses.onclick = () => tehilimSetLayout('verses');
    seg.append(segText, segVerses);
    body.appendChild(seg);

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

    const prog = tehilimEl('div', 'teh-progress');
    const bar = tehilimEl('div', 'teh-bar');
    const fill = tehilimEl('div', 'teh-fill');
    bar.appendChild(fill);
    prog.appendChild(bar);
    const progLabel = tehilimEl('div', 'teh-proglabel');
    const progText = tehilimEl('span', '', '');
    progLabel.appendChild(progText);
    prog.appendChild(progLabel);
    body.appendChild(prog);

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
    readCard.appendChild(tehilimEl('span', 'teh-badge', t('tehilim.read_badge')));
    const chips = tehilimEl('div', 'teh-chips');
    readCard.appendChild(chips);
    const ptitle = tehilimEl('div', 'teh-psalm-title', '');
    readCard.appendChild(ptitle);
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
    if (!st.offset) secEnd.appendChild(doneBtn);   // la case « étudié » est celle d'aujourd'hui : pas de bouton sur un autre jour
    const openBtn = tehilimEl('button', 'teh-link', t('tehilim.open_tanakh'));
    openBtn.type = 'button';
    openBtn.onclick = () => {
        if (typeof tanakhOpenAt === 'function') {
            toolReturns.tanakh = 'screen-tehilim';
            tanakhOpenAt('psaumes', tehilimState.psalms[0].n - 1, 'he');
        }
    };
    secEnd.appendChild(openBtn);
    body.appendChild(secEnd);

    tehilimEls = {
        body: body, segText: segText, segVerses: segVerses,
        tabIntro: tabIntro, tabRead: tabRead, tabEnd: tabEnd,
        fill: fill, progText: progText, rangeText: range,
        secIntro: secIntro, secRead: secRead, secEnd: secEnd,
        introBox: introBox, chips: chips, ptitle: ptitle, verses: verses,
        prevBtn: prevBtn, nextBtn: nextBtn, doneBtn: doneBtn, conclBox: conclBox
    };
    tehilimApplyView();
    tehilimEls.progText.textContent = t('tehilim.progress', { n: 1, total: st.psalms.length });
    tehilimEls.fill.style.width = Math.round(1 / st.psalms.length * 100) + '%';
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

// Un bloc « hébreu, phonétique, français » (même ordre que Hanouka ; la présentation, elle, est celle de la maquette).
function tehilimVerseBlock(parent, he, fr) {
    const box = tehilimEl('div', 'teh-verse');
    if (he) {
        const h = tehilimEl('p', 'teh-he', he);
        h.lang = 'he';
        h.dir = 'rtl';
        box.appendChild(h);
    }
    if (he && typeof TranslitCore !== 'undefined') {
        const tr = tehilimEl('p', 'teh-tr', TranslitCore.transliterate(he));
        tr.lang = 'fr';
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
    return verse.replace(/[^\s\[\]#־]+(?:#|־)\[([^\]]*)\]/g, '$1').replace(/[\[\]]/g, '');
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
    tehilimEls.progText.textContent = t('tehilim.progress', { n: st.idx + 1, total: total });
    tehilimEls.fill.style.width = Math.round((st.idx + 1) / total * 100) + '%';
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
        // Texte continu, comme dans le Tanakh : les versets se suivent dans un même paragraphe, chacun précédé de son petit numéro.
        const hp = tehilimEl('p', 'teh-he teh-flow');
        hp.lang = 'he';
        hp.dir = 'rtl';
        verses.forEach((txt, i) => {
            if (i > 0) hp.appendChild(document.createTextNode(' '));
            const n = tehilimEl('span', 'teh-vnum', String(from + i));
            hp.appendChild(n);
            hp.appendChild(document.createTextNode(' ' + txt));
        });
        box.appendChild(hp);
        if (typeof TranslitCore !== 'undefined') {
            const tp = tehilimEl('p', 'teh-tr teh-flow', verses.map(txt => TranslitCore.transliterate(txt)).join(' '));
            tp.lang = 'fr';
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
    if (which === 'end') {
        tehilimEls.fill.style.width = '100%';
        tehilimEls.progText.textContent = tehilimEls.rangeText;
        tehilimRenderDone(tehilimEls.doneBtn);
    }
    if (which === 'intro') {
        tehilimEls.fill.style.width = '0%';
        tehilimEls.progText.textContent = tehilimEls.rangeText;
    }
}

function tehilimMove(d) {
    if (!tehilimState) return;
    if (tehilimState.idx === tehilimState.psalms.length - 1 && d === 1) { tehilimShow('end'); return; }
    tehilimState.idx = Math.min(tehilimState.psalms.length - 1, Math.max(0, tehilimState.idx + d));
    tehilimRenderReading();
}
