// =========================================================================
// === LES DIX JOURS DE PÉNITENCE : LA CARTE DE L'ACCUEIL ET L'ÉCRAN ===
// =========================================================================
// Du 3 au 8 Tichri (Roch Hachana, le jeûne de Guedalia et la veille de Kippour ont leur propre carte), la carte de droite de l'accueil
// devient la carte des dix jours (pourpre) : une jauge « jour N / 10 » jusqu'à Kippour.
// L'écran : le sens de ces jours, ce qui change dans la prière (et ce qu'on fait si l'on s'est trompé), le Chabbat Chouva, la veille de Kippour,
// et une barre fixe « Lois et coutumes » (Kippour) | « Séli'hot » | « Siddour ». Les jours viennent de RochHachanaCore.tenDays.

let tdReturn = 'screen-main';

function tdToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        return RochHachanaCore.tenDays({ fixed: CalendarYearCore.gregorianToFixed(d.year, d.month, d.day) });
    } catch (e) { return null; }
}

function tdRing(s, forCard) { return checkRing({ n: s.day, total: 10, ratio: s.day / 10 }, t('td.center'), 'rh-ring td-ring', forCard); }

function openTechouva(fromScreen) {
    tdReturn = fromScreen || 'screen-main';
    showScreen('screen-techouva', 'forward');
    tdRender();
}

function tdBack() { gamesBackTo(tdReturn); }
function tdOpenLaws() { if (typeof openPeriod === 'function') openPeriod('kippour', 'screen-techouva'); }
// Le siddour ashkénaze n'a pas encore les Séli'hot des dix jours (data/siddur/ashkenaz) : sans texte à ouvrir, pas de bouton.
function tdHasSelihot() { return (typeof riteFull === 'function' ? riteFull() : 'sefarade') !== 'ashkenaze'; }
function tdOpenSelihot() { openSiddurSections(['selihot-generales'], t('td.selihot_title')); }
function tdOpenSiddur() { openTool('siddur', 'screen-techouva'); }

// Ce qui change dans la Amida.
function tdAmida(rite) {
    const box = pourimEl('div', 'fast-times chavouot-rite');
    box.appendChild(pourimEl('p', 'pessah-times-title', t('td.amida_title')));
    box.appendChild(pourimEl('p', '', t('td.amida')));
    box.appendChild(pourimEl('p', '', t(rite === 'sefarade' ? 'td.mistake_sefarade' : 'td.mistake_ashkenaze')));
    return box;
}

function tdRender() {
    const body = document.getElementById('techouva-body');
    body.textContent = '';
    document.getElementById('td-bar-selihot').hidden = !tdHasSelihot();
    const s = tdToday();
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const note = (key, params, cls) => body.appendChild(pourimEl('p', 'han-note' + (cls ? ' ' + cls : ''), t(key, params)));
    if (!s) {
        feastAhead(body, { feast: 'rosh', to: 'kippour', period: 'kippour', intro: t('td.intro'), screen: 'screen-techouva' });
        body.appendChild(tdAmida(rite));
        note('td.avinou');
        note('td.note');
        return;
    }
    body.appendChild(pourimEl('p', 'fast-phase', t('td.label', { n: s.day })));
    body.appendChild(tdRing(s, false));
    note('td.intro');
    body.appendChild(tdAmida(rite));
    note(s.shabbat ? 'td.avinou_shabbat' : 'td.avinou');
    note(rite === 'sefarade' ? 'td.selihot_sefarade' : 'td.selihot_ashkenaze');
    const days = s.chouva - (s.kippour - 10 + s.day);   // dans combien de jours tombe le Chabbat Chouva
    if (s.shabbat) note('td.chouva_today');
    else if (days > 0) note(days === 1 ? 'td.chouva_tomorrow' : 'td.chouva_in', { n: days });
    if (s.day === 8) note('td.eve_kippour', {}, 'han-warn');
    note('td.note');
}
