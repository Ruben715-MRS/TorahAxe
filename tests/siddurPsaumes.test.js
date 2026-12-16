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

const NUMS = [16, 32, 41, 42, 59, 77, 90, 105, 137, 150];
const TIKOUN_IDS = ['tikoun-haklali-intention'].concat(NUMS.map(n => 'tikoun-haklali-' + n), ['tikoun-haklali-lecture', 'tikoun-haklali-fin']);
const ALL_IDS = TIKOUN_IDS.concat(['hashkaba', 'iggeret-haramban']);

test('Tikoun Haklali : un onglet par texte, les dix psaumes dans l\'ordre avec tous leurs versets', () => {
    // intention (présentation, Yehi Ratson, Hareini mekasher, Ps 95:1-3), dix psaumes, versets d'après la lecture, prière finale
    assert.strictEqual(read('index.json').groups.find(g => g.id === 'tikoun-haklali').sections.length, 13);
    const intention = read('tikoun-haklali-intention.json');
    assert.strictEqual(intention.segments.length, 1 + 4);
    assert.strictEqual(countVerses(intention.segments[4]), 3);          // Psaume 95:1-3
    const bareOf = (sec, i) => S.stripNiqqud(plainHe(sec.segments[i]));
    assert.ok(bareOf(intention, 2).includes('הבוחר בדוד עבדו') && bareOf(intention, 2).includes('אמן סלה'));
    assert.ok(bareOf(intention, 3).includes('רבנו נחמן בן פיגא'));
    NUMS.forEach(n => {
        const sec = read('tikoun-haklali-' + n + '.json');
        assert.strictEqual(sec.segments.length, 2, 'psaume ' + n);
        assert.strictEqual(sec.fr, 'N°' + (NUMS.indexOf(n) + 1) + '\u00a0: Psaume ' + n);
        assert.strictEqual(countVerses(sec.segments[1]), PSALMS.chapters[n - 1].length, 'psaume ' + n);
    });
    assert.strictEqual(countVerses(read('tikoun-haklali-lecture.json').segments[1]), 3);   // Psaume 14:7 et 37:39-40
    const fin = read('tikoun-haklali-fin.json');
    assert.ok(bareOf(fin, 1).includes('רבונו של עולם') && bareOf(fin, 1).includes('אמן נצח סלה ועד'));
    assert.ok(!fs.existsSync(path.join(DIR, 'tikoun-haklali.json')), 'l\'ancien fichier unique est retiré');
});

test('Hashkaba : le psaume 119 en 22 strophes de 8 versets, une par lettre', () => {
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

test('texte propre : ni cantillation, ni ketiv/qeré brut, ni paseq, ni signe de fin de verset de la source', () => {
    ALL_IDS.forEach(id => {
        read(id + '.json').segments.forEach(seg => {
            assert.ok(!/[֑-֯׀׃ׅׄ‍\[\]#]/.test(plainHe(seg)), id + ' : signe indésirable');
        });
    });
    // une lecture qeré est gardée à la place de l'écriture : Ps 41:3, « ואשר » (qeré) et non « יאשר » (ketiv)
    const ps41 = S.stripNiqqud(plainHe(read('tikoun-haklali-41.json').segments[1]));
    assert.ok(ps41.includes('ויחיהו ואשר בארץ') && !ps41.includes('יאשר'));
});

test('traductions : rattachées au bon segment, comptées dans fr/index.json, et complètes', () => {
    const frIndex = read('fr/index.json');
    ALL_IDS.forEach(id => {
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
    const t = read('fr/tikoun-haklali-16.json').t;
    const sp = x => x.replace(/\s+/g, '');
    const tt = sp(t[1][1]);
    assert.ok(tt.includes(sp(PSALMS.french[15][0])) && tt.includes(sp(PSALMS.french[15][PSALMS.french[15].length - 1])));
});

test('les trois siddourim (séfarade, ashkénaze, \'Habad) proposent les trois textes, en trois groupes', () => {
    const attendu = { 'tikoun-haklali': TIKOUN_IDS, 'hashkaba': ['hashkaba'], 'iggeret-haramban': ['iggeret-haramban'] };
    ['index.json', 'ashkenaz/index.json', 'habad/index.json'].forEach(f => {
        const groups = read(f).groups;
        assert.ok(!groups.some(g => g.id === 'psaumes-prieres'), f + ' : l\'ancien groupe unique subsiste');
        Object.keys(attendu).forEach(gid => {
            const g = groups.find(x => x.id === gid);
            assert.ok(g, f + ' : groupe ' + gid + ' absent');
            assert.deepStrictEqual(g.sections.map(s => s.id), attendu[gid]);
            g.sections.forEach(s => assert.strictEqual(s.segments, read(s.id + '.json').segments.length));
            if (f !== 'index.json') g.sections.forEach(s => assert.strictEqual(s.from, 'sefarade', f + ' : ' + s.id));
        });
    });
});

test('l\'écran du siddour : Tikoun Haklali (ses onglets) et lettre du Ramban ont chacun leur ligne dans le rayon Semaine, la Hashkaba reste dans Jeûnes', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'siddur.js'), 'utf8');
    const semaine = src.slice(src.indexOf("id: 'semaine'"), src.indexOf("id: 'chabbat'"));
    assert.ok(/group: 'tikoun-haklali'/.test(semaine));
    assert.ok(/ids: \['iggeret-haramban'\]/.test(semaine));
    assert.ok(/ids: \['hashkaba'\]/.test(src) && !/hashkaba/.test(semaine));
});

test('Lettre du Ramban : troisième onglet, texte vocalisé complet et traduit', () => {
    const sec = read('iggeret-haramban.json');
    assert.strictEqual(sec.segments.length, 1 + 1 + 7);                 // titre, présentation, sept paragraphes
    const bare = i => S.stripNiqqud(plainHe(sec.segments[i]));
    assert.ok(bare(2).startsWith('שמע בני מוסר אביך'));
    assert.ok(bare(8).endsWith('עד עולם אמן סלה:'));
    assert.ok(!sec.segments.some(s => /יְהֹוָה/.test(s)), 'le Nom s\'écrit comme dans le reste du siddour');
    assert.ok(read('fr/iggeret-haramban.json').t[8][1].includes('Amen, sélah'));
});

test('Tikoun Haklali : chaque texte a son paratexte (contexte et sens), et la prière finale est vocalisée', () => {
    TIKOUN_IDS.forEach(id => {
        const a = read(id + '.json').about;
        assert.ok(a && a.contexte && a.sens && a.titre, id + ' : paratexte incomplet');
    });
    const fin = plainHe(read('tikoun-haklali-fin.json').segments[1]);
    const mots = fin.split(/\s+/).filter(w => /[א-ת]/.test(w));
    const vocalises = mots.filter(w => /[ְ-ׇ]/.test(w)).length;
    assert.ok(vocalises / mots.length > 0.95, 'prière finale : ' + vocalises + ' mots vocalisés sur ' + mots.length);
    assert.ok(S.stripNiqqud(fin).includes('עלת העלות וסבת כל הסבות'));
});
