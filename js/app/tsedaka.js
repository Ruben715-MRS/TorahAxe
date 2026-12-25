// =========================================================================
// === TSÉDAKA ET MAASSER : la boîte virtuelle, le calcul du mois, le carnet des dons, les questions, les huit degrés (outil « tsedaka ») ===
// =========================================================================
// Cinq onglets : « Ma boîte » (des pièces à toucher ; le Siddour ouvre la même en feuille, tsOpenBoxSheet), « Calcul » (les revenus, les frais, 10 ou 20 %), « Dons » (ce qu'on a donné, ce qu'il reste, mois par mois), « Questions » et « Repères ».
// Le contenu et les calculs viennent de js/tsedakaCore.js ; l'apparence, des listes de lignes (js/app/ui-rows.js) et des cartes des Téfilines (tf-*).
// Les montants sont gardés sur l'appareil (TS_KEY) et dans les sauvegardes de la personne. Tout ce qui s'affiche passe par textContent, jamais par du HTML.

const TS_KEY = 'maasserLedger';
const TS_SCREEN = 'screen-tool-tsedaka';
let tsTab = 'boite';
let tsGiving = false;   // l'écran « J'ai donné », à la place de la boîte
let tsMonth = null;
let tsBook = null;

function tsLoad() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(TS_KEY) || 'null'); } catch (e) { /* stockage indisponible ou illisible : carnet vide */ }
    const preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    tsBook = TsedakaCore.normalize(raw, TsedakaCore.defaultCurrency(preferred));
}
function tsSave() {
    try { localStorage.setItem(TS_KEY, JSON.stringify(tsBook)); }
    catch (e) { if (typeof showToast === 'function') showToast(tx('Impossible d\'enregistrer sur cet appareil.')); }
}
function tsNow() { return TsedakaCore.monthKey(new Date()); }
function tsCurrent() { return TsedakaCore.monthOf(tsBook, tsMonth); }
// Écrit le mois affiché ; un mois redevenu vide quitte le carnet.
function tsPut(month) {
    if (TsedakaCore.isEmpty(month)) delete tsBook.months[tsMonth];
    else tsBook.months[tsMonth] = month;
    tsSave();
}
// Un élément dont le texte français passe par `tx` ; pour ce que l'utilisateur a écrit lui-même (à qui il donne), uiNode.
function tsNode(tag, className, text) { return uiNode(tag, className, text === undefined ? undefined : tx(text)); }
function tsMoney(cents, code) { return TsedakaCore.format(cents, code || tsBook.currency, uiLocale()); }
function tsMonthName(key) { return TsedakaCore.monthLabel(key, uiLocale()); }
function tsInput(cents) { return TsedakaCore.inputValue(cents, UI_LANG !== LanguageCore.BASE); }
function tsSymbol() { return tx(TsedakaCore.CURRENCIES.find(c => c[0] === tsBook.currency)[1]); }
function tsCoinName(coin) { return coin.value >= 100 ? tsMoney(coin.value) : coin.value + '\u00a0' + tx(coin.minorName); }

function toolTsedakaInit() {
    tsLoad();
    tsMonth = tsNow();
    tsTab = 'boite';
    tsGiving = false;
    tsRender();
}

function tsRender() {
    const body = toolEl('tool-tsedaka-body');
    if (!body) return;
    toolClear(body);
    const tabs = tsNode('div');
    tabs.id = 'ts-tabs';
    tabs.setAttribute('aria-label', tx('Rubriques de la tsédaka'));
    toolTabs(tabs, [
        { id: 'boite', label: tx('Ma boîte'), btnId: 'ts-tab-boite' },
        { id: 'calcul', label: tx('Calcul'), btnId: 'ts-tab-calcul' },
        { id: 'dons', label: tx('Dons'), btnId: 'ts-tab-dons' },
        { id: 'questions', label: tx('Questions'), btnId: 'ts-tab-questions' },
        { id: 'tsedaka', label: tx('Repères'), btnId: 'ts-tab-tsedaka' }
    ], tsTab, id => tsGo(id));
    body.appendChild(tabs);
    ({ boite: tsGiving ? tsRenderGive : tsRenderBox, calcul: tsRenderCalc, dons: tsRenderGifts, questions: tsRenderQuestions, tsedaka: tsRenderTsedaka })[tsTab](body);
}
function tsGo(tab) {
    tsTab = tab;
    tsGiving = false;
    tsRender();
    const screen = document.getElementById(TS_SCREEN);
    if (screen) screen.scrollTop = 0;
}

// --- Ma boîte --------------------------------------------------------------------------------------------------------------------------------------
// Le dessin de la pièce (js/tsedakaCoins.js), posé forme par forme.
function tsCoinFace(el, coin, width) {
    const NS = 'http://www.w3.org/2000/svg', art = TsedakaCoins.draw(coin);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + art.box.join(' '));
    svg.setAttribute('aria-hidden', 'true');
    art.nodes.forEach(([tag, attrs, text]) => {
        const e = document.createElementNS(NS, tag);
        Object.keys(attrs).forEach(k => { if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]); });
        if (text) e.textContent = text;
        svg.appendChild(e);
    });
    el.style.width = Math.round(width) + 'px';
    el.appendChild(svg);
    return el;
}
// Le réglage de la monnaie, dans « Ma boîte » et dans « Calcul ».
function tsCurrencyList() {
    const list = uiList(), others = Object.keys(tsBook.boxes).map(c => tsMoney(tsBook.boxes[c].total, c) + (/^(USD|CAD)$/.test(c) ? ' (' + c + ')' : ''));
    list.appendChild(uiSelectRow({
        id: 'ts-currency', title: tx('Monnaie'), sub: others.length ? tx('Gardé dans vos autres boîtes\u00a0: {sums}', { sums: others.join(', ') }) : '',
        options: TsedakaCore.CURRENCIES.map(c => [c[0], tx(c[2])]), value: tsBook.currency,
        // Ne pas redonner le focus à la liste après le nouveau dessin : sur iPhone, cela la rouvre aussitôt.
        onChange: v => { TsedakaCore.setCurrency(tsBook, v); tsSave(); tsRender(); }
    }));
    return list;
}
// Les pièces à toucher ; `onAdd(pièce)` après chaque ajout. La vibration partout, le son seulement dans la boîte (pas pendant la prière).
function tsCoinGrid(coins, onAdd) {
    const grid = tsNode('div', 'ts-coins');
    coins.forEach(coin => {
        const b = tsCoinFace(tsNode('button', 'ts-coin'), coin, coin.width);
        b.type = 'button';
        b.setAttribute('aria-label', tx('Mettre {coin} dans la boîte', { coin: tsCoinName(coin) }));
        b.onclick = () => {
            tsBook.box = TsedakaCore.addCoin(tsBook.box, coin.value, tsToday());
            tsSave();
            if (typeof triggerHaptic === 'function') triggerHaptic('light');
            onAdd(coin);
        };
        grid.appendChild(b);
    });
    return grid;
}
function tsUndoCoin() { tsBook.box = TsedakaCore.takeCoin(tsBook.box); tsSave(); }
function tsBoxSince(box) {
    if (!box.total) return tx('La boîte est vide : touchez une pièce.');
    const p = { n: box.count, day: tsDay(box.since) };
    if (box.count > 1) return box.since ? tx('{n} pièces depuis le {day}', p) : tx('{n} pièces', p);
    return box.since ? tx('{n} pièce depuis le {day}', p) : tx('{n} pièce', p);
}
// La tuile du raccourci « Tsédaka » (js/app/shortcuts.js) : la somme en attente, ou rien.
function tsBoxCaption() {
    tsLoad();
    return tsBook.box.total ? tx('{sum} à donner', { sum: tsMoney(tsBook.box.total) }) : '';
}
// Chaque pièce garde sa place d'après son rang : au-delà de BOX_SHOWN, les nouvelles recouvrent les plus anciennes.
function tsDrawPile(pile, dropLast) {
    toolClear(pile);
    const box = tsBook.box, known = TsedakaCore.coins(tsBook.currency);
    box.coins.forEach((value, i) => {
        const coin = known.find(c => c.value === value) || { metal: 'silver', label: '', width: 54 };   // une pièce retirée de la liste depuis
        const slot = (box.count - box.coins.length + i) % TsedakaCore.BOX_SHOWN, row = Math.floor(slot / 7);
        const el = tsCoinFace(tsNode('span', 'ts-pile-coin' + (dropLast && i === box.coins.length - 1 ? ' is-new' : '')), coin, coin.width * (coin.note ? 0.55 : 0.62));
        el.style.left = (4 + (slot % 7) * 31 + (row % 2) * 5) + 'px';
        el.style.bottom = (5 + row * 20 + (slot * 5) % 4) + 'px';
        pile.appendChild(el);
    });
}
function tsRenderBox(body) {
    const sum = tsNode('div', 'ts-box-sum');
    sum.setAttribute('aria-live', 'polite');
    const total = tsNode('strong', 'ts-box-total');
    total.id = 'ts-box-total';
    const since = tsNode('span', 'ts-box-since');
    sum.append(total, since);
    const box = tsNode('div', 'ts-box');
    box.setAttribute('aria-hidden', 'true');
    const he = tsNode('span', 'ts-box-he', 'צדקה');
    he.lang = 'he';
    he.dir = 'rtl';
    const glass = tsNode('div', 'ts-box-glass');
    const pile = tsNode('div', 'ts-pile');
    glass.append(he, pile);
    box.append(tsNode('div', 'ts-box-lid'), glass, tsNode('div', 'ts-box-foot'));
    const undo = tsNode('button', 'ts-box-undo', 'Reprendre la dernière pièce');
    undo.type = 'button';
    undo.id = 'ts-box-undo';
    const give = tsNode('button', 'action-btn-wide', 'J\'ai donné\u00a0: vider la boîte');
    give.type = 'button';
    give.id = 'ts-box-give';
    const update = dropLast => {
        total.textContent = tsMoney(tsBook.box.total);
        since.textContent = tsBoxSince(tsBook.box);
        undo.disabled = !tsBook.box.coins.length;
        give.disabled = !tsBook.box.total;
        tsDrawPile(pile, dropLast);
    };
    undo.onclick = () => { tsUndoCoin(); update(false); };
    give.onclick = () => { tsGiving = true; tsRender(); const s = document.getElementById(TS_SCREEN); if (s) s.scrollTop = 0; };
    body.append(sum, box, tsCoinGrid(TsedakaCore.coins(tsBook.currency), () => { update(true); if (typeof playCoinSound === 'function') playCoinSound(); }), undo, give);
    body.appendChild(tsCurrencyList());
    // L'accès rapide : le raccourci « Tsédaka » de l'étoile ouvre cet écran.
    const pin = tsNode('div', 'ts-box-pin');
    pin.id = 'ts-box-pin';
    body.appendChild(pin);
    if (typeof scPinSlot === 'function') scPinSlot(pin, 'tsedaka');
    body.appendChild(uiListFoot(tx(TsedakaCore.BOX_NOTE)));
    update(false);
}

// « J'ai donné » : le montant réel, à qui, dans le maasser ou non ; le don entre dans le carnet et la boîte se vide.
function tsRenderGive(body) {
    const box = tsBook.box;
    tsMonth = tsNow();
    const head = tsNode('section', 'ts-result');
    head.appendChild(tsNode('span', 'ts-result-label', 'Dans ma boîte'));
    head.appendChild(tsNode('strong', 'ts-result-due ts-give-total', tsMoney(box.total)));
    head.appendChild(tsNode('p', 'ts-result-note', tsBoxSince(box)));
    body.appendChild(head);
    const form = tsNode('form', 'ts-give');
    const field = (id, label, input) => {
        const l = tsNode('label', 'ts-give-label', label);
        l.htmlFor = input.id = id;
        input.className = 'tool-input';
        input.type = 'text';
        input.autocomplete = 'off';
        form.append(l, input);
        return input;
    };
    const amount = field('ts-give-amount', tx('Montant réellement donné ({symbol})', { symbol: tsSymbol() }), tsNode('input'));
    amount.inputMode = 'decimal';
    amount.value = tsInput(box.total);
    const to = field('ts-give-to', 'À qui (facultatif)', tsNode('input'));
    to.maxLength = 80;
    to.placeholder = tx('Une association, une personne…');
    let counts = true;
    const list = uiList();
    list.appendChild(uiSwitchRow({ id: 'ts-give-maasser', title: tx('Compter dans mon maasser'), sub: ' ', checked: true, onChange: on => { counts = on; update(); } }));
    const sub = list.querySelector('.ui-row-sub');
    const rest = tsNode('p', 'ui-list-foot');
    rest.setAttribute('aria-live', 'polite');
    const update = () => {
        const cents = TsedakaCore.parseAmount(amount.value), r = TsedakaCore.compute(tsCurrent());
        sub.textContent = !counts ? tx('Le don est noté à part, sans toucher au maasser.')
            : r.left > 0 ? tx('{month}\u00a0: reste {left} à donner, puis {after}.', { month: tsMonthName(tsMonth), left: tsMoney(r.left), after: tsMoney(Math.max(0, r.left - cents)) })
                : tx('Le don entre dans votre carnet du mois.');
        rest.textContent = cents && cents < box.total ? tx('Vous donnez moins que la boîte\u00a0: {sum} y resteront.', { sum: tsMoney(box.total - cents) }) : tx('La boîte repartira de zéro. Le don reste noté dans l\'onglet «\u00a0Dons\u00a0».');
    };
    amount.oninput = update;
    const ok = tsNode('button', 'action-btn-wide', 'Noter ce don');
    ok.type = 'submit';
    ok.id = 'ts-give-ok';
    const back = () => { tsGiving = false; tsRender(); };
    const link = (text, id, run) => { const b = tsNode('button', 'ts-box-undo', text); b.type = 'button'; b.id = id; b.onclick = run; return b; };
    form.append(list, rest, ok, link('Pas encore', 'ts-give-cancel', back), link('Vider sans noter de don', 'ts-give-empty', () => {
        if (!window.confirm(tx('Vider la boîte sans noter de don ?'))) return;
        tsBook.box = TsedakaCore.normalizeBox(null);
        tsSave();
        back();
    }));
    form.onsubmit = e => {
        e.preventDefault();
        const cents = TsedakaCore.parseAmount(amount.value);
        if (!cents) { amount.focus(); if (typeof showToast === 'function') showToast(tx('Indiquez le montant du don.')); return; }
        const gift = { id: String(Date.now()), day: tsToday(), amount: cents, to: to.value.trim() };
        if (!counts) gift.off = true;
        TsedakaCore.giveBox(tsBook, gift);
        tsSave();
        if (typeof triggerHaptic === 'function') triggerHaptic('success');
        if (typeof showToast === 'function') showToast(tx('Don de {sum} noté dans vos dons.', { sum: tsMoney(cents) }));
        back();
    };
    body.appendChild(form);
    update();
}

// La même boîte en feuille, sans quitter la prière (js/app/siddur.js) : sans son. `done` : le bouton qui referme.
function tsOpenBoxSheet(done) {
    tsLoad();
    sdSheet('Ma boîte de tsédaka', body => {
        let added = [];
        const total = tsNode('strong', 'ts-sheet-total');
        const line = tsNode('div', 'ts-sheet-line');
        const note = tsNode('span');
        note.setAttribute('aria-live', 'polite');
        const undo = tsNode('button', 'ts-box-undo', 'Annuler');
        undo.type = 'button';
        const update = () => {
            total.textContent = tsMoney(tsBook.box.total);
            note.textContent = !added.length ? tx('Touchez une pièce.') : (p => added.length > 1 ? tx('{n} pièces ajoutées\u00a0: {sum}', p) : tx('{n} pièce ajoutée\u00a0: {sum}', p))({ n: added.length, sum: tsMoney(added.reduce((t, v) => t + v, 0)) });
            undo.hidden = !added.length;
        };
        undo.onclick = () => { tsUndoCoin(); added.pop(); update(); };
        line.append(note, undo);
        const ok = tsNode('button', 'action-btn-wide', done);
        ok.type = 'button';
        ok.onclick = () => sdCloseSheet(true);
        const see = tsNode('button', 'ts-box-undo', 'Voir ma boîte');
        see.type = 'button';
        see.onclick = () => { sdCloseSheet(); openTool('tsedaka', 'screen-tool-siddur'); };
        const grid = tsCoinGrid(TsedakaCore.quickCoins(tsBook.currency), coin => { added.push(coin.value); update(); });
        grid.classList.add('is-quick');
        body.classList.add('ts-sheet');
        body.append(total, grid, line, ok, see);
        update();
    });
}

// --- Le mois affiché ------------------------------------------------------------------------------------------------------------------------------
function tsMonthBar() {
    const bar = tsNode('div', 'ts-month');
    const step = (n, label, sign) => {
        const b = tsNode('button', 'ts-month-btn', sign);
        b.type = 'button';
        b.id = n < 0 ? 'ts-month-prev' : 'ts-month-next';
        b.setAttribute('aria-label', tx(label));
        b.disabled = n > 0 && tsMonth >= tsNow();
        b.onclick = () => { tsMonth = TsedakaCore.shiftMonth(tsMonth, n); tsRender(); };
        return b;
    };
    bar.appendChild(step(-1, 'Mois précédent', '‹'));
    const name = tsNode('strong', 'ts-month-name', tsMonthName(tsMonth));
    name.setAttribute('aria-live', 'polite');
    bar.appendChild(name);
    bar.appendChild(step(1, 'Mois suivant', '›'));
    return bar;
}

// --- Calcul ----------------------------------------------------------------------------------------------------------------------------------------
// Une ligne de montant : le libellé à gauche, la saisie à droite ; « i » déplie la précision, s'il y en a une.
function tsAmountRow(item, side) {
    const row = tsNode('div', 'ui-row ts-row');
    const input = tsNode('input', 'ts-amount');
    input.id = 'ts-' + side + '-' + item.id;
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.placeholder = '0';
    input.value = tsInput(tsCurrent()[side][item.id] || 0);
    const label = tsNode('label', 'ui-row-text');
    label.htmlFor = input.id;
    label.appendChild(tsNode('span', 'ui-row-title', item.title));
    label.appendChild(tsNode('span', 'ui-row-sub', item.sub));
    row.appendChild(label);
    let note = null;
    if (item.note) {
        note = tsNode('p', 'ts-row-note', item.note);
        note.id = input.id + '-note';
        note.hidden = true;
        const info = tsNode('button', 'ts-info', 'i');
        info.type = 'button';
        info.setAttribute('aria-label', tx('Précision : {title}', { title: tx(item.title) }));
        info.setAttribute('aria-expanded', 'false');
        info.setAttribute('aria-controls', note.id);
        info.onclick = () => { note.hidden = !note.hidden; info.setAttribute('aria-expanded', String(!note.hidden)); };
        row.appendChild(info);
    }
    row.appendChild(input);
    const unit = tsNode('span', 'ts-unit', tsSymbol());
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
    input.addEventListener('blur', () => { input.value = tsInput(tsCurrent()[side][item.id] || 0); });
    return row;
}
function tsAmountList(body, title, items, side, totalId) {
    const head = tsNode('div', 'ts-head');
    head.appendChild(uiListHead(tx(title)));
    if (totalId) { const total = tsNode('span', 'ts-total'); total.id = totalId; head.appendChild(total); }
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
        copy.appendChild(uiLinkRow({ id: 'ts-copy', title: tx('Reprendre les montants'), sub: tsMonthName(from), onClick: () => { tsPut(TsedakaCore.copyFrom(tsBook, from, tsMonth)); tsRender(); } }));
        body.appendChild(copy);
    }
    tsAmountList(body, 'Revenus du mois', TsedakaCore.INCOME, 'in', 'ts-total-in');
    const costs = tsAmountList(body, 'À déduire', TsedakaCore.COSTS, 'out', 'ts-total-out');
    costs.appendChild(uiSwitchRow({
        id: 'ts-tight', title: tx('Mon budget est serré'), sub: tx('Déduire aussi les dépenses du foyer'), checked: m.tight,
        onChange: on => { const cur = tsCurrent(); cur.tight = on; if (!TsedakaCore.isEmpty(cur)) tsPut(cur); else tsBook.months[tsMonth] = cur; home.hidden = !on; tsUpdateResult(); }
    }));
    const home = tsNode('div', 'ts-home');
    home.hidden = !m.tight;
    tsAmountList(home, 'Dépenses du foyer', TsedakaCore.HOME, 'out');
    body.appendChild(home);

    const result = tsNode('section', 'ts-result');
    result.id = 'ts-result';
    body.appendChild(result);
    tsUpdateResult();

    const more = tsCurrencyList();
    const clear = tsNode('button', 'ui-row is-action');
    clear.type = 'button';
    clear.id = 'ts-clear';
    clear.textContent = tx('Effacer les montants de ce mois');
    clear.onclick = () => {
        if (!window.confirm(tx('Effacer les revenus et les frais de ce mois ? Les dons notés sont gardés.'))) return;
        const cur = tsCurrent();
        cur.in = {}; cur.out = {}; cur.tight = false;
        tsPut(cur);
        tsRender();
    };
    more.appendChild(clear);
    body.appendChild(more);
    body.appendChild(uiListFoot(tx('Vos montants ne nous sont jamais envoyés : ils restent sur cet appareil et dans vos propres sauvegardes (iCloud si vous l\'activez, ou Google sur Android). Changer de monnaie ne convertit pas les sommes. Postes du calcul d\'après maasser.com (Torah-Box). Pour un cas particulier, demandez à votre rabbin.')));
}

function tsResultLine(label, value, strong) {
    const line = tsNode('div', 'ts-line' + (strong ? ' is-strong' : ''));
    line.appendChild(tsNode('span', '', label));
    line.appendChild(tsNode('span', 'ts-line-value', value));
    return line;
}
function tsLeftLine(r) {
    if (r.left > 0) return tsResultLine(tx('Reste à donner'), tsMoney(r.left), true);
    return r.left < 0 ? tsResultLine(tx('Donné d\'avance'), tsMoney(-r.left), true) : tsResultLine(tx('Reste à donner'), tx('Tout est donné'), true);
}
// Refait seulement les totaux et le résultat : la saisie en cours garde le clavier.
function tsUpdateResult() {
    const box = toolEl('ts-result');
    if (!box) return;
    const m = tsCurrent(), r = TsedakaCore.compute(m);
    toolEl('ts-total-in').textContent = r.income ? tsMoney(r.income) : '';
    toolEl('ts-total-out').textContent = r.costs ? tsMoney(r.costs) : '';
    toolClear(box);
    const top = tsNode('div', 'ts-result-top');
    const main = tsNode('div', 'ts-result-main');
    main.appendChild(tsNode('span', 'ts-result-label', 'Maasser du mois'));
    const due = tsNode('strong', 'ts-result-due', tsMoney(r.due));
    due.id = 'ts-due';
    due.setAttribute('aria-live', 'polite');
    main.appendChild(due);
    top.appendChild(main);
    const rates = tsNode('div', 'ts-rates');
    rates.setAttribute('role', 'group');
    rates.setAttribute('aria-label', tx('Part à donner'));
    TsedakaCore.RATES.forEach(rate => {
        const b = tsNode('button', 'ts-rate', rate + tx('\u00a0%'));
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
    if (r.income && !r.base) box.appendChild(tsNode('p', 'ts-result-note', 'Vos frais dépassent vos revenus : rien à prélever ce mois-ci.'));
    else box.appendChild(tsResultLine(tx('Revenu soumis au maasser'), tsMoney(r.base)));
    if (r.given) {
        box.appendChild(tsResultLine(tx('Déjà donné'), tsMoney(r.given)));
        box.appendChild(tsLeftLine(r));
    }
    const go = tsNode('button', 'ts-result-btn', 'Noter un don');
    go.type = 'button';
    go.id = 'ts-go-gifts';
    go.onclick = () => tsGo('dons');
    box.appendChild(go);
}

// --- Dons --------------------------------------------------------------------------------------------------------------------------------------------
function tsDay(day) {
    if (!day) return '';
    const p = day.split('-').map(Number);
    return new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(p[0], p[1] - 1, p[2]));
}
function tsToday() { const d = new Date(); return TsedakaCore.monthKey(d) + '-' + String(d.getDate()).padStart(2, '0'); }

function tsRenderGifts(body) {
    const m = tsCurrent(), r = TsedakaCore.compute(m);
    body.appendChild(tsMonthBar());
    const box = tsNode('section', 'ts-result');
    box.appendChild(tsResultLine(tx('Maasser du mois'), tsMoney(r.due)));
    box.appendChild(tsResultLine(tx('Déjà donné'), tsMoney(r.given)));
    box.appendChild(r.due || r.given ? tsLeftLine(r) : tsNode('p', 'ts-result-note', 'Remplissez le calcul du mois pour savoir combien donner.'));
    body.appendChild(box);

    const form = tsNode('form', 'ts-form');
    const amount = tsNode('input', 'tool-input ts-form-amount');
    amount.id = 'ts-gift-amount'; amount.type = 'text'; amount.inputMode = 'decimal'; amount.autocomplete = 'off';
    amount.placeholder = tx('Montant ({symbol})', { symbol: tsSymbol() });
    amount.setAttribute('aria-label', tx('Montant du don'));
    const to = tsNode('input', 'tool-input ts-form-to');
    to.id = 'ts-gift-to'; to.type = 'text'; to.maxLength = 80; to.autocomplete = 'off';
    to.placeholder = tx('À qui (facultatif)');
    to.setAttribute('aria-label', tx('Bénéficiaire du don, facultatif'));
    const add = tsNode('button', 'action-btn-wide', 'Ajouter ce don');
    add.type = 'submit';
    add.id = 'ts-gift-add';
    form.append(amount, to, add);
    form.onsubmit = e => {
        e.preventDefault();
        const cents = TsedakaCore.parseAmount(amount.value);
        if (!cents) { amount.focus(); if (typeof showToast === 'function') showToast(tx('Indiquez le montant du don.')); return; }
        const cur = tsCurrent();
        cur.gifts.unshift({ id: String(Date.now()), day: tsToday(), amount: cents, to: to.value.trim() });
        tsPut(cur);
        tsRender();
    };
    body.appendChild(form);

    if (m.gifts.length) {
        body.appendChild(uiListHead(tx('Dons du mois')));
        const list = uiList();
        m.gifts.forEach(g => {
            const row = tsNode('div', 'ui-row');
            const text = tsNode('span', 'ui-row-text');
            text.appendChild(uiNode('span', 'ui-row-title', g.to || tx('Don')));
            if (g.day) text.appendChild(tsNode('span', 'ui-row-sub', tx(g.off ? 'Noté le {day} · hors maasser' : 'Noté le {day}', { day: tsDay(g.day) })));
            row.appendChild(text);
            row.appendChild(tsNode('span', 'ui-row-value', tsMoney(g.amount)));
            const del = tsNode('button', 'ui-row-remove', 'Retirer');
            del.type = 'button';
            del.setAttribute('aria-label', tx(g.to ? 'Retirer le don de {sum} à {who}' : 'Retirer le don de {sum}', { sum: tsMoney(g.amount), who: g.to }));
            del.onclick = () => {
                if (!window.confirm(tx('Retirer ce don du carnet ?'))) return;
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
    body.appendChild(uiListHead(tx('Tous les mois')));
    const months = uiList();
    months.id = 'ts-months';
    const state = left => left > 0 ? tx('Reste {sum}', { sum: tsMoney(left) }) : left < 0 ? tx('Avance {sum}', { sum: tsMoney(-left) }) : tx('À jour');
    all.months.forEach(x => months.appendChild(uiValueRow(tsMonthName(x.key), state(x.left), () => { tsMonth = x.key; tsGo('dons'); })));
    const total = tsNode('div', 'ui-row ts-balance');
    total.id = 'ts-balance';
    total.appendChild(tsNode('span', 'ui-row-text', 'Solde'));
    total.appendChild(tsNode('span', 'ui-row-value', state(all.left)));
    months.appendChild(total);
    body.appendChild(months);
}

// --- Questions -----------------------------------------------------------------------------------------------------------------------------------------
function tsRenderQuestions(body) {
    TsedakaCore.QUESTIONS.forEach(group => {
        body.appendChild(uiListHead(tx(group.title)));
        const list = uiList('ts-questions');
        group.items.forEach(item => {
            const d = tsNode('details', 'ts-q');
            d.appendChild(tsNode('summary', 'ui-row', item.q));
            item.a.forEach(text => d.appendChild(tsNode('p', 'ts-a', text)));
            if (item.src) d.appendChild(tsNode('p', 'tf-src ts-src', item.src));
            list.appendChild(d);
        });
        body.appendChild(list);
    });
    body.appendChild(uiListFoot(tx('Un résumé pour apprendre : pour un cas particulier, demandez à votre rabbin.')));
}

// --- Repères -------------------------------------------------------------------------------------------------------------------------------------------
function tsCard(c) {
    const card = tsNode('section', 'tf-card');
    card.appendChild(tsNode('h3', 'tf-card-title', c.title));
    if (c.items.length === 1) card.appendChild(tsNode('p', 'tf-intro ts-story', c.items[0]));
    else {
        const ul = tsNode('ul', 'tf-items');
        c.items.forEach(text => ul.appendChild(tsNode('li', '', text)));
        card.appendChild(ul);
    }
    card.appendChild(tsNode('p', 'tf-src', c.src));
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
    const degrees = tsNode('div');
    degrees.appendChild(uiListHead(tx('Les huit degrés, du plus haut au plus bas')));
    const list = tsNode('ol', 'ui-list ts-degrees');
    TsedakaCore.DEGREES.forEach(([title, sub], i) => {
        const row = tsNode('li', 'ui-row');
        const n = tsNode('span', 'tf-step-n', String(i + 1));
        n.setAttribute('aria-hidden', 'true');
        row.appendChild(n);
        row.appendChild(uiRowText(tx(title), tx(sub)));
        list.appendChild(row);
    });
    degrees.appendChild(list);
    degrees.appendChild(uiListFoot(tx('Rambam, dons aux pauvres 10:7-14\u202f; Choulhan Aroukh, Yoré Dé\'a 249:6-13')));
    body.appendChild(degrees);
    TsedakaCore.CARDS.forEach(c => body.appendChild(tsCard(c)));
    const texts = tsNode('div');
    texts.appendChild(uiListHead(tx('Lire les textes')));
    const links = uiList();
    TsedakaCore.TEXTS.forEach(x => links.appendChild(uiValueRow(tx(x.label), tx(x.ref), () => tsOpenText(x))));
    texts.appendChild(links);
    body.appendChild(texts);
}
