// =========================================================================
// === LE GUIDE DU LOULAV : LE JOUR, LES GESTES, LES DIRECTIONS AVEC BOUSSOLE ===
// =========================================================================
// Ouvert depuis l'écran de Souccot et depuis les repères du Hallel dans le Siddour. L'ordre des directions et les versets : js/loulavCore.js ;
// le jour : js/souccotCore.js (souccotToday) ; le capteur : les mêmes calculs que la boussole du Kotel (js/compassCore.js, js/geomagCore.js).
// Face à : le Choul'han Aroukh admet le plein est comme le côté vers lequel on prie ; 'Habad fait face au plein est. On propose les deux.
// Les capteurs ne tournent que sur cet écran (loulavStop, appelé par showScreen). Contenu halakhique : **à relire par un rav**.

const LOULAV_FACING_KEY = 'loulavFacing';
const LOULAV_FACING_DEG = 20;         // « dans la bonne direction » à ±20°

let loulavReturn = 'screen-souccot';
let loulavStepIndex = 0;
let loulavSensor = 'off';             // 'off' | 'on' | 'denied' | 'none'
let loulavHeading = null;             // le cap VRAI du téléphone
let loulavRaw = null;
let loulavSession = 0;
let loulavTimer = 0;
let loulavHandle = null;
let loulavDecl = 0;

const LOULAV_ARROWS = { front: '↑', right: '→', back: '↓', left: '←', up: '⤒', down: '⤓' };

function loulavRite() { return typeof riteFull === 'function' ? riteFull() : 'sefarade'; }

// 'east' (plein est) ou 'prayer' (vers Jérusalem).
function loulavFacingMode() {
    let v = null;
    try { v = localStorage.getItem(LOULAV_FACING_KEY); } catch (e) { /* stockage indisponible */ }
    return v === 'east' || v === 'prayer' ? v : (loulavRite() === 'habad' ? 'east' : 'prayer');
}

function loulavFacing() {
    const place = typeof kotelStoredPlace === 'function' ? kotelStoredPlace() : null;
    if (loulavFacingMode() === 'east' || !place) return 90;
    const to = CompassCore.toKotel(place.lat, place.lon, 'great');
    return to.bearing === null ? 90 : to.bearing;
}

function loulavDirName(dir) { return t('loulav.dir_' + dir); }
// « Droite · Sud » : le point cardinal n'est donné que face au plein est ou vers Jérusalem (on le déduit du cap).
function loulavWind(dir) {
    const b = LoulavCore.bearing(dir, loulavFacing());
    return b === null ? '' : t('tools.kotel_wind_' + CompassCore.wind(b));
}

// Les mots d'un verset (de droite à gauche), chacun avec sa flèche et sa direction. Sert aussi dans le Hallel du Siddour.
function loulavStrip(verse) {
    const strip = document.createElement('div');
    strip.className = 'lv-strip lv-strip-' + verse;
    strip.dir = 'rtl';
    LoulavCore.steps(verse, loulavRite()).forEach(step => {
        const cell = document.createElement('div');
        cell.className = 'lv-cell';
        const word = pourimEl('span', 'lv-word', step.he);
        word.lang = 'he';
        cell.appendChild(word);
        step.dirs.forEach(d => {
            const line = pourimEl('span', 'lv-dir');
            line.dir = 'ltr';
            line.lang = UI_LANG;
            line.appendChild(pourimEl('b', '', LOULAV_ARROWS[d]));
            line.appendChild(pourimEl('span', '', loulavDirName(d)));
            cell.appendChild(line);
        });
        strip.appendChild(cell);
    });
    return strip;
}

// --- Le verset guidé, dans le Hallel du Siddour ----------------------------------------------------------------------------------------------
// On touche le verset : ses mots passent en gris et la flèche du premier geste apparaît. Chaque toucher (ou le défilement) fonce le mot et passe
// à la direction suivante. Sans capteur : la boussole ne sert, à la demande, qu'à trouver de quel côté se placer.
const LOULAV_AUTO_MS = 2500;          // le temps des trois allers-retours d'une direction

function loulavGuide(verse) {
    const rite = loulavRite();
    const moves = LoulavCore.moves(verse, rite);
    const root = pourimEl('div', 'lv-guide');
    const tap = root.appendChild(pourimEl('button', 'lv-tap'));
    tap.type = 'button';
    const line = tap.appendChild(pourimEl('span', 'lv-verse'));
    line.lang = 'he';
    line.dir = 'rtl';
    let last = -1;      // le Nom fonce avec le mot qui le précède
    const tokens = LoulavCore.verseTokens(verse, rite).map(tk => {
        const el = pourimEl('span', 'lv-tok', tk.he);
        line.appendChild(el);
        line.appendChild(document.createTextNode(' '));
        if (tk.word !== null) last = tk.word;
        return { el: el, word: last, name: tk.word === null };
    });
    const cue = tap.appendChild(pourimEl('span', 'lv-cue'));
    cue.setAttribute('aria-live', 'polite');
    const auto = root.appendChild(pourimEl('button', 'lv-auto'));
    auto.type = 'button';

    let pos = -1;       // -1 : au repos ; 0 à 5 : le geste à faire ; 6 : la phrase est finie
    let timer = 0;
    const stopAuto = () => { clearInterval(timer); timer = 0; };
    const draw = () => {
        const move = pos >= 0 && pos < moves.length ? moves[pos] : null;
        root.classList.toggle('is-running', pos >= 0);
        tokens.forEach(tk => {
            // Un mot fonce quand son dernier geste est fait.
            const done = pos >= 0 && !moves.slice(pos).some(m => m.word === tk.word);
            tk.el.classList.toggle('is-todo', pos >= 0 && !done);
            tk.el.classList.toggle('is-now', !!move && !tk.name && move.word === tk.word);
        });
        cue.textContent = '';
        if (move) {
            cue.appendChild(pourimEl('b', 'lv-big', LOULAV_ARROWS[move.dir]));
            const wind = loulavWind(move.dir);
            cue.appendChild(pourimEl('span', 'lv-cue-name', loulavDirName(move.dir) + (wind ? ' · ' + wind : '')));
        } else cue.appendChild(pourimEl('span', 'lv-hint', t(pos < 0 ? 'loulav.tap_start' : 'loulav.tap_done')));
        auto.textContent = t(timer ? 'loulav.auto_stop' : 'loulav.auto');
    };
    const next = () => {
        pos = pos >= moves.length ? 0 : pos + 1;
        if (pos >= moves.length) stopAuto();
        draw();
    };
    tap.onclick = () => { stopAuto(); next(); };
    auto.onclick = () => {
        if (timer) { stopAuto(); draw(); return; }
        if (pos < 0 || pos >= moves.length) pos = 0;
        timer = setInterval(() => {
            // La page a changé ou le Siddour a été redessiné : on s'arrête.
            if (!root.isConnected || !root.offsetParent) { stopAuto(); draw(); return; }
            next();
        }, LOULAV_AUTO_MS);
        draw();
    };
    draw();
    return root;
}

// La carte posée dans le Hallel du Siddour, sous le verset (verses : ['hodu'], ['ana'] ou les deux).
function loulavSiddurCard(verses) {
    const card = pourimEl('aside', 'lv-card');
    card.lang = UI_LANG;
    card.appendChild(pourimEl('p', 'lv-card-title', t('loulav.card_title')));
    verses.forEach(v => card.appendChild(loulavGuide(v)));
    // Trouver l'est (ou Jérusalem) : la seule fois où la boussole sert, pour se placer.
    const find = card.appendChild(pourimEl('button', 'lv-find', '🧭 ' + t('loulav.find_' + loulavFacingMode())));
    find.type = 'button';
    const needle = card.appendChild(pourimEl('p', 'lv-needle'));
    needle.hidden = true;
    needle.appendChild(pourimEl('b', '', '↑'));
    needle.appendChild(pourimEl('span', ''));
    find.onclick = () => {
        const show = needle.hidden;
        document.querySelectorAll('.lv-needle').forEach(n => { n.hidden = true; });
        loulavStop();
        if (!show) return;
        needle.hidden = false;
        loulavStartSensor(false);
        loulavUpdateNeedle();
    };
    return card;
}

// La petite flèche qui montre le côté : relative au haut du téléphone.
function loulavUpdateNeedle() {
    const needle = Array.prototype.find.call(document.querySelectorAll('.lv-needle'), n => !n.hidden);
    if (!needle) return;
    if (!needle.offsetParent) { needle.hidden = true; loulavStop(); return; }
    const facing = loulavFacing(), arrow = needle.firstChild;
    const live = loulavHeading !== null;
    arrow.hidden = !live;
    arrow.style.transform = live ? 'rotate(' + (facing - loulavHeading).toFixed(0) + 'deg)' : '';
    needle.lastChild.textContent = t(live ? 'loulav.there_' + loulavFacingMode() : loulavSensor === 'on' ? 'loulav.waiting' : 'loulav.no_sensor',
        { deg: Math.round(facing), wind: t('tools.kotel_wind_' + CompassCore.wind(facing)) });
}

// Le capteur a changé d'état : on redessine ce qui est à l'écran (le guide, ou la flèche du Hallel).
function loulavRefresh() {
    const screen = document.getElementById('screen-loulav');
    if (screen && !screen.classList.contains('hidden')) loulavRender();
    else loulavUpdateNeedle();
}

function openLoulav(fromScreen) {
    loulavReturn = fromScreen || 'screen-souccot';
    loulavStepIndex = 0;
    showScreen('screen-loulav', 'forward');
    loulavRender();
    loulavStartSensor(true);
}

function loulavBack() {
    loulavStop();
    gamesBackTo(loulavReturn);
}

// --- Le capteur ------------------------------------------------------------------------------------------------------------------------------
function loulavOnOrientation(e) {
    if (loulavSensor !== 'on') return;
    const angle = window.screen && window.screen.orientation ? window.screen.orientation.angle : window.orientation;
    const reading = CompassCore.deviceHeading(e, angle);
    if (!reading) return;
    clearTimeout(loulavTimer);
    loulavRaw = CompassCore.smooth(loulavRaw, reading.degrees, 0.25);
    loulavHeading = CompassCore.trueHeading(loulavRaw, reading.magnetic ? loulavDecl : 0);
    loulavUpdate();
    loulavUpdateNeedle();
}

function loulavStartSensor(auto) {
    if (loulavSensor === 'on') return;
    const place = typeof kotelStoredPlace === 'function' ? kotelStoredPlace() : null;
    loulavDecl = place ? GeomagCore.declination(place.lat, place.lon, Date.now()).degrees : 0;
    const session = ++loulavSession;
    const native = typeof kotelNativeCompass === 'function' ? kotelNativeCompass() : null;
    if (native) {
        loulavSensor = 'on';
        Promise.resolve(native.addListener('heading', data => {
            if (session === loulavSession && data) loulavOnOrientation({ webkitCompassHeading: data.magneticHeading, webkitCompassAccuracy: data.accuracy });
        })).then(h => { if (session === loulavSession) loulavHandle = h; else if (h && h.remove) h.remove(); }).catch(() => {});
        Promise.resolve(native.start()).then(r => {
            if (session === loulavSession && r && r.available === false) { loulavStop(); loulavSensor = 'none'; loulavRefresh(); }
        }).catch(() => {});
        return;
    }
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) { loulavSensor = 'none'; loulavRefresh(); return; }
    const start = () => {
        if (session !== loulavSession) return;
        window.addEventListener('deviceorientationabsolute', loulavOnOrientation, true);
        window.addEventListener('deviceorientation', loulavOnOrientation, true);
        loulavSensor = 'on';
        loulavRefresh();
        // Un appareil sans capteur (ordinateur) n'envoie jamais de cap.
        loulavTimer = setTimeout(() => {
            if (session !== loulavSession || loulavHeading !== null) return;
            loulavStop();
            loulavSensor = typeof DOE.requestPermission === 'function' && auto === true ? 'off' : 'none';
            loulavRefresh();
        }, 5000);
    };
    // iOS n'affiche sa demande d'autorisation que sur un toucher.
    if (typeof DOE.requestPermission === 'function' && auto !== true) {
        Promise.resolve(DOE.requestPermission(true)).then(r => {
            if (session !== loulavSession) return;
            if (r === 'granted') start(); else { loulavSensor = 'denied'; loulavRefresh(); }
        }).catch(() => { if (session === loulavSession) { loulavSensor = 'denied'; loulavRefresh(); } });
    } else start();
}

function loulavStop() {
    loulavSession++;
    clearTimeout(loulavTimer);
    if (loulavHandle) { try { loulavHandle.remove(); } catch (e) { /* déjà retiré */ } loulavHandle = null; }
    const native = typeof kotelNativeCompass === 'function' ? kotelNativeCompass() : null;
    if (native && loulavSensor === 'on') { try { Promise.resolve(native.stop()).catch(() => {}); } catch (e) { /* rien à arrêter */ } }
    window.removeEventListener('deviceorientationabsolute', loulavOnOrientation, true);
    window.removeEventListener('deviceorientation', loulavOnOrientation, true);
    loulavSensor = 'off';
    loulavHeading = null;
    loulavRaw = null;
}

// --- Le dessin -------------------------------------------------------------------------------------------------------------------------------
function loulavDial() {
    const dir = LoulavCore.order(loulavRite())[loulavStepIndex];
    const target = LoulavCore.bearing(dir, loulavFacing());
    const svg = kotelSvg('svg', { viewBox: '0 0 320 320', class: 'kt-dial lv-dial', role: 'img' });
    svg.setAttribute('aria-label', loulavDirName(dir) + (target === null ? '' : ', ' + loulavWind(dir)));
    svg.appendChild(kotelSvg('circle', { cx: 160, cy: 160, r: 150, class: 'lv-ring' }));
    const rose = kotelSvg('g', { id: 'loulav-rose' });
    [[0, 'N'], [90, 'E'], [180, 'S'], [270, tx('O')]].forEach(([d, letter]) => {
        const [x, y] = kotelPolar(d, 128);
        const text = kotelSvg('text', { x: x, y: y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'kt-letter lv-letter' });
        text.textContent = letter;
        rose.appendChild(text);
    });
    if (target !== null) {
        const arrow = kotelSvg('g', { transform: 'rotate(' + target.toFixed(2) + ' 160 160)' });
        arrow.appendChild(kotelSvg('path', { d: 'M160 52 L198 116 L174 116 L174 186 L146 186 L146 116 L122 116 Z', class: 'lv-arrow' }));
        rose.appendChild(arrow);
    }
    svg.appendChild(rose);
    if (target === null) {
        const big = kotelSvg('text', { x: 160, y: 160, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'lv-updown' });
        big.textContent = dir === 'up' ? '↑' : '↓';
        svg.appendChild(big);
    }
    return svg;
}

// Fait tourner le cadran avec le téléphone et dit s'il pointe du bon côté.
function loulavUpdate() {
    const rose = document.getElementById('loulav-rose');
    const status = document.getElementById('loulav-status');
    const stage = document.getElementById('loulav-stage');
    if (!rose || !status || !stage) return;
    const dir = LoulavCore.order(loulavRite())[loulavStepIndex];
    const target = LoulavCore.bearing(dir, loulavFacing());
    let text = '', good = false;
    if (target === null) text = t(dir === 'up' ? 'loulav.go_up' : 'loulav.go_down');
    else if (loulavHeading === null) text = t(loulavSensor === 'on' ? 'loulav.waiting' : 'loulav.static', { deg: Math.round(target), wind: loulavWind(dir) });
    else {
        const turn = CompassCore.turnBy(target, loulavHeading);
        good = Math.abs(turn) <= LOULAV_FACING_DEG;
        text = t(good ? 'loulav.good' : turn > 0 ? 'loulav.turn_right' : 'loulav.turn_left', { wind: loulavWind(dir) });
    }
    rose.style.transform = loulavHeading === null ? '' : 'rotate(' + (-loulavHeading).toFixed(1) + 'deg)';
    stage.classList.toggle('is-good', good);
    if (status.textContent !== text) status.textContent = text;
}

function loulavShowStep(i) {
    loulavStepIndex = (i + 6) % 6;
    const top = document.getElementById('screen-loulav').scrollTop;
    loulavRender();
    document.getElementById('screen-loulav').scrollTop = top;
}

// Ce que le jour demande : [clé, classe].
function loulavDayNotes(s) {
    if (!s || s.phase === 'eve' || s.day > 7) return [[s && s.phase === 'eve' ? 'loulav.day_eve' : 'loulav.day_none', '']];
    if (!s.loulav) return [['souccot.loulav_shabbat', 'han-warn']];
    const notes = [];
    if (s.day === 1 || (s.day === 2 && s.shabbatFirst)) notes.push(['loulav.day_first', '']);
    else notes.push(['loulav.day_plain', '']);
    if (s.day === 1) notes.push(['loulav.day_own', '']);
    if (s.kind === 'hr') notes.push(['loulav.day_hr', '']);
    notes.push(['loulav.when', '']);
    return notes;
}

function loulavRender() {
    const body = document.getElementById('loulav-body');
    if (!body) return;
    body.textContent = '';
    const s = souccotToday();
    const rite = loulavRite();
    const family = rite === 'ashkenaze' ? 'ashkenaze' : rite === 'habad' ? 'habad' : 'sefarade';
    const note = (key, cls) => body.appendChild(pourimEl('p', 'han-note' + (cls ? ' ' + cls : ''), t(key)));
    const title = key => body.appendChild(pourimEl('h3', 'lv-title', t(key)));

    body.appendChild(pourimEl('p', 'fast-phase', s && s.phase === 'day' && s.day <= 7 ? t('loulav.today', { n: s.day }) : t('loulav.title')));
    loulavDayNotes(s).forEach(([key, cls]) => note(key, cls));

    title('loulav.hold_title');
    const steps = body.appendChild(pourimEl('ol', 'lv-steps'));
    ['loulav.hold_1', 'loulav.hold_2_' + family, 'loulav.hold_3', 'loulav.hold_4'].forEach(k => steps.appendChild(pourimEl('li', '', t(k))));

    title('loulav.dirs_title');
    const seg = body.appendChild(pourimEl('div', 'ui-seg lv-facing'));
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('loulav.facing_aria'));
    seg.style.setProperty('--n', '2');
    ['prayer', 'east'].forEach(mode => {
        const b = seg.appendChild(pourimEl('button', 'ui-seg-btn', t('loulav.facing_' + mode)));
        b.type = 'button';
        b.setAttribute('aria-pressed', loulavFacingMode() === mode ? 'true' : 'false');
        b.onclick = () => {
            try { localStorage.setItem(LOULAV_FACING_KEY, mode); } catch (e) { /* stockage indisponible */ }
            loulavShowStep(loulavStepIndex);
        };
    });
    if (rite === 'habad') note('loulav.facing_habad');

    const order = LoulavCore.order(rite);
    const dir = order[loulavStepIndex];
    const stage = body.appendChild(pourimEl('div', 'lv-stage'));
    stage.id = 'loulav-stage';
    stage.appendChild(pourimEl('p', 'lv-step-name', t('loulav.step', { n: loulavStepIndex + 1, dir: loulavDirName(dir) }) + (loulavWind(dir) ? ' · ' + loulavWind(dir) : '')));
    stage.appendChild(loulavDial());
    const status = stage.appendChild(pourimEl('p', 'lv-status'));
    status.id = 'loulav-status';
    status.setAttribute('aria-live', 'polite');
    const nav = stage.appendChild(pourimEl('div', 'lv-nav'));
    [['loulav.prev', -1], ['loulav.next', 1]].forEach(([key, delta]) => {
        const b = nav.appendChild(pourimEl('button', 'lv-btn', t(key)));
        b.type = 'button';
        b.onclick = () => loulavShowStep(loulavStepIndex + delta);
    });
    if (loulavSensor === 'off' || loulavSensor === 'denied') {
        const b = stage.appendChild(pourimEl('button', 'lv-btn lv-sensor', '🧭 ' + t('tools.kotel_sensor_on')));
        b.type = 'button';
        b.onclick = () => loulavStartSensor(false);
        if (loulavSensor === 'denied') stage.appendChild(pourimEl('p', 'han-note', t('tools.kotel_sensor_denied')));
    }
    if (loulavSensor === 'none') stage.appendChild(pourimEl('p', 'han-note', t('tools.kotel_sensor_none')));

    // L'ordre complet, une ligne par direction.
    const list = body.appendChild(pourimEl('div', 'lv-list'));
    order.forEach((d, i) => {
        const row = list.appendChild(pourimEl('button', 'lv-row' + (i === loulavStepIndex ? ' is-on' : '')));
        row.type = 'button';
        row.appendChild(pourimEl('b', '', String(i + 1)));
        row.appendChild(pourimEl('span', '', loulavDirName(d)));
        row.appendChild(pourimEl('small', '', loulavWind(d)));
        row.onclick = () => loulavShowStep(i);
    });

    title('loulav.hallel_title');
    note('loulav.hallel_' + (rite === 'ashkenaze' ? 'ashkenaze' : 'sefarade'));
    ['hodu', 'ana'].forEach(v => body.appendChild(loulavStrip(v)));
    note('loulav.name_note');

    note('loulav.note');
    loulavUpdate();

    const bar = document.getElementById('loulav-bar');
    bar.textContent = '';
    [['loulav.bar_blessing', () => { loulavStop(); souccotOpenSection('loulav'); }], ['loulav.bar_hallel', () => { loulavStop(); openSiddurSections(['hm-hallel'], 'Hallel', { 'hm-hallel': 34 }); }]].forEach(([key, fn]) => {
        const b = bar.appendChild(pourimEl('button', '', t(key)));
        b.type = 'button';
        b.onclick = fn;
    });
}
