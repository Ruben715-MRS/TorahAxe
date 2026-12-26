// =========================================================================
// === TORAHAXE — TEXTES DE L'INTERFACE (ui/fr.json, puis ui/<langue>.js) ===
// =========================================================================
// Ce fichier charge ui/fr.json, répond à `t('clé.imbriquée', { param })` et traduit les éléments marqués
// `data-i18n` (texte) et `data-i18n-attr` (attributs) du HTML. Le français est la langue de base ; les autres se posent par-dessus (js/languageCore.js,
// docs/langues.md). Un texte français écrit directement dans un écran passe par `tx('Le texte', { param })` : il est rendu tel quel en français.

// Dictionnaire de secours intégré : le strict minimum pour que les boutons de retour restent lisibles si ui/fr.json n'a pas pu être chargé.
const DEFAULT_FR_FALLBACK_UI = {
    nav: {
        validate: "Activer",
        back: "Retour",
        quit: "Quitter"
    }
};

// La langue est connue dès la lecture de ce fichier, avant celle des écrans : leurs tableaux (menus, réglages…) sont construits une fois, au chargement.
// Changer de langue recharge donc la page.
const UI_LANG = (() => {
    let stored = null;
    try { stored = localStorage.getItem(LanguageCore.STORE_KEY); } catch (e) { /* stockage indisponible : la langue du téléphone */ }
    let dev = false;
    try {
        const c = window.Capacitor;
        dev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !(c && c.isNativePlatform && c.isNativePlatform());
    } catch (e) { /* pas d'adresse */ }
    const preferred = typeof navigator === 'undefined' ? [] : navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    return LanguageCore.choose(stored, typeof location !== 'undefined' ? location.search : '', dev, preferred);
})();
// Une langue qui lit les sources telles quelles (l'hébreu) : noms en hébreu, ni traduction ni phonétique.
const UI_SOURCES = !!(LanguageCore.get(UI_LANG) || {}).sources;
// document.write, volontairement : le fichier de langue est lu avant les scripts suivants, y compris dans les applications iOS et Android. Jamais en français.
// Deux fichiers par langue : l'interface (ui/<langue>.js), puis les données des jeux (ui/<langue>-jeux.js).
if (UI_LANG !== LanguageCore.BASE) document.write('<script src="ui/' + UI_LANG + '.js"><\/script><script src="ui/' + UI_LANG + '-jeux.js"><\/script>');
// Le nom anglais de l'office du soir (Arvit ou Maariv), appliqué au fichier de langue à sa première lecture ; en changer recharge la page.
const UI_EVENING = (() => {
    try { return LanguageCore.eveningName(localStorage.getItem(LanguageCore.EVENING_KEY)); } catch (e) { return LanguageCore.eveningName(null); }
})();
// Heures sur 12 h (AM/PM) : en anglais seulement, sauf si « 24h » est choisi ; en changer recharge la page.
const UI_HOUR12 = (() => {
    if (UI_LANG !== 'en') return false;
    try { return LanguageCore.hourFormat(localStorage.getItem(LanguageCore.HOUR_KEY)) === '12'; } catch (e) { return true; }
})();
// Unités américaines : en anglais seulement, sauf si « Metric » est choisi ; en changer recharge la page.
const UI_US = (() => {
    if (UI_LANG !== 'en') return false;
    try { return LanguageCore.unitSystem(localStorage.getItem(LanguageCore.UNITS_KEY)) === 'us'; } catch (e) { return true; }
})();
// Une distance en kilomètres dans l'unité du réglage, arrondie : les textes qui la citent écrivent « km », ou « mi » dans leur version américaine.
function uiDistance(km) { return Math.round(UI_US ? km / 1.609344 : km); }
let uiPackRenamed = false;
function uiPack() {
    const pack = UI_LANG !== LanguageCore.BASE && typeof window !== 'undefined' && window.TORAHAXE_UI ? window.TORAHAXE_UI : null;
    if (pack && !uiPackRenamed) { uiPackRenamed = true; if (UI_US) {
        // Les textes métriques sont convertis ; ceux qui ont leur propre version américaine (ui/en.js, blocs `us` et `usPhrases`) la prennent ensuite.
        if (typeof UsUnitsCore !== 'undefined') UsUnitsCore.deep(pack, ['us', 'usPhrases']);
        LanguageCore.overlay(pack.strings, pack.us);
        LanguageCore.overlay(pack.phrases, pack.usPhrases);
    } LanguageCore.renameEvening(pack, UI_EVENING); }
    return pack;
}

class I18nManager {
    constructor() {
        this.currentLang = UI_LANG;
        this.uiStrings = DEFAULT_FR_FALLBACK_UI;
        this.isLoading = false;
    }

    async init() {
        this.isLoading = true;
        try {
            const res = await fetch('ui/fr.json');
            if (res.ok) this.uiStrings = await res.json();
        } catch (e) {
            console.warn('Could not load ui/fr.json, using built-in strings:', e);
        }
        document.documentElement.lang = this.currentLang;
        const lang = LanguageCore.get(this.currentLang);
        if (lang && lang.dir === 'rtl') document.documentElement.dir = 'rtl';
        // Une langue qui lit les sources telles quelles (l'hébreu) : ni traduction ni résumé sous les textes (css/style.css, .ui-source).
        if (UI_SOURCES) document.documentElement.classList.add('ui-source');
        this.applyTranslations();
        try {
            const appTitle = this.t('app.title');
            const appSubtitle = this.t('app.subtitle');
            if (appTitle && appTitle !== 'app.title') {
                document.title = appSubtitle && appSubtitle !== 'app.subtitle' ? `${appTitle} - ${appSubtitle}` : appTitle;
            }
        } catch (e) { /* le titre du fichier HTML reste */ }
        this.isLoading = false;
        // Les anciens packs de langue d'HistoriAxe : leur cache et leurs réglages n'ont plus d'usage.
        try { if ('caches' in window) caches.delete('historiaxe-data-v1.0.224'); } catch (e) { /* sans importance */ }
    }

    t(key, params) {
        if (!key) return '';
        const keys = key.split('.');
        const pack = uiPack();
        let val = pack ? this.resolveKey(pack.strings, keys) : undefined;
        if (val === undefined || val === null || val === '') val = this.resolveKey(this.uiStrings, keys);
        if (val === undefined || val === null) {
            val = this.resolveKey(DEFAULT_FR_FALLBACK_UI, keys);
        }
        if (val === undefined || val === null) {
            return key;
        }

        if (typeof val === 'string' && params && typeof params === 'object') {
            val = LanguageCore.format(val, params);
        }
        return val;
    }

    resolveKey(obj, keys) {
        let curr = obj;
        for (const k of keys) {
            if (!curr || typeof curr !== 'object') return undefined;
            curr = curr[k];
        }
        return curr;
    }

    // Les textes français du HTML sans clé : cherchés parmi les `phrases` de la langue. Rien à faire en français.
    applyPhrases() {
        const pack = uiPack();
        if (!pack || !pack.phrases) return;
        const swap = text => { const s = text.trim(); const tr = s && LanguageCore.phrase(pack, s); return tr && tr !== s ? text.replace(s, () => tr) : text; };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const n = walker.currentNode;
            if (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
            const v = swap(n.nodeValue);
            if (v !== n.nodeValue) n.nodeValue = v;
        }
        document.querySelectorAll('[aria-label], [title], [placeholder], [alt]').forEach(el => ['aria-label', 'title', 'placeholder', 'alt'].forEach(a => {
            const old = el.getAttribute(a);
            if (old) { const v = swap(old); if (v !== old) el.setAttribute(a, v); }
        }));
    }

    applyTranslations() {
        this.applyPhrases();
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            let params;
            const paramsAttr = el.getAttribute('data-i18n-params');
            if (paramsAttr) {
                try { params = JSON.parse(paramsAttr); } catch (e) { params = undefined; }
            }
            const translated = this.t(key, params);
            if (translated && translated !== key) {
                el.innerText = translated;
            }
        });

        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            const pairs = el.getAttribute('data-i18n-attr').split(';');
            pairs.forEach(pair => {
                const [attr, key] = pair.split(':').map(s => s.trim());
                if (attr && key) {
                    const translated = this.t(key);
                    if (translated && translated !== key) {
                        el.setAttribute(attr, translated);
                    }
                }
            });
        });
    }
}

const i18n = new I18nManager();
const t = (key, params) => i18n.t(key, params);
// Un texte français écrit dans un écran : tx('Télécharger ({size})', { size }). Rendu tel quel en français, traduit par `phrases` sinon.
const tx = (text, params) => LanguageCore.format(LanguageCore.phrase(uiPack(), text), params);
// La locale des dates et des nombres (« fr-FR »).
const uiLocale = () => LanguageCore.get(UI_LANG).locale;
