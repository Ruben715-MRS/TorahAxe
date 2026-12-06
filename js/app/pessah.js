// =========================================================================
// === PESSA'H : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DE LA FÊTE ===
// =========================================================================
// De la bédikat 'hamets au dernier jour, la carte de droite de l'accueil devient la carte de Pessa'h (rouge vin) :
//  - avant la fête (bédika, vendredi du biour, veille) : une jauge des étapes du 'hamets (vente, recherche, annulations, biour) ;
//  - les soirs du Séder (la veille au soir, et le 1er soir en diaspora) : une jauge des quinze étapes du Séder ;
//  - pendant la fête : le jour de la fête (3/8).
// L'écran montre les heures limites du 'hamets (selon le rite des réglages), les bougies, les cases à cocher, et une barre fixe
// « Lois et coutumes » | « Horaires » (avant la fête) ou « Omer » (pendant) | « Siddour ».
// Les phases viennent de js/pessahCore.js ; la jauge, de checkRing (js/app/pourim.js).

const PESSAH_KEY = 'torahaxe_pessah_v1';
let pessahReturn = 'screen-main';

function pessahTime(s, ms) { return ms === null || ms === undefined || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, 'fr'); }

// La phase de Pessa'h au lieu réglé, avec les heures utiles du jour ; null hors de Pessa'h.
// `focus` : ce que montre la jauge de la carte : 'hamets', 'seder' (le soir du Séder, après la limite du biour la veille, après le coucher du soleil le 1er jour en diaspora) ou 'day'.
function pessahToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const s = PessahCore.state({ fixed: fixed, israel: israel });
        if (!s) return null;
        s.tz = place ? place.tz : null;
        s.now = now;
        s.usage = PessahCore.hametsUsage(typeof riteFull === 'function' ? riteFull() : 'sefarade');
        s.times = {};
        if (place) {
            const opts = typeof zmStoredOpts === 'function' ? zmStoredOpts() : {};
            const z = ZmanimCore.zmanim(place, d.year, d.month, d.day, opts);
            ['shkia', 'tzeit', 'candles', 'havdalah'].forEach(k => { s.times[k] = ZmanimCore.rounded(z, k); });
            if (s.phase !== 'day') {
                // Le vendredi du biour (veille un Chabbat) : on brûle à l'heure de la veille, et la veille, on mange jusqu'à son heure.
                s.hamets = ZmanimCore.hametsTimes(place, d.year, d.month, d.day);
                if (s.phase === 'burn' || s.phase === 'bedika') {
                    const g = CalendarYearCore.fixedToGregorian(s.first - 1);
                    s.hametsEve = ZmanimCore.hametsTimes(place, g.year, g.month, g.day);
                }
            }
        }
        const limit = s.hamets && s.hamets[s.usage] ? s.hamets[s.usage].burn : null;
        if (s.phase === 'erev') s.focus = s.shabbatEve ? (s.times.shkia !== null && s.times.shkia !== undefined && now >= s.times.shkia ? 'seder' : 'hamets') : (limit !== null && now >= limit ? 'seder' : 'hamets');
        else if (s.phase === 'day') s.focus = s.seder && s.times.shkia !== undefined && s.times.shkia !== null && now >= s.times.shkia ? 'seder' : 'day';
        else s.focus = 'hamets';
        return s;
    } catch (e) { return null; }
}

function pessahSaved() {
    try { return JSON.parse(localStorage.getItem(PESSAH_KEY) || 'null'); } catch (e) { return null; }
}
function pessahStore(year, mut) {
    let saved = pessahSaved();
    if (!saved || saved.year !== year) saved = { year: year, hamets: {}, seder: {} };
    saved.hamets = saved.hamets || {};
    saved.seder = saved.seder || {};
    mut(saved);
    try { localStorage.setItem(PESSAH_KEY, JSON.stringify(saved)); } catch (e) { /* valable pour cette séance */ }
}
function pessahHametsDone(year) { return PessahCore.hametsDone(pessahSaved(), year); }
function pessahSederDone(year, n) { return PessahCore.sederDone(pessahSaved(), year, n); }
function pessahToggleHamets(year, id) {
    pessahStore(year, saved => { if (saved.hamets[id]) delete saved.hamets[id]; else saved.hamets[id] = true; });
}
function pessahToggleSeder(year, n, id) {
    pessahStore(year, saved => {
        const m = saved.seder[n] = saved.seder[n] || {};
        if (m[id]) delete m[id]; else m[id] = true;
    });
}

// La jauge de la carte et de l'écran, selon `focus`.
function pessahRing(s, forCard) {
    if (s.focus === 'seder') return checkRing(PessahCore.progress(pessahSederDone(s.year, s.seder), PessahCore.SEDER), t('pessah.center_seder'), 'pessah-ring', forCard);
    if (s.focus === 'day') return checkRing({ n: s.day, total: s.total, ratio: s.day / s.total }, t('pessah.center_day'), 'pessah-ring', forCard);
    return checkRing(PessahCore.progress(pessahHametsDone(s.year), PessahCore.HAMETS), t('pessah.center_hamets'), 'pessah-ring', forCard);
}

// Le petit titre de la carte (court : il tient sur une ligne).
function pessahCardLabel(s) {
    if (s.phase === 'bedika') return t('pessah.card_bedika');
    if (s.phase === 'burn') return t('pessah.card_burn');
    if (s.phase === 'erev') return t('pessah.card_erev');
    return t(s.yomTov ? 'pessah.card_yomtov' : 'pessah.card_holhamoed', { n: s.day });
}
function pessahCardAction(s) { return t(s.focus === 'seder' ? 'pessah.action_seder' : s.focus === 'day' ? 'pessah.action_day' : 'pessah.action_hamets'); }

function openPessah(fromScreen) {
    pessahReturn = fromScreen || 'screen-main';
    showScreen('screen-pessah', 'forward');
    pessahRender();
}

function pessahBack() {
    gamesBackTo(pessahReturn);
    if (pessahReturn === 'screen-main' && typeof homeRender === 'function') homeRender(true);   // la jauge de la carte suit les coches
}

function pessahOpenLaws() { if (typeof openPeriod === 'function') openPeriod('pessah', 'screen-pessah'); }
function pessahOpenTimes() { openTool('zmanim', 'screen-pessah'); }
function pessahOpenOmer() { if (typeof openOmer === 'function') openOmer('screen-pessah'); }
// Le Siddour : les prières des fêtes (yom tov), ou celles de 'Hol hamoèd (Hallel, Moussaf, Chir haChirim).
function pessahOpenSiddur() {
    const s = pessahToday();
    openSiddurPrayer(s && s.phase === 'day' && !s.yomTov ? 'hol-hamoed' : 'regalim');
}

// La barre change avec la phase : avant la fête, les horaires ; pendant, l'Omer.
function pessahBar(s) {
    const bar = document.getElementById('pessah-bar');
    bar.textContent = '';
    const btn = (key, fn) => { const b = pourimEl('button', '', t(key)); b.type = 'button'; b.onclick = fn; bar.appendChild(b); };
    btn('pessah.bar_laws', pessahOpenLaws);
    if (s && s.phase === 'day') btn('pessah.bar_omer', pessahOpenOmer);
    else btn('pessah.bar_times', pessahOpenTimes);
    btn('pessah.bar_siddur', pessahOpenSiddur);
}

// Une liste de cases (les étapes du 'hamets ou du Séder).
function pessahChecklist(ids, done, prefix, onToggle) {
    const list = pourimEl('div', 'pourim-list pessah-list');
    ids.forEach(id => {
        const row = pourimEl('label', 'pourim-item' + (done[id] ? ' is-done' : ''));
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = !!done[id];
        box.onchange = () => { onToggle(id); pessahRender(); };
        const text = pourimEl('span', 'pourim-item-text');
        text.append(pourimEl('b', '', t(prefix + id)), pourimEl('small', '', t(prefix + id + '_how')));
        row.append(box, text);
        list.appendChild(row);
    });
    return list;
}

// Les heures limites du 'hamets : manger jusqu'à, brûler jusqu'à (l'usage du rite des réglages).
function pessahHametsTimes(s, times, title) {
    const box = pourimEl('div', 'fast-times pessah-times');
    box.appendChild(pourimEl('p', 'pessah-times-title', title));
    const row = (label, value) => {
        const r = pourimEl('div', 'fast-time');
        r.append(pourimEl('span', '', label), pourimEl('b', '', value));
        box.appendChild(r);
    };
    const h = times && times[s.usage] ? times[s.usage] : { eat: null, burn: null };
    if (s.phase !== 'burn') row(t('tools.zm_hamets_eat'), pessahTime(s, h.eat));
    row(t('tools.zm_hamets_burn'), pessahTime(s, h.burn));
    box.appendChild(pourimEl('small', 'pessah-usage', t('pessah.usage', { usage: t('tools.zm_hamets_' + s.usage) })));
    return box;
}

function pessahRender() {
    const body = document.getElementById('pessah-body');
    body.textContent = '';
    const s = pessahToday();
    pessahBar(s);
    if (!s) {
        body.appendChild(pourimEl('p', 'han-note', t('pessah.none')));
        return;
    }
    const phaseLabel = s.phase === 'day' ? t(s.yomTov ? 'pessah.label_yomtov' : 'pessah.label_holhamoed', { n: s.day, total: s.total }) : t('pessah.label_' + s.phase);
    body.appendChild(pourimEl('p', 'fast-phase', phaseLabel));
    body.appendChild(pessahRing(s, false));

    if (s.phase === 'bedika') {
        body.appendChild(pourimEl('p', 'han-note', t(s.shabbatEve ? 'pessah.intro_bedika_thursday' : 'pessah.intro_bedika', { time: pessahTime(s, s.times.tzeit) })));
        if (s.shabbatEve) body.appendChild(pourimEl('p', 'han-note han-warn', t('pessah.shabbat_eve')));
        else if (s.hametsEve) body.appendChild(pessahHametsTimes(s, s.hametsEve, t('pessah.times_tomorrow')));
    } else if (s.phase === 'burn') {
        body.appendChild(pourimEl('p', 'han-note', t('pessah.intro_burn')));
        body.appendChild(pessahHametsTimes(s, s.hamets, t('pessah.times_today')));
        body.appendChild(pourimEl('p', 'han-note han-warn', t('pessah.shabbat_eve')));
    } else if (s.phase === 'erev' && s.focus === 'seder') {
        // Le soir venu, le 'hamets est fini : les bougies et le Séder seulement.
        body.appendChild(pourimEl('p', 'han-note', t('pessah.intro_seder')));
        if (!s.shabbatEve) body.appendChild(pourimEl('p', 'han-note', t('pessah.candles', { time: pessahTime(s, s.times.candles) })));
        else body.appendChild(pourimEl('p', 'han-note', t('pessah.candles_after', { time: pessahTime(s, s.times.havdalah) })));
    } else if (s.phase === 'erev') {
        body.appendChild(pourimEl('p', 'han-note', t(s.shabbatEve ? 'pessah.intro_erev_shabbat' : 'pessah.intro_erev')));
        body.appendChild(pessahHametsTimes(s, s.hamets, t('pessah.times_today')));
        body.appendChild(pourimEl('p', 'han-note', s.shabbatEve
            ? t('pessah.candles_after', { time: pessahTime(s, s.times.havdalah) })
            : t('pessah.candles', { time: pessahTime(s, s.times.candles) })));
    } else if (s.seder) {
        body.appendChild(pourimEl('p', 'han-note', t('pessah.intro_day1_diaspora', { time: pessahTime(s, s.times.tzeit) })));
    } else {
        body.appendChild(pourimEl('p', 'han-note', t(s.yomTov ? 'pessah.intro_yomtov' : 'pessah.intro_holhamoed')));
    }

    const hamets = () => {
        body.appendChild(pourimEl('h3', 'pessah-h', t('pessah.hamets_title')));
        body.appendChild(pessahChecklist(PessahCore.HAMETS, pessahHametsDone(s.year), 'pessah.h_', id => pessahToggleHamets(s.year, id)));
    };
    const seder = () => {
        body.appendChild(pourimEl('h3', 'pessah-h', t(s.seder === 2 ? 'pessah.seder_title_2' : 'pessah.seder_title')));
        body.appendChild(pourimEl('p', 'han-note', t('pessah.seder_intro')));
        body.appendChild(pessahChecklist(PessahCore.SEDER, pessahSederDone(s.year, s.seder), 'pessah.s_', id => pessahToggleSeder(s.year, s.seder, id)));
    };
    // Le soir du Séder, le Séder d'abord ; le 'hamets (fini) passe après.
    if (s.focus === 'seder') { seder(); if (s.phase !== 'day') hamets(); }
    else { if (s.phase !== 'day') hamets(); if (s.seder) seder(); }
    body.appendChild(pourimEl('p', 'han-note', t('pessah.note')));
}
