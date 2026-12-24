// =========================================================================
// === TORAHAXE — CATALOGUE DES JEUX : LA LISTE UNIQUE (pur, sans DOM, testé) ===
// =========================================================================
// Un jeu = une ligne de GAMES. Le catalogue nourrit :
//  - l'accueil (onglet « Jouer ») : js/app/home.js en tire les entrées (mot hébreu, nom, description, mots de recherche) et les sections ;
//  - la progression : js/progressCore.js en tire le domaine de chaque jeu (hébreu, Tanakh, sages…), donc les points d'expérience, les niveaux et les badges ;
//  - l'écran (facultatif) : le champ `screen` décrit l'écran du jeu, que js/app/game-screen.js construit au démarrage (plus de HTML à écrire à la main).
// Pour ajouter un jeu : une ligne ici, son exemple dans EXAMPLES (plus bas), ses chaînes dans ui/fr.json (clé = l'identifiant du jeu), sa fonction d'ouverture (`open`) et son écran. tests/gamesCatalog.test.js
// vérifie que tout est branché (fonction d'ouverture, écran, domaine, section).
//
// Champs : id (celui du préfixe des écrans et des clés de traduction, et celui du registre de progression) ; open (nom de la fonction d'ouverture : open(depuis, ...args)) ;
// args (arguments de plus) ; domain (voir DOMAINS de js/progressCore.js) ; section (rayon de l'onglet « Jouer ») ; he, fr, desc, kw (l'entrée de l'accueil) ; card (facultatif : description courte de la carte, quand desc serait coupée) ;
// multi: true pour un jeu jouable à plusieurs, au tour par tour (le bouton est ajouté aux réglages, voir js/app/game-screen.js) ; home: false pour un jeu sans entrée propre (les frises sont lancées par thème) ; screen: le plan de l'écran (js/app/game-screen.js), absent pour un écran écrit à la main.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.GamesCatalog = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Les rayons de l'onglet « Jouer », dans l'ordre. Un rayon sans jeu n'est pas affiché.
    var SECTIONS = [
        { id: 'chemin', title: 'Le Chemin' },
        { id: 'daily', title: 'Chaque jour' },
        { id: 'hebreu', title: 'Hébreu et araméen' },
        { id: 'tanakh', title: 'Tanakh' },
        { id: 'geographie', title: 'Géographie' },
        { id: 'ordre', title: 'Mettre dans l\'ordre' },
        { id: 'sages', title: 'Personnages et sages' },
        { id: 'halakha', title: 'Halakha et fêtes' }
    ];

    // L'ordre de cette liste est celui des lignes dans chaque rayon.
    var GAMES = [
        // Le Chemin : le parcours guidé, monde après monde (js/pathCore.js, écran js/app/path.js). Ses parties comptent pour la halakha.
        { id: 'path', open: 'openPath', domain: 'halakha', section: 'chemin', he: 'הדרך', fr: 'Le Chemin', desc: 'Pas à pas, monde après monde : les fondations, puis la halakha de la journée, de Chabbat, de l\'année et de la maison', kw: 'chemin parcours niveaux mondes étoiles halakha halakhot lois choulhan aroukh pas à pas apprendre débuter fondations torah orale réveil modé ani nétilat yadaïm ablution mains acher yatsar bénédictions du matin aide-mémoire fiches' },
        { id: 'dailygame', open: 'openDailyGame', domain: 'halakha', section: 'daily', he: 'אתגר', fr: 'Défi du jour', desc: 'Cinq questions de halakha du jour, tirées de tout le Chemin : la journée, Chabbat, l\'année, la maison', kw: 'jeu défi quotidien jour halakha chemin questions lois' },
        { id: 'review', open: 'openReview', domain: 'hebreu', section: 'daily', he: 'חזרה', fr: 'À réviser aujourd\'hui', desc: 'Mots du Tanakh et de la Guémara à revoir aujourd\'hui, en une seule séance', kw: 'réviser révision répétition espacée rappel mémoire jeu' },
        { id: 'letgame', open: 'openLetGame', domain: 'hebreu', section: 'hebreu', he: 'אותיות', fr: 'Lettres et lecture', desc: 'Des jeux pour reconnaître l\'alphabet, les voyelles et le Rachi', kw: 'jeu clavier écrire mots syllabes chasse lecture rachi rashi alphabet lettres voyelles syllabes hébreu alef bet intrus paires lecture débutant ressemblance', screen: { setup: [{ part: 'sections' }, { part: 'el', tag: 'button', id: 'all', cls: 'game-all-btn', key: 'section_all_mixed' }, { part: 'el', tag: 'div', id: 'modes', attrs: { role: 'group', 'data-i18n-attr': 'aria-label:letgame.level_aria' } }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_odd_head', key: 'how_odd' }, { head: 'how_hunt_head', key: 'how_hunt' }, { head: 'how_pairs_head', key: 'how_pairs' }, { head: 'how_words_head', key: 'how_words' }, { head: 'how_modes_head', key: 'how_modes' }, { head: 'how_more_head', key: 'how_more' }] }], play: [{ part: 'question' }, { part: 'el', tag: 'div', id: 'board', cls: 'let-board' }, { part: 'feedback', body: ['text', 'note'] }] } },
        { id: 'lexgame', open: 'openLexiconGame', multi: true, domain: 'hebreu', section: 'hebreu', he: 'מילים', fr: 'Mots du Tanakh', desc: 'Le vocabulaire hébreu de la Bible, du plus fréquent au plus rare', kw: 'jeu hébreu vocabulaire' },
        { id: 'gemgame', open: 'openGemaraGame', multi: true, domain: 'hebreu', section: 'hebreu', he: 'גמרא', fr: 'Mots de la Guémara', desc: 'Les mots, les abréviations et les sages de la Guémara', kw: 'jeu araméen guemara' },
        { id: 'gimgame', open: 'openGimGame', multi: true, domain: 'hebreu', section: 'hebreu', he: 'גימטריה', fr: 'Défi guématria', desc: 'La valeur d\'une lettre, d\'un mot : calculez vite, ou trouvez le mot qui vaut tel nombre', kw: 'jeu guématria gematria valeur lettres mots calcul nombres chronomètre défi', screen: { setup: [{ part: 'sections' }, { part: 'toggle', id: 'timed', on: 'gimgameToggleTimed()', label: 'timed', cls: 'gem-reduce', checked: true }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_questions_head', key: 'how_questions' }, { head: 'how_timer_head', key: 'how_timer' }, { head: 'how_calc_head', key: 'how_calc' }, { head: 'how_method_head', key: 'how_method' }] }], play: [{ part: 'question' }, { part: 'word' }, { part: 'timer', seconds: 30 }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'] }] } },
        { id: 'rootgame', open: 'openRootGame', multi: true, domain: 'hebreu', section: 'hebreu', he: 'שורשים', fr: 'Familles de racines', desc: 'Roi, régner, royaume, reine : une même racine de trois lettres. Retrouvez la famille, l\'intrus, la racine', card: 'Roi, reine, royaume : retrouvez la racine commune', kw: 'jeu racines racine shoresh familles mots hébreu intrus trois lettres', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_questions_head', key: 'how_questions' }, { head: 'how_family_head', key: 'how_family' }, { head: 'how_roots_head', key: 'how_roots' }, { head: 'how_skipped_head', key: 'how_skipped' }] }], play: [{ part: 'question' }, { part: 'word' }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'] }] } },
        { id: 'pquiz', open: 'openParashaQuiz', multi: true, domain: 'tanakh', section: 'tanakh', he: 'חידון', fr: 'Quiz de la paracha', desc: 'Trois niveaux, 100, 200 ou 300 points : en classé, chronomètre et bonus de rapidité ; en entraînement, sans chrono, avec autant de tentatives qu\'il faut', card: 'Trois niveaux de questions, en classé ou en entraînement', kw: 'jeu quiz paracha semaine niveaux questions rachi torah chabbat famille équipes chronomètre entraînement', screen: { setup: [{ part: 'load' }, { part: 'el', tag: 'select', id: 'select', cls: 'tool-input pquiz-select', attrs: { onchange: 'pquizOnSelect()', 'data-i18n-attr': 'aria-label:pquiz.select_aria' } }, { part: 'sections' }, { part: 'el', tag: 'div', id: 'modes', attrs: { role: 'group', 'data-i18n-attr': 'aria-label:pquiz.mode_aria' } }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_ranked_head', key: 'how_ranked' }, { head: 'how_practice_head', key: 'how_practice' }, { head: 'how_levels_head', key: 'how_levels' }, { head: 'how_multi_head', key: 'how_multi' }, { head: 'how_sources_head', key: 'how_sources' }, { head: 'how_shabbat_head', key: 'how_shabbat' }] }], play: [{ part: 'el', tag: 'p', id: 'badge', cls: 'tool-small pquiz-badge' }, { part: 'question' }, { part: 'timer', seconds: 60 }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'], actions: [{ key: 'see_chapter', fn: 'pquizOpenChapter()' }] }] } },
        { id: 'parashagame', open: 'openVerseGame', multi: true, domain: 'tanakh', section: 'tanakh', he: 'פרשה', fr: 'Dans quelle paracha ?', desc: 'Un verset tiré au hasard dans la Torah, ou le résumé d\'une paracha : retrouvez sa paracha, avec des indices qui coûtent des points', card: 'Un verset ou un résumé : retrouvez sa paracha', kw: 'jeu paracha parachiot verset torah indice deviner', screen: { setup: [{ part: 'load' }, { part: 'toggle', id: 'fr', on: 'parashagameToggleFr()', label: 'with_fr', cls: 'gem-reduce' }, { part: 'el', tag: 'div', id: 'modes', cls: 'tool-tabs', attrs: { role: 'group', 'data-n': '2', 'data-i18n-attr': 'aria-label:parashagame.mode_aria' }, children: [{ tag: 'button', id: 'mode-verse', cls: 'tool-tab', key: 'mode_verse', onclick: 'parashagameMode("verse")' }, { tag: 'button', id: 'mode-content', cls: 'tool-tab', key: 'mode_content', onclick: 'parashagameMode("content")' }] }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_hints_head', key: 'how_hints' }, { head: 'how_content_head', key: 'how_content' }, { head: 'how_formula_head', key: 'how_formula' }] }], play: [{ part: 'el', tag: 'div', id: 'verses', cls: 'parashagame-verses', attrs: { 'aria-live': 'polite' } }, { part: 'el', tag: 'p', id: 'points', cls: 'parashagame-points' }, { part: 'el', tag: 'button', id: 'hint', cls: 'btn btn-secondary', onclick: 'parashagameHint()' }, { part: 'el', tag: 'p', id: 'ask', cls: 'cause-question parashagame-ask' }, { part: 'el', tag: 'div', id: 'sections', cls: 'tool-tabs', attrs: { role: 'group', 'data-i18n-attr': 'aria-label:parashagame.books_aria' } }, { part: 'el', tag: 'div', id: 'parashot', cls: 'parashagame-grid' }, { part: 'feedback', actions: [{ key: 'read', fn: 'parashagameOpenParasha()' }] }] } },
        { id: 'nakhgame', open: 'openNakhGame', multi: true, domain: 'tanakh', section: 'tanakh', he: 'נ״ך', fr: 'Dans quel livre du Nakh ?', desc: 'Un verset ou le résumé d\'un chapitre des Prophètes et des Hagiographes : retrouvez le livre, puis le chapitre, avec des indices qui coûtent des points', card: 'Un verset ou un résumé : retrouvez le livre et le chapitre', kw: 'jeu nakh tanakh neviim prophètes ketouvim hagiographes livre chapitre verset résumé indice deviner psaumes isaïe samuel rois chroniques', screen: { setup: [{ part: 'load' }, { part: 'toggle', id: 'fr', on: 'nakhgameToggleFr()', label: 'with_fr', cls: 'gem-reduce' }, { part: 'el', tag: 'div', id: 'modes', cls: 'tool-tabs', attrs: { role: 'group', 'data-n': '3', 'data-i18n-attr': 'aria-label:nakhgame.mode_aria' }, children: [{ tag: 'button', id: 'mode-book', cls: 'tool-tab', key: 'mode_book', onclick: 'nakhgameMode("book")' }, { tag: 'button', id: 'mode-chapter', cls: 'tool-tab', key: 'mode_chapter', onclick: 'nakhgameMode("chapter")' }, { tag: 'button', id: 'mode-content', cls: 'tool-tab', key: 'mode_content', onclick: 'nakhgameMode("content")' }] }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_books_head', key: 'how_books' }, { head: 'how_hints_head', key: 'how_hints' }, { head: 'how_chapter_head', key: 'how_chapter' }, { head: 'how_content_head', key: 'how_content' }] }], play: [{ part: 'el', tag: 'div', id: 'verses', cls: 'parashagame-verses', attrs: { 'aria-live': 'polite' } }, { part: 'el', tag: 'p', id: 'points', cls: 'parashagame-points' }, { part: 'el', tag: 'button', id: 'hint', cls: 'btn btn-secondary', onclick: 'nakhgameHint()' }, { part: 'el', tag: 'p', id: 'ask', cls: 'cause-question parashagame-ask' }, { part: 'el', tag: 'div', id: 'sections', cls: 'tool-tabs', attrs: { role: 'group', 'data-i18n-attr': 'aria-label:nakhgame.groups_aria' } }, { part: 'el', tag: 'div', id: 'books', cls: 'parashagame-grid' }, { part: 'el', tag: 'div', id: 'chapter', cls: 'nakhgame-chapter hidden' }, { part: 'feedback', actions: [{ key: 'read', fn: 'nakhgameOpenChapter()' }] }] } },
        { id: 'scrgame', open: 'openScrambleGame', multi: true, domain: 'tanakh', section: 'ordre', he: 'פסוק', fr: 'Le verset en désordre', desc: 'Un verset de la Torah coupé en mots : remettez-les dans l\'ordre', kw: 'jeu verset mots ordre torah désordre puzzle', screen: { setup: [{ part: 'load' }, { part: 'sections', aria: 'level_aria' }, { part: 'toggle', id: 'fr', on: 'scrgameToggleFr()', label: 'fr', cls: 'mapgame-hints-toggle', checked: true }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_help_head', key: 'how_help' }, { head: 'how_translation_head', key: 'how_translation' }] }], play: [{ part: 'el', tag: 'p', id: 'translation', cls: 'scrgame-fr' }, { part: 'el', tag: 'p', id: 'help', cls: 'tool-small ordergame-help', key: 'help' }, { part: 'el', tag: 'div', id: 'slots', cls: 'scrgame-slots', attrs: { dir: 'rtl', role: 'group', 'data-i18n-attr': 'aria-label:scrgame.slots_aria' } }, { part: 'el', tag: 'div', id: 'pool', cls: 'scrgame-pool', attrs: { dir: 'rtl', role: 'group', 'data-i18n-attr': 'aria-label:scrgame.pool_aria' } }, { part: 'el', tag: 'p', id: 'points', cls: 'parashagame-points' }, { part: 'el', tag: 'div', id: 'actions', cls: 'lexgame-actions ordergame-actions', children: [{ tag: 'button', id: 'check', cls: 'btn', onclick: 'scrgameCheck()', key: 'check' }, { tag: 'button', id: 'hint', cls: 'btn btn-secondary', onclick: 'scrgameHint()' }, { tag: 'button', id: 'clear', cls: 'btn btn-secondary', onclick: 'scrgameClear()', key: 'clear' }] }, { part: 'el', tag: 'p', id: 'ref', cls: 'tool-small scrgame-refline' }, { part: 'feedback', body: [{ el: { tag: 'p', id: 'answer', cls: 'parashagame-he', attrs: { lang: 'he', dir: 'rtl' } } }, { el: { tag: 'p', id: 'answer-fr', cls: 'parashagame-fr' } }] }], over: {} } },
        { id: 'mitsvagame', open: 'openMitsvaGame', multi: true, domain: 'tanakh', section: 'tanakh', he: 'מצוות', fr: 'Mitsva express', desc: 'De quelle paracha le Rambam tire-t-il ce commandement ? Vite, parmi les 613', kw: 'jeu mitsvot commandements 613 rambam paracha parachiot torah livre', screen: { setup: [{ part: 'load' }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_question_head', key: 'how_question' }, { head: 'how_verse_head', key: 'how_verse' }, { head: 'how_variant_head', key: 'how_variant' }] }], play: [{ part: 'question' }, { part: 'word', french: true, cls: 'mitsvagame-text' }, { part: 'timer', seconds: 12 }, { part: 'options' }, { part: 'feedback' }] } },
        { id: 'mapgame', open: 'openMapGame', domain: 'geographie', section: 'geographie', he: 'מפה', fr: 'Sur la carte', desc: 'Touchez la carte à l\'endroit d\'une ville, d\'une montagne, d\'une mer ou d\'une tribu', kw: 'jeu carte géographie villes tribus montagnes mers lieux terre israël', screen: { setup: [{ part: 'load' }, { part: 'sections' }, { part: 'toggle', id: 'hints', on: 'mapgameToggleHints()', label: 'hints', cls: 'mapgame-hints-toggle' }, { part: 'how', keys: [{ head: 'hints_how_head', key: 'hints_how' }] }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_points_head', key: 'how_points' }, { head: 'how_zones_head', key: 'how_zones' }, { head: 'how_data_head', key: 'how_data' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'el', tag: 'div', id: 'map', cls: 'mapgame-map' }, { part: 'el', tag: 'div', id: 'actions', cls: 'lexgame-actions mapgame-actions', children: [{ tag: 'button', id: 'check', cls: 'btn', onclick: 'mapgameCheck()', key: 'check' }] }, { part: 'feedback' }] } },
        { id: 'ordergame', open: 'openOrderGame', domain: 'tanakh', section: 'ordre', he: 'סדר', fr: 'Le bon ordre', desc: 'Remettez dans l\'ordre des parachiot, des livres, des traités, des générations ou des rois', kw: 'jeu classer ordre parachiot tanakh michna talmud traités générations rois fils jacob', screen: { setup: [{ part: 'load' }, { part: 'sections' }, { part: 'start', id: true }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_lists_head', key: 'how_lists' }, { head: 'how_points_head', key: 'how_points' }] }], play: [{ part: 'question' }, { part: 'el', tag: 'p', id: 'help', cls: 'tool-small ordergame-help', key: 'help' }, { part: 'el', tag: 'ol', id: 'slots', cls: 'ordergame-slots' }, { part: 'el', tag: 'div', id: 'pool', cls: 'ordergame-pool', attrs: { role: 'group', 'data-i18n-attr': 'aria-label:ordergame.pool_aria' } }, { part: 'el', tag: 'div', id: 'actions', cls: 'lexgame-actions ordergame-actions', children: [{ tag: 'button', id: 'check', cls: 'btn', onclick: 'ordergameCheck()', key: 'check' }, { tag: 'button', id: 'clear', cls: 'btn btn-secondary', onclick: 'ordergameClear()', key: 'clear' }] }, { part: 'feedback', body: [{ el: { tag: 'ol', id: 'answer', cls: 'ordergame-answer' } }, 'note'] }] } },
        { id: 'whogame', open: 'openWhoGame', multi: true, domain: 'sages', section: 'sages', he: 'מי אני', fr: 'Qui suis-je ?', desc: 'Un personnage de la Bible ou un sage du Talmud parle : devinez qui, avec des indices qui coûtent des points', card: 'Un personnage ou un sage parle : devinez qui', kw: 'jeu devinette personnages bible sages talmud indices', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_hints_head', key: 'how_hints' }, { head: 'how_sources_head', key: 'how_sources' }] }], play: [{ part: 'el', tag: 'div', id: 'clues', cls: 'parashagame-verses', attrs: { 'aria-live': 'polite' } }, { part: 'el', tag: 'p', id: 'points', cls: 'parashagame-points' }, { part: 'el', tag: 'button', id: 'hint', cls: 'btn btn-secondary', onclick: 'whogameHint()' }, { part: 'el', tag: 'p', id: 'ask', cls: 'cause-question parashagame-ask' }, { part: 'options' }, { part: 'feedback' }] } },
        { id: 'authgame', open: 'openAuthorGame', multi: true, domain: 'sages', section: 'sages', he: 'ספרים', fr: 'Auteur et œuvre', desc: 'Qui a écrit quoi, quand ? Rambam, Rachi, Karo, Tanya… : l\'auteur, le livre, l\'époque', kw: 'jeu bibliothèque livres auteurs œuvres oeuvres rambam rachi karo michné torah choulhan aroukh tanya zohar époque', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_questions_head', key: 'how_questions' }, { head: 'how_works_head', key: 'how_works' }, { head: 'how_skipped_head', key: 'how_skipped' }, { head: 'how_life_head', key: 'how_life' }, { head: 'how_dates_head', key: 'how_dates' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'] }] } },
        { id: 'trgame', open: 'openTransmissionGame', multi: true, domain: 'sages', section: 'sages', he: 'מסורה', fr: 'Maîtres et élèves', desc: 'Qui a reçu la Torah de qui ? Retrouvez le maître d\'un sage', kw: 'jeu sages transmission', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_master_head', key: 'how_master' }, { head: 'how_odd_head', key: 'how_odd' }, { head: 'how_sure_head', key: 'how_sure' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'options' }, { part: 'feedback', actions: [{ key: 'see_chain', fn: 'trgameOpenChain()' }] }] } },
        { id: 'metgame', open: 'openMetiersGame', multi: true, domain: 'sages', section: 'sages', he: 'אומנות', fr: 'Quiz des métiers', desc: 'Quel était le métier de Hillel, de Rachi, de Ruth ? Retrouvez le métier, le personnage ou la source, de la Bible à nos jours', card: 'Quel était le métier de Hillel, de Rachi, de Ruth ?', kw: 'jeu métiers métier travail profession berger médecin scribe marchand artisan sages femmes rachi hillel rambam torah et métier', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_questions_head', key: 'how_questions' }, { head: 'how_sure_head', key: 'how_sure' }, { head: 'how_series_head', key: 'how_series' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'], actions: [{ key: 'see_fiche', fn: 'metgameOpenFiche()' }] }] } },
        { id: 'purgame', open: 'openPurityGame', multi: true, domain: 'halakha', section: 'halakha', he: 'טהור', fr: 'Pur ou impur ?', desc: 'Triez les animaux, vite : pur (permis) ou impur (interdit), avec les signes à connaître', kw: 'jeu cacherout casher kasher animaux poissons oiseaux quadrupèdes tahor tame', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_timer_head', key: 'how_timer' }, { head: 'how_animals_head', key: 'how_animals' }, { head: 'how_note_head', key: 'how_note' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'timer', seconds: 8 }, { part: 'options', cls: 'purgame-options' }, { part: 'feedback' }] } },
        { id: 'blessgame', open: 'openBlessGame', multi: true, domain: 'halakha', section: 'halakha', he: 'ברכות', fr: 'Quelle bénédiction ?', desc: 'Que dit-on avant de manger ? Pomme, pain, gâteau, viande… : la bonne bénédiction, parmi quatre', card: 'Que dit-on avant de manger ? Trouvez la bonne bénédiction', kw: 'jeu bénédictions berakhot haets haadama mezonot hamotsi chehakol haguafen aliments manger', screen: { setup: [{ part: 'sections' }, { part: 'start' }, { part: 'how', keys: [{ key: 'how' }, { head: 'how_questions_head', key: 'how_questions' }, { head: 'how_foods_head', key: 'how_foods' }, { head: 'how_skipped_head', key: 'how_skipped' }, { head: 'how_note_head', key: 'how_note' }] }], play: [{ part: 'question' }, { part: 'word', french: true }, { part: 'he' }, { part: 'options' }, { part: 'feedback', body: ['text', 'extra', 'note'] }] } },
        { id: 'wheel', open: 'openWheel', args: ['juif'], domain: 'halakha', section: 'halakha', he: 'מועדים', fr: 'La roue des fêtes', desc: 'Placez les fêtes juives dans le bon mois du calendrier hébraïque', kw: 'jeu fêtes calendrier mois' },
        // Les frises : lancées par thème depuis l'accueil (js/app/frises.js), mais leurs parties comptent dans la progression.
        { id: 'frise', domain: 'histoire', home: false }
    ];

    // L'exemple de chaque jeu : la petite vignette de sa carte dans l'onglet « Jouer » (dessinée par homeGameExample, js/app/home.js).
    // Des données seulement (le texte est inséré comme texte, jamais comme HTML). Types (kind) :
    //  choice   : une question (he : mot hébreu en grand, ou q : texte) et des choix (chips), dont la bonne réponse (ok : rang, -1 = aucune) ;
    //             heChips : les choix sont en hébreu ; timer : le chrono, en secondes ;
    //  equation : he = value, et q dessous (le détail du calcul) ;
    //  dots     : n questions numérotées, q dessous ;
    //  stack    : des cartes de révision empilées (he : le mot du dessus), q dessous ;
    //  bars     : un petit histogramme de progression, q dessous ;
    //  slots    : des cases vides au-dessus de mots hébreux mélangés (chips) ;
    //  order    : une liste à compléter (items, puis « ? ») ;
    //  map      : un repère sur une carte, q dessous ;
    //  wheel    : une roue de mois, q dessous ;
    //  timeline : des années sur une frise (years) ;
    //  book     : un récit et ses dates (range).
    // À RELIRE PAR UN RAV : les exemples ont été écrits avec l'aide de Claude (vocalisation, réponses, paracha de chaque mitsva).
    var EXAMPLES = {
        dailygame: { kind: 'dots', n: 5, q: '5 questions · 2 min' },
        review: { kind: 'stack', he: 'מֶלֶךְ', q: 'Au bon moment' },
        letgame: { kind: 'choice', he: 'בּ', chips: ['b', 'v', 'k'], ok: 0 },
        lexgame: { kind: 'choice', he: 'מֶלֶךְ', chips: ['roi', 'pain', 'ange'], ok: 0 },
        gemgame: { kind: 'choice', he: 'תָּא שְׁמַע', chips: ['viens écouter', 'il dit'], ok: 0 },
        gimgame: { kind: 'equation', he: 'שָׁלוֹם', value: '376', q: '300 + 30 + 6 + 40' },
        rootgame: { kind: 'choice', he: 'מ־ל־ך', chips: ['מֶלֶךְ', 'מַלְכָּה', 'מַלְכוּת'], ok: -1, heChips: true },
        pquiz: { kind: 'choice', q: 'Classé, chrono ou entraînement', chips: ['100', '200', '300'], ok: -1 },
        parashagame: { kind: 'choice', q: '« Tu feras un candélabre d’or pur »', chips: ['Terouma', 'Tetsavé'], ok: 0 },
        nakhgame: { kind: 'choice', q: '« L’Éternel est mon berger »', chips: ['Psaumes', 'Job', 'Isaïe'], ok: 0 },
        scrgame: { kind: 'slots', chips: ['אֱלֹהִים', 'בְּרֵאשִׁית', 'בָּרָא'] },
        mitsvagame: { kind: 'choice', q: 'Fixer la mézouza', chips: ['Vaet’hanan', 'Ékev'], ok: 0, timer: 12 },
        mapgame: { kind: 'map', q: 'Où est Hébron ?' },
        ordergame: { kind: 'order', items: ['Béréchit', 'Chemot'] },
        whogame: { kind: 'choice', q: '« J’ai construit l’arche… »', chips: ['Noa’h', 'Moché'], ok: 0 },
        authgame: { kind: 'choice', q: 'Michné Torah', chips: ['Rambam', 'Rachi'], ok: 0 },
        metgame: { kind: 'choice', q: 'Le métier de Hillel ?', chips: ['Journalier', 'Berger', 'Médecin'], ok: 0 },
        trgame: { kind: 'choice', q: 'Le maître de Hillel ?', chips: ['Chemaya et Avtalyon'], ok: 0 },
        purgame: { kind: 'choice', q: 'Le saumon', chips: ['Pur', 'Impur'], ok: 0, timer: 8 },
        blessgame: { kind: 'choice', q: 'Une pomme', chips: ['Haets', 'Haadama'], ok: 0 },
        wheel: { kind: 'wheel', q: 'Hanouka → Kislev' }
    };
    GAMES.forEach(function (g) { if (EXAMPLES[g.id]) g.ex = EXAMPLES[g.id]; });

    // Les problèmes d'un exemple (liste vide : il est valide). Sert aux tests et aux exemples de js/app/home.js (frises, récits, progression, outils
    // d'Étude et d'Explorer). « word » : un mot hébreu et sa légende ; « big » : un grand nombre et ses parts ; « chain » : des noms à la suite ;
    // « art » : un dessin de HOME_ART (js/app/home.js) et sa légende.
    var EXAMPLE_KINDS = ['choice', 'equation', 'dots', 'stack', 'bars', 'slots', 'order', 'map', 'wheel', 'timeline', 'book', 'word', 'big', 'chain', 'art'];
    function exampleProblems(ex) {
        var out = [];
        if (!ex || typeof ex !== 'object') return ['pas d\'exemple'];
        if (EXAMPLE_KINDS.indexOf(ex.kind) < 0) return ['type « ' + ex.kind + ' » inconnu'];
        var str = function (v) { return typeof v === 'string' && v.trim().length > 0; };
        var list = function (v, min) { return Array.isArray(v) && v.length >= min && v.every(str); };
        if (ex.kind === 'choice') {
            if (!str(ex.he) && !str(ex.q)) out.push('ni mot hébreu ni question');
            if (!list(ex.chips, 1) || ex.chips.length > 3) out.push('de 1 à 3 choix');
            if (typeof ex.ok !== 'number' || ex.ok < -1 || (ex.chips && ex.ok >= ex.chips.length)) out.push('rang de la bonne réponse hors des choix');
        }
        if (ex.kind === 'equation' && !(str(ex.he) && str(ex.value))) out.push('mot et valeur');
        if (ex.kind === 'dots' && !(ex.n >= 2 && ex.n <= 6)) out.push('de 2 à 6 questions');
        if (ex.kind === 'stack' && !str(ex.he)) out.push('mot du dessus');
        if (ex.kind === 'slots' && !list(ex.chips, 2)) out.push('au moins deux mots');
        if (ex.kind === 'order' && !list(ex.items, 1)) out.push('au moins un élément');
        if (ex.kind === 'timeline' && !(list(ex.years, 2) && ex.years.length <= 4)) out.push('de 2 à 4 années');
        if (ex.kind === 'book' && !str(ex.range)) out.push('dates du récit');
        if (ex.kind === 'word' && !str(ex.he)) out.push('mot hébreu');
        if (ex.kind === 'big' && !(str(ex.value) && list(ex.chips, 1) && ex.chips.length <= 3)) out.push('nombre et de 1 à 3 parts');
        if (ex.kind === 'chain' && !(list(ex.items, 2) && ex.items.length <= 4)) out.push('de 2 à 4 noms');
        if (ex.kind === 'art' && !str(ex.art)) out.push('dessin');
        if (['dots', 'stack', 'bars', 'map', 'wheel', 'word', 'art'].indexOf(ex.kind) >= 0 && !str(ex.q)) out.push('légende');
        return out;
    }

    var BY_ID = {};
    GAMES.forEach(function (g) { BY_ID[g.id] = g; });

    function byId(id) { return BY_ID[id] || null; }

    // Le domaine de progression de chaque jeu : { identifiant: domaine }.
    function domains() {
        var out = {};
        GAMES.forEach(function (g) { out[g.id] = g.domain; });
        return out;
    }

    // Les jeux d'un rayon, dans l'ordre du catalogue ; seuls ceux qui ont une entrée sur l'accueil.
    function inSection(sectionId) {
        return GAMES.filter(function (g) { return g.section === sectionId && g.home !== false; });
    }

    return { SECTIONS: SECTIONS, GAMES: GAMES, byId: byId, domains: domains, inSection: inSection, exampleProblems: exampleProblems };
}));
