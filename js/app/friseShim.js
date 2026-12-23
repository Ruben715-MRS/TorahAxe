// =========================================================================
// === TORAHAXE — LANCEUR DE FRISE (un seul mode, sans le menu d'axes/modes) ===
// =========================================================================
// HistoriAxe propose vingt modes de jeu et un écran de fin très riche (XP, ligue, séries, pièces,
// trophées, partage). TorahAxe n'est qu'un aperçu : un seul thème choisi ouvre directement le mode
// « frise » classique (js/app/frise.js, js/app/game-start.js, js/app/axes-rounds.js, repris tels
// quels d'HistoriAxe), sans écran de choix d'axes ni de mode, et un écran de fin minimal, sans rien
// de ce qui suppose un compte.

// --- Petits remplacements de js/storage.js et js/app/expedition.js (voir leur taille réelle, hors
// sujet ici : 1145 et 457 lignes pour une poignée de lignes vraiment utiles) ---
const DEFAULT_SETTINGS = { roundLength: 20 };
let appSettings = { roundLength: 20, sound: true, haptics: true };

function resolveRoundLength(setting, poolSize) {
    const size = Math.max(0, poolSize || 0);
    const numeric = typeof setting === 'number' || (typeof setting === 'string' && setting.trim() !== '');
    const asked = numeric ? Number(setting) : NaN;
    if (!Number.isFinite(asked) || asked < 0) return Math.min(DEFAULT_SETTINGS.roundLength, size);
    if (asked === 0) return size;
    return Math.min(asked, size);
}

// Pas d'Expédition dans TorahAxe : toujours le comportement par défaut (3 vies, pas de plafond de manche).
function startingLives() { return 3; }
function expeditionCap(list) { return list; }

// --- Lancement d'un thème ------------------------------------------------------------------------
// Même mécanisme que l'« Année entière » d'HistoriAxe (js/app/themes-screens.js: openYearTheme) :
// selectedYearTheme fait que getCurrentTheme() renvoie ce thème sans jamais toucher à bdd/aux index
// de catégories, qui n'existent pas dans TorahAxe.
function openFriseTheme(theme, fromScreen) {
    friseReturnScreen = fromScreen || 'screen-main';
    selectedYearTheme = theme;
    revisionMode = false;
    dailyChallengeMode = false;
    weeklyChallengeMode = false;
    isSelectionActive = false;
    axisFilterActive = false;
    essentialFilterActive = false;
    startActualGame('classic');
}

let friseReturnScreen = 'screen-main';

// Toujours selectedYearTheme dans TorahAxe (voir openFriseTheme ci-dessus) : jamais de résolution par
// indices de catégorie/sous-catégorie/thème, qui n'existent pas ici (js/app/navigation.js d'HistoriAxe).
function getCurrentTheme() {
    return selectedYearTheme;
}

// --- Écran de fin minimal --------------------------------------------------------------------
// Remplace js/app/session-end.js: endGame (220 lignes : XP, classement, séries, pièces, trophées,
// partage, notifications — tout ce que TorahAxe n'a pas). Mêmes deux appels, mêmes deux arguments
// (voir js/app/frise.js), un score et un titre, rien d'autre.
function endGame(isWin) {
    stopTimer();
    // La frise est terminée (réussie, ou perdue faute de vies) : elle compte pour la série et les niveaux (js/app/progress.js). Une frise réussie rapporte 80 points d'expérience, une perdue 40.
    if (typeof progressRecord === 'function') progressRecord('frise', isWin ? 3 : 1, 4);
    showScreen('screen-frise-end');
    document.getElementById('frise-end-title').textContent = isWin
        ? tx('Frise terminée !')
        : tx('Partie terminée');
    document.getElementById('frise-end-score').textContent = score;
}

function friseEndReplay() {
    const theme = selectedYearTheme;
    openFriseTheme(theme, friseReturnScreen);
}

function friseEndHome() {
    showScreen(friseReturnScreen, 'back');
}

// --- Trois petites fonctions que l'écran de jeu (markup repris d'HistoriAxe) appelle, remplacées
// par des versions minimales plutôt que d'importer js/app/modal.js et le reste de
// js/app/session-end.js pour elles seules ---
function screenAfterGame() { return friseReturnScreen; }

function quitGame() {
    if (!confirm(tx('Quitter la partie en cours ?'))) return;
    stopTimer();
    showScreen(screenAfterGame());
}

let currentZoom = 1;
function changeZoom(delta) {
    currentZoom = Math.min(1.6, Math.max(0.85, currentZoom + delta));
    document.documentElement.style.setProperty('--zoom-level', currentZoom);
}

function openLayoutSettings() { /* Réglage d'HistoriAxe (Réglages > disposition) : pas encore dans TorahAxe. */ }

// Disposition de la frise en paysage (tablette) : toujours la plus simple (une seule ligne), au lieu
// du choix réglable d'HistoriAxe (js/app/settings.js: applyLandscapeFlow/effectiveLandscapeFlow).
function effectiveLandscapeFlow() { return 'line'; }

function applyLandscapeFlow() {
    document.documentElement.setAttribute('data-landscape-flow', 'line');
    document.documentElement.removeAttribute('data-landscape-multi');
    return 'line';
}

function landscapeByAxisActive() { return false; }

// Portrait (champ facultatif `image` d'un événement, voir js/app/modal.js) : aucun des 4 thèmes
// dupliqués dans TorahAxe n'en a aujourd'hui, mais la carte en main (#hand-portrait) y fait référence
// inconditionnellement, d'où ces deux petites fonctions plutôt que tout js/app/modal.js (~400 lignes :
// la fiche d'événement et sa modale, hors sujet ici).
const PORTRAIT_SRC_PATTERN = /^assets\/portraits\/[A-Za-z0-9_.-]+\.jpg$/;
function portraitOf(evt) {
    const image = evt && evt.image;
    return image && PORTRAIT_SRC_PATTERN.test(image.src || '') ? image : null;
}
function setPortraitImg(imgEl, evt) {
    if (!imgEl) return;
    const image = portraitOf(evt);
    imgEl.onerror = null;
    if (!image) {
        imgEl.classList.add('hidden');
        imgEl.removeAttribute('src');
        return;
    }
    imgEl.onerror = () => imgEl.classList.add('hidden');
    imgEl.src = image.src;
    imgEl.classList.remove('hidden');
}

// Repris de js/app/settings.js (mise en page multi-lignes de la frise en paysage, réglage non proposé
// dans TorahAxe — voir applyLandscapeFlow ci-dessus) : avec data-landscape-flow toujours 'line', seul
// le nettoyage en tête s'applique jamais, le reste (découpage en lignes) ne se déclenche pas.
function markTimelineRows() {
    const timeline = document.getElementById('timeline');
    if (!timeline) return;
    const items = Array.from(timeline.querySelectorAll('.entry, .slot'));
    items.forEach(el => {
        el.classList.remove('row-start', 'row-end', 'row-rtl', 'snake-end');
        el.style.gridRow = '';
        el.style.gridColumn = '';
    });
    timeline.querySelectorAll('.snake-turn').forEach(n => n.remove());
    timeline.style.removeProperty('--wrap-width');
    timeline.style.removeProperty('--snake-cols');
}

function createPortraitThumb(evt, className) {
    const image = portraitOf(evt);
    if (!image) return null;
    const img = document.createElement('img');
    img.className = className;
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.addEventListener('error', () => img.remove(), { once: true });
    img.src = image.src;
    return img;
}

// La fiche d'un événement des frises, avec les indications de la fiche d'HistoriAxe (js/app/modal.js : openModal), dans la fiche des
// récits (#recit-fiche, fermée par recitCloseFiche) : le titre, l'axe (sa pastille de couleur), la date et la durée, la description,
// « Vu aussi dans… » (le même fait dans une autre frise, js/linkedEvents.js), « Lire le récit », « Jouer sur… », le lien Wikipédia et
// « Signaler une erreur » (js/reportError.js). Ce qu'HistoriAxe ajoute et que TorahAxe n'a pas (portrait, pays, biographie, Grande
// Frise, carte) n'est pas repris : les frises de TorahAxe n'en ont pas les données.
// `context` (facultatif) : { theme } la frise d'où vient l'événement, pour « Jouer sur… » (un lien d'un récit, « Vu aussi dans… »).
// Pendant une partie, ni « Jouer sur… » ni « Lire le récit » : ils feraient quitter la partie d'un toucher (même règle qu'HistoriAxe).
// `keepHistory` : un saut par « Vu aussi dans… » ; le bouton « Retour » rouvre la fiche quittée.
const EVENT_FICHE_LINKED_VISIBLE = 3;
let eventFicheHistory = [];
let eventFicheCurrent = null;
let eventFicheLinkIndex = null;
let eventFicheLinkThemes = null;

function eventFicheNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
}

// Les événements des quatre frises, au format de getAllEventsWithLocation d'HistoriAxe ; [] tant que les frises ne sont pas chargées.
function eventFicheEntries() {
    const out = [];
    (typeof FRISE_THEMES !== 'undefined' && FRISE_THEMES || []).forEach(theme => (theme.events || []).forEach(event => out.push({ event, theme, category: {} })));
    return out;
}

function eventFicheLinks() {
    const themes = typeof FRISE_THEMES !== 'undefined' ? FRISE_THEMES : null;
    if (!themes || typeof LinkedEvents === 'undefined') return null;
    if (eventFicheLinkThemes !== themes) {
        eventFicheLinkIndex = LinkedEvents.buildLinkIndex(eventFicheEntries());
        eventFicheLinkThemes = themes;
    }
    return eventFicheLinkIndex;
}

// La frise d'un événement : celle de la fiche, celle de la partie en cours, sinon la première qui l'a.
function eventFicheThemeOf(evt, context) {
    if (context && context.theme) return context.theme;
    if (typeof selectedYearTheme !== 'undefined' && selectedYearTheme && (selectedYearTheme.events || []).indexOf(evt) !== -1) return selectedYearTheme;
    const found = eventFicheEntries().find(e => e.event === evt) || eventFicheEntries().find(e => e.event.id === evt.id && e.event.titre === evt.titre);
    return found ? found.theme : null;
}

// La couleur de l'axe dans sa frise (même calcul que getAxisColor, mais pour la frise de l'événement, qui n'est pas toujours celle de la partie).
function eventFicheAxisColor(evt, theme) {
    if (!evt.axe) return null;
    if (!theme || typeof AXIS_PALETTE === 'undefined') return typeof getAxisColor === 'function' ? getAxisColor(evt.axe) : null;
    let axes = [...new Set((theme.events || []).map(e => e.axe).filter(Boolean))];
    if (theme.axeOrder) axes = theme.axeOrder.filter(a => axes.includes(a));
    const idx = axes.indexOf(evt.axe);
    return AXIS_PALETTE[idx >= 0 ? idx % AXIS_PALETTE.length : 0];
}

function eventFicheGameRunning() {
    const game = document.getElementById('screen-game');
    return !!game && !game.classList.contains('hidden');
}

function eventFicheVisibleScreen() {
    const screen = [...document.querySelectorAll('body > div[id^="screen-"]')].find(d => !d.classList.contains('hidden'));
    return screen ? screen.id : 'screen-main';
}

function openEventFiche(evt, context, keepHistory) {
    const box = document.getElementById('recit-fiche');
    const body = document.getElementById('recit-fiche-body');
    if (!evt || !box || !body) return;
    if (!keepHistory) eventFicheHistory = [];
    eventFicheCurrent = { evt, context: context || null };
    eventFicheRender();
    // « Vu aussi dans… » et « Jouer sur… » ont besoin des frises : chargées, la fiche se complète (si elle est toujours ouverte sur cet événement).
    if ((typeof FRISE_THEMES === 'undefined' || !FRISE_THEMES) && typeof friseThemesLoad === 'function') {
        friseThemesLoad().then(() => { if (eventFicheCurrent && eventFicheCurrent.evt === evt && !box.classList.contains('hidden')) eventFicheRender(); }).catch(() => {});
    }
    box.classList.remove('is-zoom');
    if (box.classList.contains('hidden')) {
        motionEnter(box);
        box.classList.remove('hidden');
    }
    const close = document.getElementById('recit-fiche-close');
    if (close) close.focus();
}

function eventFicheRender() {
    const body = document.getElementById('recit-fiche-body');
    const { evt, context } = eventFicheCurrent;
    const theme = eventFicheThemeOf(evt, context);
    const playing = eventFicheGameRunning();
    body.replaceChildren();

    if (eventFicheHistory.length) {
        const previous = eventFicheHistory[eventFicheHistory.length - 1];
        const back = eventFicheNode('button', 'modal-back-btn', '← ' + t('nav.back') + ' : ' + previous.evt.titre);
        back.type = 'button';
        back.onclick = () => { const p = eventFicheHistory.pop(); openEventFiche(p.evt, p.context, true); };
        body.appendChild(back);
    }

    const title = eventFicheNode('h3', 'recit-fiche-title', evt.titre || '');
    title.id = 'recit-fiche-title';
    body.appendChild(title);

    if (evt.axe) {
        const color = eventFicheAxisColor(evt, theme);
        const badge = eventFicheNode('span', 'entry-axe-badge', evt.axe);
        badge.dataset.axis = color ? color.name : 'blue';
        const row = eventFicheNode('div', 'event-fiche-axe');
        row.appendChild(badge);
        body.appendChild(row);
    }

    const duration = formatEventDuration(evt);
    const when = formatEventDate(evt);
    body.appendChild(eventFicheNode('p', 'modal-date event-fiche-date', duration ? when + ' (' + t('periodes.duration_label', { val: duration }) + ')' : when));

    if (evt.description) body.appendChild(eventFicheNode('p', 'recit-fiche-text event-fiche-desc', evt.description));

    eventFicheRenderLinked(body, evt);
    if (!playing) eventFicheRenderRecits(body, evt);

    if (theme && !playing && context && context.theme && typeof openFriseTheme === 'function') {
        const play = eventFicheNode('button', 'btn event-fiche-btn', t('modal.play_theme_btn_named', { theme: theme.nom }));
        play.type = 'button';
        const from = eventFicheVisibleScreen();
        play.onclick = () => { recitCloseFiche(); openFriseTheme(theme, from); };
        body.appendChild(play);
    }

    const wiki = typeof safeHttpUrl === 'function' ? safeHttpUrl(evt.wikipedia) : null;
    if (wiki && /^https:\/\/[a-z-]+\.wikipedia\.org\//.test(wiki)) {
        const a = eventFicheNode('a', 'modal-link', t('modal.wiki_link') + ' ›');
        a.href = wiki;
        a.target = '_blank';
        a.rel = 'noopener';
        body.appendChild(eventFicheNode('p', 'recit-fiche-text')).appendChild(a);
    }

    eventFicheRenderReport(body, evt, theme);
}

// « Vu aussi dans… » : le même fait dans une autre frise (même lien Wikipédia et même année). Les trois premiers, puis « +n de plus ».
function eventFicheRenderLinked(body, evt) {
    const index = eventFicheLinks();
    const links = index ? index.linksFor(evt) : [];
    if (!links.length) return;
    const row = eventFicheNode('div', 'modal-linked-row');
    row.appendChild(eventFicheNode('div', 'modal-linked-label', t('modal.linked_label')));
    const list = eventFicheNode('div', 'modal-linked-list');
    const add = (link) => {
        const btn = eventFicheNode('button', 'modal-linked-btn');
        btn.type = 'button';
        btn.setAttribute('aria-label', t('modal.linked_open', { theme: link.theme.nom }));
        btn.append(eventFicheNode('span', 'modal-linked-theme', link.theme.nom), eventFicheNode('span', 'modal-linked-title', link.event.titre));
        btn.onclick = () => {
            eventFicheHistory.push(eventFicheCurrent);
            openEventFiche(link.event, { theme: link.theme }, true);
        };
        list.appendChild(btn);
    };
    links.slice(0, EVENT_FICHE_LINKED_VISIBLE).forEach(add);
    const rest = links.slice(EVENT_FICHE_LINKED_VISIBLE);
    if (rest.length) {
        const more = eventFicheNode('button', 'modal-linked-more', t('modal.linked_more', { n: rest.length }));
        more.type = 'button';
        more.onclick = () => { more.remove(); rest.forEach(add); };
        list.appendChild(more);
    }
    row.appendChild(list);
    body.appendChild(row);
}

// « Lire le récit » : un bouton par récit qui raconte ce fait (sous l'un de ses identifiants, toutes frises confondues), sauf le récit
// qu'on est en train de lire.
function eventFicheRenderRecits(body, evt) {
    if (!evt.id || typeof recitsLoadCatalog !== 'function' || typeof RecitsCore === 'undefined') return;
    const row = eventFicheNode('div', 'event-fiche-recits');
    body.appendChild(row);
    const current = eventFicheCurrent;
    recitsLoadCatalog().then(list => {
        if (eventFicheCurrent !== current) return;
        const index = eventFicheLinks();
        const ids = index ? index.idsFor(evt) : [evt.id];
        const readerOpen = !document.getElementById('screen-recit').classList.contains('hidden');
        const recits = RecitsCore.forEvent(list, ids).filter(r => !(readerOpen && recitCurrent && recitCurrent.id === r.id));
        recits.forEach(r => {
            const btn = eventFicheNode('button', 'btn btn-secondary event-fiche-btn', '📖 ' + (recits.length > 1 ? t('recits.read_named', { titre: r.titre }) : t('recits.read')));
            btn.type = 'button';
            btn.onclick = () => {
                const from = readerOpen ? 'screen-recits' : eventFicheVisibleScreen();
                recitCloseFiche();
                openRecit(r.id, from);
            };
            row.appendChild(btn);
        });
    }).catch(() => {});
}

// « Signaler une erreur » : un courriel prérempli (frise, événement, date, identifiant, page) ; si rien ne s'ouvre, Gmail ou l'adresse à copier.
function eventFicheRenderReport(body, evt, theme) {
    if (typeof ReportError === 'undefined') return;
    const msg = ReportError.compose({
        titre: evt.titre,
        theme: theme ? theme.nom : '',
        date: formatEventDate(evt),
        id: evt.id,
        page: typeof location !== 'undefined' ? location.origin + location.pathname : '',
    }, {
        subject: t('modal.report_subject'), theme: t('modal.report_theme'), event: t('modal.report_event'),
        date: t('modal.report_date'), id: t('modal.report_id'), page: t('modal.report_page'),
        question: t('modal.report_question'), source: t('modal.report_source'),
    });
    const row = eventFicheNode('div', 'modal-report-row');
    const link = eventFicheNode('a', 'modal-report-link', t('modal.report_link'));
    link.href = ReportError.mailtoUrl(msg);
    const hint = eventFicheNode('span', 'modal-report-hint hidden');
    hint.appendChild(eventFicheNode('span', null, t('modal.report_nothing') + ' '));
    const gmail = eventFicheNode('a', null, 'Gmail');
    gmail.href = ReportError.gmailUrl(msg);
    gmail.target = '_blank';
    gmail.rel = 'noopener';
    const copy = eventFicheNode('button', null, t('modal.report_copy'));
    copy.type = 'button';
    copy.onclick = () => {
        const done = () => showToast(t('modal.report_copied'));
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ReportError.address()).then(done, () => {});
        else done();
    };
    const opts = eventFicheNode('span', 'event-fiche-nowrap');
    opts.append(gmail, document.createTextNode(' · '), copy);
    hint.appendChild(opts);
    link.onclick = () => { hint.classList.remove('hidden'); };
    row.append(link, hint);
    body.appendChild(row);
}

// Repris de js/app/session-end.js (utilisé par les récits pour signaler un lien ou un quiz de fin
// indisponible : TorahAxe n'a pas la base d'événements d'HistoriAxe à laquelle ces liens renvoient).
let toastTimeout = null;
function showToast(message, duration = 2800) {
    const toast = document.getElementById('app-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden', 'toast-hide');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }, duration);
}

// Mémorisation des « points faibles » (js/storage.js: srsRecord) : TorahAxe n'a pas l'écran de
// révision qui l'exploite (js/app/selection-revision.js), donc rien à enregistrer.
function srsRecord() { }

// Trophées (js/app/rewards.js) : TorahAxe n'en a pas.
function checkBadgeProgressOnAction() { }

function shuffleArray(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

// --- Suivi de session minimal (js/app/session-end.js n'est pas repris : le partage Wordle et les
// anecdotes de fin de partie ne concernent pas TorahAxe) ---
let sessionHistory = [];
function resetSessionHistory() { sessionHistory = []; }
function recordSessionStep(event, isCorrect, isPartial = false) {
    if (!event) return;
    sessionHistory.push({ event, isCorrect: !!isCorrect, isPartial: !!isPartial });
}
