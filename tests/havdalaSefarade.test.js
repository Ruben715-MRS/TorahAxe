// La Havdala séfarade : texte du siddour de référence, ajouts du jour et blocs repliés (js/app/siddur.js, scripts/havdala_sefarade.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const S = require('../js/siddurCore.js');
const ROOT = path.join(__dirname, '..');
const seg = id => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/siddur', id + '.json'), 'utf8')).segments;
const bare = (id, i) => S.stripNiqqud(S.plain(S.parse(seg(id)[i]))).replace(/\s+/g, ' ').trim();
const src = fs.readFileSync(path.join(ROOT, 'js/app/siddur.js'), 'utf8');

test('Havdala : l’entrée courte, puis « Hatsli’hénou » complet', () => {
    assert.match(bare('chabbat-havdala', 2), /^ראשון לציון הנה הנם/);
    assert.match(bare('chabbat-havdala', 7), /^הצליחנו.*ויהי דוד.*ויזרע יצחק.*ורב דגן ותירש/);
    assert.match(bare('chabbat-avant-havdala', 24), /^קומי אורי/);
});

test('Havdala : chaque ajout de la bénédiction finale est reconnu par un bloc du jour', () => {
    const from = src.indexOf('const SD_HAVDALA_DAYS');
    const days = new Function('tx', src.slice(from, src.indexOf('];', from) + 2) + ' return SD_HAVDALA_DAYS;')(x => x);
    assert.deepEqual([17, 18, 19].map(i => days.findIndex(d => d.re.test(bare('chabbat-havdala', i)))), [0, 1, 2]);
    assert.ok(!days.some(d => d.re.test(bare('chabbat-havdala', 20))));
});

test('Havdala : les blocs repliés ouvrent des sections qui existent', () => {
    const from = src.indexOf('const SD_HAVDALA_EXTRAS');
    const extras = new Function('tx', src.slice(from, src.indexOf('\n];', from) + 3) + ' return SD_HAVDALA_EXTRAS;')(x => x);
    assert.equal(extras.length, 3);
    extras.forEach(x => x.ids.forEach(id => assert.ok(seg(id.split('@')[0]).length > 1, id)));
    assert.match(bare('chabbat-avant-havdala', 2), /^אליהו הנביא/);
    assert.match(bare('chabbat-veyiten-lekha', 5), /^אליהו הנביא זכור לטוב/);
});

test('Kiddouch de fête : chaque rite a ses passages, tirés de la Haggada, avec la Havdala après Chabbat', () => {
    ['', 'ashkenaz/', 'habad/'].forEach(dir => {
        const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/siddur', dir + p), 'utf8'));
        const k = read('regalim-kiddouch.json');
        assert.equal(k.when.length, k.segments.length, dir);
        ['shabbat', 'pesach', 'shavuot', 'sukkot', 'shemini', 'motsch', 'zman'].forEach(w => assert.ok(k.when.includes(w), dir + w));
        // flamme, séparation, puis soucca, puis Chéhé'héyanou (473, 1 ; 643)
        assert.ok(k.when.indexOf('motsch') < k.when.lastIndexOf('sukkot') && k.when.lastIndexOf('sukkot') < k.when.indexOf('zman'), dir);
        const hag = read('haggada-kadech.json').segments.join(' ');
        k.segments.forEach((s, i) => { if (['shabbat', 'motsch', 'zman'].includes(k.when[i])) assert.ok(hag.includes(s), dir + i); });
        assert.ok(read('index.json').groups.find(g => g.id === 'regalim').sections.some(s => s.id === 'regalim-kiddouch'), dir);
    });
});
