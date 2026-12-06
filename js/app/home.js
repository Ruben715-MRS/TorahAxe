// =========================================================================
// === L'ACCUEIL DE TORAHAXE : quatre onglets ===
// =========================================================================
// Aujourd'hui (la prière de l'heure, les horaires, la paracha, l'étude du jour), Étude (les textes et les dictionnaires),
// Explorer (les maîtres, les lieux, les lois) et Jouer (jeux par thème, frises, récits). Tout part d'un seul catalogue, HOME_ENTRIES :
// les onglets, la recherche et les raccourcis lisent la même liste. Les mots hébreux des tuiles sont ceux du catalogue.
// Rien n'est construit avec du HTML : seulement des nœuds DOM (createElement, textContent).

const HOME_PROMO_URL = 'https://apps.apple.com/fr/app/historiaxe/id6827736918';
const HOME_PROMOS = {
    tools: 'Vous aimez ces outils ? Retrouvez le même esprit pour toute l\'Histoire (convertisseurs, calendriers, cartes…) en téléchargeant HistoriAxe !',
    jouer: 'Vous aimez ces jeux, ces frises et ces récits ? Découvrez-en bien d\'autres, dans tous les domaines et de toutes les époques, en téléchargeant HistoriAxe !'
};

const homeTool = (id) => () => openTool(id, 'screen-main');

// he : le mot de la tuile ; fr : son nom ; desc : la ligne d'explication ; kw : mots de plus pour la recherche ; run : ce qui s'ouvre.
const HOME_ENTRIES = {
    siddur: { he: 'סידור', fr: 'Siddour', desc: 'Séfarade, ashkénaze ou \'Habad : Chaharit, Minha, Arvit, Birkat haMazon, Omer…', kw: 'prière priere tefila séfarade sefarade ashkénaze ashkenaze habad loubavitch rite', run: homeTool('siddur') },
    zmanim: { he: 'זמנים', fr: 'Horaires', desc: 'Les horaires du jour pour n\'importe quel lieu : aube, Chéma, Minha, coucher, Chabbat', kw: 'horaires bougies coucher soleil daf yomi', run: homeTool('zmanim') },
    kotel: { he: 'כותל', fr: 'Kotel', desc: 'La boussole : la direction de Jérusalem depuis chez vous', kw: 'boussole jérusalem direction mizrah', run: homeTool('kotel') },
    tanakh: { he: 'תנ״ך', fr: 'Tanakh', desc: 'Les 24 livres, verset par verset, avec Rachi', kw: 'bible torah prophètes écrits haftara psaumes', run: homeTool('tanakh') },
    michna: { he: 'משנה', fr: 'Michna', desc: 'Les 63 traités en hébreu, avec Rambam, Bartenura, Tosafot Yom Tov…', kw: 'mishna mishnah bartenura rambam tosafot yom tov melekhet shelomoh tiferet israel gra rash traités ordres zeraim moed nashim nezikin kodashim tohorot avot', run: homeTool('michna') },
    talmud: { he: 'תלמוד', fr: 'Talmud', desc: 'Les 37 traités de la Guémara en araméen vocalisé, avec Rachi et Tossafot', kw: 'guemara gemara talmud bavli babylone berakhot daf amoud araméen', run: homeTool('talmud') },
    torahReader: { he: 'תיקון', fr: 'Tikkoun', desc: 'Le rouleau de la Torah, paracha après paracha', kw: 'torah rouleau paracha tikkun sefer', run: homeTool('torahReader') },
    commandments: { he: 'מצוות', fr: 'Commandements et principes', desc: 'Lois de Noé, dix plaies, Décalogue, 613 mitsvot, principes de foi, avec leurs sources', kw: 'commandements 613 décalogue noah avot plaies égypte', run: homeTool('commandments') },
    messiah: { he: 'משיח', fr: 'Machiah', desc: 'Qui est-il, comment le reconnaître, les étapes de sa venue, la résurrection des morts', kw: 'messie machiah mashiach moshiach messianique rambam melakhim gog magog elie eliyahou résurrection techiyat hametim monde à venir olam haba treize principes foi david temple rédemption guéoula', run: homeTool('messiah') },
    library: { he: 'ספרים', fr: 'Bibliothèque', desc: 'Qui a écrit quoi, quand et où : Michna, Talmud, Midrach, Kabbale', kw: 'livres auteurs talmud midrach', run: homeTool('library') },
    kevarim: { he: 'קברים', fr: 'Tombeaux', desc: 'Les kevarim et hilloulot de 244 grands maîtres, sur un planisphère', kw: 'tombeau tombe kever kevarim hilloula tsadik tsadikim carte pèlerinage cimetière', run: homeTool('kevarim') },
    letters: { he: 'אלף־בית', fr: 'Lire l\'hébreu', desc: 'Apprendre à lire pas à pas : l\'alphabet, les lettres qui se ressemblent, les voyelles, les premiers mots, l\'écriture Rachi', kw: 'rachi rashi écriture alphabet voyelles nekoudot nikoud kamats patah syllabes mots lettres alef bet lire lecture hébreu apprendre débutant néophyte débuter transcription prononciation lettres finales rachi écriture', run: homeTool('letters') },
    lexicon: { he: 'עברית', fr: 'Hébreu', desc: '2 000 mots de la Bible, dans les deux sens, avec leur racine', kw: 'dictionnaire français hébreu vocabulaire racine', run: homeTool('lexicon') },
    glossary: { he: 'מילון', fr: 'Glossaire', desc: 'Chabbat, rabbin, Hallel, karet… : plus de 400 mots de la vie juive, avec leurs liens vers l\'app', kw: 'glossaire lexique vocabulaire mots définition termes vie juive chabbat rabbin hallel kaddich cacherout zimoun erets israel', run: homeTool('glossary') },
    gemara: { he: 'ארמית', fr: 'Araméen', desc: 'Le vocabulaire de la Guémara, ses abréviations et ses sages', kw: 'dictionnaire guemara talmud vocabulaire', run: homeTool('gemara') },
    gematria: { he: 'גימטריה', fr: 'Guématria', desc: 'La valeur des lettres d\'un mot, en quatre modes de calcul', kw: 'valeur lettres nombres', run: homeTool('gematria') },
    genealogy: { he: 'תולדות', fr: 'Généalogie', desc: 'D\'Adam aux rois et aux prophètes, dans un seul arbre', kw: 'arbre adam abraham rois juges prophètes nations', run: homeTool('genealogy') },
    transmission: { he: 'חכמים', fr: 'Sages', desc: 'De Moïse à nos jours : qui a reçu la Torah de qui', kw: 'maîtres chaîne transmission michna gueonim richonim', run: homeTool('transmission') },
    hassidout: { he: 'חסידות', fr: 'Hassidout', desc: 'Du Baal Chem Tov à nos jours : les maîtres et les dynasties', kw: 'hassidisme baal chem tov rabbi', run: homeTool('hassidout') },
    biblical: { he: 'מפות', fr: 'Cartes', desc: 'Sept cartes du Levant biblique : Abraham, le désert, les tribus, les royaumes', kw: 'cartes géographie levant désert tribus', run: homeTool('biblical') },
    chronologie: { he: 'סדר עולם', fr: 'Chronologie', desc: 'Époques, prophètes, juges et rois, Michkan et Temple, sur une seule frise', kw: 'frise temps dates histoire seder olam juges rois prophètes années hébraïques civiles michkan temple', run: homeTool('chronologie') },
    mishkan: { he: 'משכן', fr: 'Temple', desc: 'Le Tabernacle, ses ustensiles, les vêtements des prêtres et les Temples', kw: 'michkan mikdash tabernacle temple jérusalem', run: homeTool('mishkan') },
    hebrewCalendar: { he: 'לוח', fr: 'Calendrier', desc: 'Convertir une date, les fêtes de l\'année, les mois et la règle du calendrier', kw: 'fêtes dates conversion mois année hébraïque', run: homeTool('hebrewCalendar') },
    korbanot: { he: 'קרבנות', fr: 'Sacrifices', desc: 'Les korbanot : qui offre quoi, quand et combien', kw: 'offrandes korbanot temple', run: homeTool('korbanot') },
    tsaraat: { he: 'צרעת', fr: 'Plaies', desc: 'La Tsaraat pas à pas : peau, vêtements, maisons, purification', kw: 'lèpre tsaraat cohen pureté', run: homeTool('tsaraat') },
    statuts: { he: 'עריות', fr: 'Unions', desc: 'Statuts et unions permises : cohen, lévi, mamzer, guer…', kw: 'statuts mariage mamzer cohen halal guer', run: homeTool('statuts') },
    foodlaws: { he: 'כשרות', fr: 'Cacherout', desc: 'Les animaux purs et impurs, les mélanges interdits', kw: 'casher kasher aliments sauterelles oiseaux poissons', run: homeTool('foodlaws') },
    benedictions: { he: 'ברכות', fr: 'Bénédictions', desc: 'Quelle bénédiction dire sur quel aliment : 582 aliments, avec les notes (Beth Loubavitch)', kw: 'bracha berakha brakha berakhot aliment manger boire haets haadama mezonot chehakol hamotsi haguafen fruit légume pain vin birkhot hanehenin', run: homeTool('benedictions') },
    specialReadings: { he: 'קריאות', fr: 'Lectures', desc: 'Torah, maftir et haftara des fêtes, des jeûnes et des Chabbatot spéciaux, avec le découpage en montées', kw: 'lectures spéciales lecture torah maftir haftara haftarot montées aliyot aliyah roch hodech roch hachana kippour souccot hol hamoed hochaana rabba chemini atseret simhat torah hanouca dix tevet chekalim zakhor para hahodech hagadol pourim jeûne guedalia esther pessah chavouot tamouz ticha beav tikkoun', run: homeTool('specialReadings') },
    periods: { he: 'זמנים', fr: 'Périodes', desc: 'Chabbat, fêtes, Omer, Trois Semaines, jeûnes : ce qui est interdit, permis ou obligatoire, selon votre rite', kw: 'chabbat chabbath shabbat roch hodech rosh chodesh pessah pessah souccot chavouot hanouka pourim roch hachana kippour omer ben hametsarim trois semaines tamouz av tisha tichabav jeune interdit permis deuil coutumes musique coiffure cheveux barbe mariage viande vin hamets kitniyot rite', run: homeTool('periods') },
    measures: { he: 'מידות', fr: 'Mesures', desc: 'Poids, volumes, distances et monnaies de la Bible', kw: 'coudée poids volumes monnaies chékel', run: homeTool('measures') },
    personalDates: { he: 'תאריכים', fr: 'Dates personnelles', desc: 'Hazkara, anniversaires hébraïques, bar et bat-mitsva, avec rappels', kw: 'hazkara azkara yahrzeit yartzeit yahrtzeit anniversaire décès naissance bar mitsva bat mitsva date hébraïque rappel notification', run: () => openDates('screen-main') },
    progress: { he: 'התקדמות', fr: 'Ma progression', desc: 'Série de jours, niveaux par domaine et badges', kw: 'progression série jours niveaux badges statistiques succès', ex: { kind: 'bars', q: 'Série · niveaux · badges' }, run: () => openProgress('screen-main') },
    frCivile: { he: 'דורות', fr: 'Peuple juif, années civiles', desc: 'Placez les événements sur la frise, en années civiles', kw: 'frise histoire chronologie', ex: { kind: 'timeline', years: ['70', '1492', '1948'] }, run: () => playFriseTheme('thm_histoire_juive_civile') },
    frHebraique: { he: 'דורות', fr: 'Peuple juif, années hébraïques', desc: 'Les mêmes événements, datés selon le calendrier hébraïque', kw: 'frise histoire chronologie', ex: { kind: 'timeline', years: ['3830', '5252', '5708'] }, run: () => playFriseTheme('thm_histoire_juive_hebraique') },
    frHassidisme: { he: 'חסידים', fr: 'Histoire du hassidisme', desc: 'Du Baal Chem Tov à nos jours : maîtres, dynasties, grandes dates', kw: 'frise hassidisme chronologie', ex: { kind: 'timeline', years: ['1760', '1772', '1812'] }, run: () => playFriseTheme('thm_histoire_hassidisme') },
    frIsrael: { he: 'ישראל', fr: 'État d\'Israël', desc: 'Des origines antiques à aujourd\'hui : fondation, guerres, construction nationale', kw: 'frise israël chronologie', ex: { kind: 'timeline', years: ['1897', '1948', '1967'] }, run: () => playFriseTheme('thm_isr') },
    reDreyfus: { he: 'דרייפוס', fr: 'L\'affaire Dreyfus', desc: 'Douze ans pour la vérité (1894-1906)', kw: 'récit histoire france', ex: { kind: 'book', range: '1894–1906' }, run: () => openRecit('affaire-dreyfus', 'screen-main') },
    re1948: { he: 'תש״ח', fr: 'Création de l\'État d\'Israël', desc: 'Deux peuples, une terre, une guerre (1881-1949)', kw: 'récit histoire 1948', ex: { kind: 'book', range: '1881–1949' }, run: () => openRecit('israel-1948', 'screen-main') },
    reBarKokhba: { he: 'בר כוכבא', fr: 'Révolte de Bar Kokhba', desc: 'La dernière guerre des Juifs contre Rome (132-135)', kw: 'récit histoire rome', ex: { kind: 'book', range: '132–135' }, run: () => openRecit('bar-kokhba', 'screen-main') },
    reEspagne: { he: 'גירוש ספרד', fr: 'Expulsion d\'Espagne', desc: 'La fin de Sefarad (1391-1492)', kw: 'récit histoire espagne sefarad séfarade inquisition marranes conversos 1492', ex: { kind: 'book', range: '1391–1492' }, run: () => openRecit('espagne-1492', 'screen-main') }
};

// Les jeux viennent du catalogue (js/gamesCatalog.js) : une ligne là-bas = une entrée ici (accueil, recherche, raccourcis). La fonction d'ouverture est cherchée au moment du clic.
function homeOpenGame(game) {
    const open = typeof globalThis[game.open] === 'function' ? globalThis[game.open] : null;
    if (open) open.apply(null, ['screen-main'].concat(game.args || []));
}
GamesCatalog.GAMES.forEach(game => {
    if (game.home !== false) HOME_ENTRIES[game.id] = { he: game.he, fr: game.fr, desc: game.desc, kw: game.kw, ex: game.ex, run: () => homeOpenGame(game) };
});

// Les sections de chaque onglet (sauf Aujourd'hui, qui est calculé). `as` : « tiles » (tuiles à mot hébreu) ou « rows » (lignes avec description).
const HOME_LAYOUT = {
    etude: [
        { title: 'Textes', as: 'tiles', cols: 2, ids: ['torahReader', 'tanakh', 'michna', 'talmud'] },
        { title: 'Autour des textes', as: 'rows', ids: ['commandments', 'messiah', 'library', 'glossary', 'letters', 'lexicon', 'gemara', 'gematria'] }
    ],
    explorer: [
        { title: 'Maîtres et lignées', as: 'tiles', cols: 2, ids: ['genealogy', 'transmission', 'hassidout', 'kevarim'] },
        { title: 'Lieux et temps', as: 'tiles', cols: 2, ids: ['chronologie', 'biblical', 'mishkan', 'hebrewCalendar'] },
        { title: 'Lois et pratique', as: 'tiles', cols: 3, ids: ['korbanot', 'tsaraat', 'statuts', 'foodlaws', 'benedictions', 'periods', 'specialReadings', 'measures', 'kotel', 'personalDates'] },
        { promo: 'tools' }
    ],
    // Les jeux sont rangés par thème (Hébreu, Tanakh, Sages, Halakha, Histoire) : un jeu de plus = un id dans la bonne section. Une section sans jeu n'est
    // pas affichée (homeSection).
    jouer: [
        // Les rayons de jeux viennent du catalogue (GamesCatalog.SECTIONS) ; « Chaque jour » y ajoute la progression, qui n'est pas un jeu.
        ...GamesCatalog.SECTIONS.map(sec => {
            const ids = GamesCatalog.inSection(sec.id).map(g => g.id);
            if (sec.id === 'chemin') return { id: sec.id, title: sec.title, as: 'banner', ids: ids, subs: () => ({ path: typeof pathHomeDesc === 'function' ? pathHomeDesc() : HOME_ENTRIES.path.desc }) };
            if (sec.id !== 'daily') return { id: sec.id, title: sec.title, as: 'games', ids: ids };
            return { id: sec.id, title: sec.title, as: 'games', ids: ids.concat('progress'), subs: () => ({ dailygame: homeDailyDesc(), review: homeReviewDesc(), progress: homeProgressDesc() }) };
        }),
        { id: 'histoire', title: 'Histoire : frises', as: 'games', ids: ['frCivile', 'frHebraique', 'frHassidisme', 'frIsrael'] },
        { id: 'histoire', title: 'Histoire : récits', as: 'games', ids: ['reBarKokhba', 'reEspagne', 'reDreyfus', 're1948'] },
        { promo: 'jouer' }   // le seul encart de l'onglet, tout en bas
    ]
};

const HOME_ICONS = {
    hanouka: '<path d="M12 3v18M8 22h8M2 7v4c0 5 20 5 20 0V7M4.5 7v4c0 3.5 15 3.5 15 0V7M7 7v4c0 2 10 2 10 0V7M9.5 7v4c0 .7 5 .7 5 0V7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>',
    language: '<path d="M3 5h12M9 3v2M5 5c0 5 4 9 9 11M13 5c0 5-4 9-9 11M14 21l4-10 4 10M15.5 18h5"/>',
    settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M8 15h2M14 15h2"/>',
    today: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2M2 21h20"/>',
    etude: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>',
    explorer: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    jouer: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="0.9"/><circle cx="15" cy="9" r="0.9"/><circle cx="12" cy="12" r="0.9"/><circle cx="9" cy="15" r="0.9"/><circle cx="15" cy="15" r="0.9"/>'
};
const HOME_TABS = [
    { id: 'today', label: 'Aujourd\'hui' },
    { id: 'etude', label: 'Étude' },
    { id: 'explorer', label: 'Explorer' },
    { id: 'jouer', label: 'Jouer' }
];

let homeTab = 'today';
let homeQuery = '';
const homeScroll = {};
// Garder les volets ouverts lors des mises à jour de la date, des données ou de l'heure.
const homeDisclosures = {};

// --- Grands écrans : 1 colonne sur iPhone, 2 sur iPad en portrait, 3 en paysage (mêmes seuils que --page-max, css/home.css). ---
const HOME_WIDE = typeof window !== 'undefined' && window.matchMedia
    ? [window.matchMedia('(min-width: 700px)'), window.matchMedia('(min-width: 1200px)')]
    : [];
function homeColumnsCount() {
    if (HOME_WIDE[1] && HOME_WIDE[1].matches) return 3;
    return HOME_WIDE[0] && HOME_WIDE[0].matches ? 2 : 1;
}
let homeCountdownState = null;
let homeSchedulePosition = null;
let homeParasha = null;        // { calendar, parashot } une fois chargés
let homeParashaLoading = false;
let homeHil = null;            // les hilloulot, une fois chargées
let homeHilLoading = false;

function hEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function hButton(className, onclick) {
    const b = hEl('button', className);
    b.type = 'button';
    b.onclick = onclick;
    return b;
}

function homeIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('home-icon');
    svg.innerHTML = HOME_ICONS[name]; // uniquement les tracés constants de ce fichier
    return svg;
}

function homeDisclosure(id, title, icon, description) {
    const details = hEl('details', 'home-disclosure');
    details.id = 'home-disclosure-' + id;
    // Sur iPad, la place ne manque pas : l'étude du jour (et, en paysage, les jeux) s'ouvre d'elle-même, tant qu'on ne l'a pas refermée.
    details.open = id in homeDisclosures ? !!homeDisclosures[id] : homeColumnsCount() >= (id === 'games' ? 3 : 2);
    const summary = hEl('summary');
    if (icon) summary.appendChild(homeIcon(icon));
    const text = hEl('span', 'home-summary-text');
    text.appendChild(hEl('span', 'home-summary-title', title));
    if (description) text.appendChild(hEl('span', 'home-summary-description', description));
    summary.appendChild(text);
    details.appendChild(summary);
    details.addEventListener('toggle', () => {
        if (details.isConnected) homeDisclosures[id] = details.open;
    });
    return details;
}

// --- Entrée ----------------------------------------------------------------------------------------------------------------------------------
function homeInit() {
    const tabs = document.getElementById('home-tabs');
    if (!tabs) return;
    HOME_TABS.forEach(tab => {
        const b = hButton('home-tab', () => homeSelectTab(tab.id));
        b.id = 'home-tab-' + tab.id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'home-pane');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = HOME_ICONS[tab.id];   // constantes de ce fichier : aucun texte extérieur
        b.appendChild(svg);
        b.appendChild(document.createTextNode(tab.label));
        tabs.appendChild(b);
    });
    homeRender();
    // L'onglet « Aujourd'hui » vit avec l'heure : on le recalcule chaque minute tant qu'il est à l'écran.
    setInterval(() => { if (homeVisible() && homeTab === 'today') homeRender(true); }, 60000);
    // Seuls le texte et la couleur du compteur changent chaque seconde ; pas de
    // reconstruction de l'accueil, pour garder le focus et les volets ouverts.
    setInterval(homeCountdownTick, 1000);
    window.addEventListener('resize', () => homeScheduleEdges(document.querySelector('.home-schedule .home-times')));
    // On tourne l'iPad (ou on redimensionne la fenêtre) : l'accueil se recompose en 1, 2 ou 3 colonnes.
    HOME_WIDE.forEach(m => m.addEventListener('change', () => { if (homeVisible()) homeRender(true); }));
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && homeVisible() && homeTab === 'today') homeRender(true);
    });
}

function homeVisible() {
    const screen = document.getElementById('screen-main');
    return !!screen && !screen.classList.contains('hidden');
}

// Appelé par showScreen('screen-main') : on retrouve l'onglet laissé, remis à jour.
function homeRefresh() {
    homeRender(true);
}

function homeSelectTab(id) {
    const pane = document.getElementById('home-pane');
    if (pane) homeScroll[homeTab] = pane.scrollTop;
    homeTab = id;
    homeQuery = '';
    homeRender(true);
}

function homeRender(keepScroll) {
    const pane = document.getElementById('home-pane');
    const content = document.getElementById('home-content');
    if (!pane || !content) return;
    const top = keepScroll ? (pane.scrollTop || homeScroll[homeTab] || 0) : 0;
    // la recherche garde le focus pendant la frappe : on ne reconstruit pas le champ
    const typing = document.activeElement && document.activeElement.id === 'home-search-input';
    toolClear(content);
    content.classList.toggle('is-today', homeTab === 'today');
    pane.classList.toggle('is-today', homeTab === 'today');
    HOME_TABS.forEach(tab => {
        const b = document.getElementById('home-tab-' + tab.id);
        if (b) b.setAttribute('aria-selected', tab.id === homeTab ? 'true' : 'false');
    });
    pane.setAttribute('aria-labelledby', 'home-tab-' + homeTab);
    if (homeTab === 'today') { homeRenderToday(content); homeArrangeToday(content); }
    else homeRenderBrowse(content);
    pane.scrollTop = top;
    if (typing) { const input = document.getElementById('home-search-input'); if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } }
}

// « Aujourd'hui » sur iPad : les blocs, une fois construits, sont rangés en colonnes selon leur rôle (sur iPhone, rien ne bouge).
//  - le moment : la prière (et la mention de voyage), les horaires ;
//  - la journée : paracha, fête, jeûne, Omer… (tout ce qui vient entre les horaires et l'étude) ;
//  - l'étude du jour ; puis la suite (hilloulot, Le Chemin, les jeux…).
// Paysage : moment | journée et suite | étude. Portrait : prière et journée | horaires, étude et suite.
function homeArrangeToday(content) {
    let n = homeColumnsCount();
    if (n < 2) return;
    const kids = Array.from(content.children);
    const head = kids.find(k => k.classList.contains('home-header'));
    const hero = kids.find(k => k.classList.contains('home-hero'));
    const sched = kids.find(k => k.classList.contains('home-schedule'));
    const study = kids.find(k => k.classList.contains('home-study'));
    if (!hero) return;
    const iMoment = Math.max(kids.indexOf(hero), sched ? kids.indexOf(sched) : -1);
    const iStudy = study ? kids.indexOf(study) : kids.length;
    const moment = kids.filter((k, i) => k !== head && k !== sched && i <= iMoment);
    const day = kids.filter((k, i) => i > iMoment && i < iStudy);
    const more = kids.filter((k, i) => i > iStudy);
    if (!study) n = 2;
    const cols = hEl('div', 'home-cols c' + n);
    const col = (blocks) => {
        const c = hEl('div', 'home-col');
        blocks.forEach(b => { if (b) c.appendChild(b); });
        cols.appendChild(c);
    };
    if (n === 3) {
        col(moment.concat(sched));
        col(day.concat(more));
        col([study]);
    } else {
        col(moment.concat(day));
        col([sched, study].concat(more));
    }
    content.appendChild(cols);
}

// --- En-tête et briques communes ---------------------------------------------------------------------------------------------------------
function homeHeader(content, title, kicker, night) {
    const head = hEl('header', 'home-header');
    const text = hEl('div', 'home-header-text');
    if (kicker) text.appendChild(hEl('div', 'home-kicker', kicker));
    text.appendChild(hEl('h1', 'home-title', title));
    if (night) {
        const pill = hEl('div', 'home-night', night);
        pill.setAttribute('role', 'note');
        text.appendChild(pill);
    }
    head.appendChild(text);
    const gear = hButton('settings-btn', () => openSettings());
    gear.appendChild(homeIcon('settings'));
    gear.setAttribute('aria-label', 'Réglages');
    head.appendChild(gear);
    content.appendChild(head);
}

function homeTile(entry, cls, sub) {
    const b = hButton('home-tile' + (cls ? ' ' + cls : ''), entry.run);
    const he = hEl('span', 'he', entry.he);
    he.lang = 'he'; he.dir = 'rtl';
    b.appendChild(he);
    b.appendChild(hEl('span', 'fr', entry.fr));
    if (sub) b.appendChild(hEl('span', 'sub', sub));
    b.setAttribute('aria-label', entry.fr + (sub ? ' : ' + sub : ''));
    return b;
}

function homeRows(entries, subs) {
    const box = hEl('div', 'home-rows');
    entries.forEach(entry => {
        const b = hButton('home-row', entry.run);
        const he = entry.icon ? homeIcon(entry.icon) : hEl('span', 'he', entry.he);
        if (!entry.icon) { he.lang = 'he'; he.dir = 'rtl'; }
        const text = hEl('span');
        text.appendChild(hEl('span', 'fr', entry.fr));
        text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.desc));
        b.appendChild(he);
        b.appendChild(text);
        b.appendChild(hEl('span', 'chev', '›'));
        box.appendChild(b);
    });
    return box;
}

// Ce que la ligne « Dates personnelles » annonce : la prochaine date des sept jours à venir, ou sa description.
function datesTodaySub() {
    if (typeof datesTodayCards !== 'function') return HOME_ENTRIES.personalDates.desc;
    const c = datesTodayCards()[0];
    return c ? c.label + ' · ' + c.value + ' · ' + c.sub : HOME_ENTRIES.personalDates.desc;
}

// Ce que la ligne « Défi du jour » annonce : le résultat du jour, ou qu'il n'y a pas de défi le Chabbat et les jours de fête.
function homeDailyDesc() {
    if (typeof dailygameResult !== 'function') return HOME_ENTRIES.daily.desc;
    if (dailygameIsRestDay()) return t('dailygame.row_rest');
    const done = dailygameResult();
    return done ? t('dailygame.row_done', { score: done.score, max: done.total * DailyGameCore.POINTS }) : t('dailygame.row_desc');
}

// Ce que la ligne « Ma progression » annonce : la série en cours.
function homeProgressDesc() {
    if (typeof progressStreak !== 'function') return HOME_ENTRIES.progress.desc;
    const st = progressStreak();
    return st.current > 0 ? t('progress.streak_title') + ' : ' + progressStreakText(st.current) + ' · ' + t('progress.row_desc') : t('progress.row_desc');
}

// Ce que la ligne « À réviser aujourd'hui » annonce : le nombre d'éléments à revoir (js/app/review.js), ou qu'il n'y a rien.
function homeReviewDesc() {
    if (typeof reviewSummary !== 'function') return HOME_ENTRIES.review.desc;
    const s = reviewSummary();
    return s.total ? t('review.row_due', { total: s.total }) : t('review.row_none');
}

// --- Onglet « Jouer » : une carte par jeu, avec un exemple de sa question (le champ `ex` du catalogue, js/gamesCatalog.js) ---
// La vignette est décorative (aria-hidden) : la description dit déjà ce qu'est le jeu. Tout est inséré comme texte.
function homeGameCards(entries, subs, sectionId) {
    const box = hEl('div', 'home-games');
    box.dataset.sec = sectionId || '';
    entries.forEach(entry => {
        const b = hButton('home-game', entry.run);
        const he = hEl('span', 'he', entry.he);
        he.lang = 'he';
        he.dir = 'rtl';
        const text = hEl('span', 'home-game-text');
        text.appendChild(hEl('span', 'fr', entry.fr));
        text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.desc));
        b.appendChild(he);
        b.appendChild(text);
        if (entry.ex) b.appendChild(homeGameExample(entry.ex));
        box.appendChild(b);
    });
    return box;
}

function homeGameExample(ex) {
    const box = hEl('span', 'home-ex is-' + ex.kind);
    box.setAttribute('aria-hidden', 'true');
    const he = (text, cls) => { const e = hEl('span', cls || 'home-ex-he', text); e.lang = 'he'; e.dir = 'rtl'; return e; };
    const caption = () => { if (ex.q) box.appendChild(hEl('span', 'home-ex-q', ex.q)); };
    const chips = (list, ok, hebrew) => {
        const row = hEl('span', 'home-ex-chips');
        if (hebrew) row.dir = 'rtl';
        list.forEach((c, i) => {
            const chip = hEl('span', 'home-ex-chip' + (i === ok ? ' is-ok' : '') + (hebrew ? ' is-he' : ''), c);
            if (hebrew) chip.lang = 'he';
            row.appendChild(chip);
        });
        return row;
    };
    const svg = (markup) => {
        const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        e.setAttribute('viewBox', markup.box);
        e.innerHTML = markup.paths;   // constantes de ce fichier : aucun texte extérieur
        return e;
    };
    switch (ex.kind) {
        case 'choice':
            if (ex.he) box.appendChild(he(ex.he));
            else caption();
            box.appendChild(chips(ex.chips, ex.ok, ex.heChips));
            if (ex.he) caption();
            break;
        case 'equation': {
            const eq = hEl('span', 'home-ex-eq');
            eq.appendChild(he(ex.he));
            eq.appendChild(hEl('b', '', '= ' + ex.value));
            box.appendChild(eq);
            caption();
            break;
        }
        case 'dots': {
            const row = hEl('span', 'home-ex-dots');
            for (let i = 1; i <= ex.n; i++) row.appendChild(hEl('i', i === 1 ? 'is-on' : '', String(i)));
            box.appendChild(row);
            caption();
            break;
        }
        case 'stack': {
            const st = hEl('span', 'home-ex-stack');
            st.appendChild(hEl('span', 'is-back'));
            st.appendChild(he(ex.he, ''));
            box.appendChild(st);
            caption();
            break;
        }
        case 'bars': {
            const row = hEl('span', 'home-ex-bars');
            [40, 70, 55, 90, 30].forEach(h => { const i = hEl('i'); i.style.height = h + '%'; row.appendChild(i); });
            box.appendChild(row);
            caption();
            break;
        }
        case 'slots': {
            const row = hEl('span', 'home-ex-slots');
            row.dir = 'rtl';
            ex.chips.forEach(() => row.appendChild(hEl('i')));
            box.appendChild(row);
            box.appendChild(chips(ex.chips, -1, true));
            break;
        }
        case 'order': {
            const list = hEl('span', 'home-ex-order');
            ex.items.forEach((x, i) => list.appendChild(hEl('span', '', (i + 1) + ' ' + x)));
            list.appendChild(hEl('span', 'is-q', (ex.items.length + 1) + ' ?'));
            box.appendChild(list);
            break;
        }
        case 'map':
            box.appendChild(svg({ box: '0 0 120 64', paths: '<path d="M8 50C20 40 30 44 42 36S60 20 74 22 96 10 112 14V64H8Z" fill="currentColor" opacity=".18"/><path d="M58 8C60 20 56 30 62 44S60 58 64 64" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".5"/><circle cx="70" cy="40" r="10" fill="currentColor" opacity=".2"/><circle cx="70" cy="40" r="5" fill="currentColor"/>' }));
            caption();
            break;
        case 'wheel':
            box.appendChild(svg({ box: '0 0 64 64', paths: '<circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="10" opacity=".18"/><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="10" stroke-dasharray="13.6 150" stroke-dashoffset="-41"/>' }));
            caption();
            break;
        case 'timeline': {
            const line = hEl('span', 'home-ex-line');
            ex.years.forEach(y => { const e = hEl('span'); e.appendChild(hEl('i')); e.appendChild(document.createTextNode(y)); line.appendChild(e); });
            box.appendChild(line);
            break;
        }
        case 'book': {
            const book = hEl('span', 'home-ex-book');
            book.appendChild(hEl('b', '', ex.range));
            book.appendChild(hEl('small', '', 'Récit'));
            box.appendChild(book);
            break;
        }
    }
    if (ex.timer) box.appendChild(hEl('span', 'home-ex-timer', '⏱ ' + ex.timer + ' s'));
    return box;
}

// Le Chemin : un bandeau, avec la progression en étoiles et un bouton « Continuer » (toute la carte ouvre le Chemin).
function homePathBanner(entry, subs) {
    const b = hButton('home-path-banner', entry.run);
    const text = hEl('span', 'home-path-text');
    const he = hEl('span', 'he', entry.he);
    he.lang = 'he';
    he.dir = 'rtl';
    text.appendChild(he);
    text.appendChild(hEl('span', 'fr', entry.fr));
    text.appendChild(hEl('span', 'desc', (subs && subs[entry.id]) || entry.desc));
    b.appendChild(text);
    let ratio = 0;
    try {
        if (typeof PathCore !== 'undefined' && typeof pathProgress === 'function') ratio = PathCore.totalStars(pathProgress()) / Math.max(1, PathCore.totalMaxStars());
    } catch (e) { ratio = 0; }
    const bar = hEl('span', 'home-path-bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = hEl('i');
    fill.style.width = Math.max(2, Math.min(100, Math.round(ratio * 100))) + '%';
    bar.appendChild(fill);
    text.appendChild(bar);
    b.appendChild(hEl('span', 'home-path-go', 'Continuer'));
    return b;
}

function homeSection(content, section) {
    if (section.promo) { content.appendChild(homePromo(section.promo)); return; }
    if (!section.ids.length) return;   // un thème sans jeu pour l'instant : pas de titre vide
    const entries = section.ids.map(id => Object.assign({ id: id }, HOME_ENTRIES[id]));
    if (section.disclosure) {
        const details = homeDisclosure(section.disclosure, section.title, section.icon, section.description);
        details.appendChild(homeRows(entries, section.subs && section.subs()));
        content.appendChild(details);
        return;
    }
    content.appendChild(hEl('h2', 'home-section-title', section.title));
    if (section.as === 'rows') { content.appendChild(homeRows(entries, section.subs && section.subs())); return; }
    if (section.as === 'games') { content.appendChild(homeGameCards(entries, section.subs && section.subs(), section.id)); return; }
    if (section.as === 'banner') { content.appendChild(homePathBanner(entries[0], section.subs && section.subs())); return; }
    const grid = hEl('div', 'home-tiles c' + (section.cols || 3));
    const subs = section.subs && section.subs();
    entries.forEach(entry => grid.appendChild(homeTile(entry, '', subs && subs[entry.id])));
    content.appendChild(grid);
}

function homePromo(kind) {
    const a = hEl('a', 'promo-card');
    a.href = HOME_PROMO_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    const img = document.createElement('img');
    img.src = 'assets/images/historiaxe-icon.jpg';
    img.alt = '';
    a.appendChild(img);
    a.appendChild(hEl('span', '', HOME_PROMOS[kind]));
    return a;
}

// --- Étude, Explorer, Jouer ----------------------------------------------------------------------------------------------------------------
function homeNormalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’‑-]/g, ' ');
}

function homeSearchResults(query) {
    const words = homeNormalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return Object.keys(HOME_ENTRIES).map(id => Object.assign({ id: id }, HOME_ENTRIES[id])).filter(entry => {
        const hay = homeNormalize(entry.fr + ' ' + entry.desc + ' ' + (entry.kw || '')) + ' ' + entry.he;
        return words.every(w => hay.indexOf(w) !== -1);
    });
}

// Les résultats « Dans la chronologie » d'une recherche. `alone` : aucun outil ne correspond, donc « Aucun résultat » si la frise non plus.
function homeChronoResults(query, holder, alone) {
    const none = () => { if (alone) holder.appendChild(hEl('p', 'home-empty', 'Aucun résultat pour « ' + query.trim() + ' ».')); };
    if (typeof chrLoadModel !== 'function' || typeof ChronologieCore === 'undefined') { none(); return; }
    chrLoadModel().then(model => {
        if (homeQuery !== query || !holder.isConnected) return;
        const hits = ChronologieCore.search(model, query).slice(0, 8);
        if (!hits.length) { none(); return; }
        holder.appendChild(hEl('h2', 'home-section-title', t('tools.chronologie_in_search')));
        const voies = {};
        model.voies.forEach(v => { voies[v.id] = v.fr; });
        holder.appendChild(homeRows(hits.map(x => ({
            id: x.id, he: x.he || '⏳', fr: x.fr,
            desc: ChronologieCore.dating(x, 'am') + ' · ' + ChronologieCore.dating(x, 'civil') + ' · ' + voies[x.voie],
            run: () => openChronologie('screen-main', { item: x })
        }))));
    }).catch(() => none());
}

function homeRenderBrowse(content) {
    const titles = { etude: 'Étude', explorer: 'Explorer', jouer: 'Jouer' };
    homeHeader(content, titles[homeTab]);
    if (homeTab !== 'jouer') {
        const wrap = hEl('div', 'search-bar-wrap home-search');
        const bar = hEl('div', 'search-bar');
        bar.appendChild(hEl('span', 'search-bar-icon', '🔍'));
        const input = hEl('input', 'search-bar-input');
        input.type = 'search';
        input.id = 'home-search-input';
        input.placeholder = 'Rechercher dans TorahAxe…';
        input.autocomplete = 'off';
        input.setAttribute('aria-label', 'Rechercher dans TorahAxe');
        input.value = homeQuery;
        input.oninput = () => { homeQuery = input.value; homeRender(); };
        bar.appendChild(input);
        wrap.appendChild(bar);
        content.appendChild(wrap);
    }
    if (homeTab !== 'jouer' && homeQuery.trim()) {
        const found = homeSearchResults(homeQuery);
        if (found.length) content.appendChild(homeRows(found));
        // Les éléments de la chronologie (rois, sages, événements…) : une fois la frise chargée, on les ajoute sous les outils.
        const holder = hEl('div');
        content.appendChild(holder);
        homeChronoResults(homeQuery, holder, !found.length);
        return;
    }
    HOME_LAYOUT[homeTab].forEach(section => homeSection(content, section));
}

// --- Aujourd'hui -------------------------------------------------------------------------------------------------------------------------------
// Le jour et le lieu : ceux de l'écran Zmanim ; sans lieu, le jour de l'appareil.
function homeDay() {
    const ctx = sdComputeContext();   // fixe aussi sdPlace
    const place = sdPlace;
    const now = Clock.now();
    let civil;
    if (place) civil = ZmanimCore.civilDateOf(place.tz, now);
    else { const d = new Date(now); civil = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
    return { ctx: ctx, place: place, now: now, civil: civil, fixed: CalendarYearCore.gregorianToFixed(civil.year, civil.month, civil.day), israel: profileIsrael(place) };
}

function homeShiftCivil(civil, days) {
    const d = new Date(Date.UTC(civil.year, civil.month - 1, civil.day + days));
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function homeZmanOpts() { return zmStoredOpts(); }

const HOME_ZMAN_NAMES = {
    alot: 'Aube', misheyakir: 'Talit & téfilines', netz: 'Lever', shemaGra: 'Fin du Chéma', tefilaGra: 'Fin de la Téfila', chatzot: 'Midi solaire', minchaGedola: 'Minha Guédola',
    minchaKetana: 'Minha Kétana', plag: 'Plag haMinha', shkia: 'Coucher', tzeit: 'Sortie des étoiles', chatzotLayla: 'Minuit'
};
const HOME_ZMAN_SHORT = {
    alot: 'Aube', misheyakir: 'Talit & téfilines', netz: 'Lever', shemaGra: 'Fin Chéma', tefilaGra: 'Fin Téfila', chatzot: 'Midi', minchaGedola: 'Début Minha',
    minchaKetana: 'Minha kétana', plag: 'Plag', shkia: 'Coucher', tzeit: 'Étoiles', chatzotLayla: 'Minuit'
};

function homeZmanimOf(day, offset) {
    const c = offset ? homeShiftCivil(day.civil, offset) : day.civil;
    return ZmanimCore.zmanim(day.place, c.year, c.month, c.day, homeZmanOpts());
}

function homeTime(day, ms) { return ms === null || ms === undefined ? '—' : ZmanimCore.formatTime(ms, day.place.tz, 'fr'); }

const HOME_PRAYER_BASE = { shacharit: 'chacharit', mincha: 'minha', arvit: 'arvit' };

function homePrayerCountdown(day) {
    if (!day.place) return null;
    const cache = {};
    const zOf = i => {
        if (!cache[i]) cache[i] = homeZmanimOf(day, i - 1);
        return cache[i];
    };
    // Inclure la veille : Arvit reste possible après minuit civil.
    const windows = WidgetDataCore.tefilotOf(zOf, 2, day.place.tz);
    // Arvit peut se dire dès le coucher du soleil (chkia), pas seulement à la sortie des étoiles : on avance son début à la chkia du même jour.
    const shkiaOfTzeit = new Map();
    for (let i = 0; i <= 2; i++) {
        const z = zOf(i), tzeit = ZmanimCore.rounded(z, 'tzeit'), shkia = ZmanimCore.rounded(z, 'shkia');
        if (tzeit !== null && shkia !== null) shkiaOfTzeit.set(tzeit, shkia);
    }
    const adjusted = windows.map(w => (w.key === 'arvit' && shkiaOfTzeit.has(w.start) ? Object.assign({}, w, { start: shkiaOfTzeit.get(w.start), startTime: homeTime(day, shkiaOfTzeit.get(w.start)) }) : w));
    return PrayerCountdownCore.select(adjusted, day.now);
}

function homeCountdownTick() {
    if (document.hidden || !homeVisible() || homeTab !== 'today' || !homeCountdownState) return;
    const now = Clock.now();
    if (now >= homeCountdownState.target || now < homeCountdownState.at) { homeRender(true); return; }
    const box = document.getElementById('home-prayer-countdown');
    if (!box) return;
    box.querySelector('.home-countdown-value').textContent = PrayerCountdownCore.duration(homeCountdownState.target - now);
    const urgency = PrayerCountdownCore.urgency(homeCountdownState, now);
    // Blanc → rouge clair : contraste préservé sur le bleu nuit de la carte.
    const green = Math.round(255 + (138 - 255) * urgency);
    const blue = Math.round(255 + (128 - 255) * urgency);
    box.style.setProperty('--countdown-color', 'rgb(255, ' + green + ', ' + blue + ')');
}

function homeCountdown(hero, day, state) {
    if (!state || !homeCountdownEnabled) return;
    const box = hEl('div', 'home-countdown');
    box.id = 'home-prayer-countdown';
    // Le lecteur d'écran ne doit pas annoncer chaque seconde.
    box.setAttribute('role', 'timer');
    box.setAttribute('aria-live', 'off');
    const upcoming = state.phase === 'upcoming', late = state.phase === 'late';
    const row = hEl('div', 'home-countdown-row');
    const main = hEl('div', 'home-countdown-main');
    main.appendChild(hEl('span', 'home-countdown-label', upcoming ? 'Commence dans' : late ? 'Après-coup' : 'Temps restant'));
    main.appendChild(hEl('strong', 'home-countdown-value', PrayerCountdownCore.duration(state.target - day.now)));
    const limit = hEl('div', 'home-countdown-limit');
    const label = upcoming ? 'Début' : late ? state.prayer.late.label : state.prayer.endLabel;
    limit.append(hEl('span', 'home-countdown-limit-label', label), hEl('strong', 'home-countdown-limit-time', homeTime(day, state.target)));
    row.append(main, limit);
    box.appendChild(row);
    if (late) box.appendChild(hEl('small', 'home-countdown-note', 'Horaire conseillé dépassé à ' + homeTime(day, state.prayer.end)));
    hero.appendChild(box);
}

// Le prochain horaire de la journée (le lever du lendemain s'il n'en reste plus).
// Après le coucher du soleil, le jour civil n'est plus le jour hébraïque : un mot sous la date le dit (le jour hébraïque change à la sortie des étoiles).
// Entre la chkia et la sortie des étoiles : « 9 Kislev dès 17:49 » ; ensuite, jusqu'à minuit civil : « Nuit du 9 Kislev ».
function homeNightNote(day) {
    if (!day.place) return '';
    const C = HebrewCalendarCore;
    const z = homeZmanimOf(day, 0);
    const shkia = ZmanimCore.rounded(z, 'shkia'), tzeit = ZmanimCore.rounded(z, 'tzeit');
    const name = (fixed) => { const h = C.hebrewFromFixed(fixed); return h.day + ' ' + hcalMonthName(h.year, h.month); };
    if (day.ctx.fixed > day.fixed) return '☾ Nuit du ' + name(day.ctx.fixed) + (tzeit !== null ? ' · depuis ' + homeTime(day, tzeit) : '');
    if (shkia !== null && day.now >= shkia && (tzeit === null || day.now < tzeit)) return '☾ Coucher passé · ' + name(day.ctx.fixed + 1) + (tzeit !== null ? ' dès ' + homeTime(day, tzeit) : '');
    return '';
}

function homeHero(content, day, countdown) {
    const hero = hEl('section', 'home-hero');
    hero.setAttribute('aria-label', 'À cette heure');
    const ctx = day.ctx;
    const service = day.place ? sdCurrentService(countdown ? HOME_PRAYER_BASE[countdown.prayer.key] : undefined) : null;
    // Yom Kippour : pas d'office de fête dans le livre (le message le dit) ; Pessah, Chavouot, Souccot (SiddurCore.yomTovOffice) et Roch Hachana (groupes rch-*) ont le leur.
    const special = ctx.flags.yomTov && !SiddurCore.yomTovFestival(ctx) && !(service && service.rh);
    const top = hEl('div', 'home-hero-top');
    top.appendChild(hEl('small', 'home-hero-label', !service ? 'La prière du moment' : countdown && countdown.phase === 'upcoming' ? 'La prochaine prière' : 'À cette heure'));
    const compass = hButton('home-hero-compass', homeTool('kotel'));
    compass.setAttribute('aria-label', 'Boussole vers le Kotel');
    compass.title = 'Boussole vers le Kotel';
    compass.appendChild(homeIcon('explorer'));
    top.appendChild(compass);
    hero.appendChild(top);
    if (!service) {
        hero.appendChild(hEl('div', 'home-hero-name', 'Vos horaires, ici'));
        hero.appendChild(hEl('p', 'home-hero-text', 'Choisissez votre ville pour retrouver la prière et les horaires du jour.'));
        const btns = hEl('div', 'home-hero-btns');
        const b = hButton('home-hero-btn', zmChoosePlaceFromHome);
        b.textContent = 'Choisir ma ville';
        const all = hButton('home-hero-btn secondary', () => openTool('siddur', 'screen-main'));
        all.textContent = 'Le Siddour';
        btns.append(b, all);
        hero.appendChild(btns);
        content.appendChild(hero);
        return null;
    }
    const row = hEl('div', 'home-hero-row');
    // Le nom, sur une ligne, ou sur deux quand il y a un complément (Roch 'Hodech), en français comme en hébreu.
    const lines = (el, parts) => { parts.forEach((l, i) => { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(l)); }); return el; };
    const nameEl = service.titleLines ? lines(hEl('div', 'home-hero-name is-two'), service.titleLines) : hEl('div', 'home-hero-name' + (service.title.length > 14 ? ' is-long' : ''), service.title);
    row.appendChild(nameEl);
    const notes = special ? [] : sdDayNoteLabels(ctx, service.base);
    const tahanounLabels = ['tachanun', 'tachanunMorning', 'noTachanun'].map(id => t('tools.sd_note_' + id));
    // Garder les longs noms d'offices sur leurs lignes ; dans la présentation
    // simple, le statut se lit entre les noms français et hébreu.
    const inlineNote = !service.titleLines && !service.heLines ? notes.find(label => tahanounLabels.includes(label)) : null;
    if (inlineNote) {
        row.classList.add('has-tachanun');
        row.appendChild(hEl('span', 'home-chip home-hero-tachanun', inlineNote));
    }
    const he = service.heLines ? lines(hEl('span', 'home-hero-he is-two'), service.heLines) : hEl('span', 'home-hero-he', service.he);
    he.lang = 'he'; he.dir = 'rtl';
    row.appendChild(he);
    hero.appendChild(row);
    if (special) {
        hero.appendChild(hEl('p', 'home-hero-text', t('tools.sd_warn_yomtov')));
    } else {
        const chips = hEl('div', 'home-chips');
        if (service.shabbat && !service.titleLines) chips.appendChild(hEl('span', 'home-chip', 'Chabbat'));     // le titre d'un Chabbat d'occasion le dit déjà
        notes.filter(label => label !== inlineNote).forEach(label => chips.appendChild(hEl('span', 'home-chip', label)));
        if (chips.childElementCount) hero.appendChild(chips);   // pas de ligne vide quand il n'y a rien à dire (Arvit un jour ordinaire)
    }
    // Le vendredi, jusqu'à l'allumage : l'heure des bougies (pour tous les profils).
    if (HebrewCalendarCore.weekdayOf(day.fixed) === 5 && !special) {
        const candles = ZmanimCore.rounded(homeZmanimOf(day, 0), 'candles');
        if (candles !== null && candles > day.now) {
            hero.appendChild(hEl('p', 'home-hero-candles', t('welcome.candles') + ' · ' + homeTime(day, candles)));
            if (service.occasions && service.occasions.indexOf('hanouka') >= 0) hero.appendChild(hEl('p', 'home-hero-candles', t('welcome.hanouka_friday')));
        }
    }
    homeCountdown(hero, day, countdown);
    // « Commencer » (la prière de l'heure) à gauche, « Tout le Siddour » à droite. Roch Hachana et Yom Kippour : un seul bouton, qui ouvre tout le Siddour.
    const btns = hEl('div', 'home-hero-btns');
    if (!special) {
        const b = hButton('home-hero-btn', () => openSiddurPrayer(service.group));
        b.textContent = countdown && countdown.phase === 'upcoming' ? 'Pas encore l’heure' : 'Commencer';
        b.disabled = !!(countdown && countdown.phase === 'upcoming');
        btns.appendChild(b);
    }
    const all = hButton('home-hero-btn' + (btns.childElementCount ? ' secondary' : ''), () => openTool('siddur', 'screen-main'));
    all.textContent = btns.childElementCount ? 'Tout le Siddour' : 'Ouvrir le Siddour';
    btns.appendChild(all);
    hero.appendChild(btns);
    // Profil « Femme », le soir : le Chéma du coucher, à côté d'Arvit (qu'elle peut dire aussi).
    if (service.base === 'arvit' && typeof profileGender === 'function' && profileGender() === 'f') {
        const bed = hButton('home-hero-btn secondary home-hero-bed', () => openSiddurSections(['chema-coucher'], t('welcome.bedtime')));
        bed.textContent = t('welcome.bedtime');
        hero.appendChild(bed);
    }
    content.appendChild(hero);
    return service;
}

function homeScheduleEdges(times) {
    if (!times) return;
    times.classList.toggle('can-scroll-left', times.scrollLeft > 1);
    times.classList.toggle('can-scroll-right', times.scrollLeft < times.scrollWidth - times.clientWidth - 1);
}

// Frise défilante : le dernier horaire passé précède les prochains repères.
function homeSchedule(content, day, service, countdown) {
    if (!service || !day.place) return;
    const card = hEl('section', 'home-schedule');
    card.setAttribute('aria-label', 'Horaires : ' + (countdown ? countdown.prayer.name : service.title));
    const header = hEl('div', 'home-schedule-header');
    const title = hEl('div', 'home-schedule-title');
    title.append(homeIcon('clock'), document.createTextNode('Horaires · ' + day.place.name));
    const all = hButton('home-schedule-more', () => openTool('zmanim', 'screen-main'));
    all.textContent = 'Tout voir ›';
    all.setAttribute('aria-label', 'Voir tous les horaires');
    header.append(title, all);
    card.appendChild(header);
    const times = hEl('div', 'home-times');
    times.tabIndex = 0;
    times.setAttribute('role', 'group');
    times.setAttribute('aria-label', 'Horaires du jour. Faites défiler horizontalement pour voir les autres horaires.');
    // Les repères suivent la date de début de la fenêtre : après minuit,
    // Arvit utilise bien la veille et l'aube du bon lendemain.
    const startCivil = countdown ? ZmanimCore.civilDateOf(day.place.tz, countdown.prayer.start) : day.civil;
    const offset = CalendarYearCore.gregorianToFixed(startCivil.year, startCivil.month, startCivil.day) - day.fixed;
    const z = homeZmanimOf(day, offset);
    // « Talit & téfilines » ne concerne pas une femme : le profil « Femme » ne le voit pas dans cette ligne.
    const woman = typeof profileGender === 'function' && profileGender() === 'f';
    const entries = Object.keys(HOME_ZMAN_NAMES).filter(key => !(woman && key === 'misheyakir')).map(key => ({ key, at: ZmanimCore.rounded(z, key) }));
    if (service.base === 'arvit') entries.push({ key: 'alot', at: ZmanimCore.rounded(homeZmanimOf(day, offset + 1), 'alot'), tomorrow: true });
    const available = entries.filter(entry => Number.isFinite(entry.at)).sort((a, b) => a.at - b.at);
    const next = available.findIndex(entry => entry.at > day.now);
    available.forEach((entry, i) => {
        const passed = entry.at <= day.now;
        const label = HOME_ZMAN_NAMES[entry.key] + (entry.tomorrow ? ' du lendemain' : '');
        const cell = hEl('div', 'home-time' + (passed ? ' is-past' : '') + (i === next ? ' is-next' : ''));
        const accessible = label + ' : ' + homeTime(day, entry.at) + (passed ? ', passé' : i === next ? ', prochain horaire' : ', à venir');
        cell.setAttribute('aria-label', accessible);
        cell.title = accessible;
        cell.appendChild(hEl('b', '', homeTime(day, entry.at)));
        cell.appendChild(hEl('span', 'home-time-label', HOME_ZMAN_SHORT[entry.key] + (entry.tomorrow ? ' +1j' : '')));
        times.appendChild(cell);
    });
    card.appendChild(times);
    content.appendChild(card);
    // Conserver le défilement choisi lors du rafraîchissement de l'accueil.
    // Au changement de prochain horaire, recentrer sur la nouvelle période.
    const signature = JSON.stringify([day.place.name, day.place.tz, available.map(entry => entry.at), next]);
    times.addEventListener('scroll', () => {
        if (!times.isConnected) return;
        homeSchedulePosition = { signature, left: times.scrollLeft };
        homeScheduleEdges(times);
    }, { passive: true });
    requestAnimationFrame(() => {
        if (!times.isConnected) return;
        const anchor = times.children[Math.max(0, next < 0 ? available.length - 2 : next - 1)];
        times.scrollLeft = homeSchedulePosition && homeSchedulePosition.signature === signature
            ? homeSchedulePosition.left : anchor ? anchor.offsetLeft : 0;
        homeScheduleEdges(times);
    });
}

// La prochaine fête (fête de la Torah, fête rabbinique ou, avec le rite 'Habad, date hassidique) : { id, in } ou { id, today }.
// after : ne garder que les fêtes qui n'ont pas encore commencé (la carte « Prochaines fêtes » pendant Hanouka et autour d'un jeûne) ;
// skipUntil (jour fixe) : passer aussi celles qui commencent ce jour-là ou avant (le jeûne de demain, déjà sur la carte de droite).
// skipIds : des fêtes à ne pas proposer (pendant le Omer, Pessah Chéni : la carte annonce Lag BaOmer, puis Chavouot).
function homeNextFeast(day, after, skipUntil, skipIds) {
    const C = HebrewCalendarCore;
    const h = day.ctx.hebrew;
    const habad = typeof riteFull === 'function' && riteFull() === 'habad';
    const list = C.feastsOf(h.year, day.israel, habad).map(f => Object.assign({ year: h.year }, f))
        .concat(C.feastsOf(h.year + 1, day.israel, habad).map(f => Object.assign({ year: h.year + 1 }, f)))
        .filter(f => !(skipIds && skipIds.includes(f.id)))
        .filter(f => (f.kind === 'moed' || f.kind === 'minor' || f.kind === 'fast' || f.kind === 'habad') && (after ? f.fixed > Math.max(day.ctx.fixed, skipUntil || 0) : f.last >= day.ctx.fixed))
        .sort((a, b) => a.fixed - b.fixed);
    if (!list.length) return null;
    const f = list[0];
    return { id: f.id, year: f.year, israel: day.israel, ongoing: f.fixed <= day.ctx.fixed, days: f.fixed - day.ctx.fixed };
}

function homeParashaName(day) {
    if (!homeParasha) return null;
    const indices = TorahCore.parashaForDate(homeParasha.calendar, new Date(day.civil.year, day.civil.month - 1, day.civil.day), day.israel);
    if (!indices || !indices.length) return null;
    return { index: indices[0], name: indices.map(k => homeParasha.parashot.parashot[k].fr).join(' – ') };
}

// L'index des quiz de paracha (data/torah/quiz/index.json) : la carte « Quiz de la paracha » de l'onglet « Aujourd'hui » n'apparaît que si la paracha de la semaine a un quiz.
let homeQuizIndex = null;
let homeQuizLoading = false;
function homeLoadQuizIndex() {
    if (homeQuizIndex || homeQuizLoading) return;
    homeQuizLoading = true;
    fetch('data/torah/quiz/index.json').then(r => (r.ok ? r.json() : null)).then(json => {
        if (json) { homeQuizIndex = json; if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* hors réseau, sans copie rangée : pas de carte */ }).then(() => { homeQuizLoading = false; });
}

function homeLoadParasha() {
    if (homeParasha || homeParashaLoading) return;
    homeParashaLoading = true;
    // Le calendrier des paracha est calculé (js/sedraCore.js) : seuls les noms viennent d'un fichier.
    fetch('data/torah/parashot.json').then(r => (r.ok ? r.json() : null)).then(parashot => {
        if (parashot) { homeParasha = { calendar: null, parashot: parashot }; if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* sans paracha : le reste fonctionne */ }).then(() => { homeParashaLoading = false; });
}

function homeLoadHilloulot() {
    if (homeHil || homeHilLoading) return;
    homeHilLoading = true;
    // Les maîtres de data/hilloulot/hilloulot.json (dates vérifiées), puis ceux du fichier des tombeaux qui ont un jour et un mois précis et n'y figurent pas.
    fetch('data/hilloulot/hilloulot.json').then(r => (r.ok ? r.json() : null)).then(json => {
        if (json && Array.isArray(json.entries)) { homeHil = json.entries; if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* sans hilloulot : le reste fonctionne */ }).then(() => (typeof kevLoad === 'function' ? kevLoad() : null)).then(list => {
        if (list) { homeHil = (homeHil || []).concat(KevarimCore.hilloulot(list)); if (homeVisible() && homeTab === 'today') homeRender(true); }
    }).catch(() => { /* idem */ }).then(() => { homeHilLoading = false; });
}

// Ouvre la liste des 613 à la mitsva donnée : on déplie ses ancêtres repliables, on la montre et on la fait clignoter un instant.
function homeOpenHallah() {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('femmes');
    setTimeout(() => { const el = document.getElementById('cmd-hallah-calc'); if (el) el.scrollIntoView({ block: 'center' }); }, 150);
}

function homeOpenNidda() {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('femmes');
    setTimeout(() => { const el = document.getElementById('cmd-nidda-calc'); if (el) el.scrollIntoView({ block: 'center' }); }, 150);
}

function homeOpenWomen() {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('femmes');
}

function homeOpenMitsva(c) {
    openTool('commandments', 'screen-main');
    if (typeof toolCommandmentsPick === 'function') toolCommandmentsPick('mitzvot');
    setTimeout(() => {
        const li = document.getElementById('cmd-613-' + c.kind + '-' + c.n);
        if (!li) return;
        for (let el = li.parentElement; el; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true;
        li.scrollIntoView({ block: 'center' });
        li.classList.add('cmd-flash');
        setTimeout(() => li.classList.remove('cmd-flash'), 2500);
    }, 150);
}

function homeInfoCard(label, value, detail, onclick) {
    const card = onclick ? hButton('home-card', onclick) : hEl('div', 'home-card');
    card.appendChild(hEl('small', '', label));
    card.appendChild(hEl('strong', '', value));
    if (detail) card.appendChild(hEl('em', '', detail));
    return card;
}

function homeHanoukaCard(lighting) {
    const { night } = lighting;
    const card = homeActionCard(
        t('hanouka.card_label'),
        t('hanouka.night', { n: night }),
        t('hanouka.card_action'),
        hanoukaMenorah(night, true),
        () => openHanouka('screen-main', lighting)
    );
    card.classList.add('home-hanouka-card');
    card.setAttribute('aria-description', t(night === 1 ? 'hanouka.count_1' : 'hanouka.count_n', { n: night }));
    return card;
}

// La carte du jeûne : fond ardoise (plus sombre le 9 Av, ivoire à Yom Kippour), une jauge du début à la fin du jeûne.
function homeFastCard(fast) {
    const card = homeActionCard(fastLabel(fast), t('fast.short_' + fast.id), t('fast.card_action'), fastRing(fast, true), () => openFast('screen-main'));
    card.classList.add('home-fast-card');
    if (fast.id === 'tichabav' || fast.id === 'kippour') card.classList.add('is-' + fast.id);
    const [big, small] = fastCenter(fast);
    card.setAttribute('aria-description', (big + ' ' + small).trim());
    return card;
}

// La carte de Pourim : violette, une jauge des mitsvot cochées.
function homePourimCard(pourim) {
    const done = pourimDone(pourim.year);
    const card = homeActionCard(t(pourim.phase === 'eve' ? 'pourim.label_eve' : 'pourim.label_day'), pourimName(pourim), t('pourim.card_action'), pourimRing(done, true), () => openPourim('screen-main'));
    card.classList.add('home-fast-card', 'home-pourim-card');
    const p = PourimCore.progress(done);
    card.setAttribute('aria-description', t('pourim.aria', { n: p.n, total: p.total }));
    return card;
}

// La carte de Tou Bichvat : verte, une jauge des sept espèces goûtées.
function homeTbvCard(tbv) {
    const done = tbvDone(tbv.year);
    const card = homeActionCard(t(tbv.phase === 'eve' ? 'tbv.card_eve' : 'tbv.card_day'), 'Tou Bichvat', t('tbv.card_action'), tbvRing(done, true), () => openTouBichvat('screen-main'));
    card.classList.add('home-fast-card', 'home-tbv-card');
    const p = TouBichvatCore.progress(done);
    card.setAttribute('aria-description', t('tbv.aria', { n: p.n, total: p.total }));
    return card;
}

// La carte du Omer : bleu nuit, une jauge du compte (« 17/49 », les semaines) ; « ce soir » une fois venue l'heure de compter.
function homeOmerCard(oc) {
    const card = homeActionCard(t(oc.evening ? 'omer.card_tonight' : 'omer.card_today'), t('omer.card_value', { n: oc.n }), t('omer.card_action'), omerRing(oc.n, true), () => openOmer('screen-main'));
    card.classList.add('home-fast-card', 'home-omer-card');
    return card;
}

// La carte de Lag BaOmer : orange, la jauge du Omer.
function homeLagCard() {
    const s = lagToday();
    const card = homeActionCard(t(s.phase === 'eve' ? 'lagbaomer.card_eve' : 'lagbaomer.card_day'), 'Lag BaOmer', t('lagbaomer.card_action'), lagRing(true), () => openLagBaomer('screen-main'));
    card.classList.add('home-fast-card', 'home-lag-card');
    return card;
}

// La carte de Chavouot : vert tendre ; la veille, le Omer accompli (49/49), puis le jour de la fête.
function homeChavouotCard(s) {
    const card = homeActionCard(chavouotCardLabel(s), 'Chavouot', t('chavouot.card_action'), chavouotRing(s, true), () => openChavouot('screen-main'));
    card.classList.add('home-fast-card', 'home-chavouot-card');
    return card;
}

// La carte de Roch Hachana : miel ; la veille, Elloul accompli (29/29), puis les dix jours de pénitence (1/10, 2/10).
function homeRhCard(s) {
    const card = homeActionCard(rhCardLabel(s), 'Roch Hachana', t('rh.card_action'), rhRing(s, true), () => openRochHachana('screen-main'));
    card.classList.add('home-fast-card', 'home-rh-card');
    return card;
}

// La carte des dix jours de pénitence : pourpre, une jauge jusqu'à Kippour.
function homeTdCard(s) {
    const card = homeActionCard(t('td.card_label', { n: s.day }), t('td.card_value'), t('td.card_action'), tdRing(s, true), () => openTechouva('screen-main'));
    card.classList.add('home-fast-card', 'home-td-card');
    return card;
}

function homeSouccotCard(s) {
    const card = homeActionCard(souccotCardLabel(s), souccotCardValue(s), t('souccot.card_action'), souccotRing(s, true), () => openSouccot('screen-main'));
    card.classList.add('home-fast-card', 'home-souccot-card');
    return card;
}

function homeBhmCard(s) {
    const card = homeActionCard(bhmCardLabel(s), bhmCardValue(s), t('bhm.card_action'), bhmRing(s, true), () => openTroisSemaines('screen-main'));
    card.classList.add('home-fast-card', 'home-bhm-card');
    return card;
}

// La carte de Pessah : rouge vin ; la jauge du 'hamets avant la fête, du Séder les soirs du Séder, puis du jour de la fête.
function homePessahCard(pessah) {
    const ring = pessahRing(pessah, true);
    const card = homeActionCard(pessahCardLabel(pessah), "Pessah", pessahCardAction(pessah), ring, () => openPessah('screen-main'));
    card.classList.add('home-fast-card', 'home-pessah-card');
    const center = ring.querySelector('.fast-ring-center');
    if (center) card.setAttribute('aria-description', center.textContent);
    return card;
}

function homeStudyColumn(card) {
    const heading = hEl('span', 'home-study-column-heading');
    heading.append(card.querySelector('small'), homeIcon('etude'));
    const bottom = hEl('span', 'home-study-column-bottom');
    const detail = card.querySelector('em');
    if (detail) bottom.appendChild(detail);
    if (card.tagName === 'BUTTON') {
        const arrow = hEl('span', 'home-study-column-arrow', '›');
        arrow.setAttribute('aria-hidden', 'true');
        bottom.appendChild(arrow);
    }
    card.prepend(heading);
    card.appendChild(bottom);
    return card;
}

function homeActionCard(label, value, action, icon, onclick, count, parashaIndex) {
    const card = homeInfoCard(label, value, '', onclick);
    card.classList.add('home-action-card');
    const head = hEl('span', 'home-card-heading');
    const title = hEl('span', 'home-card-title-row');
    title.appendChild(card.querySelector('strong'));
    if (count) title.appendChild(count);
    head.append(card.querySelector('small'), title);
    card.prepend(head);
    const visual = hEl('span', 'home-card-visual');
    visual.setAttribute('aria-hidden', 'true');
    if (typeof icon !== 'string') {
        visual.appendChild(icon);
    } else if (icon === 'hanouka') {
        const lights = hEl('span', 'home-card-hanoukia');
        for (let i = 0; i < 9; i++) {
            const stem = hEl('span');
            stem.style.left = (i * 9.25) + 'px';
            lights.appendChild(stem);
        }
        visual.appendChild(lights);
    } else if (icon === 'parasha') {
        // Indices du catalogue des parachiot, identiques à ceux du calendrier.
        const illustrations = {
            8: 'joseph-tunic.svg',
            9: 'paracha_miqqets.svg',
            10: 'paracha_vayigach.svg',
            11: 'paracha_vayehi.svg'
        };
        const file = illustrations[parashaIndex];
        if (file) {
            const illustration = hEl('span', 'home-card-parasha');
            illustration.style.setProperty('--parasha-image', 'url("../assets/home/' + file + '")');
            visual.appendChild(illustration);
        } else {
            visual.appendChild(homeIcon('etude'));
        }
    } else {
        visual.appendChild(homeIcon(icon));
    }
    card.appendChild(visual);
    if (onclick) {
        const cta = hEl('span', 'home-card-action');
        const arrow = hEl('span', 'home-action-arrow', '›');
        arrow.setAttribute('aria-hidden', 'true');
        cta.append(hEl('span', '', action), arrow);
        card.appendChild(cta);
    }
    return card;
}

function homeHilItem(e) {
    const item = hEl('div', 'zm-hil-item');
    item.appendChild(hEl('strong', '', e.fr));
    const meta = e.kind === 'tradition' || !e.year ? t('tools.zm_hil_tradition') : t('tools.zm_hil_year', { heb: e.year, greg: e.gregYear });
    item.appendChild(hEl('small', e.kind === 'tradition' || !e.year ? 'zm-hil-tradition' : '', meta));
    item.appendChild(hEl('span', 'zm-hil-bio', e.bio));
    return item;
}

// Les maîtres dont c'est la hilloula aujourd'hui (et ce soir) ; replié, un seul volet.
function homeHilloulot(content, day) {
    if (!homeHil) return;
    const C = HebrewCalendarCore, Z = ZmanimCore;
    const h = day.ctx.hebrew;
    const today = Z.hilloulotFor(homeHil, h);
    const tonight = Z.hilloulotFor(homeHil, C.hebrewFromFixed(day.ctx.fixed + 1));
    if (!today.length && !tonight.length) return;
    const card = hEl('details', 'zm-hil');
    card.id = 'home-hil';
    card.appendChild(hEl('summary', 'zm-hil-title', t('tools.zm_hil_summary')));
    if (today.length) {
        card.appendChild(hEl('h3', 'zm-hil-sub', t('tools.zm_hil_title')));
        today.forEach(e => card.appendChild(homeHilItem(e)));
    }
    if (tonight.length) {
        card.appendChild(hEl('p', 'zm-hil-tonight', t('tools.zm_hil_tonight')));
        tonight.forEach(e => card.appendChild(homeHilItem(e)));
    }
    card.appendChild(hEl('p', 'tool-small', t('tools.zm_hil_note')));
    content.appendChild(card);
}

// « Reprendre » : le dernier passage du Siddour, la dernière ligne du Tikkoun.
function homeResume() {
    const out = [];
    const last = sdLastRead();
    if (last) out.push({ he: HOME_ENTRIES.siddur.he, fr: 'Siddour', desc: last.title, run: () => openSiddurSections(last.ids, last.title, last.trim) });
    let block = null;
    try { const b = JSON.parse(localStorage.getItem(TORAH_READER_POSITION_KEY) || 'null'); block = b && Number.isInteger(b.block) ? b.block : null; } catch (e) { block = null; }
    if (block !== null) out.push({ he: HOME_ENTRIES.torahReader.he, fr: 'Tikkoun', desc: 'Reprendre la lecture du rouleau', run: HOME_ENTRIES.torahReader.run });
    return out;
}

function homeRenderToday(content) {
    homeLoadParasha();
    homeLoadHilloulot();
    homeLoadQuizIndex();
    const day = homeDay();
    const C = HebrewCalendarCore;
    let kicker = '';
    try { kicker = new Intl.DateTimeFormat('fr', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(day.civil.year, day.civil.month - 1, day.civil.day))); } catch (e) { kicker = ''; }
    homeHeader(content, hcalHebrewText(day.ctx.hebrew), kicker, homeNightNote(day));
    const travel = profileTravelNoteEl(day.place);   // domicile et lieu qui se contredisent : une mention discrète
    if (travel) content.appendChild(travel);
    homeCountdownState = homePrayerCountdown(day);
    const service = homeHero(content, day, homeCountdownState);
    homeSchedule(content, day, service, homeCountdownState);
    homeCountdownTick();

    const cards = hEl('div', 'home-cards');
    const par = homeParashaName(day);
    // La montée du jour : dimanche = 1re, samedi = 7e (Date.getDay() : 0 = dimanche).
    const aliyahOfDay = new Date(day.civil.year, day.civil.month - 1, day.civil.day).getDay() + 1;
    cards.appendChild(homeActionCard('Paracha', par ? par.name : '…', 'Lire la paracha', 'parasha', par ? () => tanakhOpenParasha(par.index, aliyahOfDay) : null, null, par ? par.index : null));
    const lighting = hanoukaTonight();
    const feast = homeNextFeast(day);
    // La veille et le jour d'un jeûne : la carte du jeûne (une jauge jusqu'à la fin) ; elle passe avant les bougies (le 10 Tévet n'est jamais pendant Hanouka).
    // Roch Hachana d'abord : son 2e jour est la veille du jeûne de Guedalia, qui attend la fin de la fête.
    const rhNow = typeof rhToday === 'function' ? rhToday() : null;
    const fast = !rhNow && typeof fastToday === 'function' ? fastToday() : null;
    // La veille et le jour de Pourim : la carte de Pourim (les mitsvot du jour). La veille est souvent le jeûne d'Esther : le jeûne d'abord, Pourim une fois le jeûne fini.
    const pourim = typeof pourimToday === 'function' ? pourimToday() : null;
    const showPourim = !!pourim && !(fast && fast.phase !== 'after');
    // La veille et le jour de Tou Bichvat : la carte des sept espèces.
    const tbv = !showPourim && !fast && typeof tbvToday === 'function' ? tbvToday() : null;
    // De la bédikat 'hamets au dernier jour de Pessah : la carte de Pessah.
    const pessah = !showPourim && !fast && !tbv && typeof pessahToday === 'function' ? pessahToday() : null;
    // La veille et le jour de Lag BaOmer : sa carte ; les autres jours du Omer (hors Pessah) : la carte du compte, une jauge « jour N / 49 ».
    const lag = !showPourim && !fast && !tbv && !pessah && typeof lagToday === 'function' ? lagToday() : null;
    // La veille et les jours de Chavouot : sa carte.
    const chavouot = !showPourim && !fast && !tbv && !pessah && !lag && typeof chavouotToday === 'function' ? chavouotToday() : null;
    // La veille et les deux jours de Roch Hachana : sa carte.
    const rh = !showPourim && !fast && !tbv && !pessah && !lag && !chavouot ? rhNow : null;
    // Les dix jours de pénitence (3 → 8 Tichri, hors jeûne de Guedalia) : leur carte.
    const td = !showPourim && !fast && !rh && typeof tdToday === 'function' ? tdToday() : null;
    // De la veille de Souccot à Sim'hat Torah : sa carte.
    const souccot = !showPourim && !fast && typeof souccotToday === 'function' ? souccotToday() : null;
    // Les Trois Semaines (lendemain du 17 Tamouz → veille du 9 Av, hors jeûnes et leurs veilles) : leur carte.
    const bhm = !showPourim && !fast && typeof bhmToday === 'function' ? bhmToday() : null;
    const omerNow = typeof omerTodayCard === 'function' ? omerTodayCard() : null;
    const omerRight = !showPourim && !fast && !tbv && !pessah && !lag && !chavouot && omerNow ? omerNow : null;
    if (showPourim) {
        cards.appendChild(homePourimCard(pourim));
    } else if (fast) {
        cards.appendChild(homeFastCard(fast));
    } else if (tbv) {
        cards.appendChild(homeTbvCard(tbv));
    } else if (pessah) {
        cards.appendChild(homePessahCard(pessah));
    } else if (lag) {
        cards.appendChild(homeLagCard());
    } else if (chavouot) {
        cards.appendChild(homeChavouotCard(chavouot));
    } else if (rh) {
        cards.appendChild(homeRhCard(rh));
    } else if (td) {
        cards.appendChild(homeTdCard(td));
    } else if (souccot) {
        cards.appendChild(homeSouccotCard(souccot));
    } else if (bhm) {
        cards.appendChild(homeBhmCard(bhm));
    } else if (omerRight) {
        cards.appendChild(homeOmerCard(omerRight));
    } else if (lighting.night) {
        cards.appendChild(homeHanoukaCard(lighting));
    } else if (feast) {
        const name = t('tools.hcal_f_' + (feast.ongoing ? HebrewCalendarCore.feastNameId(feast.id, day.ctx.fixed, day.israel) : feast.id) + '_name');
        const count = hEl('span', 'home-feast-countdown', feast.ongoing ? 'J0' : 'J−' + feast.days);
        count.setAttribute('aria-label', feast.ongoing ? 'Fête en cours' : feast.days === 1 ? 'Demain' : 'Dans ' + feast.days + ' jours');
        // Fond bleu aux bougies seulement pendant la fête ; avant, la carte grise habituelle.
        const isHanouka = feast.id === 'hanouka' && feast.ongoing;
        const visual = isHanouka ? hanoukaMenorah(0, true) : feast.id === 'hanouka' ? 'hanouka' : 'calendar';
        const card = homeActionCard(feast.ongoing ? 'En ce moment' : 'Prochaine fête', name, 'Voir la fête', visual, () => hcalOpenFeast(feast.id, feast.year, feast.israel), count);
        if (isHanouka) card.classList.add('home-hanouka-card');
        cards.appendChild(card);
    }
    if (cards.childElementCount === 1) cards.firstChild.classList.add('home-card-wide');
    content.appendChild(cards);

    // L'Omer : quand la carte de droite est prise par une autre fête (Pessah, Lag BaOmer), une carte large ouvre le compte du jour.
    if (!omerRight) {
        const oc = omerNow;
        if (oc) {
            const orow = hEl('div', 'home-cards');
            orow.appendChild(homeInfoCard(t('omer.card_label'), t('omer.card_value', { n: oc.n }), t(oc.tonight ? 'omer.card_sub_tonight' : 'omer.card_sub'), () => openOmer('screen-main')));
            orow.firstChild.classList.add('home-card-wide');
            content.appendChild(orow);
        }
    }

    // Pendant Hanouka, la carte bleue de droite est la carte de la fête (les bougies du soir ; ses lois et le Siddour s'ouvrent depuis son écran).
    // La carte « En ce moment — Hanouka » devient donc « Prochaines fêtes » : ce que la carte de droite montre hors des fêtes, la prochaine fête et le calendrier.
    // De même la veille et le jour d'un jeûne : la carte du jeûne ouvre ses lois, et la carte large montre ce qui vient après lui.
    const hanoukaNow = !fast && !showPourim && !tbv && !pessah && !lag && !chavouot && !rh && !td && !bhm && !souccot && !omerRight && (!!lighting.night || !!(feast && feast.ongoing && feast.id === 'hanouka'));
    // Pourim : après lui, sans Chouchan Pourim (le lendemain).
    const after = showPourim ? homeNextFeast(day, true, pourim.fixed + 1) : lag ? homeNextFeast(day, true, lag.fixed) : chavouot ? homeNextFeast(day, true, chavouot.first + chavouot.total - 1) : rh ? homeNextFeast(day, true, rh.first + 1) : td ? homeNextFeast(day, true) : bhm ? homeNextFeast(day, true) : souccot ? homeNextFeast(day, true, souccot.first + souccot.total - 1) : omerRight ? homeNextFeast(day, true, 0, ['pessahcheni']) : pessah ? homeNextFeast(day, true, pessah.first + pessah.total - 1) : tbv ? homeNextFeast(day, true, tbv.fixed) : hanoukaNow ? homeNextFeast(day, true) : fast ? homeNextFeast(day, true, fast.fixed) : null;
    if (after) {
        const nrow = hEl('div', 'home-cards');
        const nname = t('tools.hcal_f_' + after.id + '_name');
        const ncard = homeInfoCard(t('tools.home_next_feasts'), nname, after.days === 1 ? t('tools.home_next_feasts_tomorrow') : t('tools.home_next_feasts_in', { n: after.days }),
            () => hcalOpenFeast(after.id, after.year, after.israel));
        ncard.classList.add('home-card-wide');
        nrow.appendChild(ncard);
        content.appendChild(nrow);
    }

    // Les périodes à usages particuliers (Omer, Trois Semaines, Kippour) : une carte pleine largeur par période en cours ou qui commence demain, qui ouvre ses règles.
    if (typeof periodsTodayCards === 'function') {
        const per = periodsTodayCards(day).filter(c => !(hanoukaNow && c.id === 'hanouka') && !(fast && (c.id === 'jeunes' || c.id === 'tichabav' || c.id === 'kippour')) && !(showPourim && c.id === 'pourim') && !(tbv && c.id === 'toubichvat') && !(pessah && c.id === 'pessah') && !((lag || omerRight) && c.id === 'omer') && !(chavouot && c.id === 'chavouot') && !(rh && c.id === 'roshhachana') && !(bhm && c.id === 'troissemaines') && !(souccot && c.id === 'souccot'));
        if (per.length) {
            const prow = hEl('div', 'home-cards');
            per.forEach(c => {
                const card = homeInfoCard(c.label, c.value, c.sub, () => openPeriod(c.id, 'screen-main'));
                card.classList.add('home-card-wide');
                prow.appendChild(card);
            });
            content.appendChild(prow);
        }
    }

    // Les dates personnelles des sept prochains jours (Hazkara, anniversaires) : une carte pleine largeur chacune, qui ouvre l'écran des dates.
    if (typeof datesTodayCards === 'function') {
        const personal = datesTodayCards();
        if (personal.length) {
            const rowDates = hEl('div', 'home-cards');
            personal.forEach(c => {
                const card = homeInfoCard(c.label, c.value, c.sub, () => openDates('screen-main'));
                card.classList.add('home-card-wide');
                rowDates.appendChild(card);
            });
            content.appendChild(rowDates);
        }
    }

    // L'étude du jour : une entrée visible et les autres dans un volet. Les réglages
    // continuent de choisir quelles études proposer ; aucune étude masquée n'est réintroduite.
    const cardOn = kind => (typeof studyCardOn === 'function' ? studyCardOn(kind) : kind !== 'mitsva');
    const firstRow = [];
    const daf = cardOn('daf') ? ZmanimCore.dafYomi(day.fixed) : null;
    if (daf) {
        // La carte ouvre le Talmud à l'amoud du jour (le premier du daf) ; sans Guémara ici (Chekalim, Kinnim, Midot), elle reste une simple information.
        const dafTarget = TalmudCore.dafYomiTarget(null, daf);
        firstRow.push(homeInfoCard('Daf Yomi', daf.masechet + ' ' + daf.daf, daf.daysLeft === 0 ? t('tools.zm_daf_siyum_today') : t('tools.zm_daf_siyum', { n: daf.daysLeft }),
            dafTarget ? () => { openTool('talmud', 'screen-main'); talmudOpenAt(dafTarget.id, dafTarget.label); } : null));
    }
    const h = day.ctx.hebrew;
    const tehilim = cardOn('tehilim') ? zmTehilimText(h) : null;
    if (tehilim) firstRow.push(homeInfoCard('Téhilim du jour', tehilim, t('tools.zm_tehilim_day', { n: h.day }), () => { toolReturns.tanakh = 'screen-main'; tanakhOpenAt('psaumes', zmTehilimStart(h) - 1, 'he'); }));

    const secondRow = [];
    // La Michna Yomit : deux michnayot par jour ; la carte ouvre la première dans la Michna.
    const my = cardOn('mishna') && typeof MishnaYomiCore !== 'undefined' ? MishnaYomiCore.forFixed(day.fixed) : null;
    if (my) {
        const card = homeInfoCard(t('mishnayomi.card_label'), MishnaYomiCore.label(my), t('mishnayomi.card_sub_short', { n: my.daysLeft }),
            () => michnaOpenAt(my.first.id, my.first.chapter, my.first.mishna, 'screen-main'));
        card.classList.add('home-card-compact');
        secondRow.push(card);
    }
    // La mitsva du jour : le cycle annuel du Séfer ha-Mitsvot (Chabad.org), leçon 1 le 16 Chevat (voir js/mitsvaOfDayCore.js). Pas de carte hors du cycle ou sans commandement.
    const mitsva = cardOn('mitsva') && typeof MitsvaOfDayCore !== 'undefined' && typeof CommandmentsCore !== 'undefined'
        ? MitsvaOfDayCore.of(day.fixed, { yearOf: f => HebrewCalendarCore.hebrewFromFixed(f).year, shevat16: y => HebrewCalendarCore.hebrewToGregorian(y, 'Shevat', 16).fixed },
            CommandmentsCore.list613('pos'), CommandmentsCore.list613('neg'))
        : null;
    let mitsvaCard = null;
    if (mitsva) {
        const c = mitsva.items[0];
        const others = mitsva.items.length - 1;
        const more = others > 0 ? ' · ' + (others === 1 ? t('study.mitsva_more_one') : t('study.mitsva_more_many', { n: others })) : '';
        const card = homeInfoCard(t('study.mitsva_label'), c.text, t(c.kind === 'pos' ? 'study.mitsva_pos' : 'study.mitsva_neg', { n: c.n }) + ' · ' + c.ref + more,
            () => homeOpenMitsva(c));
        card.classList.add('home-card-compact', 'home-mitsva-open');
        mitsvaCard = card;
    }
    const study = hEl('section', 'home-study');
    const studyTitle = hEl('h2', 'home-section-title', 'Mon étude du jour');
    studyTitle.id = 'home-study-title';
    study.setAttribute('aria-labelledby', studyTitle.id);
    // Téhilim en premier si cette étude est activée ; sinon, la première carte disponible.
    const featured = tehilim ? firstRow.pop() : null;
    study.appendChild(studyTitle);
    if (featured) {
        featured.classList.add('home-study-featured');
        if (tehilim) {
            featured.classList.add('home-study-signet');
            const mark = hEl('span', 'home-study-signet-mark');
            mark.setAttribute('aria-hidden', 'true');
            mark.appendChild(homeIcon('etude'));
            const arrow = hEl('span', 'home-study-signet-arrow', '›');
            arrow.setAttribute('aria-hidden', 'true');
            featured.prepend(mark);
            featured.appendChild(arrow);
        } else {
            featured.prepend(homeIcon('etude'));
        }
        study.appendChild(featured);
    }
    if (mitsvaCard) {
        study.appendChild(mitsvaCard);
    }
    const otherStudies = [...secondRow, ...firstRow];
    if (otherStudies.length) {
        const more = homeDisclosure('study', 'Les autres études du jour');
        const list = hEl('div', 'home-study-list');
        otherStudies.forEach(card => list.appendChild(homeStudyColumn(card)));
        more.appendChild(list);
        study.appendChild(more);
    }
    if (featured || mitsvaCard || otherStudies.length) content.appendChild(study);
    // Profil « Femme » (js/app/first-profile.js) : un accès direct aux mitsvot des femmes.
    if (typeof profileGender === 'function' && profileGender() === 'f') {
        const wrow = hEl('div', 'home-cards');
        const wcard = homeInfoCard(t('welcome.women_card_label'), t('welcome.women_card_value'), t('welcome.women_card_sub'), () => homeOpenWomen());
        wcard.classList.add('home-card-wide');
        wrow.appendChild(wcard);
        content.appendChild(wrow);
    }
    // « Étudié » (facultatif, désactivé par défaut) : une case par étude qui existe aujourd'hui.
    if (typeof studyChips === 'function') {
        const kinds = [];
        if (daf) kinds.push('daf');
        if (tehilim) kinds.push('tehilim');
        if (my) kinds.push('mishna');
        if (mitsva) kinds.push('mitsva');
        const chips = studyChips(kinds, day.fixed);
        if (chips) study.appendChild(chips);
    }

    // La révision du jour : la carte n'apparaît que s'il y a quelque chose à revoir.
    const due = typeof reviewSummary === 'function' ? reviewSummary() : null;
    if (due && due.total) {
        const review = hEl('div', 'home-cards');
        const card = homeInfoCard('À réviser', t('review.progress_due', { total: due.total }), 'Une séance de ' + due.session + ' questions', () => openReview('screen-main'));
        card.classList.add('home-card-wide');
        review.appendChild(card);
        content.appendChild(review);
    }

    homeHilloulot(content, day);

    const resume = homeResume();
    if (resume.length) {
        content.appendChild(hEl('h2', 'home-section-title', 'Reprendre'));
        content.appendChild(homeRows(resume));
    }
    const practice = [];
    if (typeof profileGender === 'function' && profileGender() === 'f') practice.push({ id: 'hallah', he: 'הפרשת חלה', fr: 'Hafrachat halla', desc: t('hallah.row_desc'), run: () => homeOpenHallah() });
    if (typeof profileGender === 'function' && profileGender() === 'f') practice.push({ id: 'nidda', he: 'נידה', fr: 'Pureté familiale', desc: t('nidda.row_desc'), run: () => homeOpenNidda() });
    if (practice.length) {
        const practiceSection = homeDisclosure('practice', 'Pratique', 'explorer', 'Halla et pureté familiale');
        practiceSection.appendChild(homeRows(practice));
        content.appendChild(practiceSection);
    }
    homeGamesSection(content, day);
}

// « Jouer », sous « Reprendre » et « Pratique » : le défi du jour, la série, et le quiz de la paracha de la semaine.
function homeGamesSection(content, day) {
    // Le parcours reste immédiatement accessible ; les autres jeux sont regroupés.
    if (typeof pathCardParts === 'function') {
        const parts = pathCardParts();
        content.appendChild(homeRows([{ icon: 'jouer', fr: t('path.card_label'), desc: parts.value + ' · ' + parts.sub, run: () => openPath('screen-main') }]));
    }
    const more = homeDisclosure('games', 'Défi et autres jeux', 'jouer');
    const games = hEl('div', 'home-games-list');
    more.appendChild(games);
    // Le défi du jour et la série : deux cartes côte à côte ; le Chabbat et les jours de fête, il n'y a pas de défi et la série seule s'affiche (gelée, si elle existe).
    if (typeof dailygameIsRestDay === 'function') {
        const row = hEl('div', 'home-cards');
        if (!dailygameIsRestDay()) {
            const doneToday = dailygameResult();
            row.appendChild(homeInfoCard('Défi du jour', doneToday ? t('dailygame.card_done', { score: doneToday.score, max: doneToday.total * DailyGameCore.POINTS }) : t('dailygame.card_value'),
                t(doneToday ? 'dailygame.card_sub_done' : 'dailygame.card_sub'), () => openDailyGame('screen-main')));
        }
        if (typeof progressStreak === 'function') {
            const st = progressStreak();
            const sub = st.status === 'active' ? t('progress.card_sub_active', { best: st.longest }) : st.status === 'pending' ? t('progress.card_sub_pending')
                : st.status === 'frozen' ? t('progress.card_sub_frozen') : t('progress.card_sub_none');
            row.appendChild(homeInfoCard(t('progress.card_label'), st.current > 0 ? progressStreakText(st.current) : t('progress.card_none'), sub, () => openProgress('screen-main')));
        }
        if (row.childElementCount === 1) row.firstChild.classList.add('home-card-wide');
        if (row.childElementCount) games.appendChild(row);
    }

    // Le quiz de la paracha de la semaine, s'il existe : trois niveaux, un clic.
    const weekPar = homeQuizIndex ? homeParashaName(day) : null;
    const weekSlug = weekPar ? Object.keys(homeQuizIndex.parashot).find(k => homeQuizIndex.parashot[k].index === weekPar.index) : null;
    if (weekSlug) {
        const counts = homeQuizIndex.parashot[weekSlug].counts;
        const quiz = hEl('div', 'home-cards');
        const card = homeInfoCard(t('pquiz.card_label'), weekPar.name, t('pquiz.card_sub', { n: counts[1] + counts[2] + counts[3] }), () => openParashaQuiz('screen-main', weekSlug));
        card.classList.add('home-card-wide');
        quiz.appendChild(card);
        games.appendChild(quiz);
    }

    if (games.childElementCount) content.appendChild(more);
}

// --- Réglages --------------------------------------------------------------------------------------------------------------------------------------
function openSettings() {
    if (typeof apRender === 'function') apRender();
    openModal('modal-settings');
}

function closeSettings() {
    closeModal('modal-settings');
}

// Charge les textes de l'interface (ui/fr.json, voir js/i18n.js), puis construit l'accueil : les outils en ont besoin pour leur contenu généré
// dynamiquement (dates, tableaux…).
window.onload = async () => {
    if (typeof i18n !== 'undefined') await i18n.init();
    homeInit();
    remindersStart();
    if (typeof widgetsStart === 'function') widgetsStart();   // les widgets de l'iPhone (js/app/widgets.js)
    // Lien direct de partage/test : la boussole n'a pas besoin du profil de prière.
    if (window.location.hash === '#boussole') { openTool('kotel'); return; }
    // Premier lancement : la fiche d'accueil (profil et rite, js/app/first-profile.js).
    profileWelcomeMaybeShow();
};

// Les rappels (notifications locales) sont reprogrammés à l'ouverture de l'app et à chaque retour au premier plan : iOS n'en garde que quelques-uns
// en attente, on renouvelle donc les prochains jours à chaque fois (voir js/notifications.js).
function remindersStart() {
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
    TorahAxeNotifications.scheduleZmanim();
    // Toucher une notification ouvre directement l'écran concerné : le compte de l'Omer, ou les dates personnelles.
    TorahAxeNotifications.onOpen(extra => {
        if (extra.route === 'omer' && typeof openOmer === 'function') openOmer('screen-main', { day: extra.day, mode: extra.mode });
        else if (extra.route === 'hanouka' && typeof openHanouka === 'function') openHanouka('screen-main', { night: extra.night, friday: extra.friday });
        else if (extra.route === 'dates' && typeof openDates === 'function') openDates('screen-main');
    });
    try {
        window.Capacitor.Plugins.App.addListener('appStateChange', (state) => { if (state && state.isActive) TorahAxeNotifications.scheduleZmanim(); });
    } catch (e) { /* sans l'événement de l'app : on se rabat sur la visibilité de la page */ }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') TorahAxeNotifications.scheduleZmanim(); });
}
