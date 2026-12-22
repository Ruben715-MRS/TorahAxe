// =========================================================================
// === TSÉDAKA ET MAASSER : le calcul du mois, le carnet des dons, les questions, les huit degrés (outil « tsedaka ») ===
// =========================================================================
// Quatre onglets : « Calcul » (les revenus, les frais, 10 ou 20 %), « Dons » (ce qu'on a donné, ce qu'il reste, mois par mois), « Questions » et « Tsédaka ».
// Le contenu et les calculs viennent de js/tsedakaCore.js ; l'apparence, des listes de lignes (js/app/ui-rows.js) et des cartes des Téfilines (tf-*).
// Les montants sont gardés sur l'appareil (TS_KEY) et dans les sauvegardes de la personne. Tout ce qui s'affiche passe par textContent, jamais par du HTML.

const TS_KEY = 'maasserLedger';
const TS_SCREEN = 'screen-tool-tsedaka';
let tsTab = 'calcul';
let tsMonth = null;
let tsBook = null;

function tsLoad() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(TS_KEY) || 'null'); } catch (e) { /* stockage indisponible ou illisible : carnet vide */ }
    tsBook = TsedakaCore.normalize(raw);
}
function tsSave() {
    try { localStorage.setItem(TS_KEY, JSON.stringify(tsBook)); }
    catch (e) { if (typeof showToast === 'function') showToast('Impossible d\'enregistrer sur cet appareil.'); }
}
function tsNow() { return TsedakaCore.monthKey(new Date()); }
function tsCurrent() { return TsedakaCore.monthOf(tsBook, tsMonth); }
// Écrit le mois affiché ; un mois redevenu vide quitte le carnet.
function tsPut(month) {
    if (TsedakaCore.isEmpty(month)) delete tsBook.months[tsMonth];
    else tsBook.months[tsMonth] = month;
    tsSave();
}
function tsMoney(cents) { return TsedakaCore.format(cents, tsBook.currency); }
function tsSymbol() { return TsedakaCore.CURRENCIES.find(c => c[0] === tsBook.currency)[1]; }

function toolTsedakaInit() {
    tsLoad();
    tsMonth = tsNow();
    tsTab = 'calcul';
    tsRender();
}

function tsRender() {
    const body = toolEl('tool-tsedaka-body');
    if (!body) return;
    toolClear(body);
    const tabs = uiNode('div');
    tabs.id = 'ts-tabs';
    tabs.setAttribute('aria-label', 'Rubriques de la tsédaka');
    toolTabs(tabs, [
        { id: 'calcul', label: 'Calcul', btnId: 'ts-tab-calcul' },
        { id: 'dons', label: 'Dons', btnId: 'ts-tab-dons' },
        { id: 'questions', label: 'Questions', btnId: 'ts-tab-questions' },
        { id: 'tsedaka', label: 'Tsédaka', btnId: 'ts-tab-tsedaka' }
    ], tsTab, id => tsGo(id));
    body.appendChild(tabs);
    ({ calcul: tsRenderCalc, dons: tsRenderGifts, questions: tsRenderQuestions, tsedaka: tsRenderTsedaka })[tsTab](body);
}
function tsGo(tab) {
    tsTab = tab;
    tsRender();
    const screen = document.getElementById(TS_SCREEN);
    if (screen) screen.scrollTop = 0;
}

// --- Le mois affiché ------------------------------------------------------------------------------------------------------------------------------
function tsMonthBar() {
    const bar = uiNode('div', 'ts-month');
    const step = (n, label, sign) => {
        const b = uiNode('button', 'ts-month-btn', sign);
        b.type = 'button';
        b.id = n < 0 ? 'ts-month-prev' : 'ts-month-next';
        b.setAttribute('aria-label', label);
        b.disabled = n > 0 && tsMonth >= tsNow();
        b.onclick = () => { tsMonth = TsedakaCore.shiftMonth(tsMonth, n); tsRender(); };
        return b;
    };
    bar.appendChild(step(-1, 'Mois précédent', '‹'));
    const name = uiNode('strong', 'ts-month-name', TsedakaCore.monthLabel(tsMonth));
    name.setAttribute('aria-live', 'polite');
    bar.appendChild(name);
    bar.appendChild(step(1, 'Mois suivant', '›'));
    return bar;
}

// --- Calcul ----------------------------------------------------------------------------------------------------------------------------------------
// Une ligne de montant : le libellé à gauche, la saisie à droite ; « i » déplie la précision, s'il y en a une.
function tsAmountRow(item, side) {
    const row = uiNode('div', 'ui-row ts-row');
    const input = uiNode('input', 'ts-amount');
    input.id = 'ts-' + side + '-' + item.id;
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.placeholder = '0';
    input.value = TsedakaCore.inputValue(tsCurrent()[side][item.id] || 0);
    const label = uiNode('label', 'ui-row-text');
    label.htmlFor = input.id;
    label.appendChild(uiNode('span', 'ui-row-title', item.title));
    label.appendChild(uiNode('span', 'ui-row-sub', item.sub));
    row.appendChild(label);
    let note = null;
    if (item.note) {
        note = uiNode('p', 'ts-row-note', item.note);
        note.id = input.id + '-note';
        note.hidden = true;
        const info = uiNode('button', 'ts-info', 'i');
        info.type = 'button';
        info.setAttribute('aria-label', 'Précision : ' + item.title);
        info.setAttribute('aria-expanded', 'false');
        info.setAttribute('aria-controls', note.id);
        info.onclick = () => { note.hidden = !note.hidden; info.setAttribute('aria-expanded', String(!note.hidden)); };
        row.appendChild(info);
    }
    row.appendChild(input);
    const unit = uiNode('span', 'ts-unit', tsSymbol());
    unit.setAttribute('aria-hidden', 'true');
    row.appendChild(unit);
    if (note) row.appendChild(note);
    input.addEventListener('input', () => {
        const m = tsCurrent();
        const cents = TsedakaCore.parseAmount(input.value);
        if (cents) m[side][item.id] = cents; else delete m[side][item.id];
        tsPut(m);
        tsUpdateResult();
    });
    input.addEventListener('blur', () => { input.value = TsedakaCore.inputValue(tsCurrent()[side][item.id] || 0); });
    return row;
}
function tsAmountList(body, title, items, side, totalId) {
    const head = uiNode('div', 'ts-head');
    head.appendChild(uiListHead(title));
    if (totalId) { const total = uiNode('span', 'ts-total'); total.id = totalId; head.appendChild(total); }
    body.appendChild(head);
    const list = uiList();
    items.forEach(item => list.appendChild(tsAmountRow(item, side)));
    body.appendChild(list);
    return list;
}

function tsRenderCalc(body) {
    const m = tsCurrent();
    body.appendChild(tsMonthBar());
    const from = Object.keys(m.in).length ? null : TsedakaCore.previousFilled(tsBook, tsMonth);
    if (from) {
        const copy = uiList();
        copy.appendChild(uiLinkRow({ id: 'ts-copy', title: 'Reprendre les montants', sub: TsedakaCore.monthLabel(from), onClick: () => { tsPut(TsedakaCore.copyFrom(tsBook, from, tsMonth)); tsRender(); } }));
        body.appendChild(copy);
    }
    tsAmountList(body, 'Revenus du mois', TsedakaCore.INCOME, 'in', 'ts-total-in');
    const costs = tsAmountList(body, 'À déduire', TsedakaCore.COSTS, 'out', 'ts-total-out');
    costs.appendChild(uiSwitchRow({
        id: 'ts-tight', title: 'Mon budget est serré', sub: 'Déduire aussi les dépenses du foyer', checked: m.tight,
        onChange: on => { const cur = tsCurrent(); cur.tight = on; if (!TsedakaCore.isEmpty(cur)) tsPut(cur); else tsBook.months[tsMonth] = cur; home.hidden = !on; tsUpdateResult(); }
    }));
    const home = uiNode('div', 'ts-home');
    home.hidden = !m.tight;
    tsAmountList(home, 'Dépenses du foyer', TsedakaCore.HOME, 'out');
    body.appendChild(home);

    const result = uiNode('section', 'ts-result');
    result.id = 'ts-result';
    body.appendChild(result);
    tsUpdateResult();

    const more = uiList();
    more.appendChild(uiSelectRow({
        id: 'ts-currency', title: 'Monnaie', options: TsedakaCore.CURRENCIES.map(c => [c[0], c[0] === c[1] ? c[0] : c[1] + ' · ' + c[0]]), value: tsBook.currency,
        onChange: v => { tsBook.currency = v; tsSave(); tsRender(); }
    }));
    const clear = uiNode('button', 'ui-row is-action');
    clear.type = 'button';
    clear.id = 'ts-clear';
    clear.textContent = 'Effacer les montants de ce mois';
    clear.onclick = () => {
        if (!window.confirm('Effacer les revenus et les frais de ce mois ? Les dons notés sont gardés.')) return;
        const cur = tsCurrent();
        cur.in = {}; cur.out = {}; cur.tight = false;
        tsPut(cur);
        tsRender();
    };
    more.appendChild(clear);
    body.appendChild(more);
    body.appendChild(uiListFoot('Vos montants ne nous sont jamais envoyés : ils restent sur cet appareil et dans vos propres sauvegardes (iCloud si vous l\'activez, ou Google sur Android). Changer de monnaie ne convertit pas les sommes. Postes du calcul d\'après maasser.com (Torah-Box). Pour un cas particulier, demandez à votre rabbin.'));
}

function tsResultLine(label, value, strong) {
    const line = uiNode('div', 'ts-line' + (strong ? ' is-strong' : ''));
    line.appendChild(uiNode('span', '', label));
    line.appendChild(uiNode('span', 'ts-line-value', value));
    return line;
}
function tsLeftLine(r) {
    if (r.left > 0) return tsResultLine('Reste à donner', tsMoney(r.left), true);
    return r.left < 0 ? tsResultLine('Donné d\'avance', tsMoney(-r.left), true) : tsResultLine('Reste à donner', 'Tout est donné', true);
}
// Refait seulement les totaux et le résultat : la saisie en cours garde le clavier.
function tsUpdateResult() {
    const box = toolEl('ts-result');
    if (!box) return;
    const m = tsCurrent(), r = TsedakaCore.compute(m);
    toolEl('ts-total-in').textContent = r.income ? tsMoney(r.income) : '';
    toolEl('ts-total-out').textContent = r.costs ? tsMoney(r.costs) : '';
    toolClear(box);
    const top = uiNode('div', 'ts-result-top');
    const main = uiNode('div', 'ts-result-main');
    main.appendChild(uiNode('span', 'ts-result-label', 'Maasser du mois'));
    const due = uiNode('strong', 'ts-result-due', tsMoney(r.due));
    due.id = 'ts-due';
    due.setAttribute('aria-live', 'polite');
    main.appendChild(due);
    top.appendChild(main);
    const rates = uiNode('div', 'ts-rates');
    rates.setAttribute('role', 'group');
    rates.setAttribute('aria-label', 'Part à donner');
    TsedakaCore.RATES.forEach(rate => {
        const b = uiNode('button', 'ts-rate', rate + '\u00a0%');
        b.type = 'button';
        b.id = 'ts-rate-' + rate;
        b.setAttribute('aria-pressed', String(r.rate === rate));
        b.onclick = () => {
            const cur = tsCurrent();
            cur.rate = rate;
            tsBook.rate = rate;     // le choix vaut aussi pour les prochains mois
            tsPut(cur);
            tsUpdateResult();
            toolEl('ts-rate-' + rate).focus();
        };
        rates.appendChild(b);
    });
    top.appendChild(rates);
    box.appendChild(top);
    if (r.income && !r.base) box.appendChild(uiNode('p', 'ts-result-note', 'Vos frais dépassent vos revenus : rien à prélever ce mois-ci.'));
    else box.appendChild(tsResultLine('Revenu soumis au maasser', tsMoney(r.base)));
    if (r.given) {
        box.appendChild(tsResultLine('Déjà donné', tsMoney(r.given)));
        box.appendChild(tsLeftLine(r));
    }
    const go = uiNode('button', 'ts-result-btn', 'Noter un don');
    go.type = 'button';
    go.id = 'ts-go-gifts';
    go.onclick = () => tsGo('dons');
    box.appendChild(go);
}

// --- Dons --------------------------------------------------------------------------------------------------------------------------------------------
function tsDay(day) {
    if (!day) return '';
    const p = day.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(p[0], p[1] - 1, p[2]));
}
function tsToday() { const d = new Date(); return TsedakaCore.monthKey(d) + '-' + String(d.getDate()).padStart(2, '0'); }

function tsRenderGifts(body) {
    const m = tsCurrent(), r = TsedakaCore.compute(m);
    body.appendChild(tsMonthBar());
    const box = uiNode('section', 'ts-result');
    box.appendChild(tsResultLine('Maasser du mois', tsMoney(r.due)));
    box.appendChild(tsResultLine('Déjà donné', tsMoney(r.given)));
    box.appendChild(r.due || r.given ? tsLeftLine(r) : uiNode('p', 'ts-result-note', 'Remplissez le calcul du mois pour savoir combien donner.'));
    body.appendChild(box);

    const form = uiNode('form', 'ts-form');
    const amount = uiNode('input', 'tool-input ts-form-amount');
    amount.id = 'ts-gift-amount'; amount.type = 'text'; amount.inputMode = 'decimal'; amount.autocomplete = 'off';
    amount.placeholder = 'Montant (' + tsSymbol() + ')';
    amount.setAttribute('aria-label', 'Montant du don');
    const to = uiNode('input', 'tool-input ts-form-to');
    to.id = 'ts-gift-to'; to.type = 'text'; to.maxLength = 80; to.autocomplete = 'off';
    to.placeholder = 'À qui (facultatif)';
    to.setAttribute('aria-label', 'Bénéficiaire du don, facultatif');
    const add = uiNode('button', 'action-btn-wide', 'Ajouter ce don');
    add.type = 'submit';
    add.id = 'ts-gift-add';
    form.append(amount, to, add);
    form.onsubmit = e => {
        e.preventDefault();
        const cents = TsedakaCore.parseAmount(amount.value);
        if (!cents) { amount.focus(); if (typeof showToast === 'function') showToast('Indiquez le montant du don.'); return; }
        const cur = tsCurrent();
        cur.gifts.unshift({ id: String(Date.now()), day: tsToday(), amount: cents, to: to.value.trim() });
        tsPut(cur);
        tsRender();
    };
    body.appendChild(form);

    if (m.gifts.length) {
        body.appendChild(uiListHead('Dons du mois'));
        const list = uiList();
        m.gifts.forEach(g => {
            const row = uiNode('div', 'ui-row');
            const text = uiNode('span', 'ui-row-text');
            text.appendChild(uiNode('span', 'ui-row-title', g.to || 'Don'));
            if (g.day) text.appendChild(uiNode('span', 'ui-row-sub', 'Noté le ' + tsDay(g.day)));
            row.appendChild(text);
            row.appendChild(uiNode('span', 'ui-row-value', tsMoney(g.amount)));
            const del = uiNode('button', 'ui-row-remove', 'Retirer');
            del.type = 'button';
            del.setAttribute('aria-label', 'Retirer le don de ' + tsMoney(g.amount) + (g.to ? ' à ' + g.to : ''));
            del.onclick = () => {
                if (!window.confirm('Retirer ce don du carnet ?')) return;
                const cur = tsCurrent();
                cur.gifts = cur.gifts.filter(x => x.id !== g.id);
                tsPut(cur);
                tsRender();
            };
            row.appendChild(del);
            list.appendChild(row);
        });
        body.appendChild(list);
    }

    const all = TsedakaCore.summary(tsBook);
    if (!all.months.length) return;
    body.appendChild(uiListHead('Tous les mois'));
    const months = uiList();
    months.id = 'ts-months';
    const state = left => left > 0 ? 'Reste ' + tsMoney(left) : left < 0 ? 'Avance ' + tsMoney(-left) : 'À jour';
    all.months.forEach(x => months.appendChild(uiValueRow(TsedakaCore.monthLabel(x.key), state(x.left), () => { tsMonth = x.key; tsGo('dons'); })));
    const total = uiNode('div', 'ui-row ts-balance');
    total.id = 'ts-balance';
    total.appendChild(uiNode('span', 'ui-row-text', 'Solde'));
    total.appendChild(uiNode('span', 'ui-row-value', state(all.left)));
    months.appendChild(total);
    body.appendChild(months);
}

// --- Questions -----------------------------------------------------------------------------------------------------------------------------------------
function tsRenderQuestions(body) {
    TsedakaCore.QUESTIONS.forEach(group => {
        body.appendChild(uiListHead(group.title));
        const list = uiList('ts-questions');
        group.items.forEach(item => {
            const d = uiNode('details', 'ts-q');
            d.appendChild(uiNode('summary', 'ui-row', item.q));
            item.a.forEach(text => d.appendChild(uiNode('p', 'ts-a', text)));
            if (item.src) d.appendChild(uiNode('p', 'tf-src ts-src', item.src));
            list.appendChild(d);
        });
        body.appendChild(list);
    });
    body.appendChild(uiListFoot('Un résumé pour apprendre : pour un cas particulier, demandez à votre rabbin.'));
}

// --- Tsédaka -------------------------------------------------------------------------------------------------------------------------------------------
function tsCard(c) {
    const card = uiNode('section', 'tf-card');
    card.appendChild(uiNode('h3', 'tf-card-title', c.title));
    if (c.items.length === 1) card.appendChild(uiNode('p', 'tf-intro ts-story', c.items[0]));
    else {
        const ul = uiNode('ul', 'tf-items');
        c.items.forEach(text => ul.appendChild(uiNode('li', '', text)));
        card.appendChild(ul);
    }
    card.appendChild(uiNode('p', 'tf-src', c.src));
    return card;
}
function tsOpenText(x) {
    if (x.tanakh) {
        toolReturns.tanakh = TS_SCREEN;
        tanakhOpenAt(x.tanakh[0], x.tanakh[1] - 1, 'both', [x.tanakh[2] - 1, x.tanakh[3] - 1]);
    } else if (x.talmud) {
        openTool('talmud', TS_SCREEN);
        talmudOpenAt(x.talmud[0], x.talmud[1]);
    } else if (x.choulhan) choulhanOpenAt('yoreh-deah', x.choulhan[0], TS_SCREEN, x.choulhan[1] - 1, { direct: true });
    else if (x.rambam) sefOpenChapter('rambam', x.rambam[0], x.rambam[1] - 1, TS_SCREEN);
}
function tsRenderTsedaka(body) {
    body.appendChild(tsCard(TsedakaCore.INTRO));
    const degrees = uiNode('div');
    degrees.appendChild(uiListHead('Les huit degrés, du plus haut au plus bas'));
    const list = uiNode('ol', 'ui-list ts-degrees');
    TsedakaCore.DEGREES.forEach(([title, sub], i) => {
        const row = uiNode('li', 'ui-row');
        const n = uiNode('span', 'tf-step-n', String(i + 1));
        n.setAttribute('aria-hidden', 'true');
        row.appendChild(n);
        row.appendChild(uiRowText(title, sub));
        list.appendChild(row);
    });
    degrees.appendChild(list);
    degrees.appendChild(uiListFoot('Rambam, dons aux pauvres 10:7-14 ; Choulhan Aroukh, Yoré Dé\'a 249:6-13'.replace(' ;', '\u202f;')));
    body.appendChild(degrees);
    TsedakaCore.CARDS.forEach(c => body.appendChild(tsCard(c)));
    const texts = uiNode('div');
    texts.appendChild(uiListHead('Lire les textes'));
    const links = uiList();
    TsedakaCore.TEXTS.forEach(x => links.appendChild(uiValueRow(x.label, x.ref, () => tsOpenText(x))));
    texts.appendChild(links);
    body.appendChild(texts);
}
