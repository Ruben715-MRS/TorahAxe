const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../js/pathCore.js');
const L = require('../js/pathLessons.js');
const C = require('../js/hebrewCalendarCore.js');
const T = require('../js/transmissionGameCore.js');
const B = require('../js/blessGameCore.js');
const U = require('../js/purityGameCore.js');

// Un générateur déterministe, pour des tirages reproductibles.
function seeded(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const providers = {
    trgame: (section, take, rng) => T.createGame({ section, rounds: take, rng }).questions,
    blessgame: (section, take, rng) => B.createGame({ section, rounds: take, rng }).questions,
    purgame: (section, take, rng) => U.createGame({ section, rounds: take, rng }).questions
};
const beat = (progress, world, stars = 3) => P.levelsOf(world).reduce((p, l) => P.recordResult(p, l.id, stars, 500), progress);

test('chemin : mondes et îles, identifiants uniques, arcs connus, titres partout', () => {
    const ids = P.WORLDS.concat(P.ISLANDS).map(w => w.id);
    assert.strictEqual(new Set(ids).size, ids.length);
    const arcs = P.ARCS.map(a => a.id);
    P.WORLDS.forEach(w => {
        assert.ok(arcs.includes(w.arc), w.id + ' : arc inconnu');
        assert.ok(w.title && w.icon, w.id);
        assert.ok(P.levelTitles(w).length >= 3, w.id + ' : au moins trois niveaux annoncés');
    });
    P.ISLANDS.forEach(i => assert.ok(P.findWorld(i.parent) && !P.findWorld(i.parent).parent, i.id + ' : monde d’attache'));
    // Les arcs dans l'ordre : fondations, journée, Chabbat, année, maison.
    const order = P.WORLDS.map(w => arcs.indexOf(w.arc));
    assert.deepStrictEqual(order, order.slice().sort((a, b) => a - b));
    // Les fêtes nommées existent dans le calendrier.
    P.WORLDS.filter(w => w.feast).forEach(w => [w.feast].concat(w.alsoFeasts || []).forEach(f => assert.ok(C.feastIds().includes(f), w.id + ' : fête ' + f)));
});

test('chemin : niveaux des mondes jouables (boss en dernier, identifiants stables)', () => {
    const playable = P.WORLDS.filter(P.isPlayable);
    assert.deepStrictEqual(playable.map(w => w.id), ['fondations', 'reveil', 'talith', 'priere', 'table', 'etude', 'chabbat-accueil', 'chabbat-travaux', 'chabbat-fin', 'yom-tov', 'tichri', 'souccot', 'hanouka', 'pourim', 'pessah', 'chavouot', 'jeunes', 'cacheroute', 'mezouza', 'tsedaka', 'parole', 'famille']);
    assert.deepStrictEqual(P.WORLDS.filter(w => !P.isPlayable(w)).map(w => w.id), [], 'tous les mondes sont écrits');
    assert.deepStrictEqual(P.ISLANDS.filter(P.isPlayable).map(w => w.id), ['ile-patriarches', 'ile-creation', 'ile-akeda', 'ile-desert', 'ile-hasmoneens', 'ile-esther', 'ile-egypte', 'ile-sinai', 'ile-temples']);
    assert.deepStrictEqual(P.levelsOf(P.findWorld('ile-esther')).map(l => l.id), ['ile-esther-1', 'ile-esther-2', 'ile-esther-boss']);
    assert.strictEqual(P.findLevel('ile-esther-2').world.id, 'ile-esther');
    const fond = P.levelsOf(P.findWorld('fondations'));
    assert.deepStrictEqual(fond.map(l => l.id), ['fondations-1', 'fondations-2', 'fondations-3', 'fondations-4', 'fondations-boss']);
    assert.ok(fond[4].boss && !fond[3].boss);
    assert.deepStrictEqual(P.levelsOf(P.findWorld('cacheroute')).map(l => l.id), ['cacheroute-1', 'cacheroute-2', 'cacheroute-3', 'cacheroute-4', 'cacheroute-5', 'cacheroute-boss']);
    // Un monde annoncé (`soon`, sans contenu) n'a pas de niveaux jouables, seulement des titres.
    const announced = { id: 'essai', arc: 'maison', icon: '?', title: 'Essai', soon: true, levels: ['Un', 'Deux', 'Trois'] };
    assert.deepStrictEqual(P.levelsOf(announced), []);
    assert.deepStrictEqual(P.levelTitles(announced), ['Un', 'Deux', 'Trois']);
    const all = [];
    P.worldsWithIslands().forEach(w => P.levelsOf(w).forEach(l => all.push(l.id)));
    assert.strictEqual(new Set(all).size, all.length);
    assert.deepStrictEqual(P.findLevel('reveil-2').level.title, 'L’ablution du matin');
    assert.strictEqual(P.findLevel('cacheroute-1').world.id, 'cacheroute');
    assert.strictEqual(P.findLevel('famille-9'), null);
});

test('chemin : chaque série nommée existe, chaque série sert, chaque niveau jouable a sa fiche', () => {
    const used = new Set();
    P.worldsWithIslands().filter(P.isPlayable).forEach(w => P.levelsOf(w).forEach(l => l.stages.forEach(s => {
        assert.ok(['lecon', 'jeu'].includes(s.mode), l.id);
        if (s.mode === 'lecon') s.sets.forEach(id => { assert.ok(L.set(id), l.id + ' : série ' + id); used.add(id); });
        if (s.mode === 'jeu') assert.ok(providers[s.game], l.id + ' : jeu ' + s.game);
        if (!l.boss) assert.ok(L.fiche(l.id), l.id + ' : fiche');
    })));
    Object.keys(L.SETS).forEach(id => assert.ok(used.has(id), id + ' : série jamais utilisée'));
    Object.keys(L.FICHES).forEach(id => assert.ok(P.findLevel(id), id + ' : fiche sans niveau'));
});

test('chemin : étoiles (60 %, 80 %, 100 %)', () => {
    assert.strictEqual(P.starsFor(0, 0), 0);
    assert.strictEqual(P.starsFor(4, 8), 0);
    assert.strictEqual(P.starsFor(5, 8), 1);
    assert.strictEqual(P.starsFor(6, 8), 1);
    assert.strictEqual(P.starsFor(7, 8), 2);
    assert.strictEqual(P.starsFor(8, 8), 3);
    assert.strictEqual(P.starsFor(6, 10), 1);
    assert.strictEqual(P.starsFor(8, 10), 2);
});

test('chemin : progression (normalisation, meilleur résultat gardé)', () => {
    const p0 = P.normalizeProgress({ levels: { 'fondations-1': { stars: 9, best: -4, plays: 'x' }, bad: null }, skipped: ['fondations', 'nimporte'] });
    assert.deepStrictEqual(p0, { v: 1, levels: { 'fondations-1': { stars: 3, best: 0, plays: 0 } }, skipped: ['fondations'] });
    let p = P.recordResult(P.normalizeProgress(null), 'fondations-1', 2, 600);
    p = P.recordResult(p, 'fondations-1', 1, 700);
    assert.deepStrictEqual(p.levels['fondations-1'], { stars: 2, best: 700, plays: 2 });
});

test('chemin : déblocage niveau par niveau, monde par monde, « je connais déjà »', () => {
    const fond = P.findWorld('fondations');
    const reveil = P.findWorld('reveil');
    let p = P.normalizeProgress(null);
    assert.ok(P.isWorldUnlocked(fond, p));
    assert.ok(!P.isWorldUnlocked(reveil, p));
    assert.ok(P.isUnlocked(fond, 'fondations-1', p));
    assert.ok(!P.isUnlocked(fond, 'fondations-2', p));
    assert.deepStrictEqual(P.nextTarget(p), { worldId: 'fondations', levelId: 'fondations-1' });
    p = P.recordResult(p, 'fondations-1', 1, 500);
    assert.ok(P.isUnlocked(fond, 'fondations-2', p));
    assert.deepStrictEqual(P.nextTarget(p), { worldId: 'fondations', levelId: 'fondations-2' });
    // Un niveau raté (0 étoile) n'ouvre rien.
    p = P.recordResult(p, 'fondations-2', 0, 200);
    assert.ok(!P.isUnlocked(fond, 'fondations-3', p));
    // Le monde fini ouvre le suivant.
    p = beat(p, fond);
    assert.ok(P.worldDone(fond, p));
    assert.ok(P.isWorldUnlocked(reveil, p));
    assert.deepStrictEqual(P.nextTarget(p), { worldId: 'reveil', levelId: 'reveil-1' });
    // « Je connais déjà » : le Monde 0 passé ouvre le réveil, sans rien gagner.
    const skipped = P.skipWorld(P.normalizeProgress(null), 'fondations');
    assert.ok(P.isWorldUnlocked(reveil, skipped));
    assert.strictEqual(P.totalStars(skipped), 0);
    assert.deepStrictEqual(P.skipWorld(P.normalizeProgress(null), 'reveil').skipped, []);
    // Les mondes annoncés sont sautés : le réveil fini ouvre ’Hanouka, le monde jouable suivant ; ’Hanouka fini ouvre Pourim.
    const hanouka = P.findWorld('hanouka');
    const pourim = P.findWorld('pourim');
    assert.ok(!P.isWorldUnlocked(hanouka, p));
    const talith = P.findWorld('talith');
    const afterReveil = beat(p, reveil);
    assert.ok(P.isWorldUnlocked(talith, afterReveil));
    assert.ok(!P.isWorldUnlocked(hanouka, afterReveil));
    assert.deepStrictEqual(P.nextTarget(afterReveil), { worldId: 'talith', levelId: 'talith-1' });
    const afterTalith = beat(afterReveil, talith);
    const priere = P.findWorld('priere');
    assert.ok(P.isWorldUnlocked(priere, afterTalith));
    assert.ok(!P.isWorldUnlocked(hanouka, afterTalith));
    assert.deepStrictEqual(P.nextTarget(afterTalith), { worldId: 'priere', levelId: 'priere-1' });
    const afterPriere = beat(afterTalith, priere);
    const table = P.findWorld('table');
    assert.ok(P.isWorldUnlocked(table, afterPriere));
    assert.ok(!P.isWorldUnlocked(hanouka, afterPriere));
    assert.deepStrictEqual(P.nextTarget(afterPriere), { worldId: 'table', levelId: 'table-1' });
    const afterTable = beat(afterPriere, table);
    const etude = P.findWorld('etude');
    assert.ok(P.isWorldUnlocked(etude, afterTable));
    assert.deepStrictEqual(P.nextTarget(afterTable), { worldId: 'etude', levelId: 'etude-1' });
    const afterEtude = beat(afterTable, etude);
    // L’arc Chabbat, monde après monde.
    let acc = afterEtude;
    ['chabbat-accueil', 'chabbat-travaux', 'chabbat-fin', 'yom-tov'].forEach(id => {
        const w = P.findWorld(id);
        assert.ok(P.isWorldUnlocked(w, acc), id + ' ouvert');
        assert.ok(!P.isWorldUnlocked(hanouka, acc), id + ' : ’Hanouka encore fermé');
        assert.deepStrictEqual(P.nextTarget(acc), { worldId: id, levelId: id + '-1' });
        acc = beat(acc, w);
    });
    // L’année, dans l’ordre de Tichri : Roch Hachana et Kippour, puis Souccot, puis ’Hanouka.
    ['tichri', 'souccot'].forEach(id => {
        const w = P.findWorld(id);
        assert.ok(P.isWorldUnlocked(w, acc), id + ' ouvert');
        assert.ok(!P.isWorldUnlocked(hanouka, acc), id + ' : ’Hanouka encore fermé');
        assert.deepStrictEqual(P.nextTarget(acc), { worldId: id, levelId: id + '-1' });
        acc = beat(acc, w);
    });
    const afterSouccot = acc;
    assert.ok(P.isWorldUnlocked(hanouka, afterSouccot));
    assert.ok(!P.isWorldUnlocked(pourim, afterSouccot));
    assert.deepStrictEqual(P.nextTarget(afterSouccot), { worldId: 'hanouka', levelId: 'hanouka-1' });
    const afterHanouka = beat(afterSouccot, hanouka);
    assert.deepStrictEqual(P.nextTarget(afterHanouka), { worldId: 'pourim', levelId: 'pourim-1' });
    // Tout fini : plus rien à jouer sur le chemin principal (les îles restent facultatives).
    const afterPourim = beat(afterHanouka, pourim);
    assert.deepStrictEqual(P.nextTarget(afterPourim), { worldId: 'pessah', levelId: 'pessah-1' });
    const afterPessah = beat(afterPourim, P.findWorld('pessah'));
    assert.deepStrictEqual(P.nextTarget(afterPessah), { worldId: 'chavouot', levelId: 'chavouot-1' });
    const afterChavouot = beat(afterPessah, P.findWorld('chavouot'));
    assert.deepStrictEqual(P.nextTarget(afterChavouot), { worldId: 'jeunes', levelId: 'jeunes-1' });
    // Puis « Ma maison et les autres », monde après monde.
    let done = beat(afterChavouot, P.findWorld('jeunes'));
    ['cacheroute', 'mezouza', 'tsedaka', 'parole', 'famille'].forEach(id => {
        const w = P.findWorld(id);
        assert.ok(P.isWorldUnlocked(w, done), id + ' ouvert');
        assert.deepStrictEqual(P.nextTarget(done), { worldId: id, levelId: id + '-1' });
        done = beat(done, w);
    });
    assert.strictEqual(P.nextTarget(done), null);
    const all = ['ile-patriarches', 'ile-creation', 'ile-akeda', 'ile-desert', 'ile-esther', 'ile-hasmoneens', 'ile-egypte', 'ile-sinai', 'ile-temples'].reduce((acc, id) => beat(acc, P.findWorld(id)), done);
    assert.strictEqual(P.totalStars(all), P.totalMaxStars());
    assert.strictEqual(P.totalMaxStars(), 411);
});

test('chemin : le monde du moment, d’après le vrai calendrier', () => {
    const feasts = year => C.feastsOf(year, false, false);
    const g = (y, m, d) => C.gregorianToHebrew(y, m, d);
    // 29 novembre 2026 (19 Kislev 5787) : ’Hanouka dans 6 jours ; son monde est ouvert à tous, même sans avoir fini les précédents.
    const today = g(2026, 11, 29);
    const s = P.seasonOf(feasts(today.year).concat(feasts(today.year + 1)), today.fixed);
    assert.deepStrictEqual(s, { worldId: 'hanouka', feast: 'hanouka', days: 6, ongoing: false, playable: true });
    assert.ok(P.isWorldUnlocked(P.findWorld('hanouka'), P.normalizeProgress(null), s.worldId));
    assert.ok(P.isUnlocked(P.findWorld('hanouka'), 'hanouka-1', P.normalizeProgress(null), s.worldId));
    // Le niveau mis en avant : celui du monde du moment, puis la suite du Chemin une fois ce monde fini.
    assert.deepStrictEqual(P.focusTarget(P.normalizeProgress(null), 'hanouka'), { worldId: 'hanouka', levelId: 'hanouka-1', season: true });
    const hanoukaDone = beat(P.normalizeProgress(null), P.findWorld('hanouka'));
    assert.deepStrictEqual(P.focusTarget(hanoukaDone, 'hanouka'), { worldId: 'fondations', levelId: 'fondations-1' });
    assert.deepStrictEqual(P.focusTarget(P.normalizeProgress(null), null), { worldId: 'fondations', levelId: 'fondations-1' });
    // Pendant la fête.
    const during = g(2026, 12, 7);
    assert.strictEqual(P.seasonOf(feasts(during.year), during.fixed).ongoing, true);
    // Trop loin de toute fête qui a un monde (mi-août, entre le 9 Av et Elloul) : rien.
    const far = g(2026, 8, 10);
    assert.strictEqual(P.seasonOf(feasts(far.year).concat(feasts(far.year + 1)), far.fixed), null);
    assert.ok(!P.isWorldUnlocked({ id: 'essai', arc: 'maison', soon: true, levels: ['Un'] }, P.normalizeProgress(null), 'essai'), 'un monde annoncé reste fermé');
    assert.ok(!P.isWorldUnlocked(P.findWorld('cacheroute'), P.normalizeProgress(null), null), 'un monde sans fête s’ouvre seulement dans l’ordre du Chemin');
    // Pourim 5787 (23 mars 2027) : le monde s'ouvre 30 jours avant, même sans avoir fini le réveil, et pendant la fête ; pas 31 jours avant.
    const fresh = P.normalizeProgress(null);
    const pourim = P.findWorld('pourim');
    const at = (y, m, d) => { const h = g(y, m, d); return P.seasonOf(feasts(h.year).concat(feasts(h.year + 1)), h.fixed); };
    const feb21 = at(2027, 2, 21);
    assert.deepStrictEqual(feb21, { worldId: 'pourim', feast: 'pourim', days: 30, ongoing: false, playable: true });
    assert.ok(P.isWorldUnlocked(pourim, fresh, feb21.worldId));
    assert.deepStrictEqual(P.nextTarget(fresh, feb21.worldId), { worldId: 'fondations', levelId: 'fondations-1' }, 'le Chemin continue dans l’ordre');
    assert.strictEqual(at(2027, 2, 20), null);
    assert.strictEqual(at(2027, 3, 23).worldId, 'pourim');
    assert.ok(!P.isWorldUnlocked(pourim, fresh, null));
    // Commencé pendant la saison, le monde reste ouvert après la fête.
    const started = P.recordResult(fresh, 'pourim-1', 1, 500);
    assert.ok(P.isWorldUnlocked(pourim, started, null));
    assert.ok(P.isUnlocked(pourim, 'pourim-2', started, null));
    assert.ok(!P.isUnlocked(pourim, 'pourim-3', started, null));
    // Le 23 mars 2027, c’est Pourim ; Pessah (22 avril) prend le relais le lendemain de Chouchan Pourim, 28 jours avant la fête.
    assert.strictEqual(at(2027, 3, 25).worldId, 'pessah');
    assert.deepStrictEqual(at(2027, 4, 1), { worldId: 'pessah', feast: 'pessah', days: 21, ongoing: false, playable: true });
    // Pendant Pessah, c’est Pessah ; dès la fin de Pessah, le compte de l’Omer en cours ouvre le monde de l’Omer et Chavouot, jusqu’à la fête.
    assert.strictEqual(at(2027, 4, 25).worldId, 'pessah');
    assert.deepStrictEqual(at(2027, 4, 30), { worldId: 'chavouot', feast: 'omer', days: 0, ongoing: true, playable: true });
    assert.strictEqual(at(2027, 6, 11).worldId, 'chavouot');
    assert.strictEqual(at(2027, 6, 11).feast, 'chavouot');
    // Le 17 Tamouz (22 juillet 2027) ouvre les jeûnes 30 jours avant ; le 9 Av (12 août) les garde ouverts pendant les trois semaines.
    assert.deepStrictEqual(at(2027, 6, 22), { worldId: 'jeunes', feast: 'tamouz17', days: 30, ongoing: false, playable: true });
    assert.deepStrictEqual(at(2027, 7, 30), { worldId: 'jeunes', feast: 'tichabav', days: 13, ongoing: false, playable: true });
    assert.strictEqual(at(2027, 8, 14), null);
    // Tichri : Roch Hachana (2 octobre 2027) ouvre le monde 30 jours avant, Kippour le garde ; puis Souccot jusqu’à Chemini Atséret.
    assert.strictEqual(at(2027, 9, 2).worldId, 'tichri');
    assert.deepStrictEqual(at(2027, 10, 8), { worldId: 'tichri', feast: 'kippour', days: 3, ongoing: false, playable: true });
    assert.deepStrictEqual(at(2027, 10, 12), { worldId: 'souccot', feast: 'souccot', days: 4, ongoing: false, playable: true });
    assert.strictEqual(at(2027, 10, 23).worldId, 'souccot');
    assert.strictEqual(at(2027, 10, 25), null);
});

test('chemin : les questions d’un niveau (réponses justes au bon endroit, ordre mélangé)', () => {
    const rng = seeded(42);
    const level = P.findLevel('fondations-2').level;
    const qs = P.buildQuestions(level, rng, providers);
    assert.strictEqual(qs.length, L.set('f-chaine').questions.length + 2);
    assert.strictEqual(qs.filter(q => q.kind === 'jeu').length, 2);
    qs.forEach(q => {
        if (q.kind === 'choix') {
            const raw = L.allQuestions().find(x => x.question.id === q.id).question;
            assert.strictEqual(q.options[q.answer].label, raw.choices[0], q.id);
            assert.strictEqual(q.options.length, raw.choices.length);
        }
        if (q.kind === 'ordre') {
            assert.ok(!q.pool.every((v, i) => v === i), q.id + ' : déjà dans l’ordre');
            assert.deepStrictEqual(q.pool.slice().sort(), q.steps.map((s, i) => i));
        }
        if (q.kind === 'jeu') assert.ok(q.options[q.answer]);
    });
    // Sans fournisseur, le niveau reste jouable avec ses questions rédigées.
    assert.strictEqual(P.buildQuestions(level, rng, {}).length, L.set('f-chaine').questions.length);
    // Le boss : un tirage dans toutes les séries du monde.
    const boss = P.buildQuestions(P.findLevel('reveil-boss').level, rng, providers);
    assert.strictEqual(boss.length, P.BOSS_TAKE);
    assert.strictEqual(new Set(boss.map(q => q.id)).size, boss.length);
});

test('chemin : une partie (choix, ordre, bilan)', () => {
    const rng = seeded(7);
    const qs = P.buildQuestions(P.findLevel('reveil-2').level, rng, providers);
    const run = P.createRun('reveil-2', qs);
    let wrong = 0;
    while (!run.over) {
        const q = P.current(run);
        if (q.kind === 'ordre') {
            assert.deepStrictEqual(P.answerOrder(run, q.steps.map((s, i) => i)), ['right']);
            assert.deepStrictEqual(P.answerOrder(run, [0]), [], 'déjà répondu');
        } else if (wrong < 2) {
            wrong += 1;
            assert.deepStrictEqual(P.answerChoice(run, (q.answer + 1) % q.options.length), ['wrong']);
        } else {
            assert.deepStrictEqual(P.answerChoice(run, q.answer), ['right']);
        }
        P.next(run);
    }
    const sum = P.summary(run);
    assert.strictEqual(sum.total, qs.length);
    assert.strictEqual(sum.found, qs.length - 2);
    assert.strictEqual(sum.missed.length, 2);
    assert.strictEqual(sum.stars, P.starsFor(qs.length - 2, qs.length));
    assert.ok(sum.won);
    // Un ordre incomplet ou faux.
    const ordre = P.fromLesson(L.set('r-netila').questions.find(q => q.type === 'ordre'), rng);
    const r2 = P.createRun('x', [ordre]);
    assert.deepStrictEqual(P.answerOrder(r2, [0, 1]), []);
    assert.deepStrictEqual(P.answerOrder(r2, ordre.pool), ['wrong']);
});

test('chemin : les îles s’ouvrent après deux niveaux de leur monde', () => {
    const island = P.findWorld('ile-esther');
    let p = P.normalizeProgress(null);
    const season = 'pourim';
    assert.ok(!P.isWorldUnlocked(island, p, season));
    p = P.recordResult(p, 'pourim-1', 1, 500);
    assert.ok(!P.isWorldUnlocked(island, p, season));
    p = P.recordResult(p, 'pourim-2', 1, 500);
    assert.ok(P.isWorldUnlocked(island, p, season));
    assert.ok(P.isWorldUnlocked(island, p, null), 'Pourim commencé reste ouvert hors saison, son île aussi');
    assert.ok(P.isUnlocked(island, 'ile-esther-1', p, season));
    assert.ok(!P.isUnlocked(island, 'ile-esther-2', p, season));
    assert.strictEqual(P.nextInWorld('pourim-2', p, season), 'pourim-3');
    p = P.recordResult(p, 'ile-esther-1', 2, 500);
    assert.strictEqual(P.nextInWorld('ile-esther-1', p, season), 'ile-esther-2');
    assert.strictEqual(P.nextInWorld('ile-esther-boss', p, season), null);
});

test('chemin : fiches gagnées', () => {
    let p = P.recordResult(P.normalizeProgress(null), 'fondations-1', 1, 500);
    const list = P.earnedFiches(p);
    assert.strictEqual(list.length, Object.keys(L.FICHES).length);
    assert.deepStrictEqual(list.filter(f => f.earned).map(f => f.levelId), ['fondations-1']);
});

test('chemin : branché dans l’application (scripts, écran, catalogue, accueil)', () => {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    ['js/pathLessons.js', 'js/pathCore.js', 'js/app/path.js'].forEach(src => assert.ok(html.includes('<script src="' + src + '"></script>'), src));
    assert.ok(html.indexOf('js/pathLessons.js') < html.indexOf('js/pathCore.js'));
    assert.ok(html.includes('id="screen-path"'));
    const Cat = require('../js/gamesCatalog.js');
    assert.strictEqual(Cat.byId('path').open, 'openPath');
    assert.strictEqual(Cat.SECTIONS[0].id, 'chemin');
});

test('chemin : « revoir ce qu’on a vu » (la leçon de fin de niveau)', () => {
    // Une partie jouée : une erreur sur la première question, tout juste ensuite ; la question tirée d'un jeu garde ses données.
    const level = P.findLevel('fondations-2').level;
    const run = P.createRun('fondations-2', P.buildQuestions(level, seeded(7), providers));
    run.questions.forEach((q, i) => {
        if (q.kind === 'ordre') P.answerOrder(run, i === 0 ? q.steps.map((s, k) => q.steps.length - 1 - k) : q.steps.map((s, k) => k));
        else P.answerChoice(run, i === 0 ? (q.answer + 1) % q.options.length : q.answer);
        P.next(run);
    });
    const won = P.recapOf('fondations-2', run, true);
    assert.strictEqual(won.seen.length, run.questions.length);
    assert.deepStrictEqual(won.missed.map(x => x.id), [run.questions[0].id]);
    assert.ok(won.seen[0].missed && !won.seen[1].missed);
    assert.deepStrictEqual(won.fiches.map(f => f.levelId), ['fondations-2']);
    won.seen.forEach(x => {
        if (x.kind === 'jeu') { assert.strictEqual(x.game, 'trgame'); assert.ok(x.raw); return; }
        const raw = L.allQuestions().find(y => y.question.id === x.id).question;
        assert.deepStrictEqual(x.answer, raw.type === 'ordre' ? raw.steps : raw.choices[0], x.id + ' : la bonne réponse');
        assert.strictEqual(x.explain, raw.explain);
    });
    // Niveau raté : les erreurs, mais pas la fiche (elle se gagne).
    assert.deepStrictEqual(P.recapOf('fondations-2', run, false).fiches, []);
    // Depuis la carte : toutes les questions rédigées du niveau, dans l'ordre, rien de raté ; une question d'ordre donne ses étapes.
    const fromMap = P.recapOf('tsedaka-3', null, true);
    assert.deepStrictEqual(fromMap.seen.map(x => x.id), L.set('ts-degres').questions.map(q => q.id));
    assert.deepStrictEqual(fromMap.missed, []);
    assert.deepStrictEqual(fromMap.seen.find(x => x.id === 'ts-degres-2').answer, L.set('ts-degres').questions[1].steps);
    // Au boss : les fiches de tout le monde ; depuis la carte, pas la liste des questions.
    const boss = P.recapOf('mezouza-boss', null, true);
    assert.deepStrictEqual(boss.fiches.map(f => f.levelId), ['mezouza-1', 'mezouza-2', 'mezouza-3']);
    assert.deepStrictEqual(boss.seen, []);
    assert.strictEqual(P.recapOf('nimporte-1', null, true), null);
});

test('worldMedal : rien avant le boss, bronze, argent à 80 % des étoiles, or avec toutes', () => {
    const w = P.findWorld('fondations');
    const levels = P.levelsOf(w);
    let prog = P.normalizeProgress(null);
    assert.strictEqual(P.worldMedal(w, prog), null);
    levels.forEach(l => { prog = P.recordResult(prog, l.id, 1, 10); });
    assert.strictEqual(P.worldMedal(w, prog), 'bronze');
    levels.forEach(l => { prog = P.recordResult(prog, l.id, 3, 10); });
    assert.strictEqual(P.worldMedal(w, prog), 'or');
    let some = P.normalizeProgress(null);
    levels.forEach((l, i) => { some = P.recordResult(some, l.id, i === 0 ? 1 : 3, 10); });
    const ratio = P.worldStars(w, some) / P.worldMaxStars(w);
    assert.strictEqual(P.worldMedal(w, some), ratio >= 0.8 ? 'argent' : 'bronze');
});
