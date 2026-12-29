// =========================================================================
// === LES SIYOUMIM : LE REGISTRE ET L'ÉCRAN DU DIPLÔME ===
// =========================================================================
// Les règles sont dans js/siyoumCore.js (pur, testé). Ici : le registre (localStorage `torahaxe_siyoumim_v1`, compris dans la sauvegarde complète des
// Réglages), l'inscription d'un siyoum quand la dernière part d'un plan est marquée « étudié » (js/app/plans.js), et l'écran du diplôme : le diplôme
// lui-même, le prénom (facultatif, sur l'appareil seulement), le Hadran pour un traité de Michna ou de Talmud, le Kaddich du siyoum pour un traité
// de Guémara et le déroulement d'un siyoum (js/siyoumData.js), et l'image à partager, dessinée sur l'appareil. Tout ce qui vient des données passe par textContent.

const SIYOUM_KEY = 'torahaxe_siyoumim_v1';
const SIYOUM_NAME_KEY = 'torahaxe_siyoum_name_v1';

function siyoumStore() {
    try { return SiyoumCore.normalize(JSON.parse(localStorage.getItem(SIYOUM_KEY) || 'null')); } catch (e) { return SiyoumCore.emptyStore(); }
}
function siyoumSave(store) {
    try { localStorage.setItem(SIYOUM_KEY, JSON.stringify(store)); } catch (e) { /* valable pour cette séance */ }
}
function siyoumName() {
    try { return (localStorage.getItem(SIYOUM_NAME_KEY) || '').slice(0, 40); } catch (e) { return ''; }
}
function siyoumNameSet(v) {
    const name = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    try { if (name) localStorage.setItem(SIYOUM_NAME_KEY, name); else localStorage.removeItem(SIYOUM_NAME_KEY); } catch (e) { /* valable pour cette séance */ }
}

// Inscrit le siyoum d'un plan achevé (rien s'il l'est déjà) : une promesse de l'entrée, ou null.
function siyoumRecord(plan, fixed) {
    return plansSource(plan.src).catch(() => null).then(src => {
        const info = src ? { unit: src.unit, name: src.name, he: src.he, planned: PlanCore.siyoum(plan, plansIsYomTov) } : { planned: PlanCore.siyoum(plan, plansIsYomTov) };
        const entry = SiyoumCore.fromPlan(plan, fixed, info);
        if (!entry) return null;
        const store = siyoumStore();
        if (SiyoumCore.has(store, plan.id)) return SiyoumCore.normalize(store).list.find(e => e.planId === plan.id);
        siyoumSave(SiyoumCore.add(store, entry));
        return entry;
    });
}

// Appelé après chaque marque d'un plan (plansToggleDone) : la dernière part fait le siyoum, qui s'ouvre aussitôt ; démarquer cette part le jour
// même retire le siyoum (une erreur de doigt). Un siyoum plus ancien n'est jamais retiré.
function siyoumAfterMark(before, after, fixed) {
    const was = before.read >= before.total, is = after.read >= after.total;
    if (!was && is) {
        const from = siyoumVisibleScreen();
        siyoumRecord(after, fixed).then(entry => { if (entry) openSiyoum(entry.id, from, true); });
    } else if (was && !is) {
        siyoumSave(SiyoumCore.undoIfSameDay(siyoumStore(), after.id, fixed));
    }
}

// Les plans déjà achevés avant l'arrivée des siyoumim (ou dont l'inscription a manqué) : on les inscrit. Une promesse : vrai si un siyoum a été ajouté.
function siyoumBackfill() {
    if (typeof plansAll !== 'function') return Promise.resolve(false);
    const store = siyoumStore();
    const todo = plansAll().filter(p => p.read >= p.total && !SiyoumCore.has(store, p.id));
    if (!todo.length) return Promise.resolve(false);
    const fixed = plansFixedToday();
    return todo.reduce((chain, plan) => chain.then(added => siyoumRecord(plan, fixed).then(e => added || !!e)), Promise.resolve(false));
}

// L'écran visible (pour y revenir) : le premier « body > div » affiché dont l'identifiant commence par screen-.
function siyoumVisibleScreen() {
    const el = Array.from(document.querySelectorAll('body > div[id^="screen-"]')).find(d => !d.classList.contains('hidden'));
    return el ? el.id : 'screen-main';
}

// --- Les dates et les mots ----------------------------------------------------------------------------------------------------------------------------
// « 18 Elloul 5786 » ; `withYear` faux : « 18 Elloul ».
function siyoumHebrewDate(fixed, withYear) {
    const h = HebrewCalendarCore.hebrewFromFixed(fixed);
    const month = t('tools.hcal_month_' + HebrewCalendarCore.monthLabelId(h.year, h.month));
    return h.day + (h.day === 1 ? 'er' : '') + ' ' + month + (withYear === false ? '' : ' ' + h.year);
}
// « du 9 Nissan au 18 Elloul 5786 » (l'année du début seulement si elle diffère).
function siyoumSpan(entry) {
    const a = HebrewCalendarCore.hebrewFromFixed(entry.start), b = HebrewCalendarCore.hebrewFromFixed(entry.done);
    if (entry.start === entry.done) return t('siyoum.span_one', { date: siyoumHebrewDate(entry.done) });
    return t('siyoum.span', { from: siyoumHebrewDate(entry.start, a.year !== b.year), to: siyoumHebrewDate(entry.done) });
}
// « 48 jours », « 6 mois », « 2 ans ».
function siyoumDuration(entry) {
    const d = SiyoumCore.days(entry);
    if (d <= 45) return t(d === 1 ? 'siyoum.days_one' : 'siyoum.days_many', { n: d });
    const months = Math.round(d / 30.44);
    if (months < 24) return t(months === 1 ? 'siyoum.months_one' : 'siyoum.months_many', { n: months });
    return t('siyoum.years_many', { n: Math.round(d / 365.25) });
}
function siyoumKind(entry) { return t('siyoum.kind_' + entry.src.kind); }
// Le nom hébreu du diplôme : « מסכת ברכות » pour un traité, le nom du livre sinon.
function siyoumHebrewTitle(entry) {
    if (!entry.he) return '';
    return (entry.src.kind === 'michna' || entry.src.kind === 'talmud') && entry.src.id.charAt(0) !== '@' ? 'מסכת ' + entry.he : entry.he;
}
function siyoumUnits(entry) {
    return entry.unit && typeof plansUnits === 'function' ? plansUnits(entry.unit, entry.total) : '';
}

// La ligne d'une liste (Ma progression) : « Michna · 18 Elloul 5786 · 6 mois ».
function siyoumListSub(entry) {
    return [siyoumKind(entry), siyoumHebrewDate(entry.done), siyoumDuration(entry)].join(' · ');
}

// --- L'écran du diplôme -------------------------------------------------------------------------------------------------------------------------------
let siyoumCurrent = null;    // { id, fresh }
let siyoumReturn = 'screen-main';

function openSiyoum(id, fromScreen, fresh) {
    if (!SiyoumCore.find(siyoumStore(), id)) return;
    siyoumCurrent = { id: id, fresh: !!fresh };
    siyoumReturn = fromScreen && fromScreen !== 'screen-siyoum' ? fromScreen : 'screen-main';
    showScreen('screen-siyoum', 'forward');
    siyoumRender();
    const scroller = document.getElementById('screen-siyoum');
    if (scroller) scroller.scrollTop = 0;
}

function openSiyoumOfPlan(planId) {
    const entry = SiyoumCore.normalize(siyoumStore()).list.find(e => e.planId === planId);
    if (entry) { openSiyoum(entry.id, siyoumVisibleScreen(), false); return; }
    const plan = plansGet(planId);
    if (plan) siyoumRecord(plan, plansFixedToday()).then(e => { if (e) openSiyoum(e.id, siyoumVisibleScreen(), false); });
}

function siyoumBack() {
    const dest = showScreen(siyoumReturn, 'back');
    // L'écran d'où l'on vient se redessine : la carte du plan montre maintenant son diplôme.
    if (dest === 'screen-progress' && typeof progressRender === 'function') progressRender();
}

function syEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}
function syHebrew(tag, className, text) {
    const el = syEl(tag, className, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}

// La médaille dessinée (SVG), commune au diplôme et à « Ma progression » : `tier` = 'or', 'argent', 'bronze' ou null (à gagner).
function siyoumMedalSvg(tier, size, check) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('class', 'medal' + (tier ? ' is-' + tier : ' is-none'));
    svg.setAttribute('aria-hidden', 'true');
    const outer = document.createElementNS(NS, 'circle');
    outer.setAttribute('cx', '20'); outer.setAttribute('cy', '20'); outer.setAttribute('r', '17');
    outer.setAttribute('class', 'medal-disc');
    svg.appendChild(outer);
    const inner = document.createElementNS(NS, 'circle');
    inner.setAttribute('cx', '20'); inner.setAttribute('cy', '20'); inner.setAttribute('r', '11.5');
    inner.setAttribute('class', 'medal-inner');
    svg.appendChild(inner);
    if (check && tier) {
        const tick = document.createElementNS(NS, 'path');
        tick.setAttribute('d', 'M13.5 20.5l4.5 4.5 8.5-9');
        tick.setAttribute('class', 'medal-tick');
        svg.appendChild(tick);
    }
    return svg;
}

function siyoumRender() {
    const body = document.getElementById('siyoum-body');
    toolClear(body);
    const entry = siyoumCurrent && SiyoumCore.find(siyoumStore(), siyoumCurrent.id);
    if (!entry) return;
    if (siyoumCurrent.fresh) {
        const hello = syEl('div', 'siyoum-mazal');
        hello.appendChild(syEl('strong', '', t('siyoum.mazal_tov')));
        hello.appendChild(syEl('span', '', t('siyoum.mazal_text')));
        body.appendChild(hello);
    }

    // Le diplôme.
    const paper = syEl('section', 'siyoum-diploma');
    paper.setAttribute('aria-label', t('siyoum.diploma_aria', { title: entry.title }));
    const frame = syEl('div', 'siyoum-frame');
    frame.appendChild(syHebrew('p', 'siyoum-word', 'סִיּוּם'));
    frame.appendChild(syEl('span', 'siyoum-rule'));
    const nameLine = syEl('p', 'siyoum-name');
    frame.appendChild(nameLine);
    const lead = syEl('p', 'siyoum-lead');
    frame.appendChild(lead);
    const fillName = () => {
        const n = siyoumName();
        nameLine.textContent = n;
        nameLine.classList.toggle('hidden', !n);
        lead.textContent = t(n ? 'siyoum.lead_named' : 'siyoum.lead');
    };
    fillName();
    frame.appendChild(syEl('h3', 'siyoum-title', entry.title));
    const he = siyoumHebrewTitle(entry);
    if (he) frame.appendChild(syHebrew('p', 'siyoum-he', he));
    const units = siyoumUnits(entry);
    frame.appendChild(syEl('p', 'siyoum-detail', (units ? units + ' · ' : '') + siyoumSpan(entry)));
    frame.appendChild(syEl('p', 'siyoum-detail', t('siyoum.duration', { duration: siyoumDuration(entry) })));
    frame.appendChild(siyoumMedalSvg('or', 64, true));
    frame.appendChild(syEl('p', 'siyoum-foot', t('app_name') + ' · ' + siyoumHebrewDate(entry.done) + ' · ' + plansDate(entry.done)));
    paper.appendChild(frame);
    body.appendChild(paper);

    // Le prénom, facultatif.
    const field = syEl('label', 'siyoum-field');
    field.appendChild(syEl('span', 'tool-small', t('siyoum.name_label')));
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'tool-input';
    input.maxLength = 40;
    input.autocomplete = 'given-name';
    input.value = siyoumName();
    input.placeholder = t('siyoum.name_placeholder');
    input.oninput = () => { siyoumNameSet(input.value); fillName(); };
    field.appendChild(input);
    field.appendChild(syEl('span', 'tool-small siyoum-muted', t('siyoum.name_note')));
    body.appendChild(field);

    // Les actions.
    const actions = syEl('div', 'siyoum-actions');
    const share = syEl('button', 'btn', t('siyoum.share'));
    share.type = 'button';
    share.onclick = () => siyoumShareImage(entry);
    actions.appendChild(share);
    const another = syEl('button', 'btn btn-secondary', t('siyoum.new_plan'));
    another.type = 'button';
    another.onclick = () => openTool('sefarim', 'screen-siyoum');
    actions.appendChild(another);
    body.appendChild(actions);
    const msg = syEl('p', 'tool-small siyoum-msg');
    msg.id = 'siyoum-msg';
    msg.setAttribute('aria-live', 'polite');
    body.appendChild(msg);

    // Le Hadran (Michna, Talmud) : présenté comme dans le Siddour, une ligne par membre de phrase, la phonétique dessous.
    if (SiyoumCore.hasHadran(entry)) {
        const h = SiyoumData.hadran({ he: entry.he, fr: entry.name });
        const box = syEl('details', 'siyoum-hadran');
        if (siyoumCurrent.fresh) box.open = true;
        box.appendChild(syEl('summary', '', t('siyoum.hadran_title')));
        box.appendChild(syEl('p', 'tool-small', t('siyoum.hadran_intro')));
        box.appendChild(siyoumTrToggle());
        const block = siyoumBlock(t('siyoum.hadran_chip'), t('siyoum.hadran_name'));
        block.appendChild(siyoumLines(SiyoumData.hadranLines(h)));
        const fr = syEl('p', 'sk-fr', h.fr);
        fr.lang = 'fr';
        block.appendChild(fr);
        box.appendChild(block);
        box.appendChild(syEl('p', 'tool-small siyoum-muted', t('siyoum.hadran_note')));
        body.appendChild(box);
    }
    // Le Kaddich du siyoum (traité de Guémara).
    if (SiyoumCore.hasKaddich(entry)) body.appendChild(siyoumKaddichBox());
    // Le déroulement d'un siyoum de traité ; pour un autre texte, l'usage du repas de fête.
    if (SiyoumCore.hasHadran(entry)) body.appendChild(siyoumStepsBox(SiyoumCore.hasKaddich(entry)));
    else body.appendChild(syEl('p', 'tool-small siyoum-muted', t('siyoum.custom')));
}

// --- Les textes récités, présentés comme dans le Siddour ------------------------------------------------------------------------------------------
// Un bloc gris avec son étiquette (« Avec minyan · Kaddich Déit'hadata ») ; dedans, une phrase par ligne, l'hébreu dans la police du Siddour, le
// premier mot de chaque partie en gras, la réponse de l'assemblée en petit à la fin de la phrase, et la phonétique sous chaque phrase (masquable).
const SIYOUM_TR_KEY = 'torahaxe_siyoum_phonetics_v1';
function siyoumShowTr() { try { return localStorage.getItem(SIYOUM_TR_KEY) !== 'off'; } catch (e) { return true; } }

// La case « Phonétique » : elle s'applique à tous les blocs de l'écran.
function siyoumTrToggle() {
    const label = syEl('label', 'sk-toggle');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = siyoumShowTr();
    box.onchange = () => {
        try { localStorage.setItem(SIYOUM_TR_KEY, box.checked ? 'on' : 'off'); } catch (e) { /* valable pour cette séance */ }
        document.querySelectorAll('#siyoum-body .sk-block').forEach(b => b.classList.toggle('no-tr', !box.checked));
        document.querySelectorAll('#siyoum-body .sk-toggle input').forEach(i => { i.checked = box.checked; });
    };
    label.appendChild(box);
    label.appendChild(syEl('span', '', t('siyoum.show_phonetics')));
    return label;
}

function siyoumBlock(chip, name) {
    const block = syEl('div', 'sk-block' + (siyoumShowTr() ? '' : ' no-tr'));
    const tag = syEl('p', 'sk-tag');
    tag.appendChild(syEl('span', 'sd-chip is-minyan', chip));
    tag.appendChild(syEl('span', 'sk-tag-name', name));
    block.appendChild(tag);
    return block;
}

// Les lignes d'une partie : [{ he, tr, resp?, all?, optional? }] (js/siyoumData.js).
function siyoumLines(lines) {
    const box = syEl('div', 'sk-lines');
    lines.forEach((line, i) => {
        const row = syEl('div', 'sk-line' + (line.all ? ' is-all' : '') + (line.optional ? ' is-optional' : ''));
        if (line.all || line.optional) row.appendChild(syEl('span', 'sk-who', t(line.all ? 'siyoum.kaddich_all' : 'siyoum.kaddich_optional')));
        const he = syHebrew('p', 'sk-he', undefined);
        const text = line.optional ? '(' + line.he + ')' : line.he;
        if (i === 0 && !line.all) {
            const cut = text.indexOf(' ');
            he.appendChild(syEl('strong', '', cut > 0 ? text.slice(0, cut) : text));
            if (cut > 0) he.appendChild(document.createTextNode(text.slice(cut)));
        } else he.appendChild(document.createTextNode(text));
        if (line.resp) {
            const r = syEl('small', 'sk-resp', line.resp.he);
            r.setAttribute('aria-label', t('siyoum.kaddich_resp_aria', { text: line.resp.tr }));
            he.appendChild(document.createTextNode(' '));
            he.appendChild(r);
        }
        row.appendChild(he);
        const tr = syEl('p', 'sk-tr', line.optional ? '(' + line.tr + ')' : line.tr);
        tr.lang = 'fr';
        if (line.resp) tr.appendChild(syEl('span', 'sk-resp-tr', ' (' + line.resp.tr + ')'));
        row.appendChild(tr);
        box.appendChild(row);
    });
    return box;
}

// « Le Kaddich du siyoum » : ce qu'il est, quand il se dit, puis ses quatre parties.
function siyoumKaddichBox() {
    const box = syEl('details', 'siyoum-hadran siyoum-kaddich');
    box.appendChild(syEl('summary', '', t('siyoum.kaddich_title')));
    box.appendChild(syEl('p', 'tool-small', t('siyoum.kaddich_intro')));
    box.appendChild(syEl('p', 'tool-small', t('siyoum.kaddich_minyan')));
    box.appendChild(siyoumTrToggle());
    const block = siyoumBlock(t('siyoum.kaddich_chip'), t('siyoum.kaddich_name'));
    SiyoumData.KADDICH.forEach((part, i) => {
        const head = syEl('p', 'sk-part');
        head.appendChild(syEl('span', 'sk-part-n', String(i + 1)));
        head.appendChild(syEl('span', '', t('siyoum.kaddich_part_' + part.id)));
        block.appendChild(head);
        block.appendChild(siyoumLines(part.lines));
    });
    box.appendChild(block);
    box.appendChild(syEl('p', 'tool-small siyoum-muted', t('siyoum.kaddich_how')));
    return box;
}

// « Le déroulement du siyoum » : les quatre temps. Le Kaddich n'y figure que pour un traité de Guémara.
function siyoumStepsBox(withKaddich) {
    const box = syEl('details', 'siyoum-hadran siyoum-steps');
    box.appendChild(syEl('summary', '', t('siyoum.steps_title')));
    const list = syEl('ol', 'siyoum-steps-list');
    ['end', 'hadran'].concat(withKaddich ? ['kaddich'] : [], ['seouda']).forEach(id => {
        const li = syEl('li', '');
        li.appendChild(syEl('strong', '', t('siyoum.step_' + id + '_title')));
        li.appendChild(document.createTextNode(' ' + t('siyoum.step_' + id)));
        list.appendChild(li);
    });
    box.appendChild(list);
    return box;
}

// --- L'image à partager (dessinée sur l'appareil, rien n'est envoyé) ------------------------------------------------------------------------------
function siyoumWrap(ctx, text, maxWidth) {
    const words = String(text).split(' ');
    const lines = [];
    let line = '';
    words.forEach(w => {
        const tryLine = line ? line + ' ' + w : w;
        if (ctx.measureText(tryLine).width > maxWidth && line) { lines.push(line); line = w; } else line = tryLine;
    });
    if (line) lines.push(line);
    return lines;
}

function siyoumDrawImage(entry) {
    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const serif = 'Georgia, "Times New Roman", serif';
    const heb = '"HX Frank", "HX Torah", "Times New Roman", serif';
    ctx.fillStyle = (typeof appAccent === 'function') ? appAccent('--accent', '#001a4b') : '#001a4b';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FBFAF7';
    ctx.fillRect(60, 60, W - 120, H - 120);
    ctx.strokeStyle = '#b08a2e';
    ctx.lineWidth = 5;
    ctx.strokeRect(90, 90, W - 180, H - 180);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(108, 108, W - 216, H - 216);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let y = 300;
    ctx.fillStyle = (typeof appAccent === 'function') ? appAccent('--accent', '#001a4b') : '#001a4b';
    ctx.font = '700 150px ' + heb;
    ctx.direction = 'rtl';
    ctx.fillText('סיום', W / 2, y);
    ctx.direction = 'ltr';
    y += 60;
    ctx.strokeStyle = '#b08a2e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 170, y); ctx.lineTo(W / 2 - 25, y); ctx.moveTo(W / 2 + 25, y); ctx.lineTo(W / 2 + 170, y); ctx.stroke();
    ctx.fillStyle = '#b08a2e';
    ctx.beginPath(); ctx.moveTo(W / 2, y - 12); ctx.lineTo(W / 2 + 12, y); ctx.lineTo(W / 2, y + 12); ctx.lineTo(W / 2 - 12, y); ctx.closePath(); ctx.fill();
    y += 95;
    const name = siyoumName();
    if (name) {
        ctx.fillStyle = '#1F2933';
        ctx.font = 'italic 60px ' + serif;
        ctx.fillText(name, W / 2, y);
        y += 70;
    }
    ctx.fillStyle = '#66717D';
    ctx.font = '600 30px ' + serif;
    ctx.fillText(t(name ? 'siyoum.lead_named' : 'siyoum.lead').toUpperCase(), W / 2, y);
    y += 100;
    ctx.fillStyle = (typeof appAccent === 'function') ? appAccent('--accent', '#001a4b') : '#001a4b';
    ctx.font = '700 76px ' + serif;
    siyoumWrap(ctx, entry.title, W - 300).forEach(l => { ctx.fillText(l, W / 2, y); y += 88; });
    const he = siyoumHebrewTitle(entry);
    if (he) {
        ctx.font = '500 58px ' + heb;
        ctx.direction = 'rtl';
        ctx.fillText(he, W / 2, y);
        ctx.direction = 'ltr';
        y += 80;
    }
    ctx.fillStyle = '#3d4a5c';
    ctx.font = '34px ' + serif;
    const units = siyoumUnits(entry);
    siyoumWrap(ctx, (units ? units + ' · ' : '') + siyoumSpan(entry), W - 300).forEach(l => { ctx.fillText(l, W / 2, y); y += 46; });
    ctx.fillText(t('siyoum.duration', { duration: siyoumDuration(entry) }), W / 2, y);
    // La médaille.
    const cy = Math.max(y + 140, H - 330);
    ctx.fillStyle = '#d4a017';
    ctx.beginPath(); ctx.arc(W / 2, cy, 78, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = '#8a6508'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#f3d77a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W / 2, cy, 54, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(W / 2 - 30, cy + 2); ctx.lineTo(W / 2 - 8, cy + 24); ctx.lineTo(W / 2 + 34, cy - 20); ctx.stroke();
    ctx.fillStyle = '#66717D';
    ctx.font = '28px ' + serif;
    ctx.fillText(t('app_name') + ' · ' + siyoumHebrewDate(entry.done), W / 2, H - 150);
    return canvas;
}

function siyoumShareImage(entry) {
    const msg = document.getElementById('siyoum-msg');
    const say = text => { if (msg) msg.textContent = text; };
    let canvas;
    try { canvas = siyoumDrawImage(entry); } catch (e) { say(t('siyoum.share_failed')); return; }
    const fileName = 'siyoum-' + (entry.name || 'torahaxe').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
    // Les polices hébraïques peuvent arriver après le premier dessin : on attend qu'elles soient prêtes, puis on redessine.
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => null) : Promise.resolve();
    ready.then(() => {
        try { canvas = siyoumDrawImage(entry); } catch (e) { /* on garde le premier dessin */ }
        canvas.toBlob(blob => {
            if (!blob) { say(t('siyoum.share_failed')); return; }
            let file = null;
            try { file = new File([blob], fileName, { type: 'image/png' }); } catch (e) { file = null; }
            if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                navigator.share({ files: [file], title: t('siyoum.share_title', { title: entry.title }) }).then(() => say(''), () => { /* annulé */ });
                return;
            }
            try {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                say(t('siyoum.share_saved'));
            } catch (e) { say(t('siyoum.share_failed')); }
        }, 'image/png');
    });
}
