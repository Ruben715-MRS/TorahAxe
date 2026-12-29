const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const T = require('../js/talmudCore.js');
const Z = require('../js/zmanimCore.js');
const G = require('../js/gemaraCore.js');
const L = require('../js/lexiconCore.js');

const DIR = path.resolve(__dirname, '..', 'data', 'talmud');
const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const read = (id) => JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8'));

test('amoudim : étiquettes, rang et écriture hébraïque', () => {
    assert.strictEqual(T.amoudLabel('2a', 0), '2a');
    assert.strictEqual(T.amoudLabel('2a', 1), '2b');
    assert.strictEqual(T.amoudLabel('2a', 124), '64a');
    assert.strictEqual(T.amoudLabel('2b', 1), '3a');
    assert.strictEqual(T.hebrewAmoud('2a'), 'ב׳ ע״א');
    assert.strictEqual(T.hebrewAmoud('13b'), 'י״ג ע״ב');
    assert.strictEqual(T.hebrewAmoud('15a'), 'ט״ו ע״א');
    assert.strictEqual(T.dafOf('13b'), 13);
});

test('chaque traité de l\'index : le fichier a autant d\'amoudim, aucun segment vide (hors Nazir 33b), des balises <b> seulement', () => {
    const list = T.tractates(index);
    assert.ok(list.length >= 1);
    list.forEach(tr => {
        const book = read(tr.id);
        assert.strictEqual(book.id, tr.id);
        assert.strictEqual(book.start, tr.start, tr.id);
        assert.strictEqual(book.pages.length, tr.amudim, tr.id);
        assert.strictEqual(book.chapters.length, tr.chapters.length, tr.id);
        book.pages.forEach((page, p) => {
            // Seul amoud vide : Nazir 33b, que l'édition de Vilna saute dans sa numérotation.
            if (!page.length) assert.strictEqual(tr.id + ' ' + T.amoudLabel(tr.start, p), 'nazir 33b', tr.id + ' ' + T.amoudLabel(tr.start, p) + ' vide');
            page.forEach(seg => {
                assert.ok(typeof seg === 'string' && seg.trim() === seg && seg.length > 0, tr.id + ' segment vide ou mal rogné');
                assert.ok(!/<(?!\/?b>)/.test(seg), tr.id + ' balise inattendue : ' + seg.slice(0, 60));
                assert.ok(!/\s{2,}/.test(seg), tr.id + ' espaces doubles');
            });
        });
        // Les chapitres se suivent dans l'ordre et tombent sur un segment qui existe.
        let prev = [-1, -1];
        book.chapters.forEach(c => {
            assert.ok(c.he, tr.id + ' chapitre sans nom');
            assert.ok(c.from[0] > prev[0] || (c.from[0] === prev[0] && c.from[1] > prev[1]), tr.id + ' chapitres dans le désordre');
            assert.ok(c.from[1] < book.pages[c.from[0]].length, tr.id + ' chapitre hors du texte');
            prev = c.from;
        });
        // Le texte est de l'hébreu/araméen : lettres, voyelles, ponctuation de base, et rien d'autre.
        const text = book.pages.map(p => p.join(' ')).join(' ').replace(/<\/?b>/g, '');
        assert.ok(!/[A-Za-z0-9]/.test(text), tr.id + ' caractères latins dans le texte');
    });
});

test('Berakhot : 64 dapim (2a à 64a), 9 chapitres, un « Hadran » à la fin de chacun', () => {
    const tr = T.find(index, 'berakhot');
    assert.ok(tr);
    assert.strictEqual(tr.start, '2a');
    assert.strictEqual(tr.amudim, 125);
    assert.strictEqual(T.amoudLabel(tr.start, tr.amudim - 1), '64a');
    assert.strictEqual(tr.chapters.length, 9);
    assert.strictEqual(T.pageOf(tr, '64a'), 124);
    assert.strictEqual(T.pageOf(tr, '64b'), -1);
    assert.strictEqual(T.pageOf(tr, '1b'), -1);
    const book = read('berakhot');
    const hadran = [];
    book.pages.forEach(page => page.forEach(seg => { if (T.isHadran(seg)) hadran.push(seg); }));
    assert.strictEqual(hadran.length, 9);
    assert.strictEqual(book.pages[0][0].indexOf('<b>'), 0);
});

test('chapitres : où commence chacun, et quel chapitre contient un segment', () => {
    const tr = T.find(index, 'berakhot');
    assert.deepStrictEqual(T.chaptersStartingIn(tr, 0).map(c => c.n), [1]);
    assert.deepStrictEqual(T.chaptersStartingIn(tr, 1), []);
    const second = tr.chapters[1];
    assert.strictEqual(T.chapterAt(tr, 0, 0), 0);
    assert.strictEqual(T.chapterAt(tr, second.from[0], second.from[1]), 1);
    assert.strictEqual(T.chapterAt(tr, second.from[0], second.from[1] - 1), 0);
    assert.strictEqual(T.chapterAt(tr, tr.amudim - 1, 0), 8);
});

test('navigation : amoud suivant et précédent, arrêt aux extrémités', () => {
    const tr = T.find(index, 'berakhot');
    assert.deepStrictEqual(T.step(index, { id: 'berakhot', page: 0 }, 1), { id: 'berakhot', page: 1 });
    assert.strictEqual(T.step(index, { id: 'berakhot', page: 0 }, -1), null);   // Berakhot ouvre toujours le Talmud
    const list = T.tractates(index);
    const lastTr = list[list.length - 1];
    assert.strictEqual(T.step(index, { id: lastTr.id, page: lastTr.amudim - 1 }, 1), null);
    assert.strictEqual(T.step(index, { id: 'inconnu', page: 0 }, 1), null);
    assert.ok(tr);
});

test('les segments se découpent en morceaux gras / normaux', () => {
    const parts = T.parseComment('<b>מַתְנִי׳</b> מֵאֵימָתַי');
    assert.deepStrictEqual(parts.map(p => p.k), ['b', '']);
    assert.strictEqual(T.stripMarks('מֵאֵימָתַי'), 'מאימתי');
});

test('le Talmud complet : 37 traités, 5 350 amoudim, le dernier daf de chacun est celui de l\'édition de Vilna', () => {
    const last = { berakhot: 64, shabbat: 157, eruvin: 105, pesachim: 121, 'rosh-hashanah': 35, yoma: 88, sukkah: 56, beitzah: 40, taanit: 31, megillah: 32, 'moed-katan': 29, chagigah: 27,
        yevamot: 122, ketubot: 112, nedarim: 91, nazir: 66, sotah: 49, gittin: 90, kiddushin: 82, 'bava-kamma': 119, 'bava-metzia': 119, 'bava-batra': 176, sanhedrin: 113, makkot: 24,
        shevuot: 49, 'avodah-zarah': 76, horayot: 14, zevachim: 120, menachot: 110, chullin: 142, bekhorot: 61, arakhin: 34, temurah: 34, keritot: 28, meilah: 22, tamid: 33, niddah: 73 };
    const list = T.tractates(index);
    assert.strictEqual(list.length, 37);
    assert.strictEqual(list.reduce((n, t) => n + t.amudim, 0), 5350);
    list.forEach(t => assert.strictEqual(T.dafOf(T.amoudLabel(t.start, t.amudim - 1)), last[t.id], t.id));
    assert.deepStrictEqual(list.map(t => t.seder).filter((s, i, a) => a.indexOf(s) === i), ['zeraim', 'moed', 'nashim', 'nezikin', 'kodashim', 'tohorot']);
    assert.strictEqual(T.find(index, 'tamid').start, '25b');
});

test('navigation entre traités : de la fin de Berakhot au début de Chabbat, et retour', () => {
    const tr = T.find(index, 'berakhot');
    assert.deepStrictEqual(T.step(index, { id: 'berakhot', page: tr.amudim - 1 }, 1), { id: 'shabbat', page: 0 });
    const sh = T.find(index, 'shabbat');
    assert.deepStrictEqual(T.step(index, { id: 'shabbat', page: 0 }, -1), { id: 'berakhot', page: tr.amudim - 1 });
    assert.ok(sh.amudim > 300);
});

test('commentaires (Rachi, Rachbam, Ran, Rabbénou Guerchom, Tossafot) : alignés sur les amoudim et les segments de la Guémara, masques des pastilles cohérents', () => {
    const PREFIX = { rashi: 'rashi-', rashbam: 'rashbam-', ran: 'ran-', 'rabbeinu-gershom': 'rabbeinu-gershom-', tosafot: 'tosafot-' };
    let withComm = 0;
    T.tractates(index).forEach(tr => {
        const info = tr;
        if (!info.comm || !info.comm.length) return;
        withComm++;
        const book = read(tr.id);
        const counts = read('counts-' + tr.id);
        assert.deepStrictEqual(counts.order, info.comm, tr.id + ' : ordre des masques = commentateurs de l\'index');
        assert.strictEqual(counts.pages.length, tr.amudim, tr.id);
        info.comm.forEach((id, bit) => {
            const file = read(PREFIX[id] + tr.id);
            assert.strictEqual(file.id, tr.id);
            assert.strictEqual(file.commentator, id);
            assert.strictEqual(file.pages.length, tr.amudim, tr.id + ' ' + id);
            file.pages.forEach((page, p) => {
                assert.ok(page.length <= book.pages[p].length, tr.id + ' ' + id + ' ' + T.amoudLabel(tr.start, p) + ' : plus de segments que la Guémara');
                page.forEach((list, k) => {
                    assert.ok(Array.isArray(list), tr.id + ' ' + id);
                    list.forEach(c => {
                        assert.ok(typeof c === 'string' && c.trim() === c && c.length > 0, tr.id + ' ' + id + ' commentaire vide');
                        assert.ok(!/<(?!\/?(?:b|i|small)>)/.test(c), tr.id + ' ' + id + ' balise inattendue : ' + c.slice(0, 60));
                    });
                    const bitSet = ((counts.pages[p][k] || 0) >> bit) & 1;
                    assert.strictEqual(bitSet, list.length ? 1 : 0, tr.id + ' ' + id + ' ' + T.amoudLabel(tr.start, p) + ':' + (k + 1) + ' : masque');
                });
            });
        });
    });
    assert.ok(withComm >= 1);
});

test('Berakhot : Rachi (3 138 commentaires) et Tossafot (501), le mot commenté en gras', () => {
    const rashi = read('rashi-berakhot');
    const tosafot = read('tosafot-berakhot');
    const all = (f) => f.pages.flatMap(p => p.flatMap(l => l));
    assert.strictEqual(all(rashi).length, 3138);
    assert.strictEqual(all(tosafot).length, 501);
    assert.ok(all(rashi).filter(c => c.startsWith('<b>')).length > 3000);
    assert.ok(all(tosafot).filter(c => c.startsWith('<b>')).length > 450);
    // Le premier commentaire de Rachi porte sur le premier segment de la Guémara : « Meéimatai korin et Chema ».
    assert.ok(/^<b>מאימתי קורין/.test(rashi.pages[0][0][0]));
    assert.ok(/^<b>מאימתי קורין/.test(tosafot.pages[0][0][0]));
    assert.deepStrictEqual(T.maskIds(['rashi', 'tosafot'], 3), ['rashi', 'tosafot']);
    assert.deepStrictEqual(T.maskIds(['rashi', 'tosafot'], 2), ['tosafot']);
});

test('Rachbam : seulement Bava Batra (dès 29a) et Pessahim (99b à 121b), là où Rachi ne commente plus', () => {
    const withRashbam = T.tractates(index).filter(t => t.comm.includes('rashbam')).map(t => t.id);
    assert.deepStrictEqual(withRashbam, ['pesachim', 'bava-batra']);
    const range = (id) => {
        const tr = T.find(index, id);
        const pages = read('rashbam-' + id).pages.map((p, i) => (p.some(l => l.length) ? T.amoudLabel(tr.start, i) : null)).filter(Boolean);
        return [pages[0], pages[pages.length - 1]];
    };
    assert.deepStrictEqual(range('bava-batra'), ['29a', '176b']);
    assert.deepStrictEqual(range('pesachim'), ['99b', '121b']);
    // Bava Batra : Rachi s'arrête à 29a.
    const bb = T.find(index, 'bava-batra');
    const rashi = read('rashi-bava-batra');
    const lastRashi = rashi.pages.map((p, i) => (p.some(l => l.length) ? i : -1)).filter(i => i >= 0).pop();
    assert.strictEqual(T.amoudLabel(bb.start, lastRashi), '29a');
});

test('Ran sur Nedarim (2a à 91b) et Rabbénou Guerchom sur Makkot (24a-24b) : seulement là', () => {
    assert.deepStrictEqual(T.tractates(index).filter(t => t.comm.includes('ran')).map(t => t.id), ['nedarim']);
    assert.deepStrictEqual(T.tractates(index).filter(t => t.comm.includes('rabbeinu-gershom')).map(t => t.id), ['makkot']);
    const labels = (id, file) => {
        const tr = T.find(index, id);
        return read(file).pages.map((p, i) => (p.some(l => l.length) ? T.amoudLabel(tr.start, i) : null)).filter(Boolean);
    };
    const ran = labels('nedarim', 'ran-nedarim');
    assert.strictEqual(ran[0], '2a');
    assert.strictEqual(ran[ran.length - 1], '91b');
    assert.deepStrictEqual(labels('makkot', 'rabbeinu-gershom-makkot'), ['24a', '24b']);
    const count = (f) => read(f).pages.flatMap(p => p.flatMap(l => l)).length;
    assert.strictEqual(count('rabbeinu-gershom-makkot'), 10);
    assert.ok(count('ran-nedarim') > 1900);
});

test('Daf Yomi : chaque jour du cycle (2 711) pointe sur un amoud qui existe, hors Chekalim, Kinnim et Midot', () => {
    assert.strictEqual(T.DAF_YOMI.length, Z.MASECHTOT.length);
    // Chaque traité du Daf Yomi a le même dernier daf que dans l'index (le Daf Yomi compte des dapim, l'index des amoudim).
    T.DAF_YOMI.forEach((id, i) => {
        if (!id) return;
        const tr = T.find(index, id);
        assert.ok(tr, id);
        assert.strictEqual(T.dafOf(T.amoudLabel(tr.start, tr.amudim - 1)), Z.MASECHTOT[i][2], id + ' : dernier daf');
    });
    const noText = new Set([4, 36, 38]);   // Chekalim (Talmud de Jérusalem), Kinnim, Midot
    T.DAF_YOMI.forEach((id, i) => assert.strictEqual(id === null, noText.has(i), 'traité n°' + i));
    assert.strictEqual(Z.dafYomi(1), null);   // avant le cycle de 2020
    // Le jour 1 du 14e cycle : Berakhot 2a ; puis tous les jours, un par un.
    const CY = require('../js/calendarYearCore.js');
    const first = CY.gregorianToFixed(2020, 1, 5);
    let missing = 0, opened = 0;
    for (let k = 0; k < Z.DAF_CYCLE_LENGTH; k++) {
        const d = Z.dafYomi(first + k);
        assert.ok(d, 'jour ' + k);
        const target = T.dafYomiTarget(index, d);
        if (noText.has(d.id)) { assert.strictEqual(target, null); missing++; continue; }
        assert.ok(target, d.masechet + ' ' + d.daf + ' : pas d\'amoud');
        assert.strictEqual(target.label, d.daf + 'a');
        opened++;
    }
    assert.strictEqual(opened + missing, 2711);
    assert.strictEqual(missing, 21 + 3 + 4);   // Chekalim 2-22, Kinnim 23-25, Midot 34-37
    assert.deepStrictEqual(T.dafYomiTarget(index, Z.dafYomi(first)), { id: 'berakhot', label: '2a', page: 0 });
    assert.deepStrictEqual(T.dafYomiTarget(null, Z.dafYomi(first)), { id: 'berakhot', label: '2a', page: -1 });
});

test('wordAt : le mot sous le doigt, avec ses voyelles, sans la ponctuation', () => {
    const text = 'מֵאֵימָתַי קוֹרִין אֶת שְׁמַע בָּעֲרָבִין? מִשָּׁעָה — דִּבְרֵי';
    const at = (i) => T.wordAt(text, i);
    assert.strictEqual(at(0).word, 'מֵאֵימָתַי');
    assert.strictEqual(at(3).word, 'מֵאֵימָתַי');
    assert.strictEqual(at(text.indexOf('קוֹרִין')).word, 'קוֹרִין');
    // Entre deux mots (sur l'espace) : le mot qui précède ; en fin de mot : le même mot.
    assert.strictEqual(at(text.indexOf(' קוֹרִין')).word, 'מֵאֵימָתַי');
    assert.strictEqual(at(text.indexOf('?')).word, 'בָּעֲרָבִין');
    // Sur la ponctuation seule ou après un espace précédé de ponctuation : pas de mot.
    assert.strictEqual(T.wordAt('— ?', 1), null);
    assert.strictEqual(T.wordAt('', 0), null);
    assert.strictEqual(T.wordAt('abc', 1), null);
    // Maqaf : deux mots ; guillemets au milieu et geresh à la fin : un seul.
    assert.strictEqual(T.wordAt('כָּל־אָדָם', 2).word, 'כָּל');
    assert.strictEqual(T.wordAt('כָּל־אָדָם', 7).word, 'אָדָם');
    assert.strictEqual(T.wordAt('אמר מ״ט הוא', 6).word, 'מ״ט');
    assert.strictEqual(T.wordAt('אמר ר"י הוא', 6).word, 'ר"י');
    assert.strictEqual(T.wordAt('וכו\' הוא', 2).word, 'וכו\'');
    assert.strictEqual(T.wordAt('גְּמָ׳ תַּנָּא', 3).word, 'גְּמָ׳');
    assert.strictEqual(T.wordAt('"שלום"', 2).word, 'שלום');
});

test('lookup : le dictionnaire de la Guémara pour un mot touché', () => {
    const find = (w) => T.lookup(G, L.normalizeHebrew, w);
    // Un mot du dictionnaire, tel quel.
    const mai = find('מַאי');
    assert.ok(mai.direct.length >= 1);
    assert.strictEqual(mai.direct[0].he, 'מַאי');
    assert.strictEqual(mai.guess, null);
    // Avec préfixe collé : דהכא → הכא.
    const heicha = find('דְּהֵיכָא');
    assert.ok(heicha.direct.some(e => e.key === 'היכא'), 'préfixe ד retiré');
    // Une forme écrite à la main (אמרינן) : un mot direct, qui n'est pas son écriture.
    const amrinan = find('אָמְרִינַן');
    assert.ok(amrinan.direct.length >= 1 || amrinan.guess);
    // Une racine à trois lettres : toute la famille compte comme directe, le mot écrit exactement ainsi en premier.
    const root = find('שְׁמַע');
    assert.ok(root.direct.length >= 2);
    assert.strictEqual(root.direct[0].key, 'שמע');
    // Un mot absent, mais dont la racine se devine : une hypothèse, annoncée comme telle.
    const guess = find('בַּעֲרָבִין');
    assert.ok(guess.guess && guess.guess.roots.length >= 1 && guess.direct.length === 0);
    assert.deepStrictEqual(guess.guess.roots, ['ערב']);
    // Un sigle : l'abréviation d'abord.
    const mt = find('מ״ט');
    assert.ok(mt.abbr.length >= 1);
    assert.strictEqual(mt.abbr[0].key, 'מט');
    // Une écriture sans voyelles marche comme avec.
    assert.strictEqual(find('מאי').direct[0].he, 'מַאי');
    // Pas de lettres : rien à chercher.
    assert.strictEqual(find('123'), null);
    assert.strictEqual(find(''), null);
});

test('lookup sur le vrai texte : la plupart des mots d\'un amoud trouvent une fiche ou une hypothèse (couverture indicative)', () => {
    // Les 600 premiers mots de Berakhot 2a-3a : on ne vise pas 100 % (le dictionnaire est volontairement petit), on vérifie que la fonction ne casse jamais.
    const book = read('berakhot');
    const words = [];
    book.pages.slice(0, 3).forEach(p => p.forEach(seg => { let i = 0; const txt = T.parseComment(seg).map(x => x.s).join(''); while (i < txt.length) { const w = T.wordAt(txt, i); if (!w || w.end <= i) { i++; continue; } words.push(w.word); i = w.end; } }));
    assert.ok(words.length > 400);
    let known = 0;
    words.forEach(w => { const r = T.lookup(G, L.normalizeHebrew, w); assert.ok(r, w); if (r.direct.length || r.abbr.length) known++; });
    assert.ok(known / words.length > 0.2, 'au moins un mot sur cinq a une fiche directe');
});

test('résumés : un par ordre, un par traité et par chapitre, courts, sans espace en trop', () => {
    const resume = read('resume');
    const sedarim = index.sedarim.map(s => s.id);
    assert.deepStrictEqual(Object.keys(resume.sedarim).sort(), sedarim.slice().sort());
    const sentence = (s, where) => {
        assert.ok(typeof s === 'string' && s.length >= 40 && s.length <= 200, where + ' : longueur ' + (s || '').length);
        assert.ok(s.trim() === s && !/\s{2,}/.test(s), where + ' : espaces');
        assert.ok(/[.)]$/.test(s), where + ' : finit par un point');
    };
    Object.keys(resume.sedarim).forEach(id => sentence(resume.sedarim[id], 'ordre ' + id));
    Object.keys(resume.tractates).forEach(id => {
        const tr = T.find(index, id);
        assert.ok(tr, id + ' : pas dans l\'index');
        const r = resume.tractates[id];
        sentence(r.book, id);
        assert.strictEqual(r.chapters.length, tr.chapters.length, id + ' : un résumé par chapitre');
        r.chapters.forEach((c, k) => sentence(c, id + ' chapitre ' + (k + 1)));
    });
    assert.ok(resume.tractates.berakhot);
});

test('summaryOf : l\'ordre, le traité et le chapitre ; vide si inconnu', () => {
    const resume = read('resume');
    const s = T.summaryOf(resume, index, 'berakhot', 1);
    assert.ok(s.seder && s.book && s.chapter);
    assert.strictEqual(s.seder, resume.sedarim.zeraim);
    assert.strictEqual(T.summaryOf(resume, index, 'berakhot', 9).chapter, resume.tractates.berakhot.chapters[8]);
    assert.deepStrictEqual(T.summaryOf(resume, index, 'inconnu', 1), { seder: '', book: '', chapter: '' });
    assert.strictEqual(T.summaryOf(null, index, 'berakhot', 1).book, '');
    assert.strictEqual(T.summaryOf(resume, index, 'berakhot', 99).chapter, '');
    // Un traité sans résumé (Bava Kama, pas encore écrit) : la phrase de son ordre seulement.
    if (!resume.tractates['bava-kamma']) {
        const bk = T.summaryOf(resume, index, 'bava-kamma', 1);
        assert.strictEqual(bk.book, '');
        assert.strictEqual(bk.chapter, '');
        assert.strictEqual(bk.seder, resume.sedarim.nezikin);
    }
    // Chabbat : un résumé par chapitre, celui du chapitre 24 est le dernier.
    assert.strictEqual(T.summaryOf(resume, index, 'shabbat', 24).chapter, resume.tractates.shabbat.chapters[23]);
});

test('résumés : les 37 traités ont leur résumé, un par chapitre', () => {
    const resume = read('resume');
    const missing = T.tractates(index).filter(tr => !resume.tractates[tr.id]).map(tr => tr.id);
    assert.deepStrictEqual(missing, []);
    assert.strictEqual(Object.keys(resume.tractates).length, 37);
    assert.strictEqual(Object.values(resume.tractates).reduce((n, r) => n + r.chapters.length, 0), T.tractates(index).reduce((n, tr) => n + tr.chapters.length, 0));
});

test('titres de sugya : références valides, sans chevauchement, dans l\'ordre du texte, titres courts', () => {
    const data = read('sugyot');
    assert.ok(data.tractates && Object.keys(data.tractates).length >= 1);
    Object.keys(data.tractates).forEach(id => {
        const tr = T.find(index, id);
        assert.ok(tr, id + ' : pas dans l\'index');
        const book = read(id);
        let prevEnd = [-1, -1];
        data.tractates[id].forEach((s, k) => {
            const where = id + ' sugya ' + (k + 1) + ' (' + s.from + '–' + s.to + ')';
            const a = T.refOf(tr, s.from), z = T.refOf(tr, s.to);
            assert.ok(a && z, where + ' : référence illisible');
            assert.ok(a.seg >= 0 && a.seg < book.pages[a.page].length, where + ' : segment de début absent');
            assert.ok(z.seg >= 0 && z.seg < book.pages[z.page].length, where + ' : segment de fin absent');
            assert.ok(a.page < z.page || (a.page === z.page && a.seg <= z.seg), where + ' : fin avant le début');
            assert.ok(a.page > prevEnd[0] || (a.page === prevEnd[0] && a.seg > prevEnd[1]), where + ' : chevauche la précédente ou hors d\'ordre');
            prevEnd = [z.page, z.seg];
            assert.ok(typeof s.title === 'string' && s.title.length >= 30 && s.title.length <= 220, where + ' : longueur du titre ' + (s.title || '').length);
            assert.ok(s.title.trim() === s.title && !/\\s{2,}/.test(s.title), where + ' : espaces');
            assert.ok(/[.?)»]$/.test(s.title), where + ' : doit finir par une ponctuation');
        });
    });
});

test('sugyotIn : les sugyot d\'un amoud, celle qui vient d\'avant et celles qui commencent ici', () => {
    const data = read('sugyot');
    const tr = T.find(index, 'bekhorot');
    const p58b = T.pageOf(tr, '58b');
    const here = T.sugyotIn(data, tr, p58b);
    assert.deepStrictEqual(here.map(s => [s.starts, s.continues]), [[-1, true], [3, false]]);   // la 2e finit en 58b:3 ; la 3e commence en 58b:4
    // 57b : la sugya qui vient de 57a:17 (finit en 57b:2), puis trois qui commencent en 57b:3, 57b:6 et 57b:10.
    assert.deepStrictEqual(T.sugyotIn(data, tr, T.pageOf(tr, '57b')).map(s => [s.starts, s.continues]), [[-1, true], [2, false], [5, false], [9, false]]);
    // 2a (premier amoud) : deux sugyot, qui commencent en 2a:1 et en 2a:7 (segment 0 et 6).
    assert.deepStrictEqual(T.sugyotIn(data, tr, 0).map(s => [s.starts, s.continues]), [[0, false], [6, false]]);
    assert.strictEqual(T.sugyotIn(null, tr, p58b).length, 0);
    assert.strictEqual(T.refOf(tr, '99z:1'), null);
});

test('titres de sugya : le Daf Yomi à venir est couvert amoud par amoud (Bekhorot 58a-61a, Arakhin et Temoura 2a-34a, Keritot 2a-28b, Meïla 2a-22a, Tamid 25b-33b, Nidda 2a-73a)', () => {
    const data = read('sugyot');
    const covered = (id, from, to) => {
        const tr = T.find(index, id);
        const out = [];
        for (let p = T.pageOf(tr, from); p <= T.pageOf(tr, to); p++) if (!T.sugyotIn(data, tr, p).length) out.push(T.amoudLabel(tr.start, p));
        return out;
    };
    assert.deepStrictEqual(covered('bekhorot', '58a', '61a'), []);
    assert.deepStrictEqual(covered('arakhin', '2a', '34a'), []);
    assert.deepStrictEqual(covered('temurah', '2a', '34a'), []);
    assert.deepStrictEqual(covered('keritot', '2a', '28b'), []);
    assert.deepStrictEqual(covered('meilah', '2a', '22a'), []);
    assert.deepStrictEqual(covered('tamid', '25b', '33b'), []);
    assert.deepStrictEqual(covered('niddah', '2a', '73a'), []);
    assert.deepStrictEqual(covered('berakhot', '2a', '64a'), []);
    assert.deepStrictEqual(covered('shabbat', '2a', '157b'), []);
    assert.deepStrictEqual(covered('eruvin', '2a', '105a'), []);
    assert.deepStrictEqual(covered('pesachim', '2a', '121b'), []);
    assert.deepStrictEqual(covered('rosh-hashanah', '2a', '35a'), []);
    assert.deepStrictEqual(covered('yoma', '2a', '88a'), []);
    assert.deepStrictEqual(covered('sanhedrin', '2a', '113b'), []);
    assert.deepStrictEqual(covered('sukkah', '2a', '56b'), []);
    assert.deepStrictEqual(covered('beitzah', '2a', '40b'), []);
});

test('michnayot citées : chaque repère tombe sur un segment qui existe et sur une michna qui existe ; le début de la citation reprend celui de la michna', () => {
    const refs = read('michna-ref');
    const MARKS = /[֑-ׇ]/g;
    const words = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(MARKS, '').replace(/־/g, ' ').replace(/[^א-ת\s]/g, ' ').split(/\s+/).filter(Boolean);
    const skel = (w) => w.replace(/[יואה]/g, '');
    const same = (a, b) => a === b || (skel(a).length > 0 && skel(a) === skel(b));
    let total = 0, starts = 0;
    T.tractates(index).forEach(tr => {
        const book = read(tr.id);
        const michna = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'data', 'michna', tr.id + '.json'), 'utf8'));
        const list = refs.tractates[tr.id];
        assert.ok(Array.isArray(list), tr.id + ' : pas de liste');
        let prev = [-1, -1];
        list.forEach(a => {
            const [p, s, c, m, start] = a;
            total++;
            assert.ok(p >= 0 && p < tr.amudim && s >= 0 && s < book.pages[p].length, tr.id + ' : segment absent ' + JSON.stringify(a));
            assert.ok(p > prev[0] || (p === prev[0] && s > prev[1]), tr.id + ' : repères dans le désordre');
            prev = [p, s];
            assert.ok(michna.chapters[c - 1] && typeof michna.chapters[c - 1][m - 1] === 'string', tr.id + ' : michna absente ' + c + ':' + m);
            if (start === 1) {
                starts++;
                const gw = words(book.pages[p][s]).filter(w => w !== 'וכו');
                const g = /^מתני(תין)?$/.test(gw[0]) ? gw.slice(1) : gw;
                const mw = words(michna.chapters[c - 1][m - 1]);
                let k = 0;
                while (k < 3 && k < g.length && same(g[k], mw[k])) k++;
                assert.ok(k >= 3, tr.id + ' ' + T.amoudLabel(tr.start, p) + ':' + (s + 1) + ' → ' + c + ':' + m + ' : le début ne correspond pas');
            }
        });
    });
    assert.ok(total > 1800 && starts > 1500, 'beaucoup de michnayot retrouvées : ' + total + ' repères, ' + starts + ' débuts');
});

test('michnaRefIn et talmudOfMishna : la michna d\'un amoud, et où une michna est citée', () => {
    const refs = read('michna-ref');
    const tr = T.find(index, 'berakhot');
    assert.deepStrictEqual(T.michnaRefIn(refs, tr, 0), [{ seg: 0, c: 1, m: 1, start: true }]);
    assert.deepStrictEqual(T.talmudOfMishna(refs, tr, 1, 2), { page: T.pageOf(tr, '9b'), seg: 8, label: '9b' });
    assert.strictEqual(T.talmudOfMishna(refs, tr, 1, 3).label, '10b');
    assert.strictEqual(T.talmudOfMishna(refs, tr, 9, 99), null);
    assert.deepStrictEqual(T.michnaRefIn(null, tr, 0), []);
    // Méguila : la Guémara suit un autre ordre de chapitres que la Michna (« Bené haïr » vient après « Hakoré omed »).
    const meg = T.find(index, 'megillah');
    assert.ok(T.talmudOfMishna(refs, meg, 4, 1).page < T.talmudOfMishna(refs, meg, 3, 1).page);
});

test('lookup : un mot d\'une expression n\'est pas une fiche du mot ; le sens simple vient du dictionnaire hébreu', () => {
    const S = require('../js/lexiconSuffixCore.js');
    const M = require('../js/michnaLexiconCore.js');
    const find = (w) => T.lookup(G, L.normalizeHebrew, w);
    const plain = (w) => T.plainLookup(M.lookup, S.analyze, w);
    // « יוֹם » n'est pas « jour de sonnerie » : l'expression passe parmi les mots proches, le sens simple est « jour ».
    const yom = find('יוֹם');
    assert.ok(!yom.direct.some(e => e.he === 'יוֹם תְּרוּעָה'));
    assert.ok(yom.near.some(e => e.he === 'יוֹם תְּרוּעָה'));
    assert.strictEqual(plain('יוֹם').entries[0].fr[0], 'jour');
    // Des mots courants sans fiche propre dans la Guémara : plus d'expression hors sujet en guise de réponse.
    ['זֶה', 'הֵם', 'עָלָיו'].forEach(w => assert.strictEqual(find(w).direct.length, 0, w));
    assert.strictEqual(plain('זֶה').entries[0].fr[0], 'ce');
    assert.strictEqual(plain('הֵם').entries[0].fr[0], 'eux');
    assert.strictEqual(plain('עָלָיו').forms[0].fr, 'sur lui');
    // Un mot qui a sa fiche dans la Guémara la garde ; une expression dont c'est le début aussi (מַאי חֲזֵית : « מַאי » reste d'abord « quoi ? »).
    assert.strictEqual(find('מַאי').direct[0].he, 'מַאי');
    assert.strictEqual(find('הוּא').direct[0].he, 'הוּא');
    // Sans dictionnaire, rien ne casse.
    assert.deepStrictEqual(T.plainLookup(null, null, 'זֶה'), { forms: [], entries: [] });
    // Les fiches de la Guémara ne reviennent pas par le dictionnaire hébreu.
    assert.ok(plain('מִינֵּיהּ').entries.every(e => !e.gemara));
});

test('lookup : les noms communs ajoutés (21/12/2026) et leurs formes ont une fiche propre', () => {
    const find = (w) => T.lookup(G, L.normalizeHebrew, w);
    const first = (w) => find(w).direct.map(e => e.fr[0]);
    // Le mot de Berakhot 2b « מִכִּי עָרְבָא שִׁמְשָׁא » : « le soleil s'est couché » (verbe), et le soir (עֶרֶב) s'écrit avec les mêmes consonnes.
    const arva = find('עָרְבָא').direct[0];
    assert.strictEqual(arva.key, 'ערב');
    assert.ok(arva.fr.some(x => /soleil/.test(x)) && arva.fr.some(x => /soir/.test(x)));
    // Des noms courants, avec leurs pluriels et leurs suffixes.
    assert.ok(first('אִשְׁתּוֹ').includes('femme'));
    assert.ok(first('אָבִיו').includes('père'));
    assert.ok(first('יָמִים').includes('jour'));
    assert.ok(first('דְּבָרִים').includes('chose'));
    assert.ok(first('חֲבֵירוֹ').includes('son prochain'));
    assert.ok(first('הַתּוֹרָה').includes('Torah'));
    assert.ok(first('טוּמְאַת').length >= 1);
    assert.ok(first('אוֹמֵר').includes('dire'));
    // « בְּרֵיהּ » est « son fils » (araméen), pas « créature » (בְּרִיָּה).
    assert.deepStrictEqual(find('בְּרֵיהּ').direct.map(e => e.fr[0]), ['son fils']);
    // Aucune fiche n'est écrite deux fois.
    const keys = G.ENTRIES.map(e => e.key);
    assert.strictEqual(new Set(keys).size, keys.length);
});

test('lookup : les verbes conjugués les plus fréquents (21/12/2026) ont une fiche propre', () => {
    const find = (w) => T.lookup(G, L.normalizeHebrew, w);
    const he = (w) => find(w).direct.map(e => e.he);
    assert.ok(he('קָאָמַר').includes('אָמַר'));         // « il dit » (קא + אמר)
    assert.ok(he('תֵּימָא').includes('אָמַר'));         // « tu dis »
    assert.ok(he('קָתָנֵי').includes('תָּנֵי'));        // « il enseigne »
    assert.ok(he('עָסְקִינַן').includes('עָסַק'));      // « nous traitons »
    assert.ok(he('מַשְׁכַּחַתְּ').includes('שְׁכַח'));  // « tu trouves (le cas) »
    assert.ok(he('אוֹכֵל').includes('אֲכַל'));
    assert.ok(he('אֵינוֹ').includes('אֵינוֹ'));
    assert.ok(he('נִינְהוּ').includes('נִינְהוּ'));
    assert.ok(he('אֵיתִיבֵיהּ').includes('מוֹתִיב'));
    // Relecture du rabbin (21/12/2026) : un emprunt au grec et des rapprochements discutés n'ont pas de racine.
    const root = (w) => G.ENTRIES.find(e => e.he === w).root;
    assert.strictEqual(root('פַּרְהֶסְיָא'), null);
    assert.strictEqual(root('בְּרֵיהּ'), null);
    ['בֶּן', 'בַּת', 'יָד', 'שֵׁם'].forEach(w => assert.strictEqual(root(w), null, w));
    assert.ok(!G.ENTRIES.some(e => e.forms.includes('צהרימ')), 'forme avec mem non final');
});

test('un mot sans voyelles : ses lectures, de la plus fréquente à la moins fréquente (השמש : le soleil d’abord)', () => {
    const data = require('../js/talmudLecturesData.js').TEXT;
    const C = require('../js/commonWordsCore.js');
    const first = w => C.whole(T.readingsOf(data, w)[0])[0].fr[0];
    assert.strictEqual(first('השמש'), 'soleil');
    assert.strictEqual(first('שמש'), 'soleil');
    assert.strictEqual(T.readingsOf(data, 'מן')[0], 'מִן');
    assert.strictEqual(T.readingsOf(data, 'שבת')[0], 'שַׁבָּת');
    assert.deepStrictEqual(T.readingsOf(data, 'שַׁמֵּשׁ'), [], 'un mot vocalisé se lit tel qu’il est écrit');
    assert.strictEqual(C.peeled('השמש')[0].fr[0], 'soleil');
});

test('mots hébreux des commentaires : le sens courant avant l’homographe araméen ou le préfixe retiré à tort (אורו : « sa lumière »)', () => {
    const data = require('../js/talmudLecturesData.js').TEXT;
    const C = require('../js/commonWordsCore.js');
    const first = w => C.whole(T.readingsOf(data, w)[0] || w)[0].fr[0];
    assert.strictEqual(first('אורו'), 'sa lumière');
    assert.strictEqual(first('סברה'), 'raisonnement, logique');
    assert.strictEqual(first('כבה'), 'il s’est éteint');
    assert.strictEqual(first('כבודי'), 'mon honneur');
    assert.strictEqual(first('העריב'), 'le soir est venu, (le soleil) s’est couché');
    assert.ok(C.whole('אוֹרוֹ')[0].fr.some(f => f.startsWith('ils ont enseigné')), 'le sens araméen de la Guémara reste proposé');
});

test('dafSugyot : les sujets d\'un daf, sans l\'index ; une sugya venue du daf précédent s\'ouvre au début de celui-ci', () => {
    const data = { tractates: { temurah: [
        { from: '2a:1', to: '3a:4', title: 'A' }, { from: '3b:15', to: '4a:2', title: 'B' }, { from: '4a:3', to: '4b:13', title: 'C' }, { from: '4b:14', to: '6b:9', title: 'D' }, { from: '14a:1', to: '14b:2', title: 'E' }
    ] } };
    const C = require('../js/talmudCore.js');
    assert.deepStrictEqual(C.dafSugyot(data, 'temurah', 4), [
        { title: 'B', label: '4a', seg: 0, carried: true }, { title: 'C', label: '4a', seg: 2, carried: false }, { title: 'D', label: '4b', seg: 13, carried: false }]);
    assert.deepStrictEqual(C.dafSugyot(data, 'temurah', 5).map(s => s.title), ['D']);
    assert.deepStrictEqual(C.dafSugyot(data, 'inconnu', 4), []);
    assert.deepStrictEqual(C.dafSugyot(null, 'temurah', 4), []);
});

test('sugyotAll : tous les titres livrés mènent à un amoud et à un segment qui existent, et chaque daf d\'un traité a au moins un sujet', () => {
    const fs = require('node:fs'), path = require('node:path');
    const C = require('../js/talmudCore.js');
    const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'talmud', f), 'utf8'));
    const data = read('sugyot.json'), index = read('index.json');
    const all = C.sugyotAll(data, index);
    assert.strictEqual(all.length, Object.values(data.tractates).reduce((n, l) => n + l.length, 0));
    C.tractates(index).forEach(tr => {
        const pages = read(tr.id + '.json').pages;
        all.filter(s => s.id === tr.id).forEach(s => assert.ok(pages[C.pageOf(tr, s.label)][s.seg] !== undefined, tr.id + ' ' + s.label + ':' + (s.seg + 1)));
        const last = parseInt(C.amoudLabel(tr.start, tr.amudim - 1), 10), first = parseInt(C.amoudLabel(tr.start, 0), 10);
        for (let d = first; d <= last; d++) assert.ok(C.dafSugyot(data, tr.id, d).length, tr.id + ' ' + d);
    });
});

test('Daf Yomi : le bouton « Marquer comme lu » va au bas du b, ou du a quand le traité s’arrête là', () => {
    const tr = { id: 'berakhot', start: '2a', amudim: 4 };   // 2a, 2b, 3a, 3b
    const key = 0;   // berakhot
    assert.strictEqual(T.dafYomiEnd(tr, { id: key, daf: 3 }), 3);
    assert.strictEqual(T.dafYomiEnd({ id: 'berakhot', start: '2a', amudim: 3 }, { id: key, daf: 3 }), 2);
    assert.strictEqual(T.dafYomiEnd(tr, { id: key, daf: 4 }), -1);
    assert.strictEqual(T.dafYomiEnd({ id: 'autre', start: '2a', amudim: 4 }, { id: key, daf: 3 }), -1);
    assert.strictEqual(T.dafYomiEnd(tr, null), -1);
});
