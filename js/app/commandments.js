// =========================================================================
// === COMMANDEMENTS BIBLIQUES (écran de l'Atelier) ===
// =========================================================================
// Quatre listes, dans l'ordre — les sept lois de Noé, les dix commandements, les trente-neuf travaux du Chabbat, les 613 commandements — avec des
// boutons pour passer de l'une à l'autre. Chaque élément a son numéro, son nom, sa source et son explication ; chaque liste a un chapeau et des
// « à savoir ». La structure est dans js/commandmentsCore.js, les textes dans ui/fr.json (`tools.cmd_*`). Les 613 (js/commandments613Data.js) ont
// deux sous-listes, positifs et négatifs, regroupées par thème, et une recherche. Tout passe par textContent, jamais par du HTML.

let commandmentsSet = 'noah';
let commandments613Kind = 'all';
let commandments613Query = '';
// Le filtre par sanction des 613 : 'all', ou un regroupement de CommandmentsCore.SANCTION_FILTERS (peines de mort, karet, malkout…).
let commandments613Sanction = 'all';
// Le bouton « A / א » (comme sur la généalogie) : les noms hébreux en transcription (« A », par défaut) ou en lettres hébraïques (« א »).
let commandmentsLang = 'fr';
try { if ((typeof UI_SOURCES !== 'undefined' && UI_SOURCES) || localStorage.getItem('commandmentsLang') === 'he') commandmentsLang = 'he'; } catch (e) { /* stockage indisponible : « A » */ }

function cmdText(key) { return t(key.indexOf('tools.') === 0 ? key : 'tools.' + key); }
// « Source : … » prend une espace avant les deux-points en français, pas dans les autres langues.
function cmdColon() { return UI_LANG === LanguageCore.BASE ? ' : ' : ': '; }

// Profil « Femme » : à la première ouverture de l'écran dans la séance, il s'ouvre sur l'onglet des mitsvot des femmes (un autre choix ensuite est respecté).
let commandmentsProfileApplied = false;

function toolCommandmentsInit() {
    if (!commandmentsProfileApplied) {
        commandmentsProfileApplied = true;
        if (typeof profileGender === 'function' && profileGender() === 'f') commandmentsSet = 'femmes';
    }
    renderCommandments();
}

function commandmentsSetLang(lang) {
    commandmentsLang = lang === 'he' ? 'he' : 'fr';
    try { localStorage.setItem('commandmentsLang', commandmentsLang); } catch (e) { /* stockage indisponible */ }
    renderCommandments();
}

// Une source talmudique (« Michna Péa 7:2 ») avec le nom du traité dans la langue choisie ; en français, le texte est rendu tel quel.
function cmdTractate(src) {
    if (UI_LANG === LanguageCore.BASE) return src;
    const map = ((uiPack() || {}).lists || {}).tractates || {};
    return src.replace(/^(Michna )?(.+?)( \d.*)$/, (all, michna, name, rest) =>
        (michna ? (UI_SOURCES ? 'משנה ' : 'Mishnah ') : '') + (map[name] || translationRef(name + rest).slice(0, -rest.length)) + rest);
}

// Un texte en lettres hébraïques : lu de droite à gauche, avec la langue déclarée pour les lecteurs d'écran.
function cmdHebrew(el, text) {
    el.lang = 'he';
    el.dir = 'rtl';
    el.textContent = text;
    return el;
}

function toolCommandmentsPick(setId) {
    commandmentsSet = setId;
    renderCommandments();
    const screen = toolEl('screen-tool-commandments');
    if (screen) screen.scrollTop = 0;
}

function renderCommandments() {
    const set = CommandmentsCore.getSet(commandmentsSet);
    const tabs = toolEl('tool-commandments-tabs');
    toolClear(tabs);
    // Le choix de la liste est un menu déroulant (et non une rangée de boutons) : il ne prend qu'une ligne sur l'écran.
    const pick = document.createElement('select');
    pick.id = 'tool-commandments-set';
    pick.className = 'tool-input';
    pick.setAttribute('aria-label', cmdText('commandments_tabs_aria'));
    CommandmentsCore.SETS.forEach(s => {
        const option = document.createElement('option');
        option.value = s.id;
        option.textContent = s.icon + ' ' + cmdText('commandments_tab_' + s.id);
        option.selected = s.id === set.id;
        pick.appendChild(option);
    });
    pick.onchange = () => toolCommandmentsPick(pick.value);
    tabs.appendChild(pick);

    // Le bouton « A / א » : sans objet pour les 613, dont les énoncés sont en français.
    toolEl('tool-commandments-lang').parentNode.classList.toggle('hidden', set.kind === 'list613');
    toolEl('tool-commandments-lang-fr').setAttribute('aria-pressed', commandmentsLang === 'fr' ? 'true' : 'false');
    toolEl('tool-commandments-lang-he').setAttribute('aria-pressed', commandmentsLang === 'he' ? 'true' : 'false');
    const hebrew = commandmentsLang === 'he' && set.kind !== 'list613';

    const body = toolEl('tool-commandments-body');
    toolClear(body);

    const head = document.createElement('header');
    head.className = 'cmd-head';
    const h = document.createElement('h3');
    h.className = 'tool-h cmd-title';
    h.textContent = cmdText('cmd_' + set.id + '_title');
    const sub = document.createElement('p');
    sub.className = 'cmd-subtitle';
    if (hebrew) cmdHebrew(sub, cmdText('cmd_' + set.id + '_he'));
    else sub.textContent = cmdText('cmd_' + set.id + '_subtitle');
    const lead = document.createElement('p');
    lead.className = 'tool-small';
    lead.textContent = cmdText('cmd_' + set.id + '_lead');
    head.append(h, sub, lead);
    body.appendChild(head);

    // Ce qui a quitté cet écran (parachiot, méguilot, Michna, Pirkei Avot) a sa place ailleurs : des renvois, pas des doublons.
    const also = document.createElement('div');
    also.className = 'tool-history-chips';
    also.setAttribute('role', 'group');
    also.setAttribute('aria-label', cmdText('cmd_see_also'));
    // Les principes de foi 12 et 13 (le Machiah, la résurrection) ont leur écran.
    const seeAlso = [['tanakh', '📘'], ['library', '📚'], ['transmission', '🔗']];
    if (set.id === 'principes') seeAlso.push(['messiah', '👑']);
    seeAlso.forEach(([tool, icon]) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tool-history-chip';
        chip.id = 'tool-commandments-see-' + tool;
        chip.textContent = icon + ' ' + cmdText('cmd_see_' + tool);
        chip.onclick = () => openTool(tool, 'screen-tool-commandments');
        also.appendChild(chip);
    });
    body.appendChild(also);

    if (set.themeMenu) body.appendChild(sectionThemeMenu(set));

    if (set.kind === 'list613') render613(body, set);

    // Les éléments, par groupe. Les numéros courent d'un groupe à l'autre.
    let number = 0;
    set.groups.forEach(group => {
        if (set.restartPerGroup && !group.continues) number = 0; // chaque thème recommence à 1, sauf la suite d'un thème
        const section = document.createElement('section');
        section.className = group.continues ? 'cmd-group cmd-group-complement' : 'cmd-group';
        section.id = 'cmd-group-' + set.id + '-' + group.id;
        if (set.groups.length > 1) {
            const gh = document.createElement('h4');
            gh.className = 'cmd-group-title';
            gh.textContent = cmdText('cmd_' + set.id + '_group_' + group.id);
            section.appendChild(gh);
            // Le résumé du thème, sous son titre, quand il existe (les six ordres de la Michna).
            const sumKey = 'tools.cmd_' + set.id + '_group_' + group.id + '_summary';
            if (t(sumKey) !== sumKey) {
                const sum = document.createElement('p');
                sum.className = 'tool-small cmd-group-summary';
                sum.textContent = t(sumKey);
                section.appendChild(sum);
            }
        }
        const list = document.createElement('ol');
        list.className = 'cmd-list';
        list.start = number + 1;
        group.items.forEach(itemId => {
            number++;
            const item = commandmentItem(set.id, itemId, hebrew, !group.hideRefs);
            if (set.id === 'femmes' && itemId === 'hallah') item.appendChild(hallahCalculator());
            if (set.id === 'femmes' && itemId === 'nidda' && typeof profileGender === 'function' && profileGender() === 'f') item.appendChild(niddaCalculator());
            list.appendChild(item);
        });
        section.appendChild(list);
        body.appendChild(section);
    });

    // À savoir.
    const know = document.createElement('section');
    know.className = 'cmd-know';
    const kh = document.createElement('h4');
    kh.className = 'cmd-group-title';
    kh.textContent = cmdText('commandments_know');
    know.appendChild(kh);
    const kl = document.createElement('ul');
    kl.className = 'cmd-know-list';
    for (let i = 1; ; i++) {
        const key = 'cmd_' + set.id + '_know_' + i;
        const text = cmdText(key);
        if (!text || text === 'tools.' + key) break; // la clé n'existe pas : plus de « à savoir »
        const li = document.createElement('li');
        li.textContent = text;
        kl.appendChild(li);
    }
    know.appendChild(kl);
    body.appendChild(know);

    const note = document.createElement('p');
    note.className = 'tool-small cmd-note';
    note.textContent = cmdText('commandments_tradition');
    body.appendChild(note);

    // Les boutons pour passer à la liste d'avant ou d'après.
    const nav = document.createElement('div');
    nav.className = 'cmd-nav';
    [[-1, 'commandments_prev', '‹ '], [1, 'commandments_next', ' ›']].forEach(([step, labelKey, deco]) => {
        const other = CommandmentsCore.neighbor(set.id, step);
        if (!other) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn cmd-nav-btn';
        const small = document.createElement('small');
        small.textContent = cmdText(labelKey);
        const name = document.createElement('strong');
        name.textContent = step < 0 ? deco + cmdText('commandments_tab_' + other.id) : cmdText('commandments_tab_' + other.id) + deco;
        btn.append(small, name);
        btn.onclick = () => toolCommandmentsPick(other.id);
        nav.appendChild(btn);
    });
    body.appendChild(nav);
}

// --- Les 613 : tous, positifs ou négatifs ; un menu de thèmes ; une recherche ; des regroupements par thème ---------------------------------
function render613(body, set) {
    const intro = document.createElement('div');
    intro.className = 'cmd-613-controls';

    const kinds = document.createElement('div');
    kinds.className = 'tool-history-chips';
    kinds.setAttribute('role', 'group');
    kinds.setAttribute('aria-label', cmdText('cmd_mitzvot_kind_aria'));
    ['all', 'pos', 'neg'].forEach(kind => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-history-chip';
        btn.id = 'tool-commandments-kind-' + kind;
        btn.setAttribute('aria-pressed', kind === commandments613Kind ? 'true' : 'false');
        btn.textContent = cmdText('cmd_' + set.id + '_' + kind);
        btn.onclick = () => {
            commandments613Kind = kind;
            kinds.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
            update613();
        };
        kinds.appendChild(btn);
    });

    const lead = document.createElement('p');
    lead.className = 'tool-small';
    lead.id = 'tool-commandments-kind-lead';

    // Le menu des thèmes : on y choisit où aller, la liste reste entière. Ses options suivent le choix (tous, positifs ou négatifs).
    const theme = document.createElement('select');
    theme.id = 'tool-commandments-theme';
    theme.className = 'tool-input';
    theme.setAttribute('aria-label', cmdText('cmd_mitzvot_theme_label'));
    theme.onchange = () => {
        const target = theme.value && document.getElementById(theme.value);
        if (target) {
            const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches;
            target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        }
        theme.value = ''; // pour pouvoir choisir deux fois de suite le même thème
    };

    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'tool-commandments-search';
    search.className = 'tool-input';
    search.autocomplete = 'off';
    search.value = commandments613Query;
    search.placeholder = cmdText('cmd_mitzvot_search_placeholder');
    search.setAttribute('aria-label', cmdText('cmd_mitzvot_search_label'));
    search.oninput = () => { commandments613Query = search.value; update613(); };

    // Le filtre par sanction : une liste déroulante, avec « toutes » en tête.
    const sanction = document.createElement('select');
    sanction.id = 'tool-commandments-sanction';
    sanction.className = 'tool-input';
    sanction.setAttribute('aria-label', cmdText('cmd_sanction_filter_label'));
    ['all'].concat(CommandmentsCore.SANCTION_FILTERS.map(f => f.id)).forEach(id => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = cmdText('cmd_sanction_filter_' + id);
        option.selected = id === commandments613Sanction;
        sanction.appendChild(option);
    });
    sanction.onchange = () => { commandments613Sanction = sanction.value; update613(); };

    const count = document.createElement('p');
    count.className = 'tool-small';
    count.id = 'tool-commandments-count';
    count.setAttribute('role', 'status');
    intro.append(kinds, lead, theme, sanction, search, count, sanctionLegend());
    body.appendChild(intro);

    // Une langue dont les énoncés viennent d'un texte sous licence (lists.mitsvotCredit) le cite ici.
    const credit = ((uiPack() || {}).lists || {}).mitsvotCredit;
    if (UI_LANG !== LanguageCore.BASE && credit) intro.appendChild(Object.assign(document.createElement('p'), { className: 'tool-small', textContent: credit }));

    const host = document.createElement('div');
    host.id = 'tool-commandments-613';
    host.className = 'cmd-613-list';
    body.appendChild(host);
    update613();
}

function update613() {
    const host = toolEl('tool-commandments-613');
    if (!host) return;
    toolClear(host);
    const kind = commandments613Kind;
    const kinds = CommandmentsCore.kindsOf(kind);
    toolEl('tool-commandments-kind-lead').textContent = cmdText('cmd_mitzvot_' + kind + '_lead');
    const total = CommandmentsCore.list613(kind).length;
    const found = CommandmentsCore.search613(kind, commandments613Query, commandments613Sanction);
    toolEl('tool-commandments-count').textContent = !found.length ? cmdText('cmd_mitzvot_none')
        : found.length === 1 ? t('tools.cmd_mitzvot_count_one', { total: total })
            : t('tools.cmd_mitzvot_count', { shown: found.length, total: total });

    // Le menu : un seul choix de liste → les thèmes ; « tous » → les thèmes des positifs puis ceux des négatifs, sous deux intitulés.
    // Avec une recherche, seuls les thèmes où il reste des commandements (les autres ne sont pas affichés, on ne pourrait pas y aller).
    const theme = toolEl('tool-commandments-theme');
    toolClear(theme);
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = cmdText('cmd_mitzvot_theme_placeholder');
    theme.appendChild(placeholder);

    // La mitsva du jour porte « Marquer comme lu » au bas de son détail.
    const fixed = homeDay().fixed;
    const mitsvaToday = homeMitsvaOfDay(fixed);
    const todayItems = mitsvaToday ? mitsvaToday.items : [];

    kinds.forEach(k => {
        const outer = kinds.length > 1 ? document.createElement('optgroup') : theme;
        if (kinds.length > 1) outer.label = cmdText('cmd_mitzvot_kind_title_' + k);
        const kindItems = found.filter(c => c.kind === k);
        if (kinds.length > 1 && kindItems.length) {
            const kh = document.createElement('h3');
            kh.className = 'tool-h cmd-kind-title';
            kh.textContent = cmdText('cmd_mitzvot_kind_title_' + k);
            host.appendChild(kh);
        }
        CommandmentsCore.LISTS613[k].groups.forEach(group => {
            const items = kindItems.filter(c => c.group === group.id);
            if (!items.length) return;
            const title = cmdText('cmd_mitzvot_' + k + '_group_' + group.id);
            const sectionId = 'cmd-613-group-' + k + '-' + group.id;

            const option = document.createElement('option');
            option.value = sectionId;
            option.textContent = title;
            outer.appendChild(option);

            const section = document.createElement('section');
            section.className = 'cmd-group';
            section.id = sectionId;
            const gh = document.createElement('h4');
            gh.className = 'cmd-group-title';
            gh.textContent = title + ' (' + t('tools.cmd_mitzvot_range', { from: group.from, to: group.to }) + ')';
            section.appendChild(gh);
            const list = document.createElement('ol');
            list.className = 'cmd-list';
            items.forEach(c => {
                const li = document.createElement('li');
                li.className = 'cmd-item';
                li.value = c.n; // le numéro affiché est celui du commandement, même quand la recherche en cache
                li.id = 'cmd-613-' + c.kind + '-' + c.n;
                const name = document.createElement('strong');
                name.className = 'cmd-name';
                name.textContent = c.text;
                const r = document.createElement('p');
                r.className = 'cmd-ref';
                const label = document.createElement('span');
                label.textContent = cmdText('commandments_source') + cmdColon();
                r.append(label);
                appendVerseLinks(r, c.ref);
                // Avec un détail : seul le titre est visible, et un appui déplie le détail, puis la source et la sanction. Sinon, tout reste affiché.
                if (c.detail) {
                    const detail = detailBlock(c.text, c.detail);
                    detail.append(r, sanctionLine(c.sanction));
                    li.appendChild(name);
                    makeExpandable(li, name, detail);
                } else li.append(name, r, sanctionLine(c.sanction));
                const read = todayItems.some(x => x.kind === c.kind && x.n === c.n) ? studyReadButton('mitsva', fixed) : null;
                if (read) (li.querySelector('.cmd-detail') || li).appendChild(read);
                list.appendChild(li);
            });
            section.appendChild(list);
            host.appendChild(section);
        });
        if (kinds.length > 1 && outer.children.length) theme.appendChild(outer);
    });
}

// Le détail d'un commandement des 613, replié sous son titre : « En bref » (ce que demande la mitsva, s'il dit plus que le titre), « Aujourd'hui » (ce qu'il en est de nos jours)
// et ses sources talmudiques.
function detailBlock(title, detail) {
    const box = document.createElement('div');
    box.className = 'cmd-detail';
    const section = (titleKey, text, className) => {
        const p = document.createElement('p');
        p.className = 'cmd-detail-text' + (className ? ' ' + className : '');
        const label = document.createElement('strong');
        label.textContent = cmdText(titleKey) + cmdColon();
        p.append(label, document.createTextNode(text));
        return p;
    };
    if (CommandmentsCore.briefAddsInfo(title, detail.brief)) box.appendChild(section('cmd_detail_brief', detail.brief));
    const today = section('cmd_detail_today', cmdText('cmd_today_' + detail.today), 'cmd-detail-today is-' + detail.today);
    if (detail.note) today.appendChild(document.createTextNode(' ' + detail.note));
    box.appendChild(today);
    if (detail.sources && detail.sources.length) {
        const talmud = section('cmd_detail_talmud', '');
        detail.sources.forEach((src, i) => {
            if (i) talmud.appendChild(document.createTextNode(' · '));
            const parsed = CommandmentsCore.parseSource(src);
            if (parsed && parsed.type === 'y') talmud.appendChild(sefariaLink(parsed));   // Talmud de Jérusalem : pas de lecteur dans l'app, un lien vers Sefaria
            else if (parsed) talmud.appendChild(cmdLink(cmdTractate(src), () => openSource(parsed)));
            else talmud.appendChild(document.createTextNode(src));
        });
        box.appendChild(talmud);
    }
    return box;
}

// Un lien vers un autre écran : un bouton qui a l'apparence d'un mot souligné. Le retour de l'écran ouvert ramène ici, à la même place (cet écran n'est pas reconstruit).
const CMD_SCREEN = 'screen-tool-commandments';
function cmdLink(text, onclick) {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'cmd-link';
    link.textContent = text;
    link.onclick = onclick;
    return link;
}

// Un passage du Talmud de Jérusalem : un lien vers Sefaria, qui s'ouvre hors de l'app (d'où la flèche et l'indication aux lecteurs d'écran).
function sefariaLink(source) {
    const link = document.createElement('a');
    link.className = 'cmd-link cmd-link-ext';
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const passage = cmdTractate(source.text.replace(/^Talmud de Jérusalem, /, ''));
    link.textContent = tx('Jérusalem : {passage}', { passage });
    link.setAttribute('aria-label', tx('Talmud de Jérusalem, {passage}', { passage }) + ' — ' + cmdText('cmd_sefaria_open'));
    link.title = cmdText('cmd_sefaria_open');
    return link;
}

// La référence d'un commandement (« Exode 22:17 ») : chaque morceau est un lien vers le verset dans le Tanakh, qui s'ouvre au chapitre, au verset marqué.
function appendVerseLinks(parent, ref) {
    CommandmentsCore.parseVerseRef(ref).forEach((seg, i) => {
        if (i) parent.appendChild(document.createTextNode(' ; '));
        if (!seg.book || typeof tanakhOpenAt !== 'function') { appendSourceLinks(parent, seg.text, CMD_SCREEN); return; }   // un ouvrage de la bibliothèque (Tanya…) ou du texte
        parent.appendChild(cmdLink(translationRef(seg.text), () => {
            toolReturns.tanakh = CMD_SCREEN;
            tanakhOpenAt(seg.book, seg.chapter - 1, undefined, [seg.from - 1, seg.to - 1]);
        }));
    });
}

// Un passage du Choul'han Aroukh, du Rema ou de la Michna Broura : un lien vers le siman (au se'if ou au se'if katan cité).
function choulhanLink(seg, screen) {
    return cmdLink(seg.text, () => choulhanOpenAt(seg.part, seg.siman, screen, seg.seif ? seg.seif - 1 : undefined, { direct: true, katan: seg.katan, rema: /Rema/.test(seg.text) }));
}
// Met dans `parent` le texte dont les références au Choul'han Aroukh sont des liens ; `rest` s'occupe des autres morceaux.
function appendChoulhanLinks(parent, str, screen, rest) {
    if (typeof choulhanOpenAt !== 'function') { rest(str); return; }
    CommandmentsCore.parseChoulhan(str).forEach(seg => {
        if (seg.type === 'choulhan') parent.appendChild(choulhanLink(seg, screen));
        else rest(seg.text);
    });
}

// Dans une autre langue que le français, les noms cités sont lus sous leur forme française (js/refAlignCore.js) : `build` met les liens dans un fragment, puis chaque morceau
// reprend le texte affiché. En français, `build` travaille directement.
let refAlign = null, refAligning = false;
function withRefsAligned(parent, text, build) {
    if (UI_LANG === LanguageCore.BASE || refAligning) { build(parent, text); return; }
    if (!refAlign) {
        const pack = uiPack() || {}, C = CommandmentsCore;
        refAlign = RefAlignCore.build(pack.names, pack.refs, fr => !!(C.parseSources(fr + ' 1:1')[0].type || C.TRACTATE_IDS[fr]));
    }
    const a = refAlign(String(text)), frag = document.createDocumentFragment();
    refAligning = true;
    try { build(frag, a.fr); } finally { refAligning = false; }
    const walker = document.createTreeWalker(frag, NodeFilter.SHOW_TEXT);
    let pos = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const from = pos;
        pos += n.nodeValue.length;
        n.nodeValue = text.slice(a.at(from), a.at(pos));
    }
    parent.appendChild(frag);
}

// Une ligne de sources (versets, Talmud, Michna, Choul'han Aroukh) dont chaque morceau reconnu est un lien : le verset s'ouvre dans le Tanakh (chapitre, versets marqués),
// l'amoud dans le Talmud, la michna dans la Michna, le siman dans le Choul'han Aroukh. `screen` : l'écran où le retour ramène. Le reste (Tour, Yalkout Yossef…) garde son texte.
function appendSourceLinks(parent, str, screen) {
    withRefsAligned(parent, str, (to, src) => appendChoulhanLinks(to, src, screen, text => appendOtherSourceLinks(to, text, screen)));
}
function appendOtherSourceLinks(parent, str, screen) {
    CommandmentsCore.parseSources(str).forEach(seg => {
        if (seg.type === 'verse' && typeof tanakhOpenAt === 'function') {
            parent.appendChild(cmdLink(seg.text, () => {
                toolReturns.tanakh = screen;
                tanakhOpenAt(seg.book, seg.chapter - 1, undefined, seg.from ? [seg.from - 1, seg.to - 1] : undefined);
            }));
        } else if (seg.type === 'work' && typeof sefOpenChapter === 'function') {
            parent.appendChild(cmdLink(seg.text, () => sefOpenChapter(seg.book, seg.part, seg.chapter - 1, screen, seg.para)));
        } else if (seg.type === 'rambam' && typeof sefOpenChapter === 'function') {
            parent.appendChild(cmdLink(seg.text, () => sefOpenChapter('rambam', seg.part, seg.chapter - 1, screen, seg.para)));
        } else if (seg.type === 'source') {
            const s = seg.source;
            if (s.type === 'b' && typeof talmudOpenAt === 'function') parent.appendChild(cmdLink(seg.text, () => { openTool('talmud', screen); talmudOpenAt(s.id, s.label); }));
            else if (s.type === 'm' && typeof michnaOpenAt === 'function') parent.appendChild(cmdLink(seg.text, () => michnaOpenAt(s.id, s.chapter, s.mishna, screen)));
            else parent.appendChild(document.createTextNode(seg.text));
        } else parent.appendChild(document.createTextNode(seg.text));
    });
}
// Un texte courant qui cite des versets, du Talmud ou de la Michna (« … (Deutéronome 8:8). ») : chaque référence reconnue devient un lien, le reste reste du texte.
// Le nom du livre est cherché dans les mots qui précèdent le chapitre ; « Exode 32:11-14 et 34:1-10 » est lu d'un seul tenant.
const PROSE_REF = /((?:[12] )?[A-ZÉ][\p{L}']*(?: (?:de|des|du|d'|[A-ZÉ][\p{L}']*))* \d+:\d+(?:[-–]\d+(?::\d+)?)?(?:(?: ; | et )(?:(?:[12] )?[A-ZÉ][\p{L}']*(?: [A-ZÉ][\p{L}']*)* )?\d+:\d+(?:[-–]\d+(?::\d+)?)?)*)/gu;
// Le Rambam : « Rambam, lois de la Méguila 2:17 », « Maïmonide, Lois des Rois 11:4 », « Hilkhot Melakhim 12:2 », « Rambam, Téchouva 8:1 et 1:4 ». Il faut « Rambam »/« Maïmonide » ou « Lois »/« Hilkhot » devant le nom.
const RAMBAM_REF = /(?:(?:Rambam|Maïmonide)(?:,\s*|\s+)(?:(?:Mishné|Michné|Mishneh) Torah,\s*)?[^\d;:()«»,]{2,50}?|(?:Lois|Hilkhot|Hilchot)\s+[^\d;:()«»,]{2,50}?)\s+\d+:\d+(?:[-–]\d+)?(?:(?:\s+et\s+|\s*;\s*)\d+:\d+(?:[-–]\d+)?)*/gu;
// Les autres ouvrages de la bibliothèque (pour le Kitsour : « siman:se'if » seulement ; « chapitre 49, au paragraphe 18 » d'un commentateur suit sa propre édition) : Zohar, Kitsour Choulhan Aroukh, Séfer ha-'Hinoukh, Tanya, Messilat Yecharim, Kuzari.
const WORK_REF = /Zohar(?:\s+(?:I{1,3}|[123])\b[,\s]*|[^\d;:)«»]{0,50}?[\s,]*)(?:p\.\s*)?\d{1,3}[ab](?:\s*[-–]\s*\d{1,3}[ab])?|(?:Séfer |Sefer )?(?:ha-?)?[’'‘]?Hinoukh,\s*mitsva\s+\d+|Abrégé du Choul[’']?han Arou[’']?(?:kh|h|k),\s+\d+|(?:Le )?Kitsour Choul[’']?han Arou[’']?(?:kh|h|k)\s+\d+(?::\d+)?(?:\s+et\s+\d+:\d+)?|Tanya \(Likoutei Amarim\),?\s*chapitre\s+\d+|Messilat Yecharim,?\s*chapitre\s+\d+|(?:Rabbi Yéhouda Halévi,\s*)?Kuzari,?\s*(?:I{1,3}|IV|V|[1-5])[:,]\s*\d+/gu;
const LIBRARY_REF = new RegExp(RAMBAM_REF.source + '|' + WORK_REF.source, 'gu');
function appendLinkedText(parent, text, screen) {
    withRefsAligned(parent, text, (to, src) => appendChoulhanLinks(to, src, screen, part => appendDafLinks(to, part, screen)));
}
// Les pages du Talmud (« Bava Batra 9a », js/dafRefsCore.js) ; ce qui les entoure passe aux autres ouvrages.
function appendDafLinks(parent, text, screen) {
    let last = 0;
    if (typeof talmudOpenAt === 'function') DafRefsCore.find(text).forEach(r => {
        if (r.start > last) appendWorkLinks(parent, text.slice(last, r.start), screen);
        parent.appendChild(cmdLink(text.slice(r.start, r.end), () => { openTool('talmud', screen); talmudOpenAt(r.id, r.label); }));
        last = r.end;
    });
    if (last < text.length) appendWorkLinks(parent, text.slice(last), screen);
}
// Les seuls livres de loi (Choul'han Aroukh, Rema, Michna Broura, Kitsour) : pour le Siddour et les lecteurs, où l'on ne lie pas le reste.
const LAW_REF = /(?:Abrégé du |(?:Le )?Kitsour )Choul[’']?han Arou[’']?(?:kh|h|k),?\s+\d+(?::\d+)?/gu;
function appendLawLinks(parent, text, screen) {
    withRefsAligned(parent, text, (to, src) => appendLawLinksIn(to, src, screen));
}
function appendLawLinksIn(parent, text, screen) {
    appendChoulhanLinks(parent, text, screen, part => {
        let last = 0, m;
        LAW_REF.lastIndex = 0;
        while ((m = LAW_REF.exec(part))) {
            if (!CommandmentsCore.parseSources(m[0])[0].type) continue;
            parent.appendChild(document.createTextNode(part.slice(last, m.index)));
            appendOtherSourceLinks(parent, m[0], screen);
            last = m.index + m[0].length;
        }
        parent.appendChild(document.createTextNode(part.slice(last)));
    });
}
function appendWorkLinks(parent, text, screen) {
    let last = 0, m;
    LIBRARY_REF.lastIndex = 0;
    while ((m = LIBRARY_REF.exec(text))) {
        if (!CommandmentsCore.parseSources(m[0])[0].type) continue;
        appendBibleLinks(parent, text.slice(last, m.index), screen);
        appendSourceLinks(parent, m[0], screen);
        last = m.index + m[0].length;
    }
    appendBibleLinks(parent, text.slice(last), screen);
}
function appendBibleLinks(parent, text, screen) {
    const known = ref => !!CommandmentsCore.parseSources(ref)[0].type;   // la première référence doit être reconnue
    let last = 0, m;
    PROSE_REF.lastIndex = 0;
    while ((m = PROSE_REF.exec(text))) {
        let ref = m[0], start = m.index;
        while (ref && !known(ref)) {   // « Dans Exode 12:3 » : on écarte les mots d'avant jusqu'à une référence reconnue
            const i = ref.indexOf(' ');
            if (i < 0) { ref = ''; break; }
            ref = ref.slice(i + 1);
            start += i + 1;
        }
        if (!ref) continue;
        let before = text.slice(last, start), end = start + ref.length;
        if (before.slice(-1) === '(' && !/ ; | et /.test(ref)) {   // les parenthèses restent collées à la référence : jamais de parenthèse seule en bout de ligne
            parent.appendChild(document.createTextNode(before.slice(0, -1)));
            const unit = document.createElement('span');
            unit.className = 'ref-nowrap';
            unit.appendChild(document.createTextNode('('));
            appendSourceLinks(unit, ref, screen);
            if (text.charAt(end) === ')') { unit.appendChild(document.createTextNode(')')); end++; }
            parent.appendChild(unit);
        } else {
            parent.appendChild(document.createTextNode(before));
            appendSourceLinks(parent, ref, screen);
        }
        last = end;
    }
    parent.appendChild(document.createTextNode(text.slice(last)));
}
function linkedEl(tag, className, text, screen) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    appendLinkedText(e, text, screen);
    return e;
}
// La ligne Source : (la phrase vient de la clé i18n, avec {src}) : un paragraphe dont les sources sont des liens.
function sourceLine(tag, className, key, str, screen) {
    const p = document.createElement(tag);
    if (className) p.className = className;
    const [before, after] = t(key, { src: '\u0000' }).split('\u0000');
    p.appendChild(document.createTextNode(before));
    appendSourceLinks(p, str, screen);
    p.appendChild(document.createTextNode(after || ''));
    return p;
}

// Une source talmudique : l'amoud dans le Talmud (« Chabbat 21a ») ou le chapitre et la michna dans la Michna (« Michna Péa 7:2 »).
function openSource(source) {
    if (source.type === 'b' && typeof talmudOpenAt === 'function') {
        openTool('talmud', CMD_SCREEN);
        talmudOpenAt(source.id, source.label);
    } else if (source.type === 'm' && typeof michnaOpenAt === 'function') {
        michnaOpenAt(source.id, source.chapter, source.mishna, CMD_SCREEN);
    }
}

// Un titre qui déplie ou replie son détail (comme les horaires de l'écran Zmanim). La source et la sanction sont dans le détail. Un seul commandement est ouvert à la fois dans une liste.
function makeExpandable(li, title, detailEl) {
    const id = li.id + '-detail';
    detailEl.id = id;
    detailEl.hidden = true;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cmd-toggle';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);
    const chevron = document.createElement('span');
    chevron.className = 'cmd-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    button.append(title, chevron);
    button.onclick = () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        if (open) {
            li.parentNode.querySelectorAll('.cmd-item.is-open').forEach(other => {
                other.classList.remove('is-open');
                other.querySelector('.cmd-toggle').setAttribute('aria-expanded', 'false');
                other.querySelector('.cmd-detail').hidden = true;
            });
        }
        li.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
        detailEl.hidden = !open;
    };
    li.prepend(button);
    li.appendChild(detailEl);
}

// La ligne « Sanction : lapidation · karet » d'un commandement des 613.
function sanctionLine(sanction) {
    const p = document.createElement('p');
    p.className = 'cmd-ref cmd-sanction';
    if (!sanction) return p;
    const label = document.createElement('span');
    label.textContent = cmdText('cmd_sanction_label') + cmdColon();
    p.append(label, document.createTextNode(sanction.codes.map(code => cmdText('cmd_sanction_' + code)).join(' · ')));
    // `sanction.uncertain` (classement moins sûr, un « ? » dans les données) est une note pour le développeur : jamais affichée.
    return p;
}

// La légende des sanctions, repliée : ce que veut dire chaque code, et un renvoi vers l'onglet Punitions.
function sanctionLegend() {
    const details = document.createElement('details');
    details.className = 'cmd-sanction-legend';
    const summary = document.createElement('summary');
    summary.textContent = cmdText('cmd_sanction_legend');
    details.appendChild(summary);
    const intro = document.createElement('p');
    intro.className = 'tool-small';
    intro.textContent = cmdText('cmd_sanction_legend_intro');
    details.appendChild(intro);
    const list = document.createElement('dl');
    list.className = 'cmd-sanction-list';
    CommandmentsCore.SANCTION_CODES.forEach(code => {
        const dt = document.createElement('dt');
        dt.textContent = cmdText('cmd_sanction_' + code);
        const dd = document.createElement('dd');
        dd.textContent = cmdText('cmd_sanction_help_' + code);
        list.append(dt, dd);
    });
    details.appendChild(list);
    const note = document.createElement('p');
    note.className = 'tool-small';
    note.textContent = cmdText('cmd_sanction_note');
    details.appendChild(note);
    const see = document.createElement('button');
    see.type = 'button';
    see.className = 'tool-history-chip';
    see.textContent = cmdText('cmd_sanction_legend_see') + ' ›';
    see.onclick = () => toolCommandmentsPick('peines');
    details.appendChild(see);
    return details;
}

// Un menu déroulant par thème, pour une liste faite de petites sous-listes : on y va directement, sans cacher les autres.
function sectionThemeMenu(set) {
    const select = document.createElement('select');
    select.id = 'tool-commandments-theme-' + set.id;
    select.className = 'tool-input';
    select.setAttribute('aria-label', cmdText('cmd_mitzvot_theme_label'));
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = cmdText('cmd_mitzvot_theme_placeholder');
    select.appendChild(placeholder);
    set.groups.filter(group => group.menu !== false).forEach(group => {
        const option = document.createElement('option');
        option.value = 'cmd-group-' + set.id + '-' + group.id;
        option.textContent = cmdText('cmd_' + set.id + '_group_' + group.id);
        select.appendChild(option);
    });
    select.onchange = () => {
        const target = select.value && document.getElementById(select.value);
        if (target) {
            const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches;
            target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        }
        select.value = ''; // pour pouvoir choisir deux fois de suite le même thème
    };
    return select;
}

function commandmentItem(setId, itemId, hebrew, showRef = true) {
    const key = field => CommandmentsCore.itemKey(setId, itemId, field);
    const li = document.createElement('li');
    li.className = 'cmd-item';
    li.id = 'cmd-' + setId + '-' + itemId;

    const name = document.createElement('strong');
    name.className = 'cmd-name';
    name.textContent = cmdText(key('name'));
    li.appendChild(name);

    // Sous le nom : sa transcription (travaux du Chabbat) ou, avec « א », le nom en lettres hébraïques.
    if (hebrew) {
        li.appendChild(cmdHebrew(Object.assign(document.createElement('span'), { className: 'cmd-heb' }), cmdText(key('he'))));
        // Le passage complet en hébreu, en petits caractères, quand il existe (les douze Psoukim).
        const full = t(key('full'));
        if (full && full !== key('full')) li.appendChild(cmdHebrew(Object.assign(document.createElement('p'), { className: 'cmd-full' }), full));
    } else if (CommandmentsCore.fieldsOf(setId).indexOf('heb') >= 0) {
        const heb = document.createElement('em');
        heb.className = 'cmd-heb';
        heb.textContent = cmdText(key('heb'));
        li.appendChild(heb);
    }

    const text = document.createElement('p');
    text.className = 'tool-small cmd-text';
    text.textContent = cmdText(key('text'));
    li.appendChild(text);

    // Les conditions de la peine (témoins, avertissement…), quand l'élément en a.
    const cond = t(key('cond'));
    if (cond && cond !== key('cond')) {
        const c = document.createElement('p');
        c.className = 'cmd-ref';
        const clabel = document.createElement('span');
        clabel.textContent = cmdText('commandments_cond') + cmdColon();
        c.append(clabel, document.createTextNode(cond));
        li.appendChild(c);
    }

    const ref = showRef && cmdText(key('ref'));
    if (ref) {
        const r = document.createElement('p');
        r.className = 'cmd-ref';
        const label = document.createElement('span');
        label.textContent = cmdText('commandments_source') + cmdColon();
        r.append(label, document.createTextNode(ref));
        li.appendChild(r);
    }
    return li;
}


// --- Hafrachat halla : le calcul d'après le poids de farine (js/hallahCore.js) -----------------------------------------------------------------------
function hallahCalculator() {
    const box = document.createElement('div');
    box.className = 'cmd-hallah';
    box.id = 'cmd-hallah-calc';
    const h = document.createElement('strong');
    h.className = 'cmd-name';
    h.textContent = t('hallah.title');
    const row = document.createElement('div');
    row.className = 'cmd-hallah-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.className = 'cmd-hallah-input';
    input.setAttribute('aria-label', t('hallah.weight'));
    input.placeholder = t('hallah.weight');
    const us = typeof UI_US === 'boolean' && UI_US;
    let unit = us ? 'lb' : 'kg';
    const seg = document.createElement('div');
    seg.className = 'segmented cmd-hallah-unit';
    seg.setAttribute('role', 'group');
    const out = document.createElement('div');
    out.setAttribute('aria-live', 'polite');
    const render = () => {
        out.textContent = '';
        const level = HallahCore.assess(HallahCore.toGrams(input.value, unit));
        if (!level) { const p = document.createElement('p'); p.className = 'tool-small'; p.textContent = t('hallah.hint'); out.appendChild(p); return; }
        const r = document.createElement('p');
        r.className = 'cmd-hallah-result';
        r.textContent = t('hallah.r_' + level);
        out.appendChild(r);
        if (level === 'none') return;
        const how = document.createElement('p'); how.className = 'tool-small'; how.textContent = t('hallah.how'); out.appendChild(how);
        // Chaque texte à part : l'hébreu, la phonétique (en italique), puis le français, séparés et aérés.
        const block = (title, he, tr, fr) => {
            const b = document.createElement('div');
            b.className = 'cmd-hallah-block';
            if (title) { const h3 = document.createElement('strong'); h3.className = 'cmd-name'; h3.textContent = title; b.appendChild(h3); }
            b.appendChild(cmdHebrew(Object.assign(document.createElement('p'), { className: 'cmd-hallah-he' }), he));
            const e = document.createElement('p'); e.className = 'cmd-hallah-tr'; const em = document.createElement('em'); em.textContent = tr; e.appendChild(em); b.appendChild(e);
            if (fr) { const f = document.createElement('p'); f.className = 'cmd-hallah-fr'; f.textContent = fr; b.appendChild(f); }
            return b;
        };
        if (level !== 'noBless') out.appendChild(block(t('hallah.bless_title'), t('hallah.bless_he'), t('hallah.bless_tr'), t('hallah.bless_fr')));
        out.appendChild(block(t('hallah.say_title'), t('hallah.say_he'), t('hallah.say_tr'), t('hallah.say_fr')));
    };
    (us ? [['lb', 'hallah.unit_lb'], ['oz', 'hallah.unit_oz']] : [['kg', 'hallah.unit_kg'], ['g', 'hallah.unit_g']]).forEach(([id, key]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t(key);
        b.className = id === unit ? 'active' : '';
        b.setAttribute('aria-pressed', id === unit ? 'true' : 'false');
        b.onclick = () => { unit = id; Array.prototype.forEach.call(seg.children, el => { const on = el === b; el.className = on ? 'active' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); }); render(); };
        seg.appendChild(b);
    });
    input.oninput = render;
    row.append(input, seg);
    const note = document.createElement('p');
    note.className = 'tool-small';
    note.textContent = t('hallah.note');
    box.append(h, row, out, note);
    render();
    return box;
}

// --- Pureté familiale (nidda) : les dates clés d'après les dates saisies (js/niddaCore.js). Profil Femme seulement. Tout reste sur l'appareil ------------
// Stockage (clé v2) : { starts : [{ date, ona, civil?, time? }] (historique des débuts de flux, seulement si les vestot sont activées), last, hefsek, usage, note, vestot, both }.
// `date` et `ona` suivent js/niddaCore.js (la nuit DE cette date : le jour hébraïque est le lendemain) ; `civil` et `time` : la date et l'heure saisies, quand l'ona a été trouvée d'après l'heure et le lieu des Zmanim.
// La clé v1 ({ onset, last }) est reprise au premier usage. Rien n'est envoyé.
const NIDDA_KEY = 'torahaxe_nidda_v2';
const NIDDA_KEY_V1 = 'torahaxe_nidda_v1';
function niddaEmpty() { return { starts: [], last: '', hefsek: '', usage: '', note: false, vestot: false, both: false }; }
// L'usage du calcul : le choix fait dans le calculateur ('sef', 'ashk', ou 'none' = les deux dates) ; sans choix, celui du rite du profil (Réglages).
// 'Habad : pas d'usage propre ici, donc les deux dates restent données.
function niddaUsageNow(data) {
    if (data.usage === 'none') return '';
    if (data.usage === 'sef' || data.usage === 'ashk') return data.usage;
    const rite = typeof riteFull === 'function' ? riteFull() : 'sefarade';
    return rite === 'ashkenaze' ? 'ashk' : rite === 'sefarade' ? 'sef' : '';
}
// Le lieu et les opinions des Zmanim (réglés dans l'écran Zmanim) : ils servent à trouver le jour ou la nuit d'après l'heure. null sans lieu.
function niddaPlace() {
    try { return typeof zmRead === 'function' ? ZmanimCore.normalizePlace(zmRead(ZM_KEYS.place, null)) : null; } catch (e) { return null; }
}
function niddaZmanimOpts() {
    try { return typeof zmStoredOpts === 'function' ? zmStoredOpts() : {}; } catch (e) { return {}; }
}
// « la nuit du 21 au 22 novembre » : le soir `evening` (date civile) et le matin qui suit.
function niddaNightLabel(evening) {
    return t('nidda.when_night', { from: niddaFr(evening), to: niddaFr(NiddaCore.addDays(evening, 1)) });
}
// Le moment d'un vesset : de jour, de nuit, ou les deux. `x` : { date, evening, ona } de NiddaCore.vestot.
function niddaWhen(x) {
    if (x.ona === 'both') return t('nidda.when_both', { night: niddaNightLabel(x.evening), day: niddaFr(x.date) });
    return x.ona === 'night' ? niddaNightLabel(x.evening) : t('nidda.when_day', { date: niddaFr(x.date) });
}
function niddaLoad() {
    try {
        const raw = JSON.parse(localStorage.getItem(NIDDA_KEY) || 'null');
        if (raw && typeof raw === 'object') return Object.assign(niddaEmpty(), raw);
        const old = JSON.parse(localStorage.getItem(NIDDA_KEY_V1) || 'null');
        if (old && old.onset) return Object.assign(niddaEmpty(), { starts: [{ date: old.onset, ona: 'day' }], last: old.last || '' });
    } catch (e) { /* stockage illisible : on repart de zéro */ }
    return niddaEmpty();
}
function niddaSave(v) { try { localStorage.setItem(NIDDA_KEY, JSON.stringify(v)); } catch (e) { /* stockage indisponible : les dates ne sont pas gardées */ } }
function niddaFr(iso) {
    const n = NiddaCore.dayNumber(iso);
    return n === null ? '' : new Date(n * 86400000).toLocaleDateString(uiLocale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}
function niddaCalculator() {
    const data = niddaLoad();
    const box = document.createElement('div');
    box.className = 'cmd-hallah cmd-nidda';
    box.id = 'cmd-nidda-calc';
    const h = document.createElement('strong');
    h.className = 'cmd-name';
    h.textContent = t('nidda.title');
    const note = document.createElement('p');
    note.className = 'tool-small';
    note.textContent = t('nidda.note');
    box.appendChild(h);

    // 1. L'usage : celui du rite du profil par défaut ; un clic le change, un clic sur le bouton actif donne les deux dates.
    const usageBox = document.createElement('div');
    usageBox.className = 'cmd-nidda-usage segmented';
    usageBox.setAttribute('role', 'group');
    usageBox.setAttribute('aria-label', t('nidda.usage_title'));
    const usageBtns = {};
    ['sef', 'ashk'].forEach(u => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t('nidda.usage_' + u);
        b.onclick = () => { data.usage = niddaUsageNow(data) === u ? 'none' : u; niddaSave(data); paint(); };
        usageBtns[u] = b;
        usageBox.appendChild(b);
    });
    const usageHint = document.createElement('p');
    usageHint.className = 'tool-small';
    box.append(usageBox, usageHint);

    // 2. Le cycle : début, dernier jour vu, hefsek.
    const fields = document.createElement('div');
    fields.className = 'cmd-nidda-fields';
    const field = (label, type, value) => {
        const l = document.createElement('label');
        l.className = 'cmd-nidda-field';
        const s = document.createElement('span');
        s.className = 'tool-small';
        s.textContent = label;
        const i = document.createElement('input');
        i.type = type;
        i.className = type === 'date' ? 'cmd-hallah-input' : 'cmd-hallah-input cmd-nidda-ona';
        i.value = value || '';
        l.append(s, i);
        fields.appendChild(l);
        return i;
    };
    const cur = () => data.starts[data.starts.length - 1] || null;
    const onset = field(t('nidda.onset'), 'date', cur() ? (cur().civil || cur().date) : '');
    const ona = document.createElement('select');
    ona.className = 'cmd-hallah-input cmd-nidda-ona';
    ona.setAttribute('aria-label', t('nidda.ona'));
    [['day', 'nidda.ona_day'], ['night', 'nidda.ona_night']].forEach(([v, k]) => { const o = document.createElement('option'); o.value = v; o.textContent = t(k); ona.appendChild(o); });
    ona.value = cur() ? cur().ona : 'day';
    const time = field(t('nidda.time'), 'time', cur() && cur().time ? cur().time : '');
    time.classList.remove('cmd-nidda-ona');
    fields.appendChild(ona);
    const timeInfo = document.createElement('p');
    timeInfo.className = 'tool-small';
    timeInfo.setAttribute('aria-live', 'polite');
    fields.appendChild(timeInfo);
    const last = field(t('nidda.last'), 'date', data.last);
    const hefsek = field(t('nidda.hefsek'), 'date', data.hefsek);
    box.appendChild(fields);

    // Le début saisi : { date, ona, civil?, time? }. Avec une heure et un lieu (Zmanim), l'ona et la date viennent du soleil ; sinon, du choix « le jour / la nuit ».
    let timeResult = null;
    const entry = () => {
        const d = onset.value;
        timeResult = null;
        if (!d || NiddaCore.dayNumber(d) === null) return null;
        if (time.value) {
            const place = niddaPlace();
            timeResult = place ? NiddaCore.classifyMoment(place, d, time.value, niddaZmanimOpts()) : { ok: false, reason: 'place' };
            if (timeResult.ok) return { date: timeResult.date, ona: timeResult.ona, civil: d, time: time.value };
        }
        return { date: d, ona: ona.value };
    };
    // Un début de flux nouveau (date postérieure) ouvre un cycle : l'ancien passe dans l'historique, les dates du cycle s'effacent.
    const setStart = () => {
        const e = entry();
        if (!e) return;
        const c = cur();
        if (!c) data.starts.push(e);
        else if (e.date === c.date) Object.assign(c, { ona: e.ona, civil: e.civil, time: e.time });
        else if (e.date > c.date) { data.starts.push(e); data.last = ''; data.hefsek = ''; last.value = ''; hefsek.value = ''; }
        else { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, e); }
        data.starts.sort((x, y) => NiddaCore.dayNumber(x.date) - NiddaCore.dayNumber(y.date));
        trim();
    };
    const trim = () => {
        if (!data.vestot) data.starts = data.starts.slice(-1);
        else data.starts = data.starts.slice(-NiddaCore.MAX_STARTS);
    };
    onset.oninput = () => { calMonth = null; setStart(); niddaSave(data); paint(); };
    ona.onchange = () => { setStart(); niddaSave(data); paint(); };
    time.oninput = () => { setStart(); niddaSave(data); paint(); };
    last.oninput = () => { data.last = last.value; niddaSave(data); paint(); };
    hefsek.oninput = () => { data.hefsek = hefsek.value; niddaSave(data); paint(); };

    // 3. Le mode : calcul complet, ou seulement noter le hefsek.
    const noteLabel = document.createElement('label');
    noteLabel.className = 'cmd-nidda-check';
    const noteBox = document.createElement('input');
    noteBox.type = 'checkbox';
    noteBox.checked = !!data.note;
    noteBox.onchange = () => { data.note = noteBox.checked; niddaSave(data); paint(); };
    noteLabel.append(noteBox, document.createTextNode(' ' + t('nidda.note_only')));

    // 4. Les résultats.
    const out = document.createElement('div');
    out.setAttribute('aria-live', 'polite');
    const line = (text, strong) => { const p = document.createElement('p'); p.className = strong ? 'cmd-hallah-result' : 'tool-small'; p.textContent = text; out.appendChild(p); };

    // 5. Les vestot (option) et leur historique.
    const vestotLabel = document.createElement('label');
    vestotLabel.className = 'cmd-nidda-check';
    const vestotBox = document.createElement('input');
    vestotBox.type = 'checkbox';
    vestotBox.checked = !!data.vestot;
    vestotBox.onchange = () => { data.vestot = vestotBox.checked; trim(); niddaSave(data); paint(); };
    vestotLabel.append(vestotBox, document.createTextNode(' ' + t('nidda.vestot_toggle')));
    const bothLabel = document.createElement('label');
    bothLabel.className = 'cmd-nidda-check';
    const bothBox = document.createElement('input');
    bothBox.type = 'checkbox';
    bothBox.checked = !!data.both;
    bothBox.onchange = () => { data.both = bothBox.checked; niddaSave(data); paint(); };
    bothLabel.append(bothBox, document.createTextNode(' ' + t('nidda.both_toggle')));
    const vestotBlock = document.createElement('div');
    vestotBlock.className = 'cmd-nidda-vestot';

    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'tool-history-chip';
    clear.textContent = t('nidda.clear');
    clear.onclick = () => {
        const keep = { usage: data.usage, note: data.note, vestot: data.vestot, both: data.both };
        Object.assign(data, niddaEmpty(), keep);
        onset.value = ''; time.value = ''; last.value = ''; hefsek.value = ''; ona.value = 'day'; calMonth = null;
        niddaSave(data); paint();
    };

    const reminders = document.createElement('ul');
    reminders.className = 'tool-small cmd-nidda-rem';
    ['rem_bedikah', 'rem_moch', 'rem_ketem', 'rem_zavah'].forEach(k => { const li = document.createElement('li'); li.textContent = t('nidda.' + k); reminders.appendChild(li); });
    const remTitle = document.createElement('p');
    remTitle.className = 'tool-small';
    remTitle.textContent = t('nidda.rem_title');

    // Le calendrier du mois : les jours de nidda, du hefsek, des jours blancs, de la tevila et des vestot (NiddaCore.marksOf / monthGrid).
    const calBlock = document.createElement('div');
    calBlock.className = 'nidda-cal-wrap';
    let calMonth = null;     // { y, m } du mois montré ; null : le mois du début de flux
    // Chaque repère a un symbole écrit dans la case : il s'imprime même sans les fonds de couleur (option « Imprimer l'arrière-plan » décochée).
    const CAL_GLYPH = { nidda: '■', clean: '□', earliest: '▸', hefsek: 'H', tevila: '💧', beinonit: '30', hodesh: 'M', haflagah: 'F' };
    const CAL_KINDS = ['nidda', 'earliest', 'hefsek', 'clean', 'tevila', 'beinonit', 'hodesh', 'haflagah'];
    function paintCalendar(result, vestotResult, startIso) {
        calBlock.textContent = '';
        if (!result || !result.ok) return;
        if (!calMonth) calMonth = { y: +startIso.slice(0, 4), m: +startIso.slice(5, 7) };
        const marks = NiddaCore.marksOf(result, vestotResult && vestotResult.ok ? vestotResult : null);
        const shift = k => { const d = new Date(Date.UTC(calMonth.y, calMonth.m - 1 + k, 1)); calMonth = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 }; paint(); };
        const wrap = document.createElement('div');
        wrap.id = 'nidda-cal-print';
        wrap.className = 'nidda-cal';
        const head = document.createElement('div');
        head.className = 'nidda-cal-head';
        const prev = document.createElement('button');
        prev.type = 'button'; prev.className = 'tool-history-chip'; prev.textContent = '‹'; prev.setAttribute('aria-label', t('nidda.cal_prev')); prev.onclick = () => shift(-1);
        const next = document.createElement('button');
        next.type = 'button'; next.className = 'tool-history-chip'; next.textContent = '›'; next.setAttribute('aria-label', t('nidda.cal_next')); next.onclick = () => shift(1);
        const title = document.createElement('strong');
        title.textContent = new Date(Date.UTC(calMonth.y, calMonth.m - 1, 1)).toLocaleDateString(uiLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
        head.append(prev, title, next);
        wrap.appendChild(head);
        const grid = document.createElement('div');
        grid.className = 'nidda-cal-grid';
        grid.setAttribute('role', 'table');
        grid.setAttribute('aria-label', t('nidda.cal_title'));
        ['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach(l => { const c = document.createElement('div'); c.className = 'nidda-cal-dow'; c.setAttribute('role', 'columnheader'); c.textContent = l; grid.appendChild(c); });
        const today = Clock.date();
        const todayIso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
        NiddaCore.monthGrid(calMonth.y, calMonth.m, marks).forEach(week => week.forEach(cell => {
            const c = document.createElement('div');
            c.setAttribute('role', 'cell');
            if (!cell) { c.className = 'nidda-cal-cell nidda-cal-empty'; grid.appendChild(c); return; }
            const kinds = cell.marks.map(x => x.kind);
            c.className = 'nidda-cal-cell' + (kinds.includes('nidda') ? ' is-nidda' : '') + (kinds.includes('clean') ? ' is-clean' : '') + (cell.iso === todayIso ? ' is-today' : '');
            const num = document.createElement('span');
            num.className = 'nidda-cal-num';
            num.textContent = String(cell.day);
            c.appendChild(num);
            if (cell.hebrew) { const he = document.createElement('span'); he.className = 'nidda-cal-he'; he.textContent = HebrewCalendarCore.hebrewNumeral(cell.hebrew.day); c.appendChild(he); }
            const glyphs = cell.marks.filter(x => CAL_GLYPH[x.kind]).map(x => CAL_GLYPH[x.kind]);
            if (glyphs.length) { const g = document.createElement('span'); g.className = 'nidda-cal-marks'; g.textContent = glyphs.join(' '); c.appendChild(g); }
            c.setAttribute('aria-label', niddaFr(cell.iso) + (kinds.length ? ' : ' + kinds.map(k => t('nidda.cal_kind_' + k)).join(', ') : ''));
            grid.appendChild(c);
        }));
        wrap.appendChild(grid);
        const legend = document.createElement('p');
        legend.className = 'tool-small nidda-cal-legend';
        legend.textContent = CAL_KINDS.filter(k => Object.values(marks).some(list => list.some(x => x.kind === k))).map(k => (CAL_GLYPH[k] ? CAL_GLYPH[k] + ' ' : k === 'nidda' ? '■ ' : '□ ') + t('nidda.cal_kind_' + k)).join(' · ') + ' · ' + t('nidda.cal_legend_he');
        wrap.appendChild(legend);
        const printBtn = document.createElement('button');
        printBtn.type = 'button';
        printBtn.className = 'tool-history-chip nidda-cal-printbtn';
        printBtn.textContent = t('nidda.cal_print');
        // Sur téléphone, Safari n'imprime pas depuis ce bouton (rien ne sort) : il est retiré. Le calendrier reste à l'écran.
        if (window.matchMedia && matchMedia('(pointer : coarse) and (max-width : 700px)').matches) printBtn.style.display = 'none';
        printBtn.onclick = () => {
            // Le calendrier passe sous <body> le temps de l'impression : dans l'écran qui défile, il sortait de la page imprimée.
            document.body.appendChild(wrap);
            document.body.classList.add('nidda-printing');
            const done = () => {
                document.body.classList.remove('nidda-printing');
                if (calBlock.isConnected) calBlock.appendChild(wrap);
                window.removeEventListener('afterprint', done);
            };
            window.addEventListener('afterprint', done);
            try { window.print(); } catch (e) { done(); }
        };
        wrap.appendChild(printBtn);
        calBlock.appendChild(wrap);
    }

    function paint() {
        const usageEff = niddaUsageNow(data);
        Object.keys(usageBtns).forEach(u => { const on = usageEff === u; usageBtns[u].className = on ? 'active' : ''; usageBtns[u].setAttribute('aria-pressed', on ? 'true' : 'false'); });
        usageHint.textContent = usageEff ? t('nidda.usage_note_' + usageEff) : t('nidda.usage_hint');
        bothLabel.hidden = !data.vestot;
        // L'heure saisie : le moment trouvé d'après le soleil, ou pourquoi on ne peut pas le trouver.
        const c0 = cur();
        const auto = !!(c0 && c0.time && timeResult && timeResult.ok);
        ona.disabled = auto;
        if (auto) ona.value = c0.ona;
        if (!time.value) timeInfo.textContent = '';
        else if (timeResult && timeResult.ok) {
            timeInfo.textContent = t('nidda.time_' + timeResult.kind, { time: ZmanimCore.formatTime(timeResult.kind === 'predawn' || timeResult.kind === 'day' ? timeResult.netz : timeResult.shkia, niddaPlace().tz, uiLocale()), date: niddaFr(timeResult.date), shkia: ZmanimCore.formatTime(timeResult.shkia, niddaPlace().tz, uiLocale()), tzeit: ZmanimCore.formatTime(timeResult.tzeit, niddaPlace().tz, uiLocale()), netz: ZmanimCore.formatTime(timeResult.netz, niddaPlace().tz, uiLocale()) });
        } else timeInfo.textContent = t('nidda.time_err_' + (timeResult ? timeResult.reason : 'place'));
        out.textContent = '';
        let result = null, vestotResult = null, startIso = '';
        const c = cur();
        if (!c) { line(t('nidda.hint')); }
        else {
            // Les calculs partent du jour hébraïque : de nuit, c'est le lendemain de la date saisie.
            const day = NiddaCore.dayOf(c);
            startIso = day ? day.iso : c.date;
            const lastIso = data.last && day && data.last < day.iso ? day.iso : data.last;
            const r = NiddaCore.compute(startIso, lastIso || null, { usage: usageEff || null, hefsek: data.hefsek || null });
            if (!r.ok) line(t('nidda.err_' + r.reason, { date: niddaFr(r.earliest) }));
            else {
                result = r;
                if (c.ona === 'night') line(t('nidda.night_start', { evening: niddaFr(c.date), day: niddaFr(startIso) }));
                line(t('nidda.nidda', { from: niddaFr(r.nidda.from), to: niddaFr(r.nidda.to) }));
                Object.keys(r.earliest).forEach(u => line(t('nidda.earliest', { usage: t('nidda.usage_' + u), date: niddaFr(r.earliest[u]) })));
                if (r.hefsek && data.note) line(t('nidda.hefsek_noted', { date: niddaFr(r.hefsek) }), true);
                else if (r.hefsek) {
                    line(t('nidda.clean', { from: niddaFr(r.clean.from), to: niddaFr(r.clean.to) }));
                    line(t('nidda.tevila', { from: niddaFr(NiddaCore.addDays(r.tevila, -1)), to: niddaFr(r.tevila) }), true);
                }
            }
        }
        if (data.vestot && c) vestotResult = NiddaCore.vestot(data.starts, { both: !!data.both });
        paintCalendar(result, vestotResult, startIso);
        // Historique et vestot
        vestotBlock.textContent = '';
        if (!data.vestot) return;
        const starts = document.createElement('div');
        starts.className = 'cmd-nidda-starts';
        const title = document.createElement('p');
        title.className = 'tool-small';
        title.textContent = t('nidda.starts_title');
        starts.appendChild(title);
        data.starts.slice().reverse().forEach((s, idx) => {
            const row = document.createElement('p');
            row.className = 'tool-small';
            row.textContent = niddaFr(s.civil || s.date) + (s.time ? ' ' + s.time : '') + ' · ' + t(s.ona === 'night' ? 'nidda.ona_night' : 'nidda.ona_day');
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'tool-history-chip';
            del.textContent = t('nidda.starts_delete');
            del.onclick = () => { data.starts = data.starts.filter(x => x !== s); niddaSave(data); paint(); };
            row.appendChild(document.createTextNode(' '));
            row.appendChild(del);
            starts.appendChild(row);
        });
        vestotBlock.appendChild(starts);
        const v = vestotResult || NiddaCore.vestot(data.starts, { both: !!data.both });
        if (!v.ok) { const p = document.createElement('p'); p.className = 'tool-small'; p.textContent = t('nidda.vestot_none'); vestotBlock.appendChild(p); return; }
        v.list.forEach(x => {
            const p = document.createElement('p');
            p.className = x.kind === 'beinonit' ? 'cmd-hallah-result' : 'tool-small';
            p.textContent = t('nidda.vestot_' + x.kind, { when: niddaWhen(x) });
            vestotBlock.appendChild(p);
        });
        const u = document.createElement('p');
        u.className = 'tool-small';
        u.textContent = t('nidda.vestot_usages');
        vestotBlock.appendChild(u);
    }
    box.append(noteLabel, out, calBlock, vestotLabel, bothLabel, vestotBlock, clear, remTitle, reminders, note);
    paint();
    return box;
}
