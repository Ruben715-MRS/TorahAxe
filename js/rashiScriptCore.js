// =========================================================================
// === ÉCRITURE RACHI DES COMMENTAIRES : LE RÉGLAGE ET SES RÈGLES (pur, sans DOM, testé) ===
// =========================================================================
// Dans les éditions imprimées (Houmach avec Rachi, Talmud, Michna), les commentaires classiques sont imprimés en écriture Rachi, le texte en lettres carrées. Un seul réglage, partagé par les
// trois lecteurs (Tanakh, Michna, Talmud), à trois niveaux : « off » (lettres carrées, par défaut), « rashi » (le commentaire de Rachi seul) et « all » (tous les commentaires). Le Michna
// n'a pas de commentaire de Rachi : « rashi » n'y change rien (le réglage le dit). Le choix de la police (imprimée par défaut, ou Noto Rashi Hebrew, libre) est un second réglage, pour le Rachi
// partout, y compris dans le cours « Lire l'hébreu ». L'écran (js/app/rashi-script.js) lit et écrit le stockage ; ici, seulement les règles.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.RashiScriptCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var SCOPES = ['off', 'rashi', 'all'];
    var FONTS = ['imprime', 'noto'];
    var RASHI_ID = 'rashi';   // l'identifiant du commentaire de Rachi dans les registres du Tanakh et du Talmud

    function normalizeScope(value) { return SCOPES.indexOf(value) >= 0 ? value : 'off'; }
    function normalizeFont(value) { return FONTS.indexOf(value) >= 0 ? value : 'imprime'; }

    // Le réglage enregistré. `stored` : la valeur du réglage partagé ; `legacy` : l'ancienne case du lecteur du Tanakh (« 1 » : Rachi en écriture Rachi), reprise une fois si rien n'est enregistré.
    function resolveScope(stored, legacy) {
        if (SCOPES.indexOf(stored) >= 0) return stored;
        return legacy === '1' ? 'rashi' : 'off';
    }

    // Le commentaire de cet exégète s'affiche-t-il en écriture Rachi ?
    function applies(scope, commentatorId) {
        var s = normalizeScope(scope);
        return s === 'all' || (s === 'rashi' && commentatorId === RASHI_ID);
    }

    // Le réglage change-t-il quelque chose dans cet écran ? (`hasRashi` : Rachi commente ce que l'on lit ; `commentators` : les exégètes de l'écran) : « Rachi seul » ne change rien
    // dans la Michna.
    function hasEffect(scope, commentators) {
        return (commentators || []).some(function (id) { return applies(scope, id); });
    }

    return { SCOPES: SCOPES, FONTS: FONTS, RASHI_ID: RASHI_ID, normalizeScope: normalizeScope, normalizeFont: normalizeFont, resolveScope: resolveScope, applies: applies, hasEffect: hasEffect };
}));
