// =========================================================================
// === SIMULATION DE MOMENT : Réglages › Simulation de moment, et la barre « Simulation activée » ===
// =========================================================================
// On choisit un jour et une heure (n'importe quand) : toute l'app les prend pour « maintenant » (Aujourd'hui, Zmanim, Siddour, calendrier…).
// L'horloge est dans js/clockCore.js (`Clock`, pur et testé). Ici : la feuille glissante (frise du jour, raccourcis) et la barre.
// - L'heure est FIGÉE par défaut ; « Qui s'écoule » la fait avancer à partir de l'instant choisi.
// - Le lieu est facultatif : sans choix, on garde le lieu et le profil de l'utilisateur (Israël / diaspora compris) ; sinon on simule un autre lieu.
// - Pendant la simulation, la série de jours, l'expérience et le défi du jour ne sont pas enregistrés ; les rappels et les widgets gardent le vrai moment.
// - Tout changement recharge la page : les écrans (accueil, Zmanim, Siddour…) gardent leur jour en mémoire, un rechargement les recalcule tous, sans exception.
//   La simulation reste dans sessionStorage : elle survit au rechargement, et disparaît quand on ferme l'app.

let simDraft = null;   // { date: 'AAAA-MM-JJ', time: 'HH:MM', running: bool, place: null (mon lieu) ou un lieu { name, lat, lon, elevation, tz } }
let simQuery = '';     // la recherche de lieu en cours de saisie
let simFound = null;   // ses résultats : [{ place, detail }], ou { error }, ou { loading }

function simPad(n) { return (n < 10 ? '0' : '') + n; }

// Le lieu des Zmanim de l'utilisateur (le vrai, jamais celui d'une simulation), ou null.
function simUserPlace() {
    try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; }
}

// Le fuseau dans lequel on lit l'heure de la simulation : celui du lieu simulé, sinon du lieu de l'utilisateur, sinon de l'appareil (null).
function simTzOf(place) {
    if (place) return place.tz;
    const own = simUserPlace();
    return own ? own.tz : null;
}

// Le formulaire au départ : la simulation en cours, sinon maintenant (le vrai).
function simDraftInit() {
    if (Clock.isOn()) {
        const p = Clock.place();
        const w = ClockCore.instantToWall(simTzOf(p), Clock.now());
        return { date: w.year + '-' + simPad(w.month) + '-' + simPad(w.day), time: simPad(w.hour) + ':' + simPad(w.minute), running: Clock.isRunning(), place: p };
    }
    const w = ClockCore.instantToWall(simTzOf(null), Clock.realNow());
    return { date: w.year + '-' + simPad(w.month) + '-' + simPad(w.day), time: simPad(w.hour) + ':' + simPad(w.minute), running: false, place: null };
}

// Le texte du formulaire → un instant, ou null s'il est incomplet.
function simDraftInstant(d) {
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || ''), tm = /^(\d{1,2}):(\d{2})$/.exec(d.time || '');
    if (!dm || !tm) return null;
    const ms = ClockCore.wallToInstant(simTzOf(d.place), { year: +dm[1], month: +dm[2], day: +dm[3], hour: +tm[1], minute: +tm[2] });
    return isFinite(ms) ? ms : null;
}

function simReload() {
    try { location.reload(); } catch (e) { /* hors navigateur : la prochaine ouverture recalcule */ }
}

function simApply() {
    if (!simDraft) simDraft = simDraftInit();
    const at = simDraftInstant(simDraft);
    if (at === null) { if (typeof showToast === 'function') showToast(tx('Choisissez un jour et une heure.')); return; }
    Clock.start({ at: at, running: simDraft.running, place: simDraft.place });
    simDraft = null;
    simFound = null;
    simReload();
}

function simBackToToday() {
    Clock.stop();
    simDraft = null;
    simReload();
}

function simShift(ms) {
    Clock.shift(ms);
    simDraft = null;
    simReload();
}

// Les prochaines fêtes (avec leur jour), pour y sauter d'un geste : [{ fixed, label, iso }].
function simUpcomingFeasts() {
    const israel = simIsraelOf(simDraft || { place: null });
    const base = Clock.isOn() ? Clock.now() : Clock.realNow();
    const w = ClockCore.instantToWall(simTzOf(simDraft ? simDraft.place : null), base);
    const today = CalendarYearCore.gregorianToFixed(w.year, w.month, w.day);
    const hy = HebrewCalendarCore.hebrewFromFixed(today).year;
    const out = [];
    [hy, hy + 1].forEach(year => HebrewCalendarCore.feastsOf(year, israel, false).forEach(f => {
        if (f.kind === 'period' || f.last < today || f.fixed > today + 400) return;
        const g = CalendarYearCore.fixedToGregorian(Math.max(f.fixed, today));
        out.push({ fixed: f.fixed, label: t('tools.hcal_f_' + HebrewCalendarCore.feastNameId(f.id, f.fixed, israel) + '_name') + ' — ' + tx('{day}/{month}/{year}', { day: g.day, month: g.month, year: g.year }), iso: g.year + '-' + simPad(g.month) + '-' + simPad(g.day) });
    }));
    return out.sort((a, b) => a.fixed - b.fixed);
}

// La même recherche de localité que dans Zmanim (Open-Meteo, js/app/zmanim.js) : les résultats sont des lieux complets (coordonnées, altitude, fuseau).
function simSearch(query) {
    const q = String(query || '').trim();
    if (q.length < 2) { simFound = { error: t('tools.zm_search_short') }; simSheetRender(); return; }
    simFound = { loading: true };
    simSheetRender();
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, 8000);
    fetch(ZM_GEOCODER + '?name=' + encodeURIComponent(q) + '&count=10&format=json&language=' + encodeURIComponent(zmLocale()), controller ? { signal: controller.signal } : undefined)
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => {
            const list = ZmanimCore.parseGeocoding(json);
            simFound = list.length ? list : { error: t('tools.zm_search_none', { q: q }) };
        })
        .catch(() => { simFound = { error: t('tools.zm_search_offline') }; })
        .then(() => { clearTimeout(timeout); simSheetRender(); });
}

function simEl(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
}

function simSeg(label, options, current, onPick) {
    const seg = simEl('div', 'segmented sim-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', label);
    options.forEach(o => {
        const b = simEl('button', current === o[0] ? 'active' : '', o[1]);
        b.type = 'button';
        b.setAttribute('aria-pressed', current === o[0] ? 'true' : 'false');
        b.onclick = () => onPick(o[0]);
        seg.appendChild(b);
    });
    return seg;
}

// --- La feuille « Simulation de moment » (index.html : #sim-sheet) --------------------------------------------------------------------------------
// On l'ouvre depuis le raccourci en tête de Réglages et depuis la barre « Simulation ».
// Le haut : le jour (civil et hébraïque) et l'heure en grand ; une semaine de jours ; la frise de la journée (nuit, aube, jour, coucher, et les
// fenêtres de Chaharit, Minha et Arvit), avec un curseur qu'on fait glisser ; ce qu'on verra à cet instant ; des raccourcis ; le réglage fin.
let simExact = false;      // vrai : le jour et l'heure exacts (sélecteurs) sont dépliés
let simPlaceOpen = false;  // vrai : la recherche d'un autre lieu est dépliée
const SIM_STEP = 5;        // le curseur avance de 5 minutes en 5 minutes
const SIM_WEEKDAYS = [tx('dim'), tx('lun'), tx('mar'), tx('mer'), tx('jeu'), tx('ven'), tx('sam')];
const SIM_WEEKDAYS_LONG = [tx('dimanche'), tx('lundi'), tx('mardi'), tx('mercredi'), tx('jeudi'), tx('vendredi'), tx('samedi')];
const SIM_MONTHS = [tx('janvier'), tx('février'), tx('mars'), tx('avril'), tx('mai'), tx('juin'), tx('juillet'), tx('août'), tx('septembre'), tx('octobre'), tx('novembre'), tx('décembre')];

function simFixedOf(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? CalendarYearCore.gregorianToFixed(+m[1], +m[2], +m[3]) : null;
}
function simIsoOf(fixed) {
    const g = CalendarYearCore.fixedToGregorian(fixed);
    return g.year + '-' + simPad(g.month) + '-' + simPad(g.day);
}
function simMinutesOf(time) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time || '');
    return m ? +m[1] * 60 + +m[2] : 9 * 60;
}
function simTimeOf(minutes) {
    const v = Math.max(0, Math.min(1439, Math.round(minutes)));
    return simPad(Math.floor(v / 60)) + ':' + simPad(v % 60);
}
function simWeekdayOf(fixed) { return ((fixed % 7) + 7) % 7; }   // 0 = dimanche (le jour fixe 1, 1er janvier de l'an 1, est un lundi)
// Le lieu des calculs : le lieu simulé choisi, sinon le lieu des Zmanim de l'utilisateur, sinon aucun (pas d'horaires).
function simPlaceOf(d) { return d.place || simUserPlace(); }
function simIsraelOf(d) {
    if (d.place) return ZmanimCore.inIsrael(d.place);
    const own = simUserPlace();
    return typeof ProfileCore !== 'undefined' && typeof profileDomicile === 'function'
        ? ProfileCore.isIsrael(profileDomicile(), own ? ZmanimCore.inIsrael(own) : false) : false;
}
function simOpts() { return typeof zmStoredOpts === 'function' ? zmStoredOpts() : {}; }
// Les horaires du jour `fixed` au lieu `place`, ou null sans lieu.
function simZmanimOf(place, fixed) {
    if (!place || fixed === null) return null;
    const g = CalendarYearCore.fixedToGregorian(fixed);
    return ZmanimCore.zmanim(place, g.year, g.month, g.day, simOpts());
}
// Un instant → minutes depuis minuit, à l'heure du lieu (0 ou 1440 s'il tombe la veille ou le lendemain).
function simMinuteOfInstant(tz, ms, fixed) {
    if (ms === null || ms === undefined) return null;
    const w = ClockCore.instantToWall(tz, ms);
    const day = CalendarYearCore.gregorianToFixed(w.year, w.month, w.day);
    if (day !== fixed) return day < fixed ? 0 : 1440;
    return w.hour * 60 + w.minute;
}

// Les repères de la frise du jour : { alot, netz, shkia, tzeit (minutes), marks: [{ id, label, at }], bands: [{ key, from, to }] }, ou null sans lieu.
function simDayFrise(d) {
    const place = simPlaceOf(d), fixed = simFixedOf(d.date);
    const z = simZmanimOf(place, fixed);
    if (!z) return null;
    const at = (key) => simMinuteOfInstant(place.tz, ZmanimCore.rounded(z, key), fixed);
    const alot = at('alot'), netz = at('netz'), chatzot = at('chatzot'), shkia = at('shkia'), tzeit = at('tzeit');
    const marks = [['alot', tx('Aube'), alot], ['netz', tx('Lever'), netz], ['chatzot', tx('Midi'), chatzot], ['shkia', tx('Coucher'), shkia], ['tzeit', tx('Étoiles'), tzeit]]
        .filter(m => m[2] !== null && m[2] > 0 && m[2] < 1440).map(m => ({ id: m[0], label: m[1], at: m[2] }));
    const bands = [];
    const band = (key, from, to) => { if (from !== null && to !== null && to > from) bands.push({ key: key, from: from, to: to }); };
    band('shacharit', alot, at('tefilaGra'));
    band('mincha', at('minchaGedola'), z.minchaLate ? at('minchaLate') : shkia);
    band('arvit', tzeit, 1440);
    return { alot: alot, netz: netz, shkia: shkia, tzeit: tzeit, marks: marks, bands: bands };
}

// Le dégradé du ciel : nuit, aube, jour, coucher, nuit (couleurs fixes : la frise reste lisible en mode sombre).
function simSkyGradient(f) {
    const NIGHT = '#1c2a4a', TWILIGHT = '#8fa7cc', DAY = '#e6edf6';
    if (!f || f.netz === null || f.shkia === null) return 'linear-gradient(90deg, ' + NIGHT + ', ' + TWILIGHT + ' 30%, ' + DAY + ' 50%, ' + TWILIGHT + ' 70%, ' + NIGHT + ')';
    const pct = (m) => (Math.max(0, Math.min(1440, m)) / 14.4).toFixed(2) + '%';
    const dawn = f.alot !== null ? f.alot : f.netz - 90, night = f.tzeit !== null ? f.tzeit : f.shkia + 45;
    return 'linear-gradient(90deg, ' + NIGHT + ' 0%, ' + NIGHT + ' ' + pct(dawn) + ', ' + TWILIGHT + ' ' + pct(f.netz) + ', ' + DAY + ' ' + pct((f.netz + f.shkia) / 2)
        + ', ' + TWILIGHT + ' ' + pct(f.shkia) + ', ' + NIGHT + ' ' + pct(night) + ', ' + NIGHT + ' 100%)';
}

// Ce que l'app montrera à l'instant choisi : la prière du moment, par le même calcul que le compte à rebours de l'accueil (js/app/home.js).
function simPreview(d) {
    const place = simPlaceOf(d), at = simDraftInstant(d), fixed = simFixedOf(d.date);
    if (!place || at === null || typeof homePrayerCountdown !== 'function') return null;
    const g = CalendarYearCore.fixedToGregorian(fixed);
    const state = homePrayerCountdown({ place: place, civil: { year: g.year, month: g.month, day: g.day }, now: at });
    const time = (ms) => ZmanimCore.formatTime(ms, place.tz, uiLocale());
    if (!state) return { title: tx('Pas de prière à cette heure'), detail: '', key: '' };
    const p = state.prayer, name = tx(p.name);
    if (state.phase === 'upcoming') return { title: tx('Bientôt {name}', { name: name }), detail: tx('{name} commence à {time}', { name: name, time: time(state.target) }), key: p.key };
    if (state.phase === 'late') return { title: tx('{name}, après-coup', { name: name }), detail: tx('Horaire conseillé passé · jusqu’à {time} ({label})', { time: time(state.target), label: tx(p.late.label) }), key: p.key };
    return { title: name, detail: tx('Jusqu’à {time} ({label})', { time: time(state.target), label: tx(p.endLabel).toLowerCase() }), key: p.key };
}

// La ligne sous le jour : la date hébraïque (celle de la nuit après la sortie des étoiles), la fête du jour, le lieu.
function simHebrewLine(d) {
    const fixed = simFixedOf(d.date);
    if (fixed === null) return '';
    const f = simDayFrise(d), minute = simMinutesOf(d.time);
    const night = !!(f && f.tzeit !== null && minute >= f.tzeit);
    const hf = fixed + (night ? 1 : 0);
    const israel = simIsraelOf(d);
    let feast = '';
    try {
        const info = HebrewCalendarCore.dayInfo(hf, israel);
        const f0 = info && info.feasts && info.feasts.find(x => x.kind !== 'period');
        if (f0) feast = t('tools.hcal_f_' + HebrewCalendarCore.feastNameId(f0.id, hf, israel) + '_name');
    } catch (e) { /* pas de fête */ }
    const place = simPlaceOf(d);
    const date = hcalHebrewText(HebrewCalendarCore.hebrewFromFixed(hf));
    return [night ? tx('Nuit du {date}', { date: date }) : date, feast, place ? place.name : ''].filter(Boolean).join(' · ');
}

// Les raccourcis : [libellé, () => { date, time }]. Sans lieu, des heures ordinaires.
function simQuickMoments(d) {
    const place = simPlaceOf(d), fixed = simFixedOf(d.date);
    const wallOf = (ms, fallback) => {
        if (!place || ms === null || ms === undefined) return fallback;
        const w = ClockCore.instantToWall(place.tz, ms);
        return { date: w.year + '-' + simPad(w.month) + '-' + simPad(w.day), time: simPad(w.hour) + ':' + simPad(w.minute - (w.minute % SIM_STEP)) };
    };
    const z = simZmanimOf(place, fixed), R = (key) => (z ? ZmanimCore.rounded(z, key) : null);
    const MIN = 60000;
    const friday = fixed + ((5 - simWeekdayOf(fixed) + 7) % 7);   // le vendredi qui suit (ou qui est) le jour choisi
    return [
        [tx('Chaharit'), () => wallOf(R('netz') !== null ? R('netz') + 15 * MIN : null, { date: d.date, time: '07:30' })],
        [tx('Minha'), () => {
            const shkia = R('shkia'), gedola = R('minchaGedola');
            return wallOf(shkia !== null ? Math.max(gedola || 0, shkia - 30 * MIN) : null, { date: d.date, time: '16:00' });
        }],
        [tx('Arvit'), () => wallOf(R('tzeit') !== null ? R('tzeit') + 15 * MIN : null, { date: d.date, time: '20:00' })],
        [tx('Veille de Chabbat'), () => {
            const zf = simZmanimOf(place, friday), c = zf ? ZmanimCore.rounded(zf, 'candles') : null;
            return wallOf(c !== null ? c - 15 * MIN : null, { date: simIsoOf(friday), time: '17:00' });
        }],
        [tx('Chabbat matin'), () => {
            const zs = simZmanimOf(place, friday + 1), n = zs ? ZmanimCore.rounded(zs, 'netz') : null;
            return wallOf(n !== null ? n + 60 * MIN : null, { date: simIsoOf(friday + 1), time: '09:30' });
        }]
    ];
}

function simCtaLabel(d) {
    const fixed = simFixedOf(d.date);
    if (fixed === null) return tx('Activer la simulation');
    const g = CalendarYearCore.fixedToGregorian(fixed);
    const w = ClockCore.instantToWall(simTzOf(d.place), Clock.realNow());
    const today = CalendarYearCore.gregorianToFixed(w.year, w.month, w.day);
    const time = ZmanimCore.formatClock(d.time), month = SIM_MONTHS[g.month - 1];
    if (fixed === today) return tx('Voir l’app aujourd’hui à {time}', { time: time });
    if (fixed === today + 1) return tx('Voir l’app demain à {time}', { time: time });
    if (fixed === today - 1) return tx('Voir l’app hier à {time}', { time: time });
    if (Math.abs(fixed - today) < 7) return tx('Voir l’app {weekday} à {time}', { weekday: SIM_WEEKDAYS_LONG[simWeekdayOf(fixed)], time: time });
    if (g.year === w.year) return tx('Voir l’app le {day} {month} à {time}', { day: g.day, month: month, time: time });
    return tx('Voir l’app le {day} {month} {year} à {time}', { day: g.day, month: month, year: g.year, time: time });
}

// Les éléments mis à jour pendant qu'on glisse sur la frise (sans tout reconstruire : le doigt garde la main).
let simLive = null;

function simLiveUpdate() {
    if (!simLive || !simDraft) return;
    const d = simDraft, minute = simMinutesOf(d.time);
    const pct = (minute / 14.4).toFixed(2) + '%';
    simLive.knob.style.left = pct;
    simLive.line.style.left = pct;
    simLive.knob.setAttribute('aria-valuenow', String(minute));
    simLive.knob.setAttribute('aria-valuetext', UI_LANG === 'fr' ? d.time.replace(':', ' h ') : ZmanimCore.formatClock(d.time));
    simLive.time.textContent = ZmanimCore.formatClock(d.time);
    simLive.hebrew.textContent = simHebrewLine(d);
    simLive.cta.textContent = simCtaLabel(d);
    const pv = simPreview(d);
    simLive.preview.hidden = !pv;
    if (pv) {
        simLive.previewTitle.textContent = pv.title;
        simLive.previewDetail.textContent = pv.detail;
        simLive.previewDetail.hidden = !pv.detail;
        simLive.preview.dataset.prayer = pv.key || '';
    }
}

function simSetMinute(minute) {
    const v = Math.round(minute / SIM_STEP) * SIM_STEP;
    simDraft.time = simTimeOf(Math.max(0, Math.min(1435, v)));
    simLiveUpdate();
}

function simFriseRender(d) {
    const box = simEl('div', 'sim-frise');
    box.appendChild(simEl('p', 'sim-label', tx('Glissez sur la journée')));
    const f = simDayFrise(d);
    const track = simEl('div', 'sim-track');
    const sky = simEl('div', 'sim-sky');
    sky.style.background = simSkyGradient(f);
    sky.setAttribute('aria-hidden', 'true');
    track.appendChild(sky);
    const pct = (m) => (m / 14.4).toFixed(2) + '%';
    const marks = f ? f.marks.map(m => [m.label, m.at]) : [[tx('6 h'), 360], [tx('12 h'), 720], [tx('18 h'), 1080]];
    if (f) f.bands.forEach(b => {
        const band = simEl('div', 'sim-band sim-band-' + b.key);
        band.style.left = pct(b.from);
        band.style.width = pct(b.to - b.from);
        band.setAttribute('aria-hidden', 'true');
        track.appendChild(band);
    });
    marks.forEach((m, i) => {
        const mark = simEl('span', 'sim-mark ' + (i % 2 ? 'sim-mark-below' : 'sim-mark-above'), m[0]);
        mark.style.left = pct(m[1]);
        mark.setAttribute('aria-hidden', 'true');
        track.appendChild(mark);
    });
    const line = simEl('div', 'sim-cursor-line');
    line.setAttribute('aria-hidden', 'true');
    const knob = simEl('div', 'sim-knob');
    knob.tabIndex = 0;
    knob.setAttribute('role', 'slider');
    knob.setAttribute('aria-label', tx('Heure simulée'));
    knob.setAttribute('aria-valuemin', '0');
    knob.setAttribute('aria-valuemax', '1435');
    knob.onkeydown = (ev) => {
        const m = simMinutesOf(simDraft.time);
        const steps = { ArrowRight: SIM_STEP, ArrowUp: SIM_STEP, ArrowLeft: -SIM_STEP, ArrowDown: -SIM_STEP, PageUp: 60, PageDown: -60 };
        if (ev.key in steps) { ev.preventDefault(); simSetMinute(m + steps[ev.key]); }
        else if (ev.key === 'Home') { ev.preventDefault(); simSetMinute(0); }
        else if (ev.key === 'End') { ev.preventDefault(); simSetMinute(1435); }
    };
    track.append(line, knob);
    // Le doigt (ou la souris) sur la frise : l'heure suit, de 5 en 5 minutes.
    const fromEvent = (ev) => {
        const r = track.getBoundingClientRect();
        if (r.width > 0) simSetMinute((ev.clientX - r.left) / r.width * 1440);
    };
    track.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        try { track.setPointerCapture(ev.pointerId); } catch (e) { /* capture indisponible */ }
        track.classList.add('is-dragging');
        fromEvent(ev);
        knob.focus({ preventScroll: true });
    });
    track.addEventListener('pointermove', (ev) => { if (track.classList.contains('is-dragging')) fromEvent(ev); });
    const stop = () => track.classList.remove('is-dragging');
    track.addEventListener('pointerup', stop);
    track.addEventListener('pointercancel', stop);
    box.appendChild(track);

    const steps = simEl('div', 'sim-grid sim-grid-steps');
    const stepBtn = (label, delta) => {
        const b = simEl('button', 'sim-tile', label);
        b.type = 'button';
        b.onclick = () => simSetMinute(simMinutesOf(simDraft.time) + delta);
        return b;
    };
    const exact = simEl('button', 'sim-tile' + (simExact ? ' active' : ''), tx('Jour et heure exacts'));
    exact.type = 'button';
    exact.setAttribute('aria-expanded', simExact ? 'true' : 'false');
    exact.onclick = () => { simExact = !simExact; simSheetRender(); };
    steps.append(stepBtn(tx('− 15 min'), -15), exact, stepBtn(tx('+ 15 min'), 15));
    box.appendChild(steps);
    return { box: box, knob: knob, line: line };
}

// Le jour et l'heure exacts : un champ date (pour aller loin) et deux listes en 24 h (le sélecteur d'heure du navigateur peut afficher AM/PM).
function simExactRender(d) {
    const row = simEl('div', 'sim-row');
    const date = simEl('input', 'tool-input sim-input sim-date');
    date.type = 'date';
    date.value = d.date;
    date.setAttribute('aria-label', tx('Jour simulé'));
    dateInputSetup(date);
    // Sélecteur natif d'iPhone : la date est retenue tout de suite, la feuille n'est redessinée qu'à la fermeture du sélecteur (js/app/date-input.js).
    dateInputWire(date, value => { if (simFixedOf(value) !== null) d.date = value; }, simSheetRender);
    const tm = /^(\d{1,2}):(\d{2})$/.exec(d.time) || ['', '9', '00'];
    const hourSel = simEl('select', 'tool-input sim-input sim-time');
    hourSel.setAttribute('aria-label', tx('Heure simulée : heures'));
    for (let h = 0; h < 24; h++) hourSel.appendChild(Object.assign(simEl('option', '', UI_HOUR12 ? (h % 12 || 12) + (h < 12 ? ' AM' : ' PM') : simPad(h)), { value: simPad(h) }));
    hourSel.value = simPad(+tm[1]);
    const minSel = simEl('select', 'tool-input sim-input sim-time');
    minSel.setAttribute('aria-label', tx('Heure simulée : minutes'));
    for (let m = 0; m < 60; m++) minSel.appendChild(Object.assign(simEl('option', '', simPad(m)), { value: simPad(m) }));
    minSel.value = tm[2];
    const setTime = () => { d.time = hourSel.value + ':' + minSel.value; simSheetRender(); };
    hourSel.onchange = setTime;
    minSel.onchange = setTime;
    row.append(date, hourSel, simEl('span', 'sim-colon', ':'), minSel);
    return row;
}

// Une semaine (dimanche → Chabbat) autour du jour choisi, avec la date hébraïque ; les flèches changent de semaine.
function simWeekRender(d) {
    const fixed = simFixedOf(d.date);
    const strip = simEl('div', 'sim-week');
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', tx('Jour simulé'));
    const arrow = (label, sign, delta) => {
        const b = simEl('button', 'sim-week-arrow', sign);
        b.type = 'button';
        b.setAttribute('aria-label', label);
        b.onclick = () => { d.date = simIsoOf(fixed + delta); simSheetRender(); };
        return b;
    };
    strip.appendChild(arrow(tx('Semaine précédente'), '‹', -7));
    const sunday = fixed - simWeekdayOf(fixed);
    for (let i = 0; i < 7; i++) {
        const day = sunday + i, g = CalendarYearCore.fixedToGregorian(day), h = HebrewCalendarCore.hebrewFromFixed(day);
        const on = day === fixed;
        const b = simEl('button', 'sim-day' + (on ? ' active' : '') + (i === 6 ? ' sim-day-shabbat' : ''));
        b.type = 'button';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.setAttribute('aria-label', tx('{weekday} {day} {month}', { weekday: SIM_WEEKDAYS_LONG[i], day: g.day, month: SIM_MONTHS[g.month - 1] }) + ', ' + h.day + ' ' + hcalMonthName(h.year, h.month));
        b.append(simEl('small', '', i === 6 ? tx('Chab.') : SIM_WEEKDAYS[i]), simEl('strong', '', String(g.day)), simEl('small', 'sim-day-heb', String(h.day)));
        b.onclick = () => { d.date = simIsoOf(day); simSheetRender(); };
        strip.appendChild(b);
    }
    strip.appendChild(arrow(tx('Semaine suivante'), '›', 7));
    return strip;
}

// Le lieu (facultatif) : par défaut, le lieu et le profil de l'utilisateur ; sinon un lieu trouvé par la même recherche que dans Zmanim.
function simPlaceRender(d, body) {
    const box = simEl('div', 'sim-place');
    if (d.place) {
        const current = simEl('p', 'sim-place-current');
        current.appendChild(simEl('strong', '', d.place.name + (ZmanimCore.inIsrael(d.place) ? tx(' — Israël') : '')));
        const reset = simEl('button', 'tool-history-chip', tx('Revenir à mon lieu'));
        reset.type = 'button';
        reset.onclick = () => { d.place = null; simSheetRender(); };
        current.appendChild(reset);
        box.appendChild(current);
    }
    const form = simEl('form', 'tool-inline');
    const input = simEl('input', 'tool-input');
    input.type = 'search';
    input.placeholder = t('tools.zm_search_placeholder');
    input.setAttribute('aria-label', tx('Chercher un lieu'));
    input.autocomplete = 'off';
    input.enterKeyHint = 'search';
    input.maxLength = 80;
    input.value = simQuery;
    input.oninput = () => { simQuery = input.value; };
    const searchGo = simEl('button', 'btn tool-today', t('tools.zm_search_go'));
    searchGo.type = 'submit';
    form.onsubmit = (e) => { e.preventDefault(); simSearch(input.value); };
    form.append(input, searchGo);
    box.appendChild(form);
    const results = simEl('div', 'zm-results');
    results.setAttribute('aria-live', 'polite');
    if (simFound && simFound.loading) results.appendChild(simEl('p', 'tool-small', t('tools.zm_loading')));
    else if (simFound && simFound.error) results.appendChild(simEl('p', 'tool-msg', simFound.error));
    else if (Array.isArray(simFound)) {
        simFound.slice(0, 6).forEach(r => {
            const b = simEl('button', 'zm-result');
            b.type = 'button';
            b.appendChild(simEl('strong', '', r.place.name));
            b.appendChild(simEl('small', '', [r.detail, r.place.lat.toFixed(2) + '°, ' + r.place.lon.toFixed(2) + '° · ' + r.place.tz].filter(Boolean).join(' — ')));
            b.onclick = () => { d.place = r.place; simFound = null; simQuery = ''; simPlaceOpen = false; simSheetRender(); };
            results.appendChild(b);
        });
    }
    box.appendChild(results);
    box.appendChild(simEl('p', 'modal-desc', d.place ? tx('Autre lieu : horaires, Israël ou diaspora (fêtes, paracha) suivent ce lieu, pas votre profil.') : tx('Par défaut : votre lieu des Zmanim et votre profil (Israël ou diaspora). Pour un autre lieu, cherchez une ville.')));
    body.appendChild(box);
}

function simSheetRender() {
    const body = document.getElementById('sim-sheet-body');
    if (!body) return;
    if (!simDraft) simDraft = simDraftInit();
    const d = simDraft;
    if (simFixedOf(d.date) === null) d.date = simDraftInit().date;
    const on = Clock.isOn();
    const panel = body.closest('.reader-sheet-panel');
    const keepScroll = panel ? panel.scrollTop : 0;
    body.textContent = '';

    // Le jour et l'heure en grand
    const fixed = simFixedOf(d.date), g = CalendarYearCore.fixedToGregorian(fixed);
    const head = simEl('div', 'sim-when');
    const left = simEl('div', 'sim-when-text');
    const dayName = SIM_WEEKDAYS_LONG[simWeekdayOf(fixed)];
    // En anglais, la date abrégée : elle tient sur une ligne à côté de l'heure.
    const longDate = tx('{weekday} {day} {month} {year}', { weekday: dayName.charAt(0).toUpperCase() + dayName.slice(1), day: g.day, month: SIM_MONTHS[g.month - 1], year: g.year });
    const shortDate = () => new Date(Date.UTC(g.year, g.month - 1, g.day)).toLocaleDateString(uiLocale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    left.appendChild(simEl('strong', 'sim-when-day', UI_LANG === 'fr' ? longDate : shortDate()));
    const hebrew = simEl('span', 'sim-when-heb', '');
    left.appendChild(hebrew);
    const time = simEl('div', 'sim-when-time', ZmanimCore.formatClock(d.time));
    time.setAttribute('aria-hidden', 'true');
    head.append(left, time);
    body.appendChild(head);

    body.appendChild(simWeekRender(d));
    const frise = simFriseRender(d);
    body.appendChild(frise.box);
    if (simExact) body.appendChild(simExactRender(d));

    // Ce qu'on verra
    const preview = simEl('div', 'sim-preview');
    preview.setAttribute('aria-live', 'polite');
    const dot = simEl('span', 'sim-preview-dot');
    dot.setAttribute('aria-hidden', 'true');
    const ptext = simEl('div', 'sim-preview-text');
    const ptitle = simEl('strong', '');
    const pdetail = simEl('span', '');
    ptext.append(simEl('span', 'sim-preview-kicker', tx('Vous verrez')), ptitle, pdetail);
    preview.append(dot, ptext);
    body.appendChild(preview);

    // Aller directement à : les trois prières (avec la couleur de leur bande sur la frise), puis le Chabbat, puis une fête (une liste).
    body.appendChild(simEl('p', 'sim-label', tx('Aller directement à')));
    const quick = simEl('div', 'sim-quick');
    const moments = simQuickMoments(d);
    const tile = (q, dotKey) => {
        const b = simEl('button', 'sim-tile');
        b.type = 'button';
        if (dotKey) {
            const dotEl = simEl('span', 'sim-tile-dot sim-tile-dot-' + dotKey);
            dotEl.setAttribute('aria-hidden', 'true');
            b.appendChild(dotEl);
        }
        b.appendChild(document.createTextNode(q[0]));
        b.onclick = () => { const r = q[1](); d.date = r.date; d.time = r.time; simSheetRender(); };
        return b;
    };
    const prayers = simEl('div', 'sim-grid sim-grid-3');
    ['shacharit', 'mincha', 'arvit'].forEach((key, i) => prayers.appendChild(tile(moments[i], key)));
    const shabbat = simEl('div', 'sim-grid sim-grid-2');
    shabbat.append(tile(moments[3]), tile(moments[4]));
    quick.append(prayers, shabbat);
    const feasts = simUpcomingFeasts();
    if (feasts.length) {
        const sel = simEl('select', 'tool-input sim-feast');
        sel.setAttribute('aria-label', tx('Aller à une fête'));
        sel.appendChild(Object.assign(simEl('option', '', tx('Aller à une fête ou un jeûne…')), { value: '' }));
        feasts.forEach(f => sel.appendChild(Object.assign(simEl('option', '', f.label), { value: f.iso })));
        sel.onchange = () => { if (sel.value) { d.date = sel.value; simSheetRender(); } };
        quick.appendChild(sel);
    }
    body.appendChild(quick);

    // L'heure figée ou qui s'écoule (toute la largeur, comme les choix des Réglages), puis le lieu
    body.appendChild(simSeg(tx('Heure'), [['frozen', tx('Heure figée')], ['running', tx('Qui s’écoule')]], d.running ? 'running' : 'frozen', v => { d.running = v === 'running'; simSheetRender(); }));
    const place = simPlaceOf(d);
    const placeBtn = simEl('button', 'sim-place-row');
    placeBtn.type = 'button';
    placeBtn.setAttribute('aria-expanded', simPlaceOpen ? 'true' : 'false');
    placeBtn.append(simEl('span', '', tx('Lieu')), simEl('strong', '', (place ? place.name + (d.place ? '' : tx(' (mon lieu)')) : tx('Choisir')) + ' ›'));
    placeBtn.onclick = () => { simPlaceOpen = !simPlaceOpen; simSheetRender(); };
    body.appendChild(placeBtn);
    body.appendChild(simEl('p', 'modal-desc sim-note', d.running ? tx('L’heure avance à partir de l’instant choisi : on voit la téfila changer au fil de la journée.') : tx('Toute l’application s’affiche comme à ce moment-là : Aujourd’hui, Zmanim, Siddour, calendrier. La série de jours et le défi du jour ne sont pas enregistrés.')));
    if (simPlaceOpen || !place) simPlaceRender(d, body);

    // Les boutons
    const actions = simEl('div', 'sim-actions');
    const go = simEl('button', 'btn sim-btn');
    go.type = 'button';
    go.onclick = simApply;
    actions.appendChild(go);
    if (on) {
        const back = simEl('button', 'btn sim-btn sim-btn-alt', tx('Revenir à maintenant'));
        back.type = 'button';
        back.onclick = simBackToToday;
        actions.appendChild(back);
    }
    body.appendChild(actions);

    simLive = { knob: frise.knob, line: frise.line, time: time, hebrew: hebrew, cta: go, preview: preview, previewTitle: ptitle, previewDetail: pdetail };
    simLiveUpdate();
    if (panel) panel.scrollTop = keepScroll;
}

// Ouvre la feuille (depuis les Réglages ou la barre), sur la simulation en cours ou sur maintenant.
function simOpen(opener) {
    simDraft = simDraftInit();
    simExact = false;
    simPlaceOpen = false;
    simFound = null;
    simSheetRender();
    if (typeof readerSheetOpen === 'function') readerSheetOpen('sim-sheet', opener);
}

// Le raccourci en tête de Réglages (appelé dans js/app/settings.js) : il ouvre la feuille.
function simShortcutRender(body) {
    const group = simEl('div', 'settings-group');
    const btn = simEl('button', 'sim-shortcut');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.onclick = () => simOpen(btn);
    const text = simEl('span', 'sim-shortcut-text');
    text.appendChild(simEl('strong', '', tx('Simulation de moment')));
    if (Clock.isOn()) text.appendChild(simEl('span', 'sim-shortcut-sub', tx('Simulation activée : toucher pour la modifier')));
    btn.appendChild(text);
    btn.appendChild(simEl('span', 'sim-shortcut-chevron', '›'));
    btn.lastChild.setAttribute('aria-hidden', 'true');
    group.appendChild(btn);
    body.appendChild(group);
}

// --- La barre en haut de l'écran (index.html : #sim-bar) ---------------------------------------------------------------------------------------------
// Compacte : « Simulation · jeu. 17 déc. · 15:30 · Paris › » (toucher rouvre la feuille), puis −1 h, +1 h, Demain et Quitter.
function simBarText() {
    const p = Clock.place();
    const own = simUserPlace();
    const tz = p ? p.tz : (own ? own.tz : undefined);
    let when;
    try {
        const date = new Date(Clock.now()).toLocaleDateString(uiLocale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz });
        const time = ZmanimCore.formatTime(Clock.now(), tz, uiLocale());
        when = date + ' · ' + time;
    } catch (e) { when = new Date(Clock.now()).toLocaleString(uiLocale()); }
    return tx('Simulation · {when}', { when: when }) + (p ? ' · ' + p.name : '') + (Clock.isRunning() ? ' · ' + tx('l’heure avance') : '');
}

// La hauteur de la barre (elle passe sur deux lignes sur un écran étroit) : les boutons fixés à la fenêtre se placent dessous (--sat-fixed, css/simulation.css).
function simBarMeasure(bar) {
    const h = bar.getBoundingClientRect().height;   // sans arrondi : les boutons fixés doivent tomber exactement sous la barre
    if (h > 0) document.documentElement.style.setProperty('--sim-bar-h', h + 'px');
}

function simBarUpdate() {
    const bar = document.getElementById('sim-bar');
    if (!bar) return;
    const on = Clock.isOn();
    bar.classList.toggle('hidden', !on);
    document.documentElement.classList.toggle('sim-on', on);
    if (on) simBarMeasure(bar);
    if (on) {
        const text = document.getElementById('sim-bar-text');
        if (text) text.textContent = simBarText();
    }
}

(function simInit() {
    const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
    on('sim-bar-back', simBackToToday);
    on('sim-bar-edit', () => simOpen(document.getElementById('sim-bar-edit')));
    on('sim-bar-minus', () => simShift(-3600000));
    on('sim-bar-plus', () => simShift(3600000));
    on('sim-bar-day', () => simShift(86400000));
    simBarUpdate();
    const bar = document.getElementById('sim-bar');
    if (bar && typeof ResizeObserver === 'function') new ResizeObserver(() => { if (Clock.isOn()) simBarMeasure(bar); }).observe(bar);
    setInterval(simBarUpdate, 15000);   // l'heure qui s'écoule se met à jour dans la barre
}());
