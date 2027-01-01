// « Ma Nichtana » au piano, pour le mois de Nissan de « La roue de l'année » (assets/sounds/nichtana.m4a).
//
//   node scripts/build_ma_nichtana.js <dossier des notes, en .wav 44,1 kHz 16 bits stéréo> <sortie.wav>
//   afconvert -f m4af -d aac -b 96000 <sortie.wav> assets/sounds/nichtana.m4a
//
// Les notes : Salamander Grand Piano V3, un Yamaha C5 enregistré par Alexander Holm (licence CC BY 3.0 : l'auteur est cité dans Réglages, À propos).
// github.com/sfzinstruments/SalamanderGrandPiano, dossier Samples : une note toutes les trois touches, de D#2 à A5, aux forces 4, 7 et 10.
//
// L'air : Ephraïm Abileah (1881-1953), tiré de son oratorio « 'Hag ha'Hérout » (1936), dans le domaine public en France et en Israël depuis 2024.
// Trois partitions identiques pour le début (tavisraeli.co.il, jewisheetmusic.com et le recueil de Paul Hardy, pghardy.net) ; la fin, « halaïla hazé, koulo matsa »,
// est celle de ce recueil et de l'enregistrement au piano de jewisheetmusic.com, qui concordent. L'accompagnement est à nous.
const fs = require('node:fs'), path = require('node:path');

// Une mesure : [[note, durée], …], en demi-tons au-dessus du ré et en croches (huit par mesure ; null : un silence), puis ses deux accords.
const SONG = (() => {
    const m = (tune, a, b) => [tune, a, b || a];
    // « Ma nichtana halaïla hazé… », puis « chébekhol halélot… » sur le même air ; `last` : la levée de la phrase qui suit.
    const ask = last => [m([[3, 2], [0, 1], [0, 1], [0, 2], [0, 2]], 'Dm'), m([[3, 2], [0, 1], [0, 1], [0, 2], [7, 2]], 'Dm'), m([[10, 2], [8, 2], [5, 2], [8, 2]], 'C'), m([[7, 6], [7, 2]], 'F'), m([[10, 2], [8, 2], [5, 2], [8, 2]], 'C'), m([[7, 6], ...last], 'F')];
    // « Halaïla hazé, halaïla hazé, koulo matsa ».
    const night = last => [m([[7, 2], [7, 1], [7, 1], [5, 2], [2, 2]], 'Dm', 'C'), m([[3, 2], [0, 1], [0, 1], [0, 2], [3, 2]], 'Dm'), m([[2, 2], [-5, 2], [-1, 2], [2, 2]], 'A'), m([[0, 4], ...last], 'Dm')];
    return [...ask([[0, 1], [0, 1]]), ...ask([[3, 2]]), ...night([[null, 2], [3, 2]]), ...night([[null, 4]])];
})();
const RATE = 44100, EIGHTH = 30 / 102, EDGE = 0.25, BREATH = 0.65;
// La main gauche, en numéros de touches : basse, quinte, octave, tierce.
const HAND = { Dm: [38, 45, 50, 53], C: [48, 55, 60, 55], F: [41, 48, 53, 57], A: [45, 52, 57, 52] };

// Une suite « au hasard » toujours la même : deux rendus donnent le même fichier.
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const roll = dice(4242), loose = size => (roll() + roll() + roll() - 1.5) * size;

// Ce que fait un pianiste : il respire à la fin des phrases, pousse vers la note haute, n'appuie pas deux fois pareil, et sa main gauche suit un peu le chant.
function perform() {
    const notes = [], pedals = []; let t = EDGE + BREATH;
    const late = { 3: 1.05, 5: 1.07, 9: 1.05, 11: 1.14, 15: 1.08, 18: 1.05, 19: 1.16 };
    for (let pass = 0; pass < 2; pass++) SONG.forEach((bar, n) => {
        // L'heure de chaque croche de la mesure.
        const at = []; for (let e = 0; e <= 8; e++) { at.push(t); const end = (late[n] || 1) + (pass && n === 19 ? 0.14 : 0); t += EIGHTH * (1 + (end - 1) * (e / 7) * 1.6) * ((n === 2 || n === 4 || n === 8 || n === 10) ? 0.985 : 1) * (1 + loose(0.008)); } t = at[8];
        const arch = [0, 0.5, 1.3, 0.5, 1, 0, 0, 0.5, 1.5, 0.6, 1.1, 0, 1, 0.3, 0.2, -0.8, 0.5, -0.1, -0.3, -1.3][n];
        let e = 0; bar[0].forEach(([q, l]) => {
            if (q !== null) {
                const beat = e === 0 ? 0.7 : e === 4 ? 0.35 : e % 2 ? -0.9 : 0, force = 7.4 + arch + beat + q * 0.07 + loose(0.45) + pass * 0.5, on = at[e] + loose(0.007), off = at[e + l] + 0.03;
                notes.push({ key: 62 + q + 12 * pass, on, off, force });
                if (pass) notes.push({ key: 62 + q, on: on + 0.006 + loose(0.005), off, force: force - 2.6 });
            }
            e += l;
        });
        [0, 1].forEach(half => {
            const hand = HAND[bar[1 + half]], s = half * 4, soft = 4.1 + arch * 0.35 + pass * 0.3, last = n === 19 && half === 1;
            pedals.push(at[s] + 0.05);
            if (last) return;
            // Au premier tour, la main gauche se pose sur les temps ; au second, elle roule en croches.
            const steps = n === 19 ? [[0, 0], [1, 1], [2, 2], [3, 3]] : pass ? [[0, 0], [1, 1], [2, 2], [3, 3]] : [[0, 0], [2, 1], [2, 2]];
            steps.forEach(([d, j]) => notes.push({ key: hand[j], on: at[s + d] + 0.012 + (d === 2 && !pass && j === 2 ? 0.014 : 0) + loose(0.008), off: at[s + d + 1], force: soft + (d ? -0.7 : 0.7) + loose(0.5) }));
        });
        if (n === 19) { pedals.pop(); t += pass ? 0 : 0.25; }
    });
    // La pédale tient les notes jusqu'au changement d'accord.
    notes.forEach(k => { const next = pedals.find(p => p > k.on + 0.09) || t; k.off = Math.max(k.off, next); });
    return { notes, end: t + 0.2 };
}

function readWav(file) {
    const b = fs.readFileSync(file); let o = 12; while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4) + (b.readUInt32LE(o + 4) & 1);
    const n = Math.min(b.readUInt32LE(o + 4), b.length - o - 8) >> 2, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = b.readInt16LE(o + 8 + i * 4) / 32768; R[i] = b.readInt16LE(o + 10 + i * 4) / 32768; }
    // Le marteau touche la corde : on coupe le silence qui précède.
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]) + Math.abs(R[i])); let start = 0; while (Math.abs(L[start]) + Math.abs(R[start]) < peak * 0.04) start++; start = Math.max(0, start - 130);
    let sum = 0; for (let i = start; i < start + RATE * 0.6; i++) sum += L[i] * L[i] + R[i] * R[i];
    return { L, R, n, start, level: 10 * Math.log10(sum / RATE / 1.2) };
}

function render(folder) {
    const names = ['D#2', 'F#2', 'A2', 'C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4', 'F#4', 'A4', 'C5', 'D#5', 'F#5', 'A5'], LAYERS = [4, 7, 10];
    const piano = names.map((name, i) => LAYERS.map(v => readWav(path.join(folder, name + 'v' + v + '.wav'))));
    const { notes, end } = perform(), loop = Math.round((end - EDGE) * RATE), dry = [new Float32Array(loop), new Float32Array(loop)];
    notes.forEach(k => {
        const i = Math.max(0, Math.min(14, Math.round((k.key - 39) / 3))), step = Math.pow(2, (k.key - 39 - 3 * i) / 12), f = Math.max(2.5, Math.min(11, k.force)), j = f < 5.5 ? 0 : f < 8.5 ? 1 : 2, s = piano[i][j];
        const a = f < 7 ? 0 : 1, want = piano[i][a].level + (piano[i][a + 1].level - piano[i][a].level) * (f - LAYERS[a]) / 3, gain = Math.pow(10, (want - s.level) / 20);
        const from = Math.round((k.on - EDGE) * RATE), held = Math.round((k.off - k.on) * RATE), fall = (k.key < 50 ? 0.16 : k.key < 64 ? 0.12 : 0.09) * RATE; let damp = 1; const down = Math.exp(-1 / fall);
        for (let x = 0; ; x++) {
            const p = s.start + x * step, q = Math.floor(p); if (q + 2 >= s.n || damp < 0.0004) break; const u = p - q; if (x > held) damp *= down; const g = gain * damp * Math.min(1, x / 40), at = (((from + x) % loop) + loop) % loop;
            [s.L, s.R].forEach((w, c) => { const a0 = w[q - 1] || 0, a1 = w[q], a2 = w[q + 1], a3 = w[q + 2]; dry[c][at] += g * (a1 + 0.5 * u * (a2 - a0 + u * (2 * a0 - 5 * a1 + 4 * a2 - a3 + u * (3 * (a1 - a2) + a3 - a0)))); });
        }
    });
    // L'écho d'une pièce : huit retours qui se mélangent et s'assourdissent en une seconde et demie. Deux tours : le second part de la fin du premier, la boucle n'a donc pas de couture.
    const LINES = [1687, 1999, 2371, 2777, 3163, 3593, 4057, 4519], lines = LINES.map(n => new Float32Array(n)), low = new Float32Array(8), wet = [new Float32Array(loop), new Float32Array(loop)], keep = LINES.map(n => Math.pow(10, -3 * n / RATE / 1.5)), pre = Math.round(0.018 * RATE);
    for (let turn = 0; turn < 2; turn++) for (let i = 0; i < loop; i++) {
        const src = (i - pre + loop) % loop, x = turn * loop + i, out = lines.map((d, j) => d[x % LINES[j]]); let sum = 0; out.forEach((v, j) => { low[j] += (v - low[j]) * 0.42; sum += low[j]; });
        let l = 0, r = 0; out.forEach((v, j) => { if (j % 2) r += j % 4 === 1 ? v : -v; else l += j % 4 ? -v : v; lines[j][x % LINES[j]] = (low[j] - sum / 4) * keep[j] + dry[j % 2][src] * 0.3; }); wet[0][i] = l; wet[1][i] = r;
    }
    const mix = wet.map((w, c) => w.map((v, i) => dry[c][i] + v * 0.3)); let peak = 0; mix.forEach(w => w.forEach(v => { peak = Math.max(peak, Math.abs(v)); }));
    // Un quart de seconde de plus de chaque côté de la boucle : l'encodage AAC abîme un peu les bords.
    const edge = Math.round(EDGE * RATE), total = loop + 2 * edge, b = Buffer.alloc(44 + total * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + total * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(total * 4, 40);
    for (let i = 0; i < total; i++) { const x = (i - edge + loop) % loop; [0, 1].forEach(c => b.writeInt16LE(Math.round(mix[c][x] / peak * 0.89 * 32767), 44 + i * 4 + c * 2)); }
    return { wav: b, loop: [EDGE, EDGE + loop / RATE], notes: notes.length };
}

if (require.main === module) { const r = render(process.argv[2]); fs.writeFileSync(process.argv[3], r.wav); console.log('boucle', r.loop, r.notes, 'notes'); }
module.exports = { SONG, HAND, perform };
