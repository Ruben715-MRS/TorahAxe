// =========================================================================
// === JEÛNES : LA CARTE DE L'ACCUEIL ET L'ÉCRAN DU JEÛNE ===
// =========================================================================
// La veille et le jour d'un jeûne (Guédalia, 10 Tévet, Esther, 17 Tamouz, 9 Av), la carte de droite de l'accueil devient la carte du jeûne
// (le 17 Tamouz, l'écran ajoute les cinq malheurs, la prière du jour et l'entrée dans les Trois Semaines) :
// une jauge du début à la fin du jeûne. Elle ouvre l'écran du jeûne : la jauge, les horaires, pourquoi l'on jeûne,
// et une barre fixe « Lois et coutumes » | « Minha du jour » (le Siddour adapte déjà Minha au jeûne : 'Anénou…).
// La phase et les horaires viennent de js/fastCore.js.

let fastReturn = 'screen-main';
let fastTimer = null;

function fastEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

// Le jeûne d'aujourd'hui ou de demain au lieu réglé : { …FastCore.state, tz } ou null.
function fastToday() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const opts = typeof zmStoredOpts === 'function' ? zmStoredOpts() : {};
        const zmanimOf = f => {
            if (!place) return null;
            const g = CalendarYearCore.fixedToGregorian(f);
            const z = ZmanimCore.zmanim(place, g.year, g.month, g.day, opts);
            return { alot: ZmanimCore.rounded(z, 'alot'), shkia: ZmanimCore.rounded(z, 'shkia'), fastEnd: ZmanimCore.rounded(z, 'fastEnd'), fastEndAv: ZmanimCore.rounded(z, 'fastEndAv'), candles: ZmanimCore.rounded(z, 'candles'), havdalah: ZmanimCore.rounded(z, 'havdalah') };
        };
        const s = FastCore.state({ fixed: fixed, israel: israel, now: now, zmanimOf: zmanimOf });
        return s ? Object.assign(s, { tz: place ? place.tz : null, now: now, today: fixed }) : null;
    } catch (e) { return null; }
}

function fastTime(s, ms) { return ms === null || !s.tz ? '—' : ZmanimCore.formatTime(ms, s.tz, uiLocale()); }

// « 2 h 14 », « 45 min ».
function fastDuration(ms) {
    const m = Math.max(0, Math.ceil(ms / 60000));
    const h = Math.floor(m / 60);
    return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
}

// Le petit titre de la carte : « Jeûne · demain », « Jeûne · ce soir » (9 Av), « Jeûne · fin 17:12 »…
function fastLabel(s) {
    if (s.phase === 'eve') return t(s.eveStart ? 'fast.label_tonight' : 'fast.label_tomorrow');
    if (s.phase === 'before') return t('fast.label_today');
    if (s.phase === 'after') return t('fast.label_over');
    if (s.end === null) return t('fast.label_now');
    return t(s.fixed > s.today ? 'fast.label_end_tomorrow' : 'fast.label_end', { time: fastTime(s, s.end) });   // le 9 Av, commencé la veille au soir
}

// Ce qu'on lit au centre de la jauge : [grand, petit].
function fastCenter(s) {
    if (s.phase === 'after') return [t('fast.center_over'), ''];
    if (s.start === null) return ['—', ''];
    if (s.phase === 'during') return [fastDuration(s.end - s.now), t('fast.center_left')];
    return [fastTime(s, s.start), t('fast.center_start')];
}

// La jauge circulaire : un anneau qui se remplit du début à la fin du jeûne.
function fastRing(s, forCard) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k]));
        if (parent) parent.appendChild(e);
        return e;
    };
    const wrap = fastEl(forCard ? 'span' : 'div', 'fast-ring');
    const svg = el('svg', { viewBox: '0 0 120 120' }, wrap);
    svg.setAttribute('aria-hidden', 'true');
    const r = 50, len = 2 * Math.PI * r;
    el('circle', { cx: 60, cy: 60, r: r, fill: 'none', class: 'fast-ring-track', 'stroke-width': 9 }, svg);
    const p = Math.min(1, Math.max(0, s.progress || 0));
    if (p > 0) el('circle', { cx: 60, cy: 60, r: r, fill: 'none', class: 'fast-ring-fill', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': (len * p) + ' ' + len, transform: 'rotate(-90 60 60)' }, svg);
    const [big, small] = fastCenter(s);
    const center = fastEl('span', 'fast-ring-center');
    center.appendChild(fastEl('b', '', big));
    if (small) center.appendChild(fastEl('small', '', small));
    wrap.appendChild(center);
    return wrap;
}

// Les deux boutons de l'heure de fin des jeûnes mineurs (le même réglage que Fin des jeûnes mineurs des Zmanim).
function fastEndChoice() {
    const current = zmStoredOpts().fastEnd === 'gueonim' ? 'gueonim' : 'stars';
    const seg = fastEl('div', 'zm-seg fast-end-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('fast.end_choice'));
    ['gueonim', 'stars'].forEach(id => {
        const b = fastEl('button', 'zm-seg-btn' + (id === current ? ' is-on' : ''), t('fast.end_' + id));
        b.type = 'button';
        b.setAttribute('aria-pressed', id === current ? 'true' : 'false');
        b.onclick = () => { zmSetStoredOpt('fastEnd', id); fastRender(); };
        seg.appendChild(b);
    });
    return seg;
}

function openFast(fromScreen) {
    fastReturn = fromScreen || 'screen-main';
    showScreen('screen-fast', 'forward');
    fastRender();
    clearInterval(fastTimer);
    fastTimer = setInterval(() => {
        const screen = document.getElementById('screen-fast');
        if (!screen || screen.classList.contains('hidden')) { clearInterval(fastTimer); fastTimer = null; return; }
        fastRender();
    }, 30000);
}

function fastBack() {
    clearInterval(fastTimer);
    fastTimer = null;
    gamesBackTo(fastReturn);
}

let fastShown = null;   // le jeûne affiché, pour la barre du bas

// Les lois et coutumes : la fiche de « Périodes et usages » du jeûne (le retour ramène ici).
const FAST_PERIOD = { kippour: 'kippour', tichabav: 'tichabav' };
function fastOpenLaws() {
    if (typeof openPeriod !== 'function') return;
    openPeriod((fastShown && FAST_PERIOD[fastShown.id]) || 'jeunes', 'screen-fast');
}
function fastOpenSiddur() { openSiddurPrayer('minha'); }
// Eikha (les Lamentations), dans le Tanakh, en hébreu.
function fastOpenEikha() {
    toolReturns.tanakh = 'screen-fast';
    tanakhOpenAt('lamentations', 0, 'he');
}

// Le 9 Av : l'office du moment, avec les Kinot séfarades (data/siddur/tichabav-*.json, scripts/build_tichabav_kinot.py).
//  la veille au soir et la nuit : Arvit et Kinot ; de l'aube à midi (hatsot, jusqu'où l'on dit les Kinot) : Chaharit et Kinot ; ensuite : Minha.
function kinotOfficeNow(s) {
    if (s.fixed > s.today) return 'arvit';
    try {
        const place = sdReadPlace();
        if (place) {
            const g = CalendarYearCore.fixedToGregorian(s.fixed);
            const z = ZmanimCore.zmanim(place, g.year, g.month, g.day, typeof zmStoredOpts === 'function' ? zmStoredOpts() : {});
            if (z.alot !== null && s.now < z.alot) return 'arvit';
            if (z.chatzot !== null && s.now < z.chatzot) return 'chacharit';
            if (z.chatzot !== null) return 'minha';
        }
    } catch (e) { /* sans lieu : l'heure de l'appareil */ }
    const h = new Date(s.now).getHours();
    return h < 4 ? 'arvit' : h < 13 ? 'chacharit' : 'minha';
}
function kinotOpen(office) { openSiddurPrayer('tichabav-' + office); }

// La barre fixe du bas, selon le jeûne :
//  jeûnes mineurs : Lois et coutumes | Minha du jeûne ;
//  9 Av : Lois et coutumes | Eikha | l'office du moment avec les Kinot ;
//  Yom Kippour : Lois et coutumes (le Ma'hzor n'est pas encore dans l'application).
function fastBar(s) {
    const bar = document.getElementById('fast-bar');
    bar.textContent = '';
    const add = (label, run) => {
        const b = fastEl('button', '', label);
        b.type = 'button';
        b.onclick = run;
        bar.appendChild(b);
    };
    add(t('fast.bar_laws'), fastOpenLaws);
    if (!s) return;
    if (s.id === 'tichabav') {
        add(t('fast.bar_eikha'), fastOpenEikha);
        const office = kinotOfficeNow(s);
        add(t('fast.bar_office_' + office), () => kinotOpen(office));
    } else if (s.id !== 'kippour') {
        add(t('fast.bar_siddur'), fastOpenSiddur);
    }
}

function fastRender() {
    const body = document.getElementById('fast-body');
    const title = document.getElementById('fast-title');
    body.textContent = '';
    const s = fastToday();
    fastShown = s;
    document.getElementById('screen-fast').classList.toggle('is-tichabav', !!(s && s.id === 'tichabav'));
    fastBar(s);
    if (!s) {
        title.textContent = t('fast.title');
        feastAhead(body, { period: 'jeunes', screen: 'screen-fast' });
        return;
    }
    title.textContent = t('tools.hcal_f_' + s.id + '_name');
    body.appendChild(fastEl('p', 'fast-phase', fastLabel(s)));
    body.appendChild(fastRing(s, false));

    if (s.start !== null) {
        const times = fastEl('div', 'fast-times');
        const row = (label, value) => {
            const r = fastEl('div', 'fast-time');
            r.append(fastEl('span', '', label), fastEl('b', '', value));
            times.appendChild(r);
        };
        row(t(s.id === 'kippour' ? 'fast.start_candles' : s.eveStart ? 'fast.start_eve' : 'fast.start_dawn'), fastTime(s, s.start));
        row(t(s.id === 'kippour' ? 'fast.end_kippour' : 'fast.end'), fastTime(s, s.end));
        body.appendChild(times);
        // Jeûnes mineurs seulement : l'heure de fin (nuit des Guéonim ou sortie des étoiles). Yom Kippour et le 9 Av ont leur propre règle.
        if (s.id !== 'kippour' && s.id !== 'tichabav' && typeof zmSetStoredOpt === 'function') body.appendChild(fastEndChoice());
        body.appendChild(fastEl('p', 'han-note', t('fast.times_note')));
    } else {
        body.appendChild(fastEl('p', 'han-note', t('fast.no_place')));
    }

    body.appendChild(fastEl('h3', 'han-h', t('fast.why')));
    // Comme l'étude du 'Hafets 'Haïm : « En bref » (l'essentiel), puis, pour les jeûnes qui en ont un, le développement.
    const brief = fastEl('p', 'han-fr fast-brief');
    brief.append(fastEl('strong', '', t('fast.brief') + ' '));
    appendLinkedText(brief, t('tools.hcal_f_' + s.id + '_what'), 'screen-fast');
    body.appendChild(brief);
    fastMore(body, s.id);
    body.appendChild(sourceLine('p', 'han-note', 'tools.hcal_source', t('tools.hcal_f_' + s.id + '_src'), 'screen-fast'));
    if (s.id === 'tamouz17') fastTamouzExtra(body);
}

// Le développement d'un jeûne, sous « En bref » : des parties (titre, introduction facultative, puis des points « titre en gras. texte »).
// Les clés de ui/fr.json sont listées ici : un jeûne sans entrée n'a que son « En bref ».
// Une partie : { p: préfixe des clés, n: nombre de points, intro: vrai s'il y a une phrase d'introduction } ; clés « <p>_title », « <p>_intro », « <p>_<n>_lead », « <p>_<n> ».
const fastPart = (id, k, n, intro) => ({ p: 'fast.more_' + id + '_' + k, n: n, intro: !!intro });
const FAST_FOUR = { p: 'fast.more_four', n: 1, intro: true };   // commun aux quatre jeûnes de Zacharie (8:19)
const FAST_MORE = {
    guedalia: [fastPart('guedalia', 'story', 3), fastPart('guedalia', 'why', 2), FAST_FOUR],
    tevet10: [fastPart('tevet10', 'tri', 3, true), fastPart('tevet10', 'other', 1), FAST_FOUR],
    esther: [fastPart('esther', 'two', 2), fastPart('esther', 'custom', 3)],
    tamouz17: [fastPart('tamouz17', 'breach', 2), fastPart('tamouz17', 'straits', 1), FAST_FOUR],
    tichabav: [fastPart('tichabav', 'five', 5), fastPart('tichabav', 'later', 1), fastPart('tichabav', 'fire', 2), FAST_FOUR],
    kippour: [fastPart('kippour', 'pardon', 2), fastPart('kippour', 'day', 3)]
};
function fastMore(body, id) {
    (FAST_MORE[id] || []).forEach(part => {
        body.appendChild(fastEl('h4', 'fast-more-h', t(part.p + '_title')));
        if (part.intro) body.appendChild(linkedEl('p', 'han-fr', t(part.p + '_intro'), 'screen-fast'));
        const ul = fastEl('ul', 'fast-more');
        for (let i = 1; i <= part.n; i++) {
            const li = fastEl('li', '');
            li.appendChild(fastEl('strong', '', t(part.p + '_' + i + '_lead') + ' '));
            appendLinkedText(li, t(part.p + '_' + i), 'screen-fast');
            ul.appendChild(li);
        }
        body.appendChild(ul);
    });
}

// Le 17 Tamouz : les cinq malheurs (Michna Taanit 4:6), ce qui change dans la prière selon le rite, qui jeûne, et l'entrée dans les Trois Semaines.
function fastTamouzExtra(body) {
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    body.appendChild(fastEl('h3', 'han-h', t('fast.tamouz_five_title')));
    const ol = fastEl('ol', 'fast-five');
    for (let i = 1; i <= 5; i++) ol.appendChild(linkedEl('li', '', t('fast.tamouz_five_' + i), 'screen-fast'));
    body.appendChild(ol);
    body.appendChild(sourceLine('p', 'han-note', 'tools.hcal_source', t('fast.tamouz_five_src'), 'screen-fast'));
    const box = fastEl('div', 'fast-times chavouot-rite');
    box.appendChild(fastEl('p', 'pessah-times-title', t('fast.minor_prayer_title')));
    box.appendChild(linkedEl('p', '', t('fast.minor_prayer'), 'screen-fast'));
    box.appendChild(linkedEl('p', '', t(rite === 'sefarade' ? 'fast.minor_prayer_sefarade' : 'fast.minor_prayer_ashkenaze'), 'screen-fast'));
    body.appendChild(box);
    body.appendChild(fastEl('p', 'han-note', t('fast.minor_who')));
    body.appendChild(fastEl('p', 'han-note', t('fast.tamouz_weeks')));
    const b = fastEl('button', 'chavouot-link bhm-link', t('fast.open_weeks'));
    b.type = 'button';
    b.onclick = () => { if (typeof openPeriod === 'function') openPeriod('troissemaines', 'screen-fast'); };
    body.appendChild(b);
}
