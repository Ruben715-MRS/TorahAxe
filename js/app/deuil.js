// =========================================================================
// === DEUIL : le parcours, la visite et le souvenir (outil « deuil ») ======
// =========================================================================
// Le parcours part de la date de l'enterrement : il dit où l'on en est, donne les échéances (le même calcul que les « Dates personnelles ») et ouvre la période en cours.
// Le contenu vient de js/deuilCore.js et de la note « deuil » de js/siddurHalakhaData.js. Tout ce qui s'affiche passe par textContent.
// Les dates saisies restent sur l'appareil.

const DEUIL_KEY = 'torahaxe_deuil_v1';
let moTab = 'parcours';

function toolDeuilInit() { moRender(); }

function moPrefs() {
    const p = QuizUI.loadPrefs(DEUIL_KEY) || {};
    const date = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
    return { burial: date(p.burial), death: date(p.death), after: !!p.after, parent: !!p.parent };
}
function moSave(patch) { QuizUI.savePrefs(DEUIL_KEY, Object.assign(moPrefs(), patch)); }

function moRender() {
    const body = toolEl('tool-deuil-body');
    if (!body) return;
    toolClear(body);
    const tabs = uiNode('div');
    tabs.id = 'mo-tabs';
    tabs.setAttribute('aria-label', tx('Rubriques du deuil'));
    // La Tahara (livret réservé aux femmes) n'a son onglet que pour le profil « Femme ».
    const woman = typeof profileGender === 'function' && profileGender() === 'f';
    if (moTab === 'tahara' && !woman) moTab = 'parcours';
    const rubrics = woman ? DeuilCore.TABS.concat([{ id: 'tahara', label: tx('Tahara') }]) : DeuilCore.TABS;
    toolTabs(tabs, rubrics.map(x => ({ id: x.id, label: tx(x.label), btnId: 'mo-tab-' + x.id })), moTab, id => { moTab = id; moRender(); });
    body.appendChild(tabs);
    if (moTab === 'visite') moRenderVisit(body);
    else if (moTab === 'souvenir') moRenderRemember(body);
    else if (moTab === 'tahara') moRenderTahara(body);
    else moRenderPath(body);
    body.appendChild(uiListFoot(tx(moTab === 'tahara' ? TaharaData.SOURCE : DeuilCore.SOURCE)));
}

// Les blocs de la note « deuil » qui portent ces titres, au rite choisi, puis les gestes propres à cet écran.
function moBlocks(headings, items) {
    const note = SiddurHalakhaData.forSection('deuil', riteGet());
    const blocks = note.blocks.filter(b => headings.indexOf(b.h) >= 0).map(b => ({ h: '', items: b.items }));
    if (items && items.length) blocks.push({ h: '', items: items.map(it => [tx(it[0]), tx(it[1])]) });
    return blocks;
}

function moFold(id, title, blocks, open) {
    // sdHalakhaCard écrit le titre de chaque bloc : ici le titre du dépliant suffit.
    const fold = sdHalakhaCard({ summary: title, blocks: blocks });
    fold.querySelectorAll('.sd-halakha-h').forEach(h => h.remove());
    fold.id = id;
    fold.open = !!open;
    return fold;
}

// Les échéances et la période en cours, à partir des dates saisies (ou null tant que l'enterrement n'est pas indiqué).
function moMourning(prefs) {
    const civil = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) } : null; };
    const burial = civil(prefs.burial);
    if (!burial || !HebrewCalendarCore.isSupportedGregorian(burial.year, burial.month, burial.day)) return null;
    let death = civil(prefs.death);
    if (death && !HebrewCalendarCore.isSupportedGregorian(death.year, death.month, death.day)) death = null;
    const raw = { type: 'hazkara', name: '-', hebrew: PersonalDatesCore.hebrewOfCivil(death || burial, death ? prefs.after : false), parent: prefs.parent, burial: burial };
    const item = PersonalDatesCore.normalizeStore({ items: [raw] }).items[0];
    const m = item && PersonalDatesCore.mourning(item, { rite: riteGet(), israel: datesIsrael() });
    if (!m) return null;
    // Sans la date du décès, la Azkara ne se calcule pas (elle la suit).
    if (!death) m.steps = m.steps.filter(s => s.id !== 'azkara');
    m.noDeath = !death;
    return m;
}

function moDateField(label, value, apply) {
    const input = document.createElement('input');
    input.type = 'date';
    input.className = 'dates-input';
    input.value = value;
    dateInputSetup(input);
    dateInputWire(input, apply, moRender);
    return dField(label, input);
}

function moRenderPath(body) {
    const prefs = moPrefs();
    const form = dEl('div', 'mo-form');
    form.appendChild(moDateField(tx('Date de l\'enterrement'), prefs.burial, v => moSave({ burial: v })));
    form.appendChild(dSegment([['autre', tx('Autre proche')], ['parent', tx('Père ou mère')]], prefs.parent ? 'parent' : 'autre', v => { moSave({ parent: v === 'parent' }); moRender(); }, tx('Lien avec le défunt')));
    form.appendChild(moDateField(tx('Date du décès (pour la Azkara)'), prefs.death, v => moSave({ death: v })));
    if (prefs.death) form.appendChild(dCheck(tx('Décès après la tombée de la nuit'), prefs.after, v => { moSave({ after: v }); moRender(); }));
    body.appendChild(form);

    const m = moMourning(prefs);
    let current = null;
    if (m) {
        const today = datesTodayFixed();
        const at = DeuilCore.phaseAt(m, today);
        current = at.id;
        const now = dEl('p', 'mo-now', moNowText(at));
        now.id = 'mo-now';
        body.appendChild(now);
        body.appendChild(datesStepsList(m, today));
        if (m.noDeath) body.appendChild(uiListFoot(tx('Indiquez la date du décès pour connaître le jour de la Azkara.')));
    }
    body.appendChild(uiListHead(tx('Que faire, période par période')));
    DeuilCore.PHASES.forEach(p => {
        // Pour un autre proche, le deuil s'arrête aux trente jours.
        if (p.id === 'annee' && m && !prefs.parent) return;
        body.appendChild(moFold('mo-phase-' + p.id, tx(p.title), moBlocks(p.blocks, p.items), p.id === current));
    });

    const list = uiList();
    const link = uiNode('button', 'ui-row is-link mo-link');
    link.type = 'button';
    const text = uiNode('span', 'ui-row-text');
    text.appendChild(uiNode('span', 'ui-row-title', tx('Dates personnelles')));
    text.appendChild(uiNode('span', 'ui-row-sub', tx('Enregistrer la Hazkara : rappels et kaddich')));
    link.appendChild(text);
    link.onclick = () => openDates('screen-tool-deuil');
    list.appendChild(link);
    body.appendChild(list);
}

function moNowText(at) {
    if (at.id === 'avant') return tx('Vous en êtes ici : avant l\'enterrement.');
    if (at.id === 'chiva') return tx('Vous en êtes ici : Chiv\'a, jour {n} sur {total}.').replace('{n}', at.day).replace('{total}', at.of);
    if (at.id === 'chloshim') return tx('Vous en êtes ici : Chlochim, jour {n} sur {total}.').replace('{n}', at.day).replace('{total}', at.of);
    if (at.id === 'annee') return tx('Vous en êtes ici : l\'année de deuil.');
    return tx('Les périodes de deuil sont terminées.');
}

function moRenderVisit(body) {
    const f = DeuilCore.formulaFor(riteGet());
    const card = dEl('div', 'mo-formula');
    card.id = 'mo-formula';
    card.appendChild(dEl('span', 'mo-formula-label', tx('En partant, on dit')));
    const he = dEl('p', 'mo-formula-he', f.he);
    he.lang = 'he';
    he.dir = 'rtl';
    card.appendChild(he);
    card.appendChild(dEl('p', 'mo-formula-tr', tx(f.tr)));
    card.appendChild(dEl('p', 'mo-formula-fr', tx(f.fr)));
    body.appendChild(card);
    body.appendChild(moFold('mo-visit', tx('Rendre visite'), moBlocks(DeuilCore.VISIT.blocks, DeuilCore.VISIT.items), true));
}

function moRenderRemember(body) {
    body.appendChild(moFold('mo-remember', tx('Le jour de la Azkara'), moBlocks([], DeuilCore.REMEMBER), true));
}

// --- La Tahara : les consignes puis les étapes du livret, un dépliant chacune ---------------------------------------------------------------------
function moTaharaFold(id, title, parts) {
    const fold = dEl('details', 'sd-about mo-tahara');
    fold.id = 'mo-t-' + id;
    fold.appendChild(dEl('summary', '', title));
    parts.forEach(p => {
        if (p.t) fold.appendChild(dEl('p', 'sd-about-row', tx(p.t)));
        if (p.h) fold.appendChild(dEl('h5', 'sd-halakha-h', tx(p.h)));
        if (p.list) {
            const list = dEl(p.num ? 'ol' : 'ul', 'mo-t-list');
            p.list.forEach(x => list.appendChild(dEl('li', '', tx(x))));
            fold.appendChild(list);
        }
        if (p.he) {
            const he = dEl('p', 'mo-t-he', p.he);
            he.lang = 'he';
            he.dir = 'rtl';
            fold.appendChild(he);
        }
        if (p.tl) fold.appendChild(dEl('p', 'mo-t-tl', p.tl));
        if (p.fr) fold.appendChild(dEl('p', 'sd-about-row', tx(p.fr)));
    });
    return fold;
}

function moRenderTahara(body) {
    body.appendChild(uiListHead(tx('Avant de commencer')));
    TaharaData.INTRO.forEach(x => body.appendChild(moTaharaFold(x.id, tx(x.title), x.parts)));
    body.appendChild(uiListHead(tx('Les étapes')));
    TaharaData.STEPS.forEach(s => body.appendChild(moTaharaFold(s.id, s.n + '. ' + tx(s.title), s.parts)));
}
