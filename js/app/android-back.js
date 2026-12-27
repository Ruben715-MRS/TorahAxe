// Le bouton (ou geste) « Retour » d'Android. Sans écouteur, le plugin App de Capacitor avale l'appui : il ne fait que reculer dans
// l'historique de la WebView, que TorahAxe (une seule page) n'a pas. Dans l'ordre : fermer la fenêtre ouverte, sinon le « Retour » de l'écran
// affiché, sinon revenir à l'onglet « Aujourd'hui », sinon mettre l'application en arrière-plan.
(function () {
    'use strict';
    var cap = window.Capacitor;
    if (!cap || !cap.getPlatform || cap.getPlatform() !== 'android') return;
    var App = cap.Plugins && cap.Plugins.App;
    if (!App || !App.addListener) return;

    // La barre de navigation (trois boutons) est transparente : sans fond, le texte défile sous les boutons et les rend illisibles (css/style.css).
    document.documentElement.classList.add('is-android');

    var OVERLAYS = '.reader-sheet, .modal-overlay, .torah-picker, .talmud-lookup, .talmud-xwrap.is-full, .recit-fiche, .path-sheet, [role="dialog"], [role="menu"]';
    var CLOSERS = '.reader-sheet-done, .reader-sheet-backdrop, [class*="close"]';
    var BACK = '.back-btn, .quit-btn, .mg-quit, [onclick="recitBack()"], [onclick="friseEndHome()"]';

    function shown(el) {
        return !el.hidden && !el.classList.contains('hidden') && !el.classList.contains('is-leaving') &&
            el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    }

    // La fenêtre du dessus : la dernière affichée dans la page. Les Réglages ne comptent pas, ils ont leur propre bouton « Retour ».
    function topOverlay() {
        var list = document.querySelectorAll(OVERLAYS);
        for (var i = list.length - 1; i >= 0; i--) {
            var settingsFrame = list[i].id === 'modal-settings' || (list[i].parentElement && list[i].parentElement.id === 'modal-settings');
            if (!settingsFrame && shown(list[i])) return list[i];
        }
        return null;
    }

    // Chaque fenêtre se ferme déjà avec la touche Échap ; à défaut, on touche sa croix.
    function closeOverlay(el) {
        var target = el.contains(document.activeElement) ? document.activeElement : el;
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        setTimeout(function () {
            if (!shown(el)) return;
            var closer = Array.prototype.find.call(el.querySelectorAll(CLOSERS), shown);
            if (closer) closer.click();
            else App.minimizeApp();
        }, 350);
    }

    function backButton() {
        var settings = document.getElementById('modal-settings');
        var roots = settings && shown(settings) ? [settings] : document.querySelectorAll('body > div:not(.hidden)');
        for (var i = 0; i < roots.length; i++) {
            var found = Array.prototype.find.call(roots[i].querySelectorAll(BACK), shown);
            if (found) return found;
        }
        return null;
    }

    App.addListener('backButton', function () {
        var overlay = topOverlay();
        if (overlay) { closeOverlay(overlay); return; }
        var btn = backButton();
        if (btn) { btn.click(); return; }
        if (typeof homeTab !== 'undefined' && homeTab !== 'today' && typeof homeSelectTab === 'function') { homeSelectTab('today'); return; }
        App.minimizeApp();
    });
})();
