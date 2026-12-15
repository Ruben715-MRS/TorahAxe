// =========================================================================
// === LES CYCLES D'ÉTUDE COMMUNS : « Siyoumim à venir dans le monde » (écran « Ma progression », onglet Siyoumim) ===
// =========================================================================
// Les cycles (Rambam, Téhilim, Houmach, Tanya, Daf Yomi, Michna Yomit) sont les mêmes pour tout le monde : le calcul est dans js/cyclesCore.js (pur, testé),
// sans rien de l'utilisateur. Ici : l'affichage, du siyoum le plus proche au plus lointain. Ce n'est pas le suivi personnel (js/app/plans.js, js/app/siyoum.js).
// Le jour et le calendrier (Israël ou diaspora) sont ceux de l'accueil. Tout passe par textContent.

// « 7 janvier 2027 · 28 Tévet ».
function cyclesDate(fixed) {
    const g = CalendarYearCore.fixedToGregorian(fixed);
    return g.day + (g.day === 1 ? 'er' : '') + ' ' + PLAN_MONTHS[g.month - 1] + ' ' + g.year + ' · ' + siyoumHebrewDate(fixed, false);
}

// La ligne sous le nom : ce qui se termine, et quand.
function cyclesEndText(s) {
    const date = cyclesDate(s.end);
    if (s.id === 'tehilim') return t('cycles.end_month', { date: date });
    if (s.id === 'houmach') {
        let text = t('cycles.end_houmach', { date: date });
        if (s.extra && s.extra.left > 0) text += ' · ' + t(s.extra.left === 1 ? 'cycles.left_one' : 'cycles.left_many', { n: s.extra.left });
        return text;
    }
    if (s.id === 'tanya') return t('cycles.end_year', { date: date });
    return t('cycles.end_cycle', { n: s.cycle, date: date });
}

function cyclesRow(s, first, fixed, israel) {
    const name = t('cycles.' + s.id);
    // Comme la reliure et la carte « par livre » : un bouton qui ouvre le livre, quand il y a quelque chose à ouvrir.
    const open = cyclesOpener(s, fixed, israel);
    const row = pEl(open ? 'button' : 'div', 'progress-card progress-next cycle-row' + (first ? ' is-first' : ''));
    if (open) { row.type = 'button'; row.onclick = open; }
    row.dataset.cycle = s.id;
    row.appendChild(pEl('span', 'cycle-chip'));
    const text = pEl('span', 'cycle-text');
    const head = pEl('span', 'progress-next-head');
    head.appendChild(pEl('strong', '', name));
    const he = pEl('span', 'he', t('cycles.' + s.id + '_he'));
    he.lang = 'he'; he.dir = 'rtl';
    head.appendChild(he);
    text.appendChild(head);
    text.appendChild(cyclesTodayNode(s, fixed, 'cycle-today-line'));
    text.appendChild(pEl('span', 'tool-small', cyclesEndText(s)));
    const bar = pEl('span', 'lexgame-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(s.pct));
    bar.setAttribute('aria-label', t('cycles.aria', { name: name, pct: s.pct }));
    const fill = document.createElement('i');
    fill.style.width = s.pct + '%';
    bar.appendChild(fill);
    text.appendChild(bar);
    row.appendChild(text);
    const count = pEl('span', 'cycle-count');
    if (s.daysLeft === 0) count.appendChild(pEl('strong', 'cycle-today', t('cycles.days_today')));
    else {
        count.appendChild(pEl('strong', '', String(s.daysLeft)));
        count.appendChild(pEl('span', 'tool-small', t(s.daysLeft === 1 ? 'cycles.days_one' : 'cycles.days_many')));
    }
    row.appendChild(count);
    return row;
}

// L'étagère « Mes livres » : une reliure par cycle, qui se remplit du bas vers le haut selon l'avancement du cycle. Par défaut l'ordre est fixe (celui de la Bibliothèque),
// pour que chaque livre garde sa place d'un jour à l'autre ; un réglage met le prochain siyoum en premier.
// La hauteur d'une reliure suit le volume du texte (CyclesCore.heightFraction : mots de nos données, échelle logarithmique) : de CYCLES_SPINE_MIN à CYCLES_SPINE_MAX pixels.
const CYCLES_SPINE_MIN = 120, CYCLES_SPINE_MAX = 210;
const CYCLES_ORDER_KEY = 'torahaxe_cycles_order_v1';

// L'ordre des livres (étagère et cartes « par livre ») : 'library' (fixe, celui de la Bibliothèque) ou 'siyoum' (le prochain siyoum d'abord). Un réglage d'affichage, gardé sur l'appareil.
function cyclesOrder() {
    try { return localStorage.getItem(CYCLES_ORDER_KEY) === 'siyoum' ? 'siyoum' : 'library'; } catch (e) { return 'library'; }
}
function cyclesSetOrder(mode) {
    try { localStorage.setItem(CYCLES_ORDER_KEY, mode === 'siyoum' ? 'siyoum' : 'library'); } catch (e) { /* stockage refusé : l'ordre ne sera pas gardé */ }
}

// Le même réglage dans l'écran Réglages (appelé par js/app/settings.js) : les deux ordres, comme sur l'étagère.
function cyclesSettingsRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('cycles.setting_label');
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('cycles.setting_label'));
    const current = cyclesOrder();
    [['library', 'cycles.order_library'], ['siyoum', 'cycles.order_siyoum']].forEach(([id, key]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t(key);
        b.className = current === id ? 'active' : '';
        b.setAttribute('aria-pressed', current === id ? 'true' : 'false');
        b.onclick = () => { cyclesSetOrder(id); if (typeof apRender === 'function') apRender(); };
        seg.appendChild(b);
    });
    const note = document.createElement('p');
    note.className = 'modal-desc';
    note.textContent = t('cycles.setting_note');
    group.append(label, seg, note);
    body.appendChild(group);
}

function cyclesOrderControl(redraw) {
    const tabs = pEl('div', 'tool-tabs progress-tabs cycles-order');
    tabs.dataset.n = '2';
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('cycles.order_aria'));
    const current = cyclesOrder();
    [['library', 'cycles.order_library'], ['siyoum', 'cycles.order_siyoum']].forEach(([id, key]) => {
        const b = pEl('button', 'tool-tab', t(key));
        b.type = 'button';
        b.setAttribute('aria-pressed', current === id ? 'true' : 'false');
        b.onclick = () => { if (cyclesOrder() !== id) { cyclesSetOrder(id); redraw(); } };
        tabs.appendChild(b);
    });
    return tabs;
}

// --- L'étude du jour de chaque livre ---------------------------------------------------------------------------------------------------------------
// La montée du jour, comme sur l'accueil : dimanche = Richon … vendredi = Chichi ; le Chabbat, toute la paracha (0).
function cyclesAliyah(fixed) {
    const wd = HebrewCalendarCore.weekdayOf(fixed);
    return wd < 6 ? wd + 1 : 0;
}

// Le texte du jour d'un cycle : une chaîne, une promesse de chaîne (ce qui demande un fichier : la paracha, le Tanya), ou null.
function cyclesToday(s, fixed) {
    if (s.id === 'tehilim' && typeof zmTehilimText === 'function') {
        const range = zmTehilimText(HebrewCalendarCore.hebrewFromFixed(fixed));
        return range ? t('cycles.today_tehilim', { range: range }) : null;
    }
    if (s.id === 'mishna') { const m = MishnaYomiCore.forFixed(fixed); return m ? MishnaYomiCore.label(m) : null; }
    if (s.id === 'daf') { const d = ZmanimCore.dafYomi(fixed); return d ? d.masechet + ' ' + d.daf : null; }
    if (s.id === 'rambam1' || s.id === 'rambam3') return RambamYomiCore.label(RambamYomiCore.forFixed(fixed, s.id === 'rambam3' ? 3 : 1)) || null;
    if (s.id === 'houmach') {
        const p = s.extra && s.extra.parasha;
        if (!p || typeof torahReaderLoadParashot !== 'function') return null;
        return torahReaderLoadParashot().then(data => {
            const name = p.map(k => data.parashot[k].fr).join(' – ');
            const a = cyclesAliyah(fixed);
            return a ? name + ' · ' + t('cycles.aliyah_' + a) : name;
        });
    }
    if (s.id === 'tanya' && typeof sefLoadIndex === 'function' && typeof sefFetch === 'function') {
        return sefLoadIndex().then(() => sefFetch('tanya/daily')).then(daily => {
            const book = sefBook('tanya');
            const lesson = daily && book ? SefarimCore.tanyaLesson(daily, sefHebrewDate(fixed)) : null;
            if (!lesson) return null;
            const from = SefarimCore.rankOf(book, lesson.from);
            return sefRange(book, from, lesson.to ? SefarimCore.rankOf(book, lesson.to) : SefarimCore.total(book));
        });
    }
    return null;
}

// Un élément « Aujourd'hui : … » rempli tout de suite ou, quand il faut un fichier, à son arrivée ; il reste vide (et caché) sans texte. `done(text)` : ce qu'on fait du texte.
function cyclesTodayNode(s, fixed, className, done, plain) {
    const el = pEl('span', className);
    el.hidden = true;
    const show = text => {
        if (!text) return;
        el.textContent = plain ? text : t('cycles.today', { text: text });
        el.hidden = false;
        if (done) done(text);
    };
    let r = null;
    try { r = cyclesToday(s, fixed); } catch (e) { r = null; }
    if (r && typeof r.then === 'function') r.then(show).catch(() => {});
    else show(r);
    return el;
}

// Ce qu'ouvre une reliure : le livre du cycle, à l'endroit où l'on en est aujourd'hui quand c'est possible ; le retour ramène à cet écran. Null : rien à ouvrir.
function cyclesOpener(s, fixed, israel) {
    const back = 'screen-progress';
    if (s.id === 'tehilim' && typeof openTehilim === 'function') return () => openTehilim(back);
    if (s.id === 'tanya' && typeof sefOpenTanya === 'function') return () => sefOpenTanya(back);
    if ((s.id === 'rambam3' || s.id === 'rambam1') && typeof sefOpenChapter === 'function' && typeof RambamYomiCore !== 'undefined') {
        // Le premier chapitre du jour ; « suivant » (en bas de la lecture) mène aux autres.
        const at = RambamYomiCore.openAt(RambamYomiCore.forFixed(fixed, s.id === 'rambam3' ? 3 : 1));
        return at ? () => sefOpenChapter('rambam', at.part, at.chapter, back) : null;
    }
    if (s.id === 'houmach') {
        const p = s.extra && s.extra.parasha;
        if (p && typeof tanakhOpenParasha === 'function') return () => tanakhOpenParasha(p[0], cyclesAliyah(fixed), back);
        return typeof tanakhOpenGroup === 'function' ? () => tanakhOpenGroup('torah', back) : null;
    }
    if (s.id === 'daf' && typeof TalmudCore !== 'undefined') {
        const target = TalmudCore.dafYomiTarget(null, ZmanimCore.dafYomi(fixed));
        return target ? () => { openTool('talmud', back); talmudOpenAt(target.id, target.label); } : null;
    }
    if (s.id === 'mishna' && typeof michnaOpenAt === 'function') {
        const m = MishnaYomiCore.forFixed(fixed);
        return m ? () => michnaOpenAt(m.first.id, m.first.chapter, m.first.mishna, back) : null;
    }
    return null;
}

function cyclesDaysText(s) {
    return s.daysLeft === 0 ? t('cycles.days_today') : t(s.daysLeft === 1 ? 'cycles.shelf_days_one' : 'cycles.shelf_days_many', { n: s.daysLeft });
}

function cyclesShelf(list, fixed, israel, redraw) {
    const box = pEl('div', 'progress-cycles cycle-shelf-box');
    box.appendChild(pEl('h2', 'home-section-title', t('cycles.shelf_title')));
    box.appendChild(pEl('p', 'tool-small progress-cycles-intro', t('cycles.shelf_sub')));
    box.appendChild(cyclesOrderControl(redraw));
    const shelf = pEl('div', 'cycle-shelf');
    const labels = pEl('div', 'cycle-labels');
    CyclesCore.arrange(list, cyclesOrder()).forEach(s => {
        const id = s.id;
        const name = t('cycles.' + id);
        // Une reliure est un bouton quand elle ouvre quelque chose.
        const open = cyclesOpener(s, fixed, israel);
        const book = pEl(open ? 'button' : 'div', 'cycle-book');
        book.dataset.cycle = id;
        if (open) { book.type = 'button'; book.onclick = open; }
        else book.setAttribute('role', 'img');
        book.setAttribute('aria-label', t('cycles.shelf_aria', { name: name, pct: s.pct, days: cyclesDaysText(s) }));
        // Le haut de la reliure (le titre) ne se remplit jamais : seul le corps monte avec le cycle.
        const spine = pEl('span', 'cycle-spine');
        spine.style.height = Math.round(CYCLES_SPINE_MIN + (CYCLES_SPINE_MAX - CYCLES_SPINE_MIN) * CyclesCore.heightFraction(id)) + 'px';
        const head = pEl('span', 'cycle-spine-head');
        head.appendChild(pEl('b', '', s.pct + '%'));
        const he = pEl('span', 'cycle-spine-he', t('cycles.' + id + '_he'));
        he.lang = 'he';
        head.appendChild(he);
        spine.appendChild(head);
        const body = pEl('span', 'cycle-spine-body');
        const fill = document.createElement('i');
        fill.style.height = s.pct + '%';
        body.appendChild(fill);
        spine.appendChild(body);
        book.appendChild(spine);
        shelf.appendChild(book);
        const label = pEl('div', 'cycle-book-label');
        label.appendChild(pEl('span', 'cycle-book-name', t('cycles.' + id + '_short')));
        label.appendChild(pEl('span', 'cycle-book-days', s.daysLeft === 0 ? t('cycles.days_today') : s.daysLeft + ' ' + t(s.daysLeft === 1 ? 'cycles.days_one' : 'cycles.days_many')));
        // Sur une étagère large seulement (CSS) : l'étude du jour sous le nom ; le nom accessible de la reliure la reprend dans tous les cas.
        label.appendChild(cyclesTodayNode(s, fixed, 'cycle-book-today', text => book.setAttribute('aria-label', book.getAttribute('aria-label') + ' · ' + t('cycles.today', { text: text })), true));
        labels.appendChild(label);
    });
    box.appendChild(shelf);
    box.appendChild(pEl('div', 'cycle-board'));
    box.appendChild(labels);
    return box;
}

// --- « Cette année » / « Par livre » --------------------------------------------------------------------------------------------------------------
let cyclesView = 'year';   // 'year' (l'étagère et les prochains siyoumim) ou 'books' (une carte par livre) ; gardé le temps de la session

function cyclesToggle(redraw) {
    const tabs = pEl('div', 'tool-tabs progress-tabs cycles-toggle');
    tabs.dataset.n = '2';
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('cycles.view_aria'));
    [['year', 'cycles.view_year'], ['books', 'cycles.view_books']].forEach(([id, key]) => {
        const b = pEl('button', 'tool-tab', t(key));
        b.type = 'button';
        b.setAttribute('aria-pressed', cyclesView === id ? 'true' : 'false');
        b.onclick = () => { if (cyclesView !== id) { cyclesView = id; redraw(); } };
        tabs.appendChild(b);
    });
    return tabs;
}

// « Année 5787 · il reste 291 jours jusqu'à Roch Hachana 5788 » : le calendrier seul, rien de personnel.
function cyclesYearLine(fixed) {
    const year = HebrewCalendarCore.hebrewFromFixed(fixed).year;
    const n = CalendarYearCore.hebrewNewYear(year + 1) - fixed;
    return pEl('p', 'tool-small cycles-year', t('cycles.year_line', { year: year, n: n, unit: t(n === 1 ? 'cycles.days_one' : 'cycles.days_many'), next: year + 1 }));
}

// Où l'on en est dans le cycle : le daf, les michnayot, ce qui reste de parachiot ; sinon le jour du cycle.
function cyclesPosition(s, fixed) {
    if (s.id === 'daf') { const d = ZmanimCore.dafYomi(fixed); if (d) return d.masechet + ' ' + d.daf; }
    if (s.id === 'mishna') { const m = MishnaYomiCore.forFixed(fixed); if (m) return MishnaYomiCore.label(m); }
    if (s.id === 'houmach' && s.extra && s.extra.parasha) return t('cycles.position_parasha', { n: s.extra.parasha[s.extra.parasha.length - 1] + 1, total: CyclesCore.PARASHOT });
    return t('cycles.position_day', { day: s.day, length: s.length });
}

function cyclesStat(value, label) {
    const cell = pEl('span', 'cycles-stat');
    cell.appendChild(pEl('strong', '', value));
    cell.appendChild(pEl('span', 'tool-small', label));
    return cell;
}

// Une carte par livre : la position, la barre, et trois chiffres. Elle ouvre le livre, comme la reliure.
function cyclesBookCard(s, fixed, israel) {
    const open = cyclesOpener(s, fixed, israel);
    const card = pEl(open ? 'button' : 'div', 'progress-card cycle-card');
    card.dataset.cycle = s.id;
    if (open) { card.type = 'button'; card.onclick = open; }
    const name = t('cycles.' + s.id);
    const head = pEl('span', 'cycle-card-head');
    head.appendChild(pEl('span', 'cycle-chip'));
    const title = pEl('span', 'cycle-card-title');
    const row = pEl('span', 'progress-next-head');
    row.appendChild(pEl('strong', '', name));
    const he = pEl('span', 'he', t('cycles.' + s.id + '_he'));
    he.lang = 'he'; he.dir = 'rtl';
    row.appendChild(he);
    title.appendChild(row);
    title.appendChild(cyclesTodayNode(s, fixed, 'cycle-today-line'));
    title.appendChild(pEl('span', 'tool-small', cyclesPosition(s, fixed)));
    title.appendChild(pEl('span', 'tool-small', cyclesEndText(s)));
    head.appendChild(title);
    card.appendChild(head);
    const bar = pEl('span', 'lexgame-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(s.pct));
    bar.setAttribute('aria-label', t('cycles.aria', { name: name, pct: s.pct }));
    const fill = document.createElement('i');
    fill.style.width = s.pct + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    const stats = pEl('span', 'cycles-stats');
    stats.appendChild(cyclesStat(String(s.day), t('cycles.stat_day')));
    stats.appendChild(cyclesStat(s.pct + ' %', t('cycles.stat_pct')));
    stats.appendChild(cyclesStat(s.daysLeft === 0 ? '0' : String(s.daysLeft), t(s.daysLeft === 0 ? 'cycles.stat_left_today' : (s.daysLeft === 1 ? 'cycles.stat_left_one' : 'cycles.stat_left'))));
    card.appendChild(stats);
    return card;
}

function cyclesBooks(list, fixed, israel) {
    const grid = pEl('div', 'cycles-grid');
    CyclesCore.arrange(list, cyclesOrder()).forEach(s => grid.appendChild(cyclesBookCard(s, fixed, israel)));
    return grid;
}

function cyclesUpcoming(list, fixed, israel) {
    const box = pEl('div', 'progress-cycles');
    box.appendChild(pEl('h2', 'home-section-title', t('cycles.title')));
    box.appendChild(pEl('p', 'tool-small progress-cycles-intro', t('cycles.intro')));
    list.forEach((s, i) => box.appendChild(cyclesRow(s, i === 0, fixed, israel)));
    return box;
}

// Ajoute la section au `body` de l'écran de progression : l'interrupteur, puis la vue choisie.
function cyclesRender(body) {
    const fixed = typeof plansFixedToday === 'function' ? plansFixedToday() : null;
    if (!Number.isInteger(fixed) || typeof CyclesCore === 'undefined') return;
    const israel = typeof plansIsrael === 'function' ? plansIsrael() : false;
    const list = CyclesCore.upcoming(fixed, { israel: israel });
    if (!list.length) return;
    const root = pEl('div', 'cycles-root');
    body.appendChild(root);
    const draw = () => {
        toolClear(root);
        root.appendChild(cyclesToggle(draw));
        if (cyclesView === 'books') { root.appendChild(cyclesOrderControl(draw)); root.appendChild(cyclesBooks(list, fixed, israel)); return; }
        root.appendChild(cyclesYearLine(fixed));
        root.appendChild(cyclesShelf(list, fixed, israel, draw));
        root.appendChild(cyclesUpcoming(list, fixed, israel));
    };
    draw();
}
