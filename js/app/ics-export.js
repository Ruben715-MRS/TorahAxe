// =========================================================================
// === EXPORT VERS L'AGENDA (.ics) : panneau de l'onglet « Fêtes » du calendrier hébraïque ===
// =========================================================================
// Le fichier est fabriqué par js/icsCore.js (pur, testé) : fêtes et jeûnes, Roch 'Hodech, Chabbat avec sa paracha, dates personnelles. Ici : le panneau (cases, période),
// les textes (ui/fr.json, « ics ») et la remise du fichier à l'appareil. Tout reste sur l'appareil. Ce qui vient du registre (les noms) passe par le fichier, jamais par du HTML.

const ICS_PREFS_KEY = 'torahaxe_ics_v1';
let icsParashot = null;          // data/torah/parashot.json, chargé une fois

function icsLoadPrefs() {
    const base = { years: 1, feasts: true, roshChodesh: true, shabbat: true, personal: true };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(ICS_PREFS_KEY) || '{}')); } catch (e) { return base; }
}
function icsSavePrefs(p) { try { localStorage.setItem(ICS_PREFS_KEY, JSON.stringify(p)); } catch (e) { /* stockage indisponible : les choix ne sont pas gardés */ } }

function icsEnsureParashot() {
    if (icsParashot) return Promise.resolve(icsParashot);
    return fetch('data/torah/parashot.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(d => {
        icsParashot = d && d.parashot ? d.parashot : [];
        return icsParashot;
    });
}

// Les textes du fichier, dans la langue de l'application.
function icsNames() {
    const HC = HebrewCalendarCore;
    return {
        feast: id => t('tools.hcal_f_' + id + '_name'),
        month: (year, id) => t('tools.hcal_month_' + HC.monthLabelId(year, id)),
        roshChodesh: month => t('ics.rosh_chodesh', { month: month }),
        shabbat: parasha => (parasha ? t('ics.shabbat_parasha', { parasha: parasha }) : t('ics.shabbat')),
        parasha: idx => {
            const names = idx.map(i => icsParashot && icsParashot[i] ? icsParashot[i].fr : '');
            return names.some(n => !n) ? null : names.join(' – ');
        },
        eve: () => t('ics.eve'),
        personal: (item, occ) => ({
            summary: t('ics.' + item.type, { name: item.name, term: typeof datesTerm === 'function' ? datesTerm() : 'Hazkara' }),
            description: item.type === 'other' && !occ.years ? '' : t('ics.years', { years: occ.years })
        })
    };
}

// Le texte du fichier pour des choix : { year, israel, habad, years, feasts, roshChodesh, shabbat, personal }. Renvoie { text, count }.
function icsBuild(o) {
    const range = IcsCore.rangeOfYears(o.year, o.years);
    const items = o.personal && typeof datesStore === 'function' ? datesStore().items : [];
    const list = IcsCore.events({
        fromFixed: range.fromFixed, toFixed: range.toFixed, israel: o.israel, habad: o.habad, rite: typeof riteGet === 'function' ? riteGet() : 'sefarade', items: items,
        include: { feasts: o.feasts, roshChodesh: o.roshChodesh, shabbat: o.shabbat, personal: o.personal, modern: o.israel }, names: icsNames()
    });
    return { text: IcsCore.serialize(list, { calName: t('ics.calname'), nowMs: Date.now() }), count: list.length, list: list };
}

// L'application iOS écrit directement dans l'app Calendrier (plugin natif CalendarExport) ; ailleurs, null.
function icsDirect() { return IcsCore.calendarPlugin({ capacitor: window.Capacitor }); }

// L'accès au calendrier refusé : où le rétablir (le chemin n'est pas le même sur iPhone et sur Android).
function icsDeniedText() {
    const cap = window.Capacitor;
    return cap && typeof cap.getPlatform === 'function' && cap.getPlatform() === 'android' ? t('ics.denied_android') : t('ics.denied');
}

// Remet le fichier à l'appareil (feuille de partage d'iOS dans l'application, sinon celle du navigateur, sinon un téléchargement) : voir IcsCore.deliver.
function icsDeliver(name, text, opts) {
    return IcsCore.deliver({ capacitor: window.Capacitor, navigator: navigator, document: document, URL: URL, Blob: Blob, File: typeof File === 'undefined' ? undefined : File }, name, text, opts);
}

function icsEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// Le panneau « Exporter vers mon agenda » ; ctx : { year (l'année hébraïque affichée), israel, habad }.
function icsPanel(ctx) {
    const prefs = icsLoadPrefs();
    const nPersonal = typeof datesStore === 'function' ? datesStore().items.length : 0;
    const box = icsEl('details', 'tool-panel ics-panel');
    box.appendChild(icsEl('summary', 'ics-summary', t('ics.title')));
    box.appendChild(icsEl('p', 'tool-small', t('ics.intro')));

    const choose = (key, label, note) => {
        const row = icsEl('label', 'ics-row');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!prefs[key];
        cb.onchange = () => { prefs[key] = cb.checked; icsSavePrefs(prefs); };
        row.appendChild(cb);
        row.appendChild(icsEl('span', 'ics-label', label));
        box.appendChild(row);
        if (note) box.appendChild(icsEl('p', 'tool-small ics-note', note));
    };
    choose('feasts', t('ics.opt_feasts'));
    choose('roshChodesh', t('ics.opt_rosh_chodesh'));
    choose('shabbat', t('ics.opt_shabbat'));
    if (nPersonal) choose('personal', t('ics.opt_personal', { n: nPersonal }), t('ics.personal_note'));

    const periodRow = icsEl('label', 'ics-row');
    periodRow.appendChild(icsEl('span', 'ics-label', t('ics.period')));
    const sel = document.createElement('select');
    sel.className = 'tool-input';
    [1, 2].forEach(n => {
        const opt = document.createElement('option');
        opt.value = String(n);
        opt.textContent = n === 1 ? t('ics.period_1', { year: ctx.year }) : t('ics.period_2', { year: ctx.year, last: ctx.year + 1 });
        sel.appendChild(opt);
    });
    sel.value = String(prefs.years === 2 ? 2 : 1);
    sel.onchange = () => { prefs.years = Number(sel.value); icsSavePrefs(prefs); };
    periodRow.appendChild(sel);
    box.appendChild(periodRow);

    const direct = !!icsDirect();
    const status = icsEl('p', 'tool-small ics-status');
    status.setAttribute('role', 'status');
    const buttons = [];
    const busy = on => buttons.forEach(b => { b.disabled = on; });
    const hasChoice = () => prefs.feasts || prefs.roshChodesh || prefs.shabbat || (nPersonal && prefs.personal);
    // Construit le contenu choisi (ou dit pourquoi il n'y en a pas), puis passe la main à `then`.
    const run = then => {
        if (!hasChoice()) { status.textContent = t('ics.nothing'); return; }
        busy(true);
        status.textContent = '';
        icsEnsureParashot().then(() => {
            const years = prefs.years === 2 ? 2 : 1;
            const r = icsBuild({ year: ctx.year, israel: ctx.israel, habad: ctx.habad, years: years, feasts: prefs.feasts, roshChodesh: prefs.roshChodesh, shabbat: prefs.shabbat, personal: !!(nPersonal && prefs.personal) });
            const name = 'torahaxe-calendrier-' + ctx.year + (years === 2 ? '-' + (ctx.year + 1) : '') + '.ics';
            return then(r, name);
        }).catch(() => { status.textContent = t('ics.error'); }).then(() => { busy(false); });
    };
    const fileButton = (label, className) => {
        const b = icsEl('button', className, label);
        b.type = 'button';
        b.onclick = () => run((r, name) => icsDeliver(name, r.text).then(state => { status.textContent = state === 'done' ? t('ics.done', { file: name, n: r.count }) : (state === 'cancel' ? '' : t('ics.error')); }));
        buttons.push(b);
        return b;
    };
    if (direct) {
        // iPhone (application) : un seul geste, l'événement arrive dans l'app Calendrier. Le fichier .ics reste proposé, en second, pour un autre agenda (Google, Outlook).
        const add = icsEl('button', 'btn ics-button', t('ics.button_calendar'));
        add.type = 'button';
        add.onclick = () => run(r => IcsCore.addToCalendar({ capacitor: window.Capacitor }, r.list, t('ics.calname_native')).then(res => {
            status.textContent = res.state === 'done' ? t('ics.added', { n: res.added, calendar: res.calendar })
                : res.state === 'denied' ? icsDeniedText() : t('ics.error_calendar');
        }));
        buttons.push(add);
        box.appendChild(add);
        box.appendChild(fileButton(t('ics.button_file'), 'btn btn-secondary ics-button ics-button-secondary'));
    } else {
        box.appendChild(fileButton(t('ics.button'), 'btn ics-button'));
    }
    box.appendChild(status);
    box.appendChild(icsEl('p', 'tool-small', t('ics.note_times')));
    return box;
}
