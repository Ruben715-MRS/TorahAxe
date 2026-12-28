// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA GÉOGRAPHIE ET LA MARCHE (calculs purs, sans DOM) ===
// =========================================================================
// PROTOTYPE, hors du menu : il s'ouvre par l'adresse index.html#roue (js/app/home.js). Le décor est dans js/yearWheelScene.js, l'écran dans js/app/year-wheel.js.
//
// Le monde est une roue posée à plat, en coudées : au centre une tour, autour une place, puis douze mois de 30 degrés chacun. Vue d'en haut, l'année
// tourne comme une montre, à partir du nord : Nissan, « le premier des mois » (Chemot 12:2), puis Iyar… jusqu'à Adar.
//  - Repère du monde : x vers l'est, z vers le sud, y vers le haut. Un cap de 0 regarde vers le nord (-z), et il augmente vers l'est.
//  - Repère d'un mois : u, la distance au centre ; v, l'écart à l'axe du mois (positif vers le mois suivant).
// La tour suit les fêtes de Vayikra 23 : Pessah au pied, une rampe de 49 gerbes pour l'Omer (23:15), Chavouot sur la terrasse, puis Tichri, et Chabbat au sommet.
//
// À RELIRE PAR UN RAV : les phrases des mois et des lieux (ui/fr.json et ui/en.js, `yearwheel`), la place des aliments sur le plateau (PLATE), et l'usage des dix morceaux.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.YearWheelCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const TAU = Math.PI * 2, SECTOR = TAU / 12;
    const R = { plaza: 170, path: 300, edge: 424, rim: 430, out: 456 };
    // Les identifiants sont ceux de js/hebrewCalendarCore.js. `open` : l'écran ou le jeu de l'application qui prolonge le mois.
    const MONTHS = [
        { id: 'Nisan', he: 'ניסן', done: true },
        { id: 'Iyar', he: 'אייר', open: 'openLagBaomer' },
        { id: 'Sivan', he: 'סיון', open: 'openSinaiGame' },
        { id: 'Tamuz', he: 'תמוז', open: 'openTroisSemaines' },
        { id: 'Av', he: 'אב', open: 'openTroisSemaines' },
        { id: 'Elul', he: 'אלול', open: 'openTechouva' },
        { id: 'Tishri', he: 'תשרי', open: 'openKippurGame' },
        { id: 'Heshvan', he: 'חשון' },
        { id: 'Kislev', he: 'כסלו', open: 'openHanouka' },
        { id: 'Tevet', he: 'טבת' },
        { id: 'Shevat', he: 'שבט', open: 'openTouBichvat' },
        { id: 'Adar', he: 'אדר', open: 'openPourim' }
    ];
    // Adar II : un balcon au-delà du bord, entre Adar et Nissan. Sa porte ne s'ouvre que les années de treize mois.
    const BALCONY = { u: 462, r: 34, door: 9 };

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mod = (a, n) => ((a % n) + n) % n;
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const cell = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    function noise(x, y) {
        const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g);
        const a = cell(i, j), b = cell(i + 1, j), c = cell(i, j + 1), d = cell(i + 1, j + 1);
        return a + (b - a) * p + (c - a) * q + (a - b - c + d) * p * q;
    }

    // --- Se repérer --------------------------------------------------------------------------------------------------------------------------------
    const axisOf = i => (i + 0.5) * SECTOR;
    const angleAt = (x, z) => mod(Math.atan2(x, -z), TAU);
    const monthAt = (x, z) => Math.floor(angleAt(x, z) / SECTOR) % 12;
    // Du repère d'un mois au monde, et le contraire.
    function toWorld(i, u, v) { const a = axisOf(i), s = Math.sin(a), c = Math.cos(a); return [s * u + c * v, -c * u + s * v]; }
    function toLocal(i, x, z) { const a = axisOf(i), s = Math.sin(a), c = Math.cos(a); return [s * x - c * z, c * x + s * z]; }
    // Où l'on est : 'tower' (la rampe et la terrasse), 'plaza', 'adar2', ou le rang du mois (0 à 11).
    function placeOf(w) {
        const r = Math.hypot(w.x, w.z);
        if (r > R.edge + 6) return 'adar2';
        if (r < TOWER.r1) return 'tower';
        return r < R.plaza ? 'plaza' : monthAt(w.x, w.z);
    }

    // --- La tour -----------------------------------------------------------------------------------------------------------------------------------------
    // Une rampe fait presque le tour du premier étage. L'ouverture qui reste, tournée vers Nissan, montre la porte de Pessah.
    const GAP = 0.68, TOWER = { inner: 36, r0: 56, r1: 76, top: 56, gap: GAP, start: axisOf(0) + GAP / 2, span: TAU - GAP };
    const rampAngle = (x, z) => mod(angleAt(x, z) - TOWER.start, TAU);
    const rampY = a => TOWER.top * clamp(a / (TOWER.span - 0.22), 0, 1);
    function towerY(r, x, z) {
        if (r < TOWER.inner) return 200;
        if (r < TOWER.r0) return TOWER.top;
        const a = rampAngle(x, z);
        return a < TOWER.span ? rampY(a) : 0;
    }
    // Les gerbes de l'Omer, de 1 à 49, au bord de la rampe.
    const sheafAngle = n => (TOWER.span - 0.22) * n / 50;
    function omerAt(w) {
        const r = Math.hypot(w.x, w.z);
        if (r < TOWER.inner || r > TOWER.r1 || w.y < 0.5) return 0;
        if (r < TOWER.r0) return 50;
        const a = rampAngle(w.x, w.z);
        return a > TOWER.span ? 0 : clamp(Math.floor(a / (TOWER.span - 0.22) * 50), 0, 50);
    }
    const omerParts = n => ({ weeks: Math.floor(n / 7), days: n % 7 });

    // --- Nissan ---------------------------------------------------------------------------------------------------------------------------------------------
    const SEA = { u0: 338, half: 9, wide: 66, high: 25 };
    const NISAN = {
        basket: { u: 232, v: -33, r: 15, top: 9 },
        table: { u: 226, v: 31, r: 18, top: 2.4 },
        fire: { u: 264, v: 0, r: 3, top: 3 },
        door: { u: 412, v: 0 },
        houses: [{ u: 268, v: -57, w: 20, d: 15, h: 13, yaw: 0.25 }, { u: 266, v: 56, w: 18, d: 16, h: 12, yaw: -0.3 }],
        // La maison ouverte : trois murs, comme dans une maquette que l'on regarde de l'intérieur.
        court: { u: 194, v: -2, w: 26, d: 18, h: 10 },
        palms: [[324, -34], [327, -52], [320, -71], [325, 37], [329, 56], [321, 72], [184, 34], [181, -36], [212, 49]]
    };
    // Le plateau du Séder, celui qui le lit étant du côté de la place : les trois du haut puis les trois du bas (ordre du Ari zal). [aliment, droite, haut]
    const PLATE = [['zeroa', 0.62, 0.52], ['beitsa', -0.62, 0.52], ['maror', 0, 0.12], ['harosset', 0.62, -0.32], ['karpas', -0.62, -0.32], ['hazeret', 0, -0.72]];
    // Les dix morceaux de 'hamets, cachés dans Nissan : c'est l'usage de poser dix morceaux avant la recherche (Rama, Ora'h 'Haïm 432:2).
    const HAMETS = [[281, -66], [280, 64], [190, 6], [214, -44], [204, 34], [322, -62], [323, 47], [380, 4], [246, -14], [292, 70]].map((p, k) => ({ id: k, u: p[0], v: p[1] }));
    // Ce que l'on peut regarder de près dans Nissan : [identifiant, u, v, rayon].
    const PLACES = [['sea', 334, 0, 16], ['door', NISAN.door.u, 0, 10], ['basket', 232, -33, 23], ['plate', 226, 31, 25], ['house', 194, -2, 14], ['fire', 264, 0, 9], ['doorpost', 281, -59, 11]];

    // --- Le relief ----------------------------------------------------------------------------------------------------------------------------------------------
    // Le chemin rond, les bords de chaque mois et l'entrée sur la place restent plats.
    function monthGround(i, u, v) {
        const half = u * Math.tan(SECTOR / 2);
        const free = smooth(9, 30, Math.abs(u - R.path)) * smooth(0, 14, u - R.plaza) * smooth(0, 14, R.edge - u) * smooth(0, 22, half - Math.abs(v));
        let h = free * noise(u / 21 + i * 7, v / 21 + i * 3) * (i === 0 ? 0.7 : 2.4);
        // Le mont Sinaï : assez raide pour qu'on ne puisse pas y monter (« Gardez-vous de gravir la montagne », Chemot 19:12).
        if (i === 2) { const d = Math.hypot(u - 374, v), k = Math.max(0, 1 - d / 46); if (k > 0) h += Math.min(1, k * 6) * 5 + 62 * Math.pow(k, 0.92) * (0.72 + 0.5 * noise(u / 9, v / 9)); }
        return h;
    }
    function ground(x, z) {
        const r = Math.hypot(x, z);
        if (r < TOWER.r1) return towerY(r, x, z);
        if (r < R.plaza || r > R.edge) return 0;
        const i = monthAt(x, z), p = toLocal(i, x, z);
        return monthGround(i, p[0], p[1]);
    }

    // --- Ce qui arrête le marcheur ----------------------------------------------------------------------------------------------------------------------
    // Des ronds { x, z, r, top } et des rectangles { x, z, w, d, yaw, top } (demi-largeurs). On peut sauter sur ce qui est bas.
    function solids(leap) {
        const out = [], round = (i, u, v, r, top) => { const p = toWorld(i, u, v); out.push({ x: p[0], z: p[1], r, top }); };
        const box = (i, u, v, w, d, yaw, top) => { const p = toWorld(i, u, v); out.push({ x: p[0], z: p[1], w: w / 2, d: d / 2, yaw: axisOf(i) + (yaw || 0), top }); };
        for (let i = 0; i < 12; i++) [-13, 13].forEach(q => { const a = i * SECTOR; out.push({ x: Math.sin(a) * (R.path + q), z: -Math.cos(a) * (R.path + q), r: 1.9, top: 24 }); });
        const N = NISAN;
        [N.basket, N.table, N.fire].forEach(o => round(0, o.u, o.v, o.r, o.top));
        N.houses.forEach(h => box(0, h.u, h.v, h.w, h.d, h.yaw, h.h));
        const c = N.court;
        box(0, c.u - c.d / 2, c.v, c.w, 1.2, 0, c.h); [-1, 1].forEach(s => box(0, c.u, c.v + s * c.w / 2, 1.2, c.d, 0, c.h));
        N.palms.forEach(p => round(0, p[0], p[1], 0.8, 11));
        SKETCH.forEach(s => (s.length > 5 ? box(s[0], s[1], s[2], s[3], s[4], s[6] || 0, s[5]) : round(s[0], s[1], s[2], s[3], s[4])));
        if (leap) { const p = [0, -BALCONY.u - 12]; out.push({ x: p[0], z: p[1], r: 6, top: 9 }); }
        return out;
    }
    // Les volumes simples des autres mois : [mois, u, v, rayon, hauteur] pour un rond, [mois, u, v, largeur, profondeur, hauteur, cap] pour un rectangle.
    const SKETCH = [
        [1, 240, 0, 7, 9], [2, 324, -24, 9, 6, 14],
        [3, 372, -38, 52, 7, 26], [3, 372, 38, 52, 7, 26],
        [4, 372, 0, 60, 34, 7],
        [5, 366, 0, 15, 5], [5, 236, 0, 24, 16, 5],
        [6, 372, -44, 30, 24, 22], [6, 372, 40, 9, 5], [6, 236, 0, 13, 5],
        [8, 368, 0, 78, 12, 5],
        [9, 372, 0, 120, 8, 24], [10, 366, 0, 4, 30],
        [11, 370, 0, 64, 20, 5], [11, 236, 0, 10, 5]
    ];
    // La mer : deux masses d'eau, de part et d'autre du passage.
    // Le pied du mont Sinaï : une limite que l'on ne franchit pas (Chemot 19:12).
    const onSinai = (u, v) => Math.hypot(u - 374, v) < 42;
    function inSea(u, v) { return u > SEA.u0 + 2 && Math.abs(v) > SEA.half - 1.5 && Math.abs(v) < SEA.wide; }

    function world(leap) {
        const list = solids(!!leap);
        // La hauteur sur laquelle on se pose à cet endroit.
        function heightAt(x, z) {
            const r = Math.hypot(x, z);
            if (r > R.edge) {
                const free = leap && (Math.hypot(x, z + BALCONY.u) < BALCONY.r - 2 || (Math.abs(x) < BALCONY.door - 1 && z < 0 && r < BALCONY.u));
                if (!free) return 99;
            }
            let h = ground(x, z);
            if (r > R.plaza && r <= R.edge && monthAt(x, z) === 0) { const p = toLocal(0, x, z); if (inSea(p[0], p[1])) h = SEA.high; }
            if (r > R.path && r <= R.edge && monthAt(x, z) === 2) { const p = toLocal(2, x, z); if (onSinai(p[0], p[1])) h = Math.max(h, 40); }
            for (let k = 0; k < list.length; k++) {
                const s = list[k], dx = x - s.x, dz = z - s.z;
                if (s.top <= h) continue;
                if (s.r) { if (dx * dx + dz * dz < s.r * s.r) h = s.top; continue; }
                const c = Math.cos(s.yaw), q = Math.sin(s.yaw);
                if (Math.abs(dx * c + dz * q) < s.w && Math.abs(dz * c - dx * q) < s.d) h = s.top;
            }
            return h;
        }
        // Peut-on aller là ? Pas plus haut qu'une marche ; et sur la tour, pas de chute dans le vide.
        function free(w, dx, dz, len) {
            const k = (len + 0.9) / len;
            for (let n = 0; n < 2; n++) {
                const x = w.x + dx * (n ? k : 1), z = w.z + dz * (n ? k : 1), h = heightAt(x, z);
                if (h - w.y > 1.05) return false;
                if (w.y - h > 1.6 && Math.hypot(w.x, w.z) < TOWER.r1 + 1) return false;
            }
            return true;
        }
        // Un pas de `dt` secondes. `dir` : [x, z] de longueur 0 à 1 dans le repère du monde ; `jump` : on vient de demander un saut.
        function step(w, dir, dt, jump) {
            const push = Math.hypot(dir[0], dir[1]);
            let moved = 0;
            if (push > 0.05) {
                const speed = WALK + (RUN - WALK) * smooth(0.55, 0.95, push), len = speed * Math.min(1, push * 1.6) * dt, a = Math.atan2(dir[0], -dir[1]);
                // Devant un obstacle, on le longe.
                const turns = [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25];
                for (let k = 0; k < turns.length && !moved; k++) {
                    const l = len * Math.cos(turns[k] * 0.9), dx = Math.sin(a + turns[k]) * l, dz = -Math.cos(a + turns[k]) * l;
                    if (l > 1e-5 && free(w, dx, dz, l)) { w.x += dx; w.z += dz; moved = l; }
                }
                w.yaw += Math.atan2(Math.sin(a - w.yaw), Math.cos(a - w.yaw)) * (1 - Math.exp(-11 * dt));
            }
            const floor = heightAt(w.x, w.z);
            if (jump && w.landed) { w.vy = JUMP; w.landed = false; }
            if (!w.landed || w.y - floor > 1.1) {
                w.landed = false; w.vy -= GRAVITY * dt; w.y += w.vy * dt;
                if (w.y <= floor && w.vy <= 0) { w.y = floor; w.vy = 0; w.landed = true; }
            } else w.y += (floor - w.y) * (1 - Math.exp(-18 * dt));
            w.moved = moved; w.walked += moved;
            return w;
        }
        return { heightAt, step, leap: !!leap };
    }
    const WALK = 7, RUN = 13, JUMP = 14, GRAVITY = 28;
    const walker = (x, z, yaw, y) => ({ x, z, y: y || 0, yaw: yaw || 0, vy: 0, landed: true, moved: 0, walked: 0 });
    // Où l'on arrive en choisissant un mois sur la carte : sur le chemin rond, à l'entrée du mois, tourné vers la suite.
    function entry(place) {
        if (place === 'tower') { const p = toWorld(0, 122, 0); return walker(p[0], p[1], axisOf(0) + Math.PI); }
        if (place === 'adar2') return walker(0, -(BALCONY.u - 14), 0);
        const p = toWorld(place, R.path, -62); return walker(p[0], p[1], axisOf(place) + Math.PI / 2 - 0.35);
    }

    // --- La recherche du 'hamets ------------------------------------------------------------------------------------------------------------------------------
    // `found` : les morceaux trouvés ; `burnt` : ils ont été brûlés.
    const search = () => ({ found: [], burnt: false });
    function pick(s, w) {
        const p = toLocal(0, w.x, w.z), h = HAMETS.find(q => s.found.indexOf(q.id) < 0 && Math.hypot(q.u - p[0], q.v - p[1]) < 2.6);
        if (h) s.found.push(h.id);
        return h || null;
    }
    const complete = s => s.found.length === HAMETS.length;
    // Le morceau le plus proche qui reste : { hamets, distance }.
    function nearest(s, w) {
        const p = toLocal(0, w.x, w.z);
        return HAMETS.filter(q => s.found.indexOf(q.id) < 0).map(q => ({ hamets: q, distance: Math.hypot(q.u - p[0], q.v - p[1]) })).sort((a, b) => a.distance - b.distance)[0] || null;
    }
    // Le lieu de Nissan que l'on a devant soi, ou null.
    function lookAt(w) {
        if (placeOf(w) !== 0) return null;
        const p = toLocal(0, w.x, w.z);
        const near = PLACES.map(q => [q[0], Math.hypot(q[1] - p[0], q[2] - p[1]) / q[3]]).filter(q => q[1] < 1).sort((a, b) => a[1] - b[1])[0];
        return near ? near[0] : null;
    }

    // Le lieu du mois en cours, d'après la date hébraïque ({ month, year }) : le rang du mois, ou 'adar2'.
    function placeOfDate(hebrew) { return hebrew.month === 'AdarII' ? 'adar2' : Math.max(0, MONTHS.findIndex(m => m.id === hebrew.month)); }

    return { TAU, SECTOR, R, MONTHS, BALCONY, TOWER, SEA, NISAN, PLATE, HAMETS, PLACES, SKETCH, RUN, axisOf, angleAt, monthAt, toWorld, toLocal, placeOf, rampAngle, rampY, sheafAngle, omerAt, omerParts, monthGround, ground, solids, world, walker, entry, search, pick, complete, nearest, lookAt, placeOfDate, noise, smooth };
}));
