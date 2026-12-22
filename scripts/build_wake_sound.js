// Fabrique la sonnerie du réveil de Chabbat (prototype) : une ritournelle de quatre notes, sans droits d'auteur à gérer.
//   node scripts/build_wake_sound.js
// 29 s et en PCM : iOS remplace par le son du système tout son de notification de 30 s ou plus, et ne lit pas le MP3.
//  - iPhone : le son monte pendant les 10 premières secondes (iOS ne permet pas de régler le volume d'une notification) ;
//  - Android : volume constant, car le fichier tourne en boucle ; c'est WakeTestService qui fait la montée.
// Des harmoniques entre 2 et 4 kHz, où l'oreille est la plus sensible : le son porte plus, à volume de téléphone égal.
const fs = require('fs');
const path = require('path');

const RATE = 16000;
const SECONDS = 29;
const NOTES = [880, 1108.7, 1318.5, 1760];
const STEP = 0.25;           // une note tous les quarts de seconde
const CYCLE = 2;             // quatre notes, puis une seconde de résonance
const PARTIALS = [[1, 1], [2, 0.6], [3, 0.35], [4, 0.15]];

function build(rampSeconds) {
    const n = RATE * SECONDS;
    const out = Buffer.alloc(44 + n * 2);
    out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVEfmt ', 8);
    out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
    out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34);
    out.write('data', 36); out.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) {
        const time = i / RATE;
        const inCycle = time % CYCLE;
        let v = 0;
        NOTES.forEach((f, k) => {
            const age = inCycle - k * STEP;
            if (age < 0) return;
            const env = Math.min(1, age / 0.005) * Math.exp(-age * 3.5);
            PARTIALS.forEach(([h, a]) => { if (f * h < RATE / 2) v += a * env * Math.sin(2 * Math.PI * f * h * age); });
        });
        v = Math.tanh(v * 1.6) * 0.95;                                              // compression douce : plus fort sans saturer
        v *= Math.min(1, (CYCLE - inCycle) / 0.02);                                 // pas de clic en fin de cycle ni au bouclage
        if (rampSeconds) v *= 0.25 + 0.75 * Math.min(1, time / rampSeconds);
        out.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
    }
    return out;
}

const ROOT = path.join(__dirname, '..');
[['ios/App/App/reveil.wav', 10], ['android/app/src/debug/res/raw/reveil.wav', 0]].forEach(([file, ramp]) => {
    const dest = path.join(ROOT, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, build(ramp));
    console.log('✓ ' + file);
});
