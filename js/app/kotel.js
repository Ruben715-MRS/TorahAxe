// =========================================================================
// === BOUSSOLE DU KOTEL (écran de l'Atelier, groupe « Bible et tradition ») ===
// =========================================================================
// Montre dans quelle direction se trouve le Kotel (Jérusalem) depuis le lieu de l'écran Zmanim (ou la position de l'appareil). Le cap vient de js/compassCore.js
// (grand cercle, ou ligne droite sur la carte, au choix) ; le capteur de l'iPhone donne le nord MAGNÉTIQUE, corrigé de la déclinaison (js/geomagCore.js, WMM 2025)
// pour viser juste : sans cette correction, la boussole se tromperait d'une douzaine de degrés à New York.
// La position ne quitte jamais l'appareil. Les capteurs ne tournent que sur cet écran (écouteurs retirés au retour).
// Hors iPhone (ordinateur), pas de capteur : le cadran est fixe, nord en haut, avec le cap à suivre.
// Tout ce qui s'affiche passe par textContent / attributs SVG, jamais par du HTML. Contenu halakhique (le choix du calcul) : à relire par une personne compétente.

const KOTEL_PREFS_KEY = 'kotelPrefs';
const KOTEL_FACING_DEG = 3;           // « face au Kotel » à ±3°

let kotelPrefs = { method: 'great', declination: true, alignmentWave: true };
let kotelPlace = null;                // { name, lat, lon } : le lieu de Zmanim, ou la position de l'appareil
let kotelHeading = null;              // le cap VRAI de l'appareil (degrés), ou null sans capteur
let kotelSensor = 'off';              // 'off' | 'on' | 'denied' | 'none'
let kotelRaf = 0;
let kotelWasFacing = false;
let kotelRawHeading = null;
let kotelDialHeading = null;
let kotelMagnetic = true;
let kotelSession = 0;
let kotelSettingsOpen = false;
let kotelCalculation = null;
let kotelCalculationKey = '';

function kotelLoadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(KOTEL_PREFS_KEY) || '{}');
        if (p.method === 'rhumb' || p.method === 'great') kotelPrefs.method = p.method;
        if (typeof p.declination === 'boolean') kotelPrefs.declination = p.declination;
        if (typeof p.alignmentWave === 'boolean') kotelPrefs.alignmentWave = p.alignmentWave;
    } catch (e) { /* stockage indisponible : réglages par défaut */ }
}
function kotelSavePrefs() {
    try { localStorage.setItem(KOTEL_PREFS_KEY, JSON.stringify(kotelPrefs)); } catch (e) { /* idem */ }
}

function kotelEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}
const KOTEL_SVG = 'http://www.w3.org/2000/svg';
function kotelSvg(tag, attrs) {
    const el = document.createElementNS(KOTEL_SVG, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    return el;
}

function kotelStoredPlace() {
    try {
        const p = ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null'));
        return p ? { name: p.name, lat: p.lat, lon: p.lon } : null;
    } catch (e) { return null; }
}

function toolKotelInit() {
    kotelStopSensor();
    kotelLoadPrefs();
    kotelPlace = kotelStoredPlace();
    kotelHeading = null;
    kotelRawHeading = null;
    kotelWasFacing = false;
    kotelRender();
    if (kotelPlace) kotelStartSensor(true);
}

function kotelBack() {
    kotelStopSensor();
    toolBack('kotel');
}

// --- Les calculs de l'écran ----------------------------------------------------------------------------------------------------------------------
function kotelCompute() {
    if (!kotelPlace) return null;
    const key = [kotelPlace.lat, kotelPlace.lon, kotelPrefs.method, new Date().toISOString().slice(0, 10)].join(':');
    if (key === kotelCalculationKey) return kotelCalculation;
    const dir = CompassCore.toKotel(kotelPlace.lat, kotelPlace.lon, kotelPrefs.method);
    const decl = GeomagCore.declination(kotelPlace.lat, kotelPlace.lon, Date.now());
    kotelCalculationKey = key;
    return (kotelCalculation = { dir: dir, decl: decl });
}

// --- Le capteur ----------------------------------------------------------------------------------------------------------------------------------
function kotelOnOrientation(e) {
    if (kotelSensor !== 'on') return;
    const angle = window.screen && window.screen.orientation ? window.screen.orientation.angle : window.orientation;
    const reading = CompassCore.deviceHeading(e, angle);
    if (!reading) return;
    clearTimeout(kotelAutoTimer);
    clearTimeout(kotelSlowTimer);
    kotelSlow = false;
    if (kotelMagnetic !== reading.magnetic) kotelRawHeading = null;
    kotelMagnetic = reading.magnetic;
    kotelRawHeading = CompassCore.smooth(kotelRawHeading, reading.degrees, 0.25);
    const c = kotelCompute();
    const decl = kotelMagnetic && kotelPrefs.declination && c ? c.decl.degrees : 0;
    kotelHeading = CompassCore.trueHeading(kotelRawHeading, decl);
    if (!kotelRaf) kotelRaf = requestAnimationFrame(() => { kotelRaf = 0; kotelUpdateNeedle(); });
}

// Dans l'app iPhone, le cap vient du plugin natif Compass (ios/App/App/CompassPlugin.swift, Core Location) : aucune autorisation à demander,
// aucun bouton à toucher, l'aiguille tourne dès l'ouverture de l'écran. Sans ce plugin (navigateur, ancienne version de l'app), on passe par
// les événements « deviceorientation » de la WebView.
function kotelNativeCompass() {
    const c = window.Capacitor;
    try { return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.Compass ? c.Plugins.Compass : null; }
    catch (e) { return null; }
}
let kotelNativeHandle = null;
let kotelSlow = false;                // aucune mesure depuis un moment : on invite à bouger le téléphone

// Hors app native, la boussole démarre d'elle-même partout où le système le permet (Android, navigateurs) et, sur iPhone, dès que l'autorisation a
// déjà été accordée. Sinon (« auto » vrai, aucun geste de l'utilisateur) iOS refuse de poser la question : le bouton « Activer la boussole » reste
// alors le seul moyen, car la fenêtre d'autorisation d'Apple ne peut s'ouvrir que sur un toucher.
let kotelAutoTimer = 0;
let kotelSlowTimer = 0;
function kotelWatchSlow(session) {
    clearTimeout(kotelSlowTimer);
    kotelSlow = false;
    kotelSlowTimer = setTimeout(() => {
        if (session !== kotelSession || kotelSensor !== 'on' || kotelHeading !== null) return;
        kotelSlow = true;
        kotelRender();
    }, 2500);
}
function kotelStartNative(plugin, session) {
    kotelSensor = 'on';
    kotelWatchSlow(session);
    const onHeading = data => {
        if (session !== kotelSession || !data) return;
        kotelOnOrientation({ webkitCompassHeading: data.magneticHeading, webkitCompassAccuracy: data.accuracy });
    };
    try {
        Promise.resolve(plugin.addListener('heading', onHeading)).then(handle => {
            if (session === kotelSession) kotelNativeHandle = handle;
            else if (handle && handle.remove) handle.remove();
        }).catch(() => {});
        Promise.resolve(plugin.start()).then(r => {
            if (session !== kotelSession || !r || r.available !== false) return;
            kotelStopSensor();
            kotelSensor = 'none';
            kotelRender();
        }).catch(() => {});
    } catch (e) {
        kotelSensor = 'none';
    }
}
function kotelStartSensor(auto) {
    if (kotelSensor === 'on') return;
    const session = ++kotelSession;
    const native = kotelNativeCompass();
    if (native) { kotelStartNative(native, session); kotelRender(); return; }
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) { kotelSensor = 'none'; kotelRender(); return; }
    const start = () => {
        if (session !== kotelSession) return;
        window.addEventListener('deviceorientationabsolute', kotelOnOrientation, true);
        window.addEventListener('deviceorientation', kotelOnOrientation, true);
        kotelSensor = 'on';
        kotelWatchSlow(session);
        kotelRender();
        // Un appareil sans capteur (ordinateur) n'envoie jamais de cap : on le dit au lieu d'attendre indéfiniment.
        clearTimeout(kotelAutoTimer);
        kotelAutoTimer = setTimeout(() => {
            if (session !== kotelSession || kotelHeading !== null) return;
            kotelStopSensor();
            kotelSensor = typeof DOE.requestPermission === 'function' && auto === true ? 'off' : 'none';
            kotelRender();
        }, 5000);
    };
    // Ne jamais déclencher une demande système sans geste utilisateur.
    if (typeof DOE.requestPermission === 'function' && auto !== true) {
        let permission;
        try { permission = DOE.requestPermission(true); }
        catch (e) { kotelSensor = 'denied'; kotelRender(); return; }
        Promise.resolve(permission).then(r => {
            if (session !== kotelSession) return;
            if (r === 'granted') start();
            else { kotelSensor = 'denied'; kotelRender(); }
        }).catch(() => { if (session === kotelSession) { kotelSensor = 'denied'; kotelRender(); } });
    } else {
        start();
    }
}

function kotelStopSensor() {
    kotelSession++;
    clearTimeout(kotelAutoTimer);
    clearTimeout(kotelSlowTimer);
    kotelSlow = false;
    if (kotelNativeHandle) {
        try { kotelNativeHandle.remove(); } catch (e) { /* déjà retiré */ }
        kotelNativeHandle = null;
    }
    const native = kotelNativeCompass();
    if (native) { try { Promise.resolve(native.stop()).catch(() => {}); } catch (e) { /* rien à arrêter */ } }
    window.removeEventListener('deviceorientationabsolute', kotelOnOrientation, true);
    window.removeEventListener('deviceorientation', kotelOnOrientation, true);
    if (kotelRaf) { cancelAnimationFrame(kotelRaf); kotelRaf = 0; }
    kotelSensor = 'off';
    kotelHeading = null;
    kotelRawHeading = null;
    kotelDialHeading = null;
}

function kotelLocate() {
    if (typeof TorahAxeLocation === 'undefined' || !TorahAxeLocation.isSupported()) { showToast(t('tools.zm_gps_unavailable')); return; }
    const session = kotelSession;
    TorahAxeLocation.locate().then(pos => {
        if (session !== kotelSession) return;
        if (!pos) { showToast(t('tools.zm_gps_failed')); return; }
        kotelPlace = { name: t('tools.zm_my_position'), lat: pos.lat, lon: pos.lon };
        kotelRender();
        if (kotelSensor !== 'on') kotelStartSensor(true);
    });
}

// --- Le dessin -----------------------------------------------------------------------------------------------------------------------------------
const KOTEL_C = 160;     // centre du cadran (viewBox 320 × 320)
function kotelPolar(deg, radius) {
    const a = (deg - 90) * Math.PI / 180;
    return [KOTEL_C + radius * Math.cos(a), KOTEL_C + radius * Math.sin(a)];
}

function kotelDial(bearing) {
    const svg = kotelSvg('svg', { viewBox: '0 0 320 320', role: 'img', id: 'kotel-dial', class: 'kt-dial' });
    svg.setAttribute('aria-label', bearing === null ? t('tools.kotel_dial_here') : t('tools.kotel_dial_aria', { deg: Math.round(bearing), wind: t('tools.kotel_wind_' + CompassCore.wind(bearing)) }));
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 154, class: 'kt-ring' }));
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 144, class: 'kt-ring-track' }));
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 105, class: 'kt-inner' }));
    const rose = kotelSvg('g', { id: 'kotel-rose' });
    for (let d = 0; d < 360; d += 5) {
        const major = d % 30 === 0;
        const [x1, y1] = kotelPolar(d, major ? 126 : 133), [x2, y2] = kotelPolar(d, 139);
        rose.appendChild(kotelSvg('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'kt-tick' + (major ? ' is-major' : '') + (d === 0 ? ' is-north' : '') }));
    }
    [[0, 'N'], [90, 'E'], [180, 'S'], [270, tx('O')]].forEach(([d, letter]) => {
        const [x, y] = kotelPolar(d, 115);
        const text = kotelSvg('text', { x: x, y: y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'kt-letter' + (d === 0 ? ' is-north' : '') });
        text.textContent = letter;
        rose.appendChild(text);
    });
    if (bearing !== null) {
        rose.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 144, class: 'kt-ring-glow', id: 'kotel-glow', 'stroke-dasharray': '106 905', transform: 'rotate(' + (bearing - 111.1).toFixed(2) + ' 160 160)' }));
        const arrow = kotelSvg('g', { id: 'kotel-arrow', transform: 'rotate(' + bearing.toFixed(2) + ' ' + KOTEL_C + ' ' + KOTEL_C + ')' });
        arrow.appendChild(kotelSvg('path', { d: 'M160 25 L181 166 L160 149 Z', class: 'kt-arrow-light' }));
        arrow.appendChild(kotelSvg('path', { d: 'M160 25 L139 166 L160 149 Z', class: 'kt-arrow-dark' }));
        arrow.appendChild(kotelSvg('path', { d: 'M160 240 L139 166 L160 179 Z', class: 'kt-tail-dark' }));
        arrow.appendChild(kotelSvg('path', { d: 'M160 240 L181 166 L160 179 Z', class: 'kt-tail-light' }));
        rose.appendChild(arrow);
    }
    svg.appendChild(rose);
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 12, class: 'kt-confirmation-wave', 'aria-hidden': 'true' }));
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 9, class: 'kt-hub' }));
    svg.appendChild(kotelSvg('circle', { cx: KOTEL_C, cy: KOTEL_C, r: 3, class: 'kt-hub-center' }));
    return svg;
}

function kotelTarget() {
    const target = kotelEl('div', 'kt-target');
    target.setAttribute('aria-hidden', 'true');
    const wall = kotelEl('div', 'kt-wall');
    for (let row = 0; row < 3; row++) {
        const stones = kotelEl('div', '');
        for (let n = 0; n < (row === 1 ? 4 : 3); n++) stones.appendChild(kotelEl('b', ''));
        wall.appendChild(stones);
    }
    target.appendChild(wall);
    const particles = kotelEl('div', 'kt-particles');
    for (let i = 0; i < 12; i++) {
        const particle = kotelEl('i', 'kt-particle');
        const angle = (-165 + i * 14) * Math.PI / 180;
        const radius = 30 + (i % 4) * 9;
        particle.style.cssText = '--kt-px:' + (Math.cos(angle) * radius).toFixed(1) + 'px;--kt-py:' + (Math.sin(angle) * radius - 16).toFixed(1) + 'px;--kt-delay:' + (-i * 400) + 'ms;--kt-size:' + (i % 3 === 0 ? 3 : 2) + 'px;';
        particles.appendChild(particle);
    }
    target.appendChild(particles);
    target.appendChild(kotelEl('span', '', t('tools.kotel_target')));
    return target;
}

// Fait tourner le cadran (sans tout redessiner) et dit si l'on fait face au Kotel.
function kotelUpdateNeedle() {
    const c = kotelCompute();
    const rose = document.getElementById('kotel-rose');
    const status = document.getElementById('kotel-status');
    const glow = document.getElementById('kotel-glow');
    if (!rose || !c) return;
    const stage = document.getElementById('kotel-stage');
    if (stage) stage.classList.toggle('is-static', kotelHeading === null || c.dir.here);
    if (kotelHeading === null) {
        rose.style.transform = '';
        if (stage) stage.classList.toggle('is-facing', false);
        if (glow) glow.style.opacity = '0';
        return;
    }
    // Angle continu : 359° → 1° ne provoque jamais un tour complet à l'écran.
    rose.style.transition = rose.dataset.ready === 'true' ? '' : 'none';
    rose.dataset.ready = 'true';
    kotelDialHeading = kotelDialHeading === null ? kotelHeading : kotelDialHeading + CompassCore.signed(kotelHeading - kotelDialHeading);
    rose.style.transform = 'rotate(' + (-kotelDialHeading).toFixed(2) + 'deg)';
    rose.querySelectorAll('.kt-letter').forEach(letter => {
        letter.setAttribute('transform', 'rotate(' + kotelDialHeading.toFixed(2) + ' ' + letter.getAttribute('x') + ' ' + letter.getAttribute('y') + ')');
    });
    if (c.dir.bearing === null) return;
    const turn = CompassCore.turnBy(c.dir.bearing, kotelHeading);
    // Marge de sortie : évite que l'illumination clignote avec le bruit du capteur à 3°.
    const facing = Math.abs(turn) <= (kotelWasFacing ? KOTEL_FACING_DEG + 2 : KOTEL_FACING_DEG);
    if (stage) stage.classList.toggle('is-facing', facing);
    if (glow) {
        const error = Math.abs(turn);
        const span = facing ? 0 : Math.max(8, 160 * Math.sqrt(Math.max(0, (error - KOTEL_FACING_DEG) / (180 - KOTEL_FACING_DEG))));
        const length = span * Math.PI / 180 * 144;
        const green = Math.round(100 * (1 - Math.min(1, Math.max(0, error - KOTEL_FACING_DEG) / 87)));
        glow.setAttribute('stroke-dasharray', length.toFixed(2) + ' 905');
        glow.setAttribute('transform', 'rotate(' + (c.dir.bearing - 90 - span / 2).toFixed(2) + ' 160 160)');
        glow.style.stroke = 'color-mix(in srgb, var(--kt-near) ' + green + '%, var(--kt-gold))';
        glow.style.opacity = facing ? '0' : '1';
        glow.classList.toggle('is-facing', facing);
    }
    if (status) {
        status.classList.toggle('is-facing', facing);
        const title = document.getElementById('kotel-status-title');
        const detail = document.getElementById('kotel-status-detail');
        const titleText = t(facing ? 'tools.kotel_facing' : 'tools.kotel_align');
        const detailText = t(facing ? 'tools.kotel_aligned' : turn > 0 ? 'tools.kotel_gently_right' : 'tools.kotel_gently_left');
        if (title && title.textContent !== titleText) title.textContent = titleText;
        if (detail && detail.textContent !== detailText) detail.textContent = detailText;
    }
    if (facing && !kotelWasFacing) {
        try { if (typeof appSettings === 'undefined' || appSettings.haptics !== false) Promise.resolve(window.Capacitor.Plugins.Haptics.impact({ style: 'LIGHT' })).catch(() => {}); } catch (e) { /* pas de retour haptique : tant pis */ }
    }
    kotelWasFacing = facing;
}

function kotelRender() {
    const body = toolEl('tool-kotel-body');
    if (!body) return;
    toolClear(body);
    const c = kotelCompute();

    // Le lieu
    const placeBox = kotelEl('section', 'kt-place');
    const where = kotelEl('div', 'kt-where');
    const pin = kotelSvg('svg', { viewBox: '0 0 24 24', class: 'kt-place-icon', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' });
    pin.appendChild(kotelSvg('path', { d: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z' }));
    pin.appendChild(kotelSvg('circle', { cx: 12, cy: 10, r: 3 }));
    where.appendChild(pin);
    if (kotelPlace) {
        where.appendChild(kotelEl('strong', '', kotelPlace.name || t('tools.zm_place_unnamed')));
        const coord = value => Math.abs(value).toLocaleString(zmLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        where.appendChild(kotelEl('small', '', coord(kotelPlace.lat) + '° ' + (kotelPlace.lat >= 0 ? 'N' : 'S') + ' · ' + coord(kotelPlace.lon) + '° ' + (kotelPlace.lon >= 0 ? 'E' : tx('O'))));
    } else {
        where.appendChild(kotelEl('strong', '', t('tools.kotel_no_place')));
    }
    placeBox.appendChild(where);
    const actions = kotelEl('div', 'kt-actions');
    const gps = kotelEl('button', 'kt-ghost', '📡 ' + t('tools.kotel_gps_short'));
    gps.type = 'button';
    gps.id = 'kotel-gps';
    gps.setAttribute('aria-label', t('tools.zm_gps'));
    gps.onclick = kotelLocate;
    actions.appendChild(gps);
    const choose = kotelEl('button', 'kt-ghost', '📍 ' + t('tools.kotel_choose_short'));
    choose.type = 'button';
    choose.id = 'kotel-choose';
    choose.setAttribute('aria-label', t('tools.kotel_choose'));
    choose.onclick = () => { kotelStopSensor(); openTool('zmanim', 'screen-tool-kotel'); };
    actions.appendChild(choose);
    if (!c) placeBox.appendChild(actions);
    body.appendChild(placeBox);

    if (!c) {
        body.appendChild(kotelEl('p', 'kt-empty', t('tools.kotel_start_place')));
        return;
    }

    // Le cadran
    const stage = kotelEl('div', 'kt-stage');
    stage.id = 'kotel-stage';
    stage.classList.toggle('has-wave', kotelPrefs.alignmentWave);
    stage.appendChild(kotelTarget());
    stage.appendChild(kotelDial(c.dir.bearing));
    body.appendChild(stage);

    // La boussole de l'appareil : juste sous le cadran, au-dessus de la bulle « Cadran fixe ». Elle disparaît une fois activée.
    if (!c.dir.here && (kotelSensor === 'off' || kotelSensor === 'denied' || kotelSensor === 'none')) {
        const btn = kotelEl('button', 'tool-history-chip kt-sensor', '🧭 ' + t('tools.kotel_sensor_on'));
        btn.type = 'button';
        btn.id = 'kotel-sensor';
        btn.onclick = () => kotelStartSensor();
        body.appendChild(btn);
        if (kotelSensor === 'denied') body.appendChild(kotelEl('p', 'tool-msg', t('tools.kotel_sensor_denied')));
    }
    if (kotelSensor === 'none') body.appendChild(kotelEl('p', 'tool-msg', t('tools.kotel_sensor_none')));

    const status = kotelEl('div', 'kt-status', '');
    status.id = 'kotel-status';
    status.setAttribute('aria-live', 'polite');
    const statusTitle = kotelEl('strong', '', t('tools.kotel_align'));
    statusTitle.id = 'kotel-status-title';
    const statusDetail = kotelEl('span', '', '');
    statusDetail.id = 'kotel-status-detail';
    if (c.dir.here) { statusTitle.textContent = t('tools.kotel_here'); statusDetail.textContent = t('tools.kotel_here_note'); }
    else if (kotelSensor === 'on' && kotelHeading === null && kotelSlow) { statusTitle.textContent = t('tools.kotel_connecting'); statusDetail.textContent = t('tools.kotel_waiting'); }
    else if (kotelSensor !== 'on') { statusTitle.textContent = t('tools.kotel_static_title'); statusDetail.textContent = t('tools.kotel_static'); }
    status.appendChild(statusTitle);
    status.appendChild(statusDetail);
    body.appendChild(status);
    if (!c.dir.here) body.appendChild(kotelEl('p', 'kt-hint', t('tools.kotel_flat')));

    // Le cap, la distance, la déclinaison
    const info = kotelEl('section', 'kt-info');
    info.id = 'kotel-info';
    if (!c.dir.here) {
        const big = kotelEl('p', 'kt-bearing');
        big.id = 'kotel-bearing';
        big.appendChild(kotelEl('strong', '', Math.round(c.dir.bearing) + '°'));
        big.appendChild(kotelEl('span', '', t('tools.kotel_bearing_caption', { wind: t('tools.kotel_wind_' + CompassCore.wind(c.dir.bearing)) })));
        info.appendChild(big);
    }
    const sign = c.decl.degrees >= 0 ? t('tools.kotel_decl_east') : t('tools.kotel_decl_west');
    body.appendChild(info);
    const destination = kotelEl('section', 'kt-destination');
    const destinationName = kotelEl('div', '');
    destinationName.appendChild(kotelEl('span', '', t('tools.kotel_destination')));
    destinationName.appendChild(kotelEl('strong', '', t('tools.kotel_destination_name')));
    destination.appendChild(destinationName);
    const distance = kotelEl('div', 'kt-destination-distance');
    distance.appendChild(kotelEl('strong', '', t('tools.kotel_distance_value', { km: (typeof uiDistance === 'function' ? uiDistance(c.dir.distanceKm) : Math.round(c.dir.distanceKm)).toLocaleString(zmLocale()) })));
    distance.appendChild(kotelEl('span', '', t('tools.kotel_distance_note')));
    destination.appendChild(distance);
    body.appendChild(destination);

    // Le calcul de la direction (grand cercle ou ligne droite) et la déclinaison
    const settings = kotelEl('details', 'kt-settings');
    settings.open = kotelSettingsOpen;
    settings.ontoggle = () => { kotelSettingsOpen = settings.open; };
    settings.appendChild(kotelEl('summary', '', t('tools.kotel_settings')));
    const settingsBody = kotelEl('div', 'kt-settings-body');
    settings.appendChild(settingsBody);
    settingsBody.appendChild(actions);
    settingsBody.appendChild(kotelEl('p', 'tool-small', t('tools.kotel_metal_hint')));
    settingsBody.appendChild(kotelEl('p', 'kt-decl', t('tools.kotel_decl', { deg: Math.abs(c.decl.degrees).toFixed(1), side: sign })));
    if (!c.decl.valid) settingsBody.appendChild(kotelEl('p', 'tool-msg', t('tools.kotel_decl_old')));
    const line = kotelEl('div', 'kt-method-line');
    line.appendChild(kotelEl('span', 'kt-method-label', t('tools.kotel_method_label')));
    const chips = kotelEl('div', 'kt-method');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('tools.kotel_method_title'));
    [['great', 'tools.kotel_method_great', 'tools.kotel_method_great'], ['rhumb', 'tools.kotel_method_rhumb_short', 'tools.kotel_method_rhumb']].forEach(([id, key, full]) => {
        const b = kotelEl('button', 'kt-ghost kt-method-btn', t(key));
        b.type = 'button';
        b.id = 'kotel-method-' + id;
        b.setAttribute('aria-label', t(full));
        b.setAttribute('aria-pressed', kotelPrefs.method === id ? 'true' : 'false');
        b.onclick = () => { kotelPrefs.method = id; kotelSavePrefs(); kotelRender(); kotelUpdateNeedle(); };
        chips.appendChild(b);
    });
    line.appendChild(chips);
    settingsBody.appendChild(line);
    settingsBody.appendChild(kotelEl('p', 'tool-small', t(kotelPrefs.method === 'great' ? 'tools.kotel_method_great_note' : 'tools.kotel_method_rhumb_note')));
    const label = kotelEl('label', 'kt-check');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.id = 'kotel-declination';
    box.checked = kotelPrefs.declination;
    box.onchange = () => {
        kotelPrefs.declination = box.checked;
        kotelSavePrefs();
        if (kotelRawHeading !== null) kotelHeading = CompassCore.trueHeading(kotelRawHeading, kotelMagnetic && kotelPrefs.declination ? c.decl.degrees : 0);
        kotelRender();
    };
    label.appendChild(box);
    label.appendChild(document.createTextNode(' ' + t('tools.kotel_decl_correct')));
    settingsBody.appendChild(label);
    const waveLabel = kotelEl('label', 'kt-check');
    const waveBox = document.createElement('input');
    waveBox.type = 'checkbox';
    waveBox.id = 'kotel-alignment-wave';
    waveBox.checked = kotelPrefs.alignmentWave;
    waveBox.onchange = () => {
        kotelPrefs.alignmentWave = waveBox.checked;
        kotelSavePrefs();
        stage.classList.toggle('has-wave', waveBox.checked);
    };
    waveLabel.appendChild(waveBox);
    waveLabel.appendChild(document.createTextNode(' ' + t('tools.kotel_alignment_wave')));
    settingsBody.appendChild(waveLabel);
    settingsBody.appendChild(kotelEl('p', 'tool-small', t('tools.kotel_halakha')));
    body.appendChild(settings);

    kotelUpdateNeedle();
}
