// =========================================================================
// === TORAHAXE — ÉCRAN COMMUN DES JEUX À CHOIX MULTIPLES (pendant DOM de js/quizCore.js) ===
// =========================================================================
// Les trois jeux (« Mots du Tanakh » `lexgame`, « Mots de la Guémara » `gemgame`, « Maîtres et élèves » `trgame`) ont le même écran : réglages
// (`-setup`), question (`-play`), fin de partie (`-over`). Ce fichier fait ce qui est identique pour tous ; chaque jeu garde ce qui lui est propre
// (le texte de la question, la fiche après la réponse, ses réglages, sa mémoire). `p` est le préfixe des identifiants du jeu (`lexgame`…) ET des
// clés de traduction (`lexgame.status`, `lexgame.right`…). Tout ce qui vient des données passe par textContent, jamais par du HTML.
const QuizUI = (function () {
    'use strict';
    const $ = id => document.getElementById(id);

    // Montre une seule des trois phases : 'setup', 'play' ou 'over'. Le bandeau d'état se vide en dehors de la question.
    // L'en-tête de la partie (`-hud`, posé par GameScreen.dress) et son chrono ne se montrent que pendant la question ; aux réglages, la bande revient sur « Seul »
    // et la couverture affiche le record.
    function phase(p, name) {
        ['setup', 'play', 'over'].forEach(n => $(p + '-' + n).classList.toggle('hidden', n !== name));
        if (name !== 'play') $(p + '-status').textContent = '';
        const hud = $(p + '-hud');
        if (hud) hud.classList.toggle('hidden', name !== 'play');
        const timer = $(p + '-timer');
        if (timer && name !== 'play') timer.classList.add('hidden');
        if (name === 'setup') {
            if (multiSetters[p]) multiSetters[p](false);
            coverBest(p);
        }
        // La carte de résultat repart vide : QuizUI.finish la remplit ; une fin d'entraînement (sans score) n'y garde que sa phrase.
        if (name === 'over') {
            ['-over-score', '-over-best', '-over-steps'].forEach(id => { const n = $(p + id); if (n) n.classList.add('hidden'); });
            const card = $(p + '-over-card');
            if (card) card.classList.remove('is-multi', 'is-record');
            $(p + '-over-dock') && [...$(p + '-over-dock').querySelectorAll('.over-replay')].forEach(b => b.classList.remove('hidden'));
        }
    }

    // Le record du jeu, dans la carte de couverture des réglages (`-best`) : caché tant qu'aucune partie n'a rapporté de points. La clé du record est celle
    // que le jeu passe à `finish` : son préfixe, sauf pour quatre jeux plus anciens.
    const BEST_KEYS = { lexgame: 'lexicon', gemgame: 'gemara', trgame: 'transmission', dailygame: 'daily' };
    function coverBest(p) {
        const box = $(p + '-best');
        if (!box) return;
        const best = bestOf(BEST_KEYS[p] || p);
        toolClear(box);
        box.classList.toggle('hidden', !(best > 0));
        if (!(best > 0)) return;
        const n = document.createElement('b');
        n.textContent = String(best);
        box.appendChild(n);
        box.appendChild(document.createTextNode(t('arcade.record_label')));
        box.setAttribute('aria-label', t('arcade.best', { score: best }));
    }

    // La progression en segments (`-steps`) : un segment par question, vert ou rouge une fois répondue (`results`), bleu pour la question en cours.
    // `boxId` : un autre ruban (le rappel de l'écran de fin, `-over-steps`).
    function steps(p, g, boxId) {
        const box = $(boxId || p + '-steps');
        if (!box) return;
        const total = g && g.questions ? g.questions.length : 0;
        box.classList.toggle('hidden', !(total > 1 && total <= 40));
        if (!(total > 1 && total <= 40)) return;
        if (box.childElementCount !== total) {
            toolClear(box);
            for (let i = 0; i < total; i++) box.appendChild(document.createElement('i'));
        }
        const results = Array.isArray(g.results) ? g.results : [];
        [...box.children].forEach((seg, i) => {
            const r = results[i];
            seg.className = r ? (r.right ? 'is-right' : 'is-wrong') : (i === g.index ? 'is-current' : '');
        });
    }

    // « Question 3 sur 10 — 200 points ».
    function status(p, g) {
        steps(p, g);
        if (g.practice) {
            // L'entraînement n'a pas de score : on compte les bonnes réponses du premier coup.
            $(p + '-status').textContent = t(p + '.practice_status', { n: g.index + 1, total: g.questions.length, found: g.found });
            return;
        }
        if (g.multi) {
            $(p + '-status').textContent = t('multi.status', { name: QuizCore.currentPlayer(g).name, n: g.index + 1, total: g.questions.length });
            if (!g.resolved && g.multi.gated !== g.index) gateShow(p, g);
            return;
        }
        $(p + '-status').textContent = t(p + '.status', { n: g.index + 1, total: g.questions.length, score: g.score });
    }

    // Les boutons de réponse. `describe(option)` renvoie { label, he?, lang } : `he` est le nom en lettres hébraïques, affiché sous le nom latin ; lang 'he' (hébreu, de droite à gauche) ou 'num' (nombre) ; rien pour du français.
    // `onPick(i)` est appelé avec l'indice de la proposition choisie.
    function options(p, q, describe, onPick) {
        $(p + '-feedback').classList.add('hidden');
        const box = $(p + '-options');
        toolClear(box);
        q.options.forEach((option, i) => {
            const d = describe(option);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-option cause-card lexgame-option';
            if (d.lang === 'he') { btn.lang = 'he'; btn.dir = 'rtl'; btn.classList.add('lexgame-option-he'); }
            if (d.lang === 'num') btn.classList.add('lexgame-option-num');
            btn.dataset.choice = String(i);
            // Trois réponses ou plus, en français : une lettre devant chacune (A, B, C…), le texte aligné à gauche.
            const lettered = q.options.length >= 3 && q.options.length <= 6 && d.lang !== 'he' && d.lang !== 'num';
            let text = btn;
            if (lettered) {
                btn.classList.add('has-letter');
                const letter = document.createElement('span');
                letter.className = 'quiz-letter';
                letter.setAttribute('aria-hidden', 'true');
                letter.textContent = String.fromCharCode(65 + i);
                btn.appendChild(letter);
                text = document.createElement('span');
                text.className = 'quiz-option-text';
                btn.appendChild(text);
            }
            text.appendChild(document.createTextNode(d.label));
            // Le nom en lettres hébraïques sous le nom latin (quand la réponse en a un qui ne trahit pas la question).
            if (d.he) {
                const he = document.createElement('span');
                he.className = 'he';
                he.lang = 'he'; he.dir = 'rtl';
                he.textContent = d.he;
                text.appendChild(he);
            }
            btn.setAttribute('aria-label', t(p + '.option_aria', { n: i + 1, label: d.label }));
            btn.onclick = () => onPick(i);
            box.appendChild(btn);
        });
    }

    // Après la réponse : le son, la bonne réponse en vert, la réponse choisie à tort en rouge, puis la fiche.
    // `info` : { line, extra?, note? } (textes bruts) ; `extra` est une ligne en plus (famille de la racine, détail du calcul).
    function resolve(p, g, q, choice, info) {
        const right = g.resolved === 'right';
        arcadeSound(right ? 'good' : 'bad');
        status(p, g);
        document.querySelectorAll('#' + p + '-options .lexgame-option').forEach(btn => {
            const i = Number(btn.dataset.choice);
            btn.disabled = true;
            if (i === q.answer) btn.classList.add('correct');
            else if (i === choice) btn.classList.add('wrong');
        });
        const feedback = $(p + '-feedback');
        feedback.classList.toggle('is-wrong', !right);
        $(p + '-feedback-title').textContent = t(p + (right ? '.right' : '.wrong'));
        $(p + '-feedback-text').textContent = info.line;
        const extra = $(p + '-feedback-extra');
        if (extra) {
            extra.textContent = info.extra || '';
            extra.classList.toggle('hidden', !info.extra);
        }
        const note = $(p + '-feedback-note');
        note.textContent = info.note || '';
        note.classList.toggle('hidden', !info.note);
        const next = $(p + '-next');
        next.textContent = t(p + (g.index + 1 >= g.questions.length ? '.finish' : '.next'));
        feedback.classList.remove('hidden');
        next.focus();
    }

    // Le mot ou la phrase en grand : hébreu (de droite à gauche) ou français.
    function word(p, text, french) {
        const el = $(p + '-word');
        el.textContent = text;
        el.lang = french ? UI_LANG : 'he';
        el.dir = french ? 'ltr' : 'rtl';
        el.classList.toggle('is-french', !!french);
    }

    // Fin de partie : « 7 sur 10, 700 points. Meilleur score : … » ; `progressText` (facultatif) : le bilan de la mémoire.
    function finish(p, g, bestKey, progressText) {
        if (g.multi) { multiFinish(p, g); return; }
        const replay = $(p + '-over-multi');
        if (replay) replay.classList.add('hidden');
        const ranking = $(p + '-over-ranking');
        if (ranking) ranking.classList.add('hidden');
        const before = bestOf(bestKey);
        const best = arcadeRecord(bestKey, g.score);
        phase(p, 'over');
        const card = $(p + '-over-card');
        if (card) {
            // La carte de résultat : le score en grand, la phrase du jeu, le record (ou « Nouveau record ! »), le rappel des réponses.
            const score = $(p + '-over-score');
            toolClear(score);
            const n = document.createElement('b');
            n.textContent = String(g.score);
            score.appendChild(n);
            score.appendChild(document.createTextNode(' ' + t('arcade.points_label')));
            score.classList.remove('hidden');
            $(p + '-over-text').textContent = t(p + '.found', { found: g.found, total: g.questions.length, score: g.score });
            const record = g.score > 0 && g.score > before;
            card.classList.toggle('is-record', record);
            const bestLine = $(p + '-over-best');
            bestLine.textContent = record ? t('arcade.new_record') : t('arcade.best', { score: best[bestKey] });
            bestLine.classList.remove('hidden');
            steps(p, g, p + '-over-steps');
            // `steps` allume la question « en cours » : la partie est finie, il n'y en a plus.
            [...$(p + '-over-steps').children].forEach(seg => seg.classList.remove('is-current'));
        } else {
            $(p + '-over-text').textContent = t(p + '.found', { found: g.found, total: g.questions.length, score: g.score }) + ' ' + t('arcade.best', { score: best[bestKey] });
        }
        // Le résumé de la progression (points d'expérience, série, badges) : js/app/progress.js enregistre la partie, qui est terminée. L'écran de fin de certains jeux n'a pas de ligne
        // pour lui : elle est créée. `g.maxScore` : le total possible quand les points varient (le Quiz de la paracha : 100, 200 ou 300 selon le niveau choisi).
        const gain = typeof progressRecord === 'function' ? progressRecord(p, g.score, g.maxScore || g.questions.length * 100) : '';
        let prog = $(p + '-over-progress');
        if (!prog) {
            prog = document.createElement('p');
            prog.id = p + '-over-progress';
            $(p + '-over-text').insertAdjacentElement('afterend', prog);
        }
        // « Défi du jour enregistré. · +20 points » : le point final d'une phrase suivie du résumé est retiré.
        const summary = gain && progressText ? String(progressText).replace(/\.\s*$/, '') + ' · ' + gain : [progressText, gain].filter(Boolean).join(' · ');
        // Sur l'écran de fin refait, chaque gain (expérience, série, badge…) a sa ligne.
        if (card) {
            toolClear(prog);
            summary.split(' · ').filter(Boolean).forEach(part => {
                const line = document.createElement('span');
                line.className = 'game-gain';
                line.textContent = part;
                prog.appendChild(line);
            });
        } else prog.textContent = summary;
    }

    // Le record enregistré d'un jeu (0 s'il n'y en a pas), lu sans rien écrire.
    function bestOf(key) {
        try {
            const raw = JSON.parse(localStorage.getItem('torahaxe_best_v1'));
            return raw && Number(raw[key]) || 0;
        } catch (e) { return 0; }
    }

    // La barre de progression des jeux à mémoire (« 47 mots sur 107 maîtrisés »).
    function progress(p, label, mastered, total) {
        $(p + '-progress-text').textContent = label;
        const bar = $(p + '-bar');
        bar.setAttribute('aria-valuemax', String(total));
        bar.setAttribute('aria-valuenow', String(mastered));
        $(p + '-bar-fill').style.width = (total ? Math.round(100 * mastered / total) : 0) + '%';
    }

    // Le choix d'un mode de jeu, avec l'habillage des écrans d'outils (js/app/tools.js) : le choix principal (`-sections`) est la bande segmentée (toolTabs), le choix
    // secondaire (`where` = 'modes' : un niveau, classé ou entraînement…) des mots soulignés (toolSubTabs). `items` = [{ id, label, he?, sub? }] : `he`, le nom en lettres
    // hébraïques, et `sub`, un effectif, s'écrivent en petit sous le nom (bande seulement). `current` : l'identifiant choisi (aucun bouton allumé s'il n'est pas dans la liste) ;
    // `onPick(id)`. Les boutons gardent l'identifiant `<p>-section-<id>`.
    function chips(p, items, current, onPick, where) {
        const holder = $(p + '-' + (where || 'sections'));
        const list = items.map(item => Object.assign({}, item, { btnId: p + '-section-' + item.id }));
        if (where === 'modes') toolSubTabs(holder, list.map(item => ({ id: item.id, label: item.label, btnId: item.btnId })), current, onPick);
        else toolTabs(holder, list, current, onPick);
    }

    // La barre de temps des jeux chronométrés (`-timer`, `-timer-fill`, `-time` ; clé de traduction `.time_left`) : un seul chronomètre à la fois. À zéro, `onExpire()`
    // est appelé une fois. Si l'écran `screenId` est quitté sans passer par « Retour » (un lien de l'accueil), le chronomètre s'arrête de lui-même.
    let timerId = null;
    let timerDeadline = null;  // l'heure (ms) où le chrono en cours arrive à zéro ; null hors chrono
    let heldTimer = null;      // un chrono en attente du joueur (à plusieurs)
    let gate = null;           // l'écran « passez le téléphone »
    function timerStop() {
        heldTimer = null;
        timerDeadline = null;
        if (timerId) { clearInterval(timerId); timerId = null; }
    }
    // Le temps restant du chrono en cours, en ms (0 au plus), ou null si aucun chrono ne tourne (il n'est pas démarré, arrêté ou absent).
    function timerLeft() { return timerDeadline === null ? null : Math.max(0, timerDeadline - Date.now()); }
    function timerHide(p) {
        $(p + '-timer').classList.add('hidden');
        $(p + '-time').classList.add('hidden');
    }
    function timerDraw(p, ms, left) {
        const bar = $(p + '-timer');
        $(p + '-timer-fill').style.width = Math.round(100 * Math.max(0, left) / ms) + '%';
        bar.classList.toggle('is-low', left <= 2500);
        const seconds = Math.ceil(Math.max(0, left) / 1000);
        // L'anneau du chrono (dans l'en-tête de la partie) : la part restante et le nombre de secondes, lus par le style.
        bar.style.setProperty('--left', String(Math.max(0, left) / ms));
        bar.dataset.s = String(seconds);
        bar.setAttribute('aria-valuemax', String(Math.ceil(ms / 1000)));
        bar.setAttribute('aria-valuenow', String(seconds));
        bar.setAttribute('aria-valuetext', t(p + '.time_left', { n: seconds }));
        $(p + '-time').textContent = t(p + '.time_left', { n: seconds });
    }
    function timerStart(p, ms, screenId, onExpire) {
        timerStop();
        $(p + '-timer').classList.remove('hidden');
        $(p + '-time').classList.remove('hidden');
        timerDraw(p, ms, ms);
        // À plusieurs, le chrono ne part pas tant que le téléphone n'est pas dans les mains du joueur (voir gateShow).
        if (gate && !gate.classList.contains('hidden')) { heldTimer = [p, ms, screenId, onExpire]; return; }
        const deadline = Date.now() + ms;
        timerDeadline = deadline;
        timerId = setInterval(() => {
            if ($(screenId).classList.contains('hidden')) { timerStop(); return; }
            const left = deadline - Date.now();
            timerDraw(p, ms, left);
            if (left <= 0) { timerStop(); onExpire(); }
        }, 100);
    }

    // Les réglages de l'appareil (JSON dans le stockage local) : lus sans jamais planter, écrits sans jamais bloquer.
    function loadPrefs(key) {
        try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; }
    }
    function savePrefs(key, prefs) {
        try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (e) { /* stockage indisponible */ }
    }


    // --- À plusieurs : on se passe le téléphone ---------------------------------------------------------------------------------------------------
    // Les règles sont dans js/quizCore.js (`setPendingPlayers`, `standings`…). Ici : le bouton « Jouer à plusieurs » des réglages du jeu (`multiMount`), le choix des joueurs, l'écran
    // « passez le téléphone » entre deux questions (la question suivante reste cachée, et le chrono n'a pas commencé) et le classement de fin. Une partie à plusieurs ne compte
    // pas dans la progression personnelle (série, niveaux, record) ni dans la mémoire des mots : elle n'est pas le fait d'une seule personne.
    const MULTI_KEY = 'torahaxe_multi_v1';
    const multiLast = {};      // les joueurs de la dernière partie de chaque jeu, pour rejouer

    function multiPrefs() {
        const raw = loadPrefs(MULTI_KEY) || {};
        const count = Math.min(QuizCore.MAX_PLAYERS, Math.max(QuizCore.MIN_PLAYERS, Number(raw.count) || 2));
        return { count: count, names: Array.isArray(raw.names) ? raw.names.map(String) : [] };
    }

    function multiNode(tag, cls, attrs, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        Object.keys(attrs || {}).forEach(k => node.setAttribute(k, attrs[k]));
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Lance la partie du jeu `p` à plusieurs : la prochaine partie créée par le jeu est rattachée aux joueurs (quizCore.createState).
    function multiStartWith(p, names) {
        // Un joueur sans nom : « Joueur n », dans la langue de l'interface.
        const set = QuizCore.setPendingPlayers(names && names.map((name, i) => String(name || '').trim() || t('multi.name_placeholder', { n: i + 1 })));
        try {
            const start = window[p + 'Start'];
            if (typeof start === 'function') start();
        } finally { QuizCore.setPendingPlayers(null); }
        if (set) multiLast[p] = set;
    }

    // La couleur de chaque joueur (sa pastille dans les réglages, puis sur l'écran « passez le téléphone ») : six teintes bien distinctes, lisibles en clair et en sombre.
    const PLAYER_COLORS = ['#2a5db0', '#c9732a', '#1e8e3e', '#9a2e64', '#6b4fb8', '#b8860b'];
    const multiSetters = {};   // jeu → (à plusieurs ?) : bascule la bande « Seul | À plusieurs » des réglages

    function multiNamesDraw(p, count) {
        const box = $(p + '-multi-names');
        const saved = multiPrefs().names;
        const typed = [...box.querySelectorAll('input')].map(i => i.value);
        toolClear(box);
        for (let i = 0; i < count; i++) {
            const row = multiNode('label', 'multi-row');
            const dot = multiNode('span', 'multi-dot', { 'aria-hidden': 'true' });
            dot.style.background = PLAYER_COLORS[i % PLAYER_COLORS.length];
            const input = multiNode('input', 'multi-name', { type: 'text', maxlength: String(20), autocomplete: 'off', placeholder: t('multi.name_placeholder', { n: i + 1 }), 'aria-label': t('multi.name_aria', { n: i + 1 }) });
            input.value = typed[i] !== undefined ? typed[i] : (saved[i] || '');
            row.appendChild(dot);
            row.appendChild(input);
            box.appendChild(row);
        }
    }

    function multiCountPick(p, count) {
        const holder = $(p + '-multi-count');
        [...holder.children].forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.count) === count ? 'true' : 'false'));
        multiNamesDraw(p, count);
        const go = $(p + '-multi-go');
        if (go) go.textContent = t('multi.go_n', { n: count });
    }

    function multiGo(p) {
        const names = [...$(p + '-multi-names').querySelectorAll('input')].map(i => i.value);
        savePrefs(MULTI_KEY, { count: names.length, names: names });
        multiStartWith(p, names);
    }

    // Ajoute aux réglages du jeu `p` la bande « Seul | À plusieurs » (sous la couverture) et le panneau des joueurs : le nombre (2 à 6, sur une ligne) et un nom
    // par joueur, chacun avec sa couleur. Dans la barre d'action, « Jouer » cède la place à « Commencer à N » quand « À plusieurs » est choisi. Sans effet si le
    // jeu n'a pas d'écran de réglages ou l'a déjà.
    function multiMount(p) {
        const setup = $(p + '-setup');
        if (!setup || $(p + '-multi')) return;
        const start = setup.querySelector('button[onclick^="' + p + 'Start"]');
        const mode = multiNode('div', 'tool-tabs game-mode', { id: p + '-mode', role: 'group', 'data-n': '2', 'aria-label': t('multi.mode_aria'), 'data-i18n-attr': 'aria-label:multi.mode_aria' });
        const solo = multiNode('button', 'tool-tab', { type: 'button', id: p + '-mode-solo', 'aria-pressed': 'true', 'data-i18n': 'multi.solo' }, t('multi.solo'));
        const together = multiNode('button', 'tool-tab', { type: 'button', id: p + '-multi-open', 'aria-pressed': 'false', 'data-i18n': 'multi.together' }, t('multi.together'));
        mode.appendChild(solo);
        mode.appendChild(together);
        const panel = multiNode('div', 'multi-panel hidden', { id: p + '-multi' });
        const list = multiNode('div', 'multi-list');
        const head = multiNode('div', 'multi-row multi-row-head');
        head.appendChild(multiNode('span', 'multi-label', { 'data-i18n': 'multi.players' }, t('multi.players')));
        const count = multiNode('div', 'multi-count', { id: p + '-multi-count', role: 'group', 'aria-label': t('multi.count_aria'), 'data-i18n-attr': 'aria-label:multi.count_aria' });
        for (let n = QuizCore.MIN_PLAYERS; n <= QuizCore.MAX_PLAYERS; n++) {
            const b = multiNode('button', 'multi-count-btn', { type: 'button', 'data-count': String(n), 'aria-pressed': 'false' }, String(n));
            b.onclick = () => multiCountPick(p, n);
            count.appendChild(b);
        }
        head.appendChild(count);
        list.appendChild(head);
        list.appendChild(multiNode('div', 'multi-names', { id: p + '-multi-names' }));
        panel.appendChild(list);
        panel.appendChild(multiNode('p', 'tool-small multi-help', { 'data-i18n': 'multi.help' }, t('multi.help')));
        const go = multiNode('button', 'btn hidden', { type: 'button', id: p + '-multi-go' }, t('multi.go_n', { n: multiPrefs().count }));
        go.onclick = () => multiGo(p);
        const dock = $(p + '-dock');
        if (dock) dock.appendChild(go); else panel.appendChild(go);
        const set = on => {
            solo.setAttribute('aria-pressed', on ? 'false' : 'true');
            together.setAttribute('aria-pressed', on ? 'true' : 'false');
            panel.classList.toggle('hidden', !on);
            go.classList.toggle('hidden', !on);
            if (start) start.classList.toggle('hidden', on);
            if (on) multiCountPick(p, multiPrefs().count);
        };
        multiSetters[p] = set;
        solo.onclick = () => set(false);
        together.onclick = () => set(true);
        const cover = setup.querySelector('.game-cover');
        const after = cover && cover.parentNode === setup ? cover.nextSibling : setup.firstChild;
        setup.insertBefore(mode, after);
        setup.insertBefore(panel, mode.nextSibling);
    }

    // L'écran « passez le téléphone » : plein écran, le nom du joueur, les points de chacun, un bouton. Le chrono retenu repart à ce moment-là.
    function gateHide() {
        if (gate) gate.classList.add('hidden');
        if (heldTimer) { const h = heldTimer; heldTimer = null; timerStart(h[0], h[1], h[2], h[3]); }
    }

    function gateShow(p, g) {
        g.multi.gated = g.index;
        if (!gate) {
            gate = multiNode('div', 'multi-gate hidden', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'multi-gate-name' });
            document.body.appendChild(gate);
        }
        toolClear(gate);
        const cur = QuizCore.currentPlayer(g);
        const card = multiNode('div', 'multi-gate-card');
        card.appendChild(multiNode('p', 'multi-gate-lead', {}, t('multi.pass_to')));
        const name = multiNode('p', 'multi-gate-name', { id: 'multi-gate-name' }, cur.name);
        const dot = multiNode('span', 'multi-dot', { 'aria-hidden': 'true' });
        dot.style.background = PLAYER_COLORS[Math.max(0, g.multi.players.indexOf(cur)) % PLAYER_COLORS.length];
        name.insertBefore(dot, name.firstChild);
        card.appendChild(name);
        card.appendChild(multiNode('p', 'tool-small', {}, t('multi.turn_info', { n: g.index + 1, total: g.questions.length })));
        card.appendChild(multiNode('p', 'multi-gate-scores', {}, g.multi.players.map(pl => t('multi.scoreboard', { name: pl.name, score: pl.score })).join(' · ')));
        const ready = multiNode('button', 'btn', { type: 'button', id: 'multi-gate-ready' }, t('multi.ready'));
        ready.onclick = gateHide;
        const stop = multiNode('button', 'btn btn-secondary', { type: 'button' }, t('multi.stop'));
        stop.onclick = () => {
            timerStop();
            gate.classList.add('hidden');
            const back = window[p + 'Back'];
            if (typeof back === 'function') back();
        };
        card.appendChild(ready);
        card.appendChild(stop);
        gate.appendChild(card);
        gate.classList.remove('hidden');
        timerStop();
        ready.focus();
    }

    // La fin d'une partie à plusieurs : le gagnant (ou l'égalité), le classement, « Rejouer à plusieurs ». Rien n'est enregistré dans la progression.
    function multiFinish(p, g) {
        timerStop();
        if (gate) gate.classList.add('hidden');
        const st = QuizCore.standings(g);
        phase(p, 'over');
        $(p + '-over-text').textContent = st.tie ? t('multi.tie', { names: st.winners.join(', ') }) : t('multi.winner', { name: st.winners[0] });
        const card = $(p + '-over-card');
        if (card) card.classList.add('is-multi');
        const prog = $(p + '-over-progress');
        if (prog) prog.textContent = '';
        const over = $(p + '-over');
        let list = $(p + '-over-ranking');
        if (!list) {
            list = multiNode('ol', 'multi-ranking', { id: p + '-over-ranking', 'aria-label': t('multi.ranking_aria') });
            (card || $(p + '-over-text')).insertAdjacentElement('afterend', list);
        }
        list.classList.remove('hidden');
        toolClear(list);
        // Une ligne par joueur : son rang, sa couleur, son nom, puis ses points et ses bonnes réponses à droite. Le texte entier reste lu d'un trait (aria-label).
        st.rows.forEach(r => {
            const found = t(r.found === 1 ? 'multi.found_one' : 'multi.found_many', { n: r.found });
            const li = multiNode('li', r.rank === 1 ? 'is-first' : '', { 'aria-label': t('multi.ranking_line', { rank: r.rank, name: r.name, score: r.score, found: found }) });
            li.appendChild(multiNode('span', 'multi-rank', { 'aria-hidden': 'true' }, r.rank === 1 ? '🏆' : String(r.rank)));
            const dot = multiNode('span', 'multi-dot', { 'aria-hidden': 'true' });
            const index = g.multi.players.findIndex(pl => pl.name === r.name);
            dot.style.background = PLAYER_COLORS[Math.max(0, index) % PLAYER_COLORS.length];
            li.appendChild(dot);
            li.appendChild(multiNode('span', 'multi-rank-name', { 'aria-hidden': 'true' }, r.name));
            const right = multiNode('span', 'multi-rank-score', { 'aria-hidden': 'true' }, t('multi.points', { score: r.score }));
            right.appendChild(multiNode('small', '', {}, found));
            li.appendChild(right);
            list.appendChild(li);
        });
        // À plusieurs, la barre du bas propose « Rejouer à plusieurs » à la place du « Rejouer » d'une partie seul.
        const dock = $(p + '-over-dock');
        if (dock) [...dock.querySelectorAll('.over-replay')].forEach(b => b.classList.add('hidden'));
        let again = $(p + '-over-multi');
        if (!again) {
            again = multiNode('button', dock ? 'btn' : 'btn btn-secondary', { type: 'button', id: p + '-over-multi' }, t('multi.replay'));
            (dock || over).appendChild(again);
        }
        again.classList.remove('hidden');
        again.onclick = () => multiStartWith(p, multiLast[p] || g.multi.players.map(pl => pl.name));
    }

    return { multiMount: multiMount, multiStartWith: multiStartWith, phase: phase, status: status, options: options, resolve: resolve, word: word, finish: finish, progress: progress, chips: chips, timerStart: timerStart, timerStop: timerStop, timerHide: timerHide, timerLeft: timerLeft, loadPrefs: loadPrefs, savePrefs: savePrefs };
})();
