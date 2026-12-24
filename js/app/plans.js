// =========================================================================
// === MES PLANS D'ÉTUDE (« étudier ce livre en un an » : réglage, cartes de l'accueil) ===
// =========================================================================
// Un plan découpe un texte en parts égales sur les jours choisis (règles : js/planCore.js, testé). Textes possibles : les livres d'étude
// (paragraphes, js/app/sefarim.js), un livre du Tanakh (chapitres), un traité de Michna (michnayot) ou de Talmud (amoudim).
// Sur l'appareil seulement (localStorage), rien n'est envoyé. Le réglage s'affiche dans l'écran de la Bibliothèque (vue « plan ») ; les parts du jour
// s'affichent en tête de la Bibliothèque et dans « Mon étude du jour » (onglet Aujourd'hui). Tout passe par textContent, jamais par du HTML.

const PLANS_KEY = 'torahaxe_plans_v1';
const PLAN_MONTHS = ['janvier', tx('février'), 'mars', 'avril', 'mai', 'juin', 'juillet', tx('août'), 'septembre', 'octobre', 'novembre', tx('décembre')];
const PLAN_DURATIONS = [1, 3, 6, 12, 24, 60];   // en mois
const PLAN_DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const PLAN_DAY_NAMES = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

function plansAll() {
    try {
        const raw = JSON.parse(localStorage.getItem(PLANS_KEY) || '[]');
        return (Array.isArray(raw) ? raw : []).map(PlanCore.normalize).filter(Boolean);
    } catch (e) { return []; }
}
function plansSave(list) {
    try { localStorage.setItem(PLANS_KEY, JSON.stringify(list)); } catch (e) { /* valable pour cette séance */ }
}
function plansGet(id) { return plansAll().find(p => p.id === id) || null; }
function plansPut(plan) {
    const list = plansAll();
    const i = list.findIndex(p => p.id === plan.id);
    if (i >= 0) list[i] = plan; else list.push(plan);
    plansSave(list);
}
function plansRemove(id) { plansSave(plansAll().filter(p => p.id !== id)); }

function plansFixedToday() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    if (home) return home.fixed;
    const now = new Date();
    return CalendarYearCore.gregorianToFixed(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
function plansIsrael() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    return home ? !!home.israel : false;
}
// Un jour de Yom Tov (pas les demi-fêtes) : Roch Hachana, Kippour, les premiers et derniers jours de Souccot et de Pessa'h, Chavouot.
function plansIsYomTov(fixed) {
    const israel = plansIsrael();
    const info = HebrewCalendarCore.dayInfo(fixed, israel);
    return info.feasts.some(f => f.kind === 'moed') && !HebrewCalendarCore.cholHamoedOf(fixed, israel);
}

// --- Les textes ---------------------------------------------------------------------------------------------------------
const plansJson = {};
function plansFetch(url) {
    if (!plansJson[url]) {
        plansJson[url] = fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => { if (!j) delete plansJson[url]; return j; });
    }
    return plansJson[url];
}

// Les textes qu'on peut mettre dans un plan, hors livres d'étude : [{ kind, list: [{ id, fr }] }].
function plansOtherSources() {
    return Promise.all([plansFetch('data/tanakh/index.json'), plansFetch('data/michna/index.json'), plansFetch('data/talmud/index.json')]).then(([tk, mi, ta]) => {
        const out = [];
        if (tk) out.push({ kind: 'tanakh', list: tk.books.filter(b => b.available !== false).map(b => ({ id: b.id, fr: b.fr })) });
        if (mi) out.push({ kind: 'michna', list: [].concat(...mi.sedarim.map(s => s.tractates)).map(x => ({ id: x.id, fr: x.fr })) });
        if (ta) out.push({ kind: 'talmud', list: [].concat(...ta.sedarim.map(s => s.tractates)).map(x => ({ id: x.id, fr: x.fr })) });
        return out;
    });
}

// Ce qu'il faut savoir d'un texte pour le découper et l'ouvrir : { title, name et he (le nom seul, en français et en hébreu, pour le diplôme du siyoum),
// total, unit (clé de traduction), where(rang), open(from, to, plan) }.
const plansSources = {};
function plansSource(src) {
    const key = src.kind + ':' + src.id;
    if (plansSources[key]) return plansSources[key];
    let p;
    if (src.kind === 'sefer') {
        p = sefLoadIndex().then(index => {
            const book = index && SefarimCore.find(index, src.id);
            if (!book) return null;
            return { title: book.fr, name: book.fr, he: book.he || '', total: SefarimCore.total(book), unit: 'para',
                where: rank => { const pos = SefarimCore.posOf(book, rank); return sefWhere(book, pos.part, pos.chapter, pos.para); },
                range: (from, to) => sefRange(book, from, to),
                open: (from, to, plan) => sefOpenRange(book.id, from, to, plan.title, plan.id) };
        });
    } else if (src.kind === 'tanakh') {
        p = Promise.all([plansFetch('data/tanakh/index.json'), plansFetch('data/tanakh/' + src.id + '.json')]).then(([index, data]) => {
            const b = index && index.books.find(x => x.id === src.id);
            if (!b || !data || !Array.isArray(data.chapters)) return null;
            return { title: b.fr, name: b.fr, he: b.he || '', total: data.chapters.length, unit: 'chapter',
                where: rank => t('plans.where_chapter', { n: rank + 1 }),
                open: from => tanakhOpenAt(src.id, from) };
        });
    } else if (src.kind === 'michna') {
        p = Promise.all([plansFetch('data/michna/index.json'), plansFetch('data/michna/' + src.id + '.json')]).then(([index, data]) => {
            const tr = index && [].concat(...index.sedarim.map(s => s.tractates)).find(x => x.id === src.id);
            if (!tr || !data || !Array.isArray(data.chapters)) return null;
            const counts = data.chapters.map(c => c.length);
            const at = rank => { let n = rank; for (let c = 0; c < counts.length; c++) { if (n < counts[c]) return { c: c, m: n }; n -= counts[c]; } return { c: counts.length - 1, m: counts[counts.length - 1] - 1 }; };
            return { title: t('plans.michna_title', { name: tr.fr }), name: tr.fr, he: tr.he || '', total: counts.reduce((a, b) => a + b, 0), unit: 'mishna',
                where: rank => { const x = at(rank); return t('plans.where_mishna', { c: x.c + 1, m: x.m + 1 }); },
                open: from => { const x = at(from); michnaOpenAt(src.id, x.c + 1, x.m + 1, 'screen-main'); } };
        });
    } else if (src.kind === 'talmud') {
        p = plansFetch('data/talmud/index.json').then(index => {
            const tr = index && [].concat(...index.sedarim.map(s => s.tractates)).find(x => x.id === src.id);
            if (!tr) return null;
            return { title: t('plans.talmud_title', { name: tr.fr }), name: tr.fr, he: tr.he || '', total: tr.amudim, unit: 'amud',
                where: rank => TalmudCore.amoudLabel(tr.start, rank),
                open: from => { openTool('talmud', 'screen-main'); talmudOpenAt(src.id, TalmudCore.amoudLabel(tr.start, from)); } };
        });
    } else p = Promise.resolve(null);
    plansSources[key] = p.then(s => { if (!s) delete plansSources[key]; return s; });
    return plansSources[key];
}

// « 8 paragraphes », « 1 chapitre » : un nombre d'unités, accordé.
function plansUnits(unit, n) {
    return t('plans.unit_' + unit + (n > 1 ? '_many' : '_one'), { n: n });
}

function plansDate(fixed) {
    const g = CalendarYearCore.fixedToGregorian(fixed);
    return PLAN_DAY_NAMES[PlanCore.weekday(fixed)] + ' ' + g.day + (g.day === 1 ? 'er' : '') + ' ' + PLAN_MONTHS[g.month - 1] + ' ' + g.year;
}
function plansHebrewDate(fixed) {
    const h = HebrewCalendarCore.hebrewFromFixed(fixed);
    return HebrewCalendarCore.hebrewNumeral(h.day) + ' ' + HebrewCalendarCore.monthHebrew(h.year, h.month) + ' ' + HebrewCalendarCore.hebrewNumeral(h.year % 1000);
}

// --- La part du jour ----------------------------------------------------------------------------------------------------
// { plan, src, today } pour chaque plan (les textes introuvables sont omis).
function plansTodayAll(fixed) {
    const list = plansAll();
    return Promise.all(list.map(plan => plansSource(plan.src).then(src => (src ? { plan: plan, src: src, today: PlanCore.today(plan, fixed, plansIsYomTov) } : null))))
        .then(rows => rows.filter(Boolean));
}

// La légende d'une part : « Porte 4 · chapitre 3, § 5 → … · 8 paragraphes », ou l'état du plan (repos, siyoum…).
function plansRange(src, from, to) {
    return src.range ? src.range(from, to) : to - from === 1 ? src.where(from) : src.where(from) + ' → ' + src.where(to - 1);
}
function plansRangeText(src, from, to) {
    return plansRange(src, from, to) + ' · ' + plansUnits(src.unit, to - from);
}
function plansPortionText(row) {
    const td = row.today;
    if (td.finished && !td.done) return t('plans.finished');
    if (td.to <= td.from) return td.study ? t('plans.ahead') : t('plans.rest');
    return plansRangeText(row.src, td.from, td.to);
}
function plansStatusText(row, noAhead) {
    const td = row.today;
    const pct = Math.floor(100 * PlanCore.progress(row.plan));
    const bits = [t('plans.progress', { pct: pct })];
    if (td.late) bits.push(t('plans.late'));
    else if (td.behindDays > 0) bits.push(td.behindDays === 1 ? t('plans.behind_one') : t('plans.behind_many', { n: td.behindDays }));
    else if (td.aheadDays > 0 && !noAhead) bits.push(td.aheadDays === 1 ? t('plans.ahead_one') : t('plans.ahead_many', { n: td.aheadDays }));
    if (!td.finished) bits.push(plansSiyoumText(row.plan));
    return bits.join(' · ');
}
// « siyoum dans 36 jours (mardi 3 février 2027) » : le compte à rebours quand le siyoum approche (trois mois), la date seule sinon.
function plansSiyoumText(plan) {
    const day = PlanCore.siyoum(plan, plansIsYomTov);
    const left = day - plansFixedToday();
    const date = plansDate(day);
    if (left === 0) return t('plans.siyoum_today');
    if (left === 1) return t('plans.siyoum_tomorrow', { date: date });
    if (left > 1 && left <= 90) return t('plans.siyoum_in', { n: left, date: date });
    return t('plans.siyoum_short', { date: date });
}

// Marque (ou démarque) la part du jour. La dernière part marquée fait le siyoum : il est inscrit (js/app/siyoum.js) et son diplôme s'ouvre.
function plansToggleDone(planId, fixed) {
    const plan = plansGet(planId);
    if (!plan) return;
    const td = PlanCore.today(plan, fixed, plansIsYomTov);
    const next = td.done ? PlanCore.unmark(plan, fixed) : PlanCore.markDone(plan, fixed, td.from, td.to);
    plansPut(next);
    if (typeof siyoumAfterMark === 'function') siyoumAfterMark(plan, next, fixed);
    if (typeof homeRefresh === 'function') homeRefresh();
}

// Étudier la suite : on peut continuer au-delà de la part du jour, sans attendre le lendemain. La suite est la part suivante à partir de ce qui est
// réellement étudié (la position du plan ne revient jamais en arrière) ; marquée, elle s'ajoute à la marque du jour et fait avancer le plan d'autant.
function plansMoreMark(planId, fixed, from, to) {
    const plan = plansGet(planId);
    if (!plan) return;
    const next = PlanCore.addMore(plan, fixed, from, to);
    plansPut(next);
    if (typeof siyoumAfterMark === 'function') siyoumAfterMark(plan, next, fixed);
    if (typeof homeRefresh === 'function') homeRefresh();
}
function plansMoreUnmark(planId, fixed, from) {
    const plan = plansGet(planId);
    if (!plan) return;
    const next = PlanCore.undoMore(plan, fixed, from);
    plansPut(next);
    if (typeof siyoumAfterMark === 'function') siyoumAfterMark(plan, next, fixed);
    if (typeof homeRefresh === 'function') homeRefresh();
}
// Ouvre la suite dans le lecteur des livres, déjà ouvert (sans repasser par l'ouverture de l'outil).
function plansMoreInReader(planId) {
    const plan = plansGet(planId);
    if (!plan) return;
    const m = PlanCore.morePortion(plan, plansIsYomTov);
    if (m.to <= m.from) return;
    sefState.read = { from: m.from, to: m.to, title: plan.title, planId: plan.id };
    sefRender();
    sefTop();
}

// Les boutons sous la part d'un plan, dans le lecteur des livres : « Étudié » pour la part du jour ou, quand on lit la suite, « Marquer la suite
// comme étudiée » ; puis « Étudier la suite » dès que la part du jour est faite (ou qu'il n'y en a pas : en avance).
function plansDoneButton(body, planId, r) {
    const old = body.querySelector('.plan-reader-actions');
    if (old) old.remove();
    const fixed = plansFixedToday();
    const plan = plansGet(planId);
    if (!plan) return;
    const td = PlanCore.today(plan, fixed, plansIsYomTov);
    const portion = td.to > td.from;
    const extra = !!r && (td.done ? r.from > td.from : !(portion && r.from === td.from));
    if (!portion && !td.done && !extra) return;
    const box = sefEl('div', 'plan-reader-actions plan-row');
    const redo = () => plansDoneButton(body, planId, r);
    if (extra) {
        const isDone = plan.read >= r.to;
        const b = sefButton('plan-b' + (isDone ? ' done' : ''), isDone ? t('plans.more_done') : t('plans.more_mark_long'), () => {
            if (isDone) plansMoreUnmark(planId, fixed, r.from); else plansMoreMark(planId, fixed, r.from, r.to);
            redo();
        });
        b.setAttribute('aria-pressed', isDone ? 'true' : 'false');
        box.appendChild(b);
    } else {
        const b = sefButton('plan-b' + (td.done ? ' done' : ''), td.done ? t('plans.done') : t('plans.mark'), () => {
            plansToggleDone(planId, fixed);
            redo();
        });
        b.setAttribute('aria-pressed', td.done ? 'true' : 'false');
        box.appendChild(b);
    }
    if (plan.read < plan.total && (td.done || !portion || extra) && (td.study || extra)) {
        box.appendChild(sefButton('plan-b main', t('plans.more'), () => plansMoreInReader(planId)));
    }
    const credits = body.querySelector('.sef-credits');
    body.insertBefore(box, credits || null);
}

// --- L'export du programme : l'agenda et le PDF ---------------------------------------------------------------------------
// Le programme à venir (PlanCore.schedule), à partir d'aujourd'hui et de ce qui est déjà étudié. Tout est fabriqué sur l'appareil (js/icsCore.js, js/pdfCore.js).
// Dans l'application, les jours vont dans le calendrier « TorahAxe » du téléphone avec l'étiquette du plan : un nouvel ajout ne remplace que les jours de ce plan.
function plansFormat(fixed, options) {
    const g = CalendarYearCore.fixedToGregorian(fixed);
    return new Date(g.year, g.month - 1, g.day).toLocaleDateString(uiLocale(), options);
}
function plansFileName(plan, ext) {
    const slug = plan.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'torahaxe-plan-' + (slug || 'etude') + '.' + ext;
}
function plansCalendarGroup(plan, from) {
    // Jusqu'à six ans après : plus que le plus long des plans, pour retirer aussi les jours d'une ancienne date de fin.
    return { tag: 'torahaxe://plan/' + plan.id, from: from, to: Math.max(plan.end, from + 6 * 366) };
}
function plansEvents(row, days) {
    return days.map(x => ({
        uid: 'plan-' + row.plan.id + '-' + x.d, start: x.d, end: x.d, summary: row.plan.title + ' · ' + plansRange(row.src, x.from, x.to),
        description: plansUnits(row.src.unit, x.to - x.from) + '\n' + t('plans.export_event'), category: 'TorahAxe', priv: false
    }));
}
function plansPdf(row, days) {
    const long = { day: 'numeric', month: 'long', year: 'numeric' };
    const sections = [];
    days.forEach(x => {
        const month = plansFormat(x.d, { month: 'long', year: 'numeric' });
        const title = month.charAt(0).toUpperCase() + month.slice(1);
        if (!sections.length || sections[sections.length - 1].title !== title) sections.push({ title: title, rows: [] });
        sections[sections.length - 1].rows.push({ left: plansFormat(x.d, { weekday: 'short', day: 'numeric' }), text: plansRange(row.src, x.from, x.to) });
    });
    const last = days[days.length - 1];
    return PdfCore.build({
        title: row.plan.title, sections: sections,
        lines: [t('plans.pdf_line', { units: plansUnits(row.src.unit, last.to - days[0].from), days: days.length, from: plansFormat(days[0].d, long), to: plansFormat(last.d, long) })],
        page: (n, total) => t('plans.pdf_page', { title: row.plan.title, n: n, total: total })
    });
}
// Les boutons de l'export, sous la carte du plan.
function plansExportBox(row, fixed) {
    const box = sefEl('div', 'plan-more');
    const direct = !!icsDirect();
    const status = sefEl('span', 'plan-more-t');
    status.setAttribute('role', 'status');
    const say = text => { status.textContent = text; };
    const days = PlanCore.schedule(row.plan, fixed, plansIsYomTov);
    const calendar = { capacitor: window.Capacitor };
    const file = (ext, make) => {
        const name = plansFileName(row.plan, ext);
        let ready;
        try { ready = make(name); } catch (e) { ready = Promise.resolve('error'); }
        ready.then(state => say(state === 'done' ? t('plans.export_done', { file: name }) : state === 'cancel' ? '' : t('ics.error')));
    };
    const ics = () => file('ics', name => icsDeliver(name, IcsCore.serialize(plansEvents(row, days), { calName: row.plan.title, nowMs: Date.now() })));
    const add = () => {
        agenda.disabled = true;
        IcsCore.addToCalendar(calendar, plansEvents(row, days), t('ics.calname_native'), plansCalendarGroup(row.plan, fixed)).then(res => {
            agenda.disabled = false;
            if (res.state === 'done') {
                const now = plansGet(row.plan.id);
                if (now) { now.inCalendar = true; plansPut(now); }
                say(t('plans.export_added', { n: res.added, calendar: res.calendar }));
            } else say(res.state === 'denied' ? icsDeniedText() : t('ics.error_calendar'));
        });
    };
    box.appendChild(sefEl('span', 'plan-more-k', t('plans.export_label', { n: days.length })));
    const buttons = sefEl('div', 'plan-row');
    const agenda = sefButton('plan-b sm', t('plans.export_calendar'), direct ? add : ics);
    buttons.appendChild(agenda);
    buttons.appendChild(sefButton('plan-b sm', t('plans.export_pdf'), () => file('pdf', name => {
        const bytes = plansPdf(row, days);
        return icsDeliver(name, bytes, { type: 'application/pdf', base64: btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')) });
    })));
    box.appendChild(buttons);
    if (direct) box.appendChild(sefButton('plan-link', t('ics.button_file'), ics));
    box.appendChild(status);
    box.appendChild(sefEl('span', 'plan-more-t', t(direct ? 'plans.export_note' : 'plans.export_note_file')));
    return box;
}

// Une carte de plan (étagère) : le titre, la part du jour, la progression, et les boutons.
function plansCard(row, fixed, redraw) {
    const td = row.today;
    const has = td.to > td.from;
    const card = sefEl('div', 'plan-card');
    // En-tête : le titre, et l'avance en pastille dorée.
    const head = sefEl('div', 'plan-head');
    head.appendChild(sefEl('span', 'plan-card-title', row.plan.title));
    if (!td.late && td.behindDays === 0 && td.aheadDays > 0) {
        head.appendChild(sefEl('span', 'plan-chip', td.aheadDays === 1 ? t('plans.ahead_chip_one') : t('plans.ahead_chip_many', { n: td.aheadDays })));
    }
    card.appendChild(head);
    card.appendChild(sefEl('p', 'plan-card-portion', plansPortionText(row)));
    const bar = sefEl('div', 'plan-bar');
    const fill = sefEl('span', 'plan-bar-fill');
    fill.style.width = (100 * PlanCore.progress(row.plan)).toFixed(1) + '%';
    bar.appendChild(fill);
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', String(Math.floor(100 * PlanCore.progress(row.plan))));
    card.appendChild(bar);
    card.appendChild(sefEl('p', 'plan-meta', plansStatusText(row, true)));
    // La ligne principale, en deux colonnes égales : étudier (bleu plein) et l'état de la part (contour ; doré une fois étudiée).
    if (has || td.done) {
        const row1 = sefEl('div', 'plan-row');
        if (has) row1.appendChild(sefButton('plan-b main', t('plans.open'), () => row.src.open(td.from, td.to, row.plan)));
        const state = sefButton('plan-b' + (td.done ? ' done' : ''), td.done ? t('plans.done') : t('plans.mark'), () => { plansToggleDone(row.plan.id, fixed); redraw(); });
        state.setAttribute('aria-pressed', td.done ? 'true' : 'false');
        row1.appendChild(state);
        card.appendChild(row1);
    }
    // Continuer sans attendre demain : « La suite » (une part de plus), à lire puis à marquer.
    const more = !td.finished && td.study && (td.done || !has) ? PlanCore.morePortion(row.plan, plansIsYomTov) : null;
    if (more && more.to > more.from) {
        const box = sefEl('div', 'plan-more');
        box.appendChild(sefEl('span', 'plan-more-k', t('plans.more_label')));
        box.appendChild(sefEl('span', 'plan-more-t', plansRangeText(row.src, more.from, more.to)));
        const r2 = sefEl('div', 'plan-row');
        r2.appendChild(sefButton('plan-b sm', t('plans.more_read'), () => row.src.open(more.from, more.to, row.plan)));
        r2.appendChild(sefButton('plan-b sm', t('plans.more_mark'), () => { plansMoreMark(row.plan.id, fixed, more.from, more.to); redraw(); }));
        box.appendChild(r2);
        card.appendChild(box);
    }
    // Très en avance : proposer de rapprocher le siyoum (la date de fin est avancée, jamais sans confirmation).
    const sug = td.finished ? null : PlanCore.suggestEnd(row.plan, fixed, plansIsYomTov, 7);
    if (sug) {
        const oldDate = plansDate(PlanCore.siyoum(row.plan, plansIsYomTov));
        const tip = sefEl('div', 'plan-tip');
        tip.appendChild(sefEl('span', '', t('plans.shorten', { date: plansDate(sug), old: oldDate })));
        const links = sefEl('div', 'plan-links');
        links.appendChild(sefButton('plan-link', t('plans.shorten_btn'), () => {
            if (!window.confirm(t('plans.shorten_confirm', { title: row.plan.title, date: plansDate(sug), old: oldDate }))) return;
            plansPut(PlanCore.shortenEnd(row.plan, sug, fixed));
            redraw();
            if (typeof homeRefresh === 'function') homeRefresh();
        }));
        links.appendChild(sefButton('plan-link muted', t('plans.shorten_no'), () => { plansPut(PlanCore.declineShorten(row.plan)); redraw(); }));
        tip.appendChild(links);
        card.appendChild(tip);
    }
    // Le plan achevé : son diplôme (le siyoum reste inscrit même si le plan est supprimé ensuite).
    if (td.finished && typeof openSiyoumOfPlan === 'function') {
        const r3 = sefEl('div', 'plan-row single');
        r3.appendChild(sefButton('plan-b main', t('siyoum.see_diploma'), () => openSiyoumOfPlan(row.plan.id)));
        card.appendChild(r3);
    }
    const foot = sefEl('div', 'plan-foot');
    if (!td.finished) {
        const toggle = sefButton('plan-link', t('plans.export'), () => {
            const open = card.querySelector('.plan-export');
            if (open) open.remove(); else {
                const box = plansExportBox(row, fixed);
                box.classList.add('plan-export');
                card.insertBefore(box, foot);
            }
            toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
        });
        toggle.setAttribute('aria-expanded', 'false');
        foot.appendChild(toggle);
    }
    foot.appendChild(sefButton('plan-del', t('plans.delete'), () => {
        const plan = plansGet(row.plan.id) || row.plan;
        const inCalendar = plan.inCalendar && !!icsDirect();
        if (window.confirm(t('plans.delete_confirm', { title: plan.title }) + (inCalendar ? ' ' + t('plans.delete_calendar') : ''))) {
            if (inCalendar) IcsCore.removeFromCalendar({ capacitor: window.Capacitor }, t('ics.calname_native'), plansCalendarGroup(plan, plan.start));
            plansRemove(plan.id);
            redraw();
            if (typeof homeRefresh === 'function') homeRefresh();
        }
    }));
    card.appendChild(foot);
    return card;
}

// « Mes plans d'étude », en tête de la Bibliothèque.
function plansDrawList(body) {
    const box = sefEl('div', 'plan-list');
    body.appendChild(box);
    const fixed = plansFixedToday();
    plansTodayAll(fixed).then(rows => {
        toolClear(box);
        if (!rows.length) return;
        // Le même titre que les rayons de la Bibliothèque.
        const head = sefEl('div', 'sef-shelf-head');
        head.dataset.shelf = 'plans';
        head.appendChild(sefEl('h3', '', t('plans.mine')));
        head.appendChild(sefHebrew('span', 'sef-shelf-he', 'סדר לימוד'));
        box.appendChild(head);
        rows.forEach(row => box.appendChild(plansCard(row, fixed, () => sefRender())));
    });
}

// Les cartes de l'accueil (« Mon étude du jour ») : une par plan qui a une part aujourd'hui (ou du retard). Rendues dans `box` dès que les textes sont chargés.
function plansHomeCards(box, fixed) {
    if (!plansAll().length) return;
    plansTodayAll(fixed).then(rows => {
        rows.forEach(row => {
            const td = row.today;
            if (td.finished && !td.done) return;
            if (td.to <= td.from && !td.done) return;
            const card = homeInfoCard(t('plans.card_label', { title: row.plan.title }), plansPortionText(row), plansStatusText(row) + (td.done ? ' · ' + t('plans.done') : ''),
                () => row.src.open(td.from, td.to, row.plan));
            card.classList.add('home-card-compact', 'home-plan-open');
            box.appendChild(card);
        });
    });
}

// --- Le réglage d'un nouveau plan ---------------------------------------------------------------------------------------
// src : { kind, id } (le texte choisi) ou null (on choisit d'abord un texte du Tanakh, de la Michna ou du Talmud).
function plansOpenSetup(src) {
    sefState.setup = { src: src, months: 12, until: null, days: PlanCore.DEFAULT_DAYS.slice(), yomTov: false, mode: 'catchup', from: sefState.view, fromBook: sefState.book };
    sefState.view = 'plan';
    const screen = document.getElementById('screen-tool-sefarim');
    if (screen && screen.classList.contains('hidden')) { sefState.pending = true; openTool('sefarim', 'screen-main'); return; }
    sefRender();
    sefTop();
}

function plansSetupBack() {
    const s = sefState.setup || {};
    sefState.view = s.from === 'book' && s.fromBook ? 'book' : 'shelf';
    sefState.book = s.fromBook || sefState.book;
    sefRender();
    sefTop();
}

function plansDraft(s, total, start) {
    const end = s.until && s.until >= start ? s.until : PlanCore.endAfter(start, s.months, {
        toGregorian: f => CalendarYearCore.fixedToGregorian(f), toFixed: (y, m, d) => CalendarYearCore.gregorianToFixed(y, m, d) });
    return PlanCore.normalize({ id: 'p' + Date.now().toString(36), src: s.src, title: '', total: total, start: start, end: end, days: s.days, yomTov: s.yomTov, mode: s.mode });
}

function plansDrawSetup() {
    const body = toolEl('sef-body');
    toolClear(body);
    const s = sefState.setup;
    if (!s) { plansSetupBack(); return; }
    const title = toolEl('sef-title');
    if (title) title.textContent = t('plans.setup_title');

    // Sans texte choisi : la liste des textes du Tanakh, de la Michna et du Talmud.
    if (!s.src) {
        body.appendChild(sefEl('p', 'tool-small', t('plans.pick_intro')));
        const sel = sefEl('select', 'plan-select');
        sel.setAttribute('aria-label', t('plans.pick_label'));
        sel.appendChild(sefEl('option', '', t('plans.pick_placeholder'))).value = '';
        plansOtherSources().then(groups => {
            groups.forEach(g => {
                const og = sefEl('optgroup');
                og.label = t('plans.kind_' + g.kind);
                g.list.forEach(x => { const o = sefEl('option', '', x.fr); o.value = g.kind + ':' + x.id; og.appendChild(o); });
                sel.appendChild(og);
            });
        });
        sel.onchange = () => {
            if (!sel.value) return;
            const [kind, id] = sel.value.split(':');
            s.src = { kind: kind, id: id };
            plansDrawSetup();
        };
        body.appendChild(sel);
        return;
    }

    body.appendChild(sefEl('p', 'tool-small', t('sefarim.loading')));
    plansSource(s.src).then(src => {
        if (sefState.view !== 'plan' || sefState.setup !== s) return;
        toolClear(body);
        if (!src) { body.appendChild(sefEl('p', 'tool-small', t('sefarim.unavailable'))); return; }
        const start = plansFixedToday();
        const draft = plansDraft(s, src.total, start);

        body.appendChild(sefEl('p', 'plan-setup-label', t('plans.study_daily')));
        body.appendChild(sefEl('p', 'plan-setup-book', src.title));

        // La part par jour, en grand, puis la durée.
        const per = PlanCore.perDay(draft, plansIsYomTov);
        const big = sefEl('p', 'plan-per-day');
        if (per.avg >= 1) {
            const n = Math.round(per.avg);
            big.appendChild(sefEl('strong', '', (per.avg % 1 ? '≈ ' : '') + plansUnits(src.unit, n)));
            big.appendChild(document.createTextNode(' ' + t('plans.per_day')));
        } else {
            // Moins d'une unité par jour : « 1 page tous les 3 jours d'étude ».
            big.appendChild(sefEl('strong', '', plansUnits(src.unit, 1)));
            big.appendChild(document.createTextNode(' ' + t('plans.every_n_days', { n: Math.round(1 / Math.max(per.avg, 1e-9)) })));
        }
        body.appendChild(big);
        if (per.avg >= 1 && per.min !== per.max) body.appendChild(sefEl('p', 'tool-small', t('plans.per_day_range', { min: per.min, max: per.max })));

        body.appendChild(sefEl('p', 'plan-setup-label', t('plans.how_long')));
        const seg = sefEl('div', 'segmented plan-durations');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', t('plans.how_long'));
        PLAN_DURATIONS.forEach(m => {
            const on = !s.until && s.months === m;
            const b = sefButton(on ? 'active' : '', t('plans.months_' + m), () => { s.months = m; s.until = null; plansDrawSetup(); });
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            seg.appendChild(b);
        });
        body.appendChild(seg);
        const dateRow = sefEl('label', 'plan-until');
        dateRow.appendChild(sefEl('span', '', t('plans.until')));
        const input = sefEl('input');
        input.type = 'date';
        const g0 = CalendarYearCore.fixedToGregorian(start + 1);
        input.min = g0.year + '-' + String(g0.month).padStart(2, '0') + '-' + String(g0.day).padStart(2, '0');
        if (s.until) { const g = CalendarYearCore.fixedToGregorian(s.until); input.value = g.year + '-' + String(g.month).padStart(2, '0') + '-' + String(g.day).padStart(2, '0'); }
        // Sélecteur natif d'iPhone : la date est retenue tout de suite, l'écran n'est redessiné qu'à la fermeture du sélecteur (js/app/date-input.js).
        dateInputSetup(input);
        dateInputWire(input, value => {
            const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
            s.until = m ? CalendarYearCore.gregorianToFixed(+m[1], +m[2], +m[3]) : null;
            if (s.until !== null && s.until <= start) s.until = null;
        }, plansDrawSetup);
        dateRow.appendChild(input);
        body.appendChild(dateRow);

        // Les jours d'étude.
        body.appendChild(sefEl('p', 'plan-setup-label', t('plans.which_days')));
        const days = sefEl('div', 'plan-days');
        days.setAttribute('role', 'group');
        days.setAttribute('aria-label', t('plans.which_days'));
        PLAN_DAY_LETTERS.forEach((letter, i) => {
            const b = sefButton('plan-day' + (s.days[i] ? ' active' : ''), letter, () => {
                const next = s.days.slice();
                next[i] = !next[i];
                if (next.some(Boolean)) s.days = next;
                plansDrawSetup();
            });
            b.setAttribute('aria-pressed', s.days[i] ? 'true' : 'false');
            b.setAttribute('aria-label', PLAN_DAY_NAMES[i]);
            days.appendChild(b);
        });
        body.appendChild(days);
        const yt = sefEl('label', 'plan-check');
        const box = sefEl('input');
        box.type = 'checkbox';
        box.checked = !s.yomTov;
        box.onchange = () => { s.yomTov = !box.checked; plansDrawSetup(); };
        yt.appendChild(box);
        yt.appendChild(sefEl('span', '', ' ' + t('plans.skip_yomtov')));
        body.appendChild(yt);

        // Ce qui se passe en cas de retard.
        body.appendChild(sefEl('p', 'plan-setup-label', t('plans.if_behind')));
        [['catchup', 'plans.mode_catchup', 'plans.mode_catchup_sub'], ['spread', 'plans.mode_spread', 'plans.mode_spread_sub']].forEach(([mode, key, sub]) => {
            const row = sefEl('label', 'plan-mode');
            const r = sefEl('input');
            r.type = 'radio';
            r.name = 'plan-mode';
            r.checked = s.mode === mode;
            r.onchange = () => { s.mode = mode; };
            row.appendChild(r);
            const text = sefEl('span', '');
            text.appendChild(sefEl('strong', '', ' ' + t(key)));
            text.appendChild(sefEl('span', 'tool-small', ' ' + t(sub)));
            row.appendChild(text);
            body.appendChild(row);
        });

        // Le siyoum prévu.
        const end = PlanCore.siyoum(draft, plansIsYomTov);
        const siyoum = sefEl('p', 'plan-siyoum');
        siyoum.appendChild(sefEl('span', 'plan-siyoum-star', '★ '));
        siyoum.appendChild(document.createTextNode(t('plans.siyoum', { date: plansDate(end) }) + ' '));
        siyoum.appendChild(sefHebrew('span', 'sef-he-small plan-siyoum-he', plansHebrewDate(end)));
        body.appendChild(siyoum);
        body.appendChild(sefEl('p', 'tool-small', t('plans.study_days', { n: per.days })));

        const go = sefButton('btn plan-go', t('plans.start'), () => {
            const plan = plansDraft(s, src.total, start);
            plan.title = src.title;
            plansPut(plan);
            sefState.setup = null;
            sefState.view = 'shelf';
            sefRender();
            sefTop();
            if (typeof homeRefresh === 'function') homeRefresh();
        });
        body.appendChild(go);
        body.appendChild(sefEl('p', 'tool-small', t('plans.note')));
    });
}
