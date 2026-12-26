// Balayage du doigt de la gauche vers la droite = bouton « Retour » de l'écran affiché (le bouton reste en place).
// On ne fait que déclencher le clic du `.back-btn` visible : chaque écran garde sa propre logique de retour
// (toolBack, sefBack, closeSettings…). Ignoré sur les cartes, les champs, les curseurs et les zones qui défilent
// horizontalement, et tant qu'une fenêtre (fiche, menu) est ouverte par-dessus.
(function () {
    'use strict';
    var MIN_DX = 80;          // distance horizontale minimale (px)
    var MAX_RATIO = 0.6;      // |dy| / |dx| maximal : le geste doit être surtout horizontal
    var MAX_MS = 700;
    var IGNORE = '.tool-countries-map, .maplibregl-map, input, textarea, select, [contenteditable], [role="slider"], .no-swipe-back';
    var start = null;

    function scrollsHorizontally(el) {
        for (; el && el !== document.body; el = el.parentElement) {
            if (el.scrollWidth > el.clientWidth + 4) {
                var ox = getComputedStyle(el).overflowX;
                if (ox === 'auto' || ox === 'scroll') return true;
            }
        }
        return false;
    }

    function visibleBackButton() {
        var settings = document.getElementById('modal-settings');
        var root = settings && !settings.classList.contains('hidden') ? settings : null;
        if (!root) {
            var divs = document.querySelectorAll('body > div:not(.hidden)');
            for (var i = 0; i < divs.length; i++) {
                if (divs[i].querySelector(':scope > header .back-btn, :scope .back-btn')) { root = divs[i]; break; }
            }
        }
        return root ? root.querySelector('.back-btn') : null;
    }

    // Une fenêtre est « ouverte » seulement si elle est réellement affichée (certains [role="dialog"] sont dans un écran masqué).
    function overlayOpen() {
        var list = document.querySelectorAll('.reader-sheet, .modal-overlay, .torah-picker, .talmud-lookup, [role="dialog"]');
        for (var i = 0; i < list.length; i++) {
            var el = list[i];
            if (el.hidden || el.classList.contains('hidden')) continue;
            // Les Réglages ne se bloquent pas eux-mêmes : ni leur fond, ni leur panneau (role="dialog", posé par a11y.js).
            if (el.id === 'modal-settings' || el.matches('#modal-settings > .modal-content')) continue;
            if (el.getClientRects().length > 0) return true;
        }
        return false;
    }

    document.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1 || e.target.closest(IGNORE) || scrollsHorizontally(e.target)) { start = null; return; }
        var t = e.touches[0];
        start = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
        if (!start) return;
        var s = start; start = null;
        var t = e.changedTouches[0];
        var dx = t.clientX - s.x, dy = t.clientY - s.y;
        if (dx < MIN_DX || Math.abs(dy) > Math.abs(dx) * MAX_RATIO || Date.now() - s.t > MAX_MS) return;
        if (overlayOpen()) return;
        var btn = visibleBackButton();
        if (btn) btn.click();
    }, { passive: true });

    document.addEventListener('touchcancel', function () { start = null; }, { passive: true });
})();
