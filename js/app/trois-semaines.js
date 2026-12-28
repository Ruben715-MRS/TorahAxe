// =========================================================================
// === LES TROIS SEMAINES : LA CARTE DE L'ACCUEIL ET L'ÉCRAN ===
// =========================================================================
// Du lendemain du 17 Tamouz à la veille du 9 Av (les jours de jeûne et leurs veilles ont la carte du jeûne), la carte de droite de l'accueil
// devient la carte des Trois Semaines (brun cendre) : une jauge « jour N / 21 » jusqu'au 9 Av.
// L'écran : le sens de ces semaines, ce qui est interdit en ce moment selon le rite et ce qui s'ajoute bientôt (les règles viennent de « Périodes et
// usages », js/periodsData.js, période `troissemaines` : une seule source), le Chabbat qui vient et sa haftara, Chehé'héyanou, l'usage du rite,
// et une barre fixe « Lois et coutumes » | « Tikoun 'Hatsot » | « Siddour ». Les jours viennent de js/threeWeeksCore.js.

let bhmReturn = 'screen-main';

function bhmToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const s = ThreeWeeksCore.state({ fixed: CalendarYearCore.gregorianToFixed(d.year, d.month, d.day), israel: israel });
        if (s) s.today = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        return s;
    } catch (e) { return null; }
}

function bhmRing(s, forCard) { return checkRing({ n: s.day, total: s.total, ratio: s.day / s.total }, t('bhm.center'), 'bhm-ring', forCard); }
function bhmCardLabel(s) { return t('bhm.card_label', { n: s.day }); }
function bhmCardValue(s) { return t(s.nine ? 'bhm.card_value_nine' : 'bhm.card_value'); }

function openTroisSemaines(fromScreen) {
    bhmReturn = fromScreen || 'screen-main';
    showScreen('screen-troissemaines', 'forward');
    bhmRender();
}

function bhmBack() { gamesBackTo(bhmReturn); }
function bhmOpenLaws() { if (typeof openPeriod === 'function') openPeriod('troissemaines', 'screen-troissemaines'); }
function bhmOpenHatsot() { openSiddurPrayer('hatsot'); }
function bhmOpenSiddur() { openTool('siddur', 'screen-troissemaines'); }

// « 2 Av (16 juil.) »
function bhmDate(fixed) {
    const h = HebrewCalendarCore.hebrewFromFixed(fixed);
    return h.day + ' ' + hcalMonthName(h.year, h.month) + ' (' + hcalGregorianText(fixed, { weekday: undefined, day: 'numeric', month: 'short' }) + ')';
}

// Les règles de deuil d'une sous-période, selon le rite et le profil : [{ id, fr, st, note }] (seulement ce qui est interdit ou à éviter).
function bhmRules(phase) {
    const v = PeriodsCore.view('troissemaines', { rite: typeof riteFull === 'function' ? riteFull() : 'sefarade', sex: typeof profileGender === 'function' ? profileGender() : null, phase: phase });
    const out = [];
    (v ? v.groups : []).forEach(g => g.items.forEach(it => { if (it.st === 'no' || it.st === 'avoid') out.push(it); }));
    return out;
}

function bhmRuleList(items) {
    const ul = pourimEl('ul', 'bhm-rules');
    items.forEach(it => {
        const li = pourimEl('li', 'bhm-rule bhm-' + it.st);
        li.appendChild(pourimEl('span', 'bhm-mark', PeriodsData.STATUS[it.st].symbol));
        const txt = pourimEl('span', '');
        txt.appendChild(pourimEl('b', '', it.fr));
        const extra = it.note || (it.st === 'avoid' ? PeriodsData.STATUS.avoid.fr : '');   // la précision dit souvent déjà « mieux vaut s'en abstenir »
        if (extra) txt.appendChild(pourimEl('small', '', extra));
        li.appendChild(txt);
        ul.appendChild(li);
    });
    return ul;
}

// Hors saison : le sens de ces jours, puis les règles de chaque temps, qui s'ajoutent les unes aux autres.
function bhmAhead(body) {
    feastAhead(body, { period: 'troissemaines', intro: t('bhm.intro'), screen: 'screen-troissemaines' });
    const phases = PeriodsCore.view('troissemaines', { rite: typeof riteFull === 'function' ? riteFull() : 'sefarade' }).phases, seen = [];
    phases.forEach(ph => {
        const added = bhmRules(ph.id).filter(r => seen.indexOf(r.id + ':' + r.st) < 0);
        added.forEach(r => seen.push(r.id + ':' + r.st));
        const box = pourimEl('div', 'fast-times chavouot-rite');
        box.appendChild(pourimEl('p', 'pessah-times-title', ph.fr));
        box.appendChild(added.length ? bhmRuleList(added) : pourimEl('p', '', t('bhm.now_none')));
        body.appendChild(box);
    });
    ['bhm.chehehiyanou', 'bhm.weddings', 'bhm.note'].forEach(key => body.appendChild(linkedEl('p', 'han-note', t(key), 'screen-troissemaines')));
}

function bhmRender() {
    const body = document.getElementById('troissemaines-body');
    body.textContent = '';
    const s = bhmToday();
    if (!s) {
        bhmAhead(body);
        return;
    }
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    const note = (key, params, cls) => body.appendChild(linkedEl('p', 'han-note' + (cls ? ' ' + cls : ''), t(key, params), 'screen-troissemaines'));
    body.appendChild(pourimEl('p', 'fast-phase', t(s.nine ? 'bhm.label_nine' : 'bhm.label', { n: s.day })));
    body.appendChild(bhmRing(s, false));
    note('bhm.intro');
    if (s.nine) note('bhm.nine');

    // Ce qui est interdit en ce moment, puis ce qui s'ajoute à la sous-période suivante.
    const now = bhmRules(s.phase);
    const box = pourimEl('div', 'fast-times chavouot-rite');
    box.appendChild(pourimEl('p', 'pessah-times-title', t('bhm.now_title')));
    if (now.length) box.appendChild(bhmRuleList(now));
    else box.appendChild(pourimEl('p', '', t('bhm.now_none')));
    if (s.shabbat && s.nine) box.appendChild(pourimEl('p', '', t('bhm.shabbat_nine')));
    body.appendChild(box);
    const next = s.phase === 'p1' ? ['p2', s.av1] : s.phase === 'p2' ? ['p3', s.weekStart] : null;
    if (next && next[1] <= s.av9) {
        const ids = now.map(r => r.id + ':' + r.st);
        const added = bhmRules(next[0]).filter(r => ids.indexOf(r.id + ':' + r.st) < 0);
        if (added.length) {
            const nbox = pourimEl('div', 'fast-times chavouot-rite');
            nbox.appendChild(pourimEl('p', 'pessah-times-title', t('bhm.next_title', { date: bhmDate(next[1]) })));
            nbox.appendChild(bhmRuleList(added));
            body.appendChild(nbox);
        }
    }

    // Le Chabbat qui vient et sa haftara.
    if (s.haftara) note(s.shabbat ? 'bhm.shabbat_today' : 'bhm.shabbat_next', { date: bhmDate(s.nextShabbat), haftara: t('bhm.haftara_' + s.haftara) });
    if (s.fast !== s.av9 && s.today >= s.weekStart) note('bhm.fast_moved', {}, 'han-warn');
    note('bhm.chehehiyanou');
    note('bhm.weddings');
    const rbox = pourimEl('div', 'fast-times chavouot-rite');
    rbox.appendChild(pourimEl('p', '', t('bhm.rite_' + rite)));
    body.appendChild(rbox);
    note('bhm.note');
}
