// =========================================================================
// === LES DONNÉES DES JEUX DANS LA LANGUE CHOISIE ===
// =========================================================================
// Lu après les règles et les données des jeux, avant les écrans. Rien en français. Les listes fixes sont traduites une fois, sur place (translateGameData,
// js/app/translations.js, textes de ui/<langue>-jeux.js) ; ce qu'une partie assemble elle-même (« Le bon ordre », « Commandements ») l'est à sa création, dans son écran.
if (UI_LANG !== LanguageCore.BASE) {
    translateDictionaries();
    translateGlossary();
    // Les fiches des Sages du dictionnaire du Talmud : noms (et ceux cités comme maîtres, disciples ou sous un sigle), époques et notices.
    const sage = v => translationGame('gemara', v);
    GemaraCore.SAGES.forEach(a => {
        ['name', 'period', 'bio'].forEach(f => { a[f] = sage(a[f]); });
        a.masters = a.masters.map(sage);
        a.disciples = a.disciples.map(sage);
        a.frKeys = a.frKeys.concat(LexiconCore.normalizeFrench(a.name));
        a.bioWords = LexiconCore.normalizeFrench(a.bio).split(' ');
    });
    GemaraCore.ABBREVIATIONS.forEach(b => { b.sages = b.sages.map(sage); });
    translateGameData('catalog', [GamesCatalog.SECTIONS, GamesCatalog.GAMES], ['title', 'fr', 'desc', 'card', 'kw', 'q', 'chips', 'items']);
    translateGameData('mishkanGame', [MishkanGameCore.STEPS, MishkanGameCore.END, MishkanGameCore.NOTES, MishkanGameCore.RAMP], ['sky', 'tents', 'flock', 'moise', 'name', 'hint', 'ask', 'where', 'short', 'text', 'label', 'holy', 'parokhet', 'inner', 'incense']);
    MishkanGameCore.CAMPS.forEach(c => { ['name', 'prince'].forEach(f => { if (c[f]) c[f] = translationGame('mishkanGame', c[f]); }); });
    MishkanGameCore.STEPS.concat(MishkanGameCore.END).forEach(s => { s.ref = translationCite(s.ref); });
    const way = AliyaGameCore, stops = way.HALTS.concat(way.VISIT, Object.values(way.NOTES), way.PLANTS, way.FIELD, way.BASKET, way.END);
    translateGameData('aliyaGame', stops, ['name', 'text', 'hint', 'go', 'title', 'ask', 'act', 'tied', 'kidAsk', 'kidText']);
    stops.forEach(s => { if (s.ref) s.ref = translationCite(s.ref); });
    const kippur = KippurGameCore;
    translateGameData('kippurGame', [kippur.CHAPTERS, kippur.MOVES, kippur.COUNT, kippur.PARADE, kippur.LOTS], ['name', 'text', 'end', 'title', 'ask', 'hint', 'act', 'go', 'choices', 'items', 'source']);
    translateGameData('kippurGame', [kippur.MOVE_HINTS], Object.keys(kippur.MOVE_HINTS));
    kippur.CHAPTERS.forEach(c => c.steps.forEach(s => { if (s.ref) s.ref = translationCite(s.ref); }));
    const crossing = SeaGameCore;
    crossing.VERSES.concat(crossing.REFRAIN).forEach(v => { v.text = v.en; });      // les versets : la JPS, déjà dans les règles du jeu
    translateGameData('seaGame', [crossing.CHAPTERS, crossing.WADE], ['name', 'text', 'title', 'ask', 'hint', 'act', 'choices']);
    translateGameData('seaGame', crossing.VERSES, ['note']);
    crossing.CHAPTERS.forEach(c => c.steps.forEach(s => { s.ref = translationCite(s.ref).replace('Sota ', 'Sotah '); }));
    crossing.VERSES.forEach(v => { v.ref = translationCite(v.ref); });
    const giving = SinaiGameCore;
    translateGameData('sinaiGame', [giving.CHAPTERS, giving.GIFT, giving.TEN, giving.TRIBES], ['name', 'text', 'title', 'ask', 'hint', 'act', 'choices']);
    giving.CHAPTERS.forEach(c => c.steps.concat(c.id === 'morning' ? giving.GIFT : []).forEach(s => { s.ref = translationCite(s.ref).replace('Midrach, ', 'Midrash, ').replace('Pirkei deRabbi Eliézer', 'Pirkei deRabbi Eliezer').replace(/^Sota /, 'Sotah '); }));
    translateGameData('who', WhoGameCore.PEOPLE.filter(p => p.section === 'bible'), ['fr', 'clues']);
    translateGameData('sages', WhoGameCore.PEOPLE.filter(p => p.section !== 'bible'), ['fr', 'clues']);
    translateGameData('library', [AuthorGameCore.AUTHORS, LibraryCore.ERAS, LibraryCore.WORKS], ['name', 'fr', 'author', 'place', 'desc']);
    translateGameData('library', LibraryCore.GENRES, ['fr']);
    translateGameData('trades', [MetiersCore.TYPES, MetiersCore.FICHES], ['fr', 'job', 'when', 'src', 'story', 'lesson']);
    translateGameData('gematria', GematriaExamples.THEMES, ['label']);
    translateGameData('gematria', GematriaExamples.LIST, ['title', 'note', 'source']);
    translateGameData('gematria', GematriaExamples.LIST.map(e => e.words), ['tr', 'fr']);
    translateGameData('trades', [MetiersCore.CATEGORIES, MetiersCore.ERAS], ['fr']);
    translateGameData('chain', [TransmissionCore.SAGES, TransmissionCore.EDGES], ['fr', 'src', 'courant']);
    translateGameData('chain', TransmissionCore.HASS_COURANTS, ['label']);
    translateGameData('purity', PurityGameCore.ITEMS, ['fr', 'why', 'ref']);
    translateGameData('map', MapGameCore.RIVERS, ['fr']);
    translateGameData('wheel', CalendarWheel.CALENDARS, ['title', 'short', 'intro', 'months', 'name', 'when', 'explain']);
    translateGameData('path', [PathCore.ARCS, PathCore.WORLDS, PathCore.ISLANDS], ['title']);
    // Les questions et les résumés du Chemin (aussi au Défi du jour) : `lessons`, par identifiant. Le bon choix reste le premier ; une question dont le nombre de choix ne va pas reste en français.
    const lessons = (uiPack() || {}).lessons;
    if (lessons) {
        const source = item => { if (item.src) item.src = lessons.src[item.src] || item.src; };
        Object.keys(PathLessons.SETS).forEach(id => {
            const set = PathLessons.SETS[id];
            set.title = lessons.sets[id] || set.title;
            set.questions.forEach(q => {
                const text = lessons.q[q.id], list = q.steps ? 'steps' : 'choices';
                source(q);
                if (!text || text[1].length !== q[list].length) return;
                q.q = text[0];
                q[list] = text[1];
                if (q.explain) q.explain = text[2];
            });
        });
        Object.keys(PathLessons.FICHES).forEach(id => {
            const card = PathLessons.FICHES[id], points = lessons.fiches[id];
            source(card);
            if (points && points.length === card.points.length) card.points = points;
        });
    }
    // Les noms des livres dans les jeux de versets ; `hide` : ceux que les résumés masquent.
    translateGameData('books', { list: TorahRefs.BOOK_NAMES }, ['list']);
    translateGameData('books', [NakhRefs.GROUPS, NakhRefs.BOOKS], ['fr', 'hide']);
    const L = LettersCore;
    translateGameData('vowels', L.VOWELS, ['tr', 'trAsh']);
    translateGameData('letters', [L.LETTERS, L.GROUPS, L.WORDS, L.LESSONS, L.VOWELS, L.VOWEL_GROUPS, L.RASHI, L.RASHI_GROUPS, L.RASHI_WORDS, L.CURSIVE, L.CURSIVE_GROUPS, L.CURSIVE_WORDS],
        ['name', 'note', 'tips', 'fr', 'how', 'title', 'intro']);
    translateGameData('readings', [L.LETTERS, L.WORDS, L.RASHI_WORDS, L.CURSIVE_WORDS, L.SYLLABLE_WORDS], ['tr', 'trAsh']);
    // Les bénédictions : l'aliment tel que l'écran des bénédictions le nomme (sa liste `foods`), sauf les noms abrégés du jeu.
    BlessGameCore.ORDER.forEach(b => BlessGameCore.foodsOf(b).forEach(f => { f.shown = f.shown === f.name ? benFood({ id: f.id, n: f.name }).n : translationGame('foods', f.shown); }));
    // « vers 140–160 », « auteur : 1040–1105 »
    const dating = LibraryCore.dating;
    LibraryCore.dating = work => dating(work).replace(/^(auteur contemporain|auteur mort en |auteur\u00a0: )|vers /g, text => translationGame('library', text));
}
