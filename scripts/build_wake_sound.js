// Fabrique les sonneries du réveil de Chabbat, à partir des notes de js/wakeTunesCore.js.
//   node scripts/build_wake_sound.js
// PCM, 29 s au plus : iOS remplace par le son du système tout son de notification de 30 s ou plus, et ne lit pas le MP3.
//  - iPhone : l'air est joué autant de fois qu'il tient en entier, et le son monte pendant les 10 premières secondes (iOS ne permet pas de régler
//    le volume d'une notification) ;
//  - Android : un seul passage, à volume constant, car le fichier tourne en boucle ; c'est WakeAlarmService qui fait la montée.
// Un nouvel air : l'ajouter dans js/wakeTunesCore.js et ui/fr.json (wake.tune_…), lancer ce script, puis ajouter le .wav au projet Xcode (comme les autres).
const fs = require('fs');
const path = require('path');
const T = require('../js/wakeTunesCore.js');

const ROOT = path.join(__dirname, '..');

function wav(samples) {
    const n = samples.length;
    const out = Buffer.alloc(44 + n * 2);
    out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVEfmt ', 8);
    out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
    out.writeUInt32LE(T.RATE, 24); out.writeUInt32LE(T.RATE * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34);
    out.write('data', 36); out.writeUInt32LE(n * 2, 40);
    samples.forEach((v, i) => out.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
    return out;
}

function write(file, samples) {
    const dest = path.join(ROOT, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, wav(samples));
    console.log('✓ ' + file + ' (' + (samples.length / T.RATE).toFixed(1) + ' s)');
}

T.IDS.forEach(id => {
    const plain = id === 'reveil';
    const count = plain ? T.MAX_SECONDS / 2 : T.passes(id);
    write('ios/App/App/' + (plain ? '' : 'Sonneries/') + T.file(id) + '.wav', T.render(id, count, 10));
    write('android/app/src/main/res/raw/' + T.file(id) + '.wav', T.render(id, plain ? count : 1, 0));
});
