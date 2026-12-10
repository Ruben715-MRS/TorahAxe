// =========================================================================
// === TORAHAXE — LE CHEMIN (הדרך) : MONDES, NIVEAUX, ÉTOILES, DÉBLOCAGE (pur, sans DOM, testé) ===
// =========================================================================
// « Halakha » vient de halakh, « marcher » : le Chemin est un parcours commun que tous les joueurs suivent dans le même ordre, celui de la vie juive :
// les FONDATIONS (Monde 0), puis MA JOURNÉE (du réveil au soir), CHABBAT, L'ANNÉE (les fêtes, dans l'ordre de Tichri) et MA MAISON (cacheroute, mézouza,
// tsédaka, parole, famille). Chaque monde a quelques NIVEAUX puis un BOSS ; le Tanakh et l'histoire sont dans des ÎLES rattachées au monde qu'elles
// éclairent (la sortie d'Égypte à Pessah, les Hasmonéens à ’Hanouka…). Le plan complet et ses raisons : docs/le-chemin.md.
//
// Ce module ne touche ni au DOM ni au stockage : il dit quels mondes et niveaux existent, ce qui est ouvert, combien d'étoiles vaut une partie, quel est
// le « monde du moment » (celui de la fête qui approche, ouvert même s'il n'est pas encore atteint) et compose les questions d'un niveau à partir des
// séries rédigées (js/pathLessons.js) et des jeux existants (js/transmissionGameCore.js…). L'écran est dans js/app/path.js.
//
// Un monde « soon » est annoncé sur la carte mais pas encore jouable (son contenu n'est pas écrit). Les identifiants des niveaux (`reveil-2`,
// `reveil-boss`) servent de clés à la progression enregistrée : ne pas les renommer, ne pas réordonner les niveaux d'un monde jouable.

(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./pathLessons.js'));
    else root.PathCore = factory(root.PathLessons);
}(typeof self !== 'undefined' ? self : this, function (Lessons) {
    'use strict';

    var MAX_STARS = 3;
    var BOSS_TAKE = 10;            // questions d'un boss
    var SEASON_LEAD_DAYS = 30;     // le monde d'une fête s'ouvre ce nombre de jours avant elle (et pendant)
    var ISLAND_OPENS_AFTER = 2;    // une île s'ouvre quand ce nombre de niveaux de son monde d'attache est réussi
    // Les seuils des étoiles : la part de bonnes réponses. En dessous du premier, le niveau est à refaire.
    var STAR_RATIOS = [0.6, 0.8, 1];

    function lesson(sets, take) {
        var list = typeof sets === 'string' ? [sets] : sets;
        return take ? { mode: 'lecon', sets: list, take: take } : { mode: 'lecon', sets: list };
    }
    // Des questions tirées d'un jeu existant (son moteur pur), sur une de ses séries.
    function game(id, section, take) { return { mode: 'jeu', game: id, section: section, take: take }; }

    var ARCS = [
        { id: 'fondations', title: 'Les fondations' },
        { id: 'journee', title: 'Ma journée' },
        { id: 'chabbat', title: 'Chabbat' },
        { id: 'annee', title: 'L’année' },
        { id: 'maison', title: 'Ma maison et les autres' }
    ];

    // Les mondes du chemin principal, dans l'ordre. `levels` : les niveaux ordinaires (le boss est ajouté par levelsOf) ; un monde `soon` n'a que des titres.
    // `feast` : l'identifiant de la fête (js/hebrewCalendarCore.js) qui fait de ce monde le « monde du moment » ; `alsoFeasts` : d'autres
    // périodes qui l'ouvrent aussi (l'Omer, que l'on compte dès Pessah, ouvre le monde de Chavouot une fois Pessah passé).
    var WORLDS = [
        {
            id: 'fondations', arc: 'fondations', icon: '📜', title: 'Les fondations', skippable: true,
            levels: [
                { title: 'Torah écrite, Torah orale', stages: [lesson('f-torah')] },
                { title: 'La chaîne de la transmission', stages: [lesson('f-chaine'), game('trgame', 'avot', 2)] },
                { title: 'Les grands livres de la halakha', stages: [lesson('f-livres')] },
                { title: 'Qu’est-ce qu’une halakha ?', stages: [lesson('f-halakha')] }
            ],
            boss: { title: 'Le grand examen des fondations', stages: [lesson(['f-torah', 'f-chaine', 'f-livres', 'f-halakha'], 8), game('trgame', 'avot', 2)] }
        },
        {
            id: 'reveil', arc: 'journee', icon: '🌅', title: 'Le réveil',
            levels: [
                { title: 'Se lever comme un lion', stages: [lesson('r-lever')] },
                { title: 'L’ablution du matin', stages: [lesson('r-netila')] },
                { title: 'Les autres ablutions', stages: [lesson('r-ablutions')] },
                { title: 'Les bénédictions du matin', stages: [lesson('r-birkhot')] }
            ],
            boss: { title: 'Le matin, de A à Z', stages: [lesson(['r-lever', 'r-netila', 'r-ablutions', 'r-birkhot'], BOSS_TAKE)] }
        },
        {
            id: 'talith', arc: 'journee', icon: '🧶', title: 'Talith et Téfilines',
            levels: [
                { title: 'Les tsitsit', stages: [lesson('t-tsitsit')] },
                { title: 'Le talith', stages: [lesson('t-talith')] },
                { title: 'Ce que contiennent les téfilines', stages: [lesson('t-contenu')] },
                { title: 'Mettre les téfilines', stages: [lesson('t-mettre')] }
            ],
            boss: { title: 'Enveloppé et couronné', stages: [lesson(['t-tsitsit', 't-talith', 't-contenu', 't-mettre'], BOSS_TAKE)] }
        },
        {
            id: 'priere', arc: 'journee', icon: '🙏', title: 'La prière',
            levels: [
                { title: 'Les trois prières', stages: [lesson('pr-trois')] },
                { title: 'Le Chéma', stages: [lesson('pr-chema')] },
                { title: 'La Amida', stages: [lesson('pr-amida')] },
                { title: 'Amen, Kaddich, Kedoucha', stages: [lesson('pr-amen')] },
                { title: 'La prière des femmes', stages: [lesson('pr-femmes')] }
            ],
            boss: { title: 'Le service du cœur', stages: [lesson(['pr-trois', 'pr-chema', 'pr-amida', 'pr-amen', 'pr-femmes'], BOSS_TAKE)] }
        },
        {
            id: 'table', arc: 'journee', icon: '🍞', title: 'À table',
            levels: [
                { title: 'Les six bénédictions', stages: [lesson('ta-six'), game('blessgame', 'all', 3)] },
                { title: 'Qui passe en premier ?', stages: [lesson('ta-ordre')] },
                { title: 'Les bénédictions finales', stages: [lesson('ta-finales')] },
                { title: 'Le pain et le Birkat haMazon', stages: [lesson('ta-pain')] }
            ],
            boss: { title: 'Un repas béni', stages: [lesson(['ta-six', 'ta-ordre', 'ta-finales', 'ta-pain'], 8), game('blessgame', 'all', 2)] }
        },
        {
            id: 'etude', arc: 'journee', icon: '📖', title: 'L’étude et le soir',
            levels: [
                { title: 'L’obligation d’étudier', stages: [lesson('et-etude')] },
                { title: 'Respecter les livres saints', stages: [lesson('et-livres')] },
                { title: 'Arvit et le Chéma du coucher', stages: [lesson('et-coucher')] }
            ],
            boss: { title: 'De la Torah jusqu’au sommeil', stages: [lesson(['et-etude', 'et-livres', 'et-coucher'], BOSS_TAKE)] }
        },

        {
            id: 'chabbat-accueil', arc: 'chabbat', icon: '🕯️', title: 'Accueillir Chabbat',
            levels: [
                { title: 'Préparer Chabbat', stages: [lesson('cha-prepa')] },
                { title: 'Les bougies', stages: [lesson('cha-bougies')] },
                { title: 'Le Kiddouch', stages: [lesson('cha-kiddouch')] },
                { title: 'Les repas', stages: [lesson('cha-repas')] },
                { title: 'Un jour à part', stages: [lesson('cha-jour')] }
            ],
            boss: { title: 'Chabbat chalom', stages: [lesson(['cha-prepa', 'cha-bougies', 'cha-kiddouch', 'cha-repas', 'cha-jour'], BOSS_TAKE)] }
        },
        {
            id: 'chabbat-travaux', arc: 'chabbat', icon: '🔥', title: 'Les travaux interdits',
            levels: [
                { title: 'Les 39 travaux', stages: [lesson('tr-39')] },
                { title: 'Le feu et l’électricité', stages: [lesson('tr-feu')] },
                { title: 'Cuisiner et réchauffer', stages: [lesson('tr-cuisine')] },
                { title: 'Trier', stages: [lesson('tr-trier')] },
                { title: 'Couper, laver, écrire', stages: [lesson('tr-autres')] }
            ],
            boss: { title: 'Garder le Chabbat', stages: [lesson(['tr-39', 'tr-feu', 'tr-cuisine', 'tr-trier', 'tr-autres'], BOSS_TAKE)] }
        },
        {
            id: 'chabbat-fin', arc: 'chabbat', icon: '🍷', title: 'Porter, mouktsé, Havdala',
            levels: [
                { title: 'Porter et l’érouv', stages: [lesson('pm-porter')] },
                { title: 'Le mouktsé', stages: [lesson('pm-mouktse')] },
                { title: 'La santé et le danger', stages: [lesson('pm-sante')] },
                { title: 'La sortie de Chabbat', stages: [lesson('pm-havdala')] }
            ],
            boss: { title: 'Jusqu’à la Havdala', stages: [lesson(['pm-porter', 'pm-mouktse', 'pm-sante', 'pm-havdala'], BOSS_TAKE)] }
        },
        {
            id: 'yom-tov', arc: 'chabbat', icon: '🎉', title: 'Yom Tov',
            levels: [
                { title: 'Ce qui change par rapport à Chabbat', stages: [lesson('yt-diff')] },
                { title: 'Cuisiner le jour de fête', stages: [lesson('yt-cuisine')] },
                { title: 'La joie de la fête', stages: [lesson('yt-joie')] },
                { title: 'Le deuxième jour en diaspora', stages: [lesson('yt-diaspora')] }
            ],
            boss: { title: 'Jours de fête', stages: [lesson(['yt-diff', 'yt-cuisine', 'yt-joie', 'yt-diaspora'], BOSS_TAKE)] }
        },

        {
            id: 'tichri', arc: 'annee', icon: '🍯', title: 'Roch Hachana et Kippour', feast: 'rosh', alsoFeasts: ['kippour'],
            levels: [
                { title: 'Elloul et les Seli’hot', stages: [lesson('ti-elloul')] },
                { title: 'Roch Hachana', stages: [lesson('ti-rosh')] },
                { title: 'Les dix jours de téchouva', stages: [lesson('ti-dix')] },
                { title: 'Kippour', stages: [lesson('ti-kippour')] }
            ],
            boss: { title: 'Le jour du jugement', stages: [lesson(['ti-elloul', 'ti-rosh', 'ti-dix', 'ti-kippour'], BOSS_TAKE)] }
        },
        {
            id: 'souccot', arc: 'annee', icon: '🌿', title: 'Souccot', feast: 'souccot', alsoFeasts: ['chemini'],
            levels: [
                { title: 'La soucca', stages: [lesson('so-soucca')] },
                { title: 'Habiter la soucca', stages: [lesson('so-habiter')] },
                { title: 'Les quatre espèces', stages: [lesson('so-especes')] },
                { title: 'Hochaana Rabba et Sim’hat Torah', stages: [lesson('so-fin')] }
            ],
            boss: { title: 'Le temps de notre joie', stages: [lesson(['so-soucca', 'so-habiter', 'so-especes', 'so-fin'], BOSS_TAKE)] }
        },
        {
            id: 'hanouka', arc: 'annee', icon: '🕎', title: '’Hanouka', feast: 'hanouka',
            levels: [
                { title: 'Le miracle et la fête', stages: [lesson('h-miracle')] },
                { title: 'Où et quand allumer', stages: [lesson('h-allumage')] },
                { title: 'Les bénédictions', stages: [lesson('h-berakhot')] },
                { title: 'Le 10 Tévet', stages: [lesson('h-tevet')] }
            ],
            boss: { title: 'Les huit jours de lumière', stages: [lesson(['h-miracle', 'h-allumage', 'h-berakhot', 'h-tevet'], BOSS_TAKE)] }
        },
        {
            id: 'pourim', arc: 'annee', icon: '🎭', title: 'Pourim', feast: 'pourim',
            levels: [
                { title: 'Le jeûne d’Esther et Zakhor', stages: [lesson('p-jeune')] },
                { title: 'La lecture de la Méguila', stages: [lesson('p-meguila')] },
                { title: 'La joie et le festin', stages: [lesson('p-festin')] },
                { title: 'Les colis et les dons aux pauvres', stages: [lesson('p-dons')] }
            ],
            boss: { title: 'Pourim, de la veille au festin', stages: [lesson(['p-jeune', 'p-meguila', 'p-festin', 'p-dons'], BOSS_TAKE)] }
        },
        {
            id: 'pessah', arc: 'annee', icon: '🫓', title: 'Pessah', feast: 'pessah',
            levels: [
                { title: 'Le ’hamets', stages: [lesson('ps-hamets')] },
                { title: 'La recherche, la vente et la veille', stages: [lesson('ps-veille')] },
                { title: 'Le Séder', stages: [lesson('ps-seder')] },
                { title: '’Hol hamo’èd et la fin de la fête', stages: [lesson('ps-moed')] }
            ],
            boss: { title: 'Du ’hamets au septième jour', stages: [lesson(['ps-hamets', 'ps-veille', 'ps-seder', 'ps-moed'], BOSS_TAKE)] }
        },
        {
            id: 'chavouot', arc: 'annee', icon: '🌾', title: 'L’Omer et Chavouot', feast: 'chavouot', alsoFeasts: ['omer'],
            levels: [
                { title: 'Compter l’Omer', stages: [lesson('o-compte')] },
                { title: 'Le deuil de l’Omer et Lag BaOmer', stages: [lesson('o-deuil')] },
                { title: 'Chavouot, le don de la Torah', stages: [lesson('c-fete')] },
                { title: 'Les usages de Chavouot', stages: [lesson('c-usages')] }
            ],
            boss: { title: 'Sept semaines jusqu’au Sinaï', stages: [lesson(['o-compte', 'o-deuil', 'c-fete', 'c-usages'], BOSS_TAKE)] }
        },
        {
            id: 'jeunes', arc: 'annee', icon: '🕍', title: 'Les jeûnes et les trois semaines', feast: 'tamouz17', alsoFeasts: ['tichabav'],
            levels: [
                { title: 'Le 17 Tamouz', stages: [lesson('j-tamouz')] },
                { title: 'Les trois semaines', stages: [lesson('j-semaines')] },
                { title: 'Les neuf jours', stages: [lesson('j-neufjours')] },
                { title: 'Le 9 Av', stages: [lesson('j-9av')] }
            ],
            boss: { title: 'Du deuil à la consolation', stages: [lesson(['j-tamouz', 'j-semaines', 'j-neufjours', 'j-9av'], BOSS_TAKE)] }
        },

        {
            id: 'cacheroute', arc: 'maison', icon: '🥩', title: 'La cacheroute',
            levels: [
                { title: 'Les animaux permis', stages: [lesson('ca-animaux'), game('purgame', 'all', 3)] },
                { title: 'Le lait et la viande', stages: [lesson('ca-lait')] },
                { title: 'La vaisselle', stages: [lesson('ca-vaisselle')] },
                { title: 'Pain, vin et fromage', stages: [lesson('ca-pain')] },
                { title: 'Fruits et légumes', stages: [lesson('ca-fruits')] }
            ],
            boss: { title: 'Une cuisine cachère', stages: [lesson(['ca-animaux', 'ca-lait', 'ca-vaisselle', 'ca-pain', 'ca-fruits'], 8), game('purgame', 'all', 2)] }
        },
        {
            id: 'mezouza', arc: 'maison', icon: '🚪', title: 'Mézouza et chaatnez',
            levels: [
                { title: 'La mézouza', stages: [lesson('mz-mezouza')] },
                { title: 'Où et comment la fixer', stages: [lesson('mz-fixer')] },
                { title: 'Le chaatnez', stages: [lesson('mz-chaatnez')] }
            ],
            boss: { title: 'Gardien des portes', stages: [lesson(['mz-mezouza', 'mz-fixer', 'mz-chaatnez'], BOSS_TAKE)] }
        },
        {
            id: 'tsedaka', arc: 'maison', icon: '🪙', title: 'La tsédaka',
            levels: [
                { title: 'Donner', stages: [lesson('ts-donner')] },
                { title: 'Le maasser', stages: [lesson('ts-maasser')] },
                { title: 'Les degrés de la tsédaka', stages: [lesson('ts-degres')] }
            ],
            boss: { title: 'La justice du cœur', stages: [lesson(['ts-donner', 'ts-maasser', 'ts-degres'], BOSS_TAKE)] }
        },
        {
            id: 'parole', arc: 'maison', icon: '🗣️', title: 'La parole',
            levels: [
                { title: 'La médisance', stages: [lesson('pa-medisance')] },
                { title: 'Le colportage', stages: [lesson('pa-colportage')] },
                { title: 'Blesser par la parole', stages: [lesson('pa-blesser')] },
                { title: 'La vérité', stages: [lesson('pa-verite')] }
            ],
            boss: { title: 'Garde ta langue', stages: [lesson(['pa-medisance', 'pa-colportage', 'pa-blesser', 'pa-verite'], BOSS_TAKE)] }
        },
        {
            id: 'famille', arc: 'maison', icon: '👪', title: 'Parents, maîtres et enfants',
            levels: [
                { title: 'Honorer ses parents', stages: [lesson('fa-parents')] },
                { title: 'Respecter les Sages', stages: [lesson('fa-sages')] },
                { title: 'Éduquer ses enfants', stages: [lesson('fa-enfants')] }
            ],
            boss: { title: 'De génération en génération', stages: [lesson(['fa-parents', 'fa-sages', 'fa-enfants'], BOSS_TAKE)] }
        }
    ];

    // Les îles : le Tanakh et l'histoire, rattachés au monde qu'ils éclairent, ouvertes quand ISLAND_OPENS_AFTER niveaux de ce monde sont réussis.
    // Elles pourront réutiliser les jeux existants (quiz de la paracha, verset en désordre, carte, Qui suis-je ?).
    var ISLANDS = [
        {
            id: 'ile-patriarches', parent: 'priere', icon: '⛺', title: 'Les Patriarches et la prière',
            levels: [
                { title: 'Les Patriarches en prière', stages: [lesson('pa-patriarches')] },
                { title: 'Les grandes prières de la Bible', stages: [lesson('pa-modeles')] }
            ],
            boss: { title: 'D’Avraham à Daniel', stages: [lesson(['pa-patriarches', 'pa-modeles'], BOSS_TAKE)] }
        },
        {
            id: 'ile-creation', parent: 'chabbat-accueil', icon: '🌍', title: 'La Création et le Chabbat',
            levels: [
                { title: 'Les six jours', stages: [lesson('cr-jours')] },
                { title: 'Le Chabbat dans la Torah', stages: [lesson('cr-torah')] }
            ],
            boss: { title: 'Le septième jour', stages: [lesson(['cr-jours', 'cr-torah'], BOSS_TAKE)] }
        },
        {
            id: 'ile-akeda', parent: 'tichri', icon: '🐏', title: 'La Akéda et Yona',
            levels: [
                { title: 'La Akéda', stages: [lesson('ak-akeda')] },
                { title: 'Le livre de Yona', stages: [lesson('ak-yona')] }
            ],
            boss: { title: 'Du mont Moriya à Ninive', stages: [lesson(['ak-akeda', 'ak-yona'], BOSS_TAKE)] }
        },
        {
            id: 'ile-desert', parent: 'souccot', icon: '☁️', title: 'Le désert et les nuées',
            levels: [
                { title: 'Quarante ans au désert', stages: [lesson('de-desert')] },
                { title: 'La joie de Souccot', stages: [lesson('de-temple')] }
            ],
            boss: { title: 'Sous les nuées de gloire', stages: [lesson(['de-desert', 'de-temple'], BOSS_TAKE)] }
        },
        {
            id: 'ile-hasmoneens', parent: 'hanouka', icon: '🛡️', title: 'Les Hasmonéens',
            levels: [
                { title: 'La révolte', stages: [lesson('hs-revolte')] },
                { title: 'Le sens de ’Hanouka', stages: [lesson('hs-sens')] }
            ],
            boss: { title: 'De Modiïn au Temple', stages: [lesson(['hs-revolte', 'hs-sens'], BOSS_TAKE)] }
        },
        {
            id: 'ile-esther', parent: 'pourim', icon: '👑', title: 'La Méguila d’Esther',
            levels: [
                { title: 'L’histoire d’Esther', stages: [lesson('e-histoire')] },
                { title: 'Le sens de Pourim', stages: [lesson('e-sens')] }
            ],
            boss: { title: 'Toute la Méguila', stages: [lesson(['e-histoire', 'e-sens'], BOSS_TAKE)] }
        },
        {
            id: 'ile-egypte', parent: 'pessah', icon: '🌊', title: 'La sortie d’Égypte',
            levels: [
                { title: 'De l’esclavage aux plaies', stages: [lesson('eg-plaies')] },
                { title: 'La sortie et la mer', stages: [lesson('eg-sortie')] }
            ],
            boss: { title: 'Des plaies à la mer Rouge', stages: [lesson(['eg-plaies', 'eg-sortie'], BOSS_TAKE)] }
        },
        {
            id: 'ile-sinai', parent: 'chavouot', icon: '⛰️', title: 'Le Sinaï et Ruth',
            levels: [
                { title: 'Au pied du Sinaï', stages: [lesson('si-sinai')] },
                { title: 'Le livre de Ruth', stages: [lesson('si-ruth')] }
            ],
            boss: { title: 'La Torah reçue', stages: [lesson(['si-sinai', 'si-ruth'], BOSS_TAKE)] }
        },
        {
            id: 'ile-temples', parent: 'jeunes', icon: '🏛️', title: 'Les deux Temples',
            levels: [
                { title: 'Le premier Temple', stages: [lesson('tp-premier')] },
                { title: 'Le second Temple', stages: [lesson('tp-second')] }
            ],
            boss: { title: 'Jérusalem, de la gloire à l’exil', stages: [lesson(['tp-premier', 'tp-second'], BOSS_TAKE)] }
        }
    ];

    var BY_ID = {};
    WORLDS.concat(ISLANDS).forEach(function (w) { BY_ID[w.id] = w; });

    function findWorld(id) { return BY_ID[id] || null; }
    function mainWorlds() { return WORLDS.slice(); }
    function islandsOf(world) { return ISLANDS.filter(function (i) { return i.parent === world.id; }); }
    function isPlayable(world) { return !!world && !world.soon && Array.isArray(world.levels) && world.levels.length > 0; }

    // Les niveaux d'un monde jouable, boss compris (le dernier) : [{ id, n, title, stages, boss }]. Un monde annoncé n'en a pas.
    function levelsOf(world) {
        if (!isPlayable(world)) return [];
        var out = world.levels.map(function (l, i) { return { id: world.id + '-' + (i + 1), n: i + 1, title: l.title, stages: l.stages, boss: false, world: world.id }; });
        out.push({ id: world.id + '-boss', n: out.length + 1, title: world.boss.title, stages: world.boss.stages, boss: true, world: world.id });
        return out;
    }

    // Le titre des niveaux, jouables ou annoncés.
    function levelTitles(world) {
        if (isPlayable(world)) return levelsOf(world).map(function (l) { return l.title; });
        return (world.levels || []).slice();
    }

    function findLevel(levelId) {
        var all = WORLDS.concat(ISLANDS);
        for (var i = 0; i < all.length; i++) {
            var levels = levelsOf(all[i]);
            for (var j = 0; j < levels.length; j++) if (levels[j].id === levelId) return { world: all[i], level: levels[j] };
        }
        return null;
    }

    // Les mondes dans l'ordre du Chemin, chacun suivi de ses îles.
    function worldsWithIslands() {
        var out = [];
        WORLDS.forEach(function (w) { out.push(w); islandsOf(w).forEach(function (i) { out.push(i); }); });
        return out;
    }

    // --- La progression ----------------------------------------------------------------------------------------------------------------------------
    // { v: 1, levels: { <niveau>: { stars, best, plays } }, skipped: [<monde>] } ; tout ce qui est mal formé est ignoré.
    function normalizeProgress(raw) {
        var out = { v: 1, levels: {}, skipped: [] };
        if (!raw || typeof raw !== 'object') return out;
        var levels = raw.levels && typeof raw.levels === 'object' ? raw.levels : {};
        Object.keys(levels).forEach(function (id) {
            var e = levels[id];
            if (!e || typeof e !== 'object') return;
            var stars = Math.max(0, Math.min(MAX_STARS, Math.floor(Number(e.stars) || 0)));
            out.levels[id] = { stars: stars, best: Math.max(0, Math.floor(Number(e.best) || 0)), plays: Math.max(0, Math.floor(Number(e.plays) || 0)) };
        });
        if (Array.isArray(raw.skipped)) out.skipped = raw.skipped.filter(function (id) { return typeof id === 'string' && BY_ID[id]; });
        return out;
    }

    function starsOf(progress, levelId) {
        var e = progress.levels[levelId];
        return e ? e.stars : 0;
    }

    // Les étoiles d'une partie : `found` bonnes réponses sur `total`.
    function starsFor(found, total) {
        if (!total) return 0;
        var ratio = found / total;
        var stars = 0;
        STAR_RATIOS.forEach(function (r, i) { if (ratio >= r - 1e-9) stars = i + 1; });
        return stars;
    }

    // Enregistre une partie : on garde le meilleur nombre d'étoiles et le meilleur score.
    function recordResult(progress, levelId, stars, score) {
        var out = normalizeProgress(progress);
        var e = out.levels[levelId] || { stars: 0, best: 0, plays: 0 };
        out.levels[levelId] = { stars: Math.max(e.stars, stars), best: Math.max(e.best, score || 0), plays: e.plays + 1 };
        return out;
    }

    // « Je connais déjà » : le monde suivant s'ouvre sans finir celui-ci (Monde 0 seulement).
    function skipWorld(progress, worldId) {
        var out = normalizeProgress(progress);
        var w = findWorld(worldId);
        if (w && w.skippable && out.skipped.indexOf(worldId) < 0) out.skipped.push(worldId);
        return out;
    }

    function worldStars(world, progress) {
        return levelsOf(world).reduce(function (sum, l) { return sum + starsOf(progress, l.id); }, 0);
    }
    function worldMaxStars(world) { return levelsOf(world).length * MAX_STARS; }
    function worldDone(world, progress) {
        var levels = levelsOf(world);
        return levels.length > 0 && starsOf(progress, levels[levels.length - 1].id) > 0;
    }
    // La médaille d'un monde (ou d'une île) : null tant que son dernier niveau (le boss) n'est pas réussi ; 'bronze' une fois réussi,
    // 'argent' avec 80 % de ses étoiles, 'or' avec toutes. Elle ne se perd pas : on garde toujours les meilleures étoiles.
    function worldMedal(world, progress) {
        if (!isPlayable(world) || !worldDone(world, progress)) return null;
        var stars = worldStars(world, progress), max = worldMaxStars(world);
        if (stars >= max) return 'or';
        return stars >= 0.8 * max ? 'argent' : 'bronze';
    }
    function levelsCleared(world, progress) {
        return levelsOf(world).filter(function (l) { return !l.boss && starsOf(progress, l.id) > 0; }).length;
    }

    // Un monde est ouvert : le premier, toujours ; un autre, quand le monde jouable qui le précède est fini (son boss réussi) ou passé (« je connais
    // déjà »). Les mondes annoncés ne comptent pas comme une étape : le monde jouable suivant s'ouvre après le dernier monde jouable fini.
    // `season` : l'identifiant du monde du moment (voir seasonOf), ouvert quoi qu'il arrive.
    function isWorldUnlocked(world, progress, season) {
        if (!isPlayable(world)) return false;
        if (world.parent) {
            var parent = findWorld(world.parent);
            return isWorldUnlocked(parent, progress, season) && levelsCleared(parent, progress) >= ISLAND_OPENS_AFTER;
        }
        if (season && season === world.id) return true;
        // Un monde déjà commencé (ouvert un temps comme monde du moment, par exemple) reste ouvert : la fête passée, on peut le finir.
        if (levelsOf(world).some(function (l) { return starsOf(progress, l.id) > 0; })) return true;
        var idx = WORLDS.indexOf(world);
        for (var i = idx - 1; i >= 0; i--) {
            var prev = WORLDS[i];
            if (!isPlayable(prev)) continue;
            return worldDone(prev, progress) || progress.skipped.indexOf(prev.id) >= 0;
        }
        return true;
    }

    // Un niveau est ouvert quand son monde l'est et que le niveau précédent est réussi (au moins une étoile).
    function isUnlocked(world, levelId, progress, season) {
        if (!isWorldUnlocked(world, progress, season)) return false;
        var levels = levelsOf(world);
        for (var i = 0; i < levels.length; i++) {
            if (levels[i].id === levelId) return i === 0 || starsOf(progress, levels[i - 1].id) > 0;
        }
        return false;
    }

    // Le niveau à jouer ensuite : le premier niveau ouvert et pas encore réussi, monde après monde ; null si tout est fait.
    function nextTarget(progress, season) {
        for (var i = 0; i < WORLDS.length; i++) {
            var w = WORLDS[i];
            if (!isWorldUnlocked(w, progress, season)) continue;
            var levels = levelsOf(w);
            for (var j = 0; j < levels.length; j++) {
                if (starsOf(progress, levels[j].id) === 0 && isUnlocked(w, levels[j].id, progress, season)) return { worldId: w.id, levelId: levels[j].id };
            }
        }
        return null;
    }

    // Le niveau à mettre en avant : celui du monde du moment s'il en reste un à réussir (la fête approche), sinon le suivant du Chemin.
    function focusTarget(progress, season) {
        var w = season ? findWorld(season) : null;
        if (w && isWorldUnlocked(w, progress, season)) {
            var levels = levelsOf(w);
            for (var i = 0; i < levels.length; i++) {
                if (starsOf(progress, levels[i].id) === 0 && isUnlocked(w, levels[i].id, progress, season)) return { worldId: w.id, levelId: levels[i].id, season: true };
            }
        }
        return nextTarget(progress, season);
    }

    // Les étoiles de tout le Chemin, îles comprises.
    function totalStars(progress) { return worldsWithIslands().reduce(function (s, w) { return s + worldStars(w, progress); }, 0); }
    function totalMaxStars() { return worldsWithIslands().reduce(function (s, w) { return s + worldMaxStars(w); }, 0); }

    // Le prochain niveau à jouer dans le même monde (ou la même île) après `levelId`, s'il est ouvert et pas encore réussi ; null sinon.
    function nextInWorld(levelId, progress, season) {
        var located = findLevel(levelId);
        if (!located) return null;
        var levels = levelsOf(located.world);
        var at = levels.map(function (l) { return l.id; }).indexOf(levelId);
        for (var i = at + 1; i < levels.length; i++) {
            if (starsOf(progress, levels[i].id) === 0) return isUnlocked(located.world, levels[i].id, progress, season) ? levels[i].id : null;
        }
        return null;
    }

    // --- Le monde du moment --------------------------------------------------------------------------------------------------------------------------
    // `feasts` : [{ id, fixed, last }] (js/hebrewCalendarCore.js, feastsOf, sur l'année en cours et la suivante) ; `today` : le jour (nombre de jours fixe).
    // Renvoie { worldId, feast, days, ongoing, playable } pour la fête la plus proche qui a un monde, si elle est dans moins de SEASON_LEAD_DAYS jours ou
    // en cours ; null sinon. `playable` : faux tant que le monde n'est qu'annoncé (l'écran peut alors dire « bientôt »).
    function seasonOf(feasts, today) {
        var best = null;
        (feasts || []).forEach(function (f) {
            var world = WORLDS.filter(function (w) { return w.feast === f.id || (w.alsoFeasts || []).indexOf(f.id) >= 0; })[0];
            if (!world) return;
            var last = typeof f.last === 'number' ? f.last : f.fixed;
            if (last < today) return;
            var days = f.fixed - today;
            if (days > SEASON_LEAD_DAYS) return;
            if (!best || f.fixed < best.fixed) best = { worldId: world.id, feast: f.id, fixed: f.fixed, days: Math.max(0, days), ongoing: days <= 0, playable: isPlayable(world) };
        });
        if (best) delete best.fixed;
        return best;
    }

    // --- Les questions d'un niveau ------------------------------------------------------------------------------------------------------------------
    function shuffle(list, rng) {
        var random = rng || Math.random;
        var out = list.slice();
        for (var i = out.length - 1; i > 0; i--) {
            var j = Math.floor(random() * (i + 1));
            var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        }
        return out;
    }

    // Une question rédigée, prête à jouer. Choix : { kind: 'choix', id, q, options: [{ label }], answer, explain, src, rite } (réponses mélangées).
    // Ordre : { kind: 'ordre', id, q, steps (le bon ordre), pool (les indices des étapes, mélangés), explain, src, rite }.
    function fromLesson(raw, rng) {
        if (raw.type === 'ordre') {
            var idx = raw.steps.map(function (s, i) { return i; });
            var pool = shuffle(idx, rng);
            // Jamais déjà dans l'ordre : on échange les deux premières si le hasard l'a voulu.
            if (pool.every(function (v, i) { return v === i; })) { pool[0] = 1; pool[1] = 0; }
            return { kind: 'ordre', id: raw.id, q: raw.q, steps: raw.steps.slice(), pool: pool, explain: raw.explain, src: raw.src, rite: raw.rite || null };
        }
        var order = shuffle(raw.choices.map(function (c, i) { return i; }), rng);
        return {
            kind: 'choix', id: raw.id, q: raw.q, options: order.map(function (i) { return { label: raw.choices[i] }; }),
            answer: order.indexOf(0), explain: raw.explain, src: raw.src, rite: raw.rite || null
        };
    }

    // Les questions d'un niveau, mélangées. `providers` : { <jeu>: function (section, take, rng) → questions au format de js/quizCore.js } ; un jeu
    // sans fournisseur est ignoré (le niveau reste jouable avec ses questions rédigées).
    function buildQuestions(level, rng, providers) {
        var out = [];
        (level.stages || []).forEach(function (stage) {
            if (stage.mode === 'lecon') {
                var pool = [];
                stage.sets.forEach(function (id) { var s = Lessons.set(id); if (s) pool = pool.concat(s.questions); });
                var picked = stage.take ? shuffle(pool, rng).slice(0, stage.take) : pool;
                picked.forEach(function (raw) { out.push(fromLesson(raw, rng)); });
            } else if (stage.mode === 'jeu') {
                var make = providers && providers[stage.game];
                var list = make ? make(stage.section, stage.take, rng) || [] : [];
                list.slice(0, stage.take).forEach(function (q, i) {
                    out.push({ kind: 'jeu', game: stage.game, id: stage.game + '-' + (q.id || i), raw: q, options: q.options, answer: q.answer });
                });
            }
        });
        return shuffle(out, rng);
    }

    // --- Une partie ------------------------------------------------------------------------------------------------------------------------------------
    var POINTS = 100;
    function createRun(levelId, questions) {
        return { levelId: levelId, questions: questions, index: 0, score: 0, found: 0, resolved: null, picked: null, results: [], over: !questions.length };
    }
    function current(run) { return run.questions[run.index] || null; }

    function settle(run, right, detail) {
        var q = current(run);
        run.resolved = right ? 'right' : 'wrong';
        if (right) { run.score += POINTS; run.found += 1; }
        run.results.push({ id: q.id, right: right, detail: detail });
        return [run.resolved];
    }

    // Une réponse à une question à choix (ou tirée d'un jeu) : l'indice de la proposition. ['right'], ['wrong'], ou [] si rien ne se passe.
    function answerChoice(run, choice) {
        var q = current(run);
        if (run.over || !q || run.resolved || q.kind === 'ordre' || !(choice >= 0 && choice < q.options.length)) return [];
        run.picked = choice;
        return settle(run, choice === q.answer, choice);
    }

    // Une réponse à une question « dans l'ordre » : la suite des indices d'étapes choisie, complète.
    function answerOrder(run, order) {
        var q = current(run);
        if (run.over || !q || run.resolved || q.kind !== 'ordre' || !Array.isArray(order) || order.length !== q.steps.length) return [];
        run.picked = order.slice();
        return settle(run, order.every(function (v, i) { return v === i; }), order.slice());
    }

    // Question suivante : ['done'] à la fin, [] sinon.
    function next(run) {
        if (run.over || !run.resolved) return [];
        run.resolved = null;
        run.picked = null;
        run.index += 1;
        if (run.index >= run.questions.length) { run.over = true; return ['done']; }
        return [];
    }

    // Le bilan d'une partie terminée : { stars, won, score, max, found, total, missed: [ids des questions ratées] }.
    function summary(run) {
        var total = run.questions.length;
        var stars = starsFor(run.found, total);
        return {
            stars: stars, won: stars > 0, score: run.score, max: total * POINTS, found: run.found, total: total,
            missed: run.results.filter(function (r) { return !r.right; }).map(function (r) { return r.id; })
        };
    }

    // « Revoir ce qu'on a vu » : la leçon de fin de niveau (comme dans HistoriAxe), proposée au bilan sans être imposée, et relisible depuis la carte.
    // `run` : la partie qui vient de se finir (ou rien, depuis la carte) ; `earned` : le niveau est réussi (la fiche est gagnée). Renvoie
    //   { levelId, boss, fiches: [{ levelId, title, fiche }], missed: [item], seen: [item] } :
    //   - fiches : ce qu'il faut retenir, seulement si le niveau est réussi : sa fiche ; au boss, celles de tous les niveaux du monde ;
    //   - missed : les questions ratées, dans l'ordre où elles sont venues ;
    //   - seen : toutes les questions de la partie ; sans partie, toutes celles du niveau (au boss, rien : les fiches du monde le résument).
    // Un item rédigé : { kind: 'choix' | 'ordre', id, q, answer (texte, ou liste des étapes pour « dans l'ordre »), explain, src, rite, missed } ;
    // un item tiré d'un jeu : { kind: 'jeu', id, game, raw, missed } (l'écran le décrit comme le jeu lui-même).
    function recapItem(q, missed) {
        if (q.kind === 'jeu') return { kind: 'jeu', id: q.id, game: q.game, raw: q.raw, missed: missed };
        var ordre = q.kind === 'ordre' || q.type === 'ordre';
        var answer = ordre ? q.steps.slice() : (q.options ? q.options[q.answer].label : q.choices[0]);
        return { kind: ordre ? 'ordre' : 'choix', id: q.id, q: q.q, answer: answer, explain: q.explain, src: q.src, rite: q.rite || null, missed: missed };
    }

    function recapOf(levelId, run, earned) {
        var located = findLevel(levelId);
        if (!located) return null;
        var level = located.level;
        var fiches = [];
        if (earned) {
            (level.boss ? levelsOf(located.world).filter(function (l) { return !l.boss; }) : [level]).forEach(function (l) {
                var f = Lessons.fiche(l.id);
                if (f) fiches.push({ levelId: l.id, title: l.title, fiche: f });
            });
        }
        var seen = [];
        if (run && run.levelId === levelId) {
            run.results.forEach(function (r, i) { if (run.questions[i]) seen.push(recapItem(run.questions[i], !r.right)); });
        } else if (!level.boss) {
            level.stages.forEach(function (stage) {
                if (stage.mode !== 'lecon') return;
                stage.sets.forEach(function (id) { var set = Lessons.set(id); if (set) set.questions.forEach(function (q) { seen.push(recapItem(q, false)); }); });
            });
        }
        return { levelId: levelId, boss: !!level.boss, fiches: fiches, missed: seen.filter(function (x) { return x.missed; }), seen: seen };
    }

    // Les fiches que le joueur a gagnées (niveaux réussis qui en ont une), dans l'ordre du Chemin : [{ levelId, world, title, fiche }].
    function earnedFiches(progress) {
        var out = [];
        worldsWithIslands().forEach(function (w) {
            levelsOf(w).forEach(function (l) {
                var f = Lessons.fiche(l.id);
                if (f) out.push({ levelId: l.id, world: w, title: l.title, fiche: f, earned: starsOf(progress, l.id) > 0 });
            });
        });
        return out;
    }

    return {
        recapOf: recapOf,
        MAX_STARS: MAX_STARS, BOSS_TAKE: BOSS_TAKE, SEASON_LEAD_DAYS: SEASON_LEAD_DAYS, ISLAND_OPENS_AFTER: ISLAND_OPENS_AFTER, STAR_RATIOS: STAR_RATIOS, POINTS: POINTS,
        ARCS: ARCS, WORLDS: WORLDS, ISLANDS: ISLANDS,
        findWorld: findWorld, mainWorlds: mainWorlds, islandsOf: islandsOf, isPlayable: isPlayable, levelsOf: levelsOf, levelTitles: levelTitles, findLevel: findLevel, worldsWithIslands: worldsWithIslands, nextInWorld: nextInWorld,
        normalizeProgress: normalizeProgress, starsOf: starsOf, starsFor: starsFor, recordResult: recordResult, skipWorld: skipWorld,
        worldStars: worldStars, worldMaxStars: worldMaxStars, worldDone: worldDone, worldMedal: worldMedal, levelsCleared: levelsCleared,
        isWorldUnlocked: isWorldUnlocked, isUnlocked: isUnlocked, nextTarget: nextTarget, focusTarget: focusTarget, totalStars: totalStars, totalMaxStars: totalMaxStars,
        seasonOf: seasonOf, shuffle: shuffle, fromLesson: fromLesson, buildQuestions: buildQuestions,
        createRun: createRun, current: current, answerChoice: answerChoice, answerOrder: answerOrder, next: next, summary: summary, earnedFiches: earnedFiches
    };
}));
