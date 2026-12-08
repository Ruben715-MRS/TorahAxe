// =========================================================================
// === LE SÉFER 'HAFETS 'HAÏM, UN EXTRAIT PAR JOUR (écran d'Étude et carte d'Aujourd'hui) ===
// =========================================================================
// Les lois de la médisance (lachon hara) et du colportage (rekhilouth), d'après le Séfer 'Hafets 'Haïm (1873), lues en deux cycles qui recommencent au 1er Tishri et au
// 1er Nissan (calcul : js/chemiratCore.js, testé). Données, chargées à la demande :
//   data/chemirat/plan.json : le découpage de TorahAxe en jours (des seifim entiers), et quels jours sont traduits ;
//   data/chemirat/he/<règle>.json : le texte hébreu (domaine public ; version Wikisource via Sefaria, CC-BY-SA : crédit affiché sous l'écran) ;
//   data/chemirat/fr/<règle>.json : la traduction française de TorahAxe, quand elle existe (sinon l'hébreu seul).
// Le tout est régénéré par scripts/chemirat/build.js. Tout passe par textContent, jamais par du HTML. Outil d'étude, pas une décision de halakha.

const CHEM_KEY = 'torahaxe_chemirat_v1';
let chemPlan = null;
let chemPlanPromise = null;
const chemFiles = {};   // « he/lh1 » → promesse du fichier
const chemState = { fixed: null, cycle: null, day: null, token: 0 };

function chemFetch(rel) {
    if (!chemFiles[rel]) {
        chemFiles[rel] = fetch('data/chemirat/' + rel + '.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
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

function chemPrefCycle() {
    try { return JSON.parse(localStorage.getItem(CHEM_KEY) || 'null').cycle || null; } catch (e) { return null; }
}
function chemSavePrefCycle(cycle) {
    try { localStorage.setItem(CHEM_KEY, JSON.stringify({ cycle: cycle })); } catch (e) { /* valable pour cette séance */ }
}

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

function toolChemiratInit() {
    const home = typeof homeDay === 'function' ? homeDay() : null;
    const now = new Date();
    chemState.fixed = home ? home.fixed : CalendarYearCore.gregorianToFixed(now.getFullYear(), now.getMonth() + 1, now.getDate());
    chemState.cycle = null;
    chemState.day = null;
    toolClear(toolEl('chem-body'));
    chemLoadPlan().then(plan => { if (plan) chemRender(); else chemMessage(t('chemirat.unavailable')); });
}

function chemMessage(text) {
    const body = toolEl('chem-body');
    toolClear(body);
    const p = document.createElement('p');
    p.className = 'tool-small';
    p.textContent = text;
    body.appendChild(p);
}

function chemGo(day) {
    chemState.day = day;
    chemRender();
}

function chemEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

function chemRender() {
    const active = ChemiratCore.positions(chemState.fixed, chemPlan, chemCalendar());
    if (!active.length) { chemMessage(t('chemirat.rest')); return; }
    const pos = ChemiratCore.pick(active, chemState.cycle || chemPrefCycle());
    chemState.cycle = pos.cycle;
    const today = pos.day;
    const n = chemState.day && chemState.day >= 1 && chemState.day <= chemPlan.length ? chemState.day : today;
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
    const range = day.seifim[0] === day.seifim[1] ? '§ ' + day.seifim[0] : '§ ' + day.seifim[0] + '–' + day.seifim[1];
    body.appendChild(chemEl('p', 'tool-small', t('chemirat.position', { n: n, total: chemPlan.length, cycle: pos.cycle }) + (n === today ? '' : ' · ' + t('chemirat.not_today'))));
    body.appendChild(chemEl('p', 'tool-small', t('chemirat.part_' + k.partie) + ' · ' + t('chemirat.klal', { n: k.klal }) + ' · ' + range));

    const jourFr = fr && fr.jours ? fr.jours[String(day.seifim[0])] : null;
    const card = chemEl('article', 'chem-card');
    if (jourFr) card.appendChild(chemEl('h3', '', jourFr.titre));
    // La première fois qu'on entre dans une règle, son chapeau.
    if (day.seifim[0] === 1) {
        if (fr && fr.intro) card.appendChild(chemEl('p', 'chem-intro', fr.intro));
        else if (he.intro && he.intro.length) card.appendChild(chemHebrew(he.intro.join(' ')));
    }
    ChemiratCore.seifimOf(day, he.seifim).forEach(s => {
        const block = chemEl('section', 'chem-seif');
        block.appendChild(chemEl('span', 'chem-seif-n', '§ ' + s.n));
        // La traduction d'un seif : un texte, ou une liste de paragraphes (un par paragraphe de l'hébreu).
        if (fr && fr.seifim && fr.seifim[s.n - 1]) [].concat(fr.seifim[s.n - 1]).forEach(par => block.appendChild(chemEl('p', 'chem-fr', par)));
        s.paragraphs.forEach(par => block.appendChild(chemHebrew(par)));
        card.appendChild(block);
    });
    if (!day.traduit) card.appendChild(chemEl('p', 'tool-small', t('chemirat.no_translation')));
    if (jourFr && jourFr.retenir) {
        const key = chemEl('p', 'chem-key');
        key.append(chemEl('strong', '', t('chemirat.remember') + ' '), document.createTextNode(jourFr.retenir));
        card.appendChild(key);
    }
    body.appendChild(card);

    const nav = chemEl('div', 'chem-nav');
    [[-1, 'chemirat.prev', n > 1], [0, 'chemirat.today', n !== today], [1, 'chemirat.next', n < chemPlan.length]].forEach(([step, key, on]) => {
        if (!on) return;
        const b = chemEl('button', 'btn-secondary', t(key));
        b.type = 'button';
        b.onclick = () => chemGo(step === 0 ? today : n + step);
        nav.appendChild(b);
    });
    body.appendChild(nav);
    body.appendChild(chemEl('p', 'tool-small', t('chemirat.advice')));
    body.appendChild(chemEl('p', 'tool-small chem-credits', t('chemirat.credits')));
}

function chemHebrew(text) {
    const p = chemEl('p', 'chem-he', text);
    p.lang = 'he';
    p.dir = 'rtl';
    return p;
}
