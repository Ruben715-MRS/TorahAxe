// La page des Hilloulot (ouverte par le bandeau d'« Aujourd'hui », js/app/home.js) : aujourd'hui, ce soir, puis les jours suivants.
// Toucher un maître ouvre sa fiche (tombeau, biographie, œuvres) dans « Tombeaux ». Tout passe par textContent.
// Le bouton ☆ à côté d'un maître : rappel la veille au soir de sa hilloula (dix maîtres au plus, js/hilloulotFavCore.js).
const HIL_DAYS_AHEAD = 7;
const HIL_FAV_KEY = 'torahaxe_hil_fav_v1';
let hilKev = null;      // les kevarim chargés, pour redessiner la page après un choix
let hilFavNote = '';    // le message de la dernière action (dix maîtres au plus, rappels refusés)

function hilFavIds() {
    try { return HilloulotFavCore.normalize(JSON.parse(localStorage.getItem(HIL_FAV_KEY) || 'null')); } catch (e) { return []; }
}

// Ajoute ou retire un maître. À l'ajout, demande l'autorisation des notifications si besoin, puis reprogramme les rappels.
function hilFavToggle(id) {
    const r = HilloulotFavCore.toggle(hilFavIds(), id);
    hilFavNote = '';
    if (r.full) { hilFavNote = t('tools.hil_fav_full'); hilRender(hilKev); return; }
    try { localStorage.setItem(HIL_FAV_KEY, JSON.stringify(r.list)); } catch (e) { /* stockage plein : rien n'est retenu */ }
    const added = r.list.indexOf(id) >= 0;
    const canRemind = typeof TorahAxeNotifications !== 'undefined' && TorahAxeNotifications.isSupported();
    if (added && canRemind) {
        TorahAxeNotifications.enableZmanim().then(ok => { if (!ok) hilFavNote = t('tools.hil_fav_denied'); hilRender(hilKev); });
        return;
    }
    if (added && !canRemind) hilFavNote = t('tools.hil_fav_web');
    if (canRemind) TorahAxeNotifications.scheduleZmanim();
    hilRender(hilKev);
}

function hilEntry(e, kevarim) {
    const id = HilloulotCore.kevarimId(e, kevarim);
    const item = hEl(id ? 'button' : 'div', 'zm-hil-item hil-row' + (id ? ' is-link' : ''));
    if (id) { item.type = 'button'; item.onclick = () => openKevarim('screen-tool-hilloulot', id); }
    const text = hEl('span', 'hil-row-text');
    text.appendChild(hEl('strong', '', e.fr));
    const tradition = e.kind === 'tradition' || !e.year;
    text.appendChild(hEl('small', tradition ? 'zm-hil-tradition' : '', tradition ? t('tools.zm_hil_tradition') : t('tools.zm_hil_year', { heb: e.year, greg: e.gregYear })));
    text.appendChild(hEl('span', 'zm-hil-bio', e.bio));
    item.appendChild(text);
    if (id) {
        const arrow = hEl('span', 'hil-row-arrow', '›');
        arrow.setAttribute('aria-hidden', 'true');
        item.appendChild(arrow);
    }
    // Le bouton ☆ est frère de la ligne (et non dedans) : une touche ne doit pas ouvrir la fiche.
    const wrap = hEl('div', 'hil-entry');
    wrap.appendChild(item);
    const fav = hilFavIds().indexOf(e.id) >= 0;
    const bell = hEl('button', 'hil-fav-btn' + (fav ? ' is-on' : ''), fav ? '★' : '☆');
    bell.type = 'button';
    bell.setAttribute('aria-pressed', fav ? 'true' : 'false');
    bell.setAttribute('aria-label', t(fav ? 'tools.hil_fav_off' : 'tools.hil_fav_on', { name: e.fr }));
    bell.onclick = () => hilFavToggle(e.id);
    wrap.appendChild(bell);
    return wrap;
}

function hilRender(kevarim) {
    hilKev = kevarim;
    const host = toolEl('tool-hil-body');
    toolClear(host);
    if (!homeHil) { host.appendChild(hEl('p', 'tool-small', t('tools.hil_error'))); return; }
    const C = HebrewCalendarCore;
    const day = homeDay();
    host.appendChild(hEl('p', 'tool-small', t('tools.hil_intro')));
    host.appendChild(hEl('p', 'tool-small', t('tools.hil_fav_hint')));
    if (hilFavNote) host.appendChild(hEl('p', 'tool-small hil-fav-note', hilFavNote));
    const section = (title, entries, isToday) => {
        const box = hEl('section', 'zm-hil' + (isToday ? ' is-today' : ''));
        box.appendChild(hEl('h3', 'zm-hil-sub', title));
        entries.forEach(e => box.appendChild(hilEntry(e, kevarim)));
        host.appendChild(box);
    };
    for (let i = 0; i <= HIL_DAYS_AHEAD; i++) {
        const h = C.hebrewFromFixed(day.ctx.fixed + i);
        const entries = ZmanimCore.hilloulotFor(homeHil, h);
        const date = h.day + ' ' + hcalMonthName(h.year, h.month);
        if (i === 0) {
            if (entries.length) section(t('tools.hil_today', { date: date }), entries, true);
            else host.appendChild(hEl('p', 'tool-small', t('tools.hil_none_today', { date: date })));
        } else if (entries.length) {
            // Après la sortie des étoiles, le jour hébraïque a déjà changé : le suivant commence demain soir, pas ce soir.
            const eve = day.ctx.fixed > day.fixed ? 'tools.hil_tomorrow_eve' : 'tools.hil_tonight';
            section(i === 1 ? t(eve, { date: date }) : date, entries);
        }
    }
    const all = hEl('button', 'action-btn-wide', t('tools.hil_all'));
    all.type = 'button';
    all.onclick = () => openKevarim('screen-tool-hilloulot', '');
    host.appendChild(all);
    host.appendChild(hEl('p', 'tool-small', t('tools.zm_hil_note')));
}

function toolHilloulotInit() {
    const host = toolEl('tool-hil-body');
    toolClear(host);
    host.appendChild(hEl('p', 'tool-small', t('tools.hil_loading')));
    Promise.all([homeLoadHilloulot(), kevLoad()]).then(r => hilRender(r[1]));
}
