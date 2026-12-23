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
    { key: 'theme', label: 'Thème', options: [['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']],
      note: '« Auto » suit le mode clair ou sombre du téléphone. L\'icône de l\'app se règle depuis l\'écran d\'accueil de l\'iPhone : appui long sur le fond, puis Modifier › Personnaliser (iOS 18 ou plus).' },
    // Une pastille par teinte (la 3e valeur : sa couleur, la même que --accent dans css/style.css).
    { key: 'accent', label: 'Couleur', swatches: true,
      options: [['blue', 'Bleu nuit', '#001a4b'], ['green', 'Vert sapin', '#0f3d2e'], ['burgundy', 'Bordeaux', '#5c1424'],
                ['terracotta', 'Terracotta', '#8a3214'], ['raspberry', 'Framboise', '#7a1a4a'], ['walnut', 'Noyer', '#3e2a1e']],
      note: 'Pour les fonds, les cartes, les titres et les liens ; les tuiles gardent leurs couleurs.' },
    { key: 'wallpaper', label: 'Fond d\'écran', options: [['none', 'Aucun'], ['sand', 'Sable'], ['sky', 'Ciel'], ['sage', 'Sauge'], ['slate', 'Ardoise']] },
    { key: 'motif', label: 'Motif', options: [['none', 'Aucun'], ['dots', 'Points'], ['grid', 'Quadrillage'], ['meander', 'Frise']] },
    { key: 'intensity', label: 'Intensité du motif', options: [['low', 'Faible'], ['medium', 'Moyenne'], ['high', 'Forte']],
      onlyWithMotif: true }
];

// --- Le sommaire et ses catégories -----------------------------------------------------------------------------------------------------------------
// Les Réglages s'ouvrent sur un sommaire d'un écran : une ligne par catégorie, la valeur actuelle à droite. Chaque ligne ouvre sa page dans la même
// fenêtre ; ‹ ramène au sommaire, puis ferme. Un nouveau réglage se range dans le `render` d'une catégorie. `icon` : tracé SVG dans un carré de 24.
const SETTINGS_CATS = [
    { id: 'apparence', name: 'Apparence', icon: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',
      value: () => apOptionName('theme') + ' · ' + apOptionName('accent'),
      render: body => { apGroupsRender(body); if (typeof widgetThemeRender === 'function') widgetThemeRender(body); } },
    { id: 'profil', name: 'Profil et rite', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
      value: () => t(RITE_NAMES[riteFull()]),
      render: body => { ritRender(body); profileRender(body); } },
    { id: 'accueil', name: 'Accueil et étude', icon: 'M3 11l9-8 9 8M5 10v10h14V10',
      value: () => {
          const n = StudyCore.KINDS.filter(kind => studyCardOn(kind)).length;
          return n ? n + (n > 1 ? ' cartes' : ' carte') : 'Aucune carte';
      },
      render: body => {
          homeCountdownSettingsRender(body);
          homeHilSettingsRender(body);
          if (typeof stCardsRender === 'function') stCardsRender(body);
          if (typeof stRender === 'function') stRender(body);
          if (typeof cyclesSettingsRender === 'function') cyclesSettingsRender(body);
      } },
    { id: 'lecture', name: 'Lecture', icon: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
      value: () => { const f = rdFonts().find(x => x.id === rdFontId()); return f ? f.label : ''; },
      render: body => rdRender(body) },
    { id: 'rappels', name: 'Lieu et rappels', icon: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0',
      value: () => { const p = typeof sdReadPlace === 'function' ? sdReadPlace() : null; return p && p.name ? p.name : ''; },
      render: body => rmRender(body) },
    { id: 'sons', name: 'Sons et vibrations', icon: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
      value: () => {
          const n = ['sound', 'haptics'].filter(k => appSettings[k] !== false).length;
          return ['Coupés', 'En partie', 'Activés'][n];
      },
      render: body => fbRender(body) },
    { id: 'donnees', name: 'Mes données', icon: 'M12 3v12M7 8l5-5 5 5M4 15v5h16v-5',
      render: body => { dtRender(body); plRender(body); } },
    { id: 'apropos', name: 'À propos', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.8v.1',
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
    if (title) title.textContent = cat ? cat.name : 'Réglages';
    const back = document.getElementById('settings-back');
    if (back) back.setAttribute('aria-label', cat ? 'Retour aux réglages' : 'Fermer');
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
        if (g.note) {
            const note = document.createElement('p');
            note.className = 'modal-desc';
            note.textContent = g.note;
            group.appendChild(note);
        }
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
    seg.setAttribute('aria-label', 'Bandeau des hilloulot');
    [['top', 'En haut'], ['bottom', 'En bas'], ['hidden', 'Masqué']].forEach(([id, label]) => {
        seg.appendChild(rdChip(label, homeHilPlace === id, () => {
            homeHilPlace = id;
            try { localStorage.setItem(HOME_HIL_KEY, id); } catch (e) { /* réglage non gardé */ }
            apRender();
            if (homeVisible() && homeTab === 'today') homeRender(true);
        }));
    });
    rdGroup(body, 'Bandeau des hilloulot', seg, 'Les maîtres dont c\'est l\'anniversaire du décès\u00A0; absent les jours où il n\'y en a pas.');
}

const HOME_COUNTDOWN_KEY = 'torahaxe_home_countdown_v1';
let homeCountdownEnabled = (() => {
    try { return localStorage.getItem(HOME_COUNTDOWN_KEY) === 'true'; } catch (e) { return false; }
})();

function homeCountdownSettingsRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    group.appendChild(uiListHead('Accueil'));
    const list = uiList();
    list.appendChild(uiSwitchRow({
        title: 'Compte à rebours de la prière',
        checked: homeCountdownEnabled,
        onChange: on => {
            homeCountdownEnabled = on;
            try { localStorage.setItem(HOME_COUNTDOWN_KEY, String(on)); } catch (e) { /* valable pour cette séance */ }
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
    const note = document.createElement('p');
    note.className = 'modal-desc';
    note.textContent = t('dates.rite_note');
    group.append(label, seg, note);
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
    if (noteText) {
        const note = document.createElement('p');
        note.className = 'modal-desc';
        note.textContent = noteText;
        group.appendChild(note);
    }
    body.appendChild(group);
}

function rdRender(body) {
    const fonts = rdFonts();
    if (fonts.length) {
        const cur = rdFontId();
        const grid = document.createElement('div');
        grid.className = 'profile-choices';
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-label', 'Police hébraïque');
        fonts.forEach(function (f) { grid.appendChild(rdChip(f.label, f.id === cur, function () { rdSetFont(f.id); })); });
        rdGroup(body, 'Police hébraïque', grid, 'Pour le Tikkoun (Torah) et le Siddour. Chaque outil garde son propre sélecteur.');
    }

    const nq = rdNiqqud();
    const vow = document.createElement('div');
    vow.className = 'segmented';
    vow.setAttribute('role', 'group');
    vow.setAttribute('aria-label', 'Voyelles dans le Siddour');
    vow.append(rdChip('Avec voyelles', nq, function () { rdSetNiqqud(true); }), rdChip('Sans voyelles', !nq, function () { rdSetNiqqud(false); }));
    rdGroup(body, 'Voyelles (nikoud) dans le Siddour', vow, 'Se change aussi depuis l\'affichage du Siddour.');

    const sn = rdSounds();
    const snd = document.createElement('div');
    snd.className = 'segmented';
    snd.setAttribute('role', 'group');
    snd.setAttribute('aria-label', 'Sons particuliers en gras dans le Siddour');
    snd.append(rdChip('En gras', sn, function () { rdSetSounds(true); }), rdChip('Normal', !sn, function () { rdSetSounds(false); }));
    rdGroup(body, 'Sons particuliers en gras (Siddour)', snd, 'Gros kamats [o], chéva na [é] et daguèch dur : la lettre entière est en gras. Seuls les cas sûrs sont marqués.');

    const sp = rdSpeed();
    const spd = document.createElement('div');
    spd.className = 'segmented';
    spd.setAttribute('role', 'group');
    spd.setAttribute('aria-label', 'Vitesse du défilement automatique');
    for (let i = 0; i < RD_SPEED_COUNT; i++) (function (k) { spd.appendChild(rdChip(String(k + 1), k === sp, function () { rdSetSpeed(k); })); })(i);
    rdGroup(body, 'Défilement automatique', spd, 'Vitesse de départ, de 1 (lente) à 7 (rapide). Elle suit la dernière vitesse que vous avez réglée dans un texte.');
}

// Lieu et rappels : le lien vers les réglages des Zmanim, puis le rappel de citation.
function rmRender(body) {
    const zm = document.createElement('button');
    zm.type = 'button';
    zm.className = 'settings-link-btn';
    zm.textContent = 'Lieu, opinions et rappels ›';
    zm.onclick = rdOpenZmanim;
    rdGroup(body, 'Zmanim', zm, 'Votre lieu, les opinions de calcul et les notifications (bougies, Omer, Roch \'Hodesh…).');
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
    [['sound', 'Sons', 'Les petits sons des jeux (frise, roue…) et de la boîte de tsédaka.'], ['haptics', 'Vibrations', 'Le retour tactile des jeux, du Kotel et de la boîte de tsédaka.']].forEach(function (d) {
        const on = appSettings[d[0]] !== false;
        const seg = document.createElement('div');
        seg.className = 'segmented';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', d[1]);
        seg.append(rdChip('Activés', on, function () { fbSet(d[0], true); }), rdChip('Coupés', !on, function () { fbSet(d[0], false); }));
        rdGroup(body, d[1], seg, d[2]);
    });
}

// --- Textes hors-ligne (application iOS allégée seulement : build --slim, voir js/app/data-packs.js) -----------------------------------------------
// Sur le web et dans l'app qui embarque tout, TorahPacks est inactif : cette section n'apparaît pas.
const plBusy = {};        // id du pack → { done, total } pendant son téléchargement
let plConfirmId = '';     // pack dont la suppression attend une seconde pression
let plMsg = '';
function plMessage(text) { plMsg = text; apRender(); }
function plDownload(id) {
    if (plBusy[id]) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { plMessage('Pas de connexion : le téléchargement est impossible pour le moment.'); return; }
    plMsg = '';
    plBusy[id] = { done: 0, total: 0 };
    apRender();
    TorahPacks.downloadPack(id, function (p) { plBusy[id] = p; apRender(); }).then(function (r) {
        delete plBusy[id];
        plMessage(r && r.failed ? r.failed + ' fichier(s) n\'ont pas pu être téléchargés. Vérifiez la connexion, puis réessayez : ce qui est déjà arrivé est conservé.' : 'Téléchargement terminé : ce texte est disponible sans connexion.');
    }, function () { delete plBusy[id]; plMessage('Le téléchargement a échoué. Vérifiez la connexion, puis réessayez.'); });
}
function plRemove(id) {
    if (plConfirmId !== id) { plConfirmId = id; plMsg = ''; apRender(); return; }
    plConfirmId = '';
    TorahPacks.removePack(id).then(function () { plMessage('Texte retiré de l\'appareil. Il sera retéléchargé si vous l\'ouvrez avec une connexion.'); }, function () { plMessage('Suppression impossible.'); });
}
function plRender(body) {
    if (typeof TorahPacks === 'undefined' || typeof DataPacksCore === 'undefined' || !TorahPacks.active()) return;
    const wrap = document.createElement('div');
    wrap.className = 'pl-list';
    rdGroup(body, 'Textes hors-ligne', wrap, 'Ces textes ne sont pas dans l\'application : ils se téléchargent une fois, puis restent lisibles sans connexion. Les tailles sont celles occupées sur l\'appareil. Sans téléchargement préalable, un texte se télécharge à la première ouverture (connexion nécessaire).');
    TorahPacks.manifest().then(function (m) {
        if (!m || !wrap.isConnected) return;
        return Promise.all(Object.keys(m.packs).map(function (id) { return TorahPacks.status(id); })).then(function (list) {
            if (!wrap.isConnected) return;
            Object.keys(m.packs).forEach(function (id, i) {
                const prog = list[i];
                if (!prog) return;
                const pack = m.packs[id];
                const busy = plBusy[id];
                const st = DataPacksCore.state(prog);
                const row = document.createElement('div');
                row.className = 'settings-actions';
                const info = document.createElement('div');
                info.className = 'modal-desc';
                let status = st === 'full' ? 'Sur l\'appareil' : (st === 'outdated' ? 'Mise à jour disponible (' + prog.stale + ' fichier(s) corrigé(s))' : (st === 'partial' ? 'Partiel : ' + prog.have + ' sur ' + prog.total + ' fichiers' : 'Non téléchargé'));
                if (busy) status = 'Téléchargement… ' + busy.done + ' sur ' + (busy.total || prog.total);
                info.textContent = pack.label + ' · ' + DataPacksCore.formatBytes(pack.bytes) + ' · ' + status;
                row.appendChild(info);
                if (!busy && st !== 'full') {
                    const dl = document.createElement('button');
                    dl.type = 'button';
                    dl.className = 'settings-link-btn';
                    dl.textContent = st === 'outdated' ? 'Mettre à jour (' + DataPacksCore.formatBytes(prog.missingBytes) + ')' : (st === 'partial' ? 'Compléter (' + DataPacksCore.formatBytes(prog.missingBytes) + ')' : 'Télécharger');
                    dl.onclick = function () { plDownload(id); };
                    row.appendChild(dl);
                }
                if (!busy && st !== 'none') {
                    const rm = document.createElement('button');
                    rm.type = 'button';
                    rm.className = 'settings-link-btn settings-danger';
                    rm.textContent = plConfirmId === id ? 'Confirmer : supprimer' : 'Supprimer';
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
        navigator.share({ files: [file], title: 'Sauvegarde TorahAxe' }).then(function () { dtMessage('Sauvegarde prête.'); }, function () { /* annulé */ });
        return;
    }
    try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        dtMessage('Sauvegarde téléchargée (' + name + ').');
    } catch (e) { dtMessage('Impossible de créer la sauvegarde sur cet appareil.'); }
}

// Écrit les données reçues (fichier ou code) dans le stockage, puis recharge l'application pour qu'elle les relise.
function dtApply(data) {
    try {
        Object.keys(data).forEach(function (k) { localStorage.setItem(k, data[k]); });
    } catch (e) { dtMessage('Restauration impossible : le stockage est plein ou indisponible.'); return; }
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
    reader.onerror = function () { dtMessage('Lecture du fichier impossible.'); };
    reader.readAsText(file);
}

// --- Transfert par code (et QR code) : js/app/transfer.js ---
function dtShowTransfer() {
    trMakeCode(dtEntries()).then(function (code) {
        dtMsg = ''; dtConfirm = false; dtReceive = null;
        dtTransfer = { code: code, svg: trQrSvg(code) };
        apRender();
    }, function () { dtMessage('Impossible de créer le code sur cet appareil.'); });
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
    const done = function () { dtMsg = 'Code copié.'; apRender(); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { field.select(); }); return; }
    try { field.select(); if (document.execCommand('copy')) { done(); return; } } catch (e) { /* le code reste sélectionné pour un copier manuel */ }
}
function dtShare(code) {
    if (!navigator.share) return;
    navigator.share({ title: 'Sauvegarde TorahAxe', text: trShareText(code) }).catch(function () { /* annulé */ });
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
    field.setAttribute('aria-label', 'Code de transfert');
    field.onfocus = function () { field.select(); };
    box.appendChild(field);
    if (dtTransfer.svg) {
        const qr = document.createElement('div');
        qr.className = 'tr-qr';
        qr.innerHTML = dtTransfer.svg;   // dessin produit par QrCore à partir du seul code : aucune donnée extérieure
        box.appendChild(qr);
    }
    const buttons = [dtButton('Copier', function () { dtCopy(dtTransfer.code, field); })];
    if (navigator.share) buttons.push(dtButton('Partager', function () { dtShare(dtTransfer.code); }));
    buttons.push(dtButton('Fermer', dtClosePanels));
    box.appendChild(dtActionRow(buttons));
    const note = document.createElement('p');
    note.className = 'modal-desc';
    note.textContent = (dtTransfer.svg
        ? 'Sur l\'autre appareil : Réglages › Mes données › Recevoir un code. Le QR code se lit avec l\'appareil photo : copiez le texte qu\'il affiche, puis collez-le. '
        : 'Sur l\'autre appareil : Réglages › Mes données › Recevoir un code, puis collez le code. Trop volumineux pour un QR code. ')
        + 'Ce code contient toutes vos données et n\'est pas chiffré : ne le publiez pas.';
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
        video.setAttribute('aria-label', 'Image de la caméra');
        video.muted = true;
        stage.appendChild(video);
        box.appendChild(stage);
        const hint = document.createElement('p');
        hint.className = 'modal-desc';
        hint.setAttribute('role', 'status');
        hint.textContent = 'Placez le QR code de l\'autre appareil dans le cadre. L\'image reste sur cet appareil.';
        box.appendChild(hint);
        box.appendChild(dtActionRow([dtButton('Annuler le scan', function () { dtStopScan(); apRender(); })]));
        return box;
    }
    const field = dtCodeField(dtReceive.text, false);
    field.placeholder = 'Collez ici le code de transfert';
    field.setAttribute('aria-label', 'Code de transfert à lire');
    field.oninput = function () { dtReceive.text = field.value; dtReceive.result = null; };
    box.appendChild(field);
    const r = dtReceive.result;
    if (r && r.ok) {
        const n = Object.keys(r.data).length;
        const when = r.date && !isNaN(new Date(r.date)) ? ' du ' + new Date(r.date).toLocaleDateString('fr-FR') : '';
        const info = document.createElement('p');
        info.className = 'modal-desc';
        info.setAttribute('role', 'status');
        info.textContent = 'Sauvegarde' + when + ' : ' + n + ' élément' + (n > 1 ? 's' : '') + '. Elle remplacera les données correspondantes de cet appareil.';
        box.appendChild(info);
        box.appendChild(dtActionRow([dtButton('Restaurer', function () { dtApply(r.data); }), dtButton('Annuler', dtClosePanels)]));
    } else {
        if (r) {
            const err = document.createElement('p');
            err.className = 'modal-desc';
            err.setAttribute('role', 'alert');
            err.textContent = r.error;
            box.appendChild(err);
        }
        const buttons = [];
        if (trCameraAvailable()) buttons.push(dtButton('Scanner', dtStartScan));
        if (navigator.clipboard && navigator.clipboard.readText) buttons.push(dtButton('Coller', function () { dtPaste(field); }));
        buttons.push(dtButton('Lire le code', function () { if (dtReceive.text.trim()) dtReadReceive(); else field.focus(); }));
        buttons.push(dtButton('Annuler', dtClosePanels));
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
    exp.textContent = 'Sauvegarder';
    exp.onclick = dtExport;
    const imp = document.createElement('button');
    imp.type = 'button';
    imp.className = 'settings-link-btn';
    imp.textContent = 'Restaurer';
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.hidden = true;
    input.onchange = function () { dtImportFile(input.files && input.files[0]); };
    imp.onclick = function () { input.click(); };
    const rst = document.createElement('button');
    rst.type = 'button';
    rst.className = 'settings-link-btn settings-danger';
    rst.textContent = dtConfirm ? 'Confirmer : tout effacer' : 'Effacer mes données';
    rst.onclick = dtReset;
    const send = dtButton('Envoyer un code', dtShowTransfer);
    const recv = dtButton('Recevoir un code', dtShowReceive);
    row.append(dtActionRow([exp, imp]), dtActionRow([send, recv]), input, rst);
    if (dtConfirm) {
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'settings-link-btn';
        cancel.textContent = 'Annuler';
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
    rdGroup(body, '', wrap, 'Réglages, lieu, favoris, positions de lecture et progression des jeux, gardés sur cet appareil. « Sauvegarder » crée un fichier à conserver ; « Envoyer un code » fabrique un texte (et un QR code) à lire sur l\'autre appareil, sans serveur. « Effacer » remet l\'application à zéro et ne se défait pas.');
}

// --- À propos ----------------------------------------------------------------------------------------------------------------------------------
const AB_VERSION = '4.3';
const AB_CREDITS = [
    'Tanakh : Sefaria (domaine public).',
    'Siddour, Michna et Targoum Onkelos : Sefaria, surtout l’édition Torat Emet (CC-BY-NC : usage non commercial) ; détail sous chaque texte.',
    'Tikkoun : tikkun.io (licence MIT), d\'après l\'API Sefaria.',
    'Cartes et frontières : Natural Earth (domaine public) ; cartes affichées avec MapLibre.',
    'Textes français, résumés, titres et outils : TorahAxe.'
];
function abRender(body) {
    const box = document.createElement('div');
    const v = document.createElement('p');
    v.className = 'modal-desc';
    v.textContent = 'TorahAxe, version ' + AB_VERSION;
    box.appendChild(v);
    const ul = document.createElement('ul');
    ul.className = 'settings-credits';
    AB_CREDITS.forEach(function (c) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); });
    box.appendChild(ul);
    // Les règles de confidentialité (privacy.html, publiée avec le site) : elles s'ouvrent dans le navigateur.
    const pv = document.createElement('a');
    pv.className = 'modal-desc';
    pv.href = 'https://torahaxe.vercel.app/privacy.html';
    pv.target = '_blank';
    pv.rel = 'noopener';
    pv.textContent = 'Règles de confidentialité ›';
    box.appendChild(pv);
    rdGroup(body, '', box);
    contactRender(body);
}
/* Message de contact en pied de réglages : même texte que sur HistoriAxe. */
function contactRender(body) {
    const box = document.createElement('div');
    box.className = 'settings-contact';
    const p = document.createElement('p');
    p.append("Vous avez envie de m'adresser un message ? Compliment, remarque, question ou autre : vous pouvez m'écrire à ");
    const a = document.createElement('a');
    a.href = 'mailto:historiaxe.app@gmail.com';
    a.textContent = 'historiaxe.app@gmail.com';
    p.appendChild(a);
    box.appendChild(p);
    body.appendChild(box);
}
