const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const C = require('../js/commandmentsCore.js');
const D = require('../js/commandmentsDetailsData.js');
const N = require('../js/commandments613Data.js');
const ui = JSON.parse(fs.readFileSync(__dirname + '/../ui/fr.json', 'utf8'));
const tools = ui.tools || ui;

test('613 détails : un par commandement (248 positifs, 365 négatifs)', () => {
    assert.strictEqual(D.POSITIVE.length, N.POSITIVE.length);
    assert.strictEqual(D.NEGATIVE.length, N.NEGATIVE.length);
    assert.strictEqual(D.POSITIVE.length + D.NEGATIVE.length, 613);
});

test('613 détails : chaque entrée a un « en bref » et un code connu, dont le libellé existe', () => {
    D.POSITIVE.concat(D.NEGATIVE).forEach((e, i) => {
        assert.ok(typeof e[0] === 'string' && e[0].length >= 10, 'en bref #' + i);
        assert.ok(D.CODES.includes(e[1]), 'code #' + i + ' : ' + e[1]);
        assert.ok(e[2] === undefined || (typeof e[2] === 'string' && e[2].length >= 5), 'note #' + i);
    });
    D.CODES.forEach(code => assert.ok(tools['cmd_today_' + code], code));
    ['cmd_detail_brief', 'cmd_detail_today'].forEach(k => assert.ok(tools[k], k));
});

test('613 détails : detailOf et list613 donnent le détail du bon commandement', () => {
    assert.strictEqual(D.detailOf('pos', 1).brief, D.POSITIVE[0][0]);
    assert.strictEqual(D.detailOf('neg', 365).today, 'k');
    assert.strictEqual(D.detailOf('neg', 366), null);
    assert.strictEqual(D.detailOf('pos', 0), null);
    const all = C.list613('all');
    assert.strictEqual(all.length, 613);
    all.forEach(c => assert.ok(c.detail && c.detail.brief, c.kind + c.n));
    const sorciere = C.list613('neg')[309];
    assert.strictEqual(sorciere.text, 'Ne pas laisser vivre une sorcière');
    assert.strictEqual(sorciere.detail.today, 'j');
});

test('613 détails : la recherche porte aussi sur l\'explication « en bref »', () => {
    const found = C.search613('all', 'astrologie');
    assert.ok(found.length > 0);
    assert.ok(found.every(c => C.normalize(c.text + ' ' + c.ref + ' ' + c.detail.brief).includes('astrologie')));
});

test('613 détails : un « en bref » qui ne fait que répéter le titre n\'est pas affiché', () => {
    assert.strictEqual(C.briefAddsInfo('Ne pas faire de faux témoignage', 'Ne pas faire de faux témoignage.'), false);
    assert.strictEqual(C.briefAddsInfo('Offrir un sacrifice supplémentaire à Chavouot', 'Offrir à Chavouot un sacrifice supplémentaire.'), false);
    assert.strictEqual(C.briefAddsInfo('Ne pas consulter un ov', 'Ne pas consulter un ov (un nécromancien).'), true);
});

test('613 détails : aucun « en bref » ne répète seulement le titre', () => {
    assert.deepStrictEqual(C.list613('all').filter(c => !C.briefAddsInfo(c.text, c.detail.brief)).map(c => c.kind + c.n), []);
});

test('613 sources talmudiques : une liste non vide pour chaque commandement, au bon format', () => {
    const S = require('../js/commandmentsSourcesData.js');
    assert.strictEqual(S.POSITIVE.length, N.POSITIVE.length);
    assert.strictEqual(S.NEGATIVE.length, N.NEGATIVE.length);
    const FORMAT = /^(Michna |Talmud de Jérusalem, )?[A-ZÉ'a-zéèëïö' ]+ (\d+[ab]|\d+:\d+)$/;
    S.POSITIVE.concat(S.NEGATIVE).forEach((list, i) => {
        assert.ok(list.length >= 1 && list.length <= 5, '#' + i);
        list.forEach(ref => assert.ok(FORMAT.test(ref), ref));
        assert.strictEqual(new Set(list).size, list.length, 'doublon #' + i);
    });
});

test('613 sources talmudiques : repères connus et recherche par traité', () => {
    const S = require('../js/commandmentsSourcesData.js');
    assert.ok(S.sourcesOf('neg', 61).includes('Chevou\'ot 21a'));
    assert.ok(S.sourcesOf('neg', 310).some(r => r.startsWith('Sanhédrin 67')));
    assert.deepStrictEqual(S.sourcesOf('neg', 999), []);
    const c = C.list613('neg')[60];
    assert.ok(c.detail.sources.includes('Chevou\'ot 21a'));
    assert.ok(C.search613('neg', 'chevouot 21a').some(x => x.n === 61));
    assert.ok(tools.cmd_detail_talmud);
});

test('613 liens : chaque référence de verset se lit et mène à un livre de la Torah', () => {
    const refs = N.POSITIVE.concat(N.NEGATIVE).map(e => e[1]);
    refs.forEach(ref => {
        const segs = C.parseVerseRef(ref);
        assert.ok(segs.length >= 1, ref);
        assert.strictEqual(segs.map(s => s.text).join(' ; '), ref.replace(/\u202f/g, ' '));
        segs.forEach(s => {
            assert.ok(['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'].includes(s.book), ref);
            assert.ok(s.chapter >= 1 && s.from >= 1 && s.to >= s.from, ref);
        });
    });
    assert.deepStrictEqual(C.parseVerseRef('Exode 22:17'), [{ text: 'Exode 22:17', book: 'exode', chapter: 22, from: 17, to: 17 }]);
    assert.deepStrictEqual(C.parseVerseRef('Exode 30:30-31')[0].to, 31);
    const multi = C.parseVerseRef('Lévitique 5:15 ; 5:21-25 ; 19:20-21');
    assert.deepStrictEqual(multi.map(s => [s.book, s.chapter, s.from, s.to]), [['levitique', 5, 15, 15], ['levitique', 5, 21, 25], ['levitique', 19, 20, 21]]);
    assert.deepStrictEqual(C.parseVerseRef('Foo 1:1'), [{ text: 'Foo 1:1' }]);
});

test('613 liens : chaque verset existe dans le livre du lecteur de Tanakh', () => {
    const books = {};
    ['genesis', 'exode', 'levitique', 'nombres', 'deuteronome'].forEach(id => { books[id] = JSON.parse(fs.readFileSync(__dirname + '/../data/tanakh/' + id + '.json', 'utf8')); });
    N.POSITIVE.concat(N.NEGATIVE).forEach(e => C.parseVerseRef(e[1]).forEach(s => {
        const chapter = books[s.book].chapters[s.chapter - 1];
        assert.ok(chapter, e[1]);
        const verses = chapter.hebrew || chapter.he || chapter.verses || chapter;
        assert.ok(Array.isArray(verses) && s.to <= verses.length, e[1] + ' (' + (verses && verses.length) + ' versets)');
    }));
});

test('613 liens : chaque source talmudique se lit, et son amoud ou son chapitre existe dans le lecteur', () => {
    const S = require('../js/commandmentsSourcesData.js');
    const T = require('../js/talmudCore.js');
    const ti = JSON.parse(fs.readFileSync(__dirname + '/../data/talmud/index.json', 'utf8'));
    const mi = JSON.parse(fs.readFileSync(__dirname + '/../data/michna/index.json', 'utf8'));
    const michna = mi.sedarim.flatMap(s => s.tractates);
    let linked = 0;
    S.POSITIVE.concat(S.NEGATIVE).forEach(list => list.forEach(src => {
        const p = C.parseSource(src);
        assert.ok(p, src);
        if (p.type === 'b') { const tr = T.find(ti, p.id); assert.ok(tr && T.pageOf(tr, p.label) >= 0, src); linked++; }
        if (p.type === 'm') { const tr = michna.find(x => x.id === p.id); assert.ok(tr && p.chapter <= tr.chapters, src); linked++; }
    }));
    assert.ok(linked > 1300);
    assert.deepStrictEqual(C.parseSource('Sanhédrin 67a'), { type: 'b', id: 'sanhedrin', label: '67a', text: 'Sanhédrin 67a' });
    assert.strictEqual(C.parseSource('Michna Péa 7:2').type, 'm');
    assert.strictEqual(C.parseSource('Talmud de Jérusalem, Péa 8:1').type, 'y');
    assert.strictEqual(C.parseSource('Inconnu 3a'), null);
});

test('613 liens : le Talmud de Jérusalem renvoie vers Sefaria', () => {
    const S = require('../js/commandmentsSourcesData.js');
    assert.strictEqual(C.parseSource('Talmud de Jérusalem, Péa 8:1').url, 'https://www.sefaria.org/Jerusalem_Talmud_Peah.8.1');
    assert.strictEqual(C.parseSource('Talmud de Jérusalem, Ma\'asser Chéni 2:3').url, 'https://www.sefaria.org/Jerusalem_Talmud_Maaser_Sheni.2.3');
    let n = 0;
    S.POSITIVE.concat(S.NEGATIVE).forEach(list => list.forEach(src => {
        const p = C.parseSource(src);
        if (p.type !== 'y') return;
        n++;
        assert.ok(/^https:\/\/www\.sefaria\.org\/Jerusalem_Talmud_[A-Za-z_]+\.\d+\.\d+$/.test(p.url), p.url);
    }));
    assert.strictEqual(n, 13);
    assert.ok(tools.cmd_sefaria_open);
});

test('sources des jeûnes : versets, Talmud et Michna sont des liens qui mènent à un texte qui existe', () => {
    const fr = JSON.parse(fs.readFileSync(__dirname + '/../ui/fr.json', 'utf8'));
    const tools = fr.tools || fr;
    const srcs = Object.keys(tools).filter(k => /^hcal_f_(guedalia|tevet10|esther|tamouz17|tichabav|kippour)_src$/.test(k)).map(k => tools[k]);
    srcs.push(fr.fast ? fr.fast.tamouz_five_src : 'Michna Taanit 4:6 ; Taanit 28b');
    assert.ok(srcs.length >= 6);
    let verses = 0, talmud = 0;
    srcs.forEach(src => {
        const segs = C.parseSources(src);
        assert.strictEqual(segs.map(s => s.text).join(''), src, src);
        segs.forEach(s => {
            if (s.type === 'verse') {
                verses++;
                const book = JSON.parse(fs.readFileSync(__dirname + '/../data/tanakh/' + s.book + '.json', 'utf8'));
                const ch = book.chapters[s.chapter - 1];
                assert.ok(ch, src + ' : ' + s.text);
                if (s.from) {
                    const verses = ch.hebrew || ch.he || ch.verses || ch;
                    assert.ok(Array.isArray(verses) && s.to <= verses.length, src + ' : ' + s.text);
                }
            } else if (s.type === 'source') {
                talmud++;
                const dir = s.source.type === 'm' ? 'michna' : 'talmud';
                assert.ok(fs.existsSync(__dirname + '/../data/' + dir + '/' + s.source.id + '.json'), s.text);
            }
        });
    });
    assert.ok(verses >= 8 && talmud >= 4);
    assert.strictEqual(C.parseSources('Zacharie 8:19')[0].book, 'douze');
    assert.strictEqual(C.parseSources('Zacharie 8:19')[0].chapter, 58);
    assert.strictEqual(C.parseSources('2 Rois 25:1')[0].chapter, 47);
    // Esdras et Néhémie : un seul livre (fichier esdras) ; Néhémie 6 est le chapitre 16 du fichier.
    assert.deepStrictEqual([C.parseSources('Néhémie 6:15')[0].book, C.parseSources('Néhémie 6:15')[0].chapter], ['esdras', 16]);
    assert.strictEqual(C.parseSources('Esdras 1:1')[0].chapter, 1);
    // Chroniques : un seul fichier ; 2 Chroniques 1 est le chapitre 30 du fichier.
    assert.deepStrictEqual([C.parseSources('1 Chroniques 29:1')[0].chapter, C.parseSources('2 Chroniques 36:22')[0].chapter], [29, 65]);
    // Le Rambam : la partie du Michné Torah (rang dans data/sefarim/index.json), le chapitre et la halakha ; « Guide des égarés » n'est pas dans l'application.
    const rb = src => C.parseSources(src).filter(s => s.type === 'rambam').map(s => [s.part, s.chapter, s.halakha]);
    assert.deepStrictEqual(rb('Rambam, lois de ’Hanouka 3:1'), [[25, 3, 1]]);
    assert.deepStrictEqual(rb('Maïmonide, Lois des Rois 11:4'), [[87, 11, 4]]);
    assert.deepStrictEqual(rb('Rambam, Téchouva 8:1 et 1:4'), [[8, 8, 1], [8, 1, 4]]);
    assert.deepStrictEqual(rb('Hilkhot Tum’at Tsaraat 1:1'), [[62, 1, 1]]);
    assert.deepStrictEqual(rb('Rambam, Guide des égarés 1:1'), []);
    assert.strictEqual(C.parseSources('Rambam, Téchouva 8:1')[0].para, 0);   // la halakha 1 est le paragraphe de rang 0
    assert.strictEqual(C.parseSources('Kuzari 2:36')[0].para, 35);
    // Kitsour : le siman est le chapitre, le se'if (« :9 ») le paragraphe ; le texte de l'application suit la numérotation de Sefaria.
    assert.deepStrictEqual(C.parseSources('Kitsour Choulhan Aroukh 28:9 et 28:12').filter(s => s.type).map(s => [s.chapter, s.para]), [[28, 8], [28, 11]]);
    assert.deepStrictEqual(C.parseSources('Kitsour Choulhan Aroukh 2').map(s => [s.chapter, s.para]), [[2, undefined]]);
    // La citation d'un commentateur (Rabbi 'Haïm Naé, « chapitre 49, au paragraphe 18 ») suit sa propre édition : le siman 49 du texte de l'application parle du vin. Pas de lien.
    assert.deepStrictEqual(C.parseSources('Kitsour Choul\'han Arou\'h, chapitre 49, au paragraphe 18').filter(s => s.type), []);
    assert.strictEqual(C.parseSources('Zohar, Émor 103b')[0].para >= 0, true);
    assert.deepStrictEqual(rb('Rois 11:4'), []);   // sans « Rambam » ni « Lois », un nom seul ne suffit pas
    // Les autres ouvrages de la bibliothèque, cités par leur numéro (rang de la partie dans data/sefarim/index.json, chapitre depuis 1).
    const wk = src => C.parseSources(src).filter(s => s.type === 'work').map(s => [s.book, s.part, s.chapter]);
    assert.deepStrictEqual(wk('Tanya (Likoutei Amarim), chapitre 33'), [['tanya', 3, 33]]);
    assert.deepStrictEqual(wk('Séfer ha-‘Hinoukh, mitsva 16'), [['hinoukh', 2, 16]]);
    assert.deepStrictEqual(wk('Kitsour Choulhan Aroukh 28:9 et 28:12'), [['kitsour', 0, 28], ['kitsour', 0, 28]]);
    assert.deepStrictEqual(wk('Rabbi Yéhouda Halévi, Kuzari, II:36'), [['kouzari', 0, 2]]);
    assert.deepStrictEqual(wk('Messilat Yecharim, chapitre 4'), [['messilat', 1, 4]]);
    assert.deepStrictEqual(wk('Choulhan Aroukh, Ora’h ’Haïm 4'), []);   // le Choulhan Aroukh lui-même n'est pas dans l'application
    // Une référence sur deux chapitres : le premier chapitre, jusqu'à sa fin.
    const two = C.parseSources('Isaïe 55:6–56:8')[0];
    assert.deepStrictEqual([two.chapter, two.from, two.to > 1000], [55, 6, true]);
    assert.strictEqual(C.parseSources('Choulhan Aroukh, Ora’h ’Haïm 549-550 et 566').filter(s => s.type).length, 0);
});
