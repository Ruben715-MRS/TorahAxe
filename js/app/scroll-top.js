// =========================================================================
// === « HAUT DE L'ÉCRAN » : un bouton flottant pour remonter une longue liste ===
// =========================================================================
// Repris du Chemin d'HistoriAxe (path-top) et généralisé : un seul bouton, posé au bas de l'app, qui apparaît dès qu'on a fait défiler
// l'écran visible assez loin (plus d'un écran et demi) et qui y ramène d'un geste. Il concerne les écrans à liste longue (`.list-screen`) :
// Bénédictions, Commandements, Glossaire, Lexique, Korbanot, etc.
// Il laisse de côté les écrans qui ont déjà leur propre mécanisme ou leurs propres boutons flottants (lecteurs de texte, Siddour, Kotel,
// graphes et frise, jeux) : voir SCROLL_TOP_SKIP. Le décompte du défilement se fait sur l'écran visible, seul à défiler (body > div.list-screen).

const SCROLL_TOP_SHOW_AFTER = 1.5;       // en hauteurs d'écran : en deçà, la liste se remonte d'un geste, le bouton resterait du bruit
const SCROLL_TOP_SKIP = '.reader-screen, .gen-screen, .torah-reader, .recit-screen, #screen-tool-siddur, #screen-tool-kotel';
let scrollTopButton = null;

function scrollTopScreen() {
    const screen = document.querySelector('body > .list-screen:not(.hidden)');
    return screen && !screen.matches(SCROLL_TOP_SKIP) ? screen : null;
}

function scrollTopRefresh() {
    if (!scrollTopButton) return;
    const screen = scrollTopScreen();
    const show = !!screen && screen.scrollTop >= screen.clientHeight * SCROLL_TOP_SHOW_AFTER;
    // Le libellé se pose à l'affichage : les textes de l'app peuvent se charger après la création du bouton.
    if (show && typeof t === 'function') scrollTopButton.lastChild.textContent = t('tools.scroll_top');
    scrollTopButton.classList.toggle('hidden', !show);
}

function scrollTopGo() {
    const screen = scrollTopScreen();
    if (!screen) return;
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches;
    screen.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
}

function scrollTopInit() {
    if (scrollTopButton || typeof document === 'undefined') return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'scroll-top';
    button.className = 'scroll-top-btn hidden';
    const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"></path></svg>';
    button.innerHTML = icon + '<span></span>';
    button.lastChild.textContent = t('nav.scroll_top');
    button.onclick = scrollTopGo;
    document.body.appendChild(button);
    scrollTopButton = button;
    // Le défilement ne remonte pas dans l'arbre (pas de bulle) : on l'écoute à la capture, pour tous les écrans d'un coup.
    document.addEventListener('scroll', e => { if (e.target && e.target.classList && e.target.classList.contains('list-screen')) scrollTopRefresh(); }, { capture: true, passive: true });
    window.addEventListener('resize', scrollTopRefresh);
    scrollTopRefresh();
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scrollTopInit);
    else scrollTopInit();
}
