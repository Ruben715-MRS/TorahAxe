// =========================================================================
// === SIMULATION DE MOMENT : Réglages › Simulation de moment, et la barre « Simulation activée » ===
// =========================================================================
// On choisit un jour et une heure (n'importe quand) : toute l'app les prend pour « maintenant » (Aujourd'hui, Zmanim, Siddour, calendrier…).
// L'horloge est dans js/clockCore.js (`Clock`, pur et testé). Ici : le formulaire et la barre.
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
    if (at === null) { if (typeof showToast === 'function') showToast('Choisissez un jour et une heure.'); return; }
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
    const israel = simDraft && simDraft.place ? ZmanimCore.inIsrael(simDraft.place) : (typeof profileIsrael === 'function' ? profileIsrael(simUserPlace()) : false);
    const base = Clock.isOn() ? Clock.now() : Clock.realNow();
    const w = ClockCore.instantToWall(simTzOf(simDraft ? simDraft.place : null), base);
    const today = CalendarYearCore.gregorianToFixed(w.year, w.month, w.day);
    const hy = HebrewCalendarCore.hebrewFromFixed(today).year;
    const out = [];
    [hy, hy + 1].forEach(year => HebrewCalendarCore.feastsOf(year, israel, false).forEach(f => {
        if (f.kind === 'period' || f.last < today || f.fixed > today + 400) return;
        const g = CalendarYearCore.fixedToGregorian(Math.max(f.fixed, today));
        out.push({ fixed: f.fixed, label: t('tools.hcal_f_' + HebrewCalendarCore.feastNameId(f.id, f.fixed, israel) + '_name') + ' — ' + g.day + '/' + g.month + '/' + g.year, iso: g.year + '-' + simPad(g.month) + '-' + simPad(g.day) });
    }));
    return out.sort((a, b) => a.fixed - b.fixed);
}

// La même recherche de localité que dans Zmanim (Open-Meteo, js/app/zmanim.js) : les résultats sont des lieux complets (coordonnées, altitude, fuseau).
function simSearch(query) {
    const q = String(query || '').trim();
    if (q.length < 2) { simFound = { error: t('tools.zm_search_short') }; apRender(); return; }
    simFound = { loading: true };
    apRender();
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, 8000);
    fetch(ZM_GEOCODER + '?name=' + encodeURIComponent(q) + '&count=10&format=json&language=' + encodeURIComponent(zmLocale()), controller ? { signal: controller.signal } : undefined)
        .then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(json => {
            const list = ZmanimCore.parseGeocoding(json);
            simFound = list.length ? list : { error: t('tools.zm_search_none', { q: q }) };
        })
        .catch(() => { simFound = { error: t('tools.zm_search_offline') }; })
        .then(() => { clearTimeout(timeout); apRender(); });
}

function simEl(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
}

function simSeg(label, options, current, onPick) {
    const seg = simEl('div', 'segmented');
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

function simGroup(body, labelText, control, noteText) {
    const group = simEl('div', 'settings-group');
    group.appendChild(simEl('div', 'settings-label', labelText));
    group.appendChild(control);
    if (noteText) group.appendChild(simEl('p', 'modal-desc', noteText));
    body.appendChild(group);
}

// Le raccourci en tête de Réglages (appelé par apRender dans js/app/settings.js) : la section est tout en bas, ce bouton y mène d'un geste.
function simShortcutRender(body) {
    const group = simEl('div', 'settings-group');
    const btn = simEl('button', 'sim-shortcut');
    btn.type = 'button';
    btn.onclick = simScrollToSettings;
    const text = simEl('span', 'sim-shortcut-text');
    text.appendChild(simEl('strong', '', 'Simulation de moment'));
    text.appendChild(simEl('span', 'sim-shortcut-sub', Clock.isOn() ? 'Simulation activée : toucher pour la modifier' : 'Voir l\'application un autre jour, à une autre heure'));
    btn.appendChild(text);
    btn.appendChild(simEl('span', 'sim-shortcut-chevron', '›'));
    btn.lastChild.setAttribute('aria-hidden', 'true');
    group.appendChild(btn);
    body.appendChild(group);
}

// La section de Réglages (appelée par apRender dans js/app/settings.js).
function simRender(body) {
    if (!simDraft) simDraft = simDraftInit();
    const d = simDraft;
    const on = Clock.isOn();

    const title = simEl('h3', 'settings-section', 'Simulation de moment');
    title.id = 'sim-settings';
    body.appendChild(title);
    body.appendChild(simEl('p', 'modal-desc', 'Choisissez un jour et une heure : l\'application s\'affiche comme à ce moment-là (Aujourd\'hui, Zmanim, Siddour, calendrier). Pratique pour préparer une téfila, par exemple Chaharit de Hanouka. La série de jours et le défi du jour ne sont pas enregistrés pendant la simulation.'));

    // Jour et heure
    const row = simEl('div', 'sim-row');
    const date = simEl('input', 'tool-input sim-input');
    date.type = 'date';
    date.value = d.date;
    date.setAttribute('aria-label', 'Jour simulé');
    date.onchange = () => { d.date = date.value; };
    // L'heure : deux listes en 24 h (le sélecteur d'heure du navigateur suit ses propres réglages et peut afficher AM/PM).
    const tm = /^(\d{1,2}):(\d{2})$/.exec(d.time) || ['', '9', '00'];
    const hourSel = simEl('select', 'tool-input sim-input sim-time');
    hourSel.setAttribute('aria-label', 'Heure simulée : heures');
    for (let h = 0; h < 24; h++) hourSel.appendChild(Object.assign(simEl('option', '', simPad(h)), { value: simPad(h) }));
    hourSel.value = simPad(+tm[1]);
    const minSel = simEl('select', 'tool-input sim-input sim-time');
    minSel.setAttribute('aria-label', 'Heure simulée : minutes');
    for (let m = 0; m < 60; m++) minSel.appendChild(Object.assign(simEl('option', '', simPad(m)), { value: simPad(m) }));
    minSel.value = tm[2];
    const setTime = () => { d.time = hourSel.value + ':' + minSel.value; };
    hourSel.onchange = setTime;
    minSel.onchange = setTime;
    row.append(date, hourSel, simEl('span', 'sim-colon', ':'), minSel);
    simGroup(body, 'Jour et heure', row, 'L\'heure est celle du lieu choisi plus bas (par défaut, votre lieu des Zmanim, sinon celle de l\'appareil).');

    // Aller à une fête
    const feasts = simUpcomingFeasts();
    if (feasts.length) {
        const sel = simEl('select', 'tool-input sim-input');
        sel.setAttribute('aria-label', 'Aller à une fête');
        sel.appendChild(Object.assign(simEl('option', '', 'Choisir une fête…'), { value: '' }));
        feasts.forEach(f => sel.appendChild(Object.assign(simEl('option', '', f.label), { value: f.iso })));
        sel.onchange = () => { if (sel.value) { d.date = sel.value; apRender(); } };
        simGroup(body, 'Aller à une fête', sel, 'Choisit le premier jour de la fête ; réglez ensuite l\'heure (la veille au soir, le matin…).');
    }

    // Heure figée ou qui s'écoule
    simGroup(body, 'Heure', simSeg('Heure', [['frozen', 'Figée'], ['running', 'Qui s\'écoule']], d.running ? 'running' : 'frozen', v => { d.running = v === 'running'; apRender(); }),
        d.running ? 'L\'heure avance à partir de l\'instant choisi : on voit la téfila changer au fil de la journée.' : 'L\'heure reste exactement celle que vous avez choisie.');

    // Lieu (facultatif) : par défaut, le lieu et le profil de l'utilisateur ; sinon un lieu trouvé par la même recherche que dans Zmanim.
    const box = simEl('div', 'sim-place');
    if (d.place) {
        const current = simEl('p', 'sim-place-current');
        current.appendChild(simEl('strong', '', d.place.name + (ZmanimCore.inIsrael(d.place) ? ' — Israël' : '')));
        const reset = simEl('button', 'tool-history-chip', 'Revenir à mon lieu');
        reset.type = 'button';
        reset.onclick = () => { d.place = null; apRender(); };
        current.appendChild(reset);
        box.appendChild(current);
    }
    const form = simEl('form', 'tool-inline');
    const input = simEl('input', 'tool-input');
    input.type = 'search';
    input.placeholder = t('tools.zm_search_placeholder');
    input.setAttribute('aria-label', 'Chercher un lieu');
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
            b.onclick = () => { d.place = r.place; simFound = null; simQuery = ''; apRender(); };
            results.appendChild(b);
        });
    }
    box.appendChild(results);
    simGroup(body, 'Lieu (facultatif)', box, d.place ? 'Autre lieu : horaires, Israël ou diaspora (fêtes, paracha) suivent ce lieu, pas votre profil.' : 'Par défaut : votre lieu des Zmanim et votre profil (Israël ou diaspora) comme dans le reste de l\'application. Pour un autre lieu, cherchez une ville.');

    // Boutons
    const actions = simEl('div', 'sim-actions');
    const go = simEl('button', 'btn sim-btn', on ? 'Mettre à jour la simulation' : 'Activer la simulation');
    go.type = 'button';
    go.onclick = simApply;
    actions.appendChild(go);
    if (on) {
        const back = simEl('button', 'btn sim-btn sim-btn-alt', 'Revenir à aujourd\'hui');
        back.type = 'button';
        back.onclick = simBackToToday;
        actions.appendChild(back);
    }
    body.appendChild(actions);

    if (on) {
        const steps = simEl('div', 'sim-actions sim-steps');
        [['− 1 jour', -86400000], ['− 1 h', -3600000], ['+ 1 h', 3600000], ['+ 1 jour', 86400000]].forEach(s => {
            const b = simEl('button', 'btn sim-btn sim-btn-alt', s[0]);
            b.type = 'button';
            b.onclick = () => simShift(s[1]);
            steps.appendChild(b);
        });
        body.appendChild(steps);
    }
}

// --- La barre en haut de l'écran ---------------------------------------------------------------------------------------------------------------------
function simBarText() {
    const p = Clock.place();
    const own = simUserPlace();
    const tz = p ? p.tz : (own ? own.tz : undefined);
    let when;
    try { when = new Date(Clock.now()).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: tz }); } catch (e) { when = new Date(Clock.now()).toLocaleString('fr-FR'); }
    return 'Simulation activée · ' + when + (p ? ' · ' + p.name : '') + (Clock.isRunning() ? ' · heure qui s\'écoule' : '');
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

// Fait défiler les Réglages jusqu'à la section de simulation (doucement, sauf si l'utilisateur a demandé moins d'animations).
function simScrollToSettings() {
    const target = document.getElementById('sim-settings');
    if (!target || !target.scrollIntoView) return;
    let smooth = true;
    try { smooth = !window.matchMedia('(prefers-reduced-motion : reduce)').matches; } catch (e) { /* défilement direct */ }
    target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
}

function simBarEdit() {
    if (typeof openSettings === 'function') openSettings();
    const target = document.getElementById('sim-settings');
    if (target && target.scrollIntoView) target.scrollIntoView({ block: 'start' });
}

(function simInit() {
    const back = document.getElementById('sim-bar-back');
    if (back) back.onclick = simBackToToday;
    const edit = document.getElementById('sim-bar-edit');
    if (edit) edit.onclick = simBarEdit;
    simBarUpdate();
    const bar = document.getElementById('sim-bar');
    if (bar && typeof ResizeObserver === 'function') new ResizeObserver(() => { if (Clock.isOn()) simBarMeasure(bar); }).observe(bar);
    setInterval(simBarUpdate, 15000);   // l'heure qui s'écoule se met à jour dans la barre
}());
