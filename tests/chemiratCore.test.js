const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/chemiratCore.js');
const H = require('../js/hebrewCalendarCore.js');

const dir = path.join(__dirname, '..', 'data', 'chemirat');
const read = rel => JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8'));
const plan = read('plan.json');
const cal = {
    yearOf: f => H.hebrewFromFixed(f).year,
    startOf: (d, y) => { const g = H.hebrewToGregorian(y, d.mois, d.jour); return g ? g.fixed : NaN; }
};
const heb = (y, m, d) => H.hebrewToGregorian(y, m, d).fixed;
const at = f => C.positions(f, plan, cal);

test('le plan est valide : jours 1…N sans trou, chaque seif de chaque règle couvert une fois', () => {
    assert.deepStrictEqual(C.problems(plan), []);
    assert.strictEqual(plan.length, plan.jours.length);
    assert.ok(plan.length < 177, 'sous 177 jours, les deux cycles ne se chevauchent jamais');
});

test('le plan colle aux fichiers hébreux : mêmes règles, mêmes nombres de seifim, textes non vides', () => {
    const ids = Object.keys(plan.klalim);
    assert.strictEqual(ids.length, 19);   // 10 règles sur le lachon hara, 9 sur la rekhilouth
    ids.forEach(id => {
        const he = read('he/' + id + '.json');
        assert.strictEqual(he.seifim.length, plan.klalim[id].seifim, id);
        he.seifim.forEach((s, i) => assert.ok(s.length && s.every(p => p.trim()), id + ' § ' + (i + 1)));
    });
});

test('aucun renvoi aux notes (« (א) ») ne reste dans le texte hébreu', () => {
    Object.keys(plan.klalim).forEach(id => {
        const text = JSON.stringify(read('he/' + id + '.json'));
        assert.ok(!/\((?:[א-ט]|[י-נ][א-ט]?|טו|טז)\)/.test(text), id);
    });
});

test('chaque jour « traduit » a sa traduction pour tous ses seifim, son titre et son « à retenir »', () => {
    const traduits = plan.jours.filter(j => j.traduit);
    assert.ok(traduits.length >= 144);   // règles 1 à 10 + 2e partie, règles 1 à 9 (tout le plan)
    traduits.forEach(j => {
        const fr = read('fr/' + j.klal + '.json');
        const he = read('he/' + j.klal + '.json');
        assert.strictEqual(fr.seifim.length, he.seifim.length, j.klal);
        for (let i = j.seifim[0]; i <= j.seifim[1]; i++) {
            const paras = [].concat(fr.seifim[i - 1]);
            assert.ok(paras.length && paras.every(p => typeof p === 'string' && p.trim()), 'jour ' + j.n + ' § ' + i);
            assert.strictEqual(paras.length, he.seifim[i - 1].length, 'jour ' + j.n + ' § ' + i + ' : un paragraphe français par paragraphe hébreu');
        }
        const meta = fr.jours[String(j.seifim[0])];
        assert.ok(meta && meta.titre === j.titre && meta.retenir && meta.retenir.trim(), 'jour ' + j.n);
    });
});

test('la traduction ne laisse pas de lettres hébraïques ni de note de relecture dans le texte affiché', () => {
    plan.jours.filter(j => j.traduit).forEach(j => {
        const fr = read('fr/' + j.klal + '.json');
        const shown = JSON.stringify([fr.intro, fr.seifim, fr.jours]);
        assert.ok(!/[א-ת]/.test(shown), j.klal + ' : lettres hébraïques');
    });
});

test('le jour 1 du cycle 1 est le 1er Tishri ; la veille, il n\'est plus actif', () => {
    const f = heb(5787, 'Tishri', 1);
    assert.deepStrictEqual(at(f).filter(p => p.cycle === 1).map(p => p.day), [1]);
    assert.strictEqual(at(f - 1).filter(p => p.cycle === 1).length, 0);
});

test('le jour 1 du cycle 2 est le 1er Nissan', () => {
    assert.deepStrictEqual(at(heb(5787, 'Nisan', 1)).filter(p => p.cycle === 2).map(p => p.day), [1]);
});

test('le dernier jour est le dernier du plan, puis le cycle s\'arrête', () => {
    const start = heb(5787, 'Tishri', 1);
    const last = at(start + plan.length - 1).find(p => p.cycle === 1);
    assert.strictEqual(last.day, plan.length);
    assert.strictEqual(last.daysLeft, 0);
    assert.strictEqual(at(start + plan.length).filter(p => p.cycle === 1).length, 0);
});

test('aujourd\'hui (8 décembre 2026 = 28 Kislev 5787) est dans le cycle 1 ; le cycle 2 n\'a pas commencé', () => {
    const f = heb(5787, 'Kislev', 28);
    assert.deepStrictEqual(at(f).map(p => p.cycle), [1]);
    assert.strictEqual(at(f)[0].day, f - heb(5787, 'Tishri', 1) + 1);
});

test('un cycle de Nissan reste dans l\'année hébraïque suivante s\'il est assez long (chevauchement géré)', () => {
    const long = Object.assign({}, plan, { length: 221 });
    const f = heb(5787, 'Nisan', 1) + 215;
    assert.strictEqual(cal.yearOf(f), 5788);
    const list = C.positions(f, long, cal);
    assert.strictEqual(list.find(p => p.cycle === 2).day, 216);
    assert.deepStrictEqual(list.map(p => p.cycle), [1, 2].sort((a, b) => list.find(p => p.cycle === b).start - list.find(p => p.cycle === a).start));
    assert.strictEqual(C.pick(list, 1).cycle, 1);
    assert.strictEqual(C.pick([], 1), null);
});

test('dayOf et seifimOf', () => {
    const d = C.dayOf(plan, 2);
    assert.deepStrictEqual(d.seifim, [4, 5]);
    assert.strictEqual(C.dayOf(plan, plan.length + 1), null);
    const he = read('he/lh1.json');
    assert.deepStrictEqual(C.seifimOf(d, he.seifim).map(s => s.n), [4, 5]);
});

test('problems : trou, doublon, seif manquant, règle inconnue, traduit sans titre', () => {
    const bad = JSON.parse(JSON.stringify(plan));
    bad.jours[1].seifim = [5, 5];   // le seif 4 manque
    bad.jours[2].klal = 'zz9';
    bad.jours[3].traduit = true; delete bad.jours[3].titre;
    bad.jours[10].n = 99;
    const out = C.problems(bad).join('|');
    assert.match(out, /jour 2 : seif manquant/);
    assert.match(out, /jour 3 : règle inconnue/);
    assert.match(out, /jour 4 : traduit sans titre/);
    assert.match(out, /jour 11 : numéro incorrect/);
    assert.deepStrictEqual(C.positions('x', plan, cal), []);
    assert.deepStrictEqual(C.positions(heb(5787, 'Tishri', 1), null, cal), []);
});

test('chunk : un paragraphe court reste d\'un seul tenant, un long est coupé en phrases sans perdre un mot', () => {
    assert.deepStrictEqual(C.chunk('Une phrase courte.'), ['Une phrase courte.']);
    assert.deepStrictEqual(C.chunk(''), []);
    const long = 'Il est interdit de raconter sur son prochain une chose qui l\'humilierait, même si c\'est vrai. '.repeat(12).trim();
    const parts = C.chunk(long);
    assert.ok(parts.length > 1 && parts.every(p => p.length < 700), 'plusieurs paragraphes de longueur raisonnable');
    assert.strictEqual(parts.join(' '), long);
});

test('chunk : jamais au milieu d\'une parenthèse ou d\'une citation courte, ni après « D. »', () => {
    const t = 'Il a dit : « Je le sais. Tu le sais aussi. » Et il a continué à parler pendant longtemps de cette affaire sans fin, ' +
        'qui touche à la loi (voir plus haut : seif 2. Et là-bas aussi). Que D. nous garde de tout cela. ' +
        'Une autre phrase assez longue pour atteindre la cible de découpage et la dépasser largement, avec des mots, encore des mots, toujours des mots. ' +
        'Et enfin une dernière phrase qui termine ce long paragraphe de test avec assez de texte pour qu\'on le coupe en deux.';
    const parts = C.chunk(t, 150, 40);
    assert.ok(parts.length >= 2);
    assert.strictEqual(parts.join(' '), t);
    parts.forEach(p => {
        assert.strictEqual((p.match(/\(/g) || []).length, (p.match(/\)/g) || []).length, 'parenthèses équilibrées : ' + p);
        assert.strictEqual((p.match(/«/g) || []).length, (p.match(/»/g) || []).length, 'guillemets équilibrés : ' + p);
        assert.ok(!/ D\.$/.test(p) && !/^ne plaise/.test(p), 'pas de coupure après « D. »');
    });
});

test('chunk : sur tout le texte traduit, rien ne se perd et rien ne reste en mur de texte', () => {
    let longest = 0;
    fs.readdirSync(path.join(dir, 'fr')).forEach(f => {
        read('fr/' + f).seifim.forEach(s => [].concat(s).forEach(par => {
            const parts = C.chunk(par);
            assert.strictEqual(parts.join(' '), par.replace(/\s+/g, ' ').trim(), f);
            parts.forEach(p => { longest = Math.max(longest, p.length); });
        }));
    });
    assert.ok(longest < 1500, 'le plus long paragraphe de lecture fait ' + longest + ' caractères');
});

test('upcoming : hors cycle, le prochain départ (1er Nissan, puis 1er Tishri)', () => {
    const f = heb(5787, 'Adar', 10);
    assert.deepStrictEqual(at(f), [], 'hors cycle');
    const n = C.upcoming(f, plan, cal);
    assert.strictEqual(n.cycle, 2);
    assert.strictEqual(n.start, heb(5787, 'Nisan', 1));
    const m = C.upcoming(heb(5787, 'Elul', 5), plan, cal);
    assert.strictEqual(m.cycle, 1);
    assert.strictEqual(m.start, heb(5788, 'Tishri', 1));
    assert.strictEqual(C.upcoming(NaN, plan, cal), null);
});

test('la version anglaise suit la française : mêmes règles, seifim, paragraphes et jours', () => {
    const en = id => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'en', 'chemirat', id + '.json'), 'utf8'));
    const shape = seifim => seifim.map(s => [].concat(s).length);
    Object.keys(plan.klalim).forEach(id => {
        const fr = read('fr/' + id + '.json');
        const tr = en(id);
        assert.ok(tr.intro && tr.intro.trim(), id);
        assert.deepStrictEqual(shape(tr.seifim), shape(fr.seifim), id);
        tr.seifim.forEach((s, i) => assert.ok([].concat(s).every(p => p.trim()), id + ' § ' + (i + 1)));
        assert.deepStrictEqual(Object.keys(tr.jours), Object.keys(fr.jours), id);
        Object.values(tr.jours).forEach(j => assert.ok(j.titre.trim() && j.retenir.trim(), id));
        assert.ok(!/[א-ת]/.test(JSON.stringify(tr)) && !('relire' in tr), id);
    });
});
