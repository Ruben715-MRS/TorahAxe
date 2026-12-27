// =========================================================================
// === TORAHAXE — LES WIDGETS DE L'IPHONE (le lien entre l'app et le widget) ===
// =========================================================================
// Les widgets (ios/App/TorahAxeWidgets, en Swift) ne calculent rien : ils lisent un fichier que l'app prépare ici avec js/widgetDataCore.js,
// à l'ouverture, à chaque retour au premier plan, et quand le lieu ou une opinion des Zmanim change (zmWrite, js/app/zmanim.js). Le fichier
// est déposé par le plugin natif WidgetBridge (ios/App/App/WidgetBridgePlugin.swift) dans l'espace partagé de l'app et de ses widgets
// (App Group « group.com.torahaxe.app »), puis iOS redessine les widgets.
//
// Toucher un widget ouvre l'app sur un lien torahaxe://widget/<écran>. Le lien est reçu par l'app native (SceneDelegate), qui le garde et
// prévient la page (événement « axewidgetroute ») ; la page le reprend avec WidgetBridge.takeRoute(). Le même lien arrive aussi par le plugin
// App (appUrlOpen) : on prend le premier des deux, et l'écran ne s'ouvre qu'une fois.
// La langue de l'application est jointe aux données (`lang`) : les textes écrits dans les widgets eux-mêmes la suivent (axe(…), PrayerActivityAttributes.swift).
// Écrans : today (l'accueil), zmanim, shabbat (les Zmanim, vue Chabbat), daf, tehilim, mishna, mitsva (l'étude du jour), omer (le compte),
// dates (les dates personnelles), calendar (le calendrier hébraïque), quote (la fiche de la citation du jour).
// Sur le web (PWA), il n'y a pas de widget : tout ce fichier est sans effet.

const WIDGET_DAYS = 30;
let widgetParashot = null;        // data/torah/parashot.json, chargé une fois
let widgetHaftarot = null;        // data/torah/haftarot.json, chargé une fois
let widgetHilloulot = null;       // data/hilloulot/hilloulot.json (ses entrées), chargé une fois
let widgetTimer = null;
let widgetLastRoute = { route: null, at: 0 };

function widgetPlugin() {
    const c = window.Capacitor;
    return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.WidgetBridge ? c.Plugins.WidgetBridge : null;
}

function widgetFetchJson(url) {
    return fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
}

let widgetTanya = null;   // { daily, book } : la leçon quotidienne du Tanya (data/sefarim/tanya)
let widgetRambam = null;  // { days, book } : les 3 chapitres du jour du Rambam (data/sefarim/rambam/daily3.json, scripts/build_rambam_daily.js)

function widgetLoadData() {
    const jobs = [];
    if (typeof quoteLoad === 'function') jobs.push(quoteLoad());   // les citations (js/app/quote.js) pour le widget « Citation du jour »
    if (!widgetParashot) jobs.push(widgetFetchJson('data/torah/parashot.json').then(d => { widgetParashot = d && d.parashot ? d.parashot : null; }));
    // Le Tanya (la leçon du jour) et le Rambam (les 3 chapitres du jour) : leurs tableaux de jours et la structure des livres (pour nommer les parties).
    if (!widgetTanya || !widgetRambam) jobs.push(Promise.all([widgetFetchJson('data/sefarim/tanya/daily.json'), widgetFetchJson('data/sefarim/rambam/daily3.json'), widgetFetchJson('data/sefarim/index.json')]).then(([tanyaDaily, rambamDaily, index]) => {
        const books = index && Array.isArray(index.books) ? index.books : [];
        const tanya = books.find(b => b && b.id === 'tanya');
        const rambam = books.find(b => b && b.id === 'rambam');
        widgetTanya = tanyaDaily && tanya ? { daily: tanyaDaily, book: tanya } : null;
        widgetRambam = rambamDaily && Array.isArray(rambamDaily.days) && rambam ? { days: rambamDaily.days, book: rambam } : null;
    }));
    if (!widgetHaftarot) jobs.push(widgetFetchJson('data/torah/haftarot.json').then(d => { widgetHaftarot = d; }));
    // hilloulot.json (dates vérifiées), complété des maîtres du fichier des tombeaux qui ont un jour et un mois précis (js/kevarimCore.js).
    if (!widgetHilloulot) jobs.push(Promise.all([UI_LANG === LanguageCore.BASE ? widgetFetchJson('data/hilloulot/hilloulot.json') : translationFetch('hilloulot/hilloulot.json'), widgetFetchJson('data/kevarim/kevarim.json'), translationFetch('kevarim/names.json')]).then(([d, k, names]) => {
        const base = d && Array.isArray(d.entries) ? d.entries : null;
        if (names && k) (k.entries || []).forEach(e => { if (names[e.id]) [e.fr, e.bio] = names[e.id]; });   // comme l'écran Tombeaux (js/app/kevarim.js)
        const extra = k && Array.isArray(k.entries) && typeof KevarimCore !== 'undefined' ? KevarimCore.hilloulot(k.entries) : [];
        widgetHilloulot = base ? base.concat(extra) : (extra.length ? extra : null);
    }));
    return Promise.all(jobs);
}

function widgetReadPlace() {
    try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; }
}

function widgetDeviceTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}

// L'apparence des widgets : auto (le mode du système), light ou dark. Réglage propre aux widgets, gardé sur l'appareil et envoyé aux widgets
// avec leurs données (champ « appearance »). Sans choix enregistré : auto.
const WIDGET_THEME_KEY = 'torahaxe_widget_theme_v1';

function widgetThemeGet() {
    try { return WidgetDataCore.appearanceOf(localStorage.getItem(WIDGET_THEME_KEY)); } catch (e) { return 'auto'; }
}

function widgetThemeSet(value) {
    try { localStorage.setItem(WIDGET_THEME_KEY, WidgetDataCore.appearanceOf(value)); } catch (e) { /* valable pour cette séance */ }
    widgetsRefresh();
    if (typeof apRender === 'function') apRender();
}

// Réglages › Apparence des widgets : visible seulement dans l'app iPhone (le web n'a pas de widget).
function widgetThemeRender(body) {
    if (!widgetPlugin()) return;
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('widgets.theme_label');
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('widgets.theme_label'));
    const current = widgetThemeGet();
    ['auto', 'light', 'dark'].forEach(value => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t('widgets.theme_' + value);
        b.className = current === value ? 'active' : '';
        b.setAttribute('aria-pressed', current === value ? 'true' : 'false');
        b.onclick = () => widgetThemeSet(value);
        seg.appendChild(b);
    });
    group.append(label, seg);
    uiHelp(label, t('widgets.theme_note'));
    body.appendChild(group);
}

// L'aperçu de l'alerte, à l'image de la carte de l'écran verrouillé (ios/App/TorahAxeWidgets/PrayerActivityWidget.swift).
function prayerActivityPreview() {
    const box = uiNode('figure', 'pa-preview');
    box.appendChild(uiNode('figcaption', '', t('widgets.prayer_activity_preview')));
    const card = uiNode('div', 'pa-card');
    card.setAttribute('aria-hidden', 'true');
    const top = uiNode('div', 'pa-line');
    top.append(uiNode('span', 'pa-app', t('app_name')), uiNode('span', 'pa-done', '✓ ' + t('widgets.prayer_activity_done')));
    const main = uiNode('div', 'pa-line');
    const text = uiNode('span', 'pa-text');
    text.append(uiNode('strong', '', t('widgets.prayer_activity_sample_name')), uiNode('span', '', t('widgets.prayer_activity_sample_end')));
    const time = uiNode('span', 'pa-time');
    main.append(text, time);
    card.append(top, main, uiNode('div', 'pa-bar'));
    box.appendChild(card);
    return { box: box, time: time };
}

// Réglages › Lieu et rappels. Réglage natif : l'arrêt annule immédiatement les activités programmées, même sans recalcul des Zmanim.
function widgetPrayerActivitiesRender(body) {
    const plugin = widgetPlugin();
    if (!plugin || typeof plugin.prayerActivitiesStatus !== 'function') return;
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('widgets.prayer_activity_label');
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', label.textContent);
    const note = document.createElement('p');   // seulement quand quelque chose empêche la fonction
    note.className = 'modal-desc';
    note.setAttribute('role', 'status');
    note.hidden = true;
    const say = text => { note.textContent = text || ''; note.hidden = !text; };
    const about = uiNode('p', '');
    const preview = prayerActivityPreview();
    const explain = minutes => {
        const period = t(minutes === 60 ? 'widgets.prayer_activity_period_hour' : 'widgets.prayer_activity_period_minutes', { minutes });
        about.textContent = t('widgets.prayer_activity_note', { period });
        preview.time.textContent = minutes + ':00';
    };
    explain(60);
    // La durée ne se choisit que quand les activités sont activées.
    const durationBox = document.createElement('div');
    durationBox.hidden = true;
    const durationLabel = document.createElement('div');
    durationLabel.className = 'settings-label';
    durationLabel.style.marginTop = '14px';
    durationLabel.textContent = t('widgets.prayer_activity_duration');
    const durationSeg = document.createElement('div');
    durationSeg.className = 'segmented';
    durationSeg.setAttribute('role', 'group');
    durationSeg.setAttribute('aria-label', durationLabel.textContent);
    const durations = [15, 30, 45, 60];
    const durationButtons = durations.map(minutes => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = t(minutes === 60 ? 'widgets.prayer_activity_hour' : 'widgets.prayer_activity_minutes', { minutes });
        button.onclick = async () => {
            durationButtons.forEach(b => { b.disabled = true; });
            try {
                update(await plugin.setPrayerActivities({ minutes }));
            } catch (e) {
                say(t('widgets.prayer_activity_error'));
            }
            durationButtons.forEach(b => { b.disabled = false; });
        };
        durationSeg.appendChild(button);
        return button;
    });
    durationBox.append(durationLabel, durationSeg);
    const buttons = [false, true].map(enabled => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = t(enabled ? 'widgets.prayer_activity_on' : 'widgets.prayer_activity_off');
        button.disabled = true;
        button.onclick = async () => {
            buttons.forEach(b => { b.disabled = true; });
            try {
                update(await plugin.setPrayerActivities({ enabled }));
                if (enabled) widgetsRefresh();
            } catch (e) {
                say(t('widgets.prayer_activity_error'));
                buttons.forEach(b => { b.disabled = false; });
            }
        };
        seg.appendChild(button);
        return button;
    });
    function update(status) {
        if (!status || !status.supported) {
            say(t('widgets.prayer_activity_unsupported'));
            buttons.forEach(b => { b.disabled = true; });
            return;
        }
        buttons.forEach((b, i) => {
            const active = !!status.enabled === !!i;
            b.className = active ? 'active' : '';
            b.setAttribute('aria-pressed', String(active));
            b.disabled = !!i && !status.authorized;
        });
        const minutes = status.minutes || 60;
        durationBox.hidden = !status.enabled || !status.authorized;
        durationButtons.forEach((b, i) => {
            const active = durations[i] === minutes;
            b.className = active ? 'active' : '';
            b.setAttribute('aria-pressed', String(active));
        });
        explain(minutes);
        say(status.authorized ? '' : t('widgets.prayer_activity_permission'));
    }
    group.append(label, seg, durationBox, note);
    uiHelp(label, [about, t('widgets.prayer_activity_limits'), preview.box]);
    body.appendChild(group);
    plugin.prayerActivitiesStatus().then(update).catch(() => { say(t('widgets.prayer_activity_error')); });
}

function widgetStudyOn(kind) {
    return typeof studyCardOn === 'function' ? studyCardOn(kind) : kind !== 'mitsva';
}

// La mitsva du jour d'un jour fixe : le premier commandement de la leçon (comme la carte de l'accueil), ou null.
function widgetMitsvaItems(fixed) {
    if (typeof MitsvaOfDayCore === 'undefined' || typeof CommandmentsCore === 'undefined') return null;
    const HC = HebrewCalendarCore;
    const m = MitsvaOfDayCore.of(fixed, { yearOf: f => HC.hebrewFromFixed(f).year, shevat16: y => HC.hebrewToGregorian(y, 'Shevat', 16).fixed },
        CommandmentsCore.list613('pos'), CommandmentsCore.list613('neg'));
    return m && m.items && m.items.length ? m.items : null;
}

function widgetMitsvaOf(fixed) {
    const items = widgetMitsvaItems(fixed);
    if (!items) return null;
    const c = items[0];
    const others = items.length - 1;
    const more = others > 0 ? ' · ' + (others === 1 ? t('study.mitsva_more_one') : t('study.mitsva_more_many', { n: others })) : '';
    return { text: c.text, sub: t(c.kind === 'pos' ? 'study.mitsva_pos' : 'study.mitsva_neg', { n: c.n }) + ' · ' + translationRef(c.ref) + more };
}

function widgetMishnaOf(fixed) {
    if (typeof MishnaYomiCore === 'undefined') return null;
    const my = MishnaYomiCore.forFixed(fixed);
    return my ? { text: translationRef(MishnaYomiCore.label(my)), sub: t('mishnayomi.card_sub_short', { n: my.daysLeft }) } : null;
}

// La haftara d'un Chabbat (rite séfarade quand il diffère), comme l'écran Zmanim.
function widgetHaftaraOf(civil, israel) {
    if (!widgetHaftarot || typeof HaftarotCore === 'undefined') return null;
    const date = new Date(civil.year, civil.month - 1, civil.day);
    const sab = HaftarotCore.sabbathInfo(TorahCore.parashaForDate(null, date, israel), widgetHaftarot, date);
    const refs = sab && sab.haftara ? (sab.haftara.s || sab.haftara.a) : null;
    return refs && refs.length ? HaftarotCore.refsLabel(refs) : null;
}

// Le nom d'un livre du Rambam : son nom français, ou le mot entre parenthèses quand il y en a un (« Déot », « Techouva »), plus court. L'article est gardé : « Le vol », « Les rois et les guerres ».
// Le nom d'une partie du Rambam ou du Tanya : `works` de ui/<langue>.js, à part de `names`, dont se sert la recherche des références.
function widgetBookName(part) { return ((uiPack() || {}).works || {})[part.fr] || part.fr; }
function widgetRambamName(part) {
    const name = widgetBookName(part), m = name.match(/\(([^)]+)\)/);
    return m ? m[1] : name;
}

// Les 3 chapitres du jour : [{ part, name, from, to }] (les quatre premiers jours du cycle valent une partie entière : from et to nuls), ou null.
function widgetRambamSegments(day) {
    const segs = widgetRambam && widgetRambam.days[day - 1];
    if (!segs || !segs.length) return null;
    return segs.map(s => ({ part: s[0], name: widgetRambamName(widgetRambam.book.parts[s[0]]), from: s.length > 1 ? s[1] : null, to: s.length > 1 ? s[2] : null }));
}

// « Déot 1-2 » ; « Fondements de la Torah 10 · Déot 1-2 » quand le jour passe d'un livre au suivant.
function widgetRambamLabel(segs) {
    return segs.map(g => (g.from === null ? g.name : g.name + ' ' + (g.from === g.to ? g.from : g.from + '-' + g.to))).join(' · ');
}

// Les rangs (début, fin exclue) de ces chapitres dans le texte du Rambam de la Bibliothèque.
function widgetRambamRange(segs) {
    const book = widgetRambam.book;
    const first = segs[0], last = segs[segs.length - 1];
    const sizes = k => book.parts[k].chapters;
    const startOf = g => SefarimCore.rankOf(book, { part: g.part, chapter: g.from === null ? 0 : g.from - 1, para: 0 });
    const endOf = g => {
        const chs = sizes(g.part);
        const to = g.to === null ? chs.length : Math.min(g.to, chs.length);
        return SefarimCore.rankOf(book, { part: g.part, chapter: to - 1, para: 0 }) + chs[to - 1];
    };
    return { from: startOf(first), to: endOf(last) };
}

// Les études quotidiennes que le widget « Étude du jour » ajoute au Daf, aux Téhilim, à la Michna et à la mitsva : Rambam, Tanya, Houmach, 'Hafets 'Haïm.
// Le Rambam : seule la place dans le cycle est connue (pas le détail des chapitres du jour). Le Tanya : la leçon du jour, nommée par sa partie et son chapitre.
function widgetCyclesOf(fixed, israel) {
    if (typeof CyclesCore === 'undefined') return null;
    const out = {};
    const opts = { israel: !!israel };
    const r = CyclesCore.state('rambam3', fixed, opts);
    if (r) {
        const segs = widgetRambamSegments(r.day);
        out.rambam = { text: segs ? widgetRambamLabel(segs) : t('widgets.rambam_text', { day: r.day, length: r.length }), sub: t('widgets.rambam_sub', { day: r.day, length: r.length, left: r.daysLeft }) };
    }
    const ty = CyclesCore.state('tanya', fixed, opts);
    if (ty) {
        let text = t('widgets.tanya_day', { day: ty.day, length: ty.length });
        if (widgetTanya && typeof SefarimCore !== 'undefined' && typeof sefHebrewDate === 'function') {
            const lesson = SefarimCore.tanyaLesson(widgetTanya.daily, sefHebrewDate(fixed));
            const part = lesson ? widgetTanya.book.parts[lesson.from.part] : null;
            if (part) text = widgetBookName(part) + (part.unit ? ' · ' + tx(part.unit) + ' ' + (lesson.from.chapter + 1) : '');
        }
        out.tanya = { text: text, sub: t('widgets.tanya_sub', { day: ty.day, length: ty.length }) };
    }
    const h = CyclesCore.state('houmach', fixed, opts);
    if (h && h.extra && h.extra.parasha && widgetParashot) {
        const names = h.extra.parasha.map(k => widgetParashot[k]).filter(Boolean).map(x => x.fr);
        if (names.length) out.houmach = { text: names.join(' – '), sub: h.extra.left > 0 ? t(h.extra.left === 1 ? 'cycles.left_one' : 'cycles.left_many', { n: h.extra.left }) : t('widgets.houmach_last') };
    }
    const chem = typeof chemTodayLesson === 'function' ? chemTodayLesson(fixed) : null;
    if (chem) out.chemirat = { text: tx(chem.day.titre), sub: t('chemirat.position', { n: chem.position.day, total: chem.total, cycle: chem.position.cycle }) };
    return out;
}

// Les données des widgets, avec les textes de l'interface (ui/fr.json).
function widgetBuild() {
    const HC = HebrewCalendarCore;
    const israelOpt = typeof profileDomicile === 'function' && profileDomicile() ? profileDomicile() === 'israel' : undefined;
    const data = WidgetDataCore.build({
        place: widgetReadPlace(),
        israel: israelOpt,
        opts: typeof zmStoredOpts === 'function' ? zmStoredOpts() : {},
        nowMs: Date.now(),
        days: WIDGET_DAYS,
        deviceTz: widgetDeviceTz(),
        parashot: widgetParashot,
        tehilimPlan: tehilimPlan(),
        mishnaOf: widgetMishnaOf,
        mitsvaOf: widgetMitsvaOf,
        cyclesOf: fixed => widgetCyclesOf(fixed, israelOpt),
        haftaraOf: widgetHaftaraOf,
        hilloulot: widgetHilloulot,
        quoteOf: (fixed, h) => (typeof quoteData !== 'undefined' && quoteData ? QuoteOfDayCore.pick(fixed, quoteData, h) : null),
        dates: typeof datesStore === 'function' ? datesStore().items : [],
        rite: typeof riteGet === 'function' ? riteGet() : 'sefarade',
        text: {
            locale: uiLocale(), tr: s => tx(s), ref: s => translationRef(s),
            today: tx('Aujourd\'hui'), tomorrow: tx('Demain'), inDays: tx('Dans {n} jours'), shabbat: tx('Chabbat'),
            month: (year, id) => t('tools.hcal_month_' + HC.monthLabelId(year, id)),
            feast: id => t('tools.hcal_f_' + id + '_name'),
            roshChodesh: t('tools.hcal_roch_hodesh'),
            tachanun: { yes: t('tools.zm_tachanun'), morning: t('tools.zm_tachanun_morning'), no: t('tools.zm_no_tachanun') },
            dafSiyum: n => (n === 0 ? t('tools.zm_daf_siyum_today') : t('tools.zm_daf_siyum', { n: n })),
            tehilimWeekday: wd => t('tehilim.week_sub', { day: t('tehilim.wd_' + wd) }),
            tehilimDay: n => t('tools.zm_tehilim_day', { n: n }),
            omerCount: n => (typeof ZmanimReminderCore !== 'undefined' ? ZmanimReminderCore.omerCount(n, (k, p) => t(k, p)) : n + ' jours'),
            dateShort: type => t('dates.short_' + type, { term: typeof datesTerm === 'function' ? datesTerm() : 'Hazkara' }),
            dateYears: (item, n) => t(item.type === 'hazkara' ? 'dates.years_hazkara' : 'dates.years_other', { n: n })
        }
    });
    // Les cartes d'étude masquées dans Réglages › Cartes d'étude du jour le sont aussi dans le widget.
    data.studyCards = { daf: widgetStudyOn('daf'), tehilim: widgetStudyOn('tehilim'), mishna: widgetStudyOn('mishna'), mitsva: widgetStudyOn('mitsva'), chemirat: widgetStudyOn('chemirat') };
    data.appearance = widgetThemeGet();
    return data;
}

// Recalcule et envoie les données aux widgets. Regroupe les appels rapprochés (plusieurs réglages changés d'affilée).
function widgetsRefresh() {
    if (!widgetPlugin()) return;
    clearTimeout(widgetTimer);
    widgetTimer = setTimeout(() => {
        widgetLoadData().then(() => {
            const plugin = widgetPlugin();
            if (!plugin) return;
            try {
                plugin.setData({ json: JSON.stringify(widgetBuild()), lang: UI_LANG }).catch(() => { /* App Group absent : rien à faire */ });
            } catch (e) { /* un calcul impossible ne doit jamais gêner l'app */ }
        });
    }, 300);
}

// --- Les liens des widgets ------------------------------------------------------------------------------------------------------------------
function widgetRouteOf(url) {
    const m = /^torahaxe:\/\/widget\/([a-z]+)/.exec(String(url || ''));
    return m ? m[1] : null;
}

// Le jour de l'accueil (le lieu des Zmanim, sinon l'appareil) : celui des cartes d'étude.
function widgetToday() {
    return typeof homeDay === 'function' ? homeDay() : null;
}

const WIDGET_ROUTES = {
    quote: () => {
        const day = widgetToday();
        if (!day || typeof quoteLoad !== 'function' || typeof quoteToday !== 'function') return false;
        quoteLoad().then(() => {
            const c = quoteToday(day.fixed, HebrewCalendarCore.hebrewFromFixed(day.fixed));
            if (c) quoteOpenSheet(c, null);
        });
    },
    zmanim: () => openTool('zmanim', 'screen-main'),
    shabbat: () => {
        openTool('zmanim', 'screen-main');
        if (typeof zmRender === 'function' && widgetReadPlace()) { zmView = 'shabbat'; zmRender(true); }
    },
    daf: () => {
        const day = widgetToday();
        const daf = day ? ZmanimCore.dafYomi(day.fixed) : null;
        const target = daf && typeof TalmudCore !== 'undefined' ? TalmudCore.dafYomiTarget(null, daf) : null;
        if (!target) return false;
        openTool('talmud', 'screen-main');
        talmudOpenAt(target.id, target.label);
    },
    tehilim: () => {
        const day = widgetToday();
        if (!day || typeof zmTehilimStart !== 'function') return false;
        toolReturns.tanakh = 'screen-main';
        tanakhOpenAt('psaumes', zmTehilimStart(day.ctx.hebrew, tehilimPlan()) - 1, 'both');
    },
    mishna: () => {
        const day = widgetToday();
        const my = day && typeof MishnaYomiCore !== 'undefined' ? MishnaYomiCore.forFixed(day.fixed) : null;
        if (!my) return false;
        michnaOpenAt(my.first.id, my.first.chapter, my.first.mishna, 'screen-main');
    },
    rambam: () => {
        if (typeof sefOpenBook !== 'function' || typeof sefOpenRange !== 'function') return false;
        const day = widgetToday();
        const r = day && typeof CyclesCore !== 'undefined' ? CyclesCore.state('rambam3', day.fixed, { israel: false }) : null;
        // Les 3 chapitres du jour ; sans le tableau (fichier absent), le livre.
        widgetLoadData().then(() => {
            const segs = r ? widgetRambamSegments(r.day) : null;
            if (!segs) { sefOpenBook('rambam', 'screen-main'); return; }
            const range = widgetRambamRange(segs);
            sefOpenRange('rambam', range.from, range.to, widgetRambamLabel(segs), null, 'screen-main');
        });
    },
    tanya: () => { if (typeof sefOpenTanyaToday !== 'function') return false; sefOpenTanyaToday(); },
    chemirat: () => openTool('chemirat', 'screen-main'),
    houmach: () => {
        const day = widgetToday();
        const par = day && typeof homeParashaName === 'function' ? homeParashaName(day) : null;
        if (!par || typeof tanakhOpenParasha !== 'function') return false;
        tanakhOpenParasha(par.index, 1, undefined, par.double);
    },
    omer: () => { if (typeof openOmer !== 'function') return false; openOmer('screen-main'); },
    dates: () => { if (typeof openDates !== 'function') return false; openDates('screen-main'); },
    // Le widget « À venir » : l'onglet Fêtes, placé sur la fête ou le jeûne en cours, sinon le prochain.
    calendar: () => {
        const day = widgetToday();
        const next = day ? WidgetDataCore.nextInCalendar(day.ctx.fixed, day.israel) : null;
        if (!next) return false;
        hcalOpenFeast(next.id, next.year, day.israel, true);
    },
    mitsva: () => {
        const day = widgetToday();
        const items = day ? widgetMitsvaItems(day.fixed) : null;
        if (!items) return false;
        homeOpenMitsva(items[0]);
    }
};

function widgetOpenRoute(route) {
    if (!route) return;
    // Le même lien arrive par deux chemins (natif et plugin App) : une seule ouverture.
    const now = Date.now();
    if (widgetLastRoute.route === route && now - widgetLastRoute.at < 3000) return;
    widgetLastRoute = { route: route, at: now };
    let done = false;
    try { done = WIDGET_ROUTES[route] ? WIDGET_ROUTES[route]() !== false : false; } catch (e) { done = false; }
    if (done) return;
    // « today », un écran introuvable aujourd'hui, ou un lien inconnu (widget d'une version future) : l'accueil, onglet Aujourd'hui.
    showScreen('screen-main', 'back');
    if (typeof homeSelectTab === 'function') homeSelectTab('today');
}

// Le lien gardé par l'app native, s'il y en a un.
function widgetTakeRoute() {
    const plugin = widgetPlugin();
    if (!plugin || !plugin.takeRoute) return;
    plugin.takeRoute().then(res => { if (res && res.route) widgetOpenRoute(res.route); }).catch(() => {});
}

// À appeler une fois l'accueil construit (window.onload, js/app/home.js).
function widgetsStart() {
    const plugin = widgetPlugin();
    if (!plugin) return;
    widgetsRefresh();
    window.addEventListener('axewidgetroute', widgetTakeRoute);
    widgetTakeRoute();
    try {
        const app = window.Capacitor.Plugins.App;
        app.addListener('appUrlOpen', ev => widgetOpenRoute(widgetRouteOf(ev && ev.url)));
        app.addListener('appStateChange', state => { if (state && state.isActive) { widgetsRefresh(); widgetTakeRoute(); } });
    } catch (e) { /* sans le plugin App : le lien natif suffit */ }
}
