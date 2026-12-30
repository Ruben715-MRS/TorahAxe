const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const M = require('../js/michnaCore.js');

const DIR = path.resolve(__dirname, '..', 'data', 'michna');
const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));

test('numérotation hébraïque : lettres, 15 et 16, dizaines', () => {
    assert.strictEqual(M.hebrewNumber(1), 'א׳');
    assert.strictEqual(M.hebrewNumber(10), 'י׳');
    assert.strictEqual(M.hebrewNumber(15), 'ט״ו');
    assert.strictEqual(M.hebrewNumber(16), 'ט״ז');
    assert.strictEqual(M.hebrewNumber(23), 'כ״ג');
    assert.strictEqual(M.hebrewNumber(0), '0');
});

test('l\'index : 6 ordres, 63 traités, 525 chapitres', () => {
    assert.strictEqual(index.sedarim.length, 6);
    const list = M.tractates(index);
    assert.strictEqual(list.length, 63);
    assert.strictEqual(list.reduce((n, t) => n + t.chapters, 0), 525);
    assert.strictEqual(list[0].id, 'berakhot');
    assert.strictEqual(list[62].id, 'oktzin');
    assert.strictEqual(M.find(index, 'avot').sederFr, 'Nezikin');
    assert.strictEqual(M.find(index, 'inconnu'), null);
});

const COMMENTATORS = ['rambam', 'rash', 'bartenura', 'melekhet', 'tosafot-yom-tov', 'gra', 'tiferet-yisrael'];
const PREFIX = { rambam: 'rambam-', rash: 'rash-', bartenura: 'bartenura-', melekhet: 'melekhet-', 'tosafot-yom-tov': 'tyt-', gra: 'gra-', 'tiferet-yisrael': 'tiferet-' };
const read = (name) => JSON.parse(fs.readFileSync(path.join(DIR, name + '.json'), 'utf8'));

test('chaque traité : le bon nombre de chapitres et de michnayot, aucune michna vide', () => {
    M.tractates(index).forEach(t => {
        const book = read(t.id);
        assert.strictEqual(book.chapters.length, t.chapters, t.id);
        assert.strictEqual(book.chapters.reduce((n, c) => n + c.length, 0), t.mishnayot, t.id);
        book.chapters.forEach((ch, c) => ch.forEach((text, i) => {
            assert.ok(typeof text === 'string' && text.length > 0, t.id + ' ' + (c + 1) + ':' + (i + 1) + ' sans texte');
            assert.ok(!/</.test(text), t.id + ' balise dans la Michna');
        }));
    });
});

test('commentateurs : fichiers déclarés par l\'index, alignés sur la Michna, balises limitées', () => {
    const seen = {};
    M.tractates(index).forEach(t => {
        const book = read(t.id);
        assert.ok(Array.isArray(t.comm) && t.comm.length > 0, t.id + ' : aucun commentateur');
        t.comm.forEach(id => {
            assert.ok(COMMENTATORS.includes(id), 'commentateur inconnu ' + id);
            seen[id] = (seen[id] || 0) + 1;
            const data = read(PREFIX[id] + t.id);
            assert.strictEqual(data.chapters.length, book.chapters.length, id + ' ' + t.id + ' : chapitres');
            data.chapters.forEach((ch, c) => {
                assert.strictEqual(ch.length, book.chapters[c].length, id + ' ' + t.id + ' ' + (c + 1) + ' : michnayot');
                ch.forEach(list => list.forEach(x => {
                    assert.ok(typeof x === 'string' && x.length > 0);
                    assert.ok(!/<(?!\/?(?:b|i|small)>)/.test(x), id + ' ' + t.id + ' balise inattendue');
                }));
            });
        });
    });
    assert.strictEqual(seen.rambam, 63);
    assert.strictEqual(seen.bartenura, 63);
    assert.strictEqual(seen['tosafot-yom-tov'], 63);
    assert.strictEqual(seen.melekhet, 63);
    assert.strictEqual(seen['tiferet-yisrael'], 63);
    assert.strictEqual(seen.rash, 21);
    assert.strictEqual(seen.gra, 13);
});

test('les masques des pastilles disent exactement quelles michnayot ont un commentaire', () => {
    M.tractates(index).forEach(t => {
        const counts = read('counts-' + t.id);
        assert.deepStrictEqual(counts.order, t.comm, t.id);
        const books = counts.order.map(id => read(PREFIX[id] + t.id));
        counts.chapters.forEach((ch, c) => ch.forEach((mask, i) => {
            const ids = M.maskIds(counts.order, mask);
            counts.order.forEach((id, k) => {
                const has = books[k].chapters[c][i].length > 0;
                assert.strictEqual(ids.includes(id), has, t.id + ' ' + (c + 1) + ':' + (i + 1) + ' ' + id);
            });
        }));
    });
});

test('maskIds : les bits du masque donnent les commentateurs dans l\'ordre', () => {
    assert.deepStrictEqual(M.maskIds(['a', 'b', 'c'], 5), ['a', 'c']);
    assert.deepStrictEqual(M.maskIds(['a', 'b'], 0), []);
    assert.deepStrictEqual(M.maskIds(null, 3), []);
});

test('chapitre suivant et précédent : dans le traité, puis d\'un traité à l\'autre, null aux extrémités', () => {
    assert.deepStrictEqual(M.step(index, { id: 'berakhot', chapter: 1 }, 1), { id: 'berakhot', chapter: 2 });
    assert.deepStrictEqual(M.step(index, { id: 'berakhot', chapter: 9 }, 1), { id: 'peah', chapter: 1 });
    assert.deepStrictEqual(M.step(index, { id: 'peah', chapter: 1 }, -1), { id: 'berakhot', chapter: 9 });
    assert.strictEqual(M.step(index, { id: 'berakhot', chapter: 1 }, -1), null);
    const last = M.find(index, 'oktzin');
    assert.strictEqual(M.step(index, { id: 'oktzin', chapter: last.chapters }, 1), null);
});

test('un commentaire : mot commenté, citation, variante et texte, sans HTML', () => {
    assert.deepStrictEqual(M.parseComment('<b>מאימתי</b> קורין <i>ושננתם</i>.'), [
        { s: 'מאימתי', k: 'b' }, { s: ' קורין ', k: '' }, { s: 'ושננתם', k: 'i' }, { s: '.', k: '' }
    ]);
    assert.deepStrictEqual(M.parseComment('א <small>ב</small> ג'), [{ s: 'א ', k: '' }, { s: 'ב', k: 'small' }, { s: ' ג', k: '' }]);
    assert.deepStrictEqual(M.parseComment(''), []);
});

test('sans voyelles : les points et les accents partent, les lettres restent', () => {
    assert.strictEqual(M.stripMarks('מֵאֵימָתַי'), 'מאימתי');
});

test('les résumés : un par ordre, par traité et par chapitre, tous écrits', () => {
    const resume = JSON.parse(fs.readFileSync(path.join(DIR, 'resume.json'), 'utf8'));
    index.sedarim.forEach(s => assert.ok(resume.sedarim[s.id] && resume.sedarim[s.id].length > 20, 'ordre ' + s.id));
    M.tractates(index).forEach(t => {
        const r = resume.tractates[t.id];
        assert.ok(r && r.book.length > 20, t.id + ' : résumé du traité');
        assert.strictEqual(r.chapters.length, t.chapters, t.id + ' : un résumé par chapitre');
        r.chapters.forEach((c, i) => assert.ok(typeof c === 'string' && c.length > 15, t.id + ' ' + (i + 1)));
    });
    assert.strictEqual(Object.keys(resume.tractates).length, 63);
});

test('summaryOf : l\'ordre, le traité et le chapitre ; vide si inconnu', () => {
    const resume = JSON.parse(fs.readFileSync(path.join(DIR, 'resume.json'), 'utf8'));
    const s = M.summaryOf(resume, index, 'berakhot', 1);
    assert.strictEqual(s.seder, resume.sedarim.zeraim);
    assert.strictEqual(s.book, resume.tractates.berakhot.book);
    assert.strictEqual(s.chapter, resume.tractates.berakhot.chapters[0]);
    assert.deepStrictEqual(M.summaryOf(resume, index, 'inconnu', 1), { seder: '', book: '', chapter: '' });
    assert.strictEqual(M.summaryOf(null, index, 'berakhot', 1).book, '');
    assert.strictEqual(M.summaryOf(resume, index, 'berakhot', 99).chapter, '');
});

test('splitLines : une ligne après chaque ponctuation, sans couper les parenthèses', () => {
    assert.deepStrictEqual(M.splitLines('א ב. ג ד, ה ו: ז'), ['א ב.', 'ג ד,', 'ה ו:', 'ז']);
    assert.deepStrictEqual(M.splitLines('א (ויקרא כ, ב) ב. ג'), ['א (ויקרא כ, ב) ב.', 'ג']);
    assert.deepStrictEqual(M.splitLines('אבג'), ['אבג']);
    assert.deepStrictEqual(M.splitLines(''), []);
    assert.strictEqual(M.splitLines(index && 'x. y').length, 2);
});

test('splitLines : ? et ! coupent, un guillemet fermant reste sur sa ligne', () => {
    assert.deepStrictEqual(M.splitLines('א ב? ג ד! ה'), ['א ב?', 'ג ד!', 'ה']);
    assert.deepStrictEqual(M.splitLines('אמר ״ב ג,״ ד ה.'), ['אמר ״ב ג,״', 'ד ה.']);
});

test('splitLineParts : coupe à travers les morceaux en gras et garde leur mise en forme', () => {
    const lines = M.splitLineParts([{ s: 'א ב', k: 'b' }, { s: ', ג ד. ה', k: '' }]);
    assert.deepStrictEqual(lines, [[{ s: 'א ב', k: 'b' }, { s: ',', k: '' }], [{ s: 'ג ד.', k: '' }], [{ s: 'ה', k: '' }]]);
    assert.deepStrictEqual(M.splitLineParts([{ s: 'א, ', k: 'b' }, { s: 'ב', k: '' }]), [[{ s: 'א,', k: 'b' }], [{ s: 'ב', k: '' }]]);
    assert.deepStrictEqual(M.splitLineParts([{ s: 'אבג', k: '' }]), [[{ s: 'אבג', k: '' }]]);
});

test('cleanFrench : retire les notes de bas de page (même avec un titre en italique dedans) et garde le texte', () => {
    assert.strictEqual(M.cleanFrench('A partir de quel moment<sup class="footnote-marker">1</sup><i class="footnote"> Le schema.</i> du soir ?'), 'A partir de quel moment du soir\u202F?');
    assert.strictEqual(M.cleanFrench('A<sup class="footnote-marker">5</sup><i class="footnote"> 2. Cf. tr. <i>Qiddouschin,</i> I, 1.</i> Ce que la fille trouve &amp; gagne'), 'A Ce que la fille trouve & gagne');
    assert.strictEqual(M.cleanFrench('  un <i>mot</i>  en   italique '), 'un mot en italique');
    assert.strictEqual(M.cleanFrench('par magiesup>232</sup><i class="footnote">C’est agir.</i>, et'), 'par magie, et');
    assert.strictEqual(M.cleanFrench(null), '');
});

test('frenchTypography : espaces insécables avant ? ! ; : et dans les guillemets, sans toucher « ?! », « 6:3 » ni un signe collé à la suite', () => {
    assert.strictEqual(M.frenchTypography('du soir? Il dit: oui; non!'), 'du soir\u202F? Il dit\u00A0: oui\u202F; non\u202F!');
    assert.strictEqual(M.frenchTypography('Vraiment?! Non'), 'Vraiment\u202F?! Non');
    assert.strictEqual(M.frenchTypography('Dt 6:3 et 4'), 'Dt 6:3 et 4');
    assert.strictEqual(M.frenchTypography('Il dit : «Soyez pondérés» et « agissez ».'), 'Il dit\u00A0: «\u00A0Soyez pondérés\u00A0» et «\u00A0agissez\u00A0».');
    assert.strictEqual(M.frenchTypography('(voir Dt 6, 7): fin'), '(voir Dt 6, 7)\u00A0: fin');
    assert.strictEqual(M.frenchTypography('déjà\u202F?'), 'déjà\u202F?');
    assert.strictEqual(M.frenchTypography(''), '');
});

test('frenchOf et hasFrench : la michna traduite, \'\' sinon', () => {
    const book = { chapters: [['un', ''], [], ['', '']] };
    assert.strictEqual(M.frenchOf(book, 0, 0), 'un');
    assert.strictEqual(M.frenchOf(book, 0, 1), '');
    assert.strictEqual(M.frenchOf(book, 5, 0), '');
    assert.strictEqual(M.frenchOf(null, 0, 0), '');
    assert.strictEqual(M.hasFrench(book, 0), true);
    assert.strictEqual(M.hasFrench(book, 1), false);
    assert.strictEqual(M.hasFrench(book, 2), false);
    assert.strictEqual(M.hasFrench(null, 0), false);
});

test('traduction française : chaque fichier fr-<traité>.json colle à la Michna hébraïque, sans balise ni note', () => {
    const files = fs.readdirSync(DIR).filter(f => /^fr-.+\.json$/.test(f));
    assert.strictEqual(files.length, 63);
    files.forEach(f => {
        const id = f.slice(3, -5);
        const tr = M.find(index, id);
        assert.ok(tr, id + ' : traité inconnu');
        const fr = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
        const he = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8'));
        assert.strictEqual(fr.id, id);
        assert.ok(id === 'avot' ? fr.by === 'rivon' : ['schwab', 'torahaxe'].includes(fr.by), id + ' : source');
        assert.strictEqual(fr.chapters.length, he.chapters.length, id + ' : nombre de chapitres');
        fr.chapters.forEach((ch, c) => {
            assert.ok(ch.length <= he.chapters[c].length, id + ' ' + (c + 1) + ' : plus de michnayot que l\'hébreu');
            ch.forEach(x => {
                assert.strictEqual(typeof x, 'string');
                assert.ok(!/[<>]|&[a-z]+;|footnote/.test(x), id + ' ' + (c + 1) + ' : reste de HTML ou de note');
                assert.strictEqual(x, x.trim());
            });
        });
        assert.ok(fr.chapters.some(ch => ch.some(Boolean)), id + ' : fichier sans traduction');
    });
});

test('traduction française : toutes les michnayot en ont une, et les traductions de TorahAxe sont à jour (node scripts/build_michna_fr.js --app)', () => {
    const { ownOf } = require('../scripts/build_michna_fr.js');
    M.tractates(index).forEach(tr => {
        const id = tr.id;
        const fr = JSON.parse(fs.readFileSync(path.join(DIR, 'fr-' + id + '.json'), 'utf8'));
        const he = JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8'));
        he.chapters.forEach((ch, c) => ch.forEach((x, i) => assert.ok(M.frenchOf(fr, c, i), id + ' ' + (c + 1) + '.' + (i + 1) + ' : sans traduction')));
        const own = ownOf(id);
        own.forEach((text, ref) => {
            const [c, i] = ref.split('.').map(n => Number(n) - 1);
            assert.strictEqual(M.frenchOf(fr, c, i), text, id + ' ' + ref + ' : pas à jour');
        });
        // Avec une source publiée, `own` nomme exactement les michnayot de TorahAxe (l'écran le dit) ; sinon tout le traité l'est.
        if (fr.by === 'torahaxe') assert.strictEqual(own.size, he.chapters.reduce((n, ch) => n + ch.length, 0), id);
        else assert.deepStrictEqual((fr.own || []).slice().sort(), [...own.keys()].sort(), id + ' : own');
    });
});
