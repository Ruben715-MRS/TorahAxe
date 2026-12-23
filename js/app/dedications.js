// Le bandeau des dédicaces sous « Mon étude du jour » (onglet Aujourd'hui) : tous les noms du jour, groupés par intention.
// Données : le serveur des dédicaces (server/dedications/) ; règles : js/dedicationsCore.js. Tout passe par textContent, jamais par du HTML.
// La dernière réponse est gardée sur l'appareil : le bandeau reste affiché sans réseau, le jour même.

// L'adresse du serveur, une fois mis en ligne (server/dedications/README.md). Vide : pas de bandeau, aucune requête.
const DEDICATIONS_URL = 'https://torahaxe-dedicaces.torahaxe.workers.dev';
const DEDICATIONS_KEY = 'torahaxe_dedications_v1';
const DEDICATIONS_FRESH_MS = 10 * 60 * 1000;

function dedicationsUrl() { return window.TORAHAXE_DEDICATIONS_URL || DEDICATIONS_URL; }   // la variable sert aux essais en local

function dedicationsCached(date) {
    try {
        const c = JSON.parse(localStorage.getItem(DEDICATIONS_KEY) || 'null');
        return c && c.date === date && Array.isArray(c.list) ? c : null;
    } catch (e) { return null; }
}

function dedicationsFill(box, list) {
    const groups = DedicationsCore.group(list);
    box.textContent = '';
    box.hidden = !groups.length && !dedicationsBookingOn();
    groups.forEach(g => {
        const label = document.createElement('p');
        label.className = 'home-dedication-label';
        label.textContent = g.label;
        const names = document.createElement('p');
        names.className = 'home-dedication-names';
        // Chaque nom reste entier sur sa ligne ; le « · » les sépare.
        g.names.forEach((n, i) => {
            const one = document.createElement('span');
            one.textContent = n + (i < g.names.length - 1 ? '\u00a0·' : '');
            names.append(one, ' ');
        });
        box.append(label, names);
    });
    if (dedicationsBookingOn()) {
        const add = dedicationsEl('button', 'home-dedication-add', groups.length ? 'Ajouter un nom ›' : 'Dédier cette journée ›');
        add.type = 'button';
        add.onclick = dedicationsOpen;
        box.appendChild(add);
    }
}

// Ajoute le bandeau dans la section « Mon étude du jour » pour le jour civil donné.
function dedicationsBanner(section, civil) {
    const base = dedicationsUrl();
    if (!base) return;
    const date = DedicationsCore.dateKey(civil);
    const box = document.createElement('div');
    box.className = 'home-dedications';
    const cached = dedicationsCached(date);
    dedicationsFill(box, cached ? cached.list : []);
    section.appendChild(box);
    if (cached && Date.now() - cached.at < DEDICATIONS_FRESH_MS) return;
    fetch(base + '/v1/dedications?date=' + date)
        .then(res => res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status)))
        .then(data => {
            const list = Array.isArray(data.dedications) ? data.dedications : [];
            try { localStorage.setItem(DEDICATIONS_KEY, JSON.stringify({ date, at: Date.now(), list })); } catch (e) { /* stockage plein : sans conséquence */ }
            dedicationsFill(box, list);
        })
        .catch(() => { /* hors ligne ou serveur indisponible : on garde ce qui est affiché */ });
}

// --- La page de réservation -------------------------------------------------------------------------------------------------------------
// Fermée tant que le paiement n'existe pas (achat intégré à venir) : aucun lien n'y mène et rien n'est envoyé au serveur.
const DEDICATIONS_BOOKING = false;
let dedicationsDraft = null;

function dedicationsBookingOn() { return DEDICATIONS_BOOKING || window.TORAHAXE_BOOKING === true; }   // la variable sert aux essais en local

function dedicationsEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
}

function dedicationsDayText(fixed) {
    const c = DedicationsCore.civilOfFixed(fixed);
    const civil = new Intl.DateTimeFormat('fr', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(c.year, c.month - 1, c.day)));
    return hcalHebrewText(HebrewCalendarCore.hebrewFromFixed(fixed)) + ' (' + civil + ')';
}

function dedicationsOpen() {
    const civil = homeDay().civil;
    const today = HebrewCalendarCore.fixedOfGregorian(civil.year, civil.month, civil.day);
    dedicationsDraft = { mode: 'day', today, shown: today + DedicationsCore.LEAD_DAYS, picked: null, type: 'nichmat', name: '', link: 'ben', parent: '', consent: false, message: '' };
    dedicationsRender();
    openModal('modal-dedication');
    document.getElementById('dedication-close').focus({ preventScroll: true });
}

function dedicationsClose() { closeModal('modal-dedication'); }

document.addEventListener('keydown', ev => {
    const modal = document.getElementById('modal-dedication');
    if (ev.key === 'Escape' && modal && !modal.classList.contains('hidden')) { ev.preventDefault(); dedicationsClose(); }
});

function dedicationsRender() {
    const H = HebrewCalendarCore, D = DedicationsCore, s = dedicationsDraft;
    const body = document.getElementById('dedication-body');
    body.textContent = '';

    const modes = dedicationsEl('div', 'dedication-modes');
    [['day', 'Un jour'], ['week', 'Une semaine']].forEach(([id, label]) => {
        const b = dedicationsEl('button', '', label);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(s.mode === id));
        b.onclick = () => { s.mode = id; s.message = ''; dedicationsRender(); };
        modes.appendChild(b);
    });
    body.appendChild(modes);

    const g = D.monthGrid(H, s.shown);
    const nav = dedicationsEl('div', 'dedication-nav');
    const arrow = (text, label, target, disabled) => {
        const b = dedicationsEl('button', '', text);
        b.type = 'button';
        b.setAttribute('aria-label', label);
        b.disabled = disabled;
        b.onclick = () => { s.shown = target; dedicationsRender(); };
        return b;
    };
    nav.append(arrow('‹', 'Mois précédent', g.first - 1, g.first <= s.today), dedicationsEl('strong', '', hcalMonthName(g.year, g.month) + ' ' + g.year),
        arrow('›', 'Mois suivant', g.first + g.days, g.first + g.days > s.today + 366));
    body.appendChild(nav);

    const sel = s.picked === null ? null : D.period(H, s.mode, s.picked, s.today);
    const grid = dedicationsEl('div', 'dedication-grid');
    ['D', 'L', 'M', 'M', 'J', 'V', 'C'].forEach(l => grid.appendChild(dedicationsEl('span', 'dedication-weekday', l)));
    for (let i = 0; i < g.lead; i++) grid.appendChild(dedicationsEl('span'));
    for (let day = 0; day < g.days; day++) {
        const fixed = g.first + day;
        const b = dedicationsEl('button', 'dedication-day');
        b.type = 'button';
        const c = D.civilOfFixed(fixed);
        b.append(dedicationsEl('span', '', String(day + 1)), dedicationsEl('small', '', c.day + '/' + c.month));
        b.disabled = !D.period(H, s.mode, fixed, s.today).allowed;
        b.setAttribute('aria-label', dedicationsDayText(fixed));
        b.setAttribute('aria-pressed', String(!!sel && sel.allowed && fixed >= sel.start && fixed <= sel.end));
        b.onclick = () => { s.picked = fixed; s.message = ''; dedicationsRender(); };
        grid.appendChild(b);
    }
    body.appendChild(grid);
    const chosen = sel && sel.allowed ? sel : null;
    body.appendChild(dedicationsEl('p', 'dedication-summary', !chosen ? 'Touchez une date (au moins 24 h à l’avance).'
        : chosen.start === chosen.end ? dedicationsDayText(chosen.start) : 'Du ' + dedicationsDayText(chosen.start) + ' au ' + dedicationsDayText(chosen.end)));

    const form = dedicationsEl('form', 'dedication-form');
    const field = (tag, label, key, options) => {
        const el = document.createElement(tag);
        el.setAttribute('aria-label', label);
        if (options) options.forEach(([value, text]) => { const o = dedicationsEl('option', '', text); o.value = value; el.appendChild(o); });
        else { el.type = 'text'; el.placeholder = label; el.maxLength = D.NAME_MAX; el.autocomplete = 'off'; }
        el.value = s[key];
        el.oninput = () => { s[key] = el.value; };
        if (key === 'type') el.onchange = () => { s.type = el.value; dedicationsRender(); };
        return el;
    };
    const names = dedicationsEl('div', 'dedication-names-row');
    names.append(field('input', 'Prénom', 'name'), field('select', 'Fils ou fille', 'link', [['ben', 'ben'], ['bat', 'bat']]), field('input', 'Parent', 'parent'));
    form.append(field('select', 'Intention', 'type', D.TYPES.map(x => [x.id, x.label.replace(/ de$/, '')])), names);
    if (s.type === 'refoua') {
        const consent = dedicationsEl('label', 'dedication-consent');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = s.consent;
        box.onchange = () => { s.consent = box.checked; };
        consent.append(box, ' J’ai l’accord de la personne (ou de sa famille) pour afficher son nom parmi les malades.');
        form.appendChild(consent);
    }
    const message = dedicationsEl('p', 'dedication-message', s.message);
    message.setAttribute('aria-live', 'polite');
    const submit = dedicationsEl('button', 'action-btn-wide', s.mode === 'week' ? 'Dédier cette semaine' : 'Dédier ce jour');
    submit.type = 'submit';
    form.append(message, submit);
    form.onsubmit = ev => {
        ev.preventDefault();
        if (!chosen) s.message = 'Choisissez une date.';
        else if (!D.clean(s)) s.message = 'Indiquez le prénom et celui du parent, en lettres seulement.';
        else if (s.type === 'refoua' && !s.consent) s.message = 'Cochez la case d’accord.';
        else s.message = 'Le paiement n’est pas encore disponible : rien n’a été réservé.';
        message.textContent = s.message;
    };
    body.appendChild(form);
}
