// =========================================================================
// === FENÊTRE « NOUVELLE MISE À JOUR » (app iPhone seulement) ===
// =========================================================================
// À l'ouverture de l'app et à chaque retour au premier plan (au plus une vérification toutes les 6 h), on demande à l'App Store (API iTunes Lookup) la version publiée ;
// si elle est plus récente que celle installée, une fenêtre propose d'ouvrir la fiche de l'app. Libre : « Plus tard » la repousse de 3 jours. Le calcul est dans
// js/updateCore.js (testé). Toute erreur (hors ligne, API indisponible) est ignorée : l'app continue comme si de rien n'était. Rien n'est envoyé à part l'identifiant public de l'app.
const UPDATE_KEY = 'torahaxe.update.dismissed';
const UPDATE_CHECK_EVERY = 6 * 3600000;
let updateLastCheck = 0;

function updateNative() {
    // iPhone seulement : la version publiée est lue sur l'App Store, et la fiche ouverte est celle de l'App Store (pas de fenêtre sur Android).
    try {
        const c = window.Capacitor;
        return !!(c && c.isNativePlatform && c.isNativePlatform() && !(typeof c.getPlatform === 'function' && c.getPlatform() !== 'ios'));
    } catch (e) { return false; }
}

function updateDismissed() {
    try {
        const d = JSON.parse(localStorage.getItem(UPDATE_KEY));
        return d && typeof d.version === 'string' && typeof d.at === 'number' ? d : null;
    } catch (e) { return null; }
}

async function updateInstalledVersion() {
    try {
        const info = await window.Capacitor.Plugins.App.getInfo();
        return info && info.version ? String(info.version) : null;
    } catch (e) { return null; }
}

async function updateCheck() {
    if (!updateNative() || typeof UpdateCore === 'undefined') return;
    const now = Date.now();
    if (now - updateLastCheck < UPDATE_CHECK_EVERY || document.getElementById('update-prompt')) return;
    updateLastCheck = now;
    try {
        const installed = await updateInstalledVersion();
        if (!installed) return;
        const res = await fetch(UpdateCore.LOOKUP_URL, { cache: 'no-store' });
        if (!res.ok) return;
        const store = UpdateCore.storeVersion(await res.json());
        if (UpdateCore.shouldPrompt(installed, store, updateDismissed(), Date.now())) updateShow(store);
    } catch (e) { updateLastCheck = 0; /* hors ligne ou API indisponible : on réessaiera à la prochaine ouverture */ }
}

function updateNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
}

function updateShow(store) {
    if (document.getElementById('update-prompt')) return;
    const overlay = updateNode('div', 'first-profile-overlay');
    overlay.id = 'update-prompt';
    const card = updateNode('div', 'first-profile-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'update-prompt-title');
    const title = updateNode('h2', 'first-profile-title', t('update.title'));
    title.id = 'update-prompt-title';
    const go = updateNode('button', 'btn', t('update.go'));
    go.type = 'button';
    go.onclick = () => {
        overlay.remove();
        try { window.open(UpdateCore.STORE_URL, '_system'); } catch (e) { window.location.href = UpdateCore.STORE_URL; }
    };
    const later = updateNode('button', 'final-link', t('update.later'));
    later.type = 'button';
    later.onclick = () => {
        try { localStorage.setItem(UPDATE_KEY, JSON.stringify({ version: store, at: Date.now() })); } catch (e) { /* stockage indisponible : on redemandera */ }
        overlay.remove();
    };
    const actions = updateNode('div', 'first-profile-actions');
    actions.append(go, later);
    card.append(title, updateNode('p', 'first-profile-intro', t('update.intro', { version: store })), actions);
    overlay.appendChild(card);
    overlay.addEventListener('click', e => { if (e.target === overlay) later.click(); });
    document.body.appendChild(overlay);
}

// À appeler une fois l'accueil construit (window.onload, js/app/home.js).
function updateStart() {
    if (!updateNative()) return;
    updateCheck();
    try {
        window.Capacitor.Plugins.App.addListener('appStateChange', state => { if (state && state.isActive) updateCheck(); });
    } catch (e) { /* sans l'événement de l'app : la vérification de l'ouverture suffit */ }
}
