// Calcule le mouvement des fils pour le guide 3D « Le premier double nœud » (outil Tsitsit, onglet « Nouer ») et l'écrit dans js/tsitsitKnotData.js.
//   node scripts/build_tsitsit_knot.js            (quelques secondes ; le résultat est toujours le même)
//
// Les quatre fils passés dans le trou forment une seule « corde » pliée en deux : la moitié A sort au-dessus du tissu, la moitié B en dessous. Des mains (HANDS) guident
// quelques points ; tout le reste suit : longueur constante, courbure limitée, et surtout une épaisseur que rien ne traverse. L'ordre des croisements vient donc
// du geste lui-même, comme avec de vrais fils. L'application ne fait que rejouer les positions enregistrées.
//
// Le nœud : A passe sur B puis dessous et ressort par la boucle (un demi-nœud) ; puis une seconde fois, dans l'autre sens, A encore au-dessus : un nœud plat.
// À RELIRE PAR UN RAV : le Choulhan Aroukh (Ora'h 'Haïm 11:14) demande de nouer deux fois, sans dire si le second demi-nœud est dans le sens inverse du premier.
//
// Repère, en centimètres : x vers la droite, y vers le haut (table à 0), z vers la personne ; le bord du tissu est à z = 0 et le trou à z = -HOLE.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('../js/tsitsitKnotCore.js');
const { STEP, NB, NA, HOLE } = K;
const N = NB + NA + 1, O = NB;            // le nœud O est au milieu du trou ; B va vers 0, A vers N - 1
const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], len: a => Math.hypot(a[0], a[1], a[2]), mix: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
};
const arc = i => Math.abs(i - O) * STEP;
const idx = (rope, s) => (rope === 'A' ? O + Math.round(s / STEP) : O - Math.round(s / STEP));
const radius = Array.from({ length: N }, (_, i) => K.bundleRadius(arc(i)));
const FIXED = K.FIXED;                    // la partie qui passe dans le tissu ne bouge pas
const fixed = i => arc(i) <= FIXED + 1e-6;

// --- Le départ : A à gauche, B à droite ------------------------------------------------------------------------------------------------------
let P = [];
for (let i = 0; i < N; i++) {
    const s = arc(i), a = i >= O;
    if (fixed(i)) P.push(K.basePoint(a ? s : -s));
    else {
        const e = K.basePoint(a ? FIXED : -FIXED), d = s - FIXED, side = a ? -1 : 1, t = Math.min(1, d / 5);
        P.push([e[0] + side * (0.32 * d * (0.4 + 0.6 * t)), Math.max(e[1] + (0.42 - e[1]) * Math.min(1, d / 1.2), radius[i]), e[2] + d * 0.93]);
    }
}

function segment(p1, q1, p2, q2) {        // les deux points les plus proches de deux segments
    const d1 = V.sub(q1, p1), d2 = V.sub(q2, p2), r = V.sub(p1, p2), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cl = v => Math.max(0, Math.min(1, v));
    const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b;
    let s = den > 1e-9 ? cl((b * f - c * e) / den) : 0, t = (b * s + f) / e;
    if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); }
    return [s, t];
}
const SKIP = Math.ceil(1.5 / STEP), W = Array.from({ length: N }, (_, i) => (fixed(i) ? 0 : 1));

function relax(hands, opt) {
    const held = new Map(hands.map(h => [h.i, h.p]));
    const w = i => (W[i] === 0 || held.has(i) ? 0 : 1);
    held.forEach((p, i) => { P[i] = p.slice(); });
    const before = P.map(p => p.slice());
    for (let i = 0; i < N; i++) if (w(i)) P[i][1] -= opt.gravity;
    // Les paires proches, cherchées une fois par pas.
    const near = [];
    for (let i = 0; i < N - 1; i++) for (let j = i + SKIP; j < N - 1; j++) {
        if (W[i] + W[i + 1] + W[j] + W[j + 1] === 0) continue;
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]);
        if (d < 1.5 + 2 * STEP) near.push([i, j]);
    }
    for (let k = 0; k < opt.iterations; k++) {
        // Un peu de raideur : les fils font de belles courbes.
        for (let i = 1; i < N - 1; i++) if (w(i)) { const m = V.mul(V.add(P[i - 1], P[i + 1]), 0.5); P[i] = V.mix(P[i], m, opt.stiff); }
        const link = (i, j, min, max) => {
            const wi = w(i), wj = w(j); if (wi + wj === 0) return;
            const d = V.sub(P[j], P[i]), l = V.len(d) || 1e-6, goal = l < min ? min : l > max ? max : l;
            if (goal === l) return;
            const c = V.mul(d, (l - goal) / l / (wi + wj));
            if (wi) P[i] = V.add(P[i], c); if (wj) P[j] = V.sub(P[j], c);
        };
        for (let i = 0; i < N - 1; i++) link(i, i + 1, STEP, STEP);
        for (let i = N - 2; i >= 0; i--) link(i, i + 1, STEP, STEP);
        const chord = n => 2 * opt.bend * Math.sin(Math.min(Math.PI / 2, n * STEP / 2 / opt.bend));
        for (let n = 2; n * STEP < 2.2 * opt.bend + STEP; n++) for (let i = 0; i < N - n; i++) link(i, i + n, chord(n), 1e9);
        near.forEach(([i, j]) => {
            const [s, t] = segment(P[i], P[i + 1], P[j], P[j + 1]);
            const a = V.mix(P[i], P[i + 1], s), b = V.mix(P[j], P[j + 1], t), d = V.sub(b, a), l = V.len(d) || 1e-6;
            const min = radius[i] * (1 - s) + radius[i + 1] * s + radius[j] * (1 - t) + radius[j + 1] * t + K.GAP;
            if (l >= min) return;
            const ws = [[i, 1 - s, -1], [i + 1, s, -1], [j, 1 - t, 1], [j + 1, t, 1]];
            const sum = ws.reduce((v, q) => v + w(q[0]) * q[1] * q[1], 0); if (sum < 1e-9) return;
            const g = V.mul(d, (min - l) / l / sum);
            ws.forEach(q => { if (w(q[0])) P[q[0]] = V.add(P[q[0]], V.mul(g, q[1] * q[2])); });
        });
        // La table, puis le tissu.
        for (let i = 0; i < N; i++) if (w(i)) {
            const r = radius[i];
            if (P[i][1] < r) P[i][1] = r;
            const top = K.CLOTH_TOP + r + K.clothLift(P[i][0], Math.min(0, P[i][2]));
            if (P[i][2] < r + 0.05 && P[i][1] < top) { const out = r + 0.05 - P[i][2], up = top - P[i][1]; if (out < up) P[i][2] += out * 0.5; else P[i][1] += up * 0.5; }
        }
    }
    let move = 0;
    for (let i = 0; i < N; i++) { const d = V.sub(P[i], before[i]), l = V.len(d); if (l > opt.cap && !held.has(i)) P[i] = V.add(before[i], V.mul(d, opt.cap / l)); move = Math.max(move, l); }
    return move;
}

// --- Le geste ------------------------------------------------------------------------------------------------------------------------------
// Chaque temps : combien d'images, et pour chaque main le point tenu (moitié, distance depuis le trou) et son chemin. Un chemin commence là où le point se trouve.
const h = (rope, s, ...path) => ({ rope, s, path });                       // une main qui guide
const after = (rope, d, ...path) => ({ rope, after: d, path });             // la même, à une distance comptée depuis la sortie du nœud
const pull = (rope, s, to) => ({ rope, s, pull: to });                       // une main qui tire
const SCRIPT = [
    // Croiser : A se lève, B glisse dessous, A se pose de l'autre côté.
    { frames: 18, end: true, stiff: 0.12, iterations: 50, bend: 1.4, hands: [
      h('A', 7, [-1.95, 1.2, 2], [-2.1, 0.9, 2]), h('A', 11.5, [-2.3, 2.6, 6], [-0.4, 3, 5.8], [1.1, 1.3, 5]), h('A', 27, [-4, 3.4, 19.5], [1, 3.4, 20], [4.2, 0.6, 19]),
      h('B', 7, [2.1, 0.5, 2]), h('B', 11.5, [0.4, 0.4, 5.6], [-1.1, 0.4, 5]), h('B', 23, [1, 0.4, 17], [-3.6, 0.4, 16])] },
    // A passe sous B et entre dans la boucle…
    { frames: 30, hands: [
      h('A', 7, [-2.1, 0.9, 2]), h('B', 7, [1.9, 1.4, 1.8]), h('B', 12, [-1.4, 0.4, 5.3]),
      h('A', 23.5, [6.5, 0.8, 9], [6, 0.6, 5], [4.4, 0.45, 2.8], [2.2, 0.42, 2.1], [0.4, 0.9, 2.2], [-0.4, 2.6, 2.6]) ] },
    // … puis ressort par le dessus, et on tire tout le brin.
    { frames: 30, end: true, hands: [
      h('A', 7, [-2.1, 0.9, 2]), h('B', 7, [1.9, 1.2, 1.8]), h('B', 12, [-1.5, 0.4, 5.3]),
      h('A', 23.5, [-0.4, 5, 3], [1.5, 7.5, 4], [6, 6, 6], [11, 1.5, 8]) ] },
    // Serrer contre le bord.
    { frames: 31, end: true, sub: 12, iterations: 60, stiff: 0.01, stretch: 1.08, bend: [1, 0.42], hands: [ pull('A', 27, [21, 1, 1.5]), pull('B', 22, [-17, 1, 1.5]) ] },
    // Le second demi-nœud, dans l'autre sens : A est maintenant à droite, et repasse au-dessus.
    { frames: 30, end: true, stiff: 0.12, iterations: 70, bend: 1.4, measure: true, hold: true, hands: [
      after('A', 2.25, [2.5, 1.4, 2.2], [2.4, 0.9, 2.5]), after('A', 6.75, [5.6, 1.8, 4.6], [3, 3, 7], [-1, 1.3, 5.5]), h('A', 27, [14.5, 2, 9], [9.2, 3, 14.6], [1.5, 3.4, 16.2], [-4.4, 0.6, 14.6]),
      after('B', 2.25, [-2.6, 0.5, 2.9]), after('B', 6.75, [-5.4, 0.4, 5], [-2, 0.4, 7.4], [1, 0.4, 5.6]), h('B', 23, [-12, 0.4, 9], [-6, 0.4, 14], [0.5, 0.4, 15], [3.6, 0.4, 13.8])] },
    // Sous B, dans la nouvelle boucle…
    { frames: 24, hold: true, hands: [
      after('A', 2.25, [2.4, 0.9, 2.5]), after('B', 2.25, [-2.5, 1.5, 2.8]), after('B', 7.25, [1.35, 0.4, 5.95]),
      h('A', 23.5, [-6, 0.6, 7.5], [-4.8, 0.45, 4.4], [-2.4, 0.42, 3.9], [-0.5, 0.9, 3.3], [0.4, 2.6, 3.6]) ] },
    // … et vers le haut.
    { frames: 24, end: true, hold: true, hands: [
      after('A', 2.25, [2.4, 0.9, 2.5]), after('B', 2.25, [-2.5, 1.3, 2.8]), after('B', 7.25, [1.4, 0.4, 5.95]),
      h('A', 23.5, [0.2, 5, 4], [-2, 5.5, 5], [-5, 3.5, 6], [-7.5, 1.5, 7]) ] },
    // Serrer.
    { frames: 28, end: true, hold: true, sub: 12, iterations: 60, stiff: 0.01, stretch: 1.08, bend: [1, 0.42], hands: [ pull('A', 27, [-21, 1, 2.5]), pull('B', 22, [17, 1, 2.5]) ] },
    // Reposer les brins devant soi.
    { frames: 24, end: true, measure: true, hold: true, bend: 0.8, hands: [ h('A', 22.5, [-5.6, 1.5, 5], [-3.6, 1, 7.4], [-1.3, 0.5, 8.2]), h('A', 27.75, [-9, 1, 8.5], [-5, 0.8, 12], [-1.5, 0.3, 13.3]), h('B', 23.5, [11, 1, 8], [6, 0.8, 14], [1.4, 0.5, 15.3]) ] },
];
function along(points, t) {               // une courbe douce par les points, à vitesse égale
    if (points.length === 1) return points[0];
    const fine = [];
    for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < 12; k++) fine.push(K.spline(points, i + k / 12));
    fine.push(points[points.length - 1]);
    const cum = [0]; for (let i = 1; i < fine.length; i++) cum.push(cum[i - 1] + V.len(V.sub(fine[i], fine[i - 1])));
    const at = t * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < at) i++;
    return V.mix(fine[i - 1], fine[i], cum[i] > cum[i - 1] ? (at - cum[i - 1]) / (cum[i] - cum[i - 1]) : 1);
}
const frames = [P.map(p => p.slice())], marks = [0];
// Où chaque moitié quitte le nœud déjà fait : le dernier point qui touche l'autre moitié (distance depuis le trou).
function exits() {
    const last = [0, 0];
    for (let i = O + 1; i < N - 1; i++) for (let j = 0; j < O; j++) {
        if (fixed(i) && fixed(j)) continue;
        if (K.gap(P[i], P[i + 1], P[j], P[j + 1]) < radius[i] + radius[j] + K.GAP + 0.06) { last[0] = Math.max(last[0], arc(i)); last[1] = Math.max(last[1], arc(j)); }
    }
    return last;
}
let knot = [0, 0];
const ease = t => t * t * (3 - 2 * t);
for (let k = 0; k < 300; k++) relax([], { gravity: 0.01, iterations: 20, stiff: 0.02, cap: 0.05, bend: 1.1 });
frames[0] = P.map(p => p.slice());
// KNOT_CACHE=<dossier> garde chaque temps calculé : en retouchant un geste, seuls les temps suivants sont refaits.
const CACHE = process.env.KNOT_CACHE, hash = require('crypto').createHash('sha1').update(relax.toString() + segment.toString() + fs.readFileSync(require.resolve('../js/tsitsitKnotCore.js')));
SCRIPT.forEach(beat => {
    const saved = CACHE && path.join(CACHE, hash.update(JSON.stringify(beat)).copy().digest('hex') + '.json');
    if (saved && fs.existsSync(saved)) { const old = JSON.parse(fs.readFileSync(saved, 'utf8')), list = old.list; knot = old.knot; frames.push(...list); P = list[list.length - 1].map(p => p.slice()); if (beat.end) marks.push(frames.length - 1); return; }
    const from = frames.length;
    // `measure` : on relève où finit le nœud ; `hold` : on le tient en place ; `after` : un point compté depuis la sortie du nœud.
    if (beat.measure) { knot = exits(); }
    for (let i = 0; i < N; i++) W[i] = fixed(i) || (beat.hold && arc(i) <= knot[i >= O ? 0 : 1]) ? 0 : 1;
    const hands = beat.hands.map(h => { const i = idx(h.rope, h.after ? knot[h.rope === 'A' ? 0 : 1] + h.after : h.s); return { i, points: [P[i].slice()].concat(h.path || []), pull: h.pull }; });
    const length = Math.max(0.5, ...hands.map(h => h.points.reduce((s, p, i) => s + (i ? V.len(V.sub(p, h.points[i - 1])) : 0), 0)));
    const SUB = Math.max(beat.sub || 6, Math.ceil(length * 1.6 / 0.045 / beat.frames));
    for (let f = 1; f <= beat.frames; f++) {
        for (let k = 1; k <= SUB; k++) {
            const t = ease((f - 1 + k / SUB) / beat.frames);
            // Une main qui tire (`pull`) avance tant que le fil suit, et s'arrête quand le nœud le retient ; une main qui guide impose sa place.
            // Les quatre dernières images, la main lâche : le fil trop tendu se détend.
            hands.filter(h => h.pull).forEach(h => {
                h.at = h.at || P[h.i].slice();
                const q = h.i > O ? h.i - 1 : h.i + 1, d = V.sub(h.pull, h.at), l = V.len(d);
                if (V.len(V.sub(P[h.i], P[q])) < STEP * (beat.stretch || 1.03)) h.at = V.add(h.at, V.mul(d, Math.min(1, 0.06 / (l || 1))));
            });
            relax(hands.filter(h => !h.pull || f <= beat.frames - 4).map(h => ({ i: h.i, p: h.pull ? h.at : along(h.points, t) })), { gravity: beat.gravity === undefined ? 0.012 : beat.gravity, iterations: beat.iterations || 24, stiff: beat.stiff || 0.03, cap: 0.12, bend: beat.bend === undefined ? 1.1 : Array.isArray(beat.bend) ? beat.bend[0] + (beat.bend[1] - beat.bend[0]) * t : beat.bend });
        }
        frames.push(P.map(p => p.slice()));
    }
    if (saved) fs.writeFileSync(saved, JSON.stringify({ knot, list: frames.slice(from) }));
    if (beat.end) marks.push(frames.length - 1);
});

module.exports = { frames, marks };
if (require.main === module) {
    const out = K.encode(frames);
    const js = '// Fichier calculé par scripts/build_tsitsit_knot.js : ne pas modifier à la main. Les positions des fils, image par image (voir js/tsitsitKnotCore.js, decode).\n' +
        '(function (root, data) { if (typeof module === \'object\' && module.exports) module.exports = data; else root.TsitsitKnotData = data; }(typeof self !== \'undefined\' ? self : this, ' +
        JSON.stringify({ frames: frames.length, marks, first: out.first, moves: out.moves }) + '));\n';
    fs.writeFileSync(path.join(__dirname, '..', 'js', 'tsitsitKnotData.js'), js);
    const c = K.clearance(frames);
    console.log(frames.length + ' images, étapes ' + marks.join(', ') + ' ; ' + Math.round(js.length / 1024) + ' Ko ; écart le plus petit entre deux faisceaux : ' + c.min.toFixed(3) + ' cm (image ' + c.frame + ')');
}
