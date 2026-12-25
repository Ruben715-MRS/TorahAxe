// =========================================================================
// === L'ÉCRAN « CONSTRUIRE MA SOUCCA » ===
// =========================================================================
// Trois onglets : le chantier illustré, la vérification question par question, les cas fréquents. Le contenu : js/souccaCore.js et ui/fr.json
// (groupe `soucca`). Les réponses restent sur l'appareil, pour reprendre la vérification devant la soucca. Contenu halakhique : **à relire par un rav**.

const SOUCCA_KEY = 'souccaCheck';
let souccaReturn = 'screen-main';
let souccaTab = 'build';

function souccaAnswers() {
    try { return JSON.parse(localStorage.getItem(SOUCCA_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function souccaStore(answers) {
    try { localStorage.setItem(SOUCCA_KEY, JSON.stringify(answers)); } catch (e) { /* stockage indisponible : la réponse vaut pour cet affichage */ }
}

function openSoucca(fromScreen) {
    souccaReturn = fromScreen || 'screen-main';
    souccaTab = 'build';
    showScreen('screen-soucca', 'forward');
    souccaRender();
    document.getElementById('screen-soucca').scrollTop = 0;
}
function souccaBack() { gamesBackTo(souccaReturn); }

function souccaBuild(body) {
    SouccaCore.STEPS.forEach((step, i) => {
        const card = body.appendChild(pourimEl('section', 'sk-card'));
        card.appendChild(pourimEl('h3', 'sk-title', (i + 1) + '. ' + t('soucca.step_' + step.id)));
        if (step.art) {
            const art = card.appendChild(pourimEl('span', 'sk-art'));
            art.setAttribute('aria-hidden', 'true');
            art.style.setProperty('--sk-image', 'url("../assets/soucca/' + step.art + '.svg")');
        }
        const list = card.appendChild(pourimEl('ul', 'sk-points'));
        for (let n = 1; n <= step.points; n++) list.appendChild(pourimEl('li', '', t('soucca.' + step.id + '_' + n)));
    });
}

function souccaCheck(body) {
    const answers = souccaAnswers();
    const result = SouccaCore.review(answers);
    body.appendChild(pourimEl('p', 'han-note', t('soucca.check_intro')));
    SouccaCore.QUESTIONS.forEach(q => {
        const card = body.appendChild(pourimEl('section', 'sk-card'));
        card.id = 'soucca-q-' + q.id;
        card.appendChild(pourimEl('h3', 'sk-title', t('soucca.q_' + q.id)));
        const rows = card.appendChild(pourimEl('div', 'sk-answers'));
        rows.setAttribute('role', 'group');
        Object.keys(q.answers).forEach(a => {
            const b = rows.appendChild(pourimEl('button', 'sk-answer', t('soucca.a_' + q.id + '_' + a)));
            b.type = 'button';
            b.setAttribute('aria-pressed', answers[q.id] === a ? 'true' : 'false');
            b.onclick = () => {
                const next = souccaAnswers();
                next[q.id] = a;
                souccaStore(next);
                const screen = document.getElementById('screen-soucca');
                const top = screen.scrollTop;
                souccaRender();
                screen.scrollTop = top;
            };
        });
        const given = q.answers[answers[q.id]];
        if (given) card.appendChild(pourimEl('p', 'sk-result is-' + given, t('soucca.r_' + q.id + '_' + answers[q.id])));
    });
    const sum = body.appendChild(pourimEl('section', 'sk-card sk-summary is-' + result.verdict));
    sum.setAttribute('aria-live', 'polite');
    sum.appendChild(pourimEl('h3', 'sk-title', t('soucca.sum_' + result.verdict)));
    sum.appendChild(pourimEl('p', '', t('soucca.sum_count', { n: result.done, total: result.total })));
    result.fix.concat(result.ask).forEach(id => {
        const b = sum.appendChild(pourimEl('button', 'sk-goto', t('soucca.q_' + id) + ' ›'));
        b.type = 'button';
        b.onclick = () => document.getElementById('soucca-q-' + id).scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    if (result.done) {
        const reset = body.appendChild(pourimEl('button', 'sk-goto sk-reset', t('soucca.reset')));
        reset.type = 'button';
        reset.onclick = () => { souccaStore({}); souccaRender(); document.getElementById('screen-soucca').scrollTop = 0; };
    }
}

function souccaCases(body) {
    SouccaCore.CASES.forEach(id => {
        const d = body.appendChild(pourimEl('details', 'sk-card sk-case'));
        d.appendChild(pourimEl('summary', 'sk-title', t('soucca.case_' + id)));
        d.appendChild(pourimEl('p', '', t('soucca.case_' + id + '_text')));
    });
}

function souccaRender() {
    const body = document.getElementById('soucca-body');
    body.textContent = '';
    const tabs = body.appendChild(pourimEl('div', 'ui-seg sk-tabs'));
    tabs.setAttribute('role', 'group');
    tabs.style.setProperty('--n', '3');
    ['build', 'check', 'cases'].forEach(id => {
        const b = tabs.appendChild(pourimEl('button', 'ui-seg-btn', t('soucca.tab_' + id)));
        b.type = 'button';
        b.id = 'soucca-tab-' + id;
        b.setAttribute('aria-pressed', id === souccaTab ? 'true' : 'false');
        b.onclick = () => { souccaTab = id; souccaRender(); document.getElementById('screen-soucca').scrollTop = 0; };
    });
    ({ build: souccaBuild, check: souccaCheck, cases: souccaCases })[souccaTab](body);
    body.appendChild(pourimEl('p', 'han-note', t('soucca.note')));
}
