// Sauvegarde automatique dans iCloud (iPhone et iPad), sans compte dans l'application : ce qui part, et quand on a le droit d'écrire. Pur : testé dans tests/cloudBackupCore.test.js.
// La valeur rangée dans iCloud est { date, code } ; `code` est le code de transfert habituel (js/app/transfer.js). Sur l'appareil, on garde { on, seen } : `seen` est la date de la dernière
// sauvegarde que cet appareil a écrite ou reprise. Une autre date dans iCloud vient d'un autre appareil : on ne l'écrase jamais sans que la personne le demande.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.CloudBackupCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    var STATE_KEY = 'torahaxe_icloud_v1';
    var MAX_CHARS = 900000;      // le magasin clé-valeur d'iCloud accepte 1 Mo
    // Ne partent pas : la pureté familiale (dates intimes), et ce qui ne vaut que pour cet appareil (livres téléchargés, simulation, l'état de cette sauvegarde).
    var EXCLUDED = ['torahaxe_nidda_v1', 'torahaxe_nidda_v2', 'torahaxe_pack_hashes_v1', 'torahaxe_pack_dismissed_v1', 'torahaxe_sim_v1', STATE_KEY];

    function filter(entries) {
        var out = {};
        Object.keys(entries || {}).forEach(function (k) { if (EXCLUDED.indexOf(k) < 0) out[k] = entries[k]; });
        return out;
    }
    // Le texte lu dans iCloud : { date, code } ou null.
    function parse(value) {
        try {
            var v = JSON.parse(value);
            return v && typeof v.date === 'string' && typeof v.code === 'string' ? { date: v.date, code: v.code } : null;
        } catch (e) { return null; }
    }
    function state(raw) {
        try { var v = JSON.parse(raw) || {}; return { on: v.on === true, seen: typeof v.seen === 'string' ? v.seen : '' }; } catch (e) { return { on: false, seen: '' }; }
    }
    // Peut-on écrire ? 'off' | 'conflict' (la sauvegarde d'iCloud vient d'ailleurs) | 'write'.
    function decide(remote, st) {
        if (!st.on) return 'off';
        return remote && remote.date !== st.seen ? 'conflict' : 'write';
    }
    return { STATE_KEY: STATE_KEY, MAX_CHARS: MAX_CHARS, EXCLUDED: EXCLUDED, filter: filter, parse: parse, state: state, decide: decide };
}));
