// =========================================================================
// === TORAHAXE — « SORTIE D'ÉGYPTE » : LA COURSE ET SES RÈGLES (pur, sans DOM, testé) ===
// =========================================================================
// L'enfant court tout seul et saute. Il attrape, dans l'ordre, les dix plaies (Exode 7 à 12, dans l'ordre de la Haggada), puis la sortie. La mer ne s'attrape pas : elle se vit,
// en scènes (les Égyptiens au loin, la prière, les pas dans l'eau comme Nahchon ben Aminadav, l'ouverture, la traversée, le chant). Ensuite, le mont Sinaï : l'attraper ouvre le don de la Torah.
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

    // Les scènes de la mer, dans l'ordre : leave, shore, pray, command, wade, split, cross, climb, song. Celles qui ont une durée passent seules ; les autres
    // attendent un toucher (`advance`). WAIT empêche un doigt qui tapait « Sauter » de les traverser sans les voir ; STEP sépare deux pas dans l'eau.
    var TIMES = { leave: 3.5, pray: 4, split: 4.5, cross: 6, climb: 4 };
    var NEXT = { leave: 'shore', pray: 'command', split: 'cross', cross: 'climb' };
    var WADE_STEPS = 4;
    var WAIT = 0.8, STEP = 0.5, LAST_STEP = 1.4;
    var MOVING = { leave: true, cross: true, climb: true };   // le sol défile
    // Au Sinaï (scène 'torah') : les Tables descendent à `tablets` secondes, et l'on peut passer au résultat à partir de `ready`.
    var TORAH = { tablets: 4, ready: 8.5 };

    // options : { level, rng }.
    function createGame(options) {
        var o = options || {};
        return { level: LEVELS.indexOf(o.level) >= 0 ? o.level : 'easy', rng: o.rng || Math.random, step: 0, lives: LIVES, h: 0, vy: 0, dist: 0, toNext: 60,
            since: 2, objects: [], safe: 0, scene: null, t: 0, wade: 0, mistake: false, score: 0, found: 0, results: [], over: false, won: false };
    }

    function current(g) { return STEPS[g.step] || null; }

    function jump(g) {
        if (g.over || g.scene || g.h > 0) return false;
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

    function enter(g, scene, events) {
        g.scene = scene;
        g.t = 0;
        events.push({ type: 'scene', id: scene || '' });
    }

    // Le toucher d'une scène qui attend : prier, faire un pas dans l'eau, quitter le chant. Renvoie les événements (vide : le toucher n'a rien fait).
    function advance(g) {
        var events = [];
        if (g.over || !g.scene) return events;
        if (g.scene === 'shore' && g.t >= WAIT) enter(g, 'pray', events);
        else if (g.scene === 'command' && g.t >= WAIT) { g.wade = 1; enter(g, 'wade', events); }
        else if (g.scene === 'wade' && g.wade < WADE_STEPS && g.t >= STEP) { g.wade += 1; g.t = 0; events.push({ type: 'step', id: '' }); }
        else if (g.scene === 'song' && g.t >= WAIT) { g.since = 2; g.toNext = GAP; enter(g, null, events); }
        else if (g.scene === 'torah' && g.t >= TORAH.ready) finish(g, events);
        return events;
    }

    function play(g, dt, events) {
        var before = g.t;
        g.t += dt;
        if (g.scene === 'torah') {
            if (before < TORAH.tablets && g.t >= TORAH.tablets) events.push({ type: 'tablets', id: '' });
            if (before < TORAH.ready && g.t >= TORAH.ready) events.push({ type: 'ready', id: '' });
            return;
        }
        if (g.scene === 'wade' && g.wade >= WADE_STEPS && g.t >= LAST_STEP) enter(g, 'split', events);
        else if (TIMES[g.scene] && g.t >= TIMES[g.scene]) {
            if (NEXT[g.scene]) enter(g, NEXT[g.scene], events);
            else {
                // Sur l'autre rive : la mer est traversée, l'étape est acquise (sans vie à perdre ici).
                g.score += 100;
                g.found += 1;
                g.results.push({ id: 'sea', right: true });
                g.step += 1;
                enter(g, 'song', events);
            }
        }
    }

    // Avance de `dt` secondes ; renvoie ce qui s'est passé : { type: 'got' | 'wrong' | 'trip' | 'scene' | 'over', id }.
    function tick(g, dt) {
        var events = [];
        if (g.over) return events;
        var move = g.scene && !MOVING[g.scene] ? 0 : SPEEDS[g.level] * dt;
        if (g.h > 0) {
            g.h += g.vy * dt;
            g.vy -= GRAVITY * dt;
            if (g.h <= 0) { g.h = 0; g.vy = 0; }
        }
        g.dist += move;
        g.safe = Math.max(0, g.safe - dt);
        if (g.scene) { play(g, dt, events); return events; }
        g.objects.forEach(function (o) { o.x -= move; });
        g.toNext -= move;
        if (g.toNext <= 0) {
            g.objects.push(spawn(g));
            g.toNext = GAP + g.rng() * GAP_MORE;
        }
        g.objects.slice().forEach(function (o) {
            if (g.over || g.scene === 'torah' || g.objects.indexOf(o) < 0) return;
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
                    if (STEPS[g.step] && STEPS[g.step].id === 'sea') { g.objects = []; enter(g, 'leave', events); }
                } else {
                    g.mistake = true;
                    g.lives -= 1;
                    g.safe = 1;
                    events.push({ type: 'wrong', id: o.id });
                }
            }
            // Le mont Sinaï attrapé : la partie se termine après le don de la Torah.
            if (g.step >= STEPS.length) { g.objects = []; enter(g, 'torah', events); }
            else if (g.lives <= 0) finish(g, events);
        });
        g.objects = g.objects.filter(function (o) { return o.x > -40; });
        return events;
    }

    return { STEPS: STEPS, PLAGUES: PLAGUES, LIVES: LIVES, LEVELS: LEVELS, SPEEDS: SPEEDS, W: W, H: H, GROUND: GROUND, HERO_X: HERO_X, ITEM_Y: ITEM_Y, ITEM_R: ITEM_R,
        TIMES: TIMES, TORAH: TORAH, WADE_STEPS: WADE_STEPS, createGame: createGame, current: current, jump: jump, advance: advance, tick: tick };
}));
