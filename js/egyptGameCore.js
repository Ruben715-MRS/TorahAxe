// =========================================================================
// === TORAHAXE — « L'ÉGYPTE » : LE PAYS, LE RÉCIT ET LA MARCHE (calculs purs, sans DOM) ===
// =========================================================================
// On y entre par la porte de Pessah, au pied de la tour de « La roue de l'année » (js/app/year-wheel.js). Le décor est dans js/egyptGameScene.js, l'écran dans js/app/egypt-game.js.
//
// Le monde est plat, en coudées : x vers l'est, z vers le sud, y vers le haut ; un cap de 0 regarde vers le nord. Le Nil coule vers le nord ; à l'ouest, le désert et les pyramides ;
// au nord, le palais de Pharaon et le village des Égyptiens ; au sud, le chantier de Pitom et Ramsès ; à l'est, le pays de Gochen, où vivent les enfants d'Israël.
// Le récit suit Chemot 1 à 12, en quatorze étapes (STEPS). Chacune commence à un endroit (`at`), puis demande d'aller voir ou de faire quelque chose (`goals`).
// Les pyramides ne sont qu'un paysage : la Torah dit que les Hébreux bâtirent Pitom et Ramsès (Chemot 1:11), pas les pyramides.
//
// À RELIRE PAR UN RAV : tous les textes (ui/fr.json et ui/en.js, `egyptgame`), et en particulier ce qui vient des Sages :
//  - le puits de Gochen resté clair pendant le sang (Chemot Rabba 9:10) ; la grenouille qui se multiplie quand on la frappe (Rachi sur Chemot 8:2, Sanhédrin 67b) ;
//  - Aharon, et non Moché, frappe l'eau et la poussière, par reconnaissance (Rachi sur Chemot 7:19 et 8:12) ; l'esclavage arrêté à Roch Hachana (Roch Hachana 11a) ;
//  - la dernière plaie : on n'y montre aucun mort, seulement la nuit, le silence et les lampes qui s'allument chez les Égyptiens (Chemot 12:29-30).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./yearWheelCore.js'));
    else root.EgyptGameCore = factory(root.YearWheelCore);
}(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';
    const { noise, smooth } = C, { sin, cos, abs, hypot, atan2, max, min, PI } = Math;

    // --- Le pays --------------------------------------------------------------------------------------------------------------------------------
    const EDGE = { x0: -300, x1: 256, z0: -168, z1: 192 }, NILE = { half: 24, water: -0.7 }, BRIDGE = { z: 38, half: 5.5, high: 0.9 };
    const nileX = z => -95 + 9 * sin(z / 55);
    // Les pyramides : [x, z, moitié du côté, hauteur].
    const PYRAMIDS = [[-222, -78, 60, 78], [-238, 62, 48, 61], [-184, 140, 22, 28]];
    const PALACE = { x: 40, gate: -48, hall: -98, back: -150, half: 44, floor: 0.9, throne: -136 };
    const GOSHEN = { x: 128, z: 46 }, inGoshen = (x, z) => x > GOSHEN.x && z < GOSHEN.z;
    // De 0 (en Égypte) à 1 (bien entré en Gochen) : les plaies s'effacent en passant la limite.
    const spared = (x, z) => smooth(GOSHEN.x - 6, GOSHEN.x + 14, x) * smooth(GOSHEN.z + 4, GOSHEN.z - 12, z);
    // Les maisons : { x, z, largeur, profondeur, hauteur, cap }. Un cap de 0 : la porte regarde vers le sud.
    const VILLAGE = [[-40, -46, 18, 14, 10, 0.1], [-14, -64, 16, 14, 11, -0.2], [-44, -84, 17, 15, 9.5, 0.2], [-15, -104, 18, 14, 10.5, -0.1], [-46, -128, 18, 14, 10, 0.25]].map(h => ({ x: h[0], z: h[1], w: h[2], d: h[3], h: h[4], yaw: h[5] }));
    const HUTS = [[158, -24, 16, 13, 8, 0.15], [230, -26, 15, 13, 8.4, -0.25], [160, -66, 16, 14, 8.2, 0.1], [204, -74, 17, 13, 8, -0.1], [172, -110, 16, 13, 8.4, 0.2], [214, -124, 17, 14, 8, -0.15]].map(h => ({ x: h[0], z: h[1], w: h[2], d: h[3], h: h[4], yaw: h[5] }));
    // La maison où l'on passe la nuit : ouverte vers le ciel, pour que la caméra y entre.
    const HOME = { x: 196, z: -14, w: 24, d: 18, h: 8, door: 3 }, WELL = [184, -44], OVEN = [-28, -26], KILN = [80, -26], BED = [68, -126];
    const FLAX = [-38, 70, 40, 24], BARLEY = [-38, 100, 40, 24], WHEAT = [-38, 134, 40, 32], PASTURE = [8, 94, 32, 48], FOLD = [226, -84, 30, 26];   // [x, z, largeur, profondeur]
    const PORTAL = { x: 40, z: 180 }, EAST = { x: 240, z: 66 }, SITE = { x: 126, z: 118 }, PIT = [98, 74];
    const ROADS = [[[40, 186], [40, -48]], [[-150, 20], [-125, 38], [40, 38], [126, 22], [184, -30], [186, -100]], [[126, 22], [170, 52], [250, 66]], [[40, 2], [-28, -12], [-30, -120]], [[40, 100], [78, 100]], [[-150, 20], [-150, 110]]];
    const PALMS = [[-60, 48], [-56, -20], [-68, -64], [-62, -104], [-70, -140], [-8, 26], [18, 14], [62, 16], [18, 62], [62, 62], [142, 34], [140, -44], [186, -92], [240, -58], [240, 20], [-128, 70], [-126, -30], [-132, 120], [148, -88], [208, -48], [88, -4], [-6, -20], [66, 150], [14, 150]];
    // Les arbres à feuilles (des sycomores) : la grêle et les sauterelles les laissent nus, sauf en Gochen.
    const TREES = [[-6, 48], [-58, -46], [-4, -86], [96, -8], [62, 128], [150, -46], [212, -100], [218, 0], [20, 168]];

    const segment = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
    function roadAt(x, z) { let d = 99; ROADS.forEach(r => { for (let k = 1; k < r.length; k++) d = min(d, segment(x, z, r[k - 1], r[k])); }); return d; }
    const onBridge = (x, z) => abs(z - BRIDGE.z) < BRIDGE.half && abs(x - nileX(z)) < NILE.half + 5;
    const pyramidY = (x, z) => PYRAMIDS.reduce((h, p) => max(h, p[3] * (1 - max(abs(x - p[0]), abs(z - p[1])) / p[2])), 0);
    const inHall = (x, z) => abs(x - PALACE.x) < PALACE.half && z < PALACE.hall && z > PALACE.back;
    // Le relief : plat là où l'on vit, des vagues de sable à l'ouest, des dunes au-delà du bord, et le lit du Nil.
    function ground(x, z) {
        const wild = max(smooth(-128, -165, x), smooth(EDGE.z1 - 14, EDGE.z1 + 10, z), smooth(EDGE.z0 + 4, EDGE.z0 - 20, z), smooth(EDGE.x1 - 4, EDGE.x1 + 20, x));
        let h = wild * (2.4 * noise(x / 34 + 7, z / 34) + 0.7 * noise(x / 11, z / 11 + 3)) * smooth(0, 12, roadAt(x, z) - 4);
        const out = max(EDGE.x0 - x, x - EDGE.x1, EDGE.z0 - z, z - EDGE.z1, 0); if (out) h += smooth(0, 150, out) * (13 + 20 * noise(x / 95 + 3, z / 95 + 9));
        const d = abs(x - nileX(z)); return d < NILE.half + 5 ? h * smooth(NILE.half - 2, NILE.half + 5, d) - 4 * smooth(NILE.half + 4, NILE.half - 8, d) : h;
    }
    function heightAt(x, z) {
        if (x < EDGE.x0 || x > EDGE.x1 || z < EDGE.z0 || z > EDGE.z1) return 99;
        if (onBridge(x, z)) return BRIDGE.high;
        if (abs(x - nileX(z)) < NILE.half + 1 || pyramidY(x, z) > 0) return 99;
        return inHall(x, z) ? PALACE.floor : ground(x, z);
    }
    const world = () => C.walking({ heightAt });
    const entry = () => C.walker(PORTAL.x, PORTAL.z - 14, 0);

    // --- Le récit ----------------------------------------------------------------------------------------------------------------------------------
    // `at` : où l'étape commence ; `cast` : où se tient Moché ensuite (sinon, il reste là). Un but : [nom, x, z, rayon]. `order` : les buts se suivent ; `last` : le dernier ne s'ouvre qu'après les autres.
    const inFront = (h, d) => { const r = h.d / 2 + d; return [h.x + sin(h.yaw) * r, h.z + cos(h.yaw) * r]; }, DOORS = HUTS.slice(0, 4).map(h => inFront(h, 2.6));
    const STEPS = [
        { id: 'bricks', at: [60, 100], goals: [['drink0', 84, 112, 3.4], ['drink1', 88, 146, 3.4], ['drink2', 150, 148, 3.4], ['drink3', 152, 92, 3.4]] },
        { id: 'moshe', at: [176, -32], cast: [40, -120], goals: [['throne', 40, -114, 9]] },
        { id: 'straw', at: [70, 104], last: true, goals: [['straw0', 16, 134, 3], ['straw1', -12, 152, 3], ['straw2', -12, 116, 3], ['straw3', -10, 84, 3], ['straw4', -22, 46, 3], ['straw5', 24, 58, 3], ['straw6', 58, 48, 3], ['bring', 88, 100, 7]] },
        { id: 'dam', he: 'דָּם', at: [-61, 22], goals: [['dig', -72, -40, 7], ['well', 184, -39, 7]] },
        { id: 'tsfardea', he: 'צְפַרְדֵּעַ', at: [-62, 4], order: true, goals: [['frog0', -46, -10, 4], ['frog1', -34, -2, 4], ['frog2', -22, -12, 4], ['oven', -28, -21, 6], ['bed', 66, -120, 7]] },
        { id: 'kinim', he: 'כִּנִּים', at: [10, -8], goals: [['cows', 8, 66, 9], ['finger', 40, -84, 9]] },
        { id: 'arov', he: 'עָרוֹב', at: [-60, 30], goals: [['border', 138, 14, 9]] },
        { id: 'dever', he: 'דֶּבֶר', at: [40, -12], goals: [['cattle', 8, 66, 9], ['flock', 226, -68, 9]] },
        { id: 'shehin', he: 'שְׁחִין', at: [72, -20], goals: [['doctors', 40, -84, 9], ['empty', 88, 100, 10]] },
        { id: 'barad', he: 'בָּרָד', at: [40, -8], goals: [['shelter', -36, -32, 7], ['flax', -14, 74, 8], ['wheat', -14, 134, 8], ['calm', 140, 12, 9]] },
        { id: 'arbeh', he: 'אַרְבֶּה', at: [40, -66], goals: [['stripped', -14, 134, 8], ['sorry', 40, -114, 9]] },
        { id: 'hoshekh', he: 'חֹשֶׁךְ', at: [14, 10], goals: [['light', 178, -32, 12]] },
        { id: 'bekhorot', he: 'מַכַּת בְּכוֹרוֹת', at: [180, -30], last: true, goals: DOORS.map((p, k) => ['door' + k, p[0], p[1], 4]).concat([['inside', HOME.x, HOME.z - 1, 6]]) },
        { id: 'exodus', at: [196, 6], cast: [232, 62], order: true, goals: [['dough', 172, -14, 6], ['gate', 232, 60, 8]] }
    ];
    const rank = id => STEPS.findIndex(s => s.id === id), PLAGUES = STEPS.filter(s => s.he).map(s => s.id);
    // `step` : l'étape en cours ; `live` : elle a commencé ; `got` : les buts atteints ; `done` : les étapes déjà vécues.
    const fresh = () => ({ step: 0, live: false, got: [], done: [], over: false });
    function load(p) {
        const g = fresh(); if (!p || typeof p !== 'object') return g;
        g.done = STEPS.map(s => s.id).filter(id => Array.isArray(p.done) && p.done.indexOf(id) >= 0);
        if (Number.isInteger(p.step) && p.step >= 0 && p.step < STEPS.length) g.step = p.step;
        g.over = p.over === true && g.done.length === STEPS.length; return g;
    }
    const current = g => STEPS[g.step];
    function begin(g) { if (g.over || g.live) return false; g.live = true; g.got = []; return true; }
    // Reprendre le récit à l'étape `k`.
    function goTo(g, k) { g.step = k; g.live = false; g.got = []; g.over = false; return g; }
    // Les buts que l'on peut atteindre maintenant.
    function open(g) {
        if (!g.live) return []; const s = current(g), left = s.goals.filter(q => g.got.indexOf(q[0]) < 0);
        return s.order ? left.slice(0, 1) : s.last && left.length > 1 ? left.filter(q => q !== s.goals[s.goals.length - 1]) : left;
    }
    // Est-on arrivé quelque part ? Rend le nom du but, et passe à l'étape suivante quand c'était le dernier.
    // `was` : le récit tel qu'il était encore ; l'écran continue de le montrer tant que l'on lit la carte.
    function reach(g, x, z) {
        const q = open(g).find(p => hypot(p[1] - x, p[2] - z) < p[3]); if (!q) return null;
        g.got.push(q[0]); const step = current(g), full = g.got.length === step.goals.length, was = { step: g.step, live: true, got: g.got.slice(), done: g.done, over: false };
        if (full) { if (g.done.indexOf(step.id) < 0) g.done.push(step.id); g.live = false; g.got = []; if (g.step < STEPS.length - 1) g.step++; else g.over = true; }
        return { id: q[0], step: step.id, full, was };
    }
    const atStart = (g, x, z) => !g.live && !g.over && hypot(current(g).at[0] - x, current(g).at[1] - z) < 8;
    // Où aller : le départ de l'étape, ou le but le plus proche.
    function target(g, x, z) {
        if (g.over) return null; if (!g.live) return current(g).at;
        const q = open(g).slice().sort((a, b) => hypot(a[1] - x, a[2] - z) - hypot(b[1] - x, b[2] - z))[0]; return q ? [q[1], q[2]] : null;
    }

    // --- Ce que l'on voit, selon l'étape ------------------------------------------------------------------------------------------------------------
    // Une plaie dure le temps de son étape ; ce qu'elle a détruit reste détruit.
    function scene(g) {
        const k = g.over ? STEPS.length : g.step, live = id => !g.over && g.live && k === rank(id), after = id => k > rank(id), since = id => live(id) || after(id);
        return {
            blood: live('dam'), frogs: live('tsfardea'), lice: live('kinim'), beasts: live('arov'), boils: live('shehin'), hail: live('barad'), locusts: live('arbeh'), dark: live('hoshekh'),
            cattle: after('dever') ? 'none' : live('dever') ? 'down' : 'up',
            flax: !since('barad'), wheat: !since('arbeh'), leaves: !since('arbeh'),
            work: !since('shehin'),                                        // l'esclavage s'arrête avant la sortie (Roch Hachana 11a)
            eve: k === rank('bekhorot') && !g.live, night: live('bekhorot'), leaving: !g.over && k === rank('exodus'), gone: g.over,
            doors: after('bekhorot') ? DOORS.map((p, n) => n) : k === rank('bekhorot') && g.live ? DOORS.map((p, n) => n).filter(n => g.got.indexOf('door' + n) >= 0) : []
        };
    }

    // --- Les gens ----------------------------------------------------------------------------------------------------------------------------------
    // [forme, 'at', x, z, cap] : debout ; 'low' : à genoux ; [forme, 'path', [[x, z], …], vitesse, départ, taille] : il fait le tour d'un chemin fermé.
    const S = PI, E = PI / 2, W = -PI / 2;
    const FOLK = {
        // Les esclaves, tant que dure le chantier.
        work: [
            ['brickman', 'path', [[92, 88], [116, 90], [136, 100], [116, 94], [94, 94]], 3, 0], ['brickman', 'path', [[92, 88], [116, 90], [136, 100], [116, 94], [94, 94]], 3, 26], ['clayman', 'path', [[92, 88], [116, 90], [136, 100], [116, 94], [94, 94]], 3, 52], ['brickman', 'path', [[92, 88], [116, 90], [136, 100], [116, 94], [94, 94]], 3, 74],
            ['clayman', 'path', [[98, 82], [84, 88], [80, 96], [88, 90]], 2.6, 0], ['clayman', 'path', [[98, 82], [84, 88], [80, 96], [88, 90]], 2.6, 20],
            ['worker', 'low', 80, 90, S], ['worker', 'low', 86, 104.5, 0.2], ['workwoman', 'low', 96, 108, 0.4], ['worker', 'low', 102, 104.5, -0.3],
            ['worker', 'low', 84, 112, 0.6], ['worker', 'low', 88, 146, 1], ['workwoman', 'low', 150, 148, -1], ['worker', 'low', 152, 92, W],
            ['hauler', 'at', 112, 158, W], ['hauler', 'at', 112, 161.6, W], ['hauler', 'at', 107, 158, W], ['hauler', 'at', 107, 161.6, W], ['hauler', 'at', 102, 158, W], ['hauler', 'at', 102, 161.6, W],
            ['overseer', 'at', 74, 88, E], ['overseer', 'at', 106, 153, S], ['overseer', 'path', [[104, 95], [128, 94], [128, 97], [104, 97]], 2.2, 5], ['overseer', 'at', 157, 139, W]
        ],
        elder: [['manC', 'at', 60, 97, S]], foreman: [['worker', 'at', 70, 101, S]],
        // Les Égyptiens. Pendant la dernière nuit, ils sont chez eux.
        egypt: [
            ['guard', 'at', 31.5, -40, S], ['guard', 'at', 48.5, -40, S], ['guard', 'at', 31, -96, S], ['guard', 'at', 49, -96, S], ['mage', 'at', 32, -90, 2.4], ['mage', 'at', 48.5, -90, -2.4],
            ['egyptA', 'path', [[-24, -36], [-26, -74], [-32, -112], [-30, -72]], 3.2, 0], ['egyptW', 'path', [[-24, -36], [-26, -74], [-32, -112], [-30, -72]], 3, 60], ['egyptB', 'path', [[36, 8], [36, 60], [44, 60], [44, 8]], 3.4, 10],
            ['egyptW', 'at', -24.5, -24, -1.2], ['egyptB', 'at', -36, -36, 2.8], ['egyptA', 'at', -10, 74, W], ['egyptB', 'at', -10, 104, W], ['egyptW', 'at', 6, -20, S], ['egyptA', 'at', 24, 14, 1]
        ],
        dig: [['egyptA', 'low', -74, -42, W], ['egyptW', 'low', -73, -37, -1], ['egyptB', 'at', -70, -45, W]],
        court: [['pharaoh', 'at', 40, -132, S], ['servant', 'at', 47, -130, S], ['servant', 'at', 33, -130, S]],
        // Gochen.
        goshen: [
            ['womanA', 'at', 180, -47, 1], ['womanB', 'path', [[176, -40], [173, -50], [176, -90], [184, -70]], 3, 0], ['kid', 'path', [[190, -30], [210, -34], [206, -56], [190, -54]], 5, 0, 0.7], ['kid', 'path', [[190, -30], [210, -34], [206, -56], [190, -54]], 5, 9, 0.66],
            ['manB', 'at', 214, -66, 0.6], ['womanA', 'at', 172, -54, S], ['manA', 'path', [[212, -30], [214, -10], [216, -30], [212, -56]], 2.8, 0], ['womanB', 'at', 206, -112, 2.6]
        ],
        // La nuit de Pessah : la famille, debout, prête à partir (Chemot 12:11).
        family: [['manC', 'at', 190.5, -17.5, 2.2], ['womanA', 'at', 201.5, -17.5, -2.2], ['kid', 'at', 193.6, -20.7, 2.7, 0.7], ['womanB', 'at', 198.4, -20.8, -2.8]],
        // Le départ : une foule sur la route de l'est.
        leaving: [['manA', 0], ['womanA', 5], ['kid', 8, 0.7], ['manB', 12], ['womanB', 17], ['manC', 22], ['kid', 25, 0.66], ['womanA', 30], ['manA', 36], ['manB', 41], ['womanB', 46], ['kid', 49, 0.72], ['manC', 54], ['womanA', 60], ['manB', 66], ['manA', 71], ['womanB', 77], ['kid', 80, 0.68], ['manC', 86], ['manA', 92], ['womanA', 97], ['manB', 103], ['womanB', 109], ['manA', 115]]
            .map((q, k) => [q[0], 'march', [[174 + (k % 3), -34], [175 + (k % 3) * 1.4, 10], [194, 36 + (k % 4) * 1.6], [222, 60 + (k % 5) * 1.7], [236, 64.4 + (k % 4)], [253, 64 + (k % 5)]], 4.4, q[1], q[2]])
    };
    const lengths = new Map(), lengthOf = p => { if (!lengths.has(p)) lengths.set(p, p.map((a, k) => { const b = p[(k + 1) % p.length]; return hypot(b[0] - a[0], b[1] - a[1]); })); return lengths.get(p); };
    // Où est quelqu'un à l'instant t : { x, z, yaw, step (l'avancement du pas), walks, size, dy }.
    function folkAt(f, t) {
        if (f[1] === 'at' || f[1] === 'low') return { x: f[2], z: f[3], yaw: f[4], step: 0, walks: false, size: f[5] || 1, dy: f[1] === 'low' ? -0.95 : 0 };
        const p = f[2], l = lengthOf(p), march = f[1] === 'march', n = march ? p.length - 1 : p.length; let total = 0; for (let k = 0; k < n; k++) total += l[k];
        const s = (t * f[3] + f[4]) % total; let left = s, k = 0; while (k < n - 1 && left > l[k]) left -= l[k++];
        const a = p[k], b = p[(k + 1) % p.length], q = left / l[k], grow = march ? smooth(0, 4, s) * smooth(total, total - 4, s) : 1;
        return { x: a[0] + (b[0] - a[0]) * q, z: a[1] + (b[1] - a[1]) * q, yaw: atan2(b[0] - a[0], a[1] - b[1]), step: s * 1.65, walks: true, size: (f[5] || 1) * grow, dy: 0 };
    }
    // Les groupes que l'on voit à cette étape.
    function groups(g) {
        const v = scene(g), out = []; if (g.step === 0 && !g.over) out.push('elder'); if (current(g).id === 'straw' && !g.over) out.push('foreman');
        if (v.work) out.push('work'); if (!v.night && !v.eve) out.push('egypt', 'court'); if (v.blood) out.push('dig');
        if (v.night) out.push('family'); else if (v.leaving) out.push('leaving'); else if (!v.gone) out.push('goshen');
        return out;
    }
    // Moché et Aharon : absents de la première étape, et du moment où l'on cherche la paille.
    function guides(g) {
        if (g.over || g.step === 0 || current(g).id === 'straw' || scene(g).night) return []; const s = current(g), p = g.live && s.cast ? s.cast : s.at, u = p[1] < -100 ? 0 : S;
        return [['moshe', p[0] - 1.6, p[1] - 3, u], ['aaron', p[0] + 1.8, p[1] - 3.2, u]];
    }
    // Les bêtes : [forme, x, z, cap, taille]. Celles des Égyptiens meurent à la cinquième plaie ; celles d'Israël, non (Chemot 9:6).
    const HERD = [['bull', 0, 80, 0.7], ['bull', 14, 90, 2.4], ['bull', 2, 106, -1.2], ['bull', 17, 110, 0.2], ['donkey', 10, 76, 3], ['donkey', -2, 94, 1.6]], FLOCK = [['lamb', 220, -88, 0.5], ['lamb', 228, -80, 2.4], ['ram', 233, -90, -1], ['goat', 222, -78, 1.8], ['lamb', 234, -78, 3], ['goat', 226, -92, 0.1], ['lamb', 216, -82, -2]];
    // Le mélange de bêtes : chacune tourne autour d'un point d'Égypte. [forme, x, z, rayon, vitesse, taille].
    const BEASTS = [['lion', -40, 24, 14, 5], ['wolf', -20, -10, 12, 6], ['wolf', -14, -6, 12, 6], ['bear', 10, 30, 13, 4], ['leopard', 30, 60, 12, 7], ['lion', 62, 26, 14, 5], ['bear', 84, 40, 12, 4], ['leopard', 104, 14, 11, 7], ['wolf', 98, 56, 12, 6], ['lion', 40, -30, 11, 5], ['wolf', -40, 66, 14, 6], ['leopard', -30, -60, 8, 7], ['snake', -44, 38, 5, 3], ['snake', 22, 34, 5, 3], ['snake', 74, 34, 6, 3], ['snake', 110, 28, 5, 3], ['bear', 40, -72, 12, 4]];
    function beastAt(b, t) { const a = t * b[4] / b[3] + b[1], r = b[3] * (1 + 0.16 * sin(t * 0.37 + b[2])); return { x: b[1] + sin(a) * r, z: b[2] - cos(a) * r, yaw: a + E, step: t * b[4] * 1.1 }; }

    return { EDGE, NILE, BRIDGE, PYRAMIDS, PALACE, GOSHEN, VILLAGE, HUTS, HOME, WELL, OVEN, KILN, BED, FLAX, BARLEY, WHEAT, PASTURE, FOLD, PORTAL, EAST, SITE, PIT, ROADS, PALMS, TREES, DOORS, STEPS, PLAGUES, FOLK, HERD, FLOCK, BEASTS,
        nileX, inGoshen, spared, roadAt, onBridge, pyramidY, inHall, ground, heightAt, world, entry, rank, fresh, load, current, begin, goTo, open, reach, atStart, target, scene, folkAt, groups, guides, beastAt };
}));
