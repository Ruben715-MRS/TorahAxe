// =========================================================================
// === HANOUKA : LE SOIR (écran) ===
// =========================================================================
// Ouvert en touchant la notification du rappel de Hanouka (js/notifications.js, route « hanouka »).
// Montre le nombre de bougies du soir, l'ordre de l'allumage, les bénédictions (data/siddur/hanouka-allumage.json) et les chants (Maoz Tsour,
// data/siddur/hanouka-maoz-tsour.json), avec leur traduction (data/siddur/fr/). Le texte complet reste dans le Siddour.

let hanoukaReturn = 'screen-main';
let hanoukaState = { night: 0, friday: false };

// Les bougies de ce soir quand on ouvre l'écran sans notification (ou depuis la carte de l'accueil) : 0 hors de Hanouka.
// Le soir de Hanouka se compte sur le jour CIVIL du lieu (comme les rappels) : après la sortie des étoiles, on est toujours au soir qu'on allume, pas au suivant.
function hanoukaTonight() {
    try {
        const place = typeof sdReadPlace === 'function' ? sdReadPlace() : null;
        const now = Clock.now();
        const d = place ? ZmanimCore.civilDateOf(place.tz, now) : { year: new Date(now).getFullYear(), month: new Date(now).getMonth() + 1, day: new Date(now).getDate() };
        const fixed = CalendarYearCore.gregorianToFixed(d.year, d.month, d.day);
        const israel = typeof profileIsrael === 'function' ? profileIsrael(place) : false;
        const part = DayNotesCore.notesOf(fixed, israel).parts.filter(p => p.type === 'hanouka' && !p.last)[0];
        return part ? { night: part.candles, friday: part.weekday === 5 } : { night: 0, friday: false };
    } catch (e) { return { night: 0, friday: false }; }
}

function openHanouka(fromScreen, opts) {
    hanoukaReturn = fromScreen || 'screen-main';
    const o = opts || {};
    const today = Number.isInteger(o.night) && o.night >= 1 && o.night <= 8 ? { night: o.night, friday: !!o.friday } : hanoukaTonight();
    hanoukaState = today;
    showScreen('screen-hanouka', 'forward');
    hanoukaRender();
}

function hanoukaBack() { gamesBackTo(hanoukaReturn); }

function hanoukaEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

function hanoukaPlain(html) {
    const d = document.createElement('div');
    d.innerHTML = html;
    return d.textContent.replace(/\s+/g, ' ').trim();
}

// Un bloc « hébreu, phonétique, français » : la phonétique (TranslitCore) et la traduction se masquent avec les deux boutons du haut (hanoukaApplyView).
function hanoukaVerse(parent, he, fr, cls) {
    const box = hanoukaEl('div', 'han-verse' + (cls ? ' ' + cls : ''));
    if (he) { const h = hanoukaEl('p', 'han-he', he); h.lang = 'he'; h.dir = 'rtl'; box.appendChild(h); }
    if (he && typeof TranslitCore !== 'undefined') { const tr = hanoukaEl('p', 'han-tr', TranslitCore.transliterate(he, UI_LANG)); tr.lang = UI_LANG; box.appendChild(tr); }
    if (fr) box.appendChild(hanoukaEl('p', 'han-fr', fr));
    parent.appendChild(box);
}

// Le chandelier entier (9 branches) en SVG : de gauche à droite, les emplacements 8 à 5, le chamach (plus haut, au centre), puis 4 à 1.
// La 1re bougie se place tout à droite, chaque soir on ajoute une bougie à gauche de la précédente. Les emplacements pas encore concernés restent vides (pointillés, sans numéro).
// Les numéros sous les bougies = l'ordre d'allumage, selon le rite (riteFull) : ashkénaze/'Habad, le chamach d'abord ; séfarade, le chamach en dernier.
function hanoukaMenorah(night, forCard = false, rite = 'ashkenaze') {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
        if (parent) parent.appendChild(e);
        return e;
    };
    const wrap = hanoukaEl(forCard ? 'span' : 'div', 'han-menorah');
    const svg = el('svg', { viewBox: forCard ? '0 30 360 193' : '0 0 360 230' }, wrap);
    if (forCard) {
        svg.setAttribute('aria-hidden', 'true');
    } else {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', t('hanouka.menorah_label', { n: night }));
    }
    const X = i => 26 + i * 38.5;            // 9 positions, la 5e (i = 4) est le chamach
    const cupY = 138, shamashY = 112, baseY = 214;
    const metal = 'var(--han-menorah-metal, #b8860b)';
    const gold = el('g', { fill: 'none', stroke: metal, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    for (let i = 0; i < 9; i++) {                                   // les bras : de chaque coupelle vers la tige centrale
        if (i === 4) continue;
        const x = X(i);
        el('path', { d: 'M' + x + ',' + (cupY + 4) + ' V' + (cupY + 30) + ' C' + x + ',' + (cupY + 66) + ' ' + X(4) + ',' + (cupY + 44) + ' ' + X(4) + ',' + (cupY + 68) }, gold);
    }
    el('path', { d: 'M' + X(4) + ',' + (shamashY + 4) + ' V' + (baseY - 10) }, gold);          // la tige
    el('path', { d: 'M' + (X(4) - 34) + ',' + baseY + ' Q' + X(4) + ',' + (baseY - 26) + ' ' + (X(4) + 34) + ',' + baseY + ' Z', fill: metal }, gold);   // le pied
    for (let i = 0; i < 9; i++) {
        const x = X(i), isShamash = i === 4;
        const slot = i < 4 ? 8 - i : 9 - i;                           // 8, 7, 6, 5, (chamach), 4, 3, 2, 1
        const y = isShamash ? shamashY : cupY;
        const h = isShamash ? 54 : 46;
        const lit = night > 0 && (isShamash || slot <= night);
        el('path', { d: 'M' + (x - 9) + ',' + y + ' h18 l-3,9 h-12 z', fill: metal }, svg);                   // la coupelle
        if (lit) {
            el('rect', { x: x - 4, y: y - h, width: 8, height: h, rx: 1.5, fill: '#cfe6ff', stroke: '#7aa7d6', 'stroke-width': 1 }, svg);
            const flame = el('g', { class: 'han-flame' }, svg);
            el('path', { d: 'M' + x + ',' + (y - h - 20) + ' C' + (x + 9) + ',' + (y - h - 9) + ' ' + (x + 6) + ',' + (y - h - 1) + ' ' + x + ',' + (y - h - 1) + ' C' + (x - 6) + ',' + (y - h - 1) + ' ' + (x - 9) + ',' + (y - h - 9) + ' ' + x + ',' + (y - h - 20) + ' Z', fill: '#ff9d1c' }, flame);
            el('ellipse', { cx: x, cy: y - h - 8, rx: 2.6, ry: 5, fill: '#ffe27a' }, flame);
        } else {
            el('rect', { x: x - 4, y: y - h, width: 8, height: h, rx: 1.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: .3 }, svg);
        }
        if (lit && !forCard) {                                          // le numéro d'ordre d'allumage : seulement sur les bougies allumées
            // Ashkénaze et 'Habad : chamach = 1, puis la plus récente (à gauche) = 2, … la 1re bougie (tout à droite) = night + 1.
            // Séfarade : la plus récente = 1, … la 1re bougie = night, et le chamach en dernier = night + 1.
            const sefarade = rite === 'sefarade';
            const order = isShamash ? (sefarade ? night + 1 : 1) : night - slot + (sefarade ? 1 : 2);
            const n = el('text', isShamash
                ? { x: x + 12, y: shamashY + 26, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor', opacity: 0.9 }
                : { x: x + (i < 4 ? -11 : 11), y: cupY + 26, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'currentColor', opacity: 0.9 }, svg);
            n.textContent = String(order);
        }
    }
    return wrap;
}

// L'heure du soir, d'après le lieu et l'opinion des Zmanim réglés : { kind, time } ou null (lieu non réglé).
//  'friday' : la limite, les bougies de Chabbat ; 'motsei' : la sortie de Chabbat ; 'night' : la sortie des étoiles (un début, pas une limite).
function hanoukaTimeInfo(friday) {
    try {
        const place = sdReadPlace();
        if (!place) return null;
        const now = Clock.now();
        const d = ZmanimCore.civilDateOf(place.tz, now);
        const weekday = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
        const z = ZmanimCore.zmanim(place, d.year, d.month, d.day, typeof zmStoredOpts === 'function' ? zmStoredOpts() : {});
        const isFriday = !!friday && weekday === 5;
        const ms = ZmanimCore.rounded(z, isFriday ? 'candles' : 'tzeit');
        if (ms === null || ms === undefined) return null;
        return { kind: isFriday ? 'friday' : weekday === 6 ? 'motsei' : 'night', time: ZmanimCore.formatTime(ms, place.tz, uiLocale()) };
    } catch (e) { return null; }
}

// La barre fixe en bas de l'écran : les lois et coutumes (la page « période » de Hanouka, js/app/periods.js ; le retour ramène ici)
// et le texte complet dans le Siddour. Toujours à portée de main, sans défiler jusqu'au bout des chants.
// Les deux boutons « Phonétique » et « Traduction » : enfoncés (couleur pleine) = affichés. Le choix est gardé d'une visite à l'autre.
const HAN_VIEW_KEY = 'hanoukaView';
function hanoukaView() {
    try { const v = JSON.parse(localStorage.getItem(HAN_VIEW_KEY) || 'null'); if (v && typeof v === 'object') return { tr: v.tr !== false, fr: v.fr !== false }; } catch (e) { /* valeurs par défaut */ }
    return { tr: true, fr: true };
}
function hanoukaApplyView() {
    const v = hanoukaView(), body = document.getElementById('hanouka-body');
    if (!body) return;
    body.classList.toggle('han-hide-tr', !v.tr);
    body.classList.toggle('han-hide-fr', !v.fr);
    body.querySelectorAll('.han-toggle').forEach(b => { b.setAttribute('aria-pressed', v[b.dataset.key] ? 'true' : 'false'); });
}
function hanoukaToggle(key) {
    const v = hanoukaView();
    v[key] = !v[key];
    try { localStorage.setItem(HAN_VIEW_KEY, JSON.stringify(v)); } catch (e) { /* tant pis : le choix vaut pour cette visite */ }
    hanoukaApplyView();
}
function hanoukaToggles() {
    const bar = hanoukaEl('div', 'han-toggles');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('hanouka.view_label'));
    [['tr', 'hanouka.view_tr'], ['fr', 'hanouka.view_fr']].forEach(([key, label]) => {
        const b = hanoukaEl('button', 'han-toggle', t(label));
        b.type = 'button';
        b.dataset.key = key;
        b.onclick = () => hanoukaToggle(key);
        bar.appendChild(b);
    });
    return bar;
}

function hanoukaOpenLaws() { if (typeof openPeriod === 'function') openPeriod('hanouka', 'screen-hanouka'); }
// Rite séfarade : un 3e onglet, « Yochev Besséter » (Vihi Noam + Psaume 91, sept fois après l'allumage : minhag rapporté par le Ben Ish 'Haï et le Kaf haHa'haïm).
function hanoukaOpenSiddur() {
    const sefarade = (typeof riteFull === 'function' ? riteFull() : 'sefarade') === 'sefarade';
    openSiddurSections(sefarade ? ['hanouka-allumage', 'hanouka-maoz-tsour', 'hanouka-yoshev-besseter'] : ['hanouka-allumage', 'hanouka-maoz-tsour'], t(sefarade ? 'hanouka.siddur_title_sefarade' : 'hanouka.siddur_title'));
}

function hanoukaRender() {
    const body = document.getElementById('hanouka-body');
    body.textContent = '';
    const { night, friday } = hanoukaState;
    // Hors saison (`night` nul) : ce qu'est la fête, le chandelier du huitième soir, et tous les textes.
    if (!night) feastAhead(body, { feast: 'hanouka', period: 'hanouka', screen: 'screen-hanouka' });
    else body.appendChild(hanoukaEl('div', 'han-night', t('hanouka.night', { n: night })));
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    body.appendChild(hanoukaMenorah(night || 8, false, rite));
    if (night) body.appendChild(hanoukaEl('p', 'han-count', t(night === 1 ? 'hanouka.count_1' : 'hanouka.count_n', { n: night })));
    const info = night ? hanoukaTimeInfo(friday) : null;
    if (info) body.appendChild(hanoukaEl('p', info.kind === 'friday' ? 'han-deadline' : 'han-time', t('hanouka.time_' + info.kind, { time: info.time })));
    body.appendChild(hanoukaEl('p', 'han-note', t(rite === 'sefarade' ? 'hanouka.how_sefarade' : 'hanouka.how_ashkenaze')));
    if (friday) body.appendChild(hanoukaEl('p', 'han-note han-warn', t('hanouka.friday')));
    else if (night && Clock.date().getDay() === 6) body.appendChild(hanoukaEl('p', 'han-note han-warn', t('hanouka.motsei')));

    body.appendChild(hanoukaToggles());
    const text = hanoukaEl('div', 'han-text');
    body.appendChild(text);
    hanoukaApplyView();

    // L'index du Siddour d'abord : lui seul dit quelles sections les rites ashkénaze et 'Habad reprennent du siddour séfarade.
    sdApplyRite();   // le rite a pu changer depuis la dernière lecture de l'index
    sdLoadIndex().then(() => Promise.all([sdLoadSection('hanouka-allumage'), sdLoadFr('hanouka-allumage'), sdLoadSection('hanouka-maoz-tsour'), sdLoadFr('hanouka-maoz-tsour')])).then(([all, allFr, maoz, maozFr]) => {
        if (hanoukaState.night !== night) return;
        text.textContent = '';
        const fr = (tr, i) => (tr && tr[i] ? tr[i][1] : '');
        const he = (sec, i) => hanoukaPlain(sec.segments[i] || '');
        // Le fichier ashkénaze est découpé autrement (chaque bénédiction en deux lignes, pas de Psaume 30) : [hébreu, français] des lignes réunies.
        const ashkenaz = sdBaseOf('hanouka-allumage') === SD_DATA_RITES.ashkenaze;
        const lines = (...n) => hanoukaVerse(text, n.map(i => he(all, i)).join(' '), n.map(i => fr(allFr, i)).filter(Boolean).join(' '));
        const note = key => text.appendChild(hanoukaEl('p', 'han-note', t(key)));
        text.appendChild(hanoukaEl('h3', 'han-h', t('hanouka.blessings')));
        if (ashkenaz) { lines(3, 4); lines(5, 6); } else { lines(3); lines(4); }        // lehadlik ner Hanouka, puis chéassa nissim
        if (night < 2) {   // le premier soir ; et hors saison, où l'on montre tout
            note('hanouka.first_night');
            if (ashkenaz) lines(8, 9); else lines(6);                                   // Chéhé'héyanou
        }
        note('hanouka.after_lighting');
        lines(ashkenaz ? 11 : 8);                                                       // Hanérot halalou
        if (!ashkenaz) { note('hanouka.mizmor_title'); lines(9); }                      // Mizmor chir 'Hanoukat haBayit (Psaume 30)
        text.appendChild(hanoukaEl('h3', 'han-h', t('hanouka.songs')));
        text.appendChild(hanoukaEl('p', 'han-note', t('hanouka.maoz_title')));
        for (let i = 1; i <= 6; i++) hanoukaVerse(text, he(maoz, i), fr(maozFr, i));
    }).catch(() => { text.textContent = ''; text.appendChild(hanoukaEl('p', 'han-note', t('hanouka.load_error'))); });
}
