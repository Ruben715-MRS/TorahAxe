// =========================================================================
// === GABARIT D'ÉCRAN DE JEU : LE HTML D'UN JEU, CONSTRUIT À PARTIR DE SON PLAN (js/gamesCatalog.js, champ `screen`) ===
// =========================================================================
// Tous les jeux ont le même squelette : retour, titre, bandeau d'état, trois phases (réglages `-setup`, partie `-play`, fin `-over`). Ce fichier le construit ; chaque jeu ne
// décrit dans le catalogue que ce qui lui est propre, pièce par pièce. Les identifiants sont ceux qu'attendent js/app/quiz-ui.js et les jeux : `<id>-status`, `<id>-setup`,
// `<id>-options`, `<id>-feedback-title`… ; les fonctions appelées par les boutons suivent le nom du jeu : `<id>Back()`, `<id>Start()`, `<id>Continue()`.
// Les textes viennent de ui/fr.json (clés `<id>.…`, posées par js/i18n.js au démarrage) : le titre seul a un texte d'attente (le nom du jeu). Rien n'est construit avec du HTML :
// seulement des nœuds DOM.
//
// Le plan : { setup: [pièces], play: [pièces], over: { progress: true, replay: 'fn()' }, back: 'fn()' }. Pièces de réglages :
//   { part: 'load' }                              la ligne d'état du chargement (`-load`)
//   { part: 'sections', aria: 'section_aria' }    les boutons de choix (`-sections`) ; `aria` : la clé du nom du groupe
//   { part: 'toggle', id, on, label, cls }        une case à cocher (`-<id>`), `on` : la fonction appelée au changement, `label` : la clé du texte, `checked`
//   { part: 'how', keys: ['how', …] }             des paragraphes d'explication (clés `<id>.<clé>`) ; une clé peut être { head: 'clé du titre', key: 'clé du texte' } : un paragraphe
//                                                 avec son titre en gras devant le texte
//   { part: 'start', id: true }                   le bouton « Jouer » (avec l'identifiant `-start` si `id`)
// Pièces de la partie :
//   { part: 'question' } { part: 'word', french, cls } { part: 'he' } { part: 'timer', seconds } { part: 'options', cls }
//   { part: 'feedback', body: ['text', 'extra', 'note', { el }], actions: [{ key, fn, cls }] }   la fiche après la réponse ; `body` : ce qu'elle contient (défaut : text, note)
// Toute pièce peut être { part: 'el', tag, id, cls, key, attrs, onclick, children: [éléments libres] } : un élément libre (`id` relatif au jeu : `-<id>`).
const GameScreen = (function () {
    'use strict';

    function el(tag, cls, attrs, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        Object.keys(attrs || {}).forEach(k => { if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) node.setAttribute(k, attrs[k] === true ? '' : String(attrs[k])); });
        if (text) node.textContent = text;
        return node;
    }

    // Un élément libre. `spec` : { tag, id, cls, key (clé de traduction du texte), attrs, onclick, type (boutons) }.
    function free(p, spec) {
        const attrs = Object.assign({}, spec.attrs);
        if (spec.id) attrs.id = p + '-' + spec.id;
        if (spec.key) attrs['data-i18n'] = p + '.' + spec.key;
        if (spec.onclick) attrs.onclick = spec.onclick;
        if (spec.tag === 'button') attrs.type = spec.type || 'button';
        const node = el(spec.tag || 'div', spec.cls, attrs);
        (spec.children || []).forEach(c => node.appendChild(free(p, c)));
        return node;
    }

    const SETUP = {
        load: p => el('p', 'tool-small', { id: p + '-load', role: 'status' }),
        sections: (p, o) => el('div', 'tool-tabs', { id: p + '-sections', role: 'group', 'data-i18n-attr': 'aria-label:' + p + '.' + (o.aria || 'section_aria') }),
        toggle: (p, o) => {
            const label = el('label', o.cls);
            label.appendChild(el('input', '', { type: 'checkbox', id: p + '-' + o.id, onchange: o.on, checked: o.checked }));
            label.appendChild(document.createTextNode(' '));
            label.appendChild(el('span', '', { 'data-i18n': p + '.' + o.label }));
            return label;
        },
        how: (p, o) => o.keys.map(k => {
            if (typeof k === 'string') return el('p', 'tool-small', { 'data-i18n': p + '.' + k });
            const para = el('p', 'tool-small how-item');
            if (k.head) { para.appendChild(el('strong', 'how-head', { 'data-i18n': p + '.' + k.head })); para.appendChild(document.createTextNode(' ')); }
            para.appendChild(el('span', '', { 'data-i18n': p + '.' + k.key }));
            return para;
        }),
        start: (p, o) => el('button', 'btn', { type: 'button', id: o.id ? p + '-start' : null, onclick: p + 'Start()', 'data-i18n': 'arcade.play' })
    };

    const PLAY = {
        question: p => el('p', 'cause-question', { id: p + '-question' }),
        word: (p, o) => el('p', ['lexgame-word', o.french ? 'is-french' : '', o.cls || ''].filter(Boolean).join(' '), { id: p + '-word', lang: o.french ? null : 'he', dir: o.french ? null : 'rtl' }),
        he: p => el('p', 'tool-small trgame-he', { id: p + '-he', lang: 'he', dir: 'rtl' }),
        timer: (p, o) => {
            const bar = el('div', 'lexgame-bar quiz-timer', { id: p + '-timer', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': o.seconds, 'aria-valuenow': o.seconds, 'data-i18n-attr': 'aria-label:' + p + '.time_aria' });
            bar.appendChild(el('i', '', { id: p + '-timer-fill' }));
            return [bar, el('p', 'tool-small quiz-time', { id: p + '-time' })];
        },
        options: (p, o) => el('div', ['cause-cards', o.cls || ''].filter(Boolean).join(' '), { id: p + '-options' }),
        feedback: (p, o) => {
            const box = el('div', 'wheel-feedback hidden', { id: p + '-feedback', role: 'status' });
            box.appendChild(el('strong', '', { id: p + '-feedback-title' }));
            (o.body || ['text', 'note']).forEach(part => {
                if (part === 'text') box.appendChild(el('p', '', { id: p + '-feedback-text' }));
                else if (part === 'extra') box.appendChild(el('p', 'tool-small hidden', { id: p + '-feedback-extra' }));
                else if (part === 'note') box.appendChild(el('p', 'tool-small hidden', { id: p + '-feedback-note' }));
                else box.appendChild(free(p, part.el));
            });
            const actions = el('div', 'lexgame-actions');
            actions.appendChild(el('button', 'btn', { type: 'button', id: p + '-next', onclick: p + 'Continue()' }));
            (o.actions || []).forEach(a => actions.appendChild(el('button', a.cls || 'btn lexgame-dict-btn', { type: 'button', onclick: a.fn, 'data-i18n': p + '.' + a.key })));
            box.appendChild(actions);
            return box;
        }
    };

    function append(parent, built) { (Array.isArray(built) ? built : [built]).forEach(n => parent.appendChild(n)); }

    function phase(p, tag, parts, table) {
        const root = tag;
        (parts || []).forEach(o => append(root, o.part === 'el' ? free(p, o) : table[o.part](p, o)));
        return root;
    }

    // Construit l'écran d'un jeu du catalogue (`game.screen` : son plan) et le renvoie.
    function build(game) {
        const p = game.id;
        const plan = game.screen || {};
        const screen = el('div', 'list-screen hidden', { id: 'screen-' + p });
        screen.appendChild(el('button', 'back-btn', { onclick: plan.back || p + 'Back()', 'aria-label': 'Retour', 'data-i18n-attr': 'aria-label:nav.back' }, '‹'));
        screen.appendChild(el('h2', 'header-title', { 'data-i18n': p + '.title' }, game.fr));
        screen.appendChild(el('p', 'modes-header-subtitle', { id: p + '-status', role: 'status' }));
        screen.appendChild(phase(p, el('div', 'lexgame-setup', { id: p + '-setup' }), plan.setup, SETUP));
        screen.appendChild(phase(p, el('div', 'hidden', { id: p + '-play' }), plan.play, PLAY));
        const over = el('div', 'arcade-over hidden', { id: p + '-over' });
        over.appendChild(el('h3', '', { 'data-i18n': 'arcade.over' }));
        over.appendChild(el('p', '', { id: p + '-over-text' }));
        if (plan.over && plan.over.progress) over.appendChild(el('p', '', { id: p + '-over-progress' }));
        over.appendChild(el('button', 'btn', { type: 'button', onclick: p + 'Start()', 'data-i18n': 'arcade.replay' }));
        screen.appendChild(over);
        return screen;
    }

    // Monte les écrans décrits par le catalogue, à côté des écrans déjà dans la page. À appeler avant que js/i18n.js ne pose les textes.
    function mountAll(games) {
        const anchor = document.getElementById('screen-lexgame') || document.getElementById('screen-main');
        const parent = anchor ? anchor.parentNode : document.body;
        games.forEach(game => {
            if (!game.screen || document.getElementById('screen-' + game.id)) return;
            parent.insertBefore(build(game), anchor || null);
        });
    }

    // La mise en page commune (refonte de décembre 2026), posée sur tous les écrans de jeu, construits ici ou écrits à la main dans index.html :
    //  - l'en-tête de la partie (`-hud`) : le bandeau d'état, le chrono (un anneau, js/app/quiz-ui.js) et la progression en segments (`-steps`) ;
    //  - aux réglages, une carte de couverture (`.game-cover`) : le nom hébreu du jeu, sa phrase de présentation (ou la progression des jeux à mémoire) et le record (`-best`) ;
    //  - les règles (paragraphes « Titre. Texte ») rangées en une liste de lignes (`.game-rules`) ;
    //  - le bouton « Jouer » dans une barre d'action fixée en bas de l'écran (`-dock`), toujours au même endroit, sous le pouce.
    // Seuls des éléments déjà là sont déplacés : leurs identifiants, leurs textes et leurs fonctions ne changent pas.
    function dress(game) {
        const p = game.id;
        const $ = id => document.getElementById(id);
        const screen = $('screen-' + p);
        if (!screen || screen.dataset.dressed) return;
        screen.dataset.dressed = '1';
        screen.classList.add('game-screen');
        const play = $(p + '-play');
        if (play) play.classList.add('game-play');
        const status = $(p + '-status');
        if (status) {
            const hud = el('div', 'game-hud hidden', { id: p + '-hud' });
            status.parentNode.insertBefore(hud, status);
            hud.appendChild(status);
            const timer = $(p + '-timer');
            if (timer) hud.appendChild(timer);
            hud.appendChild(el('div', 'game-steps hidden', { id: p + '-steps', 'aria-hidden': 'true' }));
        }
        dressOver(p, screen);
        watchDocks(screen);
        const setup = $(p + '-setup');
        if (!setup || !setup.classList.contains('lexgame-setup')) return;
        setup.classList.add('game-setup');
        // La couverture : ce qui présente le jeu (la phrase d'introduction, ou la barre de progression des jeux à mémoire) y passe ; sinon la description du catalogue.
        const cover = el('div', 'game-cover');
        if (game.he) cover.appendChild(el('p', 'game-cover-he', { lang: 'he', dir: 'rtl', 'aria-hidden': 'true' }, game.he));
        const body = el('div', 'game-cover-body');
        // La phrase d'introduction : `<p data-i18n="<id>.how">` (écrans écrits à la main) ou un paragraphe d'explication sans titre portant la clé `<id>.how` (écrans construits).
        const isIntro = n => n.matches('p.tool-small') && (n.getAttribute('data-i18n') === p + '.how' || (!n.querySelector('.how-head') && !!n.querySelector('[data-i18n="' + p + '.how"]')));
        [...setup.children].filter(n => n.matches('.lexgame-progress-text, .lexgame-bar') || isIntro(n)).forEach(n => { n.classList.remove('how-item'); body.appendChild(n); });
        if (!body.children.length && game.desc) body.appendChild(el('p', 'game-cover-text', {}, game.desc));
        cover.appendChild(body);
        cover.appendChild(el('p', 'game-cover-best hidden', { id: p + '-best' }));
        setup.insertBefore(cover, setup.firstChild);
        // Les règles : chaque suite de paragraphes « Titre. Texte » devient une liste ; la dernière reçoit le titre « Règles ».
        const groups = [];
        [...setup.children].forEach(n => {
            if (!n.classList.contains('how-item')) return;
            const prev = n.previousElementSibling;
            if (prev && prev.classList.contains('game-rules')) prev.appendChild(n);
            else { const list = el('div', 'game-rules'); setup.insertBefore(list, n); list.appendChild(n); groups.push(list); }
        });
        if (groups.length) {
            const last = groups[groups.length - 1];
            setup.insertBefore(el('p', 'game-group', { 'data-i18n': 'arcade.rules' }, t('arcade.rules')), last);
        }
        // Le bouton « Jouer » descend dans la barre d'action.
        const start = setup.querySelector('button[onclick^="' + p + 'Start"]');
        if (start) {
            const dock = el('div', 'game-dock', { id: p + '-dock' });
            dock.appendChild(start);
            setup.appendChild(dock);
        }
    }

    // Les barres d'action sont fixées en bas de l'écran (css/style.css) : l'écran réserve en bas la hauteur de celle qui est visible (`--dock-h`), mesurée à chaque
    // changement de taille (une barre qui apparaît, la fiche après la réponse qui s'allonge). Une barre cachée mesure 0.
    function watchDocks(screen) {
        if (typeof ResizeObserver !== 'function') return;
        const docks = () => [...screen.querySelectorAll('.game-dock, .game-play > .lexgame-actions, .game-play > .wheel-feedback')];
        const update = () => {
            const h = Math.max(0, ...docks().map(d => (d.getClientRects().length ? d.getBoundingClientRect().height : 0)));
            screen.style.setProperty('--dock-h', Math.round(h) + 'px');
        };
        const ro = new ResizeObserver(update);
        // Les barres sont lues une fois l'écran entièrement monté (la bande « Seul | À plusieurs » ajoute son bouton à la barre après dress).
        setTimeout(() => docks().forEach(d => ro.observe(d)), 0);
    }

    // L'écran de fin (`-over`, sauf celui du Chemin, qui a le sien) : une carte de résultat (`-over-card`) qui reçoit le titre « Partie terminée », le score en grand
    // (`-over-score`), la phrase du jeu (`-over-text`), le record (`-over-best`) et le rappel des réponses en segments (`-over-steps`), remplis par QuizUI.finish ;
    // puis les gains (`-over-progress`, une ligne chacun) ; en bas, la barre d'action : « Retour » (la même fonction que le bouton Retour de l'écran) et « Rejouer ».
    function dressOver(p, screen) {
        const $ = id => document.getElementById(id);
        const over = $(p + '-over');
        const text = $(p + '-over-text');
        if (!over || !text || over.classList.contains('path-over') || !over.classList.contains('arcade-over')) return;
        over.classList.add('game-over');
        const card = el('div', 'game-result', { id: p + '-over-card' });
        const title = over.querySelector('h3');
        if (title) card.appendChild(title);
        const score = el('p', 'game-result-score hidden', { id: p + '-over-score' });
        card.appendChild(score);
        card.appendChild(text);
        card.appendChild(el('p', 'game-result-best hidden', { id: p + '-over-best' }));
        card.appendChild(el('div', 'game-steps game-result-steps hidden', { id: p + '-over-steps', 'aria-hidden': 'true' }));
        over.insertBefore(card, over.firstChild);
        // Les gains se rangent sous la carte : la ligne est créée ici quand l'écran n'en a pas.
        const prog = $(p + '-over-progress') || el('p', '', { id: p + '-over-progress' });
        card.insertAdjacentElement('afterend', prog);
        const buttons = [...over.children].filter(n => n.matches('button.btn'));
        const dock = el('div', 'game-dock', { id: p + '-over-dock' });
        const backBtn = screen.querySelector('.back-btn');
        const back = el('button', 'btn btn-secondary', { type: 'button', onclick: backBtn ? backBtn.getAttribute('onclick') : p + 'Back()', 'data-i18n': 'nav.back' }, t('nav.back'));
        dock.appendChild(back);
        buttons.forEach(b => { b.classList.add('over-replay'); dock.appendChild(b); });
        over.appendChild(dock);
    }

    return { build: build, mountAll: mountAll, dress: dress };
})();
GameScreen.mountAll(GamesCatalog.GAMES);
// Les jeux jouables à plusieurs (catalogue : `multi: true`) reçoivent le bouton « Jouer à plusieurs » dans leurs réglages (écran généré ou écrit à la main).
// Les écrans écrits à la main (Mots du Tanakh, Mots de la Guémara) sont dans le HTML qui suit les scripts : on attend que la page soit lue.
const gameScreenMountMulti = () => GamesCatalog.GAMES.forEach(game => { GameScreen.dress(game); if (game.multi) QuizUI.multiMount(game.id); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gameScreenMountMulti);
else gameScreenMountMulti();

// « Retour » pendant une partie (ou sur son résultat) ramène aux réglages du jeu ; depuis les réglages, il quitte le jeu comme avant (`<id>Back()`).
// Un seul écouteur, en capture : il passe avant l'action du bouton, et vaut pour le bouton, le geste « retour » et la touche d'Android, qui le touchent.
if (typeof document !== 'undefined') {
    document.addEventListener('click', event => {
        const btn = event.target.closest && event.target.closest('.back-btn, .game-over .game-dock .btn-secondary');
        const screen = btn && btn.closest('[id^="screen-"]');
        if (!screen) return;
        const p = screen.id.slice('screen-'.length);
        const shown = id => { const node = document.getElementById(id); return !!node && !node.classList.contains('hidden'); };
        const setup = window[p === 'parashagame' ? 'versegameSetup' : p + 'Setup'];
        if (typeof setup !== 'function' || !(shown(p + '-play') || shown(p + '-over'))) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        QuizUI.timerStop();
        setup();
        window.scrollTo(0, 0);
    }, true);
}
