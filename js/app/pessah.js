// =========================================================================
// === PESSAH : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DE LA FÊTE ===
// =========================================================================
// De la bédikat 'hamets au dernier jour, la carte de droite de l'accueil devient la carte de Pessah (rouge vin) :
//  - avant la fête (bédika, vendredi du biour, veille) : une jauge des étapes du 'hamets (vente, recherche, annulations, biour) ;
//  - pendant la fête : le jour de la fête (3/8).
// L'écran montre les heures limites du 'hamets (selon le rite des réglages), les bougies, les étapes du 'hamets à cocher, et une barre fixe
// « Lois et coutumes » | « Horaires » (avant la fête), « Haggada » (les jours du Séder) ou « Omer » (pendant) | « Siddour ».
// Les quinze étapes du Séder sont seulement décrites, sans cases : pendant la fête, on n'utilise pas d'appareil électronique ; on les lit avant.
// Chaque étape ouvre son texte dans la Haggada (le groupe `haggada` du Siddour, scripts/build_haggada.py).
// Les phases viennent de js/pessahCore.js ; la jauge, de checkRing (js/app/pourim.js).

const PESSAH_KEY = 'torahaxe_pessah_v1';
let pessahReturn = 'screen-main';

function pessahTime(s, ms) { return ms === null || ms === undefined || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, uiLocale()); }

// La phase de Pessah au lieu réglé, avec les heures utiles du jour ; null hors de Pessah.
// `focus` : 'seder' quand le Séder approche (la veille, passé l'heure du biour ; le 1er jour en diaspora), sinon 'hamets' ou 'day'.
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
        else if (s.phase === 'day') s.focus = s.seder ? 'seder' : 'day';
        else s.focus = 'hamets';
        return s;
    } catch (e) { return null; }
}

function pessahSaved() {
    try { return JSON.parse(localStorage.getItem(PESSAH_KEY) || 'null'); } catch (e) { return null; }
}
function pessahStore(year, mut) {
    let saved = pessahSaved();
    if (!saved || saved.year !== year) saved = { year: year, hamets: {} };
    saved.hamets = saved.hamets || {};
    mut(saved);
    try { localStorage.setItem(PESSAH_KEY, JSON.stringify(saved)); } catch (e) { /* valable pour cette séance */ }
}
function pessahHametsDone(year) { return PessahCore.hametsDone(pessahSaved(), year); }
function pessahToggleHamets(year, id) {
    pessahStore(year, saved => { if (saved.hamets[id]) delete saved.hamets[id]; else saved.hamets[id] = true; });
}

// La jauge de la carte et de l'écran : les étapes du 'hamets avant la fête, le jour de la fête pendant.
function pessahRing(s, forCard) {
    if (s.phase === 'day') return checkRing({ n: s.day, total: s.total, ratio: s.day / s.total }, t('pessah.center_day'), 'pessah-ring', forCard);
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
// La Haggada (le groupe `haggada` du Siddour), entière ou à une étape du Séder.
const PESSAH_HAGGADA = {
    maguid: ['maguid', 'ma-nichtana', 'avadim', 'bne-brak', 'quatre-fils', 'yakhol', 'mithila', 'arami', 'dix-plaies', 'dayenou', 'rabban-gamliel', 'hallel-debut', 'coupe-2'],
    matsa: ['motsi'],
    barekh: ['barekh', 'coupe-3', 'chefokh'],
    hallel: ['hallel', 'hallel-chants', 'coupe-4'],
    nirtsa: ['nirtsa', 'lechana-haba', 'vayehi', 'zevah', 'ki-lo-nae', 'adir-hou', 'omer', 'ehad-mi-yodea', 'had-gadya']
};
function pessahOpenHaggada(step) {
    if (!step) { openSiddurPrayer('haggada'); return; }
    const ids = (PESSAH_HAGGADA[step] || [step]).map(id => 'haggada-' + id);
    openSiddurSections(ids, t('pessah.haggada_title', { step: t('pessah.s_' + step) }));
}
function pessahOpenOmer() { if (typeof openOmer === 'function') openOmer('screen-pessah'); }
// Le Siddour : les prières des fêtes (yom tov), ou celles de 'Hol hamoèd (Hallel, Moussaf, Chir haChirim).
function pessahOpenSiddur() {
    const s = pessahToday();
    openSiddurPrayer(s && s.phase === 'day' && !s.yomTov ? 'hol-hamoed' : 'regalim');
}

// La barre change avec la phase : avant la fête, les horaires ; les jours du Séder, la Haggada ; pendant, l'Omer.
function pessahBar(s) {
    const bar = document.getElementById('pessah-bar');
    bar.textContent = '';
    const btn = (key, fn) => { const b = pourimEl('button', '', t(key)); b.type = 'button'; b.onclick = fn; bar.appendChild(b); };
    btn('pessah.bar_laws', pessahOpenLaws);
    if (s && s.seder) btn('pessah.bar_haggada', () => pessahOpenHaggada());
    else if (s && s.phase === 'day') btn('pessah.bar_omer', pessahOpenOmer);
    else btn('pessah.bar_times', pessahOpenTimes);
    btn('pessah.bar_siddur', pessahOpenSiddur);
}

// Les étapes du 'hamets : des cases à cocher ; sans cases quand la veille tombe un Chabbat (`readOnly`), une liste numérotée.
function pessahHametsList(s, readOnly) {
    const done = pessahHametsDone(s.year);
    const list = pourimEl(readOnly ? 'ol' : 'div', 'pourim-list pessah-list' + (readOnly ? ' pessah-steps' : ''));
    PessahCore.HAMETS.forEach(id => {
        const row = pourimEl(readOnly ? 'li' : 'label', 'pourim-item' + (!readOnly && done[id] ? ' is-done' : ''));
        if (!readOnly) {
            const box = document.createElement('input');
            box.type = 'checkbox';
            box.checked = !!done[id];
            box.onchange = () => { pessahToggleHamets(s.year, id); pessahRender(); };
            row.appendChild(box);
        }
        const text = pourimEl('span', 'pourim-item-text');
        text.append(pourimEl('b', '', t('pessah.h_' + id)), pourimEl('small', '', t('pessah.h_' + id + '_how')));
        row.appendChild(text);
        list.appendChild(row);
    });
    return list;
}

// Les quinze étapes du Séder, dans l'ordre, sans cases : chacune ouvre son texte dans la Haggada.
function pessahSederList() {
    const list = pourimEl('ol', 'pourim-list pessah-list pessah-steps');
    PessahCore.SEDER.forEach((id, i) => {
        const li = pourimEl('li', '');
        const row = pourimEl('button', 'pourim-item pessah-step');
        row.type = 'button';
        row.onclick = () => pessahOpenHaggada(id);
        const num = pourimEl('span', 'pessah-step-num', String(i + 1));
        num.setAttribute('aria-hidden', 'true');
        const text = pourimEl('span', 'pourim-item-text');
        text.append(pourimEl('b', '', t('pessah.s_' + id)), pourimEl('small', '', t('pessah.s_' + id + '_how')));
        row.append(num, text, pourimEl('span', 'pessah-step-go', '›'));
        li.appendChild(row);
        list.appendChild(li);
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
        // Hors saison : ce qu'est Pessah, puis tout ce que l'on y fait, sans cases.
        feastAhead(body, { feast: 'pessah', period: 'pessah', screen: 'screen-pessah' });
        body.appendChild(pourimEl('h3', 'pessah-h', t('pessah.hamets_title')));
        body.appendChild(pessahHametsList({ year: 0 }, true));
        body.appendChild(pourimEl('h3', 'pessah-h', t('pessah.seder_title_any')));
        body.appendChild(pourimEl('p', 'han-note', t('pessah.seder_intro')));
        body.appendChild(pessahSederList());
        body.appendChild(pourimEl('p', 'han-note', t('rh.note')));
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
        body.appendChild(pessahHametsList(s, s.phase === 'erev' && s.shabbatEve));
    };
    const seder = () => {
        body.appendChild(pourimEl('h3', 'pessah-h', t(s.seder === 2 ? 'pessah.seder_title_2' : 'pessah.seder_title')));
        body.appendChild(pourimEl('p', 'han-note', t('pessah.seder_intro')));
        body.appendChild(pessahSederList());
    };
    // Le soir du Séder, le Séder d'abord ; le 'hamets (fini) passe après.
    if (s.focus === 'seder') { seder(); if (s.phase !== 'day') hamets(); }
    else { if (s.phase !== 'day') hamets(); if (s.seder) seder(); }
    body.appendChild(pourimEl('p', 'han-note', t('pessah.note')));
}
