// Le bandeau des dédicaces sous « Mon étude du jour » (onglet Aujourd'hui) : tous les noms du jour, groupés par intention.
// Données : le serveur des dédicaces (server/dedications/) ; règles : js/dedicationsCore.js. Tout passe par textContent, jamais par du HTML.
// La dernière réponse est gardée sur l'appareil : le bandeau reste affiché sans réseau, le jour même.

// L'adresse du serveur, une fois mis en ligne (server/dedications/README.md). Vide : pas de bandeau, aucune requête.
const DEDICATIONS_URL = '';
const DEDICATIONS_KEY = 'torahaxe_dedications_v1';
const DEDICATIONS_FRESH_MS = 10 * 60 * 1000;

function dedicationsUrl() { return window.TORAHAXE_DEDICATIONS_URL || DEDICATIONS_URL; }   // la variable sert aux essais en local

function dedicationsCached(date) {
    try {
        const c = JSON.parse(localStorage.getItem(DEDICATIONS_KEY) || 'null');
        return c && c.date === date && Array.isArray(c.list) ? c : null;
    } catch (e) { return null; }
}

function dedicationsFill(box, list) {
    const groups = DedicationsCore.group(list);
    box.textContent = '';
    box.hidden = !groups.length;
    groups.forEach(g => {
        const label = document.createElement('p');
        label.className = 'home-dedication-label';
        label.textContent = g.label;
        const names = document.createElement('p');
        names.className = 'home-dedication-names';
        // Chaque nom reste entier sur sa ligne ; le « · » les sépare.
        g.names.forEach((n, i) => {
            const one = document.createElement('span');
            one.textContent = n + (i < g.names.length - 1 ? '\u00a0·' : '');
            names.append(one, ' ');
        });
        box.append(label, names);
    });
}

// Ajoute le bandeau dans la section « Mon étude du jour » pour le jour civil donné.
function dedicationsBanner(section, civil) {
    const base = dedicationsUrl();
    if (!base) return;
    const date = DedicationsCore.dateKey(civil);
    const box = document.createElement('div');
    box.className = 'home-dedications';
    const cached = dedicationsCached(date);
    dedicationsFill(box, cached ? cached.list : []);
    section.appendChild(box);
    if (cached && Date.now() - cached.at < DEDICATIONS_FRESH_MS) return;
    fetch(base + '/v1/dedications?date=' + date)
        .then(res => res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status)))
        .then(data => {
            const list = Array.isArray(data.dedications) ? data.dedications : [];
            try { localStorage.setItem(DEDICATIONS_KEY, JSON.stringify({ date, at: Date.now(), list })); } catch (e) { /* stockage plein : sans conséquence */ }
            dedicationsFill(box, list);
        })
        .catch(() => { /* hors ligne ou serveur indisponible : on garde ce qui est affiché */ });
}
