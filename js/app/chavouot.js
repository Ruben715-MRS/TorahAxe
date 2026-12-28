// =========================================================================
// === CHAVOUOT : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DE LA FÊTE ===
// =========================================================================
// La veille et les jours de Chavouot, la carte de droite de l'accueil devient la carte de Chavouot (vert tendre) :
//  - la veille : la jauge du Omer complète (49/49) : le compte mène au don de la Torah ;
//  - pendant la fête : le jour de la fête (1/2 en diaspora).
// L'écran : le sens de la fête, les bougies (et l'Érouv tavchilin quand la fête précède un Chabbat), les usages du jour selon le rite,
// et une barre fixe « Lois et coutumes » | « Tikoun » (la veille : le Tikoun leil Chavouot) ou « Ruth » (pendant : la Méguila, dans le Tanakh) | « Siddour ».
// Les Azharot (usage séfarade) s'ouvrent depuis l'encadré du rite.
// Sans cases à cocher : pendant la fête, on n'utilise pas d'appareil électronique. La phase vient de js/chavouotCore.js.

let chavouotReturn = 'screen-main';

// La phase de Chavouot au lieu réglé, avec les heures utiles du jour ; null hors de la fête.
function chavouotToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const s = ChavouotCore.state({ fixed: fixed, israel: israel });
        if (!s) return null;
        s.tz = place ? place.tz : null;
        s.times = {};
        if (place) {
            const opts = typeof zmStoredOpts === 'function' ? zmStoredOpts() : {};
            const z = ZmanimCore.zmanim(place, d.year, d.month, d.day, opts);
            ['tzeit', 'candles', 'havdalah'].forEach(k => { s.times[k] = ZmanimCore.rounded(z, k); });
        }
        return s;
    } catch (e) { return null; }
}

function chavouotTime(s, ms) { return ms === null || ms === undefined || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, uiLocale()); }

// La jauge : la veille, le Omer accompli ; pendant la fête, le jour.
function chavouotRing(s, forCard) {
    if (s.phase === 'eve') return omerRing(49, forCard);
    return checkRing({ n: s.day, total: s.total, ratio: s.day / s.total }, t('chavouot.center_day'), 'chavouot-ring', forCard);
}

function chavouotCardLabel(s) { return s.phase === 'eve' ? t('chavouot.card_eve') : t(s.total > 1 ? 'chavouot.card_day_n' : 'chavouot.card_day', { n: s.day }); }

function openChavouot(fromScreen) {
    chavouotReturn = fromScreen || 'screen-main';
    showScreen('screen-chavouot', 'forward');
    chavouotRender();
}

function chavouotBack() { gamesBackTo(chavouotReturn); }

function chavouotOpenLaws() { if (typeof openPeriod === 'function') openPeriod('chavouot', 'screen-chavouot'); }
function chavouotOpenRuth() {
    toolReturns.tanakh = 'screen-chavouot';
    tanakhOpenAt('ruth', 0, 'both');
}
function chavouotOpenSiddur() { openSiddurPrayer('regalim'); }
function chavouotOpenTikoun() { openSiddurPrayer('tikoun-chavouot'); }
function chavouotOpenAzharot() { openSiddurPrayer('azharot'); }

function chavouotBar(s) {
    const bar = document.getElementById('chavouot-bar');
    bar.textContent = '';
    const btn = (key, fn) => { const b = pourimEl('button', '', t(key)); b.type = 'button'; b.onclick = fn; bar.appendChild(b); };
    btn('chavouot.bar_laws', chavouotOpenLaws);
    if (s && s.phase === 'eve') btn('chavouot.bar_tikoun', chavouotOpenTikoun);
    else btn('chavouot.bar_ruth', chavouotOpenRuth);
    btn('chavouot.bar_siddur', chavouotOpenSiddur);
}

function chavouotTikounLink() {
    const tk = pourimEl('button', 'chavouot-link', t('chavouot.open_tikoun'));
    tk.type = 'button';
    tk.onclick = chavouotOpenTikoun;
    return tk;
}
function chavouotRite(rite) {
    const box = pourimEl('div', 'fast-times chavouot-rite');
    box.appendChild(pourimEl('p', '', t('chavouot.rite_' + rite)));
    if (rite === 'sefarade') {
        const link = pourimEl('button', 'chavouot-link', t('chavouot.open_azharot'));
        link.type = 'button';
        link.onclick = chavouotOpenAzharot;
        box.appendChild(link);
    }
    return box;
}

function chavouotRender() {
    const body = document.getElementById('chavouot-body');
    body.textContent = '';
    const s = chavouotToday();
    chavouotBar(s);
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    if (!s) {
        feastAhead(body, { feast: 'chavouot', period: 'chavouot', intro: t('chavouot.intro'), screen: 'screen-chavouot' });
        body.appendChild(pourimEl('p', 'han-note', t('chavouot.day')));
        body.appendChild(pourimEl('p', 'han-note', t('chavouot.tikoun')));
        body.appendChild(chavouotTikounLink());
        body.appendChild(chavouotRite(rite));
        body.appendChild(pourimEl('p', 'han-note', t('chavouot.note')));
        return;
    }
    body.appendChild(pourimEl('p', 'fast-phase', s.phase === 'eve' ? t('chavouot.label_eve') : t(s.total > 1 ? 'chavouot.label_day_n' : 'chavouot.label_day', { n: s.day, total: s.total })));
    body.appendChild(chavouotRing(s, false));
    body.appendChild(pourimEl('p', 'han-note', t('chavouot.intro')));

    if (s.phase === 'eve') {
        if (s.eruv) body.appendChild(pourimEl('p', 'han-note han-warn', t('chavouot.eruv')));
        body.appendChild(pourimEl('p', 'han-note', s.shabbatEve
            ? t('chavouot.candles_after', { time: chavouotTime(s, s.times.havdalah) })
            : t('chavouot.candles', { time: chavouotTime(s, s.times.candles) })));
        body.appendChild(pourimEl('p', 'han-note', t('chavouot.tikoun')));
        body.appendChild(chavouotTikounLink());
    } else {
        body.appendChild(pourimEl('p', 'han-note', t('chavouot.day')));
        if (s.secondNight) body.appendChild(pourimEl('p', 'han-note', s.eruv
            ? t('chavouot.second_night_shabbat', { time: chavouotTime(s, s.times.candles) })
            : t('chavouot.second_night', { time: chavouotTime(s, s.times.tzeit) })));
        if (s.day === s.total && rite !== 'sefarade') body.appendChild(pourimEl('p', 'han-note', t('chavouot.yizkor')));
    }
    body.appendChild(chavouotRite(rite));
    body.appendChild(pourimEl('p', 'han-note', t('chavouot.note')));
}
