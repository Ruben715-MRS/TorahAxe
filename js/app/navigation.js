// Aides génériques d'ouverture/fermeture de modale, partagées par tous les écrans de TorahAxe.
function openModal(id) {
    const m = document.getElementById(id);
    if (typeof motionEnter === 'function') motionEnter(m);
    m.classList.remove('hidden');
}

function closeModal(id) {
    const m = document.getElementById(id);
    if (!m || m.classList.contains('hidden')) return;
    if (typeof motionLeave === 'function') motionLeave(m, () => m.classList.add('hidden'));
    else m.classList.add('hidden');
}

// Le chemin parcouru : les écrans quittés « en avant », du plus ancien au plus récent, sans celui qu'on voit (navCurrent).
// Chaque écran ne retient qu'UN écran de retour (toolReturns, xxxReturn). Quand on y repasse par un lien (Michna → Talmud → Michna), cette case est
// écrasée et les deux écrans se renvoyaient l'un à l'autre sans fin. Le chemin, lui, raccourcit à chaque « Retour » : on finit toujours par sortir.
const NAV_TRAIL_MAX = 60;
let navTrail = [];
let navCurrent = 'screen-main';

// L'écran où « Retour » mène vraiment. `wanted`, l'écran demandé, est suivi s'il est sur le chemin (ou si c'est l'accueil) ; sinon il est périmé, et l'on
// revient à l'écran d'où l'on vient réellement.
function navBackTarget(wanted) {
    if (wanted === 'screen-main') { navTrail = []; return wanted; }
    let at = wanted === navCurrent ? -1 : navTrail.lastIndexOf(wanted);
    if (at < 0) at = navTrail.length - 1;
    while (at >= 0 && navTrail[at] === navCurrent) at--;
    const target = at >= 0 ? navTrail[at] : 'screen-main';
    navTrail = navTrail.slice(0, Math.max(0, at));
    return target;
}

// On quitte l'écran affiché pour `screenId` : il s'ajoute au chemin (sauf si l'on reste sur le même écran).
function navForward(screenId) {
    if (screenId === 'screen-main') { navTrail = []; return; }
    if (screenId === navCurrent) return;
    navTrail.push(navCurrent);
    if (navTrail.length > NAV_TRAIL_MAX) navTrail.shift();
}

// Bascule entre les écrans plein écran (body > div), avec un glissement
// (screen-slide-forward/back, voir css/style.css). Version réduite de js/app/navigation.js
// d'HistoriAxe : TorahAxe n'a ni Atelier, ni Chemin, ni onboarding à coordonner au passage d'écran.
// Renvoie l'écran réellement affiché : au retour, il peut différer de celui demandé (navBackTarget).
function showScreen(screenId, direction) {
    // Un écran inconnu (un retour mal renseigné) ramène à l'accueil plutôt que de tout masquer et laisser une page vide.
    let target = document.getElementById(screenId);
    if (!target) { screenId = 'screen-main'; target = document.getElementById(screenId); }
    // Sans direction (le jeu de frise et son écran de fin) : un écran déjà sur le chemin est un retour, un nouvel écran une avancée.
    if (direction === 'back' || (!direction && navTrail.indexOf(screenId) >= 0)) {
        screenId = navBackTarget(screenId);
        target = document.getElementById(screenId);
    } else navForward(screenId);
    navCurrent = screenId;
    if (screenId !== 'screen-loulav' && typeof loulavStop === 'function') loulavStop();
    if (screenId !== 'screen-tool-kotel' && typeof kotelStopSensor === 'function') {
        const compass = document.getElementById('screen-tool-kotel');
        if (compass && !compass.classList.contains('hidden')) kotelStopSensor();
    }
    // La caméra du miroir des téfilines (js/app/tefilin.js) ne tourne que sur son écran.
    if (screenId !== 'screen-tool-tefilin' && typeof tfStopCamera === 'function') tfStopCamera();
    // La recherche globale (js/app/global-search.js) se ferme vraiment : simplement masquée (un widget ou une notification touchés pendant qu'elle était
    // ouverte), elle restait « ouverte » pour son code et la loupe ne répondait plus.
    if (typeof gsEl !== 'undefined' && gsEl && typeof closeGlobalSearch === 'function') closeGlobalSearch();
    document.querySelectorAll('body > div').forEach(div => {
        // Les Réglages et la barre « Simulation activée » (js/app/simulation.js) ne sont pas des écrans : ils restent là. Les fenêtres posées
        // par-dessus l'app (fiche d'accueil, « Nouvelle mise à jour ») non plus : masquées, elles ne se seraient plus jamais montrées.
        if (div.id !== 'modal-settings' && div.id !== 'sim-bar' && div.id !== 'sim-sheet' && !div.classList.contains('first-profile-overlay')) div.classList.add('hidden');
    });
    // Sages et Hassidout partagent le même code (js/app/transmission.js) : en revenant sur l'un par « Retour », il reprend ses propres éléments.
    if (typeof trUseScreen === 'function') trUseScreen(screenId);
    target.classList.remove('hidden');
    if (screenId === 'screen-main' && typeof homeRefresh === 'function') homeRefresh();
    target.classList.remove('screen-slide-forward', 'screen-slide-back');
    if (direction === 'forward' || direction === 'back') {
        void target.offsetWidth; // force le reflow pour rejouer l'animation
        target.classList.add(direction === 'forward' ? 'screen-slide-forward' : 'screen-slide-back');
    }
    if (typeof scrollTopRefresh === 'function') scrollTopRefresh();     // « Haut de l'écran » : masqué sur l'écran qu'on vient d'ouvrir (js/app/scroll-top.js)
    return screenId;
}

// Retour d'un jeu vers l'écran d'où on l'a ouvert (l'accueil, ou l'outil dictionnaire dont il est issu).
function gamesBackTo(screenId) {
    showScreen(screenId, 'back');
}
