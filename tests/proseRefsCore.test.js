// Les références au Choul'han Aroukh, à la Michna Beroura et au Talmud dans un texte (js/proseRefsCore.js), et leur branchement dans les liens automatiques.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../js/proseRefsCore.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// [texte du lien, destination]
const refs = s => P.find(s).map(r => [s.slice(r.start, r.end), r.type === 'talmud' ? r.id + ' ' + r.label : r.part + ' ' + r.siman + (r.seif ? ':' + r.seif : '') + (r.mb ? ' mb' + (r.katan || '') : '')]);

test('le Choul\'han Aroukh : les quatre parties, les écritures de l\'application', () => {
    assert.deepEqual(refs("Choulhan Aroukh, Yoré Dé'a 249:1\u202f; Tossafot sur Taanit 9a"), [["Choulhan Aroukh, Yoré Dé'a 249:1", 'yoreh-deah 249:1'], ['Taanit 9a', 'taanit 9a']]);
    assert.deepEqual(refs('Choulhan Aroukh et Rema, Ora’h ’Haïm 681:2'), [['Choulhan Aroukh et Rema, Ora’h ’Haïm 681:2', 'orah-haim 681:2']]);
    assert.deepEqual(refs('(Rema, Yoré Dé’a 376:4)'), [['Rema, Yoré Dé’a 376:4', 'yoreh-deah 376:4']]);
    assert.deepEqual(refs("Choul'han Aroukh, Even Haézer 62").map(x => x[1]), ['even-haezer 62']);
    assert.deepEqual(refs('Choulhan Aroukh, ’Hochen Michpat 231:1').map(x => x[1]), ['hochen-michpat 231:1']);
    assert.deepEqual(refs('de Rabbi Yossef Karo (Yoré Déa, chapitre 335)').map(x => x[1]), ['yoreh-deah 335']);
});

test('les suites et les intervalles', () => {
    assert.deepEqual(refs("Choulhan Aroukh, Yoré Dé'a 249:3, 249:5, 249:13 et 248:8 ; Bava Batra 9b").map(x => x[1]), ['yoreh-deah 249:3', 'yoreh-deah 249:5', 'yoreh-deah 249:13', 'yoreh-deah 248:8', 'bava-batra 9b']);
    assert.deepEqual(refs('Ora’h ’Haïm 443, 448, 451 et 453').map(x => x[1]), ['orah-haim 443', 'orah-haim 448', 'orah-haim 451', 'orah-haim 453']);
    assert.deepEqual(refs("Yoré Dé'a 285 à 291"), [["Yoré Dé'a 285 à 291", 'yoreh-deah 285']]);
    assert.deepEqual(refs("Yoré Dé'a 249:6-13"), [["Yoré Dé'a 249:6-13", 'yoreh-deah 249:6']]);
    assert.deepEqual(refs("Ora'h 'Haïm 551:17 ; Rema 493:2").map(x => x[1]), ['orah-haim 551:17', 'orah-haim 493:2']);
    assert.deepEqual(refs('(Yoré Déa 265, 7), le père'), [['Yoré Déa 265, 7', 'yoreh-deah 265:7']]);
    assert.deepEqual(refs("Ora'h 'Haïm 187, 200 fois").map(x => x[1]), ['orah-haim 187']);
});

test('la Michna Beroura ouvre l\'Ora\'h \'Haïm, au se\'if katan', () => {
    assert.deepEqual(refs('Michna Beroura 694:3 ; Maguen Avraham 694:1'), [['Michna Beroura 694:3', 'orah-haim 694 mb3']]);
    assert.deepEqual(refs('Michna Beroura 551').map(x => x[1]), ['orah-haim 551 mb']);
});

test('ce qui n\'est pas dans l\'application reste du texte', () => {
    ["Yabia Omer III, Yoré Dé'a 17", 'Tour, Ora’h ’Haïm 24', "Iguerot Moché, Yoré Dé'a II, 112", 'Kitsour Choulhan Aroukh 34:2', "Yoré Dé'a 999", 'Zohar III 99a', 'Talmud de Jérusalem, Péa 8a',
        'Émor 101a', 'Avot 3a', 'le 3 août', 'Rema 493:2'].forEach(s => assert.deepEqual(refs(s), [], s));
});

test('les traités, sous leurs diverses orthographes', () => {
    [['Ketoubot 50a', 'ketubot 50a'], ['Kétoubot 67b', 'ketubot 67b'], ['Guittin 7b', 'gittin 7b'], ['Soucca 45a', 'sukkah 45a'], ['Bava Metsia 71a', 'bava-metzia 71a'], ['Mena’hot 43b', 'menachot 43b'],
        ['Dans Pessahim 5a', 'pesachim 5a'], ['’Houlin 7b', 'chullin 7b'], ['Baba Batra 14b', 'bava-batra 14b']].forEach(([s, d]) => assert.deepEqual(refs(s).map(x => x[1]), [d], s));
    assert.deepEqual(refs('Yoma 73b-74a et 75a'), [['Yoma 73b-74a', 'yoma 73b'], ['75a', 'yoma 75a']]);
});

test('le dernier siman de chaque partie est celui des données', () => {
    const index = JSON.parse(read('data/choulhan/index.json'));
    P.PARTS.forEach(p => assert.equal(index.parts.find(x => x.id === p.id).seifim.length, p.last, p.id));
});

test('dans la Tsédaka, tout le Choul\'han Aroukh cité mène à un se\'if qui existe', () => {
    const T = require('../js/tsedakaCore.js'), index = JSON.parse(read('data/choulhan/index.json'));
    const src = T.QUESTIONS.flatMap(g => g.items).concat(T.CARDS).map(x => x.src).join(' | ');
    const found = P.find(src).filter(r => r.type === 'choulhan');
    assert.ok(found.length >= 25, String(found.length));
    found.filter(r => r.seif).forEach(r => assert.ok(index.parts.find(x => x.id === r.part).seifim[r.siman - 1] >= r.seif, src.slice(r.start, r.end)));
});

test('les livres des Prophètes et des Écrits : mêmes fichiers et mêmes rangs que js/nakhRefs.js', () => {
    const C = require('../js/commandmentsCore.js');
    const books = [...read('js/nakhRefs.js').matchAll(/file: '([^']+)'.*?fr: '([^']+)'.*?first: (\d+)/g)].filter(m => m[2] !== 'Cantique des cantiques');
    assert.ok(books.length >= 30);
    books.forEach(m => { const r = C.parseSources(m[2] + ' 1:1')[0]; assert.deepEqual([r.type, r.book, r.chapter], ['verse', m[1], Number(m[3]) + 1], m[2]); });
});

test('un lien ouvre son siman, même si un autre a été lu avant', () => {
    assert.match(read('js/app/choulhan.js'), /!chlState\.pending && Number\.isInteger\(p\.siman\)/);
});

test('le branchement', () => {
    const html = read('index.html');
    assert.ok(html.indexOf('js/proseRefsCore.js') > html.indexOf('js/commandmentsCore.js') && html.indexOf('js/proseRefsCore.js') < html.indexOf('js/app/commandments.js'));
    assert.match(read('js/app/commandments.js'), /ProseRefsCore\.find\(text\)/);
});
