// =========================================================================
// === ROCH HACHANA : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DE LA FÊTE ===
// =========================================================================
// La veille et les deux jours de Roch Hachana, la carte de droite de l'accueil devient la carte de Roch Hachana (miel) :
//  - la veille : la jauge d'Elloul accompli (29/29), le mois de la techouva ;
//  - pendant la fête : les dix jours de pénitence jusqu'à Kippour (1/10, 2/10).
// L'écran : le sens de la fête, Hatarat nedarim, l'Érouv tavchilin quand il le faut, les bougies, le Chofar (pas le Chabbat), le Tachlikh
// selon le rite, et une barre fixe « Lois et coutumes » | « Simanim » (la veille) ou « Chofar » (pendant) | « Siddour » (le groupe
// `roch-hachana`, scripts/build_roch_hachana.py). Sans cases à cocher : pendant la fête, on n'utilise pas d'appareil électronique.
// La phase vient de js/rochHachanaCore.js.

let rhReturn = 'screen-main';

// La phase au lieu réglé, avec les heures utiles du jour ; null hors de Roch Hachana.
function rhToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const s = RochHachanaCore.state({ fixed: fixed });
        if (!s) return null;
        s.tz = place ? place.tz : null;
        s.times = {};
        if (place) {
            const opts = typeof zmStoredOpts === 'function' ? zmStoredOpts() : {};
            const z = ZmanimCore.zmanim(place, d.year, d.month, d.day, opts);
            ['tzeit', 'candles'].forEach(k => { s.times[k] = ZmanimCore.rounded(z, k); });
        }
        return s;
    } catch (e) { return null; }
}

function rhTime(s, ms) { return ms === null || ms === undefined || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, uiLocale()); }

// La jauge : Elloul accompli la veille ; puis les dix jours de pénitence.
function rhRing(s, forCard) {
    if (s.phase === 'eve') return checkRing({ n: 29, total: 29, ratio: 1 }, t('rh.center_eve'), 'rh-ring', forCard);
    return checkRing({ n: s.day, total: 10, ratio: s.day / 10 }, t('rh.center_day'), 'rh-ring', forCard);
}

function rhCardLabel(s) { return s.phase === 'eve' ? t('rh.card_eve') : t('rh.card_day', { n: s.day }); }

function openRochHachana(fromScreen) {
    rhReturn = fromScreen || 'screen-main';
    showScreen('screen-rochhachana', 'forward');
    rhRender();
}

function rhBack() { gamesBackTo(rhReturn); }

function rhOpenLaws() { if (typeof openPeriod === 'function') openPeriod('roshhachana', 'screen-rochhachana'); }
function rhOpenSiddur() { openSiddurPrayer('roch-hachana'); }
function rhOpenSection(id) { openSiddurSections(['rch-' + id], t('rh.s_' + id)); }

function rhBar(s) {
    const bar = document.getElementById('rochhachana-bar');
    bar.textContent = '';
    const btn = (key, fn) => { const b = pourimEl('button', '', t(key)); b.type = 'button'; b.onclick = fn; bar.appendChild(b); };
    btn('rh.bar_laws', rhOpenLaws);
    if (s && s.phase === 'eve') btn('rh.bar_simanim', () => rhOpenSection('simanim'));
    else btn('rh.bar_chofar', () => rhOpenSection('chofar'));
    btn('rh.bar_siddur', rhOpenSiddur);
}

// Un lien vers un texte du Siddour, sous un paragraphe.
function rhLink(id) {
    const b = pourimEl('button', 'chavouot-link rh-link', t('rh.open', { what: t('rh.s_' + id) }));
    b.type = 'button';
    b.onclick = () => rhOpenSection(id);
    return b;
}

function rhRite(rite) {
    const box = pourimEl('div', 'fast-times chavouot-rite');
    box.appendChild(pourimEl('p', '', t('rh.rite_' + rite)));
    return box;
}

function rhRender() {
    const body = document.getElementById('rochhachana-body');
    body.textContent = '';
    const s = rhToday();
    rhBar(s);
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const note = (key, params, cls) => body.appendChild(pourimEl('p', 'han-note' + (cls ? ' ' + cls : ''), t(key, params)));
    if (!s) {
        // Hors saison : le sens de la fête, puis ce que l'on y fait, de la veille au Tachlikh.
        feastAhead(body, { feast: 'rosh', period: 'roshhachana', intro: t('rh.intro'), screen: 'screen-rochhachana' });
        [['rh.hatara_any', 'hatarat-nedarim'], ['rh.simanim', 'simanim'], ['rh.chofar', 'chofar'], ['rh.tachlikh_today', 'tachlikh']].forEach(q => { note(q[0]); body.appendChild(rhLink(q[1])); });
        body.appendChild(rhRite(rite));
        note('rh.note');
        return;
    }
    body.appendChild(pourimEl('p', 'fast-phase', s.phase === 'eve' ? t('rh.label_eve', { year: s.year }) : t('rh.label_day', { n: s.day, year: s.year })));
    body.appendChild(rhRing(s, false));
    note('rh.intro');

    if (s.phase === 'eve') {
        note('rh.hatara');
        body.appendChild(rhLink('hatarat-nedarim'));
        if (s.eruv) note('rh.eruv', {}, 'han-warn');
        note(s.shabbatFirst ? 'rh.candles_shabbat' : 'rh.candles', { time: rhTime(s, s.times.candles) });
        note('rh.simanim');
        body.appendChild(rhLink('simanim'));
    } else {
        if (s.day === 1 && s.shabbatFirst) note('rh.chofar_shabbat', {}, 'han-warn');
        else note('rh.chofar');
        // Le Tachlikh : l'après-midi du 1er jour ; quand il tombe un Chabbat, le 2e jour (sauf l'usage séfarade, qui le dit quand même).
        if (s.day === 1 && (!s.shabbatFirst || rite === 'sefarade')) note('rh.tachlikh_today');
        else if (s.day === 2 && s.shabbatFirst && rite !== 'sefarade') note('rh.tachlikh_moved');
        if (s.day === 1 && (!s.shabbatFirst || rite === 'sefarade')) body.appendChild(rhLink('tachlikh'));
        if (s.day === 2 && s.shabbatFirst && rite !== 'sefarade') body.appendChild(rhLink('tachlikh'));
        if (s.day === 1) note(s.shabbatFirst ? 'rh.second_night_shabbat' : 'rh.second_night', { time: rhTime(s, s.times.tzeit) });
        if (s.day === 2 && s.eruv) note('rh.shabbat_after', { time: rhTime(s, s.times.candles) });
        if (s.day === 2) note(s.eruv ? 'rh.after_shabbat' : 'rh.after');
    }
    body.appendChild(rhRite(rite));
    note('rh.note');
}
