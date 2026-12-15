// « Torah et métier » (js/metiersData.js, js/metiersCore.js) : les fiches sont complètes, leurs sources cliquables mènent au bon passage, leurs liens existent, la recherche est tolérante.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/metiersCore.js');
const G = require('../js/genealogyCore.js');
const TR = require('../js/transmissionCore.js');
const TC = require('../js/talmudCore.js');

const root = path.join(__dirname, '..');
const noVowels = (s) => String(s).replace(/<[^>]+>/g, '').replace(/[֑-ׇ]/g, '');
const readJson = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), 'utf8'));

test('les fiches sont complètes, sans identifiant en double, avec des liens qui existent', () => {
    assert.deepStrictEqual(M.problems({ gen: id => !!G.byId(id), tr: id => !!TR.byId(id) }), []);
});

test('le contenu : au moins 47 fiches, des femmes, chaque époque et chaque famille de métiers, les quatre types de source', () => {
    assert.ok(M.FICHES.length >= 62);
    assert.ok(M.FICHES.filter(f => f.f).length >= 15, 'des femmes');
    M.ERAS.forEach(e => assert.ok(M.FICHES.some(f => f.era === e.id), e.id));
    M.CATEGORIES.forEach(c => assert.ok(M.FICHES.some(f => f.cat === c.id), c.id));
    M.TYPES.forEach(t => assert.ok(M.FICHES.some(f => f.type === t.id), t.id));
});

test('ce qui est tradition le dit : Rachi viticulteur est une tradition, pas un verset ni un fait établi', () => {
    const rachi = M.get('rachi');
    assert.strictEqual(rachi.type, 'tradition');
    assert.match(rachi.job, /selon la tradition/);
    assert.match(rachi.story, /La tradition juive/);
});

// Un mot du passage (en hébreu, sans voyelles) qui doit se trouver dans le chapitre ou l'amoud vers lequel la source mène.
const MOTS_TANAKH = {
    yaakov: 'חרב', yossef: 'פרעה', moche: 'מדין', betsalel: 'בצלאל', david: 'צאן', elicha: 'צמדי', amos: 'שקמים', nehemie: 'משקה', ezra: 'מהיר',
    rahel: 'רעה', 'chifra-pouah': 'המילדת', devora: 'תמר', rout: 'ללקט', 'echet-hayil': 'צמר', daniel: 'מדינת', baroukh: 'ברוך',
    avraham: 'מקנה', yitzhak: 'ויזרע', noe: 'תבת', guidon: 'חטים', chlomo: 'ויבן', mordekhai: 'בשער', rivka: 'כדה', yokheved: 'שכרך', 'femmes-michkan': 'טוו', esther: 'מלכה'
};
const MOTS_TALMUD = {
    hillel: 'טרפעיק', akiva: 'כלבא שבוע', yehoshoua: 'פחמי', meir: 'לבלר', 'abba-oumna': 'אבא אומנא', chmouel: 'נהרדעא', 'rav-papa': 'שכרא', chammai: 'הבנין', 'chimon-pakouli': 'הפקולי', onkelos: 'אונקלוס', 'elazar-azarya': 'תריסר', 'rav-houna': 'דרי מרא'
};

test('les sources du Tanakh mènent au bon chapitre', () => {
    const withLink = M.FICHES.filter(f => f.open && f.open.k === 'tanakh');
    assert.ok(withLink.length >= 26);
    withLink.forEach(f => {
        const book = readJson('data', 'tanakh', f.open.file + '.json');
        const chapter = book.chapters[f.open.fc];
        assert.ok(chapter, f.id + ' : chapitre absent de ' + f.open.file);
        assert.ok(MOTS_TANAKH[f.id], f.id + ' : mot de contrôle');
        assert.ok(noVowels(JSON.stringify(chapter)).includes(MOTS_TANAKH[f.id]), f.id + ' : « ' + MOTS_TANAKH[f.id] + ' » absent du chapitre');
    });
});

test('les sources du Talmud mènent au bon amoud', () => {
    const index = readJson('data', 'talmud', 'index.json');
    const withLink = M.FICHES.filter(f => f.open && f.open.k === 'talmud');
    assert.strictEqual(withLink.length, Object.keys(MOTS_TALMUD).length);
    withLink.forEach(f => {
        const tr = TC.find(index, f.open.id);
        assert.ok(tr, f.id + ' : traité inconnu');
        const page = TC.pageOf(tr, f.open.label);
        assert.ok(page >= 0, f.id + ' : amoud inconnu');
        const text = noVowels(JSON.stringify(readJson('data', 'talmud', f.open.id + '.json').pages[page]));
        assert.ok(text.includes(MOTS_TALMUD[f.id]), f.id + ' : « ' + MOTS_TALMUD[f.id] + ' » absent de ' + f.open.id + ' ' + f.open.label);
    });
});

test('recherche : sans accents ni majuscules, par nom, par métier ou en hébreu', () => {
    assert.strictEqual(M.search('').length, M.FICHES.length);
    assert.strictEqual(M.search('RACHI')[0].id, 'rachi');
    assert.ok(M.search('Jacob').some(f => f.id === 'yaakov'), 'nom français entre parenthèses');
    assert.ok(M.search('berger').length >= 4);
    assert.ok(M.search('medecin').some(f => f.id === 'rambam'), 'sans accent');
    assert.strictEqual(M.search('הלל')[0].id, 'hillel');
    assert.ok(M.search('sage-femme').some(f => f.id === 'chifra-pouah'), 'tiret');
    assert.deepStrictEqual(M.search('zzzzzz'), []);
    // tous les mots, dans n'importe quel ordre
    assert.deepStrictEqual(M.search('troyes viticulteur').map(f => f.id), ['rachi']);
    assert.deepStrictEqual(M.search('viticulteur troyes').map(f => f.id), ['rachi']);
});

test('recherche : le filtre par famille de métiers, et le nom passe avant le reste', () => {
    const soin = M.search('', 'soin');
    assert.ok(soin.length >= 5 && soin.every(f => f.cat === 'soin'));
    assert.strictEqual(M.search('', 'all').length, M.FICHES.length);
    assert.deepStrictEqual(M.search('rambam', 'terre'), []);
    // « Rachel » : la fiche de Rachel d'abord, puis Akiva (dont l'histoire la cite)
    const ids = M.search('rachel').map(f => f.id);
    assert.strictEqual(ids[0], 'rahel');
    assert.ok(ids.includes('akiva'));
});

test('regroupements : par époque (dans l\'ordre) et par famille, sans perdre une fiche', () => {
    const all = M.search('');
    const eras = M.byEra(all);
    assert.deepStrictEqual(eras.map(g => g.era.id), M.ERAS.map(e => e.id));
    assert.strictEqual(eras.reduce((n, g) => n + g.items.length, 0), all.length);
    const cats = M.byCategory(all);
    assert.strictEqual(cats.reduce((n, g) => n + g.items.length, 0), all.length);
    assert.deepStrictEqual(M.byEra(M.search('', 'cour')).map(g => g.era.id).sort(), ['bible', 'moderne', 'moyenage']);
    assert.deepStrictEqual(M.byCategory([]), []);
});
