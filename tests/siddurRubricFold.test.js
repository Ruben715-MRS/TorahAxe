// Les longues consignes repliées en notes de halakha (js/siddurRubricFold.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const F = require('../js/siddurRubricFold.js');
const S = require('../js/siddurCore.js');

test('runs : une longue consigne se replie ; celles qui se suivent n\'en font qu\'une ; une courte ne se replie jamais', () => {
    assert.deepStrictEqual(F.runs([0, 400, 0]), [[1, 1]]);
    assert.deepStrictEqual(F.runs([420, 371, 627, 478, 234, 216]), [[0, 5]]);
    assert.deepStrictEqual(F.runs([250, 0, 250]), []);
    assert.deepStrictEqual(F.runs([400, 60, 0, 299]), [[0, 0]]);
});

test('title : écrit à la main, ou tiré de la première proposition', () => {
    assert.strictEqual(F.title('Le loulav et ses espèces. Les trois espèces…'), 'Halakha\u00a0: Préparer et balancer le loulav');
    assert.strictEqual(F.title('Une consigne inconnue de la liste, qui dit autre chose.'), 'Halakha\u00a0: Une consigne inconnue de la liste…');
});

test('paragraphs : le texte entier, coupé entre deux phrases', () => {
    const phrase = 'Une phrase assez longue pour compter dans le total du paragraphe, avec des mots. ';
    const parts = F.paragraphs(phrase.repeat(9) + 'La fin\u00a0:');
    assert.ok(parts.length > 1);
    assert.strictEqual(parts.join(' '), phrase.repeat(9) + 'La fin.');
});

test('chaque longue consigne du Siddour a un titre écrit à la main, court, et garde tout son texte', () => {
    const ROOT = path.join(__dirname, '../data/siddur'), missing = [];
    let n = 0;
    ['', 'habad', 'ashkenaz'].forEach(rite => fs.readdirSync(path.join(ROOT, rite, 'fr')).filter(f => f !== 'index.json').forEach(f => {
        const segments = JSON.parse(fs.readFileSync(path.join(ROOT, rite, f), 'utf8')).segments;
        const t = JSON.parse(fs.readFileSync(path.join(ROOT, rite, 'fr', f), 'utf8')).t;
        if (/^(hala|chabbat-ch-gomel)\.json$/.test(f)) return;
        const lengths = segments.map((s, i) => {
            const he = S.plain(S.parse(s));
            const rubric = /^\s*(<b>)*\s*<small>/.test(s) && (he.match(/[\u05B0-\u05BD\u05BF-\u05C7]/g) || []).length < 0.15 * (he.match(/[א-ת]/g) || []).length;
            return rubric && t[i] ? t[i][1].length : 0;
        });
        F.runs(lengths).forEach(([a, b]) => {
            n++;
            const title = F.title(t[a][1]);
            if (/…$/.test(title) || title.length > 70) missing.push(rite + '/' + f + ' [' + a + '] ' + title);
            for (let i = a; i <= b; i++) {
                const letters = x => x.replace(/^\(?Rubrique\)?\s*:?/, '').replace(/’/g, '\'').replace(/[\s:.]/g, '');
                assert.strictEqual(letters(F.paragraphs(t[i][1]).join(' ')), letters(t[i][1]));
            }
        });
    }));
    assert.ok(n > 100);
    assert.deepStrictEqual(missing, []);
});
