// =========================================================================
// === RÉGLAGES › RÉVEIL DE CHABBAT ET DE YOM TOV ===
// =========================================================================
// Se lever pour Chaharit, et de la sieste pour Min'ha, les jours où l'on ne touche pas au téléphone : la sonnerie s'arrête seule. Éteint au départ.
// Calcul : js/wakeAlarmCore.js ; programmation, avec les autres rappels : js/notifications.js. Le groupe n'apparaît que dans l'app (iPhone, Android).

let wakeStatus = null;   // Android : { exact, volume }, lu à chaque ouverture de la page

function wakeGet() {
    try { return WakeAlarmCore.normalize(JSON.parse(localStorage.getItem(WakeAlarmCore.KEY) || 'null')); } catch (e) { return WakeAlarmCore.defaults(); }
}

function wakeSave(next) {
    try { localStorage.setItem(WakeAlarmCore.KEY, JSON.stringify(WakeAlarmCore.normalize(next))); } catch (e) { /* valable pour cette séance */ }
    TorahAxeNotifications.scheduleZmanim();
    apRender();
}

function wakeAndroid() {
    const c = window.Capacitor;
    return c && c.Plugins && c.Plugins.WakeAlarm ? c.Plugins.WakeAlarm : null;
}

function wakePlace() {
    try { return ZmanimCore.normalizePlace(JSON.parse(localStorage.getItem('zmanimPlace') || 'null')); } catch (e) { return null; }
}

function wakeToggle(on) {
    const s = wakeGet();
    s.on = on;
    if (!on) { wakeSave(s); return; }
    if (!wakePlace()) { showToast(t('wake.need_place'), 5000); apRender(); return; }
    TorahAxeNotifications.enableZmanim().then(ok => {
        if (!ok) { showToast(t('wake.denied'), 5000); apRender(); return; }
        wakeSave(s);
        wakeRefresh();
    });
}

// Android : l'autorisation d'alarme exacte et le volume peuvent changer hors de l'app.
function wakeRefresh() {
    const w = wakeAndroid();
    if (!w) return;
    w.status().then(r => {
        const changed = !wakeStatus || wakeStatus.exact !== r.exact || wakeStatus.volume !== r.volume;
        const granted = wakeStatus && !wakeStatus.exact && r.exact;
        wakeStatus = r;
        if (granted) TorahAxeNotifications.scheduleZmanim();
        if (changed && document.getElementById('wake-alarm')) apRender();
    }, () => {});
}

function wakeTimeInput(id, value, label, onChange) {
    const input = uiNode('input', 'ui-row-time');
    input.type = 'time';
    input.id = id;
    input.value = value;
    input.setAttribute('aria-label', label);
    input.onchange = () => { if (WakeAlarmCore.validTime(input.value)) onChange(input.value); else apRender(); };
    return input;
}

function wakeNext(s, place) {
    if (!place) return [];
    const israel = localStorage.getItem('torahaxe_domicile_v1');
    return WakeAlarmCore.plan(s, place, zmStoredOpts(), Date.now(), israel === 'israel' ? true : israel === 'diaspora' ? false : undefined).alarms;
}

// L'air que l'on entendra : celui choisi ou, avec « Varier », celui du prochain réveil.
function wakeTune(s) {
    if (!WakeTunesCore.varies(s.tune)) return s.tune;
    const next = wakeNext(s, wakePlace())[0];
    return next ? next.tune : WakeTunesCore.pick(s.tune, 0, 'chaharit');
}

// « Écouter » : un passage de l'air, tout de suite, au volume du téléphone. Le même calcul que les fichiers de sonnerie.
let wakePlayer = null;

function wakeListenStop() {
    const ctx = wakePlayer;
    wakePlayer = null;
    if (ctx) ctx.close();
}

function wakeListen(id) {
    if (wakePlayer) { wakeListenStop(); apRender(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = wakePlayer = new Ctx();
    const samples = WakeTunesCore.render(id, id === 'reveil' ? 3 : 1, 0);
    const buffer = ctx.createBuffer(1, samples.length, WakeTunesCore.RATE);
    buffer.getChannelData(0).set(samples);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => {
        if (wakePlayer !== ctx) return;
        wakeListenStop();
        if (document.getElementById('wake-alarm')) apRender();
    };
    ctx.resume();
    source.start();
    apRender();
}

// Ouvert en touchant la notification de la veille : la page du réveil.
function wakeAlarmOpen() {
    openSettings();
    settingsShow('rappels');
    const el = document.getElementById('wake-alarm');
    if (el) el.scrollIntoView({ block: 'start' });
}

function wakeAlarmRender(body) {
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
    const s = wakeGet();
    const android = !!wakeAndroid();
    const set = change => { const next = wakeGet(); change(next); wakeSave(next); };
    const group = uiNode('div', 'settings-group');
    group.id = 'wake-alarm';
    group.appendChild(uiListHead(t('wake.label')));
    const list = uiList();
    list.appendChild(uiSwitchRow({ id: 'wake-on', title: t('wake.on'), checked: s.on, onChange: wakeToggle }));
    if (s.on) {
        // Chaharit : l'heure et l'interrupteur sur la même ligne.
        const chaharit = uiSwitchRow({ id: 'wake-chaharit', title: t('wake.chaharit'), checked: s.chaharit.on, onChange: on => set(x => { x.chaharit.on = on; }) });
        if (s.chaharit.on) chaharit.insertBefore(wakeTimeInput('wake-chaharit-time', s.chaharit.time, t('wake.chaharit'), v => set(x => { x.chaharit.time = v; })), chaharit.lastChild);
        list.appendChild(chaharit);
        // Min'ha : à heure fixe, ou avant la chkia.
        list.appendChild(uiSelectRow({
            id: 'wake-minha', title: t('wake.minha'),
            options: [['off', t('wake.off')], ['time', t('wake.fixed')]].concat(WakeAlarmCore.BEFORE.map(n => [n, t('wake.before', { n: n })])),
            value: !s.minha.on ? 'off' : s.minha.mode === 'time' ? 'time' : s.minha.before,
            onChange: v => set(x => {
                x.minha.on = v !== 'off';
                if (v === 'time') x.minha.mode = 'time';
                else if (v !== 'off') { x.minha.mode = 'shkia'; x.minha.before = Number(v); }
            })
        }));
        if (s.minha.on && s.minha.mode === 'time') {
            const row = uiNode('div', 'ui-row');
            row.appendChild(uiRowText(t('wake.minha_time')));
            row.appendChild(wakeTimeInput('wake-minha-time', s.minha.time, t('wake.minha'), v => set(x => { x.minha.time = v; })));
            list.appendChild(row);
        }
        const name = id => t('wake.tune_' + id);
        const tune = wakeTune(s);
        list.appendChild(uiSelectRow({
            id: 'wake-tune', title: t('wake.tune'), value: s.tune, onChange: v => { wakeListenStop(); set(x => { x.tune = v; }); },
            options: [WakeTunesCore.VARY, WakeTunesCore.VARY_SEFARAD].map(v => [v, t('wake.tune_' + v)]).concat(['sefarad', 'shabbat', 'known', 'plain'].flatMap(g => WakeTunesCore.TUNES.filter(x => x.group === g).map(x => [x.id, name(x.id), t('wake.tunes_' + g)])))
        }));
        list.appendChild(uiLinkRow({
            id: 'wake-listen', title: t(wakePlayer ? 'wake.listen_stop' : 'wake.listen'),
            sub: WakeTunesCore.varies(s.tune) ? t('wake.listen_vary', { name: name(tune) }) : undefined, onClick: () => wakeListen(tune)
        }));
        list.appendChild(uiSelectRow({
            id: 'wake-rings', title: t('wake.length'), value: s.rings, onChange: v => set(x => { x.rings = Number(v); }),
            options: [1, 2, 3].map(n => [n, android ? t('wake.sec_' + WakeAlarmCore.ANDROID_SECONDS[n - 1]) : n === 1 ? t('wake.ring_1') : t('wake.ring_n', { n: n })])
        }));
        list.appendChild(uiSwitchRow({ id: 'wake-check', title: t('wake.check'), sub: t('wake.check_sub'), checked: s.check, onChange: on => set(x => { x.check = on; }) }));
        if (wakeStatus && !wakeStatus.exact) list.appendChild(uiLinkRow({ id: 'wake-exact', title: t('wake.exact'), sub: t('wake.exact_sub'), onClick: () => wakeAndroid().askExact() }));
        list.appendChild(uiLinkRow({
            id: 'wake-test', title: t('wake.test'), sub: t('wake.test_sub'),
            onClick: () => TorahAxeNotifications.testWake(10, WakeTunesCore.file(tune)).then(ok => showToast(t(ok ? 'wake.test_sent' : 'wake.denied'), 5000))
        }));
    }
    group.appendChild(list);
    if (s.on) {
        const place = wakePlace();
        const first = wakeNext(s, place).slice(0, 2);
        const notes = [];
        if (!place) notes.push(t('wake.need_place'));
        else if (first.length) notes.push(t('wake.next', { hours: WakeAlarmCore.hours(first, place, 'fr') }));
        if (wakeStatus && wakeStatus.volume === 0) notes.push(t('wake.muted'));
        if (notes.length) group.appendChild(uiListFoot(notes.join(' ')));
        group.appendChild(uiListFoot(t('wake.note_rav')));
    }
    uiHelp(group.firstChild, t(android ? 'wake.note_android' : 'wake.note_ios'));
    body.appendChild(group);
    if (s.on && !wakeStatus) wakeRefresh();
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') wakeListenStop(); else if (document.getElementById('wake-alarm')) wakeRefresh(); });
