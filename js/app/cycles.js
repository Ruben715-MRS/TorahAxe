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

function cyclesRow(s, first) {
    const name = t('cycles.' + s.id);
    const row = pEl('div', 'progress-card progress-next cycle-row' + (first ? ' is-first' : ''));
    row.dataset.cycle = s.id;
    row.appendChild(pEl('span', 'cycle-chip'));
    const text = pEl('span', 'cycle-text');
    const head = pEl('span', 'progress-next-head');
    head.appendChild(pEl('strong', '', name));
    const he = pEl('span', 'he', t('cycles.' + s.id + '_he'));
    he.lang = 'he'; he.dir = 'rtl';
    head.appendChild(he);
    text.appendChild(head);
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

// L'étagère « Mes livres » : une reliure par cycle, qui se remplit du bas vers le haut selon l'avancement du cycle. L'ordre est fixe (celui de CyclesCore.ids),
// pour que chaque livre garde sa place d'un jour à l'autre ; les hauteurs varient un peu, comme des livres rangés.
const CYCLES_SPINE_HEIGHTS = [186, 160, 176, 150, 182, 168, 156];

function cyclesDaysText(s) {
    return s.daysLeft === 0 ? t('cycles.days_today') : t(s.daysLeft === 1 ? 'cycles.shelf_days_one' : 'cycles.shelf_days_many', { n: s.daysLeft });
}

function cyclesShelf(list) {
    const box = pEl('div', 'progress-cycles cycle-shelf-box');
    box.appendChild(pEl('h2', 'home-section-title', t('cycles.shelf_title')));
    box.appendChild(pEl('p', 'tool-small progress-cycles-intro', t('cycles.shelf_sub')));
    const shelf = pEl('div', 'cycle-shelf');
    const labels = pEl('div', 'cycle-labels');
    const byId = {};
    list.forEach(s => { byId[s.id] = s; });
    CyclesCore.ids.filter(id => byId[id]).forEach((id, i) => {
        const s = byId[id];
        const name = t('cycles.' + id);
        const book = pEl('div', 'cycle-book');
        book.dataset.cycle = id;
        book.setAttribute('role', 'img');
        book.setAttribute('aria-label', t('cycles.shelf_aria', { name: name, pct: s.pct, days: cyclesDaysText(s) }));
        // Le haut de la reliure (le titre) ne se remplit jamais : seul le corps monte avec le cycle.
        const spine = pEl('span', 'cycle-spine');
        spine.style.height = CYCLES_SPINE_HEIGHTS[i % CYCLES_SPINE_HEIGHTS.length] + 'px';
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
        labels.appendChild(label);
    });
    box.appendChild(shelf);
    box.appendChild(pEl('div', 'cycle-board'));
    box.appendChild(labels);
    return box;
}

// Ajoute la section au `body` de l'écran de progression.
function cyclesRender(body) {
    const fixed = typeof plansFixedToday === 'function' ? plansFixedToday() : null;
    if (!Number.isInteger(fixed) || typeof CyclesCore === 'undefined') return;
    const list = CyclesCore.upcoming(fixed, { israel: typeof plansIsrael === 'function' ? plansIsrael() : false });
    if (!list.length) return;
    body.appendChild(cyclesShelf(list));
    const box = pEl('div', 'progress-cycles');
    box.appendChild(pEl('h2', 'home-section-title', t('cycles.title')));
    box.appendChild(pEl('p', 'tool-small progress-cycles-intro', t('cycles.intro')));
    list.forEach((s, i) => box.appendChild(cyclesRow(s, i === 0)));
    body.appendChild(box);
}
