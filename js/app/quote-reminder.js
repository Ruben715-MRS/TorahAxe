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

// Le groupe des Réglages, en liste de lignes (js/app/ui-rows.js) : l'interrupteur, puis une ligne par heure (l'heure à droite, « Retirer » s'il y en a
// plusieurs), puis « Ajouter une heure » tant qu'on n'en a pas trois ; la note dessous.
function quoteReminderRender(body) {
    if (typeof TorahAxeNotifications === 'undefined' || !TorahAxeNotifications.isSupported()) return;
    const s = quoteRemGet();
    const group = uiNode('div', 'settings-group');
    group.appendChild(uiListHead(t('quote.rem_label')));
    const list = uiList();
    list.appendChild(uiSwitchRow({ title: t('quote.rem_on'), checked: s.on, onChange: quoteRemToggle }));
    if (s.on) {
        s.times.forEach((time, i) => {
            const row = uiNode('div', 'ui-row');
            row.appendChild(uiRowText(t('quote.rem_time_short', { n: i + 1 })));
            if (s.times.length > 1) {
                const rm = uiNode('button', 'ui-row-remove', t('quote.rem_remove'));
                rm.type = 'button';
                rm.onclick = () => quoteRemSetTimes(s.times.filter((x, k) => k !== i));
                row.appendChild(rm);
            }
            const input = uiNode('input', 'ui-row-time');
            input.type = 'time';
            input.value = time;
            input.setAttribute('aria-label', t('quote.rem_time', { n: i + 1 }));
            input.onchange = () => {
                if (!QuoteReminderCore.validTime(input.value)) { apRender(); return; }
                quoteRemSetTimes(s.times.map((x, k) => (k === i ? input.value : x)));
            };
            row.appendChild(input);
            list.appendChild(row);
        });
        if (s.times.length < QuoteReminderCore.MAX_TIMES) {
            const add = uiNode('button', 'ui-row is-action', '+ ' + t('quote.rem_add'));
            add.type = 'button';
            add.onclick = () => {
                const free = ['12:30', '18:00', '21:00', '07:00'].find(x => s.times.indexOf(x) < 0) || '12:30';
                quoteRemSetTimes(s.times.concat([free]));
            };
            list.appendChild(add);
        }
    }
    group.appendChild(list);
    group.appendChild(uiListFoot(t('quote.rem_note')));
    body.appendChild(group);
}
