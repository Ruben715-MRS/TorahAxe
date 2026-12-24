// =========================================================================
// === GUIDE DES BÉNÉDICTIONS : QUE DIRE SUR QUEL ALIMENT (écran de l'onglet « Explorer ») ===
// =========================================================================
// Une recherche (« banane », « pizza », « bouillon »…) et un filtre par bénédiction (Hamotsi, Mezonot, Haguafen, Haets, Haadama, Chéhakol) sur la liste
// du Guide des bénédictions du Beth Loubavitch, avec ses notes. Au-dessus de la liste, les six textes, qui ouvrent le Siddour (Birkhot haNéhénin).
// Les données sont dans js/benedictionsData.js, la recherche dans js/benedictionsCore.js (testée), les textes de l'écran sous `tools.ben_*` de
// ui/fr.json. Outil d'étude, pas une décision de halakha. Tout passe par textContent, jamais par du HTML.

const BEN_RITE_KEY = 'benediction-rite';
const benState = { b: 'all', query: '', rite: BenedictionsData.DEFAULT_RITE };

// Le rite choisi se garde sur l'appareil (confort, pas une donnée : l'écran fonctionne sans).
function benLoadRite() {
    try {
        const saved = localStorage.getItem(BEN_RITE_KEY);
        if (saved && BenedictionsData.RITES[saved]) return saved;
    } catch (e) { /* stockage indisponible */ }
    // Aucun choix fait sur cet écran : le rite du profil (Réglages, js/app/settings.js ; séfarade par défaut). Changer le rite du profil efface le choix fait ici.
    const global = typeof riteFull === 'function' ? riteFull() : null;
    return global && BenedictionsData.RITES[global] ? global : BenedictionsData.DEFAULT_RITE;
}
function benSaveRite(rite) {
    try { localStorage.setItem(BEN_RITE_KEY, rite); } catch (e) { /* stockage indisponible */ }
}

// Un texte français du guide est traduit ici, comme dans le Siddour (sdT) : les données restent en français, `phrases` de ui/<langue>.js donne le reste.
function benNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = tx(text);
    return el;
}

// Un aliment dans la langue de l'interface : { n, hint, alt }. Les noms français servent de clés (écarts des rites, bénédictions finales) : ils ne sont remplacés qu'ici,
// à l'affichage et dans la recherche. La liste `foods` de ui/<langue>.js : numéro de l'aliment → nom|précision|autres noms, séparés par des virgules.
function benFood(food) {
    const line = ((uiPack() || {}).foods || {})[food.id];
    if (!line) return food;
    const [n, hint, alt] = line.split('|');
    return { n, hint: hint || '', alt: alt ? alt.split(', ') : [] };
}
function benLabel(b) { return tx(BenedictionsCore.label(b)); }

function benHebrew(tag, text, className) {
    const el = benNode(tag, className, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}

function toolBenedictionsInit() {
    benState.b = 'all';
    benState.query = '';
    benState.rite = benLoadRite();
    benRender();
}

function benRender() {
    const D = BenedictionsData;
    const body = toolEl('tool-ben-body');
    toolClear(body);

    // Le rite : une bande de trois choix. La colonne des aliments ne change pas ; seule la bénédiction change.
    const rites = benNode('div', 'ben-rites');
    rites.id = 'ben-rites';
    rites.setAttribute('role', 'group');
    rites.setAttribute('aria-label', t('tools.ben_rite_aria'));
    D.RITE_ORDER.forEach(id => {
        const btn = benNode('button', 'ben-rite', D.RITES[id].short);
        btn.type = 'button';
        btn.dataset.rite = id;
        btn.setAttribute('aria-pressed', id === benState.rite ? 'true' : 'false');
        btn.onclick = () => {
            benState.rite = id;
            benSaveRite(id);
            Array.prototype.forEach.call(rites.children, el => el.setAttribute('aria-pressed', el.dataset.rite === id ? 'true' : 'false'));
            benRenderRiteInfo();
            benRenderChips();
            benRenderFinalsRule();
            benRenderRows();
        };
        rites.appendChild(btn);
    });
    body.appendChild(rites);
    const info = benNode('p', 'tool-small ben-rite-info', '');
    info.id = 'ben-rite-info';
    body.appendChild(info);
    benRenderRiteInfo();
    if (typeof window.foldLongText === 'function') window.foldLongText(info);   // note de rite longue : repliée à 3 lignes, « Lire la suite »

    // La recherche.
    const search = benNode('label', 'kor-filter kor-search');
    search.appendChild(benNode('span', 'tool-small', t('tools.ben_search')));
    const input = benNode('input', 'tool-input');
    input.type = 'search';
    input.id = 'ben-query';
    input.autocomplete = 'off';
    input.placeholder = t('tools.ben_search_placeholder');
    input.value = benState.query;
    input.oninput = () => { benState.query = input.value; benRenderRows(); };
    search.appendChild(input);
    body.appendChild(search);

    // Le filtre par bénédiction.
    const chips = benNode('div', 'tool-history-chips is-scroll');
    chips.id = 'ben-chips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('tools.ben_filter_aria'));
    body.appendChild(chips);
    benRenderChips();

    body.appendChild(benHalakhaPanel());
    body.appendChild(benIkarPanel());

    const msg = benNode('p', 'tool-msg', '');
    msg.id = 'ben-msg';
    msg.setAttribute('role', 'status');
    body.appendChild(msg);
    const list = benNode('div', 'kor-list');
    list.id = 'ben-rows';
    body.appendChild(list);

    body.appendChild(benTextsPanel());
    body.appendChild(benFinalsPanel());
    body.appendChild(benOtherPanel());
    body.appendChild(benSourceCard());
    benRenderRows();
}

// « Mon plat » : on compose un plat (ingrédients, poids ou pourcentages) et l'outil donne la bénédiction de l'Ikar. Calcul : BenedictionsCore.ikarOf.
const IKAR_MAX = 6;
let ikarRows = [{ b: 'haadama', pct: 60, principal: false, liant: false }, { b: 'chehakol', pct: 40, principal: false, liant: false }];
const IKAR_MSG = {
    none: 'Ajoutez au moins un ingrédient.',
    mezonot: 'Une des cinq céréales donne du goût ou de la satiété : Mezonot, même en petite quantité. Un ingrédient ne servant qu\'à lier n\'est pas compté.',
    hamotsi: 'Il y a du pain : Hamotsi prime sur les autres bénédictions du plat.',
    principal: 'Un seul ingrédient est marqué principal : c\'est lui qui donne la bénédiction.',
    majorite: 'C\'est la bénédiction la plus présente en quantité (l\'Ikar).',
    egalite: 'Égalité entre plusieurs bénédictions : on suit l\'ordre Maga Esh (la première de la liste l\'emporte). À demander à votre rav.'
};

function benIkarPanel() {
    const D = BenedictionsData;
    const panel = benNode('details', 'kor-details ben-ikar');
    panel.id = 'ben-ikar';
    panel.appendChild(benNode('summary', '', 'Mon plat : quelle bénédiction pour mon plat ?'));
    panel.appendChild(benNode('p', 'tool-small', 'Ajoutez les ingrédients avec leur poids ou leur pourcentage. Cochez « principal » pour l\'ingrédient qui fait le plat, et « liant » pour une farine ou une panure qui ne sert qu\'à lier.'));
    const list = benNode('div', 'ben-ikar-rows');
    panel.appendChild(list);
    const result = benNode('div', 'ben-ikar-result');
    result.setAttribute('role', 'status');
    panel.appendChild(result);

    function refresh() {
        const r = BenedictionsCore.ikarOf(ikarRows);
        toolClear(result);
        if (!r.b) { result.appendChild(benNode('p', 'tool-small', IKAR_MSG.none)); return; }
        const line = benNode('div', 'kor-tags');
        line.appendChild(benNode('span', 'tool-small', 'Bénédiction de l\'Ikar :'));
        line.appendChild(benBlessingTag(r.b));
        result.appendChild(line);
        result.appendChild(benNode('p', 'tool-small', IKAR_MSG[r.rule]));
        if (r.ignored) result.appendChild(benNode('p', 'tool-small', tx('{n} ingrédient(s) ignoré(s) comme liant.', { n: r.ignored })));
    }

    function draw() {
        toolClear(list);
        ikarRows.forEach((row, i) => {
            const line = benNode('div', 'ben-ikar-row');
            const sel = benNode('select', 'tool-input ben-ikar-sel');
            sel.setAttribute('aria-label', tx('Bénédiction de l\'ingrédient {n}', { n: i + 1 }));
            D.ORDER.filter(b => b !== 'aucune').forEach(b => {
                const o = benNode('option', '', BenedictionsCore.label(b));
                o.value = b;
                if (b === row.b) o.selected = true;
                sel.appendChild(o);
            });
            sel.onchange = () => { row.b = sel.value; refresh(); };
            const pct = benNode('input', 'tool-input ben-ikar-pct');
            pct.type = 'number'; pct.min = '0'; pct.step = '1';
            pct.value = String(row.pct);
            pct.setAttribute('aria-label', tx('Part de l\'ingrédient {n}', { n: i + 1 }));
            pct.oninput = () => { row.pct = Math.max(0, Number(pct.value) || 0); refresh(); };
            line.appendChild(sel);
            line.appendChild(pct);
            [['principal', 'Principal'], ['liant', 'Liant']].forEach(([key, text]) => {
                const lab = benNode('label', 'ben-ikar-check');
                const cb = benNode('input', '');
                cb.type = 'checkbox';
                cb.checked = !!row[key];
                cb.onchange = () => { row[key] = cb.checked; refresh(); };
                lab.appendChild(cb);
                lab.appendChild(document.createTextNode(' ' + tx(text)));
                line.appendChild(lab);
            });
            const del = benNode('button', 'tool-history-chip', 'Retirer');
            del.type = 'button';
            del.setAttribute('aria-label', tx('Retirer l\'ingrédient {n}', { n: i + 1 }));
            del.onclick = () => { ikarRows.splice(i, 1); draw(); refresh(); };
            line.appendChild(del);
            list.appendChild(line);
        });
        const add = benNode('button', 'tool-history-chip', '+ Ajouter un ingrédient');
        add.type = 'button';
        add.disabled = ikarRows.length >= IKAR_MAX;
        add.onclick = () => { ikarRows.push({ b: 'haadama', pct: 0, principal: false, liant: false }); draw(); refresh(); };
        list.appendChild(add);
    }

    draw();
    refresh();
    return panel;
}

// Cherche un aliment dans la liste, puis fait voir la liste.
function benSearchFor(query) {
    benState.query = query;
    const input = document.getElementById('ben-query');
    if (input) input.value = query;
    benRenderRows();
    const rows = document.getElementById('ben-rows');
    if (rows) rows.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Ouvre un bloc de l'écran (par son id) et y va ; ou ouvre une bénédiction dans le Siddour (ids).
function benGoTo(target) {
    const el = document.getElementById(target);
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// La halakha générale, repliée par défaut, au-dessus de la liste : ordre des bénédictions, plat mélangé, dessert. Données : BenedictionsData.HALAKHA.
function benHalakhaPanel() {
    const H = BenedictionsData.HALAKHA;
    const panel = benNode('details', 'ben-halakha');
    panel.id = 'ben-halakha';
    panel.appendChild(benNode('summary', 'ben-halakha-title', 'Halakha : ordre des bénédictions, plats mélangés, desserts'));
    panel.appendChild(benNode('p', 'ben-halakha-note', H.note));
    H.sections.forEach(sec => {
        const part = benNode('section', 'ben-halakha-sec');
        part.appendChild(benNode('h3', 'ben-halakha-h', sec.title));
        (sec.paras || []).forEach(text => part.appendChild(benNode('p', 'ben-halakha-p', text)));
        if (sec.list) {
            const ol = benNode('ol', 'ben-halakha-order');
            sec.list.forEach((item, i) => {
                const li = benNode('li', 'ben-halakha-step ben-halakha-step-' + item.b);
                li.appendChild(benNode('span', 'ben-halakha-num', String(i + 1)));
                const line = tx(item.t);
                const m = /^(\S+)\s*([\s\S]*)$/.exec(line);
                const text = benNode('span', 'ben-halakha-step-text');
                text.appendChild(benNode('strong', '', m ? m[1] : line));
                if (m && m[2]) text.appendChild(document.createTextNode(' ' + m[2]));
                li.appendChild(text);
                ol.appendChild(li);
            });
            part.appendChild(ol);
        }
        if (sec.table) {
            const wrap = benNode('div', 'ben-halakha-table');
            const table = benNode('table', '');
            const head = benNode('tr', '');
            ['Type de dessert', 'Bénédiction avant ?', 'Remarque'].forEach(h => head.appendChild(benNode('th', '', h)));
            table.appendChild(head);
            sec.table.forEach(row => {
                const tr = benNode('tr', '');
                tr.appendChild(benNode('td', '', row.type));
                tr.appendChild(benNode('td', '', row.before));
                tr.appendChild(benNode('td', '', row.note || '—'));
                table.appendChild(tr);
            });
            wrap.appendChild(table);
            part.appendChild(wrap);
        }
        if (sec.examples) {
            const ul = benNode('ul', 'ben-halakha-ex');
            sec.examples.forEach(ex => {
                const li = benNode('li', '', ex.t);
                const q = ex.q && tx(ex.q);
                if (q && benFind({ query: q }).length) {
                    const link = benNode('button', 'ben-halakha-link', tx('Voir « {q} » dans la liste', { q }));
                    link.type = 'button';
                    link.onclick = () => benSearchFor(q);
                    li.appendChild(link);
                }
                ul.appendChild(li);
            });
            part.appendChild(ul);
        }
        if (sec.links) {
            const row = benNode('div', 'ben-halakha-links');
            sec.links.forEach(l => {
                const btn = benNode('button', 'ben-halakha-linkbtn', l.label);
                btn.type = 'button';
                btn.onclick = () => benGoTo(l.panel);
                row.appendChild(btn);
            });
            part.appendChild(row);
        }
        if (sec.bullets) {
            const ul = benNode('ul', 'ben-halakha-points');
            sec.bullets.forEach(text => ul.appendChild(benNode('li', '', text)));
            part.appendChild(ul);
        }
        if (sec.sources) {
            const ul = benNode('ul', 'ben-halakha-sources');
            sec.sources.forEach(src => {
                const li = benNode('li', 'ben-halakha-source');
                li.appendChild(benNode('strong', '', src.ref));
                li.appendChild(benNode('span', '', src.for));
                ul.appendChild(li);
            });
            part.appendChild(ul);
        }
        panel.appendChild(part);
    });
    return panel;
}

function benRenderRiteInfo() {
    const D = BenedictionsData;
    toolEl('ben-rite-info').textContent = tx(D.RITES[benState.rite].desc) + ' ' + t(benState.rite === 'habad' ? 'tools.ben_rite_habad_hint' : 'tools.ben_rite_other_hint');
}

// Les puces du filtre : leurs nombres dépendent du rite.
function benRenderChips() {
    const D = BenedictionsData;
    const chips = toolEl('ben-chips');
    toolClear(chips);
    const counts = BenedictionsCore.countByBlessing(benState.rite);
    [{ id: 'all', label: t('tools.ben_all') }].concat(D.ORDER.map(b => ({ id: b, label: benLabel(b) + ' · ' + counts[b] }))).forEach(c => {
        const btn = benNode('button', 'tool-history-chip', c.label);
        btn.type = 'button';
        btn.dataset.b = c.id;
        btn.setAttribute('aria-pressed', c.id === benState.b ? 'true' : 'false');
        btn.onclick = () => {
            benState.b = benState.b === c.id ? 'all' : c.id;
            Array.prototype.forEach.call(chips.children, el => el.setAttribute('aria-pressed', el.dataset.b === benState.b ? 'true' : 'false'));
            benRenderRows();
        };
        chips.appendChild(btn);
    });
}

// Une puce de bénédiction : le nom hébreu et le nom d'usage.
function benTag(b) {
    const D = BenedictionsData;
    const tag = benNode('span', 'kor-tag ben-tag ben-tag-' + b);
    if (D.BLESSINGS[b]) {
        tag.appendChild(benHebrew('span', D.BLESSINGS[b].he, 'ben-tag-he'));
        tag.appendChild(document.createTextNode(' ' + tx(D.BLESSINGS[b].fr)));
    } else {
        tag.textContent = tx(D.NONE.fr);
    }
    return tag;
}

// La recherche dans la langue de l'interface.
function benFind(filter) { return BenedictionsCore.filterFoods(uiPack() ? Object.assign({ food: benFood, text: tx }, filter) : filter); }

function benRenderRows() {
    const D = BenedictionsData;
    const rows = benFind(benState);
    const list = toolEl('ben-rows');
    toolClear(list);
    rows.forEach(food => {
        const card = benNode('article', 'tool-result kor-card ben-card');
        card.dataset.row = String(food.id);
        const view = BenedictionsCore.view(food, benState.rite), shown = benFood(food);
        card.appendChild(benNode('strong', 'kor-situation', shown.n));
        if (shown.hint) card.appendChild(benNode('span', 'tool-small ben-hint', shown.hint));       // la précision de contexte, sous le nom
        if (shown.alt && shown.alt.length) card.appendChild(benNode('span', 'tool-small', tx('Aussi : {names}', { names: shown.alt.join(', ') })));
        if (view.steps) {
            const steps = benNode('ol', 'ben-steps');
            view.steps.forEach(s => {
                const li = benNode('li', 'ben-step');
                li.appendChild(benNode('span', 'tool-small', s.t));
                li.appendChild(benBlessingTag(s.b));
                steps.appendChild(li);
            });
            card.appendChild(steps);
        } else {
            const tags = benNode('div', 'kor-tags');
            tags.appendChild(benBlessingTag(view.b));
            if (view.diff) tags.appendChild(benNode('span', 'kor-tag ben-diff', t('tools.ben_diff', { rite: tx(D.RITES.habad.short) })));
            card.appendChild(tags);
            if (view.diff) {
                const was = benNode('p', 'tool-small ben-was');
                was.appendChild(document.createTextNode(t('tools.ben_habad_says', { rite: tx(D.RITES.habad.short) }) + ' '));
                was.appendChild(benBlessingTag(view.habad));
                card.appendChild(was);
            }
        }
        card.appendChild(benFinalRow(food));
        // La précision du rite choisi (ses écarts ne viennent pas du Beth Loubavitch).
        if (view.note) {
            const box = benNode('div', 'ben-rite-note');
            box.appendChild(benNode('strong', 'tool-small', t('tools.ben_rite_note', { rite: tx(D.RITES[benState.rite].fr) })));
            box.appendChild(benNode('p', 'tool-small', view.note));
            card.appendChild(box);
        }
        // Les notes 1 à 33 sont celles du guide 'Habad ; les suivantes (D.GUIDE_NOTES) sont des précisions de l'application, présentées à part.
        const allNotes = BenedictionsCore.notesOf(food);
        [[allNotes.filter(n => n <= D.GUIDE_NOTES), true], [allNotes.filter(n => n > D.GUIDE_NOTES), false]].forEach(([notes, fromGuide]) => {
            if (!notes.length) return;
            const habad = benState.rite === 'habad';
            const details = benNode('details', 'kor-details ben-notes');
            const key = fromGuide ? 'tools.ben_notes_' + (notes.length > 1 ? 'n' : '1') + (habad ? '' : '_habad') : 'tools.ben_app_notes_' + (notes.length > 1 ? 'n' : '1');
            details.appendChild(benNode('summary', '', t(key, { n: notes.join(', ') })));
            notes.forEach(n => details.appendChild(benNode('p', 'tool-small', (notes.length > 1 ? '(' + n + ') ' : '') + tx(D.NOTES[n]))));
            card.appendChild(details);
        });
        list.appendChild(card);
    });
    toolEl('ben-msg').textContent = rows.length ? t('tools.ben_count', { n: rows.length, total: D.FOODS.length }) : t('tools.ben_none');
}

// Les six bénédictions, avec le texte, la phonétique et la traduction ; un bouton ouvre le Siddour.
function benTextsPanel() {
    const D = BenedictionsData;
    const panel = benNode('details', 'kor-details ben-texts');
    panel.id = 'ben-texts';
    panel.appendChild(benNode('summary', '', t('tools.ben_texts_title')));
    ['hamotsi', 'mezonot', 'haguafen', 'haets', 'haadama', 'chehakol'].forEach(b => {
        const def = D.BLESSINGS[b];
        const card = benNode('article', 'tool-result kor-type');
        card.id = 'ben-text-' + b;
        const head = benNode('div', 'kor-type-head');
        head.appendChild(benHebrew('strong', def.he, 'kor-he kor-he-inline'));
        head.appendChild(benNode('span', 'kor-type-name', def.fr));
        card.appendChild(head);
        card.appendChild(benNode('p', 'tool-small', def.use));
        card.appendChild(benHebrew('p', def.text, 'ben-text-he'));
        card.appendChild(benNode('p', 'tool-small ben-tr', def.tr));
        card.appendChild(benNode('p', 'tool-small', def.trad));
        panel.appendChild(card);
    });
    const open = benNode('button', 'action-btn-wide', t('tools.ben_open_siddur'));
    open.type = 'button';
    open.id = 'ben-open-siddur';
    open.onclick = () => benOpenSiddur(['birkhot-hanehenin'], 'Birkhot haNéhénin');
    panel.appendChild(open);
    return panel;
}

// La puce d'une bénédiction dans une fiche (avant consommation) : elle ouvre le texte de cette bénédiction dans le bloc des six textes, comme les puces après consommation ouvrent leur texte.
function benBlessingTag(b) {
    const D = BenedictionsData;
    if (!D.BLESSINGS[b]) return benTag(b);
    const tag = benNode('button', 'kor-tag ben-tag ben-tag-' + b + ' ben-tag-btn');
    tag.type = 'button';
    tag.dataset.blessing = b;
    tag.setAttribute('aria-label', t('tools.ben_text_open', { name: tx(D.BLESSINGS[b].fr) }));
    tag.appendChild(benHebrew('span', D.BLESSINGS[b].he, 'ben-tag-he'));
    tag.appendChild(document.createTextNode(' ' + tx(D.BLESSINGS[b].fr)));
    tag.onclick = () => benShowText(b);
    return tag;
}

// Ouvre le bloc des six textes, puis fait voir le texte de la bénédiction `b`.
function benShowText(b) {
    const panel = document.getElementById('ben-texts');
    const card = document.getElementById('ben-text-' + b);
    if (!panel || !card) return;
    panel.open = true;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('is-focus');
    setTimeout(() => card.classList.remove('is-focus'), 1600);
}

// Ouvre le Siddour sur des sections ; le retour ramène ici.
function benOpenSiddur(ids, title) {
    openSiddurSections(ids, tx(title));
    toolReturns.siddur = 'screen-tool-benedictions';
    sdDirectBack = true;    // après l'ouverture : toolSiddurInit remet ce drapeau à zéro
}

// La bénédiction finale d'un aliment dans le rite choisi : une puce par bénédiction (elle ouvre le texte dans le Siddour), puis la quantité qui l'exige.
function benFinalRow(food) {
    const D = BenedictionsData;
    const rite = benState.rite;
    const keys = BenedictionsCore.finalsOf(food, rite);
    const row = benNode('div', 'ben-final');
    if (!keys.length) {
        row.appendChild(benNode('p', 'tool-small ben-final-none', D.FINAL_NONE));
        return row;
    }
    const line = benNode('div', 'kor-tags ben-final-tags');
    line.appendChild(benNode('span', 'tool-small ben-final-label', t('tools.ben_after')));
    keys.forEach(k => {
        const def = D.FINALS[k];
        const btn = benNode('button', 'kor-tag ben-final-btn ben-final-' + k);
        btn.type = 'button';
        btn.dataset.final = k;
        btn.setAttribute('aria-label', t('tools.ben_final_open', { name: tx(def.fr) }));
        btn.appendChild(benHebrew('span', def.he, 'ben-tag-he'));
        btn.appendChild(document.createTextNode(' ' + tx(def.fr)));
        btn.onclick = () => { const o = BenedictionsCore.finalOpen(k, rite); benOpenSiddur(o.ids, o.title); };
        line.appendChild(btn);
    });
    row.appendChild(line);
    // La quantité : une seule ligne par mesure différente (un cas à plusieurs étapes peut en avoir deux).
    const seen = [];
    keys.forEach(k => {
        const text = tx(BenedictionsCore.shiur(k, food, rite));
        if (seen.indexOf(text) === -1) seen.push(text);
    });
    row.appendChild(benNode('p', 'tool-small ben-shiur', t('tools.ben_if', { shiur: seen.join(tx(' ; ')) })));
    const note = BenedictionsCore.finalNote(food, rite);
    if (note) row.appendChild(benNode('p', 'tool-small ben-shiur', note));
    return row;
}

// Les bénédictions finales : ce que chacune couvre, la quantité dans le rite choisi, et son texte dans le Siddour.
function benFinalsPanel() {
    const D = BenedictionsData;
    const panel = benNode('details', 'kor-details ben-finals');
    panel.id = 'ben-finals';
    panel.appendChild(benNode('summary', '', t('tools.ben_finals_title')));
    panel.appendChild(benNode('p', 'tool-small', t('tools.ben_finals_lead')));
    D.FINAL_ORDER.forEach(k => {
        const def = D.FINALS[k];
        const card = benNode('article', 'tool-result kor-type');
        const head = benNode('div', 'kor-type-head');
        head.appendChild(benHebrew('strong', def.he, 'kor-he kor-he-inline'));
        head.appendChild(benNode('span', 'kor-type-name', def.fr));
        card.appendChild(head);
        card.appendChild(benNode('p', 'tool-small', def.use));
        // L'ouverture dans le Siddour : une ligne fine à fleur du bas de la carte, avec un chevron (js/app/ui-rows.js).
        const open = uiList('is-flush');
        open.appendChild(uiLinkRow({ title: t('tools.ben_final_open', { name: tx(def.fr) }), onClick: () => { const o = BenedictionsCore.finalOpen(k, benState.rite); benOpenSiddur(o.ids, o.title); } }));
        card.appendChild(open);
        panel.appendChild(card);
    });
    const rule = benNode('p', 'tool-small ben-finals-rule');
    rule.id = 'ben-finals-rule';
    panel.appendChild(rule);
    benRenderFinalsRule();
    return panel;
}

// La quantité du rite choisi, sous la liste des bénédictions finales.
function benRenderFinalsRule() {
    const D = BenedictionsData;
    const rule = toolEl('ben-finals-rule');
    if (!rule) return;
    const S = D.SHIUR[benState.rite];
    rule.textContent = t('tools.ben_finals_rule', { rite: tx(D.RITES[benState.rite].fr), food: tx(S.food), drink: tx(S.drink) }) + ' ' + tx(D.SHIUR_HINT[benState.rite]);
}

// Les autres bénédictions du groupe « Bénédictions » du Siddour : à la vue de…, odorat, tonnerre, Chéhé'héyanou…
const BEN_OTHER = [
    { he: 'ברכות הראייה', fr: 'À la vue de…', desc: 'Merveilles de la nature, lieux, sages et rois, cimetière', ids: ['birkhot-hareiyot'], title: 'Birkhot haRéyiyot' },
    { he: 'ברכות הריח', fr: tx('À l\'odorat'), desc: 'Aromates, arbustes, herbes, fruits odoriférants', ids: ['birkhot-hareach'], title: 'Birkhot haRéa\'h' },
    { he: 'קשת', fr: 'Arc-en-ciel', desc: 'Celui qui se souvient de l\'alliance', ids: ['arc-en-ciel'], title: 'Arc-en-ciel' },
    { he: 'ברקים', fr: 'Éclairs et tonnerre', desc: 'Œuvre de la Création ; Sa force remplit le monde', ids: ['eclairs-tonnerre'], title: 'Éclairs et tonnerre' },
    { he: 'שהחיינו', fr: 'Chéhé\'héyanou', desc: 'Vêtement neuf, fruit de saison, nouvelle maison', ids: ['chehehyanou'], title: 'Chéhé\'héyanou' },
    { he: 'ברכת האילנות', fr: 'Birkat haIlanot', desc: 'Les arbres en fleurs, au printemps (Nissan)', ids: ['nissan-ilanot'], title: 'Birkat haIlanot' },
    { he: 'דיין האמת', fr: 'Dayan haEmet, Hatov véhaMétiv', desc: 'Un décès ; une bonne nouvelle partagée', ids: ['dayan-haemet'], title: 'Dayan haEmet et Hatov véhaMétiv' }
];

function benOtherPanel() {
    const panel = benNode('details', 'kor-details ben-other');
    panel.id = 'ben-other';
    panel.appendChild(benNode('summary', '', t('tools.ben_other_title')));
    panel.appendChild(benNode('p', 'tool-small', t('tools.ben_other_lead')));
    BEN_OTHER.forEach((o, i) => {
        const btn = benNode('button', 'ben-other-row');
        btn.type = 'button';
        btn.dataset.ids = o.ids.join(',');
        btn.id = 'ben-other-' + i;
        btn.appendChild(benHebrew('span', o.he, 'ben-other-he'));
        const text = benNode('span', 'ben-other-text');
        text.appendChild(benNode('strong', '', o.fr));
        text.appendChild(benNode('small', 'tool-small', o.desc));
        btn.appendChild(text);
        btn.onclick = () => benOpenSiddur(o.ids, o.title);
        panel.appendChild(btn);
    });
    return panel;
}

// La source : le Beth Loubavitch, et qui a compilé le guide.
function benSourceCard() {
    const S = BenedictionsData.SOURCE;
    const card = benNode('article', 'tool-result kor-type ben-source');
    card.appendChild(benNode('strong', '', t('tools.ben_source_title')));
    card.appendChild(benNode('p', 'tool-small', t('tools.ben_source_text', { guide: tx(S.guide), by: tx(S.compiledBy), basis: tx(S.basis) })));
    const link = benNode('a', 'final-link', S.name + ' · loubavitch.fr');
    link.href = S.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    card.appendChild(link);
    card.appendChild(benNode('p', 'tool-small', t('tools.ben_disclaimer')));
    return card;
}
