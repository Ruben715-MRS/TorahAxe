// Les plans d'étude personnels (js/planCore.js) : parts égales, jours d'étude, Yom Tov, retard (rattraper ou répartir), marques « étudié ».
const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/planCore.js');
const CY = require('../js/calendarYearCore.js');

const day = (y, m, d) => CY.gregorianToFixed(y, m, d);
const cal = { toGregorian: f => CY.fixedToGregorian(f), toFixed: (y, m, d) => CY.gregorianToFixed(y, m, d) };
const base = (over) => P.normalize(Object.assign({ id: 'x', src: { kind: 'sefer', id: 'tanya' }, title: 'T', total: 100,
    start: day(2026, 12, 6), end: day(2027, 1, 4), days: [true, true, true, true, true, true, false] }, over || {}));

test('le jour de la semaine', () => {
    assert.strictEqual(P.weekday(day(2026, 12, 9)), 3);   // mercredi
    assert.strictEqual(P.weekday(day(2026, 12, 12)), 6);  // samedi
});

test('un plan mal formé est refusé ; sans jour coché, tous les jours sauf Chabbat', () => {
    assert.strictEqual(P.normalize(null), null);
    assert.strictEqual(P.normalize({ id: 'a', src: { kind: 'sefer', id: 'b' }, total: 0, start: 5, end: 9 }), null);
    assert.strictEqual(P.normalize({ id: 'a', src: { kind: 'sefer', id: 'b' }, total: 3, start: 9, end: 5 }), null);
    assert.deepStrictEqual(base({ days: [false, false, false, false, false, false, false] }).days, P.DEFAULT_DAYS);
});

test('les parts couvrent tout le texte, une fois, et sont égales à une unité près', () => {
    const plan = base();
    const per = P.perDay(plan);
    assert.strictEqual(per.days, 26);   // 30 jours, moins 4 samedis
    let prev = 0;
    const sizes = [];
    for (let f = plan.start; f <= plan.end; f++) {
        const t = P.target(plan, f);
        if (!P.isStudyDay(plan, f)) { assert.strictEqual(t, prev, 'rien le Chabbat'); continue; }
        sizes.push(t - prev);
        prev = t;
    }
    assert.strictEqual(prev, 100);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    assert.strictEqual(P.siyoum(plan), day(2027, 1, 4));
});

test('les jours de Yom Tov sont sautés, sauf si on étudie aussi ces jours-là', () => {
    const off = f => f === day(2026, 12, 8);
    assert.strictEqual(P.perDay(base(), off).days, 25);
    assert.strictEqual(P.perDay(base({ yomTov: true }), off).days, 26);
    assert.strictEqual(P.today(base(), day(2026, 12, 8), off).study, false);
});

test('la part du jour, puis « étudié » : on avance', () => {
    let plan = base();
    const d1 = plan.start;
    const td = P.today(plan, d1);
    assert.deepStrictEqual([td.from, td.to, td.study, td.done], [0, 4, true, false]);
    plan = P.markDone(plan, d1, td.from, td.to);
    assert.strictEqual(plan.read, 4);
    const again = P.today(plan, d1);
    assert.deepStrictEqual([again.from, again.to, again.done], [0, 4, true]);
    plan = P.unmark(plan, d1);
    assert.strictEqual(plan.read, 0);
    assert.strictEqual(plan.log.length, 0);
});

test('en retard : « rattraper » ajoute le retard, « répartir » grossit un peu la part', () => {
    const d = day(2026, 12, 10);   // jeudi, 5e jour d'étude (depuis dimanche) : rien n'a été fait
    const late = P.today(base(), d);
    assert.strictEqual(late.from, 0);
    assert.strictEqual(late.to, P.target(base(), d));
    assert.strictEqual(late.behind, P.target(base(), d - 1));
    assert.strictEqual(late.behindDays, 4);
    const spread = P.today(base({ mode: 'spread' }), d);
    assert.strictEqual(spread.behind, 0);
    assert.strictEqual(spread.to, Math.round(100 / P.countDays(base(), d, base().end)));
});

test('en avance, on a quand même une part ; Chabbat, rien ; à la fin, siyoum', () => {
    let plan = P.markDone(base(), base().start, 0, 30);
    const td = P.today(plan, day(2026, 12, 7));
    assert.strictEqual(td.from, 30);
    assert.ok(td.to > 30);
    const sat = P.today(plan, day(2026, 12, 12));
    assert.strictEqual(sat.study, false);
    assert.strictEqual(sat.to, sat.from);
    plan = P.markDone(plan, day(2026, 12, 7), 30, 100);
    assert.strictEqual(P.today(plan, day(2026, 12, 8)).finished, true);
    assert.strictEqual(P.progress(plan), 1);
});

test('la date de fin passée : tout ce qui reste est à étudier', () => {
    const td = P.today(P.markDone(base(), base().start, 0, 60), day(2027, 1, 10));
    assert.strictEqual(td.late, true);
    assert.deepStrictEqual([td.from, td.to], [60, 100]);
});

test('la fin d\'une durée en mois', () => {
    assert.strictEqual(P.endAfter(day(2026, 12, 9), 12, cal), day(2027, 12, 8));
    assert.strictEqual(P.endAfter(day(2026, 12, 9), 1, cal), day(2027, 1, 8));
    assert.strictEqual(P.endAfter(day(2027, 1, 31), 1, cal), day(2027, 2, 27));   // pas de 31 février : le 28, moins un jour
    assert.strictEqual(P.endAfter(day(2026, 12, 9), 60, cal), day(2031, 12, 8));
});

test('moins d\'une unité par jour : des jours sans rien, et le texte se termine à la date prévue', () => {
    ['catchup', 'spread'].forEach(mode => {
        let plan = base({ total: 10, mode: mode });
        let studied = 0;
        let empty = 0;
        for (let f = plan.start; f <= plan.end; f++) {
            const td = P.today(plan, f);
            if (!td.study) continue;
            if (td.to <= td.from) { empty++; continue; }
            plan = P.markDone(plan, f, td.from, td.to);
            studied = plan.read;
            assert.ok(td.to - td.from <= 1, mode + ' : une unité à la fois');
        }
        assert.strictEqual(studied, 10, mode);
        assert.ok(empty > 0, mode + ' : des jours sans part');
        assert.strictEqual(plan.log[plan.log.length - 1].d > plan.end - 7, true, mode + ' : le texte n\'est pas fini en avance');
    });
});

test('étudier la suite : la part du jour faite, on continue à partir de là où on s\'est arrêté', () => {
    let plan = base();
    const d1 = plan.start;
    const td = P.today(plan, d1);
    plan = P.markDone(plan, d1, td.from, td.to);
    const more = P.morePortion(plan);
    assert.deepStrictEqual([more.from, more.to], [4, 8]);
    plan = P.addMore(plan, d1, more.from, more.to);
    assert.strictEqual(plan.read, 8);
    assert.strictEqual(plan.log.length, 1);
    const again = P.today(plan, d1);
    assert.deepStrictEqual([again.from, again.to, again.done], [0, 8, true]);
    // On peut enchaîner, et retirer seulement la dernière suite.
    const m2 = P.morePortion(plan);
    plan = P.addMore(plan, d1, m2.from, m2.to);
    assert.strictEqual(plan.read, 12);
    plan = P.undoMore(plan, d1, 8);
    assert.strictEqual(plan.read, 8);
    assert.deepStrictEqual([P.today(plan, d1).from, P.today(plan, d1).to], [0, 8]);
    // Retirer toute la suite d'un jour sans part marquée avant : le jour redevient vierge.
    plan = P.undoMore(plan, d1, 0);
    assert.strictEqual(plan.read, 0);
    assert.strictEqual(plan.log.length, 0);
});

test('étudier la suite le jour même, puis le lendemain : on reprend à la position réelle, pas à la part prévue', () => {
    let plan = base();
    const d1 = plan.start, d2 = d1 + 1;
    const td = P.today(plan, d1);
    plan = P.markDone(plan, d1, td.from, td.to);
    plan = P.addMore(plan, d1, 4, 8);
    const next = P.today(plan, d2);
    assert.strictEqual(next.from, 8);
    assert.strictEqual(next.behind, 0);
    assert.ok(next.to > next.from);
    // Une suite sans part marquée avant (en avance) commence à ce qui est étudié.
    const fresh = P.addMore(base(), d1, 0, 4);
    assert.strictEqual(fresh.read, 4);
    assert.deepStrictEqual([fresh.log[0].from, fresh.log[0].to], [0, 4]);
});

test('rien à suivre quand tout est étudié', () => {
    const plan = P.markDone(base(), base().start, 0, 100);
    const m = P.morePortion(plan);
    assert.strictEqual(m.to, m.from);
});

test('l\'avance : unités et jours d\'étude à venir déjà couverts', () => {
    let plan = base();
    const d1 = plan.start;
    assert.strictEqual(P.today(plan, d1).aheadDays, 0);
    plan = P.markDone(plan, d1, 0, 4);
    assert.deepStrictEqual([P.today(plan, d1).ahead, P.today(plan, d1).aheadDays], [0, 0]);
    // Trois parts d'avance de plus : 12 unités étudiées le jour 1, soit 3 jours d'étude d'avance.
    plan = P.addMore(plan, d1, 4, 16);
    const td = P.today(plan, d1);
    assert.strictEqual(td.ahead, 12);
    assert.strictEqual(td.aheadDays, 3);
    // Le lendemain, sans rien marquer : l'avance se compte depuis la veille.
    const tomorrow = P.today(plan, d1 + 1);
    assert.strictEqual(tomorrow.ahead, 12);
    assert.strictEqual(tomorrow.aheadDays, 3);
    // Pas d'avance en retard, ni quand tout est fini.
    assert.strictEqual(P.today(base(), d1 + 5).aheadDays, 0);
    assert.strictEqual(P.today(P.markDone(base(), d1, 0, 100), d1).aheadDays, 0);
});

test('mode « répartir » : l\'avance allège les parts suivantes ; mode « rattraper » : la part reste la même', () => {
    const d1 = base().start;
    const ahead = p => P.addMore(P.markDone(p, d1, 0, 4), d1, 4, 24);   // 24 unités étudiées le jour 1 (6 parts)
    const catchup = P.today(ahead(base()), d1 + 1);
    assert.strictEqual(catchup.to - catchup.from, 4);
    const spread = P.today(ahead(base({ mode: 'spread' })), d1 + 1);
    assert.ok(spread.to - spread.from < 4 && spread.to > spread.from);
});

test('proposer une date de fin plus proche quand on est très en avance, la resserrer sans retard, et ne pas la reproposer', () => {
    let plan = base({ end: day(2027, 3, 31), total: 200 });
    const d1 = plan.start;
    // Une semaine de parts exactes : pas assez d'avance pour proposer quoi que ce soit.
    for (let d = d1; d < d1 + 7; d++) { const td = P.today(plan, d); plan = P.markDone(plan, d, td.from, td.to); }
    const today = d1 + 7;
    assert.strictEqual(P.suggestEnd(plan, today, undefined, 7), null);
    // Un jour à 40 unités de plus : très en avance.
    const td = P.today(plan, today);
    plan = P.markDone(plan, today, td.from, td.to);
    plan = P.addMore(plan, today, plan.read, plan.read + 40);
    const sug = P.suggestEnd(plan, today, undefined, 7);
    assert.ok(sug && sug > today && sug < plan.end - 6);
    const short = P.shortenEnd(plan, sug, today);
    assert.strictEqual(short.end, sug);
    assert.strictEqual(P.siyoum(short), sug);
    // Stable : une fois la date acceptée, on ne la repropose pas.
    assert.strictEqual(P.suggestEnd(short, today, undefined, 7), null);
    // Aucun retard ne naît du resserrement, et on finit au plus tard le jour proposé.
    let sim = short;
    for (let d = today + 1; d <= sug; d++) {
        const t = P.today(sim, d);
        assert.strictEqual(t.behind, 0);
        if (t.study && t.to > t.from) sim = P.markDone(sim, d, t.from, t.to);
    }
    assert.strictEqual(sim.read, 200);
    // On ne recule jamais la date de fin, ni avant aujourd'hui.
    assert.strictEqual(P.shortenEnd(plan, plan.end + 5, today).end, plan.end);
    assert.strictEqual(P.shortenEnd(plan, today - 1, today).end, plan.end);
    assert.strictEqual(P.projectedEnd(P.markDone(base(), d1, 0, 100), d1), null);
});

test('« non merci » : la suggestion de date de fin ne revient plus, et le choix est conservé', () => {
    let plan = base({ end: day(2027, 3, 31), total: 200 });
    const d1 = plan.start;
    for (let d = d1; d < d1 + 8; d++) { const td = P.today(plan, d); plan = P.markDone(plan, d, td.from, td.to); }
    const today = d1 + 7;
    plan = P.addMore(plan, today, plan.read, plan.read + 40);
    assert.ok(P.suggestEnd(plan, today, undefined, 7));
    plan = P.declineShorten(plan);
    assert.strictEqual(P.suggestEnd(plan, today, undefined, 7), null);
    assert.strictEqual(P.normalize(JSON.parse(JSON.stringify(plan))).noShorten, true);
    assert.strictEqual(P.markDone(plan, today + 1, plan.read, plan.read + 4).noShorten, true);
});

test('schedule : le programme est celui que `today` proposerait chaque jour, dans les deux modes, avec retard ou avance', () => {
    const off = d => d % 17 === 0;
    ['catchup', 'spread'].forEach(mode => [0, 13, 60].forEach(read => [40, 200].forEach(total => [false, true].forEach(marked => {
        let sim = base({ end: day(2027, 3, 31), total: total, mode: mode, read: Math.min(read, total - 5) });
        const from = sim.start + 20;
        if (marked) sim = P.markDone(sim, from, sim.read, sim.read + 2);
        const out = P.schedule(sim, from, off), expected = [];
        for (let d = marked ? from + 1 : from; d <= sim.end; d++) {
            const td = P.today(sim, d, off);
            if (td.to > td.from) { expected.push({ d: d, from: td.from, to: td.to }); sim = P.markDone(sim, d, td.from, td.to); }
        }
        assert.deepStrictEqual(out, expected);
        assert.strictEqual(out[out.length - 1].to, total);
    }))));
});

test('schedule : date de fin dépassée = tout ce qui reste aujourd\'hui ; plan achevé = rien', () => {
    const plan = base({ total: 50, read: 45 });
    assert.deepStrictEqual(P.schedule(plan, plan.end + 3), [{ d: plan.end + 3, from: 45, to: 50 }]);
    assert.deepStrictEqual(P.schedule(P.markDone(plan, plan.end, 45, 50), plan.end), []);
});

test('au rythme : la même part chaque jour d\'étude, et la date de fin suit le rythme', () => {
    const start = day(2026, 12, 6);
    const days = [true, true, true, true, true, true, false];
    const end = P.endForPace({ start: start, days: days }, 10, 3);
    assert.strictEqual(end, day(2026, 12, 9));   // 3 + 3 + 3 + 1 : quatre jours
    const plan = base({ total: 10, pace: 3, end: end });
    assert.deepStrictEqual(P.schedule(plan, start).map(x => x.to - x.from), [3, 3, 3, 1]);
    // Le Chabbat ne compte pas : une unité par jour, 7 unités, fin le dimanche suivant.
    assert.strictEqual(P.endForPace({ start: start, days: days }, 7, 1), day(2026, 12, 13));
    assert.strictEqual(P.suggestEnd(plan, start, null, 1), null);
});

test('un plan garde son unité « chapitre » ; au rythme, le retard se compte en jours', () => {
    const plan = base({ src: { kind: 'michna', id: '@chass', by: 'chapter' }, total: 525, pace: 1, end: day(2028, 12, 1) });
    assert.strictEqual(plan.src.by, 'chapter');
    const td = P.today(plan, plan.start + 3);
    assert.strictEqual(td.behindDays, 3);
    assert.strictEqual(td.to - td.from, 4);
});

test('toute la Michna : l\'index compte les michnayot de chaque chapitre', () => {
    const index = require('../data/michna/index.json');
    let chapters = 0, mishnayot = 0;
    index.sedarim.forEach(s => s.tractates.forEach(t => {
        assert.deepStrictEqual(t.counts, require('../data/michna/' + t.id + '.json').chapters.map(c => c.length), t.id);
        chapters += t.counts.length;
        mishnayot += t.counts.reduce((a, b) => a + b, 0);
    }));
    assert.deepStrictEqual([chapters, mishnayot], [525, 4192]);
});

test('commencer plus loin : ce qui précède est compté, le rythme ne porte que sur le reste', () => {
    const start = day(2026, 12, 6);
    const plan = base({ total: 100, skip: 60, pace: 10, end: day(2026, 12, 9) });
    assert.strictEqual(plan.read, 60);
    assert.strictEqual(P.progress(plan), 0.6);
    assert.deepStrictEqual(P.schedule(plan, start).map(x => [x.from, x.to]), [[60, 70], [70, 80], [80, 90], [90, 100]]);
    assert.strictEqual(P.today(plan, start).behindDays, 0);
    // Par durée : les 40 unités restantes sur les jours d'étude.
    const even = base({ total: 100, skip: 60, end: day(2026, 12, 9) });
    assert.deepStrictEqual(P.today(even, start).from, 60);
    assert.strictEqual(P.perDay(even).avg, 10);
});

test('traités cochés : gardés avec le plan', () => {
    const plan = base({ src: { kind: 'michna', id: '@chass', done: ['avot'], part: [1, 2] }, total: 4192, skip: 108 });
    assert.deepStrictEqual(plan.src.done, ['avot']);
    assert.deepStrictEqual(plan.src.part, [1, 2, 0]);
    assert.strictEqual(plan.read, 108);
});
