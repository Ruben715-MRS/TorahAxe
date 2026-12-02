// === ZOOM DE L'APPLICATION ===
// Le zoom au pincement et le double-tap sont désactivés partout, sauf sur les cartes
// (planisphère des tombeaux, carte biblique), où le pincement sert à zoomer dans la carte.
// iOS Safari ignore « user-scalable=no » : on bloque donc les gestes ici.
(function () {
    'use strict';
    var MAP_SELECTOR = '.tool-countries-map, .maplibregl-map, .maplibregl-canvas-container';

    function inMap(target) {
        return !!(target && target.closest && target.closest(MAP_SELECTOR));
    }

    // Deux doigts ou plus, hors carte : on annule le zoom.
    document.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches.length > 1 && !inMap(e.target)) e.preventDefault();
    }, { passive: false });

    // Safari iOS : gestes natifs de pincement.
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (name) {
        document.addEventListener(name, function (e) {
            if (!inMap(e.target)) e.preventDefault();
        }, { passive: false });
    });
})();
