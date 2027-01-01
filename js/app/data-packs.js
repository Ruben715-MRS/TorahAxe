// Application native allégée seulement (build --slim ; sans data/packs.json, ce fichier laisse tout passer) : lit les gros textes (data/talmud, data/michna, commentaires du Tanakh) sur l'appareil, et va les chercher sur le site au premier besoin.
// Les écrans continuent d'appeler fetch('data/…') comme avant : ce fichier n'intercepte que les chemins que `data/packs.json` (voir scripts/dataPacks.js) range dans un pack.
// Règles pures : js/dataPacksCore.js. Sur le web, ce fichier ne fait rien (le service worker s'occupe du hors-ligne : js/app/offline.js).
// Texte à afficher quand un chargement échoue : si c'est un texte d'un pack qui n'a pas pu être téléchargé, on le dit (et où le télécharger) ;
// sinon `fallback` (le message habituel de l'écran). Le texte est toujours disponible sans réseau une fois le pack téléchargé (Réglages › Textes hors-ligne).
function packErrorText(e, fallback) {
    const id = e && e.packId;
    const m = id && typeof TorahPacks !== 'undefined' && TorahPacks.native() ? TorahPacks.manifestSync() : null;
    return m && m.packs[id] ? t('tools.pack_missing', { label: tx(m.packs[id].label) }) : fallback;
}

// Carte « télécharger un pack » : texte, gros bouton bleu avec la taille entre parenthèses, barre de progression, détail technique en petit.
// `onDone` est rappelé quand le pack est complet. Utilisée par packShowError (un texte n'a pas pu être chargé) et packOffer (proposition permanente en haut de l'écran).
function packCard(id, pack, textStr, noteStr, onDone, label) {
    const size = DataPacksCore.formatBytes(pack.bytes);
    const card = document.createElement('div');
    card.className = 'pk-card';
    const text = document.createElement('p');
    text.className = 'pk-text';
    text.textContent = textStr;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pk-btn';
    const idleLabel = (label || tx('Télécharger')) + ' (' + size + ')';
    btn.textContent = idleLabel;
    const bar = document.createElement('div');
    bar.className = 'pk-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    const fill = document.createElement('div');
    fill.className = 'pk-bar-fill';
    bar.appendChild(fill);
    const note = document.createElement('p');
    note.className = 'pk-note';
    note.textContent = noteStr || '';
    card.append(text, btn, bar, note);
    btn.onclick = () => {
        if (btn.disabled) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) { note.textContent = tx('Pas de connexion : le téléchargement est impossible pour le moment.'); return; }
        btn.disabled = true;
        bar.hidden = false;
        note.textContent = '';
        const show = (done, total) => {
            const pct = DataPacksCore.percent(done, total);
            fill.style.width = pct + '%';
            bar.setAttribute('aria-valuenow', String(pct));
            btn.textContent = tx('Téléchargement… {pct} %', { pct });
        };
        show(0, 1);
        TorahPacks.downloadPack(id, p => show(p.done, p.total)).then(r => {
            if (r && r.failed) {
                btn.disabled = false;
                btn.textContent = tx('Réessayer ({size})', { size });
                note.textContent = tx('{failed} fichier(s) n\'ont pas pu être téléchargés (connexion ?). Ce qui est déjà arrivé est conservé.', { failed: r.failed });
                return;
            }
            if (onDone) onDone();
        }, err => {
            btn.disabled = false;
            btn.textContent = idleLabel;
            note.textContent = tx('Le téléchargement a échoué{v}.', { v: err && err.message ? ' (' + err.message + ')' : '' });
        });
    };
    return card;
}

// Remplace le message d'erreur `msg` (un <p>) : si un texte de pack n'a pas pu être chargé, une carte propose de télécharger le pack ; sinon `fallback`.
// `retry` est rappelé quand le pack est complet (l'écran se redessine). L'explication technique (HTTP 403, « Failed to fetch »…) est affichée en petit.
function packShowError(msg, e, fallback, retry) {
    const id = e && e.packId;
    const m = id && typeof TorahPacks !== 'undefined' && TorahPacks.native() ? TorahPacks.manifestSync() : null;
    msg.textContent = '';
    if (!m || !m.packs[id]) { msg.textContent = fallback + (typeof TorahPacks !== 'undefined' && TorahPacks.native() && e && e.message ? ' (' + String(e.message) + ')' : ''); return; }
    const reason = e && e.message ? tx('Détail\u00A0: {v}', { v: String(e.message) }) : '';
    msg.appendChild(packCard(id, m.packs[id], tx('Ce texte fait partie de «\u00A0{label}\u00A0», qui n\'est pas encore sur l\'appareil.', { label: tx(m.packs[id].label) }), reason, () => { msg.textContent = ''; if (retry) retry(); }));
}

// Proposition permanente en haut d'un écran (Michna, Talmud) : tant que le pack `id` n'est pas complet sur l'appareil, une carte propose de le télécharger.
// `anchorId` : l'élément (le message de l'écran) devant lequel la carte s'insère. Sans effet sur le web et dans l'app qui embarque tout.
const PACK_DISMISS_KEY = 'torahaxe_pack_dismissed_v1';
function packDismissed(key) { try { return !!(JSON.parse(localStorage.getItem(PACK_DISMISS_KEY)) || {})[key]; } catch (e) { return false; } }
function packDismiss(key) { try { const d = JSON.parse(localStorage.getItem(PACK_DISMISS_KEY)) || {}; d[key] = true; localStorage.setItem(PACK_DISMISS_KEY, JSON.stringify(d)); } catch (e) { /* tant pis : l'encadré reviendra */ } }

// Petite croix en haut à droite d'une carte ; `onClick` la masque.
function packCloseButton(onClick) {
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'pk-close';
    x.setAttribute('aria-label', tx('Masquer cet encadré'));
    x.title = tx('Masquer (toujours disponible dans Aa › Textes hors-ligne et dans Réglages)');
    x.textContent = '×';
    x.onclick = onClick;
    return x;
}

// Encadré en tête d'une zone de texte (le commentaire ouvert dans son panneau). Masquable ; ne se montre que si le pack `id` est incomplet.
// `dismissKey` : sous quel nom se retient le masquage ; `onDone` : rappelé quand le téléchargement est fini (la zone se refait).
function packInline(container, id, dismissKey, onDone) {
    if (typeof TorahPacks === 'undefined' || !TorahPacks.native() || !container) return;
    const token = container._pkToken = (container._pkToken || 0) + 1;   // la zone est reconstruite à chaque affichage : on ignore une réponse tardive
    TorahPacks.manifest().then(m => {
        if (!m || !m.packs[id]) return;
        return TorahPacks.status(id).then(prog => {
            if (container._pkToken !== token || !prog || prog.complete) return;
            const st = DataPacksCore.state(prog);
            if (packDismissed(dismissKey) && st !== 'outdated') return;
            const text = st === 'outdated' ? tx('Des textes de «\u00A0{label}\u00A0» ont été corrigés. Mettez-les à jour pour avoir la dernière version.', { label: tx(m.packs[id].label) })
                : tx('Pour lire ces commentaires sans connexion, téléchargez «\u00A0{label}\u00A0». Sans cela, chaque texte se télécharge à sa première ouverture (connexion nécessaire).', { label: tx(m.packs[id].label) });
            const label = st === 'outdated' ? tx('Mettre à jour') : (st === 'partial' ? tx('Compléter') : tx('Télécharger'));
            const card = packCard(id, { bytes: prog.missingBytes }, text, '', onDone, label);
            card.appendChild(packCloseButton(() => { packDismiss(dismissKey); card.remove(); }));
            container.insertBefore(card, container.firstChild);
        });
    }).catch(() => { /* pas d'encadré : le commentaire s'affiche quand même */ });
}

function packOffer(anchorId, id, pageCard) {
    if (typeof TorahPacks === 'undefined' || !TorahPacks.native()) return;
    const anchor = document.getElementById(anchorId);
    if (!anchor || !anchor.parentNode) return;
    const hostId = anchorId + '-pack';
    let host = document.getElementById(hostId);
    if (!host) { host = document.createElement('div'); host.id = hostId; anchor.parentNode.insertBefore(host, anchor); }
    // Le même encadré est aussi rangé dans le panneau « Aa » de l'écran (anchorId « tool-michna-msg » → « tool-michna-sheet-pack »), où il reste accessible une fois masqué ici.
    const sheetBox = document.getElementById(anchorId.replace(/-msg$/, '') + '-sheet-pack');
    const sheetHost = sheetBox && sheetBox.querySelector('div');
    const refresh = () => packOffer(anchorId, id, pageCard);
    TorahPacks.manifest().then(m => {
        if (!m || !m.packs[id]) return;
        return TorahPacks.status(id).then(prog => {
            host.textContent = '';
            if (sheetHost) sheetHost.textContent = '';
            if (sheetBox) sheetBox.hidden = true;
            if (!prog || prog.complete) return;
            const st = DataPacksCore.state(prog);
            const text = st === 'outdated' ? tx('Des textes de «\u00A0{label}\u00A0» ont été corrigés. Mettez-les à jour pour avoir la dernière version.', { label: tx(m.packs[id].label) })
                : tx('Pour lire sans connexion, téléchargez «\u00A0{label}\u00A0». Sans cela, chaque texte se télécharge à sa première ouverture (connexion nécessaire).', { label: tx(m.packs[id].label) });
            const label = st === 'outdated' ? tx('Mettre à jour') : (st === 'partial' ? tx('Compléter') : tx('Télécharger'));
            if (sheetHost) { sheetHost.appendChild(packCard(id, { bytes: prog.missingBytes }, text, '', refresh, label)); sheetBox.hidden = false; }
            // Masqué par l'utilisateur : l'encadré ne revient en haut de l'écran que pour une mise à jour (textes corrigés).
            if (pageCard === false || (packDismissed(id) && st !== 'outdated')) return;
            const card = packCard(id, { bytes: prog.missingBytes }, text, '', refresh, label);
            card.appendChild(packCloseButton(() => { packDismiss(id); host.textContent = ''; }));
            host.appendChild(card);
        });
    }).catch(() => { /* pas de proposition : le reste de l'écran fonctionne */ });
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
    // Application native (même si le plugin de stockage n'est pas encore prêt au chargement de la page : on l'attend à chaque lecture plutôt qu'une seule fois, au démarrage).
    function native() {
        const c = window.Capacitor;
        try { return !!(realFetch && c && c.isNativePlatform && c.isNativePlatform()); } catch (e) { return false; }
    }
    function tag(e, rel) {   // marque l'erreur d'un fichier de pack : les écrans proposent alors le téléchargement
        if (e && typeof e === 'object') e.packId = DataPacksCore.packOf(manifest, rel);
        return e;
    }

    function loadManifest() {
        if (!manifestPromise) {
            manifestPromise = realFetch('data/packs.json')
                .then(r => (r.ok ? r.json() : null))
                .then(m => { manifest = DataPacksCore.valid(m) ? DataPacksCore.forLang(m, UI_LANG) : null; return manifest; })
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

    const READ_RETRIES = 2, PACK_RETRIES = 4;   // un texte ouvert à l'écran n'attend que quelques secondes ; un pack entier peut patienter davantage
    // Le texte d'un fichier distant, redemandé après un échec passager (DataPacksCore.retryDelay). Hors connexion, on renonce tout de suite.
    function fetchText(rel, retries, attempt) {
        const n = attempt || 1;
        let status = 0;
        return realFetch(DataPacksCore.remoteUrl(manifest, rel))
            .then(r => { status = r.status; if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
            .then(text => { status = 0; JSON.parse(text); return text; })   // jamais de fichier tronqué sur l'appareil
            .catch(e => {
                const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
                const wait = offline ? null : DataPacksCore.retryDelay(n, status === 200 ? 0 : status, retries, Math.random());
                if (wait === null) throw e;
                return new Promise(ok => setTimeout(ok, wait)).then(() => fetchText(rel, retries, n + 1));
            });
    }

    // Télécharge un fichier et le range ; résout son texte. Un seul téléchargement à la fois par fichier.
    function download(rel, retries) {
        if (!pending[rel]) {
            pending[rel] = fetchText(rel, retries === undefined ? READ_RETRIES : retries)
                .then(text => {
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
        if (!rel || rel === 'packs.json') {
            if (rel === 'packs.json') return realFetch(input, init);
            return realFetch(input, init);
        }
        return loadManifest().then(m => {
            if (!m) return realFetch(input, init);
            if (!DataPacksCore.packOf(m, rel)) return realFetch(input, init);
            // Sans stockage disponible, on lit le texte en ligne sans le garder (mieux qu'une erreur).
            if (!fs()) return realFetch(DataPacksCore.remoteUrl(m, rel)).then(r => { if (!r.ok) throw tag(new Error('HTTP ' + r.status), rel); return r; }, e => { throw tag(e, rel); });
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
        if (!fs()) return Promise.reject(new Error(tx('stockage de l\'appareil indisponible')));
        return status(id).then(st => {
            if (!st) return { failed: 0 };
            const todo = st.missing.slice();
            let done = st.have, failed = 0;
            const worker = () => (todo.length ? download(todo.shift(), PACK_RETRIES).catch(() => { failed++; }).then(() => { done++; if (onProgress) onProgress({ done, total: st.total }); return worker(); }) : Promise.resolve());
            return Promise.all([worker(), worker(), worker(), worker()]).then(() => ({ failed }));
        });
    }

    function removePack(id) {
        return loadManifest().then(m => {
            if (!m || !m.packs[id]) return;
            const files = Object.keys(m.packs[id].files).concat(m.packs[id].others || []);
            return Promise.all(files.map(rel => fs().deleteFile({ path: DataPacksCore.localPath(rel), directory: DIRECTORY }).catch(() => { /* absent : rien à retirer */ }).then(() => { have.delete(rel); stale.delete(rel); })))
                .then(() => { const rec = recorded(); files.forEach(rel => { delete rec[rel]; }); saveRecorded(rec); });
        });
    }

    function manifestNow() { return loadManifest(); }

    // On remplace fetch et on verrouille : si autre chose (le pont Capacitor, un autre script) le réaffecte plus tard, les lectures de textes de pack ne repartent pas vers le binaire, où elles n'existent pas.
    if (native()) {
        try { Object.defineProperty(window, 'fetch', { configurable: true, get: () => packFetch, set: () => { /* ignoré */ } }); } catch (e) { window.fetch = packFetch; }
    }
    // Pour l'écran Réglages : l'interception est-elle bien en place ?
    return { active, native, manifest: manifestNow, manifestSync: () => manifest, status, downloadPack, removePack };
})();
