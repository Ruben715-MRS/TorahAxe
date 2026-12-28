// =========================================================================
// === POURIM : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DU JOUR ===
// =========================================================================
// La veille et le jour de Pourim, la carte de droite de l'accueil devient la carte de Pourim (violette) : une jauge des mitsvot cochées.
// Elle ouvre l'écran de Pourim : les mitsvot à cocher (gardées sur l'appareil, pour l'année), et une barre fixe
// « Lois et coutumes » | « Méguila » (le livre d'Esther dans le Tanakh) | « Siddour » (la Méguila, ses bénédictions, le jour).
// La phase vient de js/pourimCore.js.

const POURIM_KEY = 'torahaxe_pourim_v1';
let pourimReturn = 'screen-main';

function pourimEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

// La veille ou le jour de Pourim au lieu réglé (à Jérusalem, Chouchan Pourim) : { phase, fixed, year, jerusalem, meshoulash } ou null.
function pourimToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const jerusalem = israel && typeof profileJerusalem === 'function' && profileJerusalem();
        return PourimCore.state({ fixed: fixed, israel: israel, jerusalem: jerusalem });
    } catch (e) { return null; }
}

function pourimDone(year) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(POURIM_KEY) || 'null'); } catch (e) { saved = null; }
    return PourimCore.doneOf(saved, year);
}

function pourimToggle(year, id) {
    const done = pourimDone(year);
    if (done[id]) delete done[id]; else done[id] = true;
    try { localStorage.setItem(POURIM_KEY, JSON.stringify({ year: year, done: done })); } catch (e) { /* valable pour cette séance */ }
}

// Une jauge de coches (Pourim, Tou Bichvat) : un anneau qui se remplit à chaque case cochée ; au centre « 2/5 » et un mot.
function checkRing(p, word, cls, forCard) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k]));
        if (parent) parent.appendChild(e);
        return e;
    };
    const wrap = pourimEl(forCard ? 'span' : 'div', 'fast-ring ' + cls);
    const svg = el('svg', { viewBox: '0 0 120 120' }, wrap);
    svg.setAttribute('aria-hidden', 'true');
    const r = 50, len = 2 * Math.PI * r;
    el('circle', { cx: 60, cy: 60, r: r, fill: 'none', class: 'fast-ring-track', 'stroke-width': 9 }, svg);
    if (p.n) el('circle', { cx: 60, cy: 60, r: r, fill: 'none', class: 'fast-ring-fill', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': (len * p.ratio) + ' ' + len, transform: 'rotate(-90 60 60)' }, svg);
    const center = pourimEl('span', 'fast-ring-center');
    center.appendChild(pourimEl('b', '', p.n + '/' + p.total));
    center.appendChild(pourimEl('small', '', word));
    wrap.appendChild(center);
    return wrap;
}

function pourimRing(done, forCard) { return checkRing(PourimCore.progress(done), t('pourim.center'), 'pourim-ring', forCard); }

function openPourim(fromScreen) {
    pourimReturn = fromScreen || 'screen-main';
    showScreen('screen-pourim', 'forward');
    pourimRender();
}

function pourimBack() {
    gamesBackTo(pourimReturn);
    if (pourimReturn === 'screen-main' && typeof homeRender === 'function') homeRender(true);   // la jauge de la carte suit les coches
}

function pourimOpenLaws() { if (typeof openPeriod === 'function') openPeriod('pourim', 'screen-pourim'); }
function pourimOpenMeguila() {
    toolReturns.tanakh = 'screen-pourim';
    tanakhOpenAt('esther', 0, 'both');
}
function pourimOpenSiddur() { openSiddurSections(['pourim-meguila', 'pourim-chochanat-yaakov', 'pourim-jour'], tx('Pourim')); }

function pourimName(s) { return s && s.jerusalem ? t('pourim.name_chouchan') : tx('Pourim'); }

// Les mitsvot du jour : des cases à cocher ; hors saison (`s` nul), une simple liste.
function pourimList(s, done) {
    const list = pourimEl(s ? 'div' : 'ul', 'pourim-list' + (s ? '' : ' pessah-steps'));
    PourimCore.MITSVOT.forEach(id => {
        const row = pourimEl(s ? 'label' : 'li', 'pourim-item' + (s && done[id] ? ' is-done' : ''));
        const text = pourimEl('span', 'pourim-item-text');
        text.append(pourimEl('b', '', t('pourim.m_' + id)), pourimEl('small', '', t('pourim.m_' + id + '_how')));
        if (s) {
            const box = document.createElement('input');
            box.type = 'checkbox';
            box.checked = !!done[id];
            box.onchange = () => { pourimToggle(s.year, id); pourimRender(); };
            row.appendChild(box);
        }
        row.appendChild(text);
        list.appendChild(row);
    });
    return list;
}

function pourimRender() {
    const body = document.getElementById('pourim-body');
    body.textContent = '';
    const s = pourimToday();
    if (!s) {
        document.getElementById('pourim-title').textContent = tx('Pourim');
        feastAhead(body, { feast: 'pourim', period: 'pourim', screen: 'screen-pourim' });
        body.appendChild(pourimList(null));
        body.appendChild(pourimEl('p', 'han-note', t('rh.note')));
        return;
    }
    const done = pourimDone(s.year);
    document.getElementById('pourim-title').textContent = pourimName(s);
    body.appendChild(pourimEl('p', 'fast-phase', t(s.phase === 'eve' ? 'pourim.label_eve' : 'pourim.label_day')));
    body.appendChild(pourimRing(done, false));
    body.appendChild(pourimEl('p', 'han-note', t(s.phase === 'eve' ? 'pourim.intro_eve' : 'pourim.intro_day')));
    if (s.meshoulash) body.appendChild(pourimEl('p', 'han-note han-warn', t('pourim.meshoulash')));

    body.appendChild(pourimList(s, done));
    body.appendChild(pourimEl('p', 'han-note', t('pourim.note')));
}
