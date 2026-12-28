// =========================================================================
// === TÉFILINES : LE TÉFILIN DU BRAS, PAS À PAS, EN 3D (outil « tefilin », onglet « Pose », rite séfarade) ===
// =========================================================================
// Les textes et les formes sont dans js/tefilinArmCore.js, le décor dans js/tefilinArmScene.js, la conduite du guide dans js/app/tefilin-player.js.
const TefilinArm = (function () {
    'use strict';
    const C = TefilinArmCore, S = TefilinArmScene, V = Gl3d.V, STEPS = C.STEPS;
    const TURN = 1.7, SLIDE = 7.5, SLACK = 2.2;      // un tour (secondes), d'où monte le boîtier et le jeu de la boucle (cm)
    // Ce qu'il faut voir : la durée du geste, le milieu (distance le long du bras), la largeur, la hauteur, d'où l'on regarde.
    const VIEW = {
        place: { secs: 3.4, s: 12.5, w: 19, h: 23, yaw: 0.85, pitch: 0.85 },
        bless: { secs: 0, s: 11, w: 14, h: 14, yaw: 1.1, pitch: 0.8 },
        tighten: { secs: 2.6, s: 9, w: 23, h: 21, yaw: -0.55, pitch: 0.6 },
        elbow: { secs: 6.5, s: 15, w: 20, h: 25, yaw: 0.1, pitch: 0.95 },
        wrap: { secs: TURN * C.TURNS, s: 28, w: 20, h: 31, yaw: 0, pitch: 1.0 },
        palm: { secs: 5.5, s: 45, w: 19, h: 24, yaw: 0, pitch: 1.05 },
        undo: { secs: 4.5, s: 45, w: 19, h: 24, yaw: 0, pitch: 1.05 },
        up: { secs: 5, s: 47, w: 17, h: 25, yaw: -0.2, pitch: 0.2, back: true },
        finger: { secs: 11, s: 52.5, w: 13, h: 17, yaw: -0.1, pitch: 0.15, back: true },
        back: { secs: 5, s: 48, w: 17, h: 24, yaw: -0.25, pitch: 0.2, back: true },
        cross: { secs: 4, s: 47, w: 17, h: 24, yaw: 0, pitch: 0.2, back: true },
        close: { secs: 6.5, s: 48.5, w: 18, h: 25, yaw: 0, pitch: 1.05 },
        tuck: { secs: 6, s: 48, w: 14, h: 20, yaw: 0, pitch: 0.95 },
        done: { secs: 0, s: 45, w: 17, h: 33, yaw: 0, pitch: 1.05 }
    };

    let path = null, whole = null;
    const ease = t => t * t * (3 - 2 * t);

    // --- La lanière et le boîtier au moment k de l'étape -------------------------------------------------------------------------------------------------------------
    function moment(s, k) {
        const hang = C.indexOf(C.HANG);
        const loose = (off, slack, free, drop) => { const lead = C.lay(C.KNOT, C.HANG + C.STEP * 2, off, slack); return { off, points: C.strap(lead, hang, free, drop, whole.path.length) }; };
        if (s.id === 'place') { const e = ease(k); return { live: '', make: () => loose(SLIDE * (1 - e), SLACK, 15, 0.002) }; }
        if (s.id === 'bless') return { live: '', make: () => loose(0, SLACK, 15, 0.002) };
        if (s.id === 'tighten') { const e = ease(k); return { live: '', make: () => loose(0, SLACK * (1 - e), 15 + 5 * e, 0.002 * (1 - e)) }; }
        if (s.id === 'tuck') return { live: '', turns: 0, finger: 0, make: () => ({ off: 0, points: C.tuck(whole, k) }) };
        if (s.marks) {
            const M = whole.marks, i = M[s.marks[0]] + (M[s.marks[1]] - M[s.marks[0]]) * k, end = s.id === 'close' ? C.smooth(0.6, 1, k) : 0, free = s.id === 'done' ? 0 : 13 + (C.rest(whole) - 13) * end;
            // Un tour du majeur finit quand la lanière revient au dos du doigt ; il est numéroté dès qu'elle passe du côté de la paume.
            const done = [1, 2, 3].filter(n => i >= M['top' + n]).length, count = s.id === 'finger' && k > 0 ? 1 + [2, 3].filter(n => i > (M['top' + (n - 1)] + M['top' + n]) / 2).length : 0;
            const live = count ? tx('Tour {a} sur {n}').replace('{a}', count).replace('{n}', C.FINGER_TURNS) : '';
            return { live, turns: s.id === 'done' ? C.TURNS : 0, finger: s.id === 'done' ? 0 : done, make: () => { const points = C.strap(whole.path, Math.min(whole.path.length - 1.001, i), free, 0.004, whole.path.length); points.forEach(q => { q.end *= 1 - end; }); return { off: 0, points }; } };
        }
        const a = s.from + (s.to - s.from) * (s.id === 'elbow' ? ease(k) : k), end = s.id === 'palm' ? C.smooth(0.8, 1, k) : s.id === 'undo' ? 1 - C.smooth(0, 0.2, k) : 0;
        const count = s.id === 'wrap' && k > 0 ? Math.min(C.TURNS, Math.floor((a - C.COUNT) / 360 + 1e-6) + 1) : 0;
        const live = count ? tx('Tour {a} sur {n}').replace('{a}', count).replace('{n}', C.TURNS) : s.id === 'elbow' && k > 0 ? tx('Ne compte pas') : '';
        return { live, turns: s.id === 'wrap' ? (a - C.COUNT) / 360 : s.id === 'undo' || s.id === 'palm' ? C.TURNS : 0, make: () => ({ off: 0, points: C.strap(path, Math.min(path.length - 1.001, C.indexOf(a)), 16 * (1 - end), 0.004, whole.path.length) }) };
    }

    // Sur l'image : le côté du corps, et le numéro de chaque tour.
    function marks() {
        const near = a => path[Math.round(C.indexOf(a))], labels = [{ at: C.place(13, 0, C.radius(13, 0) + 2.6), text: tx('Côté du corps') }];
        for (let k = 1; k <= C.TURNS; k++) { const q = near(C.COUNT + 360 * (k - 1) + 88); labels.push({ turn: k, badge: true, at: V.add(q.p, V.mul(q.n, 0.1)), n: q.n, text: String(k) }); }
        for (let n = 1; n <= C.FINGER_TURNS; n++) { const q = whole.path[whole.marks['top' + n]]; labels.push({ finger: n, badge: true, at: V.add(q.p, V.mul(q.n, 0.1)), n: q.n, text: String(n) }); }
        return labels;
    }
    function build(engine, parts) {
        path = path || C.lay(C.KNOT, C.STOP);
        whole = whole || C.hand(path);
        parts.skin = engine.upload(S.skin()); parts.sleeve = engine.upload(S.sleeve());
        const makeStrap = S.ribbon(), makeBox = S.box();
        // Une flèche au-dessus de la lanière à venir, de l'angle a à l'angle b.
        const over = (a, b) => { const o = []; for (let k = 0; k <= 9; k++) { const q = path[Math.round(C.indexOf(a + (b - a) * k / 9))]; o.push(V.add(q.p, V.mul(q.n, 0.8))); } return engine.upload(S.arrow(o)); };
        const up = [SLIDE + 1, SLIDE * 0.55, 1].map(o => C.place(C.BOX + o, 128, C.radius(C.BOX + o, 128) + 0.9));      // à côté du boîtier, le long du bras
        const down = [3, 8, 13].map(d => V.add(C.place(C.RING, 180, C.radius(C.RING, 180) + 1), [0, -d, 0]));
        const arrows = {
            place: [{ mesh: engine.upload(S.arrow(up)), to: 0.9 }], tighten: [{ mesh: engine.upload(S.arrow(down)), to: 0.9 }],
            elbow: [{ mesh: over(C.COUNT - 330, C.COUNT - 200), to: 0.8 }], wrap: [{ mesh: over(C.COUNT + 25, C.COUNT + 155), to: 0.08 }], palm: [{ mesh: over(C.LAST + 50, C.LAST + 165), to: 0.3 }]
        };
        // Dans la main, la flèche suit la lanière entre deux moments du geste.
        STEPS.filter(q => q.arrow).forEach(q => {
            const a = whole.marks[q.marks[0]], b = whole.marks[q.marks[1]], line = [];
            for (let k = 0; k <= 9; k++) { const w = whole.path[Math.round(a + (b - a) * (q.arrow[0] + (q.arrow[1] - q.arrow[0]) * k / 9))]; line.push(V.add(w.p, V.mul(w.n, 0.7))); }
            arrows[q.id] = [{ mesh: engine.upload(S.arrow(line)), to: q.arrow[1] }];
        });
        return {
            arrows, labels: marks(),
            moment: (s, k) => {
                const m = moment(s, k), made = m.make();
                return {
                    live: m.live, list: ['skin', 'sleeve', 'box', 'strap'],
                    meshes: { strap: makeStrap(made.points), box: makeBox(made.off) },
                    on: q => (q.finger ? m.finger >= q.finger : q.turn ? m.turns >= q.turn - 0.6 : s.id === 'place')
                };
            }
        };
    }
    return TefilinPlayer({
        steps: () => STEPS, build, shaders: S.shaders, light: S.light, loading: 'Préparation du bras…',
        note: 'Usage séfarade, selon le siddour Ich Matslia\'h. Gaucher : tout en miroir, sur le bras droit. Faites glisser l\'image pour tourner autour du bras.',
        view: s => { const p = VIEW[s.id]; if (!p.at) p.at = C.frame(p.s).at; return p; },
        say: s => (s.bless ? TefilinCore.BLESSINGS[s.bless] : null),
        // Le repère de la vue : celui du monde, ou celui du dos de la main, les doigts vers le haut ; la lumière suit.
        basis: cam => { const up = V.norm(V.mix([0, 1, 0], C.HAND.t, cam.back)), out = V.mix([0, 0, 1], V.mul(C.HAND.n, -1), cam.back); return { up, front: V.norm(V.sub(out, V.mul(up, V.dot(out, up)))) }; },
        sun: (cam, c) => V.norm(V.mix(S.light.sun, V.add(V.add(V.mul(c.side, -0.5), V.mul(c.up, 0.55)), V.mul(c.front, 0.8)), cam.back))
    });
})();

// Ouvert depuis l'onglet « Pose » de l'outil Téfilines (js/app/tefilin.js) ; « Quitter » y ramène.
function openTefilinArm() {
    showScreen('screen-tefilinarm', 'forward');
    TefilinArm.open(document.getElementById('screen-tefilinarm'), () => showScreen('screen-tool-tefilin', 'back'));
}
