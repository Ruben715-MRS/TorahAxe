'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../js/sinaiGameCore.js');
const text = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), read = f => JSON.parse(text(f));
const EX = read('data/tanakh/exode.json'), DT = read('data/tanakh/deuteronome.json'), EN = read('data/en/tanakh/exode.json'), DTEN = read('data/en/tanakh/deuteronome.json');
const letters = s => s.replace(/<[^>]+>/g, '').replace(/[־]/g, ' ').replace(/[^א-ת ]/g, '').replace(/\s+/g, ' ').trim();
const plain = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
const steps = C.CHAPTERS.flatMap(c => c.steps), find = id => steps.find(s => s.id === id);

test('le récit suit l’ordre de la Torah, et chaque étape a tout ce qu’il lui faut', () => {
    assert.deepStrictEqual(C.CHAPTERS.map(c => c.id), ['road', 'camp', 'morning', 'words']);
    assert.deepStrictEqual(steps.map(s => s.id), ['mara', 'elim', 'manna', 'arrive', 'humble', 'bounds', 'altar', 'naasse', 'wake', 'storm', 'walk', 'lift', 'gift', 'far', 'ten', 'cloud', 'angels', 'today']);
    steps.forEach(s => ['view', 'sky', 'title', 'he', 'ref', 'text'].forEach(k => assert.ok(s[k], s.id + '.' + k)));
    steps.filter(s => s.type === 'ask').forEach(s => { assert.strictEqual(new Set(s.choices).size, 3, s.id); assert.ok(s.ask && s.hint, s.id); });
    const scene = text('js/sinaiGameScene.js'), screen = text('js/app/sinai-game.js');
    steps.forEach(s => { assert.match(scene, new RegExp('\\n {8}' + s.sky + ': \\{ sun'), s.sky); if (s.view !== 'walk') assert.match(screen, new RegExp('\\n {8}' + s.view + ': \\{ eye'), s.view); });      // « walk » : la caméra suit le marcheur
});

test('les versets cités sont ceux de l’application, en français et en anglais', () => {
    const quote = s => plain(s).replace(/^«\s*|\s*»$/g, '').replace(/\.$/, '');
    const [first, second] = C.GIFT.filter(g => g.kind === 'word');
    assert.strictEqual(letters(EX.chapters[19][1]).split(' ')[0], first.word);
    assert.ok(letters(EX.chapters[19][2]).startsWith(second.word));
    assert.ok(plain(EX.french[19][1]).replace(/^[^A-Z]*/, '').startsWith(quote(first.text)));
    assert.ok(plain(EX.french[19][2]).replace(/^[^A-Z]*/, '').startsWith(quote(second.text)));
    assert.match(plain(DT.french[3][11]), /rien qu’une voix/);
    assert.match(plain(DT.french[32][3]), /C’est pour nous qu’il dicta une doctrine à Moïse/);
    assert.ok(plain(read('ui/fr.json').sinaigame.verse).includes('C’est pour nous qu’il dicta une doctrine à Moïse'));
    const en = text('ui/en-jeux.js');
    ['I am the LORD thy God, who brought thee out of the land of Egypt', 'Thou shalt have no other gods before Me.'].forEach((v, k) => { assert.ok(plain(EN.chapters[19][k + 1]).startsWith(v), v); assert.ok(en.includes(v), v); });
    assert.match(plain(DTEN.chapters[3][11]), /only a voice/i);
    assert.match(plain(DTEN.chapters[32][3]), /Moses commanded us a law/);
});

test('les Dix Paroles : dans l’ordre d’Exode 20, cinq par Table, sans le Nom', () => {
    assert.strictEqual(C.TEN.length, 10);
    const all = letters(EX.chapters[19].slice(0, 14).join(' ')); let from = -1;
    C.TEN.forEach(t => { const at = all.indexOf(letters(t.he), from + 1); assert.ok(at > from, t.he); from = at; });
    const hebrew = letters(JSON.stringify([C.CHAPTERS, C.GIFT, C.TEN, C.TRIBES]).replace(/"/g, ' "'));
    assert.doesNotMatch(hebrew, /יהוה|אלהי|אדני/);
    for (let k = 0; k < 10; k++) for (let n = 0; n < 30; n++) { const cards = C.tenCards(k); assert.strictEqual(cards.length, 3); assert.strictEqual(new Set(cards).size, 3); assert.ok(cards.includes(k)); }
    const places = new Set(); for (let n = 0; n < 60; n++) places.add(C.tenCards(3).indexOf(3)); assert.strictEqual(places.size, 3);      // la bonne n'est pas toujours au même endroit
    const g = C.ten(); assert.strictEqual(C.tenPick(g, 4), false); for (let k = 0; k < 10; k++) assert.strictEqual(C.tenPick(g, k), true);
    assert.strictEqual(g.right, 9); assert.strictEqual(C.tenPick(g, 0), null);
});

test('douze pierres, une par tribu', () => {
    assert.strictEqual(C.TRIBES.length, 12); assert.strictEqual(find('altar').count, 12); assert.strictEqual(new Set(C.TRIBES.map(t => t.name)).size, 12);
    const short = x => letters(x).replace(/[וי]/g, ''), sons = short(EX.chapters[0].slice(1, 5).join(' ')); C.TRIBES.forEach(t => assert.ok(sons.includes(short(t.he)), t.name));      // avec ou sans vav et yod
    assert.match(letters(EX.chapters[23][3]), /ושתים עשרה מצבה לשנים עשר שבטי ישראל/);
});

test('la grande scène : les moments se suivent, avec le temps de lire', () => {
    C.GIFT.forEach((g, k) => { const end = k + 1 < C.GIFT.length ? C.GIFT[k + 1].at : C.GIFT_END; assert.ok(end - g.at >= 8, g.kind); assert.strictEqual(C.giftAt(g.at), k); assert.strictEqual(C.giftAt(end - 0.01), k); assert.ok(g.text && g.ref); });
    assert.deepStrictEqual(C.GIFT.map(g => g.kind), ['fire', 'hush', 'all', 'word', 'word', 'voices']);
});

test('le score : chaque chapitre peut être réussi entièrement', () => {
    assert.deepStrictEqual(C.CHAPTERS.map((c, k) => C.total(k)), [3, 2, 1, 11]);
    C.CHAPTERS.forEach((c, k) => {
        const g = C.create(k); do { const s = C.step(g); if (s.type === 'ask') assert.strictEqual(C.answer(g, 0), true); else C.finish(g, C.worth(s)); } while (C.next(g) !== 'done');
        assert.strictEqual(C.score(g), C.total(k), c.id);
    });
    const g = C.create(0); assert.strictEqual(C.answer(g, 2), false); assert.strictEqual(C.answer(g, 0), true); assert.strictEqual(C.score(g), 0);
});

test('le veau d’or n’est pas dans ce jeu', () => {
    assert.doesNotMatch(plain(JSON.stringify([C.CHAPTERS, C.GIFT, C.TEN])), /(^|[^a-z])veau/i);
});
