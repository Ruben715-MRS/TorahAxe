const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const sounds = require('../js/siddurSoundsCore.js');

test('chaque reprise de Minha ou Arvit garde tous les mots, les consonnes et les voyelles de la source relue', () => {
    const root = path.join(__dirname, '..');
    const scripts = ['chaharit', 'minha-arvit'].map(name =>
        fs.readFileSync(path.join(root, 'assets', 'siddur', name + '-reperes.js'), 'utf8')
    );
    const [morning, services] = vm.runInNewContext(scripts.join('\n') + '; [SD_WEEKDAY_MARKS, SD_SHARED_SERVICE_MARKS]');
    const sections = id => require('../data/siddur/' + id + '.json').segments;
    const sources = new Map();
    for (const [id, segments] of Object.entries(morning)) {
        for (const [n, spec] of Object.entries(segments)) sources.set(spec, sections(id)[n]);
    }
    for (const [id, segments] of Object.entries(services)) {
        for (const [n, spec] of Object.entries(segments)) {
            const raw = sections(id)[n];
            assert.deepEqual(sounds.pointedWords(raw), sounds.pointedWords(sources.get(spec)), id + '/' + n);
            const words = sounds.pointedWords(raw);
            assert.equal(sounds.readingFingerprint(words), spec.fingerprint);
            for (const [word, letter] of spec.marks) {
                const cluster = words[word].match(/[א-ת]\p{M}*/gu)[letter];
                assert.match(cluster, /[ְָ]/u);
            }
        }
    }
});

test('les relevés directs gardent les voyelles de TorahAxe et distinguent les reprises de Barékhou', () => {
    const root = path.join(__dirname, '..');
    const scripts = ['chaharit', 'minha-arvit'].map(name =>
        fs.readFileSync(path.join(root, 'assets', 'siddur', name + '-reperes.js'), 'utf8')
    );
    const [direct, shared] = vm.runInNewContext(scripts.join('\n') + '; [SD_SERVICE_DIRECT_MARKS, SD_SHARED_SERVICE_MARKS]');
    for (const [id, sections] of Object.entries(direct)) {
        for (const [n, spec] of Object.entries(sections)) {
            assert.equal(shared[id]?.[n], undefined);
            const words = sounds.pointedWords(require('../data/siddur/' + id + '.json').segments[n]);
            assert.equal(spec.fingerprint, sounds.readingFingerprint(words));
            assert.equal(new Set(spec.marks.map(String)).size, spec.marks.length);
            for (const [w, l] of spec.marks) assert.match(words[w].match(/[א-ת]\p{M}*/gu)[l], /[ְָ]/u);
        }
    }
    const contains = (spec, word, letter) => spec.marks.some(([w, l]) => w === word && l === letter);
    assert.ok(contains(direct['arvit-barekhou'][7], 4, 0));
    assert.ok(!contains(direct['arvit-barekhou'][7], 9, 0));
    assert.ok(contains(direct['arvit-chema'][2], 16, 0));
    assert.ok(!contains(direct['arvit-chema'][2], 16, 1));
    const psalm121 = direct['arvit-amida'][66];
    assert.equal(psalm121.marks.length, 11);
    assert.ok(contains(psalm121, 43, 2));
    assert.ok(contains(psalm121, 50, 2));
    assert.ok(!contains(psalm121, 46, 2));
    assert.ok(contains(direct['minha-amida'][73], 3, 0));
    assert.equal(direct['minha-amida'][74].marks.length, 0);
    assert.equal(direct['minha-amida'][76].marks.length, 0);
    for (const n of [9, 10]) {
        assert.ok(contains(direct['arvit-barekhou'][n], 4, 1));
        assert.ok(contains(direct['arvit-barekhou'][n], 5, 0));
    }
});

test('les deux Kaddich Titqabal d’Arvit suivent le même texte malgré leur découpage', () => {
    const root = path.join(__dirname, '..');
    const scripts = ['chaharit', 'minha-arvit'].map(name =>
        fs.readFileSync(path.join(root, 'assets', 'siddur', name + '-reperes.js'), 'utf8')
    );
    const [shared, direct] = vm.runInNewContext(scripts.join('\n') + '; [SD_SHARED_SERVICE_MARKS, SD_SERVICE_DIRECT_MARKS]');
    const segments = require('../data/siddur/arvit-amida.json').segments;
    const words = [];
    const marks = [];
    for (const n of [62, 63, 64, 65]) {
        for (const [w, l] of shared['arvit-amida'][n].marks) marks.push([words.length + w, l]);
        words.push(...sounds.pointedWords(segments[n]));
    }
    assert.deepEqual(words, sounds.pointedWords(segments[53]));
    assert.deepEqual(marks, Array.from(direct['arvit-amida'][53].marks, pos => Array.from(pos)));
});

test('les reprises de fête distinguent Minha, Arvit et les ouvertures du même texte hors de ces deux offices', () => {
    const scripts = ['chaharit', 'minha-arvit'].map(name =>
        fs.readFileSync(path.join(__dirname, '..', 'assets', 'siddur', name + '-reperes.js'), 'utf8')
    );
    const table = vm.runInNewContext(scripts.join('\n') + '; sdAlignedServiceMarks');
    const id = 'regalim-amida';
    for (const ids of [[id], ['chabbat-ch-chema', id]]) assert.equal(table(id, ids), undefined);
    const evening = table(id, ['chabbat-arvit-barekhou', id]);
    for (const achre of ['minha-achre', 'chabbat-mi-achre']) {
        const afternoon = table(id, [achre, id]);
        assert.ok(afternoon[7] && afternoon[34] && afternoon[57]);
        assert.equal(afternoon[67], undefined);
        assert.equal(afternoon[68], undefined);
        assert.equal(afternoon[31], evening[31]);
    }
    assert.ok(evening[67] && evening[68]);
    for (const n of [7, 34, 57, 39, 41]) assert.equal(evening[n], undefined);
    const chema = table('chabbat-arvit-chema', []);
    assert.equal(chema[9].marks.length, 0);
    assert.ok(chema[10].marks.some(([w, l]) => w === 1 && l === 0));
});
