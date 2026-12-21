// Les pages du Talmud dans un texte (js/dafRefsCore.js), les livres du Tanakh reconnus, et les sources de la Tsédaka.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../js/dafRefsCore.js');
const C = require('../js/commandmentsCore.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const refs = s => D.find(s).map(r => [s.slice(r.start, r.end), r.id + ' ' + r.label]);

test('les traités, sous leurs diverses orthographes', () => {
    [['Ketoubot 50a', 'ketubot 50a'], ['Kétoubot 67b', 'ketubot 67b'], ['Guittin 7b', 'gittin 7b'], ['Soucca 45a', 'sukkah 45a'], ['Bava Metsia 71a', 'bava-metzia 71a'], ['Mena’hot 43b', 'menachot 43b'],
        ['Dans Pessahim 5a', 'pesachim 5a'], ['’Houlin 7b', 'chullin 7b'], ['Baba Batra 14b', 'bava-batra 14b'], ['Tossafot sur Taanit 9a', 'taanit 9a']].forEach(([s, d]) => assert.deepEqual(refs(s).map(x => x[1]), [d], s));
    assert.deepEqual(refs('Yoma 73b-74a et 75a'), [['Yoma 73b-74a', 'yoma 73b'], ['75a', 'yoma 75a']]);
});

test('ce qui n\'est pas une page du Talmud de Babylone reste du texte', () => {
    ['Zohar III 99a', 'Talmud de Jérusalem, Péa 8a', 'Yerouchalmi Taanit 68a', 'Émor 101a', 'Avot 3a', 'le 3 août', 'la page 12b'].forEach(s => assert.deepEqual(refs(s), [], s));
});

test('toutes les pages citées par l\'application existent', () => {
    const T = require('../js/talmudCore.js'), index = JSON.parse(read('data/talmud/index.json'));
    const files = ['js', 'js/app'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => /\.js$/.test(f)).map(f => d + '/' + f)).concat('ui/fr.json');
    const bad = [];
    let n = 0;
    files.forEach(f => read(f).split('\n').forEach(l => D.find(l).forEach(r => { n++; const tr = T.find(index, r.id); if (!tr || T.pageOf(tr, r.label) < 0) bad.push(f + ' : ' + l.slice(r.start, r.end)); })));
    assert.ok(n > 1000, String(n));
    assert.deepEqual(bad, []);
});

test('les livres des Prophètes et des Écrits : mêmes fichiers et mêmes rangs que js/nakhRefs.js', () => {
    const books = [...read('js/nakhRefs.js').matchAll(/file: '([^']+)'.*?fr: '([^']+)'.*?first: (\d+)/g)].filter(m => m[2] !== 'Cantique des cantiques');
    assert.ok(books.length >= 30);
    books.forEach(m => { const r = C.parseSources(m[2] + ' 1:1')[0]; assert.deepEqual([r.type, r.book, r.chapter], ['verse', m[1], Number(m[3]) + 1], m[2]); });
});

test('la Tsédaka : le Choul\'han Aroukh cité mène à des se\'ifim qui existent', () => {
    const T = require('../js/tsedakaCore.js'), index = JSON.parse(read('data/choulhan/index.json'));
    const src = T.QUESTIONS.flatMap(g => g.items).concat(T.CARDS).map(x => x.src).join(' | ');
    const found = C.parseChoulhan(src).filter(r => r.type === 'choulhan');
    assert.ok(found.length >= 25, String(found.length));
    found.filter(r => r.seif).forEach(r => assert.ok(index.parts.find(x => x.id === r.part).seifim[r.siman - 1] >= r.seif, r.text));
});

test('le branchement', () => {
    const html = read('index.html');
    assert.ok(html.indexOf('js/dafRefsCore.js') > html.indexOf('js/commandmentsCore.js') && html.indexOf('js/dafRefsCore.js') < html.indexOf('js/app/commandments.js'));
    assert.match(read('js/app/commandments.js'), /DafRefsCore\.find\(text\)/);
});
