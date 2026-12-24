// =========================================================================
// === LA CACHEROUT (écran de l'Atelier, groupe « Bible et tradition ») ===
// =========================================================================
// Trois onglets : (1) « Principes » : les trois familles d'aliments et l'essentiel des règles, en rubriques repliables ; (2) « Animaux » : une sous-rangée
// par famille (quadrupèdes, poissons, oiseaux, insectes), chacune avec ses signes, puis les noms de la Torah, puis les listes d'aujourd'hui ;
// (3) « Mélanges » : la viande et le lait, puis les autres mélanges de la Torah (kilayim). Les données sont dans js/foodLawsData.js, les filtres dans
// js/foodLawsCore.js (testés), les textes de l'écran sous `tools.food_*` de ui/fr.json. Outil d'étude, pas une décision de halakha. Tout passe par
// textContent, jamais par du HTML.

const FOOD_TABS = ['principes', 'animaux', 'melanges'];
const FOOD_FAMILIES = ['quadrupedes', 'poissons', 'oiseaux', 'insectes'];
const FOOD_CONSISTOIRE_URL = 'https://www.consistoire.org/produit/';
let foodTab = 'principes';
let foodFamily = 'quadrupedes';
const foodState = { locust: [], query: { fish: '', land: '', casherBirds: '', birds: '' } };

function toolFoodLawsInit() {
    foodTab = 'principes';
    foodFamily = 'quadrupedes';
    foodRender();
}

function foodPick(tab, family) {
    foodTab = FOOD_TABS.indexOf(tab) >= 0 ? tab : 'principes';
    if (FOOD_FAMILIES.indexOf(family) >= 0) foodFamily = family;
    foodRender();
    const screen = toolEl('screen-tool-foodlaws');
    if (screen) screen.scrollTop = 0;
}

function foodNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function foodHebrew(tag, text, className) {
    const el = foodNode(tag, className, text);
    el.lang = 'he';
    el.dir = 'rtl';
    return el;
}

function foodRender() {
    const tabs = toolEl('tool-food-tabs');
    toolClear(tabs);
    toolTabs(tabs, FOOD_TABS.map(id => ({ id: id, label: t('tools.food_tab_' + id), btnId: 'tool-food-tab-' + id })), foodTab, foodPick);

    const families = toolEl('tool-food-families');
    toolClear(families);
    families.classList.toggle('hidden', foodTab !== 'animaux');
    if (foodTab === 'animaux') toolSubTabs(families, FOOD_FAMILIES.map(id => ({ id: id, label: t('tools.food_fam_' + id), btnId: 'tool-food-fam-' + id })),
        foodFamily, id => foodPick('animaux', id));

    const body = toolEl('tool-food-body');
    toolClear(body);
    if (foodTab === 'principes') foodRenderPrinciples(body);
    else if (foodTab === 'melanges') foodRenderMixtures(body);
    else ({ quadrupedes: foodRenderLand, poissons: foodRenderFish, oiseaux: foodRenderBirds, insectes: foodRenderInsects }[foodFamily])(body);
}

// --- Les briques communes ------------------------------------------------------------------------------------------------------------
// Une rubrique repliable : un titre, sous lui une ligne discrète (`hint`), à droite un effectif (`count`).
function foodFold(id, title, hint, count) {
    const box = foodNode('details', 'kor-details food-fold');
    box.id = 'food-fold-' + id;
    const summary = foodNode('summary');
    const main = foodNode('span', 'food-fold-title', title);
    if (hint) main.appendChild(foodNode('small', 'food-fold-hint', hint));
    summary.appendChild(main);
    if (count) summary.appendChild(foodNode('span', 'food-fold-count', String(count)));
    box.appendChild(summary);
    return box;
}

// Une liste à lignes serrées, et ses lignes : nom à gauche, hébreu à droite, précisions dessous.
function foodList(id) {
    const list = foodNode('div', 'food-rows');
    if (id) list.id = id;
    return list;
}

function foodRow(name, he, lines, tone) {
    const row = foodNode('div', 'food-row' + (tone ? ' is-' + tone : ''));
    row.appendChild(foodNode('span', 'food-row-name', name));
    if (he) row.appendChild(foodHebrew('span', he, 'food-row-he'));
    lines.filter(Boolean).forEach(line => row.appendChild(foodNode('small', 'food-row-sub', line)));
    return row;
}

function foodGroupTitle(text) { return foodNode('h4', 'food-group-title', text); }

// La carte des signes d'une famille (« Il en faut deux… »).
function foodSignCard(id) {
    const c = FoodLawsData.SIGN_CARDS.filter(x => x.id === id)[0];
    const card = foodNode('article', 'tool-result kor-type');
    const head = foodNode('div', 'kor-type-head');
    head.appendChild(foodHebrew('strong', c.he, 'kor-he'));
    head.appendChild(foodNode('span', 'kor-type-name', c.fr));
    card.appendChild(head);
    card.appendChild(foodNode('p', 'tool-small', c.text));
    card.appendChild(foodNode('p', 'tool-small kor-ref', c.ref));
    card.dataset.sign = c.id;
    return card;
}

function foodConsistoireLink() {
    const link = foodNode('a', 'final-link food-consistoire', t('tools.food_consistoire_link'));
    link.href = FOOD_CONSISTOIRE_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

// Une liste longue à chercher : le champ, un message (effectif ou « rien »), puis les lignes, redessinées à chaque frappe.
// `spec` : { key (dans foodState.query), filter(query) → éléments, draw(list, éléments), countKey, total }.
function foodSearchable(box, spec) {
    const input = foodNode('input', 'tool-input food-search');
    input.type = 'search';
    input.id = 'food-q-' + spec.key;
    input.autocomplete = 'off';
    input.placeholder = t('tools.food_search_placeholder');
    input.setAttribute('aria-label', t('tools.food_search'));
    input.value = foodState.query[spec.key];
    const msg = foodNode('p', 'tool-msg', '');
    msg.setAttribute('role', 'status');
    const list = foodNode('div', 'food-results');
    list.id = 'food-results-' + spec.key;
    const run = () => {
        const q = foodState.query[spec.key];
        const rows = spec.filter(q);
        toolClear(list);
        spec.draw(list, rows);
        msg.textContent = !rows.length ? t('tools.food_none') : (q ? t(spec.countKey, { n: rows.length, total: spec.total }) : '');
    };
    input.oninput = () => { foodState.query[spec.key] = input.value; run(); };
    box.appendChild(input);
    box.appendChild(msg);
    box.appendChild(list);
    run();
}

// --- 1. Les principes ----------------------------------------------------------------------------------------------------------------
function foodRenderPrinciples(body) {
    const D = FoodLawsData;
    const basics = foodNode('div', 'food-basics');
    D.BASICS.forEach(b => {
        const cell = foodNode('article', 'food-basic is-' + b.id);
        cell.appendChild(foodHebrew('strong', b.he, 'food-basic-he'));
        cell.appendChild(foodNode('span', 'food-basic-name', b.fr));
        cell.appendChild(foodNode('small', 'food-basic-text', b.text));
        basics.appendChild(cell);
    });
    body.appendChild(basics);
    D.PRINCIPLES.forEach(p => {
        const fold = foodFold(p.id, p.title, p.hint);
        const list = foodNode('ul', 'food-points');
        p.items.forEach(item => {
            const li = foodNode('li', '', item.text);
            if (item.ref) li.appendChild(foodNode('small', 'food-point-ref', item.ref));
            list.appendChild(li);
        });
        fold.appendChild(list);
        if (p.go) {
            const go = foodNode('button', 'tool-history-chip food-go', p.go.label + ' ›');
            go.type = 'button';
            go.onclick = () => foodPick(p.go.tab);
            fold.appendChild(go);
        }
        body.appendChild(fold);
    });
}

// --- 2. Les animaux : les quadrupèdes ------------------------------------------------------------------------------------------------
function foodRenderLand(body) {
    const D = FoodLawsData;
    body.appendChild(foodSignCard('terre'));

    const torah = D.ANIMALS.filter(a => a.cat === 'terre');
    const named = foodFold('land-torah', t('tools.food_torah_named'), t('tools.food_names_note'), torah.length);
    [['pur', 'tools.food_group_pure'], ['impur', 'tools.food_group_one_sign']].forEach(group => {
        named.appendChild(foodGroupTitle(t(group[1])));
        const list = foodList();
        torah.filter(a => a.status === group[0]).forEach(a => list.appendChild(foodRow(a.fr, a.he, [a.note, a.ref], a.status)));
        named.appendChild(list);
    });
    body.appendChild(named);

    const today = foodFold('land-today', t('tools.food_today'), t('tools.food_today_compiled'), D.LAND_CONTEMPORARY.length);
    today.appendChild(foodNode('p', 'tool-small', t('tools.food_land_note')));
    today.appendChild(foodConsistoireLink());
    foodSearchable(today, {
        key: 'land', total: D.LAND_CONTEMPORARY.length, countKey: 'tools.food_land_count',
        filter: q => FoodLawsCore.filterLand({ query: q }),
        draw: (box, rows) => Object.keys(D.LAND_GROUPS).forEach(group => {
            const mine = rows.filter(a => a.group === group);
            if (!mine.length) return;
            box.appendChild(foodGroupTitle(D.LAND_GROUPS[group]));
            const list = foodList();
            mine.forEach(a => list.appendChild(foodRow(a.fr, '', [a.lat, a.note], 'pur')));
            box.appendChild(list);
        })
    });
    body.appendChild(today);
}

// --- 2 bis. Les poissons (liste du Consistoire, séparée du texte biblique) -------------------------------------------------------------
function foodRenderFish(body) {
    const D = FoodLawsData;
    body.appendChild(foodSignCard('eau'));
    const today = foodFold('fish-today', t('tools.food_today'), t('tools.food_today_fish'), D.CONSISTOIRE_POISSONS.length);
    today.appendChild(foodNode('p', 'tool-small', t('tools.food_fish_note')));
    today.appendChild(foodConsistoireLink());
    foodSearchable(today, {
        key: 'fish', total: D.CONSISTOIRE_POISSONS.length, countKey: 'tools.food_fish_count',
        filter: q => FoodLawsCore.filterFish({ query: q }),
        draw: (box, rows) => {
            if (!rows.length) return;
            const list = foodList();
            rows.forEach(p => list.appendChild(foodRow(p.fr, '', [p.lat,
                p.alias ? t('tools.food_fish_alias', { alias: p.alias }) : '',
                p.excl ? t('tools.food_fish_excl', { excl: p.excl }) : '',
                p.note], 'pur')));
            box.appendChild(list);
        }
    });
    body.appendChild(today);
}

// --- 2 ter. Les oiseaux ----------------------------------------------------------------------------------------------------------------
function foodRenderBirds(body) {
    const D = FoodLawsData;
    const card = foodSignCard('oiseaux');
    card.appendChild(foodNode('strong', 'food-signs-title', t('tools.food_bird_signs')));
    D.BIRD_SIGNS.forEach(s => card.appendChild(foodNode('p', 'tool-small food-sign-line', (s.pure ? '✓ ' + t('tools.food_pure') : '✗ ' + t('tools.food_impure')) + ' : ' + s.fr)));
    body.appendChild(card);

    const torah = foodFold('birds-torah', t('tools.food_birds_forbidden'), t('tools.food_names_note'), D.BIRDS.length);
    torah.appendChild(foodNode('p', 'tool-small', t('tools.food_birds_lead')));
    foodSearchable(torah, {
        key: 'birds', total: D.BIRDS.length, countKey: 'tools.food_birds_count',
        filter: q => FoodLawsCore.filterBirds({ query: q }),
        draw: (box, rows) => {
            if (!rows.length) return;
            const list = foodList();
            rows.forEach(b => {
                const verses = [b.lev ? t('tools.food_lev', { v: b.lev }) : '', b.dt ? t('tools.food_dt', { v: b.dt }) : ''].filter(Boolean).join(' · ');
                list.appendChild(foodRow(b.fr, b.he, [b.note, verses], 'impur'));
            });
            box.appendChild(list);
        }
    });
    body.appendChild(torah);

    const today = foodFold('birds-today', t('tools.food_today'), t('tools.food_today_compiled'), D.BIRDS_CASHER.length);
    today.appendChild(foodNode('p', 'tool-small', t('tools.food_casher_birds_note')));
    today.appendChild(foodConsistoireLink());
    foodSearchable(today, {
        key: 'casherBirds', total: D.BIRDS_CASHER.length, countKey: 'tools.food_casher_birds_count',
        filter: q => FoodLawsCore.filterCasherBirds({ query: q }),
        draw: (box, rows) => Object.keys(D.BIRDS_CASHER_STATUS).forEach(status => {
            const mine = rows.filter(b => b.status === status);
            if (!mine.length) return;
            box.appendChild(foodGroupTitle(D.BIRDS_CASHER_STATUS[status]));
            const list = foodList();
            // Vert pour les oiseaux acceptés, rouge pour les interdits, neutre pour les cas litigieux.
            const tone = status === 'refuse' ? 'impur' : (status === 'litigieux' ? '' : 'pur');
            mine.forEach(b => list.appendChild(foodRow(b.fr, '', [b.lat, b.note], tone)));
            box.appendChild(list);
        })
    });
    body.appendChild(today);
}

// --- 2 quater. Les insectes : les sauterelles à vérifier, puis les rampants -------------------------------------------------------------
function foodRenderInsects(body) {
    const D = FoodLawsData;
    body.appendChild(foodSignCard('insectes'));
    foodRenderLocusts(body);
    const crawling = D.ANIMALS.filter(a => a.cat === 'rampant');
    const fold = foodFold('crawling', t('tools.food_crawling'), t('tools.food_names_note'), crawling.length);
    fold.appendChild(foodSignCard('rampants'));
    const list = foodList();
    crawling.forEach(a => list.appendChild(foodRow(a.fr, a.he, [a.note, a.ref], 'impur')));
    fold.appendChild(list);
    body.appendChild(fold);
}

function foodRenderLocusts(body) {
    const D = FoodLawsData;
    body.appendChild(foodNode('h4', 'tool-h', t('tools.food_locust_check')));
    const names = foodNode('div', 'kor-tags food-locusts');
    D.LOCUSTS.forEach(l => {
        const tag = foodNode('span', 'kor-tag');
        tag.appendChild(foodHebrew('strong', l.he, 'kor-he'));
        tag.appendChild(document.createTextNode(' ' + l.fr));
        names.appendChild(tag);
    });
    body.appendChild(names);
    body.appendChild(foodNode('p', 'tool-small', t('tools.food_locust_lead')));
    const box = foodNode('div', 'food-checks');
    D.LOCUST_SIGNS.forEach(s => {
        const label = foodNode('label', 'food-check');
        const input = foodNode('input');
        input.type = 'checkbox';
        input.id = 'food-locust-' + s.id;
        input.checked = foodState.locust.indexOf(s.id) >= 0;
        input.onchange = () => {
            foodState.locust = foodState.locust.filter(x => x !== s.id);
            if (input.checked) foodState.locust.push(s.id);
            foodRenderLocustVerdict();
        };
        label.appendChild(input);
        label.appendChild(foodNode('span', '', ' ' + s.fr));
        label.appendChild(foodNode('small', 'tool-small kor-ref', ' ' + s.ref));
        box.appendChild(label);
    });
    body.appendChild(box);
    const verdict = foodNode('p', 'tool-result food-verdict', '');
    verdict.id = 'food-locust-verdict';
    verdict.setAttribute('role', 'status');
    body.appendChild(verdict);
    foodRenderLocustVerdict();
}

function foodRenderLocustVerdict() {
    const r = FoodLawsCore.checkLocust(foodState.locust);
    const el = toolEl('food-locust-verdict');
    el.classList.toggle('is-ok', r.ok);
    if (r.ok) el.textContent = t('tools.food_locust_ok') + (r.nameKnown ? '' : ' ' + t('tools.food_locust_noname')) + ' ' + t('tools.food_locust_mesora');
    else if (!foodState.locust.length) el.textContent = t('tools.food_locust_start');
    else {
        // On nomme les signes absents : on voit ainsi à quoi sert chaque case.
        const list = r.missing.map(id => FoodLawsData.LOCUST_SIGNS.filter(s => s.id === id)[0].short).join(', ');
        el.textContent = t(r.missing.length === 1 ? 'tools.food_locust_missing_one' : 'tools.food_locust_missing', { n: r.missing.length, list: list });
    }
}

// --- 3. Les mélanges ---------------------------------------------------------------------------------------------------------------
function foodRenderMixtures(body) {
    const D = FoodLawsData;
    // Viande et lait : le verset, puis la pratique.
    const verse = D.MIXTURES.filter(m => m.cat === 'viande')[0];
    const card = foodNode('article', 'tool-result kor-type');
    const head = foodNode('div', 'kor-type-head');
    head.appendChild(foodHebrew('strong', verse.he, 'kor-he'));
    head.appendChild(foodNode('span', 'kor-type-name', verse.fr));
    card.appendChild(head);
    card.appendChild(foodNode('p', 'tool-small', verse.text));
    card.appendChild(foodNode('p', 'tool-small kor-ref', verse.ref));
    card.appendChild(foodNode('p', 'tool-small kor-ref', t('tools.food_sources', { src: verse.sources })));
    body.appendChild(card);

    const rules = foodList('food-meat-milk');
    rules.classList.add('is-prose');
    D.MEAT_MILK.forEach(r => {
        const row = foodRow(r.title, '', [r.text, r.ref]);
        row.dataset.row = r.id;
        rules.appendChild(row);
    });
    body.appendChild(rules);

    const others = D.MIXTURES.filter(m => m.cat !== 'viande');
    const fold = foodFold('kilayim', t('tools.food_kilayim'), t('tools.food_kilayim_hint'), others.length);
    const list = foodList('food-kilayim');
    list.classList.add('is-prose');
    others.forEach(m => {
        const row = foodRow(m.fr, m.he, [m.text, m.ref + ' · ' + m.sources]);
        row.dataset.row = m.id;
        list.appendChild(row);
    });
    fold.appendChild(list);
    body.appendChild(fold);
}
