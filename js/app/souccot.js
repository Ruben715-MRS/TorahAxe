// =========================================================================
// === SOUCCOT : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DE LA FÊTE ===
// =========================================================================
// De la veille de Souccot (14 Tichri) à Sim'hat Torah, la carte de droite de l'accueil devient la carte de Souccot (vert palme) :
// une jauge « jour N / 9 » (8 en Israël) : les sept jours de Souccot, puis Chemini Atséret et Sim'hat Torah.
// L'écran : le sens du jour, la soucca et ses bénédictions, le loulav (pas le Chabbat), le Hallel et les Hocha'anot, les téfilines à 'Hol haMoed
// selon le rite, Hocha'ana Rabba, Chemini Atséret (la pluie, Yizkor) et Sim'hat Torah (les hakafot), les Ouchpizin du jour, l'Érouv tavchilin
// et les bougies quand il le faut, et une barre fixe « Lois et coutumes » | « Soucca » (la veille, Chemini Atséret, Sim'hat Torah) ou « Loulav »
// (du 1er au 7e jour) | « Siddour ». Sans cases à cocher : pendant la fête, on n'utilise pas d'appareil électronique.
// La phase vient de js/souccotCore.js ; les textes, du groupe `souccot` du Siddour (scripts/build_souccot.js).

let souccotReturn = 'screen-main';

const SOUCCOT_OUSHPIZIN = ['Avraham', 'Its’hak', 'Ya’akov', tx('Moché'), 'Aharon', 'Yossef', 'David'];
const SOUCCOT_OUSHPIZIN_HABAD = [tx('le Baal Chem Tov'), tx('le Maguid de Mezritch'), 'l’Admour haZaken', tx('le Mitteler Rebbe'), tx('le Tséma’h Tsédek'), tx('le Rabbi Maharach'), tx('le Rabbi Rachab')];

// La phase au lieu réglé, avec les heures utiles du jour ; null hors de la fête.
function souccotToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const s = SouccotCore.state({ fixed: CalendarYearCore.gregorianToFixed(d.year, d.month, d.day), israel: israel });
        if (!s) return null;
        s.israel = israel;
        s.tz = place ? place.tz : null;
        s.times = {};
        if (place) {
            const z = ZmanimCore.zmanim(place, d.year, d.month, d.day, typeof zmStoredOpts === 'function' ? zmStoredOpts() : {});
            ['tzeit', 'candles', 'havdalah'].forEach(k => { s.times[k] = ZmanimCore.rounded(z, k); });
        }
        return s;
    } catch (e) { return null; }
}

function souccotTime(s, ms) { return ms === null || ms === undefined || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, uiLocale()); }

// La jauge : les sept jours de Souccot, puis, à part, ceux de Chemini Atséret ; la veille, vide (la fête commence ce soir).
function souccotRing(s, forCard) {
    return checkRing({ n: s.ringDay, total: s.ringTotal, ratio: s.ringDay / s.ringTotal }, t(s.phase === 'eve' ? 'souccot.center_eve' : 'souccot.center'), 'souccot-ring', forCard);
}

// « Souccot · jour 1 », « 'Hol haMoed · jour 4 », « Hocha'ana Rabba », « Chemini Atséret », « Sim'hat Torah », « Souccot · ce soir ».
function souccotCardLabel(s) {
    if (s.phase === 'eve') return t('souccot.card_eve');
    if (s.kind === 'chemini' || s.kind === 'simhat') return t('souccot.card_chemini');
    if (s.kind === 'hr') return t('souccot.card_day_n', { n: s.day });
    return t(s.kind === 'hm' ? 'souccot.card_hm' : 'souccot.card_yt', { n: s.day });
}
function souccotCardValue(s) {
    if (s.phase !== 'eve' && s.simhat) return t(s.kind === 'chemini' ? 'souccot.name_chemini_simhat' : 'souccot.name_simhat');
    if (s.kind === 'chemini') return t('souccot.name_chemini');
    if (s.kind === 'hr') return t('souccot.name_hr');
    return t('souccot.name');
}

function openSouccot(fromScreen) {
    souccotReturn = fromScreen || 'screen-main';
    showScreen('screen-souccot', 'forward');
    souccotRender();
}

function souccotBack() { gamesBackTo(souccotReturn); }
function souccotOpenLaws() { if (typeof openPeriod === 'function') openPeriod('souccot', 'screen-souccot'); }
function souccotOpenSection(id) { openSiddurSections(['souccot-' + id], t('souccot.s_' + id)); }
function souccotOpenSiddur() { openTool('siddur', 'screen-souccot'); }

function souccotBar(s) {
    const bar = document.getElementById('souccot-bar');
    bar.textContent = '';
    const btn = (key, fn) => { const b = pourimEl('button', '', t(key)); b.type = 'button'; b.onclick = fn; bar.appendChild(b); };
    btn('souccot.bar_laws', souccotOpenLaws);
    if (s && s.loulav) btn('souccot.bar_loulav', () => openLoulav('screen-souccot'));
    else btn('souccot.bar_soucca', () => souccotOpenSection('soucca'));
    btn('souccot.bar_siddur', souccotOpenSiddur);
}

function souccotLink(id) {
    const b = pourimEl('button', 'chavouot-link souccot-link', t('souccot.open', { what: t('souccot.s_' + id) }));
    b.type = 'button';
    b.onclick = () => souccotOpenSection(id);
    return b;
}

function souccotGuideLink() {
    const b = pourimEl('button', 'chavouot-link souccot-link', t('loulav.open'));
    b.type = 'button';
    b.onclick = () => openLoulav('screen-souccot');
    return b;
}

function souccotBuildLink() {
    const b = pourimEl('button', 'chavouot-link souccot-link', t('soucca.open'));
    b.type = 'button';
    b.onclick = () => openSoucca('screen-souccot');
    return b;
}

function souccotRender() {
    const body = document.getElementById('souccot-body');
    body.textContent = '';
    const s = souccotToday();
    souccotBar(s);
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const note = (key, params, cls) => body.appendChild(linkedEl('p', 'han-note' + (cls ? ' ' + cls : ''), t(key, params), 'screen-souccot'));
    if (!s) {
        // Hors saison : le sens de la fête, puis ce que l'on y fait, dans l'ordre des jours.
        feastAhead(body, { feast: 'souccot', to: 'chemini', period: 'souccot', intro: t('souccot.intro'), screen: 'screen-souccot' });
        note('souccot.soucca_meals');
        body.appendChild(souccotBuildLink());
        note('souccot.loulav');
        body.appendChild(souccotGuideLink());
        ['hr', 'chemini', 'simhat', 'note'].forEach(k => note('souccot.' + k));
        return;
    }
    const label = s.phase === 'eve' ? t('souccot.label_eve')
        : s.day > 7 ? souccotCardValue(s) : t('souccot.label_day', { n: s.day, total: 7, name: souccotCardValue(s) });
    body.appendChild(pourimEl('p', 'fast-phase', label));
    body.appendChild(souccotRing(s, false));

    if (s.phase === 'eve') {
        note('souccot.intro');
        note('souccot.prepare');
        if (s.eruv) note('souccot.eruv', {}, 'han-warn');
        note(s.shabbatFirst ? 'souccot.candles_shabbat' : 'souccot.candles', { time: souccotTime(s, s.times.candles) });
        note('souccot.first_night');
        body.appendChild(souccotBuildLink());
        body.appendChild(souccotLink('soucca'));
    } else if (s.kind === 'chemini' || s.kind === 'simhat') {
        if (s.kind === 'chemini') {
            note('souccot.chemini');
            note(s.israel ? 'souccot.chemini_soucca_israel' : rite === 'habad' ? 'souccot.chemini_soucca_habad' : 'souccot.chemini_soucca');
            note('souccot.guechem');
            if (rite !== 'sefarade') note('souccot.yizkor');
        }
        if (s.simhat) note('souccot.simhat');
        if (s.tonight === 'simhat') note(s.shabbat ? 'souccot.tonight_simhat_shabbat' : 'souccot.tonight_simhat', { time: souccotTime(s, s.shabbat ? s.times.havdalah : s.times.tzeit) });
    } else {
        note(s.kind === 'hm' ? 'souccot.hm' : s.kind === 'hr' ? 'souccot.hr' : 'souccot.intro');
        note('souccot.soucca_meals');
        body.appendChild(souccotBuildLink());
        if (s.loulav) {
            note(s.day === 1 || (s.day === 2 && s.shabbatFirst) ? 'souccot.loulav_first' : 'souccot.loulav');
            body.appendChild(souccotGuideLink());
        } else note('souccot.loulav_shabbat', {}, 'han-warn');
        note(s.shabbat ? 'souccot.hallel_shabbat' : s.kind === 'hr' ? 'souccot.hallel_hr' : 'souccot.hallel');
        if (s.kind === 'hm' || s.kind === 'hr') note('souccot.tefillin_' + rite);
        if (s.shabbat && s.kind === 'hm' && rite !== 'sefarade') note('souccot.kohelet');
        if (s.tonight === 'second') note(s.shabbat ? 'souccot.second_night_shabbat' : 'souccot.second_night', { time: souccotTime(s, s.shabbat ? s.times.havdalah : s.times.tzeit) });
        if (s.eruv) note('souccot.eruv_hr', {}, 'han-warn');
        if (s.tonight === 'chemini') note(HebrewCalendarCore.weekdayOf(s.first + 7) === 6 ? 'souccot.tonight_chemini_shabbat' : 'souccot.tonight_chemini', { time: souccotTime(s, s.times.candles) });
        // Les Ouchpizin du jour.
        const box = pourimEl('div', 'fast-times chavouot-rite');
        box.appendChild(pourimEl('p', 'pessah-times-title', t('souccot.oushpizin_title')));
        box.appendChild(pourimEl('p', '', t(rite === 'habad' ? 'souccot.oushpizin_habad' : 'souccot.oushpizin', { name: SOUCCOT_OUSHPIZIN[s.oushpiz], rebbe: SOUCCOT_OUSHPIZIN_HABAD[s.oushpiz] })));
        body.appendChild(box);
    }
    note('souccot.note');
}
