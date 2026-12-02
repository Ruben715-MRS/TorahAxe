// Présentation du temps restant : les fenêtres elles-mêmes viennent des calculs
// existants de WidgetDataCore.tefilotOf, communs avec le widget Fin de la téfila.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PrayerCountdownCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var WARNING_MS = 30 * 60 * 1000;

    function select(windows, now) {
        if (!Number.isFinite(now)) return null;
        var sorted = windows.filter(function (w) {
            return Number.isFinite(w.start) && Number.isFinite(w.end) && w.end > w.start;
        }).slice().sort(function (a, b) { return a.start - b.start; });
        for (var i = 0; i < sorted.length; i++) {
            var w = sorted[i];
            if (now < w.start) return { phase: 'upcoming', prayer: w, target: w.start, at: now };
            if (now < w.end) return { phase: 'active', prayer: w, target: w.end, at: now };
            if (w.late && Number.isFinite(w.late.end) && now < w.late.end) {
                return { phase: 'late', prayer: w, target: w.late.end, at: now };
            }
        }
        return null;
    }

    function duration(ms) {
        var seconds = Number.isFinite(ms) ? Math.max(0, Math.ceil(ms / 1000)) : 0;
        var h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
        function pad(n) { return String(n).padStart(2, '0'); }
        if (h > 0) return h + ':' + pad(m) + ':' + pad(s);
        if (m > 0) return m + ':' + pad(s);
        return s + ' s';
    }

    // Le rouge signale une fin proche (30 dernières minutes), jamais le début
    // d'une prière. Un délai d'après-coup reste signalé même loin de sa limite.
    function urgency(state, now) {
        if (!state || state.phase === 'upcoming') return 0;
        if (state.phase === 'late') return 1;
        return Math.max(0, Math.min(1, 1 - (state.target - now) / WARNING_MS));
    }

    return { select: select, duration: duration, urgency: urgency, WARNING_MS: WARNING_MS };
}));
