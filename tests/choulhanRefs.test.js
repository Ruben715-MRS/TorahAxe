'use strict';
// Les références au Choul'han Aroukh, au Rema et à la Michna Broura écrites dans l'application (CommandmentsCore.parseChoulhan) : elles sont reconnues, et elles
// mènent à un siman, un se'if et un se'if katan qui existent dans data/choulhan/.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/commandmentsCore.js');
const root = path.join(__dirname, '..');
const index = require('../data/choulhan/index.json');

const links = s => C.parseChoulhan(s).filter(x => x.type === 'choulhan').map(x =>
    x.part + ' ' + x.siman + (x.seif ? ':' + x.seif : '') + (x.mb ? ' MB' + (x.katan ? ' ' + x.katan : '') : ''));

test('les façons de citer le Choul\'han Aroukh, le Rema et la Michna Broura', () => {
    const cases = {
        'Choulhan Aroukh, Ora’h ’Haïm 425, 428, 670-684 et 685': ['orah-haim 425', 'orah-haim 428', 'orah-haim 670', 'orah-haim 685'],
        'Choulhan Aroukh, Ora’h ’Haïm 25:1-2, 25:11 et 27:4': ['orah-haim 25:1', 'orah-haim 25:11', 'orah-haim 27:4'],
        'Choul’han Aroukh, Ora’h ’Haïm 60, 63 et 67 ; Rambam': ['orah-haim 60', 'orah-haim 63', 'orah-haim 67'],
        '(Choul\'han \'Aroukh 168, 13, selon': ['orah-haim 168:13'],
        'Choul\'han Arou\'h, chapitre 168, au paragraphe 12': ['orah-haim 168:12'],
        'Choulhan Aroukh, Yoré Dé’a 285 à 291': ['yoreh-deah 285', 'yoreh-deah 291'],
        'Usage ashkénaze (Rema 493:2) : les': ['orah-haim 493:2'],
        'Rema 118:1, 582:1)': ['orah-haim 118:1', 'orah-haim 582:1'],
        '(Ora\'h \'Haïm 686:2).': ['orah-haim 686:2'],
        '(Rama, YD 196).': ['yoreh-deah 196'],
        '(Choul\'han Aroukh (Even Haézer, chapitre 62)': ['even-haezer 62'],
        '\'Hochen Michpat (§ 388, seif 9, dans la glose': ['hochen-michpat 388:9'],
        'Michna Beroura 4:10': ['orah-haim 4 MB 10'],
        'Michna Béroura 295, § 17).': ['orah-haim 295 MB 17']
    };
    Object.entries(cases).forEach(([text, expected]) => assert.deepStrictEqual(links(text), expected, text));
});

test('les autres ouvrages ne deviennent pas des liens vers le Choul\'han Aroukh', () => {
    ['(Tour, Orah Haïm 235).', '(Igrot Moshé, Orah Haïm 1:136)', 'Kaf Ha’haïm, Ora’h ’Haïm 493:26', '’Aroukh haChoulhan, Yoré Dé’a 282:8',
        'Choul\'han Arou\'h Ha Rav, chapitre 168', 'Kitsour Choulhan Aroukh 2:2', 'Abrégé du Choulhan Aroukh, 18', 'Yabia Omer III, Yoré Dé’a 17',
        'le Choulhan Aroukh en 1565', 'Choul’han Aroukh (achevé en 1563)', 'Rabbi Moché Isserlès (le Rema), 1569']
        .forEach(text => assert.deepStrictEqual(links(text), [], text));
});

test('le découpage garde tout le texte', () => {
    const s = 'Sources : Rema sur le Choul\'han Aroukh, Yoré Déa 265:11 (le siège) ; Le Rema (181:10) note.';
    assert.strictEqual(C.parseChoulhan(s).map(x => x.text).join(''), s);
});

// Tous les textes de l'application qui citent : le siman, le se'if et le se'if katan existent.
function files(dir) {
    return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => {
        const p = dir + '/' + e.name;
        if (e.isDirectory()) return /^data\/(choulhan|talmud|tanakh|michna|sefarim|lexicon|torah)$/.test(p) ? [] : files(p);
        return /\.(js|json)$/.test(e.name) && !/Lexicon|lexicon|glossary|choulhan/i.test(e.name) ? [p] : [];
    });
}
const chunk = (name, siman) => require(path.join(root, 'data/choulhan', name + '-' + Math.floor((siman - 1) / index.chunk) + '.json'));

test('chaque référence écrite dans l\'application existe dans le Choul\'han Aroukh', () => {
    const missing = [];
    let count = 0;
    files('js').concat(files('data'), files('ui')).forEach(f => {
        fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((line, i) => {
            if (/^\s*\/\//.test(line)) return;
            C.parseChoulhan(line.replace(/\\'/g, '\'')).forEach(x => {
                if (x.type !== 'choulhan') return;
                count++;
                const where = f + ':' + (i + 1) + ' « ' + x.text + ' »';
                if (x.siman > index.parts.find(p => p.id === x.part).seifim.length) return missing.push(where);
                if (x.seif && x.seif > index.parts.find(p => p.id === x.part).seifim[x.siman - 1]) missing.push(where);
                if (x.katan) {
                    const mb = chunk('mb', x.siman);
                    if (!mb.simanim[x.siman - mb.from][x.katan - 1]) missing.push(where);
                }
            });
        });
    });
    assert.ok(count > 500, String(count));
    // Une citation que la Michna Broura de l'application n'a pas : le siman 295 n'a que 7 se'ifim ketanim (le lien ouvre le siman). À vérifier dans la source.
    const known = ['data/siddur/fr/chabbat-avant-havdala.json:1 «\u00a0Michna Béroura 295, § 17\u00a0»'];
    assert.deepStrictEqual(missing.filter(x => !known.includes(x)), []);
});
