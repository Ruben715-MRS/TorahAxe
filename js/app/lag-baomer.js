// =========================================================================
// === LAG BAOMER : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DU JOUR ===
// =========================================================================
// La veille et le jour de Lag BaOmer, la carte de droite de l'accueil devient la carte de Lag BaOmer (orange, la jauge du Omer).
// Elle ouvre l'écran : le sens du jour, ce qui change (Tahanoun, fin des usages de deuil selon le rite des réglages), et une barre fixe
// « Lois et coutumes » (la période du Omer) | « Bar Yo'haï » (le chant, dans le Siddour) | « Rabbi Chimon » (son tombeau à Méron, outil Tombeaux).
// Sans cases à cocher : le jour est une fête, rien à « faire » de façon comptable. La phase vient de js/lagBaomerCore.js.

let lagReturn = 'screen-main';

// La veille ou le jour de Lag BaOmer au lieu réglé : { phase, fixed, year, friday } ou null.
function lagToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        return LagBaomerCore.state({ fixed: fixed, israel: israel });
    } catch (e) { return null; }
}

// La jauge : le compte du Omer du moment (32 la veille, 33 le soir venu et le jour).
function lagRing(forCard) {
    const o = typeof omerToday === 'function' ? omerToday() : { n: 0 };
    return omerRing(o.n || 33, forCard);
}

function openLagBaomer(fromScreen) {
    lagReturn = fromScreen || 'screen-main';
    showScreen('screen-lagbaomer', 'forward');
    lagRender();
}

function lagBack() { gamesBackTo(lagReturn); }

function lagOpenLaws() { if (typeof openPeriod === 'function') openPeriod('omer', 'screen-lagbaomer'); }
function lagOpenBarYohai() { openSiddurSections(['zem-bar-yohai'], t('lagbaomer.rashbi_title')); }
function lagOpenRashbi() { openKevarim('screen-lagbaomer', 'rabbi-chimon-bar-yo-hai'); }

// L'usage du rite des réglages ; `s` nul hors saison.
function lagRite(s) {
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const box = pourimEl('div', 'fast-times lag-rite');
    box.appendChild(pourimEl('p', '', t('lagbaomer.rite_' + rite)));
    if (rite === 'sefarade' && s && s.friday) box.appendChild(pourimEl('p', 'han-warn', t('lagbaomer.rite_sefarade_friday')));
    return box;
}

function lagRender() {
    const body = document.getElementById('lagbaomer-body');
    body.textContent = '';
    const s = lagToday();
    if (!s) {
        feastAhead(body, { feast: 'lagbaomer', period: 'omer', intro: t('lagbaomer.intro'), screen: 'screen-lagbaomer' });
        body.appendChild(pourimEl('p', 'han-note', t('lagbaomer.day')));
        body.appendChild(lagRite(null));
        body.appendChild(pourimEl('p', 'han-note', t('lagbaomer.note')));
        return;
    }
    body.appendChild(pourimEl('p', 'fast-phase', t(s.phase === 'eve' ? 'lagbaomer.label_eve' : 'lagbaomer.label_day')));
    body.appendChild(lagRing(false));
    body.appendChild(pourimEl('p', 'han-note', t('lagbaomer.intro')));
    body.appendChild(pourimEl('p', 'han-note', t(s.phase === 'eve' ? 'lagbaomer.eve' : 'lagbaomer.day')));
    body.appendChild(lagRite(s));
    body.appendChild(pourimEl('p', 'han-note', t('lagbaomer.note')));
}
