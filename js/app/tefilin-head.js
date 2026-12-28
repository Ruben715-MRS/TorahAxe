// =========================================================================
// === TÉFILINES : LE TÉFILIN DE LA TÊTE EN 3D, ET LE RÉGLAGE DE SON NŒUD (outil « tefilin », onglet « Pose », rite séfarade) ===
// =========================================================================
// Les textes et les formes sont dans js/tefilinHeadCore.js, le décor dans js/tefilinHeadScene.js, la conduite des guides dans js/app/tefilin-player.js.
const TefilinHead = (function () {
    'use strict';
    const C = TefilinHeadCore, S = TefilinHeadScene, V = Gl3d.V, { el, button } = MishkanGame.ui;
    const BACK = Math.PI, HEAD = ['skin', 'kippa', 'box', 'right', 'left'], ALONE = ['box', 'blue', 'left'];
    const knot = C.knotFrame(C.FIT, 0);
    // Ce qu'il faut voir : la durée du geste, le milieu, la largeur et la hauteur (cm), d'où l'on regarde (0 : de face, BACK : de dos).
    const WEAR = {
        place: { secs: 3, at: [0, 5, 1], w: 23, h: 31, yaw: 0.62, pitch: 0.12 },
        line: { secs: 0, at: [0, 5, 4], w: 17, h: 18, yaw: 0.34, pitch: 0.22 },
        back: { secs: 3.4, at: [0, 0, -2], w: 22, h: 27, yaw: BACK - 0.45, pitch: 0.16 },
        fit: { secs: 0, at: [0, 1, -1], w: 25, h: 27, yaw: BACK * 0.56, pitch: 0.1 },
        front: { secs: 4.4, at: [0, -21, 0], w: 38, h: 66, yaw: 0.3, pitch: 0.1 },
        end: { secs: 0, at: [0, -21, 0], w: 38, h: 66, yaw: 0.35, pitch: 0.08 }
    };
    const near = { secs: 3, at: C.outOf(knot, [0, -0.3, 0]), w: 10.5, h: 11, yaw: BACK - 0.3, pitch: 0.2 };
    const KNOT = {
        size: { secs: 0, at: [0, -2, -3], w: 22, h: 25, yaw: BACK - 0.3, pitch: 0.08 },
        say: { secs: 0, at: [0, 1, -2], w: 24, h: 25, yaw: BACK - 0.5, pitch: 0.3 },
        loosen: Object.assign({}, near, { secs: 2.4, w: 12, h: 11 }),
        one: near, two: Object.assign({}, near, { pitch: 0.36, yaw: BACK - 0.42 }), three: near, tight: Object.assign({}, near, { secs: 2.4 }),
        center: { secs: 3, at: [0, 3.5, -1.5], w: 22, h: 22, yaw: BACK - 0.12, pitch: 1.12 },
        try: { secs: 0, at: [0, 0, -2], w: 22, h: 25, yaw: BACK - 0.3, pitch: 0.1 }
    };
    const ease = t => t * t * (3 - 2 * t);
    let dir = 'big', poses = null;

    // Le téfilin posé, à quelques hauteurs du nœud : entre deux, on passe de l'une à l'autre.
    function ready() {
        if (poses) return poses;
        const slide = [];
        for (let k = 0; k <= 8; k++) slide.push(C.pose(C.START + (C.FIT - C.START) * k / 8, 2.6 * Math.pow(1 - k / 8, 1.5)));
        poses = { slide, fit: slide[8], front: C.pose(C.FIT, 0, 'front'), big: C.pose(C.LOW, 0), small: C.pose(C.HIGH, 0) };
        return poses;
    }
    function sliding(k) {
        const { slide } = ready(), u = Math.min(7.999, k * 8), i = Math.floor(u);
        return { R: C.between(slide[i].R, slide[i + 1].R, u - i), L: C.between(slide[i].L, slide[i + 1].L, u - i) };
    }
    const shift = (list, d) => list.map(q => Object.assign({}, q, { p: V.add(q.p, d) }));

    function wearing(s, k) {
        const P = ready(), still = [0, 0, 0];
        if (s.id === 'place') { const d = V.mul([0, 6.5, 3.5], 1 - ease(k)), q = P.slide[0]; return { move: d, R: shift(q.R, d), L: shift(q.L, d) }; }
        if (s.id === 'line') return Object.assign({ move: still }, P.slide[0]);
        if (s.id === 'back') return Object.assign({ move: still }, sliding(ease(k)));
        if (s.id === 'front') return { move: still, R: C.forward(P.fit.R, P.front.R, 'R', k), L: C.forward(P.fit.L, P.front.L, 'L', k) };
        return Object.assign({ move: still }, s.id === 'end' ? P.front : P.fit);
    }
    function tuning(s, k) {
        const P = ready(), still = [0, 0, 0];
        if (s.id === 'size') return Object.assign({ move: still, head: true }, P[dir]);
        if (s.id === 'try') return Object.assign({ move: still, head: true }, P.fit);
        const o = C.tuning(dir, s.id, k);
        return Object.assign({ move: [o.box, 0, 0] }, C.alone(o));
    }

    // Une flèche par des points donnés dans le repère du nœud.
    const local = (engine, points, to) => [{ mesh: engine.upload(S.arrow(points.map(q => C.outOf(knot, q)))), to: to || 0.95 }];
    function common(engine, parts) {
        parts.skin = engine.upload(S.skin()); parts.kippa = engine.upload(S.kippa());
        return { box: S.box(), right: S.ribbon(null, C.WIDTH), left: S.ribbon(null, C.WIDTH), blue: S.ribbon(S.BLUE, C.WIDTH) };
    }
    function buildWear(engine, parts) {
        const make = common(engine, parts), at = C.BOX.at, over = (points, to) => [{ mesh: engine.upload(S.arrow(points)), to }];
        parts.line = engine.upload(S.hairline());
        const nape = C.cast(C.around, [0, -7.2, -3], [0, 0, -1]), brow = V.add(C.FRONT, [0, -0.7, 0.9]);
        return {
            arrows: {
                place: over([[4.6, 10, 3.5], [4.6, 6, 1.6], [4.6, 2, 0]].map(q => V.add(at, q)), 0.9),
                back: over([[4.4, 7.5, -10.8], [4.4, 3, -12.6], [4.2, -2, -12.4]], 0.9),
                front: over([[-13, -10, -9], [-15, -11, -2], [-13, -15, 6], [-10.5, -21, 11.5]], 0.7).concat(over([[13, -10, -9], [15, -11, -2], [13, -15, 6], [10.5, -21, 11.5]], 0.7))
            },
            labels: [
                { step: /^(line)$/, at: brow, text: tx('Racine des cheveux') },
                { step: /^(back)$/, at: V.add(nape, [0, -1.1, -0.3]), n: [0, 0, -1], text: tx('Creux de la nuque') }
            ],
            moment: (s, k) => {
                const m = wearing(s, k);
                return { live: '', list: s.id === 'line' ? HEAD.concat('line') : HEAD, meshes: { box: make.box(m.move), right: make.right(m.R), left: make.left(m.L) }, on: q => q.step.test(s.id) && (s.id !== 'back' || k >= 1) };
            }
        };
    }
    function buildKnot(engine, parts) {
        const make = common(engine, parts), P = ready(), row = (path, a, b, out) => { const o = []; for (let k = 0; k <= 8; k++) { const q = path[Math.round(a + (b - a) * k / 8)]; o.push(V.add(q.p, V.mul(q.n, out))); } return [{ mesh: engine.upload(S.arrow(o)), to: 0.95 }]; };
        const E = C.LOOP_POINTS, down = [[1.75, -0.4, 0.9], [1.8, -1.8, 1.05], [1.75, -3.3, 0.9]], up = [[-1.3, 1.5, 0], [-1.35, 2.8, 0.05], [-1.3, 4.2, 0]], hang = [[1.7, -2.4, 0], [1.75, -3.6, 0.1], [1.7, -5, 0]];
        const back = q => q.slice().reverse(), sets = {
            big: { one: local(engine, down), two: local(engine, up), three: local(engine, hang) },
            small: { one: local(engine, back(hang)), two: local(engine, down), three: row(P.fit.R, E + 8, E - 22, 0.9) }
        };
        const side = d => [{ mesh: engine.upload(S.arrow([-2.4, 0, 2.4].map(x => V.add(C.BOX.at, [x * d, 5 - 0.05 * x * x, 3.1])))), to: 0.95 }];
        const middle = { big: side(1), small: side(-1) };
        const fixed = { loosen: row(P.fit.R, E - 34, E - 6, 0.9).concat(row(P.fit.L, E - 34, E - 6, 0.9)), tight: row(P.fit.R, E - 6, E - 34, 0.9).concat(row(P.fit.L, E - 6, E - 34, 0.9)) };
        const badge = (test, pose, y, text) => ({ test, at: C.outOf(C.knotFrame(pose, 0), [0, y, 0.6]), text });
        return {
            get arrows() { return Object.assign({ center: middle[dir] }, fixed, sets[dir]); },
            labels: [
                badge(s => s.id === 'size' && dir === 'big', C.LOW, -2.6, tx('Trop bas')),
                badge(s => s.id === 'size' && dir === 'small', C.HIGH, -2.6, tx('Trop haut')),
                badge(s => s.id === 'try', C.FIT, -2.6, tx('Base du crâne')),
                { test: (s, k) => s.id === 'loosen' && k >= 1, at: C.outOf(knot, [3.6, 3.9, 0.4]), text: tx('Lanière droite') }
            ],
            moment: (s, k) => {
                const m = tuning(s, k), meshes = { box: make.box(m.move), left: make.left(m.L) };
                if (m.head) meshes.right = make.right(m.R); else meshes.blue = make.blue(m.R);
                return { live: '', list: m.head ? HEAD : ALONE, meshes, on: q => q.test(s, k) };
            }
        };
    }

    const say = s => (s.id === 'say' ? C.INTENTION : null), base = { shaders: S.shaders, light: S.light, loading: 'Préparation de la tête…', say };
    // La lumière vient toujours un peu de côté, du côté d'où l'on regarde.
    const lit = (cam, c) => { const f = V.norm([c.eye[0] - c.target[0], 0, c.eye[2] - c.target[2]]), r = [f[2], 0, -f[0]]; return V.norm(V.add(V.add(V.mul(r, -0.6), [0, 0.8, 0]), V.mul(f, 0.75))); };
    let toKnot = () => {};
    const wear = TefilinPlayer(Object.assign({}, base, {
        steps: () => C.WEAR, view: s => WEAR[s.id], build: buildWear, sun: lit,
        note: 'Usage séfarade. Faites glisser l\'image pour tourner autour de la tête.',
        extra: s => (s.id === 'fit' ? button('mg-btn is-quiet ta-more', tx('Trop grand ou trop petit ? Régler le nœud'), () => toKnot()) : null)
    }));
    const tune = TefilinPlayer(Object.assign({}, base, {
        steps: () => (dir === 'big' ? C.KNOT_BIG : C.KNOT_SMALL), view: s => KNOT[s.id], build: buildKnot, sun: lit,
        note: 'Pour le nœud en dalèt, celui des Séfarades. Dessin simplifié du côté de la lanière gauche, qui ne bouge pas.',
        extra: (s, go) => {
            if (s.id !== 'size') return null;
            const row = el('div', 'ta-choice');
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', tx('Tour de tête'));
            [['big', 'Trop grand'], ['small', 'Trop petit']].forEach(([id, label]) => {
                const b = button(dir === id ? 'is-on' : '', tx(label), () => { dir = id; go(0); });
                b.setAttribute('aria-pressed', String(dir === id));
                row.append(b);
            });
            return row;
        }
    }));
    const FIT_STEP = C.WEAR.findIndex(s => s.id === 'fit');
    return {
        wear, tune,
        // « Quitter » ramène d'où l'on vient : du guide de la pose au même endroit, sinon à l'outil Téfilines.
        open(node, onLeave, from) { toKnot = () => { wear.close(); tune.open(node, () => TefilinHead.open(node, onLeave, FIT_STEP)); }; wear.open(node, onLeave, from); }
    };
})();

// Ouverts depuis l'onglet « Pose » de l'outil Téfilines (js/app/tefilin.js) ; « Quitter » y ramène.
function openTefilinHead() {
    showScreen('screen-tefilinhead', 'forward');
    TefilinHead.open(document.getElementById('screen-tefilinhead'), () => showScreen('screen-tool-tefilin', 'back'));
}
function openTefilinKnot() {
    showScreen('screen-tefilinhead', 'forward');
    TefilinHead.tune.open(document.getElementById('screen-tefilinhead'), () => showScreen('screen-tool-tefilin', 'back'));
}
