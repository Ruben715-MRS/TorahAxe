// =========================================================================
// === GUÉMATRIA (écran de l'Atelier, groupe « Bible et tradition ») ===
// =========================================================================
// On tape un mot hébreu : chaque lettre s'affiche avec sa valeur dessous (comme les chiffres romains), puis l'addition. Quatre modes de calcul
// (standard, katan, milui, atbash) et, en options, le mispar gadol (lettres finales à 500–900) et la réduction à un chiffre. Les calculs sont dans js/gematriaCore.js (pur, testé) ; les textes
// sous `tools.gematria_*` de ui/fr.json. Tout ce qui vient de la saisie passe par textContent, jamais par du HTML.
//
// Comparer : le bouton « Comparer » ouvre un second champ (B). Les deux textes partagent le mode et les options ; sous les deux résultats, un bandeau
// donne l'égalité ou l'écart, le rapport s'il est entier, la réduction commune et les lettres en commun (surlignées dans les deux mots). « Échanger » permute A et B.
// Les identifiants du second texte portent le suffixe « -b » (tool-gematria-input-b, …).

let gematriaMode = 'standard';
let gematriaCompare = false;

let gematriaExamplesTheme = 'all';

function toolGematriaInit() {
    toolGematriaRender();
    toolGematriaExamplesRender();
}

function toolGematriaPick(mode) {
    gematriaMode = GematriaCore.MODES.indexOf(mode) >= 0 ? mode : 'standard';
    toolGematriaRender();
}

// Ouvre ou ferme la comparaison. Le texte B est conservé à la fermeture : on peut le retrouver en rouvrant.
function toolGematriaToggleCompare() {
    gematriaCompare = !gematriaCompare;
    toolGematriaUpdate();
    if (gematriaCompare) toolEl('tool-gematria-input-b').focus();
}

// Permute les deux textes.
function toolGematriaSwap() {
    const a = toolEl('tool-gematria-input');
    const b = toolEl('tool-gematria-input-b');
    const text = a.value;
    a.value = b.value;
    b.value = text;
    toolGematriaUpdate();
}

// Les boutons des quatre modes, puis le résultat.
function toolGematriaRender() {
    const tabs = toolEl('tool-gematria-modes');
    toolClear(tabs);
    GematriaCore.MODES.forEach(mode => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-history-chip';
        btn.id = 'tool-gematria-mode-' + mode;
        btn.setAttribute('aria-pressed', mode === gematriaMode ? 'true' : 'false');
        btn.textContent = t('tools.gematria_mode_' + mode);
        btn.onclick = () => toolGematriaPick(mode);
        tabs.appendChild(btn);
    });
    toolEl('tool-gematria-help').textContent = t('tools.gematria_help_' + gematriaMode);
    toolGematriaUpdate();
}

// `common` : les lettres ordinaires présentes dans les deux textes (surlignées en mode comparaison).
function gematriaChip(letter, mode, common) {
    const chip = document.createElement('span');
    chip.className = 'tool-chip gem-chip' + (common && common.indexOf(letter.base) >= 0 ? ' gem-common' : '');
    chip.setAttribute('role', 'listitem');
    const glyph = document.createElement('strong');
    glyph.lang = 'he';
    glyph.textContent = letter.char;
    chip.appendChild(glyph);
    // Atbash : la lettre en miroir ; milui : le nom de la lettre écrit en toutes lettres. La valeur vient en dernier, dessous.
    if (letter.via) {
        const via = document.createElement('small');
        via.className = 'gem-via';
        via.lang = 'he';
        via.textContent = (mode === 'atbash' ? '→ ' : '') + letter.via;
        chip.appendChild(via);
    }
    const value = document.createElement('small');
    value.className = 'gem-value';
    value.textContent = String(letter.value);
    chip.appendChild(value);
    chip.setAttribute('aria-label', letter.char + ' : ' + letter.value);
    return chip;
}

// Le calcul d'un des deux textes (slot '' pour A, '-b' pour B) selon le mode et les options communes.
function gematriaCalc(slot) {
    const text = toolEl('tool-gematria-input' + slot).value;
    return { text: text, calc: GematriaCore.compute(text, gematriaMode, toolEl('tool-gematria-reduce').checked, toolEl('tool-gematria-gadol').checked) };
}

// Affiche le résultat d'un texte : message, total, lettres mot par mot, addition. Retourne vrai s'il y a un résultat.
function gematriaShow(slot, text, calc, common) {
    const msg = toolEl('tool-gematria-msg' + slot);
    const result = toolEl('tool-gematria-result' + slot);
    result.classList.add('hidden');
    msg.textContent = '';
    if (!calc.letters.length) {
        // Le champ B vide n'est pas une erreur : on attend simplement la saisie.
        msg.textContent = t(text.trim() ? 'tools.gematria_none' : (slot ? 'tools.gematria_empty_b' : 'tools.gematria_empty'));
        return false;
    }
    if (calc.ignored) msg.textContent = t('tools.gematria_ignored', { n: calc.ignored });
    result.classList.remove('hidden');
    toolEl('tool-gematria-big' + slot).textContent = String(calc.reduced ? calc.reduced[calc.reduced.length - 1] : calc.total);

    // Les lettres, mot par mot : un groupe par mot, pour que l'œil voie où il commence.
    const holder = toolEl('tool-gematria-parts' + slot);
    toolClear(holder);
    let word = null;
    calc.letters.forEach(letter => {
        if (letter.startsWord || !word) {
            word = document.createElement('span');
            word.className = 'gem-word';
            word.setAttribute('role', 'presentation');
            holder.appendChild(word);
        }
        word.appendChild(gematriaChip(letter, calc.mode, common));
    });

    // L'addition, dans l'ordre de lecture (de droite à gauche) : « 300 + 30 + 6 + 40 = 376 ».
    toolEl('tool-gematria-sum' + slot).textContent = calc.letters.map(l => l.value).join(' + ') + ' = ' + calc.total;
    toolEl('tool-gematria-reduced' + slot).textContent = calc.reduced && calc.reduced.length > 1
        ? t('tools.gematria_sum_reduced', { steps: calc.reduced.join(' → ') })
        : '';
    return true;
}

// Le bandeau sous les deux résultats : égalité ou écart, rapport, réduction commune, lettres communes.
function gematriaShowCompare(a, b) {
    const main = toolEl('tool-gematria-compare-main');
    const detail = toolEl('tool-gematria-compare-detail');
    const banner = toolEl('tool-gematria-compare');
    banner.classList.remove('is-equal');
    if (!a.letters.length || !b.letters.length) {
        main.textContent = '';
        detail.textContent = t('tools.gematria_compare_hint');
        return;
    }
    const cmp = GematriaCore.compare(a, b);
    main.textContent = cmp.equal ? a.total + ' = ' + b.total + ' ✓' : a.total + ' ≠ ' + b.total;
    const lines = [];
    if (cmp.equal) lines.push(t('tools.gematria_compare_equal'));
    else {
        lines.push(t('tools.gematria_compare_diff', { n: cmp.difference }));
        if (cmp.multiple) lines.push(t('tools.gematria_compare_multiple', { n: cmp.multiple }));
        if (cmp.sameReduced !== null) lines.push(t('tools.gematria_compare_reduced', { n: cmp.sameReduced }));
    }
    lines.push(cmp.common.length ? t('tools.gematria_compare_common', { n: cmp.common.length, letters: cmp.common.join(' ') }) : t('tools.gematria_compare_nocommon'));
    detail.textContent = lines.join('\n');
    if (cmp.equal) banner.classList.add('is-equal');
}

function toolGematriaUpdate() {
    // Le mispar gadol ne change rien à l'atbash : la case est alors grisée, avec son explication.
    const gadolBox = toolEl('tool-gematria-gadol');
    gadolBox.disabled = gematriaMode === 'atbash';
    toolEl('tool-gematria-gadol-note').textContent = gadolBox.disabled ? t('tools.gematria_gadol_atbash') : (gadolBox.checked ? t('tools.gematria_gadol_help') : '');

    // Le bouton « Comparer », le champ B et le bandeau n'existent que si la comparaison est ouverte.
    const btn = toolEl('tool-gematria-compare-btn');
    btn.setAttribute('aria-pressed', gematriaCompare ? 'true' : 'false');
    btn.textContent = t(gematriaCompare ? 'tools.gematria_compare_close' : 'tools.gematria_compare_open');
    toolEl('tool-gematria-label').textContent = t(gematriaCompare ? 'tools.gematria_label_a' : 'tools.gematria_label');
    toolEl('tool-gematria-swap').textContent = '⇄ ' + t('tools.gematria_swap');
    toolEl('tool-gematria-slot-b').classList.toggle('hidden', !gematriaCompare);
    toolEl('tool-gematria-compare').classList.toggle('hidden', !gematriaCompare);
    toolEl('tool-gematria-pair').classList.toggle('is-comparing', gematriaCompare);

    const a = gematriaCalc('');
    const b = gematriaCompare ? gematriaCalc('-b') : null;
    // Les lettres communes ne sont surlignées que si les deux textes ont des lettres.
    const common = b && a.calc.letters.length && b.calc.letters.length ? GematriaCore.compare(a.calc, b.calc).common : null;
    gematriaShow('', a.text, a.calc, common);
    if (b) {
        gematriaShow('-b', b.text, b.calc, common);
        gematriaShowCompare(a.calc, b.calc);
    }
}

// === Guématriot célèbres (js/gematriaExamples.js) ===
// Une fiche par exemple : l'égalité, les mots, l'explication traditionnelle, et un bouton qui charge les mots dans le calculateur (mode standard, sans option ;
// les deux mots en comparaison quand l'exemple en a deux, les premiers additionnés contre le dernier pour « père + mère = enfant »).

function toolGematriaExamplesPick(theme) {
    gematriaExamplesTheme = theme;
    toolGematriaExamplesRender();
}

function gematriaExampleEquation(ex) {
    const eq = document.createElement('p');
    eq.className = 'gem-example-eq';
    const hebrew = ex.words.map(w => w.he);
    const sep = (txt) => { const s = document.createElement('span'); s.className = 'gem-example-sep'; s.textContent = txt; return s; };
    const word = (txt) => { const s = document.createElement('span'); s.lang = 'he'; s.dir = 'rtl'; s.textContent = txt; return s; };
    if (ex.kind === 'sum') {
        hebrew.slice(0, -1).forEach((h, i) => { if (i) eq.appendChild(sep('+')); eq.appendChild(word(h)); });
        eq.appendChild(sep('='));
        eq.appendChild(word(hebrew[hebrew.length - 1]));
    } else {
        hebrew.forEach((h, i) => { if (i) eq.appendChild(sep('=')); eq.appendChild(word(h)); });
    }
    eq.appendChild(sep('='));
    const value = document.createElement('strong');
    value.textContent = String(ex.value);
    eq.appendChild(value);
    return eq;
}

function gematriaExampleCard(ex) {
    const card = document.createElement('article');
    card.className = 'gem-example';
    const title = document.createElement('h4');
    title.textContent = ex.title;
    card.appendChild(title);
    card.appendChild(gematriaExampleEquation(ex));
    const words = document.createElement('ul');
    words.className = 'gem-example-words tool-small';
    ex.words.forEach(w => {
        const li = document.createElement('li');
        li.textContent = w.tr + ' — ' + w.fr;
        words.appendChild(li);
    });
    card.appendChild(words);
    const note = document.createElement('p');
    note.className = 'gem-example-note';
    note.textContent = ex.note;
    card.appendChild(note);
    if (ex.source) {
        const src = document.createElement('p');
        src.className = 'tool-small';
        src.textContent = t('tools.gematria_examples_source', { s: ex.source });
        card.appendChild(src);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tool-history-chip';
    btn.textContent = t('tools.gematria_examples_try');
    btn.onclick = () => toolGematriaTryExample(ex.id);
    card.appendChild(btn);
    return card;
}

function toolGematriaExamplesRender() {
    const themes = toolEl('tool-gematria-examples-themes');
    toolClear(themes);
    [{ id: 'all', label: t('tools.gematria_examples_all') }].concat(GematriaExamples.THEMES).forEach(th => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-history-chip';
        btn.setAttribute('aria-pressed', th.id === gematriaExamplesTheme ? 'true' : 'false');
        btn.textContent = th.label;
        btn.onclick = () => toolGematriaExamplesPick(th.id);
        themes.appendChild(btn);
    });
    const list = toolEl('tool-gematria-examples-list');
    toolClear(list);
    GematriaExamples.LIST
        .filter(ex => gematriaExamplesTheme === 'all' || ex.theme === gematriaExamplesTheme)
        .forEach(ex => list.appendChild(gematriaExampleCard(ex)));
}

// Charge un exemple dans le calculateur, puis remonte à lui.
function toolGematriaTryExample(id) {
    const ex = GematriaExamples.LIST.find(e => e.id === id);
    if (!ex) return;
    const hebrew = ex.words.map(w => w.he);
    let a, b = null;
    if (ex.kind === 'sum') { a = hebrew.slice(0, -1).join(' '); b = hebrew[hebrew.length - 1]; }
    else { a = hebrew[0]; b = hebrew.length > 1 ? hebrew[1] : null; }
    gematriaMode = 'standard';
    toolEl('tool-gematria-gadol').checked = false;
    toolEl('tool-gematria-reduce').checked = false;
    toolEl('tool-gematria-input').value = a;
    toolEl('tool-gematria-input-b').value = b || '';
    gematriaCompare = b !== null;
    toolGematriaRender();
    toolEl('tool-gematria-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
