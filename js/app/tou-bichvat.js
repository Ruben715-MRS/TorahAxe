// =========================================================================
// === TOU BICHVAT : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DU JOUR ===
// =========================================================================
// La veille et le jour de Tou Bichvat, la carte de droite de l'accueil devient la carte de Tou Bichvat (verte) : une jauge des sept espèces goûtées.
// Elle ouvre l'écran : les sept espèces (Deutéronome 8:8) à cocher, chacune avec sa bénédiction d'avant et d'après, et une barre fixe
// « Lois et coutumes » | « Bénédictions » (l'outil des bénédictions) | « Siddour » (Birkhot haNéhénin, Bérakha méeïn chalosh).
// La phase et les espèces viennent de js/touBichvatCore.js ; la jauge, de checkRing (js/app/pourim.js).

const TBV_KEY = 'torahaxe_toubichvat_v1';
let tbvReturn = 'screen-main';

// La veille ou le jour de Tou Bichvat au lieu réglé : { phase, fixed, year } ou null.
function tbvToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        return TouBichvatCore.state({ fixed: fixed, israel: israel });
    } catch (e) { return null; }
}

function tbvDone(year) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(TBV_KEY) || 'null'); } catch (e) { saved = null; }
    return TouBichvatCore.doneOf(saved, year);
}

function tbvToggle(year, id) {
    const done = tbvDone(year);
    if (done[id]) delete done[id]; else done[id] = true;
    try { localStorage.setItem(TBV_KEY, JSON.stringify({ year: year, done: done })); } catch (e) { /* valable pour cette séance */ }
}

function tbvRing(done, forCard) { return checkRing(TouBichvatCore.progress(done), t('tbv.center'), 'tbv-ring', forCard); }

function openTouBichvat(fromScreen) {
    tbvReturn = fromScreen || 'screen-main';
    showScreen('screen-toubichvat', 'forward');
    tbvRender();
}

function tbvBack() {
    gamesBackTo(tbvReturn);
    if (tbvReturn === 'screen-main' && typeof homeRender === 'function') homeRender(true);   // la jauge de la carte suit les coches
}

function tbvOpenLaws() { if (typeof openPeriod === 'function') openPeriod('toubichvat', 'screen-toubichvat'); }
function tbvOpenBenedictions() { openTool('benedictions', 'screen-toubichvat'); }
function tbvOpenSiddur() { openSiddurSections(['birkhot-hanehenin', 'al-hamihya'], t('tbv.siddur_title')); }

// Les sept espèces et leurs bénédictions : des cases à cocher ; hors saison (`s` nul), une simple liste.
function tbvList(s, done) {
    const list = pourimEl(s ? 'div' : 'ul', 'pourim-list tbv-list' + (s ? '' : ' pessah-steps'));
    TouBichvatCore.SPECIES.forEach(sp => {
        const row = pourimEl(s ? 'label' : 'li', 'pourim-item' + (s && done[sp.id] ? ' is-done' : ''));
        const text = pourimEl('span', 'pourim-item-text');
        const title = pourimEl('span', 'tbv-title');
        const he = pourimEl('span', 'tbv-he', sp.he);
        he.lang = 'he';
        he.dir = 'rtl';
        title.append(pourimEl('b', '', t('tbv.s_' + sp.id)), he);
        text.append(title, pourimEl('small', '', t('tbv.s_' + sp.id + '_how')));
        if (s) {
            const box = document.createElement('input');
            box.type = 'checkbox';
            box.checked = !!done[sp.id];
            box.onchange = () => { tbvToggle(s.year, sp.id); tbvRender(); };
            row.appendChild(box);
        }
        row.appendChild(text);
        list.appendChild(row);
    });
    return list;
}

function tbvRender() {
    const body = document.getElementById('toubichvat-body');
    body.textContent = '';
    const s = tbvToday();
    if (!s) {
        feastAhead(body, { feast: 'tubichvat', period: 'toubichvat', screen: 'screen-toubichvat' });
        body.appendChild(tbvList(null));
        body.appendChild(pourimEl('p', 'han-note', t('tbv.order')));
        body.appendChild(pourimEl('p', 'han-note', t('rh.note')));
        return;
    }
    const done = tbvDone(s.year);
    body.appendChild(pourimEl('p', 'fast-phase', t(s.phase === 'eve' ? 'tbv.label_eve' : 'tbv.label_day')));
    body.appendChild(tbvRing(done, false));
    body.appendChild(linkedEl('p', 'han-note', t('tbv.intro'), 'screen-toubichvat'));

    body.appendChild(tbvList(s, done));
    body.appendChild(pourimEl('p', 'han-note', t('tbv.order')));
    body.appendChild(pourimEl('p', 'han-note', t('tbv.note')));
}
