// =========================================================================
// === TORAHAXE — MODULE AUDIO IMMERSIF & RETOUR HAPTIQUE (GAME FEEL) ===
// =========================================================================

let audioCtx = null;
let noiseBuffer = null;

function getAudioCtx() {
    if (typeof appSettings !== 'undefined' && !appSettings.sound) return null;
    if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    const bufferSize = ctx.sampleRate * 0.4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    noiseBuffer = buffer;
    return noiseBuffer;
}

// --- MOTEUR HAPTIQUE ---
function triggerHaptic(type = 'light') {
    if (typeof appSettings !== 'undefined' && !appSettings.haptics) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
            switch (type) {
                case 'light':
                case 'selection':
                    navigator.vibrate(15);
                    break;
                case 'place':
                    navigator.vibrate(22);
                    break;
                case 'success':
                    navigator.vibrate([15, 35, 25]);
                    break;
                case 'warning':
                case 'error':
                    navigator.vibrate([40, 45, 55]);
                    break;
                case 'victory':
                    navigator.vibrate([30, 40, 30, 40, 60]);
                    break;
                default:
                    navigator.vibrate(15);
            }
        } catch (e) {}
    }
    if (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics) {
        try {
            const H = window.Capacitor.Plugins.Haptics;
            if (type === 'light' || type === 'selection') H.impact({ style: 'light' });
            else if (type === 'place') H.impact({ style: 'medium' });
            else if (type === 'success' || type === 'victory') H.notification({ type: 'success' });
            else if (type === 'error' || type === 'warning') H.notification({ type: 'error' });
        } catch (e) {}
    }
}

// --- SYNTHÈSE DE SONS NATURELS ET HARMONIQUES ---
function playNote(ctx, freq, startTime, duration, opts = {}) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    if (opts.glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.glideTo), startTime + duration);
    
    const peak = opts.volume || 0.16;
    const attack = opts.attack || 0.01;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
}

// Un coup de tambourin (« Sortie d'Égypte ») : la peau qui résonne, puis les cymbalettes qui frémissent.
function playTambourineSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
        const now = ctx.currentTime + 0.01;
        playNote(ctx, 190, now, 0.16, { type: 'sine', glideTo: 95, volume: 0.22, attack: 0.004 });
        // Les cymbalettes : du bruit aigu en trois petites secousses, et des tintements métalliques.
        const high = ctx.createBiquadFilter();
        high.type = 'highpass';
        high.frequency.value = 6500;
        high.connect(ctx.destination);
        [[0, 0.5], [0.055, 0.3], [0.11, 0.2]].forEach(([at, volume]) => {
            const noise = ctx.createBufferSource();
            noise.buffer = getNoiseBuffer(ctx);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(volume, now + at);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.11);
            noise.connect(gain);
            gain.connect(high);
            noise.start(now + at);
            noise.stop(now + at + 0.13);
        });
        [5274, 6272, 7459].forEach((freq, i) => playNote(ctx, freq, now + i * 0.012, 0.22, { type: 'triangle', volume: 0.03, attack: 0.002 }));
    } catch (e) {}
}

// Le tonnerre du mont Sinaï (« Sortie d'Égypte ») : un grondement grave qui roule et s'éteint.
function playThunderSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
        const now = ctx.currentTime + 0.01;
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        noise.loop = true;
        const low = ctx.createBiquadFilter();
        low.type = 'lowpass';
        low.frequency.setValueAtTime(420, now);
        low.frequency.exponentialRampToValueAtTime(90, now + 1.3);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.9, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
        noise.connect(low);
        low.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 1.45);
    } catch (e) {}
}

// --- LE CHOFAR ---
// Un vrai chofar, et non un son fabriqué : l'enregistrement des sonneries de l'Admor de Sitré Haïm, remis par Ruben (assets/sounds/chofar.m4a). C'est le seul chofar de l'application.
// Chaque sonnerie est jouée entière : [début, fin] en secondes dans l'enregistrement.
const SHOFAR_CALLS = { tekia: [0.42, 8.95], shevarim: [9.5, 12.98], terua: [12.97, 15.7], gedola: [16.88, 30.8] };
let shofarBuffer = null, shofarLoading = null, shofarOn = null, shofarAsked = 0;
// À l'ouverture d'un jeu où il sonne, pour qu'il parte à l'heure.
function loadShofarSound() {
    if (typeof fetch !== 'function' || (typeof appSettings !== 'undefined' && !appSettings.sound)) return Promise.resolve();
    if (!shofarLoading) shofarLoading = fetchRecording('assets/sounds/chofar.m4a').then(buffer => { shofarBuffer = buffer; }).catch(e => { shofarLoading = null; console.warn('chofar', e); });
    return shofarLoading;
}
// Un enregistrement de l'application, prêt à jouer.
const recordingDecoders = new Set();   // gardés le temps du décodage
function fetchRecording(url) {
    // Dans l'application iPhone, Capacitor livre les fichiers audio sans code de réponse (status 0, ok faux) : ce n'est pas une erreur.
    return fetch(url).then(r => { if (!r.ok && r.status !== 0) throw new Error(r.status); return r.arrayBuffer(); })
        .then(data => new Promise((ok, no) => { const decoder = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), end = f => x => { recordingDecoders.delete(decoder); f(x); }; recordingDecoders.add(decoder); decoder.decodeAudioData(data, end(ok), end(no)); }));
}
// `call` : la sonnerie (la tékia par défaut) ; `volume` : sa force ; `to` : la force à la fin, quand elle grandit. Une seule sonnerie à la fois.
function playShofarSound(o) {
    const ctx = getAudioCtx(); if (!ctx) return;
    const { call = 'tekia', volume = 0.5, to = volume } = o || {}, ask = ++shofarAsked, since = Date.now();
    if (!shofarBuffer) { loadShofarSound().then(() => { if (shofarBuffer && ask === shofarAsked && Date.now() - since < 2500) playShofarSound(o); }); return; }
    stopShofarSound(0.15);
    try {
        const [from, end] = SHOFAR_CALLS[call], long = end - from, at = ctx.currentTime + 0.02, source = ctx.createBufferSource(), swell = ctx.createGain(), out = ctx.createGain();
        source.buffer = shofarBuffer; swell.gain.setValueAtTime(volume, at); swell.gain.linearRampToValueAtTime(to, at + long); source.connect(swell); swell.connect(out); out.connect(ctx.destination);
        source.start(at, from, long); const mine = shofarOn = { ctx, source, out }; source.onended = () => { if (shofarOn === mine) shofarOn = null; out.disconnect(); };
    } catch (e) {}
}
// La sonnerie en cours, plus ou moins forte (0 à 1) : on s'approche ou l'on s'éloigne pendant qu'elle dure.
function levelShofarSound(level) { const on = shofarOn; if (on) try { on.out.gain.setTargetAtTime(level, on.ctx.currentTime, 0.2); } catch (e) {} }
// Le chofar se tait en douceur : la partie est en pause, l'écran est quitté, ou le monde entier fait silence.
function stopShofarSound(fade) {
    shofarAsked++; const on = shofarOn; if (!on) return; shofarOn = null;
    try { const now = on.ctx.currentTime, long = fade > 0 ? fade : 0.3; const held = on.out.gain.value; on.out.gain.cancelScheduledValues(now); on.out.gain.setValueAtTime(held, now); on.out.gain.linearRampToValueAtTime(0, now + long); on.source.stop(now + long + 0.02); } catch (e) {}
}

// --- LE TONNERRE DU SINAÏ ---
// Au don de la Torah, un vrai coup de tonnerre, remis par Ruben (assets/sounds/tonnerre.m4a) : le coup, puis six secondes de roulement. Les autres orages gardent `playThunderSound`.
// Origine, d'après le fichier : « Thunder Sound effect », MrSoundtabel, https://www.youtube.com/watch?v=T-BOPr7NXME. Droits d'utilisation à confirmer.
let sinaiThunderBuffer = null, sinaiThunderLoading = null, sinaiThunderOn = null, sinaiThunderAsked = 0;
function loadSinaiThunder() {
    if (typeof fetch !== 'function' || (typeof appSettings !== 'undefined' && !appSettings.sound)) return Promise.resolve();
    if (!sinaiThunderLoading) sinaiThunderLoading = fetchRecording('assets/sounds/tonnerre.m4a').then(buffer => { sinaiThunderBuffer = buffer; }).catch(e => { sinaiThunderLoading = null; console.warn('tonnerre', e); });
    return sinaiThunderLoading;
}
// Un nouveau coup couvre le roulement du précédent, qui s'efface. La hauteur change un peu d'un coup à l'autre.
function playSinaiThunder(volume = 0.5) {
    const ctx = getAudioCtx(); if (!ctx) return;
    const ask = ++sinaiThunderAsked, since = Date.now();
    if (!sinaiThunderBuffer) { loadSinaiThunder().then(() => { if (sinaiThunderBuffer && ask === sinaiThunderAsked && Date.now() - since < 800) playSinaiThunder(volume); }); return; }
    stopSinaiThunder(1);
    try {
        const source = ctx.createBufferSource(), out = ctx.createGain(); source.buffer = sinaiThunderBuffer; source.playbackRate.value = 0.92 + 0.12 * Math.random();
        out.gain.setValueAtTime(volume, ctx.currentTime); source.connect(out); out.connect(ctx.destination); source.start(ctx.currentTime + 0.01);
        const mine = sinaiThunderOn = { ctx, source, out }; source.onended = () => { if (sinaiThunderOn === mine) sinaiThunderOn = null; out.disconnect(); };
    } catch (e) {}
}
// Le roulement s'éteint : le monde fait silence, la partie est en pause, ou l'on s'en va.
function stopSinaiThunder(fade) {
    sinaiThunderAsked++; const on = sinaiThunderOn; if (!on) return; sinaiThunderOn = null;
    try { const now = on.ctx.currentTime, long = fade > 0 ? fade : 0.3, held = on.out.gain.value; on.out.gain.cancelScheduledValues(now); on.out.gain.setValueAtTime(held, now); on.out.gain.linearRampToValueAtTime(0, now + long); on.source.stop(now + long + 0.02); } catch (e) {}
}

// --- LES LONGS ENREGISTREMENTS DE « LA ROUE DE L'ANNÉE » ---
// Un chant qui tourne en boucle, plus ou moins fort selon la distance. Décodé, il pèse lourd : on ne le garde que pendant qu'on est tout près (`load(false)` le libère).
// Les fichiers ont été remis par Ruben. Droits sur les airs et sur les enregistrements à confirmer.
// `loop` : [début, fin] de la boucle, en secondes, quand le fichier dépasse un peu des deux côtés.
function longSong(file, loud, loop) {
    let buffer = null, loading = null, on = null;
    function load(wanted = true) {
        if (!wanted) { buffer = loading = null; return Promise.resolve(); }
        if (typeof fetch !== 'function' || (typeof appSettings !== 'undefined' && !appSettings.sound)) return Promise.resolve();
        if (!loading) { const mine = loading = fetchRecording(file).then(b => { if (loading === mine) buffer = b; }).catch(e => { if (loading === mine) loading = null; console.warn(file, e); }); }
        return loading;
    }
    // Comme les autres airs de la roue : `level` de 0 à 1.
    function play(level) {
        if (!level && !on) return;
        const ctx = getAudioCtx(); if (!ctx) { if (on) try { on.source.stop(); } catch (e) {} on = null; return; }
        try {
            const now = ctx.currentTime;
            if (!level) { const old = on; on = null; old.out.gain.cancelScheduledValues(now); old.out.gain.setTargetAtTime(0, now, 0.25); old.source.stop(now + 1.5); old.source.onended = () => old.out.disconnect(); return; }
            if (!on) {
                if (!buffer) { load(); return; }
                const source = ctx.createBufferSource(), out = ctx.createGain(); source.buffer = buffer; source.loop = true; if (loop) { source.loopStart = loop[0]; source.loopEnd = loop[1]; } out.gain.value = 0; source.connect(out); out.connect(ctx.destination); source.start(now + 0.02); on = { source, out };
            }
            on.out.gain.setTargetAtTime(level * loud, now, 0.3);
        } catch (e) {}
    }
    return { load, play };
}
// « We want Mashiach now », auprès du portrait du Rabbi, en Tamouz : le chant seul, sans les paroles qui le précèdent.
const mashiachSong = longSong('assets/sounds/mashiach.m4a', 0.5);
function loadMashiachSong(wanted) { return mashiachSong.load(wanted); }
function playMashiachBand(level) { mashiachSong.play(level); }
// « Chalom Alé'hem », au sommet de la tour, auprès de la table de Chabbat.
const shalomSong = longSong('assets/sounds/chalom-alehem.m4a', 0.78);
function loadShalomSong(wanted) { return shalomSong.load(wanted); }
function playShalomBand(level) { shalomSong.play(level); }
// Le ruisseau et les oiseaux de la forêt, dans tout le mois de Chevat : une minute qui tourne sans couture (la fin est fondue dans le début, et le fichier déborde d'un quart de seconde de chaque côté).
// Extrait (à 1 h 07) d'un enregistrement de trois heures remis par Ruben : « Forest River Nature Sounds - Gentle Stream with Birdsong ». Auteur et droits d'utilisation à confirmer.
const forestSound = longSong('assets/sounds/foret.m4a', 0.33, [0.25, 60.25]);
function loadForestSound(wanted) { return forestSound.load(wanted); }
function playForestBand(level) { forestSound.play(level); }

// Une pièce qui tombe dans la boîte de tsédaka : deux tintements brefs.
function playCoinSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.3;   // à l'arrivée de la pièce
    [[2637, 0, 0.05], [3951, 0.012, 0.035], [2960, 0.1, 0.025]].forEach(n => playNote(ctx, n[0], now + n[1], 0.22, { type: 'triangle', volume: n[2], attack: 0.003 }));
}

function playCardSlideSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(450, now + 0.14);
        filter.Q.setValueAtTime(2.2, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.15);
    } catch (e) {}
}

function playCardPlaceSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    playNote(ctx, 130, now, 0.08, { type: 'sine', glideTo: 45, volume: 0.18, attack: 0.005 });
    try {
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.07);
    } catch (e) {}
}

function playCorrectSound(combo = 1.0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const boost = Math.min(1.45, 1 + Math.max(0, combo - 1) * 0.18);
    const baseFreq = 587.33 * boost;

    playNote(ctx, baseFreq, now, 0.35, { type: 'sine', volume: 0.15, attack: 0.008 });
    playNote(ctx, baseFreq * 1.5, now + 0.04, 0.38, { type: 'triangle', volume: 0.11, attack: 0.006 });
    playNote(ctx, baseFreq * 2.0, now + 0.08, 0.45, { type: 'sine', volume: 0.09, attack: 0.005 });
}

function playWrongSound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    playNote(ctx, 115, now, 0.22, { type: 'triangle', glideTo: 60, volume: 0.20, attack: 0.005 });
    playNote(ctx, 155, now, 0.16, { type: 'sine', glideTo: 75, volume: 0.13, attack: 0.005 });
}

function playVictorySound() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, i) => {
        playNote(ctx, freq, now + i * 0.11, 0.45, { type: 'triangle', volume: 0.14 });
        playNote(ctx, freq * 2, now + i * 0.11 + 0.02, 0.3, { type: 'sine', volume: 0.06 });
    });
    const chordStart = now + notes.length * 0.11;
    [523.25, 659.25, 783.99, 1046.50].forEach(freq => {
        playNote(ctx, freq, chordStart, 1.6, { type: 'triangle', volume: 0.12 });
        playNote(ctx, freq * 1.5, chordStart + 0.04, 1.4, { type: 'sine', volume: 0.07 });
    });
}

// --- BRUITAGES DE LA SALLE DE JEUX (tirs, pas de Pac-Man, battements d'ailes) ET MUSIQUE DE LA COURSE DE CHARS ---
// Tout est synthétisé (aucun fichier son) et suit le réglage « Sons » comme le reste : `getAudioCtx()` rend null quand il est coupé.
function playNoiseBurst(ctx, start, duration, opts = {}) {
    try {
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = opts.type || 'bandpass';
        filter.frequency.setValueAtTime(opts.from || 1000, start);
        if (opts.to) filter.frequency.exponentialRampToValueAtTime(opts.to, start + duration);
        filter.Q.setValueAtTime(opts.q || 1, start);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(opts.volume || 0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(start);
        noise.stop(start + duration + 0.02);
    } catch (e) {}
}

// Les instruments communs aux musiques de la roue : une voix d'instrument, un souffle (tambourin), une voix chantée, une corde pincée, un tambour sourd.
function bandTools(ctx, out) {
    const voice = (type, freq, at, long, volume, cut, attack) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain(), soft = ctx.createBiquadFilter(); osc.type = type; osc.frequency.value = freq; soft.type = 'lowpass'; soft.frequency.value = cut;
        gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume, at + attack); gain.gain.setValueAtTime(volume * 0.8, at + Math.max(attack, long * 0.7)); gain.gain.linearRampToValueAtTime(0.0001, at + long);
        osc.connect(soft); soft.connect(gain); gain.connect(out); osc.start(at); osc.stop(at + long + 0.02); return osc;
    };
    const hiss = (at, long, volume, from) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = getNoiseBuffer(ctx); f.type = 'highpass'; f.frequency.value = from; g.gain.setValueAtTime(volume, at); g.gain.exponentialRampToValueAtTime(0.0001, at + long); s.connect(f); f.connect(g); g.connect(out); s.start(at); s.stop(at + long + 0.02); };
    const sing = (freq, at, long, volume, detune, cut) => {
        const osc = ctx.createOscillator(), sway = ctx.createOscillator(), depth = ctx.createGain(), soft = ctx.createBiquadFilter(), gain = ctx.createGain(), full = at + Math.min(0.07, long * 0.4), end = at + long;
        osc.type = 'sawtooth'; osc.frequency.value = freq; osc.detune.value = detune; sway.frequency.value = 5.1; depth.gain.setValueAtTime(0, at); depth.gain.linearRampToValueAtTime(long > 0.5 ? 14 : 4, end); sway.connect(depth); depth.connect(osc.detune);
        soft.type = 'lowpass'; soft.frequency.value = cut; gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume, full); gain.gain.setValueAtTime(volume, Math.max(full, end - 0.05)); gain.gain.linearRampToValueAtTime(0.0001, end + 0.05);
        osc.connect(soft); soft.connect(gain); gain.connect(out); osc.start(at); sway.start(at); osc.stop(end + 0.07); sway.stop(end + 0.07);
    };
    const pluck = (freq, at, volume, long) => { const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'triangle'; osc.frequency.value = freq; gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(volume, at + 0.006); gain.gain.exponentialRampToValueAtTime(0.0001, at + long); osc.connect(gain); gain.connect(out); osc.start(at); osc.stop(at + long + 0.02); };
    const drum = (at, volume) => { const osc = ctx.createOscillator(), hit = ctx.createGain(); osc.frequency.setValueAtTime(110, at); osc.frequency.exponentialRampToValueAtTime(58, at + 0.12); hit.gain.setValueAtTime(volume, at); hit.gain.exponentialRampToValueAtTime(0.0001, at + 0.3); osc.connect(hit); hit.connect(out); osc.start(at); osc.stop(at + 0.32); };
    return { voice, hiss, sing, pluck, drum };
}
// --- LA FANFARE D'ADAR (« La roue de l'année ») ---
// « Michénikhnas Adar marbim bessim'ha » (Taanit 29a), l'air populaire que l'on chante partout, relevé sur trois partitions qui concordent (jewishmusician.com, israelinote.com, « Purim Medley » de B. Moalem).
// Chaque mesure : [[note, durée], …], en demi-tons au-dessus du ré (null : un silence), en croches (huit par mesure) ; puis ses deux accords : [basse, tierce mineure ?].
const ADAR_SONG = (function () {
    const mi = [[-5, 1], [4, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0, 1]], adar = [[null, 1], [5, 2], [4, 1], [5, 1], [7, 1], [4, 2]], end = last => [[7, 2], [4, 2], [2, 1], [0, 1], [2, 1], [last, 1]];
    const D = [0], G = [5], A = [-5], Em = [2, 1];
    return [
        [mi, D, D], [mi, D, D], [end(0), D, A], [[[4, 8]], D, D], [mi, D, D], [mi, D, D], [end(4), D, A], [[[0, 2], [0, 2], [2, 2], [4, 2]], D, D],
        [adar, G, D], [adar, G, D], [end(0), D, A], [[[4, 8]], D, D], [adar, Em, D], [adar, Em, D], [end(4), D, A], [[[0, 8]], D, D]
    ];
})(), ADAR_BEAT = 60 / 168;
// Joue la mesure `n` à l'instant `t` : la clarinette (doublée à la tierce ou à l'octave une fois sur deux), l'accordéon sur les contretemps, la basse sur les temps, et le tambourin.
function playAdarBar(ctx, out, n, t) {
    const bar = ADAR_SONG[n % ADAR_SONG.length], again = Math.floor(n / ADAR_SONG.length) % 2, eighth = ADAR_BEAT / 2, hz = q => 587.33 * Math.pow(2, q / 12);
    const { voice, hiss } = bandTools(ctx, out);
    let at = t; bar[0].forEach(([q, l]) => {
        const long = l * eighth * (l > 1 ? 0.94 : 0.84);
        if (q !== null) { voice('square', hz(q), at, long, 0.16, 2300, 0.012).detune.setValueAtTime(-18, at); voice('triangle', hz(q), at, long, 0.2, 5000, 0.012); if (again) voice('sawtooth', hz(q + 12), at, long, 0.035, 4200, 0.02); }
        at += l * eighth;
    });
    for (let beat = 0; beat < 4; beat++) {
        const c = bar[beat < 2 ? 1 : 2], on = t + beat * ADAR_BEAT, off = on + eighth, low = beat % 2 ? (c[0] > 0 ? c[0] - 29 : c[0] - 17) : c[0] - 24;
        voice('triangle', hz(low), on, ADAR_BEAT * 0.8, 0.34, 900, 0.008);
        [0, c[1] ? 3 : 4, 7].forEach(q => voice('sawtooth', hz(c[0] + q - 12), off, eighth * 0.7, 0.05, 1900, 0.01));
        hiss(on, 0.07, beat % 2 ? 0.16 : 0.08, 6500); hiss(off, 0.05, 0.07, 7500);
    }
}
// --- LES SELI'HOT D'ÉLOUL (« La roue de l'année ») ---
// « Adon HaSeli'hot », sur l'air séfarade de Jérusalem, le plus répandu aujourd'hui : relevé n° 58 d'Isaac Levy (« Antología de liturgia judeo-española »), comparé au n° 59, tous deux reproduits
// dans l'étude de N. Cohen-Musai (Yuval 13, Université hébraïque de Jérusalem). Il existe d'autres airs (Turquie) et des variantes (Irak, Alep, Bulgarie, Égypte, Maroc). L'accompagnement est à nous.
// Même écriture que pour Adar, en demi-tons au-dessus du mi. L'officiant chante deux phrases, puis l'assemblée répond deux fois : « 'Hatanou lefanékha, ra'hem alénou ».
const ELUL_SONG = (function () {
    const Em = [0, 1], E = [0], Am = [5, 1], B = [-5];
    const adon = [[[0, 2], [2, 2], [0, 3], [-5, 1]], Em, Em], selihot = [[[0, 2], [2, 2], [2, 4]], Em, B], bohen = [[[2, 1], [0, 1], [2, 1], [3, 1], [5, 1], [3, 1], [2, 1], [0, 1]], [-2], Am], levavot = [[[2, 2], [3, 1], [2, 1], [0, 4]], B, Em];
    const hatanou = [[[7, 3], [4, 1], [5, 3], [4, 1]], E, Am], lefanekha = [[[5, 1], [4, 1], [7, 1], [4, 1], [2, 2], [2, 2]], E, B];
    return [adon, selihot, bohen, levavot, adon, selihot, bohen, levavot, hatanou, lefanekha, bohen, levavot, hatanou, lefanekha, bohen, levavot];
})(), ELUL_BEAT = 60 / 100;
// Une voix chaude pour l'officiant, plusieurs pour l'assemblée ; un oud qui égrène l'accord ; un tambour sourd, très discret.
function playElulBar(ctx, out, n, t) {
    const k = n % ELUL_SONG.length, bar = ELUL_SONG[k], eighth = ELUL_BEAT / 2, hz = q => 329.63 * Math.pow(2, q / 12), choir = k >= 8;
    const { sing, pluck, drum } = bandTools(ctx, out);
    let at = t; bar[0].forEach(([q, l]) => {
        const long = l * eighth * 0.96;
        if (choir) { sing(hz(q), at, long, 0.1, -7, 1500); sing(hz(q), at, long, 0.1, 6, 1300); sing(hz(q - 12), at, long, 0.12, 2, 900); sing(hz(q - 12), at, long, 0.09, -11, 1100); } else { sing(hz(q), at, long, 0.2, 0, 1400); sing(hz(q - 12), at, long, 0.05, 3, 800); }
        at += l * eighth;
    });
    [0, 1].forEach(half => {
        const c = bar[1 + half], on = t + half * 2 * ELUL_BEAT, third = c[1] ? 3 : 4, root = c[0] > 0 ? c[0] - 24 : c[0] - 12;
        pluck(hz(root), on, 0.34, 1.1); [7, 12, 12 + third].forEach((q, j) => pluck(hz(root + q), on + (j + 1) * eighth, 0.15, 0.7));
        drum(on, half ? 0.09 : 0.16);
    });
}

// --- LES AIRS DES FÊTES (« La roue de l'année ») ---
// Sept airs traditionnels, chacun relevé sur des partitions ; l'accompagnement est à nous. Même écriture que plus haut ; `top` : la hauteur du zéro, en hertz ; `lead` : la levée, jouée une seule fois.
// — « Vessama'hta be'haguékha » (Souccot), l'air populaire : deux partitions identiques, marquées « populaire » (MuseScore 15425380 et 21198496), et une troisième, 'Habad, pour les huit premières mesures (19937986).
// — « Avinou Malkénou » (les dix jours), l'air populaire : MuseScore 20318863, marquée « trad », et israelinote.com, marquée « populaire », dont on garde la montée de la cinquième mesure.
// — « Maoz Tsour » (Kislev), l'air ashkénaze courant : la partition de Wikipédia et les relevés de J. Chambers et de T. Traub.
// — « Ma Nichtana » (Nissan), l'air d'Ephraïm Abileah (1881-1953), tiré de son oratorio « 'Hag ha'Hérout » (1936), dans le domaine public en France et en Israël depuis 2024 : trois partitions identiques pour le début (tavisraeli.co.il, jewisheetmusic.com et le recueil de Paul Hardy, pghardy.net) ; la fin, « halaïla hazé, koulo matsa », est celle de ce recueil et de l'enregistrement au piano de jewisheetmusic.com, qui concordent. Joué au piano. (Avant, « Véhi Chéamda » ; la chanson de Yonatan Razel, 2009, est protégée.)
// — « Bar Yo'haï » (Lag BaOmer), l'air populaire : MuseScore 9041486 et 25202947, identiques ; et la variante d'israelinote.com pour le troisième tour.
// — « Torat Hachem Témima » (Sim'hat Torah), l'air populaire : relevé à l'oreille sur l'enregistrement libre d'aish.com (« Simchat Torah Songs », n° 21), dont le début est celui des partitions de tavisraeli.co.il (« populaire ») et de jewisheetmusic.com.
//   Les ornements du chanteur, dans la seconde partie, sont simplifiés.
// — « Hatikva » (le drapeau d'Israël, en Iyar), l'air de Samuel Cohen (1888), dans le domaine public : la partition en ré mineur donnée par Wikipédia (article « Hatikvah »), reprise comprise.
const FEAST_SONGS = (function () {
    const m = (tune, a, b) => [tune, a, b || a];
    const soucca = (function () {
        const Em = [0, 1], E = [0], Am = [5, 1], D = [-2], G = [3], B = [-5], first = m([[12, 2], [7, 2], [8, 1], [7, 3]], Em), then = m([[10, 2], [5, 2], [7, 1], [5, 3]], D);
        const part = last => [m([[3, 1], [5, 2], [5, 1], [5, 1], [5, 1], [5, 2]], Am), m([[3, 1], [7, 1], [3, 1], [7, 1], [5, 1], [5, 1], [5, 2]], Em, Am), m([[12, 1], [12, 1], [12, 2], [5, 1], [5, 1], [5, 2]], Am), m([[0, 1], [5, 1], [3, 1], [2, 1], [last, 4]], B, Em)];
        return [first, first, m([[12, 2], [10, 2], [8, 2], [7, 2]], E), m([[5, 1], [0, 1], [8, 1], [7, 1], [5, 4]], Am), then, then, m([[10, 2], [8, 2], [7, 2], [5, 2]], D), m([[3, 1], [3, 1], [7, 1], [5, 1], [3, 4]], G)].concat(part(3), part(0));
    })();
    const days = (function () {
        const G = [0], Fm = [-2, 1], Cm = [5, 1], held = [m([[0, 10]], G), m([[null, 4], [0, 2]], G)], plea = m([[4, 2], [4, 2], [4, 2]], G), down = m([[5, 2], [4, 2], [1, 2]], Fm), up = m([[4, 2], [5, 2], [7, 2]], G);
        return [plea, down, ...held, m([[4, 2], [4, 2], [5, 1], [7, 1]], G), down, ...held, plea, down, m([[4, 2], [4, 2], [4, 1], [4, 1]], G), down, up, down, ...held,
            m([[8, 4], [7, 2]], Cm), m([[8, 4], [7, 2]], Cm), m([[5, 10]], Cm), m([[null, 4], [5, 2]], Cm), m([[7, 2], [7, 2], [5, 2]], G), m([[7, 4], [5, 2]], G), m([[4, 10]], G), m([[null, 4], [0, 2]], G),
            m([[8, 4], [7, 2]], Cm), m([[8, 4], [7, 1], [7, 1]], Cm), m([[10, 2], [10, 2], [8, 2]], Fm), m([[7, 4], [5, 2]], G), up, down, ...held];
    })();
    const kislev = (function () {
        const F = [0], B = [5], C = [-5], Gm = [2, 1], open = m([[0, 2], [-5, 2], [0, 2], [5, 2]], F, B), on = m([[4, 2], [2, 2], [0, 3], [7, 1]], C, F), climb = m([[7, 2], [9, 2], [2, 2], [4, 1], [5, 1]], F, C);
        const rise = m([[4, 3], [5, 1], [7, 3], [9, 1]], F), fall = m([[2, 3], [4, 1], [5, 4]], Gm), leap = m([[4, 2], [0, 2], [9, 2], [7, 1], [5, 1]], F, B);
        return [open, on, climb, m([[4, 2], [2, 2], [0, 4]], C, F), open, on, climb, on, m([[7, 3], [7, 1], [9, 2], [11, 2]], F, C), m([[12, 4], [7, 4]], F), m([[12, 2], [11, 2], [9, 2], [7, 2]], F, B), m([[7, 1], [5, 1], [4, 1], [5, 1], [2, 4]], Gm, C),
            rise, fall, leap, m([[4, 2], [5, 2], [7, 4]], F, C), rise, fall, leap, m([[4, 2], [2, 2], [0, 4]], C, F)];
    })();
    const nissan = (function () {
        const Dm = [0, 1], C = [-2], F = [3], A = [-5];
        // « Ma nichtana halaïla hazé… », puis « chébekhol halélot… » sur le même air ; `last` : la levée de la phrase qui suit.
        const ask = last => [m([[3, 2], [0, 1], [0, 1], [0, 2], [0, 2]], Dm), m([[3, 2], [0, 1], [0, 1], [0, 2], [7, 2]], Dm), m([[10, 2], [8, 2], [5, 2], [8, 2]], C), m([[7, 6], [7, 2]], F), m([[10, 2], [8, 2], [5, 2], [8, 2]], C), m([[7, 6], ...last], F)];
        // « Halaïla hazé, halaïla hazé, koulo matsa ».
        const night = last => [m([[7, 2], [7, 1], [7, 1], [5, 2], [2, 2]], Dm, C), m([[3, 2], [0, 1], [0, 1], [0, 2], [3, 2]], Dm), m([[2, 2], [-5, 2], [-1, 2], [2, 2]], A), m([[0, 4], ...last], Dm)];
        return [...ask([[0, 1], [0, 1]]), ...ask([[3, 2]]), ...night([[null, 2], [3, 2]]), ...night([[null, 4]])];
    })();
    const iyar = (function () {
        const Am = [0, 1], Dm = [5, 1], Gm = [-2, 1], E = [-5];
        const turn = [m([[3, 3], [5, 1], [3, 3], [0, 1]], Am), m([[5, 1], [5, 1], [5, 1], [2, 1], [3, 1], [null, 0.5], [2, 0.5], [0, 2]], Dm, Am), m([[2, 3], [5, 1], [3, 3], [0, 1]], Dm, Am), m([[-2, 1], [0, 1], [-3, 1], [-2, 1], [0, 2], [0, 2]], Gm, Am)];
        const other = [m([[3, 3], [5, 1], [3, 2], [null, 1], [0, 1]], Am), m([[5, 2], [5, 1], [2, 1], [3, 1], [2, 1], [0, 2]], Dm, Am), m([[2, 3], [5, 1], [5, 2], [3, 2]], E, Am), m([[3, 1], [2, 1], [0, 1], [2, 1], [3, 2], [3, 2]], Dm, Am)];
        return [...turn, ...turn, ...other, ...turn];
    })();
    const simha = (function () {
        const Dm = [0, 1], Gm = [5, 1], C = [-2], F = [3], A = [-5], B = [-4];
        const torat = [m([[0, 2], [3, 1], [3, 1], [7, 2], [5, 1], [3, 1]], Dm), m([[5, 1], [3, 7]], Dm), m([[0, 2], [3, 1], [3, 1], [7, 2], [12, 1], [7, 1]], Dm), m([[5, 1], [3, 7]], Dm), m([[5, 2], [7, 2], [5, 1], [7, 1], [5, 2]], Gm), m([[3, 2], [5, 2], [3, 1], [2, 1], [0, 2]], Dm)];
        const nafech = (last, a, b, c) => [m([[3, 1], [5, 1], [7, 1], [3, 1], [5, 2], [3, 1], [last === 7 ? 5 : 2, 1]], a, b), m([[last, 8]], c)], peti = (last, a, b, c) => [m([[3, 2], [7, 1], [5, 2], [3, 1], [3, 1], [last === 7 ? 5 : 2, 1]], a, b), m([[last, 8]], c)];
        const edout = m([[7, 4], [7, 1], [5, 1], [7, 2]], Dm), low = [m([[3, 4], [3, 2], [5, 1], [3, 1]], F, C), m([[0, 8]], Dm)];
        return [...torat, ...nafech(7, Dm, C, F), ...torat, ...nafech(0, Dm, A, Dm),
            edout, m([[5, 8]], Gm), m([[5, 4], [3, 1], [5, 1], [7, 1], [5, 1]], Gm, C), m([[3, 8]], F), ...low, ...peti(7, Dm, C, F),
            edout, m([[5, 4], [12, 4]], Gm, B), m([[12, 2], [12, 1], [10, 1], [12, 2], [14, 1], [12, 1]], B, C), m([[7, 8]], F), ...low, ...peti(0, Dm, A, Dm)];
    })();
    const hatikva = (function () {
        const Dm = [0, 1], Gm = [5, 1], A = [-5], F = [3], C = [-2], run = [[0, 1], [2, 1], [3, 1], [5, 1], [7, 2], [7, 2]], end = [[2, 1], [0, 1], [2, 1], [3, 1]];
        const kol = last => [m(run, Dm), m([[8, 1], [7, 1], [8, 1], [12, 1], [7, 4]], Gm, Dm), m([[5, 2], [5, 1], [5, 1], [3, 2], [3, 2]], Gm, Dm), m([...end, ...last], A, Dm)];
        const od = [m([[0, 2], [12, 2], [12, 2], [12, 2]], Dm), m([[10, 1], [12, 1], [10, 1], [8, 1], [7, 4]], Gm, Dm)];
        const lihyot = [m([[10, 2], [10, 1], [10, 1], [3, 2], [3, 2]], F), m([[5, 1], [7, 1], [8, 1], [10, 1], [7, 2], [5, 1], [3, 1]], C, F), m([[5, 2], [5, 2], [3, 2], [3, 1], [3, 1]], Gm, Dm), m([...end, [0, 4]], A, Dm)];
        return [...kol([[0, 3], [-5, 1]]), ...kol([[0, 4]]), ...od, ...od, ...lihyot, ...lihyot];
    })();
    // `voice` : clarinette, chœur, carillon ou piano ; `skin` : les coups de tambour, [croche, force], grave d'abord, puis le bord de la peau ; `clap` : l'accord sur les contretemps, avec le tambourin.
    return {
        soucca: { song: soucca, top: 329.63, beat: 60 / 138, voice: 'reed', clap: true, skin: [[[0, 0.16], [4, 0.12]], []] },
        days: { song: days, top: 293.66, beat: 60 / 92, count: 3, voice: 'choir', lead: [[null, 4], [0, 2]], skin: [[[0, 0.1]], []] },
        kislev: { song: kislev, top: 349.23, beat: 60 / 108, voice: 'bells', skin: [[], []] },
        nissan: { song: nissan, top: 293.66, beat: 60 / 104, voice: 'piano', loud: 0.48, skin: [[], []] },
        simha: { song: simha, top: 293.66, beat: 60 / 140, voice: 'reed', clap: true, skin: [[[0, 0.18], [4, 0.14]], []] },
        hatikva: { song: hatikva, top: 293.66, beat: 60 / 80, voice: 'choir', loud: 0.55, skin: [[[0, 0.1]], []] },
        iyar: { song: iyar, top: 440, beat: 60 / 104, voice: 'reed', skin: [[[0, 0.26], [4, 0.22]], [[1, 0.1], [3, 0.12], [6, 0.12], [7, 0.06]]] }
    };
})();
// Une corde de piano, calculée une fois par touche puis gardée : des harmoniques un peu trop hautes (la corde est raide), les aiguës s'éteignent d'abord, deux cordes presque à l'unisson, et le petit choc du marteau.
const pianoKeys = {}, PIANO_RATE = 32000;
function pianoKey(ctx, freq) {
    const id = Math.round(12 * Math.log2(freq / 440)); if (pianoKeys[id]) return pianoKeys[id];
    const long = Math.min(3.2, Math.max(1.6, 3.2 - id / 24)), n = Math.round(long * PIANO_RATE), buffer = ctx.createBuffer(1, n, PIANO_RATE), out = buffer.getChannelData(0), stiff = 0.00035 * Math.pow(2, id / 14);
    for (let k = 1; k <= 22; k++) {
        const f = k * freq * Math.sqrt(1 + stiff * k * k); if (f > 11000) break;
        const size = Math.pow(k, -0.9) * Math.abs(Math.sin(Math.PI * k / 7.6)) * Math.exp(-f / 3400), fast = 2.2 + f / 480, slow = 0.55 + f / 2600;
        [-0.22, 0.25].forEach((off, string) => {   // en hertz : un battement très lent entre les deux cordes
            const w = 2 * Math.PI * (f + off * (1 + k * 0.15)) / PIANO_RATE, c = 2 * Math.cos(w), phase = k * 1.7 + string; let a = Math.sin(phase - w), b = Math.sin(phase), quick = 0.66 * size, still = 0.34 * size; const q = Math.exp(-fast / PIANO_RATE), s = Math.exp(-slow / PIANO_RATE);
            for (let i = 0; i < n; i++) { out[i] += b * (quick + still); const d = c * b - a; a = b; b = d; quick *= q; still *= s; }
        });
    }
    let knock = 0, seed = 7, peak = 0; for (let i = 0; i < PIANO_RATE * 0.05; i++) { seed = (seed * 16807) % 2147483647; knock += (seed / 1073741823.5 - 1 - knock) * 0.09; out[i] += knock * 0.5 * Math.exp(-i / (PIANO_RATE * 0.009)); }
    for (let i = 0; i < n; i++) { out[i] *= Math.min(1, i / (PIANO_RATE * 0.0025)) * Math.min(1, (n - i) / (PIANO_RATE * 0.3)); peak = Math.max(peak, Math.abs(out[i])); }
    for (let i = 0; i < n; i++) out[i] /= peak;
    return (pianoKeys[id] = buffer);
}
// Avant le premier air, les touches se préparent deux par deux, d'un appel à l'autre, pour que l'image ne saute pas. Vrai quand tout est prêt.
function tunePiano(id) {
    const ctx = getAudioCtx(); if (!ctx) return true;
    const F = FEAST_SONGS[id], need = new Set(); let made = 0;
    F.song.forEach(bar => { bar[0].forEach(q => { if (q[0] !== null) need.add(q[0] + 12).add(q[0]); }); [bar[1], bar[2]].forEach(c => feastChord(F, c).forEach(q => need.add(q))); });
    for (const q of need) { const freq = F.top * Math.pow(2, q / 12); if (pianoKeys[Math.round(12 * Math.log2(freq / 440))]) continue; if (made++ === 2) return false; pianoKey(ctx, freq); }
    return true;
}
// Les quatre notes d'un accord, la basse toujours aux environs du la grave.
function feastChord(F, c) { const root = c[0] + 12 * Math.round((Math.log2(110 / F.top) * 12 - c[0]) / 12); return [root, root + 7, root + 12, root + 12 + (c[1] ? 3 : 4)]; }
// `long` : le temps où la touche reste enfoncée ; puis l'étouffoir retombe en douceur. Une note légère est aussi plus sourde.
function playPianoKey(ctx, out, freq, at, long, volume) {
    const source = ctx.createBufferSource(), soft = ctx.createBiquadFilter(), gain = ctx.createGain(), off = at + long + 0.12; source.buffer = pianoKey(ctx, freq);
    soft.type = 'lowpass'; soft.frequency.value = 1800 + 15000 * volume; gain.gain.setValueAtTime(volume, at); gain.gain.setValueAtTime(volume, off); gain.gain.setTargetAtTime(0, off, 0.11); source.connect(soft); soft.connect(gain); gain.connect(out); source.start(at); source.stop(off + 0.8);
}
function playFeastBar(id, ctx, out, n, t) {
    const F = FEAST_SONGS[id], lead = F.lead && n === 0, k = F.lead ? n - 1 : n, bar = lead ? [F.lead] : F.song[k % F.song.length], count = F.count || 4, eighth = F.beat / 2, hz = q => F.top * Math.pow(2, q / 12), again = Math.floor(k / F.song.length) % 2;
    const { voice, hiss, sing, pluck, drum } = bandTools(ctx, out), keys = F.voice === 'piano';
    let at = t; bar[0].forEach(([q, l]) => {
        const long = l * eighth * 0.94;
        if (q !== null && F.voice === 'reed') { voice('square', hz(q), at, long, 0.13, 2100, 0.014); voice('triangle', hz(q), at, long, 0.2, 5000, 0.014); if (again) voice('sawtooth', hz(q - 12), at, long, 0.04, 1800, 0.02); }
        if (q !== null && F.voice === 'choir') { sing(hz(q), at, long, 0.12, -6, 1500); sing(hz(q), at, long, 0.1, 7, 1300); sing(hz(q - 12), at, long, 0.13, 2, 900); if (again) sing(hz(q - 12), at, long, 0.08, -11, 1100); }
        // Le piano : le chant à l'octave au-dessus, bien clair ; une fois sur deux, la main le double en dessous. Le premier temps est un peu appuyé.
        if (q !== null && keys) { playPianoKey(ctx, out, hz(q + 12), at, long, at === t ? 0.34 : 0.29); if (again) playPianoKey(ctx, out, hz(q), at, long, 0.13); }
        if (q !== null && F.voice === 'bells') { voice('triangle', hz(q), at, long, 0.24, 3600, 0.02); voice('square', hz(q), at, long, 0.05, 1500, 0.03); pluck(hz(q + 12), at, 0.1, Math.max(0.7, long)); pluck(hz(q + 24), at, 0.03, 0.5); }
        at += l * eighth;
    });
    if (lead) return;
    (count === 3 ? [0] : [0, 1]).forEach(half => {
        const c = bar[1 + half], on = t + half * 2 * F.beat, third = c[1] ? 3 : 4, root = c[0] + 12 * Math.round((Math.log2(110 / F.top) * 12 - c[0]) / 12);   // la basse, toujours aux environs du la grave
        if (keys) { feastChord(F, c).forEach((q, j) => playPianoKey(ctx, out, hz(q), on + j * eighth, (4 - j) * eighth, j ? 0.1 : 0.2)); return; }
        pluck(hz(root), on, 0.36, 1.2);
        if (F.clap) { pluck(hz(root + 7), on + F.beat, 0.24, 0.6); [1, 3].forEach(e => { [0, third, 7].forEach(q => voice('sawtooth', hz(root + 12 + q), on + e * eighth, eighth * 0.7, 0.045, 1900, 0.01)); hiss(on + e * eighth, 0.05, 0.07, 7500); }); hiss(on + F.beat, 0.07, 0.13, 6500); }
        else [7, 12, 12 + third].concat(count === 3 ? [19, 12 + third] : []).forEach((q, j) => pluck(hz(root + q), on + (j + 1) * eighth, 0.14, 0.7));
    });
    F.skin[0].forEach(q => drum(t + q[0] * eighth, q[1])); F.skin[1].forEach(q => hiss(t + q[0] * eighth, 0.05, q[1], 3200));
}

// Les musiques de la roue : pour chacune, comment jouer une mesure, sa durée et sa force.
// `playWheelBand` est appelée à chaque image, avec la force voulue (0 à 1) : la musique avance tant qu'on l'appelle, s'éteint en douceur, et reprend au début quand on revient.
const WHEEL_BANDS = { adar: { bar: playAdarBar, long: ADAR_BEAT * 4, loud: 0.34, on: null }, elul: { bar: playElulBar, long: ELUL_BEAT * 4, loud: 0.42, on: null } };
Object.keys(FEAST_SONGS).forEach(id => { const F = FEAST_SONGS[id]; WHEEL_BANDS[id] = { bar: (ctx, out, n, t) => playFeastBar(id, ctx, out, n, t), long: F.beat * (F.count || 4), loud: F.loud || 0.4, on: null }; });
function playWheelBand(id, level) {
    const band = WHEEL_BANDS[id]; if (!level && !band.on) return;
    const ctx = getAudioCtx(); if (!ctx) { band.on = null; return; }
    try {
        const now = ctx.currentTime;
        if (!level) { const old = band.on.out; old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, 0.12); setTimeout(() => old.disconnect(), 1200); band.on = null; return; }
        if (!band.on || band.on.ctx !== ctx) { const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); band.on = { ctx, out, bar: 0, next: now + 0.15 }; }
        const on = band.on; on.out.gain.setTargetAtTime(level * band.loud, now, 0.3);
        if (on.next < now) on.next = now + 0.1;
        while (on.next < now + 0.35) { band.bar(ctx, on.out, on.bar++, on.next); on.next += band.long; }
    } catch (e) {}
}
function playAdarBand(level) { playWheelBand('adar', level); }
function playElulBand(level) { playWheelBand('elul', level); }
function playSouccaBand(level) { playWheelBand('soucca', level); }
function playDaysBand(level) { playWheelBand('days', level); }
function playKislevBand(level) { playWheelBand('kislev', level); }
function playNissanBand(level) { if (level && !WHEEL_BANDS.nissan.on && !tunePiano('nissan')) return; playWheelBand('nissan', level); }
function playSimhaBand(level) { playWheelBand('simha', level); }
function playHatikvaBand(level) { playWheelBand('hatikva', level); }
function playIyarBand(level) { playWheelBand('iyar', level); }
// Un canon à confettis : un « pop » rond, puis un petit souffle de papier.
function playConfettiSound(volume) {
    const ctx = getAudioCtx(); if (!ctx || !(volume > 0.01)) return;
    const now = ctx.currentTime + 0.01; playNote(ctx, 420, now, 0.13, { type: 'sine', glideTo: 90, volume: 0.32 * volume, attack: 0.003 }); playNoiseBurst(ctx, now, 0.5, { type: 'highpass', from: 2500, volume: 0.14 * volume });
}

// Une grenouille : deux petits coassements qui râpent.
function playFrogSound(volume) {
    const ctx = getAudioCtx(); if (!ctx) return;
    const now = ctx.currentTime + 0.01, v = Math.min(1, volume === undefined ? 1 : volume), low = 150 + 90 * Math.random();
    [0, 0.19].forEach(s => { for (let k = 0; k < 6; k++) playNote(ctx, low * (1 + 0.05 * k), now + s + k * 0.02, 0.022, { type: 'sawtooth', volume: 0.1 * v, attack: 0.002 }); });
}

let chompToggle = false;

// `kind` : 'shoot' (tir du vaisseau), 'explosion' (une carte touchée), 'chomp' (un pas de Pac-Man, en « ouaka-ouaka »), 'flap' (un battement
// d'ailes), 'move' (un décalage de pièce), 'drop' (une chute), 'count' / 'go' (le compte à rebours). Sans effet quand le son est coupé.
function playArcadeSfx(kind) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (kind === 'shoot') {
        playNote(ctx, 1150, now, 0.14, { type: 'square', glideTo: 240, volume: 0.05, attack: 0.002 });
        playNote(ctx, 2300, now, 0.06, { type: 'sine', glideTo: 600, volume: 0.04, attack: 0.002 });
    } else if (kind === 'explosion') {
        // Un craquement aigu (l'impact), une longue gerbe de bruit qui s'éteint, un grondement grave et un second souffle différé.
        playNoiseBurst(ctx, now, 0.08, { type: 'highpass', from: 3000, volume: 0.16 });
        playNoiseBurst(ctx, now, 0.55, { type: 'lowpass', from: 2600, to: 90, volume: 0.32, q: 0.7 });
        playNote(ctx, 150, now, 0.45, { type: 'sine', glideTo: 32, volume: 0.28, attack: 0.003 });
        playNote(ctx, 90, now, 0.3, { type: 'sawtooth', glideTo: 30, volume: 0.07, attack: 0.003 });
        playNoiseBurst(ctx, now + 0.09, 0.3, { type: 'bandpass', from: 700, to: 200, volume: 0.1, q: 1 });
    } else if (kind === 'chomp') {
        chompToggle = !chompToggle;
        playNote(ctx, chompToggle ? 260 : 520, now, 0.085, { type: 'triangle', glideTo: chompToggle ? 520 : 260, volume: 0.1, attack: 0.004 });
    } else if (kind === 'flap') {
        playNote(ctx, 320, now, 0.09, { type: 'sine', glideTo: 640, volume: 0.07, attack: 0.004 });
        playNoiseBurst(ctx, now, 0.06, { type: 'highpass', from: 2500, volume: 0.03 });
    } else if (kind === 'count') {
        playNote(ctx, 440, now, 0.16, { type: 'square', volume: 0.05, attack: 0.004 });
    } else if (kind === 'go') {
        playNote(ctx, 880, now, 0.42, { type: 'square', volume: 0.06, attack: 0.004 });
    } else if (kind === 'move') {
        playNote(ctx, 190, now, 0.035, { type: 'square', volume: 0.025, attack: 0.002 });
    } else if (kind === 'drop') {
        playNote(ctx, 200, now, 0.12, { type: 'sine', glideTo: 60, volume: 0.1, attack: 0.003 });
        playNoiseBurst(ctx, now, 0.07, { type: 'lowpass', from: 900, volume: 0.05 });
    }
}

// Un sabot : un claquement sourd (une sinusoïde qui plonge) et un souffle de bruit filtré.
function playHoof(ctx, time, accent) {
    playNote(ctx, accent ? 170 : 210, time, 0.07, { type: 'sine', glideTo: 70, volume: accent ? 0.1 : 0.055, attack: 0.002 });
    playNoiseBurst(ctx, time, 0.05, { type: 'bandpass', from: 1100, q: 1.5, volume: accent ? 0.06 : 0.03 });
}

// La musique de la course : un galop (un coup fort, deux faibles, un silence à chaque temps) sous une fanfare en do majeur de huit mesures qui
// tourne en boucle. [temps de départ, hauteur en Hz, durée en temps] ; la basse joue les temps 1 et 3 de chaque mesure.
const RACE_MELODY = (() => {
    const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    return [
        [0, N.G4, 0.5], [0.5, N.C5, 0.5], [1, N.E5, 1], [2, N.G4, 0.5], [2.5, N.C5, 0.5], [3, N.E5, 1],
        [4, N.G5, 1.5], [5.5, N.E5, 0.5], [6, N.C5, 1], [7, N.G4, 1],
        [8, N.A4, 0.5], [8.5, N.C5, 0.5], [9, N.F5, 1], [10, N.A4, 0.5], [10.5, N.C5, 0.5], [11, N.F5, 1],
        [12, N.E5, 1], [13, N.D5, 1], [14, N.C5, 2],
        [16, N.G4, 0.5], [16.5, N.C5, 0.5], [17, N.E5, 1], [18, N.G5, 1], [19, N.E5, 1],
        [20, N.D5, 1], [21, N.E5, 1], [22, N.G5, 2],
        [24, N.F5, 0.5], [24.5, N.E5, 0.5], [25, N.D5, 1], [26, N.C5, 0.5], [26.5, N.D5, 0.5], [27, N.E5, 1],
        [28, N.G4, 1], [29, N.B4, 1], [30, N.C5, 2]
    ];
})();
const RACE_BASS = [130.81, 130.81, 174.61, 130.81, 130.81, 196, 174.61, 130.81];
const RACE_BEATS = 32;
let raceMusicTimer = 0;
let raceMusicBeat = 0;
let raceMusicNext = 0;
let raceMusicBeatLength = 0.42;

function raceMusicSchedule() {
    const ctx = getAudioCtx();
    if (!ctx) { stopRaceMusic(); return; }
    while (raceMusicNext < ctx.currentTime + 0.35) {
        const t0 = raceMusicNext;
        const beat = raceMusicBeat;
        const len = raceMusicBeatLength;
        // le galop : un coup fort, deux faibles, puis une respiration
        playHoof(ctx, t0, true);
        playHoof(ctx, t0 + len * 0.28, false);
        playHoof(ctx, t0 + len * 0.5, false);
        if (beat % 2 === 0) playNote(ctx, RACE_BASS[Math.floor(beat / 4)], t0, len * 1.6, { type: 'triangle', volume: 0.07, attack: 0.01 });
        RACE_MELODY.forEach(n => {
            if (n[0] >= beat && n[0] < beat + 1) {
                const at = t0 + (n[0] - beat) * len;
                playNote(ctx, n[1], at, n[2] * len * 0.95, { type: 'sawtooth', volume: 0.03, attack: 0.02 });
                playNote(ctx, n[1] * 2, at, n[2] * len * 0.8, { type: 'sine', volume: 0.025, attack: 0.02 });
            }
        });
        raceMusicNext += len;
        raceMusicBeat = (beat + 1) % RACE_BEATS;
    }
}

function startRaceMusic(tempo = 1) {
    if (raceMusicTimer) return true;
    const ctx = getAudioCtx();
    if (!ctx) return false;
    raceMusicBeatLength = 0.42 / tempo;
    raceMusicBeat = 0;
    raceMusicNext = ctx.currentTime + 0.1;
    raceMusicSchedule();
    raceMusicTimer = setInterval(raceMusicSchedule, 120);
    return true;
}

function stopRaceMusic() {
    clearInterval(raceMusicTimer);
    raceMusicTimer = 0;
}

// --- CONFETTIS (célébration : fin de partie gagnée, badge, changement de grade) ---
// Canvas plein écran créé à la volée (voir #confetti-canvas dans style.css) : aucune
// dépendance externe, pas d'élément à prévoir dans le HTML.
let confettiCanvas = null;
let confettiCtx = null;
let confettiAnimId = null;
let confettiParticles = [];

function getConfettiCanvas() {
    if (confettiCanvas && document.body.contains(confettiCanvas)) return confettiCanvas;
    confettiCanvas = document.getElementById('confetti-canvas');
    if (!confettiCanvas) {
        confettiCanvas = document.createElement('canvas');
        confettiCanvas.id = 'confetti-canvas';
        document.body.appendChild(confettiCanvas);
    }
    confettiCtx = confettiCanvas.getContext('2d');
    return confettiCanvas;
}

function triggerConfetti(duration = 2500) {
    try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion : reduce)').matches) return;

        const canvas = getConfettiCanvas();
        const ctx = confettiCtx;
        if (!ctx) return;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        const colors = ['#f7931e', '#27ae60', '#3498db', '#e74c3c', '#9b59b6', '#f1c40f'];
        const count = 140;
        for (let i = 0; i < count; i++) {
            confettiParticles.push({
                x: Math.random() * canvas.width,
                y: -20 * dpr - Math.random() * canvas.height * 0.3,
                w: (6 + Math.random() * 6) * dpr,
                h: (8 + Math.random() * 10) * dpr,
                color: colors[Math.floor(Math.random() * colors.length)],
                vy: (2 + Math.random() * 3) * dpr,
                vx: (Math.random() - 0.5) * 2.5 * dpr,
                rotation: Math.random() * Math.PI * 2,
                vr: (Math.random() - 0.5) * 0.3,
                sway: Math.random() * Math.PI * 2
            });
        }

        const startTime = Date.now();

        function frame() {
            const elapsed = Date.now() - startTime;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            confettiParticles.forEach(p => {
                p.sway += 0.05;
                p.x += p.vx + Math.sin(p.sway) * 0.6 * dpr;
                p.y += p.vy;
                p.rotation += p.vr;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });
            confettiParticles = confettiParticles.filter(p => p.y < canvas.height + 40 * dpr);

            if (elapsed < duration || confettiParticles.length > 0) {
                confettiAnimId = requestAnimationFrame(frame);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                confettiAnimId = null;
            }
        }

        if (!confettiAnimId) confettiAnimId = requestAnimationFrame(frame);
    } catch (e) {}
}
