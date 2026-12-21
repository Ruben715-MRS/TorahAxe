// Tsédaka et maasser (js/tsedakaCore.js, js/app/tsedaka.js) : la lecture des montants, le calcul, le carnet, les textes cités et le branchement.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/tsedakaCore.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const all = T.QUESTIONS.flatMap(g => g.items);

test('lecture des montants : écritures française et anglaise, centimes entiers', () => {
    [['', 0], ['abc', 0], ['-50', 0], ['0', 0], ['2000', 200000], ['1 234,56', 123456], ['1\u202f234,56 €', 123456], ['1.234,56', 123456], ['1,234.56', 123456],
        ['1.234', 123400], ['1.234.567', 123456700], ['12,5', 1250], ['0,29', 29], ['0.125', 13], [',5', 50], ['1,999', 199900]].forEach(([s, c]) => assert.equal(T.parseAmount(s), c, s));
    [0, 29, 1250, 200000].forEach(c => assert.equal(T.parseAmount(T.inputValue(c)), c));
});

test('calcul : revenus moins frais, arrondi à l\'unité supérieure, jamais négatif', () => {
    const r = T.compute({ in: { salaire: 200000, famille: 15000 }, out: { transport: 7500, courant: 90000 }, rate: 10 });
    assert.deepEqual([r.income, r.costs, r.base, r.due], [215000, 7500, 207500, 20800]);
    assert.equal(T.compute({ in: { salaire: 11000 }, rate: 10 }).due, 1100, '10 % de 110 = 11, pas 12');
    assert.equal(T.compute({ in: { salaire: 11000 }, rate: 20 }).due, 2200);
    assert.equal(T.compute({ in: { salaire: 1000 }, out: { pro: 5000 } }).due, 0);
    assert.equal(T.compute(undefined).due, 0);
});

test('les dépenses du foyer ne comptent que si le budget est serré', () => {
    const m = { in: { salaire: 200000 }, out: { courant: 150000 } };
    assert.equal(T.compute(m).base, 200000);
    assert.equal(T.compute(Object.assign({ tight: true }, m)).base, 50000);
});

test('le carnet : mois, reprise des montants, dons et solde', () => {
    assert.equal(T.shiftMonth('2026-12', 1), '2027-01');
    assert.equal(T.shiftMonth('2026-01', -1), '2025-12');
    assert.equal(T.monthLabel('2026-12'), 'Décembre 2026');
    const book = T.normalize({ rate: 20, months: {
        '2026-10': { in: { salaire: 100000 }, rate: 10, gifts: [{ id: 'a', day: '2026-10-03', amount: 15000, to: 'x' }] },
        '2026-11': { in: { salaire: 100000 }, rate: 10 },
        'n\'importe': {}, '2026-13': {}
    } });
    assert.deepEqual(Object.keys(book.months), ['2026-10', '2026-11']);
    assert.equal(T.monthOf(book, '2026-12').rate, 20);
    assert.equal(T.previousFilled(book, '2026-11'), '2026-10');
    assert.equal(T.previousFilled(book, '2026-10'), null);
    const copy = T.copyFrom(book, '2026-10', '2026-12');
    assert.deepEqual([copy.in.salaire, copy.gifts.length], [100000, 0]);
    copy.in.salaire = 1;
    assert.equal(book.months['2026-10'].in.salaire, 100000, 'la reprise est une copie');
    const s = T.summary(book);
    assert.deepEqual(s.months.map(m => [m.key, m.left]), [['2026-11', 10000], ['2026-10', -5000]]);
    assert.equal(s.left, 5000);
});

test('un carnet abîmé ne casse rien', () => {
    [null, 3, 'x', [], { months: 4 }, { months: { '2026-12': null } }, { currency: 'ZZZ' }].forEach(x => assert.equal(T.normalize(x).currency, 'EUR'));
    const m = T.normalizeMonth({ in: { salaire: -5, inconnu: 9, famille: 1.5 }, gifts: [null, { amount: -1 }, { amount: 100, to: 'y' }] });
    assert.deepEqual(m.in, {});
    assert.equal(m.gifts.length, 1);
});

test('les textes : questions complètes, typographie, huit degrés, marqués pour le développeur', () => {
    assert.ok(all.length >= 25);
    all.forEach(x => { assert.ok(x.q && x.a.length && x.a.every(a => a.length > 20), x.q); assert.equal(x.review, true); });
    T.CARDS.forEach(c => { assert.ok(c.src && c.items.length, c.id); assert.equal(c.review, true); });
    assert.equal(T.DEGREES.length, 8);
    assert.doesNotMatch(JSON.stringify([T.QUESTIONS, T.CARDS, T.INTRO, T.INCOME, T.COSTS, T.HOME]), /[A-Za-zÀ-ÿ\d»] [:;?!»%]/);
});

test('les textes à ouvrir existent dans l\'application', () => {
    const choulhan = fs.readdirSync(path.join(root, 'data/choulhan')).filter(f => /^yoreh-deah/.test(f)).map(f => JSON.parse(read('data/choulhan/' + f)));
    const malachie = Number(read('js/nakhRefs.js').match(/id: 'malachie', file: 'douze'.*first: (\d+)/)[1]);
    T.TEXTS.forEach(x => {
        if (x.choulhan) {
            const part = choulhan.find(p => x.choulhan[0] >= p.from && x.choulhan[0] < p.from + p.simanim.length);
            assert.ok(part.simanim[x.choulhan[0] - part.from][x.choulhan[1] - 1], x.ref);
        }
        if (x.rambam) assert.ok(JSON.parse(read('data/sefarim/index.json')).books.find(b => b.id === 'rambam').parts[x.rambam[0]].he.includes('מתנות עניים'), x.ref);
        if (x.tanakh) assert.ok(x.tanakh[0] === 'deuteronome' || (x.tanakh[0] === 'douze' && x.tanakh[1] === malachie + 3), x.ref);
        if (x.talmud) assert.ok(fs.existsSync(path.join(root, 'data/talmud', x.talmud[0] + '.json')), x.ref);
    });
});

test('le branchement : la carte remplace le Kotel, qui reste accessible ailleurs', () => {
    const html = read('index.html'), tools = read('js/app/tools.js'), home = read('js/app/home.js');
    assert.match(html, /id="screen-tool-tsedaka"/);
    assert.ok(html.indexOf('js/tsedakaCore.js') > 0 && html.indexOf('js/app/tsedaka.js') > html.indexOf('js/tsedakaCore.js'));
    assert.match(tools, /tsedaka: 'screen-tool-tsedaka'/);
    assert.match(tools, /tsedaka: \(\) => toolTsedakaInit\(\)/);
    const laws = home.match(/id: 'halakha', title: 'Lois et pratique', as: 'mini', ids: \[([^\]]*)\]/)[1];
    assert.match(laws, /'tsedaka'/);
    assert.doesNotMatch(laws, /'kotel'/);
    assert.match(home, /hButton\('home-hero-compass', homeTool\('kotel'\)\)/);
    assert.match(home, /^ {4}kotel: \{ he:/m, 'la recherche trouve toujours le Kotel');
    assert.match(read('js/app/shortcuts.js'), /id === 'kotel'/);
    assert.doesNotMatch(read('js/app/tsedaka.js') + read('js/tsedakaCore.js'), /innerHTML/);
});
