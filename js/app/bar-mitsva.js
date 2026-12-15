// « Ma bar mitsva » : un bandeau en haut de « Mes raccourcis » (l'étoile) et une feuille qui mène, pas à pas, à ce qu'il faut préparer pour le Chabbat
// de la bar mitsva : la paracha dans le rouleau (Tikkoun), le maftir, la haftara (Tanakh), les bénédictions (Siddour), puis le sens du texte.
// On y arrive depuis le calculateur de « Mes dates » (« Ma bar mitsva ») ou depuis un anniversaire enregistré avec un prénom (« Bar mitsva de David »).
// Une seule bar mitsva à la fois, gardée sur l'appareil avec ses coches de progression. Les calculs sont dans js/barMitsvaCore.js (testé).
// Tout passe par textContent, jamais par du HTML.

const BM_KEY = 'torahaxe_barmitsva_v1';
const BM_FROM = 'screen-tool-shortcuts';
const BM_URLS = ['data/torah/parashot.json', 'data/torah/aliyot.json', 'data/torah/haftarot.json', 'data/torah/special-readings.json'];
let bmData = null;       // { parashot, aliyot, haftarot, special }, une fois chargés
let bmLoading = null;
let bmReopen = false;    // vrai quand une étape a ouvert un autre écran : au retour (toolBack), la feuille se rouvre
let bmArrive = false;    // vrai quand Mes dates prépare une bar mitsva : la feuille s'ouvre à l'arrivée sur la page

function bmGet() {
    try { return BarMitsvaCore.normalize(JSON.parse(localStorage.getItem(BM_KEY) || 'null')); } catch (e) { return null; }
}
function bmPut(rec) {
    try { if (rec) localStorage.setItem(BM_KEY, JSON.stringify(rec)); else localStorage.removeItem(BM_KEY); } catch (e) { /* valable pour cette séance */ }
}

function bmLoad() {
    if (bmData) return Promise.resolve(bmData);
    if (!bmLoading) {
        bmLoading = Promise.all(BM_URLS.map(u => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null))).then(([parashot, aliyot, haftarot, special]) => {
            bmLoading = null;
            if (!parashot) return null;   // hors ligne sans cache : on réessaiera à la prochaine ouverture
            bmData = { parashot, aliyot, haftarot, special };
            return bmData;
        });
    }
    return bmLoading;
}

function bmEl(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
}
function bmButton(className, onclick, text) {
    const b = bmEl('button', className, text);
    b.type = 'button';
    b.onclick = onclick;
    return b;
}

// « Ma bar mitsva », ou « Bar mitsva de David » (« d’Elie » devant une voyelle).
function bmTitle(rec) {
    if (!rec.name) return t('barmitsva.mine');
    return t(/^[aeiouyàâäéèêëîïôöûüœ]/i.test(rec.name) ? 'barmitsva.of_vowel' : 'barmitsva.of', { name: rec.name });
}

// Tout ce que la page affiche : la date, la paracha, le maftir et la haftara du Chabbat de la bar mitsva.
function bmInfo(rec, data) {
    const bm = PersonalDatesCore.barBatMitsva(rec.hebrew, 'm', riteGet());
    const c = bm.shabbatCivil;
    const date = new Date(c.year, c.month - 1, c.day);
    const days = bm.shabbat - homeDay().fixed;
    const idx = PersonalDatesCore.parashaOfShabbat(bm.shabbat, rec.israel);
    const sh = HebrewCalendarCore.hebrewFromFixed(bm.shabbat);
    const hDay = BarMitsvaCore.hanukkaDay(bm.shabbat, CalendarYearCore.hebrewToFixed(sh.year, 'Kislev', 25));
    const info = idx ? HaftarotCore.sabbathInfo(idx, data.haftarot, date) : null;
    const known = !!(info && info.haftara);
    const raw = known && data.haftarot.sabbaths[info.key] ? data.haftarot.sabbaths[info.key].why : '';
    const kind = idx ? BarMitsvaCore.specialKind(raw, sh.day, hDay) : null;
    return {
        bm, date, days, idx, sh, kind, known,
        parashot: idx ? idx.map(k => data.parashot.parashot[k]).filter(Boolean) : [],
        haftara: known ? info.haftara : null,
        why: info ? info.why : '',
        maftir: idx && known ? BarMitsvaCore.maftir(kind, hDay, data.special, data.aliyot, data.parashot, idx) : null
    };
}

function bmParashaName(I) { return I.parashot.length ? I.parashot.map(p => p.fr).join('–') : t('barmitsva.feast_short'); }
// « samedi 1er mai 2027 » : le premier du mois s'écrit « 1er ».
function bmCivil(c) { return datesCivilText(c).replace(/(^|\s)1 (?=\D)/, '$11er '); }
function bmDateText(I) { return bmCivil(I.bm.shabbatCivil); }
function bmKindLabel(kind) { return t('barmitsva.kind_' + kind); }

function bmDelay(days) {
    if (days === 0) return t('barmitsva.today');
    if (days === 1) return t('barmitsva.in_days_1');
    if (days === -1) return t('barmitsva.ago_1');
    return days > 0 ? t('barmitsva.in_days', { n: days }) : t('barmitsva.ago', { n: -days });
}

// La pastille du bandeau : [« J−86 », « encore 12 Chabbatot »] (la seconde partie s'efface sur un écran très étroit), ou « Mazal tov ! ».
function bmCountText(days) {
    const c = BarMitsvaCore.countdown(days);
    if (c.past) return t('barmitsva.count_past');
    if (c.today) return t('barmitsva.count_today');
    const n = c.shabbatot;
    return [t('barmitsva.count', { days }), n === 0 ? t('barmitsva.count_shabbatot_0') : n === 1 ? t('barmitsva.count_shabbatot_1') : t('barmitsva.count_shabbatot_n', { n })];
}

// --- Le bandeau ---------------------------------------------------------------------------------------------------------------------------------------
// Dessiné dans `slot` (en haut de « Mes raccourcis ») s'il y a une bar mitsva ; les données arrivent ensuite.
function bmDrawBanner(slot) {
    const rec = bmGet();
    if (!rec || !slot) return;
    bmLoad().then(data => {
        if (!data || !slot.isConnected) return;
        toolClear(slot);
        const I = bmInfo(rec, data);
        const done = BarMitsvaCore.doneCount(rec);
        const desc = bmDateText(I) + (I.why ? ' · ' + I.why : I.kind ? ' · ' + t('barmitsva.chabbat_of', { name: bmKindLabel(I.kind) }) : '');
        const b = homeBlueBanner('בַּר מִצְוָה', bmTitle(rec) + ' : ' + bmParashaName(I), desc, t('barmitsva.prepare'), bmOpen, done ? done / BarMitsvaCore.STEPS.length : undefined);
        b.id = 'bm-banner';
        b.classList.add('bm-banner');
        b.setAttribute('aria-haspopup', 'dialog');
        const text = b.querySelector('.home-path-text');
        const count = bmCountText(I.days);
        const pill = bmEl('span', 'bm-count' + (I.days <= 0 ? ' is-mazal' : ''));
        if (Array.isArray(count)) {
            pill.appendChild(bmEl('b', '', count[0]));
            pill.appendChild(bmEl('span', 'bm-count-more', ' · ' + count[1]));
        } else {
            pill.textContent = count;
        }
        // La pastille vient juste après le titre, avant la date et la barre de progression.
        const descNode = text.querySelector('.desc');
        text.insertBefore(pill, descNode ? descNode.nextSibling : null);
        slot.appendChild(b);
    });
}

// --- La feuille ---------------------------------------------------------------------------------------------------------------------------------------
function bmOpen() {
    bmLoad().then(data => {
        const rec = bmGet();
        if (!rec) return;
        bmDrawSheet(rec, data);
        readerSheetOpen('bm-sheet');
    });
}

// Une étape a ouvert un autre écran : la feuille se refermera sans bruit, et se rouvrira au retour.
function bmGo(fn) {
    bmReopen = true;
    readerSheetClose('bm-sheet', true);
    fn();
}

function bmToggle(step) {
    const rec = BarMitsvaCore.toggleDone(bmGet(), step);
    if (!rec) return;
    bmPut(rec);
    if (typeof triggerHaptic === 'function') triggerHaptic('light');
    const panel = document.querySelector('#bm-sheet .reader-sheet-panel');
    const top = panel ? panel.scrollTop : 0;
    bmDrawSheet(rec, bmData);
    if (panel) panel.scrollTop = top;
    const btn = document.getElementById('bm-check-' + step);
    if (btn) btn.focus();
    bmDrawBanner(document.getElementById('bm-slot'));
}

// Une étape : la coche (numéro, ou ✓ une fois faite), le titre, le détail, et la destination. `go` : null pour une étape sans lien.
function bmStep(rec, n, step, title, sub, where, go) {
    const row = bmEl('div', 'bm-step');
    const done = !!rec.done[step];
    const check = bmButton('bm-num' + (done ? ' is-done' : ''), () => bmToggle(step), done ? '✓' : String(n));
    check.id = 'bm-check-' + step;
    check.setAttribute('aria-pressed', done ? 'true' : 'false');
    check.setAttribute('aria-label', t(done ? 'barmitsva.mark_undone' : 'barmitsva.mark_done', { name: title }));
    row.appendChild(check);
    const main = bmButton('bm-step-main', go ? () => bmGo(go) : null);
    main.id = 'bm-step-' + step;
    if (!go) main.disabled = true;
    const text = bmEl('span', 'bm-step-text');
    text.appendChild(bmEl('b', '', title));
    text.appendChild(bmEl('small', '', sub));
    main.appendChild(text);
    if (where) main.appendChild(bmEl('span', 'bm-where', where + ' ›'));
    row.appendChild(main);
    return row;
}

function bmDrawSheet(rec, data) {
    const body = document.getElementById('bm-body');
    document.getElementById('bm-sheet-title').textContent = bmTitle(rec);
    toolClear(body);
    if (!data) { body.appendChild(bmEl('p', 'bm-note', t('barmitsva.error'))); return; }
    const I = bmInfo(rec, data);
    const rite = riteGet();

    // L'en-tête : la paracha, la date (civile et hébraïque) et le délai, le Chabbat particulier.
    const head = bmEl('div', 'bm-head');
    if (I.parashot.length) {
        const he = bmEl('span', 'he', I.parashot.map(p => p.he).join('–'));
        he.lang = 'he';
        he.dir = 'rtl';
        head.appendChild(he);
        head.appendChild(bmEl('b', '', t('barmitsva.parasha', { name: bmParashaName(I) })));
    } else {
        head.appendChild(bmEl('b', '', t('barmitsva.feast_short')));
    }
    const when = bmDateText(I);
    head.appendChild(bmEl('small', '', when.charAt(0).toUpperCase() + when.slice(1) + ' (' + datesHebrewText(I.sh) + ') · ' + bmDelay(I.days)));
    // Les treize ans tombent en semaine : le jour, avant le Chabbat.
    if (I.bm.fixed !== I.bm.shabbat) head.appendChild(bmEl('small', '', t('barmitsva.age_day', { civil: bmCivil(I.bm.civil), hebrew: datesHebrewText(I.bm.hebrew) })));
    if (I.kind && I.maftir) {
        const label = I.why || t('barmitsva.chabbat_of', { name: bmKindLabel(I.kind) });
        head.appendChild(bmEl('span', 'bm-special', t(I.why ? 'barmitsva.special_both' : 'barmitsva.special_maftir', { label })));
    }
    body.appendChild(head);

    // Où la bar mitsva est célébrée : le calendrier d'Israël et celui de la diaspora n'ont pas toujours la même paracha.
    const place = bmEl('div', 'bm-place');
    place.appendChild(bmEl('span', 'bm-place-label', t('barmitsva.place')));
    const seg = bmEl('div', 'segmented');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('barmitsva.place'));
    [[false, 'barmitsva.place_diaspora'], [true, 'barmitsva.place_israel']].forEach(([israel, key]) => {
        const on = rec.israel === israel;
        const b = bmButton(on ? 'active' : '', () => {
            if (rec.israel === israel) return;
            const next = BarMitsvaCore.normalize(Object.assign({}, rec, { israel }));
            bmPut(next);
            bmDrawSheet(next, data);
            bmDrawBanner(document.getElementById('bm-slot'));
        }, t(key));
        b.id = israel ? 'bm-place-israel' : 'bm-place-diaspora';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        seg.appendChild(b);
    });
    place.appendChild(seg);
    body.appendChild(place);

    const steps = bmEl('div', 'bm-steps');
    if (I.idx) {
        const first = I.idx[0];
        // 1. Le rouleau : on reprend où l'on en était si le Tikkoun a été laissé dans cette paracha.
        const last = homeStudyOf('torahReader');
        const here = last && I.parashot.some(p => p.fr === last.title);
        const pct = here && typeof last.ratio === 'number' ? Math.round(last.ratio * 100) : null;
        steps.appendChild(bmStep(rec, 1, 'tora', t('barmitsva.s_tora'),
            pct !== null ? t('barmitsva.s_tora_resume', { name: last.title, pct }) : t('barmitsva.s_tora_sub', { name: bmParashaName(I) }),
            t('barmitsva.where_tikkoun'), () => (here ? openTool('torahReader', BM_FROM) : openTikkounAtParasha(first, BM_FROM))));

        // 2. Le maftir.
        const m = I.maftir;
        const mTitle = I.kind ? t('barmitsva.s_maftir_of', { name: bmKindLabel(I.kind) }) : t('barmitsva.s_maftir');
        if (m) {
            const ref = BarMitsvaCore.refLabel(m.r);
            steps.appendChild(bmStep(rec, 2, 'maftir', mTitle, t(m.kind ? 'barmitsva.s_maftir_special' : 'barmitsva.s_maftir_regular', { ref }),
                t('barmitsva.where_tikkoun'), () => openTikkounAtVerse({ book: m.r[0], chapter: m.r[1], verse: m.r[2] }, BM_FROM)));
        } else {
            steps.appendChild(bmStep(rec, 2, 'maftir', mTitle, t('barmitsva.unknown'), '', null));
        }

        // 3. La haftara : celle du rite choisi d'abord.
        const hTitle = I.why ? t('barmitsva.s_haftara_of', { name: I.why }) : t('barmitsva.s_haftara');
        const h = I.haftara;
        if (h) {
            const ash = rite === 'ashkenaze';
            let sub;
            if (h.s) {
                const sef = t('barmitsva.s_haftara_sef', { ref: HaftarotCore.refsLabel(h.s) });
                const ashk = t('barmitsva.s_haftara_ash', { ref: HaftarotCore.refsLabel(h.a) });
                sub = ash ? ashk + '\n' + sef : sef + '\n' + ashk;   // un rite par ligne
            } else {
                sub = t('barmitsva.s_haftara_all', { ref: HaftarotCore.refsLabel(h.a) });
            }
            const refs = h.s && !ash ? h.s : h.a;
            const code = h.s ? (ash ? 'a' : 's') : '';
            steps.appendChild(bmStep(rec, 3, 'haftara', hTitle, sub, t('barmitsva.where_tanakh'),
                () => tanakhOpenHaftaraFrom({ refs, title: I.why || bmParashaName(I), rite: code }, BM_FROM)));
        } else {
            steps.appendChild(bmStep(rec, 3, 'haftara', hTitle, t('barmitsva.unknown'), '', null));
        }

        // 4. Les bénédictions ; 5. le sens du texte.
        steps.appendChild(bmStep(rec, 4, 'brakhot', t('barmitsva.s_brakhot'), t('barmitsva.s_brakhot_sub'), t('barmitsva.where_siddur'),
            () => openSiddurSections(['chabbat-ch-tora', 'chabbat-ch-haftara'], t('barmitsva.brakhot_title'), null, null, BM_FROM)));
        steps.appendChild(bmStep(rec, 5, 'sens', t('barmitsva.s_sens'), t('barmitsva.s_sens_sub'), t('barmitsva.where_tanakh'), () => tanakhOpenParasha(first, 0, BM_FROM)));
    } else {
        // Un Chabbat de fête : pas de paracha de la semaine.
        body.appendChild(bmEl('p', 'bm-note bm-feast', t('barmitsva.feast')));
        steps.appendChild(bmStep(rec, 1, 'tora', t('barmitsva.s_feast'), t('barmitsva.s_feast_sub'), t('barmitsva.where_readings'), () => openTool('specialReadings', BM_FROM)));
        steps.appendChild(bmStep(rec, 2, 'brakhot', t('barmitsva.s_brakhot'), t('barmitsva.s_brakhot_sub'), t('barmitsva.where_siddur'),
            () => openSiddurSections(['chabbat-ch-tora', 'chabbat-ch-haftara'], t('barmitsva.brakhot_title'), null, null, BM_FROM)));
    }
    body.appendChild(steps);

    body.appendChild(bmEl('p', 'bm-note', t('barmitsva.note')));
    const foot = bmEl('div', 'bm-foot');
    const change = bmButton('', () => bmGo(() => openDates(BM_FROM)), t('barmitsva.change_date'));
    change.id = 'bm-change';
    const remove = bmButton('', bmRemove, t('barmitsva.remove'));
    remove.id = 'bm-remove';
    foot.append(change, remove);
    body.appendChild(foot);
}

function bmRemove() {
    bmPut(null);
    bmReopen = false;
    bmArrive = false;
    readerSheetClose('bm-sheet');
    const slot = document.getElementById('bm-slot');
    if (slot) toolClear(slot);
    showToast(t('barmitsva.removed'));
}

// --- Les entrées -------------------------------------------------------------------------------------------------------------------------------------
// Prépare une bar mitsva ({ name ('' : la sienne), hebrew : la naissance hébraïque }) et ouvre la page des raccourcis, feuille ouverte.
// Les coches restent si c'est la même naissance ; le calendrier (Israël ou diaspora) suit le réglage des Zmanim pour une nouvelle.
function bmStart(opts, from) {
    const prev = bmGet();
    const same = prev && BarMitsvaCore.sameHebrew(prev.hebrew, opts.hebrew);
    const rec = BarMitsvaCore.make(prev, { name: opts.name || '', hebrew: opts.hebrew, israel: same ? prev.israel : (typeof zmStoredIsrael === 'function' && !!zmStoredIsrael()) });
    if (!rec) return;
    bmPut(rec);
    bmArrive = true;
    // Venu de la feuille (« Changer la date ») : on revient en arrière plutôt que d'empiler une seconde page des raccourcis.
    if (from === 'screen-dates' && datesReturn === BM_FROM) { datesBack(); return; }
    openTool('shortcuts', from || 'screen-main');
}

// Appelé par toolShortcutsInit : ouvre la feuille à l'arrivée depuis Mes dates, ou la rouvre au retour d'une étape (`back`). Arrivé autrement
// (l'étoile de l'accueil), la page s'ouvre sans la feuille.
function bmAfterShortcutsInit(back) {
    const open = bmArrive || (back && bmReopen);
    bmArrive = false;
    bmReopen = false;
    if (open && bmGet()) bmOpen();
}
