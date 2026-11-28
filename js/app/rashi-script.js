// =========================================================================
// === ÉCRITURE RACHI DES COMMENTAIRES : LE RÉGLAGE PARTAGÉ (Tanakh, Michna, Talmud) ===
// =========================================================================
// Les règles sont dans js/rashiScriptCore.js (pur, testé). Ici : le stockage, le réglage affiché dans le panneau « Commentateurs » de chaque lecteur, et l'application au texte d'un commentaire.
// Deux réglages gardés sur l'appareil : l'écriture des commentaires (`torahaxe_rashiscript_v1` : off / rashi / all) et la police (`torahaxe_rashi_font_v1` : imprimée par défaut, ou Noto), appliquée
// au document (<html data-rashi-font>) que lit le CSS. Les voyelles du commentaire suivent le réglage « Voyelles et accents / Sans voyelles » de chaque lecteur ; les accents ne sont pas dans
// la police, ils sont retirés (TorahCore.rashiScriptText). Tout le texte passe par des nœuds texte, jamais par du HTML.

const RashiScript = (function () {
    'use strict';
    const SCOPE_KEY = 'torahaxe_rashiscript_v1';
    const LEGACY_KEY = 'torahaxe_tanakh_rashiscript_v1';   // l'ancienne case du Tanakh (« Rachi en écriture Rachi »)
    const FONT_KEY = 'torahaxe_rashi_font_v1';

    const read = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* valable pour cette séance */ } };

    let scope = RashiScriptCore.resolveScope(read(SCOPE_KEY), read(LEGACY_KEY));
    let font = (() => { try { const raw = JSON.parse(read(FONT_KEY)); return RashiScriptCore.normalizeFont(raw && raw.font); } catch (e) { return 'imprime'; } })();

    // La police est posée sur le document : le CSS choisit --rashi-font d'après <html data-rashi-font="noto">.
    function applyFont() {
        if (font === 'noto') document.documentElement.setAttribute('data-rashi-font', 'noto');
        else document.documentElement.removeAttribute('data-rashi-font');
    }
    applyFont();

    function getScope() { return scope; }
    function setScope(value) { scope = RashiScriptCore.normalizeScope(value); write(SCOPE_KEY, scope); }
    function getFont() { return font; }
    function setFont(value) { font = RashiScriptCore.normalizeFont(value); write(FONT_KEY, JSON.stringify({ font: font })); applyFont(); }

    // Ce commentaire s'affiche-t-il en écriture Rachi ? Si oui, le paragraphe `p` reçoit la classe du style.
    function mark(p, commentatorId) {
        const on = RashiScriptCore.applies(scope, commentatorId);
        if (on) p.classList.add('tanakh-comm-script');
        return on;
    }

    // Le texte d'un passage de commentaire en écriture Rachi : les voyelles gardées ou non (`vowels` : 'full' ou 'consonants'), les accents retirés.
    function text(raw, vowels) { return TorahCore.rashiScriptText(raw, vowels === 'full' ? 'full' : 'consonants'); }

    // --- Le réglage affiché ----------------------------------------------------------------------------------------------------------------------
    function segment(label, items, current, onPick) {
        const seg = document.createElement('div');
        seg.className = 'ben-rites seg-' + items.length;
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', label);
        items.forEach(item => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'ben-rite';
            b.textContent = item[1];
            b.setAttribute('aria-pressed', item[0] === current ? 'true' : 'false');
            b.onclick = () => onPick(item[0]);
            seg.appendChild(b);
        });
        return seg;
    }

    // Construit le réglage dans `host` (vidé d'abord). `redraw()` : l'écran se redessine après un changement. `commentators` : les identifiants des exégètes de l'écran, pour dire quand le
    // réglage ne change rien ici (Rachi seul, dans la Michna).
    function mount(host, redraw, commentators) {
        while (host.firstChild) host.removeChild(host.firstChild);
        const title = document.createElement('p');
        title.className = 'tool-small rashiscript-label';
        title.textContent = t('rashiscript.label');
        host.appendChild(title);
        host.appendChild(segment(t('rashiscript.label'), [['off', t('rashiscript.off')], ['rashi', t('rashiscript.rashi')], ['all', t('rashiscript.all')]], scope, value => { setScope(value); redraw(); }));
        if (scope !== 'off') {
            host.appendChild(segment(t('rashiscript.font_label'), [['imprime', t('rashiscript.font_imprime')], ['noto', t('rashiscript.font_noto')]], font, value => {
                setFont(value);
                if (typeof lettersRiteDraw === 'function') { lettersRiteDraw(); lettersMenuDraw(); }
                redraw();
            }));
            const note = document.createElement('p');
            note.className = 'tool-small rashiscript-note';
            note.textContent = t(RashiScriptCore.hasEffect(scope, commentators) ? 'rashiscript.note' : 'rashiscript.note_none');
            host.appendChild(note);
        }
    }

    return { getScope: getScope, setScope: setScope, getFont: getFont, setFont: setFont, applyFont: applyFont, mark: mark, text: text, mount: mount };
})();
