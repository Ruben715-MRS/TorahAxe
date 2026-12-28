// Calcule le mouvement du grand talit (js/talitCore.js) et l'écrit dans data/talit/etoffe.json. À relancer quand on change le trajet des mains : `node scripts/talit_etoffe.js`.
// Un tissu en petits carreaux : chaque fil garde sa longueur, les plis résistent un peu, l'étoffe pèse, frotte sur le corps et ne se traverse pas. Le corps et les bras sont ceux que l'on dessine.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../js/talitCore.js'), H = require('../js/tefilinHeadCore.js');
const { clamp, smooth } = C.tools, { NU, NV, CELL, COUNT, POINTS, HOLD, id } = C;
const OUT = path.join(__dirname, '../data/talit/etoffe.json');
const FPS = 60, SUB = 14, DT = 1 / FPS / SUB, END = C.STEPS[C.STEPS.length - 1].to, SKIN = 0.75, THICK = 1.7;

// --- Le corps : la distance à la peau, rangée dans une grille d'un centimètre ---
const LO = [-26, -112, -20], N = [53, 128, 41], W = N[0] * N[1];
const field = new Float32Array(W * N[2]);
const body = p => Math.min(H.head(p) - 0.25, p[1] < -8 ? Math.min(H.shirt(p), H.collar(p), C.legs(p)) : 99);
for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) field[x + N[0] * y + W * z] = body([LO[0] + x, LO[1] + y, LO[2] + z]);
const g = [0, 0, 0];
function dist(x, y, z) {      // la distance, et sa pente dans g
    x -= LO[0]; y -= LO[1]; z -= LO[2];
    if (x < 0 || y < 0 || z < 0 || x >= N[0] - 1.001 || y >= N[1] - 1.001 || z >= N[2] - 1.001) return 9;
    const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, o = i + N[0] * j + W * k, a = N[0];
    const c000 = field[o], c100 = field[o + 1], c010 = field[o + a], c110 = field[o + a + 1], c001 = field[o + W], c101 = field[o + W + 1], c011 = field[o + W + a], c111 = field[o + W + a + 1];
    const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u, x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u, y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
    g[0] = ((c100 - c000) * (1 - v) + (c110 - c010) * v) * (1 - w) + ((c101 - c001) * (1 - v) + (c111 - c011) * v) * w;
    g[1] = (x10 - x00) * (1 - w) + (x11 - x01) * w; g[2] = y1 - y0;
    return y0 + (y1 - y0) * w;
}

// --- Les points : position, position d'avant ; w, 1 : libre ---
const P = new Float64Array(POINTS * 3), Q = new Float64Array(POINTS * 3), links = [];
const link = (a, b, rest, soft) => links.push([a, b, rest, soft]);
for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const n = id(i, j), s = CELL * Math.SQRT2;
    if (i < NU) link(n, id(i + 1, j), CELL, 1);
    if (j < NV) link(n, id(i, j + 1), CELL, 1);
    if (i < NU && j < NV) { link(n, id(i + 1, j + 1), s, 0.12); link(id(i + 1, j), id(i, j + 1), s, 0.12); }
    if (i < NU - 1) link(n, id(i + 2, j), CELL * 2, 0.02);
    if (j < NV - 1) link(n, id(i, j + 2), CELL * 2, 0.02);
}
C.CORNERS.forEach(([i, j], c) => { let from = id(i, j); for (let k = 0; k < C.STRING; k++) { const n = COUNT + c * C.STRING + k; link(from, n, C.STRING_CELL, 1); if (k > 1) link(n - 2, n, C.STRING_CELL * 2, 0.05); from = n; } });
// En désordre fixe : aucune direction n'est corrigée avant les autres.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let k = links.length - 1; k > 0; k--) { const r = Math.floor(rnd() * (k + 1)), t = links[k]; links[k] = links[r]; links[r] = t; }
const LA = Int32Array.from(links, q => q[0]), LB = Int32Array.from(links, q => q[1]), LR = Float64Array.from(links, q => q[2]), LS = Float64Array.from(links, q => q[3]);

// --- Ce que tiennent les mains ---
// Une prise : { side, col, from, to, path?, bunch(t) → 0 (le bord du col seulement) à 1 (toute la hauteur en accordéon), axis(t) → le sens de l'accordéon }.
// `fling` : [début, fin] du lancer par-dessus l'épaule ; le bout libre, au-delà de la main, passe devant, au-dessus, puis derrière.
const OVER = 0.35, front = { R: [[0, -1, 0, 0.15]], L: [[0, 1, 0, 0.15]] };
const GRIPS = [
    { side: 'R', col: C.WIDE, from: -9, to: 8.3, bunch: () => 0, path: C.HANDS.R, axis: front.R },
    { side: 'L', col: NU - C.WIDE, from: -9, to: 8.3, bunch: () => 0, path: C.HANDS.L, axis: front.L },
    { side: 'R', col: HOLD, from: 7.4, to: 21.6, seek: 1.6, bunch: () => 1, fling: [13.0, 14.5],
        path: C.HANDS.R.filter(q => q[0] <= 13.3).concat([[13.8, 21, -8.5, 2], [14.2, 21.5, -11, -13], [14.8, 20, -19, -15.5]]),
        axis: [[10.6, -1, 0, 0.15], [11.6, -0.8, -0.7, 0], [12.6, 0.1, -1, 0], [13.3, 0.8, -0.6, 0], [13.9, 1, 0, 0.1]] },
    { side: 'L', col: NU - HOLD, from: 7.4, to: 20.6, seek: 1.6, bunch: () => 1, fling: [17.2, 18.8],
        path: C.HANDS.L.filter(q => q[0] <= 17.4).concat([[18.0, 25.5, -7, 3], [18.5, 25.5, -9.5, -12], [19.2, 23, -20, -16]]), axis: front.L },
    // On va les rechercher derrière l'épaule, la gauche d'abord.
    { side: 'L', col: NU - HOLD, from: 20.5, to: 99, seek: 0.5, bunch: t => 1 - smooth(24.8, 25.6, t), fling: [21.9, 20.7],
        path: [[20.5, 23, -20, -16], [21.1, 25.5, -9.5, -12], [21.5, 25.5, -7, 3]].concat(C.HANDS.L.filter(q => q[0] >= 22)), axis: front.L },
    { side: 'R', col: HOLD, from: 21.5, to: 99, seek: 0.5, bunch: t => 1 - smooth(24.8, 25.6, t), fling: [22.9, 21.7],
        path: [[21.5, 20, -19, -15.5], [22.1, 21.5, -10, -13], [22.5, 20, -8, 1]].concat(C.HANDS.R.filter(q => q[0] >= 23)),
        axis: [[22.5, 1, 0, 0.1], [23.1, 0.8, -0.6, 0], [24, 0.1, -1, 0], [24.5, -0.8, -0.7, 0], [25, -1, 0, 0.15]] }
];
const pull = [];      // [point, x, y, z, force]
function grips(t) {
    pull.length = 0;
    GRIPS.forEach(q => {
        if (t < q.from || t > q.to) return;
        const at = C.path(q.path, t), b = C.tools.unit(C.path(q.axis, t)), s = q.side === 'R' ? -1 : 1, all = q.bunch(t), start = q.seek ? smooth(q.from, q.from + q.seek, t) : 1;
        const flow = Math.abs(b[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], a = C.tools.unit(C.tools.cross(flow, b));
        for (let j = 0; j <= NV; j++) {
            const f = all * start; if (j > 2 && f <= 0) break;
            const w = j / NV - 0.5, m = j % 4, z = (m === 3 ? 1 : m) - 1, n = id(q.col, j);
            const bunched = k => at[k] + b[k] * w * 9 + a[k] * z * 2.2 * (1 - 0.35 * Math.abs(w)), single = k => at[k] + (k === 1 ? 0.6 - j * CELL * 0.9 : 0);
            const top = j <= 2, pos = [0, 1, 2].map(k => (top ? single(k) + (bunched(k) - single(k)) * all : bunched(k)));
            pull.push([n, pos[0], pos[1], pos[2], top ? start : f * f, s]);
        }
    });
    GRIPS.forEach(q => {
        if (!q.fling || t < q.from || t > q.to) return;
        const [t0, t1] = q.fling, back = t1 < t0, lo = Math.min(t0, t1), hi = Math.max(t0, t1);
        const force = back ? smooth(lo - 0.1, lo + 0.2, t) * (1 - smooth(hi, hi + 0.4, t)) : smooth(lo, lo + 0.3, t) * (1 - smooth(hi, hi + 0.4, t));
        if (force <= 0) return;
        const at = C.path(q.path, t), s = q.side === 'R' ? 1 : -1, len = Math.min(q.col, NU - q.col);
        for (let j = 0; j <= NV; j++) {
            const w = j / NV - 0.5, z = (j % 4 === 3 ? 1 : j % 4) - 1; let y = at[1] + z * 1.6, d = at[2] + z * 1.6;
            for (let m = 1; m <= len; m++) {
                const lag = m / len * OVER, k = back ? 1 - smooth(lo, hi - OVER, t - (OVER - lag)) : smooth(lo, hi - OVER, t - lag), a = 352 * k * Math.PI / 180;
                y -= Math.cos(a) * CELL; d += Math.sin(a) * CELL;
                pull.push([id(q.col - s * m, j), at[0] + 1.5 * k + w * (9 + 0.7 * m), y, d, 0.3 * force]);
            }
        }
    });
    // Le lancer par-dessus la tête : l'étoffe se lève devant, passe au-dessus et retombe derrière, le bas en retard sur le haut.
    const force = smooth(3.7, 4.1, t) * (1 - smooth(5.1, 5.6, t)), W0 = C.WIDE;
    if (force > 0) for (let i = W0; i <= NU - W0; i++) {
        const u = (i - W0) / (NU - 2 * W0), r = C.hand('R', t), l = C.hand('L', t), x = r[0] + (l[0] - r[0]) * u;
        let y = r[1] + 0.6 + (l[1] - r[1]) * u - 4 * Math.sin(Math.PI * u) * (1 - smooth(4.4, 5.2, t)), z = r[2] + (l[2] - r[2]) * u;
        for (let j = 0; j <= NV; j++) {
            if (j) { const a = 285 * smooth(3.85, 4.75, t - j / NV * 0.6) * Math.PI / 180; y -= Math.cos(a) * CELL; z += Math.sin(a) * CELL; }
            pull.push([id(i, j), x, y, z, 0.35 * force]);
        }
    }
    // À la fin, on l'ouvre dans le dos : tout le bas de l'étoffe retombe derrière, sur toute la largeur.
    const open = smooth(25.1, 26, t) * (1 - smooth(26.9, 27.5, t));
    if (open > 0) for (let i = 0; i <= NU; i++) {
        const u = clamp((i - HOLD) / (NU - 2 * HOLD), 0, 1), r = C.hand('R', t), l = C.hand('L', t), c = Math.abs(2 * u - 1), beyond = Math.max(0, HOLD - Math.min(i, NU - i)), sg = i < NU / 2 ? -1 : 1;
        const x = r[0] + (l[0] - r[0]) * u + sg * beyond * CELL * 0.5; let y = 8.5 + (r[1] - 8.5) * Math.pow(c, 0.8) - beyond * CELL * 0.8, z = 9 + (r[2] - 9) * smooth(0, 0.4, c);
        const flat = 24 * (1 - smooth(0.12, 0.42, c)) + 13 * smooth(0.12, 0.42, c) + (r[2] - 2) * c;
        if (u > 0 && u < 1) pull.push([id(i, 0), x, y, z, 0.2 * open]);
        for (let j = 1; j <= NV; j++) { const a = (270 + 90 * smooth(flat - 5, flat + 5, j * CELL)) * Math.PI / 180; y -= Math.cos(a) * CELL; z += Math.sin(a) * CELL; pull.push([id(i, j), x, y, z, 0.12 * open]); }
    }
    // Puis les deux pans de devant pendent sous les mains, sans s'accrocher aux poignets.
    const hang = smooth(27.2, 28, t) * (1 - smooth(29.4, 30.2, t));
    if (hang > 0) ['R', 'L'].forEach(side => {
        const h = C.hand(side, t), s = side === 'R' ? -1 : 1;
        for (let m = 1; m <= HOLD; m++) for (let j = 0; j <= 14; j++) pull.push([id(side === 'R' ? HOLD - m : NU - HOLD + m, j), h[0] + s * j * CELL * 0.75, h[1] - m * CELL, h[2] + 3.5 - j * 0.35, 0.1 * hang]);
    });
    // Le bord du col encadre le visage tant que la tête est enveloppée : le haut du front, les tempes, puis la joue.
    const top = smooth(5.9, 6.8, t), sides = smooth(7.4, 8.8, t) * (1 - smooth(24.3, 25.2, t) * (1 - smooth(27.6, 29, t)));
    if (top > 0) RIM.forEach((p, k) => { const o = k - RIM_N, f = Math.abs(o) <= 3 ? top : sides; if (f > 0) pull.push([id(NU / 2 + o, 0), p[0], p[1], p[2], 0.3 * f]); });
}
// Le tour du visage, tous les 2,6 cm, d'une joue à l'autre.
const RIM_N = 8, RIM = (() => {
    const line = [], half = [];
    for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI / 2, d = C.tools.unit([Math.sin(a), 0.86 * Math.cos(a), 0.51 * Math.cos(a) + 0.1 * Math.sin(a)]), p = H.cast(H.worn, [0, 1.3, -0.7], d); line.push(C.tools.add(p, d, SKIN + 0.4)); }
    const e = line[60]; for (let k = 1; k <= 30; k++) line.push([e[0] + 0.3 - 0.0012 * k * k, e[1] - k * 0.42, e[2] + k * 0.13]);
    let left = 0, n = 0; half.push(line[0]);
    for (let k = 1; k < line.length && half.length <= RIM_N; k++) { left += Math.hypot(...C.tools.sub(line[k], line[k - 1])); if (left >= CELL * (n + 1)) { half.push(line[k]); n++; } }
    return half.slice(1).reverse().map(p => [-p[0], p[1], p[2]]).concat(half);
})();

// --- Les bras, en boudins ---
let arms = [];
function setArms(t) { arms = ['R', 'L'].flatMap(s => { const a = C.arm(s, t), r = C.ARM_R; return [[a.shoulder, a.elbow, r.shoulder, r.elbow], [a.elbow, a.wrist, r.elbow + 0.6, r.wrist + 0.9]]; }); }

// --- L'étoffe contre elle-même : les voisins proches, cherchés une fois par image ---
let near = new Int32Array(1 << 20), nearN = 0;
const HASH = 1 << 14, head = new Int32Array(HASH), next = new Int32Array(COUNT);
function neighbors() {
    const h = 2.6, key = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & (HASH - 1);
    head.fill(-1); nearN = 0;
    for (let n = 0; n < COUNT; n++) { const k = key(Math.floor(P[3 * n] / h), Math.floor(P[3 * n + 1] / h), Math.floor(P[3 * n + 2] / h)); next[n] = head[k]; head[k] = n; }
    for (let n = 0; n < COUNT; n++) {
        const x = Math.floor(P[3 * n] / h), y = Math.floor(P[3 * n + 1] / h), z = Math.floor(P[3 * n + 2] / h), i = (n / (NV + 1)) | 0, j = n % (NV + 1);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (let m = head[key(x + a, y + b, z + c)]; m >= 0; m = next[m]) {
            if (m <= n) continue;
            const i2 = (m / (NV + 1)) | 0, j2 = m % (NV + 1); if (Math.abs(i - i2) <= 1 && Math.abs(j - j2) <= 1) continue;
            const dx = P[3 * n] - P[3 * m], dy = P[3 * n + 1] - P[3 * m + 1], dz = P[3 * n + 2] - P[3 * m + 2];
            if (dx * dx + dy * dy + dz * dz < h * h && nearN < near.length - 2) { near[nearN++] = n; near[nearN++] = m; }
        }
    }
}

function rub(n, nx, ny, nz, k) {      // le frottement : on retire une part du glissement
    const vx = P[n] - Q[n], vy = P[n + 1] - Q[n + 1], vz = P[n + 2] - Q[n + 2], d = vx * nx + vy * ny + vz * nz;
    P[n] -= (vx - d * nx) * k; P[n + 1] -= (vy - d * ny) * k; P[n + 2] -= (vz - d * nz) * k;
}
function step(t) {
    const keep = 1 - 1.6 * DT, fall = -981 * DT * DT;
    for (let k = 0; k < POINTS * 3; k++) { let v = (P[k] - Q[k]) * keep; if (v > 0.45) v = 0.45; else if (v < -0.45) v = -0.45; Q[k] = P[k]; P[k] += v + (k % 3 === 1 ? fall : 0); }
    for (let k = 0; k < pull.length; k++) { const q = pull[k], n = 3 * q[0], f = q[4] * 0.6; P[n] += (q[1] - P[n]) * f; P[n + 1] += (q[2] - P[n + 1]) * f; P[n + 2] += (q[3] - P[n + 2]) * f; }
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < LA.length; k++) {
        const a = 3 * LA[k], b = 3 * LB[k], dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const s = LS[k] * 0.5 * (l - LR[k]) / l; P[a] += dx * s; P[a + 1] += dy * s; P[a + 2] += dz * s; P[b] -= dx * s; P[b + 1] -= dy * s; P[b + 2] -= dz * s;
    }
    for (let k = 0; k < nearN; k += 2) {
        const a = 3 * near[k], b = 3 * near[k + 1], dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l2 = dx * dx + dy * dy + dz * dz;
        if (l2 >= THICK * THICK || l2 < 1e-9) continue;
        const l = Math.sqrt(l2), s = 0.25 * (l - THICK) / l; P[a] += dx * s; P[a + 1] += dy * s; P[a + 2] += dz * s; P[b] -= dx * s; P[b + 1] -= dy * s; P[b + 2] -= dz * s;
    }
    for (let n = 0; n < POINTS * 3; n += 3) {
        const d = dist(P[n], P[n + 1], P[n + 2]);
        if (d < SKIN) { const l = Math.hypot(g[0], g[1], g[2]) || 1, nx = g[0] / l, ny = g[1] / l, nz = g[2] / l, m = Math.min(1.2, SKIN - d); P[n] += nx * m; P[n + 1] += ny * m; P[n + 2] += nz * m; rub(n, nx, ny, nz, 0.35); }
        if (t > 6.6) {      // le visage découvert : rien n'entre devant lui
            const x = P[n] / 6.6, y = (P[n + 1] + 2.5) / 8.6, z = (P[n + 2] - 13) / 8.5, l = Math.sqrt(x * x + y * y + z * z);
            if (l < 1 && l > 1e-6) { const m = Math.min(0.12, 1 / l - 1); P[n] += P[n] * m; P[n + 1] += (P[n + 1] + 2.5) * m; P[n + 2] += (P[n + 2] - 13) * m; }
        }
        for (let k = 0; k < 4; k++) {
            const [a, b, r0, r1] = arms[k], ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], u = clamp(((P[n] - a[0]) * ex + (P[n + 1] - a[1]) * ey + (P[n + 2] - a[2]) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1);
            const x = P[n] - a[0] - ex * u, y = P[n + 1] - a[1] - ey * u, z = P[n + 2] - a[2] - ez * u, l = Math.sqrt(x * x + y * y + z * z) || 1e-6, m = r0 + (r1 - r0) * u + SKIN - l;
            if (m > 0) { const f = Math.min(0.5, m) / l; P[n] += x * f; P[n + 1] += y * f; P[n + 2] += z * f; rub(n, x / l, y / l, z / l, 0.12); }
        }
        if (P[n + 1] < C.FLOOR + 0.5) P[n + 1] = C.FLOOR + 0.5;
    }
}

// --- Le départ : l'étoffe à plat devant lui, qui prend ses plis pendant deux secondes ---
for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const n = 3 * id(i, j); P[n] = (i - NU / 2) * CELL * 0.62; P[n + 1] = -44 - j * CELL; P[n + 2] = 27 + 4 * Math.sin(i * 0.9) + (rnd() - 0.5) * 0.4; }
C.CORNERS.forEach(([i, j], c) => { for (let k = 0; k < C.STRING; k++) for (let q = 0; q < 3; q++) P[3 * (COUNT + c * C.STRING + k) + q] = P[3 * id(i, j) + q] + (q === 1 ? -(k + 1) * C.STRING_CELL : q === 2 ? 1 : 0); });
Q.set(P);
// Le grain des petits carreaux, qui n'est pas dans une vraie étoffe : un léger repassage, sauf aux bords.
function ironed() {
    let a = Float32Array.from(P);
    for (let pass = 0; pass < 2; pass++) {
        const b = a.slice();
        for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) for (let k = 0; k < 3; k++) {
            const g = (x, y) => a[3 * id(x, y) + k], u = i && i < NU, v = j && j < NV, here = g(i, j);
            if (u && v) b[3 * id(i, j) + k] = here * 0.5 + (g(i - 1, j) + g(i + 1, j) + g(i, j - 1) + g(i, j + 1)) * 0.125;
            else if (u || v) b[3 * id(i, j) + k] = here * 0.5 + (u ? g(i - 1, j) + g(i + 1, j) : g(i, j - 1) + g(i, j + 1)) * 0.25;
        }
        a = b;
    }
    return a;
}
const film = [], EVERY = 4, started = Date.now(), until = Number(process.argv[2]) || END;
for (let f = -2 * FPS; f <= until * FPS; f++) {
    for (let s = 0; s < SUB; s++) { const t = Math.max(0, (f + s / SUB) / FPS); if (s % 2 === 0) { grips(t); setArms(t); } if (s % 7 === 0) neighbors(); step(t); }
    if (f >= 0 && f % EVERY === 0) film.push({ t: f / FPS, p: ironed() });
    if (f % 120 === 0) console.log((f / FPS).toFixed(0) + ' s, ' + nearN / 2 + ' contacts, ' + ((Date.now() - started) / 1000).toFixed(0) + ' s de calcul');
}

// --- On garde les images utiles : entre deux, la courbe de lecture doit rester à moins d'un centimètre environ du vrai mouvement ---
const SCALE = 0.05, LIMIT = 1.6;
let times = [0], from = 0;
while (from < film.length - 1) {
    let to = Math.min(film.length - 1, from + 1);
    for (let k = from + 2; k <= Math.min(film.length - 1, from + 10); k++) {
        let worst = 0;
        for (let m = from + 1; m < k && worst < LIMIT * 3; m++) { const u = (m - from) / (k - from), s = []; for (let q = 0; q < POINTS * 3; q += 5) s.push(Math.abs(film[from].p[q] * (1 - u) + film[k].p[q] * u - film[m].p[q])); s.sort((x, y) => x - y); worst = Math.max(worst, s[Math.floor(s.length * 0.95)]); }
        if (worst > LIMIT) break;
        to = k;
    }
    times.push(film[to].t); from = to;
}
const at = t => film[Math.round(t * FPS / EVERY)].p, whole = p => Int32Array.from(p, v => Math.round(v / SCALE));
const first = Buffer.alloc(POINTS * 6), moves = []; let last = whole(at(0));
last.forEach((v, k) => first.writeInt16LE(v, 2 * k));
times.slice(1).forEach(t => { const now = whole(at(t)); now.forEach((v, k) => { const d = v - last[k]; if (d > 127 || d < -127) { const w = Buffer.alloc(3); w.writeInt8(-128, 0); w.writeInt16LE(d, 1); moves.push(w[0], w[1], w[2]); } else moves.push(d & 255); }); last = now; });
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ times: times.map(t => +t.toFixed(4)), scale: SCALE, first: first.toString('base64'), moves: Buffer.from(moves).toString('base64') }));
console.log('à la fin, les tsitsit : ' + C.CORNERS.map(([i, j]) => [0, 1, 2].map(k => P[3 * id(i, j) + k].toFixed(0)).join(' ')).join(' | '));
console.log(times.length + ' images, ' + Math.round(fs.statSync(OUT).size / 1024) + ' Ko');
