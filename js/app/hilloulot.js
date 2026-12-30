// La page des Hilloulot (ouverte par le bandeau d'« Aujourd'hui », js/app/home.js) : aujourd'hui, ce soir, puis les jours suivants.
// Toucher un maître ouvre sa fiche (tombeau, biographie, œuvres) dans « Tombeaux ». Tout passe par textContent.
const HIL_DAYS_AHEAD = 7;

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
    return item;
}

function hilRender(kevarim) {
    const host = toolEl('tool-hil-body');
    toolClear(host);
    if (!homeHil) { host.appendChild(hEl('p', 'tool-small', t('tools.hil_error'))); return; }
    const C = HebrewCalendarCore;
    const day = homeDay();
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
            section(i === 1 ? t('tools.hil_tonight', { date: date }) : date, entries);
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
