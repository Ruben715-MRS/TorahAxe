// =========================================================================
// === UNE LOI PAR JOUR SUR LA MÉDISANCE (écran d'Étude et carte d'Aujourd'hui) ===
// =========================================================================
// Une loi (et parfois une histoire) par jour, selon deux cycles de 221 jours qui recommencent au 1er Tishri et au 1er Nissan : voir js/chemiratCore.js (calcul, testé).
// Les lois sont dans data/chemirat/lois.json, chargées à la demande. Ce sont des textes de TorahAxe d'après le Séfer 'Hafets 'Haïm, jamais ceux d'une édition publiée.
// Tout passe par textContent, jamais par du HTML. La carte n'apparaît qu'une fois les données chargées (la première fois, l'accueil se redessine alors).
// Outil d'étude : en cas de doute, on demande à son rabbin (rappelé sous chaque loi).

const CHEM_KEY = 'torahaxe_chemirat_v1';
let chemData = null;
let chemPromise = null;
const chemState = { fixed: null, cycle: null, day: null };

function chemLoad() {
    if (!chemPromise) {
        chemPromise = fetch('data/chemirat/lois.json').then(r => (r.ok ? r.json() : null)).then(json => {
            chemData = json && ChemiratCore.problems(json).length === 0 ? json : null;
            return chemData;
        }).catch(() => { chemPromise = null; return null; });
    }
    return chemPromise;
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

// La loi d'aujourd'hui pour la carte de l'accueil : { position, lesson, total } ou null (données pas encore chargées, hors cycle, ou loi pas encore écrite).
function chemTodayLesson(fixed) {
    if (!chemData) {
        if (!chemPromise) chemLoad().then(d => { if (d && typeof homeRefresh === 'function') homeRefresh(); });
        return null;
    }
    const pos = ChemiratCore.pick(ChemiratCore.positions(fixed, chemData, chemCalendar()), chemPrefCycle());
    const lesson = pos ? ChemiratCore.lessonOf(chemData.lois, pos.day) : null;
    return lesson ? { position: pos, lesson: lesson, total: chemData.length } : null;
}

function toolChemiratInit() {
    const day = typeof homeDay === 'function' ? homeDay() : null;
    chemState.fixed = day ? day.fixed : CalendarYearCore.gregorianToFixed(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    chemState.cycle = null;
    chemState.day = null;
    const body = toolEl('chem-body');
    toolClear(body);
    chemLoad().then(data => { if (data) chemRender(); else chemFail(); });
}

function chemFail() {
    const body = toolEl('chem-body');
    toolClear(body);
    const p = document.createElement('p');
    p.className = 'tool-small';
    p.textContent = t('chemirat.unavailable');
    body.appendChild(p);
}

// Les cycles en cours aujourd'hui, et celui qu'on lit.
function chemActive() { return ChemiratCore.positions(chemState.fixed, chemData, chemCalendar()); }

function chemGo(day) {
    chemState.day = day;
    chemRender();
}

function chemRender() {
    const body = toolEl('chem-body');
    toolClear(body);
    const active = chemActive();
    if (!active.length) {
        const p = document.createElement('p');
        p.className = 'tool-small';
        p.textContent = t('chemirat.rest');
        body.appendChild(p);
        return;
    }
    const wanted = chemState.cycle || chemPrefCycle();
    const pos = ChemiratCore.pick(active, wanted);
    chemState.cycle = pos.cycle;
    const today = pos.day;
    const day = chemState.day && chemState.day >= 1 && chemState.day <= chemData.length ? chemState.day : today;

    // Deux cycles en même temps (quelques semaines par an) : on choisit celui qu'on suit.
    if (active.length > 1) {
        const seg = document.createElement('div');
        seg.className = 'segmented';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', t('chemirat.cycle_pick'));
        active.slice().sort((a, b) => a.cycle - b.cycle).forEach(p => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = p.cycle === pos.cycle ? 'active' : '';
            b.setAttribute('aria-pressed', p.cycle === pos.cycle ? 'true' : 'false');
            b.textContent = t('chemirat.cycle_n', { n: p.cycle });
            b.onclick = () => { chemSavePrefCycle(p.cycle); chemState.cycle = p.cycle; chemState.day = null; chemRender(); };
            seg.appendChild(b);
        });
        body.appendChild(seg);
    }

    const pos1 = document.createElement('p');
    pos1.className = 'tool-small';
    pos1.textContent = t('chemirat.position', { n: day, total: chemData.length, cycle: pos.cycle }) + (day === today ? '' : ' · ' + t('chemirat.not_today'));
    body.appendChild(pos1);

    const lesson = ChemiratCore.lessonOf(chemData.lois, day);
    const card = document.createElement('article');
    card.className = 'tool-card chem-card';
    if (!lesson) {
        const p = document.createElement('p');
        p.className = 'tool-small';
        p.textContent = t('chemirat.missing');
        card.appendChild(p);
    } else {
        const h = document.createElement('h3');
        h.textContent = lesson.titre;
        const law = document.createElement('p');
        law.textContent = lesson.loi;
        const key = document.createElement('p');
        key.className = 'chem-key';
        const keyLabel = document.createElement('strong');
        keyLabel.textContent = t('chemirat.remember') + ' ';
        key.append(keyLabel, document.createTextNode(lesson.retenir));
        const src = document.createElement('p');
        src.className = 'tool-small';
        src.textContent = t('chemirat.source') + ' ' + lesson.source;
        card.append(h, law, key, src);
        if (lesson.histoire) {
            const det = document.createElement('details');
            det.className = 'chem-story';
            const sum = document.createElement('summary');
            sum.textContent = t('chemirat.story') + ' : ' + lesson.histoire.titre;
            const txt = document.createElement('p');
            txt.textContent = lesson.histoire.texte;
            const ssrc = document.createElement('p');
            ssrc.className = 'tool-small';
            ssrc.textContent = t('chemirat.source') + ' ' + lesson.histoire.source;
            det.append(sum, txt, ssrc);
            card.appendChild(det);
        }
    }
    body.appendChild(card);

    const nav = document.createElement('div');
    nav.className = 'chem-nav';
    [[-1, 'chemirat.prev', day > 1], [0, 'chemirat.today', day !== today], [1, 'chemirat.next', day < chemData.length]].forEach(([step, key, on]) => {
        if (!on) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-secondary';
        b.textContent = t(key);
        b.onclick = () => chemGo(step === 0 ? today : day + step);
        nav.appendChild(b);
    });
    body.appendChild(nav);

    const note = document.createElement('p');
    note.className = 'tool-small';
    note.textContent = t('chemirat.advice');
    body.appendChild(note);
}
