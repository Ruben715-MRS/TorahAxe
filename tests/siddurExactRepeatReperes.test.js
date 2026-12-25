const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const sounds = require('../js/siddurSoundsCore.js');

const root = path.join(__dirname, '..');
const scripts = ['chaharit', 'minha-arvit'].map(name =>
    fs.readFileSync(path.join(root, 'assets', 'siddur', name + '-reperes.js'), 'utf8'));
const [morning, direct, shared, aligned, repeats, verifiedDirect] = vm.runInNewContext(scripts.join('\n') +
    '; [SD_WEEKDAY_MARKS, SD_SERVICE_DIRECT_MARKS, SD_SHARED_SERVICE_MARKS, SD_ALIGNED_SERVICE_MARKS, SD_EXACT_SIDDUR_REPEAT_MARKS, SD_MAGUEN_NEW_DIRECT_MARKS]');
const raw = (id, index) => require('../data/siddur/' + id + '.json').segments[index];
const canon = text => text.replace(/<[^>]*>/g, '').trim().replace(/\s+/gu, ' ').normalize('NFC');

test('les carrés gris des reprises séfarades viennent uniquement d’un texte identique relu dans Maguen Avot', () => {
    for (const [id, segments] of Object.entries(repeats)) {
        for (const [index, spec] of Object.entries(segments)) {
            const key = id + '/' + index;
            const [origin, from, sourceIndex] = spec.repeatedFrom;
            assert.notEqual(id, from, key);
            const sources = { morning, direct, maguen: verifiedDirect };
            assert.ok(Object.hasOwn(sources, origin), key);
            assert.notEqual(from, 'pourim-meguila', key);
            assert.ok(from !== 'minha-qorbanot' || sourceIndex !== 1, key);
            const source = sources[origin][from][sourceIndex];
            assert.ok(!source.office && source.marks.length, key);
            for (const existing of [morning, direct, shared, aligned, verifiedDirect]) {
                assert.equal(existing[id]?.[index], undefined, key);
            }
            const txt = raw(id, index);
            const sourceText = raw(from, sourceIndex);
            assert.equal(canon(txt), canon(sourceText), key);
            const words = sounds.pointedWords(txt);
            assert.deepEqual(words, sounds.pointedWords(sourceText), key);
            assert.equal(sounds.readingFingerprint(words), spec.fingerprint, key);
            assert.deepEqual(spec.marks, source.marks, key);
            for (const [word, letter] of spec.marks) {
                assert.match(words[word].match(/[א-ת]\p{M}*/gu)[letter], /[ְָ]/u, key);
            }
        }
    }
});

test('Chabbat et fêtes réemploient les témoins directs sans reprendre le Kaddich ambigu', () => {
    const lot = Object.values(repeats).flatMap(Object.values).filter(spec => spec.repeatedFrom[0] === 'maguen' && spec !== repeats['arvit-amida'][51]);
    assert.equal(lot.length, 18);
    assert.equal(lot.reduce((n, spec) => n + spec.marks.length, 0), 211);
    assert.equal(repeats['chabbat-kabbalat']?.[32], undefined);
    assert.equal(repeats['chabbat-mo-ketoret']?.[11], undefined);
    assert.equal(repeats['rh-ketoret']?.[11], undefined);
});

test('Yéhi chem d’Arvit reprend les voyelles vérifiées, sans modifier la graphie du 9 Av', () => {
    const arvit = repeats['arvit-amida'][51];
    assert.equal(arvit.repeatedFrom.join('/'), 'maguen/rh-moussaf/43');
    assert.equal(arvit.marks.length, 9);
    assert.equal(repeats['tichabav-chacharit-chema-israel'][1], undefined);
});

test('la reprise n’annote pas le texte non concordant des fêtes ou des prières hors contexte', () => {
    assert.ok(repeats['rh-ketoret'] && repeats['chabbat-ch-pessoukei']);
    assert.equal(repeats['regalim-amida']?.[7], undefined);
    assert.equal(repeats['pourim-meguila'], undefined);
});

test('Avant Havdala : le piyout relu conserve les divergences et chaque repère est dans son bloc', () => {
    const id = 'chabbat-avant-havdala';
    const piyyut = verifiedDirect[id];
    assert.deepEqual(Object.keys(piyyut).map(Number), [3,4,5,6,7,8,9,10,11,12,13,15,16,17,19,20,22,23,24]);
    assert.equal(Object.values(piyyut).reduce((sum, spec) => sum + spec.marks.length, 0), 135);
    for (const index of Object.keys(piyyut)) {
        for (const table of [morning, direct, shared, aligned, repeats]) {
            assert.equal(table[id]?.[index], undefined);
        }
    }
    const words = sounds.pointedWords(raw(id, 12));
    assert.equal(words[17], 'בַּשָּׁלוֹם');
    assert.ok(!piyyut[12].marks.some(([word]) => word === 17));
    assert.equal(JSON.stringify(piyyut[10].marks), '[[4,0],[4,2],[5,0],[7,0],[9,0],[9,2]]');
    assert.equal(piyyut[15].marks.length, 32);
    assert.ok(!piyyut[15].marks.some(([word]) => [19, 24, 34].includes(word)));
    assert.equal(piyyut[16].marks.length, 12);
    assert.equal(piyyut[17].marks.length, 20);
    assert.equal(piyyut[19].marks.length, 12);
    assert.equal(piyyut[20].marks.length, 13);
    const verses = sounds.pointedWords(raw(id, 17));
    assert.equal(verses[35], 'נָשׂאוּ');
    assert.ok(!piyyut[17].marks.some(([word]) => word === 35));
});

test('Havdala : Koumi ori est passé avec le piyout d’avant la Havdala, et l’entrée est celle du siddour de référence', () => {
    const words = sounds.pointedWords(raw('chabbat-avant-havdala', 24));
    const marks = verifiedDirect['chabbat-avant-havdala'][24].marks;
    assert.deepEqual(Array.from(marks, ([word, letter]) => [words[word], letter]), [
        ['יְכַסֶּה', 0], ['לְאֻמִּים', 0], ['וְעָלַיִךְ', 0],
    ]);
    for (const table of [morning, direct, shared, aligned, repeats]) {
        for (const index of [1, 2, 3, 7]) assert.equal(table['chabbat-havdala']?.[index], undefined);
    }
    assert.equal(verifiedDirect['chabbat-havdala'][1], undefined);      // la consigne de la coupe
    assert.equal(JSON.stringify(verifiedDirect['chabbat-havdala'][2].marks), '[[1,0],[4,0],[5,0]]');
    assert.equal(verifiedDirect['chabbat-havdala'][7].marks.length, 19);
    assert.equal(JSON.stringify(verifiedDirect['chabbat-havdala'][4].marks), '[[3,1]]');
});

test('Havdala : les chévas confirmés du vin et du feu correspondent aux bons mots', () => {
    const havdala = verifiedDirect['chabbat-havdala'];
    for (const [index, word] of [[9, 'פְּרִי'], [13, 'מְאוֹרֵי']]) {
        assert.equal(sounds.pointedWords(raw('chabbat-havdala', index))[7], word);
        assert.equal(JSON.stringify(havdala[index].marks), '[[7,0]]');
        for (const table of [morning, direct, shared, aligned, repeats]) {
            assert.equal(table['chabbat-havdala']?.[index], undefined);
        }
    }
    assert.equal(havdala[16], undefined);
});

test('Havdala : les chévas confirmés des parfums et de la séparation restent ancrés au texte source', () => {
    const havdala = verifiedDirect['chabbat-havdala'];
    const specs = [
        [11, [[10, 'בְשָׂמִים']]],
        [14, [[9, 'לְחוֹל'], [12, 'לְחֹשֶׁךְ'], [19, 'לְשֵׁשֶׁת'], [20, 'יְמֵי'], [28, 'לְחוֹל']]],
    ];
    for (const [index, points] of specs) {
        const words = sounds.pointedWords(raw('chabbat-havdala', index));
        assert.deepEqual(points.map(([word]) => words[word]), points.map(([, expected]) => expected));
        assert.equal(JSON.stringify(havdala[index].marks), JSON.stringify(points.map(([word]) => [word, 0])));
        for (const table of [morning, direct, shared, aligned, repeats]) {
            assert.equal(table['chabbat-havdala']?.[index], undefined);
        }
    }
    assert.equal(sounds.pointedWords(raw('chabbat-havdala', 14))[15], 'לָעַמִּים');
});

test('les chévas et kamats observés à Hanouka et à Roch Hodech pointent aux voyelles d’origine, sans étendre les variantes', () => {
    const lights = verifiedDirect['hanouka-allumage'];
    assert.ok(lights[2].marks.some(([word, letter]) => word === 24 && letter === 0));  // forme commune entre les versions
    assert.ok(!lights[2].marks.some(([word]) => word === 65));                         // voyelle absente dans cette version hébraïque
    assert.ok(lights[9].marks.some(([word, letter]) => word === 51 && letter === 2));  // vérifié dans le psaume d’allumage lui-même
    assert.ok(!lights[9].marks.some(([word, letter]) => word === 31 && letter === 0));  // pas de kamats ambigu
    assert.equal(verifiedDirect['hanouka-maoz-tsour'][8], undefined);
    assert.deepEqual(Array.from(lights[3].marks, pair => Array.from(pair)), [[7,1],[8,0],[9,0],[10,0]]);
    assert.ok(lights[8].marks.some(([word, letter]) => word === 6 && letter === 0));
    assert.ok(!lights[8].marks.some(([word, letter]) => word === 7 && letter === 2));
    for (const index of [4, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24]) {
        assert.equal(canon(raw('rh-hallel', index)), canon(raw('hm-hallel', index)));
        assert.strictEqual(verifiedDirect['rh-hallel'][index], verifiedDirect['hm-hallel'][index]);
    }
    for (const index of [20, 21]) assert.equal(verifiedDirect['rh-hallel'][index].marks.length, 0);
    assert.equal(Object.keys(verifiedDirect['rh-hallel']).length, 18);
    const ps117 = verifiedDirect['rh-hallel'][13].marks;
    assert.deepEqual(Array.from(ps117, pair => Array.from(pair)), [[0,1],[3,0],[5,1],[6,0],[14,0],[15,1]]);
    for (const index of [5, 23, 28, 33]) assert.equal(verifiedDirect['rh-moussaf'][index].marks.length, 0);
    const hanoukaSource = raw('chacharit-amida', 48);
    const hanoukaTarget = raw('rh-moussaf', 20);
    assert.equal(canon(hanoukaSource).replace(/^בחנוכה אומרים: /u, ''), canon(hanoukaTarget));
    const sourceWords = sounds.pointedWords(hanoukaSource);
    const targetWords = sounds.pointedWords(hanoukaTarget);
    assert.equal(targetWords.length, 99);
    assert.deepEqual(sourceWords.map((_, i) => i).filter(i =>
        targetWords.every((word, j) => word === sourceWords[i + j])), [2]);
    for (const other of [morning, direct, shared, aligned, repeats]) {
        assert.equal(other['rh-moussaf']?.[20], undefined);
    }
    const hanoukaSpec = verifiedDirect['rh-moussaf'][20];
    assert.equal(hanoukaSpec.marks.length, 40);
    assert.equal(JSON.stringify(hanoukaSpec.marks), JSON.stringify(
        morning['chacharit-amida'][48].marks.map(([word, letter]) => [word - 2, letter])));
    const yehiSource = raw('minha-amida', 106);
    assert.equal(canon(yehiSource).replace(/ ויאמר החזן קדיש תתקבל$/u, ''), canon(raw('rh-moussaf', 43)));
    assert.deepEqual(sounds.pointedWords(yehiSource).slice(0, 29), sounds.pointedWords(raw('rh-moussaf', 43)));
    assert.equal(verifiedDirect['rh-moussaf'][43].marks.length, 9);
    assert.equal(JSON.stringify(verifiedDirect['rh-moussaf'][43].marks), JSON.stringify(direct['minha-amida'][106].marks));
    const moussaf = verifiedDirect['rh-moussaf'][13].marks;
    assert.ok(moussaf.some(([word, letter]) => word === 41 && letter === 2));
    assert.ok(moussaf.some(([word, letter]) => word === 34 && letter === 1)); // kamats confirmé, chéva absent du texte
    assert.ok(moussaf.some(([word, letter]) => word === 43 && letter === 1));
    assert.ok(!moussaf.some(([word, letter]) => word === 34 && letter === 0));
    for (const [id, segments] of Object.entries(verifiedDirect)) {
        for (const [index, spec] of Object.entries(segments)) {
            const words = sounds.pointedWords(raw(id, index));
            assert.equal(spec.fingerprint, sounds.readingFingerprint(words), id + '/' + index);
            assert.equal(new Set(spec.marks.map(String)).size, spec.marks.length);
            for (const [word, letter] of spec.marks) {
                const sign = words[word].match(/[א-ת]\p{M}*/gu)[letter];
                const katanHallel = new Set(["5.24.0","9.41.0","11.71.1","11.72.0","12.3.0","12.17.1","12.47.1","18.31.0","18.59.0","13.3.0","13.6.0","24.3.0"]);
                const confirmedHallelKamats = (id === 'rh-hallel' || id === 'hm-hallel') && katanHallel.has([index, word, letter].join('.'));
                const confirmedMoussafKamats = id === 'rh-moussaf' && ["10.6.1","11.16.0","13.34.1","13.43.1","8.44.0","9.5.1","20.82.0","21.10.1","35.11.0","40.9.0","43.16.0","43.27.1"].includes([index, word, letter].join('.'));
                const confirmedHavdalaKamats = (id === 'chabbat-havdala' && ['7.19.1', '7.33.1'].includes([index, word, letter].join('.')))
                    || (id === 'chabbat-avant-havdala' && ['19.12.1', '20.42.2'].includes([index, word, letter].join('.')));      // bekhol, lekhol, mikol, oulkhol
                assert.match(sign, confirmedHavdalaKamats || confirmedHallelKamats || confirmedMoussafKamats ? /ָ/u : /ְ/u);
            }
        }
    }
});
