// =========================================================================
// === TORAHAXE — « LA ROUE DE L'ANNÉE » : LA GÉOGRAPHIE ET LA MARCHE (calculs purs, sans DOM) ===
// =========================================================================
// Elle s'ouvre depuis l'onglet « Jouer » (js/gamesCatalog.js) ou par l'adresse index.html#roue (js/app/home.js). Le décor est dans js/yearWheelScene.js, l'écran dans js/app/year-wheel.js.
//
// Le monde est une roue posée à plat, en coudées : au centre une tour, autour une place, puis douze mois de 30 degrés chacun. Vue du centre, l'année
// va de droite à gauche, comme on écrit l'hébreu ; vue d'en haut, elle tourne à l'inverse d'une montre, à partir du nord : Nissan, « le premier des mois » (Chemot 12:2), puis Iyar… jusqu'à Adar.
//  - Repère du monde : x vers l'est, z vers le sud, y vers le haut. Un cap de 0 regarde vers le nord (-z), et il augmente vers l'est.
//  - Repère d'un mois : u, la distance au centre ; v, l'écart à l'axe du mois (positif vers la droite quand on regarde vers le bord : on arrive du mois d'avant par là, et le mois suivant est à gauche, du côté négatif).
// La tour suit les fêtes de Vayikra 23 : Pessah au pied, une rampe de 49 gerbes pour l'Omer (23:15), Chavouot sur la terrasse,
// une seconde rampe pour les jours de Tichri, du 1 au 22 (23:24-36), une troisième pour 'Hanouka et Pourim, instituées par les Sages, et Chabbat au sommet (js/yearWheelTower.js).
//
// À RELIRE PAR UN RAV : les phrases des mois et des lieux (ui/fr.json et ui/en.js, `yearwheel`), la place des aliments sur le plateau (PLATE), et l'usage des dix morceaux.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.YearWheelCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const TAU = Math.PI * 2, SECTOR = TAU / 12;
    // `wall` : la face du mur qui porte la voie ; on marche jusqu'à elle.
    const R = { plaza: 170, path: 300, edge: 424, wall: 429, rim: 430, out: 456 };
    // Les identifiants sont ceux de js/hebrewCalendarCore.js. `open` : l'écran ou le jeu de l'application qui prolonge le mois.
    const MONTHS = [
        { id: 'Nisan', he: 'ניסן' },
        { id: 'Iyar', he: 'אייר', open: 'openLagBaomer' },
        { id: 'Sivan', he: 'סיון', open: 'openSinaiGame' },
        { id: 'Tamuz', he: 'תמוז', open: 'openTroisSemaines' },
        { id: 'Av', he: 'אב', open: 'openTroisSemaines' },
        { id: 'Elul', he: 'אלול', open: 'openRochHachana' },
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
    const axisOf = i => -(i + 0.5) * SECTOR;
    const angleAt = (x, z) => mod(Math.atan2(x, -z), TAU);
    const monthAt = (x, z) => 11 - Math.floor(angleAt(x, z) / SECTOR) % 12;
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
    // Trois étages, chacun avec une rampe qui en fait presque le tour. L'ouverture qui reste, tournée vers Nissan, montre la porte de Pessah en bas, et le départ des deux autres rampes plus haut.
    // Du dehors vers le centre : la première rampe (r1 à r0), l'Omer ; la terrasse, à la hauteur `top` (r0 à r2) ; la deuxième rampe (r2 à mid), Tichri ; la haute terrasse, à la hauteur `high` (mid à r3) ; la troisième rampe (r3 à inner), 'Hanouka et Pourim ; puis le sommet, à la hauteur `peak`.
    // `scroll` : la hauteur du milieu du Séfer Torah, au-dessus de la table. `flat`, `flat2`, `flat3` : la fin plate de chaque rampe, par où l'on entre à l'étage.
    const GAP = 0.68, TOWER = { inner: 40, r3: 54, mid: 70, r2: 84, r0: 98, r1: 118, top: 62, high: 118, peak: 168, scroll: 203, flat: 0.16, flat2: 0.2, flat3: 0.32, gap: GAP, start: axisOf(0) + GAP / 2, span: TAU - GAP };
    // Le rayon d'un pilier d'angle, aux deux bouts d'un garde-corps.
    const CORNER = 1.35;
    const rampAngle = (x, z) => mod(angleAt(x, z) - TOWER.start, TAU);
    const rampY = a => TOWER.top * clamp(a / (TOWER.span - TOWER.flat), 0, 1), rampY2 = a => TOWER.top + (TOWER.high - TOWER.top) * clamp(a / (TOWER.span - TOWER.flat2), 0, 1), rampY3 = a => TOWER.high + (TOWER.peak - TOWER.high) * clamp(a / (TOWER.span - TOWER.flat3), 0, 1);
    function towerY(r, x, z) {
        if (r < TOWER.inner) return TOWER.peak;
        const a = rampAngle(x, z), on = a < TOWER.span;
        if (r < TOWER.mid) return r < TOWER.r3 && on ? rampY3(a) : TOWER.high;
        if (r < TOWER.r0) return r < TOWER.r2 && on ? rampY2(a) : TOWER.top;
        return on ? rampY(a) : 0;
    }
    // Les gerbes de l'Omer, de 1 à 49, au bord de la rampe.
    const sheafAngle = n => (TOWER.span - TOWER.flat) * n / 50;
    function omerAt(w) {
        const r = Math.hypot(w.x, w.z);
        if (r < TOWER.mid || r > TOWER.r1 || w.y < 0.5) return 0;
        const a = rampAngle(w.x, w.z);
        if (r < TOWER.r0) return r < TOWER.r2 && a < TOWER.span ? 0 : 50;
        return a > TOWER.span ? 0 : clamp(Math.floor(a / (TOWER.span - TOWER.flat) * 50), 0, 50);
    }
    // Les jours de Tichri, de 1 à 22, le long de la deuxième rampe ; et la fête, ou le temps, de chacun.
    function tishriAt(w) {
        const r = Math.hypot(w.x, w.z), a = rampAngle(w.x, w.z);
        return r < TOWER.mid || r > TOWER.r2 || a > TOWER.span || w.y < TOWER.top - 1 ? 0 : clamp(1 + Math.floor(a / (TOWER.span - TOWER.flat2) * 22), 1, 22);
    }
    // Les dix jours de techouva, sur la deuxième rampe : dix cases, du portique de Roch Hachana (jour 1,5) à celui de Kippour (jour 9,5). `first`, `last` : où sont la première et la dixième, en jours de la rampe ; le reste comme `DAY`.
    const CLIMB = { first: 1.95, last: 9.05, end: 9.35, r: (TOWER.mid + TOWER.r2) / 2, wide: 4.2, deep: 4.5, high: 0.3, lamp: 5 };
    const climbAngle = n => TOWER.start + (TOWER.span - TOWER.flat2) * (CLIMB.first + (CLIMB.last - CLIMB.first) * (n - 1) / 9) / 22;
    // La case où l'on est, ou la dernière que l'on a passée (1 à 10) ; 0 avant la première et après la dixième. Et la place des deux flammes d'une case.
    function climbAt(w) {
        if (!tishriAt(w)) return 0; const day = rampAngle(w.x, w.z) / (TOWER.span - TOWER.flat2) * 22;
        return day > CLIMB.end ? 0 : clamp(Math.floor((day - CLIMB.first + 0.25) / (CLIMB.last - CLIMB.first) * 9) + 1, 0, 10);
    }
    const climbLamps = n => [-1, 1].map(c => { const a = climbAngle(n), r = CLIMB.r + c * CLIMB.lamp; return [Math.sin(a) * r, rampY2(a - TOWER.start) + 2.4, -Math.cos(a) * r]; });
    // La soucca que l'on traverse, sur la deuxième rampe : où elle commence et finit, en jours de la rampe. `hutAt` : 1 dedans, puis de moins en moins jusqu'à une vingtaine de coudées, pour la musique.
    const HUT = { from: 15.2, to: 19.4 };
    function hutAt(w) {
        if (!tishriAt(w)) return 0; const day = rampAngle(w.x, w.z) / (TOWER.span - TOWER.flat2) * 22;
        return clamp(1.2 - Math.max(HUT.from - day, day - HUT.to, 0), 0, 1);
    }
    // La troisième rampe : huit 'hanoukiot, une par soir, puis Pourim. `third(f)` : l'angle à la part f de la montée. Une 'hanoukia est contre le mur, à NIGHTS.r du centre ; elle s'allume quand on arrive à NIGHTS.near.
    const NIGHTS = { first: 0.145, step: 0.066, r: 43.4, near: 0.022 }, POURIM = { from: 0.68, to: 0.94, scroll: 0.725 };
    const third = f => TOWER.start + (TOWER.span - TOWER.flat3) * f, nightAngle = n => third(NIGHTS.first + NIGHTS.step * (n - 1));
    // 'pourim', le soir de 'Hanouka (1 à 8), ou 0.
    function thirdAt(w) {
        const r = Math.hypot(w.x, w.z); if (r < TOWER.inner || r > TOWER.r3 || w.y < TOWER.high - 1) return 0;
        const f = rampAngle(w.x, w.z) / (TOWER.span - TOWER.flat3); if (f > POURIM.to) return 0;
        return f >= POURIM.from - 0.015 ? 'pourim' : clamp(Math.floor((f + NIGHTS.near - NIGHTS.first) / NIGHTS.step) + 1, 0, 8);
    }
    // Les flammes du soir n, dans l'ordre où l'on allume : la nouvelle, à gauche, puis les autres vers la droite (Choul'han Aroukh, Ora'h 'Haïm 676:5) ; à la fin, le chamach, plus haut. [x, hauteur], x vers la droite de celui qui regarde.
    const CUPS = [1.95, 1.45, 0.95, 0.45, -0.45, -0.95, -1.45, -1.95];
    const nightFlames = n => CUPS.slice(0, n).reverse().map(x => [x, 4.12]).concat([[0, 4.92]]).map(p => { const a = nightAngle(n), r = NIGHTS.r - p[0]; return [Math.sin(a) * r, rampY3(a - TOWER.start) + p[1], -Math.cos(a) * r]; });
    // La troisième rampe et sa terrasse : 'Hanouka et Pourim, instituées par les Sages.
    const onThird = w => { const r = Math.hypot(w.x, w.z); return r >= TOWER.inner && r < TOWER.mid && w.y > TOWER.high - 1; };
    const TISHRI = [['rosh', 1, 2], ['ten', 3, 9], ['kippur', 10, 10], ['build', 11, 14], ['sukkot', 15, 21], ['atseret', 22, 22]];
    const feastOf = day => (TISHRI.find(f => day >= f[1] && day <= f[2]) || [''])[0];
    // Le sommet : 'peak', le sol ; 'table', sur la table de Chabbat ; '' ailleurs. La table (demi-longueur, demi-largeur, hauteur), dans un repère où +z regarde vers Nissan.
    const TABLE = { x: 22, z: 10, high: 8.6, step: 1.7, steps: 9, wide: 4 };
    function summitAt(w) {
        if (Math.hypot(w.x, w.z) >= TOWER.inner || w.y < TOWER.peak - 1) return '';
        const p = toLocal(0, w.x, w.z); return w.y > TOWER.peak + TABLE.high - 0.6 && Math.abs(p[1]) < TABLE.x + 0.5 && Math.abs(p[0]) < TABLE.z + 0.5 ? 'table' : 'peak';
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
    const HAMETS = [[281, -66], [280, 64], [189, -2], [214, -44], [204, 34], [322, -62], [323, 47], [380, 4], [246, -14], [292, 70]].map((p, k) => ({ id: k, u: p[0], v: p[1] }));
    // Ce que l'on peut regarder de près dans Nissan : [identifiant, u, v, rayon].
    const PLACES = [['sea', 334, 0, 16], ['door', NISAN.door.u, 0, 10], ['basket', 232, -33, 23], ['plate', 226, 31, 25], ['house', 194, -2, 14], ['fire', 264, 0, 9], ['doorpost', 281, -59, 11]];

    // --- Le relief ----------------------------------------------------------------------------------------------------------------------------------------------
    // Le mont Sinaï : une montagne ravinée, en gradins, au sommet arrondi, et assez raide pour qu'on ne puisse pas y monter (« Gardez-vous de gravir la montagne », Chemot 19:12).
    // `edge` : son pied, dans chaque direction. `sinaiRise` : sa hauteur au-dessus du sol, 0 en dehors.
    const SINAI = { u: 374, v: 0, high: 66, edge: a => 46 * (1 + 0.035 * Math.sin(a * 3 + 1.2) + 0.022 * Math.sin(a * 7 + 0.4)) };
    // Av : le Beth Hamikdach de « La montée à Jérusalem », à la moitié de sa taille. `foot` : la distance au centre du pied de ses marches ; `front`, `back`, `wide` : l'esplanade, haute de `floor`.
    // `templeAt` passe des coudées de js/aliyaGameCore.js (la façade à l'est, le sud vers +z) au repère du mois : [u, hauteur, v]. La façade regarde le chemin.
    const TEMPLE = { size: 0.5, foot: 362, floor: 2.2, front: 338.5, back: 422, wide: 29, from: [-76, 138, -317.5] };
    const templeAt = (x, y, z) => [TEMPLE.foot - (x - TEMPLE.from[0]) * TEMPLE.size, TEMPLE.floor + (y - TEMPLE.from[1]) * TEMPLE.size, (TEMPLE.from[2] - z) * TEMPLE.size];
    const ridge = (x, y) => { let s = 0, a = 0.55; for (let k = 0; k < 4; k++) { s += a * (1 - Math.abs(2 * noise(x, y) - 1)); const q = x * 1.62 - y * 1.21; y = x * 1.21 + y * 1.62 + 3.7; x = q + 5.1; a *= 0.5; } return s; };
    function sinaiRise(u, v) {
        const x = u - SINAI.u, y = v - SINAI.v, a = Math.atan2(y, x), q = Math.hypot(x, y) / SINAI.edge(a); if (q >= 1) return 0;
        const k = ridge(x * 0.056 + 12.3, y * 0.056 + 17.9), side = Math.min(1, 4 * q * (1 - q)), S0 = 8.5;
        let h = SINAI.high * (0.93 * Math.pow(1 - Math.pow(q, 1.35), 1.12) + 0.5 * (k - 0.5) * side + 0.08 * side * Math.sin(a * 2 + 2.2));
        const n = Math.floor(h / S0), f = h / S0 - n; h += ((n + smooth(0.2, 0.75, f)) * S0 - h) * 0.55 * smooth(0, 0.15, q);
        return Math.max(0, h * smooth(1, 0.93, q));
    }
    // Éloul : le pupitre du livre des Seli'hot (js/yearWheelMonths.js). `tilt`, `y`, `w`, `z` : la pente de la tablette, la hauteur de son milieu, la moitié de sa largeur et de sa profondeur, avant la mise à l'échelle `size` ; `candle` : où sont les bougies.
    const DESK = { u: 236, v: 0, tilt: 0.84, y: 9.8, w: 11.2, z: 7.6, candle: 13.8, size: 0.8 };
    // L'emprise du pupitre et de ses bougies, avec la largeur des épaules : on en fait le tour, on ne monte pas dessus.
    function atDesk(x, z) { const p = toLocal(5, x, z); const u = Math.abs(p[0] - DESK.u), v = Math.abs(p[1] - DESK.v); return (u < 6.1 * DESK.size + 1.35 && v < (DESK.w + 0.45) * DESK.size + 1) || Math.hypot(u, v - DESK.candle * DESK.size) < 1.9; }
    // Tichri : les dix cases, de la couronne (Roch Hachana) à la balance (Kippour). `dayLine(t)` : le tracé, de 0 (la première case) à 1 (la dixième), à pas égaux : { u, v, yaw }.
    // `DAY` : la moitié de la largeur et de la profondeur d'une case, sa hauteur, et l'écart de ses deux lampes.
    const DAY = { wide: 4.7, deep: 4.5, high: 0.3, lamp: 5.7 }, DAY_NAMES = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳'];
    const dayLine = (function () {
        const u0 = 255.5, u1 = 356.5, side = u => 40 * smooth(u0 + 4, u1 - 6, u), pts = [[u0, 0]], N = 400; let all = 0; const run = [0];
        for (let k = 1; k <= N; k++) { const u = u0 + (u1 - u0) * k / N, v = side(u); all += Math.hypot(u - pts[k - 1][0], v - pts[k - 1][1]); pts.push([u, v]); run.push(all); }
        return t => {
            if (t < 0 || t > 1) { const e = t < 0 ? 0 : N, far = (t < 0 ? t : t - 1) * all; return { u: pts[e][0] + far, v: pts[e][1], yaw: 0 }; }
            let k = 1; while (k < N && run[k] < t * all) k++; const a = pts[k - 1], b = pts[k], f = (t * all - run[k - 1]) / (run[k] - run[k - 1]);
            return { u: a[0] + (b[0] - a[0]) * f, v: a[1] + (b[1] - a[1]) * f, yaw: Math.atan2(b[1] - a[1], b[0] - a[0]) };
        };
    })();
    const DAYS = DAY_NAMES.map((q, k) => dayLine(k / 9));
    // Le jour, de 1 à 10, de la case où l'on se tient ; 0 à côté. `p` : [u, v].
    function dayAt(p) { return 1 + DAYS.findIndex(d => { const u = p[0] - d.u, v = p[1] - d.v, c = Math.cos(d.yaw), s = Math.sin(d.yaw); return Math.abs(u * c + v * s) < DAY.deep + 0.3 && Math.abs(v * c - u * s) < DAY.wide + 0.3; }); }
    // Kislev : le 770 (js/yearWheel770.js), à l'entrée du mois, puisque le 19 vient avant 'Hanouka. Le milieu du pied de sa façade.
    const HOUSE770 = { u: 340, v: 62 };
    // Et la toupie, qui tourne (js/app/year-wheel.js) ; le panier de beignets.
    const SEVIVON = { u: 254, v: 34 }, DONUTS = { u: 274, v: -14 };
    // La banderole de Pessa'h, au mur de la maison ouverte (js/yearWheelScene.js, `court`) ; `uv` : sa place sur l'image des photos.
    const BANNER = { w: 18, h: 2.7, uv: [0.4, 652 / 2032, 1, 768 / 2032] };
    // L'image des photos, en points ; sous les photos, l'enseigne de 'Hanouka et la Méguila de la tour (js/yearWheelTower.js).
    const PHOTO = { w: 1280, h: 2032 }, HANOUKA = { w: 9, h: 2.7, uv: [0, 772 / 2032, 400 / 1280, 892 / 2032] }, MEGUILA = { w: 30, h: 6, uv: [0, 896 / 2032, 1, 1152 / 2032] };
    // Iyar, dans l'ordre des jours : le drapeau d'Israël (le 5) près de la porte par où l'on arrive de Nissan, la table de Pessah Chéni (le 14) au milieu du mois.
    const FLAG = { u: 326, v: 52 }, SECOND = { u: 322, v: 4 };
    // Tamouz : le panneau du 3 (js/yearWheelMonths.js), tout au début du mois, près de la porte par où l'on arrive de Sivan. Tourné vers elle et vers le chemin rond.
    const HILOULA = { u: 319, v: 69, yaw: -0.5, w: 7.2, h: 10.8, low: 2.6, uv: [0, 0, 0.4, 768 / 2032] };
    // Tichri : la soucca (js/yearWheelScene.js), son milieu et la moitié de sa profondeur et de sa largeur ; à côté, le panneau des quatre espèces. `uv` : la part de l'image commune qui revient à chaque panneau.
    const SOUCCA = { u: 372, v: -44, deep: 10, wide: 13 }, SPECIES = { u: 361, v: -73, yaw: -0.35, w: 10.8, h: 9.15, low: 2.6, uv: [0.4, 0, 1, 651 / 2032] };
    // Les sols, les tapis et les socles posés à plat : la terre s'aplanit dessous, sinon elle passe au travers. [mois, u, v, moitié de la profondeur, moitié de la largeur].
    const FLAT = [[0, NISAN.court.u, NISAN.court.v, 11, 14], [0, 232, -31, 12, 12], [4, 378, 0, 48, 30], [7, 252, -58, 10, 10], [8, 240, 0, 10, 10], [10, 240, 0, 7, 12], [8, SEVIVON.u - 2, SEVIVON.v + 2, 9, 9], [8, DONUTS.u, DONUTS.v, 7, 7], [9, 204, 24, 8, 8], [11, 262, 48, 12, 10], [5, 236, 0, 8, 14], [6, 406, 0, 9, 9], [8, HOUSE770.u + 4, HOUSE770.v, 14, 20], [3, HILOULA.u - 1, HILOULA.v, 6, 6], [6, SOUCCA.u, SOUCCA.v, 12, 16], [6, SPECIES.u - 1, SPECIES.v, 5, 8]].concat(DAYS.map(d => [6, d.u, d.v, 7, 7.5]));
    // La musique de Souccot, de 0 à 1 : elle commence à une vingtaine de coudées de la soucca, et elle est entière à cinq. `p` : [u, v].
    const nearSoucca = p => smooth(22, 5, Math.hypot(Math.max(0, Math.abs(p[0] - SOUCCA.u) - SOUCCA.deep), Math.max(0, Math.abs(p[1] - SOUCCA.v) - SOUCCA.wide)));
    // Les mois dont le décor a changé de côté quand l'année est passée de droite à gauche : leur relief a suivi, si bien que chaque objet a gardé son sol. Nissan, Sivan et Éloul n'ont pas bougé.
    const TURNED = [1, 3, 4, 6, 7, 8, 9, 10, 11];
    // Le ruisseau de Chevat : de sa source, au pied du mur, jusqu'à sa mare, devant l'amandier. `half` : la demi-largeur de l'eau ; `deep` : sa hauteur au-dessus du sol, entre deux berges.
    const BROOK = { i: 10, bends: [[409, 84], [403, 80], [395, 73.5], [385, 68.5], [373, 65], [361, 58], [351, 47], [344, 35], [338, 22], [332, 10]], pond: [329, 1], r: 7.5, half: 1.9, deep: 0.16 };
    // À quelle distance de l'eau : négatif dans l'eau ; et le chemin parcouru depuis la source.
    function brook(u, v) {
        let best = 1e9, along = 0, s = 0; const B = BROOK.bends;
        for (let k = 0; k < B.length - 1; k++) { const du = B[k + 1][0] - B[k][0], dv = B[k + 1][1] - B[k][1], l = Math.hypot(du, dv), t = Math.max(0, Math.min(1, ((u - B[k][0]) * du + (v - B[k][1]) * dv) / (l * l))), d = Math.hypot(u - B[k][0] - du * t, v - B[k][1] - dv * t); if (d < best) { best = d; along = s + t * l; } s += l; }
        const stream = best - BROOK.half - 0.3 * Math.sin(along * 0.37) - 0.2 * Math.sin(along * 0.9), p = Math.hypot(u - BROOK.pond[0], v - BROOK.pond[1]), pond = p - BROOK.r - 0.5 * Math.sin(Math.atan2(v - BROOK.pond[1], u - BROOK.pond[0]) * 3);
        // Là où le ruisseau entre dans la mare, les deux bords se rejoignent en arrondi.
        const k = 2.5, h = Math.max(0, Math.min(1, 0.5 + (pond - stream) / (2 * k))); return [pond + (stream - pond) * h - k * h * (1 - h), pond < stream ? s + Math.max(0, BROOK.r - p) : along];
    }
    // Le chemin rond, les bords de chaque mois et l'entrée sur la place restent plats.
    function relief(i, u, v) {
        const half = u * Math.tan(SECTOR / 2);
        const free = smooth(9, 30, Math.abs(u - R.path)) * smooth(0, 14, u - R.plaza) * smooth(0, 14, R.edge - u) * smooth(0, 22, half - Math.abs(v));
        let h = free * noise(u / 21 + i * 7, (TURNED.indexOf(i) >= 0 ? -v : v) / 21 + i * 3) * (i === 0 ? 0.7 : 1);
        if (i === BROOK.i) h *= smooth(9, 22, brook(u, v)[0]);
        FLAT.forEach(q => { if (q[0] === i) h *= smooth(0, 7, Math.max(Math.abs(u - q[1]) - q[3], Math.abs(v - q[2]) - q[4])); });
        return h;
    }
    // Le sol est dessiné en facettes (js/yearWheelScene.js, `soil`) : on marche, et l'on pose les objets, sur ces mêmes facettes, sinon les pieds s'enfoncent là où une facette passe au-dessus d'un creux.
    // GRID(i) : le nombre de carreaux du mois, du centre vers le bord et d'une porte à l'autre. La hauteur de chaque coin n'est calculée qu'une fois.
    const GRID = i => (i === 0 || i === 2 ? [62, 46] : [40, 28]), corners = {};
    function monthGround(i, u, v) {
        const [nu, nv] = GRID(i), at = (a, b) => { const r = R.plaza + (R.rim - R.plaza) * a / nu, t = SECTOR * (b / nv - 0.5); return [r * Math.cos(t), r * Math.sin(t)]; };
        const a = (Math.hypot(u, v) - R.plaza) / (R.rim - R.plaza) * nu, b = (Math.atan2(v, u) / SECTOR + 0.5) * nv; let h;
        if (a < 0 || a > nu || b < 0 || b > nv) h = relief(i, u, v);
        else {
            const a0 = Math.min(nu - 1, Math.floor(a)), b0 = Math.min(nv - 1, Math.floor(b)), all = corners[i] || (corners[i] = new Float64Array((nu + 1) * (nv + 1)).fill(NaN));
            const high = (x, y) => { const n = x * (nv + 1) + y; if (Number.isNaN(all[n])) { const w = at(x, y); all[n] = relief(i, w[0], w[1]); } return all[n]; };
            // Chaque carreau est coupé en deux, de son premier coin au coin opposé ; `o` : le troisième coin de la moitié où l'on est.
            const p = at(a0, b0), q = at(a0 + 1, b0 + 1), o = (q[0] - p[0]) * (v - p[1]) - (q[1] - p[1]) * (u - p[0]) > 0 ? [a0, b0 + 1] : [a0 + 1, b0], c = at(o[0], o[1]);
            const d = (q[1] - c[1]) * (p[0] - c[0]) + (c[0] - q[0]) * (p[1] - c[1]), s = ((q[1] - c[1]) * (u - c[0]) + (c[0] - q[0]) * (v - c[1])) / d, t = ((c[1] - p[1]) * (u - c[0]) + (p[0] - c[0]) * (v - c[1])) / d;
            h = s * high(a0, b0) + t * high(a0 + 1, b0 + 1) + (1 - s - t) * high(o[0], o[1]);
        }
        // Le mont Sinaï : assez raide pour qu'on ne puisse pas y monter (« Gardez-vous de gravir la montagne », Chemot 19:12).
        return i === 2 ? h + sinaiRise(u, v) : h;
    }
    // 'Hechvan : deux champs labourés, de part et d'autre d'un sentier d'herbe. Les sillons sont à FIELD.step coudées l'un de l'autre, et les graines de la quête tombent au fond (js/yearWheelQuests.js).
    // tilth(u, v) : la hauteur de la terre retournée au-dessus du sol du mois ; négative hors des champs, où elle rentre sous l'herbe.
    const FIELD = { u0: 334.8, u1: 396.4, first: 338.5, step: 2.25, plots: [[-72, -4.5], [0.5, 72]] };
    function tilth(u, v) {
        const edge = Math.max(...FIELD.plots.map(p => Math.min(v - p[0], p[1] - v, u - FIELD.u0, FIELD.u1 - u))) + 0.9 * (noise(u / 5 + 40, v / 5) - 0.5), wave = 0.25 * Math.sin(v / 17);
        const ridge = 0.5 - 0.5 * Math.cos((u - wave - FIELD.first) / FIELD.step * TAU);
        return -0.3 + smooth(0, 1.7, edge) * (0.4 + ridge * (0.26 + 0.16 * noise(u / 1.3, v / 2.1)));
    }
    // Le joint de laiton entre deux mois : [distance au milieu, hauteur]. On marche dessus : le dessin (js/yearWheelScene.js, `soil`) et le sol suivent ce même profil.
    const JOINT = [[0, 0.22], [0.45, 0.2], [0.7, 0.1], [0.8, -0.03]];
    function joint(d) { for (let k = 1; k < JOINT.length; k++) { const a = JOINT[k - 1], b = JOINT[k]; if (d <= b[0]) return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return -1; }
    function ground(x, z) {
        const r = Math.hypot(x, z);
        if (r < TOWER.r1) return towerY(r, x, z);
        if (r < R.plaza || r > R.wall) return 0;
        const i = monthAt(x, z), p = toLocal(i, x, z);
        return Math.max(monthGround(i, p[0], p[1]), joint(Math.abs(p[0] * Math.sin(SECTOR / 2) - Math.abs(p[1]) * Math.cos(SECTOR / 2))));
    }

    // --- Ce qui arrête le marcheur ----------------------------------------------------------------------------------------------------------------------
    // Les objets ne sont pas décrits deux fois : `world.bake(forme, cap)` lit les triangles dessinés (js/yearWheelScene.js) et note, par carreau de CELL coudée, les
    // hauteurs qu'ils occupent. Tout ce que l'on voit est donc solide, sauf ce que le décor déclare souple (`soft` : l'herbe, les roseaux, les étoffes légères).
    // La mer : deux masses d'eau, de part et d'autre du passage.
    // Le pied du mont Sinaï : une limite que l'on ne franchit pas (Chemot 19:12).
    const onSinai = (u, v) => Math.hypot(u - SINAI.u, v - SINAI.v) < 42;
    function inSea(u, v) { return u > SEA.u0 + 2 && Math.abs(v) > SEA.half - 1.5 && Math.abs(v) < SEA.wide; }

    const CELL = 0.5, SIDE = 2048, STEP_UP = 1.05, TALL = 2.8, WIDE = 0.75;
    const cellKey = (x, z) => (Math.floor(x / CELL) + SIDE / 2) * SIDE + Math.floor(z / CELL) + SIDE / 2;
    const RING = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.sin(k * TAU / 8) * WIDE, Math.cos(k * TAU / 8) * WIDE]);
    function world(leap) {
        // Le relief seul, sans les objets.
        function heightAt(x, z) {
            const r = Math.hypot(x, z);
            if (r > R.wall) {
                // Le plancher du balcon passe sous le bord de la roue, qui est plein : à côté du passage, on s'arrête à sa face.
                const free = leap && ((r > R.out && Math.hypot(x, z + BALCONY.u) < BALCONY.r - 2) || (Math.abs(x) < BALCONY.door - 1 && z < 0 && r < BALCONY.u));
                if (!free) return 99;
            }
            let h = ground(x, z);
            if (r > R.plaza && r <= R.wall && monthAt(x, z) === 0) { const p = toLocal(0, x, z); if (inSea(p[0], p[1])) h = SEA.high; }
            if (r > R.path && r <= R.wall && monthAt(x, z) === 2) { const p = toLocal(2, x, z); if (onSinai(p[0], p[1])) h = Math.max(h, 40); }
            return h;
        }
        // Les murs et les garde-corps de la tour, avec la largeur des épaules.
        function rail(x, z, y) {
            const r = Math.hypot(x, z); if (r > TOWER.r1 + 4) return r > 200 && r < 270 && atDesk(x, z);
            const a = rampAngle(x, z);
            // `r0`, `r1` : le bord intérieur et le bord extérieur d'une rampe ; `high` : l'étage où elle mène ; `post` : ses deux bornes.
            const tier = (r0, r1, high, flat, post) => {
                if (high < TOWER.peak && y > high - 1.2 && [TOWER.span, TOWER.span - flat].some(q => { const g = q + TOWER.start; return Math.hypot(x - Math.sin(g) * (r0 - 0.4), z + Math.cos(g) * (r0 - 0.4)) < CORNER + 0.6; })) return true;
                if (r > r0 - 1.6 && r < r0 + 1) return y < high - 1.2 || !(a > TOWER.span - flat + 0.02 && a < TOWER.span - 0.03);
                if (a < TOWER.span && r > r1 - 1.7 && r < r1 + 1.5) return true;
                if (r > r0 && r < r1 && Math.abs(a - TOWER.span) * r < 1.4) return true;
                return [0, TOWER.span].some(q => { const g = q + TOWER.start; return Math.hypot(x - Math.sin(g) * r1, z + Math.cos(g) * r1) < post; });
            };
            return tier(TOWER.r0, TOWER.r1, TOWER.top, TOWER.flat, 3.4) || tier(TOWER.mid, TOWER.r2, TOWER.high, TOWER.flat2, 2.7) || tier(TOWER.inner, TOWER.r3, TOWER.peak, TOWER.flat3, 2.6);
        }
        // Le vide se mesure de sol à sol : en l'air, on continue d'avancer. Au sommet, on peut sauter de la table : on retombe sur le sol du sommet.
        const cliff = (w, x, z, floorAt) => { if (Math.hypot(w.x, w.z) >= TOWER.r1 + 1) return false; const under = floorAt(x, z, w.y); return !(under >= TOWER.peak - 0.1 || floorAt(w.x, w.z, w.y) - under <= 1.6); };
        return Object.assign(walking({ heightAt, rail, cliff, lid: (x, z) => (Math.hypot(x, z) < TOWER.r1 + 4 ? TOWER.peak + 30 : 13) }), { leap: !!leap });
    }
    // La marche, dans n'importe quel monde (la roue, ou l'Égypte de js/egyptGameCore.js). `o` : { heightAt(x, z) : le relief seul ; rail(x, z, y) : un garde-corps ? ; cliff(w, x, z, floorAt) : un vide où l'on ne tombe pas ? ; lid(x, z) : la hauteur au-dessus de laquelle on ne note plus rien }.
    function walking(o) {
        const cells = new Map(), heightAt = o.heightAt, rail = o.rail || (() => false);
        // Note une forme : tournée de `yaw` et posée en `at` : `mesh.v` (14 nombres par sommet), `mesh.i` ; `mesh.hard` : le premier indice qui compte (avant, c'est le sol) ; `mesh.soft` : [[début, fin], …].
        function bake(mesh, yaw, at) {
            const s = Math.sin(yaw || 0), c = Math.cos(yaw || 0), v = mesh.v, o3 = at || [0, 0, 0], soft = mesh.soft || [], p = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
            const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
            let n = 0;
            for (let k = mesh.hard || 0; k < mesh.i.length; k += 3) {
                if (n < soft.length && k >= soft[n][0]) { k = soft[n++][1] - 3; continue; }
                for (let q = 0; q < 3; q++) { const o = mesh.i[k + q] * 14; p[q][0] = v[o] * c - v[o + 2] * s + o3[0]; p[q][1] = v[o + 1] + o3[1]; p[q][2] = v[o] * s + v[o + 2] * c + o3[2]; }
                const low = Math.min(p[0][1], p[1][1], p[2][1]), lid = o.lid ? o.lid(p[0][0], p[0][2]) : 13;
                if (low > lid || Math.max(p[0][1], p[1][1], p[2][1]) < 0) continue;
                // On part du plus petit côté, puis on tire des traits vers le sommet d'en face.
                const d = [len(p[0], p[1]), len(p[1], p[2]), len(p[2], p[0])], f = d[0] <= d[1] && d[0] <= d[2] ? 0 : d[1] <= d[2] ? 1 : 2, a = p[f], b = p[(f + 1) % 3], e = p[(f + 2) % 3], nu = Math.ceil(d[f] / 0.4), nv = Math.ceil(Math.max(d[(f + 1) % 3], d[(f + 2) % 3]) / 0.4);
                for (let i = 0; i <= nu; i++) {
                    const t = nu ? i / nu : 0, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
                    for (let j = 0; j <= nv; j++) { const q = nv ? j / nv : 0, h = y + (e[1] - y) * q; if (h > 0 && h < lid) note(x + (e[0] - x) * q, h, z + (e[2] - z) * q); }
                }
            }
        }
        // Un carreau : [bas, haut, bas, haut…]. Deux morceaux séparés de moins d'une coudée n'en font qu'un.
        function note(x, y, z) {
            const key = cellKey(x, z), list = cells.get(key);
            if (!list) { cells.set(key, [y, y]); return; }
            for (let k = 0; k < list.length; k += 2) if (y > list[k] - 1 && y < list[k + 1] + 1) { if (y < list[k]) list[k] = y; else if (y > list[k + 1]) list[k + 1] = y; return; }
            list.push(y, y);
        }
        // Le sol sous les pieds, objets compris : le plus haut que l'on puisse atteindre d'un pas depuis la hauteur y.
        function floorAt(x, z, y) {
            let h = heightAt(x, z);
            for (let a = -1; a < 2; a += 2) for (let b = -1; b < 2; b += 2) { const list = cells.get(cellKey(x + a * 0.2, z + b * 0.2)); if (list) for (let k = 1; k < list.length; k += 2) if (list[k] > h && list[k] <= y + STEP_UP) h = list[k]; }
            return h;
        }
        // Les objets que toucherait un corps large de deux WIDE et haut de TALL : { n : combien de carreaux, x, z : vers où s'écarter }.
        const touch = { n: 0, x: 0, z: 0 };
        function touching(x, z, y) {
            touch.n = touch.x = touch.z = 0;
            for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
                const cx = (Math.floor(x / CELL) + a + 0.5) * CELL, cz = (Math.floor(z / CELL) + b + 0.5) * CELL, dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
                if (d > WIDE + 0.15) continue;
                const list = cells.get(cellKey(cx, cz)); if (!list) continue;
                for (let k = 0; k < list.length; k += 2) if (list[k + 1] > y + STEP_UP && list[k] < y + TALL) { touch.n++; touch.x += dx / (d + 0.1); touch.z += dz / (d + 0.1); break; }
            }
            return touch.n;
        }
        // Y a-t-il un objet à ce point ? Pour la caméra.
        function solidAt(x, y, z) { const list = cells.get(cellKey(x, z)); if (list) for (let k = 0; k < list.length; k += 2) if (y > list[k] - 0.5 && y < list[k + 1] + 0.5) return true; return false; }
        const rises = (x, z, y) => RING.some(q => heightAt(x + q[0], z + q[1]) - y > 1.5);
        // Sur une marche, le corps monte ou descend en douceur (w.y) ; les pieds, eux, y sont déjà.
        const feetAt = (w, x, z) => { if (!w.landed) return w.y; const f = floorAt(x, z, w.y); return w.y - f > 1.1 ? w.y : f; }, feet = w => feetAt(w, w.x, w.z);
        // Peut-on aller là ? Pas plus haut qu'une marche, pas dans un objet ; et sur la tour, pas de chute dans le vide. `now` : ce que l'on touche déjà, si l'on est coincé.
        function free(w, x, z, now) {
            const y = feetAt(w, x, z);
            if (heightAt(x, z) - w.y > STEP_UP || (rail(x, z, w.y) && !now.rail) || (rises(x, z, w.y) && !now.rises)) return false;
            if (touching(x, z, y) > now.n) return false;
            return !(o.cliff && o.cliff(w, x, z, floorAt));
        }
        // Un pas de `dt` secondes. `wish` : [x, z] de longueur 0 à 1 dans le repère du monde ; `jump` : on vient de demander un saut.
        // L'élan : en l'air, on garde sa course même si l'on lâche la manette ; et l'on saute encore vers l'avant juste après l'avoir lâchée (une main, ou une souris, ne peut pas tenir
        // la manette et toucher « Sauter » en même temps).
        function step(w, wish, dt, jump) {
            const held = Math.hypot(wish[0], wish[1]) > 0.05;
            if (held) { w.run = [wish[0], wish[1]]; w.idle = 0; } else w.idle += dt;
            if (w.landed) w.leap = !!jump && !!w.run && w.idle < GRACE; else if (held) w.leap = true;
            const dir = !held && w.leap ? w.run : wish, push = Math.hypot(dir[0], dir[1]);
            let moved = 0;
            const now = { n: touching(w.x, w.z, feet(w)), rail: rail(w.x, w.z, w.y), rises: rises(w.x, w.z, w.y) };
            // Pris dans un objet (en retombant d'un saut) : on s'en écarte.
            if (now.n) { const d = Math.hypot(touch.x, touch.z) || 1, x = w.x + touch.x / d * 9 * dt, z = w.z + touch.z / d * 9 * dt; if (heightAt(x, z) - w.y < STEP_UP && !rail(x, z, w.y)) { w.x = x; w.z = z; now.n = touching(x, z, feet(w)); } }
            if (push > 0.05) {
                const speed = WALK + (RUN - WALK) * smooth(0.55, 0.95, push), len = speed * Math.min(1, push * 1.6) * dt, a = Math.atan2(dir[0], -dir[1]);
                // Devant un obstacle, on le longe.
                const turns = [0, 0.4, -0.4, 0.8, -0.8, 1.15, -1.15, 1.45, -1.45];
                for (let k = 0; k < turns.length && !moved; k++) {
                    const l = len * Math.max(0.2, Math.cos(turns[k] * 0.9)), x = w.x + Math.sin(a + turns[k]) * l, z = w.z - Math.cos(a + turns[k]) * l;
                    if (free(w, x, z, now)) { w.x = x; w.z = z; moved = l; }
                }
                w.yaw += Math.atan2(Math.sin(a - w.yaw), Math.cos(a - w.yaw)) * (1 - Math.exp(-11 * dt));
            }
            const floor = floorAt(w.x, w.z, w.y);
            if (jump && w.landed) { w.vy = JUMP; w.landed = false; }
            if (!w.landed || w.y - floor > 1.1) {
                w.landed = false; w.vy -= GRAVITY * dt; w.y += w.vy * dt;
                if (w.y <= floor && w.vy <= 0) { w.y = floor; w.vy = 0; w.landed = true; }
            } else w.y += (floor - w.y) * (1 - Math.exp(-18 * dt));
            w.moved = moved; w.walked += moved;
            return w;
        }
        // Une personne se tient là : on s'en écarte au lieu de passer au travers.
        function nudge(w, x, z, r) {
            const dx = w.x - x, dz = w.z - z, d = Math.hypot(dx, dz); if (d >= r || d < 1e-6) return;
            const nx = x + dx / d * r, nz = z + dz / d * r; if (free(w, nx, nz, { n: 0 })) { w.x = nx; w.z = nz; }
        }
        return { heightAt, floorAt, touching, inside: w => touching(w.x, w.z, feet(w)) > 0, solidAt, step, nudge, bake, cells };
    }
    const WALK = 7, RUN = 13, JUMP = 14, GRAVITY = 28, GRACE = 1.2;
    const walker = (x, z, yaw, y) => ({ x, z, y: y || 0, yaw: yaw || 0, vy: 0, landed: true, moved: 0, walked: 0, run: null, idle: 9, leap: false });
    // Où l'on arrive en choisissant un mois sur la carte : sur le chemin rond, à l'entrée du mois, tourné vers la suite.
    function entry(place) {
        if (place === 'tower') { const p = toWorld(0, TOWER.r1 + 26, 0); return walker(p[0], p[1], axisOf(0) + Math.PI); }
        // Au sommet, sous la porte de Chabbat, tourné vers la table.
        if (place === 'peak') { const a = TOWER.start + TOWER.span - TOWER.flat3 / 2; return walker(Math.sin(a) * 23, -Math.cos(a) * 23, a + Math.PI, TOWER.peak); }
        if (place === 'adar2') return walker(0, -(BALCONY.u - 14), 0);
        const p = toWorld(place, R.path, 62); return walker(p[0], p[1], axisOf(place) - Math.PI / 2 + 0.35);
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

    // Les 54 noms des parachiot, sous les photos : cinq par rang.
    const CELL_NAME = { w: 256, h: 80, top: 1152 }, parachaCell = n => { const x = n % 5 * CELL_NAME.w, y = CELL_NAME.top + Math.floor(n / 5) * CELL_NAME.h; return [(x + 2) / PHOTO.w, (y + 1) / PHOTO.h, (x + CELL_NAME.w - 2) / PHOTO.w, (y + CELL_NAME.h - 1) / PHOTO.h]; };

    // --- Le train des parachiot ---------------------------------------------------------------------------------------------------------------------------
    // Une voie sur le dessus du bord, dans le sens de l'année. Chaque paracha a son arrêt, dans le mois où on la lit en général : le mois le plus fréquent dans data/torah/calendar.json (diaspora, 2025 à 2036).
    // Va'éra tombe aussi souvent en Tévet qu'en Chevat : elle est rangée en Tévet, avec Chemot. Vézot Haberakha se lit à Sim'hat Torah, en Tichri.
    const BOOKS = [{ he: 'בראשית', color: '#2f7a4c' }, { he: 'שמות', color: '#a5342c' }, { he: 'ויקרא', color: '#2a5da6' }, { he: 'במדבר', color: '#b9691a' }, { he: 'דברים', color: '#67438f' }];
    // [nom, rang du mois], livre par livre.
    const PARACHOT = [[
        ['בראשית', 6], ['נח', 7], ['לך לך', 7], ['וירא', 7], ['חיי שרה', 7], ['תולדות', 8], ['ויצא', 8], ['וישלח', 8], ['וישב', 8], ['מקץ', 9], ['ויגש', 9], ['ויחי', 9]
    ], [
        ['שמות', 9], ['וארא', 9], ['בא', 10], ['בשלח', 10], ['יתרו', 10], ['משפטים', 10], ['תרומה', 11], ['תצוה', 11], ['כי תשא', 11], ['ויקהל', 11], ['פקודי', 11]
    ], [
        ['ויקרא', 0], ['צו', 0], ['שמיני', 0], ['תזריע', 1], ['מצורע', 1], ['אחרי מות', 1], ['קדשים', 1], ['אמור', 1], ['בהר', 1], ['בחקתי', 1]
    ], [
        ['במדבר', 2], ['נשא', 2], ['בהעלותך', 2], ['שלח', 2], ['קרח', 3], ['חקת', 3], ['בלק', 3], ['פינחס', 3], ['מטות', 3], ['מסעי', 3]
    ], [
        ['דברים', 4], ['ואתחנן', 4], ['עקב', 4], ['ראה', 4], ['שפטים', 5], ['כי תצא', 5], ['כי תבוא', 5], ['נצבים', 5], ['וילך', 5], ['האזינו', 6], ['וזאת הברכה', 6]
    ]].flatMap((list, book) => list.map(p => ({ he: p[0], month: p[1], book })));
    // `open` : les mois dont les arrêts sont construits. `r`, `y` : le milieu de la voie et le dessus des rails ; `wagon` : d'un wagon au suivant ; `head` : du milieu du train au milieu de la locomotive.
    const RIM_TOP = 6.6, TRAIN = { r: 436, y: RIM_TOP + 0.45, gauge: 1.3, wagon: 9.6, head: 24.6, fast: 14, pull: 3, rest: 3, open: MONTHS.map((m, i) => i) };
    // Les arrêts d'un mois, dans l'ordre de l'année, de droite à gauche, de part et d'autre de la grande plaque du mois : { n : la paracha, v : l'angle depuis l'axe du mois, w : la largeur du panneau }. En Tichri, Béréchit vient après Vézot Haberakha. De part et d'autre du passage d'Adar II, entre Adar et Nissan, les quais s'écartent.
    function stopsOf(i) {
        const all = PARACHOT.map((p, n) => n).filter(n => PARACHOT[n].month === i); if (i === 6) all.push(all.shift());
        const half = i === 0 ? 1 : Math.ceil(all.length / 2), from = i === 0 ? 66 : i === 2 ? 68 : 37;   // en Nissan et en Sivan, de part et d'autre de la mer et du mont Sinaï, qui les cacheraient
        return all.map((n, k) => { const right = k < half, to = i === (right ? 0 : 11) ? 100 : 112, many = right ? half : all.length - half, q = right ? k : k - half, step = (to - from) / many; return { n, v: ((right ? to : -from) - step * (q + 0.5)) / 440, w: Math.min(24, step - 2.4) }; });
    }
    const STOPS = [].concat(...TRAIN.open.map(i => stopsOf(i).map(q => ({ n: q.n, a: mod(axisOf(i) + q.v, TAU) }))));
    // Le premier arrêt d'un mois : le train en part quand on entre dans la roue.
    const firstStop = i => STOPS.findIndex(s => PARACHOT[s.n].month === i);
    // La marche du train : { a : l'angle de son milieu, v : sa vitesse, rest : ce qui reste d'arrêt, next : l'arrêt qui vient }. Il ralentit avant chaque arrêt, attend, puis repart.
    const train = k => ({ a: STOPS[k || 0].a, v: 0, rest: TRAIN.rest, next: ((k || 0) + 1) % STOPS.length });
    // La ligne expresse ne s'arrête qu'à la première paracha de chaque livre : Béréchit, Chemot, Vayikra, Bamidbar, Devarim. `bookStop` : le premier de ces arrêts, à partir de l'arrêt k.
    const EXPRESS = { fast: 32, pull: 6 }, opens = k => { const n = STOPS[k].n; return n === 0 || PARACHOT[n].book !== PARACHOT[n - 1].book; };
    const bookStop = k => { while (!opens(k)) k = (k + 1) % STOPS.length; return k; };
    // On passe d'une marche à l'autre, même en roulant : le prochain arrêt est toujours assez loin pour freiner.
    function express(t, on) {
        if (!!t.express === on) return t; t.express = on; if (on) { t.next = bookStop(t.next); t.rest = Math.min(t.rest, 0.8); return t; }
        const need = t.v * t.v / (2 * TRAIN.pull) + 1; t.next = STOPS.map((s, k) => [mod(t.a - s.a, TAU) * TRAIN.r, k]).filter(p => p[0] > need).sort((p, q) => p[0] - q[0])[0][1]; return t;
    }
    function ride(t, dt) {
        if (t.rest > 0) { t.rest -= dt; return t; }
        const left = mod(t.a - STOPS[t.next].a, TAU) * TRAIN.r;
        // En express, il va plus vite et freine plus fort ; de retour à la marche ordinaire, il ralentit en douceur.
        const fast = t.express ? EXPRESS.fast : TRAIN.fast, pull = t.express ? EXPRESS.pull : TRAIN.pull;
        t.v = Math.min(t.v > fast ? Math.max(fast, t.v - pull * dt) : Math.min(fast, t.v + pull * dt), Math.sqrt(2 * pull * left) + 0.05);
        if (left <= Math.max(0.05, t.v * dt)) { t.a = STOPS[t.next].a; t.v = 0; t.rest = TRAIN.rest; t.next = (t.next + 1) % STOPS.length; if (t.express) t.next = bookStop(t.next); } else t.a = mod(t.a - t.v * dt / TRAIN.r, TAU);
        return t;
    }
    // Les noms des parachiot en lettres latines, tels qu'on les lit partout dans l'application (data/torah/parashot.json).
    const PARACHA_NAMES = ['Béréchit', "Noa'h", 'Lekh Lekha', 'Vayéra', 'Hayé Sara', 'Toledot', 'Vayétsé', "Vayichla'h", 'Vayéchev', 'Miqqets', 'Vayigach', "Vayé'hi", 'Chemot', "Va'éra", 'Bo', "Béchalla'h", 'Yitro', 'Michpatim', 'Térouma', 'Tétsavé', 'Ki Tissa', 'Vayaqhel', 'Pekoudé', 'Vayikra', 'Tsav', 'Chemini', 'Tazria', 'Metsora', "A'hare Mot", 'Qedoshim', 'Emor', 'Béhar', 'Béhoukotaï', 'Bamidbar', 'Nasso', "Béha'alotekha", "Chela'h", "Qora'h", "'Houqat", 'Balaq', "Pinh'as", 'Matot', 'Masé', 'Devarim', "Va'et'hanan", 'Ékev', "Ré'é", 'Choftim', 'Ki Tetsé', 'Ki Tavo', 'Nitsavim', 'Vayélekh', "Ha'azinou", 'Vézot Ha-Bérakha'];
    const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    // L'arrêt devant lequel on se tient, au pied du bord : son rang dans STOPS, ou -1.
    function stopNear(w) { const r = Math.hypot(w.x, w.z); return r < R.wall - 36 || r > R.wall ? -1 : STOPS.findIndex(s => apart(s.a, angleAt(w.x, w.z)) * TRAIN.r < 13); }
    // Est-on au pied du mur, même entre deux arrêts ? On y propose aussi le train. Devant le passage d'Adar II, non.
    const byTrack = w => { const r = Math.hypot(w.x, w.z); return r > R.wall - 20 && r <= R.wall && (Math.abs(w.x) > 16 || w.z > 0); };
    // L'arrêt le plus proche d'un angle.
    const nearestStop = a => STOPS.reduce((best, s, k) => (apart(s.a, a) < apart(STOPS[best].a, a) ? k : best), 0);
    // Ce que l'on annonce à bord : { stop : le train est-il à l'arrêt ?, n : la paracha où il est, ou celle qui vient }.
    const announce = t => { const stop = t.v === 0 && t.rest > 0; return { stop, n: STOPS[stop ? nearestStop(t.a) : t.next].n }; };
    // La place du joueur : le banc de derrière du deuxième wagon. `ahead` : à quelle distance devant le milieu du train ; `y` : le dessous du personnage assis ; `s` : sa taille.
    const SEAT = { bench: 3.2, floor: 2.45, back: -1.2, front: 2.1, first: TRAIN.head - 10.3, ahead: TRAIN.head - 10.3 - TRAIN.wagon - 1.2, s: 0.86 };
    const seatY = s => TRAIN.y + SEAT.bench - 1.25 * s;
    // Où l'on descend : au pied du bord, à la hauteur du train, sur un sol plat et libre, dans le même mois.
    function landing(at, a) {
        const month = monthAt(Math.sin(a) * 400, -Math.cos(a) * 400), spots = []; for (let r = R.edge - 7; r > R.plaza + 40; r -= 3) for (let d = -60; d <= 60; d += 3) spots.push([R.edge - 7 - r + Math.abs(d) * 0.8, r, d]);
        const free = (x, z) => { const y = at.heightAt(x, z); return y < 3 && monthAt(x, z) === month && Math.abs(at.floorAt(x, z, y) - y) < 0.3 && !at.touching(x, z, y); };
        const good = spots.sort((p, q) => p[0] - q[0]).find(p => { const b = a + p[2] / p[1], x = Math.sin(b) * p[1], z = -Math.cos(b) * p[1]; return free(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => free(x + 2.4 * Math.sin(k * TAU / 8), z + 2.4 * Math.cos(k * TAU / 8))); });
        if (!good) return entry(month); const b = a + good[2] / good[1], x = Math.sin(b) * good[1], z = -Math.cos(b) * good[1]; return walker(x, z, b - Math.PI / 2 - 0.4, at.heightAt(x, z));
    }

    return { BOOKS, PARACHOT, PARACHA_NAMES, TRAIN, SEAT, seatY, EXPRESS, express, bookStop, announce, STOPS, stopNear, byTrack, nearestStop, landing, firstStop, RIM_TOP, stopsOf, train, ride, CELL_NAME, parachaCell, BANNER, FIELD, tilth, SEVIVON, DONUTS, FLAG, SECOND, BROOK, brook, relief, GRID, HILOULA, SOUCCA, SPECIES, nearSoucca, TAU, SECTOR, R, MONTHS, BALCONY, TOWER, SEA, NISAN, SINAI, TEMPLE, templeAt, PLATE, HAMETS, PLACES, RUN, axisOf, angleAt, monthAt, toWorld, toLocal, placeOf, rampAngle, rampY, rampY2, rampY3, onThird, CORNER, HUT, hutAt, CLIMB, climbAngle, climbAt, climbLamps, JOINT, NIGHTS, POURIM, CUPS, third, thirdAt, nightAngle, nightFlames, PHOTO, HANOUKA, MEGUILA, sheafAngle, omerAt, omerParts, tishriAt, TISHRI, feastOf, DESK, DAY, HOUSE770, DAYS, DAY_NAMES, dayLine, dayAt, TABLE, summitAt, monthGround, sinaiRise, ground, world, walking, walker, entry, search, pick, complete, nearest, lookAt, placeOfDate, noise, smooth };
}));
