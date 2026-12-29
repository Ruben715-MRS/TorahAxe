// =========================================================================
// === MES PLANS D'ÉTUDE (« étudier ce livre en un an » : réglage, cartes de l'accueil) ===
// =========================================================================
// Un plan découpe un texte en parts égales sur les jours choisis (règles : js/planCore.js, testé). Textes possibles : les livres d'étude
// (paragraphes, js/app/sefarim.js), un livre du Tanakh (chapitres), un traité de Michna (michnayot) ou de Talmud (amoudim).
// Sur l'appareil seulement (localStorage), rien n'est envoyé. Le réglage s'affiche dans l'écran de la Bibliothèque (vue « plan ») ; les parts du jour
// s'affichent en tête de la Bibliothèque et dans « Mon étude du jour » (onglet Aujourd'hui). Tout passe par textContent, jamais par du HTML.

const PLANS_KEY = 'torahaxe_plans_v1';
const PLAN_DURATIONS = [1, 3, 6, 12, 24, 60];   // en mois
const PLAN_QUANTITIES = [1, 2, 3];   // par jour d'étude ; « Autre » pour un autre nombre
const PLAN_EXPORT_DAYS = 1830;       // environ six ans d'étude : au-delà, l'agenda et le PDF s'arrêtent
// Les jours de la semaine dans la langue de l'application (0 = dimanche, le 4 janvier 2026) : { weekday: 'narrow' } pour l'initiale, 'long' pour le nom.
function plansWeekday(i, form) { return new Date(2026, 0, 4 + i).toLocaleDateString(uiLocale(), { weekday: form }); }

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
const plansYomTov = new Map();
function plansIsYomTov(fixed) {
    const israel = plansIsrael();
    const key = (israel ? 'i' : 'd') + fixed;
    let off = plansYomTov.get(key);
    if (off === undefined) {
        off = HebrewCalendarCore.dayInfo(fixed, israel).feasts.some(f => f.kind === 'moed') && !HebrewCalendarCore.cholHamoedOf(fixed, israel);
        plansYomTov.set(key, off);
    }
    return off;
}

// --- Les textes ---------------------------------------------------------------------------------------------------------
const plansJson = {};
function plansFetch(url) {
    if (!plansJson[url]) {
        plansJson[url] = fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => { if (!j) delete plansJson[url]; return j; });
    }
    return plansJson[url];
}

const PLAN_SEDER_HE = { zeraim: 'זרעים', moed: 'מועד', nashim: 'נשים', nezikin: 'נזיקין', kodashim: 'קדשים', tohorot: 'טהרות' };

// Les traités d'une source de Michna : un traité, un ordre (« @moed ») ou toute la Michna (« @chass »).
function plansMishnaTractates(index, id) {
    const all = [].concat(...index.sedarim.map(s => s.tractates));
    if (id === '@chass') return all;
    if (id.charAt(0) === '@') { const seder = index.sedarim.find(s => s.id === id.slice(1)); return seder ? seder.tractates : []; }
    return all.filter(x => x.id === id);
}

// La Michna, comptée en michnayot ou en chapitres (`src.by`).
function plansMishnaSource(src, index) {
    const list = plansMishnaTractates(index, src.id);
    if (!list.length || !list.every(x => Array.isArray(x.counts))) return null;
    const chapters = src.by === 'chapter';
    const units = [];   // { tr, c, m } : la michna (ou le chapitre) de chaque rang
    list.forEach(tr => tr.counts.forEach((n, c) => {
        if (chapters) units.push({ tr: tr, c: c, m: 0 });
        else for (let m = 0; m < n; m++) units.push({ tr: tr, c: c, m: m });
    }));
    const seder = src.id.charAt(0) === '@' && src.id !== '@chass' ? index.sedarim.find(s => s.id === src.id.slice(1)) : null;
    const many = list.length > 1;
    const name = src.id === '@chass' ? t('plans.chass_title') : seder ? t('plans.seder_title', { name: seder.fr }) : list[0].fr;
    const he = src.id === '@chass' ? 'ששה סדרי משנה' : seder ? 'סדר ' + PLAN_SEDER_HE[seder.id] : list[0].he || '';
    // Des traités cochés (`src.done`) : eux d'abord, avec le début du traité en cours (`src.part` : [traité, chapitre, michna]) ; puis la suite du traité
    // en cours, puis les autres dans l'ordre. `skip` : ce qui est déjà étudié.
    let skip;
    if (src.done) {
        const part = src.part || [0, 0, 0];
        const current = list[Math.min(part[0], list.length - 1)];
        const ticked = u => src.done.indexOf(u.tr.id) >= 0;
        const before = u => u.tr === current && (u.c < part[1] || (!chapters && u.c === part[1] && u.m < part[2]));
        const front = units.filter(u => ticked(u) || before(u));
        const rest = units.filter(u => !ticked(u) && !before(u));
        skip = front.length;
        units.splice(0, units.length, ...front, ...rest.filter(u => u.tr === current), ...rest.filter(u => u.tr !== current));
    }
    const groups = many ? index.sedarim.map(x => ({ label: x.fr, items: x.tractates.filter(tr => list.indexOf(tr) >= 0) })).filter(g => g.items.length) : null;
    const at = rank => units[Math.min(Math.max(0, rank), units.length - 1)];
    return { skip: skip, groups: groups, ids: list.map(tr => tr.id), title: many ? name : t('plans.michna_title', { name: name }), name: name, he: he, total: units.length, unit: chapters ? 'chapter' : 'mishna',
        where: rank => {
            const x = at(rank);
            const where = chapters ? t('plans.where_chapter', { n: x.c + 1 }) : t('plans.where_mishna', { c: x.c + 1, m: x.m + 1 });
            return many ? x.tr.fr + ', ' + where : where;
        },
        open: from => { const x = at(from); michnaOpenAt(x.tr.id, x.c + 1, x.m + 1, 'screen-main'); },
        tree: () => {
            let rank = 0;
            const nodes = list.map(tr => ({ label: tr.fr, kids: tr.counts.map((n, c) => (chapters ? { label: String(c + 1), at: rank++ }
                : { label: String(c + 1), kids: Array.from({ length: n }, (_, m) => ({ label: String(m + 1), at: rank++ })) })) }));
            const names = chapters ? ['chapter'] : ['chapter', 'mishna'];
            return many ? { names: ['tractate'].concat(names), nodes: nodes } : { names: names, nodes: nodes[0].kids };
        } };
}

// Les parties, chapitres et (`paras`) paragraphes d'un livre, pour choisir où commencer. Les chapitres sans texte sont omis.
function plansSeferTree(book, paras) {
    let rank = 0;
    const parts = [];
    book.parts.forEach(part => {
        const kids = [];
        part.chapters.forEach((n, c) => {
            if (!n) return;
            kids.push(paras ? { label: String(c + 1), kids: Array.from({ length: n }, (_, p) => ({ label: String(p + 1), at: rank++ })) }
                : { label: String(c + 1), at: rank++ });
        });
        if (kids.length) parts.push({ label: part.fr, kids: kids });
    });
    const names = paras ? ['chapter', 'para'] : ['chapter'];
    return parts.length > 1 ? { names: ['part'].concat(names), nodes: parts } : { names: names, nodes: parts[0].kids };
}

// Le point de départ : `path` (le rang choisi à chaque niveau) → le rang de l'unité. Un niveau sans choix prend le premier : passer de la michna au
// chapitre garde ainsi le même traité et le même chapitre.
function plansTreeWalk(tree, path) {
    const chosen = [];
    let nodes = tree.nodes, node = null;
    for (let i = 0; i < tree.names.length; i++) {
        const k = Math.min(path[i] || 0, nodes.length - 1);
        node = nodes[k];
        chosen.push({ name: tree.names[i], index: k, nodes: nodes });
        nodes = node.kids;
    }
    return { rank: node.at, levels: chosen };
}
function plansStartRank(s, src) { return s.at && src.tree ? plansTreeWalk(src.tree(), s.at).rank : 0; }

// Un livre d'étude, compté en paragraphes ou en chapitres. `ranks(from, to)` : les mêmes parts en paragraphes, pour le lecteur.
function plansSeferSource(src, book) {
    const open = (from, to, plan, ranks) => {
        sefOpenRange(book.id, ranks(from, to).from, ranks(from, to).to, plan.title, plan.id);
        sefState.read.uf = from;
        sefState.read.ut = to;
    };
    const base = { title: book.fr, name: book.fr, he: book.he || '' };
    if (src.by !== 'chapter') {
        const ranks = (from, to) => ({ from: from, to: to });
        return Object.assign(base, { total: SefarimCore.total(book), unit: 'para', ranks: ranks, tree: () => plansSeferTree(book, true),
            where: rank => { const pos = SefarimCore.posOf(book, rank); return sefWhere(book, pos.part, pos.chapter, pos.para); },
            range: (from, to) => sefRange(book, from, to),
            open: (from, to, plan) => open(from, to, plan, ranks) });
    }
    const chapters = [];
    let start = 0;
    book.parts.forEach((part, pi) => part.chapters.forEach((n, c) => {
        if (n) chapters.push({ part: pi, chapter: c, from: start, to: start + n });
        start += n;
    }));
    const at = rank => chapters[Math.min(Math.max(0, rank), chapters.length - 1)];
    const ranks = (from, to) => ({ from: from < chapters.length ? chapters[from].from : start, to: to > 0 ? at(to - 1).to : 0 });
    return Object.assign(base, { total: chapters.length, unit: 'chapter', ranks: ranks, tree: () => plansSeferTree(book, false),
        where: rank => {
            const x = at(rank);
            const part = book.parts[x.part];
            const label = sefChapterLabel(part, x.chapter);
            return [book.parts.length > 1 ? part.fr : '', label].filter(Boolean).join(' · ') || part.fr;
        },
        open: (from, to, plan) => open(from, to, plan, ranks) });
}

// Ce qu'il faut savoir d'un texte pour le découper et l'ouvrir : { title, name et he (le nom seul, en français et en hébreu, pour le diplôme du siyoum),
// total, unit (clé de traduction), where(rang), open(from, to, plan) }.
const plansSources = {};
function plansSource(src) {
    const key = JSON.stringify([src.kind, src.id, src.by || '', src.done || null, src.part || null]);
    if (plansSources[key]) return plansSources[key];
    let p;
    if (src.kind === 'sefer') {
        p = sefLoadIndex().then(index => {
            const book = index && SefarimCore.find(index, src.id);
            return book ? plansSeferSource(src, book) : null;
        });
    } else if (src.kind === 'tanakh') {
        p = Promise.all([plansFetch('data/tanakh/index.json'), plansFetch('data/tanakh/' + src.id + '.json')]).then(([index, data]) => {
            const b = index && index.books.find(x => x.id === src.id);
            if (!b || !data || !Array.isArray(data.chapters)) return null;
            return { title: b.fr, name: b.fr, he: b.he || '', total: data.chapters.length, unit: 'chapter',
                where: rank => t('plans.where_chapter', { n: rank + 1 }),
                open: from => tanakhOpenAt(src.id, from),
                tree: () => ({ names: ['chapter'], nodes: data.chapters.map((_, c) => ({ label: String(c + 1), at: c })) }) };
        });
    } else if (src.kind === 'michna') {
        p = plansFetch('data/michna/index.json').then(index => (index ? plansMishnaSource(src, index) : null));
    } else if (src.kind === 'talmud') {
        p = plansFetch('data/talmud/index.json').then(index => {
            const tr = index && [].concat(...index.sedarim.map(s => s.tractates)).find(x => x.id === src.id);
            if (!tr) return null;
            return { title: t('plans.talmud_title', { name: tr.fr }), name: tr.fr, he: tr.he || '', total: tr.amudim, unit: 'amud',
                where: rank => TalmudCore.amoudLabel(tr.start, rank),
                open: from => { openTool('talmud', 'screen-main'); talmudOpenAt(src.id, TalmudCore.amoudLabel(tr.start, from)); },
                tree: () => {
                    const dafs = [];
                    for (let rank = 0; rank < tr.amudim; rank++) {
                        const label = TalmudCore.amoudLabel(tr.start, rank);
                        const daf = label.slice(0, -1);
                        if (!dafs.length || dafs[dafs.length - 1].label !== daf) dafs.push({ label: daf, kids: [] });
                        dafs[dafs.length - 1].kids.push({ label: label.slice(-1), at: rank });
                    }
                    return { names: ['daf', 'amud'], nodes: dafs };
                } };
        });
    } else p = Promise.resolve(null);
    plansSources[key] = p.then(s => { if (!s) delete plansSources[key]; return s; });
    return plansSources[key];
}

// « 8 paragraphes », « 1 chapitre » : un nombre d'unités, accordé.
function plansUnits(unit, n) {
    return t('plans.unit_' + unit + (n > 1 ? '_many' : '_one'), { n: n });
}

// La date civile dans la langue de l'application : « lundi 12 novembre 2040 », « Monday, November 12, 2040 » ; `weekday` faux : sans le jour.
function plansDate(fixed, weekday) {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    if (weekday !== false) options.weekday = 'long';
    const text = plansFormat(fixed, options);
    return UI_LANG === LanguageCore.BASE && CalendarYearCore.fixedToGregorian(fixed).day === 1 ? text.replace(/\b1 /, '1er ') : text;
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
    plansSource(plan.src).then(src => {
        if (!src || !src.ranks) return;
        const r = src.ranks(m.from, m.to);
        sefState.read = { from: r.from, to: r.to, uf: m.from, ut: m.to, title: plan.title, planId: plan.id };
        sefRender();
        sefTop();
    });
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
    const uf = r && (r.uf !== undefined ? r.uf : r.from);
    const ut = r && (r.ut !== undefined ? r.ut : r.to);
    const extra = !!r && (td.done ? uf > td.from : !(portion && uf === td.from));
    if (!portion && !td.done && !extra) return;
    const box = sefEl('div', 'plan-reader-actions plan-row');
    const redo = () => plansDoneButton(body, planId, r);
    if (extra) {
        const isDone = plan.read >= ut;
        const b = sefButton('plan-b' + (isDone ? ' done' : ''), isDone ? t('plans.more_done') : t('plans.more_mark_long'), () => {
            if (isDone) plansMoreUnmark(planId, fixed, uf); else plansMoreMark(planId, fixed, uf, ut);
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
    const all = PlanCore.schedule(row.plan, fixed, plansIsYomTov);
    const days = all.slice(0, PLAN_EXPORT_DAYS);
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
    if (all.length > days.length) box.appendChild(sefEl('span', 'plan-more-t', t('plans.export_capped', { n: days.length })));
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

// --- Un nouveau plan : choisir le livre, puis le programme ----------------------------------------------------------------
// src : { kind, id } (le livre choisi) ou null (on le choisit d'abord, dans la liste par catégories).
function plansOpenSetup(src) {
    sefState.setup = { src: null, picked: !src, rhythm: 'pace', unit: null, qty: 1, custom: false, months: 12, until: null,
        days: PlanCore.DEFAULT_DAYS.slice(), yomTov: false, mode: 'catchup', from: sefState.view, fromBook: sefState.book };
    if (src) plansChoose(src);
    sefState.pickOpen = {};
    sefState.view = 'plan';
    const screen = document.getElementById('screen-tool-sefarim');
    if (screen && screen.classList.contains('hidden')) { sefState.pending = true; openTool('sefarim', 'screen-main'); return; }
    sefRender();
    sefTop();
}

// Le livre est choisi : son unité de départ.
function plansChoose(src) {
    const s = sefState.setup;
    s.src = { kind: src.kind, id: src.id };
    s.unit = { michna: 'mishna', talmud: 'amud', sefer: 'para', tanakh: 'chapter' }[src.kind];
    s.qty = 1;
    s.custom = false;
    s.at = null;        // le point de départ (null : au début)
    s.done = null;      // les traités cochés comme étudiés (null : tout ce qui précède le point de départ)
    s.choosing = false;
    s.ticking = false;
}

function plansSetupBack() {
    const s = sefState.setup || {};
    // Des traités à cocher, on revient au point de départ ; de là, au programme.
    if (s.ticking) { s.ticking = false; sefRender(); sefTop(); return; }
    if (s.choosing) { s.choosing = false; sefRender(); sefTop(); return; }
    // Du programme, on revient à la liste des livres.
    if (s.src && s.picked) { s.src = null; sefRender(); sefTop(); return; }
    sefState.view = s.from === 'book' && s.fromBook ? 'book' : 'shelf';
    sefState.book = s.fromBook || sefState.book;
    sefRender();
    sefTop();
}

function plansPick(src) {
    plansChoose(src);
    sefRender();
    sefTop();
}

// Un groupe qui se déplie ; son état est gardé quand on revient du programme.
function plansGroup(key, title, value, fill) {
    const det = sefEl('details', 'plan-pick');
    det.open = !!sefState.pickOpen[key];
    det.ontoggle = () => { sefState.pickOpen[key] = det.open; };
    const sum = sefEl('summary', 'ui-row');
    sum.appendChild(sefEl('span', 'ui-row-title plan-pick-title', title));
    if (value) sum.appendChild(sefEl('span', 'plan-pick-value', value));
    det.appendChild(sum);
    const box = sefEl('div', 'plan-pick-body');
    fill(box);
    det.appendChild(box);
    return det;
}
function plansPickRow(title, value, onClick, he) {
    const row = sefButton('ui-row is-link', '', onClick);
    row.appendChild(sefEl('span', 'ui-row-title plan-pick-title', title));
    if (value) row.appendChild(he ? sefHebrew('span', 'plan-pick-value', value) : sefEl('span', 'plan-pick-value', value));
    return row;
}

function plansDrawPicker(body) {
    body.appendChild(sefEl('p', 'tool-small', t('plans.pick_intro')));
    const list = sefEl('div', 'plan-picker');
    body.appendChild(list);
    Promise.all([plansFetch('data/tanakh/index.json'), plansFetch('data/michna/index.json'), plansFetch('data/talmud/index.json'), sefLoadIndex()]).then(([tk, mi, ta, sf]) => {
        if (!list.isConnected) return;
        SefarimCore.shelves(sf || { books: [] }).concat(sf ? [] : [{ id: 'textes', items: [] }]).forEach(shelf => {
            const card = sefEl('div', 'ui-list');
            card.appendChild(plansGroup(shelf.id, sefShelfName(shelf.id), '', box => {
                if (shelf.id !== 'textes') {
                    shelf.items.map(sefItem).filter(Boolean).forEach(it => {
                        const src = it.id === '@avot' ? { kind: 'michna', id: 'avot' } : { kind: 'sefer', id: it.id };
                        if (it.id.charAt(0) !== '@' || it.id === '@avot') box.appendChild(plansPickRow(it.fr, it.he, () => plansPick(src), true));
                    });
                    return;
                }
                if (tk) box.appendChild(plansGroup('tanakh', t('plans.kind_tanakh'), t('plans.count_books', { n: tk.books.length }), sub => {
                    ['torah', 'nevi', 'ketouvim'].forEach(group => {
                        sub.appendChild(uiListHead(t('plans.group_' + group)));
                        tk.books.filter(b => b.group === group && b.available !== false).forEach(b => sub.appendChild(plansPickRow(b.fr, b.he, () => plansPick({ kind: 'tanakh', id: b.id }), true)));
                    });
                }));
                if (mi) box.appendChild(plansGroup('michna', t('plans.kind_michna'), '', sub => {
                    const all = [].concat(...mi.sedarim.map(x => x.tractates));
                    sub.appendChild(plansPickRow(t('plans.chass'), t('plans.count_tractates', { n: all.length }), () => plansPick({ kind: 'michna', id: '@chass' })));
                    sub.appendChild(plansGroup('seder', t('plans.one_seder'), String(mi.sedarim.length), rows => {
                        mi.sedarim.forEach(x => rows.appendChild(plansPickRow(x.fr, t('plans.count_tractates', { n: x.tractates.length }), () => plansPick({ kind: 'michna', id: '@' + x.id }))));
                    }));
                    sub.appendChild(plansGroup('tractate', t('plans.one_tractate'), String(all.length), rows => {
                        mi.sedarim.forEach(x => {
                            rows.appendChild(uiListHead(x.fr));
                            x.tractates.forEach(tr => rows.appendChild(plansPickRow(tr.fr, tr.he, () => plansPick({ kind: 'michna', id: tr.id }), true)));
                        });
                    }));
                }));
                box.appendChild(plansGroup('talmud', t('plans.kind_talmud'), '', sub => {
                    if (ta) sub.appendChild(plansGroup('bavli', t('plans.bavli'), t('plans.count_tractates', { n: [].concat(...ta.sedarim.map(x => x.tractates)).length }), rows => {
                        ta.sedarim.forEach(x => {
                            rows.appendChild(uiListHead(x.fr));
                            x.tractates.forEach(tr => rows.appendChild(plansPickRow(tr.fr, tr.he, () => plansPick({ kind: 'talmud', id: tr.id }), true)));
                        });
                    }));
                    if (sf && SefarimCore.find(sf, 'yerouchalmi')) sub.appendChild(plansPickRow(t('plans.yerouchalmi'), '', () => plansPick({ kind: 'sefer', id: 'yerouchalmi' })));
                }));
            }));
            list.appendChild(card);
        });
    });
}

// Des choix sur une ligne, à cases égales.
function plansSeg(label, choices, current, onPick) {
    const seg = sefEl('div', 'segmented plan-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', label);
    choices.forEach(([value, text]) => {
        const on = value === current;
        const b = sefButton(on ? 'active' : '', text, () => onPick(value));
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        seg.appendChild(b);
    });
    return seg;
}

// La source à lire et le rythme en unités du plan (une daf = deux amoudim).
function plansSetupSrc(s) {
    const src = { kind: s.src.kind, id: s.src.id };
    if ((src.kind === 'michna' || src.kind === 'sefer') && s.unit === 'chapter') src.by = 'chapter';
    if (s.done) { src.done = s.done.slice(); src.part = [0, 1, 2].map(i => (s.at && s.at[i]) || 0); }
    return src;
}

function plansDraft(s, total, start) {
    const pace = s.rhythm === 'pace' ? s.qty * (s.unit === 'daf' ? 2 : 1) : 0;
    let end = s.until && s.until >= start ? s.until : PlanCore.endAfter(start, s.months, {
        toGregorian: f => CalendarYearCore.fixedToGregorian(f), toFixed: (y, m, d) => CalendarYearCore.gregorianToFixed(y, m, d) });
    const skip = s.skip || 0;
    if (pace) end = PlanCore.endForPace({ start: start, days: s.days, yomTov: s.yomTov }, total - skip, pace, plansIsYomTov);
    return PlanCore.normalize({ id: 'p' + Date.now().toString(36), src: plansSetupSrc(s), pace: pace, skip: skip, read: skip, title: '', total: total, start: start, end: end, days: s.days, yomTov: s.yomTov, mode: s.mode });
}

// « environ 1 an et 9 mois »
function plansSpan(days) {
    const months = Math.max(1, Math.round(days / 30.44));
    const y = Math.floor(months / 12), m = months % 12;
    const years = y ? t(y > 1 ? 'plans.span_years' : 'plans.span_year', { n: y }) : '';
    const rest = m ? t('plans.span_months', { n: m }) : '';
    return t('plans.span_about', { span: years && rest ? t('plans.span_and', { a: years, b: rest }) : years || rest });
}

// Le résultat : le siyoum prévu (au rythme) ou la part de chaque jour (par durée).
function plansResult(s, src, draft, start) {
    const per = PlanCore.perDay(draft, plansIsYomTov);
    const end = PlanCore.siyoum(draft, plansIsYomTov);
    const box = sefEl('div', 'plan-result');
    box.setAttribute('aria-live', 'polite');
    if (draft.skip) box.appendChild(sefEl('p', 'tool-small', t('plans.remaining', { left: plansUnits(src.unit, src.total - draft.skip), total: src.total })));
    const siyoum = () => {
        const p = sefEl('p', 'plan-siyoum-line');
        p.appendChild(document.createTextNode(t('plans.siyoum', { date: plansDate(end) }) + ' '));
        p.appendChild(sefHebrew('span', 'sef-he-small', plansHebrewDate(end)));
        return p;
    };
    if (s.rhythm === 'pace') {
        box.appendChild(siyoum());
        box.appendChild(sefEl('p', 'tool-small', plansSpan(end - start + 1) + ' · ' + t('plans.study_days', { n: per.days })));
    } else {
        const big = sefEl('p', 'plan-per-day');
        if (per.avg >= 1) {
            big.appendChild(sefEl('strong', '', (per.avg % 1 ? '≈ ' : '') + plansUnits(src.unit, Math.round(per.avg))));
            big.appendChild(document.createTextNode(' ' + t('plans.per_day')));
        } else {
            // Moins d'une unité par jour : « 1 page tous les 3 jours d'étude ».
            big.appendChild(sefEl('strong', '', plansUnits(src.unit, 1)));
            big.appendChild(document.createTextNode(' ' + t('plans.every_n_days', { n: Math.round(1 / Math.max(per.avg, 1e-9)) })));
        }
        box.appendChild(big);
        if (per.avg >= 1 && per.min !== per.max) box.appendChild(sefEl('p', 'tool-small', t('plans.per_day_range', { min: per.min, max: per.max })));
        box.appendChild(siyoum());
        box.appendChild(sefEl('p', 'tool-small', t('plans.study_days', { n: per.days })));
    }
    return box;
}

// Le choix du point de départ : une liste par niveau (traité, chapitre, michna…).
function plansDrawStart(body, s, src) {
    const tree = src.tree();
    const walk = plansTreeWalk(tree, s.at || []);
    const list = uiList();
    walk.levels.forEach((level, i) => {
        list.appendChild(uiSelectRow({ id: 'plan-start-' + i, title: t(s.done && level.name === 'tractate' ? 'plans.level_current' : 'plans.level_' + level.name), value: String(level.index),
            options: level.nodes.map((n, k) => [String(k), n.label]),
            onChange: v => { s.at = walk.levels.slice(0, i).map(l => l.index).concat(Number(v)); plansDrawSetup(); } }));
    });
    body.appendChild(sefEl('p', 'plan-setup-book', src.title));
    body.appendChild(list);
    const note = uiListFoot(s.done ? t('plans.ticked_note', { ticked: plansTicked(s.done.length) }) : t('plans.start_note'));
    // Étudié dans le désordre : on coche les traités (pour un ordre ou toute la Michna).
    if (src.groups) {
        note.appendChild(document.createTextNode(' '));
        note.appendChild(sefButton('plan-link plan-inline', t(s.done ? 'plans.ticked_edit' : 'plans.not_so'), () => { s.ticking = true; plansDrawSetup(); sefTop(); }));
    }
    body.appendChild(note);
    body.appendChild(sefButton('btn plan-go', t('plans.start_ok'), () => { s.choosing = false; plansDrawSetup(); sefTop(); }));
}

// « 3 traités cochés ».
function plansTicked(n) { return t(n === 1 ? 'plans.ticked_one' : 'plans.ticked_many', { n: n }); }

// Les traités à cocher ; au premier passage, ceux qui précèdent le traité en cours le sont déjà.
function plansDrawTicks(body, s, src) {
    const ticked = new Set(s.done || src.ids.slice(0, (s.at && s.at[0]) || 0));
    body.appendChild(sefEl('p', 'plan-setup-book', src.title));
    body.appendChild(sefEl('p', 'tool-small', t('plans.ticks_intro')));
    src.groups.forEach(group => {
        body.appendChild(uiListHead(group.label));
        const list = uiList();
        group.items.forEach(tr => {
            const row = sefEl('label', 'ui-row');
            const box = sefEl('input', 'plan-tick');
            box.type = 'checkbox';
            box.checked = ticked.has(tr.id);
            box.onchange = () => { if (box.checked) ticked.add(tr.id); else ticked.delete(tr.id); error.textContent = ''; };
            row.appendChild(box);
            row.appendChild(sefEl('span', 'ui-row-title plan-pick-title', tr.fr));
            row.appendChild(sefHebrew('span', 'plan-pick-value', tr.he));
            list.appendChild(row);
        });
        body.appendChild(list);
    });
    const error = sefEl('p', 'tool-small');
    error.setAttribute('role', 'alert');
    body.appendChild(error);
    body.appendChild(sefButton('btn plan-go', t('plans.start_ok'), () => {
        if (ticked.size >= src.ids.length) { error.textContent = t('plans.ticks_all'); return; }
        s.done = src.ids.filter(id => ticked.has(id));
        s.ticking = false;
        s.choosing = false;
        plansDrawSetup();
        sefTop();
    }));
    body.appendChild(sefButton('plan-link muted', t('plans.ticks_cancel'), () => { s.done = null; s.ticking = false; plansDrawSetup(); sefTop(); }));
}

function plansDrawSetup() {
    const body = toolEl('sef-body');
    toolClear(body);
    const s = sefState.setup;
    if (!s) { plansSetupBack(); return; }
    const title = toolEl('sef-title');
    if (title) title.textContent = t('plans.setup_title');
    if (!s.src) { plansDrawPicker(body); return; }

    body.appendChild(sefEl('p', 'tool-small', t('sefarim.loading')));
    const wanted = plansSetupSrc(s);
    plansSource(wanted).then(src => {
        if (sefState.view !== 'plan' || sefState.setup !== s || !s.src || JSON.stringify(plansSetupSrc(s)) !== JSON.stringify(wanted)) return;
        const screen = document.getElementById('screen-tool-sefarim');
        const top = screen ? screen.scrollTop : 0;
        toolClear(body);
        if (!src) { body.appendChild(sefEl('p', 'tool-small', t('sefarim.unavailable'))); return; }
        if (s.ticking && src.groups) { plansDrawTicks(body, s, src); return; }
        if (s.choosing && src.tree) { plansDrawStart(body, s, src); return; }
        const start = plansFixedToday();
        s.skip = src.skip !== undefined ? Math.min(src.skip, src.total - 1) : plansStartRank(s, src);
        const draft = plansDraft(s, src.total, start);
        const label = key => body.appendChild(sefEl('p', 'plan-setup-label', t(key)));

        body.appendChild(sefEl('p', 'plan-setup-book', src.title));
        body.appendChild(plansSeg(t('plans.rhythm'), [['pace', t('plans.by_pace')], ['duration', t('plans.by_duration')]], s.rhythm, v => { s.rhythm = v; plansDrawSetup(); }));

        // Où commencer, pour qui a déjà avancé de son côté.
        if (src.tree) {
            const from = uiList();
            from.appendChild(plansPickRow(t('plans.start_at'), s.done ? plansTicked(s.done.length) : s.skip ? src.where(s.skip) : t('plans.start_begin'), () => { s.choosing = true; plansDrawSetup(); sefTop(); }));
            body.appendChild(from);
        }

        // L'unité : michna ou chapitre ; amoud ou daf (au rythme seulement) ; paragraphe ou chapitre.
        const units = { michna: ['mishna', 'chapter'], sefer: ['para', 'chapter'], talmud: s.rhythm === 'pace' ? ['amud', 'daf'] : null }[s.src.kind];
        if (units) {
            label('plans.unit_label');
            body.appendChild(plansSeg(t('plans.unit_label'), units.map(u => [u, t('plans.pick_unit_' + u)]), s.unit, v => { s.unit = v; plansDrawSetup(); }));
        }

        if (s.rhythm === 'pace') {
            label('plans.how_many');
            const current = s.custom ? 'other' : s.qty;
            body.appendChild(plansSeg(t('plans.how_many'), PLAN_QUANTITIES.map(n => [n, String(n)]).concat([['other', t('plans.other_qty')]]), current, v => {
                s.custom = v === 'other';
                s.qty = v === 'other' ? Math.max(4, s.qty) : v;
                plansDrawSetup();
            }));
            if (s.custom) {
                const row = sefEl('label', 'plan-until');
                row.appendChild(sefEl('span', '', t('plans.other_qty_label')));
                const input = sefEl('input');
                input.type = 'number';
                input.inputMode = 'numeric';
                input.min = '1';
                input.value = String(s.qty);
                input.onchange = () => { s.qty = Math.min(999, Math.max(1, Math.floor(Number(input.value) || 1))); plansDrawSetup(); };
                row.appendChild(input);
                body.appendChild(row);
            }
        } else {
            label('plans.how_long');
            body.appendChild(plansSeg(t('plans.how_long'), PLAN_DURATIONS.map(m => [m, t('plans.months_' + m)]), s.until ? 0 : s.months, m => { s.months = m; s.until = null; plansDrawSetup(); }));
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
        }

        // Les jours d'étude.
        label('plans.which_days');
        const days = sefEl('div', 'plan-days');
        days.setAttribute('role', 'group');
        days.setAttribute('aria-label', t('plans.which_days'));
        s.days.forEach((unused, i) => {
            const letter = plansWeekday(i, 'narrow');
            const b = sefButton('plan-day' + (s.days[i] ? ' active' : ''), letter, () => {
                const next = s.days.slice();
                next[i] = !next[i];
                if (next.some(Boolean)) s.days = next;
                plansDrawSetup();
            });
            b.setAttribute('aria-pressed', s.days[i] ? 'true' : 'false');
            b.setAttribute('aria-label', plansWeekday(i, 'long'));
            days.appendChild(b);
        });
        body.appendChild(days);

        body.appendChild(plansResult(s, src, draft, start));

        // Yom Tov et retard.
        const options = uiList();
        options.appendChild(uiSwitchRow({ title: t('plans.skip_yomtov'), checked: !s.yomTov, onChange: on => { s.yomTov = !on; plansDrawSetup(); } }));
        options.appendChild(uiSelectRow({ id: 'plan-mode', title: t('plans.if_behind'), value: s.mode, stacked: false,
            options: [['catchup', t('plans.mode_catchup')], ['spread', t('plans.mode_spread')]], onChange: v => { s.mode = v; plansDrawSetup(); } }));
        body.appendChild(options);
        body.appendChild(uiListFoot(t(s.mode === 'spread' ? 'plans.mode_spread_sub' : 'plans.mode_catchup_sub')));

        body.appendChild(sefButton('btn plan-go', t('plans.start'), () => {
            const plan = plansDraft(s, src.total, start);
            plan.title = src.title;
            plansPut(plan);
            sefState.setup = null;
            sefState.view = 'shelf';
            sefState.shelf = 'plans';
            sefRender();
            sefTop();
            if (typeof homeRefresh === 'function') homeRefresh();
        }));
        body.appendChild(sefEl('p', 'tool-small', t('plans.note')));
        if (screen) screen.scrollTop = top;
    });
}
