// === TORAHAXE — INTRODUCTIONS REPLIABLES (js/app/screen-intro.js) =========
// Sous le titre de chaque écran, l'introduction (.modes-header-subtitle)
// s'affiche en entier quand elle est courte. Au-delà de FOLD_OVER lignes,
// elle est repliée à trois lignes (classe .is-clamped, css/style.css) avec un
// bouton « Lire la suite » / « Réduire » : le contenu de l'écran commence
// plus haut. Le texte reste entier dans la page (lecteurs d'écran).
// Le nombre de lignes dépend de la largeur : un ResizeObserver refait la
// mesure à l'ouverture de l'écran (il passe de display:none à visible), à la
// rotation, au changement de taille du texte et à la traduction.
// Les sous-titres d'état des jeux (role="status") ne sont jamais repliés.
// Le seuil est « 5 lignes ou plus ». Un texte construit par un écran (par
// exemple la note de rite du guide des bénédictions) s'enregistre avec
// window.foldLongText(p) ; le texte à replier doit alors avoir une classe
// .is-clamped stylée dans css/style.css.
(function () {
    'use strict';
    const FOLD_OVER = 5;
    const label = (key, fr) => {
        try { const s = typeof t === 'function' ? t(key) : ''; return s && s !== key ? s : fr; } catch (e) { return fr; }
    };

    function lineCount(p) {
        const lh = parseFloat(getComputedStyle(p).lineHeight) || 20;
        return p.scrollHeight / lh;
    }

    function setup(p, index) {
        if (p.dataset.introFold) return;
        p.dataset.introFold = '1';
        if (!p.id) p.id = 'screen-intro-' + index;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'intro-toggle hidden';
        btn.setAttribute('aria-controls', p.id);
        btn.setAttribute('aria-expanded', 'false');
        p.after(btn);
        let open = false;
        const render = () => {
            btn.textContent = open ? label('nav.read_less', tx('Réduire ▴')) : label('nav.read_more', tx('Lire la suite ▾'));
            btn.setAttribute('aria-expanded', String(open));
            p.classList.toggle('is-clamped', !open);
        };
        btn.addEventListener('click', () => { open = !open; render(); });
        const measure = () => {
            if (!p.offsetParent) return;            // écran caché : on mesurera à son ouverture
            const was = p.classList.contains('is-clamped');
            p.classList.remove('is-clamped');
            const long = lineCount(p) >= FOLD_OVER - 0.5;
            p.classList.toggle('is-foldable', long);
            btn.classList.toggle('hidden', !long);
            if (long) render(); else if (was) p.classList.remove('is-clamped');
        };
        // La largeur seule compte : la hauteur change quand on replie, et ne doit pas relancer la mesure.
        let lastW = -1, lastText = '';
        new ResizeObserver(() => {
            const w = p.clientWidth;
            if (w === lastW && p.textContent === lastText) return;
            lastW = w; lastText = p.textContent;
            measure();
        }).observe(p);
        // Le texte peut changer (traduction, intro remplie par l'écran) sans changer de largeur.
        new MutationObserver(() => { lastText = ''; measure(); }).observe(p, { childList: true, characterData: true, subtree: true });
    }

    let counter = 0;
    window.foldLongText = function (p) {
        if (typeof ResizeObserver !== 'function' || !p) return;
        setup(p, 'x' + (++counter));
    };

    function init() {
        if (typeof ResizeObserver !== 'function') return;
        document.querySelectorAll('.list-screen > .modes-header-subtitle:not(.sr-only):not([role="status"])').forEach(setup);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
