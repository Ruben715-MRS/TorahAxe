// =========================================================================
// === LE PERSONNAGE DES JEUX EN 3D : LES CALCULS (« Bâtis le Michkan », « La montée à Jérusalem ») ===
// =========================================================================
// La caméra qui suit le garçon ou la fille, et leur marche. Sans écran : testé par tests/gameHeroCore.test.js. Les boutons et le choix : js/app/game-hero.js.
// Caps : 0 vers -z, comme les formes des personnages (js/aliyaGameScene.js, person).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.GameHeroCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var SIZE = 0.86, HEAD = 3.4;            // la taille de l'enfant ; la hauteur que vise la caméra, juste au-dessus de sa tête
    var NEAR = 2.4;                         // plus près, l'enfant cacherait toute l'image : on ne le dessine plus
    var RUN = 13;                           // la vitesse de la course dans la roue
    function near(rate, dt) { return 1 - Math.exp(-rate * dt); }
    function turnTo(from, to) { var e = to - from; return Math.atan2(Math.sin(e), Math.cos(e)); }
    // `ready` : faux après un saut d'un lieu à l'autre, la caméra se place alors d'un coup.
    function body(yaw) { return { yaw: yaw || 0, phase: 0, legs: 0, dist: 0, ready: false, movedAt: -9 }; }
    // Un pas de (dx, dz) : le corps se tourne vers là où il va, les jambes avancent, du même pas que dans la roue de l'année (js/app/year-wheel.js).
    function step(b, dx, dz, dt, now) {
        var d = Math.sqrt(dx * dx + dz * dz), moving = d > 0.6 * dt;
        var pace = dt > 0 ? d / dt / RUN : 0, k = Math.max(0, Math.min(1, (pace - 0.4) / 0.6));
        if (moving) { b.yaw += turnTo(b.yaw, Math.atan2(dx, -dz)) * near(9, dt); b.phase += d * (1.75 - 0.63 * k * k * (3 - 2 * k)); b.movedAt = now; }
        b.legs += ((moving ? Math.min(0.68, pace * 1.05) : 0) - b.legs) * near(9, dt);
        return b;
    }
    // De combien le corps descend pendant le pas (le même calcul que dans les programmes des deux scènes) : ce qu'il porte descend avec lui.
    function dip(b) { return SIZE * (1 - Math.cos(b.legs * 1.1 * Math.sin(b.phase))); }
    // Jusqu'où la caméra peut reculer depuis `base`, dans le sens contraire du regard `dir` (de longueur 1), sans passer derrière un mur ni sous le sol.
    // `free(x, z)` : rien n'y cache la vue ; `floor(x, z)` : la hauteur du sol.
    function room(base, dir, want, free, floor) {
        var last = 0;
        for (var s = 0.4; s <= want + 1e-6; s += 0.4) {
            var x = base[0] - dir[0] * s, y = base[1] - dir[1] * s, z = base[2] - dir[2] * s;
            if (!free(x, z) || y < floor(x, z) + 0.8) break;
            last = s;
        }
        return last;
    }
    // La distance de la caméra, qui se rapproche vite et recule doucement.
    function follow(b, wide, dt) {
        if (!b.ready) { b.dist = wide; b.ready = true; }
        b.dist += (wide - b.dist) * near(wide < b.dist ? 14 : 2.4, dt);
        return b.dist;
    }
    return { SIZE: SIZE, HEAD: HEAD, NEAR: NEAR, body: body, step: step, dip: dip, room: room, follow: follow, turnTo: turnTo };
}));
