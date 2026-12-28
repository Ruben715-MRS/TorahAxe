// =========================================================================
// === PÉRIODES ET USAGES (écran de l'onglet Explorer, « Lois et pratique ») ===
// =========================================================================
// Ce qui est interdit, permis ou obligatoire à certains moments de l'année (le Omer, les Trois Semaines, Yom Kippour), selon le rite du profil (Réglages) et,
// pour quelques règles, selon qu'on est un homme ou une femme. Deux vues : la liste des périodes (celle qui est en cours d'abord), puis le détail d'une période
// (sous-périodes, filtre par statut, règles groupées par rubrique, usage des autres rites). Les données sont dans js/periodsData.js, les calculs dans
// js/periodsCore.js (testés), les textes de l'écran sous `tools.per_*` de ui/fr.json. Le champ « à faire relire » des données n'est jamais affiché.
// Outil d'étude, pas une décision de halakha. Tout passe par textContent, jamais par du HTML.

const perState = { id: null, phase: null, filter: 'all', direct: false };

function perNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function perHebrew(tag, text, className) {
    const el = perNode(tag, className, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}

// Le jour et le lieu de l'accueil (le jour hébraïque change à la sortie des étoiles) ; sans eux, le jour de l'appareil.
function perDay() {
    try {
        if (typeof homeDay === 'function') {
            const d = homeDay();
            return { fixed: d.ctx.fixed, israel: d.israel };
        }
    } catch (e) { /* on se rabat sur l'appareil */ }
    const d = Clock.date();
    return { fixed: CalendarYearCore.gregorianToFixed(d.getFullYear(), d.getMonth() + 1, d.getDate()), israel: typeof profileIsrael === 'function' ? profileIsrael(null) : false };
}

function perCtx(day) {
    const d = day || perDay();
    return {
        rite: typeof riteFull === 'function' ? riteFull() : 'sefarade',
        sex: typeof profileGender === 'function' ? profileGender() : null,
        israel: d.israel, fixed: d.fixed
    };
}

function perDateText(fixed) {
    const h = HebrewCalendarCore.hebrewFromFixed(fixed);
    const greg = hcalGregorianText(fixed, { weekday: undefined, day: 'numeric', month: 'short', year: 'numeric' });
    return h.day + ' ' + hcalMonthName(h.year, h.month) + ' (' + greg + ')';
}

function perRangeText(range) {
    if (range.start === range.end) return t('tools.per_dates_one', { start: perDateText(range.start) });
    return t('tools.per_dates', { start: perDateText(range.start), end: perDateText(range.end) });
}

// Le nom de l'occurrence quand une période en regroupe plusieurs : « Jeûne du 10 Tévet », « Roch 'Hodech Kislev ». Sinon vide.
function perOccName(range) {
    const p = PeriodsCore.periodById(range.id);
    if (range.feast && p && p.feasts && p.feasts.length > 1) return t('tools.hcal_f_' + range.feast + '_name');
    if (range.month) return t('tools.per_rc_of', { month: hcalMonthName(range.year, range.month) });
    if (p && p.kind === 'shabbatot') return range.phases.map(ph => tx(p.phases.filter(x => x.id === ph.id)[0].fr)).join(' · ');
    return '';
}

function perWhenText(s) {
    if (s.state === 'active') return t('tools.per_state_active');
    if (s.daysTo === 1) return t('tools.per_in_one_day');
    return t('tools.per_in_days', { n: s.daysTo });
}

function toolPeriodsInit() {
    perState.id = null;
    perState.direct = false;
    perRender();
}

// Ouvre une période (depuis la carte de l'écran Aujourd'hui) ; « retour » revient alors à l'écran d'où l'on vient.
function openPeriod(id, from) {
    openTool('periods', from);
    perState.direct = true;
    perPick(id);
}

// Les jours de mémoire et d'indépendance d'Israël, ouverts depuis le drapeau de « La roue de l'année ».
function openIsraelDays(from) { openPeriod('yomimisrael', from); }
// Tou BéAv, ouvert depuis les vignes de « La roue de l'année ».
function openTouBeav(from) { openPeriod('toubeav', from); }

// Hors saison, l'écran d'une fête (Pessah, Pourim, Souccot…) commence ainsi : dans combien de jours elle vient, ses dates, ce qu'elle est. L'écran ajoute ensuite ce que l'on y fait.
// `o` : { feast : la fête de HebrewCalendarCore dont on donne la date (sinon, celle de la période), to : la fête qui ferme la durée, period : la fiche de PeriodsData, intro : un texte à la place de celui de la fiche, screen }.
function feastAhead(body, o) {
    const day = perDay(), ctx = perCtx(day);
    let range = null;
    if (o.feast) {
        const h = HebrewCalendarCore.hebrewFromFixed(day.fixed);
        (h ? [h.year, h.year + 1] : []).forEach(y => {
            const all = HebrewCalendarCore.feastsOf(y, day.israel), first = all.find(f => f.id === o.feast), last = all.find(f => f.id === (o.to || o.feast));
            if (!range && first && last && last.last >= day.fixed) range = { id: o.period, start: first.fixed, end: last.last };
        });
    } else {
        const s = PeriodsCore.stateOf(o.period, day.fixed, ctx);
        range = s && s.range;
    }
    if (range) {
        const n = range.start - day.fixed, name = o.feast ? '' : perOccName(range);
        body.appendChild(perNode('p', 'fast-phase', (name ? name + ' · ' : '') + perWhenText({ state: n > 0 ? 'upcoming' : 'active', daysTo: n })));
        body.appendChild(perNode('p', 'han-note feast-dates', perRangeText(range)));
    }
    const view = o.intro ? null : PeriodsCore.view(o.period, { rite: ctx.rite, sex: ctx.sex });
    body.appendChild(linkedEl('p', 'han-note', o.intro || view.lead, o.screen));
}

function periodsBack() {
    if (perState.id && !perState.direct) { perShowList(); return; }
    toolBack('periods');
}

function perShowList() {
    perState.id = null;
    perState.direct = false; // on est maintenant dans la liste : le bouton rond ramène à l'écran d'où l'on venait
    perRender();
    const screen = toolEl('screen-tool-periods');
    if (screen) screen.scrollTop = 0;
}

function perPick(id) {
    if (!PeriodsCore.periodById(id)) return;
    const s = PeriodsCore.stateOf(id, perDay().fixed, perCtx());
    perState.id = id;
    // La sous-période en cours, sinon la première de la prochaine occurrence (pour les Chabbatot particuliers : le prochain), sinon la vue choisit la première.
    perState.phase = s && s.phase ? s.phase : (s && s.range.phases[0] ? s.range.phases[0].id : null);
    perState.filter = 'all';
    perRender();
    const screen = toolEl('screen-tool-periods');
    if (screen) screen.scrollTop = 0;
}

function perRender() {
    const body = toolEl('tool-per-body');
    toolClear(body);
    body.appendChild(perRiteBar());
    if (perState.id) perRenderDetail(body); else perRenderList(body);
}

// Le rite : une bande de trois choix, celle du Guide des bénédictions. C'est le rite du profil (Réglages) : le changer ici le change partout.
function perRiteBar() {
    const wrap = perNode('div', 'per-rite');
    wrap.appendChild(perNode('span', 'tool-small', t('tools.per_rite_label')));
    const bar = perNode('div', 'ben-rites');
    bar.id = 'per-rites';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('tools.per_rite_aria'));
    const current = perCtx().rite;
    PeriodsData.RITE_ORDER.forEach(id => {
        const btn = perNode('button', 'ben-rite', PeriodsData.RITES[id].short);
        btn.type = 'button';
        btn.dataset.rite = id;
        btn.setAttribute('aria-pressed', id === current ? 'true' : 'false');
        btn.onclick = () => { if (typeof riteSet === 'function') riteSet(id); if (typeof homeRefresh === 'function') homeRefresh(); perRender(); };
        bar.appendChild(btn);
    });
    wrap.appendChild(bar);
    return wrap;
}

// --- La liste des périodes -------------------------------------------------------------------------------------------------------------------------------

function perRenderList(body) {
    const ctx = perCtx();
    const states = PeriodsCore.listView(ctx.fixed, ctx);
    const sections = [
        { id: 'now', title: t('tools.per_section_now'), items: states.filter(s => s.state !== 'upcoming') },
        { id: 'next', title: t('tools.per_section_next'), items: states.filter(s => s.state === 'upcoming') }
    ];
    sections.forEach(sec => {
        if (!sec.items.length) return;
        body.appendChild(perNode('h4', 'per-group', sec.title));
        const list = perNode('div', 'per-list');
        sec.items.forEach(s => list.appendChild(perCard(s)));
        body.appendChild(list);
    });
    body.appendChild(perNode('p', 'tool-small per-disclaimer', t('tools.per_disclaimer')));
}

function perCard(s) {
    const p = PeriodsCore.periodById(s.id);
    const card = perNode('button', 'per-card' + (s.state === 'active' ? ' is-active' : ''));
    card.type = 'button';
    card.id = 'per-card-' + s.id;
    card.setAttribute('aria-label', t('tools.per_open_aria', { name: tx(p.fr) }));
    const head = perNode('div', 'per-card-head');
    head.appendChild(perNode('strong', 'per-card-name', tx(p.fr)));
    head.appendChild(perHebrew('span', p.he, 'per-card-he'));
    card.appendChild(head);
    const occ = perOccName(s.range);
    if (occ) card.appendChild(perNode('span', 'per-occ', occ));
    const meta = perNode('div', 'per-card-meta');
    const when = s.state === 'soon' ? t('tools.per_state_soon') + ' · ' + perWhenText(s) : perWhenText(s);
    meta.appendChild(perNode('span', 'per-badge per-badge-' + s.state, when));
    meta.appendChild(perNode('span', 'tool-small', perRangeText(s.range)));
    card.appendChild(meta);
    card.appendChild(perNode('span', 'tool-small', tx(p.sum)));
    card.onclick = () => perPick(s.id);
    return card;
}

// --- Le détail d'une période -----------------------------------------------------------------------------------------------------------------------------

function perChip(id, label, pressed, onClick) {
    const btn = perNode('button', 'tool-history-chip', label);
    btn.type = 'button';
    btn.id = id;
    btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    btn.onclick = onClick;
    return btn;
}

function perRenderDetail(body) {
    const ctx = perCtx();
    const view = PeriodsCore.view(perState.id, { rite: ctx.rite, sex: ctx.sex, phase: perState.phase, filter: perState.filter });
    const state = PeriodsCore.stateOf(perState.id, ctx.fixed, ctx);

    // Ouvert depuis l'écran Aujourd'hui, le bouton rond ramène à Aujourd'hui : ce lien mène à la liste des périodes.
    // Ouvert depuis la liste, il ferait double emploi avec le bouton rond : on ne l'affiche pas.
    if (perState.direct) {
        const back = perNode('button', 'final-link per-back', '‹ ' + t('tools.per_all_periods'));
        back.type = 'button';
        back.id = 'per-back-list';
        back.onclick = perShowList;
        body.appendChild(back);
    }

    const head = perNode('div', 'per-head');
    head.appendChild(perNode('h3', 'per-title', tx(view.fr)));
    head.appendChild(perHebrew('span', view.he, 'per-card-he'));
    body.appendChild(head);
    body.appendChild(perNode('p', 'tool-small', view.lead));
    // Chabbat : la liste complète des 39 travaux est dans l'écran des commandements ; on y mène, et son Retour ramène ici.
    if (view.id === 'chabbat') {
        const link = perNode('button', 'action-btn-wide per-melakhot-link', t('tools.per_melakhot_link'));
        link.type = 'button';
        link.id = 'per-melakhot-link';
        link.onclick = () => { openTool('commandments', 'screen-tool-periods'); if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('shabbat'); };
        body.appendChild(link);
    }
    // Souccot : le guide de construction de la soucca, toute l'année.
    if (view.id === 'souccot' && typeof openSoucca === 'function') {
        const link = perNode('button', 'action-btn-wide per-soucca-link', t('soucca.title'));
        link.type = 'button';
        link.onclick = () => openSoucca('screen-tool-periods');
        body.appendChild(link);
    }
    if (state) {
        const occ = perOccName(state.range);
        if (occ) body.appendChild(perNode('p', 'per-occ', occ));
        body.appendChild(perNode('p', 'tool-small per-dates', perRangeText(state.range)));
        if (view.until) body.appendChild(perNode('p', 'tool-small per-dates', t('tools.per_until', { until: view.until })));
    }

    // Les sous-périodes : un choix, avec leurs dates ; celle qui est en cours est signalée. Les Chabbatot particuliers sont rangés par date, chacun avec la sienne.
    if (view.phases.length) {
        const own = view.kind === 'shabbatot';
        const dates = own ? PeriodsCore.phaseRanges(perState.id, ctx.fixed, ctx)
            : (state ? state.range.phases.reduce((m, x) => { m[x.id] = x; return m; }, {}) : {});
        const now = state ? state.phasesNow : [];
        const phases = view.phases.slice();
        if (own) phases.sort((a, b) => (dates[a.id] ? dates[a.id].start : Infinity) - (dates[b.id] ? dates[b.id].start : Infinity));
        const chips = perNode('div', 'tool-history-chips');
        chips.setAttribute('role', 'group');
        chips.setAttribute('aria-label', t('tools.per_phase_aria'));
        phases.forEach(ph => {
            let label = ph.short;
            if (own && dates[ph.id]) label += ' · ' + hcalGregorianText(dates[ph.id].start, { weekday: undefined, day: 'numeric', month: 'short', year: undefined });
            if (now.indexOf(ph.id) >= 0) label += ' · ' + t('tools.per_phase_now');
            chips.appendChild(perChip('per-phase-' + ph.id, label, ph.id === view.phase, () => { perState.phase = ph.id; perRender(); }));
        });
        body.appendChild(chips);
        const sub = dates[view.phase];
        const info = view.phases.filter(x => x.id === view.phase)[0];
        if (sub && info) body.appendChild(perNode('p', 'tool-small per-dates', info.fr + ' : ' + perRangeText(sub)));
    }

    // Le filtre par statut.
    body.appendChild(uiLevelFilter({
        items: PeriodsData.FILTERS.map(f => ({ id: f, label: t('tools.per_filter_' + f) })),
        current: perState.filter,
        prefix: 'per-filter-',
        aria: t('tools.per_filter_aria'),
        onPick: f => { perState.filter = f; perRender(); }
    }));

    if (!view.groups.length) body.appendChild(perNode('p', 'tool-small', t('tools.per_empty')));
    view.groups.forEach(g => {
        body.appendChild(perNode('h4', 'per-group', g.grp));
        const rows = perNode('div', 'tool-rows');
        g.items.forEach(item => rows.appendChild(perRule(item)));
        body.appendChild(rows);
    });

    if (view.days.length) {
        body.appendChild(perNode('h4', 'per-group', t('tools.per_days_title')));
        const rows = perNode('div', 'tool-rows');
        view.days.forEach(d => {
            const row = perNode('div', 'tool-row per-day');
            row.appendChild(perNode('strong', '', d.fr));
            row.appendChild(perNode('span', 'per-note', d.text));
            if (d.src) row.appendChild(perSrcEl(d.src));
            rows.appendChild(row);
        });
        body.appendChild(rows);
    }
    body.appendChild(perNode('p', 'tool-small per-disclaimer', t('tools.per_disclaimer')));
}

// La ligne Source d'une règle : les versets, le Talmud et la Michna reconnus sont des liens.
function perSrcEl(src) {
    if (typeof sourceLine === 'function') return sourceLine('small', 'per-src', 'tools.per_src', src, 'screen-tool-periods');
    return perNode('small', 'per-src', t('tools.per_src', { src: src }));
}

// Une règle : le statut (symbole et mot : jamais la couleur seule), l'énoncé, la précision, l'usage des autres rites, la source.
function perRule(item) {
    const S = PeriodsData.STATUS[item.st];
    const row = perNode('div', 'tool-row per-rule per-rule-' + item.st);
    row.id = 'per-rule-' + item.id;
    const head = perNode('div', 'per-rule-head');
    const mark = perNode('span', 'per-mark per-mark-' + item.st, S.symbol);
    mark.setAttribute('aria-hidden', 'true');
    head.appendChild(mark);
    head.appendChild(perNode('strong', 'per-rule-text', item.fr));
    head.appendChild(perNode('span', 'per-status per-status-' + item.st, S.fr));
    row.appendChild(head);
    if (item.note) row.appendChild(perNode('span', 'per-note', item.note));
    item.others.forEach(o => {
        const names = o.rites.map(r => PeriodsData.RITES[r].fr).join(', ');
        const st = PeriodsData.STATUS[o.st];
        const line = perNode('small', 'per-others', t('tools.per_others') + ' — ' + t('tools.per_other_line', { rites: names, status: st ? st.fr.toLowerCase() : '' }) + (o.note ? ' (' + o.note + ')' : ''));
        row.appendChild(line);
    });
    if (item.src) row.appendChild(perSrcEl(item.src));
    return row;
}

// --- La carte de l'écran Aujourd'hui ------------------------------------------------------------------------------------------------------------------
// Une carte par période en cours (ou qui commence demain) : [{ id, label, value, sub }]. `day` est celui de homeDay().
function periodsTodayCards(day) {
    const ctx = perCtx({ fixed: day.ctx.fixed, israel: day.israel });
    // Un Chabbat particulier remplace la carte du Chabbat ordinaire : sa fiche renvoie aux règles de Chabbat, qui restent valables.
    const states = PeriodsCore.todayView(ctx.fixed, ctx);
    const special = states.some(x => x.id === 'chabbatot');
    return states.filter(x => !(special && x.id === 'chabbat')).map(s => {
        const p = PeriodsCore.periodById(s.id);
        const v = PeriodsCore.view(s.id, { rite: ctx.rite, sex: ctx.sex, phase: s.phase });
        let sub;
        if (s.state === 'active') {
            const ph = v.phases.filter(x => x.id === v.phase)[0];
            sub = p.kind === 'shabbatot' ? perOccName(s.range) : (ph ? tx(ph.fr) : (perOccName(s.range) || tx(v.until || p.sum)));
        } else sub = perWhenText(s);
        return { id: s.id, label: t(s.state === 'active' ? 'tools.per_card_label' : 'tools.per_card_soon'), value: tx(p.fr), sub: sub };
    });
}
