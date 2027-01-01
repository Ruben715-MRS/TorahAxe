// Réglages : le sommaire, ses catégories (SETTINGS_CATS) et leurs pages. Apparence : thème, couleur, fond d'écran, motif. Les choix sont gardés dans localStorage (AppearanceCore.KEY).
// L'application des attributs se fait aussi très tôt, depuis <head> (voir index.html), pour éviter un flash de thème.

let apPrefs = AppearanceCore.normalize(null);
let apMedia = null;

// Lu à neuf à chaque fois : après un passage en arrière-plan, l'ancien MediaQueryList d'iOS peut rester sur une valeur périmée.
function apPrefersDark() {
    let matches = false;
    try { matches = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { matches = !!(apMedia && apMedia.matches); }
    return AppearanceCore.systemPrefersDark(window.__axeSystemTheme, matches);
}
function apLoad() {
    try { apPrefs = AppearanceCore.normalize(JSON.parse(localStorage.getItem(AppearanceCore.KEY) || 'null')); } catch (e) { apPrefs = AppearanceCore.normalize(null); }
}
function apSave() {
    try { localStorage.setItem(AppearanceCore.KEY, JSON.stringify(apPrefs)); } catch (e) { /* stockage indisponible : valable pour cette séance */ }
}
function apApply() {
    AppearanceCore.apply(document.documentElement, apPrefs, apPrefersDark());
}

const AP_GROUPS = [
    { key: 'theme', label: tx('Thème'), options: [['auto', tx('Auto')], ['light', tx('Clair')], ['dark', tx('Sombre')]],
      note: tx('« Auto » suit le mode clair ou sombre du téléphone.')
        // L'icône ne se personnalise ainsi que sur iPhone et iPad.
        + (window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android' ? '' : ' ' + tx('L\'icône de l\'app se règle depuis l\'écran d\'accueil de l\'iPhone : appui long sur le fond, puis Modifier › Personnaliser (iOS 18 ou plus).')) },
    // Une pastille par teinte (la 3e valeur : sa couleur, la même que --accent dans css/style.css).
    { key: 'accent', label: tx('Couleur'), swatches: true,
      options: [['blue', tx('Bleu nuit'), '#001a4b'], ['green', tx('Vert sapin'), '#0f3d2e'], ['burgundy', tx('Bordeaux'), '#5c1424'],
                ['terracotta', tx('Terracotta'), '#8a3214'], ['raspberry', tx('Framboise'), '#7a1a4a'], ['walnut', tx('Noyer'), '#3e2a1e']],
      note: tx('Pour les fonds, les cartes, les titres et les liens ; les tuiles gardent leurs couleurs.') },
    { key: 'wallpaper', label: tx('Fond d\'écran'), options: [['none', tx('Aucun')], ['sand', tx('Sable')], ['sky', tx('Ciel')], ['sage', tx('Sauge')], ['slate', tx('Ardoise')]] },
    { key: 'motif', label: tx('Motif'), options: [['none', tx('Aucun')], ['dots', tx('Points')], ['grid', tx('Quadrillage')], ['meander', tx('Frise')]] },
    { key: 'intensity', label: tx('Intensité du motif'), options: [['low', tx('Faible')], ['medium', tx('Moyenne')], ['high', tx('Forte')]],
      onlyWithMotif: true }
];

// --- Le sommaire et ses catégories -----------------------------------------------------------------------------------------------------------------
// Les Réglages s'ouvrent sur un sommaire d'un écran : une ligne par catégorie, la valeur actuelle à droite. Chaque ligne ouvre sa page dans la même
// fenêtre ; ‹ ramène au sommaire, puis ferme. Un nouveau réglage se range dans le `render` d'une catégorie. `icon` : tracé SVG dans un carré de 24.
const SETTINGS_CATS = [
    { id: 'apparence', name: tx('Apparence'), icon: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',
      value: () => apOptionName('theme') + ' · ' + apOptionName('accent'),
      render: body => { langRender(body); eveningNameRender(body); hourFormatRender(body); unitSystemRender(body); apGroupsRender(body); if (typeof widgetThemeRender === 'function') widgetThemeRender(body); } },
    { id: 'profil', name: tx('Profil et rite'), icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
      value: () => t(RITE_NAMES[riteFull()]),
      render: body => { ritRender(body); profileRender(body); } },
    { id: 'accueil', name: tx('Accueil et étude'), icon: 'M3 11l9-8 9 8M5 10v10h14V10',
      value: () => {
          const n = StudyCore.KINDS.filter(kind => studyCardOn(kind)).length;
          return n > 1 ? tx('{n} cartes', { n }) : n ? tx('1 carte') : tx('Aucune carte');
      },
      render: body => {
          homeCountdownSettingsRender(body);
          homeHilSettingsRender(body);
          if (typeof stCardsRender === 'function') stCardsRender(body);
          if (typeof stRender === 'function') stRender(body);
          if (typeof cyclesSettingsRender === 'function') cyclesSettingsRender(body);
      } },
    { id: 'lecture', name: tx('Lecture'), icon: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
      value: () => { const f = rdFonts().find(x => x.id === rdFontId()); return f ? f.label : ''; },
      render: body => rdRender(body) },
    { id: 'rappels', name: tx('Lieu et rappels'), icon: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0',
      value: () => { const p = typeof sdReadPlace === 'function' ? sdReadPlace() : null; return p && p.name ? p.name : ''; },
      render: body => rmRender(body) },
    { id: 'sons', name: tx('Sons et vibrations'), icon: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
      value: () => {
          const n = ['sound', 'haptics'].filter(k => appSettings[k] !== false).length;
          return [tx('Coupés'), tx('En partie'), tx('Activés')][n];
      },
      render: body => fbRender(body) },
    { id: 'donnees', name: tx('Mes données'), icon: 'M12 3v12M7 8l5-5 5 5M4 15v5h16v-5',
      render: body => { dtRender(body); plRender(body); } },
    { id: 'apropos', name: tx('À propos'), icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.8v.1',
      value: () => AB_VERSION,
      render: body => abRender(body) }
];
let settingsCat = '';   // la catégorie ouverte, ou '' pour le sommaire

function apOptionName(key) {
    const o = AP_GROUPS.find(g => g.key === key).options.find(x => x[0] === apPrefs[key]);
    return o ? o[1] : '';
}

// Ouvre une catégorie ('' : le sommaire), en haut de page.
function settingsShow(id) {
    const from = settingsCat;
    settingsCat = SETTINGS_CATS.some(c => c.id === id) ? id : '';
    // Quitter Mes données ferme la caméra, les codes affichés et la demande de confirmation.
    if (from !== settingsCat) uiHelpOpen.clear();   // en changeant de page, les explications se referment
    if (from === 'donnees' && settingsCat !== 'donnees') { dtStopScan(); dtTransfer = null; dtReceive = null; dtConfirm = false; dtMsg = ''; plConfirmId = ''; }
    apRender();
    const body = document.getElementById('settings-body');
    if (body) body.scrollTop = 0;
}

// Le bouton ‹ : d'une catégorie au sommaire (le clavier retrouve la ligne quittée), du sommaire à l'app.
function settingsBack() {
    if (!settingsCat) { closeSettings(); return; }
    const from = settingsCat;
    settingsShow('');
    const row = document.getElementById('settings-cat-' + from);
    if (row) row.focus({ preventScroll: true });
}

function settingsIcon(d) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'settings-cat-icon');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
}

function settingsHomeRender(body) {
    if (typeof simShortcutRender === 'function') simShortcutRender(body);   // Simulation de moment : ouvre sa feuille (js/app/simulation.js)
    const list = uiList('settings-cats');
    SETTINGS_CATS.forEach(c => {
        const row = uiLinkRow({ title: c.name, id: 'settings-cat-' + c.id, onClick: () => {
            settingsShow(c.id);
            const back = document.getElementById('settings-back');
            if (back) back.focus({ preventScroll: true });
        } });
        row.prepend(settingsIcon(c.icon));
        const value = c.value ? c.value() : '';
        if (value) row.appendChild(uiNode('span', 'settings-cat-value', value));
        list.appendChild(row);
    });
    body.appendChild(list);
}

// Redessine la page ouverte des Réglages (sommaire ou catégorie) : appelé après chaque changement.
function apRender() {
    const body = document.getElementById('settings-body');
    if (!body) return;
    const cat = SETTINGS_CATS.find(c => c.id === settingsCat);
    const title = document.getElementById('settings-title');
    if (title) title.textContent = cat ? cat.name : tx('Réglages');
    const back = document.getElementById('settings-back');
    if (back) back.setAttribute('aria-label', cat ? tx('Retour aux réglages') : tx('Fermer'));
    body.textContent = '';
    if (cat) cat.render(body); else settingsHomeRender(body);
}

function apGroupsRender(body) {
    AP_GROUPS.forEach(function (g) {
        if (g.onlyWithMotif && apPrefs.motif === 'none') return;
        const group = document.createElement('div');
        group.className = 'settings-group';
        const label = document.createElement('div');
        label.className = 'settings-label';
        label.textContent = g.label;
        const seg = document.createElement('div');
        seg.className = g.swatches ? 'ap-swatches' : 'segmented';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', g.label);
        g.options.forEach(function (o) {
            const b = document.createElement('button');
            b.type = 'button';
            const on = apPrefs[g.key] === o[0];
            if (g.swatches) {
                const dot = document.createElement('span');
                dot.className = 'ap-swatch-dot';
                dot.style.background = o[2];
                const name = document.createElement('span');
                name.className = 'ap-swatch-name';
                name.textContent = o[1];
                b.append(dot, name);
                b.className = 'ap-swatch' + (on ? ' active' : '');
            } else {
                b.textContent = o[1];
                b.className = on ? 'active' : '';
            }
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.onclick = function () { apSet(g.key, o[0]); };
            seg.appendChild(b);
        });
        group.append(label, seg);
        if (g.note) uiHelp(label, g.note);
        body.appendChild(group);
    });
}

const HOME_HIL_KEY = 'torahaxe_home_hilloulot_v1';
let homeHilPlace = (() => {
    try { return HilloulotCore.place(localStorage.getItem(HOME_HIL_KEY)); } catch (e) { return 'top'; }
})();

function homeHilSettingsRender(body) {
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', tx('Bandeau des hilloulot'));
    [['top', tx('En haut')], ['bottom', tx('En bas')], ['hidden', tx('Masqué')]].forEach(([id, label]) => {
        seg.appendChild(rdChip(label, homeHilPlace === id, () => {
            homeHilPlace = id;
            try { localStorage.setItem(HOME_HIL_KEY, id); } catch (e) { /* réglage non gardé */ }
            apRender();
            if (homeVisible() && homeTab === 'today') homeRender(true);
        }));
    });
    rdGroup(body, tx('Bandeau des hilloulot'), seg, tx('Les maîtres dont c\'est l\'anniversaire du décès\u00A0; absent les jours où il n\'y en a pas.'));
}

const HOME_COUNTDOWN_KEY = 'torahaxe_home_countdown_v1';
let homeCountdownEnabled = (() => {
    try { return localStorage.getItem(HOME_COUNTDOWN_KEY) === 'true'; } catch (e) { return false; }
})();

function homeCountdownSettingsRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    group.appendChild(uiListHead(tx('Accueil')));
    const list = uiList();
    list.appendChild(uiSwitchRow({
        title: tx('Compte à rebours de la prière'),
        checked: homeCountdownEnabled,
        onChange: on => {
            homeCountdownEnabled = on;
            try { localStorage.setItem(HOME_COUNTDOWN_KEY, String(on)); } catch (e) { /* valable pour cette séance */ }
            homeRefresh();
        }
    }));
    list.appendChild(uiSwitchRow({
        title: tx('Liste des préparatifs'),
        sub: tx('À cocher la veille de Chabbat et des fêtes'),
        checked: shabbatPrepShown,
        onChange: on => {
            shabbatPrepSetShown(on);
            homeRefresh();
        }
    }));
    group.appendChild(list);
    body.appendChild(group);
}

// --- Rite : séfarade ou ashkénaze -------------------------------------------------------------------------------------------------------------------------
// Un réglage global, gardé sur l'appareil. Il choisit le vocabulaire (« Hazkara » chez les séfarades, « Yahrzeit » chez les ashkénazes) et, pour les dates personnelles, la règle de l'Adar
// (js/personalDatesCore.js). Les écrans Bénédictions et Siddour gardent leur propre choix de rite ; s'il n'a jamais été fait, Bénédictions prend celui-ci. Sans choix enregistré : séfarade.
const RITE_KEY = 'torahaxe_rite_v1';
const RITE_NAMES = { sefarade: 'dates.rite_sefarade', ashkenaze: 'dates.rite_ashkenaze', habad: 'dates.rite_habad' };

// Le rite que l'utilisateur a choisi, ou null s'il n'en a jamais choisi.
function riteStored() {
    try { const v = localStorage.getItem(RITE_KEY); return RITE_NAMES[v] ? v : null; } catch (e) { return null; }
}
// Le rite choisi tel quel (séfarade, ashkénaze, 'Habad) : le Siddour et les Bénédictions s'y règlent.
function riteFull() { return riteStored() || 'sefarade'; }
// Pour les dates (mot du jour anniversaire, règle de l'Adar), 'Habad suit l'usage ashkénaze.
function riteGet() { const r = riteFull(); return r === 'habad' ? 'ashkenaze' : r; }

// Le mot du jour anniversaire d'un décès : « Hazkara » (séfarade) ou « Yahrzeit » (ashkénaze).
function datesTerm() { return t(riteGet() === 'ashkenaze' ? 'dates.term_yahrzeit' : 'dates.term_hazkara'); }

function riteSet(rite) {
    if (!RITE_NAMES[rite]) return;
    try { localStorage.setItem(RITE_KEY, rite); localStorage.removeItem('benediction-rite'); } catch (e) { /* valable pour cette séance */ }
    // Le Siddour (Birkat haMazon, Méeïn chalosh) et l'écran Bénédictions suivent le nouveau rite.
    if (typeof sdApplyRite === 'function') sdApplyRite();
    // Le rite change la règle de l'Adar : les rappels des dates personnelles sont recalculés.
    if (typeof TorahAxeNotifications !== 'undefined' && TorahAxeNotifications.isSupported()) TorahAxeNotifications.scheduleZmanim();
    apRender();
}

// La langue de l'application. Rien ne s'affiche tant qu'une seule langue est ouverte au public (`ready`, js/languageCore.js).
function langRender(body) {
    const langs = LanguageCore.ready();
    if (langs.length < 2) return;
    const row = document.createElement('div');
    row.className = 'ben-rites seg-2';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', tx('Langue'));
    langs.forEach(function (l) {
        const b = rdChip(l.name, l.id === UI_LANG, function () {
            if (l.id === UI_LANG) return;
            try { localStorage.setItem(LanguageCore.STORE_KEY, l.id); } catch (e) { return; }
            location.reload();   // les écrans construisent leurs tableaux au chargement
        });
        b.lang = l.id;
        b.classList.add('ben-rite');
        const flag = document.createElement('span');
        flag.textContent = l.flag + ' ';
        flag.setAttribute('aria-hidden', 'true');   // le nom de la langue suffit au lecteur d'écran
        b.prepend(flag);
        row.appendChild(b);
    });
    rdGroup(body, tx('Langue'), row);
}
// En anglais seulement : l'heure sur 12 h (AM/PM) ou sur 24 h.
function hourFormatRender(body) {
    if (UI_LANG !== 'en') return;
    const row = document.createElement('div');
    row.className = 'ben-rites seg-2';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', tx('Format de l\'heure'));
    [['12', 'AM/PM'], ['24', '24h']].forEach(function (option) {
        const current = UI_HOUR12 ? '12' : '24';
        const b = rdChip(option[1], option[0] === current, function () {
            if (option[0] === current) return;
            try { localStorage.setItem(LanguageCore.HOUR_KEY, option[0]); } catch (e) { return; }
            location.reload();
        });
        b.classList.add('ben-rite');
        row.appendChild(b);
    });
    rdGroup(body, tx('Format de l\'heure'), row);
}
// En anglais seulement : poids et mesures américains ou métriques.
function unitSystemRender(body) {
    if (UI_LANG !== 'en') return;
    const row = document.createElement('div');
    row.className = 'ben-rites seg-2';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', tx('Poids et mesures'));
    [['us', 'US (lb, ft)'], ['metric', 'Metric (kg, m)']].forEach(function (option) {
        const current = UI_US ? 'us' : 'metric';
        const b = rdChip(option[1], option[0] === current, function () {
            if (option[0] === current) return;
            try { localStorage.setItem(LanguageCore.UNITS_KEY, option[0]); } catch (e) { return; }
            location.reload();
        });
        b.classList.add('ben-rite');
        row.appendChild(b);
    });
    rdGroup(body, tx('Poids et mesures'), row);
}
// En anglais seulement : l'office du soir s'appelle « Arvit » ou « Maariv », selon l'usage de chacun.
function eveningNameRender(body) {
    if (UI_LANG !== 'en') return;
    const row = document.createElement('div');
    row.className = 'ben-rites seg-2';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', tx('Office du soir'));
    LanguageCore.EVENING_NAMES.forEach(function (name) {
        const b = rdChip(name, name === UI_EVENING, function () {
            if (name === UI_EVENING) return;
            try { localStorage.setItem(LanguageCore.EVENING_KEY, name); } catch (e) { return; }
            location.reload();
        });
        b.classList.add('ben-rite');
        row.appendChild(b);
    });
    rdGroup(body, tx('Office du soir'), row);
}
function ritRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('dates.rite_label');
    // Même bande que le rite des Bénédictions et des Périodes (.ben-rites) : c'est le même réglage, il a le même aspect partout.
    const seg = document.createElement('div');
    seg.className = 'ben-rites';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('dates.rite_label'));
    Object.keys(RITE_NAMES).forEach(function (id) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t(RITE_NAMES[id]);
        const on = riteFull() === id;
        b.className = 'ben-rite';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.onclick = function () { riteSet(id); };
        seg.appendChild(b);
    });
    group.append(label, seg);
    uiHelp(label, t('dates.rite_note'));
    body.appendChild(group);
}

// --- Lecture : police hébraïque, voyelles, vitesse du défilement, lieu et rappels ------------------------------------------------------------------
// Ces réglages écrivent dans le stockage des outils qui les lisent déjà (Tikkoun et Siddour : la police ; Siddour : les voyelles ;
// défilement automatique : la vitesse) : un seul endroit pour les choisir, et chaque outil garde son propre sélecteur.
const RD_SPEED_COUNT = 7;

function rdFonts() { return typeof TORAH_READER_FONTS !== 'undefined' ? TORAH_READER_FONTS : []; }

function rdReadJson(key) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
}
function rdFontId() {
    const fonts = rdFonts();
    if (typeof torahReaderFontId === 'function') return torahReaderFontId();
    return fonts.length ? fonts[0].id : '';
}
function rdNiqqud() {
    const p = rdReadJson('siddurPrefs');
    return typeof p.niqqud === 'boolean' ? p.niqqud : true;
}
function rdSounds() {
    const p = rdReadJson('siddurPrefs');
    return p.sounds === true;
}
function rdSetSounds(on) {
    const p = rdReadJson('siddurPrefs');
    p.sounds = on;
    try { localStorage.setItem('siddurPrefs', JSON.stringify(p)); } catch (e) { /* valable pour cette séance */ }
    apRender();
}
function rdSpeed() {
    return typeof autoScrollStoredSpeed === 'function' ? autoScrollStoredSpeed() : 2;
}

function rdSetFont(id) {
    if (!rdFonts().some(function (f) { return f.id === id; })) return;
    try { localStorage.setItem('torahaxe_torah_reader_font_v2', id); } catch (e) { /* valable pour cette séance */ }
    const p = rdReadJson('siddurPrefs');
    p.font = id;
    try { localStorage.setItem('siddurPrefs', JSON.stringify(p)); } catch (e) { /* idem */ }
    apRender();
}
function rdSetNiqqud(on) {
    const p = rdReadJson('siddurPrefs');
    p.niqqud = on;
    try { localStorage.setItem('siddurPrefs', JSON.stringify(p)); } catch (e) { /* valable pour cette séance */ }
    apRender();
}
function rdSetSpeed(i) {
    try { localStorage.setItem('autoScrollSpeed', String(i)); } catch (e) { /* valable pour cette séance */ }
    apRender();
}
function rdOpenZmanim() {
    closeSettings();
    if (typeof openTool === 'function') openTool('zmanim', 'screen-main');
    if (typeof zmOpenSettings === 'function') zmOpenSettings();
}

function rdChip(text, on, onclick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.className = on ? 'active' : '';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.onclick = onclick;
    return b;
}
function rdGroup(body, labelText, control, noteText) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    if (labelText) {   // sans libellé quand le titre de la page le dit déjà
        const label = document.createElement('div');
        label.className = 'settings-label';
        label.textContent = labelText;
        group.appendChild(label);
    }
    group.appendChild(control);
    if (noteText && labelText) uiHelp(group.firstChild, noteText);
    body.appendChild(group);
}

// L'aperçu sous les polices : le début de Béréchit dans la police choisie, avec voyelles et taamim puis sans, sans quitter les réglages.
function rdFontPreview(font) {
    const box = document.createElement('div');
    box.className = 'font-preview';
    box.lang = 'he';
    box.dir = 'rtl';
    box.style.fontFamily = font.stack;
    ['בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם', 'בראשית ברא אלהים את השמים'].forEach(function (line) {
        const p = document.createElement('p');
        p.textContent = line;
        box.appendChild(p);
    });
    return box;
}

function rdRender(body) {
    const fonts = rdFonts();
    if (fonts.length) {
        const cur = rdFontId();
        const grid = document.createElement('div');
        grid.className = 'profile-choices';
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-label', tx('Police hébraïque'));
        fonts.forEach(function (f) { grid.appendChild(rdChip(f.label, f.id === cur, function () { rdSetFont(f.id); })); });
        const box = document.createElement('div');
        box.append(grid, rdFontPreview(fonts.find(function (f) { return f.id === cur; }) || fonts[0]));
        rdGroup(body, tx('Police hébraïque'), box, tx('Pour le Tikkoun (Torah) et le Siddour. Chaque outil garde son propre sélecteur.'));
    }

    const nq = rdNiqqud();
    const vow = document.createElement('div');
    vow.className = 'segmented';
    vow.setAttribute('role', 'group');
    vow.setAttribute('aria-label', tx('Voyelles dans le Siddour'));
    vow.append(rdChip(tx('Avec voyelles'), nq, function () { rdSetNiqqud(true); }), rdChip(tx('Sans voyelles'), !nq, function () { rdSetNiqqud(false); }));
    rdGroup(body, tx('Voyelles (nikoud) dans le Siddour'), vow, tx('Se change aussi depuis l\'affichage du Siddour.'));

    const sn = rdSounds();
    const snd = document.createElement('div');
    snd.className = 'segmented';
    snd.setAttribute('role', 'group');
    snd.setAttribute('aria-label', tx('Sons particuliers en gras dans le Siddour'));
    snd.append(rdChip(tx('En gras'), sn, function () { rdSetSounds(true); }), rdChip(tx('Normal'), !sn, function () { rdSetSounds(false); }));
    rdGroup(body, tx('Sons particuliers en gras (Siddour)'), snd, tx('Gros kamats [o], chéva na [é] et daguèch dur : la lettre entière est en gras. Seuls les cas sûrs sont marqués.'));

    const sp = rdSpeed();
    const spd = document.createElement('div');
    spd.className = 'segmented';
    spd.setAttribute('role', 'group');
    spd.setAttribute('aria-label', tx('Vitesse du défilement automatique'));
    for (let i = 0; i < RD_SPEED_COUNT; i++) (function (k) { spd.appendChild(rdChip(String(k + 1), k === sp, function () { rdSetSpeed(k); })); })(i);
    rdGroup(body, tx('Défilement automatique'), spd, tx('Vitesse de départ, de 1 (lente) à 7 (rapide). Elle suit la dernière vitesse que vous avez réglée dans un texte.'));
}

// Lieu et rappels : le lien vers les réglages des Zmanim, puis le rappel de citation.
function rmRender(body) {
    const zm = document.createElement('button');
    zm.type = 'button';
    zm.className = 'settings-link-btn';
    zm.textContent = tx('Lieu, opinions et rappels ›');
    zm.onclick = rdOpenZmanim;
    rdGroup(body, tx('Zmanim'), zm, tx('Votre lieu, les opinions de calcul et les notifications (bougies, Omer, Roch \'Hodesh…).'));
    if (typeof widgetPrayerActivitiesRender === 'function') widgetPrayerActivitiesRender(body);   // Activités en direct des prières (js/app/widgets.js) : seulement dans l'app iPhone
    if (typeof wakeAlarmRender === 'function') wakeAlarmRender(body);   // Réveil de Chabbat et de Yom Tov (js/app/wake-alarm.js) : seulement dans l'app
    if (typeof quoteReminderRender === 'function') quoteReminderRender(body);   // « Rappel de citation » (js/app/quote-reminder.js) : seulement dans l'app iPhone
}

function apSet(key, value) {
    apPrefs = AppearanceCore.normalize(Object.assign({}, apPrefs, { [key]: value }));
    apSave();
    apApply();
    apRender();
}

function apInit() {
    try { apMedia = window.matchMedia('(prefers-color-scheme : dark)'); } catch (e) { apMedia = null; }
    apLoad();
    apApply();
    if (apMedia && apMedia.addEventListener) apMedia.addEventListener('change', function () { if (apPrefs.theme === 'auto') apApply(); });
}
apInit();
// Page restaurée depuis le cache arrière/avant (iOS) ou rechargée : on repose les attributs depuis le stockage.
window.addEventListener('pageshow', function () { apLoad(); apApply(); });
// Retour au premier plan : le thème « Auto » est recalculé, sans se fier au dernier événement reçu pendant la mise en veille.
// « axesystemtheme » vient du code natif de l'app iPhone (ios/App/App/MainViewController.swift).
window.addEventListener('axesystemtheme', function () { if (apPrefs.theme === 'auto') apApply(); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && apPrefs.theme === 'auto') apApply(); });
window.addEventListener('focus', function () { if (apPrefs.theme === 'auto') apApply(); });

// --- Sons et vibrations ----------------------------------------------------------------------------------------------------------------------------
// appSettings (js/app/friseShim.js) porte `sound` et `haptics`, lus par js/audio.js ; on le garde sur l'appareil. `settingsSave` est aussi appelé
// par la frise et par js/location.js : il enregistre tout appSettings.
const AS_KEY = 'torahaxeAppSettings';

function settingsSave(s) {
    try { localStorage.setItem(AS_KEY, JSON.stringify(s)); } catch (e) { /* valable pour cette séance */ }
}
function asLoad() {
    if (typeof appSettings === 'undefined') return;
    try {
        const v = JSON.parse(localStorage.getItem(AS_KEY) || 'null');
        if (!v || typeof v !== 'object') return;
        if (typeof v.sound === 'boolean') appSettings.sound = v.sound;
        if (typeof v.haptics === 'boolean') appSettings.haptics = v.haptics;
        if (typeof v.roundLength === 'number' || typeof v.roundLength === 'string') appSettings.roundLength = v.roundLength;
        ['axesLegendPinned', 'locationPromptShown'].forEach(function (k) { if (typeof v[k] === 'boolean') appSettings[k] = v[k]; });
    } catch (e) { /* réglages par défaut */ }
}
window.addEventListener('load', asLoad);

function fbSet(key, on) {
    if (typeof appSettings === 'undefined') return;
    appSettings[key] = on;
    settingsSave(appSettings);
    if (on && key === 'haptics' && typeof triggerHaptic === 'function') triggerHaptic('success');
    apRender();
}
function fbRender(body) {
    if (typeof appSettings === 'undefined') return;
    [['sound', tx('Sons'), tx('Les petits sons des jeux (frise, roue…) et de la boîte de tsédaka.')], ['haptics', tx('Vibrations'), tx('Le retour tactile des jeux, du Kotel et de la boîte de tsédaka.')]].forEach(function (d) {
        const on = appSettings[d[0]] !== false;
        const seg = document.createElement('div');
        seg.className = 'segmented';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', d[1]);
        seg.append(rdChip(tx('Activés'), on, function () { fbSet(d[0], true); }), rdChip(tx('Coupés'), !on, function () { fbSet(d[0], false); }));
        rdGroup(body, d[1], seg, d[2]);
    });
}

// --- Textes hors-ligne (application iOS allégée seulement : build --slim, voir js/app/data-packs.js) -----------------------------------------------
// Sur le web et dans l'app qui embarque tout, TorahPacks est inactif : cette section n'apparaît pas.
const plBusy = {};        // id du pack → { done, total } pendant son téléchargement
let plConfirmId = '';     // pack dont la suppression attend une seconde pression
let plMsg = '';
function plMessage(text) { plMsg = text; apRender(); }
// L'avancement change le seul texte de la ligne : redessiner la page à chaque fichier la laissait vide (elle relit d'abord l'état de tous les packs) et freinait le téléchargement.
function plBusyText(p) { return tx('Téléchargement… {done} sur {v}', { done: p.done, v: p.total }); }
function plProgress(id, p) {
    plBusy[id] = p;
    const info = document.querySelector('.pl-list [data-pack="' + id + '"]');
    if (info) info.textContent = info.dataset.head + plBusyText(p);
}
function plDownload(id) {
    if (plBusy[id]) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { plMessage(tx('Pas de connexion : le téléchargement est impossible pour le moment.')); return; }
    plMsg = '';
    plBusy[id] = { done: 0, total: 0 };
    apRender();
    TorahPacks.downloadPack(id, function (p) { plProgress(id, p); }).then(function (r) {
        delete plBusy[id];
        plMessage(r && r.failed ? tx('{failed} fichier(s) n\'ont pas pu être téléchargés. Vérifiez la connexion, puis réessayez\u00A0: ce qui est déjà arrivé est conservé.', { failed: r.failed }) : tx('Téléchargement terminé : ce texte est disponible sans connexion.'));
    }, function () { delete plBusy[id]; plMessage(tx('Le téléchargement a échoué. Vérifiez la connexion, puis réessayez.')); });
}
function plRemove(id) {
    if (plConfirmId !== id) { plConfirmId = id; plMsg = ''; apRender(); return; }
    plConfirmId = '';
    TorahPacks.removePack(id).then(function () { plMessage(tx('Texte retiré de l\'appareil. Il sera retéléchargé si vous l\'ouvrez avec une connexion.')); }, function () { plMessage(tx('Suppression impossible.')); });
}
function plRender(body) {
    if (typeof TorahPacks === 'undefined' || typeof DataPacksCore === 'undefined' || !TorahPacks.active()) return;
    const wrap = document.createElement('div');
    wrap.className = 'pl-list';
    rdGroup(body, tx('Textes hors-ligne'), wrap, tx('Ces textes ne sont pas dans l\'application : ils se téléchargent une fois, puis restent lisibles sans connexion. Les tailles sont celles occupées sur l\'appareil. Sans téléchargement préalable, un texte se télécharge à la première ouverture (connexion nécessaire).'));
    TorahPacks.manifest().then(function (m) {
        if (!m || !wrap.isConnected) return;
        const ids = Object.keys(m.packs);
        return Promise.all(ids.map(function (id) { return TorahPacks.status(id); })).then(function (list) {
            if (!wrap.isConnected) return;
            ids.forEach(function (id, i) {
                const prog = list[i];
                if (!prog) return;
                const pack = m.packs[id];
                const busy = plBusy[id];
                const st = DataPacksCore.state(prog);
                const row = document.createElement('div');
                row.className = 'settings-actions';
                const info = document.createElement('div');
                info.className = 'modal-desc';
                let status = st === 'full' ? tx('Sur l\'appareil') : (st === 'outdated' ? tx('Mise à jour disponible ({stale} fichier(s) corrigé(s))', { stale: prog.stale }) : (st === 'partial' ? tx('Partiel\u00A0: {have} sur {total} fichiers', { have: prog.have, total: prog.total }) : tx('Non téléchargé')));
                if (busy) status = plBusyText({ done: busy.done || prog.have, total: busy.total || prog.total });
                info.dataset.pack = id;
                info.dataset.head = tx(pack.label) + ' · ' + DataPacksCore.formatBytes(pack.bytes) + ' · ';
                info.textContent = info.dataset.head + status;
                row.appendChild(info);
                if (!busy && st !== 'full') {
                    const dl = document.createElement('button');
                    dl.type = 'button';
                    dl.className = 'settings-link-btn';
                    dl.textContent = st === 'outdated' ? tx('Mettre à jour ({v})', { v: DataPacksCore.formatBytes(prog.missingBytes) }) : (st === 'partial' ? tx('Compléter ({v})', { v: DataPacksCore.formatBytes(prog.missingBytes) }) : tx('Télécharger'));
                    dl.onclick = function () { plDownload(id); };
                    row.appendChild(dl);
                }
                if (!busy && st !== 'none') {
                    const rm = document.createElement('button');
                    rm.type = 'button';
                    rm.className = 'settings-link-btn settings-danger';
                    rm.textContent = plConfirmId === id ? tx('Confirmer : supprimer') : tx('Supprimer');
                    rm.onclick = function () { plRemove(id); };
                    row.appendChild(rm);
                }
                wrap.appendChild(row);
            });
            if (plMsg) {
                const msg = document.createElement('p');
                msg.className = 'modal-desc';
                msg.setAttribute('role', 'status');
                msg.textContent = plMsg;
                wrap.appendChild(msg);
            }
        });
    }).catch(function () { /* manifeste illisible : la section reste vide */ });
}

// --- Données : sauvegarde, restauration, remise à zéro ---------------------------------------------------------------------------------------------
let dtConfirm = false;   // « Tout effacer » attend une seconde pression
let dtMsg = '';
let dtTransfer = null;   // { code, svg } : le code de transfert affiché après « Envoyer un code »
let dtScan = null;       // { fresh, stop } : la caméra est ouverte pour lire un QR code
let dtReceive = null;    // { text, result } : la zone de saisie d'un code, puis ce que le code contient

function dtEntries() {
    const out = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out[k] = localStorage.getItem(k); } } catch (e) { /* rien à lire */ }
    return out;
}
function dtMessage(text) { dtStopScan(); dtMsg = text; dtConfirm = false; dtTransfer = null; dtReceive = null; apRender(); }

function dtExport() {
    const json = JSON.stringify(DataCore.buildExport(dtEntries()), null, 1);
    const name = DataCore.fileName();
    let file = null;
    try { file = new File([json], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: tx('Sauvegarde TorahAxe') }).then(function () { dtMessage(tx('Sauvegarde prête.')); }, function () { /* annulé */ });
        return;
    }
    try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        dtMessage(tx('Sauvegarde téléchargée ({name}).', { name }));
    } catch (e) { dtMessage(tx('Impossible de créer la sauvegarde sur cet appareil.')); }
}

// Écrit les données reçues (fichier ou code) dans le stockage, puis recharge l'application pour qu'elle les relise.
function dtApply(data) {
    try {
        Object.keys(data).forEach(function (k) { localStorage.setItem(k, data[k]); });
    } catch (e) { dtMessage(tx('Restauration impossible : le stockage est plein ou indisponible.')); return; }
    location.reload();
}

function dtImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
        const r = DataCore.parseImport(String(reader.result || ''));
        if (!r.ok) { dtMessage(r.error); return; }
        dtApply(r.data);
    };
    reader.onerror = function () { dtMessage(tx('Lecture du fichier impossible.')); };
    reader.readAsText(file);
}

// --- Transfert par code (et QR code) : js/app/transfer.js ---
function dtShowTransfer() {
    trMakeCode(dtEntries()).then(function (code) {
        dtMsg = ''; dtConfirm = false; dtReceive = null;
        dtTransfer = { code: code, svg: trQrSvg(code) };
        apRender();
    }, function () { dtMessage(tx('Impossible de créer le code sur cet appareil.')); });
}
function dtShowReceive() { dtMsg = ''; dtConfirm = false; dtTransfer = null; dtReceive = { text: '', result: null }; apRender(); }
function dtStopScan() { if (dtScan && dtScan.stop) dtScan.stop(); dtScan = null; }
function dtClosePanels() { dtStopScan(); dtTransfer = null; dtReceive = null; apRender(); }

function dtStartScan() {
    dtStopScan();
    dtScan = { fresh: true, stop: null };
    apRender();
    const video = document.querySelector('#settings-body .tr-video');
    if (!video || !dtScan) return;
    const mine = dtScan;
    const done = function (fn) { return function (arg) { if (dtScan !== mine) return; dtScan = null; fn(arg); }; };
    mine.stop = trScanStart(video, done(function (text) {
        dtReceive.text = text; dtReceive.result = null;
        dtReadReceive();
    }), done(function (msg) {
        dtReceive.result = { ok: false, error: msg };
        apRender();
    })).stop;
}

function dtCopy(text, field) {
    const done = function () { dtMsg = tx('Code copié.'); apRender(); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { field.select(); }); return; }
    try { field.select(); if (document.execCommand('copy')) { done(); return; } } catch (e) { /* le code reste sélectionné pour un copier manuel */ }
}
function dtShare(code) {
    if (!navigator.share) return;
    navigator.share({ title: tx('Sauvegarde TorahAxe'), text: trShareText(code) }).catch(function () { /* annulé */ });
}
function dtPaste(field) {
    if (!navigator.clipboard || !navigator.clipboard.readText) { field.focus(); return; }
    navigator.clipboard.readText().then(function (t) { field.value = t; dtReceive.text = t; dtReceive.result = null; dtReadReceive(); }, function () { field.focus(); });
}
function dtReadReceive() {
    const text = dtReceive.text;
    trReadCode(text).then(function (r) { if (dtReceive && dtReceive.text === text) { dtReceive.result = r; apRender(); } });
}

function dtButton(label, onclick, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'settings-link-btn' + (extraClass ? ' ' + extraClass : '');
    b.textContent = label;
    b.onclick = onclick;
    return b;
}
function dtActionRow(buttons) {
    const row = document.createElement('div');
    row.className = 'settings-actions-row';
    buttons.forEach(function (b) { row.appendChild(b); });
    return row;
}
function dtCodeField(value, readOnly) {
    const f = document.createElement('textarea');
    f.className = 'form-input tr-code';
    f.rows = 4;
    f.value = value;
    f.readOnly = readOnly;
    f.spellcheck = false;
    f.setAttribute('autocapitalize', 'off');
    f.setAttribute('autocomplete', 'off');
    f.setAttribute('autocorrect', 'off');
    return f;
}

function dtTransferPanel() {
    const box = document.createElement('div');
    box.className = 'tr-panel';
    const field = dtCodeField(dtTransfer.code, true);
    field.setAttribute('aria-label', tx('Code de transfert'));
    field.onfocus = function () { field.select(); };
    box.appendChild(field);
    if (dtTransfer.svg) {
        const qr = document.createElement('div');
        qr.className = 'tr-qr';
        qr.innerHTML = dtTransfer.svg;   // dessin produit par QrCore à partir du seul code : aucune donnée extérieure
        box.appendChild(qr);
    }
    const buttons = [dtButton(tx('Copier'), function () { dtCopy(dtTransfer.code, field); })];
    if (navigator.share) buttons.push(dtButton(tx('Partager'), function () { dtShare(dtTransfer.code); }));
    buttons.push(dtButton(tx('Fermer'), dtClosePanels));
    box.appendChild(dtActionRow(buttons));
    const note = document.createElement('p');
    note.className = 'modal-desc';
    note.textContent = tx('{v}Ce code contient toutes vos données et n\'est pas chiffré : ne le publiez pas.', { v: dtTransfer.svg
        ? tx('Sur l\'autre appareil : Réglages › Mes données › Recevoir un code. Le QR code se lit avec l\'appareil photo : copiez le texte qu\'il affiche, puis collez-le. ')
        : tx('Sur l\'autre appareil : Réglages › Mes données › Recevoir un code, puis collez le code. Trop volumineux pour un QR code. ') });
    box.appendChild(note);
    return box;
}

function dtReceivePanel() {
    const box = document.createElement('div');
    box.className = 'tr-panel';
    if (dtScan) {
        const stage = document.createElement('div');
        stage.className = 'tr-scan';
        const video = document.createElement('video');
        video.className = 'tr-video';
        video.setAttribute('playsinline', '');
        video.setAttribute('aria-label', tx('Image de la caméra'));
        video.muted = true;
        stage.appendChild(video);
        box.appendChild(stage);
        const hint = document.createElement('p');
        hint.className = 'modal-desc';
        hint.setAttribute('role', 'status');
        hint.textContent = tx('Placez le QR code de l\'autre appareil dans le cadre. L\'image reste sur cet appareil.');
        box.appendChild(hint);
        box.appendChild(dtActionRow([dtButton(tx('Annuler le scan'), function () { dtStopScan(); apRender(); })]));
        return box;
    }
    const field = dtCodeField(dtReceive.text, false);
    field.placeholder = tx('Collez ici le code de transfert');
    field.setAttribute('aria-label', tx('Code de transfert à lire'));
    field.oninput = function () { dtReceive.text = field.value; dtReceive.result = null; };
    box.appendChild(field);
    const r = dtReceive.result;
    if (r && r.ok) {
        const n = Object.keys(r.data).length;
        const when = r.date && !isNaN(new Date(r.date)) ? tx(' du {v}', { v: new Date(r.date).toLocaleDateString(uiLocale()) }) : '';
        const info = document.createElement('p');
        info.className = 'modal-desc';
        info.setAttribute('role', 'status');
        info.textContent = tx('Sauvegarde{when} : {n} élément{v}. Elle remplacera les données correspondantes de cet appareil.', { when, n, v: n > 1 ? 's' : '' });
        box.appendChild(info);
        box.appendChild(dtActionRow([dtButton(tx('Restaurer'), function () { dtApply(r.data); }), dtButton(tx('Annuler'), dtClosePanels)]));
    } else {
        if (r) {
            const err = document.createElement('p');
            err.className = 'modal-desc';
            err.setAttribute('role', 'alert');
            err.textContent = r.error;
            box.appendChild(err);
        }
        const buttons = [];
        if (trCameraAvailable()) buttons.push(dtButton(tx('Scanner'), dtStartScan));
        if (navigator.clipboard && navigator.clipboard.readText) buttons.push(dtButton(tx('Coller'), function () { dtPaste(field); }));
        buttons.push(dtButton(tx('Lire le code'), function () { if (dtReceive.text.trim()) dtReadReceive(); else field.focus(); }));
        buttons.push(dtButton(tx('Annuler'), dtClosePanels));
        box.appendChild(dtActionRow(buttons));
    }
    return box;
}

function dtReset() {
    if (!dtConfirm) { dtConfirm = true; dtMsg = ''; apRender(); return; }
    try { localStorage.clear(); } catch (e) { /* rien à effacer */ }
    // Les réglages de rappels reviennent à zéro : on reprogramme (donc on annule) les notifications de l'iPhone.
    const reload = function () { location.reload(); };
    const done = function () { if (typeof cbAndroidForget === 'function') cbAndroidForget().then(reload, reload); else reload(); };
    try {
        const n = typeof TorahAxeNotifications !== 'undefined' ? TorahAxeNotifications.scheduleZmanim() : null;
        if (n && n.then) n.then(done, done); else done();
    } catch (e) { done(); }
}

function dtRender(body) {
    if (dtScan) { if (dtScan.fresh) dtScan.fresh = false; else dtStopScan(); }   // un autre rendu referme la caméra
    const wrap = document.createElement('div');
    const row = document.createElement('div');
    row.className = 'settings-actions';
    const exp = document.createElement('button');
    exp.type = 'button';
    exp.className = 'settings-link-btn';
    exp.textContent = tx('Sauvegarder');
    exp.onclick = dtExport;
    const imp = document.createElement('button');
    imp.type = 'button';
    imp.className = 'settings-link-btn';
    imp.textContent = tx('Restaurer');
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.hidden = true;
    input.onchange = function () { dtImportFile(input.files && input.files[0]); };
    imp.onclick = function () { input.click(); };
    const rst = document.createElement('button');
    rst.type = 'button';
    rst.className = 'settings-link-btn settings-danger';
    rst.textContent = dtConfirm ? tx('Confirmer : tout effacer') : tx('Effacer mes données');
    rst.onclick = dtReset;
    const send = dtButton(tx('Envoyer un code'), dtShowTransfer);
    const recv = dtButton(tx('Recevoir un code'), dtShowReceive);
    row.append(dtActionRow([exp, imp]), dtActionRow([send, recv]), input, rst);
    if (dtConfirm) {
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'settings-link-btn';
        cancel.textContent = tx('Annuler');
        cancel.onclick = function () { dtConfirm = false; apRender(); };
        row.appendChild(cancel);
    }
    // iCloud (iPhone) se range avec les autres sauvegardes, avant le bouton qui efface.
    const cloud = typeof cbSection === 'function' ? cbSection() : null;
    if (cloud) row.insertBefore(cloud, rst);
    wrap.appendChild(row);
    if (dtTransfer) wrap.appendChild(dtTransferPanel());
    if (dtReceive) wrap.appendChild(dtReceivePanel());
    if (dtMsg) {
        const m = document.createElement('p');
        m.className = 'modal-desc';
        m.setAttribute('role', 'status');
        m.textContent = dtMsg;
        wrap.appendChild(m);
    }
    rdGroup(body, tx('Sauvegarde'), wrap, tx('Réglages, lieu, favoris, positions de lecture et progression des jeux, gardés sur cet appareil. « Sauvegarder » crée un fichier à conserver ; « Envoyer un code » fabrique un texte (et un QR code) à lire sur l\'autre appareil, sans serveur. « Effacer » remet l\'application à zéro et ne se défait pas.'));
}

// --- À propos ----------------------------------------------------------------------------------------------------------------------------------
const AB_VERSION = '5.4';
const AB_CREDITS = [
    tx('Tanakh : Sefaria (domaine public).'),
    tx('Siddour, Michna et Targoum Onkelos : Sefaria, surtout l’édition Torat Emet (CC-BY-NC : usage non commercial) ; détail sous chaque texte.'),
    tx('Tikkoun : tikkun.io (licence MIT), d\'après l\'API Sefaria.'),
    tx('Cartes et frontières : Natural Earth (domaine public) ; cartes affichées avec MapLibre.'),
    tx('Piano de « Ma Nichtana » (La roue de l’année) : notes du Salamander Grand Piano d’Alexander Holm (licence CC BY 3.0), arrangement TorahAxe.'),
    tx('Textes français, résumés, titres et outils : TorahAxe.')
];
function abRender(body) {
    const box = document.createElement('div');
    const v = document.createElement('p');
    v.className = 'modal-desc';
    v.textContent = tx('TorahAxe, version {AB_VERSION}', { AB_VERSION });
    box.appendChild(v);
    const ul = document.createElement('ul');
    ul.className = 'settings-credits';
    AB_CREDITS.forEach(function (c) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); });
    box.appendChild(ul);
    // Les règles de confidentialité (privacy.html, publiée avec le site) : elles s'ouvrent dans le navigateur.
    const pv = document.createElement('a');
    pv.className = 'modal-desc';
    pv.href = tx('https://torahaxe.pages.dev/privacy.html');
    pv.target = '_blank';
    pv.rel = 'noopener';
    pv.textContent = tx('Règles de confidentialité ›');
    box.appendChild(pv);
    rdGroup(body, '', box);
    contactRender(body);
}
/* Message de contact en pied de réglages : même texte que sur HistoriAxe. */
function contactRender(body) {
    const box = document.createElement('div');
    box.className = 'settings-contact';
    const p = document.createElement('p');
    p.append(tx("Vous avez envie de m'adresser un message ? Compliment, remarque, question ou autre : vous pouvez m'écrire à "));
    const a = document.createElement('a');
    a.href = 'mailto:historiaxe.app@gmail.com';
    a.textContent = 'historiaxe.app@gmail.com';
    p.appendChild(a);
    box.appendChild(p);
    body.appendChild(box);
}
