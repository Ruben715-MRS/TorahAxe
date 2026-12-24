// =========================================================================
// === TÉFILINES DU JOUR : LA CARTE DE L'ACCUEIL ET L'ONGLET « SUIVI » (calculs : js/tefilinDayCore.js) ===
// =========================================================================
// Facultatif : on l'active dans Téfilines › Suivi. Le profil « Femme » ne le voit pas.

const TFD_KEY = 'torahaxe_tefilin_v1';

function tfdLoad() {
    try { return TefilinDayCore.normalize(JSON.parse(localStorage.getItem(TFD_KEY) || 'null')); }
    catch (e) { return TefilinDayCore.defaults(); }
}
// Enregistre puis reprogramme les rappels : un jour coché n'en a plus.
function tfdSave(state) {
    try { localStorage.setItem(TFD_KEY, JSON.stringify(state)); } catch (e) { /* valable pour cette séance */ }
    if (typeof TorahAxeNotifications !== 'undefined') TorahAxeNotifications.scheduleZmanim();
}
function tfdHidden() { return typeof profileGender === 'function' && profileGender() === 'f'; }
function tfdRite() {
    try { return localStorage.getItem('torahaxe_rite_v1') === 'ashkenaze' ? 'ashkenaze' : 'sefarade'; } catch (e) { return 'sefarade'; }
}
function tfdView(state, place, now) {
    return TefilinDayCore.view(state, place, typeof zmStoredOpts === 'function' ? zmStoredOpts() : {}, now, place ? profileIsrael(place) : undefined, tfdRite());
}
function tfdTime(at, place) { return ZmanimCore.formatTime(at, place.tz, uiLocale()); }

// « 3 h 12 », « 45 min »
function tfdRemaining(ms) {
    const total = Math.max(1, Math.round(ms / 60000));
    const h = Math.floor(total / 60), m = total % 60;
    return h ? t('tools.tfd_h_min', { h: h, m: String(m).padStart(2, '0') }) : t('tools.tfd_min', { m: m });
}
function tfdCounts(state, date) {
    const c = TefilinDayCore.counts(state, date);
    return t('tools.tfd_counts', { month: c.month, total: c.total });
}

// La carte de « Aujourd'hui » : null si le suivi est coupé, ou un jour sans téfilines.
function tfdHomeCard(day) {
    if (tfdHidden()) return null;
    const state = tfdLoad();
    if (!state.on) return null;
    const v = tfdView(state, day.place, day.now);
    if (!v) return null;
    const card = hEl('section', 'tfd-card' + (v.done ? ' is-done' : ''));
    card.id = 'tfd-card';
    const open = hButton('tfd-main', () => openTefilinGuide('screen-main'));
    let line;
    if (v.done) line = tfdCounts(state, v.date);
    else if (v.phase === 'open') line = t('tools.tfd_left', { left: tfdRemaining(v.end - day.now), time: tfdTime(v.end, day.place) });
    else if (v.phase === 'early') line = t('tools.tfd_early', { time: tfdTime(v.start, day.place) });
    else if (v.phase === 'over') line = t('tools.tfd_over');
    else line = t('tools.tfd_no_place');
    open.append(hEl('b', '', v.done ? t('tools.tfd_done_title') : t('tools.tfd_title')), hEl('span', '', line));
    if (v.tishaBav && !v.done) open.appendChild(hEl('span', '', t('tools.tfd_tishabav')));
    card.appendChild(open);
    if (v.done || v.phase !== 'early') {
        const b = hButton('tfd-check', () => {
            tfdSave(TefilinDayCore.toggle(tfdLoad(), v.key));
            homeRender(true);
        });
        b.id = 'tfd-check';
        b.textContent = v.done ? t('tools.tfd_undo') : t('tools.tfd_check');
        card.appendChild(b);
    }
    return card;
}

// L'onglet « Suivi » de l'écran Téfilines.
function tfdRenderTab(body, redraw) {
    const state = tfdLoad();
    const change = patch => { tfdSave(Object.assign({}, tfdLoad(), patch)); redraw(); };
    // La permission n'est demandée que lorsqu'un rappel est voulu.
    const askPermission = () => {
        if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
        TorahAxeNotifications.enableZmanim().then(ok => { if (!ok) showToast(t('tools.zm_rem_denied')); });
    };
    const list = uiList();
    list.appendChild(uiSwitchRow({
        id: 'tfd-on', title: t('tools.tfd_switch'), sub: t('tools.tfd_switch_sub'), checked: state.on,
        onChange: on => { change({ on: on }); if (on && tfdLoad().before) askPermission(); }
    }));
    if (state.on) {
        list.appendChild(uiSelectRow({
            id: 'tfd-before', title: t('tools.tfd_before'), sub: t('tools.tfd_before_sub'), value: state.before,
            options: TefilinDayCore.BEFORE.map(n => [n, n === 0 ? t('tools.zm_rem_off') : n < 60 ? t('tools.tfd_min', { m: n }) : t('tools.tfd_hours', { h: n / 60 })]),
            onChange: v => { change({ before: Number(v) }); if (Number(v)) askPermission(); }
        }));
        list.appendChild(uiSelectRow({
            id: 'tfd-chol', title: t('tools.tfd_chol'), value: state.chol,
            options: TefilinDayCore.CHOL.map(v => [v, t('tools.tfd_chol_' + v)]),
            onChange: v => change({ chol: v })
        }));
    }
    body.appendChild(list);
    const place = (() => { try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; } })();
    if (state.on || state.done.length) {
        const now = Clock.now();
        const d = new Date(now);
        const date = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
        body.appendChild(uiListFoot(tfdCounts(state, date)));
    }
    if (state.on && !place) body.appendChild(uiListFoot(t('tools.tfd_no_place')));
    body.appendChild(uiListFoot(t('tools.tfd_usage')));
}
