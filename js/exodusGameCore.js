// =========================================================================
// === TORAHAXE — « SORTIE D'ÉGYPTE » : LA COURSE ET SES RÈGLES (pur, sans DOM, testé) ===
// =========================================================================
// L'enfant court tout seul et saute. Il attrape, dans l'ordre, les dix plaies (Exode 7 à 12, dans l'ordre de la Haggada), puis la sortie, la mer et le mont Sinaï.
// Un médaillon pris hors de son tour coûte une vie. Les rochers : on trébuche (au niveau avec l'aide), ou l'on perd une vie (au niveau de mémoire).
// Le monde fait 360 × 300 : le sol est à GROUND, le personnage reste à HERO_X et les objets viennent à lui. `h` est la hauteur de ses pieds au-dessus du sol.
// À RELIRE PAR UN RAV.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ExodusGameCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var STEPS = [
        ['blood', 'דָּם'], ['frogs', 'צְפַרְדֵּעַ'], ['lice', 'כִּנִּים'], ['beasts', 'עָרוֹב'], ['pestilence', 'דֶּבֶר'], ['boils', 'שְׁחִין'], ['hail', 'בָּרָד'],
        ['locusts', 'אַרְבֶּה'], ['darkness', 'חֹשֶׁךְ'], ['firstborn', 'מַכַּת בְּכוֹרוֹת'], ['exodus', ''], ['sea', ''], ['sinai', '']
    ].map(function (s) { return { id: s[0], he: s[1] }; });
    var PLAGUES = 10;
    var LIVES = 3;
    var LEVELS = ['easy', 'hard'];
    var SPEEDS = { easy: 120, hard: 160 };

    var W = 360, H = 300, GROUND = 250, HERO_X = 80;
    var GRAVITY = 1350, JUMP = 520;                     // un saut monte de 100 et dure un peu moins de 0,8 s
    var HERO_H = 80, ITEM_Y = 132, ITEM_R = 26;         // ITEM_Y : hauteur du milieu d'un médaillon ; debout, on passe dessous
    var ITEM_REACH = 36, ROCK_REACH = 22, ROCK_H = 20;
    var GAP = 240, GAP_MORE = 60;                       // l'écart entre deux objets : plus long qu'un saut, un seul à la fois

    // options : { level, rng }.
    function createGame(options) {
        var o = options || {};
        return { level: LEVELS.indexOf(o.level) >= 0 ? o.level : 'easy', rng: o.rng || Math.random, step: 0, lives: LIVES, h: 0, vy: 0, dist: 0, toNext: 60,
            since: 2, objects: [], safe: 0, mistake: false, score: 0, found: 0, results: [], over: false, won: false };
    }

    function current(g) { return STEPS[g.step] || null; }

    function jump(g) {
        if (g.over || g.h > 0) return false;
        g.vy = JUMP;
        g.h = 0.01;
        return true;
    }

    // Le prochain objet : celui qu'on attend au moins une fois sur trois ; sinon un médaillon d'un autre moment, ou un rocher.
    function spawn(g) {
        var later = STEPS.slice(g.step + 1);
        var pool = later.length ? later : STEPS.slice(0, g.step);
        var r = g.rng();
        var object;
        if (g.since >= 2 || r < 0.4) object = { kind: 'item', id: STEPS[g.step].id };
        else if (r < 0.7) object = { kind: 'item', id: pool[Math.floor(g.rng() * Math.min(pool.length, 4))].id };
        else object = { kind: 'rock', id: '' };
        g.since = object.id === STEPS[g.step].id ? 0 : g.since + 1;
        object.x = W + 40;
        return object;
    }

    function finish(g, events) {
        g.over = true;
        g.won = g.step >= STEPS.length;
        events.push({ type: 'over' });
    }

    // Avance de `dt` secondes ; renvoie ce qui s'est passé : { type: 'got' | 'wrong' | 'trip' | 'over', id }.
    function tick(g, dt) {
        var events = [];
        if (g.over) return events;
        var move = SPEEDS[g.level] * dt;
        if (g.h > 0) {
            g.h += g.vy * dt;
            g.vy -= GRAVITY * dt;
            if (g.h <= 0) { g.h = 0; g.vy = 0; }
        }
        g.dist += move;
        g.safe = Math.max(0, g.safe - dt);
        g.objects.forEach(function (o) { o.x -= move; });
        g.toNext -= move;
        if (g.toNext <= 0) {
            g.objects.push(spawn(g));
            g.toNext = GAP + g.rng() * GAP_MORE;
        }
        g.objects.slice().forEach(function (o) {
            if (g.over || g.objects.indexOf(o) < 0) return;
            var dx = Math.abs(o.x - HERO_X);
            if (o.kind === 'rock') {
                if (o.hit || dx >= ROCK_REACH || g.h >= ROCK_H || g.safe > 0) return;
                o.hit = true;
                g.safe = 1;
                if (g.level === 'hard') g.lives -= 1;
                events.push({ type: 'trip', id: '' });
            } else {
                if (dx >= ITEM_REACH || g.h + HERO_H < ITEM_Y - ITEM_R + 6 || g.h > ITEM_Y + ITEM_R) return;
                g.objects.splice(g.objects.indexOf(o), 1);
                if (o.id === STEPS[g.step].id) {
                    g.score += g.mistake ? 50 : 100;
                    if (!g.mistake) g.found += 1;
                    g.results.push({ id: o.id, right: !g.mistake });
                    g.mistake = false;
                    g.step += 1;
                    g.since = 0;
                    g.objects = g.objects.filter(function (other) { return other.id !== o.id; });
                    events.push({ type: 'got', id: o.id });
                } else {
                    g.mistake = true;
                    g.lives -= 1;
                    g.safe = 1;
                    events.push({ type: 'wrong', id: o.id });
                }
            }
            if (g.step >= STEPS.length || g.lives <= 0) finish(g, events);
        });
        g.objects = g.objects.filter(function (o) { return o.x > -40; });
        return events;
    }

    return { STEPS: STEPS, PLAGUES: PLAGUES, LIVES: LIVES, LEVELS: LEVELS, SPEEDS: SPEEDS, W: W, H: H, GROUND: GROUND, HERO_X: HERO_X, ITEM_Y: ITEM_Y, ITEM_R: ITEM_R,
        createGame: createGame, current: current, jump: jump, tick: tick };
}));
