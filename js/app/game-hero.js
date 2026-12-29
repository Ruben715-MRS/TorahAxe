// =========================================================================
// === LE PERSONNAGE DES JEUX EN 3D : LE CHOIX (« Bâtis le Michkan », « La montée à Jérusalem ») ===
// =========================================================================
// Le garçon, la fille, ou personne (on voit par ses propres yeux) : un même choix pour les deux jeux, gardé sur l'appareil. Les formes : js/seaGameScene.js, habillées comme dans la roue de l'année (`dress` ; le garçon en tunique courte et pantalon, avec son talit katan) ; la caméra : js/gameHeroCore.js.
const GameHero = (function () {
    'use strict';
    const C = GameHeroCore, V = Gl3d.V, { el, button } = MishkanGame.ui, PREFS_KEY = 'torahaxe_herogame_prefs_v1';
    const T = key => t('mishkangame.' + key);
    let prefs = { who: 'boy', eyes: false };
    function load() { const p = QuizUI.loadPrefs(PREFS_KEY) || {}; prefs = { who: p.who === 'girl' ? 'girl' : 'boy', eyes: p.eyes === true }; }
    function save() { QuizUI.savePrefs(PREFS_KEY, prefs); }
    // Sur la page de titre : une bande de trois cases.
    function picker() {
        load();
        const row = el('div', 'sg-toggle'), now = () => (prefs.eyes ? 'eyes' : prefs.who);
        row.setAttribute('role', 'group'); row.setAttribute('aria-label', T('hero_aria'));
        const paint = () => [...row.children].forEach(b => { const on = b.dataset.who === now(); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
        ['boy', 'girl', 'eyes'].forEach(id => { const b = button('', T(id), () => { prefs.eyes = id === 'eyes'; if (id !== 'eyes') prefs.who = id; save(); paint(); }); b.dataset.who = id; row.append(b); });
        paint();
        return row;
    }
    // Pendant la marche : un bouton rond pour passer du personnage à ses yeux, et revenir.
    const ICONS = { eyes: 'M3 12s3.4-6 9-6 9 6 9 6-3.4 6-9 6-9-6-9-6zM12 9.2a2.8 2.8 0 1 0 .01 0z', see: 'M12 3.4a3.6 3.6 0 1 0 .01 0zM5 20.5c.4-5 3-7.6 7-7.6s6.6 2.6 7 7.6z' };
    function eyeButton() {
        const b = button('mg-eye', '', () => { prefs.eyes = !prefs.eyes; save(); paint(); });
        const paint = () => {
            const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
            svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
            path.setAttribute('d', prefs.eyes ? ICONS.see : ICONS.eyes); svg.append(path); b.replaceChildren(svg);
            b.setAttribute('aria-label', T(prefs.eyes ? 'see_hero' : 'see_eyes')); b.title = b.getAttribute('aria-label');
        };
        paint();
        return b;
    }
    // La caméra derrière le personnage. `head` : le point visé ; `dir` : le regard ; rend { eye, target, fov }.
    function camera(b, head, dir, tall, free, floor, dt) {
        const dist = C.follow(b, C.room(head, dir, tall ? 8 : 9, free, floor), dt), eye = V.sub(head, V.mul(dir, dist));
        return { eye, target: V.add(eye, V.mul(dir, 10)), fov: 54 };
    }
    // De combien remonter l'image, pour que les panneaux du bas ne cachent pas ses pieds.
    const lift = canvas => (canvas.clientHeight > canvas.clientWidth || canvas.clientHeight < 500 ? 0.3 : 0.12);
    // Les formes à envoyer à la carte graphique : { hero_boy, hero_girl, … }. `arms` : les gestes voulus ('down', 'hold', 'shoulder').
    function forms(arms) {
        const out = {}, F = SeaGameScene.FORMS;
        ['boy', 'girl'].forEach(id => arms.forEach(a => { out['hero_' + id + (a === 'down' ? '' : '_' + a)] = id === 'boy' ? F.boy({ arms: a }) : SeaGameScene.dress(F.girl({ arms: a })); }));
        return out;
    }
    return { load, picker, eyeButton, camera, lift, forms, eyes: () => prefs.eyes, who: () => prefs.who, set: p => Object.assign(prefs, p) };
})();
