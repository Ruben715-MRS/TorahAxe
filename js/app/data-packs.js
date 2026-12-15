// Application native allégée seulement (build --slim ; sans data/packs.json, ce fichier laisse tout passer) : lit les gros textes (data/talmud, data/michna, commentaires du Tanakh) sur l'appareil, et va les chercher sur le site au premier besoin.
// Les écrans continuent d'appeler fetch('data/…') comme avant : ce fichier n'intercepte que les chemins que `data/packs.json` (voir scripts/dataPacks.js) range dans un pack.
// Règles pures : js/dataPacksCore.js. Sur le web, ce fichier ne fait rien (le service worker s'occupe du hors-ligne : js/app/offline.js).
// Texte à afficher quand un chargement échoue : si c'est un texte d'un pack qui n'a pas pu être téléchargé, on le dit (et où le télécharger) ;
// sinon `fallback` (le message habituel de l'écran). Le texte est toujours disponible sans réseau une fois le pack téléchargé (Réglages › Textes hors-ligne).
function packErrorText(e, fallback) {
    const id = e && e.packId;
    const m = id && typeof TorahPacks !== 'undefined' && TorahPacks.active() ? TorahPacks.manifestSync() : null;
    return m && m.packs[id] ? t('tools.pack_missing', { label: m.packs[id].label }) : fallback;
}

const TorahPacks = (() => {
    const DIRECTORY = 'LIBRARY';   // sauvegardé par iOS mais jamais vidé par lui, contrairement à CACHE : on lit sans réseau le Chabbat. À exclure des sauvegardes côté natif si la taille gêne.
    const realFetch = typeof window !== 'undefined' && window.fetch ? window.fetch.bind(window) : null;
    let manifest = null;
    let manifestPromise = null;
    const have = new Set();   // chemins rangés sur l'appareil ET à jour (appris au fil des lectures et des téléchargements)
    const stale = new Set();  // chemins rangés sur l'appareil mais périmés : le texte a changé depuis (empreinte du manifeste ≠ empreinte notée au téléchargement)
    const HASH_KEY = 'torahaxe_pack_hashes_v1';   // chemin → empreinte du fichier téléchargé
    function recorded() { try { return JSON.parse(localStorage.getItem(HASH_KEY)) || {}; } catch (e) { return {}; } }
    function saveRecorded(r) { try { localStorage.setItem(HASH_KEY, JSON.stringify(r)); } catch (e) { /* stockage indisponible : le fichier sera jugé périmé */ } }
    function noteFresh(rel, rec) {   // range `rel` dans have ou stale selon son empreinte notée
        if (DataPacksCore.isCurrent(manifest, rel, rec[rel])) { have.add(rel); stale.delete(rel); } else { have.delete(rel); stale.add(rel); }
    }
    const pending = {};       // chemin → téléchargement en cours (un seul par fichier)

    function fs() {
        const c = window.Capacitor;
        try { return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.Filesystem ? c.Plugins.Filesystem : null; } catch (e) { return null; }
    }
    function active() { return !!(realFetch && fs()); }

    function loadManifest() {
        if (!manifestPromise) {
            manifestPromise = realFetch('data/packs.json')
                .then(r => (r.ok ? r.json() : null))
                .then(m => { manifest = DataPacksCore.valid(m) ? m : null; return manifest; })
                .catch(() => null);
        }
        return manifestPromise;
    }

    function jsonResponse(text) { return new Response(text, { status: 200, headers: { 'Content-Type': 'application/json' } }); }

    function readLocal(rel) {
        return fs().readFile({ path: DataPacksCore.localPath(rel), directory: DIRECTORY, encoding: 'utf8' })
            .then(r => { if (typeof r.data !== 'string') return null; noteFresh(rel, recorded()); return r.data; })
            .catch(() => null);
    }

    // Télécharge un fichier et le range ; résout son texte. Un seul téléchargement à la fois par fichier.
    function download(rel) {
        if (!pending[rel]) {
            pending[rel] = realFetch(DataPacksCore.remoteUrl(manifest, rel))
                .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
                .then(text => {
                    JSON.parse(text);   // jamais de fichier tronqué sur l'appareil
                    return fs().writeFile({ path: DataPacksCore.localPath(rel), directory: DIRECTORY, encoding: 'utf8', data: text, recursive: true }).then(() => {
                        const rec = recorded();
                        const h = DataPacksCore.hashOf(manifest, rel);
                        if (h) { rec[rel] = h; saveRecorded(rec); }
                        have.add(rel); stale.delete(rel);
                        return text;
                    });
                })
                .catch(e => { if (e && typeof e === 'object') e.packId = DataPacksCore.packOf(manifest, rel); throw e; })
                .finally(() => { delete pending[rel]; });
        }
        return pending[rel];
    }

    function packFetch(input, init) {
        const url = typeof input === 'string' ? input : (input && input.url);
        const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (!url || method !== 'GET') return realFetch(input, init);
        const rel = DataPacksCore.dataPath(url, document.baseURI);
        if (!rel || rel === 'packs.json') return realFetch(input, init);
        return loadManifest().then(m => {
            if (!m || !DataPacksCore.packOf(m, rel)) return realFetch(input, init);
            return readLocal(rel).then(text => {
                if (text !== null && !stale.has(rel)) return jsonResponse(text);
                // Absent, ou périmé : on télécharge ; hors connexion, un texte périmé vaut mieux que pas de texte.
                return download(rel).then(jsonResponse, err => { if (text !== null) return jsonResponse(text); throw err; });
            });
        });
    }

    // --- Gestion des packs (écran Réglages) ---------------------------------------------------------------------------------------------------------
    function exists(rel) { return fs().stat({ path: DataPacksCore.localPath(rel), directory: DIRECTORY }).then(() => true, () => false); }

    function status(id) {
        return loadManifest().then(m => {
            if (!m || !m.packs[id]) return null;
            const files = Object.keys(m.packs[id].files);
            const rec = recorded();
            return Promise.all(files.map(rel => (have.has(rel) ? true : exists(rel).then(ok => { if (ok) noteFresh(rel, rec); return ok; }))))
                .then(() => DataPacksCore.progress(m, id, have, stale));
        });
    }

    // Télécharge tout ce qui manque d'un pack, 4 fichiers à la fois. `onProgress({ done, total })`. Résout { failed }.
    function downloadPack(id, onProgress) {
        return status(id).then(st => {
            if (!st) return { failed: 0 };
            const todo = st.missing.slice();
            let done = st.have, failed = 0;
            const worker = () => (todo.length ? download(todo.shift()).catch(() => { failed++; }).then(() => { done++; if (onProgress) onProgress({ done, total: st.total }); return worker(); }) : Promise.resolve());
            return Promise.all([worker(), worker(), worker(), worker()]).then(() => ({ failed }));
        });
    }

    function removePack(id) {
        return loadManifest().then(m => {
            if (!m || !m.packs[id]) return;
            return Promise.all(Object.keys(m.packs[id].files).map(rel => fs().deleteFile({ path: DataPacksCore.localPath(rel), directory: DIRECTORY }).catch(() => { /* absent : rien à retirer */ }).then(() => { have.delete(rel); stale.delete(rel); })))
                .then(() => { const rec = recorded(); Object.keys(m.packs[id].files).forEach(rel => { delete rec[rel]; }); saveRecorded(rec); });
        });
    }

    function manifestNow() { return loadManifest(); }

    if (active()) window.fetch = packFetch;
    return { active, manifest: manifestNow, manifestSync: () => manifest, status, downloadPack, removePack };
})();
