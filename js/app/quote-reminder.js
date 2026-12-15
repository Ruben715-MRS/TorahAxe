// =========================================================================
// === RÉGLAGES › RAPPEL DE CITATION (une notification avec la citation, aux heures choisies) ===
// =========================================================================
// Une à trois heures par jour ; à chacune, une notification locale de l'iPhone porte une citation (la première heure : la citation du jour). Le calcul est
// dans js/quoteReminderCore.js (testé), la programmation dans js/notifications.js (avec les autres rappels). Réglage gardé sur l'appareil, éteint au départ.
// Le groupe n'apparaît que dans l'app iPhone : le web n'a pas de notifications locales. Toucher la notification ouvre la fiche de la citation.

const QUOTE_REM_KEY = 'torahaxe_quote_reminder_v1';

function quoteRemGet() {
    try { return QuoteReminderCore.normalize(JSON.parse(localStorage.getItem(QUOTE_REM_KEY) || 'null')); } catch (e) { return QuoteReminderCore.defaults(); }
}

function quoteRemSave(next) {
    try { localStorage.setItem(QUOTE_REM_KEY, JSON.stringify(QuoteReminderCore.normalize(next))); } catch (e) { /* valable pour cette séance */ }
    if (typeof TorahAxeNotifications !== 'undefined' && TorahAxeNotifications.isSupported()) TorahAxeNotifications.scheduleZmanim();
}

function quoteRemToggle(on) {
    const s = quoteRemGet();
    s.on = on;
    quoteRemSave(s);
    if (!on) { apRender(); return; }
    // La fenêtre d'autorisation du système n'apparaît qu'une fois ; si elle est refusée, le rappel est recoupé.
    TorahAxeNotifications.enableZmanim().then(ok => {
        if (!ok) {
            const again = quoteRemGet();
            again.on = false;
            quoteRemSave(again);
            if (typeof showToast === 'function') showToast(t('quote.rem_denied'), 5000);
        }
        apRender();
    });
}

function quoteRemSetTimes(times) {
    const s = quoteRemGet();
    s.times = times;
    quoteRemSave(s);
    apRender();
}

function quoteReminderRender(body) {
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
    const s = quoteRemGet();
    const wrap = document.createElement('div');
    const row = document.createElement('label');
    row.className = 'settings-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = s.on;
    box.onchange = () => quoteRemToggle(box.checked);
    const text = document.createElement('span');
    text.textContent = ' ' + t('quote.rem_on');
    row.append(box, text);
    wrap.appendChild(row);
    if (s.on) {
        s.times.forEach((time, i) => {
            const line = document.createElement('div');
            line.className = 'quote-rem-time';
            const input = document.createElement('input');
            input.type = 'time';
            input.value = time;
            input.setAttribute('aria-label', t('quote.rem_time', { n: i + 1 }));
            input.onchange = () => {
                if (!QuoteReminderCore.validTime(input.value)) { apRender(); return; }
                quoteRemSetTimes(s.times.map((x, k) => (k === i ? input.value : x)));
            };
            line.appendChild(input);
            if (s.times.length > 1) {
                const rm = document.createElement('button');
                rm.type = 'button';
                rm.className = 'settings-link-btn';
                rm.textContent = t('quote.rem_remove');
                rm.onclick = () => quoteRemSetTimes(s.times.filter((x, k) => k !== i));
                line.appendChild(rm);
            }
            wrap.appendChild(line);
        });
        if (s.times.length < QuoteReminderCore.MAX_TIMES) {
            const add = document.createElement('button');
            add.type = 'button';
            add.className = 'settings-link-btn';
            add.textContent = t('quote.rem_add');
            add.onclick = () => {
                const free = ['12:30', '18:00', '21:00', '07:00'].find(x => s.times.indexOf(x) < 0) || '12:30';
                quoteRemSetTimes(s.times.concat([free]));
            };
            wrap.appendChild(add);
        }
    }
    rdGroup(body, t('quote.rem_label'), wrap, t('quote.rem_note'));
}
