// =========================================================================
// === SUIVI D'ÉTUDE (case « étudié » sous l'étude du jour ; réglage dans les Réglages) ===
// =========================================================================
// Désactivé par défaut. Voir js/studyCore.js pour le principe (repère personnel, sur l'appareil ; une étude cochée compte dans la série de jours, pas dans les niveaux).
const STUDY_KEY = 'torahaxe_study_v1';

function studyStore() {
    try { return StudyCore.normalize(JSON.parse(localStorage.getItem(STUDY_KEY) || 'null')); } catch (e) { return StudyCore.normalize(null); }
}
function studySave(store) { try { localStorage.setItem(STUDY_KEY, JSON.stringify(store)); } catch (e) { /* valable pour cette séance */ } }
function studyOn() { return studyStore().on; }

function studySetOn(on) {
    const s = studyStore();
    s.on = !!on;
    studySave(s);
    if (typeof apRender === 'function') apRender();
}

function studyToggle(kind, fixed) {
    studySave(StudyCore.toggle(studyStore(), kind, fixed));
    if (typeof homeRefresh === 'function') homeRefresh();
}

// Les cartes d'étude affichées dans l'onglet Aujourd'hui (Réglages › Cartes d'étude).
function studyCardOn(kind) { return StudyCore.cardOn(studyStore(), kind); }
function studySetCard(kind, on) {
    studySave(StudyCore.setCard(studyStore(), kind, on));
    if (typeof apRender === 'function') apRender();
}

// La coche d'une carte d'étude de l'onglet Aujourd'hui : un petit rond en haut à droite de la carte, plein quand l'étude est faite. Null si le suivi est désactivé
// (Réglages › Suivi d'étude). Elle est posée à côté de la carte, jamais dedans : la carte est déjà un bouton (js/app/home.js, homeStudyItem).
function studyCheck(kind, fixed) {
    const store = studyStore();
    if (!store.on || !StudyCore.cardOn(store, kind)) return null;
    const done = StudyCore.isDone(store, kind, fixed);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'study-check' + (done ? ' is-done' : '');
    b.setAttribute('aria-pressed', done ? 'true' : 'false');
    b.setAttribute('aria-label', t('study.check_aria', { kind: t('study.kind_' + kind) }));
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '✓';
    b.appendChild(mark);
    b.onclick = () => studyToggle(kind, fixed);
    return b;
}

// « Marquer comme lu », à la fin de la lecture du jour ('Hafets 'Haïm, Michna Yomit, Daf Yomi, mitsva du jour) : la même coche que sur la carte d'« Aujourd'hui ».
// Null si le suivi est désactivé ou si la carte de cette étude est masquée.
function studyReadButton(kind, fixed) {
    if (!studyOn() || !studyCardOn(kind)) return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'settings-link-btn chem-read';
    b.lang = UI_LANG;
    b.dir = 'auto';
    b.dataset.studyRead = kind;
    b.studyRender = () => {
        const done = StudyCore.isDone(studyStore(), kind, fixed);
        b.classList.toggle('is-done', done);
        b.setAttribute('aria-pressed', done ? 'true' : 'false');
        b.textContent = done ? t('chemirat.read_done') : t('chemirat.read_todo');
        if (!done) return;
        const check = document.createElement('span');
        check.className = 'chem-check';
        check.setAttribute('aria-hidden', 'true');
        check.textContent = '✓';
        b.prepend(check);
    };
    b.onclick = () => {
        studyToggle(kind, fixed);
        // Une même étude peut avoir plusieurs boutons à l'écran (plusieurs mitsvot le même jour) : tous suivent.
        document.querySelectorAll('[data-study-read="' + kind + '"]').forEach(x => x.studyRender());
        // La coche apparaît d'un petit bond, au toucher seulement (pas à chaque réouverture de l'écran).
        const tick = b.querySelector('.chem-check');
        if (tick) tick.classList.add('is-new');
    };
    b.studyRender();
    return b;
}

// Le réglage (Réglages) : une case à cocher, avec une phrase d'explication.
function stRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('study.setting_label');
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('study.setting_label'));
    const on = studyOn();
    [[false, t('study.off')], [true, t('study.on')]].forEach(([value, text]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.className = on === value ? 'active' : '';
        b.setAttribute('aria-pressed', on === value ? 'true' : 'false');
        b.onclick = () => studySetOn(value);
        seg.appendChild(b);
    });
    group.append(label, seg);
    uiHelp(label, t('study.setting_note'));
    body.appendChild(group);
    stStreakRender(body);
}

// Afficher ou masquer la série de jours (js/app/progress.js) : un choix discret, pour ceux à qui un compteur ne convient pas.
function stStreakRender(body) {
    if (typeof progressStreakShown !== 'function') return;
    const group = document.createElement('div');
    group.className = 'settings-group';
    const label = document.createElement('div');
    label.className = 'settings-label';
    label.textContent = t('study.streak_label');
    const seg = document.createElement('div');
    seg.className = 'segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', t('study.streak_label'));
    const shown = progressStreakShown();
    [[true, t('study.streak_shown')], [false, t('study.streak_hidden')]].forEach(([value, text]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.className = shown === value ? 'active' : '';
        b.setAttribute('aria-pressed', shown === value ? 'true' : 'false');
        b.onclick = () => progressSetStreakShown(value);
        seg.appendChild(b);
    });
    group.append(label, seg);
    uiHelp(label, t('study.streak_note'));
    body.appendChild(group);
}

// Le réglage des cartes (Réglages) : une ligne avec un interrupteur par carte (js/app/ui-rows.js) ; la précision entre parenthèses passe en sous-titre.
function stCardsRender(body) {
    const group = document.createElement('div');
    group.className = 'settings-group';
    group.appendChild(uiListHead(t('study.cards_label')));
    const list = uiList();
    StudyCore.KINDS.forEach(kind => {
        const label = uiSplitParen(t('study.card_' + kind));
        list.appendChild(uiSwitchRow({ title: label.title, sub: label.sub, checked: studyCardOn(kind), onChange: on => studySetCard(kind, on) }));
    });
    group.appendChild(list);
    // « Tout afficher » / « Tout masquer » : toutes les cartes d'un coup, l'accueil n'est redessiné qu'une fois.
    const setAll = on => {
        StudyCore.KINDS.forEach(kind => studySave(StudyCore.setCard(studyStore(), kind, on)));
        list.querySelectorAll('input[type="checkbox"]').forEach(box => { box.checked = on; });
        if (typeof apRender === 'function') apRender();
    };
    group.appendChild(uiShowHideButtons(() => setAll(true), () => setAll(false)));
    group.appendChild(uiListFoot(t('study.cards_note')));
    body.appendChild(group);
}
