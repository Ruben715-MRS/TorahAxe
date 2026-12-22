// Prototype du réveil de Chabbat et de Yom Tov : un banc d'essai pour mesurer, téléphone verrouillé, si la sonnerie part à l'heure et s'arrête seule.
// Dans Réglages › Lieu et rappels, et SEULEMENT dans une version de débogage : le plugin natif WakeTest n'est pas dans les versions publiées
// (android/app/src/debug, `#if DEBUG` dans ios/App/App/WakeTestPlugin.swift). Sur le site et dans l'app publiée, rien ne s'affiche.
// Textes en dur, exprès : cet écran sera remplacé par le vrai réglage. Mode d'emploi et grille d'essai : docs/reveil-chabbat.md.

let wtForm = { delay: 2, method: 'notifications', rings: 3, seconds: 60 };

function wtPlugin() {
    const c = window.Capacitor;
    return c && c.isNativePlatform && c.isNativePlatform() && c.isPluginAvailable && c.isPluginAvailable('WakeTest') && c.Plugins ? c.Plugins.WakeTest || null : null;
}

function wtClock(ms) {
    return new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// Une ligne du journal en français.
function wtDescribe(e) {
    const d = e.detail;
    switch (e.event) {
        case 'scheduled': return 'Essai programmé' + (d === 'alarmkit' ? ' (alarme système)' : d === 'notifications' ? ' (notifications)' : ' (' + d + ' s)');
        case 'fired': return 'Alarme reçue, ' + (Number(d) > 1 ? 'avec ' + d + ' s de retard' : 'à l’heure');
        case 'ringing': return 'Sonnerie lancée, volume d’alarme à ' + d + ' %';
        case 'stopped': return 'Arrêtée toute seule après ' + d + ' s';
        case 'delivered': return 'Notification remise';
        case 'alarm_state': return 'Alarme système : ' + ({ scheduled: 'en attente', alerting: 'sonne', none: 'terminée' }[d] || d);
        case 'rearmed': return 'Téléphone redémarré : alarme reprogrammée';
        case 'missed': return 'Téléphone éteint à l’heure prévue : alarme manquée';
        case 'cancelled': return 'Essai annulé';
        default: return 'Erreur : ' + d;
    }
}

function wakeTestRender(body) {
    const p = wtPlugin();
    if (!p) return;
    const box = uiNode('div', 'wake-test');
    box.id = 'wake-test';
    body.appendChild(box);
    wtRefresh();
}

function wtRefresh() {
    const p = wtPlugin();
    if (!p) return Promise.resolve();
    return p.status().then(s => {
        const box = document.getElementById('wake-test');
        if (box) wtFill(box, s);
    }, () => {});
}

function wtFill(box, s) {
    box.textContent = '';
    const ios = s.platform === 'ios';
    box.appendChild(uiListHead('Réveil de Chabbat (essai)'));
    const list = uiList();
    const select = (id, title, key, options) => list.appendChild(uiSelectRow({
        id: id, title: title, options: options, value: wtForm[key],
        onChange: v => { wtForm[key] = key === 'method' ? v : Number(v); wtFill(box, s); }
    }));
    if (ios && s.methods.length > 1) select('wt-method', 'Méthode', 'method', [['notifications', 'Notifications'], ['alarmkit', 'Alarme système']]);
    select('wt-delay', 'Sonner dans', 'delay', [[1, '1 min'], [2, '2 min'], [10, '10 min'], [60, '1 h'], [480, '8 h']]);
    if (!ios) select('wt-seconds', 'Durée', 'seconds', [[30, '30 s'], [60, '1 min'], [120, '2 min']]);
    else if (wtForm.method === 'notifications') select('wt-rings', 'Sonneries de 29 s', 'rings', [[1, '1'], [2, '2'], [3, '3']]);
    list.appendChild(uiLinkRow({ id: 'wt-go', title: 'Programmer l’essai', sub: s.at ? 'Prévu à ' + wtClock(s.at) : 'Puis verrouillez le téléphone et n’y touchez plus', onClick: wtSchedule }));
    if (s.at) list.appendChild(uiLinkRow({ id: 'wt-cancel', title: 'Annuler l’essai', onClick: () => wtPlugin().cancel().then(wtRefresh) }));
    else if (ios) list.appendChild(uiLinkRow({ id: 'wt-cancel', title: 'Arrêter la sonnerie', onClick: () => wtPlugin().cancel().then(wtRefresh) }));
    box.appendChild(list);

    const state = ios ? ['Volume des médias ' + s.volume + ' % (celui de la sonnerie se règle à part)', { enabled: 'notifications urgentes autorisées', disabled: 'notifications urgentes refusées dans les réglages de l’iPhone' }[s.urgent] || 'notifications urgentes indisponibles']
        : ['Volume d’alarme ' + s.volume + ' %', s.exact ? 'alarmes exactes autorisées' : 'alarmes exactes à autoriser', s.battery ? 'batterie sans restriction' : 'économie de batterie active'];
    box.appendChild(uiListFoot(state.join(' · ')));

    box.appendChild(uiListHead('Journal'));
    const log = uiList();
    (s.log || []).slice(-12).reverse().forEach(e => {
        const row = uiNode('div', 'ui-row');
        row.appendChild(uiRowText(wtDescribe(e), new Date(e.at).toLocaleDateString('fr-FR') + ' à ' + wtClock(e.at)));
        log.appendChild(row);
    });
    if (log.childElementCount) box.appendChild(log);
    else box.appendChild(uiListFoot('Aucun essai pour l’instant.'));
    if (ios) box.appendChild(uiListFoot('Sur iPhone, l’app ne voit pas toujours la fin d’une alarme système : notez vous-même combien de temps elle sonne.'));
}

function wtSchedule() {
    const at = Date.now() + wtForm.delay * 60000;
    return wtPlugin().schedule({ at: at, method: wtForm.method, rings: wtForm.rings, seconds: wtForm.seconds }).then(r => {
        showToast(r.ok ? 'Réveil d’essai prévu à ' + wtClock(at)
            : r.reason === 'exact' ? 'Autorisez « Alarmes et rappels », puis programmez de nouveau.'
                : 'Autorisation refusée : ouvrez les réglages du téléphone, puis TorahAxe.');
    }, e => showToast('Échec : ' + (e && e.message || e))).then(wtRefresh);
}

// Au retour dans l'app après la sonnerie, le journal se met à jour.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && document.getElementById('wake-test')) wtRefresh(); });
