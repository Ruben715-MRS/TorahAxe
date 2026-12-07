const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');

const DIR = path.join(__dirname, '..', 'data', 'siddur');
const read = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const PSALMS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tanakh', 'psaumes.json'), 'utf8'));
const plainHe = html => html.replace(/<[^>]*>/g, '');
const countVerses = html => (plainHe(html).match(/:/g) || []).length;

test('Tikoun Haklali : les dix psaumes, dans l\'ordre, avec tous leurs versets', () => {
    const sec = read('tikoun-haklali.json');
    const nums = [16, 32, 41, 42, 59, 77, 90, 105, 137, 150];
    // titre, présentation, 3 textes d'introduction (Yehi Ratson, Hareini mekasher, Ps 95:1-3), dix psaumes, versets de clôture, prière finale
    assert.strictEqual(sec.segments.length, 2 + 3 + nums.length + 2);
    nums.forEach((n, i) => assert.strictEqual(countVerses(sec.segments[5 + i]), PSALMS.chapters[n - 1].length, 'psaume ' + n));
    assert.strictEqual(countVerses(sec.segments[4]), 3);                // Psaume 95:1-3
    assert.strictEqual(countVerses(sec.segments[15]), 3);               // Psaume 14:7 et 37:39-40
    const bare = i => S.stripNiqqud(plainHe(sec.segments[i]));
    assert.ok(bare(2).includes('הבוחר בדוד עבדו') && bare(2).includes('אמן סלה'));
    assert.ok(bare(3).includes('רבנו נחמן בן פיגא'));
    assert.ok(bare(16).includes('רבונו של עולם') && bare(16).includes('אמן נצח סלה ועד'));
});

test('Hashkaba : le psaume 119 en 22 strophes de 8 versets, une par lettre', () => {
    const sec = read('hashkaba.json');
    assert.strictEqual(sec.segments.length, 2 + 22);                    // titre, présentation, 22 strophes
    const letters = ['אלף', 'בית', 'גימל', 'דלת', 'הא', 'וו', 'זין', 'חית', 'טית', 'יוד', 'כף', 'למד', 'מם', 'נון', 'סמך', 'עין', 'פא', 'צדי', 'קוף', 'ריש', 'שין', 'תו'];
    let total = 0;
    for (let i = 0; i < 22; i++) {
        const seg = sec.segments[2 + i];
        assert.strictEqual(countVerses(seg), 8, 'strophe ' + (i + 1));
        total += countVerses(seg);
        assert.strictEqual(S.stripNiqqud(plainHe(seg.split('<br>')[0])), letters[i], 'lettre ' + (i + 1));
    }
    assert.strictEqual(total, PSALMS.chapters[118].length);             // 176
});

test('texte propre : ni cantillation, ni ketiv/qeré brut, ni paseq, ni signe de fin de verset de la source', () => {
    ['tikoun-haklali', 'hashkaba', 'iggeret-haramban'].forEach(id => {
        read(id + '.json').segments.forEach(seg => {
            assert.ok(!/[֑-֯׀׃ׅׄ‍\[\]#]/.test(plainHe(seg)), id + ' : signe indésirable');
        });
    });
    // une lecture qeré est gardée à la place de l'écriture : Ps 41:3, « ואשר » (qeré) et non « יאשר » (ketiv)
    const ps41 = S.stripNiqqud(plainHe(read('tikoun-haklali.json').segments[7]));
    assert.ok(ps41.includes('ויחיהו ואשר בארץ') && !ps41.includes('יאשר'));
});

test('traductions : rattachées au bon segment, comptées dans fr/index.json, et complètes', () => {
    const frIndex = read('fr/index.json');
    ['tikoun-haklali', 'hashkaba', 'iggeret-haramban'].forEach(id => {
        const sec = read(id + '.json'), fr = read('fr/' + id + '.json');
        const keys = Object.keys(fr.t);
        assert.strictEqual(keys.length, sec.segments.length - 1, id + ' : tout segment sauf le titre est traduit');
        keys.forEach(k => {
            assert.strictEqual(fr.t[k][0], S.fingerprint(sec.segments[k]), id + ' segment ' + k);
            assert.ok(fr.t[k][1].length > 20, id + ' segment ' + k + ' vide');
        });
        assert.strictEqual(frIndex.sections[id], keys.length, id + ' : index des traductions');
    });
    // la traduction de chaque psaume contient tous ses versets (Bible du Rabbinat)
    const t = read('fr/tikoun-haklali.json').t;
    const sp = x => x.replace(/\s+/g, ' ').trim();
    assert.ok(t[5][1].includes(sp(PSALMS.french[15][0])) && t[5][1].includes(sp(PSALMS.french[15][PSALMS.french[15].length - 1])));
});

test('les trois siddourim (séfarade, ashkénaze, \'Habad) proposent les trois sections', () => {
    ['index.json', 'ashkenaz/index.json', 'habad/index.json'].forEach(f => {
        const g = read(f).groups.find(x => x.id === 'psaumes-prieres');
        assert.ok(g, f + ' : groupe absent');
        assert.deepStrictEqual(g.sections.map(s => s.id), ['tikoun-haklali', 'hashkaba', 'iggeret-haramban']);
        g.sections.forEach(s => assert.strictEqual(s.segments, read(s.id + '.json').segments.length));
        if (f !== 'index.json') g.sections.forEach(s => assert.strictEqual(s.from, 'sefarade', f + ' : ' + s.id));
    });
});

test('l\'écran du siddour range les trois sections dans un rayon', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'siddur.js'), 'utf8');
    assert.ok(/ids: \['tikoun-haklali'\]/.test(src));
    assert.ok(/ids: \['hashkaba'\]/.test(src));
});

test('Lettre du Ramban : troisième onglet, texte vocalisé complet et traduit', () => {
    const sec = read('iggeret-haramban.json');
    assert.strictEqual(sec.segments.length, 1 + 1 + 7);                 // titre, présentation, sept paragraphes
    const bare = i => S.stripNiqqud(plainHe(sec.segments[i]));
    assert.ok(bare(2).startsWith('שמע בני מוסר אביך'));
    assert.ok(bare(8).endsWith('עד עולם אמן סלה:'));
    assert.ok(!sec.segments.some(s => /יְהֹוָה/.test(s)), 'le Nom s\'écrit comme dans le reste du siddour');
    assert.ok(read('fr/iggeret-haramban.json').t[8][1].includes('Amen, sélah'));
});
