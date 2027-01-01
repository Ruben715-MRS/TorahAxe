// Sauvegardes automatiques. iCloud (Réglages › Mes données), iPhone et iPad : éteinte au départ. Android : plus bas. Les règles sont dans js/cloudBackupCore.js, le plugin natif dans
// ios/App/App/CloudBackupPlugin.swift. Elle est écrite à l'ouverture de l'application et quand elle passe en arrière-plan.
function cbPlugin() {
    const c = window.Capacitor;
    return c && c.isNativePlatform && c.isNativePlatform() && c.getPlatform && c.getPlatform() === 'ios' && c.Plugins && c.Plugins.CloudBackup ? c.Plugins.CloudBackup : null;
}
let cbRemote;          // undefined : pas encore lue ; null : aucune ; { date, code }
let cbAvailable = true;
let cbAsk = '';        // 'restore' | 'delete' : le geste attend une seconde pression
let cbNote = '';
let cbChain = Promise.resolve();
function cbState() { try { return CloudBackupCore.state(localStorage.getItem(CloudBackupCore.STATE_KEY)); } catch (e) { return { on: false, seen: '' }; } }
function cbSetState(st) { try { localStorage.setItem(CloudBackupCore.STATE_KEY, JSON.stringify(st)); } catch (e) { /* stockage indisponible */ } }
async function cbRead() {
    const r = await cbPlugin().read();
    cbAvailable = r.available !== false;
    cbRemote = r.value ? CloudBackupCore.parse(r.value) : null;
    return cbRemote;
}
// Écrit la sauvegarde si elle est activée ; `force` : remplacer celle d'un autre appareil (la personne l'a demandé).
function cbSave(force) {
    const run = async () => {
        if (!cbPlugin() || !cbState().on) return;
        await cbRead();
        const todo = CloudBackupCore.decide(cbRemote, cbState());
        if (!cbAvailable || (todo !== 'write' && !force)) return;
        const code = await trMakeCode(CloudBackupCore.filter(dtEntries()));
        if (code.length > CloudBackupCore.MAX_CHARS) { cbNote = tx('La sauvegarde dépasse la place disponible dans iCloud : utilisez « Sauvegarder ».'); return; }
        const value = { date: new Date().toISOString(), code: code };
        cbSetState({ on: true, seen: cbState().seen, pending: value.date });   // avant d'écrire : la suite peut ne jamais s'exécuter
        await cbPlugin().write({ value: JSON.stringify(value) });
        cbRemote = value;
        cbSetState({ on: true, seen: value.date });
    };
    cbChain = cbChain.then(run).catch(() => { /* iCloud indisponible : on réessaiera */ });
    return cbChain;
}
async function cbRestore() {
    const r = await trReadCode(cbRemote.code);
    if (!r.ok) { cbNote = r.error; apRender(); return; }
    cbSetState({ on: true, seen: cbRemote.date });
    dtApply(r.data);
}
function cbDate(iso) { return new Date(iso).toLocaleString(uiLocale(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
// Le bloc de « Mes données » ; null hors de l'application iPhone.
function cbSection() {
    if (!cbPlugin()) return null;
    const box = document.createElement('div');
    box.className = 'settings-actions cb-section';     // le même espace entre les boutons que dans le reste de « Mes données »
    const line = text => { const p = document.createElement('p'); p.className = 'modal-desc'; p.textContent = text; box.appendChild(p); };
    if (cbRemote === undefined) { cbRead().then(apRender, () => { cbRemote = null; cbAvailable = false; apRender(); }); return box; }
    const st = cbState();
    if (!cbAvailable) { line(tx('Sauvegarde iCloud : connectez-vous à iCloud dans les réglages de l\'iPhone.')); return box; }
    const other = CloudBackupCore.foreign(cbRemote, st);
    const paused = st.on && other;
    if (paused) {
        line(tx('Sauvegarde automatique en pause\u00A0: la copie d\'iCloud vient d\'un autre appareil ou d\'avant une réinstallation. «\u00A0Remplacer par cet appareil\u00A0» garde les données d\'ici, «\u00A0Restaurer depuis iCloud\u00A0» reprend celles de la copie.'));
        box.lastChild.classList.add('cb-paused');
    }
    const buttons = [dtButton(st.on ? tx('Désactiver iCloud') : tx('Sauvegarder dans iCloud'), () => {
        cbSetState({ on: !st.on, seen: st.seen, pending: st.pending });
        cbAsk = ''; cbNote = '';
        if (st.on) apRender(); else cbSave(false).then(apRender);
    })];
    if (cbRemote) buttons.push(dtButton(cbAsk === 'delete' ? tx('Confirmer la suppression') : tx('Supprimer d\'iCloud'), () => {
        if (cbAsk !== 'delete') { cbAsk = 'delete'; apRender(); return; }
        cbAsk = '';
        cbSetState({ on: false, seen: '' });
        cbPlugin().remove().then(() => { cbRemote = null; apRender(); });
    }));
    box.appendChild(dtActionRow(buttons));
    if (cbRemote) {
        const more = [dtButton(cbAsk === 'restore' ? tx('Confirmer la restauration') : tx('Restaurer depuis iCloud'), () => {
            if (cbAsk !== 'restore') { cbAsk = 'restore'; apRender(); return; }
            cbAsk = '';
            cbRestore();
        })];
        if (paused) more.push(dtButton(tx('Remplacer par cet appareil'), () => cbSave(true).then(apRender)));
        box.appendChild(dtActionRow(more));
        line(tx('Dernière sauvegarde iCloud\u00A0: {v}{v2}', { v: cbDate(cbRemote.date), v2: other && !paused ? tx(' (faite par un autre appareil ou avant une réinstallation ; rien n\'est écrasé sans votre accord).') : '.' }));
    } else line(st.on ? tx('iCloud est activé.') : tx('Sauvegarde automatique dans votre iCloud, sans compte dans TorahAxe.'));
    if (cbNote) line(cbNote);
    return box;
}
// --- Android ------------------------------------------------------------------------------------------------------------------------------
// La sauvegarde Google d'Android copie des fichiers, pas des rubriques : l'application écrit donc la liste choisie dans un fichier, seul sauvegardé
// (android/app/src/main/res/xml). Après une réinstallation, Android le remet en place et l'application le relit au premier lancement.
const CB_ANDROID_MARK = 'torahaxe_android_backup_v1';   // posée une fois la relecture faite : avant cela, on n'écrit pas par-dessus le fichier
const CB_FILE = { path: 'backup/torahaxe.json', directory: 'LIBRARY' };
function cbFiles() {
    const c = window.Capacitor;
    return c && c.isNativePlatform && c.isNativePlatform() && c.getPlatform && c.getPlatform() === 'android' && c.Plugins && c.Plugins.Filesystem ? c.Plugins.Filesystem : null;
}
function cbAndroidSave() {
    const files = cbFiles();
    if (!files || !localStorage.getItem(CB_ANDROID_MARK)) return Promise.resolve();
    const data = JSON.stringify(DataCore.buildExport(CloudBackupCore.filter(dtEntries())));
    return files.writeFile(Object.assign({ data: data, encoding: 'utf8', recursive: true }, CB_FILE)).catch(() => { /* on réessaiera */ });
}
async function cbAndroidStart() {
    const files = cbFiles();
    if (!files) return;
    if (!localStorage.getItem(CB_ANDROID_MARK)) {
        let found = null;
        if (CloudBackupCore.isFresh(dtEntries())) {
            try { found = DataCore.parseImport((await files.readFile(Object.assign({ encoding: 'utf8' }, CB_FILE))).data); } catch (e) { /* pas de sauvegarde */ }
        }
        localStorage.setItem(CB_ANDROID_MARK, '1');
        if (found && found.ok) { dtApply(found.data); return; }
    }
    await cbAndroidSave();
}
// « Effacer mes données » : la copie part aussi, sinon elle reviendrait au lancement suivant.
function cbAndroidForget() {
    const files = cbFiles();
    return files ? files.deleteFile(CB_FILE).catch(() => { /* pas de copie */ }) : Promise.resolve();
}
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => { cbAndroidStart(); setTimeout(() => cbSave(false), 3000); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { cbSave(false); cbAndroidSave(); } });
}
