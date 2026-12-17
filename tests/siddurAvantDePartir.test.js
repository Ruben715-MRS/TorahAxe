'use strict';
// « Avant de partir » (fin du Chaharit de semaine, rite séfarade) : l'étude qui clôt l'office, après les dix souvenirs.
// L'écran replie chaque passage d'après la consigne (<small>) qui le précède : si l'un de ces repères change dans les données, le passage ne se replie plus.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/siddurCore.js');

const SID = path.join(__dirname, '..', 'data', 'siddur');
const load = f => JSON.parse(fs.readFileSync(path.join(SID, f), 'utf8'));
const sec = load('chacharit-avant-de-partir.json');
const fr = load('fr/chacharit-avant-de-partir.json').t;
const bare = h => S.stripNiqqud(S.plain(S.parse(h))).replace(/\s+/g, ' ').trim();

// Les repères que lit SD_DAY_RULES (js/app/siddur.js), dans l'ordre des passages.
const HEADS = [/^משה קבל תורה מסיני/, /^משניות לשבת וליום טוב/, /^תנא דבי אליהו/, /^רבי חנניא בן עקשיא/];

test('Avant de partir : la section clôt le Chaharit de semaine, après les dix souvenirs', () => {
    const group = load('index.json').groups.find(g => g.id === 'chacharit');
    const ids = group.sections.map(s => s.id);
    assert.strictEqual(ids[ids.length - 1], 'chacharit-avant-de-partir');
    assert.strictEqual(ids.indexOf('chacharit-avant-de-partir'), ids.indexOf('chacharit-dix-souvenirs') + 1);
    assert.strictEqual(group.sections[ids.length - 1].segments, sec.segments.length);
});

test('Avant de partir : un repère (consigne) en tête de chaque passage, dans l\'ordre', () => {
    const at = HEADS.map(re => sec.segments.findIndex(h => re.test(bare(h))));
    at.forEach(i => assert.ok(i > 0));
    assert.deepStrictEqual(at, at.slice().sort((a, b) => a - b));
    assert.strictEqual(new Set(at).size, 4);
});

test('Avant de partir : les textes sont ceux des michnayot et du Tanakh (au format du siddour)', () => {
    const text = sec.segments.join(' ').normalize('NFC');
    assert.ok(!/[\u0591-\u05AF\u05BD\u05BE\u05C0\u05C3-\u05C5]/.test(text), 'ni accents, ni meteg, ni maqaf, ni paseq');
    assert.ok(!/יְהוָה/.test(text), 'le Nom est écrit comme ailleurs dans le siddour');
    const plain = sec.segments.map(h => S.plain(S.parse(h))).join(' ').normalize('NFC');
    ['מֹשֶׁה קִבֵּל תּוֹרָה מִסִּינַי', 'עַל שְׁלשָׁה דְבָרִים הָעוֹלָם עוֹמֵד', 'יְצִיאוֹת הַשַּׁבָּת', 'בֵּיצָה שֶׁנּוֹלְדָה בְיוֹם טוֹב', 'תָּנָא דְבֵי אֵלִיָּהוּ', 'יַגְדִּיל תּוֹרָה וְיַאְדִּיר'].forEach(w => assert.ok(plain.includes(w), w));
});

test('Avant de partir : chaque segment hébreu est traduit, l\'empreinte correspond au texte', () => {
    sec.segments.forEach((h, i) => {
        if (i === 0 || !/[א-ת]/.test(bare(h))) return;
        assert.ok(fr[i] && fr[i][1], 'traduction du segment ' + i);
        assert.strictEqual(fr[i][0], S.fingerprint(h), 'empreinte du segment ' + i);
    });
    assert.ok(load('fr/index.json').sections['chacharit-avant-de-partir'] >= 11);
});
