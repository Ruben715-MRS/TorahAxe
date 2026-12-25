// =========================================================================
// === TÉFILINES DU JOUR : LA CARTE DE L'ACCUEIL ET L'ONGLET « SUIVI » (calculs : js/tefilinDayCore.js) ===
// =========================================================================
// Facultatif : on l'active dans Téfilines › Suivi. Le profil « Femme » ne le voit pas.

const TFD_KEY = 'torahaxe_tefilin_v1';

// Le rite choisi (séfarade par défaut) : il décide si l'on peut choisir pour 'Hol haMoed.
function tfdRite() { return typeof riteFull === 'function' ? riteFull() : 'sefarade'; }
function tfdLoad() {
    try { return TefilinDayCore.forRite(JSON.parse(localStorage.getItem(TFD_KEY) || 'null'), tfdRite()); }
    catch (e) { return TefilinDayCore.defaults(); }
}
// Enregistre puis reprogramme les rappels : un jour coché n'en a plus.
function tfdSave(state) {
    try { localStorage.setItem(TFD_KEY, JSON.stringify(state)); } catch (e) { /* valable pour cette séance */ }
    if (typeof TorahAxeNotifications !== 'undefined') TorahAxeNotifications.scheduleZmanim();
}
function tfdHidden() { return typeof profileGender === 'function' && profileGender() === 'f'; }
function tfdView(state, place, now) {
    return TefilinDayCore.view(state, place, typeof zmStoredOpts === 'function' ? zmStoredOpts() : {}, now, place ? profileIsrael(place) : undefined);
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

// Les deux téfilines (de la tête et du bras), avec les dessins de l'écran (js/app/tefilin.js).
function tfdArt() {
    const svg = tfSvg('svg', { viewBox: '8 72 148 62', class: 'tf-art tfd-art', 'aria-hidden': 'true' });
    tfShapes(svg, [
        ['g', { transform: 'translate(-91 46) scale(.78)' }, TF_HEAD_BOX],
        ['g', { transform: 'translate(68 46) scale(.78)' }, TF_ARM_BOX],
        ['path', { d: 'M20 126c-10 2-8 8 4 6s30-2 40-4M146 126c10 2 8 8-4 6s-30-2-40-4', class: 'tf-strap' }]
    ]);
    return svg;
}

// La carte de « Aujourd'hui » : null si le suivi est coupé, ou un jour sans téfilines.
function tfdHomeCard(day) {
    if (tfdHidden()) return null;
    const state = tfdLoad();
    if (!state.on) return null;
    const v = tfdView(state, day.place, day.now);
    // Après le coucher du soleil, on ne les met plus : la carte disparaît (sauf pour dire qu'elles ont été mises).
    if (!v || (v.phase === 'over' && !v.done)) return null;
    const card = hEl('section', 'tfd-card' + (v.done ? ' is-done' : ''));
    card.id = 'tfd-card';
    const open = hButton('tfd-main', () => openTefilinGuide('screen-main'));
    let line;
    if (v.done) line = tfdCounts(state, v.date);
    else if (v.phase === 'open') line = t('tools.tfd_left', { left: tfdRemaining(v.end - day.now), time: tfdTime(v.end, day.place) });
    else if (v.phase === 'early') line = t('tools.tfd_early', { time: tfdTime(v.start, day.place) });
    else line = t('tools.tfd_no_place');
    open.append(hEl('b', '', v.done ? t('tools.tfd_done_title') : t('tools.tfd_title')), hEl('span', '', line));
    if (v.tishaBav && !v.done) open.appendChild(hEl('span', '', t('tools.tfd_tishabav')));
    // La jauge de la journée : de l'heure des téfilines au coucher du soleil.
    if (!v.done && v.phase === 'open' && Number.isFinite(v.start)) {
        const gauge = hEl('i', 'tfd-gauge');
        gauge.setAttribute('aria-hidden', 'true');
        const fill = hEl('i');
        fill.style.width = Math.round(100 * Math.min(1, Math.max(0, (day.now - v.start) / (v.end - v.start)))) + '%';
        gauge.appendChild(fill);
        open.appendChild(gauge);
    }
    card.append(tfdArt(), open);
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
    const place = (() => { try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; } })();
    const now = Clock.now();
    body.appendChild(tfdArt());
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
        // Réservé aux rites ashkénaze et 'Habad : le séfarade ne voit pas ce choix.
        if (TefilinDayCore.allowsChol(tfdRite())) {
            list.appendChild(uiSelectRow({
                id: 'tfd-chol', title: t('tools.tfd_chol'), value: state.chol,
                options: TefilinDayCore.CHOL.map(v => [v, t('tools.tfd_chol_' + v)]),
                onChange: v => change({ chol: v })
            }));
        }
    }
    // Après le coucher du soleil, l'accueil ne les propose plus : qui les a mises sans le cocher le fait ici.
    const today = state.on ? tfdView(state, place, now) : null;
    if (today && today.phase === 'over') {
        list.appendChild(uiSwitchRow({
            id: 'tfd-late', title: t('tools.tfd_late'), checked: today.done,
            onChange: () => { tfdSave(TefilinDayCore.toggle(tfdLoad(), today.key)); redraw(); }
        }));
    }
    body.appendChild(list);
    if (state.on || state.done.length) {
        const d = new Date(now);
        const date = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
        body.appendChild(uiListFoot(tfdCounts(state, date)));
    }
    if (state.on && !place) body.appendChild(uiListFoot(t('tools.tfd_no_place')));
    body.appendChild(uiListFoot(t('tools.tfd_usage')));
}
