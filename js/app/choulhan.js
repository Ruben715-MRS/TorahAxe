// =========================================================================
// === LE CHOUL'HAN AROUKH (écran : les quatre parties, les simanim, la lecture avec le Rema et la Michna Broura) ===
// =========================================================================
// Le Choul'han Aroukh de Rabbi Yossef Caro en hébreu vocalisé, avec les gloses du Rema (dans un bloc à part, qu'on peut masquer) et, pour Ora'h 'Haïm, la
// Michna Broura du 'Hafets 'Haïm reliée à chaque se'if : une ligne « Michna Broura » sous le se'if déplie ses se'ifim ketanim (ou la case « Michna Broura
// ouverte » les déplie tous). Les données : data/choulhan/ (scripts/build_choulhan.js, règles pures dans js/choulhanCore.js). Chaque paquet de 20 simanim est chargé
// à son ouverture, une seule fois. Vues : l'accueil (les parties), une partie (ses simanim), la lecture (un siman). Tout passe par textContent.

const CHL_KEY = 'choulhanPrefs';
let chlIndex = null;
let chlIndexPromise = null;
const chlFiles = {};   // « orah-haim-3 », « mb-3 » → promesse du fichier
let chlLastError = null;   // le dernier échec de lecture (app allégée : un texte du pack de la Bibliothèque à télécharger)
// view : 'home' | 'part' | 'read' ; remaShow : le Rema affiché ; rema : son bloc en couleur ; remaOnce : affiché pour un lien qui le cite ; mbOpen : toutes les Michna Broura dépliées ; seif : le se'if (rang depuis 0) à montrer à l'ouverture.
const chlState = { view: 'home', part: 'orah-haim', siman: 1, remaShow: true, rema: true, remaOnce: false, mbOpen: false, token: 0, seif: undefined, pending: false };

function chlLoadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(CHL_KEY) || 'null');
        if (p && typeof p === 'object') {
            if (typeof p.part === 'string') chlState.part = p.part;
            if (Number.isInteger(p.siman) && p.siman > 0) chlState.siman = p.siman;
            if (typeof p.remaShow === 'boolean') chlState.remaShow = p.remaShow;
            if (typeof p.rema === 'boolean') chlState.rema = p.rema;
            if (typeof p.mbOpen === 'boolean') chlState.mbOpen = p.mbOpen;
        }
    } catch (e) { /* stockage refusé : les valeurs par défaut */ }
}
function chlSavePrefs() {
    try { localStorage.setItem(CHL_KEY, JSON.stringify({ part: chlState.part, siman: chlState.siman, remaShow: chlState.remaShow, rema: chlState.rema, mbOpen: chlState.mbOpen })); } catch (e) { /* idem */ }
}

function chlLoadIndex() {
    if (!chlIndexPromise) {
        chlIndexPromise = fetch('data/choulhan/index.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(json => {
            chlIndex = json && Array.isArray(json.parts) ? json : null;
            if (!chlIndex) chlIndexPromise = null;
            // Les noms des quatre parties, en anglais quand l'application est en anglais.
            if (chlIndex && UI_LANG !== LanguageCore.BASE) translateGameData('choulhan_parts', chlIndex.parts, ['fr']);
            return chlIndex;
        });
    }
    return chlIndexPromise;
}
function chlFetch(rel) {
    if (!chlFiles[rel]) {
        chlFiles[rel] = fetch('data/choulhan/' + rel + '.json').then(r => (r.ok ? r.json() : null)).catch(e => { chlLastError = e; return null; }).then(json => {
            if (!json) delete chlFiles[rel];
            return json;
        });
    }
    return chlFiles[rel];
}

function toolChoulhanInit() {
    if (typeof packOffer === 'function') packOffer('tool-chl-msg', 'bibliotheque');
    // Une ouverture demandée par un autre écran (« Continuer » de l'accueil, un lien) a déjà lu les préférences et rempli chlState.
    if (!chlState.pending) chlLoadPrefs();
    if (!chlState.pending) { chlState.view = 'home'; chlState.seif = undefined; chlState.katan = undefined; chlState.direct = false; chlState.remaOnce = false; }
    chlState.pending = false;
    chlLoadIndex().then(index => {
        if (!index) { chlMessage(t('choulhan.unavailable')); return; }
        chlRender();
    });
}

// Ouvre un siman (et, facultatif, un se'if, rang depuis 0) : « Continuer » de l'accueil, ou un lien.
// `opts.direct` (un lien) : « Retour » ramène tout de suite à l'écran d'où l'on vient ; `opts.katan` : le se'if katan de la Michna Broura à montrer ;
// `opts.rema` : le lien cite le Rema, on le montre même s'il est masqué (sans changer le réglage).
function choulhanOpenAt(partId, siman, back, seif, opts) {
    chlLoadPrefs();   // avant de poser la cible : les préférences gardent le dernier siman lu, qui l'écraserait
    chlState.direct = !!(opts && opts.direct);
    chlState.katan = opts && opts.katan;
    chlState.remaOnce = !!(opts && opts.rema);
    chlState.view = 'read';
    chlState.part = partId;
    chlState.siman = siman;
    chlState.seif = Number.isInteger(seif) && seif >= 0 ? seif : undefined;
    chlState.pending = true;
    openTool('choulhan', back || 'screen-main');
}

function chlMessage(text) {
    const body = toolEl('chl-body');
    toolClear(body);
    toolClear(toolEl('chl-bar'));
    body.appendChild(sefEl('p', 'tool-small', text));
}

function chlGo(view, patch) {
    if (view !== 'read') chlState.direct = false;   // on a choisi le sommaire : « Retour » suit de nouveau les niveaux
    chlState.katan = undefined;
    chlState.remaOnce = false;
    chlState.view = view;
    Object.assign(chlState, patch || {});
    chlRender();
    const screen = document.getElementById('screen-tool-choulhan');
    if (screen) screen.scrollTop = 0;
}

// Le bouton « Retour » : lecture → partie → accueil → quitte.
function choulhanBack() {
    if (chlState.direct) { chlState.direct = false; toolBack('choulhan'); return; }
    if (chlState.view === 'read') { chlGo('part'); return; }
    if (chlState.view === 'part') { chlGo('home'); return; }
    toolBack('choulhan');
}

function chlRender() {
    const part = ChoulhanCore.part(chlIndex, chlState.part);
    if (chlState.view !== 'home' && !part) chlState.view = 'home';
    const title = toolEl('chl-title');
    const intro = document.querySelector('#screen-tool-choulhan .modes-header-subtitle');
    if (intro) intro.hidden = chlState.view !== 'home';
    toolClear(toolEl('chl-bar'));
    if (title) title.textContent = chlState.view === 'home' ? t('choulhan.title') : t('choulhan.title_part', { part: part.fr });
    if (chlState.view === 'part') chlDrawPart(part);
    else if (chlState.view === 'read') chlDrawRead(part);
    else chlDrawHome();
    if (typeof readerApplySize === 'function') readerApplySize();
}

// --- L'accueil : les quatre parties ----------------------------------------------------------------------------------------
function chlDrawHome() {
    const body = toolEl('chl-body');
    toolClear(body);
    const last = typeof homeStudyOf === 'function' ? homeStudyOf('choulhan') : null;
    const lastPart = ChoulhanCore.part(chlIndex, chlState.part);
    if (last && lastPart) {
        const list = uiList();
        list.appendChild(uiValueRow(t('choulhan.resume'), last.title.replace(/^[^·]*·\s*/, ''), () => chlGo('read', { seif: undefined })));
        body.appendChild(list);
    }
    body.appendChild(uiListHead(t('choulhan.parts')));
    const parts = uiList();
    chlIndex.parts.forEach(p => {
        const row = uiValueRow(p.fr, p.he, () => chlGo('part', { part: p.id }));
        row.querySelector('.ui-row-value').lang = 'he';
        parts.appendChild(row);
    });
    body.appendChild(parts);
    body.appendChild(uiListFoot(t('choulhan.parts_foot')));
}

// --- Une partie : ses simanim, par centaines -------------------------------------------------------------------------------
function chlDrawPart(part) {
    const body = toolEl('chl-body');
    toolClear(body);
    ChoulhanCore.groups(part).forEach(g => {
        body.appendChild(uiListHead(t('choulhan.group', { from: g.from, to: g.to })));
        const grid = sefEl('div', 'chl-grid');
        for (let s = g.from; s <= g.to; s++) {
            const b = sefButton('chl-siman', String(s), () => chlGo('read', { siman: s, seif: undefined }));
            b.setAttribute('aria-label', t('choulhan.siman_aria', { n: s }));
            if (s === chlState.siman) b.classList.add('is-current');
            grid.appendChild(b);
        }
        body.appendChild(grid);
    });
}

// --- La lecture d'un siman --------------------------------------------------------------------------------------------------
function chlDrawRead(part) {
    const body = toolEl('chl-body');
    const siman = ChoulhanCore.clampSiman(part, chlState.siman);
    chlState.siman = siman;
    const token = ++chlState.token;
    toolClear(body);
    body.appendChild(sefEl('p', 'tool-small', t('sefarim.loading')));
    const files = [chlFetch(ChoulhanCore.fileOf(chlIndex, part.id, siman, false))];
    if (part.mb) files.push(chlFetch(ChoulhanCore.fileOf(chlIndex, part.id, siman, true)));
    Promise.all(files).then(res => {
        if (token !== chlState.token) return;
        const sa = res[0];
        if (!sa || (part.mb && !res[1])) {
            chlMessage(t('choulhan.unavailable'));
            if (typeof packShowError === 'function') packShowError(body.firstChild, chlLastError, t('choulhan.unavailable'), () => chlDrawRead(part));
            return;
        }
        const seifim = sa.simanim[siman - sa.from] || [];
        const mbFile = res[1];
        const mb = mbFile ? ChoulhanCore.mbBySeif(mbFile.simanim[siman - mbFile.from], mbFile.map[siman - mbFile.from], seifim.length) : null;
        chlSavePrefs();
        toolClear(body);
        body.appendChild(sefSizeButtons());
        chlOptions(body, part, !!(mb && mb.some(l => l.length)));
        const card = sefEl('article', 'chem-card sef-card chl-card' + (chlState.rema ? ' has-rema' : ''));
        const head = sefEl('div', 'chl-head');
        head.appendChild(sefEl('h3', '', t('choulhan.siman_aria', { n: siman })));
        head.appendChild(sefHebrew('span', 'chl-heb-n', 'סימן ' + ChoulhanCore.hebrewNumber(siman)));
        card.appendChild(head);
        seifim.forEach((seif, i) => card.appendChild(chlSeif(seif, i, mb ? mb[i] : [])));
        // Un lien vers un se'if katan : on montre le se'if qu'il commente.
        const katan = chlState.katan;
        chlState.katan = undefined;
        const katanSeif = katan && mb ? mb.findIndex(l => l.some(item => item.n === katan)) : -1;
        if (katanSeif >= 0) chlState.seif = katanSeif;
        body.appendChild(card);
        chlCredits(body, part);
        chlMark(part, siman);
        chlBar(part, siman);
        if (typeof readerApplySize === 'function') readerApplySize();
        chlShowSeif(card);
        if (katanSeif >= 0) chlShowKatan(card, katanSeif, mb[katanSeif].findIndex(item => item.n === katan));
    });
}

// Les cases : le Rema affiché, puis son bloc en couleur ; la Michna Broura dépliée partout (seulement quand le siman en a une).
function chlOptions(body, part, hasMb) {
    const list = uiList('chl-options');
    const shown = chlState.remaShow || chlState.remaOnce;
    const color = uiSwitchRow({ title: t('choulhan.opt_rema'), checked: chlState.rema, onChange: on => {
        chlState.rema = on;
        chlSavePrefs();
        const card = body.querySelector('.chl-card');
        if (card) card.classList.toggle('has-rema', on);
    } });
    color.hidden = !shown;
    list.appendChild(uiSwitchRow({ title: t('choulhan.opt_rema_show'), checked: shown, onChange: on => {
        chlState.remaShow = on;
        chlState.remaOnce = false;
        chlSavePrefs();
        color.hidden = !on;
        body.querySelectorAll('.chl-text').forEach(box => chlDrawText(box));
    } }));
    list.appendChild(color);
    if (hasMb) {
        list.appendChild(uiSwitchRow({ title: t('choulhan.opt_mb'), checked: chlState.mbOpen, onChange: on => {
            chlState.mbOpen = on;
            chlSavePrefs();
            body.querySelectorAll('.chl-mb').forEach(box => chlSetMb(box, on));
        } }));
    }
    body.appendChild(list);
}

// Un paragraphe en hébreu, ses références entre parenthèses en petit.
function chlPara(cls, text) {
    const p = sefHebrew('p', cls, '');
    ChoulhanCore.splitSources(text).forEach(piece => p.appendChild(piece.source ? sefEl('span', 'chl-src', piece.text) : document.createTextNode(piece.text)));
    return p;
}

// Le texte d'un se'if : le Mehaber, et le Rema dans son bloc (redessiné quand on l'affiche ou le masque).
function chlDrawText(box) {
    toolClear(box);
    const blocks = ChoulhanCore.blocks(box._seif, chlState.remaShow || chlState.remaOnce);
    blocks.forEach(block => {
        if (!block.rema) { box.appendChild(chlPara('chem-he chl-main', block.text)); return; }
        const rema = sefEl('div', 'chl-rema');
        const label = sefEl('div', 'chl-label');
        label.appendChild(sefEl('span', '', t('choulhan.rema')));
        label.appendChild(sefHebrew('span', 'chl-label-he', 'רמ״א'));
        rema.appendChild(label);
        block.paras.forEach(text => rema.appendChild(chlPara('chem-he', text)));
        box.appendChild(rema);
    });
    if (!blocks.length && ChoulhanCore.hasRema(box._seif)) box.appendChild(sefEl('p', 'tool-small', t('choulhan.rema_only')));
}

// Un se'if : son titre (numéro en chiffres et en lettres), le texte, puis la ligne de la Michna Broura et ses se'ifim ketanim.
function chlSeif(seif, i, mbList) {
    const block = sefEl('section', 'sef-para chl-seif');
    block.dataset.n = String(i);
    const head = sefEl('div', 'chl-seif-head');
    head.appendChild(sefEl('h4', '', t('choulhan.seif', { n: i + 1 })));
    head.appendChild(sefHebrew('span', 'chl-badge', ChoulhanCore.hebrewNumber(i + 1)));
    block.appendChild(head);
    const text = sefEl('div', 'chl-text');
    text._seif = seif;
    chlDrawText(text);
    block.appendChild(text);
    if (mbList && mbList.length) {
        const box = sefEl('div', 'chl-mb');
        box.hidden = true;
        mbList.forEach(item => box.appendChild(chlMbText(item.text)));
        const btn = sefButton('chl-mb-btn', '', () => chlSetMb(box, box.hidden));
        btn.appendChild(sefEl('b', '', t('choulhan.mb')));
        btn.appendChild(sefEl('small', '', t(mbList.length > 1 ? 'choulhan.mb_count' : 'choulhan.mb_count_one', { n: mbList.length })));
        btn.setAttribute('aria-expanded', 'false');
        box._btn = btn;
        block.appendChild(btn);
        block.appendChild(box);
        chlSetMb(box, chlState.mbOpen);
    }
    return block;
}
function chlMbText(text) {
    const parts = ChoulhanCore.mbParts(text);
    const p = sefHebrew('p', 'chem-he chl-mb-text', parts ? '' : text);
    if (!parts) return p;
    p.appendChild(sefEl('b', 'chl-mb-n', parts.letter));
    p.appendChild(document.createTextNode(' '));
    p.appendChild(sefEl('b', '', parts.lemma));
    p.appendChild(document.createTextNode(' — ' + parts.rest));
    return p;
}
function chlSetMb(box, open) {
    box.hidden = !open;
    if (box._btn) box._btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function chlShowSeif(card) {
    if (chlState.seif === undefined) return;
    const block = card.querySelector('.chl-seif[data-n="' + chlState.seif + '"]');
    chlState.seif = undefined;
    if (!block) return;
    block.scrollIntoView({ block: 'center' });
    block.classList.add('is-flash');
    setTimeout(() => block.classList.remove('is-flash'), 2500);
}

// Déplie la Michna Broura du se'if et amène le se'if katan cité sous les yeux.
function chlShowKatan(card, seif, rank) {
    const box = card.querySelector('.chl-seif[data-n="' + seif + '"] .chl-mb');
    if (!box) return;
    chlSetMb(box, true);
    const p = box.children[rank];
    if (!p) return;
    p.scrollIntoView({ block: 'center' });
    p.classList.add('is-flash');
    setTimeout(() => p.classList.remove('is-flash'), 2500);
}

function chlCredits(body, part) {
    const src = chlIndex.sources || {};
    const names = [];
    if (src[part.id]) names.push(src[part.id].name + ' (' + sefLicense(src[part.id].license) + ')');
    if (part.mb && src.mb) names.push(t('choulhan.credit_mb'));
    body.appendChild(sefEl('p', 'tool-small sef-credits', t('choulhan.credits', { source: names.join(' ; ') })));
}

// « Reprendre » (onglet Étude) : le siman qu'on vient d'ouvrir.
function chlMark(part, siman) {
    if (typeof homeStudyMark !== 'function') return;
    homeStudyMark({ tool: 'choulhan', title: t('choulhan.title') + ' · ' + part.fr + ' ' + siman, he: 'שולחן ערוך', ratio: siman / (ChoulhanCore.simanCount(part) || 1), ref: { part: part.id, siman: siman } });
}

function chlBar(part, siman) {
    const bar = toolEl('chl-bar');
    toolClear(bar);
    const prev = ChoulhanCore.step(part, siman, -1);
    const next = ChoulhanCore.step(part, siman, 1);
    if (prev) bar.appendChild(sefButton('btn btn-secondary', t('choulhan.prev'), () => chlGo('read', { siman: prev, seif: undefined })));
    bar.appendChild(sefButton('btn btn-secondary', t('choulhan.contents'), () => chlGo('part')));
    if (next) bar.appendChild(sefButton('btn btn-secondary', t('choulhan.next'), () => chlGo('read', { siman: next, seif: undefined })));
}
