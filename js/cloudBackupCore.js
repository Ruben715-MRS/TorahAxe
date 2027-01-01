// Sauvegardes automatiques (iCloud sur iPhone et iPad, sauvegarde Google sur Android), sans compte dans l'application : ce qui part, et quand on a le droit d'écrire. Pur : testé dans tests/cloudBackupCore.test.js.
// La valeur rangée dans iCloud est { date, code } ; `code` est le code de transfert habituel (js/app/transfer.js). Sur l'appareil, on garde { on, seen, pending } : `seen` est la date de la dernière
// sauvegarde que cet appareil a écrite ou reprise, `pending` celle d'une écriture lancée (notée avant d'écrire : iOS peut fermer l'application avant la suite). Une autre date dans iCloud vient d'un autre appareil : on ne l'écrase jamais sans que la personne le demande.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.CloudBackupCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    var STATE_KEY = 'torahaxe_icloud_v1';
    var MAX_CHARS = 900000;      // le magasin clé-valeur d'iCloud accepte 1 Mo
    // Ce que les sauvegardes automatiques gardent (iCloud et Android). Toute nouvelle clé du stockage doit être rangée ici ou dans EXCLUDED : un test le vérifie.
    // Le fichier « Sauvegarder » et le code de transfert, eux, contiennent tout.
    var SAVED = [
        // Profil
        'torahaxe_gender_v1', 'torahaxe_welcome_v1', 'torahaxe_domicile_v1', 'torahaxe_domicile_asked_v1', 'torahaxe_jerusalem_v1', 'torahaxe_rite_v1', 'benediction-rite', 'hcalIsrael',
        // Apparence et affichage
        'torahaxeAppearance', 'torahaxeAppSettings', 'torahaxe_lang', 'torahaxe_evening_name_v1', 'torahaxe_hour_format_v1', 'torahaxe_units_v1', 'torahaxe_widget_theme_v1', 'torahaxe_home_countdown_v1', 'torahaxe_home_hilloulot_v1', 'torahaxe_home_shabbat_prep_v1', 'torahaxe_shabbat_prep_v1', 'torahaxe_streak_hidden_v1', 'torahaxe_rashi_font_v1', 'torahaxe_cursive_font_v1', 'torahaxe_torah_reader_font_v2', 'torahaxe_torah_reader_vowel_mode', 'torahaxe_torah_reader_taamim', 'readerTextLevel', 'michnaPrefs', 'talmudPrefs', 'choulhanPrefs', 'siddurPrefs', 'tanakhFlow', 'tanakhSummary', 'torahaxe_rashiscript_v1', 'torahaxe_tanakh_rashiscript_v1', 'sefarimFr', 'sefarimNotes', 'torahaxe_readings_lang', 'commandmentsLang', 'measuresHebrew', 'genealogyDir', 'genealogyLang', 'genealogyView', 'transmissionLang', 'transmissionLegend', 'transmissionScope', 'kevarimBorders', 'kevarimSort', 'kevarimLabelLang', 'kotelPrefs', 'loulavFacing', 'souccaCheck', 'tehilimView', 'hanoukaView', 'autoScrollSpeed', 'autoScrollMinutes', 'tefilinMirror', 'torahaxe_tefilin_v1', 'mezouzaOpening', 'torahaxe_ics_v1',
        // Raccourcis
        'torahaxe_shortcuts_v1', 'siddurPins', 'siddurLast',
        // Lieu, horaires et rappels
        'zmanimPlace', 'zmanimPlaceGps', 'zmanimAutoPos', 'zmanimFollow', 'zmanimFavs', 'zmanimOpts', 'zmanimReminders', 'zmanimHebrew', 'zmanimExplain', 'torahaxe_quote_reminder_v1', 'torahaxe_wake_alarm_v1',
        // Plans, études et siyoumim
        'torahaxe_plans_v1', 'torahaxe_tehilim_plan_v1', 'torahaxe_tehilim_resume_v1', 'torahaxe_haklali_v1', 'torahaxe_cycles_order_v1', 'torahaxe_siyoumim_v1', 'torahaxe_siyoum_name_v1', 'torahaxe_siyoum_phonetics_v1', 'torahaxe_study_v1', 'torahaxe_last_study', 'torahaxe_study_by_tool', 'torahaxe_chemirat_v1', 'torahaxe_pessah_v1', 'torahaxe_pourim_v1', 'torahaxe_toubichvat_v1', 'torahaxe_barmitsva_v1', 'torahaxe_recits_v1', 'torahaxe_recits_prefs_v1',
        // Textes gardés
        'torahaxe_saved_texts', 'torahaxe_halakha_kept_v1', 'torahaxe_bookmarks', 'torahaxe_quote_favorites', 'torahaxe_torah_reader_annotations', 'torahaxe_torah_reader_position',
        // Dates personnelles
        'torahaxe_dates_v1', 'torahaxe_deuil_v1', 'torahaxe_hil_fav_v1',
        // Pureté familiale et carnet du maasser
        'torahaxe_nidda_v1', 'torahaxe_nidda_v2', 'maasserLedger',
        // Progression, révisions et jeux
        'torahaxe_progress_v1', 'torahaxe_path_v1', 'torahaxe_first_daf_v1', 'torahaxe_daily_v1', 'torahaxe_best_v1', 'torahaxe_wheel_v1', 'torahaxe_snakegame_prefs_v1', 'torahaxe_basketgame_prefs_v1', 'torahaxe_wallgame_prefs_v1', 'torahaxe_scribegame_prefs_v1', 'torahaxe_arkgame_prefs_v1', 'torahaxe_exodusgame_prefs_v1', 'torahaxe_kippurgame_prefs_v1', 'torahaxe_herogame_prefs_v1', 'torahaxe_seagame_prefs_v1', 'torahaxe_sinaigame_prefs_v1', 'torahaxe_games_audience_v1', 'torahaxe_multi_v1', 'torahaxe_lexicon_v1', 'torahaxe_gemara_v1', 'torahaxe_letters_v1', 'torahaxe_authgame_prefs_v1', 'torahaxe_blessgame_prefs_v1', 'torahaxe_gemgame_prefs_v1', 'torahaxe_gimgame_prefs_v1', 'torahaxe_letgame_prefs_v1', 'torahaxe_lexgame_prefs_v1', 'torahaxe_mapgame_prefs_v1', 'torahaxe_metgame_prefs_v1', 'torahaxe_nakhgame_prefs_v1', 'torahaxe_ordergame_prefs_v1', 'torahaxe_pquiz_prefs_v1', 'torahaxe_purgame_prefs_v1', 'torahaxe_rootgame_prefs_v1', 'torahaxe_scrgame_prefs_v1', 'torahaxe_trgame_prefs_v1', 'torahaxe_versegame_prefs_v1', 'torahaxe_whogame_prefs_v1'
    ];
    var SAVED_PATTERNS = [/^cmd_.+_know_\d+$/];   // les mitsvot cochées « je sais »
    // Restent sur l'appareil : les livres téléchargés, la simulation, les bulles d'aide déjà vues, l'état de ces sauvegardes.
    var EXCLUDED = ['torahaxe_dedications_v1', 'torahaxe_pack_hashes_v1', 'torahaxe_pack_dismissed_v1', 'torahaxe_sim_v1', 'torahaxe.update.dismissed', 'torahaxe_saved_hint',
        'torahaxe_shortcuts_hint_v1', 'transmissionHintSeen', 'zmanimNotifAsked', 'siddurOffline', 'torahaxe_mirror_v1', STATE_KEY, 'torahaxe_android_backup_v1'];

    function isSaved(k) { return SAVED.indexOf(k) >= 0 || SAVED_PATTERNS.some(function (p) { return p.test(k); }); }
    function filter(entries) {
        var out = {};
        Object.keys(entries || {}).forEach(function (k) { if (isSaved(k)) out[k] = entries[k]; });
        return out;
    }
    // Android : l'appareil est-il neuf (réinstallation) ? Aucun profil ni aucune donnée n'y est encore.
    function isFresh(entries) {
        return ['torahaxe_welcome_v1', 'torahaxe_domicile_v1', 'torahaxe_rite_v1', 'torahaxe_progress_v1', 'torahaxe_dates_v1'].every(function (k) { return !(entries || {})[k]; });
    }
    // Le texte lu dans iCloud : { date, code } ou null.
    function parse(value) {
        try {
            var v = JSON.parse(value);
            return v && typeof v.date === 'string' && typeof v.code === 'string' ? { date: v.date, code: v.code } : null;
        } catch (e) { return null; }
    }
    function state(raw) {
        var text = function (x) { return typeof x === 'string' ? x : ''; };
        try { var v = JSON.parse(raw) || {}; return { on: v.on === true, seen: text(v.seen), pending: text(v.pending) }; } catch (e) { return { on: false, seen: '', pending: '' }; }
    }
    // La sauvegarde d'iCloud vient-elle d'ailleurs (autre appareil, réinstallation) ?
    function foreign(remote, st) { return !!remote && remote.date !== st.seen && remote.date !== st.pending; }
    // Peut-on écrire ? 'off' | 'conflict' (la sauvegarde d'iCloud vient d'ailleurs) | 'write'.
    function decide(remote, st) {
        if (!st.on) return 'off';
        return foreign(remote, st) ? 'conflict' : 'write';
    }
    return { STATE_KEY: STATE_KEY, MAX_CHARS: MAX_CHARS, SAVED: SAVED, EXCLUDED: EXCLUDED, isSaved: isSaved, filter: filter, isFresh: isFresh, parse: parse, state: state, foreign: foreign, decide: decide };
}));
