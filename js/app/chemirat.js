// =========================================================================
// === LE SÉFER 'HAFETS 'HAÏM, UN EXTRAIT PAR JOUR (écran d'Étude et carte d'Aujourd'hui) ===
// =========================================================================
// Les lois de la médisance (lachon hara) et du colportage (rekhilouth), d'après le Séfer 'Hafets 'Haïm (1873), lues en deux cycles qui recommencent au 1er Tishri et au
// 1er Nissan (calcul : js/chemiratCore.js, testé). Données, chargées à la demande :
//   data/chemirat/plan.json : le découpage de TorahAxe en jours (des seifim entiers), et quels jours sont traduits ;
//   data/chemirat/he/<règle>.json : le texte hébreu (domaine public ; version Wikisource via Sefaria, CC-BY-SA : crédit affiché sous l'écran) ;
//   data/chemirat/fr/<règle>.json : la traduction française de TorahAxe, quand elle existe (sinon l'hébreu seul).
// Le tout est régénéré par scripts/chemirat/build.js. Tout passe par textContent, jamais par du HTML. Outil d'étude, pas une décision de halakha.

const CHEM_MONTHS = ['janvier', tx('février'), 'mars', 'avril', 'mai', 'juin', 'juillet', tx('août'), 'septembre', 'octobre', 'novembre', tx('décembre')];
const CHEM_KEY = 'torahaxe_chemirat_v1';
let chemPlan = null;
let chemPlanPromise = null;
const chemFiles = {};   // « he/lh1 » → promesse du fichier
const chemState = { fixed: null, cycle: null, day: null, token: 0 };

function chemFetch(rel) {
    if (!chemFiles[rel]) {
        // La traduction d'une règle suit la langue de l'interface (data/en/chemirat/) ; le plan et l'hébreu sont communs.
        const path = rel.indexOf('fr/') === 0 && UI_LANG !== LanguageCore.BASE ? LanguageCore.textPath(UI_LANG, 'chemirat/' + rel.slice(3) + '.json') : 'data/chemirat/' + rel + '.json';
        chemFiles[rel] = fetch(path).then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            if (!json) delete chemFiles[rel];   // échec : on pourra réessayer
            return json;
        });
    }
    return chemFiles[rel];
}

function chemLoadPlan() {
    if (!chemPlanPromise) {
        chemPlanPromise = chemFetch('plan').then(json => {
            chemPlan = json && ChemiratCore.problems(json).length === 0 ? json : null;
            if (!chemPlan) chemPlanPromise = null;
            return chemPlan;
        });
    }
    return chemPlanPromise;
}

function chemCalendar() {
    const HC = HebrewCalendarCore;
    return {
        yearOf: f => HC.hebrewFromFixed(f).year,
        startOf: (depart, year) => { const g = HC.hebrewToGregorian(year, depart.mois, depart.jour); return g ? g.fixed : NaN; }
    };
}

function chemPrefs() {
    try { const p = JSON.parse(localStorage.getItem(CHEM_KEY) || 'null'); return p && typeof p === 'object' ? p : {}; } catch (e) { return {}; }
}
function chemSavePrefs(patch) {
    try { localStorage.setItem(CHEM_KEY, JSON.stringify(Object.assign(chemPrefs(), patch))); } catch (e) { /* valable pour cette séance */ }
}
function chemPrefCycle() { return chemPrefs().cycle || null; }
function chemSavePrefCycle(cycle) { chemSavePrefs({ cycle: cycle }); }
// Ce qu'on lit : « fr » (la traduction), « he » (le texte hébreu) ou « both » (les deux, la traduction d'abord).
function chemPrefLang() { const l = chemPrefs().lang; return l === 'he' || l === 'both' ? l : 'fr'; }

// Le jour d'aujourd'hui pour la carte de l'accueil : { position, day, total } ou null (plan pas encore chargé, hors cycle, ou jour pas encore traduit).
function chemTodayLesson(fixed) {
    if (!chemPlan) {
        if (!chemPlanPromise) chemLoadPlan().then(p => { if (p && typeof homeRefresh === 'function') homeRefresh(); });
        return null;
    }
    const pos = ChemiratCore.pick(ChemiratCore.positions(fixed, chemPlan, chemCalendar()), chemPrefCycle());
    const day = pos ? ChemiratCore.dayOf(chemPlan, pos.day) : null;
    return day && day.traduit ? { position: pos, day: day, total: chemPlan.length } : null;
}

// « Jour 88 sur 144 » : la légende de la carte d'Étude. Vide tant que le plan n'est pas chargé, ou hors cycle.
function chemTodayLabel() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    const lesson = home ? chemTodayLesson(home.fixed) : null;
    return lesson ? t('chemirat.position_short', { n: lesson.position.day, total: lesson.total }) : '';
}

function toolChemiratInit() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    const now = new Date();
    chemState.fixed = home ? home.fixed : CalendarYearCore.gregorianToFixed(now.getFullYear(), now.getMonth() + 1, now.getDate());
    chemState.cycle = null;
    chemState.day = null;
    toolClear(toolEl('chem-body'));
    toolClear(toolEl('chem-bar'));
    readerSheetCloseAll('screen-tool-chemirat');
    chemLoadPlan().then(plan => { if (plan) chemRender(); else chemMessage(t('chemirat.unavailable')); });
}

function chemMessage(text) {
    const body = toolEl('chem-body');
    toolClear(body);
    toolClear(toolEl('chem-bar'));
    const p = document.createElement('p');
    p.className = 'tool-small';
    p.textContent = text;
    body.appendChild(p);
}

function chemGo(day) {
    chemState.day = day;
    chemRender();
}

// Choisir le jour : la position, en haut de l'écran, ouvre un panneau avec tous les jours du plan, rangés par règle. Il s'ouvre sur la loi lue ;
// Le bouton Aller au jour 1 reste collé en haut, pour ne pas avoir à remonter toute la liste.
const CHEM_SHEET = 'chem-sheet';

function chemRange(day) {
    return day.seifim[0] === day.seifim[1] ? '§ ' + day.seifim[0] : '§ ' + day.seifim[0] + '–' + day.seifim[1];
}

function chemPick(day) {
    readerSheetClose(CHEM_SHEET, true);
    chemGo(day);
    const screen = document.getElementById('screen-tool-chemirat');
    screen.scrollTop = 0;
    const where = screen.querySelector('.chem-where');
    if (where) readerRestoreFocus(where);
}

function chemSheetBuild() {
    let sheet = document.getElementById(CHEM_SHEET);
    if (sheet) return sheet;
    sheet = chemEl('div', 'reader-sheet chem-days');
    sheet.id = CHEM_SHEET;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', CHEM_SHEET + '-title');
    sheet.hidden = true;
    const backdrop = chemEl('div', 'reader-sheet-backdrop');
    backdrop.onclick = () => readerSheetClose(CHEM_SHEET);
    const panel = chemEl('div', 'reader-sheet-panel');
    panel.tabIndex = -1;
    const top = chemEl('div', 'chem-days-top');
    const head = chemEl('div', 'reader-sheet-head');
    const title = chemEl('h3', '', t('chemirat.pick_title'));
    title.id = CHEM_SHEET + '-title';
    const done = chemEl('button', 'reader-sheet-done', t('tools.reader_done'));
    done.type = 'button';
    done.onclick = () => readerSheetClose(CHEM_SHEET);
    head.append(title, done);
    const first = chemEl('button', 'settings-link-btn chem-first', t('chemirat.first_day'));
    first.type = 'button';
    first.onclick = () => chemPick(1);
    top.append(head, first);
    panel.append(top, chemEl('div', 'chem-days-list'));
    sheet.append(backdrop, panel);
    document.getElementById('screen-tool-chemirat').appendChild(sheet);
    return sheet;
}

function chemDaysOpen(n, today, opener) {
    const sheet = chemSheetBuild();
    const list = sheet.querySelector('.chem-days-list');
    toolClear(list);
    const titles = [];
    let klal = null;
    chemPlan.jours.forEach(day => {
        if (day.klal !== klal) {
            klal = day.klal;
            const k = chemPlan.klalim[klal];
            list.appendChild(chemEl('p', 'reader-sheet-label', t('chemirat.part_' + k.partie) + ' · ' + t('chemirat.klal', { n: k.klal })));
        }
        const row = chemEl('button', 'chem-day');
        row.type = 'button';
        if (day.n === n) row.setAttribute('aria-current', 'true');
        // Le titre du plan est en français ; dans une autre langue, il vient du fichier de traduction de la règle (plus bas).
        const title = chemEl('span', 'chem-day-title', UI_LANG === LanguageCore.BASE ? day.titre || '' : '');
        titles.push({ day: day, el: title });
        const info = chemEl('span', 'chem-day-info', chemRange(day));
        if (day.n === today) info.prepend(chemEl('strong', '', t('chemirat.today_tag') + ' · '));
        const text = chemEl('span', 'chem-day-text');
        text.append(title, info);
        row.append(chemEl('span', 'chem-day-n', t('chemirat.day_n', { n: day.n })), text);
        row.onclick = () => chemPick(day.n);
        list.appendChild(row);
    });
    readerSheetOpen(CHEM_SHEET, opener);
    const current = list.querySelector('[aria-current]');
    const show = () => { if (current) current.scrollIntoView({ block: 'center' }); };
    show();
    if (UI_LANG !== LanguageCore.BASE) {
        Promise.all(titles.map(x => (x.day.traduit ? chemFetch('fr/' + x.day.klal) : Promise.resolve(null)))).then(files => {
            files.forEach((file, i) => {
                const jour = file && file.jours && file.jours[String(titles[i].day.seifim[0])];
                if (jour) titles[i].el.textContent = jour.titre;
            });
            show();
        });
    }
}

function chemEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

function chemRender() {
    const active = ChemiratCore.positions(chemState.fixed, chemPlan, chemCalendar());
    // Hors cycle : pas de loi « du jour », mais la lecture reste libre (on ouvre sur la dernière loi) et on annonce le prochain départ.
    const next = active.length ? null : ChemiratCore.upcoming(chemState.fixed, chemPlan, chemCalendar());
    if (!active.length && !next) { chemMessage(t('chemirat.rest')); return; }
    const pos = active.length ? ChemiratCore.pick(active, chemState.cycle || chemPrefCycle()) : { cycle: null, day: 0, next: next };
    chemState.cycle = pos.cycle;
    const today = pos.day;
    const n = chemState.day && chemState.day >= 1 && chemState.day <= chemPlan.length ? chemState.day : (today || chemPlan.length);
    const day = ChemiratCore.dayOf(chemPlan, n);
    const token = ++chemState.token;
    // Le texte de la règle du jour : l'hébreu (obligatoire) et la traduction (si elle existe).
    Promise.all([chemFetch('he/' + day.klal), day.traduit ? chemFetch('fr/' + day.klal) : Promise.resolve(null)]).then(([he, fr]) => {
        if (token !== chemState.token) return;   // un autre jour a été demandé entretemps
        if (!he) { chemMessage(t('chemirat.unavailable')); return; }
        chemDraw(active, pos, today, n, day, he, fr);
    });
}

function chemDraw(active, pos, today, n, day, he, fr) {
    const body = toolEl('chem-body');
    toolClear(body);
    const hasFr = !!(day.traduit && fr && fr.seifim);
    const lang = hasFr ? chemPrefLang() : 'he';   // sans traduction, il n'y a que l'hébreu à montrer

    // Deux cycles en même temps : on choisit celui qu'on suit.
    if (active.length > 1) {
        const seg = chemEl('div', 'segmented');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', t('chemirat.cycle_pick'));
        active.slice().sort((a, b) => a.cycle - b.cycle).forEach(p => {
            const b = chemEl('button', p.cycle === pos.cycle ? 'active' : '', t('chemirat.cycle_n', { n: p.cycle }));
            b.type = 'button';
            b.setAttribute('aria-pressed', p.cycle === pos.cycle ? 'true' : 'false');
            b.onclick = () => { chemSavePrefCycle(p.cycle); chemState.cycle = p.cycle; chemState.day = null; chemRender(); };
            seg.appendChild(b);
        });
        body.appendChild(seg);
    }

    const k = chemPlan.klalim[day.klal];
    let position;
    if (pos.next) {
        const g = CalendarYearCore.fixedToGregorian(pos.next.start);
        const date = g.day + (g.day === 1 ? 'er' : '') + ' ' + CHEM_MONTHS[g.month - 1] + ' ' + g.year;
        body.appendChild(chemEl('p', 'chem-rest', t('chemirat.rest_next', { cycle: pos.next.cycle, date: date, depart: t('chemirat.month_' + pos.next.depart.mois, { jour: pos.next.depart.jour === 1 ? '1er' : pos.next.depart.jour }) })));
        position = t('chemirat.position_free', { n: n, total: chemPlan.length });
    } else position = t('chemirat.position', { n: n, total: chemPlan.length, cycle: pos.cycle }) + (n === today ? '' : ' · ' + t('chemirat.not_today'));
    // La position est une ligne à toucher : elle ouvre la liste des jours.
    const where = chemEl('button', 'chem-where');
    where.type = 'button';
    where.setAttribute('aria-haspopup', 'dialog');
    const lines = chemEl('span', 'chem-where-text');
    lines.append(chemEl('strong', '', position), chemEl('span', '', t('chemirat.part_' + k.partie) + ' · ' + t('chemirat.klal', { n: k.klal }) + ' · ' + chemRange(day)));
    const arrow = chemEl('span', 'chem-where-arrow', '▾');
    arrow.setAttribute('aria-hidden', 'true');
    where.append(lines, arrow);
    where.onclick = () => chemDaysOpen(n, today, where);
    body.appendChild(where);

    // Les réglages d'affichage : la langue du texte (français, hébreu, ou les deux) et sa taille (A− / A+, le même réglage que le Tanakh et le Talmud).
    const bar = chemEl('div', 'chem-options');
    if (hasFr) {
        const seg = chemEl('div', 'segmented chem-lang');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', t('chemirat.lang_label'));
        [['fr', t('chemirat.lang_fr')], ['he', t('chemirat.lang_he')], ['both', t('chemirat.lang_both')]].forEach(([value, text]) => {
            const b = chemEl('button', lang === value ? 'active' : '', text);
            b.type = 'button';
            if (value === 'he') b.lang = 'he';
            b.setAttribute('aria-pressed', lang === value ? 'true' : 'false');
            b.onclick = () => { chemSavePrefs({ lang: value }); chemDraw(active, pos, today, n, day, he, fr); };
            seg.appendChild(b);
        });
        bar.appendChild(seg);
    }
    const size = chemEl('div', 'chem-size');
    size.setAttribute('role', 'group');
    size.setAttribute('aria-label', t('tools.reader_size'));
    [[-1, 'A−', 'chem-size-small'], [1, 'A+', 'chem-size-big']].forEach(([step, text, cls]) => {
        const b = chemEl('button', 'reader-size-btn ' + cls, text);
        b.type = 'button';
        b.dataset.step = String(step);
        b.onclick = () => { if (typeof readerSizeStep === 'function') readerSizeStep(step); };
        size.appendChild(b);
    });
    bar.appendChild(size);
    body.appendChild(bar);

    const jourFr = hasFr && fr.jours ? fr.jours[String(day.seifim[0])] : null;
    const card = chemEl('article', 'chem-card');
    if (jourFr) card.appendChild(chemEl('h3', '', jourFr.titre));
    // L'idée du jour, avant le texte.
    if (jourFr && jourFr.retenir && lang !== 'he') {
        const key = chemEl('p', 'chem-key');
        key.append(chemEl('strong', '', t('chemirat.remember') + ' '), document.createTextNode(jourFr.retenir));
        card.appendChild(key);
    }
    // La première fois qu'on entre dans une règle, son chapeau.
    if (day.seifim[0] === 1) {
        if (lang !== 'he' && fr && fr.intro) card.appendChild(chemEl('p', 'chem-intro chem-fr', fr.intro));
        else if (lang !== 'fr' && he.intro && he.intro.length) card.appendChild(chemHebrew(he.intro.join(' ')));
    }
    ChemiratCore.seifimOf(day, he.seifim).forEach(s => {
        const block = chemEl('section', 'chem-seif');
        block.appendChild(chemEl('span', 'chem-seif-n', '§ ' + s.n));
        // La traduction d'un seif : un texte, ou une liste de paragraphes (un par paragraphe de l'hébreu) ; chacun est coupé en paragraphes de lecture.
        if (lang !== 'he' && fr && fr.seifim && fr.seifim[s.n - 1]) {
            [].concat(fr.seifim[s.n - 1]).forEach(par => ChemiratCore.chunk(par).forEach(piece => block.appendChild(chemEl('p', 'chem-fr', piece))));
        }
        if (lang !== 'fr') s.paragraphs.forEach(par => block.appendChild(chemHebrew(par)));
        card.appendChild(block);
    });
    if (!day.traduit) card.appendChild(chemEl('p', 'tool-small', t('chemirat.no_translation')));
    if (jourFr && jourFr.retenir && lang === 'he') {
        const key = chemEl('p', 'chem-key');
        key.append(chemEl('strong', '', t('chemirat.remember') + ' '), document.createTextNode(jourFr.retenir));
        card.appendChild(key);
    }
    body.appendChild(card);

    // « Lu » : le suivi d'étude (Réglages), seulement s'il est activé et pour la loi d'aujourd'hui.
    if (n === today && typeof studyOn === 'function' && studyOn() && typeof studyStore === 'function') {
        const done = StudyCore.isDone(studyStore(), 'chemirat', chemState.fixed);
        // Le style des boutons d'un livre de la Bibliothèque ; une fois lu, une coche verte.
        const mark = chemEl('button', 'settings-link-btn chem-read' + (done ? ' is-done' : ''));
        mark.type = 'button';
        if (done) {
            const check = chemEl('span', 'chem-check', '✓');
            check.setAttribute('aria-hidden', 'true');
            mark.appendChild(check);
        }
        mark.appendChild(document.createTextNode(done ? t('chemirat.read_done') : t('chemirat.read_todo')));
        mark.setAttribute('aria-pressed', done ? 'true' : 'false');
        mark.onclick = () => {
            studyToggle('chemirat', chemState.fixed);
            chemDraw(active, pos, today, n, day, he, fr);
            // La coche apparaît d'un petit bond, au toucher seulement (pas à chaque réouverture de l'écran).
            const tick = toolEl('chem-body').querySelector('.chem-check');
            if (tick) tick.classList.add('is-new');
        };
        body.appendChild(mark);
    }
    // Le livre intégral (Bibliothèque), ouvert au premier seif du jour, avec les notes de l'auteur.
    if (typeof sefOpenChapter === 'function') {
        const full = chemEl('button', 'action-btn-wide chem-full', t('chemirat.full_book'));
        full.type = 'button';
        full.onclick = () => sefOpenChapter('hafets-haim', day.klal, day.seifim[0] - 1, 'screen-tool-chemirat');
        body.appendChild(full);
    }
    body.appendChild(chemEl('p', 'tool-small', t('chemirat.advice')));
    body.appendChild(chemEl('p', 'tool-small chem-credits', t('chemirat.credits')));

    // La barre fixe du bas (comme celle de Hanouka) : on passe d'une loi à l'autre sans remonter.
    const nav = toolEl('chem-bar');
    toolClear(nav);
    [[-1, 'chemirat.prev', n > 1], [0, 'chemirat.today', !!today && n !== today], [1, 'chemirat.next', n < chemPlan.length]].forEach(([step, key, on]) => {
        if (!on) return;
        const b = chemEl('button', 'btn-secondary', t(key));
        b.type = 'button';
        b.onclick = () => { chemGo(step === 0 ? today : n + step); const screen = document.getElementById('screen-tool-chemirat'); if (screen) screen.scrollTop = 0; };
        nav.appendChild(b);
    });
    if (typeof readerApplySize === 'function') readerApplySize();
}

function chemHebrew(text) {
    const p = chemEl('p', 'chem-he', text);
    p.lang = 'he';
    p.dir = 'rtl';
    return p;
}
