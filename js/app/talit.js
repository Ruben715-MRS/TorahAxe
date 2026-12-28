// =========================================================================
// === LE GRAND TALIT EN 3D (outil « tsitsit », onglet « Porter », rite séfarade) ===
// =========================================================================
// Les textes et le trajet des mains sont dans js/talitCore.js, le décor dans js/talitScene.js, l'étoffe dans data/talit/etoffe.json, la conduite du guide dans js/app/tefilin-player.js.
const Talit = (function () {
    'use strict';
    const C = TalitCore, S = TalitScene, V = Gl3d.V, el = MishkanGame.ui.el;
    // Ce qu'il faut voir : la durée du geste, le milieu, la largeur et la hauteur (cm), d'où l'on regarde.
    const VIEW = {
        hold: { at: [0, -48, 8], w: 122, h: 124, yaw: 0.22, pitch: 0.06 },
        head: { at: [0, -24, 4], w: 112, h: 122, yaw: 0.3, pitch: 0.08 },
        right: { at: [2, -26, 2], w: 74, h: 84, yaw: 0.42, pitch: 0.1 },
        left: { at: [4, -26, 0], w: 78, h: 88, yaw: 0.8, pitch: 0.1 },
        down: { at: [0, -42, 2], w: 98, h: 116, yaw: 0.3, pitch: 0.07 }
    };
    const SAY = { hold: TsitsitCore.BLESSINGS[0], down: C.MA_YAKAR };
    let film = null;
    const lit = (cam, c) => { const f = V.norm([c.eye[0] - c.target[0], 0, c.eye[2] - c.target[2]]), r = [f[2], 0, -f[0]]; return V.norm(V.add(V.add(V.mul(r, -0.62), [0, 0.85, 0]), V.mul(f, 0.6))); };
    function build(engine, parts) {
        const wool = S.wool(), strings = S.strings(), limbs = S.limbs(), cloth = new Float32Array(C.POINTS * 3);
        parts.body = engine.upload(S.body()); parts.kippa = engine.upload(S.kippa());
        return {
            labels: [], arrows: {},
            moment: (s, k) => {
                const t = s.from + (s.to - s.from) * k;
                C.cloth(film, t, cloth);
                return { live: '', list: ['body', 'kippa', 'limbs', 'wool', 'strings'], meshes: { wool: wool(cloth), strings: strings(cloth), limbs: limbs(t) }, on: () => false };
            }
        };
    }
    const player = TefilinPlayer({
        shaders: S.shaders, light: S.light, loading: 'Préparation du talit…', reach: 130, build, sun: lit,
        steps: () => C.STEPS, view: s => Object.assign({ secs: (s.to - s.from) * 1.15 }, VIEW[s.id]), say: s => SAY[s.id],
        note: 'Usage séfarade, selon le siddour Ich Matslia\'h. Faites glisser l\'image pour tourner autour.'
    });
    let turn = 0;
    // Le mouvement de l'étoffe se lit au premier usage.
    async function open(node, onLeave) {
        const mine = ++turn, veil = el('div', 'mg-veil', tx('Préparation du talit…'));
        node.replaceChildren(veil);
        try {
            if (!film) film = C.decode(await (await fetch('data/talit/etoffe.json')).json());
        } catch (e) {
            console.error(e);
            if (mine === turn) veil.replaceChildren(el('p', '', tx('Le guide n\'a pas pu se charger.')), MishkanGame.ui.button('mg-btn mg-quit', tx('Quitter'), onLeave));
            return;
        }
        if (mine === turn && node.getClientRects().length) player.open(node, onLeave);
    }
    return { open, debug: player.debug };
})();

// Ouvert depuis l'onglet « Porter » de l'outil Tsitsit (js/app/tsitsit.js) ; « Quitter » y ramène.
function openTalit() {
    showScreen('screen-talit', 'forward');
    Talit.open(document.getElementById('screen-talit'), () => showScreen('screen-tool-tsitsit', 'back'));
}
