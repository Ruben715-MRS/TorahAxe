'use strict';
// Les références bibliques, talmudiques et de la Michna écrites dans un texte (« Deutéronome 8:8 », « Michna Taanit 4:6 ») sont des liens partout dans l'application :
// un verset s'ouvre dans le Tanakh, au chapitre et aux versets cités ; un amoud, dans le Talmud ; une michna, dans la Michna.
// Plutôt que de câbler chaque écran, on regarde ce qui s'affiche : tout texte ajouté à la page est lu une fois, et ses références reconnues (appendLinkedText,
// js/app/commandments.js) remplacent le texte simple. Une référence que l'application ne sait pas ouvrir (Tour, Yalkout Yossef…) reste du texte.

// Les écrans où l'on ne lie rien : les lecteurs eux-mêmes (on y est déjà) et les jeux (un lien y gênerait la réponse).
const REF_LINK_SKIP_SCREENS = [
    'screen-tool-tanakh', 'screen-torah-reader', 'screen-tool-michna', 'screen-tool-talmud', 'screen-tool-gemara', 'screen-tool-readings', 'screen-tool-choulhan',
    'screen-game', 'screen-lexgame', 'screen-review', 'screen-dailygame', 'screen-gemgame', 'screen-wheel'
];
// Ceux où l'on ne lie que les livres de loi (Choul'han Aroukh, Rema, Michna Broura, Kitsour) : le Siddour (ses encadrés de halakha), la Bibliothèque et les Commandements.
const REF_LINK_LAW_SCREENS = ['screen-tool-siddur', 'screen-tool-commandments', 'screen-tool-sefarim'];
// Pas de lien dans un lien, un bouton, un champ, ni dans un élément qui réagit déjà au toucher (la ligne d'une liste, par exemple) ; `data-no-ref-links` l'interdit explicitement.
const REF_LINK_SKIP_TAGS = /^(A|BUTTON|INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE|SUMMARY|LABEL|CODE|PRE|TEXT|TSPAN|TITLE)$/;

// Un texte vaut d'être lu s'il a un « 8:8 » ou le nom d'un ouvrage de la bibliothèque cité par son numéro.
const REF_LINK_HINT = /\d+:\d+|\d|Hinoukh|Kitsour|Tanya|Messilat|Kuzari/;

function refLinkScreenOf(node) {
    for (let e = node; e && e !== document.body; e = e.parentElement) if (e.id && e.id.indexOf('screen-') === 0) return e.id;
    const open = document.querySelector('.list-screen:not(.hidden)');
    return open ? open.id : 'screen-main';
}

// Faux si le texte est dans un lien, un bouton, une zone tactile ou un écran exclu ; 'law' : seulement les livres de loi.
function refLinkAllowed(textNode) {
    for (let e = textNode.parentElement; e && e !== document.body; e = e.parentElement) {
        if (REF_LINK_SKIP_TAGS.test(e.nodeName.toUpperCase()) || e.onclick || e.isContentEditable || e.getAttribute('role') === 'button' || e.hasAttribute('data-no-ref-links')) return false;
        if (e.id && e.id.indexOf('screen-') === 0) return REF_LINK_LAW_SCREENS.indexOf(e.id) >= 0 ? 'law' : REF_LINK_SKIP_SCREENS.indexOf(e.id) === -1;
    }
    return true;
}

function refLinkTextNode(node) {
    const text = node.nodeValue;
    if (!REF_LINK_HINT.test(text) || !node.parentNode) return;
    const allowed = refLinkAllowed(node);
    if (!allowed) return;
    const frag = document.createDocumentFragment();
    (allowed === 'law' ? appendLawLinks : appendLinkedText)(frag, text, refLinkScreenOf(node));
    if (!frag.querySelector('button')) return;
    // Dans un bloc en colonne ou en grille (un encadré de résultat), chaque morceau deviendrait une ligne à part (la parenthèse ouvrante, le lien, la parenthèse fermante) : on garde la phrase d'un seul tenant.
    let out = frag;
    if (/flex|grid/.test(getComputedStyle(node.parentNode).display)) {
        out = document.createElement('span');
        out.appendChild(frag);
    }
    node.parentNode.replaceChild(out, node);
}

function refLinkScan(root) {
    if (root.nodeType === Node.TEXT_NODE) { refLinkTextNode(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (REF_LINK_HINT.test(n.nodeValue)) found.push(n);
    found.forEach(refLinkTextNode);
}

(function refLinksStart() {
    if (typeof MutationObserver === 'undefined' || typeof appendLinkedText !== 'function') return;
    let queue = [], timer = 0;
    const flush = () => {
        timer = 0;
        const nodes = queue;
        queue = [];
        nodes.forEach(n => { if (n.isConnected) refLinkScan(n); });
    };
    const observer = new MutationObserver(list => {
        list.forEach(m => {
            if (m.type === 'characterData') queue.push(m.target);
            else m.addedNodes.forEach(n => queue.push(n));
        });
        if (queue.length && !timer) timer = setTimeout(flush, 30);
    });
    const start = () => {
        refLinkScan(document.body);
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
